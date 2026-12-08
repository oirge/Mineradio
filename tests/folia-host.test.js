'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const appSource = fs.readFileSync(path.join(__dirname, '../public/app.js'), 'utf8');
const bridgeSource = fs.readFileSync(path.join(__dirname, '../public/folia-host.js'), 'utf8');
function block(start, end) {
    const from = appSource.indexOf(start);
    const to = appSource.indexOf(end, from);
    assert.ok(from >= 0 && to > from, `Missing host source: ${start}`);
    return appSource.slice(from, to);
}
const playlistSource = block('function normalizeLocalPlaylistKind(kind)', 'function localSongIndexByKey(songs, key)');
const favoriteSource = block('function specialLikedSongPath(song)', 'function isSongLiked(song)');
const volumeSource = block('function setVolume(value, silent)', 'function adjustVolumeByKeyboard(delta)');
const shuffleSource = block('function shufflePlayQueueOnce(opts)', '/**\n * 下一首');
const playbackPlaylistSource = block('function localSongIndexByKey(songs, key)', 'function openLocalPlaybackPlaylistManager()');

function element(id, tagName = 'DIV') {
    const classes = new Set();
    return {
        id, tagName, inert: false, hidden: false, children: [], attributes: {}, listeners: new Map(), isConnected: true,
        classList: {
            toggle(name, force) { const value = force === undefined ? !classes.has(name) : force; value ? classes.add(name) : classes.delete(name); return value; },
            remove(name) { classes.delete(name); }, contains(name) { return classes.has(name); },
        },
        setAttribute(name, value) { this.attributes[name] = value; },
        removeAttribute(name) { delete this.attributes[name]; },
        addEventListener(name, callback) { this.listeners.set(name, callback); },
        appendChild(child) { this.children.push(child); child.parent = this; },
        remove() { this.parent.children.splice(this.parent.children.indexOf(this), 1); this.isConnected = false; },
        focus() {}, click() { this.clicks = (this.clicks || 0) + 1; },
    };
}

function harness(options = {}) {
    const storage = new Map(), listeners = new Map(), timers = new Map(), messages = [], calls = [], dbFavorites = [], preloadReleases = [];
    if (options.savedMode) storage.set('mineradio-player-interface-v1', options.savedMode);
    if (options.savedVisuals !== undefined) storage.set('mineradio-folia-local-visuals-v1',
        typeof options.savedVisuals === 'string' ? options.savedVisuals : JSON.stringify({ state: options.savedVisuals }));
    const documentElement = element('html');
    if (options.preloadFolia) documentElement.classList.toggle('folia-mode-preload', true);
    const mount = element('folia-interface'), status = element('folia-load-status'), original = element('renderer'), titlebar = element('desktop-titlebar');
    const updateModal = element('update-modal');
    mount.hidden = true;
    mount.setAttribute('aria-hidden', 'true');
    const fileInput = element('file-input', 'INPUT'); fileInput.type = 'file';
    const video = element('background', 'VIDEO');
    video.src = 'blob:background'; video.paused = false;
    video.pause = () => { video.paused = true; calls.push('video-pause'); };
    video.play = () => { video.paused = false; calls.push('video-play'); return Promise.resolve(); };
    const shell = element('desktop-window-shell'); shell.children = [titlebar, original, video, fileInput, mount, updateModal];
    const nodes = new Map([shell, mount, status, fileInput].map(node => [node.id, node]));
    function cloneFrame() {
        if (options.frameError) throw new Error('Frame creation failed');
        const frame = element('folia-frame', 'IFRAME');
        frame.contentWindow = { postMessage(data, origin) { messages.push({ ...structuredClone(data), origin }); } };
        return frame;
    }
    nodes.set('folia-frame-template', { content: { firstElementChild: { cloneNode: cloneFrame } } });
    const earlyFrame = options.earlyFrame ? cloneFrame() : null;
    if (earlyFrame) {
        earlyFrame.setAttribute('data-folia-host-pending', '');
        mount.appendChild(earlyFrame);
    }
    const buttons = ['folia-switch-btn', 'folia-floating-switch'].map(id => element(id, 'BUTTON'));
    let timerId = 0, requestId = 0;
    const tracks = ['a', 'b', 'c'].map(id => ({ type: 'local', localKey: id, localPath: `D:/Music/${id}.flac`, name: `Track ${id}`, artist: 'Artist', album: 'Album', duration: 200, localFile: { privateAudio: true } }));
    const document = {
        hidden: false, documentElement, body: element('body'), listeners: new Map(),
        getElementById: id => id === 'folia-frame' ? mount.children[0] || null : nodes.get(id) || null,
        querySelectorAll: query => query === '[data-folia-switch]' ? buttons : query === '#desktop-window-shell video' ? [video] : [],
        addEventListener(name, callback) { this.listeners.set(name, callback); },
    };
    const context = vm.createContext({
        console: { ...console, warn() { calls.push('restore-warning'); } },
        document, location: { origin: 'http://127.0.0.1:3000' }, URL, Blob,
        addEventListener: (name, callback) => listeners.set(name, callback),
        setTimeout: (callback, delay) => { const id = ++timerId; timers.set(id, { callback, delay }); return id; },
        clearTimeout: id => timers.delete(id),
        localStorage: {
            getItem(key) {
                if (options.modeReadError && key === 'mineradio-player-interface-v1') throw new Error('Storage unavailable');
                return storage.get(key) || null;
            },
            setItem: (key, value) => storage.set(key, value),
        },
        setPersistentLocalStorageItem: (key, value) => storage.set(key, value),
        backupPersistentUiState() {},
        localLibrarySongs: tracks, localLibraryReady: true, playQueue: tracks.map(song => ({ ...song })), currentIdx: 0,
        audio: { src: 'blob:host-audio', currentTime: 37, duration: 200, playbackRate: 1, volume: 1, paused: false, ended: false, muted: false },
        targetVolume: 0.65, lastNonZeroVolume: 0.65, playMode: 'loop', lyricsLines: [],
        SPECIAL_LIKED_PLAYLIST_ID: 'special-liked', SPECIAL_LIKED_PLAYLIST_STORE_KEY: 'favorites',
        LOCAL_PLAYLISTS_STORE_KEY: 'playlists', LOCAL_PLAYBACK_SOURCE_STORE_KEY: 'playback-source',
        localPlaylists: null, specialLikedSongRefs: null, localLibraryPlaylistSelection: 'library', localLibraryPlaybackSelection: 'library',
        localPlaylistSongLookupCache: { source: null, length: -1, firstKey: '', lastKey: '', byKey: Object.create(null), byPath: Object.create(null) },
        playlistPanelLastDomSignature: '', miniQueueOpen: false, shuffledPlayQueueArrays: new WeakSet(),
        songCoverSrc: song => song.cover || '', playbackDurationFromSong: song => song.duration,
        syncLocalLibraryDbFavorite: (song, liked) => dbFavorites.push({ id: song.localKey, liked }),
        cloneSong: song => ({ ...song }), cloneSongList: songs => songs.map(song => ({ ...song })),
        savePlaybackSession: () => calls.push('save-session'), clearLocalLibraryPassiveQueue: () => calls.push('clear-passive'),
        safeRenderQueuePanel: () => calls.push('render-queue'), safeShelfRebuild: () => calls.push('rebuild-shelf'),
        markQueueContentChanged() {}, updateLikeButtons() {}, showToast() {}, updateVolumeUi() {}, scheduleVolumePreference() {},
        suspendMainRenderLoop: () => calls.push('suspend-render'), resumeMainRenderLoop: () => calls.push('resume-render'),
        scheduleMainRendererViewportRefresh: () => calls.push('refresh-viewport'),
        scheduleGlassDisplacementMapUpdate: () => calls.push('refresh-glass'),
        syncBeatMapPlaybackCursor() {}, schedulePlaybackProgressUi() {},
        applyVolumeToAudio: () => { context.audio.muted = false; },
        getPlaybackCurrentSeconds: () => context.audio.currentTime,
        getPlaybackDurationSeconds: () => context.audio.duration,
        localSearchPool: () => context.localLibrarySongs,
        togglePlay: async () => { context.audio.paused = !context.audio.paused; },
        playQueueAt: async index => {
            calls.push('play-track');
            if (context.playMode === 'shuffle' && !context.shuffledPlayQueueArrays.has(context.playQueue)) {
                context.currentIdx = index; context.shufflePlayQueueOnce({ toast: false }); index = context.currentIdx;
            }
            context.currentIdx = index; context.currentLocalSong = context.playQueue[index]; context.audio.currentTime = 0;
        },
    });
    context.window = context;
    context.currentLocalSong = context.playQueue[0];
    const removeRootClass = documentElement.classList.remove;
    documentElement.classList.remove = name => {
        if (name === 'folia-mode-preload' && documentElement.classList.contains(name)) {
            preloadReleases.push({
                active: context.isFoliaInterfaceActive(),
                bodyActive: document.body.classList.contains('folia-interface-active'),
                hidden: mount.hidden,
                ariaHidden: mount.attributes['aria-hidden'],
                inert: original.inert,
                renderSuspended: calls.includes('suspend-render'),
                switchLabels: buttons.map(button => button.textContent),
            });
        }
        removeRootClass(name);
    };
    vm.runInContext(`${playlistSource}\n${favoriteSource}\n${volumeSource}\n${shuffleSource}\n${bridgeSource}`, context);
    if (options.activate !== false) context.MineradioFoliaHost.setInterface('folia');
    const frame = () => mount.children[0];
    async function request(method, params = {}, envelope = {}) {
        const id = String(++requestId);
        await listeners.get('message')({ source: frame().contentWindow, origin: context.location.origin,
            data: { channel: 'mineradio-folia', version: 1, type: 'request', id, method, params }, ...envelope });
        return messages.find(message => message.type === 'response' && message.id === id);
    }
    function runTimer(delay) {
        const entry = [...timers.entries()].find(([, timer]) => timer.delay === delay);
        assert.ok(entry, `Expected timer with ${delay}ms delay`);
        timers.delete(entry[0]); entry[1].callback();
    }
    return { context, tracks, document, mount, frame, earlyFrame, status, original, titlebar, updateModal, video, fileInput, storage, messages, calls, dbFavorites, preloadReleases, timers, listeners, request, runTimer };
}

