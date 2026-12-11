'use strict';
// 按歌落盘的 LLM 译文（叠加在 localStorage 全局缓存之上）在渲染层的行为：
// 本地歌重开后从 SQLite 曲库回填译文、不再打网络；新译文按歌落盘。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const MineradioLyricTranslationResult = require('../public/lyric-translation-result');
const root = path.join(__dirname, '..');
const appSource = fs.readFileSync(path.join(root, 'public', 'app.js'), 'utf8');
const appStart = appSource.indexOf('var LYRIC_LLM_TRANSLATE_STORE_KEY =');
const appEnd = appSource.indexOf('// ---- 多行舞台行池', appStart);
assert.ok(appStart > 0 && appEnd > appStart);
const clientCode = appSource.slice(appStart, appEnd);
const queueCode = [
  ['async function readLocalLyricsFromFiles(', 'function ensureLocalLyricsForSong('],
  ['function nextQueueIndexPreview(', '/**'],
].map(([start, end]) => {
  const offset = appSource.indexOf(start);
  assert.ok(offset >= 0);
  return appSource.slice(offset, appSource.indexOf(end, offset + start.length));
}).join('\n');
const reply = content => ({ ok: true, body: JSON.stringify({ choices: [{ message: { content } }] }) });
async function settle() { for (let i = 0; i < 80; i++) await Promise.resolve(); }

// 复刻 lyric-translation-retry.test.js 的 VM 装置，另外补上桌面 SQLite 曲库需要的全局：
// window.desktopWindow / currentLyricSong / localAssetCacheKey / read+putLocalLyricCacheRecords。
function client(options = {}) {
  let sequence = 0;
  let failPutsRemaining = options.failPuts || 0;
  const timers = new Map();
  const requests = [];
  const chips = [];
  const puts = [];
  const store = Object.assign(Object.create(null), options.store || {});
  const scope = {
    console: { warn() {} }, AbortController, MineradioLyricTranslationResult,
    setTimeout: (fn, ms) => { const id = ++sequence; timers.set(id, { fn, ms }); return id; },
    clearTimeout: id => timers.delete(id),
    document: { getElementById: () => null },
    localStorage: { getItem: () => JSON.stringify(options.cache || {}) },
    setPersistentLocalStorageItem: () => {},
    fx: { lyricTranslateTarget: '', lyricTranslationMode: 'on', lyricTranslateFallback: 'off' },
    isCustomTranslationReady: () => options.ready !== false,
    customTranslationRevision: () => options.revision || 0,
    mineradioAuthorizedFetch: (url, opts) => scope.fetch(url, opts),
    lyricTranslationWanted: () => scope.fx.lyricTranslationMode === 'on',
    isNoLyricText: () => false,
    bumpStageLyricRows() {}, stageLyrics: {}, refreshCurrentLyricStyle() {}, showToast() {},
    lyricsLines: (options.lines || ['微风轻轻吹过']).map(text => ({ text })),
    window: { desktopWindow: { isDesktop: true } },
    currentLyricSong: () => options.song || { localKey: 'song-1' },
    localAssetCacheKey: song => (song && song.localKey) ? String(song.localKey) : '',
    readLocalLyricCacheRecords: async keys => {
      const out = {};
      (keys || []).forEach(k => { if (store[k]) out[k] = JSON.parse(JSON.stringify(store[k])); });
      return out;
    },
    putLocalLyricCacheRecord: async record => {
      if (failPutsRemaining > 0) { failPutsRemaining -= 1; throw new Error('synthetic write failure'); }
      puts.push(JSON.parse(JSON.stringify(record)));
      assert.ok(record.localLyricTranslationPatch, 'translation writes are merge requests');
      const saved = store[record.id] || { id: record.id };
      saved.localLyricTranslations = {
        v: 1, map: { ...saved.localLyricTranslations?.map, ...record.localLyricTranslationPatch },
      };
      store[record.id] = saved;
      return true;
    },
    fetch: (url, opts) => {
      const request = { url, ...opts, data: JSON.parse(opts.body) };
      requests.push(request);
      if (options.fetch) return options.fetch(request, requests.length);
      const response = typeof options.reply === 'function' ? options.reply(request, requests.length) : options.reply || reply('1. A gentle breeze passes by.');
      return Promise.resolve({ status: response.status || 200, json: () => Promise.resolve(response) });
    }
  };
  if (options.queue) {
    Object.assign(scope, {
      playQueue: options.queue, playMode: options.mode || 'loop', currentIdx: 0, stopAfterCurrentTrack: false,
      currentLocalSong: options.queue[0], lyricSourceMode: 'original',
      localAssetFileSignature: file => file?.name || '',
      getCustomLyricEntry: song => song.custom || null,
      preferredLyricSourceForSong: (song, timing) => song.customPreference || (song.custom && timing === 'fallback' ? 'custom' : 'original'),
      currentLyricSong: () => scope.playQueue[scope.currentIdx] || null,
      parseCustomLyricText: text => String(text || '').split('\n').filter(Boolean).map(text => ({ text })),
      readLocalLyricText: async file => file.lyrics || '',
      extractEmbeddedLyricsText: async file => file?.embedded || '',
      canReadEmbeddedLyrics: song => Boolean(song.localFile?.embedded),
      canReadTruncatableEmbeddedLyrics: () => false,
      embeddedLyricSourceLabel: () => 'EMBEDDED',
    });
  }
  vm.createContext(scope);
  vm.runInContext(clientCode + (options.queue ? queueCode : ''), scope);
  scope.setLyricTranslateChip = text => chips.push(text);
  return {
    scope, timers, requests, chips, puts, store,
    async fire(ms) {
      const entry = [...timers].find(([, value]) => value.ms === ms);
      assert.ok(entry, 'missing timer ' + ms + '; have ' + [...timers.values()].map(t => t.ms));
      timers.delete(entry[0]); entry[1].fn(); await settle();
    },
    // 预加载门槛是异步的：首个 schedule 触发 DB 读回后 return，settle() 让它并回缓存再自调度。
    async schedule() { scope.scheduleLyricLlmTranslation(); await settle(); },
    async play(index, lines) {
      scope.currentIdx = index;
      scope.currentLocalSong = scope.currentLyricSong();
      scope.refreshQueueLyricTranslationOrder(scope.currentLocalSong);
      scope.lyricsLines = lines.map(text => ({ text }));
      await this.schedule();
    },
    async finish() { await this.fire(60); if ([...timers.values()].some(t => t.ms === 250)) await this.fire(250); await settle(); }
  };
}

