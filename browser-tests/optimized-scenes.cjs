const { chromium } = require('@playwright/test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const base = process.env.CARBONTWIN_URL || 'http://127.0.0.1:8788';
const output = process.env.CARBONTWIN_TEST_OUTPUT || __dirname;
// Component evidence excludes fixed site navigation, which otherwise overlays tall captures.
const captureStyle = '.site-header,.story-progress,.story-progress-nav,.story-navigation,.chat-launcher,.magnetic-cursor{visibility:hidden!important}';

(async () => {
  const browser = await chromium.launch({ channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge', headless: true });
  const reports = [];
  fs.mkdirSync(output, { recursive: true });
  try {
    for (const width of [1440, 768, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 1000 } });
      const errors = [], failures = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('response', response => { if (/\/media\/(garden|building-comparison)\//.test(response.url()) && response.status() >= 400) failures.push(response.url()); });
      await page.goto(base + '/simulator/#eco-companion', { timeout: 90000 });
      const garden = page.locator('#eco-companion');
      const moods = [];
      for (const [mood, electricity, gasoline, file] of [['平衡', '180', '40', 'companion'], ['疲惫', '1000', '40', 'resting'], ['活力', '90', '10', 'lively'], ['平衡', '180', '40', 'companion']]) {
        await page.locator('#companion-electricity-number').fill(electricity);
        await page.locator('#companion-gasoline-number').fill(gasoline);
        await page.locator('#companion-gasoline-number').blur();
        await page.waitForFunction(m => document.querySelector('.garden-habitat')?.getAttribute('data-main-state') === m, mood);
        await page.waitForTimeout(650);
        const active = garden.locator('.garden-main-scene[data-active=true]');
        assert.equal(await active.count(), 1);
        assert.equal(await active.getAttribute('aria-hidden'), 'false');
        assert.match(await active.locator('img').getAttribute('src'), new RegExp('/' + file + '\\.webp'));
        assert.equal(await active.evaluate(e => getComputedStyle(e).opacity), '1');
        for (const other of await garden.locator('.garden-main-scene[data-active=false]').all()) assert.equal(await other.evaluate(e => getComputedStyle(e).opacity), '0');
        assert.equal(await active.locator('img').evaluate(e => e.complete && e.naturalWidth > 0), true);
        const resolution = await active.locator('img').evaluate(e => ({ width: e.naturalWidth, height: e.naturalHeight }));
        assert.deepEqual(resolution, { width: 1536, height: 1024 });
        assert.match(await active.locator('img').getAttribute('src'), /v=20261213-redraw/);
        await page.mouse.move(0, 0);
        await garden.locator('.garden-results').screenshot({ path: path.join(output, `scene-${width}-${file}.png`), style: captureStyle });
        moods.push({ mood, image: file, mainImageVisible: true, resolution });
      }
      const beforeTouch = await garden.locator('.garden-total strong').innerText();
      await garden.getByRole('button', { name: '轻触猫咪', exact: true }).click();
      await garden.getByText('已回应 1 次轻触', { exact: true }).waitFor();
      assert.equal(await garden.locator('.garden-total strong').innerText(), beforeTouch);
      await garden.getByRole('button', { name: '开启轻声回应', exact: true }).click();
      assert.equal(await garden.getByRole('button', { name: '静音', exact: true }).getAttribute('aria-pressed'), 'true');
      await garden.getByRole('button', { name: '轻触猫咪', exact: true }).click();
      await garden.getByText('已回应 2 次轻触', { exact: true }).waitFor();
      await garden.getByRole('button', { name: '静音', exact: true }).click();
      assert.equal(await garden.getByRole('button', { name: '开启轻声回应', exact: true }).getAttribute('aria-pressed'), 'false');
      await page.locator('#electricity-number').fill('450');
      await page.waitForFunction(() => document.querySelector('#companion-electricity-number')?.value === '450');
      await page.locator('#companion-electricity-number').fill('180');
      await page.waitForFunction(() => document.querySelector('#electricity-number')?.value === '180');
      await page.locator('#two-lives').scrollIntoViewIfNeeded();
      const buildings = page.locator('#two-lives');
      await page.mouse.move(0, 0);
      await buildings.locator('.building-illustrated').screenshot({ path: path.join(output, `buildings-${width}.png`), style: captureStyle });
      await buildings.getByRole('button', { name: '查看办公情景', exact: true }).click();
      assert.equal(await buildings.locator('.building-illustrated').getAttribute('data-view'), 'office');
      await buildings.getByRole('button', { name: '并排对照', exact: true }).click();
      await page.locator('#building-0-intensity').fill('100');
      assert.equal(await buildings.locator('[data-building=home] .building-intensity strong').innerText(), '100 kWh / m²·年');
      assert.equal(await buildings.locator('[data-building=home] .building-annual strong').innerText(), '5.31');
      await buildings.getByRole('button', { name: '按使用人数', exact: true }).click();
      assert.equal(await buildings.locator('.building-comparison').getAttribute('data-metric'), 'person');
      assert.match(await buildings.locator('.building-comparison').innerText(), /1326\.50/);
      assert.equal(await garden.locator('canvas').count(), 0);
      assert.equal(await buildings.locator('canvas').count(), 0);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2), false);
      assert.deepEqual(errors, []); assert.deepEqual(failures, []);
      reports.push({ width, moods, touch: true, touchPreservesCalculation: true, muteControl: true, sharedInputs: true, buildingSelection: true, buildingCalculations: true, overflow: false, errors, failures });
      await page.close();
    }
    // Reduced motion users see the same selected illustration without a transition.
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    await page.goto(base + '/simulator/');
    await page.locator('#companion-electricity-number').fill('1000');
    await page.locator('#companion-electricity-number').blur();
    await page.waitForFunction(() => document.querySelector('.garden-habitat')?.getAttribute('data-main-state') === '疲惫');
    const duration = await page.locator('.garden-main-scene[data-active=true]').evaluate(e => getComputedStyle(e).transitionDuration);
    assert.equal(duration, '0s');
    reports.push({ reducedMotion: true, selectedState: '疲惫', transitionDuration: duration });
    await page.close();
  } finally {
    fs.writeFileSync(path.join(output, 'scenes-report.json'), JSON.stringify(reports, null, 2));
    await browser.close();
    console.log(JSON.stringify(reports));
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
