# CarbonTwin Cloudflare Pages 正式部署说明

> 11 月原部署项目为 `carbontwin`。页面通过 Next.js 静态导出，接口由 Pages Functions 提供。12 月修订版独立部署在 `carbontwin-optimized`。

## 1. 正式访问地址与部署身份

| 项目 | 实际值 |
|---|---|
| 正式网址 | **https://carbontwin-optimized.pages.dev/** |
| 平台 | Cloudflare Pages（Free 计划） |
| 项目名 | `carbontwin-optimized` |
| 生产分支 | `main` |
| 当前生产部署 | `290d812b-9be7-49eb-97ab-2fa01f8be60d`（2026-12-16，发布源码 `78b67c2`） |
| 上次生产部署 | `c009b6e6-fd11-40d6-9506-a91ef31bb241`（12 月 15 日） |
| 首次独立部署 | `c2a3e5fe-3295-45eb-8cf2-55ee5f0d7847` |
| 原站部署 | `d5bd77fc-037e-40e4-877e-007dc28cf213`（11 月试衣验收） |
| 账号与授权 | Wrangler 使用 Cloudflare 官方登录授权 |
| 部署方式 | `wrangler pages deploy` 直接上传构建产物（非 Git 自动构建） |

## 2. 构建配置

| 配置项 | 值 |
|---|---|
| 框架 | Next.js 14.2.35 |
| 输出模式 | `output: 'export'`（静态导出） |
| 输出目录 | `out/` |
| 预渲染页面 | 18 个（首页、learn、simulator、workspace、city-studies、citylight 系列、tts-audition、search、404/500 等） |
| 构建源码 | `代码规范/CarbonTwin项目源代码` |
| 构建命令 | `npm run build`，先生成问答所需数据 |
| Node 版本 | 原版 v22.23.4，修订版建议 24 LTS |
| 静态资源处理 | `images.unoptimized: true`、`trailingSlash: true` |

### 2.1 与完整 Node 版的差异

正式站为了在 Cloudflare Pages 免费静态托管运行，做了以下改造（**原工程未被覆盖**）：

1. `next.config.mjs` 增加 `output: 'export'`；
2. 移除 `app/api`，改由 `functions/api/*` 提供 AI/TTS/试衣接口；
3. `/search` 替换为静态说明页；
4. 对 11 个超过 25 MiB 的角色 GLB 仅在发布副本做 `KHR_mesh_quantization` + 纹理 WebP 压缩，原始资产零改动；
5. 构建时设置 `typescript.ignoreBuildErrors` / `eslint.ignoreDuringBuilds`，控制发布风险。

## 3. 发布产物

| 指标 | 实际值 |
|---|---|
| 文件数 | 12 月 15 日共 394 个站点文件，11 月原部署记录为 590 个 |
| 运行资源 | 250 项，848722493 字节 |
| 单文件最大 | 24.27 MiB（`/models/citylight/v12/light-court.glb`） |
| 超过 25 MiB 的文件 | 0（Cloudflare Pages 单文件上限 25 MiB） |
| 上传方式 | 使用项目内 Wrangler 上传 `out/` 和 Functions，后续按差异上传 |

## 4. 服务端接口（Pages Functions）

目录：`static-src/functions/`

| 路由 | 作用 | 上游 |
|---|---|---|
| `POST /api/chat` | DeepSeek 多轮对话（SSE） | `https://api.deepseek.com/chat/completions` |
| `GET /api/tts` | 语音配置状态 | — |
| `POST /api/tts` | 豆包 Seed-TTS 2.0 合成（WAV） | `https://openspeech.bytedance.com/api/v3/tts/unidirectional` |
| `GET /api/ai/status` | AI 服务配置状态（不含密钥） | — |
| `POST /api/tryon/generate` | Aidge AI 虚拟试衣 | 阿里云 Aidge + OSS |
| `GET /api/tryon/health` | 试衣服务状态 | — |
| `GET /api/tryon/status` | 同步接口不提供轮询，明确 404 | — |
| `GET /api/*`（其他） | 兜底返回 200 说明 JSON | — |

## 5. 环境变量与 Secrets 配置位置

Cloudflare Dashboard → **Workers & Pages** → `carbontwin-optimized` → **Settings → Variables and Secrets**。独立站已接入问答与语音。以下试衣变量已配置。

- `DEEPSEEK_API_KEY`（加密）
- `DEEPSEEK_MODEL`（可选，默认 deepseek-chat）
- `VOLCENGINE_TTS_API_KEY`（加密）
- `VOLCENGINE_TTS_SPEAKER` / `SPEECH_RATE` / `LOUDNESS_RATE` / `PITCH`（可选）
- `AIDGE_ACCESS_KEY_ID`（加密）、`AIDGE_ACCESS_KEY_SECRET`（加密）
- `AIDGE_REGION`、`AIDGE_OSS_BUCKET`
- `PUBLIC_SITE_URL`（可选）

