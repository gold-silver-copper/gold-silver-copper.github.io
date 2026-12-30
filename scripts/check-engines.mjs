// The ways through the site in the engines of Safari and Firefox, on a desk and on a telephone, and of
// Chrome on a desk: check-home.mjs has its telephone, which is too slow here with its graphics emulated.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium, firefox, webkit } from 'playwright-core';

const base = 'http://127.0.0.1:8000/', wrong = [];
await mkdir('captures', { recursive: true });
for (const [engine, kind] of Object.entries({ webkit, firefox, chromium })) {
  const browser = await kind.launch(kind === chromium ? { channel: 'chrome' } : {});
  for (const [size, options] of Object.entries({
    desk: { viewport: { width: 1280, height: 800 } },
    // Firefox has no telephone to imitate here.
    phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, hasTouch: true, ...(engine === 'webkit' && { isMobile: true }) },
  })) {
    if (kind === chromium && size === 'phone') continue;
    const page = await browser.newPage(options), where = `${engine}, ${size}`;
    page.setDefaultTimeout(15000);
    page.on('pageerror', (e) => wrong.push(`${where}: ${e.message}`));
    await page.route('https://**', (r) => r.abort());
    const step = async (what, f) => { try { await f(); } catch (e) { wrong.push(`${where}, ${what}: ${e.message.split('\n')[0]}`); } };
    /** Whether the towel is that sign, stitch for stitch, or the flowers. */
    const sewn = (name) => page.waitForFunction(async (sign) => {
      const { weaveTowel } = await import('./needlework/towel.js?v=3');
      const mine = document.querySelector('.towel'), other = document.createElement('canvas'), loom = weaveTowel(other, 1995);
      loom.size(mine.width / 151); loom.sew(sign, true);
      return mine.toDataURL() === other.toDataURL();
    }, name, { polling: 200 });
    await page.goto(`${base}?seed=1995&trim=1`);
    await step('the title page', async () => {
      await page.locator('#home[data-seed]').waitFor();
      await page.evaluate(() => document.fonts.ready);
      const over = await page.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight]);
      assert.ok(over.every((v) => v <= 1), `too large by ${over}`);
      await page.screenshot({ path: `captures/${engine}-${size}.png` });
    });
    await step('the tour', async () => { await page.locator('#apps a.lit[data-sign=lantern]').waitFor(); await sewn('lantern'); });
    await step('a sign asked for', async () => {
      if (size === 'desk') await page.locator('#apps a[data-sign=chinarl]').hover(); else await page.locator('.towel').tap({ position: { x: 24, y: 24 } });
      await sewn(size === 'desk' ? 'chinarl' : 'gunfight');
      await page.screenshot({ path: `captures/${engine}-${size}-sign.png` });
    });
    await step('the candles', async () => {
      if (size === 'desk') await page.locator('.taper').first().click(); else await page.locator('.taper').first().tap();
      await page.locator('.taper[aria-pressed=true]').waitFor();
      await sewn(undefined);
      await page.locator('.taper').first().click();
      await page.locator('.taper[aria-pressed=false]').waitFor();
    });
    for (const [id, name] of [['grift', 'Grift'], ['linguistics', 'Linguistics'], ['ratatui', 'Ratatui']]) await step(`to ${name} and back`, async () => {
      await page.locator(`.profiles a[href="#${id}"]`).click();
      await page.locator(`#${id}`).waitFor();
      await page.waitForFunction((t) => document.title === t, `${name} ☦`);
      if (id === 'grift') {
        await page.locator('#repl-input').fill('(add 40 2)');
        await page.locator('#repl-form button').click();
        await page.locator('#repl-log .out').getByText('42').waitFor();
      }
      if (id === 'ratatui') {
        // Something of the terminal is drawn, whichever renderer it has.
        await page.frameLocator('#tui').locator('#app-root canvas').first().waitFor();
        await page.waitForTimeout(1500);
        await page.locator('#tui').screenshot({ path: `captures/${engine}-${size}-terminal.png` });
      }
      await page.goBack();
      await page.locator('#home').waitFor();
    });
    await step('the embroidery and back', async () => {
      await page.locator('#apps a[data-sign=embroidery]').click();
      await page.locator('#cloth-help button').first().waitFor();
      await page.waitForTimeout(2500);
      await page.screenshot({ path: `captures/${engine}-${size}-embroidery.png` });
      if (size === 'desk') {
        // By keyboard alone: a button of the guide that Tab has reached is pressed by Space and by Enter, once each, and keeps the focus.
        const palette = () => new URL(page.url()).searchParams.get('palette') ?? '0', focus = () => page.evaluate(() => document.activeElement?.dataset?.key ?? null);
        await page.evaluate(() => document.activeElement?.blur());
        for (let i = 0; i < 40 && await focus() !== 'p'; i++) await page.keyboard.press(engine === 'webkit' ? 'Alt+Tab' : 'Tab');
        assert.equal(await focus(), 'p', 'Tab reaches it');
        for (const [press, now] of [['Space', '1'], ['Enter', '2']]) {
          await page.keyboard.press(press);
          await page.waitForTimeout(200);
          assert.equal(palette(), now, `${press} presses it once`);
          assert.equal(await focus(), 'p', 'the focus stays');
        }
        // After a click the same key is the cloth's.
        await page.locator('#cloth-help [data-key=p]').click();
        await page.keyboard.press('Space');
        await page.locator('#cloth-hud.show').getByText('Paused').waitFor();
        assert.equal(palette(), '3', 'and presses nothing');
      }
      await page.locator('#stitches').click();
      await page.locator('#home[data-seed="1995"]').waitFor();
    });
    await step('a lost address', async () => { await page.goto(`${base}404.html`); await page.locator('#lost[style*="--twill"]').waitFor(); });
    await page.close();
  }
  await browser.close();
}
for (const w of wrong) console.log('ENGINE', w);
assert.deepEqual(wrong, []);
