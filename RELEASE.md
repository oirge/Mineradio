# v3.0.0 优化大曲库增量同步

- 曲库增量扫描取得完整清单后，SQLite 文件表跳过字段与排序均相同的记录。同步仍核对增删、更新根目录摘要，并在文件指纹变化时清除旧标签索引。
- 只读扫描快照时，文件查询从 32 列缩至 6 列。目录、过期文件清理与根摘要在同一个事务中提交，出错可重试。
- 扫描达到访问上限时保留未遍历到的记录。已有曲库可直接沿用原数据库结构。
- 桌面构建与 Folia 的 js-yaml 升至 4.3.3，Folia 的 ws 分别升至 7.5.16 和 8.23.4。
- 从 v2.9.9 可直接升级到 v3.0.0，沿用已有曲库和设置。版本说明见 `CHANGELOG.md`，实际资产与发布时间见 [v3.0.0 发布页](https://github.com/oirge/Mineradio/releases/tag/v3.0.0)。

# v2.9.9 桌面歌词译文逐字同步高亮与依赖安全修复

- Windows 打包通过 electron-builder 自带的 `UninstallerReader` 直接提取卸载器，检查类型、长度和 CRC 后再嵌入正式安装包。临时生成器不再以正式安装包的文件名落盘或运行。发布流程在 GitHub 托管 Windows 系统上检查正式安装器的欢迎页，不执行安装。
- 桌面端和 Folia 的 `tar` 统一锁定为 `8.2.3`，修复 `GHSA-q6pp-gp3x-fc7h` 与 `GHSA-qxp6-2fh7-hvwj`。
- 桌面歌词译文跟随原文逐字进度同步高亮：使用 `Intl.Segmenter` 按中文词语/英文单词分段，多行译文按阅读顺序逐块点亮，块内保持金色到青色的连续渐变。
- 原文的逐字高亮、滚动、双行发光与布局参数保持不变；无 `Intl.Segmenter` 时回退到兼容分段，分段拼接异常时退回整段译文避免漏字。
- 修复 `vendor-src/folia` 依赖树中 `node-forge` 的两项高危安全公告（`GHSA-9qhm-wq3j-j774`、`GHSA-q5xr-2c22-5qfr`），通过 `overrides` 固定 `1.6.0`；`npm run audit:security` 双锁文件高危/严重漏洞均为 0。
- 版本说明见 `CHANGELOG.md`，实际资产与发布时间见 [v2.9.9 发布页](https://github.com/oirge/Mineradio/releases/tag/v2.9.9)。

# v2.9.8 依赖安全修复与文档基线维护

- 修复 `vendor-src/folia` 依赖树中的两项高危漏洞（`axios` 升级至 `^1.23.0` 修复 `GHSA-6746-99mh-37fc`，`parse5` 覆写为 `8.1.1` 修复 `GHSA-wp8c-jm64-5g84`），`npm run audit:security` 双锁文件高危/严重漏洞均为 0。
- 版本说明见 `CHANGELOG.md`，实际资产与发布时间见 [v2.9.8 发布页](https://github.com/oirge/Mineradio/releases/tag/v2.9.8)。

# v2.9.7 Folia 上游视觉与歌词解析同步

- 同步 Folia 上游（截至 `20381e2`）适用于嵌入式本地播放器的核心更新：新增「调谐」（Tune）像素/字符画歌词样式（PR #1474/#1482/#1483），升级「雾笺」（Nebbia）昼景/雪夜街道、融雪玻璃与凝露流萤（PR #1473，不含专有模型权重的 `fontStrokes`），新增「漫游」（Nomand）WebGL2 ASCII 字符画背景效果（PR #1352），并修复 LRC 整秒与双中括号行首时间戳解析（PR #1445）。
- 版本说明见 `CHANGELOG.md`，实际资产与发布时间见 [v2.9.7 发布页](https://github.com/oirge/Mineradio/releases/tag/v2.9.7)。

# v2.9.6 桌面歌词清晰度与托盘恢复

- 延续 `3fdc9bee` 的桌面歌词和 Windows 托盘改动。固定歌词只做淡入，透明度只合成一次，双行光晕使用原文缓存。回拖或遇到相同原文时，高亮与滚动重新定位。
- 普通最小化保留任务栏按钮。关闭到托盘时主窗口保持最小化并移除按钮，直接恢复或重新激活播放器后恢复按钮并收起迷你播放器。原生检查见 `Verify desktop windows`。
- 大队列使用键盘跨出当前已渲染的行时，主动定位会停止同一列表未完成的自动居中滚动，避免刚获得焦点的行被移除。
- 版本说明见 `CHANGELOG.md`，实际资产与发布时间见 [v2.9.6 发布页](https://github.com/oirge/Mineradio/releases/tag/v2.9.6)。

# v2.9.5 Electron 45 运行时升级与工程维护

- [PR #218](https://github.com/oirge/Mineradio/pull/218) 合并为 `8da7d434`，发行标签指向 `41d60569`。[v2.9.5](https://github.com/oirge/Mineradio/releases/tag/v2.9.5) 于北京时间 2026-12-12 15:31:39 公开。升级 Electron 至 45.7.0，归档历史发布和交接记录。

# v2.9.4 歌词翻译修复

- 修复开启歌词翻译后，部分中文歌词的英文译文显示为 `//` 的问题；播放或预翻译队列歌曲时自动补译旧缓存中的 `//` 条目，复用已有有效译文。
- 发行标签 `v2.9.4` 指向 `858b562b`，PR #217 合并提交为 `ab752cf5`。

# v2.9.3 启动脚本按需加载优化

- 将 Wallpaper Engine、视频导出与 M3U 歌单导入导出脚本改为按需加载（`public/lazy-feature-loader.js`），减少启动阶段同步脚本解析开销；已启用或保存的 Wallpaper Engine 壁纸改为页面就绪后非阻塞恢复。
- 发行标签 `v2.9.3` 指向 `ca01cfcf`，PR #216 合并提交为 `3c87f225`。

# v2.9.2 云阶歌词提速与静音修复

- 优化 Folia 云阶歌词预热，复用下一句排版结果；修复静音后调节音量大于 0 时立即解除静音并同步滑杆、图标与实际输出。
- 发行标签 `v2.9.2` 指向 `6f1a9309`，PR #215 合并提交为 `9d5ac050`。

# v2.9.1 歌单导入与翻译修复

- 修复歌词翻译，歌单导入支持选择新音乐目录重新匹配换盘歌曲，兼容 GB18030 编码旧 M3U 歌单，并更新 Electron 运行组件。
- 发行标签 `v2.9.1` 指向 `a8d9d7e7`，PR #214 合并提交为 `940ec329`。

# v2.9.0 歌词翻译请求优化

- 默认歌词翻译每批先单独等待首选模型，超时、失败或返回无效译文后再依次尝试备用模型；每批等待上限延长至 90 秒，自动选型最多同时尝试两个模型。
- 发行标签 `v2.9.0` 指向 `bc4cf030`，PR #213 合并提交为 `5563e61e`。

# v2.8.9 歌单交换、歌曲时刻与歌词视觉更新

- 支持单张歌单 M3U/M3U8 导入与 M3U8 导出；新增歌曲「时刻」片段与笔记标记（Mineradio 与 Folia 共用并支持整机备份迁移）；优化 3D 舞台长歌词适配、Folia 分词与逐字时间戳冲突排版及电台卡揭晓动效。
- 发行标签 `v2.8.9` 指向 `22519976`（PR #212）。

# v2.8.8 曲库同步、睡眠定时与歌词翻译修复

- 同一曲库根的扫描和写入按顺序执行。旧版留下的不完整索引会重新扫描，多目录各自保存索引。原地修改音频标签、外置歌词或封面会触发刷新。
- 交叉淡化遵守「播完本曲后暂停」，重设睡眠定时会保留新的倒计时，后台倍速播放按实际时长记账。长歌词使用完整缓存键，自动翻译按假名识别日文，中文译文校验会拒绝带假名的日文回复。
- 本地 Node 回归 1828 项通过、0 失败、1 项可选跳过。无头浏览器的玻璃 7 项、播放 6 项、翻译 7 项和一万首曲库 15 项均已通过。翻译和一万首曲库专项各有一次本机失败后复测通过。
- 云端原生翻译布局和实际视频导出通过。PR 完整 Verify 第一次通过曲库和启动专项，随后字幕面板截图超时。第二次在一万首队列的键盘焦点检查超时。同一候选提交的本机对应专项复测通过。[原生布局](https://github.com/oirge/Mineradio/actions/runs/47068275084) · [视频导出](https://github.com/oirge/Mineradio/actions/runs/47068214499) · [完整 Verify](https://github.com/oirge/Mineradio/actions/runs/47068214746)
- Windows 正式构建通过，使用发行包内默认翻译配置完成 6 行英译中，并通过留空模型配置完成 6 行日译中。[Windows 构建](https://github.com/oirge/Mineradio/actions/runs/47068276594)
- 发行标签 `v2.8.8` 指向 `42a6263262bce576a31b04e2fa5b562b5f99333a`，annotated tag 对象为 `586de9dd6b476831fe051ac204c9f03705529bd9`。合并提交 `b9b6e5a854f60e78f7338aa06d6cd2b84650e41c` 与标签文件树一致。[PR #210](https://github.com/oirge/Mineradio/pull/210)
- v2.8.8 于北京时间 2026-12-03 16:53:38 公开并设为最新版，Release ID 为 `467456737`。四项资产完整回下载，大小和 SHA-256 与 GitHub 元数据及清单一致，安装包 SHA-512 与 `latest.yml` 一致。安装包为 `122582346` 字节，FileVersion 和 ProductVersion 均为 `2.8.8`，SHA-256 为 `657b90f7a30a4f0f7f24c7a53240886a7acb1be2230b2fdf6a20a68e97ded963`。只读核对了包内修复源码。[公开发布页](https://github.com/oirge/Mineradio/releases/tag/v2.8.8)
- 匿名 Latest API 与公开更新清单校验通过。隔离运行 v2.8.7，检测到 v2.8.8、正确的安装包地址和四条中文更新说明。验证报告位于 `verification/release-v2.8.8/`。

# v2.8.7 歌词翻译与模型切换修复

- 按目标语言分批，使用逐行校验结果选择模型。保留可用的部分译文，超时后优先尝试还没轮到的模型，按接口返回的等待时间重试。
- 本地 Node 回归 1813 项通过、0 失败、1 项可选跳过，翻译设置浏览器检查 7 项通过。云端原生翻译布局、视频导出以及发布流程中的 48 项模型选型和重试测试通过。PR 的完整 Verify 在液态玻璃专项失败。[原生翻译布局](https://github.com/oirge/Mineradio/actions/runs/46839879201) · [视频导出](https://github.com/oirge/Mineradio/actions/runs/46839878970) · [PR Verify](https://github.com/oirge/Mineradio/actions/runs/46839878966)
- 首次构建以生产安装包的默认配置实际完成六行英译中。留空选型的六行日译中收到 HTTP 429，接口给出约 19.5 小时等待时间。正式构建再次完成默认配置六行英译中，并依据接口等待时间暂缓留空模式真接口复测。两次候选的生产代码一致。[首次实测](https://github.com/oirge/Mineradio/actions/runs/46838470918) · [正式 Windows 构建](https://github.com/oirge/Mineradio/actions/runs/46839870854)
- 发行标签指向 `38e788b7df7b8359af811e7c6a5230af531aab0b`，annotated tag 对象为 `0ea43d57`。PR #207 合并为 `029ac455951ed338e511d669cf8cf619c7f0140c`，与标签文件树一致。[PR #207](https://github.com/oirge/Mineradio/pull/207)
- v2.8.7 于北京时间 2026-12-02 16:22:55 公开并设为最新版，Release ID 为 `465998363`。四项发布文件已完整回下载，SHA-256 和大小与 GitHub 元数据及清单一致，安装包 SHA-512 与 `latest.yml` 一致。安装包大小为 `122580250` 字节，FileVersion 和 ProductVersion 均为 `2.8.7`，SHA-256 为 `3a3b5e6725d57ab87af5e3fb8d480c2234d0a7af83aa1737e9e2e3f22db3d4b0`。只读解包核对了翻译模块和本地代理源码。[公开发布页](https://github.com/oirge/Mineradio/releases/tag/v2.8.7)
- 匿名 Latest API 与公开更新清单校验通过。隔离运行 v2.8.6 的更新服务，成功检测到 v2.8.7、正确的安装包和三条更新说明。验证报告位于 `verification/release-v2.8.7/`。

# v2.8.6 静音音量与翻译可用性修复

- 静音热键解除静音时恢复之前的音量，覆盖 1% 及更低的音量。Folia 重复取消静音时保持当前音量。
- 翻译从同一接口自动发现并尝试模型，可留空自动选择，成功模型会缓存。首个模型响应较慢时会在保留该请求的同时尝试其他模型。遇到不兼容的温度参数时会省略参数后再试。[模型选择细节](docs/TRANSLATION_MODEL_SELECTION.md)
- 本地 Node 回归 1804 项通过、0 失败、1 项可选跳过。翻译设置 7 项、播放设置 6 项和液态玻璃 7 项无头浏览器检查通过。PR 与合并提交的 Windows 原生翻译布局和视频导出通过。PR 的完整 Verify 在液态玻璃截图步骤超时。[PR Verify](https://github.com/oirge/Mineradio/actions/runs/46828141140) · [合并后原生布局](https://github.com/oirge/Mineradio/actions/runs/46829657276) · [合并后视频导出](https://github.com/oirge/Mineradio/actions/runs/46829657244)
- 未公开候选标签更新至 `1b61cf16aa484f2cd08230d105fedd4c5671913c`，annotated tag 对象为 `d42fe8f0`。PR #205 合并为 `9e1e8a34b9557933634c940ae2e8f39646284146`，与发行标签的文件树一致。[PR #205](https://github.com/oirge/Mineradio/pull/205)
- 首次新候选构建用安装包默认配置成功完成英译中，留空自动选择的日译中超时。同一提交复跑时，两种配置共六行译文全部通过。发布流程还核对了生产 ASAR 中翻译模块与验证源码的字节一致性。[Windows Build and Release](https://github.com/oirge/Mineradio/actions/runs/46828139648/attempts/2)
- Windows 版于北京时间 2026-12-02 15:10:33 公开并设为最新版，Release ID 为 `465928696`。四项发布资产均完整回下载，文件大小和 SHA-256 与发布元数据及清单一致，安装包 SHA-512 与 `latest.yml` 一致。安装包为 `122580772` 字节，FileVersion 与 ProductVersion 均为 `2.8.6`，SHA-256 为 `5f09746774a81f179bece51fc28552b7590f744f5c12044710bce00100c1694f`。只读解包复核了静音、翻译和本地代理代码。[公开发布页](https://github.com/oirge/Mineradio/releases/tag/v2.8.6)
- 匿名 Latest API 与公开更新清单通过核验。隔离运行 v2.8.5 真实更新接口，成功检测到 v2.8.6、正确的安装器和三条中文更新说明。验证报告位于 `verification/release-v2.8.6/`。

# v2.8.0 各界面启动提速

- Mineradio 简洁与 DIY 界面减少重复首页及设置渲染，热键弹窗按需创建，封面占位与设置液态玻璃保留原有像素。Folia 提前加载当前语言与播放器资源，优先准备上次使用的唱片墙、海报墙或电台墙，影厅控件与 3D 资源并行启动。
- 同机空曲库无头 Chromium 对比已发布的 v2.7.9，普通歌词页就绪中位数由 804 ms 降至 666 ms，8 组中 7 组缩短。对比上一轮本地候选，简洁与 DIY 分别从 630、1,308 ms 降至 526、1,163 ms，三种墙面减少 135–253 ms，影厅真实 3D 首帧由 3,289 ms 降至 2,008 ms。Windows 安装版冷启动未计时。详见 [启动复测](docs/STARTUP_PERFORMANCE.md)。
- 本地 Node 1776 项通过、0 失败、1 项可选跳过。Folia 类型、产物与 133 项单测通过，启动实播、中英文、墙面及七项玻璃检查通过。云端原生翻译布局通过，PR 与合并提交的实际视频导出及独立解码通过。[原生布局](https://github.com/oirge/Mineradio/actions/runs/45929775830) · [PR 视频导出](https://github.com/oirge/Mineradio/actions/runs/45929751518) · [合并后视频导出](https://github.com/oirge/Mineradio/actions/runs/45930418445)
- PR Verify 通过启动专项，随后在点击字幕设置关闭按钮时超时，与 v2.7.9 的同一位置一致。相同提交的分支 Verify 最终通过完整回归。发布后的主分支 Verify 首次运行在已经打开的播放设置切换英文时超过 5 秒，本地对同一版本的播放专项复测通过全部六项。[PR Verify](https://github.com/oirge/Mineradio/actions/runs/45929751532) · [分支 Verify](https://github.com/oirge/Mineradio/actions/runs/45929742556) · [合并后 Verify 首次运行](https://github.com/oirge/Mineradio/actions/runs/45930418415/attempts/1)
- 合并提交 `54cbdce8045f31c13d0402fcee70d302df2d3c93` 与验收提交 `41e5600be3de9ec5e87cc4f1c2ea09f2b3ecd306` 的文件树一致。Annotated tag `v2.8.0` 的对象为 `375dcd13b1f5bedbe46e94e0a6ea9e7e785520e8`。[PR #197](https://github.com/oirge/Mineradio/pull/197)
- Windows 构建通过依赖审计、Folia 重建和包内默认翻译配置校验。v2.8.0 于北京时间 2026-11-27 10:52:37 公开并设为最新版，Release ID 为 `460108223`。[Windows 构建](https://github.com/oirge/Mineradio/actions/runs/45930461300) · [v2.8.0](https://github.com/oirge/Mineradio/releases/tag/v2.8.0)
- 发行标题与四条更新说明核对通过。草稿四项文件完整回下载，文件大小和 SHA256 与清单及 GitHub 元数据一致，安装包 SHA-512 与 `latest.yml` 一致。安装包为 `122573618` B，只读 FileVersion 和 ProductVersion 均为 `2.8.0`，SHA256 为 `8d8f4ad44b42fa87c1fdfae088c9ad08669e2d23ed8fc3e07ef025f621f1c734`。
- 匿名 Latest API 确认相同版本和四项资产，公开 `latest.yml` 与 SHA256 清单均与草稿逐字节一致。隔离运行 v2.7.9 的更新服务，确认可获取 v2.8.0 安装包信息和四条中文更新说明。核验记录位于 `verification/release-v2.8.0/`。
- 发布后在隔离浏览器中延迟首次英文词表请求，复现了一个独立问题。切成英文后立刻切回中文，英文词表到达时 Folia 会短暂应用英文，随后恢复当前选择的中文。后续源码按最近一次语言请求处理，延迟词表复现用例和 134 项 Folia 单测通过。

---

## 历史版本归档

- `v2.7.9` 及更早版本的完整发布记录与校验摘要已归档至 `docs/archive/RELEASE_ARCHIVE_up_to_v2.7.md`。
