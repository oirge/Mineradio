'use strict';

const { fetchWithSystemCertificateAuthorities } = require('./system-certificate-authorities');
const { createHash } = require('node:crypto');
const timers = require('node:timers/promises');
const { parseLines, normalizeLine } = require('../public/lyric-translation-result');

const TRANSLATION_RESPONSE_MAX_BYTES = 400000;
const TRANSLATION_TIMEOUT_MS = 45000;
const MODEL_FALLBACK_DELAY_MS = 8000;
const CACHED_MODEL_FALLBACK_DELAY_MS = 20000;
const DISCOVERY_FALLBACK_INTERVAL_MS = 4000;
const DISCOVERED_MODEL_TIMEOUT_MS = 25000;
const MAX_REMEMBERED_SOURCES = 16;
const RECENT_ATTEMPTS_TTL_MS = 120000;
const MAX_RECENT_ATTEMPTS = 64;
const MULTIPLE_RATE_LIMIT_BACKOFF_MS = 5000;
const workingModels = new Map();
const recentModelAttempts = new Map();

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
function redactTranslationMessage(value, configuration) {
  if (configuration && configuration.builtin) return '默认翻译服务暂不可用，请稍后重试或使用自定义源';
  let message = String(value || '连接翻译服务失败');
  if (configuration && configuration.apiKey) message = message.split(configuration.apiKey).join('[REDACTED]');
  return message.replace(/https?:\/\/[^\s"'<>]+/gi, '[接口地址]').slice(0, 240);
}
async function readBoundedTranslationResponse(response, controller, signal = controller.signal) {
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
      text += decoder.decode(result.value, { stream: true });
    }
    return text + decoder.decode();
  } finally { signal.removeEventListener('abort', cancel); reader.releaseLock(); }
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
    const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
    if (configuration.apiKey) headers.Authorization = 'Bearer ' + configuration.apiKey;
    const response = await (options.fetch || fetchWithSystemCertificateAuthorities)(configuration.endpoint, {
      method: 'POST', headers, redirect: 'error', signal: controller.signal,
      body: JSON.stringify({ model: configuration.model, ...(options.omitTemperature ? {} : { temperature: options.temperature == null ? .1 : options.temperature }), messages, stream: false }),
    });
    const text = await readBoundedTranslationResponse(response, controller);
    let data;
    try { data = JSON.parse(text); } catch (_) {
      if (response.ok) throw translationError('UPSTREAM_INVALID_RESPONSE', '翻译服务返回格式异常', 502, true);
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
async function discoverTranslationModels(configuration, fetch, parentSignal) {
  const controller = new AbortController();
  const signal = AbortSignal.any([parentSignal, controller.signal]);
  const url = new URL(configuration.endpoint);
  url.pathname = url.pathname.replace(/\/chat\/completions\/?$/, '/models');
  const headers = { Accept: 'application/json' };
  if (configuration.apiKey) headers.Authorization = 'Bearer ' + configuration.apiKey;
  const response = await fetch(url.toString(), { method: 'GET', headers, redirect: 'error', signal });
  const text = await readBoundedTranslationResponse(response, controller, signal);
  if (!response.ok) throw translationError('UPSTREAM_HTTP_' + response.status, '无法获取翻译模型列表', response.status,
    response.status === 429 || response.status >= 500, readRetryAfterMs(response));
  const data = JSON.parse(text);
  return (Array.isArray(data?.data) ? data.data : []).map(entry => entry?.id).filter(model =>
    typeof model === 'string' && model.trim() && model.length <= 200 && !/[\x00-\x1f\x7f]/.test(model));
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
  const timeoutMs = options.timeoutMs || TRANSLATION_TIMEOUT_MS;
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    cancel();
  }, timeoutMs);
  const preferredModel = configuration.builtin ? configuration.preferredModel : undefined;
  const cacheKey = createHash('sha256').update(JSON.stringify([configuration.endpoint, configuration.apiKey,
    configuration.model, preferredModel, configuration.revision, !!configuration.builtin])).digest('hex');
  const cached = workingModels.get(cacheKey);
  const cachedModel = cached?.expires > Date.now() ? cached.model : null;
  const preferred = [...new Set([cachedModel, preferredModel, configuration.model].filter(Boolean))];
  const startingModels = new Set(preferred);
  const recent = recentModelAttempts.get(cacheKey);
  const previousAttempts = recent?.expires > Date.now() ? recent.models : [];
  const attemptOrder = new Map(previousAttempts.map((model, index) => [model, index]));
  const attempted = new Set();
  const lyrics = options.lyricLines;
  const collected = lyrics ? Array(lyrics.length).fill('') : null;
  let discovery, discoveryError, lastError, fatalError, partialStatus;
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

  const findModels = () => discoverTranslationModels(configuration, options.fetch || fetchWithSystemCertificateAuthorities, controller.signal)
    .then(models => [...new Set(models)].filter(model => !startingModels.has(model))
      .sort((a, b) => (attemptOrder.get(a) ?? -1) - (attemptOrder.get(b) ?? -1)))
    .catch(error => {
      discoveryError = error.code && /^UPSTREAM_/.test(error.code) ? error
        : translationError('UPSTREAM_INVALID_RESPONSE', '无法获取翻译模型列表', 502, true);
      observeBackoff(discoveryError);
      return [];
    });

  function selectionError() {
    if (fatalError) return fatalError;
    const retryAfterMs = backoffUntil - Date.now();
    if (retryAfterMs > 0 && !options.signal?.aborted) {
      return translationError(backoffError.code, backoffError.message, backoffError.status, true, retryAfterMs);
    }
    if (controller.signal.aborted) return translationError('UPSTREAM_TIMEOUT', '翻译服务请求超时或已取消', 502, true);
    return lastError || discoveryError || translationError('UPSTREAM_NO_AVAILABLE_MODEL', '接口没有可用于翻译的模型，请检查模型权限或稍后重试', 502, true);
  }

  function acceptModelReply(model, result) {
    if (!lyrics) return { model, result };
    const content = result.data.choices[0].message.content;
    const translations = parseLines(content, lyrics.length).map((line, index) => normalizeLine(line, lyrics[index]));
    if (translations.every(Boolean)) return { model, result: { status: result.status, translations } };
    translations.forEach((line, index) => {
      if (!collected[index] && line) collected[index] = line;
    });
    if (translations.some(Boolean)) partialStatus = result.status;
    if (collected.every(Boolean)) return { model: null, result: { status: result.status, translations: collected } };
    throw translationError('INVALID_TRANSLATION', '译文为空、重复原文或语言不匹配', 502, true);
  }

  async function tryModels() {
    while (!controller.signal.aborted && backoffUntil <= Date.now()) {
      let model = preferred.shift();
      let modelTimeoutMs = timeoutMs;
      if (!model) {
        const models = await (discovery ||= findModels());
        if (controller.signal.aborted || backoffUntil > Date.now()) break;
        model = models.shift();
        if (!model) break;
        if (models.length) modelTimeoutMs = Math.min(timeoutMs, DISCOVERED_MODEL_TIMEOUT_MS);
      }
      attempted.add(model);
      const candidate = { ...configuration, model };
      const attempt = { ...options, signal: controller.signal, timeoutMs: modelTimeoutMs };
      try {
        let result;
        try {
          result = await requestTranslationModel(candidate, messages, attempt);
        } catch (error) {
          if (!['UPSTREAM_HTTP_400', 'UPSTREAM_HTTP_422'].includes(error.code)) throw error;
          if (controller.signal.aborted || backoffUntil > Date.now()) break;
          result = await requestTranslationModel(candidate, messages, { ...attempt, omitTemperature: true });
        }
        if (controller.signal.aborted) break;
        return acceptModelReply(model, result);
      } catch (error) {
        if (controller.signal.aborted) break;
        const temporaryThrottle = error.status === 429 || (error.status === 503 && error.retryAfterMs > 0);
        if (!temporaryThrottle && model === cached?.model && workingModels.get(cacheKey) === cached) workingModels.delete(cacheKey);
        lastError = error;
        observeBackoff(error);
        if (error.code === 'UPSTREAM_HTTP_401' || error.code === 'UPSTREAM_RESPONSE_TOO_LARGE') {
          fatalError = error;
          cancel();
        }
      }
    }
    throw selectionError();
  }

  try {
    const recentlyWorking = cachedModel && !attemptOrder.has(cachedModel);
    const firstFallbackDelay = preferred.length ? MODEL_FALLBACK_DELAY_MS : DISCOVERY_FALLBACK_INTERVAL_MS;
    const fallbackDelays = recentlyWorking ? [CACHED_MODEL_FALLBACK_DELAY_MS]
      : [firstFallbackDelay, DISCOVERY_FALLBACK_INTERVAL_MS, DISCOVERY_FALLBACK_INTERVAL_MS];
    // Try slow sources gradually and stop launching candidates as soon as a reply is usable.
    let selection = tryModels();
    for (const delay of fallbackDelays) {
      if (await Promise.race([selection, timers.setTimeout(delay, null, { signal: controller.signal })])) break;
      selection = Promise.any([selection, tryModels()]);
    }
    const { model, result } = await selection;
    if (controller.signal.aborted) throw selectionError();
    if (model) {
      const reusingFallback = preferredModel && model !== preferredModel && model === cachedModel;
      const expires = reusingFallback ? cached.expires : Date.now() + 10 * 60 * 1000;
      rememberForSource(workingModels, cacheKey, { model, expires });
    }
    recentModelAttempts.delete(cacheKey);
    return result;
  } catch (_) {
    if (timedOut && attempted.size && !fatalError && !options.signal?.aborted) {
      // Start the next discovery with models that the deadline prevented us from reaching.
      const history = recentModelAttempts.get(cacheKey);
      const earlier = history?.expires > Date.now() ? history.models.filter(model => !attempted.has(model)) : [];
      rememberForSource(recentModelAttempts, cacheKey, {
        models: [...earlier, ...attempted].slice(-MAX_RECENT_ATTEMPTS),
        expires: Date.now() + RECENT_ATTEMPTS_TTL_MS
      });
    }
    const error = selectionError();
    if (partialStatus !== undefined && !fatalError && !options.signal?.aborted) {
      return { status: partialStatus, translations: collected, retryAfterMs: error.retryAfterMs };
    }
    error.message = redactTranslationMessage(error.message, configuration);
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
  } catch (error) { return { ok: false, code: error.code || 'UPSTREAM_NETWORK_ERROR', message: redactTranslationMessage(error.message, configuration) }; }
}

module.exports = { TRANSLATION_RESPONSE_MAX_BYTES, TRANSLATION_TIMEOUT_MS, requestTranslation, testTranslationConfiguration, redactTranslationMessage };
