'use strict';

const { fetchWithSystemCertificateAuthorities } = require('./system-certificate-authorities');
const { createHash } = require('node:crypto');

const TRANSLATION_RESPONSE_MAX_BYTES = 400000;
const TRANSLATION_TIMEOUT_MS = 45000;
const workingModels = new Map();

function translationError(code, message, status = 502, retryable = true, retryAfterMs = 0) {
  return Object.assign(new Error(message), { code, status, retryable, retryAfterMs });
}
function redactTranslationMessage(value, configuration) {
  if (configuration && configuration.builtin) return '默认翻译服务暂不可用，请稍后重试或使用自定义源';
  let message = String(value || '连接翻译服务失败');
  if (configuration && configuration.apiKey) message = message.split(configuration.apiKey).join('[REDACTED]');
  return message.replace(/https?:\/\/[^\s"'<>]+/gi, '[接口地址]').slice(0, 240);
}
async function readBoundedTranslationResponse(response, controller) {
  const declared = Number(response.headers && response.headers.get('content-length'));
  if (declared > TRANSLATION_RESPONSE_MAX_BYTES) {
    controller.abort();
    if (response.body) void response.body.cancel().catch(() => {});
    throw translationError('UPSTREAM_RESPONSE_TOO_LARGE', '翻译服务响应过大', 502, false);
  }
  if (!response.body || typeof response.body.getReader !== 'function') throw translationError('UPSTREAM_INVALID_RESPONSE', '翻译服务返回空内容', 502, true);
  const reader = response.body.getReader(), decoder = new TextDecoder();
  const cancel = () => { void reader.cancel().catch(() => {}); };
  controller.signal.addEventListener('abort', cancel, { once: true });
  let bytes = 0, text = '';
  try {
    while (true) {
      if (controller.signal.aborted) throw Object.assign(new Error('Aborted'), { name: 'AbortError' });
      const result = await reader.read();
      if (controller.signal.aborted) throw Object.assign(new Error('Aborted'), { name: 'AbortError' });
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
  } finally { controller.signal.removeEventListener('abort', cancel); reader.releaseLock(); }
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
    try { data = JSON.parse(text); } catch (_) { throw translationError('UPSTREAM_INVALID_RESPONSE', '翻译服务返回格式异常', 502, true); }
    if (!response.ok || data && data.error) {
      const status = response.ok ? 502 : response.status;
      const detail = data && data.error;
      const message = typeof detail === 'string' ? detail : detail && detail.message;
      const retryAfter = response.headers.get('retry-after');
      const seconds = Number(retryAfter);
      const retryAfterMs = retryAfter && Number.isFinite(seconds) ? Math.max(0, seconds * 1000)
        : Math.max(0, (Date.parse(retryAfter || '') || 0) - Date.now());
      throw translationError('UPSTREAM_HTTP_' + status, redactTranslationMessage(message || '翻译请求失败（HTTP ' + status + '）', configuration),
        status, status === 408 || status === 429 || status >= 500, retryAfterMs);
    }
    const content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
    if (typeof content !== 'string' || !content.trim()) throw translationError('UPSTREAM_INVALID_RESPONSE', '模型未返回有效译文', 502, true);
    return { text, data, status: response.status };
  } catch (error) {
    if (error.name === 'AbortError') throw translationError('UPSTREAM_TIMEOUT', '翻译服务超过 45 秒未响应', 502, true);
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
  const timer = setTimeout(cancel, timeoutMs);
  const cacheKey = createHash('sha256').update(JSON.stringify([configuration.endpoint, configuration.apiKey,
    configuration.model, configuration.revision, !!configuration.builtin])).digest('hex');
  const cached = workingModels.get(cacheKey);
  const candidates = cached && cached.expires > Date.now() ? [cached.model] : [];
  if (configuration.model && !candidates.includes(configuration.model)) candidates.push(configuration.model);
  const attempted = new Set();
  let discovered = false, lastError;
  try {
    while (!controller.signal.aborted) {
      if (!candidates.length) {
        if (discovered) break;
        discovered = true;
        const url = new URL(configuration.endpoint);
        url.pathname = url.pathname.replace(/\/chat\/completions\/?$/, '/models');
        const headers = { Accept: 'application/json' };
        if (configuration.apiKey) headers.Authorization = 'Bearer ' + configuration.apiKey;
        try {
          const response = await (options.fetch || fetchWithSystemCertificateAuthorities)(url.toString(), {
            method: 'GET', headers, redirect: 'error', signal: controller.signal,
          });
          const text = await readBoundedTranslationResponse(response, controller);
          if (!response.ok) throw translationError('UPSTREAM_HTTP_' + response.status, '无法获取翻译模型列表', response.status, response.status >= 500);
          const data = JSON.parse(text);
          for (const entry of Array.isArray(data.data) ? data.data : []) {
            const model = entry && entry.id;
            if (typeof model === 'string' && model.trim() && model.length <= 200 && !/[\x00-\x1f\x7f]/.test(model)
                && !attempted.has(model) && !candidates.includes(model)) candidates.push(model);
          }
        } catch (error) {
          if (!lastError) lastError = error.code && /^UPSTREAM_/.test(error.code) ? error
            : translationError('UPSTREAM_INVALID_RESPONSE', '无法获取翻译模型列表', 502, true);
          break;
        }
      }
      if (!candidates.length) break;
      const model = candidates.shift();
      if (attempted.has(model)) continue;
      attempted.add(model);
      try {
        let result;
        try {
          result = await requestTranslationModel({ ...configuration, model }, messages, { ...options,
            signal: controller.signal, timeoutMs: Math.min(timeoutMs, 12000) });
        } catch (error) {
          if (!['UPSTREAM_HTTP_400', 'UPSTREAM_HTTP_422'].includes(error.code)) throw error;
          result = await requestTranslationModel({ ...configuration, model }, messages, { ...options,
            signal: controller.signal, timeoutMs: Math.min(timeoutMs, 12000), omitTemperature: true });
        }
        workingModels.delete(cacheKey);
        workingModels.set(cacheKey, { model, expires: Date.now() + 10 * 60 * 1000 });
        if (workingModels.size > 16) workingModels.delete(workingModels.keys().next().value);
        return result;
      } catch (error) {
        workingModels.delete(cacheKey);
        lastError = error;
        if (error.code === 'UPSTREAM_HTTP_401' || error.code === 'UPSTREAM_RESPONSE_TOO_LARGE') break;
      }
    }
    if (controller.signal.aborted) throw translationError('UPSTREAM_TIMEOUT', '翻译服务请求超时或已取消', 502, true);
    throw lastError || translationError('UPSTREAM_NO_AVAILABLE_MODEL', '接口没有可用于翻译的模型，请检查模型权限或稍后重试', 502, true);
  } catch (error) {
    error.message = redactTranslationMessage(error.message, configuration);
    throw error;
  } finally {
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
