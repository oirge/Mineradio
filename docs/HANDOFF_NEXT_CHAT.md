# Mineradio Next Chat Handoff

更新时间：2026-12-12

## 新对话先执行

**仓库以 GitHub `https://github.com/oirge/Mineradio` 为准，本地路径随机器变化**；不要照抄旧文档里的历史绝对路径。先确认仓库再读文档：

```powershell
git remote -v
git status --short --branch
git log --oneline -5 --decorate
Get-Content AGENTS.md -Encoding UTF8
Get-Content docs\PROJECT_MEMORY.md -Encoding UTF8
Get-Content docs\HANDOFF_NEXT_CHAT.md -Encoding UTF8
```

如涉及 3D 歌单架、玻璃 SVG 质感、发布或安装包，再读：

```powershell
Get-Content docs\3D_PLAYLIST_SHELF_MEMORY.md -Encoding UTF8
Get-Content docs\GLASS_SVG_TEXTURE.md -Encoding UTF8
Get-Content CHANGELOG.md -Encoding UTF8 -TotalCount 120
Get-Content RELEASE.md -Encoding UTF8
Get-Content package.json -Encoding UTF8
```

## 当前状态

- 线上已发布最新版：`v2.9.4`（2026-12-12，歌词翻译修复，修复中文歌词英译显示 `//` 及自动补译旧缓存）。PR #217 merge `ab752cf5`，annotated tag `v2.9.4` 指向 `858b562b`。
- 当前维护分支：`chore/electron-45-and-doc-archive`（基于 `main` `ab752cf5`）：
  1. Electron 运行时由 `43.9.1` 升级至 `45.7.0`（`--save-exact`），双依赖树 `npm run audit:security` 通过（高危/严重漏洞 0）。
  2. 将 `RELEASE.md`、`docs/PROJECT_MEMORY.md`、`AI_HANDOFF.md` 历史长日志无损归档至 `docs/archive/`，清理 `AGENTS.md` 顶部历史冗余大段，并将归档文件纳入 `tests/doc-encoding-integrity.test.js` UTF-8 / 无 BOM / 反乱码门禁。
- GitHub 仓库：`https://github.com/oirge/Mineradio`。`package.json` 发布配置 owner/repo 为 `oirge/Mineradio`，安装身份为 `com.mineradio.desktop.oirge`（`Mineradio 二创` / `Mineradio-oirge`），用户数据目录 `%APPDATA%\Mineradio-oirge` 不可变更。
- 发布分支规则：`main` 是发布线，发版走 `release/vX.Y.Z` 分支 + PR（**用 merge commit 合，绝不 squash**，否则 tag 会离开 `main` 可达历史），annotated tag 固定在发布提交上。

## 最近完成

- 2026-12-12（维护分支 `chore/electron-45-and-doc-archive`，待用户确认是否合并/发版）：升级 `electron` 至 `45.7.0`；归档 `RELEASE.md` / `docs/PROJECT_MEMORY.md` / `AI_HANDOFF.md` 历史日志至 `docs/archive/`；刷新 `AGENTS.md` 与本交接文档。
- 2026-12-12：发布 `v2.9.4`（PR #217 merge `ab752cf5`），修复歌词翻译中部分中文歌词英文译文显示 `//` 的问题，并自动补译旧缓存中的 `//` 条目。
- 2026-12-12：发布 `v2.9.3`（PR #216 merge `3c87f225`），新增 `public/lazy-feature-loader.js`，将 Wallpaper Engine、视频导出与 M3U 歌单导入导出脚本改为按需加载，减少启动阶段同步脚本解析开销。
- 2026-12-11：发布 `v2.9.2`（PR #215 merge `9d5ac050`），优化 Folia 云阶歌词预热并修复静音后调音量同步解除静音。
- 2026-12-10：发布 `v2.9.1`（PR #214 merge `940ec329`），歌单导入支持重选音乐目录、兼容 GB18030 旧 M3U，并更新翻译与 Electron 运行组件。
- 2026-12-09：发布 `v2.9.0`（PR #213 merge `5563e61e`），优化默认歌词翻译首选模型等待与备用模型切换策略。
- 更早版本记录见 `RELEASE.md` 与 `docs/archive/RELEASE_ARCHIVE_up_to_v2.7.md`，历史会话记忆见 `docs/archive/PROJECT_MEMORY_ARCHIVE.md` 与 `docs/archive/AI_HANDOFF_ARCHIVE.md`。

## 已知验证

- 全量 Node 回归：`npm test`（`node --test --test-concurrency=1 tests/*.test.js tests/*.test.mjs`），当前约 1,860+ 项用例。
- 文档编码门禁：`tests/doc-encoding-integrity.test.js` 检查全部核心文档与 `docs/archive/*.md` 必须是合法 UTF-8、无 U+FFFD、无 GBK 乱码、无 BOM，已接入 `Verify`。
- 依赖安全门禁：`npm run audit:security` 检查 desktop 与 folia 双锁文件，高危/严重漏洞 0。
- Folia 产物门禁：`npm run check:folia` 校验 `public/vendor/folia/` 产物一致性。
- 所有本地测试保持低优先级、串行、无可见 Electron/GUI；除非用户明确要求，不启动会占用桌面的长期测试进程，不操作 `%APPDATA%\Mineradio-oirge`。

## 后续优先级

- 待用户确认是否将 `chore/electron-45-and-doc-archive` 推送并合并到 `main`（或结合后续优化一起发版 `v2.9.5`）。
- 候选优化方向：Folia 直启场景按需延迟加载 `three.min.js`（进一步降低 Folia 首屏同步脚本解析开销）。

## 不要做

- 不要修改不存在或旧归档的外层源码目录，也不要修改 `%APPDATA%\Mineradio-oirge` 用户数据目录或安装身份。
- 不要用 PowerShell 默认编码重定向重写中文 Markdown 文档（必须使用 UTF-8 无 BOM）。
- 不要恢复旧的侧边栏闪烁、控制台播放暂停失效、3D 歌单架强制切回星河等问题。
- 不要把搜索结果、左侧歌单、3D 歌单架的性能优化做成一次性渲染全部内容。
- 不要把玻璃 SVG 黄金质感改成普通毛玻璃或廉价透明面板。
- 后台验证默认保持低优先级、串行、无可见 Electron/GUI；除非用户明确要求，不要启动会占用桌面的长期测试进程。
