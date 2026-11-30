'use strict';
// 「显示与翻译」移植（对齐上游 XxHuberrr/Mineradio）：歌词行数模式、双语翻译模式、
// 译文三参数，以及本地无译文歌词的 LLM 翻译服务。
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const appJs = fs.readFileSync(path.join(ROOT, 'public', 'app.js'), 'utf8');
const indexHtml = fs.readFileSync(path.join(ROOT, 'public', 'index.html'), 'utf8');
const serverJs = fs.readFileSync(path.join(ROOT, 'server.js'), 'utf8');

function slice(src, startMarker, endMarker) {
  const start = src.indexOf(startMarker);
  assert.ok(start >= 0, `slice start not found: ${startMarker}`);
  const end = src.indexOf(endMarker, start);
  assert.ok(end > start, `slice end not found: ${endMarker}`);
  return src.slice(start, end);
}

// ---------- 1. 默认值与快照 ----------
test('fxDefaults 六键默认值与上游一致', () => {
  const defaults = slice(appJs, 'var fxDefaults = {', '\n};');
  assert.match(defaults, /lyricDisplayMode: 'single',/);
  assert.match(defaults, /lyricTranslateTarget: '',/);
  assert.match(defaults, /lyricTranslationMode: 'off',/);
  assert.match(defaults, /lyricCustomLineCount: 10,/);
  assert.match(defaults, /lyricTranslationGap: 0\.92,/);
  assert.match(defaults, /lyricTranslationScale: 0\.65,/);
  assert.match(defaults, /lyricTranslationOpacity: 0\.86,/);
  const snapshot = slice(appJs, 'var PACKAGED_DEFAULT_FX_SNAPSHOT = Object.freeze({', '\n});');
  assert.match(snapshot, /lyricDisplayMode: 'single',/);
  assert.match(snapshot, /lyricTranslationMode: 'off',/);
  assert.match(snapshot, /lyricTranslationGap: 0\.92,/);
});

// ---------- 2. 值函数公式（vm 跑真实切片） ----------
function loadValueFns(fxOverrides) {
  const chunk = slice(appJs, 'var LYRIC_STAGE_CONTEXT_OPACITY = 0.54;', 'function measureTextWithLetterSpacing');
  const ctx = {
    fxDefaults: {
      lyricCustomLineCount: 10, lyricTranslationGap: 0.92, lyricTranslationScale: 0.65, lyricTranslationOpacity: 0.86,
    },
    fx: Object.assign({ lyricCustomLineCount: 10, lyricTranslationGap: 0.92, lyricTranslationScale: 0.65, lyricTranslationOpacity: 0.86 }, fxOverrides || {}),
    clampRange: (v, min, max) => Math.min(max, Math.max(min, Number(v) || 0)),
    isFinite,
    Math,
  };
  vm.runInNewContext(chunk + '\nglobalThis.__api = { normalizeLyricDisplayMode, normalizeLyricTranslationMode, lyricCustomLineCountValue, lyricDisplayLineCountForMode, lyricDisplayOffsetsForMode, lyricTranslationModeActive, lyricTranslationGapValue, lyricTranslationScaleValue, lyricTranslationOpacityValue, lyricTranslationVisualGapValue, lyricContextLineAlphaForDelta };', ctx);
  return ctx.__api;
}

test('显示模式归一：非法值回落 single（上游语义）', () => {
  const api = loadValueFns();
  assert.equal(api.normalizeLyricDisplayMode('cinema'), 'cinema');
  assert.equal(api.normalizeLyricDisplayMode('xxx'), 'single');
  assert.equal(api.normalizeLyricDisplayMode(''), 'single');
  assert.equal(api.normalizeLyricTranslationMode('on'), 'on');
  assert.equal(api.normalizeLyricTranslationMode('off'), 'off');
  // 旧档位迁移为开启，不再各自成一档，避免与多行歌词叠字冲突。
  assert.equal(api.normalizeLyricTranslationMode('current'), 'on');
  assert.equal(api.normalizeLyricTranslationMode('dual'), 'on');
  assert.equal(api.normalizeLyricTranslationMode('multi'), 'on');
  assert.equal(api.normalizeLyricTranslationMode('xxx'), 'off');
});

