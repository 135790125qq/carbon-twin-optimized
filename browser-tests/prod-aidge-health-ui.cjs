const { chromium } = require('@playwright/test');
(async()=>{
 const browser=await chromium.launch({headless:true});
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 const errors=[]; page.on('pageerror',e=>errors.push(e.message.slice(0,300)));
 await page.goto('https://carbontwin.pages.dev/workspace/',{waitUntil:'networkidle',timeout:90000});
 await page.waitForTimeout(1500);
 const text=await page.locator('body').innerText();
 const connected=text.includes('CONNECTED');
 const unavailable=text.includes('UNAVAILABLE');
 const snippet=text.match(/AIDGE AI TRY-ON[\s\S]{0,500}/)?.[0]||'';
 console.log(JSON.stringify({connected,unavailable,snippet,errors},null,1));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
