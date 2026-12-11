'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { EventEmitter } = require('node:events');
const timers = require('node:timers/promises');
const { requestTranslation, testTranslationConfiguration, TRANSLATION_RESPONSE_MAX_BYTES } = require('../desktop/translation-client');
const { buildMessages } = require('../public/lyric-translation-result');
const configuration = { endpoint: 'https://translation.invalid/v1/chat/completions?api-version=test', model: 'test-model', apiKey: 'synthetic-only-secret', enabled: true, revision: 3 };
const messages = [{ role: 'user', content: 'Translate a synthetic lyric.' }];
const fast = 'Web/grok-chat-fast', backup = 'grok-4.7-chat';
const sseHeaders = { 'content-type': 'text/event-stream; charset=utf-8' };
const upstreamDelta = delta => 'data: ' + JSON.stringify({ choices: [{ index: 0, delta }] }) + '\r\n\r\n';
function response(content = '1. 测试译文', status = 200, headers = {}) { return new Response(JSON.stringify({ model: 'synthetic-private-upstream-model', choices: [{ message: { content } }] }), { status, headers }); }
test('requests use the configured endpoint/model/key and preserve UTF-8 split across chunks', async () => {
  let request;
  const data = new TextEncoder().encode(JSON.stringify({ choices: [{ message: { content: '测试译文' } }] }));
  const result = await requestTranslation(configuration, messages, { fetch: async (url, options) => {
    request = { url, options };
    return new Response(new ReadableStream({ start(controller) { for (const byte of data) controller.enqueue(new Uint8Array([byte])); controller.close(); } }));
  } });
  assert.equal(result.data.choices[0].message.content, '测试译文');
  assert.equal(request.url, configuration.endpoint); assert.equal(request.options.headers.Authorization, 'Bearer ' + configuration.apiKey);
  const body = JSON.parse(request.options.body); assert.equal(body.model, 'test-model'); assert.equal(body.stream, false);
});
test('unconfigured/disabled sources make no network request and are not retried', async () => {
  for (const config of [null, { ...configuration, enabled: false }, { ...configuration, endpoint: '' }, { ...configuration, keyUnavailable: true }]) {
    await assert.rejects(requestTranslation(config, messages, { fetch: () => { throw new Error('unexpected request'); } }), error => error.code === 'NOT_CONFIGURED' && error.retryable === false);
  }
});
test('API key is optional for a locally hosted OpenAI-compatible service', async () => {
  await requestTranslation({ ...configuration, apiKey: '' }, messages, { fetch: async (_url, options) => { assert.equal(options.headers.Authorization, undefined); return response(); } });
});
test('oversized chunked replies stop reading and cancel before accumulating the response', async () => {
  let cancelled = false, reads = 0;
  const body = new ReadableStream({ pull(controller) { reads++; controller.enqueue(new Uint8Array(100001)); }, cancel() { cancelled = true; } });
  await assert.rejects(requestTranslation(configuration, messages, { fetch: async () => new Response(body) }), error => error.code === 'UPSTREAM_RESPONSE_TOO_LARGE' && error.retryable === false);
  assert.equal(cancelled, true); assert.ok(reads <= 5);
});
test('oversized declared response is cancelled without reading the body', async () => {
  let cancelled = false;
  const body = new ReadableStream({ cancel() { cancelled = true; } });
  await assert.rejects(requestTranslation(configuration, messages, { fetch: async () => new Response(body, { headers: { 'content-length': String(TRANSLATION_RESPONSE_MAX_BYTES + 1) } }) }), error => error.code === 'UPSTREAM_RESPONSE_TOO_LARGE');
  assert.equal(cancelled, true);
});
test('upstream errors redact credentials and URLs while preserving retry information', async () => {
  const fetch = async () => Response.json({ error: { message: 'Failed ' + configuration.apiKey + ' ' + configuration.endpoint } }, {
    status: 429, headers: { 'retry-after': '5' },
  });
  await assert.rejects(requestTranslation(configuration, messages, { fetch }), error => {
    assert.equal(error.code, 'UPSTREAM_HTTP_429'); assert.ok(error.retryAfterMs > 0 && error.retryAfterMs <= 5000); assert.equal(error.retryable, true);
    assert.ok(!error.message.includes(configuration.apiKey)); assert.ok(!error.message.includes(configuration.endpoint)); return true;
  });
  assert.deepEqual(await testTranslationConfiguration({ ...configuration, builtin: true }, { fetch }), {
    ok: false, code: 'UPSTREAM_HTTP_429', message: '默认翻译服务暂时限流，请稍后重试',
  });
});
test('upstream backoff prevents dispatching extra models even for a plain-text error', async () => {
  const config = { ...configuration, revision: 113 };
  for (const status of [429, 503]) {
    let calls = 0;
    await assert.rejects(requestTranslation(config, messages, { fetch: async () => {
      calls++;
      return new Response('Provider is busy', { status, headers: { 'retry-after': '11' } });
    } }), error => error.status === status && error.retryable && error.retryAfterMs > 0 && error.retryAfterMs <= 11000);
    assert.equal(calls, 1);
  }
});
test('a single model rate limit without a waiting period still allows another model to translate', async () => {
  const config = { ...configuration, revision: 114 };
  const calls = [];
  await requestTranslation(config, messages, { fetch: async (_url, options) => {
    calls.push(options.method);
    if (options.method === 'GET') return Response.json({ data: [{ id: 'available-model' }] });
    const { model } = JSON.parse(options.body);
    return model === config.model ? new Response('Model throttled', { status: 429 }) : response();
  } });
  assert.deepEqual(calls, ['POST', 'GET', 'POST']);
});
test('deadline and client disconnect abort the actual request', async () => {
  const blockedFetch = (_url, options) => new Promise((_resolve, reject) => options.signal.addEventListener('abort', () => reject(Object.assign(new Error('cancel'), { name: 'AbortError' })), { once: true }));
  await assert.rejects(requestTranslation(configuration, messages, { fetch: blockedFetch, timeoutMs: 15 }), error => error.code === 'UPSTREAM_TIMEOUT');
  const bundled = { ...configuration, builtin: true, preferredModel: configuration.model };
  await assert.rejects(requestTranslation(bundled, messages, { fetch: blockedFetch, timeoutMs: 15 }), {
    code: 'UPSTREAM_TIMEOUT', message: '默认翻译服务响应超时，请稍后重试',
  });
  const controller = new AbortController(); const work = requestTranslation(configuration, messages, { fetch: blockedFetch, signal: controller.signal });
  controller.abort(); await assert.rejects(work, error => error.code === 'UPSTREAM_TIMEOUT');
});
test('a stalled response body is cancelled at the deadline even after headers arrived', async () => {
  let cancelled = false;
  const stream = new ReadableStream({ cancel() { cancelled = true; } });
  await assert.rejects(requestTranslation(configuration, messages, { fetch: async () => new Response(stream), timeoutMs: 15 }), error => error.code === 'UPSTREAM_TIMEOUT');
  assert.equal(cancelled, true);
});
test('testing a saved source validates an actual model reply without returning credentials', async () => {
  assert.deepEqual(await testTranslationConfiguration({ ...configuration, enabled: false }, { fetch: async () => response('OK') }), { ok: true, message: '连接成功，模型可用' });
  assert.equal((await testTranslationConfiguration(configuration, { fetch: async () => response('') })).ok, false);
});
test('automatic selection tries every advertised model without a name whitelist and remembers the working model', async () => {
  const config = { ...configuration, model: '', revision: 101 };
  const calls = [];
  const fetch = async (url, options) => {
    if (options.method === 'GET') {
      assert.equal(url, 'https://translation.invalid/v1/models?api-version=test');
      assert.equal(options.headers.Authorization, 'Bearer ' + configuration.apiKey);
      return new Response(JSON.stringify({ data: [{ id: 'embedding-only' }, { id: 'arbitrary/new-model' }] }));
    }
    const body = JSON.parse(options.body); calls.push(body.model);
    return body.model === 'embedding-only' ? new Response(JSON.stringify({ error: { message: 'Not a chat model' } }), { status: 404 }) : response();
  };
  await requestTranslation(config, messages, { fetch });
  await requestTranslation(config, messages, { fetch });
  assert.deepEqual(calls, ['embedding-only', 'arbitrary/new-model', 'arbitrary/new-model']);
});
test('an unavailable configured model falls back and retries models that reject temperature without it', async () => {
  const config = { ...configuration, revision: 102 };
  const bodies = [];
  await requestTranslation(config, messages, { fetch: async (_url, options) => {
    if (options.method === 'GET') return new Response(JSON.stringify({ data: [{ id: 'test-model' }, { id: 'reasoning-model' }] }));
    const body = JSON.parse(options.body); bodies.push(body);
    if (body.model === 'test-model') return new Response(JSON.stringify({ error: 'Unavailable model' }), { status: 503 });
    if ('temperature' in body) return new Response(JSON.stringify({ error: 'Unsupported temperature' }), { status: 400 });
    return response();
  } });
  assert.deepEqual(bodies.map(body => body.model), ['test-model', 'reasoning-model', 'reasoning-model']);
  assert.equal('temperature' in bodies[2], false);
});
test('bundled translation tries its private preference before a cached fallback on each batch', async () => {
  const config = { ...configuration, builtin: true, preferredModel: 'new-preferred-model', revision: 115 };
  const calls = [];
  let preferredAvailable = false;
  const fetch = async (_url, options) => {
    assert.equal(options.method, 'POST');
    const { model } = JSON.parse(options.body);
    calls.push(model);
    return model === config.preferredModel && !preferredAvailable
      ? Response.json({ error: 'Model unavailable' }, { status: 503 }) : response();
  };
  await requestTranslation(config, messages, { fetch });
  await requestTranslation(config, messages, { fetch });
  preferredAvailable = true;
  await requestTranslation(config, messages, { fetch });
  await requestTranslation({ ...config, builtin: false }, messages, { fetch });
  assert.deepEqual(calls, [config.preferredModel, config.model, config.preferredModel, config.model, config.preferredModel, config.model]);
});
test('a discovered bundled fallback cut short by the batch deadline gets a full attempt on retry', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const config = { ...configuration, builtin: true, preferredModel: 'stalled-preferred-model', revision: 116 };
  const lyricLines = [{ text: 'The river flows.', target: 'Simplified Chinese' }];
  const calls = [];
  const stalled = new Map();
  const controller = new AbortController();
  const fetch = async (_url, options) => {
    if (options.method === 'GET') {
      calls.push('discovery');
      return Response.json({ data: [{ id: 'available-model' }] });
    }
    const { model } = JSON.parse(options.body);
    calls.push(model);
    if (model === 'available-model') return timers.setTimeout(55000, response(), { signal: options.signal });
    stalled.set(model, options.signal);
    return new Promise((_, reject) => options.signal.addEventListener('abort', () => reject(options.signal.reason), { once: true }));
  };
  const request = () => requestTranslation(config, buildMessages(lyricLines), { lyricLines, signal: controller.signal, fetch });
  const first = request();
  let retry;
  try {
    await new Promise(resolve => setImmediate(resolve));
    t.mock.timers.tick(99999);
    assert.deepEqual(calls, ['discovery', config.preferredModel]);
    t.mock.timers.tick(1);
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(calls, ['discovery', config.preferredModel, config.model]);
    assert.equal(stalled.get(config.preferredModel).aborted, true);
    t.mock.timers.tick(100000);
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(calls, ['discovery', config.preferredModel, config.model, 'available-model']);
    assert.equal(stalled.get(config.model).aborted, true);
    t.mock.timers.tick(10000);
    await assert.rejects(first, { code: 'UPSTREAM_TIMEOUT' });
    retry = request();
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(calls.slice(4), ['available-model']);
    t.mock.timers.tick(55000);
    assert.deepEqual((await retry).translations, ['测试译文']);
  } finally {
    controller.abort();
    await Promise.allSettled([first, retry]);
  }
});
test('empty replies are skipped and model caches are isolated by credentials and revision', async () => {
  for (const apiKey of ['isolated-key-one', 'isolated-key-two']) {
    let listings = 0;
    await requestTranslation({ ...configuration, apiKey, revision: 103 }, messages, { fetch: async (_url, options) => {
      if (options.method === 'GET') { listings++; return new Response(JSON.stringify({ data: [{ id: 'valid-model' }] })); }
      return response(JSON.parse(options.body).model === 'test-model' ? '' : '1. 有效译文');
    } });
    assert.equal(listings, 1);
  }
});
test('authentication failure and pre-aborted requests do not enumerate models', async () => {
  const controller = new AbortController(); controller.abort();
  await assert.rejects(requestTranslation(configuration, messages, { signal: controller.signal, fetch: () => assert.fail('No request expected') }), { code: 'UPSTREAM_TIMEOUT' });
  let calls = 0;
  await assert.rejects(requestTranslation({ ...configuration, revision: 104 }, messages, { fetch: async () => {
    calls++; return new Response(JSON.stringify({ error: 'Invalid key' }), { status: 401 });
  } }), { code: 'UPSTREAM_HTTP_401' });
  assert.equal(calls, 1);
});
test('model discovery shares the translation deadline and cancels stalled response bodies', async () => {
  let cancelled = false;
  await assert.rejects(requestTranslation({ ...configuration, model: '', revision: 105 }, messages, { timeoutMs: 15,
    fetch: async () => new Response(new ReadableStream({ cancel() { cancelled = true; } })) }), { code: 'UPSTREAM_TIMEOUT' });
  assert.equal(cancelled, true);
});
test('a slow advertised model can finish after 90 seconds without a second active request', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const firstStarted = Promise.withResolvers();
  const controller = new AbortController();
  const calls = [];
  const pending = requestTranslation({ ...configuration, model: '', revision: 106 }, messages, {
    signal: controller.signal,
    fetch: async (_url, options) => {
      if (options.method === 'GET') return Response.json({ data: [{ id: 'slow-but-working' }, { id: 'stalled' }] });
      const { model } = JSON.parse(options.body);
      calls.push(model);
      return new Promise((resolve, reject) => {
        options.signal.addEventListener('abort', () => reject(options.signal.reason), { once: true });
        if (model === 'slow-but-working') firstStarted.resolve({ resolve, signal: options.signal });
      });
    },
  });
  try {
    const first = await firstStarted.promise;
    t.mock.timers.tick(5000);
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(calls, ['slow-but-working']);
    t.mock.timers.tick(90000);
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(first.signal.aborted, false);
    assert.deepEqual(calls, ['slow-but-working']);
    first.resolve(response('1. 等到译文'));
    assert.equal((await pending).data.choices[0].message.content, '1. 等到译文');
  } finally {
    controller.abort();
    await pending.catch(() => {});
  }
});
test('a stalled configured model yields to an available model and later requests reuse it', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const config = { ...configuration, revision: 107 };
  const calls = [];
  let preferredSignal;
  const fetch = async (_url, options) => {
    if (options.method === 'GET') {
      assert.equal(preferredSignal.aborted, true);
      calls.push('catalog');
      return Response.json({ data: [{ id: config.model }, { id: 'another-model' }] });
    }
    const { model } = JSON.parse(options.body);
    calls.push(model);
    if (model !== config.model) return response();
    preferredSignal = options.signal;
    return new Promise((_, reject) => options.signal.addEventListener('abort', () => reject(options.signal.reason), { once: true }));
  };
  const pending = requestTranslation(config, messages, { fetch });
  t.mock.timers.tick(100000);
  await pending;
  assert.equal(preferredSignal.aborted, true);
  await requestTranslation(config, messages, { fetch });
  assert.deepEqual(calls, [config.model, 'catalog', 'another-model', 'another-model']);
});
test('cold automatic discovery tries each candidate in order with only one active request', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const config = { ...configuration, model: '', revision: 112 };
  const modelIds = ['first', 'second', 'available', 'unused'];
  const firstStarted = Promise.withResolvers();
  const models = [];
  const controller = new AbortController();
  const pending = requestTranslation(config, messages, { signal: controller.signal, fetch: async (_url, options) => {
    if (options.method === 'GET') return Response.json({ data: modelIds.map(id => ({ id })) });
    const { model } = JSON.parse(options.body);
    models.push(model);
    if (model === 'available') return response();
    firstStarted.resolve();
    return new Promise((_, reject) => options.signal.addEventListener('abort', () => reject(options.signal.reason), { once: true }));
  } });
  try {
    await firstStarted.promise;
    t.mock.timers.tick(99999);
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(models, modelIds.slice(0, 1));
    t.mock.timers.tick(1);
    await new Promise(resolve => setImmediate(resolve));
    t.mock.timers.tick(99999);
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(models, modelIds.slice(0, 2));
    t.mock.timers.tick(1);
    assert.equal((await pending).data.choices[0].message.content, '1. 测试译文');
    assert.deepEqual(models, modelIds.slice(0, 3));
  } finally {
    controller.abort();
    await pending.catch(() => {});
  }
});
test('retrying after the translation deadline advances past an already timed-out advertised model', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const config = { ...configuration, model: '', revision: 111 };
  const lyricLines = [{ text: 'The river flows.', target: 'Simplified Chinese' }];
  const starts = Array.from({ length: 4 }, () => Promise.withResolvers());
  let attempts = 0;
  const fetch = async (_url, options) => {
    if (options.method === 'GET') {
      return Response.json({ data: [{ id: 'stalled-first' }, { id: 'stalled-second' }, { id: 'available-model' }] });
    }
    const { model } = JSON.parse(options.body);
    starts[attempts++]?.resolve(model);
    if (model === 'available-model') return response('1. 河水流淌。');
    return new Promise((_, reject) => options.signal.addEventListener('abort', () => reject(options.signal.reason), { once: true }));
  };
  const options = { fetch, lyricLines, timeoutMs: 150000 };
  const prompt = buildMessages(lyricLines);
  const first = requestTranslation(config, prompt, options);
  assert.equal(await starts[0].promise, 'stalled-first');
  t.mock.timers.tick(100000);
  assert.equal(await starts[1].promise, 'stalled-second');
  t.mock.timers.tick(50000);
  await assert.rejects(first, { code: 'UPSTREAM_TIMEOUT' });

  const controller = new AbortController();
  const retry = requestTranslation(config, prompt, { ...options, signal: controller.signal });
  try {
    assert.equal(await starts[2].promise, 'stalled-second');
    t.mock.timers.tick(100000);
    assert.equal(await starts[3].promise, 'available-model');
    assert.deepEqual((await retry).translations, ['河水流淌。']);
  } finally {
    controller.abort();
    await retry.catch(() => {});
  }
});
test('a successful HTTP reply with wrong-language or echoed lyrics cannot claim the model cache', async () => {
  const lyricLines = [
    { text: '微风轻轻吹过', target: 'English' },
    { text: '蓝色天空', target: 'English' },
  ];
  const models = [];
  const config = { ...configuration, revision: 108 };
  const fetch = async (_url, options) => {
    if (options.method === 'GET') return Response.json({ data: [{ id: 'working-model' }] });
    const { model } = JSON.parse(options.body);
    models.push(model);
    return model === config.model ? response('1. 微风轻轻吹过\n2. 不正确的译文')
      : response('1: A gentle breeze passes by.\n2： Blue sky.');
  };
  const options = { fetch, lyricLines };
  for (let i = 0; i < 2; i++) {
    const result = await requestTranslation(config, buildMessages(lyricLines), options);
    assert.deepEqual(result.translations, ['A gentle breeze passes by.', 'Blue sky.']);
  }
  assert.deepEqual(models, [config.model, 'working-model', 'working-model']);
});
test('partially correct replies can fill separate lines without shifting their positions', async () => {
  const lyricLines = [
    { text: 'First lyric.', target: 'Simplified Chinese' },
    { text: 'Second lyric.', target: 'Simplified Chinese' },
    { text: 'Third lyric.', target: 'Simplified Chinese' },
  ];
  const config = { ...configuration, revision: 109 };
  const result = await requestTranslation(config, buildMessages(lyricLines), {
    lyricLines,
    fetch: async (_url, options) => {
      if (options.method === 'GET') return Response.json({ data: [{ id: 'second-model' }] });
      return response(JSON.parse(options.body).model === config.model ? '1. 第一行。\n3. 第三行。' : '2. 第二行。');
    },
  });
  assert.deepEqual(result.translations, ['第一行。', '第二行。', '第三行。']);
});
for (const [format, revision] of [['SSE', 718], ['JSON', 719]]) {
  test(`${format} slash placeholders in Chinese-to-English lyrics leave the line open for another model`, async () => {
    const lyricLines = [
      { text: '随我同行', target: 'English' },
      { text: '日夜交替', target: 'English' },
    ];
    const models = [], published = [];
    const result = await requestTranslation({ ...configuration, model: fast, revision }, buildMessages(lyricLines), {
      lyricLines, onLine: (index, text) => published.push([index, text]),
      fetch: async (_url, request) => {
        const { model } = JSON.parse(request.body);
        models.push(model);
        if (model === backup) return response('1. Walk with me.\n2. Another translation.');
        const content = '1. //\n2. Night / day.\n';
        return format === 'JSON' ? response(content)
          : new Response(upstreamDelta({ content }) + 'data: [DONE]\r\n\r\n', { headers: sseHeaders });
      },
    });
    assert.deepEqual(result.translations, ['Walk with me.', 'Night / day.']);
    assert.deepEqual(published, [[1, 'Night / day.'], [0, 'Walk with me.']]);
    assert.deepEqual(models, [fast, backup]);
  });
}
test('Chinese translation rejects Japanese with kanji and retries with another model', async () => {
  const config = { ...configuration, revision: 111 };
  const lyricLines = [{ text: 'Flowers under the night sky.', target: 'Simplified Chinese' }];
  const result = await requestTranslation(config, buildMessages(lyricLines), {
    lyricLines,
    fetch: async (_url, options) => {
      if (options.method === 'GET') return Response.json({ data: [{ id: 'chinese-model' }] });
      const { model } = JSON.parse(options.body);
      return response(model === config.model ? '1. 夜空に咲く花。' : '1. 夜空中盛开的花。');
    }
  });
  assert.deepEqual(result.translations, ['夜空中盛开的花。']);
});
test('keeps verified lines and the retry delay when the next model is throttled', async () => {
  const lyricLines = [
    { text: 'First lyric.', target: 'Simplified Chinese' },
    { text: 'Second lyric.', target: 'Simplified Chinese' },
  ];
  const config = { ...configuration, revision: 110 };
  const result = await requestTranslation(config, buildMessages(lyricLines), {
    lyricLines,
    fetch: async (_url, options) => {
      if (options.method === 'GET') return Response.json({ data: [{ id: 'second-model' }] });
      return JSON.parse(options.body).model === config.model ? response('2. 第二行。')
        : new Response('Provider is busy', { status: 429, headers: { 'retry-after': '11' } });
    },
  });
  assert.deepEqual(result.translations, ['', '第二行。']);
  assert.ok(result.retryAfterMs > 0 && result.retryAfterMs <= 11000);
});
test('the enabled fast lyric model precedes cached models and uses the Grok low-effort fallback', async () => {
  const config = { ...configuration, revision: 711 };
  const lyricLines = [{ text: 'A single original line.', target: 'Simplified Chinese' }];
  const prompt = buildMessages(lyricLines);
  const requests = [], catalogs = [];
  const options = { lyricLines, fetch: async (url, request) => {
    assert.equal(new URL(url).origin, new URL(config.endpoint).origin);
    if (request.method === 'GET') {
      catalogs.push(url);
      return Response.json({ data: [{ id: config.model }, { id: fast, enabled: true }] });
    }
    const body = JSON.parse(request.body);
    requests.push(body);
    return body.model === fast
      ? Response.json({ error: { message: 'Model temporarily unavailable' } }, { status: 503 })
      : response();
  } };
  await requestTranslation(config, prompt, options);
  await requestTranslation(config, prompt, options);
  assert.equal(catalogs.length, 1);
  const primary = { model: fast, messages: prompt, stream: true };
  const fallback = { model: backup, messages: prompt, stream: true, reasoning_effort: 'low' };
  assert.deepEqual(requests, [primary, fallback, primary, fallback]);
});

