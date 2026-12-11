import { readFile, stat, copyFile, mkdir } from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const source = process.argv[2] ? path.resolve(process.argv[2]) : path.resolve(root, '../../环境配置/运行资源/public');
const { files } = JSON.parse(await readFile(path.join(root, 'assets-manifest.json'), 'utf8'));
async function matches(file, row) {
  try {
    if ((await stat(file)).size !== row.bytes) return false;
    const hash = createHash('sha256');
    for await (const chunk of createReadStream(file)) hash.update(chunk);
    return hash.digest('hex') === row.sha256;
  } catch { return false; }
}
let copied = 0, valid = 0;
const missing = [];
for (const row of files) {
  const relative = row.path.replace(/^\//, '');
  if (relative.split('/').some(part => part === '..' || part === '.') || path.isAbsolute(relative) || relative.includes(':') || relative.includes('\\')) throw new Error('Invalid resource path');
  const target = path.join(root, 'public', relative);
  if (await matches(target, row)) { valid++; continue; }
  const original = path.join(source, relative);
  if (!await matches(original, row)) { missing.push(relative); continue; }
  await mkdir(path.dirname(target), { recursive: true });
  await copyFile(original, target); copied++;
}
console.log(`Resources: ${valid} verified, ${copied} restored, ${missing.length} missing or mismatched.`);
if (missing.length) {
  console.error(missing.join('\n'));
  console.error('Extract runtime-assets.zip, then run: node scripts/restore-assets.mjs "<extracted directory>/public"');
  process.exitCode = 1;
}
