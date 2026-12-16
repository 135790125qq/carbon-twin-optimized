# CarbonTwin——碳排放与低碳生活交互平台

> **See the Unseen——看见看不见的碳。**
>
> 参赛作品唯一入口：<https://carbontwin-optimized.pages.dev/>
> 参赛方向：传智杯 AI Web

---

## 01 项目基本信息

| 项目 | 内容 |
|---|---|
| 项目名称 | CarbonTwin——碳排放与低碳生活交互平台 |
| 项目理念 | See the Unseen——看见看不见的碳 |
| 正式网址 | https://carbontwin-optimized.pages.dev/ |
| 参赛方向 | 传智杯 AI Web |
| 团队名称 | 吮月风雅（团队编号 40203，C组） |
| 所属院校 | 广州华立科技职业学院（云浮校区） |
| 指导老师 | 吴贤老师 |
| 代码仓库 | https://github.com/135790125qq/carbon-twin-optimized （GitHub Public） |
| 技术形态 | Next.js 14 App Router + React Three Fiber 三维 + Cloudflare Pages 静态部署 + Pages Functions AI 服务 |
| 运行方式 | 纯浏览器访问，无需注册登录；学习记录只保存在当前浏览器本地 |
| 当前状态 | 三维场景、学术档案、行为沙盘、站内搜索、知识问答及语音朗读均可体验。云端试衣已接通，黑色 T 恤已实测 |

