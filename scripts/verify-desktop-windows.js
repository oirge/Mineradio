'use strict';

// The real player opens native windows. Only run on an isolated Windows CI desktop.
if (process.platform !== 'win32' || process.env.GITHUB_ACTIONS !== 'true' || process.env.RUNNER_ENVIRONMENT !== 'github-hosted') {
  throw new Error('Desktop window acceptance requires a GitHub-hosted Windows runner.');
}
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');
const { app, BrowserWindow } = require('electron');

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'mineradio-desktop-ci-'));
app.setPath('appData', root);
process.env.MINERADIO_INSTANCE_ID = 'desktop-ci';
process.env.MINERADIO_NO_DESKTOP_SHORTCUT = '1';
app.commandLine.appendSwitch('use-angle', 'swiftshader');
app.commandLine.appendSwitch('enable-unsafe-swiftshader');

function fail(error) {
  console.error(error);
  app.exit(1);
}
process.on('uncaughtException', fail);
process.on('unhandledRejection', fail);
setTimeout(() => fail(new Error('Desktop window acceptance timed out')), 120000).unref();

async function until(label, check) {
  const deadline = Date.now() + 30000;
  do {
    const result = await check();
    if (result) return result;
    await delay(100);
  } while (Date.now() < deadline);
  throw new Error('Timed out waiting for ' + label);
}

function visibleWindow(url) {
  return BrowserWindow.getAllWindows().find(win => win.isVisible() && !win.webContents.isLoadingMainFrame()
    && url.test(win.webContents.getURL()));
}

// Electron treats minimized windows as invisible. Check the native Win32 styles
// to distinguish a minimized main window from one hidden with BrowserWindow.hide().
function nativeStyles(windows) {
  const handles = windows.map(win => win.getNativeWindowHandle().readBigUInt64LE().toString());
  const script = `
    $ErrorActionPreference = 'Stop'
    Add-Type -Name WindowState -Namespace Mineradio -MemberDefinition @'
      [System.Runtime.InteropServices.DllImport("user32.dll")]
      public static extern bool IsWindowVisible(System.IntPtr hwnd);
      [System.Runtime.InteropServices.DllImport("user32.dll")]
      public static extern bool IsIconic(System.IntPtr hwnd);
      [System.Runtime.InteropServices.DllImport("user32.dll")]
      public static extern int GetWindowLongW(System.IntPtr hwnd, int index);
'@
    foreach ($value in @(${handles.join(',')})) {
      $h = [IntPtr]([long]$value)
      [pscustomobject]@{
        visible = [Mineradio.WindowState]::IsWindowVisible($h)
        iconic = [Mineradio.WindowState]::IsIconic($h)
        tool = [bool]([Mineradio.WindowState]::GetWindowLongW($h, -20) -band 0x80)
      } | ConvertTo-Json -Compress
    }`;
  return execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script],
    { encoding: 'utf8', windowsHide: true, timeout: 20000 }).trim().split(/\r?\n/).map(line => JSON.parse(line));
}

async function verify() {
  require('../desktop/main.js');
  assert.equal(app.getPath('userData'), path.join(root, 'Mineradio-desktop-ci'));
  await app.whenReady();
  const main = await until('main player', () => visibleWindow(/^http:\/\/127\.0\.0\.1:\d+\/$/));
  assert.equal(main.getTitle(), 'Mineradio 二创');
  const run = source => main.webContents.executeJavaScript(source);
  const taskbar = [];
  const original = main.setSkipTaskbar.bind(main);
  main.setSkipTaskbar = skip => { original(skip); taskbar.push(skip); };
  await run('desktopWindow.setCloseToTray(true)');
  await run('desktopWindow.setMiniPlayerEnabled(false)');
  await run('desktopWindow.minimize()');
  await until('normal minimize', () => main.isMinimized());
  main.restore();
  await until('normal restore', () => main.isVisible() && !main.isMinimized());
  assert.deepEqual(taskbar, []);

  await run('desktopWindow.setMiniPlayerEnabled(true)');
  await run('fx.desktopLyrics = true; fx.desktopLyricsStable = true; fx.desktopLyricsOpacity = .63; applyDesktopLyricsState(true)');
  const lyrics = await until('desktop lyrics', () => visibleWindow(/\/desktop-lyrics\.html$/));
  const opacity = () => lyrics.webContents.executeJavaScript('document.body.style.opacity');
  await until('initial lyric opacity', async () => await opacity() === '0.63');
  assert.equal(lyrics.getOpacity(), 1);
  await run('fx.desktopLyricsOpacity = .81; pushDesktopLyricsState(true)');
  await until('paused lyric opacity update', async () => await opacity() === '0.81');
  assert.equal(lyrics.getOpacity(), 1);
  console.log('Single opacity application verified in the native lyric window.');

  await run('desktopWindow.close()');
  const mini = await until('mini player in tray mode', () => visibleWindow(/\/mini-player(?:-compact)?\.html$/));
  assert.deepEqual(taskbar, [true]);
  const styles = nativeStyles([main, lyrics, mini]);
  console.log('Main, lyrics and mini player window styles', styles);
  assert.deepEqual(styles, [
    { visible: true, iconic: true, tool: false },
    { visible: true, iconic: false, tool: true },
    { visible: true, iconic: false, tool: true },
  ]);
  main.restore();
  await until('system restore', () => main.isVisible() && !main.isMinimized() && (mini.isDestroyed() || !mini.isVisible()));
  assert.deepEqual(taskbar, [true, false]);
  await run('desktopWindow.setMiniPlayerEnabled(false)');
  await run('desktopWindow.close()');
  await until('tray without mini player', () => main.isMinimized());
  app.emit('second-instance');
  await until('player activation', () => main.isVisible() && !main.isMinimized());
  assert.deepEqual(taskbar, [true, false, true, false]);
  assert.ok(lyrics.isVisible());
  console.log('Normal minimize, close to tray, system restore and player activation passed.', process.versions.electron);
  await run('desktopWindow.setDesktopLyricsEnabled(false)');
  app.quit();
}

verify().catch(fail);
