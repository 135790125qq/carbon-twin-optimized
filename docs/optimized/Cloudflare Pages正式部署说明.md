# Cloudflare Pages 独立部署说明

## 1. 当前状态

未登录 Cloudflare，尚未创建新项目。原项目 `carbontwin` 与原站不作修改。新项目目标名 `carbontwin-optimized`，重名时使用 `carbontwin-optimized-20261212`。下述命令是待执行步骤，不是发布记录。

## 2. 新项目发布

在源码根目录执行：

```powershell
npx wrangler login
npx wrangler whoami
npx wrangler pages project create carbontwin-optimized --production-branch main
npm run assets:verify
npm run build
npm run deploy
```

如果使用后缀名称，先同步 `wrangler.toml`、`package.json` 的 deploy 命令、`.env.example` 与 `PUBLIC_SITE_URL`，再构建和部署。必须确认当前是新项目名。仓库独立创建，避免把优化提交推向 upstream。

## 3. 服务与校验

新项目不会继承原项目密钥。在项目设置中添加需要的 Secrets；重新部署后检查 `/api/ai/status`、`/api/tryon/health`，再验证一次真实问答、语音与试衣。仅配置状态为 true 不算调用成功。

正式验收至少包含首页三个身份、手机模型操作、搜索查询、沙盘参数与报告下载、引用打开、错误和停止生成。`out/` 所有单文件低于 Pages 25 MiB 限制；Functions 仅匹配 `/api/*`。

## 4. 回退与记录

独立项目可回退到其先前部署。保留 Cloudflare 部署 ID、实际地址和 Git 提交号；完成后更新《仓库访问与版本说明》及两个地址文本。不要把构建时使用的预期域名当成有效链接。
