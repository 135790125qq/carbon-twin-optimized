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
 const state=async(label)=>console.log(label,JSON.stringify(await page.evaluate(()=>({checked:document.querySelector('input[type=checkbox]').checked,disabled:[...document.querySelectorAll('button')].find(b=>b.innerText.includes('确认并生成'))?.disabled}))));
 await state('initial');
 // label click
 await page.getByText(/我已阅读并同意/).click();
 await page.waitForTimeout(300); await state('label300');
 await page.waitForTimeout(1200); await state('label1500');
 // if unchecked, keyboard
 if(!(await page.locator('input[type=checkbox]').isChecked())){
   await page.locator('input[type=checkbox]').focus();
   await page.keyboard.press('Space');
   await page.waitForTimeout(300); await state('space300');
   await page.waitForTimeout(1200); await state('space1500');
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
