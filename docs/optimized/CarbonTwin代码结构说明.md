# CarbonTwin 代码结构说明

`components/MagneticCursor.tsx` 控制鼠标跟随，`components/ecology/InteractionAtmosphere.tsx` 控制背景的速度与衰减。`lib/visualDynamics.ts` 通知背景显示主动触发的交互反馈，`browser-tests/idle-effects.cjs` 检查空闲更新与再次唤醒。

components/simulator/behaviour-v108.css 管理第 05 节加载层高度。browser-tests/cafe-viewport.cjs 检查桌面与手机布局和设备反馈。

## 1. 页面与服务

浏览器读取 `out/` 静态页面。`/api/*` 单独进入 Pages Functions，其他路径由 CDN 直接返回。生产构建不需要 Next.js Node 服务；开发时的 `next dev` 不能代替完整 Pages 预览。

| 层 | 位置 | 职责 |
|---|---|---|
| 页面 | app/ | 首页、沙盘、学术档案、衣橱、建筑、搜索 |
| 表现 | components/ | 3D 身份、场景、2D 图解、图表、对话 |
| 计算 | lib/emissions.ts | 输入校验、版本化因子、年度及累计结果 |
| 检索 | lib/ai/retrieval.ts | 已核验文献的词法检索与排序 |
| 协议 | lib/ai/contracts.ts、evidence.ts | 元数据、引文与单位检查 |
| 服务 | functions/api/ | 问答、语音、试衣与配置状态 |
| 资源 | public/ | 本地模型、字体、WASM、媒体 |

## 2. 问答链路

用户提交问题及当前活动量 → 服务端校验大小、来源和输入 → 检索最多三条文献 → 共享公式计算摘要 → DeepSeek 生成结构化 JSON → SSE 增量返回可见内容 → 完整回复校验 → 前端展示引用并按用户设置朗读。

`scripts/build-ai-runtime.mjs` 将共享 TypeScript 模块打包为 `functions/_lib/knowledge.mjs`，避免边缘接口与前端各写一套公式。修改知识库后必须重新运行 `npm run build:ai` 或完整构建。

## 3. 渲染与资源

身份角色使用独立渲染器，桌面和手机均保留 3D。通用 SceneStage 在手机先展示二维备用内容，点击后加载 3D；离开视口暂停帧，随后释放场景。低帧率会降低分辨率并暂停动态，保留交互。伙伴与建筑使用 WebP 场景插画和实时 HTML 控件，乳品图解使用 SVG/CSS，不占用额外 WebGL 画布。

## 4. 数据与部署边界

学习记录保存在当前浏览器，清理浏览器存储会丢失，不宣称跨设备同步。密钥仅放 `.dev.vars` 或 Cloudflare Secrets。`/api/ai/status` 只表示配置是否存在，不表示额度、网络或服务调用成功。

聊天限流是每个边缘实例内的短期内存计数，不是全局分布式配额。生产若扩大用户规模，应增加持久化限流。当前不依赖数据库登录，也没有新建后台管理系统。

## 5. 伙伴状态与建筑插画

GardenCompanion 根据 StoryChapters 中的 mood 切换三张主图，不再固定显示平衡图。图片同时预加载，稳定后只有当前状态可见，过渡约 0.5 秒；减少动态效果时取消过渡。原有 ecologyState 判定与排放计算不变。

BuildingDiagram 使用住宅、办公楼与河岸 WebP；年度结果由 BuildingsChapter 传入，素材不包含实时数据。app/illustrated-states.css 负责状态过渡、建筑面板和手机排版。原始素材及处理说明见各资源目录 sources.json。

## 导航与本地服务维护（2026-12-13）

樱花场景采用 lib/three/AsyncSceneRenderer.tsx 异步编译首帧；DeferredTwinViewport.tsx 按视口延后城市模块，折叠图表按展开状态挂载。scripts/check-preview.mjs 检查本地预览输出及 .dev.vars 配置存在性，不输出密钥。functions/api/chat.js 和 lib/ai/service-error.ts 保留可区分的服务故障信息。复测数据及限制见技术文档/更新记录.md。

