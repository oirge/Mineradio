'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'public', 'desktop-lyrics.html'), 'utf8');
const main = fs.readFileSync(path.join(__dirname, '..', 'desktop', 'main.js'), 'utf8');
const script = html.split('<script>')[1].split("window.addEventListener('pointermove'")[0];

// Exercise the real layout and drawing functions without starting Electron or a render loop.
function overlay(width = 420) {
  const glyphs = [];
  const draws = [];
  const tints = [];
  const vars = {};
  const noop = () => {};
  function element() {
    const classes = new Set();
    const brush = {
      save: noop, restore: noop, translate: noop, scale: noop,
      measureText: text => ({ width: text.length * 20 }),
      strokeText: noop,
      fillText(text, x, y) { glyphs.push([text, x, y]); },
      drawImage(...args) { draws.push(args); },
      fillRect() { tints.push([this.globalCompositeOperation, this.fillStyle]); },
    };
    return {
      style: {}, offsetWidth: width, offsetHeight: 58,
      getContext: () => brush, setAttribute: noop,
      classList: {
        add: name => classes.add(name), remove: name => classes.delete(name),
        toggle: (name, on) => on ? classes.add(name) : classes.delete(name),
        contains: name => classes.has(name),
      },
    };
  }
  const context = {
    document: {
      getElementById: element, createElement: element, hidden: true, body: element(),
      documentElement: { style: { setProperty(name, value) { vars[name] = value; } } },
    },
    window: {}, performance: { now: () => 1000 }, innerWidth: 1382, innerHeight: 410,
  };
  vm.runInNewContext(script, context);
  context.sendHotBounds = context.positionInteractionHint = noop;
  context.applyState({ enabled: true, stable: true, text: '高山流水', opacity: .63 });
  return { context, vars, glyphs, draws, tints };
}

test('桌面歌词透明度只在合成后设置一次，IPC 仍包含透明度变化', () => {
  const { context: c } = overlay();
  assert.equal(c.document.body.style.opacity, '0.63');
  c.applyState({ opacity: .1 });
  assert.equal(c.document.body.style.opacity, '0.28');
  c.applyState({ opacity: 1.5 });
  assert.equal(c.document.body.style.opacity, '1');
  assert.doesNotMatch(main, /desktopLyricsWindow\.setOpacity|setDesktopLyricsOpacity/);
  assert.match(main, /roundedStateValue\(payload\.opacity, 100\)/);
  assert.doesNotMatch(script.slice(script.indexOf('function drawAura(')), /state\.opacity/);
});

