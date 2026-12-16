# CarbonTwin 安装与运行指南

> 以下命令在项目根目录执行。依赖版本见 `package.json` 和 `package-lock.json`。

## 1. 获取源码

修订版可从本地交付目录或 GitHub 获取。原始压缩包仍可在 11 月交付材料中查阅。

- **源码目录**：`代码规范/CarbonTwin项目源代码/`（修订版，已带运行资源）
- **源码压缩包**：`桌面\代码规范\CarbonTwin项目源代码_正式比赛版.zip`（5.31 MB）
- **完整 Node 版**：`桌面\代码规范\CarbonTwin完整工程源码_Node开发版.zip`（1.84 MB，含 `app/api`）
- **GitHub 仓库**：https://github.com/135790125qq/carbon-twin-optimized

下文以 `D:\CarbonTwin-Rebuild` 为例。仓库克隆后，从 [运行资源](https://github.com/135790125qq/carbon-twin-optimized/releases/tag/v0.2.0) 下载 ZIP 和校验文件，解压并按第 3 节恢复。

## 2. 环境要求

| 项目 | 要求 |
|---|---|
| 操作系统 | Windows 10/11（工程在 Windows 上开发与验收；macOS/Linux 理论可行，未实测） |
| Node.js | **>= 20.9.0**（`package.json` engines）；历史部署实测 Node v22.23.4 / npm 10.9.9 |
| 包管理器 | npm（提供 `package-lock.json`） |
| 浏览器 | Chrome / Edge 等支持 WebGL 2 的现代浏览器 |
| 磁盘 | 完整运行约需 2 GB 以上（三维模型另计，原始资源约 12 GB） |
| 网络 | 首次安装依赖与加载三维资产需要网络；AI 功能需要能访问 DeepSeek、火山引擎、阿里云 |

修订版推荐 Node.js 24 LTS、npm 11，Wrangler 4.173.1 已列入开发依赖。检查版本：

```powershell
node -v
npm -v
```

## 3. 安装依赖

```powershell
Set-Location -LiteralPath 'D:\CarbonTwin-Rebuild'
npm ci
```

本地交付目录可以直接执行 `npm run assets:verify`。从仓库首次恢复时，在源码根目录执行下列命令，把示例目录替换为实际解压位置。

```powershell
node scripts/restore-assets.mjs "D:/解压目录/public"
npm run assets:verify
```

> 若网络较慢，可配置 npm 镜像后重试；不要删除 `package-lock.json`。`npm ci` 必须能完整安装 `package.json` 中的依赖。

## 4. 配置环境变量

首次使用 Pages 预览时，按需创建 `.dev.vars`。完整 Node 开发版读取 `.env.local`。

```powershell
if (!(Test-Path -LiteralPath '.dev.vars')) { Copy-Item -LiteralPath '.env.example' -Destination '.dev.vars' }
notepad.exe .dev.vars
```

- 只体验三维 / 学术档案 / 行为沙盘：**不需要填任何密钥**，保持空值即可。
- 体验 AI 对话：填 `DEEPSEEK_API_KEY`。
- 体验语音朗读：填 `VOLCENGINE_TTS_API_KEY`。
- 体验 AI 试衣：填 Aidge 四个变量（`AIDGE_ACCESS_KEY_ID`、`AIDGE_ACCESS_KEY_SECRET`、`AIDGE_REGION`、`AIDGE_OSS_BUCKET`）。
- 详细变量说明见 `环境变量配置说明.md`。

## 5. 启动开发环境

```powershell
npm run dev
```

- 默认访问地址：http://127.0.0.1:3000 （若端口被占用，Next.js 会自动选择下一个可用端口，以终端输出为准）
- `npm run dev` 用于开发页面。需一起验证服务端接口时，按第 6 节运行本地 Pages 预览。

## 6. 构建生产版本

```powershell
npm run build     # prebuild 自动执行 scripts/check-config.mjs 配置校验
npm run preview   # 默认 http://127.0.0.1:8788/
```

## 7. 执行现有测试

```powershell
npm run typecheck   # tsc --noEmit（strict）
npm run lint        # next lint --max-warnings 0
npm run test:a1     # 契约 / 数学 / 状态机 / Worker 测试
npm run test:edge   # 边缘问答接口
npm run test:tts    # 豆包 TTS 服务与浏览器语音测试（需配置密钥）
```

> 12 月 15 日复测中，52 项核心测试、10 项接口测试和 250 项资源校验均通过。

## 8. 构建正式静态比赛版（与线上一致）

正式网站采用静态导出 + Cloudflare Pages Functions。构建前需：

1. `next.config.mjs` 中包含 `output: 'export'`、`images.unoptimized: true`、`trailingSlash: true`（正式比赛版源码已包含）。
2. 保证 `out/` 作为输出目录。
3. 运行：

```powershell
npm run build
# 产物在 out\ 目录
```

正式部署过程见《Cloudflare Pages正式部署说明》。本地运行 `npm run preview` 可同时检查 `out/` 和 `/api/*`。关闭预览进程后，本机 8788 端口停止服务。

## 9. 三维资源与 WebGL 兼容问题处理

### 9.1 模型 404 / 场景空白

- 用 `npm run assets:verify` 核对模型、贴图和插画是否齐全。
- 检查网络面板：GLB 是否 200、MIME 是否为 `model/gltf-binary`。
- 大型 GLB（20–35 MB）首次加载较慢，等待加载指示结束；不要在加载中反复刷新。

### 9.2 WebGL 不可用

- 确认浏览器支持 WebGL 2：打开 https://get.webgl.org/webgl2/ 检查。
- Chrome 可尝试 `chrome://gpu` 查看硬件加速状态；更新显卡驱动，或关闭省电模式后重试。
- 页面在不可用时会显示降级提示，不会白屏崩溃。

### 9.3 移动端与性能

- 手机建议 Wi-Fi；单页三维资源可达 20–30 MB。
- 低端设备会自动选择移动端低细节模型；如仍卡顿，可切换到访客较少的页面或桌面浏览器体验。
- 12 月修订后，手机端咖啡馆只需点一次加载按钮。三种身份仍可在移动端切换人物动作。

### 9.4 缓存问题

- 三维模型使用版本化文件名与 `immutable` 长缓存，更新模型后版本号会变；若浏览器缓存了旧资源，可强制刷新（Ctrl+F5）。

## 10. AI 功能配置与验证

1. 在 `.dev.vars` 或 Cloudflare Secrets 中配置服务凭据。
2. 本地重新启动 `npm run preview`，线上修改配置后重新部署。
3. 验证（只读、避免消耗生成额度）：

```powershell
Invoke-RestMethod 'http://127.0.0.1:8788/api/ai/status'
Invoke-RestMethod 'http://127.0.0.1:8788/api/tryon/health'
```

4. 再在页面上打开 AI 助手发送一条短消息测试真实对话；自动朗读只在勾选后触发。

## 11. 常见问题（FAQ）

| 问题 | 原因与处理 |
|---|---|
| `npm ci` 失败 | 检查 Node 版本 >= 20.9.0、网络与 lock 文件完整性；不要改用 `npm install` 随意升级依赖 |
| 构建时报 Tailwind/PostCSS 配置错误 | 执行 `node scripts/check-config.mjs` 查看具体校验项（`prebuild` 已自动执行） |
| 页面能开但三维加载失败 | 多为 `public/models` 未补齐或资源被拦截，按第 9 节排查 |
| AI 返回“未配置” | 核对 `.dev.vars` 的位置和变量名，重新启动 Pages 预览 |
| 试衣无法生成 | 独立站尚未配置 Aidge 与 OSS，可查看本地检测与衣物展示 |
| 语音没有声音 | 浏览器自动播放策略要求用户交互；先点击页面再触发朗读；确认音量与静音状态 |
| 端口被占用 | Next.js 会自动换端口，或显式指定 `npm run dev -- -p 3001` |

## 12. 评委最小验证路径（3 分钟）

1. 打开 https://carbontwin-optimized.pages.dev/ 确认网站可访问。
2. 解压源码包，打开 `functions/api/chat.js`、`lib/emissions.ts`、`components/simulator/StoryChapters.tsx` 三处核对代码；
3. 阅读 `桌面\README文件\README.md` 与 `桌面\Git记录\CarbonTwin真实开发历程.md`；
4. 本地运行时先恢复资源，按第 2 至 6 节完成依赖安装、构建与预览。
