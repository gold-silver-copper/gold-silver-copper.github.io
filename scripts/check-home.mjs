import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const links = ['./lantern/', './gunfight/', './chinarl/', './szczja/app/index.html', './ruthenian/', '#archive'];
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const width of [320, 390, 768, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    page.on('pageerror', error => { throw error; });
    await page.route('https://**', route => route.abort());
    await page.goto('http://127.0.0.1:8000/?seed=1995');
    const home = page.locator('#home');
    const actions = page.locator('#apps a');
    await actions.first().waitFor();
    assert.deepEqual(await actions.evaluateAll(all => all.map(a => a.getAttribute('href'))), links);
    assert.equal(await page.locator('a[href*="gameta"], #home img, #home article').count(), 0);
    await page.evaluate(() => document.fonts.ready);
    await page.locator('#fx:visible').waitFor();
    await page.screenshot({ path: `preview/home-${width}.png` });
    await page.getByRole('button', { name: 'Star', exact: true }).click();
    assert.equal(await home.locator('.count').textContent(), '320 beads');
    await page.locator('#stitches').click();
    await page.locator('body.watching').waitFor();
    await page.keyboard.press('Escape');
    await home.waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const [first, ...others] = await actions.all();
    for (const link of [first, ...others]) {
      if (link === first) await link.focus(); else await page.keyboard.press('Tab');
      assert.ok(await link.evaluate(a => {
        const b = a.getBoundingClientRect();
        return document.activeElement === a && b.top < innerHeight / 3 && a.contains(document.elementFromPoint(b.x + b.width/2, b.y + b.height/2));
      }));
    }
    await page.keyboard.press('Enter');
    await page.locator('#archive .analav').waitFor();
    await page.locator('nav [data-tab="grift"]').click();
    await page.locator('#grift').waitFor();
    await page.goBack();
    await page.locator('#archive').waitFor();
    await page.goBack();
    await home.waitFor();
    assert.equal(await home.locator('canvas').count(), 1);
    await page.close();
  }
} finally {
  await browser.close();
}
