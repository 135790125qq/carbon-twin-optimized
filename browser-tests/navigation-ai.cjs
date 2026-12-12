const { chromium } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const base = process.env.CARBONTWIN_URL || 'http://127.0.0.1:8788';
const output = process.env.CARBONTWIN_TEST_OUTPUT || __dirname;
const live = process.env.CARBONTWIN_LIVE_AI === '1';

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const results = [];
  try {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const errors = [], requests = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('request', r => requests.push(r.url()));
      await page.goto(base + '/simulator/');
      await page.locator('.annual-readout').waitFor();
      await page.waitForTimeout(1200);
      assert.equal(await page.locator('#digital-room canvas').count(), 0, 'offscreen city must not allocate a canvas');
      assert.equal(await page.locator('.original-chart canvas').count(), 0, 'collapsed charts must not render');
      assert.ok(!requests.some(url => url.includes('/models/twin/')), 'offscreen city must not load its models');
      for (const [name, route] of [['学术档案', '/learn/'], ['探索', '/'], ['行为沙盘', '/simulator/']]) {
        await page.getByRole('navigation', { name: '主导航', exact: true }).getByRole('link', { name, exact: true }).click();
        await page.waitForURL(url => url.pathname === route);
        await page.locator('h1').first().waitFor();
      }
      await page.locator('.sakura-scene canvas[data-shader-ready=true]').first().waitFor({ timeout: 90000 });
      await page.waitForFunction(() => document.querySelector('#sakura-meeting .sakura-scene')?.getAttribute('data-ready') === 'true', null, { timeout: 90000 });
      await page.screenshot({ path: path.join(output, `navigation-${width}.png`) });
      await page.locator('.original-chart summary').click();
      await page.locator('.original-chart canvas').first().waitFor();
      await page.locator('.original-chart summary').click();
      await page.waitForFunction(() => !document.querySelector('.original-chart canvas'));
      // A later visit still loads the actual 3D city and retains its navigation controls.
      await page.locator('#digital-room').scrollIntoViewIfNeeded();
      await page.locator('#digital-room canvas').waitFor({ timeout: 90000 });
      await page.waitForFunction(() => document.querySelector('#digital-room .twin-canvas')?.getAttribute('data-ready') === 'true', null, { timeout: 90000 });
      await page.getByRole('navigation', { name: '主导航', exact: true }).getByRole('link', { name: '身份视角', exact: true }).click();
      const identity = page.locator('[data-character="student"]');
      await page.getByRole('button', { name: '选择身份：学生', exact: true }).click();
      await identity.locator('[data-avatar][data-ready=true] canvas').waitFor({ timeout: 90000 });
      assert.deepEqual(errors, []);
      results.push({ width, topNavigation: true, deferredCity: true, expandedChart: true, sakuraRendered: true, identity3D: true, errors });
      await page.close();
    }
    const page = await browser.newPage({ viewport: { width: 1440, height: 1100 } });
    await page.goto(base + '/search/');
    await page.getByRole('button', { name: '打开碳知识 AI 教练', exact: true }).click();
    if (live) {
      await page.getByRole('textbox', { name: '向碳知识教练提问' }).fill('Scope 2 购入电力的核算边界是什么？');
      await page.getByRole('button', { name: '发送问题', exact: true }).click();
      const answer = page.locator('.chat-message.assistant').last();
      await answer.locator('.chat-references').waitFor({ timeout: 65000 });
      assert.equal(await page.locator('.chat-error').count(), 0);
      await answer.getByRole('button', { name: '朗读回复', exact: true }).waitFor();
      await page.screenshot({ path: path.join(output, 'ai-live-answer.png') });
      const response = await page.request.post(base + '/api/tts', { data: { text: '你好，碳知识教练已经连接。' } });
      assert.equal(response.status(), 200);
      const audio = await response.body();
      assert.ok(audio.length > 44); assert.equal(audio.subarray(0, 4).toString(), 'RIFF');
      results.push({ liveProvider: true, knowledgeAnswer: true, citations: true, ttsStatus: 200, audioBytes: audio.length });
    }
    await page.route('**/api/chat', route => route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'AI 问答暂未配置，站内搜索、学术档案和碳排放计算仍可使用。' }) }));
    await page.getByRole('textbox', { name: '向碳知识教练提问' }).fill('Scope 2 购入电力');
    await page.getByRole('button', { name: '发送问题', exact: true }).click();
    await page.locator('.chat-error').filter({ hasText: '暂未配置' }).waitFor();
    await page.getByRole('textbox', { name: '向碳知识教练提问' }).fill('还可以继续输入');
    results.push({ simulatedMissingConfig: true, actionableError: true, inputUnlocked: true });
  } finally {
    await browser.close();
    fs.writeFileSync(path.join(output, 'navigation-ai-report.json'), JSON.stringify(results, null, 2));
    console.log(JSON.stringify(results));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
