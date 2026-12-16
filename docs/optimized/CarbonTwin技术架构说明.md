# CarbonTwin 技术架构说明

> 本文档面向评委与后续维护者，说明 CarbonTwin 的工程结构、渲染链路、数据流、AI 服务边界与部署形态。所有版本号与路径均来自真实工程文件。

## 1. 总体架构

CarbonTwin 是“静态页面 + 三维渲染 + 服务端 AI 接口”的混合架构：

```
浏览器
 ├─ Next.js 14 App Router 页面（静态导出）
 │   ├─ app/            页面路由与布局
 │   ├─ components/     可复用 UI 与三维组件
 │   └─ lib/            业务逻辑、数据、计算、状态、服务端工具
 ├─ WebGL 渲染（Three.js r187 + React Three Fiber 8）
 │   ├─ 城市 / 粒子 / 建筑 / 角色 / 室内场景
 │   └─ GLB 模型 + HDR 环境 + CSS 玻璃拟态视觉系统
 ├─ 交互插画（生态伙伴、两种生活、牧场来信）
 ├─ 浏览器本地能力
 │   ├─ MediaPipe Pose Landmarker（人体关键点）
 │   ├─ Web Speech API（语音识别）
 │   └─ WebAudio / 音频播放
 └─ /api/*  → Cloudflare Pages Functions
     ├─ /api/chat        DeepSeek 对话（SSE 流）
     ├─ /api/tts         豆包 Seed-TTS 2.0 语音合成
     ├─ /api/ai/status   AI 服务配置状态（不含密钥）
     └─ /api/tryon/*     Aidge AI 虚拟试衣
```

部署形态：**Cloudflare Pages**（免费计划）。页面静态导出到 `out/`，上传后由 Cloudflare 全球边缘分发；`functions/` 目录中的 Pages Functions 提供 Node 式服务端能力；密钥保存在 Cloudflare 加密 Secrets 中。

## 2. 目录结构与职责

```
app/                      页面路由（App Router）
├─ page.tsx               首页：探索 / 身份 / 学术入口
├─ layout.tsx             全局布局、字体、元数据
├─ learn/                 学术档案
├─ simulator/             行为沙盘（十章叙事）
├─ workspace/             服装与 AI 虚拟试衣
├─ city-studies/          建筑与城市研究
├─ citylight/             光之塔研究页与实验页
├─ tts-audition/          豆包语音试听
└─ search/                站内搜索（静态版降级说明页）

components/
├─ 3d/                    62 个三维组件：城市、粒子、角色、建筑、室内、相机
├─ simulator/             沙盘章节、活动量控件、对比场景、图表、报告导出
├─ AcademicArchive.tsx    学术档案主界面
├─ AIChatWindow.tsx       AI 助手弹窗
├─ SpeechControls.tsx     语音设置与播放控制
├─ ServiceStatus.tsx      真实 AI 服务状态展示
└─ *.css                  视觉系统（玻璃拟态、版式、主题）

lib/
├─ emissions.ts           排放计算核心（公式 + 因子 + 校验）
├─ knowledge*.ts          碳知识条目与 Scope 说明
├─ references.ts          学术引用库
├─ activitySchema.ts      活动量 Schema 与校验
├─ core/                  状态机、Worker、Simulator 引擎
├─ experience/            空间、相机、场景导航、性能
├─ visuals/               粒子、材质、角色、城市几何
├─ hooks/                 聊天、语音、试衣、学习记录等 hooks
├─ ai/                    AI 动作合同、证据、检索、角色提示词
└─ server/                服务端限流、脱敏、豆包 TTS、Decart 账户

functions/                Cloudflare Pages Functions（正式站 AI 接口）
├─ api/chat.js            DeepSeek 对话
├─ api/tts.js             豆包语音合成
├─ api/ai/status.js       AI 配置状态
├─ api/tryon/generate.js  Aidge 试衣
└─ _lib/aidge.js          Aidge + OSS 签名与生命周期管理

__tests__/                契约、状态机、数学、数据层测试
browser-tests/            Playwright 浏览器验收脚本
scripts/                  构建检查、测试与三维资产制作脚本
public/                   静态资源（模型、贴图、字体、视频、音频、MediaPipe）
```

## 3. 渲染与性能

- **三维渲染**：Three.js r187 + React Three Fiber 8 + drei + postprocessing；角色、城市、建筑、室内均为 GLB 资产，按页面按需加载。
- **粒子系统**：首页粒子城市从数据粒子聚合成树木、场地与建筑，采用实例化与低细节 LOD 控制 draw call。
- **性能策略**：
  - 角色资产按设备与视口选择 desktop / mobile 不同 LOD；
  - `/_next/static/` 使用长期缓存，`/models/` 按当前 `_headers` 缓存一天；
  - 面板/场景离屏后暂停动画与渲染；
  - `prefers-reduced-motion` 下减弱动效。
- **视觉系统**：Tailwind CSS 3 + 自定义 CSS 变量主题；三种身份切换时通过 CSS 变量改变全局色板与语气。

12 月修订后，首页城市、身份人物和咖啡馆继续使用 WebGL。进入沙盘时异步编译樱花着色器，数字城市接近视口后才加载，折叠图表展开后才创建画布。手机用户在第 05 章点击加载后，内层场景直接接受这次选择。