test('Folia one-shot shuffle keeps the loaded song, position and playback mode', async () => {
    const h = harness(), media = h.context.audio, track = h.context.playQueue[h.context.currentIdx];
    const revision = h.context.MineradioFoliaHost.getState().queueRevision;
    const result = await h.request('shuffleQueue');
    assert.equal(result.ok, true);
    assert.equal(h.context.audio, media);
    assert.equal(media.currentTime, 37);
    assert.equal(h.context.playMode, 'loop');
    assert.equal(h.context.playQueue[h.context.currentIdx], track);
    assert.equal(h.context.playQueue.length, 3);
    assert.ok(result.result.queueRevision > revision);
});

test('Folia analysis projects only the current cached track and keeps large arrays out of state', async () => {
    const h = harness();
    h.context.beatMapCache = { 'local:a': { cameraBeats: [
        { time: 2, combo: 'downbeat', strength: 0.8, low: 0.8, body: 0.1, snap: 0.1 },
        { time: 1, strength: 0.4 },
    ], pulseBeats: [{ time: 2, strength: 0.9, low: 0.8, snap: 0.1 }],
    vocalBand: { fps: 50, db: [-80, -20], top: -20, onsets: [1] } },
    'local:b': { beats: [99] } };
    h.context.audioCtx = { baseLatency: 0.02, outputLatency: 0.04 };
    const reply = await h.request('getAnalysis');
    assert.equal(reply.ok, true);
    assert.equal(reply.result.trackId, 'local-key:a');
    assert.deepEqual(reply.result.beats.map(event => event.t), [1, 2]);
    assert.equal(reply.result.beats[1].kind, 'downbeat');
    assert.equal(reply.result.drums.kinds[0], 0);
    assert.equal(reply.result.vocal.db[1], -20);
    const state = h.context.MineradioFoliaHost.getState();
    assert.ok(Math.abs(state.outputLatency - 0.06) < 1e-8);
    assert.equal(state.beats, undefined); assert.equal(state.drums, undefined); assert.equal(state.vocal, undefined);
    h.context.currentIdx = 1;
    const next = await h.request('getAnalysis');
    assert.equal(next.result.trackId, 'local-key:b'); assert.deepEqual(next.result.beats.map(event => event.t), [99]);
    assert.equal(next.result.vocal, null);
});

