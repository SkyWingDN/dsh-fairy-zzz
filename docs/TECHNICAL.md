# dsh-fairy-zzz 插件技术说明（v2.3.1）

> 目标读者：**没有参与过本项目、但要继续维护或修改这个插件的人 / AI 智能体**。读完这篇文档，应该能独立定位代码、改功能、打版本、发布到 GitHub，并复现验证。
> 最后更新：2027-01-01，对应版本 v2.3.1。v2.3.1 修复 `/fairy-zzz/usage` 的电费统计：补算 `compaction/summary` 独立摘要调用、按官方 `tokenUsage` 投影的替换槽计入 `assistant/attempt` 流内 usage 与 `assistant/message` 流内回退、seeded fork 丢弃继承前缀、`turn` 只取主会话；同时按国办发明电〔2026〕10 号补齐 2027 年法定节假日表、修复长假换档倒计时误报（`nextPeakFlip` 搜索上限 7→16 天）、`/usage?diag=1` 增加 `holidayYears` / `holidayTableCoversCurrentYear`（见 §11.1 / §12.3 / §19 2.3.1）。v2.3.0 适配 DSH 0.4.0-rc.1：`engines.dsh` 升至 `^0.4.0-rc.1`，client `inject` 的关联服务键迁移为 `remote:account` / `remote:pluginManager`（属性访问仍为点号），locale 词典注册键改为 `zh` / `en`，账户接口客户端版本号改读 `window.__DSH_BOOT__.release.version`；其余 Host / Client API 表面经 0.4.0-rc.1 源码核实不变，`index.js` 无功能改动（见 §19）。v2.2.9 不改变运行时逻辑：确认 DSH 0.3.0-rc.5 兼容、声明 `engines.dsh`，并补充 Windows 适用系统说明与 MITNC-1.0 分层许可。v2.2.8 仅更新 README 截图 / 文档，无功能改动（见 §19）。v2.2.7 适配 DSH 0.3.x 侧栏结构并修复三处问题：电费坞改为侧栏页脚流内 seat（不再 fixed 叠层，§22.12.1）；眼徽 SVG 渐变 / clipPath id 按注入位置隔离，修 Win+左/右吸附后蓝底丢失（§22.12.2）；`measureOnce` 在侧栏收起为 0 宽时不再跳过默认落位，修吸附后双击右键复位失效（§22.12.3）。另见 §19、§22.12。v2.2.6 在设置页恢复「重播开场动画」按钮：点击后先收起宿主设置弹窗（portal z-index 1000，皮肤层在 frame 内 z-index 20，不收起会被遮罩挡住），120ms 后发 `fz3:replay-boot` 事件；`FairySkin` 监听后清 `BOOT_DATE_KEY`、`markBootPlayed(false)` 并回 boot 相，播完按 boot → greet → dock 原流程回主界面。另兼容宿主设置账户页 CSS-module 新哈希 `_7lc4_a`（旧 `_6qcDqa` 保留），修青柠主按钮白字（见 §19、§22.11）。v2.2.5 把开场动画从「重播」按钮改成开关：`BOOT_ENABLED_KEY` 控制是否播放，开启且 `BOOT_DATE_KEY` 不是本机当天时进入 boot 相，否则直接进 greet；关闭再开启会清掉当天记录，下一次打开重新播放。`BootStage` 右下角新增 `SKIP ▸`（`.fz3-boot-skip`，z-index 4），点击走 `finish()` → 640ms 淡出 → 欢迎页；欢迎页不受开关影响，仍按原逻辑自动进主界面（见 §19、§22.10）。v2.2.4 修分屏窄窗浮层遮挡：宿主侧栏收成窄条（Windows 分屏，实测 853 CSS px 下 `[class*="_sidebarCol"]` 只剩 56px）时，插件的侧栏字标、副标题、「可更新」胶囊与电费坞仍按展开态固定绘制，压住会话标题栏和输入框；`FairySkin` 新增侧栏探测（`ResizeObserver` 量 `_sidebarCol` 宽度，<200px 记 `collapsed`，量不到时按 `window.innerWidth<900` 兜底），把结果写到图层根的 `data-sidebar`，CSS 统一 `display:none` 收起三块自绘元素，`BillDock` 同时清掉列表底部的 `--fz3-bill-reserve` 预留；侧栏展开即自动恢复（见 §19、§22.9）。v2.2.3 新增更新浮层的「本次更新」列表：`PluginUpdatePanel` 打开时用 `fetchUpdateNotes` 直接查目标版本的 npm 清单（宿主 `listVersions` 不转发 `updateNotes`），带 localStorage 缓存与内置兜底；朗读 `chunkText` 改为按 `cleanSpeakable` 保留的视觉块分块，块内按句聚合到 ≤110 字，跨块不拼接，长回复不漏读（见 §19、§22.8）。v2.2.2 修浅色系统下文字看不清：插件固定深色时，宿主仍会把 92 个 `--dsw-*` token 以浅色值写到 `body`；现在 `hostDarkTokens` 补齐这 92 个宿主深色 token，`TOKENS` 的 light / dark 两个槽位都写深色集合，并在 `html,body` 上强制 `color-scheme:dark!important`（见 §19）。v2.2.1 修电费坞叠字：`.fz3-bill` 底板改为不透明 `#101110` + `1px rgba(255,255,255,.09)` 描边；`BillDock` 把 `--fz3-bill-bottom` 从 `Math.max(8, Math.round(window.innerHeight - fr.top + 6))` 改为 `Math.max(8, Math.round(window.innerHeight - fr.top))`，坞底与 `[class*="_footArea"]` 上沿齐平；加载态只压暗子元素、底板保持 opacity 1（见 §19）。v2.2.0 修本地语音引擎的生命周期：`ensureEngine` 启动引擎后拉起 detached watchdog，`stopEngine` / stale 清理 / 正常退出 / 插件卸载统一结束整棵引擎进程树，宿主崩溃或被强杀时由 watchdog 经 IPC 断线触发 `taskkill /T /F`（见 §23）。v2.1.1 是 UI 小版本：语音设置把引擎状态与目录收进同一张卡（`FairySettings` 语音页去掉 `.fz3-set-line` / `.fz3-set-field-head` 的「引擎目录」小标题，路径输入紧接状态行，`检测 / 清除` 内联到 `保存` 右侧，`.fz3-set-field` 增加 12px 上间距）；键盘焦点环补全——树行 / 菜单项 / 列表按钮改内嵌 `outline-offset:-2px`，侧栏字标不再给宿主 24px 高按钮画外框，改用 `body:has(.wtg9ga_brand:focus-visible) .fz3-sb-brand` 在插件覆盖层上画完整焦点环（浅色主题墨色）。v2.1.0 把眼徽改成「只在工作区显示」：`FairySkin` 新增 `surfaceAway` 状态，`MutationObserver` 观察 `document.body` 的 class / style / aria-hidden（140ms 节流，跳过 `.fz3-layer` 内部变更），先看有没有可见 `[role="dialog"]`（设置弹窗等），否则看工作区根 `.an3WzG_root` 是否可见；图层根写 `data-surface="away|workspace"`，基础 CSS 用 `.fz3-layer[data-phase="dock"][data-surface="away"] .fz3-core{visibility:hidden!important;opacity:0!important;pointer-events:none!important}` 隐藏，用 visibility 而不是 display 以保留占位与 dock 测量；boot / greet 相不隐藏。设置页重排为「语音 / 外观」两个标签页（`settingsTab`，默认 voice），语音页管引擎状态、自动朗读、试听、引擎目录，外观页管眼徽与开场动画；字号 / 颜色 / 开关尺寸沿用 v2.0.4 的 v3 设置样式（`docs/skin/wire-net-terminal.css` 的 `.fz3-set-*` 段）。侧栏字标副标题改为完整显示（`.fz3-sb-text{flex:1 1 auto;width:calc(var(--fz3-brand-w,262px) - 53px)}`，`i` 的 ellipsis 改 clip），「可更新」胶囊恢复青柠样式并定位到字标盒底部、右缘与新会话按钮右缘对齐（`--fz3-upd-right` 由 `measureOnce` 用字标盒右缘减按钮右缘写入；`--fz3-brand-top` 上提 6px）；更新浮层 top 加 24px 避免盖住胶囊。皮肤新增 `.GAkraW_fade{right:12px}`，让工作区列表底部 24px 渐隐层不再压暗 8px 滚动条尾端。v2.0.4 把标题层字体换成随包内置的 Anton（`assets/anton/Anton-Regular.woff2`，SIL OFL 1.1）：皮肤段新增 `@font-face` 声明 `"FZ3 Display"`，`--fz3-display` 首选它、Impact 只作回落；L 段给标题清单套字体并用 `font-synthesis-weight:none` 关掉英文标题的合成加粗，正文 / 对话 / 代码沿用 `--fz3-font` / `--fz3-mono` 不动；同时重写朗读文本预处理（围栏代码块跳过、行内代码转可念文本、块级补句末标点、长回复不再按总长 / 块数截断，见 §19 与 UI-DESIGN §16.7）。v2.0.3 修电费坞压住会话列表：`.fz3-bill` 的 `bottom` 从写死的 86px 改成 `var(--fz3-bill-bottom, 86px)`，由 `BillDock` 按 `[class*="_footArea"]` 的实测 top 反算；新增基础 CSS `[class*="_regionArea"]{padding-bottom:var(--fz3-bill-reserve,0px)}`，`--fz3-bill-reserve` = 电费坞高 + 14px；页脚尚未出现 / 侧栏折叠成窄条时回落到 86px，页脚与坞都跟 `ResizeObserver`、窗口 resize 120ms 防抖（见 §19 与 UI-DESIGN §16.6）。v2.0.2 修好自更新从发布起就没真正跑通过的两个根因：cordis 的 inject 少声明 `remote.pluginManager`（访问即抛 `cannot get property "remote.pluginManager" without inject`，检查永远静默失败、胶囊从不出现），以及 `updateBundle` 传了空 registry 被宿主当 URL 正规化而拒绝（`gateway/internal`）；顺带把「安装期间插件被卸载、结果浮层跟着消失」改成结果落盘、重挂载后补显示（§22.7）。v2.0.1 修更新失败的提示（宿主只回 `error.code`，现在翻成中文、分三步、带上回滚结果）并在查询阶段跳过与当前 DSH 不兼容的新版本，见 §22.6。v2.0.0 新增插件自更新（§22：查 npm 版本 + 走宿主 `pluginManager.updateBundle` 安装；`link:` 安装不可更新），并修账户菜单快捷键的对比度（根因是 skin 里 kbd 选择器漏写容器前缀，见 §22.4）。v1.7.4–v1.7.6 的完整改动见 README 的中英版本段落，本节只留结构性的几条（§19 顶部两条）。v1.7.6 把眼徽呼吸拆成五层（巩膜 / 虹膜外圈 / 虹膜 / 瞳仁 / 高光各自幅度与相位，周期 1.4s），思考态眼皮随同一相位开合；上一轮基线 v1.7.3（v1.7.3 修底部状态栏透字：composer 座位渐变的终点改为不透明画布色；并把只被覆盖层子树消费的 `--fz3-dock-*` / `--fz3-brand-*` 从 `:root` 改写到 `.fz3-layer`、hero 标题同步改挂载 / 卸载事件、dock 测量改锚点退避重试、dock 相氛围层降为普通合成——4K 下打开 21k 字大会话 style 637→567 ms、long task 1254→1140 ms，见 §21.9；v1.7.2 修 v1.7.1 遗留的两处选中态边线伪影：侧栏 active 胶囊左端青柠月牙、顶栏 active tab 下缘青柠下划线，见 §21.8；v1.7.1 修 v1.7.0 皮肤期的 6 类用户回归：删 boot 左上 `// H.D.D. NORTH SEEK DATA SYSTEM`；问候 kicker / 中文标题回 Fairy 冰蓝；禁用插件后 `--dsw-*` token 残留改为自己挂 `ctx.effect` 释放 `overrideTokens` 的 disposer；重启用插件不再重播开机动画（`bootPlayed` 存到 `window`）；设置弹窗几何恢复宿主默认、皮肤只换色；附件缩略图焦点环由外扩改内嵌、重绘移除按钮。v1.7.0 新增「绳网终端」宿主皮肤层，见 §21。此前：v1.6.2 删掉设置页「外观三档」，皮肤始终自动跟随宿主深浅色；「试听问候」改为每次点击都从本时段 5 条语音里重新随机抽一条并显示台词，不再复用开机抽中的那条。v1.6.0 把眼徽渲染从 v1.5.0 的「4 份 HTML 合成层 + CSS steps 动画」换回 **单 SVG + 15fps JS 向量重绘**：合成层的旋转 / 缩放动的是已经栅格化的位图副本，眼睑 clip 边、深蓝眼眶这类高对比边缘在重采样时会出现台阶 / 发虚（用户截图报「像素没覆盖到」）；v1.6.0 每 66.7ms 直接写 `#corners` / `#fz3-lens` / `#fz3-drift` 的 SVG transform 属性，由 Skia 按设备像素重新抗锯齿，边缘始终干净。代价：隔离 harness GPU 0.99% → 1.52%（+0.5 点）、主线程 0% → 0.8%；真实页面同轮 A/B 在噪声内（2.28% → 2.10 / 1.98%），相对 v1.4.0 的 9.3–11.8% / 47–54% 仍是约 1/6 与 1/50；192px 原生截图清晰度 +2%–4%。没有新增常驻层，动画数量与 v1.5.0 相同（4 个，全部 15fps）。v1.5.1 修问候语音 greet-night-2 的断句停顿：v1.4.0 那 20 条 mp3 本就按早期草稿台词合成，其中全角「；」不在引擎 cut5 的切分符号里，导致「我值班 / 您不睡」连读；现按同一份草稿台词重新合成，把该处「；」改成「。」，并在合成后于该句号的自然停顿处补 0.20s 静音（总停顿约 0.44s）；注意引擎 `merge_short_text_in_array(threshold=5)` 会把「我值班。」（4 字）与「您不睡，」（4 字）合并回同一片段，仅改标点只有模型自然的 ~0.2s 微停顿；屏幕字幕仍保留简洁版、与音频不强制逐字一致，V1 原版 5 条未动；v1.5.0 眼徽动效重做：4 份静态 SVG 副本 + 叶片公转 / 目光微动，持续动画用 steps() 量化到 15fps，GPU / CPU 再降约 80% / 90%；v1.4.0 新增问候语音库：每个时段 5 条（原 1 条 + 新录 4 条），按 Fairy 人设撰写 / 录制，随机播放且避免连续重复，屏幕台词为音频的简洁理解版；v1.3.4 修气泡脚注半句与眼标悬停原生提示；v1.3.0 新增：眼徽用量 / 花费气泡、眼徽拖拽与隐藏、外观三档（跟随 / 深色 / 浅色）、欢迎页文案改写，以及 host 侧 GET /fairy-zzz/usage 路由与 5 个稳定性修复；v1.3.1 把拖拽重写为 transform-only + 四边吸附 + 遮挡让位、用量改为预取缓存（点开即显）、气泡支持点外 / Esc 关闭、设置页删掉「（本地 CPU 推理）」后缀；v1.3.2 把拖拽与吸附范围从整个视口收进**会话内容区**（左 = 侧栏右缘、上 = 标题栏底缘，右 / 下 = 窗口边缘），边界在每次 pointerdown 时实时重量；v1.2.1 的死代码清理成果保留；v1.3.3 只改文案：气泡里的「用量 / 花费 / 峰谷」统一成「电费」口径（用量→电费、余额→电费余额、今日花费→今日电费、峰谷→五倍电费 / 十倍电费，峰段窗口提示为「十倍电费」），客户端对旧宿主的「高峰 / 空闲」字样做兜底改写）。
> 姊妹文档：[docs/PERFORMANCE.md](PERFORMANCE.md)（性能优化报告：为什么这么改、数据怎么量出来的）。

---

## 0. 一分钟速览

- npm 包名：`@sky_wing_dn/dsh-fairy-zzz`；本地目录仍叫 `dsh-fairy-zzz`（`~/.dsh/plugins/dsh-fairy-zzz`）。
- 它做什么：把 DeepSeek Harness 的 Web UI 换成《绝区零》Fairy 的 H.D.D 终端 —— 整屏开机视频 → 居中问好（按时段从 5 条预录语音里随机播一条）→ 收缩成聊天区左缘的常驻眼标；同时提供可选的本地 GPT-SoVITS 朗读（仓库不含模型 / 引擎）。
- v1.7.5 起电费是**侧栏底部常驻读数**（`BillDock`）：电费余额 / 今日电费 / 五倍或十倍电费 + 换档倒计时 + 计费时段说明，20s 轮询一次、换档前 2.5s 补一次；点开气泡那套交互（`BubbleCard`、每轮自动结算、点外 / Esc 关闭）已整条删除。眼标只做状态指示与拖动（按住右键拖），设置里可隐藏眼标，电费读数不受它影响；外观始终跟随宿主深浅色。v1.3.1 起拖拽只写眼标自身的 `transform`（rAF 合并，165 Hz 下无长任务），松手会吸附到视口四边（距边 64px 内，角落两轴同时吸），落点被更高 `z-index` 的悬浮组件盖住时沿边让位；气泡点外任意位置或 Esc 即可关闭，dock 后 700ms 预取用量，点开 65–166ms 出数。v1.3.2 再把拖拽 / 吸附限制在会话内容区（不越过左侧栏和标题栏），边界在按下时实时测量，打开会话导致标题栏变高也会自动适配。v1.3.3 把气泡文案统一成「电费」口径（谷时「五倍电费」、峰时「十倍电费」），客户端兼容旧宿主的「高峰 / 空闲」字样。v1.6.2 删掉设置页的外观三档开关（外观始终跟随宿主）并把「试听问候」改成每次点击都随机抽本时段一条。
- 代码在哪（三处，同步关系见第 2 节）：
  - 实际运行目录：`C:\Users\SkyWingDN\.dsh\plugins\dsh-fairy-zzz`（DSH 加载的是这里）
  - 本地 git 仓库：`C:\Users\SkyWingDN\Desktop\dsh-fairy-zzz`（发布用，内容应与运行目录一致）
  - 远端仓库：`https://github.com/SkyWingDN/dsh-fairy-zzz`（public，source-available：SkyWingDN 原创修改为 MITNC-1.0，第三方部分保留 MIT / Apache-2.0；release：https://github.com/SkyWingDN/dsh-fairy-zzz/releases ）
- 代码只有三个入口文件：`index.js`（host 侧，Node 路由 / TTS / 情绪 / 用量统计）、`client.js`（浏览器侧，React 组件 + 全部 CSS + 动效运行时）、`cordis.patch.yml`（一行 insert 完成插件装配）。
- 体积（v1.7.5）：`client.js` 198,443 B / 3,765 行；`index.js` 47,892 B / 1,392 行；`package.json` 1.7.5；发布版资源约 12.9 MB（assets 5.0 MB：开机视频 2.4 MB + 25 条问候语音 2.71 MB + 字墙底纹 30 KB；docs 配图 5.9 MB；README 截图 2.0 MB）。运行期缓存 `cache/` 不入库。
- 性能（GPU 数据来自 v1.2.0，v1.2.1 / v1.3.0 / v1.3.1 / v1.3.2 均未触碰渲染路径）：dock 待机 GPU 从 v1.1.1 的约 43% 降到约 5%（同机 165 Hz headless 实测，约 −88%）；主线程约 1–2.5%，首屏运行时下载约 2.9 MB。v1.3.0 新增的用量气泡、主题、拖拽全部是**按需 / 静态**路径，没有新增常驻动画；v1.3.1 的拖拽重写、用量预取、点外关闭同样是交互期 / 低频路径，没有新增常驻开销；v1.3.2 只在 `onCoreDown` 时多量一次侧栏 / 标题栏矩形（一次 `getBoundingClientRect`，拖动期不再读布局），同样无常驻成本（见 14.4）；v1.3.3 只改气泡文案与格式化函数，未触碰渲染路径与定时器；v1.3.4 只改文案并删掉一个 SVG `<title>`；v1.4.0 只新增预录音频、常量表与随机选择函数，不进渲染路径、不加定时器；v1.5.0 用 4 份 HTML 合成层 + CSS steps() 把眼徽持续动画压到 15fps；v1.6.0 为修边缘重采样把眼徽改回单 SVG、用 15fps JS ticker 写 SVG 属性（隔离测量 +0.5 GPU 点 / +0.8% 主线程，真实页面噪声内），见 8.6 与 14.6；v1.6.2 只删设置项与改问候选择逻辑，未触碰渲染路径与定时器。
- 当前安装的 DSH：桌面 Electron 版（`C:\softs\DeepSeek Harness\resources\app.asar`，0.2.1-rc 系列）。DSH 升级后前端 bundle 的 hash 会变，但插件只依赖**槽位名**和少量 data 属性，通常不需要改。

---

## 1. 版权与来源（改代码前先读）

这是**第三方修改版**，不是官方插件。上游与来源：

