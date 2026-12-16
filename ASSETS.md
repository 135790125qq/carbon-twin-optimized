# CarbonTwin 源码与资源完整性说明

## 1. 实际清单

`assets-manifest.json` 列出 `public` 下的 250 个文件，共 848722493 字节，包括模型、插画、字体、音频和部署配置。

## 2. 恢复和校验

从 [v0.2.0 发布页](https://github.com/135790125qq/carbon-twin-optimized/releases/tag/v0.2.0) 下载 `runtime-assets.zip` 和 `runtime-assets.sha256`。核对校验值后解压，在仓库根目录执行以下命令。请把示例路径换成解压后的 `public` 目录。

```powershell
node scripts/restore-assets.mjs "D:/解压目录/public"
npm run assets:verify
```

## 3. 源码与历史

原版源码归档于 `37979ca`。12 月的首个修订 e3a60ba 直接接在 37979ca 之后。安装步骤见 [README 第 08 章](README.md#08-安装与运行指南)。

## 4. 分发

运行资源随 Release 分发，项目依赖通过 `npm ci` 安装。各项素材的来源见 [第三方资源及许可证说明](THIRD_PARTY_LICENSES.md) 和相应目录的 `sources.json`。

## 第 06 节资源更新（2026-12-13）

全部 public 现为 250 项，合计 848722493 字节。三张 WebP 和 sources.json 的大小、SHA-256 已更新，并同步运行资源副本；离线 ZIP 重建后逐项哈希核对通过，无重复条目。来源记录明确区分旧书房边景与本次 AI 辅助重绘。

高清 PNG 原稿和提示词另存于环境配置/素材原稿/生态伙伴高清重绘，不作为 public 运行资源加载。


## 第 07 节建筑调节与第 08 节乳品四景（2026-12-13）

四景原稿使用合聚 API 网页生成，原始分辨率 1536×1024。四个环节各用一张 768×512 WebP。原稿与提示词在环境配置/素材原稿/乳品四景，来源登记在 public/media/dairy/sources.json。运行资源 250 项、848722493 字节，离线 ZIP 已逐项核对 SHA-256。
