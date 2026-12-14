'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'desktop', 'main.js'), 'utf8');

function slice(first, next) {
  const start = source.indexOf(first);
  const end = source.indexOf(next, start + 1);
  assert.ok(start >= 0 && end > start, first);
  return source.slice(start, end);
}

function harness(options = {}) {
  const calls = [];
  const win = Object.assign(new EventEmitter(), {
    visible: true, minimized: false,
    isDestroyed: () => false,
    isMinimized() { return this.minimized; },
    isMinimizable() { return options.minimizable !== false; },
    isVisible() { return this.visible && !this.minimized; },
    minimize() {
      calls.push('minimize');
      if (options.rejectMinimize) return;
      this.minimized = true;
      this.emit('minimize');
    },
    setSkipTaskbar(skip) {
      calls.push(skip ? 'remove button' : 'add button');
      if (options.failSkip === skip) throw new Error('taskbar unavailable');
    },
    restore() {
      calls.push('restore');
      this.minimized = false;
      this.emit('restore');
    },
    show() { calls.push('show'); this.visible = true; this.emit('show'); },
    hide() { calls.push('hide'); this.visible = false; this.emit('hide'); },
    focus() { calls.push('focus'); },
  });
  const context = {
    mainWindow: win, mainWindowIntentionalHide: false, mainWindowTaskbarSkipped: false,
    miniPlayerEnabled: true, miniPlayerActive: false, appQuitting: false,
    closeToTrayEnabled: true, tray: {}, process: { platform: options.platform || 'win32' },
    windowFullscreenActive: false,
    setMainWindowFullscreenResizeGuard() {},
    startMainWindowFullscreenVisibilityGuard() { calls.push('start guard'); },
    clearMainWindowFullscreenVisibilityGuard() { calls.push('stop guard'); },
    showMiniPlayerWindow() { calls.push('show mini'); },
    hideMiniPlayerWindow() { calls.push('hide mini'); },
    console: { warn() { calls.push('warning'); } },
    resetMainWindowMoveState() {}, sendWindowState() {},
  };
  vm.runInNewContext([
    slice('function minimizeMainWindowToTray(', 'function readDesktopShellSettings('),
    slice("mainWindow.on('minimize'", "mainWindow.on('blur'"),
    slice("mainWindow.on('enter-full-screen'", "mainWindow.on('leave-full-screen'"),
    slice("mainWindow.on('close',", "mainWindow.on('closed',"),
    slice('function runMainProcessHotkeyAction(', 'function sendGlobalHotkeyAction('),
  ].join('\n'), context);
  function close() {
    let prevented = false;
    win.emit('close', { preventDefault() { prevented = true; } });
    return prevented;
  }
  return { context, win, calls, close };
}

test('Windows 原生主窗口在加载页面后仍使用二创版显示名', () => {
  const creation = slice('mainWindow = new BrowserWindow(', 'installMainWindowNavigationGuard(mainWindow)');
  assert.match(creation, /title: process\.platform === 'win32' \? APP_DISPLAY_NAME : APP_NAME/);
  assert.match(creation, /mainWindow\.on\('page-title-updated', event => event\.preventDefault\(\)\)/);
  assert.doesNotMatch(creation, /skipTaskbar: true|type: 'toolbar'/);
});

test('Windows 收进托盘保留最小化主窗口，恢复时只补回一次任务栏按钮', () => {
  const { context: c, win, calls, close } = harness();
  assert.equal(close(), true);
  assert.deepEqual(calls, ['stop guard', 'minimize', 'show mini', 'remove button']);
  assert.equal(c.mainWindowIntentionalHide, true);
  assert.equal(c.miniPlayerActive, true);
  assert.equal(win.isVisible(), false);
  assert.equal(win.isMinimized(), true);
  assert.equal(close(), true);
  assert.equal(calls.includes('hide'), false);
  assert.equal(calls.filter(s => s === 'remove button').length, 1);
  assert.equal(c.runMainProcessHotkeyAction('toggleMainWindow'), true);
  assert.equal(calls.filter(s => s === 'add button').length, 1);
  assert.ok(calls.indexOf('add button') < calls.indexOf('restore'));
  assert.equal(calls.at(-1), 'focus');
  assert.equal(c.mainWindowIntentionalHide, false);
  assert.equal(c.miniPlayerActive, false);
  assert.equal(win.isVisible(), true);
});

