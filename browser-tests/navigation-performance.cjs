const { chromium } = require('@playwright/test');
const fs = require('node:fs');
const base = process.env.CARBONTWIN_URL || 'http://127.0.0.1:8788';
(async () => {
 const browser = await chromium.launch({channel:'msedge',headless:true});
 const page = await browser.newPage({viewport:{width:1440,height:900}});
 await page.addInitScript(() => {window.__tasks=[];new PerformanceObserver(list=>window.__tasks.push(...list.getEntries().map(e=>({start:e.startTime,duration:e.duration})))).observe({type:'longtask',buffered:true});});
 const requests=[];page.on('request',r=>requests.push(r.url()));
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base + '/simulator/#eco-companion',{waitUntil:'domcontentloaded'});
 await page.locator('.garden-habitat').waitFor();await page.waitForTimeout(4000);
 const results=[];
 for (const [label,pathname,selector] of [['学术档案','/learn/','.learn-page'],['探索','/','main'],['行为沙盘','/simulator/','.simulator-page'],['学术档案','/learn/','.learn-page']]) {
   const before=await page.evaluate(()=>performance.now()), offset=requests.length;
   await page.getByRole('navigation',{name:'主导航',exact:true}).getByRole('link',{name:label,exact:true}).click();
   await page.waitForURL(u=>u.pathname===pathname,{timeout:90000});
   await page.locator('h1').first().waitFor();
   const visible=await page.evaluate(()=>performance.now());
   await page.waitForTimeout(2500);
   results.push({label,visibleMs:Math.round(visible-before),...await page.evaluate(t=>{const tasks=window.__tasks.filter(x=>x.start>=t);return {longTasks:tasks.length,longTaskMs:Math.round(tasks.reduce((s,x)=>s+x.duration,0)),maxTaskMs:Math.round(Math.max(0,...tasks.map(x=>x.duration))) }},before),requests:requests.slice(offset).filter(u=>/models|environments|.js/.test(u)).map(u=>u.replace(base,''))});
 }
 fs.writeFileSync(process.argv[2] || __dirname + '/navigation-performance-report.json',JSON.stringify({results,errors},null,2));
 console.log(JSON.stringify({results:results.map(({requests,...r})=>({...r,requests:requests.length})),errors}));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
