'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { setTimeout: wait } = require('node:timers/promises');
const { requestTranslation } = require('../desktop/translation-client');
const { buildMessages } = require('../public/lyric-translation-result');
const { validateDefaultTranslationConfiguration, loadDefaultTranslationConfiguration } = require('../desktop/default-translation');
const { fetchWithSystemCertificateAuthorities } = require('../desktop/system-certificate-authorities');

// Use the player's bounded retry policy for full lyric batches.
const retryDelays = [2000, 5000];
const maxRetryAfterMs = 120000;

function publicErrorCode(error) {
  return /^(UPSTREAM_[A-Z0-9_]+|INVALID_TRANSLATION)$/.test(error.code || '') ? error.code : 'LIVE_TRANSLATION_FAILED';
}

async function verifyBatch(configuration, lines, fetch, attempts) {
  const translations = Array(lines.length).fill('');
  let pending = lines.map((text, index) => ({ text, target: 'Simplified Chinese', index }));
  for (let attempt = 0; ; attempt++) {
    const started = Date.now();
    let error;
    try {
      const result = await requestTranslation(configuration, buildMessages(pending), { fetch, lyricLines: pending });
      pending = pending.filter((item, index) => {
        const line = result.translations[index];
        if (!line || /[\u3040-\u30ff]/.test(line)) return true;
        translations[item.index] = line;
        return false;
      });
      if (!pending.length) {
        attempts.push({ elapsedMs: Date.now() - started, remainingLines: 0 });
        return translations;
      }
      error = Object.assign(new Error('A numbered Chinese translation is missing'), {
        code: 'INVALID_TRANSLATION', retryAfterMs: result.retryAfterMs
      });
    } catch (failure) {
      error = failure;
    }
    const retryAfterMs = Number(error.retryAfterMs) || 0;
    attempts.push({ error: publicErrorCode(error), elapsedMs: Date.now() - started, remainingLines: pending.length, retryAfterMs });
    if (error.retryable === false || attempt >= retryDelays.length || retryAfterMs > maxRetryAfterMs) throw error;
    await wait(Math.max(retryDelays[attempt], retryAfterMs));
  }
}

async function main() {
  const asarPath = process.argv[2];
  const pauseUntilInput = process.env.MINERADIO_AUTOMATIC_TRANSLATION_PAUSE_UNTIL;
  const automaticPauseUntil = pauseUntilInput ? Date.parse(pauseUntilInput) : 0;
  if (!Number.isFinite(automaticPauseUntil)) {
    console.error('The automatic translation pause must have a valid UTC end time.');
    process.exitCode = 1;
    return;
  }
  const configuration = asarPath
    ? validateDefaultTranslationConfiguration(JSON.parse((await import('@electron/asar')).extractFile(asarPath, 'desktop/default-translation.json').toString('utf8')))
    : loadDefaultTranslationConfiguration();
  if (!configuration) throw new Error('Private translation configuration is unavailable');
  const observations = { listings: 0, attempts: 0, successfulReplies: 0, httpStatuses: {}, aborted: 0, networkErrors: 0 };
  const fetch = async (url, options) => {
    if (options.method === 'GET') observations.listings++;
    else observations.attempts++;
    try {
      const response = await fetchWithSystemCertificateAuthorities(url, options);
      observations.httpStatuses[response.status] = (observations.httpStatuses[response.status] || 0) + 1;
      return response;
    } catch (error) {
      if (options.signal.aborted) observations.aborted++;
      else observations.networkErrors++;
      throw error;
    }
  };
  const batches = [
    { mode: 'configured', lines: [
      'The morning sun shines through my window.', 'I walk beside the river.', 'I hope to see you again.',
      'A lantern stands beside the door.', 'The wind carries autumn leaves.', 'Your letter is still on the table.',
    ] },
    { mode: 'automatic', lines: [
      '窓から朝の光が差し込む。', '最後の電車はもう出てしまった。', '川のそばで君を待っている。',
      '星が静かに輝いている。', 'あの夏の日を忘れない。', '明日もまた会いましょう。',
    ] },
  ];
  const started = Date.now();
  const report = { realExternalService: true, automaticModelSelection: true, passed: false, observations, batches: [], batchAttempts: {} };
  let mode;
  try {
    for (const batch of batches) {
      const { lines } = batch;
      mode = batch.mode;
      if (mode === 'automatic' && Date.now() < automaticPauseUntil) {
        report.automaticDeferredUntil = new Date(automaticPauseUntil).toISOString();
        break;
      }
      const selected = mode === 'configured' ? configuration : { ...configuration, model: '', preferredModel: undefined };
      const attempts = report.batchAttempts[mode] = [];
      const translated = await verifyBatch({ ...selected, enabled: true, builtin: true }, lines, fetch, attempts);
      observations.successfulReplies++;
      report.batches.push({ mode, source: lines, translations: translated });
    }
    report.passed = report.batches.length === batches.length;
  } catch (error) {
    report.failedMode = mode;
    report.error = publicErrorCode(error);
  }
  report.elapsedMs = Date.now() - started;
  report.releaseEligible = report.passed || Boolean(report.automaticDeferredUntil && report.batches.some(batch => batch.mode === 'configured'));
  const output = path.join(__dirname, '../verification/translation-live-report.json');
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  if (!report.releaseEligible) process.exitCode = 1;
}
main().catch(() => { console.error('Live verification could not load the private service configuration'); process.exitCode = 1; });