[打开行为沙盘](https://carbontwin-optimized.pages.dev/simulator/) · [下载运行资源](https://github.com/135790125qq/carbon-twin-optimized/releases/tag/v0.2.0) · [阅读技术文档](https://github.com/135790125qq/carbon-twin-optimized/blob/main/docs/optimized/CarbonTwin技术文档.pdf)

---

## 02 项目背景

如果家里每月少用 10 度电，一年能少排多少二氧化碳？

要回答这个问题，先得知道电从哪里来、用哪一年的排放因子。行为沙盘采用 2023 年全国电力平均因子，每度电按 0.5306 千克二氧化碳计算。按这个口径，一年少用 120 度电，对应的购电排放估算就少了 63.672 千克。

我们把用电量、计算过程和资料出处放在同一条学习路径里。读者可以换成自家的用电量，也可以点开原文，看看这个因子适用于哪些情形。

---

## 03 项目介绍

CarbonTwin 可以从一座城市开始看，也可以从一张电费单开始算。

- **探索**　从城市生长动画进入街区，查看交通、建筑和公共空间。
- **身份视角**　选择学生、企业主或城市管理者，比较三种身份各自关心的问题。
- **学术档案**　查阅排放因子、核算边界和服装生命周期的参考资料。
- **行为沙盘**　改动用电、汽油或饮食数据，比较两组情景，导出计算报告。

遇到不熟悉的术语，可以打开知识教练，查看回答所引用的文献，或收听语音朗读。

---

## 04 核心功能

### 4.1 探索：看见一座会生长的城市

- **粒子城市生长**：从数据粒子 → 树木 → 场地 → 建筑 → 城市被点亮，用一段可观看的空间叙事解释“城市从哪里来”。
- **六种城市探索场景**：文化之城、滨水活力、创新湾区、生态山谷、未来枢纽、共生之城。每个场景对应一个值得追问的城市问题（公共记忆、水岸生活、科研与公共空间、生态优先、低碳换乘、人与自然）。
- **城市建筑与空间互动**：可环绕观察、点击建筑与室内空间，理解交通、建筑、能源与日常选择之间的联系。
- **城市设计**：拖动视角，比较不同街区里住宅、公共空间和换乘点的位置。

> 城市与人物用于空间示意与教学表达。模型基础网格、场景资源与改编情况见《第三方资源及许可证说明》。

**12 月修订。** 从其他页面回到“探索”，当前页的选中背景改为与全站一致的半透明圆角，原有定制鼠标与悬停彩圈继续使用。鼠标停稳后外圈停止重绘，再次移动时跟随。

### 4.2 身份视角：从三种身份观察同一座城市

| 身份 | 角色 | 视角 | 核心问题 |
|---|---|---|---|
| 学生 | 星遥 · THE EXPLORER | 学习现场 / 日常选择 | 从一段通勤开始，把好奇变成可以追问的问题 |
| 企业主 | 产业领航者 · THE BUILDER | 决策现场 / 价值链 | 每一次采购和设计，如何影响长期责任与增长 |
| 城市管理者 | 智衡 · THE STEWARD | 治理现场 / 公共生活 | 在有限土地与资源之间，如何让更多人抵达 |

- 每位角色都有独立的三维模型、多视角展示与互动动作（挥手致意、轻转身、自然休息、观察、微笑等）。
- 不同身份对应不同的引导问题与学习路径；身份选择保存在当前浏览器，切换后整站叙事随之改变。
- 角色设计保留 Blender Foundation 的 Rain / Snow 基础拓扑署名（CC BY 4.0），服装、道具与动作由本项目原创制作或改编，具体见 `代码规范\第三方资源及许可证说明.md`。
- **手机体验**：三种身份继续使用三维人物，选择角色后可以切换观察角度和动作。

### 4.3 学术档案：查阅计算依据

- **Scope 1 / Scope 2 / Scope 3**：以同一座工厂为例，分别查看自有锅炉燃烧、外购电力和上游运输的排放归属。
- **排放边界与公式**：明确 `E = Σ(AD × EF)`（活动量 × 排放因子），先定义组织边界，再讨论排放。
- **服装生命周期**：从纤维、织物、染整、成衣、运输、使用到废弃，理解一件衣服的旅程。
- **纤维与织物科普**：棉、涤纶、羊毛等材料的结构与教学对比，明确其为示意模型而非显微观测或实测成分。
- **科学证据与引用**：条目带来源机构、链接、定位与局限说明，支持搜索、收藏、引用详情与关联学习。
- **查阅原文**：每条资料列出来源、原文位置和适用范围。中文释义由团队整理。
- **站内搜索**：原比赛版搜索入口只有说明文字。现在可以直接检索 [Scope](https://carbontwin-optimized.pages.dev/search/?q=Scope)，复制带查询词的链接，或清除条件回到全部结果。

### 4.4 行为沙盘：调整参数，比较两组情景

行为沙盘以十章叙事推进，每一章都从一个具体的日常场景出发：

**樱花之约 → 日常选择 → 四季生态舱 → 城市之光 → 咖啡时光 → 生态伙伴 → 两种生活 → 牧场来信 → 数据回响 → 城市余韵**

在“日常选择”里输入每月用电量、汽油消耗量和每周牛肉消费量，页面会按年折算，并列出各项占比。比较两组情景时可以导出 PDF，报告中附有计算单位和核算范围。

**第 05 至 08 章的修订（2026-12）**

| 章节 | 原有操作 | 本次修订 |
|---|---|---|
| [05 咖啡时光](https://carbontwin-optimized.pages.dev/simulator/#coffee-time) | 环绕观察三维咖啡馆，开关设备并查看日用电和购电排放 | 画布随外框调整。手机点一次“加载三维场景”即可进入，修复了按需加载后画面只占顶部和重复确认的问题 |
| [06 生态伙伴](https://carbontwin-optimized.pages.dev/simulator/#eco-companion) | 调整活动量，观察猫咪的平衡、疲惫、活力三种状态，还能轻触和开启声音 | 原三维猫咪换成三张同一角色的高清插画。进入疲惫状态时，中央主画面也随之换成疲惫的猫咪 |
| [07 两种生活](https://carbontwin-optimized.pages.dev/simulator/#two-lives) | 对比住宅与办公空间，调节面积、人数和用电强度 | 三个滑杆移到各自的建筑插画旁。建筑大小、人数刻度和灯光随输入变化，下方同步更新单位面积或人均排放 |
| [08 牧场来信](https://carbontwin-optimized.pages.dev/simulator/#pasture-letter) | 切换牧场、加工、冷链与消费，查看说明，调整用量和损耗 | 插画和说明左右排列，四个环节各配一幅插画。点“加工”，主图从牧场切换到杀菌罐与灌装线，旁边显示这一环节的资料来源 |

举一个“两种生活”里的例子。一套 100 平方米的住宅，每平方米每年用电 45 千瓦时，全年用电就是 4500 千瓦时。把使用人数从 4 人调到 8 人，全年用电量不变。此时切到“按使用人数”，可以看到人均排放减半。

### 4.5 其他页面

- **建筑与城市 `/city-studies`**：建筑立面、室内空间与能源关系的空间研究。
- **光之塔 `/citylight` 及研究页**：城市灯光装置与空间设计研究。
- **服装与 AI 试衣 `/workspace`**：服装三维展示、摄像头采集与 MediaPipe 姿态检测，云端生成条件见第 5.4 节。
- **豆包语音试听 `/tts-audition`**：音色与朗读体验页。
- **搜索 `/search`**：支持关键词查询、空结果提示和重置。

---

## 05 AI 核心技术

在 CarbonTwin 中，用户可以追问一条核算依据，听取解释，也可以在衣橱中检查拍摄构图。以下分别说明各项服务的运行位置、使用条件和验证情况。

### 5.1 DeepSeek 知识问答与引用

- **运行位置**：服务端 Cloudflare Pages Function `functions/api/chat.js`，浏览器只与本站 `/api/chat` 通信。
- **模型**：`deepseek-chat`（可通过 `DEEPSEEK_MODEL` 环境变量切换；实测 `deepseek-flash` 返回内容为空，故未采用）。
- **能力**：
  - 碳知识问答与 AI 知识教练，围绕站内核算规则、学术档案与当前页面内容回答；
  - 多轮上下文：能记住本次对话情景，并复算“用电 + 汽油 + 牛肉”的年度排放；
  - 先从已核验的学术资料里检索相关条目，按相关性和身份偏好选取最多三条，回答时附上资料编号；
  - 涉及当前活动量的计算，与沙盘使用同一套公式。计算过程见第 7.1 节。
- **12 月修订**：原接口要等整段回复生成后再显示。现在正文逐步显示，结束时检查引用编号与部分单位，通过后才可保存建议或自动朗读。引用编号可以帮助找到文献，具体结论仍需结合原文核对。
- **追问示例**：输入“Scope 2 购入电力的核算边界是什么？”，再从回答下方点开引用，查看购入电力的核算口径。找不到相关资料时，页面会提示证据不足。

### 5.2 豆包 Seed-TTS 2.0 语音朗读

- **运行位置**：服务端 Function `functions/api/tts.js`；浏览器播放返回的 WAV 音频。
- **模型与音色**：`seed-tts-2.0`，默认音色 `zh_female_vv_uranus_bigtts`（Vivi 2.0），备选小何 2.0。
- **播放控制**：回答通过校验后，可点击“朗读回复”，也可以事先勾选自动朗读。播放时支持暂停、停止、重播、静音和音量调节。
- **边界**：仅当用户主动勾选“回答后自动朗读”或点击“朗读回复”时才调用，避免无意义计费；文本上限 2500 字，每 IP 约 8 次/分钟、并发 ≤2、单实例每小时 30000 字符保护。
- **服务异常**：缺少配置、权限不足或额度受限时，页面分别给出提示。失败后可以继续输入和查询资料。

### 5.3 MediaPipe 人体姿态检测

- **运行位置**：浏览器本地运行 `@mediapipe/tasks-vision` 的 Pose Landmarker，模型文件本地加载。
- **实际流程**：摄像头 `getUserMedia` → 人体关键点检测 → 判断全身构图是否合格 → 10 秒采集窗口 → 用户勾选同意 → 才进入生成。
- **边界**：画面不离开浏览器；不自动重试、不批量采集；未做真人手机真实光线/构图验收（历史验收使用 Playwright 假摄像头）。

### 5.4 Aidge 虚拟试衣

- **平台**：阿里云 Aidge（虚拟试穿），服务端 Function `functions/api/tryon/generate.js`。
- **原版流程**：用户确认照片后经私有 OSS 临时传输，服务端签名后向 Aidge 提交照片和所选服装。原站在 11 月完成过生成测试。
- **最终修订版**：保留拍摄前的本地姿态检测。用户确认照片后，独立站通过私有 OSS 和 Aidge 生成试穿图。
- **确认与清理**：12 月修正了旧版的固定额度说明。实际额度以账户为准。服务启用后，请求结束时会尝试清理临时照片，清理失败时可能暂时保留。

### 5.5 浏览器语音识别（ASR）

- 使用浏览器 Web Speech API（`lib/hooks/useSpeechRecognition.ts`），不配置云端 ASR 凭证，不自动录音；真机麦克风权限与识别效果需本人最终确认。

### 5.6 开发工具与素材制作

- 团队在代码审查、文档整理和 Blender 脚本编写中使用了 AI 编程助手。
- 人物动作、三维模型和粒子效果在开发阶段制作。猫咪三张主图及乳品四景原稿由合聚 API 辅助生成，页面根据用户选择切换素材。
- 沙盘按第 07 章的公式计算，问答服务负责解释结果。

---

## 06 技术架构

### 6.1 架构总览

```mermaid
flowchart TB
    U["用户交互层<br/>页面导航 · AI 助手弹窗 · 语音控制 · 试衣采集"]
    W["Web 页面与三维渲染层<br/>Next.js 14 App Router · React 18 · R3F / Three.js r187<br/>Tailwind CSS · ECharts · GSAP / Framer Motion"]
    K["科学计算与知识数据层<br/>活动量 Schema · 排放因子 · 场景引擎<br/>学术档案 · 引用来源 · 本地学习记录"]
    A["AI 服务层（Cloudflare Pages Functions）<br/>/api/chat · /api/tts · /api/ai/status · /api/tryon/*"]
    P["第三方 AI 服务<br/>DeepSeek · 豆包 Seed-TTS · Aidge + 阿里云 OSS"]
    E["部署与运行环境<br/>Cloudflare Pages（静态导出 + Functions + 加密 Secrets）"]
    M["浏览器本地能力<br/>MediaPipe Pose · Web Speech API · WebGL / WebAudio"]

    U --> W
    W --> K
    W --> A
    W --> M
    A --> P
    E --> W
    E --> A
```

### 6.2 主要依赖版本

| 依赖 | 版本 |
|---|---|
| Next.js | 14.2.35（App Router） |
| React / React DOM | 18.3.1 |
| TypeScript | 5.x |
| three | 0.187.0 |
| @react-three/fiber | 8.18.0 |
| @react-three/drei | 9.122.0 |
| @react-three/rapier | 1.5.0 |
| @react-three/postprocessing | 2.19.1 |
| @mediapipe/tasks-vision | 1.2.3 |
| ai（Vercel AI SDK） | 7.x |
| zustand | 5.0.16 |
| tailwindcss | 3.4.17 |
| echarts | 6.1.0 |
| gsap / framer-motion | 3.15.0 / 14.9.0 |
| @playwright/test | 1.64.1（测试） |
| 部署平台 | Cloudflare Pages（静态导出 18 页 + Pages Functions） |

> 完整依赖与锁定版本见 `环境配置\package.json` 与 `package-lock.json`。

### 6.3 AI 接口在客户端还是服务端

- **多轮**：用户输入 → 浏览器 `/api/chat` → Cloudflare Pages Function → DeepSeek → SSE 流回浏览器。**密钥只在服务端**，前端 bundle 中不出现任何密钥。
- 语音：`/api/tts` 在 Function 内完成鉴权、限流、长度校验与合成，返回音频流。
- 试衣：`/api/tryon/generate` 在配置齐全后由服务端签名调用 Aidge。
- **全工程唯一 `NEXT_PUBLIC_` 变量**是 `NEXT_PUBLIC_CT_CHARACTER_PREVIEW_REVISION`（非敏感的角色资产版本号）。
- 客户端 bundle 与发布目录做过密钥格式扫描，`sk-`、AccessKey、私钥、密钥赋值均 0 命中。

### 6.4 设计与工程结构

- 页面在 `app/`（App Router），可复用 UI 在 `components/`，三维场景在 `components/3d/`；
- 业务逻辑与视觉渲染分离：排放计算在 `lib/emissions.ts`，空间能耗在 `lib/experience/spaces.ts`，场景组织在 `components/simulator/`；
- 状态管理统一使用 zustand store，持久化用 localforage；
- 服务端安全逻辑（限流、脱敏、校验）在 `lib/server/` 与 `functions/_lib/`。

---

## 07 科学计算依据

### 7.1 核算公式

```
年排放量 = Σ (活动量 AD × 排放因子 EF)
         = 月用电量 × 12 × 电力因子
         + 月汽油量 × 12 × 汽油因子
         + 周牛肉量 × 52 × 牛肉因子
```

- **活动量**：用户输入的电（kWh/月）、汽油（L/月）、牛肉（kg/周）。
- **时间单位**：按年换算。2050 年累计值按当前习惯保持不变计算。
- **排放因子版本**：`CT-2026-11-MEE2023-0.5306-EPA2.3-EWG2011-27`（因子带版本号，避免被误认为通用现行值）。

| 因子 | 数值 | 来源 | 边界 |
|---|---|---|---|
| 电力 | 0.5306 kg CO₂ / kWh | 生态环境部、国家统计局：2023 年全国电力平均 CO₂ 因子（公告 2025 年第 47 号） | 中国全国平均、2023 数据、地点法购电间接 CO₂；非实时电网、市场法或完整生命周期 |
| 汽油 | 2.3 kg CO₂ / L | 美国 EPA：汽油每美制加仑约 8,887 g CO₂，取整教学值 | 仅燃烧 CO₂；不含燃料上游与车辆制造 |
| 牛肉 | 27 kg CO₂e / kg | EWG Meat Eaters Guide（2011）生命周期教学情景 | 特定研究的生命周期 CO₂e；不能代表每种牛肉或产地 |

### 7.2 二氧化碳与二氧化碳当量的区别

- **CO₂**：只统计二氧化碳一种气体（如电力、汽油燃烧）。
- **CO₂e（二氧化碳当量）**：把甲烷、氧化亚氮等温室气体按 100 年全球增温潜势折算为 CO₂ 当量（如牛肉生命周期）。
- 页面分别标出 CO₂ 和 CO₂e，便于查阅各项估算的范围。

### 7.3 核算范围与教学边界

- **Scope 1（直接排放）**：企业拥有或控制的排放源，如自有锅炉燃烧、自有车辆尾气。
- **Scope 2（购入能源）**：购入并消耗的电力、蒸汽、供热与制冷。
- **Scope 3（其余价值链）**：采购、运输、售出产品的使用与废弃处置等其余间接排放。
- 判断排放归属，先确定核算主体，再看谁拥有或控制排放源。
- 行为沙盘只核算用户明确输入的少数活动，是**教学估算**，不等于完整个人碳足迹，也不构成碳核查、碳交易或合规披露依据。
- 沙盘按活动量和排放因子计算结果，问答服务给出解释和文献出处。

### 7.4 引用来源

- **IPCC AR6**：https://www.ipcc.ch/report/ar6/
- **GHG Protocol Corporate Standard**：https://ghgprotocol.org/corporate-standard
- **GHG Protocol Scope 2 Guidance**：https://ghgprotocol.org/scope-2-guidance
- **生态环境部 / 国家统计局电力因子公告**：https://www.mee.gov.cn/xxgk2018/xxgk/xxgk01/202512/t20251231_1139517.html
- **US EPA 乘用车排放**：https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle
- **EWG Meat Eaters Guide**：https://www.ewg.org/meateatersguide/a-meat-eaters-guide-to-climate-change-health-what-you-eat-matters/
- **NASA GISTEMP v4**：https://data.giss.nasa.gov/gistemp/tabledata_v4/GLB.Ts+dSST.csv
- **NOAA GML CO₂**：https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_annmean_gl.txt

页面展示的全球温度与 CO₂ 数据为历史观测值，并标注“非实时数据馈送”；与上述机构不存在合作关系，引用不代表机构背书。

---

## 08 安装与运行指南

### 8.1 环境要求

- **Node.js**：>= 20.9.0（`package.json` 的 `engines` 字段；历史部署实测使用 Node v22.23.4 / npm 10.9.9）
- **包管理器**：npm（仓库提供 `package-lock.json`，建议用 `npm ci`）
- **浏览器**：Chrome / Edge 等支持 WebGL 2 的现代浏览器
- 三维资源较大，建议磁盘预留 ≥ 2 GB

本项目使用 Node.js 24 LTS 和 npm 11。已有完整交付目录的读者可进入 `代码规范/CarbonTwin项目源代码`，直接按第 8.4 节预览。

### 8.2 从 GitHub 获取源码和运行资源

```powershell
git clone https://github.com/135790125qq/carbon-twin-optimized.git
Set-Location -LiteralPath 'carbon-twin-optimized'
```

在 [Releases](https://github.com/135790125qq/carbon-twin-optimized/releases/tag/v0.2.0) 下载 `runtime-assets.zip` 和 `runtime-assets.sha256`。核对 SHA-256 后解压，在仓库根目录执行以下命令，将示例路径换成解压得到的 `public` 目录。

```powershell
node scripts/restore-assets.mjs "D:/解压目录/public"
```

原版完整 Node 工程单独使用 `.env.local`。本仓库的 Pages 本地预览读取 `.dev.vars`，详见第 8.5 节。

### 8.3 测试命令

```powershell
npm run typecheck   # TypeScript 类型检查
npm run lint        # ESLint（--max-warnings 0）
npm run test:a1     # A1 契约/状态机/Worker 单元测试（历史测试脚本）
npm run test:edge   # 边缘问答接口
npm run test:tts    # 豆包 TTS 连通与浏览器语音测试（需配置密钥）
```

> 12 月 15 日复测通过 52 项核心测试、10 项边缘接口测试及 250 项资源校验。五个主要页面分别在桌面和手机模拟宽度下复测。

### 8.4 静态比赛版构建（与正式网站一致）

在修订版源码根目录运行下列命令。本地预览同时提供静态页面和 Pages Functions，默认地址为 <http://127.0.0.1:8788/>。

```powershell
npm ci
npm run assets:verify
npm run build
npm run preview
```

### 8.5 AI 服务配置

本地 Pages 预览使用源码根目录的 `.dev.vars`，线上由对应 Pages 项目的 Secrets 提供配置。

- DeepSeek：在服务端配置 `DEEPSEEK_API_KEY`、`DEEPSEEK_MODEL=deepseek-chat`。
- 豆包语音：配置 `VOLCENGINE_TTS_API_KEY`（语音控制台新建的 API Key，不是云 IAM AccessKey）。
- Aidge 试衣：配置 `AIDGE_ACCESS_KEY_ID`、`AIDGE_ACCESS_KEY_SECRET`、`AIDGE_OSS_BUCKET`、`AIDGE_REGION`，并在 Aidge 控制台创建虚拟试穿配置。
- 未配置密钥时，相关接口会返回明确的“未配置”状态，页面其余三维与沙盘功能不受影响。
- 详细变量说明见 `环境配置\环境变量配置说明.md`。

---

## 09 团队信息

| 项目 | 内容 |
|---|---|
| 团队名称 | **吮月风雅** |
| 团队编号 | **40203** |
| 组别 | **C组** |
| 所属院校 | **广州华立科技职业学院（云浮校区）** |
| 参赛项目 | CarbonTwin——碳排放与低碳生活交互平台 |
| 参赛方向 | 传智杯 AI Web |
| 团队成员 | 林志龙、黄顺发、林锦浩 |
| 指导老师 | **吴贤老师** |
| 团队分工 | 共同完成三维场景、交互设计、前端开发、问答服务、资料核对与部署测试 |
| 项目代码账号 | [135790125qq](https://github.com/135790125qq) |
| 联系方式 | 以大赛报名系统登记为准 |

---

## 10 项目创新与社会价值

**同一座建筑，可以有几种比较方法？**

办公室全年用电多于住宅，单看总量很难判断哪一处用电更集中。“两种生活”把面积、人数和用电强度放在建筑旁边，可以按平方米比较，也可以按使用人数比较。课堂上可以先让两组同学各选一个口径，再请他们解释为什么得出了不同的结论。

**一杯咖啡的排放，算到了哪一步？**

关闭咖啡机，页面上减少的是设备运行期间的购电排放。咖啡豆的种植和运输、牛奶的加工与冷藏，还需要各自的数据。沿着沙盘走到“牧场来信”，可以继续查看一杯牛奶从牧场到餐桌经历的四个环节。

**怎样核对一个数字？**

从报告里选一项排放量，找到它的活动量和排放因子，再到学术档案里查看来源与年份。学生可以用同一组数据手算一遍，和沙盘的结果对照。

---

## 11 项目总结

以开头的电费单为例，每月少用 10 度电，对应的年排放差额取决于所选因子。换一个地区或年份，结果也可能变化。我们在报告里保留活动量、单位和因子出处，方便下次拿到新数据时再算一遍。

**See the Unseen——看见看不见的碳。**

---

*文档版本：2026-11-18 整理，2026-12-15 修订。*
