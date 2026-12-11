import { build } from 'esbuild';
await build({ entryPoints: ['lib/ai/edgeRuntime.ts'], outfile: 'functions/_lib/knowledge.mjs', bundle: true, platform: 'browser', format: 'esm', target: 'es2022', legalComments: 'none' });
console.log('Pages knowledge bundle generated from shared references, retrieval and calculations.');