test('disabled catalog entries are skipped and an optional catalog failure leaves the configured model usable', async () => {
  const lyricLines = [{ text: 'An original line.', target: 'Simplified Chinese' }];
  for (const [revision, listing] of [
    [712, () => Response.json({ data: [{ id: fast, enabled: false }, { id: 'grok-chat-fast' }, { id: configuration.model }] })],
    [713, () => new Response('Catalog busy', { status: 429, headers: { 'retry-after': '60' } })],
  ]) {
    const requested = [];
    const result = await requestTranslation({ ...configuration, revision }, buildMessages(lyricLines), {
      lyricLines,
      fetch: async (_url, request) => {
        if (request.method === 'GET') return listing();
        requested.push(JSON.parse(request.body).model);
        return response();
      },
    });
    assert.deepEqual(requested, [configuration.model]);
    assert.deepEqual(result.translations, ['测试译文']);
  }
});

test('the unprefixed fast model in the catalog enables the Web route for lyrics', async () => {
  const lyricLines = [{ text: 'An original line.', target: 'Simplified Chinese' }];
  const requested = [];
  const result = await requestTranslation({ ...configuration, revision: 717 }, buildMessages(lyricLines), {
    lyricLines,
    fetch: async (_url, request) => {
      if (request.method === 'GET') {
        return Response.json({ data: [{ id: configuration.model }, { id: 'grok-chat-fast' }, { id: backup }] });
      }
      requested.push(JSON.parse(request.body).model);
      return response();
    },
  });
  assert.deepEqual(requested, [fast]);
  assert.deepEqual(result.translations, ['测试译文']);
});

