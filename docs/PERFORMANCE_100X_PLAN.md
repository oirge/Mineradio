# Mineradio 性能评估与 100 倍优化方案

**建议优先验证已索引曲库的单曲变更延迟。** 在 1 万首曲库中改写一首，现有流程只重新查询 1 个文件的属性，仍然枚举整棵目录树，向 SQLite 提交 1 万次文件行更新。监控回调到文件表同步完成的实测中位数为 **2,523.91 ms**。这个阶段达到 100 倍需要压到 **25.24 ms**。仅枚举整棵树就用了 **79.42 ms**。

本方案优先评估已索引曲库中少量文件变化后，播放器提供正确、可操作且可恢复结果的延迟。100 倍目前是待检验的目标。整机资源、功能等价和端到端延迟都需要打包版对照验证。

| 立项判断 | 依据 | 决策 |
| --- | --- | --- |
| 优先验证单曲变更 | 两次固定等待和多次整库处理同时存在 | 先验证文件写完和事件完整性，再决定局部更新的适用范围 |
| 适合独立试验的局部优化 | 一万首完整标签同步在独立队列中有 144 倍的局部对照差异，桌面歌词的一种负载有 142 倍的消息体积差异 | 各自核对行为与资源，单独报告收益 |
| 整机、冷启动或全量导入提升 100 倍 | 启动有固定确认时间，首次导入必须发现文件，播放和显示有物理时间约束 | 分场景计时，按同一完成条件验收 |

## 1. 先定义完成条件

基线为 Windows 版 Mineradio v2.9.9，提交 `0941cefeae7d`。主场景是已完成索引、热缓存、一个根目录下 100 个专辑各 100 首，已存在的音频文件在同一路径被改写。新增、删除、移动、批量导入和断连分别测量，另按实际事件分布汇总。不能从汇总中剔除慢速回退。

| 时间点 | 计时方法 | 本轮证据 |
| --- | --- | --- |
| 文件变化 | 由外部写入器记录写入开始、最后写入完成及关闭文件的时刻，额外记录首次系统通知 | 写入实际发生，系统通知由注入替代 |
| 文件表更新 | 从首次监控回调到文件行、根信息提交并返回成功 | 已测当前版本，含两层调度 |
| 用户可用 | 从写入完成到正确结果首次呈现、可搜索和操作，且重启能恢复。对有可见标签变化的歌曲核验新标题与目标文件 | 需真实打包版测量。用首个正确呈现和必要提交中较晚的时间作为终点 |
| 完整完成 | 从写入完成到所需的完整性核验、歌词、封面、标签索引及补偿任务都结束 | 需连同资源计数测量。若仍有决定结果正确性的核验待处理，前面的显示只能算预览 |

建议按用户可用延迟的 p50 与 p95 分别比较同分位数的基线和候选版，目标均为 100 倍。记录 p99、最慢样本、全流程完成时间和失败率。文件表的 25.24 ms 是定位瓶颈的阶段预算，用户可用的预算由打包版同口径基线除以 100 得出。

## 2. 实测瓶颈

### 改一首歌，工作量仍随整库增长