test('Folia playback settings use the real host setters, persistence and existing audio decks', async () => {
    const h = harness(), audio = h.context.audio, queue = h.context.playQueue;
    h.context.currentLocalSong.localReplayGain = { trackGainDb: -2 };
    const second = { playbackRate: 1 };
    Object.assign(h.context, {
        audioDeckList: [{ el: audio }, { el: second }],
        PLAYBACK_RATE_STORE_KEY: 'rate', SLEEP_TIMER_STORE_KEY: 'sleep', REPLAY_GAIN_STORE_KEY: 'gain', GAPLESS_STORE_KEY: 'gapless',
        clampRange: (n, low, high) => Math.max(low, Math.min(high, n)),
        applyReplayGainForCurrentSong: () => h.calls.push('apply-replaygain'),
        gaplessEnabledForHandoff: () => h.context.gaplessSettings.enabled || h.context.gaplessSettings.crossfadeSeconds > 0,
        releaseGaplessPrefetch: () => h.calls.push('release-prefetch'), updateGaplessControls() {},
    });
    vm.runInContext(block('var PLAYBACK_RATE_MIN', 'function toggleVolumePanel(e) {')
        + block('var REPLAY_GAIN_PREAMP_MIN', 'function readSavedReplayGainSettings()')
        + block('function updateReplayGainControls()', 'function initReplayGainControls()')
        + block('var GAPLESS_CROSSFADE_MIN_SECONDS', 'var gaplessSettings')
        + block('function normalizeGaplessSettings(raw)', 'function readSavedGaplessSettings()')
        + block('function commitGaplessSettings()', 'function initGaplessControls()')
        + '\nvar gaplessSettings = { enabled: true, crossfadeSeconds: 0 };', h.context);
    let reply = await h.request('setPlaybackRate', { rate: 1.5 });
    assert.equal(reply.ok, true); assert.equal(reply.result.playbackRate, 1.5);
    assert.equal(second.playbackRate, 1.5); assert.deepEqual(JSON.parse(h.storage.get('rate')), { rate: 1.5 });
    reply = await h.request('setSleepTimer', { mode: '30' });
    assert.equal(reply.result.sleepTimer.mode, '30'); assert.ok(reply.result.sleepTimer.dueAt > Date.now());
    assert.deepEqual(JSON.parse(h.storage.get('sleep')), { mode: '30' });
    await h.request('setSleepTimer', { mode: 'off' });
    assert.equal(h.context.sleepTimerState.dueAt, 0);
    reply = await h.request('setReplayGain', { enabled: true, mode: 'album', preampDb: 99, clipGuard: false });
    assert.equal(reply.ok, true); assert.equal(reply.result.replayGain.preampDb, 12);
    assert.deepEqual(JSON.parse(h.storage.get('gain')), { enabled: true, mode: 'album', preampDb: 12, clipGuard: false });
    assert.ok(h.calls.includes('apply-replaygain'));
    reply = await h.request('setGapless', { enabled: false, crossfadeSeconds: 99 });
    assert.equal(reply.ok, true); assert.equal(reply.result.gapless.crossfadeSeconds, 10);
    assert.deepEqual(JSON.parse(h.storage.get('gapless')), { enabled: false, crossfadeSeconds: 10 });
    // Invalid compound edits must fail before changing any valid field in the same request.
    for (const [method, params] of [['setPlaybackRate', { rate: NaN }], ['setSleepTimer', { mode: '90' }],
        ['setReplayGain', { enabled: false, preampDb: 'bad' }], ['setGapless', { enabled: true, crossfadeSeconds: Infinity }]]) {
        assert.equal((await h.request(method, params)).ok, false);
    }
    assert.equal(h.context.replayGainSettings.enabled, true); assert.equal(h.context.gaplessSettings.enabled, false);
    assert.equal(h.context.audio, audio); assert.equal(h.context.playQueue, queue); assert.equal(h.context.audio.paused, false);
    // Host-side edits are projected too; the snapshot must not share mutable settings objects.
    h.context.gaplessSettings.enabled = true;
    const snapshot = (await h.request('getState')).result;
    assert.equal(snapshot.gapless.enabled, true); snapshot.gapless.enabled = false;
    assert.equal(h.context.gaplessSettings.enabled, true);
});

test('Folia analysis sends one snapshot per track or cache revision, not on every state/audio tick', async () => {
    const h = harness();
    h.context.beatMapCache = { 'local:a': { cameraBeats: [{ time: 1 }], analyzedAt: 1 } };
    await h.request('getState'); h.messages.length = 0;
    h.runTimer(200); h.runTimer(200); h.runTimer(200);
    assert.equal(h.messages.filter(message => message.event === 'analysis').length, 1);
    assert.equal(h.messages.filter(message => message.event === 'state').length, 3);
    h.context.beatMapCache['local:a'].cameraBeats.push({ time: 2 });
    h.runTimer(200); h.runTimer(200);
    assert.equal(h.messages.filter(message => message.event === 'analysis').length, 2);
    h.context.currentIdx = 2; h.runTimer(200);
    const latest = h.messages.filter(message => message.event === 'analysis').at(-1).data;
    assert.equal(latest.trackId, 'local-key:c'); assert.equal(latest.source, 'live'); assert.equal(latest.drums, null);
});

test('Folia discards a late disk analysis after switching tracks and never starts an analysis job', async () => {
    const h = harness(); let resolveA;
    h.context.localBeatDiskKey = (key, mode) => key + ':' + mode;
    h.context.readBeatDiskCache = key => key.startsWith('a:') ? new Promise(resolve => { resolveA = resolve; }) : Promise.resolve(null);
    h.context.startLocalBeatAnalysis = () => assert.fail('must not start a second analysis job');
    h.context.applyLocalBeatMap = () => assert.fail('must not change the cinema mode');
    await h.request('getAnalysis');
    h.context.currentIdx = 1;
    await h.request('getAnalysis');
    resolveA({ cameraBeats: [123] });
    await new Promise(resolve => setImmediate(resolve));
    const result = (await h.request('getAnalysis')).result;
    assert.equal(result.trackId, 'local-key:b'); assert.deepEqual(result.beats, []);
    assert.equal(h.context.audio.currentTime, 37); assert.equal(h.storage.has('local-beat-prefs'), false);
});

test('Folia language commands use the host preference without changing playback or metadata', async () => {
    const h = harness();
    h.context.setUiLanguage = language => {
        h.context.uiLanguage = language;
        h.context.setPersistentLocalStorageItem('mineradio-ui-language-v1', language);
    };
    h.tracks[0].name = '歌词';
    assert.equal(h.context.MineradioFoliaHost.getState().uiLanguage, 'zh-CN');
    const reply = await h.request('setUiLanguage', { language: 'en' });
    assert.equal(reply.ok, true);
    assert.equal(reply.result.uiLanguage, 'en');
    assert.equal(h.storage.get('mineradio-ui-language-v1'), 'en');
    assert.equal(h.context.audio.currentTime, 37);
    assert.equal(h.tracks[0].name, '歌词');
    const invalid = await h.request('setUiLanguage', { language: 'invalid' });
    assert.equal(invalid.ok, false);
    assert.equal(invalid.error.code, 'INVALID_LANGUAGE');
    assert.equal(h.context.uiLanguage, 'en');
});