test('numbered SSE lyrics reach the caller before completion without leaking reasoning or splitting UTF-8', async () => {
  const lyricLines = [
    { text: 'First line.', target: 'Simplified Chinese' },
    { text: 'Second line.', target: 'Simplified Chinese' },
  ];
  const config = { ...configuration, model: fast, revision: 714 };
  const controller = new AbortController();
  const first = Promise.withResolvers();
  let upstream, fulfilled = false, cancelled = false;
  const body = new ReadableStream({ start(stream) { upstream = stream; }, cancel() { cancelled = true; } });
  const encoder = new TextEncoder();
  const frames = [];
  const result = requestTranslation(config, buildMessages(lyricLines), {
    lyricLines, signal: controller.signal, timeoutMs: 1500,
    fetch: async (_url, request) => {
      assert.equal(request.method, 'POST');
      return new Response(body, { headers: sseHeaders });
    },
    onLine(index, value) { frames.push([index, value]); first.resolve(); },
  }).then(value => { fulfilled = true; return value; });
  try {
    const data = upstreamDelta({ reasoning_content: 'hidden' }) + upstreamDelta({ content: '1. 第一' }) + upstreamDelta({ content: '行。\n' });
    for (const byte of encoder.encode(data)) upstream.enqueue(Uint8Array.of(byte));
    await Promise.race([first.promise, result]);
    assert.deepEqual(frames, [[0, '第一行。']]);
    assert.equal(fulfilled, false);
    upstream.enqueue(encoder.encode(upstreamDelta({ content: '2. 第二行。\n' })));
    assert.deepEqual((await result).translations, ['第一行。', '第二行。']);
    assert.deepEqual(frames, [[0, '第一行。'], [1, '第二行。']]);
    assert.equal(cancelled, true);
  } finally {
    controller.abort();
    await result.catch(() => {});
  }
});

