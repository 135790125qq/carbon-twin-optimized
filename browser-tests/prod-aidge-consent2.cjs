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
 await page.locator('input[type=checkbox]').check({force:true});
 for(let i=0;i<10;i++){
  await page.waitForTimeout(500);
  const s=await page.evaluate(()=>({t:Date.now(),checks:[...document.querySelectorAll('input[type=checkbox]')].map(c=>c.checked),disabled:[...document.querySelectorAll('button')].filter(b=>b.innerText.includes('确认并生成')).map(b=>b.disabled),connected:document.body.innerText.includes('CONNECTED'),camera:document.body.innerText.includes('LOCAL CAMERA'),privacy:document.body.innerText.includes('确认与隐私'),busy:document.body.innerText.includes('生成中'),photo:!!document.querySelector('img[alt="确认前的拍摄照片"]')}));
  console.log(JSON.stringify(s));
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