| 角色 | 项目 / 人 | 许可 | 本仓库如何使用 |
| --- | --- | --- | --- |
| 原始插件 | [AssassinVIX/fairy-zzz-plugin](https://github.com/AssassinVIX/fairy-zzz-plugin)（B 站 BV1d4HK6eE3g 作者 黑塔小蛋糕） | MIT | 本仓库的代码基础 |
| 眼标 SVG、动画几何与时长、眼闪 / 故障参数 | [Chengzhibense/Fairy-DSH](https://github.com/Chengzhibense/Fairy-DSH)（B 站 BV1SD4C63EZz 作者 橙汁本色） | Apache-2.0，Copyright 2026 Chengzhibense，commit `d639887a386b0de6fef2e61c97dc268631854591` | 眼标 SVG 与动效语义的参考；`FAIRY_EYE_SVG` 里保留了 SPDX 注释 |
| 修改者 / 本仓库维护者 | SkyWingDN | MITNC-1.0（v2.2.9 起，SkyWingDN 原创修改部分） | 性能优化 + 1.1.1 欢迎页品牌位 + 1.3.0 用量 / 拖拽 / 主题 + 1.3.3 电费文案 + 1.4.0 问候语音库 |
| 素材版权 | miHoYo / HoYoverse | — | 开机视频与角色形象；仅个人桌面改造，勿商用 |

对应文件：`LICENSE`（MITNC-1.0 全文）、`licenses/AssassinVIX-MIT.txt`（上游 MIT 全文）、`NOTICE-fairy-dsh.md`（上游署名 / Fairy-DSH 声明 / 许可分层）、`licenses/Apache-2.0.txt`、`licenses/Fairy-DSH-NOTICE.txt`、`licenses/Fairy-DSH-TRADEMARKS.md`。**改这个插件时不要把这几处署名删掉**，这是许可要求，也是社区约定。

v1.3.0 的用量 / 峰谷口径参考 DSH 桌面端内置用量面板（价目表、高峰时段、2026 年节假日）；2027 年起节假日表按国务院办公厅通知（国办发明电〔2026〕10 号，2026-11-05，https://www.gov.cn/zhengce/zhengceku/202611/content_7085102.htm ）在 `HOLIDAY_RANGES` 内自行维护（当前 2026–2027 共 14 段）。host 侧是按同一口径独立实现的，不 import 宿主的内部模块。

---

## 2. 三处目录与同步关系

```text
C:\Users\SkyWingDN\.dsh\plugins\dsh-fairy-zzz      ← 安装目录：DSH 从这里加载（运行中）
C:\Users\SkyWingDN\Desktop\dsh-fairy-zzz          ← 本地 git 仓库：改完 push 到 GitHub
https://github.com/SkyWingDN/dsh-fairy-zzz        ← 远端：给用户 clone / 下载
```

- **安装目录**是被 DSH 的 profile 用 `link:C:/Users/SkyWingDN/.dsh/plugins/dsh-fairy-zzz` 引用的（见 `C:\Users\SkyWingDN\.dsh\profiles\desktop\package.json` 的 dependencies）。DSH 桌面端**动态读取**插件文件：改完 `client.js` 后不需要重启，**整页刷新**即可加载新代码（host 的 `index.js` 改动才需要重启 DSH）。
- **本地仓库**是发布副本。约定流程：先改安装目录 → 验证 → 把 `client.js` / `index.js` / 相关资源复制到仓库 → commit → push。
- 仓库里没有 `cache/`（TTS 合成缓存，几十 MB，已在 .gitignore）和 `voice-home.txt`（本机引擎路径，属于隐私，不发布）。仓库也**不含 GPT-SoVITS 权重、参考音频或推理引擎**。

---

## 3. DSH 插件架构（理解这两段就能动手）

### 3.1 两个进程，两段代码

DSH 插件 = host（Node 进程）+ client（浏览器页）。本插件两边都写了，互不 import：

| 侧 | 文件 | 运行位置 | 能做什么 |
| --- | --- | --- | --- |
| host | `index.js` | DSH 主进程（Node） | 注册 HTTP 路由（`ctx.webServer.register`）、读写文件、spawn GPT-SoVITS 进程、读取 Agent 注册表判断"AI 是否在思考"、增量解析会话日志算用量与花费 |
| client | `client.js` | Web UI 页面里 | 注入 CSS、注册 UI 槽位、轮询 host 路由、播音频、渲染 React 组件、拖拽 / 主题 / 气泡 |

### 3.2 装配：cordis.patch.yml

```yaml
- insert:
    - id: fairy-zzz-skin
      name: '@sky_wing_dn/dsh-fairy-zzz'
```

`name` 必须与安装后的包名逐字一致（npm 上原 `dsh-fairy-zzz` 属于上游作者，本仓库发布在 `@sky_wing_dn/dsh-fairy-zzz`）。这个 patch 由 `package.json` 的 `dsh.bundle.patch` 声明，安装时合并进 profile 的 `cordis.patch.yml`。它负责让 DSH 在启动时把这个包加载成插件（host + client 各加载一次）。

### 3.3 host 契约（index.js）

```js
export const name = 'fairy-zzz'
export const inject = ['webServer']
export function apply(ctx) { /* 注册路由 ... */ }
```

- `inject: ['webServer']`：声明依赖宿主提供的 `webServer` 服务。
- `apply(ctx)`：插件被启用时调用一次；内部所有 `ctx.effect(() => webServer.register({...}))` 会在卸载插件时自动清理。
- `ctx.get('agents')` 可拿 AgentRegistry，用来判断是否有 agent 正在跑（情绪 / 眼睑状态的数据源，见 `createMoodTracker`）。
- 路由挂在 DSH 自带 web server 上，路径前缀固定 `/fairy-zzz/`；共 8 个注册（第 11 节）。

### 3.4 client 契约（client.js）

```js
window.__ModuleLoader__.load({
  id: '@sky_wing_dn/dsh-fairy-zzz',
  factory(require) {
    const React = require('react')
    return {
      inject: ['slots', 'locale', 'theme', 'remote', 'remote:account', 'remote:pluginManager'],
      apply(ctx) { /* 注入样式、注册槽位 ... */ },
    }
  },
})
```

- 页面加载插件时由宿主的 ModuleLoader 调用 `factory`；`require('react')` 拿到的是宿主提供的 React 单例（**不要自己打包 React**）。
- `inject` 里的关联服务键用冒号形式（`remote:account` / `remote:pluginManager`，DSH 0.4.0-alpha.1 起，见 §19）；运行时属性访问仍是点号 `ctx.remote.account` / `ctx.remote.pluginManager`，点号键只在 0.4.0-rc.1 靠过渡性归一化兼容。
- `apply(ctx)` 里能做五件事：注册语言包、覆盖主题 token、插入 `<style>`、监听 / 写入 `html[data-fz3-theme]`、通过 `ctx.slots.inject` + `register` 注册 UI。

### 3.5 动手改代码时最常用的 ctx 能力

| API | 用途 | 本插件里的调用点 |
| --- | --- | --- |
| `ctx.get('locale')` | 注册 i18n 词条 | `client.js` `apply` 开头（`locale.register(NS,'zh',ZH)` / `'en'`；0.4.0-rc.1 的基准语言 id 是 `zh` / `en`） |
| `ctx.get('theme')` | 覆盖 `--dsw-alias-*` 主题 token、读当前主题 id | `theme.overrideTokens(PKG, TOKENS)`、`theme.getTheme()`（深浅色探测） |
| `ctx.remote.account` | 账户余额接口（inject 键为 `remote:account`，属性访问保持点号） | `fetchBalance()`（气泡里的「电费余额」行） |
| `ctx.slots.inject / register` | 占坑 / 注册组件 | 见第 4 节槽位表 |
| `ctx.effect(fn)` | 注册可清理副作用 | host 路由、`<style>` 清理 |
| `ctx.webServer.register` | 注册 HTTP 路由（host） | 第 11 节 |
| `ctx.get('agents')` | Agent 注册表快照 | `createMoodTracker` |

> 所有 inject / register 都包在 `guard(label, fn)` 里：DSH 版本不兼容时只 `console.warn`，不会让整个 UI 崩掉。新增注册请沿用这个模式。

---

## 4. 槽位（slot）系统：本插件改了界面的哪些位置

### 4.1 语义（读源码得出的规则）

- 每个 slot 声明了 `kind`（`single` / `list`）和作用域。`single` 槽同一时刻只渲染一个 occupant，**priority 数值最小的生效**；没有 occupant 时渲染宿主给的 `fallback`。
- 想替换别人的 single 槽：注册一个 **更小 priority** 的条目"遮住"它；同 priority 抢同一个 single 槽会抛错 `single slot ... already has a registration ... register at a different priority to shadow it`。
- `list` 槽（如 `shell.overlay`）用 `order` 决定层序；注册时传 `label` 的槽（如 `settings.section`）会出现在对应 UI 列表里。
- 推荐写法（本插件用的）：`ctx.slots.inject(key, () => ctx.slots.register({ name: key, ...spec }, Component))` —— inject 先占坑，注册在回调里执行，宿主重新渲染时不会重复注册。

### 4.2 本插件注册的 7 个槽位（client.js 末尾 `apply` 内，搜 `conversation.hero.brand.mark` / `settings.section`）

| 槽位 | spec | 组件 | 作用 |
| --- | --- | --- | --- |
| `sidebar.brand.mark` | `{ id: 'fairy-zzz-brandmark', priority: 100 }` | `BrandMark` | 侧栏品牌图标（官方优先，本插件实际靠 CSS 隐藏官方再叠自己的，见 4.3） |
| `sidebar.brand.name` | `{ id: 'fairy-zzz-brandname', priority: 100 }` | `BrandName` | 侧栏品牌文字 `FAIRY Ⅲ · H.D.D` |
| `conversation.hero.brand.mark` | `{ id: 'fairy-zzz-hero-brand', priority: 0 }` | `HeroBrandMark` | 1.1.1 新增：新会话欢迎页标题左侧图标（替换官方鲸鱼） |
| `shell.overlay` | `{ id: 'fairy-zzz-skin', order: 24 }` | `FairySkin` | 全屏皮肤层：开机 / 问好 / 左下眼标 / 背景 / 文案 / 气泡（含 mood 轮询、dock 定位、拖拽、主题） |
| `shell.overlay` | `{ id: 'fairy-zzz-atmos', order: 12 }` | `Atmos` | 氛围光（低于 skin 的层级，纯静态 CSS 渐变 + 500ms 环境时钟） |
| `conversation.chat.assistant-actions` | `{ id: 'fairy-zzz-voice', order: 20, label: '朗读' }` | `VoiceAction` | 每条 AI 回复旁的"朗读"按钮 |
| `settings.section` | `{ id: 'fairy-zzz-settings', order: 40, label: 'Fairy' }` | `FairySettings` | 设置 → Fairy 面板（朗读开关、显示眼徽、语音引擎、开场动画与重播、测试；复位已改成眼标上双击右键，面板里不再有复位按钮） |

### 4.3 侧栏品牌位为什么这么绕

官方 `@deepseek-ai/dsh-client-ui-brand-official` 也注册了 `sidebar.brand.mark` / `sidebar.brand.name`（priority 0，比本插件的 100 小，所以**官方赢**）。而官方字标是 SVG，没有文本节点，**没法靠 i18n 改**。于是本插件的做法是：

1. 用 CSS 把官方字标藏掉：`[class*="_brandName"],[class*="_brandMark"]{visibility:hidden!important}`（client.js CSS 段搜 `[class*="_brandName"]`）；
2. 用宿主已有的测量数据算出品牌行位置，把 `.fz3-sb-brand` 定位到同一位置：JS 量 `[class*="_brandIdentity"]` / `[class*="_logoRow"]` 的 rect，写 `--fz3-brand-top/left/h`（`FairySkin` 内搜 `--fz3-brand-top`；先轮询 14×500ms，命中后用 `ResizeObserver` + resize）；
3. 自己的 Fairy 眼标 + `Fairy` 字标用 `position:fixed` 画在这个位置，只在 `dock` 阶段显示。

### 4.4 欢迎页品牌位与文案（1.1.1 / 1.3.0）

DSH 新会话欢迎页的标题行结构：

```text
[HeroShell]  span.fishHitbox → renderSlot('conversation.hero.brand.mark', { size: 34, className: 'WOwLGG_fish' },
                                        fallback: <HeroFish hovering />)  →  span.WOwLGG_headline  「探索未至之境」+「预览版」
```

- 槽位声明在 `@deepseek-ai/dsh-client-ui-conversation/lib/client.js`（asar 内，Electron 的 fs 可读）：`offset 668,759` 附近是 HeroShell，`offset 767,813` 附近是 `children: { 'conversation.hero.brand.mark': { kind: 'single', scope: 'root' } }`。**这些偏移量随 DSH 版本变化**，搜槽位名字符串即可重新定位。
- 官方**没有插件占用**这个槽，渲染的是 fallback `HeroFish`（鲸鱼）。因此本插件注册 `priority: 0` 的条目后，鲸鱼被**完全替换**，不需要额外隐藏。
- 实现要点（`HeroBrandMark`，搜 `function HeroBrandMark`）：
  - 组件收到 `{ size, className }`：`size` 固定 34px；`className` 必须拼接到自己的 `className` 上（官方 hover 摆动的 `fish` 类，以及它的 `:hover animation`），否则欢迎页 hover 时眼标不会摆动。
  - 内部复用静态 `FAIRY_EYE_SVG`（34px 下细节足够，且**不挂 .fz3-eye 类** → 不会启动呼吸 / 故障动画，零额外开销）。
  - CSS：`.fz3-hero-brand` / `.fz3-hero-brand-eye`（CSS 段搜 `.fz3-hero-brand`），只做弹性居中和静态 `drop-shadow` 光晕。
- **v1.3.0 新增：欢迎页文案改写**。`HERO_COPY` 给中英两套 `{ headline, badge }`；`FairySkin` 里用 `MutationObserver` 监听 `[class*="_headline"] [class*="_titleGroup"]`，在 hero 重新挂载或宿主重渲染文本（`characterData`）时改写标题与「预览版」徽章；文本已经正确就不写，**空闲时零定时器**（参考实现是每 900ms 轮询一次）。
- 验证结果（1624×1042 窗口）：`document.querySelectorAll('.fz3-hero-brand').length === 1`；元素 outerHTML 的 class 是 `fz3-hero-brand WOwLGG_fish`；rect 为 `[819,421,34,34]`，即原鲸鱼的位置；控制台无报错。效果图见 [docs/img/hero-brand-mark.png](img/hero-brand-mark.png)。

---

## 5. client.js 文件地图（3,332 行，163,113 B，v1.6.2）

> **行号会随改动漂移，本表刻意不写行号，改用「搜索锚点」定位**：在 client.js 里 `grep` 锚点列的符号即可。
> 当前校准值：CSS 段 611–1099、FZ3 运行时 1104–1653、组件区 1661–3332（`FZ3_RUNTIME_END` 在 1653）。
> 1100 行之前的旧文档行号仍然适用；之后的行号整体比 v1.5.1 后移，不要再照抄旧编号。

| 搜索锚点 | 区块 | 内容 |
| --- | --- | --- |
| `window.__ModuleLoader__.load` | 模块头 | `require('react')`、`h = React.createElement` |
| `const NS =`、`GREET_LINES`、`const HERO_COPY` | 常量 / 问候语库 / 存储键 | `NS` / `PKG`、`VOICE_KEY`、`SEEN_KEY`、`greetSlot()`、`GREET_LAST_KEY`、`GREET_LINES`、`currentGreeting()`、`GREETING()`、`DRAG_KEY` / `POS_KEY` / `EYE_KEY`、`HERO_COPY`、`CJK_RE` |
| `const FAIRY_EYE_SVG`（`FZ3_ASSETS_BEGIN/END`） | SVG 资产 | `FAIRY_EYE_SVG`（viewBox `-1 -1 162 162`，defs 渐变 + clipPath `#fz3-lid-clip`（运行时改名 `#fz3-lid-clip-main`）；v1.7.6 删掉 `#fz3-lid-rim`、新增同色描边 `#fz3-lid-edge`（运行时改名 `#fz3-lid-edge-main`）与静态 `#fz3-lid-edge-clip`）、`FAIRY_PULSE_SVG`（5 圈脉冲环）；`FAIRY_THREADS_SVG`（feTurbulence 拉丝滤镜）已于 v1.7.5 整个删除，不再有滤镜定义 |
| `const ZH =` / `const EN =` | i18n | 各 5 条：`boot.sound`、`greet.kicker/sub/tap`、`dock.error` |
| `const voice =`、`function playClip`、`function speakText` | 声音状态 + 语音工具 | `voice`、`playClip`、`fetchVoice`、`chunkText`、`speakText` |
| `function readStored` | 本地存储容错 | `readStored` / `readBool` / `writeStored` |
| `async function fetchUsage`、`function yuan` | 余额 / 用量 + 格式化 | `runtime.ctx`、`fetchUsage`、`fetchBalance`、`usageCache`、`USAGE_TTL` / `BALANCE_TTL`、`loadUsage` / `loadBalance` / `prefetchUsage`、`yuan`、`clockText`（v1.7.5 删掉 `tokensText` / `feeText`：前者没有任何调用点，后者是给旧宿主「高峰 / 空闲」文案兜底的改写，宿主早已直接返回电费口径） |
| `function readMessageText` / `function autoRead` | 读回答文本 + 自动朗读 | `readMessageText`、`NON_SPEECH_SELECTORS`、`autoRead` |
| `const baseTokens` / `const TOKENS` | 主题 token | `baseTokens`、`lightTokens`、`TOKENS` |
| `const CSS =` | **CSS 字符串** | 全部样式（489 行），分区见第 6 节 |
| `/* FZ3_RUNTIME_BEGIN */` | **FZ3 动效运行时** | `FZ3_RUNTIME_BEGIN/END` 包裹；`fz3Random`、`fz3Scheduler`、`fz3EyeRuntime`、`elementUnit`、`cache`、`writeDrift`、`stepGaze`、`startTicker` / `stopTicker`、`clearGlitch`、`armGlitchWatchdog`、`setPulse`、`layoutBlocks`、`flickerOnce` / `scheduleFlicker`、`stopGaze` / `scheduleGaze`、`scheduleGlitch`、`playStateTransition`、`normalizeState`、`setState`、`suspend` / `resume`、`mount` / `unmount`；详见第 8 节 |
| `const bootHooks` | 开机标记 | `bootHooks`、`bootPlayed` |
| `const CoreGlyph = React.memo` | `CoreGlyph` | `useEffect` 里 `mount(el)`；**v1.6.0 DOM：`.fz3-eye > .fz3-eye-halo + .fz3-eye-pulse + .fz3-eye-svg`（innerHTML 一份静态 `FAIRY_EYE_SVG`，运行时向 SVG 里插入 `#fz3-drift` / `#fz3-lens` 两个 g）+ `.fz3-glitch`（5 份克隆）+ flicker**（v1.7.5 删掉扩散环 `flash`：它的 2px 边框在真实窗口被渲染成圆角方形） |
| `function FairySettings` | `FairySettings` | 设置 → Fairy：`/health` 5s 轮询（隐藏页停）、朗读开关、显示眼徽、引擎目录与启停、重播问候 / 开场动画、随机试听 / 测试 / 停止朗读；复位没有按钮，靠双击右键眼标 |
| `function BrandMark`、`function HeroBrandMark`、`function BrandName` | 品牌三件 | 侧栏眼标（34px 静态 SVG）、欢迎页品牌位（1.1.1，拼接官方 `className` 保留 hover）、侧栏文字 `FAIRY Ⅲ · H.D.D` |
| `function BootStage` | `BootStage` | 全屏开机视频：单路 `boot-opt.mp4` + 静态 poster 模糊铺底；静音兜底与 18s 超时 |
| `function VoiceAction` | `VoiceAction` | 回复旁「朗读」按钮；挂载时触发 `autoRead` |
| `function Atmos` | `Atmos` | **v1.5.0 起纯静态渲染**（5 个 div），呼吸完全交给 `.fz3-atmos-glow` 的 `14s steps(14,end)` CSS 时间线 |
| `function greetLine` | `greetLine()` | 居中问好中文台词：与语音同源（简洁字幕版） |
| `function BillDock`（v1.7.5 取代 `BubbleCard`） | `BillDock` | 侧栏底部常驻电费读数：电费余额 / 今日电费 / 五倍或十倍电费 + 换档倒计时 + 计费时段说明；挂载后 20s 轮询 `/usage`、`/balance`，本地 1s tick 只重算倒计时，换档后 2.5s 补一次强制刷新。点击气泡与 `BubbleCard` 已在 v1.7.5 一并删除 |
| `function FairySkin` | `FairySkin` | 主组件：`phase`（boot/greet/dock）+ `mood`；会话内容区测量、`closeBubble/openBubble`、品牌 / dock `ResizeObserver`、hero `MutationObserver`、mood 900ms 轮询（隐藏页停）、拖拽子系统 |
| `apply(ctx)` | apply / 挂载 | `guard` 容错、locale、样式注入（HMR 就地更新）、`theme.overrideTokens`、`theme-watch`（含 `probeLight`）、`mount()` helper、7 条槽位注册 |

---

## 6. CSS 分区（`const CSS =` 大字符串，文本 489 行；v1.6.1 含眼睑 rim / 问候上移补丁共 498 行，v1.6.2 删外观开关 −9 行）

> 同样用锚点定位：`grep` 锚点列里的选择器 / 注释。CSS 段当前在 client.js 的 611–1099 行。

| 搜索锚点 | 分区 | 说明 |
| --- | --- | --- |
| `:root{--fz3-lime` | `:root` 变量 + 全局壳 | `--fz3-*` 色板 / 字体 / `--fz3-eye`（clamp 132–330px）/ `--fz3-dock-x/y/size`；body 背景、`body::before` 静态渐变、滚动条、输入框 |
| `.fz3-brandmark{` | 品牌 | `.fz3-brandmark`（侧栏）、`.fz3-hero-brand`（欢迎页，1.1.1）、`.fz3-brandname` |
| `.fz3-layer{` | 图层 | `.fz3-layer`、`.fz3-screen`（dock 后 `visibility:hidden` 停画）、`.fz3-bg` / `.fz3-hero`（`hero.webp`） |
| `.fz3-boot{` | 开机舞台 | `.fz3-boot` / `-boot-fill`（静态 poster 模糊铺底）/ `video` / 扫描线 / 静音提示 |
| `.fz3-core{` | **全息核心（v1.6.0 重写）** | `.fz3-core` 定位与 dock 过渡；`.fz3-eye` 网格；`.fz3-eye::before` 静态径向柔光 + `fz3-halo-breathe 6.4s steps(3)`；**`.fz3-eye-svg`（单 SVG 容器：`position:absolute;inset:0;z-index:2`，`transition:transform .28s` 供 hover 放大）与 `.fz3-eye-svg svg{width/height:100%;overflow:visible}`**；`.fz3-eye-pulse`（`fz3-lash-pulse 6.4s steps(24)`）。v1.5.0 的 gaze / body / plate / blades / anatomy / shine 六组规则已全部删除 |
| `.fz3-set{` | 设置页 | 现役 `.fz3-set-*` 样式 |
| `.fz3-gband{` | 信号故障 | `data-glitch="threads/blocks"` 的滤镜 / 切片 / 克隆；`.fz3-gband` 只在 blocks 时提升图层；滤镜目标为 `.fz3-eye-svg` |
| `.fz3-eye[data-lid="thinking"]` | 待机小动作 + 关键帧 | 半闭眼：`clip-path:url(#fz3-lid-clip-main)` 裁 `#eye-anatomy`（`cache()` 里给主眼那份 clipPath 改独占 id、并写行内 `clip-path`，否则 8 份同名副本会让它解析到字标那份）；形状写死在 path `d` 里，v1.7.6 起那条 path 的 `transform` 随呼吸走（下压 14.5–15.5 个单位、`scaleY` .55–1，origin 80 60）；v1.7.6 删掉 `#fz3-lid-rim`（固定画在裁切边界上的描边，眼皮一动就错位）；眼闪、完成庆祝、`[data-fz3-suspended]` 暂停全部时间线；现行关键帧 `fz3-halo-breathe` / `fz3-lash-pulse` / `fz3-atmos-breathe` 等；v1.5.0 的 `fz3-orbit` / `fz3-lens-breathe` 已删除 |
| `.fz3-copy{` | 问候文案 | 镜面倒影标题、kicker / sub、SKIP2 按钮 |
| `.fz3-sb-brand{` | 左下角坞 + 朗读按钮 | 字标、`.fz3-voice` 三态 |
| `[class*="_brandName"]` | 官方字标隐藏 + 氛围 + 响应式 | 隐藏官方字标、`.fz3-rim` / `.fz3-bay`、`.fz3-atmos*`（glow 带 `fz3-atmos-breathe 14s steps(14)`）、`@media` 矮视口 |
| `* v1.3.0 新增` | v1.3.0 段头 | 共用变量与分节说明 |
| `html[data-fz3-theme="light"]` | 浅色主题 | 静态覆盖 |
| `cursor:grab` | 眼徽交互 | dock 态 `pointer-events:auto`、拖动光标、`[data-dragging="1"]` 下关脉冲环 / 关全屏混合、hover 放大 `.fz3-eye-svg` |
| `.fz3-bill{` | 电费读数 | `BillDock` 的行 / 倍率方标 / 倒计时 / 计费时段说明；纯色与 1px 细线，无底色卡片、无 `backdrop-filter`。原 `.fz3-bubble` 用量气泡整套已在 v1.7.5 删除 |

**v1.6.2 的 CSS 变化**：删掉设置页外观分段开关的 9 行规则（`.fz3-set-seg` / `.fz3-set-segbtn` + 两条 `html[data-fz3-theme="light"]` 覆盖），CSS 文本 498 → 489 行；其余不变。

**v1.6.0 的 CSS 变化（相对 v1.5.0）**：CSS 文本 500 → 484 行，含眼睑 rim 补丁后 **489 行**。① 删除 `.fz3-eye-gaze` / `-body` / `-plate` / `-blades` / `-anatomy` / `-shine` 六组显隐规则与 `@keyframes fz3-orbit` / `fz3-lens-breathe`；② 新增 `.fz3-eye-svg` 容器与内部 `svg` 尺寸规则；③ 花屏滤镜与 hover 放大目标改为 `.fz3-eye-svg`；④ 光晕 / 脉冲 / 氛围光的时间线保持不变；⑤ 删除失效的 `.fz3-lid-clip-shape{transform:translateY(15.5px)}`（页面有 8 份重复 `#fz3-lid-clip`，`url()` 解析到侧栏字标副本，主眼从来拿不到这个 transform），改为把几何写死在 path `d`；⑥ 新增默认隐藏的 `#fz3-lid-rim`（thinking 态显示），修半闭眼白边；⑦ 死样式清理：删 `--fz3-line` 定义与两条 `.fz3-tag` 浅色覆盖。

**v1.5.0 的 CSS 变化（历史）**：CSS 文本 492 → 500 行；新增 4 层容器规则与 `fz3-orbit` / `fz3-lens-breathe` / `fz3-halo-breathe` / `fz3-lash-pulse` / `fz3-atmos-breathe`，删除旧四层呼吸与 `fz3-corners`（v1.6.0 已把前两者删掉）。

**v1.2.0–v1.4.0 的历史变更（保留结论）**：v1.2.0 删除 `body::before` 的 40s 漂移、把光晕换成静态径向渐变；v1.2.1 清掉 93 条死规则（CSS 517 → 383 行）；v1.3.0 新增浅色主题 / 设置开关 / 眼徽交互 / 气泡（383 → 489 行，全部静态或按需）；v1.3.1 只改眼徽交互段（489 → 492 行）；v1.4.0 不动 CSS。

**动画性能约定（v1.6.0 修订，改动画前必读）**：
1. **小面积高对比图标（眼徽这类 SVG）必须向量重绘**：由 JS 按 15fps 写 SVG `transform` 属性，让 Skia 每帧重新抗锯齿；**不允许**把同一份 SVG 复制成多个 HTML 合成层再做旋转 / 缩放（合成器动的是栅格化位图，边缘会重采样出台阶 / 发虚——v1.5.0 的教训，见 8.6 / 17.17）；
2. **全屏层仍然只能静态或 `steps()` 低帧率**（≤1–2fps），见 8.5；
3. **量化到约 15fps**：JS ticker 用 `1000/15` ms、CSS 用 `steps(n)`，且周期取 1/15s 的整数倍（1.6s = 24 帧、6.4s = 96 帧），让多段动画落在同一帧网格；
4. **禁止 rAF 逐帧主循环、禁止高频写 `:root` 变量**（实测每次样式写入约 +0.4 GPU 点，降频无用）；
5. 不要对全屏 fixed 层做逐帧动画 / 混合；光晕用静态多层渐变，不用 `blur()` / `drop-shadow` 动画；`backdrop-filter` 一律不用；
6. 页面隐藏时靠 `[data-fz3-suspended]` 暂停 CSS 时间线，同时 `stopTicker()` 停掉 JS ticker。

---

## 7. 组件清单速查

| 组件 | 类型 | 挂在哪 | 备注 |
| --- | --- | --- | --- |
| `FairySkin` | 状态机（phase/mood） | `shell.overlay` order 24 | 全屏皮肤主层，唯一持有全局阶段状态的地方；拖拽（v1.3.1：transform-only + 四边吸附 + 遮挡让位；v1.3.2：拖拽与吸附边界限制在会话内容区）/ 气泡 / 主题监听的宿主 |
| `BootStage` | 局部 | FairySkin 内 | 开机视频（单路 + 静态 poster 模糊铺底），完成后回调；v1.2.1 起无 HUD / 进度条 |
| `CoreGlyph` | memo | FairySkin | 眼标舞台，交给 FZ3 运行时；**v1.6.0：只渲染一份静态眼 SVG（`.fz3-eye-svg`）+ 5 份花屏克隆（`display:none` 常驻，只在 blocks 故障的几百 ms 里显示）；运行时向 SVG 内部插入 `#fz3-drift` / `#fz3-lens` 做目光与呼吸** |
| `Atmos` | memo | `shell.overlay` order 12 | **v1.5.0：无状态、无 effect、无定时器的纯静态渲染**（5 个 div）；呼吸交给 CSS `fz3-atmos-breathe 14s steps(14,end)` |
| `BrandMark` / `BrandName` | 纯展示 | sidebar 两个槽 | 官方赢（priority），靠 CSS 隐藏 + 自绘 |
| `HeroBrandMark` | 纯展示 props({size,className}) | `conversation.hero.brand.mark` | 1.1.1；静态眼标替换鲸鱼 |
| `VoiceAction` | 交互 | assistant-actions | 朗读按钮 + 自动朗读 |
| `FairySettings` | 交互 | settings.section | 设置页（朗读 / 眼标 / 引擎 / 开场动画与重播 / 随机试听） |
| `BubbleCard` | 交互（局部状态） | FairySkin 内 | v1.3.0 用量气泡（1.3.3 起文案为电费口径）；只在展开时挂载，尺寸量完回报父层做翻面 / 夹边；数据来自父层预取缓存（v1.3.1），点外 / Esc 由父层关闭 |

---

## 8. FZ3 动效运行时（client.js 1103–1652，`FZ3_RUNTIME_BEGIN/END` 标记之间）

这是本插件性能优化最核心的部分。原版用常驻 `requestAnimationFrame` 每帧计算并向 SVG 元素写 `style.transform`；v1.2.0 改成「零常驻 JS、全 CSS 时间线」；v1.5.0 把眼徽拆成 4 个 HTML 合成层、用 `steps()` 压到 15fps；**v1.6.0 为了修边缘重采样，把眼徽动画改成「单 SVG + 15fps JS ticker 写 SVG 属性」，光晕 / 脉冲 / 氛围光仍是 CSS 时间线**。

### 8.1 对外 API

```js
const fz3EyeRuntime = (() => { ... return { mount, unmount, setState, suspend, resume } })()
```

| API | 作用 |
| --- | --- |
| `mount(el)` | 绑定舞台根节点 `.fz3-eye`；`cache(el)` 取出内部 SVG、把 `#fairy` 包进 `#fz3-drift`、缓存五层节点（`#sclera` / `#iris-outer` / `#iris-blue` / `#pupil` / `#highlight`）与裁切 path；启动 15fps ticker；排故障 / 眼闪 / 目光微动 |
| `unmount()` | 停 ticker（`stopTicker`）、清 gaze / glitch / flicker 定时器、解绑可见性事件、清空 `svg/corners/layers/lid/drift` 引用 |
| `setState(mood)` | 只切 `data-lid="thinking"` 与 `data-glitch` 属性；thinking/working 时眼睑半闭（CSS clipPath，随呼吸开合）并 `stopGaze()`，其余状态恢复目光微动 |
| `suspend() / resume()` | 页面 hidden / visible：暂停 ticker、CSS 时间线（`data-fz3-suspended`）、清空目光并停止三个调度；恢复时重排相位（`clockElapsed` 累加） |

### 8.2 时间常量

- **JS ticker（v1.6.0）**：`FZ3_TICK_MS = 1000 / 15`（66.67ms，15fps）。叶片 `FZ3_ORBIT_MS = 6400` / `FZ3_ORBIT_STEPS = 96`（每步 3.75°）；眼球呼吸 `FZ3_BREATH_MS = 1400` + `FZ3_BREATH_LAYERS`（五层各自的 `from` / `to` / 相位领先，缓动是 `cubic-bezier(.72,0,.28,1)` 的三角波）；目光缓动 `FZ3_GAZE_EASE_MS = 920`。三个周期都是 1/15s 的整数倍。
- **CSS 时间线**：光晕 `fz3-halo-breathe 6.4s steps(3)`、脉冲环 `fz3-lash-pulse 6.4s steps(24)`、氛围光 `fz3-atmos-breathe 14s steps(14)`。
- `FZ3_GLITCH_MAX_MS = 900`：一次花屏视觉的硬上限，定时器丢了也不会一直挂着。
- `FZ3_FAULT`：threads（水平拉丝，feTurbulence）与 blocks（5 条横切片）两类故障的拍数、拍间隔、收尾时长、位移 / 亮度 / 对比档位。
- **目光微动**：首次间隔 `fz3Random(4600, 8800)` ms；偏移半径 `fz3Random(0.9, 2.6)`（**SVG user unit，不是 px**；dock 128px 下约 12.8px/162 ≈ 1–2 CSS px）、角度随机一周、纵向压到 0.75、旋转 ±0.45°；停 `fz3Random(1300, 2400)` ms 后回中再排下一次。

### 8.3 调度方式

- **一个 15fps ticker + 三个离散 setTimeout 链**。ticker（`setInterval(tick, 66.67)`）每拍做四件事：写 `#corners` 的 `rotate(deg 80 80)`、按层写 5 个节点的 `scale`（值变了才写）、推进思考态眼皮（`stepLid` 改 `#fz3-lid-clip path` 的 `transform`）、推进目光缓动（`stepGaze` 把 x/y/r 写进 `#fz3-drift` 的 `transform`）。相位来自 `clockNow() = clockElapsed + (performance.now() - clockBase)`，页面隐藏后恢复也不会跳帧。
- 三个 `setTimeout` 链：`scheduleFlicker`（1.75-3.6s 随机轻闪，切 `data-flicker`）、`scheduleGlitch`（2.3-4.6s 随机故障，切 `data-glitch` + CSS 变量）、`scheduleGaze`（4.6-8.8s 一次目光，缓动去 / 回）；表情切换时 `playStateTransition` 播两段式强转场。
- 花屏切片高度每次随机（`layoutBlocks`）；`armGlitchWatchdog` 兜底清理；`suspend` 后 ticker 与三个计时器全部停止、CSS 时间线一并暂停（后台标签页 ≈ 0 开销）。

### 8.4 想改观感时动哪里

| 想改 | 改哪里 |
| --- | --- |
| 叶片旋转速度 | `tick()` 里的 `FZ3_ORBIT_MS / FZ3_ORBIT_STEPS`（改 ms 必须同步改 steps = ms × 15） |
| 眼球呼吸速度 / 幅度 | `FZ3_BREATH_MS` 与 `FZ3_BREATH_LAYERS` 的 `from` / `to` / `lead`（逐层写 `scale`） |
| 目光微动幅度 / 频率 | `scheduleGaze()` 里的 `fz3Random` 区间 + `FZ3_GAZE_EASE_MS`（缓动曲线在 `gazeEase` 的 cubic-bezier） |
| 光晕呼吸节奏 | `@keyframes fz3-halo-breathe`（852，6.4s / steps(3)） |
| 眼闪频率 | `scheduleFlicker` 里的随机区间与持续时间（CSS `.fz3-eye-flicker`） |
| 花屏频率 / 参数 | `FZ3_FAULT`（拍数、间隔、位移、亮度）与 `scheduleGlitch` 的随机区间 |
| 思考态半闭眼形状 / 幅度 | `FAIRY_EYE_SVG` 里 `#fz3-lid-clip` 的 path `d`（形状）；`stepLid` 里的 `ty = 14.5 + progress` / `sy = 0.55 + 0.45 * progress`（幅度） |
| 大眼尺寸 / 位置 | CSS 变量 `--fz3-eye` / `--fz3-eye-cy` / `--fz3-eye-gap`，以及问候页的额外上移量 `--fz3-eye-lift`（见 17.19） |
| 加一层新的常驻动画 | 先读 8.5 / 8.6 的规则再动手：大面积的走 CSS `steps`，小图标走 ticker 写 SVG 属性 |

### 8.5 全屏动画层与 GPU（v1.2.0 静态化 → v1.5.0 回归 CSS steps）

**为什么全屏 CSS 动画在高刷屏上可怕**：合成器判断「这一层变了、要重新合成」。如果变化发生在**全屏尺寸的 fixed 层**上，合成范围就是整个视口 —— 165 Hz 屏每秒重做 165 次整屏合成，GPU 占用随刷新率线性放大。插件里有两处这种层：`body::before`（fixed、`inset:-12%`、原 40s 漂移）和 `.fz3-atmos`（fixed `inset:0`、原 14s 呼吸的 `.fz3-atmos-glow`）。`mix-blend-mode:screen` 会进一步放大代价。

**v1.2.0 的做法（已废弃）**：背景漂移删除、改静态；氛围光呼吸改成 `Atmos` 里 500ms 的 JS 环境时钟写内联 `opacity` / `transform`（2 次/秒），当时判断「CSS animation 无法降频、steps(24) 仍贵（实测 11.0%）」。

**v1.5.0 的做法（现行）**：分层实验证明 **HTML 图层 + `steps()` 量化** 才是对的（`.fz3-atmos-glow` 用 `fz3-atmos-breathe 14s steps(14,end) infinite alternate`，14s / 14 步 ≈ 1fps；全屏混合层只在 14 个瞬间重合成），所以把 JS 环境时钟整个删掉，`Atmos` 退化为纯静态渲染。实测这条路径比 500ms JS 写入更省（JS 每次写入都要样式失效 + 主线程 paint + 整屏重合成），也不再需要处理 `document.hidden`。

**为什么 v1.2.0 时 steps(24) 显得贵**：当时动画作用在全屏层内部、更新频率没有被压到 1–2fps，且与其他动画没有对齐帧网格；v1.5.0 把更新压到 1fps、按 1/15s 取整后，量变引起质变。

**维护规则（新增氛围效果前必读）**：

- ❌ 不要对全屏 `fixed` 层做逐帧 / 逐秒的 CSS 动画或 `mix-blend-mode` / 滤镜动画；
- ❌ 不要再引入 JS 定时器驱动**大面积**常驻样式（每次写入都有固定合成成本，降频无用）；
- ✅ 动画只做在小面积元素上（眼徽、脉冲环、按钮、文字）；全屏层如必须动，用 `steps()` 把更新压到 ≤1–2fps；
- ✅ 页面隐藏时暂停定时器（`document.hidden`），组件卸载时清理。

### 8.6 为什么 v1.6.0 又用 JS 写 SVG 属性了（与 8.5 的边界）

v1.5.0 把眼徽拆成「4 份静态 SVG 副本 + 4 个 HTML 层的 CSS `transform` 动画」时，性能确实最好（隔离 harness 0.99% GPU、主线程 0%）。但它有一个观感代价：**合成层动的是已经栅格化的位图**，旋转 / 缩放时浏览器只能对位图重采样。眼蛋黄白对比极强、还有一条由 `clipPath` 裁出来的眼睑硬边，一旦位图被旋转缩放，这些边缘就会出现台阶 / 发虚。用户截图上看到的就是「某些像素没覆盖到、边缘毛刺」（v1.5.0 在 165 Hz 屏上尤其明显，因为每一步旋转的角度更大）。

v1.6.0 的取舍：**单份 SVG，每 66.7ms 改写 `#corners` / `#fz3-lens` / `#fz3-drift` 的 SVG transform 属性**，让 Skia 按当前设备像素重新做矢量抗锯齿。代价是每次写属性都要重新绘制这块 128–330px 的 SVG：隔离 harness GPU 0.99% → 1.52%、主线程 0% → 0.8%；真实页面同轮 A/B 在噪声内（2.28% → 2.10 / 1.98%）。相对 v1.4.0 的 9.3–11.8% GPU / 47–54% 主线程，仍然低一个数量级以上。

**边界（不要误读成「可以随便用 JS 驱动动画」）**：

- ✅ 允许：**小面积、高对比、需要矢量清晰度**的元素（眼徽）用 15fps ticker 写 SVG 属性；
- ❌ 禁止：把同样的 SVG 复制成 HTML 合成层再做旋转 / 缩放（边缘重采样，v1.5.0 的坑，见 17.17）；
- ❌ 禁止：ticker 频率提到 30/60fps（实测每提高一倍成本线性上涨，肉眼收益为零）；
- ❌ 禁止：用 ticker 驱动全屏层 / `:root` 变量；
- ✅ 大面积 / 全屏层继续走 8.5 的 `steps()` 规则。

---

## 9. 主题、本地化与设置持久化（v1.3.0 重写）

### 9.1 主题 token

- `baseTokens` 覆盖 `--dsw-alias-bg-base/layer-1/layer-2/border/brand/label/state-*` 等 16 个 token（深蓝玻璃配色）；`lightTokens` 是浅色对应值。
- `TOKENS` 由两套合成：每个 key 的 `light` 取 `lightTokens`、`dark` 取 `baseTokens`（插件自己的深蓝玻璃观感；v1.6.2 起不再有「强制外观」，宿主深浅色只影响 `html[data-fz3-theme]` 的静态覆盖）。
- 生效：`theme.overrideTokens(PKG, TOKENS)`（搜 `theme.overrideTokens`）。

### 9.2 外观：始终跟随宿主

- 设置页不再提供外观开关（v1.6.2 删除），也没有 `fairy.zzz.theme-mode` 这个 localStorage 键；皮肤永远跟随 DSH。
- `apply` 里的 `theme-watch`（搜 `theme-watch`）负责：① `probeLight()` 先读 `theme.getTheme().active.id` 里的 light / snow / day 与 dark / night / midnight 关键字，取不到就临时插一个探针 div 量 `--dsw-alias-bg-base` 亮度（>140 判浅色），再退回 `prefers-color-scheme`；② 只切 `html[data-fz3-theme="light"|"dark"]`，CSS 侧全部是静态覆盖（CSS 段搜 `html[data-fz3-theme="light"]`）；③ 强制外观时把设计变量双写进 light+dark 两套，让宿主外壳也跟着强制配色；③ 监听 `matchMedia`、`MutationObserver(html[style,class,data-theme,data-color-scheme])`（260ms 去抖）与 `ctx.on('theme/change')`。

### 9.3 本地化与存储

- 本地化：`locale.register('fairy-zzz','zh-CN',ZH)` 与 `'en-US',EN`；文案用 `t('greet.kicker')` 这种 key 取。加新文案：ZH/EN 两份都要加，否则回退 ZH。
- 设置持久化 key：

| key | 默认 | 含义 |
| --- | --- | --- |
| `fairy.zzz.voice` | `true` | 自动朗读开关 |
| `fairy.zzz.seen` | `[]` | 已朗读消息 id（防重复） |
| `fairy.zzz.drag` | `true` | 眼标是否可拖动 |
| `fairy.zzz.dock-pos` | 无 | 拖拽后的眼标中心 `{ x, y }` |
| `fairy.zzz.eye-hidden` | `false` | 是否隐藏眼标与气泡 |
| `fairy.zzz.greet-last` | 无 | 最近一次播放的问候文件名（用于避免连续重复） |

- 设置页与皮肤层之间的同步事件：`fz3:drag-pref`、`fz3:eye-pref`、`fz3:dock-reset`（同时监听 `storage`，多窗口也能同步）。

---

## 10. index.js 文件地图（1,494 行，约 50 KB）

> 与第 5 节同理：按锚点 `grep`，不要照抄行号（v1.3.3 之后 apply 段整体 +3 行）。

| 搜索锚点 | 区块 | 内容 |
| --- | --- | --- |
| `export const name` / `import ` | imports / 导出 | node:fs / fs.promises / crypto / child_process / path / url / os / zlib；`name = 'fairy-zzz'`、`inject = ['webServer']` |
| `const HERE` / `const ASSETS` / `const CACHE` | 路径 | `HERE`、`ASSETS`、`CACHE`（可用 `FAIRY_CACHE_DIR` 覆盖）；`TTS_PORT`（`FAIRY_TTS_PORT`，默认 9800） |
| `const VOICE_HINT` / `function readVoiceHome` | 引擎目录发现 | 优先级：`voice-home.txt` → `FAIRY_VOICE_HOME` → 插件旁 `../voice` → 旧版 `FAIRY_TTS_DIR`；`voiceHomeSource()` 说明来源 |
| `const IS_WIN` / `function cleanHome` | 路径清洗 | 去引号 / 合并重复分隔符 / Windows 统一反斜杠 |
| `function inspectVoiceDir` / `function saveVoiceHome` | 引擎校验 / 保存 | 要求 `fairy_server.py` + `GPT-SoVITS/` + `models/` + python 可解析；写 `voice-home.txt` |
| `let TTS_DIR` / `function resolvePython` / `function syncVoiceHome` | 运行时解析 | 每次用前重新解析，改路径后不用重启 |
| `const TTS_SPEED` / `const MIME` | 常量 / 工具 | `TTS_SPEED = 1.04`、`MAX_CHARS = 500`、MIME 表、`sizeOf` |
| `文件缓存策略`（注释） | **静态文件服务** | `STATIC_CACHE` / `IMMUTABLE_CACHE`、`etagOf`（size-mtime）、304 协商（If-None-Match / If-Modified-Since）、Range / 206 / If-Range、`sendFile`、`sendJson`、`readBody`（64 KB 上限） |
| `热路径记忆化`（注释） / `function createMemo` | 记忆化 | `createMemo(ttl)` / `createAsyncMemo(ttl)`（in-flight 去重）；TTL：`MOOD_CACHE_MS=300`、`ENGINE_CACHE_MS=1500`、`VOICE_CACHE_MS=3000`、`USAGE_CACHE_MS=3000` |
| `async function engineState` / `function ensureEngine` | **引擎生命周期 + TTS** | `engineState`、`enginePromise/engineChild/engineWatchdog`、`engineGen`（代际号）、`killTreeSync`（Windows `taskkill /T /F`；POSIX 进程组信号）、`startEngineWatchdog`（detached IPC watchdog，宿主死亡时杀引擎树）、`stopWatchdog`、`installExitGuard`（`process.once('exit')` 同步兜底）、`ensureEngine`（spawn `python fairy_server.py --port`，日志写 <引擎目录>/server.log；exit/error 清缓存，stale 进程先 kill）、`stopEngine`（bump gen + stopWatchdog + killTreeSync）、`enqueue`（串行队列）、`synthesize`（POST /tts；失败 / 5xx 清缓存重试一次）、`cleanText` |
| `用量与花费`（注释） / `const PRICES` | **用量与花费** | `DSH_ROOT` / `SESSIONS_ROOT`、`PRICES`（`deepseek-flash` / `deepseek-v4-pro` 的 hit/miss/out 三档）、`DEFAULT_PRICE`、`BJ_OFFSET`、`PEAK_RANGES`（工作日 09-12 / 14-18）、`HOLIDAY_RANGES`（导出；2026–2027 共 14 段：2026 年 7 段 + 国办发明电〔2026〕10 号的 2027 年 7 段）、`HOLIDAY_DAYS`、`HOLIDAY_YEARS`、`beijingStamp`、`isPeakAt`（导出）、`nextPeakFlip`（导出；搜索上限 16 天）、`peakState`（导出）、`formatLeft`、`ZSTD_MAGIC`、`usageCache`、`sessionFiles`（两级遍历 `sessions/*/*/session.v4.jsonl.zstd`）、`zstdFrameLength`（按 RFC 8878 算一帧长度）、`emptyUsageState`（`{ headerSeen, seeded, origin, cutSeq, last, model, skipped }`）、`lastStreamChunk`、`eventUsage`（`assistant/message` 的 `data.usage` 优先，否则流内最后一个 `usage` chunk；`assistant/attempt` 只认流内）、`usageBuckets`、`applyUsageEvent`（官方 `tokenUsage` 投影的替换槽 + seeded 继承前缀跳过 + `compaction/summary`；改 state、push 计费样本）、`readUsageEvents`（导出；增量解析 + 按天裁剪 + 缓存 `state`）、`addToBucket`（每笔按发生时刻计价，未知模型记诊断）、`collectUsage`（导出；`today` 汇总三类事件，`turn` 只取主会话）、`usageDiagnostics`（导出；含 `holidayYears` / `holidayTableCoversCurrentYear`） |
| `mood`（注释） / `function createMoodTracker` | **情绪追踪** | 权威数据源 `ctx.get('agents')`（AgentRegistry），不可用时退回事件机（`MOOD_ACTIVITY_EVENTS` / `MOOD_CLEAR_EVENTS`）；`MOOD_INFER_TTL_MS=10min`、思考窗口 2500ms、完成窗口 2400ms；诊断写 `cache/mood.log` |
| `function apply` / `webServer.register` | **apply / 路由** | 8 个 `webServer.register`（见第 11 节）；`usageMemo` |

---

## 11. host 路由一览（index.js，8 个注册）

全部挂在 DSH 自带 webServer 上，前缀 `/fairy-zzz/`；`?diag=1` 绕过记忆化并附诊断字段。注意 DSH 的 `webServer.register` 支持 **prefix 匹配**（第 2、3 条注册的是 `/fairy-zzz/assets` 与 `/fairy-zzz/audio` 子路径），其余是精确方法 + 路径。

| 方法 | 路径 | 行号 | 返回 / 行为 |
| --- | --- | --- | --- |
| GET | `/fairy-zzz/mood` | 1160-1183 | `idle / thinking / working / done` 字符串（`ctx.get('agents')` 权威快照；`?diag=1` 带诊断）；记忆化 300ms |
| GET | `/fairy-zzz/assets/<file>` | 1184-1207 | assets 目录静态文件；`sendFile` 处理 ETag / Last-Modified / 304 / HEAD / Range / 206 / If-Range；前缀路由，`decodeURIComponent` 包 try/catch，坏 URI → 404 JSON |
| GET | `/fairy-zzz/audio/<hash>.wav` | 1208-1229 | `cache/` 下的合成音频；只接受 40 位十六进制文件名（防目录穿越）；坏编码同样 404；一年 immutable 缓存 |
| GET | `/fairy-zzz/health` | 1230-1254 | `{ ok, engine, engineHome, engineManaged, voiceHome, voice, speed, on, seen, mood }`；引擎状态记忆化 1500ms |
| GET | `/fairy-zzz/usage` | 1255-1277 | v1.3.0 新增：`collectUsage()` 的 `{ ok, now, peak, today, turn }`（字段见 11.1）；异常 → 500 `{ ok:false, error }`；记忆化 3000ms |
| GET / POST | `/fairy-zzz/voice-home` | 1278-1319 | GET 返回当前引擎目录与来源（`voiceHomeSource()`）；POST 校验并写 `voice-home.txt`；成功后清缓存 |
| GET / POST | `/fairy-zzz/engine` | 1320-1348 | GET 引擎进程状态；POST `{ action: 'start' \| 'stop' }`；记忆化 1500ms |
| POST | `/fairy-zzz/tts` | 1349-1391 | `{ text }` → `{ url, cached, seconds }`；`cleanText` 清 markdown / 代码块、截 500 字；串行队列 + 磁盘缓存 |

### 11.1 `/usage` 返回字段（v1.3.0）

```json
{
  "ok": true,
  "now": 1762000000000,
  "peak": {
    "offPeak": false,
    "label": "十倍电费",
    "window": "工作日（法定节假日除外）09–12、14–18 十倍电费，其余时段五倍电费",
    "remainMs": 3600000,
    "nextAt": 1762003600000,
    "nextClock": "18:00",
    "next": "1 小时 0 分后转五倍电费"
  },
  "today": { "hit": 0, "miss": 0, "out": 0, "cost": 0, "calls": 0 },
  "turn": null
}
```

- `today`：北京时区当天 0 点起算；`hit` / `miss` / `out` 是 token 数，`miss = input + cache-write`，`cost` 单位为人民币元。v2.3.1 起计入三类付费事件：`assistant/message`、`assistant/attempt`（流内 usage）与 `compaction/summary`（上下文压缩时独立付费的摘要调用）；`calls` 按计费样本计数（替换槽的差额事件不另计一次调用，全 0 样本不计）。
- `turn`：**主会话**（header 非 seeded 且 `origin` 不是 `subagent` / `side`）里最近修改的会话文件的最后一轮（`turn` 序号）统计；摘要事件没有 turn 序号，不计入本轮；spawn 子会话仍在 `today` 里照常计费，只是不参与 `turn` 的选择。可能是 `null`（若该 session 最后一轮完全落在昨天，会被按天裁剪掉——上游接口同样允许 null）。
- `peak`：工作日 09:00-12:00 / 14:00-18:00 为高峰；周末与 `HOLIDAY_RANGES` 内的法定节假日（2026–2027：元旦、春节、清明、劳动节、端午、中秋、国庆的放假日期，首尾都算，官方文号与链接见 `index.js` 注释）全天低价；调休上班日不单独处理——落在周末就按周末空闲（2027 年 1/31、2/14、5/8、9/26、10/9 均如此），落在工作日则按「工作日且非法定节假日」自然计高峰；缺年份退回「纯工作日」规则，用 `?diag=1` 的 `holidayYears` / `holidayTableCoversCurrentYear` 核对。`remainMs` 精确到毫秒，`nextClock` 是 `HH:MM`；`nextAt` 由 `nextPeakFlip` 逐分钟找第一个翻转整分（搜索上限 16 天，覆盖春节 10 天 15 小时 / 国庆 7 天 15 小时的最长谷段），节假日里稳定指向节后第一个工作日 09:00。v1.3.3 起 `label` 直接返回「五倍电费 / 十倍电费」，`window` / `next` 也用同一口径（谷时 5 倍、峰时 10 倍）；v1.3.4 起 `window` 补上「其余时段五倍电费」，v2.3.1 起补上「法定节假日除外」，气泡 / 电费坞底部只展示这条规则行，倒计时留在倍率行（客户端对旧宿主缺「五倍」的 `window` 会自动补全）。
- `?diag=1` 追加 `diag: { root, zstd, cached, files, recent, ms, at, seededSessions, skippedInherited, compactionCalls, attemptCalls, unknownModels, holidayYears, holidayTableCoversCurrentYear }`：`seededSessions` 是本次扫描到的 seeded 会话数，`skippedInherited` 是被丢弃的继承事件数，`compactionCalls` / `attemptCalls` 是今日计入的摘要 / attempt 调用数，`unknownModels` 是今日按 Flash 价兜底计价的模型名 → 次数，`holidayYears` 是节假日表覆盖的年份（当前 `["2026","2027"]`），`holidayTableCoversCurrentYear` 表示当前北京年份是否已在表内（false 说明该补新年份了）。

---

## 12. 静态资源、缓存与热路径

### 12.1 静态资源服务（index.js 166-311）

- 强 ETag = `size-mtime`（`etagOf`）+ `Last-Modified`；`If-None-Match` / `If-Modified-Since` 命中 → **304 空 body**；支持 `HEAD`（`sendFile`）。
- `Range` → **206** + `Content-Range`，`If-Range` 不匹配则回 200 全量（视频拖动 / 音频 seek 正常）。实测：`assets/boot-opt.mp4` 200 ETag 命中 304；`Range: bytes=0-99` → 206 `content-range: bytes 0-99/74349`。
- `assets/` 走 `public,max-age=0,must-revalidate`；`cache/` 下 40 位 sha1 命名的音频走 `public,max-age=31536000,immutable`（`IMMUTABLE_CACHE`）。
- `sendJson` 统一 JSON；`readBody` 上限 64 KB，防止超大 POST。

### 12.2 记忆化 TTL（`createMemo` / `createAsyncMemo` / `*_CACHE_MS`）

| 接口 | TTL | 常量 |
| --- | --- | --- |
| `/mood` | 300ms | `MOOD_CACHE_MS` |
| `/engine`、`/health` 里的引擎状态 | 1500ms | `ENGINE_CACHE_MS` |
| `/voice-home` | 3000ms | `VOICE_CACHE_MS` |
| `/usage` | 3000ms | `USAGE_CACHE_MS` |

`createMemo / createAsyncMemo`（330 / 350）都做 in-flight 去重；start / stop / TTS / 保存目录成功后主动清缓存。`?diag=1` 一律绕过。

### 12.3 用量统计的增量解析（552-903，v1.3.0 的热路径）

- 会话日志位置：`@DSH_HOME或~/.dsh` `/sessions/*/*/session.v4.jsonl.zstd`（`sessionFiles`，两级遍历；只扫 mtime ≥ 当天 0 点 − 2 天的文件）。
- 每个文件缓存 `{ mtimeMs, size, events, parsedTo, pruneBefore, state }`（`usageCache`，上限 `USAGE_CACHE_MAX = 256`）；mtime / size 没变直接复用，变了从 `parsedTo` 继续解析新增的 zstd 帧；`state`（seeded 挂起 / 继承切点 `cutSeq` / 替换槽 `last` / 当前模型 / 跳过的继承事件数）随缓存持久化，跨增量帧保留。
- `zstdFrameLength()` 按 RFC 8878 逐字节算 frame 长度，**不能**把整个文件丢给 `zlib.zstdDecompressSync`（多帧拼接会失败），也**不能** `TextDecoder` 解原始字节（payload 里可能出现伪 `b5 2f fd` 魔数）。
- 解析出的事件按 `isPeakAt(ev.time)` 逐笔计价（`addToBucket`），所以跨峰谷边界的一轮回答会拆成两档；只保留 ≥ `todayStart` 的桶（跨天裁剪，`pruneBefore`）。
- 冷启动开销：真实 HTTP harness 实测 `/usage` 冷 505–608ms（190 个 session 文件、8 个近期文件），热 ~20ms；`?diag=1` 示例 `{ zstd: true, cached: 8, files: 190, recent: 8, ms: 16–23 }`。前端请求时机：v1.3.0 是点开气泡才请求；v1.7.5 起改为 `BillDock` 常驻后每 20s 一次（冷启动那一次仍发生在 dock 之后，不落在开机路径上）。

- **事件口径（v2.3.1，对齐 DSH 0.4 的 `dsh-token-meter/src/usage-projection.ts`）**：`applyUsageEvent` 逐事件维护 `state` 并把计费样本 push 进 `events`（每条带 `time` / `seq` / `turn` / `model` / token 差量 / `kind`）
  - `assistant/message` 取 `data.usage`，缺省回退到流里最后一个 `usage` chunk；`assistant/attempt` 只认流内 usage；模型优先 `message.source.model`，缺省用最近一次 `model/selection` 或 `request/context` 记录的模型（attempt 事件本身不带模型）。
  - 同 `(turn, step)` 的后一个样本按官方「替换槽」只记差额（事件带 `replaces: true`，`addToBucket` 不另计调用）；`llm/retry-started` 或带 `finish` chunk 的 `assistant/attempt` 关闭替换槽，下一次尝试重新全额计入；全 0 样本不计调用次数。
  - `compaction/summary` 按 `data.model` + `data.usage` 独立计费（`kind: 'compaction/summary'`，`turn` 为空），与 `assistant/message` 同价目表、同峰谷规则。
  - seeded 会话（header `isSeeded === true`）丢弃继承前缀直到**最后一个** `session/end-seed { data.inherited === true }`（按 `seq` 切；普通会话里 `data={}` 的 end-seed 不是继承标记）；`seededPending` / `cutSeq` 存进缓存状态，迟到但更晚的标记会把此前误收的继承事件按 `seq` 剔除并清空替换槽（嵌套 fork）。`origin=subagent` 的 spawn 子会话不 seeded，照常全额计费。
- 正确性对照（v2.3.1）：4 个合成夹具（fork 1.5006/2、spawn 1.506/2、compaction 1.248/2、attempt 0.0156/2）与真实日志同一时刻快照对账全部通过；真实快照下插件 `today` 与「官方 `tokenUsage` 投影 + `compaction/summary`」逐 token / 次数 / 金额相等（`fairy-billing/verify_fix.mjs`）。`tests/usage.test.mjs` 用 `node:test` 覆盖以上规则（13 项，`npm test`）。
- 正确性对照（v1.3.0，历史）：3 份真实日志（1,102,484 + 7,485,134 + 1,002,876 B）上，新旧实现 `today` 完全一致（hit 56,786,176 / miss 1,570,036 / out 815,636 / cost 5.968303520000003 / calls 553）。

### 12.4 host 不热重载

`index.js` 改动**必须重启 DSH 桌面端**才生效；`client.js` 改动整页刷新即可。证据：DSH asar 内 `cordis.patch.yml` 的 `dsh-hmr` 配置 `root: []`（"module roots are opt-in"），即插件源码不在热重载根名单里。

---

## 13. 资产清单（assets/ 与 docs/img/）

### 13.1 运行期资产（仓库发布）

| 文件 | 大小 (B) | 说明 |
| --- | --- | --- |
| `assets/boot-opt.mp4` | 2,394,692 | 1280×720 crf27 重编码，保留音轨；开机视频 |
| `assets/poster.jpg` | 77,642 | 开机静态 poster（`boot-fill` 模糊铺底） |
| `assets/hero.webp` | 23,014 | 1600×1017 q82 背景图 |
| `assets/icon-180.png` | 32,158 | 插件图标 |
| `assets/zzz-pattern.webp` | 30,356 | 1600×1746 字墙底纹（v1.7.5）：深色画布的背景层 |
| `assets/voice/greet-*.mp3` | 合计 2,708,325（25 段：原 5 段 404,577 + 新增 20 段 2,303,748；v1.5.1 按原草稿重录后） | 预录问候：每个时段 5 条，按时段随机播放且不连续重复；`text` 是屏幕简洁版、音频是富文本台词，二者允许不一致 |
| `screenshots/*.png` | 6 张 | README / 插件列表用截图（01 boot、02 greet、03 eye states、04 voice settings、05 appearance settings、06 main） |
| `docs/img/*` | 19 个（自绘对照 7 + 官网 / wiki 参考 12） | 文档配图（见下）。皮肤期快照、电费读数、GPU 前后对照共 20 张窗口截图在 v1.7.5 全部移除——它们都带着侧栏工作区名与会话标题（见 13.3） |

`docs/img/` 实测大小：`before-after-dock-eye.png` 234,947；`eye-layers.png` 158,469；`eye-lively-before-after.png` 233,082；`gpu-attribution.png` 63,363（自绘柱状图）；`greet-lift-before-after.png` 619,931；`hero-brand-mark.png` 52,357；`lid-edge-fix.png` 412,667（半闭眼白边修复前后对照）；`ref-*.jpg` 12 张为官网 / wiki 截图。**`eye-lively-before-after.png`（眼球动效前后对比）与 `eye-layers.png`（眼球渲染管线示意）在 v1.6.0 按「单 SVG + 15fps 向量重绘」重绘**。

### 13.3 截图规矩

仓库里不放"整窗截图"：侧栏会带出工作区名、会话标题、电费余额这类私人信息。需要配图时只截三样：眼球本身、字标、自绘图表；确需整窗时用无账号的空白 profile 现拍，不拿日常窗口（README 的「新对话的主界面」即按此规矩在无账号空白 profile 中现拍，因此电费余额为「—」）。

### 13.2 不发布的东西

- `cache/`：TTS 合成音频 + `mood.log`，体积随使用增长，已在 `.gitignore`。
- `voice-home.txt`：本机引擎绝对路径（隐私）。
- GPT-SoVITS 权重、参考音频、推理引擎：体积与许可原因均不随包发布。

---

## 14. 性能：核心改动与数据

### 14.1 核心改动

1. 删除常驻 `requestAnimationFrame` 主循环 → CSS `@keyframes`（0 rAF/s）。
2. 删除每帧 SVG 写 `transform` / 12 步二分缓动 / 5 份克隆逐帧同步（克隆只在花屏时 `display:block`）。
3. 眼睑半闭眼形状静态化（唯一有意简化的动效）。
4. 开机动画两路视频 → 单路 `boot-opt.mp4`；去掉全屏 `blur(46px)` 铺底。
5. 常驻模糊 / 滤镜改为静态多层渐变。
6. 轮询感知 `document.hidden`（mood 900ms、health 5s），in-flight 去重。
7. dock 定位缓存容器、合并 resize 定时器，杜绝周期性全量 `getBoundingClientRect`。
8. `React.memo` 包裹眼睛 / 氛围层；淡出后 `visibility:hidden`。
9. v1.2.0：两处全屏动画层静态化 / 降频（背景漂移删除、氛围光呼吸改 500ms JS 环境时钟）。
10. v1.3.0：新增 UI 全部走**按需 / 静态 / 交互期**路径 —— 用量气泡只在展开时挂载并只在此期间跑 1s 倒计时、刻意无 `backdrop-filter`、主题只切 `html[data-fz3-theme]` 静态覆盖、欢迎页改文案用 `MutationObserver` 取代 900ms 轮询、`/usage` 由 host 增量解析 zstd 且 3s memo。**不新增任何常驻动画 / 定时器。**
11. v1.3.1：拖拽重写为**只写元素自身 `transform` + rAF 合并**（不再每帧写 `:root`，165 Hz 下零长任务）；用量改 dock 后 700ms 预取 + TTL 缓存（点开 65–166ms）；气泡点外 / Esc 关闭只挂两个被动监听；落位用 170ms `el.animate` 补间替代 1.35s CSS `left/top` 过渡；遮挡让位用一次 `elementsFromPoint` + 祖先 `z-index` 比较，无轮询。**依旧不新增任何常驻动画 / 定时器。**
12. v1.5.0：**眼徽动效全部搬到 HTML 图层**（4 份静态 SVG 副本），持续动画只动 `transform` / `opacity` 并用 `steps()` 量化到 15fps；通量周期统一为 1/15s 整数倍；删除 `FZ3_LASH_PERIOD_S` / `lockLashFrame`；氛围光 500ms JS 时钟改回 CSS `14s steps(14)`（1fps）；新增的目光微动是**低频 2 次 CSS 变量写入**（4–9s 一次），不是常驻循环。GPU 9.3–11.8% → 1.9–2.3%，渲染进程 CPU 47–54% → 4.5–6.6%。
13. v1.6.0：**眼徽改成单 SVG + 15fps JS ticker 写 SVG 属性**（修 v1.5.0 合成层旋转 / 缩放导致的边缘重采样）；光晕 / 脉冲 / 氛围光仍是 CSS 时间线；ticker 在页面隐藏时停表、相位用 `clockElapsed` 维护。代价是隔离 harness +0.5 GPU 点 / +0.8% 主线程，真实页面噪声内；换到的是边缘永远按设备像素矢量重绘。
14. v1.6.2：**只删设置项与改问候选择逻辑**（外观三档移除、试听每次随机抽一条，O(1) 内存），不新增动画 / 定时器，GPU 与主线程占用与 v1.6.1 相同。

### 14.2 主线程（headless Chrome 156，10 秒稳态，同机同 harness）

| 场景 | 优化前 | 优化后 | 降幅 |
| --- | --- | --- | --- |
| 侧栏待机 dock idle | 31.2% | **1.8%**（复测 1.0%） | −94% |
| 模型思考 thinking | 30.9% | **1.6%** | −95% |
| 问候页待机 greet | 41.1% | **2.5%** | −94% |
| 开机 boot | 0.4% | 0.4% | 持平 |

其它 dock idle 指标：Script 2.0% → 0.1% core；Recalc Style 8.9% → 0.6%；Layout 1.3% → 0.1%；rAF 158 次/秒 → 0；首屏下载 ≈9.0 MB → ≈2.9 MB（−68%）。

### 14.3 GPU（v1.2.0 修复，165 Hz 高刷屏 dock 待机）

| 变体 | GPU 引擎平均 |
| --- | --- |
| v1.1.1 原样 | 43.1% |
| 只关眼徽四层呼吸 / 睫毛 / 脉冲环 | 42.6%（可忽略） |
| 只关 `body::after` 网格层 | 40.9%（可忽略） |
| 只关氛围光呼吸 + 闪光 | 36.9%（−6.2） |
| 氛围层整层 `display:none` | 29.9%（−13.2） |
| 只把背景漂移静态化 | 23.4%（−19.7） |
| 漂移静态化 + 氛围光呼吸 / 闪光关 | 5.2%（−37.9） |
| v1.2.0 最终版 | **5.1%** |

- 结论：成本不在 128px 眼徽，而在两处**全屏动画层**（`body::before` 40s 漂移、`.fz3-atmos-glow` 14s 呼吸 + `mix-blend-mode:screen`）；165 Hz 下每帧整屏合成，代价随刷新率线性放大。
- 真机对照：未刷新仍跑旧 `client.js` 的真实 Electron（1624×977、dpr 1.5）dock 待机约 **17.9%** GPU；用户原始反馈核显 80–90% vs 关插件 ~10%。刷新到 v1.2.0 后的真机数字待验证。
- 旧版已知例外（v1.3.1 已修）：v1.2.0–v1.3.0 拖拽眼徽时每次 `pointermove` 写 `--fz3-dock-x/y` 到 `:root`，会让整页样式失效重算，165 Hz 下拖动明显卡顿；v1.3.1 改为只写元素自身 `transform` 并用 `requestAnimationFrame` 合并，落位后才一次性写变量（见 14.4）。
- v1.2.1 / v1.3.0 / v1.3.1 均未触碰上述渲染路径（v1.3.1 只在 `pointerdown` 时把 `.fz3-atmos` 的 inline `mix-blend-mode` 改 `normal`、松手恢复），第 14.2 / 14.3 节数据继续有效。

### 14.4 交互路径（v1.3.1 / v1.3.2，headless Chrome，1602×944 @ dpr 1.5，165 Hz）

| 指标 | v1.3.0 | v1.3.1 | 做法 |
| --- | --- | --- | --- |
| 拖动 24 次 `pointermove` 的 JS 总耗时 | 每个事件都写 `:root` 变量 → 整页样式失效重算，165 Hz 下明显掉帧 | **146–201 ms**，无 >50 ms 长任务 | 只写眼徽自身 `transform` + `requestAnimationFrame` 合并；`data-dragging` 下临时关脉冲环与全屏 `mix-blend` |
| 点击眼徽 → 气泡出数 | 每次现拉 `/usage` + balance（宿主冷解析约 0.5 s 起） | **65–166 ms**（缓存命中） | dock 后 700ms `prefetchUsage()`，TTL 60 s / 30 s，`visibilitychange` 过期再补 |
| 松手 → 落位 | 1.35 s CSS `left/top` 过渡滑行 | 60 ms 内贴边，170 ms `el.animate` 补间 | 先 `applyPos` 写变量与 `localStorage`，再补间 `transform` 余量到 0 |
| 遮挡 | 可能落在鲸鱼挂件等 `z-index` 更高的元素下面 | 沿吸附边向内 72/144/216/288/360 px 自动让位 | `ourStackZ()`（本层祖先最高 z）vs `foreignZAt()`（`elementsFromPoint` 过滤自身后的最高 z）比较 |
| 拖拽 / 吸附边界（v1.3.2） | 整个窗口（含侧栏、标题栏） | **会话内容区**：左 = 侧栏右缘、上 = 标题栏底缘、右 / 下 = 窗口边缘 | `onCoreDown` 时 `measureRegion()` 现场量一次（`[class*="_sidebarCol"]` + 首个 `header`，header 含 tabs 时自动变高）；拖动期不读布局 |

- 唯一新增的常驻成本是 `document` 上两个被动监听（`pointerdown` 捕获用于点外关闭、`visibilitychange` 用于补预取），都只在气泡打开 / 到 dock 后挂载，卸载时移除；v1.3.2 的额外测量只在 `pointerdown` 发生一次，拖拽期仍零布局读取。
- 没有 `scroll` / `resize` 高频监听；`ResizeObserver` 均 220–260 ms 去抖；拖动期间不 `setState`（只有首次超过 4 px 时置一次 `data-dragging`）。

### 14.5 眼徽动效重做（v1.5.0）

| 指标（dock 待机） | v1.4.0 | v1.5.0 | 变化 |
| --- | --- | --- | --- |
| GPU 引擎平均占用（隔离 harness，只加载插件 CSS + 眼球 DOM） | 9.3–11.8% | **1.9–2.3%** | 约 −80% |
| 渲染进程 CPU（单核 %，同上 harness） | 47–54% | **4.5–6.6%** | 约 −90% |
| GPU（DSH 真页面，新旧 `client.js` 同轮 A/B，测的是还带彗星层的中间版本） | 14.6–14.9% | **4.4%** | 约 −70% |
| 常驻动画数量 | 6（SVG 内部 4 层呼吸 + 睫毛 + 脉冲，165fps） | 4（叶片 / 眼球 / 光晕 / 脉冲，15fps） | 帧数 1/11 |

- 关键实验：把 SVG 内部动画改成 `steps()` 量化无效（13.3 vs 13.9）；JS 每写入一次样式约 +0.4 GPU 点，降频到 12Hz 也几乎不降（10.7 → 10.4）；同样内容搬到 HTML 图层后 `steps()` 动画 1.9%（相对 static 只 +0.9），但连续 165fps 合成仍 11.3%。
- 因此 v1.5.0 的三条硬规则：**①持续动画只在 HTML 图层上；②用 `steps()` 量化到 15fps 且周期取 1/15s 整数倍；③不用 JS 做持续驱动。**（v1.6.0 对「小面积高对比 SVG」例外，见 8.6 / 14.6）
- 完整实验数据、放弃方案与复现步骤见 [docs/PERFORMANCE.md](PERFORMANCE.md) 第 10 节。

### 14.6 眼徽改回单 SVG 向量重绘（v1.6.0：修边缘重采样）

v1.5.0 的合成层方案在性能上最优，但旋转 / 缩放已经栅格化的 SVG 位图会让眼睑 clip 硬边与深蓝眼眶出现台阶 / 发虚。v1.6.0 改成单 SVG + 15fps ticker 写 SVG transform 属性（见 8.6）。**代价与收益**：

| 指标 | v1.5.1（4 层合成 + CSS steps） | v1.6.0（单 SVG + 15fps JS） | 说明 |
| --- | --- | --- | --- |
| GPU 引擎平均（隔离 harness，dock 待机） | 0.99% | **1.52%** | +0.53 点 |
| 主线程（同上） | 0% | **0.8%** | +0.8 点 |
| 静态底噪（所有动画关掉） | 0.40% | 0.40% | 同一静态基线 |
| 8fps 变体（放弃） | — | 1.05% / 0.5% | 旋转每步 7.5°，肉眼太跳 |
| GPU（DSH 真页面同一页面同轮 A/B，headless 1138×640 dpr1.5） | 2.28% | 2.10% / 1.98% | 噪声内，没有上升 |
| 主线程 TaskDuration（同上，两次 run） | 3.69% / 2.14% | 3.28% / 4.73% | 噪声 ±1.5pp，趋势 +0.5–1pp |
| 清晰度（192px 原生截图 Laplacian 梯度） | thinking 30.43 / idle 30.83 | **thinking 31.00 / idle 32.05** | +2% / +4% |

- **收益**：边缘永远按当前设备像素重新抗锯齿；旋转 / 缩放的中间帧不会再出现位图台阶。半闭眼（thinking）的眼睑弧线与深蓝眼眶在 420px 放大截图里恢复平滑，与 v1.3.3 单 SVG 观感一致。
- **代价**：隔离 harness +0.5 GPU 点 / +0.8% 主线程；真实页面 A/B 在噪声内。相对 v1.4.0 的 9.3–11.8% / 47–54% 仍是约 1/6 与 1/50。
- **放弃的方案**：8fps（省 0.5 点但叶片每步 7.5° 太跳）；保留 4 层合成只改边缘（位图重采样是本质问题，改边缘无解）。
- 复现：`iso/bench.mjs`（隔离 4 变体）+ 真页面 A/B（同一 Chrome 会话、磁盘换 `client.js` + `Page.reload`，用 DOM marker 断言换版成功）；完整步骤见 [docs/PERFORMANCE.md](PERFORMANCE.md) 第 11 节。

---

## 15. 开发与发布

### 15.1 本地改动的标准流程

```powershell
# 1) 语法检查（宿主是 Node；client.js 是浏览器模块，node --check 也能查语法）
node --check client.js
node --check index.js

# 2) 通过后同步到安装目录（DSH 从这里加载）
Copy-Item .\client.js .\index.js C:\Users\SkyWingDN\.dsh\plugins\dsh-fairy-zzz\ -Force
# 若动了 docs/README，也同步：Copy-Item .\README.md, .\docs\*.md ... -Force

# 3) 整页刷新（client.js）或重启 DSH（index.js）验证
```

### 15.2 打版本与发布（1.3.0 示例）

```powershell
# 1) package.json 的 version 改成 1.3.0
# 2) 看现有 tag 与 HEAD（本例从 v1.2.1 之后发 v1.3.0）
git tag --list
git log --oneline -3

# 3) 提交 + 推分支
git add client.js index.js package.json README.md docs/
git commit -m "v1.3.0: usage/balance bubble, draggable eye badge, theme modes, welcome copy, host /usage"
git push origin main

# 4) 打 tag 并推送
git tag -a v1.3.0 -m "v1.3.0"
git push origin v1.3.0

# 5) 发布后核对哈希
Get-FileHash .\client.js -Algorithm SHA256    # 与安装目录副本比对，应完全一致
Get-FileHash .\index.js  -Algorithm SHA256    # 哈希随版本变化，不要照抄旧值
```

发布前检查：`git status` 里不应有 `cache/`、`voice-home.txt`；`package.json` 的 `files` 已含 `docs`；`dsh.client` 仍是 `{ platform: 'web', immediately: true, inject: [] }`。GitHub release 说明直接抄第 19 节对应行。

---

## 16. 验证清单（改完必须过）

### 16.1 DOM 断言（DevTools Console）

```js
// 基础层
document.querySelectorAll('.fz3-layer').length            // 1
document.querySelector('.fz3-core') !== null              // true
document.querySelectorAll('.fz3-hero-brand').length       // 欢迎页时为 1
document.documentElement.dataset.fz3Theme                 // 'dark' | 'light'
// v1.3.0
document.querySelector('.fz3-set-seg') === null            // v1.6.2 起外观开关已删
document.querySelector('.fz3-bill') !== null            // 电费读数常驻侧栏底部
document.querySelector('.fz3-peak-badge')                 // 气泡打开后存在
localStorage.getItem('fairy.zzz.theme-mode')              // null（v1.6.2 起不再使用）
// v1.6.0 单 SVG 向量重绘
document.querySelectorAll('.fz3-eye-svg').length            // 1
document.querySelectorAll('.fz3-eye-svg svg').length        // 1（静态 FAIRY_EYE_SVG）
document.querySelector('.fz3-eye-svg #fz3-drift')           // 运行时插入，非 null
document.querySelector('.fz3-eye-svg #sclera').getAttribute('transform')   // v1.7.6 起五层各自缩放，运行时写入
document.querySelectorAll('.fz3-eye-gaze,.fz3-eye-plate,.fz3-eye-blades,.fz3-eye-anatomy,.fz3-eye-shine').length  // 0（v1.5.0 的层已删）
document.querySelector('.fz3-eye').getAnimations({subtree:true}).map(a => a.animationName)
// ['fz3-halo-breathe','fz3-lash-pulse']（叶片 / 眼球 / 目光已改为 JS ticker）
document.querySelector('.fz3-eye-svg #corners').getAttribute('transform')   // 两次读取应不同，如 rotate(18.75 80 80)
document.querySelector('.fz3-eye-svg #fz3-lid-clip-main path').getAttribute('transform')  // 思考态 translate(0 15.xx) … scale(1 0.xx) …，待机为 null（id 由 cache() 改名，仍用 #fz3-lid-clip 查会命中别处的副本）
document.querySelector('.fz3-eye-svg #fz3-drift').getAttribute('transform') // translate(x y) rotate(r 80 80)，14s 内会变
document.querySelector('.fz3-eye').getAttribute('data-lid')  // idle 时为 null；thinking/working 时为 'thinking'
// v1.7.6：主眼眼皮真的会动（v1.6.0 的 #fz3-lid-rim 已删，这里改验独占 id 与行内 clip-path）
document.querySelectorAll('#fz3-lid-clip').length          // 7 上下（主眼那份已改名，其余是花屏克隆 + 品牌位 / 字标）
document.querySelectorAll('#fz3-lid-clip-main').length     // 1（只有主眼）
getComputedStyle(document.querySelector('.fz3-eye-svg .fz3-anatomy')).clipPath  // 思考态 'url("#fz3-lid-clip-main")'，待机 'none'
```

### 16.2 headless Chrome 真实加载（v1.3.0 流程）

开发时用一次性 headless Chrome harness（临时目录，已随交付清理，未随包发布）。要点：

1. 自签 cookie 连当前 Web GUI 端口（历史值 12505 / 12489 / 10388 等；**cookie 的 authority 必须与该端口一致**，换端口要重签），用 CDP 打开页面。
2. 等 `#root` 出现（约 2.5s）→ 点欢迎页的「继续」→ 断言 `.fz3-layer` / `.fz3-hero-brand` 数量。
3. 等 `data-phase` 变成 `greet` / `dock`，点 `.fz3-skip2`；读 `.fz3-core` 的 rect、`--fz3-dock-x/y`、`pointerEvents`、`cursor`。
4. `fetch('/fairy-zzz/usage')` 断言 `status 200、ok:true`、keys 含 `now/peak/today/turn`、`peak.label` 有值。
5. 读侧栏底部 `.fz3-bill` 的文本：应含「Fairyの电费」「电费余额」「今日电费」与倍率行；确认 `.fz3-bubble` 不存在（点击气泡已删除）；截图。
6. 拖拽 6 步（x−40·i, y+14·i）→ 读 `--fz3-dock-x/y` 与 `localStorage['fairy.zzz.dock-pos']`、确认气泡关闭。
7. 点两次「试听问候」→ 读 `.fz3-set-note` 里「刚刚试听：…」两行应不同（同一会话也不复用）；切换 DSH 深浅色 → 断言 `html.dataset.fz3Theme` 始终是 `dark`（v1.7.5 起固定深色，浅色覆盖暂时走不到）；设置页不应再有 `.fz3-set-seg`。
8. 检查欢迎页标题 / 预览徽章文案（v1.3.0 改写）与 console 里 error / exception / warning 为零。

产物截图：无。v1.7.5 起不再把整窗截图入库（见 13.3），文档配图只留眼球 / 字标 / 自绘图表。

### 16.3 host 自检

```text
GET /fairy-zzz/health          → 200 { ok:true, engine, mood, ... }
GET /fairy-zzz/mood            → 200 idle/thinking/working/done
GET /fairy-zzz/usage?diag=1    → 200 { ok:true, now, peak, today, turn, diag:{ root,zstd,cached,files,recent,ms,at,seededSessions,skippedInherited,compactionCalls,attemptCalls,unknownModels,holidayYears,holidayTableCoversCurrentYear } }
```

v1.3.0 的回归 harness（`tmp/merge/`，一次性）：`t7-routes.mjs`（8 个路由真实 HTTP 断言，T7-ROUTES-PASS）、`t7-engine.mjs`（fake engine：recover / fail-once / fail5xx / race 全 PASS；旧模块可复现 H1 死进程缓存）、`t7-usage-frames.mjs`（payload 内含伪 `b5 2f fd` 不拆帧、partial last frame、prune）、`t7-usage-compare.mjs`（3 份真实日志，新旧实现 today 完全一致）。

---

## 17. 已知坑与排错

1. **DSH 版本升级可能改槽位 / DOM 结构**：品牌位、hero 标题、`_brandIdentity` 这类 `class*="_xxx"` 选择器最脆弱；出问题先 `grep` asar 里的槽位名 / 类名重新对齐（4.3 / 4.4）。
2. **single 槽位抢注册会抛错**：想覆盖别人的 single 槽必须换 priority（更小值赢）。
3. **不要自己打包 React**：`require('react')` 拿宿主单例。
4. **`ctx.effect` 里注册的东西要能在卸载时清理**；所有 register 包 `guard`，坏一个不能拖垮整个 UI。
5. **host 不热重载**（12.4）：改 `index.js` 必须重启；改 `client.js` 刷新页面即可。
6. **GUI 端口不是固定的 12505**：harness 的 cookie authority 必须跟着实际端口；换端口要重签 cookie。
7. **被遮挡的窗口会被浏览器判 hidden**，动画 / 轮询暂停，测出 0 —— 测量时窗口必须置顶且不被遮挡（9.2）。
8. **不要用定时器驱动 `:root` 自定义属性**（8.5 的 4.055s vs 0.82s 教训）；低频更新写元素自身内联 `style`。
9. **不要给常驻全屏层加 `backdrop-filter` / `blur()` / `mix-blend-mode` 动画**。
10. **`pointercancel` 不能当 click 处理**：拖拽被系统打断时只清拖拽态，不能触发气泡 toggle（`onCoreCancel`）。
11. **zstd 会话日志不能整文件解压、也不能 TextDecoder 当文本切**：多帧拼接 + 二进制 payload，必须按 RFC 8878 算帧边界（12.3）。
12. **`/usage` 的 `turn` 可能为 null**：某 session 最后一轮完全在昨天会被 prune 掉，前端必须容忍 null。
13. **价目表 / 节假日按年维护**：`PRICES`（665）、`PEAK_RANGES`（675）、`HOLIDAY_RANGES`（689-704）硬编码，跨年必须更新，否则花费与峰谷判断会错。新年份补法：国务院办公厅通常在前一年 11 月发布次年安排，在 `HOLIDAY_RANGES` 表尾追加该年 7 段放假日期（区间首尾都算、只收放假日期，调休上班日不进表），更新上方注释里的文号 / 链接，并在 `tests/holiday.test.mjs` 补一组对应年份的官方日期断言（写测试时直接照通知原文抄，不要从实现反推）；漏补时 `/fairy-zzz/usage?diag=1` 的 `diag.holidayTableCoversCurrentYear` 会变 false，`diag.holidayYears` 显示当前覆盖到哪年。
14. **`readMessageText` 必须在单条消息内取文本**：取全页会连侧栏 / 设置面板一起念出来。
15. **缓存目录不要提交**：`cache/`、`voice-home.txt` 都在 .gitignore；发布前 `git status` 复核。
16. **问候音频的台词与屏幕字幕是两套文案**：`GREET_LINES` 里 `file`（mp3）是富文本台词、`text` 是给屏幕看的简洁理解版，两者**允许不一致**（v1.4.0 起就是这样，v1.5.1 已在文档中澄清）；改 `text` 不必重录音频，只有改音频台词本身才需要重录（方法见 13.1）。另注意引擎行为：①`cut5` 的切分符号集合只含**半角** `;`、不含全角 `；`，全角分号处不会切；②切完还会走 `TextPreprocessor.merge_short_text_in_array(threshold=5)`，把累计不足 5 字的短片段合并——「我值班。」（4 字）与「您不睡，」（4 字）会被合并回同一片段，所以**仅把「；」改成「。」也只得到模型自然的 ~0.2s 微停顿**。要让停顿明显，除了改标点，还要在合成后对 wav 该处追加静音（v1.5.1 追加 0.20s，总停顿 0.44s）再编码 mp3；或者调整前后文让该片段本身 ≥5 字。
17. **不要让合成层去旋转 / 缩放 SVG 位图**（v1.5.0 的教训，v1.6.0 已修）：把同一份 SVG 复制成多个 HTML 层、用 CSS `transform` 做旋转 / 缩放时，合成器搬的是已经栅格化的位图，眼徽这种高对比小图标（尤其 `clipPath` 裁出的眼睑硬边）会出现台阶 / 发虚，用户看到的就是「像素没覆盖到」。小面积图标要「会转」就必须让矢量重绘：单 SVG + 15fps ticker 写 `transform` 属性（见 8.6）；大面积 / 全屏层仍然只能静态或 `steps()`。
18. **同一份内联 SVG 被复制多份时，`url(#id)` 只解析文档里第一个同 id 元素**（v1.6.0 半闭眼白边的根因）：页面同时有 8 份 `#fz3-lid-clip`（主眼 1 + 花屏克隆 5 + 品牌位 / 字标 2）；主眼 `clip-path:url(#fz3-lid-clip)` 吃到的是**最靠前**的侧栏字标副本，而字标不在 `.fz3-eye` 作用域内、拿不到 `.fz3-eye .fz3-lid-clip-shape{transform:translateY(15.5px)}`，所以主眼实际裁切边界一直是 path 原始曲线 `y=75`（不是注释里写的 90.5）。教训：**眼睑 / clip 几何必须写死在 path `d` 里**，不要靠 CSS transform 调；重复 id 数量可用 `document.querySelectorAll('#fz3-lid-clip').length` 检查。裁切边界上的 AA 白边用同色 rim 描边（`#fz3-lid-rim`，thinking 态才显示）把「白压深」反转成「深压白」，静态绘制、零运行时开销。
    **v1.7.6 修正**：上面「必须写死」只对「想用 CSS 规则改形状」成立。要让它动起来的正解是——给主眼那份 clipPath 一个独占 id（`#fz3-lid-clip-main`），给主眼 `.fz3-anatomy` 写**行内** `clip-path:url(#fz3-lid-clip-main)`，再在 15fps ticker 里写那条 path 的 `transform`（§8.3 `stepLid`）。rim 描边已删：它画在固定边界上，眼皮一动就错位。

19. **问候页第一行小字被眼徽光晕压住**（v1.6.1）：`.fz3-copy` 的 `top` 是 `calc(--fz3-eye-cy + --fz3-eye/2 + --fz3-eye-gap)`，而 `.fz3-eye::before` 的静态柔光用 `inset:-13%`，比眼睛包围盒每边多探出 `0.13 × eye`（1610×949 下 39.5px）。于是 kicker（`H.D.D CORE // ONLINE`，高 12px）上半截正好落在柔光里，8–9.5px 细字在亮蓝底上的对比度只剩 ~1.2，看起来就像被图案盖住。
    **修法**：新增 `--fz3-eye-lift:clamp(12px,2.8vh,28px)`，只从 `.fz3-core` 的 `top` 里减掉（`calc(var(--fz3-eye-cy) - var(--fz3-eye-lift))`），`.fz3-copy` 锚点保持 `--fz3-eye-cy`——眼徽上移、文案原地，等于把两者的间距拉开一个 lift，而不是把整组内容一起上移。实测（headless Chrome，真实 GUI 1610×949 dpr1）光晕底边到 kicker 的净空：1610×949 = 19px、1440×900 = 19px、1280×800 = 16px、1100×700 = 15px（矮视口 `max-height:620` 本来就 `display:none` 掉 kicker）。
    **同时**把 kicker 颜色由 `rgba(150,172,255,.82)` 提到 `rgba(202,220,255,.96)`，并加一层 `text-shadow:0 1px 2px rgba(0,8,28,.62),0 0 10px rgba(40,90,220,.4)` 贴字形暗描边——纯静态声明，没有动画 / 滤镜 / 新图层，观感仍是「背景里的小字」但能读清。dock 态有显式 `top` 覆盖，不受 lift 影响；`boot → greet → dock` 的 top 过渡仍由同一条 1.35s transition 完成。

20. **设置项不要重复造开关**（v1.6.2）：外观三档看起来是「给用户选择」，但宿主本身已有深浅色设置，多一套只会带来 `localStorage` 键、事件、强制 token 双写与文档负担；现在只保留自动跟随。教训：**能跟随宿主就跟随宿主**，插件不要复制宿主已有的设置项。

21. **「试听 / 重放」类按钮不要复用缓存的选择**（v1.6.2）：问候音频是随机抽的，`currentGreeting()` 为了避免同一条反复播会缓存 `greetPick`；但「试听问候」如果直接调 `GREETING()`，就会一直播放开机时抽中的那条，看起来像按钮坏了。修法：把选择器拆成 `pickGreeting(forceFresh)`，试听显式传 `true`，并回显实际播放的台词，让用户确认换了一条。

---

## 18. 常见改法（recipes）

| 我想… | 改哪里 |
| --- | --- |
| 改问候台词 / 时段的语音与随机规则 | `GREET_LINES`（每时段 5 条 `{file,text}`）、`currentGreeting()`、`GREETING()`、`greetSlot()`；新增音频放 `assets/voice/`；改 `text`（屏幕字幕）不需要重录，改音频台词才要重录（见 17.16） |
| 改欢迎页标题 / 徽章文案 | `HERO_COPY`（中英各一套）；DOM 改写 effect 在 `FairySkin` 内（hero `MutationObserver` 段） |
| 改欢迎页眼标尺寸 / 光晕 | `HeroBrandMark` + CSS `.fz3-hero-brand` |
| 改眼徽大小 / 位置 | CSS 变量 `--fz3-eye` / `--fz3-eye-cy` / `--fz3-eye-gap` / `--fz3-eye-lift`（617 附近）+ dock 测量（`FairySkin` 内的 `measureRegion` / `regionBounds`） |
| 改叶片转速 / 眼球呼吸 / 目光微动 | `FZ3_RUNTIME`：`FZ3_ORBIT_MS/STEPS`、`FZ3_LENS_MS/STEPS/SCALE`、`scheduleGaze`；观感对照表见 8.4 |
| 改眼闪 / 花屏 / 光晕 / 脉冲 | `FZ3_RUNTIME`（`scheduleFlicker` / `scheduleGlitch` / `FZ3_FAULT`）+ CSS `@keyframes fz3-halo-breathe` / `fz3-lash-pulse` |
| 改电费读数 / 计价展示 | `BillDock`（侧栏底部常驻）；金额格式化 `yuan`、`clockText` |
| 改电费坞位置 / 外观 | 流内落点 `.fz3-bill-seat`（`BillDock` portal 到 `_settingsArea` 的 noticeRow 与 `_triggerRow` 之间）；老宿主 fallback 仍用 `--fz3-bill-bottom` / `--fz3-bill-reserve`（`BillDock` 内测量 effect，见 §22.12.1） |
| 改价目 / 峰谷时段 / 节假日 | index.js `PRICES` / `PEAK_RANGES` / `HOLIDAY_RANGES`（补新年份见 §17.13；覆盖情况看 `/fairy-zzz/usage?diag=1` 的 `holidayYears` / `holidayTableCoversCurrentYear`） |
| 改拖拽 / 显隐默认值 / 吸附距离 | `DRAG_KEY` / `EYE_KEY` + `FairySkin`；设置页在 `FairySettings` |
| 改外观跟随逻辑（无设置项） | `theme-watch` + CSS 浅色主题段 + `TOKENS` |
| 改眼徽渲染架构 | `CoreGlyph` 渲染 + `fz3EyeRuntime`（`cache` 里插入 `#fz3-drift` / `#fz3-lens`）+ CSS `.fz3-eye-svg`；改前先读 8.6 / 17.17 |
| 改眼徽 SVG 渐变 / 裁切 id | `EYE_SCOPED_IDS` + `eyeSvg(scope)`（`core` / `glitch-N` / `settings` / `brandmark` / `hero` / `sbbrand`）；元素 id 与 `#fz3-lid-clip` 不动（见 §22.12.2） |
| 改眼徽默认落位 / 双击右键复位 | `measureOnce`（`left=0` 兜底）/ `onReset` / `fz3:dock-reset`（见 §22.12.3） |
| 加一个槽位组件 | 末尾 `apply` 的 `mount()` helper 与注册区，照 4.1 写法 |
| 加一个 host 路由 | index.js `apply` 内照现有 `webServer.register` 写，并加 `guard` |
---

## 19. 变更记录

### 2.3.1（2027-01-01）

- **修复电费统计（R1）**：`readUsageEvents` 不只认 `assistant/message` 的 `data.usage`；`compaction/summary` 的独立摘要调用（`data.model` + `data.usage`）现在按同一价目表 / 峰谷规则计入 `today.cost` 与 `calls`。排查快照（2026-12-30 21:29）今日 3 次摘要合计 1.983296 元此前全部漏算，其中 2 次发生在子会话（1.296208 元）；全量历史 7 次共 4.024032 元。
- **修复 seeded fork 重复计费（R2）**：解析 header 的 `isSeeded` 与 `origin`；seeded 会话丢弃继承前缀直到最后一个 `session/end-seed { data.inherited: true }`（按 `seq` 切），普通会话里 `data={}` 的 `session/end-seed` 不是继承标记。`seededPending` / `cutSeq` 进 `usageCache` 状态，跨增量帧保留；更晚的 inherited 标记迟到时按 `seq` 剔除已误收的事件。spawn 子会话（`origin=subagent, isSeeded=false`）照常计费，绝不过滤。
- **修复 attempt 流内 usage 与流内回退（R3）**：`assistant/message` 缺 `data.usage` 时回退流内最后一个 `usage` chunk；`assistant/attempt` 只认流内 usage；按官方 `tokenUsage` 投影维护 `(turn, step)` 替换槽（同槽后续样本只记差额，事件带 `replaces: true` 不另计调用），`finish` chunk 或 `llm/retry-started` 关闭替换槽；全 0 样本不计调用次数；`model/selection` / `request/context` 为不带模型的 attempt 提供当前模型。
- **修复 `/usage.turn` 的会话选择（R4）**：`latest` 只在非 seeded、`origin` 不是 `subagent` / `side` 的主会话里按 mtime 选；最后一条事件是摘要（无 turn）时向前找最后一条带 turn 的样本。
- **诊断**：`/usage?diag=1` 的 `diag` 增加 `seededSessions`、`skippedInherited`、`compactionCalls`、`attemptCalls`、`unknownModels`；`usageDiagnostics` 改为命名导出供验收脚本 / 测试直接调用。未知模型仍按 Flash 价兜底（不硬编码未核实的价格），由 `unknownModels` 点名。 `diag` 另增 `holidayYears` / `holidayTableCoversCurrentYear`（见下条节假日修复）。
- **修复法定节假日峰谷（R5，用户报告 2027-01-01 元旦周五仍按工作日计费）**：`HOLIDAY_RANGES` 只到 2026 年、缺年份退回「纯工作日」是根因。按国务院办公厅《关于 2027 年部分节假日安排的通知》（国办发明电〔2026〕10 号，2026-11-05，https://www.gov.cn/zhengce/zhengceku/202611/content_7085102.htm ；国务院公报 2026 年第 32 号同文，https://www.gov.cn/gongbao/2026/issue_13106/202611/content_7086651.html ）补齐 2027 年放假日期：元旦 1/1–1/3（周五至周日）、春节 2/5–2/13（除夕至正月初八；1/31、2/14 周日调休上班）、清明 4/3–4/5、劳动节 5/1–5/5（5/8 周六上班）、端午 6/9、中秋 9/15、国庆 10/1–10/7（9/26 周日、10/9 周六上班）。只把放假日期加入低谷集合；调休上班日全部落在周末，按官方规则周末仍全天空闲，不改判高峰。`HOLIDAY_RANGES` / `isPeakAt` / `nextPeakFlip` / `peakState` 加了 `export`（不改插件 `name` / `inject` / `apply` 契约；顶层只建只读集合，无文件 / 进程副作用，测试中有断言）。
- **修复长假换档倒计时（`nextPeakFlip`）**：原搜索上限 7 天，2026 春节（2/13 18:00 → 2/24 09:00，10 天 15 小时）、2027 春节（2/4 18:00 → 2/15 09:00）、2027 国庆（9/30 18:00 → 10/8 09:00，7 天 15 小时）会在长假中间触顶：修复前 `peakState(2026-02-13T18:30+08:00)` 返回 `nextAt=2026-02-20T18:30+08:00` / `nextClock=18:30`（谷价却说 7 天后转十倍）。上限改为 16 天，仍逐分钟找第一个状态翻转整分；修复后上述三个时刻分别指向节后首个工作日 09:00。`peakState.window` 与 `client.js` 电费坞规则行补「（法定节假日除外）」（CSS 未改；按 11px 字号估算，内容宽约 233px 下原规则行约 237px 本就 2 行、补后约 330px 仍 2 行，未在真实 GUI 截图复测，若窄窗多折一行需再缩短文案）。
- **未处理 / 限制**：R6 的辅助模型调用（标题 / 时间线 / 翻译）usage 不落盘，纯日志方案无法计入；替换槽差额事件按后一个样本的时刻 / 模型计价，跨模型或跨峰谷的替换样本会有边缘误差（真实日志今日无替换样本）；节假日表仍按年硬编码，2028 年及以后需在国务院办公厅发布后补表（`diag.holidayTableCoversCurrentYear` 会提示）。
- **节假日修复验收（2027-01-01 北京时间）**：修复前 `peakState(2027-01-01T10:00+08:00)` → `offPeak:false` / `十倍电费` / `nextClock:12:00`；修复后 → `offPeak:true` / `五倍电费` / `nextAt=2027-01-04T09:00+08:00` / `nextClock:09:00`。2026 旧规则回归：2026-01-01、2026-10-01 全天低峰，2026-01-05 10:00 / 15:00 高峰；2027 全部 7 段节假日逐分钟 off-peak（含 18 个工作日放假日期），调休周末 1/31、2/14、5/8、9/26、10/9 全天 off-peak，2027-01-04 峰段边界 09:00 含 / 12:00 不含 / 14:00 含 / 18:00 不含。
- **测试**：新增 `tests/usage.test.mjs`（Node 内置 `node:test`，13 项；`npm test` = `node --test`），覆盖 spawn 不漏不重、seeded fork 去重 / 嵌套 fork 最后标记、普通 `data={}` end-seed、compaction 摘要计费与模型归属、attempt 流内 usage / `finish` 与 `llm/retry-started` 替换槽、流内回退、增量跨帧 / 半帧恢复与全量重解一致、未知模型诊断。 新增 `tests/holiday.test.mjs`（9 项），覆盖 2027 元旦全天逐分钟 off-peak、2027 各节假日区间全天 off-peak 与区间内工作日 10:00 / 15:00 低峰、调休上班周末仍空闲、假期首尾工作日恢复高峰、2027-01-04 峰段边界、2026 旧规则不回归、长假 `nextPeakFlip` 指向节后首个工作日 09:00、元旦假期内换价点稳定不来回跳、`peakState` 契约与 `holidayYears` / `holidayTableCoversCurrentYear` 诊断、导入 `index.js` 无顶层副作用；`npm test` 共 22 项。
- **验收**：夹具 fork `2.501 / 3` → **1.5006 / 2**，spawn 保持 **1.506 / 2**（`turn` 由子会话 0.502 改为父主会话 **1.004**），compaction `0.208 / 1` → **1.248 / 2**，attempt `0.0084 / 1` → **0.0156 / 2**；真实日志同一时刻快照拷贝到临时 `DSH_HOME` 对账（`fairy-billing/verify_fix.mjs`，2026-12-30 21:34 北京时间），插件 `today` 与「官方 `tokenUsage` 投影 + 摘要」逐 token / 次数 / 金额相等（首跑 16.490482 元 / 849 次，hit 333,689,600 / miss 4,291,242 / out 1,381,362，`diag.compactionCalls = 3`、`seededSessions = 0`、`attemptCalls = 0`；数据持续增长，复跑数值更大但差异结构不变）。
- **静态校验与文档**：`node --check index.js`、`node --check client.js`、`JSON.parse(package.json)` 通过；统一 LF 临时目录内 `node scripts/build-client.mjs --check` 输出「已是最新，无需改动」。README 中英文版同步版本徽章、电费读数口径说明、适用系统验证与里程碑摘要；`docs/CHANGELOG.md` 新增 `[2.3.1]`；`package.json` 的 `updateNotes` 与 `client.js` 的 `UPDATE_NOTES_FALLBACK` 增加 2.3.1 摘要；`package.json` 新增 `scripts.test`；版本号 2.3.0 → 2.3.1。节假日修复并入同一 2.3.1：README 中英文版电费读数补「法定节假日除外」与 2027 年表 / 诊断说明，`package.json` 的 `updateNotes` 与 `client.js` 的 `UPDATE_NOTES_FALLBACK['2.3.1']` 增加节假日摘要，`docs/CHANGELOG.md` [2.3.1] 与本节同步。
### 2.3.0（2026-12-27）

- **适配 DSH 0.4.0-rc.1**：`package.json` 的 `engines.dsh` `^0.3.0-rc.5` → `^0.4.0-rc.1`，解决在 0.4.0-rc.1 上因版本声明过时被拒载的问题；不保留 0.3.x 声明（旧宿主留在 v2.2.9）。版本号 2.2.9 → 2.3.0。
- **核实方法**：对照 `C:\softs\DeepSeek Harness\resources\app.asar\dsh\node_modules\@deepseek-ai\` 下 0.4.0-rc.1 的 `src` / `lib` 与升级指南 v0.4.0-alpha.1 / alpha.2 / alpha.3（共 28 条，仅 alpha.1 的 `cordis-associate-colon` 触及本插件表面）。`index.js` 使用的 `webServer.register`、`ctx.get('agents')`、`ctx.on`（两参）、`ctx.effect` 与 6 个事件均未变，无功能改动。
- **client `inject` 迁移**：`'remote.account'` / `'remote.pluginManager'` → `'remote:account'` / `'remote:pluginManager'`；属性访问 `ctx.remote.account` / `ctx.remote.pluginManager` 仍为点号，两处 `ctx['remote.account']` / `ctx['remote.pluginManager']` 兜底保留。
- **locale 基准键**：`locale.register(NS, 'zh-CN', ZH)` / `'en-US'` → `'zh'` / `'en'`。0.4.0-rc.1 的 `dsh-client-locale/src/locale-settings.ts` 定义 `LOCALE_IDS = ['zh', 'en']`，`client/index.ts` 的 `lookup()` 沿活动语言回退链按小写 `localeKey` 精确匹配，`zh-CN` / `en-US` 永不命中（此前英文界面 5 个词条一直回退中文）；属既有问题顺手修复，非 0.4.0 回归。
- **账户客户端版本号**：`__DSH_CLIENT_VERSION__` 在 0.4.0-rc.1 的 `@deepseek-ai/dsh-*` 包 JS / TS 中检索 0 命中（第一方改读构建期 `process.env.DSH_CLIENT_VERSION`）；改为优先读 `globalThis.__DSH_BOOT__.release.version`（`dsh-client-modules/src/protocol.ts` 的 `WebBootRelease`，`boot-graph.ts` 以全局脚本注入 `__DSH_BOOT__`），保留旧全局变量与硬编码 `'0.4.0-rc.1'` 回退。
- `UPDATE_NOTES_FALLBACK` 增加 2.3.0 摘要；`package.json` 的 `updateNotes` 改写为 2.3.0 兼容说明，`license` 等其它字段不变。
- **未纳入**：`presets/fairy-mode.patch.yml`（默认不启用，不随 bundle 激活）中的 workflow 两行与 `list-agents` 子路径引用在 0.4.0-rc.1 已失效，待维护者另行处理；宿主 DOM / CSS 哈希类名依赖与 light 主题缺失项属既有脆弱依赖，本次不改。
- **静态校验**：`node --check index.js`、`node --check client.js`、`JSON.parse(package.json)` 通过；在统一 LF 的临时目录内 `node scripts/build-client.mjs --check` 输出「已是最新，无需改动」。Windows 仓库工作区 `client.js` 为 CRLF，脚本按 `\n` 匹配标记会在本机误报「皮肤段标记异常」，属既有环境问题。运行时 / 页面实测见后续验证记录。
### 2.2.8（2026-12-14）

- **仅文档 / 截图**：README（中英）顶部大图换成新对话主界面，截图区依次为居中问好、眼徽状态、设置（语音 / 外观）；新增 `screenshots/06-main.png`，重拍 `02-greet.png`、`04-settings.png`、`05-settings-appearance.png`；`screenshots.json` 主界面置首、`01-boot.png` 置末；`docs/TECHNICAL.md` §13.2 / §13.3 同步。无代码改动。
- `package.json` 2.2.7 → 2.2.8，`updateNotes` / `UPDATE_NOTES_FALLBACK` 增加 2.2.8 说明（仅更新 README，无需特意更新）。

### 2.2.7（2026-12-14）

- **电费坞流内化**：`BillDock` 在 `createPortal` 可用且找到宿主页脚时，把 `.fz3-bill` portal 到 `_settingsArea` 内 noticeRow 与 `_triggerRow` 之间（`.fz3-bill-seat`）；`--fz3-bill-bottom` / `--fz3-bill-reserve` 只在找不到落点的旧宿主 fallback 里继续使用；折叠隐藏改用 `[data-sidebar-collapsed="true"] .fz3-bill-seat`。原因见 §22.12.1。
- **眼徽 SVG id 隔离**：`EYE_SCOPED_IDS`（四个渐变 + `fz3-lid-edge-clip`）按 `eyeSvg(scope)` 加后缀，`core` / `glitch-0..4` / `settings` / `brandmark` / `hero` / `sbbrand` 各自独立；`#corners`、`#sclera`、`#fz3-lid-clip` 等运行时 / CSS 依赖的 id 不变。原因见 §22.12.2。
- **复位落位修复**：`measureOnce()` 仅在 `_sidebarCol` 不存在时返回 false；侧栏存在但被收起 / 移出屏幕（`left=0`）时允许继续计算默认坐标。原因见 §22.12.3。
- **验证**：隔离 DSH 0.3.0-rc.2 Web 实例 + 无头 Edge：760px 抽屉（sidebarCol 右侧 0）/ 隐藏侧栏下，长列表停在电费坞上方、模拟通知浮在电费坞上方；折叠 / 窄窗下 seat `display:none`；隐藏靠前眼徽副本后主眼蓝底正常、还原旧重复 id 可复现原故障；实际双击右键复位在侧栏 0 宽时立即落到默认位（56,421），还原 1600 宽后回到 358,521；`#corners` 仍在旋转、无 JS 异常；`node --check`、LF 下 `scripts/build-client.mjs --check` 通过。
- `package.json` 2.2.6 → 2.2.7，`updateNotes` / `UPDATE_NOTES_FALLBACK` 增加 2.2.7 摘要；无新增贡献者。

### 2.2.6（2026-12-09）

- **重播按钮**：`FairySettings` 外观页在开场动画开关下新增「重播开场动画」按钮。点击时先用宿主经 `settings.section` 传入的 `close` 收起设置弹窗（不收起的话，boot 覆盖层在 frame 内 z=20，会被 portal 到 body、z=1000 的设置模态框遮罩挡住），120ms 后 `window.dispatchEvent(new Event('fz3:replay-boot'))`；旧宿主没有 `close` 时直接发事件。
- **相位回卷**：`FairySkin` 新增监听 effect：清 `BOOT_DATE_KEY` → `markBootPlayed(false)` → `setPhase('boot')`；`BootStage` 播完 → `toGreet()`，欢迎页自动 dock。进入 boot 相的既有 effect 会写回当天日期，所以不会循环触发，当天后续刷新也不会再自动播第二遍。
- **青柠主按钮对比度**：设置账户页 CSS-module 哈希从 `_6qcDqa` 换成 `_7lc4_a`，旧选择器失效后青柠底残留浅色文字。选择器同时保留新旧哈希，并给 `._7lc4_a_primary` 加墨字兜底。
- **皮肤 CSS 单源同步**：`docs/skin/wire-net-terminal.css` 与 `client.js` 内联段保持同一份规则；LF 检出下 `node scripts/build-client.mjs` 可复现。Windows 工作区因 `core.autocrlf=true` 是 CRLF，脚本用 `\n` 拼标记会在本地误报「皮肤段标记异常」，属既有环境问题（提交后仓库仍为 LF）。
- `package.json` 2.2.5 → 2.2.6，`updateNotes` / `UPDATE_NOTES_FALLBACK` 增加 2.2.6 摘要；contributors 增加 mengmengjiang1999。
- **验证**：`node --check client.js`；`node scripts/build-client.mjs` 在 LF 临时目录内结果与仓库 client.js 一致；PR 作者在 DSH 0.2.2-rc.5 上验证按钮与配色，维护者本次做静态校验与发布。

### 2.2.5（2026-12-05）

- **开场动画开关**：外观页删掉「重播」按钮和整条重播链路（`bootHooks`、`replayBoot` 与监听 `fz3` 事件重播的 effect 全部移除）。新增 `BOOT_ENABLED_KEY='fairy.zzz.boot-enabled'`，`FairySettings` 用 `useState(() => readBool(BOOT_ENABLED_KEY, true))` 读默认值，`toggleBoot` 只写这个键；UI 是 `.fz3-set-switch` 开关，`data-on` / `aria-pressed` 跟状态同步。
- **每天一次与当日记录**：`FairySkin` 初始化相位时读 `BOOT_ENABLED_KEY` 和 `BOOT_DATE_KEY='fairy.zzz.boot-date'`（`fz3DayStamp()` 按本机时区生成 YYYY-MM-DD）：开启且日期不是今天 → `boot`；开启且今天已播、或关闭 → `greet`。`useEffect` 在进入 `boot` 时写入当天日期，中途刷新也不会在同一天播第二遍；关闭状态下不写日期。`BOOT_FLAG='__fz3BootPlayed'` 只用于挡住设置页 / 路由重挂载导致的重复播放。
- **重置**：`toggleBoot` 在从关到开时 `localStorage.removeItem(BOOT_DATE_KEY)`，下一次整页刷新 / 打开 DSH 会重新播放；关闭开关不跳过欢迎页。
- **SKIP**：`BootStage` 在视频右下角加 `button.fz3-skip2.fz3-boot-skip`（基础 CSS `z-index:4`，压过 `.fz3-boot::after` 扫描线），点击走 `finish()`：`doneRef` 防重入 → 640ms 淡出 → `onDone` 进欢迎页；18s failsafe 保留。欢迎页 `greet` 仍沿用问候语音 `onended` 后 1.9s / 最长 13s 自动进主界面。
- **验证**（隔离 DSH_HOME + profile web 链接本地仓库 + 无头 Chrome 1600×900）：全新加载进入 boot，点 SKIP 后进 greet、约 14.5s 后自动 dock；同一天 reload 直接 greet 后自动 dock；关闭开关（`enabled=false`）reload 直接 greet 后自动 dock。重置分支因隔离 profile 未登录、设置菜单打不开，只做了代码 / 语法 / 构建校验。
- `package.json` 2.2.4 → 2.2.5，`updateNotes` 换成 2.2.5 的两条摘要；`client.js` 的 `UPDATE_NOTES_FALLBACK` 同步增加 2.2.5 条目。

### 2.2.4（2026-11-30）

- **分屏窄窗下自绘浮层没收起**：宿主侧栏在窄窗自动收成窄轨后，`.fz3-sb-brand`（字标 + 副标题）与挂在其内的 `.fz3-upd`（可更新胶囊）仍是 `position:fixed` + `left/top` 由 `measureOnce` 写死的展开态坐标，`.fz3-bill` 固定 `left:12px;width:255px` 也照常绘制，于是压住会话标题栏与输入框。
- **修法**：`FairySkin` 新增一个只依赖 `phase` 的 effect，在 dock 相里找 `.fz3-layer` 与 `[class*="_sidebarCol"]`，用 `getBoundingClientRect().width` 量侧栏：`w>0 ? w<200 : window.innerWidth<900` 视为收起，写 `layer.dataset.sidebar` 为 `collapsed` / `expanded`；元素没挂时最多重试 20 × 300ms，成功后挂 `ResizeObserver`（sidebar）与 `window resize`，卸载时清 timer / observer / listener。基础 CSS 新增 `.fz3-layer[data-sidebar="collapsed"] .fz3-sb-brand, .fz3-bill, .fz3-upd{display:none!important}`。
- **电费坞预留**：`BillDock.apply()` 在页脚不可见（`fr.height<=0 || fr.width<200`）时先移除 `--fz3-bill-reserve` 再 return，避免侧栏收起后列表底部空出一截。
- **验证**（隔离 DSH_HOME + profile web 链接本地仓库 + 无头 Chrome）：853×960 下 sidebar 56 / logoRow 34 / foot 34，修复前 `.fz3-sb-brand` rect [10,6,170,62]、`.fz3-bill` [12,734,255,140]；修复后 `data-sidebar=collapsed`、两者 computed `display:none`、`--fz3-bill-reserve` 为空、`regionArea` padding-bottom 0，眼徽仍 112px。1600×900 下 sidebar 280、`data-sidebar=expanded`，brand [8,-6,227,62]、bill [12,714,255,140]、reserve 154px 照常显示；手动点 `[data-sidebar-toggle="true"]` 折叠 / 展开，窄窗下手动展开同样即时恢复。
- `package.json` 2.2.3 → 2.2.4。

### 2.2.3（2026-11-30）

- **更新浮层「本次更新」**：`UPDATE_NOTES_KEY='fairy.zzz.update.notes'`，`UPDATE_NOTES_FALLBACK` 内置 2.2.2 / 2.2.3 摘要；`normalizeUpdateNotes` 接受数组、按行字符串与 `{zh,en}` 容器，单条 `clipText` 到 160 字、最多 4 条；`readUpdateNotesCache` / `cacheUpdateNotes` 用 localStorage 按版本缓存（最多 12 版）；`fetchUpdateNotes(info)` 在浮层打开时请求 `info.registry`（默认 `https://registry.npmjs.org/`）的 `/<encoded PKG>/<latest>` 清单，6s AbortController，读 `manifest.updateNotes` 或 `manifest.dsh.updateNotes`，失败回落到内置摘要，不阻塞更新。`PluginUpdatePanel` 在说明与进度条之间渲染 `.fz3-upd-notes`。宿主 `listVersions` 的 `versionFacts` 只回 name / version / engines / peerDependencies，`updateNotes` 不会被转发，所以必须自己查 registry。
- **朗读按视觉块分块**：`cleanSpeakable` 用换行保留标题 / 列表项 / 段落；`chunkText` 先按换行符切块，每块再按句末标点切句并 `speakSplitLong`，只在块内聚合到 `maxLength=110`，每块结束 push 到 `rawChunks`，跨块不拼接。播放层因此在视觉分段处停顿，长回复不截断。
- `package.json` 2.2.2 → 2.2.3，新增 `updateNotes` 数组（发布时随 npm manifest 暴露）。

### 2.2.2（2026-11-30）

- **浅色系统下固定深色外观失效**：根因是 `TOKENS` 只覆盖 30 个核心 token，宿主在 Windows 浅色模式下仍把另外 92 个 `--dsw-*` 变量按浅色值写到 `body`；插件把 `data-fz3-theme` 钉成 dark 只影响自己的 CSS，宿主组件仍拿到浅色值，出现黑字黑底 / 白底浅字。修复：`hostDarkTokens` 收集 92 个宿主深色 token，`darkTokens = Object.assign({}, baseTokens, hostDarkTokens)`，`TOKENS` 的 light / dark 两槽位都写 `darkTokens`；`html,body` 的 `color-scheme: dark` 加 `!important`。隔离实例在 Windows 浅色宿主下实测 body color=`rgb(242,242,238)`、body background=`rgb(10,10,10)`、`--dsw-alias-card-fill=#212123`，设置页按钮背景 `rgb(53,54,56)`、文字 `rgb(242,242,238)`。
- `package.json` 2.2.1 → 2.2.2。

### 2.2.1（2026-11-21）

- **电费坞不透明实底**：`.fz3-bill` 的 `background:transparent` 改为 `background:#101110;border:1px solid rgba(255,255,255,.09)`；固定墨黑是因为皮肤把侧栏 `.wtg9ga_root` 在深浅主题都强制为 `#101110`。`BillDock` 的 `--fz3-bill-bottom` 改为 `Math.max(8, Math.round(window.innerHeight - fr.top))`，坞底与页脚上沿齐平（去掉原来的 +6px 缝）；`--fz3-bill-reserve` 仍为 `dock.offsetHeight + 14`，`[class*="_regionArea"]` 的 `padding-bottom` 不变。隔离实例 1282×823 实测 bill bottom=777、footArea top=777，reserve=154、region padding-bottom=154；列表滚到底最后一行 bottom=746 < 列表底 762 < 坞顶 777。
- **加载态不再透出列表**：`.fz3-bill[data-loading="1"]{opacity:.55}` 改为只压暗 `.fz3-bill-head` / `.fz3-bill-row` / `.fz3-bill-note` 等子元素，底板 opacity 保持 1。
- `package.json` 2.2.0 → 2.2.1。

### 2.2.0（2026-11-14）

- **语音引擎随宿主退出回收**：新增 `killTreeSync` / `startEngineWatchdog` / `stopWatchdog` / `installExitGuard`；`ensureEngine` 启动引擎后拉起 detached watchdog，`stopEngine` 与 stale 进程清理统一走整树 kill，`apply` 里挂 `ctx.effect` 卸载清理与 `process.once('exit')` 正常退出兜底。强杀宿主时 watchdog 通过 IPC 断线触发 taskkill，覆盖 `fairy_server.py` 及其 text sidecar / `gsv_server`。详见 §23。
- `package.json` 2.1.1 → 2.2.0。

### 2.1.1（2026-11-13）

- **键盘焦点环补全**：`docs/skin/wire-net-terminal.css:110-127` 增加 `[role=treeitem]` / `[role=menuitem]` / `[role=menuitemradio]` / `[role=menuitemcheckbox]` / `[role=option]` / `[role=menu] button` / `[role=menu] a` / `[role=listbox] button` 的 `:focus-visible{outline-offset:-2px!important}`，避免宿主菜单 overflow 裁切与下一行选中底遮盖；`.wtg9ga_brand:focus-visible{outline:none!important}` 去掉错位外框，`body:has(.wtg9ga_brand:focus-visible) .fz3-sb-brand` 在插件覆盖层上画 2px 青柠环（浅色主题 `#101110`），完整包住字标与副标题。规则由 `scripts/build-client.mjs` 内联进 `client.js`。
- **语音设置卡收拢**：`FairySettings` 语音页删掉单独的 `.fz3-set-line` / `.fz3-set-field-head`「引擎目录」块，把路径 `input`、`保存`、`检测`、`清除` 与来源提示移到「语音引擎」状态卡内，紧接状态行之后；`.fz3-set-field` 增加 `margin-top:12px`，保存按钮保持在输入框右侧，检测 / 清除作为文字按钮内联。用户可见结果：不再出现第二个「引擎目录」标题，整张卡更紧凑。
- `package.json` 2.1.0 → 2.1.1。

### 2.1.0（2026-11-13）

- **眼徽只在工作区显示**：`.fz3-layer[data-phase="dock"][data-surface="away"] .fz3-core{visibility:hidden!important;opacity:0!important;pointer-events:none!important}`；`FairySkin` 新增 `surfaceAway` 与一个 effect：`visible(el)=el.getClientRects().length>0`，先查可见 `[role="dialog"]`（设置弹窗），否则 `away=!visible(.an3WzG_root)`；`MutationObserver` 观察 `document.body`（`childList` + `attributes`，过滤 `class` / `style` / `aria-hidden`，跳过 `.fz3-layer` 内部，140ms 节流），另挂 `resize` 与卸载清理；图层根写 `data-surface`。boot / greet 相仍保留眼睛，只有 dock 相且离开工作区才隐藏；用 `visibility` 保留盒尺寸与 `getBoundingClientRect`，dock 测量与拖拽不受影响。
- **设置页分「语音 / 外观」标签页**：`FairySettings` 新增 `settingsTab`（默认 `voice`），顶部 `.fz3-set-tabs` 两个按钮 `role=tablist`；语音页含引擎状态 / 启动停止刷新、自动朗读开关、试听问候 / 测试语音 / 停止、引擎目录（检测 / 清除 / 输入 / 保存 / 来源提示）与预览行；外观页含显示眼徽开关、开场动画重播。控件字体、颜色、开关和按钮尺寸沿用 v2.0.4 的 v3 样式（`.fz3-set-card` / `.fz3-set-pair` / `.fz3-set-line` / `.fz3-set-pane`），不再使用 v4 仪表盘的大数字样式（旧 `.fz3-dash*` CSS 目前仍留在文件中但 JSX 已不引用，可在后续清理）。
- **侧栏字标与更新胶囊**：`.fz3-sb-text{flex:1 1 auto;width:calc(var(--fz3-brand-w,262px) - 53px);min-width:0}`，副标题 `i` 的 `overflow:hidden;text-overflow:ellipsis` 改为 `overflow:visible;text-overflow:clip`，13 个汉字完整显示；`.fz3-upd-pill` 恢复青柠胶囊样式，`position:absolute;right:var(--fz3-upd-right,-32px);top:auto;bottom:0`，即底部与副标题底边平齐、右缘与新会话按钮右缘对齐；`measureOnce` 把 `.fz3-sb-brand` 的 top 上提 6px（`--fz3-brand-top = r.top - 12`），并用字标盒右缘 `r.left + brandW` 减新会话按钮右缘写入 `--fz3-upd-right`（实测 -32px）；`.fz3-upd` 浮层 top 增加 24px，避免盖住胶囊。
- **修工作区滚动条被渐隐层压暗**：工作区列表底部宿主的 `.GAkraW_fade`（`position:absolute;height:24px`，渐变到画布色）原来铺到列表右缘，把 8px 滚动条一起渐隐（实测拇指颜色从 RGB(100,115,9) 压到 RGB(50,57,4)）。皮肤加 `.GAkraW_fade{right:12px}`，渐隐层右缘让开 12px，滚动条完整；未改电费坞布局与 reserve。
- `package.json` 2.0.4 → 2.1.0。

### 2.0.4（2026-11-13）

- **标题层内置 Anton**：皮肤 CSS 顶部加 `@font-face{font-family:"FZ3 Display";src:url("/fairy-zzz/assets/anton/Anton-Regular.woff2") format("woff2");font-weight:400;font-display:swap}`；`--fz3-display` 首选 `"FZ3 Display"`，Impact / Haettenschweiler / Arial Narrow 只作回落；L 段把标题清单（`.fz3-copy-title` / `.fz3-set-name` / `.fz3-bill-head` / `.fz3-sb-text b` / `.fz3-brandname b` / `.GAkraW_sectionLabel` / `.WOwLGG_headline` / `.AnXs9G_navTitle`）套上 `--fz3-display`，并统一 `font-synthesis-weight:none` 关掉英文标题的合成加粗；正文 / 对话 / 代码仍走 `--fz3-font` / `--fz3-mono`。字体文件与 SIL OFL 1.1 许可在 `assets/anton/`，随 npm 包分发（`package.json` 的 `files` 已含 `assets`）。
- **朗读文本预处理重写**：`cleanSpeakable` 按块清洗 markdown（围栏代码块整段删除；标题 / 引用 / 列表去标记并 `speakEnsureEnd` 补句末标点；表格行转「单元格，单元格。」；分隔线与纯符号块丢弃），`speakInline` 去掉图片 / 链接 / HTML / 脚注 / emoji / 行内标记，`speakCode` 把行内代码转成可朗读文本（盘符 `D:` → 「D盘」、路径分隔符与下划线转停顿、文件名后缀的 `.` 念「点」、`km/h` 等单位与日期 / 分数 / 带单位数字按中文读法转写，URL 与 >100 字命令丢弃），`speakSplitLong` 在 60–110 字窗口优先逗号 / 顿号断句；`chunkText` 全量返回，长回复不再按总长或块数截断。DOM 侧行内 `code` 先替换成反引号文本再清洗，块级 `pre/code` 仍整块跳过。
- `package.json` 2.0.3 → 2.0.4。

### 2.0.3（2026-11-08）

- **修电费坞压住工作区列表**：`.fz3-bill` 原来写死 `bottom:86px`，会话列表滚到底时最后几行会滑到电费坞下面。现在 `bottom:var(--fz3-bill-bottom,86px)`；`BillDock` 挂载后读 `[class*="_footArea"]` 的 `getBoundingClientRect().top`，把「窗口高 - 页脚顶 + 6」写进变量；同一 effect 用自身 `offsetHeight + 14` 写 `--fz3-bill-reserve`，基础 CSS 新增 `[class*="_regionArea"]{padding-bottom:var(--fz3-bill-reserve,0px)}` 给列表让位。页脚不可见（高度 0 / 宽度 < 200，侧栏折叠成窄条）时保留 86px 兜底；页脚与电费坞都挂 `ResizeObserver`，窗口 resize 120ms 防抖；卸载时清 timer / observer / listener 并 `removeProperty` 两个变量。
- `package.json` 2.0.2 → 2.0.3。

### 2.0.2（2026-11-08）

- **修「胶囊永远不出现」**：插件 `apply` 返回的 inject 只有 `remote.account`，而访问 `ctx.remote.pluginManager` 是 cordis 注入的硬检查——没有声明就抛 `cannot get property "remote.pluginManager" without inject`，`checkPluginUpdate()` 在取 manager 这一步就中断，2.0.0 / 2.0.1 的更新检查从来没有执行过。现在 inject 加上 `remote.pluginManager`，并加 `pluginManagerOf(ctx)` 兜底（先试 `ctx.remote.pluginManager`，抛错再试 `ctx['remote.pluginManager']`）。
- **修「点更新必失败」**：`updateBundle` 的 options 传了 `registry: info.registry`，而查询结果里 registry 为空串；宿主 `normalizeRegistry('')` 直接抛 `a registry must be an http(s) URL:`（包成 `gateway/internal`）。现在只有 registry 非空才带，否则用宿主默认 registry。
- **补「安装结果」浮层**：宿主 HMR 的更新会先卸载旧版再装新版，插件 React 树随之重建，`.fz3-upd` 浮层里的「安装完成 / 失败」跟着消失。现在安装前把上下文写进 `localStorage['fairy.zzz.update.resume']`（running / done / error），重挂载后读出来补一条结果浮层，30 分钟过期。
- `package.json` 2.0.1 → 2.0.2。

### 2.0.0（2026-11-08）

- **插件自更新**：`client.js` 新增 `checkPluginUpdate()` / `runPluginUpdate()` 与 `.fz3-upd-pill` 胶囊、`.fz3-upd` 浮层（样式在 base CSS 段）。查询走 `ctx.remote.pluginManager.listVersions(PKG, {})`，安装走 `updateBundle(PKG, version, { registry, requestId })`；结果缓存 6 小时，失败静默；`status === 'refused'`（`link:` 安装）时不出按钮。面板打开时订阅 `plugin-manager/update-state` 显示 checking / removing / installing / restoring，按 `value.result.application` 区分「刷新页面」（applied）与「重启 DSH」（restart-required）。细节见 §22。
- **修复账户菜单 Ctrl+, 几乎看不见**：skin CSS 的 `.wtg9ga_newSession [class*="_kbd"],[class*="_key"],[class*="_separator"]` 后两个选择器漏了容器前缀（全局生效），把「新会话」按钮的墨黑字色刷到了菜单快捷键（`_keys_` / `_key_`）上。补上前缀，并新增 K 段把 `_shortcut_` 内的快捷键抬到 `rgba(242,242,238,.56)`（浅色 `rgba(16,17,16,.52)`）。改完必须跑 `node scripts/build-client.mjs`。
- `package.json` 1.7.7 → 2.0.0。

### 1.7.7（2026-11-07）

- **开场视频恢复原片颜色**：`docs/skin/wire-net-terminal.css` 里 `.fz3-boot video` 的 `grayscale(.45) contrast(1.05) brightness(.84) saturate(.78)` 换成 `saturate(1.04) contrast(1.02) brightness(1.02)`；`.fz3-boot-fill` 从 `grayscale(.55) brightness(.50) contrast(1.12)` 换成 `blur(46px) brightness(.58) saturate(1.15)`。四帧实测（相对原片帧）：3.0s 帧亮度 76.6 → 100.0（原片 101.8）、饱和度 .136 → .255（原片 .235）。改完必须跑 `node scripts/build-client.mjs` 重新内联。
- **覆盖层减弱**：`.fz3-boot::after` 的扫描线 `rgba(0,0,0,.30)` → `.10`、径向压暗 `rgba(0,0,0,.72)` → `.46`、收边起点 46% → 66%。取舍：完全去掉覆盖层（101.5）更接近原片但画面发「平」，最终选保留极轻 CRT 质感的一档（100.0）。
- `package.json` 1.7.6 → 1.7.7。

### 1.7.6（2026-11-07）

- **眼徽呼吸拆成五层**：删掉包住 `#eye-anatomy` 的 `g#fz3-lens`（整体缩放一个节点），改成 `FZ3_BREATH_LAYERS` 里五条 `[selector, from, to, leadMs]`——`#sclera`(.985→.91, 0ms)、`#iris-outer`(1→.9, 45ms)、`#iris-blue`(1→.87, 90ms)、`#pupil`(1→.85, 180ms)、`#highlight`(1→.87, 90ms)。周期 `FZ3_BREATH_MS = 1400`（1440 在 15fps 网格上是 21.6 拍，取 21 拍），缓动是 `cubic-bezier(.72,0,.28,1)` 解的三角波（`breathEase` 牛顿 4 次 + `breathPhase` 折返）。每拍只在数值变化（0.1 取整比较）时写一次 `translate(80 80) scale(s) translate(-80 -80)`。
- **思考态眼皮随呼吸开合**：`stepLid(phase)` 只写 `#fz3-lid-clip path` 的 `transform`（`translate(0 ty) translate(80 60) scale(1 sy) translate(-80 -60)`，`ty = 14.5 + progress`、`sy = 0.55 + 0.45 * progress`），不重写 `d`，与参考项目 `@keyframes dsh-fairy-thinking-clip` 同值。
- **修复思考态眼皮其实没动**：页面里 `#fz3-lid-clip` 有 8 份同名副本（主眼 1 + 花屏克隆 5 + 侧栏字标 2），`url(#id)` 按文档顺序只解析最靠前那份，写进主眼那份的 `transform` 无人消费。改为 `cache()` 里把主眼那份改名 `#fz3-lid-clip-main`，进思考态时给 `.fz3-anatomy` 写行内 `clip-path:url(#fz3-lid-clip-main)`（离开时清掉），CSS 里的 `.fz3-eye[data-lid="thinking"] .fz3-anatomy` 保留作兜底。删掉 `#fz3-lid-rim`（固定画在裁切边界上的描边，眼皮一动就错位；参考项目没有这条）。
- **修复工作态花屏切片切出旧眼睑**：5 份 `.fz3-gband` 各自内联一份完整眼睛 SVG，它们的 `.fz3-anatomy` 只能走 CSS `url(#fz3-lid-clip)`，按文档顺序解析到别处的静态副本（没有 `transform`），切片里露出的是未下压的旧形状——每次花屏都闪一下「以前的样子」。改为 `applyLidClip()` 把组件内**每一份** `.fz3-anatomy` 的 `clip-path` 都指向主眼那条独占 `#fz3-lid-clip-main`（进 / 出思考态各写一次，不逐帧）。
- **修复眼睑切口的白边**：巩膜（`#eef0f5`）与深蓝眼睑（`#1f2573`）之间的抗锯齿过渡带在 128px 下读成一条亮边。加一条 `<path id="fz3-lid-edge" d="M20 60 Q80 90 140 60" stroke="#1f2573" stroke-width="1.6">`，套在静态 `#fz3-lid-edge-clip`（`circle cx=80 cy=80 r=48`，用来把跨度 x=20..140 的曲线收进巩膜内、不在蓝色外盘上露头）；`stepLid` 给它写与裁切路径**同一个** `transform`，主眼那份在 `cache()` 里改名 `#fz3-lid-edge-main`，花屏克隆里的同名副本保持 `display:none`。描边与眼皮同色，视觉上等于把过渡带换成了深→白的硬边。
- **修复待机态那条深蓝弧线**：`#fz3-lid-edge` 在 `cache()` 里被改名 `#fz3-lid-edge-main`，而 CSS 的默认隐藏只写了 `#fz3-lid-edge{display:none}`——改名后不再匹配，path 恢复 SVG 默认可见，待机态就一直横着一条 `#1f2573` 弧线（思考态被下压的眼皮盖住才看不见）。改为 `#fz3-lid-edge,\n#fz3-lid-edge-main{display:none}`，显示仍只发生在 `.fz3-eye[data-lid="thinking"]` / `.fz3-layer[data-lid="thinking"]` 下。
- **兜底心跳**：`tick()` 每拍核对一次 `.fz3-anatomy` 的行内 `clip-path` 是否等于 `lidClipCss`（`url("#fz3-lid-clip-main")`，Chrome 会把行内值序列化成带引号形态，拿未加引号的串比较会每拍误判成「丢了」然后狂写），不等就补 `applyLidClip()`；节点掉出文档的重缓存节流 2s → 400ms。
- **性能**：眼皮动画与关掉的 A/B 差落在噪声内（见 PERFORMANCE.md §11.8），15fps 只改同一条 path 的 `transform`，不重演 v1.1 的逐帧重裁。
- `package.json` 1.7.5 → 1.7.6。

### 1.7.5（2026-11-07）

- **画布字墙**：新增 `assets/zzz-pattern.webp`（1600×1746，30,356 B），以 `cover` 居中铺进 `body` 背景层，上叠暗角、上下收边与左下青柠底光；浓淡只由 `--fz3-wall-veil` 控制。桌面外壳原本在 `body` 之上压着整窗 `.mP3x-q_frame` 与会话列 / 会话根两层近黑背景，本版只让开这三层的背景色（不动布局），字墙才真正可见。
- **设置页语音引擎两卡合一**：状态行、路径输入、启动 / 停止 / 刷新收进一张卡片；未保存时行内提示「未保存 · 当前生效：…（来源）」，来源标签由 `homeSourceLabel` 映射 settings / env / portable / legacy。
- **眼徽长会话消失修复**：`measureRegion()` 的标题栏候选改为 `-6 < top ≤ 12`、`bottom` 在视口内、高度 < 120px，并识别满宽标题栏；dock 落点最后再夹一次进视口。另加 `data-settled`：dock 坐标写完之前不显形，重挂载不再「瞬移」。
- **手势与动效**：眼标复位改为双击右键（两下都不拖动）；开机收拢与拖动 / 复位共用同一条 1.35s 曲线，`--fz3-handoff` 删除；dock 相收掉两团常驻青柠氛围光；眼徽不再画焦点方框（键盘聚焦改眼体放大）。
- **电费读数**：`BillDock` 常驻侧栏底部（20s 轮询 + 换档后 2.5s 强制刷新 + 1s 本地倒计时 tick）；`BubbleCard`、点外 / Esc 关闭、每轮自动结算、`fz3-bubble-*` 样式全部删除。
- **完成转场**：feTurbulence 参考滤镜（`fz3-interference` / `fz3-noise` / `fz3-displace`、`ensureFilter`、运行时改 seed 的代码）整套删除——GPU 合成下 `url(#滤镜)` 会把输出铺满矩形区域，柔光被填成圆角方形；Q 弹改用一次性 `data-celebrate` 并只缩放 `.fz3-eye-svg`；扩散环 `.fz3-eye-flash` 与 `@keyframes fz3-burst` 一并删除（实拍量到它的 2px 边框被渲染成圆角矩形）。
- **死代码 / 死文件清理**：删掉无调用点的 `tokensText`、`feeText`；删掉 8 个从未被 `var()` 消费的令牌（`--fz3-eye-glow`、`--fz3-mute`、`--fz3-lime-dim`、`--fz3-ink`、`--fz3-paper`、`--fz3-panel`、`--fz3-panel-2`、`--fz3-hair`）；删掉随气泡废弃的 `docs/img/usage-bubble.jpg`；清空 `cache/`（约 69 MB，运行时自动重建）；`package.json` 的 `description` 从 4.5 KB 压回一句话。
- **构建**：`docs/skin/wire-net-terminal.css` 改完跑 `node scripts/build-client.mjs` 内联；`node --check client.js` 通过、`build-client.mjs --check` 幂等。
- `package.json` 1.7.4 → 1.7.5。

### 1.7.4（2026-11-06）

- **性能核查**：真实窗口同机 A/B（v1.6.2 无皮肤 vs v1.7.4）显示打开 2.1 万字会话的 Task / 样式耗时持平，皮肤不是桌面端卡顿的根因；本版仍把常驻合成成本继续压低（`background-attachment: fixed` 改 `scroll`、dock 相停掉被面板遮住的两条无限动画与两张全屏 fixed 装饰层、去掉眼徽外圈 `blur(8px)`、页面隐藏时 15fps ticker 不再写 SVG transform）。数据见 `docs/PERFORMANCE.md` §12。
- `package.json` 1.7.3 → 1.7.4。

### 1.7.3（2026-11-06）

- **修底部状态栏透字**：宿主 `.an3WzG_composerSeat` 用 `linear-gradient(180deg, transparent 0, var(--dsw-alias-bg-base) 36px)` 做 sticky 遮罩；皮肤把 `--dsw-alias-bg-base` 映射成 90–94% 半透明（`rgba(10,10,10,.90)` 等），遮罩收不实，滚动中的对话文字从状态行下方透出。改为按宿主同款语法重铺渐变、终点换不透明画布色（深色 `#0a0a0a` / 浅色 `#efefed`），选择器限定 `.an3WzG_root[data-phase="active"] .an3WzG_composerSeat` / `.an3WzG_embeddedBody[data-content-phase="active"] .an3WzG_composerSeat`（skin CSS +11 行）。见 §21.9。
- **降低打开会话的样式成本**（用户 m02373：「点插件↔工作区对话有卡顿，关掉插件好很多」）：① 新增 `setLayerVar()`，把只被 `.fz3-layer` 子树消费的 `--fz3-dock-x/y`、`--fz3-brand-top/left/h` 从 `:root` 改写到覆盖层元素（带值缓存去重、元素换新即失效），不再让根节点自定义属性变化使整棵文档样式失效；② hero 标题同步由 body 级 `MutationObserver` 改为插件自己派发的 `fz3:hero-mount` / `fz3:hero-unmount` 事件；③ dock 定位改为 NARROW 候选 + 侧栏右缘 / 标题栏底缘锚点 + ResizeObserver + `DELAYS=[0,160,400,900,1800,3200]` 退避重试，不再全文档扫描；④ dock 相（日常态）`.fz3-atmos` 从 `mix-blend-mode` 降为 `normal`（base CSS 4 行，boot / greet 相不变）。见 §21.9。
- **测量**（2560×1440 @ dpr1.5，同机 headless Chrome，插件 ON，3 轮交错 A/B v1.7.2 vs v1.7.3）：打开 21k 字大会话 style 中位 637 → 567 ms（−11%）、long task 中位 1254 → 1140 ms（−9%）、task 1508 → 1422 ms；稳态切换 253/622 → 242/619 ms（噪声内）。插件 OFF 基线 style 459 ms ⇒ 插件净增量约 +180 → +110 ms。试验过把眼徽 ticker 从 15fps 降到 6fps：open style 626→586、long task 1224→1187（n=2，噪声内）且观感变卡，**不采用**。
- **构建**：`docs/skin/wire-net-terminal.css` 24,537 → 25,399 B；`node scripts/build-client.mjs` 内联；`client.js` 191,625 → 196,026 B；`node --check` 通过、`build-client.mjs --check` 幂等。
- **验证**：无头 Chrome（cookie 认证 + `__fz3BootPlayed=true`），DOM 点击 `[class*=projectRow]` / `[class*=sessionRow]` 打开 21,162 字会话；computed `backgroundImage` 终点为 `rgb(10, 10, 10)`；截图 `docs/img/skin-v173-*.jpg`；仓库与安装目录 `client.js` SHA256 均为 `975FC3ECB1E0721E6289B7659280DD19BD7B2A1C44C3955D164B0545D0D54B9F`。
- `package.json` 1.7.2 → 1.7.3。

### 1.7.2（2026-11-06）

- **修两处选中态边线伪影**（用户发两张截图、红框标出后判定为 v1.7.0 皮肤实现 bug，非设计意图）：① 侧栏一级导航 active 纸白胶囊左端的青柠「月牙」——选中规则里的 `box-shadow:inset 2px 0 0 var(--fz3-lime)` 在 `999px` 圆角上会被切成弧；② 顶栏 `对话 / 轨迹` active 胶囊下缘的半截青柠下划线——宿主自带 `.an3WzG_tabActive::after`（2px `--dsw-alias-state-business-primary` 下划线）没被胶囊覆盖。两处均回到「active pill 只有纸白胶囊」的官网语法。见 §21.8。
- **构建**：`docs/skin/wire-net-terminal.css` 选中态规则去掉 box-shadow、新增 `.an3WzG_tabActive::after{display:none!important}`（中文注释记录原因）；内联 CSS 22,685 → 23,284 字符（文件 24,042 → 24,537 B），`client.js` 191,130 → 191,625 B；`node --check` 通过，`node scripts/build-client.mjs --check` 幂等。
- **验证**：桌面实例整页刷新 + 物理像素截图（2560×1440，pwsh 先 `SetProcessDPIAware`）：插件页 active 胶囊无月牙、会话页 active tab 无下划线；安装目录与仓库 `client.js` SHA256 均为 `512DA8502D99EE59423062E9380B20217C9CEBA4777C4193B620133C6A3717C8`。
- `package.json` 1.7.1 → 1.7.2。

### 1.7.1（2026-11-06）

- **修 6 类皮肤回归**：见 §21.7。要点：删 boot 左上装饰行；问候标题回冰蓝；`overrideTokens` disposer 自行 `ctx.effect` 释放（禁用插件不再残留 44 个 `--dsw-*` 变量）；`bootPlayed` 存 window 避免重启用重播开机 / 问候；设置弹窗只换色、几何归还宿主；附件缩略图焦点环改内嵌并重绘缩略图 / 移除按钮。
- **构建**：新增 `scripts/build-client.mjs`，`docs/skin/wire-net-terminal.css`（23,027 B）成为皮肤唯一可编辑源，脚本内联进 client.js 并校验；`client.js` 189,547 → 191,130 B。
- **验证**：`node --check`；无头 Chrome 全流程回归（开场 / 问候 / dock / 缩略图 focus / 插件页 disable→enable / 覆盖层无重播）。
- `package.json` 1.7.0 → 1.7.1。

### 1.7.0（2026-11-04）

- **新增「绳网终端 / WIRE-NET TERMINAL」宿主皮肤层**：把 DSH Web GUI 外壳按《绝区零》官网（纸白 / 墨黑 / 荧光青柠 / 斜切块 / Impact 编号 / 白胶囊）与绳网情报站（三层黑面板 / 1px hairline / `//` 等宽小标）重绘，深浅两套；设计规范见 docs/UI-DESIGN.md，实现与回退见 §21。
- 皮肤是纯静态 CSS + 41 键 × 2 主题 token 覆盖，无新增 React 组件 / DOM / 动画。

### 1.6.2（2026-11-04）

- **删除「外观」三档设置**（用户反馈「外观没啥用，跟着 DSH 设置的主题颜色就行」）：设置页删掉「跟随 / 深色 / 浅色」分段开关与 `THEME_KEY` / `fairy.zzz.theme-mode`、`fz3:theme-pref` 事件、强制外观的 token 双写；`theme-watch` 只保留自动跟随（`probeLight` 探测 → 写 `html[data-fz3-theme]`）。
- **「试听问候」改为每次点击重新随机**：旧实现直接 `new Audio(GREETING())`，复用本次会话开机时抽中的 `greetPick`，所以点几次都是同一条；现在拆出 `pickGreeting(forceFresh)`，试听走 `nextGreeting()`，每点一次从本时段 5 条里重抽（跳过上一条），并新增「刚刚试听：…」台词回显。
- **体积**：`client.js` 165,574 → 163,113 B、3,376 → 3,332 行；CSS 文本 498 → 489 行；`package.json` 1.6.1 → 1.6.2；无新资源、无渲染路径 / 定时器变化。
- **验证**：`node --check` 通过；`pickGreeting` 逻辑模拟 5,000 次随机无连续重复、5 条均匀（各约 1,000 次）；缓存复用（`currentGreeting()` 连续调用返回同一条）保持。

### 1.6.1（2026-11-04）

- **修复问候页第一行小字被眼徽光晕压住**（用户截图反馈）：kicker `H.D.D CORE // ONLINE`（8–9.5px）的上半截落在 `.fz3-eye::before` 的 13% 外扩柔光里，深色小字被亮背景冲淡，看起来像被图案盖住。新增 `--fz3-eye-lift:clamp(12px,2.8vh,28px)` 并只从 `.fz3-core` 的 `top` 里扣除（`.fz3-copy` 锚点不动），眼徽上移、文案原位，光晕底边与 kicker 的净空从 −7px 变成 +15～19px；同时把 kicker 提亮到 `rgba(202,220,255,.96)` 并加一层贴字暗描边（静态 CSS，无新增动画层 / 定时器，GPU 与主线程占用不变）。dock 与矮视口布局不受影响；`client.js` 164,855 → 165,574 B / 3,376 行。
- 验证：headless Chrome（真实 GUI :9042、自签 cookie）跑 `boot → greet → dock`；1610×949 下净空 19px，1440×900 / 1280×800 / 1100×700 分别 19 / 16 / 15px；dock 眼徽坐标不变（x294 y431 128px）；点眼徽弹电费气泡正常；0 console exception。对照图 `docs/img/greet-lift-before-after.png`。
### 1.6.0（2026-11-03）

- **修复眼徽边缘「像素没覆盖到 / 发虚 / 台阶」**（用户截图反馈，v1.5.0 遗留）：v1.5.0 把眼徽拆成 4 份静态 SVG 的 HTML 合成层，用 CSS `steps()` 旋转 / 缩放。合成器动的是**已栅格化的位图**，眼睑 clip 硬边与深蓝眼眶在重采样时出现台阶 / 发虚（165 Hz 屏每步旋转角度更大，更明显）。
- **改法**：回到**单份 SVG**（`.fz3-eye-svg`），运行时在 SVG 内插入 `#fz3-drift`（目光）与 `#fz3-lens`（眼球呼吸）两个 g；`#corners`（叶片）、`#fz3-lens`、`#fz3-drift` 由 **15fps ticker**（`FZ3_TICK_MS = 1000/15`）每拍写 SVG `transform` 属性，由 Skia 按设备像素重新抗锯齿；CSS 只保留光晕 / 脉冲 / 氛围光时间线。ticker 相位用 `clockElapsed + (performance.now() - clockBase)` 维护，页面隐藏时 `stopTicker()`、恢复后不跳帧。
- **删除**：`.fz3-eye-gaze/-body/-plate/-blades/-anatomy/-shine` 六组 CSS 与 `@keyframes fz3-orbit` / `fz3-lens-breathe`；花屏滤镜与 hover 放大目标改回 `.fz3-eye-svg`。
- **性能**（同一隔离 harness，dock 待机）：GPU 0.99% → **1.52%**（+0.53 点）、主线程 0% → **0.8%**；静态底噪 0.40% 不变。真页面同轮 A/B（headless 1138×640 dpr1.5）2.28% → **2.10 / 1.98%**（噪声内），主线程 3.69/2.14% → 3.28/4.73%（噪声 ±1.5pp，趋势 +0.5–1pp）。仍比 v1.4.0 的 9.3–11.8% / 47–54% 低一个数量级以上。
- **清晰度**：192px 原生截图的 Laplacian 梯度 sharpness，thinking 30.43 → **31.00**（+1.9%）、idle 30.83 → **32.05**（+4.0%）；420px 放大截图里半闭眼弧线与眼眶恢复平滑。
- **放弃的方案**：8fps ticker（GPU 1.05%，但叶片每步 7.5° 肉眼太跳）。
- **体积**：`client.js` 160,210 → 164,855 B（含两项补丁）、3,231 → 3,369 行；`index.js` 不变；`package.json` 1.6.0；CSS 文本 500 → 489 行（484 + rim 5 行）；文档配图 2 张重绘 + 白边修复对照图。
- **补丁：半闭眼眼睑白边修复**（用户截图反馈：「这个白色的边缘以前没有的」）：根因见 17.18（8 份重复 `#fz3-lid-clip`，主眼裁切解析到字标副本、`translateY(15.5px)` 从未生效，裁切边界落在 `y=75`，AA 把近白巩膜压到深蓝眼睑上形成浅色毛边）。修法：① 删除已失效的 `.fz3-lid-clip-shape{transform}` 并在注释里写明原因；② 新增 `#fz3-lid-rim`（`d="M31 65 Q80 85 129 65"`，与 clip 同一条二次贝塞尔，只截 x∈[31,129]，两端收在深蓝睫毛片内），`stroke:#1f2573`、`stroke-width:2.2`，默认 `display:none`、`.fz3-eye[data-lid="thinking"]` 时 `inline`。rim 在 `#fairy` 内 → 随 `#fz3-drift` 目光移动、不受 `#fz3-lens` 呼吸缩放，与裁切边界同坐标系；静态 path，零运行时开销。
- **补丁验证**：静态 128px A/B diff 407 px、bbox `(413,301)-(564,317)`、max 560，只改眼睑边界一条线；live（headless Chrome 登录真实 GUI，dpr1.5、clip 4×）A/B diff 2,881 px、bbox `(222,385)-(689,436)`，全部沿眼睑边界；8 条 rim 中 2 条 `display:none`（品牌位 / 字标）、6 条 `inline`（主眼 + 花屏克隆）；idle 态外观不变、blocks 花屏帧对齐。
- **补丁：死代码 / 死样式清理**（按软件工程标准）：删 `--fz3-line`（定义 2 次、0 引用）、两条 `html[data-fz3-theme="light"] .fz3-tag,…` 覆盖（DOM 已无该元素）、clipPath 上无 CSS 引用的 `fz3-lid-clip-shape` class。扫描结论（`tmp/eye-white/deadscan2.cjs`）：CSS 32,288 chars / 80 个 class、`@keyframes` 11 个全部有引用、顶层声明 103 个最少引用 2 次；其余 `--fz3-g-*` / `--fz3-flicker-*` / `--fz3-brand-*` 均由运行时 JS 写入，保留。清理后 `client.js` 164,855 B / 3,369 行、CSS 文本 489 行（含 rim 的 5 行）。
- **验证**（headless Chrome 自签 cookie 登录真实 GUI）：`.fz3-eye-svg` 与内部 `svg` 各 1；`#fz3-drift` / `#fz3-lens` / `#corners` 存在且 320ms 内 transform 变化（叶片 18.75° → 37.5°、lens scale 0.9648 → 0.9114）；gaze 12s 采样出现 16 种 `#fz3-drift` 取值；旧 4 层选择器数量 0；`data-lid="thinking"` 时 `clip-path` 计算值为 `url("#fz3-lid-clip")`；花屏 5 条 gband 出现；控制台 0 exception。

---
### 1.5.1（2026-11-03）

- **修复 `greet-night-2.mp3` 断句连读**：v1.4.0 的 20 条新语音（`greet-<slot>-2..5.mp3`）是按早期草稿台词合成的，`greet-night-2` 的草稿句「所以您睡，我值班；您不睡，我也值班。」里的全角「；」不在引擎 `cut5` 的切分符号集合中，于是「我值班 / 您不睡」连读、没有停顿（用户反馈的原句）。
- **修复方式**：按**同一份草稿台词**重新合成 20 条 mp3（引擎 127.0.0.1:9800，`speed=1.04`，ffmpeg `-ac 1 -ar 32000 -c:a libmp3lame -b:a 128k`），把 `greet-night-2` 那处全角「；」改成「。」，并在合成后的 wav 该句号自然停顿处插入 0.20s 静音（引擎会把 4 字短句合并、只改标点不够）；覆盖安装目录与仓库的 `assets/voice/`；V1 原版 5 条 `greet-<slot>.mp3` 不动。屏幕字幕 `GREET_LINES.text` 仍是简洁版、不要求与音频逐字一致。
- **资源**：20 条新语音 **2,303,748 B / 5.24–9.84 s**；25 段合计 **2,708,325 B**（原 5 段 404,577 B）；总发布资源约 7.8 MB。
- **体积**：`client.js` / `index.js` 无改动（160,210 B / 3,231 行、47,892 B / 1,392 行）；`package.json` 1.5.1。
- **验证**：①`ffprobe` 逐条确认 20 条时长 5.24–9.84 s（greet 阶段 13 s 锁足够）；ffmpeg `silencedetect(-38dB, 0.14s)` 每条 7–8 处 0.2–0.48 s 停顿，`greet-night-2.mp3` 在 5.76–6.20 s（「我值班」与「您不睡」之间）有 **0.44 s** 停顿；②安装目录与仓库 25 个 mp3 的 sha256 全部一致；③宿主 `GET /fairy-zzz/assets/voice/greet-night-2.mp3` 返回 200 / 159,021 B，ETag / Content-Length 正确。
- **说明**：旧版 20 条 mp3 已被 v1.5.1 早期实现覆盖、无法逐字节恢复，本次用同一引擎、同一份草稿台词重新合成；音色一致，个别句子的时长 / 韵律可能与旧版差 ±0.6 s（`greet-night-2` 因补静音比旧版长约 0.5 s）。

### 1.5.0（2026-11-03）

- **眼徽灵动性重做**：按用户提供的游戏内 Fairy 动图参考（米游社 article/54939105）给眼徽补上「叶片缓慢公转、外圈辉光不规则呼吸、眼球轻微收放、目光微动」。最初还实现过「白环亮点绕圈」的彗星高光，用户反馈**太突兀**后在定稿前删除（连同样式与关键帧一并清掉，分层由 5 层减为 4 层）。
- **分层 DOM**：`CoreGlyph` 改为 `.fz3-eye > .fz3-eye-halo + .fz3-eye-pulse + .fz3-eye-gaze > .fz3-eye-body > (plate / blades / anatomy / shine) + glitch + flicker + flash`；同一份静态 `FAIRY_EYE_SVG` 复制 4 份、按父层选择器只显示各自部件。
- **CSS**：删除 `fz3-breath-a..d` / `fz3-corners` / 旧 4s 脉冲；新增 `fz3-orbit` / `fz3-lens-breathe` / `fz3-halo-breathe` / `fz3-lash-pulse` / `fz3-atmos-breathe` 与分层规则；花屏滤镜目标改 `.fz3-eye-body`；`.fz3-gband` 延迟提升图层；CSS 文本 492 → 500 行。
- **运行时**：删除 `FZ3_LASH_PERIOD_S` / `lockLashFrame` / `setPulse` 里锁角度调用；新增 `stopGaze` / `scheduleGaze`（写 `--fz3-gaze-x/y/r`，4.6–8.8s 一次、停 1.3–2.4s 回中）；`setState` / `suspend` / `resume` / `mount` / `unmount` 全部接上目光微动。
- **Atmos**：删除 500ms JS 环境时钟，组件退化为纯静态渲染；呼吸改 CSS `14s steps(14,end)`。
- **体积**：`client.js` 159,519 → 160,210 B、3,244 → 3,231 行；`index.js` 不变（47,892 B / 1,392 行）；`package.json` 1.5.0；新增文档配图 2 张。
- **性能**（同一隔离 harness、dock 待机）：GPU 9.3–11.8% → 1.9–2.3%（约 −80%），渲染进程 CPU 47–54% → 4.5–6.6%（约 −90%）；DSH 真页面同轮 A/B（测的是带彗星层的中间版本）14.6–14.9% → 4.4%。
- **验证**（headless Chrome 自签 cookie 登录真实 GUI；用 `Page.addScriptToEvaluateOnNewDocument` 覆写 `fetch('/fairy-zzz/mood')` 以在「主动思考」的宿主里拿到 `idle` 态）：4 个分层容器各 1 个；4 个动画按 `steps` 时间线运行；`data-lid` 在 idle 为 null、切 `working` 后为 `thinking`；`--fz3-gaze-x/y/r` 在 12s 采样里出现 3 种取值（确认微动生效）；眼闪 / 花屏属性均被观察到；点眼徽弹气泡、Esc 关闭正常；控制台 0 exception。

### 1.4.0（2026-11-03）

- **问候语音库**：开屏问候从每个时段 1 条固定语音扩成 5 条（原版 1 条 + 按 Fairy 人设新写并合成 4 条），26 个时段分支改为 `GREET_LINES` 表（23-58）+ `currentGreeting()`（61-72）随机选择；用 `localStorage['fairy.zzz.greet-last']` 记录上一条文件名，命中则顺延一位，保证同一时段不会连续重复；`replayBoot()` 重置 `greetPick`，重播开机动画会重新随机。
- **台词与语音同源**：`greetLine()`（2079-2081）返回 `currentGreeting().text`，居中显示的是该条语音对应的**简洁字幕版**，音频本身是更长的富文本台词，二者不要求逐字一致（v1.5.1 澄清；v1.5.1 只是按同一份草稿重录并修了 night-2 的停顿，见 1.5.1）。
- **资源**：`assets/voice/` 新增 20 条 mp3（greet-<slot>-2..5.mp3，32 kHz 单声道约 130 kbps，5.08–9.36 s），合计 2,289,924 B；25 段合计 2,694,501 B（原 5 段 404,577 B）。音频只在 greet 阶段播放一次，不进渲染路径。（v1.5.1 按原草稿重录后为 2,303,748 B / 5.24–9.84 s，25 段合计 2,708,325 B。）
- **体积**：`client.js` 155,626 → 159,519 B、3,196 → 3,244 行；`index.js` 不变（47,892 B / 1,392 行）；`package.json` 1.4.0。
- **验证**：①Node 单测抽取 12-73 行源码块，stub localStorage / 随机数，验证 25 条命名与文案齐全、24 小时时段映射、5 个随机值索引、skip-last、跨时段重选全部正确；②headless Chrome 自签 cookie 登录真实 GUI 走 boot → greet → dock，命中的 mp3 与 localStorage 记录一致、`.fz3-copy-lines` 文本与库内文案逐字相同、网络里确有该 mp3 请求、无 console error；③两次独立加载分别命中不同文件，确认跨页面随机生效。

### 1.3.4（2026-11-03）

- **文案修复**：气泡底部脚注原为「工作日 09–12、14–18 十倍电费 · 后转十倍电费」——后半句省略了剩余时长（倒计时已在上一行），成了没有主语的半句。现改为完整规则行「工作日 09–12、14–18 十倍电费，其余时段五倍电费」；`index.js` 的 `peakState.window` 同步补全，客户端对旧宿主缺「五倍」的 `window` 自动兜底。
- **悬停提示**：眼标 SVG 常量里的 `<title>Fairy — selective Fairy-DSH idle adaptation (unofficial)</title>` 会让鼠标悬停时弹出浏览器原生提示（眼徽 / 侧栏字标 / 欢迎页眼标共用同一常量，全部受影响）；已删除该 `<title>`（保留 `<desc>` 与 SPDX 注释），不再出现提示。
- **体积**：`client.js` 155,313 → 155,626 B、3,192 → 3,196 行；`index.js` 47,865 → 47,892 B、1,392 行；无新资源。
- **验证**：headless Chrome 自签 cookie 登录真实 GUI，boot → dock 后点眼徽：气泡底部为「工作日 09–12、14–18 十倍电费，其余时段五倍电费」，无「后转」半句；页面内 SVG `<title>` 数量 0；眼徽 / 气泡不再有原生悬停提示；无 console error。

### 1.3.3（2026-11-01）

- **文案**：气泡统一成「电费」口径——标题「Fairy · 电费」；usage 态「电费余额 / 今日电费 / 五倍电费（谷时）或十倍电费（峰时）」；turn 态「本轮电费」+ 同样倍率行；底部提示「工作日 09–12、14–18 十倍电费 · 后转…」；设置页两条说明同步；`fetchBalance()` 的错误串改「电费余额…」。
- **host**：`peakState` 的 `label` / `window` / `next` 改新口径。
- **兼容**：客户端新增 `feeText()`（`clockText` 之后）把旧宿主的「高峰 / 空闲 / 高峰价」兜底改写，所以只换 `client.js` 也能显示新文案；`index.js` 的新文案要重启 DSH 才生效。（v1.7.5 已删除 `feeText()`：宿主之后只返回电费口径，这段兜底再没有输入可改写。）
- **体积**：`client.js` 154,438 → 155,313 B、3,180 → 3,192 行；`index.js` 47,855 → 47,865 B、1,391 → 1,392 行；`package.json` 1.3.3；无新资源。
- **验证**：headless Chrome 自签 cookie 登录真实 GUI，boot → greet → dock 后点眼徽，气泡文本包含「电费余额 / 今日电费 / 五倍电费」、不再出现「用量 / 峰谷 / 今日花费」；无 console error / page error；截图核对长标签不换行。

### 1.3.2（2026-11-01）

- **范围**：眼徽拖拽与吸附边界从整个视口收进**会话内容区**（左 = 侧栏右缘，上 = 标题栏底缘，右 / 下 = 窗口边缘）；`measureRegion`（2156）读 `[class*="_sidebarCol"]` 与首个 `header`（height<120 && top<=12），`regionBounds`（2177）做 clamp 兜底；`clampPos`（2251）与默认停靠（2395）改按区域夹取；`snapPos`（2654）/ `avoidOcclusion`（2707）按区域四边判定；`onCoreDown`（2724）在每次按下时重量一次（打开会话后 tabs 使 header 变高会自动适配）。
- **边界兜底**：量不到侧栏或标题栏时退回整个视口；拖动期不读布局，只写元素自身 `transform`。
- **体积**：`client.js` 3,119 → 3,180 行、151,180 → 154,438 B；`index.js` 不变（47,855 B / 1,391 行）；`package.json` 1.3.2；无新资源、无 CSS 变化。
- **验证**：headless Chrome（1602×944 @ dpr 1.5）实测默认停靠 x=358 / y=492（旧版左缘 278 压到侧栏 2px，新版左缘 295 完全在会区内）；拖到最左 x=354（=280+74，rect.x=290 ≥ 280）；拖到最上 y=114（=40+74，rect.y=50 ≥ 40）；右下角仍按吸附 + 遮挡让位到 x=1528 / y=798；localStorage 写入 `{"x":354,"y":320}`；无 console error。

### 1.3.1（2026-11-01）

- **拖拽**：重写为 transform-only + `requestAnimationFrame` 合并（不再每个 `pointermove` 写 `:root`）；新增视口四边吸附（`SNAP_EDGE = 64`，角落两轴同时吸）、170 ms `transform` 补间落位、遮挡让位（与 dsh-whale-widget 等更高 `z-index` 组件共存）；拖动期临时关闭 300% 脉冲环与全屏 `mix-blend` 氛围层；`pointercancel` 不再当点击；眼徽补 `role="button"` / `tabIndex` / Enter / Space。
- **用量气泡**：dock 后 700 ms 预取 `/usage` 与 balance（TTL 60 s / 30 s，页面隐藏不拉），点开即显（65–166 ms）；打开后点页面任意其他位置或按 Esc 关闭；`openBubble` await 后加 `aliveRef` 守卫。
- **文案**：设置页引擎状态删掉「（本地 CPU 推理）」后缀，只显示 `已就绪 · GPT-SoVITS`。
- **体积**：`client.js` 2,882 → 3,119 行、140,594 → 151,180 B；`index.js` 不变（47,855 B / 1,391 行）；`package.json` 1.3.1；无新资源。
- **验证**：headless Chrome（自签 cookie 登录真实 GUI）走通 boot → greet → dock、点眼徽出数、点外 / Esc 关闭、拖拽 + 左边缘 / 右下角吸附 + 鲸鱼挂件遮挡让位，24 次 pointermove 无长任务，全程无 console error / page error。

### 1.3.0（2026-11-01）

- **交互**：眼徽点击弹出「余额 / 今日花费 / 峰谷倒计时」气泡（每轮回答结束自动弹一次本轮结算，18s 自动关）；眼徽可拖拽（记 `localStorage`）并可隐藏 / 复位；外观三档（跟随宿主 / 强制深色 / 强制浅色）；欢迎页标题与「预览版」徽章文案改写（中英）。
- **host**：新增 `GET /fairy-zzz/usage`（增量解析 zstd 会话日志、按峰谷逐笔计价、3s memo、`?diag=1`）。
- **稳定性**：引擎启动代际号 `engineGen` 防「stop 与在飞启动」竞态；`exit` / `error` 清 `enginePromise`（修死进程永久缓存）；`synthesize` 失败 / 5xx 清缓存重试一次；zstd 假帧头修复；跨天 prune；坏 URI → 404 JSON。
- **体积**：`client.js` 1,919 → 2,882 行、93,886 → 140,594 B；`index.js` 943 → 1,391 行、30,812 → 47,855 B；`package.json` 1.3.0。

### 1.3.0 修复清单（按严重度，行号为当前 client.js / index.js）

| 级别 | 问题 | 修复位置 |
| --- | --- | --- |
| HIGH | 引擎 promise 永久缓存已死进程（stop 后在飞启动也串） | index.js `ensureEngine`（405-470）：`engineGen` 代际号（403）+ `exit` / `error` 清 `enginePromise` / `engineChild`；`synthesize`（505-536）失败 / 5xx 清缓存重试一次 |
| HIGH | 静默期回复被先记为已读、永不朗读 | client.js `autoRead`（465-500）：只在真正入队后写 `SEEN_KEY`（458-463），静默期结束补念一次 |
| MED | 官方字标位置只量一次，窗口变化后错位 | client.js 品牌测量（2226-2286）：14×500ms 轮询命中后 `ResizeObserver` + `resize` 260ms 去抖 |
| MED | dock 定位全文档 `div/main/section` 扫描（强制布局） | client.js dock 测量（2287-2411）：`NARROW` 窄选择器（2304）优先，命中即 `ResizeObserver`，全量扫描仅 `tries<=3` |
| MED | 设置页引擎轮询定时器卸载不清、`ping` 无法取消 | client.js `FairySettings`（1470-1798）：`aliveRef`（1475）/ `engineTimer`（1476）/ `pingAbort`（1477，`AbortController`） |
| MED | 试听问候用裸 `Audio`，不受「停止」控制 | client.js 统一 `preview` 播放器（100 声明 / 113-121 停止 / 1655 试听）；v1.6.2 起试听每次随机抽一条并回显台词 |
| MED | `pointercancel` 被当成点击，误弹气泡 | client.js 独立 `onCoreCancel`（2788，只清拖拽态；键盘 Enter / Space 另见 2903-2906）；键盘 Enter / Space 可达 |
| LOW | `playClip` 240s 兜底定时器、`BootStage` 640ms 退场定时器卸载不清 | client.js `playClip`（125-159）、`BootStage`（1841-1917） |
| LOW | `Atmos` 环境时钟在隐藏页不暂停 | client.js `Atmos`（1961-2014，`document.hidden` 时停表） |
| LOW | `readStored` 坏 JSON 不清、`readMessageText` 上爬 10 层会念 thinking / 工具文本 | client.js `readStored`（238-262）、`readMessageText`（346-388，`NON_SPEECH_SELECTORS` 369） |
| LOW | 重挂载时重播开机动画 | client.js `bootPlayed`（1433）+ `FairySkin` phase 初始化（2128）/ 重播钩子（2851-2852） |
| LOW | 同一时间桶内第二回合不弹气泡 | client.js `prevMood` 状态迁移（2469-2474）替换 `doneMark` 时间桶 |
| LOW | `openBubble` await 后可能对已卸载组件 setState | client.js `openBubble`（2181-2210）+ `aliveRef` 守卫 |
| LOW | hero 观察器漏 `characterData` | client.js `MutationObserver`（2428，childList + characterData、60ms 去抖） |
| LOW | zstd 假帧头导致 `parsedTo` 卡死、事件数组无界 | index.js `zstdFrameLength`（685-728）、`readUsageEvents`（729-826：增量 + `pruneBefore` 裁剪、上限 `USAGE_CACHE_MAX=256`） |
| LOW | 坏 `%` 编码 → 400（应为 404） | index.js assets 前缀（1181-1203）与 audio 前缀（1205-1225）包 `try/catch` → 404 JSON |

> 这张表说明「为什么代码是这样写的」；各功能的正常行为见第 11-13 节。

### 1.2.1（2026-11-01）

- 删除死代码 / 死样式，**零用户可见行为变化**：从未渲染的 `Waveform`、被 `display:none` 隐藏的 boot HUD / 进度条 / 跳过按钮（含 `barRef/pctRef/onTime` 直写 DOM 代码）、FairySkin 左下角 `fz3-tag`、`index.js` 的 `pingEngine()`；CSS 删 93 条死规则 / 6 个 `@keyframes` / 6 个 CSS 变量、i18n 删 25 条。`client.js` 2,171 → 1,919 行、109,117 → 93,886 B（−14%）；`index.js` 30,859 → 30,812 B。

### 1.2.0

- GPU 优化：背景 40s 漂移静态化、氛围光 14s 呼吸改 500ms JS 环境时钟；dock 待机 GPU 43.1% → 5.1%（约 −88%）；boot 9.85%。

### 1.1.1

- 新增欢迎页品牌位：接管 `conversation.hero.brand.mark`，用 Fairy 眼标替换官方鲸鱼；复用静态 SVG，无新资源。

### 1.1.0

- 性能优化修改版首版：移除常驻 rAF、CSS 时间线化、资源压缩（首屏 ≈9.0 MB → ≈2.9 MB）、静态资源 ETag/304/Range。

### 1.0.x

- 皮肤本体：开机视频 → 居中问好 → 眼徽；侧栏品牌位替换；本地 GPT-SoVITS 朗读；设置面板；`/health` / `/mood` / `/tts` 等路由。

---

## 20. 参考与链接

- 性能报告：[docs/PERFORMANCE.md](PERFORMANCE.md)（含 GPU 归因与失败方案）
- 上游插件：[AssassinVIX/fairy-zzz-plugin](https://github.com/AssassinVIX/fairy-zzz-plugin)
- 眼徽动效参考：[Chengzhibense/Fairy-DSH](https://github.com/Chengzhibense/Fairy-DSH)（Apache-2.0）
- 本仓库：[SkyWingDN/dsh-fairy-zzz](https://github.com/SkyWingDN/dsh-fairy-zzz)
- 许可证：[LICENSE](../LICENSE)（MITNC-1.0）、[NOTICE-fairy-dsh.md](../NOTICE-fairy-dsh.md)（分层说明）、[licenses/](../licenses/)（上游 MIT / Apache-2.0）

---

## 21. 宿主皮肤层（v1.7.0「绳网终端」，v1.7.1 / v1.7.2 / v1.7.3 修整）

> 设计规范见 [UI-DESIGN.md](UI-DESIGN.md)；本文只记实现位置、改法与回退。

### 21.1 它改了什么

v1.7.0 在保留原有 H.D.D 开场 / 眼徽 / 问候 / 语音的前提下，把宿主 DSH Web GUI 的**外壳**整体重绘：侧栏、顶栏、欢迎页、composer、会话气泡、设置弹窗、插件自有设置页，以及 boot 覆盖层。设计语言 = 官网表达层（纸白 / 墨黑 / 荧光青柠 #d8fa00 / 斜切块 / Impact 数字）+ 绳网情报站工作层（三层黑面板 / 1px hairline / 12px 圆角 / 等宽 `//` 小标 / 单强调色）；浅色 = 纸面 + 墨黑侧栏，深色 = 监控台。

### 21.2 代码位置

- 全部皮肤样式是 **client.js 里 `const CSS` 模板字符串末尾追加的一大段静态 CSS**（搜索 `WIRE-NET TERMINAL` 或 `/* ===== SECTION` 即可定位）。它排在旧规则之后，靠后置 + 更高特异度 + `!important` 覆盖宿主默认样式；没有新增 React 组件、没有新增 DOM。
- 参考副本：`docs/skin/wire-net-terminal.css`（与 client.js 内该段一致，便于审阅 / diff / 单独改）。
- 两套设计 token 由 `theme.overrideTokens(PKG, TOKENS)` 覆盖（原 1.6.2 已有的机制，v1.7.0 把键扩到 41 个 × 2 主题）：基础面、描边、文本 4 档、interactive、状态色、按钮、sidebar/bubble/input/selector、滚动条、代码块、elevation、radius。深色值放 `baseTokens`，浅色值放 `lightTokens`。
- 主题判定仍是插件原有逻辑：读宿主 `theme.getTheme().active.id` / 量 `--dsw-alias-bg-base` 亮度 / `prefers-color-scheme` 三级回退，结果写 `html[data-fz3-theme="light"|"dark"]`；皮肤 CSS 只按这个属性分叉，不监听宿主类名。

### 21.3 选择器策略（宿主升级时先看这里）

1. **优先** `[data-slot="..."]`（宿主稳定锚点，如 `sidebar.brand.mark`、`conversation.hero.brand.mark`、`conversation.composer`、`main.conversation`、`settings.launcher`）、语义角色 `[role="menu"]` / `aria-selected`。
2. **其次** hash 类名前缀：`.wtg9ga_`（侧栏）、`.wnFoaW_`（会话行）、`.GRgSLq_`（composer）、`.WOwLGG_`（欢迎页）、`.AnXs9G_`（设置）、`.an3WzG_`（顶栏/布局）、`.LOmM4q_`（消息）。这些来自 DSH 0.2.1-rc.5 的 CSS Modules，**宿主升级后可能全部失效**。
3. 失效时的回退流程：按 `docs/research/dsh-host.md` 的 CDP 流程重新导出 DOM map（`docs/research/host-classes.json` 是当前快照），先保侧栏与 composer，欢迎页装饰可暂缺。
4. 皮肤**不改宿主布局变量**（`--dsh-chat-content-width`、`--dsh-composer-card-max-width`、侧栏宽度），只改颜色、描边、圆角、字体与装饰；需要宽度差异时用容器自身 max-width，不动宿主断点。

### 21.4 改法（调皮肤）

1. 先改 `docs/skin/wire-net-terminal.css`（或直接定位 client.js 内同名段落）。
2. 把改动同步进 client.js 的 `const CSS`：该段在旧 CSS 之后、模板字符串收尾反引号之前。
3. 若改 token 值，改 client.js 里 `baseTokens` / `lightTokens` 两个对象（保持 41 键同名），刷新页面即生效（client.js 是动态加载的，整页刷新即可，无需重启 DSH）。
4. 验证：`node --check client.js`；无头 Chrome 截图（cookie 认证 + 等 9s + 隐藏 `.fz3-layer`/`.fz3-atmos` 才能看到宿主 UI）；浅/深各截欢迎页 + 设置 + 会话；像素校验关键值（青柠 #d8fa00、纸面 #efefed、深色面板 #1b1d1b、侧栏 #111210）。
5. 同步安装目录 `%USERPROFILE%\.dsh\plugins\dsh-fairy-zzz\client.js` 后才真正生效；仓库副本与安装副本要 SHA256 一致。

### 21.5 回退

- 只回退皮肤：删除 client.js 中 `WIRE-NET TERMINAL` 起至 CSS 模板字符串收尾前的整段，并把 `baseTokens` / `lightTokens` 恢复为 1.6.2 的 15 键版本（`docs/skin/wire-net-terminal.css` 只做参考，不参与运行）。
- 完全回退版本：`git checkout v1.6.2` 并同步安装目录即可。

### 21.6 性能与动效纪律

- 皮肤是纯静态声明：无新增 `@keyframes`、无 `backdrop-filter`、无 `mix-blend-mode`、无逐帧 JS；交互只给颜色 / 1px 位移 / 硬偏移，统一 140ms。
- 原 boot 视频 v1.7.0 曾调暗为 `grayscale(.45) contrast(1.05) brightness(.84) saturate(.78)`；v1.7.7 起改回近似原片（`saturate(1.04) contrast(1.02) brightness(1.02)`），不新增层。
- 面积纪律：青柠（#d8fa00）只做行动 / 选中填充，任一张截图取色 < 5%；浅色下青柠**不作文本色**（文本强调用 #6f8700）。
- **继承型自定义属性写到作用域元素**（v1.7.3 起）：`--fz3-dock-*` / `--fz3-brand-*` 只被 `.fz3-layer` 子树消费，经 `setLayerVar()` 写到覆盖层元素（带值缓存去重），不写 `:root`——根节点自定义属性变化会让整棵文档样式失效，打开大会话时会被放大成数百 ms 的 style 成本。
- **不要用整文档观察器 / 扫描找宿主节点**：hero 标题同步走 `fz3:hero-mount` / `fz3:hero-unmount` 事件；dock 测量用侧栏右缘 / 标题栏底缘锚点 + 退避重试。
- **整屏混合层按相位降级**：base 的 `.fz3-atmos` 只在 boot / greet 相保留 `mix-blend-mode`，dock 相为 `normal`。

### 21.7 v1.7.1 修整（用户回归 6 类 bug）

v1.7.0 皮肤上线后用户报 6 类问题（截图编号 1–7）。逐条根因与改法：

| # | 现象 | 根因 | 改法 / 位置 |
| --- | --- | --- | --- |
| 1 | 开场左上角多出一行 `// H.D.D. NORTH SEEK DATA SYSTEM` | `.fz3-boot::before{content:"..."}` 是 v1.7.0 新加的装饰 | 删除该规则（skin CSS，已无此选择器） |
| 2 | 开场问候的英文 kicker / 中文「空 洞 深 潜 系 统」被染成青柠 | v1.7.0 覆盖了 `.fz3-copy-kicker/-title/-title-zh` 的颜色 | 删除这 4 条覆盖，回落 client.js 默认冰蓝（kicker rgba(202,220,255,.96)、title #fff + 蓝辉光、zh rgba(168,224,255,.92)） |
| 3 | 关闭插件后再启用，部分 UI 颜色错误 | 静态客户端插件不在宿主 `guardedTheme` 的自动清理范围内，`theme.overrideTokens()` 返回的 disposer 从未被调用；同时模块级 `bootPlayed` 在重新求值模块时重置，导致开机/问候覆盖层重播，其半透明层整屏染色 | ① `guard('tokens')` 里保存 dispose 并 `ctx.effect(() => () => dispose())`（client.js:3644-3656）；② `BOOT_FLAG='__fz3BootPlayed'` 存 window，`markBootPlayed()` 统一写（client.js:2058-2064，调用点 3209 / 3214 / 3492） |
| 4 | 禁用插件后仍有青柠残留（+ 添加插件按钮、开关、文件夹图标） | 同 3 的 token 残留 | 同 3 ①；实测禁用后 body 上 44 个 `--dsw-*` 变量归零、按钮回宿主默认 |
| 5 | 设置弹窗尺寸 / 布局变了，按钮位置错 | v1.7.0 覆写了 `.AnXs9G_panel` 的 width/height/padding 与 nav/header 的 border、font-size | 皮肤对设置弹窗**只换色**：panel 仅 background + box-shadow；nav / header 用 `box-shadow: inset` 代替 border；navTitle / navCell 只留字体与颜色；其余几何全部归还宿主（实测 panel 800×800、nav 188px、navCell 164×40、header 54px） |
| 6 | 输入框附件缩略图出现青柠「框」 | 全局 `:focus-visible` 是外扩 2px + offset 2，缩略图位于 64px 高的 `.Onur9G_rail`（overflow hidden）内，环的上下被裁掉、只剩左右两条竖条 | 对 `[class*="_thumbnail"]` 改内嵌环 `outline-offset:-2px`；并补缩略图本体与移除按钮的皮肤样式（墨黑底 / 1px 描边 / 青柠 hover / 纸白图标，浅色反相） |

**构建流程变化**：皮肤 CSS 从「client.js 里手工维护一大段」改为 **docs/skin/wire-net-terminal.css 为唯一源**，`node scripts/build-client.mjs` 把它内联进 client.js 的 `const CSS` 模板（幂等；带反引号 / 模板插值 / 反斜杠校验 + `node --check`）。改皮肤 = 改 CSS → 跑脚本 → 同步安装目录 → 整页刷新。

**回归验证**（无头 Chrome，1624×1042，cookie 认证，脚本 `tmp/fix-v171/verify-v171b.mjs`）：开场无多余文字、问候冰蓝、SKIP→dock 后 `window.__fz3BootPlayed=true`；缩略图 focus 环为内嵌完整圆角；插件页 var 44 → OFF 0 → ON 44，OFF 时「+ 添加插件」回宿主默认；ON 后 0.7 / 1.5 / 4 / 8 s 均无 boot / 问候覆盖层重播。

### 21.8 v1.7.2 修整（两处选中态边线伪影）

用户把两处红框截图发来问「是本来的设计还是 UI bug」。取证结论：都是 v1.7.0 皮肤的实现 bug，不是设计意图。两处的设计目标都是**官网顶栏 active pill 的语法——选中就是一颗纯纸白胶囊**，不加任何边线装饰。

| # | 现象 | 根因 | 改法 / 位置 |
| --- | --- | --- | --- |
| 1 | 侧栏一级导航选中行的纸白胶囊（#f2f2ee / 墨字）左端多出一条青柠月牙弧 | 选中规则带 `box-shadow: inset 2px 0 0 var(--fz3-lime)`；`999px` 胶囊的左圆角会把偏移后的 2px 内侧影子切成弧（弧顶最宽、上下收尖），视觉上就是月牙 | 去掉 `box-shadow`，只用底色表达选中：`background:#f2f2ee!important;color:#0a0b08!important;box-shadow:none!important`（skin CSS「一级导航」段；注释说明 999px 圆角会把直边切成月牙） |
| 2 | 顶栏「对话」选中胶囊下缘露出半截青柠下划线 | 宿主 `.an3WzG_tabActive::after` 用 2px `--dsw-alias-state-business-primary` 下划线表达选中；皮肤把 business-primary 映射成青柠并只给胶囊加了底色，下划线仍在胶囊下缘露出 | 显式关闭宿主下划线：`.an3WzG_tabActive::after{display:none!important}`（skin CSS 顶栏段；胶囊底已表达选中） |

**设计纪律（写入 UI-DESIGN §15）**：① 选中态只用底色，不在 999px 胶囊上叠加 `inset` 边线或下划线——直边装饰在圆角上会退化成弧；需要左划线时只用在 6px 圆角的列表行（会话行 `.wnFoaW_sessionRow` 的 `inset 2px` 是正确用法）。② 宿主自带的选中指示（tab 下划线等）必须显式关掉，否则会和皮肤胶囊叠加。

**验证方式（本轮起可复用）**：1280 端口的自签 cookie 在桌面实例（7287）上无效（推测 secret / harness home 不同），改走「pwsh DPI-aware 截全屏 + user32 点击」：`SetProcessDPIAware()` 后 `Screen.Bounds` 才是 2560×1440，`SetCursorPos` 才按物理像素命中；刷新用 `ShowWindow(h,3)` + `SetForegroundWindow` + `SendKeys("{F5}")`。截图存于 `docs/img/skin-v172-dark-home.jpg` / `skin-v172-nav-pill.jpg` / `skin-v172-tab-pill.jpg`。

### 21.9 v1.7.3 修整（状态栏透字 + 打开会话的样式成本）

#### 21.9.1 底部状态栏透出对话文字

| 现象 | 根因 | 改法 / 位置 |
| --- | --- | --- |
| 会话滚动后，底部状态行（轮次 / tok/s / 缓存命中）下缘能看到对话正文 | 宿主 `.an3WzG_composerSeat` 的 sticky 遮罩是 `linear-gradient(180deg, transparent 0, var(--dsw-alias-bg-base) 36px)`；皮肤把 `--dsw-alias-bg-base` 映射成 90–94% 半透明，渐变终点不是实色，遮罩收不实 | 按宿主同款语法重铺渐变、终点换不透明画布色：深色 `linear-gradient(180deg,rgba(10,10,10,0) 0px,#0a0a0a 36px)`、浅色 `rgba(239,239,237,0) → #efefed`；选择器限定 `.an3WzG_root[data-phase="active"] .an3WzG_composerSeat` 与 `.an3WzG_embeddedBody[data-content-phase="active"] .an3WzG_composerSeat`（skin CSS「D. 输入区」段，+11 行）；不动全局 token |

验证：无头 Chrome 打开 21,162 字会话，computed `backgroundImage = linear-gradient(rgba(10, 10, 10, 0) 0px, rgb(10, 10, 10) 36px)`；状态行 y=970、seat (280,870,1310,130)，整段落在实色区内；截图 `docs/img/skin-v173-statusbar.jpg`。

#### 21.9.2 打开会话为什么慢（插件侧归因）

先做干净基线：同一台机器 / 同一宿主 / 同一临时 DSH_HOME，只切换插件 bundles 与 client.js 版本，2560×1440 @ dpr1.5（4K 等效）跑 headless Chrome，DOM 点击打开 21k 字会话（opened len=21162 校验），每轮读 `Performance.getMetrics` 增量与 longtask。

| 版本 | open style (ms) | open long task (ms) | steady style (ms) | 备注 |
| --- | --- | --- | --- | --- |
| 插件 OFF（干净基线） | 459 | 1124 | 209 | 宿主自身成本 |
| v1.7.2（皮肤 + 旧实现） | 637 | 1254 | 253 | 插件净增 +178 ms style |
| v1.7.3（本轮修复） | 567 | 1140 | 242 | 插件净增 +108 ms style（−11%） |

四个改动（都在 client.js）：

1. **`:root` 继承变量作用域化**：`applyPos` / `measureOnce` 原本往 `document.documentElement.style` 写 `--fz3-dock-x/y`、`--fz3-brand-top/left/h`，而消费方只有 `.fz3-core`（client.js:787）与 `.fz3-sb-brand`（client.js:1004）——即 `.fz3-layer` 子树。根节点自定义属性变化使整棵文档样式失效（约 11k 节点），且每次路由切换 / 打开会话都会重测重写。新增 `layerVars` ref + `setLayerVar(name,value)`（元素换新自动失效、值未变不写），改写到 `.fz3-layer` 元素。
2. **hero 标题同步改事件**：原实现 `MutationObserver` 观察 `[class*="_headline"] [class*="_titleGroup"]` 的 `childList/subtree/characterData`，另有 120/420/900 ms 三次重试；改为插件在 hero 槽位挂载 / 卸载时派发 `fz3:hero-mount` / `fz3:hero-unmount`，观察范围缩到 0。
3. **dock 测量改锚点 + 退避**：不再扫描全文档找侧栏 / 标题栏，改为 NARROW 候选列表 + 侧栏右缘 / 标题栏底缘锚点 + `ResizeObserver`，以 `DELAYS=[0,160,400,900,1800,3200]` 退避重试吸收字体 / 首屏布局变化；测量结果经 `setLayerVar` 写入（同 1）。
4. **dock 相氛围层去混合**：`html[data-fz3-phase="dock"] .fz3-atmos{mix-blend-mode:normal}`（base CSS，4 行）——日常态整屏不再走混合合成；boot / greet 相保持原 `mix-blend-mode`。

**已排除的方向**（避免后人重复踩）：① 插件 JS 不是热点（profiler）；② 单独保留皮肤 CSS 与单独保留 base CSS 都同样重，说明成本不是某一段规则集；③ 眼徽 ticker 15fps → 6fps 只带来噪声内变化（open style 626→586、long task 1224→1187，n=2）且观感变卡，未采用；④ 运行时删规则 / 隐藏图层类的 subset 实验会同时破坏点击路径（全屏覆盖层恢复 `pointer-events:auto`），造成「会话没打开、longtask=0」的伪影——做 A/B 必须用真产物换文件 + `opened` 校验。剩余成本主要在宿主自身渲染（OFF 基线 style 459 ms）；ON 与 OFF 的 long task 总量差异在噪声内，用户「关掉插件明显更快」可能还含 paint / 持续动画成分，本轮未归因。

**验证环境**：临时 DSH_HOME `tmp/perf-v173/home`（只放测试插件副本），真实桌面实例不参与；cookie 用临时 home 的 `.credentials.yaml` secret 自签（`dsh-auth-<sha256(authority)>`，HMAC-SHA256）；基线脚本 `tmp/perf-v173/compare.mjs`（真产物 A/B）、截图 `tmp/perf-v173/shots-v173.mjs`。

---

## 22. 插件自更新（v2.0.0 起）

### 22.1 为什么只有「从 npm 安装」的插件能更新

宿主 `dsh-plugin-manager` 的 `updateRefusal()` 是硬条件：bundle 必须装在 profile 里（`availability === "profile"`）、非官方包、有 source，并且 specifier 必须是 registry 来源、包名一致、range 不含 `:`。所以 `link:` 指向本地目录的安装**必然被拒**（`problem: "not-updatable"`）。客户端据此静默处理：`listVersions` 返回 `status === "refused"` 时当作没有新版本，不显示胶囊，也不做假按钮。

桌面 profile 想用一键更新，先改成 npm 安装（会失去 link 的「改完刷新即生效」，之后要改源码得重新 link）：

```powershell
dsh plugin --profile desktop add @sky_wing_dn/dsh-fairy-zzz
```

装完必须重启 DSH（包名 / 包内容变了），之后更新走插件自己的胶囊。

### 22.2 用到的宿主 API（页面侧）

| API | 返回 / 事件 | 用途 |
| --- | --- | --- |
| `ctx.remote.pluginManager.listVersions(PKG, {})` | `{ ok: true, value }` 或 `{ ok: false, error }`；`value.status === 'listed'` 时 `versions` 只含比已安装**更新**的版本（倒序），`versions[0].version` 即最新；`status === 'refused'` 表示当前安装方式不可更新 | 查新版本 |
| `ctx.remote.pluginManager.updateBundle(PKG, version, { registry, requestId })` | `value.result.application` ∈ `applied` / `restart-required` / `failed` / `cancelled`；`applied` 表示宿主有 HMR、已热替换，刷新页面即可；`restart-required` 表示文件已换但进程还是旧代码 | 执行更新 |
| `ctx.remote.$on('plugin-manager/update-state', { requestId, step })` | `step` ∈ `checking` / `removing` / `installing` / `restoring` | 进度条文案；按 `requestId` 过滤（可能同时有别的东西在装） |

这些服务经 `dsh-api-gateway` 以 `remote.<namespace>` 挂到 ctx 上；插件 `apply` 的 inject 列表里已有 `remote`（`client.js` 末尾），所以 `runtime.ctx.remote.pluginManager` 可直接调。`$on` 在拿不到事件时不影响更新本身——UI 会停在「检查版本…」直到 updateBundle 返回。

### 22.3 客户端实现（client.js）

- 常量：`UPDATE_KEY`（localStorage 缓存键）、`UPDATE_DEBUG_KEY`、`UPDATE_TTL = 6 小时`。
- `checkPluginUpdate(force)`：debug 键优先 → 内存 / localStorage 双层缓存 → `listVersions`；Promise 去重；任何失败返回 `null`（静默）。
- `FairySkin`：dock 相 4.2s 后查一次；`updateInfo` / `updateOpen` / `updateRun` 三个 state；面板打开时订阅 `update-state`、Esc 关闭。
- `runPluginUpdate()`：debug 走假进度（checking → removing → installing，各 650ms）；真实调 `updateBundle`，成功后清缓存，按 `application` 落到 `done(applied)` / `done(restart-required)` / `error`。
- UI：`.fz3-upd-pill`（`.fz3-sb-brand` 内，`pointer-events:auto`）+ `.fz3-upd` 浮层（fixed 定位在字标正下方，用 `--fz3-brand-left/top/h` 对齐）。两者样式都在 base CSS 段（`const CSS`），不会在重新内联皮肤 CSS 时被覆盖。
- **v2.0.1 版本选择**：`updateInfoFromValue` 先丢掉没有 `version` 的项，再 `filter(item => !item.incompatible)`；取第一个可用的，前面被跳过的写进 `info.skipped`（浮层里提示「…与当前 DSH 不兼容，已跳过」）。如果没有可用版本就返回 `null`，胶囊不出现。
- **v2.0.1 失败提示**：`updateFailureMessage(value)` + `UPDATE_ERROR_TEXT` 把宿主的 `error.code` 翻成中文；`clipText()` 折叠空白并截到 150 字。`bundle-in-use` / `not-removable` / `stop-profile` / `management-required` 归纳为「插件正在使用中」；`result.restore` 存在时再追加「已自动回滚」或「回滚也失败，请重启 DSH」。`application === 'cancelled'` 单独显示「更新被取消」。失败后浮层多一个「重新检查」按钮（`recheckPluginUpdate`：清 localStorage + 内存缓存，强制 `listVersions`）。

### 22.4 为什么快捷键提示之前几乎看不见

skin CSS 里「新会话」按钮的规则原文是 `.wtg9ga_newSession [class*="_kbd"],[class*="_key"],[class*="_separator"]{...}`——**只有第一个选择器有容器前缀**，后两个是全局的。账户菜单快捷键的类名正好是 `_shortcut_ > _shortcutKeys_ > _keys_ > _key_`，于是被刷成 `rgba(10,11,8,.66)`（给青柠按钮配的墨黑字），压在近黑菜单上就是「快看不见」。

v2.0.0 两处改动（都在 `docs/skin/wire-net-terminal.css`）：

1. 把那行的后两个选择器也限定进 `.wtg9ga_newSession`（一行拆成三行）。
2. 新增「K. 账户菜单快捷键对比度」段：`[class*="_shortcut_"]` 容器内的 `_keys_` / `_shortcutKeys_` / `_key_` 抬到 `rgba(242,242,238,.56)`（浅色 `rgba(16,17,16,.52)`）。菜单项标题用 label-primary `#f2f2ee`，所以快捷键仍明显低一个层级。

验证：无头 Chrome 复刻账户菜单（宿主 `_keys_` 规则 + 皮肤 CSS），computed color = `rgba(242, 242, 238, 0.56)`，标题 = `rgb(242, 242, 238)`。

### 22.5 调试与验证

- **假版本预览**（不发布也能演 UI）：`localStorage['fairy.zzz.update.debug'] = JSON.stringify({ latest: '9.9.9', installed: '2.0.0' })` → 胶囊出现、点开走假进度、不会真的安装；删掉这个键刷新即恢复真实检查。
- **真实更新**：只有「npm 安装 + registry 上有更新版本」时才能验证。`link:` 安装会静默不显示胶囊，这是预期行为，不是 bug。
- **失败路径**（不用发版）：往 `localStorage['fairy.zzz.update']` 写一条假缓存 `{"at": Date.now(), "latest": "9.9.9", "installed": "2.0.0", "registry": "https://registry.npmjs.org"}` 再刷新，胶囊会出现并走真实 `updateBundle` —— registry 上没有 9.9.9，宿主返回 `operation-error`；把 `latest` 改成 `0.0.1` 触发 `invalid-spec`；把 `registry` 改成 `http://127.0.0.1:1` 触发网络失败。测完删掉这个键。
- **改完 CSS 必跑** `node scripts/build-client.mjs`（皮肤 CSS 会被内联回 `client.js`），再 `node --check client.js`。


### 22.6 失败路径与提示（v2.0.1）

宿主 `updateBundle` 的失败结果长这样：`{ from, to, step, result: { application: 'failed', error: { code, diagnostic?, incompatible? } }, restore?: {...} }`。`managementError()` 只给 `code`，没有 `message`，所以用户看到的每个字都得客户端自己翻：

| 阶段 | 可能的 `error.code` | 浮层里的说法 |
| --- | --- | --- |
| 查版本（`step: 'check'`） | `invalid-spec`（`link:` 安装 / 版本不升）、`operation-error`（registry 拒绝或网络失败）、`not-bundle`、`incompatible-version` | 「目标版本不可用」「和 npm 通讯失败」「新版本没有声明 DSH 插件包」「新版本与当前 DSH 版本不兼容（列要求版本）」 |
| 移除旧版（`step: 'remove'`） | `bundle-in-use` / `not-removable` / `stop-profile` / `management-required` 等 | 「插件正在使用中，宿主不允许在这里替换 —— 完全退出 DSH 后重试，或用 `dsh plugin` 手动升级」 |
| 安装新版（`step: 'install'`） | 同上 + `operation-error` | 同上；带 `diagnostic` 时附在括号里 |
| 回滚（`restore`） | `restore.application` ∈ `applied` / `restart-required` / `failed` / `cancelled` | 成功：「已自动回滚到更新前的版本，Fairy 仍可继续使用」；失败：「旧版本回滚也失败了…请重启 DSH；仍然不行就用 `dsh plugin` 重新装一次」 |

典型场景与走向：

- **网络不通 / registry 抽风**：`listVersions` 静默返回 `null`（不显示胶囊）；用户主动点更新时才会看到 `operation-error` 的具体报文。
- **目标版本不存在**（假缓存、或被删包）：`check` 阶段 `operation-error`，没有改动任何文件。
- **版本不升 / 来源不对**：`invalid-spec`，没有改动任何文件。
- **新版本与当前 DSH 不兼容**：查询阶段就被过滤，不会提示更新；若用户手改缓存硬更新，`check` 阶段报 `incompatible-version` 并带上 `requirements` / `runtimeVersion`。
- **更新中途失败**：宿主有 HMR 时会自动 `installBundle(previous@from)` 回滚，`restore` 字段告诉客户端回滚结果；用户看到的是「旧版本已回滚 / 回滚失败」两档文案。
- **用户取消**（`InstallCancelledError`）：`application === 'cancelled'`，浮层显示「更新被取消，当前版本没有变化」。

重试入口：失败态下按钮从「更新」变「重试」，另有「重新检查」清缓存后重新 `listVersions`（例如用户先发了新包、20 分钟后 CDN 才生效）。

### 22.7 v2.0.2：为什么 2.0.0 / 2.0.1 的自更新从来没生效

三个独立的坑：前两个让功能完全不可用，第三个只在真安装时才暴露。

**坑一：inject 少一个服务名。** 插件 `apply` 返回的 `inject` 里只有 `['slots', 'locale', 'theme', 'remote', 'remote.account']`。`ctx.remote.pluginManager` 是 cordis 按服务名注入的，属性访问本身就是检查：没声明时 traceable ctx 的 get 直接抛 `cannot get property "remote.pluginManager" without inject`（错误串在 `@deepseek-ai/cordis/lib/index.js` 的 static handler 里）。`checkPluginUpdate()` 在 `const manager = ctx.remote.pluginManager` 那一行抛异常，后面的 `listVersions` 根本不执行；外层 `.catch(() => null)` 又把异常吃成「没有新版本」，于是胶囊永远不出现、localStorage 缓存也永远是 null。

定位方法：在函数里按行埋 localStorage 探针（入口 → 读缓存 → 取 ctx → 取 manager），二分到「取 manager」那步为 false，再把异常字符串记下来。

修复：inject 里补 `'remote.pluginManager'`，并写 `pluginManagerOf(ctx)` 做兜底（服务名带点，两种属性写法都可能出现）：

```js
function pluginManagerOf(ctx) {
  try {
    const direct = ctx && ctx.remote && ctx.remote.pluginManager
    if (direct) return direct
  } catch (e) {}
  try {
    return (ctx && ctx['remote.pluginManager']) || null
  } catch (e) {
    return null
  }
}
```

**坑二：空 registry 被当成 URL。** 宿主 `updateBundle(name, version, options)` 里：

```js
const plan = registryPlan(this.registryFor(name, options?.registry), await this.registries())
```

`normalizeRegistry(url)` 对任何**字符串**都做 `new URL(url)`，失败就抛 `a registry must be an http(s) URL: ${url}`，外层包成 `gateway/internal`。查询结果里 `value.registry` 在默认 registry 下是空串，客户端却无条件传了 `registry: ''`，于是每次点「更新」都在 check 阶段失败、什么都没装。修复：只有非空才放进 options，否则整个字段不传。

**坑三：安装期间浮层消失。** 有 HMR 时宿主会把已安装版本先卸载再装新版（见 `updateBundle` 注释），插件的 React 树连同 `.fz3-upd` 浮层一起被拆掉；`updateBundle` 的 Promise 在旧模块里继续 resolve，但已经没有 UI 显示结果——用户点完「更新」只看到浮层消失，不知道成没成。修复：安装前写 `localStorage['fairy.zzz.update.resume']`：

| 时机 | 写入内容 |
| --- | --- |
| 调 `updateBundle` 之前 | `{ phase: 'running', from, to, requestId, at }` |
| 拿到 `applied` / `restart-required` | `{ phase: 'done', application, from, to, at }` |
| 任何失败 / 取消 | `{ phase: 'error', message, cancelled?, at }` |

`FairySkin` 挂载后读这个键：`phase` 是 `done` / `error` 就直接补一条结果浮层；还是 `running` 就 0.8 / 2 / 4 / 8 / 15 秒各再看一次（等旧模块在卸载后写完最终结果）。超过 30 分钟的记录当作过期丢弃，避免下次启动凭空弹「刚更新完」；浮层关闭时顺手清掉这个键。

验证记录（隔离 DSH_HOME + 独立 profile + 无头 Chrome CDP，2026-11-08）：2.0.0 → 2.0.1 真实安装成功，磁盘 `node_modules/@sky_wing_dn/dsh-fairy-zzz/package.json` 版本从 2.0.0 变 2.0.1；安装瞬间页面里的 `.fz3-upd` 消失，新版本挂载后由 resume 记录补出「安装完成」。

---

### 22.8 更新浮层的「本次更新」（v2.2.3）

- **为什么不复用宿主数据**：`dsh-plugin-manager` 的 `versions.ts` 里 `VERSION_LIST_FIELDS=['versions','time','dist-tags']`，`versionFacts` 只回 `{ manifest: { name, version, engines, peerDependencies }, bundle, deprecated }`，`updateNotes` 被丢掉；所以 `listVersions` 里拿不到更新说明（0.4.0-rc.1 的 `dsh-plugin-manager/src/types.ts` 中 `PluginVersion` 仍无 `notes` 字段，此结论不变）。
- **取法**：`fetchUpdateNotes(info)` 打开浮层时请求 `(info.registry || 'https://registry.npmjs.org/') + PKG.replace('/','%2F') + '/' + latest`，6s `AbortController` 超时；registry 返回 `Access-Control-Allow-Origin: *`，页面可直接读。字段兼容 `manifest.updateNotes` 与 `manifest.dsh.updateNotes`。
- **顺序**：debug 假数据 → localStorage 缓存（按版本，最多 12 版）→ 网络清单 → `UPDATE_NOTES_FALLBACK`。网络失败静默回退，面板照常显示版本、说明与按钮，不让更新流程等说明。
- **展示**：`normalizeUpdateNotes` 统一成最多 4 条、单条 160 字；`PluginUpdatePanel` 在 `.fz3-upd-desc` 与进度条之间渲染标题「本次更新」+ 无序列表（`.fz3-upd-notes`，样式在 base CSS 段）。
- **发布约定**：`package.json` 顶层 `updateNotes` 数组随 npm manifest 发布；下一版发版时把摘要写进该字段，客户端即可读到，无需改代码。

### 22.9 侧栏收起时收起自绘浮层（v2.2.4）

- **为什么要探测侧栏而不是只看视口宽度**：宿主在窄窗会自动把 `[class*="_sidebarCol"]` 收成窄轨，但用户也可以随时手动展开 / 折叠（`[data-sidebar-toggle="true"]`），只用 `@media (max-width:…)` 会在「窄窗但侧栏展开」时误伤。
- **数据流**：`FairySkin` 的侧栏探测 effect 写 `layer.dataset.sidebar`（`collapsed` / `expanded`），基础 CSS 按 `[data-sidebar="collapsed"]` 收起。这样字标、可更新胶囊、电费坞三块共享同一个开关，后续再加侧栏挂件也只需挂进同一组选择器。
- **阈值**：`w<200` 视为收起（实测展开态 280px、收起态 56px，中间留足余量）；`getBoundingClientRect().width` 为 0（尚未布局 / 隐藏）时才退到 `window.innerWidth<900`，避免首帧闪一下。
- **不要隐藏眼徽**：眼徽本来就有窄窗缩小逻辑（`--fz3-dock-size` 84px @ ≤820px），它是常驻状态指示而不是侧栏装饰，保持显示。

### 22.10 开场动画的每日一次与 SKIP（v2.2.5）

- **为什么用本机日期而不是 24 小时窗口**：`fz3DayStamp()` 用 `date.getFullYear()/getMonth()/getDate()` 拼 YYYY-MM-DD，按用户本机时区跨零点；用户凌晨打开、当天中午再打开不会重播，第二天零点后首次打开重新播放。
- **状态机**：`bootPlayed`（window 标记）优先，挡住同一页面生命周期内的重挂载；否则 `enabled && date !== today` 进 `boot`，其余一律 `greet`。关闭开关只改变 `enabled`，不写日期；从关到开清日期，所以「关 → 开」等价于把今天重置为未播。
- **进入 boot 即记日期**：`useEffect` 在 `phase === 'boot'` 时写入当天日期，用户在视频中途关窗口 / 刷新，同一天不会再播第二遍；这也意味着视频开始后就算「今天已播」。
- **SKIP 与相位**：SKIP 按钮与视频结束共用 `finish()`，先置 `doneRef` 防重入，再 `setOut(true)` 触发 640ms 淡出，最后 `onDone()` 切 `greet`；按钮 `z-index:4` 高于开场覆盖层的扫描线伪元素，避免点击被盖住。欢迎页的自动进主界面逻辑不变，所以跳过视频不会停在欢迎页。
- **验证限制**：隔离 profile 未登录时账号菜单不展开，设置页无法进入，因此开关 UI 的「关 → 开」真实点击未覆盖；三种加载路径（当天首次、当天已播、关闭）已在无头 Chrome 实测，代码 / 语法 / 构建校验通过。

### 22.11 设置页重播开场动画（v2.2.6）

- **为什么用事件**：皮肤相位状态属于 `FairySkin`（`shell.overlay`），设置面板是另一个插槽组件；用 `window` 上的 `fz3:replay-boot` 事件解耦（与 `fz3:hero-mount` 同一套页面内事件约定），设置页不需要拿到皮肤实例。
- **为什么先收起设置**：宿主设置是 `createPortal(..., document.body)` 的模态框（`role="dialog"`，`.AnXs9G_overlay{z-index:1000}`），皮肤层在 frame 的 `.overlayLayer{z-index:20}` 里；直接在设置里切 boot 相，动画只会出现在弹窗的半透明遮罩（`#00000080` + backdrop blur）后面。宿主通过 `settings.section` 的渲染 props 传入 `close`，按钮先调用它再发事件；旧宿主没有 `close` 时退回直接播放。
- **重播链路**：监听器清 `BOOT_DATE_KEY` → `markBootPlayed(false)` → `setPhase('boot')`；`BootStage` 播完 → `toGreet()`；欢迎页自动 dock。进入 boot 相的既有 effect 会写回当天日期，因此不会循环，当天后续刷新也不会再自动播第二遍。
- **边界**：手动重播不受开场动画开关限制（开关只决定「打开 DSH 时是否自动播」）。

### 22.12 电费坞流内布局与 Win+吸附适配（v2.2.7）

#### 22.12.1 电费坞从 fixed 叠层改为侧栏页脚流内 seat

- **问题**：DSH 0.3.0 把侧栏改为 `scrollRegion` 容器（`container-type:size`）+ `scrollArea` 外层滚动 + 工作区浏览器 `max-height:100cqh` 的结构；旧版给 `_regionArea` 加 `padding-bottom: --fz3-bill-reserve` 只是把滚动内容加长，列表滚动区仍可铺到页脚上，固定定位的电费坞会盖住底部工作区行。DSH 通知（`.AnXs9G_notice`）在 `_noticeRow` 里绝对定位、`bottom:0` 向上浮，和电费坞占同一块位置；overlay 层内电费坞层级高于通知，通知会被完全挡住。
- **做法**：插件层从宿主共享模块表取 `react-dom` 的 `createPortal`；`BillDock` 挂载后找到 `_footArea` → `_settingsArea` → `_triggerRow`，创建 `.fz3-bill-seat` 插到 `_triggerRow` 前（即 noticeRow 之后），把电费坞 portal 进去。电费坞成为流内块，`_footArea` 自然变高、`scrollRegion` 自动缩短；`notice` 向上浮在电费坞上方。`.fz3-bill` 的 fixed / width / z-index 被 `.fz3-bill-seat .fz3-bill` 覆盖为 static / auto；卡片宽度由 seat 左右各 4px 内边距保持 255px 观感。
- **fallback**：`createPortal` 不存在或找不到 `_triggerRow`（DSH 0.2.x）时保持原 fixed 兜底（`--fz3-bill-bottom` / `--fz3-bill-reserve`）。
- **收起 / 重挂**：折叠 / 抽屉关闭时 `[data-sidebar-collapsed="true"] .fz3-bill-seat{display:none}`；宿主重挂页脚时由 `MutationObserver` 重新插回，找不到落点则清空 seat 退回 fixed。
- **验证**：见 §19 2.2.7。

#### 22.12.2 眼徽 SVG 渐变 / clipPath id 隔离（修 Win+吸附蓝底丢失）

- **根因**：`FAIRY_EYE_SVG` 在宿主侧栏字标、hero 字标、插件 `.fz3-sb-brand`、设置页小眼、主眼与 5 份花屏克隆里各注入一份，内有相同 id（`outer-gradient`、`outer-halo-gradient`、`sclera-halo-gradient`、`highlight-halo-gradient`、`fz3-lid-edge-clip`）。SVG `url(#id)` 按文档顺序解析到最靠前元素。Windows 标题栏模式侧栏折叠宽度为 0（`AppFrame` `collapsedWidth=0`），宿主不再渲染宽字标，插件 `.fz3-sb-brand` 也被 `display:none` 隐藏；若这些靠前副本在主眼前且落在 `display:none` 子树里，Chrome 不会解析其中的渐变（实测：`display:none` 祖先内定义的渐变失效，`visibility:hidden` / 0 尺寸仍可用），主眼 `#outer-disc` 的 `fill="url(#outer-gradient)"` 丢失 → 蓝色底盘消失，纯色巩膜 / 虹膜 / 白色 `#contrast-edge` 仍在。
- **做法**：新增 `eyeSvg(scope)`（`eyeSvgCache` 记忆化），只给「本 SVG 内自引用」的 5 个 id 加 `-<scope>` 后缀；注入位置分别为 `core`、`glitch-0..4`、`settings`、`brandmark`、`hero`、`sbbrand`。元素 id（`#corners`、`#sclera`、`#iris-*`、`#highlight` 等）与运行时 / CSS 依赖的 `#fz3-lid-clip`、`#fz3-lid-edge` 保持原样；`fz3EyeRuntime.cache()` 逻辑不变。
- **验证**：静态对照（隐藏首副本 + 可见副本，旧 id 蓝底消失、加后缀后正常）；隔离 DSH 中折叠 / 隐藏靠前副本后主眼蓝底保留，人为把主眼与隐藏副本改回重复 `outer-gradient` 可复现原故障；`#corners` 旋转等运行时正常、无异常。

#### 22.12.3 双击右键复位在侧栏 0 宽时立即生效

- **根因**：Windows 标题栏模式侧栏折叠为 0 宽时，`measureRegion()` 的 `left` 为 0；`guessLeft()` 在吸附后主区贴窗口左缘时也测不到（要求 `left>=260`）。`measureOnce()` 里的 `if (!region.left) return false` 把这种情况当成「侧栏尚未渲染」；双击右键只清了 `POS_KEY` / `customPos`，默认坐标未写入，直到还原窗口触发 resize 才重新测量。
- **做法**：`measureOnce()` 中保留 `guessLeft()`；若仍为 0，仅当 `_sidebarCol` 不存在（启动早期）才 `return false`；侧栏存在但不占可视区（0 宽 / 移出屏幕）时允许继续，默认落位取窗口左缘（`leftEdge=0` → `half+10`）。还原窗口时侧栏变宽 → RO / resize 触发重算 → 默认位回到侧栏右侧。
- **验证**：见 §19 2.2.7。

---

## 23. 语音引擎进程回收（v2.2.0，2026-11-14）

问题：引擎是插件 `spawn` 出来的 python 进程，它自己还会拉起 text sidecar 与 `gsv_server`。以前只有设置页「停止引擎」会 `taskkill /T`；如果直接关掉 DSH、让宿主崩溃，或者在任务管理器里强杀宿主，Node 的退出钩子不保证执行，python 就会一直占用 CPU / 内存，只能手动结束。

三层回收：

1. **主动停止 / 卸载**：`stopEngine()` 先 `stopWatchdog()`，再 `killTreeSync(engineChild.pid)`；`apply` 里 `ctx.effect(() => () => { void stopEngine() })` 覆盖插件卸载与宿主热重载。
2. **正常退出**：`installExitGuard()` 只装一次 `process.once('exit')`，在进程真正退出前同步执行 `killTreeSync(engineChild.pid)`，不等待异步清理。
3. **强杀 / 崩溃**：拉起引擎后 `startEngineWatchdog(child)` 再 `spawn` 一个 detached 的 Node watchdog（`process.execPath -e <code>`，stdio 第 4 路为 `ipc`；Electron 宿主额外加 `ELECTRON_RUN_AS_NODE=1`）。watchdog 监听 IPC `disconnect`（宿主进程一死通道就断）以及 SIGTERM / SIGINT，触发后 `taskkill /pid <engine> /t /f`；同时每 2s `process.kill(pid, 0)` 检查引擎是否已自行退出，避免 watchdog 自己常驻。

为什么杀整棵树：`fairy_server.py` 的 `--parent-pid` 机制只负责它自己拉起的 sidecar / `gsv_server`，不监测 DSH 宿主；只杀 python 主进程会留下两个子进程。Windows 必须 `taskkill /T /F`；POSIX 用 `spawn(..., {detached:true})` 后 `process.kill(-pid, 'SIGTERM')` 带走整个进程组。

验证（隔离 DSH_HOME + 假 `fairy_server.py`，记录 server / child / python 三代 pid）：设置页 `POST /fairy-zzz/engine?action=stop` 后 server 6120、child 13944、watchdog 21376 在 3s 内全部消失；再次启动后对宿主 pid 6532 执行 `Stop-Process -Force`，server 19244、child 18592、watchdog 19052 在 4s 内全部消失，端口只剩 `TimeWait`。`/health` 同时返回 `engineManaged` 与 `engineWatchdog` 供排查。