test('saved Folia startup takes ownership before releasing the first-paint state', () => {
    const h = harness({ savedMode: 'folia', preloadFolia: true, earlyFrame: true, activate: false });
    assert.deepEqual(h.mount.children, [h.earlyFrame], 'Reuse the frame whose navigation already started');
    assert.equal(h.earlyFrame.attributes['data-folia-host-pending'], undefined);
    assert.ok(h.messages.some(message => message.event === 'visibility' && message.data.active), 'Wake a waiting child');
    assert.equal(h.document.documentElement.classList.contains('folia-mode-preload'), false);
    assert.equal(h.context.isFoliaInterfaceActive(), true);
    assert.equal(h.document.body.classList.contains('folia-interface-active'), true);
    assert.equal(h.mount.hidden, false);
    assert.equal(h.mount.attributes['aria-hidden'], 'false');
    assert.deepEqual(h.preloadReleases, [{
        active: true, bodyActive: true, hidden: false, ariaHidden: 'false', inert: true, renderSuspended: true,
        switchLabels: ['Mineradio', 'Mineradio'],
    }]);
    assert.equal(h.original.inert, true);
    assert.equal(h.calls.filter(call => call === 'suspend-render').length, 1);
    assert.equal(h.context.audio.currentTime, 37);
    assert.equal(h.context.audio.paused, false);
    assert.deepEqual(Array.from(h.context.playQueue, song => song.localKey), ['a', 'b', 'c']);
    assert.equal(h.calls.includes('play-track'), false);

    h.context.MineradioFoliaHost.setInterface('mineradio');
    assert.equal(h.document.documentElement.classList.contains('folia-mode-preload'), false);
    assert.equal(h.mount.hidden, true);
    assert.equal(h.original.inert, false);
    assert.equal(h.calls.includes('resume-render'), true);
    assert.equal(h.calls.includes('refresh-glass'), true);
});

test('startup switches remain usable after a Folia timeout and allow a fresh retry', () => {
    for (const id of ['folia-switch-btn', 'folia-floating-switch']) {
        const h = harness({ savedMode: 'folia', preloadFolia: true, activate: false });
        const button = h.document.querySelectorAll('[data-folia-switch]').find(node => node.id === id);
        const frame = h.frame();
        h.runTimer(20000);
        assert.equal(h.status.classList.contains('failed'), true);
        assert.equal(h.document.documentElement.classList.contains('folia-mode-preload'), false);
        assert.equal(button.textContent, 'Mineradio');
        assert.equal(button.attributes['aria-pressed'], 'true');

        button.listeners.get('click')();
        assert.equal(h.context.isFoliaInterfaceActive(), false);
        assert.equal(h.mount.hidden, true);
        assert.equal(button.textContent, 'Folia');
        assert.equal(button.attributes['aria-pressed'], 'false');

        button.listeners.get('click')();
        assert.equal(h.context.isFoliaInterfaceActive(), true);
        assert.equal(h.mount.hidden, false);
        assert.equal(button.textContent, 'Mineradio');
        assert.notEqual(h.frame(), frame, 'Retry must replace the failed iframe');
        assert.equal(h.status.classList.contains('failed'), false);
    }
});

test('升级面板在 Folia 激活时保持可交互，不被 inert 清扫', () => {
  const h = harness();
  assert.equal(h.original.inert, true, '原界面仍然要被 inert');
  assert.equal(h.updateModal.inert, false, 'Folia 激活时更新面板不能被 inert，否则只能看见、点不动');
  h.context.MineradioFoliaHost.setInterface('mineradio');
  assert.equal(h.updateModal.inert, false, '切回 Mineradio 后更新面板同样可交互');
});

test('unavailable Folia startup always releases the first-paint state back to Home', () => {
    for (const options of [
        { savedMode: 'mineradio' }, { savedMode: 'mineradio', earlyFrame: true }, { savedMode: 'invalid' },
        { savedMode: 'folia', modeReadError: true },
        { savedMode: 'folia', frameError: true }
    ]) {
        const h = harness({ ...options, preloadFolia: true, activate: false });
        assert.equal(h.document.documentElement.classList.contains('folia-mode-preload'), false);
        assert.equal(h.context.isFoliaInterfaceActive(), false);
        assert.equal(h.document.body.classList.contains('folia-interface-active'), false);
        assert.equal(h.mount.hidden, true);
        assert.equal(h.frame(), undefined);
        assert.equal(h.mount.attributes['aria-hidden'], 'true');
        assert.equal(h.original.inert, false);
        assert.equal(h.calls.includes('suspend-render'), false);
        assert.ok(h.calls.includes('resume-render'), 'Fallback must wake the deferred native renderer');
        assert.ok(h.calls.includes('refresh-glass'), 'Fallback must refresh the visible glass maps');
        assert.equal(h.context.audio.currentTime, 37);
    }
});

test('Folia host accepts only versioned messages from its iframe and exact origin', async () => {
    const h = harness();
    assert.equal(await h.request('setVolume', { volume: 0.2 }, { source: {} }), undefined);
    assert.equal(await h.request('setVolume', { volume: 0.2 }, { origin: 'https://other.example' }), undefined);
    assert.equal(await h.request('setVolume', { volume: 0.2 }, { data: { channel: 'mineradio-folia', version: 2, type: 'request', id: 'bad', method: 'setVolume' } }), undefined);
    assert.equal(h.context.targetVolume, 0.65);
    const response = await h.request('setVolume', { volume: 0.2 });
    assert.equal(response.ok, true);
    assert.equal(response.result.volume, 0.2);
    assert.equal(response.origin, h.context.location.origin);
});

test('local wall and visual preferences reach desktop backup only from host local storage', () => {
    const h = harness();
    const backedUp = [];
    h.context.backupPersistentUiState = patch => backedUp.push(structuredClone(patch));
    const onStorage = h.listeners.get('storage');
    for (const key of ['mineradio-folia-local-visuals-v1', 'mineradio-folia-local-lattice-v1']) {
        onStorage({ key, newValue: '{"state":{"enabled":false}}', storageArea: h.context.localStorage });
        onStorage({ key, newValue: 'wrong-area', storageArea: {} });
    }
    onStorage({ key: 'unrelated-preference', newValue: 'value', storageArea: h.context.localStorage });
    assert.deepEqual(backedUp, [
        { 'mineradio-folia-local-visuals-v1': '{"state":{"enabled":false}}' },
        { 'mineradio-folia-local-lattice-v1': '{"state":{"enabled":false}}' },
    ]);
});

