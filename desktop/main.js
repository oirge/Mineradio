const { app, BrowserWindow, ipcMain, shell, screen, powerMonitor, globalShortcut, dialog, Tray, Menu, protocol, session, desktopCapturer, safeStorage } = require('electron');
const path = require('path');
const fs = require('fs');
const { pathToFileURL } = require('url');
const crypto = require('crypto');
const { createTranslationSettingsStore } = require('./translation-settings');
const { loadDefaultTranslationConfiguration } = require('./default-translation');
const { testTranslationConfiguration } = require('./translation-client');
const API_SESSION_TOKEN = crypto.randomBytes(32).toString('hex');
const { execFile, spawn } = require('child_process');
const { DesktopOverlayStateCache } = require('./desktop-overlay-state-cache');
const { createDesktopLyricsRecovery } = require('./desktop-lyrics-recovery');
const { createVideoExportManager } = require('./video-export');
const { MiniPlayerRecoverySession } = require('./mini-player-recovery-session');
const { MiniPlayerStateCache, miniPlayerThemeSignature } = require('./mini-player-state-cache');
const {
  beginMiniPlayerCoverDrag,
  miniPlayerCoverBounds,
  updateMiniPlayerCoverDrag,
} = require('./mini-player-cover-drag');
const { launchUpdateInstaller } = require('./update-installer-launcher');
const { createDesktopUiLanguage } = require('./ui-language');
const { cleanupProfileSessionStagingInBackground } = require('./startup-maintenance');
const desktopLanguage = createDesktopUiLanguage({
  readValues: () => readDesktopUiState().values,
  onChange: () => refreshTrayMenu(),
});
const desktopUiText = desktopLanguage.text;
const { createWallpaperEngineBridge, registerWallpaperEngineScheme } = require('./wallpaper-engine-bridge');
const {
  resolveInstanceProfile,
  resolveLegacySharedProfile,
  discoverLegacyPathProfiles,
  resolvePreferredServerPort,
  resolveDesktopShortcutName,
} = require('./instance-isolation');
const {
  discoverLocalStorageOrigins,
  isProfileMigrationMarkerCurrent,
  mergePersistentUiValues,
  profileModifiedAt,
  readProfileUiState,
  readSessionLocalStorage,
  stageProfileSessionData,
  writeSessionLocalStorage,
} = require('./profile-state-migration');
const {
  LOCAL_LIBRARY_DB_FILE_NAME,
  buildIndexRecordFromFileRow,
  createLocalLibraryStore,
  isLocalLibraryStoreSupported,
  makeStoreFingerprint,
  normalizeStorePathKey,
} = require('./local-library-store');
const { createLocalLibraryWatcher } = require('./local-library-watcher');
const {
  DEFAULT_GPU_FAILURE_THRESHOLD,
  GPU_RECOVERY_STABLE_MS,
  describeGpuMode,
  finishGpuRecoveryProbe,
  gpuSwitchesForMode,
  noteGpuFailure,
  normalizeGpuMode,
  OPT_IN_GPU_SWITCHES,
  resolveGpuMode,
  shouldDisableHardwareAcceleration,
  shouldCountGpuFailure,
} = require('./gpu-guard');
registerWallpaperEngineScheme(protocol);

const APP_NAME = 'Mineradio';
// APP_NAME / PRIMARY_PROFILE_ID 决定数据目录（%APPDATA%\Mineradio-oirge），改了就等于丢曲库和设置，永远不要动。
// 面向 Windows 的显示身份（开始菜单、托盘、桌面快捷方式）单独放这里，好和原项目 XxHuberrr/Mineradio 区分开。
const APP_DISPLAY_NAME = 'Mineradio 二创';
const BASE_APP_USER_MODEL_ID = 'com.mineradio.desktop';
const PRIMARY_PROFILE_ID = 'oirge';
const APP_DATA_PATH = app.getPath('appData');
const INSTANCE_PROFILE = resolveInstanceProfile({
  instanceId: process.env.MINERADIO_INSTANCE_ID,
  execPath: process.execPath,
  appRoot: __dirname,
  appDataPath: APP_DATA_PATH,
  appName: APP_NAME,
  baseAppUserModelId: BASE_APP_USER_MODEL_ID,
  primaryProfileId: PRIMARY_PROFILE_ID,
  isPackaged: app.isPackaged,
});
const INSTANCE_ID = INSTANCE_PROFILE.instanceId;
const INSTANCE_APP_NAME = INSTANCE_PROFILE.appName;
const APP_USER_MODEL_ID = INSTANCE_PROFILE.appUserModelId;
const LEGACY_SHARED_PROFILE = INSTANCE_PROFILE.primary
  ? resolveLegacySharedProfile({
      appDataPath: APP_DATA_PATH,
      appName: APP_NAME,
    })
  : null;
const LEGACY_PATH_PROFILES = INSTANCE_PROFILE.primary
  ? discoverLegacyPathProfiles({ appDataPath: APP_DATA_PATH, appName: APP_NAME })
  : [];
const DESKTOP_SHORTCUT_NAME = resolveDesktopShortcutName({
  // 安装器建的桌面快捷方式叫「Mineradio 二创」（nsis.shortcutName）；这里必须跟它同名，
  // 否则应用自建的快捷方式会按 exe 名叫 Mineradio-oirge，桌面上留两个图标。
  shortcutName: process.env.MINERADIO_SHORTCUT_NAME || (INSTANCE_PROFILE.primary ? APP_DISPLAY_NAME : ''),
  execPath: process.execPath,
  defaultName: APP_NAME,
});

app.setName(INSTANCE_APP_NAME);
app.setPath('userData', INSTANCE_PROFILE.userDataPath);
const translationSettings = createTranslationSettingsStore({ userDataPath: app.getPath('userData'), safeStorage,
  defaultConfiguration: loadDefaultTranslationConfiguration() });
app.setPath('sessionData', INSTANCE_PROFILE.sessionDataPath);

function resolveRuntimeAppRoots() {
  const sourceRoot = path.join(__dirname, '..');
  const unpacked = process.resourcesPath
    ? path.join(process.resourcesPath, 'app.asar.unpacked')
    : '';
  const asar = process.resourcesPath
    ? path.join(process.resourcesPath, 'app.asar')
    : '';
  const writableRoot = unpacked && fs.existsSync(path.join(unpacked, 'server.js'))
    ? unpacked
    : sourceRoot;
  const resourceRoot = [writableRoot, asar, sourceRoot]
    .find(root => root && fs.existsSync(path.join(root, 'public', 'index.html')))
    || writableRoot;
  return { writableRoot, resourceRoot };
}
const { writableRoot: APP_ROOT, resourceRoot: RESOURCE_ROOT } = resolveRuntimeAppRoots();
const wallpaperEngineNativeTempPath = path.join(app.getPath('userData'), 'native');
fs.mkdirSync(wallpaperEngineNativeTempPath, { recursive: true });
const wallpaperEngineBridge = createWallpaperEngineBridge({
  getMainWindow: () => mainWindow,
  getMainServerPort: () => mainServerPort,
  isVideoExportCaptureAllowed: (...args) => videoExportManager.allowsCapturePermission(...args),
  isAppQuitting: () => appQuitting,
  isWindowFullscreen: () => windowFullscreenActive,
  isHtmlFullscreen: () => htmlFullscreenActive,
  userDataPath: app.getPath('userData'),
  nativeTempPath: wallpaperEngineNativeTempPath,
  desktopCapturer,
  translate: desktopUiText,
});
wallpaperEngineBridge.registerIpc();


let mainWindow = null;
let mainWindowLifecycleStarted = false;
let mainWindowMoveActive = false;
let mainWindowMoveReleaseTimer = null;
let localServer = null;
let mainServerPort = 0;
let desktopLyricsWindow = null;
const desktopLyricsStateCache = new DesktopOverlayStateCache();
let desktopLyricsUserBounds = null;
let desktopLyricsSavedBoundsSignature = '';
let desktopLyricsProgrammaticMove = false;
let desktopLyricsPointerCapture = false;
let desktopLyricsMouseIgnored = null;
let desktopLyricsMouseForwarded = null;
let desktopLyricsLastStateSignature = '';
let desktopLyricsMousePoller = null;
let desktopLyricsMousePollerBuffer = '';
let desktopLyricsHotBounds = null;
let desktopLyricsLastMiddleAt = 0;
let desktopLyricsLastLeftAt = 0;
let desktopLyricsWindowGeometrySignature = '';
let desktopLyricsRecovery = null;
const DESKTOP_LYRICS_SIZE_MIN = 0.20;
const DESKTOP_LYRICS_SIZE_MAX = 1.55;
const DESKTOP_LYRICS_GLOW_MIN = 0;
const DESKTOP_LYRICS_GLOW_MAX = 0.85;
const MAIN_WINDOW_MOVE_RELEASE_DELAY_MS = 160;
const WM_ENTERSIZEMOVE = 0x0231;
const WM_EXITSIZEMOVE = 0x0232;
let wallpaperWindow = null;
const wallpaperStateCache = new DesktopOverlayStateCache();
let miniPlayerWindow = null;
let miniPlayerEnabled = true;
let miniPlayerActive = false;
let miniPlayerMode = 'standard';
let miniPlayerUserMovePending = false;
let miniPlayerCoverDragSession = null;
let miniPlayerCoverDragGeneration = 0;
let miniPlayerDisplayTopologyDirty = false;
let miniPlayerPointerPassthrough = false;
let miniPlayerLastSentState = null;
let miniPlayerRecoveryTimer = null;
let miniPlayerRecreateTimer = null;
// 迷你播放器崩溃/加载失败恢复的退避与上限：反复失败按 200·n²ms 退避，达到上限就停手并回退主窗口，
// 避免把「加载不起来的页面」无限重建成「黑窗 + 满负载」。成功加载后计数清零（见 did-finish-load）。
const MINI_PLAYER_CRASH_RECOVERY_LIMIT = 3;
let miniPlayerCrashFailureCount = 0;
// 主窗口开始收缩动画时预热的迷你窗口。最小化真正落地前它只是隐藏的已加载窗口，
// 主窗口最终没有最小化时必须由 discardMiniPlayerPrewarm() 丢弃，不为不可见窗口常驻内存。
let miniPlayerPrewarmWindow = null;
let miniPlayerPrewarmTimer = null;
const miniPlayerUserBoundsByMode = { standard: null, compact: null };
const miniPlayerSavedBoundsSignatures = { standard: '', compact: '' };
const miniPlayerProgrammaticCloseWindows = new WeakSet();
const miniPlayerRendererReloadWindows = new WeakSet();
const miniPlayerWindowModes = new WeakMap();
const miniPlayerExpandDirections = new WeakMap();
const miniPlayerCoverLayouts = new WeakMap();
const miniPlayerRecoverySession = new MiniPlayerRecoverySession({
  stopRecoveryTimer: stopMiniPlayerRecoveryTimer,
  stopRecreateTimer: stopMiniPlayerRecreateTimer,
  scheduleRecovery: scheduleMiniPlayerRecovery,
});
const miniPlayerStateCache = new MiniPlayerStateCache(miniPlayerEnabled);
let htmlFullscreenActive = false;
let windowFullscreenActive = false;
let windowFullscreenDisplayId = null;
let mainWindowFullscreenVisibilityTimer = null;
let mainWindowIntentionalHide = false;
let mainWindowTaskbarSkipped = false;
let mainWindowStateTimer = null;
let tray = null;
let closeToTrayEnabled = true;
let appQuitting = false;
const registeredGlobalHotkeys = new Map();
const authorizedLocalMusicRoots = new Set();

const WINDOWED_ASPECT = 16 / 9;
const WINDOWED_SCALE = 3 / 4;
const WINDOWED_MARGIN = 32;
const MIN_WINDOWED_WIDTH = 960;
const MIN_WINDOWED_HEIGHT = 540;
const MINI_PLAYER_WIDTH = 360;
const MINI_PLAYER_HEIGHT = 84;
const MINI_PLAYER_COVER_SIZE = 54;
const COMPACT_MINI_PLAYER_WIDTH = 268;
const COMPACT_MINI_PLAYER_HEIGHT = 58;
const MINI_PLAYER_MARGIN = 14;
const MINI_PLAYER_RECOVERY_INTERVAL = 5000;
// 预热窗口最长等待主窗口最小化的时间。收缩动画只有 260ms 左右，
// 2600ms 足够覆盖慢机器上的最小化落地，超时仍未进入迷你模式就丢弃预热窗口。
const MINI_PLAYER_PREWARM_TTL = 2600;
const APP_ICON_ICO = path.join(RESOURCE_ROOT, 'build', 'icon.ico');
const LOCAL_FILE_TOKEN = crypto.randomBytes(16).toString('hex');
const DESKTOP_SHELL_SETTINGS_FILE = 'desktop-shell-settings.json';
const DESKTOP_UI_STATE_FILE = 'desktop-ui-state.json';
const PROFILE_STATE_MIGRATION_FILE = 'profile-state-migration-v2.json';
const UI_STATE_ORIGIN_MARKER_FILE = 'ui-state-origin-marker.json';
const PROFILE_STATE_MIGRATION_STAGING_ROOT = path.join(
  app.getPath('temp'),
  'Mineradio-profile-migration-staging',
  INSTANCE_ID,
);
const DESKTOP_UI_STATE_KEYS = new Set([
  'apex-player-volume',
  'mineradio-lyric-layout-v1',
  'mineradio-playback-quality-v1',
  'mineradio-diy-player-mode-v1',
  'mineradio-playlist-panel-pinned-v1',
  'mineradio-user-capsule-auto-hide-v1',
  'mineradio-home-btn-auto-hide-v1',
  'mineradio-lyric-llm-translation-v1',
  'mineradio-fx-fab-auto-hide-v1',
  'mineradio-controls-auto-hide-v1',
  'mineradio-free-camera-v1',
  'mineradio-local-library-folder-v1',
  'mineradio-local-library-folders-v1',
  'mineradio-playback-session-v1',
  'mineradio-song-resume-v1',
  'mineradio-special-liked-playlist-v1',
  'mineradio-local-playlists-v1',
  'mineradio-track-moments-v1',
  'mineradio-local-playback-source-v1',
  'mineradio-user-fx-archives-v1',
  'mineradio-hotkey-settings-v1',
  'mineradio-visual-guide-seen-v2',
  'mineradio-player-interface-v1',
  'mineradio-folia-local-visuals-v1',
  'mineradio-folia-local-lattice-v1',
  'mineradio-folia-local-controls-v1',
  'mineradio-video-export-options-v1',
  'mineradio-upload-tip-seen',
  'mineradio-playback-rate-v1',
  'mineradio-sleep-timer-v1',
  'mineradio-output-device-v1',
  'mineradio-ui-language-v1',
]);

// GPU 守卫。历史上这里无条件拍上全部性能开关，其中 `ignore-gpu-blocklist` 会强行越过
// Chromium 对已知有问题的驱动组合的屏蔽 —— 而主窗口是 `transparent: true` 的无边框窗口，
// 恰好是那些驱动最容易渲染成全黑的形态；GPU 进程反复崩溃再退回软件合成就是肉眼的卡顿。
// 现在按持久化的档位决定加哪些开关，GPU 进程连续异常退出会自动降档并重启一次。
// 用户可以用 `MINERADIO_GPU_MODE=default|compatible|software` 一次性覆盖，不写盘。
const gotSingleInstanceLock = app.requestSingleInstanceLock();
const GPU_GUARD_ENV_MODE = normalizeGpuMode(process.env.MINERADIO_GPU_MODE);
let gpuGuardDecision = resolveGpuMode(readDesktopShellSettings(), {
  envMode: GPU_GUARD_ENV_MODE,
  appVersion: app.getVersion(),
  at: gotSingleInstanceLock ? Date.now() : undefined,
});
if (gotSingleInstanceLock && gpuGuardDecision.startupState) {
  try {
    // 先记录试运行次数、冷却与软件回退。第二实例不能把正在运行的试探误判为启动失败。
    writeDesktopShellSettings(gpuGuardDecision.startupState);
  } catch (e) {
    console.warn('GPU 恢复记录写盘失败，继续使用软件合成：', e.message);
    gpuGuardDecision = { mode: 'software', reason: 'recovery-write-failed', forced: false, resetOnVersionChange: false };
  }
}
let activeGpuMode = gpuGuardDecision.mode;
let gpuGuardRelaunching = false;
let gpuRecoveryStabilityTimer = null;
let gpuRecoveryStabilityStarted = false;
let gpuRecoveryStabilityFailed = false;
console.log(`GPU 档位：${describeGpuMode(activeGpuMode, gpuGuardDecision.reason)}`);
for (const [name, value] of gpuSwitchesForMode(activeGpuMode)) {
  if (value == null) app.commandLine.appendSwitch(name);
  else app.commandLine.appendSwitch(name, value);
}
// 高风险开关对齐上游：默认一个都不下发，只有用户显式用环境变量点开才加。
// 透明无边框窗口配上被强开的独显 / 越过屏蔽名单的驱动组合，正是黑屏与卡顿的来源。
if (activeGpuMode === 'default') {
  for (const [name, value, envName] of OPT_IN_GPU_SWITCHES) {
    if (process.env[envName] !== '1') continue;
    if (value == null) app.commandLine.appendSwitch(name);
    else app.commandLine.appendSwitch(name, value);
  }
}
if (shouldDisableHardwareAcceleration(activeGpuMode)) app.disableHardwareAcceleration();
if (gotSingleInstanceLock && gpuGuardDecision.resetOnVersionChange) {
  // 换过版本只重置失败计数、保留已降到的档位：避免每次更新都退回硬件 GPU → 崩溃 → 兜底重启的
  // 「更新后一直重启」。gpuMode 写 activeGpuMode（= 保留的档位），不再强制回 default。
  try {
    writeDesktopShellSettings({
      gpuMode: activeGpuMode,
      gpuFailureMode: activeGpuMode,
      gpuFailureCount: 0,
      appVersion: app.getVersion(),
    });
  } catch (e) {
    console.warn('GPU 档位重置写盘失败：', e.message);
  }
}

/**
 * 处理一次 GPU 进程异常退出：累计次数，达到阈值就降档写盘并立刻重启一次。
 * 只有重启才能真正换掉 Chromium 的 GPU 开关 —— 这些开关必须在 app ready 之前就位，
 * 运行中改不了，所以降档之后不重启等于什么都没做。
 * @param {string} reason GPU 进程退出原因，写进记录用于排查。
 * @param {number} [exitCode] 退出码。
 * @returns {void}
 */
function handleGpuProcessGone(reason, exitCode) {
  if (!gotSingleInstanceLock || appQuitting || gpuGuardRelaunching || !shouldCountGpuFailure(reason)) return;
  if (gpuGuardDecision.forced) {
    // 用户用环境变量显式点了档位，就不要自作主张改他的选择，只留一行日志。
    console.warn(`GPU 进程异常退出（${reason || 'unknown'}），当前档位由 MINERADIO_GPU_MODE 指定，不自动降档。`);
    return;
  }
  if (activeGpuMode === 'software') {
    console.warn(`软件合成进程异常退出（${reason || 'unknown'}）。`);
    return;
  }
  // 即使这次失败写盘不成功，迟到的稳定计时器也不能把它判为硬件恢复成功。
  gpuRecoveryStabilityFailed = true;
  if (gpuRecoveryStabilityTimer) {
    clearTimeout(gpuRecoveryStabilityTimer);
    gpuRecoveryStabilityTimer = null;
  }
  let result = null;
  try {
    result = noteGpuFailure(readDesktopShellSettings(), {
      mode: activeGpuMode,
      appVersion: app.getVersion(),
      threshold: DEFAULT_GPU_FAILURE_THRESHOLD,
      at: Date.now(),
      reason: `${reason || 'unknown'}:${exitCode == null ? '' : exitCode}`,
    });
    writeDesktopShellSettings(result.state);
  } catch (e) {
    console.warn('GPU 失败计数写盘失败：', e.message);
    return;
  }
  if (!result.escalated) {
    console.warn(`GPU 进程异常退出（${reason || 'unknown'}），当前档位 ${activeGpuMode} 累计 ${result.failureCount} 次。`);
    return;
  }
  activeGpuMode = result.mode;
  gpuGuardRelaunching = true;
  console.warn(`GPU 进程连续异常退出，降档到 ${describeGpuMode(result.mode, 'auto')} 并重启。`);
  try {
    app.relaunch();
  } catch (e) {
    console.warn('GPU 降档重启失败：', e.message);
    gpuGuardRelaunching = false;
    return;
  }
  app.quit();
}

app.on('child-process-gone', (_event, details) => {
  if (!details || details.type !== 'GPU') return;
  handleGpuProcessGone(details.reason, details.exitCode);
});

app.on('gpu-info-update', () => {
  if (!gotSingleInstanceLock || !gpuGuardDecision.recoveryProbe || gpuGuardDecision.forced
    || gpuRecoveryStabilityStarted || gpuRecoveryStabilityFailed || appQuitting || gpuGuardRelaunching) return;
  gpuRecoveryStabilityStarted = true;
  // GPU 功能状态在此事件之后才有效；给实际渲染留出稳定时间，只检查一次，不轮询驱动。
  gpuRecoveryStabilityTimer = setTimeout(() => {
    gpuRecoveryStabilityTimer = null;
    if (appQuitting || gpuGuardRelaunching || gpuRecoveryStabilityFailed || activeGpuMode !== 'compatible') return;
    try {
      const status = app.getGPUFeatureStatus();
      const state = finishGpuRecoveryProbe(readDesktopShellSettings(), {
        mode: activeGpuMode,
        at: Date.now(),
        hardwareAccelerated: /^enabled(?:_|$)/.test(String(status.gpu_compositing || '')),
      });
      if (!state) return;
      writeDesktopShellSettings(state);
      if (state.gpuMode === 'compatible') console.log('GPU 兼容硬件试运行稳定，已恢复硬件加速。');
      else console.log('GPU 硬件合成仍不可用，冷却后会在下次启动时重试。');
    } catch (e) {
      console.warn('GPU 恢复确认失败，保留软件回退：', e.message);
    }
  }, GPU_RECOVERY_STABLE_MS);
  if (typeof gpuRecoveryStabilityTimer.unref === 'function') gpuRecoveryStabilityTimer.unref();
});

app.on('will-quit', () => {
  if (!gotSingleInstanceLock || !gpuGuardDecision.recoveryProbe || gpuRecoveryStabilityFailed
    || activeGpuMode !== 'compatible') return;
  try {
    // 正常退出只结束试运行，保留本次探测时间作为冷却起点。
    const saved = readDesktopShellSettings();
    if (saved.gpuMode === 'software' && saved.gpuRecoveryPending === true) {
      writeDesktopShellSettings({ gpuRecoveryPending: false });
    }
  } catch (e) {
    console.warn('GPU 试运行退出记录写盘失败：', e.message);
  }
});

const LOCAL_LIBRARY_EXTS = new Set([
  '.mp3', '.mp2', '.flac', '.m4a', '.m4b', '.wav', '.ogg', '.oga', '.aac', '.opus', '.webm', '.weba', '.aif', '.aiff', '.aifc',
  '.ape', '.dsf',
  '.lrc', '.txt', '.srt', '.vtt', '.ass', '.ssa', '.yrc', '.krc', '.qrc', '.ttml',
  '.jpg', '.jpeg', '.jpe', '.jfif', '.png', '.webp', '.avif', '.gif', '.bmp', '.svg',
]);
// 曲库快照同时包含音频、歌词和封面文件；只有音频才计入 SQLite 的 audio 计数与曲库签名。
const LOCAL_LIBRARY_AUDIO_EXTS = new Set([
  '.mp3', '.mp2', '.flac', '.m4a', '.m4b', '.wav', '.ogg', '.oga', '.aac', '.opus', '.webm', '.weba', '.aif', '.aiff', '.aifc',
  '.ape', '.dsf',
]);
const LOCAL_LIBRARY_MIME = {
  '.mp3': 'audio/mpeg',
  '.mp2': 'audio/mpeg',
  '.flac': 'audio/flac',
  '.m4a': 'audio/mp4',
  '.m4b': 'audio/mp4',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.oga': 'audio/ogg',
  '.aac': 'audio/aac',
  '.opus': 'audio/ogg',
  '.webm': 'audio/webm',
  '.weba': 'audio/webm',
  '.aif': 'audio/x-aiff',
  '.aiff': 'audio/x-aiff',
  '.aifc': 'audio/x-aiff',
  '.ape': 'audio/x-ape',
  '.dsf': 'audio/x-dsf',
  '.lrc': 'text/plain',
  '.txt': 'text/plain',
  '.srt': 'application/x-subrip',
  '.vtt': 'text/vtt',
  '.ass': 'text/x-ssa',
  '.ssa': 'text/x-ssa',
  '.yrc': 'text/plain',
  // KRC / QRC 的明文与加密二进制共用一个后缀，统一按二进制送，解码放在渲染层。
  '.krc': 'application/octet-stream',
  '.qrc': 'application/octet-stream',
  '.ttml': 'application/ttml+xml',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.jpe': 'image/jpeg',
  '.jfif': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.bmp': 'image/bmp',
  '.svg': 'image/svg+xml',
};
const LOCAL_LIBRARY_SCAN_STAT_CONCURRENCY = 24;
const LOCAL_LIBRARY_SCAN_VISIT_LIMIT = 60000;
// 音乐库维护「失效文件」一次最多问 2000 条路径，渲染进程自己按 400 一批切，这里只兜住上限。
const LOCAL_LIBRARY_PROBE_MAX = 2000;
const LOCAL_LIBRARY_PROBE_CONCURRENCY = 8;
const LOCAL_LIBRARY_INCREMENTAL_MAX_AGE_MS = 12 * 60 * 60 * 1000;
const LOCAL_LIBRARY_NAME_COMPARE = new Intl.Collator('zh-Hans-CN', { numeric: true, sensitivity: 'base' }).compare;

function compareLocalLibraryEntries(a, b) {
  return LOCAL_LIBRARY_NAME_COMPARE(a.name, b.name);
}

function localLibraryScanStatConcurrency(count) {
  count = Math.max(0, Number(count) || 0);
  if (count >= 24000) return 8;
  if (count >= 12000) return 10;
  if (count >= 5000) return 12;
  if (count >= 1200) return 16;
  return LOCAL_LIBRARY_SCAN_STAT_CONCURRENCY;
}

function yieldLocalLibraryScanTurn() {
  return new Promise((resolve) => setImmediate(resolve));
}

function normalizeLocalMusicRoot(folderPath) {
  const resolved = path.resolve(String(folderPath || ''));
  const stat = fs.statSync(resolved);
  if (!stat.isDirectory()) throw new Error('LOCAL_LIBRARY_NOT_DIRECTORY');
  return resolved;
}

function rememberLocalMusicRoot(folderPath) {
  const root = normalizeLocalMusicRoot(folderPath);
  authorizedLocalMusicRoots.add(root);
  return root;
}

function resolveAuthorizedLocalFile(filePath) {
  const target = path.resolve(String(filePath || ''));
  for (const root of authorizedLocalMusicRoots) {
    if (target === root || target.startsWith(root + path.sep)) return target;
  }
  throw new Error('LOCAL_FILE_NOT_AUTHORIZED');
}

function localLibraryRelativePath(root, relPath) {
  return path.join(path.basename(root), relPath).replace(/\\/g, '/');
}

function isPathInsideLocalLibraryRoot(root, absPath) {
  const rel = path.relative(root, absPath);
  return rel === '' || (!!rel && !rel.startsWith('..') && !path.isAbsolute(rel));
}

function normalizeLocalLibraryRelPath(relPath) {
  return String(relPath || '').replace(/\\/g, '/').replace(/^\/+/, '').replace(/\/+/g, '/');
}

function localLibraryRelPathFromRecord(root, record) {
  if (!record) return '';
  const fullPath = record.fullPath || record.filePath || record.path || record.localFilePathAbsolute || '';
  if (fullPath) {
    const abs = path.resolve(String(fullPath));
    if (isPathInsideLocalLibraryRoot(root, abs)) return normalizeLocalLibraryRelPath(path.relative(root, abs));
  }
  let rel = record.relativePath || record.webkitRelativePath || record.name || '';
  rel = normalizeLocalLibraryRelPath(rel);
  const rootBase = normalizeLocalLibraryRelPath(path.basename(root));
  if (rootBase && (rel === rootBase || rel.startsWith(rootBase + '/'))) rel = rel.slice(rootBase.length).replace(/^\/+/, '');
  if (!rel || rel.split('/').includes('..')) return '';
  return rel;
}

function localLibraryDirRelPath(relPath) {
  const dir = normalizeLocalLibraryRelPath(path.dirname(String(relPath || '')));
  return dir === '.' ? '' : dir;
}

function localFileProxyUrl(filePath) {
  if (!mainServerPort) return pathToFileURL(filePath).href;
  return `http://127.0.0.1:${mainServerPort}/api/local-file?token=${encodeURIComponent(LOCAL_FILE_TOKEN)}&path=${encodeURIComponent(filePath)}`;
}

function makeLocalLibraryFileRecord(root, item, stat) {
  const webkitRelativePath = localLibraryRelativePath(root, item.rel);
  return {
    ...(item.source || {}),
    fullPath: item.abs,
    filePath: item.abs,
    url: localFileProxyUrl(item.abs),
    name: item.entry.name,
    relativePath: webkitRelativePath,
    webkitRelativePath,
    size: stat.size,
    lastModified: Math.round(stat.mtimeMs),
    type: LOCAL_LIBRARY_MIME[item.ext] || '',
  };
}

function rehydrateLocalLibraryFileRecord(root, record, relPath) {
  const rel = normalizeLocalLibraryRelPath(relPath || localLibraryRelPathFromRecord(root, record));
  if (!rel) return null;
  const abs = path.resolve(root, rel);
  if (!isPathInsideLocalLibraryRoot(root, abs)) return null;
  const ext = path.extname(record && record.name || abs).toLowerCase();
  if (!LOCAL_LIBRARY_EXTS.has(ext)) return null;
  const webkitRelativePath = localLibraryRelativePath(root, rel);
  return {
    ...(record || {}),
    fullPath: abs,
    filePath: abs,
    url: localFileProxyUrl(abs),
    name: (record && record.name) || path.basename(abs),
    relativePath: webkitRelativePath,
    webkitRelativePath,
    size: Number(record && record.size) || 0,
    lastModified: Number(record && record.lastModified) || 0,
    type: (record && record.type) || LOCAL_LIBRARY_MIME[ext] || '',
  };
}

function makeLocalLibraryDirectoryRecord(root, relPath, stat) {
  const rel = normalizeLocalLibraryRelPath(relPath);
  return {
    fullPath: path.join(root, rel),
    relativePath: rel,
    lastModified: Math.round(stat.mtimeMs),
  };
}

/**
 * 并发执行本地库文件 stat。大曲库逐个 await 会把文件夹导入时间拉长，这里限制并发避免压满磁盘队列。
 * @param {string} root 已授权的本地曲库根目录。
 * @param {Array<{abs:string, rel:string, entry:{name:string}, ext:string, index:number, source?:object}>} items 待读取元数据的文件。
 * @returns {Promise<Array<object>>} 可直接返回给渲染层的文件描述。
 */
async function statLocalLibraryFiles(root, items) {
  const files = [];
  let cursor = 0;
  let processed = 0;
  let found = 0;
  /**
   * 消费共享游标读取文件元数据；共享游标只在当前事件循环同步递增，不会改变最终排序。
   * @returns {Promise<void>} 当前 worker 完成时 resolve。
   */
  async function worker() {
    while (cursor < items.length) {
      const item = items[cursor++];
      processed += 1;
      if (processed % 160 === 0) await yieldLocalLibraryScanTurn();
      let stat = null;
      try {
        stat = await fs.promises.stat(item.abs);
      } catch (_e) {
        continue;
      }
      if (!stat.isFile()) continue;
      files[item.index] = makeLocalLibraryFileRecord(root, item, stat);
      found += 1;
    }
  }
  const workerCount = Math.min(localLibraryScanStatConcurrency(items.length), Math.max(1, items.length));
  const workers = new Array(workerCount);
  for (let i = 0; i < workerCount; i += 1) workers[i] = worker();
  await Promise.all(workers);
  const compact = new Array(found);
  let write = 0;
  for (let i = 0; i < files.length; i += 1) {
    if (files[i]) compact[write++] = files[i];
  }
  return compact;
}

async function collectLocalLibraryFolderEntries(root) {
  const files = [];
  const directories = [];
  const stack = [''];
  let visited = 0;
  let scannedDirs = 0;
  while (stack.length) {
    const relDir = stack.pop();
    const absDir = path.join(root, relDir);
    scannedDirs += 1;
    if (scannedDirs % 32 === 0) await yieldLocalLibraryScanTurn();
    let dirStat = null;
    try {
      dirStat = await fs.promises.stat(absDir);
    } catch (_e) {
      continue;
    }
    if (!dirStat.isDirectory()) continue;
    directories.push(makeLocalLibraryDirectoryRecord(root, relDir, dirStat));
    let entries = [];
    try {
      entries = await fs.promises.readdir(absDir, { withFileTypes: true });
    } catch (_e) {
      continue;
    }
    entries.sort(compareLocalLibraryEntries);
    for (const entry of entries) {
      visited += 1;
      if (visited % 360 === 0) await yieldLocalLibraryScanTurn();
      if (visited > LOCAL_LIBRARY_SCAN_VISIT_LIMIT) break;
      const rel = path.join(relDir, entry.name);
      const abs = path.join(root, rel);
      if (entry.isDirectory()) {
        stack.push(rel);
        continue;
      }
      if (!entry.isFile()) continue;
      const ext = path.extname(entry.name).toLowerCase();
      if (!LOCAL_LIBRARY_EXTS.has(ext)) continue;
      files.push({ abs, rel, entry, ext, index: files.length });
    }
    if (visited > LOCAL_LIBRARY_SCAN_VISIT_LIMIT) break;
  }
  return { files, directories, truncated: visited > LOCAL_LIBRARY_SCAN_VISIT_LIMIT };
}