test('local song replay backfills translations from the per-song SQLite store without any network', async () => {
  const key = 'English\u0000微风轻轻吹过';
  const c = client({
    ready: false,
    song: { localKey: 'song-1' },
    store: { 'song-1': { id: 'song-1', localLyricText: 'lrc', localLyricTranslations: { v: 1, map: { [key]: 'A gentle breeze passes by.' } } } }
  });
  await c.schedule();
  assert.equal(c.requests.length, 0, '老歌重播不得再打 /api/lyric-translate');
  assert.equal(c.timers.size, 0, '命中缓存后不应留下网络防抖定时器');
  assert.equal(c.scope.lyricsLines[0].translation, 'A gentle breeze passes by.');
  assert.equal(c.scope.lyricsLines[0].translationSource, 'llm');
  assert.equal(c.scope.readLyricLlmTranslateCache()[key], 'A gentle breeze passes by.');
});

test('translating a local song persists localLyricTranslations to the per-song store', async () => {
  const key = 'English\u0000微风轻轻吹过';
  const c = client({ song: { localKey: 'song-2' }, store: {} });
  await c.schedule();      // 预加载没命中 → 自调度建 pending，排下 900ms 网络防抖
  await c.fire(900);       // 发起翻译 → accept 记入按歌载荷
  await c.finish();        // finish 冲写按歌记录
  assert.equal(c.scope.lyricsLines[0].translation, 'A gentle breeze passes by.');
  const rec = c.store['song-2'];
  assert.ok(rec && rec.localLyricTranslations, '译好的本地歌必须落盘按歌译文');
  assert.equal(rec.localLyricTranslations.v, 1);
  assert.equal(rec.localLyricTranslations.map[key], 'A gentle breeze passes by.');
});

