# CarbonTwin 代码结构说明

> 代码目录为 `代码规范/CarbonTwin项目源代码/`。第 1 节按 11 月参赛版原始目录统计，第 2 至 8 节在原有模块下补列修订内容。

## 1. 交付包结构与文件规模

```
CarbonTwin项目源代码/
├─ app/                        39 文件 / 223 KB     页面路由与全局布局
│  ├─ layout.tsx                                   全局字体、CSS、元数据、Providers
│  ├─ page.tsx                                     首页（探索/身份/学术入口）
│  ├─ learn/page.tsx                               学术档案
│  ├─ simulator/page.tsx                           行为沙盘
│  ├─ workspace/page.tsx                           服装与 AI 虚拟试衣
│  ├─ city-studies/page.tsx                        建筑与城市研究
│  ├─ citylight/…                                  光之塔研究页、lab、studio、material-lab 等
│  ├─ tts-audition/page.tsx                        豆包语音试听
│  └─ search/page.tsx                              站内搜索（静态比赛版为说明页）
├─ components/                 152 文件 / 1,065 KB  可复用 UI 与三维组件
│  ├─ 3d/                      62 文件 / 552 KB     城市、粒子、角色、建筑、室内、相机
│  ├─ simulator/               17 文件 / 147 KB     沙盘章节、控件、对比场景、图表、报告
│  ├─ AIChatWindow.tsx                             AI 助手弹窗
│  ├─ SpeechControls.tsx                           语音设置、播放控制、服务状态
│  └─ AcademicArchive.tsx 等                       学术档案、引用、学习进度等
├─ lib/                        100 文件 / 421 KB    业务逻辑与数据层
│  ├─ emissions.ts                                 排放计算核心（公式/因子/校验）
│  ├─ knowledge.ts、knowledge-v12.ts               碳知识条目
│  ├─ references.ts                                学术引用与来源
│  ├─ activitySchema.ts、wardrobe.ts               活动量、服装数据
│  ├─ core/                    11 文件 / 30 KB      状态机、Worker、仿真引擎
│  ├─ experience/                                  空间、相机、场景导航、性能
│  ├─ visuals/                 16 文件 / 139 KB     粒子、材质、角色、城市几何
│  ├─ hooks/                   11 文件 / 39 KB      聊天、语音、试衣、学习记录
│  ├─ ai/                      8 文件 / 20 KB       动作合同、证据、检索、角色提示词
│  ├─ server/                                      限流、脱敏、豆包 TTS、Decart 账户
│  └─ speech/、storage/、stores/、world/、three/、math/、charts/
├─ functions/                  9 文件 / 48 KB       Cloudflare Pages Functions（正式站 AI 接口）
│  ├─ api/chat.js                                  DeepSeek 对话（SSE）
│  ├─ api/tts.js                                   豆包 Seed-TTS 2.0 语音合成
│  ├─ api/ai/status.js                             AI 配置状态（不含密钥）
│  ├─ api/tryon/generate.js                        Aidge AI 虚拟试衣
│  ├─ api/tryon/health.js、api/tryon/status.js     试衣服务状态
│  ├─ api/[[path]].js                              未迁移接口的 200 说明兜底
│  └─ _lib/aidge.js                                Aidge + 阿里云 OSS 签名与生命周期
├─ __tests__/                  17 文件 / 47 KB      单元测试（契约、数学、状态机、数据层、AI）
├─ browser-tests/              62 文件 / 334 KB     Playwright 浏览器验收脚本
├─ scripts/                    407 文件 / 2,019 KB  构建检查、TTS 测试、三维资产制作脚本
├─ types/                      2 文件 / 4 KB        类型声明
├─ prisma/                     1 文件 / 4 KB        数据库 schema（当前运行未使用）
├─ public/                     31 文件 / 4.2 MB     选取的静态资源元数据与小型资源
│  ├─ fonts/                                       自托管字体（Instrument Serif 等）
│  ├─ draco/、audio/、garments/                     解码器、音频、服装图片
│  ├─ media/credits.json                           第三方视频/音频署名清单
│  └─ models/**/sources.json 等                     模型来源与许可记录（模型本体未随源码交付）
├─ package.json / package-lock.json                依赖与精确锁定
├─ next.config.mjs                                  Next 配置（含 output: 'export' 与缓存头）
├─ tsconfig.json                                   严格 TypeScript 配置（strict: true）
├─ tailwind.config.ts / postcss.config.mjs        样式系统
├─ .eslintrc.json                                  ESLint（next/core-web-vitals）
├─ .env.example                                    环境变量模板（无真实值）
└─ README.md 等工程说明
```