function normalizeLocalLibraryPreviousSnapshot(snapshot) {
  const source = Array.isArray(snapshot) ? { files: snapshot } : (snapshot || {});
  const files = Array.isArray(source.files) ? source.files : [];
  const directories = Array.isArray(source.directories) ? source.directories : [];
  return { files, directories, truncated: !!source.truncated, savedAt: Number(source.savedAt) || 0 };
}

function createPreviousLocalLibraryLookups(root, snapshot) {
  const previous = normalizeLocalLibraryPreviousSnapshot(snapshot);
  const filesByRel = new Map();
  const dirsByRel = new Map();
  for (const file of previous.files) {
    const rel = localLibraryRelPathFromRecord(root, file);
    if (rel && !filesByRel.has(rel)) filesByRel.set(rel, file);
  }
  for (const dir of previous.directories) {
    let rel = normalizeLocalLibraryRelPath(dir && dir.relativePath || '');
    const fullPath = dir && (dir.fullPath || dir.path);
    if (fullPath) {
      const abs = path.resolve(String(fullPath));
      if (isPathInsideLocalLibraryRoot(root, abs)) rel = normalizeLocalLibraryRelPath(path.relative(root, abs));
    }
    dirsByRel.set(rel, dir);
  }
  return { previous, filesByRel, dirsByRel };
}

async function scanLocalMusicFolderFull(folderPath) {
  const root = rememberLocalMusicRoot(folderPath);
  const listed = await collectLocalLibraryFolderEntries(root);
  return {
    ok: true,
    folderPath: root,
    files: await statLocalLibraryFiles(root, listed.files),
    directories: listed.directories,
    truncated: listed.truncated,
    scanMode: 'full',
  };
}

async function scanLocalMusicFolderIncremental(folderPath, previousSnapshot, options) {
  const root = rememberLocalMusicRoot(folderPath);
  const { previous, filesByRel, dirsByRel } = createPreviousLocalLibraryLookups(root, previousSnapshot);
  if (!previous.files.length || !previous.directories.length || previous.truncated) return scanLocalMusicFolderFull(root);
  if (previous.savedAt && Date.now() - previous.savedAt > LOCAL_LIBRARY_INCREMENTAL_MAX_AGE_MS) return scanLocalMusicFolderFull(root);

  const listed = await collectLocalLibraryFolderEntries(root);
  // 本次遍历若已达访问上限，listed.files/listed.directories 与磁盘现状不一致；此时增量合并会把缺失项误判为删除。
  // 与 previous.truncated 分支同源处理：改用全量语义返回已遍历结果，避免残缺增量覆盖当前会话与持久快照。
  if (listed.truncated) {
    return {
      ok: true,
      folderPath: root,
      files: await statLocalLibraryFiles(root, listed.files),
      directories: listed.directories,
      truncated: true,
      scanMode: 'full',
    };
  }
  const changedDirs = new Set();
  const explicitlyChanged = new Set();
  const changedPaths = options && Array.isArray(options.changedPaths) ? options.changedPaths : [];
  for (const changedPath of changedPaths) {
    const rel = normalizeLocalLibraryRelPath(changedPath);
    if (rel) explicitlyChanged.add(rel);
  }
  for (const dir of listed.directories) {
    const rel = normalizeLocalLibraryRelPath(dir.relativePath);
    const prev = dirsByRel.get(rel);
    if (!prev || Number(prev.lastModified) !== Number(dir.lastModified)) changedDirs.add(rel);
  }

  const pending = [];
  const reusedByRel = new Map();
  for (const item of listed.files) {
    const rel = normalizeLocalLibraryRelPath(item.rel);
    const previousFile = filesByRel.get(rel);
    if (!previousFile || explicitlyChanged.has(rel) || changedDirs.has(localLibraryDirRelPath(rel))) {
      pending.push({ ...item, index: pending.length, source: previousFile || {} });
      continue;
    }
    const reused = rehydrateLocalLibraryFileRecord(root, previousFile, rel);
    if (reused) reusedByRel.set(rel, reused);
    else pending.push({ ...item, index: pending.length, source: previousFile || {} });
  }

  const fresh = await statLocalLibraryFiles(root, pending);
  const freshByRel = new Map();
  for (const file of fresh) {
    const rel = localLibraryRelPathFromRecord(root, file);
    if (rel) freshByRel.set(rel, file);
  }

  const files = [];
  for (const item of listed.files) {
    const rel = normalizeLocalLibraryRelPath(item.rel);
    const file = freshByRel.get(rel) || reusedByRel.get(rel);
    if (file) files.push(file);
  }

  return {
    ok: true,
    folderPath: root,
    files,
    directories: listed.directories,
    truncated: listed.truncated,
    scanMode: 'incremental',
    reused: reusedByRel.size,
    refreshed: fresh.length,
  };
}

const localLibraryScanQueues = new Map();

async function scanLocalMusicFolder(folderPath, options) {
  const root = path.resolve(String(folderPath || ''));
  const key = path.sep === '\\' ? root.toLowerCase() : root;
  const previous = localLibraryScanQueues.get(key);
  // Keep traversal and persistence in request order for the same root.
  const scan = previous
    ? previous.catch(() => {}).then(() => scanLocalMusicFolderNow(root, options))
    : scanLocalMusicFolderNow(root, options);
  localLibraryScanQueues.set(key, scan);
  try {
    return await scan;
  } finally {
    if (localLibraryScanQueues.get(key) === scan) localLibraryScanQueues.delete(key);
  }
}

async function scanLocalMusicFolderNow(folderPath, options) {
  const snapshot = options && options.previousSnapshot;
  let result = null;
  if (options && options.forceFull) {
    result = await scanLocalMusicFolderFull(folderPath);
  } else if (snapshot && Array.isArray(snapshot.files) && Array.isArray(snapshot.directories)) {
    result = await scanLocalMusicFolderIncremental(folderPath, snapshot, options);
  } else {
    // 渲染层没带快照时先问数据库：有历史行就能走增量扫描，只 stat 变化过的目录。
    const stored = (!options || options.useStoredSnapshot !== false) ? loadLocalLibraryStoreRoot(folderPath, { index: false }) : null;
    if (stored && stored.ok && stored.files.length && stored.directories.length) {
      result = await scanLocalMusicFolderIncremental(folderPath, {
        files: stored.files,
        directories: stored.directories,
        truncated: stored.truncated,
        savedAt: stored.savedAt,
      }, options);
      if (result && result.ok) result.storedSnapshot = true;
    } else {
      result = await scanLocalMusicFolderFull(folderPath);
    }
  }
  if (result && result.ok) {
    const summary = await syncLocalLibraryStoreFromScan(result.folderPath, result);
    if (summary) result.db = summary;
  }
  return result;
}

/**
 * 逐条确认一批音频文件还在不在磁盘上，供渲染进程的音乐库维护「失效文件」使用。
 * 只回状态码，绝不回文件内容：'ok' 还在、'missing' 没了、'blocked' 不在已授权的音乐目录里。
 * blocked 必须和 missing 分开——授权失败不等于文件被删了，混成一个会误报一整批。
 * @param {Array<string>} paths 待确认的绝对路径。
 * @returns {Promise<object>} { ok, checked, states, truncated }。
 */
async function probeAuthorizedLocalFiles(paths) {
  const list = Array.isArray(paths) ? paths : [];
  const truncated = list.length > LOCAL_LIBRARY_PROBE_MAX;
  const targets = truncated ? list.slice(0, LOCAL_LIBRARY_PROBE_MAX) : list;
  const states = new Array(targets.length).fill('missing');
  let cursor = 0;
  async function worker() {
    for (;;) {
      const index = cursor++;
      if (index >= targets.length) return;
      let resolved = '';
      try {
        resolved = resolveAuthorizedLocalFile(targets[index]);
      } catch (e) {
        states[index] = 'blocked';
        continue;
      }
      try {
        const stat = await fs.promises.stat(resolved);
        states[index] = stat.isFile() ? 'ok' : 'missing';
      } catch (e) {
        states[index] = 'missing';
      }
    }
  }
  const workers = [];
  const width = Math.min(LOCAL_LIBRARY_PROBE_CONCURRENCY, targets.length) || 0;
  for (let i = 0; i < width; i++) workers.push(worker());
  await Promise.all(workers);
  return { ok: true, checked: targets.length, states, truncated };
}

async function refreshLocalMusicFileEntries(folderPath, snapshotOrFiles) {
  const root = rememberLocalMusicRoot(folderPath);
  const snapshot = normalizeLocalLibraryPreviousSnapshot(snapshotOrFiles);
  const list = snapshot.files;
  const files = [];
  for (const file of list) {
    if (!file) continue;
    const record = rehydrateLocalLibraryFileRecord(root, file);
    if (record) files.push(record);
  }
  return {
    ok: true,
    folderPath: root,
    files,
    directories: snapshot.directories,
    snapshot: true,
    restoredFromSnapshot: true,
  };
}

// ---------------------------------------------------------------------------
// 本地曲库 SQLite 存储：文件指纹 + 路径索引常驻磁盘，几万首歌启动时不再重放整包 JSON。
// ---------------------------------------------------------------------------

let localLibraryStoreHandle = null;
let localLibraryStoreUnavailable = false;

/**
 * 惰性获取本地曲库 SQLite 存储。不可用时只标记一次并返回 null，调用方全部走 IndexedDB 旧路径。
 * @returns {object|null} 存储句柄或 null。
 */
function getLocalLibraryStore() {
  if (localLibraryStoreHandle || localLibraryStoreUnavailable) return localLibraryStoreHandle;
  if (!isLocalLibraryStoreSupported()) {
    localLibraryStoreUnavailable = true;
    return null;
  }
  try {
    const handle = createLocalLibraryStore({ filePath: path.join(app.getPath('userData'), LOCAL_LIBRARY_DB_FILE_NAME) });
    const status = handle.getStatus();
    if (!status || !status.ok) {
      localLibraryStoreUnavailable = true;
      return null;
    }
    localLibraryStoreHandle = handle;
  } catch (_e) {
    localLibraryStoreUnavailable = true;
    localLibraryStoreHandle = null;
  }
  return localLibraryStoreHandle;
}

/**
 * 关闭曲库数据库连接，退出前调用，保证 WAL 正常收尾。
 * @returns {void}
 */
function closeLocalLibraryStore() {
  if (!localLibraryStoreHandle) return;
  try {
    localLibraryStoreHandle.close();
  } catch (_e) { /* 关闭失败不影响退出 */ }
  localLibraryStoreHandle = null;
}

/**
 * 把扫描结果里的一条文件记录压成 SQLite 存储需要的最小字段集。
 * 路径解析继续留在主进程，存储层只认归一化后的输入。
 * @param {string} root 曲库根目录。
 * @param {object} record 扫描产出的文件记录。
 * @returns {object|null} 存储条目，非法记录返回 null。
 */
function localLibraryStoreFileEntry(root, record) {
  if (!record) return null;
  const rel = localLibraryRelPathFromRecord(root, record);
  if (!rel) return null;
  const abs = String(record.fullPath || record.filePath || path.resolve(root, rel));
  const size = Number(record.size) || 0;
  const mtime = Number(record.lastModified) || 0;
  const name = String(record.name || path.basename(abs));
  const ext = path.extname(name || abs).toLowerCase();
  return {
    rel: rel,
    name: name,
    ext: ext,
    mime: String(record.type || LOCAL_LIBRARY_MIME[ext] || ''),
    isAudio: LOCAL_LIBRARY_AUDIO_EXTS.has(ext),
    size: size,
    mtime: mtime,
    pathKey: normalizeStorePathKey(abs),
    // 与渲染层 localSongKeyFromFile 完全同构：原始绝对路径 + 大小 + 修改时间。
    songKey: abs + ':' + size + ':' + mtime,
  };
}

/**
 * 把扫描结果同步进 SQLite。失败只记在返回值里，绝不影响本轮扫描结果本身。
 * @param {string} root 曲库根目录。
 * @param {object} scan 扫描结果。
 * @returns {Promise<object|null>} 同步结果摘要。
 */
async function syncLocalLibraryStoreFromScan(root, scan) {
  const store = getLocalLibraryStore();
  if (!store || !scan || !scan.ok) return null;
  const source = Array.isArray(scan.files) ? scan.files : [];
  const files = [];
  for (let i = 0; i < source.length; i += 1) {
    const entry = localLibraryStoreFileEntry(root, source[i]);
    if (entry) files.push(entry);
  }
  const dirSource = Array.isArray(scan.directories) ? scan.directories : [];
  const directories = new Array(dirSource.length);
  for (let i = 0; i < dirSource.length; i += 1) {
    const dir = dirSource[i] || {};
    directories[i] = { rel: normalizeLocalLibraryRelPath(dir.relativePath || ''), mtime: Number(dir.lastModified) || 0 };
  }
  try {
    return await store.syncRoot({
      folderPath: root,
      files: files,
      directories: directories,
      truncated: !!scan.truncated,
      scanMode: String(scan.scanMode || ''),
    });
  } catch (e) {
    return { ok: false, error: e.message || 'LOCAL_LIBRARY_DB_SYNC_FAILED' };
  }
}

/**
 * 由 SQLite 行还原渲染层需要的文件描述。校验与 rehydrateLocalLibraryFileRecord 同源，
 * 但直接按列构造对象，避免大曲库恢复时为每行多做一次浅拷贝。
 * @param {string} root 曲库根目录。
 * @param {object} row 数据库 files 行。
 * @param {boolean} includeFileDetails 是否需要供播放器使用的完整文件描述。
 * @returns {object|null} 文件描述。
 */
function localLibraryStoreFileRecordFromRow(root, row, includeFileDetails) {
  const rel = normalizeLocalLibraryRelPath(row && row.rel_path || '');
  if (!rel) return null;
  const abs = path.resolve(root, rel);
  if (!isPathInsideLocalLibraryRoot(root, abs)) return null;
  const name = String(row.name || path.basename(abs));
  const ext = String(row.ext || path.extname(name) || '').toLowerCase();
  if (!LOCAL_LIBRARY_EXTS.has(ext)) return null;
  const webkitRelativePath = localLibraryRelativePath(root, rel);
  if (!includeFileDetails) return { fullPath: abs, relativePath: webkitRelativePath };
  return {
    fullPath: abs,
    filePath: abs,
    url: localFileProxyUrl(abs),
    name: name,
    relativePath: webkitRelativePath,
    webkitRelativePath: webkitRelativePath,
    size: Number(row.size) || 0,
    lastModified: Number(row.mtime) || 0,
    type: String(row.mime || LOCAL_LIBRARY_MIME[ext] || ''),
  };
}

/**
 * 从 SQLite 一次性取回曲库文件列表、目录列表和索引记录。
 * 旧路径要先读 IndexedDB 快照、跨 IPC 送回主进程再逐条 rehydrate；这里一次查询直接拼好。
 * @param {string} folderPath 曲库根路径。
 * @param {{index?:boolean,snapshot?:boolean}=} options 是否读取索引与文件快照。
 * @returns {object|null} 还原结果，数据库不可用返回 null。
 */
function loadLocalLibraryStoreRoot(folderPath, options) {
  const store = getLocalLibraryStore();
  if (!store) return null;
  let root = '';
  try {
    root = rememberLocalMusicRoot(folderPath);
  } catch (e) {
    return { ok: false, error: e.message || 'LOCAL_LIBRARY_NOT_DIRECTORY' };
  }
  let loaded = null;
  try {
    loaded = store.loadRoot(root, options);
  } catch (e) {
    return { ok: false, error: e.message || 'LOCAL_LIBRARY_DB_LOAD_FAILED' };
  }
  if (!loaded || !loaded.ok) return loaded || null;
  const wantIndex = !options || options.index !== false;
  const wantSnapshot = !options || options.snapshot !== false;
  const rows = loaded.files;
  const files = [];
  const records = wantIndex ? {} : null;
  let indexCount = 0;
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    const record = localLibraryStoreFileRecordFromRow(root, row, wantSnapshot);
    if (!record) continue;
    if (wantSnapshot) files.push(record);
    // index_updated_at 只由渲染层索引回写设置，是「这一行已有解析过的元数据」的唯一判据。
    if (!wantIndex || !Number(row.index_updated_at) || !Number(row.is_audio)) continue;
    const songKey = String(row.song_key || '');
    if (!songKey) continue;
    const indexRecord = buildIndexRecordFromFileRow(row);
    indexRecord.fullPath = record.fullPath;
    indexRecord.path = record.relativePath;
    records[songKey] = indexRecord;
    indexCount += 1;
  }
  const dirRows = loaded.directories;
  const directories = new Array(dirRows.length);
  for (let i = 0; i < dirRows.length; i += 1) {
    const rel = normalizeLocalLibraryRelPath(dirRows[i] && dirRows[i].rel_path || '');
    directories[i] = {
      fullPath: rel ? path.join(root, rel) : root,
      relativePath: rel,
      lastModified: Number(dirRows[i] && dirRows[i].mtime) || 0,
    };
  }
  return {
    ok: true,
    folderPath: root,
    files: files,
    directories: directories,
    index: wantIndex ? { schema: 1, folderPath: root, savedAt: loaded.indexSavedAt, count: indexCount, records: records } : null,
    truncated: !!loaded.truncated,
    scanMode: String(loaded.scanMode || ''),
    scanSignature: String(loaded.scanSignature || ''),
    savedAt: Number(loaded.savedAt) || 0,
    indexSavedAt: Number(loaded.indexSavedAt) || 0,
    fileCount: Number(loaded.fileCount) || 0,
    audioCount: Number(loaded.audioCount) || 0,
  };
}

let localLibraryWatcher = null;
let localLibraryWatchRoots = [];

/**
 * 判断一条监控事件的相对路径是否值得唤醒扫描。只认曲库支持的音频、歌词和封面扩展名，
 * 标签软件写出的 `.tmp` / `.part` 中间文件和系统的 `Thumbs.db` 都会在这里被挡掉。
 * @param {string} relPath fs.watch 给出的相对路径。
 * @returns {boolean} 是否属于曲库关心的文件。
 */
function localLibraryWatchTrackedPath(relPath) {
  const text = String(relPath || '');
  if (!text) return false;
  return LOCAL_LIBRARY_EXTS.has(path.extname(text).toLowerCase());
}

/**
 * 把一次合并后的文件夹变更推给主 renderer。渲染层拿到通知后走既有增量扫描，
 * 主进程这里不自己改曲库状态，避免和渲染层的曲库所有权判定打两套账。
 * @param {object} payload 监控器给出的变更快照。
 * @returns {void}
 */
function broadcastLocalLibraryWatchChange(payload) {
  if (!mainWindow || mainWindow.isDestroyed() || mainWindow.webContents.isDestroyed()) return;
  const detail = payload || {};
  const paths = Array.isArray(detail.paths) ? detail.paths : [];
  mainWindow.webContents.send('mineradio-local-library-watch-changed', {
    folderPath: String(detail.folderPath || ''),
    paths: paths.slice(0, 64),
    changed: paths.length,
    overflow: !!detail.overflow || paths.length > 64,
    reason: String(detail.reason || ''),
  });
}

/**
 * 懒创建曲库监控器。监控本身不该影响播放，任何创建失败都只降级成"没有监控"。
 * @returns {object|null} 监控器实例；不可用时返回 null。
 */
function getLocalLibraryWatcher() {
  if (localLibraryWatcher) return localLibraryWatcher;
  try {
    localLibraryWatcher = createLocalLibraryWatcher({
      isTrackedPath: localLibraryWatchTrackedPath,
      onFlush: broadcastLocalLibraryWatchChange,
    });
  } catch (e) {
    console.warn('[LocalLibraryWatch] create failed', e && e.message);
    localLibraryWatcher = null;
  }
  return localLibraryWatcher;
}

/**
 * 应用渲染层给出的监控列表。每个根都要先过 `rememberLocalMusicRoot` 授权校验，
 * 不存在或不是目录的路径直接落进 rejected，不会挂上监控也不会阻断其余根。
 * @param {Array<string>} folders 期望监控的文件夹列表。
 * @returns {object} 实际生效的监控列表与被拒项。
 */
function applyLocalLibraryWatchRoots(folders) {
  const source = Array.isArray(folders) ? folders : [];
  const authorized = [];
  const rejected = [];
  for (const folder of source) {
    const text = typeof folder === 'string' ? folder.trim() : '';
    if (!text) continue;
    try {
      authorized.push(rememberLocalMusicRoot(text));
    } catch (e) {
      rejected.push({ folderPath: text, error: e && e.message ? String(e.message) : 'LOCAL_LIBRARY_NOT_DIRECTORY' });
    }
  }
  const watcher = getLocalLibraryWatcher();
  if (!watcher) {
    localLibraryWatchRoots = [];
    return { ok: false, error: 'LOCAL_LIBRARY_WATCH_UNAVAILABLE', roots: [], rejected };
  }
  const applied = watcher.setRoots(authorized);
  localLibraryWatchRoots = Array.isArray(applied.roots) ? applied.roots : [];
  const status = watcher.getStatus();
  return {
    ok: true,
    roots: localLibraryWatchRoots,
    added: applied.added || [],
    removed: applied.removed || [],
    rejected,
    watching: status.roots || [],
  };
}

/**
 * 读取监控状态。设置面板与自检都用它确认监控是否真的挂上了。
 * @returns {object} 监控状态快照。
 */
function localLibraryWatchStatusSnapshot() {
  if (!localLibraryWatcher) return { ok: true, active: false, roots: [], watching: [] };
  const status = localLibraryWatcher.getStatus();
  const watching = status.roots || [];
  return {
    ok: true,
    active: watching.some((entry) => entry && entry.active),
    roots: localLibraryWatchRoots.slice(),
    watching,
  };
}

/**
 * 关闭曲库监控。退出前调用，避免 fs 句柄拖住进程退出。
 * @returns {void}
 */
function closeLocalLibraryWatcher() {
  if (!localLibraryWatcher) return;
  try { localLibraryWatcher.close(); } catch (_e) {}
  localLibraryWatcher = null;
  localLibraryWatchRoots = [];
}

/**
 * 分块读取已授权本地文件范围并编码，避免完整范围 Buffer 与 base64 大字符串同时驻留。
 * @param {string} filePath 已授权文件路径。
 * @param {number} start 起始字节偏移。
 * @param {number|null} end 结束字节偏移，不含该位置。
 * @returns {Promise<object>} 文件大小、实际范围和 base64 分块。
 */
async function readAuthorizedLocalFileRange(filePath, start, end) {
  const target = resolveAuthorizedLocalFile(filePath);
  const stat = await fs.promises.stat(target);
  if (!stat.isFile()) throw new Error('LOCAL_FILE_NOT_FOUND');
  const fileSize = stat.size;
  const from = Math.max(0, Math.min(fileSize, Number(start) || 0));
  const requestedEnd = end == null ? fileSize : Number(end);
  const to = Math.max(from, Math.min(fileSize, Number.isFinite(requestedEnd) ? requestedEnd : fileSize));
  const maxBytes = 64 * 1024 * 1024;
  const length = Math.min(maxBytes, to - from);
  if (!length) return { ok: true, size: fileSize, start: from, end: from, byteLength: 0, base64Chunks: [] };
  const handle = await fs.promises.open(target, 'r');
  try {
    const chunkSize = 768 * 1024;
    const buffer = Buffer.allocUnsafe(Math.min(chunkSize, length));
    const base64Chunks = [];
    let bytesReadTotal = 0;
    // 文件读取允许短读；每轮沿实际字节数推进，直到范围结束或底层明确返回 EOF。
    while (bytesReadTotal < length) {
      const requestLength = Math.min(buffer.length, length - bytesReadTotal);
      const result = await handle.read(buffer, 0, requestLength, from + bytesReadTotal);
      const bytesRead = result && result.bytesRead || 0;
      if (!bytesRead) break;
      base64Chunks.push(buffer.subarray(0, bytesRead).toString('base64'));
      bytesReadTotal += bytesRead;
    }
    return {
      ok: true,
      size: fileSize,
      start: from,
      end: from + bytesReadTotal,
      byteLength: bytesReadTotal,
      base64Chunks,
    };
  } finally {
    await handle.close();
  }
}

async function readAuthorizedLocalFileDataUrl(filePath) {
  const target = resolveAuthorizedLocalFile(filePath);
  const ext = path.extname(target).toLowerCase();
  const mime = LOCAL_LIBRARY_MIME[ext] || 'application/octet-stream';
  if (!mime.startsWith('image/')) throw new Error('LOCAL_FILE_NOT_IMAGE');
  const stat = await fs.promises.stat(target);
  if (!stat.isFile() || stat.size > 32 * 1024 * 1024) throw new Error('LOCAL_IMAGE_TOO_LARGE');
  const buffer = await fs.promises.readFile(target);
  return { ok: true, dataUrl: `data:${mime};base64,${buffer.toString('base64')}` };
}

function sendWindowState(win) {
  if (!win || win.isDestroyed()) return;
  win.webContents.send('desktop-window-state', getWindowState(win));
}

/**
 * 全局热键里由主进程直接兜住的窗口级动作。渲染层收不到这些动作，
 * 因为窗口被托盘收起后「显示 / 隐藏」必须由主进程执行。
 * @type {Set<string>}
 */
const MAIN_PROCESS_HOTKEY_ACTIONS = new Set(['toggleMainWindow']);

/**
 * 在主进程侧执行窗口级全局热键动作。
 * 隐藏走 `minimize()` 而不是 `hide()`，以复用既有的「最小化 → 迷你播放器 / 托盘」语义。
 * @param {string} action 动作标识。
 * @returns {boolean} 是否已由主进程消费。
 */
function runMainProcessHotkeyAction(action) {
  if (action !== 'toggleMainWindow') return false;
  if (!mainWindow || mainWindow.isDestroyed()) return true;
  if (mainWindow.isVisible() && !mainWindow.isMinimized()) mainWindow.minimize();
  else focusMainWindow();
  return true;
}

function sendGlobalHotkeyAction(action) {
  if (!action) return;
  if (MAIN_PROCESS_HOTKEY_ACTIONS.has(action)) {
    runMainProcessHotkeyAction(action);
    return;
  }
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.webContents.send('mineradio-global-hotkey', { action });
}

/** Electron `globalShortcut` 认识的修饰键词元。 */
const ACCELERATOR_MODIFIER_TOKENS = new Set([
  'Command', 'Cmd', 'Control', 'Ctrl', 'CommandOrControl', 'CmdOrCtrl',
  'Alt', 'Option', 'AltGr', 'Shift', 'Super', 'Meta',
]);

/** Electron `globalShortcut` 认识的具名按键词元（大小写不敏感比较）。 */
const ACCELERATOR_NAMED_KEY_TOKENS = new Set([
  'plus', 'space', 'tab', 'capslock', 'numlock', 'scrolllock', 'backspace',
  'delete', 'insert', 'return', 'enter', 'up', 'down', 'left', 'right',
  'home', 'end', 'pageup', 'pagedown', 'escape', 'esc', 'printscreen',
  'volumeup', 'volumedown', 'volumemute',
  'medianexttrack', 'mediaprevioustrack', 'mediastop', 'mediaplaypause',
  'numdec', 'numadd', 'numsub', 'nummult', 'numdiv',
]);

/** Electron 接受的单字符按键词元。 */
const ACCELERATOR_LITERAL_KEYS = ')!@#$%^&*(:;+=<,_->.?/~`{]|[}"\'';

/**
 * 判断单个词元是否是 Electron 认得的按键（非修饰键）。
 * @param {string} token 词元。
 * @returns {boolean} 是否合法按键。
 */
function isAcceleratorKeyToken(token) {
  if (!token) return false;
  if (token.length === 1) {
    if (/^[0-9A-Za-z]$/.test(token)) return true;
    return ACCELERATOR_LITERAL_KEYS.includes(token);
  }
  if (/^F([1-9]|1[0-9]|2[0-4])$/i.test(token)) return true;
  if (/^num[0-9]$/i.test(token)) return true;
  return ACCELERATOR_NAMED_KEY_TOKENS.has(token.toLowerCase());
}

/**
 * 校验加速键字符串：必须是「零个或多个修饰键 + 恰好一个末位按键」。
 * 自己先判一次，才能把「组合键不被支持」和「组合键被别的软件占用」区分开——
 * 两者在 `globalShortcut.register()` 里都只表现为返回 false。
 * @param {string} accelerator 加速键字符串。
 * @returns {boolean} 是否是 Electron 能解析的加速键。
 */
function isSupportedAccelerator(accelerator) {
  const parts = String(accelerator || '').split('+');
  if (parts.length < 1 || parts.some((part) => part === '')) return false;
  const key = parts[parts.length - 1];
  if (!isAcceleratorKeyToken(key)) return false;
  return parts.slice(0, -1).every((part) => ACCELERATOR_MODIFIER_TOKENS.has(part));
}

function unregisterMineradioGlobalHotkeys() {
  for (const accelerator of registeredGlobalHotkeys.keys()) {
    try { globalShortcut.unregister(accelerator); } catch (e) {}
  }
  registeredGlobalHotkeys.clear();
}

function configureMineradioGlobalHotkeys(bindings = []) {
  unregisterMineradioGlobalHotkeys();
  const results = [];
  const seen = new Set();
  for (const item of Array.isArray(bindings) ? bindings : []) {
    const action = item && String(item.action || '').trim();
    const accelerator = item && String(item.accelerator || '').trim();
    if (!action || !accelerator || seen.has(accelerator)) continue;
    seen.add(accelerator);
    if (!isSupportedAccelerator(accelerator)) {
      results.push({
        action,
        accelerator,
        ok: false,
        conflict: {
          kind: 'unsupported',
          sourceName: '不支持该组合键',
          sourceIcon: 'warning',
          reason: '这个按键无法注册成系统级全局热键，请换一组',
        },
      });
      continue;
    }
    let registered = false;
    try {
      registered = globalShortcut.register(accelerator, () => sendGlobalHotkeyAction(action));
    } catch (error) {
      registered = false;
    }
    if (registered) {
      registeredGlobalHotkeys.set(accelerator, action);
      results.push({ action, accelerator, ok: true });
    } else {
      results.push({
        action,
        accelerator,
        ok: false,
        conflict: {
          kind: 'occupied',
          sourceName: '系统 / 其他软件',
          sourceIcon: 'warning',
          reason: '该组合键已被占用或被系统保留',
        },
      });
    }
  }
  return { ok: true, results };
}

function scheduleWindowStateSend(win, delay = 80) {
  if (!win || win.isDestroyed()) return;
  if (mainWindowStateTimer) clearTimeout(mainWindowStateTimer);
  mainWindowStateTimer = setTimeout(() => {
    mainWindowStateTimer = null;
    sendWindowState(win);
  }, delay);
}

// ============================================================
//  全局鼠标侧键热键
//  Electron 的 globalShortcut 只收键盘，BrowserWindow 的 app-command 又只在窗口拿到焦点时才来，
//  想让鼠标侧键在别的软件里也能切歌就只剩一条路：挂一个系统级低层鼠标钩子。
//  注意 libuiohook 是「监听器」不是「过滤器」——它拦不住事件本身，
//  所以浏览器里的后退、游戏里的侧键动作照样会发生，这一点必须在界面上说清楚。
// ============================================================
/** uiohook 鼠标按钮号：3 = 中键，4 = 侧键 1（后退），5 = 侧键 2（前进）。左右键永远不给绑。 */
const GLOBAL_MOUSE_HOTKEY_BUTTONS = new Set([3, 4, 5]);
let mouseHookModule = null;
let mouseHookLoadFailed = false;
let mouseHookRunning = false;
let mouseHookHandlerBound = false;
let globalMouseHotkeyMap = new Map();
let localMouseHotkeySignatures = new Set();

/**
 * 懒加载低层钩子原生模块。没绑鼠标热键的用户全程都不会把它拉进进程。
 * @returns {object|null} 模块对象，不可用时返回 null。
 */
function loadMouseHookModule() {
  if (mouseHookModule) return mouseHookModule;
  if (mouseHookLoadFailed) return null;
  try {
    mouseHookModule = require('uiohook-napi');
  } catch (err) {
    mouseHookLoadFailed = true;
    mouseHookModule = null;
    console.warn('[mineradio] 低层鼠标钩子不可用，全局鼠标热键已关闭：', (err && err.message) || err);
  }
  return mouseHookModule;
}

/**
 * 把按钮号与修饰键压成一个可比较的签名。
 * @param {number} button uiohook 按钮号。
 * @param {{ctrl?:boolean,alt?:boolean,shift?:boolean,meta?:boolean}} mods 修饰键状态。
 * @returns {string} 签名字符串。
 */
function mouseHotkeySignature(button, mods) {
  const m = mods || {};
  return (m.ctrl ? 'C' : '') + (m.alt ? 'A' : '') + (m.shift ? 'S' : '') + (m.meta ? 'W' : '') + '#' + (Number(button) || 0);
}

/**
 * 低层钩子送来一次鼠标按下：查表并触发动作。
 * @param {{button:number,ctrlKey:boolean,altKey:boolean,shiftKey:boolean,metaKey:boolean}} event 钩子事件。
 * @returns {void}
 */
function handleGlobalMouseHotkeyEvent(event) {
  if (!event || !GLOBAL_MOUSE_HOTKEY_BUTTONS.has(Number(event.button))) return;
  const signature = mouseHotkeySignature(event.button, {
    ctrl: !!event.ctrlKey,
    alt: !!event.altKey,
    shift: !!event.shiftKey,
    meta: !!event.metaKey,
  });
  const action = globalMouseHotkeyMap.get(signature);
  if (!action) return;
  // 窗口在前台、而且渲染层自己也绑了同一个组合：交给渲染层，别一次按键跑两遍。
  if (localMouseHotkeySignatures.has(signature) && mainWindow && !mainWindow.isDestroyed() && mainWindow.isFocused()) return;
  sendGlobalHotkeyAction(action);
}

/**
 * 停掉低层钩子。没有任何鼠标热键时不该让钩子继续挂在系统上。
 * @returns {void}
 */
function stopGlobalMouseHotkeyHook() {
  if (!mouseHookRunning) return;
  mouseHookRunning = false;
  try {
    if (mouseHookModule && mouseHookModule.uIOhook) mouseHookModule.uIOhook.stop();
  } catch (err) {
    console.warn('[mineradio] 停止低层鼠标钩子失败：', (err && err.message) || err);
  }
}

