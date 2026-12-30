import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const web = 'http://127.0.0.1:8000/demo.html';
const offline = pathToFileURL(resolve('preview/round-four.html')).href;
const destinations = ['./lantern/', './gunfight/', './chinarl/', './szczja/app/index.html', './ruthenian/', './embroidery.html', './lab.html', './#archive'];
const ids = Array.from({length:10}, (_,i) => String(i+1).padStart(2,'0'));
const browser = await chromium.launch({ channel: 'chrome' });
const results = [];
let originalMark, originalCloth;
async function sample(frame) {
  return frame.locator('main').evaluate(el => {
    const png = type => el.querySelector(`canvas.${type}`).toDataURL();
    const parts = [...el.querySelectorAll('canvas.mark, canvas.cloth, canvas.candle, canvas.knot')];
    const visible = parts.every(c => {
      const box = c.getBoundingClientRect();
      return box.width >= 9 && box.height >= 9 && box.right <= innerWidth + 1 && box.left >= -1;
    });
    return {mark:png('mark'),cloth:png('cloth'),visible, candles:el.querySelectorAll('canvas.candle').length};
  });
}
async function visit(width, height, motion) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: motion ? 'no-preference' : 'reduce', hasTouch: width===360 });
  page.setDefaultTimeout(20000);
  let errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('https://**', route => route.abort());
  const base = width === 1280 ? web : offline;
  await page.goto(`${base}?seed=1995#01`);
  const frame = page.frameLocator('#stage');
  if (base === web) originalMark = await page.evaluate(async () => {
    const {mount} = await import('./round3/04.js');
    const ref = document.createElement('main');
    mount(ref);
    return ref.querySelector('h1 canvas').toDataURL();
  });
  assert.equal(await page.locator('#fx').count(), 0);
  for (const id of ids) {
    const record = { id, width, errors };
    results.push(record);
    try {
      if (id !== '01') await page.getByRole('link',{name:'Next design'}).click();
      await frame.locator(`body[data-ready="${id}"]`).waitFor();
      const root = frame.locator('main');
      await root.evaluate(async () => { await document.fonts.ready; });
      await page.waitForTimeout(id === '01' ? 2500 : 300);
      await page.screenshot({path:`preview/${id}-${width}.jpg`,quality:93});
      if (motion) {
        const a = await page.screenshot();
        await page.waitForTimeout(750);
        const b = await page.screenshot();
        record.moved = !a.equals(b);
      }
      const snapshot = await sample(frame);
      if (!originalCloth) originalCloth = snapshot.cloth;
      assert.ok(snapshot.mark === originalMark, 'wordmark differs from round three 04');
      assert.ok(snapshot.cloth === originalCloth, 'seed is inconsistent across layouts');
      assert.equal(snapshot.candles,2, 'two candles');
      assert.ok(snapshot.visible, 'one or more ornaments outside the viewport');
      assert.ok(await root.locator('canvas.knot').isVisible());
      const layout = await root.evaluate(el => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        height: document.documentElement.scrollHeight,
        links: [...el.querySelectorAll('a:not([download])')].map(a => {
          const b=a.getBoundingClientRect();
          return { href:a.getAttribute('href').replace('https://mogy.la/','./').split('?')[0], label:a.innerText, top:Math.round(b.top),
            reachable:a.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)) };
        }),
      }));
      Object.assign(record,layout);
      assert.ok(layout.overflow <= 1, `overflow ${layout.overflow}`);
      assert.ok(!await root.locator('img, iframe, audio, video, input, button, textarea, #fx, a[href*="gameta"]').count());
      await root.locator('a').first().focus();
      const focused = new Set();
      for (let i=0;i<20 && focused.size<destinations.length;i++) {
        const href = await root.evaluate(() => document.activeElement.getAttribute('href')?.replace('https://mogy.la/','./').split('?')[0]);
        if (destinations.includes(href)) focused.add(href);
        if (focused.size<destinations.length) await page.keyboard.press('Tab');
      }
      for (const href of destinations) {
        const matching=layout.links.filter(a=>a.href===href);
        assert.equal(matching.length,1,href);
        if (destinations.indexOf(href) < 5) assert.ok(matching[0].top < height*.48 && matching[0].reachable, `not reachable at top: ${href}`);
        assert.ok(focused.has(href), `not keyboard reachable: ${href}`);
      }
    } catch (e) { errors.push(e.message.slice(0,500)); }
    console.log(id, width, record.moved, errors.slice(0,2));
    errors=[];
  }
  await page.getByRole('button',{name:'Reseed'}).click();
  await frame.locator('body[data-ready="10"]:not([data-seed="1995"])').waitFor();
  const fresh = await sample(frame);
  assert.ok(fresh.cloth !== originalCloth && fresh.mark === originalMark);
  await page.getByRole('link',{name:'Pin this pattern'}).click();
  await page.waitForURL(/seed=\d+#10$/);
  await frame.locator('body[data-ready="10"]').waitFor();
  assert.ok((await sample(frame)).cloth === fresh.cloth, 'pinned cloth does not reproduce');
  await page.close();
}
async function checkLab() {
  const page = await browser.newPage({viewport:{width:390,height:844}, reducedMotion:'reduce'});
  page.on('pageerror',e=>{throw e});
  for(const id of ids) {
    await page.goto(new URL(`lab.html?toy=${id}`,offline).href);
    await page.locator(`body[data-ready="${id}"]`).waitFor();
    assert.equal(await page.locator('#fx').count(),0);
    await page.screenshot({path:`preview/lab-${id}.jpg`});
  }
  await page.goto(new URL('embroidery.html?seed=1995&from=03',offline).href);
  await page.locator('body.watching #fx:visible').waitFor();
  await page.keyboard.press('Escape');
  await page.waitForURL('**/round-four.html?seed=1995#03');
  await page.close();
}
try {
  await visit(1280,800,false);
  await visit(360,800,false);
  await visit(960,650,true);
  await writeFile('preview/results.json',JSON.stringify(results,null,2));
  for (const width of [1280,360]) {
    const page = await browser.newPage({viewport:{width:width===1280 ? 1300 : 1200,height:900}});
    const panels = ids.map(id=>`<div><b>${id}</b><img src="${id}-${width}.jpg"></div>`).join('');
    await writeFile(`preview/sheet-${width}.html`, `<!doctype html><style>body{margin:0;display:grid;grid-template-columns:repeat(${width===1280 ? 2 : 5},1fr);background:#181717;color:white;font:20px monospace}div{padding:7px}img{display:block;width:100%}</style>${panels}`);
    await page.goto(new URL(`sheet-${width}.html`,offline).href);
    await page.screenshot({path:`preview/sheet-${width}.jpg`,fullPage:true,quality:95});
    await page.close();
  }
  await checkLab();
  assert.equal(results.filter(r=>r.errors.length).length,0,'see results.json');
} finally { await browser.close(); }
