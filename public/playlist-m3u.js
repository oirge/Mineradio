(function (root, make) {
  'use strict';
  if (typeof module !== 'undefined' && module.exports) module.exports = make();
  else root.MineradioM3u = make();
})(globalThis, function () {
  'use strict';
  const maxBytes = 8 * 1024 * 1024;
  const maxEntries = 50000;

  function splitPath(raw) {
    if (typeof raw !== 'string' || !raw || /[\x00-\x1f]/.test(raw)) return null;
    let text = raw;
    if (/^file:\/\//i.test(text)) {
      try {
        const url = new URL(text);
        if (url.search || url.hash) return null;
        const decoded = decodeURIComponent(url.pathname);
        text = url.hostname ? '//' + url.hostname + decoded : decoded.replace(/^\/([a-z]:\/)/i, '$1');
      } catch (_) { return null; }
    }
    if (/[\x00-\x1f]/.test(text)) return null;
    text = text.replace(/\\/g, '/');
    const anchorMatch = /^(?:[a-z]:\/|\/\/[^/]+\/[^/]+(?:\/|$)|\/)/i.exec(text);
    if (!anchorMatch && /^[a-z][a-z\d+.-]*:/i.test(text)) return null;
    const root = anchorMatch ? anchorMatch[0].replace(/\/?$/, '/') : '';
    const parts = [];
    for (const segment of text.slice(anchorMatch ? anchorMatch[0].length : 0).split('/')) {
      if (!segment || segment === '.') continue;
      if (segment !== '..') parts.push(segment);
      else if (parts.length && parts[parts.length - 1] !== '..') parts.pop();
      else if (!root) parts.push(segment);
    }
    return { root, parts };
  }

  function pathKey(path) {
    return (path.root + path.parts.join('/')).toLowerCase();
  }

  function decode(bytes, fileName) {
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch (error) {
      if (!/\.m3u$/i.test(fileName)) throw error;
      return new TextDecoder('gb18030', { fatal: true }).decode(bytes);
    }
  }

  function parse(text) {
    if (typeof text !== 'string' || text.length > maxBytes) throw new Error('size');
    let name = '';
    const paths = [];
    for (let line of text.replace(/^\uFEFF/, '').split(/\r\n?|\n/)) {
      line = line.trim();
      if (!line) continue;
      if (/^#EXT-X-/i.test(line)) throw new Error('hls');
      if (/^#PLAYLIST:/i.test(line)) name = line.slice('#PLAYLIST:'.length).trim();
      if (line.startsWith('#')) continue;
      if ((line.startsWith('"') && line.endsWith('"')) || (line.startsWith("'") && line.endsWith("'"))) {
        line = line.slice(1, -1);
      }
      paths.push(line);
      if (paths.length > maxEntries) throw new Error('size');
    }
    return { name, paths };
  }

  function addCandidate(index, key, song) {
    if (!key) return;
    const current = index.get(key);
    if (!current) index.set(key, song);
    else if (current !== true && current.id !== song.id) index.set(key, true);
  }

  function match(paths, catalog, playlistFile, musicFolder) {
    const exact = new Map(), relative = new Map(), names = new Map(), relocated = new Map();
    const base = splitPath(playlistFile);
    const folder = splitPath(musicFolder);
    const folderPrefix = folder?.root ? pathKey(folder).replace(/\/?$/, '/') : '';
    for (const song of catalog) {
      const full = splitPath(song.path);
      if (full?.parts.length) {
        const fullKey = pathKey(full);
        addCandidate(full.root ? exact : relative, fullKey, song);
        addCandidate(names, full.parts[full.parts.length - 1].toLowerCase(), song);
        if (folderPrefix && fullKey.startsWith(folderPrefix)) {
          for (let i = folder.parts.length; i < full.parts.length; i++) {
            addCandidate(relocated, full.parts.slice(i).join('/').toLowerCase(), song);
          }
        }
      }
      const rel = splitPath(song.relative);
      if (rel && !rel.root) addCandidate(relative, pathKey(rel), song);
    }
    const matches = [], missing = [], ambiguous = [], unsupported = [], relinked = [];
    let duplicates = 0;
    const seen = new Set();
    for (const raw of paths) {
      let path = splitPath(raw);
      if (!path?.parts.length) { unsupported.push(raw); continue; }
      // A slash-prefixed Windows path on the same volume is relative to its drive.
      if (/^[A-Z]:\/$/i.test(base?.root || '') && path.root === '/' && /^[\\/](?![\\/])/.test(raw)) {
        path = { ...path, root: base.root };
      }
      let found = path.root ? exact.get(pathKey(path)) : null;
      if (!path.root && base?.root) {
        const full = splitPath(base.root + [...base.parts.slice(0, -1), ...path.parts].join('/'));
        found = full && exact.get(pathKey(full));
      }
      if (!path.root && !found && path.parts[0] !== '..') {
        if (path.parts.length > 1) found = relative.get(pathKey(path));
        else if (!base?.root) found = names.get(pathKey(path)) || relative.get(pathKey(path));
      }
      let remapped = false;
      if ((!found || found === true) && relocated.size && path.parts[0] !== '..') {
        // Prefer the longest matching suffix inside the folder the user selected.
        for (let i = 0; i < path.parts.length; i++) {
          const candidate = relocated.get(path.parts.slice(i).join('/').toLowerCase());
          if (!candidate) continue;
          found = candidate;
          remapped = true;
          break;
        }
      }
      if (found === true) ambiguous.push(raw);
      else if (!found) missing.push(raw);
      else if (seen.has(found.id)) duplicates++;
      else {
        seen.add(found.id);
        matches.push(found);
        if (remapped) relinked.push({ source: raw, path: found.path });
      }
    }
    return { matches, missing, ambiguous, unsupported, duplicates, relinked };
  }

  function exportPath(path, destination) {
    const full = splitPath(path);
    if (!full?.parts.length || /^file:/i.test(path) && !full.root) return '';
    const base = splitPath(destination);
    const folder = base?.parts.slice(0, -1) || [];
    if (full.root && base && full.root.toLowerCase() === base.root.toLowerCase()
        && full.parts.length > folder.length && folder.every((part, index) => part.toLowerCase() === full.parts[index].toLowerCase())) {
      return './' + full.parts.slice(folder.length).join('/');
    }
    const output = full.root + full.parts.join('/');
    return output.startsWith('#') ? './' + output : output;
  }

  function cleanText(value) {
    return typeof value === 'string' ? value.replace(/[\r\n\x00]+/g, ' ').trim().slice(0, 500) : '';
  }

  function serialize(name, entries, destination) {
    if (!Array.isArray(entries) || entries.length > maxEntries) throw new Error('size');
    const lines = ['#EXTM3U', '#PLAYLIST:' + cleanText(name)];
    let exported = 0;
    let length = lines[0].length + lines[1].length + 5;
    for (const entry of entries) {
      if (!entry || typeof entry.path !== 'string' || entry.path.length > 4096) continue;
      const path = exportPath(entry.path, destination);
      if (!path) continue;
      const duration = typeof entry.duration === 'number' && Number.isFinite(entry.duration) && entry.duration > 0
        ? Math.round(entry.duration) : -1;
      const info = '#EXTINF:' + duration + ',' + cleanText(entry.label);
      length += path.length + info.length + 4;
      if (length > maxBytes) throw new Error('size');
      lines.push(info, path);
      exported++;
    }
    const text = '\uFEFF' + lines.join('\r\n') + '\r\n';
    if (new TextEncoder().encode(text).length > maxBytes) throw new Error('size');
    return { text, exported };
  }

  return Object.freeze({ maxBytes, decode, parse, match, serialize });
});
