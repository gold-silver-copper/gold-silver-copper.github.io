import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const links = ['lantern/', 'gunfight/', 'chinarl/', 'szczja/app/index.html'];
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const width of [360, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    page.on('pageerror', error => { throw error; });
    await page.route('https://**', route => route.abort());
    await page.goto('http://127.0.0.1:8000/');
    const home = page.locator('#home');
    await home.waitFor();
    const actions = home.locator('.actions a');
    assert.deepEqual(await actions.evaluateAll(all => all.map(a => a.getAttribute('href'))),
      links.flatMap(path => [`./${path}`, `https://github.com/gold-silver-copper/${path.split('/')[0]}`]));
    await page.evaluate(async () => {
      await Promise.all([...document.images].map(image => image.decode()));
      await document.fonts.load('20px ChinaRL', '玩竹虎');
      await document.fonts.ready;
    });
    await page.locator('#fx:visible').waitFor();
    await page.screenshot({ path: `preview/home-${width}.png` });
    await page.locator('#stitches').click();
    await page.locator('body.watching').waitFor();
    await page.keyboard.press('Escape');
    await home.waitFor();
    await page.locator('#ison').focus();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    for (const link of await actions.all()) {
      // A disclosure inside the last entry adds a tab stop between the launch links.
      for (let n = 0; n < 8 && !await link.evaluate(a => document.activeElement === a); n++) await page.keyboard.press('Tab');
      assert.ok(await link.evaluate(a => document.activeElement === a));
    }
    await home.locator('summary').focus();
    await page.keyboard.press('Enter');
    await home.locator('code').waitFor();
    assert.ok(await home.evaluate(el => el.scrollWidth <= el.clientWidth));
    await page.locator('nav [data-tab="archive"]').click();
    await page.locator('#archive .analav').waitFor();
    await page.locator('nav [data-tab="grift"]').click();
    await page.locator('#grift').waitFor();
    await page.goBack();
    await page.locator('#archive').waitFor();
    await page.goBack();
    await home.waitFor();
    await page.close();
  }
} finally {
  await browser.close();
}
