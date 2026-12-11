const BASE=process.env.CARBONTWIN_URL || 'http://127.0.0.1:8788';
const {chromium}=require('@playwright/test');
const {pathToFileURL}=require('url');const fs=require('fs'),assert=require('assert/strict');
const R=require('path').resolve(__dirname,'..');
(async()=>{const {onRequestPost}=await import(pathToFileURL(R+'/functions/api/chat.js'));const browser=await chromium.launch({channel:'msedge',headless:true});const rows=[];
try{for(const valid of [true,false]){
const page=await browser.newPage({viewport:{width:1440,height:960}});let tts=0;page.on('request',r=>{if(r.url().includes('/api/tts'))tts++});
await page.route('**/api/chat',async route=>{
const original=globalThis.fetch;globalThis.fetch=async()=>new Response('data: '+JSON.stringify({choices:[{delta:{content:JSON.stringify({speech:valid?'购入电力需要先界定核算边界。[1]':'没有可核对的引用。[99]',action:{type:'NONE'},question:''})}}]})+'\n\ndata: [DONE]\n\n');
try{const response=await onRequestPost({request:new Request('https://example.test/api/chat',{method:'POST',headers:{'Content-Type':'application/json','cf-connecting-ip':String(valid)},body:route.request().postData()}),env:{DEEPSEEK_API_KEY:'test-placeholder'}});await route.fulfill({status:response.status,headers:Object.fromEntries(response.headers),body:await response.text()});}finally{globalThis.fetch=original}
});
await page.goto(BASE+'/search/');await page.locator('button[aria-controls="ai-chat-panel"]').click();await page.getByRole('textbox',{name:'向碳知识教练提问'}).fill('Scope 2 购入电力');await page.getByRole('button',{name:'发送问题',exact:true}).click();
const response=page.locator('.chat-message.assistant').last();await response.waitFor();await page.getByRole('button',{name:'发送问题',exact:true}).waitFor();
if(valid){await response.locator('.chat-references').waitFor();assert.equal(await response.getByRole('button',{name:'朗读回复',exact:true}).count(),1);assert.match(await response.innerText(),/当前沙盘计算/);}else{await page.locator('.chat-error').waitFor();assert.equal(await response.locator('.chat-references').count(),0);assert.equal(await response.getByRole('button',{name:'朗读回复',exact:true}).count(),0);}
assert.equal(tts,0);rows.push({test:valid?'valid-citations-and-calculation':'invalid-citation-blocks-reading',mockProvider:true,passed:true,ttsRequests:tts});await page.screenshot({path:__dirname+`/chat-${valid?'valid':'invalid'}.png`});await page.close();}
}finally{fs.writeFileSync(__dirname+'/chat-ui-report.json',JSON.stringify(rows,null,2));await browser.close();console.log(JSON.stringify(rows));}})().catch(e=>{console.error(e);process.exitCode=1});