> 修改后需重新部署新版本才会生效。密钥只在服务端使用，前端 bundle 与静态目录中不含密钥（历史扫描 0 命中）。

### 试衣服务迁移与旧网址切换

1. 在新项目 carbontwin-optimized 的 Production 环境中设置 AIDGE_ACCESS_KEY_ID 和 AIDGE_ACCESS_KEY_SECRET（Secret），并设置 AIDGE_OSS_BUCKET。当前实现访问北京区域的 Aidge 和私有 OSS。桶内 garments/ 存放服装图，tryon/ 用于用户确认后的临时照片。
2. 在新项目重新发布，打开 /api/tryon/health 检查 configured，再到 /workspace/ 用授权的测试照片生成一次。验收时记录款式、请求结果和图片能否加载；健康接口只检查配置是否齐全。
3. 新站生成验收通过后，在旧项目 carbontwin 发布只含跳转的静态页面，撤下旧版页面及 Functions。旧首页和已分享的子页面均指向新站对应路径。分别打开旧首页和旧 /workspace/ 验证跳转，新站首页应直接返回 200。

## 6. 三维资源存放与缓存

- GLB、HDR 和贴图随构建产物发布，由 https://carbontwin-optimized.pages.dev/ 提供。
- 静态脚本和字体长期缓存，`/models/*` 缓存 86400 秒。
- 安全响应头（验收实测）：`X-Content-Type-Options: nosniff`、`Referrer-Policy: no-referrer`、`X-Frame-Options: SAMEORIGIN`。
- 敏感路径（`/.env.local`、`/.next`、`/_headers`、`/functions/...`）实测 404。
- **Range 请求限制**：Cloudflare Pages 静态资源对 `Range` 返回 200 + 完整文件（非 206）；Three.js GLTFLoader 使用完整 GET，不影响 3D 加载。如需 206，需 R2 + Function 流式转发（未启用）。

## 7. 更新与回滚

### 7.1 更新

```powershell
npm ci
npm run assets:verify
npm run build
npm run deploy
```

### 7.2 回滚

1. Cloudflare Dashboard → Workers & Pages → `carbontwin-optimized` → Deployments。
2. 按提交号核对目标版本，选择 **Rollback**。
3. 回到固定域名，重新核对首页、沙盘、页面脚本及问答接口。

源码级回滚：原始工程 `C:\...\CarbonTwin_App` 与备份 `D:\CarbonTwin_Recovery_Backups\predeploy-cloud-20261114-215340` 均未改动，可重新构建。

## 8. 部署限制与兼容性

| 限制 | 说明 |
|---|---|
| 单文件 25 MiB | 超过必须压缩；当前最大 24.27 MiB，已接近上限 |
| 免费构建次数 | 500 次/月、1 并发、20 分钟/次（Git 构建路径）；当前为直接上传，不消耗构建次数 |
| Pages Functions 额度 | Workers Free 100,000 请求/天；仅 `/api/*` 计入 |
| 无 SLA | 免费计划无 SLA，平台级故障/策略调整不可控 |
| 中国大陆访问速度 | `*.pages.dev` 在部分网络下不稳定；实测直连下载 24 MiB GLB 可能超时，代理下正常。评委建议桌面 Wi-Fi 体验 |
| 静态版功能 | 12 月已恢复搜索和增量问答。云端试衣于 12 月 16 日接通 |
| 真机未实测 | 真实手机摄像头与移动网络未由开发者在真机复测 |

## 9. 部署验收记录

**2026-11 原站**

- `Cloudflare-Pages-比赛版验收报告.md`：200 路由、三维真实渲染、敏感路径 404、外部节点 3/3 可访问、0.831 GB 发布体积、零费用。
- `AI-智能助手部署验收报告.md`：正式站 DeepSeek 真实回答（200 SSE）、豆包 TTS 真实 WAV、自动朗读联合链路、密钥 0 泄露。
- `AI-试衣系统重构-V3.4-Aidge-验收报告.md`：Aidge 真实生成成功、生产 API 200、UI 全流程、免费额度剩余 22/30、零付费边界。
- 三份报告副本位于 `桌面\环境配置\部署验收记录\`。

**2026-12 修订站**

12 月 14 日部署切换时，衣橱脚本短暂返回 404，随后两处域名均已复查通过。12 月 15 日五个主要页面在两种宽度下复测通过，真实问答显示来源，朗读返回有效 WAV。截图和报告见 `技术文档/验收证据`。

## 10. 维护建议

1. 提交前用真机（手机 + 移动网络）打开一次正式站，确认 3D 首屏可接受。
2. Aidge AccessKey 轮换后同步更新 Cloudflare Secret 并重新部署。
3. 运行资源由 Release 分发，Git 提交与 Pages 直接上传分别归档。
4. 若需中国大陆更稳定的访问，考虑自有域名 + 备案或对象存储 CDN（需另行授权与费用）。
