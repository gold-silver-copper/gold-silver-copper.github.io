import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const width of [360, 1280]) {
    const page = await browser.newPage({ viewport: { width, height: 800 }, reducedMotion: 'reduce' });
    await page.route('https://**', route => route.abort());
    await page.goto('http://127.0.0.1:8000/');
    const projects = page.locator('#home .projects');
    await projects.waitFor();
    assert.deepEqual(await projects.locator('dt a').evaluateAll(links => links.map(a => a.getAttribute('href'))), [
      './lantern/', './chinarl/', 'https://github.com/gold-silver-copper/szczja#the-application',
      'https://github.com/gold-silver-copper/gunfight',
    ]);
    await projects.locator('summary').click();
    await projects.locator('code').waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.ok(await projects.evaluate(el => el.scrollWidth <= el.clientWidth));
    await page.locator('nav [data-tab="grift"]').click();
    await page.locator('#grift').waitFor();
    await page.goBack();
    await projects.waitFor();
    await page.close();
  }
} finally {
  await browser.close();
}
