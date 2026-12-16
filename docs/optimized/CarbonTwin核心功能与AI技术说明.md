# CarbonTwin 核心功能与 AI 技术说明

> 本文档补充 README 中功能与 AI 部分的技术细节，便于评委快速核对“页面上看到的，确实是怎么实现的”。

## 1. 四大模块的技术实现

### 1.1 探索（首页）

| 功能 | 实现方式 | 真实文件 |
|---|---|---|
| 粒子城市生长 | Three.js 粒子系统 + 分阶段动画（粒子 → 树木 → 场地 → 建筑） | `components/3d/`、`lib/visuals/carbonParticles.ts`、`lib/visuals/cityDust.ts` |
| 六种城市场景 | 六段独立三维构图 + 章节切换 | `components/3d/CityTour.tsx`、`lib/experience/spaces.ts` |
| 城市与建筑 | GLB 建筑、街区、室内场景 | `components/3d/CityLife.tsx`、`public/models/` |
| 全球数据卡 | NASA GISTEMP、NOAA 观测值（历史数据） | `components/` 首页数据卡组件 |
| 视觉系统 | Tailwind CSS + 玻璃拟态 + 身份主题变量 | `app/globals.css`、`components/GlassSurface.tsx` |

### 1.2 身份视角

- 三种身份数据集中定义：`lib/store.ts`（颜色、标签、引导语、研究问题）。
- 角色资产统一入口：`lib/visuals/exploreCharacterAssets.ts`（按版本与 LOD 解析 desktop/mobile GLB）。
- 角色动作：`lib/visuals/characterPerformance.ts`、`lib/visuals/studentPerformance.ts`、`lib/visuals/nativeClipPerformance.ts`。
- 三维角色舞台：`components/3d/IdentityAvatar.tsx`、`components/IdentityCarousel.tsx`。
- 角色来源署名：Blender Foundation Rain / Snow（CC BY 4.0），服装、道具与动画为本项目原创或改编。

### 1.3 学术档案

| 功能 | 实现 |
|---|---|
| 条目数据 | `lib/knowledge.ts`、`lib/knowledge-v12.ts` |
| 引用与来源 | `lib/references.ts`（含 URL、定位、局限说明） |
| 检索与分类 | `lib/siteSearch.ts`、`components/SiteSearch.tsx` |
| 收藏与学习记录 | `lib/storage/LearningDB.ts`、`lib/hooks/useLearningAccount.ts`（localforage 本地存储） |
| Scope 边界可视化 | `components/ScopeCards.tsx`、`components/3d/` 中的工厂/边界场景 |
| 服装生命周期与纤维 | `lib/world/garment-research.ts`、`components/3d/FabricStructure.tsx` |
| 引用详情弹窗 | `components/CitationModal.tsx`、`components/CitationBadge.tsx` |

### 1.4 行为沙盘

| 功能 | 实现 |
|---|---|
| 十章叙事 | `components/simulator/StoryChapters.tsx`（`STORY_CHAPTERS` 常量，10 章） |
| 三维场景 | `components/simulator/StoryScenes.tsx`、`CarbonParticleScene.tsx` |
| 活动量控件 | `components/simulator/ActivityControl.tsx` |
| 计算引擎 | `lib/core/SimulatorEngine.tsx`、`lib/core/StateMachine.ts`、`lib/core/CarbonWorker.ts` |
| 排放计算 | `lib/emissions.ts`（带版本号的因子与纯函数计算） |
| 图表 | `lib/charts/emissionOptions.ts` + ECharts |
| 报告导出 | `components/simulator/ReportExport.tsx`（jsPDF + html2canvas） |
| 对比场景 | `ComparisonDistrict.tsx`、`ComparisonNeighborhood.tsx` |
| 第 05 章 | 手机只需确认一次。外层加载控件传递用户选择，内层三维画布随容器铺满 |
| 第 06 章 | 用三张 1536×1024 主图表现平衡、疲惫和活力。轻触只触发回应 |
| 第 07 章 | 面积、人数、强度分别控制建筑大小、人数刻度和灯光，比较条按当前口径重算 |
| 第 08 章 | 牧场、加工、冷链和消费各配一幅插画，与说明和来源同步切换 |

### 1.5 站内搜索

12 月恢复静态比赛版的搜索页。带查询词的链接可以直接打开，空结果支持清除条件。

## 2. AI 能力逐项核对

### 2.1 DeepSeek 大语言模型（网站运行时）

- **文件**：`functions/api/chat.js`（正式站）、`app/api/chat/route.ts`（完整 Node 版）。
- **模型**：`deepseek-chat`；可通过 `DEEPSEEK_MODEL` 调整。
- **输入**：用户消息、历史、当前身份角色、当前页面路径/标题/可见文本。
- **检索**：从 `REFERENCES` 中已核验的条目检索。中文按相邻双字拆分，英文按词项拆分，结合 BM25、词频余弦与身份偏好排序，最多取三条。身份只影响已匹配资料的次序。
- **计算**：沙盘共用的计算模块按月用电量、月汽油量和每周牛肉量折算全年。默认情景三项分别为 1146.096、1104、702，合计 2952.096 kg/年。电力与汽油使用 CO₂ 因子，牛肉使用生命周期 CO₂e 教学值，合计只用于情景比较。
- **输出**：12 月接入增量流，结束后检查 JSON 结构、引用编号、部分单位和机构归属。检查通过后才可保存建议或自动朗读。逐句含义仍由读者结合原文核对。
- **原版验收记录**（2026 年 11 月）：
  - 真实回答 CarbonTwin 是什么；
  - 多轮上下文计算 180 kWh/月 + 40 L/月 + 0.5 kg/周 → 约 2952 kg CO₂e/年；
  - 读取 `/workspace` 当前白色短袖页面，解释 6.4 kg CO₂e 基准与 2.14 kg/年摊销。