test('slash placeholders on screen and in both caches are retranslated while valid bilingual lines survive replay', async () => {
  const lines = ['繁星落在湖面', '随我同行', 'Moonrise.'];
  const starKey = 'English\u0000' + lines[0];
  const walkKey = 'English\u0000' + lines[1];
  const moonKey = 'Simplified Chinese\u0000' + lines[2];
  const translations = ['Stars fall upon the lake.', 'Walk with me.', '月亮升起。'];
  const saved = { [starKey]: '//', [walkKey]: '//', [moonKey]: translations[2] };
  const c = client({
    lines,
    cache: { [starKey]: ' // ' },
    store: { 'song-1': { id: 'song-1', localLyricTranslations: { v: 1, map: saved } } },
    reply: { ok: true, translations: translations.slice(0, 2) },
  });
  c.scope.lyricsLines[0].translation = '//';
  c.scope.lyricsLines[0].translationSource = 'llm';
  c.scope.lyricsLines[2].translation = translations[2];
  let redraws = 0;
  c.scope.bumpStageLyricRows = () => { redraws++; };
  await c.schedule();
  assert.deepEqual(c.scope.lyricsLines.map(line => line.translation), [undefined, undefined, translations[2]]);
  assert.ok(redraws > 0, 'removing the visible placeholder redraws the subtitles before the request');
  await c.fire(900);
  await c.finish();
  assert.deepEqual(c.requests.map(request => request.data.lyricLines), [lines.slice(0, 2).map(text => ({ text, target: 'English' }))]);
  assert.deepEqual(c.scope.lyricsLines.map(line => line.translation), translations);
  assert.equal(c.scope.readLyricLlmTranslateCache()[starKey], translations[0]);
  assert.equal(c.store['song-1'].localLyricTranslations.map[walkKey], translations[1]);

  const replay = client({ lines, store: c.store, ready: false });
  await replay.schedule();
  assert.deepEqual(replay.scope.lyricsLines.map(line => line.translation), translations);
  assert.equal(replay.requests.length, 0);
  assert.equal(replay.timers.size, 0);
});

test('long lyrics with the same prefix get independent translations and ignore legacy truncated entries', async () => {
  const target = 'Simplified Chinese';
  const prefix = 'The same long opening. '.repeat(55);
  const lines = [prefix + 'Please stay.', prefix + 'Please leave.'];
  const legacy = (target + '\u0000' + lines[0]).slice(0, 140);
  const store = { 'song-1': { id: 'song-1', localLyricTranslations: { v: 1, map: { [legacy]: '旧的逐曲译文' } } } };
  const translations = ['请留下。', '请离开。'];
  const c = client({ lines, store, cache: { [legacy]: '旧的全局译文' }, reply: { ok: true, translations } });
  await c.schedule();
  assert.equal(c.scope.lyricsLines[0].translation, undefined);
  assert.equal(c.scope.readLyricLlmTranslateCache()[legacy], undefined);
  await c.fire(900);
  await c.finish();
  assert.deepEqual(c.requests.map(request => request.data.lyricLines), [lines.map(text => ({ text, target }))]);
  assert.deepEqual(c.scope.lyricsLines.map(line => line.translation), translations);

  const reopened = client({ lines, store: c.store, ready: false });
  await reopened.schedule();
  assert.equal(reopened.requests.length, 0);
  assert.deepEqual(reopened.scope.lyricsLines.map(line => line.translation), translations);
});

test('automatic translation sends Japanese with kanji or half-width kana to Chinese and honors a manual target', async () => {
  const japanese = ['夜空に咲く花', '夜空ﾉ星'];
  const c = client({ lines: [...japanese, '微风轻轻吹过'], reply: request => ({
    ok: true,
    translations: request.data.lyricLines.map(line => line.target === 'English' ? 'A gentle breeze.' : '夜空中的花。')
  }) });
  await c.schedule();
  await c.fire(900);
  await c.finish();
  assert.deepEqual(c.requests.flatMap(request => request.data.lyricLines), [
    ...japanese.map(text => ({ text, target: 'Simplified Chinese' })),
    { text: '微风轻轻吹过', target: 'English' },
  ]);
  c.scope.fx.lyricTranslateTarget = 'French';
  assert.equal(c.scope.lyricLineTranslateTarget(japanese[0]), 'French');
});

test('translation writes send a merge request and preserve existing lyrics and translations', async () => {
  const prior = 'English\u0000旧的一行';
  const fresh = 'English\u0000微风轻轻吹过';
  const c = client({
    song: { localKey: 'song-3' },
    store: { 'song-3': { id: 'song-3', localLyricText: '正文不能丢', localLyricTranslations: { v: 1, map: { [prior]: 'An old line.' } } } }
  });
  await c.schedule();      // 预加载并回既有译文
  await c.fire(900);
  await c.finish();
  const rec = c.store['song-3'];
  assert.equal(rec.localLyricText, '正文不能丢', '写按歌译文时不能覆盖正文');
  assert.ok(c.puts.every(write => !Object.hasOwn(write, 'localLyricText')));
  assert.equal(rec.localLyricTranslations.map[prior], 'An old line.', '既有译文必须保留');
  assert.equal(rec.localLyricTranslations.map[fresh], 'A gentle breeze passes by.', '新译文并入同一张表');
});

