const BASE=process.env.CARBONTWIN_URL || 'http://127.0.0.1:8788';
const {chromium}=require('@playwright/test');
const fs=require('fs'),assert=require('assert/strict');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});const rows=[];let page;
try{
page=await browser.newPage({viewport:{width:768,height:1024}});const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto(BASE+'/search/?q=Scope');await page.locator('#site-search').fill('zzzz_no_result');await page.locator('.site-search-empty').waitFor();await page.getByRole('button',{name:'清除条件，浏览全部内容 ↗'}).click();assert.ok(await page.locator('.site-search-result').count());assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);rows.push({test:'tablet-search-empty-reset',passed:true});
await page.goto(BASE+'/learn/');const save=page.getByRole('button',{name:/^收藏文献：/}).first();await save.waitFor();const name=await save.getAttribute('aria-label');await save.click();await page.getByRole('button',{name:'仅看收藏',exact:true}).click();await page.getByRole('button',{name:name.replace('收藏文献：','取消收藏：'),exact:true}).waitFor();await page.reload();await page.getByRole('button',{name:name.replace('收藏文献：','取消收藏：'),exact:true}).waitFor();rows.push({test:'reading-list-persists-after-reload',passed:true});
await page.goto(BASE+'/workspace/');await page.evaluate(()=>{navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('denied','NotAllowedError')}});await page.getByRole('button',{name:'打开摄像头',exact:true}).click();await page.getByText(/摄像头权限被拒绝/).waitFor();rows.push({test:'camera-denial-message',passed:true});
await page.close();page=await browser.newPage({viewport:{width:390,height:844}});page.on('pageerror',e=>errors.push(e.message));await page.goto(BASE+'/simulator/');const stage=page.locator('.scene-stage').first();await stage.scrollIntoViewIfNeeded();await page.waitForTimeout(1000);assert.equal(await stage.locator('canvas').count(),0);await stage.getByRole('button',{name:'加载三维场景',exact:true}).click();await stage.locator('canvas').waitFor({timeout:60000});rows.push({test:'mobile-scene-opt-in',passed:true,canvas:await stage.locator('canvas').count()});
assert.deepEqual(errors,[]);rows.push({test:'page-errors',errors});
}finally{fs.writeFileSync(__dirname+'/final-targeted-report.json',JSON.stringify(rows,null,2));await browser.close();console.log(JSON.stringify(rows));}
})().catch(e=>{console.error(e);process.exitCode=1});
