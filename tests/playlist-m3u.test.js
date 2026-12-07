'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { decode, parse, match, serialize } = require('../public/playlist-m3u');

const catalog = [
  { id: 'near', path: 'D:/Music/Live/A%20Mix.flac', relative: 'Live/A%20Mix.flac' },
  { id: 'far', path: 'C:/Collection/A%20Mix.flac', relative: 'A%20Mix.flac' },
  { id: 'dupe1', path: 'D:/Music/LP/dup.wav', relative: 'LP/dup.wav' },
  { id: 'dupe2', path: 'E:/Music/LP/dup.wav', relative: 'LP/dup.wav' },
  { id: 'unicode', path: '//server/share/Sets/夜 #2.wav', relative: 'Sets/夜 #2.wav' },
];
const legacyM3u = Buffer.concat([
  Buffer.from('#EXTM3U\r\n#PLAYLIST:'),
  Buffer.from('d2b9b3a1', 'hex'), // 夜场 in GBK.
  Buffer.from('\r\n./'),
  Buffer.from('d1ddb3f6', 'hex'), // 演出 in GBK.
  Buffer.from('.wav\r\n'),
]);

test('reads UTF-8 BOM, CRLF and LF, playlist names and EXTINF', () => {
  assert.deepEqual(parse('\uFEFF#EXTM3U\r\n#PLAYLIST: 夜场 \r\n#EXTINF:60,Song\n"Live/A%20Mix.flac"\r\n'),
    { name: '夜场', paths: ['Live/A%20Mix.flac'] });
  assert.throws(() => parse('#EXTM3U\n#EXT-X-STREAM-INF: BANDWIDTH=800000\npart.m3u8'), /hls/);
});

test('accepts legacy GBK for M3U while keeping M3U8 UTF-8', () => {
  assert.deepEqual(parse(decode(legacyM3u, 'Music.M3U')), { name: '夜场', paths: ['./演出.wav'] });
  assert.throws(() => decode(legacyM3u, 'Music.m3u8'));
  assert.equal(decode(Buffer.from('夜场'), 'Music.m3u'), '夜场');
});

test('prefers paths relative to the selected document and preserves path order', () => {
  const result = match(['../Live/A%20Mix.flac', 'c:\\collection\\a%20mix.flac', 'D:/Music/Live/A%20Mix.flac',
    'file://server/share/Sets/%E5%A4%9C%20%232.wav', 'X:/unknown.wav', 'https://unavailable.invalid/file'],
  catalog, 'D:/Music/Lists/Sample.m3u8');
  assert.deepEqual(result.matches.map(song => song.id), ['near', 'far', 'unicode']);
  assert.equal(result.duplicates, 1);
  assert.deepEqual(result.missing, ['X:/unknown.wav']);
  assert.deepEqual(result.unsupported, ['https://unavailable.invalid/file']);
});

test('does not guess between duplicate names or misroute an absolute path', () => {
  const result = match(['LP/dup.wav', 'A%20Mix.flac', 'Q:/old/A%20Mix.flac', '../A%20Mix.flac'], catalog);
  assert.deepEqual(result.matches, []);
  assert.deepEqual(result.ambiguous, ['LP/dup.wav', 'A%20Mix.flac']);
  assert.deepEqual(result.missing, ['Q:/old/A%20Mix.flac', '../A%20Mix.flac']);
});

test('relinks only unique candidates under the selected music folder and keeps original matches', () => {
  const songs = [...catalog,
    { id: 'another-dup', path: 'D:/Music/Other/dup.wav' },
    { id: 'sibling', path: 'D:/Music2/unavailable.wav' },
  ];
  const paths = [
    'C:/Collection/A%20Mix.flac', 'Q:/Old/Live/A%20Mix.flac', 'Q:/Old/dup.wav',
    'LP/dup.wav', 'Q:/Old/unavailable.wav',
  ];
  const result = match(paths, songs, 'C:/Exports/Favorites.m3u8', 'd:\\music\\');
  assert.deepEqual(result.matches.map(song => song.id), ['far', 'near', 'dupe1']);
  assert.deepEqual(result.relinked, [
    { source: paths[1], path: catalog[0].path },
    { source: paths[3], path: catalog[2].path },
  ]);
  assert.deepEqual(result.ambiguous, [paths[2]]);
  assert.deepEqual(result.missing, [paths[4]]);
});

test('exports extended M3U8 using portable descendants and independently rooted tracks', () => {
  const entries = [
    { path: catalog[0].path, label: '歌手\n标题', duration: 24.5 },
    { path: catalog[4].path, duration: 0 },
    { path: 'https://example.invalid/sound' },
  ];
  const { text, exported } = serialize('夜场\r\n#EXTM3U', entries, 'D:/Music/Test.m3u8');
  assert.equal(exported, 2);
  assert.ok(text.startsWith('\uFEFF#EXTM3U\r\n#PLAYLIST:夜场 #EXTM3U\r\n#EXTINF:25,歌手 标题\r\n'));
  assert.deepEqual(parse(text).paths, ['./Live/A%20Mix.flac', '//server/share/Sets/夜 #2.wav']);
  assert.deepEqual(match(parse(text).paths, catalog, 'D:/Music/Test.m3u8').matches.map(song => song.id), ['near', 'unicode']);
});

test('native file handlers keep M3U8 UTF-8 and read legacy M3U', async t => {
  const directory = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'mineradio-m3u-'));
  const chosen = path.join(directory, '夜场.m3u8');
  const legacy = path.join(directory, '夜场.m3u');
  let selected = chosen;
  t.after(async () => {
    await fs.promises.rm(chosen, { force: true });
    await fs.promises.rm(legacy, { force: true });
    await fs.promises.rmdir(directory);
  });
  const source = fs.readFileSync(path.join(__dirname, '../desktop/main.js'), 'utf8');
  const start = source.indexOf("ipcMain.handle('mineradio-import-m3u-file'");
  const end = source.indexOf("ipcMain.handle('mineradio-export-json-file'", start);
  assert.ok(start >= 0 && end > start);
  const handlers = new Map();
  vm.runInNewContext(source.slice(start, end), {
    ipcMain: { handle: (name, handler) => handlers.set(name, handler) },
    trustedMainFrameHandler: handler => handler,
    desktopUiText: text => text,
    getSenderWindow: () => null,
    dialog: {
      showSaveDialog: async () => ({ filePath: chosen }),
      showOpenDialog: async () => ({ filePaths: [selected] }),
    },
    fs, path, Buffer, TextDecoder, require,
  });
  const written = await handlers.get('mineradio-export-m3u-file')({}, {
    name: '夜场',
    entries: [{ path: path.join(directory, '演出.wav'), label: '演出', duration: 48 }],
  });
  assert.equal(written.exported, 1);
  const read = await handlers.get('mineradio-import-m3u-file')({});
  assert.equal(read.filePath, chosen);
  assert.deepEqual(parse(read.text), { name: '夜场', paths: ['./演出.wav'] });
  assert.equal(fs.readFileSync(chosen, 'utf8').charCodeAt(0), 0xFEFF);

  await fs.promises.writeFile(chosen, legacyM3u);
  assert.equal((await handlers.get('mineradio-import-m3u-file')({})).error, 'read');
  selected = legacy;
  await fs.promises.writeFile(legacy, legacyM3u);
  assert.deepEqual(parse((await handlers.get('mineradio-import-m3u-file')({})).text), {
    name: '夜场', paths: ['./演出.wav'],
  });
});