test('固定歌词在强拍和切换模式时立即归位，换行只做淡入', () => {
  const { context: c } = overlay();
  Object.assign(c.live, { beat: 1.3, solar: 1.4, bass: 1 });
  c.state.stable = false;
  c.applyStageMotion(1);
  assert.ok(c.live.scale > 1 && c.live.lift > 0);
  c.state.stable = true;
  c.applyStageMotion(2);
  assert.equal(c.live.scale, 1);
  assert.equal(c.live.lift, 0);
  assert.equal(c.stage.style.transform, 'none');
  assert.doesNotMatch(html.split('@keyframes lyr-in-stable')[1].split('</style>')[0], /transform|filter/);
  assert.doesNotMatch(html, /filter:blur\(|stage\.style\.filter|-webkit-text-stroke/);
});

test('深浅配色只改变外缘，保留原色和逐字高亮', () => {
  const { context: c, vars } = overlay();
  c.applyState({ colors: { primary: '#181a20', highlight: '#ffffef' }, highlightFollow: true });
  assert.equal(vars['--lyric-primary'], 'rgb(24,26,32)');
  assert.equal(vars['--lyric-highlight'], 'rgb(255,255,239)');
  assert.equal(vars['--lyric-edge'], '248,250,255');
  assert.equal(vars['--lyric-feather-color'], '4,6,12');
  c.applyState({ highlightFollow: false, playing: true, lyricGlowStrength: 0 });
  assert.equal(vars['--lyric-feather-color'], vars['--lyric-edge']);
  assert.equal(c.document.body.classList.contains('flowing'), false);
  assert.equal(c.document.body.classList.contains('highlight'), false);
});

test('双行光效只栅格化一次，强拍换色和迟到的译文复用同一张遮罩', () => {
  const { context: c, glyphs, draws, tints } = overlay();
  c.applyState({ text: '高山\n流水', lineHeight: 1.2, align: 'right' });
  const rect = { left: 80, top: 50, width: 420, height: 140 };
  const motion = { glowDrive: 1.7, glowStrength: .85 };
  c.drawGlowText(rect, motion);
  assert.equal(glyphs.length, 2 * c.GLOW_TEXT_LAYERS.length);
  assert.deepEqual(glyphs.slice(0, 2), [['高山', 420, -34.8], ['流水', 420, 34.8]]);
  c.applyState({ showTranslation: true, translation: 'Mountains and rivers' });
  Object.assign(c.live, { beat: 1.35, solar: 1.45 });
  for (let i = 0; i < 100; i++) c.drawGlowText(rect, motion);
  assert.equal(glyphs.length, 2 * c.GLOW_TEXT_LAYERS.length);
  assert.equal(draws.length, 101);
  assert.equal(draws[0][0], draws[100][0]);
  assert.deepEqual(tints, [['source-in', c.state.displayColors.glow], ['source-in', c.state.displayColors.highlight]]);
  assert.ok(c.live.glow <= .42 && Number(c.canvas.style.opacity) <= .48);
  c.applyState({ fontWeight: 600 });
  c.drawGlowText(rect, motion);
  assert.notEqual(draws[0][0], draws.at(-1)[0]);
});

test('光效强度归零立即清掉光晕和残留粒子，小字光效更弱', () => {
  const { context: c, draws } = overlay();
  const normalAlpha = Number(c.canvas.style.opacity);
  c.applyState({ size: .2, lyricGlowParticles: true, lyricGlowStrength: 0 });
  assert.ok(Number(c.canvas.style.opacity) < normalAlpha);
  Object.assign(c.live, { glow: .3, spark: .4 });
  const motion = c.updateMotion(1, null);
  c.drawGlowText({}, motion);
  c.drawParticles({}, motion, 1);
  c.drawAura({}, motion);
  c.drawHighlightBloom({}, .5);
  assert.equal(c.live.glow, 0);
  assert.equal(c.live.spark, 0);
  assert.equal(draws.length, 0);
});

test('长句按原文实际宽度从头滚到尾，译文独立排版且光晕缓存有上限', () => {
  const { context: c, vars, draws } = overlay(8000);
  const { lyricScroller, lyricViewport, scrollState } = c;
  const clearWidth = parseFloat(lyricViewport.style.width) - 2 * parseFloat(vars['--lyric-edge-width']);
  assert.equal(scrollState.needed, true);
  assert.equal(lyricScroller.classList.contains('scrolling'), true);
  assert.equal(scrollState.limit, 8000 * c.fitScaleX - clearWidth);
  assert.equal(scrollState.offset, 0);
  c.updateLyricScroll(1800, .45);
  const offset = scrollState.offset;
  assert.ok(offset < 0 && offset > -scrollState.limit);
  c.applyState({ showTranslation: true, translation: 'A late subtitle', progress: .45 });
  assert.equal(scrollState.offset, offset);
  assert.ok(Number(vars['--lyric-subtitle-line-height']) >= 1.16);
  c.updateLyricScroll(4000, 1);
  assert.equal(scrollState.offset, -scrollState.limit);
  c.drawGlowText({ left: 0, top: 0, width: 5760, height: 72 }, { glowDrive: 1, glowStrength: .5 });
  assert.ok(draws[0][0].width <= 3072);
  lyricScroller.offsetWidth = 180;
  c.applyState({ text: '下一句' });
  assert.equal(scrollState.needed, false);
  assert.equal(scrollState.offset, 0);
  assert.equal(lyricScroller.classList.contains('scrolling'), false);
  assert.equal(c.canvas.style.maskImage, 'none');
});

test('连续同文歌词从头扫亮，句内回拖按目标进度重新定位，不重新播放入场动画', () => {
  const { context: c, vars } = overlay(3200);
  const text = '高山流水'.repeat(20);
  let entries = 0;
  c.replayLineAnimation = () => { entries += 1; };
  const render = (time, progress) => {
    c.applyState({ text, playing: true, playback: { time }, progress, progressSpan: 5 });
    c.updateLyricScroll(1800, c.currentDisplayProgress());
    return c.scrollState.offset;
  };

  const middle = render(12, .4);
  const layout = c.glowTextLayout;
  assert.ok(middle < 0 && middle > -c.scrollState.limit);
  assert.equal(render(14.99, 1), -c.scrollState.limit);
  assert.equal(Math.abs(render(15, 0)), 0);
  assert.equal(c.displayedProgress, 0);
  assert.equal(parseFloat(vars['--lyric-scroll-x']), 0);
  assert.equal(render(19.99, 1), -c.scrollState.limit);
  assert.equal(render(17, .4), middle);
  assert.equal(c.displayedProgress, .4);
  assert.equal(c.glowTextLayout, layout);
  assert.equal(entries, 1);
});

test('按宿主进度过滤轻微回抖和迟到译文，连续小步回拖仍能后退', () => {
  const { context: c } = overlay(3200);
  c.applyState({ text: '原文'.repeat(40), progress: .48, playing: true });
  c.updateLyricScroll(1800, c.currentDisplayProgress());
  const offset = c.scrollState.offset;
  c.displayedProgress = .52; // The overlay can extrapolate ahead of the last host sample.
  c.applyState({ showTranslation: true, translation: 'Late translation', progress: .47 });
  assert.equal(c.displayedProgress, .52);
  assert.equal(c.scrollState.offset, offset);
  c.applyState({ showTranslation: false });
  assert.equal(c.scrollState.offset, offset);
  for (const progress of [.46, .45, .44, .43, .42, .41, .4]) {
    c.applyState({ progress });
    c.updateLyricScroll(2000, c.currentDisplayProgress());
  }
  assert.ok(c.scrollState.offset > offset && c.scrollState.offset < 0);
});