- **安全**：动作白名单 `{"type":"NONE"}`；密钥脱敏；限流；超时。

### 2.2 豆包 Seed-TTS（网站运行时）

- **文件**：`functions/api/tts.js`、`lib/server/doubaoTts.ts`、`lib/speech/player.ts`。
- **模型**：`seed-tts-2.0`；默认音色 `zh_female_vv_uranus_bigtts`。
- **原版实测**：正式站返回 237,294 B / 1,696,428 B / 116,418 B WAV；响应头 `X-Audio-Engine: doubao-seed-tts-2.0`、`X-Audio-Sample-Rate: 24000`。
- **修订版复测**：12 月 15 日，知识问答显示引用，豆包返回 136616 字节的 WAV。模拟服务缺失后，输入框可以继续使用。
- **前端**：自动朗读开关、暂停/停止/重播/静音/音量；自动朗读只在用户勾选时触发。

### 2.3 MediaPipe 人体姿态识别（浏览器本地）

- **文件**：`lib/hooks/usePoseLandmarker.ts`、`components/3d/ARGarmentTryOn.tsx`、`public/mediapipe/`。
- **流程**：摄像头 → Pose Landmarker → 构图合格判断 → 10 秒采集 → 用户同意 → 生成。
- **隐私**：画面与关键点在浏览器内处理，不上传视频流。

### 2.4 Aidge AI 虚拟试衣（网站运行时）

- **文件**：`functions/api/tryon/generate.js`、`functions/_lib/aidge.js`、`components/3d/ARGarmentTryOn.tsx`。
- **技术点**：用户确认的照片通过私有 OSS 传输。预签名有效期为 15 分钟，请求结束后尝试清理。
- **服装**：7 件（黑色 T 恤、白色长袖、黄色夹克、黑色运动裤、藏青短裤、米白针织衫、浅蓝牛仔裤）。
- **原版实测**：11 月原站曾成功生成试衣图。
- **修订版状态**：12 月 16 日独立站接通 Aidge 与私有 OSS，已实测黑色 T 恤生成。确认页按实际计费规则说明额度，清理失败时照片可能暂时保留。

### 2.5 浏览器语音识别（ASR）

- **文件**：`lib/hooks/useSpeechRecognition.ts`。
- **实现**：Web Speech API，无云端 ASR 凭证，不自动录音；真机权限与识别率需人工确认。

### 2.6 明确不属于 AI 的部分

| 内容 | 实际性质 |
|---|---|
| 排放计算 `E = Σ(AD × EF)` | 确定性公式，非 AI |
| 粒子城市、建筑、光照、材质 | Three.js / WebGL 实时渲染，非 AI |
| 人物挥手、转身、微笑等动作 | 预置动画片段与状态机，非实时 AI 生成 |
| 预设的教学插图 | 12 月重绘的猫咪及乳品插画在制作阶段生成，运行时按状态展示 |
| Blender 建模、脚本化资产生成 | 开发阶段制作流程，不是产品运行时 AI |

## 3. 原版验收记录（2026 年 11 月）

| 证据 | 位置/内容 |
|---|---|
| Cloudflare Pages 比赛版验收 | `环境配置\部署验收记录\Cloudflare-Pages-比赛版验收报告.md`：路由全 200、三维真实渲染、敏感路径 404、外部节点 3/3 可访问 |
| AI 助手部署验收 | `环境配置\部署验收记录\AI-智能助手部署验收报告.md`：DeepSeek 真实对话、多轮上下文、页面理解、豆包 TTS、自动朗读联合链路 |
| AI 试衣 V3.4 验收 | `环境配置\部署验收记录\AI-试衣系统重构-V3.4-Aidge-验收报告.md`：Aidge 真实生成、生产 API/UI 全流程、额度与零付费边界 |
| 单元测试脚本 | `__tests__/`（契约、数学、状态机、数据层、AI 执行器） |
| 浏览器测试脚本 | `browser-tests/`（Playwright） |

> 原站测试文件位于 11 月原交付目录。12 月两轮验收的截图、实测记录和脚本见 `技术文档/验收证据/release-1214` 与 `review-1215`。

## 4. 版本与部署对应

- 11 月原版生产部署 `d5bd77fc-037e-40e4-877e-007dc28cf213`，完整 Node 工程和静态比赛版分开交付。
- 12 月修订版使用 `代码规范/CarbonTwin项目源代码`。生产应用 `026607d` 对应 <https://carbontwin-optimized.pages.dev/>。
