'use strict';
// 桌面歌词翻译显示、高亮隔离与「翻译」开关的接线校验。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const appJs = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');
const indexHtml = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8');
const desktopLyricsHtml = fs.readFileSync(path.join(ROOT, 'public', 'desktop-lyrics.html'), 'utf8');
const mainJs = fs.readFileSync(path.join(ROOT, 'desktop', 'main.js'), 'utf8');
const preloadJs = fs.readFileSync(path.join(ROOT, 'desktop', 'preload.js'), 'utf8');
const overlayPreloadJs = fs.readFileSync(path.join(ROOT, 'desktop', 'overlay-preload.js'), 'utf8');

function readOverlayFunction(name) {
  const start = desktopLyricsHtml.indexOf(`    function ${name}(`);
  const end = desktopLyricsHtml.indexOf('\n    }', start);
  assert.ok(start >= 0 && end > start, `missing ${name}`);
  return desktopLyricsHtml.slice(start, end + '\n    }'.length);
}

test('拉取译文的门控放宽到「舞台或桌面任一开启翻译」', () => {
  assert.match(appJs, /function lyricTranslationWanted\(\) \{[\s\S]*?desktopLyricsTranslation === true/);
  assert.match(appJs, /function scheduleLyricLlmTranslation\(force\) \{/);
});

test('桌面歌词翻译标志：fxDefaults 两处、读写、快照归档都带上', () => {
  const defaultCount = (appJs.match(/desktopLyricsTranslation: false,/g) || []).length;
  assert.ok(defaultCount >= 2, 'fxDefaults 与打包快照都应有 desktopLyricsTranslation 默认');
  assert.match(appJs, /desktopLyricsTranslation: desktopLyricsSchemaReady \? raw\.desktopLyricsTranslation === true : fxDefaults\.desktopLyricsTranslation,/);
  assert.match(appJs, /desktopLyricsTranslation: fx\.desktopLyricsTranslation === true,/);
  assert.match(appJs, /desktopLyricsTranslation: raw\.desktopLyricsTranslation === true,/);
});

test('桌面歌词 payload 带 showTranslation / translation，且进 dedup 签名（前后端）', () => {
  assert.match(appJs, /payload\.showTranslation = fx\.desktopLyricsTranslation === true;/);
  assert.match(appJs, /payload\.translation = payload\.showTranslation \? \(lyric\.translation \|\| ''\) : '';/);
  // 快照捕获当前行译文；自带双语（原文已含译文）不再单独下发，避免桌面端重复显示
  assert.match(appJs, /var curTranslation = \(!curLine\.fallback && curLine\.translation\) \? normalizeDesktopLyricText\(curLine\.translation\) : '';/);
  assert.match(appJs, /cache\.translation = \(curTranslation && !desktopLyricTranslationEmbedded\(cache\.text, curTranslation\)\) \? curTranslation : '';/);
  assert.match(appJs, /function desktopLyricTranslationEmbedded\(displayText, translation\) \{/);
  // 前端签名
  assert.match(appJs, /parts\[i\+\+\] = payload\.showTranslation \? 1 : 0;/);
  assert.match(appJs, /parts\[i\+\+\] = payload\.translation \|\| '';/);
  // 主进程签名
  assert.match(mainJs, /payload\.showTranslation \? 1 : 0,/);
  assert.match(mainJs, /payload\.translation \|\| '',/);
});

test('desktopLyricTranslationEmbedded：整行内含才判重复（跑真实切片）', () => {
  const start = appJs.indexOf('function desktopLyricTranslationEmbedded(');
  assert.ok(start >= 0, 'helper not found');
  const end = appJs.indexOf('\n}', start) + 2;
  const chunk = appJs.slice(start, end);
  const ctx = {};
  vm.runInNewContext(chunk + '\nglobalThis.__fn = desktopLyricTranslationEmbedded;', ctx);
  const fn = ctx.__fn;
  // 自带双语：展示文本已是「原文\n译文」，译文视为已内含 → 不再单独下发
  assert.equal(fn('原文\n译文', '译文'), true);
  // LLM 译文：展示文本只有原文，译文未内含 → 仍需单独下发
  assert.equal(fn('原文', '译文'), false);
  // 单行模式：展示文本被截断只剩原文，译文未内含 → 仍单独下发（保持双语可见）
  assert.equal(fn('Hello', 'Hola'), false);
  // 子串不算：原文含译文子串但非整行 → 不判重复
  assert.equal(fn('Hello world', 'world'), false);
  // 空译文一律不算内含
  assert.equal(fn('原文', ''), false);
});

test('desktop-lyrics.html 渲染译文并有「翻译」工具栏开关', () => {
  assert.match(desktopLyricsHtml, /showTranslation:false,translation:''/);
  assert.match(desktopLyricsHtml, /id="lyricOriginal" class="lyric-original">Mineradio<\/div><\/div>\s*<div id="lyricTranslation" class="lyric-translation" hidden/);
  assert.match(readOverlayFunction('applyState'), /syncLyricText\(\);/);
  assert.match(desktopLyricsHtml, /id="translateToggleBtn"/);
  assert.match(desktopLyricsHtml, /function requestLyricsTranslation\(on\) \{/);
  assert.match(desktopLyricsHtml, /requestLyricsTranslation\(state\.showTranslation !== true\);/);
});

test('late translation and subtitle toggles preserve the original line sweep and animation', () => {
  let lineAnimations = 0;
  const context = {
    state: { text: 'Original line', translation: '', showTranslation: true, rows: 'double',
      playing: true, progress: .25, progressSpan: 4.8, progressReceivedAt: 1000 },
    lastText: '', lastTranslationText: '', normalizedTranslationSource: '',
    normalizedTranslationText: '', normalizedDesktopTextSource: null,
    normalizedDesktopTextRows: '', normalizedDesktopTextValue: 'Mineradio',
    displayedProgress: 0, progressText: '', scrollState: {},
    lyricOriginal: { textContent: '' }, lyricTranslation: { textContent: '', hidden: true },
    line: { setAttribute() {} },
    lastLineRect: null, lastLineRectKey: '', layoutKey: '',
    glyphWidthCache: {}, glyphWidthCacheKeys: [],
    performance: { now: () => 1000 },
    replayLineAnimation: () => { lineAnimations += 1; },
  };
  vm.createContext(context);
  vm.runInContext('var translationWordSegmenter = null; var translationGraphemeSegmenter = null;\n' + [
    'clamp', 'normalizeRows', 'normalizeDesktopStateText',
    'lyricScrollInitialHoldMs', 'lyricTextUnits', 'lyricTranslationParts',
    'setLyricTranslationContent', 'syncLyricText', 'currentDisplayProgress',
  ].map(readOverlayFunction).join('\n'), context);
  const sync = () => vm.runInContext('syncLyricText()', context);

  sync();
  assert.equal(context.lyricOriginal.textContent, 'Original line');
  assert.equal(context.lyricTranslation.hidden, true);
  assert.equal(lineAnimations, 1);

  context.displayedProgress = .55;
  context.state.progress = .4;
  context.scrollState.offset = -20;
  context.state.translation = '  Delayed \n translation  ';
  sync();
  assert.equal(context.lyricOriginal.textContent, 'Original line');
  assert.equal(context.lyricTranslation.textContent, 'Delayed translation');
  assert.equal(context.lyricTranslation.hidden, false);
  assert.equal(context.displayedProgress, .55);
  assert.equal(context.scrollState.offset, -20);
  assert.equal(lineAnimations, 1);

  context.state.progress = .75;
  const advancing = vm.runInContext('currentDisplayProgress()', context);
  assert.ok(advancing > .55 && advancing < .75);
  context.state.showTranslation = false;
  sync();
  assert.equal(context.lyricTranslation.hidden, true);
  context.state.showTranslation = true;
  sync();
  assert.equal(context.lyricTranslation.hidden, false);
  assert.equal(context.displayedProgress, advancing);
  assert.equal(lineAnimations, 1);

  Object.assign(context.state, { text: 'Next line', translation: '', progress: .02 });
  sync();
  assert.equal(context.lyricOriginal.textContent, 'Next line');
  assert.equal(context.lyricTranslation.hidden, true);
  assert.equal(context.displayedProgress, .02);
  assert.equal(context.scrollState.offset, 0);
  assert.equal(lineAnimations, 2);
});

test('desktop lyric scroll measures the original independently of translation length', () => {
  const context = {
    state: { fontWeight: 900, fontFamily: 'Arial', letterSpacing: 0 },
    lastText: 'Sung line',
    lastTranslationText: 'A particularly long translation '.repeat(20),
    ctx: {
      save() {},
      restore() {},
      measureText: (text) => ({ width: text.length * 10 }),
    },
  };
  vm.runInNewContext(`${readOverlayFunction('measureLineWidth')}\n${readOverlayFunction('currentLyricLineCount')}
    width = measureLineWidth(58);
    rowCount = currentLyricLineCount();`, context);
  assert.equal(context.width, 90);
  assert.equal(context.rowCount, 1);
});

test('桌面「翻译」开关的 IPC 全链路接线齐全', () => {
  // overlay preload 桥
  assert.match(overlayPreloadJs, /setLyricsTranslation: \(on\) => ipcRenderer\.invoke\('mineradio-desktop-lyrics-set-translation', !!on\)/);
  // 主进程 handler + 转发给主窗口
  assert.match(mainJs, /ipcMain\.handle\('mineradio-desktop-lyrics-set-translation', handleDesktopLyricsTranslationState\)/);
  assert.match(mainJs, /mainWindow\.webContents\.send\('mineradio-desktop-lyrics-translation-request', \{ on: !!on \}\)/);
  // 主窗口 preload 订阅
  assert.match(preloadJs, /onDesktopLyricsTranslationRequest:/);
  assert.match(preloadJs, /ipcRenderer\.on\('mineradio-desktop-lyrics-translation-request', listener\)/);
  // app.js 收到请求后落到 fx 并回推
  assert.match(appJs, /api\.onDesktopLyricsTranslationRequest\(function\(payload\)\{/);
  assert.match(appJs, /fx\.desktopLyricsTranslation = nextOn;/);
});

test('主界面 FX 面板有桌面歌词翻译开关且接线', () => {
  assert.match(indexHtml, /id="t-desktopLyricsTranslation" onclick="toggleFx\('desktopLyricsTranslation'\)"/);
  assert.match(appJs, /\['desktopLyricsTranslation', 't-desktopLyricsTranslation',/);
  assert.match(appJs, /if \(key === 'desktopLyricsTranslation'\) scheduleLyricLlmTranslation\(\);/);
});