/**
 * 按需启动低层钩子。
 * @returns {boolean} 钩子是否可用。
 */
function startGlobalMouseHotkeyHook() {
  const mod = loadMouseHookModule();
  if (!mod || !mod.uIOhook) return false;
  if (!mouseHookHandlerBound) {
    try {
      mod.uIOhook.on('mousedown', handleGlobalMouseHotkeyEvent);
      mouseHookHandlerBound = true;
    } catch (err) {
      console.warn('[mineradio] 挂载鼠标钩子监听失败：', (err && err.message) || err);
      return false;
    }
  }
  if (mouseHookRunning) return true;
  try {
    mod.uIOhook.start();
    mouseHookRunning = true;
  } catch (err) {
    console.warn('[mineradio] 启动低层鼠标钩子失败：', (err && err.message) || err);
    return false;
  }
  return true;
}

/**
 * 配置全局鼠标热键。渲染层每次改键都整表重发，这里整表替换。
 * @param {{bindings?:Array<object>,local?:Array<object>}|Array<object>} payload 绑定表。
 *   `bindings` 是全局绑定，`local` 只用来标记「渲染层也绑了同一个组合」以免双触发。
 * @returns {{ok:boolean,available:boolean,results:Array<object>}} 每条绑定的注册结果。
 */
function configureMineradioGlobalMouseHotkeys(payload = {}) {
  const source = Array.isArray(payload) ? { bindings: payload } : (payload || {});
  const bindings = Array.isArray(source.bindings) ? source.bindings : [];
  const local = Array.isArray(source.local) ? source.local : [];
  localMouseHotkeySignatures = new Set();
  for (const item of local) {
    const button = Number(item && item.button);
    if (!GLOBAL_MOUSE_HOTKEY_BUTTONS.has(button)) continue;
    localMouseHotkeySignatures.add(mouseHotkeySignature(button, item));
  }
  const next = new Map();
  const results = [];
  const hookReady = bindings.length ? startGlobalMouseHotkeyHook() : false;
  for (const item of bindings) {
    const action = String((item && item.action) || '');
    const button = Number(item && item.button);
    if (!action) continue;
    if (!GLOBAL_MOUSE_HOTKEY_BUTTONS.has(button)) {
      results.push({
        action,
        ok: false,
        conflict: { kind: 'unsupported', sourceName: '不支持这个鼠标键', sourceIcon: 'warning', reason: '只有中键和两个侧键能绑定，左右键要留给正常点击' },
      });
      continue;
    }
    if (!hookReady) {
      results.push({
        action,
        ok: false,
        conflict: { kind: 'unsupported', sourceName: '系统鼠标钩子不可用', sourceIcon: 'warning', reason: '这台机器装不上低层鼠标钩子，鼠标键只能在 Mineradio 窗口内生效' },
      });
      continue;
    }
    const signature = mouseHotkeySignature(button, item);
    if (next.has(signature)) {
      results.push({
        action,
        ok: false,
        conflict: { kind: 'occupied', sourceName: 'Mineradio 内部重复', sourceIcon: 'warning', reason: '同一个鼠标组合绑到了多个功能' },
      });
      continue;
    }
    next.set(signature, action);
    results.push({ action, ok: true });
  }
  globalMouseHotkeyMap = next;
  if (!next.size) stopGlobalMouseHotkeyHook();
  return { ok: true, available: !mouseHookLoadFailed, results };
}

function rectsOverlapOnY(a, b) {
  if (!a || !b) return false;
  const aTop = Number(a.y) || 0;
  const bTop = Number(b.y) || 0;
  const aBottom = aTop + (Number(a.height) || 0);
  const bBottom = bTop + (Number(b.height) || 0);
  return aBottom > bTop && bBottom > aTop;
}

function getDisplayState(win) {
  const displays = screen.getAllDisplays();
  const primary = screen.getPrimaryDisplay();
  const display = win && !win.isDestroyed()
    ? screen.getDisplayMatching(win.getBounds())
    : primary;
  const bounds = display && display.bounds ? display.bounds : primary.bounds;
  const displayId = display && display.id;
  const primaryId = primary && primary.id;
  const edgeTolerance = 2;
  const hasDisplayOnLeft = displays.some((candidate) => {
    if (!candidate || candidate.id === displayId || !candidate.bounds) return false;
    return rectsOverlapOnY(bounds, candidate.bounds)
      && Math.abs((candidate.bounds.x + candidate.bounds.width) - bounds.x) <= edgeTolerance;
  });
  const hasDisplayOnRight = displays.some((candidate) => {
    if (!candidate || candidate.id === displayId || !candidate.bounds) return false;
    return rectsOverlapOnY(bounds, candidate.bounds)
      && Math.abs((bounds.x + bounds.width) - candidate.bounds.x) <= edgeTolerance;
  });
  return {
    displayId,
    primaryDisplayId: primaryId,
    isPrimaryDisplay: !!(display && primary && display.id === primary.id),
    hasDisplayOnLeft,
    hasDisplayOnRight,
    displayBounds: bounds ? {
      x: bounds.x,
      y: bounds.y,
      width: bounds.width,
      height: bounds.height,
    } : null,
  };
}

function getWindowState(win) {
  if (!win || win.isDestroyed()) return {
    isMaximized: false,
    isNativeFullScreen: false,
    isHtmlFullScreen: false,
    isWindowFullScreen: false,
    isFullScreen: false,
    isMinimized: false,
    isVisible: false,
    isFocused: false,
    isPrimaryDisplay: true,
    hasDisplayOnLeft: false,
    hasDisplayOnRight: false,
    displayBounds: null,
  };
  return {
    isMaximized: win.isMaximized(),
    isNativeFullScreen: win.isFullScreen(),
    isHtmlFullScreen: htmlFullscreenActive,
    isWindowFullScreen: windowFullscreenActive,
    isFullScreen: win.isFullScreen() || htmlFullscreenActive || windowFullscreenActive,
    isMinimized: win.isMinimized(),
    isVisible: win.isVisible(),
    isFocused: win.isFocused(),
    ...getDisplayState(win),
  };
}

function getSenderWindow(event) {
  return BrowserWindow.fromWebContents(event.sender);
}

// 保留 Windows 用于应用分组的普通主窗口。仅移除任务栏按钮，歌词和迷你窗仍是工具窗口。
function minimizeMainWindowToTray(win) {
  if (process.platform === 'win32') {
    try {
      if (!win.isMinimized() && win.isVisible() && win.isMinimizable()) win.minimize();
      if (win.isMinimized()) {
        if (!mainWindowTaskbarSkipped) win.setSkipTaskbar(true);
        mainWindowTaskbarSkipped = true;
        return;
      }
    } catch (error) {
      console.warn('最小化到托盘失败，改为隐藏主窗口', error.message);
    }
  }
  win.hide();
}

function restoreMainWindowTaskbar(win) {
  if (!mainWindowTaskbarSkipped) return;
  try {
    win.setSkipTaskbar(false);
    mainWindowTaskbarSkipped = false;
  } catch (error) {
    // 即使 Explorer 暂时不可用，仍要允许从托盘恢复并聚焦主窗口。
    console.warn('恢复主窗口任务栏按钮失败', error.message);
  }
}

// Windows 从最小化回到原生全屏时可能只发 enter-full-screen，没有 restore。
// 以窗口实际可见为准，避免迟到的事件把仍在托盘的窗口当作已还原。
function syncRestoredMainWindow(win) {
  if (win.isMinimized() || !win.isVisible()) return;
  restoreMainWindowTaskbar(win);
  mainWindowIntentionalHide = false;
  miniPlayerActive = false;
  hideMiniPlayerWindow();
}

function focusMainWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return false;
  miniPlayerActive = false;
  hideMiniPlayerWindow();
  restoreMainWindowTaskbar(mainWindow);
  mainWindowIntentionalHide = false;
  if (mainWindow.isMinimized()) mainWindow.restore();
  if (!mainWindow.isVisible()) mainWindow.show();
  mainWindow.focus();
  sendWindowState(mainWindow);
  return true;
}

/**
 * 读取桌面壳设置文件。托盘关闭策略需要早于前端加载生效，所以放在主进程持久化。
 * @returns {{closeToTray?: boolean, miniPlayer?: boolean, miniPlayerMode?: string, miniPlayerBounds?: {x:number, y:number, expandDirection?:'left'|'right'}, miniPlayerCompactBounds?: {x:number, y:number}}} 已保存的桌面壳设置。
 */
function readDesktopShellSettings() {
  try {
    const file = path.join(app.getPath('userData'), DESKTOP_SHELL_SETTINGS_FILE);
    if (!fs.existsSync(file)) return {};
    return JSON.parse(fs.readFileSync(file, 'utf8')) || {};
  } catch (_e) {
    return {};
  }
}

/**
 * 写入桌面壳设置文件。该文件只保存主进程必须提前知道的窗口行为。
 * @param {{closeToTray?: boolean, miniPlayer?: boolean, miniPlayerMode?: string, miniPlayerBounds?: {x:number, y:number, expandDirection?:'left'|'right'}, miniPlayerCompactBounds?: {x:number, y:number}}} patch 要覆盖的设置字段。
 * @returns {{closeToTray?: boolean, miniPlayer?: boolean, miniPlayerMode?: string, miniPlayerBounds?: {x:number, y:number, expandDirection?:'left'|'right'}, miniPlayerCompactBounds?: {x:number, y:number}}} 写入后的完整设置。
 */
function writeDesktopShellSettings(patch) {
  const file = path.join(app.getPath('userData'), DESKTOP_SHELL_SETTINGS_FILE);
  const next = { ...readDesktopShellSettings(), ...(patch || {}) };
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(next, null, 2), 'utf8');
  return next;
}

function readDesktopShellSettingsFrom(userDataPath) {
  try {
    const file = path.join(String(userDataPath || ''), DESKTOP_SHELL_SETTINGS_FILE);
    if (!fs.existsSync(file)) return {};
    const value = JSON.parse(fs.readFileSync(file, 'utf8'));
    return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
  } catch (_e) {
    return {};
  }
}

function desktopShellSettingsModifiedAt(userDataPath) {
  try {
    return Number(fs.statSync(path.join(String(userDataPath || ''), DESKTOP_SHELL_SETTINGS_FILE)).mtimeMs) || 0;
  } catch (_e) {
    return 0;
  }
}

function profileStateMigrationPath() {
  return path.join(app.getPath('userData'), PROFILE_STATE_MIGRATION_FILE);
}

function uiStateOriginMarkerPath() {
  return path.join(app.getPath('userData'), UI_STATE_ORIGIN_MARKER_FILE);
}

/**
 * 读取上次完整迁移写入 localStorage 的 origin。
 * @returns {string} origin 字符串，无标记时返回空串。
 */
function readLastMigratedUiStateOrigin() {
  try {
    const raw = JSON.parse(fs.readFileSync(uiStateOriginMarkerPath(), 'utf8'));
    return typeof raw.origin === 'string' ? raw.origin : '';
  } catch (_e) {
    return '';
  }
}

/**
 * 记录本次完整迁移的目标 origin，供下次启动判断稳态跳过。
 * @param {string} origin 本地服务 origin。
 * @returns {void}
 */
function writeLastMigratedUiStateOrigin(origin) {
  try {
    const file = uiStateOriginMarkerPath();
    const tempFile = `${file}.tmp`;
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(tempFile, JSON.stringify({ schema: 1, origin: String(origin || ''), at: Date.now() }, null, 2), 'utf8');
    fs.renameSync(tempFile, file);
  } catch (_e) {}
}

function hasCompletedLegacyProfileMigration() {
  try {
    const data = JSON.parse(fs.readFileSync(profileStateMigrationPath(), 'utf8'));
    return isProfileMigrationMarkerCurrent(data, legacyProfilesForMigration());
  } catch (_e) {
    return false;
  }
}

function writeLegacyProfileMigrationMarker(profiles) {
  const file = profileStateMigrationPath();
  const tempFile = `${file}.tmp`;
  const sources = [];
  for (const profile of profiles || []) {
    sources.push({
      instanceId: String(profile.instanceId || ''),
      userDataPath: String(profile.userDataPath || ''),
      modifiedAt: profileModifiedAt(profile.userDataPath, profile.sessionDataPath),
    });
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(tempFile, JSON.stringify({ schema: 2, completedAt: Date.now(), sources }, null, 2), 'utf8');
  fs.renameSync(tempFile, file);
}

function legacyProfilesForMigration() {
  if (!INSTANCE_PROFILE.primary) return [];
  const result = [];
  const seen = new Set([path.resolve(INSTANCE_PROFILE.userDataPath).toLowerCase()]);
  for (const profile of [LEGACY_SHARED_PROFILE].concat(LEGACY_PATH_PROFILES)) {
    if (!profile || !profile.userDataPath || !profile.sessionDataPath) continue;
    const identity = path.resolve(profile.userDataPath).toLowerCase();
    if (seen.has(identity)) continue;
    seen.add(identity);
    if (!fs.existsSync(profile.userDataPath) || !fs.existsSync(profile.sessionDataPath)) continue;
    result.push(profile);
  }
  return result;
}

function migratePrimaryDesktopShellSettings() {
  if (hasCompletedLegacyProfileMigration()) return false;
  const profiles = legacyProfilesForMigration();
  if (!profiles.length) return false;
  let merged = readDesktopShellSettings();
  let selectedModifiedAt = desktopShellSettingsModifiedAt(INSTANCE_PROFILE.userDataPath);
  let changed = false;
  for (const profile of profiles) {
    const source = readDesktopShellSettingsFrom(profile.userDataPath);
    if (!Object.keys(source).length) continue;
    const sourceModifiedAt = desktopShellSettingsModifiedAt(profile.userDataPath);
    merged = sourceModifiedAt >= selectedModifiedAt ? { ...merged, ...source } : { ...source, ...merged };
    selectedModifiedAt = Math.max(selectedModifiedAt, sourceModifiedAt);
    changed = true;
  }
  if (changed) writeDesktopShellSettings(merged);
  return changed;
}

function desktopUiStatePath() {
  return path.join(app.getPath('userData'), DESKTOP_UI_STATE_FILE);
}

function readDesktopUiState() {
  try {
    const file = desktopUiStatePath();
    if (!fs.existsSync(file)) return { schema: 1, values: {}, updatedAt: 0 };
    const data = JSON.parse(fs.readFileSync(file, 'utf8')) || {};
    return {
      schema: 1,
      values: data.values && typeof data.values === 'object' ? data.values : {},
      updatedAt: Number(data.updatedAt) || 0,
    };
  } catch (_e) {
    return { schema: 1, values: {}, updatedAt: 0 };
  }
}

function writeDesktopUiStatePatch(patch) {
  const current = readDesktopUiState();
  const values = { ...(current.values || {}) };
  const source = patch || {};
  for (const key in source) {
    if (!Object.prototype.hasOwnProperty.call(source, key)) continue;
    const value = source[key];
    if (!DESKTOP_UI_STATE_KEYS.has(key)) continue;
    if (value == null) {
      delete values[key];
      continue;
    }
    const text = String(value);
    if (text.length > 2 * 1024 * 1024) continue;
    values[key] = text;
  }
  const next = { schema: 1, updatedAt: Date.now(), values };
  const file = desktopUiStatePath();
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(next, null, 2), 'utf8');
  desktopLanguage.apply(next.values);
  return next;
}

function orderedProfileOrigins(origins, preferredOrigin) {
  const preferred = String(preferredOrigin || '');
  const result = [];
  const seen = new Set();
  if (preferred) {
    result.push(preferred);
    seen.add(preferred);
  }
  const source = Array.isArray(origins) ? origins : [];
  for (const origin of source) {
    const value = String(origin || '');
    if (!value || seen.has(value)) continue;
    seen.add(value);
    result.push(value);
  }
  return result;
}

function mergeProfileStorageRecords(records) {
  let values = {};
  const source = Array.isArray(records) ? records : [];
  for (const record of source) {
    values = mergePersistentUiValues(values, record && record.values, { preferCandidate: false });
  }
  return values;
}

async function readProfilePersistentValues(profile, profileSession, preferredOrigin, storageSessionDataPath) {
  if (!profile || !profileSession) return { values: {}, modifiedAt: 0, storageReadOk: false };
  const modifiedAt = profileModifiedAt(profile.userDataPath, profile.sessionDataPath);
  const storagePath = storageSessionDataPath || profile.sessionDataPath;
  const persistentKeys = Array.from(DESKTOP_UI_STATE_KEYS);
  const origins = orderedProfileOrigins(discoverLocalStorageOrigins(storagePath), preferredOrigin);
  let values = {};
  let storageReadOk = true;
  if (origins.length) {
    const records = await readSessionLocalStorage({
      session: profileSession,
      BrowserWindow,
      origins,
      keys: persistentKeys,
    });
    storageReadOk = records.length === origins.length;
    values = mergeProfileStorageRecords(records);
  }
  const uiState = readProfileUiState(profile.userDataPath);
  values = mergePersistentUiValues(values, uiState.values, { preferCandidate: true });
  return {
    values,
    modifiedAt: Object.keys(values).length ? modifiedAt : 0,
    storageReadOk,
  };
}

async function migratePrimaryProfileState(port) {
  if (!INSTANCE_PROFILE.primary) return { ok: true, skipped: true };
  const currentOrigin = `http://127.0.0.1:${Number(port) || 3000}`;
  // 稳态（旧档迁移已完成、本地服务端口没变）下，下面的「读出 localStorage 再原样写回」
  // 是纯空转，却要各开一个隐藏窗口做导航。跳过它们；渲染层 preload 的
  // restorePersistentUiState 本来就会用 desktop-ui-state.json 兜底补齐缺失键。
  const legacyProfiles = hasCompletedLegacyProfileMigration() ? [] : legacyProfilesForMigration();
  if (!legacyProfiles.length && readLastMigratedUiStateOrigin() === currentOrigin) {
    return { ok: true, skipped: true, migrated: false };
  }
  const destination = await readProfilePersistentValues(INSTANCE_PROFILE, session.defaultSession, currentOrigin);
  let mergedValues = destination.values;
  let selectedModifiedAt = destination.modifiedAt;
  let legacyStorageReadOk = true;
  for (const legacyProfile of legacyProfiles) {
    try {
      const stagedSessionDataPath = stageProfileSessionData(
        legacyProfile.sessionDataPath,
        PROFILE_STATE_MIGRATION_STAGING_ROOT,
        legacyProfile.instanceId,
      );
      const sourceSession = session.fromPath(stagedSessionDataPath);
      const source = await readProfilePersistentValues(
        legacyProfile,
        sourceSession,
        'http://127.0.0.1:3000',
        stagedSessionDataPath,
      );
      legacyStorageReadOk = legacyStorageReadOk && source.storageReadOk;
      mergedValues = mergePersistentUiValues(mergedValues, source.values, {
        preferCandidate: source.modifiedAt >= selectedModifiedAt,
      });
      selectedModifiedAt = Math.max(selectedModifiedAt, source.modifiedAt);
    } catch (e) {
      console.warn('Legacy profile storage migration unavailable:', e.message);
      legacyStorageReadOk = false;
      const sourceUiState = readProfileUiState(legacyProfile.userDataPath);
      const sourceModifiedAt = profileModifiedAt(legacyProfile.userDataPath, legacyProfile.sessionDataPath);
      mergedValues = mergePersistentUiValues(mergedValues, sourceUiState.values, {
        preferCandidate: sourceModifiedAt >= selectedModifiedAt,
      });
      selectedModifiedAt = Math.max(selectedModifiedAt, sourceModifiedAt);
    }
  }

  if (Object.keys(mergedValues).length) {
    await writeSessionLocalStorage({
      session: session.defaultSession,
      BrowserWindow,
      origin: currentOrigin,
      values: mergedValues,
    });
    writeDesktopUiStatePatch(mergedValues);
  }
  if (legacyProfiles.length && legacyStorageReadOk) writeLegacyProfileMigrationMarker(legacyProfiles);
  writeLastMigratedUiStateOrigin(currentOrigin);
  return {
    ok: true,
    migrated: legacyProfiles.length > 0,
    legacyStorageReadOk,
    destinationModifiedAt: destination.modifiedAt,
  };
}

/**
 * 应用已保存的桌面壳设置，确保关闭按钮行为在窗口创建前就确定。
 * @returns {void}
 */
function applySavedDesktopShellSettings() {
  const saved = readDesktopShellSettings();
  if (typeof saved.closeToTray === 'boolean') closeToTrayEnabled = saved.closeToTray;
  if (typeof saved.miniPlayer === 'boolean') miniPlayerEnabled = saved.miniPlayer;
  const restoredDesktopLyricsBounds = savedDesktopLyricsBounds(saved.desktopLyricsBounds);
  if (restoredDesktopLyricsBounds) {
    desktopLyricsUserBounds = restoredDesktopLyricsBounds;
    desktopLyricsSavedBoundsSignature = desktopLyricsBoundsSignature(restoredDesktopLyricsBounds);
  }
  miniPlayerStateCache.setEnabled(miniPlayerEnabled);
  miniPlayerMode = normalizeMiniPlayerMode(saved.miniPlayerMode);
  const savedBoundsByMode = {
    standard: saved.miniPlayerBounds,
    compact: saved.miniPlayerCompactBounds,
  };
  for (const mode of ['standard', 'compact']) {
    const restoredBounds = savedMiniPlayerBounds(savedBoundsByMode[mode], mode);
    if (!restoredBounds) continue;
    miniPlayerUserBoundsByMode[mode] = restoredBounds;
    miniPlayerSavedBoundsSignatures[mode] = miniPlayerBoundsSignature(savedBoundsByMode[mode]);
    if (miniPlayerBoundsSignature(restoredBounds) !== miniPlayerSavedBoundsSignatures[mode]) persistMiniPlayerUserBounds(restoredBounds, mode);
  }
}

/**
 * 读取 Windows 开机启动状态；开发环境和正式包都走 Electron 登录项接口。
 * @returns {boolean} 当前账号登录后是否自动启动 Mineradio。
 */
function isStartupEnabled() {
  if (process.platform !== 'win32') return false;
  try {
    return !!app.getLoginItemSettings().openAtLogin;
  } catch (_e) {
    return false;
  }
}

/**
 * 生成桌面壳设置的单一真实快照，IPC 查询与原生菜单变更广播共用同一契约。
 * @returns {{ok:true,closeToTray:boolean,miniPlayer:boolean,miniPlayerEnabled:boolean,miniPlayerMode:'standard'|'compact',startup:boolean,startupEnabled:boolean}} 当前真实设置。
 */
function desktopShellSettingsSnapshot() {
  const startupEnabled = isStartupEnabled();
  return {
    ok: true,
    closeToTray: closeToTrayEnabled,
    miniPlayer: miniPlayerEnabled,
    miniPlayerEnabled,
    miniPlayerMode,
    startup: startupEnabled,
    startupEnabled,
  };
}

/**
 * 把原生菜单修改后的真实设置推给主 renderer，避免设置面板和迷你律动门禁长期保留旧值。
 * @returns {ReturnType<typeof desktopShellSettingsSnapshot>} 已广播或待下次初始化读取的设置快照。
 */
function broadcastDesktopShellSettingsChanged() {
  const payload = desktopShellSettingsSnapshot();
  if (!mainWindow || mainWindow.isDestroyed() || mainWindow.webContents.isDestroyed()) return payload;
  mainWindow.webContents.send('mineradio-desktop-shell-settings-changed', payload);
  return payload;
}

/**
 * 设置关闭按钮最小化到托盘，并同步持久化、原生菜单与主 renderer。
 * @param {boolean} enabled 是否启用关闭到托盘。
 * @returns {{ok:true,closeToTray:boolean}} 主进程确认后的真实状态。
 */
function setCloseToTrayEnabled(enabled) {
  closeToTrayEnabled = !!enabled;
  writeDesktopShellSettings({ closeToTray: closeToTrayEnabled });
  refreshTrayMenu();
  broadcastDesktopShellSettingsChanged();
  return { ok: true, closeToTray: closeToTrayEnabled };
}

/**
 * 设置 Windows 开机启动。失败时直接抛错，由 IPC 返回明确错误。
 * @param {boolean} enabled 是否开启开机启动。
 * @returns {{ok:boolean, enabled:boolean}} 设置后的真实状态。
 */
function setStartupEnabled(enabled) {
  if (process.platform !== 'win32') {
    const result = { ok: false, enabled: false, unsupported: true };
    broadcastDesktopShellSettingsChanged();
    return result;
  }
  app.setLoginItemSettings({
    openAtLogin: !!enabled,
    // 值名显式跟着 AppUserModelId（也是 Electron 的默认值），保证和原项目的登录项互不覆盖。
    name: APP_USER_MODEL_ID,
    path: process.execPath,
    args: [],
  });
  const result = { ok: true, enabled: isStartupEnabled() };
  broadcastDesktopShellSettingsChanged();
  return result;
}

/**
 * 换安装身份后，Run 键里可能残留一条指向旧安装位置的登录项（值名是同一个 AppUserModelId）。
 * 启动时对一次账：登录项还在但指向的不是当前程序，就按当前路径重写，避免界面显示已开启却起不来。
 * @returns {boolean} 是否重写过登录项。
 */
function reconcileStartupEntryPath() {
  if (process.platform !== 'win32') return false;
  if (!app.isPackaged || !INSTANCE_PROFILE.primary) return false;
  try {
    const settings = app.getLoginItemSettings();
    if (!settings || !settings.openAtLogin) return false;
    if (settings.executableWillLaunchAtLogin !== false) return false;
    app.setLoginItemSettings({
      openAtLogin: true,
      name: APP_USER_MODEL_ID,
      path: process.execPath,
      args: [],
    });
    console.log('[Startup] 登录项指向旧安装位置，已按当前程序路径重写');
    return true;
  } catch (e) {
    console.warn('[Startup] 登录项校正失败：', e && e.message ? e.message : e);
    return false;
  }
}

/**
 * 构建应用统一的原生右键菜单模板。托盘图标和迷你播放器（标准 / 极简两套外壳）共用同一份，
 * 迷你播放器右键的项目、顺序、勾选态和行为必须与任务栏托盘右键完全一致，且每一项都可点。
 * @returns {Array<object>} `Menu.buildFromTemplate()` 的模板。
 */
function buildAppContextMenuTemplate() {
  return [
    { label: desktopUiText('显示 Mineradio'), click: focusMainWindow },
    {
      label: desktopUiText('关闭按钮最小化到托盘'),
      type: 'checkbox',
      checked: closeToTrayEnabled,
      click: (item) => setCloseToTrayEnabled(item.checked),
    },
    {
      label: desktopUiText('最小化时显示迷你播放器'),
      type: 'checkbox',
      checked: miniPlayerEnabled,
      click: (item) => setMiniPlayerEnabled(item.checked),
    },
    {
      label: desktopUiText('迷你播放器样式'),
      submenu: [
        {
          label: desktopUiText('标准（带封面）'),
          type: 'radio',
          checked: miniPlayerMode === 'standard',
          click: () => setMiniPlayerMode('standard'),
        },
        {
          label: desktopUiText('极简（无封面）'),
          type: 'radio',
          checked: miniPlayerMode === 'compact',
          click: () => setMiniPlayerMode('compact'),
        },
      ],
    },
    {
      label: desktopUiText('开机自动启动'),
      type: 'checkbox',
      checked: isStartupEnabled(),
      click: (item) => {
        const result = setStartupEnabled(item.checked);
        if (!result.ok) item.checked = false;
        refreshTrayMenu();
      },
    },
    { type: 'separator' },
    {
      label: desktopUiText('退出 Mineradio'),
      click: () => {
        appQuitting = true;
        app.quit();
      },
    },
  ];
}

/**
 * 根据当前状态重建托盘菜单，确保菜单勾选态和真实设置一致。
 * @returns {void}
 */
function refreshTrayMenu() {
  if (!tray) return;
  tray.setContextMenu(Menu.buildFromTemplate(buildAppContextMenuTemplate()));
}

/**
 * 创建系统托盘入口。托盘用于恢复窗口、切换关闭到托盘和开机启动。
 * @returns {void}
 */
function createTray() {
  if (tray || process.platform !== 'win32') return;
  try {
    const icon = fs.existsSync(APP_ICON_ICO) ? APP_ICON_ICO : process.execPath;
    const nextTray = new Tray(icon);
    nextTray.setToolTip(APP_DISPLAY_NAME);
    nextTray.on('click', focusMainWindow);
    nextTray.on('double-click', focusMainWindow);
    tray = nextTray;
    refreshTrayMenu();
  } catch (e) {
    tray = null;
    console.warn('System tray unavailable:', e.message);
  }
}

function getUpdateDownloadDir() {
  return path.join(app.getPath('userData'), 'updates');
}

function shouldEnsureDesktopShortcut() {
  if (process.platform !== 'win32') return false;
  if (process.env.MINERADIO_NO_DESKTOP_SHORTCUT === '1') return false;
  return app.isPackaged || process.env.MINERADIO_CREATE_DESKTOP_SHORTCUT === '1';
}

function ensureDesktopShortcut() {
  if (!shouldEnsureDesktopShortcut()) return { ok: false, skipped: true };
  try {
    const shortcutPath = path.join(app.getPath('desktop'), `${DESKTOP_SHORTCUT_NAME}.lnk`);
    const target = process.execPath;
    const shortcut = {
      target,
      cwd: path.dirname(target),
      args: '',
      description: 'Mineradio desktop music player',
      icon: fs.existsSync(APP_ICON_ICO) ? APP_ICON_ICO : target,
      iconIndex: 0,
      appUserModelId: APP_USER_MODEL_ID,
    };

    if (fs.existsSync(shortcutPath) && shell.readShortcutLink) {
      try {
        const existing = shell.readShortcutLink(shortcutPath);
        if (existing && path.resolve(existing.target || '') === path.resolve(target) && String(existing.args || '') === '') {
          return { ok: true, path: shortcutPath, existing: true };
        }
      } catch (_) {}
      shell.writeShortcutLink(shortcutPath, 'replace', shortcut);
    } else {
      shell.writeShortcutLink(shortcutPath, 'create', shortcut);
    }
    return { ok: true, path: shortcutPath, created: true };
  } catch (e) {
    console.warn('Desktop shortcut creation skipped:', e.message);
    return { ok: false, error: e.message || 'DESKTOP_SHORTCUT_FAILED' };
  }
}

function displayWorkArea(display) {
  const source = display && (display.workArea || display.bounds);
  if (!source) return { x: 0, y: 0, width: 1280, height: 720 };
  return {
    x: Number(source.x) || 0,
    y: Number(source.y) || 0,
    width: Math.max(1, Number(source.width) || 1),
    height: Math.max(1, Number(source.height) || 1),
  };
}

/**
 * 判断窗口边界是否在当前显示器区域内保留了足够的可见面积。
 * 用户拖动结束时允许窗口部分留在工作区外（贴边、跨屏、任务栏遮挡），
 * 只有几乎完全不可见时才需要把窗口夹回可见区域。
 * @param {{x:number,y:number,width:number,height:number}} bounds 窗口边界。
 * @param {{x:number,y:number,width:number,height:number}} area 显示器可见区域。
 * @returns {boolean} 是否仍有可交互的可见面积。
 */
function boundsHasReachableArea(bounds, area) {
  if (!bounds || !area) return false;
  const left = Number(bounds.x);
  const top = Number(bounds.y);
  const width = Number(bounds.width);
  const height = Number(bounds.height);
  if (!Number.isFinite(left) || !Number.isFinite(top) || !Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) return false;
  const visibleWidth = Math.max(0, Math.min(left + width, area.x + area.width) - Math.max(left, area.x));
  const visibleHeight = Math.max(0, Math.min(top + height, area.y + area.height) - Math.max(top, area.y));
  return visibleWidth >= Math.min(width, 160) && visibleHeight >= Math.min(height, 96);
}

function getWindowDisplay(win) {
  if (!win || win.isDestroyed()) return screen.getPrimaryDisplay();
  try {
    const bounds = win.getBounds();
    if (typeof screen.getDisplayNearestPoint === 'function') {
      return screen.getDisplayNearestPoint({
        x: Math.round(bounds.x + bounds.width / 2),
        y: Math.round(bounds.y + bounds.height / 2),
      });
    }
    return screen.getDisplayMatching(bounds);
  } catch (_error) {
    return screen.getPrimaryDisplay();
  }
}

function getFullscreenTargetDisplay(win) {
  const displays = screen.getAllDisplays();
  const remembered = displays.find((display) => String(display && display.id) === String(windowFullscreenDisplayId));
  return remembered || getWindowDisplay(win);
}

function windowedMinimumSize(display) {
  const area = displayWorkArea(display);
  return {
    width: Math.max(480, Math.min(MIN_WINDOWED_WIDTH, Math.floor(area.width - WINDOWED_MARGIN))),
    height: Math.max(270, Math.min(MIN_WINDOWED_HEIGHT, Math.floor(area.height - WINDOWED_MARGIN))),
  };
}

function getWindowedBounds(win, displayOverride = null) {
  const display = displayOverride || getWindowDisplay(win);
  const area = displayWorkArea(display);
  const minimum = windowedMinimumSize(display);
  const maxWidth = Math.max(minimum.width, Math.floor(area.width - WINDOWED_MARGIN));
  const maxHeight = Math.max(minimum.height, Math.floor(area.height - WINDOWED_MARGIN));

  let width = Math.round(area.width * WINDOWED_SCALE);
  let height = Math.round(width / WINDOWED_ASPECT);
  const scaledHeight = Math.round(area.height * WINDOWED_SCALE);

  if (height > scaledHeight) {
    height = scaledHeight;
    width = Math.round(height * WINDOWED_ASPECT);
  }

  if (width < minimum.width && maxWidth >= minimum.width && maxHeight >= minimum.height) {
    width = minimum.width;
    height = minimum.height;
  }

  if (width > maxWidth) {
    width = maxWidth;
    height = Math.round(width / WINDOWED_ASPECT);
  }
  if (height > maxHeight) {
    height = maxHeight;
    width = Math.round(height * WINDOWED_ASPECT);
  }

  width = Math.round(width);
  height = Math.round(height);

  return {
    x: Math.round(area.x + (area.width - width) / 2),
    y: Math.round(area.y + (area.height - height) / 2),
    width,
    height,
  };
}