test('transparent playback starts after the handshake and restores on interface return', async () => {
    const h = harness({ savedMode: 'folia', savedVisuals: { view: 'lyrics', background: { transparent: true } } });
    const transparent = () => h.document.body.classList.contains('folia-player-transparent');
    const audio = h.context.audio, queue = h.context.playQueue, frame = h.frame();
    assert.equal(transparent(), false, 'loading must keep its readable background');
    assert.equal(h.document.documentElement.classList.contains('folia-player-transparent'), false);
    await h.request('getState');
    assert.equal(transparent(), true);
    assert.equal(h.document.documentElement.classList.contains('folia-player-transparent'), true);
    h.context.MineradioFoliaHost.setInterface('mineradio');
    assert.equal(transparent(), false);
    assert.equal(h.document.documentElement.classList.contains('folia-player-transparent'), false);
    h.context.MineradioFoliaHost.setInterface('folia');
    assert.equal(transparent(), true);
    assert.equal(h.frame(), frame);
    assert.equal(h.context.audio, audio);
    assert.equal(h.context.playQueue, queue);
    assert.equal(audio.currentTime, 37);
    assert.equal(audio.paused, false);
});

test('transparent playback follows persisted view changes, reset and malformed settings', async () => {
    const h = harness();
    await h.request('getState');
    const onStorage = h.listeners.get('storage');
    for (const [state, expected] of [
        [{ view: 'lyrics', background: { transparent: true } }, true],
        [{ view: 'records', background: { transparent: true } }, false],
        [{ view: 'posters', background: { transparent: true } }, false],
        [{ background: { transparent: true } }, true],
        [{ view: 'lyrics', background: { transparent: 'true' } }, false],
        [{ view: 'lyrics', background: { transparent: false } }, false],
        [{ view: 'lyrics', background: { transparent: true } }, true],
        [null, false],
    ]) {
        const value = JSON.stringify({ state });
        h.storage.set('mineradio-folia-local-visuals-v1', value);
        onStorage({ key: 'mineradio-folia-local-visuals-v1', newValue: value, storageArea: h.context.localStorage });
        assert.equal(h.document.body.classList.contains('folia-player-transparent'), expected);
        assert.equal(h.document.documentElement.classList.contains('folia-player-transparent'), expected);
    }
    for (const value of ['invalid JSON', '{}', 'null', null]) {
        onStorage({ key: 'mineradio-folia-local-visuals-v1', newValue: value, storageArea: h.context.localStorage });
        assert.equal(h.document.body.classList.contains('folia-player-transparent'), false);
    }
});

test('inactive or unrelated storage events cannot make the host transparent', async () => {
    const h = harness({ savedVisuals: { view: 'lyrics', background: { transparent: true } } });
    const onStorage = h.listeners.get('storage');
    await h.request('getState');
    onStorage({ key: 'mineradio-folia-local-visuals-v1', newValue: '{"state":{}}', storageArea: {} });
    onStorage({ key: 'unrelated', newValue: '{"state":{}}', storageArea: h.context.localStorage });
    assert.equal(h.document.body.classList.contains('folia-player-transparent'), true);
    h.context.MineradioFoliaHost.setInterface('mineradio');
    onStorage({ key: 'mineradio-folia-local-visuals-v1',
        newValue: '{"state":{"view":"lyrics","background":{"transparent":true}}}', storageArea: h.context.localStorage });
    assert.equal(h.document.body.classList.contains('folia-player-transparent'), false);
});

test('transparent preference keeps timeout and retry surfaces opaque until recovery', async () => {
    const h = harness({ savedVisuals: { view: 'lyrics', background: { transparent: true } } });
    const oldFrame = h.frame();
    h.runTimer(20000);
    assert.equal(h.document.body.classList.contains('folia-player-transparent'), false);
    assert.equal(h.status.classList.contains('failed'), true);
    h.context.MineradioFoliaHost.setInterface('mineradio');
    h.context.MineradioFoliaHost.setInterface('folia');
    assert.notEqual(h.frame(), oldFrame);
    assert.equal(h.document.body.classList.contains('folia-player-transparent'), false);
    await h.request('getState');
    assert.equal(h.document.body.classList.contains('folia-player-transparent'), true);
    assert.equal(h.status.classList.contains('failed'), false);
});

test('Folia host projects paginated tracks without live audio or file objects', async () => {
    const h = harness();
    const response = await h.request('listTracks', { offset: 1, limit: 1 });
    assert.equal(response.result.total, 3);
    assert.deepEqual(response.result.items.map(song => song.id), ['local-key:b']);
    assert.equal(response.result.items[0].duration, 200);
    assert.equal('localFile' in response.result.items[0], false);
    assert.equal('src' in response.result.items[0], false);
    const search = await h.request('listTracks', { query: 'TRACK C', limit: 5000 });
    assert.equal(search.result.limit, 1000);
    assert.deepEqual(search.result.items.map(song => song.id), ['local-key:c']);
});

test('switching interfaces retains the iframe, audio graph, queue and playback position', async () => {
    const h = harness();
    await h.request('getState');
    const frame = h.frame(), audio = h.context.audio, queue = h.context.playQueue, song = h.context.currentLocalSong;
    assert.equal(h.original.inert, true);
    assert.equal(h.titlebar.inert, false);
    assert.equal(h.fileInput.inert, false);
    assert.equal(h.video.paused, true);
    h.context.MineradioFoliaHost.setInterface('mineradio');
    assert.equal(h.timers.size, 0, 'inactive Folia must not keep bridge polling timers');
    assert.equal(h.original.inert, false);
    assert.equal(h.video.paused, false);
    h.context.MineradioFoliaHost.setInterface('folia');
    assert.equal(h.frame(), frame);
    assert.equal(h.context.audio, audio);
    assert.equal(h.context.playQueue, queue);
    assert.equal(h.context.currentLocalSong, song);
    assert.equal(audio.currentTime, 37);
    assert.equal(audio.paused, false);
    assert.equal(h.calls.includes('play-track'), false);
});

test('a late successful Folia handshake survives a previous loading timeout', async () => {
    const h = harness();
    h.runTimer(20000);
    assert.equal(h.status.classList.contains('failed'), true);
    const frame = h.frame();
    await h.request('getState');
    assert.equal(h.status.classList.contains('failed'), false);
    h.context.MineradioFoliaHost.setInterface('mineradio');
    h.context.MineradioFoliaHost.setInterface('folia');
    assert.equal(h.frame(), frame, 'a recovered frame must retain its navigation and UI state');
});

