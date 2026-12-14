# Cloudflare Pages 独立部署说明

## 1. 正式站点

生产项目为 `carbontwin-optimized`，分支为 `main`。[打开正式站点](https://carbontwin-optimized.pages.dev/)

## 2. 更新站点

在源码目录恢复运行资源，执行以下命令。Wrangler 使用现有账号直接上传静态导出目录和 Pages Functions。仅推送 Git 提交不会触发此流程。

```powershell
npm ci
npm run assets:verify
npm run build
npm run deploy
```

## 3. 服务与校验

问答和朗读凭据保存在独立项目的生产 Secrets。可以用 /api/ai/status 检查配置，再通过页面发送知识问题并朗读验证。试衣服务状态见 /api/tryon/health。Aidge 与 OSS 尚未配置。

## 4. 部署记录

2026-12-14 首次生产部署 c2a3e5fe-3295-45eb-8cf2-55ee5f0d7847 对应应用提交 2699ff0。最终生产部署 e503f369-fa9a-48ea-9bfe-0c8e5fe9f975 对应应用提交 30b5c77。部署完成后，在正式域名重新打开各页面，确认页面引用的新脚本也已可取。
