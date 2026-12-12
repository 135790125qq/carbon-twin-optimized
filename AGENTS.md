<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## CarbonTwin 交付同步要求（用户明确要求）

每次修改功能、界面、计算或服务行为，都要同步更新对应说明，不能只改代码或在聊天中说明。

- 技术文档 Markdown 和 PDF、README、架构及代码结构中的相关描述。
- 测试与验收记录、最新截图，以及更新记录；区分本次实测和历史基线结果。
- 新增或修改资源时，同步 sources.json、SHA-256 清单、环境配置中的运行资源和离线 ZIP。
- 提交后更新外层 Git记录；保留原历史，不改原站、原仓库或原两个材料目录。

外层交付目录为源码根目录的上两级；说明文件按原有“代码规范／环境配置／技术文档／README文件／Git记录／托管平台”结构归档。技术文档 PDF 可由外层“技术文档/生成技术文档.py”重新生成，生成后须检查排版并同步 docs/optimized。
