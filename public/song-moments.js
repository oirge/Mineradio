(function (host) {
  'use strict';

  const key = 'mineradio-track-moments-v1';
  const maxPerTrack = 100;
  const empty = Object.freeze([]);
  let records;
  let revision = 0;
  let draft = null;
  let rendered = {};
  let displayedNoteId = '';
  const element = id => host.document.getElementById(id);
  const label = text => host.uiText(text);

  function identity(song) {
    if (!song || song.type !== 'local') return '';
    const path = song.localFilePathAbsolute || song.localPath;
    if (path && /^(?:[A-Za-z]:[\\/]|[\\/]{1,2}[^\\/])/.test(path)) {
      return 'path:' + host.normalizeLocalLibraryPathKey(path);
    }
    return song.localKey ? 'key:' + host.specialLikedSongKey(song) : '';
  }

  function currentSong() {
    const selected = host.currentCoverSong();
    const loaded = host.currentLocalSong;
    const audio = host.audio;
    if (!loaded || !audio?.src || audio.readyState < 1 || !Number.isFinite(audio.duration) || audio.duration <= 0) return null;
    const id = identity(loaded);
    if (!id || selected !== loaded && identity(selected) !== id) return null;
    return selected;
  }

  function normalizeMoments(values) {
    if (!Array.isArray(values)) return empty;
    const moments = [];
    const seen = new Set();
    for (const item of values) {
      if (!item || typeof item.id !== 'string' || !/^[a-zA-Z0-9-]{1,80}$/.test(item.id) || seen.has(item.id)
          || typeof item.at !== 'number' || !Number.isFinite(item.at) || item.at < 0) continue;
      seen.add(item.id);
      moments.push({ id: item.id, at: item.at, text: typeof item.text === 'string' ? item.text.trim().slice(0, 240) : '' });
      if (moments.length === maxPerTrack) break;
    }
    return moments.sort((a, b) => a.at - b.at);
  }

  function read() {
    if (records) return records;
    records = Object.create(null);
    try {
      const saved = JSON.parse(host.localStorage.getItem(key) || '{}');
      for (const [id, values] of Object.entries(saved || {})) {
        if (!/^(?:path|key):.+/.test(id)) continue;
        const moments = normalizeMoments(values);
        if (moments.length) records[id] = moments;
      }
    } catch (_) {}
    return records;
  }

  function list(id) {
    return id ? (read()[id] || empty) : empty;
  }

  function persist(next) {
    const raw = JSON.stringify(next);
    if (raw.length > 2 * 1024 * 1024) return false;
    try {
      // Fail visibly if browser storage is unavailable, before publishing the edit.
      host.localStorage.setItem(key, raw);
      const patch = {};
      patch[key] = raw;
      host.backupPersistentUiState(patch, { immediate: true });
    } catch (_) { return false; }
    records = next;
    revision++;
    return true;
  }

  function writeTrack(id, moments) {
    const next = Object.assign(Object.create(null), read());
    if (moments.length) next[id] = normalizeMoments(moments);
    else delete next[id];
    return persist(next);
  }

  function current() {
    const song = currentSong();
    return song ? { trackId: host.specialLikedSongKey(song), revision, items: list(identity(song)) } : null;
  }

  function currentRevision() {
    return currentSong() ? revision : null;
  }

  function seek(expectedTrackId, id) {
    const song = currentSong();
    if (!song || expectedTrackId !== host.specialLikedSongKey(song)) return false;
    const moment = list(identity(song)).find(item => item.id === id);
    if (!moment) return false;
    try { host.audio.currentTime = Math.min(host.audio.duration, moment.at); }
    catch (_) { return false; }
    host.syncBeatMapPlaybackCursor(host.audio.currentTime);
    host.schedulePlaybackProgressUi('song-moment-seek', true);
    host.savePlaybackSession(true);
    return true;
  }

  function makeButton(text, className, action) {
    const button = host.document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.textContent = text;
    button.addEventListener('click', action);
    return button;
  }

  function momentLabel(moment) {
    return host.formatProgramTime(moment.at) + (moment.text ? ' · ' + moment.text : '');
  }

  function syncProgress() {
    const song = currentSong();
    const id = identity(song);
    const trackId = song ? host.specialLikedSongKey(song) : '';
    const duration = song ? host.audio.duration : 0;
    const language = host.uiLanguage;
    if (id === rendered.id && trackId === rendered.trackId && duration === rendered.duration
        && revision === rendered.revision && language === rendered.language) return;
    rendered = { id, trackId, duration, revision, language };
    const button = element('moments-btn');
    const markers = element('moment-markers');
    if (!button || !markers) return;
    button.disabled = !song;
    markers.replaceChildren();
    for (const moment of list(id)) {
      if (moment.at > duration) continue;
      const marker = makeButton('', 'moment-marker', () => seek(trackId, moment.id));
      const title = momentLabel(moment);
      marker.title = title;
      marker.setAttribute('aria-label', title);
      marker.style.left = (moment.at / duration * 100) + '%';
      markers.append(marker);
    }
    if (draft && element('moments-modal').open) {
      for (const jump of element('moments-list').querySelectorAll('.moment-jump')) jump.disabled = draft.trackId !== trackId;
    }
  }

  function resetEditor(at, moment) {
    draft.at = at;
    displayedNoteId = moment ? moment.id : '';
    element('moments-time').textContent = host.formatProgramTime(at);
    element('moments-note-input').value = moment ? moment.text : '';
    element('moments-save').textContent = label(moment ? '保存' : '记下');
  }

  function renderList() {
    const rows = element('moments-list');
    rows.replaceChildren();
    const items = list(draft.id);
    if (!items.length) {
      const emptyNode = host.document.createElement('p');
      emptyNode.textContent = label('还没有时刻');
      rows.append(emptyNode);
      return;
    }
    const trackId = draft.trackId;
    for (const moment of items) {
      const row = host.document.createElement('div');
      row.className = 'moment-row';
      const jump = makeButton(momentLabel(moment), 'moment-jump', () => { if (seek(trackId, moment.id)) element('moments-modal').close(); });
      jump.disabled = trackId !== current()?.trackId;
      const edit = makeButton(label('编辑'), 'moment-action', () => {
        resetEditor(moment.at, moment);
        element('moments-note-input').focus({ preventScroll: true });
      });
      const remove = makeButton(label('删除'), 'moment-action', () => {
        if (!writeTrack(draft.id, list(draft.id).filter(item => item.id !== moment.id))) return announce('时刻保存失败');
        if (displayedNoteId === moment.id) resetEditor(draft.captureAt);
        announce('已删除时刻');
        renderList();
        syncProgress();
        element('moments-note-input').focus({ preventScroll: true });
      });
      row.append(jump, edit, remove);
      rows.append(row);
    }
  }

  function announce(message) {
    element('moments-status').textContent = message ? label(message) : '';
  }

  function open(expectedTrackId) {
    const song = currentSong();
    const modal = element('moments-modal');
    if (!song || !modal || modal.open) return false;
    const trackId = host.specialLikedSongKey(song);
    if (expectedTrackId && trackId !== expectedTrackId) return false;
    const captureAt = Math.min(host.audio.duration, Math.round(host.getPlaybackCurrentSeconds() * 1000) / 1000);
    draft = { id: identity(song), trackId, captureAt };
    element('moments-current').textContent = song.name || song.title || '';
    element('moments-close').textContent = host.uiLanguage === 'en' ? 'Close' : '关闭';
    announce('');
    resetEditor(captureAt);
    renderList();
    modal.showModal();
    return true;
  }

  function save() {
    if (!draft || !element('moments-modal').open) return;
    const text = element('moments-note-input').value.trim().slice(0, 240);
    const before = list(draft.id);
    if (!displayedNoteId && before.length >= maxPerTrack) return announce('这首歌的时刻已达上限');
    const items = displayedNoteId
      ? before.map(item => item.id === displayedNoteId ? { ...item, text } : item)
      : [...before, { id: host.crypto.randomUUID(), at: draft.at, text }];
    if (!writeTrack(draft.id, items)) return announce('时刻保存失败');
    announce('已保存时刻');
    resetEditor(draft.captureAt);
    renderList();
    syncProgress();
  }

  function collectPortable(index) {
    const entries = [];
    for (const [id, moments] of Object.entries(read())) {
      const location = id.startsWith('path:') ? index.byPath[id.slice(5)] : index.byKey[id.slice(4)];
      if (location) entries.push({ ...location, moments });
    }
    return entries;
  }

  function restorePortable(entries, locate) {
    if (!Array.isArray(entries)) return true;
    const next = Object.create(null);
    for (const entry of entries) {
      const location = locate(entry);
      const moments = normalizeMoments(entry?.moments);
      if (location?.pathKey && moments.length) next['path:' + location.pathKey] = moments;
    }
    return persist(next);
  }

  host.MineradioTrackMoments = Object.freeze({ syncProgress, currentRevision, current, seek, open, collectPortable, restorePortable });
  host.openMomentsModal = () => open();
  host.saveCurrentMoment = save;
  element('moments-modal').addEventListener('close', () => { draft = null; });
  element('moments-modal').addEventListener('keydown', event => {
    if (event.key === 'Escape') event.stopPropagation();
  });
  syncProgress();
})(window);
