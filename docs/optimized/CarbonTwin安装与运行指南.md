# CarbonTwin 安装与运行指南

## 1. 环境

推荐 Node.js 24 LTS、npm 11。锁文件已更新，Wrangler 4.173.1 固定在开发依赖。Windows 浏览器测试默认使用 Edge；其他平台设置 `PLAYWRIGHT_CHANNEL` 为已安装的兼容浏览器通道。

## 2. 首次运行

进入 `代码规范/CarbonTwin项目源代码`，执行：

```powershell
npm ci
npm run assets:verify
npm run build
npm run preview
```

访问 http://127.0.0.1:8788 。安装失败时先核对 npm 镜像是否同步所需版本；必要时使用 `npm ci --registry=https://registry.npmjs.org`。本地开发为 `npm run dev -- --hostname 127.0.0.1 --port 3014`，它只用于页面开发。完整 API 在 Pages 预览中检查。

## 3. 资源恢复

从公开仓库首次安装时，先在 [Release](https://github.com/135790125qq/carbon-twin-optimized/releases/tag/v0.2.0) 下载运行资源，校验 ZIP 并按本节恢复，然后执行第 2 节。完整目录含 `public/`；250 个文件的实际总大小为 848722493 字节。`环境配置/runtime-assets.zip` 是同一份资源的离线包，SHA-256 见旁边的校验文件。先解压，再传入解压后的 public 路径：

```powershell
node scripts/restore-assets.mjs "D:/解压目录/public"
```

脚本对每项检查路径、大小与 SHA-256，只覆盖不匹配项；缺失时失败退出。不从旧站自动回退下载，也不把 node_modules、构建缓存或 API 密钥打入资源包。

## 4. 可选云服务

复制 `.env.example` 为 `.dev.vars`，仅在本地填写服务密钥。缺少凭据不影响静态构建与本地计算。正式项目的 Secrets 必须单独配置，旧项目的 Secrets 不会自动复制。详见《环境变量配置说明》。

## 5. 检查与常见问题

`npm run typecheck`、`npm run lint`、`npm run test:a1`、`npm run test:edge`、`npm run build`。

若提示缺少模型，先运行资源校验；若 8788 被占用，可使用 `npm run preview -- --port 8790`。模型首次加载会受设备和磁盘影响，不代表计算失效。MediaPipe 构建仍有第三方动态依赖警告；这不被当作本项目的零运行风险证明。

## 本地 AI 配置与重启（2026-12-13）

Wrangler Pages 本地服务读取源码根目录 .dev.vars；不会自动读取另一工程的 .env.local。当前电脑已接入原工程问答与语音配置，复制交付目录到其他电脑后需自行配置 DEEPSEEK_API_KEY、VOLCENGINE_TTS_API_KEY，不能从公开模板取得密钥。执行 npm run preview 会报告配置是否存在；实际请求才验证连通性。修改配置或重新构建后重新启动预览。127.0.0.1:8788 仅在当前电脑的预览进程运行期间可访问。

## 第 06 节高清素材（2026-12-13）

全部 public 现为 250 项，合计 848722493 字节。三张 WebP 和 sources.json 的大小、SHA-256 已更新，并同步运行资源副本；离线 ZIP 重建后逐项哈希核对通过，无重复条目。来源记录明确区分旧书房边景与本次 AI 辅助重绘。

已有克隆若保留旧版猫咪图，应使用本次运行资源目录恢复后重新构建；assets:verify 会检查不匹配，不能只更新代码而沿用旧图。


## 第 07 节建筑调节与第 08 节乳品四景（2026-12-13）

四景原稿使用合聚 API 网页生成，原始分辨率 1536×1024。四个环节各用一张 768×512 WebP。原稿与提示词在环境配置/素材原稿/乳品四景，来源登记在 public/media/dairy/sources.json。运行资源 250 项、848722493 字节，离线 ZIP 已逐项核对 SHA-256。
