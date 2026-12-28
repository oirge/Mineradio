'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'desktop-lyrics.html'), 'utf8');

function readFunction(name) {
  const start = html.indexOf(`    function ${name}(`);
  assert.ok(start >= 0, `missing ${name}`);
  const end = html.indexOf('\n    }', start);
  assert.ok(end > start, `unterminated ${name}`);
  return html.slice(start, end + '\n    }'.length);
}

function createTranslationFixture(text) {
  const properties = [];
  const target = {
    hidden: true,
    children: [],
    classList: { names: new Set(), add(name) { this.names.add(name); }, remove(name) { this.names.delete(name); } },
    set textContent(value) { this._text = value; this.children.length = 0; },
    get textContent() { return this.children.length ? this.children.map(child => child.textContent).join('') : (this._text || ''); },
    appendChild(child) {
      this.children.push(...(child && child.isFragment ? child.children : [child]));
    },
  };
  const document = {
    createDocumentFragment() { return { isFragment: true, children: [], appendChild(child) { this.children.push(child); } }; },
    createTextNode(value) { return { textContent: String(value) }; },
    createElement() {
      const element = {
        className: '',
        textContent: '',
        style: { setProperty(name, value) { properties.push([name, value]); } },
      };
      return element;
    },
  };
  const context = {
    lyricTranslation: target,
    document,
    translationWordSegmenter: null,
    translationGraphemeSegmenter: null,
    Intl,
  };
  vm.createContext(context);
  vm.runInContext([
    readFunction('lyricTextUnits'),
    readFunction('lyricTranslationParts'),
    readFunction('setLyricTranslationContent'),
  ].join('\n'), context);
  return { target, properties, setText: value => vm.runInContext(`setLyricTranslationContent(${JSON.stringify(value)})`, context) };
}

test('译文按词切成可以独立着色的词块，并保留原文字与空格', () => {
  const fixture = createTranslationFixture();
  fixture.setText('Happy birthday to you');
  assert.equal(fixture.target.classList.names.has('tr-words'), true);
  const words = fixture.target.children.filter(child => child.className === 'lyric-word');
  assert.deepEqual(Array.from(words, word => word.textContent), ['Happy', 'birthday', 'to', 'you']);
  assert.equal(fixture.target.textContent, 'Happy birthday to you');
  assert.equal(fixture.target.children.some(child => child.textContent === ' '), true);
  assert.equal(fixture.properties[0][0], '--tr-start');
  assert.equal(fixture.properties[0][1], '0.000');
  assert.equal(fixture.properties.length, words.length * 2);
  assert.equal(fixture.properties[2][0], '--tr-start');
  assert.ok(Number(fixture.properties[2][1]) > 0);
});

test('中文译文按词分段后同样生成逐块进度变量，并在清空后退出逐词模式', () => {
  const fixture = createTranslationFixture();
  fixture.setText('你好世界');
  assert.equal(fixture.target.classList.names.has('tr-words'), true);
  const words = fixture.target.children.filter(child => child.className === 'lyric-word');
  assert.equal(words.length > 0, true);
  assert.equal(fixture.target.children.map(child => child.textContent).join(''), '你好世界');
  fixture.setText('');
  assert.equal(fixture.target.textContent, '');
  assert.equal(fixture.target.classList.names.has('tr-words'), false);
});

test('桌面歌词样式把译文逐词填充绑定到宿主进度，而不是整块译文同时扫光', () => {
  assert.match(html, /--lyric-progress-num:0;/);
  assert.match(html, /setRootVar\('--lyric-progress-num', progressNumber\)/);
  assert.match(html, /\.lyric-translation \.lyric-word\{[\s\S]*?--tr-fill:clamp\(0%,calc\(\(var\(--lyric-progress-num\) - var\(--tr-start,0\)\) \* var\(--tr-inv,0\) \* 1%\),100%\)/);
  assert.match(html, /body\.highlight \.lyric-translation \.lyric-word,body\.flowing \.lyric-translation \.lyric-word\{[\s\S]*?var\(--tr-fill\)/);
  assert.match(html, /setLyricTranslationContent\(translation\)/);
});