test('a dropped upstream stream retains complete rows and replaces only the unfinished row', async () => {
  const lyricLines = [
    { text: 'First line.', target: 'Simplified Chinese' },
    { text: 'Second line.', target: 'Simplified Chinese' },
  ];
  const requested = [], frames = [];
  const result = await requestTranslation({ ...configuration, model: fast, revision: 715 }, buildMessages(lyricLines), {
    lyricLines, onLine: (index, line) => frames.push([index, line]),
    fetch: async (_url, request) => {
      const { model } = JSON.parse(request.body);
      requested.push(model);
      return model === fast
        ? new Response(upstreamDelta({ content: '1. 第一行。\n2. 未完' }), { headers: sseHeaders })
        : new Response(upstreamDelta({ content: '1. 另一个译文。\n2. 第二行。' })
          + 'data: [DONE]\r\n\r\n', { headers: sseHeaders });
    },
  });
  assert.deepEqual(requested, [fast, backup]);
  assert.deepEqual(result.translations, ['第一行。', '第二行。']);
  assert.deepEqual(frames, [[0, '第一行。'], [1, '第二行。']]);
});

function serverHarness(provider = () => configuration, upstream = async () => response()) {
  const source = fs.readFileSync(path.join(__dirname, '..', 'server.js'), 'utf8');
  const handlerStart = source.indexOf('async function handleLyricTranslateRequest(');
  const handlerEnd = source.indexOf('// ====================================================================\n//  HTTP Server', handlerStart);
  const calls = [], scope = { AbortController, Buffer, console: { warn() {} }, translationSettingsProvider: provider,
    readRequestBody: req => Promise.resolve(req.body), buildLyricTranslationMessages: buildMessages,
    sendJSON: (res, value, status = 200) => { res.result = value; res.status = status; res.writableEnded = true; },
    requestTranslation: (config, content, options) => { calls.push({ config, content, options }); return requestTranslation(config, content, { ...options, fetch: upstream }); } };
  vm.runInNewContext(source.slice(handlerStart, handlerEnd), scope);
  function start(body) {
    const res = new EventEmitter();
    Object.assign(res, {
      destroyed: false, writableEnded: false, headersSent: false, chunks: [],
      writeHead(status, headers) { Object.assign(res, { status, headers, headersSent: true }); },
      write(chunk) { res.chunks.push(chunk); res.emit('chunk'); },
      end(chunk) { res.chunks.push(chunk); res.writableEnded = true; },
    });
    return { res, finished: scope.handleLyricTranslateRequest({ method: 'POST', body }, res) };
  }
  return { calls, start, async call(body = {}) { const { res, finished } = start(body); await finished; return res; } };
}
test('HTTP proxy refuses absent settings and obsolete built-in providers', async () => {
  const none = serverHarness(() => null), missing = await none.call({ messages });
  assert.equal(missing.result.code, 'NOT_CONFIGURED'); assert.equal(missing.result.retryable, false); assert.equal(none.calls.length, 0);
  const configured = serverHarness(), obsolete = await configured.call({ provider: 'mymemory', messages });
  assert.equal(obsolete.status, 400); assert.equal(configured.calls.length, 0);
});
test('HTTP request body cannot replace the saved endpoint, model or credentials', async () => {
  const server = serverHarness(), result = await server.call({ messages, endpoint: 'https://external.invalid', model: 'untrusted', apiKey: 'untrusted' });
  assert.equal(result.result.ok, true); assert.equal(result.result.revision, 3);
  assert.equal(server.calls[0].config, configuration);
});
test('the legacy messages form forwards only the last original and fixed instruction without enabling search', async () => {
  const server = serverHarness();
  await server.call({
    messages: [{ role: 'system', content: 'Old instructions' }, { role: 'user', content: 'Old lyric' },
      { role: 'assistant', content: 'Old translation' }, { role: 'user', content: 'Current lyric' }],
    tools: [{ type: 'web_search' }],
  });
  assert.deepEqual(JSON.parse(JSON.stringify(server.calls[0].content)), [
    { role: 'system', content: '只输出译文。' }, { role: 'user', content: 'Current lyric' },
  ]);
});
test('HTTP lyric batches use the real prompt and return the validated translation slots', async () => {
  const server = serverHarness();
  const invalid = await server.call({ lyricLines: [{ text: 'Original lyric.' }] });
  assert.equal(invalid.status, 400);
  assert.equal(server.calls.length, 0);
  const lyricLines = [{ text: 'Original lyric.', target: 'Simplified Chinese' }];
  const result = await server.call({ lyricLines, messages: [{ role: 'user', content: 'Ignored prompt' }] });
  assert.equal(result.result.ok, true);
  assert.deepEqual(result.result.translations, ['测试译文']);
  assert.equal(result.result.body, undefined);
  assert.deepEqual(server.calls[0].content, [
    { role: 'system', content: '译成Simplified Chinese。只输出译文，保留行号。' },
    { role: 'user', content: '1. Original lyric.' },
  ]);
});

