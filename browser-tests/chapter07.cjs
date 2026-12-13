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
      page.on('response', r => { if (/building-comparison|media\/dairy/.test(r.url()) && r.status() >= 400) failures.push(r.url()); });
      await page.goto(base + '/simulator/#two-lives');
      const section = page.locator('#two-lives');
      await section.scrollIntoViewIfNeeded();
      const difference = section.locator('[data-difference-value]');
      await page.waitForFunction(() => document.querySelector('#two-lives [data-difference-value]')?.textContent === '+71.63');
      const home = section.locator('[data-building=home]'), office = section.locator('[data-building=office]');
      assert.equal(await home.locator('.building-annual strong').innerText(), '2.39');
      assert.equal(await office.locator('.building-annual strong').innerText(), '57.30');
      await section.locator('.building-lab').screenshot({ path: path.join(output, `chapter07-${width}.png`), style: captureStyle });
      const art = home.locator('.building-miniature img');
      const oldScale = await art.evaluate(el => el.style.transform);
      await page.locator('#building-0-area').fill('500');
      assert.notEqual(await art.evaluate(el => el.style.transform), oldScale);
      await page.locator('#building-0-area').fill('100');
      await page.locator('#building-0-people').fill('100');
      assert.equal(await home.locator('.building-occupants i[data-lit=true]').count(), 10);
      await page.locator('#building-0-people').fill('4');
      const oldLight = await art.evaluate(el => el.style.filter);
      await page.locator('#building-0-intensity').fill('100');
      assert.notEqual(await art.evaluate(el => el.style.filter), oldLight);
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
      assert.equal(await home.getAttribute('data-selected'), 'true');
      await section.getByRole('button', { name: '并排对照', exact: true }).click();
      assert.equal(await section.locator('.building-illustrated').getAttribute('data-view'), 'both');
      // Saved parameters and selected normalization survive a reload.
      await page.waitForTimeout(150);
      await page.reload();
      await page.waitForFunction(() => document.querySelector('#building-1-intensity')?.value === '350');
      assert.equal(await page.locator('#building-1-area').inputValue(), '2000');
      assert.equal(await section.locator('.building-comparison').getAttribute('data-metric'), 'person');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2), false);
      assert.deepEqual(errors, []); assert.deepEqual(failures, []);
      const milk = page.locator('#pasture-letter');
      for (const [i, name] of ['farm', 'plant', 'cold', 'kitchen'].entries()) {
        const nav = i % 2 ? '.milk-stages button' : '.dairy-atlas button';
        await milk.locator(nav).nth(i).click();
        const image = milk.locator('figure img');
        await image.evaluate(el => el.decode());
        assert.match(await image.getAttribute('src'), new RegExp(name + '\\.webp'));
        assert.equal(await milk.locator('.milk-stages button').nth(i).getAttribute('aria-pressed'), 'true');
        assert.equal(await milk.locator('.dairy-atlas button').nth(i).getAttribute('aria-pressed'), 'true');
        if (i === 1) await milk.locator('.story-split').screenshot({ path: path.join(output, 'processing-' + width + '.png'), style: captureStyle });
      }
      await milk.locator('#milk-consumption').fill('7');
      await milk.locator('#milk-loss').fill('30');
      assert.match(await milk.locator('.story-live-strip strong').innerText(), /10\.00/);
      await page.reload();
      await page.waitForFunction(() => document.querySelector('#pasture-letter')?.dataset.milkStage === '3');
      assert.equal(await milk.locator('#milk-loss').inputValue(), '30');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2), false);
      assert.deepEqual(errors, []); assert.deepEqual(failures, []);
      assert.equal(await section.locator('.story-next').getAttribute('href'), '#pasture-letter');
      results.push({ width, linkedControls: true, selection: true, normalization: true, negativeAndZero: true, maximumInputs: true, persistence: true, buildingAppearance: true, milkStages: 4, milkCalculation: true, nextChapter: true, noOverflow: true, errors, failures });
      await page.close();
    }
  } finally {
    await browser.close();
    fs.writeFileSync(path.join(output, 'chapter07-report.json'), JSON.stringify(results, null, 2));
    console.log(JSON.stringify(results));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