## 顶部导航高亮修订（2026-12-13，鼠标与彩圈部分已撤销）

顶部导航移除自定义鼠标绿色透镜与图标旋转光环，改用普通指针；鼠标点击不加焦点框，键盘 Tab 保留柔和的可见轮廓。路径判断兼容静态导出的结尾斜杠，使当前页面高亮正确。1440/390 下点击切页、当前页标记、光圈隐藏和键盘焦点已检查；生产构建、类型检查与 lint 通过。此修订不改运行素材，245 项资源及离线包继续沿用。

### 首页导航矩形修正（截图复核）

截图确认的浅绿实心矩形来自首页 explore-v8-finish.css / explore-v10-finish.css 的导航覆盖：2px 圆角和不透明浅绿背景。已移除首页专属覆盖，统一沿用全站 99px 圆角与半透明选中背景。先前鼠标光圈调整不等同于此问题，本次按截图补正。桌面 1440 和手机 390 的探索→档案→探索→沙盘→探索切换均核对背景、圆角及当前页标记；生产构建通过。

### 恢复导航定制鼠标和彩圈（2026-12-13）

按用户反馈恢复顶部导航原有定制鼠标与悬停彩色旋转圆圈：撤销 MagneticCursor 对导航区的隐藏分支，以及 optimization.css 的普通指针和彩圈禁用覆盖。保留首页浅绿色实心矩形修复，选中背景继续为 99px 圆角、半透明。原有触屏和减少动态效果偏好继续生效。桌面 1440 和手机宽度 390 的探索→档案→探索→沙盘→探索共 10 次检查通过；桌面确认定制鼠标可见、系统光标隐藏，导航彩圈及圆角背景同时正常。构建、类型与 lint 通过。运行素材未变，245 项资源及离线包沿用。

## 2026-12-13：第 07 节参考图排版与上下联动

BuildingsChapter 继续使用原有 useStoryState 保存参数并计算年度量、perA 和 perB，统一传给 BuildingDiagram；图卡不自行保存另一份数值。“调整参数”通过 onEdit 选择情景、聚焦输入并滚动到对应 fieldset；下方输入更新同一状态源。新样式位于 app/building-reference.css，限定 #two-lives，由 app/layout.tsx 在既有样式后导入。browser-tests/chapter07.cjs 覆盖联动、比较边界与状态恢复；原 optimized-scenes.cjs 保留回归检查。

差异按所选单位计算 B 办公减 A 住宅，百分比以 A 为基准；年度购电排放仍为面积 × 年度用电强度 × 0.5306。参考图中的固定数字、汽油和树木折算没有套入本节。复用原住宅、办公和河岸 WebP，未新增或修改 public 资源；245 项哈希校验通过，来源记录、资源清单与离线 ZIP 沿用。

## 2026-12-13：第 06 节小猫高清重绘

GardenCompanion 的三张场景元数据统一为 1536×1024，URL 加 v=20261213-redraw；app/illustrated-states.css 移除旧小图的独立宽度限制，三图保持原比例共用主舞台，图片边缘使用 CSS 遮罩。原 mood 判定、约 0.5 秒淡入淡出、减少动态效果、轻触与静音逻辑继续使用。素材仅表达状态，不含数值或界面控件。

全部 public 仍为 245 项，合计 848273509 字节。三张 WebP 和 sources.json 的大小、SHA-256 已更新，并同步运行资源副本；离线 ZIP 重建后逐项哈希核对通过，无重复条目。来源记录明确区分旧书房边景与本次 AI 辅助重绘。


## 第 07 节建筑调节与第 08 节乳品四景（2026-12-13）

StoryDiagrams.tsx 内 BuildingPanel 渲染建筑、读数与滑块，MilkJourneyDiagram 渲染四幅插画。StoryChapters.tsx 负责状态与公式。app/building-reference.css 提供章节局部样式。

## 第 05 节在手机上打开三维场景

`components/LightweightScene.tsx` 区分进入视口和用户点击加载。`StoryChapters.tsx` 经 `StoryScenes.tsx` 将点击意图传给 `components/3d/SceneStage.tsx`。外层收到点击后，内层直接挂载画布。