统计：**811 个源码/配置文件 + 31 个 public 元数据文件 = 842 个文件，约 8.55 MB**（打包后 5.31 MB）。

12 月的页面、组件和计算代码分别位于 app/、components/ 和 lib/，另有 `docs/optimized/` 存放技术文档与验收记录。`scripts/restore-assets.mjs` 负责运行资源恢复和逐项校验。

## 2. 页面与路由

| 路由 | 文件 | 职责 |
|---|---|---|
| `/` | `app/page.tsx` + `components/Experience.tsx` 等 | 探索首页：粒子城市、六城市场景、身份区、学术入口 |
| `/learn` | `app/learn/page.tsx` + `AcademicArchive.tsx` | 学术档案：条目、搜索、收藏、引用详情、Scope 边界、服装生命周期 |
| `/simulator` | `app/simulator/page.tsx` + `components/simulator/*` | 行为沙盘：十章叙事、活动量、A/B 对比、报告导出 |
| `/workspace` | `app/workspace/page.tsx` | 服装三维展示、摄像头采集、MediaPipe 检测、Aidge 试衣 |
| `/city-studies` | `app/city-studies/page.tsx` | 建筑立面与城市空间研究 |
| `/citylight` 系列 | `app/citylight/**` | 光之塔与城市灯光研究页 |
| `/tts-audition` | `app/tts-audition/page.tsx` | 豆包语音试听与音色体验 |
| `/search` | `app/search/page.tsx` | 原静态说明页改为关键词检索，支持网址查询、空结果与重置 |
| `/api/*` | `functions/api/*`（正式站）/ `app/api/*`（完整 Node 版） | AI 对话、语音、试衣、账户等接口 |

## 3. 三维渲染层（components/3d 与 lib/visuals、lib/three）

| 职责 | 主要文件 |
|---|---|
| 主三维舞台与相机 | `components/3d/TwinViewport.tsx`、`TwinCamera.tsx`、`SceneStage.tsx` |
| 城市与建筑 | `CityTour.tsx`、`CityLife.tsx`、`TwinAssets.tsx`、`components/CityScene.tsx` |
| 角色与身份 | `IdentityAvatar.tsx`、`PresentMode.tsx`、`lib/visuals/exploreCharacterAssets.ts`、`characterPerformance.ts` |
| 室内与设备 | `RoomScene.tsx`、`CafeScene.tsx`、`LivingDetails.tsx`、`SpaceInteraction.tsx` |
| 服装与试衣 | `ClothingGallery.tsx`、`DenimJacket.tsx`、`ARGarmentTryOn.tsx` |
| 住宅/办公对比 | `ComparisonDistrict.tsx`、`ComparisonNeighborhood.tsx`（simulator 目录） |
| 粒子与材质 | `lib/visuals/carbonParticles.ts`、`cityDust.ts`、`botanicalMaterials.ts`、`surfaceReveal.ts` |
| 场景运行时与降级 | `lib/three/scene-runtime.tsx`、`scene-retry-policy.ts`、`resource-scope.ts` |

第 05 章由 `LightweightScene.tsx` 经 `StoryChapters.tsx` 和 `StoryScenes.tsx` 将用户的加载选择传入 `SceneStage.tsx`。手机只需点一次加载。第 06 至 08 章使用交互插画，首页城市、三维人物与咖啡馆继续由原渲染层负责。

## 4. 科学计算与数据层

| 职责 | 文件 |
|---|---|
| 排放公式、因子、输入校验、结果校验 | `lib/emissions.ts` |
| 活动量 Schema | `lib/activitySchema.ts` |
| 空间能耗计算（咖啡馆、建筑等） | `lib/experience/spaces.ts` |
| 仿真状态机与 Worker | `lib/core/StateMachine.ts`、`CarbonWorker.ts`、`CarbonWorkerClient.ts`、`SimulatorEngine.tsx` |
| 知识条目 | `lib/knowledge.ts`、`lib/knowledge-v12.ts` |
| 引用与来源 | `lib/references.ts` |
| 服装生命周期研究 | `lib/world/garment-research.ts`、`lib/wardrobe.ts` |
| 图表配置 | `lib/charts/emissionOptions.ts` |
| 学习记录/收藏（本地） | `lib/storage/LearningDB.ts`、`lib/hooks/useLearningAccount.ts` |

## 5. AI 服务层