test('普通最小化保留任务栏按钮，系统还原托盘窗口也可恢复按钮', () => {
  const { context: c, win, calls, close } = harness();
  c.runMainProcessHotkeyAction('toggleMainWindow');
  win.restore();
  assert.deepEqual(calls, ['minimize', 'show mini', 'restore', 'hide mini']);
  close();
  win.restore();
  assert.equal(calls.filter(s => s === 'add button').length, 1);
  assert.equal(c.mainWindowTaskbarSkipped, false);
  assert.equal(c.mainWindowIntentionalHide, false);
  assert.equal(c.miniPlayerActive, false);
});

test('系统直接显示、聚焦或还原到原生全屏时，缺少 restore 事件也会退出托盘状态', () => {
  for (const event of ['show', 'focus', 'enter-full-screen']) {
    const { context: c, win, calls, close } = harness();
    close();
    win.minimized = false;
    win.emit(event);
    assert.equal(c.mainWindowTaskbarSkipped, false, event);
    assert.equal(c.mainWindowIntentionalHide, false, event);
    assert.equal(c.miniPlayerActive, false, event);
    assert.ok(calls.includes('hide mini'), event);
    win.emit('restore');
    assert.equal(calls.filter(s => s === 'add button').length, 1, event);
    assert.equal(calls.includes('focus'), false, event);
  }
});

test('普通全屏不干预托盘，窗口仍最小化或不可见时迟到的事件也不会提前恢复', () => {
  const { context: c, win, calls, close } = harness();
  win.emit('enter-full-screen');
  assert.deepEqual(calls, ['start guard']);
  close();
  for (const minimized of [true, false]) {
    win.minimized = minimized;
    win.visible = minimized;
    for (const event of ['show', 'focus', 'enter-full-screen', 'restore']) win.emit(event);
    assert.equal(c.mainWindowTaskbarSkipped, true);
    assert.equal(c.mainWindowIntentionalHide, true);
    assert.equal(c.miniPlayerActive, true);
  }
  assert.equal(calls.includes('add button'), false);
  assert.equal(calls.includes('hide mini'), false);
  assert.equal(calls.filter(s => s === 'start guard').length, 1);
});

test('禁用迷你播放器时收进托盘不会新建辅助窗口', () => {
  const { context: c, calls, close } = harness();
  c.miniPlayerEnabled = false;
  close();
  assert.equal(calls.includes('show mini'), false);
  assert.equal(c.miniPlayerActive, false);
  assert.equal(c.mainWindowTaskbarSkipped, true);
});

test('非 Windows、不可最小化和任务栏失败沿用隐藏与重显路径', () => {
  for (const options of [{ platform: 'linux' }, { minimizable: false }, { rejectMinimize: true }, { failSkip: true }]) {
    const { context: c, win, calls, close } = harness(options);
    assert.equal(close(), true);
    assert.ok(calls.includes('hide'));
    assert.equal(win.isVisible(), false);
    assert.equal(calls.at(-1), 'show mini');
    assert.equal(c.mainWindowTaskbarSkipped, false);
    assert.equal(c.focusMainWindow(), true);
    assert.equal(calls.includes('add button'), false);
    assert.equal(win.isVisible(), true);
    assert.equal(calls.at(-1), 'focus');
  }
});

test('任务栏暂时无法恢复按钮也不能阻止主窗口重新显示', () => {
  const { context: c, win, calls, close } = harness({ failSkip: false });
  close();
  assert.equal(c.focusMainWindow(), true);
  assert.equal(win.isVisible(), true);
  assert.ok(calls.includes('warning'));
  assert.equal(calls.at(-1), 'focus');
});

test('退出、关闭到托盘已禁用、无托盘时不拦截关闭', () => {
  for (const state of [{ appQuitting: true }, { closeToTrayEnabled: false }, { tray: null }]) {
    const { context, calls, close } = harness();
    Object.assign(context, state);
    assert.equal(close(), false);
    assert.deepEqual(calls, ['hide mini']);
    assert.equal(context.mainWindowIntentionalHide, false);
  }
});