test('a streaming HTTP proxy flushes verified lines before its result and keeps upstream metadata private', async () => {
  let upstream;
  const body = new ReadableStream({ start(controller) { upstream = controller; } });
  const encoder = new TextEncoder();
  const server = serverHarness(() => ({ ...configuration, model: fast, builtin: true, revision: 716 }),
    async () => new Response(body, { headers: sseHeaders }));
  const lyricLines = [
    { text: 'First line.', target: 'Simplified Chinese' },
    { text: 'Second line.', target: 'Simplified Chinese' },
  ];
  const { res, finished } = server.start({ stream: true, lyricLines });
  const first = new Promise(resolve => res.once('chunk', resolve));
  try {
    upstream.enqueue(encoder.encode(upstreamDelta({ content: '1. 第一行。\n' })));
    await Promise.race([first, finished]);
    assert.equal(res.headers['Content-Type'], 'text/event-stream; charset=utf-8');
    assert.equal(res.writableEnded, false);
    assert.deepEqual(JSON.parse(res.chunks[0].slice(6)), { type: 'line', index: 0, translation: '第一行。' });
    upstream.enqueue(encoder.encode(upstreamDelta({ content: '2. 第二行。' }) + 'data: [DONE]\r\n\r\n'));
    await finished;
    assert.deepEqual(JSON.parse(res.chunks.at(-1).slice(6)), {
      type: 'result', ok: true, status: 200, translations: ['第一行。', '第二行。'], revision: 716,
    });
    assert.ok(!res.chunks.join('').includes(configuration.apiKey));
    assert.ok(!res.chunks.join('').includes(fast));
  } finally {
    res.destroyed = true;
    res.emit('close');
    await finished;
  }
});

test('default service responses and errors omit upstream identity and credentials', async () => {
  const builtin = { ...configuration, builtin: true }, server = serverHarness(() => builtin);
  const result = await server.call({ messages });
  assert.equal(result.result.ok, true);
  const body = JSON.parse(result.result.body);
  assert.equal(body.choices[0].message.content, '1. 测试译文');
  assert.equal(body.model, undefined); assert.ok(!result.result.body.includes('synthetic-private-upstream-model'));
  const failed = await testTranslationConfiguration(builtin, { fetch: async () => new Response(JSON.stringify({error:{message:configuration.model+' '+configuration.endpoint+' '+configuration.apiKey}}),{status:401}) });
  for (const value of [configuration.model, configuration.endpoint, configuration.apiKey]) assert.ok(!JSON.stringify(failed).includes(value));
});
