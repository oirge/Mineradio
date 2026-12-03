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

# v2.7.9 启动与 Folia 首屏优化

- 记住 Folia 时提前加载播放器，曲库面板、设置、工具和主题图标按需加载。Mineradio 首页初始化后再启用主场景 3D，更新缓存清理移到后台。
- 同机无头 Chromium 使用空曲库逐轮交替测试，每个版本 10 次。Folia 直启到首页可交互的中位数从上一轮的 912.1 ms 降至 772.6 ms，首屏解码后 JavaScript 从 2.21 MB 降至 1.53 MB。Windows 安装版的双击到出声耗时未实测。详见 [启动速度优化](docs/STARTUP_PERFORMANCE.md)。
- 本地 1774 项 Node 回归、133 项 Folia 单测、Folia 类型和产物校验通过。最终版本的无头浏览器验收通过启动 10 项、玻璃 7 项、播放 6 项、工具 7 项和布局 9 组样本。云端原生布局和实际视频导出通过。[原生布局](https://github.com/oirge/Mineradio/actions/runs/45789558292) · [视频导出](https://github.com/oirge/Mineradio/actions/runs/45789439530)
- PR Verify 通过云端启动专项。玻璃专项等候字幕设置的关闭按钮稳定时超时，同一提交的分支 Verify 和本地都通过该专项。发布时分支及合并提交的完整 Verify 仍在运行。[PR Verify](https://github.com/oirge/Mineradio/actions/runs/45789439431) · [分支 Verify](https://github.com/oirge/Mineradio/actions/runs/45789425576) · [合并后 Verify](https://github.com/oirge/Mineradio/actions/runs/45790638750)
- 合并提交 `90ae8186e0762ac615f8ce167ba874d969740531` 的文件树与验收提交 `2b3db753` 一致。Annotated tag `v2.7.9` 的对象为 `5334afdef91d64b9b3b96e9709184d9b02e027eb`。[PR #195](https://github.com/oirge/Mineradio/pull/195)
- Windows 构建通过依赖审计、Folia 重建和包内默认翻译配置校验。v2.7.9 于北京时间 2026-11-26 17:23:16 公开并设为最新版，Release ID 为 `459186659`。[Windows Build and Release](https://github.com/oirge/Mineradio/actions/runs/45790772201) · [v2.7.9](https://github.com/oirge/Mineradio/releases/tag/v2.7.9)
- 草稿四项文件完整回下载，文件大小、SHA256 及安装包 SHA-512 与发布元数据和清单一致。Windows 安装包大小为 `122563511` B，FileVersion 和 ProductVersion 均为 `2.7.9`，SHA256 为 `8c1baa2f2594f5230cd0b300597675521f83a117445ff092a7a13e0da52de00d`。
- 匿名 Latest API 确认同一版本及四项资产，公开 `latest.yml` 和 SHA256 清单均与草稿逐字节一致。用 v2.7.8 标签的源码在隔离服务请求真实更新接口，成功识别新版、正确的安装包和四条中文更新说明。核验记录位于 `verification/release-v2.7.9/`。

# v2.7.8 液态玻璃修复

- 修复 Folia 字幕设置面板边缘的彩线、黑边和文字拖影。主窗口设置与弹窗将折射层移到控件后方，保留 SVG 边缘折射。
- 合并提交 `7ba2776f9977912321fba31255967a04c6b77bf5` 的文件树与验收提交 `d3a68e5b` 一致。Annotated tag `v2.7.8` 的对象为 `95b3ed118317c60c027b284aaad073597a2b0030`。[PR #193](https://github.com/oirge/Mineradio/pull/193)
- 本地两轮 `settings-glass` 均通过 7 项检查。最终 Windows Verify 通过 Folia 类型、Node 测试、五项玻璃交互检查和灰底边缘像素对照，随后在图案背景的截图等待元素稳定时超时。云端原生布局和视频导出均通过。[Windows Verify](https://github.com/oirge/Mineradio/actions/runs/45573137461) · [原生布局](https://github.com/oirge/Mineradio/actions/runs/45572791027) · [视频导出](https://github.com/oirge/Mineradio/actions/runs/45573137142)
- Windows 构建通过，并完成 Folia 重建和构建内默认翻译配置校验。v2.7.8 于北京时间 2026-11-25 16:27:59 公开并设为最新版，Release ID 为 `457811130`。[Windows Build and Release](https://github.com/oirge/Mineradio/actions/runs/45573164514) · [v2.7.8](https://github.com/oirge/Mineradio/releases/tag/v2.7.8)
- 草稿的四项资产完整回下载，文件大小、SHA256 和安装包 SHA-512 与发布元数据和清单一致。安装包为 `122721954` B，FileVersion 和 ProductVersion 均为 `2.7.8`，SHA256 为 `4d6a242115cac172576dbe47b04bf9f0e3d7d31f55deca75d6a29fc14a87ea7d`。匿名 Latest API 确认同一版本及资产，公开 `latest.yml` 和 SHA256 清单与草稿一致。隔离更新服务以 `2.7.7` 请求，成功获取新版安装包信息及中文更新说明。核验记录位于 `verification/release-v2.7.8/`。

# v2.7.7 曲库性能、设置质感与听歌洞察

- 用户要求「还有什么需要优化更新的」→「全部修复更新」→「完成后GitHub上发布新版」。本次发布 `2.7.7`（next patch above `v2.7.6`），保留既有应用身份、唯一宿主 `AudioContext`、SVG 控制栏质感及私密默认翻译配置构建链。
- 改动要点：① SQLite 曲库事务批量读写（`writeAssetRecords` / `writeLyricRecords`）、`skipInlineCover` + 鉴权缩略图流式端点 `/api/local-cover`、异步 `fs.promises.stat`、跨列表 `O(N)` 批量同步及超百首分组列表窗口化；② Folia 内置 `lucide-react` 合并为 8 个按需分块，静态产物由 `2,019` 个文件减至 `166` 个；③ 主窗口与 Folia 设置面板／弹窗 9px 边缘 SVG 液态玻璃折射，及双语／安全隐私与桥接文档同步；④ 本地「每日推荐」偏好混音、年度听歌热力图弹窗与高级页可选无声跳过（Beta）。
- 本地预发布验证：在 `2.7.7` 版本元数据、中英文档与回退更新说明定稿后，`npm run audit:security`（desktop/folia 均 `0` 漏洞）、`npm run check:folia`、`npm run typecheck --prefix vendor-src/folia`、Folia Vitest `133`＋`137`（`270` 项）、`npm test`（`1772` 通过 / `0` 失败 / `1` 可选基准跳过）、语法与 `git diff --check` 全部通过；功能完稿阶段已本地通过全部 8 组无头 Playwright 套件，并在提交 `05a4637c` 前于本机复测通过 `--suite settings-glass`（6/6）。
- 云端 CI 实况（不宣称全绿）：PR #191 早期提交 `908a500d` 的 `Verify`（`45547366540`）因 Folia 闲置收起浮层拦截 `#folia-floating-switch` 点击超时；在 `scripts/verify-settings-glass.py` 补入顶部鼠标移入唤出后的提交 `05a4637c2b8a7dca24876d38f082530514e2f9c0` 上，[Verify native translation layout 45548810469](https://github.com/oirge/Mineradio/actions/runs/45548810469) 与 [Verify video export 45548810465](https://github.com/oirge/Mineradio/actions/runs/45548810465) 均成功；[PR Verify 45548810459](https://github.com/oirge/Mineradio/actions/runs/45548810459) attempt 1 通过构建、测试及 `performance`／`startup`／`settings-glass`／`playback`／`tools`／`translation`／`layout` 七项浏览器套件后在 `verify-folia-language.py:90`（Machi）点击 30 秒超时，attempt 2 通过 `settings-glass` 与 `playback` 全部 5 项功能断言后在 `restored.png` 截图 15 秒超时。合入提交 `314e372ded6ed59df6f9009161588dffcf18c1d5` 的 [main 原生布局 45552131336](https://github.com/oirge/Mineradio/actions/runs/45552131336) 与 [main 视频导出 45552131346](https://github.com/oirge/Mineradio/actions/runs/45552131346) 均成功，[main Verify 45552131427](https://github.com/oirge/Mineradio/actions/runs/45552131427) 在通过审计、构建、单元测试与前两项浏览器套件后于 `verify-settings-glass.py:85` 的 `mineradio-dark.png` 截图 15 秒超时（SwiftShader 字体已加载）。
- 先合入前置已绿 PR #190（`87f3e1a0`，包含 `4cf43f8b`），再合入 [PR #191](https://github.com/oirge/Mineradio/pull/191) 为 `314e372ded6ed59df6f9009161588dffcf18c1d5`（文件树 `f01276fd9c404daabbfdc6518adc6d2074f62631` 与 `05a4637c` 一致）；annotated tag `v2.7.7`（tag object `f43a91a7f9f0ab1a464cd3029bea912b87372baf`）指向该合并提交。
- [Windows Build and Release 45552147261](https://github.com/oirge/Mineradio/actions/runs/45552147261) 成功，完成依赖安全审计、Folia 重建、私密默认翻译配置注入、Windows 安装器打包、ASAR 默认配置校验、`SHA256SUMS` 生成及草稿资产上传。
- [v2.7.7 Release 457682854](https://github.com/oirge/Mineradio/releases/tag/v2.7.7) 于 `2026-11-25T05:19:17Z`（北京时间 `2026-11-25 13:19:17`）公开并设 Latest（`draft=false`、`prerelease=false`）。草稿阶段四项资产完整回下载至 `verification/release-v2.7.7/`，大小、SHA256 与 GitHub 摘要及 `SHA256SUMS` 一致；安装器只读 `FileVersion`／`ProductVersion` 均为 `2.7.7`、`ProductName` 为 `Mineradio 二创`，未运行安装器；安装器 `122720381` B，较 `v2.7.6`（`122840552` B）缩减 `120171` B。
- 公开核验：默认代理访问匿名 Latest API 返回 HTTP `403`（保留该结果），改用无认证直连访问成功返回 `v2.7.7`／`457682854`（4 项资产齐备）；公开下载的 `latest.yml` 与 `Mineradio-oirge-2.7.7-SHA256SUMS.txt` 与已核验草稿文件逐字节一致，且经 `server.js` `extractReleaseNotes` 解析出全部 4 条中文更新说明。全程保持低优先级后台与云端运行，未开启本机可见播放器窗口，未安装新版，未改动 `%APPDATA%\Mineradio-oirge`。
  - `Mineradio-oirge-2.7.7-Setup.exe`：122720381 B，SHA256 `91240bbd7ad95aff6147aab64e301749013f44f83ea3613fc39ac7196e06536d`，SHA-512 `9KK+IuDgFLogK6Y3eAfTN0wa6E0xvpFJgPzvnmnV7AFnceBVhLH3N8F7o1mU94xmF5wEkNxgKA3uCDT70oJUtA==`。
  - `Mineradio-oirge-2.7.7-Setup.exe.blockmap`：128743 B，SHA256 `c5e95396d9714ce1872e0c153a02f2ff35f9bd74e6fa6aabb8ec0a0c21b0ac1b`。
  - `latest.yml`：359 B，SHA256 `9d195715eba56bd11b189337c09d98711c25fd2d209b034fbe5e1c65d06877cd`。
  - `Mineradio-oirge-2.7.7-SHA256SUMS.txt`：282 B，SHA256 `b740a08f071774357b30ccd3aacf80ddfc81e40479fcc274d54b46bf55562bc`。

# v2.7.6 歌词视觉与导出修复

- 发布内容为「隐喻」跟词镜头、导出首帧、单时间标签 TTML 逐词高亮、浅色 Lattice 和「莫奈」阴影修复，以及 Electron 43.8.12。用户要求继续发布；正式提交为 `39ddcca7`，annotated tag object 为 `dd4b056a`。
- [Windows Build and Release 45321380952](https://github.com/oirge/Mineradio/actions/runs/45321380952)、[Verify 45321379705](https://github.com/oirge/Mineradio/actions/runs/45321379705) 和 [视频导出 45321379817](https://github.com/oirge/Mineradio/actions/runs/45321379817) 均成功。早期发布运行 `45320136138` 在旧提交上未能检出新标签。
- [Release 456280547](https://github.com/oirge/Mineradio/releases/tag/v2.7.6) 于北京时间 2026-11-24 11:47:35 公开并设 Latest，四项资产齐全，安装器 122840552 B。公开下载的 `latest.yml` 和 SHA256 校验清单与 GitHub 摘要匹配，清单所列安装器和 blockmap SHA256 与 GitHub 资产元数据一致，更新清单的版本、路径和安装器大小正确。
- 用户反馈更新弹窗重复显示 `Full Changelog`。已用 `CHANGELOG.md` 的四条中文说明更正线上 Release，复核发布状态和四项资产的编号、大小及摘要一致。使用 v2.7.5 的真实 `/api/update/latest?force=1` 确认可读到四条说明。发布后补充的源码修复会跳过自动对比链接，对重复的弹窗摘要显示「本次更新」，并从对应标签的 `CHANGELOG.md` 生成新 Release 草稿正文。

# v2.7.5 Folia 影厅与视觉更新

- 新增 Folia 影厅和「隐喻」歌词样式，更新「莫奈」「时计」「回环」、底部字幕和 Lattice 电台墙。正式提交为 PR #189 合并后的 `a645c8af`，annotated tag object 为 `abfee141`。
- [Windows Build and Release 45106822802](https://github.com/oirge/Mineradio/actions/runs/45106822802)、[Verify 45106802686](https://github.com/oirge/Mineradio/actions/runs/45106802686) 及 [视频导出 45106802687](https://github.com/oirge/Mineradio/actions/runs/45106802687) 均成功。[Release 454958586](https://github.com/oirge/Mineradio/releases/tag/v2.7.5) 于北京时间 2026-11-23 11:40:27 公开，四项资产齐全，安装器 122375134 B。

# v2.7.4 启动优化

- 用户于 2026-11-14 明确要求「发布新版」。本次发布 2.7.4，包含 PR #187 的启动优化；沿用云端 Windows 构建、私密默认翻译配置注入和 ASAR 内配置校验。
- 曲库恢复移除固定 700ms 等待，只在 DOMContentLoaded 与尾部依赖就绪后调度首帧，再用零延时任务开始；隐藏窗口保留 120ms 兜底，显式延迟、失败结算与单次恢复保持原行为。主进程先快照旧迁移目录，再后台异步删除，不重新扫描或删除本次启动新建目录。
- 最终功能与验收提交 `17286c6bd6977b37a6584227ca0d15b0b9754afe` 的 [完整 Verify 43544233780](https://github.com/oirge/Mineradio/actions/runs/43544233780)、[原生布局 43544233597](https://github.com/oirge/Mineradio/actions/runs/43544233597) 及 [实际视频导出／解码 43544233517](https://github.com/oirge/Mineradio/actions/runs/43544233517) 全部成功。Node 1761 项通过／0 失败／1 可选基准跳过；启动专项 10 项和工具专项 7 项通过，完整播放、翻译、9 样本布局、双语／恢复及视觉套件通过。真实 WAV 起播、暂停继续和界面往返保持同一宿主音频、AudioContext 和队列，曲库仅恢复一次。
- 较早的验收运行遇到自动收起控件与固定 550ms 长按释放的真实鼠标时序竞态，后续只改验收脚本的正常悬停与按住直到菜单出现，保留生产计时、全部断言、超时和画质。失败证据和复验过程保留于 docs/PROJECT_MEMORY.md 与 verification/startup-ci/，不把早期失败记为成功。
- 局部对照：首 RAF 为 16ms 的虚拟时钟中，恢复排队从 700ms 降为 16ms；2000 个旧迁移文件样本的启动同步阻塞从 189.2ms 降为 4.5ms。两者均不是用户电脑从双击到出声的完整启动时长。
- 版本与中英文更新公告同步为 2.7.4；版本、打包白名单、更新说明、启动、语言及文档编码定向检查 84/84 通过，server.js／app.js 语法与 git diff --check 通过，五句中英映射及四条前后端／CHANGELOG／实际发布说明经真实更新解析器核对一致。新启动模块已被既有 desktop/**/* 打包白名单覆盖，无新增生产依赖。
- [PR #187](https://github.com/oirge/Mineradio/pull/187) 于北京时间 `2026-11-14 10:41:08` 合并为 `7e4b72a4d979b5a20ead94da4b40915d9f034079`；annotated tag `v2.7.4`（tag object `11f0bf67e657aa0a343b55570a944c444687b768`）固定该提交，合并文件树与发布准备提交 `adf2593e` 一致。
- [Windows Build and Release 43547723572](https://github.com/oirge/Mineradio/actions/runs/43547723572) 成功，依赖审计、Folia 重建、私密默认翻译配置注入、Windows 打包、ASAR 内配置校验及四资产上传全部通过。
- [v2.7.4 Release 444964713](https://github.com/oirge/Mineradio/releases/tag/v2.7.4) 于北京时间 `2026-11-14 10:51:28` 正式公开并设 Latest，draft=false／prerelease=false。四资产在草稿阶段完整回下载，大小、SHA256 与 GitHub digest／SHA256SUMS 一致；安装器 SHA-512 与 latest.yml 两处摘要和 size/path/url 一致。安装器只读 FileVersion／ProductVersion 均为 2.7.4、ProductName 为 Mineradio 二创，未执行安装器。安装器 122286673 B，比 2.7.3 增加 943 B。
- 公开核验：无认证直连 Latest API 返回 2.7.4／444964713，四资产身份／大小／摘要与已批准草稿一致；无认证经代理取得的 latest.yml 与已核验文件逐字节一致。首次无代理安装器传输因速度低主动停止，随后经 127.0.0.1:7897 完整下载通过；首次匿名 API 经代理返回 HTTP 403，改用无认证直连后通过。各首次结果保留为单独 receipt，不宣称所有网络线路均通过。完整证据在 verification/release-v2.7.4/。
- 发布时仍执行中的 [完整 Verify 43547664071](https://github.com/oirge/Mineradio/actions/runs/43547664071) 随后完成并成功；与 [原生布局 43547664045](https://github.com/oirge/Mineradio/actions/runs/43547664045)、[实际视频导出／解码 43547664140](https://github.com/oirge/Mineradio/actions/runs/43547664140) 一起，正式发布提交 `7e4b72a4` 的三项自动 main CI 全部成功。Node 1761 通过／0 失败／1 可选跳过，Folia 131＋134 通过，真实启动专项 10 项通过／0 错误。这只描述本提交的这三次运行，早期失败证据仍保留。
- 全程低优先级后台与云端工作，保持原有 UI、SVG 质感、画质、唯一音频、默认翻译／用户源优先；未安装新版、打开本机可见测试窗口或操作用户播放器与数据，用户硬件完整启动时间未测。
  - `Mineradio-oirge-2.7.4-Setup.exe`：122286673 B，SHA256 `8b7f5f66b634f038aa2b2c3f04f12f87484e13d685266c56de092b718807ab40`。
  - `Mineradio-oirge-2.7.4-Setup.exe.blockmap`：127886 B，SHA256 `68390f1184e98ccbea9af0532c9f13746df5acc3de8535bad933c1fa0f81ad38`。
  - `latest.yml`：359 B，SHA256 `66671c3de9c3aff145fb106927ee9702348f8180a0ab1af2d61c486e10f80386`。
  - `Mineradio-oirge-2.7.4-SHA256SUMS.txt`：282 B，SHA256 `c54942f66a60810512ac2b5a59ea6577f9da3615070da6a27337d1a836ab4f13`。

# v2.7.3 性能优化

- 用户于 2026-11-13 明确要求发布新版；本次为 2.7.3，汇集 PR #185 的两轮性能优化，不替换已公开的 2.7.2。
- 原版主／迷你队列及曲库按可见区域挂载，保留完整滚动、末项、键盘和拖动；歌词桥接按 revision 复用、搜索实时字段缓存、封面 Worker、后台增量索引／预载与单次启动水合、原版舞台稳定属性写入短路。原有布局、SVG 质感、画质、唯一宿主音频、默认翻译／用户源优先及数据身份保留。
- 最终性能提交 `fe43aab152f99663824a981492f9a3c4d88f8fdc` 通过依赖审计、构建、类型、Folia 131＋134、Node 1754 通过／0 失败／1 可选跳过，以及 15 项一万首浏览器专项；27 项定向回归覆盖旧滚动回调越界、拖动源、窗口逻辑行高及 Worker 生命周期。生产函数对照结果一致：30 行窗口封面读取 10000→30，75 次歌词签名读取 750000→10000，十次搜索归一化 100000→10000。
- 完整 Verify [43381637281](https://github.com/oirge/Mineradio/actions/runs/43381637281) 不为全绿：attempt 1 在播放交互断言之后的最后截图 15 秒超时；attempt 2 通过播放、工具、翻译和布局，在 verify-ui-language.py 的截图阶段 30 秒超时（字体已加载，页面异常为空）。早期第二轮 `7f8a094e` 的完整 [43377590568](https://github.com/oirge/Mineradio/actions/runs/43377590568) 成功，不能冒充最终提交结论。未放宽断言、超时或画质；相关日志保留于忽略目录 verification/。
- 发布沿用云端 Windows 构建与既有私密默认翻译配置注入／包内校验；草稿资产完整核验后公开，事实与摘要如下。
- 全程低优先级后台与云端工作，未打开本机可见测试窗口、安装新版或操作用户播放器与数据；真实 GPU／设备帧率未验收。

- [PR #185](https://github.com/oirge/Mineradio/pull/185) 合并为 `d8b77d3a641d88b4dbc3fa98696c03800018acf2`；annotated tag `v2.7.3`（tag object `2d63777710fc6b90476664f5827315b1bb420622`）固定该提交，合并文件树与发布准备提交 `f305045f` 一致。
- [Windows Build and Release 43386568809](https://github.com/oirge/Mineradio/actions/runs/43386568809) 成功，依赖审计、Folia 重建、私密默认翻译配置注入、Windows 打包及 ASAR 内配置校验通过。发布元数据／打包白名单／编码和性能定向检查 28/28 通过；无新增生产依赖。
- [v2.7.3 Release 443941122](https://github.com/oirge/Mineradio/releases/tag/v2.7.3) 于北京时间 `2026-11-13 15:40:11` 公开并设 Latest，draft=false／prerelease=false。四资产在草稿阶段完整回下载，大小、SHA256 与 GitHub digest／SHA256SUMS 一致；安装器 SHA-512 与 latest.yml 两处摘要和 size/path/url 一致。只读安装器 FileVersion／ProductVersion 为 2.7.3、ProductName 为 Mineradio 二创，未执行安装器。安装器 122285730 B，比 2.7.2 增加 6314 B。
- 公开校验：无认证直连 Latest API 返回 2.7.3／443941122，公开 latest.yml 与已核验文件逐字节一致。首次通过显式代理访问匿名 API 遇到 403 限流，保留该响应；改用无认证直连 API 核验成功，公开下载清单通过代理获取成功。不宣称所有访问线路均正常。
  - `latest.yml`：359 B，SHA256 `5c14287c702a3a6747e124f0c9a5da012869938c7aafc3de1f9b0f78ced53e34`。
  - `Mineradio-oirge-2.7.3-Setup.exe`：122285730 B，SHA256 `336d637de30b8ce7f4bbf618c3e72d2c4aa5945a9141b342777d0ef75685359c`。
  - `Mineradio-oirge-2.7.3-Setup.exe.blockmap`：128226 B，SHA256 `32c4d3ace6ff57f4f51856f028d9c52134669126a01ccb64f6b8434e5fd900ad`。
  - `Mineradio-oirge-2.7.3-SHA256SUMS.txt`：282 B，SHA256 `2b905d176fde9e0e371a257210a611a5250693f71031f8b7fb5bd7b55d6efbe8`。

# v2.7.2 翻译设置关闭后的窗口偏移修复

- 用户更新 2.7.1 后仍反馈整窗左移、右侧透明空白及玻璃重叠；沿用修复完成后发布的授权，新版本为 2.7.2，不替换已发布的 2.7.1。
- 原因：翻译弹窗关闭后 focus 恢复到已经收回屏幕右侧的侧栏按钮，overflow:hidden 的桌面外壳被浏览器程序化横向滚动，所有子界面一起偏移。焦点恢复改为 preventScroll，桌面外壳改为 overflow:clip；保留真实键盘焦点与原 SVG 折射、阴影、变换和圆角。
- 原生失败基线 [43189728949](https://github.com/oirge/Mineradio/actions/runs/43189728949) 的关闭按钮与 Esc 均记录 shell.scrollLeft=453，标题 x=-453，底栏中心由 693.5 变为 240.5。Electron 43.8.8／Chromium 150、真实透明无边框窗口 1387×780，隔离临时配置与合成媒体。第三种关闭方式的准备阶段超时，因此不能声称基线完整覆盖三种方式。
- 测试引导失败保留：43183890752 的 Windows TEMP 长短路径别名；43184982244、43187905396 的云端显示器限制；43189237040 在落帧前采样。最终在云端选择系统支持的 1600×900 模式，严格核对实际原生视口尺寸。Electron 开发版警告代码对 SVG 片段资源名 new URL 报错，测试关闭该开发诊断以匹配打包状态，不关闭安全防护。
- 默认翻译与用户源优先逻辑不变，默认详情仍只来自私密构建输入，不进入界面或备份。
- [PR #183](https://github.com/oirge/Mineradio/pull/183) 合并为 `1a7927cdfb958ea2c648931a6be5f469a889b88e`，annotated tag `v2.7.2`（tag object `594acaf48120b0db2d12dd37c8e43e68543d1d20`）。[Windows Build and Release 43193412187](https://github.com/oirge/Mineradio/actions/runs/43193412187) 成功：依赖审计、Folia 重建、私密默认配置注入、Windows 打包及 ASAR 默认配置校验均通过。
- [完整 Verify 43190678625](https://github.com/oirge/Mineradio/actions/runs/43190678625) 在 `1cab7e2f19d751bffabdf1565ea9d8087dbce30a` 成功：Folia 131＋124、Node 1713 通过／0 失败／1 可选跳过，播放、工具、默认与自定义翻译、多宽度布局／字幕避让、中英文／恢复和全部视觉浏览器套件通过。合并文件树与该验收提交一致。
- [原生 43190665737](https://github.com/oirge/Mineradio/actions/runs/43190665737) 与 [PR 原生 43190678479](https://github.com/oirge/Mineradio/actions/runs/43190678479) 均成功。已下载核验前者工件 13930063494：按钮／Esc／遮罩三种关闭均保留源按钮焦点，外壳与页面滚动为 0，1387 宽视口底栏中心均为 693.5；零页面错误／零违规。人工对照修复前后截图，整窗左移与右侧留空消失，原 SVG 质感保留。
- [v2.7.2 Release 442743490](https://github.com/oirge/Mineradio/releases/tag/v2.7.2) 于北京时间 `2026-11-12 17:45:57` 公开并设 Latest，draft=false／prerelease=false。四资产草稿完整回下载，大小、SHA256 与 GitHub digest／SHA256SUMS 一致，安装器 SHA-512 与 latest.yml 两处摘要及 size/path/url 一致。只读安装器 FileVersion／ProductVersion 为 2.7.2，未执行安装。公开 Latest API 与无认证更新清单逐字节核验通过。
- 合并后的原生 43193390052 再次成功。重复完整 Verify 43193389959 在既有 playback 脚本第 90 行点击桌面标题栏 local-open-playback 时发生 15000ms／outside of the viewport 超时；同一行、同类超时已存在于 2.7.0 的 verify-8859aaf-playback-failed.log，未放宽超时、断言或画质。发布依据是逐字节相同文件树的完整 PR Verify 成功与三次原生成功；不将该重复运行记为全绿。失败日志和工件另存 verification/release-v2.7.2/。
- 验收边界：使用云端软件 GPU、合成媒体及脱敏 IPC；未操作用户运行实例或实际 GPU，未在本机开 GUI、安装新版或改用户数据。默认／自定义翻译运行逻辑未改，私密配置仍通过既有构建链注入；本轮未重新调用真实默认或用户翻译服务。保留上述失败证据，不声称每个引导运行均成功。证据在忽略目录 verification/release-v2.7.2、translation-focus-baseline-settled 与 translation-focus-fixed；未替换旧 tag 或公开资产。
  - `Mineradio-oirge-2.7.2-Setup.exe`：122279416 B，SHA256 `3a9ad9440542bae1aa09995fb224913eb5a1aa053449ba8e7c0903d81c299659`。
  - `Mineradio-oirge-2.7.2-Setup.exe.blockmap`：128000 B，SHA256 `ae302658a748a65e384e756fe95b0b84b6579db1f295bb2d8d008a46bb425b24`。
  - `latest.yml`：359 B，SHA256 `3649562bc595793e15d3ae56e4ea8c3351ce02b1f9e305f9e823c9d7a2bb63ab`。
  - `Mineradio-oirge-2.7.2-SHA256SUMS.txt`：282 B，SHA256 `3216ea0baf002eec1d81ac159b7f3956e7f265208134f2a7d82baec5d6db2da5`。

# v2.7.1 播放栏与默认翻译修复

- 用户要求继续修复截图中的播放栏错位、玻璃画面重叠与 Folia 译文遮挡；最新指示为恢复之前的默认翻译，用户自定义优先，默认接口详情不显示。
- 播放栏用左右约束和自动外边距居中，保留原有尺寸与进退动画；SVG 贴图使用未变换的本地尺寸，避免动画比例进入贴图缓存。
- Folia 通过 MotionValue 和 ResizeObserver 读取播放栏实际顶部，译文预留 16px 间距；无需逐帧 React state。预览、导出与唱片／海报墙保持既有上下文。
- 默认源仅主进程读取构建注入的忽略文件，公开源码不含凭据；IPC 仅提供可用状态，HTTP 成功响应去除模型等元数据，错误隐藏默认源身份。用户源启用时优先，停用或留空时回落默认；解密失败的启用用户源不会静默回落。
- 云端基线 `43166117498` 保留原始截图和报告：多个宽度复现译文与完整播放栏重叠；首版探针在动画尚未完成前读取了部分几何，不能将该时刻宽度当成稳定错位结论。修复后先保持播放栏展开并在截图后测量。
- [PR #181](https://github.com/oirge/Mineradio/pull/181) 已合并为 `f60252613c67a7822b2ca4077ea9bd60d46e4e8c`，annotated tag `v2.7.1`（tag object `0a42c84aad7674577e636264a009492e560d92d4`）；[Windows Build and Release 43174218582](https://github.com/oirge/Mineradio/actions/runs/43174218582) 成功，私密配置注入、Folia 重建、Windows 打包和 ASAR 内默认源配置核验通过。
- [v2.7.1 Release 442608688](https://github.com/oirge/Mineradio/releases/tag/v2.7.1) 于北京时间 `2026-11-12 15:26:24` 公开并设 Latest，draft=false／prerelease=false。四资产从草稿完整回下载，大小、SHA256 与 GitHub digest／校验清单一致，安装器 SHA-512 与 latest.yml 两处摘要及 size/path/url 一致；公开后资产元数据保持一致，公开 Latest API 与无认证下载的更新清单逐字节核验通过。安装器只读 ProductVersion／FileVersion 为 2.7.1、ProductName 为 Mineradio 二创，未执行安装。
- [完整 Windows Verify 43170235385 attempt 2](https://github.com/oirge/Mineradio/actions/runs/43170235385/attempts/2) 在生产源码 `1ecc194b` 成功：Folia 131＋124、Node 1712 通过／0 失败／1 可选跳过，播放、命令工具、默认与自定义翻译、中英文／恢复及全部原有视觉浏览器套件通过。其后仅增加未打包的构建错误脱敏和布局取证顺序修正，发行的生产文件逐字节一致。
- [最终布局 Verify 43173533884](https://github.com/oirge/Mineradio/actions/runs/43173533884) 在 `794b26bc` 成功：125% 显示比例，1110／920／760／1440 宽度及闲置收起共 9 样本，零页面错误／零违规；人工核对底栏完整、译文与控件分离，保留 SVG 质感。[Windows 原生 43170235414](https://github.com/oirge/Mineradio/actions/runs/43170235414) 成功，artifact `13921518700`，DPAPI 12/12 及四档实际视频／解码通过。原默认接口真实连接和两行合成歌词翻译通过，未显示凭据。
- 早期记录保留：首次功能提交遗漏服务端响应脱敏，`1ecc194b` 已补齐后复验；完整 Verify attempt 1 在五组播放行为通过后关闭设置面板普通点击超时，同码 attempt 2 全部成功。基线探针的部分几何早于截图落帧，最终闲置读数改为截图后读取，没有放宽超时、画质或行为断言。
- 验收边界：云端软件 GPU／隔离配置和合成媒体，不代表用户当前安装实例、实际 GPU 组合或稳定高刷新率已验收；本机未开 GUI、安装新版或操作用户播放器与数据。默认配置不在界面／软件备份／当前公开源码中显示，客户端内置凭据仍可能被逆向提取。证据保存于忽略目录 `verification/release-v2.7.1/`、`verification/player-layout-native/` 与 `verification/player-layout-final/`；不重打既有 tag 或替换已公开资产。
  - `Mineradio-oirge-2.7.1-Setup.exe`：122279285 B，SHA256 `48eda5303facba2ec1ea3a7a496b5896a53aa7583e0e4f25dbfbbb7208dbc2e1`。
  - `Mineradio-oirge-2.7.1-Setup.exe.blockmap`：128239 B，SHA256 `6269e39dcb785f18728f9d03acfd0c38829eb7d0d30bb047ddec119990538335`。
  - `latest.yml`：359 B，SHA256 `4aa6553cf0e82b96d93235116e91d805b1dc9274798959d58517ec361816a857`。
  - `Mineradio-oirge-2.7.1-SHA256SUMS.txt`：282 B，SHA256 `c6c3e97c0844b23d6bbd01505a0bfc8772be084fdfc6fef97a5fa130af09761e`。

# v2.7.0 自定义翻译源与桌面维护

- 用户授权：电脑版四项审计维护全部更新，并明确不再提供翻译接口，由用户自定义翻译源；发布版本指定为 `2.7.0`。基线 main `113a7b6126e0ad7836c22833ab2d3bf0594a2522`，工作分支 `codex/desktop-2.7.0-custom-translation`。
- 翻译：Mineradio DIY 歌词设置和 Folia 字幕设置可配置 OpenAI 兼容服务的基础地址／完整 chat/completions 地址、模型及可选密钥，并保存测试。无默认 endpoint、model、key 或免费备用源；旧备用偏好归一为关闭，已缓存译文保留。
- 凭据：桌面主进程使用系统 safeStorage 保存独立 `translation-settings.json`，IPC 仅回脱敏快照。不可加密时新增密钥仅本次运行有效；旧密文无法解密时保留且停止自动请求。凭据不进入 localStorage、视觉预设或整机备份。
- 安全与性能：更新／翻译变更请求限定 POST、可信来源及随机会话 token；上游响应流限制 400000 bytes、45 秒超时。全局翻译缓存限 1200 行，逐曲内存按 24 首／2400 行 LRU 回收，保护当前曲及待写数据，切库代号拒绝迟到结果；SQLite 已保存译文按需读取。
- 依赖：Electron 更新至 43.8.8，Folia 的 Vite／Vitest 及相关间接依赖同步修补，Verify／Release 增加锁文件安全审计。唯一例外为未进入本地 Folia 构建的上游 FTP provider 指定漏洞，其他 high／critical 拦截发布。
- 完整验证：[Windows Verify 43155780667](https://github.com/oirge/Mineradio/actions/runs/43155780667) 在 `553267c377f121d1baf3a413433671372a3a3e17` 成功，Folia 类型检查及 `131＋124` 项行为测试、Node `1707` 通过／`0` 失败／`1` 可选跳过，播放、命令工具、翻译设置七项、中英文／恢复和全部原有视觉浏览器套件通过。翻译 UI 使用真实 Chromium 和脱敏 IPC 桩；用户实际服务与密钥未测试。
- 原生验证：[Windows Electron 43155780668](https://github.com/oirge/Mineradio/actions/runs/43155780668) 在相同源码成功，真实 Windows DPAPI 加密／落盘／重载／清钥和实际 Electron fetch 的有钥／无钥服务 `12/12`，四档实际视频导出／独立解码通过。另下载核验了前一相同生产文件提交的 `43154743431` 原生与媒体报告；未宣称复杂效果在软件 GPU 上能稳定达到目标采集帧率。
- 早期检查保留：首轮提交遗漏 server.js，后续 `e1faa98` 补齐，七项后端门禁随完整 Node 复验通过；新翻译脚本关闭宿主弹窗后未重新打开 DIY，已修正为普通按钮重开再点击。重复 push Verify `43155772240` 在既有快捷按钮菜单定位超时，未放宽断言／超时／画质，不宣称每一轮重跑都全绿。
- 合并与构建：[PR #179](https://github.com/oirge/Mineradio/pull/179) → merge `81dda6cb6d25aed6728201130e45d3c8b1cf088f`，文件树与完整验证提交一致；annotated tag `v2.7.0`（tag object `856c5e18fe86d7b7adbefbdbb23441828c476876`）。[Windows Build and Release 43157574552](https://github.com/oirge/Mineradio/actions/runs/43157574552) 成功，锁文件安全门禁、Folia 重建及 Windows 打包通过。
- 正式发布：[v2.7.0](https://github.com/oirge/Mineradio/releases/tag/v2.7.0)（Release `442511923`）于北京时间 `2026-11-12 13:05:31` 公开并设 Latest，`draft=false`／`prerelease=false`。四项官方资产完整回下载，大小、SHA256 与 GitHub digest／SHA256SUMS 一致，安装器 SHA-512 与 latest.yml 两处摘要及 size/path/url 一致；公开 Latest API 与自动更新清单核验通过。安装器只读版本为 `2.7.0`／`Mineradio 二创`。
  - `Mineradio-oirge-2.7.0-Setup.exe`：122277612 B，SHA256 `c048f45eb28545b64592ccb76171a22462b17b9fe3635705b0660e7b405e638a`。
  - `Mineradio-oirge-2.7.0-Setup.exe.blockmap`：128173 B，SHA256 `33d07d8009eb1c8f5963773df20fe440b1db0056bfcb7042ecba8079e3420b23`。
  - `latest.yml`：359 B，SHA256 `05c3636c0a130cd5f9992be818d94e6b2fda01640ebc7730c81a60603e084ed6`。
  - `Mineradio-oirge-2.7.0-SHA256SUMS.txt`：282 B，SHA256 `832f1337561c266800d84233279b67f1f6d0aa8e66f8e91a3eec2844cf3a42ce`。
- 仅低优先级后台检查与云端工作，未启动本机 GUI、安装新版或操作用户播放器与数据。证据在忽略目录 `verification/release-v2.7.0/`；不重打旧 tag 或替换已公开资产。

# v2.6.10 视频导出固定帧率

- 30／60／90／120 fps 导出均生成对应 CFR 成片；采集间隙重复前帧，修正 Opus 尾包真实时长，保留音频 bytes／PTS。新增 mediabunny 1.65.1，保持 WebM、唯一宿主音频、continue 默认和受限 tab 捕获授权。
- [PR #174](https://github.com/oirge/Mineradio/pull/174) → merge `9b8d268baa193cd19d79c79579036f158837f264`，annotated tag `v2.6.10`（tag object `981fe81fa21a6a7f634244afc31f56aa4f68740d`）；[Windows Build and Release 41794385510](https://github.com/oirge/Mineradio/actions/runs/41794385510) 成功。
- [v2.6.10](https://github.com/oirge/Mineradio/releases/tag/v2.6.10)（Release `433638334`）于北京时间 `2026-11-04 15:52:12` 公开，四资产、SHA256／SHA-512、只读安装器版本和公开 Latest／更新清单核验通过；安装器 `122637011` B。
  - `Mineradio-oirge-2.6.10-Setup.exe`：122637011 B，SHA256 `04e825a37d95a65cbcfc69f60b6eb1cf9a4cc730201d9a39cbde9a791e4bfe89`。
  - `Mineradio-oirge-2.6.10-Setup.exe.blockmap`：129707 B，SHA256 `0fb88829d32e6a97947110011d61bc5591d8737c4ca3f0bee5f49e88bb219ce9`。
  - `latest.yml`：362 B，SHA256 `1d5ac50ed1a7916017d1b96e7d01bed7ea822c670ad2b04877c2f20af77b65d6`。
  - `Mineradio-oirge-2.6.10-SHA256SUMS.txt`：284 B，SHA256 `ba3874f3d7e6bcc5fbbfeacfa83329a2c412164c067f721df484c4f25050a754`。
  - 安装器 SHA-512：`7OyJrvileO/QFlSXdljXeg2D0H7mspf5qkHZQ5WMDDRuoQ3bVyykJOhOQpnQVpbfe2UdqPGORHTXOyzphCjbHQ==`。
- 最终实际媒体 [41793626131](https://github.com/oirge/Mineradio/actions/runs/41793626131) 在 `37d3da1634afd5005c68f00676373d286c7a00da` 成功，artifact `13304257757` 已核验。四档实际成片均通过帧数、n/FPS 格点、声明帧率及音画尾差门禁；最大逐帧格点误差 0.444 ms，尾差均小于 1/FPS＋1.1 ms。早期 `41792179357` 在 `ea73448546ee11fec89e9a822a78d5410abb335f` 的成功报告也保留。
- 最终完整 [Verify 41793626143](https://github.com/oirge/Mineradio/actions/runs/41793626143) 在 `37d3da1634afd5005c68f00676373d286c7a00da` 成功：Folia 130＋124、Node 1657 通过／0 失败／1 可选跳过，以及全部播放、工具、中英文／恢复浏览器回归通过；保留早期点击超时记录。
- 早期 Verify 41792179392 的全量 Node 1656 通过／0 失败／1 可选跳过，Folia 130＋124 通过；旧 preset-portability summary 普通点击 15000 ms 超时，不能记为全绿。
- 仅低优先级后台与云端工作；未发送邮件、启动本机 GUI、安装新版或操作用户播放器与数据。发布证据位于 `verification/release-v2.6.10/`，专项约束见 `.context/pitfalls/mineradio-video-export-cfr.md`。

# v2.6.9 视频导出帧率选择

- 用户要求「帧数增加选择30/60/90/120」，以远端 main `49ac3cf6` 为基线，功能分支 `feat/video-export-frame-rates`；沿用完成后发布授权。仅低优先级后台检查和云端实际媒体测试，本机未启动 GUI、安装或操作用户播放器与数据。
- 功能：Folia 导出面板提供 30／60／90／120 fps，默认 30；保存于既有 `mineradio-video-export-options-v1`，合并保存帧率与切歌策略，兼容旧值并纳入已有整机备份通路。录制中重开面板显示宿主当前帧率，且不能中途更改。
- 采集／编码：移除原生 tab 捕获固定 30 的上限，按所选目标请求；宿主画面数据更新间隔按目标计算，720p／1080p 的编码码率分别从 8／14 Mbps 按帧率比例增长。音频仍来自唯一宿主旁路，内置 WebM／VP8／Opus；无新增生产依赖或 FFmpeg。
- 保留正式 session 受限捕获授权、隐藏普通窗口、切歌默认 continue／可选 save、暂停同步及取消／收尾行为；不启用 offscreen 或改主界面 RAF 限制，保留所有源代码 `@note`。
- 本地验证：Folia 类型及导出行为 `16/16`，Node 导出／权限／备份 `76/76`，版本／公告／编码／打包白名单 `19/19`，Folia 构建与产物检查、语法及空白检查通过。
- 云端完整验证：[Verify `41781085478`](https://github.com/oirge/Mineradio/actions/runs/41781085478) 在功能提交 `7803e0f2be66ffbe0b001cde05e340a084c68d8f` 成功，Folia `109＋124` 项、Node `1644` 通过／`0` 失败／`1` 可选跳过，以及播放、工具、中英文和恢复等全部浏览器套件通过。
- 实际媒体：[Windows Electron `41781085534`](https://github.com/oirge/Mineradio/actions/runs/41781085534) 在相同功能提交成功。四份实际成片分别请求 30／60／90／120，原生轨道 settings 分别确认相同目标；独立解码、音频、歌词、尺寸、暂停、真切歌、save／取消与窗口清理全部通过。工件 `13299815161`（`2026-11-04T05:47:14Z`）；本地 `verification/video-export-frame-rates/cloud/` 保存成片、report、frame-rate-checks 与 API。
- 验证边界：实际帧率受电脑、屏幕刷新率与效果限制；软件 GPU 的 native settings 只证明目标配置，不代表复杂效果持续达到 90／120 fps。合并后的重复媒体 `41781546562` 在 1080p 雾笺音画尾差 `1.706s` 超过原 `1.25s` 门禁失败；重复 Verify `41781546604` 在既有播放设置按钮普通点击移出视口后超时失败。保留断言、超时和画质，不宣称所有运行全绿或尾帧间歇问题已修复。合并文件树与成功验收提交逐字节一致。
- 提交与构建：[PR #172](https://github.com/oirge/Mineradio/pull/172) 于 `2026-11-04T05:48:56Z` 合入 main，merge commit `1f06dce9ad0d8d333ba63acdca109cff7b907562`；annotated tag `v2.6.9`（tag object `799746fb8f13163813c9f013d155a423acca213a`）固定该提交。[Windows Build and Release `41781563416`](https://github.com/oirge/Mineradio/actions/runs/41781563416) 成功，Folia 重建、版本校验、安装器打包和四资产上传完成。
- 正式发布：[v2.6.9](https://github.com/oirge/Mineradio/releases/tag/v2.6.9)（Release ID `433559984`）于北京时间 `2026-11-04 14:22:36` 公开并设 Latest，`draft=false`／`prerelease=false`。四项官方资产完整回下载，大小、SHA256 与 GitHub digest／SHA256SUMS 一致；安装器 SHA-512 与 `latest.yml` 一致。只读安装器版本为 `2.6.9`／`Mineradio 二创`；公开 Latest API 和更新清单都为 `2.6.9`，公开清单与已校验文件逐字节一致。未执行安装器。
  - `latest.yml`：359 B，SHA256 `dc09a941eeaf982d1cf35041ebb63407a25e1f51ce822333aaf4d3b0f26af790`。
  - `Mineradio-oirge-2.6.9-Setup.exe`：122567073 B，SHA256 `812653e3d35d242f40fd527c75ac8fea853928922dcc27fd41789553a4f7b1fc`。
  - `Mineradio-oirge-2.6.9-Setup.exe.blockmap`：129675 B，SHA256 `00efbca828fa14419341ceec85ef4e28464707824f69e6d5a3a650ba782e4b61`。
  - `Mineradio-oirge-2.6.9-SHA256SUMS.txt`：282 B，SHA256 `299e6f3323e09e551d34a1d070c031ed5f276982a01611b9d962924dfad73792`。
  - 安装器 SHA-512：`5ffgbPEA9H6SVpRAfkr0E1d0cNEQIolQE5AKTu96LuUzoosnx5SGmzkZeTBiGgjCWfIcXfntyG5E/nuh0EPKHw==`。

- 安装器 `122567073` B（约 122.57 MB），比 2.6.8 小 17 B。草稿／公开验证、API、资产与构建记录位于忽略目录 `verification/release-v2.6.9/`；未替换既有 tag 或公开资产。收尾分支 `docs/record-v2.6.9-release`。

# v2.6.8 视频导出权限修复

- 用户反馈：2.6.7 歌词／可视化视频导出显示「导出失败 / Permission denied」。只修复该故障，沿用完成后发布及本机后台低优先级工作授权，不启动本机 GUI 或安装新版。
- 根因与复现：正式版 `wallpaperEngineBridge.configureSessionPermissions()` 安装默认拒绝的共用处理器，只放行已有 WE 授权；原视频验收没有安装该处理器。加入正式权限配置后的 Windows [复现 `41770428840`](https://github.com/oirge/Mineradio/actions/runs/41770428840) 在提交 `1ef5e2a2cc417202383899b6c483cd6d2ab1cf58` 得到相同 `Permission denied`。Electron 43 将 tab 捕获请求报告为 `media`、`mediaTypes: []`，并把请求归属到被采集的隐藏导出窗口；普通摄像头／麦克风检查仍为拒绝。
- 修复：共用权限处理器委托给导出管理器，校验当前会话、唯一宿主、宿主与隐藏画面的真实主 frame、精确 URL、请求来源和 10 秒有效期。只允许旧版空 mediaTypes 的 tab 捕获或新版纯视频 display-capture；拒绝摄像头、麦克风、其他窗口／子 frame／URL，首块编码数据后撤销授权，取消／完成／崩溃同样失效。仍使用绑定宿主的短时原生 tab token，不提供桌面捕获源。
- 验证：本地视频导出与 WE 生命周期／窗口 hook `52/52`，版本／公告／打包白名单／文档编码 `19/19`，相关语法与空白检查通过。正式权限配置下的 Windows [实际导出／独立解码 `41771113928` attempt 2](https://github.com/oirge/Mineradio/actions/runs/41771113928/attempts/2) 在 `2216ec5408d11a0025198f232eb4bc66964767d5` 全部成功：横屏整首、雾笺竖屏暂停／恢复／440→660Hz 真切歌与新歌词、1920×1080 无歌词、save 片段、取消保留原文件、IPC 与隐藏窗口清理；只放行当前导出窗口的空 mediaTypes tab 请求。保留 WebM、唯一音频、切歌／跳转默认 continue 和可选 save。
- CI 实际边界：上述媒体 attempt 1 已通过合法 tab 授权与横屏，竖屏尾部音画差 `1.361s`，超过原 `1.25s` 门禁；同一提交不改代码、断言、超时或画质，attempt 2 全部通过，竖屏尾差 `0.610s`、1080p 尾差 `0.824s`。合并后重复 [媒体 `41772204398`](https://github.com/oirge/Mineradio/actions/runs/41772204398) 通过权限及横屏，竖屏尾差 `1.446s` 再次触发该门禁，总体为 failure；软件 GPU 复杂效果帧率与尾部采样存在波动，不能宣称所有媒体 CI 全绿或稳定 30 fps。发布时普通 [Verify `41771113923`](https://github.com/oirge/Mineradio/actions/runs/41771113923) 与合并 [Verify `41772204417`](https://github.com/oirge/Mineradio/actions/runs/41772204417) 的编码、Folia、全量 Node 与语法步骤已通过，完整浏览器仍执行中，不宣称它们全绿。未在本机启动 GUI 或做真实 GPU／设备组合验收。
- 提交与构建：[PR #170](https://github.com/oirge/Mineradio/pull/170) 于 `2026-11-04T04:16:28Z` 合入 `802fbd55b321c3d2535374921aab654c676227c0`，文件树与上述功能验证提交一致。annotated tag `v2.6.8`（tag object `3901cae726411336b683e891ae21347d1aba03d7`）固定该合并提交；[Windows Build and Release `41772216206`](https://github.com/oirge/Mineradio/actions/runs/41772216206) 成功，完成 Folia 重建、版本校验与四项资产上传。
- 正式发布：[v2.6.8](https://github.com/oirge/Mineradio/releases/tag/v2.6.8)（Release ID `433508708`）于 `2026-11-04T04:21:10Z`（北京时间 `2026-11-04 12:21:10`）公开并设 Latest，`draft=false`／`prerelease=false`。四项官方文件完整回下载，大小、SHA256 与 GitHub digest／SHA256SUMS 一致；清单 LF、无 BOM。安装器 SHA-512 与 `latest.yml` 两处摘要及 size/path/url 一致，公开 Latest API 为 `v2.6.8`，公开更新清单与已校验文件逐字节一致。
  - `Mineradio-oirge-2.6.8-Setup.exe`：122567090 B，SHA256 `adf9d3fee4a1af0ac393e45851927338475b012402e34aa3a6e68c7adbb4cec3`。
  - `Mineradio-oirge-2.6.8-Setup.exe.blockmap`：129671 B，SHA256 `f17a184ee67414287dd27022f05d36db8c9cca175bd25fa37af1b6f2b2e0cc7e`。
  - `latest.yml`：359 B，SHA256 `36d775b292057dcf69ac33fb1d3d56c47891b6ad0891eeb53779be642fa4769b`。
  - `Mineradio-oirge-2.6.8-SHA256SUMS.txt`：282 B，SHA256 `59bd1dcef99eb26b749248d841ca78a6ab7e82a95038ff6433cc50d68b958bad`。
  - 安装器 SHA-512：`GbGMoJ4QcnGmO6gLN45vVEBDDWAM+bUTS97br5f1S821G20Cqys8LFspHcRjUh8tv0PvdXLLfxxZB7JofNWCDg==`。
- 安装器只读版本 `2.6.8`／`Mineradio 二创`，未在本机安装或运行；完整安装包约 `122.57 MB`，比 2.6.7 小 `567` B，无新增 FFmpeg 或生产依赖。用户播放器、安装与数据未操作。
- 收尾分支 `docs/record-v2.6.8-release`，完整资产、API、草稿／公开验证在忽略目录 `verification/release-v2.6.8/`；成功媒体证据在 `verification/video-export-permissions/final-attempt2/`，artifact `13294723075`（`2026-11-04T04:12:14Z`）。同名 artifact 的按名称下载曾取到 attempt 1，已保留并标注，不能把它当最终成功证据。旧 tag／资产未替换。

# v2.6.7 歌词／可视化视频导出

- 范围：用户选择「只做这个歌词／可视化视频导出」，随后要求「切歌或跳转增加设置，默认不影响录制」。已明确确认默认语义为持续录制并跟随新歌曲／新位置，另可保存已录片段；以远端 main 378a38d3 为基线。
- 功能：Folia 顶栏视频图标与命令入口，横竖 720p／1080p、目标 30 fps、从头／当前位置、进度、暂停同步、停止保存与取消。默认继续录制可跨曲与跳转，导出页及时更新封面、歌词、逐字时间与分析；无后续播放时自动保存。策略键 mineradio-video-export-options-v1 纳入宿主／桌面存档及整机备份。
- 实现：独立 show:false/focusable:false 的隐藏 Folia 画面，经绑定可信宿主的短时 tab token 生成原生视频轨道，直接送编码器；仅渲染原效果与素材快照，不录制用户桌面，不改变主窗口尺寸／焦点。主播放器保有唯一 AudioContext／音频／队列；从 audioChain.output 分接录音，包含 EQ／ReplayGain，独立于扬声器音量。使用内置 WebM／Opus 编码，保留开头音频。实时录制，不是加速离线渲染。
- 生命周期：原生视频轨道与有界分块串行写临时文件，完成才替换目标；取消／错误／退出清理。save 策略在切歌／跳转前同步断开录音并暂停采集，留 1.5 秒写出已进入编码器的帧，再停止并保存末块；不会录入下一首歌的声音。continue 策略保留同一个文件并跟随播放。关闭面板不结束录制。WebM 文件头最多检查 64 KiB，支持头部跨编码块；保存前就地回填时长，不缓存整段视频。未变更 Folia 上游版本或导入其完整远程／播放应用。
- 实际媒体验收：[Windows Electron `41768335461`](https://github.com/oirge/Mineradio/actions/runs/41768335461) 在提交 `1abd8e7bd1fad0f7f574dc7bc0f119525b5881dc` 全部成功。实际导出并独立解码横屏整首、雾笺竖屏暂停／恢复／440→660Hz 真实切歌、1920×1080 无歌词片段、切歌保存片段；检查声音、尺寸、时长、动画、主歌词、音画尾部、停止／保存中音乐不中断、取消保留旧文件、IPC 权限、隐藏窗口清理及主窗口尺寸不变。前序 `0929c68b` 的成片已人工抽取完整横屏歌词与切歌后雾笺新歌词尾帧；最终收尾修正通过同一严格解码门禁。
- 回归：本地录制／后端／分块文件头与收尾回归 `42/42`。完整 [Verify `41765944559`](https://github.com/oirge/Mineradio/actions/runs/41765944559) 在 `0929c68b` 成功，Folia `108＋124` 项、Node `1625` 通过／0 失败／1 可选跳过，以及全部浏览器回归通过。最终代码的 [Verify `41768335717`](https://github.com/oirge/Mineradio/actions/runs/41768335717) 编码、Folia 类型及 `108＋124` 项行为、Node `1635` 项中 `1634` 通过／0 失败／1 可选跳过及语法检查通过；旧播放设置 `local-open-playback` 普通点击超过原定 `15000ms`（iframe 拦截指针后元素移出视口），后续旧浏览器套件未全部执行，完整 CI 结论为 failure，不宣称全绿。保留原断言、普通点击、超时与画质。
- 已修复的验收问题：Electron offscreen／stopPainting 会提前停帧；逐帧 GPU 读回会阻塞歌词合成；Windows AAC 可能丢开头，等待封装 start 又会录入静音片头；立即 stop 会丢弃仍在编码的尾帧。因此使用隐藏普通窗口的原生轨道、WebM／Opus、同步暂停采集后有界收尾。未降低效果画质、分辨率或原验收阈值。
- 边界：目标 30 fps，实际依赖硬件与所选效果；云端软件 GPU 的复杂背景帧率较低，不宣称稳定 30 fps。未覆盖全部 17 种效果的原生导出或物理 GPU／输出设备组合。验收仅在 Windows 云端，本机只做低优先级后台检查，未启动图形窗口、未安装或操作用户播放器与数据。
- 提交与构建：[PR #168](https://github.com/oirge/Mineradio/pull/168) 于 `2026-11-04T03:43:38Z` 合入 main，merge commit `388c924492f46c16b006da8153ec7b1320607df7` 的文件树与已审查的 `fc701235` 完全一致；后者相对最终媒体验收提交只修改六个文档。annotated tag `v2.6.7`（tag object `0571e879c9ab73cd282e44459829906acbda0a6c`）固定在该合并提交。[Windows Build and Release `41768935756`](https://github.com/oirge/Mineradio/actions/runs/41768935756) 成功（`2026-11-04T03:44:15Z`–`03:46:59Z`），完成 Folia 重建、版本校验、安装器打包和四项资产上传。
- 正式发布：[v2.6.7](https://github.com/oirge/Mineradio/releases/tag/v2.6.7)（Release ID `433489269`）于 `2026-11-04T03:48:43Z`（北京时间 `2026-11-04 11:48:43`）公开并设 Latest，`draft=false`／`prerelease=false`。四项官方文件完整回下载，大小、SHA256 与 GitHub digest／SHA256SUMS 一致；清单为 LF、无 BOM。安装器 SHA-512 与 `latest.yml` 两处摘要及 size/path/url 一致，公开 Latest API 与自动更新清单均为 `2.6.7`，公开清单与已校验文件逐字节一致。
  - `Mineradio-oirge-2.6.7-Setup.exe`：122567657 B，SHA256 `513fe3498ab4330e20e81cb1e9492b243896d1a4c4f01ab776313b62229ab25f`。
  - `Mineradio-oirge-2.6.7-Setup.exe.blockmap`：130004 B，SHA256 `d8c588e9e9f939293c23ed85f380ef9029758c1b1f06ca99760a10ded634cee9`。
  - `latest.yml`：359 B，SHA256 `167a08d1a229b4de8ea156678c5f410a2bcb3e1e10728dbbd534ae2680e6e058`。
  - `Mineradio-oirge-2.6.7-SHA256SUMS.txt`：282 B，SHA256 `b79d5895b4c406a34a4fa61d8b567f49b5b66a56c0a44aeb2669afe3a2ff5483`。
  - 安装器 SHA-512：`Bxcqyc4veg0K/nfbIhJ2HAsdTym4M+n6biJj+yPhoVA2y0yrCK9IzS810F7qePWdwaJk7ldw85I4tQK4Gfgo/w==`。
- 安装器只读版本元数据为 `2.6.7`／`Mineradio 二创`，未在本机安装或运行。安装包为 `122567657` B（约 122.57 MB／116.89 MiB），比 2.6.6 的 `122596994` B 小 `29337` B；没有新增 FFmpeg 或生产依赖。此为完整安装器大小，录制期间另有渲染／编码的内存和 GPU 开销，不等同于安装包大小。
- 收尾记录分支 `docs/record-v2.6.7-release`；草稿／公开验证、API、版本、四项资产和构建记录位于忽略目录 `verification/release-v2.6.7/`，实际媒体验收在 `verification/video-export/final/`。不重打 tag，不替换公开资产。

# v2.6.6 辅助窗口任务栏预览修复

- 用户要求：修复截图中迷你播放器与桌面歌词进入 Windows 任务栏预览的问题，并明确「不要影响我使用电脑」。沿用修复后发布的授权，以远端 main `0a874b4fbc5c527894fd6f36005d8c81231ef3b7` 为基线。
- 修复：`desktop/main.js` 的桌面歌词与迷你播放器构造保留 `skipTaskbar: true`，增加 `type: 'toolbar'`。Windows 原生 `WS_EX_TOOLWINDOW` 样式用于辅助窗口；保留歌词不激活与迷你播放器可聚焦，以及既有恢复、拖动、置顶和鼠标穿透逻辑。
- 已有原生证据：用户提出新约束前，独立 Electron 43.7.9 实例加载修改后的真实主进程，读到极简迷你窗口 exStyle `00000088`、桌面歌词 `080800A8`，两者均含 `WS_EX_TOOLWINDOW`；主窗口无此样式。没有完成任务栏鼠标预览、Alt+Tab、拖动及隐藏／重显／重载的人工验收，不把样式核验等同于这些交互均已通过。
- 验证：桌面歌词恢复／几何／IPC／所有权及迷你播放器主进程门禁／恢复／菜单／封面拖动／视觉既有回归 `72/72`；编码、更新公告与打包白名单 `18/18`，主进程／前端／服务语法与空白检查通过。
- 后台执行约束：隔离测试进程已关闭，用户正在运行的播放器和安装数据未改动。后续仅低优先级后台检查与 GitHub 云端构建，不再启动本机图形窗口、切换桌面或安装本次二进制。
- 提交与构建：[PR #166](https://github.com/oirge/Mineradio/pull/166) 于 `2026-11-03T07:17:28Z` 合入 main，merge commit `9f3832ce882a9fb20d9853efabd08aded4ba08cd` 的文件树与已审查提交 `84ffa040` 一致。annotated tag `v2.6.6`（tag object `2cf4942a2ea515774e57e66c1ff24fb695bb0dc9`）固定在该合并提交；[Windows Build and Release `41595378190`](https://github.com/oirge/Mineradio/actions/runs/41595378190) 成功，完成 Folia 重建、版本校验、安装器打包和四项资产上传。
- 云端验证：[Verify `41595338787`](https://github.com/oirge/Mineradio/actions/runs/41595338787)。Windows Verify 的编码、Folia 类型／行为、全量 Node、语法、播放设置和音频工具检查均通过；发布时完整中英文／恢复浏览器回归仍在执行，不宣称完整 CI 全绿。
- 正式发布：[v2.6.6](https://github.com/oirge/Mineradio/releases/tag/v2.6.6)（Release ID `432380802`）于 `2026-11-03T07:24:08Z`（北京时间 `2026-11-03 15:24:08`）公开并设 Latest，`draft=false`／`prerelease=false`。四项官方文件完整回下载，大小、SHA256 与 GitHub digest／SHA256SUMS 一致；清单为 LF、无 BOM。安装器 SHA-512 与 `latest.yml` 两处摘要及 size/path/url 一致，公开 Latest API 与自动更新清单均为 `2.6.6`，公开清单与已校验文件逐字节一致。
  - `Mineradio-oirge-2.6.6-Setup.exe`：122596994 B，SHA256 `8fe78b8f1598c488370f073dd6fa180de0ff91b62313f7220f97d23899debdda`。
  - `Mineradio-oirge-2.6.6-Setup.exe.blockmap`：129575 B，SHA256 `b04941c218260ac5fb13989aa28eacd0f02e50cd3e6302477d33dcc798846308`。
  - `latest.yml`：359 B，SHA256 `8bb5e53b22797ae5131bbf993d1b37a3a0d5e1d7e2d5d0e7f57ee5f3ea9a991d`。
  - `Mineradio-oirge-2.6.6-SHA256SUMS.txt`：282 B，SHA256 `5f832cff6fc1e3b596254efe388fe911c656dda1aab6e802a07b8607fbe2f47b`。
  - 安装器 SHA-512：`rmfTbkYQzIuA3mydtz6j0831MNlVV6CshKzSUHIBhDFsKZKOLW8kLcbzeyFee8KQONkw9uOzSWWyQYqHD26g+A==`。
- 安装器只读版本元数据为 `2.6.6`／`Mineradio 二创`，未在本机安装或运行。首次直连下载较慢，停止的仅是本任务下载 CLI，随后通过既有代理重新下载完整安装器并核验；没有操作用户播放器。
- 收尾记录分支 `docs/record-v2.6.6-release`；草稿／公开验证、API、版本及构建记录位于忽略目录 `verification/release-v2.6.6/`。不重打 tag，不替换公开资产。

# v2.6.5 Folia 命令、快捷按钮、字幕与音效

- 授权与基线：用户要求四项功能「全部更新」，沿用完成后发布的授权。以远端 main `ce3f06bce0e7a69ec3ae37ba102be6b00dc2a4b6` 为基线，完成下一补丁版 `2.6.5`；已于北京时间 `2026-11-03 14:51:57` 正式公开并设 Latest。
- 命令面板：`Ctrl+K`／`Cmd+K` 在 Folia 三视图及父标题栏打开本地歌曲、歌单和常用动作搜索；歌曲每页 20 首，输入防抖与请求代号隔离迟到结果，直接调用宿主曲库和播放命令。
- 快捷按钮：播放条与唱片胶囊共享两个可配置槽位，右键、长按或 `Shift+F10` 更换；支持收藏、加入歌单、一次打乱队列和常用面板。一次打乱不改变循环模式、不重启歌曲；菜单参与自动隐藏的悬停和焦点判断，避免胶囊裁切或卸载。布局键 `mineradio-folia-local-controls-v1` 纳入整机备份和桌面存档。
- 字幕：集中调整行数、翻译／罗马音、背景和显隐，兼容旧翻译开关，并纳入视觉预设、JSON 交换和重载恢复。
- 音效：通过宿主桥接十段 EQ、七种曲线、预增益、限幅、立体声扩展及输出设备；复合编辑完整校验后一次提交，保持宿主音频、AudioContext、曲库和队列所有权。状态双向同步，失败回退并显示错误。
- 来源与边界：保留原始 Folia 0.7.16 与稳定 featureSync 0.7.25，仅选择性接入上游 [PR #1014](https://github.com/chthollyphile/folia-major/pull/1014) 的本地交互；不整体同步上游应用，保留既有玻璃质感与所有 `@note`。
- 本地验证：Folia `15` 个文件／`93` 项行为测试，Node 定向 `75/75`，全量 Node `1593` 项中 `1592` 通过、0 失败、1 可选基准跳过；最终类型检查与嵌入构建通过。真实 Chromium／SwiftShader 七组新增验收全部通过，包括跨文档快捷键与焦点恢复、EQ 与宿主双向同步、字幕／按钮持久化、真实备份、唱片胶囊菜单以及直接点歌。未进行物理输出设备切换／热插拔，官方安装器未在本机安装运行。
- 首轮 Windows [Verify `41589877429`](https://github.com/oirge/Mineradio/actions/runs/41589877429) 被旧的内嵌 Heart 源码断言拦下；布局守卫已适配为两个可配置槽位后紧跟歌单按钮，保留单行布局约束，本地全量复验通过。
- Windows 复验：[Verify `41590576853`](https://github.com/oirge/Mineradio/actions/runs/41590576853) 验证提交 `9a8d8da980be780ab73199edfe508c11d643680d`，构建、编码、Folia 类型及 `93＋124` 项行为测试、全量 Node `1592` 通过／0 失败／1 可选跳过、语法与空白检查通过；既有播放／显示六组和新增工具七组浏览器验收均通过，宿主中英文审计通过。原 Folia 语言审计在 `effect-hanabi` 后点击 `local-effect-tuning summary` 超过原定 `30000ms`，失败截图另超过原定 `5000ms`，页面错误列表为空；后续旧套件未执行完，完整 CI 结论为 failure，不宣称全绿。保留原断言、普通点击、超时与画质。
- 提交与构建：[PR #164](https://github.com/oirge/Mineradio/pull/164) 于 `2026-11-03T06:46:48Z` 合入 main，merge commit `8f05caa201f66396e0a93d8ac5771afc897215ce` 的文件树与上述复验提交一致。annotated tag `v2.6.5`（tag object `855d426cd3b739f7b7698c06d4ce4b9ab43eb571`）固定在该提交；[Windows Build and Release `41592105723`](https://github.com/oirge/Mineradio/actions/runs/41592105723) 成功（`2026-11-03T06:47:23Z`–`06:50:29Z`），重建 Folia、校验版本并上传四项官方资产。
- 正式发布：[v2.6.5](https://github.com/oirge/Mineradio/releases/tag/v2.6.5)（Release ID `432360249`）于 `2026-11-03T06:51:57Z` 公开并设 Latest，`draft=false`／`prerelease=false`。四项文件完整回下载，大小、SHA256 与 GitHub API digest 和 SHA256SUMS 一致；清单为 LF 且无 BOM。安装器流式 SHA-512 与 `latest.yml` 两处摘要、size/path/url 一致；公开 Latest API 和更新清单均为 `2.6.5`，公开清单与已校验文件逐字节一致。安装器只读版本元数据为 `2.6.5`／`Mineradio 二创`，未在本机安装运行。
  - `Mineradio-oirge-2.6.5-Setup.exe`：122596789 B，SHA256 `6ecb7b017b113f69c1895c8e18f48c3c8d15d7afaa915c6e51c6c3694b73ae89`。
  - `Mineradio-oirge-2.6.5-Setup.exe.blockmap`：129810 B，SHA256 `c9162a9b9bd0d30ea07d5075dbf6e723cca056fa12000a972eecae7e9259028f`。
  - `latest.yml`：359 B，SHA256 `d1aa770a47df1aa853fe9f07458b9c9eb4871ec2bf28dbca5964fa156e41f889`。
  - `Mineradio-oirge-2.6.5-SHA256SUMS.txt`：282 B，SHA256 `881c0df2e46a0c08e669f98d78f062137c8498d39a972ed8a299ff85325f35cb`。
  - 安装器 SHA-512：`Ey/6ClQ2Y0tSJzwYWNADIwYSzmEu4Hmr3nCLtg4dvTbz1w7KMlI4bgzF2gRW/rtj/YdjOHKw4Fn+o0Aw7zmxeg==`。
- 验收入口：`scripts/verify-browser-ui.py --suite tools`，Windows Verify 新增独立五分钟步骤；证据保存在忽略目录 `verification/` 和 `artifacts/ui-language/folia-command-tools/`。
- 收尾记录分支 `docs/record-v2.6.5-release`；完整 Windows 日志、四项资产与草稿／公开核验结果位于忽略目录 `verification/release-v2.6.5/`，不提交二进制，不重打 tag 或替换已公开资产。

# v2.6.4 Folia 播放快捷设置与歌词防重叠

- 用户授权：三项全部完成后发布新版；以 PR #161 合入后的 `35dece3` 为基线，发布下一补丁版 `2.6.4`，包括上一轮预设与加载修复。
- 播放快捷设置：Folia 三视图共享顶栏图标入口，可调整 0.5–2 倍速、睡眠定时、ReplayGain、无缝播放及 0–10 秒交叉淡化；桥接调用宿主现有 setter／commit，保留音频、AudioContext 和队列对象，状态双向同步。原生开关即时反馈，异步失败回到宿主状态并显示错误。
- 歌词防重叠：选择性移植上游 [PR #1011](https://github.com/chthollyphile/folia-major/pull/1011)，应用于流光（classic）与云阶（partita），默认关闭。使用共用 GlowWord／逐词时序与布局辅助模块，按变换后的伸出量增加词距和行距，空间不足时将当前句缩至最低 50%；窗口／字体／参数变化重新计算，可随视觉预设交换与备份恢复。极窄屏幕仍可能因固定偏移裁切，不宣称完全消除所有裁切。
- 拼贴墙序号：选择性移植上游 [PR #1006](https://github.com/chthollyphile/folia-major/pull/1006) 的最终方案，默认关闭。仅墙面根订阅开关，以显式数字标记和 CSS 隐藏非当前序号；类型标签保留，设置随 Lattice 记录和整机备份保存。
- 上一轮修复：损坏 Tempera 预设写入前拒绝、存档恢复归一化；动态导入预加载从 1892 项降至最多 2 项；效果设置打开期间延后可选后台预热。对应 PR #161 完整 Windows Verify `41568780358` 已通过。
- 来源：原始 Folia 0.7.16 与稳定 featureSync 0.7.25 保留；开发增量扩展至 `362ca16`，只接入本地播放器需要的实现和辅助模块，没有整体同步上游应用。
- 本地验证：全量 Node `1589` 项中 `1588` 通过、0 失败、1 可选跳过；Folia 104 项定向行为测试通过，另有快捷开关旧回包／失败回退 1 项通过；类型检查、嵌入构建和发布元数据定向 14 项通过。真实 Chromium／SwiftShader 六组新增验收全部通过，页面异常 0。
- 完整 Windows 验证：[Verify `41574692244`](https://github.com/oirge/Mineradio/actions/runs/41574692244) 于 `2026-11-03T04:07:33Z` 成功，验证提交 `e8cd3852ec494f1c21cf76a9bbb768e2c8f8ab25`。Folia 类型检查及 `89＋124` 项行为测试、Node `1589` 项（`1588` 通过、0 失败、1 可选跳过）、构建、编码、语法与空白检查通过；新增播放／显示六组及原有中英文、恢复、视觉、节拍预设、预设互通六套浏览器回归全部通过，保留普通点击、原断言、超时和画质。
- 提交与构建：[PR #162](https://github.com/oirge/Mineradio/pull/162) 于 `2026-11-03T04:08:24Z` 合入 main，merge commit `531dd4128c85cbbfff2656cb2dfe7018bb803945` 的文件树与上述验证提交完全一致。annotated tag `v2.6.4`（tag object `0b2a18887ac620d1cab21c4a81f71c421f4b8619`）固定在该提交；[Windows Build and Release `41576366140`](https://github.com/oirge/Mineradio/actions/runs/41576366140) 成功（`2026-11-03T04:08:41Z`–`04:11:38Z`），重新构建 Folia 并上传四项官方资产。
- 正式发布：[v2.6.4](https://github.com/oirge/Mineradio/releases/tag/v2.6.4)（Release ID `432269170`）于北京时间 `2026-11-03 12:13:20` 公开并设为 Latest，`draft=false` / `prerelease=false`；公开 Latest API 与自动更新清单均为 `2.6.4`。
- 官方资产核验：四项文件完整回下载，大小和 SHA256 与 GitHub API digest、SHA256SUMS 一致；安装器流式 SHA-512 与 `latest.yml` 两处摘要、size/path/url 一致。公开 `releases/latest/download/latest.yml` 与已核验文件逐字节一致；安装器只读版本元数据为 `2.6.4`／`Mineradio 二创`，未在本机安装运行。未覆盖旧版本 tag 或资产。
  - `Mineradio-oirge-2.6.4-Setup.exe`：122587457 B，SHA256 `9486cfb46687c75e2d121b5171606ab754fe5d9a28d5f683030024ca05905741`。
  - `Mineradio-oirge-2.6.4-Setup.exe.blockmap`：129861 B，SHA256 `ae8e6ae029d720c6a4bff4fba35e7beda6be22a8038cc9395ef7661745d0be39`。
  - `latest.yml`：359 B，SHA256 `8dff189b82bb7d184deca7a6d8befb03e14c5881919755cfe7a802a28bd1963c`。
  - `Mineradio-oirge-2.6.4-SHA256SUMS.txt`：282 B，SHA256 `1385d8d03241eb94d97540efeee7ed9dbe9e91e3c61e6baab233e039f894c41a`。
  - 安装器 SHA-512：`Klr9fvL/CJ00/yAktZNIS5JMH62ElMPdR+i3BG2DBOAaP2Bqg088QjevkcL7Rgb81Asm4CBz6ElMGeJuiitLKw==`。
- 核验资料保存在忽略目录 `verification/release-v2.6.4/`，包括完整 Windows 日志、四项资产和草稿／公开校验记录；不提交二进制。

# v2.6.3 Folia 备份与预设互通

- 授权与基线：用户在四项修复合入 PR #158 后要求「发布新版」，本轮以 `1613ff73f7a5712467478939a37966cec6265d45` 为基线，发布下一补丁版 `2.6.3`。
- 内容：整机备份补齐 Folia 界面、visuals 与 Lattice 设置；预设 JSON 导入／导出，可选共享图片与 Tempera 图层素材；歌单绑定预设、进入时应用、删除解绑；同名另存与素材事务失败回滚。
- 版本元数据：package、lock 两处、前端版本、前后端公告与英文词条、Release workflow 默认 tag 同步为 `2.6.3`。
- 功能验证：PR #158 的功能提交 `754aaab` 已通过完整 Windows [Verify `41467393540`](https://github.com/oirge/Mineradio/actions/runs/41467393540)，Folia 类型检查及 `71＋108` 项行为测试、Node `1587` 项中 `1586` 通过／`0` 失败／`1` 可选基准跳过、六组浏览器验收全部通过。本轮仅做发布定向检查，不重复整套功能验收。
- 验收维护：六组脚本共用完整 Chromium／SwiftShader 后端，截图冻结 CSS 动画，保留正常点击、全部断言与原超时；旧 CI 有同版本一过一败证据，不把单一渲染假设写成已确诊产品根因。
- 发布定向检查：版本、公告、文档编码、打包与安装身份 `34/34`；语法／空白与 `check:folia` 通过。真实更新公告解析器保留四条，前后端公告一致，hero 与四条公告均有英文词条。
- 提交与构建：[PR #159](https://github.com/oirge/Mineradio/pull/159) 以 merge commit `48732efe8dd5d11c07b8dba50db4bf893c9fbe23` 合入 main；annotated tag `v2.6.3`（tag object `1bdaae87fc9e5b0418c73e213a64da7db6910333`）固定在该提交。[Windows Build and Release `41471341266`](https://github.com/oirge/Mineradio/actions/runs/41471341266) 成功，构建时重新生成并校验 Folia，四项官方资产上传完成。
- 正式发布：[v2.6.3](https://github.com/oirge/Mineradio/releases/tag/v2.6.3)（Release ID `431628261`）于北京时间 `2026-11-02 23:30:36`（`2026-11-02T15:30:36Z`）公开并设 Latest，`draft=false` / `prerelease=false`；公开 Latest API 返回 `v2.6.3`。
- 官方资产核验：四项文件完整回下载，大小与 SHA256 均匹配 GitHub API digest；SHA256 清单三项全部一致、LF 且无 BOM；安装器 SHA-512 与 `latest.yml` 两处 sha512、size、path 一致。公开 `releases/latest/download/latest.yml` 返回 `2.6.3`，与已校验清单逐字节一致；安装器只读版本元数据为 `2.6.3`／`Mineradio 二创`。
  - `Mineradio-oirge-2.6.3-Setup.exe`：122619114 B，SHA256 `4161d09f6c895b5778180c08326451d8d110d69606dbbf71fea4d0285293c405`。
  - `Mineradio-oirge-2.6.3-Setup.exe.blockmap`：130010 B，SHA256 `4075a8a42457983f3b2fe31526489825d5309e4db975b0e00db41076f2843cf9`。
  - `latest.yml`：359 B，SHA256 `3abfc08cb1f477002a20fb86d43274376fcfabfcf0a2047999f245bab867969e`。
  - `Mineradio-oirge-2.6.3-SHA256SUMS.txt`：282 B，SHA256 `e99578a76dadbb5e6c261305d953d2d7fafcad0dadaa4171aa33d198b2159a5c`。
  - 安装器 SHA-512：`K+XO4yFibdDG8Cf4vaj4tAhxuvMMFrSvTSGIpdRt8ciaxX+VkHN6aQfXnFEq8HEuC5YLOVZVQKGnVuhtsty7Vw==`。
- CI 实际边界：功能提交完整 Verify `41467393540` 已通过。后续纯记录提交的重复 [Verify `41470176879`](https://github.com/oirge/Mineradio/actions/runs/41470176879) 仍在 Folia 语言验收的町景设置 summary 点击超过 30000ms，失败截图超过 5000ms；不能把验收后端统一写成间歇超时已彻底解决。发布 PR Verify `41471200578` 与合并 Verify `41471313583` 截至公开资产核验完成时仍在浏览器步骤运行，未作为发布前置，不宣称本轮重复 CI 全绿。
- 验证边界：官方安装器未在本机安装运行。最终核验输出保存于忽略目录 `verification/release-v2.6.3/`，发布记录经 `docs/record-v2.6.3-release` 分支补录，不替换旧版本 tag 或资产。

# v2.6.2 Folia 节拍联动与视觉预设

- 授权与基线：用户于北京时间 `2026-11-02` 要求「发布新版」，本轮以 PR #155 合入后的 `b1a754e` 为基线，发布下一补丁版 `2.6.2`。
- 内容：花火、町景、雾笺的节拍／鼓点／人声频段估计联动；随机样式池原子切换、最后一项保护与场景订阅优化；命名视觉预设的保存、应用、覆盖、重命名与删除，恢复默认保留列表。
- 版本元数据：package、lock 两处、前端版本、前后端公告及 Release workflow 默认 tag 统一为 `2.6.2`；安装身份、数据目录和 Folia 来源版本保持既有约定。
- 已有验证：功能 PR #155 的完整 Windows [Verify `41445712793`](https://github.com/oirge/Mineradio/actions/runs/41445712793) 通过，Folia 本地 `62` 项＋上游定向 `108` 项，Node `1586` 项中 `1585` 通过／`0` 失败／`1` 可选基准跳过；中英文、错误恢复、原视觉 8 组与新功能 5 组浏览器验收均通过。
- 发布定向检查：版本、公告、编码、打包与安装身份 `34/34`，语法／空白和 `check:folia` 通过；真实更新公告解析器保留四条，前后端公告及英文词条一致。
- 提交与构建：[PR #156](https://github.com/oirge/Mineradio/pull/156) 以 merge commit `ecc35bedae1f81335ac099476c787994f9cc6c65` 合入 main；annotated tag `v2.6.2`（tag object `cc0876b09df05eee354aa825ca48e77b4c6cbf65`）固定在该提交。[Windows Build and Release `41448291635`](https://github.com/oirge/Mineradio/actions/runs/41448291635) 成功，四项官方资产上传完成。
- CI 实际结果：发布元数据 [Verify `41448173542`](https://github.com/oirge/Mineradio/actions/runs/41448173542) 的构建、编码、Folia 类型／行为、全量 Node 与语法检查均通过；浏览器已通过中英文、恢复、原视觉八组，以及连续随机池点击和命名预设断言，随后在 `verify-folia-rhythm-presets.py:100` 的 `Page.screenshot` 超过 15000ms，总体为 failure。功能基线完整 Verify 已通过；不把这次重复 CI 写成全绿，也不追加完整浏览器重跑。
- 正式发布：[v2.6.2](https://github.com/oirge/Mineradio/releases/tag/v2.6.2)（Release ID `431462848`）于北京时间 `2026-11-02 21:03:24`（`2026-11-02T13:03:24Z`）公开并设 Latest，`draft=false` / `prerelease=false`；公开 Latest API 返回 `v2.6.2`。
- 官方资产核验：四项文件完整回下载，大小与 SHA256 均匹配 GitHub API digest；SHA256 清单三项全部一致、LF 且无 BOM，安装器 SHA-512 与 `latest.yml` 的两处 sha512、size、path 一致。公开 `releases/latest/download/latest.yml` 返回 `2.6.2`，与已校验文件逐字节一致；安装器只读版本元数据为 `2.6.2`／`Mineradio 二创`。
  - `Mineradio-oirge-2.6.2-Setup.exe`：122596138 B，SHA256 `f5eaa3b467cd4d41e7542e9d205b235f4e444e35c06a095e250823b3679e7542`。
  - `Mineradio-oirge-2.6.2-Setup.exe.blockmap`：129928 B，SHA256 `363a28eef82908e93b389c76d124e789b21f0a984c0a5a9a6f1cb6c94e0833ce`。
  - `latest.yml`：359 B，SHA256 `2ecff6053ab1879eb90be05b33e077af3fbf1896bc0a565f3fd4451532886a26`。
  - `Mineradio-oirge-2.6.2-SHA256SUMS.txt`：282 B，SHA256 `937ce9b9df9b5c49709ca4d3ad1304551ac48f759d8dfa48340296b10c71f51e`。
  - 安装器 SHA-512：`3k/QHlJQInoVPmWpwt/QfGgeo1d+7D7KOxJxrXJUV7b3EkiyhBjplnNxpU0sPwqjdcfK0FwfxHsvtVa560dXDg==`。
- 验证边界：鼓点和人声联动为频段／起音估计，未做模型分离；官方安装器尚未在本机安装运行。

# v2.6.1 全局画质与雾笺扩展

- 授权与基线：延续用户「全部补上」和完成后发布的授权，保留「直接发布不用过多测试」的偏好；基线 `47c63bb04889e1650036b5fdaf337d68717364cb` / `v2.6.0`，工作分支 `feat/folia-render-quality-and-scenes`。
- 内容：町景异步着色器预热与分阶段初始化；全局分辨率／抗锯齿和各效果覆盖；雾笺缩放预览修复；空格逐字分词与 RTL 排词；梦海流萤水族箱、雨窗／凝露；透明播放页及町景透明天空。
- 来源：原始 Folia `0.7.16` 与稳定版 `featureSync: 0.7.25` 不变，新增截至开发提交 `f03e8ecad21af765976cd00c5802218cdb22c8e4` 的 `incrementalSync`，不伪报整体升级。
- 已有验证：Folia 类型检查通过，歌词／画质／设置短码定向 Vitest `113/113`；宿主与启动定向 Node `69` 项、`68` 通过、`0` 失败、`1` 可选基准跳过。修复短码丢失新字段、测试假 DOM 缺少 HTML 根节点和新增测试类型错误。
- 构建与发布检查：`npm run build:folia`、`npm run check:folia` 通过；版本、公告、编码、打包白名单和安装身份定向 Node `30/30`；`server.js`、`public/app.js`、`public/folia-host.js` 语法与 `git diff --check` 通过。
- 验证边界：用户于北京时间 `2026-11-02` 再次明确「尽快发布」「尽快发吧」「先上传到GitHub上」，因此停止追加浏览器回归，不将六项增量的浏览器验收或完整 CI 作为发布前置，也不宣称它们已通过。
- 提交与构建：[PR #153](https://github.com/oirge/Mineradio/pull/153) 于 `2026-11-02T09:59:17Z` 以 merge commit `53ffd3f8406dd0a3e8486c2d4a09d733bbabfcf4` 合入 main；annotated tag `v2.6.1`（tag object `ae274dcc5015cdcaf0bb7e780c111f24e90efd30`）固定在该提交。[Windows Build and Release `41425294355`](https://github.com/oirge/Mineradio/actions/runs/41425294355) 成功，四项官方资产完整上传。本地 NSIS 安装器 `122673872` B，与官方产物分别记录。
- CI 实际结果：合并后 Verify `41425093158` 的构建、编码、Folia 类型与行为检查、JavaScript 语法与空白检查均通过；全量 Node `1581` 项、`1580` 通过、`0` 失败、`1` 可选基准跳过。浏览器中的主界面中英文、Folia 中英文和错误恢复检查通过；最后的 `verify-upstream-visuals.py` 在 TTML 分轨及单／双／三行字幕检查通过后触发 300 秒子进程超时，因此 Verify 总体为 failure，不能记为完整 CI 全绿。沿用用户要求，不追加完整浏览器回归。
- 正式发布：[v2.6.1](https://github.com/oirge/Mineradio/releases/tag/v2.6.1)（Release ID `431303172`）于北京时间 `2026-11-02 18:51:59` 公开并设为 Latest，`draft=false` / `prerelease=false`；公开 Latest API 返回 `v2.6.1`。
- 官方资产核验：四项文件已完整回下载，大小与本机 SHA256 均匹配 GitHub API digest；SHA256 清单三项全部一致，安装器本机 SHA-512 与 `latest.yml` 的 sha512/size/path 一致。公开 `releases/latest/download/latest.yml` 返回 `2.6.1`，与已校验文件逐字节一致。此次未运行官方安装器覆盖本机安装。
  - `Mineradio-oirge-2.6.1-Setup.exe`：122608805 B，SHA256 `3df80d7a9515e68c36fe58339f1c498c19d67908cf51f9935e1d07a9fed85294`。
  - `Mineradio-oirge-2.6.1-Setup.exe.blockmap`：129735 B，SHA256 `e59b67f415cee3788c30e3c2fbb9067b8e63948a07cba49f4263b2ca58aa1f2d`。
  - `latest.yml`：359 B，SHA256 `9b825ecb3436a95b742fdc52b373428da372efe63e089a0695f11aa2ae4b3095`。
  - `Mineradio-oirge-2.6.1-SHA256SUMS.txt`：282 B，SHA256 `b8d83a2678fa15d3dbced3cede7558fb2ef7ed3f9b04241634f891826ea23ed6`。
  - 安装器 SHA-512：`tlc3Jupsmn2Z9TeINwZvJsgEJhb2f1jcDjvWP0ugcz6XYPc5rLwLH/stJhdmjFeBT6ok7r67xRBOnY0xGm+fiw==`。

# v2.6.0 上游视觉功能同步

- 授权：用户要求补齐列出的全部功能，并在全部改好后发布新版。基线为 `4c78972` / `v2.5.5`。
- 内容：17 种 Folia 歌词效果（花火、雾笺、町景）；雾笺性能补丁；单／双／三行字幕与 Lattice 和声；自选随机池、切歌随机、不连续重复与手动重抽；歌词和背景实时预览；四种粒子预设；扩展播放器手势；WE 原生画面透明度、位置、缩放。
- 来源：Folia 取材基线仍为 0.7.16，新增功能选择性移植自 0.7.25 稳定提交 `20c3ecd`；详细记录见 `MINERADIO-UPSTREAM.json`。保持 Mineradio 拥有唯一音频、曲库、播放队列和歌单。
- 本地验证：Node 1577 项、1576 通过、0 失败、1 可选基准跳过；Folia 类型检查与 53 项定向单测通过。
- 新功能浏览器验收：8 项全部通过，无未捕获页面错误；含 TTML 分轨、多行字幕、随机池、Lattice 和声、实时预览、刷新持久化、四种粒子和 WE 参数。中英文审计通过；Folia 错误恢复、诊断导出、重试与返回通过。预览需 `flex:none` 防止在设置面板中被压缩。
- Windows 构建：本机 NSIS 安装器构建成功（122650531 B），隔离用户档 `sync-release-260` 启动 `dist/win-unpacked/Mineradio-oirge.exe`，核实版本 2.6.0、两首 WAV/TTML 导入与播放、Folia 进入。桌面 Effects 按钮定位超时，不能把桌面实时预览记为通过；相同功能的浏览器专项验收已通过。本地打包使用已下载 Electron 分发目录；正式资产由 GitHub Actions 构建。
- 完整浏览器回归边界：本机重跑在旧 headless shell 启动阶段停滞，脚本已切换至完整 Chromium；首次 PR Verify `41406106625` 的构建、类型和单测均通过，浏览器阶段把预览示例歌词「烟花在夜空中盛开」误判为未翻译界面文案。后续维护只将预览歌词和歌曲元数据区域排除，周围控件继续审计。用户随后明确「直接发布不用过多测试」，因此停止本机完整重跑，不将后续 Verify 作为发布前置，也不宣称完整浏览器 CI 全绿。
- 提交与构建：功能提交 `11e4c6a`、浏览器运行方式修正 `86f944e` 经 PR #151 以 merge commit `87c8814b91d573f39255717b1a508c2b22ea0227` 合入 main（`2026-11-02T07:31:02Z`）。annotated tag `v2.6.0`（tag object `a26e49d90fcb7d35d73c9907b0bc2c397919cb98`）固定在该合并提交；Windows Build and Release `41406868259` 成功（`2026-11-02T07:31:40Z`–`07:33:47Z`）。
- 正式发布：[v2.6.0](https://github.com/oirge/Mineradio/releases/tag/v2.6.0)（Release ID `431176408`）于北京时间 `2026-11-02 15:35:09` 公开并设为 Latest，`draft=false` / `prerelease=false`；公开 Latest API 已返回 `v2.6.0`。
- 官方资产核验：四项文件完整回下载，大小与 SHA256 均匹配 GitHub API digest；SHA256 清单三项全部一致，安装器 SHA-512 与 `latest.yml` 的 sha512/size/path 均一致；公开 `releases/latest/download/latest.yml` 与已校验清单逐字节一致。下载使用本机代理 `127.0.0.1:7897`。未运行官方安装器覆盖现有安装。
  - `Mineradio-oirge-2.6.0-Setup.exe`：122567493 B，SHA256 `fb3b9f4c542f6e128dc9e1a1ae0e3617743d326b0a7530130c72c6de6f87c5d0`。
  - `Mineradio-oirge-2.6.0-Setup.exe.blockmap`：129681 B，SHA256 `2d8dbcee203e5ec3241d923c91b399d9dda6a5223c80727b2a6ef505ed72b580`。
  - `latest.yml`：359 B，SHA256 `40fd40c735141fbb6897948ff238d5c2e6c78bd40af279ee5f277af920f7146e`。
  - `Mineradio-oirge-2.6.0-SHA256SUMS.txt`：282 B，SHA256 `594178a9f9451ddaf8258e6020dee66e23f8a4700e964b73108ff3e3d7b166e8`。
  - 安装器 SHA-512：`I8GrGGS7eEkUtpAocQfWu3NYF5I2xlu9gGhHkb0hG3lpkC4exd0Xau2R999easb5I0jvxAHMhwEv9KqGEaeW4w==`。
- 验收边界：摄像头识别与 WE helper 参数通过模拟边界验证，不将其描述为摄像头真人识别或 Wallpaper Engine 实例实测。

# 发布流程

## v2.5.5 启动加载画面隐藏 Folia 切换按钮

- **授权与基线**：用户于北京时间 `2026-10-31` 要求在已完成修复后「发布新版」。线上 Latest 为 `v2.5.4`，本轮以远端 `6a6dc36` 为基线，在 `codex/release-v2.5.5` 分支准备本版。
- **内容**：仅在 Folia 启动预加载阶段隐藏 `[data-folia-switch]` 两个真实切换入口（桌面标题栏与全屏浮动按钮），加载画面保留「正在加载 Folia...」文字。宿主脚本完成模式恢复与按钮文字同步后由原有 `finally` 释放预加载状态，按钮随之出现；不改 iframe 就绪时机，因此加载失败时仍可切回 Mineradio 并重试。
- **验证**：完整 Node 回归 `1567` 项、`1566` 通过、`0` 失败、`1` 可选基准跳过；定向启动/宿主/布局/更新入口测试 `58/58`；`npm run check:folia`、四个 JavaScript 语法检查与 `git diff --check` 通过。真实 Chromium 静态服务下验证修前/修后三种布局的启动对照与正常切换；首轮并发 `9` 场景中 `8` 个通过，最后一个全屏超时场景在重入等待 ready 时超过 `30` 秒未完成，不记作 `9/9`；保持真实 `20000ms` 定时器与普通点击单独串行复验通过（约 `19.9` 秒失败→返回→新 iframe 重试成功，无未捕获页面错误）。桌面/全屏为 CSS 类模拟，不等同于原生 Electron 或已安装二进制验收。
- **提交与 CI**：功能提交 `0f76040` 经 PR #149 以 merge commit `65c924585aff4133a166a192e7a9399ae895a75b` 合入 `main`（合并时间 `2026-10-31T05:10:01Z`）。PR Verify `41170912864` 与 `41170918121` 均通过（`5m5s` / `6m13s`）。annotated tag `v2.5.5`（tag object `7f1826420dccd2f13abe1efc0ec5ec795794c14b`）固定在该 merge commit。
- **正式发布**：[v2.5.5](https://github.com/oirge/Mineradio/releases/tag/v2.5.5)（Release ID `429737667`）于北京时间 `2026-10-31 14:34:07` 公开，`draft=false` / `prerelease=false`，并已设为 Latest。Windows Build and Release `41171580289` 成功（`2m18s`），四项资产上传完成。正文仅含加载画面隐藏按钮、恢复后正常显示和失败仍可返回重试三条用户可见变化。
- **官方资产核验**：四项资产完整回下载，大小与 SHA256 均匹配 GitHub API digest，SHA256 清单三项全部一致；官方安装器本机 SHA-512 为 `TAhDeHp6/Y+2gZZxHWlUpnT4SsViwcFUWmUam7xRNmRed1pe9ctuOWeB3Iyu+gc1wzzp6acyrecACG687yCuTA==`，与 `latest.yml` 一致。公开 `releases/latest` 返回 `v2.5.5`，公开 `releases/latest/download/latest.yml` 已回下载并与已校验文件逐字节一致。官方资产下载走本机代理 `127.0.0.1:7897`；直连约 `34 KB/s`。本轮未运行官方 `2.5.5` 安装器。
  - `Mineradio-oirge-2.5.5-Setup.exe`：120737371 B，SHA256 `fb358ebc3d3a73343b9594a84eb58b9741580173fd54a767d20e518d7968aae7`。
  - `Mineradio-oirge-2.5.5-Setup.exe.blockmap`：127865 B，SHA256 `c62691f1e13ca2aedbbed78145314fcd16486ebc83aadce697f8c0727ad79d2c`。
  - `latest.yml`：359 B，SHA256 `59cfd9507c9bf1e779acc3953dfdbdfbf19709b6cc2730bed6093e80f7e27d1a`。
  - `Mineradio-oirge-2.5.5-SHA256SUMS.txt`：282 B，SHA256 `3be7c3ba1a63609df61389fef99491c9b8861d20a37e025b5e2eb780073c293b`。

## v2.5.4 桌面歌词恢复与 GPU 稳定性

- **授权与基线**：用户于北京时间 `2026-10-25` 明确要求「全部修复好后发布新版」。基于远端 `ba5dd1b`（线上 Latest 为 `v2.5.3`）准备本版。
- **内容**：纠正歌词文字完全移出显示器的持久化坐标，解锁拖动时同步纠正真实窗口；意外隐藏、最小化、丢失置顶及持续无响应可有限恢复。桌面歌词绘制保持单个 RAF/空闲定时器，避免切换前后台后重复绘制。GPU 只累计十分钟内的异常故障，所有型号统一在冷却到期后的下次启动试运行兼容硬件，稳定两分钟且硬件合成启用才保存恢复结果。首次冷却 24 小时，失败后每次 7 天，不设终身尝试上限，成功清零连续次数。
- **验证**：完整 Node 回归 `1565` 项、`1564` 通过、`0` 失败、`1` 可选基准跳过；GPU 定向检查 `45/45`、发布定向检查 `14/14` 通过。隔离 Electron 实测歌词屏外恢复、拖动 IPC、意外隐藏/丢失置顶、主动关闭/重开、普通前景窗口覆盖及 renderer 崩溃恢复；从已尝试 8 次的软件档启动，真实 WebGL 使用 NVIDIA RTX 4060，两分钟后保存 `compatible` 并清零次数。双屏几何与拖动通过模拟测试，未进行真实热拔插/休眠验证。
- **本地构建**：最终 `npm run build:win` 成功生成 `Mineradio-oirge-2.5.4-Setup.exe`（120733357 B）。本地重建 Folia 因复用依赖目录产生的路径与 chunk 哈希差异已归档，Folia 源码未改动；正式资产由 GitHub Actions 使用 lockfile 全新安装依赖并重新构建。
- **提交与 CI**：功能提交 `7e70463b01010577ddea899f90c4768125ad05af` 经 PR #147 以 merge commit `fad13dd767cf08375b854595fca5e2e7ee5a810d` 合入 `main`（合并时间 `2026-10-25T13:20:18Z`）。PR Verify `40195697831` 与合并后 Verify `40197149066` 均通过。
- **正式发布**：[v2.5.4](https://github.com/oirge/Mineradio/releases/tag/v2.5.4)（Release ID `423419267`）于北京时间 `2026-10-25 21:52:42` 公开，`draft=false` / `prerelease=false`，并已设为 Latest；公开 `releases/latest` 跳转到 `v2.5.4`。annotated tag `v2.5.4`（tag object `8679e2b7f9ca96e2fb6aeabee94210793e200126`）固定在该 merge commit；Windows Build and Release `40197346731` 成功（2m31s）。
- **官方资产核验**：四项资产完整回下载，大小与 SHA256 均匹配 GitHub API digest，SHA256 清单三项全部一致；官方 EXE 本机 SHA-512 为 `WVy1Xt4kCR9BfWhGNtZhcon5xXfGstgTFfR3xAScic803PeKgA3HhvaOhmKi/Xg2unBRMqk1GheyTFdbczlRVA==`，与 `latest.yml` 一致。公开 `releases/latest/download/latest.yml` 与已校验文件逐字节一致。本轮未运行官方 `2.5.4` 安装器。
  - `Mineradio-oirge-2.5.4-Setup.exe`：120737008 B，SHA256 `a8ca753a4a42583770a88d8e9029c8d3bb95722683147b27a2bcb8c4237b1e45`。
  - `Mineradio-oirge-2.5.4-Setup.exe.blockmap`：127678 B，SHA256 `cdd405c0e1fe2205eb1035402135848ed661911d23c60241cf131ed41eb2800c`。
  - `latest.yml`：359 B，SHA256 `8ac0a975d48cad7fa6b4b3ac7a30c2b2528ff325150e27f4b4c3ee975e306af4`。
  - `Mineradio-oirge-2.5.4-SHA256SUMS.txt`：282 B，SHA256 `3d6ede4a48da69a2ff8a38077a81e24875fb3bf884e088898453718c8943dae8`。
- **详细诊断与本机备份**：见 `docs/DESKTOP_LYRICS_GPU_RECOVERY.md`。旧安装包已备份，备用热修包未安装；本轮只完成正式资产核验，本机运行的是旧版安装包。

## v2.5.3 Folia 音量滚轮

- **版本元数据**：`package.json`、`package-lock.json`（两处）、前端 `APP_VERSION`、前后端更新公告和 Release workflow 默认 tag 统一为 `2.5.3`；Folia 上游版本保持 `0.7.16`，安装身份、数据目录和更新线路不变。
- **内容**：Folia 歌词页底部音量控件支持鼠标滚轮，向上增大、向下减小；步进沿用主界面的 `mineradio-volume-wheel-step-v1` 设置和 1%–50% 夹取规则。监听只覆盖音量图标与滑块，不包含队列按钮；原生 `{ passive: false }` 拦住背景滚动。`2.5.2` 新增的音量百分比继续显示在滑块右侧。
- **验证**：全量 Node 回归 `1517` 项、`1516` 通过、`0` 失败、`1` 项可选基准跳过；Folia 定向测试 `48/48`、Folia 构建与产物检查、三个 JavaScript 语法检查和 `git diff --check` 通过。
- **提交与 CI**：用户于 `2026-10-21` 继续要求发布。PR #144 的 merge commit 为 `8ee2cf3d798dc67f041037ebae3947a097a24054`，两组 PR Verify `39534586932` / `39534631047` 均通过；tag `v2.5.3` 指向该提交。首次 Windows Build and Release `39535429442` 已完成安装包构建与摘要生成，但在上传前因误建两个空草稿被工作流判为重复 Release；删除两个空草稿后重跑同一 run 成功（1m54s）。
- **正式发布**：[v2.5.3](https://github.com/oirge/Mineradio/releases/tag/v2.5.3)（Release ID `419095215`）于北京时间 `2026-10-21 10:59:48` 公开，`draft=false` / `prerelease=false`，并确认为 Latest。正文仅含滚轮调整、步进复用和触发范围三条用户可见变化。
- **官方资产核验**：四项资产均完整回下载，大小与本机 SHA256 匹配 GitHub API digest，SHA256 清单三项全部一致；官方安装器本机 SHA-512 为 `o2hjT4/vawyCElMcDeXKf1gM8MGZaCrwmWEHYZtJ8KOs8UJAgjt+pkidMEKAyzRtcs9elQq83Qat9Y2+NAESog==`，与 `latest.yml` 一致。公开 `releases/latest` 返回 `v2.5.3`，公开 `releases/latest/download/latest.yml` 已回下载并与已校验文件逐字节一致。
  - `Mineradio-oirge-2.5.3-Setup.exe`：120733972 B，SHA256 `eec2bac0e4200540513ec57983c379583d85913600fed8402f2417f521adef7a`。
  - `Mineradio-oirge-2.5.3-Setup.exe.blockmap`：127763 B，SHA256 `b231740103b84b0020bae71ff915c4f31571a83105119305a35107f93a3ae1ba`。
  - `latest.yml`：359 B，SHA256 `544ec13e921cf2c959291658bcc7cccb68e3e8e56a7d053ef0707fd83cbfde76`。
  - `Mineradio-oirge-2.5.3-SHA256SUMS.txt`：282 B，SHA256 `2c5231ece9e52df67ea2b99717aec1ae898fdc7c990b081740c2ddf10f58728a`。
# 发布流程

## v2.5.2 Folia 顶栏升级入口与音量数值

- **版本元数据**：package、lock 两处、前端版本、前后端更新公告和 Release workflow 默认 tag 统一为 `2.5.2`；Folia 上游版本保持 `0.7.16`，安装身份、数据目录与更新线路不变。
- **内容**：Folia 顶栏在「Mineradio」与「导入文件」之间新增升级入口按钮，点击复用现有更新面板；Folia 底部音量条在滑块右侧显示具体百分比数值。更新面板在 Folia 模式下保持可用：模态从 Folia 的隐藏规则中豁免，并在 Folia 激活时提升层级。
- **已有验证**：完整 Node 回归 `1514` 项、`1513` 通过、`0` 失败、`1` 可选基准跳过；`npm run build:folia` 重建并校验通过。Chromium 真机验证：升级按钮位于「Mineradio」与「导入文件」之间（30×30 图标，x=1014/1010 两档），点击后更新面板在 Folia 上层正常显示且可点击（命中测试为面板内按钮，检测更新按钮可触发）；Folia 音量条显示 `100%` → `42%` → `58%` 随滑块实时更新。**修复过程中发现并解决的真实缺陷**：`setOriginalVisualsVisible(false)` 会把 shell 内除标题栏/iframe 外的全部子节点设为 `inert`，更新面板因此在 Folia 下只能看见、点不动；现将 `update-modal` 加入豁免名单，并新增 `tests/folia-host.test.js` 用例钉住。
- **提交与 CI**：用户于 `2026-10-18` 明确要求发布 `2.5.2`。功能分支 `codex/release-v2.5.2` 的提交 `dba7e6e` 经 PR #141 以 merge commit `391823f6c497d1b8dd8f05f35d48edb347747fa3` 合入 main，两组 Verify `39098349448` / `39098452395` 通过。annotated tag `v2.5.2`（tag object `9c699901ead7ffb8165339409054a86dd4a31cd2`）固定在该 merge commit，Windows Build and Release `39098867901` 成功（2m04s）。
- **正式发布**：[v2.5.2](https://github.com/oirge/Mineradio/releases/tag/v2.5.2)（Release ID `416242724`）于北京时间 `2026-10-18 13:12:16` 公开并设为 Latest，`draft=false` / `prerelease=false`。正文仅含本版两条用户可见变化；旧版标签与资产保持原样。
- **官方资产核验**：四项文件完整回下载，大小与本机 SHA256 均匹配 GitHub API digest，SHA256 清单三项全部一致；官方 EXE 本机 SHA-512 为 `BAdj8907nxLI2tagPv0pC+HSkZs7kyAUouyGn77bYlQlEskweCBW7HH5QepQ+2F/NRKSWotX74FgxfCj6zFiUg==`，匹配 `latest.yml`。公开 `releases/latest/download/latest.yml` 与已校验文件逐字节一致。本轮未运行官方 `2.5.2` 安装器。
  - `Mineradio-oirge-2.5.2-Setup.exe`：120733019 B，SHA256 `c148fa1459c414226120fe7c7f8b6f7ff516899fee67e01c7bab58c75b5a3f85`。
  - `Mineradio-oirge-2.5.2-Setup.exe.blockmap`：127949 B，SHA256 `e5f28b029160a67904174195b332cba4f3d6c78b1d1a3fb58a3cabc658be5c3d`。
  - `latest.yml`：359 B，SHA256 `a8470840af2209d6a72affe2942ec575c8c2e1442bf1c66998f15be442c180a3`。
  - `Mineradio-oirge-2.5.2-SHA256SUMS.txt`：282 B，SHA256 `4e6993b55a6b24e85f4e4a41bce5fcb585a05d9d9948a59dd3c2e375ca83328d`。

## v2.5.1 播放器稳定性与英文界面补全

- **版本元数据**：package、lock 两处、前端版本、前后端更新公告和 Release workflow 默认 tag 统一为 `2.5.1`；Folia 上游版本保持 `0.7.16`。
- **内容**：合并功能分支与发布分支。Folia 加载异常可恢复（错误边界、重试、诊断导出）；补齐桌面端与迷你播放器英文，覆盖歌单选择器、歌曲/歌手详情、播放统计、热键与更新检测状态；恢复空曲库首页的 Folia 切换入口；CI 增加 Folia 类型/单测与 Playwright 浏览器回归。
- **已有验证**：合并结果的完整 Node 回归 `1512` 项、`1511` 通过、`0` 失败、`1` 可选基准跳过；Folia 类型检查、定向 Vitest `36/36`、`npm run check:folia` 通过；`verify-browser-ui.py`（主界面双语、Folia 双语、Folia 恢复）全绿。
- **提交与 CI**：用户于 `2026-10-16` 要求合并本机与远端 PR 后发布 `2.5.1`。本机分支 PR #139 以 merge commit `1a450311870547eac7f8cb76488c324e5b3e43d3` 合入 main，两组 Verify `38837614486` / `38837651209` 通过；发布分支 PR #138 以 merge commit `de241d55778766ff89f5d63586167c70d0e7f99c` 合入 main，两组 Verify `38840265290` / `38840269580` 通过。annotated tag `v2.5.1`（tag object `cc8564e819a5d9e3a103bc351f4691bd3f609f72`）固定在 `de241d5`，Windows Build and Release `38840964090` 成功（12m15s）。
- **正式发布**：[v2.5.1](https://github.com/oirge/Mineradio/releases/tag/v2.5.1)（Release ID `414480606`）于北京时间 `2026-10-16 10:48:18` 公开并设为 Latest，`draft=false` / `prerelease=false`。正文仅含本版三条用户可见变化；旧版标签与资产保持原样。
- **官方资产核验**：四项文件完整回下载，大小与本机 SHA256 均匹配 GitHub API digest，SHA256 清单三项全部一致；官方 EXE 本机 SHA-512 为 `ZacwBDt52loxWupCrmYL5/8lrGFmSTpCxw9MLsMLqs7ft4heIxBdv68XaRLSxTKLfZHrSpE+8VG3RU/AYW0Ubw==`，匹配 `latest.yml`。公开 `releases/latest/download/latest.yml` 与已校验文件逐字节一致。本轮未运行官方 `2.5.1` 安装器。
  - `Mineradio-oirge-2.5.1-Setup.exe`：120732243 B，SHA256 `423a698431431fe27af7c9e8cd8528afacbec4b367eb7187d54b0bea490c0c1c`。
  - `Mineradio-oirge-2.5.1-Setup.exe.blockmap`：127571 B，SHA256 `687a7ef98ac86fb4c10b9261d5b666b8e5f594f38504e7c244e6d9a7f613823f`。
  - `latest.yml`：359 B，SHA256 `9743a94ca5c48fa01548a181512959324a06b61087dabbb39b1b9da65012c52f`。
  - `Mineradio-oirge-2.5.1-SHA256SUMS.txt`：282 B，SHA256 `7245392bbf64f8a23d598dc2758e0cdc4ba9a3a3dc797051f95b1dc951c43bc0`。

## v2.5.0 主设置与 Folia 中英文切换

- **版本元数据**：package、lock 两处、前端版本与前后端更新公告、Release workflow 默认 tag 统一为 `2.5.0`。Folia 上游版本保持 `0.7.16`。
- **内容**：主设置和嵌入式 Folia 共用中文 / English 选择并持久化，覆盖六个设置标签页、关联弹窗、三个 Folia 视图、歌词效果及背景设置；调整英文长文本布局，保护歌曲等原始信息、歌词编辑和存档改名草稿。
- **已有验证**：功能提交的完整 Node 回归 `1502` 通过、`0` 失败、`1` 可选基准跳过；Folia 定向 `12/12`、类型检查、构建及产物校验通过。Chromium 覆盖主设置、关联弹窗、三个 Folia 视图、14 种歌词效果和 5 种背景，最终全流程及桌面标题栏检查通过。第一轮曾出现无调用栈的 null `.trim()` 异常，增加诊断后未复现，未推测性修改视觉引擎。
- **本地安装**：同一功能的 `2.4.9` 预览安装包已安装到既有目录，NSIS 退出码 `0`，实际播放器窗口已打开供用户实测；这不是正式 `2.5.0` 二进制验收。
- **提交与 CI**：用户于 `2026-10-15` 明确授权发布。发布提交 `b185d8dc5bcc9160a57f324db59677cdb2742ebf` 的本地完整回归仍为 `1502` 通过、`0` 失败、`1` 可选基准跳过；三条前后端公告与 CHANGELOG 一致，真实公告解析器全部保留。PR #136 的 Verify `38674561530` / `38674567137` 和合并后 Verify `38674836342` 全通过；merge commit 为 `c36cff3ea91637a9323ba7f047846aa76b78205e`。annotated tag `v2.5.0`（tag object `bc77b00315b6bc80998b95b7ad77fec3c1ce65ca`）固定在该 merge commit，Windows Build and Release `38674888053` 成功。
- **正式发布**：[v2.5.0](https://github.com/oirge/Mineradio/releases/tag/v2.5.0)（Release ID `413381092`）于北京时间 `2026-10-15 11:15:54` 公开并设为 Latest，`draft=false` / `prerelease=false`。正文仅含本版三条用户可见变化；旧版标签与资产保持原样。
- **官方资产核验**：四项文件在草稿阶段完整回下载，大小与本机 SHA256 均匹配 GitHub API digest，SHA256 清单三项全部一致；官方 EXE 本机 SHA-512 为 `nkWa9jJmAzAKnhkA5Vhf+g52Juti/ktyKtwCoKNgp8HWzUFcdywMDkTbfbwzm4Rq2/3FTQ1SbMGf0lqzEpzYHw==`，匹配 `latest.yml`。公开后的 `releases/latest` 返回 `v2.5.0`，公开 `releases/latest/download/latest.yml` 与已校验的官方文件逐字节一致。本轮未运行官方 `2.5.0` 安装器，不把此前 `2.4.9` 预览运行记录等同于新发行二进制验收。
  - `Mineradio-oirge-2.5.0-Setup.exe`：120722681 B，SHA256 `e7bae0f83e773097287f6fd189b5c256569e18da872bd52bf937582020fb51ed`。
  - `Mineradio-oirge-2.5.0-Setup.exe.blockmap`：127670 B，SHA256 `2d58aaf96712a4d5fa9551a5d3ff119e1d2388927122e408ea49688ba7982b4e`。
  - `latest.yml`：359 B，SHA256 `a4797ed770adb50f67d49aa41a8925336bc491d0bd5fbdfaef442a481fd49f0c`。
  - `Mineradio-oirge-2.5.0-SHA256SUMS.txt`：282 B，SHA256 `eb2e520c27ceee795c667b0f9840860a635ea478a9e32f71be9e1e9c68211875`。

## v2.4.9 更新安装包自动回收

- **版本元数据**：`package.json`、`package-lock.json`（两处）、前端 `APP_VERSION`、前后端更新说明与 Release workflow 默认 tag 统一为 `2.4.9`；Folia 上游版本保留 `0.7.16`，安装身份、数据目录与更新线路不变。
- **内容**：`server.js` 新增 `pruneUpdateDownloadCache`，在本地服务启动和发起安装包下载前回收 `updates/downloads/`：删除比当前版本旧的安装包、旧版本遗留的 `.download` 续传半包与校验失败挪开的 `.invalid-*` 残留；版本号不低于当前版本的安装包和半包（当前版本本体与待装更新）一律保留，版本号认不出来的文件原样不动，读不到当前版本时一个都不删。此前该目录从不回收，每下一版留一个上百兆安装包。
- **已有验证**：新增 `tests/update-download-cache-prune.test.js` 9 项全通过；全量 `node --test --test-concurrency=1 tests/*.test.js` 为 1469 项、1468 通过、0 失败、1 skipped。`node --check server.js` 与 `git diff --check` 通过。真实启动验证：`MINERADIO_UPDATE_DOWNLOAD_DIR` 指向临时目录并放入 `2.4.3` 半包、`2.4.5` `.invalid` 残留、`2.4.6`/`2.4.7`/`2.4.8`/`2.4.9` 安装包与 `2.5.0` 半包，`node server.js` 启动后日志打出 `installer cache pruned: removed 4 file(s), freed 2.8 MB`，目录仅剩 `2.4.8`、`2.4.9` 与 `2.5.0` 半包。
- **验证边界**：下载链路里的清理调用点为逻辑级接线，未真实触发一次线上更新下载；未改更新线路、校验算法、NSIS 安装器、UI 布局与文案。本机存量 7.04 GB 旧安装包已于发布前按同一策略手动清理（74 个文件减到 1 个），属一次性运维动作，不作为本次代码验证证据。
- **发布状态**：用户于 `2026-10-14` 明确授权发布。正式发布走功能分支、PR、merge commit、annotated tag 和 Windows Build and Release；公开前核验安装器、blockmap、`latest.yml` 与 SHA256 清单，发布后另走文档 PR 补录事实。既有 `v2.4.8` 标签和资产保持原样。

## v2.4.8 歌单切换与启动主题修复

- **版本元数据**：`package.json`、`package-lock.json`（两处）、前端 `APP_VERSION`、前后端更新说明与 Release workflow 默认 tag 统一为 `2.4.8`；Folia 上游版本保留 `0.7.16`，安装身份、数据目录与更新线路不变。
- **内容**：Folia 收藏按钮旁增加同栏歌单切换和向上弹出菜单，复用宿主歌单与唯一音频；菜单包含封面、歌曲数、选中标记与管理入口，适配窄屏并保留原控制栏高度。首次绘制前恢复已保存的配色和声明式主题；空曲库的 Mineradio 导入主页隐藏 Folia 切换入口。
- **已有验证**：Folia 控制栏布局测试 `10/10`、歌单组件测试 `7/7` 通过；Folia 重建、`server.js` 语法和 `git diff --check` 通过。真实浏览器检查 `1388`、`960`、`721`、`390` px 宽度、歌单切换、共享音频、菜单边界和管理入口，未出现页面错误。
- **验证边界**：本轮不改 NSIS 安装器，不将此前安装等待问题宣称为已修复；未改歌词效果、SVG 玻璃或共享音频引擎。此前本机预览包仍为 `2.4.7`，不作为正式 `2.4.8` 资产或摘要。本轮未做本机 Windows 构建，安装器验收以 CI 官方产物和资产核验为准。
- **提交与 CI**：用户于 `2026-10-13` 明确授权发布；PR #132 以 merge commit `6b9806e170b8b41477ca2f8f5c6fa966ffc56fc0` 合入 `main`，PR 两组 Verify `38380291212` / `38380343995` 和合并后 Verify `38390262862` 成功。annotated tag `v2.4.8`（tag object `50d2264ac4942a2c0e130d1e5a5f6b7a4c417a17`）固定在版本提交 `10ee1fcb035fde5435d14839c345b3ea19082f95`，Windows Build and Release `38390312973` 成功并上传四项资产。
- **正式发布（2026-10-13）**：Release `411602037` 于北京时间 `2026-10-13 19:47:01` 公开并设为 Latest，`draft=false` / `prerelease=false`；`releases/latest` 返回 `v2.4.8`。正文仅包含歌单切换、启动主题恢复和空曲库隐藏切换入口三条用户可见变更；`v2.4.7` 标签及发布资产保持原样。
- **官方资产核验**：四项资产在草稿阶段即完整回下载（安装器首次下载中断，改走本机代理重试后完成），大小和本机 SHA256 与 GitHub API digest 一致，SHA256 清单三项全部一致；官方安装器本机 SHA-512 为 `Ftkrf4NWlFT/kVhllC+tTfqjTzSc1Kw7OvlX/5IzL/cl1BQKY0ETq2yqE7hCPoBeDURWawLy+ZJK5+bOU2M0Vg==`，匹配 `latest.yml`。公开后下载的 `releases/latest/download/latest.yml` 版本为 `2.4.8`，与已校验的官方文件逐字节一致。此次验证为官方资产完整性和更新通道验证，未运行官方 NSIS 安装器。
  - `Mineradio-oirge-2.4.8-Setup.exe`：120701603 B，SHA256 `aa83c9ae495f3fe237c8861243b27bbc63c22589255c574b4cdd5a393a2f95f7`。
  - `Mineradio-oirge-2.4.8-Setup.exe.blockmap`：127597 B，SHA256 `0be4f8aafae42e291a3c554737836f7d9ac2bd7308fb5bf1a6bc18e0fe0d2106`。
  - `latest.yml`：359 B，SHA256 `7526ad284e671dbd26d9dd78f4c478b2bf9a14e5e1eb027819d6f5ac0f5774bf`。
  - `Mineradio-oirge-2.4.8-SHA256SUMS.txt`：282 B，SHA256 `35e657aa50cc4dc6e4c1af9db09bc04b7dcc1853e4bf0da8d7eca9adba1acdf5`。

## v2.4.7 修复首次打开的过渡界面

- **版本元数据**：`package.json`、`package-lock.json`（两处）、前端 `APP_VERSION`、前后端更新说明与 Release workflow 默认 tag 统一为 `2.4.7`。
- **内容**：首帧直接显示现有本地导入主页并隐藏登录入口；读取已有界面偏好，恢复 Folia 时先显示其容器，宿主接管后清除预载态。不改曲库恢复 single-flight、700/420 ms 时序或音频所有权。
- **已完成验证**：8 种首帧加载场景、真实文件导入与播放、Folia 往返切换通过；加强后的启动与 Folia 定向测试 `30/30`。`2.4.7` 全量 Node 回归 `1457` 项通过、1 项可选性能基准跳过、0 失败；Folia 重建、类型检查、内嵌歌词 `8/8`、版本/编码/公告解析 `14/14`、JavaScript 语法与空白检查通过。本地 `2.4.6` 修复预览已覆盖原安装路径并完成 Electron 渲染截图检查，源码、曲库与设置未被重装清理。
- **Windows 本地构建**：NSIS 构建成功，安装器 `120696291` B，SHA256 `ce934415974c4c90e5510f4593e2588815f258ca87984fb8e083427b45eeac22`；本地 `latest.yml` 的版本、大小及 SHA-512 与安装器实测一致。ASAR 四个修复文件、main/preload/server 与源码一致，38 个 unpacked 文件完整，Windows x64 原生模块存在；安装器 7-Zip 校验成功。本地 `2.4.7` 隔离运行被执行工具策略阻止，未执行，不将此前 `2.4.6` 修复预览的画面检查等同于新发行二进制运行验证。
- **提交与 CI**：用户于 `2026-10-13` 明确授权发布；PR #130 以 merge commit `1961b97250a0f0e7ead04a719ce5de7c0ed01b65` 合入 `main`，两组 PR Verify `38346526752` / `38346566990` 和合并后 Verify `38346799917` 成功。annotated tag `v2.4.7`（tag object `a46a60baa49069bfa845b957d499311fb329dac8`）固定在版本提交 `17c8b504bc974b28f85883c504411713ab702cd2`，Windows Build and Release `38347034504` 成功并上传四项资产。
- **正式发布（2026-10-13）**：Release `411277915` 于北京时间 `2026-10-13 12:41:44` 公开并设为 Latest，`draft=false` / `prerelease=false`；`releases/latest` 返回 `v2.4.7`。正文仅包含首次打开主页和 Folia 恢复两条用户可见修复；`v2.4.6` 标签及发布资产保持原样。
- **官方资产核验**：四项均已完整回下载，大小和本机 SHA256 与 GitHub API digest 一致，SHA256 清单三项全部一致；官方安装器本机 SHA-512 为 `es9011bKTFUUDjk3GuU0z83A6WSjGnvtL9fa38sgiFAFZxl3uSjuqwgi2VQi6ihgSwnVxnxYNLEscV4qcAhQGA==`，匹配 `latest.yml`。公开 `releases/latest/download/latest.yml` 已下载，版本为 `2.4.7`，与已校验的官方文件逐字节一致。此次验证为官方资产完整性和更新通道验证，未运行官方 NSIS 安装器。
  - `Mineradio-oirge-2.4.7-Setup.exe`：120696374 B，SHA256 `86e9e0141f5131ec049618b166197e0580d1e4690843233e202ec007e2a8818f`。
  - `Mineradio-oirge-2.4.7-Setup.exe.blockmap`：127780 B，SHA256 `19a18b86d9c7a75ee59c4104473061264c42381476d86f5e21a92c7785e28c1b`。
  - `latest.yml`：359 B，SHA256 `8551dd7635cab64208a91696973bf4f043c728c3792f7be5c49aa96d904fd325`。
  - `Mineradio-oirge-2.4.7-SHA256SUMS.txt`：282 B，SHA256 `c0c04b9d2ec22f7e2ad3a2d8c42b93b568c9521711cdc4c77acc5aa668d9f7c2`。

## v2.4.6 移除启动动画与修复 Folia 按钮布局

- **版本元数据**：`package.json`、`package-lock.json`（两处）、前端 `APP_VERSION`、前后端更新说明与 Release workflow 默认 tag 统一为 `2.4.6`。
- **内容**：移除启动页 DOM、动画、音效、Canvas/WebGL 绘制与相关生命周期；启动时直接进入 Home，并保留原有启动恢复和 reduced-motion 登录引导。调整 Folia 切换按钮在普通窗口、全屏和窄屏下的位置，避开右上角控件与搜索区。
- **发布前验证**：PR #128 所在的 release commit Verify `38278277887` 成功：全量测试 `1452` 项通过、1 项可选基准跳过；嵌入 Folia 测试 `5/5` 通过。本地启动与按钮布局定向测试 `24/24`、更新说明解析测试 `22/22`、Folia 产物检查、`server.js` / `public/app.js` / `public/shelf-classic.js` 语法检查和 `git diff --check` 通过。
- **GitHub 发布结果（2026-10-13）**：tag `v2.4.6`（annotated tag object `53be2d76ad3e165f141f8f03d7f084ade10b424e`）指向版本提交 `6c12a73612f2530fe7f50bc6db1eb92b60f7b47d`。Windows Build and Release run `38332180306` 成功。Release `411144413` 于北京时间 `2026-10-13 10:23:39` 正式发布，设为 Latest；`releases/latest` 已确认返回 `v2.4.6`。正文仅含启动直入主页和 Folia 按钮布局两项用户可见改动。
- **线上资产核验**：官方 Release 含安装器、blockmap、`latest.yml` 和 SHA256 清单四项。下载到本地的后 3 项均按文件大小和 GitHub API SHA256 digest 复核；checksum 清单登记值也与安装器、blockmap、`latest.yml` 的线上 digest 一致。官方安装器为 `120696001` 字节，GitHub API digest / 清单 SHA256 为 `e29bc436d3b5284e86635862233f638cee12ae5a2cc03fc4f05d3dd4e8f07ff3`；`latest.yml` 声明版本、文件名、大小相符，SHA-512 为 `q5PEltL/ZW/aHy7pVJxckX3ZXWFdH2HV8THdv2rg7r1VZzGzwne8924nGY+vpEgziFGYcGAbFNcKrNKNh5tSIQ==`。本机代理未能完整回下载 120 MB 安装器，因此未把该 SHA-512 写成本机重算结果。
  - `Mineradio-oirge-2.4.6-Setup.exe`：120696001 B，GitHub API SHA256 `e29bc436d3b5284e86635862233f638cee12ae5a2cc03fc4f05d3dd4e8f07ff3`。
  - `Mineradio-oirge-2.4.6-Setup.exe.blockmap`：127566 B，SHA256 `44b4f42b4a760bdf5a6a47894e2d64692969e52d0564195633af28e79528ba7a`。
  - `latest.yml`：359 B，SHA256 `3330c9aa7d9e57359849e074076aa786d6f30cd167002c8b6a6a00c6a83a2233`。
  - `Mineradio-oirge-2.4.6-SHA256SUMS.txt`：282 B，SHA256 `4c267a059b485f93ff6e79d2692e828579699ecaa46c1d05b99ff1e6cfd18cd2`。

## v2.4.3 Folia 海报墙切歌刷新优化

- **版本元数据**：`package.json`、`package-lock.json`（两处）、前端 `APP_VERSION`、前后端更新说明与 Release workflow 默认 tag 统一为 `2.4.3`；两条公告与 `CHANGELOG.md` 顶部保持一致。
- **内容**：`wallViewData.ts` 在海报墙切歌时复用未受影响的卡片，仅重算播放分区或歌曲信息变化的卡片；封面变化继续同步，曲库顺序改变时保留重建路径。
- **发布前验证**：根目录 Node `1438` 项通过、`1` 项可选基准跳过；Folia 定向 `27/27`、类型检查、产物检查、JavaScript 语法与空白检查通过。Windows 安装器构建成功，`latest.yml` 的版本、大小和 SHA-512 与安装器一致。
- **性能与界面验证**：50,000 首相邻切歌的 200 次合成基准，中位耗时 `6.629 → 0.898 ms`、P95 `13.330 → 1.389 ms`，替换的海报数据对象从 `50,000` 个降至 `2` 个；3,388 组增量与完整重建结果一致。真实 Chromium 四项墙面验收通过，覆盖前后连续切歌、当前曲高亮、播放/暂停、跳播、收藏和墙面设置恢复，页面及控制台零错误。基准衡量数据处理，不代表 DOM 重建数量或真实曲库 FPS；仍保留线性扫描。
- **本地最终安装器**：`120700971` 字节，SHA256 `20a6cc4be3c7f41856e680a1fb1c448e776a26f9b839c963a90c3257ae3bff26`。独立安装锁定依赖后重新打包，已确认 ASAR 包含 `node-gyp-build 4.8.4`、`uiohook-napi 1.5.5`，Windows x64 原生模块存在且非空；清单 SHA-512 匹配。官方构建资产须单独校验。
- **发布状态**：尚未发布。计划生成 `Mineradio-oirge-2.4.3-Setup.exe`、对应 `.blockmap`、`latest.yml` 和 `Mineradio-oirge-2.4.3-SHA256SUMS.txt`；正式 Release、tag/commit 与线上资产校验结果在发布完成后补录。

## v2.4.2 Folia 大曲库搜索与播放刷新优化

- **版本元数据**：`package.json`、`package-lock.json`（两处）、前端 `APP_VERSION`、前后端更新说明与 Release workflow 默认 tag 统一为 `2.4.2`。
- **内容**：Folia 曲库分页按数组身份保存最多 8 个查询的成员位置，完整或部分元数据变化时更新搜索和同曲副本，不触发整墙重拉；播放状态复用未改变的当前歌曲投影，音频桥改传频谱 `Uint8Array`；封面补水合并首批后小批排空，墙面局部重算变动卡片，长歌词静音段跳过已结束前缀。
- **发布前验证**：重新构建 Folia 和 Windows 安装器后，根目录 Node 回归 `1438` 项通过，另有 1 项可选基准跳过；Folia 定向单测 `24/24`、类型检查、产物检查、JavaScript 语法及 `git diff --check` 均通过。轻量标签的旧界面合批路径先红测复现逐首刷新，再验证批量通知、Folia 搜索和当前曲目即时更新。
- **浏览器验证与边界**：Edge 中注入 50,000 首合成曲目，两面墙正常渲染；单封面更新约 186 ms 可见且不重载曲库，400 条更新按 `180/180/40` 三批排空，无控制台错误。未将合成数据和空音频冒烟等同于真实文件库、封面解码或安装版 Electron 压测。
- **Windows 本地构建**：安装器 `120700361` 字节，SHA256 `26a2eb6b1a37c16c73c5ddfd37eb9261dcf2e7a8a7356d74a78389ace2c04738`；本地 `latest.yml` 的版本、大小和 SHA-512 与该安装器一致。GitHub CI 产物以线上构建和回下载校验为准。
- **正式发布**：[PR #125](https://github.com/oirge/Mineradio/pull/125) 已合并，tag `v2.4.2` 指向 `492cc434577be0a6713862767dcbd7f1e4b19808`；Windows Build and Release `38104911581` 成功。[v2.4.2](https://github.com/oirge/Mineradio/releases/tag/v2.4.2)（Release ID `409344608`）于北京时间 `2026-10-11 10:25:46` 正式发布并设为 Latest，非草稿、非预发布。
- **线上资产验证**：安装器、`.blockmap`、`latest.yml`、SHA256SUMS 四项资产均已完整回下载，SHA256 与 GitHub digest 及清单一致；官方 EXE 的 SHA-512 与 `latest.yml` 一致，公开 `releases/latest/download/latest.yml` 也已复核为 `2.4.2`。官方安装器为 `120700318` 字节，SHA256 `7bb930b0142c1e83edfea20ea08137730a436c20d144da8ab60e69ed2dbed100`；与上方本地构建分别记录。

## v2.4.1 Folia 性能优化与卡顿减少

- **版本元数据**：`package.json`、`package-lock.json`（两处）、前端 `APP_VERSION`、前后端更新说明与 Release workflow 默认 tag 统一为 `2.4.1`。
- **内容**：Folia 大曲库分页建立可复用的匹配索引，歌单成员列表按曲库/队列修订号缓存；Folia 活跃时暂停隐藏的 Mineradio 队列渲染，切回原界面后再合并补刷；音频桥接停止传输未使用的时域采样；有序歌词定位复用增量游标，乱序歌词保留原有定位回退。
- **发布前验证**：根目录 Node 回归 `1414` 项通过，另有 1 项可选基准按环境跳过；Folia 类型检查、构建和产物检查通过；浏览器验收 10 个检查点通过，覆盖 14 种歌词效果、5 种背景、界面切换与数据操作；本地 50,000 首曲库分页基准约为全部音乐 328 ms、喜欢列表 170 ms，10 秒音频桥接基准约 23 ms。
- **验证边界**：Folia 上游全量单测仍有环境或既有测试失败（缺失 issue 模板、Windows symlink 权限、既有分层边界、播放队列断言和 stage API bad-port 错误）；本轮相关歌词测试、Folia 类型检查和根目录 CI 均通过。Windows 安装器资产待 Release workflow 完成后核验。
- **发布资产**：工作流应上传 `Mineradio-oirge-2.4.1-Setup.exe`、对应 `.blockmap`、`latest.yml` 和 `Mineradio-oirge-2.4.1-SHA256SUMS.txt`，并将该 Release 正式设为 Latest。

## v2.4.0 Folia 本地播放界面与完整歌词效果

- **版本元数据**：package、lock、前端版本、前后端更新说明和 Release workflow 默认 tag 统一为 `2.4.0`。
- **内容**：Folia 三视图、14 种歌词效果、12 套参数面板和 5 种背景接入 Mineradio 本地数据与唯一音频；收藏保留镜头、更新缓存、切歌统计递归和播放断点保存顺序修复。
- **可重建源码**：`vendor-src/folia` 保留上游源码、许可证、来源记录与锁文件；`scripts/build-folia.js` 只编译本地播放器入口。Verify 和 Release 工作流安装两套锁定依赖并构建 Folia。
- **已有界面验证**：真实浏览器覆盖三视图、全部效果、图片素材、数据操作、共享音频和不同窗口宽度；桌面缓存升级复测、本地覆盖安装及主窗口恢复通过。本次发布检查和线上资产结果在发布完成后追加。

## v2.3.2 GPU 兼容性修复：更新后不再反复重启

- **版本元数据**：`package.json`、`package-lock.json`（两处）、前端 `APP_VERSION`、前后端更新说明与 Release workflow 默认 tag 统一为 `2.3.2`。
- **内容**：`desktop/gpu-guard.js` 的 `resolveGpuMode` 换版本时不再强退回 `default`（硬件），改为保留上一次已稳定降到的档位（compatible/software）、只重置失败计数重新评估。根因：旧逻辑每次更新把 GPU 档位重置回硬件，弱显卡/虚拟显示器/远程桌面等机器硬件 GPU 进程随即崩溃 → `handleGpuProcessGone` 触发 `app.relaunch()` 兜底重启 → 逐级降档，表现为「更新后一直重启」。想重新试硬件用一次性 `MINERADIO_GPU_MODE=default` 覆盖。
- **发布前验证**：全量 Node 回归 `1348/1348` 通过（`gpu-guard.test.js` 版本变更保留档位断言、`gpu-guard-main-wiring.test.js` 注释已同步）；`version-consistency`、`doc-encoding` 门禁通过；`desktop/gpu-guard.js`、`desktop/main.js`、`public/app.js`、`server.js` `node --check` 通过。
- **验证边界（本会话未做）**：该问题经用户机实机日志确认（`desktop-shell-settings.json` 记 `gpuFailureReason: crashed:34`，GPU 兜底 relaunch）；修复为逻辑级验证（纯 Node），桌面端「更新后不再重启」需发布版实机确认；安装器 EXE 未完整回下载重算 SHA-256/SHA-512。
- **GitHub 发布结果（2026-10-09）**：[PR #116](https://github.com/oirge/Mineradio/pull/116) 以 merge commit 合入 `main`，tag `v2.3.2` 指向 merge commit `abb0fe832d3388608de9f7540efc16438e235170`。[Windows Release workflow `37907038836`](https://github.com/oirge/Mineradio/actions/runs/37907038836) 成功（1m53s）。[Release v2.3.2](https://github.com/oirge/Mineradio/releases/tag/v2.3.2) 已 `draft=false`，`releases/latest` API 核对 Latest 为 `v2.3.2`。
- **线上资产核验**：CI 生成的 `SHA256SUMS.txt` 清单与 GitHub 服务端 digest 对账，EXE/blockmap/latest.yml 三项 SHA256 全部一致；`latest.yml` 已完整回下载并本机重算 SHA256，与 digest 逐字一致；`latest.yml` 版本 `2.3.2`、大小 `115685785` 与 EXE 一致。
  - `Mineradio-oirge-2.3.2-Setup.exe`：115685785 B，SHA256 `2bd28185868ff21cc4d94fcdaf327c662a489a5e50bf997ae85853f7f1865ff2`，SHA512（`latest.yml` 声明，未本机重算）`b1x47TutrKatXXJSzxpYtvzrySG5aJuGJL2VHQtaELHT/UGMQ59zDmJAol7fkIE+lZMyJpw4RDLnC7tGo0fj4g==`。
  - `Mineradio-oirge-2.3.2-Setup.exe.blockmap`：121876 B，SHA256 `961911b10342a3acb226146e9332f475aae1dcff0959a87ba29b0aaa7f3ba246`。
  - `latest.yml`：359 B，SHA256 `e0754c37c5c279ac26331581b8145deee6b6aee16760dc32da214e80a92bb506`。
  - `Mineradio-oirge-2.3.2-SHA256SUMS.txt`：282 B，SHA256 `d73380add3d63ba9114f9c151850053d858e9f1c92184fd2e3c4c682565d68f0`。

## v2.3.1 迷你播放器崩溃恢复、3D 歌单架交互修复

- **版本元数据**：`package.json`、`package-lock.json`（两处）、前端 `APP_VERSION`、前后端更新说明与 Release workflow 默认 tag 统一为 `2.3.1`。
- **内容**：迷你播放器崩溃/加载失败按 200·n²ms 退避、达上限 3 次回退主窗口（`desktop/main.js`）；Home 覆盖层开启时 3D 歌单架 `canInteract` 返回 false，杜绝镜头跟随/卡片悬停/滚轮/点击穿透（`public/shelf-classic.js`）；歌单架悬停呼吸/浮动改为缓动淡出使「悬停→点击可用」更连续；构建链依赖安全清理（PR #113，npm audit 15→8）已先并入 main。
- **发布前验证**：全量 Node 回归 `1348/1348` 通过（新增崩溃退避 4 例、歌单架 Home 门槛 2 例、呼吸缓动 2 例）；`version-consistency`、`doc-encoding` 门禁通过；`public/app.js`、`server.js`、`public/shelf-classic.js`、`desktop/main.js` `node --check` 通过。
- **验证边界（本会话未做）**：迷你播放器崩溃退避与歌单架 Home 门槛为逻辑/源码级验证（纯 Node 假定时器，未跑真实 Electron 崩溃）；3D 歌单架悬停「顺滑度」为视觉手感，需在桌面版实机确认；安装器 EXE 未完整回下载重算 SHA-256/SHA-512。
- **GitHub 发布结果（2026-10-09）**：[PR #114](https://github.com/oirge/Mineradio/pull/114) 以 merge commit 合入 `main`，tag `v2.3.1` 指向 merge commit `0381f753312bfe193b74a3b822afe1cd68b4dfac`。[Windows Release workflow `37897875130`](https://github.com/oirge/Mineradio/actions/runs/37897875130) 成功（1m45s）。[Release v2.3.1](https://github.com/oirge/Mineradio/releases/tag/v2.3.1) 已 `draft=false`，`releases/latest` API 核对 Latest 为 `v2.3.1`。
- **线上资产核验**：CI 生成的 `SHA256SUMS.txt` 清单与 GitHub 服务端 digest 对账，EXE/blockmap/latest.yml 三项 SHA256 全部一致；`latest.yml` 已完整回下载并本机重算 SHA256，与 digest 逐字一致；`latest.yml` 版本 `2.3.1`、大小 `115685973` 与 EXE 一致。
  - `Mineradio-oirge-2.3.1-Setup.exe`：115685973 B，SHA256 `c827498a1560fa511feb492a76e307bc75555da8adc06f7c9178ff75272f3574`，SHA512（`latest.yml` 声明，未本机重算）`6GPJQOl9EQyFXW7XHBhZz2X5V6aPuVzYEoXz2vJbwwVvJ9JP2FM5J0mcdJ9cOMS0AlwosWWKqswpK7vApW/FRQ==`。
  - `Mineradio-oirge-2.3.1-Setup.exe.blockmap`：121806 B，SHA256 `ebfe03c400808a049b085c0661e7940eae4e3c51db9990a7a26432339f7b05ba`。
  - `latest.yml`：359 B，SHA256 `248b0f2aafd332406e018530f6ba37bc4ee7ac6b4ba9744ac102627b24ee284d`。
  - `Mineradio-oirge-2.3.1-SHA256SUMS.txt`：282 B，SHA256 `3d918504827bce6670538c840ab2a75995778760ce3084ef138ac04613c4cbab`。

## v2.3.0 本地歌译文稳健性修复、Electron 内核安全升级

- **版本元数据**：`package.json`、`package-lock.json`（两处）、前端 `APP_VERSION`、前后端更新说明（`public/app.js` hero/notes、`server.js` UPDATE_FALLBACK_NOTES）与 Release workflow 默认 tag 统一为 `2.3.0`。
- **内容**：本地歌译文全局缓存（1200 条上限）淘汰后，调度器改为先复用内存中按歌译文并回灌缓存，长会话重播老歌不再重复翻译；按歌译文落盘失败后自动重新排队补存（上限 5 次），写入成功清空该曲重试预算。Electron 内核 43.4.0 → 43.7.9（同系列安全补丁），package-lock 同步解析。
- **发布前验证**：全量 Node 回归 `1340/1340` 通过（新增「全局缓存淘汰后复用按歌 map」「落盘失败重排补存」两项断言）；`version-consistency`、`doc-encoding` 门禁通过；`public/app.js`、`server.js` `node --check` 通过。
- **验证边界（本会话未做）**：Electron 升级的桌面端窗口/歌词/音频/GPU 行为未做 GUI 自测（Node 层不覆盖 GUI），建议发布版实机冒烟；安装器 EXE 未在本会话完整回下载重算 SHA-256/SHA-512。
- **GitHub 发布结果（2026-10-09）**：[PR #111](https://github.com/oirge/Mineradio/pull/111) 以 merge commit 合入 `main`，tag `v2.3.0` 指向 merge commit `17e4faea2498ff64579d85e9af6a8f579c984018`。[Windows Release workflow `37879192105`](https://github.com/oirge/Mineradio/actions/runs/37879192105) 成功（1m40s）。[Release v2.3.0](https://github.com/oirge/Mineradio/releases/tag/v2.3.0) 已 `draft=false`，`releases/latest` API 核对 Latest 为 `v2.3.0`；`latest.yml` releaseDate `2026-10-09T03:26:44Z`（北京时间 `2026-10-09 11:26:44`）。
- **线上资产核验**：CI 生成的 `SHA256SUMS.txt` 清单与 GitHub 服务端 digest 对账，EXE/blockmap/latest.yml 三项 SHA256 全部一致；`latest.yml`、`SHA256SUMS.txt` 两项小资产已完整回下载并本机重算 SHA256，与 GitHub digest 逐字一致。
  - `Mineradio-oirge-2.3.0-Setup.exe`：106858209 B，SHA256 `a7d6c118586deb8ba91f13b9cc05f378477b86c819abec73377a3d5bc8c6d5b2`，SHA512（`latest.yml` 声明，未本机重算）`fgPN9sOkMfVEqJxUq3GnEETpTffbRSnEFPOEZknWenEQUZy2XOlxdFkqjc+UyV//8OUrSdjBAr+y45FO0sVDsw==`。
  - `Mineradio-oirge-2.3.0-Setup.exe.blockmap`：112491 B，SHA256 `04fb9a93aba1fd7baf40f692c2bcc629558aa2390007172000b8add664e57c88`。
  - `latest.yml`：359 B，SHA256 `2352e740f59f60beea74e591ba0745e259665d611cc4c57a8d7e913fd1cfcc4f`，版本 `2.3.0`、大小 `106858209` 与 EXE 一致。
  - `Mineradio-oirge-2.3.0-SHA256SUMS.txt`：282 B，SHA256 `8a37d9193ddfad5d28961757beded6347609593465330ab257a21b09cca3bdda`。

## v2.2.9 歌词翻译进度残留修复

- **版本元数据**：`package.json`、`package-lock.json`、前端 `APP_VERSION`、前后端更新说明与 Release workflow 默认 tag 统一为 `2.2.9`。
- **内容**：取消翻译任务时同步隐藏进度角标；空歌词或无待译行时清理旧忙碌提示，同时保留完成 2 秒、失败 10 秒的自动隐藏窗口。已有译文和本地翻译缓存继续复用。
- **修复验证**：新增 13 个真实客户端状态行为回归，旧版 11 失败、2 通过，修复后全部通过；6 份相关测试共 `66/66`。独立隐藏 Electron 对照覆盖切到自带译文、缓存命中、空歌词及直接取消，修复前后 8 项均符合预期。安装版已验证 46/46 行有译文、无活动翻译任务、角标隐藏、音乐正常播放。
- **发布前验证**：全量 Node 回归 `1338/1338`、JavaScript 语法和 `git diff --check` 通过；实际 Release 三条更新说明经解析器验证全部保留。本地打包 EXE 使用独立数据目录与隐藏窗口，主进程和 renderer 均为 `2.2.9`，上述四种清理场景全部通过，无加载失败或 renderer 崩溃事件。
- **Windows 本地构建**：`npm run build:win -- --publish never` 成功；生成安装器（102395592 B）、blockmap 和 `latest.yml`。安装器 SHA256 为 `b21dee226e50d6ca9f68db7caa1b1832d4a8600ccc02435207885baf2884a7ac`；`latest.yml` 中的版本、大小和 SHA-512 已与本地安装器实测一致。
- **GitHub 发布结果（2026-10-08）**：[PR #109](https://github.com/oirge/Mineradio/pull/109) 已合并，tag `v2.2.9` 指向 merge commit `06fb9f8b6aa84bb3ed09478edaed722a35553b64`。两组 PR Verify、合并后 Verify `37724152998` 及 [Windows Release workflow `37724237798`](https://github.com/oirge/Mineradio/actions/runs/37724237798) 全部成功。[Release `406391506`](https://github.com/oirge/Mineradio/releases/tag/v2.2.9) 于北京时间 `2026-10-08 11:53:26` 正式公开，`draft=false` / `prerelease=false`，已核对 Latest 为 `v2.2.9`。
- **线上资产核验**：安装器、blockmap、`latest.yml` 和 SHA256 清单四项均已完整回下载，文件大小和 SHA256 与 GitHub 服务端 digest 及清单一致；安装器 SHA-512 与 `latest.yml` 声明一致。首次 `gh release download` 下载安装器停滞，随后通过 GitHub 资产 API 获取临时下载地址并使用本机代理完整下载校验。
  - `Mineradio-oirge-2.2.9-Setup.exe`：102395596 B，SHA256 `749ba9361adf7de7459a935db2d78d5771df3d89827e773bfb0b022f237b2fcd`。
  - `Mineradio-oirge-2.2.9-Setup.exe.blockmap`：106664 B，SHA256 `54f583a96c1f7c637317786a0ddc511a3be5516e80be1ada6d81aa67734a1aac`。
  - `latest.yml`：359 B，SHA256 `9ca9bede4f7599eb22817b363b605077af6aa3ef2a2b48459b2704c0b56d7a85`。
  - `Mineradio-oirge-2.2.9-SHA256SUMS.txt`：282 B，SHA256 `c703e3e7e2155cc05e98ab940a1862512ea7a110535f6b6b1a12043e849ba106`。
- **自动更新入口**：公开 `releases/latest/download/latest.yml` 返回 HTTP 200、版本 `2.2.9`，下载内容与已校验的 Release 资产逐字节一致。

## v2.2.8 更新弹窗短窗口适配完善

- **版本元数据**：`package.json`、`package-lock.json`、前端 `APP_VERSION`、前后端更新说明和 Release workflow 默认 tag 已统一为 `2.2.8`；应用 ID、安装身份、用户数据目录与自动更新线路保持不变。
- **内容**：弹窗高度按视口可用空间计算；短窗口缩小留白；长更新说明仍在内容区滚动，版本标签和操作按钮保持可见；长版本号使用紧凑琥珀色标签并自动省略。
- **验证**：全量 Node 回归 `1325/1325`；4 档缩放的真实 Electron/Chromium 布局检查 `128/128`，包含应用可用最小内容尺寸 `480×270`；文档编码检查 `5/5`、元数据/更新说明测试 `18/18`、JavaScript 语法和 `git diff --check` 均通过。
- **Windows 本地构建**：`npm run build:win -- --publish never` 成功，生成 `Mineradio-oirge-2.2.8-Setup.exe`（102393340 B）、blockmap（106472 B）和 `latest.yml`（359 B）。`latest.yml` 的 `2.2.8`、安装包大小及 SHA-512 已与本地安装包实测一致；本地安装包 SHA256 为 `1701bf1b169e27950ae270faf63a934ec8e61e8c8d434145582c342ce7523e27`。
- **GitHub 发布结果（2026-10-07）**：[PR #107](https://github.com/oirge/Mineradio/pull/107) 已合并，tag `v2.2.8` 指向 merge commit `c711c84453b24f5e972fb450daecd7672e47e768`；两组 PR Verify、合并后 Verify `37600666433`、Windows Release workflow `37600847689` 均成功。Release `405596536` 于北京时间 `2026-10-07 17:39:16` 正式发布，`draft=false` / `prerelease=false`，并确认为 Latest。
- **线上资产核验**：GitHub Release 含 Setup.exe（102393252 B，服务端 SHA256 `bd2cb8f9f48bdabe44b83e2bbd9d7bfcd7e969d6c93c9c7390e8c1bd2dc1d3cb`）、blockmap（106488 B，SHA256 `c8997d50965065fad885ace301b448d61d19e35b3da3eefb9cf3fd568465467d`）、`latest.yml`（359 B，SHA256 `325c50b1ebde7fd5c0e159ed6f7ce630cb34136d91191dba37a30a6674e1093e`）及 SHA256SUMS（282 B，SHA256 `c906a9dd9e07b6084a4efee0b8ca8896699738da75fe637189168259e2cb3971`）。blockmap、`latest.yml` 和 SHA256SUMS 均已完整回下载，本地 SHA256 与 GitHub digest 一致，前两项也与 SHA256SUMS 相符；公开 `releases/latest` 为 `v2.2.8`，`latest/download/latest.yml` HTTP 200、版本及安装包大小正确。约 102 MB 官方安装包下载在当前代理环境中停滞，未能完整回下载，因此其 SHA256/SHA512 只核对了 GitHub 服务端 digest 与 `latest.yml` 声明，没有本地重算。

## v2.2.7 桌面歌词显示与自动恢复修复

- **版本元数据**：package.json、package-lock.json、前端 APP_VERSION 和 Release workflow 默认 tag 升为 2.2.7；前后端更新说明同步。应用 ID、安装身份和用户数据目录不变。
- **内容**：桌面歌词增加加载完成显示和 2 秒首帧兜底；加载失败/renderer 崩溃最多三次退避恢复并补最新状态；唤醒、解锁、显示器变化恢复显示/置顶并纠正不可达位置；主窗口收进托盘不连带隐藏歌词。
- **验证基线**：修复阶段全量 Node 1325/1325；真 Electron 屏蔽 ready-to-show、强制歌词 renderer 崩溃均恢复。安装版实测隐藏主窗口、歌词关闭重开、崩溃恢复成功且音乐连续播放。真实休眠/显示器热插拔未主动触发，不把模拟验证当硬件实测。
- **2.2.7 发布前复验**：全量 Node 1325/1325、文档编码 5/5、JS 语法和空白检查通过。真正的打包 EXE 使用独立数据目录进行冒烟，主进程与 renderer 版本均为 2.2.7，主窗口隐藏、歌词崩溃恢复、关闭重开全部通过，截图非透明像素 118930；未干扰用户正在使用的 2.2.6 热修实例。
- **GitHub 发布结果（2026-10-07）**：[PR #105](https://github.com/oirge/Mineradio/pull/105) 已合并；tag `v2.2.7` 指向 merge commit `5fe9321208772270fce64d62b8461c613500ff15`。PR Verify 两组通过，合并后 Verify `37588639141` 通过；[Build and Release `37588692774`](https://github.com/oirge/Mineradio/actions/runs/37588692774) 成功。Release `405504333` 于北京时间 `2026-10-07 15:47:30` 正式发布并设为 Latest（`draft=false` / `prerelease=false`）；公开 `releases/latest` 与 `latest.yml` 均为 `v2.2.7`。
- **线上资产核对**：安装器、blockmap、`latest.yml` 和 SHA256 清单四项均从 GitHub 回下载；文件大小和 SHA256 与 GitHub 服务端 digest 及 `SHA256SUMS.txt` 一致。安装器 SHA-512 与公开 `latest.yml` 声明一致。
  - `Mineradio-oirge-2.2.7-Setup.exe`：102394759 B，SHA256 `6defff3a5de582e95edab43e09e168bf23771dcc5c27b9ffe1b24de68fca2410`。
  - `Mineradio-oirge-2.2.7-Setup.exe.blockmap`：106483 B，SHA256 `6bdda91f18a262dd1a66332b289c1801c635886f1c4d722adad60c0b08056e92`。
  - `latest.yml`：359 B，SHA256 `51296e217d0234d8a9ffdbdcc1f6ee6fd648749b33af0234d701b9702cb4b234`。
  - `Mineradio-oirge-2.2.7-SHA256SUMS.txt`：282 B，SHA256 `c96c9ff2c9d93a70e66a2558ca81fd158754582e366c94442e34754aaf6ebb17`。
- **更新通道**：公开 `releases/latest/download/latest.yml` 返回 `2.2.7`，安装包大小 `102394759` B，SHA-512 `GqPfVukUSfoD53vfmydZtptAiAyLVhGim6XX0gFkOhbXJ1Bl4Gb2yR9hwttQFP/Mw+OrRBmNATRE9cxHjE131g==` 已和回下载的安装包实测一致。

## v2.2.6 整机备份、输出设备与更新下载修复

- **版本元数据**：`2.2.6` 已统一到 `package.json`、`package-lock.json`、`public/app.js`、`server.js` 和 Release workflow 默认 tag；应用 ID、安装身份与用户数据目录保持原样。
- **内容**：
  1. 整机备份事务式覆盖恢复播放统计、收藏与本地歌曲译文，避免重复导入累加；补齐倍速、自定义歌词、来源偏好和手选歌词的迁移。
  2. 输出设备切换串行执行并提示实际状态；设备不可用时临时回到系统默认，保留原选择并在重连后自动恢复。
  3. 自动续播有限跳过损坏或不支持的本地歌曲，避免异常曲目循环重试；手动播放、系统拦截和主动中断保留原提示。
  4. 完整安装包支持校验 Range / Content-Range 和前缀摘要后续传；服务器忽略 Range 时截断并从头下载，完成后验证安装包大小和摘要。
- **测试**：全量 Node 回归 `1314/1314` 通过；文档编码检查 `5/5` 通过；JavaScript 语法检查和 `git diff --check` 通过。Playwright 本地浏览器冒烟通过：HTTP 200、版本正确、关键控件存在、无页面异常。官方 Windows 构建与资产上传成功。
- **GitHub 发布结果（2026-10-07）**：[PR #103](https://github.com/oirge/Mineradio/pull/103) 已合并至 `main`（merge commit `17025f0f20ad41065eae0685a20607ab4d0cc30b`）；tag `v2.2.6` 指向该提交。PR Verify 两组检查通过，合并后 Verify `37582592950` 通过；[Build and Release `37582936272`](https://github.com/oirge/Mineradio/actions/runs/37582936272) 成功。[Release `405458964`](https://github.com/oirge/Mineradio/releases/tag/v2.2.6) 已正式发布并设为 Latest（`draft=false` / `prerelease=false`，`published_at` `2026-10-07T06:53:49Z`）；`releases/latest` 返回 `v2.2.6`。
- **线上资产核对**：`SHA256SUMS.txt` 三项资产摘要与 GitHub 服务端 SHA256 逐项一致；回下载的 blockmap、`latest.yml` 和 SHA256 清单实测 SHA256 均与服务端摘要匹配。官方安装包完整回下载因速度缓慢未完成，未在本地重新计算官方 EXE 的 SHA512，不将清单声明视为本地实测。
  - `Mineradio-oirge-2.2.6-Setup.exe`：102393432 B，SHA256 `23720ba7e4151b682a86450c37f8f68ba1363f7ecfa4f4a96087f618883d9e59`。
  - `Mineradio-oirge-2.2.6-Setup.exe.blockmap`：106442 B，SHA256 `b06189db79209c45272e059105730bc1481f3eccd5e4eb7dcd270bd697f72196`。
  - `latest.yml`：359 B，SHA256 `8f51eb41ae031ffc7ac3399aa69c15d514a4011bc97a6f9448e6a26db8478989`。
  - `Mineradio-oirge-2.2.6-SHA256SUMS.txt`：282 B，SHA256 `aec30935ae43479a964a56ad9cf457652a2b08b62ae6d0357884232b0a8351d1`。
- **更新通道**：公开地址 `releases/latest/download/latest.yml` 已验证返回 `2.2.6`，安装包路径与大小 `102393432` B 正确；声明的 SHA512 为 `EpKReX0pHT12OdKIdAxm2PMLPlxUMMI1XOCN05gTTokH+05R2PKqTqjn0jfjeeQsPoKgI/q1NklNNFWUxJgj4g==`。应用内更新通道已指向新版；本轮没有覆盖安装或修改用户数据。

## v2.2.5 更新弹窗小窗口适配

- **版本元数据**：`2.2.5` 于 `package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION` 与更新预览 `notes`、`server.js` 的 `UPDATE_FALLBACK_NOTES`、`.github/workflows/release.yml` description 与默认 tag 统一；安装身份、数据目录和自动更新线路不变。
- **内容**：
  1. 修复非全屏和较小窗口下更新弹窗顶部版本号、底部「立即更新」按钮被裁切的问题。
  2. 更新说明与长错误详情可在弹窗内容区独立滚动，底部操作区保持可见；长版本号和长文本不会造成横向溢出。
- **测试**：新增 `scripts/check-update-modal-layout.js`，用真实 Electron/Chromium 检查六种窗口尺寸、长短更新说明及错误文案；四档系统缩放共 `116/116` 通过。全量 Node 回归 `1293/1293`、文档编码、JavaScript 语法和 `git diff --check` 通过；`npm run build:win -- --publish never` 成功。
- **GitHub 发布结果（2026-10-05）**：PR #101 合并至 `main`（merge commit `44e5ec7`）；tag `v2.2.5` 指向该合并提交。Verify 两组检查通过。Actions 构建 `37317142299` 成功，Release `403744812` 已正式发布并设为 Latest（`draft=false` / `prerelease=false`，`published_at` `2026-10-05T13:34:52Z`）；`releases/latest` 返回 `v2.2.5`，更新说明已替换为本版本修复内容。
- **线上资产核对**：`latest.yml` 版本为 `2.2.5`，安装包大小 `102386750` B，下载后 SHA512 与 `latest.yml` 一致；`SHA256SUMS.txt` 三项资产摘要与 GitHub 服务端摘要逐条相同。
  - `Mineradio-oirge-2.2.5-Setup.exe`：102386750 B，SHA256 `24d868e430aa97c616e88ab2ef37488b2d8184dcac420d2843d5268c2c7b4d12`。
  - `Mineradio-oirge-2.2.5-Setup.exe.blockmap`：106663 B，SHA256 `a07f9cda03ad68ca93fb6b202dbfc903b01bdfc61c6d09487bd1c621a2c3892e`。
  - `latest.yml`：359 B，SHA256 `ea947a0e7957da35a881dd07d4e223f0397da4e5446e4667fb8df250f7d03ca8`。
  - `Mineradio-oirge-2.2.5-SHA256SUMS.txt`：282 B，SHA256 `5926791fe4bde92a93c344bac1953c6a15165bdcd1b9630c606e16957003bb44`。
- **更新通道**：`releases/latest/download/latest.yml` 已验证返回 `2.2.5`，版本、安装包大小与下载后 SHA512 均匹配；应用内更新面板可检测并安装新版，也可关闭应用后运行 `Mineradio-oirge-2.2.5-Setup.exe` 覆盖安装，`%APPDATA%\Mineradio-oirge` 数据目录保留。

## v2.2.4 本地歌译文落盘、单音轨出声不变量、3D 歌单架交互

- **版本元数据**：`2.2.4` 于 `package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION` 与更新预览 `notes`、`server.js` 的 `UPDATE_FALLBACK_NOTES`、`.github/workflows/release.yml` description 与默认 tag 统一；安装身份、数据目录和自动更新线路不变。
- **内容**：
  1. 翻译过的本地歌重开软件后重播不再重新翻译：LLM 译文按歌存进本地 SQLite 曲库（借歌词记录的 `extra` JSON 字段透传，零 DDL / 零迁移），无全局条数上限、不占 localStorage 配额；在线/流媒体歌（无 localKey）仍走原有 localStorage 全局缓存，行为不变。
  2. 修复切歌后偶发的旧歌残响 / 两首重合：起播前（非交叉淡入时）先用极短斜坡把仍在响的非活动音轨压 0 再停，保证同一时刻只有活动音轨出声。
  3. 3D 歌单架交互：自动隐藏侧栏靠边悬停即可淡入唤出（不拽镜头，镜头只在真正命中卡片时跟随）；右键底部「3D 歌单架」按钮弹出歌单架专用控制浮层（借用原 `#fx-stage-fold` 节点，可还原，不复制）；移除旧的「点击打开歌单」就绪提示牌。
- **技术细节**：
  - `public/app.js` 新增按歌译文缓存（`songLyricTranslationState` 一族：`loadSongLyricTranslations` / `recordSongLyricTranslation` / `queueSongLyricTranslationWrite` / `flushSongLyricTranslations` / `writeSongLyricTranslationRecord`），逐行键复用 `lyricLlmTranslateCacheKey`，整段以 `window.desktopWindow.isDesktop` 为门槛；`desktop/local-library-store.js` `writeLyricRecord` 在缺省时从既有 `extra` 捞回 `localLyricTranslations`，避免频繁歌词快照写入整列重建 `extra` 抹掉译文。
  - `public/app.js` 新增 `pauseInactiveAudioDecks()`，`attemptAudioPlay` 在真正 `play()` 前（非 crossfade 时）调用；新增 `openShelfQuickPanel` / `closeShelfQuickPanel` / `toggleShelfQuickPanel`、`shelfSideWantsCameraFollow`，改 `canShowShelfHoverCueAt`、`toggleFxPanel`。
- **测试**：新增 `tests/lyric-translation-song-cache.test.js`、`tests/audio-single-deck-invariant.test.js`、`tests/shelf-hover-ready-tab.test.js` 及 `tests/local-library-sqlite-store.test.js` 的按歌译文往返/快照保留断言；全量 `node --test --test-concurrency=1 tests/*.test.js` 回归 1293/1293 通过。
- **GitHub 发布结果（2026-09-27）**：tag `v2.2.4` → commit `d870501`；Actions 构建 `36309444263` 成功（约 2 分钟），构建、SHA256 清单生成和资产上传全部通过。Release `397585323` 已正式发布并设为 Latest（`draft=false` / `prerelease=false`），`releases/latest` API 返回 `v2.2.4`；更新介绍改为本版本说明。`origin/main` 已从 `1ba7fdd` 快进到 `d870501`。
- **线上资产核对**：`latest.yml` 版本为 `2.2.4`，安装包 SHA512（`nDZ5MvYb3fYj/L3vSTyftX4N/gkJhgMjvYH7hhCCKrkz+6a7qWXiB1mxOc/lPTqlD7dgv0bQPXOu7rWD72kzow==`）与 size（102386207 B）与 `latest.yml` 一致；下载的 `SHA256SUMS.txt` 三条摘要与 GitHub 各资产的服务端 SHA256 摘要逐条一致。GitHub 资产 SHA256 如下：
  - `Mineradio-oirge-2.2.4-Setup.exe`：102386207 B，SHA256 `854351f33efdc66609d8881ec69532061695b2e03229bd3587a6c593f82bd21f`。
  - `Mineradio-oirge-2.2.4-Setup.exe.blockmap`：106717 B，SHA256 `7dc1570001ad512cdd250297fc78430b500aa55c486b4cc075eb4c9ab7f12518`。
  - `latest.yml`：359 B，SHA256 `a0f8ae4bee8cf4e58ceebcccdcabcb6baf6ecfaff99d11cf7a5a35c5ca4f1fc0`。
  - `Mineradio-oirge-2.2.4-SHA256SUMS.txt`：282 B，SHA256 `c1c2a2074fc9e8d1a2d6b9f7007c89367e56e0ef3360df2071c97ca69e95a2ab`。
- **本地安装**：发布时 `D:\Mineradio-oirge` 的已装应用未强制关闭；已在临时目录核对 `latest.yml` 与 `SHA256SUMS.txt` 内容与线上资产摘要一致。应用内更新检测到 `latest.yml` 的 2.2.4 后可在更新面板直接升级，或关闭应用后用 `Mineradio-oirge-2.2.4-Setup.exe` 覆盖安装，`%APPDATA%\Mineradio-oirge` 数据目录保留。

## v2.2.3 本地封面修复：杂图不再顶替内嵌专辑封面

- **版本元数据**：`2.2.3` 于 `package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、`server.js` 的 `UPDATE_FALLBACK_NOTES`、`.github/workflows/release.yml` description 与默认 tag 统一；安装身份、数据目录和自动更新线路不变。
- **内容**：
  1. 修复「本地曲库封面在某些情况下全部变成同一张图」：移除封面匹配的 `byDirFirst` 兜底层——它取文件夹内任意第一张图片作为封面，且封面文件优先级高于内嵌专辑封面，导致目录里的杂图（艺人写真、内页扫描等）顶替每首歌的内嵌封面。
  2. 现在文件夹图片仅在规范命名（cover/folder/front/album/artwork/封面）、与曲目同名或路径匹配时才作为封面；否则回落到各曲目自身的内嵌专辑封面。
- **技术细节**：
  - `public/app.js` `buildLocalCoverMaps` 不再构建 `byDirFirst` 索引，`findLocalCoverFile` 去掉 `byDirFirst` 兜底匹配层；其余 byPath / byBase / byLoose / byDirNamed 匹配不变。
  - 未改动 `ensureLocalCoverForSong` 的封面/内嵌优先级与异步 residency 状态机。
- **测试**：新增 `tests/local-media-format-support.test.js` 回归断言（杂图不匹配、规范命名与逐曲同名封面仍匹配、共存时选规范封面）；全量 `node --test --test-concurrency=1 tests/*.test.js` 回归 1286/1286 通过。
- **GitHub 发布结果（2026-09-27）**：tag `v2.2.3` → commit `3ae1148`；Actions 构建 `36286854887` 成功，构建、SHA256 清单生成和资产上传全部通过。Release `397469489` 已正式发布并设为 Latest（`draft=false` / `prerelease=false`），更新介绍改为本版本说明。`origin/main` 已快进到 `3ae1148`。
- **线上资产核对**：`latest.yml` 版本为 `2.2.3`，安装包 SHA512（`EiB3kqAuoXRDGOK3s1V1oYPMthouWY8LpgXK0JByDAb5Y03McQ3jFfuRvnmN7WYPfahO3u8as5AxNyaeVk5gkg==`）与 `latest.yml` 一致；本地下载安装包并 `sha256sum -c` 逐条核对通过。GitHub 下载资产 SHA256（与 `SHA256SUMS.txt` 逐条一致）如下：
  - `Mineradio-oirge-2.2.3-Setup.exe`：102384205 B，SHA256 `2c47301eceecec25983d63fae34b1bce3fd3edbab5f35566f8e02fce1fd1e94c`。
  - `Mineradio-oirge-2.2.3-Setup.exe.blockmap`：106611 B，SHA256 `9af508c49cc9e81c61f7addadfedde8b40ccb2c58a5038ec33558b02d05c7782`。
  - `latest.yml`：359 B，SHA256 `7c1414f1e41ef867b83bc5bb758a10897d6532144a1d83648c1c85f9d2af50cc`。
  - `Mineradio-oirge-2.2.3-SHA256SUMS.txt`：282 B，SHA256 `3026a8b1b486eb1f5b3df55012ba1da16eec77a41637751941bb6bb3f8bd7908`。
- **本地安装**：发布时 `D:\Mineradio-oirge` 的已装应用未强制关闭；已在临时目录核对 `latest.yml` 与 `SHA256SUMS.txt` 内容与线上资产摘要一致。应用内更新检测到 `latest.yml` 的 2.2.3 后可在更新面板直接升级，或关闭应用后用 `Mineradio-oirge-2.2.3-Setup.exe` 覆盖安装，`%APPDATA%\Mineradio-oirge` 数据目录保留。

## v2.2.2 桌面歌词控制栏自动收起与单击唤出

- **版本元数据**：`2.2.2` 于 `package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、`server.js` 的 `UPDATE_FALLBACK_NOTES`、`.github/workflows/release.yml` description 与默认 tag 统一；安装身份、数据目录和自动更新线路不变。
- **内容**：
  1. 修复「打开软件后桌面歌词控制栏一直显示」：控制栏程序化唤出（启动锁定→解锁跳变、命中热区解锁、单击、滚轮、按钮）且指针未停留在控制栏上时，会在约 2.6 秒后自动收起；悬停或拖动期间不收起，仍交由离开事件隐藏。
  2. 修复「单击桌面歌词不出现控制栏」：解锁状态下左键单击歌词即可立即唤出控制栏，无需再等 1.5 秒悬停。
- **技术细节**：
  - `public/desktop-lyrics.html` 新增 `scheduleHintAutoHide()` / `clearHintAutoHide()`，`setHintVisible(true)` 在非悬停、非拖动时安排自动收起；隐藏分支清理计时器，避免残留 timer 误触发。
  - `pointerdown` 命中歌词热区、未锁定的左键分支先 `setHintVisible(true)` 再进入拖动。
  - 未改动主进程左键/中键轮询与热区判定逻辑。
- **测试**：全量 `node --test --test-concurrency=1 tests/*.test.js` 回归 1273/1273 通过（新增 3 条针对自动收起与单击唤出的断言）。
- **GitHub 发布结果（2026-09-22）**：tag `v2.2.2` → commit `28591fa`；Actions 构建 `35676543218` 成功，构建、SHA256 清单生成和资产上传全部通过。Release `393400167` 已正式发布并设为 Latest（`draft=false` / `prerelease=false`），更新介绍改为本版本三条说明。
- **线上资产核对**：`latest.yml` 版本为 `2.2.2`，安装包 SHA512（`e/uafeJk5WupB+z3Puj99Tr8qXVyDbOr0RaGc3wOv6osjv1dFwdZbEfBcO2iagPAZR6d4Cb5iiqtWPdNbHBujQ==`）与清单一致；GitHub 下载资产 SHA256（与 `SHA256SUMS.txt` 逐条一致）如下：
  - `Mineradio-oirge-2.2.2-Setup.exe`：102382604 B，SHA256 `be2c5006502758d56b6e5cb0627dddda5100a9c8726c3606d95e60bcb49361d9`。
  - `Mineradio-oirge-2.2.2-Setup.exe.blockmap`：106623 B，SHA256 `eaaa3bda8f2f7501d4dda2a894ded606a8c879397b33ca647290ee4558a422ff`。
  - `latest.yml`：359 B，SHA256 `51fb4112aba341cac3d23ca221c8055c6ba330a1100ae00d47837fd4d8b547e0`。
  - `Mineradio-oirge-2.2.2-SHA256SUMS.txt`：282 B，SHA256 `8a5a2f5d459bdcd3c04fa65f09ff2324d7156c8ded22d9f138f885c96a835ac4`。
- **本地安装**：发布时 `D:\Mineradio-oirge` 的已装应用未强制关闭；已在临时目录核对 `latest.yml` 与 `SHA256SUMS.txt` 内容与线上资产摘要一致。应用内更新检测到 `latest.yml` 的 2.2.2 后可在更新面板直接升级，或关闭应用后用 `Mineradio-oirge-2.2.2-Setup.exe` 覆盖安装，`%APPDATA%\Mineradio-oirge` 数据目录保留。

## v2.2.1 歌词翻译重试与免费备用

- **版本元数据**：`2.2.1` 于 `package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、`server.js` 的 `UPDATE_FALLBACK_NOTES`、`.github/workflows/release.yml` description 与默认 tag 统一；安装身份、数据目录和自动更新线路不变。
- **内容**：
  1. 主翻译请求失败后自动按 `2 秒 / 5 秒` 退避重试两次；鉴权、参数等确定性错误不会盲目重试。
  2. 失败、空响应、原文回显、缺行或目标语言不匹配的结果不再写入空失败缓存；启动时清理旧版本遗留的空缓存，之前失败的歌词可以重新翻译。
  3. 换歌、切换目标语言或关闭翻译时取消旧请求；缺失行按编号单独重试，避免批量返回错位。
  4. 翻译进度角标会显示上游错误、超时和重试状态，并增加「重试未译歌词」操作。
  5. 新增默认关闭的 MyMemory 中英免费备用。只有用户明确开启并同意把待译歌词发送给第三方后，主接口重试耗尽才会使用；备用额度和隐私限制在设置中明确提示。
- **技术细节**：
  - 本地 `/api/lyric-translate` 代理保留上游状态、错误信息、可重试标志和 `Retry-After`，同时不向渲染层暴露主接口密钥。
  - MyMemory 请求按单行 UTF-8 编码，检查 HTTP 状态、JSON、内嵌 `responseStatus`、配额和译文方向；匿名额度有限，失败时进入冷却，不循环请求。
  - 自动重试只对当前歌词批次生效；旧请求由 `AbortController` 取消。
- **GitHub 发布结果（2026-09-21）**：tag `v2.2.1` → commit `235e9bb`；Actions 构建 `35566368557` 成功，构建、SHA256 清单生成和资产上传全部通过。Release `392723659` 已正式发布并设为 Latest（`draft=false` / `prerelease=false`）。
- **线上资产核对**：`latest.yml` 版本为 `2.2.1`，安装器 SHA512 与 `latest.yml` 的大小/摘要字段一致；GitHub SHA256 清单与四项线上资产摘要一致。安装包 `Mineradio-oirge-2.2.1-Setup.exe`、blockmap、`latest.yml`、`SHA256SUMS.txt` 均已上传。

## v2.2.0 歌词翻译方向修正 + 自带双语不重复 + 桌面歌词左键单击解锁

- **版本元数据**：`2.2.0` 于 `package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、`server.js` 的 `UPDATE_FALLBACK_NOTES`、`.github/workflows/release.yml` description 与默认 tag 统一；安装身份、数据目录和自动更新线路不变。
- **内容**：
  1. 歌词翻译方向修正：默认中文译英文、英文译中文，不再把中文又「翻译」成中文。
  2. 歌词自带双语（原文已含译文）时不再重复显示译文，桌面端不再出现「原文 / 译文 / 译文」。
  3. 桌面歌词锁定态下，左键单击命中歌词即可解锁并唤出悬浮控制栏，无需再等 1.5s 悬停或按中键。
- **技术细节**：
  - 翻译方向：新增 `lyricHasHan` / `lyricLineTranslateTarget`（客户端按是否含汉字逐行判向），`runLyricLlmTranslation` 每行下发 `[→目标语言]` 标注、系统提示改为「照标翻译」；新增 `lyricTranslationLooksValid` 方向校验，方向不符或空译文写空串缓存（不再永久缓存坏结果），缓存键并入逐行目标语以作废旧坏值。
  - 自带双语去重：`currentDesktopLyricSnapshot` 用新增的 `desktopLyricTranslationEmbedded`（逐行精确比对）判断译文是否已内含在展示文本里，已内含则不再单独下发 `cache.translation`，避免桌面端重复；LLM 补充译文与单行模式不受影响。舞台 3D 侧 `stageLyricPrimaryText` 早已剥离内含译文，逐字高亮不动。
  - 左键解锁：`desktop/main.js` PowerShell 轮询在中键（VK 4）外增加左键（VK 1）监听，各自 down 沿去重发 `LMB`；`handleDesktopLyricsGlobalLeftClick` 仅在「已锁定 + 命中热区」时解锁（`clickThrough=false` + 抓指针），260ms 去抖，热区外左键照常放行；`desktop-lyrics.html` `applyState` 检测锁定→解锁跳变后立即 `setHintVisible(true)` 弹控制栏。未新增 IPC 通道（复用既有 lock-state 广播）。
- **回归**：新增 `tests/desktop-lyrics-left-click-unlock.test.js`（9 项：左键处理的锁定/解锁/热区/去抖/未启用分支、LMB/MMB 路由、PowerShell 双键监听、renderer 解锁弹栏），扩充 `tests/desktop-lyrics-translation.test.js`（去重 helper 真实切片行为）与 `tests/lyric-display-translation.test.js`（逐行判向 / 方向校验 / 每行标注 / 新系统提示）；全量 Node 回归 `1245/1245` 通过。
- **GitHub 发布结果（2026-09-19）**：tag `v2.2.0` → commit `a56756071f4fbfd318296dd6f610823d735e27f0`；Actions 构建 `35434645354` 成功，构建、SHA256 清单生成和资产上传全部通过。Release `392012252` 已正式发布并设为 Latest（`draft=false` / `prerelease=false`），更新介绍改为本版本三条说明。
- **线上资产核对**：`latest.yml` 版本为 `2.2.0`，安装包 SHA512（`/2oiMa4UrrB/u8HosoHKI0L9GHfI5aO3DFw6rXjLnWXAXBAY34zoCxfMjS9EgRnQmAnzhGXD0rsxBNFPIoIlfQ==`）与清单一致；GitHub 下载资产 SHA256（与 `SHA256SUMS.txt` 逐条一致）如下：
  - `Mineradio-oirge-2.2.0-Setup.exe`：102382049 B，SHA256 `9be01632f02743ace089933254b09b293922646c892a423e4a9ea52115d3a7f8`。
  - `Mineradio-oirge-2.2.0-Setup.exe.blockmap`：106570 B，SHA256 `a7195d9f6bfd6497a69164efbb3e66cfa10bcf0ac407976451b96729f64f2cae`。
  - `latest.yml`：359 B，SHA256 `739e1a357f611728303631e3fbf5a80bc25a777cc470c89566408bd3e97071d2`。
  - `Mineradio-oirge-2.2.0-SHA256SUMS.txt`：282 B，SHA256 `011de696622c6043807cc9b0a330fb1c5e51c219647b36c226c4926ec2a8eb64`。
- **本地安装**：发布时 `D:\Mineradio-oirge` 的已装应用未强制关闭；已在临时目录核对 `latest.yml` 与 `SHA256SUMS.txt` 内容与线上资产摘要一致。应用内更新检测到 `latest.yml` 的 2.2.0 后可在更新面板直接升级，或关闭应用后用 `Mineradio-oirge-2.2.0-Setup.exe` 覆盖安装，`%APPDATA%\Mineradio-oirge` 数据目录保留。

## v2.1.10 单行歌词翻译 + 桌面歌词翻译显示与开关

- **版本元数据**：`2.1.10` 于 `package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、`.github/workflows/release.yml` description 与默认 tag 统一；安装身份、数据目录和自动更新线路不变。
- **内容**：
  1. 单行歌词模式开启翻译时，把当前行译文并进主 mesh 画成第二行显示；此前只有多行显示模式才出译文，单行模式开翻译什么都不显示。
  2. 桌面歌词支持显示翻译：当前行原文下方跟随一行译文，复用现有 DOM/滚动/高亮管线，随播放一起滚动、高亮。
  3. 桌面歌词悬浮控制栏（`#lockHint`）与主界面歌词设置面板都新增「翻译」开关，一键开关桌面翻译，两端状态经 IPC 同步。
- **技术细节**：
  - `buildLyricMesh` 新增 `maxLines` 选项；`showStageLine` 在单行 + 翻译开启且当前行有译文时拼 `原文\n译文` 并按两行建 mesh，译文异步到达后由 `refreshCurrentLyricStyle` 重绘补上。
  - 新增 `fx.desktopLyricsTranslation`（默认关）贯穿 fxDefaults / 读写 / 快照归档；`desktopLyricsPayload` 增加 `showTranslation` / `translation`，并纳入前端与主进程两处 dedup 签名，否则改动不下发。
  - `currentDesktopLyricSnapshot` 捕获当前行 `translation`；`desktop-lyrics.html` `applyState` 把译文并到显示文本。
  - 拉取译文门控由 `lyricTranslationModeActive()` 放宽为 `lyricTranslationWanted()`（舞台或桌面任一开启翻译即拉取），进度角标沿用。
  - 新 IPC 通道 `mineradio-desktop-lyrics-set-translation`（overlay → 主进程 → 主窗口回推），走 `isCurrentDesktopLyricsWindowSender` 校验，与 stable 开关同构。
- **回归**：新增 `tests/desktop-lyrics-translation.test.js`（7 项，覆盖单行舞台拼行、门控放宽、fx 标志、payload/签名、桌面渲染、IPC 全链路、FX 面板开关）；扩充 `tests/lyric-display-translation.test.js`，并把新通道加入 `tests/main-window-navigation-ipc-trust.test.js` 的 overlay 允许清单；全量 Node 回归 `1235/1235` 通过。
- **GitHub 发布结果（2026-09-19）**：tag `v2.1.10` → commit `2c060b3d28f3957795bddab0ee6a3262d40c367d`；Actions 构建 `35419425745` 成功（约 1m56s），构建、SHA256 清单生成和资产上传全部通过。Release `391903665` 已正式发布并设为 Latest（`draft=false` / `prerelease=false`），更新介绍已改为本版本三条说明。
- **线上资产核对**：`latest.yml` 版本为 `2.1.10`，安装包 SHA512（`7LhMYKjft25TLtRU5fW3E/FEwALcGFLRK5mIaKPhSNBQiPA5XB/3BlGFn4j9QuCJIobjmkUElKKHhrOv4EZLLg==`）与清单一致；GitHub 下载资产 SHA256（与 `SHA256SUMS.txt` 逐条一致）如下：
  - `Mineradio-oirge-2.1.10-Setup.exe`：102378300 B，SHA256 `d8b37523baca61d6d5f6582857c78a0c841838b5da39664b911321b100b8071a`。
  - `Mineradio-oirge-2.1.10-Setup.exe.blockmap`：106586 B，SHA256 `326ebe6c46e9c47aab7601b12ac41272c22fec591e4e802f18e530a2c9e48df3`。
  - `latest.yml`：362 B，SHA256 `261c905cf2de82b081909e7f3b2d696a830e658133c100dcac4cba573db24182`。
  - `Mineradio-oirge-2.1.10-SHA256SUMS.txt`：284 B，SHA256 `52941aee8212568b2a7abc0ae9110902df77e1a90b2a5aa81b7723f7011bce8e`。
- **本地安装**：发布时 `D:\Mineradio-oirge` 的已装应用正在运行，未强制关闭；已在临时目录核对 `latest.yml` 与 `SHA256SUMS.txt` 内容与线上资产摘要一致。应用内更新检测到 `latest.yml` 的 2.1.10 后可在更新面板直接升级，或关闭应用后用 `Mineradio-oirge-2.1.10-Setup.exe` 覆盖安装，`%APPDATA%\Mineradio-oirge` 数据目录保留。

## v2.1.9 滚轮调音量 + 歌词翻译开关与进度角标

- **版本元数据**：`2.1.9` 于 `package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、`.github/workflows/release.yml` description 与默认 tag 统一；安装身份、数据目录和自动更新线路不变。
- **内容**：
  1. 音量支持鼠标滚轮调节：滚轮悬停在音量控件上滚动即可增减，向上加、向下减，到 0/1 自动夹紧；每滚一格的步进可在音量弹层新增的输入框里 1%~50% 自定义，默认 5%，独立键 `mineradio-volume-wheel-step-v1` 持久化并纳入备份白名单。
  2. 歌词翻译从「关闭/当前/双行/多行」四档简化为「关闭/开启」两态：开启时只给当前行配一条译文行，任何多行显示模式（双行/三行/沉浸/自定）下舞台最多多出一行译文，不再逐行叠字冲突；旧档位 `current/dual/multi` 归一化时自动迁移为「开启」。
  3. 新增歌词翻译进度角标：LLM 翻译按批推进时实时显示「翻译歌词 X/总数」，完成显示「翻译完成」并短暂停留，失败显示「翻译失败，稍后重试」；沉浸模式下隐藏。
- **技术细节**：
  - 滚轮监听挂在 `#volume-control` 上，滚在步进输入框（`.vol-wheel-step`）上时放行给它自身处理、不改音量；`adjustVolumeByWheel` 复用 `setVolume` + `clampRange`。
  - `normalizeLyricTranslationMode` 只认 `on/off`；`updateStageLyricRows` 与排版占位（`fitHasTranslation`）改为只给当前行预留译文空间，运行路径与旧「当前」档等价。
  - `setLyricTranslateChip` 统一驱动角标；进度状态存于 `lyricLlmTranslateState.total/done`，调度与每批完成时刷新。
- **回归**：新增 `tests/volume-wheel-step.test.js`（8 项），扩充 `tests/lyric-display-translation.test.js`（归一化迁移、两态按钮、只译当前行、进度角标接线）；全量 Node 回归 `1228/1228` 通过。
- **GitHub 发布结果（2026-09-19）**：tag `v2.1.9` → commit `9021d0e5e7842804456a6983d1bd68d7d17d0915`；Actions 构建 `35417376406` 成功（约 2m18s），构建、SHA256 清单生成和资产上传全部通过。Release `391894499` 已正式发布并设为 Latest（`draft=false` / `prerelease=false`），更新介绍已改为本版本三条说明。
- **线上资产核对**：`latest.yml` 版本为 `2.1.9`，安装包 SHA512（`e9em4YQrK4xfRBGGowzLA3qU6Y4C56N3ujG4fSRZgVIfVru8tenPKvYB2QBopUvRJ0bV5DZccNVn/2oiiugEkg==`）与清单一致；GitHub 下载资产 SHA256（与 `SHA256SUMS.txt` 逐条一致）如下：
  - `Mineradio-oirge-2.1.9-Setup.exe`：102380262 B，SHA256 `df83569b252999ad02c756adac22d6a03e8f7f23d89bcb6ed8f9fad2201fff62`。
  - `Mineradio-oirge-2.1.9-Setup.exe.blockmap`：106591 B，SHA256 `2ca2886a9befb93fdc03b90f13eb4dccb19e80debe3c628c5793355c8cb5e945`。
  - `latest.yml`：359 B，SHA256 `b2ffc654e034755d88964fd6bb920f13af41ec2160962b9987407a34bd9a70d9`。
  - `Mineradio-oirge-2.1.9-SHA256SUMS.txt`：282 B，SHA256 `9d84e68ec2797ba16ef2e30863067dc8ce887c2407f868d693b361e3df7ee34c`。
- **本地安装**：发布时 `D:\Mineradio-oirge` 的已装应用（v2.1.8）正在运行，未强制关闭；已在临时目录核对 `latest.yml` 与 `SHA256SUMS.txt` 内容与线上资产摘要一致。应用内更新检测到 `latest.yml` 的 2.1.9 后可在更新面板直接升级，或关闭应用后用 `Mineradio-oirge-2.1.9-Setup.exe` 覆盖安装，`%APPDATA%\Mineradio-oirge` 数据目录保留。

## v2.1.8 切歌单降载：喜欢状态 Set 查表

- **版本元数据**：`2.1.8` 于 `package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、`.github/workflows/release.yml` description 与默认 tag 统一；安装身份、数据目录和自动更新线路不变。
- **内容**：
  1. 切换歌单播放不再明显卡顿：队列 / 曲库整表渲染时每行都要判断歌曲是否已「特别喜欢」，原 `isSongLiked()` 对本地歌走 `specialLikedSongRefIndex()` 逐行线性扫描 `specialLikedSongRefs`，整表渲染退化成 O(队列长度 × 喜欢数)，切大歌单时开销尤其突出。
  2. 新增 `isSpecialLikedSong()`：按 `refs` 数组引用缓存 `key` / `path` 两个 `Set`，查询降到 O(1)/行；`isSongLiked()` 本地分支改调它。搜索结果、曲库列表等所有走 `isSongLiked()` 的位置同步受益。
- **技术细节**：
  - 缓存 `specialLikedLookupCache = { refs, keys, paths }`：`specialLikedLookupSets()` 发现 `refs` 引用变化才重建集合；`refs` 每次变更都由 `compactSpecialLikedSongRefs()` 产出新数组，引用一变缓存即失效，无需手动清理。
  - `isSpecialLikedSong()` 与逐行 `specialLikedRefMatchesSong()` 判定等价：命中 `key`，或歌曲有 `path` 且命中 `path`。`compactSpecialLikedSongRefs()` 保证每个 `ref` 的 `key` 非空、`path` 已归一化，故集合命中与线性扫描结果一致。
  - `specialLikedSongRefIndex()` 保留：`toggleSpecialLikedSong()` 仍需真实索引做 `splice`，且它只在点红心时调用，不在整表渲染热路径上。
- **回归**：`tests/special-liked-playlist.test.js` 新增「Set 查表与线性扫描等价、引用变更后失效重建」用例（并验证 VM 上下文内 `Set` 可用）；全量 Node 回归 `1219/1219` 通过。
- **GitHub 发布结果（2026-09-18）**：tag `v2.1.8` → commit `70e01fd4c067137f38a9f68e6f131032defe6efa`；Actions 构建 `35326380824` 成功（2m2s），构建、SHA256 清单生成和资产上传全部通过。Release `391332342` 已正式发布并设为 Latest（`draft=false` / `prerelease=false`），更新介绍已改为本版本两条切歌单降载说明。
- **线上资产核对**：`latest.yml` 版本为 `2.1.8`，安装包 SHA512（`ekZOu1kiVwSM5tjr5DUVGldnt0aqg9iAbLOp1bgikixXrru9VMVPol2eyjYx8kieER9VFf2GwK6MKFOdE0Jm2Q==`）与清单一致；GitHub 下载资产 SHA256 如下：
  - `Mineradio-oirge-2.1.8-Setup.exe`：102378595 B，SHA256 `e4065a3b8dd0f10973e5e3b30c60c04cfc5304c16ac5425a46d9e5ff276aa75b`。
  - `Mineradio-oirge-2.1.8-Setup.exe.blockmap`：106630 B，SHA256 `60ba3060078b9df302f768931d33efd5e68f4b6653d0ca3652ef023240a5d6ac`。
  - `latest.yml`：359 B，SHA256 `3642c6c55b9b93c734e32f26be96882f1a7169caac6e1d169724fef1b890dcd0`。
  - `Mineradio-oirge-2.1.8-SHA256SUMS.txt`：282 B，SHA256 `6571c7c492368569ccfe6344b3ca4611756b9ecb32acb6dd2c82f7bd54153eda`。
- **本地安装**：发布时 `D:\Mineradio-oirge` 的已装应用正在运行，未强制关闭；已在临时目录验证安装包 SHA256、SHA512 与线上清单一致。应用内更新检测到 `latest.yml` 的 2.1.8 后可在更新面板直接升级，或关闭应用后用 `Mineradio-oirge-2.1.8-Setup.exe` 覆盖安装，`%APPDATA%\Mineradio-oirge` 数据目录保留。

## v2.1.7 运行时降载：播放限帧与队列增量渲染

- **版本元数据**：`2.1.7` 于 `package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、`.github/workflows/release.yml` description 与默认 tag 统一；安装身份、数据目录和自动更新线路不变。
- **内容**：
  1. 播放中的主 3D 渲染按画质档位限帧（`playbackRenderFpsCapForQuality()`：默认 60、节能 48、极致 0 即跟随显示器刷新率），交互期间保持显示器刷新率；高刷屏（144/165/240Hz）整机 CPU/GPU 占用大幅下降。
  2. 可见空闲降频区分档位（`idleRenderFpsForQuality()`：默认 30、节能 24）。
  3. `shouldSkipAdaptiveRenderFrame()` 的 `minGap` 预留 2ms 容差，修复目标帧率与显示器刷新率一致时（60FPS 上限配 60Hz 屏）隔帧跳帧、实际帧率减半的卡顿。
  4. 主队列与迷你队列增量渲染（`queueListApplyIncremental()`）：切歌只切换 now/next-up 类名，单曲封面就绪等少量行变化（≤总量八分之一且 ≤256 行）只替换对应行 `outerHTML`；结构不符或变更过多回退整表重建，`opts.animate` 入场动画仍整表重建。
- **技术细节**：
  - 常量：`RENDER_IDLE_FPS_ECO=24`、`RENDER_PLAYBACK_FPS_CAP=60`、`RENDER_PLAYBACK_FPS_CAP_ECO=48`；新 helper 均带 `typeof` 防御，兼容测试 VM 切片。
  - 定时器调度判定放宽为 `fps && fps <= RENDER_IDLE_FPS`（覆盖节能档空闲 24FPS），延迟按实际目标帧率计算。
  - 增量基线 `queuePanelIncrementalState` / `miniQueueIncrementalState` 缓存行签名、游标与 `LOCAL_ONLY_MODE`；整表重建后重建基线，空队列清空。
  - 迷你队列项没有 `data-queue-index`，行身份校验走 `onclick="playQueueAt(i)"`；主队列行校验 `data-queue-index`。
- **回归**：新增 `tests/queue-incremental-render.test.js`（5 项），更新 `tests/idle-render-hot-path.test.js` 档位断言；全量 Node 回归 `1218/1218` 通过。
- **GitHub 发布结果（2026-09-16）**：tag `v2.1.7` → commit `347f5c2ad6f8bbc7c1a7cc80211c5ec838a003d4`；Actions 构建 `35052628573` 成功（1m53s），构建、SHA256 清单生成和资产上传全部通过。Release `389622359` 已正式发布并设为 Latest（`draft=false` / `prerelease=false`），更新介绍已改为本版本四条运行时降载说明。
- **线上资产核对**：`latest.yml` 版本为 `2.1.7`，安装包 SHA512 与清单一致；GitHub 下载资产 SHA256 如下：
  - `Mineradio-oirge-2.1.7-Setup.exe`：102376133 B，SHA256 `5eb8dc341edf6afb372b62d8539e00742f7a796ad3d21515f5ff05fe343ac14d`。
  - `Mineradio-oirge-2.1.7-Setup.exe.blockmap`：106717 B，SHA256 `c45ee75bd32a92174a1595869bbc165835fde834e4f14a42c4df977eae1c9afc`。
  - `latest.yml`：359 B，SHA256 `1e3918bc7410b3384fcfe4018ae68adbbfaeb160bd1493d9dd3afeb13dfe7225`。
  - `Mineradio-oirge-2.1.7-SHA256SUMS.txt`：282 B，SHA256 `da47c95cdf7ee19e5df1d07e3329930d851de0f0697288c7d8c41c0d5b400fbd`。
- **本地安装**：发布时 `D:\Mineradio-oirge` 的 v2.1.6 正在运行，未强制关闭；已验证安装包 SHA256 与线上清单一致。应用内更新检测到 `latest.yml` 的 2.1.7 后可在更新面板直接升级，或关闭应用后用 `Mineradio-oirge-2.1.7-Setup.exe` 覆盖安装，`%APPDATA%\Mineradio-oirge` 数据目录保留。

## v2.1.6 舞台歌单架动画优化

- **版本元数据**：`2.1.6` 于 `package.json`、`public/app.js` 的 `APP_VERSION`、`.github/workflows/release.yml` description 与默认 tag 统一。
- **内容**：
  1. 修复舞台歌单架滚动中 scale、深度位移瞬间不连续（absD<0.5 边界跨越时从 1.20 骤变到 0.89，降幅 26%）。
  2. 改为 dt 基于缓动，帧率变化不影响滚动速度一致性（30/60/120FPS 插值时间相同）。
  3. 窗口滑动时复用卡片纹理对象，same-window 步进仅重新绑定 2 张而非 11 张。
  4. 详情列表滚动优化，窗口移位仅重建离开的行，保留相邻行资源。
- **技术细节**：
  - `placeCard()` stage 分支：scale `Math.max(0.45, 1.2-absD*0.46)`、z `1.0-max(0,absD-0.5)*0.55`、透明度 `1-absD*0.18+0.12`。
  - `update()` 采用 `centerSmooth += (centerTarget-centerSmooth)*clamp(1-exp(-dt/0.016),0.001,1)`。
  - `syncRenderedRows()`：标记 `forceFresh` 控制重绘范围，窗口不变时仅更新 item 引用。
- **本地构建**：使用 `npmRebuild: false` 跳过原生模块重编（`uiohook-napi` 自带 `prebuilds/win32-x64` 预编译二进制）。
- **GitHub 发布结果（2026-09-15）**：tag `v2.1.6` → commit `47471a8d54599d9fc085886b598562364a0beaeb`；Actions 构建 `34936149387` 成功，构建、SHA256 清单生成和资产上传全部通过。Release `388906508` 已正式发布并设为 Latest（`draft=false` / `prerelease=false`），更新介绍已改为本版本四条舞台歌单架动画说明。
- **线上资产核对**：`latest.yml` 版本为 `2.1.6`，安装包 SHA512 与清单一致；GitHub 下载资产 SHA256 如下：
  - `Mineradio-oirge-2.1.6-Setup.exe`：102373966 B，SHA256 `a966cc09890bd632982fb83d3d5bc6ab08522d4d0cf68efc42de6a49ee5a747b`。
  - `Mineradio-oirge-2.1.6-Setup.exe.blockmap`：106639 B，SHA256 `146082617c45c5226089176b1c5e9d1f1af2f4627564c9f3320bde87a98fcdc4`。
  - `latest.yml`：359 B，SHA256 `8679e23c36b86ad37d24531c08adc545853b8f7a151d772d7d5cfa10be96472c`。
  - `Mineradio-oirge-2.1.6-SHA256SUMS.txt`：282 B，SHA256 `566c3703540018f8a1d6195cc51db563ddf32674eaa736825f6de5b4b54ca408`。
- **本地安装**：已用构建包覆盖安装至 `D:\Mineradio-oirge`，EXE `FileVersion/ProductVersion` 均为 `2.1.6`；`%APPDATA%\Mineradio-oirge` 数据目录保留。后续发布核对未关闭或重启用户正在运行的应用。

## v2.1.5 搜索框布局修复与列表完整显示

- 版本元数据统一为 `2.1.5`：`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流 description 与默认 tag；安装身份和数据目录不变。
- 修复舞台样式搜索框变短和偏左，恢复普通样式宽度并居中。
- 音乐库专辑、艺术家等分组打开即显示全部，无需加载更多。
- 主队列、迷你队列和歌单详情直接显示全部。
- 壁纸库显示全部筛选结果，保留图片懒加载。
- 更新介绍：`server.js` 的 `UPDATE_FALLBACK_NOTES`、`public/app.js` 初始化公告与 `CHANGELOG.md` 顶部同步四条说明。
- 验证：全量 Node 回归 **1213/1213**；浏览器 1280px 下 DIY 普通/舞台均为 520px、简约普通/舞台均为 620px，四组中心偏移均为 0。窄屏按钮改在搜索框下方，尚未完成窄屏实际布局复验；本轮未覆盖安装。
- 发布结果（2026-09-14）：PR #97 合并；tag `v2.1.5` → `486344bc74c3459132a6c7a4f1de18616e726bab`。GitHub Actions 构建 `34819394165` 成功，PR 和 main 的 Verify 均通过。Release `388220953` 于 `2026-09-14T08:12:08Z` 正式发布并设 Latest，非预发行。
- 四资产下载后逐项核对 SHA256；`latest.yml` 版本为 `2.1.5`，安装包 SHA512 与清单一致，SHA256SUMS 为 LF 无 BOM：
  - `Mineradio-oirge-2.1.5-Setup.exe`：102671988 B，SHA256 `144c04e269b8643c8fd32abc1c5dd49fe3c8931064dfcaa41460d2ec82348e25`。
  - `Mineradio-oirge-2.1.5-Setup.exe.blockmap`：106804 B，SHA256 `c1de2f7612e14c4fcb0fd436313f70e7746944fa9d30fa9ccf5131f7161528f9`。
  - `latest.yml`：359 B，SHA256 `7b934983d578bb18bae277e07a1da674da8d79b2a2d337d2971adcb1b677ee79`。
  - `Mineradio-oirge-2.1.5-SHA256SUMS.txt`：282 B，SHA256 `a8beca5ef4783cb131b18aada5617cffcd7f11050649c0b7da2c2a5ffc4a8cbc`。
- 发布后通过 GitHub Latest API 回读正式状态及四资产；真实 `extractReleaseNotes` 解析线上正文，四条中文公告全部保留。

## v2.1.4 支持直接导入 mp4 视频壁纸

- 发布版本从 `2.1.3` 提升为 `2.1.4`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流 description+默认 tag）一起动。安装身份、数据目录与自动更新线路保持不变。
- 内容：① 壁纸库单文件导入支持 mp4 / webm / mov / m4v 视频与 jpg / png / webp / gif 图片，直接作为可播放壁纸（渲染器内循环播放，与 WE Video 类型一致），不走 DWM 原生抓取，因此没有加载闪屏与拖动重影；② 库层新增独立媒体直索引（`indexDirectMedia`）与 `manualMediaFiles` 存档，无 `project.json` 的视频文件也能进索引并可单独移除；③ 项目媒体解析失败时由同目录手动导入的视频接管，且同一目录只产生一个条目、Scene 项目不改标；④ `project.json` 缺 `type` 但指向可解析媒体时按直接媒体索引，不再掉进仅预览。
- **更新介绍**：`server.js` 的 `UPDATE_FALLBACK_NOTES`（离线兜底三条）改成 2.1.4 内容；应用内在线公告来自 GitHub Release 正文，本次正文四条已用 `server.js` 真实 `extractReleaseNotes` 预验证 **4/4 保留**（正文顶部标题与末尾「验证」段被正确当作结构跳过）。
- 测试：新增 `tests/wallpaper-engine-library.test.js` 7 例（mp4 导入可播放 + 协议 Range 分段 / 无清单标题与类型 / 移除后存档清空且重启不复活 / 媒体失效时视频接管且去重 / 缺 `type` 直播放兜底 / Scene 目录内导入视频不改标 / 导入入口放开 mp4-webm）。全量 Node 回归 **1192/1192**（v2.1.3 基线 `1185`）。`node --check` 过改动文件，`git diff --check` 通过。
- 本地构建偏差：本机没有 Visual Studio，`npm run build:win` 会在 `@electron/rebuild` 重编 `uiohook-napi` 时失败（`Could not find any Visual Studio installation`）；本次改用 `--config.npmRebuild=false` 跳过重编（该包自带 `prebuilds\win32-x64\uiohook-napi.node` 预编译 N-API 二进制）。**未改任何仓库文件，CI（带 VS 工具链）走原命令不受影响。**
- 发布结果（2026-09-14）：tag `v2.1.4` → commit `80e6aec`；Release `388161225`，`published_at` `2026-09-14T05:13:48Z`，已设 Latest（`draft=false` / `prerelease=false`）。四资产齐全：
  - `Mineradio-oirge-2.1.4-Setup.exe` sha256 `042c1aaef5529992d921a3b2cdbd249e1319c37864408abf8eec13c3dbd05b7d`（size 102376319）
  - `Mineradio-oirge-2.1.4-Setup.exe.blockmap` sha256 `6ebb17c760f14d97c40866e5ff4474d5367711192d59b2f55f252f3241a9ddd3`（size 106340）
  - `latest.yml` sha256 `2f5523ef9c4e519899a551e1c6b15ef3a8937c3c0fd90964b16ff3485f0c0a80`（size 359），`version: 2.1.4` 已核对；`releases/latest/download/latest.yml` 返回 2.1.4 且其中 sha512 与本机 Setup.exe 逐字一致
  - `Mineradio-oirge-2.1.4-SHA256SUMS.txt` sha256 `e2a958e82c7496a98f65b3a0449cea0c0fc7dd501fc7c6c75f0dee5aed6d36e9`（size 282，LF 无 BOM）
- 发布过程为**手动** `gh release create --draft --verify-tag` → 上传四资产 → `--draft=false --latest`（未跑 `workflow_dispatch`，因本机缺 VS 工具链）。本地覆盖安装已验证：`D:\Mineradio-oirge` 报 2.1.4、`app.asar` 内含新代码、安装标记与 `owner: oirge` 完整、`%APPDATA%\Mineradio-oirge` 数据未动。

## v2.1.0 多行歌词对齐上游 + 默认单行关闭翻译

- 发布版本从 `2.0.10` 提升为 `2.1.0`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流 description+默认 tag）一起动。
- 内容：① 多行歌词按上游虚拟行槽位、独立译文步长、译文锚定位置和屏幕 fit 计算，修复播放换行错位；② 双语同时间歌词的主行统一空白并只绘制原文，译文子行按目标语言和字号缩放；③ 默认歌词显示为单行，默认翻译关闭，用户仍可在「显示与翻译」中开启双行 / 多行与翻译；④ 译文长句按缩放后的实际字号测宽，避免长句画布过宽导致显示比例异常。
- 测试：歌词专项 `11/11`，全量 Node 回归 `1183/1183`，`node --check public/app.js` 与 `git diff --check` 通过。
- 发布结果（2026-09-12）：tag `v2.1.0` → merge commit `3c6ec49`（PR #90/#91/#92 合入 `main`）；Release `387532338`，`published_at` `2026-09-12T10:22:15Z`，已设 Latest；构建 run `34688075442` 成功，四资产齐全。
  - `Mineradio-oirge-2.1.0-Setup.exe` sha256 `2181c67afddc64415191698da58002951d7dd4e07fd69719280c823363bd6ce1`（size 102664665）
  - `Mineradio-oirge-2.1.0-Setup.exe.blockmap` sha256 `ff62d215bad30ce7a06b276cbdfa720f068c0c00488c21a66d4873b7e23e0802`（size 106790）
  - `latest.yml` sha256 `dcdb912a4058d4403f78ecb02ec7703ded73f1ab067165301b1e32967cbf0b07`，`version: 2.1.0` 已核对
  - `Mineradio-oirge-2.1.0-SHA256SUMS.txt` sha256 `378c07a1aa2fcdeff1d98ef52f9448044eea8f7be954c5f25f93f0c34283b67f`

## v2.0.10 歌词显示与翻译 + Wallpaper Engine 选择入口修复

- 发布版本从 `2.0.9` 提升为 `2.0.10`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流 description+默认 tag）一起动。安装身份、数据目录与自动更新线路保持不变。
- 内容：① 移植上游「显示与翻译」——歌词行数模式（单行/双行/三行/沉浸/自定）、显示行数、双语翻译模式（关闭/当前/双行/多行）、译文间距/字号/透明，默认 `cinema/multi/10/0.92/0.65/0.86` 逐字照上游；② 舞台歌词多行渲染——轻量行池（context/translation 两类 mesh）+ 轨道滚动缓动 + 译文子行四种门控（公式照上游）；③ 内置 LLM 翻译源——`/api/lyric-translate` 本地同源代理（端点不支持 CORS 预检，浏览器直连必挂；端点/key/模型由 server.js 持有）+ 行级内容寻址缓存（`mineradio-lyric-llm-translation-v1`，三处清单登记，同一句永不重翻）+ 英文 system prompt（中文 prompt 会被 grok-chat-fast 自由发挥或回显）+ 空译文空串缓存防无限重试；④ 修复 v2.0.8 引入的 WE「识别 / 导入」按钮溢出回归（actions clamp 宽度在 image-pick-row 第三列 68px 里装不下，WE 行专用三列布局）。
- 测试：新增 `tests/lyric-display-translation.test.js` 11 例 + `tests/wallpaper-engine-row-layout.test.js` 3 例。全量 Node 回归 **1183/1183**（v2.0.9 基线 `1168`）。浏览器真机：真实 API 翻出 5 行中文并落盘、缓存命中零请求、cinema+multi 渲染截图（当前行高亮+译文子行+上下文渐隐）全过。
- 发布结果（2026-09-12）：tag `v2.0.10` → release commit `3559edf`（PR #88，merge `3029b3b` 合入 `main`）；Release `387480927`，`published_at` `2026-09-12T06:44:57Z`，已设 Latest；构建 run `34678695171` 成功，四资产齐全。
  - `Mineradio-oirge-2.0.10-Setup.exe` sha256 `40edc83b3774039a7d4185e6e41405cbf4350c8cd1a80a955679c53a178d5804`（size 102652262 以实际为准，实物回下载校验一致）
  - `Mineradio-oirge-2.0.10-Setup.exe.blockmap` sha256 `0fd0cdeba7dfe8081a97913c9c2d6514b7c6da70976fc45cdee0d165db03adbb`
  - `latest.yml` sha256 `080a0c5822dcc476fc76d47c35c40b310e81067bda56363e839f7dd13f933088`，`version: 2.0.10` 已核对
  - `Mineradio-oirge-2.0.10-SHA256SUMS.txt` 清单与实物一致
- 应用内更新公告四条，已经 `server.js` 真实 `extractReleaseNotes` 解析器预验证 4/4 保留。

## v2.0.9 玻璃与左栏参数组移植 + 隐藏右上角房子按钮

- 发布版本从 `2.0.8` 提升为 `2.0.9`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流默认 tag）一起动。安装身份、数据目录与自动更新线路保持不变。
- 内容（用户原话「发布新版 更新介绍把更新内容都加上 简洁明了一些」）：① 移植上游「玻璃与左栏」参数组——窗口背景透明 / 毛玻璃透明 / 左栏雾面 / 左栏遮挡 / 左栏唤出秒数 / 左栏掀起秒数六条新滑条（`fx-glassaberration` 玻璃色差本仓库已有、范围 0–140 与上游不同保持现状），默认值 1 / 0 / 14 / 0.55 / 0.72 / 0.48 逐字照上游；② 左栏玻璃质感——`.playlist-panel-sticky` 玻璃头 + `.queue-toolbar` 玻璃工具条（CSS 变量族 `--playlist-sticky-*` / `--playlist-toolbar-*`，主题补偿规则豁免这两个类），开合 transition 接 `--playlist-panel-motion-ms`（closing 类切收起时长、pl 隐藏延迟 72ms）；③ 窗口背景透明走 `body.custom-window-transparent` + `--custom-bg-base-opacity` 独立通道（override 公式不动），毛玻璃走 `custom-bg-glass-active` + `--custom-bg-glass-*`（公式照上游）；④ 隐藏右上角「回到 Home」房子按钮（键盘 Home 键与空库引导保留，DIY 锚点 `top-right` 兜底）。
- 测试：新增 `tests/glass-playlist-panel-fx.test.js` 27 例（vm 跑 `applyPlaylistPanelFxSettings` / `applyCustomBackground` 真切片 + 静态断言）与 `tests/home-btn-hidden.test.js` 2 例。全量 Node 回归 **1168/1168**（v2.0.8 基线 `1139`）。浏览器真机验证：默认值、拉动即时生效、落盘、复位、动画时长（0.08s 打开 / closing 下 0.48s 收起）、玻璃头 backdrop-filter、毛玻璃视觉、DIY 呈现与重置。
- 发布结果（2026-09-12）：tag `v2.0.9` → release commit `ba7c46e`（PR #86，merge `02681cf` 合入 `main`）；Release `387445460`，`published_at` `2026-09-12T03:50:55Z`，已设 Latest；构建 run `34671295714` 成功，四资产齐全。
  - `Mineradio-oirge-2.0.9-Setup.exe` sha256 `cf358317fdb6586b8446a9c3655ddeb36d567dc86a3c81383472341af16a1d67`（size 102652262）
  - `Mineradio-oirge-2.0.9-Setup.exe.blockmap` sha256 `d20b67d3f9f89e2d98472de59b6aa26ba5aed9eb4a61f50ab7bcabcb16bbaee5`（size 106696）
  - `latest.yml` sha256 `182e23a467735bd655efee6bc38246900888693d833ead5745447112cba295b6`（size 282），`version: 2.0.9` 已核对
  - `Mineradio-oirge-2.0.9-SHA256SUMS.txt` 清单与实物回下载校验一致（Setup.exe 本体独立 sha256 比对通过）
- 应用内更新公告四条，已经 `server.js` 真实 `extractReleaseNotes` 解析器预验证 4/4 保留（解析器上限 4 条，正文不带标题行）。

## v2.0.8 Wallpaper Engine 壁纸导入弹窗样式修复

- **发布结果（2026-09-12）**：tag `v2.0.8` → release commit `739d0cf`（PR #84，merge `8474d13` 合入 `main`）；Release `387419553`，`published_at` `2026-09-12T01:45:15Z`，已设 Latest；构建 run `34665588375` 成功，四资产齐全。
  - `Mineradio-oirge-2.0.8-Setup.exe` sha256 `36bab4aa8aba9204d179bd1329c59a5cc745a8e8abaf71a5194fef0668fe677f`
  - `Mineradio-oirge-2.0.8-Setup.exe.blockmap` sha256 `9c42adb3bd5b94abe80db7670147d546f0fbe7e3f3252645746b64f71405d68d`
  - `latest.yml` sha256 `8d8b9e5df8e94def7d0d6394e5e3c328850c897ed656518ed006e52425861dee`（`version: 2.0.8`）
- 发布版本从 `2.0.7` 提升为 `2.0.8`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流默认 tag）一起动。安装身份、数据目录与自动更新线路保持不变。
- 用户报告：WE 选择壁纸识别导入后，壁纸显示特别大、几乎只能看见一张、不能上下滚动选择。
- 根因：`public/wallpaper-engine.css` 的 `body.custom-bg-glass-active #custom-bg::after` 规则**少一个收尾 `}`**，后面的 `.wallpaper-engine-row {` 被当嵌套规则，Chrome 的 CSS 嵌套把文件剩余全部规则（整个 `wallpaper-engine-library-modal` / `wallpaper-engine-grid` / `wallpaper-engine-card` 样式族）吞进这条永不匹配的规则。弹窗退回通用 `.modal`（380px 窄、高度随内容撑开）、卡片失去 16/9 四列布局、预览图按原始尺寸渲染——正好产出用户看到的现象。缺括号由 `7626bfb`（v1.4.3 首次添加该文件）引入，即该弹窗自 v1.4.3 起从未有过样式。
- 修复：补上缺的 `}`。**排查定式：页面「有样式」不代表每个样式表都活着**——查 CSS 整段失效先数 `document.styleSheets` 里该表的 `cssRules.length`（坏文件只剩 16 条 vs 实际 83 条，Chrome 按嵌套静默吞掉、零报错），再做括号配平。
- 测试：新增 `tests/wallpaper-engine-css-syntax.test.js` 3 例（花括号配平、弹窗关键选择器必须是顶层规则、网格可滚动/四列 16/9/弹窗定高约束），对修前源码对跑 3 例全红、修后全绿。浏览器注入 30 个模拟项目实测：弹窗恢复 `min(1120px,94vw) × min(820px,88vh)`、网格 `flex + overflow:auto` 可滚动、每行 4 张 16/9 卡，截图确认。
- 全量 Node 回归 **1139/1139**。

## v2.0.7 3D 歌单架新增「舞台」原版风格

- **发布结果（2026-09-11）**：tag `v2.0.7` → release commit `15804c9`（PR #81，merge `9103baa` 合入 `main`）；Release `386939633`，`published_at` `2026-09-11T10:05:24Z`，已设 Latest；构建 run `34587084479` 成功，四资产齐全。
  - `Mineradio-oirge-2.0.7-Setup.exe` sha256 `58e3a12ef64cf119dac7508279d39ec9877b1a1236802e97b235d42f72b60f2f`（size 102649838）
  - `Mineradio-oirge-2.0.7-Setup.exe.blockmap` sha256 `6293eee964d048d5c297093abb1cb1e7c34dfd96819c7c6f6af78e73e3e7288a`
  - `latest.yml` sha256 `b70a182efc6116a1621d60704e360d59611461fb0c17b0ee3936453bafca4c25`（`version: 2.0.7`）
- 发布版本从 `2.0.6` 提升为 `2.0.7`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流默认 tag）一起动。安装身份、数据目录与自动更新线路保持不变。
- 用户需求原话：「我要的是保留我这个原本的侧栏歌架单增加一个切换为舞台歌架单」、「和原项目舞台歌架单一模一样的效果」。**唯一模式仍是 `fx.shelf = off / side / stage`**，引擎由模式决定：`side` 走本仓库现有 `makeShelfManager()`（`shelfManagerDefault`），`stage` 走上游 XxHuberrr/Mineradio 原版实现（`public/shelf-classic.js` 的 `createClassicShelfEngine`，`shelfManagerClassic`）。
- 切换入口两处：DIY 视觉控制台「3D / 手势」里原有的 `#shelf-seg` 三态 + 主界面底部控制条新增的 `#shelf-view-btn`（`toggleShelfStageMode()`）。**音量弹层不放歌单架入口**（用户明确否过），**也不再有「现有 / 原版」独立引擎开关**（首版那套已整体作废）。
- **这一版的核心是补齐舞台动态接线**（首版只搬了外层卡片）：① 详情动画吃上游 `shelfDetailSettings` 的 `openDuration/closeDuration/rowDuration/intro/parallax`，由 `makeContentListManager({classic:true})` 启用，side 常数逐字不动；② 补上游 `placeDynamicDetailFromCamera`（按相机前/右/上三轴构造详情位置，`open()` 与逐帧 `update()` 都调用）——**只朝向相机不算跟拍**；③ 详情每帧只更新一次（删掉引擎包装器里那次重复 `contentList.update`，真机 `详情:引擎 = 50:50`）；④ `updateCamera` 在 `shelfClassic===true` 的 shelf focus 生命周期内按 `shelfCameraEnterSpeed/ExitSpeed` 缩放缓动，退出收敛后清 `orbit.focus.shelfClassic`，只碰 classic focus；⑤ 舞台与侧栏基础设置各存一份（`fx.shelfSideSettings` / `fx.shelfStageSettings` / `fx.shelfSettingsMode`），舞台默认取上游 `dynamic + auto`、`size 0.92 / offset -0.34,-0.2,0.12 / angle -11 / bgOpacity 0.79`，侧栏默认仍是 `static + always`。
- **`CLASSIC_SHELF_FX_RANGES` 改成惰性 `classicShelfFxRanges()`**：范围表若在启动首次 `readSavedLyricLayout()` 时还是 `undefined`，20 条舞台参数重启就读不回来。
- 上游 `stage` 分支本就不消费 `shelfSummonSlide/Stagger/Scale/Parallax`，这四个滑条已从 `#shelf-classic-params` 移除（存档与 `fxDefaults` 保留，不为了迁就无效控件去改上游舞台公式）。取材基线 `89c0d23`（上游远端 HEAD `328a087` 只晚 2 个提交且歌单架动态公式无变化）。
- 测试：`tests/shelf-classic-engine.test.js` 25 例（真 THREE 建卡、0.8s 签名重建、每帧一次详情、停用释放与迟到回调、重入停旧实例、多帧位姿、上游常量等价）；旧锚点两处配合改动：`tests/frame-hot-path.test.js` 切片终点 → `\nvar shelfManagerDefault = makeShelfManager();`，`tests/playback-rate-sleep-timer.test.js` 启动链断言放宽。真机验证：详情 group 相机空间偏移 `(0.543,-0.089,-4.986)` 在两组不同相机位姿下保持不变（位置真跟拍）、详情每帧一次、切档零 `window` error、舞台正常出大卡 + 详情面板。全量 Node 回归 **1136/1136**。
- ⚠️ **Release 正文必须用短句**：应用内公告走 `server.js` 的 `normalizeReleaseNotes`，无列表前缀的正文行超过 96 字会被丢弃（列表项放宽到 600 字）。发版时把「更新内容」写成每条不超过约 90 字的短句，避免功能说明被静默吞掉。

## 已并入 v2.0.7 的修复：更新公告解析漏显

- `server.js` 的 `normalizeReleaseNotes` 曾丢弃超过 96 字的整行，导致较长功能说明被静默吞掉；已放宽列表条目上限到 600 字并让任意 Markdown 标题都按结构跳过。`tests/update-release-notes.test.js` 4→8 例。**未单独开版本，已随 `v2.0.7` 一起发布。**

## v2.0.6 常用控制提到主界面 + 输出设备选择

- 发布版本从 `2.0.5` 提升为 `2.0.6`；五处版本钉一起动。安装身份、数据目录与自动更新线路不变。**这一版把"主界面快捷面板"与"输出设备选择"两批改动合成一次发布**（前者曾单独准备但未发布，没有单独的 2.0.6 tag）。
- **主界面音量弹层扩成快捷面板：** 以前 `#volume-control` 的 `.volume-popover` 只有音量滑杆与数值（154×42 的小药丸），现在是一个多行面板，直接内嵌两组常用设置与两个开关——
  - **速度**（`#main-rate-seg`，六档 0.5×–2.0×）、**睡眠**（`#main-sleep-seg`，关/15/30/60/本曲）、以及 **无缝**（`#main-gapless-btn`，`toggleGaplessSetting()`）与 **均衡**（`#main-replaygain-btn`，`toggleReplayGainSetting('enabled')`）。
  - **画质档位不进主界面弹层**：它只在 DIY 高级面板的 `#performance-quality-seg`。弹层里三组一行会挤到 274px 宽之外，且画质是"调一次就不动"的设置，日常用的是速度与睡眠。（首次实现曾把画质也放进来，按反馈移除；测试用 `doesNotMatch(/main-quality-seg/)` 与 `doesNotMatch(/data-main-quality/)` 钉住它不会再回来。）
  - 这些快捷项改的仍是各功能**唯一的设置状态**（`playbackRateSetting` / `sleepTimerState.mode` / `gaplessSettings.enabled` / `replayGainSettings.enabled`），不是副本；`updateMainQuickControls()` 回填选中态，并由 `updatePlaybackRateControls()` / `updateSleepTimerControls()` / `updateReplayGainControls()` / `updateGaplessControls()` 各自在末尾回填一次，所以主界面与设置面板**双向同步**。
  - 事件绑定 `bindMainQuickControls()` 挂在弹层容器上，用 `[data-main-rate]` / `[data-main-sleep]` 两组 `data-*` 做事件委托（**不是内联 `onclick`**），启动时在 `initSleepTimerControls()` 之后调用一次。
  - **放置约束：** `updateMainQuickControls` / `bindMainQuickControls` 定义在 `bindVolumeControls` **之后**（`function toggleVolumePanel(e) {` 是 `tests/playback-rate-sleep-timer.test.js` 的切片终点，新代码放它前面会被切进切片）；`bindMainQuickControls()` 的启动调用加在 `initSleepTimerControls();` 与 `initPluginRuntime();` 之间。
  - CSS：`.volume-popover` 从定高药丸改成 `flex-direction:column` 的 `width:274px` 面板；`.volume-control::before` 悬停桥高度提到 210px（否则从按钮滑到多行面板顶上会中途关闭）；新增 `.volume-row` / `.vq-row` / `.vq-label` / `.vq-seg` / `.vq-toggle` 规则；`#volume-slider` 从定宽 92px 改成 `flex:1`。
- **输出设备选择：** 设置面板新增折叠区「输出设备」（`fx-outputdevice-fold`），下拉列出所有 `audiooutput` 设备，首项恒为「系统默认」（deviceId 空串）。**关键约束：必须用 `AudioContext.setSinkId()`，不是元素级 `audio.setSinkId()`**——本播放器的声音被 `MediaElementSource` 拉进 WebAudio 图（`deck.source → deck.gain → analyser → … → gainNode → audioCtx.destination`），输出从 `audioCtx.destination` 出来，元素级改不动它；测试用 `doesNotMatch(/\.el\.setSinkId\(|audio\.setSinkId\(/)` 钉住。设备设置在 `initAudio()` 建好图之后（`gainNode.connect(audioCtx.destination)` 之后）与用户改选择时各应用一次；设备列表用 `navigator.mediaDevices.enumerateDevices()`，无 label 时按出现顺序兜底成「输出设备 N」；`devicechange` 事件（插拔耳机/切蓝牙）会重新枚举。设置存独立键 `mineradio-output-device-v1`（JSON `{deviceId, label}`），重启后设备不在列表时补一条「（当前不可用）」提示项而不是静默落错。
- 验证：`tests/playback-rate-sleep-timer.test.js` 扩到 19 例（主界面内嵌快捷项、画质不在弹层、唯一设置状态互相回填、输出设备走 `AudioContext.setSinkId`、设备列表首项与筛选、选择落盘与 `setSinkId` 调用、持久化键登记）；全量 Node 回归 `1107/1107` 通过。**浏览器里真实验证过**：主界面点「1.5×」→ `playbackRateSetting` 变 1.5 且设置面板同档同步；点「15」→ `sleepTimerState.mode` 变 `15`；输出设备下拉在真实机器上列出了 Realtek 扬声器 / NVIDIA HDMI / 通信设备等，`AudioContext.setSinkId` 支持检测为 `true`。

## v2.0.5 播放速度与睡眠定时

- 发布版本从 `2.0.4` 提升为 `2.0.5`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流默认 tag）一起动。安装身份、数据目录与自动更新线路保持不变。
- **播放速度（倍速）：** 新增设置折叠区「播放速度」（`public/index.html` 的 `fx-playbackrate-fold`），六个档位 `0.5× / 0.75× / 1.0× / 1.25× / 1.5× / 2.0×`。`playbackRate` 是元素级属性，**必须写进两个 deck 的音频元素**（`applyPlaybackRateToDecks`）——交叉 / 无缝接管的下一首可能落在另一个 deck 上，只写全局 `audio` 会让下一首突然回到 1×；`playLocalQueueItem` 的原生装载路径在 `applyVolumeToAudio()` 之后补一次。音高保持交给浏览器默认的 `preservesPitch`。**时间轴不需要换算**：渲染层读 `audio.currentTime` 的消费方（歌词高亮、舞台歌词、节拍分析、进度、媒体会话）拿到的都是已按 rate 缩放过的曲目时间轴，与歌词 / beatmap 时间戳同轴；唯一按墙钟外推的 `public/desktop-lyrics.html` 早已按 payload 里的 `rate` 换算。设置存独立键 `mineradio-playback-rate-v1`（JSON `{rate}`），**绝不写进视觉预设 `fx`**。
- **睡眠定时：** 新增设置折叠区「睡眠定时」（`fx-sleep-fold`），五档 `关闭 / 15 分 / 30 分 / 60 分 / 播完本曲`。分钟档排一个 `setTimeout`，到点走既有 `fadeOutAndPauseAudio()`（淡出后暂停），不改变播放模式、不动队列；`播完本曲` 不排墙钟定时器，在曲目 `audio.onended` 里结算（`settleSleepTimerOnTrackEnded`），**排在 `stopAfterCurrentTrack` 之前**——到点直接 `stopPlaybackAfterCurrentTrack()`，不接下一首。设置存独立键 `mineradio-sleep-timer-v1`；重启只恢复模式，分钟档从整段重新计时（倒计时本身不持久化）。
- **持久化键登记：** 两个新键同时登记进 `PERSISTENT_UI_STATE_KEYS`（app.js）、`desktop/preload.js` 的 `PERSISTENT_UI_STATE_KEYS`、`desktop/main.js` 的 `DESKTOP_UI_STATE_KEYS`。
- **放置约束（别挪错）：** 两个功能都归 `fxPanelTargetForNode` 的 `'advanced'` 链；`organizeFxPanel` 的强制展开清单在 `fx-gapless-fold` 与 `fx-volume-fold` 之间插入两个新 id；两个折叠区在 `public/index.html` 里排在 `fx-gapless-fold` 与 `fx-eq-fold` 之间（保住 `fx-volume-fold < fx-gapless-fold < fx-eq-fold` 这条既有断言）；初始化 `initPlaybackRateControls(); initSleepTimerControls();` **必须排在 `if (LOCAL_ONLY_MODE) scheduleSavedLocalMusicFolderRestore(700);` 之后**，否则会打红 `tests/auto-playback-startup.test.js` 的启动链正则。
- 验证：新增 `tests/playback-rate-sleep-timer.test.js` 13 例（倍速归一化、双 deck 写入、独立键落盘、展示文本、睡眠模式归一化、分钟档到点淡出暂停、播完本曲不排定时器且曲终结算、关闭清定时器、面板结构、归类与展开清单、初始化顺序、onended 优先级），并同步修 `tests/gapless-crossfade.test.js`（强制展开清单字面量）与 `tests/playback-queue-power.test.js`（onended 里 200→420 字窗口）被改动的断言；全量 Node 回归 `1101/1101` 通过。

## v2.0.4 同时监控多个音乐目录

- 发布版本从 `2.0.3` 提升为 `2.0.4`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流默认 tag）一起动。安装身份、数据目录与自动更新线路保持不变。
- **曲库从单根升级为多根：** 可以同时监控多个音乐文件夹，曲库是它们的并集。新增设置面板折叠区「音乐文件夹」（`public/index.html` 的 `fx-library-fold`），列出已监控目录并支持逐个「移除」；「添加」复用既有的文件夹选择流程。
- **导入变成追加语义：** 以前选第二个文件夹会覆盖第一个（单根标量键 `mineradio-local-library-folder-v1`），现在并入已监控列表。新增数组键 `mineradio-local-library-folders-v1` 作为唯一权威，旧安装的标量根自动迁移成单元素列表；旧标量键保留为"主根镜像"，保证任何未改多根的旧读取路径仍拿到合理主根。
- **恢复逐根取回再合并：** `restoreSavedLocalMusicFolder` 改为对每个根分别取回文件（SQLite 交接件 → 旧快照刷新 → 全量扫描），再一次性合并成一个曲库；某个根取不到就从设置里摘掉，其余根照常恢复，全都取不到才算失败。后台增量校验也逐根跑。
- **监控与自动同步按根隔离：** watcher 的根列表 IPC 本来就是数组，渲染层现在把整个列表交出去（`localLibraryWatchRoots`）；一个目录变化只重扫那一根，`applyLocalLibraryAutoSync` 只对属于该根的歌做差异，别的根原地保留。索引仍按根保存，绝不把合并后的整库写进某一个根。
- **备份接多根：** 导出写全部根，导入逐根判在本机在不在（在的用探回路径、不在的当场让用户重选，取消则整体放弃），歌单 / 收藏按各自根重挂。
- **播放会话记住歌曲所属的根**，多根恢复时只要会话根属于当前任一监控根即放行，不再因歌曲落在非主根而丢续播。
- 验证：新增 `tests/local-library-multi-root.test.js` 12 例（列表追加去重移除、旧标量迁移、标量镜像、根归属不越界、监控按列表、就地合并只动本根、导入追加语义、恢复逐根合并、备份多根、播放会话、设置面板、持久化键登记），并同步修 `tests/gapless-crossfade.test.js` 与 `tests/local-library-categories.test.js` 被折叠区 / 分组盖章改动的断言；全量 Node 回归 `1088/1088` 通过。

## v2.0.3 SSA 歌词与发布链路加固

- 发布版本从 `2.0.2` 提升为 `2.0.3`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流默认 tag）一起动。安装身份、数据目录与自动更新线路保持不变。
- **SSA 歌词补齐：** 本地扫描、文件导入、同名歌词候选与 MIME 映射均识别 `.ssa`。SSA 与 ASS 共用解析器和标准化来源 `ass`；解析器按 `Format:` 动态定位 `Start` / `End` / `Text`，兼容 SSA v4 的首列 `Marked` 与 `Dialogue: Marked=0,...`。
- **发布目标改为单一显式入口：** 构建步骤使用 `npm run build:win -- --publish never`，不再让 electron-builder 隐式创建 Release；上传步骤枚举同 tag Release，无记录时创建一个草稿、恰有一个时复用、超过一个时停止并要求人工处理，不自动删除任何 Release。
- **重复执行保持幂等：** 同 tag 的工作流由 concurrency 串行化，`gh release upload --clobber` 替换同名资产。`GH_TOKEN` 只交给显式 Release 管理步骤，不进入构建步骤。
- **工作流与清单格式更新：** `actions/checkout` / `actions/setup-node` 升到 v5；SHA256 清单通过 `WriteAllText` 写成 LF 行尾、无 BOM 的 UTF-8，不再使用 `Out-File`，`tr -d '\r'` 的时代结束。
- 验证：SSA 定向回归、发布工作流回归、版本一致性、语法检查与全量 Node 回归均通过；全量结果为 `1076/1076`。

### 发布记录（v2.0.3）

- 单分支 `codex/release-v2.0.3`，两个提交：`30b3ba5 chore(release): prepare v2.0.3` 与 `5bae4cf fix(release): write checksum into dist`。PR [#73](https://github.com/oirge/Mineradio/pull/73) 用 merge commit 合入 `main`（合并提交 `d576231`），PR [#74](https://github.com/oirge/Mineradio/pull/74) 再合 `5bae4cf`（合并提交 `44b39d5`）；`Verify` run `34443758418` / `34443829972` 过分支、`34444003101` 过 `main`，均通过。
- annotated tag `v2.0.3` = tag object `ac634a30ae3eb64c0bbe61ff5b1ba5c7391968e9`，指向 release commit `30b3ba5f64d1afc01c93e05f2bf48893fc8a7845`，tagger 时间 `2026-09-10T05:49:32Z`；GitHub API 复验该提交是 `origin/main` 祖先。
- **第一次 `Build and Release`（run `34442721960`）失败，卡在「Upload release assets」**：`Generate SHA256 checksums` 步骤里 `cd dist` 之后用裸相对名 `Mineradio-oirge-$version-SHA256SUMS.txt` 落盘，.NET 的当前工作目录与 PowerShell 位置不一致，清单没写进 `dist`，上传前的 `Test-Path` 于是抛「待上传资产缺失：dist/Mineradio-oirge-2.0.3-SHA256SUMS.txt」。`5bae4cf` 改成 `Join-Path (Get-Location)` 并加回归断言后重跑成功。
- `Build and Release` run `34444159148` 成功（`06:11:57Z` 起 `06:14:25Z` 止，2 分 28 秒），Windows x64 NSIS 在 GitHub Actions 远程构建。本轮没有在本机启动 Electron、没有关闭或重启正在使用的 Mineradio，也没有执行安装包。
- **这一版没有出现 electron-builder 的双草稿。** 工作流改成显式管理后，构建步骤带 `--publish never` 不再隐式建 Release，上传步骤只在「同 tag 无 Release」时创建一个草稿并复用；`gh release list` 复验 v2.0.3 只有一个 Release。
- 正式发布 Release `386043356`，标题 `Mineradio v2.0.3：SSA 歌词与发布链路加固`，`published_at` `2026-09-10T06:22:41Z`，非 draft / 非 prerelease；`releases/latest` 已复验指向 `v2.0.3`。
- 四项资产全部回下载到系统临时目录复算：

| 资产 | 字节 | SHA256 |
| --- | ---: | --- |
| `Mineradio-oirge-2.0.3-Setup.exe` | 102617620 | `3f3527dc7bd8c1d158fcfe57aab159c5ddf1addbacbc8ebc1db6aaf73494eb60` |
| `Mineradio-oirge-2.0.3-Setup.exe.blockmap` | 106795 | `c232dc214aae1eeb1d8a39d1a362717de99f28a78f53ffd9859248878baaa5e2` |
| `Mineradio-oirge-2.0.3-SHA256SUMS.txt` | 282 | `90c39e20ffff1352f6666384a00096125dbcdf1a3bd0150f129955c094c19ad5` |
| `latest.yml` | 359 | `0fb332de686523aea018dda0f111f9b038dab324382a81f9b3742296ccd3c43c` |

- 三路校验全部通过：GitHub API 的四个 `digest` 与本机 SHA256 逐字相同；SHA256 清单内安装器 / blockmap / `latest.yml` 三条全部匹配；`latest.yml` 的 `version` / `path` 为 `2.0.3` / `Mineradio-oirge-2.0.3-Setup.exe`，`files[0].size` `102617620` 与安装器字节数相同，文件项与顶层 SHA512 都是 `7Eps3b5zVEHgZOcbJVrl+gegYcBtNmuqtsPmMfWkcrXBGtGv3oEWZDzJCqyFjCAdeAUud74VuP3S26UoI3HvXA==`，与本机复算一致；`releaseDate` `2026-09-10T06:14:07.072Z`。
- **`SHA256SUMS.txt` 的 CRLF 遗留这一版修掉了**：清单 282 字节、3 行、LF 行尾、无 BOM，`sha256sum -c` 在 LF 环境下可直接跑，不再需要 `tr -d '\r'`。
- 资产记录分支 `docs/release-assets-v203-fix`（本条记录自己就在这个分支上，PR 与合并提交号下一版补记）。这个分支除了回填 v2.0.3 资产，还顺手修复了 `RELEASE.md` 自 v1.2.61 起被损坏的编码与下方历史小节，并给 `Verify` 加了文档编码门禁，详见 PR 描述。

## v2.0.2 全屏切换更顺滑与预设构图修复

- 发布版本从 `2.0.1` 提升为 `2.0.2`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流默认 tag）一起动。本版只做性能过渡、视觉构图与回归修复，不改安装身份、数据目录、播放逻辑、歌词主逻辑、预设顺序或自动更新线路。
- **全屏原生路径对齐上游关键行为：** 进入全屏前先按目标显示器 `setBounds` 铺满，再 `setFullScreen(true)`；退出时记录进入前所在显示器，`leave-full-screen` 后 50ms 按该显示器恢复窗口边界。这样 Windows 原生动画不用同时拉伸窗口和 WebGL backing buffer，跨屏退出也不会跳回主屏。
- **全屏遮罩期间降载：** 主渲染循环暂停；重复 resize 合并为下一帧视口刷新；DIY 区布局、浮动面板、手绘画布、玻璃 displacement map 等工作挂起，回亮前一次性补齐并同步刷新渲染缓冲。回亮仍保留 320ms 硬上限，resize 风暴不能把遮罩无限顺延。
- **启动期播放回归修复：** `fullscreenTransitionState` 在 `public/app.js` 后半段初始化，而启动早期搜索布局可能触发 `scheduleGlassDisplacementMapUpdate()`。抑制函数现在对未初始化状态安静返回 false，避免异常打断渲染层脚本和播放事件绑定。
- **视觉侧修复：** 安魂预设骷髅模型缩放为 `2.00`、歌单架组合缩放 `2.25`，位置居中；歌词不再绑定嘴部，保持舞台中心；歌单 / 详情采用常规预设与紧凑构图之间的中档位置。预设 8 的 `meteorSensitivity` 从 `0.3` 提到 `0.4`，双 deck 音频下落点触发更接近上游观感。
- 全量 Node 回归 `1070/1070` 通过（新增 / 扩展全屏过渡、窗口行为、启动期防护、布局夹具与预设 8 参数测试）；`node --check desktop/main.js public/app.js desktop/overlay-preload.js server.js` 与 `git diff --check` 全清。按用户要求，本轮不在本机启动 Electron、不杀用户进程；Windows 安装包交给 GitHub Actions 远程构建。

### 发布记录（v2.0.2）

- 单分支 `codex/release-v2.0.2`，两个提交：`560fbde fix: smooth fullscreen transitions and preset layouts` 与 `0305d2d chore(release): 2.0.2`。PR [#71](https://github.com/oirge/Mineradio/pull/71) 用 merge commit 合入 `main`，合并提交 `ade04c6`；两路 `Verify` run `34195700003` / `34195731449` 均通过。
- annotated tag `v2.0.2` = tag object `d08d5d9e414b8e28564e14e04ffb423b80cec8dc`，指向 release commit `0305d2d792bc9084defe225e788ad52bf64e3e56`；GitHub API 复验该提交是 `origin/main` 祖先。
- `Build and Release` run `34195967333` 成功（2 分 25 秒），Windows x64 NSIS 在 GitHub Actions 远程构建。本轮没有在本机启动 Electron、没有关闭或重启正在使用的 Mineradio，也没有执行安装包。
- electron-builder 的双草稿再次复现：完整 Release `384498028` 有四项资产，重复草稿 `384498029` 只有 blockmap。只删除不完整的 `384498029`，未触碰 git tag。
- 正式发布 Release `384498028`，标题 `Mineradio v2.0.2：全屏切换更顺滑`，`published_at` `2026-09-08T06:47:32Z`，非 draft / 非 prerelease；`releases/latest` 已复验指向 `v2.0.2`。
- 四项资产全部回下载到系统临时目录复算：

| 资产 | 字节 | SHA256 |
| --- | ---: | --- |
| `Mineradio-oirge-2.0.2-Setup.exe` | 102618746 | `9053f328c26e7a73762c20c1d2a5cf3652f1fd19c445e62117f75d2432aa8d66` |
| `Mineradio-oirge-2.0.2-Setup.exe.blockmap` | 106802 | `d08a0cff97fb2bb86f1fa57c29ca04ee3b40e62edfc8e22a382181fa05c8ffe1` |
| `Mineradio-oirge-2.0.2-SHA256SUMS.txt` | 285 | `1a52bcb97129db397bbec3692cb1e202f1d102c735adcff35fd01735ecafbed8` |
| `latest.yml` | 359 | `b1a52159290afe5d4c1ab63d18d7a5dcec76c8d8da184595f974a9603fe345cf` |

- 三路校验全部通过：GitHub API 的四个 `digest` 与本机 SHA256 逐字相同；SHA256 清单内安装器 / blockmap / `latest.yml` 三条全部匹配；`latest.yml` 的 `version` / `path` 为 `2.0.2` / `Mineradio-oirge-2.0.2-Setup.exe`，`files[0].size` `102618746` 与安装器字节数相同，文件项与顶层 SHA512 都是 `zwzy2UEeCE+2O3ZCdj9jtPWd3IXI8gOiPun8e87K2Agjkq+jJhB9amSPZo00iCeysiqYnL3KbF2AhYwqoPuOvA==`，与本机复算一致；`releaseDate` `2026-09-08T06:46:16.945Z`。

## v2.0.1 安魂与壁纸版回响切换不再漏透明

- 正式发布版本从 `2.0.0` 提升为 `2.0.1`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流默认 tag）一起动。走 patch 是因为这一版只修缺陷、不加功能、不改视觉参数。
- **起因是用户报告「视觉预设安魂也有 bug」；上一轮已确认预设 8 切换时会短暂透明。** 两个症状同属一层交接问题：`animate()` 一看到预设 6/8 就立即收起主粒子，但安魂点云还要异步加载再淡入，预设 8 的 iframe 壁纸层也要逐帧淡满；透明 Electron 窗口在这段空档里会露出桌面。
- 修法是给专属层补 opaque 判定：`isSkullParticleLayerOpaque()` 要求点云存在、可见且 `skullParticleOpacity >= 0.99`；`MineradioSonicWorkshop.isOpaque()` 要求壁纸层 `opacity >= 0.99`。主循环统一按 `particleLayersVisible` 交接，资产加载失败时主粒子不让位。
- 预设 8 的 `#sonic-workshop-layer` 去掉 CSS `opacity` 过渡，淡入只由模块逐帧驱动，避免两层动画叠加；`body.sonic-workshop-active` 也等壁纸盖住后再加、切走当帧即移除。
- 全量 Node 回归 `1065/1065` 通过，新增 `tests/visual-preset-layer-handoff.test.js` 并扩展 `tests/sonic-workshop-preset.test.js`；`node --check` 与 `git diff --check` 全清。按用户要求不启动本机 Electron、不关闭或重启正在使用的播放器；Windows 安装包交给 GitHub Actions 远程构建。

### 发布记录（v2.0.1）

- 单分支 `codex/release-v2.0.1`，两个提交：`11b7581 fix: 视觉预设 6/8 切换不再漏透明` 与 `f066344 chore(release): 2.0.1`。PR [#69](https://github.com/oirge/Mineradio/pull/69) 用 merge commit 合入 `main`，合并提交 `b9f3441`；两路 `Verify` run 均通过。
- annotated tag `v2.0.1` = tag object `8082f4862df70e2c7a084ffc327cbc92e0e5b7fb`，指向 release commit `f066344230b9d5cbf5244a3999bf96f362352518`；该提交是 `origin/main` 的祖先。
- `Build and Release` run `34096067323` 成功（2 分 22 秒），Windows x64 NSIS 在 GitHub Actions 远程构建。按用户要求本轮没有在本机启动 Electron、没有关闭或重启正在使用的 Mineradio，也没有执行安装包。
- electron-builder 的双草稿再次复现：完整 Release `383904444` 有四项资产，重复草稿 `383904446` 只有安装器与 `latest.yml`。只删除不完整的 `383904446`，随后复验 git tag 仍是 annotated tag object `8082f486…`。
- 正式发布 Release `383904444`，标题 `Mineradio v2.0.1：安魂与回响切换不再透明`，`published_at` `2026-09-07T07:37:06Z`，非 draft / 非 prerelease；`releases/latest` 已复验指向 `v2.0.1`。
- 四项资产全部回下载到临时目录复算：

| 资产 | 字节 | SHA256 |
| --- | ---: | --- |
| `Mineradio-oirge-2.0.1-Setup.exe` | 102616401 | `83c2271a0538bba1880190d357b693e9f6dedc035ef01b0990ec098f8331ecec` |
| `Mineradio-oirge-2.0.1-Setup.exe.blockmap` | 106744 | `2720780ccb16f1a8e9c192e6b8fcc41dba945e7db76bd89aa40aff589c67d8e9` |
| `Mineradio-oirge-2.0.1-SHA256SUMS.txt` | 285 | `3ccf620ab6171e7e12dcc589a213dd55498ccbf5cfc4cc6c6605ad215731ddea` |
| `latest.yml` | 359 | `525b0e9b54a732417131067e2106992d27cd45c97c0e859696a3efbe112701db` |

- 三路校验全部通过：GitHub API 的四个 `digest` 与本机 SHA256 逐字相同；SHA256 清单内安装器 / blockmap / `latest.yml` 三条全部匹配；`latest.yml` 的 `version` / `path` 为 `2.0.1` / `Mineradio-oirge-2.0.1-Setup.exe`，`files[0].size` `102616401` 与安装器字节数相同，文件项与顶层 SHA512 都是 `ajQrS2ApcXEDnRcQPI1Np9FRRfwXC9wWiguIWR+1aolv+3Xs4bC/nckOHcIqBp4xm06Fh2pH5ezISzTyFwJOoA==`，与流式复算一致；`releaseDate` `2026-09-07T07:35:56.169Z`。
- `SHA256SUMS.txt` 的 CRLF 遗留仍在：285 字节、3 个 `\r`、无 BOM。这个格式问题不影响 Windows 更新与 GitHub API digest，本轮不顺手改工作流。
- GitHub Actions 给 `actions/checkout@v4` / `actions/setup-node@v4` 留了一条 Node.js 20 deprecated、强制转 Node.js 24 的 annotation，构建仍成功；后续可独立升级 action major，不和本次视觉修复混在一起。

## v2.0.0 视觉预设切换与读档恢复一致

- 正式发布版本从 `1.10.0` 提升为 `2.0.0`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流默认 tag）一起动。major 版本号由用户明确指定，数据 schema、安装身份与界面没有重置。
- **起因是用户报告「视觉预设切换有明显异常」。** 现场不是预设 7/8 的渲染器再次坏掉：面板里点选、当场切换、写入存档都正常，异常出现在播放器重启和布局恢复之后。
- **根因是持久化读取范围停在旧时代。** `readSavedPlaybackVisualPreset()` 与 `readSavedLyricLayout()` 都写死 `clampRange(..., 0, 6)`，而当前 `presetMeta` 已有 9 项、合法索引是 `0..8`。所以启动读档时 7/8 必然截成 6；`normalizeFxArchiveSnapshot()` 却已经按 `presetMeta.length - 1` 读取，视觉存档导入当场正确、下次启动又错误，三条恢复链得出不同答案。
- **修法是把索引归一化收口。** 新增 `maxVisualPresetIndex()` 与 `normalizeSavedVisualPreset(raw)`，启动阶段 `presetMeta` 还没执行时用 `VISUAL_PRESET_BOOT_MAX_INDEX = 8`，初始化完成后改用 `presetMeta.length - 1`；播放视觉读档、布局读档、用户视觉存档三条路径全部调用同一个入口。
- **旧存档兼容规则没动。** `preset === 3` 且 `visualPresetSchema !== 'skull-preset-v2'` 时继续迁移到 5；非法负数、过大索引和非数字仍按原有夹取语义处理。启动期上限与 `presetMeta` 数量由测试交叉核对，后续再加预设却忘记同步会直接判红。
- `setPreset()` 与 `saveLyricLayout()` 本来就按 `presetMeta.length - 1`，预设 7/8 的 `onPresetChange` 接线、启动恢复、播放态切换与 Home 预览也逐条复核过，没有第二处把它们覆盖回 6。本轮不动 shader、iframe、GPU、颜色、相机、转场或 UI。
- 全量 Node 回归 `1063/1063` 通过（v1.10.0 基线 `1058`，新增 `tests/visual-preset-persistence.test.js` 5 例），`node --check` 与 `git diff --check` 全清。按用户要求不启动本机 Electron、不关闭或重启正在使用的播放器；Windows 安装包交给 GitHub Actions 远程构建。

### 发布记录（v2.0.0）

- 单分支 `codex/release-v2.0.0`，两个提交：`9ab071e fix: 修复视觉预设 7/8 读档后被截回 6` 与 `ac242db chore(release): 2.0.0`。PR [#67](https://github.com/oirge/Mineradio/pull/67) 用 merge commit 合入 `main`，合并提交 `4127d22`；两路 `Verify` run `34078239457` / `34078268287` 均通过。
- annotated tag `v2.0.0` = tag object `f51c2a9b6d1f485c6a4b806e044a06097694ba09`，指向 release commit `ac242db66acab59488e8146ad954b1785986ee21`；该提交是 `origin/main` 的祖先。
- `Build and Release` run `34078489791` 成功（2 分 23 秒），Windows x64 NSIS 在 GitHub Actions 远程构建。用户要求后台测试不影响电脑，所以本轮没有在本机跑 electron-builder、没有启动 Electron、没有安装或执行下载回来的安装包。
- electron-builder 的双草稿第十三次复现：完整 Release `383806967` 有四项资产，重复草稿 `383806968` 只有安装器与 `latest.yml`。只删除不完整的 `383806968`，随后复验 git tag 仍是 annotated tag object `f51c2a9…`。
- 正式发布 Release `383806967`，标题 `Mineradio v2.0.0：视觉预设切换不再回退`，`published_at` `2026-09-07T03:11:12Z`，非 draft / 非 prerelease；`releases/latest` 已复验指向 `v2.0.0`。
- 四项资产全部回下载到临时目录复算：

| 资产 | 字节 | SHA256 |
| --- | ---: | --- |
| `Mineradio-oirge-2.0.0-Setup.exe` | 102617004 | `44f22bbcf1b1eef716ddb62bdec5dc6a675413c3670b12eb5d0f0114b402448f` |
| `Mineradio-oirge-2.0.0-Setup.exe.blockmap` | 106805 | `41f79c259d2076658e8d4a748c966a87475ecf29e996bda0f18c2fe70c3a6547` |
| `Mineradio-oirge-2.0.0-SHA256SUMS.txt` | 285 | `c60f1d4d83ffbd7977b80d51209a4f53e094660ecdeeeb9ee27171877fd1a317` |
| `latest.yml` | 359 | `95f664717f1ac1101199d9f56ebd1810a3d07a83351fd8ea3442602936d7cbc6` |

- 三路校验全部通过：GitHub API 的四个 `digest` 与本机 SHA256 逐字相同；SHA256 清单内安装器 / blockmap / `latest.yml` 三条全部匹配；`latest.yml` 的 `version` / `path` 为 `2.0.0` / `Mineradio-oirge-2.0.0-Setup.exe`，`files[0].size` `102617004` 与安装器字节数相同，文件项与顶层 SHA512 都是 `tZl2DLkMwhFPLipgh2vmu6E7JG6phn/xaKq7GzYx1fUDw9zjr3uQnWu8E9fhjBulKj1OKoo0QzpzCYGzY3hIAA==`，与流式复算一致；`releaseDate` `2026-09-07T03:08:32.753Z`。
- `SHA256SUMS.txt` 的 CRLF 遗留仍在：285 字节、3 个 `\r`、无 BOM。这个格式问题不影响 Windows 更新与 GitHub API digest，本轮不顺手改工作流。
- GitHub Actions 给 `actions/checkout@v4` / `actions/setup-node@v4` 留了一条 Node.js 20 deprecated、强制转 Node.js 24 的 annotation，构建仍成功；后续可独立升级 action major，不和本次视觉修复混在一起。
- 资产记录分支 `codex/docs-release-assets-v200`（本条记录自己就在这个分支上，PR 与合并提交号下一版补记）。

## v1.10.0 二创版与原项目可同时安装、同时运行

- 正式发布版本从 `1.9.3` 提升为 `1.10.0`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流默认 tag）一起动。走 minor 是因为安装身份整套换掉，升级路径肉眼可见地变了（新目录、新开始菜单项、装完多一个弹窗）。
- **用户的一句话：「让我这个本地播放器和原项目的播放器可以同时使用互不影响」**，两条决定是用户拍的：命名走「Mineradio 二创」；新安装器检测到老身份就提示并卸载。承诺过「应用内界面文案和视觉不动、数据目录不动、曲库设置不丢」，这一版全部守住。
- **根因是安装身份逐字节撞车。** 拉下原项目 `XxHuberrr/Mineradio` 的 `package.json` 核过：他们现在是 `v2.1.0`，`appId` `com.mineradio.desktop`、`executableName` `Mineradio`、`shortcutName` `Mineradio`、`artifactName` `Mineradio-${version}-Setup.${ext}` —— 和本仓库改之前一模一样。同一个 `appId` 推出同一个 NSIS 卸载 GUID `9733721a-009e-52bc-b705-49059cd80258`，Windows 眼里就是一个软件。运行期隔离早由 `desktop/instance-isolation.js` 做完（userData `%APPDATA%\Mineradio-oirge`、单实例锁、AppUserModelId、HTTP 端口、WE 临时目录、更新目录全按 profile 分开），所以只动安装身份：`appId` `com.mineradio.desktop.oirge`、`productName` / `nsis.shortcutName` `Mineradio 二创`、`win.executableName` `Mineradio-oirge`、安装包 `Mineradio-oirge-${version}-Setup.exe`、默认目录 `D:\Mineradio-oirge`。`desktop/main.js` 的 `APP_NAME` + `PRIMARY_PROFILE_ID` 是数据地址，一个字没动；显示身份另开 `APP_DISPLAY_NAME`。
- **旧安装检测的门禁改了两次，第二次是被原项目的仓库逼的。** 第一版按「`DisplayVersion` 以 `1.` 开头 + 目录里有 `.mineradio-install-root`」判断。随后把原项目的 `build/installer.nsh` 和 Release 列表也拉下来核：**原项目写同一个安装标记，而且发过 `v1.1.1`**，两道门都拦不住。唯一可靠的区分是 electron-builder 按 `publish` 配置写进 `resources\app-update.yml` 的发布源 —— 本机 `D:\Mineradio\resources\app-update.yml` 第一行就是 `owner: oirge`，原项目那份是 `owner: XxHuberrr`。现在 `MineradioLegacyInstallIsOurs` 逐行读这个文件比对 `owner: oirge`，版本号不再当门禁。
- **安装根目录在 `HKCU\Software\<GUID>\InstallLocation`**（electron-builder 的 `initMultiUser` 写的，实测 `D:\Mineradio`），卸载记录 `Uninstall\<GUID>` 键下的 `InstallLocation` 才是空的；先读前者，再退到 `DisplayIcon` 反推。
- **重读时揪出一个会让弹窗永远不出现的 bug。** 「新目录是否嵌在旧目录里」原来直接拿 `D:\Mineradio` 当 `$INSTDIR` 的前缀比，默认的 `D:\Mineradio-oirge` 会被判成子目录而静默跳过。两边都补上反斜杠再比（`D:\Mineradio\` 对 `D:\Mineradio-oirge\`）。静默安装里 MessageBox 被 `/SD` 自动作答、`DetailPrint` 也看不见，这种逻辑此前没有任何办法在真机上核对，所以加了探针：环境变量 `MINERADIO_INSTALLER_LEGACY_PROBE=<文件>` 存在时，每一道门的结论追加写入该文件（`legacy=absent / no-marker / not-ours / nested / prompt / declined / uninstall`），不设就什么都不写。
- **叶子名是 `Mineradio` 的目录一律改到旁边**（`MineradioNormalizeInstallDir`：`D:\Mineradio` → `D:\Mineradio-oirge`）。旧版 1.9.3 的卸载器是 electron-builder 默认的 `RMDir /r $INSTDIR`，嵌进去会被连带删掉；原项目的卸载器虽然是逐文件删，但也没理由住进去。没有 D 盘时 `MineradioUsePreferredInstallDir` 也会把 electron-builder 的默认目录归一化到专用叶子名 —— 它的默认叶子名 `APP_FILENAME` 目前恰好等于 `productFilename`（源码 `getWindowsInstallationDirName`），专用名靠这个巧合才对得上，现在不再依赖它。
- **升级路径核过：** 应用内更新器 `desktop/update-installer-launcher.js` 启动安装器只带 `--updated`、不带 `/S` 和 `/D=`，所以 1.9.3 客户端更新时会看到完整安装界面（新默认目录 `D:\Mineradio-oirge`）和那个弹窗；`server.js` 的 `pickReleaseAsset` 按 `.exe` 后缀选资产、`compareVersions` 按数值逐段比，`1.10.0 > 1.9.3` 成立，新安装包名也认得出来。原项目的安装器走 electron-builder 默认的按镜像名结束 `Mineradio.exe`，碰不到 `Mineradio-oirge.exe`；我们的按 `Mineradio-oirge.exe` + 安装目录 + 会话精确筛，也碰不到原项目。
- **`build/after-pack.js` 改按 `platformSpecificBuildOptions.executableName` 找 exe**（逐个 `existsSync` 兜底）。本地打包实测 electron-builder 的 `productFilename` 其实也跟着 `executableName` 走（卸载器叫 `Uninstall Mineradio-oirge.exe`），所以这只是不再依赖它的内部约定，不是修故障；`FileDescription` / `ProductName` 跟 `productName`，任务管理器里和原项目分得开。新身份在本机生成的卸载 GUID 是 `423fa7af-3a0d-514c-9fef-ebee5546ae66`，和旧的 `9733721a-…` 不同 —— 这是实测观察值，代码里没有也不该硬编码它。谱面缓存 `D:\MineradioCache\beatmaps` 故意仍与原项目共用，`.tmp` 名带 `process.pid`。桌面快捷方式名对齐 `nsis.shortcutName`；登录项显式 `name: APP_USER_MODEL_ID`，新增 `reconcileStartupEntryPath()` 把指向旧路径的登录项改到新位置。
- **本地打包踩坑：** 这台机器没有 Visual Studio，electron-builder 默认的 `npmRebuild` 会对 `uiohook-napi` 跑 node-gyp 直接失败；它自带 `prebuilds/win32-x64`，本地打包加 `-c.npmRebuild=false` 即可，CI 上有编译器不受影响，仓库配置没改。`npm ci` 装完 Electron 二进制没下下来，要单独 `node node_modules/electron/install.js`（走 `ELECTRON_GET_USE_PROXY=1` + `GLOBAL_AGENT_HTTPS_PROXY`）。
- 无法消除的相互影响（不是缺陷）：全局热键 OS 独占；`uiohook-napi` 鼠标侧键双投；WE 壁纸 / 桌面歌词 / 桌面图标共用 `Progman` / `WorkerW` 宿主。
- 全量 Node 回归 **`1058/1058`** 通过（基线 `1047`，新增 `tests/coexist-with-upstream-install.test.js` 11 例；`tests/github-actions-ci.test.js` 的 blockmap 资产名改成从 `build.nsis.artifactName` 推导）。本地 `electron-builder --win` 真打包 + 静默 E2E：`Setup.exe /S /D=<临时目录>` 装进 `<临时目录>\Mineradio-oirge`，探针记录 `legacy=prompt root=D:\Mineradio version=1.9.3` → `legacy=declined`（静默默认「否」），新卸载入口、开始菜单与桌面快捷方式各自独立，旧安装 `D:\Mineradio` 及其注册表原样未动；随后 `Uninstall … /S /currentuser` 静默卸载，目录、注册表、快捷方式全部清干净。

### 发布记录（v1.10.0）

- 拆成两个 PR，都用**合并提交**合（`--merge`，绝不 squash —— squash 会把发布 tag 从 `main` 的祖先链里挤出去）：[#64](https://github.com/oirge/Mineradio/pull/64) `feat/coexist-with-upstream-install`（提交 `fbca80a`，安装身份整套换掉，`Verify` run `33975036364` 过 PR、`33975131384` 过 push）→ 合并提交 `09b78fc`；[#65](https://github.com/oirge/Mineradio/pull/65) `release/1.10.0-coexist`（两个提交：`9713e04` 把旧安装检测改按发布源判断并修掉嵌套前缀比较，`88b8d75` `chore(release): 1.10.0`，`Verify` run `34001333189` 过 PR、`34001407877` 过 push）→ 合并提交 `c12f3c9`。两个提交都带 `Co-Authored-By` 尾注，都显式传 `-c user.name` / `-c user.email`（仓库没有全局 git 身份）。
- 标注 tag `v1.10.0` = tag object `dd6692c5a540222461eac152732702fd854d7b97`，指向 `c12f3c9`。
- `Build and Release` run `34001414371` 成功（`--ref v1.10.0 -f tag=v1.10.0`，`00:29:27Z` 起 `00:31:58Z` 止，2 分 31 秒）。**electron-builder 的双草稿第十二次复现**：`383415798` 四项资产齐全、`383415799` 只有 `latest.yml` 与安装器两项（两个草稿的 `created_at` 都是 `00:29:12Z`）；删掉资产不全的 `383415799` 后发布 `383415798`（**只删 Release、绝不碰 git tag**，删完用 `git ls-remote --tags origin v1.10.0` 复验 tag object `dd6692c5…` 仍在）。PATCH 时带 `draft=false` + `make_latest=true`，`published_at` `00:32:52Z`，`releases/latest` 复验指向 `v1.10.0`。
- **`draft` 和 `make_latest` 挤在同一次 PATCH 里这回生效了，和 v1.9.1 那条记录不一样。** 区别在参数形式：这轮用的是 `gh api -X PATCH … -F draft=false -F make_latest=true`（`-F` 送类型化值），v1.9.1 那次用的是 `-f`（一律当字符串），返回 200 但 `releases/latest` 没切。所以**规矩不变：发完必须 `gh api repos/oirge/Mineradio/releases/latest` 复查**，不切就用 UTF-8 JSON `--input` 再 PATCH 一次（`make_latest` 写成字符串 `"true"`）。
- **工作流建出来的 Release 标题只有裸版本号 `1.10.0`、正文是 `null`，标题和正文要另外补。** 这一轮补的是 `name` `Mineradio v1.10.0 —— 二创版与原项目可以同时装、同时用` + 一份面向用户的正文（改了什么 / 没法完全隔离的三件事 / 验证 / 下载），走 `node` 生成 UTF-8 JSON 再 `gh api -X PATCH … --input`（正文临时文件放在仓库外的 `D:\tmp`，不进版本库），发完复验 `body` 1581 字符、`name` 已生效、`releases/latest` 仍是 `v1.10.0` 且四项资产在位。
- 四项资产全部回下本机复算核对：

| 资产 | 字节 | SHA256 |
| --- | --- | --- |
| `Mineradio-oirge-1.10.0-Setup.exe` | 102616378 | `7259228b54be8cb061aa6ca819e65a6e882371c6cf0a937969188e4bd5949b05` |
| `Mineradio-oirge-1.10.0-Setup.exe.blockmap` | 106792 | `dc5acdd58d1774c18377d55c618d707105a7c32bb33cc60c758a3fa59ff4676d` |
| `Mineradio-oirge-1.10.0-SHA256SUMS.txt` | 287 | `e38bcc027f081f405a0d49742fb5d89547ad1dc0fe27a942a9cc406a4b6c5883` |
| `latest.yml` | 362 | `2ce38be09a010550c2d14bf0295cc2cfab3a5624641858d3cce34514a592ea61` |

- 三路复验都过：① API 资产清单四项 `state: uploaded`，四个 `digest` 与本机 `sha256sum` **逐字相同**、字节数一致；② 清单 `Mineradio-oirge-1.10.0-SHA256SUMS.txt` 里三条（安装器 / blockmap / `latest.yml`）`sha256sum -c` 全中；③ `latest.yml` 的 `sha512` = `R2UJFXt901J63AoiqwGbSujMQYR8nEhzgdaIZ1f4ilkxp17lI4I0UKmLGWBD1HndcLEyzMq7Gg2Fnwl07kCcSg==`（`files[0].sha512` 与顶层 `sha512` 同值）与 `size` = `102616378` 与安装器实测一致（`sha512sum` 的十六进制先 `xxd -r -p` 再 `base64 -w0` 才能和 `latest.yml` 直接比），`releaseDate` `2026-09-06T00:31:38.383Z`。资产名四项全部带 `-oirge`，`latest.yml` 里的 `url` / `path` 也都指向 `Mineradio-oirge-1.10.0-Setup.exe` —— 更新器认的就是这个名字。
- **本机那份打包产物和 CI 的产物字节数不同**（本地 `102318993`、CI `102616378`）。electron-builder 的输出本来就不可复现（Electron 缓存版本、依赖树、压缩时序都参与），这不是异常；能核对的是 CI 那份自身三路自洽，本地那份只用来跑静默 E2E。
- 遗留未修（自 `v1.7.26` 记到现在，本轮仍未动）：`SHA256SUMS.txt` 行尾是 **CRLF**，`sha256sum -c` 直接跑会报 `'…Setup.exe'\r': No such file or directory`，必须先 `tr -d '\r' < Mineradio-oirge-1.10.0-SHA256SUMS.txt > /tmp/sums.lf && sha256sum -c /tmp/sums.lf`。**只是 CRLF、没有 BOM**：清单 287 字节（比上一版多 14 —— 三行文件名各多 `-oirge`、少一处路径差），去掉 3 个 `\r` 正好 284，首字节就是哈希的 `7`。
- 补记前两版的尾巴：v1.9.1 的资产记录分支 `docs/release-assets-v191` → PR [#59](https://github.com/oirge/Mineradio/pull/59) → **合并提交** `ef4a3f0`（记录提交 `0e1eda9`）。**v1.9.3 的资产记录提交 `cc3bb1b` 是直接推到 `main` 的** —— 没走 `docs/release-assets-vXXX` 分支 + PR，违反本仓库自己的规矩（`gh api repos/.../commits/cc3bb1b/pulls` 返回空数组即是证据），这一版改回正轨。v1.9.2 当初整节发布记录都没写，一并补在下面。
- 资产记录分支 `docs/release-assets-v1100`（本条记录自己就在这个分支上，PR 与合并提交号下一版补记）。

## v1.9.3 修掉黑屏与卡顿的进程层根因

- 正式发布版本从 `1.9.2` 提升为 `1.9.3`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流默认 tag）一起动，`tests/version-consistency.test.js` 与 `tests/github-actions-ci.test.js` 各钉一半。走 patch 是因为这一版只修缺陷、不加功能、不动界面。
- **起因是用户的一句话：「再最新版的基础上修复黑屏卡顿问题」** —— 没有复现步骤、没有机型、没有日志。所以这一版不是照着报告改，而是反过来找「哪些代码路径必然产出这两个症状」，改掉那几条。
- **第一条根因：GPU 开关硬闯 Chromium 的驱动黑名单，而且没有任何失败计数或回退。** 主进程此前无条件追加 `ignore-gpu-blocklist` —— 那份名单里装的正是「这些驱动组合渲染不正确」的组合，渲染成全黑的就住在里面。同时追加的 `use-angle=d3d11` 把后端钉死（不让 Chromium 自己退到 D3D9/软件），`force_high_performance_gpu` 在双显卡笔记本上强推独显（跨适配器呈现是黑帧的常见来源）。GPU 进程崩 → 退到软件合成 → 再崩 → 再退，肉眼看到的就是「黑一下、卡一阵」。
- **改法：`desktop/gpu-guard.js`（新文件，175 行，纯函数、不 import Electron）+ 主进程接线。** 三档阶梯 `default` → `compatible` → `software`：`default` 的开关列表与此前发布版**逐字节相同**（`tests/gpu-guard.test.js` 里存了一份改动前的 `LEGACY_SWITCHES` 逐项比对 —— 否则这次改动就不是「加了回退」而是「顺手改了默认行为」），`compatible` 摘掉 `ignore-gpu-blocklist` / `force_high_performance_gpu` / `use-angle` 与几项激进光栅化，`software` 再加 `disable-gpu-compositing` 并调 `app.disableHardwareAcceleration()`。
- **降档必须配一次真重启。** GPU 开关只能在 `app.whenReady()` 之前追加、运行中改不了，所以 `handleGpuProcessGone` 写盘成功后走 `app.relaunch()` + `app.quit()`；**写盘失败就地停手**（记不下来还重启 = 每次开机重新崩一遍再重启一遍，直接变成重启循环），`relaunch()` 抛异常时不 `quit()` 并把 `gpuGuardRelaunching` 退回去（否则用户看到的是「软件自己关了再也不开」）。
- **计数是按档位分开记的。** `gpuFailureMode` 与当前档位不一致时计数归零，别把上一档的账算到下一档头上；降档写盘时计数一并归零；`software` 是最低档，到底后只累计不再降。阈值 2 次 —— 单次崩溃多半只是驱动瞬时抽风，为此重启一次应用比黑屏还烦人。
- **换版本自动退回 `default` 重试。** 档案里记 `appVersion`，装了新版就当作「这个缺陷可能已经修了」，从最高档重新试；没有 `appVersion` 的老档案不触发重试（不知道是哪一版记的，不能假设）。
- **手动逃生口 `MINERADIO_GPU_MODE=default|compatible|software`。** 显式指定的档位**永不**被自动降档覆盖、**连计数都不写**（档案里不留假结论）。**没有加任何界面开关** —— 正对着黑屏的用户点不到设置项，所以恢复必须是自动的，这也符合「能不动 UI 就不动 UI」。
- **`child-process-gone` 严格过滤 `details.type === 'GPU'`。** 工具进程、音频服务、插件进程走同一个事件，不过滤就会把无关崩溃算进 GPU 降档计数。Electron 43 已经没有 `gpu-process-crashed` 了，这是唯一的路。
- **第二条根因：主窗口完全没有绘制失败恢复。** 迷你播放器早就有 `did-fail-load` / `render-process-gone` → `scheduleMiniPlayerWindowRecovery`，主窗口一直是零 —— 主渲染进程一崩，`transparent: true` + `frame: false` 的主窗口就只剩一片全黑，而且永远不会自己回来（`transparent` 这条本身没动：那是重写视觉系统，不在这次范围里）。而 `await mainWindow.loadURL(...)` 此前没有 try/catch，抛出来时窗口已经建好但还是 `show: false`，表现是「点了图标什么都没发生」。
- **改法：四个恢复辅助函数，紧贴 `createWindow()` 之前。** `scheduleMainWindowPaintRecovery(win, reason)` 单航班（`did-fail-load` 和 `render-process-gone` 常常一起来，只算一次）、退避 `Math.min(2400, 200 × n²)`、上限 3 次、`did-finish-load` 成功即清零；`errorCode === -3`（`ERR_ABORTED`，切歌换页的正常导航打断）与非主 frame 一律不计入，不然正常使用就把配额吃光了。恢复动作走 `webContents.reload()` —— 它能重建死掉的渲染进程、也能重试失败的加载，**而且不动窗口位置和置顶状态**；只有 `reload()` 自己抛异常才回落到 `loadURL('http://127.0.0.1:<port>')`，那一步再失败也只多记一行日志。
- **`armMainWindowShowWatchdog()` 给 `ready-to-show` 兜 6 秒底。** 窗口是 `show: false` 建的，这个事件不来就等于「点了图标什么都没发生」；看门狗在 `once('ready-to-show')` **之前**布置（否则同步触发的场景会漏），事件到了第一行就撤。重载之后一样可能等不到，所以恢复动作跑完会把看门狗重新上。所有定时器都 `.unref()`（不 unref 会把进程按住 6 秒不退），窗口 `closed` 时两个定时器和失败计数一起清干净。
- **`nudgeMainWindowRepaint(reason)` 只强制重画，不重载。** 走 `webContents.invalidate()`，接在 `powerMonitor` 的 `resume` / `unlock-screen` 和 `screen` 的 `display-metrics-changed` 上 —— 睡眠回来和切显示器是黑屏的另一大来源，而 `invalidate()` 比重载便宜得多、**并且不打断播放**，这是这两条路径必须分开的唯一理由。`invalidate()` 不是所有 Electron 版本都有，缺了当作「不能重画」安静跳过而不是抛异常。此前 `powerMonitor` 只接了迷你播放器。
- **`unresponsive` 只记一行日志，故意不重载。** 卡一下通常会自己缓过来（`responsive` 也记一行），重载反而把播放状态弄丢。缺了这个监听就永远不知道渲染进程卡死过。
- 全量 Node 回归 `1032/1032` 通过（`npm test`，`node --test --test-concurrency=1`，无路径参数），`node --check` 在 `desktop/main.js` / `desktop/gpu-guard.js` / `public/app.js` / `server.js` 四个入口全清。新增三个测试文件共 42 例：`tests/gpu-guard.test.js` 11 例（纯逻辑，直接 `require`）、`tests/gpu-guard-main-wiring.test.js` 9 例（`vm` 切片跑真实 `handleGpuProcessGone`，注入**真实**的 `noteGpuFailure`/`describeGpuMode`，只假 `app` 和磁盘 I/O）、`tests/main-window-paint-recovery.test.js` 22 例（16 例行为 + 6 例源码接线，后者盯的是「实现写得再对，没挂到事件上也救不了黑屏」）。
- **`vm` 切片测试的第三条房规**（前两条：ES6 简写方法不能 `new`；跨 realm 容器要先拷回本 realm 再 `deepEqual`）：`vm.runInContext` 脚本里的顶层 `let`/`const` 是 **script 作用域**的，**不会**变成上下文对象的属性 —— 只有 `function` 声明和 `var` 会。所以读实现里的常量和计数器必须追一段尾巴把它们挂到 `globalThis`（计数器用 getter，读到的才是当前值），`ctx.MAIN_WINDOW_PAINT_RECOVERY_LIMIT` 恒为 `undefined`。
- **本地仓库落后 47 个提交这件事是中途才发现的。** 一开始按本地 `main`（`11b35b9`，`package.json` 写着 `1.8.2`）做，PR 都开了才从 `gh run list` 看出远端已经在 `v1.9.2`；`git fetch --prune` 后 `git rev-list --left-right --count main...origin/main` 是 `0 47`。核对过缺陷仍然存在且没被别人修掉：`origin/main` 没有 `desktop/gpu-guard.js`、`CHROMIUM_PERFORMANCE_SWITCHES` 仍带那三项、恢复辅助函数 0 处命中，而且 **GPU 开关那一段在两个基线上逐字节相同**，所以整套改动 cherry-pick 到 `origin/main` 上干净落地。**教训：动手前先 `git fetch` 再比 `origin/main`，「最新版」指的是远端而不是本地。**

### 发布记录（v1.9.3）

- 提交拆两个：`d7b47cd` `fix:`（代码 + 测试）、`4e44d2f` `chore(release): 1.9.3`（五处版本钉 + 文档），两个都带 `Co-Authored-By` 尾注。
- **中途换了分支和 PR。** 先按落后 47 个提交的本地 `main` 开了 `fix/black-screen-gpu-guard` 与 PR #61（版本钉写 `1.8.3`，相对真实的 `1.9.2` 是**降级**）；发现后把整套改动 `cherry-pick` 到 `origin/main` 上的新分支 `fix/black-screen-gpu-guard-v193`，重开 PR #62，**关掉 #61 并删掉旧分支**（关闭时留了指向 #62 的说明）。**`cherry-pick` 也要带身份参数** —— 仓库没有全局 git 身份，`cherry-pick` 的合并步骤会成功、提交步骤会报 `Committer identity unknown`，必须 `git -c user.name=… -c user.email=… cherry-pick --continue`。
- PR #62 的 `verify` 通过（run `33965634085`，1 分 12 秒），**用合并提交合的**（`--merge`，绝不 squash —— squash 会把发布 tag 从 `main` 的祖先链里挤出去），合并提交 `ddaa4d7`。
- 标注 tag `v1.9.3` = tag object `f08d111155dc57225ce81fce1c04ec6d4513e121`，指向 `ddaa4d7`。
- `Build and Release` run `33965739115` 成功（`--ref v1.9.3 -f tag=v1.9.3`，`12:20:05Z` 起 `12:22:22Z` 止，2 分 17 秒）。**electron-builder 的双草稿第十一次复现**：`383238980` 四项资产齐全、`383238981` 只有 blockmap 一项；删掉资产不全的 `383238981` 后发布 `383238980`（**只删 Release、绝不碰 git tag**，删完用 `git ls-remote --tags origin v1.9.3` 复验 tag object `f08d1111…` 仍在）。PATCH 时带 `draft=false` + `make_latest=true`，`published_at` `12:23:42Z`，`releases/latest` 复验指向 `v1.9.3`。

| 资产 | 字节 | SHA256 |
| --- | --- | --- |
| `Mineradio-1.9.3-Setup.exe` | 102610488 | `dde9fb5648d1ff3440342d994a467df43e4a7672b6311c1ea4ec83486ae676ee` |
| `Mineradio-1.9.3-Setup.exe.blockmap` | 106739 | `ba8b817cdde9645b524791c95e5d0264157cd87b91027f0cc1e5d316fa7aa295` |
| `Mineradio-1.9.3-SHA256SUMS.txt` | 273 | `1e7bfdc1b13b5a1dae13b393ac0765c4103019f55628dc9dd03098c6dec06611` |
| `latest.yml` | 347 | `59109ef0c682b9b089db2a33dd8b616e36032b27fb9671fe857f3acf4c6243a3` |

- 三路复验都过：① API 资产清单四项 `state: uploaded`、字节数与本机下载一致；② 清单 `Mineradio-1.9.3-SHA256SUMS.txt` 里三条（安装器 / blockmap / `latest.yml`）与本机 `sha256sum` 全中；③ `latest.yml` 的 `sha512` = `cPOUXfT7lTiAkVwX7gHUgLJVrMnBn2tepQfxcRkriZZhopIPmhzuYlnHVIDGiQ52g7/+hci6xbZGsOIhCO7qwQ==` 与 `size` = `102610488` 与安装器实测一致（`sha512sum` 的十六进制先 `xxd -r -p` 再 `base64 -w0` 才能和 `latest.yml` 直接比），`releaseDate` `2026-09-05T12:22:08.788Z`。
- 102 MB 的安装器用 `curl -sSL -C - --retry 5` 拉（断点续传，代理走 `http://127.0.0.1:7897`）。
- 遗留未修（自 `v1.7.26` 记到现在，本轮仍未动）：`SHA256SUMS.txt` 行尾是 **CRLF**，`sha256sum -c` 直接跑会报 `'…Setup.exe'\r': No such file or directory`，必须先 `tr -d '\r' < Mineradio-1.9.3-SHA256SUMS.txt > /tmp/sums.lf && sha256sum -c /tmp/sums.lf`。**只是 CRLF、没有 BOM**：清单 273 字节、去掉 3 个 `\r` 正好 270，首字节就是哈希的 `d`。

## v1.9.2 修好音域回响壁纸版在客户端里整幅全黑

- 正式发布版本从 `1.9.1` 提升为 `1.9.2`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流默认 tag）一起动，`tests/version-consistency.test.js` 与 `tests/github-actions-ci.test.js` 各钉一半。走 patch 是因为这一版只修一个缺陷、不加功能。
- **起因是用户的一句话加两张截图：「这个是黑的还是没修好啊」 —— 预设 8 选中，整个背景纯黑。** 这不是 v1.9.1 那个惨白没修好，**是另一个缺陷**：v1.9.1 修的是配色（在浏览器里验的），全黑发生在更前面一步 —— 壁纸那一页根本没被允许加载。
- **根因：主窗口导航守卫拦掉了预设 8 自己的 iframe。** `desktop/main.js` 的 `installMainWindowNavigationGuard` 在 `will-frame-navigate` 上写着「一切子 frame 导航一律拦截」，而预设 8 的整幅画面就跑在 `<iframe src="vendor/sonic-workshop/mineradio-bridge.html">` 里（`public/sonic-workshop-preset.js:25` 的 `BRIDGE_SRC`）。于是这个 iframe 永远停在 `about:blank`，`#sonic-workshop-layer iframe{background:#000}` 的黑底铺满窗口，选这个预设时封面粒子整层又是收起的 —— 就是用户看到的纯黑。守卫是 `cd1a75a`（v1.5.2）加的、`f8d624e` 加固过，比预设 8（v1.8.9）早四个版本，**所以这个预设在打包客户端里一次都没显示过**，之前几版对它的调色改动在客户端里全看不出效果。
- **同时修掉守卫读参数的签名错。** Electron 派发 `will-frame-navigate` 的实测形状是 `(event, url, isSameDocument, isMainFrame, processId, routingId)`，而**第一个参数既是事件也是详情**（自带 `url` / `isMainFrame` / `isSameDocument` / `frame` / `initiator` / `preventDefault`）；老代码按 `(event, details)` 把**第二个**参数当详情对象读，那里其实是 url 字符串，于是 `frame` 恒为 `null`、`details.isMainFrame === true` 恒为假，一路走到最后一行 `event.preventDefault()` —— **无论目标是哪儿都拦**，连主 frame 指向本地 `/index.html` 也拦（只是应用是 SPA、初始 `loadURL` 不触发导航事件，所以主 frame 那一半的错拦一直没人撞上）。旧测试是按「详情对象在第二个参数」这个**不存在的签名**调的，所以它一直是绿的 —— 假签名的测试比没有测试更坏。
- **改法：两个 handler 合并成一份 `guard`，参数先过 `readFrameNavigationDetails()` 归一化，再交 `isAllowedFrameNavigation()` 判定。** 归一化认三种形态（新式事件对象自带字段、位置参数 `(url, isSameDocument, isMainFrame)`、旧式详情对象），`frame.parent` 在时优先用它判主/子 frame。判定规则：主 frame 只能停当前 `127.0.0.1` 服务的 `/` 或 `/index.html`（`isTrustedMainDocumentUrl`，原样不动）；子 frame 只放行同端口的 `/vendor/sonic-workshop/mineradio-bridge.html`（新增 `isTrustedWallpaperFrameUrl`，路径全等比较，`?query` / `#hash` 不影响、末尾多个 `/` 就不算），且必须是主 frame 的**直接**子级（`frame.parent.parent` 在就拦）；其余一概拦。整个 handler 包在 `try/catch` 里，读 `WebFrameMain` 抛异常（frame 已销毁）时按拦截处理。
- **放行只是「让这一页加载出来」，没有放开任何权限。** `isTrustedMainFrameSender` 仍然一见 `frame.parent` 就返回 `false`，所有高权限 IPC 都过它，桥接页碰不到主进程能力面；vendor 那份产物不联网、不写本地存储、不含 `eval` 的结论仍由 v1.8.9 起的回归测试钉住。全仓库也没有任何 CSP、没有 `webRequest` 拦截、没改 `webSecurity`，所以守卫是**唯一**那道门。
- **迷你播放器的守卫有同样的签名错，这一版故意没动。** `installMiniPlayerNavigationGuard`（`desktop/main.js:3756`）也按 `(event, details)` 读，效果是「什么都拦」；迷你播放器里没有任何 iframe，它自己的页面走 `loadURL`（不触发导航事件），所以错拦不产生任何可见后果，方向上也是偏安全的那一侧。改它要连带改 `tests/mini-player-security-settings.test.js` 的接缝注入，与本次修复无关，留着。
- **验证是在真实 Electron 窗口里做的**（离屏渲染探针，临时目录里的独立最小 app，不申请单实例锁、不碰用户正开着的 5 个 `Mineradio.exe`）：把仓库 `desktop/main.js` 的信任核心原样 `vm` 装进去、用真实 `public/` 起静态服务、加载真实 `index.html`、`window.fx.preset = 8` 再 `MineradioSonicWorkshop.onPresetChange(0, 8)`，最后抓离屏帧统计亮度。**修好前**：子 frame 停在 `about:blank`、canvas 不存在、整帧亮像素 `4.38%`、平均通道 `6.66`（就是纯黑）。**修好后**：桥接页 `readyState: complete`、WebGL2 画布 `1280×720`、亮像素 `89.0%`、平均通道 `44.78`，画面是原作默认主题 coral-mirage 的方柱地形（探针里没有导入歌曲，正好同时复验了 v1.9.1 的兜底配色不发白）。另一组探针还确认：主 frame 想跳 `/other.html` 或换 host 到 `localhost` 都仍被拦住，已加载的桥接 iframe 被改 `src` 到别处也拦得住。
- **一条对排障有用的实测**：`will-frame-navigate` 对 iframe 的**首次**加载就会触发（`frame.url` 那时还是空串、`frame.parent.url` 是父页），所以 `preventDefault()` 直接掐死初始加载，不只是掐后续跳转 —— 这也是为什么表现是「iframe 停在 about:blank」而不是「先加载再被弹回」。
- 全量 Node 回归 `990/990` 通过（`npm test`，`node --test --test-concurrency=1`）。`tests/main-window-navigation-ipc-trust.test.js` 从 7 例长到 9 例：新增「可信壁纸子 frame URL 只放行音域回响桥接页」（12 条负例，含 `https://`、错端口、`localhost`、`file://`、`…bridge.html.evil`、`../` 归一化后逃出）与「桥接页路径在主进程白名单与预设 8 之间保持一致」（正则读 `TRUSTED_WALLPAPER_FRAME_PATH` 与 `BRIDGE_SRC` 比对，并确认文件真的在 —— 任一侧改名都会立刻红，不会再悄悄黑屏）；原来那例「主窗口导航守卫拦截外部页面与非法 frame」重写成**按 Electron 真实签名派发**，并对三种参数形态各跑一遍正负用例。

### 发布记录（v1.9.2）

- **这一节是 v1.10.0 那轮补写的** —— v1.9.2 当初发完没记，只有正文没有发布记录。下面每一条都是事后按 GitHub API 与远端 git ref 复核出来的，**不是当时的现场记录**。
- PR [#60](https://github.com/oirge/Mineradio/pull/60) `fix/sonic-workshop-frame-guard`（提交 `d0ff0a7`），`Verify` run `33959300526` 过 PR、`33959368977` 过 push，**合并提交** `2cbf6cd`（`--merge`）。
- 标注 tag `v1.9.2` = tag object `9e00b2437ee4bf2c5b605b0e631858b08850c115`，指向 `2cbf6cd`（`git/tags` 复核 `object.type: commit`）。
- `Build and Release` run `33959417757` 成功（`09:59:00Z` 起 `10:01:33Z` 止，2 分 33 秒）。Release `383206778`，`published_at` `2026-09-05T10:03:25Z`，四项资产齐全、`draft=false`。**双草稿这一版有没有复现无从考证** —— 资产不全的草稿如果当时存在，删掉后 API 上不留任何痕迹，所以这里不写次数。
- 四项资产（**这四个 SHA256 取自 API 的 `digest` 字段，没有回下本机复算**，与其他版本的记录不同等级）：

| 资产 | 字节 | SHA256（API digest） |
| --- | --- | --- |
| `Mineradio-1.9.2-Setup.exe` | 102607429 | `6af01312f489a87e506e9639483f976e3c0aca700e3fd5338b4c6a96eeab2533` |
| `Mineradio-1.9.2-Setup.exe.blockmap` | 106690 | `37c4d8fb972e4485524860ba826bc335fd43da9a2b08e1d3a532b47f052f1be4` |
| `Mineradio-1.9.2-SHA256SUMS.txt` | 273 | `40eb0463cfd7e269ae1ccce9a36bc9c2743f1f82c028c04c32b1669cc5f796cc` |
| `latest.yml` | 347 | `e673f1e8185b1bf47ff25cd62c4870a76eb8f40a5bb3f1c2fb3c4f0c30bf482a` |

- **教训**：发布记录要在发布当轮写完。补写能拿回 PR / run / tag / 资产字节与 API digest，但拿不回「双草稿有没有出现」「本机复算过没有」这类只存在于当时终端里的事实。

## v1.9.1 修好音域回响壁纸版没在放歌时糊成一片惨白

- 正式发布版本从 `1.9.0` 提升为 `1.9.1`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流默认 tag）一起动，`tests/version-consistency.test.js` 与 `tests/github-actions-ci.test.js` 各钉一半。走 patch 是因为这一版只修一个回归、不加功能、没动任何常量。
- **起因是用户的一句话：「「音域回响 Wallpaper Engine」（原作 CmzYa）这个预设无法正常显示」。这是 v1.9.0 自己引入的回归**，不是 v1.8.9 那份 vendor 产物的问题。
- **根因：`public/sonic-workshop-preset.js` 里 `workshopCoverHex` 的取色链末尾留着歌词文字三色。** v1.9.0 的差异 ⑤ 把预设 8 从「歌词那份可读性调整过的颜色」改成吃 `rawArea*` / `raw*` 是对的，但每条角色链的末尾照抄了上游的 `pal.primary || pal.highlight || pal.secondary` —— **上游拿同一份调色板既画歌词又画地形，本仓库不是**：这三个字段是**歌词文字色**，为了压在封面上读得清一律抬过亮度，而 `stageLyrics.coverPalette` 的**初值**（`public/app.js:5706`，`palette` 在 `:5699`）本身就是近白的 `#d6f8ff` / `#9cffdf` / `#eef7ff`。于是**没在放歌 / 这首歌不带封面 / 封面取色还没跑完**这三种常态下，八个壁纸 uniform 一起被顶到近白：`uBaseColor2` 亮度 `0.91`，`uCoolCore` / `uRippleColor` / `uPeakColor` 三个还挤成同一个 `#eef7ff` —— 画面彻底没了明暗层次，就是用户看到的那片没有内容的惨白雾。**这条链只在有封面色时被 `rawArea*` / `raw*` 抢先，所以 v1.9.0 发版时肉眼看播放中的画面是正常的，缺陷藏在停播态**，这也是 v1.9.0「没在真实窗口里逐帧核对观感」那条已知边界真正的代价。
- **修法是最小的一刀：链尾只留 `rawArea*` → `raw*`，一个都没有就落在原作自己的字面量上** —— `base #16060f` / `cool·peak #99c4ff` / `ripple #f8d8ff` / `primary·warm #cb6c89`，正好复现原作 `project.json` 的默认主题 `coral-mirage`。**有封面色时的取色顺序与上游逐项一致，播放中的画面和 v1.9.0 完全一样**，改动只影响「拿不到封面色」这一支。模块文件头的「本机适配」清单同步补成两条（没有上游那块设置面板，所以 `sonicWorkshopBaseColor` 等 fx 键只在别处写入时才生效；取色链不含歌词三色），`gridSize`、音频整形系数、推送节奏仍是上游原值。
- **返工两次，两个坑都写进测试了。** ① 第一版顺手把 `|| pal.rawAreaPrimary || pal.rawPrimary` 这类**合法**的 raw 尾巴也删了，单色封面于是退不到主色（`single.uCoolCore` 从 `#7ef9ff` 掉回兜底 `#99c4ff`）——角色链只砍歌词那一档。② 想用「所有 uniform 亮度 ≤ 0.9」这条通用断言当护栏，结果被 `uRippleColor #f8d8ff`（亮度 ≈ `0.902`）判红 —— 那是原作的合法亮色，通用亮度上限在这里是错的判据。
- **回归结果 `988/988` 全绿**（`npm test`，`node --test --test-concurrency=1`），`tests/sonic-workshop-preset.test.js` 新增 1 例「歌词文字色永远不许当地形色」：把 `public/app.js` 里 `coverPalette` 初值的五个字面量逐字钉住（初值哪天改成深色，这条会红，提醒一起复核兜底），断言「近白歌词调色板」与「空调色板」产出**完全相同**的 uniform，再用有针对性的判据代替通用亮度上限 —— `uBaseColor1 < 0.05`、`uBaseColor2 < 0.4`（惨白现场 `0.91`）、cool≠ripple 与 warm≠cool 的撞色检查、`uCoolCore` 与 `uBaseColor1` 至少 `0.3` 的亮度落差，最后加一条源码级 `doesNotMatch(/pal\.primary|pal\.highlight|pal\.secondary/)` 防它长回来。另修正 `single.uRippleColor` 的旧期望值：它原先等于 `#7ef9ff` 只是因为走了那条歌词兜底，现在正确地等于原作的 `#f8d8ff`。
- **预设 7「移植 Ajin」有同样的歌词兜底，但没这个病，这一版故意没动。** `public/sonic-topography-preset.js:181-197` 的 `sonicCoverGroundTheme` 也写着 `palette.groundPrimary || palette.primary`，可它的 `base1 = primary.clone().lerp(new THREE.Color(DEFAULT_GROUND_BASE_COLOR), 0.84)` 把基面强行往深色拉 84%，歌词色顶不亮基面，最多掉点饱和 —— 不是同一个缺陷，别顺手一起改。
- **排障顺序留个记录，下次再遇到「预设 8 不显示」从最后一条开始最快。** 依次核过并**排除**：vendor 四文件在包里且 MIME 正确、`assets/index-Z-j1MQ-r.js` 确实带着 `mineradio-custom` 的两处补丁且未知主题会退 `Sd.nocturnal`、全仓库没有 CSP 也没改 `webSecurity`、渲染器走 HTTP 所以 `type="module"` 能加载、`#sonic-workshop-layer` 的 `z-index:0` 在 `#canvas-container`（`1`）之下且主渲染器 `alpha:true` + `setClearColor(0x000000,0)` + `scene.background = null`、iframe 尺寸靠 bundle 自带的 `ResizeObserver` 自愈、脚本顺序正确、全 `public/` 只有 `:8733` 一处写 `coverPalette`。**最快的一步是把推下去的 8 个 uniform 读回来看**，一眼就能看出它们全挤在近白。修完读回的一组正常值：`uBaseColor1 #040103`、`uBaseColor2 #3e1c2a`、`uCoolCore #99c4ff`、`uCoolEdge #495e7a`、`uWarmCore #cb6c89`、`uWarmEdge #723c4d`、`uRippleColor #f8d8ff`、`uPeakColor #99c4ff`、`uGlowIntensity 0.758`。
- 复现环境上的两条坑（不是产品缺陷）：预览窗格切后台会把 `document.hidden` 置真 → `body.render-deep-sleep`（`public/app.css:121`）把整层算成 `opacity:0`，且 iframe 画布卡在 `300×150`；`!important` 强改不管用，因为 `update()` 每帧重写 `layer.style.opacity`、`ensureLayer()` 还会重置成 `'0'` —— 办法是先截一次图把窗格拉到前台，再等那 `520ms` 淡入跑完，画布自己长回 `1280×720`。另外**用户的播放器正开着 5 个 `Mineradio.exe`，`desktop/main.js:245` 的 `requestSingleInstanceLock()` 让 Electron 侧复现走不通，不能杀进程腾位置**。
- **这一版的画面是在真实渲染里看过的**（停播态与注入封面色两种情形都看了，并把推下去的 uniform 读回来核过），不像 v1.9.0 那样只有源码比对；但仍**没有跟原作在同一屏上逐帧比过观感**，「像不像」这件事的边界和 v1.9.0 一样照实留着。

### 发布记录（v1.9.1）

- 单分支写法：`fix/sonic-workshop-idle-palette`，沿用 v1.9.0 的**单提交**形状 —— `12ca1fc fix: 音域回响壁纸版没在放歌时糊成一片惨白（v1.9.1）` 一个提交里装齐代码（`public/sonic-workshop-preset.js`）、测试（`tests/sonic-workshop-preset.test.js`）、五处版本钉与全部文档（`CHANGELOG.md` / `RELEASE.md` / `README.md` / `README_EN.md` / `AGENTS.md` / `docs/PROJECT_MEMORY.md`），共 12 个文件 `+134 / -27`，tag 直接打在这个提交上。
- PR [#58](https://github.com/oirge/Mineradio/pull/58) → **合并提交** `4cb9470`（CI `Verify` run `33956804719` 过 PR、`33956901206` 过 push）。绝不 squash，否则打在 `12ca1fc` 上的 tag 会离开 `main` 的可达历史。
- tag `v1.9.1` 打在 `12ca1fc` 且是 **annotated**（tag object `cf9d1338d1cb274ad270d2f3c40c3fa0581d33d4`），`git describe origin/main` 回 `v1.9.1-1-g4cb9470`。
- `Build and Release` run `33956920160` 成功（`--ref v1.9.1 -f tag=v1.9.1`，`09:03:02Z` 起 `09:05:29Z` 止，2 分 27 秒）。**electron-builder 的双草稿第十次复现**：`383193817` 四项资产齐全、`383193819` 只有 blockmap 一项；删掉资产不全的 `383193819` 后发布 `383193817`（**只删 Release、绝不碰 git tag**，删完用 `git ls-remote --tags origin v1.9.1` 复验 tag object `cf9d1338…` 仍在）。
- **这一版踩到一个新坑：`make_latest` 和 `draft` 挤在同一次 PATCH 里会不生效。** 第一次 `gh api -X PATCH … -f draft=false -f make_latest=true` 之后 `releases/latest` 仍指着 `v1.9.0`；改用 UTF-8 JSON 文件 `--input`（`{"draft": false, "make_latest": "true", "name": …, "body": …}`）再 PATCH 一次才切过去。**发布后一定要复查 `gh api repos/oirge/Mineradio/releases/latest`**，别以为 PATCH 返回 200 就切好了 —— 不切的话老客户端的更新检查看不到新版。顺带一提，工作流建出来的 Release 名字只有裸版本号 `1.9.1`，标题与正文都得在这次 PATCH 里一起写。
- 发布前 `releases/latest` 是 `v1.9.0`，发布后指向 `v1.9.1`（`target_commitish` = `main`，`published_at` `2026-09-05T09:06:04Z`）。
- 四项资产全部回下本机复算核对：

| 资产 | 字节 | SHA256 |
| --- | --- | --- |
| `Mineradio-1.9.1-Setup.exe` | 102606959 | `454b6fa1b559cb6f14f788327d5d3666315d9395ae12553029bda230464c4cf3` |
| `Mineradio-1.9.1-Setup.exe.blockmap` | 106677 | `5093e4cde16f7ebbde3d892940929a117e95fcdb447030490ccc22a0b9f27082` |
| `Mineradio-1.9.1-SHA256SUMS.txt` | 273 | `35d0ee76ec48ea41982d7b2aeb7a7f70663ee75aa5193c6d57fae2b78daf32c8` |
| `latest.yml` | 347 | `7f0238052d10291ef6f526b1a44b25fff5fd78e7b7532bdbb0dc9bbcdbab578f` |

- 清单 `Mineradio-1.9.1-SHA256SUMS.txt` 里三条（安装器 / blockmap / `latest.yml`）与本机 `sha256sum -c` 全中；`latest.yml` 的 `sha512` = `YcxJFxCg9yVbhPmPMY/XGEfdJ4PqdtRtBbVUMTBvUfOJcShzJmTFohm/U6EwIBYEd4MUadC5ZXAKg3iT4xK0gg==` 与 `size` = `102606959` 与安装器实测一致（`sha512sum` 的十六进制先 `xxd -r -p` 再 `base64 -w0` 才能和 `latest.yml` 直接比），`releaseDate` `2026-09-05T09:05:14.231Z`。
- 安装器比 v1.9.0 **小了 `1,246` 字节**（102,608,205 → 102,606,959）—— 这一版只是把 `workshopCoverHex` 的取色链删短，没加任何东西，体积略降对得上。
- 遗留未修（自 `v1.7.26` 记到现在，本轮仍未动）：`SHA256SUMS.txt` 行尾是 **CRLF**，`sha256sum -c` 直接跑会报 `'…Setup.exe'\r': No such file or directory`，必须先 `tr -d '\r' < Mineradio-1.9.1-SHA256SUMS.txt > /tmp/sums.lf && sha256sum -c /tmp/sums.lf`。**只是 CRLF、没有 BOM**：清单 273 字节、去掉 3 个 `\r` 正好 270，首字节就是哈希的 `4`。
- **v1.8.8 那条 NSIS 静默安装坑仍然有效**（`allowToChangeInstallationDirectory: false` 的 `/S` 装进「上次记住的目录」、真实目录读注册表 `UninstallString`、`/D=` 必须最后且不加引号、快捷方式要自己改 `TargetPath`），见 v1.8.8 的发布记录。本轮**没有**动本机安装（`D:\Mineradio` 与 `D:\222\Mineradio` 都还停在 `1.8.8`，早于预设 8，用户没要求这一版跟着更）。
- 补记上一版的尾巴：v1.9.0 的资产记录分支 `docs/release-assets-v190` → PR [#57](https://github.com/oirge/Mineradio/pull/57) → **合并提交** `8a50290`（记录提交 `10ec130`，CI `Verify` run `33954446193` 过 PR、`33954530785` 过 push）。
- 资产记录分支 `docs/release-assets-v191`（本条记录自己就在这个分支上，PR 与合并提交号下一版补记）。

## v1.9.0 两个音域回响预设对齐原项目

- 正式发布版本从 `1.8.9` 提升为 `1.9.0`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流默认 tag）一起动，`tests/version-consistency.test.js` 与 `tests/github-actions-ci.test.js` 各钉一半。走 minor 是因为这一版新增了一个模块层（`public/sonic-audio-monitor.js`）并改了两个预设的观感，不只是修 bug。
- **起因是用户的一句话：「两个音域回响视觉预设效果和原项目的不太一样」。** 上一版（v1.8.9）把两条实现都搬齐了，但搬得不够忠实。对着上游 [XxHuberrr/Mineradio](https://github.com/XxHuberrr/Mineradio)（commit `89c0d23`，`/tmp/upstream-mineradio`）逐项核，差异一共五处，全部改成上游行为：
- **差异 ①（最大的一处）：预设 7 一直吃不到细粒度音频。** 上游的地形层读的是 `public/js/modules/03-beat/06-sonic-audio-monitor.js` 产出的八段帧，本仓库没有这一层，`app.js` 只喂了 5 个粗粒度值（`bass/mid/treble/energy/beat`），八段是反推的、鼓点只有一个笼统脉冲 —— 地形起伏的分布和涟漪的时机因此和原项目差得最明显。这一版把那层整个移植成 `public/sonic-audio-monitor.js`（IIFE 挂 `window.MineradioSonicAudio`，导出 `{BAND_EDGES, BASE_BINS, BEAT_WINDOWS, reset, settings, snapshot, step}`），上游常量一个不改：八段边界 `subBass 32–58` / `bass 58–118` / `lowMid 118–260` / `mid 260–720` / `highMid 720–1800` / `presence 1800–4200` / `brilliance 4200–9000` / `air 9000–16000` Hz，六个鼓点窗口 `Deep 36–82 ×1.04` / `Club 46–118 ×1.22` / `Kick 54–142 ×1.16` / `Punch 68–156 ×1.02` / `Body 86–190 ×0.86` / `Wide 38–155 ×0.78`，`BASE_BINS = 512`，默认设置 `{sensitivity 100, bandStart 1, bandEnd 4, threshold 32, pulseStrength 62}`。频段按**赫兹**换算 bin，`sampleRate` / `fftSize` 由调用方注入，换设备（48kHz / fftSize 4096）也对得上。
- 接线三条，缺一不可：`public/index.html` 里 `<script src="sonic-audio-monitor.js"></script>` **必须排在两个预设脚本和 `app.js` 之前**；`app.js` 侧 `sonicAudioMonitorModule()` 用 `typeof MineradioSonicAudio !== 'undefined'` 取模块（插件裁过 `public` 时安静退化，不许让主循环炸掉）；`sonicTopographyCtx.audio = sonicAudioFrame || sonicTopographyCoarseAudio;` —— 监视器缺席或被 `fx.sonicAudioMonitorEnabled === false` 关掉时才退回粗粒度壳。停播不硬切静音，按上游的 `0.08^dt` 指数衰减收回去。
- **差异 ②：喂给地形层的鼓点被放大了 `1.35` 倍**（`sonicTopographyCoarseAudio.beat = beatPulse * 1.35`），涟漪整体比原项目触发得早。上游是原值直给，这一版去掉倍率，并在测试里加了 `doesNotMatch(/beatPulse \* 1\.35/)` 防它长回来。
- **差异 ③：拖进度 / 换歌不清瞬态。** 上游在 `currentTime` 往回跳超过 `0.30s` 时 `resetTransientState()` 并 `state.prev.fill(0)`，所以新曲子的第一拍不会被上一首的自适应噪声底压住（代价是拖完那一帧确实读成一次满频段起拍，这是上游行为，不是 bug）。往前跳不清。
- **差异 ④：预设 7 的地形配色发暗发灰。** 根因是调色板代际差：上游拿同一份颜色既画歌词又画地形，而本仓库的 `lyricTextPaletteFromHsl` 是更早一代（`avgL > 0.82 && chroma < 0.12` 的亮封面改深青色字、`lightText = avgL < 0.52` 才用亮字、饱和度夹在 `0.42~0.78`），地形跟着这份颜色走就必然比原项目暗一档、灰一档。**不能直接把歌词配色换成上游那版** —— 那会把歌词的可读性一起改掉，属于「能不动 UI 就不动 UI」的红线。做法是在同一次封面扫描上**并行**算第二份调色板：新增 `lyricGroundPaletteFromHsl()`（逐项照抄上游现行公式，内部走 `lyricHighImpactTextHsl(hsl, {minS: 0.90})`，饱和度顶到 `0.90`、亮度顶到 `0.90`），结果只写进 `groundPrimary` / `groundSecondary` / `groundHighlight` 三个新字段，`public/sonic-topography-preset.js` 只读这三个（`palette.groundPrimary || palette.primary` 兜底）。**歌词那五个字段 `primary/secondary/highlight/shadow/glow` 一个字节没动。**
- 兜底门槛也照上游七条：`monochrome === true` / `avgL < 0.16` / `sampleChroma < 0.055` / `avgChroma < 0.026` / `maxChroma < 0.095` / `colorfulRatio < 0.014` / `hsl.s < 0.060` 任意一条踩到就退 `silverBlueLyricPalette()`，另加暗色调红紫封面那一条（`avgL < 0.30` 且 hue 落在红紫区）。这一支拿的是**真彩度**，而歌词那一支历史上拿的是 `best.score`（打分值当彩度用），所以灰封面下歌词照旧算出偏红的暖灰、地形正确地退银蓝 —— 这个差别是有意保留的，测试把两边的确切输出都钉住了。
- **差异 ⑤：预设 8 的配色喂错了源。** 上游给壁纸层的是原始封面取色，本仓库喂的是给歌词做过可读性调整的颜色（抬亮、压饱和），整幅画面因此偏灰偏亮。这一版 `updateLyricPaletteFromCover` 追加输出 `rawPrimary` / `rawWarm` / `rawCool` / `rawLight` / `rawDark` / `rawAccent` / `rawAverage`，再加一层按**占地面积**取色的 `rawAreaPrimary` / `rawAreaBase` / `rawAreaWarm` / `rawAreaCool` / `rawAreaLight` / `rawAreaAccent`（`24` 一档把采样点丢进颜色桶，桶里点数就是面积权重，六个角色按上游的 test/avoid 规则挑），`public/sonic-workshop-preset.js` 的 `workshopCustomThemeForRegions` 按 `rawArea* → raw* → 歌词色` 的顺序取。同时**壁纸层不再读 `visualTintColor`**：配色只跟封面走，和原作一致（测试 `doesNotMatch(/visualTint/)`）。
- **差异 ⑥（并入 ⑤ 一起改）：预设 8 的 `gridSize` 跟画质档位联动是本机适配，不是原作。** 原作的地形密度、涟漪半径、流星尺度都是照 `320` 调的，一改网格数整幅画面比例就变。删掉 `QUALITY_GRID_SIZE`，固定回原作 `project.json` 的 `320`（`workshopid 3747222633`），五个画质档都一样。**v1.8.9 的 RELEASE 记录里那条「本机适配只有三处」到这一版全部作废**，现在只剩「`showPlayerController` 保持 `false`」这一条外加地形基色自压暗。
- **回归结果 `987/987` 全绿**（`npm test`，`node --test --test-concurrency=1`），新增 21 例：`tests/sonic-audio-monitor.test.js` 12 例（八段边界按赫兹换算、`BEAT_WINDOWS` 自动跟踪与自适应噪声底、`reset()` 清瞬态、停播衰减、`sampleRate`/`fftSize` 变化、`settings` 默认值），`tests/lyric-cover-palette-split.test.js` 9 例（歌词那五个字段的逐字节回归、地形三字段走上游公式、七条兜底门槛、`lyricHighImpactTextHsl` 的 `minS` 与钳位、面积桶取色与 10 色上限、纯色封面端到端、灰封面双路分叉、`lyricColorMode: 'custom'`、源码级分工守卫）。另有 `tests/sonic-topography-preset.test.js`（14 例）与 `tests/sonic-workshop-preset.test.js`（29 例）扩写，三条负向守卫 `doesNotMatch(/QUALITY_GRID_SIZE/)`、`doesNotMatch(/visualTint/)`、`doesNotMatch(/beatPulse \* 1\.35/)` 专门防本机适配长回来。`node --check` 过了四个改动过的 `public/*.js`。
- **已知边界（照实说）：** 这一版是**逐项对着上游源码核**改出来的 —— 常量、公式、接线顺序、兜底分支都比对过并写进测试；但**没有在真实窗口里逐帧对着原项目比过观感**。「像不像」这件事最终只能人眼判，如果哪一处仍然不像，需要的是具体描述（哪个预设、哪个部位、快歌还是慢歌）而不是再核一遍源码。

### 发布记录（v1.9.0）

- 单分支写法：`fix/sonic-preset-upstream-parity`。这一版**只有一个提交** `7e5702a fix: 两个音域回响预设对齐原项目（v1.9.0）` —— 代码（新文件 `public/sonic-audio-monitor.js`、`public/app.js` 的调色板拆分与接线、两个预设脚本、`public/index.html` 的脚本顺序）、新测试（`tests/sonic-audio-monitor.test.js`、`tests/lyric-cover-palette-split.test.js`）、五处版本钉与全部文档压在同一个提交里。**没有沿用 v1.8.9 那种「功能提交留旧 `APP_VERSION` + 紧随一个 `chore(release)`」的两段写法**，因为这一版没有「功能可以单独 checkout」的需求，五处钉子一次动完更省事；tag 直接打在这个功能提交上。
- PR [#55](https://github.com/oirge/Mineradio/pull/55) → **合并提交** `a05b162`（CI `Verify` run `33953815152` 过 PR、`33953830715` 过 push）。绝不 squash，否则打在 `7e5702a` 上的 tag 会离开 `main` 的可达历史。
- tag `v1.9.0` 打在 `7e5702a` 且是 **annotated**（tag object `9f666f9d72f47ca6765a14433737eb7dda78adf7`），`git describe origin/main` 回 `v1.9.0-1-ga05b162`。
- `Build and Release` run `33953854308` 成功（`--ref v1.9.0 -f tag=v1.9.0`，`07:55:14Z` 起 `07:57:27Z` 止，2 分 13 秒）。**electron-builder 的双草稿第九次复现**：`383176263` 四项资产齐全、`383176264` 只有 `latest.yml` 与安装器两项；删掉资产不全的 `383176264` 后发布 `383176263`（**只删 Release、绝不碰 git tag**，删完用 `git ls-remote --tags origin v1.9.0` 复验 tag object 仍在），PATCH 时带 `make_latest="true"`。
- 发布前 `releases/latest` 是 `v1.8.9`，发布后指向 `v1.9.0`（`target_commitish` = `main`）。
- 四项资产全部回下本机复算核对：

| 资产 | 字节 | SHA256 |
| --- | --- | --- |
| `Mineradio-1.9.0-Setup.exe` | 102608205 | `f64cb13eb4ea96c178064c025a3b8e17ae4c3269c36d8e7f28ea6eee053169d6` |
| `Mineradio-1.9.0-Setup.exe.blockmap` | 106644 | `ef0b5af5e032c464e1be08e2099062f92cf97c0bf42aeb61717a24e88722dd3b` |
| `Mineradio-1.9.0-SHA256SUMS.txt` | 273 | `774b5bdd7712b1950fd8a434d80024078b031afdd48d01bdb0d797bf65ab32ba` |
| `latest.yml` | 347 | `6770229f62a1b49a46f695d65a3a02aeddd34ceb171ea23b2d40b8bd6e4ea42c` |

- 清单 `Mineradio-1.9.0-SHA256SUMS.txt` 里三条（安装器 / blockmap / `latest.yml`）与本机 `sha256sum -c` 全中；`latest.yml` 的 `sha512` = `EuTZ9vRNk0UCPxve/Ohld4olVn63ISgQ62nxdoofnHFhoXTP9fg0Zg3saMcg4jWH3hsuQfk51vGWIuJEAZC5Ig==` 与 `size` = `102608205` 与安装器实测一致（`sha512sum` 的十六进制先 `xxd -r -p` 再 `base64 -w0` 才能和 `latest.yml` 直接比），`releaseDate` `2026-09-05T07:57:14.308Z`。
- 安装器只比 v1.8.9 大了 `13,748` 字节（102,594,457 → 102,608,205），跟 v1.8.9 那次 `+284,909` 的量级完全不同 —— **这一版是纯代码改动，没有新 vendor 任何第三方产物**，体积增量对得上。
- 遗留未修（自 `v1.7.26` 记到现在，本轮仍未动）：`SHA256SUMS.txt` 行尾是 **CRLF**，`sha256sum -c` 直接跑会报 `'…Setup.exe'\r': No such file or directory`，必须先 `tr -d '\r' < Mineradio-1.9.0-SHA256SUMS.txt > /tmp/sums.lf && sha256sum -c /tmp/sums.lf`。**只是 CRLF，没有 BOM**：清单 273 字节、去掉 3 个 `\r` 正好 270，首字节就是哈希的 `f`（工作流第 75 行 `Out-File -Encoding utf8` 跑在 GitHub Actions 的 PowerShell 7 上，`utf8` 不带 BOM；换成 Windows PowerShell 5.1 才会多出 `EF BB BF`）。
- **v1.8.8 那条 NSIS 静默安装坑仍然有效**（`allowToChangeInstallationDirectory: false` 的 `/S` 装进「上次记住的目录」、真实目录读注册表 `UninstallString`、`/D=` 必须最后且不加引号、快捷方式要自己改 `TargetPath`），见 v1.8.8 的发布记录。本轮**没有**动本机安装（`D:\Mineradio` 与 `D:\222\Mineradio` 都还停在 `1.8.8`，用户没要求这一版跟着更）。
- 补记上一版的尾巴：v1.8.9 的资产记录分支 `docs/release-assets-v189` → PR [#54](https://github.com/oirge/Mineradio/pull/54) → **合并提交** `2ea0b50`（记录提交 `f08ff35`，CI `Verify` run `33948589177` / `33948652747`）。
- 资产记录分支 `docs/release-assets-v190`（本条记录自己就在这个分支上，PR 与合并提交号下一版补记）。

## v1.8.9 音域回响补上 Wallpaper Engine 原作

- 正式发布版本从 `1.8.8` 提升为 `1.8.9`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流默认 tag）一起动，`tests/version-consistency.test.js` 与 `tests/github-actions-ci.test.js` 各钉一半。
- **这一版结掉的是 v1.8.8 留下的那条待定项。** 用户的指令是「把我没有的原项目有的视觉预设都移过来」，对着上游 [XxHuberrr/Mineradio](https://github.com/XxHuberrr/Mineradio)（commit `89c0d23`）逐个比对，缺口只有一个：它的 `public/sonic-workshop-preset.js` + `public/vendor/sonic-workshop/`，也就是 CmzYa 的 Wallpaper Engine 作品《音域回响》本体（Workshop 物品号 `3747222633`）。上游那份 three.js 重写已在 v1.8.8 落成预设 7，这一版落的是预设 8，**两个预设是同一件作品的两条实现，不是重复功能**。
- **预设 8 不是着色器，是 iframe 里的一份第三方构建产物。** `public/vendor/sonic-workshop/` 四个文件（`mineradio-bridge.html` 13,909 B、`project.json` 8,615 B、`assets/index-Z-j1MQ-r.js` 1,262,837 B、`assets/index-Bhwp8mwk.css` 9,754 B，合计约 1.3 MB）**逐字节复制自上游、一个字节都没改**，发版前用 `sha256sum` 对着 `/tmp/upstream-mineradio` 的同名文件逐个核过。版权属 CmzYa，出处链补在 `NOTICE.md` 的 `## Community Contributions`（拆成「预设 7 / 预设 8」两块）与 `public/sonic-workshop-preset.js` 的文件头——**上游自己的 NOTICE 里既没有这份产物的出处、也没有 Ajin 的名字，两条都由本仓库补记。**
- **vendor 第三方产物前先做了安全审计，并把结论钉成了回归测试。** 1.26 MB 那份 JS 里 `XMLHttpRequest` / `fetch` 的网络出口、`WebSocket` / `EventSource` / `sendBeacon` / `importScripts` / `eval(` / `new Function` / `localStorage` / `sessionStorage` / `indexedDB` / `document.cookie` / `navigator.geolocation` 共 12 个记号零命中，外链主机只有 `w3.org` / `react.dev` / `tailwindcss.com` / `jcgt.org` / `github.com` / `docs.pmnd.rs` 六个文档域名。`tests/sonic-workshop-preset.test.js` 把这 12 个记号与这份主机白名单都写成断言，**将来重新 vendor 一份会联网的包，是 CI 失败而不是静默发货**。
- **宿主侧只有 `public/sonic-workshop-preset.js`（845 行，IIFE 挂 `window.MineradioSonicWorkshop`，导出 `{INDEX, isActive, update, clear, pushProperties, onPresetChange}`）。** 桥接页把 Wallpaper Engine 的宿主 API 整套 shim 掉（`wallpaperRegisterAudioListener` / `…MediaPropertiesListener` / `…ThumbnailListener` / `…PlaybackListener` / `…TimelineListener` / `wallpaperMediaIntegration` / `wallpaperReady` / `wallpaperPropertyListener.applyUserProperties`），并暴露 `__mineradioApplyAudio` / `__mineradioApplyMedia` / `__mineradioApplyProperties` 三个入口；模块优先直调这三个函数，`contentWindow` 上没有时才退回 `frame.postMessage({type,…}, '*')`。**这两条路都被测试走过一遍，postMessage 那条还断言了三种消息类型的名字确实出现在桥接页里**，免得改了一边忘了另一边。
- **`#sonic-workshop-layer` 插在 `#canvas-container` 前面的同一个父节点里，位置是有讲究的**：两者都在 `z-index:0/1` 这一层，DOM 里作为最后一个 `z-index:0` 兄弟，画面上就压在 `#wallpaper-board` / `#custom-bg` / `#album-bg` / `#theme-bg-tint` 之上、粒子画布之下。整层与层内每个后代都是 `pointer-events:none !important`，另加 `inert` / `aria-hidden="true"` / `tabIndex=-1` / `draggable=false`，鼠标、拖拽、键盘焦点、读屏全部穿过去；`body.sonic-workshop-active` 再给上层界面让路。深度睡眠时这一层跟着隐藏。
- 选中这个预设时封面粒子整层收起（`particles.visible = !skullPresetActive && !workshopPresetActive`，`bloomParticles` / `floatGroup` / `backCoverGroup` 同步），和上游一致——壁纸本身是一幅完成品，叠粒子会脏。`skullBackdropDim` 在预设 8 下取 `0.82`，与预设 7 同一档。
- **推送分三档节流，全部保持上游原值**：音频 `33ms`、媒体 `250ms`、属性 `1000ms`，各自按内容键去重，所以换歌或改配色是**当场**推一次、不等窗口到点。淡入速率 `7.5`、淡出 `5.0`，透明度 `≤0.01` 时整层从 DOM 摘掉。音频整形系数（`TARGET_MAX_SAMPLE 0.52` / `BODY_GAIN 0.33` / `PEAK_GAIN 0.12` / `GAMMA 1.55` / `MIN_FLOOR 0.035` / `LOW_LIFT 0.035` / 暂停 `×0.12`）也一个都没动，只有输入增益暴露成设置项（默认 82，夹在 40~100）。
- **本机适配只有三处，都写在模块文件头**：① 配色取 `stageLyrics.coverPalette` 的 `primary/secondary/highlight`，角色分工与预设 7 对齐（冷色=主色、暖色=副色、涟漪与峰值=高光色），认不出颜色退回原作深蓝配暖橙；② 地形基色自己压暗，不跟封面副色走——本仓库的调色板是给歌词用的，没有暗部区域色；③ `gridSize` 跟画质档位联动 `{eco:224, balanced:288, high:320, ultra:384}`，**默认档 `high` 取 320 = 原作 `project.json` 的默认值，开箱即与原作一致**，省电档降下来护住弱机（壁纸在 iframe 里自带一套 three.js，和主渲染器叠着吃 GPU）。`showPlayerController` 保持 `false`：播放器 UI 是本仓库自己的，原作那套不显示。（后续：① 和 ③ 在 v1.9.0 都改掉了 —— 配色换成吃原始封面取色 `rawArea*` / `raw*`，`gridSize` 固定回 `320` 不再跟档位联动；只剩 ② 和 `showPlayerController` 还算本机适配，详见文首 v1.9.0 小节。）
- 预设数量是数据驱动的，**这一版没有改任何数字**：夹取用的是 `presetMeta.length - 1`（`public/app.js:6149`、`:35036`），加第 9 条 `presetMeta` 就够。面板文案 `presetMeta[7] = 移植 Ajin`、`presetMeta[8] = 原作 CmzYa`，`presetDisplayOrder` 改成 `[0, 7, 8, 6, 5, 4, 2, 1, 3]`，两条并排。
- 打包不用动：`build.files` 本来就是 `public/**/*`，vendor 目录自动进包（测试也断言了这一条）。`public/index.html` 里 `<script src="sonic-workshop-preset.js"></script>` **必须排在 `app.js` 之前**，`app.js` 用 `typeof MineradioSonicWorkshop !== 'undefined'` 取模块。
- 验证：全量回归 `965/965` 通过（v1.8.8 基线 `939`，新增 `tests/sonic-workshop-preset.test.js` 26 例）。新测试不是读源码字符串凑数——它用 `vm` + 一套假 DOM **真跑一遍 `update()`**，钉住插入位置、点不穿、淡入淡出生命周期、三档节流（在假时钟上走 10ms → 无推送、+40ms → 音频、+300ms → 媒体、+800ms → 属性）、以及整形后的确切采样值（全 255 频谱 → `(0.28+0.12)×0.82 = 0.328`，静音恒 `0`）。顺带修了 `tests/sonic-topography-preset.test.js` 里被预设 8 接线打红的 4 条断言（预设名单、图标数、`skullBackdropDim`、`isSoftFlowPreset`），16/16 恢复。
- **已知边界：壁纸层的实际观感没有在真实窗口里逐帧核对过。** 逻辑由 26 例测试钉住、`node --check` 干净、`965/965` 全绿，但「壁纸跟着封面换色好不好看」「频谱幅度合不合适」这类只能靠肉眼，发版时仍是未确认状态。用户的指令是「更新好后发布新版」，所以按移植的忠实度发出去。

### 发布记录（v1.8.9）

- 单分支写法：`feat/sonic-workshop-we-original`。功能提交 `b7527d6 feat: 补上音域回响的 Wallpaper Engine 原作（视觉预设 8）` 带新文件 `public/sonic-workshop-preset.js`、vendor 目录 `public/vendor/sonic-workshop/` 四个文件、`public/app.js` / `public/app.css` / `public/index.html` 的接线、新测试 `tests/sonic-workshop-preset.test.js`、修好的 `tests/sonic-topography-preset.test.js` 与 `NOTICE.md`，`APP_VERSION` 仍留 `1.8.8`（保证单独 checkout 也自洽）；五处版本钉与全部文档压在紧随其后的 `e6b2d16 chore(release): 1.8.9` 里。
- PR [#53](https://github.com/oirge/Mineradio/pull/53) → **合并提交** `93fb6ab`（CI `Verify` run `33948043742` 过 PR、`33948050983` 过 push）。绝不 squash，否则打在 `e6b2d16` 上的 tag 会离开 `main` 的可达历史。
- tag `v1.8.9` 打在 `e6b2d16` 且是 **annotated**（tag object `f6c0d70131985bea87a44af7fa0c11044635bd2d`），`git describe origin/main` 回 `v1.8.9-1-g93fb6ab`。
- `Build and Release` run `33948090282` 成功（`--ref v1.8.9 -f tag=v1.8.9`）。**electron-builder 的双草稿第八次复现**：`383148827` 四项资产齐全、`383148828` 只有 blockmap 一个；删掉资产不全的 `383148828` 后发布 `383148827`（**只删 Release、绝不碰 git tag**，删完用 `git ls-remote --tags origin v1.8.9` 复验 tag object 仍在），PATCH 时带 `make_latest="true"`。
- 发布前 `releases/latest` 是 `v1.8.8`，发布后指向 `v1.8.9`；停在 `1.8.6` 的客户端（v1.8.7 的 Release 已不在线）仍是一步跳到最新。
- 四项资产全部回下本机复算核对：

| 资产 | 字节 | SHA256 |
| --- | --- | --- |
| `Mineradio-1.8.9-Setup.exe` | 102594457 | `a5e669a2bdaf2a8c18b9aa69fe093f777f0196a49aeb35b86ac1b9bc45b6570e` |
| `Mineradio-1.8.9-Setup.exe.blockmap` | 106601 | `60b833c358c3c76bd6db32435292bbfeff2f0b77c6dbd333f37d3ff9067335ad` |
| `Mineradio-1.8.9-SHA256SUMS.txt` | 273 | `fec43c4126a765d32ed0a9381712cbe26159ab316032a3b5283af4cea433403f` |
| `latest.yml` | 347 | `1cd12ee7c9bf7d24db120a9586849549951c192439dd9b72c9359e4922a96fc2` |

- 清单 `Mineradio-1.8.9-SHA256SUMS.txt` 里三条（安装器 / blockmap / `latest.yml`）与本机复算全中；`latest.yml` 的 `sha512` = `gq0VMwxaeeYw1CIRA0xnMS6WZfmomHb06lOw04EavfYoWKTYRkvg1i27+dd1bgaSwVg+Gnexwr/0IBy406WNJA==` 与 `size` = `102594457` 与安装器实测一致，`releaseDate` `2026-09-05T05:49:43.701Z`。
- 安装器比 v1.8.8 大了 `284,909` 字节，正好是 vendor 进来的那份 WE 产物（约 1.3 MB 源文件，asar 压缩后的增量）——**vendor 第三方产物会直接抬高安装包体积，这一项以后要一起看**。
- 遗留未修（自 `v1.7.26` 记到现在，本轮仍未动）：`SHA256SUMS.txt` 行尾是 **CRLF**，`sha256sum -c` 直接跑会报 `'…Setup.exe'\r': No such file or directory`，必须先 `tr -d '\r' < Mineradio-1.8.9-SHA256SUMS.txt > /tmp/sums.txt && sha256sum -c /tmp/sums.txt`。
- **v1.8.8 那条 NSIS 静默安装坑仍然有效**（`allowToChangeInstallationDirectory: false` 的 `/S` 装进「上次记住的目录」、真实目录读注册表 `UninstallString`、`/D=` 必须最后且不加引号、快捷方式要自己改 `TargetPath`），见下一节 v1.8.8 的发布记录。本轮**没有**动本机安装（`D:\Mineradio` 还停在 `1.8.8`，用户没要求这一版跟着更）。
- 资产记录分支 `docs/release-assets-v189`（本条记录自己就在这个分支上，PR 与合并提交号下一版补记）。

## v1.8.8 音域回响改成移植上游的地形实现

- 正式发布版本从 `1.8.7` 提升为 `1.8.8`；五处版本钉（`package.json`、`package-lock.json` 两处、`public/app.js` 的 `APP_VERSION`、发布工作流默认 tag）一起动，`tests/version-consistency.test.js` 与 `tests/github-actions-ci.test.js` 各钉一半。**注意 v1.8.7 的 GitHub Release 已经不在了**（tag `v1.8.7` 仍在远端、`releases/tags/v1.8.7` 返回 404、草稿 0 个），所以本版发布时 `releases/latest` 是从 `v1.8.6` 直接跳到 `v1.8.8`；停在 `1.8.6` 的客户端会一步更新到这里。
- **v1.8.7 那一版的判断错在「原项目」指谁。** 我把它读成 CmzYa 的 Wallpaper Engine 作品，扫盘找不到 Workshop 目录就断定「源码不在本机、只能做原创致敬」。用户纠正：「和原项目的回响不一样这是原项目 https://github.com/XxHuberrr/Mineradio」——原项目是本仓库的上游社区分支，它的 `public/sonic-topography-preset.js` 是公开源码，GPL-3.0，和本仓库同许可，本来就该直接移植。
- 现在预设 7 的地形层是**照上游那份 1081 行模块逐段移植**的，落在新文件 `public/sonic-topography-preset.js`（1083 行）。出处链写在文件头与 `NOTICE.md`：上游 [XxHuberrr/Mineradio](https://github.com/XxHuberrr/Mineradio)（commit `89c0d23`）→ 它标注的 [yin-yizhen/sonic-topography](https://github.com/yin-yizhen/sonic-topography) 1.1.1（commit `3ff303e`）→ 原始创意 CmzYa 的 WE 作品（Workshop 物品号 `3747222633`）。
- **移植成独立兄弟脚本、不塞进 `app.js`，是为了不碰着色器字符串机器。** `bloomVs` 由 `vs` 做两次逐字节精确替换派生（锚点 `'uniform float uMouseActive, uPixel, uColorMixT, uLoading;'` 与 `'gl_PointSize = sz * uPixel * uPointScale;'`），地形层用自己的 `ShaderMaterial`，那两句一个字节都不用动。`public/index.html` 在 `app.js` 之前多一行 `<script src="sonic-topography-preset.js"></script>`——必须在前，`window.MineradioSonicTopography` 要先注册。
- 渲染结构：四个 `InstancedMesh`，地形 `BoxGeometry(boxWidth,1,boxWidth)` × gridSize²、悬浮方块 80、流星 20、尾迹 200，全部 `frustumCulled = false`，每帧只写实例矩阵。精度按画质档位封顶 `{省电 112, 均衡 160, 高 192, 极致 224}`，默认密度 46 算出 156×156；`spacing = 168 / gridSize`，柱宽 = `spacing * (0.9/1.05)`。
- **音频量纲是唯一需要适配的地方。** 上游有一套细粒度频谱监听，本项目只有 `{bass, mid, treble, beat, energy}` 五个标量，所以回落成 `readMineradioAudio` 从这五个值里推 8 段频谱与 `kickEnvelope`。上游的涟漪阈值是 `kickEnvelope > 0.58`（0.32 复位）、流星 `> 0.62 且 random < 0.045`，而本项目 `beatPulse` 峰值大约 `0.62~0.92`，所以帧循环里传 `beat: Math.min(1, beatPulse * 1.35)`，不改模块里的阈值。
- **帧钩子的位置是有讲究的：必须排在 `updateSkullParticleLayer(dt, frameShelfState);` 之后**，也就是 `particles.rotation.x/y +=` 已经加完的地方，地形才跟主粒子层共用同一帧的旋转，和上游的顺序一致。每帧传入的 ctx 是模块外预分配、逐帧填字段的（`scene` 1739 行、`orbit` 1951 行、`particles` 4812 行都声明在 ctx 之后，所以声明处只能留空壳），60fps 下不造垃圾。
- 涟漪的 uniform 打包沿用上游：`vec4(x, z, start, ±strength)`，**w 取负号表示白色细涟漪**（军鼓与高频），正号是底鼓的蓝涟漪。`RIPPLE_MAX 10`、`RIPPLE_LIFETIME 4.8`、软淡出从 `2.1` 秒起——这两个常量是插值进 GLSL 的（着色器里出现 `2.10,4.80`）。`syncRippleUniforms` 排在 `updateAudioTriggers` 之前，所以第 N 帧新增的涟漪要到第 N+1 帧才进 uniform，测试把这条也钉住了。
- **画布上单击（不是拖动）会打一道涟漪**：`mouseup` 里判 `!mouseDownAt.hadDrag && !isPointerOverUi(e)`，按压时长换强度（`0.25 + 秒数*2.6`，上限 `3.0`），屏幕坐标映射到 ±17 的世界范围。点界面元素、拖视角都不触发。
- 背景星河在这个预设下压到 `0.82`（`skullBackdropDim`），和上游一致——地形本身够亮，不压会糊成一片。转场谓词 `isSoftFlowPreset` 仍覆盖 5 与 7；相机基线改成 radius `8.4` / phi `0.18`（原来是 `8.6` / `0.16`）。
- **删干净了上一版的自研子系统**：`SPECTRUM_ECHO_PRESET_INDEX`、`updateSpectrumEchoField`、64×64 `DataTexture`（`spectrumEchoTex`）、`uSpectrumTex` uniform 与 sampler 声明、着色器里 `uPreset > 6.5` 的两处分支全部移除，`else if (uPreset < 6.5)` 放宽成 `else`。`grep -n 'spectrumEcho|SPECTRUM_ECHO|uSpectrumTex'` 零命中。`presetMeta[7]` 的说明从 `频谱回响 · 致敬 CmzYa` 改成 `音域地形 · 移植 CmzYa`。
- 打包不用改：`build.files` 本来就是 `public/**/*`，新脚本自动进包；没有任何测试去扫 `index.html` 的 script 标签，新测试把这条也写成断言。
- 验证：全量回归 `939/939` 通过（v1.8.7 基线 `932`，新增 `tests/sonic-topography-preset.test.js` 16 例，删掉已经失效的 `tests/spectrum-echo-preset.test.js` 9 例）。测试用一份 THREE stub 直接读实例矩阵，钉住的是行为而不是数值凑数：流星未激活时藏在 `y = -1000` 且缩放 0、落地正好撒 10 粒尾迹、尾迹一秒内过期、切走预设整层显存释放、冷启动在预设 5 时一个实例都不分配。
- **已知边界：地形的实际观感没有在真实窗口里逐帧核对过。** `node --check` 干净、逻辑由 16 例测试钉住、`939/939` 全绿，但涟漪强度、配色跟封面的搭配这类观感项目只能靠肉眼，发版时仍是未确认状态——用户的指令是「更新好后发布新版」，所以按移植的忠实度发出去，观感问题留待反馈再调。
- 待定：上游仓库里还带着一份 CmzYa 的 WE 打包产物（约 1.26 MB，没有署名文件）与一个桥接页。本轮**没有**把它 vendor 进来，只搬了原生地形层。（后续：这条已在 v1.8.9 结掉，产物按字节 vendor 进来落成预设 8，见文首小节。）

### 发布记录（v1.8.8）

- 单分支写法：`feat/sonic-topography-port`。功能提交 `2d05d20 feat: 音域回响改为移植上游地形实现` 带新文件 `public/sonic-topography-preset.js`、`public/index.html` 那一行 script、`public/app.js` 的删旧 + 接钩子、新测试 `tests/sonic-topography-preset.test.js`，同时删掉 `tests/spectrum-echo-preset.test.js`，`APP_VERSION` 仍留 `1.8.7`（保证单独 checkout 也自洽）；五处版本钉与全部文档压在紧随其后的 `e8c0c9a chore(release): 1.8.8` 里。
- PR [#51](https://github.com/oirge/Mineradio/pull/51) → **合并提交** `77d2302`（CI `verify` run `33944120388` 通过）。绝不 squash，否则打在 `e8c0c9a` 上的 tag 会离开 `main` 的可达历史。
- tag `v1.8.8` 打在 `e8c0c9a` 且是 **annotated**（tag object `f68b0e6c9ee7e13a9b6f666b4d99d978c63f92b4`），`git describe origin/main` 回 `v1.8.8-1-g77d2302`。
- `Build and Release` run `33944212605` 成功（`--ref v1.8.8 -f tag=v1.8.8`）。**electron-builder 的双草稿第七次复现**：`383131750` 四项资产齐全、`383131751` 不全；删掉资产不全的 `383131751` 后发布 `383131750`（**只删 Release、绝不碰 git tag**，删完用 `git ls-remote --tags origin v1.8.8` 复验 tag object 仍在），PATCH 时带 `make_latest="true"`。
- **发布前 `releases/latest` 停在 `v1.8.6`**（v1.8.7 的 Release 已不在线，见本节第 1 条），所以这一版对外是 `1.8.6 → 1.8.8` 的直跳；发布后 `releases/latest` 指向 `v1.8.8`。
- 四项资产全部回下本机复算核对：

| 资产 | 字节 | SHA256 |
| --- | --- | --- |
| `Mineradio-1.8.8-Setup.exe` | 102309548 | `2318b503d461c9e265212abf76e036c72d9cbf45d525f691bbf5551c976af352` |
| `Mineradio-1.8.8-Setup.exe.blockmap` | 106576 | `9c8add6b67ba16898c1ccb17dac6b97ebb400dff3994aa87ec3e43c251b9bf30` |
| `Mineradio-1.8.8-SHA256SUMS.txt` | 273 | `97edd918a7ef542ed7c45d065c25bb2d9688cb456f7a1c8c397d6f0c8ccba80f` |
| `latest.yml` | 347 | `e66bde4f8809c34c2fa467eb0e598867624d67b15959c1bc8ea7ab4f7a177cf2` |

- 清单 `Mineradio-1.8.8-SHA256SUMS.txt` 里三条（安装器 / blockmap / `latest.yml`）与本机复算全中；`latest.yml` 的 `sha512` = `sPc4LaBS1j3I11s8QrUbmAmcnxX6OmqP3WzuBGNa/Q3vjW6viRssPbHk5e6lxSSZCCgAflBJLEUN3JWmdW1y2w==` 与 `size` = `102309548` 与安装器实测一致，`releaseDate` `2026-09-05T04:21:14.957Z`。
- 遗留未修（自 `v1.7.26` 记到现在，本轮仍未动）：`SHA256SUMS.txt` 行尾是 **CRLF**，`sha256sum -c` 直接跑会报 `'…Setup.exe'\r': No such file or directory`，必须先 `tr -d '\r' < Mineradio-1.8.8-SHA256SUMS.txt > /tmp/sums.txt && sha256sum -c /tmp/sums.txt`。
- **本地安装踩坑（用户要求把 `D:\Mineradio` 更到最新版时发现）：`allowToChangeInstallationDirectory: false` 的 NSIS 静默安装会装到「上次记住的目录」，不是你以为的那个目录。** `Mineradio-1.8.8-Setup.exe /S` 连跑三次都 `exitCode=0`，而 `D:\Mineradio\Mineradio.exe` 的 `ProductVersion` 一直是 `1.8.7`——因为它实际装进了 `D:\222\Mineradio`。**判断办法是读注册表卸载项**：`HKCU:\SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\<guid>` 的 `DisplayVersion` 已经是 `1.8.8`，`UninstallString` 指向的才是真实目录（`InstallLocation` 是空的，别指望它）。要指定目录得加 `/D=`，且**它必须是最后一个参数、不能加引号**：`Setup.exe /S /D=D:\Mineradio`。
- **`/D=` 从 Git Bash 直接传会被 MSYS 改写路径**，稳的写法是把 `@echo off` + 整条命令写进一个 `.bat`，再用 `cmd //c '<绝对 Windows 路径>\x.bat'` 跑；`cmd //c x.bat` 配 `cd` 到该目录**找不到文件**（工作目录没传过去），必须给绝对路径。
- 装完还要**自己把快捷方式改回来**：`createDesktopShortcut: true` 只在快捷方式不存在时创建，已经指向旧目录的桌面 / 开始菜单 `Mineradio.lnk` 不会被重写，得用 `WScript.Shell` 改 `TargetPath` / `WorkingDirectory` / `IconLocation`。
- 资产记录分支 `docs/release-assets-v188` → PR [#52](https://github.com/oirge/Mineradio/pull/52) → **合并提交** `2d1d76a`。

## v1.8.7 音域回响视觉预设 + 全屏退出不再黑屏卡顿

> 补记（后于本节写下）：**本节关于「音域回响」的判断是错的，见文首 v1.8.8 一节。** 「原项目」指的是上游社区分支 [XxHuberrr/Mineradio](https://github.com/XxHuberrr/Mineradio)，源码公开且同为 GPL-3.0；v1.8.7 发出去的是自研频谱环，已在 v1.8.8 里整体换成移植实现。下面第 5～12 条（`**新数据通路是这一版的技术核心。**` 那条起到 `转场与相机` 那条止）关于 `DataTexture` / `uSpectrumTex` / `uPreset > 6.5` 的实现细节，以及最后一条验证记录里 `uSpectrumTex` 是 ACTIVE_UNIFORM 那半句，都只作为历史记录保留，源码里已经没有了。第 4 条（WE 集成那条路）仍然有效。全屏退出那半（本节倒数第 5 条到倒数第 2 条）不受影响，仍然有效。

- 正式发布版本从 `1.8.6` 提升为 `1.8.7`；`package.json`、`package-lock.json`（两处 `version`）、前端 `APP_VERSION`（`public/app.js:622`）与发布工作流默认 tag 保持一致，`tests/version-consistency.test.js` 与 `tests/github-actions-ci.test.js` 各钉一半。
- 用户原话（issue 形状，两件事）：「增加视觉预设：希望增加音域回响视觉预设（Wallpaper Engine)(作者CmzYa）。全屏模式退出时，有明显的黑屏卡顿问题。」建议里写的是「可以从原项目的项目代码去接入实现」。
- ~~**原壁纸源码不在本机，所以这一版不是移植。**~~（**这条判断错了**：用户说的「原项目」是上游社区分支 `XxHuberrr/Mineradio`，不是 Workshop 作品本体，那份地形源码一直是公开的。）后台把 `/c /d /e /f` 全盘扫过一遍找 Steam Workshop 目录 `431960`，零匹配；WebSearch 也没能定位到这件作品。加上直接搬 Workshop 作品的代码/素材本身有授权与署名问题，最终在 Mineradio 自己的 shader 框架里做了一个原创的同名同气质预设，`presetMeta` 里写成 `频谱回响 · 致敬 CmzYa`（致敬，不是移植）。**开发版已改为移植上游实现。**
- 另一条路本来就通：项目已有 Wallpaper Engine 集成（`desktop/wallpaper-engine-library.js`，`WALLPAPER_ENGINE_APP_ID = '431960'`，扫 `steamapps/workshop/content/431960` 与 `steamapps/common/wallpaper_engine/projects/myprojects`），用户在 WE 里装了「音域回响」就能直接把真作品当桌面壁纸层或播放器背景板跑。两条路互不影响。
- **新数据通路是这一版的技术核心。** 着色器原本只拿到 `uBass/uMid/uTreble/uBeat/uEnergy` 五个标量，做不出「音域」，所以加了一张 64 频段 × 64 历史行的 RGBA8 `DataTexture`（`spectrumEchoTex`，16 KB，60fps 下约 1 MB/s 上传）：每次推进先 `copyWithin` 把旧行整体下移一行，再把当前频谱写进第 0 行。**故意不用环形索引**——`LinearFilter` 会在环绕处插出一道缝。`DataTexture.flipY = false`，所以纹理 `v = 0` 就是最新行。四个通道：R 归一幅度、G 起振快收尾慢的包络、B 瞬态、A 该行的节拍能量。
- 着色器把角度当音域（`bandN = abs(aUv.x * 2 - 1)`，低音在正下方、两侧升到高音、首尾无缝）、半径当时间（`age = lane / 0.86`），直接用半径去采样这张历史图，于是当下的频谱会一圈圈向外扩散、`decay = pow(1 - age, 1.35)` 衰减、`pos.z = -age * 3.9 + ...` 沉成漏斗纵深。外圈 14% 的 lane 留给只吃高频的空气尘，避免画面边缘硬切。
- 分频是对数桶：`ensureSpectrumEchoBins` 从 bin 2 起、以 `len * 0.55` 为上界按几何步长铺 64 段，保证严格递增且每段至少一个 bin，低频窄高频宽。行推进 `SPECTRUM_ECHO_PUSH_INTERVAL = 1/48`（64 行 ≈ 1.33s 回响），**掉帧时最多补一行、不做追赶式连推**，否则回响会突然抽一下。
- 其他 7 个预设一分开销都没有：`updateSpectrumEchoField` 第一行就是 `if (!fx || fx.preset !== SPECTRUM_ECHO_PRESET_INDEX) return;`；进出这个预设都 `resetSpectrumEchoField()`，否则再次进入会先闪一帧上次残留的频谱。停播后不再取样但历史继续推进，旧回响一路走到外圈自然散尽，而不是冻在最后一帧。
- 着色器分支的三条硬约束：① 星河/安魂那支收成 `else if (uPreset < 6.5)`，预设 7 用最后的 `else`；② `vBright` 与 `gl_PointSize` 里 `uPreset > 6.5` 的分支**必须排在 `> 4.5` 之前**，否则会被星河那一支吃掉；③ 唱片专属的 `vinylHiResGuard` 用 `step(3.5, uPreset) * (1.0 - step(4.5, uPreset))` 夹住，不许溢到 7。
- **新 sampler 只能挂在 `uniform sampler2D uCoverTex, uPrevCoverTex, uEdgeTex, uRippleTex, uSpectrumTex;` 那一行。** `bloomVs` 是由 `vs` 做两次精确字符串替换派生的（`'uniform float uMouseActive, uPixel, uColorMixT, uLoading;'` 与 `'gl_PointSize = sz * uPixel * uPointScale;'`），这两句必须保持逐字节不变。
- **本轮唯一真实踩坑：`var len = frequencyData.length;` 在 `public/app.js` 里必须唯一。** `tests/audio-analysis-hot-path.test.js:139` 拿它当切片起锚，我第一版在 `updateSpectrumEchoField` 里也声明了同名局部变量、而且位置更靠前（4242 行 vs 43278 行），`indexOf` 直接切到我的函数上，那条常驻测试的「单次扫描只能有一个 for」当场变成 2。改名 `binCount` 才修好。**帧循环钩子也因此只放在 `uniforms.uEnergy.value = audioEnergy;` 之后**，绝不进被钉住的单次扫描区。
- 转场与相机：`wallpaperFlow` 提成共享谓词 `isSoftFlowPreset(preset)`（覆盖 5 和 7），铺满视野的连续场只给极轻的一下（`duration 0.30`、`uBurstAmt 0.05`、`camPunch 0.04`），硬炸开会撕碎整片粒子。`setPreset` 给 `p === 7` 的基线是 radius `8.6` / phi `0.16` / theta `0`（`orbit.baselineTheta` 那行没动）。
- **全屏退出黑屏卡顿的根因是遮罩被后到的信号一路顺延。** 退出时窗口尺寸跳变、边界还原、`leave-full-screen` 状态推送会连发好几轮，原本每一轮都重排回亮计时器，等于让遮罩一直等最后一个信号，看上去就是一段黑屏。现在 `scheduleFullscreenTransitionReveal` 只允许提前（`if (revealDue && due >= revealDue) return;`），resize 或尺寸已跳变用 50ms、只有状态推送用 110ms。
- 硬上限 `FULLSCREEN_TRANSITION_MAX_COVER_MS = 320` **独占 `deadlineTimer` 一个计时器槽**，resize/state 只能重排 `revealTimer`、抢不掉它，所以遮罩时长有确定上界。动作前摇 110ms（遮罩铺好才调原生退出）、收尾 220ms；降低动效偏好下是 20 / 90 / 30 / 80。
- `desktop/main.js` 的 `applyWindowedBounds` 边界已经到位时不再重复 `setBounds`（`const settled = current.x === target.x && ...`），但仍然 `sendWindowState(mainWindow)`；`leave-full-screen` 与 `leave-html-full-screen` 都立刻把状态推给渲染层。
- CSS 只动了必须动的：**窗口壳过渡不能带 `filter`**（`#desktop-window-shell` 承载 WebGL 画布，加 filter 会让整窗每帧重新合成），只留 `will-change:transform`；遮罩层 `#fullscreen-transition-layer` 用 `rgba(0,0,0,.62)`，回亮 `transition:opacity .2s`。
- 验证：全量回归 `932/932` 通过（v1.8.6 基线 `916`，本轮新增 16 例：`tests/spectrum-echo-preset.test.js` 9 例 + `tests/fullscreen-exit-transition.test.js` 7 例）。着色器**在真实 GLSL 编译器上编译链接过**——Electron + SwiftShader 跑了一遍 vs/fs/bloomVs/bloomFs，两个 program 都 link 成功，`uSpectrumTex` 是 ACTIVE_UNIFORM（证明它真的被用上、没被优化掉）。**但这个预设和重调后的全屏过渡都没有在真实窗口里肉眼看过。**

### 发布记录（v1.8.7）

- 单分支写法：`feat/spectrum-echo-preset`。功能提交 `b9c0a73 feat: 新增音域回响视觉预设并消除全屏退出黑屏卡顿` 带 `public/app.js`、`public/app.css`、`desktop/main.js` 与两个新测试文件、`APP_VERSION` 仍是旧值（保证单独 checkout 也自洽）；版本钉与全部文档压在紧随其后的 `c0b1b1e chore(release): 1.8.7` 里。两件事共用一个功能提交是因为它们在 `public/app.js` 里各占一段、拆提交要靠交互式暂存，本环境不支持 `git add -i`。
- PR [#49](https://github.com/oirge/Mineradio/pull/49) → **合并提交** `ba9cf40`（CI `verify` run `33938412938` 通过）。绝不 squash，否则打在 `c0b1b1e` 上的 tag 会离开 `main` 的可达历史。
- tag `v1.8.7` 打在 `c0b1b1e` 且是 **annotated**（tag object `929ed72`），`git describe origin/main` 回 `v1.8.7-1-gba9cf40`。
- `Build and Release` run `33938522336` 成功（`--ref v1.8.7 -f tag=v1.8.7`）。**electron-builder 的双草稿第六次复现**：`383104376` 四项资产齐全、`383104377` 只有 `Mineradio-1.8.7-Setup.exe.blockmap` 一项，两份都记在 `2026-09-05T02:14:24Z`；草稿在 `releases/tags/<tag>` 上会 404，只能枚举 `releases?per_page=8` 比资产清单。删掉资产不全的 `383104377` 后发布 `383104376`（**只删 Release、绝不碰 git tag**，删完用 `git ls-remote --tags origin v1.8.7` 复验，tag object 仍是 `929ed72`），PATCH 时带 `make_latest=true`，`releases/latest` 已指向 `v1.8.7`。
- **新踩坑：`gh api` 没有 `--output` 参数**（那是 `gh release download` 的），回下资产只能把 stdout 重定向到文件（`subprocess.check_call([...], stdout=fh)`）。第一版校验脚本用了 `--output`，直接吐 usage 退 1。
- 四项资产全部回下本机复算核对：

| 资产 | 字节 | SHA256 |
| --- | --- | --- |
| `Mineradio-1.8.7-Setup.exe` | 102299619 | `cee716c827b0cb2e6f3dfcf78ed6b18f65c83ea4683292d6200acea4c8709781` |
| `Mineradio-1.8.7-Setup.exe.blockmap` | 106442 | `5ea176942f8852d66f4a8b4352c2a9c8a852c32eb3d2139305c3850706f27c39` |
| `Mineradio-1.8.7-SHA256SUMS.txt` | 273 | `61dfd378a169b8c469a4f47e21a93e76f584a7e9a1cb62c03ae4a950a6ebcfcc` |
| `latest.yml` | 347 | `460c556845359366b338feb26e4fb9f174adce16a5001bc949ae3e7da1fa5e91` |

- 清单 `Mineradio-1.8.7-SHA256SUMS.txt` 里三条（安装器 / blockmap / `latest.yml`）与本机复算全中；`latest.yml` 的 `sha512` = `SKgjuXuFfQX8YGCvU5MRx8rGTD1z8cyM/+NQzLSTL5PoyarCfJvivwPsQa0a3wjfISkn08+cXTyziCkcfmE77Q==` 与 `size` = `102299619` 与安装器实测一致，`releaseDate` `2026-09-05T02:16:49.212Z`。
- Release 正文照旧写短：预设三条 + 全屏三条 + 安装说明，并明确写了「这是原创预设、不是移植原壁纸」与「装了原作可以走现有壁纸功能」，工程细节留在本文件与 `docs/PROJECT_MEMORY.md`。
- 资产记录分支 `docs/release-assets-v187` → PR [#50](https://github.com/oirge/Mineradio/pull/50) → 合并提交 `5965b3a`。

## v1.8.6 左下小封面接上歌曲详情
- 正式发布版本从 `1.8.5` 提升为 `1.8.6`；`package.json`、`package-lock.json`（两处 `version`）、前端 `APP_VERSION`（`public/app.js:622`）与发布工作流默认 tag 保持一致，`tests/version-consistency.test.js` 与 `tests/github-actions-ci.test.js` 各钉一半。
- 用户原话：「你加上一个这个封面可点击进入歌曲详情界面就行了」，指左下角 `#thumb-wrap` 里那张 64px 小封面。改动只有两行：`public/index.html` 的 `#thumb-cover` 加 `onclick="openTrackDetailModal('song')"` 与 `title="歌曲详情"`，`public/app.css` 里 `#thumb-cover` 那条规则加 `cursor:pointer`。
- **一行 JS 都没新增。** `openTrackDetailModal` 自带 `if (!song) { showToast('先播放或选择一首歌'); return; }`，而且 `#thumb-wrap` 在拿到 `.visible` 之前是 `pointer-events:none`，所以空闲状态下这张封面根本点不到，不需要额外守卫。
- 中途试过的另一版被用户推翻，已完整还原：原本先把 `#thumb-artist` / `#control-artist` 的 `openTrackDetailModal('artist')` 改成 `'song'`（让上下两行一致），用户回「这个不用改了」，两处现在仍然是歌手详情。**歌名进歌曲详情、歌手行进歌手详情这个分工是设计，不要再顺手改。**
- 底部控件的 `#control-cover` 没有一起改：它是 `aria-hidden="true"` 的装饰性 `div`，挂点击要连带处理无障碍语义，用户这次只点了左下那张，不扩范围。
- `#thumb-cover` 规则里那句 `transition:transform .15s ease` 是历史遗留、当前没有任何 `:hover` 规则触发它，本轮**故意没有**补 hover 缩放，`tests/now-playing-detail-click.test.js` 用 `assert.doesNotMatch(appCss, /#thumb-cover:hover/)` 把这个「不加」也钉住了。
- 验证：全量回归 `916/916` 通过（上一版基线 `912`），新增 `tests/now-playing-detail-click.test.js` 4 例。**四例先在改前源码上对跑过**，封面 `onclick` 与 `cursor:pointer` 两条判红。`public/app.css` 只动了一行（第 573 行加 `cursor:pointer`）；**真实窗口里没有肉眼点过。**

### 发布记录（v1.8.6）

- 单分支写法：`feat/thumb-cover-song-detail`。功能提交 `9d8c90a feat: 左下小封面可点击进入歌曲详情` 只带 `public/index.html`、`public/app.css` 与新测试、`APP_VERSION` 仍是旧值（保证单独 checkout 也自洽），版本钉与全部文档压在紧随其后的 `56789cf chore(release): 1.8.6` 里。
- PR [#46](https://github.com/oirge/Mineradio/pull/46) → **合并提交** `c5daf7c`（CI `verify` run `33858115753`，8m9s 通过）。绝不 squash，否则打在 `56789cf` 上的 tag 会离开 `main` 的可达历史。
- tag `v1.8.6` 打在 `56789cf` 且是 **annotated**（tag object `482e668`），`git describe origin/main` 回 `v1.8.6-1-gc5daf7c`。
- `Build and Release` run `33858921728` 成功（`--ref v1.8.6 -f tag=v1.8.6`）。**electron-builder 的双草稿第五次复现**：`382615797` 四项资产齐全、`382615798` 只有 `latest.yml` 与安装器两项，同一秒创建（两份的安装器字节数还完全一致，只能靠资产条数区分）；草稿在 `releases/tags/<tag>` 上会 404，只能枚举 `releases?per_page=8` 比资产清单。删掉资产不全的 `382615798` 后发布 `382615797`（**只删 Release、绝不碰 git tag**，删完用 `git ls-remote --tags origin v1.8.6` 复验，tag object 仍是 `482e668`），PATCH 时带 `make_latest=true`，`releases/latest` 已指向 `v1.8.6`。
- 四项资产全部回下本机复算核对：

| 资产 | 字节 | SHA256 |
| --- | --- | --- |
| `Mineradio-1.8.6-Setup.exe` | 102296745 | `c3f0689db4363945299aa393c238757e80644eba2afd7ce06536bef1f4ad953f` |
| `Mineradio-1.8.6-Setup.exe.blockmap` | 106455 | `efc90bc824cc3a0f3f32b1be88f35508d1d4b7b566cd0589acb95b9358b87d42` |
| `Mineradio-1.8.6-SHA256SUMS.txt` | 273 | `a993748d29a52d1045f280f747b951c235f38da4cdfad4ba89e8bdbccc3c28a6` |
| `latest.yml` | 347 | `5f053cfba1e5921aa95d96f4dc2d92f7c48a4b1b12eae31bac1c8d096b9de71f` |

- 清单 `Mineradio-1.8.6-SHA256SUMS.txt` 里三条（安装器 / blockmap / `latest.yml`）与本机复算全中；`latest.yml` 的 `sha512` = `rwNH3m4Kk1YWCguYz2yuKTWNNuOkWJ86z/LwCXyYyhKbrTESXLjn1ct4SuZ1lfFOr9lMCbHMD6OFhBR+A/cn2w==` 与 `size` = `102296745` 与安装器实测一致，`releaseDate` `2026-09-04T09:40:31.496Z`。
- Release 正文照旧写短：三条行为说明 + 一句「歌名 / 歌手两行未改」+ 安装说明，工程细节留在本文件与 `docs/PROJECT_MEMORY.md`。
- 资产记录分支 `docs/release-assets-v186` → PR [#47](https://github.com/oirge/Mineradio/pull/47) → **合并提交** `e2b10ce`。

## v1.8.5 播放统计漏账：结算点、防抖写入、无时长文件、最小化空档
- 正式发布版本从 `1.8.4` 提升为 `1.8.5`；`package.json`、`package-lock.json`（两处 `version`）、前端 `APP_VERSION`（`public/app.js:622`）与发布工作流默认 tag 保持一致，`tests/version-consistency.test.js` 与 `tests/github-actions-ci.test.js` 各钉一半。
- 用户原话：「修复一下」，指的是歌曲详情里「播放统计」对很多歌一直是空的。查出三个真漏账点加一个连带的持久化漏洞。**45 秒 / 一半进度 / 听完这三条结算门槛是设计，一字未动** —— 跳过的歌不记账，修完之后仍然会有歌显示空态。
- **`flushPersistentVisualState` 原本不结算听歌会话。** 它绑在 `beforeunload` / `pagehide` 上，只存歌词布局、自由相机、音量和播放会话，退出前正在听的那一首永远不进统计。补上 `finalizeListenSession(false)`，照既有 `public/app.js:22425` 的写法套 `typeof` 守卫。`finalizeListenSession` 内部会把 `listenSession` 置空，所以两个事件都触发也只结算一次。
- **顺着查出更前面一层：结算写的那份必然丢。** `scheduleLocalUserStateWrite` 是 120ms 防抖，页面卸载时那个 `setTimeout` 不会再执行。拆出 `runLocalUserStateWrite(id)`（立即执行一条并取消定时器）与 `flushLocalUserStateWrites()`（冲全部），待写载荷改存进 `localUserStatePendingWrites`（原来只活在定时器闭包里，外面冲不出来）。**`function scheduleLocalUserStateWrite(id, value, legacyKey)` 这行签名不能改**，`tests/complete-optimization-gates.test.js:58` 钉着。自定义封面 / 歌词 / 歌词候选 / 节拍图 / 节拍偏好 / 音效档案同一个漏法，一起好了。
- **不能靠改 hydrate 的取值优先级来兜这个洞。** `hydrateLocalUserStateRecord` 是 IndexedDB 记录优先、legacy `localStorage` 兜底，所以卸载时同步写 `localStorage` 是白写：下次启动照旧读到那份更旧的 IDB 记录。唯一正确的做法是把 IDB 写入本身提前发起。
- **`updateListenStatsTick` 第一行的 `!audio.duration` 让结算门里的 30 秒兜底成了死代码。** APE/DSF 走虚拟 WAV、元数据没解析出来时 `audio.duration` 是 NaN，一旦在这里早退 `listenMs` 恒为 0，`(!audio || !audio.duration ? session.listenMs >= 30000 : false)` 这条永远不可能成立。门槛改成只看 `audio.paused`，`maxProgress` 那行自己用 `isFinite(duration)` 兜。
- **最小化空档原本一次只补 4200ms。** `schedulePlaybackTickTimer` 在 `document.hidden && !isLiveBackgroundKeepMode()` 时直接不排 tick，回前台那一次的增量被 `Math.min(..., 4200)` 吃掉，后台听三分钟只记 4.2 秒，等于后台听歌只能靠 `maxProgress >= 0.5` 兜。改成音频与墙钟推进量对得上（差值不超过 `max(1500, paired * 0.25)`）才整段补回，上限 `LISTEN_TICK_CATCHUP_MAX_MS = 1800000`。**关键性质：补账基数始终是 `Math.min(deltaByAudio, deltaByWall)`，两个时钟对得上只提高上限、绝不抬高基数** —— 所以拖进度条（音频跳、墙钟不跳）、卡顿（墙钟跳、音频不跳）、长时间暂停三种情形都不可能被记成收听。原来那句 `delta < 8000` 在 4200 上限下恒真、本就是死代码，跟着去掉。
- 测试切片锚点：`tests/listen-stats-accounting.test.js` 切 `var LISTEN_TICK_CATCHUP_MAX_MS = ` 到换行加 `var appPerfMarks`（上限从源码里切出来，测试不硬编码）、`function beginListenSession(` 到 `function mostPlayedSong(`（计时与结算拼在同一个 realm 跑，listenMs 是真算出来的）、`function flushPersistentVisualState() {` 到 `window.addEventListener('beforeunload'`、`function runLocalUserStateWrite(` 到 `function hydrateLocalUserStateRecord(`，**重命名或拆分这四处前先 grep 一遍 tests 里的锚点字符串**。
- 验证：全量回归 `912/912` 通过（上一版基线 `905`），新增 7 例。**新增的七例先在修前源码上对跑过一遍、七例全红**，确认钉子真的拦得住回归。界面零改动，`public/index.html` 与 `public/app.css` 一行未动；**真实窗口里的播放统计本轮没有肉眼验证过**。


### 发布记录（v1.8.5）

- 单分支写法：`fix/listen-stats-accounting`。修复提交 `368cbf6 fix: 播放统计漏账（关窗口不结算 / 无时长文件不计时 / 最小化空档只补 4.2 秒）` 只带代码与测试、`APP_VERSION` 仍是旧值（保证单独 checkout 也自洽），版本钉与全部文档压在紧随其后的 `cf39700 chore(release): 1.8.5` 里。
- PR [#44](https://github.com/oirge/Mineradio/pull/44) → **合并提交** `eec04ed`（CI `verify` run `33853860300`，3m5s 通过）。绝不 squash，否则打在 `cf39700` 上的 tag 会离开 `main` 的可达历史。
- tag `v1.8.5` 打在 `cf39700` 且是 **annotated**（tag object `726c1e2`），`git describe origin/main` 回 `v1.8.5-1-geec04ed`。
- `Build and Release` run `33854258862` 成功（`--ref v1.8.5 -f tag=v1.8.5`）。**electron-builder 的双草稿第四次复现**：`382584070` 四项资产齐全、`382584071` 只有 `latest.yml` 与安装器两项，同一秒创建；草稿在 `releases/tags/<tag>` 上会 404，只能枚举 `releases?per_page=8` 比资产清单。删掉资产不全的 `382584071` 后发布 `382584070`（**只删 Release、绝不碰 git tag**，删完用 `git ls-remote --tags origin v1.8.5` 复验，tag object 仍是 `726c1e2`），PATCH 时带 `make_latest=true`，`releases/latest` 已指向 `v1.8.5`。
- 四项资产全部回下本机复算核对：

| 资产 | 字节 | SHA256 |
| --- | --- | --- |
| `Mineradio-1.8.5-Setup.exe` | 102298702 | `ba121bc4512593f930ca62c538ab507cfc191e25644023c034f50c1b54026e04` |
| `Mineradio-1.8.5-Setup.exe.blockmap` | 106442 | `5a63b07b658bfcee63a3222ae5da39f4ffa3c77e7f7b9ef7a098bb4336ebdd43` |
| `Mineradio-1.8.5-SHA256SUMS.txt` | 273 | `87bc49834370070d5588f349eb470d56e7af9d1df3ed9546bc93f4500455c7b8` |
| `latest.yml` | 347 | `09714f16d4e9552baf14ec44752498a7354f88a8315fbaa11516233518389545` |

- 清单 `Mineradio-1.8.5-SHA256SUMS.txt` 里三条（安装器 / blockmap / `latest.yml`）与本机复算全中；`latest.yml` 的 `sha512` = `3FEp9sFr73b2Hv7ErGoA/lvJUJfKms8o0hYmBiakTQxlYOattjl6xqOGPeEQzTz/lgXZ+5D1Dn2a/5IRSLa1pw==` 与 `size` = `102298702` 与安装器实测一致，`releaseDate` `2026-09-04T08:41:35.537Z`。
- Release 正文按用户「更新介绍简单明了不要说废话」的要求写短：四条修复 + 一句「三条门槛不变、界面无改动」+ 安装说明，没有展开工程细节（细节在本文件与 `docs/PROJECT_MEMORY.md` 里）。
- 资产记录分支 `docs/release-assets-v185` → PR [#45](https://github.com/oirge/Mineradio/pull/45) → **合并提交** `3d996df`。

## v1.8.4 音乐库维护：拿不准的结论必须单独报，不能塞进名单也不能咽掉
- 正式发布版本从 `1.8.3` 提升为 `1.8.4`；`package.json`、`package-lock.json`（两处 `version`）、前端 `APP_VERSION`（`public/app.js:595`）与发布工作流默认 tag 保持一致。`tests/version-consistency.test.js` 钉前三处，`tests/github-actions-ci.test.js` 钉 `release.yml` 里的 `description` 与 `default` 必须等于 `v` 加 `package.json` 版本，**漏一处就会红**。
- 用户原话：「继续更新发布v1.8.4」加一棵树：`音乐库维护` 下挂 `重复检测` / `失效文件` / `无封面` / `无歌词` / `标签异常`。**五项被当成明确的验收清单**，每项各自配了断言。
- **本轮最重要的一条设计结论：三态判定，拿不准的单独报。** 无封面 / 无歌词 / 标签异常都可能在「还没扫到」的状态下被问，二值判定只有两条路 —— 报成异常（整库刚导入时会把所有歌都报一遍）或算成正常（真缺封面的歌会被永久漏掉），两条都错。所以每条结论是 `has` / `none` / `unknown` 三态，`unknown` 的数量单独摊在卡片副标题上写成「N 首待扫描」，既不许并进缺失数，也不许悄悄咽掉。
- **`localCoverLoaded` / `localLyricLoaded` 为真且没有内容，本身就是「确认没有」的定论，不需要再查格式能不能读。** 因为后台扫描与轻扫描落空时，**只有可截断格式才置 `localCoverLightScanned` / `localLyricLightScanned`，否则直接置 `localCoverLoaded` / `localLyricLoaded`**。原本设计里要用的 `canReadTruncatableEmbeddedCover` / `canReadTruncatableEmbeddedLyrics` 因此整个去掉了，少了两处跨切片依赖。判定顺序里 **`localLyricLoaded` 必须排在「同目录有同名歌词文件」之前**，否则一个空的或解密失败的 `.lrc` 会被永远算成「有歌词」。
- **重复检测归一化不剥 `(Live)` / `(Remix)`。** 剥掉会把现场版和录音室版判成同一首 —— 这类误报比漏报难受得多。归一化只做 `toLowerCase` 加去空白加去成对符号。分组键是 `归一标题 + String.fromCharCode(1) + 归一艺术家`，**用控制字符当分隔符是因为归一后的标题里绝不会剩下控制字符**；源码写成 `String.fromCharCode(1)` 而不是裸控制字符（`public/app.js:7101` 那处既有的裸 `\x01` 是老代码，没有跟着改）。撞键之后 `localLibraryMaintenanceDuplicateLike` 复核：体积相同直接算重复，时长都大于 0 且相差超过 2 秒的摘掉，**时长还没读出来时返回 `true`（不摘）**，免得扫描进度改变结论。标题空到连文件名都兜不出来时分组键为空串，那些歌只进「待扫描」，不然会挤成一大组假重复。
- **失效文件不跟着曲库现算。** 它必须问磁盘，而 `invalidateLocalLibraryCategoryIndex()` 每次歌单查表都会被调用 —— 把探测结果挂在同一份缓存上，那份磁盘结论活不过一次渲染。所以 `localLibraryMaintenanceProbe` 单独存活、**故意不被 `invalidateLocalLibraryMaintenanceIndex()` 清掉**；结果按 `localKey` 记，改过标签的歌 `localKey` 会变、自然匹配不上、自己掉出名单。
- **新增 IPC `mineradio-local-music-probe-entries`，主进程只回状态码。** 之前没有任何按文件问存在性的通道（`refreshLocalMusicFileEntries` 只从快照回灌、根本不 stat 磁盘）。新的 `probeAuthorizedLocalFiles` 套 `trustedMainFrameHandler`，逐条先走 `resolveAuthorizedLocalFile` 再 `fs.promises.stat`，回一个与入参**等长且同序**的 `states` 数组，取值只有 `ok` / `missing` / `blocked`，返回体只有 `states` / `checked` / `ok` / `truncated` 四个键，**任何文件内容都不出主进程**。**`blocked` 必须和 `missing` 分开** —— 授权失败不等于文件被删，混成一个会把一整批误报成丢失。单次上限 `LOCAL_LIBRARY_PROBE_MAX = 2000` 且截断如实回 `truncated: true`，并发宽度 `LOCAL_LIBRARY_PROBE_CONCURRENCY = 8`。渲染层按 `LOCAL_LIBRARY_MAINTENANCE_PROBE_BATCH = 400` 切批，每批回来刷一次面板；**回来的 `states` 长度和这一批对不上就整批作废抛 `PROBE_STATES_MISMATCH`**，绝不按位置错配（错配的表现是把还在的歌报成失效）。
- **资产扫描不改 `localKey`，所以「长度 + 首尾键」的签名认不出内嵌封面 / 歌词刚读完。** 另加一个 `localLibraryMaintenanceEpoch`，在 `syncLocalSongAssetFields`（资产结论的唯一汇流点）顶上用 `typeof` 守卫着加一 —— 守卫是必需的，`tests/local-cover-full-residency.test.js` 与 `tests/local-lyric-cache-residency.test.js` 会把那个真函数切进 vm。
- 桶表查询一律走 `localLibraryMaintenanceBucket()` 的 `hasOwnProperty` 闸门，和 v1.8.3 那个 `constructor.mp3` 的坑同源：`library-fix:constructor` 这种 kind 不能把 `Object.prototype` 上的东西取出来当名单。
- 界面零改动：五项是 `localLibraryCategoryHomeCardsHtml()` 里的第三段卡片，点进去复用整套既有的分类列表渲染器，**`public/index.html` 与 `public/app.css` 一行未动**。失效文件那一项抬头把「播放全部」换成「重新检测」（文件已经不在了，播只会一路报错），卡片上也不给 ▶。
- 测试切片锚点：`tests/library-maintenance.test.js` 切 `function normalizeLocalPlaylistKind(kind)` 到 `function localSongIndexByKey(songs, key)`（模型段）、`function localLibraryCategoryHeadHtml(view, count)` 到 `/* 分组项也走面板的懒加载额度`（渲染段，与模型段拼在同一个 realm 跑，卡片上的数字是真算出来的）、`function renderLocalLibraryPlaylistPanel(opts)` 到 `function toggleLocalLibraryLike(index)`（空态源码断言）、`desktop/main.js` 的 `async function probeAuthorizedLocalFiles(paths)` 到 `async function refreshLocalMusicFileEntries(folderPath, snapshotOrFiles)`（主进程探测），**重命名或拆分这些函数前先 grep 一遍 tests 里的锚点字符串**。
- 顺带改了一处既有测试：`tests/local-library-categories.test.js` 原来钉 `selectLocalPlaylist(libraryKindCard.getAttribute(...))` 一整个表达式，点击钩子为了拿 kind 判断要不要起首次探测拆成了 `var libraryKind = …;` 两行，断言跟着改成钉这两行的组合，语义没变。
- 验证：全量回归 `905/905` 通过（上一版基线 `881`），新增 `tests/library-maintenance.test.js` 24 例。**五张卡片与检测结果在真实窗口里的观感本轮没有肉眼验证过**，结论全部来自 `node:vm` 跑真实源码加源码断言。
- 发布链路：单分支 `feat/library-maintenance`，功能提交 `0600945 feat: 音乐库维护（重复检测 / 失效文件 / 无封面 / 无歌词 / 标签异常）`（只带代码与测试，`APP_VERSION` 仍是旧值，保证单独 checkout 也自洽），版本钉与全部文档压在紧随其后的 `chore(release): 1.8.4`（`3db1947`）→ PR #42 → **合并提交** `00c3c42`（绝不 squash，否则打好的 tag 会离开 `main` 的可达历史）。CI `verify` 5m37s 通过。
- tag `v1.8.4` 打在 `3db1947` 上且是 **annotated**（tag object `f30c41b`），`git describe origin/main` 回 `v1.8.4-1-g00c3c42`，说明它确实在 `main` 的可达历史里。
- `Build and Release` run `33844427366` 成功（`--ref v1.8.4 -f tag=v1.8.4`，约 2 分钟）。**electron-builder 的双草稿第三次复现**：`382519938`（四项资产齐全）与 `382519939`（只有 `latest.yml` 与 `Setup.exe` 两项）同一秒创建，草稿在 `releases/tags/v1.8.4` 上会 404，只能用 `gh api "repos/oirge/Mineradio/releases?per_page=8"` 枚举出来比资产清单。删掉资产不全的 `382519939`（**用 `gh api -X DELETE .../releases/<id>` 只删 Release，绝不碰 git tag**，删完 `git ls-remote --tags origin v1.8.4` 复验 tag 还在），发布 `382519938`。
- 标题与正文照旧手工设：Python 拼 UTF-8 JSON 管进 `gh api -X PATCH .../releases/382519938 --input -`，带 `{name, body, draft:false, prerelease:false, make_latest:"true", tag_name}`；`releases/latest` 复验回 `v1.8.4`。**中文绝不走 argv**。
- 四项资产已全部回下本机复算核对（`Mineradio-1.8.4-Setup.exe` `102297421` 字节 SHA256 `c97e040a0caea82f7cc2e67d2d724f97d492c6f57a8cc3b668a47689b3de0f4a`、`Mineradio-1.8.4-Setup.exe.blockmap` `106477` 字节 SHA256 `2555d1ba5b17c651a7a61bd0f51ad3f8470a5c4b364725212b6600a8c30c71ab`、`latest.yml` `347` 字节 SHA256 `c622e60706e68d0b965c5120c9fc337c9e93ed3f2c4e4f50fc2b966d27aa412d`、`Mineradio-1.8.4-SHA256SUMS.txt` `273` 字节 SHA256 `5aa29dcf9eac62bfd2d112f9d2fe3d9eff1aa2cf7ebf00a1312f4f2b190fa031`）：清单里三条自校验全中，`latest.yml` 的 `sha512` `CNrRZTMi3ECGc0XDJ5bNxVVw3NdnpKoR/ReqvZ5/KSqQcEgSYkBKaMScF3T8/k4DxLqP6AnzHJdZAcqjZQ/2TQ==` 与 `size` 也和安装器实测一致。
- 资产记录分支 `docs/release-assets-v184` → PR [#43](https://github.com/oirge/Mineradio/pull/43) → **合并提交** `7d7b50d`。

## v1.8.3 QRC 加密歌词：非标准 3DES 只能靠已知答案钉住
- 正式发布版本从 `1.8.2` 提升为 `1.8.3`；`package.json`、`package-lock.json`（两处 `version`）、前端 `APP_VERSION`（`public/app.js:595`）与发布工作流默认 tag 保持一致。`tests/version-consistency.test.js` 钉前三处，`tests/github-actions-ci.test.js` 钉 `release.yml` 里的 `description` 与 `default` 必须等于 `v` + `package.json` 版本，**漏一处就会红**。
- 用户原话：「1.8.3 做成：QRC 加密歌词支持 + 歌词格式兼容增强例如QRC 加密 / 歌词优先级 / 同名多歌词选择 / 歌词编码自动识别 / 歌词时间轴异常修复 更新好后发布新版」。五件事都在这一版里，`v1.8.2` 明确留下的「加密 QRC 本轮不解密」与「同名多份歌词按枚举顺序取第一个」两条已知边界正好是前两件。
- **QRC 用的 3DES 不是标准 3DES，这是本轮最重要的一条结论。** QQ 音乐在野那份 DES 移植里至少有五处与规范不同：S 盒里两组笔误（`15,2,8,15` 与 `10,10`）、PC-2 用了 `pos - 27` 的偏移量、密钥按**小端** 32 位字取、跑 15 轮之后再补一个半轮、末轮**不交换**左右半边。任何一处照规范写都会得到完全不同的密文。**所以 `node:crypto` 的 `des-ede3` 不能当参考实现** —— 一开始想用它交叉验证，输出对不上才回头逐位读在野实现。
- **既然没有权威参考，就自己造一个独立的：** 用 `BigInt` 按位重写了一份同语义的 DES（临时脚本，不进版本库），与生产里的 `Int32Array` 位运算版逐轮比对，两份独立写法给出同一个答案才算数。**这比「加密再解密能还原」有意义得多** —— 往返测试对一个写错了的置换表同样成立。
- **测试里钉的是已知答案向量，不是往返。** 六组 KAT（三个密钥 × 加解密，输入固定 `0011223344556677`）加一段全链密文：`plain = '[1000,2000]密(1000,500)文(1500,500)'` ↔ `cipher = 'B5B302E9D93FE91A…'`。密文是用移植版自己的反向链 `E(K1) → D(K2) → E(K3)` 加 `node:zlib` deflate 造出来的，再走生产的 `qrcDecryptedLyricBytes` / `decodeLyricFileBuffer` / `readLocalLyricText` 三条入口解回明文。六组输出还额外断言**互不相同**，防止哪天密钥表被写成同一个值也照样绿。
- **解密链方向：`D(K3) → E(K2) → D(K1)`**，注意中间那一步是加密。密钥 `"!@#)(*$%"` / `"123ZXC!@"` / `"!@#)(NHL"` 是格式公开常量、不是凭据，源码注释里写明了，免得以后被当硬编码密钥清掉（和 `v1.8.2` 的 `KRC_XOR_KEY` 同一处理）。
- **密文识别只看内容，且必须先排除明文。** 两种载体：十六进制文本（大小写、CRLF 都无所谓，空白跳过后**半字节数必须是 16 的整数倍**）与二进制密文（**必须含控制字符且长度对齐 8 字节**）。带 BOM 的直接判成文本 —— 否则一份 UTF-8 BOM 开头的歌词有机会碰巧满足「含控制字符 + 长度对齐」。纯 ASCII 的明文 LRC 天然被十六进制分支挡住（含非十六进制字符），但**它同时也不含控制字符**，两条都不成立才安全。`decodeLyricFileBuffer` 里 KRC 的 `krc1` 魔数判定排在 QRC 之前，因为魔数是强特征、代价也更低。
- **解密或解压失败一律返回空歌词，不抛异常。** 沿用 `v1.8.2` 的取舍：歌词坏了不该把整首歌的播放流程带崩。
- **`.qrc` 的 MIME 必须改成 `application/octet-stream`（`server.js` 与 `desktop/main.js` 两处）。** `v1.8.2` 给的是 `application/xml; charset=utf-8` —— 那时 `.qrc` 只可能是明文，现在它可能是二进制密文，挂着 charset 走一遍文本解码就废了。改之前先 grep 过 tests，没有测试钉住旧值。
- **歌词格式优先级动的是既有行为，所以规则要能复现。** `LOCAL_LYRIC_FORMAT_RANK` 把逐字（`qrc`/`krc`/`ttml`/`yrc`）排 0、`lrc` 排 1、字幕（`ass`/`srt`/`vtt`）排 2、`txt` 排 3、认不出的后缀排 4，同级用既有的 `compareLocalFilePath` 破平。**「精确路径 → 同目录同名 → 模糊名」三级匹配层次没有变**，优先级只在同一层内比 —— 否则一个隔了三层目录的 `.qrc` 会抢掉同目录的 `.lrc`，那是另一种意义上的错。
- **候选桶查表必须验自有属性，这是本轮唯一一个自己撞出来的真缺陷。** 桶的键直接来自用户磁盘上的文件名，所以 `maps.byPath['constructor']` 会取出 `Object` 构造函数本身；它有 `.length === 1`，于是被当成「长度 1 的候选数组」，`bucket[0]` 是 `undefined`，一个空候选就这么混进去了 —— 表现是 `findLocalLyricFile` 返回 `undefined` 而不是 `null`。写入侧原先已经挡过 `__proto__`，读取侧漏了。现在统一走 `localLyricCandidateBucket()`，`hasOwnProperty` 一道闸。**能被这条路径撞到的键只有小写形式**（`constructor` / `toString` / `valueOf` / `__proto__`），因为键都过了 `toLowerCase`。
- **`localLyricPickForSong` 里的 `picks[key]` 没有跟着改，是查过之后的决定。** 那里的键一律由 `songCustomCoverKey` 生成、必带 `local:` / `local-id:` / `meta:` 前缀，原型键构造不出来；跟着改等于给不存在的问题加代码，也会和旁边 `getCustomLyricEntry` 的既有写法不一致。
- **编码识别的关键取舍：合法 UTF-8 绝不重猜。** `isStrictUtf8Bytes` 逐字节验编码长度、连续字节、overlong、代理区与超出 U+10FFFF，通过就直接返回 —— 现有 UTF-8 歌词必须一个字节都不变。**它对「结尾截断在多字节字符中间」返回 `true`**（`i + need >= len` 就放过），这是有意的：歌词会走范围读取，尾巴被切断不代表编码不是 UTF-8。副作用是流中间的单个坏字节仍会让它判否、进候选打分环节 —— 那正是想要的。BOM-less UTF-16 靠零字节分布嗅（`oddZero > evenZero * 8 && oddZero * 10 >= pairs * 3`，反向同理），少于 8 字节不猜。候选打分数的是 U+FFFD 加 C1 控制符（`0x80`–`0x9f`）与私用区（`0xe000`–`0xf8ff`），因为 GBK 文本按 `windows-1252` 解出来不会产生替换字符、只会产生一片 C1 —— **光数 U+FFFD 是选不出正确编码的**。
- **时间轴那五处修的都是「在野写法」而不是规范写法。** 原来的正则是 `\[(\d{1,2}):(\d{1,2})(?:\.(\d{1,3}))?\]`，问题有三个：分钟只到两位（一小时以上的长音频整行丢掉）、小数位只到三位、`[mm:ss:cc]` 这种拿冒号当小数点的老写法完全不认。新正则 `\[(\d{1,3}):(\d{1,2})(?::(\d{1,2}))?(?:\.(\d{1,6}))?\]` 配 `lyricLineTagToSeconds` 的三段判断：**三段全是冒号时按 `mm:ss:cc` 算，小时字段只出现在带小数点的四段形式里** —— `[01:02:03.400]` 是 `hh:mm:ss.fff`，`[01:02:50]` 是 `mm:ss:cc`。小数位改成**按实际位数缩放**（`digits / 10^len`，超过 6 位截断），否则 `[00:01.1234]` 会被当成 `1.234` 秒。
- **`[offset:±N]` 的符号方向是规范定的、和直觉相反：正值表示歌词提前出现**，所以换算成负的秒数增量。偏移过头的行 `shiftLyricTagTime` 夹到 0 而不是留负数 —— 负时间会把 `lines.sort((a,b) => a.t - b.t)` 之后的高亮定位带乱。Enhanced LRC 的逐字标记也要跟着偏移，所以 `parseEnhancedLrcBody` 多收了一个 `offsetSeconds` 参数。
- **同名多歌词的手动选择：`syncLocalSongAssetFields` 不传播 `localLyricFile`，所以另写了 `propagateLocalLyricPick`。** 前者被 `tests/local-lyric-cache-residency.test.js` 钉着字段清单，往里加字段等于改那条驻留契约；单独写一个只跨 `localLibrarySongs` / `playQueue` / `playlist` 按 `localKey` 复制歌词文件与候选清单，风险局限在本功能内。切换时要清的状态有六项（`localLyricText` / `localLyricTagName` / `localLyricLoaded` / `localLyricLightScanned` / `localLyricCacheHydrated` / `localLyricResidencyReleased`），其中 **`localLyricCacheHydrated` 要置 `true`**（不是 `false`）—— 置 `false` 会让下一次 `ensureLocalLyricsForSong` 先回头读一遍磁盘缓存，把刚被用户换掉的那份又灌回来。
- **界面沿用「能不动 UI 就不动 UI」：** `public/index.html` 只在已有的自定义歌词弹窗里多一个 `<div id="local-lyric-pick-row" class="btn-row" style="display:none">`，复用现成的 `btn-row` / `modal-btn` 样式类，候选按钮运行时生成，**`public/app.css` 一行未动**。候选少于两个时整行隐藏并 `textContent = ''` 清空。
- 已知边界：**手上没有一个真实的加密 QRC 文件。** 结论全部来自源码逐条断言加两份独立实现互证；真实文件在窗口里的逐字高亮、桌面歌词窗口与双行布局下的表现本轮没有肉眼验证过。真实的 GBK 歌词、UTF-16 歌词同理。
- 验证：全量 Node 回归 `881/881` 通过（`main` 基线 `871`），新增 `tests/lyric-format-hardening.test.js` 10 例，全部用 `node:vm` 跑生产源码切片。`node --check` 过了 `public/app.js`、`desktop/main.js`、`server.js`，两个 JSON 可解析。
- **测试写法上踩的坑（会再遇到，记一下）：`vm.runInNewContext` 建的是新 realm，往沙箱里注入 `Object` / `Array` 只是遮住全局绑定 —— vm 里用字面量造出来的对象和数组仍然继承 vm realm 的原型。** 所以 `assert/strict` 的 `deepEqual`（等于 `deepStrictEqual`）对着 vm 产物一定失败。解法是先 `{ ...obj }` / `Array.from(arr)` 搬进宿主 realm，或者从 vm 里把 realm 内建原型显式导出来（`this.objectPrototype = Object.getPrototypeOf({})`）再断言。这一轮在格式优先级表和候选清单两处各撞了一次。
- **另一个坑：Edit 工具的匹配会把反斜杠 u 转义和真实字符看成同一个东西**，所以「把注释里误写的转义序列改回中文」这类修复用它做不了（会报 old/new 完全相同），得用 Python 直接改文件。往源码里写不可见字符（U+FEFF）同理，用 `String.fromCharCode(0xfeff)` 而不是字面量。**在这台机器上，走 bash heredoc 的文本里连续两个反斜杠会被折叠成一个**，所以带反斜杠的正则文本要么单写、要么绕开 Python 源码（本轮的文档片段都是先 `cat` 成文件、再用只含 ASCII 的 Python 拼接）。
- 发布链路：一个分支 `feat/qrc-lyrics-and-format-hardening` 带两个提交 —— `12a6dec feat: QRC 加密歌词与歌词格式兼容增强`（只带代码与测试，`APP_VERSION` 仍留在 `1.8.2`，因为版本闸只校验传入 tag 与 `package.json` 是否一致，功能提交本身不必先动版本）、`bb55abd chore(release): 1.8.3`（10 个文件 `+103/-11`，五处版本钉一起动）。PR #39 的 CI `verify` 通过（2m9s），走**合并提交** `02ad7a6e5ba31b95004983fa564d9d9ec3f59fa2` 并入 `main`，`git merge-base --is-ancestor bb55abd origin/main` 为真。
- **tag `v1.8.3` 打在 `bb55abd81af73d585583a668fead95d165837158`，是 annotated tag（tag object `3f5df0bb46e9976fdca02499c240d7bba76f9a6e`，`git cat-file -t v1.8.3` 回 `tag`）。** 打完 `git describe origin/main` = `v1.8.3-1-g02ad7a6`，多出来的那一个提交就是合并提交本身。
- **`Build and Release` 只对着刚打出来的 `v1.8.3` 派发**（`--ref v1.8.3 -f tag=v1.8.3`），run `33835548298` 成功。
- **electron-builder 的双草稿又原样来了一次**（`v1.8.2` 已经记过，这轮完全复现）：同一秒 `2026-09-04T04:04:57Z` 建出两个草稿 —— `382473294` 四个资产齐全，`382473295` 只有一份逐字节相同的 `.blockmap` 副本，两个的 `body` 都是 `null`。`gh api repos/oirge/Mineradio/releases/tags/v1.8.3` 对草稿一律返回 404，**只有 `releases?per_page=8` 枚举才看得见它们**。确认 `382473295` 没有任何独占内容后只删这一个 Release，git tag ref 复查仍是 `3f5df0b`，**tag 一个字节都没碰**。
- 发布动作照旧手工：把 `{name, body, draft:false, make_latest:"true", tag_name}` 在 Python 里拼成 JSON 管给 `gh api -X PATCH repos/oirge/Mineradio/releases/382473294 --input -`，**中文不经 argv**。标题 `Mineradio v1.8.3 QRC 加密歌词能读了，同名多份歌词自己挑`，正文沿用 `v1.8.2` 的三段式（`## 下载` / `## 变更` / `## 歌词怎么放`）。发布后 `releases/latest` 回 `v1.8.3`、`draft=false`。
- 这一轮**四个资产同样全部回下本机复算过**：四个 SHA256 与 Release API 的 `digest` 逐一相同，`Mineradio-1.8.3-SHA256SUMS.txt` 自校验三行全 `OK`，`latest.yml` 里的 `sha512` 与本机对 exe 复算的一致，合起来 `ALL OK`。
  - `Mineradio-1.8.3-Setup.exe` `102292559` 字节 `89f13540d9513786b78cccb27834e481935ace7df3848517c61be5f67bf4d81c`
  - `Mineradio-1.8.3-Setup.exe.blockmap` `106465` 字节 `b5eb09dde6303389b9b5db31f38ead74c54de817b3784ec94f69d6b082108688`
  - `latest.yml` `347` 字节 `0407cefff30159b63abe32479706a96a2c794e4dffb56aeea256aa0d8e41bc88`
  - `Mineradio-1.8.3-SHA256SUMS.txt` `273` 字节 `54636485ac71cbd23c63fdec0407b286c27bada546bb3a08ac59b72c7242f17f`
  - `latest.yml` 里的 exe `sha512` = `+Y1GEec2Y9I8kv6hZV3rHkT4eAKyWSsqrTGOwZXJbjoWxWpSlFQJ3PBfuAawVVst89Hu3AZog5k0DcaGi5+glA==`，`releaseDate` `2026-09-04T04:14:49.248Z`。
- 遗留未修（自 `v1.7.26` 记到现在，本轮仍未动）：`release.yml` 的 `Generate SHA256 checksums` 用 pwsh 写清单，行尾仍是 **CRLF**，所以在 Linux / Git Bash 下校验必须先 `tr -d '\r'`。
- **本轮新教训：`json.load(sys.stdin)` 在这台 Windows 上按本地代码页解码，不是 UTF-8。** `gh pr view --json title` 的中文因此显示成乱码，一度让人误判「PR 标题写坏了」；换成 `subprocess.run(...).stdout.decode('utf-8')` 复核后标题一直是对的。核对任何中文字段都别经 `sys.stdin`，`v1.8.2` 那次 PR #38 的「乱码」也是同一个假警报。

## v1.8.2 多格式歌词 KRC / QRC / TTML：分流顺序就是语义
- 正式发布版本从 `1.8.1` 提升为 `1.8.2`；`package.json`、`package-lock.json`（两处 `version`）、前端 `APP_VERSION`（`public/app.js:591`）与发布工作流默认 tag 保持一致。`tests/version-consistency.test.js` 钉前三处，`tests/github-actions-ci.test.js` 钉 `release.yml` 里的 `description` 与 `default` 必须等于 `v` + `package.json` 版本，**漏一处就会红**。
- 用户原话：「在最新版的基础上继续更新目前歌词： 有显示即可 升级： 多格式歌词 支持： LRC KRC QRC TTML等」。
- **「有显示即可」被当成明确的范围界定，不是随口一句。** 三种新格式解析进播放器原有的 `{t, duration, text, words, charCount, source}` 歌词行就算完成，不为它们做任何新界面 —— 逐字高亮、桌面歌词窗口、双行歌词、翻译自动识别全部沿用现成实现。合本仓「能不动 UI 就不动 UI」。LRC 早已支持，本轮真正新增的是 KRC / QRC / TTML。
- **`parseTimedLyricText` 的分流顺序本身就是语义，不是随手排的：** TTML 标签 → QRC XML 容器 → LRC → **KRC → QRC** → YRC → WebVTT → ASS → SRT。前两步认标记语言，所以 TTML 正文里的方括号不会被 LRC 的时间轴正则抢走。
- **最关键的一条：KRC 与 QRC 的嗅探绝对不能排在 `parseYrcText` 之后。** 三种逐字格式的行头长得一模一样（`[起点,时长]`），唯一的区别是词项分隔符 —— KRC 是 `<偏移,时长,0>正文`、QRC 是 `正文(起点,时长)`、YRC 是 `(起点,时长,0)正文`。而 `parseYrcText` 认到行头就收，**找不到自己那种词项也照样吐一个 `yrc-line` 整行**，只把 `(\d+,\d+,\d+)` 剥掉。所以排在它后面的表现不是报错，而是「歌词显示出来了、但没有逐字，正文里还夹着 `<0,400,0>` 这种标记」—— 一个只能靠肉眼发现的静默降级。第一版就是把两个嗅探写在 YRC 之后，靠去读 `parseYrcText` 的回退分支才发现；测试里已经钉了一条专门的顺序断言（`'KRC 必须排在 YRC 之前，否则会被当成无逐字的整行'`）。
- **教训一般化：往「多个解析器按顺序试、谁返回非空算谁的」这种分流里加新成员时，先去读排在前面那些解析器的兜底分支，而不是只读它们的正例。** 排前面的有多宽容，决定了排后面的还有没有机会被叫到。
- **分流认格式自身特征，不认后缀名。** 用户手里的歌词文件后缀经常和内容不符（下载工具乱改、手动改名）。TTML 认 `<tt[\s>]…<p[\s>]`、QRC 容器认 `LyricContent=` 属性、KRC 加密二进制认 `krc1` 魔数。附带好处是改过后缀的加密 KRC 也读得出来，而且四处后缀清单只管「这个文件要不要当歌词看」，不参与选解析器。
- **KRC 明文与 `krc1` 加密二进制走同一条入口。** 头 4 字节是 `krc1`，其后整段按格式公开的 16 字节常量循环异或（源码注释里写明了**这是公开的格式常量、不是凭据**，免得以后被当硬编码密钥清掉），还原出来是 deflate 流：`0x78` 开头先试 `'deflate'`、否则先试 `'deflate-raw'`，两种都试一遍。解压用 `DecompressionStream` + `Response` —— 这两个在 Chromium 和 Node 18+ 都是全局对象，所以**没有引入任何新依赖**，同一份代码在渲染层跑、在 `node:vm` 测试里也跑。**解压失败返回空字符串而不是抛异常**：歌词坏了不该把整首歌的播放流程带崩。
- **KRC 的词项时间是相对行首的偏移，读进来必须加上行起点换成绝对时间**（YRC / QRC 写的是绝对毫秒）。这是三种格式里唯一一处语义差异，看错就是逐字高亮整行往左漂。
- **QRC 两种载体都收：** `<Lyric_1 LyricType="1" LyricContent="…"/>` 的 XML 容器（属性值里的 `&#10;`、`&amp;` 这类实体要展开）和把正文直接落成文本的裸 body。少数导出工具漏写最后一个词项的时间标记，正文剩一截在标记之外 —— 补成「从上一个词项结束到行尾」，**「宁可时间粗一点也不丢字」是本轮明确定下的取舍**，静默丢字比时间不准严重得多。
- **`reg.lastIndex` 必须在 `while ((m = reg.exec(s)))` 的循环体里就地取，不能等循环结束后再读。** `exec` 返回 `null` 的那一次会把 `lastIndex` 归零，循环外读到的永远是 `0` —— 上一条那个补尾逻辑第一版没生效就是这个原因，也是本轮唯一一个纯 JS 语义坑。
- **TTML 的词项 span 用负向前查只匹配最内层**（`<span\b([^>]*)>((?:(?!<span\b)[\s\S])*?)<\/span\s*>`），否则外层那个包整行的 span 会把正文再吃一遍、行文本直接翻倍（测试里有一例嵌套 span 钉着）。`ttm:role="x-translation"` / `x-roman"` 的译文与罗马音不进正文，**剔的时候要连它在 `plainBody` 里的那一段一起去掉**，否则整行回退路径又把译文捡回来。时间既认 `hh:mm:ss.fff` / `mm:ss.fff` 时钟，也认 `12.5s` / `500ms` / `1.5m` / `1h` 偏移量；帧和 tick 没有帧率信息，按无效处理。只写了 `begin` 的词项按下一个词项的开始收尾，最后一个退到整行的 `end`。
- **整段 TTML 用扫描而不是 `DOMParser`**，因为解析逻辑要能在没有 DOM 的 `node:vm` 切片里跑 —— 本仓的测试全靠切生产源码进 vm，用 DOM API 等于这段代码没法单测。
- **`finalizeLyricLineDurations` 的第二个参数决定「格式明确写出来的时长」保不保得住。** 传 `true` 才跳过 `[0.45, 12]` 那道 LRC 时代的钳制。KRC / QRC 的行头时长是格式写死的，和字幕 cue 同等对待，所以两个都传 `true`；LRC / YRC 的时长是从下一行推断出来的，继续走钳制。测试里用一条 20 秒的行钉死这件事。
- **读文件从「顺手返回字符串」拆成「先拿字节、再决定怎么解码」，这是能加二进制格式的前提。** 原来的 `readLocalTextFile` 三条读取通道（`file.arrayBuffer` / 桌面 `readLocalFileRange` / `FileReader`）都直接吐文本；抽出 `readLocalTextFileBytes` 之后，歌词走 `readLocalLyricText`（字节 → 认魔数 → 必要时解密 → 解码），其它调用方行为一字不变，既有内存测试断言的零拷贝性质也保住（字节视图直通 `decodeLocalTextBuffer`）。
- **这一改会挪动「按锚点切源码」的既有测试的边界，两处都是改完跑测试才红出来的：** `tests/local-file-range-memory.test.js` 的切片起点要跟着改成 `'async function readLocalTextFileBytes('`（旧边界会把新函数留在切片外、`ReferenceError`），`tests/local-lyric-cache-residency.test.js` 里的桩函数名要从 `readLocalTextFile` 改成 `readLocalLyricText`。**凡是重命名或拆分被 vm 切片覆盖的函数，先 grep 一遍 tests 里的锚点字符串。**
- **`.krc` / `.qrc` / `.ttml` 必须同时进四处清单，少一处是「某条路径下歌词读不到」而不是报错：** `public/app.js` 的 `LOCAL_LYRIC_FILE_RE`、`desktop/main.js` 的 `LOCAL_LIBRARY_EXTS` + `LOCAL_LIBRARY_MIME`、`server.js` 的 `LOCAL_FILE_MIME`、`public/index.html` 的两个导入 `accept`（单文件与文件夹各一个）。新测试直接遍历后缀数组去断言这四处，以后加第十种格式漏一处就会红。**`.krc` 的 MIME 必须是 `application/octet-stream` 且不挂 charset** —— 加密二进制被当文本走一遍解码就废了。
- 界面一行未动：`public/index.html` 只有两个 `accept` 属性各多三个后缀（`:888` / `:889`），**`public/app.css` 没有改动**。
- 已知边界：**加密的 QRC 网络负载（三重 DES + zlib）本轮不解密** —— 落到磁盘的 `.qrc` 通常已经是明文 XML 或裸 body，这两种都能直接读；同名多份歌词文件（`歌.lrc` 与 `歌.qrc` 并存）仍按文件枚举顺序取第一个，**没有引入按后缀排优先级的规则**，那会改掉现有 `.lrc` / `.txt` 的既有行为、超出本轮范围。
- 验证：全量 Node 回归 `871/871` 通过（`main` 基线 `864`），新增 `tests/multi-format-lyrics.test.js` 7 例，全部用 `node:vm` 跑生产源码切片；其中 KRC 加密二进制那一例用 `node:zlib` 反向打包出真实的 `krc1` 文件（zlib 头与 raw deflate 两种）再走生产解码链往返，并单独钉了「损坏数据返回空串不抛异常」。`node --check` 过了 `public/app.js`、`desktop/main.js`、`server.js`，两个 JSON 可解析。
- **仍未肉眼验证的是新格式自己那条链：** 三种真实歌词文件在窗口里的逐字高亮、桌面歌词窗口与双行布局下的表现，以及真实加密 KRC 文件的读取，本轮都没有在本机 Electron 里看过；结论全部来自源码逐条断言。
- 发布链路：一个分支 `feat/multi-format-lyrics` 带三个提交 —— `78eb3c6 docs(release): 勘误 v1.7.27 资产被重新构建覆盖`（与本轮功能无关的独立勘误，见本节最后一条）、`4876f55 feat: 歌词支持 KRC / QRC / TTML，逐字时间轴进原有歌词行结构`（只带代码与测试，`APP_VERSION` 仍是 `1.8.1`，所以这个提交自身版本一致、单独 checkout 也不会红）、`59cf556 chore(release): 1.8.2`（五处版本钉点 + 全部文档一次性改完）。**这个「功能提交只带代码、版本与文档全压在 `chore(release)` 里」的切法是照 `v1.8.1` 的 `94c22c6` / `d61dfc6` 逐个 `git show --stat` 数出来的**，第一次把文档误并进功能提交，重切了一次。PR #37 以**合并提交** `b044893` 合入 `main`（不能 squash，否则 tag 脱离 `main` 祖先链）。PR 上 `verify` 通过（run `33767748657`，1m25s）。
- **tag `v1.8.2` 打在 `59cf556`，是 annotated tag（tag object `5321ce4a`，`git cat-file -t v1.8.2` 回 `tag`）。** 这轮一次就打对了 —— `v1.8.1` 那次先打成 lightweight 被 `git describe` 跳过，教训直接照用 `git tag -a`；打完 `git describe origin/main` 回 `v1.8.2-1-gb044893`，是仓库惯例的形状。派发前先确认 `59cf556` 已是 `origin/main` 的祖先。
- **`Build and Release` 只对着刚打出来的 `v1.8.2` 派发**（`--ref v1.8.2 -f tag=v1.8.2`），run `33768025814` 成功（2m50s，`2026-09-03T14:38:17Z` → `14:41:07Z`，`headBranch` 是 tag `v1.8.2`）。Release 非草稿非预发布、`target_commitish` 为 `main`，`repos/oirge/Mineradio/releases/latest` 回 `v1.8.2`（`gh release view --json isLatest` 本机 `gh` 没这个字段，会报 `Unknown JSON field`，用 `gh api …/releases/latest --jq .tag_name` 代替）；四项 Windows x64 资产远端 `state=uploaded`：`Mineradio-1.8.2-Setup.exe` `102282675` 字节 / SHA256 `28cb1ed7268b16f7af953668da7bd19a20efd761c194c6f1ddfe1ef0ede32707`；`.blockmap` `106455` 字节 / `28a9f75976316ef920d3109045b5c2e1321eddf85d995541283439a0a2a084eb`；`latest.yml` `347` 字节 / `8d1a43bff01dfb9024394fffc66c22d9e9284831a1158d7a6d7bf00a821dc513`（`version: 1.8.2`，`releaseDate: '2026-09-03T14:40:53.233Z'`）；`Mineradio-1.8.2-SHA256SUMS.txt` `273` 字节 / `e555d53f44b0ec88efc3d7ecc00878a3f7dd22d4ee11cf3dc120e767ab42d3bd`。不生成 Portable ZIP。
- 这一轮**四个资产全部回下本机复算过**：四个 SHA256 与 Release API 的 `digest` 逐一相同，`tr -d '\r' < Mineradio-1.8.2-SHA256SUMS.txt | sha256sum -c -` 三行全 `OK`，`latest.yml` 里的 `sha512`（`N81WW4WAGp/1lI4QC2RmaAqQdwsO5QKylReK+rPpt5O5tWClGcVd7xhGAJrfCsJVWsHpaMaUKSDY8CN2SlpkWw==`）与 `size`（`102282675`）对着下回来的安装包逐字节对上。**102 MB 的安装包一次 `curl` 拉到 83 MB 超时**，改成先单独拉三个小资产、再用 `curl -sSL -C - --retry 5` 断点续传补完 exe。
- **新教训：`release.yml` 从来不创建 Release，只 `gh release upload --clobber`；Release 是 `npm run build:win` 那步带了 `GH_TOKEN` 之后 electron-builder 的自动发布器建的草稿 —— 而它按资产并发上传时会抢出两个草稿。** 本轮 `v1.8.2` 就同时躺了 `382099367`（四个资产齐全、正确）与 `382099368`（只有一个字节相同的重复 `.blockmap`，`body` 为 `null`），两个都是 `draft:true`、同一秒创建、同名 `1.8.2`、同 tag。草稿不对外可见，但**同一个 tag 上多出一个草稿会让下一次 `gh release upload` 认错目标**，所以发布前必须先枚举一遍：`gh api "repos/oirge/Mineradio/releases?per_page=8" --jq '.[]|select(.tag_name=="vX.Y.Z")|{id,draft,assets:(.assets|length)}'`。**草稿不能用 `gh api …/releases/tags/vX.Y.Z` 查**，那条路径不返回草稿、只会给 404。确认多出来那个没有独有内容（`body` 为 `null`、资产 digest 与正式那个重复）之后删掉它；删 Release 不会动 git tag，删完 `git/ref/tags/v1.8.2` 仍在。
- 发布动作本身也是手工的：`gh api -X PATCH repos/oirge/Mineradio/releases/382099367 -f name=… -F draft=false -F make_latest=true -f body="$(cat 说明文件)"`。标题与正文按 `v1.8.1` 的三段式写（`## 下载` 点名四个资产、`## 变更` 对齐 CHANGELOG、`## 歌词怎么放` 列全九个后缀），正文先落到一个不进版本库的临时文件里再喂进去，发完删掉。
- 遗留未修（自 `v1.7.26` 记到现在）：`release.yml` 的 `Generate SHA256 checksums` 用 pwsh `Out-File -Encoding utf8` 写清单，行尾仍是 **CRLF**，所以在 Linux/Git Bash 下校验必须先 `tr -d '\r'`，直接 `sha256sum -c` 会报格式错。改法是 `[IO.File]::WriteAllText($path, ($lines -join "`n") + "`n")`。
- **本轮另有一条独立勘误已先行提交（`78eb3c6`）：** 对着旧 tag `v1.7.27` 重新派发过一次 `Build and Release`，`release.yml` checkout 的是传入 tag 而不是 `main`，版本闸因此放行、四个资产被重新构建并 `--clobber` 覆盖。**`Build and Release` 只许对着刚打出来的新 tag 派发**，详见 v1.7.27 小节的勘误段。

## v1.8.1 整机备份 mineradio.backup：身份存 {folder, rel}，换机重算
- 正式发布版本从 `1.7.29` 提升为 `1.8.1`（**中间的 `1.7.30` 与 `1.8.0` 都没有发布过安装包**：`1.7.30` 是本轮功能开发期间的内部续版号，用户在发布时点名要 `1.8.1`，于是五处钉点一次性改到 `1.8.1`，两个空号不打 tag、不建 Release）；`package.json`、`package-lock.json`（两处 `version`）、前端 `APP_VERSION`（`public/app.js:591`）与发布工作流默认 tag 保持一致。`tests/version-consistency.test.js` 钉前三处，`tests/github-actions-ci.test.js` 钉 `release.yml` 里的 `description` 与 `default` 必须等于 `v` + `package.json` 版本，**漏一处就会红**。
- 用户原话：「再最新版的基础上继续更新增加：导出：`mineradio.backup` 包含：`{ version:2, database: { songs, playlists, favorites, history }, config: { theme, eq, player }, paths: { musicFolders } }` 默认不备份：❌ 音频 ❌ 大封面缓存 ❌ 临时文件 然后：新电脑导入。」
- **需求给的四段结构一字未改照搬成落盘格式**（`version` / `database` / `config` / `paths`），只多一段 `meta`（`app` / `appVersion` / `exportedAt` / `counts`）用来在导入前肉眼确认这文件是哪台机器哪一版导的。`tests/mineradio-backup-export-import.test.js` 用 `assert.deepEqual(Object.keys(payload), …)` 钉死顶层与每段的键序，往里加字段会红。
- **「新电脑导入」这一句才是整个设计的约束源头：备份里一处绝对路径都不能有。** 本机歌曲身份 `localKey` = `绝对路径:size:mtime`，歌单 / 收藏的引用键是 `local-key:` + 它，SQLite 的 `song_key` 也是它 —— 直接存下来，换机后盘符一变全体扑空（文件明明在，只是路径不同）。所以每首歌、每条歌单引用、每条历史记录都改存 `{folder, rel, size, mtime}`（`folder` 是音乐文件夹下标，`rel` 是相对路径），导入时按新根重新拼绝对路径、重算 `localKey` / `pathKey` / 引用键 / `song_key`。
- **`rel` 必须保留原始大小写，所以不能直接用 `normalizeLocalLibraryPathKey` 的结果切。** 那个函数会 `toLowerCase()`，拿它切出来的 `rel` 拼回去会得到全小写路径 —— Windows 上还能打开，但 `localKey` 逐字符对不上原值，同机导入就复不出原来的身份。`mineradioBackupRelPath` 的写法是「用归一化后的串算长度、从原始串尾部切」，两边长度天然相同（归一化只做分隔符替换 + 小写，不改长度）。
- **拼回去要用目标机器的原生分隔符，不能一律用 `/`。** `mineradioBackupPathSeparator` 看根路径：含 `\` 或形如 `X:` / `X:\` / `X:/` 的判为 Windows 用 `\`，其余用 `/`。`localKey` 是逐字符比较的，分隔符错一个就等于换了一首歌。
- **判断「备份里的音乐文件夹在不在这台机器上」踩了一次死路：不能用 `readLocalFileRange` 去探文件。** `desktop/main.js` 的 `resolveAuthorizedLocalFile` 要求目标路径已经在**之前某次扫描登记过的授权根**之下，全新会话里授权表是空的，探任何备份里的路径都必然 `LOCAL_FILE_NOT_AUTHORIZED` —— 用它做存在性判断会把「同机导入」也误判成「换机导入」，每次都弹选择框。改用 `api.refreshLocalMusicFiles(folder, [])`：主进程侧 `refreshLocalMusicFileEntries` 先 `rememberLocalMusicRoot`（不是目录就抛），再只重建传进去的那批记录 —— 传空数组等于「只验目录、不走盘」，顺带把根登记进授权表，代价接近零。
- **换机分支的三态要分清：** 探到了 → 用探回来的 `folderPath`（主进程归一化过的写法）；探不到但用户选了新目录 → 用新目录；探不到且用户取消 → **返回 `null`，整个导入放弃、一个字节都不写**（返回 `[]` 会被当成「没有音乐文件夹」继续往下覆盖歌单，这是本轮最容易写错的一处）。
- **播放次数与收藏不需要给 SQLite 加新方法。** `bumpPlayStat` 是累加语义（`play_count = play_count + excluded.play_count`、`last_played_at = MAX(...)`），新机器上是空表所以累加等于赋值；`setFavorite` 只动 `favorite` / `favorite_at`、保留播放列。两个方法都不依赖 `files` 表，所以曲库还没扫描就能先把统计灌进去。**代价是同机重复导入会把次数翻倍** —— 这正是导入要两步确认的原因，写在代码注释里。
- **`lastPlayedAt` 传 `0` 会被主进程当成「现在」**（`toInt(input.lastPlayedAt) || Date.now()`），那样「有播放次数但没有最近播放时间」的歌会集体假装刚刚听过、污染最近播放列表。统一垫 `1`（1970 年那一毫秒）：次数保住，排序上仍然排在所有真实记录之后。
- **导入策略是「写全部存储 → 抹掉换机后无效的临时文件 → 重启」，不做热重载。** 歌单、收藏、入库时间、听歌统计、主题、音效、播放器设置分散在 localStorage / `desktop-ui-state.json` / IndexedDB 用户态 / SQLite 四层，逐个子系统热重新应用等于把启动流程重写一遍。直接重启（`api.restartApp()`，浏览器下 `location.reload()`）让曲库重扫与引用解析走原本的启动路径。
- **抹掉的临时文件是：** `mineradio-local-library-snapshot-v1`、`mineradio-local-library-index-v1`（走 `localStorage.removeItem`，它们本来就不在持久镜像白名单里）、`mineradio-queue-snapshots-v1`、`mineradio-playback-session-v1`、`mineradio-song-resume-v1`（走 `removePersistentLocalStorageItem`，要连 `desktop-ui-state.json` 里的镜像一起清，否则重启后旧值会被镜像顶回来）。
- **`config.player` 是白名单，不是「把 localStorage 全存下来」。** 导出时按 `MINERADIO_BACKUP_PLAYER_KEYS`（16 个键，与 `app.js` 里的常量逐一对齐，有测试钉住）逐个读；导入时也只认这 16 个键 —— 否则一个手改过的备份文件就能往 localStorage 里塞任意键值。`null` 值跳过，不写成字符串 `"null"`。测试里专门用手写 JSON 塞了一个 `"__proto__"` 键（`JSON.parse` 会把它变成真正的自有属性），确认白名单挡得住。
- **音效档案的真身在 IndexedDB 用户态（`user-fx-archives`），localStorage 里那份是旧版遗留。** 导出优先读用户态、读不到才回落 `readUserFxArchives()`；导入写用户态并删掉 localStorage 旧键，否则启动时旧档案会把刚导入的顶回去。听歌统计同理（`listen-stats` 用户态 + `mineradio-listen-stats-v1` 旧镜像）。
- **历史记录里的 `cover` 一律清成 `''`。** 那是 base64 dataURL，一条几十 KB，几百条就把「几 MB 的备份」吹成几十 MB —— 属于用户点名不要的「大封面缓存」。历史条数上限 `MINERADIO_BACKUP_HISTORY_LIMIT = 180`，取的就是本机听歌记录自己的上限（`normalizeListenStatsState` 里 `compactListenStatsHistory(null, data.history, 180)`）—— 备份存得比本机能留的更多没有意义。
- **两步确认没有做弹窗，遵「能不动 UI 就不动 UI」。** 第一次点「导入」只 `showToast` 一句并记下时间戳，`12s` 内再点才真的走；在途时用 `mineradioBackupImportPending` 挡住重复点击，并留 `120s` 过期逃生门 —— 浏览器的文件选择框在用户直接关掉窗口时不会回调，没有这道逃生门按钮会永久卡死。
- 主进程两个新 handler（`mineradio-export-backup-file` / `mineradio-import-backup-file`）都套 `trustedMainFrameHandler`，**并且特意插在 `mineradio-export-json-file` 之前**：`tests/import-json-file-size-limit.test.js` 是按 `ipcMain.handle('mineradio-import-json-file'` → `ipcMain.on('mineradio-ui-state-read-sync'` 这对锚点切源码的，插进那段里会污染它的切片。导入侧先 `statSync` 卡 `64 MiB` 再读，保存对话框的 filters 是 `['backup']` + 所有文件。
- 界面只在 `public/index.html` 的 `fx-plugin-fold` 与 `fx-advanced` 之间加一个同构折叠区 `fx-backup-fold`（两行 `lyric-color-row` + 两行 `mini-player-collapse-hint`，全部复用既有类名），**`public/app.css` 一行未动** —— 查过 `.fx-fold` 那一族规则全是通用选择器，没有按 id 或 `nth-child` 写死的地方。
- 验证：全量 Node 回归 `864/864` 通过（`main` 基线 `846`），新增 `tests/mineradio-backup-export-import.test.js` 18 例；`node --check` 过了 `public/app.js`、`desktop/main.js`、`desktop/preload.js`、`server.js`，`git diff --check` 干净。
- 本机启动过一次 Electron 冒烟（发布前补的，`npm start` 起本地壳、只杀自己那个 PID，不用 `taskkill /IM electron.exe`，否则会连带杀掉用户其它 Electron 应用）：干净开到首页，`script-start 1896ms` → `dom-content-loaded 3989ms` → `splash-ready 9334ms` → `splash-dismiss 9757ms` → `home-revealed 10963ms`，**`app.js` 没有报任何错**。日志里唯一那条 `Uncaught (in promise) TypeError: Failed to construct 'URL': Invalid URL` 的 source 是 `node:electron/js2c/renderer_init`，属于 Electron 自己的渲染器初始化，本轮 diff 产不出它 —— 查过 `public/app.js` 与 `desktop/preload.js` 里 `new URL(` 出现 `0` 次，只有点击才触发的 `URL.createObjectURL`。
- **仍未肉眼验证的是备份功能自己那条链：** 备份折叠区在真实窗口里的落位、真实的保存/打开文件对话框、导入后的重启，以及真机换机（`D:\Music` → 另一台机器另一个盘）；这些结论全部来自 `node:vm` 跑真实源码 + 源码逐条断言。
- 发布链路：本轮**只用一个分支** `feat/machine-backup` 带两个提交（不像 `v1.7.29` 分成功能分支 + `release/` 分支）—— `94c22c6 feat: 整机备份，导出 mineradio.backup 到新电脑一键搬家` 与 `d61dfc6 chore(release): 1.8.1`，PR #35 以**合并提交** `a608505` 合入 `main`（不能 squash，否则 tag 脱离 `main` 祖先链）。PR 上 `verify` 通过（run `33736311936`，1m12s）。
- **版本号五处钉点必须留在 `chore(release)` 那一个提交里跳，功能提交自己得是版本一致的。** `public/app.js:591` 的 `APP_VERSION` 本来跟着功能一起写成了 `1.8.1`，而 `package.json` 还是 `1.7.29` —— 单独 checkout 功能提交时 `tests/version-consistency.test.js` 会红。改法是提交功能前把那一行临时按回 `'1.7.29'`、`git show HEAD:public/app.js` / `HEAD:package.json` 回读确认两边都是 `1.7.29`，再恢复 `'1.8.1'` 交给发布提交。注意这套动作做到一半时跑 `version-consistency` 必然红（它读工作区而不是索引），属于预期。
- **tag `v1.8.1` 打在 `d61dfc6`，而且必须是 annotated tag（tag object `29c4a07`）。** 第一次用 `git tag v1.8.1 d61dfc6` 打成了 lightweight，`git describe origin/main` 直接跳过它回了 `v1.7.29-6-ga608505` —— `v1.7.28` / `v1.7.29` 都是 annotated（`git cat-file -t` 回 `tag`），而 `git describe` 不带 `--tags` 只认 annotated。改成 `git tag -f -a v1.8.1 d61dfc6 -m "Mineradio v1.8.1 …"` 再 `git push --force origin v1.8.1`（同一个提交、tag 刚打几秒、Release 与工作流都还没引用它，所以这次强推是安全的）之后才是仓库惯例的 `v1.8.1-1-ga608505`。
- GitHub Actions `Build and Release` run `33737896819` 成功（2m26s，`2026-09-03T09:16:10Z` → `09:18:36Z`，`headBranch` 是 tag `v1.8.1`），Release 非草稿非预发布、`target_commitish` 为 `main`，`repos/oirge/Mineradio/releases/latest` 回的就是 `v1.8.1`（`gh release view --json isLatest` 这个字段在本机 `gh` 上不存在，会报 `Unknown JSON field`，用 `gh api …/releases/latest --jq .tag_name` 代替）；四项 Windows x64 资产远端 `state=uploaded`：`Mineradio-1.8.1-Setup.exe` `102278645` 字节 / SHA256 `75b47cf7c054e3a98553ec17c95fbc9113639b3fe269622aeecfa1e4fd5f65be`；`.blockmap` `106376` 字节 / `84fb7f86e2d8ede82b5509f38dbc41370d36a5526a7bd4817b149b2aec0668eb`；`latest.yml` `347` 字节 / `b1e0e764a12418ed7e5ee809046200ce402474cfb5f43bd7ea9a05f11a54f4f3`（`version: 1.8.1`）；`Mineradio-1.8.1-SHA256SUMS.txt` `273` 字节 / `433c8e9e7bd9f13822d3b1f182cf2c02a272bd8914f73fac2ae08ec8477f70ae`。不生成 Portable ZIP。
- 这一轮**四个资产全部回下本机复算过**：四个 SHA256 与 Release API 的 `digest` 逐一相同，`tr -d '\r' < Mineradio-1.8.1-SHA256SUMS.txt | sha256sum -c -` 三行全 `OK`，`latest.yml` 里的 `sha512`（`rGLGVhw07yc5yzx1Z0bZ+ww1vFNlTEuEn0iaCxYlUX9bLoseCu2dNlpqGhPQqVOvsci+i7gWM83/vvcGNgqMbw==`）与 `size`（`102278645`）在本机对着下回来的安装包逐字节对上。
- 遗留未修（自 `v1.7.26` 记到现在）：`release.yml` 的 `Generate SHA256 checksums` 用 pwsh `Out-File -Encoding utf8` 写清单，行尾仍是 **CRLF**（`file` 确认），所以在 Linux/Git Bash 下校验必须先 `tr -d '\r'`，直接 `sha256sum -c` 会报格式错。改法是 `[IO.File]::WriteAllText($path, ($lines -join "`n") + "`n")`。

## v1.7.29 同步指示器移到搜索框下面并接上主题插件令牌
- 正式发布版本从 `1.7.28` 提升为 `1.7.29`；`package.json`、`package-lock.json`（两处 `version`）、前端 `APP_VERSION`（`public/app.js:591`）与发布工作流默认 tag 保持一致，`1.7.28` → `1.7.29`。`tests/version-consistency.test.js` 钉前三处，`tests/github-actions-ci.test.js` 钉 `release.yml` 里的 `description` 与 `default` 必须等于 `v` + `package.json` 版本，**漏一处就会红**。
- 用户原话：「已同步xx歌曲位置改动一下再搜索框下面，显示的要符合主题插件」，随后「发布新版」。
- **位置方案定为「挂进 `#search-stack` 用 `top:100%` 贴底边」，而不是重算一组固定坐标。** `#search-stack` 补一条 `position:relative` 当定位祖先，`#local-sync-badge` 改成 `position:absolute;top:100%;right:0;margin-top:8px`（`margin-top` 与 `#search-results` 完全同值）。这样 `#search-area.stage-mode #search-stack{width:min(360px,52vw)}`、`body.simple-mode #search-stack{width:100%}`、桌面壳/移动端那几套 `top` 变体全部自动跟上，一处都不用再算；绝对定位不占流，任何模式下都不推挤原有布局，也不会和固定居中的 `#toast` 打架。
- **千万别按 `.search-mode-tabs` 的行高去算死坐标。** 第一版想写 `top:66px`（搜索框 58px + 8px 间距）之外再加一段 tabs 行高，但 `LOCAL_ONLY_MODE` 在 `public/app.js:74` 是**硬编码 `true`**，`app.css:184` 的 `body.local-only-mode #search-mode-tabs{display:none}` 因此恒成立 —— 按 tabs 存在算出来的坐标正好落在搜索结果列表第一行上。`top:100%` 是唯一不用关心这一族显隐的写法。
- **代价是「顶部搜索区只在鼠标 `y<66` 时才探头」，挂进去等于跟着它一起隐身**，所以显示的那 `4200ms` 必须主动把 `.peek` 按住（`holdLocalLibrarySyncBadgePeek`）。四条边界都要守：① 用户自己划开的不接管（先读 `.peek`）、也不替他关掉；② `setPeek` 自己有拒绝的理由（沉浸模式一律不给开搜索区），所以叫完要**回读 `.peek` 再决定记不记按住状态**，否则会记下一个假的「按住」并在放开时替用户关掉本来开着的搜索区；③ 放开时只在「那条全局 mousemove 自己也会收」的情况下才收 —— 查 mousemove 写下的 `localLibrarySyncBadgeSearchZoneHot`、`emptyHomeActive`、输入框焦点、`#search-results.show`、`#upload-tip.show`；④ mousemove 的收起分支要加按住豁免，否则鼠标一离开顶部，指示器刚露头就被连着搜索区一起收掉。
- **主题合规只有两条通道，这次只能用令牌通道。** 主题插件要么设 `--th-*` 令牌，要么在 `css` 段里点名某个选择器加 `!important`（`v1.7.26` 那一轮的教训）。指示器不在任何现成主题的选择器清单里，所以走令牌：底色 `--th-search-bg` → `--th-chip-bg` → `--saved-panel-glass-bg` 三级回落（`--th-search-bg` 语义上就是主题给搜索区那一族的底色，且 `app.css` 从不自己引用它），描边 `--th-chip-border` → `transparent`，阴影 `--th-row-shadow` → `--saved-panel-glass-shadow`，文字 `--th-text-strong`（雪昼白这类浅色主题也读得清），语义色只留在那颗 `--fc-accent-rgb` 圆点上。
- **没有把指示器塞进 `app.css:1617` / `:1624` 那两条长 `!important` 选择器列表。** 那两条列表（`#search-box,#search-results,.search-mode-tabs,#fx-panel,#toast,…`）是黄金玻璃的统一入口，往里加名字等于让主题令牌永远赢不过 `!important`。改成在指示器自己的 id 规则里把 `--saved-panel-glass-*` 当**回落值**用（id 选择器本来就赢过那些类），再单独加一条 `html.control-glass-svg-ok #local-sync-badge` 跟邻居一起升级到同一支玻璃 SVG 滤镜。**没有降级成普通毛玻璃**。
- 删掉了 `body.controls-visible #local-sync-badge{bottom:190px}` —— 那是右下角时代为了给抬起的播放控制条让位的补偿，新位置在顶部，留着就是一条永远不生效的死规则。
- `public/index.html` 一行未动：指示器一直是 `localLibrarySyncBadgeElement()` 运行时懒建的，只把父节点从 `body` 换成 `#search-stack`（取不到时仍退回 `body`，那条退路有测试钉着）。
- 测试从 12 例扩到 23 例（`tests/local-library-auto-sync.test.js`）。harness 侧新增 `createDocumentShim().mount(id)`（登记节点但**不**推进 `body.children`，否则退回 `body` 那条测试的 `children.length` 断言会被污染）与 `createSandbox({searchDom, peeking, peekRefused})`，`peekRefused` 专门还原「叫了 `setPeek` 但没开起来」的沉浸模式。CSS 断言用换行锚定的 `cssRule()`（`\n#local-sync-badge{`），否则 `#search-area.stage-mode #search-stack{` 会先命中。
- **`assert.doesNotMatch(badge, /top:\d/)` 这条断言写崩了两次**：`margin-top:8px` 里有 `top:8`，收紧成 `(?:^|;)top:\d` 又被 `top:100%` 的 `top:1` 命中，最终写成 `(?:^|;)top:[\d.]+px` —— 只禁「硬编码像素 `top`」这一件事。CSS 属性名互为后缀时，正则一定要连分隔符一起锚。
- **本轮发布 PR 上的 `verify` 先红了一次，红出来一个真缺陷，不是抖动。** `tests/local-library-sqlite-store.test.js` 的 `完整扫描剔除删除文件而截断扫描不剔除` 在 CI 上 `removed` 应为 `1` 却是 `0`（run `33716635422`，844/845）。根因：`desktop/local-library-store.js` 的清理是 `DELETE FROM files WHERE root_id=? AND seen_at<>?`，也就是把 `Date.now()` 当「本轮扫描代号」用；Windows 上时钟粒度可能有十几毫秒，三次同步落在同一刻时上一轮留下的行 `seen_at` 与本轮完全相同，于是被当成「本轮见过」躲过删除 —— **用户删掉的歌会一直留在音乐库里**。本机把 `Date.now()` 冻死后一次复现（`full.removed = 0`、`c.mp3` 还在）。
- 修法是给每个曲库根一个严格递增的扫描代号（`nextSyncStamp`）：进程内第一次同步该根时探一次 `MAX(seen_at)`（那次本来就要重写整根，一条聚合查询可以忽略），之后只在内存里 `max(now, 高水位 + 1)` 递增，时钟回拨也不会撞车；`close()` 里跟着清掉高水位表。**没有加索引也没有动 schema** —— `idx_files_seen` 是上几版特意删掉的（清理条件走不了索引，留着只是给每行加一次索引写）。新增 `两次扫描落在同一时钟刻度时完整扫描仍然剔除删除文件`：把 `Date.now()` 冻成常量跑完整三步，**先确认这条测试在旧实现下会红**再提交。
- 验证：`node --check` 过了 `public/app.js`、`server.js`、`desktop/main.js`、`desktop/local-library-store.js`，`git diff --check` 干净，全量 Node 回归 `846/846`（`main` 基线 `834`）。功能提交 `2a1b1c0`，PR #32 以**合并提交** `3ef1146` 合入 `main`，PR 上 `verify` 工作流通过（run `33716042507`，1m8s）。
- 本轮未启动本机 Electron，**指示器在真实窗口里的落位与主题切换效果没有肉眼验证过**，全部结论来自源码/CSS 的逐条自动化断言；发布用的安装包由 GitHub Actions 远程构建，本地未做安装冒烟。
- 发布链路：功能提交 `2a1b1c0`（PR #32 → 合并提交 `3ef1146`）先进 `main`，再由发布分支 `release/v1.7.29` 带两个提交 —— `4fb706d chore(release): 1.7.29`（十文件版本号 + 文档）与 `bd357ad fix: 曲库清理不能用毫秒时间戳当扫描代号`，PR #33 以**合并提交** `12ab850` 合入（不能 squash，否则 tag 脱离 `main` 祖先链）。PR 上 `verify` 通过（run `33717519050`，1m29s；前一次 `33716635422` 红出来的就是上面那个清理缺陷）。tag `v1.7.29` 打在 `bd357ad`（发布分支末端的功能提交，与 `v1.7.28` 同一做法），`git describe origin/main` = `v1.7.29-1-g12ab850`。
- GitHub Actions `Build and Release` run `33717753412` 成功（2m43s，`2026-09-03T05:10:12Z` 触发），Release 非草稿非预发布、`target_commitish` 为 `main`，`repos/oirge/Mineradio/releases/latest` 回的就是 `v1.7.29`；四项 Windows x64 资产远端 `state=uploaded`：`Mineradio-1.7.29-Setup.exe` `102273765` 字节 / SHA256 `555d4431b6c85ce266a131dabf75277cf7b850b5337a6d43bc4aa9caabd6e15d`；`.blockmap` `106465` 字节 / `71d7006b9c7e45d2c835f7ddb38c6736f56c893fab95037291d6b9d5990663c1`；`latest.yml` `350` 字节 / `45c75b90073f84aa6fd174c63bf2ea51d19c8f29bd30ddbec55ed528896af828`（`version: 1.7.29`）；`Mineradio-1.7.29-SHA256SUMS.txt` `275` 字节 / `0421ed17aa51f469498bbe42c3f1ce59800abd98ff77f587eb8ac25143ee636e`。不生成 Portable ZIP。
- 这一轮**四个资产全部回下本机复算过**（不像 `v1.7.27` 只回下两个小文件）：四个 SHA256 与 Release API 的 `digest` 逐一相同，`tr -d '\r' < Mineradio-1.7.29-SHA256SUMS.txt | sha256sum -c -` 三行全 `OK`，`latest.yml` 里的 `sha512`（`272TG9xseh0A+n0Q9glkSZtAsOyPox+CowacpHu9nt1ZDayYd79vOSG8h3WkB1WU4rpJNQLvZ583R4qyjSoz/w==`）与 `size`（`102273765`）在本机 `openssl dgst -sha512` 下逐字节对上。
- 遗留未修（自 `v1.7.26` 记到现在）：`release.yml` 的 `Generate SHA256 checksums` 用 pwsh `Out-File -Encoding utf8` 写清单，行尾仍是 **CRLF**，所以在 Linux/Git Bash 下校验必须先 `tr -d '\r'`，直接 `sha256sum -c` 会报格式错。改法是 `[IO.File]::WriteAllText($path, ($lines -join "`n") + "`n")`。

## v1.7.28 无缝播放（Gapless）与 0~10 秒交叉淡入淡出（Crossfade）
- 正式发布版本从 `1.7.27` 提升为 `1.7.28`；`package.json`、`package-lock.json`（两处 `version`）、前端 `APP_VERSION`（`public/app.js:591`）与发布工作流默认 tag 保持一致，`1.7.27` → `1.7.28`。
- 用户原话：「再最新版的基础上继续给 Mineradio 增加无缝播放和 Crossfade。要求：1. 新增 Gapless 开关。2. 支持相邻歌曲无明显停顿。3. 新增 Crossfade，支持 0~10 秒。4. Crossfade = 0 时保持原来的播放逻辑。5. 不影响手动切歌、上一首、下一首。6. 不影响随机播放和自动播放。7. 播放器状态切换时不能出现爆音、重复播放或突然静音。8. 保持现有 UI 风格，只增加必要设置。9. 增加播放切换和边界情况测试。 更新好后发布新版」。
- **架构定为「双 deck 音频池 + 会移动的全局 `audio` 指针」，因为规范层面别无选择。** `createMediaElementSource(el)` 建好的节点永久绑死那一个 `<audio>`，既不能改指向也不能 disconnect 后换元素，所以只要想让两首歌同时出声，就必须要第二个 `<audio>` 配第二个 source。`audioDeckList` 里常驻两个 deck，各自永久接好 `deck.source → deck.gain → analyser`（`deck.gain` 另并一条到 `beatAnalyser`），共享尾链 `analyser → replayGainNode → audioChain.input → audioChain.output → gainNode → destination` 一行未动。全局 `var audio` 被重指向到当前可闻那个 deck，所以 UI、进度条、听歌统计、media session、桌面歌词、迷你播放器这些消费方**零改动**跟着走。
- **`deck.gain` 与 `gainNode.gain` 的分工是死规矩。** `gainNode.gain` 继续独占 `targetVolume` 与全部既有淡入淡出（启动 `460ms`、暂停、seek），`deck.gain` 只做接续与交叉，中性值恒为 `1.0`（IEEE754 下位精确透明，所以依旧满足「整条链常驻音频图、绝不运行时改接线」）。第一版把交叉斜坡也写到 `gainNode.gain` 上，两边的 `cancelScheduledValues` 互相削，当场爆音——以后任何新的淡入淡出都要先想清楚该落在哪一层。
- **需求 2 的「无明显停顿」其实不是解码问题，是淡入问题。** 相邻两首之间那段能听出来的空档 = 自动续播时重跑的 `460ms` 主淡入。预解码只解决延迟那一小半，真正让停顿消失的是接管时不再重跑主淡入（deck 斜坡只有 `HANDOFF_RAMP_SECONDS = 0.012`）。所以「无缝开 + 交叉 0」这一档听起来才是连着的，而它任何时刻都**只有一路出声**。
- 三档行为契约，改动时逐档确认：无缝关 + 交叉 `0` = 100% 老逻辑（不预取、不换 deck、保留主淡入）；无缝开 + 交叉 `0`（出厂默认）= 预取 + `12ms` deck 斜坡接管；交叉 `> 0` = 等功率 `sin/cos` 交叠。**等功率不能改回线性**，线性交叉在中点会掉约 `3 dB`。
- **需求 5 / 6 靠「谁有资格接管预取 deck」这一道门实现：** 只有 `opts.autoAdvance` / `opts.autoRepeat` 允许接管，手动切歌 / 上一首 / 下一首一律不接管（否则用户点了别的歌却播出预取那首）；随机播放待洗牌时 `gaplessShufflePending()` 为真则连预取都不做，因为洗牌结果没定、预取必然预错；播完即停时释放预取。
- **需求 7 里「重复播放」的防线是提交时序：** 起播 → 等 `play()` 真的 resolve → `commitCrossfadeHandoff` 才对交、推进队列、移动 `audio` 指针。`play()` 在 Chromium 里可能 reject（autoplay 策略、解码失败、blob 失效），也可能在某些实现里不返回 Promise，三条分支都走 `abortCrossfadeStart` 原样退回、当前那首继续播、失败 URL 进黑名单不再重试。先推进队列再起播 = 用户看到歌单跳了却没有声音。
- **「突然静音」的防线是定时器序号守卫。** 交叉进行中用户手动切歌，上一轮的收尾定时器还在飞，不守卫就会把刚接管的那个 deck 停掉或静音（本轮最难复现的一个 bug）。所有收尾定时器都带自增序号，回调里先比序号再动 deck；手动切歌时先把两路都压到 0 再停，不留直角。
- **`setValueCurveAtTime(curve, now, span)` 在 `now` 已有别的自动化事件时会抛 `NotSupportedError`**，而且这套曲线 API 在某些实现里干脆不存在。`rampAudioDeckGain` 的写法固定为 cancel → curve，抛了再 cancel 一次并退回 `setValueAtTime` + `linearRampToValueAtTime`。
- 设置存独立 `GAPLESS_STORE_KEY = 'mineradio-gapless-v1'` 并登记进 `PERSISTENT_UI_STATE_KEYS`，**绝不写进视觉预设 `fx`**（`fx` 会随预设与用户档案导入导出，写进去等于别人的预设能改你的播放行为）；`gapless-crossfade` 滑杆不进 `bindFxPanel` 的显式 `ids` 白名单，所以不可能被写成 `fx` 字段。
- 需求 8：界面只在 `public/index.html` 的 `fx-volume-fold` 与 `fx-eq-fold` 之间新增一个同构折叠区 `fx-gapless-fold`（一个 `fx-toggle` + 一个 `fx-slider` + 两行 `mini-player-collapse-hint`，全部复用既有类名），`fxPanelTargetForNode` 里归到 `advanced`、`organizeFxPanel` 的数组里登记，**`public/app.css` 一行未动**。
- 已知取舍：`replayGainNode` 只有一个且在 `analyser` 之后，也就是均衡增益作用在两路求和之后，**交叉那几秒两首歌共用同一个 ReplayGain 增益**。要做 per-deck 均衡就得把 `replayGainNode` 拆成两个塞到各自 `deck.gain` 前面，本轮按「够用就不动」没做。
- 引擎块整段夹在 `var GAPLESS_CROSSFADE_MIN_SECONDS` 与 `var REPLAY_GAIN_PREAMP_MIN` 之间，`tests/gapless-crossfade.test.js` 按这对锚点切进 `node:vm`，所以这段里新增任何裸标识符都会在 vm 里 `ReferenceError`、被调用方的 `.catch` 吞掉（测试全绿但行为错），跨切片调用一律 `typeof x === 'function'` 守卫。两条 vm 老规矩又各踩一次：ES6 简写方法不可 `new`，桩 `new Audio()` 必须写成 `Audio: function () {}`；`require('node:assert/strict')` 把 `deepEqual` 别名成 `deepStrictEqual`，跨 realm 容器断言前必须 `Object.assign({}, x)` / `Array.from` 拷回本 realm。
- **每加一个启动初始化函数都要去放宽 `tests/auto-playback-startup.test.js` 那条启动顺序正则**（ReplayGain、音效链、无缝各一次，已经第三回）。本轮加的是可选组 `(?:initGaplessControls\(\);\s*)?`，启动顺序现在是 `initAutoPlaybackControls(); initReplayGainControls(); initAudioChainControls(); initGaplessControls();` 再接 `if (LOCAL_ONLY_MODE) scheduleSavedLocalMusicFolderRestore(700);`。`tests/replay-gain-normalization.test.js` 的链路断言也按双 deck 更新（`deck.source.connect(deck.gain)` / `deck.gain.connect(analyser)`）。
- 需求 9：新增 `tests/gapless-crossfade.test.js` 27 例，覆盖交叉秒数按短歌与脏时长封顶、交叉 `0` 时任何时刻只有一路声音、交叉主路径（确认出声后再对交并推进队列）、预起播被拒时原样退回并进黑名单、`play()` 抛错与不返回 Promise 两条分支、交叉中手动切歌先压到 0 再停、作废的收尾定时器不会停掉新接管的 deck、下一首是自己时预取照做但不交叉、随机待洗牌时既不预取也不交叉、播完即停释放预取、交叉中改秒数不截断正在跑的斜坡、关掉开关立刻释放预取、秒数展示与三档说明文案、面板事件只绑一次且拖动不刷屏、没有 WebAudio 时退回元素音量、等功率曲线不可用时退回线性斜坡、双 deck 接线与各条切歌路径。
- 发布前全量 Node 回归 `834/834`（`main` 基线 `807`）。`node --check` 过了 `public/app.js`，`git diff --check` 干净。
- 本轮未启动本机 Electron，**交叉与接续的实际听感未在本机 Electron 里试听过**，全部结论来自桩 AudioContext 下的逐条自动化断言；发布用的安装包由 GitHub Actions 远程构建，本地未做安装冒烟。
- tag `v1.7.28` 打在 `7054fab`（功能提交本身），PR #30 以**合并提交** `28813aa` 合入 `main`（不能 squash，否则 tag 脱离 `main` 祖先链），`git describe origin/main` = `v1.7.28-1-g28813aa`。PR 上 `verify` 工作流通过（run `33711338098`：`npm ci --ignore-scripts` → `node --test --test-concurrency=1` → `node --check desktop/main.js`）。
- GitHub Actions `Build and Release` run `33711517784` 成功（2m17s，`2026-09-03T03:29:03Z` → `03:31:20Z`），Release 已标记 Latest、非草稿非预发布、`target_commitish` 为 `main`，`repos/oirge/Mineradio/releases/latest` 回的就是 `v1.7.28`；四项 Windows x64 资产远端 `state=uploaded`：`Mineradio-1.7.28-Setup.exe` `102271454` 字节 / SHA256 `8eea3500b19fea50a9d15223daead090b745489c375670b19f9576a95bbb5167`；`.blockmap` `106473` 字节 / `a893c275d0b49ecd90fc6f6f8fccb929c64df222976ae6791bf4e348eadc042c`；`latest.yml` `350` 字节 / `ef4180fce2afd9e6a06af28128e2b15abfb3b6516618a2b05a184ce09b456d6b`（`version: 1.7.28`）；`Mineradio-1.7.28-SHA256SUMS.txt` `275` 字节 / `6c59ee0de6a33e53203b00d993f059f1cd4286b0eb13cb7f4587c8ec36e27c1c`。不生成 Portable ZIP。
- 四项资产已全部**回下本机**逐个复算核对：本地 `sha256sum` 与 Release API 的 `digest` 字段两两一致，清单文件里的三行 `sha256sum -c` 全 `OK`；`latest.yml` 的 `sha512`（`0UH73DWDAZ156g9gkz0gZWTQohlJqLvjq/BdiL7WbqbqvM0CF53wAihgt2EbtGaS2tTOZmBPw31r/NgxAfhUtQ==`，本地 `sha512sum | xxd -r -p | base64 -w0` 复算）与 `size`（`102271454`）也与实际安装包一致，自动更新清单没有对错文件。
- **`SHA256SUMS.txt` 仍是 CRLF 换行**（`release.yml` 里那句 pwsh `Out-File` 本轮没动），所以校验必须先 `tr -d '\r' < Mineradio-1.7.28-SHA256SUMS.txt | sha256sum -c -`，直接 `sha256sum -c` 会因文件名尾部的 `\r` 报 `No such file or directory`。这条从 `v1.7.26` 记到现在**还没修**，要修就把那句 `Out-File` 换成 `[IO.File]::WriteAllText($path, ($lines -join "\n") + "\n")`；资产本身没有问题，只是校验文件的换行符。

## v1.7.27 播放统计与断点续播，全局热键接上鼠标中键 / 侧键
- 正式发布版本从 `1.7.26` 提升为 `1.7.27`；`package.json`、`package-lock.json`（两处 `version`）、前端 `APP_VERSION`（`public/app.js:585`）与发布工作流默认 tag 保持一致，`1.7.26` → `1.7.27`。
- 用户原话：「继续更新加：最近播放时间 / 累计播放时长 / 播放次数 / 最后播放位置 / 断点续播 /「继续上次播放」/ 最近播放记录清空 / 单曲播放统计　全局快捷键支持鼠标侧键 更新好发布新版本」。九项里前八项是同一套本地收听数据的不同切面，最后一项是独立的输入层改造。
- **`v1.7.23` 就已经埋好了大半基础，先查再写省了一大截。** `HOME_LISTEN_STATS_KEY`（`mineradio-listen-stats-v1`）里的 `songs` / `artists` / `history` 三张表、`finalizeListenSession` 的有效播放判定、以及「最近播放 / 播放最多 / 未播放」三个智能分类都是既有的。本轮真正新增的是：把统计**显示**出来（列表摘要 + 详情段）、单曲断点（`mineradio-song-resume-v1`）、「继续上次播放」的三级回落、两档清空，以及鼠标热键那一整条链路。
- **有效播放的门槛写在 `finalizeListenSession`：** `completed || listenMs >= 45000 || maxProgress >= 0.5 || (读不到 duration 时 listenMs >= 30000)`。不要因为「用户抱怨次数涨得慢」就把它调低——这条门槛的作用是让「切歌前手滑点开两秒」不进统计，调低就等于把最常播放榜变成最常误触榜。
- **断点的两条时间门槛也不要随手动：** `SONG_RESUME_MIN_SECONDS = 15`（听不到 15 秒不记）与 `SONG_RESUME_MIN_REMAIN_SECONDS = 20`（离结尾不足 20 秒不记，否则「续播」会把用户丢到片尾）。上限 `SONG_RESUME_MAX_ENTRIES = 400`，超出按最后记录时间淘汰。断点位置与会话记录共用 `writePlaybackSession` 里那条 2.2 秒节流（`recordSongResumeTick()` 就挂在它开头），别再另开一条定时器。
- **「继续上次播放」的三级回落顺序是有意的：** `pendingPlaybackSessionResume`（本次启动待恢复的会话）→ `readPlaybackSession()`（磁盘会话）→ 最近播放里第一首还在当前队列的歌。第三档在几万首的队列里不能做嵌套循环：先把 `history` 的 key 收成 `order` 表，再对 `playQueue` 做一次单遍扫描，命中 `order === 0` 立刻 break。这个函数不看自动播放开关——那个开关管的是「启动要不要自动出声」，而按钮是用户当下按下的明确意愿。
- **两档清空的语义差别必须落到每一处存储上。** `recent` 只清 `history` 并把 `songs[*].lastPlayedAt` / `artists[*].lastPlayedAt` 归零，次数与累计时长留着；`all` 才删表、清断点、`clearPlaybackSession()` 并把 `pendingPlaybackSessionResume` 归零。传进来的未知字符串一律当 `recent`，因为误判成 `all` 是不可逆的。
- **本轮补掉的一个真缺陷：清空只清了 localStorage。** 播放统计有两份——界面读的 `localStorage`，和 `desktop/local-library-store.js` 里 `song_stats` 表那份镜像（`syncLocalLibraryDbPlayStat` 每次结算都写，是 `v1.7.23` 就有的写入方向）。渲染层目前从不读回镜像，所以视觉上看不出来，但用户按了「全部清空」，本机数据库里还整整齐齐留着一份同样的播放次数、累计时长和最近播放时间。新增链路：`clearListenHistory` → `syncLocalLibraryDbListenHistoryClear(scope)` → `callLocalLibraryDb('clearLocalLibraryDbPlayStats')` → IPC `mineradio-local-library-db-clear-play` → `store.clearPlayStats({scope})`。
- **`clearPlayStats` 是 `UPDATE` 而不是 `DELETE`：** `song_stats` 同一行里还存着 `favorite` / `favorite_at`（「特别喜欢」歌单靠它），删行会顺手清掉用户的收藏。所以 `all` 把 `play_count` / `listen_ms` / `completed` / `last_played_at` 四列归零，`recent` 只归零 `last_played_at`，两档都留着行，`getStatus().stats` 的计数不掉。SQLite 打不开（没有 `node:sqlite`）时清空照常完成，只是镜像那份留着——不能因为镜像写不动就让用户当场按下的清空整个失败。
- **Electron 的 `globalShortcut` 只收键盘，这是鼠标热键必须走原生模块的唯一原因。** 系统级鼠标键要装低层输入钩子（Windows 上 `WH_MOUSE_LL`，libuiohook 同时也装 `WH_KEYBOARD_LL` 来跟踪修饰键状态），所以引入 `uiohook-napi@1.5.5`——**这是项目第一个运行时依赖**。
- **libuiohook 是 listener，不是 filter：拦不掉浏览器/资源管理器原本的后退前进动作。** 这不是实现没做好，是这套 API 本身给不了「吞掉事件」的能力。所以这句话直接写进了热键面板的说明（`public/app.js:33422` 附近），别在后续版本里当成 bug 去「修」，也别删掉那句提示。想要不受影响就只绑「局内」一栏——局内绑定只用浏览器事件。
- **三个可绑键位和它们的双份编号：** `HOTKEY_MOUSE_TOKENS = { MouseMiddle:{dom:1,uio:3}, MouseBack:{dom:3,uio:4}, MouseForward:{dom:4,uio:5} }`，另有一张反查表 `HOTKEY_MOUSE_TOKEN_BY_DOM_BUTTON`。DOM 编号给渲染层的 `mousedown` 用，uIOhook 编号给主进程用，两套不通用，改动时必须同时改两张表（测试有一条互逆断言钉着）。左键（DOM 0）与右键（DOM 2）永不开放。
- **`HOTKEY_KEY_MAP` 里鼠标条目的 `accel` 是空串，`hotkeyToAccelerator` 必须显式挡掉它们。** 少了那道 `if (info && info.mouse) return '';` 守卫，`Ctrl+MouseBack` 会拼出 `'Control+'` 这种真值垃圾串，然后被当成键盘加速键送去 `globalShortcut.register`。`bare:true` 是让鼠标键不带修饰键也能注册。
- **渲染层挂了两个 capture 阶段监听，缺一不可。** `mousedown` 负责录入与局内触发；`auxclick` 只为了掐掉中键的自动滚动——`mousedown` 上的 `preventDefault` 挡不住随后的 `auxclick`。测试用 `listeners.split('}, true);').length - 1 === 2` 钉住「两个都得是 capture」。
- **前台去重靠一份 `local` 表，不是靠 `action` 字段。** `registerGlobalHotkeys()` 把局内鼠标绑定整理成一个不带 `action` 的 `localMouse` 列表一起发给主进程；`handleGlobalMouseHotkeyEvent` 只在「签名在 local 表里」**且**「主窗口有焦点」时跳过派发，所以同一个组合同时绑局内和全局，前台按一次只响一次，窗口失焦后全局那份照常工作。签名格式是 `mouseHotkeySignature` 的 `(C)(A)(S)(W)#button`。
- **原生模块是惰性加载的，而且失败要能报出来。** `loadMouseHookModule()` 里那句 `require('uiohook-napi')` 是全文件唯一一处（测试用 `split(...).length - 1 === 1` 钉住），只有确实存在全局鼠标绑定时才会走到；绑定清空时 `stop()` 一次。模块加载失败返回 `{ok:true, available:false}` 并给每个动作一条 `unsupported`，`start()` 抛异常时是 `{ok:false, available:true}`——两种失败的含义不同，别合并。
- **打包上有两个坑。** 一是 `build.files` 是白名单，而白名单里的相对依赖扫描只认 `./` / `../`，bare `require('uiohook-napi')` 它看不见，所以 `node_modules/uiohook-napi/**/*` 与 `node_modules/node-gyp-build/**/*`（uiohook 的入口就是 `require('node-gyp-build')`）必须手写进去。二是 `.node` 二进制在 asar 里 `dlopen` 不了，得进 `asarUnpack`——`tests/complete-optimization-gates.test.js` 那条 `asarUnpack` 是全量 `deepEqual`，加条目要同步改它。
- **锁文件里的源地址要盯住。** 本机 npm 默认走 `registry.npmmirror.com`，混进 `package-lock.json` 就会让 CI 上的 `npm ci` 去拉一个跟 integrity 对不上的地址。本轮用 `npm install --package-lock-only --ignore-scripts --registry=https://registry.npmjs.org/` 生成，`git diff --stat` 只有 `+25` 行；`tests/packaging-file-whitelist.test.js` 新增一条断言，扫全文件不许出现非 `registry.npmjs.org` 的 `resolved`。
- **许可要一起补。** uiohook-napi 本体是 MIT，但它静态链接的 libuiohook 是 LGPL-3.0-or-later；按 LGPL v3 第 2 条可以在 GPL-3.0 项目里分发，所以组合是相容的，但必须披露。`THIRD-PARTY-NOTICES.md` 新增两节（uiohook-napi + libuiohook、node-gyp-build），并写明安装包里随附的是预编译 `prebuilds/win32-x64/uiohook-napi.node`、版本在 `package.json` / `package-lock.json` 钉死，照该版本重编译替换该文件即可完成再链接。**注意别写成「安装包里附了完整编译源码」**——electron-builder 的默认 node_modules 排除规则会剥掉 `binding.gyp` 和 `.h/.cc/.cpp`，那样写是不实的。
- `PRIVACY.md` 同步：新增「系统级鼠标钩子」一节（只在存在全局鼠标绑定时加载、删掉绑定立刻停、只读按键与修饰键状态、不记录不落盘不上传、键盘全局热键走 `globalShortcut` 不经过这个钩子、部分杀毒软件会报警），本地数据清单补上播放次数 / 累计时长 / 断点，并写明统计存在 `localStorage` 与 SQLite 两处、清空会一起清。
- **`node:vm` 切片测试的两条老规矩这轮又各踩了一次。** 一是切片外声明的标识符必须由 harness 供上并用正则钉住，否则生产代码的 `try/catch` 会把 `ReferenceError` 咽掉、测试静默假通过（本轮给 `tests/listen-history-clear.test.js` 补 `callLocalLibraryDb` 桩就是这条）。二是 `let` / `const` 在 vm 顶层**不是** context 对象的属性，`desktop/main.js` 的 `globalMouseHotkeyMap` / `GLOBAL_MOUSE_HOTKEY_BUTTONS` 从宿主 realm 完全看不见，所有主进程断言只能走返回值、`requires`、`hookCalls`、`dispatched` 这些记录。
- 默认热键表自带九组键盘全局绑定，routing 类断言会被它们淹掉，`tests/mouse-side-button-hotkeys.test.js` 里用一个 `onlyBindings(ctx, scope, map)` 先把整个 scope 清空再设待测项。
- 发布前全量 Node 回归 `807/807`（`main` 基线 `712`）：新增 `tests/song-resume-playback.test.js` 27 例、`tests/listen-history-clear.test.js` 25 例、`tests/mouse-side-button-hotkeys.test.js` 40 例；扩写 `tests/packaging-file-whitelist.test.js`（+2：原生模块进包、锁文件源地址）、`tests/local-library-sqlite-store.test.js`（+1：两档清空只归零播放列、留行留收藏）、`tests/complete-optimization-gates.test.js`（`asarUnpack` 白名单同步）。`node --check` 过了 `public/app.js` / `desktop/main.js` / `desktop/preload.js` / `desktop/overlay-preload.js` / `desktop/local-library-store.js` / `server.js`，`git diff --check` 干净。
- 本轮未启动本机 Electron，未合成鼠标键盘输入，未做安装冒烟；`uiohook-napi` 的预编译二进制只在本机裸 Node 下实测加载过（`EventType.EVENT_MOUSE_PRESSED = 7`，`uIOhook.start/on/stop` 均为函数），**Electron 运行时里的实际钩子行为未经本机验证**。
- tag `v1.7.27` 打在**合并提交** `8930fd2` 上（PR #29 的 merge commit，和 `v1.7.28` 把 tag 打在功能提交上的做法不同，两种都能保证 tag 在 `main` 可达历史里，前提同样是不能 squash）。PR 上 `verify` 工作流通过（run `33656515299`）。
- GitHub Actions `Build and Release` run `33702428318` 成功（2m36s，`2026-09-03T01:08:18Z` → `01:10:54Z`），Release 非草稿非预发布，当时四项 Windows x64 资产远端 `state=uploaded`：`Mineradio-1.7.27-Setup.exe` `102261543` 字节 / SHA256 `2cd88f3cba3b155ba2f9225e861de7cc82101b09903ebb4493dbd1ba3bf197d7`；`.blockmap` `106577` 字节 / `a902a4f520a13541902bbeed93853bb026001b0b20aa8be471e5d6c8acce7502`；`latest.yml` `350` 字节 / `cf1796d25fa048f72681bc9126b9ff4e912a2954f7af7729af90ba5d71de6f8a`（`version: 1.7.27`，`sha512: UL5flsHWpmcs+Spe7qc6wafQfWWpfeu9Jo7nrm2esQAn4/XgKTD3BZZx+zq5lADU6bJJ4NFFwSeaDYtT1m+gpA==`，`size: 102261543` 与安装包字节数一致）；`Mineradio-1.7.27-SHA256SUMS.txt` `275` 字节 / `c74b3f852e5c22af8feec9b279143b4b5ee8c08176749c7d826c08683c061efa`。不生成 Portable ZIP。
- 这一节是发 `v1.7.28` 时补记的（当时只留了占位注释）。补记时只把 `latest.yml` 与校验清单两个小文件回下本机复算，**安装包本体没有再回下**，所以 `.exe` 与 `.blockmap` 的 SHA256 取自 Release API 的 `digest` 字段，并与清单文件里的三行逐一核对一致；安装包的 `sha512` 未在本机复算。
- **勘误（2026-09-03 补）：上面那一组校验值已经不是这个 Release 上现在挂着的文件了。** `2026-09-03T13:33` 我误对着 `tag=v1.7.27` 重新派发了一次 `Build and Release`（run `33761618486`）。`.github/workflows/release.yml` **checkout 的是传入的那个 tag 而不是 `main`**，所以 `tag == "v" + package.json 版本` 这道闸对任何旧 tag 都会放行，四个资产被同一提交重新构建并 `--clobber` 覆盖上传。Electron 构建不是逐字节可复现的，所以文件内容变了：`Mineradio-1.7.27-Setup.exe` 现在是 `102261716` 字节 / `14208e518feab9e8807f43a0ffa998b1851833a134656d81cde3fad0d0d73a4f`；`.blockmap` `106488` 字节 / `51b7a6871f529e90400f3af1ba43f8780227a6f64329eb202176dc1e4dc3bc41`；`latest.yml` `350` 字节 / `7fed2a61f28393a34b70989a0eb900aeb8cf78540471487eb0f52e54ad0f54e8`（`sha512: MbRnBTX2uTos/LfQIXSTvbkOjQwTpvJXZ8iP2BZVOC+spdE0zOX6bq2h1g5EmP+VINrH83vr0gpxBiD9OTzSZQ==`，`size: 102261716`）；`Mineradio-1.7.27-SHA256SUMS.txt` `275` 字节 / `249faf91a248205ed18b904e0fa1aff899f65e1f12866946cc634c059e5ddfb1`。三个校验载体（Release API 的 `digest`、清单里的三行、`latest.yml` 自己的 `size`/`sha512`）互相一致，`repos/oirge/Mineradio/releases/latest` 仍然指向 `v1.8.1`，所以自动更新没有受影响；代码没有任何变化，变的只是安装包字节。
- **教训：`Build and Release` 只能对着刚打好的新 tag 派发。** 它不校验「这个 tag 是不是最新一次发布」，重跑旧 tag 会静默作废那次发布已经记下来的校验值。要重跑先确认 tag，别凭记忆当前版本号——用 `gh api repos/oirge/Mineradio/releases/latest --jq .tag_name` 读。

## v1.7.26 热键设置面板换成播放器自己的皮，主题插件终于带得动它
- 正式发布版本从 `1.7.25` 提升为 `1.7.26`；`package.json`、`package-lock.json`（两处 `version`）、前端 `APP_VERSION`（`public/app.js:566`）与发布工作流默认 tag 保持一致，`1.7.25` → `1.7.26`。
- 用户原话：「热键界面ui不符合我播放器ui啊而且主题插件这个热键界面不生效 你改一下」，随附热键设置弹窗截图（扁平深灰方框、纯白文字、右上角裸 `×`、方角行、绿色「可用」文字）。随后「发布新版」。
- **两个抱怨是同一个根因。** 主题插件只有两条通道能作用于一个控件：插件 `theme.vars` 灌到 `:root` 的 `--th-*` 令牌，或者 `theme.css` 那段 `!important` 规则里点名的类名（`.modal,.track-detail-modal,#fx-panel,#playlist-panel,.home-card,…`）。原来的 `.hotkey-*` 两条都不占——48 条规则里 0 个 `--th-*`，类名也不在任何主题的选择器表里。既然颜色全是写死的深灰字面量，它当然既不像播放器、也换不动主题。**新增控件要想「自动跟主题」，必须复用兼容层点名过的类名，或者自己走 `--th-*` 令牌，最好两条都占。**
- 改法是两条通道一次补齐：外壳换成 `.modal-mask hotkey-modal` + `<div class="modal hotkey-dialog">`（主题的 `css` 段按 `.modal` 选，直接命中），分段用 `.panel-tab`、按键/默认按钮用 `.fx-mini-btn`（`.ghost`）、底部 `.btn-row` + `.modal-btn`（这些类名都在 `public/app.css` 兼容层的胶囊列表里，`--th-chip-*` 自动灌进来）；剩下的热键专属颜色改走 `--th-row-*` / `--th-chip-*` / `--th-text-strong` / `--th-text-dim` / `--champagne`，强调色统一 `rgba(var(--fc-accent-rgb),…)`。**故意没有改 `public/plugin-builtin-themes.js`**：既然外壳戴上了 `.modal`，内置主题的 `css` 段已经覆盖到，改那个文件还得同步改 `examples/plugins/*.json`（被 `tests/plugin-system.test.js` 钉住），而且令牌这条路对第三方主题一样有效。
- `.hotkey-modal` 这个类名**必须继续留在遮罩元素上**：`tests/global-hotkeys.test.js` 有一条 `/\.hotkey-modal\.warn \.hotkey-capture-tip\{/` 的 CSS 断言。所以是遮罩 `modal-mask hotkey-modal`、卡片 `modal hotkey-dialog`，不是把 `.hotkey-modal` 整个删掉。
- 删掉的旧规则（现在靠继承）：`.hotkey-modal{position:fixed;inset:0;z-index:1450;…}`、`.hotkey-modal.show`、旧 `.hotkey-dialog` 自带的渐变/边框/阴影、`.hotkey-head`、`.hotkey-title`、`.hotkey-close`、`.hotkey-tabs button`。层级从 `1450` 落回 `.modal-mask` 的 `50`，**这顺带修掉一个真 bug**：`1450` 压在自绘标题栏（`#desktop-titlebar` 是 `500`）之上，弹窗开着时窗口控制按钮点不到；`#toast`（`200`）现在也能像其它弹窗那样浮上来。
- **浅色主题下语义色不能直接当文字色。** 「可用」原本是 `#7ee2a8`，在「雪昼白」（`--th-text-strong: rgba(27,49,65,0.96)`、卡片是白的）下白底薄荷字基本看不见。现在写成 `color:var(--th-text-strong,#7ee2a8)`——令牌没设时回落语义色，默认深色主题外观不变，主题在时跟主题正文色走；绿/黄的语义信息移到 `::before` 色点和 `.source-icon` 实心琥珀圆点上，颜色不依赖底色。`.hotkey-kicker` 同理改成 `color:var(--champagne)` + `opacity:.82`（各主题的 `--champagne` 都是可读色，浅色主题是 `#2f718e`）。
- **主题兼容层的 `!important` 会吃掉状态类。** `.pl-card,.queue-item,.mini-queue-item,.pl-detail-row` 那条把 `border` 和 `box-shadow` 都写成 `!important`，所以 `.queue-item.drop-before` / `.drop-after` / `.dragging` / `.next-up` 只要不带 `!important` 就会被整块盖掉——开主题后拖动队列看不到插入位置线。这四条已补 `!important`（同为 `!important` 时按特异性判，`.queue-item.next-up` 的 `0,2,0` 压过 `0,1,0`），并在浏览器里读 `getComputedStyle` 逐条确认过。
- v1.7.25 新增的队列样式是同一个毛病（0 个令牌、写死 `rgba(0,245,212,…)`），一并改掉：`.queue-chip` / `.queue-mode-btn` / `.queue-next-up-*` / `.qi-drag i` / `.queue-archive-*`。`.queue-next-up-row` 是虚线框，所以兼容层那种 `border:1px solid` 的写法不能套上去，它自己走 `var(--th-row-border,…)` 只换颜色不换线型。
- 因为改写后的规则本身就引用 `var(--th-*)`，**没有往 `public/app.css` 的兼容层新增选择器**：兼容层的作用是给「样式里没提令牌」的控件补令牌，重复列一遍只会多一份 `!important` 冲突面。
- 视觉验收方式记录下来备用：起一个只有 `<link href="app.css">` 的临时静态页面，把 `ensureHotkeyModal()` 的真实 markup 贴进去，并用 `?theme=light` 把「雪昼白」那套 `--th-*` 与 `css` 段注入 `:root`，再截图对比两种主题。本轮未启动本机 Electron，未合成鼠标键盘输入。临时页面用完已删除。
- 发布前全量 Node 回归 `712/712`（`main` 基线 `709`）：`tests/global-hotkeys.test.js` 新增 2 例（外壳必须是 `.modal-mask` + `.modal`、tabs 是 `.panel-tab`、按钮是 `.fx-mini-btn`，且 `.hotkey-close` / `.hotkey-head` / `.hotkey-title` 不许残留；`.hotkey-*` CSS 必须覆盖 7 个 `--th-*` 令牌、不许有 `rgba(0,245,212` 与 `z-index:1450`），`tests/playback-queue-power.test.js` 新增 1 例（队列样式同样的令牌与字面量约束，外加三条落点提示 `!important` 断言）。切片锚点：`function ensureHotkeyModal() {` → `function hotkeyStatusMarkup(`、`function renderHotkeyScope(` → `function renderHotkeySettings(`、CSS 从 `.hotkey-dialog{` 到 `/*  歌单/队列面板`、`.queue-chip{` 到 `.pl-card{`。
- 其中一轮 `node --test` 打过一条 `ERR_ASSERTION`（`actual: 0, expected: 1`，栈在 `processPendingSubtests`）但不报失败测试名，之后连跑 6 轮都是 `fail 0`、抓不到复现，判为既有的时序抖动，与本轮 CSS 改动无关；如后续复现再定位。
- tag `v1.7.26` 打在 `c642134`，PR #28 以**合并提交** `16a75b1` 合入 `main`（不能 squash，否则 tag 脱离 `main` 祖先链），`git describe origin/main` = `v1.7.26-1-g16a75b1`。PR 上 `verify` 工作流通过（run `33636144003`）。
- GitHub Actions `Build and Release` run `33636768856` 成功（1m41s），Release 已标记 Latest、非草稿非预发布，四项 Windows x64 资产：`Mineradio-1.7.26-Setup.exe` `101624263` 字节 / SHA256 `26e47a252e9c8b0283fe944e96821aa84a513d568f20ccb8a44c7e826af5d3b7`；`.blockmap` `106108` 字节 / `e390612b249155efd6046961c261e1f71c26a9b65d41ec289bf9f92e2fbf4585`；`latest.yml` `350` 字节 / `a4e1fc09c2b1df97865ace688a769e6158410f7b01dd53a48e83908d89fc4006`（`version: 1.7.26`）；`Mineradio-1.7.26-SHA256SUMS.txt` `275` 字节。不生成 Portable ZIP。三项校验值均已把资产**回下**后逐个复算核对通过，`latest.yml` 里的 `sha512`（`SAfKSn9OK+fsDxQyD/Vv1dBJGMuuJ9cbn7FO4udzDmAWB0jqnID7X2OzlgbRA0i4HNB5FoLj3TmDiGYq8/+d0Q==`）与 `size` 也与实际安装包一致，自动更新清单没有对错文件。
- **`SHA256SUMS.txt` 是 CRLF 换行**（工作流里 pwsh 的 `Out-File` 写出来的），所以在 Linux / macOS / Git Bash 里直接 `sha256sum -c` 会报 `No such file or directory`（文件名尾部多一个 `\r`），要先 `tr -d '\r' < …SHA256SUMS.txt | sha256sum -c -`。资产本身没问题，只是校验文件的换行符；下一版如要改，把 `release.yml` 里那句 `Out-File` 换成 `[IO.File]::WriteAllText($path, ($lines -join "\n") + "\n")` 即可。
- 本轮未启动本机 Electron，未合成鼠标键盘输入，未改动 `_src` / `asar` 重打包；发布用的安装包由 GitHub Actions 远程构建，本地未做安装冒烟。


## v1.7.25 全局快捷键可自定义 + 播放队列升级成队列工作台
- 正式发布版本从 `1.7.24` 提升为 `1.7.25`；`package.json`、`package-lock.json`（两处 `version`）、前端 `APP_VERSION`（`public/app.js:566`）与发布工作流默认 tag 保持一致，`1.7.24` → `1.7.25`。
- 用户原话：「在最新版的基础上更新全局快捷键 比如：Ctrl + Alt + ← 上一首 / Ctrl + Alt + → 下一首 / Ctrl + Alt + ↓ 播放/暂停 / Ctrl + Alt + ↑/↓ 音量 / 用户可自定义快捷键」，随后「更新好快捷键之后再更新更强的播放队列……当前播放队列 / 下一首预览 / 拖动调整队列 / 从队列移除 /「播放完当前歌曲后停止」/「单曲循环」/「队列循环」/ 队列保存/恢复」，最后「全部更新好之后发布新版」。
- **需求自身有一处冲突并已裁定：** `Ctrl+Alt+↓` 同时被列为「播放/暂停」和「音量降低」，一个组合键只能绑一个动作。播放/暂停保留在既有默认 `Ctrl+Alt+Space`，`↑/↓` 留给音量；九个动作都能在设置里改键，想换成方向键的用户先改音量键再把播放/暂停设成 `Ctrl+Alt+↓` 即可。后续版本不要把播放/暂停默认改成 `Ctrl+Alt+↓`。
- **先查再写省了大半工作量。** 全局快捷键系统连默认绑定都已经和需求逐字一致（`HOTKEY_ACTIONS` 的 `Ctrl+Alt+ArrowLeft` / `ArrowRight` / `ArrowUp` / `ArrowDown` / `Space`），队列侧的「当前播放队列」面板、`removeFromQueue`、`playMode='single'`（单曲循环）、`playMode='loop'`（队列循环）也都已存在。真正新增的是：加速键语法校验与失败分类回报、下一首预览、拖动重排、播完即停、队列存档。
- 快捷键侧的硬化点：录制时先跑 `globalHotkeyRejectReason`，不受支持的键位当场给中文原因，不再先写进配置再静默注册失败；主进程 `isSupportedAccelerator` 按 `ACCELERATOR_MODIFIER_TOKENS` / `ACCELERATOR_NAMED_KEY_TOKENS` / `ACCELERATOR_LITERAL_KEYS` 校验，`globalShortcut.register` 失败按 `conflict.kind: 'unsupported' | 'occupied'` 回报，渲染层用 `scheduleGlobalHotkeyFailureNotice` 把多个失败合成一条提示。`Comma` **不是**合法加速键词元，字面形式是 `,`；专用媒体键（`MediaPlayPause` / `MediaNextTrack` / `MediaPreviousTrack` / `MediaStop` / `VolumeUp` / `VolumeDown` / `VolumeMute`）在 `HOTKEY_KEY_MAP` 里带 `bare:true`，允许不带修饰键单独注册。`MAIN_PROCESS_HOTKEY_ACTIONS` 里的动作（显示/隐藏主窗口）走主进程执行，不依赖窗口焦点。
- **队列存档只存身份、不存内容。** 本地歌曲带不可序列化的 `localFile` File 句柄，所以每首只写 `{key, localKey, pathKey, name, artist}`，恢复时按「localKey → 路径键 → 曲名+歌手」三级回落到活的 `localLibrarySongs` 重新解析，重扫曲库或换盘符后仍能对上，缺失曲目在提示里报数。上限 12 份 / 每份 3000 首。存档键 `mineradio-queue-snapshots-v1` 必须同时进 `public/app.js` 的 `PERSISTENT_UI_STATE_KEYS` 与 `desktop/preload.js` 的同名白名单，且 `var QUEUE_SNAPSHOT_STORE_KEY` 的声明要排在 `PERSISTENT_UI_STATE_KEYS` 数组字面量**之前**，否则数组求值时拿到 `undefined`。
- 恢复随机存档时必须 `shuffledPlayQueueArrays.add(playQueue)`，否则 `playQueueAt` 会把它当新队列再洗一次，存档里的顺序白存。
- `nextQueueIndexPreview()` 每轮渲染只算一次（不是每行一次），并且必须进 `queueVisibleDomSignature`，否则切播放模式或开关播完即停不会重绘——热路径测试 `tests/queue-render-hot-path.test.js` 把「每轮一次」和「模式进签名」两条都钉死了。
- 两个容易漏的副作用：队列内部拖动会冒泡到 `document`，全局「拖文件进来」遮罩要用 `if (queueDragState || !dragEventHasFiles(e)) return;` 挡掉，否则每次调顺序都闪一下；队列为空时有两处会把面板自动切去歌单页（`togglePlaylistPanel` 的 `scheduleUiWarmTask` 与 `renderQueuePanel` 的空队列分支），都要加 `&& !queueSnapshots.length`，否则用户想「恢复队列」反而找不到入口。
- 顺手修掉一个老缺陷：`removeFromQueue` 删除位于 `currentIdx` 之前的条目时没把指针前移，「正在播放」高亮会错位到别的歌上。
- UI 只在 `#queue-pane` 内部增量：`.queue-mode-row` 四个按钮、`#queue-next-up`、行内 `.qi-drag` 握把、`.queue-archive` 存档区；工具条把原来的「切换模式」换成「存队列」（`cyclePlayMode` 保留，仍由 `#play-mode-btn` 触发）。`public/app.css` 新增约 40 行，全部复用既有 `rgba(0,245,212,…)` 青与 `rgba(255,183,94,…)` 警示色。`v1.7.24` 的三标签栏（`当前队列 / 歌单 / 音乐库`）在 `#queue-pane` 之上，未被动到。
- **发布流程上踩的坑：开工前先 `git fetch`。** 本轮先在 `v1.7.18` 的旧本地分支上把两块功能做完并本地提交，才发现远端已经发到 `v1.7.24`（`v1.7.19` 就是那条 OGG/APE/WAV/DSF 提交发的版）。改法是从 `origin/main` 开新分支 `feat/global-hotkeys-and-queue-power` 再 `git cherry-pick`：`public/app.js` 只在 `APP_VERSION` 一行冲突，`public/index.html` / `public/app.css` / `desktop/main.js` / `desktop/preload.js` 全部自动合上，其余冲突只是版本号与文档。旧分支状态留在本地 `backup/queue-power-on-1718`。
- 发布前全量 Node 回归 `709/709`（`main` 基线 `655`）：新增 `tests/global-hotkeys.test.js` 18 例、`tests/playback-queue-power.test.js` 36 例，扩写 `tests/queue-render-hot-path.test.js`、`tests/playback-shuffle-order.test.js`。跨 realm 断言注意：`vm` 里用 `.filter()` / `.map()` 造出来的数组留在 vm realm，`assert.deepEqual`（strict）会判「结构相同但引用不等」，需要先 JSON round-trip。
- tag `v1.7.25` 打在 `3fa7d49`，PR #27 以**合并提交** `9fc73f4` 合入 `main`（不能 squash，否则 tag 脱离 `main` 祖先链），`git describe origin/main` = `v1.7.25-1-g9fc73f4`。
- GitHub Actions `Build and Release` run `33629076628` 成功，Release 已标记 Latest，四项 Windows x64 资产：`Mineradio-1.7.25-Setup.exe` `101624015` 字节 / SHA256 `bc79d2daeb87dc94bd5f6db435ababc7fedbc94c80fdaab0c26ecaee3ab7289d`；`.blockmap` `106037` 字节 / `6bb7108ba4b5554690c8ef9a0e5cc9261c0398ce25142d36e9ac3b6f5433d833`；`latest.yml` `350` 字节 / `b58ca16f86f3015032195a99e2b828c5e7bdab56531eb5c9cf74a521e21a0cae`（`version: 1.7.25`）；`Mineradio-1.7.25-SHA256SUMS.txt` `275` 字节。不生成 Portable ZIP。
- 本轮未启动本机 Electron，未合成鼠标键盘输入，未改动 `_src` / `asar` 重打包。

## v1.7.24 音乐库升级成外层标签页（当前队列 / 歌单 / 音乐库）
- 正式发布版本从 `1.7.23` 提升为 `1.7.24`；`package.json`、`package-lock.json`（两处 `version`）、前端 `APP_VERSION`（`public/app.js:499`）与发布工作流默认 tag 保持一致，`1.7.23` → `1.7.24`。
- 用户原话是「音乐课放外面 当前队列 歌单 音乐库 这样排放」（音乐课＝音乐库的笔误）：上一版把智能分类做成「歌单」页里的第一张卡，用户找不到，本版把它提到与「当前队列」「歌单」并排的外层标签。这是用户明确点名的界面改动，所以覆盖「能不动 UI 就不动 UI」的默认。
- 实现上没有新增第三个面板，而是让「音乐库」与「歌单」共用同一个 `#pl-pane` / `#pl-list` 和同一份 `localLibraryPlaylistSelection`，只在 `switchPlaylistTab` 里做一次选中项迁移：切到 `library` 且选中不是分类 → `LOCAL_LIBRARY_CATEGORY_HOME_KIND`，切回 `playlists` 且选中是分类 → `'library'`（全部音乐），两种迁移各跟一次 `resetPlaylistPanelRenderLimit()`；切到 `queue` 一律不动选中项，所以停在某位艺术家上看一眼当前队列再回来仍在原来那一层。
- **注意 tab 名 `'library'` 与播放列表 kind `'library'`（全部音乐）不是同一层概念**，前者是外层那一整页智能分类、后者是 `normalizeLocalPlaylistKind` 认的一个选中项。
- 最容易踩的坑是递归：`selectLocalPlaylist` 内部会 `safeSwitchPlaylistTab`，而 `switchPlaylistTab` 又会 `refreshUserPlaylists()` → `renderLocalLibraryPlaylistPanel()`，所以 `switchPlaylistTab` 只允许改状态 + 渲染，选中项迁移必须是直接赋值、绝不能反过来调 `selectLocalPlaylist`。
- 第二个坑是「面板正在铺卡片列表」的判断散在四处（3D 歌单架 `currentItems()` 的 `showPlaylists`、`toggleLikeSong` 的刷新、面板打开时的入场动画分支、`switchPlaylistTab` 自己的 `#pl-pane` 显隐与动画），原来全写成 `queueViewTab === 'playlists'`，漏一处音乐库那页就静默不刷新；现在统一收口到新增的 `isPlaylistListTab(tab)`。其中 `toggleLikeSong` 那处必须保留 `typeof isPlaylistListTab === 'function' ? … : queueViewTab === 'playlists'` 守卫——`tests/special-liked-playlist.test.js` 把该函数单独切进 `node:vm` 且只注入 `queueViewTab`，裸调会 `ReferenceError`（第一版改完就红在这里）；为免这条回落被当成先例，`tests/local-library-categories.test.js` 里的断言改成按行过滤，只放过带 `typeof isPlaylistListTab` 的那一行。
- 工具条也是共用的：`applyPlaylistPaneToolbarMode(tab)` 按标签切 `#pl-pane-chip` 文案（`音乐库智能分类` / `本地音乐与独立歌单`）并在音乐库页隐藏 `#pl-pane-create-btn`（「新建」只对独立歌单有意义，「导入」两页都保留）。提到外层后「音乐库」不能出现两遍，所以根视图那张「音乐库」卡删掉（歌单页恢复成 特别喜欢 → 独立歌单 → 全部音乐）、分类首页不再画 `view-head`（`mode === 'home'` 直接只铺 `localLibraryCategoryHomeCardsHtml()`）。
- 顺手纠正一处旧文档措辞：`localLibraryCategoryHeadHtml` 是 `directory ? '' : 播放全部`，**只有歌曲层有「播放全部」**，首页与分组层从来没有；`v1.7.23` 的 README/发布说明写成「每层都带返回与播放全部」并不准确，本版起改用「分组层与歌曲层都带返回按钮，歌曲层还有播放全部」。
- UI 改动面：`public/index.html` 只新增一个 `id="tab-library"` 按钮与两个 id（`pl-pane-chip` / `pl-pane-create-btn`），**`public/app.css` 一行未动**——`.panel-tab` 是 `padding:6px 12px` / `font-size:11px`、`.panel-tabs` 是 `gap:8px`，三个标签合计约 187px，面板 340px 去掉内边距还有 304px，量过装得下才直接加第三个按钮。`queueViewTab` 不持久化、默认 `'queue'`，冷启动仍从当前队列进。
- 发布前全量 Node 回归 `655/655`（`tests/local-library-categories.test.js` 22 → 25 例，新增两例用 `node:vm` 跑真实标签逻辑，切片锚点 `function normalizePlaylistPanelTab(tab)` → `function setMiniQueueOpen(open)`，桩齐 `tab-queue` / `tab-pl` / `tab-library` / `queue-pane` / `pl-pane` / `pl-list` / `queue-list` / `playlist-panel` / `pl-pane-chip` / `pl-pane-create-btn` 十个节点，覆盖两向迁移、`library-value:artist:周杰伦` 经队列标签往返不丢、`local-playlist:abc` 切音乐库落首页、`special-liked` 不被动、`LOCAL_ONLY_MODE` 下 `podcasts` 折成 `playlists` 时选中项归 `'library'`）。
- 资产为**本机** `npm run build:win` 产出后 `gh release create` 一次性上传（`node_modules` 已含 `electron-builder 26.15.3`，`electron 43.4.0` 走系统代理 `127.0.0.1:7897`）；工作流 `Build and Release` 本轮未 dispatch，其默认 tag 已同步为 `v1.7.24` 备用。Windows x64 NSIS 仍只发布 `Setup.exe`、`.blockmap`、`latest.yml` 与 SHA256 清单，不生成 Portable ZIP；四项资产远端 `state=uploaded`。
- 资产大小：`Mineradio-1.7.24-Setup.exe` `101618629` 字节；`.blockmap` `106000` 字节；`latest.yml` `350` 字节；`Mineradio-1.7.24-SHA256SUMS.txt` `272` 字节（远端 API 报告的四项大小与本机产物逐一一致）。
- SHA256：安装器 `15ae98850dbb46ba53124e7eadd13fa0800deafa341a3df9436bf37dec9ae2bc`；`.blockmap` `c7d60d471b3394d94348fec23387b5d91eb93642e45b43ebcac39beae955d1d4`；`latest.yml` `1e68efb998e3a7ca6f66cc0d8ef3094d12a56929b518ecb3507537f0f3c0cab9`。
- `latest.yml` 的版本为 `1.7.24`，`path` 与 `size`（`101618629`）与实际安装器一致；其 Setup SHA512 `W0PVEZPj6Ez2uETRziwd29r9U5y+k6+aoKpe7sn0nbGlr7Ef+gqym6sIhfcs5tUpHofUHCFpm9XvpHmARGc3pg==` 与安装器实测 SHA512 一致。
- 回下载复核范围如实记录：`latest.yml` 与 `Mineradio-1.7.24-SHA256SUMS.txt` 两项已从 Release 下载回来与本机产物逐字节比对（`cmp`）一致；`Setup.exe`（约 `96.9 MiB`）与 `.blockmap` 本轮只核对远端 API 报告的大小，未整包回下载。
- asar 核对：直接在 `dist/win-unpacked/resources/app.asar` 里比对标记串，`var APP_VERSION = '1.7.24'`、`function normalizePlaylistPanelTab(tab)`、`function isPlaylistListTab(tab)`、`function applyPlaylistPaneToolbarMode(tab)`、`id="tab-library"`、`pl-pane-chip`、`pl-pane-create-btn` 全部命中，且 `APP_VERSION = '1.7.23'` 零命中、`queueViewTab === 'playlists'` 只剩 1 处（就是那条 vm 守卫回落）——装进安装器的确实是本版代码。
- 安装器未做代码签名（`build.win.signAndEditExecutable` 为 `false`，仓库未配置证书），`Get-AuthenticodeSignature` 实测 `NotSigned`，与历次发布一致。
- 提交 `c43d0a5 feat: promote the library to a top-level panel tab` 直接落在 `main`（推送为快进，无强推），附注 tag `v1.7.24 音乐库升级成外层标签页（当前队列 / 歌单 / 音乐库）`。
- 发布标题使用 `v1.7.24 音乐库升级成外层标签页（当前队列 / 歌单 / 音乐库）`。

## v1.7.23 音乐库智能分类（艺术家 / 专辑 / 专辑艺术家 / 流派 / 年代 / 播放记录）
- 正式发布版本从 `1.7.22` 提升为 `1.7.23`；`package.json`、`package-lock.json`（两处 `version`）、前端 `APP_VERSION`（`public/app.js:499`）与发布工作流默认 tag 保持一致，`1.7.22` → `1.7.23`。
- 本版把用户点名的十项分类落成三层导航：`library-cat:home` 是音乐库首页，`library-cat:<id>` 是五个歌曲视图（`all` / `recent-added` / `recent-played` / `most-played` / `never-played`），`library-group:<field>` 是五个分组目录（`artist` / `album` / `albumArtist` / `genre` / `decade`），`library-value:<field>:<value>` 是分组里的某一项。所有新 kind 共用 `library-` 前缀并只经 `normalizeLocalPlaylistKind` 一道门，认不出的一律回落 `'library'`，所以浏览状态、播放来源、面板渲染、底部来源按钮与来源选择器都不需要新增第四种选择模型。
- 最关键的两个硬约束：一是 `localPlaylistSongs` 的分支顺序必须是 特别喜欢 → 独立歌单 → 智能分类 → `return localSearchPool()`，因为 `tests/special-liked-playlist.test.js:117` 用 `strictEqual` 钉死 `localPlaylistSongs('library')` 与 `localSearchPool()` 是同一个数组；二是分类模块整段必须落在 `function normalizeLocalPlaylistKind(kind)` → `function localSongIndexByKey(songs, key)` 这对锚点之间，因为三个测试都按这对锚点把真实源码搬进 `node:vm`，切片里出现未注入的裸标识符会抛 `ReferenceError`。跨切片调用（`ensureListenStatsState` / `queueItemKey` / `LOCAL_LIBRARY_NAME_COMPARE`）一律 `typeof` 守卫；`setLocalPlaybackPlaylistSelection` 的持久化门写成内联 `nextSelection.indexOf('library-') !== 0`，因为 `tests/special-liked-playlist.test.js:211` 从这个函数本身起切片、上面的常量切不进来。
- 智能分类只在内存里当播放来源，三处一起兜：`setLocalPlaybackPlaylistSelection` 跳过 `LOCAL_PLAYBACK_SOURCE_STORE_KEY` 写入、`readSavedLocalPlaybackPlaylistSelection` 把历史遗留值读成 `'library'`、`openLocalLibraryQueue` 在分类为空时落回全部音乐。理由是冷启动顺序：播放来源在曲库水合之前被读出，分类那时算出来是 `[]`，会误弹「导入本地音乐」引导。
- 「最近添加」需要入库时间，而 SQLite 曲库表给不了（`FILE_INDEX_COLUMNS` 丢未知字段、`FILE_UPSERT_SQL` 的 keep 分支在指纹变化时清列、`files.seen_at` 每次同步重写、`desktop/local-library-store.js` 无任何迁移代码），所以时间戳放渲染层 `mineradio-local-added-at-v1`，键用 pathKey 而不是含大小与 mtime 的 `localKey`，上限 `4000` 条按时间从新到旧裁。只给 `stats.hasIndex` 为真时的 `localLibraryChangeState === 'new'` 盖章——首次整库导入不盖，否则两万首同一时刻会让这个分类退化成「所有歌曲」；没盖过的回落 `localFileLastModified`。监控路径用 `stampLocalLibraryAddedAtSong` 逐首盖章、`finishLocalLibraryAutoSync` 收尾 `flushLocalLibraryAddedAtMap()` 一次落盘，两处都 `typeof` 守卫因为 `tests/local-library-auto-sync.test.js` 会执行到那段；这个模块**故意插在 `function localLibraryAssetStatus(` 之前**，避开 `tests/local-lyric-cache-residency.test.js` 的切片。
- 性能按既有约定办：五个分组与三个播放统计列表在同一次遍历里算完并存进单槽 `localLibraryCategoryCache`（签名 `length|首localKey|末localKey|listenStats.updatedAt`），`invalidateLocalPlaylistSongLookup()` 末尾追加 `invalidateLocalLibraryCategoryIndex()` 覆盖导入/恢复/自动同步/监控四条路径；分组卡片按 `playlistPanelRenderLimit` 分页并复用面板既有的 `data-pl-load-more`，`localLibraryPlaylistPanelItemCount()` 同时喂给 `growPlaylistPanelRenderLimit` 与 `schedulePlaylistPanelLazyCheck`。`renderLocalLibraryPlaylistPanel` 的 `domSignature` 末尾必须带 `localLibraryCategoryDomSignature(selectedCategory)`，否则早退分支会吃掉重绘。
- UI 改动面：按「能不动 UI 就不动 UI」，根视图只在最上面多一张「音乐库」卡（音乐库 → 特别喜欢 → 独立歌单 → 全部音乐的顺序不变），分类视图复用 `.local-playlist-view-head` / `.local-playlist-view-actions` / `.pl-card`，**`public/app.css` 与 `public/index.html` 一行未动**；`#pl-list` 的点击链里 `data-library-kind-play` → `data-library-kind` → `data-library-back` 必须排在 `closest('.pl-card')` 兜底之前，否则分类卡会被 `openPlaylistPanelDetail` 抢走。
- 发布前全量 Node 回归 `652/652`（新增 `tests/local-library-categories.test.js` 22 例：三层 kind 归一化与非法值回落、带冒号的分组值只切第一处、年代归档与排序、专辑艺术家回落、三个播放统计分类的排序与分区、入库时间盖章条件与裁剪上限、缓存失效、动态分类不落盘、渲染层卡片顺序与点击优先级、`added_at` 不许进 SQLite）。vm 跨 realm 断言前必须 `Array.from` 复制容器，否则 `deepStrictEqual` 会因原型不同判不等；分组顺序断言要显式注入 `Intl.Collator('zh-Hans-CN')`，不注入时 `localLibraryGroupNameCompare` 退成码点比较、顺序与界面不同。
- 资产为**本机** `npm run build:win` 产出后 `gh release upload --clobber` 上传（`node_modules` 已含 `electron-builder 26.15.3`，`electron 43.4.0` 走系统代理 `127.0.0.1:7897`）；工作流 `Build and Release` 本轮未 dispatch，其默认 tag 已同步为 `v1.7.23` 备用。Windows x64 NSIS 仍只发布 `Setup.exe`、`.blockmap`、`latest.yml` 与 SHA256 清单，不生成 Portable ZIP；四项资产远端 `state=uploaded`。
- 资产大小：`Mineradio-1.7.23-Setup.exe` `101616342` 字节；`.blockmap` `106071` 字节；`latest.yml` `350` 字节；`Mineradio-1.7.23-SHA256SUMS.txt` `272` 字节（远端 API 报告的四项大小与本机产物逐一一致）。
- SHA256：安装器 `ec9b1f69f34c59936bd18b07bf3ba2189d9748af87daab8ec6bd323e00031024`；`.blockmap` `51d30498bef59ec2cb40c4a15c89613cb0661b73fbec0cae92bbd52acd421394`；`latest.yml` `ab03bc459703878da13cad3365aaaadf51ac30b385b87648c2ab7380837d3bf8`。
- `latest.yml` 的版本为 `1.7.23`，`path` 与 `size`（`101616342`）与实际安装器一致；其 Setup SHA512 `hEqK5HBQnf0y5PKeOtYWMZ+Xno1DUNotnJdtY277xBDIFpbjxY32aAi/BUwUZfPL1GxGrlWjcbeM8civz/BB3Q==` 与安装器实测 SHA512 一致。
- 回下载复核范围如实记录：`latest.yml` 与 `Mineradio-1.7.23-SHA256SUMS.txt` 两项已从 Release 下载回来与本机产物逐字节比对（`cmp`）一致；`Setup.exe`（约 `96.9 MiB`）与 `.blockmap` 本轮只核对远端 API 报告的大小，未整包回下载。
- asar 核对：直接在 `dist/win-unpacked/resources/app.asar` 里比对标记串，`var APP_VERSION = '1.7.23'`、`library-cat:home`、`mineradio-local-added-at-v1`、`localLibraryCategoryStore`、`LOCAL_LIBRARY_RECENT_ADDED_LIMIT`、`data-library-kind-play` 全部命中——装进安装器的确实是本版代码。
- 安装器未做代码签名（`build.win.signAndEditExecutable` 为 `false`，仓库未配置证书），`Get-AuthenticodeSignature` 实测 `NotSigned`，与历次发布一致。
- 提交 `cc321ee feat: add smart library categories to the local music library` 直接落在 `main`（推送为快进，无强推），附注 tag `v1.7.23 音乐库智能分类`。
- 发布标题使用 `v1.7.23 音乐库智能分类（艺术家 / 专辑 / 专辑艺术家 / 流派 / 年代 / 播放记录）`。

## v1.7.22 真正的音效链（预设 → EQ → Preamp → Limiter → Spatial → Output）
- 正式发布版本从 `1.7.21` 提升为 `1.7.22`；`package.json`、`package-lock.json`（两处 `version`）、前端 `APP_VERSION`（`public/app.js:499`）与发布工作流默认 tag 保持一致，`1.7.21` → `1.7.22`。
- 本版把用户点名的链路顺序 `预设 → EQ → Preamp → Limiter → Spatial → Output` 逐级实现，整段挂在音量均衡之后、`gainNode` 之前：`source → analyser → replayGainNode → audioChain.input …… audioChain.output → gainNode → destination`。可视化与节拍频谱仍取原始电平（画面不会跟着 EQ 忽明忽暗），`gainNode.gain` 继续独占 `targetVolume` 与全部淡入淡出；`initAudio()` 末尾补一次 `applyAudioChainToNodes(true)`，理由与 ReplayGain 那次相同——`attemptAudioPlay` 先 `playLocalQueueItem` 再 `initAudio()`，不补位重建节点后第一下会漏掉音效链。
- 这一版最关键的决定是**整条链常驻音频图、绝不在运行时改接线**，因为每一级都有数学上精确透明的中性值：biquad `gain=0` 是恒等；`DynamicsCompressorNode` 在 `ratio=1` 时压缩曲线退化成直线，且 Blink 的补偿增益 `fullRangeGain = saturate(1.0, k)` 在 slope=1 时 `k→0` 恒等于 `1.0`（查过实现才敢用——若它会补偿，关掉音效链会让所有人的音量默默变化）；`width=1` 的中/侧矩阵逐样本精确还原 L/R。所以关闭音效链不需要断开任何节点，切开关不可能有咔哒声，也不存在「重连时正好赶上音频回调」的竞态。已知取舍并接受：`DynamicsCompressorNode` 恒带约 `6ms` 前置延迟，analyser 抽头因此比输出早约 `6ms`（60fps 下不到半帧）。
- EQ 是 10 段 ISO 频段 `[31,62,125,250,500,1000,2000,4000,8000,16000]`，两端 `lowshelf` / `highshelf` 托住整个低频与高频区、中间八段 `peaking` 且只给 peaking 设 `Q=1`，每段 `±12 dB` 按 `0.5 dB` 取整。预设不存盘、由 `matchAudioChainPreset` 从曲线反推（容差 `0.001`，对不上就是 `custom`）：存预设 id 的话用户拖一下频段 id 就和曲线脱钩，界面会显示「Rock」而声音已经不是 Rock；反推还白送一个能力——把曲线手动改回预设形状会自动认回。
- 自动预增益 `-max(gains)`（Bass Boost 抬 `8 dB` 就先垫 `-8 dB`），与用户 `preampDb` 相加后夹在 `[-24, +12]`；限幅 `ratio=20` / `knee=0` / `attack=3ms` / `release=250ms`，关闭时只把 `ratio` 推回 `1`、`thresholdDb` 归 `0`，不动接线。声场是真中/侧矩阵：`splitter` 的 0/1 都进 `mid`（`0.5`），0 进 `side`、1 经 `sideInvert(-1)` 进 `side`（`0.5`），`side → width → widthInvert(-1)`，`mid` 与 `width` 并进 `merger` 输入 0、`mid` 与 `widthInvert` 并进输入 1。**`widthInvert.gain` 必须恒为 `-1`、只自动化 `width.gain`**：第一版两个都推成 `±state.width`，而 `widthInvert` 是从 `width` 取信号的，宽度会被乘成 `w²`（设 1.5 实际听到 2.25），写代码时自查抓到，源码里留了注释防止后人改回去。
- 音效档案 `xxx.eq.json` 复用既有 `mineradio-export-json-file` / `mineradio-import-json-file` IPC，主进程零改动；导入必须 `format === 'mineradio.eq'` 且能解出频段，`{frequency, gain}` 形式按最接近的 ISO 频段归位（`3.5 kHz → 4 kHz`），纯 dB 数组也收、缺的段补 `0`，不认识的文件一律拒绝（宁可不导入，也不拿别人的格式猜着改声音）。
- 引擎块**故意放在 ReplayGain 的 `node:vm` 切片之外**（自己的锚点是 `var AUDIO_CHAIN_BAND_FREQUENCIES` → `function applyVolumeToAudio(`），`tests/replay-gain-normalization.test.js` 的切片范围一个字节没变。同一个坑长期记着：切片里新增裸标识符会在 vm 抛 `ReferenceError`、被调用方 `.catch` 吞掉（测试全绿但行为已错），所以这段刻意不用 `Array.isArray`（改判 `typeof raw.length === 'number'`）也不用 `Infinity`（改用 `bestDelta = -1` 哨兵）。
- 设置存独立键 `AUDIO_CHAIN_STORE_KEY = 'mineradio-audio-chain-v1'`（已登记进 `PERSISTENT_UI_STATE_KEYS`）而不是 `fx`：`fx` 会随预设与用户存档导入导出，EQ 写进去等于「别人一个预设就能改掉你的音色」；13 个新滑杆一律不在 `bindFxPanel` 的显式 `ids` 白名单里，结构上不可能被写成 `fx` 字段。
- UI 改动面：`public/index.html` 只在 `fx-volume-fold` 之后新增一个与既有折叠区同构的 `fx-eq-fold`（全部复用 `fx-fold` / `fx-toggle-grid` / `fx-toggle` / `fx-section-label` / `fx-seg` / `fx-slider` / `lyric-color-row` / `fx-mini-btn ghost` / `mini-player-collapse-hint`），`public/app.css` 一行未动，`fxPanelTargetForNode` 加一处 `fx-eq-fold` 归到 DIY 高级页。顺手确认一条长期误解：`public/app.css:1416`–`1421` 是无条件规则，`.fx-fold-head` 被 `display:none`、所有 `.fx-fold-body` 恒 `display:block`，`.open` 与折叠头 `onclick` 都是历史残留，所以 `organizeFxPanel` 的强制展开清单对新区块没有视觉意义，故意没加；预设按钮排三行 `fx-seg`（3/3/2）是因为 `.fx-seg{display:flex}` 下 `flex:1` 的按钮在 `11.5px` 字号挤 8 个会压扁。
- 发布前全量 Node 回归 `630/630`（新增 `tests/audio-effect-chain.test.js` 14 例：桩 AudioContext 把每条 `connect` 记成 `id>id:out/in` 字符串逐条比对整张音频图，中/侧矩阵不重写公式验算而是读链路上真实写入的增益值逐样本模拟、宽度 1 必须还原到 `1e-12` 以内，另有预设反推、频段夹取取整、自动余量、限幅与声场旁通语义、`.eq.json` 往返与非法文件拒绝；`tests/replay-gain-normalization.test.js` 的链路断言扩展到音效链两端，`tests/auto-playback-startup.test.js` 的启动链正则放宽一处），并通过 `node --check public/app.js` 与 `git diff --check`。
- 资产为**本机** `npm run build:win` 产出后 `gh release upload --clobber` 上传（`node_modules` 已含 `electron-builder 26.15.3`，`electron 43.4.0` 走系统代理 `127.0.0.1:7897`）；工作流 `Build and Release` 本轮未 dispatch，其默认 tag 已同步为 `v1.7.22` 备用。Windows x64 NSIS 仍只发布 `Setup.exe`、`.blockmap`、`latest.yml` 与 SHA256 清单，不生成 Portable ZIP；四项资产远端 `state=uploaded`。
- 资产大小：`Mineradio-1.7.22-Setup.exe` `101611207` 字节；`.blockmap` `106062` 字节；`latest.yml` `350` 字节；`Mineradio-1.7.22-SHA256SUMS.txt` `275` 字节（远端 API 报告的四项大小与本机产物逐一一致）。
- SHA256：安装器 `742cf3198c5508245742487eb4d97b0a4d46d2b78fc4617af9930072ed3c6fe6`；`.blockmap` `2d25ae3ba3415528658697199d60b1ae006d8f3d75e061c1f06211087e7a55e3`；`latest.yml` `958f8aaa744ecefb77777a91070c99382b429f9197356035de9a49863f31669d`；清单自身 `64feaa7c7b87c75cdf02e72bf629d16e546aa05dbf0c6e2dbe0a0de037967315`。
- `latest.yml` 的版本为 `1.7.22`，`path` 与 `size`（`101611207`）与实际安装器一致；其 Setup SHA512 `mEFxlY5aigyuZX2EkVOHqRB0wNXjPvhc0ln6g/+sFjW+5WZooG8oyoUlzoxPLC2AZSqzIhWJR24MWyDJAFxcWQ==` 与安装器实测 SHA512 一致。
- 回下载复核范围如实记录：`latest.yml` 与 `Mineradio-1.7.22-SHA256SUMS.txt` 两项已从 Release 下载回来与本机产物逐字节比对一致；`Setup.exe`（约 `96.9 MiB`）与 `.blockmap` 本轮只核对远端 API 报告的大小，未整包回下载。
- asar 核对：本机无 7z，改用 Node 直接解 `dist/win-unpacked/resources/app.asar` 的 pickle 头（叶子文件 54 个），`public/app.js` 的 `APP_VERSION` 为 `1.7.22` 且含 `createAudioEffectChain` / `replayGainNode.connect(audioChain.input)` / `audioChain.output.connect(gainNode)` / `mineradio-audio-chain-v1` / `initAudioChainControls()` / `.eq.json` 导入导出，`public/index.html` 含 `fx-eq-fold`、10 个 `eq-band-*` 滑杆与 8 个 `data-eq-preset` 按钮——装进安装器的确实是本版代码。
- 安装器未做代码签名（`build.win.signAndEditExecutable` 为 `false`，仓库未配置证书），`Get-AuthenticodeSignature` 实测 `NotSigned`，与历次发布一致。
- 提交 `83276d6 feat: add a real audio effect chain with EQ presets and .eq.json profiles` 直接落在 `main`（推送为快进，无强推），附注 tag `v1.7.22 真正的音效链（预设 → EQ → Preamp → Limiter → Spatial → Output）` 指向同一提交；Release 先建草稿再上传资产，校验通过后 `gh release edit v1.7.22 --draft=false --latest`，`repos/oirge/Mineradio/releases/latest` 已指向 `v1.7.22`，`releases/latest/download/latest.yml` 回测 HTTP 200。
- 发布标题使用 `v1.7.22 真正的音效链（预设 → EQ → Preamp → Limiter → Spatial → Output）`。

## v1.7.21 音量均衡（ReplayGain）
- 正式发布版本从 `1.7.20` 提升为 `1.7.21`；`package.json`、`package-lock.json`（两处 `version`）、前端 `APP_VERSION`（`public/app.js:497`）与发布工作流默认 tag 保持一致，`1.7.20` → `1.7.21`。
- 本版解决「FLAC 很大声 → 下一首老歌突然很小声 → 再下一首又爆音」：只读文件里已有的 ReplayGain / R128 标签做归一化，不做实时响度分析（实时算响度要完整解码整首歌，几万首的库根本跑不起来，而 foobar2000 / mp3gain / opusenc / rsgain 早就把标签写进文件了），没有标签的歌一律保持原始电平、绝不猜一个增益。
- 音频链路插入独立增益节点 `source → analyser → replayGainNode → gainNode → destination`：必须排在 `analyser` 之后（否则可视化与节拍频谱会跟着均衡忽明忽暗，一首歌被压 `-9 dB` 画面就整首暗一截），必须排在 `gainNode` 之前（`gainNode.gain` 继续独占 `targetVolume` 与全部淡入淡出，`currentAudioOutputGain()` 语义不变）；`attemptAudioPlay` 是先 `playLocalQueueItem` 再 `initAudio()`，所以 `initAudio()` 末尾补一次 `setReplayGainNodeGain(replayGainActive.linear, true)`，否则重建音频节点后第一下没有均衡。
- 增益引擎是纯函数 `resolveReplayGain`：`linear = 10^((gain + preamp)/20)`，防削波按 `min(linear, 1/peak)` 封顶而不是插压缩器（零延迟、不改音色、可单测），峰值标签缺失时与 foobar2000 一致不额外衰减，最后夹在 `0.05`–`4`；整轨与整专辑基准在缺标签时互相回退（峰值跟着基准一起回退），两个增益都没有时 `source='none'` 保持原始电平；Preamp `±12 dB` 按 `0.1 dB` 取整，播放中改设置走 `80ms` 斜坡、切歌立即生效。
- 标签采集不新增 extractor：Vorbis comment（`parseFlacMetadataVorbisPayload` 被 FLAC 与 Ogg Vorbis / Opus / OggFLAC 共用，改一处覆盖全部）、ID3v2 `TXXX` 与新增 `readId3v2Rva2MasterGain`（RVA2 增益 = 有符号 int16 BE `/512` dB，只认主音量声道 `0x01`；`bitsRepresentingPeak` 各家 tagger 归一化不一致，取错峰值会在防削波开启时静默把整首压小，所以故意不取峰值）、APEv2、M4A `----` 加 `readM4aFreeformName`；Opus `R128_*` 按 Q7.8 `/256` 折算并补 `5 dB`（`-23 LUFS` → `-18 LUFS`），`iTunNORM` 响度参考不同故意排除，同一文件里真实 `REPLAYGAIN_*` 靠 `putReplayGainTag` 的首个可解析值胜出压过 R128 折算值；轻量扫描没读全（`_mineradioScanComplete === false`）时整块丢掉而不是写半截错增益。
- 不重扫曲库：刻意绕开 `LOCAL_METADATA_VALUE_FIELDS`（它的 hydration 是真值判定，合法的 `0 dB` 增益会被当成缺失值丢掉），交接改成 `applyLocalMetadataTags` 里两行内联赋值且不计入 `changed`；持久化走 `assets.extra` JSON 列（`mergeExtraFields` 对嵌套对象无损往返），无需数据库迁移、无需升 `LOCAL_METADATA_TAG_SCHEMA`（升版会让整库回落重解析，几万首歌等于开机卡死一轮）；升级前入库的歌由 `ensureLocalReplayGainForSong` 在首次播放惰性补齐一次并写回缓存，确认无标签的置 `localReplayGainResolved` 不再重扫。
- 归一化落在 `extractLocalMetadataTags` 出口的 `finalizeLocalMetadataReplayGain`，而不是放进 `applyLocalMetadataTags` / `ensureLocalMetadataForSong`：后两者落在多个 `node:vm` 测试切片里，切片外的新标识符会 `ReferenceError` 并被这些函数自己的 `.catch` 吞掉（然后照常置 `localMetadataLoaded = true` 并写缓存，测试全绿但行为已经错了）。
- 设置存独立键 `mineradio-replay-gain-v1`（已在 `PERSISTENT_UI_STATE_KEYS`）而不是 `fx`：`fx` 是视觉系统状态，会被预设与用户存档的导入导出带走，别人一个预设就能改掉音量设定；`rg-preamp` 也不在 `bindFxPanel` 的滑杆白名单里，所以永远不会写进 `fx`。
- UI 改动面：`public/index.html` 只在 `fx-playback-fold` 之后新增一个与既有折叠区同构的区块（复用 `fx-fold` / `fx-toggle-grid` / `fx-toggle` / `fx-section-label` / `fx-seg` / `fx-slider` / `mini-player-collapse-hint` 现成类名），`public/app.css` 一行未动；`fxPanelTargetForNode` 与 `relabelFxPanelControls` 各加一处 `fx-volume-fold` 让新区块归到 DIY 高级页，`fx-plugin-fold` 的 fall-through 结果不变、输出等价。
- 发布前全量 Node 回归 `616/616`（新增 `tests/replay-gain-tag-parsing.test.js` 10 例，自建 FLAC / ID3v2 / RIFF / APEv2 / MP4 真实字节夹具，覆盖 R128 折算、RVA2 主声道、`iTunNORM` 排除与轻量扫描未读全；新增 `tests/replay-gain-normalization.test.js` 12 例，用 `node:vm` 跑真实增益实现，最后一例用源码正则钉死链路顺序、存档键与界面入口；`tests/auto-playback-startup.test.js` 两条正则按新增折叠区放宽，仍钉死 `fx-playback-fold` 在 relabel 列表里、`initAutoPlaybackControls()` 紧接启动恢复），并通过 `node --check public/app.js` 与 `git diff --check`。
- 本轮资产改为**本机** `npm run build:win` 产出后用 `gh release upload --clobber` 上传（v1.7.19 / v1.7.20 是 GitHub Actions 远程构建）：本机 `node_modules` 已含 `electron-builder 26.15.3`，`electron 43.4.0` 走系统代理 `127.0.0.1:7897` 下载，`dist/win-unpacked` 与 NSIS 安装器一次通过；工作流 `Build and Release` 本轮未 dispatch，其默认 tag 已同步为 `v1.7.21` 备用。
- Windows x64 NSIS 仍只发布 `Setup.exe`、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP；四项资产远端 `state=uploaded`。
- 资产大小：`Mineradio-1.7.21-Setup.exe` `101602292` 字节；`.blockmap` `106010` 字节；`latest.yml` `350` 字节；`Mineradio-1.7.21-SHA256SUMS.txt` `275` 字节（远端 API 报告的四项大小与本机产物逐一一致）。
- SHA256：安装器 `ef83cb37fd72f43e45eb7ee0d2af33836adaf51f7aa1b2458ed54321c692dd98`；`.blockmap` `781c1bdd93d3d1aa31820889b0e89a10e66844d7386e4c97dc05cde71bf54327`；`latest.yml` `f78b18e5eec00e6f811e5a458eab501ecf449ab7c15c8bfc12088060e487b162`；清单自身 `ae4744bca9258e33c358f263d348111a548f2f7eb19678013946e3a42cc0e116`。清单内三项与本机产物实测全部 MATCH。
- `latest.yml` 的版本为 `1.7.21`，`path` 与 `size`（`101602292`）与实际安装器一致；其 Setup SHA512 `4Cx/2RG3GCTpJF5ZGYjHihbrXA+uCNwGFaSqCvwVRz/bOfrQM2rArcJkuPptGZ2lQrSKOW8K1xl6kpydPQb3+g==` 与安装器实测 SHA512 一致。
- 回下载复核范围如实记录：`latest.yml` 与 `Mineradio-1.7.21-SHA256SUMS.txt` 两项已从 Release 下载回来与本机产物逐字节比对一致；`Setup.exe`（约 `96.9 MiB`）与 `.blockmap` 本轮只核对远端 API 报告的大小，未整包回下载。
- asar 核对：本机无 7z，改用 Node 直接解 `dist/win-unpacked/resources/app.asar` 的 pickle 头（叶子文件 54 个），内部 `package.json` 版本与 `public/app.js` 的 `APP_VERSION` 均为 `1.7.21`，`public/index.html` 含 `fx-volume-fold`、`public/app.js` 含 `replayGainNode.connect(gainNode)`——装进安装器的确实是本版代码。
- 安装器未做代码签名（`build.win.signAndEditExecutable` 为 `false`，仓库未配置证书），`Get-AuthenticodeSignature` 实测 `NotSigned`，与历次发布一致。
- 提交 `9e4bdef feat: normalize playback loudness with ReplayGain tags` 直接落在 `main`（推送前先 `git fetch` 确认与远端同点，无非快进），附注 tag `v1.7.21 音量均衡（ReplayGain）` 指向同一提交；Release 先建草稿再上传资产，校验通过后 `gh release edit v1.7.21 --draft=false --latest`，`repos/oirge/Mineradio/releases/latest` 已指向 `v1.7.21`。
- 发布标题使用 `v1.7.21 音量均衡（ReplayGain）`。

## v1.7.20 音乐文件夹自动监控
- 正式发布版本从 `1.7.19` 提升为 `1.7.20`；`package.json`、`package-lock.json`、前端 `APP_VERSION` 与发布工作流默认 tag 保持一致，`1.7.19` 及更早版本可通过 `latest.yml` 自动更新。
- 本版让设置过的音乐文件夹持续受监控，四类改动即时生效、不必重启：新增歌曲自动入库、删除歌曲自动清理、修改标签自动更新、修改封面自动刷新，右下角报出 `已同步 N 首歌曲`。真正要修的行为缺口在 `applyOwnedLocalLibraryRefresh`——它启动约 `1.2s` 后已经能检测到目录变化，但只要有播放队列就只弹「下次启动会自动同步」然后把本轮扫描结果整个作废；现在改成走 `applyLocalLibraryAutoSync` 的原地增删改。
- 新增 `desktop/local-library-watcher.js`（全依赖注入）：`fs.watch(root, { recursive: true, persistent: false })` + `unref()`（不 unref 会被 watcher 吊住退出流程），防抖 `900ms` 合并整张专辑的上百个事件、最长等待 `4500ms` 不被事件重排以保证长时间拷贝也能中途上报；递归监控不可用的平台降级成 `recursive: false` 只看根目录一层；`EPERM` / `ENOENT`（权限拒绝、移动硬盘掉线）按 `5000ms → 60000ms` 指数退避重试并在设备接回后自动恢复；文件名缺失或积压超 `512` 条置 `overflow` 让渲染层退回整库比对；`normalizeWatchRoots` 去重并丢掉被父目录递归覆盖的子目录，`isWatchRootInside` 只在分隔符边界判定（`E:\Music2` 不属于 `E:\Music`）。
- 同步不打断播放：`localLibrarySongs` 只做原地增删（`playbackSource === 'library'` 时它与 `playQueue` 是同一个数组对象，换数组会让全项目的 `!==` 归属判定一起失效），改动过的歌只改字段不换对象（`currentLocalSong` / `playQueue[currentIdx]` / 迷你播放器 / 桌面歌词握着的引用继续有效），正在播放那首即使文件被删也原位保留、`currentIdx` 按 `indexOf` 重算并夹紧。接管一首时把 `customCoverMap` 从 `local:<旧 localKey>` 迁到新键（`localKey = 路径 + ':' + 大小 + ':' + 修改时间`，不迁移用户手挑的封面就会因一次改标签变成孤儿）、清空 `localUrl`（否则 `ensureLocalSongUrl` 继续返回旧 blob）、旧 blob 交既有 `revokeDiscardedLocalSongObjectUrls` 但跳过正在播放那首（它的 blob 还是 `audio.src`）；标签被删时 `album` / `albumArtist` / `genre` / `trackNumber` / `year` 如实清空而 `duration` 故意保留（避免闪 `0:00`）；有在途解析时本轮不接管、留到下一轮，以免过期结果写不回去。空扫描结果直接早退，不允许「扫到 0 首」清空曲库。
- 安全边界不变：监控根逐个走 `rememberLocalMusicRoot` 授权并原样回报 `rejected`，两个新 IPC `mineradio-local-library-watch-set-roots` / `mineradio-local-library-watch-status` 由 `trustedMainFrameHandler` 包裹，preload 侧只透传数组并返回退订函数；退出时 `closeLocalLibraryWatcher()` 排在 `closeLocalLibraryStore()` 之前。
- 顺手修掉 `.ape` / `.dsf` 一直在 `LOCAL_LIBRARY_EXTS` 扫描白名单里却漏在 `LOCAL_LIBRARY_AUDIO_EXTS` 之外、导致 APE / DSD 被扫到但不计入 SQLite 的 audio 计数与曲库签名的老问题——那正是本版要显示的那个数字。
- UI 改动面：右下角指示器由渲染层懒建 `#local-sync-badge` 挂到 `body`（千分位、`4200ms` 淡出、`role=status` / `aria-live=polite` / `pointer-events: none`），`public/index.html` 一行未动，`public/app.css` 只追加 3 条新规则、没有修改任何既有规则；布局、配色、文案与交互入口零改动。渲染层曲库仍是单根（`LOCAL_LIBRARY_FOLDER_STORE_KEY` 只存一个标量路径），watcher 模块与 IPC 已按多根设计，合并多个根需要重写快照/索引/hydrate/扫描全链路并新增文件夹列表设置面板，本轮明确未做。
- 发布前全量 Node 回归 `594/594`（新增 `tests/local-library-watcher.test.js` 19 例注入 `fs` 与定时器桩、`tests/local-library-auto-sync.test.js` 12 例用 `node:vm` 跑 `public/app.js` 的真实实现、`tests/local-library-watch-wiring.test.js` 5 例静态钉死扩展名集合与主进程/preload 接线，共 +36 例），并通过 `node --check` 对 `public/app.js`、`desktop/main.js`、`desktop/preload.js`、`desktop/local-library-watcher.js`、`server.js` 与 `git diff --check`。
- 推送时遇到 `main` 非快进：远端多出用户在 GitHub 网页上直接提交的 `864412c Update README.md`（删掉首页第一条「删除登录、在线音乐入口、更新提示和无用引导。」）。已 `git fetch` 后 rebase 到该提交之上再推，用户那行删除保留、本版新增的自动监控条目正常落位；`README_EN.md` 里对应的英文那条未动（用户只改了中文 README）。
- Windows x64 NSIS 仍只发布 `Setup.exe`、`.blockmap`、`latest.yml` 和 SHA256 清单；GitHub Actions `Build and Release` run `33587742769` 成功，提交 `946f8b8`，注解 tag `v1.7.20` → `946f8b8` 已推送；GitHub Release `https://github.com/oirge/Mineradio/releases/tag/v1.7.20` 已正式发布并标记 Latest（非 draft / 非 prerelease），四项资产已上传。发布流程先建 draft、等 workflow 把资产传完并逐项校验后才 `--draft=false --latest`，避免更新检查在没有 `latest.yml` 的窗口里看到新版本。
- 资产大小：`Mineradio-1.7.20-Setup.exe` `101597064` 字节；`.blockmap` `105990` 字节；`latest.yml` `350` 字节；`Mineradio-1.7.20-SHA256SUMS.txt` `275` 字节。
- SHA256（四项资产已回下载逐一实测复核，清单内三项全部 MATCH）：安装器 `89efa9efa50edba9a980964e00c8165b50ba996ecded30552fc3fd62c368209e`；`.blockmap` `00b61ca8af49d10dc66e3382ffd058b7aa3e4933fa3e6cfde746fe11f42c7df4`；`latest.yml` `8ff4b7fcaf9e673b925cdd17999de18722516e5eb1c2260992555c4e2c377211`；SHA256 清单 `8ecb58c172033b6290859223dfaaff3a57d3b60748b468df2902d518e6556e26`。
- `latest.yml` 的版本为 `1.7.20`，`path` 与 `size`（`101597064`）与实际安装器一致；其 Setup SHA512 `nsJmdmSIMZX1n0eThxAiuzU8U8IMAjcwkziQ0mtchcds1MTA8soY167xFKA+teu/J8/BJukeqFp4Q/Priyvrwg==` 与回下载实测一致；Setup.exe 产品版本与文件版本均为 `1.7.20`。本版本不生成跨版本轻量补丁和 Portable ZIP。
- 本轮补做了 asar 打包核对：本机 `npm run build:win:dir` 通过，`app.asar` 内 `version` 与 `APP_VERSION` 均为 `1.7.20`，共 61 个条目；`desktop/local-library-watcher.js` 首次进包（覆盖来自 `build.files` 已有的 `desktop/**/*` 与 `tests/packaging-file-whitelist.test.js` 守卫），watcher 的 `900` / `4500` 双阀门、主进程的 `require('./local-library-watcher')` 与两个监控 IPC、preload 的 `setLocalLibraryWatchRoots` / `onLocalLibraryWatchChanged`、`app.js` 的 `applyLocalLibraryAutoSync` / `reportLocalLibrarySyncedCount` 与 `app.css` 的 `#local-sync-badge` 全部在包内；`index.html` 内不含 badge 痕迹（确认是运行时懒建），`tests/`、`public/index.*.html`、`node_modules/` 与 `dist/` 未漏入，`resources/app.asar.unpacked` 仍只有 `server.js` 与 `package.json`。本轮未启动打包产物（远端构建已通过同一提交同一配置）。
- 发布标题使用 `v1.7.20 音乐文件夹自动监控`。

## v1.7.19 OGG / OPUS / APE / WAV / DSD(.dsf) 格式支持
- 正式发布版本从 `1.7.18` 提升为 `1.7.19`；`package.json`、`package-lock.json`、前端 `APP_VERSION` 与发布工作流默认 tag 保持一致，`1.7.18` 及更早版本可通过 `latest.yml` 自动更新。
- 本版把本地播放的格式覆盖面从 MP3 / FLAC / M4A 一系扩展到 Ogg Vorbis / Ogg Opus / Ogg FLAC、WAV（含 RF64 / BW64）、APE（Monkey's Audio）与 DSF（DSD Stream File）：标签、封面、内嵌歌词与时长全部可读，`extractLocalMetadataTags`、`extractEmbeddedCoverSource` 与新增的 `extractEmbeddedLyricsText` 三个分发器按扩展名统一路由，能力判定 `canReadEmbeddedLyrics` / `canReadEmbeddedCover` 与两个可重试判定同步扩展。
- Ogg 系列按页读取并跨页拼接数据包、跳过同文件内其它逻辑流，支持 `METADATA_BLOCK_PICTURE` 与旧式 `COVERART` / `COVERARTMIME`；时长优先取 Ogg FLAC STREAMINFO 的总采样数（此时不读尾部），没有时才回读尾部 `64KB` 找最后一个 granule，Opus 额外扣掉 `pre-skip`。WAV 走 RIFF chunk 目录、`id3 ` chunk 优先且 `LIST`/`INFO` 补齐缺失字段，`RF64`/`BW64` 用 `ds64` 的 64 位 `dataSize` 替换 `0xFFFFFFFF`。APE 分 3.99+ 描述符与 3.98 及更早的推导两条路，标签按 APEv2 页脚 → 文件头 ID3v2 → 尾部 ID3v1 合并。DSF 按 `DSD ` 头部 metadata 指针读尾部 ID3v2，`metadataOffset` 为 0 视为正常无标签、不浪费一次读取。
- APE 与 DSD 现在能直接播放：Chromium 不认识这两种格式，新增 `desktop/audio/wav-stream.js` 把它们包装成「虚拟 WAV 文件」——总长度可精确计算、任意字节区间按需解码，`/api/local-file` 的 Range 请求、416 响应与 `raw=1` 原始字节通道全部照常工作。`desktop/audio/ape-decoder.js` 是纯 JS 的 Monkey's Audio 解码（3800–3990），`desktop/audio/dsf-decoder.js` 用字节查表的 FIR 抽取把 1-bit DSD 转成 PCM，两者都只接受 `read(offset, length)`、不碰文件系统。
- ID3v2 读取保留原 MP3 的 `256KB` 探针语义（探针覆盖整段标签就直接切片复用，只有超出探针才发第二次 Range 读取），MP3、WAV 的 `id3 ` chunk、APE 文件头 ID3v2 与 DSF 尾部 ID3v2 共用；标签超过本轮扫描预算（后台轻量 `4MB`、前台 `24MB`）时统一标记 `_mineradioScanComplete=false` 交前台完整重试，不返回半截结果。
- 授权：`desktop/audio/ape-decoder.js` 是 FFmpeg `libavformat/ape.c` 与 `libavcodec/apedec.c` 的逐行移植，原始条款为 `LGPL-2.1-or-later`，按 LGPL v2.1 第 3 条在本项目内以 `GPL-3.0` 分发；新增根目录 `THIRD-PARTY-NOTICES.md` 记录该声明与 three.js / music-tempo / Inter / GSAP 的条款，并把它与 `LICENSE` 一起纳入 `build.files` 随安装包分发。DST 压缩的 `.dff` 不在本版范围内。
- 发布前全量 Node 回归 `558/558`（新增 `tests/local-format-tag-parsing.test.js` 18 例，用真实字节夹具驱动 `public/app.js` 里的实际解析实现，并用 Range 请求次数钉死读取行为：Ogg FLAC 拿到 STREAMINFO 只读 1 次、Vorbis/Opus 才读 2 次、DSF 超探针只补读 1 次、超预算不发额外读），并通过 `node --check` 对 `public/app.js`、`desktop/main.js`、`server.js` 与 `git diff --check`。
- 本轮补做了 asar 重打包与启动验证：`npm run build:win:dir` 通过，`app.asar` 内 `version` 与 `APP_VERSION` 均为 `1.7.19`，七种格式的 `extractOgg/Wav/Ape/Dsf*` 解析入口与三个解码器齐全，`LICENSE` 与 `THIRD-PARTY-NOTICES.md` 首次进包，`tests/` 与 `public/index.*.html` 未漏入，`asarUnpack` 仍是 `['server.js','package.json']`；以 `MINERADIO_INSTANCE_ID` 隔离档案启动 `dist/win-unpacked/Mineradio.exe`，主进程与 5 个子进程存活、本地服务在 `127.0.0.1` 正常监听、`GET /` 与 `GET /app.js` 均 `200` 且 `APP_VERSION=1.7.19`，stderr 只有 Electron 自带的 `DEP0180 fs.Stats` 弃用警告。验证后已结束进程并删除隔离档案，未触碰主档案 `Mineradio-oirge`。
- 不带 `MINERADIO_INSTANCE_ID` 直接启动 `dist/win-unpacked` 会被判为 primary 实例、userData 落回 `%APPDATA%\Mineradio-oirge`，与已安装实例抢同一把单实例锁后立即 `app.quit()`（表现为「双击没反应」并把已运行窗口唤到前台）；本机验证打包产物必须显式给 `MINERADIO_INSTANCE_ID`，`--user-data-dir` 无效（`desktop/main.js` 启动时 `app.setPath('userData', ...)` 会覆盖该开关）。
- Windows x64 NSIS 仍只发布 `Setup.exe`、`.blockmap`、`latest.yml` 和 SHA256 清单；GitHub Actions `Build and Release` run `33581096535` 成功（2m8s），提交 `9490fde`，注解 tag `v1.7.19` → `9490fde` 已推送；GitHub Release `https://github.com/oirge/Mineradio/releases/tag/v1.7.19` 已正式发布并标记 Latest（非 draft / 非 prerelease），四项资产已上传。
- 资产大小：`Mineradio-1.7.19-Setup.exe` `101601482` 字节；`.blockmap` `105934` 字节；`latest.yml` `350` 字节；`Mineradio-1.7.19-SHA256SUMS.txt` `275` 字节。
- SHA256（四项资产已回下载逐一实测复核，清单内三项全部 MATCH）：安装器 `602c898df68c52b53e22089dce024b66136047c33c606b373f13f6cf4c357113`；`.blockmap` `91db1311a1879f4622b6c540b7f62f197e95ca64e47c578be0eab17a3214417f`；`latest.yml` `7c6e9e2caca8e601bbf8683ab00ebd2cd76fb6a5649b79e32fdbcfe2ad99b2f6`；SHA256 清单 `6c7a5e2ce21f0491607a73f076a5d26e5a62b2fe7ff2fff6e4e89b0b78f6c5f2`。
- `latest.yml` 的版本为 `1.7.19`，`path` 与 `size`（`101601482`）与实际安装器一致；其 Setup SHA512 `iIMYjWNjn8e0fW0A9PGEaQtLPNrhP0Tzmj2OLjDN01gvj1kcjPIS/pwEGDBL7B2NVKolflK21GopH5/FDfR23Q==` 与回下载实测一致；Setup.exe 产品版本与文件版本均为 `1.7.19`。本版本不生成跨版本轻量补丁和 Portable ZIP。
- 本机无 7z，本轮未解包安装器内 `app.asar` 做明文核对；asar 内容核对是在本地 `npm run build:win:dir` 的产物上做的（与远端同一提交同一配置）。
- 分支状态：tag 与 Release 都落在 `feat/format-support-ogg-ape-wav-dsf` 的 `9490fde`；PR #24 已用**合并提交**（非 squash）合入 `main` → `f8b40fc`，因此 `b07f1bd`（v1.7.18）与 `9490fde`（v1.7.19）两个被 tag 的提交都成为 `main` 的祖先，`git describe origin/main` = `v1.7.19-6-gf8b40fc`，发布溯源保持有效。合并后 `main` 的树与分支头 `265cd61` 逐字节相同（`git diff --stat` 为空），`README.md` / `README_EN.md` 两个 blob 与分支侧同 SHA、无冲突标记——因为 PR #25 与 PR #24 两侧的 README 内容本来就一致。`main` 上 `package.json` `1.7.19`、`APP_VERSION` `1.7.19`，本机 `npm test` `558/558`，GitHub `Verify` run `33582600303` 成功。
- 仓库首页同步（发布后追加）：GitHub 首页 README 从默认分支 `main` 渲染，而 `main` 上的 README 还停在「最新版本 v1.6.2 (2026-08-18)」，格式列表无 APE / DSD、内嵌歌词写成「仅 FLAC」、外置歌词只写 `.lrc` / `.txt`。已开纯文档 PR #25（`docs/readme-sync-1719`，只动 `README.md` / `README_EN.md`，27 个代码文件一个没碰），`verify` 检查通过后 squash 合入 `main` → `4f6e312`；`gh api repos/oirge/Mineradio/readme` 回读确认首页现在渲染的是 v1.7.19 版本的 README（blob `8f72209`）。文案口径对齐代码：内嵌歌词按 `canReadEmbeddedLyrics` 的 `/\.(mp3|flac|ogg|oga|opus|wav|ape|dsf)$/i`，外置歌词按 `LOCAL_LYRIC_FILE_RE` 的 `/\.(lrc|txt|srt|vtt|ass|yrc)$/i`。
- 仓库 About 描述同步（发布后追加）：旧值 `Mineradio 二改本地播放器，原项目: https://github.com/XxHuberrr/Mineradio` 未提任何格式，已 `gh api -X PATCH repos/oirge/Mineradio -f description=...` 换成含完整格式列表的版本并保留原项目署名；`homepage`（仍指向原项目）与 `topics`（仍为空）未改动，需要回退只用同一条命令写回旧值。
- 发布标题使用 `v1.7.19 OGG / OPUS / APE / WAV / DSD(.dsf) 格式支持`。

## v1.7.18 本地曲库改用 SQLite + 文件指纹/路径索引
- 正式发布版本从 `1.7.17` 提升为 `1.7.18`；`package.json`、`package-lock.json`、前端 `APP_VERSION` 与发布工作流默认 tag 保持一致，`1.7.17` 及更早版本可通过 `latest.yml` 自动更新。
- 本版把本地曲库落到 `node:sqlite`（Electron 自带，零新增依赖、无原生模块重编译）：新增 `desktop/local-library-store.js`，用户数据目录下建 `local-library.db`，WAL 日志 + `PRAGMA user_version` 迁移 + `BEGIN IMMEDIATE` 事务；行身份由文件指纹 `pathKey|size|mtime` 决定，保存歌曲 ID、路径、大小、修改时间、时长、格式、Artist / Album / Genre / Year、封面缓存、歌词缓存、播放次数、最近播放和收藏状态。
- 扫描无快照时先问数据库走增量，只 `stat` 变化过的目录；索引改为按行 FNV-1a 摘要增量回写；解除旧快照与旧索引的 `16000` 条截断（旧逻辑超限后只计数不入库，签名仍匹配，等于静默丢歌），仅数据库不可用的回落路径保留旧上限。
- `(root_id, song_key)` / `(root_id, fingerprint)` 组合索引修掉查询计划陷阱：只有单列索引时索引回写会退化成按 `root_id` 整根扫描，两万行实测 `295,319ms` → `1,640ms`（约 180×），已用 `EXPLAIN QUERY PLAN` 断言钉死。
- 播放次数与收藏状态双写进库但只在原有有效收听门内累加一次，`localStorage` 的听歌统计与「特别喜欢」引用表仍是唯一权威来源、无回读路径，因此不存在双计数；界面布局、样式、文案与交互入口零改动。缺 `node:sqlite` 时主进程与渲染层各自一次性 latch 降级回 IndexedDB 旧路径。
- 发布前全量 Node 回归 `540/540`（新增 `tests/local-library-sqlite-store.test.js` 12 例、`tests/local-library-db-bridge.test.js` 9 例），并通过 `node --check` 对 `public/app.js`、`desktop/main.js`、`desktop/preload.js`、`desktop/local-library-store.js`、`server.js` 与 `git diff --check`；本轮不启动本机 Electron、不合成鼠标键盘输入、不修改 `Mineradio-sync`。
- Windows x64 NSIS 仍只发布 `Setup.exe`、`.blockmap`、`latest.yml` 和 SHA256 清单；GitHub Actions `Build and Release` run `33494043918` 成功（1m49s），提交 `b07f1bd`，注解 tag `v1.7.18` → `b07f1bd` 已推送；GitHub Release `https://github.com/oirge/Mineradio/releases/tag/v1.7.18` 已正式发布并标记 Latest（非 draft / 非 prerelease），四项资产已上传。
- 资产大小：`Mineradio-1.7.18-Setup.exe` `101547905` 字节；`.blockmap` `106000` 字节；`latest.yml` `350` 字节；`Mineradio-1.7.18-SHA256SUMS.txt` `275` 字节。
- SHA256（四项资产已回下载逐一实测复核）：安装器 `544c75a1339bc285ed758ca4d8bd8e2d4abff1007a947a75a354fd0b78e7a42a`；`.blockmap` `940a2d695e80a5d6bc4b431c4e56de05f194db9ef19b2b23d435bdac3880795a`；`latest.yml` `be4152ba8bdf86a65690760c63a8d12decf86429761f67231998f33fb4b7a7bd`；SHA256 清单 `5a185d3efae5ddda7f6bf34c87310650de425f87df63d6fe1be362039b5a94ae`。
- `latest.yml` 的版本为 `1.7.18`，`path` 与 `size` 与实际安装器一致；其 Setup SHA512 `kvOE3xLL7vs4iUCbzXLY1IlPdc43zJEL9k8x7UQ+0WmUHLIxnm+SUPAtlge8an3TjN0MFFk7AQBtflueAD8LPA==` 与本地实测一致；Setup.exe 产品版本 `1.7.18`。本版本不生成跨版本轻量补丁和 Portable ZIP。
- 新增 `desktop/local-library-store.js` 的打包覆盖来自 `build.files` 已有的 `desktop/**/*` 与 `tests/packaging-file-whitelist.test.js` 守卫，`asarUnpack` 仍是 `['server.js','package.json']`；本机无 7z，本轮未解包安装器内 `app.asar` 做明文核对。
- 发布标题使用 `v1.7.18 本地曲库改用 SQLite + 文件指纹/路径索引`。

## v1.7.17 迷你播放器封面命中与右键竞态修复
- 正式发布版本从 `1.7.16` 提升为 `1.7.17`；`package.json`、`package-lock.json`、前端 `APP_VERSION` 与发布工作流默认 tag 保持一致，`1.7.16` 及更早版本可通过 `latest.yml` 自动更新。
- 本版修复收回态封面热区命中后的右键竞态：renderer 优先通过 `mineradio-mini-player-set-pointer-passthrough-sync` 同步解除原生穿透，主进程在返回前完成 `setIgnoreMouseEvents(false)`；旧异步通道仅作兼容回退，失败仍可重试。
- 两套迷你页面的 `.mini-shell` 固定为 `no-drag`，右键主要由 renderer `context-menu` 接管，窗口移动通过独立 `mineradio-mini-player-window-move-by` IPC；`system-context-menu` 仅保留为可信主 frame 的平台兜底。
- 标准收回态命中边界仍是封面热区外扩 `6px`，封面外透明区交还桌面；标准展开态与极简外壳整窗可右键，菜单继续与托盘六项一致。
- 发布前全量 Node 回归 `519/519`，并通过 `node --check desktop/main.js`、`node --check desktop/mini-player-preload.js`、`node --check server.js` 和 `git diff --check`；本轮不启动 Electron、不合成鼠标键盘输入、不修改 `Mineradio-sync`。
- Windows x64 NSIS 仍只发布 `Setup.exe`、`.blockmap`、`latest.yml` 和 SHA256 清单；GitHub Actions `Build and Release` run `33469762872` 成功，提交 `67b837e`；GitHub Release `https://github.com/oirge/Mineradio/releases/tag/v1.7.17` 已正式发布并标记 Latest（非 draft / 非 prerelease），四项资产已上传。
- 资产大小：`Mineradio-1.7.17-Setup.exe` `101533166` 字节；`.blockmap` `105929` 字节；`latest.yml` `350` 字节；`Mineradio-1.7.17-SHA256SUMS.txt` `275` 字节。
- SHA256：安装器 `f5e8cf50a1b69cf80ef9844aaab54646a19a863f3cdabc9304d943e83ab2b0f4`；`.blockmap` `5a86cca7a3971090f84ccd7f31dc32a2a75bc4e3a2c2cea78d2f6b4364bb69e5`；`latest.yml` `046384cad50ec39a72be9ad34632a515176166828a55275ba748bb82d7087535`；SHA256 清单 `4ea69fc48eee779e5e63a0b3e01537ea8f529bb9c4305af77402e1e78cda6a5f`。
- `latest.yml` 的版本为 `1.7.17`，Setup 路径和大小匹配；Setup.exe 产品版本 `1.7.17`，其 SHA512 为 `pYtJ+djhRP2Eoin+Z6Vag9OhkXTTWVlFHSbyLmmtwQFF8scDyQxDs5P0CFLen+hcJNdMHVJNmzWfl9sC2IYNVQ==`。
- 发布标题使用 `v1.7.17 迷你播放器封面命中与右键竞态修复`。

## v1.7.16 迷你播放器右键命中与安全边界加固
- 正式发布版本从 `1.7.15` 提升为 `1.7.16`；`package.json`、`package-lock.json`、前端 `APP_VERSION` 与发布工作流默认 tag 保持一致，`1.7.15` 及更早版本可通过 `latest.yml` 自动更新。
- 本版固定右键语义：标准收回态只有封面热区（外扩 `6px`）可点可右键，透明空白交还桌面；标准展开态和极简外壳整窗可右键；可交互窗口均使用与任务栏托盘一致的六项菜单。
- 本版补齐封面拖动首个增量、换边连续、跨显示器移动与显式展开方向持久化，并加固迷你页面 URL/frame/preload 信任边界；极简模式不再传输封面和脉冲负载，失败穿透 IPC 可重试。
- 发布工作流在构建前校验输入 tag 与 `package.json` 版本一致，依赖安装改用 `npm ci`；SHA256 清单和资产上传启用严格错误处理并拒绝缺失文件，避免错版或不完整资产进入 Release。
- 发布前本地 Node 回归 `514/514`；未启动本机 Electron、未合成鼠标键盘输入；Windows x64 NSIS 仍只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，正式构建与资产摘要在远程发布后补录。
- 发布标题使用 `v1.7.16 迷你播放器右键命中与安全边界加固`。

## v1.7.15 主题插件差异化与雪昼白主题
- 正式发布版本从 `1.7.14` 提升为 `1.7.15`；`package.json`、`package-lock.json`、前端 `APP_VERSION` 与发布工作流默认 tag 保持一致，`1.7.14` 及更早版本可通过 `latest.yml` 自动更新。
- `深海微光`、`暗焰余晖`、`冷杉夜雾` 升级为三份独立的完整主题，分别使用蓝青、熔岩红、冷杉绿的背景、面板、文字、控件和迷你播放器变量；新增完整浅色主题 `雪昼白`。六份内置主题均默认不启用并保持互斥。
- 发布前主题专项回归 `35/35`、干净 release worktree 全量 Node 回归 `485/485`；关键 JavaScript 语法检查与 `git diff --check` 通过。Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布标题使用 `v1.7.15 主题插件差异化与雪昼白主题`。
- 本地 Windows x64 NSIS 构建产物：`Mineradio-1.7.15-Setup.exe` `101520385` 字节；`.blockmap` `105947` 字节；`latest.yml` `350` 字节；`Mineradio-1.7.15-SHA256SUMS.txt` `275` 字节。
- SHA256：安装器 `0dfae05d4222dd176e07a29450d2849604db5673931ad336a2f4fc90a8ada4b1`；`.blockmap` `4d6ce2543f9dbfd8d099e2b0df5701ce122976cbf4ac45543eef7f4e85488b15`；`latest.yml` `3bac837fe23c1c00c36a7ed289b17b0cdaae2f1d47f8805ddc2b003c197ad1f6`。
- `latest.yml` 的 Setup SHA512：`/yEHOpyc3X00GLPOuKtdJlYm3dkRM8aM+kqqSHa6hflJUEr3XDlr9W9P9tNrsIkUogtxzmS52d/gdJoNQS5g/Q==`。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.7.15` 已正式发布（非 draft / 非 prerelease），四项资产已上传，远端 `latest.yml` 版本为 `1.7.15`；标签目标提交为 `e9a9e0b`。

## v1.7.14 收回后的迷你播放器只在封面上吃鼠标
- 正式发布版本从 `1.7.13` 提升为 `1.7.14`；`package.json`、`package-lock.json`、前端 `APP_VERSION` 与发布工作流默认 tag 保持一致，`1.7.13` 及更早版本可通过 `latest.yml` 自动更新。
- 本版是收回态命中范围回退：`shouldPassPointerThrough()` 判据从 `pointerInsideWindow` 改回 `pointerInCoverHotRegion`，收回态只有封面热区（外扩 6px）参与命中，封面以外那截透明窗体交还桌面，`pointerInsideWindow` 变量删除；展开态与极简外壳整窗仍可点可右键，v1.7.13 的托盘同构 6 项菜单不变。
- 发布前运行全量 Node 回归（483/483）、`node --check server.js` 与 `git diff --check`；`tests/mini-player-visual.test.js` 两条穿透用例已改回热区时序（收回态空白处 `mousemove` 必须保持穿透）。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP；发布标题使用 `v1.7.14 收回后的迷你播放器只在封面上吃鼠标`。
- 远端构建产物：`Mineradio-1.7.14-Setup.exe` `101519285` 字节；`.blockmap` `105972` 字节；`latest.yml` `350` 字节；`Mineradio-1.7.14-SHA256SUMS.txt` `275` 字节。
- SHA256：安装器 `39f7dca466cf9c054b793b4d18dfe423b4ecfca8e526a8dd02bc4f21d176ee9d`；`.blockmap` `400ff7496b96bd193aefcef1b3faa156251ece423f20d9fe74b9271dc320e00c`；`latest.yml` `7d6b44895d86e6b0527f6fc3275b65a4e42a74d753ae38a2e84a0396bd1c453e`。
- `latest.yml` 的 Setup SHA512：`XST+mNWswps8ADEiuVbcl1Wp44YftUw9CsFzGB091v553yXvSM0GDHV82nC+f++LJnkdGHP6JMLmPqjwtsp+PA==`。本版本不生成跨版本轻量补丁和 Portable ZIP。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.7.14` 已标记 Latest（非 draft / 非 prerelease），四项资产齐全，远端 `latest.yml` 版本为 `1.7.14`；构建工作流 run `33243994690` success。提交 `9d9b895` 已推送，注解 tag `v1.7.14` 已推送。

## v1.7.13 迷你播放器右键菜单与任务栏托盘完全一致
- 正式发布版本从 `1.7.12` 提升为 `1.7.13`；`package.json`、`package-lock.json`、前端 `APP_VERSION` 与发布工作流默认 tag 保持一致，`1.7.12` 及更早版本可通过 `latest.yml` 自动更新。
- 本版是迷你播放器右键菜单对齐：托盘与迷你共用 `buildAppContextMenuTemplate()` 的六项菜单，勾选态实时读真实设置；新增 `win.on('system-context-menu')` + `preventDefault()` 拦掉拖拽区的窗口系统菜单（迷你窗口不可缩放/最小化/最大化，那份系统菜单只剩「关闭」可点），非拖拽区仍走 `webContents.on('context-menu')`；两套外壳共用窗口工厂，极简同样整窗可右键。
- 发布前运行全量 Node 回归（483/483）、`node --check desktop/main.js`、`node --check server.js` 与 `git diff --check`。OS 级拖拽区右键无法在禁用合成输入的前提下自动验证，靠 `system-context-menu` 类型签名与单测挂接断言兜底。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP；发布标题使用 `v1.7.13 迷你播放器右键菜单与任务栏托盘完全一致`。
- 远端构建产物：`Mineradio-1.7.13-Setup.exe` `101519427` 字节；`.blockmap` `105854` 字节；`latest.yml` `350` 字节；`Mineradio-1.7.13-SHA256SUMS.txt` `275` 字节。
- SHA256：安装器 `bd04b51b47d8a0f470d9ccbbda754ce16f57207198caa82a80963b972346a1a8`；`.blockmap` `67ce19467c2433adc9b1f9fbfbb6ed24ba718f387236485f7464fddb9c6b9b98`；`latest.yml` `da76fc578157769bf7f5f03ebbf3206c38a7a1a9abd0765674c249212be35bcb`。
- `latest.yml` 的 Setup SHA512：`1TaQ2NQVad91NAwMZAvEACLMID5s5wyjXYLzoLEwLiAEMw5nYeKkqDR3nW16v6OTk87ujqqRs7Lh8CWGgYjnJQ==`。本版本不生成跨版本轻量补丁和 Portable ZIP。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.7.13` 已标记 Latest（非 draft / 非 prerelease），四项资产齐全，远端 `latest.yml` 版本为 `1.7.13`；构建工作流 run `33243112462` success。提交 `067ac7d` 已推送，注解 tag `v1.7.13` 已推送。

## v1.7.12 迷你播放器整窗可右键
- 正式发布版本从 `1.7.11` 提升为 `1.7.12`；`package.json`、`package-lock.json`、前端 `APP_VERSION` 与发布工作流默认 tag 保持一致，`1.7.11` 及更早版本可通过 `latest.yml` 自动更新。
- 本版是迷你播放器交互修复：收回态穿透规则改为「指针在窗口内 = 整窗可交互，离开窗口 = 恢复穿透」，任意位置都能右键弹菜单；封面热区仍负责悬停展开；极简外壳零改动。约定文档与两条穿透回归用例同步改写。
- 发布前运行全量 Node 回归（480/480）与 `git diff --check`；核验 asar 内 `public/mini-player.html` 含 `pointerInsideWindow`（5 处）。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP；发布标题使用 `v1.7.12 迷你播放器整窗可右键`。
- 本地构建产物：`Mineradio-1.7.12-Setup.exe` `101519159` 字节；`.blockmap` `106053` 字节；`latest.yml` `350` 字节；`Mineradio-1.7.12-SHA256SUMS.txt` `272` 字节。
- SHA256：安装器 `ecdd30da9bbd5c87da581bc7ad5781134bea2ad79add3ec095f92cc492f714fc`；`.blockmap` `acd2dd0b31f977a73d4a0a596c3ba36888653b8136f1c70b698c2a3b8beed245`；`latest.yml` `db195a72c2c2a52eb3212cf14219b165ab559a0c41ef07299a1026598c0208f4`。
- `latest.yml` 的 Setup SHA512：见远端 `latest.yml`。本版本不生成跨版本轻量补丁和 Portable ZIP。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.7.12` 已标记 Latest（非 draft / 非 prerelease），四项远端资产大小与本地构建一致、SHA256 逐项一致，远端 `latest.yml` 版本为 `1.7.12`。提交 `6589f64` 已同时推送到 `codex/mini-cover-static` 与 `main`（快进），注解 tag `v1.7.12` 已推送。

## v1.7.11 迷你播放器支持右键菜单
- 正式发布版本从 `1.7.10` 提升为 `1.7.11`；`package.json`、`package-lock.json`、前端 `APP_VERSION` 与发布工作流默认 tag 保持一致，`1.7.10` 及更早版本可通过 `latest.yml` 自动更新。
- 本版是迷你播放器交互增强：右键弹出与托盘一致的原生菜单（`显示播放器` / `迷你播放器样式` 标准/极简 radio / `退出播放器`），三种动作分别与恢复按钮、托盘样式子菜单、托盘退出完全同路径；标准与极简外壳共用 `createMiniPlayerWindow` 一处挂接；收回态穿透期间右键自然落不到窗口。迷你页面 DOM 零改动。
- 发布前运行全量 Node 回归（480/480）、`node --check desktop/main.js` 与 `git diff --check`；隔离实例冒烟：开启迷你 → 最小化主窗口 → 迷你窗口加载健康（`readyState:complete`、`#mini-shell` 存在）；核验 asar 内 `desktop/main.js` 含 `showMiniPlayerContextMenu`（2 处：定义 + 挂接）。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP；发布标题使用 `v1.7.11 迷你播放器支持右键菜单`。
- 本地构建产物：`Mineradio-1.7.11-Setup.exe` `101518157` 字节；`.blockmap` `105933` 字节；`latest.yml` `350` 字节；`Mineradio-1.7.11-SHA256SUMS.txt` `272` 字节。
- SHA256：安装器 `5f58cd77f8550ad347bc5b7ef7b4668794d8f88304acf307550e47da9c46d896`；`.blockmap` `b782071635f04753fcf92f9b9eb49f3ab0a00f80913f4a7eae42d5cf30b96c89`；`latest.yml` `8f1940affde76b5074ef53780218b5e348a2d2e4045ca6c9a7d41506cf8db00c`。
- `latest.yml` 的 Setup SHA512：`1XQAIC5cv/Dr3QYtHMBe3KzOg6JlBwKY+69aE++DAx9DzJc0wr18u5AsPyTqwu0NmFApc7tKH64W/ZUcN0JeTw==`。本版本不生成跨版本轻量补丁和 Portable ZIP。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.7.11` 已标记 Latest（非 draft / 非 prerelease），四项远端资产大小与本地构建一致、SHA256 逐项一致，远端 `latest.yml` 版本为 `1.7.11`。提交 `009bdc9` 已同时推送到 `codex/mini-cover-static` 与 `main`（快进），注解 tag `v1.7.11` 已推送。

## v1.7.10 搜索结果面板有了入场动画
- 正式发布版本从 `1.7.9` 提升为 `1.7.10`；`package.json`、`package-lock.json`、前端 `APP_VERSION` 与发布工作流默认 tag 保持一致，`1.7.9` 及更早版本可通过 `latest.yml` 自动更新。
- 本版是交互打磨：`#search-results` 搜索结果面板原为 `display:none → block` 硬切，现挂 `search-results-in` 入场动画（260ms，opacity/transform，缓动与搜索区下滑同族）；玻璃滤镜与配色零改动，`prefers-reduced-motion` 跳过。app.js 零改动。
- 发布前运行全量 Node 回归（477/477）与 `git diff --check`；核验 asar 内 `public/app.css` 含 `search-results-in`（2 处：.show 规则 + keyframes）。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP；发布标题使用 `v1.7.10 搜索结果面板有了入场动画`。
- 本地构建产物：`Mineradio-1.7.10-Setup.exe` `101519374` 字节；`.blockmap` `105968` 字节；`latest.yml` `350` 字节；`Mineradio-1.7.10-SHA256SUMS.txt` `272` 字节。
- SHA256：安装器 `49bf58991e0802ffc3f269c1bc5814f7cf5e9d93c37bb611b10efe9101ce6028`；`.blockmap` `33c16557618ac7bcec328fbc6ec471c487c5359bd86b0e7bc5736f79ca1abe1e`；`latest.yml` `163def84b0febb5d0f5b32a80e5d2de222dd0a5fda2e0dcf40095e88cac62935`。
- `latest.yml` 的 Setup SHA512：`X86qauFXNg2ADPIuQLN55E+PGwz/UPLE4FE4ykSu6HpkjhEZdavPUW52CMZuZMv6a1Cl6OOAaU4Dpr1/0+FYag==`。本版本不生成跨版本轻量补丁和 Portable ZIP。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.7.10` 已标记 Latest（非 draft / 非 prerelease），四项远端资产大小与本地构建一致、SHA256 逐项一致，远端 `latest.yml` 版本为 `1.7.10`。提交 `3566dc6` 已同时推送到 `codex/mini-cover-static` 与 `main`（快进），注解 tag `v1.7.10` 已推送。

## v1.7.9 每次启动省掉两趟隐藏窗口空转
- 正式发布版本从 `1.7.8` 提升为 `1.7.9`；`package.json`、`package-lock.json`、前端 `APP_VERSION` 与发布工作流默认 tag 保持一致，`1.7.8` 及更早版本可通过 `latest.yml` 自动更新。
- 本版是启动优化：`migratePrimaryProfileState()` 在稳态（旧档迁移已完成 + 本地服务端口没变）下短路跳过隐藏窗口的 `localStorage` 读+写空转（微基准一趟写 `~113ms` / 读 `~20ms+`），打包版每次启动省约 `130~150ms`；新增 `ui-state-origin-marker.json` 记录上次迁移目标 `origin`。端口变化或旧档待迁移仍走完整路径，`preload` 文件兜底不变。渲染进程、界面、交互零改动。
- 发布前运行全量 Node 回归（474/474）、`node --check desktop/main.js` 与 `git diff --check`；核验 `dist/win-unpacked/resources/app.asar` 内 `desktop/main.js` 含 `readLastMigratedUiStateOrigin` 稳态短路。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP；发布标题使用 `v1.7.9 每次启动省掉两趟隐藏窗口空转`。
- 本地构建产物：`Mineradio-1.7.9-Setup.exe` `101520093` 字节；`.blockmap` `105906` 字节；`latest.yml` `347` 字节；`Mineradio-1.7.9-SHA256SUMS.txt` `270` 字节。
- SHA256：安装器 `099c967c35e25d2e4137b6e4fb348b51a53aff82f8423842761cb8e8f14373bf`；`.blockmap` `0d4e9011a18484ba0846fe41306e55c7dfb6c124d3e85e67a7ffe96a76feb9c0`；`latest.yml` `548a35c26e42c5fd9b7e9b2607e6f4325680747c5ec1c9ad166f09d72d840a50`。
- `latest.yml` 的 Setup SHA512：`I+ekyEfzRPpguwhGF1gKGT6zv9p/Jvu0OES7whtuq6630IRQHNfJX9bzwdbd/xFC+wNnPwDYq4BYGPY98Rvr/g==`。本版本不生成跨版本轻量补丁和 Portable ZIP。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.7.9` 已标记 Latest（非 draft / 非 prerelease），四项远端资产大小与本地构建一致、SHA256 逐项一致，远端 `latest.yml` 版本为 `1.7.9`。提交 `594e06e` 已同时推送到 `codex/mini-cover-static` 与 `main`（快进），注解 tag `v1.7.9` 已推送。

## v1.7.8 启动首帧不再被 vendor 脚本卡住
- 正式发布版本从 `1.7.7` 提升为 `1.7.8`；`package.json`、`package-lock.json`、前端 `APP_VERSION` 与发布工作流默认 tag 保持一致，`1.7.7` 及更早版本可通过 `latest.yml` 自动更新。
- 本版是启动优化：`public/index.html` 的 `three.js` / `gsap.min.js` 两个阻塞脚本从 `<head>` 挪到 `</body>` 前、`app.js` 之前，相对执行顺序不变（`app.js` 顶层就实例化 `THREE` 场景）；`server.js` 对 `/vendor/*` 发 `public, max-age=604800`，其余静态文件仍 `no-cache`。默认外观与交互零改动。
- 发布前运行全量 Node 回归（473/473）、`node --check server.js`、`node --check public/app.js` 与 `git diff --check`；核验 `dist/win-unpacked/resources/app.asar` 内 `index.html` 的脚本顺序为移动后的版本。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP；发布标题使用 `v1.7.8 启动首帧不再被 vendor 脚本卡住`。
- 本地构建产物：`Mineradio-1.7.8-Setup.exe` `101520204` 字节；`.blockmap` `105845` 字节；`latest.yml` `347` 字节；`Mineradio-1.7.8-SHA256SUMS.txt` `270` 字节。
- SHA256：安装器 `026e5b835795b3ec8b95b70d9ba0eda1777d5dc5efb3aca7adb86ace487f3d34`；`.blockmap` `adc7763c489e00bd999df48f8f6848c361c683bfa771d547d0636e271523ede4`；`latest.yml` `35cb2a27423e22e2c1fc8fc82bbd4e7e99b9d81bb91d1e5f0d10d145b51f1f45`。
- `latest.yml` 的 Setup SHA512：`X377s+bshHKte/fgCeGgfj1jxFcMqtnmqQfqFn4LBVhv5vzK8MwGWaw5JMksmNXh7jPFqT479MZdqn+CPoimzQ==`。本版本不生成跨版本轻量补丁和 Portable ZIP。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.7.8` 已标记 Latest（非 draft / 非 prerelease），四项远端资产大小与本地构建一致，远端 SHA256 与本地逐项一致，远端 `latest.yml` 版本为 `1.7.8`。提交 `df0fb2f` 已同时推送到 `codex/mini-cover-static` 与 `main`（快进），注解 tag `v1.7.8` 已推送。

## v1.7.5 主题可轻调背景，并新增三份背景主题
- 正式发布版本从 `1.7.4` 提升为 `1.7.5`；`package.json`、`package-lock.json`、前端 `APP_VERSION` 与发布工作流默认 tag 必须保持一致，使 `1.7.4` 及更早版本可通过 `latest.yml` 自动更新。
- 主题新增 `--th-bg-color` / `--th-bg-tint` / `--th-bg-tint-opacity` 三个默认背景变量；用户自定义纯色、图片、视频、Wallpaper Engine 与「播放器背景板」继续优先，主题不得覆盖用户背景。
- 午夜靛蓝、暖琥珀与石墨主题升到 `1.5.0`；安装包新增 `深海微光` / `暗焰余晖` / `冷杉夜雾` 三份纯背景主题，自带主题总数为五份且默认都不启用。
- 发布前运行全量 Node 回归、`node --check server.js`、`node --check public/app.js` 与 `git diff --check`，并实际检查默认背景、五份内置主题、自定义背景及 Wallpaper Engine / 播放器背景板的图层让位。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP；发布标题使用 `Mineradio v1.7.5 主题可轻调背景，并新增三份背景主题`。
- 本地构建产物：`Mineradio-1.7.5-Setup.exe` `101513979` 字节；`.blockmap` `105842` 字节；`latest.yml` `347` 字节；`Mineradio-1.7.5-SHA256SUMS.txt` `273` 字节。
- SHA256：安装器 `8c4456df71e3d19576f2770b3ce63ed40681f8b948670aa91d1ec4c5b3938998`；`.blockmap` `891b44d76812774a19d1fb77791221679b77124bcaae7f4136595608a41bd0b2`；`latest.yml` `e56a00e15788587a5de2a5e8ce1c0c09c2fe870b244f5964514e5e9254b9bbab`；SHA256 清单 `273` 字节。
- `latest.yml` 的 Setup SHA512：`h8W0CFH+vaWbOwiuCz9vWfz1wlRyHxGQtuebvnZCz/VaKuKm60MnsabHPOXE8fkWJtPZEWvP/2TQmJ3uBDNS6g==`。本版本不生成跨版本轻量补丁和 Portable ZIP。

## v1.6.2 修复搜索结果面板自动弹出
- 正式发布版本从 `1.6.1` 提升为 `1.6.2`；构建时同步 `package.json`、`package-lock.json` 和前端 `APP_VERSION`，使已安装 `1.6.1` 及更早版本的客户端满足 `latestVersion > APP_VERSION` 并通过 `latest.yml` 自动更新。
- 修复本地曲库恢复、导入、清空和后台资产补水路径调用空查询渲染时自动给搜索结果加上 `show` 的问题。
- 新增 `refreshVisibleLocalLibraryResults()`，只有搜索结果面板已经由用户打开时才刷新；用户点击搜索框后仍正常显示结果。
- 移除未提交的迷你播放器实验改动，保持 `v1.6.1` 的迷你播放器、桌面歌词和窗口生命周期行为不变。
- 全量 Node 回归 `412/412`；关键 JavaScript 语法检查与 `git diff --check` 通过。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 本地构建产物：`Mineradio-1.6.2-Setup.exe` `101492065` 字节；`.blockmap` `105907` 字节；`latest.yml` `347` 字节。
- SHA256：安装器 `6010b5503c37ad6bff1d3bbbc932a67141b3f75814f38979d21b1814d65e3ea7`；`.blockmap` `6e6be00b2c1cdbc7c62c38bc8ae1d14414fe4983f9a4983503fb1b01b422bfb0`；`latest.yml` `2c63ab7717e864a8248b9fd873119ec57f07ed278300aad72323944ce7380198`。
- `latest.yml` 的 Setup SHA512：`KznAhMWq6ZqDmocI10A6bVXei1a8z9cy4u5xtpdBSCiwBOMVM0bjqRnDB+bNW+yAPPOPyAaXOPi5jpUfCSTfmg==`。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.6.2` 已标记 Latest；annotated tag 解引用到提交 `03dfbbf1e6f168a76c25466df415cf8ae6496702`，四项远端资产均为 uploaded，大小与本地构建一致，远端 SHA256 与本地一致。

## v1.6.1 扩展本地音乐格式支持
- 正式发布版本从 `1.6.0` 提升为 `1.6.1`；构建时同步 `package.json`、`package-lock.json` 和前端 `APP_VERSION`，使已安装 `1.6.0` 及更早版本的客户端满足 `latestVersion > APP_VERSION` 并通过 `latest.yml` 自动更新。
- 新增 `MP2`、`M4B`、`AIF`、`AIFF`、`AIFC` 音频后缀的播放器识别、文件夹扫描、文件选择器和本地代理 MIME 支持。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 全量 Node 回归 `411/411`，关键 JavaScript 语法检查与 `git diff --check` 通过。

## v1.6.0 修复迷你播放器封面律动与光晕无反应
- 正式发布版本从 `1.5.9` 提升为 `1.6.0`；构建时同步 `package.json`、`package-lock.json` 和前端 `APP_VERSION`，使已安装 `1.5.9` 的客户端满足 `latestVersion > APP_VERSION` 并通过 `latest.yml` 自动更新。
- 根因是标准迷你播放器隐藏播放时，低平滑 `beatAnalyser` 在后台切换或 `AudioContext` 恢复瞬间可能返回全零频谱；旧逻辑仍把这帧当作有效数据，覆盖了主 `analyser` 的有效频谱，最终 `miniPlayerPulseSample`、封面缩放和光晕都归零。
- 修复逻辑只在前 96 个低频桶检测到有效信号时使用 `beatAnalyser`；没有有效信号时回退到主 `analyser`。`beatAnalyser` 读取异常也只放弃该次低平滑采样，不中断主播放链路。
- `miniPlayerPulseValue()` 和 `miniPlayerPulseTimerActive()` 同时识别 `document.hidden` 与 `desktop-window-state` 的隐藏信号；`visibilitychange` 立即调用 `syncMiniPlayerPulseTimer()`，解决隐藏事件早于窗口状态 IPC 时定时器未启动的竞态。
- 回归覆盖：空节拍频谱回退、有效节拍频谱优先、文档隐藏态定时器激活、挂起 `AudioContext` 恢复和稳态/峰值对比；不启动 Electron、不操作真实窗口、不发送全局鼠标键盘输入。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：`Mineradio-1.6.0-Setup.exe` `101491154` 字节；`.blockmap` `105922` 字节；`latest.yml` `347` 字节；SHA256 清单 `273` 字节。
- SHA256：安装器 `e859cc7bbe9a00915c877742a22ef06d6400a673238ab690a1260d82b162d495`；`.blockmap` `b3a301fd1bdc184b3998604ee78914d0effad74cd2f2266835078876b7ce61a5`；`latest.yml` `bb1d470d255e9a2ca2bb7d909c3fd434a833c6b70864e7015b34a345a4843bfe`；SHA256 清单 `404c94ebe572f4300e23222749557eea855d80c9171f7e0c1b874fa19716f3f1`。
- `latest.yml` 的 Setup SHA512：`QnigLfj5ETAv+t9C0g0GlLsnf7JEF2itHpykLaffSA4m7gBUktl6RiJvgK3E/b8y7GQnHL36BDEzDn+qqsneIw==`。
- 发布标题使用 `Mineradio v1.6.0 修复迷你播放器封面律动与光晕无反应`；GitHub Release 已上传四项资产，Portable ZIP 未生成或上传。

## v1.5.9 修复本机代理线路无法取消更新
- 正式发布版本从 `1.5.8` 提升为 `1.5.9`；构建时需同步 `package.json`、`package-lock.json` 和前端 `APP_VERSION`，使已安装 `1.5.8` 的客户端满足 `latestVersion > APP_VERSION` 并通过 `latest.yml` 自动更新。
- 修复对象是 `v1.5.8` 上线后实测到的真实缺陷：`route=proxy` 下载中调用 `/api/update/cancel` 后，任务状态长期停在 `downloading`，`received` 从 `18169856` 继续涨到 `23149887`，`canceled` 始终为 `false`，安装包被完整拉完。`direct` / `mirror` / `auto` 线路不受影响。
- 根因有两处：`fetchThroughUpdateProxy()` 的 `settle()` 在响应头到达时就摘掉了 abort 监听；`nodeResponseAsFetchLike()` 用 `Readable.toWeb(res)` 包装正文，而 `Readable` 不认识 `fetch` 的 `AbortSignal`。直连线路能取消只是因为 `fetch(url, { signal })` 会自己掐掉响应体。
- 第一层修复（传输无关）：安装包读取循环（`server.js` 约 `1969` 行）与补丁读取循环（约 `2332` 行）在每次 `reader.read()` 前后各调用一次 `throwIfUpdateJobCanceled(job)`；测速循环（约 `1850` 行）加 `if (job && job.canceled) break;`。
- 第二层修复（真正断连）：`nodeResponseAsFetchLike(res, signal, socket)` 自行监听 `signal` 的 `abort`，销毁响应流并销毁 `CONNECT` 隧道 socket，`res.on('close')` 时摘监听；`fetchThroughUpdateProxy()` 末尾改为 `nodeResponseAsFetchLike(response, signal, socket)`。
- 销毁必须用无参 `res.destroy()`，不能传错误对象：正文可能尚无读取端，带错误销毁会发出无人监听的 `'error'` 事件并升级为 `uncaughtException`（首次实现即因此让测试进程崩溃）。终态由下载循环两处 `settle` 分支中排在 `classifyUpdateError()` 之前的 `job.canceled` 判定收敛，不依赖流抛出的具体错误。
- 取消语义不变：`canceled` 仍是 `ok: true` 的正常终态，`error` 为空，不写失败线路、不换线，`job.applying` 期间仍然拒绝取消。
- 实测复验：`MINERADIO_VERSION=1.5.7` + `HTTPS_PROXY=http://127.0.0.1:7897` 起服务，`route=proxy` 下载至 `received 733339` 后取消，`3` 秒内即收敛为 `status canceled / canceled true / received 766107 / message 更新已取消 / error 空`，后续轮询字节不再增长。
- 本版本不改任何前端、CSS、文案与交互入口，只改 `server.js` 与回归测试。
- 全量 Node 回归 `403/403`；`tests/update-route-selection.test.js` 从 `11` 项扩到 `14` 项，新增「取消会销毁代理响应流与隧道 socket」「信号已取消时代理响应立即释放」「下载读取循环逐块检查取消而不依赖传输信号」，版本一致性、发布工作流标签与资产清单测试，以及 `node --check` 与 `git diff --check` 均通过。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：`Mineradio-1.5.9-Setup.exe` `101488940` 字节；`.blockmap` `105851` 字节；`latest.yml` `347` 字节；SHA256 清单 `270` 字节。
- SHA256：安装器 `a8589b51157439d7583148c0ff951892d66347607af85417376564085b037d70`；`.blockmap` `261263ccafd07b3425400fabccf3d41054cc5bd479e12a557df31efa03580966`；`latest.yml` `cc39b8727d6a06c7b634d1dcd6ddeb3dc59d0e67fdaafad0c9066e46c3248706`；SHA256 清单 `3db99ce0eaf76602a1231baaf2c381aac017ed60ac588fd0a6755330d7e897bf`。
- `latest.yml` 的 Setup SHA512：`B6pSVPHBxoynYP/W0RrlKyPo5OAJIxc/q9pTWFzM/lDzI37CG/AxvqPCqsLFxVcvUuiEXyntbiyBnuEr9g7Udw==`。
- 发布标题使用 `Mineradio v1.5.9 修复本机代理线路无法取消更新`。

## v1.5.8 更新线路手动选择、取消更新与迷你封面律动光晕强度
- 正式发布版本从 `1.5.7` 提升为 `1.5.8`；构建时需同步 `package.json`、`package-lock.json` 和前端 `APP_VERSION`，使已安装 `1.5.7` 的客户端满足 `latestVersion > APP_VERSION` 并通过 `latest.yml` 自动更新。
- 更新线路模式集中在 `UPDATE_ROUTE_MODES = ['auto', 'direct', 'mirror', 'proxy']`；`normalizeUpdateRouteMode()` 只把已知值放行，未知值一律回落 `auto`。
- `filterUpdateRouteCandidates()` 在 `rankUpdateDownloadCandidates()` 之前按线路裁剪候选：`direct` 只留非镜像候选，`mirror` 只留镜像候选，`proxy` 保留全部候选但强制走代理传输。裁剪后为空时抛 `UPDATE_ROUTE_UNAVAILABLE`，不得静默回落到别的线路。
- 线路通过 `?route=` / `?proxy=` 查询参数下发，`/api/update/download` 和补丁入口都不解析请求体，前端 `updateJobStartUrl()` 负责拼参数。`/api/update/routes` 返回 `mirrorCount` 与 `proxyLabel` 供面板显示可用性。
- 代理传输手写在核心 `http` / `https` / `tls` 之上：`CONNECT` 隧道 -> `tls.connect` -> `http.request({ createConnection })`，再用 `Readable.toWeb` 伪装成 fetch 响应，`package.json` 仍然零 `dependencies`。
- `resolveUpdateProxyTarget()` 依赖 `session.defaultSession.resolveProxy(url)`，因此只有在 Electron 主进程内的 `server.js` 才能自动探测系统代理；独立 `node server.js` 返回空 `proxyLabel` 属于预期行为。
- 取消更新使用任务级 `AbortController` 与 `job.canceled`；`canceled` 是 `ok: true` 的正常终态，前端必须在 `queued` / `downloading` 之前分支判断。`job.applying` 为真时拒绝取消，避免补丁应用中途留下混合版本。
- 迷你封面律动/光晕强度：`miniPlayerPulseStrength` 与 `miniPlayerGlowStrength` 取值 `0 ~ MINI_PLAYER_EFFECT_STRENGTH_MAX(3)`，默认 `1`；主进程 `normalizeMiniPlayerVisual()` 用同一个 `MAX_MINI_PLAYER_EFFECT_STRENGTH` 夹紧。
- renderer 在 `applyState()` 里把 `signal = Math.pow(pulse, 0.72)` 与强度相乘后经 `saturateMiniEffect()`（`1 - Math.exp(-1.15 * level)`）压成 `0 ~ 1` 的 `--mini-pulse` / `--mini-glow`；CSS 系数（收回态 `0.195`、展开态 `0.125`、光晕 `14px` / `0.42`）只表示 `360 × 84` 窗口的几何上限，想加强只能调强度，不得抬高系数。
- 设置区沿用 `public/index.html` 既有 `fx-slider` / `fx-toggle-grid` / `mini-player-collapse-hint` 类，未新增 CSS，两个开关保持原位作为“关闭”入口。
- 全量 Node 回归 `400/400`；新增 `tests/update-route-selection.test.js` 11 项线路与取消测试，扩展 `tests/update-fastest-route.test.js`、`tests/mini-player-visual.test.js`、`tests/mini-player-state-cache.test.js`，版本一致性、发布工作流标签与资产清单测试，以及关键 JavaScript 语法检查与 `git diff --check` 均通过。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：`Mineradio-1.5.8-Setup.exe` `101487553` 字节；`.blockmap` `105911` 字节；`latest.yml` `347` 字节；SHA256 清单 `270` 字节。
- SHA256：安装器 `484e70284a1b23263fbf0ad42c494c690519ef2da7a0164f57e73d1ec587b57c`；`.blockmap` `2a42264120479e348c583e33305c917dc31f04bad1577526f9bb88b0b23ff2fd`；`latest.yml` `e39fd4c475841b328df549257cf6216c2faf7e4a9f44ac1b2a8189a417436b72`；SHA256 清单 `bdab066abae282c73dc027dd46f7b19f71085eec02a9e5913ebf0b676e3fba89`。
- `latest.yml` 的 Setup SHA512：`psjq0qrcIjuvXa+EoVsN0QUeZodpa8QleEKrC0yecKVM8zD5L485m7qasyIMces85YD7MDnr1u+gGLLwziSKmA==`。
- 发布标题使用 `Mineradio v1.5.8 更新线路手动选择、取消更新与迷你封面律动光晕强度`。

## v1.5.7 自动播放开关与迷你播放器悬浮展开错位修复
- 正式发布版本从 `1.5.6` 提升为 `1.5.7`；构建时需同步 `package.json`、`package-lock.json` 和前端 `APP_VERSION`，使已安装 `1.5.6` 的客户端满足 `latestVersion > APP_VERSION` 并通过 `latest.yml` 自动更新。
- 新增自动播放开关：状态 `off` / `continue` / `shuffle` 持久化到 `mineradio-auto-playback-v1`，并登记进 `PERSISTENT_UI_STATE_KEYS`，清理运行时缓存时不会被抹掉。
- 设置区为 `public/index.html` 的 `fx-playback-fold`，复用既有 `fx-fold` / `fx-seg` / `fx-section-label` / `lyric-color-row` / `fx-mini-btn ghost` / `mini-player-collapse-hint` 类，未新增任何 CSS，归入视觉控制台“高级”页并默认展开。
- `startAutoPlayback('restore')` 挂在 `handleLocalFolderFiles` 的两条启动出口上（会话恢复分支与 `autoPlay === false` 被动队列分支），由 `autoPlaybackRestoreHandled` 保证每次启动只起播一次。
- `continue` 复用 `pendingPlaybackSessionResume`，仅在恢复点与当前索引一致时带上 `resumeAt`；`shuffle` 切到 `playMode = 'shuffle'`，队列未固定乱序时先 `shufflePlayQueueOnce` 一次，再随机取索引并清空恢复点。
- 自动播放歌单复用 `localLibraryPlaybackSelection` 与 `LOCAL_PLAYBACK_SOURCE_STORE_KEY`；`setLocalPlaybackPlaylistSelection` 会回调 `updateAutoPlaybackControls`，设置区名称与底部控制栏选择器始终一致。
- 桌面歌词 `词` 按钮改为 `.mini-shell` 直属子节点（排在 `.transport` 之后保持 Tab 顺序）：它是 `position: absolute`，落在 `.transport` 内时收回态那份 `transform` 会让 `.transport` 成为包含块，240ms 过渡中按钮被拽到面板中央并被 `overflow: hidden` 裁切。收回态改用独立的 `opacity: 0; pointer-events: none;` 淡出。
- 向左展开的收回态位移镜像为 `translateX(-10px) scale(0.94)`，与向右展开的 `translateX(10px)` 对称。
- 全量 Node 回归 `385/385`；新增 `tests/auto-playback-startup.test.js` 13 项自动播放测试，扩展 `tests/mini-player-visual.test.js` 的按钮层级与镜像位移断言，版本一致性、发布工作流标签与资产清单测试，以及关键 JavaScript 语法检查与 `git diff --check` 均通过。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：`Mineradio-1.5.7-Setup.exe` `101480140` 字节；`.blockmap` `105940` 字节；`latest.yml` `347` 字节；SHA256 清单 `270` 字节。
- SHA256：安装器 `09cdaa786f890f2b618f8650d9422faa79fdca73a3ef8bb9cd289bdcce28321d`；`.blockmap` `e51bc8f6b94025b367123001d8ef5398fd6a97503ce177495f0e6a52689e214c`；`latest.yml` `3c3f404d19493544ad60043b02c9fcd4dba5a4c3ed098711247791ed085714ba`；SHA256 清单 `e561c8da33309dc41eb04a099ce0ec46f5d7bae1d669a8b1ce7f185c0664526a`。
- `latest.yml` 的 Setup SHA512：`AlNNeuJNbLZ1uMwA87vgHS0M1Z1gk0uAfJoZcZZvJ6cK74WEJfB3zCcNZHdAliYOnMIyfkiPrTjd/vRvu9DObg==`。
- 发布标题使用 `Mineradio v1.5.7 自动播放开关与迷你播放器悬浮展开错位修复`。

## v1.5.6 标准迷你播放器收回态穿透与桌面歌词按钮镜像修复
- 正式发布版本从 `1.5.5` 提升为 `1.5.6`；构建时需同步 `package.json`、`package-lock.json` 和前端 `APP_VERSION`，使已安装 `1.5.5` 的客户端满足 `latestVersion > APP_VERSION` 并通过 `latest.yml` 自动更新。
- 标准迷你播放器收回态改用 `setIgnoreMouseEvents(true, { forward: true })` 把鼠标事件交还桌面；CSS `pointer-events` 管不住透明窗口命中，原完整面板位置不再吞掉桌面点击与拖动。
- 穿透期间 renderer 依靠转发的 `mousemove` 与 `coverWrap` 矩形（外扩 `6px`）判定封面热区；指针回到热区立即通过 `mineradio-mini-player-set-pointer-passthrough` 收回鼠标事件并展开完整面板。
- 穿透通道只接受当前迷你窗口 sender 并对重复值去重；封面拖动期间和关闭“自动收回”时强制保持窗口交互，窗口创建 / 销毁 / 关闭都重置主进程穿透缓存。标准 BrowserWindow 继续固定 `360 × 84`，不通过缩放窗口实现收回。
- 桌面歌词 `词` 按钮随展开方向镜像：向左展开时用 `left: 5px; right: auto;` 移动到左下角，与返回按钮镜像方式一致。
- 全量 Node 回归 `372/372`；新增收回态穿透、封面热区恢复、穿透 IPC sender 门禁与生命周期重置、桌面歌词按钮镜像测试，版本一致性、发布工作流标签与资产清单测试，以及关键 JavaScript 语法检查与 `git diff --check` 均通过。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：`Mineradio-1.5.6-Setup.exe` `101477362` 字节；`.blockmap` `105997` 字节；`latest.yml` `347` 字节；SHA256 清单 `270` 字节。
- SHA256：安装器 `022fe2a36b410f315f7f0da3437e80e25ebfc3b140c8ef3756d31581c9d3ef19`；`.blockmap` `b0da61626594e2c9d3ab8059888b2ee4ce2fb2defd0c94fbe644871b136dde53`；`latest.yml` `8ac4d639ed432e263ed11aae91ef7db869bd7f0fa3a8922ed517a2102d985fa3`；SHA256 清单 `6ce17fbe9162952b293f6f5d1341da38f68240f8884827400fbf86e76dc8bd1d`。
- `latest.yml` 的 Setup SHA512：`rM/11nPqX2g2CucOyW4YmRhw+3qGg3gEjdjkV8Zc6cHPtdfif5cpNlg0U63lLm9tP0bzY3vZIkOEIcDkwLeeQA==`。
- 发布标题使用 `Mineradio v1.5.6 标准迷你播放器收回态穿透与桌面歌词按钮镜像修复`。

## v1.5.5 迷你播放器封面律动、贴边展开与拖动修复
- 正式发布版本从 `1.5.4` 提升为 `1.5.5`；构建时需同步 `package.json`、`package-lock.json` 和前端 `APP_VERSION`，使已安装 `1.5.4` 的客户端满足 `latestVersion > APP_VERSION` 并通过 `latest.yml` 自动更新。
- 标准迷你播放器封面律动恢复挂起的 `AudioContext` 音频分析，优先使用低平滑 `beatAnalyser`，并加入短期能量基线与峰谷对比；隐藏主窗口播放时仍由迷你播放器独立采样，低能量音乐不再长期显示固定脉冲。
- 标准迷你播放器根据当前显示器工作区左右余量计算 `expandDirection`：靠右时向左展开，靠左时向右展开；收回态封面保持贴近窗口外侧，避免完整面板伸出屏幕。
- 歌曲封面支持点击展开与拖动移动：位移小于约 `5px` 保持点击语义，超过阈值通过 `mineradio-mini-player-move-by` 按增量移动当前窗口；主进程校验 sender、夹紧到工作区并持久化坐标，不接管全局鼠标/键盘或主播放器拖动。
- 全量 Node 回归 `368/368`；迷你播放器方向、封面拖动、脉冲恢复和 IPC sender 门禁、版本一致性、发布工作流标签与资产清单测试，以及关键 JavaScript 语法检查与 `git diff --check` 均通过。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：`Mineradio-1.5.5-Setup.exe` `101476694` 字节；`.blockmap` `105747` 字节；`latest.yml` `347` 字节；SHA256 清单 `270` 字节。
- SHA256：安装器 `4af2724118ae0688e02cc0eefb4412ff909c2cf49780c11b051d2cfd5ee4f298`；`.blockmap` `96d6fdbfb86b638bf5083bdde3ca65797ffe27f482b4f2b13e2860425dc7204e`；`latest.yml` `9a61d1b3aaec517742339eb5189db632d87e40f1a5076d8894d3965420440b4b`；SHA256 清单 `b7ee1ae8f992d8390881808cb4d3e4c574d8479db875f6082ed0437b34e68867`。
- `latest.yml` 的 Setup SHA512：`Z1aNBtqVKPlb9VsvzClDK2fX4ZGHyPMNuU7oBTaNpEEM8uiahDvfOreqmNmQGK7qFJkR11ovKeYsgMSUK4aIMw==`。
- 发布标题使用 `Mineradio v1.5.5 迷你播放器封面律动、贴边展开与拖动修复`。

## v1.5.4 迷你播放器与 Wallpaper Engine 生命周期修复重发
- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.5.4`，确保已安装 `1.5.3` 的客户端能够发现新版。
- 本次保持版本号 `1.5.4`，在现有 Wallpaper Engine 生命周期修复上进行同版本迷你播放器修复重发；已安装旧版 `1.5.4` 的客户端不会因版本比较自动发现本次产物，必须手动下载安装器覆盖安装。
- 标准迷你播放器封面律动恢复挂起的 `AudioContext` 音频分析，优先使用低平滑 `beatAnalyser`，并加入短期能量基线与峰谷对比；隐藏主窗口播放时仍由迷你播放器独立采样，低能量音乐不再长期显示固定脉冲。
- 标准迷你播放器根据当前显示器工作区左右余量计算 `expandDirection`：靠右时向左展开，靠左时向右展开；收回态封面保持贴近窗口外侧，避免完整面板伸出屏幕。
- 歌曲封面支持点击展开与拖动移动：位移小于约 `5px` 保持点击语义，超过阈值通过 `mineradio-mini-player-move-by` 按增量移动当前窗口；主进程校验 sender、夹紧到工作区并持久化坐标，不接管全局鼠标/键盘或主播放器拖动。
- 每次主窗口成功创建后集中调用 `wallpaperEngineBridge.attachWindow(mainWindow)`，旧窗口关闭后新窗口继续具备 Wallpaper Engine 的最小化、隐藏、恢复、移动、缩放、全屏和关闭 hook。
- 主窗口 renderer 崩溃、主 frame 导航、主 frame 不可恢复加载失败和窗口关闭都会停止当前原生 Scene，并清理 DWM helper、指针中继、静音重申定时器和捕获授权。
- `pagehide` 对离开前持有的 session 发定向最佳努力停止请求；刷新成功时等待旧 renderer 清理完成，避免误停新 session 或重复启动 Scene。
- 新增 renderer 崩溃、导航、刷新失败、窗口关闭、旧窗口所有权、并发清理和窗口重建 hook 生命周期测试。
- 全量 Node 回归 `366/366`；主进程、Wallpaper Engine bridge、runtime、前端脚本和 `server.js` 语法检查，以及 `git diff --check` 均通过。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：`Mineradio-1.5.4-Setup.exe` `101477224` 字节；`.blockmap` `105771` 字节；`latest.yml` `347` 字节；SHA256 清单 `270` 字节。
- SHA256：安装器 `af7fd330a1982fcb368a06720dac8e469c08ad5e2017bcb96a299736056b6793`；`.blockmap` `1bfaf29e6edb5abacff4092d413c18238daff117b4e5a7256243a4f5f716ecb72`；`latest.yml` `f44cf40f65b565ab1a45bee13e2bac86fbd34ab70204a85564397482e72db43d`；SHA256 清单 `8f87957f5ffca3a8c214d87743f1f6e7c971f25642a391d88634c93785f6ba64`。
- `latest.yml` 的 Setup SHA512：`8o7IoNPMahL9CrjWkeECfMA6WO9B2gGnyhsmGhvG/OmaymWEBmgVSBZbMMtoHO1B/ZMu/a4DmDMEPa4qST4Ocg==`。
- 发布标题使用 `Mineradio v1.5.4 迷你播放器与 Wallpaper Engine 生命周期修复重发`。

## v1.5.3 桌面歌词拖动原生竞态修复
- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.5.3`，确保已安装 `1.5.2` 的客户端能够发现新版。
- 在实际运行的 `D:\Mineradio\Mineradio.exe` v1.5.2 上启用桌面歌词并采集鼠标、主窗口和歌词窗口原生坐标；确认主窗口拖动期间相对鼠标存在最高约 `410px` 的单帧突变。
- 主窗口通过 `WM_ENTERSIZEMOVE / WM_EXITSIZEMOVE` 提前标记 Windows 原生移动循环；移动期间桌面歌词强制 `setIgnoreMouseEvents(true, { forward:false })`，并拒绝 renderer 重新申请 pointer capture。
- Electron `will-move` 与 `move` 继续作为兜底；`moved` 不再执行任何主窗口边界 `setBounds()`，显示器参数变化和显示器插拔仍执行既有全量纠偏。
- 桌面歌词视觉、位置持久化、中键锁定、歌词自身拖动、播放控制、主界面布局、本地曲库和 `%APPDATA%\Mineradio-oirge` 用户数据保持不变。
- Windows x64 NSIS 继续只发布安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 全量 Node 回归 `353/353`，`server.js`、主进程、两份 preload、前端脚本语法和 `git diff --check` 通过；打包后的 `app.asar` 已确认包含 `1.5.3`、原生移动消息门禁、拖动期间 `forward:false` 与 `moved` 无边界重设。
- 发布资产：`Mineradio-1.5.3-Setup.exe` `101474711` 字节；`.blockmap` `105907` 字节；`latest.yml` `347` 字节；SHA256 清单 `270` 字节。
- SHA256：安装器 `a8b9e9591dc2afb2296b391078a86635fa618524c52979183e7bd0659aedbcfe`；`.blockmap` `3b1699a90d2de78098e311caeab7f538c8d8aaa7504c21e91dbced96593fb0e7`；`latest.yml` `815f2f46cffc8518a51fa35b2841bcff4ef418ea08264ca8a9ff3260f2fc2aca`；SHA256 清单 `725962f0d913d357bf8c8606d98ba7badf12ba5a9f5acffaa78e9d04f1804e5b`。
- `latest.yml` 的 Setup SHA512：`XVMTLQ6t4UAPu2RXccyHG0EGMFfoGLsIh8+3nshJZ1ebIjfjjmMY6/ordgG7ZChJN3dZbzHvuiUOHr2uRNAexQ==`。
- Release 标题使用 `Mineradio v1.5.3 桌面歌词拖动原生竞态修复`。

## v1.5.2 本地文件授权与窗口拖动修复
- 更新 package.json、package-lock.json 和前端 APP_VERSION 为 1.5.2，确保已安装 1.5.1 的客户端能够发现新版。
- 主窗口导航与 IPC 信任边界加固：统一可信主 frame 校验，外部页面、非可信 frame 与非法 sender 全部拒绝；本地曲库授权由主进程维护并保留重启恢复能力。
- 修复开启桌面歌词后拖动主窗口松手瞬间被工作区边界拉回跳位：拖动结束宽容纠偏，只有窗口几乎完全不可见才夹回，显示器参数变化与插拔仍全量纠偏。
- 升级继续使用 %APPDATA%\Mineradio-oirge 与既有曲库、播放会话、特别喜欢、自建歌单和 DIY 设置，不执行破坏性清空或强制重新导入。
- 全量 Node 回归 345/345、关键 JavaScript 语法检查与 git diff --check 通过。
- Windows x64 NSIS 发布继续只包含安装器、.blockmap、latest.yml 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：Mineradio-1.5.2-Setup.exe 101475712 字节；.blockmap 105928 字节；latest.yml 347 字节；SHA256 清单 273 字节。
- SHA256：安装器 907f3f45f2a26cf2344666e8df14d68d1d712e8f8d11f5b1d07c2d121756fe7a；.blockmap ccb059c3bb744e4c9964f2592922b8f1ecd12fe695fe8576fa7e5a35170fb226；latest.yml 7129e5cce239c5a7902052f1156676ecc81ce41c4f5775984cb3eab101c8f9e9；SHA256 清单 ba47def9ac8bc21f5a34615db69abca921e24ed026d86135a690bddd6121ade0。
- latest.yml 的 Setup SHA512：QYv376lguIqpVOnVx4zjku0uJ7WLSpdN4UYoh6b5r2JmWJ3YI50NPn48u0HwxOqoWkUc+w0CMnDxQBZQJ9Ih1w==。
- Release 标题使用 Mineradio v1.5.2 本地文件授权与窗口拖动修复。

## v1.5.1 软件内更新自动选择最快线路
- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.5.1`，确保已安装 `1.5.0` 的客户端能够发现新版。
- 完整安装包和快速补丁在正式下载前共用后端并行测速：每条候选线路最多读取 `128 KiB`，统一等待窗口为 `4 秒`，按包含连接耗时的实测吞吐量降序选择。
- 测速窗口结束前已收到的部分字节仍作为有效样本；完全失败的线路保持原顺序放在队尾，正式下载失败后继续使用既有自动换线流程。
- 镜像测速继续执行 SHA-256/SHA-512 摘要门禁，不能绕过安装包校验；正式下载仍执行大小上限、流式摘要校验和正文空闲超时。
- 前端不新增线路选择控件；测速阶段显示“正在测速更新线路 · 自动测速”，选线后沿用当前线路、速度、进度和剩余时间反馈。
- 新增 `tests/update-fastest-route.test.js`，覆盖最快排序、失败兜底、全失败原序、范围流量上限、部分样本超时、镜像摘要门禁以及完整包/补丁双入口。
- 全量 Node 回归 `341/341`、关键 JavaScript 语法检查与 `git diff --check` 通过。
- Windows x64 NSIS 发布继续只包含安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：`Mineradio-1.5.1-Setup.exe` `101472841` 字节；`.blockmap` `105974` 字节；`latest.yml` `347` 字节；SHA256 清单 `273` 字节。
- SHA256：安装器 `b6d3cd88b20ac5e0d6da86d77ca7a86793b0b2003cc9c8a9daaa33a9196b3803`；`.blockmap` `5d8fc5e2f0685f09707eb8b661eb95f6aafbec88cf202f514eb7d80539e5a660`；`latest.yml` `7449c07b148a5b69e3dd8b4ebffab7df68650b8f6c4ef2cf40fd4f281970a0f1`；SHA256 清单 `444f1da527f96d38389be620322f56823f4ed4a90621563897b28c54be36a4ef`。
- `latest.yml` 的 Setup SHA512：`NvScakaOo1zWvZccwnqPFKoW9JadqUxxrpfbKo+1NE+CWYKVDoKXC2FYapof8BpmWGrfJZugINo5ofQAr1MGGQ==`。
- 打包后的 `app.asar.unpacked/server.js` 与源码 SHA256 一致，并包含 `UPDATE_ROUTE_PROBE_BYTES`、`rankUpdateDownloadCandidates()` 及完整包/补丁双入口；`app.asar` 内包版本和前端版本均为 `1.5.1`。
- Release 标题使用 `Mineradio v1.5.1 更新自动选择最快线路`。

## v1.5.0 桌面歌词拖动与迷你封面动效修复
- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.5.0`。
- 主窗口进入用户拖动时，桌面歌词窗口强制保持鼠标穿透；`moved` 后延迟 `80ms` 恢复原锁定/热区状态，避免歌词置顶窗口抢走本次鼠标释放并造成窗口跳位。
- 桌面歌词 renderer 在检测到外部左键拖动时主动撤销 hover 捕获，歌词自身拖动仍保留完整指针捕获；“下一首”按钮同步修复为正确的右向三角形和竖线图标。
- 标准迷你播放器降低低频脉冲同步阈值，并用非线性映射增强低能量段；封面态和完整态采用不同缩放幅度，保持节拍明显且不过度跳动。
- 封面光晕改为不会被 `overflow:hidden` 裁掉的外层双层光晕与内沿描边；关闭光晕后只保留基础内边框，强度设为 `0` 时律动严格归零。
- 极简迷你播放器仍不创建封面结构；标准/极简样式、自动收回、圆角和既有用户设置继续兼容。
- 升级继续使用 `%APPDATA%\Mineradio-oirge` 与既有曲库、播放会话、特别喜欢、自建歌单和 DIY 设置，不执行破坏性清空或强制重新导入。
- 全量 Node 回归 `334/334`、关键 JavaScript 语法检查与 `git diff --check` 通过。
- Windows x64 NSIS 发布只包含安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：`Mineradio-1.5.0-Setup.exe` `101473799` 字节；`.blockmap` `105756` 字节；`latest.yml` `347` 字节；SHA256 清单 `273` 字节。
- SHA256：安装器 `5992c04e662232cd71bfea4dc17dfe6f472b5534e9224019584684a828136514`；`.blockmap` `f9109d799eeb7e27d30cd589609d20ced394891df6dec3fcce10ad9fb3248550`；`latest.yml` `10b9c50075fc07eac8495fd1fb7f0295d42d41959637a565dbf09f6d27fe3187`；SHA256 清单 `20f1e2e843d292c96b4116205f4fca834fdb1b2e4864fc26d37230cf0fb7e4b3`。
- `latest.yml` 的 Setup SHA512：`kEr+xTSvx/BEFbP+scKbU8Z9cccnONpEgrlM9KTF68x8tYp7hqI4hkaj1dkSGZNQ0RGnRZc1VseVJcsGHG126Q==`。
- Release 标题使用 `Mineradio v1.5.0`。

## v1.4.11 更新圆环与窗口拖动修复
- 同版本修复重发：检测更新圆环不再使用 GSAP/CSS 几何 `transform`，改用 `stroke-dashoffset` 做描边动画；下载进度环改用 SVG 坐标中的固定旋转，彻底避开 Electron SVG 轴心偏移。
- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.4.11`。
- 标题栏检测更新圆环使用描边偏移动画，下载进度环使用 SVG 坐标中的固定起点，修复桌面壳 `18px` 图标下圆环偏心、转到按钮外侧的问题。
- 主窗口连续 `move` 事件不再执行显示器边界 `setBounds()`；用户松开鼠标后的 `moved` 事件才单次纠偏，修复拖动过程中窗口突然跳位。
- 保留显示器参数变化和全屏状态门禁；副屏或较小工作区中尺寸过大时自动缩放，窗口位置越界时按当前坐标夹回可见区域而不强制居中。
- 升级继续使用 `%APPDATA%\\Mineradio-oirge` 与既有曲库、播放会话、特别喜欢、自建歌单和 DIY 设置，不执行破坏性清空或强制重新导入。
- 全量 Node 回归 `331/331`、关键 JavaScript 语法检查与 `git diff --check` 通过。
- Windows x64 NSIS 发布只包含安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：`Mineradio-1.4.11-Setup.exe` `101474035` 字节；`.blockmap` `105866` 字节；`latest.yml` `350` 字节；SHA256 清单 `271` 字节。
- SHA256：安装器 `5bd7d90d31d530f04465390e007ccc75faccd6b07058aecc3bf6be04d4a19e82`；`.blockmap` `e2993b41ee75bea87a1384285aa1c7939027eef0e3e24947e141bf905668086b`；`latest.yml` `7cfe66cf2ee88e5862c9346ec68a6e5ab5f98be9fa4b82237198d885a1213f0a`；SHA256 清单 `aaf8b7d85be0ece8d9060708d581074137259abb58e3e7e4e27f977754a6fac5`。
- `latest.yml` 的 Setup SHA512：`kZH9qZviP1plVzwLS8S+hZ+0oM6aD1touiHN2D3ihcT5vC739ghXAnQU5bFt2iN+RFFdWwPFrPBnY45tH7vmzw==`。
- Release 标题使用 `Mineradio v1.4.11 更新圆环与窗口拖动修复`。

## v1.4.10 界面布局与 3D 歌单详情修复
- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.4.10`。
- DIY 控制台新增独立“迷你”页，集中迷你播放器总开关、样式、封面律动、光晕、悬停展开、圆角和 `× 自动收回` 设置。
- 修复顶栏“检测更新”按钮上偏、DIY 底部按钮重叠，以及全屏状态下 Home、DIY、退出全屏按钮中心线错位。
- 修复 3D 歌单详情把错误布局对象传入绘制流程导致坐标与缩放为 `NaN`、详情界面异常拉伸的问题。
- 普通详情态立即隐藏舞台歌词，避免动态镜头下巨型歌词遮挡详情；关闭详情后恢复原有歌词状态。
- 升级继续使用 `%APPDATA%\\Mineradio-oirge` 与既有曲库、播放会话、特别喜欢、自建歌单和 DIY 设置，不执行破坏性清空或强制重新导入。
- 全量 Node 回归 `328/328`、关键 JavaScript 语法检查与 `git diff --check` 通过。
- Windows x64 NSIS 发布只包含安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：`Mineradio-1.4.10-Setup.exe` `101472152` 字节；`.blockmap` `105866` 字节；`latest.yml` `350` 字节；SHA256 清单 `272` 字节。
- SHA256：安装器 `62dac19065ee44762546bd12a33b28bd3acbfbe294bae7a30dcba2a890a60ff3`；`.blockmap` `6f82c9f1ad3abc03efc2d9c10381f67f43cdd083538bb5e03e15336078d683f6`；`latest.yml` `b96254d510f98da6f8bf210ecc585f939026c88bd400b5ce3ab3ae0d2f3e30a5`；SHA256 清单 `71d161bb80d5bcc0e1821fc44c5c5eecc6cdedee6633430bbce3f30e250e0562`。
- `latest.yml` 的 Setup SHA512：`larz2ROa3ZeCkzzVDJvHzfLZUo/xY1UlKsMe63m8KxrlAzIVSTLrOXsSUCeJ7MBSyvUAFo8u1Dy1TAzND/HvGQ==`。
- Release 标题使用 `Mineradio v1.4.10 界面布局与 3D 歌单详情修复`。

## v1.4.9 迷你播放器与更新检测
- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.4.9`。
- 标准迷你播放器本体不再放置一次性 `×`；四角“返回主界面”按钮恢复到右上角原位，桌面歌词和播放控制保持不变。
- DIY“迷你播放器样式”区域新增永久可见的 `× 自动收回` 双向开关；开启后悬停或键盘聚焦展开并在离开后收回，关闭后保持完整面板。
- 歌单删除改为播放器内暗色玻璃确认弹层，明确显示目标歌单、歌曲数量和本地文件保留提示，并支持遮罩与 `Esc` 关闭。
- 顶栏更新入口常驻显示，更新面板新增独立“检测更新”按钮；检测请求复用单一在途 Promise，并提供检测中、最新版、新版本和网络失败状态。
- 当前已是最新版或检测失败时禁用无效下载入口；发现新版本后继续使用现有轻量补丁、完整安装包、校验和安装流程。
- 升级继续使用 `%APPDATA%\\Mineradio-oirge` 与既有曲库、播放会话、特别喜欢、自建歌单和 DIY 设置，不执行破坏性清空或强制重新导入。
- 新增手动更新检测回归，扩展迷你播放器和歌单删除测试；全量 Node 回归 `325/325`，关键 JavaScript 语法检查与 `git diff --check` 通过。
- Windows x64 NSIS 发布只包含安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：`Mineradio-1.4.9-Setup.exe` `101471651` 字节；`.blockmap` `105745` 字节；`latest.yml` `347` 字节；SHA256 清单 `270` 字节。
- SHA256：安装器 `72da914f9561be28b27e0abe5b2e76fccc65e1471a07ba1c452b72abb304378b`；`.blockmap` `f722090d6b7e4f87ba8be38969f49b0bf4f5042c70202681e5b519f01e3f1617`；`latest.yml` `d21ed265e377ae8db48787f32be35d09bb2bac01d425258712f0db92ad0b9a92`；SHA256 清单 `9cf2ffa3b168326e0424e7b47fdca50b28b3e26c791bd2662cbbd610f2d3caae`。
- `latest.yml` 的 Setup SHA512：`WLMWFQgiy7/C0I4vlaZJH6eOUT88l2lpgAL3sODGlOqDECiKg28qBL8q4VgcC4Sg3cPTa1VBDbEa5tCk4k2dkw==`。
- Release 标题使用 `Mineradio v1.4.9 迷你播放器与更新检测`。

## v1.4.8 歌单定向收藏与全屏过渡
- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.4.8`。
- 当前播放队列、主曲库、歌手详情和自建歌单详情统一支持选择收藏到任意自建歌单；同一首歌曲可加入多个歌单，并明确显示目标歌单与已收藏状态。
- 新建歌单时可直接把本次歌曲收藏进去；选择播放来源或收藏目标后，左侧歌单面板恢复自动隐藏，不再保持永久展开。
- 歌单选择弹层使用独立深色玻璃背景与高对比文字，避免粒子背景穿透造成标题、数量和操作项看不清。
- 全屏进入与退出增加暗场、轻缩放、状态/resize 稳定后回亮的过渡；系统启用“减少动态效果”时自动缩短动画。
- 保留透明无边框窗口全屏边界保护、全屏退出入口、DIY 布局和 `%APPDATA%\\Mineradio-oirge` 用户数据，不清空音乐文件夹、歌单、播放会话或已有设置。
- 新增全屏过渡回归并扩展歌单收藏测试；全量 Node 回归 `323/323`，关键 JavaScript 语法检查与 `git diff --check` 通过。
- Windows x64 NSIS 发布只包含安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：`Mineradio-1.4.8-Setup.exe` `101470154` 字节；`.blockmap` `105922` 字节；`latest.yml` `347` 字节；SHA256 清单 `270` 字节。
- SHA256：安装器 `3c9166b116e1e37b81163fda6a902d98d25f6125b7be33c37c75666613cafb44`；`.blockmap` `7eecde29cacd54b9360ef5196e082b780e40bedf2901a8801bc6828b04b1d5ff`；`latest.yml` `ad884333d2e9656413835b15d8610cae35bd80ed2ee925359936ea7cdb943416`。
- `latest.yml` 的 Setup SHA512：`EkF7Uh166g2QwhxQ8TY/rUu33sAfxB9BE8pc7VvDvSeOBAGq1zLjJaxRJr8zwPWjpXem3SZp4RknXIcuvQk+3w==`。
- Release 标题使用 `Mineradio v1.4.8 歌单收藏与全屏过渡`。

## v1.4.7 多歌单与播放来源选择器
- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.4.7`。
- 新增多个独立本地歌单的完整 CRUD；收藏弹窗、左侧歌单页和 3D 歌单架统一读取同一份轻量歌曲引用。
- 未解析歌曲引用继续保留，用户重新导入原音乐目录后可按本地键或规范化路径自动恢复；编辑歌单不改当前播放队列。
- 主播放栏来源按钮改为暗色玻璃歌单选择器，支持全部音乐、特别喜欢和任意自建歌单，提供当前态、歌曲数量、待重新定位数量和管理入口。
- 来源切换优先保留当前歌曲及进度；当前歌曲不存在时从第一首开始，空歌单和已删除歌单保持当前队列并给出提示。
- 标准迷你播放器 `×` 现在关闭并持久化“封面悬停展开”，使完整控制栏保持展开；不会关闭迷你窗口、迷你播放器总开关或桌面歌词入口。
- 升级继续使用 `%APPDATA%\\Mineradio-oirge` 与既有曲库、播放会话、特别喜欢和设置存储，不执行破坏性清空或强制重新导入。
- 浏览器真实交互验证三类来源切换、队列和 Local Storage 持久化均正确且无运行错误；全量 Node 回归 `317/317`，关键 JavaScript 语法检查和 `git diff --check` 通过。
- Windows x64 NSIS 发布只包含安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：`Mineradio-1.4.7-Setup.exe` `101469963` 字节；`.blockmap` `105780` 字节；`latest.yml` `347` 字节；SHA256 清单 `270` 字节。
- SHA256：安装器 `c057a4c6700aa9c4641b1aa4c35577dc0d4d901846113933a316edfbcae858b8`；`.blockmap` `1559259940d9ac14802e690b3cbaf45be3457b019105a3caea3e9afa97c997ec`；`latest.yml` `60b1926a65e9cc0c03313f83ee2b5a916d6efdcdcbb2551c57e88e5bf2d3a538`。
- `latest.yml` 的 Setup SHA512：`UrWQ75sRJcOHuN4k1uoE+c1EL4dEiL+RHX5fZ15NLpoRRaAPUOkBr8J3OTNdwK8TWBpGxQPqF+rGF0glBdYVuw==`。
- Release 标题使用 `Mineradio v1.4.7 多歌单与播放来源选择器`。

## v1.4.6 全屏、更新安装与迷你播放器修复重发
- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.4.6`。
- 修复 Windows 透明无边框主窗口调用 `setFullScreen(true)` 后，`move` 事件把完整显示器边界误判为超出工作区并缩回普通窗口的问题。
- 普通窗口边界校正同时识别 Electron 原生全屏、应用窗口全屏和 HTML 全屏状态；普通超大窗口仍会按当前显示器工作区恢复。
- 退出全屏和主进程 `Esc` 处理不再只依赖 `BrowserWindow.isFullScreen()`；HTML 全屏时保留 Chromium 的默认退出流程，避免 DOM 全屏状态残留。
- 应用内更新安装器通过独立子进程启动，确认启动成功后主动退出 Electron 后台进程；NSIS 保留注册表恢复且带安全标记的原安装目录，并只关闭当前 `$INSTDIR`、当前 Session 内的 `Mineradio.exe`。
- 标准迷你播放器完整控制栏右上角增加收起按钮，只执行控制栏折叠；永久完整模式隐藏该按钮，极简模式不增加按钮。
- 新增 `tests/update-installer-process-close.test.js` 并扩展 `tests/mini-player-visual.test.js`；全量 Node 回归 `312/312`，关键 JavaScript 语法检查与 `git diff --check` 通过。
- Windows 实机验证：主窗口从 `1376x774` 进入 `1920x1080`，覆盖任务栏区域，退出后恢复 `1376x774`。
- 标准迷你播放器在 `360×84` 实际 Electron 窗口中验证：收起、返回主界面和桌面歌词按钮互不重叠，点击收起后立即回到封面态，永久完整模式下收起按钮隐藏。
- Windows x64 NSIS 发布只包含安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：`Mineradio-1.4.6-Setup.exe` `101465672` 字节；`.blockmap` `105830` 字节；`latest.yml` `347` 字节；SHA256 清单记录这三个自动更新资产，不上传 Portable ZIP。
- SHA256：安装器 `1e194e75c82d2b9f85e6fdbff958d0b9af3db8922cc3b5f4f4051d872dca35fb`；`.blockmap` `a56be86fdc67d0da35c192c4b97cfabe918604645d1dd839c0187825926b1a4f`；`latest.yml` `ac2290ce7d367007cc528749c40a2ce412b0e3421664365963176e1da3f42665`。
- `latest.yml` 的 Setup SHA512：`Ks9xoTn1XXpJoCd6EJjq8kZF3gvTJpHtMfB8/Y6O0CNV3DaRNGcxwCN7RBcPeprucyyF8Ll3FbQqyTlDrs3Lbg==`。
- 本次为同版本修复重发；版本比较不会把新版 `1.4.6` 推送给已安装旧版 `1.4.6` 的用户，Release 正文必须提示手动下载安装覆盖。
- Release 标题使用 `Mineradio v1.4.6 全屏与更新安装修复版`。

## v1.4.5 综合修复重发
- 版本保持 `1.4.5`，以修复后的提交重新指向 `v1.4.5` tag，并重新生成和上传全部 Windows 自动更新资产。
- 迷你播放器提供独立启用开关；标准模式默认显示圆角封面，鼠标悬停或键盘聚焦时展开完整控制栏，也可关闭悬停展开并保持完整面板；关闭迷你播放器后同步释放窗口、状态和封面资源。
- 全屏模式的 DIY 与“退出全屏”固定在 Home 房子按钮左侧，退出入口常驻，修复与导入歌曲及账号区域重叠。
- 新增多个独立本地歌单的持久化、恢复、播放来源切换和跨 profile 合并；保留特别喜欢与普通曲库来源。
- 主窗口按当前显示器工作区动态设置最小尺寸并校正边界，修复副屏或小尺寸屏幕显示不全。
- 二创正式版固定使用 `%APPDATA%\\Mineradio-oirge` 与稳定高位端口，和原版的进程锁、端口、托盘、Chromium profile 分离；关闭行为不再互相覆盖。
- 首次启动从旧 `%APPDATA%\\Mineradio` 及全部 `Mineradio-path-*` 自动合并音乐文件夹、播放会话、红心和独立歌单；旧 profile 更新或出现新迁移源时标记自动失效并再次合并。
- 旧 Chromium Local Storage 先复制到临时 session 再读取，避免锁住仍在运行的原版；迁移隐藏窗口不会再误触发主程序退出。
- 保留 WAV 本地播放支持并增加媒体预加载与错误诊断。
- 发布前全量 Node 回归 `301/301`、关键 JavaScript 语法检查与 `git diff --check` 通过；Windows x64 NSIS 使用 Electron `43.4.0` 构建成功。
- 发布资产：`Mineradio-1.4.5-Setup.exe` `101469628` 字节；`.blockmap` `105712` 字节；`latest.yml` `347` 字节；SHA256 清单仅记录这三个自动更新资产，不上传 Portable ZIP。
- SHA256：安装器 `C8E006AC8AC3E58B04D6BE3E80040C1B3337D06AA64A66D8D0A08FD8D66E5C21`；`.blockmap` `4DD97E299CC5429619EEA9B5F017C9922F69680EB01264A6A8F3AA0DCF834C7F`；`latest.yml` `4915FA9ABE8797A14569D81F05F5A69244EE3609F466545D130B9DD77D6EF2BD`。
- `latest.yml` 的 Setup SHA512：`fHgoan4fKjXHFljK46di9B6VR/bRrrKVjQDl18ERBlZlKtxK/M0ySVsPIbxc9ZAOGPyPotmPYhxZzqC1T94aSA==`。

## v1.4.4 迷你播放器封面动效
- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.4.4`。
- 标准迷你播放器默认显示当前歌曲封面圆角矩形图标；悬停或键盘聚焦时展开完整迷你播放器，离开后平滑收起。
- 新增封面出现/消失、展开/收起、律动缩放和光晕过渡动画；无歌曲时显示 Mineradio 占位图标。
- 视觉控制台新增封面律动、律动强度、封面光晕、悬停展开和封面圆角 DIY 设置；极简模式保持无封面。
- 律动通过低频音频采样和增量 IPC 同步，避免每帧跨进程通信。
- 新增迷你播放器视觉回归测试；定向 Node 测试 `14/14` 通过。
- Windows x64 NSIS 发布包含安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- Windows x64 NSIS 构建使用 Electron `43.4.0` 完成；安装器 `101462613` 字节，`.blockmap` `105900` 字节，`latest.yml` `347` 字节。
- SHA256：安装器 `B7DAEBDEC91667617894C5C9BCD5ED834C7C02E2BC31E8478650C4E1E79AD6D7`；`.blockmap` `7DC8E18718DFDA558B3B41B0351B90B4F9E009850A81D99EEBF08C7B95671821`；`latest.yml` `7E9E33F597BB49AF7A07D3FF119594A02C1FEE4FF49320549AEF1C02AAE9F8D8`。
- `latest.yml` 的 Setup SHA512：`iXpovEiBl76ltXNZ79QEEBkWszXWyQaGXH6X4yRLlrxGWUZxb9Zp48VVrfVAaIwMzU1DtOzNMi9beQAS6/2Rcw==`。

## v1.4.3 Wallpaper Engine 壁纸背景
- 新增独立 Wallpaper Engine 启用开关，默认关闭；选择项目不会自动接管背景，停用后保留上次选择，可随时恢复。

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.4.3`。
- 基于 `v1.4.2` 接入 Wallpaper Engine 壁纸背景：本机库识别、手动导入、Video/图片直播、Scene 原生引擎运行。
- 视觉控制台新增识别、导入、收藏、隐藏和恢复原背景入口；Scene 自动静音壁纸音频。
- 新增 `desktop/wallpaper-engine-library.js`、`desktop/wallpaper-engine-runtime.js`、`desktop/wallpaper-engine-bridge.js` 与前端 `public/wallpaper-engine.js` / `public/wallpaper-engine.css`。
- 新增 `tests/wallpaper-engine-library.test.js`；主进程/预加载/服务端/渲染器语法检查和 `git diff --check` 通过。
- 修复部分下载器写入 FLAC 的 `kuwo` / `酷我` 等来源占位标签覆盖文件名歌曲信息；元数据缓存 schema 升为 `3`，旧错误缓存会自动重新解析。
- 本地曲库确认支持 D 盘三级及更深目录递归扫描；新增三级目录 FLAC 回归和来源占位标签回归，定向 Node 回归 `25/25` 通过。
- Windows x64 NSIS 发布只包含安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- Windows x64 NSIS 构建使用 Electron `43.4.0` 完成；本次重打安装器 `101541957` 字节，blockmap `105957` 字节，`latest.yml` `347` 字节。
- SHA256：安装器 `6DE4175B768EC0D79337C309D7814F2784B462982952D7A51F10DF199B12B830`；blockmap `82FCB857DB678D2060BBB80E3442FECF8B439B0158C02D40A2C1109C08875CD3`；`latest.yml` `80165724A4A5CAB7B058C564F56339F7F2B6B5E6F6B016B8866D796E4B30ED65`；SHA256 清单 `EB572A2771FAB4B4FB07A6119EB896BFDE4810EC3EA4B4787B4CCE169CAE2EFF`。
- `latest.yml` 的 Setup SHA512：`zUP28omYhcuktRnf1D2sn1gVvJVCJ27VrxoHQ6vN5fWiaKoQPou/WPoVPOmg7wbHATqyXJ+DBsCj29/pHwKdjw==`。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.4.3`；本地已重建并验证包含 FLAC 来源占位标签修复，发布资产使用本次验证过的安装包。

## v1.4.2 M4A 播放与元数据修复

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.4.2`。
- 桌面曲库、文件夹导入、本地文件代理和文件选择器统一支持 `.m4a` / `audio/mp4`。
- 新增 M4A MP4 atom 解析：后置 `moov`、`udta/meta/ilst`、标准 8 字节 `data` 值头、UTF-8/UTF-16 标签、`trkn`、JPEG/PNG `covr`。
- 修复旧实现把标准 `data` atom 当作 12 字节值头的问题；该错误会让真实 M4A 的所有标签和封面同时错位。
- 后台轻量读取不进入超出范围的 `moov`，当前播放前台路径会执行完整重试；不读取 `mdat` 音频内容。
- M4A 标签缓存 schema 从 `1` 升为 `2`，旧测试版错误元数据会自动重新解析，时长、文件大小和独立封面缩略图仍可复用。
- 新增 `tests/local-m4a-support.test.js` 与 M4A 缓存回归；合并 WAV/OGG、本地曲库和特别喜欢功能后全量 Node 回归 `266/266`，关键 JavaScript 语法检查和 `git diff --check` 通过。
- 说明：M4A 容器标签解析成功不代表其中每一种音频编码都能由 Electron/Chromium 解码；AAC/MPEG-4 与 ALAC 等编码需要按实际运行环境验证。
- Windows x64 NSIS 构建使用 Electron `43.4.0` 完成；安装器 `101394836` 字节，blockmap `105865` 字节，`latest.yml` `347` 字节。
- SHA256：安装器 `0DB344D41221BEDA912E29DE4BD20EC4B6FB6E5E7E167C5A344BEF674FFF6651`；blockmap `041AA61E579AD981DE6D5F2DFDA7EC4FAB9F71AD22D6C0D050965F6F0DEB3D11`；`latest.yml` `491786B9F04E6B8E53D3D901D51FBC77A3DB28FD9B40C2CE86D23698047E326F`；SHA256 清单 `3E3E1A6DD13AA3E291C2E76790C1597BE0B22208991995C9225FD0DBE97F6C43`。
- `latest.yml` 的 Setup SHA512：`IPTyVH4I6OeHhKHh5GOHgGPe+XBqlQ4VyyA6mOhVOvjlWj1KTyG2eLSFEbWvvhY5089ng48D9DySt1/jwXKRNQ==`。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.4.2`，正式 Latest；四个远端资产已重新下载，大小与 SHA256 均和本地产物一致。`.github/workflows/release.yml` 已改为仅手动触发，避免发布事件自动重建并覆盖已验证资产。

## v1.3.13 本地曲库空状态与播放来源恢复稳定性

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.3.13`。
- 本地扫描结果为空时清理旧曲库快照、索引、播放队列、当前歌曲、歌词、封面和播放会话，避免重启后恢复已经不存在的歌曲。
- 曲库初始化完成前不清理特别喜欢引用；初始化完成后自动移除失效引用，避免启动阶段误删用户歌单。
- 普通 / 喜欢播放来源严格校验队列顺序，来源切换时保留当前播放进度，避免两个来源歌曲混排。
- 全量 Node 回归 `262/262`；`public/app.js`、`server.js`、`desktop/main.js`、`desktop/preload.js` 语法检查和 `git diff --check` 通过。
- Windows x64 NSIS 发布只包含安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。

## v1.3.12 播放来源持久化与喜欢队列稳定性

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.3.12`。
- 普通 / 喜欢播放来源写入独立持久化键，重启软件和恢复本地曲库后继续使用上次选择。
- 恢复曲库时按当前来源重建播放队列；特别喜欢为空时自动安全回退普通歌单。
- 移除当前喜欢歌曲后同步重建队列，并在播放中自动衔接下一首；打开队列时校验来源一致性。
- 全量 Node 回归 `259/259`；`public/app.js`、`server.js`、`desktop/main.js`、`desktop/preload.js` 语法检查和 `git diff --check` 通过。
- Windows x64 NSIS 发布只包含安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。

## v1.3.11 主播放栏歌单切换按钮

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.3.11`。
- 主播放控制栏在当前队列按钮后新增“普通 / 喜欢”双态按钮，可直接在全部本地音乐和“特别喜欢”之间切换播放来源。
- 切换后立即按目标歌单重建队列并从第一首开始播放；“特别喜欢”为空时保留当前队列并提示，不产生空队列或错误状态。
- 歌单面板浏览状态与实际播放来源使用独立状态，打开“特别喜欢”页面不会误显示为正在播放该歌单。
- 喜欢状态使用克制的粉色文字、图标和光晕，并提高状态规则优先级，避免通用玻璃悬停覆盖双态反馈。
- 全量 Node 回归 `257/257`；`public/app.js`、`server.js`、`desktop/main.js`、`desktop/preload.js` 语法检查和 `git diff --check` 通过。
- Windows x64 NSIS 发布继续只生成安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：`Mineradio-1.3.11-Setup.exe` `103345079` 字节；`Mineradio-1.3.11-Setup.exe.blockmap` `110091` 字节；`latest.yml` `350` 字节；`Mineradio-1.3.11-SHA256SUMS.txt` `272` 字节。
- SHA256：安装器 `31115F258B651281FC5D7057B3C7B8F865F748FA15B30D7B0DC35DB4E876B6D4`；blockmap `1BBDFC3EE593814BC050A40A46A141DFC8E8A7D0CAF32A6B7022927421409EB2`；`latest.yml` `0E3C55ABBB2AA9A7B0B31B338A2F6035E1A3CEB8B06E1BDF1BA8EBE76488F375`；SHA256 清单 `812AB2BC782AC0F0273DB06FA199FF13F0E79B903D14396B944FB1EA53569222`。
- `latest.yml` 的 Setup SHA512：`BqjdfI8LxlaJ47uU0euyibyqveMjN5Xlf7LF0cQcZ4EIo58Akukg4nVn8KXA0FiPv8ZTWapPXO2CITBSmWhxfw==`。

## v1.3.10 搜索排序与特别喜欢歌单

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.3.10`。
- 本地搜索范围收紧为歌名、歌手和音频文件名，并按歌名、歌手、文件名的优先级稳定排序，专辑名不再参与匹配。
- 新增持久化的“特别喜欢”本地歌单，搜索结果、播放队列、本地曲库和主播放控制栏均可添加或移除；保存轻量引用并按本地路径回退恢复。
- 选择“特别喜欢”后，点击歌曲或“播放全部”会将播放队列替换为该歌单歌曲，上一首和下一首只在其中导航。
- 本地模式恢复歌单标签、歌单面板和红心按钮，修复特别喜欢播放按钮的事件委托；重新导入曲库时安全返回全部音乐视图。
- 全量 Node 回归 `256/256`；`public/app.js`、`server.js`、`desktop/main.js`、`desktop/preload.js` 语法检查和 `git diff --check` 通过。
- Windows x64 NSIS 发布继续只生成安装器、`.blockmap`、`latest.yml` 和 SHA256 清单，不生成或上传 Portable ZIP。
- 发布资产：`Mineradio-1.3.10-Setup.exe` `103345037` 字节；`Mineradio-1.3.10-Setup.exe.blockmap` `110396` 字节；`latest.yml` `350` 字节；`Mineradio-1.3.10-SHA256SUMS.txt` `272` 字节。
- SHA256：安装器 `F767367E9687054F4F144A969F000A4A1CEFAB5CFF68640879A7EEA6DCE69AEA`；blockmap `D90D0AC1442E791B0A890C776A7E46B65F12D723CA774347B871A1BDFE83CE60`；`latest.yml` `F4D9BAA8B16FAA167A4774D098B226046B3181B82EEC5E503BB783140E4E31AA`；SHA256 清单 `DE344DE18C78B4EC80E8C89031D705B017BA5E558273DF69FD1886F4BC5D5787`。
- `latest.yml` 的 Setup SHA512：`yMLzhZLwIUM38dikrKNmWCqe3wnp7qAS98ONnwt2nrQaM+CiqvUEe2GQQ1aYyIIzCAQbYPrb0eDexuECBnQ/Hg==`。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.3.10` 已标记 Latest；`main` 提交 `8be60c5b3834b51bfc747690430358bcf43c6bc9`，annotated tag 对象 `ca6164b3bf90bd8bc7c423aac3354ddd46890613`；Verify run `31366148876` 成功，远端四个资产大小与 SHA256 均和本地一致。

## v1.3.9 主渲染缓存回收与帧调度热路径优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.3.9`。
- 运行时缓存回收只在 `sampleRenderPerf()` 的一秒级采样边界检查，保留活动态 `45` 秒、后台 `7000/3600` 毫秒的原有回收门槛，减少稳定帧中的重复判断。
- `animate()` 复用本帧 `performance.now()` 和 `getAdaptiveRenderFps(now)` 结果，并传给下一次调度与节流判断；事件入口省略参数时保留原有回退读取。
- 更新主渲染热路径测试对可选 FPS 参数的契约；不改变播放器布局、视觉、播放、歌词、桌面覆盖层或用户设置。
- 全量 Node 回归 `250/250`；`public/app.js`、`server.js`、`desktop/main.js`、`desktop/preload.js` 语法检查和 `git diff --check` 通过；Windows x64 NSIS 构建通过。
- 发布资产：`Mineradio-1.3.9-Setup.exe` `103342529` 字节；`Mineradio-1.3.9-Setup.exe.blockmap` `110415` 字节；`latest.yml` `347` 字节；`Mineradio-1.3.9-SHA256SUMS.txt` `270` 字节；不生成 Portable ZIP。
- SHA256：安装器 `8ED04BCB4F0590D74E40A92B09C8F3046C1B4A03259C348F291AA4F7C3059198`；blockmap `4D19A18933596ADFA1C9475BC65A4056DE95A6A44303AD8C675A9061F7CEED6B`；`latest.yml` `AC33E2C59F7557F8111265CCE48693CFEF7F5152D27D7EC8F629E8191526DAA0`；SHA256 清单 `1B1CEBB6369C007A95861F3F0912C18C6C52C066C96EA105230B3360C79CCD3A`。
- `latest.yml` 的 Setup SHA512：`9YHcwTyQ32Unw18bbnAB6P5Rhv+pUONNp52Rggv2QwvhTeJizGrlKsACrpSzUDqwSIji7fBAUIgMW0e/+AQsNw==`。

## v1.3.8 主循环状态快照与时间戳复用

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.3.8`。
- 主循环将同一帧时间戳传给自由镜头、手势活跃度衰减、歌单架更新、Home 空库波形和空闲引导；省略参数时保留原有时钟回退语义。
- `refreshShelfRenderFrameState()` 就地复用歌单状态快照，在主渲染链路中只读取一次 `getMode()`、`hasOpenContent()` 和侧栏模式下的 `shelfAlwaysVisible()`，并传给歌单架、壁纸压暗、Skull 相机、Skull 粒子和舞台歌词。
- 新增 `tests/frame-hot-path.test.js` 的快照 getter 复用断言；不改变播放器布局、视觉、播放、歌词、桌面覆盖层或用户设置。
- 全量 Node 回归 `248/248`；`public/app.js`、`server.js`、`desktop/main.js`、`desktop/preload.js` 语法检查和 `git diff --check` 通过；Windows x64 NSIS 构建通过。
- 发布资产：`Mineradio-1.3.8-Setup.exe` `103342250` 字节；`Mineradio-1.3.8-Setup.exe.blockmap` `110214` 字节；`latest.yml` `347` 字节；`Mineradio-1.3.8-SHA256SUMS.txt` `270` 字节；不生成 Portable ZIP。
- SHA256：安装器 `0F1B395B4A50A1148796C9CE04B7DBCDB65AD61EC2045F658B6C1537CB55F58E`；blockmap `F4A1BD6003760CC4110B3050EA7063239B696BBBCA45AD883B0F22EFB0CA7FD0`；`latest.yml` `2CD0423032E81EB013A8A89217B7374B353881E81E0F3BBA190AAE1AEA3984EF`；SHA256 清单 `01CC8B9E8EBA59744336EF1E31EFEDDBD352E8E468DA3168ED6FEEC9FE08615E`。
- `latest.yml` 的 Setup SHA512：`5OjxMFAw/xK4D4hukU7+IbOhpnk6+W68nzHcW4Nr+pZBMK23K+dLpR7b2we6/6pC+yz5y3I/1NQn3T9hSEouKg==`。

## v1.3.7 主渲染帧时间戳与歌词歌单状态复用

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.3.7`。
- 主循环将同一帧时间戳传给歌单架 hover 提示、Home 空库波形和空闲引导；省略参数时保留原有 `performance.now()` 回退语义。
- `updateStageLyrics3D()` 每帧只读取一次歌单模式、详情状态和常驻状态，避免重复调用 `getMode()`、`hasOpenContent()` 与 `shelfAlwaysVisible()`；布局、相机、歌词光晕和详情偏移语义保持不变。
- 新增/扩展 `tests/frame-hot-path.test.js`、`tests/home-wave-hot-path.test.js`、`tests/audio-analysis-hot-path.test.js` 的时间戳和状态快照断言；全量 Node 回归 `247/247` 通过。
- `public/app.js`、`server.js`、`desktop/main.js`、`desktop/preload.js` 语法检查、`git diff --check` 和 Windows x64 NSIS 构建通过。
- 发布资产：`Mineradio-1.3.7-Setup.exe` `103424395` 字节；`Mineradio-1.3.7-Setup.exe.blockmap` `110266` 字节；`latest.yml` `347` 字节；`Mineradio-1.3.7-SHA256SUMS.txt` `270` 字节；不生成 Portable ZIP。
- SHA256：安装器 `1E90B84AA7C73F33372C1760559CC0E7D1E4B4943156F865F468491EE7D27A9A`；blockmap `555EAFDA125DAD424A9C5A05A8CBC5B284A9D7C128ABA8618EA9FA96444D9FFC`；`latest.yml` `F57EE42E7D02E43B13B1C2CB4535503D850B1708761055D4317D4980295F9784`；SHA256 清单 `117604E08965651FD7283C893D6D274500D2000AFDCB62C8F8B9F50761B107D5`。
- `latest.yml` 的 Setup SHA512：`ddJSeGhFY9oR/NPz9j8aq49itWT4upH3nk3GQ0Yxh05nGlDC9s5OkhNl6PF0YpNOnNjDTvmbKRhxwMt1rf18qQ==`。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.3.7` 已标记 Latest；`main` 提交 `b677f6159c5d65bcde84b7a862fe60afce03f600`，annotated tag 对象 `a67c4ce6a27b7e27a02f3ebd7b1013513d2162d6`；远端四个资产大小与 SHA256 均和本地一致。

## v1.3.6 3D 歌单详情绘制快路径复用

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.3.6`。
- 详情页每次同步可见歌曲行时只读取一次歌单架外观设置，并将同一帧快照传给面板、可见行和中心行重绘；异步封面回调、主题刷新等非帧入口保留按需读取。
- 面板与详情行绘制复用当前帧强调色和背景透明度，减少滚动、加载动画和主题刷新期间的重复偏好归一化与颜色解析。
- 新增帧快照复用回归断言，并更新可见行热路径测试对新函数签名的定位；不改变播放器布局、视觉、播放、歌词、桌面覆盖层或用户设置。
- 全量 Node 回归、主进程/预加载/服务端/渲染器语法检查和 `git diff --check` 通过后构建 Windows x64 NSIS 安装器。
- 发布资产：`Mineradio-1.3.6-Setup.exe`、对应 `.blockmap`、`latest.yml` 和 `Mineradio-1.3.6-SHA256SUMS.txt`；不生成 Portable ZIP。
- 安装器 `103424549` 字节；blockmap `110427` 字节；`latest.yml` `347` 字节；SHA256 清单 `270` 字节。
- SHA256：安装器 `4ED229AAC3B84FBDEC0E718D758CE6D827555EBE57364380ED9CD83C90D1B3B3`；blockmap `EE81E37985159BE9A47B75498C65CA2ACEB2FE2F779F45F4EB80F3F45A14CC66`；`latest.yml` `341C54F5BC5284AD4E10A932ACEE155C78C3FEDFAB317419E831BABD71ED851B`。
- `latest.yml` 的 Setup SHA512：`HabqEJ8tw9KmCoSDHMKl9DdcSjjnU8shRWEyeLYIsD8lyp2w6RZkuTS72MjuBKGoAPhZ6JivNDbPTKfMkQqypg==`。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.3.6` 已标记 Latest；`main` 提交 `2482ab84d8164d1e0930d55dd6ad3b3c563218a4`，annotated tag 对象 `f963238be92012e6a152b637abfcc38bacc477f0`；远端四个资产大小与本地一致。

## v1.3.5 3D 歌单详情属性低写入优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.3.5`。
- 3D 歌单详情可见行的位置、缩放、旋转、可见性、渲染顺序和材质透明度通过稳定值缓存写入；详情组的位置、缩放、普通欧拉姿态和面板透明度同样跳过相同目标值的重复 setter。
- 相机四元数姿态分支会使详情组欧拉缓存失效，切回普通姿态时重新提交当前目标；不改变详情布局、动画、播放或交互语义。
- 新增 `tests/frame-hot-path.test.js` 详情行与详情组属性写入回归；全量 Node 回归 `245/245` 通过，主进程/预加载/服务端/渲染器语法检查和 `git diff --check` 通过后构建 Windows x64 NSIS 安装器。
- 发布资产：`Mineradio-1.3.5-Setup.exe`、对应 `.blockmap`、`latest.yml` 和 `Mineradio-1.3.5-SHA256SUMS.txt`；不生成 Portable ZIP。
- 安装器 `103424049` 字节；blockmap `110328` 字节；`latest.yml` `347` 字节。
- SHA256：安装器 `A9B2692AEF19B32CD73F6C01A8FCB1CC6F86E5FAE21BB95B1EA53F177330D835`；blockmap `C76E185C1B79631527DF0409BF94A1DF8C179368E23FABC1CF86E3B0C01CDE20`；`latest.yml` `5C5F58B7AF3E1F56638F98F12CC6202EDA420FDA467534AFD62A67BDE9D7A397`。
- `latest.yml` 的 Setup SHA512：`oBrjDL6+7ndLTObzG7hFQqDoL4drZRQXNFcXITfxSgaHC3yuwVKP2WekX4HVZn5BlSmBZvXu24lkDyE0XHDI2g==`。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.3.5` 已标记 Latest；`main` 提交 `e4d9248df94c53b2245e87fbc17d148cb3781bbb`，annotated tag 对象 `1822e1f51b3329cdf31f8b7a693c47bb151841c2`；Verify run `31314090176`、`31314089225` 成功。

## v1.3.4 3D 歌单架卡片属性低写入优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.3.4`。
- 3D 歌单架卡片的位置、缩放、旋转、相机姿态、可见性、渲染顺序、材质颜色和透明度通过卡片级稳定值缓存写入；相同目标值不重复触发 Three.js setter，动画目标仍按帧计算。
- 普通欧拉姿态未显式传入 `z` 时保留当前 `rotation.z`，避免从 Skull 相机四元数姿态切回普通姿态时改变滚转。
- 新增 `tests/frame-hot-path.test.js` 歌单架卡片属性写入缓存回归；不改变 UI、视觉、播放、歌词、桌面覆盖层或用户设置。
- 全量 Node 回归 `243/243` 通过；主进程/预加载/服务端/渲染器语法检查和 `git diff --check` 通过后构建 Windows x64 NSIS 安装器。
- 发布资产：`Mineradio-1.3.4-Setup.exe`、对应 `.blockmap`、`latest.yml` 和 `Mineradio-1.3.4-SHA256SUMS.txt`；不生成 Portable ZIP。
- 安装器 `103341011` 字节；blockmap `110354` 字节；`latest.yml` `347` 字节。
- SHA256：安装器 `D850FAADCCC7622224BAE1F992F0C167EEB924980770DABDB9B4EA60BD877B0C`；blockmap `F3C333AF42B69E4AC1AEFE8C8AE5077FCC1C6D3D907AD52867F22504032C4EFA`；`latest.yml` `8B1A212FC671E6325167717A7AF787911AFD56F8E6971D1C1C41BAEC9B7A48C1`。
- `latest.yml` 的 Setup SHA512：`f9sdiF/SyMUpWnzGSWrXqDooniuXbYhs4ns+cjzeIzUHLyz7hrCiS+XQQM5l0AlIZvL0E3t5NUYgaL8IMEdVlw==`。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.3.4` 已标记 Latest；tag 指向提交 `1f8304672e9cdc44c595f9237b3e9dd1bd859b75`，`main` Verify run `31311580320` 成功；远端四个资产大小与 SHA256 均和本地一致。

## v1.3.3 相机与交互热路径低分配优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.3.3`。
- 普通相机姿态使用位置、观察点和节拍滚转缓存；稳定帧跳过重复 `position.set()`、`lookAt()` 和滚转重建，自由镜头与 Skull 覆盖相机切换时显式失效缓存。
- 歌单架 hover 检测复用固定指针 scratch，涟漪九宫格去重使用整数位掩码，减少稳定播放和交互期间的短命对象。
- 新增 `tests/camera-pose-hot-path.test.js` 和 `tests/ripple-hot-path.test.js`；不改变 UI、视觉、播放、歌词、桌面覆盖层或用户设置。
- 全量 Node 回归、主进程/预加载/服务端/渲染器语法检查和 `git diff --check` 通过后构建 Windows x64 NSIS 安装器。
- 发布资产：`Mineradio-1.3.3-Setup.exe`、对应 `.blockmap`、`latest.yml` 和 `Mineradio-1.3.3-SHA256SUMS.txt`；不生成 Portable ZIP。
- 全量 Node 回归 `242/242` 通过；安装器 `103339186` 字节，blockmap `110304` 字节，`latest.yml` `347` 字节。
- SHA256：安装器 `6683a8ac07fa2df8bb07b142850480490d9f6d7543267fa1627c94aec044eda9`；blockmap `cc90ceb7bf47df24cad01b7fbc1187fbb682f98d9e8e9822af7f4785f528970e`；`latest.yml` `2a3bd7d21e5d7f0c6c0cf3459831667f0046fa214ead8087efb079862e2b31eb`。
- `latest.yml` 的 Setup SHA512：`AkIwLl87y1+kt4yNLC6/mmKMpJzBf1lyMXx1d0UoyDediFbPal5zdX1tAly98IX2CdKFdeXVUPnc+CK6AVL68g==`。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.3.3` 已标记 Latest；annotated tag 解引用到提交 `30d41a141c98e81da7c438ef4efb4a49516502ac`，远端四个资产大小与 SHA256 均和本地一致；`codex/release-v1.2.87` Verify run `31308926719`、`main` Verify run `31309010672` 成功。

## v1.3.2 主渲染器与壁纸覆盖层低占用优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.3.2`。
- 可见空闲态的主渲染器按 30 FPS 定时唤醒，播放或交互开始时立即切回 RAF，避免高刷新率屏幕上的无效 RAF 回调。
- 壁纸覆盖层播放时使用 RAF，未播放限为 30 FPS，关闭时使用 1 秒低频调度，并释放封面图引用和粒子数组。
- 状态切换与可见性恢复会取消旧调度句柄，避免 RAF 和定时器并存。
- 新增 `tests/render-scheduler-hot-path.test.js`，扩展 `tests/runtime-resource-release.test.js`；保留 UI、视觉、播放、歌词和桌面覆盖层交互语义。
- 全量 Node 回归、主进程/预加载/服务端/渲染器语法检查和 `git diff --check` 通过后构建 Windows x64 NSIS 安装器。
- 发布资产：`Mineradio-1.3.2-Setup.exe`、对应 `.blockmap`、`latest.yml` 和 `Mineradio-1.3.2-SHA256SUMS.txt`；不生成 Portable ZIP。
- 全量 Node 回归 `239/239` 通过；安装器 `103340590` 字节，blockmap `110189` 字节，`latest.yml` `347` 字节。
- SHA256：安装器 `23a91ceb5496e6f9c990fa7c480a6ed56ab5305b26177cdcd017d21c5b2d9114`；blockmap `c24ce02afc9bb275ef8a26fb105941bade65aa596215765e9af01e719aabde62`；`latest.yml` `dd15632d9cdb6f9b8f47f506baa318693ae3095ce307da96c3dbb5153c4490a0`。
- `latest.yml` 的 Setup SHA512：`6RyYxzZihi49UmI8DN0AgJxclrtiBY6mn+pstYkn01zL8263LSixwnDQSKyPAz04NsEwSSKSjwO+bbX9t5w6/w==`。

## v1.3.0 固定乱序播放队列

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.3.0`。
- 进入随机播放模式时对整个 `playQueue` 执行一次 Fisher-Yates 洗牌；自动播完、手动上一首和手动下一首都只沿这份固定乱序前后移动并首尾循环，不再逐次随机索引。
- 洗牌前捕获当前歌曲对象，重排后重新定位 `currentIdx`，保证切换播放模式和手动随机队列时当前声音、进度与歌曲都不跳。
- 随机模式恢复上次会话时先定位恢复歌曲再洗牌，并同步修正待恢复进度使用的新索引；随机模式换入新数组队列时在首次播放前只洗牌一次。
- 使用 `WeakSet` 记录已洗牌数组身份，旧队列被替换后可直接回收；移除 v1.2.100 的 96 条播放历史 ID/key 数组和歌曲 `WeakMap`，不再维护额外导航状态。
- 主界面按钮、方向键、全局快捷键、系统 Media Session、迷你播放器和桌面歌词均复用顺序前后导航，不需要额外状态同步。
- 用 `tests/playback-shuffle-order.test.js` 替换播放历史测试，覆盖单次整队洗牌、当前歌曲保持、固定乱序往返、手动洗牌、新队列首次洗牌、会话恢复和弱引用所有权。
- Windows 构建继续只生成 x64 NSIS、blockmap 和 `latest.yml`，不生成 Portable ZIP。
- 本版本不改动播放器 UI、视觉质感、歌词、桌面覆盖层、音质或用户设置。
- 全量 Node 回归 `224/224`、四个关键 JavaScript 语法检查和 `git diff --check` 通过；验证与构建没有启动 Mineradio GUI。
- 打包后 `app.asar` 已确认包含 `APP_VERSION = '1.3.0'`、Fisher-Yates 单次洗牌、当前歌曲保持、`WeakSet` 队列身份、固定乱序前后循环，且旧播放历史实现已经移除。
- 产物大小：安装器 `103336921` 字节；blockmap `110180` 字节；`latest.yml` `347` 字节。
- SHA256：安装器 `840753c5fc4647389907f8b15ac0463bb0ea1e095db5d92c8460a1caecf1a2d3`；blockmap `3fa5ef65c5519b91a62bf624cbe40df97accaf794f91accb15fbc24f1b38122b`；`latest.yml` `248ad71583c4819a03fc63599aa16a8d7962b128f8e31a8b832391f0dea4ebc8`。
- `latest.yml` 的 Setup SHA512：`WdhKIPd4mNuZf7FdlR3yzzElVUkMqWnpuLjFanCngcduGDom5rm0ZiDtfbIibL8i/qgO2rqs3Z5JvjCPidi9uA==`。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.3.0`，已标记 Latest，且不是 draft 或 prerelease；tag 指向功能提交 `b9be5a1e45298904f4301157300dca5de410d3c5`。
- 正式远端资产仅包含安装器、blockmap、`latest.yml` 和 SHA256 清单，没有 Portable ZIP；GitHub 返回的四个资产大小与 SHA256 均和本地一致。
- `main` CI run `31250009229` 成功，全量测试、语法和发布门禁均通过。

## v1.3.1 CPU 与运行内存优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.3.1`。
- 可见但未播放且没有交互时，主 3D 渲染降至 30 FPS；播放、交互、后台和帧压力状态保持原有调度语义。
- 3D 歌单架在启动页或完全隐藏时跳过卡片位置、旋转、透明度和详情更新。
- 主实时频谱四段累加改为单次 TypedArray 扫描；独立节拍频谱按 30 FPS 刷新并复用五个频段标量，保持音频分析结果不变。
- 本地资产后台预载改用数字排序键，减少大曲库导入期间的临时对象和 GC 压力。
- IndexedDB 清理改为串行游标扫描与逐条删除，降低长期缓存维护时的运行内存峰值。
- 歌词特效关闭、暂停镜头无残留冲击时直接跳过无效帧工作；歌词镜头边界计算移除每帧临时闭包。
- `build/installer.nsh` 从原始 Windows 命令行读取 `/D=`，保留专用安装目录归一化、`.mineradio-install-root` 标记和卸载安全门禁。
- 全量 Node 回归 `237/237`、主进程/预加载/服务端/渲染器语法检查和 `git diff --check` 通过。
- 产物大小：安装器 `103337852` 字节；blockmap `110078` 字节；`latest.yml` `347` 字节；SHA256 清单 `273` 字节。
- SHA256：安装器 `d7be6b7cc50bc8db7c45a915c0cbe759cac18b5025d8087ee29ad07d44e0ee43`；blockmap `2e64d7e430b514626bf64c6e272472dda28380ab5f513329e0f2f5e24fa95e9e`；`latest.yml` `e7479f08f9e5abf78d2d1e6cc64c42036d8b7d2d9c254756c6ac72125a286a48`；SHA256 清单 `aab32ee89249681a646efcf974f863a8d2c730611f828721ca7ff1247c82cfbe`。
- `latest.yml` 的 Setup SHA512：`N5ya4x+cji9kNxJMjSZIdbzT7tAd3xYPwcKkYYzVDVX2OLFwz0fEK42uMBwk/ZDXuSoz/FQcGM0+yEtI+AQi/g==`。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.3.1`，正式资产仅包含安装器、blockmap、`latest.yml` 和 SHA256 清单，不生成 Portable ZIP。

## v1.2.100 随机播放历史导航修复

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.100`。
- 根因修复：旧随机模式只为“下一首”随机改写 `currentIdx`，“上一首”仍用队列索引减一，无法知道用户实际刚听过哪首；现在由成功播放事件提交真实导航历史。
- 随机模式“上一首”沿历史后退，“下一首”优先沿历史前进，历史末尾才生成新的随机目标；新随机目标会排除当前歌曲。
- 历史上限为 96 条，仅保存数字 ID 和轻量歌曲键；对象身份放在 `WeakMap`，不会因为导航历史长期强引用歌词、封面或完整歌曲对象。队列清空时完整释放历史。
- 队列重排后按对象身份恢复，歌曲对象被曲库刷新替换后按歌曲键回退；被删除的历史项会安全跳过。
- 主界面按钮、方向键、全局快捷键、系统 Media Session、迷你播放器和桌面歌词均复用 `prevTrack()` / `nextTrack()`，不需要各自维护重复状态。
- 新增 `tests/playback-navigation-history.test.js`，覆盖随机前进/后退、历史前进、队列重排/克隆、空历史、固定内存上限和清空释放。
- Windows 构建继续只生成 x64 NSIS、blockmap 和 `latest.yml`，不生成 Portable ZIP。
- 本版本不改动播放器 UI、视觉质感、歌词、桌面覆盖层、音质或用户设置。
- 全量 Node 回归 `224/224`、四个关键 JavaScript 语法检查和 `git diff --check` 通过；验证与构建没有启动 Mineradio GUI。
- 打包后 `app.asar` 已确认包含 `APP_VERSION = '1.2.100'`、96 条轻量历史上限、`WeakMap` 对象身份、真实上一首导航和随机下一首排除当前歌曲。
- 产物大小：安装器 `103337026` 字节；blockmap `110384` 字节；`latest.yml` `353` 字节。
- SHA256：安装器 `e9032c3989b89fc39033a7d25077f560a06f66836bf15a81f306e3891c9c0c83`；blockmap `8ee6bc6def143b1d0c66634593d862970ebdc9cf69cf96605051464dccf3c29e`；`latest.yml` `a16d604b422c6099455886d1db2e184a5a934ae98e6095933d337783a6099098`。
- `latest.yml` 的 Setup SHA512：`TmHrklIWFhLKctQbP/DHbLvMiVTVQ2vfn+SXtznuH3pRcm38k4NTwxY5TbF3kSzBH8VnZm01uYQQljo16fAvvA==`。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.2.100`，已标记 Latest，且不是 draft 或 prerelease；tag 指向修复提交 `e47539352806bb1af4e5f13494d9604ece563c60`。
- 正式远端资产仅包含安装器、blockmap、`latest.yml` 和 SHA256 清单，没有 Portable ZIP；GitHub 返回的四个资产大小与 SHA256 均和本地一致。
- `main` CI run `31249331807` 成功，全量测试、语法和发布门禁均通过。

## v1.2.99 更新动画与下载轮询状态租约

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.99`。
- 更新入口的 GSAP 呼吸动画改为状态租约：仅在入口可见、确有更新且窗口前台时运行；无更新、入口隐藏、窗口最小化或后台时取消两条无限 tween 并清空延迟启动定时器。
- 完整安装包与快速补丁的状态轮询改为自适应节奏：面板打开保持 360ms / 320ms，面板关闭降到 1.5 秒，窗口后台降到 5 秒；面板重新打开会立即排入一次刷新，服务端下载任务继续运行。
- 预览进度 `setInterval` 在面板关闭或窗口后台时取消并置空句柄，避免隐藏界面继续做随机进度计算与 DOM 更新。
- 新增 `tests/update-runtime-lifecycle.test.js`，并扩展 `tests/update-poll-single-flight.test.js` 覆盖动画释放、预览定时器释放、轮询降频和单飞重排。
- Windows 构建继续只生成 x64 NSIS、blockmap 和 `latest.yml`，不生成 Portable ZIP。
- 本版本不改动播放器 UI、视觉质感、播放控制、歌词内容、桌面覆盖层或用户设置。
- 全量 Node 回归 `218/218`、四个关键 JavaScript 语法检查和 `git diff --check` 通过；整个验证与构建过程未启动 Mineradio GUI。
- 打包后 `app.asar` 已确认包含 `APP_VERSION = '1.2.99'`、更新入口动画租约、1.5/5 秒自适应轮询与预览定时器释放。
- 产物大小：安装器 `103336027` 字节；blockmap `110284` 字节；`latest.yml` `350` 字节。
- SHA256：安装器 `e3207c1f82f995a47d2cd786848ba705c453ea6cf7e1db4fd58410e2e2279b1f`；blockmap `64fb90cd5e7255da964ca1b10077be1b290803420c8491f789ff681feb17c56c`；`latest.yml` `7463ddabfafec811c7ccaf9b3637994c71cad96ea3cc68cede098db5f46dc359`。
- `latest.yml` 的 Setup SHA512：`DHUhn7WkPgKiKOeO6i6mymQIbTKpd8nrwsPhfWsIQ1Ea5JMz8xsIYlhNpKmW6sOdh6wZguh7K9/P0D2LyqjweA==`。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.2.99`，已标记 Latest，且不是 draft 或 prerelease；tag 指向性能提交 `c3a5bb9ed38653983fc75c6f19d851fefe7f0fc4`。
- 正式远端资产仅包含安装器、blockmap、`latest.yml` 和 SHA256 清单，没有 Portable ZIP；GitHub 返回的四个资产大小与 SHA256 均和本地一致。
- `main` CI run `31246505555` 成功，全量测试、语法和发布门禁均通过。

## v1.2.98 空闲 Canvas 与提示音资源按需释放

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.98`。
- `IDLE_GUIDE_BACKGROUND_ENABLED=false` 时，`initIdleGuideCanvas()` 只保留 DOM 引用并把 backing store 设为 `1 × 1`，不再取得全屏 2D context、不绑定 resize、不启动 140ms 轮询。
- 视觉引导进入歌单架步骤时由 `ensureIdleGuideCanvasActive()` 按需恢复；完全淡出后由 `releaseIdleGuideCanvasResources()` 取消 RAF/定时器/监听、清空粒子和轨迹并释放全屏 backing store。
- 歌单架选择提示音在空闲 5 秒后通过 `releaseUiSfxContext()` 关闭独立 AudioContext，同时释放该 context 的 6 个 noise buffer；定时器使用 context 所有权校验，不会关闭替代实例。
- Windows 构建继续只生成 x64 NSIS、blockmap 和 `latest.yml`，不生成 Portable ZIP。
- 本版本不改动播放器 UI、视觉质感、播放控制、歌词内容或用户设置。
- 新增 `tests/idle-runtime-resource-release.test.js`；全量 Node 回归 `213/213`、关键 JavaScript 语法和 `git diff --check` 通过。
- 真 Electron 独立实例验证：默认空场 Canvas 为 `1 × 1`、仅 `4` 字节颜色 backing store，context/resize/RAF/140ms timer 均未创建；视觉引导激活时恢复到 `1440 × 810`，释放后重新回到 `1 × 1`，粒子、轨迹、监听与调度全部归零。UI SFX 实例的 6 个 noise buffer 与 AudioContext 均可按所有权释放。
- 打包后 `app.asar` 已确认包含空场 Canvas 租约、UI SFX 空闲释放与 `APP_VERSION = '1.2.98'`；测试用独立 Mineradio/Electron 进程已全部关闭，没有残留后台进程。
- 产物大小：安装器 `103335796` 字节；blockmap `110374` 字节；`latest.yml` `350` 字节。
- SHA256：安装器 `30f2c43a7c008ce737b32ff0c7999976f69322bbed8ce981852c7f222639cc43`；blockmap `b4e5cd46f1fdbdbd6f1e9fd61ee70b2453ce2518c78229669fcb3cf46355c037`；`latest.yml` `50a13a8fc749c9177ab4087abeb3a40b31c2e53c65f714ba2d24e2fbf2f9fb5d`。
- `latest.yml` 的 Setup SHA512：`u8TfOml0W8pXEefkVinRhsA8V1X2Qqpw5H33oAdlPWrGOUqx1Sje0z3k9+rc+doSxv+i19Z0/QSa0Bg6uToNjA==`。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.2.98`，已标记 Latest，且不是 draft 或 prerelease；tag 指向性能提交 `24fb38b3ba2d51887b0b86e7b43fb5c6893d9d88`。
- 正式远端资产仅包含安装器、blockmap、`latest.yml` 和 SHA256 清单，没有 Portable ZIP；四个资产的大小与 SHA256 均与本地产物一致。
- `main` CI run `31245966288` 成功，全量测试、语法和发布门禁均通过。

## v1.2.97 CPU 与运行内存释放优化重发

- 保持 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.97`，覆盖重发同版本安装包。
- 启动页退出后调用 `releaseMineradioSplashResources()`：移除 resize 监听，删除 WebGL buffer/program，主动释放 context，把隐藏 Canvas 缩到 `1 × 1`，并清空启动粒子数组。
- 启动音效最后一个节点结束后关闭独立 `splashAudioCtx`，释放音频线程、节点图和约 2.45 秒 Float32 噪声缓冲。
- 主 3D 渲染改为 `scheduleMainRenderFrame()` 单入口；深后台由 `suspendMainRenderLoop()` 取消 RAF，恢复可见时由 `resumeMainRenderLoop()` 重置时间并继续。播放 tick、桌面歌词和壁纸独立调度保持不变。
- Windows 构建仍只生成 x64 NSIS、blockmap 和 `latest.yml`，不生成 Portable ZIP。
- 本版本不改动播放器 UI、视觉质感、播放控制、歌词内容或用户设置。
- 新增 `tests/runtime-resource-release.test.js`，使用假 WebGL/RAF 环境执行释放、暂停和恢复函数；全量 Node 回归 `209/209`、关键 JavaScript 语法与 `git diff --check` 通过。
- 真 Electron 独立实例验证：启动页 Canvas 为 `1440 × 810`，单颜色 backing store 至少 `4665600` 字节；退出后 Canvas、WebGL、三组粒子数组和 resize 监听全部释放。模拟最小化后 `mainRenderFrameId=0` 且模式为 `suspended`，恢复后只排入一个新 RAF。
- 打包后 `app.asar` 已确认包含 `releaseMineradioSplashResources()`、主 RAF 暂停/恢复、`AudioContext.close()` 与 `APP_VERSION = '1.2.97'`；`dist` 中不存在 `1.2.97` Portable ZIP。
- 产物大小：安装器 `103335120` 字节；blockmap `110106` 字节；`latest.yml` `350` 字节。
- SHA256：安装器 `c44f99cb848a2f88717bee3000548c37a75940365a7a9c6fd31ed454abf66ce6`；blockmap `a4112bbd942ba9179eaa58a9379a5c5f6e83e7fca484573362fe7882a2e1a432`；`latest.yml` `028bafb3d4238582b5de7e27487d79f1a39c32466a3c08579fc0dba2bd96f8fd`。
- `latest.yml` 的 Setup SHA512：`vpNzpddzCaOqmn+qs9QZe0oKM9DGF0rAw7LYEJoII0eV3JXgfUg98cw3v9GGyeJZsaF6sv+nTvJL/iXX5b+Pug==`。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.2.97`，已重新创建并标记 Latest，且不是 draft 或 prerelease；tag 指向性能提交 `f741ffbe8dc981314e452cec7cc2ea144aa908a1`。
- 正式远端资产仅包含安装器、blockmap、`latest.yml` 和 SHA256 清单，没有 Portable ZIP；四个资产的大小与 SHA256 均与本地重发产物一致。
- `main` CI run `31244923752` 成功，全量测试、语法和发布门禁均通过。

## v1.2.96 迷你播放器桌面歌词按钮细化版

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.96`。
- 桌面歌词按钮移到标准、极简迷你播放器右下角，缩小为无边框“词”字按钮。
- 去掉复杂显示器图标和额外控制栏占位，开启时只保留青色文字状态反馈。
- 保留桌面歌词显示/关闭命令、主界面状态同步、播放控制和桌面歌词位置持久化。
- 全量 Node 回归 `205/205`、关键 JavaScript 语法、`git diff --check` 和打包后 `app.asar` 内容核对通过。
- 发布资产：`Mineradio-1.2.96-Setup.exe`、对应 `.blockmap`、`latest.yml` 和 SHA256 清单；Portable ZIP 仅本地生成，不上传远端。
- 产物大小：安装器 `103336754` 字节；blockmap `110281` 字节；`latest.yml` `350` 字节；本地 Portable ZIP `144919087` 字节。
- SHA256：安装器 `61462725d6ea9943e29a312e7bfb126a76322ea6eb84ed7811349003b7ed66d2`；blockmap `ad872219afd74a6aba1008592afb261df5bba5b25885269e531b2cc653411a68`；`latest.yml` `cc12f7ded562d7f0606a80e35f589b1b9136703771166fa1e76ddfeff05b54d6`；本地 Portable ZIP `51e958c70b500bc338d0df22f8279993765b7cd74cfb2bbd1ea73bdf4004f5e5`。
- `latest.yml` 的 Setup SHA512：`g1qBP2gvRNA5y6Rdl7lAHUdLUdcg472NyWtLl6mJsBk2lr8lppgO2crf3EuHH8I8rh25niasflBqMbJUdWWkCw==`。
- 正式远端资产仅上传安装器、blockmap、`latest.yml` 和 SHA256 清单，未上传 Portable ZIP。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.2.96`，已标记 Latest，且不是 draft 或 prerelease；tag 目标为 `main`。
- 远端资产回读：安装器、blockmap、`latest.yml` 和 SHA256 清单均已上传，大小与本地一致；前三项 SHA256 与本地一致。
- `main` CI run `31156936180` 成功，提交为 `1e4699d047e0b0703a6608738a4c2ce242438327`。

## v1.2.95 迷你播放器桌面歌词开关版

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.95`。
- 标准迷你播放器与极简迷你播放器各增加一个独立桌面歌词按钮，点击即可显示/关闭桌面歌词。
- 按钮状态由主 renderer 的 `fx.desktopLyrics` 同步，复用既有开关、保存和窗口生命周期逻辑。
- 保留原有上一首、播放/暂停、下一首、返回主界面、桌面歌词位置持久化和控制栏布局。
- 全量 Node 回归 `205/205`、关键 JavaScript 语法、`git diff --check` 和打包后 `app.asar` 内容核对通过。
- 发布资产：`Mineradio-1.2.95-Setup.exe`、对应 `.blockmap`、`latest.yml` 和 SHA256 清单；Portable ZIP 只保留本地。
- 产物大小：安装器 `103334394` 字节；blockmap `110314` 字节；`latest.yml` `350` 字节；本地 Portable ZIP `144919265` 字节。
- SHA256：安装器 `b0888f0ded838bc6ee0c3ef088e31e6c9efb992a8d306454eb75f282b7fcf4cb`；blockmap `dc622dd7d32580d1e47350297d1644775a2ae82bf14b983c75e593770bf69b93`；`latest.yml` `bee463f3695a4ef0a0101cecbf5dd7b0f502c6d6e1b6159543b28d57f0950b38`；本地 Portable ZIP `229f15c7488d2be261a616cdb67fc3934fbe1e7f59c086ed4a6443dcbd4a2a47`。
- `latest.yml` 的 Setup SHA512：`5PNSNRac4sXkZp1d8Kl5XToINJ95qdJiY4FbujX045wx6dXeJubkRyEKKOECTf+U474nj5ou8qq6umnyydCnBQ==`。
- 正式远端资产仅上传安装器、blockmap、`latest.yml` 和 SHA256 清单；Portable ZIP 只保留本地。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.2.95`，已标记 Latest，且不是 draft 或 prerelease；tag 目标为 `main`。
- 远端资产回读：四个 Release 资产大小与本地一致；Setup、blockmap、`latest.yml` 和 SHA256 清单重新回读的 SHA256 均与本地一致。
- `main` CI run `31154917795` 成功，提交为 `13bdf9bb5078f1388315e2536d82d8cde80b0af5`。

## v1.2.94 桌面歌词调节控件重排版

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.94`。
- 桌面歌词字号与光效调整改为两组独立设置胶囊，包含图标、标签、数值和加减键；去掉散落的圆形/方块按钮。
- 保留原有调节步进、锁定、播放控制、`×` 关闭、位置持久化和鼠标穿透语义。
- 发布资产：`Mineradio-1.2.94-Setup.exe`、对应 `.blockmap`、`latest.yml` 和 SHA256 清单；Portable ZIP 只保留本地。
- 构建验证：全量 Node 回归 `204/204`、关键 JavaScript 语法、`git diff --check` 和打包后 `app.asar` 内容核对通过。
- 产物大小：安装器 `103333819` 字节；blockmap `110223` 字节；`latest.yml` `350` 字节；本地 Portable ZIP `144918530` 字节。
- SHA256：安装器 `9118b7b01ca145fa87a3276efe556768c0368292d0c62497e1201f0bf575f331`；blockmap `5c85a0eae90c28c56ac0b4e9ae446aab0b2a1e1f1870a9c8ffcd060b74587d7d`；`latest.yml` `51164bba294675bbd0ff519665c70a3e1ea5dbf6664cf1343f9148cc1a2ceed4`；本地 Portable ZIP `6bf136c29beeb27631de3a82f6fa0933c652a7cb68dc1781e526d3996af48132`。
- `latest.yml` 的 Setup SHA512：`JuK5un9KS0CoB1BjRmrqpntB/scEMSPhaQlwU2RcIOR1gbL0RfCqGBIl0zce6utCbnDYz8p1QvGhofgCCK9w9Q==`。
- 正式远端资产只上传安装器、blockmap、`latest.yml` 和 SHA256 清单；Portable ZIP 只保留本地。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.2.94`，已标记 Latest，且不是 draft 或 prerelease；tag 目标为 `main`。
- 远端资产回读：四个 Release 资产大小与本地一致；Setup、blockmap、`latest.yml` 和 SHA256 清单重新下载后的 SHA256 均与本地一致。
- `main` CI run `31152609456` 成功，提交为 `8917c2bb5e7e0574a369439f74ca14bd551feeea`。

## v1.2.93 桌面歌词调节按钮视觉优化版

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.93`。
- 重做桌面歌词字号、光效调节按钮：加入独立加减图标、细边框胶囊样式、百分比数值徽章和悬停/按下/禁用反馈。
- 保持原有调节步长、持久化、锁定逻辑、播放控制和桌面歌词布局不变。
- 定向桌面歌词回归和全部发布页面内联脚本解析通过；正式产物与远端回读信息在构建发布完成后补齐。

## v1.2.92 桌面歌词播放控制栏版

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.92`。
- 桌面歌词工具栏新增上一首、播放/暂停、下一首按钮；命令经过当前桌面歌词窗口 sender 校验后转发到主 renderer，复用既有 `togglePlay()`、`prevTrack()` 和 `nextTrack()`。
- 关闭桌面歌词按钮改为 `×` 符号，保持现有窗口关闭与状态持久化链路不变。
- 新增桌面歌词播放控制栏回归门禁，覆盖按钮、preload IPC channel、主进程命令白名单和播放状态图标切换。
- 全量 Node 回归 `204/204`、关键 JavaScript 语法、`git diff --check` 和打包后 `app.asar` 内容核对通过；`app.asar` 已确认包含三个控制按钮、`×` 关闭符号、播放 IPC 和 `APP_VERSION = 1.2.92`。
- 发布资产：`Mineradio-1.2.92-Setup.exe`、对应 `.blockmap`、`latest.yml` 和 `Mineradio-1.2.92-SHA256SUMS.txt`；Portable ZIP 只保留本地。
- 产物大小：安装器 `103334479` 字节；blockmap `110126` 字节；`latest.yml` `350` 字节；本地 Portable ZIP `144918411` 字节。
- SHA256：安装器 `25065fda977f8be87d2c99565301f16a6a08d22819db1995842e2d707d195eb9`；blockmap `de15e5ac66d3f07c31eeab0077955974ed7b6afc2cb8bb3adb55f5382cb44ac6`；`latest.yml` `c38b16bbb35bf074a76f72af55b9e47ff4bbe64af5f394f18a0d1bf20f077bb2`；本地 Portable ZIP `e6fc16d9b28ec80f15053c2fa94bc563f8825398b49b3029980cbb81f0e2f8de`。
- `latest.yml` 的 Setup SHA512：`Vymrn9UQiPUbnvIcpmTQD4FLi+tWuBKczqoYGqGInChb+d+m63uPS68X3s9MgQbT+US50aLKegP7P/pabK/GXw==`。
- Release 标题使用 `Mineradio v1.2.92 桌面歌词播放控制栏版`；正式远端资产仅上传安装器、blockmap、`latest.yml` 和 SHA256 清单。
- GitHub Release：`https://github.com/oirge/Mineradio/releases/tag/v1.2.92`，已标记 Latest，且不是 draft 或 prerelease；tag 目标为 `main`。
- 远端资产回读验证：四个 Release 资产均已上传；安装器、blockmap 和 `latest.yml` 重新下载后的文件大小与 SHA256 均与本地构建产物一致；`main` CI run `31139738647` 成功。

## v1.2.91 桌面歌词手动位置持久化修复重发

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.91`。
- 现场确认运行版窗口实际位于 `y=-171`，但 `desktop-shell-settings.json` 被写成 `y=0`；根因是手动 bounds 在保存和恢复时复用了只允许完整位于屏幕内的夹紧逻辑。
- 保存、恢复和重新定位手动 bounds 时允许保留仍有可操作区域可见的部分越界坐标；完全不可达的位置或显示器变化仍安全回到当前屏幕。
- 保留纵向位置偏好清除旧手动 bounds 的修复；新增真实负坐标保存链路回归，全量 Node 回归 `202/202` 通过，关键 JavaScript 语法和 `git diff --check` 通过。
- 不改变桌面歌词 UI、布局、字号、透明度、光效、播放时钟、鼠标穿透或交互入口。
- Release 标题使用 `Mineradio v1.2.91 桌面歌词手动位置持久化修复重发版`，覆盖现有 GitHub Latest Release。
- 同版本客户端不会触发版本号升级提示；已经安装旧 `1.2.91` 的设备需要手动覆盖安装重发安装包。
- 构建验证：打包后的 `app.asar` 已确认包含版本 `1.2.91`、`desktopLyricsBoundsHasReachableArea()` 与手动 bounds 的 `allowPartial` 保存/恢复路径；安装器 `103334349` 字节，blockmap `110394` 字节，`latest.yml` `350` 字节，本地 Portable ZIP `144917458` 字节。
- SHA256：安装器 `61bc45e9b966acf426f0fabdcab201f1bc0893a61c8f7a85d068344d5ce62d9d`；blockmap `4d1a008ee6c301d7e3e5ce747fa39bb79209e269c8a645b1feafc1a5d1ad68f9`；`latest.yml` `a1f989ac17bbe839157a94d8423b63cd99ca7b5a85f802a0bee816bc787a41ed`；本地 Portable ZIP `8bc8a341f5c6cc134862fdb9bfb9328dd6ca637d219f1c451fa45d8c2e1f6ff8`。
- `latest.yml` 的 Setup SHA512：`BarG1GWE8LV8lDZIQhZMykqfJi/GNRM+9RkSvUyRvMe3xbtkDvNJFN6Fp6UxkVFOmGByG31fIOiK/kb9cHtZ2w==`。
- 安装器沿用现有 `signAndEditExecutable: false` 配置，`Get-AuthenticodeSignature` 返回 `NotSigned`。
- GitHub 重发验证：`main` CI run `30994715092` 成功；annotated tag `v1.2.91` 已强制更新并解引用到源码提交 `4294b856f7239d54c89c79adc88a6ae0b37fce77`；Release `https://github.com/oirge/Mineradio/releases/tag/v1.2.91` 继续标记 Latest，且不是 draft 或 prerelease。
- 远端资产回读验证：现有四个 Release 资产均已覆盖；Setup、blockmap、`latest.yml` 和 SHA256 清单重新下载后的文件大小与 SHA256 均与本地重发产物完全一致，Release 正文不包含 Unicode replacement character。

## v1.2.90 更新介绍清洗与乱码防护

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.90`。
- GitHub Release 正文不再把“修复内容 / 验证 / 下载”等章节标题当作摘要或更新条目；验证、下载、安装和校验信息不会混入用户可见更新介绍。
- 更新介绍统一处理 Markdown 链接、图片、重复项、SHA 摘要、UTF-8 BOM 和常见 Latin-1 乱码；不可恢复的替换字符或控制字符会被丢弃并回退到安全文案。
- 自定义更新 manifest 的 `summary` / `notes` 与 GitHub Release 正文复用同一归一化链路。
- 新增 `tests/update-release-notes.test.js`；真实 `/api/update/latest` 已确认摘要取首条修复内容，全量 Node 回归 `200/200` 通过。
- 不改变更新面板布局、下载线路、快速补丁策略、安装器校验、UI、歌词、播放或视觉效果。
- Release 标题使用 `Mineradio v1.2.90 更新介绍清洗与乱码防护版`，目标为 GitHub Latest Release。
- 构建验证：关键 JavaScript 语法、`git diff --check`、全量 Node 回归 `200/200` 和打包后 `app.asar` 内容核对通过；安装器 `103332320` 字节，blockmap `110211` 字节，`latest.yml` `350` 字节，本地 Portable ZIP `144917024` 字节。
- SHA256：安装器 `761fae6bb44d05e1b363b21500dac24b7fd297df88071cfe454f6646b5fd02fc`；blockmap `3eebf96f1ff581faae08dcee59bba3f125cebb74dae073a759e49c8a45b72f86`；`latest.yml` `d3b66834134a6c8e3575d96bd03a6b30025cdd658bd06fbf39b79892635412e5`；本地 Portable ZIP `0fe0cac83b0fa80ab9cd93bbfeabd5beb4dff1347d8757fd0dda315e87f937e1`。
- `latest.yml` 的 Setup SHA512：`u6HQwjgFUsZG6I3TPp5IGxPqNeIw1yaFHUleIdYsbaSrXQ75J+dRMjDtOk20dAqSWupHyTN3L4onb57kuDVPGQ==`。
- 安装器沿用现有 `signAndEditExecutable: false` 配置，`Get-AuthenticodeSignature` 返回 `NotSigned`。
- GitHub 发布验证：`main` CI run `30972509285` 成功；annotated tag `v1.2.90` 解引用到源码提交 `c38a46ea1284bb5075652eb332889cd12cea17e1`；Release `https://github.com/oirge/Mineradio/releases/tag/v1.2.90` 已标记 Latest，且不是 draft 或 prerelease。
- 远端资产回读验证：Release 仅包含 Setup、blockmap、`latest.yml` 和 SHA256 清单四个资产；重新下载后文件大小和 SHA256 均与本地发布产物完全一致，Release 正文不包含 Unicode replacement character。
- GitHub Issue `#11`“更新介绍是乱码”已回填 v1.2.90 修复说明并按 completed 关闭。

## v1.2.89 桌面歌词状态与位置持久化修复

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.89`。
- 软件退出、主窗口销毁和更新重启仅拆卸桌面歌词覆盖层，不再把系统拆卸误写成用户关闭偏好；用户主动关闭仍会同步保存关闭状态。
- 桌面歌词拖动与关闭时强制保存最终窗口 bounds；快速补丁立即重启前同步保存视觉配置，避免直接退出跳过 renderer 卸载保存。
- 新增 `tests/desktop-lyrics-persistence.test.js`；全量 Node 回归 `196/196` 通过。
- 不改变 UI、布局、玻璃质感、歌词文本、字号、颜色、光效、播放时钟、鼠标穿透或桌面歌词交互语义。
- Release 标题使用 `Mineradio v1.2.89 桌面歌词状态与位置持久化修复版`，目标为 GitHub Latest Release。
- 发布资产只上传安装器、blockmap、`latest.yml` 和 UTF-8 SHA256 清单；Portable ZIP 仅本地保留。
- 构建验证：全量 Node 回归 `196/196`、关键 JavaScript 语法、`git diff --check` 和打包后 `app.asar` 内容核对通过；安装器 `103333863` 字节，blockmap `110281` 字节，`latest.yml` `350` 字节，本地 Portable ZIP `144916275` 字节。
- SHA256：安装器 `031958f60adc4bab756f39f19df6a5186deb320bd9926ced834f67699e9de67a`；blockmap `cddcccb4d10f947608dde514475a3de7e419e3a3cb6f1537dbf1230908589c88`；`latest.yml` `4adf2244632814142a82c40a35240c77b765e80c0bdf6265d488147fb4dc2a5d`；本地 Portable ZIP `8881e2ee5990d526a604e6fe3e87dc6aca1ea65e3cb72be47d30508ad39ca88d`。
- `latest.yml` 的 Setup SHA512：`xs4kgBz3NNm64LOcN6TMtUo2v9TFJyW6fj9EEDfbcEi/iRBh35/gbuCgnxkScO0ugA0wjZJlkS/DwKlokY3igw==`。
- GitHub 发布验证：`main` CI run `30968545148` 成功；annotated tag `v1.2.89` 解引用到源码提交 `dfd93143a7c8e47ddc9fca3b8b141533de332eb8`；Release `https://github.com/oirge/Mineradio/releases/tag/v1.2.89` 已标记 Latest，且不是 draft 或 prerelease。
- 远端资产回读验证：Release 仅包含 Setup、blockmap、`latest.yml` 和 SHA256 清单四个资产；重新下载后文件大小和 SHA256 均与本地发布产物完全一致。

## v1.2.88 Home 空库波形热路径优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.88`。
- Home 空库波形缓存 24 个频谱柱的频谱桶索引；只在频谱长度变化时重新计算，保持原有取样曲线和刷新节奏。
- 新增 `tests/home-wave-hot-path.test.js`；全量 Node 回归 `194/194` 通过。
- 不改变 UI、布局、玻璃质感、播放控制、歌词、桌面歌词、壁纸或 3D 歌单架语义。
- Release 标题使用 `Mineradio v1.2.88 Home 空库波形热路径优化版`，目标为 GitHub Latest Release。
- 发布资产只上传安装器、blockmap、`latest.yml` 和 UTF-8 SHA256 清单；Portable ZIP 仅本地保留。
- 构建验证：`node --check`、`git diff --check` 和打包后 `app.asar` 内容核对通过；安装器 `103331885` 字节，blockmap `110197` 字节，`latest.yml` `350` 字节，本地 Portable ZIP `144916097` 字节。
- SHA256：安装器 `107d6731c11bd504c5dfd48c9bb186f48eda41d484e27bea638df093be8b3ae8`；blockmap `899cff581d698256b198d872aa1911608bf4f36366384f624b3cc363a316656d`；`latest.yml` `a7553b3974490c4fa3ef41fa17d42af73b152be98c23fb23bab55dd407c5d37d`；本地 Portable ZIP `a2790f1a5a74c26e917c249fd9391f82499ee909cc59274f9c9df5a7f8624ab8`。
- `latest.yml` 的 Setup SHA512：`TC9d1O9UzZf2PtVQK0v9d9r2TzMuFfxN5TGA5GRGLVwYPh7S/qRgHT9iB5g+KeS4Hr9cUnQ467tiuOad/6ep5g==`。
- GitHub Release 已标记 Latest；远端 API 返回的三个自动更新资产 SHA256 与本地一致，`main` CI run `30875753697` 成功。

## v1.2.87 桌面歌词 60 FPS 少分配优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.87`。
- 桌面歌词 renderer 缓存相同输入文本的归一化结果，并把 Unicode 字形数组与字宽放入同一缓存；减少 30/60 FPS 播放期间的短命数组与字符串分配。
- 保持歌词内容、行数语义、代理对字符、字距、居中位置、光效、播放时钟和桌面操作不变。
- 新增 `tests/desktop-lyrics-render-hot-path.test.js` 和 `tests/frontend-html-script-syntax.test.js`；CI 增加 `node --check public/app.js`。
- Release 标题使用 `Mineradio v1.2.87 桌面歌词 60 FPS 少分配优化版`，目标为 GitHub Latest Release。
- 发布资产只上传安装器、blockmap、`latest.yml` 和 UTF-8 SHA256 清单；Portable ZIP 仅本地保留。中文 Release 正文必须通过 UTF-8 文件配合 `gh release --notes-file` 上传，禁止再从 PowerShell 字符串管道传入。
- 构建验证：全量 Node 回归 `193/193` 通过，关键 JavaScript 语法、全部发布页面内联脚本和 `git diff --check` 通过；打包后的 asar 已确认包含 `1.2.87`、文本归一化缓存和 Unicode 字形数组缓存。
- 产物大小：安装器 `103333797` 字节；blockmap `110198` 字节；`latest.yml` `350` 字节；本地 Portable ZIP `144915948` 字节。
- SHA256：安装器 `91b8dc27601a4c71c9ef7d4b1c6bcee5f8e5fa5ae6183a92fde875782ceee8b8`；blockmap `6ba77e9954e0a5d584af0ffd9040e13b888c995653267234dc3c72bbd2541561`；`latest.yml` `8fa7703d64797fddb4d39549251fb21dacb063aea091543589f58ccdfce93413`；本地 Portable ZIP `91c33495ede6c78dd4aabe0c0b1b61cdbd002cd41b504428d2cdd30aac1d2252`。
- `latest.yml` 的 Setup SHA512：`3qWkchuUQ0exNYmqTa8Wn176UOcYhCvYtQlih73vHhBtDWLsOEumVF8L1uLxhxa+cMbwiMtI7zohvxmZbHZ79A==`。

## v1.2.86 桌面歌词修复与发布链路完善

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.86`；这是对 `1.2.85` 修复重发的正式版本升级。
- 保留桌面歌词顶部物理裁切修复；旧版 `1.2.85` 客户端会因版本号变大而进入自动更新链路。
- 将包含修复的当前源码同步到默认 `main`，使 GitHub 仓库首页和发布包保持同一提交链。
- 新增 `.github/workflows/verify.yml`：Windows CI 在 `main`、`codex/**` push、向 `main` 的 PR 和手动触发时执行 `npm ci --ignore-scripts`、全量 Node 测试、JavaScript 语法检查和空白检查。
- Release 标题使用 `Mineradio v1.2.86 桌面歌词修复与发布链路完善版`，目标为 GitHub Latest Release。
- 发布资产：`Mineradio-1.2.86-Setup.exe`、对应 `.blockmap`、`latest.yml` 和 `Mineradio-1.2.86-SHA256SUMS.txt`；Portable ZIP 只保留本地产物，未上传时不得在 Release 正文写成已保留远端。
- 构建验证：全量 Node 回归 `190/190` 通过，`desktop/main.js`、`desktop/overlay-preload.js`、`server.js` 与 `public/app.js` 语法检查通过，`git diff --check` 通过；打包后的 asar 已确认含 `1.2.86` 和桌面歌词物理屏幕裁切修复。
- 产物大小：安装器 `103331153` 字节；blockmap `110176` 字节；`latest.yml` `350` 字节；本地 Portable ZIP `144915599` 字节。
- SHA256：安装器 `18971d4a85a2e3f186534205b980e5bb85b2ba28576dce9348dd45ed106eaed1`；blockmap `d69b25649d685243a389b7bb417ac4e4fc698781a8300234051157dc5c6178c3`；`latest.yml` `c4eb389b66b9e846f3075e2ca98f9024674f2e823d03e529b690d9a94c959245`；本地 Portable ZIP `bc6e68aed9ae3ef85d7cc3e0f24196434cb0e9c31baf93672693ccb1a81ded4b`。
- `latest.yml` 的 Setup SHA512：`+EEqobVskpxNt/xESC/s8IujlubFCh+kSq24vhXZBlKRAoL2rSi7W/dYZg2d2aeDwbxxvV/KgsdpoPZKk6QO/A==`。
## 2026-08-09 待发布安装器安全修复

- `build/installer.nsh` 直接读取 Windows 原始命令行中的 `/D=`，继续执行安装目录归一化，避免显式目录被默认路径覆盖。
- 发布前必须执行安装器命令行回归，确认 `/S /D=目标目录` 只写入目标目录下的 `Mineradio` 子目录，并保留卸载安全门禁。

## v1.2.85 桌面歌词调整栏自动避让修复重发

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.85`。
- 修复桌面歌词靠近屏幕顶部时，上方调整栏被裁切的问题；上方空间不足自动移动到歌词下方，上下都不完整时选择可见空间更大的一侧。
- 调整栏跟随歌词舞台浮动、滚动和入场动画按约 `32ms` 节流重新定位；主进程额外同步窗口相对物理显示器的上下裁切量，修复窗口拖到屏幕顶部之外时调整栏仍被裁切的问题。
- 新增物理窗口几何 IPC、顶部裁切和动态重定位回归测试；全量 Node 回归 `189/189` 通过。
- Release 标题使用 `Mineradio v1.2.85 桌面歌词调整栏自动避让修复重发版`，目标为 GitHub Latest Release。
- 发布资产：`Mineradio-1.2.85-Setup.exe`、对应 `.blockmap`、`latest.yml` 和 `Mineradio-1.2.85-SHA256SUMS.txt`；本版本不生成快速补丁，Portable ZIP 视上传稳定性决定。
- 修复重发构建产物：安装器大小 `103330816` 字节；Portable ZIP 大小 `144915590` 字节；blockmap 大小 `110399` 字节；`latest.yml` 大小 `350` 字节。
- 安装器 SHA256：`409e36493bbf4738fdf80d6fe3a27d7235e9302d014bcbaeeeb188443d520650`；blockmap：`ff93aa3b112348a4b34ed9c5dfbd9514d855e8d7c95ff25d91d1d54a309d7e10`；`latest.yml`：`b2e7cc153b778a2b3055c0024a075352e0e4ef8376eb59724081d433ef12ba1a`；Portable ZIP：`a05c2f02b0dbbba64dbfcdfb8bb48831792e8e462f7e97bedd13da3cbce41a6c`。
- Portable ZIP 如再次上传超时不影响安装器自动更新链路；本轮正式覆盖安装器、blockmap、`latest.yml` 和 SHA256 清单。

## v1.2.84 桌面覆盖层帧热路径优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.84`。
- 移除主渲染 `animate()` 对 `syncDesktopOverlayState()` 的重复调用；桌面歌词/壁纸继续由独立自调度计时器驱动，避免每个视觉帧重复做时间检查、载荷判重和状态分支。
- 保持桌面歌词 FPS 同步、壁纸节奏、后台/隐藏窗口降载、UI、布局、玻璃质感、电影视觉、播放控制和鼠标操作不变。
- 新增 `tests/desktop-overlay-scheduler.test.js`；构建前需通过全量 Node 回归 `183/183`、JavaScript 语法检查、实际 Electron 资源访问验证和 `git diff --check`。
- 本版本不生成快速补丁；GitHub 更新链路使用完整安装器，Portable ZIP 已本地构建并校验，但当前代理上传大文件超时未上传。
- Release 标题使用 `Mineradio v1.2.84 桌面覆盖层帧热路径优化版`，目标为 GitHub Latest Release。
- 发布资产：`Mineradio-1.2.84-Setup.exe`、对应 `.blockmap`、`latest.yml` 和 `Mineradio-1.2.84-SHA256SUMS.txt`。
- 安装器大小：`103330195` 字节；Portable ZIP 本地大小：`144971458` 字节；blockmap 大小：`110266` 字节；远端 SHA256 清单大小：`275` 字节。
- 安装器 SHA256：`e30243b084e91b59a6913fc07f44a2381a115438b24dfba3bd39d2bc55fee717`；blockmap：`50ea6f55d788701b3cc5f2ec819e4848621ace104182322a5fe71ad92d63e93f`；`latest.yml`：`2ceed2a4583dca9d53e88eb2538a3f73d250b8251916daa4eb7c03f9c710faa0`；Portable ZIP 本地 SHA256：`4bae1c0e1c929c3567bf6673c554db44a9783625bf9cfb606c6c188934807d0f`。

## v1.2.83 更新状态轮询与桌面歌词同步优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.83`。
- 更新下载/快速补丁状态轮询由固定 `setInterval` 改为单飞请求；上一轮未完成时不叠加请求，减少慢线路下的网络、JSON 解析和 DOM 刷新压力。
- 增加轮询代际与任务 ID 校验，旧任务迟到响应不能覆盖新任务；完成、失败和切换任务时统一释放轮询定时器与在途状态。
- 桌面歌词提示顶部空间不足时自动翻到歌词下方；手动拖动后的窗口 bounds 在重启后优先恢复，关闭时补存一次。
- 修复桌面歌词外层同步调度固定 `320ms` 导致的歌词慢半拍；启用桌面歌词时跟随 `desktopLyricsFps` 推送，30 FPS 约 `33ms`、60 FPS 约 `16.7ms`，后台压力/隐藏窗口仍保留降载保护。
- 新增更新轮询、桌面歌词布局和同步频率回归测试；构建前需通过全量 Node 回归 `182/182`、JavaScript 语法检查、实际 Electron 资源访问验证和 `git diff --check`。
- 本版本不生成快速补丁，使用完整安装器或 Portable ZIP。
- Release 标题使用 `Mineradio v1.2.83 更新状态轮询与桌面歌词同步优化版`，目标为 GitHub Latest Release。
- 发布资产：`Mineradio-1.2.83-Setup.exe`、对应 `.blockmap`、`latest.yml`、`Mineradio-1.2.83-SHA256SUMS.txt` 和 `Mineradio-1.2.83-Portable-win-x64.zip`。
- 安装器大小：`103329920` 字节；Portable ZIP 大小：`144971481` 字节；blockmap 大小：`110335` 字节；SHA256 清单大小：`380` 字节。
- 安装器 SHA256：`cba10d843d5e059adec4c8cdabbf36ee0a60c503fdd82e7fa6b218675abafa40`；blockmap：`b0501cb861e5626a92f86f3883dd16354500f2058aa100a6000768c45faec0da`；`latest.yml`：`f7ca491b44b9412c70ce07362f9332645321480b36684c9a9447a561cf431f57`；Portable ZIP：`47635da05b0d323a337aae4db304dbc9969837e7f940efbcf36eec55013ce0e8`。

## v1.2.82 静态资源流式传输优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.82`。
- 本地服务器对静态资源 `200` 响应改用 `fs.createReadStream()` 流式发送，避免 `fs.readFile()` 先复制完整 renderer 文件，降低启动和重复加载时的瞬时内存峰值。
- 保留 ETag、Last-Modified、`Cache-Control: no-cache` 和 `304` 条件缓存语义；页面、UI、布局、玻璃质感、电影视觉、播放控制和交互语义不变。
- 新增流式静态资源回归测试；构建前需通过全量 Node 回归 `175/175`、JavaScript 语法检查、实际 Electron 资源访问验证和 `git diff --check`。
- 由于本版本仅更新 `server.js` 静态资源服务逻辑，且 `server.js` 位于 `app.asar.unpacked`，不生成快速补丁；使用完整安装器或 Portable ZIP。
- Release 标题使用 `Mineradio v1.2.82 静态资源流式传输优化版`，已发布为 GitHub Latest Release。
- 发布资产：`Mineradio-1.2.82-Setup.exe`、对应 `.blockmap`、`latest.yml`、`Mineradio-1.2.82-SHA256SUMS.txt` 和 `Mineradio-1.2.82-Portable-win-x64.zip`。
- 安装器大小：`103329187` 字节；Portable ZIP 大小：`144914189` 字节；blockmap 大小：`110449` 字节；SHA256 清单大小：`380` 字节。
- 安装器 SHA256：`f2d07ed3c1e7413e6517f4f2e3c31a50b051970cb4bb4f8bbc9564211f5d71ed`；blockmap：`ad20226f20e129d2b4316f9eded3bbeeb746a2158f4a37b3d713d681bbf103a2`；`latest.yml`：`ae91bffeb0be8baef0dd78ab719874ffdbb67afcbc26465709563dd169669296`；Portable ZIP：`8e1da8e90e78c3df05cee82697505604678e639c2f8322ec1c10051ef35843b1`。

## v1.2.81 本地静态资源条件缓存优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.81`。
- 本地服务器为 HTML、CSS、JS、字体和图标增加 ETag/Last-Modified 条件缓存；重复启动命中缓存时返回 `304`，避免重新传输大型 renderer 资源。
- 使用 `Cache-Control: no-cache` 保证补丁或完整更新后的资源立即重新校验，不使用可能造成旧脚本残留的长时间强缓存。
- 新增真实 HTTP 200/304 回归测试；构建前需通过全量 Node 回归、全量 JavaScript 语法检查、实际 Electron 资源访问验证和 `git diff --check`。
- Release 标题使用 `Mineradio v1.2.81 本地静态资源条件缓存优化版`，已发布为 GitHub Latest Release。
- 由于本版本仅更新 `server.js` 的静态资源服务逻辑，且 `server.js` 位于 `app.asar.unpacked`，不生成快速补丁；使用完整安装器或 Portable ZIP。
- 发布资产：`Mineradio-1.2.81-Setup.exe`、对应 `.blockmap`、`latest.yml`、`Mineradio-1.2.81-SHA256SUMS.txt` 和 `Mineradio-1.2.81-Portable-win-x64.zip`。
- 安装器大小：`103328676` 字节；Portable ZIP 大小：`144914153` 字节；blockmap 大小：`110244` 字节；SHA256 清单大小：`380` 字节。
- 安装器 SHA256：`4f1e96791494cd4a1f0efd2eafa1cff9ec131039707c96b6ca97c0070e090449`；blockmap：`5612cbf828697b5297ec79743b199009c8e23b0dfc61139a7a40f15bce64cad4`；`latest.yml`：`b7d623d1b06645e043786bd4035b268d53ac74939a39749dfc0ce7a5235caac1`；Portable ZIP：`c935f85b7ee33d897f6380a533f9e74b8926ac73c7aa1c8760062063695dd6ff`。

## v1.2.80 asar 资源归档与运行根拆分优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.80`。
- `asarUnpack` 收窄到 `server.js`、`package.json`；`public`、`build` 和桌面脚本回到 `app.asar`，减少解包文件与启动 I/O。
- 主进程、本地服务器和补丁链路拆分可写运行根与静态资源根；补丁继续写 `app.asar.unpacked`，静态页面、字体和图标从 `app.asar` 读取。
- 兼容 `v1.2.79` 的旧解包布局；由于旧版真正加载的 `desktop/main.js` 位于 `app.asar` 内，本版不上传快速补丁，避免补丁只改写未加载的副本；请使用完整安装器或 Portable ZIP。
- 发布资产：`Mineradio-1.2.80-Setup.exe`、对应 `.blockmap`、`latest.yml`、`Mineradio-1.2.80-SHA256SUMS.txt` 和 `Mineradio-1.2.80-Portable-win-x64.zip`。
- 安装器大小：`103328894` 字节；Portable ZIP 大小：`144913870` 字节；blockmap 大小：`110210` 字节；SHA256 清单大小：`376` 字节。
- 安装器 SHA256：`30e611c5098a0e8792f3968bbb2347585b658bb89e45bc35ec53a3b700557c74`；blockmap：`e77da9ceb032fa9e7e4f3a558f1801025718c3632f018ca2af5d93053eb2fdb1`；`latest.yml`：`94c9f7230f51210854e3ee2fd14caec7623fd3bd6c5eb9a2cd98cb9d79f724fc`；Portable ZIP：`017ac1cd57760b560ef6bdc90095e8017bf4596ad21ee69f19cb23fb66d331ce`。
- 构建前需通过全量 Node 回归、全量 JavaScript 语法检查、实际 Electron 资源访问验证和 `git diff --check`。
- Release 标题使用 `Mineradio v1.2.80 asar 资源归档与运行根拆分优化版`，目标为 GitHub Latest Release。

## v1.2.79 全量启动与后台资源优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.79`。
- `asar:true` 配合 `app.asar.unpacked` 可写运行根；`server.js`、主进程和快速补丁均不再假定打包资源位于可写的 `__dirname`。
- 自定义封面/歌词/歌词偏好、本地节奏图、听歌统计和用户视觉存档改由独立 IndexedDB 持久化；旧 `localStorage` 自动迁移，失败才回退。
- 桌面歌词与壁纸窗口启用后台节流并在隐藏时暂停 RAF；移除全局禁用后台节流开关。
- 本地 Inter WOFF2 与 Noto Sans SC UI 子集全部自托管，动态中文未命中时回退 Windows 本地字体。
- 由于 `v1.2.78` 使用 `asar:false`，本次打包布局发生迁移，不生成 `v1.2.78 → v1.2.79` 快速补丁；请使用完整安装器或 Portable ZIP。
- 构建前需通过全量 Node 回归、全量 JavaScript 语法检查、资源/asar/后台节流/localStorage 门禁和 `git diff --check`。
- Release 标题使用 `Mineradio v1.2.79 全量启动与后台资源优化版`，目标为 GitHub Latest Release。

## v1.2.78 启动资源本地化与渲染器缓存优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.78`。
- 主渲染页面拆出 `public/app.css` 与 `public/app.js`，`index.html` 从约 `1.6MB` 降至约 `55KB`；同步更新 Node 回归测试的 renderer 源码入口，静态页面标记仍由 `index.html` 单独校验。
- 移除 Google Fonts 启动网络依赖，加入本地 Inter Latin woff2；中文使用 Windows 本地字体回退，避免为动态歌曲名/歌词打包全量 Noto Sans SC。
- 逐字歌词进度增加独立运行时游标，连续播放从上次扫描位置继续，跳播自动重置；歌词高亮、Canvas/DOM 输出和交互语义保持不变。
- 删除未使用的 `gsap`、`mpg123-decoder` npm 依赖及 lockfile 记录；保留 `asar:false`，避免破坏现有快速补丁对 `__dirname` 资源的原地替换链路。
- 新增 `tests/local-renderer-assets.test.js` 与 `tests/lyric-progress-cursor.test.js`；构建前需通过全量 Node 回归、主进程/renderer 语法检查和 `git diff --check`。
- 发布资产：`Mineradio-1.2.78-Setup.exe`、对应 `.blockmap`、`latest.yml`、`Mineradio-1.2.77→1.2.78.patch.json`、ASCII 补丁别名、`Mineradio-1.2.78-SHA256SUMS.txt` 和 Portable ZIP。
- 安装器大小：`103068307` 字节；Portable ZIP 大小：`144652122` 字节；快速补丁大小：`2382082` 字节；SHA256 清单大小：`376` 字节。
- 安装器 SHA256：`dc6be53ca62cb1155256b712d616c407d3ac407d1176e8331dcdd845529f99a1`；blockmap：`0cfe60bc754c47e63237e15112e6779804ce9a92b3962381df8535b1528ccf7b`；快速补丁：`84c2e4dd6a7552ed4c5ed40bafcb73a5063be02a800c02cfbee6f51f09c53fcf`；`latest.yml`：`eca74cfe0ca6ce1dfe6215e8c746446d1ff2b7ab858580c8f1f4953ee98c7670`；Portable ZIP：`d9832dc170a589a168c2708c8a98e0a10f2697fe5f1af14a038775344d2b0cb6`；SHA256 清单：`f871ec61611c6302adfe798683ba7c35103bcf7a326d3b24498587989e726edb`。
- Release 标题使用 `Mineradio v1.2.78 启动资源本地化与渲染器缓存优化版`，目标为 GitHub Latest Release。

## v1.2.77 3D 歌单详情屏幕命中低分配优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.77`。
- 详情歌单屏幕点击兜底改为单次扫描可见行，按 `renderOrder` 保持原命中优先级；详情行屏幕投影复用固定四角向量和 bounds scratch，移除每次点击的 `filter().sort()` 与临时 `THREE.Vector3` 分配。
- 保持详情列表布局、命中范围、按钮区域、播放/收藏/下一首动作、UI、玻璃质感和 3D 歌单架交互语义不变；新增 `tests/content-list-screen-hit-hot-path.test.js`。
- 全量 Node 回归 `167/167`、主进程与桌面脚本语法检查、4 个前端内联脚本解析和 `git diff --check` 均通过。
- 发布资产：`Mineradio-1.2.77-Setup.exe`、对应 `.blockmap`、`latest.yml`、`Mineradio-1.2.76→1.2.77.patch.json`、`Mineradio-1.2.77-SHA256SUMS.txt` 和 Portable ZIP。
- 安装器大小：`104760630` 字节；Portable ZIP 大小：`146496635` 字节；快速补丁大小：`2311620` 字节；SHA256 清单大小：`376` 字节。
- 安装器 SHA256：`0e5368d7cac27219cb3963cc174f3f2080f421e26ad86a80d549471869a27245`；blockmap：`7e52a0835e6971bc65e8d5711cb3ad483e72a011840982e5825bd631909f89b4`；快速补丁：`6a70ee5e3863dac302bc3e4c9673cfaabec0c891cd89a8cc01ee529761276b2e`；`latest.yml`：`136cb111133749105dfb69643aebcafab8cd30dc134c728f7e45d188df13f28a`；Portable ZIP：`9fb9f8b4ae14fd0f3aef99784da1a937d7884fdc0b88467a33a26a6834ff901c`；SHA256 清单：`d7df8fecd0ad08573968b355bbf7b591ae1f47b2a2a67f7f6846fd6f6a597b2d`。
- Release 标题使用 `Mineradio v1.2.77 3D 歌单详情屏幕命中低分配优化版`，目标为 GitHub Latest Release。

## v1.2.76 3D 歌单架卡片绘制低卡顿优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.76`。
- 歌单架每帧复用同一份 `frameShelfLook` 外观快照，卡片绘制签名、DOF 重绘、中心状态重绘和周期重绘不再重复归一化设置、解析颜色；非帧入口保留原有回退读取。
- 保持卡片颜色、透明度、布局、UI、视觉质感和交互语义不变；新增 `tests/frame-hot-path.test.js` 卡片绘制快照复用断言。
- 全量 Node 回归 `166/166`、59 个 JavaScript 文件语法检查、前端内联脚本解析和 `git diff --check` 均通过后构建发布。
- 发布资产：`Mineradio-1.2.76-Setup.exe`、对应 `.blockmap`、`latest.yml`、`Mineradio-1.2.75→1.2.76.patch.json`、ASCII 文件名补丁别名、`Mineradio-1.2.76-SHA256SUMS.txt` 和 Portable ZIP。
- 安装器大小：`104760392` 字节；Portable ZIP 大小：`146496579` 字节；快速补丁大小：`2311400` 字节；校验值以 `Mineradio-1.2.76-SHA256SUMS.txt` 为准。
- 安装器 SHA256：`6dbd1deca240f7b0b7eba146ad48562843ca7daa144bf798c26e473df4fd0fe1`；blockmap：`a41f2d343411d57c2eb2aae6195e0d6b86ae5c2cdc2133c6b2528490bfc79086`；快速补丁：`e22bef36c63559e1a1c6871555a60945f98ec75f58153b19242e1f1a04a3d3ba`；`latest.yml`：`1914d101561618b5b56823e8cfde6af893e7f2a084ab9ac907361915c8d7e2be`；Portable ZIP：`1b5b8d90d43f0b94b394ae3061461037c0f81ef9337d4fcc8f71c5d80177c990`。
- Release 标题使用 `Mineradio v1.2.76 3D 歌单架卡片绘制低卡顿优化版`，目标为 GitHub Latest Release。

## v1.2.75 音频分析热循环低卡顿优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.75`。
- 频谱分析先累加 8 位采样值再统一归一化，时域 RMS 使用 256 项平方查找表，减少播放分析帧的重复除法和乘法；频段、RMS、节拍判断、视觉输出和交互语义保持不变。
- 新增 `tests/audio-analysis-hot-path.test.js` 数值等价断言；全量 Node 回归、主进程/桌面脚本语法检查、前端内联脚本解析和 `git diff --check` 均通过后构建发布。
- 发布资产：`Mineradio-1.2.75-Setup.exe`、对应 `.blockmap`、`latest.yml`、`Mineradio-1.2.74→1.2.75.patch.json`、`Mineradio-1.2.75-SHA256SUMS.txt` 和 Portable ZIP；本地另保留 ASCII 文件名补丁别名。
- 安装器大小：`104760018` 字节；Portable ZIP 大小：`146496136` 字节；快速补丁大小：`2309504` 字节；校验值以 `Mineradio-1.2.75-SHA256SUMS.txt` 为准。
- 安装器 SHA256：`0ae19211860e9401dfff7b7f065bc134196d741e47bf32aaeff23bf0dbb9b4bf`；blockmap：`36c7074677f18e5f21aea1eb058bd323249176585d2ea5261967d48533a4cc1c`；快速补丁：`77c84eb36dcb34ccdc9259acdc42b4c777bda1fd424584948578effe1c41e246`；`latest.yml`：`35050b1a26dfcbec30af4e5548a7a1c57988125779bc5aea192836de0d9319c7`；Portable ZIP：`5a03824c4e7f9e13983c04243275b19577460586fd6e8de39646bc4a74f0bfe8`。
- Release 标题使用 `Mineradio v1.2.75 音频分析热循环低卡顿优化版`，目标为 GitHub Latest Release。

## v1.2.73 3D 歌单架帧设置快照复用低卡顿优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.73`。
- 歌单架更新帧复用同一份 `shelfSettings()` 快照，布局计算不再重复归一化设置和解析颜色；保持布局、视觉输出、UI 和交互语义不变。
- 新增 `tests/frame-hot-path.test.js` 设置快照复用断言；全量 `node --test` 共 `163/163` 通过，主进程与 preload 语法检查、`git diff --check` 通过。
- 发布资产：`Mineradio-1.2.73-Setup.exe`、对应 `.blockmap`、`latest.yml`、`Mineradio-1.2.72→1.2.73.patch.json`、ASCII 文件名补丁别名、`Mineradio-1.2.73-SHA256SUMS.txt` 和 Portable ZIP。
- 安装器大小：`104759712` 字节；Portable ZIP 大小：`146495548` 字节；快速补丁大小：`2307612` 字节；校验值以 `Mineradio-1.2.73-SHA256SUMS.txt` 为准。
- 安装器 SHA256：`55b6451d13fb2a1fcd88d3fbe29ddaed4344471c9d346f17787e65b7ccc4a988`；blockmap：`0af5ce2f548968021323961dd18bf9ee029404355646fcc59a4040747713f4d2`；快速补丁：`93ded123ff60284a3bcca938e6acb292ac45db2ccc347828f5924f511dd96e5d`；`latest.yml`：`127709895f25a3ea77ff2a88978ab949195ebf9c3bc98846aeed409f488d6934`。
- Release 标题使用 `Mineradio v1.2.73 3D 歌单架帧设置快照复用低卡顿优化版`，目标为 GitHub Latest Release。

## v1.2.72 相机投影矩阵低卡顿优化

- 普通镜头和自由镜头复用投影参数缓存，`fov` 漂移不超过 `0.0005` 度时跳过重复矩阵重建；窗口尺寸变化和显式强制同步仍立即刷新。
- 保持镜头位置、节拍推拉、自由镜头、UI、布局、视觉质感和交互语义不变；新增 `tests/camera-projection-hot-path.test.js`。
- 验证：`node --test` 通过 `162/162`；`server.js`、`desktop/main.js`、`desktop/preload.js` 语法检查通过；前端内联脚本解析和 `git diff --check` 通过。
- 发布资产：`Mineradio-1.2.72-Setup.exe`、对应 `.blockmap`、`latest.yml`、`Mineradio-1.2.71→1.2.72.patch.json`、ASCII 文件名补丁别名、`Mineradio-1.2.72-SHA256SUMS.txt` 和 Portable ZIP。
- 安装器大小：`104759578` 字节；Portable ZIP 大小：`146495176` 字节；快速补丁和各资产校验值以 `Mineradio-1.2.72-SHA256SUMS.txt` 为准。
- Release 标题使用 `Mineradio v1.2.72 相机投影矩阵低卡顿优化版`，目标为 GitHub Latest Release。

## v1.2.61 桌面歌词固定位置与流动光效增强
- 修复桌面歌词光效绘制函数未接入每帧循环的问题，播放时现在会随歌词进度流动。
- 增加桌面歌词文字 glow、进度边缘 bloom 和 canvas 叠层，并提高光效亮度，播放时更容易看清歌词。
- 悬浮工具条新增「固定/浮动」按钮；固定状态会关闭上下漂浮并持久化，下次打开桌面歌词继续使用。

## v1.2.60 桌面歌词滚轮缩放与更小字号
- `v1.2.60` 在桌面歌词解锁态加入滚轮缩放：鼠标命中实际歌词或悬停工具条时，上滚放大、下滚缩小，每档 `0.05`；锁定态、拖动中和透明空白区域不响应。
- 缩放范围从 `0.72–1.55` 扩展为 `0.20–1.55`，最小视觉字号约从 `42px` 降至 `12px`；`− / +` 按钮、DIY 滑块、覆盖层和主进程统一使用新边界，超长歌词可继续自适应至约 `8px`。
- 解锁工具条在 `− / +` 之间显示实时字号百分比；歌词拖动、悬停和中键判断余量随实际字号缩放，最小档每侧约 `3px × 2px`，固定工具条不并入主进程歌词热区。
- 字号仍由主 renderer 持久化；旧歌词窗口、禁用/锁定态和 ignored 请求继续被所有权门禁或回滚。鼠标穿透及既有歌词视觉基线不变。
- 全套 `node --test` 143/143、51 个 JS 文件语法、真实 Chrome DOM/滚轮交互和 `git diff --check` 均绿。
- 本次发布上传安装器、blockmap、`latest.yml` 和 `1.2.59 -> 1.2.60` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.60`，正文使用本节正式更新说明。

## v1.2.59 桌面歌词缩放与精准拖动热区
- `v1.2.59` 在桌面歌词解锁工具条增加紧凑 `− / +` 字号按钮，继续复用并持久化现有 `desktopLyricsSize`，调整范围保持 `0.72–1.55`。
- 拖动、悬停捕获和中键锁定热区改为贴合动画中的实际歌词矩形并裁剪到 viewport，只保留最多 `16px × 10px` 余量；滚动变换先更新、热区后采样，工具条固定贴在歌词上方且不能启动拖动。
- 覆盖层字号 IPC 保持主 renderer 为设置真源，并校验当前歌词 renderer、启用态和解锁态；旧窗口或 ignored 请求会回滚。锁定穿透、轮询所有权、歌词颜色/描边/发光基线不变。
- 全套测试 139/139、`node --check`、前端内联脚本解析、Playwright DOM 交互和 `git diff --check` 均绿。
- 本次发布上传安装器、blockmap、`latest.yml` 和 `1.2.58 -> 1.2.59` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.59`，正文已改为本节正式更新说明，不再使用占位文案。

## v1.2.58 FLAC Enhanced LRC 逐字歌词适配
- `v1.2.58` 识别 FLAC 内嵌 Enhanced LRC 的 `<mm:ss.xx>` 逐字时间标签，不再把标签当作歌词正文显示，并复用现有 `words` 结构提供逐字高亮。
- 同时间字词、行尾结束标签、多行时间戳、普通 LRC 与双语合并均有回归覆盖；用户问题样本实际导入得到 88 行歌词、837 个逐字高亮组，正文标签残留为 0。
- 本次发布上传安装器、blockmap、`latest.yml` 和 `1.2.57 -> 1.2.58` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.58`。

## v1.2.57 3D 歌单架滚动热路径低分配优化
- `v1.2.57` 优化 3D 歌单架卡片/详情行滚动命中：步进与动作触发改为直接扫描，避免每步 `find` 回调分配。
- 选择音效噪声缓冲按 AudioContext 预生成固定变体并轮换复用；音效参数与交互语义保持不变。
- 前端更新面板版本号同步为 `1.2.57`，并新增包版本一致性回归测试。
- 全套测试 130/130、`node --check`、前端内联脚本解析、AST 门禁、`git diff --check` 均绿。
- 本次发布上传安装器相关资产：安装包、blockmap、`latest.yml` 和 `1.2.56 -> 1.2.57` 快速补丁（运行时变更为 `public/index.html`，另含 `package.json` / `package-lock.json` 版本元数据）；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.57`。
## v1.2.56 快速补丁备份目录从不清理的磁盘泄漏修复
- `v1.2.56` 修复 `server.js` 快速补丁应用后备份目录永不清理的磁盘泄漏：`applyPatchFiles` 补丁成功后直接 `return changed`，从不删除 `updates/backups/patches/<job.id>/` 下的原文件备份，而 `job.id` 每次唯一，导致每次快速补丁升级都永久遗留一份备份（单份 index.html 约 2MB）无限累积。
- 新增 `removePatchBackupDir(job)`，在补丁成功应用后与回滚成功后各清理一次对应备份目录；回滚失败的致命分支保留备份。清理失败只 `warn` 不抛出。
- 新增 4 条回归测试（`tests/patch-backup-cleanup.test.js`）。全套 129/129、`node --check`、AST 门禁、`git diff --check` 均绿。
- 本次发布上传安装器相关资产：安装包、blockmap、`latest.yml` 和 `1.2.55 -> 1.2.56` 快速补丁（本版运行时变更为 `server.js`）；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.56`。

## v1.2.55 latest.yml 标量解析可能命中错误资产的更新校验加固
- `v1.2.55` 加固 `server.js` 的 `yamlScalar`：解析 `latest.yml` 时原用 `^\s*key:` 匹配任意缩进，会命中 `files:` 首项而非顶层字段。单资产 latest.yml（当前构建）两处值一致尚不可触发，但 files 首项若不是主安装包会取到错误资产的 sha512/size，令自动更新校验失败。
- 修复为优先锚定顶层 `^key:`，顶层缺失才回退任意缩进；对当前单资产 latest.yml 输出逐项不变。
- 新增 4 条回归测试（`tests/latest-yml-scalar-parsing.test.js`）。全套 125/125、`node --check`、AST 门禁、`git diff --check` 均绿。
- 本次发布上传安装器相关资产：安装包、blockmap、`latest.yml` 和 `1.2.54 -> 1.2.55` 快速补丁（本版运行时变更为 `server.js`）；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.55`。

## v1.2.54 封面图片上传解码失败静默无反馈修复
- `v1.2.54` 修复用户上传封面解码失败时无任何反馈的缺陷：`loadCoverFromFile`/`applyCoverDataUrl` 只挂 `onload` 缺 `onerror`，损坏或超大图片解码失败时封面不更新也不提示，用户误以为卡死。
- 对齐背景图片上传 `readBackgroundImageFile` 的做法，为封面上传的 `FileReader`/`Image` 补 `onerror` 反馈与解绑；`applyCoverDataUrl` 解码失败刻意保留现有封面不清空。
- 新增 4 条回归测试（`tests/cover-upload-decode-failure.test.js`）。全套 121/121、`node --check`、AST 门禁、`git diff --check` 均绿。
- 本次发布上传安装器相关资产：安装包、blockmap、`latest.yml` 和 `1.2.53 -> 1.2.54` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.54`。

## v1.2.53 本地曲库整批替换导致 Object URL 泄漏修复
- `v1.2.53` 修复重新导入本地文件/文件夹造成的 `blob:` Object URL 内存泄漏：`ensureLocalSongUrl`/本地封面对浏览器 `File` 创建的 Object URL 写入 `song.localUrl`/`localCoverObjectUrl`，而整批替换 `localLibrarySongs` 时旧对象被丢弃却从不 `revokeObjectURL`。
- 新增 `revokeDiscardedLocalSongObjectUrls`，在 `handleLocalFolderFiles`/`handleFiles` 替换曲库前回收被丢弃且无存活引用的 `blob:` 地址；保留集覆盖新曲库与存活歌单，持久地址（http/自定义协议）与空值不动，重复地址只撤销一次。
- 新增 5 条回归测试（`tests/local-media-object-url-revoke.test.js`）。全套 117/117、`node --check`、AST 门禁、`git diff --check` 均绿。
- 本次发布上传安装器相关资产：安装包、blockmap、`latest.yml` 和 `1.2.52 -> 1.2.53` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.53`。

## v1.2.52 IndexedDB 事务中止导致缓存永久停摆修复
- `v1.2.52` 修复 IndexedDB 事务 abort 时 Promise 永不结算的缺陷：9 处事务此前缺 `onabort`，事务因配额/`versionchange`/页面冻结中止时 `await` 永挂、连接泄漏。
- 最严重的是 `trimLocalIndexedDbCaches`：`await` 永挂使 `finally` 不执行，互斥锁 `localIndexedDbTrimRunning` 永为 true，缓存清理永久停摆、缓存无限增长。
- 为全部 9 处事务补 `onabort`（镜像 `onerror`：关闭连接并 reject）；新增 3 条回归测试。全套 112/112、`node --check`、AST 门禁、`git diff --check` 均绿。
- 本次发布上传安装器相关资产：安装包、blockmap、`latest.yml` 和 `1.2.51 -> 1.2.52` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.52`。

## v1.2.51 淡出暂停被切歌打断导致播放键卡死修复
- `v1.2.51` 修复播放/暂停按钮可能永久失效的挂起缺陷：`fadeOutAndPauseAudio` 的 Promise 只由淡出计时器结算，而切歌与音量调节会 `clearAudioFadeTimers` 清掉该计时器；暂停淡出期间切歌会让 `await` 永挂、`playToggleBusy` 永为 true，按钮此后全部失灵。
- 新增统一结算入口与兜底句柄 `pendingFadeOutSettle`：`clearAudioFadeTimers` 清理前先结算挂起淡出（false），正常到点仍结算 true 并暂停，`settled` 标志保证只结算一次。
- 新增 3 条回归测试覆盖到点/打断/一次性结算；全套 109/109、`node --check`、AST 门禁、`git diff --check` 均绿。
- 本次发布上传安装器相关资产：安装包、blockmap、`latest.yml` 和 `1.2.50 -> 1.2.51` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.51`。

## v1.2.50 切歌竞态听歌会话污染修复
- `v1.2.50` 修复快速切歌时听歌会话被旧歌覆盖的竞态：`playLocalQueueItem` 在 `await playAudio` 挂起期间若用户切到下一首，旧调用返回后的收尾段未复查 `trackSwitchToken`，会用旧歌快照覆盖新歌听歌会话，污染统计画像与最近播放数据。
- 在 `await playAudio` 返回后补 `token !== trackSwitchToken` 守卫，过期调用直接返回；这是切歌路径中唯一未做 token 校验的 await 尾段，其余 await 分支早已有同款防护。
- 为 `playLocalQueueItem` 补中文 JSDoc；全套 106/106、`node --check`、AST 门禁、`git diff --check` 均绿。
- 本次发布上传安装器相关资产：安装包、blockmap、`latest.yml` 和 `1.2.49 -> 1.2.50` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.50`。

## v1.2.49 存档导入大小上限修复
- `v1.2.49` 为 `mineradio-import-json-file` 补齐文件大小上限：此前 `fs.readFileSync` 直接读取用户选中的文件、无任何大小校验，误选超大文件会一次性读入内存拖垮主进程；这是项目内唯一缺少输入上限的外部文件读取路径。
- 现在先 `fs.statSync` 校验，非文件返回 `IMPORT_NOT_A_FILE`、超过 16MB 返回 `IMPORT_FILE_TOO_LARGE`，正常存档不受影响，重新满足“所有外部文件读取都有内存上限”不变量。
- 新增回归测试覆盖超大拒绝/正常放行/取消三条路径；全套 106/106、`node --check`、AST 门禁、`git diff --check` 均绿。
- 本次发布上传安装器相关资产：安装包、blockmap、`latest.yml` 和 `1.2.48 -> 1.2.49` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.49`。

## v1.2.48 桌面歌词轮询孤儿进程修复
- `v1.2.48` 修复桌面歌词窗口意外关闭（如渲染进程崩溃）时泄漏中键轮询子进程的缺陷：`closed` 事件的释放口 `releaseOwnedDesktopLyricsWindow` 只置空窗口句柄、未停轮询，导致 spawn 的 PowerShell 轮询进程成为孤儿并以 24ms 间隔持续空转直到应用退出。
- 在 `releaseOwnedDesktopLyricsWindow` 补上 `stopDesktopLyricsMousePoller()`；正常关闭路径已先停轮询，此处调用幂等，仅对崩溃等意外关闭路径补漏。
- 新增回归测试：断言 `releaseOwnedDesktopLyricsWindow` 函数体调用了 `stopDesktopLyricsMousePoller()`；全套 105/105 、`node --check`、AST 门禁、`git diff --check` 均绿。
- 本次发布上传安装器相关资产：安装包、blockmap、`latest.yml` 和 `1.2.47 -> 1.2.48` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.48`。

## v1.2.47 请求体超限挂起修复
- `v1.2.47` 修复本地 HTTP 服务 `readRequestBody` 在请求体超 8MB 上限时的挂起缺陷：`req.destroy()` 只触发 close/aborted 而非 end，旧实现只监听 end/error 导致 promise 永不结算，处理器永久挂起且 socket 泄漏。
- 重构为单次结算门，超限以 `REQUEST_BODY_TOO_LARGE` 拒绝（Fail-Fast）并新增 close 兜底；end/error/close 任一路径都只结算一次。
- 新增真实 HTTP server 回归测试覆盖四条终止路径；全套 104/104 、`node --check`、AST 门禁、`git diff --check` 均绿。
- 本次发布上传安装器相关资产：安装包、blockmap、`latest.yml` 和 `1.2.46 -> 1.2.47` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.47`。

## v1.2.46 本地曲库增量扫描截断回退修复
- `v1.2.46` 修复本地曲库增量扫描在本次遍历达到访问上限（截断）时未回退全量的缺陷：残缺增量结果会把截断丢失的项误判为删除，导致当前会话丢歌并覆盖持久快照。
- 增量扫描本次 `listed.truncated` 为真时改用全量语义返回已遍历结果（不重复 IO）并透传 `truncated=true`，与 `previous.truncated` 分支同源处理。
- 新增回归测试覆盖截断回退与未截断保持增量两条路径；全套 102/102 、`node --check`、AST 门禁、`git diff --check` 均绿。
- 本次发布上传安装器相关资产：安装包、blockmap、`latest.yml` 和 `1.2.45 -> 1.2.46` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.46`。

## v1.2.45 本地文件代理越权读取修复
- `v1.2.45` 修复本地文件 HTTP 代理 `/api/local-file` 越权读取：代理此前只校验随机令牌，未强制目标位于已授权曲库根目录内，持令牌的本机请求可读授权目录以外任意文件（含 `..` 穿越）。
- 代理改为与 IPC 通道一致的授权模型：主进程注入 `resolveAuthorizedLocalFile`，代理读取前强制目标落在已登记曲库根目录内；未注入授权函数时缺省拒绝（Fail-Closed）。
- 新增端到端回归测试（缺省拒绝、授权内放行、授权外拒绝、`..` 穿越拒绝、令牌错误拒绝）；坑点沉淀于 `.context/pitfalls/mineradio-local-file-proxy-authorization.md` 并在 `AGENTS.md` 建索引。
- 本次发布上传安装器相关资产：安装包、blockmap、`latest.yml` 和 `1.2.44 -> 1.2.45` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.45`。

## v1.2.44 本地资产与桌面状态内存优化
- `v1.2.44` 继续围绕本地大曲库、长时间播放和桌面覆盖层驻留做内部内存优化，不改变 UI、布局、文案、玻璃质感、电影视觉或播放入口。
- 本地歌词原文采用精确当前对象播放租约；切歌、清空队列、迟到文件读取和缓存水合不会让旧歌曲副本重新持有长文本，释放后的 `ready` 索引摘要仍可按单曲恢复。
- 空曲库和切库后台资产任务使用令牌与队列所有权隔离；本地封面、Object URL、内嵌 Blob、范围读取字节和歌单/节奏缓存均按消费者生命周期裁剪。
- 桌面歌词、壁纸、迷你播放器和中键轮询增加窗口/进程所有权释放门禁；禁用或主窗口恢复后不保留重型载荷，锁屏期间不安排恢复任务。
- 本次发布只上传完整安装器、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.43 -> 1.2.44` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.44 本地资产与桌面状态内存优化版`。

## v1.2.43 本地音质中文档位
- `v1.2.43` 音质展示全面对标网易云中文档位，不改变 UI 布局与播放链路。
- `localAudioQualityText()` 使用 `localBitrateTierLabel()`：无损容器为无损/高解析度，有损格式最高极高，并含较高/标准/流畅。
- 音质按钮与菜单短标签中文化；缓存键加 `tier-v1` 前缀，升级后自动失效旧 kbps 文案。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.42 -> 1.2.43` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.43 本地音质中文档位优化版`。

## v1.2.42 本地导入排序 Collator 复用
- `v1.2.42` 继续降低大曲库导入时的排序开销，不改变 UI、视觉质感、导入结果顺序语义或播放入口。
- 前端 `buildLocalCoverMaps()` / `createLocalSongsFromFiles()` 复用模块级 `Intl.Collator`，与主进程 `LOCAL_LIBRARY_NAME_COMPARE` 对齐。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.41 -> 1.2.42` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.42 本地导入排序 Collator 复用优化版`。

## v1.2.41 更新候选链路与手势帧低分配优化
- `v1.2.41` 修复软件内更新镜像候选重复展开与镜像标记丢失，不改变 UI、视觉质感、手势输出或播放入口。
- 完整包和快速补丁保留结构化候选元数据；默认 3 条镜像加 GitHub 直连去重后保持 4 条，并兼容旧 manifest、URL 对象与四类镜像模板。
- 镜像候选继续受摘要校验保护，无摘要镜像不能绕过 `ensureMirrorCanBeVerified()`。
- 完整安装包与快速补丁统一使用 12 秒响应头超时和 30 秒正文空闲 watchdog；换线重置状态，成功、异常和镜像切换均清理计时器。
- 完整包异步落盘会处理部分写入、写盘失败和响应超量；本地磁盘/权限错误不再重复下载到其他镜像；快速补丁在整组校验/备份后应用，中途失败恢复原文件并清理临时文件，应用阶段错误不再切换镜像重试。
- 完整安装包边下边累计摘要，落盘后走 `verifyStreamedUpdatePayload()` 流式校验，缓存复用路径仍用 `verifyUpdateFile()`；校验读缓冲复用 1MB 块，`closeUpdateFileHandle()` 保留主错误。
- MediaPipe 手势帧复用掌心 scratch 和固定 tips 数组，掌心只计算一次并传给张开度与骨架绘制；捏合、握拳、旋转、HUD 和 Canvas 输出保持不变。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.40 -> 1.2.41` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.41 更新候选链路与手势帧低分配优化版`。

## v1.2.40 桌面歌词与更新链路低分配/抗卡死优化
- `v1.2.40` 继续降低桌面歌词和封面取色交互中的短命对象分配，不改变 UI、视觉质感、歌词输出或播放入口。
- 封面取色放大镜在打开时缓存一次 canvas JPEG/CSS 背景，`mousemove` 只更新坐标；关闭时释放 canvas 与 Base64 引用。
- `normalizeDesktopLyricText()` 按原文和 single/double 行数模式缓存最终字符串，持续高帧率同步不重复创建清洗数组。
- 快速补丁首包保持 12 秒超时，正文读取使用 30 秒空闲 watchdog，并在成功、异常和镜像切换路径清理计时器。
- 更新错误分类会归一化 `AbortError` / `TimeoutError`，并检查 Node `fetch` 的嵌套原因，避免把连接拒绝误报为 DNS 故障。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.39 -> 1.2.40` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.40 桌面歌词与更新链路低分配/抗卡死优化版`。

## v1.2.39 桌面歌词覆盖层载荷低分配优化
- `v1.2.39` 继续降低桌面歌词/壁纸覆盖层高帧率同步的短命对象分配，不改变 UI、视觉质感、歌词输出、播放入口或 3D 歌单架交互。
- 复用歌词快照、动效/播放子载荷、颜色对象、完整桌面歌词 payload 和 wallpaper payload；`beatMap` 首次发送、强制刷新、签名判重和无地图清理语义保持原样，IPC 快照取得后释放节奏图与壁纸封面引用。
- 复用对象只在当前同步调用内读取，preload 通过 `ipcRenderer.invoke` 立即序列化 payload；代码旁明确标注不能跨帧保存引用。
- 6 类关键状态及随机交错状态的旧/新载荷和签名逐项一致，确认对象身份复用且重复发送不会残留旧 `beatMap`。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.38 -> 1.2.39` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.39 桌面歌词覆盖层载荷低分配优化版`。

## v1.2.38 歌单架布局与画质 profile 低分配优化
- `v1.2.38` 继续降低 3D 歌单架刷新与画质档位查询路径的短命对象，不改变 UI、视觉质感、歌单架布局结果、播放入口或镜头交互。
- `shelfLayoutProfile()` / `shelfSettings()` 复用固定缓存；`renderQualityProfile()` 返回冻结档位常量；`renderPowerState` 就地更新。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.37 -> 1.2.38` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.38 歌单架布局与画质 profile 低分配优化版`。

## v1.2.37 舞台歌词网格 tick 低分配优化
- `v1.2.37` 继续降低舞台歌词持续显示时的每帧函数分配，不改变 UI、视觉质感、歌词输出、播放入口或 3D 歌单架交互。
- `tickStageLyricMesh()` 模块级复用，帧状态写入 `stageLyricTickCtx`；当前行与退场行仍走同一 tick 路径。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.36 -> 1.2.37` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.37 舞台歌词网格 tick 低分配优化版`。

## v1.2.36 电影节拍镜头事件池与歌词进度低分配优化
- `v1.2.36` 继续降低播放中电影节拍镜头事件、live 调度 payload 和舞台歌词进度路径的短命对象，不改变 UI、视觉质感、镜头输出、播放入口或 3D 歌单架交互。
- `beatCam.events` 使用对象池：`acquireBeatCamEvent()` / `releaseBeatCamEvent()` / `clearBeatCamEvents()` / `removeBeatCamEventAt()` / `trimBeatCamEventsFront()`；事件字段与过期语义保持不变。
- live 节拍 `scheduleBeatCamera` 与 `mergeRealtimeBeatCamera` tone 复用固定对象；帧压采样与歌词 intro/fallback 行也改为 scratch 复用。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.35 -> 1.2.36` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.36 电影节拍镜头事件池与歌词进度低分配优化版`。

## v1.2.35 实时节拍与电影画像低分配性能优化
- `v1.2.35` 继续降低播放中音频分析与电影镜头曲目画像热路径的短命对象与函数分配，不改变 UI、视觉质感、节拍识别输出、电影镜头参数、播放入口或 3D 歌单架交互。
- `processRealtimeBeatEngine()` 的指数包络跟随函数提升为模块级 `beatFollow()`，命中/未命中结果复用固定对象；公式、时间常数和 DJ/普通模式分支保持不变。
- 分析帧向 `updateCinemaTrackProfile()` 传入复用 sample，线性混合改为模块级 `mixToward()`；曲目分析 profile 使用固定常量对象，不再每帧/每次命中新建。
- 普通/DJ 模式各跑 720 帧节拍模型并覆盖 20+ 次命中，对象复用稳定；电影 profile 720 帧新旧路径状态完全一致。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.34 -> 1.2.35` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.35 实时节拍与电影画像低分配性能优化版`。

## v1.2.34 歌词光粒与更新缓存并发性能优化
- `v1.2.34` 继续降低高刷屏舞台歌词、安魂视觉和软件更新缓存复用路径的无效工作，不改变 UI、视觉质感、歌词输出、播放入口或 3D 歌单架交互。
- 歌词光粒真正不可见后不再每帧重算 132 个粒子的 396 个 Float32 坐标或请求位置缓冲上传；旋转仍连续累积，淡出与重新开启首帧按当前绝对时间完整重算。
- 主循环移除永久隐藏小封面的 transform 写入和空 Float 层调用；Home 波形复用已查询节点，音频包络函数不再在分析帧内重复创建。
- 安魂呼吸偏移与歌词镜头边界复用同步 scratch 对象；相机姿态只更新位置和朝向时，不再紧接主相机更新后重复重算投影矩阵。
- 缓存安装包校验按文件、版本、大小和摘要执行 singleflight；16 路本地并发下载请求验证为一次文件打开/哈希、一个 ready 任务，失效和异常路径结束后会清理在途记录。
- 随机状态模型覆盖光粒初始关闭、开启、淡出、跨不可见阈值和长时间关闭后重开；所有可见帧 396 个坐标及旋转逐值一致。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.33 -> 1.2.34` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.34 歌词光粒与更新缓存并发性能优化版`。

## v1.2.33 渲染空闲与更新校验性能优化
- `v1.2.33` 降低高刷屏空闲渲染、舞台歌词持续动画和完整安装包校验的 CPU、GPU 上传与内存抖动，不改变 UI、视觉质感、歌词输出、播放入口或 3D 歌单架交互。
- 涟漪纹理改为触发时标脏、活动期间同步、最后一帧清零；5,000,000 个纯空闲合成帧中，上传请求从 `5,000,000` 次降为 `1` 次，旧/新混合触发序列逐帧数据一致。
- 舞台歌词复用三组详情 profile、预解析 glow 基色和帧级 spark 颜色；星河两组 uniform 颜色只在调色板变化时重算，保留原颜色亮度下限和材质 copy 语义。
- 完整安装包改为异步固定缓冲分块单遍哈希；Electron 42 对实际 `v1.2.32` 约 `99.87MiB` 安装包三轮基准中，中位耗时约下降 `15%`，事件循环最大延迟约下降 `98%`，额外 RSS 约下降 `98%`。
- 校验链路覆盖 SHA256、SHA512 Base64/Hex、双摘要、仅大小、摘要/大小不符、文件缺失、缓存复用和镜像回退；下载任务只有校验成功后才进入 ready。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.32 -> 1.2.33` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.33 渲染空闲与更新校验性能优化版`。

## v1.2.32 歌词游标与曲库排序性能优化
- `v1.2.32` 优化播放中的歌词当前行定位和本地大曲库目录排序，不改变 UI、视觉质感、播放入口或 3D 歌单架交互。
- 舞台歌词顺序播放时只从上次游标向前推进；切歌、跳播和歌词数组变化时使用 upper-bound 二分回退，保留原 `50ms` 提前量与同时间戳语义。
- 300 行、180 秒、144Hz 合成播放验证中，歌词时间戳读取从 `2,372,940` 次降到 `52,026` 次，约减少 `45.6` 倍；`72,840` 次随机与边界定位结果和旧算法完全一致。
- 本地曲库文件名排序复用 `Intl.Collator('zh-Hans-CN', { numeric: true, sensitivity: 'base' })`；20,000 项合成基准从约 `1,680.9ms` 降到 `59.9ms`，排序结果逐项一致。
- 同步修正更新面板遗留的 `APP_VERSION = 1.2.27`，前端、服务端与构建版本统一为 `1.2.32`。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.31 -> 1.2.32` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.32 歌词游标与曲库排序性能优化版`。

## v1.2.31 播放定时器按状态休眠优化
- `v1.2.31` 将播放进度/听歌统计从永久 `280ms setInterval` 改为按真实播放状态运行的单任务自调度，不改变 UI、视觉质感、播放入口或 3D 歌单架交互。
- 暂停、结束、空队列和普通隐藏状态没有播放 tick；播放开始与恢复可见时立即重启。
- 连续 `play` / `playing` 事件不会叠加定时器；暂停、结束和空源会清理唯一任务。
- “直播后台保持”开启时隐藏播放继续使用原 `280ms` 频率，听歌统计和进度更新语义保持不变。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.30 -> 1.2.31` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.31 播放定时器按状态休眠优化版`。

## v1.2.30 长音频时长与进度刷新低抖动优化
- `v1.2.30` 修复长本地歌曲、长录音和有声内容的时长单位误判，并继续降低播放进度与 Windows Media Session 的常驻刷新开销；不改变 UI、视觉质感、播放入口或 3D 歌单架交互。
- 本地 `song.duration` 按秒处理，`durationMs` / `dt` 按毫秒处理；无效或无限时长会继续回退到有效字段。
- 进度文本只在整数秒或总时长变化时重新格式化，进度条仍按原精度平滑更新；节点重建后会强制补写当前进度和时间。
- Media Session 的 900ms 节流提前到时长、位置和播放速率读取之前，命中节流时直接返回。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.29 -> 1.2.30` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.30 长音频时长与进度刷新低抖动优化版`。

## v1.2.29 歌词绘字与进度拖动低抖动优化
- `v1.2.29` 继续围绕歌词贴图绘制、进度拖动和粒子清理做低风险性能与稳定性优化，不改变 UI、视觉质感、播放入口或 3D 歌单架交互。
- 歌词字距测量/绘制使用 Unicode code point 游标，保留 Emoji、扩展汉字和原字距输出，不再创建 `Array.from` 字符数组。
- 进度拖动只读取一次轨道布局并绑定发起指针；忽略右键和其他指针，零宽轨道、切歌竞态及捕获丢失时会安全恢复状态。
- 每轮三个拖动粒子改为单次 DOM 插入和单个清理任务，粒子数量、位置、动画时长和质感保持不变。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.28 -> 1.2.29` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.29 歌词绘字与进度拖动低抖动优化版`。

## v1.2.28 列表签名与进度热路径优化
- `v1.2.28` 继续围绕列表签名、本地音质缓存键、播放进度时间格式化和引导尾迹裁剪做低风险性能优化，不改变 UI、视觉质感、播放入口或 3D 歌单架交互。
- 歌曲副标题/本地音质缓存键、3D 歌单架 draw/rebuild 签名、队列渲染指纹、本地曲库面板签名和本地快照/记录签名改为直接字符串拼接。
- 播放进度时间格式化去掉热路径 `padStart`；引导尾迹长度与过期点改为批量 `splice` 清理。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.27 -> 1.2.28` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.28 列表签名与进度热路径优化版`。

## v1.2.27 双尺寸迷你播放器
- `v1.2.27` 在保留原 `360 × 84` 标准迷你播放器的基础上，新增独立 `268 × 58` 极简迷你播放器。
- 极简版不创建封面节点、不加载封面，保留歌曲名、歌手、上一首、播放/暂停、下一首和返回主界面。
- 设置面板与托盘菜单都可切换“标准（带封面）/ 极简（无封面）”，选择由主进程持久化。
- 标准版和极简版分别保存拖动位置；极简窗口的状态 IPC 不携带封面字段。
- 本次发布只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.26 -> 1.2.27` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.27 双尺寸迷你播放器版`。

## v1.2.26 迷你播放器稳定性修复
- `v1.2.26` 修复迷你播放器运行一段时间后被其他窗口覆盖、再次关闭主界面仍无法重新显示的问题。
- 迷你窗口显示时重新确认原生置顶状态；健康窗口只刷新 Z 序，被系统隐藏、最小化或显示器变化后自动拉回，锁屏/休眠期间暂停恢复定时器。
- 用户拖动位置会持久化并在重启后恢复，程序校正与用户移动分离，同一坐标不重复写盘。
- 播放状态同步不再重复解析歌曲和封面；IPC 返回失败会按字段失效缓存并重发，空队列和封面加载失败状态可正确恢复。
- 渲染进程首次崩溃优先重载，成功加载前再次崩溃会升级为窗口重建；旧窗口回调不会误清理新实例。
- 优化无歌词占位检测，减少 LRC/YRC/自定义歌词过滤时的临时字符串分配。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.25 -> 1.2.26` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.26 迷你播放器稳定性修复版`。

## v1.2.25 紧凑迷你播放器
- `v1.2.25` 新增可开关的紧凑迷你播放器，主窗口最小化或关闭后显示 `360 × 84` 小窗，恢复主界面时自动隐藏。
- 小窗显示当前封面、歌曲名和歌手，并提供上一首、播放/暂停、下一首与返回主界面；窗口可拖动、置顶，并在显示器变化后保持在可见工作区。
- 设置面板和托盘菜单同步提供迷你播放器开关，主进程持久化选择；关闭开关后保持原有最小化、托盘和退出行为。
- 播放控制复用现有播放器函数，元数据、封面和播放状态按字段增量同步，不新增后台轮询，避免暂停/继续时重复跨进程复制封面。
- 本次发布继续只上传安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.24 -> 1.2.25` 快速补丁；Portable ZIP 跳过。
- Release 标题使用 `Mineradio v1.2.25 紧凑迷你播放器版`。

## v1.2.24 播放与歌词后台低抖动优化
- `v1.2.24` 继续围绕本地歌词解码、播放中高频状态、偏好持久化和桌面歌词同步做低风险性能优化，不改变 UI、视觉质感、歌词效果、播放入口或 3D 歌单架交互。
- 本地歌词/文本解码复用 `TextDecoder` 缓存，乱码替换字符和 YRC 前导空白改为单次计数，减少长歌词解析时的临时数组。
- 音量拖动保持即时生效，存储写入改为停手后合并；播放会话常规保存移到空闲时段，退出时仍强制落盘，减少同步存储操作对动画帧的干扰。
- 播放图标、控制栏节点、歌曲信息和 Windows Media Session 元数据增加状态判重，连续音频事件不再重复重建相同 DOM 或系统媒体元数据。
- 当前歌曲桌面元数据、封面签名和桌面歌词 IPC 签名复用缓存/固定缓冲区，节奏图字段直接写入最终载荷，降低桌面歌词高帧率同步时的短命对象与数组分配。
- 本次发布按当前用户偏好只上传完整安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.23 -> 1.2.24` 快速补丁；Portable ZIP 本次跳过。
- Release 标题建议使用 `Mineradio v1.2.24 播放与歌词后台低抖动优化版`。

## v1.2.23 歌词解析与卡片绘字低分配优化
- `v1.2.23` 继续围绕播放中歌词加载和 3D 歌单架卡片重绘做低风险性能优化，不改变 UI、视觉质感、左侧歌单、播放控制或 3D 歌单架交互。
- LRC/YRC/自定义歌词原文按行处理改为 `forEachNewlineRow()` 单次换行扫描，保留 CRLF、尾空行、双语合并、空歌词过滤和逐字时间轴语义，减少长歌词加载时的整段行数组分配。
- 3D 歌单架卡片标题/副标题绘制从 `split('')` 改为字符游标扫描，保持原测量和换行结果，降低卡片重绘时的短命数组分配。
- 本次发布按当前用户偏好只上传完整安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.22 -> 1.2.23` 快速补丁；Portable ZIP 本次跳过。
- Release 标题建议使用 `Mineradio v1.2.23 歌词解析与卡片绘字低分配优化版`。

## v1.2.22 桌面歌词后台轮询低分配优化
- `v1.2.22` 继续围绕桌面歌词和桌面壳状态同步做低风险性能优化，不改变 UI、视觉质感、左侧歌单、播放控制或 3D 歌单架交互。
- 桌面歌词中键锁定轮询的 stdout 解析改为流式单次扫描，保留 `MMB` 触发语义和半行缓存行为，减少后台轮询小分配。
- 桌面 UI 状态补丁写入改用 `for...in` 遍历字段，保持白名单、删除空值和超大值跳过语义不变，降低连续拖动设置时的短命数组。
- 本次发布按当前用户偏好只上传完整安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.21 -> 1.2.22` 快速补丁；Portable ZIP 本次跳过。
- Release 标题建议使用 `Mineradio v1.2.22 桌面歌词后台轮询低分配优化版`。

## v1.2.21 歌词文本低分配优化
- `v1.2.21` 继续围绕播放中高频文本处理和详情页渲染做低风险性能优化，不改变 UI、视觉质感、左侧歌单、播放控制或 3D 歌单架交互。
- 舞台歌词换行从 `split/filter/slice` 临时数组改为单次扫描，保留原有英文按词、中文按字符的换行语义。
- 舞台歌词和桌面歌词的行归一化复用轻量 helper，保持空白压缩、空行过滤、最大行数和显示文案不变。
- 歌手详情页评论和热门歌曲列表改为循环拼接 HTML，减少打开详情页时的中间数组分配，按钮和点击行为不变。
- 本次发布按当前用户偏好只上传完整安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.20 -> 1.2.21` 快速补丁；Portable ZIP 本次跳过。
- Release 标题建议使用 `Mineradio v1.2.21 歌词文本低分配优化版`。

## v1.2.20 更新面板轮询低抖动优化
- `v1.2.20` 继续围绕软件内更新链路做低风险性能优化，不改变 UI、视觉质感、播放控制或 3D 歌单架交互。
- 更新面板新增内容、状态和进度签名，下载/补丁状态轮询未变化时跳过重复 DOM 文本、按钮状态和进度条写入。
- 更新下载进度值未变化时不再重复写 `width` 和 SVG ring offset，减少更新面板打开或下载时的细碎样式重算。
- 本次发布按当前用户偏好只上传完整安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.19 -> 1.2.20` 快速补丁；Portable ZIP 本次跳过。
- Release 标题建议使用 `Mineradio v1.2.20 更新面板轮询低抖动优化版`。

## v1.2.19 更新任务状态低分配优化
- `v1.2.19` 继续围绕本地播放器后台维护和软件内更新链路做低风险性能优化，不改变 UI、视觉质感、播放控制或 3D 歌单架交互。
- 更新下载/补丁状态接口改为单次扫描最新任务，不再为了轮询状态创建完整任务数组并排序。
- 更新任务裁剪只维护 8 条最新任务的小窗口，避免全量排序、`slice` 和额外回调。
- 安装包下载和快速补丁下载的任务复用判断统一走轻量 helper，保持原有状态语义。
- 本次发布按当前用户偏好只上传完整安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.18 -> 1.2.19` 快速补丁；Portable ZIP 本次跳过。
- Release 标题建议使用 `Mineradio v1.2.19 更新任务状态低分配优化版`。

## v1.2.18 本地缓存清理低分配优化
- `v1.2.18` 继续围绕本地播放器长时间运行、后台缓存清理和大曲库维护做低风险性能优化，不改变 UI、视觉质感、播放控制或 3D 歌单架交互。
- 运行时缓存统计改为直接计数，避免定期性能快照为 playlist cover、beat map 等缓存创建 key 数组。
- 本地资产内存缓存裁剪先计数再收集可删除候选，保护项不再参与排序，减少后台 trim 阶段的临时对象和查表。
- IndexedDB 缓存清理在标记删除时同步维护 id 列表，末尾不再对 drop set 做 `Object.keys()` 全量取键。
- 本次发布按当前用户偏好只上传完整安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.17 -> 1.2.18` 快速补丁；Portable ZIP 本次跳过。
- Release 标题建议使用 `Mineradio v1.2.18 本地缓存清理低分配优化版`。

## v1.2.17 本地封面缓存队列低抖动优化
- `v1.2.17` 继续围绕本地播放器长时间运行和大曲库滚动做低风险性能优化，不改变 UI、视觉质感、播放控制或 3D 歌单架交互。
- 本地封面缩略图结果缓存、缩略图生成并发缓存和封面深度缓存的队首裁剪改为 head 游标推进，避免频繁 `shift()` 带来的数组搬移。
- 歌词 fetch 小缓存裁剪同步改为游标式维护，统一同类缓存队列的低分配实现。
- 本次发布按当前用户偏好只上传完整安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.16 -> 1.2.17` 快速补丁；Portable ZIP 本次跳过。
- Release 标题建议使用 `Mineradio v1.2.17 本地封面缓存队列低抖动优化版`。

## v1.2.16 本地导入与元数据解析低分配优化

- `v1.2.16` 继续围绕本地文件导入、曲库扫描和标签元数据解析做低风险性能优化，不改变 UI、视觉质感、播放控制或 3D 歌单架交互。
- 歌词/封面匹配索引直接遍历传入文件集合，减少大文件夹导入时的重复数组复制。
- 本地资产签名、曲库文件签名和本地歌曲 key 改为直接拼接，basename 解析不再使用 `split().pop()`。
- MP3/FLAC 元数据读取复用 `TextDecoder`，ID3 文本帧 key 改为 `switch`，减少标签扫描期间的临时对象。
- 主进程本地曲库 stat worker 改为显式循环创建，避免扫描开始前额外 `Array.from` 分配。
- 本次发布按当前用户偏好只上传完整安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.15 -> 1.2.16` 快速补丁；Portable ZIP 本次跳过。
- Release 标题建议使用 `Mineradio v1.2.16 本地导入与元数据解析低分配优化版`。

## v1.2.15 本地播放器缓存与歌词低分配优化

- `v1.2.15` 继续围绕本地播放器切歌、歌词解析、节奏缓存、封面深度缓存和更新状态做低风险优化，不改变 UI、视觉质感、播放控制或 3D 歌单架交互。
- 本地库、歌单和歌手详情的整队播放改用显式循环批量克隆，减少大曲库/大歌单入队时的回调分配。
- LRC/YRC、自定义歌词和本地歌词加载路径减少 `map/filter/forEach` 中间数组，降低切歌读取长歌词时的主线程抖动。
- 本地节奏缓存打包/解包、封面深度缓存裁剪和搜索玻璃贴图变更检测改为更轻的循环路径，减少后台维护任务和搜索区域刷新时的短命对象。
- 软件内更新面板默认当前版本修正为 `1.2.15`，没有可用更新时保持显示当前版本，并改为统一前端版本常量，避免后续发布漏改旧版本号。
- 本次发布按当前用户偏好只上传完整安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.14 -> 1.2.15` 快速补丁；Portable ZIP 本次跳过。
- Release 标题建议使用 `Mineradio v1.2.15 本地播放器缓存与歌词低分配优化版`。

## v1.2.14 本地播放器低分配性能优化

- `v1.2.14` 继续围绕本地播放器启动、搜索、Home 首屏、听歌统计、IndexedDB 缓存清理和大曲库恢复做低风险性能优化，不改变 UI、视觉质感或播放交互入口。
- 本地资产缓存读取、曲库快照签名、索引 lookup 和索引同步减少中间数组与回调扫描，降低大曲库恢复和后台缓存补水时的主线程分配。
- 搜索历史、搜索结果缓存命中和 Home 首屏马赛克封面收集改为限量循环或直接复用，减少连续打开搜索和启动首屏的短命对象。
- 听歌统计结算改为单次循环合并历史并轻量拆分歌手名，降低切歌路径额外分配。
- IndexedDB 缓存清理先统计本地库文件夹最新时间再排序，避免在排序比较器中重复扫描完整记录表。
- 本次发布按当前用户偏好只上传完整安装器相关资产：安装包、blockmap、`latest.yml` 和 SHA256 校验文件；Portable ZIP 本次跳过。
- Release 标题建议使用 `Mineradio v1.2.14 本地播放器低分配性能优化版`。

## v1.2.13 播放启动与本地导入性能优化

- `v1.2.13` 继续围绕播放器启动、点歌到出声、本地搜索、3D 歌单详情和大曲库导入做低风险性能优化，不改变视觉、播放控制和歌单架交互设计。
- 本地歌曲切歌路径先设置音频源并刷新队列状态，标签元数据改为后台补齐，减少大 FLAC、冷缓存或机械硬盘下的播放启动等待。
- 3D 歌单详情打开本地库时复用原歌曲数组，只有播放入队时才克隆对象；本地歌曲可播放判断识别 `localKey`，不再只依赖在线 `id`。
- 列表热路径改为纯字符串 HTML 转义，并缓存歌曲副标题和本地音质文本，降低队列、搜索和歌单架重复格式化开销。
- 本地空搜索默认结果和大文件夹导入继续减少中间数组，封面索引与歌曲构造改用显式限量循环和单次构造。
- 本次发布按用户要求只上传完整安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.12 -> 1.2.13` 快速补丁；Portable ZIP 本次跳过。
- Release 标题建议使用 `Mineradio v1.2.13 播放启动与本地导入性能优化版`。

## v1.2.12 搜索与列表低分配优化

- `v1.2.12` 继续围绕播放器启动、搜索输入、左侧本地曲库面板和 3D 歌单架刷新做低风险性能优化，不改变视觉、播放和歌单架交互逻辑。
- 本地搜索索引文本拼接改为直接拼接字段，搜索和索引预热时不再为每首歌创建字段数组和 `filter` 回调。
- 左侧本地曲库面板可见卡片改为单次循环生成 HTML，滚动加载更多时减少 `slice/map/join` 中间数组。
- 3D 歌单架非队列数据签名改为直接采样头尾项，减少 rebuild 判断时的临时数组和回调分配。
- 本次发布按用户要求只上传完整安装器相关资产：安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.11 -> 1.2.12` 快速补丁；Portable ZIP 本次跳过。
- Release 标题建议使用 `Mineradio v1.2.12 搜索与列表低分配优化版`。

## v1.2.11 本地曲库低分配性能优化

- `v1.2.11` 继续围绕本地大曲库恢复、导入和后台封面/歌词补齐做低风险性能优化，不改变左侧歌单显示/隐藏、固定按钮和 3D 歌单架“自动隐藏 / 常驻”逻辑。
- 本地资产缓存补水改为按范围读取，分块阶段不再反复 `slice` 生成临时数组，启动恢复和大曲库导入后更少主线程分配。
- 后台资源预载候选、播放队列位置映射和排序队列改为单次循环生成，并复用同一轮候选结果，减少封面/歌词补齐启动前的重复扫描。
- 搜索结果、队列和歌单详情等列表入场动画只收集实际需要动画的前几项，避免完整 NodeList 转数组后再截断。
- 本次发布上传完整安装包、blockmap、`latest.yml`、Portable ZIP、SHA256 校验文件和 `1.2.10 -> 1.2.11` 快速补丁。
- Release 标题建议使用 `Mineradio v1.2.11 本地曲库低分配性能优化版`。

## v1.2.10 多维性能优化

- `v1.2.10` 继续围绕启动、搜索、队列、3D 歌单架和本地大曲库恢复做低风险性能优化，不改变左侧歌单显隐和 3D 歌单架常驻/自动隐藏逻辑。
- 自定义封面、自定义歌词、用户视觉存档、搜索历史和 Home 听歌画像改为按需读取或复用内存缓存，减少首屏同步 `localStorage` JSON 解析。
- 3D 歌单架队列卡片改为可见窗口懒构造，队列、搜索结果和歌单详情 HTML 改为循环拼接，降低大队列和连续搜索时的分配压力。
- 本地搜索池、搜索索引预热、曲库索引保存和曲库快照保存减少中间数组，超大曲库导入、恢复和后台刷新时主线程更稳。
- 本次发布上传完整安装包、blockmap、`latest.yml`、Portable ZIP、SHA256 校验文件和 `1.2.9 -> 1.2.10` 快速补丁。
- Release 标题建议使用 `Mineradio v1.2.10 多维性能优化版`。

## v1.2.9 启动与歌单架性能优化

- `v1.2.9` 继续优化播放器启动速度和播放中交互流畅度，重点减少首屏前同步 JSON 解析和 3D 歌单架高频命中开销。
- 本地节奏缓存和节奏偏好改为按需读取，只有打开节奏分析面板或实际读写缓存时才解析本地数据。
- 清理用户视觉存档的重复函数声明，避免后声明覆盖前声明造成维护误判，并减少前端脚本解析负担。
- 同一次指针事件内复用 Raycaster 与卡片命中结果，详情行、面板和卡片屏幕命中复用临时数组，减少高频交互期间的对象分配。
- 鼠标移动只在面板可见或确实需要时读取矩形，歌单架队列签名改为固定小范围采样，避免大队列持续播放时反复全量扫描。
- 本次发布上传完整安装包、blockmap、`latest.yml`、Portable ZIP、SHA256 校验文件和 `1.2.8 -> 1.2.9` 快速补丁。
- Release 标题建议使用 `Mineradio v1.2.9 启动与歌单架性能优化版`。

## v1.2.8 全方面性能细节优化

- `v1.2.8` 继续减少播放中卡顿和掉帧，重点优化本地搜索冷启动、后台封面/歌词补齐、桌面歌词 IPC、播放进度保存和主进程扫盘。
- 本地曲库恢复后会空闲预热搜索索引，后台素材任务会按帧压力合并进度与列表刷新，减少大曲库下连续 DOM 重绘。
- 桌面歌词和壁纸模式在压力高或后台时自动降频，正常可见播放仍保持原来的视觉灵敏度。
- 桌面壳 UI 状态备份改为短延迟合并写入，连续拖动视觉滑条或切换设置时减少 IPC 与写盘抖动，退出前会自动 flush。
- 主进程目录遍历增加定期让步，超大曲库 stat 并发更保守，降低导入和后台刷新期间的抖动。
- 本次发布上传完整安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.7 -> 1.2.8` 快速补丁；Portable ZIP 可按需跳过。
- Release 标题建议使用 `Mineradio v1.2.8 全方面性能细节优化版`。

## v1.2.7 播放器卡顿掉帧综合优化

- `v1.2.7` 继续减少播放中卡顿和掉帧，重点优化队列、本地曲库列表、歌单详情、搜索输入和后台本地素材任务。
- 列表渲染、搜索 debounce、列表动画和滚动懒加载会跟随运行时帧压力自动降载，播放界面更稳。
- 大曲库恢复和导入先显示首屏队列与播放状态，再后台分块读取封面/歌词缓存，降低启动和导入时的卡顿。
- 主进程本地库扫描对超大曲库降低 stat 并发，并定期让出事件循环，减少扫盘期间的主进程抖动。
- 本次发布上传完整安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.6 -> 1.2.7` 快速补丁；Portable ZIP 可按需跳过。
- Release 标题建议使用 `Mineradio v1.2.7 播放器卡顿掉帧综合优化版`。

## v1.2.6 播放界面掉帧保护优化

- `v1.2.6` 重点优化播放界面卡顿和掉帧，新增运行时帧压力检测，持续长帧时临时降低非核心任务密度。
- 后台封面/歌词补齐、节奏分析、封面颜色刷新、队列面板和歌单架重建会在压力期间自动让路，减少同一帧 UI/Canvas/DOM 抢占。
- 可见播放默认仍保持高刷/VSync 和既有视觉质感，只在持续掉帧时短暂限帧保护，压力恢复后自动回到原状态。
- 本次发布上传完整安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.5 -> 1.2.6` 快速补丁；Portable ZIP 可按需跳过。
- Release 标题建议使用 `Mineradio v1.2.6 播放界面掉帧保护优化版`。

## v1.2.5 封面渲染性能优化

- `v1.2.5` 重点减少队列、搜索结果和本地曲库列表里的封面重复计算，降低播放界面卡顿和掉帧。
- 封面源和封面签名会挂在歌曲对象上做轻量缓存，同一帧多处渲染不再反复处理 data URL 和字符串签名。
- 本地封面列表显示优先使用缩略图，避免大图 data URL 直接进入搜索结果、队列和曲库列表。
- 长列表增加可见性裁剪，搜索连续输入时节流入场动画，并避免普通搜索结果变化触发玻璃 SVG 贴图重算。
- 本次发布上传完整安装包、blockmap、`latest.yml`、SHA256 校验文件和 `1.2.4 -> 1.2.5` 快速补丁；Portable ZIP 可按需跳过。
- Release 标题建议使用 `Mineradio v1.2.5 封面渲染性能优化版`。

## v1.2.4 本地搜索性能优化

- `v1.2.4` 重点优化本地大曲库搜索输入时的主线程占用。
- 同一曲库和同一关键词会复用上次搜索结果，避免重复扫描。
- 当上一次搜索已经完整扫完时，继续输入更长关键词会在上次结果中增量筛选，减少连续输入时的全量遍历。
- 本次发布继续上传完整安装包、blockmap、`latest.yml`、Portable ZIP、SHA256 校验文件和 `1.2.3 -> 1.2.4` 快速补丁。
- Release 标题建议使用 `Mineradio v1.2.4 本地搜索性能优化版`。

## v1.2.3 本地曲库增量扫描优化

- `v1.2.3` 重点优化本地大曲库的重复扫描和长期缓存占用。
- 文件夹未变化时复用旧索引，只扫描新增或变更目录，减少后台刷新时的重复 `stat`。
- 启动恢复先显示已缓存曲库快照，再后台增量刷新，降低打开软件后的等待和卡顿。
- IndexedDB 增加资产缓存容量、过期时间和曲库快照数量清理，避免长时间播放和大曲库浏览后缓存持续膨胀。
- 本次发布继续上传完整安装包、blockmap、`latest.yml`、Portable ZIP 和 SHA256 校验文件。
- Release 标题建议使用 `Mineradio v1.2.3 本地曲库性能优化版`。

## v1.2.2 播放器长时间运行性能优化

- `v1.2.2` 继续优化长时间播放和大曲库浏览时的主线程与内存占用。
- 本地封面缩略图缓存改用短签名 key，并按估算字节数限制总量，避免完整 data URL 作为缓存 key 长时间驻留。
- 桌面歌词前端发送端增加统一 payload 签名，配合主进程签名判重减少重复 IPC。
- 玻璃位移图刷新合并到命名 `requestAnimationFrame`，减少控制栏和搜索区尺寸/内容变化时的重复 SVG 生成。
- 本次发布继续上传完整安装包、blockmap、`latest.yml`、Portable ZIP 和 SHA256 校验文件。
- Release 标题建议使用 `Mineradio v1.2.2 播放器性能优化版`。

## v1.2.1 播放器性能细节优化

- `v1.2.1` 延续播放器性能优化，重点降低播放界面高频刷新、桌面歌词同步和本地曲库列表重建开销。
- 桌面歌词主进程同步增加状态签名，状态未变化时不再重复向覆盖层发送 IPC，并缓存窗口透明度避免重复原生调用。
- 播放进度 UI 刷新合并到命名 `requestAnimationFrame`，减少 `timeupdate`、播放事件和定时 tick 同帧重复写 DOM。
- 本地曲库左侧列表增加 DOM 签名，当前可见歌曲未变化时跳过列表重建，改善大曲库恢复后的滚动和切换流畅度。
- 本次发布继续上传完整安装包、blockmap、`latest.yml`、Portable ZIP 和 SHA256 校验文件。
- Release 标题建议使用 `Mineradio v1.2.1 播放器性能优化版`。

## v1.2.0 播放器性能优化

- `v1.2.0` 重点优化播放器启动速度、本地曲库加载速度和大曲库恢复时的首屏流畅度。
- 主进程本地曲库扫描和快照刷新改为有上限并发读取文件元数据，减少大目录逐个 `stat` 的等待时间。
- 本地库恢复时先渲染队列并恢复播放会话，封面/歌词 IndexedDB 缓存读取延后到空闲时后台执行。
- 成功生成的本地封面缩略图会保留短期结果缓存，减少队列、搜索和歌单架之间的重复缩放。
- 本次发布继续上传完整安装包、blockmap、`latest.yml`、Portable ZIP 和 SHA256 校验文件。
- Release 标题建议使用 `Mineradio v1.2.0 播放器性能优化版`。

## v1.1.9 桌面歌词入口与播放器性能微调

- `v1.1.9` 将桌面歌词开关放到播放界面底部控制栏，用户不需要进入视觉控制台也能直接开启/关闭。
- 播放界面桌面歌词图标会与视觉控制台里的桌面歌词开关同步高亮、`aria-pressed` 和提示文本。
- 桌面覆盖层关闭时释放旧同步 key 和歌词游标，避免重开后复用过期状态。
- 本次发布继续上传完整安装包、blockmap、`latest.yml`、Portable ZIP 和 SHA256 校验文件。
- Release 标题建议使用 `Mineradio v1.1.9 桌面歌词入口优化版`。

## v1.1.8 播放器性能优化

- `v1.1.8` 优化播放器运行时性能，降低高刷屏频谱分析、队列刷新、本地库缓存和桌面覆盖层同步的主线程开销。
- 本地曲库快照和索引迁移到 IndexedDB，旧 localStorage 数据保留自动迁移回退。
- 队列面板和迷你队列刷新会合并同帧任务，并在可见内容未变化时跳过 DOM 重建。
- 本次发布需要上传完整安装包、blockmap、`latest.yml`、Portable ZIP 和 SHA256 校验文件。
- Release 标题建议使用 `Mineradio v1.1.8 播放器性能优化版`。

## v1.1.7 更新检测与下载稳定性优化

- `v1.1.7` 优化软件更新检测：自动检查复用 5 分钟缓存，并合并并发检测请求。
- 用户主动打开更新面板时会强制刷新一次，避免长时间运行后继续显示旧检测结果。
- 更新下载增加读流空闲超时；线路响应后如果长时间不传输数据，会中止当前线路并切换下一条。
- 本次发布需要上传完整安装包、blockmap、`latest.yml`、Portable ZIP 和 SHA256 校验文件。
- Release 标题建议使用 `Mineradio v1.1.7 更新稳定性优化版`。

## v1.1.6 更新入口与免安装版修复

- `v1.1.6` 修复纯本地模式下更新入口不可见的问题，更新检查延后到启动动画和本地库恢复之后执行。
- 桌面端 `window.open` 只允许打开 `https://github.com/oirge/Mineradio` 仓库链接，避免渲染层误触发任意外部协议。
- Windows 构建同时生成 NSIS 安装包和 Portable ZIP。
- 本次发布需要上传完整安装包、blockmap、`latest.yml`、Portable ZIP 和 SHA256 校验文件。
- Release 标题建议使用 `Mineradio v1.1.6 更新入口修复版`。

## v1.1.4 界面状态持久化修复

- `v1.1.4` 修复每次打开软件界面像被重置的问题。
- 重点验证：启动前从主进程 `desktop-ui-state.json` 回灌关键 localStorage 状态；已有用户配置时不再强制启动星河预览。
- Release 标题建议使用 `Mineradio v1.1.4 界面状态修复版`。

## v1.1.3 播放启动热修

- `v1.1.3` 是 `v1.1.2` 的本地播放启动热修版。
- 重点修复 `/api/local-file` 本地文件代理运行时缺少 MIME 类型解析导致音频请求 500，以及手动播放路径未传递 manual 标记的问题。
- Release 标题建议使用 `Mineradio v1.1.3 播放启动热修版`。

## v1.1.2 纯本地发布

- `v1.1.2` 是纯本地播放器版本，移除 QQ / 网易云 / 播客在线音乐链路，只保留本地音乐库、更新检查、节拍缓存和本地文件读取接口。
- 本次发布需要上传完整安装包、blockmap、`latest.yml` 和 SHA256 校验文件。
- Release 标题建议使用 `Mineradio v1.1.2 纯本地版`。
- Release 正文重点说明本地库索引、封面缩略图缓存、歌词/封面后台队列和在线遗留代码清理。

## v1.1.0 发布边界

- `v1.1.0` 是纯净安装发布版，从当前 `resources/app` 可信源码重新构建。
- 不复用旧 `dist/`、旧安装包、旧 `node_modules`、旧备份包或任何历史 packaged build。
- 不生成 `v1.0.10 -> v1.1.0` 快速补丁。
- 不把 `v1.1.0` 设置为旧版软件内更新通道的 latest；`v1.0.10` 用户需要手动下载新版安装包并纯净安装。
- GitHub Release 需要明确提示：`v1.0.10` 及更早安装包有风险，请隔离旧 `.exe` 安装包，不要继续安装或转发。
- 安装包样式继续沿用 `docs/INSTALLER_STYLE.md` 的中文极简黑白蓝格式。

## 发布前检查

- 确认 `package.json` 和 `package-lock.json` 版本号正确。
- 确认 `mineradio.update.owner/repo` 指向正式仓库。
- 确认 `.cookie`、`.qq-cookie`、`updates/`、`node_modules/`、旧 `dist/` 没有进入 git。
- 确认 README/SECURITY/CHANGELOG/Release 正文包含 `v1.0.10` 旧安装包隔离说明。
- 运行语法检查：`git diff --check`、`node --check server.js`、前端内联脚本解析。
- 运行 Git 跟踪风险残留检查，确认没有跟踪 `.exe/.dll/.scr/.bat/.cmd/.ps1/.vbs/.jse/.wsf/.hta/.xlsm` 等可执行/脚本残留。
- 从当前源码执行 `npm run build:win` 生成 Windows 安装包。
- 对新生成的安装包和当前源码执行安全扫描。
- 生成并记录新安装包 SHA256。

## GitHub Release

Release tag：

```text
v1.1.0
```

Release 标题：

```text
Mineradio v1.1.0 纯净安装版
```

建议上传资产：

- `dist/Mineradio-1.1.0-Setup.exe`
- `dist/Mineradio-1.1.0-Setup.exe.blockmap`（可选；本次不作为旧版软件内更新使用）
- `dist/Mineradio-1.1.0-SHA256SUMS.txt`

本次不要上传：

- `latest.yml`
- `v1.0.10 -> v1.1.0` 快速补丁

## 更新检测

应用会请求 GitHub Releases latest。为了避免 `v1.0.10` 旧客户端通过软件内更新直接拉到 `v1.1.0`，本次 GitHub Release 不应设为旧更新通道的 latest。

本地验证更新链路时，可以用临时 manifest：

```json
{
  "latestVersion": "1.1.0-test",
  "release": {
    "name": "Mineradio v1.1.0-test",
    "downloadUrl": "http://127.0.0.1:3144/Mineradio-1.1.0-Setup.exe",
    "notes": ["本地在线更新链路测试"]
  }
}
```

## v1.2.66 歌单详情可见行渲染低分配优化

- 3D 歌单详情页复用可见窗口时，将歌曲引用同步和条件重绘合并为单次索引循环，减少连续滚动、加载动画和曲库刷新时的回调遍历与短命闭包分配。
- 保持可见歌曲窗口、中心行判定、加载动画刷新、绘制顺序和 UI/交互语义不变；新增可见行热路径回归测试。
- 发布资产：`Mineradio-1.2.66-Setup.exe`、对应 `.blockmap`、`latest.yml`、`Mineradio-1.2.65→1.2.66.patch.json` 和 `Mineradio-1.2.66-SHA256SUMS.txt`；Portable ZIP 按既有发布流程跳过。
- 安装器大小：`104841126` 字节；快速补丁大小：`2298812` 字节；校验值以 `Mineradio-1.2.66-SHA256SUMS.txt` 为准。
- Release 标题使用 `Mineradio v1.2.66 歌单详情可见行渲染低分配优化版`，目标为 GitHub Latest Release。

## v1.2.65 本地搜索预热与空查询缓存优化

- 本地搜索候选池筛选结果直接复用给索引预热任务，避免大曲库刷新时重复遍历同一批歌曲。
- 空搜索结果按曲库签名缓存，重复打开搜索区或恢复本地库时不再反复复制最多 80 个歌曲引用；搜索排序、数量上限和结果 DOM 保持不变。
- 混合队列回归覆盖首个非本地项之前的本地歌曲保留；全量测试、版本检查、语法检查和 `git diff --check` 在构建前执行。
- 发布资产：`Mineradio-1.2.65-Setup.exe`、对应 `.blockmap`、`latest.yml`、`Mineradio-1.2.64→1.2.65.patch.json` 和 `Mineradio-1.2.65-SHA256SUMS.txt`；Portable ZIP 按既有发布流程跳过。
- 安装器大小：`104841037` 字节；快速补丁大小：`2298583` 字节；校验值以 `Mineradio-1.2.65-SHA256SUMS.txt` 为准。
- Release 标题使用 `Mineradio v1.2.65 本地搜索预热与空查询缓存优化版`，目标为 GitHub Latest Release。

## v1.2.64 本地资产缓存与封面流式读取优化

- IndexedDB 从 v2 升级到 v3，新增独立 `lyrics` store。升级过程使用 cursor 逐条迁移旧 `assets` 记录，并移除旧记录中的歌词字段，避免一次性载入全部歌词原文。
- 资产缓存写入、按需歌词水合、释放后原文合并和 IndexedDB 裁剪均按资产与歌词双 store 处理；两个 store 共用当前歌曲保护键和容量裁剪，所有事务保留完成、错误、中止结算。
- 桌面本地曲库的外置封面优先复用 `/api/local-file` 授权流 URL。URL 图片解码前设置跨源属性，缩略图和当前封面应用不再调用主进程整图 base64 读取；普通浏览器 File 仍使用原有回退路径。
- 本轮验证：全量 `node --test --test-concurrency=1` 共 `150/150` 通过；`server.js`、`desktop/main.js`、`desktop/preload.js` 语法检查通过；`git diff --check` 通过。
- 发布资产：`Mineradio-1.2.64-Setup.exe`、对应 `.blockmap`、`latest.yml`、`Mineradio-1.2.60→1.2.64.patch.json`、`Mineradio-1.2.61→1.2.64.patch.json`、`Mineradio-1.2.62→1.2.64.patch.json`、`Mineradio-1.2.63→1.2.64.patch.json` 和 `Mineradio-1.2.64-SHA256SUMS.txt`；Portable ZIP 按既有发布流程跳过。
- 安装器大小：`104840914` 字节；补丁大小依次为 `2546840`、`2394486`、`2394486`、`2297783` 字节；校验值以 `Mineradio-1.2.64-SHA256SUMS.txt` 为准。
- Release 标题使用 `Mineradio v1.2.64 本地资产缓存与封面流式读取优化版`，目标为 GitHub Latest Release。
## v1.2.67 舞台歌词与歌单架帧更新低开销优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.67`。
- 运行全量 Node 回归测试、主进程与前端内联脚本语法检查、`git diff --check` 后再构建 Windows 安装器。
- 发布资产：`Mineradio-1.2.67-Setup.exe`、对应 `.blockmap`、`latest.yml`、`Mineradio-1.2.66→1.2.67.patch.json` 和 `Mineradio-1.2.67-SHA256SUMS.txt`；Portable ZIP 按既有流程跳过。
- 安装器大小：`104841092` 字节；快速补丁大小：`2299088` 字节；校验值以 `Mineradio-1.2.67-SHA256SUMS.txt` 为准。
- 安装器 SHA256：`e346de8c5d9ae8bd6b959de8a84160ba590ee9cc126e5c6612aa7d7a238a4a6b`；blockmap：`4da7eda9e19d2a27dc05e7f4013425bb51491b8f8ae77e272108ab46a7148e8f`；快速补丁：`59b5c10bac8c910eb2d143f1db72434c922ff765bae29ee29312b609445f7597`；`latest.yml`：`b68d92e67641a1baf96379eaa7e7e223d32d3b9dcc8680c3b451c421f8a71497`。
- Release 标题使用 `Mineradio v1.2.67 舞台歌词与歌单架帧更新低开销优化版`，目标为 GitHub Latest Release。

## v1.2.71 实时节拍分析低卡顿优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.71`。
- 实时节拍分析复用主频谱分析已计算的时域 RMS，缓存频段采样桶边界，并删除持续播放中无消费者的相位误差计算；直接调用节拍引擎仍保留时域扫描回退。
- 空 Home 波形先执行已有时间节流，再查询 DOM；保持播放视觉、UI、布局、文案、玻璃质感、电影视觉、播放控制和交互语义不变。
- 新增 `tests/audio-analysis-hot-path.test.js`；完整 Node 回归测试、主进程语法检查、前端内联脚本解析和 `git diff --check` 在构建前执行。
- 当前已生成：`dist/Mineradio-1.2.71-Portable-win-x64.zip`（147491934 字节，SHA256 `8c49554192d4d11ee5e24f3c33bb48a8ff7f4df07e8c531c539c2cae29b4eee9`）和 `dist/Mineradio-1.2.70-to-1.2.71.patch.json`（2305532 字节，SHA256 `d4352b2b22417bd7feafc9a5da98566ea64291d2d0250be6fb84ee8e6cba0d93`）。
- NSIS 完整安装器连续构建未产出 `Setup.exe`、`.blockmap` 或 `latest.yml`，本轮不创建 GitHub Latest Release，避免发布不可用的更新元数据；安装器构建链恢复后再补齐正式发布资产。

## v1.2.70 队列可见行快照复用低卡顿优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.70`。
- 队列面板与底部迷你队列复用同一轮可见行快照，避免签名和 HTML 生成重复读取副标题、封面、喜欢状态等字段；保持排序、当前高亮、懒加载、文案与交互语义不变。
- 新增 `tests/queue-render-hot-path.test.js`；完整 Node 回归测试、前端内联脚本解析和 `git diff --check` 在构建前执行。
- 发布资产：`Mineradio-1.2.70-Setup.exe`、对应 `.blockmap`、`latest.yml`、`Mineradio-1.2.69→1.2.70.patch.json` 和 `Mineradio-1.2.70-SHA256SUMS.txt`；Portable ZIP 按既有发布流程跳过。
- 安装器大小：`104758713` 字节；快速补丁大小：`2302429` 字节；校验值以 `Mineradio-1.2.70-SHA256SUMS.txt` 为准。
- 安装器 SHA256：`1883a7f74c592af9f74372154466ae216e7e48e2c6eaa61f1c983293ac0e7af5`；blockmap：`3ab785de3acec0d8f3dc7f45b236893aecac67b96826008b65b88ccb66fab971`；快速补丁：`50b1e86806d57b537e238d4730eecfa5eedeaf47ab4f17df021cc5fc1eabfa33`；`latest.yml`：`8c01f7b36989dc3bda1a036305cfed47f31d8f2cbfb1aa4b468e3b6f749a0ef6`。
- Release 标题使用 `Mineradio v1.2.70 队列可见行快照复用低卡顿优化版`，目标为 GitHub Latest Release。

## v1.2.69 Home 首屏快照复用低分配优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.69`。
- `renderHomeDiscover()` 将同一轮已计算的本地歌曲池和听歌统计摘要传给 `renderHomeTiles()`，避免 Home 卡片渲染重复扫描曲库与统计记录；保持卡片顺序、封面、文案、布局和交互语义不变。
- 新增/扩展 `tests/frame-hot-path.test.js`，锁定 Home 刷新只计算一次歌曲池和听歌统计摘要。
- 发布资产：`Mineradio-1.2.69-Setup.exe`、对应 `.blockmap`、`latest.yml`、`Mineradio-1.2.68→1.2.69.patch.json` 和 `Mineradio-1.2.69-SHA256SUMS.txt`；Portable ZIP 按既有发布流程跳过。
- 安装器大小：`104841228` 字节；快速补丁大小：`2299420` 字节；校验值以 `Mineradio-1.2.69-SHA256SUMS.txt` 为准。
- 安装器 SHA256：`9f7fc7b532dc267fac165ea02936314d100a9433cfcb1470648ba56e7ce9de13`；blockmap：`053644d4779bd3453fdb7dc6e4d859137c3ad248fac22e60cf0af602b1077a2e`；快速补丁：`00326da00858ac1b7e2596832daf4ae6b22de9e077430de064b944728b42ed2e`；`latest.yml`：`6e60ef5b8e479eacf5ea3caf146e02894de7c1caaa83f59b70cf164faf837bad`。
- Release 标题使用 `Mineradio v1.2.69 Home 首屏快照复用低分配优化版`，目标为 GitHub Latest Release。

## v1.2.68 3D 歌单架卡片帧状态复用优化

- 更新 `package.json`、`package-lock.json` 和前端 `APP_VERSION` 为 `1.2.68`。
- `placeCard()` 直接复用 `shelfManager.update()` 帧头缓存的内容打开状态和常驻显示状态，减少可见卡片循环中的重复状态查询；保持卡片布局、层级、透明度、详情遮罩、UI 和交互语义不变。
- 新增/扩展 `tests/frame-hot-path.test.js`，锁定歌单架帧状态只查询一次且卡片布局函数不再重复查询。
- 发布资产：`Mineradio-1.2.68-Setup.exe`、对应 `.blockmap`、`latest.yml`、`Mineradio-1.2.67→1.2.68.patch.json` 和 `Mineradio-1.2.68-SHA256SUMS.txt`；Portable ZIP 按既有发布流程跳过。
- 安装器大小：`104841201` 字节；快速补丁大小：`2299236` 字节；校验值以 `Mineradio-1.2.68-SHA256SUMS.txt` 为准。
- 安装器 SHA256：`213e23771c5e8cec0892fb5131809f019a2f9b31ee51ce3753d50f71624f45f3`；blockmap：`67dd719758cef577034bd7281341d4074753f9e12179e8a6b216d9c1ed497a76`；快速补丁：`656e1d7d5a3cbfc0e32a4fb5950470e58a633924b5211771145e2a298807f9cb`；`latest.yml`：`3b1bf61c6ef116d70fc344d2bd5b236fee8019d1ea2c8c90dd797d8118b82fae`。
- Release 标题使用 `Mineradio v1.2.68 3D 歌单架卡片帧状态复用优化版`，目标为 GitHub Latest Release。
