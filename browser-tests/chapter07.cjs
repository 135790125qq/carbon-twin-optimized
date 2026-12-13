const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.CARBONTWIN_URL || 'http://127.0.0.1:8788';
const output = process.env.CARBONTWIN_TEST_OUTPUT || __dirname;
const captureStyle = '.site-header,.story-progress,.chat-launcher,.cursor-ring,.cursor-dot{visibility:hidden!important}';
(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const results = [];
  fs.mkdirSync(output, { recursive: true });
  try {
    for (const width of [1440, 768, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 1000 } });
      const errors = [], failures = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('response', r => { if (/building-comparison/.test(r.url()) && r.status() >= 400) failures.push(r.url()); });
      await page.goto(base + '/simulator/#two-lives');
      const section = page.locator('#two-lives');
      await section.scrollIntoViewIfNeeded();
      const difference = section.locator('[data-difference-value]');
      await page.waitForFunction(() => document.querySelector('#two-lives [data-difference-value]')?.textContent === '+71.63');
      const home = section.locator('[data-building=home]'), office = section.locator('[data-building=office]');
      assert.equal(await home.locator('.building-annual strong').innerText(), '2.39');
      assert.equal(await office.locator('.building-annual strong').innerText(), '57.30');
      await section.locator('.building-reference').screenshot({ path: path.join(output, `chapter07-${width}.png`), style: captureStyle });
      await office.locator('img').click();
      assert.equal(await section.locator('.building-illustrated').getAttribute('data-view'), 'office');
      await home.locator('img').click();
      assert.equal(await section.locator('[data-building-control=home]').getAttribute('data-selected'), 'true');
      // Upper CTA selects and focuses the matching lower slider.
      await section.getByRole('button', { name: '调整办公参数', exact: true }).click();
      assert.equal(await page.evaluate(() => document.activeElement.id), 'building-1-intensity');
      assert.equal(await section.locator('.building-illustrated').getAttribute('data-view'), 'office');
      // Lower inputs update upper cards and the normalized summary in the same render.
      await page.locator('#building-0-intensity').fill('100');
      assert.equal(await home.locator('.building-annual strong').innerText(), '5.31');
      assert.equal(await difference.innerText(), '+42.45');
      assert.equal(await section.locator('.building-illustrated').getAttribute('data-view'), 'home');
      await section.getByRole('button', { name: '按使用人数', exact: true }).click();
      assert.equal(await difference.innerText(), '+583.66');
      assert.match(await section.locator('.building-comparison').innerText(), /1326\.50/);
      await page.locator('#building-1-people').fill('60');
      assert.equal(await difference.innerText(), '-371.42');
      assert.match(await section.locator('.building-difference-ratio').innerText(), /低 28\.0%/);
      // Equal scenarios produce a real zero; max inputs remain finite and unclipped.
      await page.locator('#building-1-area').fill('100');
      await page.locator('#building-1-people').fill('4');
      await page.locator('#building-1-intensity').fill('100');
      assert.equal(await difference.innerText(), '0.00');
      assert.match(await section.locator('.building-difference-ratio').innerText(), /相同/);
      await page.locator('#building-1-area').fill('2000');
      await page.locator('#building-1-intensity').fill('350');
      assert.equal(await office.locator('.building-annual strong').innerText(), '371.42');
      await section.getByRole('button', { name: '查看住宅情景', exact: true }).click();
      assert.equal(await section.locator('[data-building-control=home]').getAttribute('data-selected'), 'true');
      await section.getByRole('button', { name: '并排对照', exact: true }).click();
      assert.equal(await section.locator('.building-illustrated').getAttribute('data-view'), 'both');
      await section.getByRole('button', { name: '继续调整情景', exact: true }).click();
      assert.equal(await page.evaluate(() => document.activeElement.id), 'building-0-intensity');
      // Saved parameters and selected normalization survive a reload.
      await page.waitForTimeout(150);
      await page.reload();
      await page.waitForFunction(() => document.querySelector('#building-1-intensity')?.value === '350');
      assert.equal(await page.locator('#building-1-area').inputValue(), '2000');
      assert.equal(await section.locator('.building-comparison').getAttribute('data-metric'), 'person');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2), false);
      assert.deepEqual(errors, []); assert.deepEqual(failures, []);
      await section.getByRole('link', { name: '了解核算方法', exact: true }).click();
      assert.equal(new URL(page.url()).hash, '#building-method');
      assert.equal(await section.locator('.story-next').getAttribute('href'), '#pasture-letter');
      results.push({ width, linkedControls: true, selection: true, normalization: true, negativeAndZero: true, maximumInputs: true, persistence: true, methodsLink: true, nextChapter: true, noOverflow: true, errors, failures });
      await page.close();
    }
  } finally {
    await browser.close();
    fs.writeFileSync(path.join(output, 'chapter07-report.json'), JSON.stringify(results, null, 2));
    console.log(JSON.stringify(results));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