| 职责 | 正式站文件 | 完整 Node 版文件 |
|---|---|---|
| DeepSeek 对话 | `functions/api/chat.js` | `app/api/chat/route.ts` |
| 豆包语音合成 | `functions/api/tts.js` | `app/api/tts/route.ts` + `lib/server/doubaoTts.ts` |
| AI 服务状态 | `functions/api/ai/status.js` | — |
| Aidge 试衣 | `functions/api/tryon/generate.js`、`functions/_lib/aidge.js` | `app/api/decart*`（旧 Decart 接口，已停用） |
| 聊天前端状态机与动作校验 | `lib/hooks/useCarbonChat.ts`、`lib/ai/AIExecutor.ts`、`lib/ai/contracts.ts` | 共用前端模块 |
| 检索与证据 | `lib/ai/retrieval.ts`、`lib/ai/evidence.ts` | 共用前端模块 |
| 角色提示词 | `lib/ai/roles.ts` | 共用前端模块 |
| 语音播放 | `lib/speech/player.ts`、`lib/hooks/useSpeech.ts` | 共用前端模块 |
| 语音识别 | `lib/hooks/useSpeechRecognition.ts` | 共用前端模块 |

知识问答由 `functions/api/chat.js` 读取文献和计算摘要，完成后核对引用。构建时 `scripts/build-ai-runtime.mjs` 生成运行数据。

## 6. 样式系统

- `app/globals.css` 及各页面 CSS（`surfaces.css`、`editorial.css`、`archive.css`、`identity.css`、`laboratory.css`、`refinements.css`、`research.css`、`ecology.css`、`cinematic.css`、`twin.css`、`atelier.css`、`world.css`、`fullsite.css`）。
- Tailwind CSS 3（`tailwind.config.ts`）+ CSS 变量主题：三种身份切换时改变全局色板。
- 三维画布与 HTML 叠加层通过固定定位与 `pointer-events` 分层，避免遮挡交互。

`components/MagneticCursor.tsx` 控制鼠标跟随，`components/ecology/InteractionAtmosphere.tsx` 控制背景的速度与衰减。`lib/visualDynamics.ts` 通知背景响应交互。

## 7. 部署与测试

| 职责 | 文件 |
|---|---|
| 构建前配置校验 | `scripts/check-config.mjs`（`predev` / `prebuild` 自动执行） |
| 单元测试 | `__tests__/`（契约、数学、状态机、数据层、AI 执行器） |
| 浏览器测试 | `browser-tests/`（Playwright，按模块组织） |
| 静态导出与缓存策略 | `next.config.mjs` |
| Cloudflare Pages 函数 | `functions/` |
| 部署说明 | `桌面\环境配置\Cloudflare Pages正式部署说明.md` |
| 空闲动效 | `browser-tests/idle-effects.cjs` |
| 页面与章节验收 | `optimized-pages.cjs`、`cafe-viewport.cjs`、`optimized-scenes.cjs`、`chapter07.cjs` |

## 8. 未随源码交付的资源（11 月原始压缩包）

| 资源 | 原始位置 | 大小 | 说明 |
|---|---|---|---|
| `public/models/` 三维模型 | `CarbonTwin_App\public\models` | 1,253 文件 / 11.43 GB | 角色、城市、建筑、室内、服装 GLB；在线网站已可直接加载体验 |
| `public/media/` 视频与音频 | `CarbonTwin_App\public\media` | 140 文件 / 495.7 MB | 已裁剪为网页使用的短片段 |
| `public/mediapipe/` 模型 | `CarbonTwin_App\public\mediapipe` | 6 文件 / 35.9 MB | 人体姿态检测模型 |
| `public/environments/` HDR | `CarbonTwin_App\public\environments` | 17.7 MB | 环境光照贴图 |
| `public/textures/` | `CarbonTwin_App\public\textures` | 18 文件 / 5.6 MB | 材质贴图 |
| `node_modules/` | 工程根目录 | — | 用 `npm ci` 按 `package-lock.json` 重新安装 |

12 月修订版将运行资源与开发母稿分开存放。修订站可直接打开，仓库首次安装时使用 [运行资源包](https://github.com/135790125qq/carbon-twin-optimized/releases/tag/v0.2.0)。

1. **在线体验**：https://carbontwin-optimized.pages.dev/
2. **本机完整资源**：`CarbonTwin_App\public\`（原始资产零删改）、备份 `D:\CarbonTwin_Recovery_Backups\predeploy-cloud-20261114-215340`；
3. 模型来源与许可：`CarbonTwin项目源代码\public\**\sources.json`、`ASSET-SOURCES.md`，以及 `第三方资源及许可证说明.md`。

> 修订版运行清单共 250 项。完整开发目录另含 Blender 母体、历史候选等文件，旧表保留用于追溯原始资源。
