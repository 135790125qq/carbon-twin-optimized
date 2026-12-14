const BASE=process.env.CARBONTWIN_URL || 'http://127.0.0.1:8788';
const {chromium}=require('@playwright/test');
const fs=require('fs');
const output=process.env.CARBONTWIN_TEST_OUTPUT || __dirname;
fs.mkdirSync(output,{recursive:true});
const base=(process.env.CARBONTWIN_URL || 'http://127.0.0.1:8788');
(async()=>{const browser=await chromium.launch({channel:'msedge',headless:true});const reports=[];
for(const width of [1440,390]){const page=await browser.newPage({viewport:{width,height:width===390?844:960},reducedMotion:'reduce'});const errors=[],bad=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)bad.push({url:r.url(),status:r.status()})});
for(const route of ['/search/?q=Scope','/simulator/','/learn/','/workspace/','/']){
await page.goto(base+route,{waitUntil:'domcontentloaded',timeout:60000});await page.waitForTimeout(2000);
if(route.includes('search')){await page.locator('#site-search').waitFor();if(await page.locator('#site-search').inputValue()!=='Scope')throw new Error('search query lost');if(await page.locator('.site-search-result').count()===0)throw new Error('search empty');}
if(route==='/simulator/'){
 for(const id of ['eco-companion','two-lives','pasture-letter']){await page.locator('#'+id).scrollIntoViewIfNeeded();await page.waitForTimeout(700);await page.locator('#'+id).screenshot({path:output+`/new-${width}-${id}.png`});if(await page.locator('#'+id+' canvas').count())throw new Error('Auxiliary canvas still mounted');}
 await page.locator('.garden-pet').click();if(!(await page.locator('#eco-companion').innerText()).includes('已回应 1 次轻触'))throw new Error('companion interaction');
 await page.getByRole('button',{name:'按使用人数',exact:true}).click();if(await page.locator('.building-comparison').getAttribute('data-metric')!=='person')throw new Error('comparison metric');
 await page.locator('.dairy-atlas button').nth(2).click();if(await page.locator('#pasture-letter').getAttribute('data-milk-stage')!=='2')throw new Error('milk stage');
}
await page.screenshot({path:output+`/new-${width}-${route.split('/')[1].split('?')[0]||'home'}.png`});
reports.push({width,route,overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2),errors:errors.splice(0),bad:bad.splice(0)});console.log(JSON.stringify(reports.at(-1)));
}
await page.close();}
fs.writeFileSync(output+'/browser-report.json',JSON.stringify(reports,null,2));await browser.close();if(reports.some(r=>r.overflow||r.errors.length||r.bad.length))throw Error('Page checks failed; see browser-report.json');})().catch(e=>{console.error(e);process.exitCode=1});