/**
 * 全屏期间锁住窗口尺寸，退出全屏时再放开。
 * 与上游 XxHuberrr/Mineradio 的 `setMainWindowFullscreenResizeGuard` 行为一致：
 * 原生全屏时窗口仍可调整大小，Windows 会把全屏尺寸当成一次用户 resize 反复回灌，
 * 导致边界还原与原生全屏互相拉扯。
 * @param {Electron.BrowserWindow} win 当前主窗口。
 * @param {boolean} fullscreen 目标是否为全屏状态。
 * @returns {void}
 */
function setMainWindowFullscreenResizeGuard(win, fullscreen) {
  if (!win || win.isDestroyed()) return;
  const shouldResize = !fullscreen;
  try {
    if (typeof win.isResizable === 'function' && win.isResizable() === shouldResize) return;
    win.setResizable(shouldResize);
  } catch (e) {
    console.warn('[WindowResizeGuard]', fullscreen ? 'fullscreen-lock' : 'windowed-restore', e.message || e);
  }
}

function applyWindowedBounds(win, displayOverride = null) {
  if (!win || win.isDestroyed()) return;
  setMainWindowFullscreenResizeGuard(win, false);
  if (win.isMaximized()) win.unmaximize();
  const display = screen.getDisplayMatching(win.getBounds()) || screen.getPrimaryDisplay();
  const minimum = windowedMinimumSize(display);
  win.setMinimumSize(minimum.width, minimum.height);
  win.setBounds(getWindowedBounds(win, displayOverride), false);
  sendWindowState(win);
}

/**
 * 将普通主窗口限制在当前显示器工作区内，但不干预正在切换或已经进入的全屏窗口。
 * Windows 的透明无边框窗口在 Electron 43 中可能已经覆盖显示器，isFullScreen() 仍返回 false，
 * 因此必须同时使用应用维护的窗口全屏和 HTML 全屏状态，避免 move 事件把窗口重新缩回工作区。
 * @param {Electron.BrowserWindow} win 当前主窗口。
 * @returns {void}
 * @see https://www.electronjs.org/docs/latest/api/browser-window#winsetfullscreenflag
 */
function keepMainWindowInsideDisplay(win, options = {}) {
  if (!win || win.isDestroyed() || win.isFullScreen()
    || windowFullscreenActive || htmlFullscreenActive || win.isMaximized()) return;
  const display = screen.getDisplayMatching(win.getBounds()) || screen.getPrimaryDisplay();
  const area = displayWorkArea(display);
  const minimum = windowedMinimumSize(display);
  win.setMinimumSize(minimum.width, minimum.height);
  const bounds = win.getBounds();
  const needsSizeCorrection = bounds.width > area.width || bounds.height > area.height;
  const needsPositionCorrection = bounds.x < area.x
    || bounds.y < area.y
    || bounds.x + bounds.width > area.x + area.width
    || bounds.y + bounds.height > area.y + area.height;
  if (!needsSizeCorrection && !needsPositionCorrection) return;
  // 用户拖动结束时保留贴边、跨屏或任务栏遮挡的释放位置，不再在松手瞬间夹回导致跳位；
  // 仅当窗口在当前工作区几乎完全不可见时才夹回位置；显示器参数变化仍走全量纠偏。
  if (needsPositionCorrection && !needsSizeCorrection && options.allowPartial === true
    && boundsHasReachableArea(bounds, area)) return;

  const nextBounds = needsSizeCorrection ? getWindowedBounds(win) : { ...bounds };
  const maxX = Math.max(area.x, area.x + area.width - nextBounds.width);
  const maxY = Math.max(area.y, area.y + area.height - nextBounds.height);
  nextBounds.x = Math.round(Math.min(Math.max(bounds.x, area.x), maxX));
  nextBounds.y = Math.round(Math.min(Math.max(bounds.y, area.y), maxY));

  if (nextBounds.x !== bounds.x || nextBounds.y !== bounds.y
    || nextBounds.width !== bounds.width || nextBounds.height !== bounds.height) {
    win.setBounds(nextBounds, false);
  }
}

/**
 * 退出主窗口全屏并恢复居中的普通窗口尺寸。
 * 与上游 XxHuberrr/Mineradio 的 `exitFullscreenToWindow` 一致：只调一次原生退出，
 * 边界还原交给权威的 leave-full-screen 事件。这里再补一次延迟还原会变成 move/resize 风暴。
 * @param {Electron.BrowserWindow} win 当前主窗口。
 * @returns {void}
 */
function exitFullscreenToWindow(win) {
  if (!win || win.isDestroyed()) return;
  windowFullscreenActive = false;

  if (!win.isFullScreen()) {
    applyWindowedBounds(win);
    return;
  }

  setMainWindowFullscreenResizeGuard(win, false);
  win.setFullScreen(false);
}

/**
 * 在原生全屏与普通窗口之间切换主窗口。
 * @param {Electron.BrowserWindow} win 当前主窗口。
 * @returns {void}
 */
function toggleFullscreen(win) {
  if (!win || win.isDestroyed()) return;
  if (win.isFullScreen() || windowFullscreenActive) {
    exitFullscreenToWindow(win);
    return;
  }
  const display = getWindowDisplay(win);
  const targetBounds = display && display.bounds;
  windowFullscreenDisplayId = display ? display.id : null;
  windowFullscreenActive = true;
  if (targetBounds && targetBounds.width > 0 && targetBounds.height > 0) {
    // 先把窗口铺到目标显示器，再进原生全屏；否则 Windows 要在原生全屏动画里
    // 同时拉伸透明窗口和 WebGL backing buffer，观感就是一顿一顿。
    win.setBounds({
      x: Math.round(targetBounds.x),
      y: Math.round(targetBounds.y),
      width: Math.round(targetBounds.width),
      height: Math.round(targetBounds.height),
    }, false);
  } else {
    keepMainWindowInsideDisplay(win);
  }
  setMainWindowFullscreenResizeGuard(win, true);
  win.setFullScreen(true);
  sendWindowState(win);
}

/**
 * 判断主进程是否应接管 Esc 并退出窗口全屏。
 * HTML 全屏必须交给 Chromium 退出，否则 Windows 上可能只恢复窗口边界而留下 DOM 全屏状态。
 * @param {Electron.Input} input 当前键盘输入。
 * @param {Electron.BrowserWindow} win 当前主窗口。
 * @returns {boolean} 是否应阻止默认输入并退出窗口全屏。
 * @see https://github.com/electron/electron/blob/v43.4.0/shell/browser/api/electron_api_web_contents.cc#L4610-L4662
 */
function shouldExitWindowFullscreenFromInput(input, win) {
  return input.type === 'keyDown'
    && (input.key === 'Escape' || input.code === 'Escape')
    && !htmlFullscreenActive
    && (win.isFullScreen() || windowFullscreenActive);
}

function overlayUrl(page) {
  const port = mainServerPort || process.env.PORT || 3000;
  return `http://127.0.0.1:${port}/${page}`;
}

/**
 * 打开 Mineradio 官方 GitHub 链接，避免渲染层触发本机协议或任意外部站点。
 * @param {string} rawUrl 渲染层请求打开的外部链接。
 * @returns {void}
 */
function openAllowedExternalUrl(rawUrl) {
  try {
    const parsed = new URL(String(rawUrl || ''));
    const host = parsed.hostname.toLowerCase();
    if (parsed.protocol !== 'https:' || (host !== 'github.com' && host !== 'www.github.com')) return;
    if (!/^\/oirge\/Mineradio(?:\/|$)/i.test(parsed.pathname)) return;
    shell.openExternal(parsed.toString()).catch((error) => console.warn('Open external URL failed:', error.message));
  } catch (_) {}
}

function clampNumber(value, min, max, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

/**
 * 根据歌词纵向偏好计算桌面歌词默认边界。
 * @param {object} payload 当前桌面歌词状态。
 * @returns {{x:number,y:number,width:number,height:number}} 当前显示器内的窗口边界。
 */
function desktopLyricsDefaultBounds(payload = desktopLyricsStateCache.value) {
  const display = desktopLyricsUserBounds
    ? screen.getDisplayMatching(desktopLyricsUserBounds)
    : screen.getPrimaryDisplay();
  const bounds = display.bounds;
  const yRatio = clampNumber(payload.y, 0.08, 0.92, 0.76);
  const width = Math.round(Math.min(Math.max(880, bounds.width * 0.72), bounds.width - 96));
  const height = Math.round(Math.min(Math.max(340, bounds.height * 0.38), 560, bounds.height - 96));
  return {
    x: Math.round(bounds.x + (bounds.width - width) / 2),
    y: Math.round(bounds.y + bounds.height * yRatio - height / 2),
    width,
    height,
  };
}

function desktopLyricsBoundsSignature(bounds) {
  if (!bounds) return '';
  return `${Math.round(bounds.x)}|${Math.round(bounds.y)}|${Math.round(bounds.width)}|${Math.round(bounds.height)}`;
}

function desktopLyricsBoundsHasReachableArea(bounds, area) {
  // 歌词位于透明窗口中央；只剩透明边角可见不能算作歌词可达。
  // 保留贴屏幕边缘的合法手动位置（包括上方透明留白移出屏幕）。
  const centerX = bounds.x + bounds.width / 2;
  const centerY = bounds.y + bounds.height / 2;
  // 显示器接缝不留禁区，避免在相邻双屏之间慢拖时突然弹回。
  function reachable(displayArea) {
    return boundsHasReachableArea(bounds, displayArea)
      && centerX >= displayArea.x && centerX <= displayArea.x + displayArea.width
      && centerY >= displayArea.y && centerY <= displayArea.y + displayArea.height;
  }
  if (reachable(area)) return true;
  // 最大交叠面积的屏幕未必包含文字中心（例如相邻屏幕的尺寸不一致）。
  const displays = typeof screen.getAllDisplays === 'function' ? screen.getAllDisplays() : [];
  return displays.some(display => reachable(display.bounds));
}

function savedDesktopLyricsBounds(value) {
  if (!value || typeof value !== 'object') return null;
  if (!Number.isFinite(Number(value.x)) || !Number.isFinite(Number(value.y))) return null;
  const fallback = desktopLyricsDefaultBounds();
  return constrainDesktopLyricsBounds({
    x: Number(value.x),
    y: Number(value.y),
    width: Number.isFinite(Number(value.width)) ? Number(value.width) : fallback.width,
    height: Number.isFinite(Number(value.height)) ? Number(value.height) : fallback.height,
  }, { allowPartial: true });
}

function constrainDesktopLyricsBounds(bounds, options = {}) {
  const display = screen.getDisplayMatching(bounds);
  const area = display.bounds;
  const next = {
    ...bounds,
    width: Math.round(Math.min(Math.max(320, bounds.width), area.width)),
    height: Math.round(Math.min(Math.max(180, bounds.height), area.height)),
  };
  if (options.allowPartial === true && desktopLyricsBoundsHasReachableArea(next, area)) {
    next.x = Math.round(next.x);
    next.y = Math.round(next.y);
    return next;
  }
  const maxX = area.x + Math.max(0, area.width - next.width);
  const maxY = area.y + Math.max(0, area.height - next.height);
  next.x = Math.round(clampNumber(next.x, area.x, maxX, area.x));
  next.y = Math.round(clampNumber(next.y, area.y, maxY, area.y));
  return next;
}

function setDesktopLyricsBounds(bounds, options = {}) {
  if (!desktopLyricsWindow || desktopLyricsWindow.isDestroyed()) return;
  const nextBounds = constrainDesktopLyricsBounds(bounds, options);
  const currentBounds = desktopLyricsWindow.getBounds();
  if (
    currentBounds.x === nextBounds.x
    && currentBounds.y === nextBounds.y
    && currentBounds.width === nextBounds.width
    && currentBounds.height === nextBounds.height
  ) {
    return;
  }
  desktopLyricsProgrammaticMove = true;
  desktopLyricsWindow.setBounds(nextBounds, false);
  setTimeout(() => {
    desktopLyricsProgrammaticMove = false;
  }, 120);
}

/**
 * 清除手动桌面歌词坐标，避免旧 bounds 在重启后覆盖新的纵向比例偏好。
 * @returns {void}
 */
function clearDesktopLyricsUserBounds() {
  const shouldPersist = desktopLyricsUserBounds !== null || desktopLyricsSavedBoundsSignature !== '';
  desktopLyricsUserBounds = null;
  desktopLyricsSavedBoundsSignature = '';
  if (shouldPersist) writeDesktopShellSettings({ desktopLyricsBounds: null });
}

/**
 * 保存桌面歌词用户坐标；force 用于拖动结束或退出时绕过短暂的程序定位保护。
 * @param {{force?: boolean}=} options 保存选项。
 * @returns {void}
 */
function rememberDesktopLyricsBounds(options = {}) {
  if (!desktopLyricsWindow || desktopLyricsWindow.isDestroyed()) return;
  if (desktopLyricsProgrammaticMove && options.force !== true) return;
  desktopLyricsUserBounds = constrainDesktopLyricsBounds(desktopLyricsWindow.getBounds(), { allowPartial: true });
  const signature = desktopLyricsBoundsSignature(desktopLyricsUserBounds);
  if (signature === desktopLyricsSavedBoundsSignature) return;
  writeDesktopShellSettings({
    desktopLyricsBounds: {
      x: desktopLyricsUserBounds.x,
      y: desktopLyricsUserBounds.y,
      width: desktopLyricsUserBounds.width,
      height: desktopLyricsUserBounds.height,
    },
  });
  desktopLyricsSavedBoundsSignature = signature;
}

/**
 * 按锁定态和指针捕获态更新桌面歌词鼠标穿透行为。
 * @returns {void}
 */
function applyDesktopLyricsMouseBehavior() {
  if (!desktopLyricsWindow || desktopLyricsWindow.isDestroyed()) return;
  const locked = desktopLyricsStateCache.value.clickThrough !== false;
  const shouldIgnore = mainWindowMoveActive || locked || !desktopLyricsPointerCapture;
  const shouldForward = shouldIgnore && !mainWindowMoveActive;
  if (desktopLyricsMouseIgnored === shouldIgnore
    && desktopLyricsMouseForwarded === shouldForward) return;
  desktopLyricsMouseIgnored = shouldIgnore;
  desktopLyricsMouseForwarded = shouldForward;
  if (shouldIgnore) {
    desktopLyricsWindow.setIgnoreMouseEvents(true, { forward: shouldForward });
  } else {
    desktopLyricsWindow.setIgnoreMouseEvents(false);
  }
}

function clearMainWindowMoveReleaseTimer() {
  if (!mainWindowMoveReleaseTimer) return;
  clearTimeout(mainWindowMoveReleaseTimer);
  mainWindowMoveReleaseTimer = null;
}

function beginMainWindowUserMove() {
  clearMainWindowMoveReleaseTimer();
  desktopLyricsPointerCapture = false;
  if (mainWindowMoveActive) {
    applyDesktopLyricsMouseBehavior();
    return;
  }
  mainWindowMoveActive = true;
  applyDesktopLyricsMouseBehavior();
}

function scheduleMainWindowMoveRelease() {
  if (!mainWindowMoveActive) return;
  clearMainWindowMoveReleaseTimer();
  mainWindowMoveReleaseTimer = setTimeout(() => {
    mainWindowMoveReleaseTimer = null;
    if (!mainWindowMoveActive) return;
    mainWindowMoveActive = false;
    applyDesktopLyricsMouseBehavior();
  }, MAIN_WINDOW_MOVE_RELEASE_DELAY_MS);
}

function resetMainWindowMoveState() {
  clearMainWindowMoveReleaseTimer();
  if (!mainWindowMoveActive) return;
  mainWindowMoveActive = false;
  applyDesktopLyricsMouseBehavior();
}

/**
 * 使用 Windows 原生移动循环作为桌面歌词穿透的最早信号。
 * Electron 的 will-move 在透明无边框窗口上可能晚于系统进入拖动循环，
 * 指针经过置顶歌词窗口时仍可能被抢走；原生消息能在跨窗口前先禁用歌词命中。
 * @param {Electron.BrowserWindow} win 主窗口。
 * @returns {void}
 */
function installMainWindowNativeMoveGuard(win) {
  if (process.platform !== 'win32' || !win || win.isDestroyed()
    || typeof win.hookWindowMessage !== 'function') return;
  try {
    win.hookWindowMessage(WM_ENTERSIZEMOVE, () => {
      if (mainWindow !== win || win.isDestroyed()) return;
      beginMainWindowUserMove();
    });
    win.hookWindowMessage(WM_EXITSIZEMOVE, () => {
      if (mainWindow !== win || win.isDestroyed()) return;
      scheduleMainWindowMoveRelease();
      scheduleWindowStateSend(win);
    });
  } catch (error) {
    console.warn('Main window native move guard unavailable:', error.message);
  }
}

function desktopLyricsHotBoundsOnScreen() {
  if (!desktopLyricsWindow || desktopLyricsWindow.isDestroyed()) return null;
  const winBounds = desktopLyricsWindow.getBounds();
  const rel = desktopLyricsHotBounds;
  if (!rel) return null;
  return {
    x: winBounds.x + rel.left,
    y: winBounds.y + rel.top,
    width: Math.max(1, rel.right - rel.left),
    height: Math.max(1, rel.bottom - rel.top),
  };
}

/**
 * 计算桌面歌词窗口相对当前显示器的物理裁切量。
 * renderer 只能看到窗口内部坐标，窗口如果被拖到屏幕顶部之外，必须把这段裁切量告知 renderer。
 * @returns {{windowY:number,screenTop:number,topInset:number,bottomInset:number}|null} 窗口几何信息。
 */
function desktopLyricsWindowGeometry() {
  if (!desktopLyricsWindow || desktopLyricsWindow.isDestroyed()) return null;
  const bounds = desktopLyricsWindow.getBounds();
  let display = null;
  try {
    display = screen.getDisplayMatching(bounds);
  } catch (_error) {}
  const displayBounds = display && display.bounds ? display.bounds : null;
  const windowY = Number.isFinite(Number(bounds.y)) ? Number(bounds.y) : 0;
  const windowHeight = Number.isFinite(Number(bounds.height)) ? Number(bounds.height) : 0;
  const screenTop = displayBounds && Number.isFinite(Number(displayBounds.y))
    ? Number(displayBounds.y)
    : 0;
  const screenHeight = displayBounds && Number.isFinite(Number(displayBounds.height))
    ? Number(displayBounds.height)
    : 0;
  return {
    windowY: Math.round(windowY),
    screenTop: Math.round(screenTop),
    topInset: Math.max(0, Math.round(screenTop - windowY)),
    bottomInset: Math.max(0, Math.round(windowY + windowHeight - (screenTop + screenHeight))),
  };
}

/**
 * 只向桌面歌词 renderer 发送轻量窗口几何，不混入带 beatMap 的完整歌词状态。
 * @param {boolean} force 是否忽略签名判重。
 * @returns {void}
 */
function sendDesktopLyricsWindowGeometry(force = false) {
  if (!desktopLyricsWindow || desktopLyricsWindow.isDestroyed()) return;
  const geometry = desktopLyricsWindowGeometry();
  if (!geometry) return;
  const signature = [
    geometry.windowY,
    geometry.screenTop,
    geometry.topInset,
    geometry.bottomInset,
  ].join('|');
  if (!force && signature === desktopLyricsWindowGeometrySignature) return;
  desktopLyricsWindowGeometrySignature = signature;
  desktopLyricsWindow.webContents.send('mineradio-desktop-lyrics-window-geometry', geometry);
}

function pointInBounds(point, bounds) {
  if (!point || !bounds) return false;
  return point.x >= bounds.x
    && point.x <= bounds.x + bounds.width
    && point.y >= bounds.y
    && point.y <= bounds.y + bounds.height;
}

/**
 * 处理中键轮询命中，仅在歌词热区内切换锁定状态。
 * @returns {void}
 */
function handleDesktopLyricsGlobalMiddleClick() {
  if (!desktopLyricsWindow || desktopLyricsWindow.isDestroyed()) return;
  if (!desktopLyricsStateCache.enabled) return;
  const now = Date.now();
  if (now - desktopLyricsLastMiddleAt < 260) return;
  const point = screen.getCursorScreenPoint();
  if (!pointInBounds(point, desktopLyricsHotBoundsOnScreen())) return;
  desktopLyricsLastMiddleAt = now;
  const nextLocked = desktopLyricsStateCache.value.clickThrough === false;
  desktopLyricsStateCache.apply({ clickThrough: nextLocked });
  desktopLyricsPointerCapture = !nextLocked;
  applyDesktopLyricsMouseBehavior();
  broadcastDesktopLyricsLockState();
}

/**
 * 处理左键轮询命中：仅在「已锁定 + 命中歌词热区」时解锁并唤出控制栏。
 * 只做「解锁」不做「锁定」，避免解锁后拖动歌词的左键被误当成再次切换；
 * 热区外的左键一律放行，不影响正常使用电脑。
 * @returns {void}
 */
function handleDesktopLyricsGlobalLeftClick() {
  if (!desktopLyricsWindow || desktopLyricsWindow.isDestroyed()) return;
  if (!desktopLyricsStateCache.enabled) return;
  // 已解锁时不介入：此时左键归窗口自身（拖动/按钮），由 renderer 处理。
  if (desktopLyricsStateCache.value.clickThrough !== true) return;
  const now = Date.now();
  if (now - desktopLyricsLastLeftAt < 260) return;
  const point = screen.getCursorScreenPoint();
  if (!pointInBounds(point, desktopLyricsHotBoundsOnScreen())) return;
  desktopLyricsLastLeftAt = now;
  desktopLyricsStateCache.apply({ clickThrough: false });
  desktopLyricsPointerCapture = true;
  applyDesktopLyricsMouseBehavior();
  broadcastDesktopLyricsLockState();
}

function consumeDesktopLyricsMousePollerOutput(chunk) {
  desktopLyricsMousePollerBuffer += chunk.toString('utf8');
  let lineStart = 0;
  for (let i = 0; i < desktopLyricsMousePollerBuffer.length; i += 1) {
    if (desktopLyricsMousePollerBuffer.charCodeAt(i) !== 10) continue;
    let lineEnd = i;
    if (lineEnd > lineStart && desktopLyricsMousePollerBuffer.charCodeAt(lineEnd - 1) === 13) lineEnd -= 1;
    const token = desktopLyricsMousePollerBuffer.slice(lineStart, lineEnd).trim();
    if (token === 'MMB') {
      handleDesktopLyricsGlobalMiddleClick();
    } else if (token === 'LMB') {
      handleDesktopLyricsGlobalLeftClick();
    }
    lineStart = i + 1;
  }
  desktopLyricsMousePollerBuffer = lineStart > 0 ? desktopLyricsMousePollerBuffer.slice(lineStart) : desktopLyricsMousePollerBuffer;
}

/**
 * 启动桌面歌词中键轮询，并确保旧进程的结束事件不能覆盖新进程所有权。
 * @returns {void}
 */
function startDesktopLyricsMousePoller() {
  if (process.platform !== 'win32' || desktopLyricsMousePoller) return;
  const script = `
$ErrorActionPreference = "SilentlyContinue"
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class MineradioMousePoll {
  [DllImport("user32.dll")] public static extern short GetAsyncKeyState(int vKey);
}
"@
$prevMid = $false
$prevLeft = $false
while ($true) {
  $mid = (([MineradioMousePoll]::GetAsyncKeyState(4) -band 0x8000) -ne 0)
  if ($mid -and -not $prevMid) {
    [Console]::Out.WriteLine("MMB")
    [Console]::Out.Flush()
  }
  $prevMid = $mid
  $left = (([MineradioMousePoll]::GetAsyncKeyState(1) -band 0x8000) -ne 0)
  if ($left -and -not $prevLeft) {
    [Console]::Out.WriteLine("LMB")
    [Console]::Out.Flush()
  }
  $prevLeft = $left
  Start-Sleep -Milliseconds 24
}
`;
  try {
    const poller = spawn('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', script], {
      windowsHide: true,
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    desktopLyricsMousePoller = poller;

    /**
     * 只消费当前进程的输出；已停止进程的迟到数据不得污染替代进程的共享缓冲区。
     * @param {Buffer|string} chunk PowerShell stdout 数据块。
     * @returns {void}
     */
    function consumeOwnedPollerOutput(chunk) {
      if (desktopLyricsMousePoller !== poller) return;
      consumeDesktopLyricsMousePollerOutput(chunk);
    }

    poller.stdout.on('data', consumeOwnedPollerOutput);

    /**
     * 仅释放触发事件的当前进程；旧进程延迟结束时不得清空替代进程句柄。
     * @returns {void}
     */
    function releaseOwnedPoller() {
      if (desktopLyricsMousePoller !== poller) return;
      desktopLyricsMousePoller = null;
      desktopLyricsMousePollerBuffer = '';
    }

    poller.on('exit', releaseOwnedPoller);
    poller.on('error', releaseOwnedPoller);
  } catch (e) {
    desktopLyricsMousePoller = null;
    desktopLyricsMousePollerBuffer = '';
  }
}

/**
 * 停止当前桌面歌词中键轮询；先移交所有权，再终止子进程以隔离延迟事件。
 * @returns {void}
 */
function stopDesktopLyricsMousePoller() {
  if (!desktopLyricsMousePoller) return;
  const poller = desktopLyricsMousePoller;
  desktopLyricsMousePoller = null;
  desktopLyricsMousePollerBuffer = '';
  try {
    poller.kill();
  } catch (e) {}
}

/**
 * 向主 renderer 和歌词窗口广播当前锁定状态。
 * @returns {void}
 */
function broadcastDesktopLyricsLockState() {
  const locked = desktopLyricsStateCache.value.clickThrough !== false;
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('mineradio-desktop-lyrics-lock-state', { locked });
  }
  sendDesktopLyricsState();
}

function broadcastDesktopLyricsEnabledState(enabled) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('mineradio-desktop-lyrics-enabled-state', { enabled: !!enabled });
  }
}

function sendDesktopLyricsSizeRequest(size) {
  if (!mainWindow || mainWindow.isDestroyed()) return false;
  if (typeof mainWindow.webContents.isLoadingMainFrame === 'function' && mainWindow.webContents.isLoadingMainFrame()) return false;
  mainWindow.webContents.send('mineradio-desktop-lyrics-size-request', { size });
  return true;
}

function sendDesktopLyricsSizeState(size) {
  if (!desktopLyricsWindow || desktopLyricsWindow.isDestroyed()) return;
  desktopLyricsLastStateSignature = desktopLyricsStateSignature(desktopLyricsStateCache.value);
  desktopLyricsWindow.webContents.send('mineradio-desktop-lyrics-state', { size });
}

/**
 * 应用桌面歌词位置，已有手动位置默认优先。透明度仅由歌词页面合成一次。
 * @param {object} payload 当前桌面歌词状态。
 * @param {{force?:boolean}} options 是否忽略手动位置并强制按比例定位。
 * @returns {void}
 */
function positionDesktopLyricsWindow(payload = desktopLyricsStateCache.value, options = {}) {
  if (!desktopLyricsWindow || desktopLyricsWindow.isDestroyed()) return;
  const shouldUseManualBounds = desktopLyricsUserBounds && !options.force;
  setDesktopLyricsBounds(
    shouldUseManualBounds ? desktopLyricsUserBounds : desktopLyricsDefaultBounds(payload),
    { allowPartial: !!shouldUseManualBounds },
  );
}

function roundedStateValue(value, scale = 1000) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.round(n * scale) : 0;
}

function desktopLyricsStateSignature(state) {
  const payload = state || {};
  const motion = payload.motion || {};
  const playback = payload.playback || {};
  const colors = payload.colors || {};
  return [
    payload.enabled ? 1 : 0,
    payload.text || '',
    roundedStateValue(payload.progress, 1000),
    roundedStateValue(payload.progressSpan, 100),
    payload.title || '',
    payload.artist || '',
    payload.playing ? 1 : 0,
    roundedStateValue(payload.size, 100),
    roundedStateValue(payload.opacity, 100),
    roundedStateValue(payload.y, 1000),
    payload.clickThrough === false ? 0 : 1,
    payload.lyricGlowParticles ? 1 : 0,
    payload.cinema === false ? 0 : 1,
    payload.stable ? 1 : 0,
    payload.highlightFollow ? 1 : 0,
    payload.showTranslation ? 1 : 0,
    payload.translation || '',
    payload.frameRate || 0,
    payload.fontFamily || '',
    payload.fontWeight || '',
    roundedStateValue(payload.letterSpacing, 1000),
    roundedStateValue(payload.lineHeight, 100),
    payload.rows || '',
    payload.align || '',
    roundedStateValue(payload.lyricScale, 100),
    roundedStateValue(payload.feather, 1000),
    payload.beatMapKey || '',
    Object.prototype.hasOwnProperty.call(payload, 'beatMap') ? 'map' : 'nomap',
    colors.primary || '',
    colors.secondary || '',
    colors.highlight || '',
    colors.glow || '',
    motion.lyricGlow ? 1 : 0,
    motion.lyricGlowBeat ? 1 : 0,
    roundedStateValue(motion.lyricGlowStrength, 100),
    roundedStateValue(motion.highBloom, 100),
    roundedStateValue(motion.beatGlow, 100),
    roundedStateValue(motion.beatPulse, 100),
    roundedStateValue(motion.bass, 100),
    roundedStateValue(playback.time, 4),
    roundedStateValue(playback.duration, 10),
    roundedStateValue(playback.rate, 100),
  ].join('|');
}

/**
 * 将当前歌词状态增量发送到桌面歌词 renderer。
 * @param {boolean} force 是否忽略签名判重。
 * @returns {void}
 */
function sendDesktopLyricsState(force = false) {
  if (!desktopLyricsWindow || desktopLyricsWindow.isDestroyed()) return;
  const state = desktopLyricsStateCache.value;
  const signature = desktopLyricsStateSignature(state);
  if (!force && signature === desktopLyricsLastStateSignature) return;
  desktopLyricsLastStateSignature = signature;
  desktopLyricsWindow.webContents.send('mineradio-desktop-lyrics-state', state);
}

/**
 * 启用或更新桌面歌词窗口，并把当前完整状态交给生命周期缓存。
 * @param {object} payload renderer 提供的当前歌词状态。
 * @returns {Electron.BrowserWindow} 桌面歌词窗口。
 */
