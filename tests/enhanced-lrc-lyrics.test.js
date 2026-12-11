'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const MineradioLyricTranslationResult = require('../public/lyric-translation-result');

/**
 * 截取生产歌词解析器的真实实现。
 * @returns {string} 可在隔离上下文执行的解析源码。
 */
function readLyricParserSource() {
  const source = fs.readFileSync(path.join(__dirname, '..', 'public', 'app.js'), 'utf8');
  const start = source.indexOf('function lyricTagTimeToSeconds(');
  const end = source.indexOf('function parseYrcText(', start);
  assert.ok(start >= 0 && end > start, '未找到 LRC 歌词解析实现');
  return source.slice(start, end);
}

/**
 * 创建只包含歌词解析依赖的测试上下文。
 * @returns {{parseLyricText:(text:string)=>Array<object>,lyricLinesHaveWordTiming:(lines:Array<object>)=>boolean}} 生产解析入口。
 */
function createLyricParser() {
  /** @returns {boolean} 测试歌词均不是无歌词占位。 */
  function isNoLyricText(text) { return !String(text || '').trim(); }

  const context = { Array, Math, Number, Object, String, isFinite, isNoLyricText, MineradioLyricTranslationResult };
  vm.runInNewContext(
    readLyricParserSource()
      + '\nthis.parseLyricText = parseLyricText;'
      + '\nthis.lyricLinesHaveWordTiming = lyricLinesHaveWordTiming;',
    context,
  );
  return context;
}

/** @returns {void} 验证 Enhanced LRC 被转换成正文和现有逐字结构。 */
function testEnhancedLrcWordTiming() {
  const parser = createLyricParser();
  const lines = parser.parseLyricText(
    '[00:01.00]<00:01.00>我<00:01.00>爱<00:01.20>你<00:01.50>\n'
      + '[00:02.00]<00:02.00>Hello <00:02.40>world<00:03.00>',
  );

  assert.equal(lines.length, 2);
  assert.equal(lines[0].text, '我爱你');
  assert.equal(lines[0].source, 'lrc-word');
  assert.equal(lines[0].charCount, 3);
  assert.equal(lines[0].words.length, 2);
  assert.deepEqual(Array.from(lines[0].words, word => word.text), ['我爱', '你']);
  assert.deepEqual(Array.from(lines[0].words, word => word.c0), [0, 2]);
  assert.deepEqual(Array.from(lines[0].words, word => word.c1), [2, 3]);
  assert.deepEqual(Array.from(lines[0].words, word => Math.round(word.t * 1000)), [1000, 1200]);
  assert.deepEqual(Array.from(lines[0].words, word => Math.round(word.d * 1000)), [200, 300]);
  assert.equal(lines[1].text, 'Hello world');
  assert.equal(lines[1].words[0].text, 'Hello ');
  assert.equal(lines[1].words[1].text, 'world');
  assert.equal(parser.lyricLinesHaveWordTiming(lines), true);
  assert.ok(lines.every(line => !/[<>]/.test(line.text)), '尖括号时间标签不得进入显示正文');
}

/** @returns {void} 验证普通 LRC 行保持原样，双语行保留独立的译文。 */
function testPlainAndBilingualLrcCompatibility() {
  const parser = createLyricParser();
  const plain = parser.parseLyricText('[00:01.00]普通歌词\n[00:02.00]下一行');
  assert.equal(plain.length, 2);
  assert.equal(plain[0].text, '普通歌词');
  assert.equal(plain[0].source, 'lrc');
  assert.equal(plain[0].words, undefined);

  const bilingual = parser.parseLyricText('[00:01.00]中文\n[00:01.00]English');
  assert.equal(bilingual.length, 1);
  assert.equal(bilingual[0].text, '中文');
  assert.equal(bilingual[0].translation, 'English');
  assert.equal(bilingual[0].charCount, 2);
  assert.equal(bilingual[0].source, 'lrc-bilingual');
  assert.equal(bilingual[0].words, undefined);

  const repeatedTime = parser.parseLyricText('[00:01.00][00:03.00]<00:01.00>同<00:01.20>步<00:01.40>');
  assert.equal(repeatedTime.length, 2);
  assert.equal(repeatedTime[1].t, 3);
  assert.equal(repeatedTime[1].words[0].t, 3);
  assert.equal(repeatedTime[1].words[1].t, 3.2);
}

test('Enhanced LRC 转换为干净正文和逐字时间轴', testEnhancedLrcWordTiming);
test('普通 LRC 保留时间戳并将双语歌词拆成原文和译文', testPlainAndBilingualLrcCompatibility);

test('同时间戳的斜线占位不占用原文或译文的位置', () => {
  const parser = createLyricParser();
  const original = '[00:01.00]<00:01.00>你/<00:01.35>我\n[00:04.00]下一行';
  const expected = parser.parseLyricText(original);
  const lines = parser.parseLyricText('[00:01.00]<00:01.00>/<00:01.10>/\n' + original
    + '\n[00:01.00]／ ／\n[00:01.00]You / me\n[00:04.00]//');

  assert.equal(lines.length, 2);
  const { translation, ...first } = lines[0];
  assert.equal(translation, 'You / me');
  assert.deepEqual(first, { ...expected[0] });
  assert.deepEqual(lines[1], expected[1]);
});

test('same-time translation does not alter the original Enhanced LRC timeline', () => {
  const parser = createLyricParser();
  const original = '[00:01.00][00:03.00]<00:01.00>Light <00:01.32>up<00:01.80>';
  const expected = parser.parseLyricText(original);
  const translated = parser.parseLyricText(original
    + '\n[00:01.00]A much longer translation of the first line'
    + '\n[00:03.00]<00:03.00>Translation <00:03.15>with timing of its own');

  assert.deepEqual(Array.from(translated, ({ translation, ...line }) => line), Array.from(expected, line => ({ ...line })));
  assert.equal(translated[0].translation, 'A much longer translation of the first line');
  assert.equal(translated[1].translation, 'Translation with timing of its own');
  assert.ok(parser.lyricLinesHaveWordTiming(translated));
});

test('timing on the translation alone is not applied to a plain original', () => {
  const line = createLyricParser().parseLyricText('[00:01.00]Original line\n[00:01.00]<00:01.00>Timed <00:01.30>translation')[0];
  assert.equal(line.text, 'Original line');
  assert.equal(line.translation, 'Timed translation');
  assert.equal(line.words, undefined);
});
