'use strict';

const { fetchWithSystemCertificateAuthorities } = require('./system-certificate-authorities');
const { createHash } = require('node:crypto');
const { parseLines, parseNumberedLine, normalizeLine, createSseParser } = require('../public/lyric-translation-result');

const TRANSLATION_RESPONSE_MAX_BYTES = 400000;
const TRANSLATION_TIMEOUT_MS = 100000;
const TRANSLATION_BATCH_TIMEOUT_MS = 210000;
const FAST_LYRIC_MODEL = 'Web/grok-chat-fast';
const FAST_LYRIC_CATALOG_ALIAS = 'grok-chat-fast';
const BACKUP_LYRIC_MODEL = 'grok-4.7-chat';
const LYRIC_MODEL_PROBE_TIMEOUT_MS = 1500;
const MODEL_CATALOG_TTL_MS = 10 * 60 * 1000;
const FAILED_MODEL_PROBE_TTL_MS = 60 * 1000;
const MAX_REMEMBERED_SOURCES = 16;
const RECENT_ATTEMPTS_TTL_MS = 120000;
const MAX_RECENT_ATTEMPTS = 64;
const MULTIPLE_RATE_LIMIT_BACKOFF_MS = 5000;
const workingModels = new Map();
const recentModelAttempts = new Map();
const lyricModelCatalogs = new Map();

function rememberForSource(store, key, value) {
  store.delete(key);
  store.set(key, value);
  if (store.size > MAX_REMEMBERED_SOURCES) store.delete(store.keys().next().value);
}

