const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
(async () => {
 const browser = await chromium.launch({ channel: 'msedge', headless: true });
 const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
 const errors = [];page.on('pageerror',e=>errors.push(e.message));
 const base = process.env.CARBONTWIN_URL || 'http://127.0.0.1:8788';
 try {
  await page.goto(base + '/simulator/');
  await page.waitForFunction(()=>document.querySelector('#sakura-meeting .sakura-scene')?.getAttribute('data-ready')==='true'&&document.querySelector('#sakura-meeting canvas')?.getAttribute('data-shader-ready')==='true',null,{timeout:90000});
  const canvas=page.locator('#sakura-meeting canvas');
  assert.equal(await canvas.getAttribute('data-shader-ready'),'true');
  const supported=await canvas.evaluate(c=>{const gl=c.getContext('webgl2'),ext=gl?.getExtension('WEBGL_lose_context');if(!ext)return false;ext.loseContext();setTimeout(()=>ext.restoreContext(),350);return true;});
  assert.equal(supported,true);
  await page.waitForTimeout(500);
  await page.waitForFunction(()=>document.querySelector('#sakura-meeting .sakura-scene')?.getAttribute('data-ready')==='true'&&document.querySelector('#sakura-meeting canvas')?.getAttribute('data-shader-ready')==='true',null,{timeout:90000});
  for(const name of ['学术档案','行为沙盘','探索'])await page.getByRole('navigation',{name:'主导航',exact:true}).getByRole('link',{name,exact:true}).click();
  await page.waitForURL(u=>u.pathname==='/');await page.waitForTimeout(1500);
  assert.deepEqual(errors,[]);
  const result={reducedMotionRendered:true,contextRestored:true,rapidNavigation:true,errors};
  fs.writeFileSync(path.join(process.env.CARBONTWIN_TEST_OUTPUT||__dirname,'shader-lifecycle-report.json'),JSON.stringify(result,null,2));console.log(result);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