function createDesktopLyricsWindow(payload = {}) {
  const previousState = desktopLyricsStateCache.value;
  const previousY = previousState.y;
  const state = desktopLyricsStateCache.setEnabled(true, payload);
  const hasY = Object.prototype.hasOwnProperty.call(payload || {}, 'y');
  const nextY = clampNumber(state.y, 0.08, 0.92, 0.76);
  const yChanged = hasY && Number.isFinite(Number(previousY)) && Math.abs(nextY - clampNumber(previousY, 0.08, 0.92, 0.76)) > 0.001;
  // 首次启动时 renderer 会重新发送保存的 y 偏好；它不应覆盖已经从磁盘恢复的手动窗口坐标。
  // 只有现存窗口收到用户的 y 调整时，才清除手动 bounds 并切回比例定位。
  const resetManualBounds = yChanged && desktopLyricsWindow && !desktopLyricsWindow.isDestroyed();
  if (resetManualBounds) clearDesktopLyricsUserBounds();
  if (desktopLyricsWindow && !desktopLyricsWindow.isDestroyed()) {
    if (resetManualBounds) {
      positionDesktopLyricsWindow(state, { force: true });
    }
    applyDesktopLyricsMouseBehavior();
    sendDesktopLyricsState();
    return desktopLyricsWindow;
  }

  const win = new BrowserWindow({
    width: 920,
    height: 190,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: false,
    resizable: false,
    movable: true,
    focusable: false,
    skipTaskbar: true,
    // WS_EX_TOOLWINDOW keeps this auxiliary window out of Shell previews after show/restore.
    type: 'toolbar',
    show: false,
    title: 'Mineradio Desktop Lyrics',
    webPreferences: {
      preload: path.join(__dirname, 'overlay-preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      backgroundThrottling: true,
    },
  });
  desktopLyricsWindow = win;
  desktopLyricsWindowGeometrySignature = '';
  desktopLyricsHotBounds = null;
  try {
    win.setAlwaysOnTop(true, 'screen-saver');
    win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  } catch (e) {
    console.warn('Desktop lyrics topmost setup skipped:', e.message);
  }
  startDesktopLyricsMousePoller();
  applyDesktopLyricsMouseBehavior();
  positionDesktopLyricsWindow(state, { force: !!resetManualBounds || !desktopLyricsUserBounds });

  /**
   * 页面加载完成后只为当前歌词窗口发送状态。
   * @returns {void}
   */
  function sendOwnedDesktopLyricsState() {
    if (desktopLyricsWindow !== win || win.isDestroyed()) return;
    sendDesktopLyricsWindowGeometry(true);
    sendDesktopLyricsState(true);
  }

  /**
   * 仅由当前歌词窗口释放全局句柄，旧实例关闭不能覆盖替代窗口。
   * 窗口崩溃或被意外关闭时同步终止中键轮询子进程，避免孤儿 PowerShell 进程残留空转。
   * @returns {void}
   */
  function releaseOwnedDesktopLyricsWindow() {
    if (desktopLyricsWindow !== win) return;
    if (desktopLyricsRecovery) desktopLyricsRecovery.dispose();
    desktopLyricsRecovery = null;
    desktopLyricsWindow = null;
    stopDesktopLyricsMousePoller();
    desktopLyricsMouseIgnored = null;
    desktopLyricsMouseForwarded = null;
    desktopLyricsLastStateSignature = '';
    desktopLyricsHotBounds = null;
    desktopLyricsWindowGeometrySignature = '';
  }

  function resetOwnedDesktopLyricsHotBounds() {
    if (desktopLyricsWindow !== win) return;
    desktopLyricsHotBounds = null;
  }

  /**
   * 只记录当前歌词窗口的用户移动结果。
   * @returns {void}
   */
  function rememberOwnedDesktopLyricsBounds() {
    if (desktopLyricsWindow !== win) return;
    rememberDesktopLyricsBounds();
  }

  desktopLyricsRecovery = createDesktopLyricsRecovery(win, {
    isCurrent: () => desktopLyricsWindow === win && desktopLyricsStateCache.enabled
      && !appQuitting && !gpuGuardRelaunching,
    syncState: sendOwnedDesktopLyricsState,
    url: overlayUrl('desktop-lyrics.html'),
  });
  win.webContents.on('did-start-loading', resetOwnedDesktopLyricsHotBounds);
  win.on('close', rememberOwnedDesktopLyricsBounds);
  win.on('closed', releaseOwnedDesktopLyricsWindow);
  win.on('moved', () => {
    sendDesktopLyricsWindowGeometry();
    rememberOwnedDesktopLyricsBounds();
  });
  desktopLyricsRecovery.load();
  return win;
}

/**
 * 关闭桌面歌词窗口和轮询进程，并释放歌词及节奏图状态。
 * @param {{broadcast?: boolean}=} options 是否向主 renderer 广播关闭状态。
 * @returns {void}
 */
function closeDesktopLyricsWindow(options = {}) {
  const broadcast = options.broadcast !== false;
  if (desktopLyricsRecovery) desktopLyricsRecovery.dispose();
  desktopLyricsRecovery = null;
  desktopLyricsStateCache.setEnabled(false);
  desktopLyricsPointerCapture = false;
  desktopLyricsMouseIgnored = null;
  desktopLyricsMouseForwarded = null;
  desktopLyricsLastStateSignature = '';
  desktopLyricsHotBounds = null;
  desktopLyricsWindowGeometrySignature = '';
  stopDesktopLyricsMousePoller();
  if (desktopLyricsWindow && !desktopLyricsWindow.isDestroyed()) {
    rememberDesktopLyricsBounds({ force: true });
    sendDesktopLyricsState();
    desktopLyricsWindow.close();
  }
  desktopLyricsWindow = null;
  if (broadcast) broadcastDesktopLyricsEnabledState(false);
}

/** @returns {void} 解锁、唤醒或显示器变化后恢复歌词合成表面，不重载播放器。 */
function refreshDesktopLyricsWindow() {
  if (desktopLyricsRecovery) desktopLyricsRecovery.show();
}

function nativeWindowHandleDecimal(win) {
  const handle = win.getNativeWindowHandle();
  if (process.arch === 'x64') return handle.readBigUInt64LE(0).toString();
  return String(handle.readUInt32LE(0));
}

function attachWallpaperToWorkerW(win) {
  if (process.platform !== 'win32' || !win || win.isDestroyed()) return;
  const hwnd = nativeWindowHandleDecimal(win);
  const script = `
$ErrorActionPreference = "Stop"
if (-not ("MineradioNativeWin" -as [type])) {
Add-Type @"
using System;
using System.Runtime.InteropServices;
public class MineradioNativeWin {
  public delegate bool EnumWindowsProc(IntPtr hWnd, IntPtr lParam);
  [DllImport("user32.dll", SetLastError=true)] public static extern IntPtr FindWindow(string lpClassName, string lpWindowName);
  [DllImport("user32.dll", SetLastError=true)] public static extern IntPtr FindWindowEx(IntPtr parent, IntPtr childAfter, string className, string windowName);
  [DllImport("user32.dll", SetLastError=true)] public static extern bool EnumWindows(EnumWindowsProc lpEnumFunc, IntPtr lParam);
  [DllImport("user32.dll", SetLastError=true)] public static extern IntPtr SetParent(IntPtr hWndChild, IntPtr hWndNewParent);
  [DllImport("user32.dll", SetLastError=true)] public static extern bool SetWindowPos(IntPtr hWnd, IntPtr hWndInsertAfter, int X, int Y, int cx, int cy, uint uFlags);
  [DllImport("user32.dll", SetLastError=true)] public static extern IntPtr SendMessageTimeout(IntPtr hWnd, uint Msg, IntPtr wParam, IntPtr lParam, uint fuFlags, uint uTimeout, out IntPtr lpdwResult);
}
"@
}
$progman = [MineradioNativeWin]::FindWindow("Progman", $null)
$result = [IntPtr]::Zero
[MineradioNativeWin]::SendMessageTimeout($progman, 0x052C, [IntPtr]::Zero, [IntPtr]::Zero, 0, 1000, [ref]$result) | Out-Null
$script:workerw = [IntPtr]::Zero
$enum = [MineradioNativeWin+EnumWindowsProc]{
  param([IntPtr]$top, [IntPtr]$param)
  $shell = [MineradioNativeWin]::FindWindowEx($top, [IntPtr]::Zero, "SHELLDLL_DefView", $null)
  if ($shell -ne [IntPtr]::Zero) {
    $script:workerw = [MineradioNativeWin]::FindWindowEx([IntPtr]::Zero, $top, "WorkerW", $null)
  }
  return $true
}
[MineradioNativeWin]::EnumWindows($enum, [IntPtr]::Zero) | Out-Null
if ($script:workerw -eq [IntPtr]::Zero) { $script:workerw = $progman }
$target = [IntPtr]::new([Int64]${hwnd})
[MineradioNativeWin]::SetParent($target, $script:workerw) | Out-Null
[MineradioNativeWin]::SetWindowPos($target, [IntPtr]::Zero, 0, 0, 0, 0, 0x0013) | Out-Null
`;
  execFile('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', script], {
    windowsHide: true,
    timeout: 5000,
  }, (error) => {
    if (error) console.warn('Wallpaper WorkerW attach failed:', error.message);
  });
}

function positionWallpaperWindow() {
  if (!wallpaperWindow || wallpaperWindow.isDestroyed()) return;
  const bounds = screen.getPrimaryDisplay().bounds;
  wallpaperWindow.setBounds(bounds, false);
}

/**
 * 将当前壁纸状态发送到壁纸 renderer。
 * @returns {void}
 */
function sendWallpaperState() {
  if (!wallpaperWindow || wallpaperWindow.isDestroyed()) return;
  wallpaperWindow.webContents.send('mineradio-wallpaper-state', wallpaperStateCache.value);
}

/**
 * 启用或更新壁纸窗口，并缓存当前完整壁纸状态。
 * @param {object} payload renderer 提供的当前壁纸状态。
 * @returns {Electron.BrowserWindow} 壁纸窗口。
 */
