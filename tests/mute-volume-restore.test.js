'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../public/app.js'), 'utf8');
function block(start, end) {
  const from = source.indexOf(start), to = source.indexOf(end, from);
  assert.ok(from >= 0 && to > from);
  return source.slice(from, to);
}
test('the real mute hotkey restores the last volume through repeated toggles, including one percent', () => {
  const context = vm.createContext({
    targetVolume: 1, lastNonZeroVolume: 1,
    scheduleVolumePreference() {}, applyVolumeToAudio() {}, updateVolumeUi() {}, showToast() {},
  });
  vm.runInContext(block('function setVolume(value, silent)', 'function adjustVolumeByKeyboard(delta)')
    + block('function toggleMute()', 'function bindVolumeControls()'), context);
  for (const volume of [0.37, 0.01, 0.005, 0.8]) {
    context.setVolume(volume, true);
    for (let repeat = 0; repeat < 5; repeat++) {
      context.toggleMute();
      assert.equal(context.targetVolume, 0);
      context.toggleMute();
      assert.equal(context.targetVolume, volume);
    }
  }
});
