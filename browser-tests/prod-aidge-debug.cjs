const { chromium } = require('@playwright/test');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-video-capture='+process.env.FAKE_Y4M]});
 const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
 await page.goto('https://carbontwin.pages.dev/workspace/',{waitUntil:'domcontentloaded',timeout:90000});
 await page.waitForFunction(()=>document.body.innerText.includes('AIDGE AI TRY-ON')&&document.body.innerText.includes('CONNECTED'),{timeout:30000});
 await page.getByRole('button',{name:'打开摄像头',exact:true}).click();
 await page.waitForFunction(()=>{const v=document.querySelector('video');return v&&v.videoWidth>0&&!v.paused},{timeout:30000});
 await page.waitForFunction(()=>document.body.innerText.includes('BODY CHECK PASSED'),{timeout:45000});
 await page.getByRole('button',{name:'拍摄照片（10 秒）',exact:true}).click();
 await page.waitForFunction(()=>document.body.innerText.includes('确认与隐私'),{timeout:30000});
 const before=await page.evaluate(()=>({boxes:[...document.querySelectorAll('input[type=checkbox]')].map((c,i)=>({i,checked:c.checked,visible:c.getBoundingClientRect().width>0,label:c.parentElement?.innerText?.slice(0,100)})),buttons:[...document.querySelectorAll('button')].filter(b=>b.innerText.includes('确认并生成')).map(b=>({disabled:b.disabled,text:b.innerText}))}));
 await page.locator('input[type=checkbox]').check();
 await page.waitForTimeout(1000);
 const after=await page.evaluate(()=>({boxes:[...document.querySelectorAll('input[type=checkbox]')].map((c,i)=>({i,checked:c.checked,visible:c.getBoundingClientRect().width>0,label:c.parentElement?.innerText?.slice(0,100)})),buttons:[...document.querySelectorAll('button')].filter(b=>b.innerText.includes('确认并生成')).map(b=>({disabled:b.disabled,text:b.innerText})),connected:document.body.innerText.includes('CONNECTED')}));
 console.log(JSON.stringify({before,after},null,1));
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