test('editing the queue retains the loaded song object and ignores a requested current index', async () => {
    const h = harness();
    const current = h.context.currentLocalSong, media = h.context.audio;
    const response = await h.request('setQueue', { trackIds: ['local-key:c', 'local-key:a', 'local-key:b'], currentIndex: 0 });
    assert.equal(response.ok, true);
    assert.equal(h.context.currentIdx, 1);
    assert.equal(h.context.playQueue[1], current);
    assert.equal(h.context.currentLocalSong, current);
    assert.notEqual(h.context.playQueue[0], h.tracks[2]);
    await h.request('setQueue', { trackIds: ['local-key:b'] });
    assert.deepEqual(Array.from(h.context.playQueue, song => song.localKey), ['a', 'b']);
    assert.equal(h.context.playQueue[0], current);
    assert.equal(h.context.audio, media);
    assert.equal(media.currentTime, 37);
    assert.equal(h.calls.includes('play-track'), false);
});

test('an explicit queue edit keeps its order on the next play while shuffle is enabled', async () => {
    const h = harness();
    h.context.playMode = 'shuffle';
    await h.request('setQueue', { trackIds: ['local-key:c', 'local-key:a', 'local-key:b'] });
    assert.equal(h.context.shuffledPlayQueueArrays.has(h.context.playQueue), true);
    const before = Array.from(h.context.playQueue, song => song.localKey);
    await h.request('playQueue', { index: 2 });
    assert.deepEqual(Array.from(h.context.playQueue, song => song.localKey), before);
    assert.equal(h.context.currentLocalSong.localKey, 'b');
});

test('adding a local track appends atomically without replacing or seeking the playing media', async () => {
    const h = harness();
    h.context.playQueue.splice(1);
    const queue = h.context.playQueue, current = h.context.currentLocalSong, media = h.context.audio;
    const before = (await h.request('getState')).result;
    const response = await h.request('addToQueue', { id: 'local-key:b' });
    assert.equal(response.ok, true);
    assert.equal(h.context.playQueue, queue);
    assert.deepEqual(Array.from(queue, song => song.localKey), ['a', 'b']);
    assert.equal(queue[0], current);
    assert.notEqual(queue[1], h.tracks[1]);
    assert.equal(h.context.currentLocalSong, current);
    assert.equal(h.context.currentIdx, 0);
    assert.equal(h.context.audio, media);
    assert.equal(media.currentTime, 37);
    assert.equal(media.paused, false);
    assert.ok(response.result.queueRevision > before.queueRevision);
    assert.equal(h.calls.includes('play-track'), false);
    assert.ok(h.calls.includes('save-session'));
});

test('repeated or concurrent addToQueue requests keep a unique ordered queue', async () => {
    const h = harness();
    h.context.playQueue.splice(1);
    h.context.playMode = 'shuffle';
    const results = await Promise.all([
        h.request('addToQueue', { id: 'local-key:b' }),
        h.request('addToQueue', { id: 'local-key:b' }),
        h.request('addToQueue', { id: 'local-key:c' }),
    ]);
    assert.ok(results.every(result => result.ok));
    assert.deepEqual(Array.from(h.context.playQueue, song => song.localKey), ['a', 'b', 'c']);
    assert.equal(h.context.shuffledPlayQueueArrays.has(h.context.playQueue), true);
    const revision = (await h.request('getState')).result.queueRevision;
    await h.request('addToQueue', { id: 'local-key:a' });
    assert.equal((await h.request('getState')).result.queueRevision, revision);
    assert.equal(h.context.currentIdx, 0);
    assert.equal(h.context.audio.currentTime, 37);
});

test('addToQueue rejects missing tracks before mutation and does not auto-start an empty queue', async () => {
    const h = harness(), queue = h.context.playQueue;
    const invalid = await h.request('addToQueue', { id: 'missing' });
    assert.equal(invalid.error.code, 'TRACK_NOT_FOUND');
    assert.equal(h.context.playQueue, queue);
    assert.equal(queue.length, 3);
    assert.equal((await h.request('addToQueue', { id: null })).error.code, 'INVALID_TRACK');
    h.context.playQueue = [];
    h.context.currentIdx = -1;
    h.context.currentLocalSong = null;
    h.context.audio.src = '';
    h.context.audio.paused = true;
    const response = await h.request('addToQueue', { id: 'local-key:c' });
    assert.equal(response.ok, true);
    assert.deepEqual(Array.from(h.context.playQueue, song => song.localKey), ['c']);
    assert.equal(h.context.currentIdx, -1);
    assert.equal(h.context.audio.src, '');
    assert.equal(h.context.audio.paused, true);
    assert.equal(h.calls.includes('play-track'), false);
});

test('a queue edit without loaded media applies currentIndex and rejects invalid tracks atomically', async () => {
    const h = harness();
    h.context.audio.src = ''; h.context.currentLocalSong = null;
    await h.request('setQueue', { trackIds: ['local-key:b', 'local-key:c'], currentIndex: 9 });
    assert.equal(h.context.currentIdx, 1);
    const queue = h.context.playQueue;
    const invalid = await h.request('setQueue', { trackIds: ['local-key:a', 'missing'] });
    assert.equal(invalid.error.code, 'TRACK_NOT_FOUND');
    assert.equal(h.context.playQueue, queue);
});

test('getQueue includes the fresh revision when native code replaced the array between ticks', async () => {
    const h = harness();
    const before = await h.request('getQueue');
    h.context.playQueue = [h.tracks[2], h.tracks[1], h.tracks[0]];
    const after = await h.request('getQueue');
    assert.ok(after.result.revision > before.result.revision);
    assert.deepEqual(after.result.items.map(song => song.id), ['local-key:c', 'local-key:b', 'local-key:a']);
});

test('Folia state reports the restored playback source, live names and temporary categories without writing settings', async () => {
    const h = harness();
    const playlist = h.context.createLocalPlaylist('Night drive', h.tracks[0]);
    h.storage.set('playback-source', playlist.id);
    h.context.localLibraryPlaybackSelection = h.context.readSavedLocalPlaybackPlaylistSelection();
    let state = (await h.request('getState')).result;
    assert.equal(state.playbackPlaylistId, playlist.id);
    assert.equal(state.playbackPlaylistName, 'Night drive');
    h.context.renameLocalPlaylist(playlist.id, 'Evening');
    state = (await h.request('getState')).result;
    assert.equal(state.playbackPlaylistName, 'Evening');
    h.context.localLibraryPlaybackSelection = 'library-value:artist:Artist';
    state = (await h.request('getState')).result;
    assert.equal(state.playbackPlaylistId, 'library-value:artist:Artist');
    assert.equal(state.playbackPlaylistName, 'Artist');
    assert.equal(h.storage.get('playback-source'), playlist.id);
    for (const invalid of [undefined, '', 'invalid', 'local-playlist:removed']) {
        h.context.localLibraryPlaybackSelection = invalid;
        state = (await h.request('getState')).result;
        assert.equal(state.playbackPlaylistId, 'library');
        assert.equal(state.playbackPlaylistName, '全部音乐');
        assert.equal(h.storage.get('playback-source'), playlist.id);
    }
});

