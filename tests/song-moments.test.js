'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const key = 'mineradio-track-moments-v1';
const source = fs.readFileSync(path.join(__dirname, '../public/song-moments.js'), 'utf8');
const plain = value => JSON.parse(JSON.stringify(value));

function load() {
  const a = { type: 'local', localFilePathAbsolute: 'D:\\Music\\A.wav', localKey: 'old' };
  const values = new Map(), calls = [];
  values.set(key, JSON.stringify({ 'path:d:/music/a.wav': [
    { id: 'one', at: 32.25, text: 'Intro' }, { id: 'two', at: 12, text: '  Verse  ' },
    { id: 'one', at: 10, text: 'Duplicate' }, { id: 'invalid', at: -1, text: 'Neg' },
  ] }));
  const host = {
    audio: { src: 'blob:test-track', readyState: 1, duration: 100, currentTime: 0 },
    currentLocalSong: a,
    currentCoverSong: () => host.selected || host.currentLocalSong,
    specialLikedSongKey: song => 'local-key:' + song.localKey,
    normalizeLocalLibraryPathKey: value => value.replace(/\\/g, '/').toLowerCase(),
    syncBeatMapPlaybackCursor: time => calls.push(['beat', time]),
    schedulePlaybackProgressUi: (reason, immediate) => calls.push([reason, immediate]),
    savePlaybackSession: immediate => calls.push(['session', immediate]),
    document: { getElementById: id => id === 'moments-modal' ? { addEventListener() {} } : null },
    localStorage: { getItem: id => values.get(id), setItem: (id, value) => values.set(id, value) },
    backupPersistentUiState: patch => calls.push(['persist', patch]),
  };
  vm.runInNewContext(source, { window: host });
  return { host, a, calls, api: host.MineradioTrackMoments, values };
}

test('uses the current loaded track and rejects stale marker clicks after switching', () => {
  const { api, host, a, calls } = load();
  const initial = api.current();
  assert.deepEqual(plain(initial.items), [{ id: 'two', at: 12, text: 'Verse' }, { id: 'one', at: 32.25, text: 'Intro' }]);
  assert.equal(api.seek(initial.trackId, 'one'), true);
  assert.equal(host.audio.currentTime, 32.25);
  assert.deepEqual(calls, [['beat', 32.25], ['song-moment-seek', true], ['session', true]]);
  host.selected = { ...a, localFilePathAbsolute: 'D:\\Music\\B.wav', localKey: 'other' };
  assert.equal(api.current(), null);
  assert.equal(api.seek(initial.trackId, 'one'), false);
  host.selected = host.currentLocalSong = { ...a, localKey: 'after-metadata-scan' };
  assert.equal(api.current().items.length, 2);
  assert.equal(api.seek(initial.trackId, 'one'), false);
});

test('backups carry relative identity, remap another drive, and preserve old backups', () => {
  const { api, host, a, values } = load();
  const entries = api.collectPortable({ byPath: {
    'd:/music/a.wav': { folder: 0, rel: 'A.wav', size: 3, mtime: 4 },
  }, byKey: {} });
  assert.equal(entries[0].rel, 'A.wav');
  assert.doesNotMatch(JSON.stringify(entries), /d:\//i);
  assert.equal(api.restorePortable(null, () => { throw new Error('unexpected'); }), true);
  assert.equal(api.current().items.length, 2);
  assert.equal(api.restorePortable(entries, row => ({ pathKey: 'h:/new/' + row.rel.toLowerCase() })), true);
  assert.equal(api.current().items.length, 0);
  host.currentLocalSong = { ...a, localFilePathAbsolute: 'H:\\New\\A.wav' };
  assert.equal(api.current().items.length, 2);
  assert.equal(JSON.parse(values.get(key))['d:/music/a.wav'], undefined);
  assert.equal(api.restorePortable([], () => null), true);
  assert.equal(api.current().items.length, 0);
});
