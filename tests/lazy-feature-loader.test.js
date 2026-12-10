'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const loaderSource = fs.readFileSync(path.join(root, 'public', 'lazy-feature-loader.js'), 'utf8');
const indexSource = fs.readFileSync(path.join(root, 'public', 'index.html'), 'utf8');

function createHarness(options = {}) {
  const storage = new Map(Object.entries(options.storage || {}));
  const appended = [];
  const listeners = new Map();
  const timers = [];

  const body = {
    children: [],
    appendChild(node) {
      node.parentNode = body;
      body.children.push(node);
      appended.push(node);
      if (typeof options.onAppend === 'function') options.onAppend(node, context);
      return node;
    },
    removeChild(node) {
      const idx = body.children.indexOf(node);
      if (idx !== -1) body.children.splice(idx, 1);
      node.parentNode = null;
    }
  };

  const doc = {
    readyState: options.readyState || 'complete',
    body,
    createElement(tag) {
      return { tagName: tag.toUpperCase(), src: '', async: true, onload: null, onerror: null, parentNode: null };
    },
    addEventListener(type, fn) {
      listeners.set(type, fn);
    }
  };

  const context = {
    document: doc,
    localStorage: {
      getItem(key) { return storage.has(key) ? storage.get(key) : null; },
      setItem(key, value) { storage.set(key, String(value)); }
    },
    setTimeout(fn, delay) {
      timers.push({ fn, delay });
      return timers.length;
    },
    Promise,
    Map,
    Object,
    Error,
    JSON
  };
  context.window = context;

  vm.runInNewContext(loaderSource, context);
  return { context, appended, body, listeners, timers };
}

test('index.html does not eagerly load optional playlist, wallpaper-engine, or video-export scripts', () => {
  assert.match(indexSource, /<script src="lazy-feature-loader\.js"><\/script>/);
  for (const src of ['playlist-m3u.js', 'playlist-exchange.js', 'wallpaper-engine.js', 'video-export.js']) {
    assert.equal(indexSource.includes(`<script src="${src}"`), false, `Expected ${src} to be lazy-loaded`);
  }
});

test('default startup without saved Wallpaper Engine state loads no optional scripts', () => {
  const { appended, timers } = createHarness();
  assert.equal(appended.length, 0);
  assert.equal(timers.length, 0);
});

test('MineradioPlaylistExchange loads playlist-m3u.js then playlist-exchange.js sequentially and single-flight', async () => {
  const calls = [];
  const loaded = [];
  const { context } = createHarness({
    onAppend(node, ctx) {
      loaded.push(node.src);
      queueMicrotask(() => {
        if (node.src === 'playlist-m3u.js') {
          ctx.MineradioM3u = { parse: () => [] };
        } else if (node.src === 'playlist-exchange.js') {
          assert.ok(ctx.MineradioM3u, 'playlist-m3u.js must load before playlist-exchange.js');
          ctx.MineradioPlaylistExchange = Object.freeze({
            importFile() { calls.push(['import']); return 'imported'; },
            exportFile(id) { calls.push(['export', id]); return `exported:${id}`; }
          });
        }
        node.onload();
      });
    }
  });

  const [r1, r2] = await Promise.all([
    context.MineradioPlaylistExchange.importFile(),
    context.MineradioPlaylistExchange.exportFile('pl-1')
  ]);
  assert.equal(r1, 'imported');
  assert.equal(r2, 'exported:pl-1');
  assert.deepEqual(loaded, ['playlist-m3u.js', 'playlist-exchange.js']);
  assert.deepEqual(calls, [['import'], ['export', 'pl-1']]);
});

test('Wallpaper Engine entry stubs load wallpaper-engine.js once and forward calls', async () => {
  const calls = [];
  const loaded = [];
  const { context } = createHarness({
    onAppend(node, ctx) {
      loaded.push(node.src);
      queueMicrotask(() => {
        ctx.openWallpaperEngineLibrary = () => { calls.push('open'); return 'opened'; };
        ctx.toggleWallpaperEngineBackground = () => { calls.push('toggle'); };
        ctx.deactivateWallpaperEngineBackground = () => { calls.push('deactivate'); };
        node.onload();
      });
    }
  });

  const res = await context.openWallpaperEngineLibrary();
  assert.equal(res, 'opened');
  context.toggleWallpaperEngineBackground();
  assert.deepEqual(loaded, ['wallpaper-engine.js']);
  assert.deepEqual(calls, ['open', 'toggle']);
});

test('saved Wallpaper Engine state schedules non-blocking hydration after DOMContentLoaded', async () => {
  const loaded = [];
  const { listeners, timers } = createHarness({
    readyState: 'loading',
    storage: { 'mineradio-wallpaper-engine-enabled-v1': '1' },
    onAppend(node) {
      loaded.push(node.src);
      queueMicrotask(() => node.onload());
    }
  });

  assert.equal(loaded.length, 0);
  assert.ok(listeners.has('DOMContentLoaded'));
  listeners.get('DOMContentLoaded')();
  assert.equal(timers.length, 1);
  assert.equal(timers[0].delay, 0);
  timers[0].fn();
  assert.deepEqual(loaded, ['wallpaper-engine.js']);
});

test('failed script load cleans up DOM node and allows retry', async () => {
  let attempts = 0;
  const { context, body } = createHarness({
    onAppend(node, ctx) {
      attempts += 1;
      queueMicrotask(() => {
        if (attempts === 1) {
          node.onerror();
        } else {
          ctx.MineradioVideoExport = { create: () => ({ ok: true }) };
          node.onload();
        }
      });
    }
  });

  await assert.rejects(() => context.MineradioLazyLoader.loadVideoExport(), /Failed to load script: video-export\.js/);
  assert.equal(body.children.length, 0);

  const api = await context.MineradioLazyLoader.loadVideoExport();
  assert.equal(typeof api.create, 'function');
  assert.equal(attempts, 2);
});