test('switchPlaylist calls the native source picker for all music, favorites and custom playlists', async () => {
    const h = harness(), selected = [];
    const custom = h.context.createLocalPlaylist('Night drive', h.tracks[1]);
    h.context.writeSpecialLikedSongRefs([h.context.specialLikedSongRef(h.tracks[0])]);
    h.context.selectLocalPlaybackPlaylistSource = id => {
        selected.push(id);
        h.context.setLocalPlaybackPlaylistSelection(id);
        return true;
    };
    const media = h.context.audio;
    for (const id of [custom.id, 'special-liked', 'library']) {
        const response = await h.request('switchPlaylist', { playlistId: id });
        assert.equal(response.ok, true);
        assert.equal(response.result.playbackPlaylistId, id);
        assert.equal(h.storage.get('playback-source'), id);
        assert.equal(h.context.audio, media);
        assert.equal(media.currentTime, 37);
    }
    assert.deepEqual(selected, [custom.id, 'special-liked', 'library']);
});

test('switchPlaylist rejects empty and invalid sources before touching the queue or selection', async () => {
    const h = harness(), empty = h.context.createLocalPlaylist('Empty');
    const before = (await h.request('getState')).result;
    const queue = h.context.playQueue, current = h.context.currentLocalSong, media = h.context.audio;
    const stored = new Map(h.storage), callsBefore = [...h.calls];
    let nativeCalls = 0;
    h.context.selectLocalPlaybackPlaylistSource = () => { nativeCalls++; return true; };
    for (const [playlistId, code] of [
        [empty.id, 'PLAYLIST_EMPTY'], ['special-liked', 'PLAYLIST_EMPTY'],
        ['local-playlist:missing', 'PLAYLIST_NOT_FOUND'], ['unknown', 'PLAYLIST_NOT_FOUND'],
        ['library-cat:all', 'PLAYLIST_NOT_FOUND'], ['', 'INVALID_PLAYLIST'],
        [null, 'INVALID_PLAYLIST'], [17, 'INVALID_PLAYLIST'], ['x'.repeat(8193), 'INVALID_PLAYLIST'],
    ]) {
        const response = await h.request('switchPlaylist', { playlistId });
        assert.equal(response.ok, false);
        assert.equal(response.error.code, code);
        assert.equal(h.context.playQueue, queue);
        assert.equal(h.context.currentLocalSong, current);
        assert.equal(h.context.audio, media);
        assert.equal(media.currentTime, 37);
        assert.equal(h.context.localLibraryPlaybackSelection, 'library');
        assert.deepEqual(h.storage, stored);
    }
    assert.equal(nativeCalls, 0);
    assert.deepEqual(h.calls, callsBefore);
    assert.equal((await h.request('getState')).result.queueRevision, before.queueRevision);
});

test('switchPlaylist checks fresh playlist membership and reports a native refusal', async () => {
    const h = harness(), custom = h.context.createLocalPlaylist('Night drive', h.tracks[0]);
    await h.request('listTracks', { playlistId: custom.id });
    h.context.localPlaylistById(custom.id).songRefs = [];
    let nativeCalls = 0;
    h.context.selectLocalPlaybackPlaylistSource = () => { nativeCalls++; return false; };
    assert.equal((await h.request('switchPlaylist', { playlistId: custom.id })).error.code, 'PLAYLIST_EMPTY');
    const refused = await h.request('switchPlaylist', { playlistId: 'library' });
    assert.equal(refused.error.code, 'PLAYLIST_SWITCH_FAILED');
    assert.equal(nativeCalls, 1);
    assert.equal(h.context.audio.currentTime, 37);
    assert.equal(h.context.localLibraryPlaybackSelection, 'library');
});

test('switchPlaylist reuses the native picker to preserve the current track position or start at the first song', async () => {
    const h = harness(), selections = [];
    h.context.queueItemKey = song => song ? h.context.specialLikedSongKey(song) : '';
    h.context.currentCoverSong = () => h.context.currentLocalSong;
    h.context.playLocalLibrarySong = (index, kind, options) => {
        selections.push({ index, kind, resumeAt: options.resumeAt });
        h.context.playQueue = h.context.cloneSongList(h.context.localPlaylistSongs(kind));
        h.context.currentIdx = index;
        h.context.currentLocalSong = h.context.playQueue[index];
        h.context.audio.currentTime = options.resumeAt;
        h.context.setLocalPlaybackPlaylistSelection(kind);
        return true;
    };
    vm.runInContext(playbackPlaylistSource, h.context);
    const shared = h.context.createLocalPlaylist('Shared', h.tracks[2]);
    h.context.addSongToLocalPlaylist(shared.id, h.tracks[0]);
    const next = h.context.createLocalPlaylist('Next', h.tracks[1]);
    const media = h.context.audio;
    const kept = await h.request('switchPlaylist', { playlistId: shared.id });
    assert.equal(kept.ok, true);
    assert.equal(kept.result.currentTrack.id, 'local-key:a');
    assert.equal(kept.result.position, 37);
    assert.equal(kept.result.playbackPlaylistId, shared.id);
    assert.equal(kept.result.playbackPlaylistName, 'Shared');
    const started = await h.request('switchPlaylist', { playlistId: next.id });
    assert.equal(started.ok, true);
    assert.equal(started.result.currentTrack.id, 'local-key:b');
    assert.equal(started.result.position, 0);
    assert.equal(h.context.audio, media);
    assert.deepEqual(selections, [
        { index: 1, kind: shared.id, resumeAt: 37 },
        { index: 0, kind: next.id, resumeAt: 0 },
    ]);
    await h.request('switchPlaylist', { playlistId: next.id });
    assert.equal(selections.length, 2, 'an unchanged source does not restart the current song');
});

