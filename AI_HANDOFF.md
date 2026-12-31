# Mineradio AI Handoff

这个文件是给后续接管本工作区的 AI 看的。每次完成一个任务后，都要更新本文件的「已完成工作日志」和「未完成/待确认事项」，让下一位接手者能快速知道用户偏好、当前状态和最近做过什么。

## 当前权威入口（2026-12-31）

- 当前源码为 `v3.0.0`，基于 `v2.9.9`（`0941cefe`）减少大曲库同步时的重复写入。公开版本请核对 [GitHub Latest](https://github.com/oirge/Mineradio/releases/latest)。
- **仓库与身份**：远端以 `https://github.com/oirge/Mineradio.git` 为准；安装身份 `com.mineradio.desktop.oirge`（`Mineradio 二创` / `Mineradio-oirge`），用户数据目录 `%APPDATA%\Mineradio-oirge` 不可变更。
- **历史日志归档**：2026-06 至 2026-11 的完整会话与发布日志已归档至 `docs/archive/AI_HANDOFF_ARCHIVE.md`。

## 用户偏好

- 默认用中文沟通，语气直接、清楚、偏实干。
- 用户希望你主动完成任务，不要只给方案。能本地验证就本地验证。
- 除非用户明确要求“上传 GitHub / 推送 / push / 发布到 Release”，否则不要直接上传或推送到 GitHub；本地提交也要在最终说明里讲清楚。
- 用户很在意视觉质感，尤其讨厌“默认白框”“太素”“没设计感”。Mineradio 视觉方向偏黑色、玻璃、舞台、音乐可视化。
- 做网页、软件界面、安装器时，要优先考虑第一次打开的新用户是否知道软件是干什么的。
- 发布软件时，不能只上传源码。GitHub Release 通常要包含可运行安装包 exe；但 `v1.1.0` 安全发布例外，不上传 `latest.yml`，避免旧版软件内更新直接拉取。
- 安装器默认安装目录优先使用 `D:\Mineradio`，并创建桌面快捷方式。
- 更新逻辑优先轻量快速补丁；完整安装包作为兜底。
- 搜索结果要尽量优先原唱/官方版本，不希望翻唱排在原唱前面。
- 感谢名单曾确认：`emily、小天才e宝、应春日、锋将军、軌跡、林中、骊、风痕、花椰菜🥦`。

## 工作区地图

- `server.js`：本地 API、网易云代理、搜索、首页数据、更新检查、完整安装包下载、快速补丁应用。
- `public/index.html`：主界面和大部分前端逻辑，体量很大，修改前先用 `rg` 定位。
- `desktop/`：Electron 主进程、preload、窗口和系统集成。
- `build/`：应用图标、NSIS 安装器脚本、安装器视觉资源、after-pack 资源注入。
- `dist/`：本地构建产物，已被 git 忽略。根部只放当前发布资产。
- `updates/`：软件运行时更新区，已被 git 忽略。下载和补丁备份分开。
- `backups/`：人工归档/历史实验备份，已被 git 忽略。不要和 `updates/` 混用。
- `node_modules/`：依赖目录，通常不要手动整理。

## 本地分区约定

### dist 发布区

`dist` 根部只保留当前可发布资产。发布前必须确认安装包、blockmap、`latest.yml`、版本号和 GitHub Release 资产一致：

- `Mineradio-oirge-<version>-Setup.exe`
- `Mineradio-oirge-<version>-Setup.exe.blockmap`
- `Mineradio-<from>-to-<to>.patch.json`

其它内容放到：

- `dist/_archive/previous-releases/`：旧安装包和旧 blockmap。
- `dist/_archive/inconsistent-builds/`：和 `latest.yml` 不匹配的构建，保留但不用于发布。
- `dist/_previews/`：截图、安装器预览、图标预览。
- `dist/_logs/`：builder debug 等构建日志。

### updates 更新区

- `updates/downloads/`：运行时下载的完整安装包或更新资产。
- `updates/backups/patches/`：快速补丁覆盖文件前的备份。
- `updates/tmp/`：临时文件。

对应代码常量在 `server.js`：

- `UPDATE_WORK_DIR`
- `UPDATE_DOWNLOAD_DIR`
- `UPDATE_PATCH_BACKUP_DIR`

### backups 备份区

- `backups/public-html/`：历史前端实验 HTML。
- `backups/tool-cache/`：本地工具缓存或历史缓存文件。

这个目录是人工归档区，不参与软件更新流程。

## 已完成工作日志

### 2026-12-31（v3.0.0 优化大曲库增量同步）

- 按用户指定使用 `v3.0.0` 发布首阶段曲库优化。`v2.9.10`（`6943c3a1`）为内部候选草稿，公开升级路径为 `v2.9.9` → `v3.0.0`。
- `desktop/local-library-store.js` 在增量扫描取得完整清单后，跳过字段与排序都相同的文件记录。仍按整根扫描结果核对增删、更新排序与摘要，指纹变化时清除旧标签索引。
- 复用既有 SQLite 数据库和同根串行队列，截断扫描保留未遍历到的文件。仅请求快照时按原排序取六列。目录、清理和摘要一起提交，文件仍按 4000 行分批提交。
- 修复依赖审计阻断，两份锁文件的 js-yaml 更新到 4.3.3，Folia 的 ws 更新到 7.5.16 和 8.23.4。

### 2026-12-29（v2.9.9 桌面歌词译文逐字同步高亮）

- 为桌面歌词译文新增跟随原文进度的逐字/逐词高亮：中文按字词、英文按单词分段，多行译文按阅读顺序逐块点亮，并保持原文逐字高亮、滚动、双行发光与布局不变。
- 本地 Node 回归 1893 项中的 1892 项通过（1 项可选性能基准跳过），无头浏览器复验中英文译文与原文同步点亮。发布走 `release/v2.9.9` PR 与新建的 annotated tag。
- 同时将 `vendor-src/folia` 的 `node-forge` 覆写至 `1.6.0`，修复 `GHSA-9qhm-wq3j-j774` 与 `GHSA-q5xr-2c22-5qfr` 两项高危公告；`npm run audit:security` 双锁文件高危/严重漏洞均为 0。

### 2026-12-24（Folia 依赖安全修复与工作区整理）

- 修复 `vendor-src/folia` 两个未豁免高危依赖漏洞：将 `axios` 升级至 `^1.23.0`（修复 `GHSA-6746-99mh-37fc`），并在 `overrides` 中固定 `parse5` 为 `8.1.1`（修复 `GHSA-wp8c-jm64-5g84`），`npm run audit:security` 双锁文件高危/严重漏洞归零通过。
- 同步 `AGENTS.md`、`docs/PROJECT_MEMORY.md`、`AI_HANDOFF.md` 至 `v2.9.7` 基线，清理已合入的本地旧分支及临时验证日志。

### 2026-12-21（v2.9.7 同步 Folia 上游视觉与歌词解析更新）

- 基于 `v2.9.6`（`8fe6a11e`）同步 Folia 上游 PR（#1352/#1445/#1473/#1474/#1482/#1483）：新增「调谐」像素歌词样式，升级 Nebbia 昼景/雪夜与融雪玻璃效果、Nomand ASCII 背景，并修复 LRC 整秒与双中括号行首时间戳解析，合并 PR #220（`d56f0cdb`）。

### 2026-12-14（v2.9.6 桌面歌词与托盘恢复）

- 修复重复透明度、同文重唱和句内回拖后停在末尾的问题，保留迟到译文的原文进度，降低小字光晕。两档宽度、三种对齐、普通及逐字时间轴共 12 组浏览器复验通过。
- Windows 收进托盘时保持主窗口最小化并移除任务栏按钮。补齐系统还原、直接显示和全屏还原路径。新增独立的 Windows 原生窗口检查。
- 在万首队列中复现了 Tab 跨行后自动居中动画把焦点从目标行拉回页面的问题。主动定位应终止同一列表的滚动动画，保留其余动效。Windows 测试由父进程在 Electron 退出后清理隔离目录，视频验收逐次检查隐藏导出页发出的纯视频请求。玻璃截图定位与截图共用原有 30 秒预算。

### 2026-12-12（Electron 45.7.0 升级 + 历史文档归档）

- 升级 `electron` 从 `43.9.1` 至 `45.7.0`（`--save-exact`），完成依赖树安全审计（`npm run audit:security` 通过，高危/严重 0）。
- 将 `RELEASE.md`、`docs/PROJECT_MEMORY.md`、`AI_HANDOFF.md` 的大体积历史记录无损归档至 `docs/archive/`，清理 `AGENTS.md` 顶部的历史重复大段，刷新 `docs/HANDOFF_NEXT_CHAT.md` 至 `v2.9.4` 基线。
- 将新建的 `docs/archive/*.md` 纳入 `tests/doc-encoding-integrity.test.js` UTF-8 / 无 BOM / 反乱码门禁。

## 未完成/待确认事项

- 后续提速需在 Windows 打包版测量从文件写完到可搜索、可播放的时间，覆盖慢拷贝、监控溢出与重连。数据库同步耗时只覆盖其中一个阶段。
- 原生窗口样式检查无法替代各版 Windows 任务管理器和 Alt+Tab 的人工观察。未经要求不要操作本机安装版或用户曲库。

## 每次任务完成后的固定动作

1. 更新本文件的「已完成工作日志」。
2. 如果发现新问题，更新「未完成/待确认事项」。
3. 如果整理了文件，更新「工作区地图」或「本地分区约定」。
4. 如果改了代码，至少运行相关语法检查或构建检查。
5. 如果改了安装包或更新逻辑，检查安装包、blockmap、校验文件和 GitHub Release 是否一致；安全发布时特别确认不要误上传 `latest.yml`。
6. 最后确认 `git status --short`，说明哪些已提交、哪些只是本地忽略产物。