function translationError(code, message, status = 502, retryable = true, retryAfterMs = 0) {
  return Object.assign(new Error(message), { code, status, retryable, retryAfterMs });
}
function readRetryAfterMs(response) {
  const retryAfter = response.headers.get('retry-after');
  const seconds = Number(retryAfter);
  return retryAfter && Number.isFinite(seconds) ? Math.max(0, seconds * 1000)
    : Math.max(0, (Date.parse(retryAfter || '') || 0) - Date.now());
}
function redactTranslationMessage(value, configuration, code) {
  if (configuration && configuration.builtin) {
    if (code === 'UPSTREAM_TIMEOUT') return '默认翻译服务响应超时，请稍后重试';
    if (code === 'UPSTREAM_HTTP_429') return '默认翻译服务暂时限流，请稍后重试';
    return '默认翻译服务暂不可用，请稍后重试或使用自定义源';
  }
  let message = String(value || '连接翻译服务失败');
  if (configuration && configuration.apiKey) message = message.split(configuration.apiKey).join('[REDACTED]');
  return message.replace(/https?:\/\/[^\s"'<>]+/gi, '[接口地址]').slice(0, 240);
}
async function readBoundedTranslationResponse(response, controller, signal = controller.signal, onChunk) {
  const declared = Number(response.headers && response.headers.get('content-length'));
  if (declared > TRANSLATION_RESPONSE_MAX_BYTES) {
    controller.abort();
    if (response.body) void response.body.cancel().catch(() => {});
    throw translationError('UPSTREAM_RESPONSE_TOO_LARGE', '翻译服务响应过大', 502, false);
  }
  if (!response.body || typeof response.body.getReader !== 'function') throw translationError('UPSTREAM_INVALID_RESPONSE', '翻译服务返回空内容', 502, true);
  const reader = response.body.getReader(), decoder = new TextDecoder();
  const cancel = () => { void reader.cancel().catch(() => {}); };
  signal.addEventListener('abort', cancel, { once: true });
  let bytes = 0, text = '';
  try {
    while (true) {
      if (signal.aborted) throw Object.assign(new Error('Aborted'), { name: 'AbortError' });
      const result = await reader.read();
      if (signal.aborted) throw Object.assign(new Error('Aborted'), { name: 'AbortError' });
      if (result.done) break;
      bytes += result.value.byteLength;
      if (bytes > TRANSLATION_RESPONSE_MAX_BYTES) {
        controller.abort();
        void reader.cancel().catch(() => {});
        throw translationError('UPSTREAM_RESPONSE_TOO_LARGE', '翻译服务响应过大', 502, false);
      }
      const chunk = decoder.decode(result.value, { stream: true });
      if (!onChunk) text += chunk;
      else if (onChunk(chunk) === false) { cancel(); return ''; }
    }
    if (onChunk) { onChunk(decoder.decode()); return ''; }
    return text + decoder.decode();
  } catch (error) {
    cancel();
    throw error;
  } finally { signal.removeEventListener('abort', cancel); reader.releaseLock(); }
}

async function readStreamedTranslation(response, controller, onDelta) {
  let content = '', completed = false, truncated = false;
  const parser = createSseParser(frame => {
    if (frame.trim() === '[DONE]') { completed = true; return false; }
    const packet = JSON.parse(frame);
    if (packet?.error) throw translationError('UPSTREAM_INVALID_RESPONSE', '翻译服务中断了流式回复');
    const choice = Array.isArray(packet?.choices) && packet.choices.find(item => item && (item.index == null || item.index === 0));
    if (choice?.finish_reason) {
      completed = true;
      truncated ||= choice.finish_reason !== 'stop';
    }
    const delta = choice?.delta?.content;
    if (typeof delta === 'string' && delta) {
      content += delta;
      if (onDelta?.(delta, response.status) === false) {
        completed = true;
        return false;
      }
    }
    return !completed;
  });
  await readBoundedTranslationResponse(response, controller, controller.signal, chunk => parser.push(chunk));
  parser.finish();
  // A dropped connection or a length cutoff may leave the last numbered line incomplete.
  if (!completed || truncated) content = content.slice(0, content.lastIndexOf('\n') + 1);
  return { choices: [{ message: { content } }] };
}

async function requestTranslationModel(configuration, messages, options = {}) {
  if (!configuration || !configuration.enabled || !configuration.endpoint || !configuration.model || configuration.keyUnavailable) {
    throw translationError('NOT_CONFIGURED', '请先在设置中配置并启用自己的翻译源', 400, false);
  }
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (options.signal) {
    if (options.signal.aborted) cancel();
    else options.signal.addEventListener('abort', cancel, { once: true });
  }
  const timer = setTimeout(cancel, options.timeoutMs || TRANSLATION_TIMEOUT_MS);
  try {
    const headers = { 'Content-Type': 'application/json', Accept: options.stream ? 'text/event-stream, application/json' : 'application/json' };
    if (configuration.apiKey) headers.Authorization = 'Bearer ' + configuration.apiKey;
    const response = await (options.fetch || fetchWithSystemCertificateAuthorities)(configuration.endpoint, {
      method: 'POST', headers, redirect: 'error', signal: controller.signal,
      body: JSON.stringify({
        model: configuration.model,
        messages,
        stream: !!options.stream,
        ...(options.omitTemperature ? {} : { temperature: options.temperature == null ? .1 : options.temperature }),
        ...(options.stream && configuration.model === BACKUP_LYRIC_MODEL ? { reasoning_effort: 'low' } : {}),
      }),
    });
    let text, data;
    if (response.ok && /^text\/event-stream(?:\s*;|$)/i.test(response.headers.get('content-type') || '')) {
      try { data = await readStreamedTranslation(response, controller, options.onDelta); }
      catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        throw translationError('UPSTREAM_INVALID_RESPONSE', '翻译服务返回格式异常');
      }
      text = JSON.stringify(data);
    } else {
      text = await readBoundedTranslationResponse(response, controller);
      try { data = JSON.parse(text); } catch (_) {
        if (response.ok) throw translationError('UPSTREAM_INVALID_RESPONSE', '翻译服务返回格式异常', 502, true);
      }
    }
    if (!response.ok || data && data.error) {
      const status = response.ok ? 502 : response.status;
      const detail = data && data.error;
      const message = typeof detail === 'string' ? detail : detail && detail.message;
      throw translationError('UPSTREAM_HTTP_' + status, redactTranslationMessage(message || '翻译请求失败（HTTP ' + status + '）', configuration),
        status, status === 408 || status === 429 || status >= 500, readRetryAfterMs(response));
    }
    const content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (typeof content !== 'string' || !content.trim()) throw translationError('UPSTREAM_INVALID_RESPONSE', '模型未返回有效译文', 502, true);
    return { text, data, status: response.status };
  } catch (error) {
    if (error.name === 'AbortError') throw translationError('UPSTREAM_TIMEOUT', '翻译模型请求超时', 502, true);
    if (!error.code || !/^(NOT_CONFIGURED|UPSTREAM_[A-Z0-9_]+)$/.test(error.code)) {
      throw translationError('UPSTREAM_NETWORK_ERROR', '连接翻译服务失败，请检查地址、网络和证书', 502, true);
    }
    error.message = redactTranslationMessage(error.message, configuration);
    throw error;
  } finally {
    clearTimeout(timer);
    if (options.signal) options.signal.removeEventListener('abort', cancel);
  }
}
async function discoverTranslationModels(configuration, fetch, parentSignal, { timeoutMs, lyricAliases } = {}) {
  const controller = new AbortController();
  const signal = AbortSignal.any([parentSignal, controller.signal]);
  const url = new URL(configuration.endpoint);
  url.pathname = url.pathname.replace(/\/chat\/completions\/?$/, '/models');
  const headers = { Accept: 'application/json' };
  if (configuration.apiKey) headers.Authorization = 'Bearer ' + configuration.apiKey;
  const timer = setTimeout(() => controller.abort(), timeoutMs ?? TRANSLATION_TIMEOUT_MS);
  try {
    const response = await fetch(url.toString(), { method: 'GET', headers, redirect: 'error', signal });
    const text = await readBoundedTranslationResponse(response, controller, signal);
    if (!response.ok) throw translationError('UPSTREAM_HTTP_' + response.status, '无法获取翻译模型列表', response.status,
      response.status === 429 || response.status >= 500, readRetryAfterMs(response));
    const data = JSON.parse(text);
    const entries = Array.isArray(data?.data) ? data.data : [];
    const models = entries.filter(entry => entry?.enabled !== false).map(entry => entry?.id).filter(model =>
      typeof model === 'string' && model.trim() && model.length <= 200 && !/[\x00-\x1f\x7f]/.test(model));
    // The Web route also accepts requests when the catalog only lists its unprefixed alias.
    if (lyricAliases && models.includes(FAST_LYRIC_CATALOG_ALIAS)
        && !entries.some(entry => entry?.id === FAST_LYRIC_MODEL && entry.enabled === false)) {
      models.push(FAST_LYRIC_MODEL);
    }
    return models;
  } catch (error) {
    if (error.name === 'AbortError') throw translationError('UPSTREAM_TIMEOUT', '获取翻译模型列表超时');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
async function requestTranslation(configuration, messages, options = {}) {
  if (!configuration || !configuration.enabled || !configuration.endpoint || configuration.keyUnavailable) {
    throw translationError('NOT_CONFIGURED', '请先在设置中配置并启用自己的翻译源', 400, false);
  }
  const controller = new AbortController();
  const cancel = () => controller.abort();
  if (options.signal) {
    if (options.signal.aborted) cancel();
    else options.signal.addEventListener('abort', cancel, { once: true });
  }
  const preferredModel = configuration.builtin ? configuration.preferredModel : undefined;
  const timeoutMs = options.timeoutMs || TRANSLATION_BATCH_TIMEOUT_MS;
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    cancel();
  }, timeoutMs);
  const cacheKey = createHash('sha256').update(JSON.stringify([configuration.endpoint, configuration.apiKey,
    configuration.model, preferredModel, configuration.revision, !!configuration.builtin])).digest('hex');
  const cached = workingModels.get(cacheKey);
  const cachedModel = cached?.expires > Date.now() ? cached.model : null;
  const configured = [...new Set([preferredModel, cachedModel, configuration.model].filter(Boolean))];
  const recent = recentModelAttempts.get(cacheKey);
  const previousAttempts = recent?.expires > Date.now() ? recent.models : [];
  const attemptOrder = new Map(previousAttempts.map((model, index) => [model, index]));
  const attempted = new Set();
  const lyrics = options.lyricLines;
  const collected = lyrics ? Array(lyrics.length).fill('') : null;
  let discoveryError, lastError, fatalError, partialStatus, interruptedModel;
  let rateLimitCount = 0, backoffUntil = 0, backoffError;
  function observeBackoff(error) {
    if (error.status === 429) rateLimitCount++;
    else if (error.status !== 503) return;
    const delay = error.retryAfterMs || (error.status === 429 && rateLimitCount > 1 ? MULTIPLE_RATE_LIMIT_BACKOFF_MS : 0);
    if (!delay) return;
    const until = Date.now() + delay;
    if (until <= backoffUntil) return;
    backoffUntil = until;
    backoffError = error;
  }

  async function findModels(probe = false) {
    const saved = lyrics && lyricModelCatalogs.get(cacheKey);
    if (saved?.expires > Date.now() && (saved.models || probe)) return saved.models || [];
    try {
      const models = [...new Set(await discoverTranslationModels(configuration,
        options.fetch || fetchWithSystemCertificateAuthorities, controller.signal, {
          timeoutMs: probe ? LYRIC_MODEL_PROBE_TIMEOUT_MS : Math.min(timeoutMs, TRANSLATION_TIMEOUT_MS),
          lyricAliases: !!lyrics,
        }))];
      if (lyrics && !controller.signal.aborted) {
        rememberForSource(lyricModelCatalogs, cacheKey, { models, expires: Date.now() + MODEL_CATALOG_TTL_MS });
      }
      return models;
    } catch (error) {
      discoveryError = error.code && /^UPSTREAM_/.test(error.code) ? error
        : translationError('UPSTREAM_INVALID_RESPONSE', '无法获取翻译模型列表', 502, true);
      if (!probe) observeBackoff(discoveryError);
      if (probe && !controller.signal.aborted) {
        rememberForSource(lyricModelCatalogs, cacheKey, { models: null, expires: Date.now() + FAILED_MODEL_PROBE_TTL_MS });
      }
      return [];
    }
  }

  function prioritizeLyricModels(models) {
    if (!lyrics) return models;
    if (models.includes(FAST_LYRIC_MODEL)) return [...new Set([FAST_LYRIC_MODEL, BACKUP_LYRIC_MODEL, ...models])];
    if (models.includes(BACKUP_LYRIC_MODEL)) return [BACKUP_LYRIC_MODEL, ...models.filter(model => model !== BACKUP_LYRIC_MODEL)];
    return models;
  }

  function selectionError() {
    if (fatalError) return fatalError;
    const retryAfterMs = backoffUntil - Date.now();
    if (retryAfterMs > 0 && !options.signal?.aborted) {
      return translationError(backoffError.code, backoffError.message, backoffError.status, true, retryAfterMs);
    }
    if (controller.signal.aborted) return translationError('UPSTREAM_TIMEOUT', '翻译服务请求超时或已取消', 502, true);
    return lastError || discoveryError || translationError('UPSTREAM_NO_AVAILABLE_MODEL', '接口没有可用于翻译的模型，请检查模型权限或稍后重试', 502, true);
  }

  function rememberTranslation(index, line, status) {
    if (!line || collected[index] || controller.signal.aborted) return;
    collected[index] = line;
    partialStatus = status;
    options.onLine?.(index, line);
  }

  function acceptModelReply(model, result) {
    if (!lyrics) return { model, result };
    const content = result.data.choices[0].message.content;
    const translations = parseLines(content, lyrics.length).map((line, index) => normalizeLine(line, lyrics[index]));
    translations.forEach((line, index) => rememberTranslation(index, line, result.status));
    if (collected.every(Boolean)) return { model: translations.every(Boolean) ? model : null, result: { status: result.status, translations: collected } };
    throw translationError('INVALID_TRANSLATION', '译文为空、重复原文或语言不匹配', 502, true);
  }

  async function tryModel(model) {
    attempted.add(model);
    const candidate = { ...configuration, model };
    let pendingLine = '';
    const attempt = {
      ...options,
      signal: controller.signal,
      timeoutMs: Math.min(timeoutMs, TRANSLATION_TIMEOUT_MS),
      stream: !!lyrics,
      omitTemperature: !!lyrics && (model === FAST_LYRIC_MODEL || model === BACKUP_LYRIC_MODEL),
      onDelta: lyrics && ((delta, status) => {
        const rows = (pendingLine + delta).split('\n');
        pendingLine = rows.pop();
        for (const row of rows) {
          const line = parseNumberedLine(row);
          if (line && lyrics[line.index]) rememberTranslation(line.index, normalizeLine(line.text, lyrics[line.index]), status);
        }
        return !collected.every(Boolean);
      }),
    };
    try {
      let result;
      try {
        result = await requestTranslationModel(candidate, messages, attempt);
      } catch (error) {
        if (attempt.omitTemperature || !['UPSTREAM_HTTP_400', 'UPSTREAM_HTTP_422'].includes(error.code)) throw error;
        if (controller.signal.aborted || backoffUntil > Date.now()) return null;
        result = await requestTranslationModel(candidate, messages, { ...attempt, omitTemperature: true });
      }
      if (!controller.signal.aborted) return acceptModelReply(model, result);
    } catch (error) {
      if (controller.signal.aborted) return null;
      if (collected?.every(Boolean)) return { model: null, result: { status: partialStatus, translations: collected } };
      const temporaryThrottle = error.status === 429 || (error.status === 503 && error.retryAfterMs > 0);
      if (!temporaryThrottle && model === cached?.model && workingModels.get(cacheKey) === cached) workingModels.delete(cacheKey);
      lastError = error;
      observeBackoff(error);
      if (error.code === 'UPSTREAM_HTTP_401' || error.code === 'UPSTREAM_RESPONSE_TOO_LARGE') {
        fatalError = error;
        cancel();
      }
    }
    return null;
  }

  async function tryModels() {
    if (controller.signal.aborted) throw selectionError();
    // Only prioritize models known to the active source. The short, cached catalog check leaves an explicit model usable when /models is unavailable.
    const shouldProbe = lyrics && configured.length && !configured.includes(FAST_LYRIC_MODEL);
    const preferred = prioritizeLyricModels(shouldProbe
      ? [...new Set([...configured, ...(await findModels(true)).filter(model => model === FAST_LYRIC_MODEL || model === BACKUP_LYRIC_MODEL)])]
      : configured);
    const startingModels = new Set(preferred);
    const candidates = preferred.filter(model => !attemptOrder.has(model));
    let discovered = false;
    while (!controller.signal.aborted && backoffUntil <= Date.now()) {
      if (!candidates.length && !discovered) {
        discovered = true;
        const models = prioritizeLyricModels(await findModels()).filter(model => !startingModels.has(model))
          .sort((a, b) => (attemptOrder.get(a) ?? -1) - (attemptOrder.get(b) ?? -1));
        if (controller.signal.aborted || backoffUntil > Date.now()) break;
        candidates.push(...models.filter(model => !attemptOrder.has(model)),
          ...preferred.filter(model => attemptOrder.has(model)),
          ...models.filter(model => attemptOrder.has(model)));
      }
      const model = candidates.shift();
      if (!model) break;
      const selection = await tryModel(model);
      if (timedOut) interruptedModel = model;
      if (selection) return selection;
    }
    throw selectionError();
  }

  try {
    const { model, result } = await tryModels();
    if (controller.signal.aborted) throw selectionError();
    if (model) {
      rememberForSource(workingModels, cacheKey, { model, expires: Date.now() + 10 * 60 * 1000 });
    }
    recentModelAttempts.delete(cacheKey);
    return result;
  } catch (_) {
    if (timedOut && attempted.size && !fatalError && !options.signal?.aborted) {
      // Give models that received no full attempt priority on the next batch.
      const history = recentModelAttempts.get(cacheKey);
      const earlier = history?.expires > Date.now() ? history.models.filter(model => !attempted.has(model)) : [];
      rememberForSource(recentModelAttempts, cacheKey, {
        models: [...earlier, ...attempted].filter(model => model !== interruptedModel).slice(-MAX_RECENT_ATTEMPTS),
        expires: Date.now() + RECENT_ATTEMPTS_TTL_MS
      });
    }
    const error = selectionError();
    if (partialStatus !== undefined && !fatalError && !options.signal?.aborted) {
      return { status: partialStatus, translations: collected, retryAfterMs: error.retryAfterMs };
    }
    error.message = redactTranslationMessage(error.message, configuration, error.code);
    throw error;
  } finally {
    cancel();
    clearTimeout(timer);
    if (options.signal) options.signal.removeEventListener('abort', cancel);
  }
}
async function testTranslationConfiguration(configuration, options) {
  try {
    const result = await requestTranslation(configuration && { ...configuration, enabled: true }, [{ role: 'user', content: 'Reply with OK only.' }], options);
    const content = result.data && result.data.choices && result.data.choices[0] && result.data.choices[0].message && result.data.choices[0].message.content;
    if (typeof content !== 'string' || !content.trim()) return { ok: false, message: '接口已连接，但模型未返回有效内容' };
    return { ok: true, message: '连接成功，模型可用' };
  } catch (error) {
    const code = error.code || 'UPSTREAM_NETWORK_ERROR';
    return { ok: false, code, message: redactTranslationMessage(error.message, configuration, code) };
  }
}

module.exports = { TRANSLATION_RESPONSE_MAX_BYTES, TRANSLATION_TIMEOUT_MS, TRANSLATION_BATCH_TIMEOUT_MS,
  requestTranslation, testTranslationConfiguration, redactTranslationMessage };
