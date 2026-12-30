import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { stat, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const web = 'http://127.0.0.1:8000/demo.html';
const offline = pathToFileURL(resolve('preview/ten.html')).href;
const destinations = ['./lantern/', './gunfight/', './chinarl/', './szczja/app/index.html', './ruthenian/', './#archive'];
const ids = Array.from({length: 10}, (_, i) => String(i + 1).padStart(2, '0'));
const browser = await chromium.launch({ channel: 'chrome' });
const results = [];
async function judge(id, width, height, motion) {
  const local = width === 360;
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: motion ? 'no-preference' : 'reduce', hasTouch: local });
  const record = { id, width, errors: [] };
  results.push(record);
  page.setDefaultTimeout(12000);
  page.on('pageerror', e => record.errors.push(e.message));
  await page.route('https://**', route => route.abort());
  try {
    await page.goto(`${local ? offline : web}?demo=${id}&view=canvas&seed=1995`);
    await page.locator('body[data-ready]').waitFor();
    await page.evaluate(() => document.fonts.ready);
    const sample = await page.evaluate(() => new Promise(resolve => {
      const times = [];
      function tick(t) {
        times.push(t);
        if (t - times[0] >= 1050) resolve(times); else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }));
    record.frames = sample.length;
    record.worstGap = Math.round(Math.max(...sample.slice(1).map((t,i) => t - sample[i])));
    const photo = `preview/${id}-${width}.jpg`;
    await page.screenshot({ path: photo, quality: 90 });
    if (motion) {
      // The cloth moves even under a static candidate. Measure the entry alone.
      const hideCloth = await page.addStyleTag({ content: '#fx {opacity:0!important}' });
      const a = await page.screenshot({ type: 'jpeg', quality: 90 });
      await page.waitForTimeout(650);
      const b = await page.screenshot({ type: 'jpeg', quality: 90 });
      await hideCloth.evaluate(el => el.remove());
      record.moved = !a.equals(b);
      assert.ok(record.moved, 'no visible motion');
    }
    const layout = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - innerWidth,
      height: document.documentElement.scrollHeight,
      links: [...document.querySelectorAll('main a')].map(a => {
        const box = a.getBoundingClientRect();
        return { href: a.getAttribute('href'), label: a.innerText, top: Math.round(box.top),
          reachable: a.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2)) };
      }),
    }));
    Object.assign(record,layout);
    assert.ok(layout.overflow <= 1, `overflow ${layout.overflow}`);
    assert.ok(!await page.locator('main img, main iframe, audio, video, a[href*="gameta"]').count());
    const cloth = page.locator('#fx');
    assert.ok(await cloth.isVisible());
    const targets = destinations.map(path => local ? new URL(path,'https://mogy.la/').href : path);
    const focused = new Set();
    for (let i = 0; i < 20 && focused.size < targets.length; i++) {
      await page.keyboard.press('Tab');
      const href = await page.evaluate(() => document.activeElement.getAttribute('href'));
      if (targets.includes(href)) focused.add(href);
    }
    for (const href of targets) {
      const matching = layout.links.filter(a => a.href === href);
      assert.equal(matching.length, 1, href);
      assert.ok(matching[0].top < height*.48 && matching[0].reachable, `not reachable at top: ${href}`);
      assert.ok(focused.has(href), `not keyboard reachable: ${href}`);
    }
    const controls = page.locator('main button:visible');
    record.controls = await controls.count();
    if (record.controls) {
      await controls.first().click({ timeout: 2000 });
      await page.waitForTimeout(200);
    }
    await page.locator('#stitches').click();
    await page.locator('body.watching').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('main').waitFor();
  } catch (e) { record.errors.push(e.message.slice(0,500)); }
  finally { await page.close(); }
  console.log(id, width, record.frames, record.worstGap, record.errors.slice(0,3));
}
try {
  for (const id of ids) {
    await judge(id,1280,800,false);
    await judge(id,360,800,false);
    await judge(id,960,650,true);
  }
  await writeFile('preview/results.json', JSON.stringify(results,null,2));
  for (const width of [1280,360]) {
    const page = await browser.newPage({viewport:{width:width===1280 ? 1300 : 1200,height:900}});
    const panels = ids.map(id => `<div><b>${id}</b><img src="${id}-${width}.jpg"></div>`).join('');
    await writeFile(`preview/sheet-${width}.html`, `<!doctype html><style>body{margin:0;display:grid;grid-template-columns:repeat(${width===1280 ? 2 : 5},1fr);background:#181717;color:white;font:20px monospace}div{padding:7px}img{display:block;width:100%}</style>${panels}`);
    await page.goto(new URL(`sheet-${width}.html`, offline).href);
    await page.screenshot({path:`preview/sheet-${width}.jpg`,fullPage:true,quality:95});
    await page.close();
  }
  console.log('Portable gallery bytes:', (await stat('preview/ten.html')).size);
  assert.equal(results.filter(r=>r.errors.length).length,0,'see results.json');
} finally { await browser.close(); }
