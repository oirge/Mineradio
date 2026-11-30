'use strict';

let initialized = false;

function ensureSystemCertificateAuthorities() {
  if (initialized) return;
  initialized = true;
  try {
    const tls = require('node:tls');
    if (typeof tls.getCACertificates !== 'function' || typeof tls.setDefaultCACertificates !== 'function') return;
    const defaults = tls.getCACertificates('default');
    const system = tls.getCACertificates('system');
    if (!system.length) return;
    const certificates = [...new Set(defaults.concat(system).filter(Boolean))];
    if (certificates.length > defaults.length) tls.setDefaultCACertificates(certificates);
  } catch (error) {
    console.warn('[TLS] system CA merge skipped:', error.message);
  }
}

function fetchWithSystemCertificateAuthorities(input, options) {
  ensureSystemCertificateAuthorities();
  return fetch(input, options);
}

module.exports = { ensureSystemCertificateAuthorities, fetchWithSystemCertificateAuthorities };
