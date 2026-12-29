# Mineradio Project Memory

这个文件用于解决新开对话时“失忆”的问题。每次用户明确说“保留”“喜欢”“这个很好”“记住”“保存一下”等表达时，要把关键结论追加到这里。

## Stable Project Facts

- 当前源码为 `v2.9.9`，基于 `v2.9.8`（PR #221 合并为 `855e0521`，发布提交 `42030060`）为桌面歌词译文加入同步逐字/逐词高亮，并将 Folia 的 `node-forge` 覆写至 `1.6.0` 修复两项高危公告，沿用 Electron `45.7.0`。
- GitHub 仓库：`https://github.com/oirge/Mineradio.git`（本地检出路径随机器变化，不要硬编码旧路径）。
- 安装身份与数据身份：`appId` 为 `com.mineradio.desktop.oirge`、`productName` / 快捷方式为 `Mineradio 二创`、`executableName` 为 `Mineradio-oirge`；用户数据目录固定为 `%APPDATA%\Mineradio-oirge`（由 `tests/coexist-with-upstream-install.test.js` 钉住，绝不可更改）。
- 发布分支规则：`main` 是发布线，发版走 `release/vX.Y.Z`（或功能分支）+ PR，**必须用 merge commit 合并（绝不 squash）**，annotated tag 固定在发布提交上。Windows x64 NSIS 只发布安装器、blockmap、`latest.yml` 和 SHA256 清单。
- 网络代理：需要代理时优先使用 `http://127.0.0.1:7897`（`HTTP_PROXY` / `HTTPS_PROXY` / `ALL_PROXY`）。
- 安装包样式：按 `docs/INSTALLER_STYLE.md` 的中文极简黑白蓝格式打包。
- 历史版本详细快照与 2026-06 至 2026-11 的完整记忆条目已归档至 `docs/archive/PROJECT_MEMORY_ARCHIVE.md`。

## Workspace Organization

- 源码以远端 `https://github.com/oirge/Mineradio.git` 检出为准；前端主逻辑在 `public/app.js` 与 `public/index.html`，按需加载模块入口在 `public/lazy-feature-loader.js`，嵌入 Folia 源码在 `vendor-src/folia/`（产物在 `public/vendor/folia/`），主进程在 `desktop/`，本地服务在 `server.js`。
- 根目录 `AGENTS.md` 记录项目规则与 `.context/` 索引；`docs/HANDOFF_NEXT_CHAT.md` 与 `AI_HANDOFF.md` 负责新对话交接；历史长日志归档在 `docs/archive/`。

## Visual And Interaction Preferences

- 用户喜欢播放器当前 SVG 玻璃质感；这是黄金版本，见 `docs/GLASS_SVG_TEXTURE.md`。
- 玻璃质感可以套到搜索栏、小按钮等区域，但不要改变播放器控制台当前质感核心。
- 透明度不能太低，否则会显得廉价；背景内容复杂时需要微弱毛玻璃和浅填充渐变避免眼花。
- UI 高亮颜色、自定义色、Home 填充/边框颜色要尽量覆盖广泛，不要只覆盖几个按钮。
- 歌手名默认白色，不要跟随自定义高亮色变得难读。
- 性能优化必须保持视觉质量、丝滑度和帧数稳定，不能把效果砍掉换低占用。
- 3D 歌单架控制台和手感边界见 `docs/3D_PLAYLIST_SHELF_MEMORY.md`。

## Important Known Sensitive Areas

- `public/index.html` 很大，主 UI、CSS、视觉预设、播放控制都在里面。改动要用 `rg` 精确定位，避免大块重写。
- 播放暂停按钮曾多次失效，涉及天气电台、下一首、歌单加载后的同步状态。修复时必须实机验证控制台按钮。
- Emily 视觉预设入场和切歌动画曾有卡顿跳帧，优化时要避免拖沓和最后一下跳跃。
- 3D 歌单架曾出现强制回星河预设、详情页遮挡、滚动卡手、按钮设计偏差等问题。
- 左侧歌单页曾因一次性加载过多导致 CPU 高和回弹刷新，后续要做虚拟化/分批渲染，不要回到全量渲染。
- 搜索栏 SVG 玻璃曾出现右侧缺失、偏移、白色渐变廉价感；修复时要检查黑底和亮底。

## How To Add New Memory

追加格式：

```markdown
### YYYY-MM-DD - 简短标题

- 用户认可/要求保留：
- 涉及文件：
- 关键参数/实现：
- 禁止回退或改坏的点：
```

## Memory Entries

### 2026-12-14 - 桌面歌词与 Windows 托盘

- `public/desktop-lyrics.html` 保持字面原色，透明度只应用一次。固定模式保留淡入，逐字高亮与滚动共用宿主进度。补到的译文不重启原文，同文重唱和回拖需要释放单向滚动限制。详见 `docs/DESKTOP_LYRICS_VISUAL.md`。
- `desktop/main.js` 只在关闭到托盘时移除主窗口任务栏按钮。普通最小化保留按钮，系统直接还原也要恢复按钮并收起迷你播放器。保留两类辅助窗口的工具窗口样式。
- `scripts/verify-desktop-windows.js` 在 GitHub 托管的 Windows 临时桌面验证原生窗口状态。该测试不读取用户配置，也不检查任务管理器的人工分组视图。

### 2026-12-12 - Electron 45.7.0 升级与历史文档归档

- 用户认可/要求保留：按用户选择先执行「升级 Electron 至 45.7.0」与「文档瘦身归档及交接刷新」，保持主文档轻量可读且历史记录零丢失。
- 涉及文件：`package.json`、`package-lock.json`、`AGENTS.md`、`RELEASE.md`、`AI_HANDOFF.md`、`docs/PROJECT_MEMORY.md`、`docs/HANDOFF_NEXT_CHAT.md`、`docs/archive/*.md`、`tests/doc-encoding-integrity.test.js`。
- 关键参数/实现：Electron 固定为 `45.7.0`；`RELEASE.md`、`docs/PROJECT_MEMORY.md`、`AI_HANDOFF.md` 的旧日志分别无损迁入 `docs/archive/`，并纳入 `tests/doc-encoding-integrity.test.js` UTF-8 / 无 BOM / 反乱码门禁。
- 禁止回退或改坏的点：不要删除 `docs/archive/` 归档文件；不要用 PowerShell 默认编码重写中文 Markdown 文档；不要更改 `%APPDATA%\Mineradio-oirge` 数据目录与安装身份。
