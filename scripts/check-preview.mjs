import { existsSync, readFileSync } from 'node:fs';

if (!existsSync(new URL('../out/index.html', import.meta.url))) {
  console.error('尚未生成网页，请先运行 npm run build，再启动预览。');
  process.exit(1);
}
// Never print values, copy credentials from another project, or include them in a build.
const file = new URL('../.dev.vars', import.meta.url);
const values = {};
if (existsSync(file)) for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
  const match = /^\s*([A-Z_][A-Z0-9_]*)\s*=\s*(.*?)\s*$/.exec(line);
  if (match) values[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2').trim();
}
for (const [key, label] of [['DEEPSEEK_API_KEY', 'AI 问答'], ['VOLCENGINE_TTS_API_KEY', '豆包语音']]) {
  console.log(`${label}：${values[key] || process.env[key] ? '已提供本地配置；实际可用性以请求结果为准。' : '未提供本地配置，请在源码目录 .dev.vars 中设置 ' + key + '。'}`);
}