test('行数与偏移：single 1 / dual [0,1] 当前行在上 / triple 居中 / cinema 5 行 / custom 用滑条值', () => {
  const api = loadValueFns();
  assert.equal(api.lyricDisplayLineCountForMode('single'), 1);
  assert.deepEqual(Array.from(api.lyricDisplayOffsetsForMode('single')), [0]);
  assert.deepEqual(Array.from(api.lyricDisplayOffsetsForMode('dual')), [0, 1]);
  assert.deepEqual(Array.from(api.lyricDisplayOffsetsForMode('triple')), [-1, 0, 1]);
  assert.deepEqual(Array.from(api.lyricDisplayOffsetsForMode('cinema')), [-2, -1, 0, 1, 2]);
  assert.equal(api.lyricDisplayLineCountForMode('custom'), 10);
});

test('译文三参数 clamp 与视觉间距公式（默认值时 visualGap≈1.21）', () => {
  const api = loadValueFns();
  assert.equal(api.lyricTranslationGapValue(), 0.92);
  assert.equal(api.lyricTranslationScaleValue(), 0.65);
  assert.equal(api.lyricTranslationOpacityValue(), 0.86);
  const gap = api.lyricTranslationVisualGapValue();
  assert.ok(gap > 1.20 && gap < 1.22, 'visualGap default ≈1.21, got ' + gap);
  const api2 = loadValueFns({ lyricTranslationGap: 9, lyricTranslationScale: 0.2, lyricTranslationOpacity: 5 });
  assert.equal(api2.lyricTranslationGapValue(), 2.20);
  assert.equal(api2.lyricTranslationScaleValue(), 0.46);
  assert.equal(api2.lyricTranslationOpacityValue(), 1);
});

test('context 行透明度：cinema 比其他模式更实（上游 near/far 差异）', () => {
  const api = loadValueFns();
  assert.ok(api.lyricContextLineAlphaForDelta(1, 'cinema') > api.lyricContextLineAlphaForDelta(1, 'triple'));
  assert.ok(api.lyricContextLineAlphaForDelta(2, 'cinema') > api.lyricContextLineAlphaForDelta(2, 'triple'));
  assert.ok(api.lyricContextLineAlphaForDelta(1, 'triple') > api.lyricContextLineAlphaForDelta(2, 'triple'));
});

