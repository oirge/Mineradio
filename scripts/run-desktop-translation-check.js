'use strict';

const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

const TEMP_ROOT = fs.realpathSync.native(os.tmpdir());
const PREFIX = 'mineradio-translation-ci-';
const MARKER = '.mineradio-translation-ci-owner';

function checkedProfile(profile, owner) {
  const absolute = path.resolve(profile);
  assert.equal(path.relative(TEMP_ROOT, path.dirname(absolute)), '', 'Profile must belong to the temporary directory');
  assert.ok(path.basename(absolute).startsWith(PREFIX), 'Unexpected profile prefix');
  assert.ok(!fs.lstatSync(absolute).isSymbolicLink(), 'Profile must not be redirected');
  assert.equal(path.relative(absolute, fs.realpathSync.native(absolute)), '', 'Unexpected profile target');
  assert.ok(owner && fs.readFileSync(path.join(absolute, MARKER), 'utf8') === owner, 'Profile ownership mismatch');
  return absolute;
}

// The Electron process can hold Windows file handles until it exits. Only the
// parent removes this run's profile, after the synchronous child has returned.
function withTranslationProfile(runSync) {
  const profile = fs.mkdtempSync(path.join(TEMP_ROOT, PREFIX));
  const owner = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(path.join(profile, MARKER), owner, { mode: 0o600, flag: 'wx' });
  try {
    return runSync(profile, owner);
  } finally {
    const target = checkedProfile(profile, owner);
    fs.rmSync(target, { recursive: true, maxRetries: 6, retryDelay: 200 });
    assert.ok(!fs.existsSync(target), 'Translation profile was not removed');
  }
}

if (require.main === module) {
  if (process.env.GITHUB_ACTIONS !== 'true' || process.platform !== 'win32' || process.versions.electron) {
    throw new Error('Run the native translation check with Node on Windows GitHub Actions.');
  }
  const child = withTranslationProfile((profile, owner) => spawnSync(require('electron'),
    [path.join(__dirname, 'verify-desktop-translation-electron.js')], {
      stdio: 'inherit', windowsHide: true, timeout: 90000,
      env: { ...process.env, MINERADIO_CI_PROFILE: profile, MINERADIO_CI_PROFILE_OWNER: owner },
    }));
  console.log('Verified cleanup of the temporary translation profile after Electron exited.');
  if (child.error) throw child.error;
  process.exitCode = child.status ?? 1;
}

module.exports = { checkedProfile, withTranslationProfile };
