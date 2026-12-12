const {chromium}=require('@playwright/test');
const fs=require('fs');const assert=require('assert/strict');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});const rows=[];
try{for(const width of [1440,390]){
const page=await browser.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});const errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.goto((process.env.CARBONTWIN_URL||'http://127.0.0.1:3014')+'/simulator/#eco-companion',{timeout:90000});const section=page.locator('#eco-companion');await section.scrollIntoViewIfNeeded();await page.waitForTimeout(1200);
await page.locator('.garden-total strong').getByText('2.95',{exact:true}).waitFor();await section.screenshot({path:__dirname+`/garden-${width}.png`});
await section.getByRole('button',{name:'轻触猫咪',exact:true}).click();await page.getByText('已回应 1 次轻触',{exact:true}).waitFor();
await page.locator('#companion-electricity-number').fill('90');await page.locator('#companion-electricity-number').blur();await page.waitForFunction(()=>document.querySelector('.garden-total strong')?.textContent==='2.38');
await page.locator('#companion-electricity-number').fill('9000');await page.locator('#companion-electricity-number').blur();await page.waitForFunction(()=>document.querySelector('#eco-companion')?.getAttribute('data-companion-state')==='疲惫');
await page.locator('#companion-electricity-number').fill('-1');await page.getByText('请输入 0—10,000 之间的数值；当前计算保持不变。',{exact:true}).waitFor();await page.locator('#companion-electricity-number').blur();
assert.equal(await page.locator('#companion-electricity-number').inputValue(),'9000');
await page.locator('#companion-electricity-number').fill('0');await page.locator('#companion-gasoline-number').fill('0');await page.locator('.garden-food > summary').click();await page.locator('#companion-beef-number').fill('0');await page.locator('#companion-beef-number').blur();await page.waitForFunction(()=>document.querySelector('.garden-total strong')?.textContent==='0.00');assert.equal(await section.getAttribute('data-companion-state'),'活力');
assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),false);assert.equal(await section.locator('canvas').count(),0);assert.deepEqual(errors,[]);
rows.push({width,passed:true,checked:['default-result','touch','input-update','fatigued-state','invalid-input','zero-result','lively-state','overflow','no-canvas'],errors});await page.close();}
}finally{fs.writeFileSync(__dirname+'/garden-check.json',JSON.stringify(rows,null,2));await browser.close();console.log(JSON.stringify(rows));}})().catch(e=>{console.error(e);process.exitCode=1});