全站鼠标外圈跟随到位、交互背景衰减结束后，各自停止申请动画帧。12 月 15 日在同一电脑的 Edge 搜索页测量，静止 1 秒内两项写入由各 146 次降至 0 次。移动指针、调节滑杆和从资料入口打开问答均能唤醒相应反馈。

## 4. 数据流：从滑杆到结果

```
用户拖动活动量
   ↓
lib/core/SimulatorEngine + zustand store（校验输入）
   ↓
lib/emissions.ts：calculateEmissions(input)
   ↓  E = Σ(AD × EF)，输出年度 / 累计 / 分部门
components/simulator/EmissionChart + 场景组件同步更新
   ↓
报告导出（jsPDF / html2canvas）与 AI 页面上下文
```

- **确定性科学计算**：由 `lib/emissions.ts` 的纯函数完成，输入不合法时抛出 `TypeError`/`RangeError`，结果结构有运行时校验（`isEmissionResult`）。
- **AI 不参与计算**：AI 只读取同样的因子与结果做解释；页面数据以计算层为准。

第 06 章根据比值切换猫咪主图。将当前年度估算量除以默认情景的年度估算量。比值小于 0.6 时显示活力，大于 2.3 时显示疲惫，其余显示平衡。第 07 章按面积乘用电强度计算年用电量，再乘电力因子，分别除以面积或人数。第 08 章切换工序时更新插画、说明与来源，数量和损耗仍由原控件决定。

## 5. AI 服务链路

### 5.1 DeepSeek 对话

```
浏览器 POST /api/chat（消息、角色、页面上下文）
 → Pages Function 校验输入，检索已核验文献并附上共用计算摘要
 → DeepSeek 增量返回正文 → 页面显示生成进度
 → 结束时核对引文与结构 → 允许保存建议或朗读
```

- 系统提示词要求：证据不足时明确“待核验”，不得虚构引用；动作必须是 `{"type":"NONE"}`。
- 失败日志对密钥做 `[REDACTED]` 脱敏；错误状态映射为中文提示。

### 5.2 豆包语音

```
浏览器 POST /api/tts（文本、音色、语速）
 → Function：长度/频率/并发限制 → openspeech.bytedance.com v3
 → audio/wav（24 kHz）→ 浏览器播放器（暂停/停止/重播/音量）
```

### 5.3 Aidge 试衣

```
浏览器摄像头 → MediaPipe 本地检测 → 10 秒采集 → 用户同意
 → POST /api/tryon/generate（图片 + garmentId）
 → Function：校验 MIME/大小 → OSS 私有桶临时上传（15 分钟预签名）
 → Aidge API（ACS3-HMAC-SHA256 签名）→ 返回结果 URL
 → 生成完成后尽力删除 OSS 临时对象
```

11 月原站完成过这条链路的验收。12 月独立站缺少 Aidge 与 OSS 配置，当前仅有本地检测和服务状态提示。

## 6. 安全与密钥管理

| 措施 | 实现 |
|---|---|
| 密钥只在服务端 | Cloudflare Pages Settings → Variables and Secrets（Encrypted） |
| 禁止客户端密钥 | 全工程唯一 `NEXT_PUBLIC_` 变量为非敏感角色版本号 |
| 发布目录扫描 | `sk-`、AccessKey、私钥、密钥赋值 0 命中 |
| 请求体限制 | Chat ≤120 KB、TTS ≤20 KB / 2500 字 |
| 限流 | Chat 约 12 次/分钟/IP；TTS 8 次/分钟、并发 ≤2；单实例内存态 |
| 超时 | Chat 50 s、TTS 60 s、试衣按平台请求时限 |
| 动作白名单 | AI 回复动作强制 `NONE`，不可修改站点/数据 |
| 隐私 | 摄像头画面本地处理；照片仅临时上传并在生成后删除；不自动录音 |
| 安全响应头 | Pages `_headers` 配置 `X-Content-Type-Options`、`Referrer-Policy`、`X-Frame-Options` |

> 已知风险：Aidge AccessKey 曾在一次本地调试输出中临时可见，验收报告建议轮换。请在阿里云 RAM 控制台轮换后同步更新 Cloudflare Secret。

## 7. 部署与版本

- 构建：`npm run build` 先生成问答运行数据，再静态导出到 `out/`。
- 部署：修订版执行 `npm run deploy`，目标为 `carbontwin-optimized`。
- 资源：运行清单共 250 项，最大单文件 25444628 字节，低于 Pages 的 25 MiB 限制。
- 大模型处理：11 个超过 25 MiB 的角色 GLB 仅在发布副本做 KHR_mesh_quantization + 纹理压缩，原始资产零改动
- 版本标签：生产部署 ID 见 `托管平台\CarbonTwin正式网站地址.txt`

## 8. 使用限制与验证范围

1. **站内搜索**：原静态版只显示提示，12 月恢复站内检索、查询链接和重置。
2. **问答引用**：原接口等待完整回答，现按增量显示。校验编号只能确定来源是否在本次检索集合中。
3. **试衣服务**：新站已接通 Aidge 与私有 OSS，黑色 T 恤生成已实测。
4. **真机未完整验收**：真实手机摄像头、移动网络速度未由开发者在真机复测。
5. **中国大陆访问速度**：`*.pages.dev` 在部分网络下可能较慢；三维资源单页可达 20–30 MB。
6. **无 SLA**：Cloudflare 免费计划无 SLA；平台级故障不可控。