function createWallpaperWindow(payload = {}) {
  wallpaperStateCache.setEnabled(true, payload);
  if (wallpaperWindow && !wallpaperWindow.isDestroyed()) {
    positionWallpaperWindow();
    sendWallpaperState();
    return wallpaperWindow;
  }
  const bounds = screen.getPrimaryDisplay().bounds;
  const win = new BrowserWindow({
    ...bounds,
    frame: false,
    transparent: false,
    backgroundColor: '#050608',
    hasShadow: false,
    resizable: false,
    movable: false,
    focusable: false,
    skipTaskbar: true,
    show: false,
    title: 'Mineradio Wallpaper',
    webPreferences: {
      preload: path.join(__dirname, 'overlay-preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      backgroundThrottling: true,
    },
  });
  wallpaperWindow = win;
  win.setIgnoreMouseEvents(true, { forward: true });

  /**
   * 仅显示并挂载仍持有全局槽位的壁纸窗口。
   * @returns {void}
   */
  function showOwnedWallpaperWindow() {
    if (wallpaperWindow !== win || win.isDestroyed()) return;
    positionWallpaperWindow();
    win.showInactive();
    attachWallpaperToWorkerW(win);
    sendWallpaperState();
  }

  /**
   * 页面加载完成后只为当前壁纸窗口发送状态。
   * @returns {void}
   */
  function sendOwnedWallpaperState() {
    if (wallpaperWindow !== win || win.isDestroyed()) return;
    sendWallpaperState();
  }

  /**
   * 仅由当前壁纸窗口释放全局句柄，旧实例关闭不能覆盖替代窗口。
   * @returns {void}
   */
  function releaseOwnedWallpaperWindow() {
    if (wallpaperWindow !== win) return;
    wallpaperWindow = null;
  }

  /**
   * 记录壁纸页面加载失败原因。
   * @param {Error} error 加载错误。
   * @returns {void}
   */
  function reportWallpaperLoadFailure(error) {
    console.warn('Wallpaper load failed:', error.message);
  }

  win.once('ready-to-show', showOwnedWallpaperWindow);
  win.webContents.once('did-finish-load', sendOwnedWallpaperState);
  win.on('closed', releaseOwnedWallpaperWindow);
  win.loadURL(overlayUrl('wallpaper.html')).catch(reportWallpaperLoadFailure);
  return win;
}

/**
 * 关闭壁纸窗口并释放封面等重载荷状态。
 * @returns {void}
 */
function closeWallpaperWindow() {
  wallpaperStateCache.setEnabled(false);
  if (wallpaperWindow && !wallpaperWindow.isDestroyed()) {
    sendWallpaperState();
    wallpaperWindow.close();
  }
  wallpaperWindow = null;
}

function normalizeMiniPlayerMode(value) {
  return value === 'compact' ? 'compact' : 'standard';
}

function miniPlayerSize(mode) {
  return normalizeMiniPlayerMode(mode) === 'compact'
    ? { width: COMPACT_MINI_PLAYER_WIDTH, height: COMPACT_MINI_PLAYER_HEIGHT }
    : { width: MINI_PLAYER_WIDTH, height: MINI_PLAYER_HEIGHT };
}

function miniPlayerModeForWindow(win) {
  return normalizeMiniPlayerMode(win ? miniPlayerWindowModes.get(win) : miniPlayerMode);
}

function miniPlayerDefaultBounds(mode) {
  const size = miniPlayerSize(mode);
  const referenceBounds = mainWindow && !mainWindow.isDestroyed()
    ? mainWindow.getBounds()
    : screen.getPrimaryDisplay().bounds;
  const display = screen.getDisplayMatching(referenceBounds) || screen.getPrimaryDisplay();
  const workArea = display.workArea;
  return {
    x: workArea.x + workArea.width - size.width - MINI_PLAYER_MARGIN,
    y: workArea.y + workArea.height - size.height - MINI_PLAYER_MARGIN,
    width: size.width,
    height: size.height,
  };
}

function clampMiniPlayerBounds(bounds, mode) {
  const size = miniPlayerSize(mode);
  const source = bounds || miniPlayerDefaultBounds(mode);
  const display = screen.getDisplayMatching(source) || screen.getPrimaryDisplay();
  const workArea = display.workArea;
  return {
    x: Math.round(Math.max(workArea.x, Math.min(source.x, workArea.x + workArea.width - size.width))),
    y: Math.round(Math.max(workArea.y, Math.min(source.y, workArea.y + workArea.height - size.height))),
    width: size.width,
    height: size.height,
  };
}

/**
 * 根据迷你窗口距离显示器左右工作区边缘的空间决定展开方向。
 * 右侧可用空间更少时返回 left，让完整控制栏向封面左侧展开；其余位置保持向右展开。
 * @param {{x:number,y:number,width:number,height:number}} bounds 当前迷你窗口边界。
 * @returns {'left'|'right'} 标准迷你播放器的展开方向。
 */
function miniPlayerExpandDirectionForBounds(bounds) {
  const source = bounds || miniPlayerDefaultBounds('standard');
  const display = screen.getDisplayMatching(source) || screen.getPrimaryDisplay();
  const workArea = display && display.workArea ? display.workArea : { x: 0, width: 0 };
  const width = Number.isFinite(Number(source.width)) ? Number(source.width) : MINI_PLAYER_WIDTH;
  const leftSpace = Number(source.x) - Number(workArea.x || 0);
  const rightSpace = Number(workArea.x || 0) + Number(workArea.width || 0) - (Number(source.x) + width);
  return rightSpace < leftSpace ? 'left' : 'right';
}

/**
 * 从持久化边界中恢复显式方向；旧设置没有方向字段时按校正后的窗口位置生成一次默认值。
 * @param {{x:number,y:number,width:number,height:number,expandDirection?:unknown}|null} bounds 标准迷你播放器边界。
 * @returns {'left'|'right'} 可直接用于布局和后续持久化的方向。
 */
function miniPlayerExpandDirectionFromBoundsState(bounds) {
  if (bounds && (bounds.expandDirection === 'left' || bounds.expandDirection === 'right')) {
    return bounds.expandDirection;
  }
  return miniPlayerExpandDirectionForBounds(bounds);
}

/**
 * 读取标准迷你播放器当前显式展开方向。拖动换边后优先保留会话写入的方向，
 * 避免按补偿后的透明窗口边界重新计算并把封面推回旧侧。
 * @param {Electron.BrowserWindow} win 当前迷你播放器窗口。
 * @returns {'left'|'right'} 当前标准迷你播放器展开方向。
 */
function miniPlayerExpandDirectionForWindow(win) {
  const cached = win ? miniPlayerExpandDirections.get(win) : '';
  if (cached === 'left' || cached === 'right') return cached;
  const next = miniPlayerExpandDirectionFromBoundsState(win && !win.isDestroyed() ? win.getBounds() : null);
  if (win) miniPlayerExpandDirections.set(win, next);
  return next;
}

/**
 * 选择本次封面拖动应使用的显示器工作区。按累计逻辑封面矩形而非已夹紧窗口判断，
 * 封面大部分进入相邻显示器后即可切换目标工作区，不会被旧屏边缘持续吞掉增量。
 * @param {{coverX:number,coverY:number}} session 当前封面拖动会话。
 * @param {number} dx 本次水平增量。
 * @param {number} dy 本次垂直增量。
 * @returns {{x:number,y:number,width:number,height:number}} 目标显示器工作区。
 */
function miniPlayerCoverDragWorkArea(session, dx, dy) {
  const display = screen.getDisplayMatching({
    x: Math.round(session.coverX + dx),
    y: Math.round(session.coverY + dy),
    width: MINI_PLAYER_COVER_SIZE,
    height: MINI_PLAYER_COVER_SIZE,
  }) || screen.getPrimaryDisplay();
  return display.workArea;
}

/**
 * 生成封面拖动使用的虚拟桌面工作区。跨显示器时只在整个桌面边缘夹紧，
 * 不把窗口强行吸回某一块显示器，避免封面经过屏幕接缝时跳动。
 * @returns {{x:number,y:number,width:number,height:number}} 所有显示器工作区的外接矩形。
 */
function miniPlayerCoverDragClampWorkArea() {
  const displays = typeof screen.getAllDisplays === 'function' ? screen.getAllDisplays() : [];
  const areas = displays
    .map(display => display && display.workArea)
    .filter(area => area && Number.isFinite(Number(area.x)) && Number.isFinite(Number(area.y))
      && Number.isFinite(Number(area.width)) && Number.isFinite(Number(area.height))
      && Number(area.width) > 0 && Number(area.height) > 0);
  if (!areas.length) return screen.getPrimaryDisplay().workArea;
  const left = Math.min(...areas.map(area => Number(area.x)));
  const top = Math.min(...areas.map(area => Number(area.y)));
  const right = Math.max(...areas.map(area => Number(area.x) + Number(area.width)));
  const bottom = Math.max(...areas.map(area => Number(area.y) + Number(area.height)));
  return { x: left, y: top, width: right - left, height: bottom - top };
}

/**
 * 推进当前迷你文档的拖动代际；renderer 重载前先推进，迟到的旧 IPC 就不能复用新页面会话。
 * @returns {number} 当前有效的正整数代际。
 */
function advanceMiniPlayerCoverDragGeneration() {
  if (!Number.isSafeInteger(miniPlayerCoverDragGeneration)
    || miniPlayerCoverDragGeneration >= Number.MAX_SAFE_INTEGER) {
    miniPlayerCoverDragGeneration = 1;
  } else {
    miniPlayerCoverDragGeneration += 1;
  }
  miniPlayerCoverDragSession = null;
  // renderer 重载会让旧的 moved 事件迟到；清掉原生移动标记，避免它把新页面状态误写入设置。
  miniPlayerUserMovePending = false;
  return miniPlayerCoverDragGeneration;
}

/**
 * 在显示器拓扑改变后校正迷你播放器；拖动尚未结束时保留封面锚点，避免系统事件抢走指针位移。
 * @param {{x:number,y:number,layout?:'collapsed'|'expanded'}=} anchorOverride 拖动结束时保存的封面屏幕锚点。
 * @returns {void}
 */
function reconcileMiniPlayerAfterDisplayTopology(anchorOverride) {
  const win = miniPlayerWindow;
  if (!win || win.isDestroyed()) {
    miniPlayerDisplayTopologyDirty = false;
    return;
  }
  if (miniPlayerCoverDragSession || miniPlayerUserMovePending) {
    miniPlayerDisplayTopologyDirty = true;
    return;
  }
  miniPlayerDisplayTopologyDirty = false;
  const mode = miniPlayerModeForWindow(win);
  if (mode !== 'standard') {
    positionMiniPlayerWindow();
    return;
  }
  try {
    const bounds = win.getBounds();
    const storedBounds = miniPlayerUserBoundsByMode.standard;
    const currentDirection = miniPlayerExpandDirectionForWindow(win);
    const rememberedLayout = miniPlayerCoverLayouts.get(win);
    const layout = anchorOverride && (anchorOverride.layout === 'expanded' || anchorOverride.layout === 'collapsed')
      ? anchorOverride.layout
      : rememberedLayout === 'expanded' ? 'expanded' : 'collapsed';
    miniPlayerCoverLayouts.set(win, layout);
    const coverAnchor = anchorOverride && Number.isFinite(anchorOverride.x) && Number.isFinite(anchorOverride.y)
      ? { x: anchorOverride.x, y: anchorOverride.y }
      : miniPlayerCoverBounds(bounds, currentDirection, layout);
    // 用真实封面锚点重算方向；只移动透明窗口，避免拓扑变化时封面横跳。
    const session = beginMiniPlayerCoverDrag({
      bounds,
      direction: currentDirection,
      anchor: coverAnchor,
      layout,
    });
    const workArea = miniPlayerCoverDragWorkArea(session, 0, 0);
    const result = updateMiniPlayerCoverDrag(
      session,
      0,
      0,
      workArea,
      miniPlayerCoverDragClampWorkArea(),
    );
    const nextBounds = result.bounds;
    const direction = result.direction;
    if (nextBounds.x !== bounds.x || nextBounds.y !== bounds.y) win.setBounds(nextBounds, false);
    miniPlayerExpandDirections.set(win, direction);
    miniPlayerUserBoundsByMode.standard = { ...nextBounds, expandDirection: direction };
    if (storedBounds && (storedBounds.x !== nextBounds.x
      || storedBounds.y !== nextBounds.y
      || storedBounds.expandDirection !== direction)) {
      persistMiniPlayerUserBounds({ ...nextBounds, expandDirection: direction }, mode);
    }
    sendMiniPlayerState();
  } catch (error) {
    // 拓扑变化期间原生窗口可能短暂不可写；保留 dirty 标记，让下一次系统事件重试。
    miniPlayerDisplayTopologyDirty = true;
    console.warn('Mini player topology reconcile skipped:', error.message);
    return;
  }
}

/**
 * 处理显示器增删或参数变化；用户拖动/原生移动期间只记脏，结束后再校正。
 * @returns {void}
 */
function handleMiniPlayerDisplayTopologyChanged() {
  if (!miniPlayerWindow || miniPlayerWindow.isDestroyed()) {
    miniPlayerDisplayTopologyDirty = false;
    return;
  }
  if (miniPlayerCoverDragSession || miniPlayerUserMovePending) {
    miniPlayerDisplayTopologyDirty = true;
    return;
  }
  reconcileMiniPlayerAfterDisplayTopology();
}

/**
 * 校验 renderer 附带的封面拖动锚点与代际。缺失元数据代表旧的无锚点调用，
 * 但一旦提供对象就必须完整、可排序且只包含当前拖动所需的字段。
 * @param {unknown} value IPC 附带的拖动元数据。
 * @returns {{generation:number,anchor?:{x:number,y:number},layout?:'collapsed'|'expanded'}|null} 已确认的元数据。
 */
function normalizeMiniPlayerCoverDragMeta(value) {
  if (value === undefined || value === null) return null;
  if (typeof value !== 'object' || Array.isArray(value)) {
    throw new TypeError('dragMeta 必须是对象');
  }
  if (!Number.isSafeInteger(value.generation) || value.generation <= 0) {
    throw new TypeError('dragMeta.generation 必须是正整数');
  }
  const result = { generation: value.generation };
  if (value.anchor !== undefined && value.anchor !== null) {
    if (typeof value.anchor !== 'object' || Array.isArray(value.anchor)) {
      throw new TypeError('dragMeta.anchor 必须是坐标对象');
    }
    if (typeof value.anchor.x !== 'number' || !Number.isFinite(value.anchor.x)
      || typeof value.anchor.y !== 'number' || !Number.isFinite(value.anchor.y)) {
      throw new TypeError('dragMeta.anchor 必须是有限坐标');
    }
    result.anchor = { x: value.anchor.x, y: value.anchor.y };
  }
  if (value.layout !== undefined && value.layout !== null) {
    if (value.layout !== 'collapsed' && value.layout !== 'expanded') {
      throw new RangeError('dragMeta.layout 必须是 collapsed 或 expanded');
    }
    result.layout = value.layout;
  }
  return result;
}

/**
 * 生成迷你播放器坐标签名，用于区分用户拖动、程序校正和重复持久化。
 * @param {{x:number, y:number}} bounds 窗口坐标。
 * @returns {string} 取整后的坐标签名。
 */
function miniPlayerBoundsSignature(bounds) {
  if (!bounds) return '';
  const direction = bounds.expandDirection === 'left' || bounds.expandDirection === 'right'
    ? `|${bounds.expandDirection}`
    : '';
  return `${Math.round(bounds.x)}|${Math.round(bounds.y)}${direction}`;
}

/**
 * 读取并校正已保存的迷你播放器坐标。非法设置直接忽略，不改变当前默认定位。
 * @param {unknown} value 设置文件中的坐标值。
 * @param {'standard'|'compact'} mode 迷你播放器样式。
 * @returns {{x:number, y:number, width:number, height:number}|null} 当前显示器内的固定尺寸坐标。
 */
function savedMiniPlayerBounds(value, mode) {
  if (!value || typeof value !== 'object') return null;
  if (typeof value.x !== 'number' || !Number.isFinite(value.x)) return null;
  if (typeof value.y !== 'number' || !Number.isFinite(value.y)) return null;
  const normalizedMode = normalizeMiniPlayerMode(mode);
  const size = miniPlayerSize(normalizedMode);
  const nextBounds = clampMiniPlayerBounds({ x: value.x, y: value.y, ...size }, normalizedMode);
  if (normalizedMode !== 'standard') return nextBounds;
  return {
    ...nextBounds,
    expandDirection: miniPlayerExpandDirectionFromBoundsState({
      ...nextBounds,
      expandDirection: value.expandDirection,
    }),
  };
}

/**
 * 保存用户迷你播放器坐标。同一位置只写入一次，避免拖动结束或系统事件重复落盘。
 * @param {{x:number, y:number, width?:number, height?:number}} bounds 用户或系统校正后的坐标。
 * @param {'standard'|'compact'} mode 迷你播放器样式。
 * @returns {{x:number, y:number, width:number, height:number}} 实际保存的工作区内坐标。
 */
function persistMiniPlayerUserBounds(bounds, mode) {
  const normalizedMode = normalizeMiniPlayerMode(mode);
  const nextBounds = clampMiniPlayerBounds(bounds, normalizedMode);
  const storedBounds = normalizedMode === 'standard'
    ? { ...nextBounds, expandDirection: miniPlayerExpandDirectionFromBoundsState(bounds) }
    : nextBounds;
  const signature = miniPlayerBoundsSignature(storedBounds);
  miniPlayerUserBoundsByMode[normalizedMode] = storedBounds;
  if (signature === miniPlayerSavedBoundsSignatures[normalizedMode]) return nextBounds;
  const settingKey = normalizedMode === 'compact' ? 'miniPlayerCompactBounds' : 'miniPlayerBounds';
  const settingValue = normalizedMode === 'standard'
    ? { x: storedBounds.x, y: storedBounds.y, expandDirection: storedBounds.expandDirection }
    : { x: storedBounds.x, y: storedBounds.y };
  writeDesktopShellSettings({ [settingKey]: settingValue });
  miniPlayerSavedBoundsSignatures[normalizedMode] = signature;
  return storedBounds;
}

/**
 * 标记用户开始手动拖动迷你播放器。Electron 的 will-move 不会由 setBounds 触发。
 * @param {BrowserWindow} win 即将被用户手动移动的迷你播放器窗口。
 * @returns {void}
 * @see https://www.electronjs.org/docs/latest/api/browser-window#event-will-move-macos-windows
 */
function beginMiniPlayerUserMove(win) {
  if (miniPlayerWindow !== win || win.isDestroyed()) return;
  miniPlayerCoverDragSession = null;
  miniPlayerUserMovePending = true;
}

/**
 * 在用户拖动结束后保存坐标。没有 will-move 标记的程序移动事件直接忽略。
 * @param {BrowserWindow} win 触发移动完成事件的迷你播放器窗口。
 * @returns {void}
 */
function handleMiniPlayerMoved(win) {
  if (miniPlayerWindow !== win || win.isDestroyed() || !miniPlayerUserMovePending) return;
  miniPlayerUserMovePending = false;
  const mode = miniPlayerModeForWindow(win);
  const bounds = win.getBounds();
  if (mode === 'standard') {
    const direction = miniPlayerExpandDirectionForBounds(bounds);
    miniPlayerExpandDirections.set(win, direction);
    persistMiniPlayerUserBounds({ ...bounds, expandDirection: direction }, mode);
  } else {
    persistMiniPlayerUserBounds(bounds, mode);
  }
  sendMiniPlayerState();
  if (typeof miniPlayerDisplayTopologyDirty !== 'undefined' && miniPlayerDisplayTopologyDirty) {
    reconcileMiniPlayerAfterDisplayTopology();
  }
}

/**
 * 把迷你播放器放回默认或用户坐标。程序定位前清除未完成的用户拖动标记。
 * @returns {void}
 */
function positionMiniPlayerWindow() {
  if (!miniPlayerWindow || miniPlayerWindow.isDestroyed()) return;
  const mode = miniPlayerModeForWindow(miniPlayerWindow);
  const storedBounds = miniPlayerUserBoundsByMode[mode];
  const nextBounds = clampMiniPlayerBounds(storedBounds || miniPlayerDefaultBounds(mode), mode);
  miniPlayerUserMovePending = false;
  miniPlayerCoverDragSession = null;
  miniPlayerWindow.setBounds(nextBounds, false);
  if (mode === 'standard') {
    const direction = miniPlayerExpandDirectionFromBoundsState({
      ...nextBounds,
      expandDirection: storedBounds && storedBounds.expandDirection,
    });
    miniPlayerExpandDirections.set(miniPlayerWindow, direction);
    if (storedBounds) persistMiniPlayerUserBounds({ ...nextBounds, expandDirection: direction }, mode);
  } else if (storedBounds) {
    persistMiniPlayerUserBounds(nextBounds, mode);
  }
  sendMiniPlayerState();
}

/**
 * 把主进程缓存的迷你播放器状态按字段增量发送给迷你 renderer。
 * @param {boolean} force 是否忽略上次发送快照并发送完整状态。
 * @returns {void}
 */
function sendMiniPlayerState(force = false) {
  const win = miniPlayerWindow;
  if (!win || win.isDestroyed() || win.webContents.isDestroyed()) return;
  const includeCover = miniPlayerModeForWindow(win) === 'standard';
  const state = miniPlayerStateCache.value;
  const visual = state.visual || {};
  const visualSignature = JSON.stringify(visual);
  const themeVars = state.themeVars || {};
  const next = {
    themeVars,
    themeSignature: miniPlayerThemeSignature(themeVars),
    title: state.title || 'Mineradio',
    artist: state.artist || '',
    playing: !!state.playing,
    hasTrack: !!state.hasTrack,
    desktopLyrics: state.desktopLyrics === true,
    metaSignature: state.metaSignature || '',
    uiLanguage: state.uiLanguage === 'en' ? 'en' : 'zh-CN',
  };
  if (includeCover) {
    next.cover = state.cover || '';
    next.pulse = Number.isFinite(state.pulse) ? state.pulse : 0;
    next.visual = visual;
    next.visualSignature = visualSignature;
    next.expandDirection = miniPlayerExpandDirectionForWindow(win);
    // renderer 重载后会从这份种子继续递增，迟到的旧拖动请求不会和新页面复用同一代际。
    next.dragGeneration = miniPlayerCoverDragGeneration;
  }
  const previous = miniPlayerLastSentState;
  const patch = {};
  let changed = false;
  const metadataChanged = force || !previous
    || next.metaSignature !== previous.metaSignature
    || next.title !== previous.title
    || next.artist !== previous.artist
    || (includeCover && next.cover !== previous.cover);
  if (metadataChanged) {
    patch.title = next.title;
    patch.artist = next.artist;
    if (includeCover) patch.cover = next.cover;
    changed = true;
  }
  if (force || !previous || next.playing !== previous.playing) {
    patch.playing = next.playing;
    changed = true;
  }
  if (force || !previous || next.hasTrack !== previous.hasTrack) {
    patch.hasTrack = next.hasTrack;
    changed = true;
  }
  if (force || !previous || next.desktopLyrics !== previous.desktopLyrics) {
    patch.desktopLyrics = next.desktopLyrics;
    changed = true;
  }
  if (force || !previous || next.uiLanguage !== previous.uiLanguage) {
    patch.uiLanguage = next.uiLanguage;
    changed = true;
  }
  // 主题变量整表发：迷你窗口拿到的是最终值，自己不需要知道哪个插件在生效。
  if (force || !previous || next.themeSignature !== previous.themeSignature) {
    patch.themeVars = next.themeVars;
    changed = true;
  }
  if (includeCover && (force || !previous || next.pulse !== previous.pulse)) {
    patch.pulse = next.pulse;
    changed = true;
  }
  if (includeCover && (force || !previous || next.visualSignature !== previous.visualSignature)) {
    patch.visual = next.visual;
    changed = true;
  }
  if (includeCover && (force || !previous || next.expandDirection !== previous.expandDirection)) {
    patch.expandDirection = next.expandDirection;
    changed = true;
  }
  if (includeCover && (force || !previous || next.dragGeneration !== previous.dragGeneration)) {
    patch.dragGeneration = next.dragGeneration;
    changed = true;
  }
  if (!changed) return;
  try {
    win.webContents.send('mineradio-mini-player-state', patch);
    miniPlayerLastSentState = next;
  } catch (e) {
    console.warn('Mini player state sync failed:', e.message);
    scheduleMiniPlayerWindowRecovery(win, 'state-sync-failed');
  }
}

/**
 * 判断当前会话是否允许显示迷你播放器；锁屏或休眠期间必须保持关闭。
 * @returns {boolean} 功能启用、主窗口隐藏且恢复会话未暂停时返回 true。
 */
function shouldShowMiniPlayer() {
  return !!(
    !miniPlayerRecoverySession.paused
    && miniPlayerEnabled
    && miniPlayerActive
    && mainWindow
    && !mainWindow.isDestroyed()
    && (mainWindow.isMinimized() || !mainWindow.isVisible())
  );
}

function stopMiniPlayerRecoveryTimer() {
  if (!miniPlayerRecoveryTimer) return;
  clearTimeout(miniPlayerRecoveryTimer);
  miniPlayerRecoveryTimer = null;
}

function stopMiniPlayerRecreateTimer() {
  if (!miniPlayerRecreateTimer) return;
  clearTimeout(miniPlayerRecreateTimer);
  miniPlayerRecreateTimer = null;
}

function stopMiniPlayerPrewarmTimer() {
  if (!miniPlayerPrewarmTimer) return;
  clearTimeout(miniPlayerPrewarmTimer);
  miniPlayerPrewarmTimer = null;
}

function scheduleMiniPlayerRecovery(delay = MINI_PLAYER_RECOVERY_INTERVAL) {
  stopMiniPlayerRecoveryTimer();
  if (!shouldShowMiniPlayer()) return;
  miniPlayerRecoveryTimer = setTimeout(() => {
    miniPlayerRecoveryTimer = null;
    if (shouldShowMiniPlayer()) showMiniPlayerWindow();
  }, Math.max(0, Number(delay) || 0));
  if (typeof miniPlayerRecoveryTimer.unref === 'function') miniPlayerRecoveryTimer.unref();
}

/**
 * 恢复迷你播放器的置顶层级。健康窗口只刷新 Z 序，避免恢复轮询重复写原生置顶状态。
 * @param {BrowserWindow} win 当前迷你播放器窗口。
 * @returns {void}
 */
function keepMiniPlayerOnTop(win) {
  if (!win || win.isDestroyed()) return;
  try {
    if (!win.isAlwaysOnTop()) win.setAlwaysOnTop(true, 'screen-saver');
    if (win.isVisible()) win.moveTop();
  } catch (e) {
    console.warn('Mini player topmost recovery skipped:', e.message);
  }
}

/**
 * 销毁指定迷你窗口，并在其仍是当前所有者时释放主进程状态缓存。
 * @param {Electron.BrowserWindow} win 待销毁的迷你播放器窗口。
 * @returns {void}
 */
function destroyMiniPlayerWindowInstance(win) {
  if (!win) return;
  miniPlayerRendererReloadWindows.delete(win);
  if (miniPlayerWindow === win) {
    miniPlayerWindow = null;
    miniPlayerUserMovePending = false;
    miniPlayerCoverDragSession = null;
    miniPlayerCoverDragGeneration = 0;
    miniPlayerDisplayTopologyDirty = false;
    miniPlayerPointerPassthrough = false;
    miniPlayerStateCache.setResident(false);
  }
  miniPlayerLastSentState = null;
  if (win.isDestroyed()) return;
  miniPlayerProgrammaticCloseWindows.add(win);
  win.destroy();
}

/**
 * 安排指定迷你窗口的 renderer 恢复；暂停会话和失去所有权的旧窗口直接忽略。
 * @param {Electron.BrowserWindow} win 触发故障的迷你播放器窗口。
 * @param {string} reason 恢复原因或 renderer 故障标识。
 * @returns {void}
 */
function scheduleMiniPlayerWindowRecovery(win, reason) {
  if (appQuitting || miniPlayerRecoverySession.paused || !win || miniPlayerWindow !== win || miniPlayerProgrammaticCloseWindows.has(win)) return;
  if (miniPlayerRecreateTimer) return;
  if (miniPlayerCrashFailureCount >= MINI_PLAYER_CRASH_RECOVERY_LIMIT) {
    console.warn(`Mini player recovery hit limit (${MINI_PLAYER_CRASH_RECOVERY_LIMIT}); restoring main window: ${reason || 'unknown'}`);
    destroyMiniPlayerWindowInstance(win);
    focusMainWindow();
    return;
  }
  miniPlayerCrashFailureCount += 1;
  const attempt = miniPlayerCrashFailureCount;
  const delay = Math.min(2400, 200 * attempt * attempt);
  console.warn(`Mini player recovery scheduled (attempt ${attempt}, ${delay}ms): ${reason || 'unknown'}`);
  miniPlayerRecreateTimer = setTimeout(() => {
    miniPlayerRecreateTimer = null;
    if (miniPlayerWindow !== win || win.isDestroyed()) {
      if (shouldShowMiniPlayer()) showMiniPlayerWindow();
      return;
    }
    const contents = win.webContents;
    const rendererGone = String(reason || '').startsWith('renderer-gone:');
    if (!contents.isDestroyed() && (rendererGone || contents.isCrashed()) && !miniPlayerRendererReloadWindows.has(win)) {
      try {
        miniPlayerRendererReloadWindows.add(win);
        advanceMiniPlayerCoverDragGeneration();
        contents.reload();
        scheduleMiniPlayerRecovery(800);
        return;
      } catch (e) {
        console.warn('Mini player renderer reload failed:', e.message);
      }
    }
    destroyMiniPlayerWindowInstance(win);
    if (shouldShowMiniPlayer()) showMiniPlayerWindow();
  }, delay);
  if (typeof miniPlayerRecreateTimer.unref === 'function') miniPlayerRecreateTimer.unref();
}

/**
 * 校验迷你播放器主文档 URL，只允许当前本地服务端口与当前样式对应的单一页面。
 * @param {string} value 待校验的文档地址。
 * @param {'standard'|'compact'} mode 当前迷你播放器样式。
 * @returns {boolean} 地址属于当前可信迷你文档时返回 true。
 */
function isTrustedMiniPlayerDocumentUrl(value, mode) {
  try {
    const parsed = new URL(String(value || ''));
    if (parsed.protocol !== 'http:' || parsed.hostname !== '127.0.0.1') return false;
    const expectedPort = Number(mainServerPort || 3000);
    if (Number(parsed.port || 0) !== expectedPort) return false;
    const page = normalizeMiniPlayerMode(mode) === 'compact'
      ? '/mini-player-compact.html'
      : '/mini-player.html';
    return parsed.pathname === page;
  } catch (_error) {
    return false;
  }
}

/**
 * 校验迷你 IPC 是否来自当前窗口、当前主 frame 与当前样式对应的可信本地文档。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件。
 * @returns {boolean} 事件来自当前可信迷你主文档时返回 true。
 */
function isTrustedMiniPlayerFrameSender(event) {
  try {
    if (!event || !event.sender || !miniPlayerWindow || miniPlayerWindow.isDestroyed()) return false;
    if (event.sender !== miniPlayerWindow.webContents) return false;
    if (typeof event.sender.isDestroyed === 'function' && event.sender.isDestroyed()) return false;
    const mode = miniPlayerModeForWindow(miniPlayerWindow);
    const frame = event.senderFrame || null;
    // senderFrame 缺失时无法证明调用来自主 frame；getURL 只代表主文档，不能替代来源身份。
    if (!frame || frame.parent) return false;
    if (event.sender.mainFrame && frame !== event.sender.mainFrame) return false;
    return isTrustedMiniPlayerDocumentUrl(frame.url, mode);
  } catch (_error) {
    return false;
  }
}

/**
 * 校验右键事件是否来自当前迷你窗口的可信主 frame。
 * renderer context-menu 会带 frame；Windows 的 system-context-menu 没有 frame，
 * 此时只回退到当前 mainFrame 或当前文档 URL，不能接受任意缺失来源。
 * @param {Electron.BrowserWindow} win 当前迷你播放器窗口。
 * @param {'standard'|'compact'} mode 当前窗口创建时固定的样式。
 * @param {Electron.WebFrameMain=} frame renderer 传来的右键 frame。
 * @returns {boolean} 可信主 frame 时返回 true。
 */
function isTrustedMiniPlayerMainFrame(win, mode, frame) {
  try {
    if (!win || win.isDestroyed() || miniPlayerWindow !== win || !win.webContents) return false;
    const contents = win.webContents;
    const mainFrame = contents.mainFrame || null;
    if (frame) {
      if (frame.parent) return false;
      if (mainFrame && frame !== mainFrame) return false;
      return isTrustedMiniPlayerDocumentUrl(frame.url, mode);
    }
    if (mainFrame) {
      if (mainFrame.parent) return false;
      return isTrustedMiniPlayerDocumentUrl(mainFrame.url, mode);
    }
    const url = typeof contents.getURL === 'function' ? contents.getURL() : '';
    return isTrustedMiniPlayerDocumentUrl(url, mode);
  } catch (_error) {
    return false;
  }
}

/**
 * 安装迷你窗口导航守卫，阻止 URL 拖放、未来链接或子 frame 把带 preload 的窗口导航到外部页面。
 * @param {Electron.BrowserWindow} win 当前迷你播放器窗口。
 * @param {'standard'|'compact'} mode 当前窗口创建时固定的样式。
 * @returns {void}
 */
function installMiniPlayerNavigationGuard(win, mode) {
  if (!win || !win.webContents || typeof win.webContents.on !== 'function') return;
  win.webContents.on('will-navigate', (event, details, _url, _isInPlace, isMainFrame) => {
    const url = details && typeof details === 'object' ? details.url : String(details || '');
    const fromMainFrame = details && typeof details === 'object' && 'isMainFrame' in details
      ? details.isMainFrame
      : isMainFrame !== false;
    if (fromMainFrame && isTrustedMiniPlayerDocumentUrl(url, mode)) return;
    event.preventDefault();
  });
  win.webContents.on('will-frame-navigate', (event, details) => {
    const url = details && typeof details === 'object' ? details.url : String(details || '');
    const frame = details && typeof details === 'object' ? (details.frame || null) : null;
    if (frame && frame.parent) {
      event.preventDefault();
      return;
    }
    if (details && details.isMainFrame === true && isTrustedMiniPlayerDocumentUrl(url, mode)) return;
    event.preventDefault();
  });
  win.webContents.on('will-redirect', (event, details, _url, _isInPlace, isMainFrame) => {
    const targetUrl = details && typeof details === 'object' ? details.url : String(details || '');
    const fromMainFrame = details && typeof details === 'object' && 'isMainFrame' in details
      ? details.isMainFrame
      : isMainFrame !== false;
    if (fromMainFrame && isTrustedMiniPlayerDocumentUrl(targetUrl, mode)) return;
    event.preventDefault();
  });
}

/**
 * 在迷你播放器上弹出与任务栏托盘完全一致的原生右键菜单：显示播放器、关闭到托盘、迷你播放器开关与样式、
 * 开机自启、退出，每一项都可点。标准和极简两套外壳共用这一份，菜单弹在鼠标当前位置。
 * @param {Electron.BrowserWindow} win 当前迷你播放器窗口。
 * @param {Electron.WebFrameMain=} frame renderer 右键事件所属的主 frame；系统菜单兜底没有该参数。
 * @returns {void}
 */
function showMiniPlayerContextMenu(win, frame) {
  if (!win || win.isDestroyed() || miniPlayerWindow !== win) return;
  const mode = miniPlayerModeForWindow(win);
  if (!isTrustedMiniPlayerMainFrame(win, mode, frame)) return;
  Menu.buildFromTemplate(buildAppContextMenuTemplate()).popup({ window: win });
}

/**
 * 处理 renderer 客户区右键。renderer 事件必须带真实主 frame；缺失 frame 不能先 preventDefault，
 * 否则既不能证明来源，又会把浏览器/桌面原本的右键吞掉。
 * @param {Electron.BrowserWindow} win 当前迷你播放器窗口。
 * @param {'standard'|'compact'} mode 当前窗口创建时固定的样式。
 * @param {Electron.Event} event 右键事件。
 * @param {Electron.ContextMenuParams=} params Electron 右键参数。
 * @returns {boolean} 已接管应用菜单时返回 true。
 */
function handleMiniPlayerRendererContextMenu(win, mode, event, params) {
  const frame = params && params.frame;
  if (!frame || !isTrustedMiniPlayerMainFrame(win, mode, frame)) return false;
  event.preventDefault();
  showMiniPlayerContextMenu(win, frame);
  return true;
}

/**
 * 处理 Windows/Linux 非客户区右键兜底。该事件没有 frame，只能校验当前 webContents 的主 frame。
 * @param {Electron.BrowserWindow} win 当前迷你播放器窗口。
 * @param {'standard'|'compact'} mode 当前窗口创建时固定的样式。
 * @param {Electron.Event} event 系统右键事件。
 * @returns {boolean} 已接管应用菜单时返回 true。
 */
function handleMiniPlayerSystemContextMenu(win, mode, event) {
  if (!isTrustedMiniPlayerMainFrame(win, mode)) return false;
  event.preventDefault();
  showMiniPlayerContextMenu(win);
  return true;
}

/**
 * 在系统休眠期间暂停迷你播放器恢复，避免后台重载或重建 renderer。
 * @returns {void}
 */
function handleMiniPlayerSystemSuspend() {
  miniPlayerRecoverySession.pause('suspend');
}

/**
 * 系统唤醒后解除休眠原因；若屏幕仍锁定则继续保持暂停。
 * @returns {void}
 */
function handleMiniPlayerSystemResume() {
  miniPlayerRecoverySession.resume('suspend', 180);
}

/**
 * 屏幕锁定时暂停迷你播放器恢复，避免锁屏会话继续占用资源。
 * @returns {void}
 */
function handleMiniPlayerScreenLock() {
  miniPlayerRecoverySession.pause('screen');
}

/**
 * 屏幕解锁后解除锁屏原因；若系统仍处于休眠原因则不提前恢复。
 * @returns {void}
 */
function handleMiniPlayerScreenUnlock() {
  miniPlayerRecoverySession.resume('screen', 180);
}

/**
 * 创建当前迷你播放器窗口，并建立只属于该窗口生命周期的状态缓存驻留。
 * @returns {Electron.BrowserWindow} 当前可复用或新创建的迷你播放器窗口。
 */
function createMiniPlayerWindow() {
  if (miniPlayerWindow && !miniPlayerWindow.isDestroyed()) return miniPlayerWindow;
  miniPlayerWindow = null;
  miniPlayerUserMovePending = false;
  miniPlayerCoverDragSession = null;
  miniPlayerCoverDragGeneration = 0;
  miniPlayerDisplayTopologyDirty = false;
  // 新窗口默认参与命中，穿透缓存必须重置，否则新 renderer 的首次上报会被当成重复请求丢掉。
  miniPlayerPointerPassthrough = false;
  miniPlayerStateCache.setResident(false);
  const mode = normalizeMiniPlayerMode(miniPlayerMode);
  const storedBounds = miniPlayerUserBoundsByMode[mode];
  const bounds = clampMiniPlayerBounds(storedBounds || miniPlayerDefaultBounds(mode), mode);
  const win = new BrowserWindow({
    ...bounds,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: true,
    resizable: false,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    movable: true,
    focusable: true,
    skipTaskbar: true,
    // Native tool-window style survives Shell re-enumeration; DeleteTab alone does not.
    type: 'toolbar',
    show: false,
    autoHideMenuBar: true,
    title: 'Mineradio Mini Player',
    icon: APP_ICON_ICO,
    webPreferences: {
      preload: path.join(__dirname, 'mini-player-preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });
  miniPlayerWindow = win;
  miniPlayerWindowModes.set(win, mode);
  if (mode === 'standard') {
    miniPlayerCoverLayouts.set(win, 'collapsed');
    miniPlayerExpandDirections.set(win, miniPlayerExpandDirectionFromBoundsState({
      ...bounds,
      expandDirection: storedBounds && storedBounds.expandDirection,
    }));
  }
  miniPlayerStateCache.setResident(true);
  requestMiniPlayerStateSync();
  keepMiniPlayerOnTop(win);
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  installMiniPlayerNavigationGuard(win, mode);
  win.webContents.on('context-menu', (event, params) => {
    handleMiniPlayerRendererContextMenu(win, mode, event, params);
  });
  // 两套外壳都固定为 `-webkit-app-region: no-drag`，右键由 renderer 客户区统一接管，窗口移动走指针事件 + IPC。
  // 保留 system-context-menu 仅作平台兜底：若宿主仍把某个区域当成非客户区，先校验当前主 frame 再换成应用菜单。
  win.on('system-context-menu', (event) => {
    handleMiniPlayerSystemContextMenu(win, mode, event);
  });
  win.once('ready-to-show', () => {
    if (miniPlayerWindow !== win || win.isDestroyed() || !shouldShowMiniPlayer()) return;
    if (!isTrustedMiniPlayerDocumentUrl(win.webContents.getURL(), mode)) {
      scheduleMiniPlayerWindowRecovery(win, 'untrusted-document');
      return;
    }
    positionMiniPlayerWindow();
    if (win.isMinimized()) win.restore();
    win.showInactive();
    keepMiniPlayerOnTop(win);
    sendMiniPlayerState(true);
    scheduleMiniPlayerRecovery();
  });
  win.webContents.on('did-finish-load', () => {
    if (miniPlayerWindow !== win) return;
    advanceMiniPlayerCoverDragGeneration();
    if (!isTrustedMiniPlayerDocumentUrl(win.webContents.getURL(), mode)) {
      scheduleMiniPlayerWindowRecovery(win, 'untrusted-document');
      return;
    }
    miniPlayerRendererReloadWindows.delete(win);
    miniPlayerCrashFailureCount = 0;
    miniPlayerLastSentState = null;
    if (shouldShowMiniPlayer()) showMiniPlayerWindow();
    else sendMiniPlayerState(true);
  });
  win.webContents.on('did-fail-load', (_event, errorCode, errorDescription, _url, isMainFrame) => {
    if (isMainFrame === false || errorCode === -3) return;
    scheduleMiniPlayerWindowRecovery(win, `load-failed:${errorCode}:${errorDescription}`);
  });
  win.webContents.on('render-process-gone', (_event, details) => {
    scheduleMiniPlayerWindowRecovery(win, `renderer-gone:${details && details.reason || 'unknown'}`);
  });
  win.on('will-move', beginMiniPlayerUserMove.bind(null, win));
  win.on('moved', handleMiniPlayerMoved.bind(null, win));
  win.on('show', () => {
    if (miniPlayerWindow !== win || !shouldShowMiniPlayer()) return;
    keepMiniPlayerOnTop(win);
    scheduleMiniPlayerRecovery();
  });
  win.on('hide', () => {
    if (miniPlayerWindow === win && shouldShowMiniPlayer()) scheduleMiniPlayerRecovery(0);
  });
  win.on('minimize', () => {
    if (miniPlayerWindow === win && shouldShowMiniPlayer()) scheduleMiniPlayerRecovery(0);
  });
  win.on('always-on-top-changed', (_event, isAlwaysOnTop) => {
    if (!isAlwaysOnTop && miniPlayerWindow === win && shouldShowMiniPlayer()) scheduleMiniPlayerRecovery(0);
  });
  win.on('close', (event) => {
    if (appQuitting || miniPlayerProgrammaticCloseWindows.has(win)) return;
    event.preventDefault();
    focusMainWindow();
  });
  /**
   * 在当前窗口意外关闭时释放其状态所有权；旧窗口迟到事件不得清理替代窗口缓存。
   * @returns {void}
   */
  win.on('closed', () => {
    const wasCurrent = miniPlayerWindow === win;
    if (wasCurrent) {
      miniPlayerWindow = null;
      miniPlayerUserMovePending = false;
      miniPlayerCoverDragSession = null;
      miniPlayerPointerPassthrough = false;
      miniPlayerLastSentState = null;
      miniPlayerStateCache.setResident(false);
    }
    if (wasCurrent && !appQuitting && !miniPlayerProgrammaticCloseWindows.has(win) && shouldShowMiniPlayer()) {
      scheduleMiniPlayerRecovery(120);
    }
  });
  const page = mode === 'compact' ? 'mini-player-compact.html' : 'mini-player.html';
  win.loadURL(overlayUrl(page)).catch((e) => {
    console.warn('Mini player load failed:', e.message);
    scheduleMiniPlayerWindowRecovery(win, 'load-rejected');
  });
  return win;
}

/**
 * 显示或恢复迷你播放器。已健康显示时只校正层级，不重复触发显示和状态同步。
 * @returns {void}
 */
function showMiniPlayerWindow() {
  if (!shouldShowMiniPlayer()) {
    stopMiniPlayerRecoveryTimer();
    return;
  }
  // 已经进入迷你模式，预热窗口转为正常生命周期，不能再被丢弃计时器回收。
  stopMiniPlayerPrewarmTimer();
  miniPlayerPrewarmWindow = null;
  const win = createMiniPlayerWindow();
  scheduleMiniPlayerRecovery();
  if (!win || win.isDestroyed() || win.webContents.isDestroyed()) return;
  if (win.webContents.isCrashed()) {
    scheduleMiniPlayerWindowRecovery(win, 'guard-detected-crash');
    return;
  }
  if (win.webContents.isLoadingMainFrame()) return;
  if (!isTrustedMiniPlayerDocumentUrl(win.webContents.getURL(), miniPlayerModeForWindow(win))) {
    // 恢复可能跨过锁屏/休眠暂停边界，显示前再拦一次，避免旧窗口留在外部文档。
    destroyMiniPlayerWindowInstance(win);
    if (shouldShowMiniPlayer()) scheduleMiniPlayerRecovery(120);
    return;
  }
  const wasVisible = win.isVisible();
  const wasMinimized = win.isMinimized();
  if (wasMinimized) win.restore();
  if (!wasVisible || wasMinimized) {
    positionMiniPlayerWindow();
    win.showInactive();
  }
  keepMiniPlayerOnTop(win);
  if (!wasVisible || wasMinimized) sendMiniPlayerState(true);
}

/**
 * 在主窗口恢复后释放迷你播放器。隐藏 BrowserWindow 仍会保留独立渲染进程，
 * 下次进入迷你模式时按当前主进程状态重新创建即可，不需要为不可见窗口常驻内存。
 * @returns {void}
 */
function hideMiniPlayerWindow() {
  closeMiniPlayerWindow();
}

function closeMiniPlayerWindow() {
  stopMiniPlayerRecoveryTimer();
  stopMiniPlayerRecreateTimer();
  stopMiniPlayerPrewarmTimer();
  miniPlayerPrewarmWindow = null;
  const win = miniPlayerWindow;
  if (win) destroyMiniPlayerWindowInstance(win);
  miniPlayerLastSentState = null;
}

/**
 * 计算迷你窗口中心相对主窗口内容区的归一化坐标，供主 renderer 作为收缩动画原点。
 * 越界坐标按 -0.6 ~ 1.6 收敛，异常主窗口尺寸直接返回 null 让 renderer 用默认原点。
 * @returns {{x:number,y:number}|null} 归一化收缩原点。
 */
function miniPlayerTransitionOrigin() {
  if (!mainWindow || mainWindow.isDestroyed()) return null;
  const mode = normalizeMiniPlayerMode(miniPlayerMode);
  const target = clampMiniPlayerBounds(miniPlayerUserBoundsByMode[mode] || miniPlayerDefaultBounds(mode), mode);
  const main = mainWindow.getBounds();
  if (!main || !(Number(main.width) > 0) || !(Number(main.height) > 0)) return null;
  const centerX = Number(target.x) + Number(target.width) / 2;
  const centerY = Number(target.y) + Number(target.height) / 2;
  return {
    x: Math.round(clampNumber((centerX - Number(main.x)) / Number(main.width), -0.6, 1.6, 0.5) * 1000) / 1000,
    y: Math.round(clampNumber((centerY - Number(main.y)) / Number(main.height), -0.6, 1.6, 0.5) * 1000) / 1000,
  };
}

/**
 * 丢弃未被使用的预热窗口。主窗口最终没有进入迷你模式时必须释放，
 * 已经进入迷你模式或窗口已经显示时保持原生命周期，不误关正在服务的窗口。
 * @returns {void}
 */
function discardMiniPlayerPrewarm() {
  stopMiniPlayerPrewarmTimer();
  const win = miniPlayerPrewarmWindow;
  miniPlayerPrewarmWindow = null;
  if (!win || win.isDestroyed()) return;
  if (miniPlayerWindow !== win) return;
  if (shouldShowMiniPlayer() || win.isVisible()) return;
  closeMiniPlayerWindow();
}

/**
 * 主窗口开始收缩动画时预热迷你窗口，让最小化落地时首帧已经就绪，消除冷启动空白间隙。
 * 同时回传收缩动画原点，使主界面朝迷你播放器实际所在的角落收拢。
 * @returns {{ok:boolean,prepared:boolean,enabled:boolean,mode:string,origin:({x:number,y:number}|null),error?:string}} 预热结果与动画原点。
 */
function prepareMiniPlayerTransition() {
  const mode = normalizeMiniPlayerMode(miniPlayerMode);
  if (!mainWindow || mainWindow.isDestroyed()) {
    return { ok: false, prepared: false, enabled: !!miniPlayerEnabled, mode, origin: null, error: 'MAIN_WINDOW_UNAVAILABLE' };
  }
  const result = { ok: true, prepared: false, enabled: !!miniPlayerEnabled, mode, origin: miniPlayerTransitionOrigin() };
  if (!miniPlayerEnabled || miniPlayerRecoverySession.paused) return result;
  // 主窗口已经隐藏或最小化时迷你窗口归正常生命周期管理，不能再挂预热丢弃计时器。
  if (mainWindow.isMinimized() || !mainWindow.isVisible()) return result;
  const existing = miniPlayerWindow && !miniPlayerWindow.isDestroyed() ? miniPlayerWindow : null;
  if (existing && existing.isVisible()) return result;
  const win = existing || createMiniPlayerWindow();
  if (!win || win.isDestroyed()) return result;
  miniPlayerPrewarmWindow = win;
  result.prepared = true;
  stopMiniPlayerPrewarmTimer();
  miniPlayerPrewarmTimer = setTimeout(discardMiniPlayerPrewarm, MINI_PLAYER_PREWARM_TTL);
  if (typeof miniPlayerPrewarmTimer.unref === 'function') miniPlayerPrewarmTimer.unref();
  return result;
}

/**
 * 要求主 renderer 重新发送当前完整歌曲状态。
 * 重新启用功能时主进程缓存为空，必须显式补齐而不能等待下一次播放事件。
 * @returns {void}
 */
function requestMiniPlayerStateSync() {
  if (!mainWindow || mainWindow.isDestroyed() || mainWindow.webContents.isDestroyed()) return;
  mainWindow.webContents.send('mineradio-mini-player-command', { action: 'sync-state' });
}

/**
 * 切换迷你播放器功能并同步持久化、内存状态和窗口生命周期。
 * @param {boolean} enabled 是否启用迷你播放器。
 * @returns {{ok:boolean, miniPlayerEnabled:boolean}} 主进程确认后的开关状态。
 */
function setMiniPlayerEnabled(enabled) {
  miniPlayerEnabled = !!enabled;
  miniPlayerStateCache.setEnabled(miniPlayerEnabled);
  writeDesktopShellSettings({ miniPlayer: miniPlayerEnabled });
  if (miniPlayerEnabled) {
    if (mainWindow && !mainWindow.isDestroyed() && (mainWindow.isMinimized() || !mainWindow.isVisible())) miniPlayerActive = true;
    showMiniPlayerWindow();
  } else {
    miniPlayerActive = false;
    closeMiniPlayerWindow();
  }
  refreshTrayMenu();
  broadcastDesktopShellSettingsChanged();
  return { ok: true, miniPlayerEnabled };
}

function setMiniPlayerMode(mode) {
  const nextMode = normalizeMiniPlayerMode(mode);
  const changed = nextMode !== miniPlayerMode;
  miniPlayerMode = nextMode;
  writeDesktopShellSettings({ miniPlayerMode });
  if (changed) {
    closeMiniPlayerWindow();
    if (shouldShowMiniPlayer()) showMiniPlayerWindow();
  }
  refreshTrayMenu();
  broadcastDesktopShellSettingsChanged();
  return { ok: true, miniPlayerMode };
}

function closeOverlayWindows() {
  miniPlayerActive = false;
  closeDesktopLyricsWindow({ broadcast: false });
  closeWallpaperWindow();
  closeMiniPlayerWindow();
}

const videoExportManager = createVideoExportManager({
  BrowserWindow, ipcMain, dialog,
  getMainWindow: () => mainWindow,
  getMainServerPort: () => mainServerPort,
  trustedMainFrameHandler,
  translate: desktopUiText,
});
videoExportManager.registerIpc();

ipcMain.handle('mineradio-api-session-token', trustedMainFrameHandler(() => API_SESSION_TOKEN));
ipcMain.handle('mineradio-translation-settings-get', trustedMainFrameHandler(() => translationSettings.get()));
ipcMain.handle('mineradio-translation-settings-save', trustedMainFrameHandler((_event, payload) => {
  try { return { ok: true, ...translationSettings.save(payload) }; }
  catch (error) { return { ok: false, message: error.message || '无法保存翻译设置' }; }
}));
ipcMain.handle('mineradio-translation-settings-test', trustedMainFrameHandler(() => testTranslationConfiguration(translationSettings.configuration())));

ipcMain.handle('desktop-window-minimize', trustedMainFrameHandler((event) => {
  getSenderWindow(event)?.minimize();
}));

ipcMain.handle('desktop-window-toggle-maximize', trustedMainFrameHandler((event) => {
  toggleFullscreen(getSenderWindow(event));
}));

ipcMain.handle('desktop-window-toggle-fullscreen', trustedMainFrameHandler((event) => {
  toggleFullscreen(getSenderWindow(event));
}));

ipcMain.handle('desktop-window-exit-fullscreen-windowed', trustedMainFrameHandler((event) => {
  exitFullscreenToWindow(getSenderWindow(event));
}));

ipcMain.handle('desktop-window-get-state', trustedMainFrameHandler((event) => {
  return getWindowState(getSenderWindow(event));
}));

ipcMain.handle('desktop-window-close', trustedMainFrameHandler((event) => {
  getSenderWindow(event)?.close();
}));

ipcMain.handle('mineradio-tray-get-settings', trustedMainFrameHandler(() => {
  return desktopShellSettingsSnapshot();
}));

ipcMain.handle('mineradio-tray-set-close-to-tray', trustedMainFrameHandler((_event, enabled) => {
  return setCloseToTrayEnabled(enabled);
}));

ipcMain.handle('mineradio-startup-set-enabled', trustedMainFrameHandler((_event, enabled) => {
  const result = setStartupEnabled(!!enabled);
  refreshTrayMenu();
  return result;
}));

ipcMain.handle('mineradio-mini-player-set-enabled', trustedMainFrameHandler((_event, enabled) => {
  return setMiniPlayerEnabled(enabled);
}));

ipcMain.handle('mineradio-mini-player-set-mode', trustedMainFrameHandler((_event, mode) => {
  return setMiniPlayerMode(mode);
}));

ipcMain.handle('mineradio-mini-player-prepare-transition', trustedMainFrameHandler(() => {
  return prepareMiniPlayerTransition();
}));

/**
 * 接收主 renderer 的迷你播放器状态补丁；禁用期间确认但不保留补丁。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件。
 * @param {unknown} payload 增量状态补丁。
 * @returns {{ok:boolean, ignored?:boolean, error?:string}} 补丁处理结果。
 */
function handleMiniPlayerStateUpdate(event, payload) {
  if (!mainWindow || mainWindow.isDestroyed() || event.sender !== mainWindow.webContents) {
    return { ok: false, error: 'MINI_PLAYER_INVALID_SENDER' };
  }
  if (!miniPlayerStateCache.apply(payload)) return { ok: true, ignored: true };
  sendMiniPlayerState();
  return { ok: true };
}

ipcMain.handle('mineradio-mini-player-update', trustedMainFrameHandler(handleMiniPlayerStateUpdate));

/**
 * 按标准迷你播放器封面的拖动偏移移动当前窗口，并同步内存坐标与展开方向。
 * 只有当前迷你播放器 renderer 可以调用，旧窗口或伪造 sender 直接忽略。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件。
 * @param {number} dx 水平位移，单次限制在 160 像素内。
 * @param {number} dy 垂直位移，单次限制在 160 像素内。
 * @param {boolean} commit 是否为拖动结束；只在结束时把内存坐标写入设置文件。
 * @param {{generation:number,anchor?:{x:number,y:number},layout?:'collapsed'|'expanded'}} dragMeta renderer
 *   首帧锚点与拖动代际；无元数据的旧调用只允许继续已有会话，不能凭空开启新会话。
 * @returns {{ok:boolean,ignored?:boolean,error?:string}} 移动结果。
 */
function handleMiniPlayerMoveBy(event, dx, dy, commit, dragMeta) {
  if (!isTrustedMiniPlayerFrameSender(event)) {
    return { ok: true, ignored: true };
  }
  try {
    const request = normalizeMiniPlayerCoverDragMeta(dragMeta);
    if (request && request.generation < miniPlayerCoverDragGeneration) {
      // 旧拖动的 commit 可能在新拖动开始后才抵达；它不能覆盖新会话或清空新会话。
      return { ok: true, ignored: true };
    }
    const mode = miniPlayerModeForWindow(miniPlayerWindow);
    if (mode !== 'standard') return { ok: true, ignored: true };
    const bounds = miniPlayerWindow.getBounds();
    miniPlayerUserMovePending = false;
    if (request && (request.layout === 'collapsed' || request.layout === 'expanded')) {
      miniPlayerCoverLayouts.set(miniPlayerWindow, request.layout);
    }
    if (!request && !miniPlayerCoverDragSession) {
      // 无代际的迟到调用无法证明属于当前拖动；拒绝新开会话，避免重载后旧 commit 改写坐标。
      return { ok: true, ignored: true };
    }
    if (request && request.generation === miniPlayerCoverDragGeneration && !miniPlayerCoverDragSession) {
      // 同一代际已经 commit、原生移动或重定位后，迟到的重复请求不能重新开启会话。
      return { ok: true, ignored: true };
    }
    if (request && request.generation > miniPlayerCoverDragGeneration) {
      miniPlayerCoverDragGeneration = request.generation;
      miniPlayerCoverDragSession = beginMiniPlayerCoverDrag({
        bounds,
        direction: miniPlayerExpandDirectionForWindow(miniPlayerWindow),
        anchor: request.anchor,
        layout: request.layout,
      });
      miniPlayerCoverDragSession.generation = request.generation;
      miniPlayerCoverDragSession.lastBounds = { ...bounds };
    }
    if (!miniPlayerCoverDragSession) {
      miniPlayerCoverDragSession = beginMiniPlayerCoverDrag({
        bounds,
        direction: miniPlayerExpandDirectionForWindow(miniPlayerWindow),
        layout: miniPlayerCoverLayouts.get(miniPlayerWindow) || 'collapsed',
      });
      miniPlayerCoverDragSession.lastBounds = { ...bounds };
    }
    if (commit === true) {
      const session = miniPlayerCoverDragSession;
      const committedBounds = session.lastBounds || bounds;
      const direction = session.direction || miniPlayerExpandDirectionForWindow(miniPlayerWindow);
      const topologyAnchor = {
        x: session.coverX,
        y: session.coverY,
        layout: session.layout,
      };
      const storedBounds = { ...committedBounds, expandDirection: direction };
      miniPlayerUserBoundsByMode[mode] = storedBounds;
      persistMiniPlayerUserBounds(storedBounds, mode);
      miniPlayerCoverLayouts.set(miniPlayerWindow, topologyAnchor.layout);
      miniPlayerCoverDragSession = null;
      sendMiniPlayerState();
      if (typeof miniPlayerDisplayTopologyDirty !== 'undefined' && miniPlayerDisplayTopologyDirty) {
        reconcileMiniPlayerAfterDisplayTopology(topologyAnchor);
      }
      return { ok: true };
    }
    const deltaX = clampNumber(dx, -160, 160, 0);
    const deltaY = clampNumber(dy, -160, 160, 0);
    if (!deltaX && !deltaY) return { ok: true, ignored: true };
    const workArea = miniPlayerCoverDragWorkArea(miniPlayerCoverDragSession, deltaX, deltaY);
    const clampWorkArea = miniPlayerCoverDragClampWorkArea();
    try {
      const result = updateMiniPlayerCoverDrag(
        miniPlayerCoverDragSession,
        deltaX,
        deltaY,
        workArea,
        clampWorkArea,
      );
      const next = result.bounds;
      if (next.x !== bounds.x || next.y !== bounds.y) miniPlayerWindow.setBounds(next, false);
      miniPlayerExpandDirections.set(miniPlayerWindow, result.direction);
      miniPlayerCoverDragSession.lastBounds = { ...next };
      miniPlayerUserBoundsByMode[mode] = { ...next, expandDirection: result.direction };
      sendMiniPlayerState();
      return { ok: true };
    } catch (error) {
      // setBounds 失败时回滚逻辑坐标并结束本代会话，避免下一次增量沿着未落地的位置继续漂移。
      miniPlayerCoverDragSession = null;
      return { ok: false, error: error.message || 'MINI_PLAYER_MOVE_FAILED' };
    }
  } catch (e) {
    return { ok: false, error: e.message || 'MINI_PLAYER_MOVE_FAILED' };
  }
}

ipcMain.handle('mineradio-mini-player-move-by', handleMiniPlayerMoveBy);

/**
 * 按极简外壳或展开态空白区的拖动偏移移动当前窗口。
 * 这是独立于封面代际会话的窗口移动通道；整窗 no-drag 后仍保留原本的拖动能力。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件。
 * @param {number} dx 水平位移，单次限制在 160 像素内。
 * @param {number} dy 垂直位移，单次限制在 160 像素内。
 * @param {boolean} commit 是否为拖动结束；只在结束时把内存坐标写入设置文件。
 * @param {'collapsed'|'expanded'} layout renderer 当前布局状态。
 * @returns {{ok:boolean,ignored?:boolean,error?:string}} 移动结果。
 */
function handleMiniPlayerWindowMoveBy(event, dx, dy, commit, layout) {
  if (!isTrustedMiniPlayerFrameSender(event)) {
    return { ok: true, ignored: true };
  }
  const win = miniPlayerWindow;
  try {
    const mode = miniPlayerModeForWindow(win);
    const bounds = win.getBounds();
    const deltaX = clampNumber(dx, -160, 160, 0);
    const deltaY = clampNumber(dy, -160, 160, 0);
    if (layout === 'collapsed' || layout === 'expanded') miniPlayerCoverLayouts.set(win, layout);
    miniPlayerUserMovePending = false;
    const next = clampMiniPlayerBounds({
      ...bounds,
      x: Math.round(bounds.x + deltaX),
      y: Math.round(bounds.y + deltaY),
    }, mode);
    if (next.x !== bounds.x || next.y !== bounds.y) win.setBounds(next, false);
    const storedBounds = mode === 'standard'
      ? { ...next, expandDirection: miniPlayerExpandDirectionForBounds(next) }
      : next;
    if (mode === 'standard') miniPlayerExpandDirections.set(win, storedBounds.expandDirection);
    miniPlayerUserBoundsByMode[mode] = storedBounds;
    if (commit === true) persistMiniPlayerUserBounds(storedBounds, mode);
    sendMiniPlayerState();
    return { ok: true };
  } catch (error) {
    return { ok: false, error: error.message || 'MINI_PLAYER_WINDOW_MOVE_FAILED' };
  }
}

ipcMain.handle('mineradio-mini-player-window-move-by', handleMiniPlayerWindowMoveBy);

/**
 * 按标准迷你播放器收回态让出窗口鼠标事件。收回后窗口仍是固定的 360 × 84 透明窗口，
 * 只有封面热区需要参与命中；其余透明区域必须交还桌面，不能吞掉点击或被误拖动。
 * 只有当前迷你播放器 renderer 可以调用，旧窗口或伪造 sender 直接忽略。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件。
 * @param {boolean} passthrough 是否让出窗口鼠标事件。
 * @returns {{ok:boolean,ignored?:boolean,error?:string}} 穿透设置结果。
 */
function handleMiniPlayerPointerPassthrough(event, passthrough) {
  if (!isTrustedMiniPlayerFrameSender(event)) {
    return { ok: true, ignored: true };
  }
  const mode = miniPlayerModeForWindow(miniPlayerWindow);
  if (mode !== 'standard') {
    // 极简播放器整窗必须保持可命中，切换模式时先撤销旧标准窗口遗留的穿透状态。
    if (miniPlayerPointerPassthrough) {
      try {
        miniPlayerWindow.setIgnoreMouseEvents(false);
        miniPlayerPointerPassthrough = false;
      } catch (e) {
        return { ok: false, error: e.message || 'MINI_PLAYER_PASSTHROUGH_FAILED' };
      }
    }
    return { ok: true, ignored: true };
  }
  const next = passthrough === true;
  if (miniPlayerPointerPassthrough === next) return { ok: true, ignored: true };
  try {
    // forward 保留鼠标移动转发，穿透期间 renderer 仍能靠转发坐标发现指针回到封面热区。
    if (next) miniPlayerWindow.setIgnoreMouseEvents(true, { forward: true });
    else miniPlayerWindow.setIgnoreMouseEvents(false);
    miniPlayerPointerPassthrough = next;
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message || 'MINI_PLAYER_PASSTHROUGH_FAILED' };
  }
}

ipcMain.handle('mineradio-mini-player-set-pointer-passthrough', handleMiniPlayerPointerPassthrough);

// 收回态从穿透切回可命中必须同步完成，否则封面刚命中时的右键可能先落到桌面。
ipcMain.on('mineradio-mini-player-set-pointer-passthrough-sync', (event, passthrough) => {
  try {
    event.returnValue = handleMiniPlayerPointerPassthrough(event, passthrough);
  } catch (error) {
    event.returnValue = { ok: false, error: error.message || 'MINI_PLAYER_PASSTHROUGH_FAILED' };
  }
});

ipcMain.handle('mineradio-mini-player-command', (event, action) => {
  if (!isTrustedMiniPlayerFrameSender(event)) {
    return { ok: false, error: 'MINI_PLAYER_INVALID_SENDER' };
  }
  const command = String(action || '');
  if (command === 'restore') return { ok: focusMainWindow() };
  if (!['toggle-play', 'previous', 'next', 'toggle-desktop-lyrics'].includes(command)) return { ok: false, error: 'MINI_PLAYER_INVALID_COMMAND' };
  if (!mainWindow || mainWindow.isDestroyed()) return { ok: false, error: 'MAIN_WINDOW_UNAVAILABLE' };
  mainWindow.webContents.send('mineradio-mini-player-command', { action: command });
  return { ok: true };
});

ipcMain.handle('mineradio-hotkeys-configure-global', trustedMainFrameHandler((_event, bindings) => {
  return configureMineradioGlobalHotkeys(bindings);
}));

ipcMain.handle('mineradio-hotkeys-configure-global-mouse', trustedMainFrameHandler((_event, payload) => {
  return configureMineradioGlobalMouseHotkeys(payload);
}));

/**
 * 导出 Mineradio 整机备份文件（默认 `mineradio.backup`）。
 * 和 JSON 存档通道分开注册：备份走自己的扩展名过滤器，不会被强行改写成 `.json`，
 * 也不与只认 `.json` 的音效档案 / 插件导入互相影响。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件，用于定位对话框宿主窗口。
 * @param {{defaultName?:string, text?:string}} payload 导出负载。
 * @returns {Promise<{ok:boolean, filePath?:string, canceled?:boolean, error?:string}>} 导出结果。
 */
ipcMain.handle('mineradio-export-backup-file', trustedMainFrameHandler(async (event, payload = {}) => {
  try {
    const owner = getSenderWindow(event);
    const rawName = String(payload.defaultName || 'mineradio.backup').replace(/[\\/:*?"<>|]+/g, '-');
    const defaultName = rawName.toLowerCase().endsWith('.backup') ? rawName : `${rawName}.backup`;
    const result = await dialog.showSaveDialog(owner, {
      title: desktopUiText('导出 Mineradio 备份'),
      defaultPath: defaultName,
      filters: [
        { name: desktopUiText('Mineradio 备份'), extensions: ['backup'] },
        { name: desktopUiText('所有文件'), extensions: ['*'] },
      ],
    });
    if (result.canceled || !result.filePath) return { ok: false, canceled: true };
    const text = typeof payload.text === 'string' ? payload.text : JSON.stringify(payload.data || {}, null, 2);
    fs.writeFileSync(result.filePath, text, 'utf8');
    return { ok: true, filePath: result.filePath, bytes: Buffer.byteLength(text, 'utf8') };
  } catch (e) {
    return { ok: false, error: e.message || 'BACKUP_EXPORT_FAILED' };
  }
}));

/**
 * 读回 Mineradio 整机备份文件文本。备份里只有文字（曲库索引 / 歌单 / 配置），
 * 不含音频与封面缓存，所以 64 MiB 的上限足够，同时仍然先 stat 卡住误选的超大文件。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件，用于定位对话框宿主窗口。
 * @returns {Promise<{ok:boolean, filePath?:string, text?:string, canceled?:boolean, error?:string}>} 导入结果。
 */
ipcMain.handle('mineradio-import-backup-file', trustedMainFrameHandler(async (event) => {
  try {
    const owner = getSenderWindow(event);
    const result = await dialog.showOpenDialog(owner, {
      title: desktopUiText('导入 Mineradio 备份'),
      properties: ['openFile'],
      filters: [
        { name: desktopUiText('Mineradio 备份'), extensions: ['backup'] },
        { name: desktopUiText('所有文件'), extensions: ['*'] },
      ],
    });
    if (result.canceled || !result.filePaths || !result.filePaths[0]) return { ok: false, canceled: true };
    const filePath = result.filePaths[0];
    const stat = fs.statSync(filePath);
    if (!stat.isFile()) return { ok: false, error: 'IMPORT_NOT_A_FILE' };
    if (stat.size > 64 * 1024 * 1024) return { ok: false, error: 'BACKUP_FILE_TOO_LARGE' };
    const text = fs.readFileSync(filePath, 'utf8');
    return { ok: true, filePath, text };
  } catch (e) {
    return { ok: false, error: e.message || 'BACKUP_IMPORT_FAILED' };
  }
}));

ipcMain.handle('mineradio-import-m3u-file', trustedMainFrameHandler(async (event) => {
  try {
    const result = await dialog.showOpenDialog(getSenderWindow(event), {
      title: desktopUiText('导入 M3U 歌单'),
      properties: ['openFile'],
      filters: [{ name: 'M3U / M3U8', extensions: ['m3u', 'm3u8'] }],
    });
    if (result.canceled || !result.filePaths?.[0]) return { canceled: true };
    const filePath = result.filePaths[0];
    const fileName = path.basename(filePath);
    const { maxBytes, decode } = require('../public/playlist-m3u');
    const file = await fs.promises.open(filePath, 'r');
    try {
      const stat = await file.stat();
      if (!stat.isFile()) return { error: 'read' };
      if (stat.size > maxBytes) return { error: 'size' };
      const buffer = Buffer.alloc(stat.size + 1);
      let length = 0;
      while (length < buffer.length) {
        const { bytesRead } = await file.read(buffer, length, buffer.length - length);
        if (!bytesRead) break;
        length += bytesRead;
      }
      if (length > stat.size) return { error: length > maxBytes ? 'size' : 'read' };
      return { filePath, fileName, text: decode(buffer.subarray(0, length), fileName) };
    } finally {
      await file.close();
    }
  } catch (_) { return { error: 'read' }; }
}));

ipcMain.handle('mineradio-export-m3u-file', trustedMainFrameHandler(async (event, payload) => {
  try {
    if (typeof payload?.name !== 'string' || !Array.isArray(payload.entries) || payload.entries.length > 50000) return { error: 'size' };
    const defaultName = payload.name.replace(/[\\/:*?"<>|\x00-\x1f]+/g, '-').replace(/[. ]+$/, '').slice(0, 80) || 'playlist';
    const result = await dialog.showSaveDialog(getSenderWindow(event), {
      title: desktopUiText('导出 M3U8 歌单'),
      defaultPath: defaultName + '.m3u8',
      filters: [{ name: 'M3U8', extensions: ['m3u8'] }],
    });
    if (result.canceled || !result.filePath) return { canceled: true };
    const { serialize } = require('../public/playlist-m3u');
    const { text, exported } = serialize(payload.name, payload.entries, result.filePath);
    if (!exported) return { error: 'empty' };
    await fs.promises.writeFile(result.filePath, text, 'utf8');
    return { exported };
  } catch (error) { return { error: error?.message === 'size' ? 'size' : 'write' }; }
}));

ipcMain.handle('mineradio-export-json-file', trustedMainFrameHandler(async (event, payload = {}) => {
  try {
    const owner = getSenderWindow(event);
    const defaultName = String(payload.defaultName || 'mineradio-export.json').replace(/[\\/:*?"<>|]+/g, '-');
    const result = await dialog.showSaveDialog(owner, {
      title: desktopUiText('导出 Mineradio 存档'),
      defaultPath: defaultName.toLowerCase().endsWith('.json') ? defaultName : `${defaultName}.json`,
      filters: [{ name: 'JSON', extensions: ['json'] }],
    });
    if (result.canceled || !result.filePath) return { ok: false, canceled: true };
    const text = typeof payload.text === 'string' ? payload.text : JSON.stringify(payload.data || {}, null, 2);
    fs.writeFileSync(result.filePath, text, 'utf8');
    return { ok: true, filePath: result.filePath };
  } catch (e) {
    return { ok: false, error: e.message || 'EXPORT_FAILED' };
  }
}));

/**
 * 导入 Mineradio 存档 JSON 文本。与本地文件/图片/请求体等读取路径一致，先校验大小上限，
 * 避免用户误选超大文件时 readFileSync 一次性读入内存拖垮主进程。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件，用于定位对话框宿主窗口。
 * @returns {Promise<{ok:boolean, filePath?:string, text?:string, canceled?:boolean, error?:string}>} 导入结果。
 */
ipcMain.handle('mineradio-import-json-file', trustedMainFrameHandler(async (event) => {
  try {
    const owner = getSenderWindow(event);
    const result = await dialog.showOpenDialog(owner, {
      title: desktopUiText('导入 Mineradio 存档'),
      properties: ['openFile'],
      filters: [{ name: 'JSON', extensions: ['json'] }],
    });
    if (result.canceled || !result.filePaths || !result.filePaths[0]) return { ok: false, canceled: true };
    const filePath = result.filePaths[0];
    const stat = fs.statSync(filePath);
    if (!stat.isFile()) return { ok: false, error: 'IMPORT_NOT_A_FILE' };
    if (stat.size > 16 * 1024 * 1024) return { ok: false, error: 'IMPORT_FILE_TOO_LARGE' };
    const text = fs.readFileSync(filePath, 'utf8');
    return { ok: true, filePath, text };
  } catch (e) {
    return { ok: false, error: e.message || 'IMPORT_FAILED' };
  }
}));

/**
 * 导入插件包文件（`.js` 头注释清单包或 `.json` 声明式主题包）。
 * 和存档导入一样先卡大小，避免误选超大文件时 readFileSync 拖垮主进程；
 * 真正的清单校验在渲染进程的 plugin-manifest 里做，这里只负责把文本取回来。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件，用于定位对话框宿主窗口。
 * @returns {Promise<{ok:boolean, fileName?:string, text?:string, canceled?:boolean, error?:string}>} 导入结果。
 */
ipcMain.handle('mineradio-import-plugin-file', trustedMainFrameHandler(async (event) => {
  try {
    const owner = getSenderWindow(event);
    const result = await dialog.showOpenDialog(owner, {
      title: desktopUiText('导入 Mineradio 插件'),
      properties: ['openFile'],
      filters: [
        { name: desktopUiText('Mineradio 插件'), extensions: ['js', 'json'] },
        { name: desktopUiText('所有文件'), extensions: ['*'] },
      ],
    });
    if (result.canceled || !result.filePaths || !result.filePaths[0]) return { ok: false, canceled: true };
    const filePath = result.filePaths[0];
    const stat = fs.statSync(filePath);
    if (!stat.isFile()) return { ok: false, error: 'IMPORT_NOT_A_FILE' };
    if (stat.size > 2 * 1024 * 1024) return { ok: false, error: 'PLUGIN_TOO_LARGE' };
    const text = fs.readFileSync(filePath, 'utf8');
    return { ok: true, fileName: path.basename(filePath), text };
  } catch (e) {
    return { ok: false, error: e.message || 'IMPORT_FAILED' };
  }
}));

ipcMain.on('mineradio-ui-state-read-sync', (event, keys) => {
  if (!isTrustedMainFrameSender(event)) {
    event.returnValue = {};
    return;
  }
  const values = readDesktopUiState().values || {};
  if (!Array.isArray(keys)) {
    event.returnValue = values;
    return;
  }
  const missingValues = {};
  for (const key of keys) {
    // Older snapshots can contain restore keys outside the current write allowlist.
    if (typeof key === 'string' && Object.hasOwn(values, key) && typeof values[key] === 'string') missingValues[key] = values[key];
  }
  event.returnValue = missingValues;
});

ipcMain.handle('mineradio-ui-state-write', trustedMainFrameHandler(async (_event, patch) => {
  try {
    const state = writeDesktopUiStatePatch(patch || {});
    return { ok: true, updatedAt: state.updatedAt };
  } catch (e) {
    return { ok: false, error: e.message || 'UI_STATE_WRITE_FAILED' };
  }
}));

ipcMain.handle('mineradio-local-music-choose-folder', trustedMainFrameHandler(async (event) => {
  try {
    const owner = getSenderWindow(event);
    const result = await dialog.showOpenDialog(owner, {
      title: desktopUiText('选择本地音乐文件夹'),
      properties: ['openDirectory'],
    });
    if (result.canceled || !result.filePaths || !result.filePaths[0]) return { ok: false, canceled: true };
    return scanLocalMusicFolder(result.filePaths[0]);
  } catch (e) {
    return { ok: false, error: e.message || 'LOCAL_LIBRARY_CHOOSE_FAILED' };
  }
}));

ipcMain.handle('mineradio-local-music-scan-folder', trustedMainFrameHandler(async (_event, folderPath, options) => {
  try {
    if (!folderPath) return { ok: false, error: 'LOCAL_LIBRARY_PATH_EMPTY' };
    return await scanLocalMusicFolder(folderPath, options || {});
  } catch (e) {
    return { ok: false, error: e.message || 'LOCAL_LIBRARY_SCAN_FAILED' };
  }
}));

ipcMain.handle('mineradio-local-music-refresh-entries', trustedMainFrameHandler(async (_event, folderPath, files) => {
  try {
    if (!folderPath) return { ok: false, error: 'LOCAL_LIBRARY_PATH_EMPTY' };
    return await refreshLocalMusicFileEntries(folderPath, files);
  } catch (e) {
    return { ok: false, error: e.message || 'LOCAL_LIBRARY_REFRESH_FAILED' };
  }
}));

ipcMain.handle('mineradio-local-music-probe-entries', trustedMainFrameHandler(async (_event, paths) => {
  try {
    return await probeAuthorizedLocalFiles(paths);
  } catch (e) {
    return { ok: false, error: e.message || 'LOCAL_LIBRARY_PROBE_FAILED', states: [] };
  }
}));

ipcMain.handle('mineradio-local-library-watch-set-roots', trustedMainFrameHandler(async (_event, folders) => {
  try {
    return applyLocalLibraryWatchRoots(folders);
  } catch (e) {
    return { ok: false, error: e.message || 'LOCAL_LIBRARY_WATCH_SET_FAILED', roots: [] };
  }
}));

ipcMain.handle('mineradio-local-library-watch-status', trustedMainFrameHandler(async () => {
  try {
    return localLibraryWatchStatusSnapshot();
  } catch (e) {
    return { ok: false, error: e.message || 'LOCAL_LIBRARY_WATCH_STATUS_FAILED', roots: [] };
  }
}));

/**
 * 统一包裹曲库数据库调用。数据库不可用或单次调用抛错都只降级成失败返回值，渲染层继续走 IndexedDB。
 * @param {(store:object)=>object} run 实际操作。
 * @returns {object} 操作结果。
 */
function withLocalLibraryStore(run) {
  const store = getLocalLibraryStore();
  if (!store) return { ok: false, error: 'LOCAL_LIBRARY_DB_UNAVAILABLE' };
  try {
    return run(store);
  } catch (e) {
    return { ok: false, error: e.message || 'LOCAL_LIBRARY_DB_FAILED' };
  }
}

ipcMain.handle('mineradio-local-library-db-status', trustedMainFrameHandler((_event, options) => withLocalLibraryStore((store) => store.getStatus(options))));

ipcMain.handle('mineradio-local-library-db-load', trustedMainFrameHandler((_event, folderPath, options) => {
  if (!folderPath) return { ok: false, error: 'LOCAL_LIBRARY_PATH_EMPTY' };
  const result = loadLocalLibraryStoreRoot(folderPath, options || {});
  // A string crosses Electron IPC and contextBridge without copying each file and index object.
  if (result && result.ok && options && options.format === 'json') return JSON.stringify(result);
  return result || { ok: false, error: 'LOCAL_LIBRARY_DB_UNAVAILABLE' };
}));

ipcMain.handle('mineradio-local-library-db-save-index', trustedMainFrameHandler((_event, folderPath, records) => withLocalLibraryStore((store) => {
  if (!folderPath) return { ok: false, error: 'LOCAL_LIBRARY_PATH_EMPTY' };
  return store.saveIndexRecords(folderPath, Array.isArray(records) ? records : []);
})));

ipcMain.handle('mineradio-local-library-db-clear', trustedMainFrameHandler((_event, folderPath) => withLocalLibraryStore((store) => {
  if (!folderPath) return { ok: false, error: 'LOCAL_LIBRARY_PATH_EMPTY' };
  return store.clearRoot(folderPath);
})));

function localCoverStreamUrlPrefix() {
  if (!mainServerPort || !LOCAL_FILE_TOKEN) return '';
  return `http://127.0.0.1:${mainServerPort}/api/local-cover?token=${encodeURIComponent(LOCAL_FILE_TOKEN)}&key=`;
}

ipcMain.handle('mineradio-local-library-db-read-assets', trustedMainFrameHandler((_event, keys) => withLocalLibraryStore((store) => {
  const coverUrlPrefix = localCoverStreamUrlPrefix();
  const result = store.readAssetRecords(Array.isArray(keys) ? keys : [], coverUrlPrefix ? { skipInlineCover: true } : undefined);
  if (result && result.ok && coverUrlPrefix) result.coverUrlPrefix = coverUrlPrefix;
  return result;
})));

ipcMain.handle('mineradio-local-library-db-write-assets', trustedMainFrameHandler((_event, records) => withLocalLibraryStore((store) => store.writeAssetRecords(Array.isArray(records) ? records : [records]))));

ipcMain.handle('mineradio-local-library-db-read-lyrics', trustedMainFrameHandler((_event, keys) => withLocalLibraryStore((store) => store.readLyricRecords(Array.isArray(keys) ? keys : []))));

ipcMain.handle('mineradio-local-library-db-restore-lyrics', trustedMainFrameHandler((_event, entries) => withLocalLibraryStore((store) => store.restoreLyricRecords(Array.isArray(entries) ? entries : []))));

ipcMain.handle('mineradio-local-library-db-write-lyrics', trustedMainFrameHandler((_event, records) => withLocalLibraryStore((store) => store.writeLyricRecords(Array.isArray(records) ? records : [records]))));

ipcMain.handle('mineradio-local-library-db-bump-play', trustedMainFrameHandler((_event, payload) => withLocalLibraryStore((store) => store.bumpPlayStat(payload || {}))));

ipcMain.handle('mineradio-local-library-db-restore-stats', trustedMainFrameHandler((_event, payload) => withLocalLibraryStore((store) => store.restoreStats(payload || {}))));

ipcMain.handle('mineradio-local-library-db-clear-play', trustedMainFrameHandler((_event, payload) => withLocalLibraryStore((store) => store.clearPlayStats(payload || {}))));

ipcMain.handle('mineradio-local-library-db-set-favorite', trustedMainFrameHandler((_event, payload) => withLocalLibraryStore((store) => store.setFavorite(payload || {}))));

ipcMain.handle('mineradio-local-library-db-read-stats', trustedMainFrameHandler((_event, payload) => withLocalLibraryStore((store) => store.readStats(payload || {}))));

ipcMain.handle('mineradio-local-library-db-trim', trustedMainFrameHandler((_event, payload) => withLocalLibraryStore((store) => store.trim(payload || {}))));

ipcMain.handle('mineradio-local-file-read-range', trustedMainFrameHandler(async (_event, filePath, start, end) => {
  try {
    return await readAuthorizedLocalFileRange(filePath, start, end);
  } catch (e) {
    return { ok: false, error: e.message || 'LOCAL_FILE_READ_FAILED' };
  }
}));

ipcMain.handle('mineradio-local-file-read-data-url', trustedMainFrameHandler(async (_event, filePath) => {
  try {
    return await readAuthorizedLocalFileDataUrl(filePath);
  } catch (e) {
    return { ok: false, error: e.message || 'LOCAL_FILE_READ_FAILED' };
  }
}));

ipcMain.handle('mineradio-open-update-installer', trustedMainFrameHandler(async (_event, filePath) => {
  try {
    const target = path.resolve(String(filePath || ''));
    const updateDir = path.resolve(getUpdateDownloadDir());
    if (!target || !target.startsWith(updateDir + path.sep)) {
      return { ok: false, error: 'INVALID_UPDATE_PATH' };
    }
    if (!fs.existsSync(target)) return { ok: false, error: 'UPDATE_FILE_MISSING' };
    await launchUpdateInstaller(target);
    appQuitting = true;
    app.quit();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message || 'OPEN_UPDATE_FAILED' };
  }
}));

ipcMain.handle('mineradio-restart-app', trustedMainFrameHandler(async () => {
  try {
    closeOverlayWindows();
    app.relaunch();
    app.exit(0);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message || 'RESTART_FAILED' };
  }
}));

/**
 * 判断 IPC 是否来自当前可信主 frame，阻止覆盖层与外部导航页面伪造状态更新。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件。
 * @returns {boolean} sender 属于当前可信主 frame 时返回 true。
 */
function isCurrentMainWindowSender(event) {
  return isTrustedMainFrameSender(event);
}

/**
 * 可信主文档 URL：仅放行当前 127.0.0.1 本地服务的 / 或 /index.html。
 * 主窗口导航与高权限 IPC 共用这一信任边界，外部页面、错误端口与其它路径一律拒绝。
 * @param {string} value 待校验的 URL。
 * @returns {boolean} 属于可信主文档时返回 true。
 */
function isTrustedMainDocumentUrl(value) {
  try {
    const parsed = new URL(String(value || ''));
    if (parsed.protocol !== 'http:') return false;
    if (parsed.hostname !== '127.0.0.1') return false;
    const expectedPort = Number(mainServerPort || 3000);
    if (!expectedPort || Number(parsed.port || 0) !== expectedPort) return false;
    const pathname = String(parsed.pathname || '/').replace(/\/+$/, '') || '/';
    return pathname === '/' || pathname === '/index.html';
  } catch (_e) {
    return false;
  }
}

/**
 * 音域回响（视觉预设 8）壁纸桥接页路径：整幅画面跑在这一个子 frame 里。
 * @type {string}
 */
const TRUSTED_WALLPAPER_FRAME_PATH = '/vendor/sonic-workshop/mineradio-bridge.html';
const TRUSTED_FOLIA_FRAME_PATH = '/vendor/folia/index.html';

/** Folia may load from this server; its child frame has no main-frame IPC privileges. */
function isTrustedFoliaFrameUrl(value) {
  try {
    const parsed = new URL(String(value || ''));
    return parsed.protocol === 'http:' && parsed.hostname === '127.0.0.1' &&
      Number(parsed.port || 0) === Number(mainServerPort || 3000) &&
      parsed.pathname === TRUSTED_FOLIA_FRAME_PATH;
  } catch (_e) { return false; }
}

/**
 * 可信壁纸子 frame URL：仅放行当前 127.0.0.1 本地服务下音域回响原作的桥接页。
 * 放行只针对「让这一页加载出来」，不给任何特权：isTrustedMainFrameSender 仍按 frame.parent
 * 拒绝一切子 frame 的高权限 IPC，所以这道口子进不了主进程能力面。
 * @param {string} value 待校验的 URL。
 * @returns {boolean} 属于可信壁纸子 frame 时返回 true。
 */
function isTrustedWallpaperFrameUrl(value) {
  try {
    const parsed = new URL(String(value || ''));
    if (parsed.protocol !== 'http:') return false;
    if (parsed.hostname !== '127.0.0.1') return false;
    const expectedPort = Number(mainServerPort || 3000);
    if (!expectedPort || Number(parsed.port || 0) !== expectedPort) return false;
    return String(parsed.pathname || '') === TRUSTED_WALLPAPER_FRAME_PATH;
  } catch (_e) {
    return false;
  }
}

/**
 * 统一可信主 frame IPC 校验：sender 必须是当前主窗口 webContents 的主 frame，
 * 且当前文档只能是可信主文档（127.0.0.1 本地服务的 / 或 /index.html）。
 * 所有高权限 IPC handler 必须先过这一道门，防止主窗口被导航到外部页面后继续调用特权 API。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件。
 * @returns {boolean} 来自可信主 frame 时返回 true。
 */
function isTrustedMainFrameSender(event) {
  try {
    if (!event || !event.sender || !mainWindow || mainWindow.isDestroyed()) return false;
    if (event.sender !== mainWindow.webContents) return false;
    if (typeof event.sender.isDestroyed === 'function' && event.sender.isDestroyed()) return false;
    const frame = event.senderFrame || null;
    if (frame) {
      if (frame.parent) return false;
      if (typeof frame.url === 'string' && !isTrustedMainDocumentUrl(frame.url)) return false;
      return true;
    }
    const url = typeof event.sender.getURL === 'function' ? event.sender.getURL() : '';
    return isTrustedMainDocumentUrl(url);
  } catch (_e) {
    return false;
  }
}

/**
 * 高权限 IPC 包装器：先过可信主 frame 门，未过直接拒绝。
 * @param {Function} handler 业务处理函数。
 * @returns {Function} 带可信主 frame 校验的 IPC handler。
 */
function trustedMainFrameHandler(handler) {
  return (event, ...args) => {
    if (!isTrustedMainFrameSender(event)) return { ok: false, error: 'IPC_FORBIDDEN' };
    return handler(event, ...args);
  };
}

/**
 * 归一化导航事件参数。Electron 派发 `will-frame-navigate` 时第一个参数既是事件也是详情
 * （自带 url / isMainFrame / frame），第二个位置参数才是 url 字符串；早期写法则把详情放在第二个参数里。
 * 三种形态一起认，避免签名对不上时读不到目标 URL，把本该放行的导航一并误拦。
 * @param {object} event 导航事件对象。
 * @param {Array<any>} rest 其余位置参数。
 * @returns {{url: string, isMainFrame: (boolean|null), frame: (object|null)}} 归一化后的导航信息。
 */
function readFrameNavigationDetails(event, rest) {
  const source = event && typeof event === 'object' ? event : {};
  const positional = Array.isArray(rest) ? rest : [];
  const detail = positional.find((item) => item && typeof item === 'object' && typeof item.url === 'string') || null;
  const pick = (key) => {
    if (source[key] !== undefined && source[key] !== null) return source[key];
    if (detail && detail[key] !== undefined && detail[key] !== null) return detail[key];
    return undefined;
  };
  const picked = pick('url');
  const positionalUrl = positional.find((item) => typeof item === 'string' && item);
  const url = typeof picked === 'string' && picked ? picked : (positionalUrl ? String(positionalUrl) : '');
  const frame = pick('frame') || null;
  let isMainFrame = null;
  if (frame && typeof frame === 'object' && 'parent' in frame) isMainFrame = !frame.parent;
  else if (typeof pick('isMainFrame') === 'boolean') isMainFrame = pick('isMainFrame');
  else if (typeof positional[0] === 'string' && typeof positional[2] === 'boolean') isMainFrame = positional[2];
  return { url, isMainFrame, frame };
}

/**
 * 判定一次 frame 导航是否放行：主 frame 只允许可信主文档，子 frame 只允许主 frame 直属的
 * 音域回响壁纸桥接页，更深一层的嵌套 frame 与其余目标一律拦截。
 * @param {{url: string, isMainFrame: (boolean|null), frame: (object|null)}} info 归一化导航信息。
 * @returns {boolean} 允许导航时返回 true。
 */
function isAllowedFrameNavigation(info) {
  const url = info && typeof info.url === 'string' ? info.url : '';
  const frame = info && info.frame && typeof info.frame === 'object' ? info.frame : null;
  const parent = frame && frame.parent && typeof frame.parent === 'object' ? frame.parent : null;
  if (parent && parent.parent) return false;
  if (info && info.isMainFrame === true) return isTrustedMainDocumentUrl(url);
  if (info && info.isMainFrame === false) return isTrustedWallpaperFrameUrl(url) || isTrustedFoliaFrameUrl(url);
  return isTrustedMainDocumentUrl(url) || isTrustedWallpaperFrameUrl(url) || isTrustedFoliaFrameUrl(url);
}

/**
 * 安装主窗口导航守卫：主 frame 只允许停留在当前 127.0.0.1 服务的 / 或 /index.html，
 * 子 frame 只放行音域回响（视觉预设 8）的壁纸桥接页，其余 frame 导航一律拦截，
 * 配合可信主 frame IPC 校验形成完整信任边界。
 * @param {Electron.BrowserWindow} win 主窗口。
 * @returns {void}
 */
function installMainWindowNavigationGuard(win) {
  if (!win || !win.webContents || typeof win.webContents.on !== 'function') return;
  const guard = (event, ...rest) => {
    let allowed = false;
    try {
      allowed = isAllowedFrameNavigation(readFrameNavigationDetails(event, rest));
    } catch (_e) {
      allowed = false;
    }
    if (!allowed && event && typeof event.preventDefault === 'function') event.preventDefault();
  };
  win.webContents.on('will-navigate', guard);
  win.webContents.on('will-frame-navigate', guard);
}


/**
 * 判断 IPC 是否来自当前桌面歌词 renderer，旧窗口迟到命令必须被拒绝。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件。
 * @returns {boolean} sender 属于当前桌面歌词窗口时返回 true。
 */
function isCurrentDesktopLyricsWindowSender(event) {
  return !!(event && desktopLyricsWindow && !desktopLyricsWindow.isDestroyed() && event.sender === desktopLyricsWindow.webContents);
}

/**
 * 切换桌面歌词功能；启用仅允许主 renderer，关闭同时允许当前歌词窗口。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件。
 * @param {boolean} enabled 是否启用桌面歌词。
 * @param {unknown} payload 启用时的完整歌词状态。
 * @returns {Promise<{ok:boolean,ignored?:boolean,error?:string}>} 开关处理结果。
 */
async function handleDesktopLyricsEnabledState(event, enabled, payload) {
  try {
    const fromMainWindow = isCurrentMainWindowSender(event);
    const fromLyricsWindow = isCurrentDesktopLyricsWindowSender(event);
    if ((enabled && !fromMainWindow) || (!enabled && !fromMainWindow && !fromLyricsWindow)) {
      return { ok: true, ignored: true };
    }
    if (enabled) {
      createDesktopLyricsWindow(payload || {});
      broadcastDesktopLyricsEnabledState(true);
    } else {
      closeDesktopLyricsWindow();
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message || 'DESKTOP_LYRICS_FAILED' };
  }
}

ipcMain.handle('mineradio-desktop-lyrics-set-enabled', handleDesktopLyricsEnabledState);

/**
 * 接收桌面歌词状态；窗口关闭后确认但拒绝重载荷补丁。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件。
 * @param {unknown} payload 桌面歌词状态补丁。
 * @returns {Promise<{ok:boolean,ignored?:boolean,error?:string}>} 主进程处理结果。
 */
async function handleDesktopLyricsStateUpdate(event, payload) {
  try {
    if (!isCurrentMainWindowSender(event)) return { ok: true, ignored: true };
    if (payload && payload.enabled === false) {
      desktopLyricsStateCache.setEnabled(false);
      sendDesktopLyricsState();
      return { ok: true, ignored: true };
    }
    if (!desktopLyricsStateCache.enabled) return { ok: true, ignored: true };
    createDesktopLyricsWindow(payload || {});
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message || 'DESKTOP_LYRICS_UPDATE_FAILED' };
  }
}

ipcMain.handle('mineradio-desktop-lyrics-update', handleDesktopLyricsStateUpdate);

/**
 * 确认当前歌词窗口的拖动状态通知；实际移动由相对位移通道完成。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件。
 * @returns {Promise<{ok:boolean,ignored?:boolean}>} sender 校验结果。
 */
async function handleDesktopLyricsDragging(event) {
  if (!isCurrentDesktopLyricsWindowSender(event)) return { ok: true, ignored: true };
  return { ok: true };
}

ipcMain.handle('mineradio-desktop-lyrics-set-dragging', handleDesktopLyricsDragging);

/**
 * 更新当前歌词窗口的指针捕获状态。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件。
 * @param {boolean} active 是否正在捕获指针。
 * @returns {Promise<{ok:boolean,ignored?:boolean,error?:string}>} 更新结果。
 */
async function handleDesktopLyricsPointerCapture(event, active) {
  try {
    if (!isCurrentDesktopLyricsWindowSender(event)) return { ok: true, ignored: true };
    desktopLyricsPointerCapture = mainWindowMoveActive ? false : !!active;
    applyDesktopLyricsMouseBehavior();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message || 'DESKTOP_LYRICS_POINTER_FAILED' };
  }
}

ipcMain.handle('mineradio-desktop-lyrics-set-pointer-capture', handleDesktopLyricsPointerCapture);

/**
 * 更新当前歌词窗口可响应中键的热区边界。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件。
 * @param {object} bounds renderer 提供的相对边界。
 * @returns {Promise<{ok:boolean,ignored?:boolean,error?:string}>} 更新结果。
 */
async function handleDesktopLyricsHotBounds(event, bounds) {
  try {
    if (!isCurrentDesktopLyricsWindowSender(event)) return { ok: true, ignored: true };
    const left = clampNumber(bounds && bounds.left, -2000, 4000, 0);
    const top = clampNumber(bounds && bounds.top, -2000, 4000, 0);
    const right = clampNumber(bounds && bounds.right, left + 1, 6000, left + 1);
    const bottom = clampNumber(bounds && bounds.bottom, top + 1, 6000, top + 1);
    desktopLyricsHotBounds = { left, top, right, bottom };
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message || 'DESKTOP_LYRICS_HOT_BOUNDS_FAILED' };
  }
}

ipcMain.handle('mineradio-desktop-lyrics-set-hot-bounds', handleDesktopLyricsHotBounds);

/**
 * 更新桌面歌词锁定态并同步鼠标穿透行为。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件。
 * @param {boolean} locked 是否锁定并穿透鼠标。
 * @returns {Promise<{ok:boolean,locked?:boolean,ignored?:boolean,error?:string}>} 锁定结果。
 */
async function handleDesktopLyricsLockState(event, locked) {
  try {
    if (!isCurrentDesktopLyricsWindowSender(event)) return { ok: true, ignored: true };
    desktopLyricsStateCache.apply({ clickThrough: !!locked });
    if (desktopLyricsStateCache.value.clickThrough !== false) desktopLyricsPointerCapture = false;
    applyDesktopLyricsMouseBehavior();
    broadcastDesktopLyricsLockState();
    return { ok: true, locked: desktopLyricsStateCache.value.clickThrough !== false };
  } catch (e) {
    return { ok: false, error: e.message || 'DESKTOP_LYRICS_LOCK_FAILED' };
  }
}

ipcMain.handle('mineradio-desktop-lyrics-set-lock-state', handleDesktopLyricsLockState);

async function handleDesktopLyricsStableState(event, stable) {
  try {
    if (!isCurrentDesktopLyricsWindowSender(event)) return { ok: true, ignored: true };
    if (!mainWindow || mainWindow.isDestroyed() || mainWindow.webContents.isDestroyed()) {
      return { ok: false, error: 'MAIN_RENDERER_UNAVAILABLE' };
    }
    mainWindow.webContents.send('mineradio-desktop-lyrics-stable-request', { stable: !!stable });
    return { ok: true, stable: !!stable };
  } catch (e) {
    return { ok: false, error: e.message || 'DESKTOP_LYRICS_STABLE_FAILED' };
  }
}

ipcMain.handle('mineradio-desktop-lyrics-set-stable-state', handleDesktopLyricsStableState);

async function handleDesktopLyricsTranslationState(event, on) {
  try {
    if (!isCurrentDesktopLyricsWindowSender(event)) return { ok: true, ignored: true };
    if (!mainWindow || mainWindow.isDestroyed() || mainWindow.webContents.isDestroyed()) {
      return { ok: false, error: 'MAIN_RENDERER_UNAVAILABLE' };
    }
    mainWindow.webContents.send('mineradio-desktop-lyrics-translation-request', { on: !!on });
    return { ok: true, on: !!on };
  } catch (e) {
    return { ok: false, error: e.message || 'DESKTOP_LYRICS_TRANSLATION_FAILED' };
  }
}

ipcMain.handle('mineradio-desktop-lyrics-set-translation', handleDesktopLyricsTranslationState);

/**
 * 将桌面歌词工具栏的播放命令转发给主 renderer，避免覆盖层维护第二套播放逻辑。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件。
 * @param {string} action 播放命令。
 * @returns {Promise<{ok:boolean,ignored?:boolean,error?:string}>} 转发结果。
 */
async function handleDesktopLyricsPlaybackCommand(event, action) {
  try {
    if (!isCurrentDesktopLyricsWindowSender(event)) return { ok: true, ignored: true };
    const command = String(action || '');
    if (!['toggle-play', 'previous', 'next'].includes(command)) {
      return { ok: false, error: 'DESKTOP_LYRICS_INVALID_PLAYBACK_COMMAND' };
    }
    if (!mainWindow || mainWindow.isDestroyed() || !mainWindow.webContents
      || (typeof mainWindow.webContents.isDestroyed === 'function' && mainWindow.webContents.isDestroyed())) {
      return { ok: false, error: 'MAIN_WINDOW_UNAVAILABLE' };
    }
    mainWindow.webContents.send('mineradio-mini-player-command', { action: command });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message || 'DESKTOP_LYRICS_PLAYBACK_FAILED' };
  }
}

ipcMain.handle('mineradio-desktop-lyrics-playback-command', handleDesktopLyricsPlaybackCommand);

async function handleDesktopLyricsGlowStrengthRequest(event, strength) {
  try {
    if (!isCurrentDesktopLyricsWindowSender(event)) return { ok: true, ignored: true };
    if (!desktopLyricsStateCache.enabled) return { ok: false, error: 'DESKTOP_LYRICS_DISABLED' };
    if (!mainWindow || mainWindow.isDestroyed() || mainWindow.webContents.isDestroyed()) {
      return { ok: false, error: 'MAIN_RENDERER_UNAVAILABLE' };
    }
    const nextStrength = clampNumber(strength, DESKTOP_LYRICS_GLOW_MIN, DESKTOP_LYRICS_GLOW_MAX, 0.35);
    mainWindow.webContents.send('mineradio-desktop-lyrics-glow-strength-request', { strength: nextStrength });
    return { ok: true, strength: nextStrength };
  } catch (e) {
    return { ok: false, error: e.message || 'DESKTOP_LYRICS_GLOW_STRENGTH_FAILED' };
  }
}

ipcMain.handle('mineradio-desktop-lyrics-set-glow-strength', handleDesktopLyricsGlowStrengthRequest);

/**
 * 请求主 renderer 持久化桌面歌词字号；覆盖层只负责交互，不成为第二套设置真源。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件。
 * @param {number} size 目标字号倍率。
 * @returns {Promise<{ok:boolean,size?:number,ignored?:boolean,error?:string}>} 请求结果。
 */
async function handleDesktopLyricsSizeRequest(event, size) {
  try {
    if (!isCurrentDesktopLyricsWindowSender(event)) return { ok: true, ignored: true };
    if (!desktopLyricsStateCache.enabled) return { ok: false, error: 'DESKTOP_LYRICS_DISABLED' };
    if (desktopLyricsStateCache.value.clickThrough !== false) return { ok: false, error: 'DESKTOP_LYRICS_LOCKED' };
    const currentSize = clampNumber(desktopLyricsStateCache.value.size, DESKTOP_LYRICS_SIZE_MIN, DESKTOP_LYRICS_SIZE_MAX, 1);
    const nextSize = clampNumber(size, DESKTOP_LYRICS_SIZE_MIN, DESKTOP_LYRICS_SIZE_MAX, currentSize);
    if (!sendDesktopLyricsSizeRequest(nextSize)) return { ok: false, error: 'NO_MAIN_RENDERER' };
    desktopLyricsStateCache.apply({ size: nextSize });
    sendDesktopLyricsSizeState(nextSize);
    return { ok: true, size: nextSize };
  } catch (e) {
    return { ok: false, error: e.message || 'DESKTOP_LYRICS_SIZE_FAILED' };
  }
}

ipcMain.handle('mineradio-desktop-lyrics-set-size', handleDesktopLyricsSizeRequest);

/**
 * 在解锁状态下按相对像素移动桌面歌词窗口。
 * @param {Electron.IpcMainInvokeEvent} event IPC 调用事件。
 * @param {number} dx 水平位移。
 * @param {number} dy 垂直位移。
 * @returns {Promise<{ok:boolean,ignored?:boolean,error?:string}>} 移动结果。
 */
async function handleDesktopLyricsMoveBy(event, dx, dy) {
  try {
    if (!isCurrentDesktopLyricsWindowSender(event)) return { ok: true, ignored: true };
    if (!desktopLyricsWindow || desktopLyricsWindow.isDestroyed()) return { ok: false, error: 'NO_DESKTOP_LYRICS_WINDOW' };
    if (desktopLyricsStateCache.value.clickThrough !== false) return { ok: false, error: 'DESKTOP_LYRICS_LOCKED' };
    const bounds = desktopLyricsWindow.getBounds();
    const next = {
      ...bounds,
      x: Math.round(bounds.x + clampNumber(dx, -160, 160, 0)),
      y: Math.round(bounds.y + clampNumber(dy, -160, 160, 0)),
    };
    // 先纠正实际窗口，再保存同一位置，避免只把安全坐标写盘而窗口仍在屏外。
    desktopLyricsWindow.setBounds(constrainDesktopLyricsBounds(next, { allowPartial: true }), false);
    sendDesktopLyricsWindowGeometry(true);
    rememberDesktopLyricsBounds({ force: true });
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message || 'DESKTOP_LYRICS_MOVE_FAILED' };
  }
}

ipcMain.handle('mineradio-desktop-lyrics-move-by', handleDesktopLyricsMoveBy);

ipcMain.handle('mineradio-wallpaper-set-enabled', trustedMainFrameHandler(async (_event, enabled, payload) => {
  try {
    if (enabled) createWallpaperWindow(payload || {});
    else closeWallpaperWindow();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message || 'WALLPAPER_FAILED' };
  }
}));

/**
 * 接收壁纸状态；窗口关闭后确认但拒绝封面等重载荷补丁。
 * @param {Electron.IpcMainInvokeEvent} _event IPC 调用事件。
 * @param {unknown} payload 壁纸状态补丁。
 * @returns {Promise<{ok:boolean,ignored?:boolean,error?:string}>} 主进程处理结果。
 */
async function handleWallpaperStateUpdate(_event, payload) {
  try {
    if (payload && payload.enabled === false) {
      wallpaperStateCache.setEnabled(false);
      sendWallpaperState();
      return { ok: true, ignored: true };
    }
    if (!wallpaperStateCache.enabled) return { ok: true, ignored: true };
    createWallpaperWindow(payload || {});
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message || 'WALLPAPER_UPDATE_FAILED' };
  }
}

ipcMain.handle('mineradio-wallpaper-update', trustedMainFrameHandler(handleWallpaperStateUpdate));

// 全屏可见性看门狗。移植上游 XxHuberrr/Mineradio 的
// startMainWindowFullscreenVisibilityGuard / restoreUnexpectedFullscreenVisibility：
// 全屏状态还在、窗口却已经不可见，用户看到的就是一整块黑屏，而且不会自己回来。
const FULLSCREEN_VISIBILITY_CHECK_MS = 5000;

/**
 * 停掉全屏可见性看门狗。
 * @returns {void}
 */
function clearMainWindowFullscreenVisibilityGuard() {
  if (mainWindowFullscreenVisibilityTimer) clearInterval(mainWindowFullscreenVisibilityTimer);
  mainWindowFullscreenVisibilityTimer = null;
}

/**
 * 判断主窗口是否处于「仍在全屏但已经不可见」的异常状态。
 * 用户自己收进托盘、最小化和退出流程都不算异常，不能把窗口抢回前台。
 * @param {Electron.BrowserWindow} win 当前主窗口。
 * @returns {boolean} 需要强制恢复可见性时返回 true。
 */
function shouldRestoreUnexpectedFullscreenVisibility(win) {
  if (!win || win.isDestroyed() || appQuitting || mainWindowIntentionalHide) return false;
  if (!win.isFullScreen() || win.isMinimized() || win.isVisible()) return false;
  return true;
}

/**
 * 把异常隐藏的全屏主窗口重新显示出来。
 * @param {Electron.BrowserWindow} win 当前主窗口。
 * @param {string} [reason] 触发原因，仅用于日志。
 * @returns {boolean} 实际执行了恢复时返回 true。
 */
function restoreUnexpectedFullscreenVisibility(win, reason = 'fullscreen-visibility-guard') {
  if (!shouldRestoreUnexpectedFullscreenVisibility(win)) return false;
  console.warn('[WindowRecovery] restoring unexpectedly hidden fullscreen window:', reason);
  try { win.showInactive(); } catch (_) { try { win.show(); } catch (_) { } }
  sendWindowState(win);
  return true;
}

/**
 * 进入全屏后启动可见性看门狗，退出全屏时由调用方清掉。
 * @param {Electron.BrowserWindow} win 当前主窗口。
 * @returns {void}
 */
function startMainWindowFullscreenVisibilityGuard(win) {
  clearMainWindowFullscreenVisibilityGuard();
  if (!win || win.isDestroyed()) return;
  mainWindowFullscreenVisibilityTimer = setInterval(() => {
    restoreUnexpectedFullscreenVisibility(win, 'fullscreen-watchdog');
  }, FULLSCREEN_VISIBILITY_CHECK_MS);
  if (typeof mainWindowFullscreenVisibilityTimer.unref === 'function') mainWindowFullscreenVisibilityTimer.unref();
}

// 主窗口绘制恢复。迷你播放器早就有 did-fail-load / render-process-gone 兜底，主窗口一直没有：
// 主渲染进程一崩，`transparent: true` 的无边框窗口就只剩一片全黑，而且永远不会自己回来。
const MAIN_WINDOW_SHOW_WATCHDOG_MS = 6000;
const MAIN_WINDOW_PAINT_RECOVERY_LIMIT = 3;
let mainWindowPaintRecoveryTimer = null;
let mainWindowPaintFailureCount = 0;
let mainWindowShowWatchdogTimer = null;

/**
 * 取消主窗口兜底显示的看门狗。
 * @returns {void}
 */
function clearMainWindowShowWatchdog() {
  if (!mainWindowShowWatchdogTimer) return;
  clearTimeout(mainWindowShowWatchdogTimer);
  mainWindowShowWatchdogTimer = null;
}

/**
 * 布置兜底显示看门狗。透明无边框窗口的 `ready-to-show` 在 Windows 上并不保证触发，
 * 而窗口是 `show: false` 建的 —— 事件不来就等于「双击图标什么都没发生」。
 * @param {Electron.BrowserWindow} win 主窗口实例。
 * @returns {void}
 */
function armMainWindowShowWatchdog(win) {
  clearMainWindowShowWatchdog();
  mainWindowShowWatchdogTimer = setTimeout(() => {
    mainWindowShowWatchdogTimer = null;
    if (appQuitting || !win || win.isDestroyed() || win !== mainWindow || win.isVisible()) return;
    if (mainWindowIntentionalHide || win.isMinimized()) return;
    console.warn('主窗口 ready-to-show 超时，兜底显示一次。');
    try {
      win.show();
      sendWindowState(win);
    } catch (e) {
      console.warn('主窗口兜底显示失败：', e.message);
    }
  }, MAIN_WINDOW_SHOW_WATCHDOG_MS);
  if (typeof mainWindowShowWatchdogTimer.unref === 'function') mainWindowShowWatchdogTimer.unref();
}

/**
 * 强制主窗口重画一次。从睡眠或锁屏回来之后，透明窗口的合成表面可能已经失效，
 * Chromium 不一定自己重新出图；`invalidate()` 比 reload 便宜得多，也不会打断播放。
 * @param {string} reason 触发原因，仅用于日志。
 * @returns {boolean} 实际发出重画请求时返回 true。
 */
function nudgeMainWindowRepaint(reason) {
  if (appQuitting || !mainWindow || mainWindow.isDestroyed()) return false;
  const contents = mainWindow.webContents;
  if (!contents || contents.isDestroyed() || typeof contents.invalidate !== 'function') return false;
  try {
    contents.invalidate();
    if (reason) console.log(`主窗口重画：${reason}`);
    return true;
  } catch (e) {
    console.warn('主窗口重画失败：', e.message);
    return false;
  }
}

/**
 * 调度一次主窗口绘制恢复。反复失败按次数退避，达到上限就停手只留日志 ——
 * 无限重载一个加载不起来的页面只会把「黑屏」换成「黑屏 + 满负载」。
 * @param {Electron.BrowserWindow} win 出问题的主窗口实例。
 * @param {string} reason 触发原因，写进日志用于排查。
 * @returns {boolean} 实际布置了恢复调度时返回 true。
 */
function scheduleMainWindowPaintRecovery(win, reason) {
  if (appQuitting || gpuGuardRelaunching) return false;
  if (!win || win.isDestroyed() || win !== mainWindow) return false;
  if (mainWindowPaintRecoveryTimer) return false;
  if (mainWindowPaintFailureCount >= MAIN_WINDOW_PAINT_RECOVERY_LIMIT) {
    console.warn(`主窗口恢复已达上限（${MAIN_WINDOW_PAINT_RECOVERY_LIMIT} 次），停止重试：${reason || 'unknown'}`);
    return false;
  }
  mainWindowPaintFailureCount += 1;
  const attempt = mainWindowPaintFailureCount;
  const delay = Math.min(2400, 200 * attempt * attempt);
  console.warn(`主窗口恢复调度（第 ${attempt} 次，${delay}ms 后）：${reason || 'unknown'}`);
  mainWindowPaintRecoveryTimer = setTimeout(() => {
    mainWindowPaintRecoveryTimer = null;
    if (appQuitting || gpuGuardRelaunching) return;
    if (!win || win.isDestroyed() || win !== mainWindow) return;
    const contents = win.webContents;
    if (!contents || contents.isDestroyed()) return;
    armMainWindowShowWatchdog(win);
    try {
      // 渲染进程没了的时候 reload() 会重建它；加载失败的时候 reload() 就是重试。
      // 两种情况都不需要重建 BrowserWindow，窗口位置和置顶状态因此不会被打乱。
      contents.reload();
    } catch (e) {
      console.warn('主窗口重载失败：', e.message);
      try {
        contents.loadURL(`http://127.0.0.1:${mainServerPort}`);
      } catch (loadError) {
        console.warn('主窗口重新加载地址失败：', loadError.message);
      }
    }
  }, delay);
  if (typeof mainWindowPaintRecoveryTimer.unref === 'function') mainWindowPaintRecoveryTimer.unref();
  return true;
}

async function createWindow() {
  htmlFullscreenActive = false;
  windowFullscreenActive = false;
  mainWindowIntentionalHide = false;
  clearMainWindowFullscreenVisibilityGuard();
  const preferredPort = resolvePreferredServerPort({
    instanceId: INSTANCE_ID,
    port: process.env.MINERADIO_PORT,
  });
  process.env.HOST = '127.0.0.1';
  process.env.MINERADIO_DESKTOP_MANUAL_LISTEN = '1';
  process.env.MINERADIO_UPDATE_DIR = getUpdateDownloadDir();
  process.env.MINERADIO_LOCAL_FILE_TOKEN = LOCAL_FILE_TOKEN;

  // 本地服务加载失败时必须显式报出来。这里 throw 会被 createWindow 的调用方吞成
  // 未处理的 Promise rejection：进程还活着，但窗口和本地服务都没有，用户看到的就是
  // 「双击了没反应」。v1.7.0 就是这么炸的：新增的 server.js 同级模块没进打包白名单。
  let port;
  try {
    localServer = require(path.join(APP_ROOT, 'server.js'));
    localServer.setLocalFileAuthorizer(resolveAuthorizedLocalFile);
    localServer.setLocalCoverReader((songKey) => {
      const store = getLocalLibraryStore();
      return store ? store.readAssetCover(songKey) : null;
    });
    localServer.setApiSessionToken(API_SESSION_TOKEN);
    localServer.setTranslationSettingsProvider(() => translationSettings.configuration());
    port = await localServer.startDesktopListening(preferredPort);
  } catch (e) {
    const detail = (e && e.stack) || String(e);
    console.error('[Mineradio] 本地服务加载失败:', detail);
    try { dialog.showErrorBox('Mineradio 启动失败', '本地服务加载失败，安装包可能不完整。\n\n' + detail); } catch (_) {}
    app.quit();
    return;
  }
  mainServerPort = port;
  process.env.PORT = String(port);
  try {
    await migratePrimaryProfileState(port);
  } catch (e) {
    console.warn('Profile state migration unavailable:', e.message);
  }

  const initialDisplay = screen.getPrimaryDisplay();
  const initialMinimum = windowedMinimumSize(initialDisplay);
  const initialBounds = getWindowedBounds();

  mainWindow = new BrowserWindow({
    ...initialBounds,
    minWidth: initialMinimum.width,
    minHeight: initialMinimum.height,
    show: false,
    frame: false,
    fullscreen: false,
    transparent: true,
    backgroundColor: '#00000000',
    hasShadow: true,
    autoHideMenuBar: true,
    title: process.platform === 'win32' ? APP_DISPLAY_NAME : APP_NAME,
    icon: APP_ICON_ICO,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
      backgroundThrottling: false,
    },
  });
  mainWindowLifecycleStarted = true;

  // Windows 重新分组时也会采用窗口标题，避免网页的通用标题覆盖二创版显示名。
  if (process.platform === 'win32') {
    mainWindow.on('page-title-updated', event => event.preventDefault());
  }

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    openAllowedExternalUrl(url);
    return { action: 'deny' };
  });

  installMainWindowNavigationGuard(mainWindow);
  installMainWindowNativeMoveGuard(mainWindow);

  mainWindow.webContents.once('did-finish-load', () => {
    sendWindowState(mainWindow);
  });

  // 加载成功就把恢复计数清零，否则一次开机时序抖动会永久吃掉后面的恢复配额。
  mainWindow.webContents.on('did-finish-load', () => {
    mainWindowPaintFailureCount = 0;
  });

  mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDescription, _url, isMainFrame) => {
    // errorCode -3 是 ERR_ABORTED，正常导航打断也会报，不算失败。
    if (isMainFrame === false || errorCode === -3) return;
    scheduleMainWindowPaintRecovery(mainWindow, `load-failed:${errorCode}:${errorDescription}`);
  });

  mainWindow.webContents.on('render-process-gone', (_event, details) => {
    scheduleMainWindowPaintRecovery(mainWindow, `renderer-gone:${(details && details.reason) || 'unknown'}`);
  });

  mainWindow.on('unresponsive', () => {
    // 卡死的渲染进程不直接重载：这会丢掉播放状态。先记一笔，等 responsive 没回来再说。
    console.warn('主窗口渲染进程无响应。');
  });

  mainWindow.on('responsive', () => {
    console.log('主窗口渲染进程已恢复响应。');
  });

  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (shouldExitWindowFullscreenFromInput(input, mainWindow)) {
      event.preventDefault();
      exitFullscreenToWindow(mainWindow);
    }
  });

  armMainWindowShowWatchdog(mainWindow);
  mainWindow.once('ready-to-show', () => {
    clearMainWindowShowWatchdog();
    if (mainWindowIntentionalHide || mainWindow.isMinimized()) return;
    mainWindow.show();
    sendWindowState(mainWindow);
  });

  mainWindow.on('maximize', () => {
    scheduleMainWindowMoveRelease();
    sendWindowState(mainWindow);
  });
  mainWindow.on('unmaximize', () => sendWindowState(mainWindow));
  mainWindow.on('minimize', () => {
    resetMainWindowMoveState();
    miniPlayerActive = !!miniPlayerEnabled;
    sendWindowState(mainWindow);
    if (miniPlayerActive) showMiniPlayerWindow();
    else hideMiniPlayerWindow();
  });
  mainWindow.on('restore', () => {
    resetMainWindowMoveState();
    syncRestoredMainWindow(mainWindow);
    sendWindowState(mainWindow);
  });
  mainWindow.on('show', () => {
    syncRestoredMainWindow(mainWindow);
    sendWindowState(mainWindow);
  });
  mainWindow.on('hide', () => {
    resetMainWindowMoveState();
    if (miniPlayerActive && miniPlayerEnabled) showMiniPlayerWindow();
    else hideMiniPlayerWindow();
    sendWindowState(mainWindow);
  });
  mainWindow.on('focus', () => {
    if (mainWindowIntentionalHide || mainWindowTaskbarSkipped) syncRestoredMainWindow(mainWindow);
    sendWindowState(mainWindow);
  });
  mainWindow.on('blur', () => sendWindowState(mainWindow));
  mainWindow.on('will-move', () => {
    beginMainWindowUserMove();
  });
  mainWindow.on('move', () => {
    beginMainWindowUserMove();
    scheduleWindowStateSend(mainWindow);
  });
  mainWindow.on('moved', () => {
    scheduleMainWindowMoveRelease();
    scheduleWindowStateSend(mainWindow);
  });
  mainWindow.on('resize', () => scheduleWindowStateSend(mainWindow));
  mainWindow.on('close', (event) => {
    resetMainWindowMoveState();
    const canKeepRunning = !appQuitting && closeToTrayEnabled && !!tray;
    if (canKeepRunning) {
      event.preventDefault();
      miniPlayerActive = !!miniPlayerEnabled;
      // 用户主动收进托盘：全屏可见性看门狗不能把窗口再抢回前台。
      mainWindowIntentionalHide = true;
      clearMainWindowFullscreenVisibilityGuard();
      minimizeMainWindowToTray(mainWindow);
      sendWindowState(mainWindow);
      return;
    }
    miniPlayerActive = false;
    hideMiniPlayerWindow();
  });
  mainWindow.on('closed', () => {
    mainWindowTaskbarSkipped = false;
    void videoExportManager.dispose();
    resetMainWindowMoveState();
    if (mainWindowStateTimer) {
      clearTimeout(mainWindowStateTimer);
      mainWindowStateTimer = null;
    }
    clearMainWindowShowWatchdog();
    clearMainWindowFullscreenVisibilityGuard();
    if (mainWindowPaintRecoveryTimer) {
      clearTimeout(mainWindowPaintRecoveryTimer);
      mainWindowPaintRecoveryTimer = null;
    }
    mainWindowPaintFailureCount = 0;
    closeOverlayWindows();
    miniPlayerActive = false;
    mainWindow = null;
  });
  mainWindow.on('enter-full-screen', () => {
    windowFullscreenActive = true;
    if (mainWindowIntentionalHide || mainWindowTaskbarSkipped || miniPlayerActive) syncRestoredMainWindow(mainWindow);
    setMainWindowFullscreenResizeGuard(mainWindow, true);
    sendWindowState(mainWindow);
    if (!mainWindowIntentionalHide) startMainWindowFullscreenVisibilityGuard(mainWindow);
  });
  mainWindow.on('leave-full-screen', () => {
    windowFullscreenActive = false;
    setMainWindowFullscreenResizeGuard(mainWindow, false);
    clearMainWindowFullscreenVisibilityGuard();
    // 先把"已退出全屏"推给渲染层，别等 50ms 后的边界还原顺带通知，
    // 否则渲染层的全屏遮罩要多黑这一段才知道可以回亮。上游没有这层遮罩，所以没有这一步。
    sendWindowState(mainWindow);
    setTimeout(() => {
      const targetDisplay = getFullscreenTargetDisplay(mainWindow);
      applyWindowedBounds(mainWindow, targetDisplay);
      windowFullscreenDisplayId = null;
    }, 50);
  });
  mainWindow.on('enter-html-full-screen', () => {
    htmlFullscreenActive = true;
    setMainWindowFullscreenResizeGuard(mainWindow, true);
    sendWindowState(mainWindow);
  });
  mainWindow.on('leave-html-full-screen', () => {
    htmlFullscreenActive = false;
    setMainWindowFullscreenResizeGuard(mainWindow, false);
    sendWindowState(mainWindow);
    setTimeout(() => applyWindowedBounds(mainWindow), 50);
  });

  wallpaperEngineBridge.attachWindow(mainWindow);
  try {
    await mainWindow.loadURL(`http://127.0.0.1:${port}`);
  } catch (e) {
    // loadURL 抛出来的时候窗口已经建好但还是 show: false，就这么放着等于「点了图标什么都没发生」。
    // 这里不能把异常往上抛：createWindow 的调用方只会打一行日志，窗口会永远留在隐藏状态。
    console.warn('主窗口首次加载失败：', e.message);
    scheduleMainWindowPaintRecovery(mainWindow, `initial-load-failed:${e.message}`);
  }
}

