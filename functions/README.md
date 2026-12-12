# Pages Functions

# CarbonTwin 技术架构说明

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

身份角色使用独立渲染器，桌面和手机均保留 3D。通用 SceneStage 在手机先展示二维备用内容，点击后加载 3D；离开视口暂停帧，随后释放场景。低帧率会降低分辨率并暂停动态，保留交互。科普图解使用 SVG/CSS，不占用额外 WebGL 画布。

## 4. 数据与部署边界

学习记录保存在当前浏览器，清理浏览器存储会丢失，不宣称跨设备同步。密钥仅放 `.dev.vars` 或 Cloudflare Secrets。`/api/ai/status` 只表示配置是否存在，不表示额度、网络或服务调用成功。

聊天限流是每个边缘实例内的短期内存计数，不是全局分布式配额。生产若扩大用户规模，应增加持久化限流。当前不依赖数据库登录，也没有新建后台管理系统。

# CarbonTwin 环境变量配置说明

## 1. 保存位置

本地 Pages 读取源码根目录 `.dev.vars`。线上在新 Cloudflare Pages 项目中添加 Secrets。不要把密钥放在 `NEXT_PUBLIC_*`、Git 或技术 PDF 中。`.env.example` 只含空值模板。

| 变量 | 用途 | 无值时 |
|---|---|---|
| PUBLIC_SITE_URL | 新站点正式地址；构建和运行时保持一致 | 使用待创建的默认新项目地址 |
| DEEPSEEK_API_KEY | DeepSeek 服务端凭据 | 知识问答 503，本地介绍和阅读可用 |
| DEEPSEEK_MODEL | 模型名，默认 deepseek-chat | 使用默认名 |
| VOLCENGINE_TTS_API_KEY | 豆包语音凭据 | 云端朗读不可用 |
| VOLCENGINE_TTS_SPEAKER | 默认 zh_female_vv_uranus_bigtts | 使用默认音色 |
| AIDGE_ACCESS_KEY_ID / AIDGE_ACCESS_KEY_SECRET | 阿里云试衣签名 | 不提交照片或调用生成 |
| AIDGE_OSS_BUCKET | 私有图片桶 | 不上传照片 |

## 2. 阿里云地域与清理

当前 Aidge/OSS 实现采用北京地域；模板保留 `AIDGE_REGION=cn-beijing`，不要仅通过改变量就假定支持其他地域。需提前在私有桶按源码 `functions/_lib/aidge.js` 的服装清单准备服装对象，按业务需要配置权限与 CORS。

对 `tryon/` 前缀设置短期生命周期清理规则。代码会尝试删除临时照片，但网络或权限失败可能造成残留；15 分钟签名到期不等于对象已删除。免费额度与用尽即停状态必须到服务商账户确认，前端文字不能证明账户余额。

## 3. 实际状态

2026-12-13 已将本机原工程的 DeepSeek 与豆包配置接入源码根目录 .dev.vars，并完成真实知识问答、引文校验与 WAV 语音响应检查。该文件被 Git 忽略，不进入 PDF、资源包或 Git bundle。Aidge 仍未配置，未验证生成。状态接口仅检查配置是否存在，不表示余额或未来请求一定成功。
