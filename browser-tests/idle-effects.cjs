const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

(async () => {
  const base = process.env.CARBONTWIN_URL || 'http://127.0.0.1:8788';
  const output = process.env.CARBONTWIN_TEST_OUTPUT || __dirname;
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge' });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(base + '/search/');
    await page.waitForSelector('body.custom-cursor');
    await page.evaluate(() => {
      const ring = document.querySelector('.cursor-ring');
      const atmosphere = document.querySelector('.interaction-atmosphere');
      const counts = window.effectWrites = { ring: 0, atmosphere: 0 };
      Object.defineProperty(ring.style, 'transform', {
        get() { return this.getPropertyValue('transform'); },
        set(value) { counts.ring++; this.setProperty('transform', value); }
      });
      new MutationObserver(records => { counts.atmosphere += records.length; })
        .observe(atmosphere, { attributes: true, attributeFilter: ['data-speed'] });
    });
    await page.mouse.move(180, 240);
    await page.mouse.move(480, 300, { steps: 8 });
    await page.waitForFunction(() => window.effectWrites.ring > 0 && window.effectWrites.atmosphere > 0);
    await page.waitForFunction(() => Number(document.querySelector('.interaction-atmosphere').dataset.speed) === 0);
    await page.waitForTimeout(1800);
    const before = await page.evaluate(() => ({ ...window.effectWrites }));
    await page.waitForTimeout(1000);
    const after = await page.evaluate(() => ({ ...window.effectWrites }));
    const idle = { ring: after.ring - before.ring, atmosphere: after.atmosphere - before.atmosphere };
    await page.getByRole('navigation', { name: '主导航', exact: true }).getByRole('link', { name: '探索', exact: true }).hover();
    await page.waitForSelector('.cursor-ring.is-hovered', { state: 'visible' });
    await page.waitForFunction(n => window.effectWrites.ring > n, after.ring);
    await page.screenshot({ path: path.join(output, 'navigation-hover.png') });
    if (!process.env.CARBONTWIN_BASELINE) {
      await page.evaluate(() => {
        const slider = document.createElement('input');
        slider.type = 'range';
        document.body.append(slider);
        slider.dispatchEvent(new Event('input', { bubbles: true }));
        slider.remove();
      });
      await page.waitForFunction(() => Number(document.querySelector('.interaction-atmosphere').dataset.speed) > 0);
      await page.waitForFunction(() => document.querySelector('.interaction-atmosphere').style.getPropertyValue('--speed') === '0');
      await page.evaluate(() => window.dispatchEvent(new CustomEvent('carbon-ask-evidence', { detail: 'Scope 2' })));
      await page.waitForFunction(() => Number(document.querySelector('.interaction-atmosphere').dataset.speed) > 0);
      await page.getByRole('button', { name: '关闭 AI 聊天窗' }).click();
    }
    await page.getByRole('button', { name: '减弱动效' }).click();
    await page.waitForFunction(() => !document.body.classList.contains('custom-cursor'));
    const result = { base, idleWindowMs: 1000, idle, hoverResumes: true, reducedMotion: true };
    fs.writeFileSync(path.join(output, 'idle-effects.json'), JSON.stringify(result, null, 2));
    console.log(result);
    if (!process.env.CARBONTWIN_BASELINE) assert.deepEqual(idle, { ring: 0, atmosphere: 0 });
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
