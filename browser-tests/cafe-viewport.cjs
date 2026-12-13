const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const output = process.env.CARBONTWIN_TEST_OUTPUT || __dirname;
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge' });
  const results = [];
  try {
    for (const width of [1516, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 850 } });
      await page.goto((process.env.CARBONTWIN_URL || 'http://127.0.0.1:8788') + '/simulator/#coffee-time');
      const cafe = page.locator('#coffee-time');
      const frame = cafe.locator('.story-wide-scene');
      await frame.scrollIntoViewIfNeeded();
      if (width < 768) {
        await frame.locator('.scene-lightweight button').click();
        await frame.locator('.scene-stage').getByRole('button', { name: '加载三维场景' }).click();
      }
      await frame.locator('.scene-stage[data-mode="3d"] canvas').waitFor({ timeout: 60000 });
      const dimensions = await frame.evaluate(el => {
        const canvas = el.querySelector('canvas');
        return [el.clientWidth, el.clientHeight, canvas.clientWidth, canvas.clientHeight];
      });
      assert.deepEqual(dimensions.slice(0, 2), dimensions.slice(2));
      assert.ok(dimensions[1] > 300);
      await frame.screenshot({ path: path.join(output, 'cafe-' + width + '.png'),
        style: '.site-header,.story-progress,.chat-launcher,.magnetic-cursor{visibility:hidden!important}' });
      const machine = cafe.locator('.story-device-grid button').first();
      const initial = await machine.getAttribute('aria-pressed');
      const total = await cafe.locator('.story-live-strip').innerText();
      await machine.click();
      await frame.scrollIntoViewIfNeeded();
      await frame.locator('.machine-label').filter({ hasText: initial === 'true' ? 'ESPRESSO / OFF' : 'ESPRESSO / ON' }).waitFor();
      assert.notEqual(await cafe.locator('.story-live-strip').innerText(), total);
      results.push({ width, dimensions, machineToggle: true });
      await page.close();
    }
    fs.writeFileSync(path.join(output, 'report.json'), JSON.stringify(results, null, 2));
    console.log(results);
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