// ---------- 4. LLM 翻译服务 ----------
test('翻译服务：用户配置代理/调度门控/批处理/缓存齐全', () => {
  assert.doesNotMatch(serverJs, /const LYRIC_TRANSLATE_(?:ENDPOINT|API_KEY|MODEL) =/);
  assert.doesNotMatch(serverJs, /LYRIC_MYMEMORY_ENDPOINT/);
  assert.match(serverJs, /translationSettingsProvider && translationSettingsProvider\(\)/);
  assert.match(serverJs, /requestTranslation\(configuration, messages/);
  assert.match(appJs, /translateFetch\('\/api\/lyric-translate', \{/);
  assert.match(appJs, /mineradioAuthorizedFetch/);
  assert.match(appJs, /var LYRIC_LLM_TRANSLATE_STORE_KEY = 'mineradio-lyric-llm-translation-v1';/);
  assert.match(appJs, /function scheduleLyricLlmTranslation\(force\) \{/);
  assert.match(appJs, /var LYRIC_LLM_TRANSLATE_BATCH = 6/);
  assert.match(appJs, /LYRIC_LLM_TRANSLATE_RETRY_DELAYS = \[2000, 5000\]/);
  assert.doesNotMatch(appJs, /LYRIC_LLM_TRANSLATE_MISS_MS/);
  // 歌词应用后调度
  assert.match(appJs, /scheduleLyricLlmTranslation\(\);[\s\S]{0,60}renderLyrics\(\);/);
});

// ---------- 5. 渲染行池 ----------
test('single stage attaches late translation without touching the original timing mesh', () => {
  function group() {
    return {
      userData: {},
      position: { set() {} },
      children: [],
      add(child) { child.parent = this; this.children.push(child); },
    };
  }
  const line = {
    text: 'Sing\nalong',
    t: 5,
    charCount: 10,
    words: [{ t: 5, d: 1, c0: 0, c1: 4 }, { t: 6, d: 1, c0: 5, c1: 10 }],
  };
  const built = [];
  const disposed = [];
  const scope = {
    THREE: {
      Group: group,
      Mesh: function (_, material) { Object.assign(this, group(), { material }); },
      MeshBasicMaterial: function (opts) { Object.assign(this, opts); },
      PlaneGeometry: function () {},
    },
    fx: { lyricDisplayMode: 'single', lyricTranslationMode: 'on' },
    stageLyrics: { group: group(), currentIdx: 0, current: null, palette: {} },
    lyricsLines: [line],
    lyricRowTranslationRevision: 0,
    normalizeLyricDisplayMode: mode => mode,
    normalizeLyricTranslationMode: mode => mode,
    lyricTranslationModeActive: () => scope.fx.lyricTranslationMode === 'on',
    clampRange: (value, min, max) => Math.max(min, Math.min(max, value)),
    lyricLineHeightFactor: () => 1,
    createLyricsParticles() {},
    buildLyricMesh(text, { rowMode }) {
      const mesh = group();
      mesh.userData.lyric = { rowMode, textWorldH: 0.38, textMat: { uniforms: { uProgress: { value: 0 } } } };
      built.push(text);
      return mesh;
    },
    makeLyricMask: text => ({
      texture: { text }, width: 2048, height: 384, textWidth: text.length * 20, textHeight: 128,
    }),
    makeLyricReadabilityTexture() {},
    lyricThreeColor() {},
    disposeLyricMesh(mesh) {
      if (!mesh) return;
      disposed.push(mesh);
      mesh.parent.children.splice(mesh.parent.children.indexOf(mesh), 1);
    },
    cancelLyricLlmTranslation() {},
    updateLyricTranslationModeControls() {},
    scheduleLyricLlmTranslation() {},
    saveLyricLayout() {},
    setLyricTranslateChip() {},
    showToast() {},
  };
  vm.runInNewContext([
    slice(appJs, 'function updateLyricMeshProgress(', 'function refreshCurrentLyricStyle('),
    slice(appJs, 'var LYRIC_ROW_LOCK_FONT =', 'function updateStageLyricRows('),
    slice(appJs, 'var lyricWordProgressCursor =', 'function findStageLyricIndex('),
    slice(appJs, 'function setLyricTranslationMode(', 'function updateCustomLyricControls('),
  ].join('\n'), scope);

  scope.showStageLine(scope.stageLyricPrimaryText(line));
  assert.deepEqual(built, ['Sing along']);
  const original = scope.stageLyrics.current;
  const progress = original.userData.lyric.textMat.uniforms.uProgress;
  scope.updateLyricMeshProgress(original, scope.getLyricLineProgress(line, null, 5.47));
  assert.equal(progress.value, 0.2);

  line.translation = 'A translated subtitle substantially wider than its source';
  line.translationSource = 'llm';
  scope.bumpStageLyricRows();
  const [subtitle] = original.children;
  assert.equal(subtitle.userData.row.textMat.map.text, line.translation);
  assert.equal(subtitle.userData.row.textMat.uniforms, undefined);
  assert.ok(subtitle.position.y < 0);
  assert.equal(scope.stageLyricPrimaryText(line), 'Sing along');
  assert.equal(scope.stageLyricPrimaryText({ text: 'Sing\nTranslation', translation: 'Translation' }), 'Sing');
  assert.equal(progress.value, 0.2);
  scope.updateLyricMeshProgress(original, scope.getLyricLineProgress(line, null, 6.47));
  assert.equal(progress.value, 0.75);

  scope.setLyricTranslationMode('off');
  assert.equal(original.children.length, 0);
  assert.deepEqual(disposed, [subtitle]);
  scope.setLyricTranslationMode('on');
  assert.equal(original.children.length, 1);
  assert.equal(scope.stageLyrics.current, original);
  assert.deepEqual(built, ['Sing along']);
  assert.equal(progress.value, 0.75);
});

test('渲染层：行池管理/轨道滚动/译文门控/接线齐全', () => {
  assert.match(appJs, /function buildLyricRowMesh\(text, opts\) \{/);
  assert.match(appJs, /function updateStageLyricRows\(activeIdx\) \{/);
  assert.match(appJs, /function tickStageLyricRows\(dt\) \{/);
  assert.match(appJs, /function stageLyricRowsClear\(\) \{/);
  assert.match(appJs, /if \(mode === 'single' \|\| !lines\.length \|\| activeIdx == null \|\| activeIdx < 0\) \{\s*\n\s*if \(stageLyrics\.rows\.length\) stageLyricRowsClear\(\);/);
  assert.match(appJs, /rows: \[\],\n  rowsScroll: 0,\n  rowsSignature: '',/);
  // updateStageLyrics3D 接线
  assert.match(appJs, /stageLyricTickCtx\.skullMouthLyrics = skullMouthLyrics;\s*\n\s*tickStageLyricRows\(dt\);\s*\n\s*tickStageLyricMesh\(stageLyrics\.current, true\);/);
  // clearStageLyrics 清池
  assert.match(appJs, /while \(stageLyrics\.outgoing\.length\) disposeLyricMesh\(stageLyrics\.outgoing\.pop\(\)\);\s*\n\s*stageLyricRowsClear\(\);/);
  // refreshCurrentLyricStyle 失效签名
  assert.match(appJs, /function refreshCurrentLyricStyle\(\) \{\s*\n\s*stageLyrics\.styleVersion \+= 1;\s*\n\s*stageLyrics\.rowsSignature = '';/);
  // 开启翻译时只给当前行配一条译文行，避免与多行歌词逐行叠字
  assert.match(appJs, /want\.push\(\{ kind: 'translation', lineIdx: activeIdx, delta: 0 \}\);/);
  // 译文行 650 字重
  assert.match(appJs, /weight: isTranslation \? 650 : null,/);
  assert.match(appJs, /translationOpacity \* 0\.66/);
  // 池更新签名短路（含 custom 行数）
  assert.match(appJs, /lyricCustomLineCountValue\(\), lines\.length, stageLyrics\.styleVersion/);
  // 目标语言：值函数、逐行客户端判向（含汉字→英文、其余→中文）、方向校验、缓存键带逐行目标语、每行 [→X] 标注、变更 setter
  assert.match(appJs, /function lyricTranslateTargetValue\(\) \{/);
  assert.match(appJs, /function lyricLineTranslateTarget\(sourceText\) \{/);
  assert.match(appJs, /return lyricHasHan\(sourceText\) \? 'English' : 'Simplified Chinese';/);
  assert.match(appJs, /function lyricTranslationLooksValid\(translated, target\) \{/);
  assert.match(appJs, /lyricLlmTranslateCacheKey\(target \+/);
  assert.match(appJs, /'\. \[→' \+ item\.target \+ '\] ' \+ item\.text/);
  assert.match(appJs, /Translate ALL \+ batch\.length|Translate each line into its tagged target language/);
  assert.match(appJs, /function setLyricTranslateTarget\(value\) \{/);
  assert.match(indexHtml, /id="lyric-translate-target"/);
});

// ---------- 5b. 翻译进度角标 ----------
test('翻译进度角标：元素、状态字段、调度/批次/完成/失败接线齐全', () => {
  // 角标元素与文字位
  assert.match(indexHtml, /id="lyric-translate-chip"/);
  assert.match(indexHtml, /id="lyric-translate-text"/);
  // 进度状态字段
  assert.match(appJs, /var lyricLlmTranslateState = \{[^}]*total: 0, done: 0[^}]*\};/);
  // 角标读写函数
  assert.match(appJs, /function setLyricTranslateChip\(text, opts\) \{/);
  // 调度阶段：无待译清空旧进度，完成/失败提示保留自身隐藏窗口。
  const scheduleChunk = slice(appJs, 'function scheduleLyricLlmTranslation(force) {', 'function runLyricLlmTranslation(pending, token) {');
  assert.match(scheduleChunk, /if \(!pending\.length\) \{[^}]*if \(!lyricTranslateChipHideTimer\) setLyricTranslateChip\(null\);\s*return;\s*\}/);
  assert.match(appJs, /setLyricTranslateChip\('翻译歌词 0\/' \+ pending\.length\);/);
  // 每批完成推进进度
  assert.match(appJs, /state\.done \+= 1/);
  assert.match(appJs, /setLyricTranslateChip\('翻译歌词 ' \+ state\.done \+ '\/' \+ pending\.length\);/);
  // 完成态与失败态
  assert.match(appJs, /setLyricTranslateChip\('翻译完成 ' \+ state\.done \+ '\/' \+ pending\.length/);
  assert.match(appJs, /setLyricTranslateChip\('已翻译 ' \+ state\.done \+ '\/' \+ pending\.length/);
  // 关闭翻译时收起角标
  assert.match(appJs, /if \(fx\.lyricTranslationMode !== 'on'\) setLyricTranslateChip\(null\);/);
});

// ---------- 6. 持久化 ----------
test('readSaved/save 双向带六键且模式归一回落正确', () => {
  const readChunk = slice(appJs, 'function readSavedLyricLayout() {', 'function saveLyricLayout() {');
  assert.match(readChunk, /lyricDisplayMode: normalizeLyricDisplayMode\(raw\.lyricDisplayMode \|\| fxDefaults\.lyricDisplayMode\),/);
  assert.match(readChunk, /lyricTranslationMode: normalizeLyricTranslationMode\(raw\.lyricTranslationMode \|\| fxDefaults\.lyricTranslationMode\),/);
  assert.match(readChunk, /lyricCustomLineCount: clampRange\(Math\.round\(isFinite\(Number\(raw\.lyricCustomLineCount\)\) \? Number\(raw\.lyricCustomLineCount\) : fxDefaults\.lyricCustomLineCount\), 1, 10\),/);
  assert.match(readChunk, /lyricTranslationGap: clampRange\(isFinite\(Number\(raw\.lyricTranslationGap\)\) \? Number\(raw\.lyricTranslationGap\) : fxDefaults\.lyricTranslationGap, 0\.28, 2\.20\),/);
  const saveChunk = slice(appJs, 'function saveLyricLayout() {', 'function normalizeHexColor(value, fallback) {');
  for (const key of ['lyricDisplayMode', 'lyricTranslationMode', 'lyricCustomLineCount', 'lyricTranslationGap', 'lyricTranslationScale', 'lyricTranslationOpacity']) {
    assert.ok(new RegExp(`${key}:`).test(saveChunk), `saveLyricLayout missing ${key}`);
  }
  assert.match(appJs, /archiveNumber\(raw, 'lyricTranslationGap', fxDefaults\.lyricTranslationGap, 0\.28, 2\.20\)/);
});

// ---------- 7. UI ----------
test('index.html：行数分段/翻译分段/四滑条与上游一致', () => {
  assert.match(indexHtml, /<div class="fx-seg" id="lyric-display-mode-seg">/);
  for (const [mode, label] of [['single', '单行'], ['dual', '双行'], ['triple', '三行'], ['cinema', '沉浸'], ['custom', '自定']]) {
    assert.match(indexHtml, new RegExp(`data-mode="${mode}"[^>]*>${label}</button>`));
  }
  assert.match(indexHtml, /<div class="fx-seg" id="lyric-translation-mode-seg">/);
  // 翻译只剩开启/关闭两态，不再有当前/双行/多行档位。
  for (const [mode, label] of [['off', '关闭'], ['on', '开启']]) {
    assert.match(indexHtml, new RegExp(`data-translation="${mode}"[^>]*>${label}</button>`));
  }
  assert.doesNotMatch(indexHtml, /data-translation="(current|dual|multi)"/, '旧翻译档位按钮应已移除');
  const rows = {
    'fx-lyriccustomlines': { min: '1', max: '10', step: '1' },
    'fx-lyrictranslationgap': { min: '0.28', max: '2.20', step: '0.01' },
    'fx-lyrictranslationscale': { min: '0.46', max: '1.12', step: '0.01' },
    'fx-lyrictranslationopacity': { min: '0.20', max: '1', step: '0.01' },
  };
  for (const [id, want] of Object.entries(rows)) {
    const m = indexHtml.match(new RegExp(`<input id="${id}"[^>]*>`));
    assert.ok(m, id);
    assert.ok(m[0].includes(`min="${want.min}"`) && m[0].includes(`max="${want.max}"`) && m[0].includes(`step="${want.step}"`), id + ' range');
  }
});

test('绑定/回填/setter 接线齐全', () => {
  assert.match(appJs, /\['fx-lyriccustomlines','lyricCustomLineCount'\],\['fx-lyrictranslationgap','lyricTranslationGap'\],\['fx-lyrictranslationscale','lyricTranslationScale'\],\['fx-lyrictranslationopacity','lyricTranslationOpacity'\],/);
  assert.match(appJs, /if \(pair\[1\] === 'lyricCustomLineCount'\) \{\s*\n\s*fx\.lyricCustomLineCount = lyricCustomLineCountValue\(\);\s*\n\s*fx\.lyricDisplayMode = 'custom';\s*\n\s*updateLyricDisplayModeControls\(\);/);
  assert.match(appJs, /function setLyricDisplayMode\(mode\) \{[\s\S]*?showToast\('歌词行数已切换'\);/);
  assert.match(appJs, /function setLyricTranslationMode\(mode\) \{[\s\S]*?fx\.lyricTranslationMode === 'on' \? '歌词翻译已开启' : '歌词翻译已关闭'/);
  assert.match(appJs, /setRange\('fx-lyrictranslationgap', fx\.lyricTranslationGap == null \? fxDefaults\.lyricTranslationGap : fx\.lyricTranslationGap\);/);
  assert.match(appJs, /updateLyricDisplayModeControls\(\);\s*\n\s*updateLyricTranslationModeControls\(\);/);
});
