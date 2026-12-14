'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { withTranslationProfile, checkedProfile } = require('../scripts/run-desktop-translation-check');

test('native translation verification keeps the profile until the child exits and preserves its result', () => {
  let saved;
  const child = withTranslationProfile((profile, owner) => {
    saved = profile;
    assert.equal(checkedProfile(profile, owner), profile);
    fs.mkdirSync(path.join(profile, 'session'));
    fs.writeFileSync(path.join(profile, 'session', 'settings.json'), '{}');
    return { status: 7 };
  });
  assert.equal(child.status, 7);
  assert.equal(fs.existsSync(saved), false);
});

test('a launch failure is reported after cleanup and an unrelated profile is never accepted', () => {
  let saved;
  assert.throws(() => withTranslationProfile((profile, owner) => {
    saved = profile;
    assert.throws(() => checkedProfile(profile, 'different-owner'), /ownership mismatch/);
    assert.throws(() => checkedProfile(path.dirname(profile), owner), /temporary directory/);
    assert.throws(() => checkedProfile(path.join(profile, 'nested'), owner), /temporary directory/);
    throw new Error('simulated launch error');
  }), /simulated launch error/);
  assert.equal(fs.existsSync(saved), false);
});