test('replacing a playback queue saves the old audio position until the new track has loaded', async () => {
    for (const loaded of [true, false]) {
        const h = harness(), saved = [];
        Object.assign(h.context, {
            playbackSessionSaveState: {}, PLAYBACK_SESSION_STORE_KEY: 'playback-session',
            savedLocalLibraryFolderPaths: () => [], savedLocalLibraryFolderPath: () => 'D:/Music',
            localPlaybackSessionSongKey: song => song ? song.localKey : '', recordSongResumeTick() {},
            setPersistentLocalStorageItem: (key, value) => {
                h.storage.set(key, value);
                if (key === 'playback-session') saved.push(JSON.parse(value));
            },
        });
        // Exercise the real persistence projection, including its queue/currentTime pairing.
        vm.runInContext(block('function writePlaybackSession() {', 'function savePlaybackSession(force)'), h.context);
        h.context.savePlaybackSession = () => h.context.writePlaybackSession();
        let finishLoading, shouldLoad = loaded;
        h.context.playQueueAt = async index => {
            await new Promise(resolve => { finishLoading = resolve; });
            if (shouldLoad) {
                h.context.currentIdx = index;
                h.context.currentLocalSong = h.context.playQueue[index];
                h.context.audio.currentTime = 0;
            }
        };
        const pending = h.request('play', { id: 'local-key:b', playlistId: 'library' });
        assert.deepEqual(saved.map(value => [value.songKey, value.currentTime]), [['a', 37]],
            'pending playback must not persist the target track with the old audio time');
        finishLoading();
        assert.equal((await pending).ok, true);
        assert.deepEqual(saved.map(value => [value.songKey, value.currentTime]), loaded ? [['a', 37], ['b', 0]] : [['a', 37]],
            'a failed load must leave the last valid session intact');
        assert.equal(JSON.parse(h.storage.get('playback-session')).songKey, loaded ? 'b' : 'a');
        if (!loaded) {
            shouldLoad = true;
            const retry = h.request('play', { id: 'local-key:c', playlistId: 'library' });
            assert.deepEqual(saved.map(value => [value.songKey, value.currentTime]), [['a', 37]],
                'retrying after a failed load must not persist its stale selected track');
            finishLoading();
            assert.equal((await retry).ok, true);
            assert.deepEqual(saved.map(value => [value.songKey, value.currentTime]), [['a', 37], ['c', 0]]);
        }
    }
});

test('Folia CRUD operates on real Mineradio playlists, persists ordered membership and preserves playback', async () => {
    const h = harness(), queue = h.context.playQueue;
    const created = await h.request('createPlaylist', { name: '  Night drive  ' });
    assert.equal(created.ok, true);
    const id = created.result.id;
    assert.equal(created.result.name, 'Night drive');
    await h.request('addToPlaylist', { playlistId: id, trackIds: ['local-key:a', 'local-key:b', 'local-key:a'] });
    await h.request('removeFromPlaylist', { playlistId: id, trackIds: ['local-key:a'] });
    assert.deepEqual((await h.request('listTracks', { playlistId: id })).result.items.map(song => song.id), ['local-key:b']);
    await h.request('setPlaylistTracks', { playlistId: id, trackIds: ['local-key:c', 'local-key:b', 'local-key:c'] });
    await h.request('renamePlaylist', { id, name: 'Evening' });
    assert.deepEqual(JSON.parse(h.storage.get('playlists'))[0].songRefs.map(ref => ref.key), ['local-key:c', 'local-key:b']);
    assert.equal(JSON.parse(h.storage.get('playlists'))[0].name, 'Evening');
    const beforeInvalid = h.storage.get('playlists');
    assert.equal((await h.request('setPlaylistTracks', { playlistId: id, trackIds: ['missing'] })).error.code, 'TRACK_NOT_FOUND');
    assert.equal(h.storage.get('playlists'), beforeInvalid);
    assert.equal((await h.request('deletePlaylist', { id: 'library' })).error.code, 'PLAYLIST_READ_ONLY');
    await h.request('deletePlaylist', { id });
    assert.deepEqual(JSON.parse(h.storage.get('playlists')), []);
    assert.equal(h.context.playQueue, queue);
    assert.equal(h.context.audio.currentTime, 37);
});

test('replacing favorites deduplicates order and synchronizes removed and added database flags', async () => {
    const h = harness();
    h.context.writeSpecialLikedSongRefs([h.context.specialLikedSongRef(h.tracks[0])]);
    const response = await h.request('setPlaylistTracks', { playlistId: 'special-liked', trackIds: ['local-key:c', 'local-key:b', 'local-key:c'] });
    assert.equal(response.result.count, 2);
    assert.deepEqual(JSON.parse(h.storage.get('favorites')).map(ref => ref.key), ['local-key:c', 'local-key:b']);
    assert.ok(h.dbFavorites.some(item => item.id === 'a' && item.liked === false));
    assert.ok(h.dbFavorites.some(item => item.id === 'b' && item.liked === true));
    assert.equal(h.context.isSpecialLikedSong(h.tracks[0]), false);
    assert.equal(h.context.isSpecialLikedSong(h.tracks[2]), true);
});

test('mute restores the previous audible volume and invalid requests return errors', async () => {
    const h = harness();
    await h.request('setMuted', { muted: true });
    assert.equal(h.context.targetVolume, 0);
    assert.equal((await h.request('setMuted', { muted: false })).result.volume, 0.65);
    assert.equal((await h.request('setMuted', { muted: 'false' })).error.code, 'INVALID_MUTED');
    assert.equal((await h.request('setVolume', { volume: NaN })).error.code, 'INVALID_VOLUME');
    assert.equal((await h.request('playQueue', { index: -1 })).error.code, 'INVALID_INDEX');
    assert.equal((await h.request('seek', { seconds: Infinity })).error.code, 'INVALID_SEEK');
    assert.equal((await h.request('unknown')).error.code, 'METHOD_NOT_FOUND');
});

test('changing a muted slider restores audio at the chosen level and native unmute retains the current level', async () => {
    const h = harness();
    await h.request('setMuted', { muted: true });
    assert.equal((await h.request('getState')).result.muted, true);
    const changed = (await h.request('setVolume', { volume: 0.01 })).result;
    assert.equal(changed.muted, false);
    assert.equal(changed.volume, 0.01);
    h.context.audio.muted = true;
    assert.equal((await h.request('getState')).result.muted, true);
    const restored = (await h.request('setMuted', { muted: false })).result;
    assert.equal(restored.muted, false);
    assert.equal(restored.volume, 0.01);
    assert.equal(h.context.audio.muted, false);
});
test('mute preserves very low volume and repeated unmute does not raise the volume', async () => {
    for (const volume of [0.01, 0.005, 0.00001, 0.37]) {
        const h = harness();
        await h.request('setVolume', { volume });
        h.context.lastNonZeroVolume = 1;
        assert.equal((await h.request('setMuted', { muted: false })).result.volume, volume);
        await h.request('setVolume', { volume });
        for (let repeat = 0; repeat < 3; repeat++) {
            assert.equal((await h.request('setMuted', { muted: true })).result.volume, 0);
            assert.equal((await h.request('setMuted', { muted: false })).result.volume, volume);
        }
    }
});