test('non-desktop (no window.desktopWindow) keeps the original synchronous path untouched', async () => {
  const key = 'English\u0000微风轻轻吹过';
  const c = client({ store: {} });
  c.scope.window = undefined;   // 浏览器/测试环境：门槛应关闭，绝不触碰 DB
  await c.schedule();
  // 没有预加载门槛拦截，直接进入原有网络流程（排下 900ms 防抖）。
  assert.ok([...c.timers.values()].some(t => t.ms === 900), '非桌面环境应走原同步调度');
  await c.fire(900);
  await c.finish();
  assert.equal(c.scope.lyricsLines[0].translation, 'A gentle breeze passes by.');
  assert.equal(c.puts.length, 0, '非桌面环境不得写 SQLite 曲库');
  assert.equal(c.scope.readLyricLlmTranslateCache()[key], 'A gentle breeze passes by.');
});

test('source wires the per-song translation cache into schedule / run / persist paths', () => {
  assert.ok(/function loadSongLyricTranslations\(/.test(appSource));
  assert.ok(/function recordSongLyricTranslation\(/.test(appSource));
  assert.ok(/function flushSongLyricTranslations\(/.test(appSource));
  assert.ok(appSource.includes('loadSongLyricTranslations(dbSong).then'));
  assert.ok(appSource.includes('flushSongLyricTranslations();'));
  // 门槛必须以桌面 DB 为条件，浏览器/测试（无 window）走原路径。
  assert.ok(appSource.includes("typeof window !== 'undefined'"));
  // 全局缓存淘汰后复用按歌 map、写盘失败后有限次重排的接线必须在位。
  assert.ok(/collectPendingLyricTranslations\(lyricsLines, fillSong, fillSongMap/.test(appSource), '调度应使用按歌 map');
  assert.ok(appSource.includes('SONG_LYRIC_TRANSLATION_WRITE_MAX_RETRIES'), '写盘失败应有有限次重排预算');
});

test('a globally-evicted line is refilled from the per-song store on replay without any network', async () => {
  const key = 'English\u0000微风轻轻吹过';
  const c = client({
    song: { localKey: 'song-evict' },
    lines: ['微风轻轻吹过'],
    store: { 'song-evict': { id: 'song-evict', localLyricText: 'lrc', localLyricTranslations: { v: 1, map: { [key]: 'A gentle breeze passes by.' } } } }
  });
  await c.schedule();
  assert.equal(c.requests.length, 0, '首次重播命中按歌 map，不打网络');
  assert.equal(c.scope.readLyricLlmTranslateCache()[key], 'A gentle breeze passes by.');
  // 模拟长会话把该行挤出 1200 条全局缓存上限：按歌 map 仍在内存。
  delete c.scope.readLyricLlmTranslateCache()[key];
  // 重新进入该歌：全新行对象（无 translation），loaded 门槛已为 true 不再预加载回填。
  c.scope.lyricsLines = [{ text: '微风轻轻吹过' }];
  await c.schedule();
  assert.equal(c.requests.length, 0, '全局缓存淘汰后应复用按歌 map，不得重新请求翻译');
  assert.equal(c.timers.size, 0, '复用按歌 map 后不应排下网络防抖定时器');
  assert.equal(c.scope.lyricsLines[0].translation, 'A gentle breeze passes by.');
  assert.equal(c.scope.lyricsLines[0].translationSource, 'llm');
  assert.equal(c.scope.readLyricLlmTranslateCache()[key], 'A gentle breeze passes by.', '命中按歌 map 后应回灌全局缓存');
});

test('a failed per-song translation write is requeued and persisted on a later flush', async () => {
  const key = 'English\u0000微风轻轻吹过';
  const c = client({ song: { localKey: 'song-fail' }, store: {}, failPuts: 1 });
  await c.schedule();   // 空库未命中 → 自调度建 pending，排下 900ms 网络防抖
  await c.fire(900);    // 发起翻译 → accept 记入按歌载荷
  await c.finish();     // finish 冲写 → 首次 putLocalLyricCacheRecord 抛错
  assert.equal(c.puts.length, 0, '首次写盘失败不应落盘');
  assert.ok(c.scope.songLyricTranslationState.pending['song-fail'], '写盘失败后应把该曲重新排队');
  assert.equal(c.scope.songLyricTranslationState.writeRetries['song-fail'], 1, '失败一次应记一次重试预算');
  // 防抖定时器重排，下一次 flush 写盘成功。
  await c.fire(1500);
  const rec = c.store['song-fail'];
  assert.ok(rec && rec.localLyricTranslations, '重试后译文必须落盘');
  assert.equal(rec.localLyricTranslations.map[key], 'A gentle breeze passes by.');
  assert.ok(!c.scope.songLyricTranslationState.writeRetries['song-fail'], '落盘成功后应清空该曲重试预算');
});

test('replaying an evicted song reloads saved translations through the real scheduler without networking', async () => {
  const song = { localKey: 'song-0' }, store = {};
  for (let i = 0; i < 30; i++) {
    const key = 'English\u0000微风 ' + i;
    store['song-' + i] = { id: 'song-' + i, localLyricTranslations: { v: 1, map: { [key]: 'Cached breeze ' + i } } };
  }
  const c = client({ song, store });
  for (let i = 0; i < 30; i++) {
    song.localKey = 'song-' + i;
    c.scope.lyricsLines = [{ text: '微风 ' + i }];
    await c.schedule();
  }
  assert.ok(Object.keys(c.scope.songLyricTranslationState.maps).length <= 24);
  assert.equal(c.scope.songLyricTranslationState.loaded['song-0'], undefined);
  delete c.scope.readLyricLlmTranslateCache()['English\u0000微风 0'];
  song.localKey = 'song-0';
  c.scope.lyricsLines = [{ text: '微风 0' }];
  await c.schedule();
  assert.equal(c.scope.lyricsLines[0].translation, 'Cached breeze 0');
  assert.equal(c.requests.length, 0, 'A saved translation survives both memory evictions');
  assert.equal(c.puts.length, 0, 'Reading and evicting maps must leave SQLite intact');
});

function queueSong(key, lyrics) {
  return {
    type: 'local', localKey: key, localFile: { name: key + '.mp3' },
    localLyricFile: lyrics ? { name: key + '.lrc', lyrics } : null,
    localLyricLoaded: !lyrics,
  };
}

function englishToChinese(request) {
  return { ok: true, translations: request.data.lyricLines.map(line => '译文 ' + line.text) };
}

test('queue prefetch replaces a cached slash placeholder and reuses the next song’s valid translation', async () => {
  const lines = ['远处的流星', 'Stay awhile.'];
  const starKey = 'English\u0000' + lines[0];
  const stayKey = 'Simplified Chinese\u0000' + lines[1];
  const english = 'A distant shooting star.';
  const chinese = '多留一会儿。';
  const c = client({
    queue: [queueSong('current'), queueSong('next', lines.join('\n'))], lines: [],
    store: { next: { id: 'next', localLyricTranslations: { v: 1, map: { [starKey]: '//', [stayKey]: chinese } } } },
    reply: { ok: true, translations: [english] },
  });
  await c.schedule();
  await c.fire(240);
  assert.deepEqual(c.requests.map(request => request.data.lyricLines), [[{ text: lines[0], target: 'English' }]]);
  await c.finish();
  assert.deepEqual(c.store.next.localLyricTranslations.map, { [starKey]: english, [stayKey]: chinese });
  await c.play(1, lines);
  assert.deepEqual(c.scope.lyricsLines.map(line => line.translation), [english, chinese]);
  assert.equal(c.requests.length, 1);
});

test('finishes the current lyrics then caches upcoming songs in actual playback order, one batch at a time', async () => {
  const longLyrics = Array.from({ length: 85 }, (_, i) => 'Lyric ' + (i + 1));
  const songs = [queueSong('current'), queueSong('next', longLyrics.join('\n')), queueSong('instrumental'), queueSong('last')];
  songs[3].custom = { text: 'Custom lines.', updatedAt: 1 };
  const c = client({ queue: songs, mode: 'shuffle', lines: ['Opening.'], reply: englishToChinese });
  await c.schedule();
  assert.equal(c.timers.size, 1);
  await c.fire(900);
  assert.equal(c.requests[0].data.lyricLines[0].text, 'Opening.');
  assert.equal(c.requests[0].priority, 'auto');
  await c.finish();

  await c.fire(240);
  for (let i = 0; i < Math.ceil(longLyrics.length / 6); i++) await c.fire(60);
  assert.deepEqual(c.requests.slice(1).flatMap(request => request.data.lyricLines.map(line => line.text)), longLyrics);
  assert.ok(c.requests.slice(1).every(request => request.priority === 'low' && request.data.lyricLines.length <= 6));
  assert.equal(Object.keys(c.store.next.localLyricTranslations.map).length, 85);
  assert.equal(songs[1].localLyricText, undefined);
  assert.equal(songs[1].localLyricLoaded, false);
  assert.equal(c.scope.lyricsLines[0].translation, '译文 Opening.');

  await c.fire(240);
  assert.equal(c.store.instrumental, undefined);
  await c.fire(240);
  assert.equal(c.requests.at(-1).data.lyricLines[0].text, 'Custom lines.');
  await c.finish();
  assert.equal(c.store.last.localLyricTranslations.map['Simplified Chinese\u0000Custom lines.'], '译文 Custom lines.');
  const reopened = client({ lines: longLyrics, song: songs[1], store: c.store, ready: false });
  await reopened.schedule();
  assert.equal(reopened.requests.length, 0);
  assert.equal(reopened.scope.lyricsLines.at(-1).translation, '译文 Lyric 85');
});

test('an in-flight prefetch becomes the playing song without restarting the request', async () => {
  const upstream = Promise.withResolvers();
  const c = client({
    queue: [queueSong('instrumental'), queueSong('next', 'Incoming line.')],
    lines: [],
    fetch: () => upstream.promise,
  });
  await c.schedule();
  await c.fire(240);
  assert.equal(c.requests.length, 1);
  await c.play(1, ['Incoming line.']);
  assert.equal(c.requests[0].signal.aborted, false);
  assert.ok(![...c.timers.values()].some(timer => timer.ms === 900));
  upstream.resolve({ json: async () => englishToChinese(c.requests[0]) });
  await settle();
  assert.equal(c.scope.lyricsLines[0].translation, '译文 Incoming line.');
  await c.finish();
  assert.equal(c.requests.length, 1);
});

test('reordering and disabling cancel obsolete queue requests and reject late replies', async () => {
  const pending = [];
  const c = client({
    queue: [queueSong('instrumental'), queueSong('old-next', 'Old next.'), queueSong('new-next', 'New next.')],
    lines: [],
    fetch: () => {
      const response = Promise.withResolvers();
      pending.push(response);
      return response.promise;
    },
  });
  await c.schedule();
  await c.fire(240);
  assert.equal(c.requests[0].data.lyricLines[0].text, 'Old next.');
  c.scope.playQueue.splice(1, 2, c.scope.playQueue[2], c.scope.playQueue[1]);
  c.scope.refreshQueueLyricTranslationOrder();
  assert.equal(c.requests[0].signal.aborted, true);
  pending[0].resolve({ json: async () => englishToChinese(c.requests[0]) });
  await c.fire(240);
  assert.equal(c.requests[1].data.lyricLines[0].text, 'New next.');
  c.scope.fx.lyricTranslationMode = 'off';
  await c.schedule();
  pending[1].resolve({ json: async () => englishToChinese(c.requests[1]) });
  await settle();
  assert.equal(c.requests[1].signal.aborted, true);
  assert.deepEqual(Object.keys(c.store), []);
  assert.equal(c.timers.size, 0);
});

test('single-track repeat has no look-ahead and a source cooldown applies to the whole queue', async () => {
  const c = client({
    queue: [queueSong('current'), queueSong('next', 'Next.'), queueSong('last', 'Last.')],
    lines: [],
    mode: 'single',
    reply: { ok: false, status: 429, retryAfterMs: 360_000, retryable: true },
  });
  await c.schedule();
  assert.equal(c.timers.size, 0);
  c.scope.playMode = 'loop';
  c.scope.refreshQueueLyricTranslationOrder();
  await c.fire(240);
  await c.finish();
  assert.equal(c.requests.length, 1);
  assert.ok([...c.timers.values()].every(timer => timer.ms >= 350_000));
  c.scope.refreshQueueLyricTranslationOrder();
  assert.equal(c.timers.size, 1);
  assert.ok([...c.timers.values()].every(timer => timer.ms >= 350_000));
});