if (process.platform === 'win32') app.setAppUserModelId(APP_USER_MODEL_ID);

if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (!focusMainWindow()) {
      app.whenReady().then(() => createWindow()).catch((e) => console.error('Second instance window restore failed:', e));
    }
  });

  app.whenReady().then(async () => {
    void cleanupProfileSessionStagingInBackground(PROFILE_STATE_MIGRATION_STAGING_ROOT).catch((error) => {
      console.warn('Profile staging cleanup unavailable:', error.message);
    });
    migratePrimaryDesktopShellSettings();
    applySavedDesktopShellSettings();
    reconcileStartupEntryPath();
    wallpaperEngineBridge.configureSessionPermissions();
    await wallpaperEngineBridge.installProtocol(protocol);
    screen.on('display-metrics-changed', () => {
      keepMainWindowInsideDisplay(mainWindow);
      positionDesktopLyricsWindow();
      sendDesktopLyricsWindowGeometry(true);
      positionWallpaperWindow();
      handleMiniPlayerDisplayTopologyChanged();
      scheduleMiniPlayerRecovery(80);
      scheduleWindowStateSend(mainWindow);
      // 改分辨率或改缩放会让透明窗口的合成表面失效，和睡眠回来是同一类黑屏。
      nudgeMainWindowRepaint('display-metrics-changed');
      refreshDesktopLyricsWindow();
    });
    screen.on('display-added', () => {
      keepMainWindowInsideDisplay(mainWindow);
      positionDesktopLyricsWindow();
      sendDesktopLyricsWindowGeometry(true);
      refreshDesktopLyricsWindow();
      handleMiniPlayerDisplayTopologyChanged();
      scheduleMiniPlayerRecovery(80);
      scheduleWindowStateSend(mainWindow);
    });
    screen.on('display-removed', () => {
      keepMainWindowInsideDisplay(mainWindow);
      positionDesktopLyricsWindow();
      sendDesktopLyricsWindowGeometry(true);
      refreshDesktopLyricsWindow();
      handleMiniPlayerDisplayTopologyChanged();
      scheduleMiniPlayerRecovery(80);
      scheduleWindowStateSend(mainWindow);
    });
    powerMonitor.on('suspend', handleMiniPlayerSystemSuspend);
    powerMonitor.on('lock-screen', handleMiniPlayerScreenLock);
    powerMonitor.on('resume', handleMiniPlayerSystemResume);
    powerMonitor.on('unlock-screen', handleMiniPlayerScreenUnlock);
    // 睡眠 / 锁屏回来之后主窗口也要重画一次。此前这四个事件只接了迷你播放器，
    // 主窗口是透明无边框的，合成表面丢了之后 Chromium 不一定自己重新出图 —— 那就是一片全黑。
    powerMonitor.on('resume', () => nudgeMainWindowRepaint('system-resume'));
    powerMonitor.on('unlock-screen', () => nudgeMainWindowRepaint('screen-unlock'));
    powerMonitor.on('resume', refreshDesktopLyricsWindow);
    powerMonitor.on('unlock-screen', refreshDesktopLyricsWindow);
    powerMonitor.on('resume', () => restoreUnexpectedFullscreenVisibility(mainWindow, 'system-resume'));
    powerMonitor.on('unlock-screen', () => restoreUnexpectedFullscreenVisibility(mainWindow, 'screen-unlock'));
    createTray();
    await createWindow();
  });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
    else focusMainWindow();
  });

  app.on('window-all-closed', () => {
    if (!mainWindowLifecycleStarted) return;
    if (process.platform !== 'darwin') app.quit();
  });

  app.on('before-quit', (event) => {
    appQuitting = true;
    const waitForVideoExport = videoExportManager.hasPendingWork();
    const exportCleanup = videoExportManager.dispose();
    if (waitForVideoExport) {
      event.preventDefault();
      void exportCleanup.finally(() => app.quit());
    }
    unregisterMineradioGlobalHotkeys();
    stopGlobalMouseHotkeyHook();
    closeOverlayWindows();
    wallpaperEngineBridge.dispose();
    if (localServer && localServer.close) localServer.close();
    closeLocalLibraryWatcher();
    closeLocalLibraryStore();
  });
}
