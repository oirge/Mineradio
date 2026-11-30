'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('系统根证书在首次出站请求前合并一次', async () => {
  const source = fs.readFileSync(require.resolve('../desktop/system-certificate-authorities'), 'utf8');
  const calls = [];
  const context = {
    module: { exports: {} },
    require(name) {
      assert.equal(name, 'node:tls');
      return {
        getCACertificates(type) {
          calls.push(type);
          return type === 'system' ? ['shared', 'system'] : ['bundled', 'shared'];
        },
        setDefaultCACertificates(certs) { calls.push([...certs]); },
      };
    },
    async fetch(url, options) { calls.push([url, options]); return { ok: true }; },
  };
  vm.runInNewContext(source, context);
  assert.deepEqual(calls, []);
  const { ensureSystemCertificateAuthorities, fetchWithSystemCertificateAuthorities } = context.module.exports;
  const options = { method: 'GET' };
  assert.deepEqual(await fetchWithSystemCertificateAuthorities('https://example.test/', options), { ok: true });
  ensureSystemCertificateAuthorities();
  assert.deepEqual(calls, ['default', 'system', ['bundled', 'shared', 'system'], ['https://example.test/', options]]);
});
