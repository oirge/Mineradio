(function (host) {
  'use strict';
  const m3u = host.MineradioM3u;
  const get = id => host.document.getElementById(id);
  const english = () => host.uiLanguage === 'en';
  const dialog = get('playlist-transfer-dialog');
  const nameInput = get('playlist-transfer-name');
  const folderSelect = get('playlist-transfer-folder');
  const confirmButton = get('playlist-transfer-confirm');
  const closeButton = get('playlist-transfer-close');
  let pending = null;
  let busy = false;

  function fieldText(zh, en) { return english() ? en : zh; }

  function candidateCatalog(folders = host.mineradioBackupMusicFolders()) {
    const result = [];
    for (const song of host.localLibrarySongs) {
      if (!song || song.type !== 'local') continue;
      const path = song.localFilePathAbsolute || song.localPath;
      if (!path) continue;
      const location = folders.length ? host.mineradioBackupLocateSong(song, folders) : null;
      result.push({ id: host.specialLikedSongKey(song), path, relative: location?.rel, song });
    }
    return result;
  }

  function appendPaths(container, title, paths) {
    if (!paths.length) return;
    const group = host.document.createElement('details');
    const summary = host.document.createElement('summary');
    summary.textContent = title + ' (' + paths.length + ')';
    group.append(summary);
    const list = host.document.createElement('ul');
    for (const path of paths.slice(0, 30)) {
      const line = host.document.createElement('li');
      line.textContent = path;
      list.append(line);
    }
    if (paths.length > 30) {
      const remaining = host.document.createElement('li');
      remaining.textContent = fieldText('另有 ' + (paths.length - 30) + ' 项', (paths.length - 30) + ' more');
      list.append(remaining);
    }
    group.append(list);
    container.append(group);
  }

  function setup(title, status, isImport) {
    get('playlist-transfer-title').textContent = title;
    get('playlist-transfer-status').textContent = status;
    get('playlist-transfer-report').replaceChildren();
    get('playlist-transfer-name-field').hidden = !isImport;
    if (!isImport) get('playlist-transfer-folder-field').hidden = true;
    dialog.querySelector('[data-playlist-transfer-label]').textContent = fieldText('歌单名称', 'Playlist name');
    dialog.querySelector('[data-playlist-transfer-folder-label]').textContent = fieldText('重新匹配的音乐目录', 'Music folder for relinking');
    confirmButton.textContent = fieldText('创建歌单', 'Create playlist');
    confirmButton.hidden = !isImport;
    closeButton.textContent = isImport ? fieldText('取消', 'Cancel') : fieldText('关闭', 'Close');
    if (!dialog.open) dialog.showModal();
  }

  function reportImport(result, changed) {
    const status = fieldText('已匹配 ' + result.matches.length + ' 首', result.matches.length + ' matched');
    const duplicateText = !result.duplicates ? '' : fieldText('，跳过重复项 ' + result.duplicates + ' 条', ' · ' + result.duplicates + ' duplicates');
    const changedText = changed ? fieldText('曲库已变化，请重新核对。', 'The library changed. Review the new matches. ') : '';
    setup(host.uiText('导入 M3U 歌单'), changedText + status + duplicateText, true);
    get('playlist-transfer-folder-field').hidden = folderSelect.options.length < 2
      || !(folderSelect.value || result.missing.length || result.ambiguous.length);
    const groups = get('playlist-transfer-report');
    appendPaths(groups, fieldText('已重新定位', 'Relinked'), result.relinked.map(entry => entry.source + ' → ' + entry.path));
    appendPaths(groups, fieldText('曲库中找不到', 'Missing from library'), result.missing);
    appendPaths(groups, fieldText('匹配到多首歌', 'Multiple matches'), result.ambiguous);
    appendPaths(groups, fieldText('不是本地文件路径', 'Unsupported paths'), result.unsupported);
    confirmButton.disabled = !result.matches.length || !nameInput.value.trim();
  }

  function reportProblem(error, writing) {
    let status;
    if (error === 'size') status = fieldText('歌单文件超过大小或曲目数量上限。', 'The playlist is too large or has too many entries.');
    else if (error === 'hls') status = fieldText('这是流媒体播放清单，无法导入为本地歌单。', 'This streaming manifest cannot be imported as a local playlist.');
    else if (error === 'empty') status = fieldText('这张歌单没有可导出的本地歌曲。', 'This playlist has no local tracks to export.');
    else status = writing
      ? fieldText('无法写入歌单文件。', 'Could not write the playlist file.')
      : fieldText('无法读取歌单文件。支持 UTF-8 歌单和 GB18030 编码的 M3U。', 'Could not read the playlist. Use a UTF-8 playlist or a GB18030 M3U file.');
    setup(host.uiText(writing ? '导出 M3U8 歌单' : '导入 M3U 歌单'), status, false);
  }

  function chooseBrowserFile() {
    return new Promise(resolve => {
      const input = host.document.createElement('input');
      input.type = 'file';
      input.accept = '.m3u,.m3u8';
      input.hidden = true;
      const finish = result => { input.remove(); resolve(result); };
      input.addEventListener('cancel', () => finish({ canceled: true }), { once: true });
      input.addEventListener('change', async () => {
        const file = input.files?.[0];
        if (!file) return finish({ canceled: true });
        if (file.size > m3u.maxBytes) return finish({ error: 'size' });
        try {
          const text = m3u.decode(await file.arrayBuffer(), file.name);
          finish({ fileName: file.name, text });
        } catch (_) { finish({ error: 'read' }); }
      }, { once: true });
      host.document.body.append(input);
      input.click();
    });
  }

  async function importFile() {
    if (busy || dialog.open) return;
    busy = true;
    try {
      const api = host.getDesktopWindowApi();
      const selected = api?.importM3uFile ? await api.importM3uFile() : await chooseBrowserFile();
      if (selected.canceled) return;
      if (selected.error) { reportProblem(selected.error, false); return; }
      const parsed = m3u.parse(selected.text);
      const name = parsed.name || selected.fileName.replace(/\.m3u8?$/i, '') || fieldText('导入的歌单', 'Imported playlist');
      nameInput.value = name.trim().slice(0, 40);
      const folders = host.mineradioBackupMusicFolders();
      const result = m3u.match(parsed.paths, candidateCatalog(folders), selected.filePath);
      folderSelect.replaceChildren(new host.Option(fieldText('按原路径匹配', 'Match original paths'), ''),
        ...folders.map(folder => new host.Option(folder, folder)));
      pending = { paths: parsed.paths, filePath: selected.filePath, result };
      reportImport(result, false);
    } catch (error) { reportProblem(error?.message, false); }
    finally { busy = false; }
  }

  function commit(event) {
    event.preventDefault();
    if (!pending || confirmButton.disabled) return;
    const next = m3u.match(pending.paths, candidateCatalog(), pending.filePath, folderSelect.value);
    const before = pending.result.matches;
    if (next.matches.length !== before.length || next.matches.some((track, index) => track.id !== before[index].id)) {
      pending.result = next;
      reportImport(next, true);
      return;
    }
    const playlist = host.createLocalPlaylist(nameInput.value, next.matches.map(entry => entry.song));
    if (!playlist) return;
    const status = fieldText('已导入 ' + playlist.songRefs.length + ' 首', playlist.songRefs.length + ' tracks imported');
    if (host.isFoliaInterfaceActive?.()) {
      pending = null;
      setup(playlist.name, status, false);
      closeButton.focus({ preventScroll: true });
    } else {
      pending = null;
      dialog.close();
      host.selectLocalPlaylist(playlist.id);
      if (!host.playlistPanelPinned) host.showLocalPlaylistPanelAutoHide();
      host.showToast(status);
    }
  }

  async function exportFile(playlistId) {
    if (busy || dialog.open) return;
    const liked = playlistId === host.SPECIAL_LIKED_PLAYLIST_ID;
    const playlist = liked ? { name: host.uiText('特别喜欢'), songRefs: host.readSpecialLikedSongRefs() } : host.localPlaylistById(playlistId);
    if (!playlist) return;
    busy = true;
    try {
      const songs = liked ? host.getSpecialLikedSongs() : host.getLocalPlaylistSongsById(playlistId);
      const entries = songs.map(song => ({
        path: song.localFilePathAbsolute || song.localPath,
        label: [song.artist, song.name || song.title].filter(Boolean).join(' - '),
        duration: host.playbackDurationFromSong(song),
      }));
      if (!entries.length) { reportProblem('empty', true); return; }
      const api = host.getDesktopWindowApi();
      let result;
      if (api?.exportM3uFile) result = await api.exportM3uFile({ name: playlist.name, entries });
      else {
        const exported = m3u.serialize(playlist.name, entries);
        if (exported.exported) {
          const url = URL.createObjectURL(new Blob([exported.text], { type: 'application/vnd.apple.mpegurl;charset=utf-8' }));
          const link = host.document.createElement('a');
          link.href = url;
          link.download = playlist.name.replace(/[\\/:*?"<>|]+/g, '-') + '.m3u8';
          link.click();
          host.setTimeout(() => URL.revokeObjectURL(url), 30000);
        }
        result = exported.exported ? exported : { error: 'empty' };
      }
      if (result.canceled) return;
      if (result.error) { reportProblem(result.error, true); return; }
      const skipped = playlist.songRefs.length - result.exported;
      const status = fieldText('已导出 ' + result.exported + ' 首', result.exported + ' tracks exported');
      if (skipped > 0 || host.isFoliaInterfaceActive?.()) {
        const extra = skipped > 0 ? fieldText('，跳过 ' + skipped + ' 首无法定位的歌曲', ' · ' + skipped + ' unavailable tracks skipped') : '';
        setup(host.uiText('导出 M3U8 歌单'), status + extra, false);
      } else host.showToast(status);
    } catch (error) { reportProblem(error?.message, true); }
    finally { busy = false; }
  }

  get('playlist-transfer-form').addEventListener('submit', commit);
  nameInput.addEventListener('input', () => { confirmButton.disabled = !pending?.result.matches.length || !nameInput.value.trim(); });
  folderSelect.addEventListener('change', () => {
    if (!pending) return;
    pending.result = m3u.match(pending.paths, candidateCatalog(), pending.filePath, folderSelect.value);
    reportImport(pending.result, false);
  });
  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => { pending = null; });
  dialog.addEventListener('keydown', event => { if (event.key === 'Escape') event.stopPropagation(); });
  host.MineradioPlaylistExchange = Object.freeze({ importFile, exportFile });
})(window);
