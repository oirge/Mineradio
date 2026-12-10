/* On-demand loader for optional renderer features not required for initial startup. */
(function (global) {
  'use strict';

  var inflight = new Map();
  var WE_ENABLED_KEY = 'mineradio-wallpaper-engine-enabled-v1';
  var WE_SELECTION_KEY = 'mineradio-wallpaper-engine-selection-v1';

  function loadScript(src) {
    if (inflight.has(src)) return inflight.get(src);
    var doc = global.document;
    if (!doc || typeof doc.createElement !== 'function') {
      return Promise.reject(new Error('Document unavailable for script load: ' + src));
    }
    var promise = new Promise(function (resolve, reject) {
      var script = doc.createElement('script');
      script.src = src;
      script.async = false;
      script.onload = function () {
        resolve();
      };
      script.onerror = function () {
        inflight.delete(src);
        if (script.parentNode) script.parentNode.removeChild(script);
        reject(new Error('Failed to load script: ' + src));
      };
      var host = doc.body || doc.head || doc.documentElement;
      if (!host) {
        inflight.delete(src);
        reject(new Error('No DOM container for script load: ' + src));
        return;
      }
      host.appendChild(script);
    });
    inflight.set(src, promise);
    return promise;
  }

  function loadScripts(list) {
    var chain = Promise.resolve();
    for (var i = 0; i < list.length; i += 1) {
      (function (src) {
        chain = chain.then(function () { return loadScript(src); });
      })(list[i]);
    }
    return chain;
  }

  var playlistProxy = null;
  function loadPlaylistExchange() {
    if (global.MineradioPlaylistExchange && global.MineradioPlaylistExchange !== playlistProxy) {
      return Promise.resolve(global.MineradioPlaylistExchange);
    }
    return loadScripts(['playlist-m3u.js', 'playlist-exchange.js']).then(function () {
      var api = global.MineradioPlaylistExchange;
      if (!api || api === playlistProxy) {
        throw new Error('Playlist exchange module did not initialize');
      }
      return api;
    });
  }

  if (!global.MineradioPlaylistExchange) {
    playlistProxy = Object.freeze({
      importFile: function () {
        return loadPlaylistExchange().then(function (api) { return api.importFile(); });
      },
      exportFile: function (playlistId) {
        return loadPlaylistExchange().then(function (api) { return api.exportFile(playlistId); });
      }
    });
    global.MineradioPlaylistExchange = playlistProxy;
  }

  function loadVideoExport() {
    if (global.MineradioVideoExport) return Promise.resolve(global.MineradioVideoExport);
    return loadScript('video-export.js').then(function () {
      return global.MineradioVideoExport || null;
    });
  }

  var weStubs = {};
  function loadWallpaperEngine() {
    if (typeof global.openWallpaperEngineLibrary === 'function' && global.openWallpaperEngineLibrary !== weStubs.openWallpaperEngineLibrary) {
      return Promise.resolve();
    }
    return loadScript('wallpaper-engine.js');
  }

  function installWallpaperEngineStub(name) {
    if (typeof global[name] === 'function') return;
    var stub = function () {
      var args = arguments;
      return loadWallpaperEngine().then(function () {
        var fn = global[name];
        if (typeof fn === 'function' && fn !== stub) {
          return fn.apply(global, args);
        }
        return undefined;
      });
    };
    weStubs[name] = stub;
    global[name] = stub;
  }

  installWallpaperEngineStub('openWallpaperEngineLibrary');
  installWallpaperEngineStub('toggleWallpaperEngineBackground');
  installWallpaperEngineStub('deactivateWallpaperEngineBackground');

  function hasSavedWallpaperEngineState() {
    try {
      var enabledRaw = global.localStorage && global.localStorage.getItem(WE_ENABLED_KEY);
      if (enabledRaw === '1' || enabledRaw === 'true') return true;
      var selectionRaw = global.localStorage && global.localStorage.getItem(WE_SELECTION_KEY);
      if (!selectionRaw) return false;
      var parsed = JSON.parse(selectionRaw);
      return !!(parsed && parsed.active);
    } catch (e) {
      return false;
    }
  }

  function scheduleSavedWallpaperEngineHydration() {
    if (!hasSavedWallpaperEngineState()) return;
    var run = function () {
      void loadWallpaperEngine().catch(function () {});
    };
    var doc = global.document;
    if (doc && doc.readyState === 'loading' && typeof doc.addEventListener === 'function') {
      doc.addEventListener('DOMContentLoaded', function () { global.setTimeout(run, 0); }, { once: true });
    } else if (typeof global.setTimeout === 'function') {
      global.setTimeout(run, 0);
    } else {
      run();
    }
  }

  scheduleSavedWallpaperEngineHydration();

  global.MineradioLazyLoader = Object.freeze({
    loadScript: loadScript,
    loadScripts: loadScripts,
    loadPlaylistExchange: loadPlaylistExchange,
    loadVideoExport: loadVideoExport,
    loadWallpaperEngine: loadWallpaperEngine,
    hasSavedWallpaperEngineState: hasSavedWallpaperEngineState
  });
})(window);
