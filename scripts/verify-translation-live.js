'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { requestTranslation } = require('../desktop/translation-client');
const { validateDefaultTranslationConfiguration, loadDefaultTranslationConfiguration } = require('../desktop/default-translation');
const { fetchWithSystemCertificateAuthorities } = require('../desktop/system-certificate-authorities');

async function main() {
  const asarPath = process.argv[2];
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
    { mode: 'configured', lines: ['The morning sun shines through my window.', 'I walk beside the river.', 'I hope to see you again.'] },
    { mode: 'automatic', lines: ['星が静かに輝いている。', '君と歩いた道を覚えている。', '明日もまた会いましょう。'] },
  ];
  const started = Date.now();
  const report = { realExternalService: true, automaticModelSelection: true, passed: false, observations, batches: [] };
  let mode;
  try {
    for (const batch of batches) {
      const { lines } = batch;
      mode = batch.mode;
      const model = mode === 'configured' ? configuration.model : '';
      const result = await requestTranslation({ ...configuration, model, enabled: true, builtin: true }, [
        { role: 'system', content: 'Translate each numbered line into Simplified Chinese. Return only the same numbered lines. Do not include the source text or explanations.' },
        { role: 'user', content: lines.map((line, index) => (index + 1) + '. ' + line).join('\n') },
      ], { fetch });
      const content = result.data.choices[0].message.content;
      const translated = lines.map((line, index) => {
        const match = content.match(new RegExp('(?:^|\\n)\\s*' + (index + 1) + '[.、:：)）]\\s*(.+)'));
        if (!match || !/[\u4e00-\u9fff]/.test(match[1]) || /[\u3040-\u30ff]/.test(match[1]) || match[1].trim() === line) {
          throw new Error('A numbered Chinese translation is missing');
        }
        return match[1].trim();
      });
      observations.successfulReplies++;
      report.batches.push({ mode, source: lines, translations: translated });
    }
    report.passed = true;
  } catch (error) {
    report.failedMode = mode;
    report.error = /^UPSTREAM_[A-Z0-9_]+$/.test(error.code || '') ? error.code : 'LIVE_TRANSLATION_FAILED';
  }
  report.elapsedMs = Date.now() - started;
  const output = path.join(__dirname, '../verification/translation-live-report.json');
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.writeFileSync(output, JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  if (!report.passed) process.exitCode = 1;
}
main().catch(() => { console.error('Live verification could not load the private service configuration'); process.exitCode = 1; });