| 处理 | 现有行为与实测中位数 | 代码依据 |
| --- | --- | --- |
| 监控器 | 防抖 900 ms，最长合并等待 4.5 s。单次变更实测等待 906.38 ms | [监控器](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/local-library-watcher.js#L9) |
| 主进程转发和渲染器 | 转发上限 64 条，超出标记溢出。渲染器再等 700 ms，实测 710.25 ms | [主进程转发](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/main.js#L1162) · [渲染器调度](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/app.js#L39734) |
| 扫描与保存 | 读回根快照，逐目录枚举和排序，复用未变文件属性，再构造完整结果。含写库共 901.41 ms | [快照选择](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/main.js#L844) · [增量扫描](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/main.js#L754) |
| 其中 SQLite 同步 | 1 万行逐行 UPSERT，重建目录记录，清理旧行，更新根摘要。`syncRoot` 用时 314.99 ms，已包含在上行 | [整根保存](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/local-library-store.js#L578) |
| 后续界面和索引 | 先把整根结果转成歌曲再求差异，安排整根索引摘要计算和后台重排。这部分在上述 2,523.91 ms 计时终点之后 | [应用差异](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/app.js#L39556) · [后台重排](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/app.js#L39635) · [索引摘要](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/app.js#L38428) |

一次预热，随后 5 次改写实测范围 2,437–2,660 ms。各阶段独立取中位数，存在嵌套，不能逐列相加。另做新增、跨目录改名、删除各一次，分别重新查询 101、201、100 个文件的属性，耗时约 2.60、2.46、2.55 s。一次改 64 个文件复核 64 个，65 个触发 1 万个文件全量复核，单次耗时分别约 2.36 和 2.24 s。能确认工作量在边界发生跳变，耗时差异需要更多样本。每步核对路径和数量，结束后按顺序与强制全扫逐项比对路径、大小和修改时间，结果一致。

### 规模对照

同一临时曲库逐步扩容。各规模预热 1 次，交替运行 5 轮。下表单位为 ms，扫描列含 SQLite 同步，计时起点为扫描函数入口。

| 曲目数 | 强制完整扫描 | 传入一条路径提示，文件未改 | 无变化增量扫描 | 全量读出快照和索引，JSON 编码再解析 |
| ---: | ---: | ---: | ---: | ---: |
| 1,000 | 89.4 | 97.8 | 96.7 | 34.1 |
| 5,000 | 431.2 | 419.3 | 565.3 | 224.4 |
| 10,000 | 697.4 | 833.3 | 1,162.0 | 397.7 |

1 万首的快照与索引 JSON 共 18,875,104 字节。此数衡量数据构造与编码规模，Electron 实际跨进程传输需独立采样。三种扫描随规模增长都变慢，文件属性复用的收益受全量读写和对象构造限制。五轮热缓存结果不足以判断哪一种扫描策略在所有磁盘上更快。[整根读取](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/local-library-store.js#L673) · [构造快照与索引](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/main.js#L1078)

### 局部处理有多快

- 用生产目录枚举函数，预热 3 轮，再交替测 21 轮。枚举一个 100 首目录中位数为 0.611 ms，枚举整个 1 万首根为 79.422 ms，局部差异约 130 倍。所有文件集中在同一目录时，枚举一个目录也要读完 1 万项。[目录枚举](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/main.js#L668)
- 在已有 1 万行的 SQLite 库中，逐次改写不同文件。计时含单文件属性查询、生产记录构造、按唯一索引读行、使用现有 UPSERT 更新一行并提交。20 次预热后测 200 次，p50 为 0.3021 ms，p95 为 0.4249 ms，p99 为 1.3034 ms，最大值为 124.6877 ms。核对了文件大小、顺序、旧标签失效和总数。最慢样本原因待定位。[唯一索引](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/local-library-store.js#L306) · [指纹规则](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/local-library-store.js#L357)
- 单行实验省去了根摘要、变更完整性、文件稳定性、关联资产、进程通信和界面工作。0.30 ms 仅描述其中一小段。最慢样本已经超过 25.24 ms，尾延迟需单独验收。

## 3. 收益预算和停止条件

以 2,523.91 ms 为示例。若一段工作占总时间的比例是 f，即使把这段工作压到零，整体也至多加速 1 ÷ (1 − f) 倍。要达到 100 倍，剩余全部工作必须在原时长的 1% 内完成。

| 假设场景 | 该阶段约可达到的倍数 |
| --- | ---: |
| 仅将整根数据库同步成本降至零 | 1.14× |
| 将扫描和保存都降至零，保留两次等待 | 1.56× |
| 两次等待都降至零，保留当前扫描和保存 | 2.80× |
| 同口径总耗时做到 200 / 100 / 50 / 25 ms | 12.6× / 25.2× / 50.5× / 101.0× |

以上是按中位数估算的情景，实际结果由同机 A/B 给出。若单独考核扫描入口到保存返回，901.41 ms 的百倍预算只有 9.01 ms。

**回退率决定混合负载的平均值。** 假设局部路径固定用 10 ms，回退固定用 2,523.91 ms，回退比例为 q，则模型均值为 `10 + 2,513.91 × q` ms。要低于 25.24 ms，q 最多约 0.61%。即使 99% 的事件命中局部路径，模型均值仍有 35.14 ms，约 71.8 倍。这里把两类耗时设为常数演示敏感性，真实均值须按原始样本和真实事件占比重算。p95 与 p99 直接从样本计算。

**立项分界**　若目标平台无法提供可靠的文件完成信号和连续变更依据，并且完成前必须全树核验，当前遍历成本已超预算。此时应报告完整核验的实测上限和局部成果，据此判断 100 倍目标在该场景下不可行。

## 4. 建议的架构改动顺序

### 第一步　证明哪些工作可以安全跳过

以一次已验证的完整快照为起点。先记录真实 Windows 通知、文件写入和关闭、回退原因、根目录和会话代次。对照文件系统真值测出单曲改写、连续写入、原子替换、改名、丢事件和断连的比例。单凭 `fs.watch`、目录修改时间或文件总数，无法证明所有变化都被观察到了。例如，监控器只上报 A 曲被修改时，B 曲可能仍在原处，也可能已被删除并且删除通知丢失。只查询 A 无法区分这两种结果。

先评估在现有权限和资源内能否证明变更范围与写入结束。可比较应用自己完成的写入、可用的操作系统连续变更记录与普通外部拷贝三种情形。任何证据断裂都回到已有校验流程，并将其计入延迟和资源。单次写完以后没有再次变化、隔几毫秒属性相同等启发式条件只能用来调度复查。

### 第二步　让一次已确认的修改只影响相关数据

1. **统一合并事件。** 主进程按曲库根合并、去重并沿用同根串行队列。已确认稳定的事件直接调度，密集写入和半写文件保留合并、最长等待和复核。监控器可收集 512 条，转发只保留 64 条。分别记录转发裁剪和真实监控溢出。主进程可先消费已经收齐的路径，真实溢出触发全面核验。[监控器](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/local-library-watcher.js#L158) · [同根扫描队列](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/main.js#L828)
2. **先覆盖同路径改写。** 按 `(root_id, rel_path)` 查询已有文件，检查根授权、会话版本、旧指纹与顺序。确认关联的同名歌词、封面、共享资源和受影响歌曲。将工作量控制在变更文件及其关联对象范围。共享封面影响整个专辑时，整张专辑都要更新。
3. **差量写入使用独立事务。** 复用现有指纹失效规则与队列。提交文件行、受影响目录信息、计数和根摘要，保留原 `sort_index`。在最大修改时间回退、旧行缺失或摘要无法可靠更新时重新计算或回退。完整扫描以 `seen_at` 删除本轮未见行，单曲结果传给 `syncRoot` 会误删其他歌曲。局部更新需独立保留上次完整核验时间，避免刷新快照时间导致现有 12 小时过期检查被无限推迟。旧快照不完整、扫描截断、权限变化或设备离线时保护已有数据。[清理和根摘要](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/local-library-store.js#L624) · [旧快照完整性](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/local-library-store.js#L682) · [快照有效期](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/main.js#L758)
4. **让渲染器知道收到的是一条修改。** 在响应中显式区分完整快照和差量，携带根、基线版本、提交版本和明确变更。渲染器在代次相符时复用原有歌曲接管、资源释放及当前播放保护逻辑。现有 `applyLocalLibraryAutoSync` 会从完整列表推断删除，直接传入一首会误判其他行。版本跳跃、迟到和重发需要去重或重新载入已提交的状态。[歌曲接管](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/app.js#L39385) · [完整列表处理](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/app.js#L39556)
5. **把差量传递到最后一步。** 复用单曲索引保存和现有视图查找逻辑。保留其他歌曲未完成的解析任务、当前播放对象、独立队列副本和正在预载的下一首。检查切库后晚到结果、同名文件、歌词原文唯一持有者和封面对象 URL 生命周期。现有后台入口会替换整个队列，差量应合并待办并保留取消语义。[单曲索引](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/app.js#L38490) · [后台任务](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/app.js#L39645)

首轮将新增、删除、目录操作、跨根移动和无法确定顺序的修改交给已有可靠路径。它们涉及重排和删除证明，待独立核对后再扩大覆盖范围。复用现有 SQLite 和 Electron 接口，避免第二份常驻曲库、额外进程和更高并发。出现错误时事务回滚，提交成功但未传达到界面时按已提交版本恢复。每个阶段都能单独退回当前行为。

## 5. 其他能力的收益与边界

### 队列和后台解析

在无头 Chromium 内调用生产函数，暂停主 WebGL 场景，用合成 Windows 路径构造 1 万首歌曲。每首完整标签同步一次，一轮预热后交替运行 5 轮。独立队列校验了标题和元数据状态。

| 视图关系 | 逐首同步 | 现有批量函数，首批 72、随后每批 128 | 整批对照 | 逐首与分批差异 |
| --- | ---: | ---: | ---: | ---: |
| 曲库与队列共用同一数组 | 2,846.6 ms | 49.3 ms | 4.1 ms | 57.7× |
| 队列是等长的独立歌曲副本 | 14,038.4 ms | 97.2 ms | 5.6 ms | 144.4× |

逐首同步会遍历所有视图寻找同键副本。当 1 万首每首触发两次同步且只有一个数组时，约访问 2 亿个数组位置。热恢复已经按块同步。冷导入可先验证同一对象且键唯一的场景能否省去搜索，再让已完成标签的同步复用有界批处理。重复键、部分标签、当前歌词持有权、视图更新时序和取消语义都需要逐项对照。整批结果仅用于估算重复遍历的成本。[逐首同步](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/app.js#L16362) · [批量同步](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/app.js#L16477) · [队列关系](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/app.js#L38966)

**大幅减少同步时间，后台完成时间仍可能几乎不变。** 1 万首中 9,968 首已就绪，另外 32 首使用 1 秒静音 WAV，在空闲无播放环境实际跑完后台流程，三次耗时 14.170、9.736、9.247 s。9.736 s 这一轮中，64 次 `yieldToIdle` 等待合计 9.196 s，约 94.5%，字段同步仅 66.8 ms。单独消除同步耗时的整体上限约 1.007 倍。等待包含对交互和播放的保护。可试验在一次仍有余量的空闲期内串行处理多首，每次异步返回都检查取消、输入和播放压力，当前曲仍有优先权。[让出主线程](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/app.js#L16761) · [逐首后台处理](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/app.js#L16828)

### 桌面歌词

模拟 180 s、每秒 20 次连续进度更新，节奏图含 360 个镜头事件、720 个脉冲事件。调用生产打包、缓存合并、发送及接收逻辑，替代窗口传输。上游仅带图一次，合并后的下游消息带图 3,600 次。接收端处理耗时交替对照测 7 轮。

| 合成场景 | 原消息 JSON 总量 | 仅首包带图 | 消息体积差异 |
| --- | ---: | ---: | ---: |
| 含 9,000 个人声采样点 | 385.596 MiB | 2.712 MiB | 142.2× |
| 无人声采样点 | 200.081 MiB | 2.660 MiB | 75.2× |

建议主进程保留恢复所需的完整快照，按窗口和版本发送图变化。接收端复用已展开事件，并显式保留原有游标重置行为。需验证显式清空、同键强制换图、短距离倒拖、跳播、窗口重建、DJ、节拍、镜头和发光。该功能默认关闭，实际消息速率受节流和签名影响。JSON 体积是负载代理值，真实 IPC 字节数、CPU 和呈现时间另测。[状态合并](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/desktop-overlay-state-cache.js#L36) · [发送完整状态](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/main.js#L3108) · [接收与游标](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/desktop-lyrics.html#L601)

### 启动、容量、渲染和导出

- **启动到播放。** 历史 Windows 打包版 5,000 首单目录从进程启动到播放确认的中位数为 1,914.2 ms。按这个历史数值计算，百倍预算 19.14 ms 已小于脚本要求的 25 ms 媒体时间推进量，按 1 倍速连续播放无法满足。当前版本应单测首次可交互、首次媒体推进、完整队列就绪和后台完成。已有可靠索引时可优先取得目标曲，验证自动播放、随机顺序、切歌与恢复位置。[历史测量](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/docs/STARTUP_PERFORMANCE.md#L53) · [播放确认](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/scripts/measure-native-startup.py#L248) · [多根恢复](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/app.js#L38680)
- **曲库容量。** 单根扫描访问上限为 60,000 个目录项，目录、歌词、封面也占名额。从 1 万首提升至 100 万首需要重新设计流式枚举、分页查询和按需构造对象。先测每首新增的持久空间和峰值内存，固定资源下的可用容量尚待确定。[扫描上限](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/main.js#L495) · [访问计数](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/desktop/main.js#L695)
- **渲染稳定性。** 动画时间步先截到 50 ms 再传给统计函数，最差帧 54 和 88 ms 两个阈值在这条路径上无法触发。FPS 和长帧比例另有计算。先从外部记录原始帧间隔、实际呈现与目标刷新率，回放 54、88、200 ms 停顿，核对音频连续性和画质。[时间步](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/app.js#L48670) · [采样](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/app.js#L48605) · [阈值](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/public/app.js#L3500)
- **视频导出。** 现有流程先实时录制再转固定帧率。只优化后处理时，理论加速上限为总时长除以实时录制时长。若另行评估离线输出，必须验证逐帧画面、原音轨、音画时间戳、末帧覆盖和取消清理。本轮仅查阅此路径。[导出实现记录](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/.context/pitfalls/mineradio-video-export-cfr.md#L11)

## 6. 可复核的验收计划

### 本次环境与复测方法

Windows，Intel Core i5-10400F，Node 24.18.0，Chromium 148.0.7778.96，无头测试使用 SwiftShader。开发依赖声明的 Electron 版本为 45.7.0。仅使用隔离的临时数据和测试音频。原生 `fs.watch` 在本机独立 Node 探针中首次收到事件时触发 libuv `fs-event.c:72` 断言，进程退出。该现象需要在打包应用复核，现有证据仅覆盖这个探针环境。仓库原生启动脚本限定 GitHub 托管的 Windows runner。[运行条件](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/scripts/measure-native-startup.py#L275)

本次专项测量通过标准输入临时调用现有生产函数。下列步骤描述复测输入、计时边界和校验点，仓库现有测试覆盖的是功能基线。

1. 在临时目录建 SQLite 和 100 个目录，每目录写 100 个可读的单声道 8 kHz、16 位 PCM 静音 WAV，44 字节文件头加 160 字节数据。调用 `scanLocalMusicFolder` 强制全扫并用 `saveIndexRecords` 写入 1 万条索引，确认快照完整。保持生产 WAL、NORMAL 同步级别。
2. 为 `createLocalLibraryWatcher` 注入 `fs.watch` 回调，把主窗口发送函数接到 `handleLocalLibraryWatchChanged`，扫描桥直接调用生产扫描入口。实际把 204 字节 WAV 改写成 212 字节并同步更新文件头，用相对路径发出一次 change。记录回调、广播、进入扫描、进入与退出 `syncRoot`、扫描返回成功各自的高精度时钟值。两个定时器真实运行。跳过 OS 派发、真实 Electron IPC 和 UI 应用。预热一次后每次换一首，串行测五次。
3. 行事务对照使用相同结构的独立曲库。每次改写后从 `statLocalLibraryFiles` 开始计时，构造记录、事务内按根和相对路径读取旧行、沿用原排序和扫描标志、执行生产 `FILE_UPSERT_SQL`，在提交返回时停止。事务外检查 `index_updated_at` 从正数变为 0 及无关行有效性。对目录枚举和全库扫描分开计时。每个试验完成后移除对应临时库。
4. 浏览器使用构造的逻辑曲库进行重复视图测量，后台预载另用真实 WAV 文件对象。桌面歌词基准在进程内模拟消息接收。完整播放器的操作系统通知、进程通信、硬件 GPU、用户真实媒体分布、整棵进程树占用均需另测。

### 已通过的现有测试

| 基线检查 | 结果及用途 |
| --- | --- |
| Node 曲库和桌面歌词专项 | 11 个文件，106 项通过。覆盖监控、溢出、截断、存储、桥接、自动同步、多根、取消与窗口归属 |
| Folia 宿主 | 27 项通过。开启性能用例，5 万首取 50 页约 611 ms，1 万收藏取 10 页约 290 ms，交替检索 24 页约 193 ms。为一次宿主运行记录 |
| [浏览器性能检查脚本](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/scripts/verify-player-performance.py) | 15 项通过。1 万个逻辑曲目共用测试音频，隐藏队列连续 36 次刷新零快照、零 DOM 写入，舞台构建 11 张卡片，6 张可见。虚拟列表已限制常见的离屏工作 |
| [浏览器启动检查脚本](https://github.com/oirge/Mineradio/blob/0941cefeae7d8e5fee74919ce9d64609c391b51b/scripts/verify-player-startup.py) | 10 项通过。两个界面均能启动、播放 WAV、暂停恢复并共享音频对象。含人为注入的启动延迟，只用于行为验收 |

从仓库目录运行以下 PowerShell 命令可复查现有测试。浏览器报告为本地测试生成物，再次运行会刷新。

```powershell
$baselineTestFiles = @(
    'tests/local-library-watcher.test.js'
    'tests/local-library-watch-wiring.test.js'
    'tests/local-library-incremental-truncation.test.js'
    'tests/local-library-sqlite-store.test.js'
    'tests/local-library-db-bridge.test.js'
    'tests/local-library-auto-sync.test.js'
    'tests/local-library-multi-root.test.js'
    'tests/local-library-background-cancellation.test.js'
    'tests/desktop-overlay-state-cache.test.js'
    'tests/desktop-lyrics-sync-rate.test.js'
    'tests/desktop-overlay-window-ownership.test.js'
)
node --test --test-concurrency=1 @baselineTestFiles
$env:FOLIA_PERF_BENCH = '1'
node --test tests/folia-host-performance.test.js
python scripts/verify-browser-ui.py --suite performance
python scripts/verify-browser-ui.py --suite startup
```

### 实施后的验收门槛

| 条件 | 操作与通过标准 |
| --- | --- |
| 同口径速度 | 在同一台 Windows 机器上交错运行基线与候选打包版。控制硬件、功耗策略、分辨率、音频设备、曲库副本和前台负载。冷启动与热缓存分别统计。先预热，主场景每版至少 100 次，判断 p99 时扩至千次级。保存原始样本、各分位数、极值和配对重采样的 95% 置信区间。主张 100 倍时，预先选定的 p50 和 p95 提速区间下界均须达标 |
| 真实负载 | 区分 1 千、5 千、1 万、上限附近，单个大目录、分散专辑及多根。覆盖空闲、播放、连续切歌、拖动、搜索、两套界面与桌面歌词。记录每类事件占比、回退率、积压、清空队列所需时间及后台总成本 |
| 结果等价 | 对照外部写入清单、独立强制全扫及重启后结果。逐条核对路径、顺序、文件大小、修改时间、指纹、根摘要、计数、可搜索标签、歌词与共享封面。加入同大小同时间戳替换样本，用真实内容核对，避免两个实现共享同一盲点。要求零漏项、零误删、零串根 |
| 稳定与恢复 | 测 1、32、64、65、512、513 条变更，模拟慢拷贝、目录改名、重复和丢事件、监控重连、权限变化、设备断开、切库、旧版快照、数据库异常、提交前后退出和重启。核对最终收敛、在途取消、自动播放一次、当前曲不断播，记录错误和尾延迟 |
| 资源与画质 | 从事件前到后台完全收敛，并在相同持续负载下测整棵进程树的累计 CPU 时间、峰值 CPU、私有提交量、工作集、GPU 时间和显存、磁盘 I/O 与持久存储。相同画质和目标帧率下核对原始帧间隔、实际呈现、输入延迟、音频欠载、歌词同步和首次打开其他界面的耗时。用基线重复实验校准噪声，有增长或证据不足均列为待验证 |
| 可维护性 | 保留同一份授权、指纹、排序、关联资源和歌曲接管规则。完整快照与差量响应可明确区分。每个新增分支均有可复现的触发样例和回退测试，旧数据可恢复。现有测试与补充故障场景全部通过 |

**建议先做的决定**　先在打包版上重建从文件写完到结果可用的基线，并确认哪些事件可以可靠地局部提交。若条件成立，再依次验证事件合并、单曲事务和渲染差量，逐项报告新增收益与资源变化。若可靠性或资源门槛无法满足，应保留完整核验，按实际达成倍数评估方案。
