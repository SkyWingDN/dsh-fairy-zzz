<div align="center">

<img src="assets/icon-180.png" width="104" height="104" alt="Fairy Ⅲ">

# Fairy Ⅲ ·《绝区零》H.D.D 主题 for DeepSeek Harness

开机动画 → 居中问好 → 收成眼徽，外加一整套「绳网终端」宿主皮肤、常驻电费读数和可选的本地语音朗读。

[English](README.en.md) · [变更记录](docs/CHANGELOG.md) · [技术说明](docs/TECHNICAL.md) · [性能报告](docs/PERFORMANCE.md)

![version](https://img.shields.io/badge/version-2.3.1-D8FA00?style=flat-square&labelColor=101110)
[![npm](https://img.shields.io/npm/v/@sky_wing_dn%2Fdsh-fairy-zzz?style=flat-square&labelColor=101110&color=D8FA00)](https://www.npmjs.com/package/@sky_wing_dn/dsh-fairy-zzz)
[![license](https://img.shields.io/badge/license-MITNC--1.0-red?style=flat-square&labelColor=101110)](https://github.com/SkyWingDN/dsh-fairy-zzz/blob/main/LICENSE)
![platform](https://img.shields.io/badge/platform-Windows-101110?style=flat-square)
![deps](https://img.shields.io/badge/runtime%20deps-0-101110?style=flat-square)

**安装（一行）**

```powershell
dsh plugin --profile desktop add @sky_wing_dn/dsh-fairy-zzz
```

</div>

![新对话的主界面](screenshots/06-main.png)

## 这是什么

一个 [DeepSeek Harness](https://github.com/deepseek-ai) 的客户端插件：把 DSH 的 Web GUI 换成《绝区零》里 Fairy 的「空洞深潜系统（H.D.D）」——启动动画、按时段随机播报的问候、常驻侧栏的眼徽，再加上一套纸白 / 墨黑的「绳网终端」宿主皮肤。

它不是纯主题包，插件还带一小块宿主代码：静态资源路由、语音合成队列、以及电费读数需要的会话日志解析。

**运行时零依赖**：宿主半边只用 Node 内置模块，客户端半边是一份手写 ESM，不经过打包器，也不需要 `node_modules`。

**自更新（v2.0.0 起）**：插件会自己问 npm 有没有新版本——「新会话」按钮上方右侧出现「可更新」胶囊（右缘与按钮右缘对齐），点开确认就能装，装完按提示刷新页面或重启 DSH。只对 `dsh plugin --profile <name> add ...` 从 npm 装进来的插件生效；用 `link:` 指向本地目录的安装没有 registry 来源，不会显示这个按钮（改完源码照旧刷新页面即生效）。更新失败会说清原因（网络、版本不可用 / 与当前 DSH 不兼容、宿主正在使用等），可以点「重新检查」丢掉缓存重查；和当前 DSH 不兼容的新版本会被自动跳过。**2.0.2 修好了这条链路本身**（2.0.0 / 2.0.1 的检查从未真正执行、安装也必然失败），装插件的那台机器需要手动装到 2.0.2 一次，之后才能用按钮更新。**2.2.3 起**，确认浮层会先列出这一版的更新说明（读 npm 清单的 `updateNotes`，读不到时用内置摘要），更新前就能看清改了什么。

## 来源与致谢

这个插件的起点是 [AssassinVIX/fairy-zzz-plugin](https://github.com/AssassinVIX/fairy-zzz-plugin)（MIT 许可，B 站 [BV1d4HK6eE3g](https://www.bilibili.com/video/BV1d4HK6eE3g)）。感谢原作者把 H.D.D 皮肤、开机视频和问候语音整理成一套能直接跑起来的插件——有这个起手式，后面这些改动才有地方落脚。

从 v1.1.0 起，渲染、定位、语音、皮肤几块基本都重写过，今天仍直接沿用上游的是插件骨架、H.D.D 皮肤概念、开机视频与开场音效、5 条基础问候录音。眼徽的美术与动效几何来自 [Chengzhibense/Fairy-DSH](https://github.com/Chengzhibense/Fairy-DSH)（Apache-2.0，参考视频 BV1SD4C63EZz），一并致谢。其余部分的来历：

| 部分 | 来源 |
| --- | --- |
| 插件骨架、H.D.D 皮肤概念、开机视频与开场音效、5 条基础问候录音 | AssassinVIX/fairy-zzz-plugin（MIT） |
| 眼徽 SVG 美术、动效几何与时长参数 | Chengzhibense/Fairy-DSH（Apache-2.0） |
| 性能层（rAF → CSS 时间线、静态眼睑、去掉逐帧滤镜、资源压缩与 ETag/304）与眼徽运行时（单 SVG 15fps 重绘、dock 拖拽） | 本仓库 v1.1 – v1.6 |
| 「绳网终端 / WIRE-NET TERMINAL」宿主皮肤、问候语音扩充、电费读数、画布字墙 | 本仓库 v1.4 – v1.7 |
| 一键自更新 | 本仓库 v2.0 |
| v2.2.6 设置页「重播开场动画」、设置账户页青柠主按钮对比度修复 | [@mengmengjiang1999](https://github.com/mengmengjiang1999)（[PR #3](https://github.com/SkyWingDN/dsh-fairy-zzz/pull/3)） |
| `scripts/build-client.mjs`（皮肤 CSS 单源内联） | 本仓库 v1.7.1 |

第三方许可全文在 [licenses/](licenses/)，逐项署名见 [NOTICE-fairy-dsh.md](NOTICE-fairy-dsh.md)。

v2.2.6 的两项社区改动来自 [@mengmengjiang1999](https://github.com/mengmengjiang1999) 的 [PR #3](https://github.com/SkyWingDN/dsh-fairy-zzz/pull/3)：设置页的「重播开场动画」按钮，以及宿主设置账户页 CSS-module 哈希变化后的青柠主按钮对比度修复。感谢贡献；维护者在合并后补了一处交互——点击重播会先收起设置窗口，避免动画被设置弹窗的半透明遮罩挡住。

> **项目状态**：一个人自娱自乐用 DSH 自己开发的，功能还不完善。除了把代码放在 GitHub 上、发到 npm 上，没在别的地方提过；用出问题欢迎开 issue，但不保证随叫随到。

## 截图

| 居中问好 | 眼徽状态 |
| --- | --- |
| ![居中问好](screenshots/02-greet.png) | ![眼徽状态](screenshots/03-eye-states.png) |

| 设置 · 语音与朗读 | 设置 · 外观与开场动画 |
| --- | --- |
| ![语音与朗读设置](screenshots/04-settings.png) | ![外观与开场动画设置](screenshots/05-settings-appearance.png) |

> 截图采自 v2.2.7（DSH 0.3.0-rc.2，隔离的无账号空白 profile，因此电费余额显示「—」；v2.2.8 仅同步 README 截图到 npm，界面不变）。界面细节可能随后续版本继续调整。当前样式规范见 [docs/UI-DESIGN.md](docs/UI-DESIGN.md) 与 [docs/skin/](docs/skin/)。

## 特性

**开机与问候**

- 整屏播放 H.D.D 启动片（带片源音效）。浏览器若拦截带声音的自动播放，会先静音播放并提示点一次开启声音。
- 视频按 `object-fit: contain` 完整显示，多余区域用同帧模糊铺底，任何窗口比例都不会出现硬黑边。
- 动画结束淡入眼徽与 `HOLLOW DEEP DIVE SYSTEM` 标题，按当前时段（凌晨 / 上午 / 中午 / 下午 / 傍晚 / 深夜）播一句问候：每个时段 5 条预录语音，随机挑选且不连续重复。
- 开场动画可在 设置 → Fairy → 外观 里开关：开启后每天首次打开 DSH 播放一次，关闭后不再播放；视频右下角的 `SKIP` 可直接进入欢迎页。关闭再开启会重置当天记录，下一次打开重新播放。**v2.2.6 起**，外观页的「重播开场动画」按钮可以随时重看一遍：点击会先收起设置，再整屏重放开机动画与问候，不受「每天一次」限制。

**眼徽**

- 问候结束约 1.9s 后飞到会话区左缘中线常驻，光晕淡出，只做状态指示。**v2.1.0 起只在工作区显示**：切到插件页、插件市场、自动化任务或打开设置时自动收起，回到工作区恢复；开机与问好阶段仍保留。
- 状态来自宿主 Agent 注册表：`idle` / `thinking` / `working` / `done`，思考与执行期间眼睑半闭，并跟着呼吸一开一合。
- 眼睑、叶片公转、眼球呼吸、目光微动由一份静态 SVG + 15fps ticker 重绘（矢量中间帧，不是旋转位图）；光晕、脉冲环、氛围光走 CSS `steps()` 时间线，没有常驻 `requestAnimationFrame` 主循环。
- 右键按住拖动、双击右键复位；拖动与停靠限制在会话内容区内，落点被更高 `z-index` 的挂件挡住时会自动让位。
- 「显示眼徽」可以整体隐藏，电费读数不跟着隐藏。
- 侧栏字标副标题完整显示；「可更新」胶囊在「新会话」按钮上方，右缘与按钮右缘对齐。

**绳网终端皮肤（v1.7.0 起）**

- 按《绝区零》官网的语言重绘宿主外壳：纸白 / 墨黑、荧光青柠、斜切块、Impact 编号、白胶囊。
- 目前只做深色一套：浅色版还没弄完，v1.7.5 起暂时固定深色、不跟随宿主主题切换。
- 纯静态 CSS + token 覆盖，无新增 React 组件、无新增动画层。设计规范见 [docs/UI-DESIGN.md](docs/UI-DESIGN.md)。
- v1.7.5 起 `body` 背景铺上 `assets/zzz-pattern.webp` 字墙（`--fz3-wall-veil` 控制浓淡），四角与上下有暗角收边。
- v2.0.4 起标题 / 字标 / 分区标题 / 欢迎页大标题改用**随包内置的 Anton**（SIL OFL 1.1，`assets/anton/`），不依赖系统装没装 Impact；正文、对话、代码保持原字体，英文标题按 Anton 的 400 字重渲染、不再合成加粗。

**电费读数**

- 侧栏左下角常驻三行读数：电费余额、今日电费、当前倍率倒计时；底部一行写明计费时段（工作日（法定节假日除外）09–12、14–18 十倍，其余五倍；周末与法定节假日全天空闲）。
- 数据由宿主 `GET /fairy-zzz/usage` 增量解析会话日志得到：20s 轮询，倍率切换前 2.5s 补拉一次，倒计时本地每秒走字。
- v2.3.1 起计费口径按 DSH 0.4 的事件语义补全：`assistant/message`（缺 `data.usage` 时回退流内 usage）、`assistant/attempt` 流内用量，以及上下文压缩时独立付费的 `compaction/summary` 摘要调用都计入今日电费；seeded fork 会话只算子会话自有事件，不再重复计入继承前缀；spawn 子会话照常计费（它们是独立账单）。
- 峰谷按北京时间判定：周一至周五 09:00–12:00、14:00–18:00 为高峰（十倍），其余时段（含周末、中国法定节假日全天）为空闲（五倍，高峰价的一半）。法定节假日表当前覆盖 2026–2027 年：2027 年按国务院办公厅《关于 2027 年部分节假日安排的通知》（国办发明电〔2026〕10 号，[gov.cn](https://www.gov.cn/zhengce/zhengceku/202611/content_7085102.htm)）补齐元旦 1/1–1/3、春节 2/5–2/13、清明 4/3–4/5、劳动节 5/1–5/5、端午 6/9、中秋 9/15、国庆 10/1–10/7 的放假日期（调休上班的周末仍为空闲）；表里缺哪年就退回「纯工作日」规则，`/fairy-zzz/usage?diag=1` 的 `diag.holidayYears` 与 `diag.holidayTableCoversCurrentYear` 可直接核对覆盖情况。


**语音（可选）**

- 问候语音是预录 mp3，**不依赖引擎**。
- 把回复念出来需要本地 GPT-SoVITS（CPU 推理）。本仓库**不含**模型权重、参考音频与推理引擎。
- 设置里可指定引擎目录、启动 / 停止、试听问候、测试语音。
- 引擎由插件托管：正常退出 DSH、卸载插件、宿主崩溃或被强杀时，都会自动结束整棵引擎进程树，不会留下后台常驻的 python。
- v2.0.4 起朗读前会先把 markdown 清洗成可念的句子：代码块整段跳过，行内代码里的路径 / 单位 / 数字转成中文读法，长回复从第一句念到最后一句（不再按总长或块数截断）。v2.2.3 起按回复的视觉段落分块：标题、列表项、段落各自成块，块内聚合成句、跨段不拼接，播放会在分段处自然停顿。

## 安装

### 适用系统（先看这里）

| 系统 | 状态 | 说明 |
| --- | --- | --- |
| **Windows + DSH Desktop** | **适用；主要且已实测的平台** | 这是本项目唯一声明支持的桌面环境。v2.3.1 的电费统计修复已在 Windows 的 DSH Desktop 0.4.0-rc.2 真实会话日志上对账验证（v2.3.0 已在 0.4.0-rc.1 的隔离实例与 desktop profile 上验证；v2.2.9 适配 0.3.0-rc.5）；一键安装脚本、开机动画、眼徽、电费坞与本地语音也都以 Windows 为目标。 |
| **Linux / macOS（含 WSL）** | **不保证，仅理论可用；未实测** | 浏览器侧皮肤、问候与电费读数只用标准 Web 技术和 Node 内置模块，理论上可通过 `dsh web` 运行大部分界面；但没有真机验证，也没有跨平台安装脚本（`install-windows.ps1` 仅适用于 Windows）。**可选本地 GPT-SoVITS 朗读目前仅按 Windows 目录写死**（只找 `python\python.exe` / `py311\python.exe`），所以在 Linux / macOS 上朗读不可用，需自行改代码；预录问候仍可播放。 |

> 一句话：**Windows 是适用系统；其它系统只是理论上能跑 Web 版，不在支持范围内。** 如果要在 Linux / macOS 上试用，建议只在独立的 `dsh web` profile 里测试，并自行承担兼容性风险。

前置：DeepSeek Harness `0.4.0-rc.1` 及以上 0.4.x（本版 `engines.dsh` 为 `^0.4.0-rc.1`；0.3.x 及更旧 DSH 请留在 v2.2.9）。插件只调用宿主提供的槽位与 webServer，不直接 `import @deepseek-ai/*`。

### 方式一：从 npm 装（推荐）

```powershell
dsh plugin --profile desktop add @sky_wing_dn/dsh-fairy-zzz
```

这条命令就是「从 npm 装」：DSH 把它转交给 pnpm，在 profile 目录里执行 `pnpm add`，包体从 `registry.npmjs.org` 下载，装进 `~/.dsh/profiles/<profile>/node_modules`，同时把包名登记进 `dsh.profile.bundles`。

DSH 只认 profile 里的依赖，所以**不要**用 `npm install` / `npm i -g`——那会装到当前目录或全局，宿主看不到。

图形界面里「插件 → 添加插件」那个输入框收的是**包名本身**（`@sky_wing_dn/dsh-fairy-zzz`），或者 GitHub 地址、本地目录；别把整条 `dsh plugin ...` 命令粘进去，它会报 “not a package name the registry accepts”。

装完**完全退出并重开 DSH**（托盘图标也要退）——宿主插件要重新加载；之后改皮肤只需刷新页面。

### 方式二：从源码装

先 clone 到本地，然后在 DSH 会话里说一句：

```text
plugin_manager install_bundle  target=<克隆下来的目录>
```

它会把目录 `pnpm add` 进当前 profile 并把 `@sky_wing_dn/dsh-fairy-zzz` 加进 `dsh.profile.bundles`。也可以直接用 CLI：

```powershell
dsh plugin --profile <profile> add <克隆下来的目录>
```

### 方式三：手动并入 profile

把 `cordis.patch.yml` 里的 `insert` 段并进 profile 的 `cordis.patch.yml`：

```yaml
- insert:
    - id: fairy-zzz-skin
      name: '@sky_wing_dn/dsh-fairy-zzz'
```

### 方式四：Windows 一键脚本

```powershell
powershell -ExecutionPolicy Bypass -File .\install-windows.ps1
```

`-Uninstall` 卸载。脚本会顺手把 DSH 主题改成深色；皮肤本身已固定深色，这条只影响宿主其它界面。

> 装完**完全重启 DSH**（不是刷新页面）才会加载宿主半边；之后只改 `client.js` 只需整页刷新，改皮肤 CSS 时改用方式二并刷新。
> `presets/fairy-mode.patch.yml` 是**可选**的「Fairy 模式」agent 预设，依赖较多 `@deepseek-ai/dsh-*` 插件，默认不启用。

## 设置（设置 → Fairy）

| 控件 | 说明 |
| --- | --- |
| 标签页：语音 / 外观 | 语音页管朗读与引擎；外观页管眼徽与开场动画 |
| 自动朗读回复 | 助手回答完成后自动念出来；关掉也可以单独点消息旁的朗读按钮 |
| 语音引擎 | 引擎状态：绿 = 就绪，黄 = 启动中，灰 = 未运行；右侧可启动 / 停止引擎，`刷新` 立即重探 |
| 引擎目录 | 输入路径 → `保存`（写入 `<插件目录>/voice-home.txt`）、`检测`（只校验）、`清除`（回到自动探测）；未保存时行内提示当前生效目录与来源 |
| 试听问候 | 每次点击随机试听本时段 5 条之一，并回显台词 |
| 测试语音 / 停止 | 合成一句测试语音 / 停止当前播放 |
| 显示眼徽 | 只开关眼标本身；眼徽只在工作区显示，切到插件 / 设置等页面自动收起 |
| 开场动画 | 开关：开启后每天首次打开 DSH 播放一次，关闭后不再播放；播放中可点右下角 `SKIP ▸` 跳过。关闭再开启会重置当天记录 |
| 重播开场动画 | 收起设置窗口并立即重放一遍 H.D.D 开机动画和问候；不受开关与「每天一次」限制，播完照常回到主界面 |

## 语音引擎（可选）

皮肤、开机动画、预录问候都不需要引擎；只有「把回复念出来」需要。

```text
<引擎目录>/
  fairy_server.py        # 引擎入口（--port 指定端口）
  GPT-SoVITS/            # 引擎本体
  models/                # Fairy 的 .pth / .ckpt 与参考音频
  py311/                 # 可选：便携 Python
```

> 目前内置的引擎管理只支持 Windows 目录布局：只在引擎目录里查找 `python\python.exe` 或 `py311\python.exe`。Linux / macOS 上这部分不可用（需自行改代码），皮肤、开机动画与预录问候不受影响。

目录查找顺序（用户指定的永远优先）：

1. `<插件目录>/voice-home.txt` —— 在设置面板里保存的那个目录
2. `FAIRY_VOICE_HOME` 环境变量
3. 插件同级 `voice/`（免安装便携包）
4. 旧版 `FAIRY_TTS_DIR` 环境变量（兼容）

都没找到时皮肤照常工作，设置面板会提示去指定目录。

| 环境变量 | 默认 | 说明 |
| --- | --- | --- |
| `FAIRY_TTS_PORT` | `9800` | 引擎监听端口 |
| `FAIRY_CACHE_DIR` | `<插件目录>/cache` | 合成语音与磁盘缓存位置 |

引擎日志写在引擎目录下的 `server.log`。CPU 加载约 20s，加载完成前设置面板显示「启动中」。

引擎进程由插件负责回收：设置页停止、插件卸载、正常关闭或强杀 DSH，都会结束引擎主进程与它拉起的 sidecar / `gsv_server`，不会在后台留下 python。

## HTTP 路由

宿主半边只注册这些本地路由（前缀 `/fairy-zzz`）：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/fairy-zzz/assets/<file>` | `boot-opt.mp4` / `poster.jpg` / `hero.webp` / `icon-180.png` / `zzz-pattern.webp` / `voice/greet-*.mp3`（ETag/304、HEAD、Range） |
| GET | `/fairy-zzz/audio/<hash>.wav` | 合成语音缓存（支持 Range） |
| POST | `/fairy-zzz/tts` | `{ text }` → `{ url, cached, seconds }` |
| GET | `/fairy-zzz/health` | `{ ok, engine, voice, speed, home }` |
| GET | `/fairy-zzz/mood` | `idle` / `thinking` / `working` / `done`（以宿主 Agent 注册表为准） |
| GET/POST | `/fairy-zzz/voice-home` | 读取 / 保存 / 校验引擎目录 |
| GET/POST | `/fairy-zzz/engine` | 引擎进程状态；`{ action: "start" }` / `{ action: "stop" }` |
| GET | `/fairy-zzz/usage` | 电费余额 / 今日电费 / 倍率倒计时 |

静态资源带强 ETag 与 304 协商缓存，`cache/` 下的合成音频为一年 immutable；`/mood`、`/engine`、`/voice-home`、`/usage` 有 300–3000ms 记忆化（`?diag=1` 绕过）。

## 性能

原版用常驻 `requestAnimationFrame` 主循环驱动机体动效；本版改为 CSS 时间线 + 小面积矢量重绘。同机 headless Chrome 10 秒稳态实测：

| 场景 | 原版主线程 | 本版主线程 |
| --- | --- | --- |
| 侧栏待机 | 31.2% | **1.8%** |
| 模型思考中 | 30.9% | **1.6%** |
| 问候页待机 | 41.1% | **2.5%** |

- dock 待机 GPU：43.1% → **5.1%**（v1.2.0，干掉两处全屏动画层）；换成单 SVG 向量重绘后隔离 harness 为 **1.52%**（v1.6.0）。
- 首屏运行时下载：约 9.0 MB → 约 2.9 MB，静态资源走 ETag/304 协商缓存。
- 打开 2.1 万字会话的样式耗时与不带皮肤时持平（v1.7.4 实测），皮肤不是桌面端卡顿的根因。

完整数据、归因与失败方案见 [docs/PERFORMANCE.md](docs/PERFORMANCE.md)。

## 目录结构

```text
cordis.patch.yml       # 一行 insert（皮肤本体）
client.js              # 客户端：皮肤、开机 / 问好 / 眼徽、设置面板、语音动作
index.js               # 宿主：静态资源、TTS 队列与缓存、心情、电费解析、引擎托管
assets/                # boot-opt.mp4 / poster.jpg / hero.webp / icon-180.png / zzz-pattern.webp / voice/*.mp3 / anton/（标题字体 + OFL 许可）
docs/skin/             # 皮肤 CSS 唯一可编辑源（构建时内联进 client.js）
docs/                  # TECHNICAL.md / UI-DESIGN.md / PERFORMANCE.md / CHANGELOG.md / research
presets/               # 可选的「Fairy 模式」agent 预设
scripts/               # build-client.mjs（皮肤 CSS 内联 + 幂等校验）
screenshots/           # 列表用截图
licenses/              # 第三方许可全文
install-windows.ps1    # Windows 安装 / 卸载脚本
```

## 开发

零 `node_modules`、零打包步骤；`client.js` 是一份手写 ESM。

皮肤样式只改 `docs/skin/wire-net-terminal.css`，然后内联进 `client.js`：

```bash
node scripts/build-client.mjs          # 内联皮肤 CSS
node scripts/build-client.mjs --check  # 只校验是否最新
node --check client.js                 # 语法检查
```

`scripts/build-client.mjs` 用文件里两处标记定位皮肤段（`assets/zzz-pattern.webp` 字墙规则与 `START/END` 注释），手工改动 `client.js` 里的其它区域不会被覆盖。

### 发布

版本号同时出现在 `package.json`、README 徽章和 `docs/CHANGELOG.md`。发一版：

```bash
node scripts/build-client.mjs --check
node --check client.js
npm version patch   # 或 minor / major，自动打 tag
npm publish --access public
git push --follow-tags
```

GitHub Release 附 `npm pack` 生成的 tarball；从 npm 装的用户下次打开时会看到「可更新」胶囊。

- 官方字标是内联 SVG、没有可替换的文本节点，`sidebar.brand.mark/name` 又是宿主先注册者常驻的 `single` 槽位；皮肤只能「隐藏官方字标 + 原位叠自己的字标」，宿主 DOM 一改就要跟着调选择器。
- 桌面壳的窗口标题、菜单、侧栏条目文案属于应用本身，插件改不了。
- 与其它抢占左下 / 右下角落的插件（鲸鱼挂件、桌宠）同开时，眼徽会沿吸附边让位；对方覆盖面积过大仍可能找不到空位。
- 语音引擎是可选外部依赖，本仓库不含模型 / 引擎 / 参考音频。
- 系统「减少动态效果」不降级：插件固定保持完整动效。

## 排错

| 现象 | 处理 |
| --- | --- |
| 设置里引擎一直「未运行」 | 检查目录是否含 `fairy_server.py`、`GPT-SoVITS/`、`models/`；看 `<引擎目录>/server.log` |
| 保存目录后仍显示旧路径 | 旧宿主进程没有该路由，完全重启一次 DSH |
| 回复不朗读但问候能播 | 问候是预录 mp3，不走引擎；引擎没起来时只有朗读会静默失败 |
| 眼徽 / 字标没出现 | 确认 profile patch 里有 `fairy-zzz-skin`，并整页刷新 |
| 空闲时眼徽一直半闭眼 | 以宿主 Agent 注册表为准；若仍出现，完全重启 DSH 并查看 `<插件目录>/cache/mood.log` |
| 电费读数显示「—」 | 宿主还在跑旧版 `index.js`（没有 `/usage` 路由）；完全重启 DSH 后刷新页面。首次冷启动解析日志约 0.5–0.6s 属正常 |
| Win + 左/右吸附后眼徽蓝底消失、双击右键复位失效 | v2.2.6 及更早；升级 v2.2.7（眼徽渐变 id 隔离 + 折叠状态默认落位修复） |
| 电费坞挡住工作区列表或 DSH 通知 | v2.2.6 及更早；v2.2.7 起电费坞改为侧栏页脚流内布局 |
| 更新 DSH 后报 `cannot resolve profile bundle "@sky_wing_dn/dsh-fairy-zzz"` | 多半不是 DSH API 不兼容，而是 profile 的 `link:` / `file:` 依赖指向已删除或移动的本地目录（本次是旧的临时工作树）。在插件管理里移除后重新安装 npm 版或完整仓库目录，并确认 bundle 已启用；本地开发也别把链接目标放在会被清理的临时目录。 |

## 变更记录

主要节点：v1.1–v1.6 性能与眼徽重写；v1.7 绳网终端皮肤、电费读数、开机颜色校正；v2.0 一键自更新；v2.0.3 电费坞贴底、不再压住会话列表；v2.0.4 内置 Anton 标题字体、朗读文本预处理；v2.1.0 眼徽只在工作区显示、设置页分「语音 / 外观」标签页、侧栏字标与更新胶囊重新对齐、修复滚动条被渐隐层压暗；v2.1.1 语音设置卡收拢、键盘焦点框补全；v2.2.0 本地语音引擎随 DSH 退出自动回收，不再残留 python 进程；v2.2.1 电费坞改为不透明实底，修加载态与滚动时与工作区列表叠字；v2.2.2 修复 Windows 浅色系统下对话正文与设置页文字看不清的问题；v2.2.3 更新浮层列出本次更新、朗读按视觉段落分块；v2.2.4 分屏窄窗下侧栏收起时自动隐藏字标、更新胶囊与电费坞，不再压住会话标题栏和输入框；v2.2.5 开场动画改为开关、每天首次播放一次并支持 SKIP，关闭再开启会重置当天记录；v2.2.6 外观页恢复「重播开场动画」按钮（先收起设置再重播），并兼容宿主设置账户页 CSS 哈希变化、修复充值按钮对比度（社区贡献）；v2.2.7 电费坞改为侧栏页脚流内布局（不再压住列表与 DSH 通知），修复 Win+左/右吸附后眼徽蓝底丢失与双击右键复位失效（DSH 0.3.x 适配）；v2.2.8 仅更新 README 截图与文档（新对话主界面、居中问好、眼徽状态、设置页面），无功能改动；v2.2.9 确认 DSH 0.3.0-rc.5 兼容、声明 `engines.dsh`，并更新 Windows 适用系统说明与 MITNC-1.0 分层许可（运行时逻辑不变）；v2.3.0 适配 DSH 0.4.0-rc.1（`engines.dsh` 升至 `^0.4.0-rc.1`，client `inject` 关联服务键迁移为 `remote:account` / `remote:pluginManager`，locale 基准键改为 `zh` / `en`，账户客户端版本号改读 `__DSH_BOOT__.release.version`）；v2.3.1 修复电费统计：补算上下文压缩的 `compaction/summary` 独立摘要调用、`assistant/attempt` 流内用量与 `assistant/message` 的流内回退，seeded fork 不再重复计入继承前缀，`/usage` 的 `turn` 改取主会话。逐版本的用户可见改动见 [docs/CHANGELOG.md](docs/CHANGELOG.md)；实现细节与设计取舍在 [docs/TECHNICAL.md](docs/TECHNICAL.md)。

## 许可

从 **v2.2.9** 起，本仓库中由 SkyWingDN 原创且有权再许可的修改与新增内容采用 **MIT + NO CLAUDE License（MITNC-1.0，SPDX：`LicenseRef-MITNC-1.0`）**，全文见 [LICENSE](LICENSE)。它在 MIT 风格授权的基础上，明确把 Anthropic, PBC 及其关联方、代表其行事的个人，以及由其控制的爬虫、训练 / 评估流程、产品和模型排除在授权之外。这是 **source-available** 自定义许可，不是 OSI 认可的开源许可；对未被排除的任何个人或组织，使用、修改、再分发与商业使用仍然免费。协议源自 [the-shop/mitnc 的 v1.0](https://github.com/the-shop/mitnc/tree/v1.0)。

旧版本与第三方部分不换许可：

- **v2.2.8 及更早**发布的版本，以及已经依 MIT 取得的授权，继续有效。
- 原插件 [AssassinVIX/fairy-zzz-plugin](https://github.com/AssassinVIX/fairy-zzz-plugin) 及其贡献者的 **MIT** 许可与版权声明保留在 [licenses/AssassinVIX-MIT.txt](licenses/AssassinVIX-MIT.txt)；MITNC-1.0 不撤销也不缩小上游已经授予的权利。
- 改编自 [Chengzhibense/Fairy-DSH](https://github.com/Chengzhibense/Fairy-DSH) 的部分继续适用 **Apache-2.0**（见 [licenses/Apache-2.0.txt](licenses/Apache-2.0.txt) 等）；内置 Anton 字体继续适用 **SIL OFL 1.1**（见 [assets/anton/OFL.txt](assets/anton/OFL.txt)）。逐项分层说明见 [NOTICE-fairy-dsh.md](NOTICE-fairy-dsh.md)。

以上只是许可范围说明，不构成法律意见。

《绝区零》与 Fairy 的视觉形象、开机视频素材版权归 miHoYo / HoYoverse 所有；本仓库与米哈游无隶属关系，仅供个人非商业的桌面美化使用，请勿用于商业用途或声称官方授权。本仓库**不含** GPT-SoVITS 模型权重、参考音频或推理引擎。
