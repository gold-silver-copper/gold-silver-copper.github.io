import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const web = 'http://127.0.0.1:8000/demo.html';
const offline = pathToFileURL(resolve('preview/round-two.html')).href;
const destinations = ['./lantern/', './gunfight/', './chinarl/', './szczja/app/index.html', './ruthenian/', './#archive'];
const ids = Array.from({length:10}, (_,i) => String(i+1).padStart(2,'0'));
const browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
const results = [];
async function visit(width, height, motion) {
  const page = await browser.newPage({ viewport: { width, height }, reducedMotion: motion ? 'no-preference' : 'reduce', hasTouch: width===360 });
  page.setDefaultTimeout(20000);
  let errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('https://**', route => route.abort());
  const base = width === 1280 ? web : offline;
  await page.goto(`${base}?seed=1995#01`);
  const frame = page.frameLocator('#stage');
  const canvas = await page.waitForSelector('#fx:visible');
  await page.waitForFunction(() => document.querySelector('#fx').width !== 300);
  console.log('Renderer', width, await page.evaluate(() => document.querySelector('#fx').getContext('webgl2') ? 'WebGL2' : 'Canvas 2D'));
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
      assert.ok(await canvas.evaluate(el => el.isConnected), 'the background was replaced');
      if (motion) {
        // Record the accent independently from the moving fabric, not as a pass condition.
        const hide = await page.addStyleTag({content:'#fx{opacity:0!important}'});
        const a = await page.screenshot();
        await page.waitForTimeout(750);
        const b = await page.screenshot();
        await hide.evaluate(el => el.remove());
        record.moved = !a.equals(b);
      }
      const layout = await root.evaluate(el => ({
        overflow: document.documentElement.scrollWidth - innerWidth,
        height: document.documentElement.scrollHeight,
        links: [...el.querySelectorAll('a:not([download])')].map(a => {
          const b=a.getBoundingClientRect();
          return { href:a.getAttribute('href'), label:a.innerText, top:Math.round(b.top),
            reachable:a.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)) };
        }),
      }));
      Object.assign(record,layout);
      assert.ok(layout.overflow <= 1, `overflow ${layout.overflow}`);
      assert.ok(!await root.locator('img, iframe, audio, video, a[href*="gameta"]').count());
      await root.locator('a').first().focus();
      const focused = new Set();
      for (let i=0;i<20 && focused.size<destinations.length;i++) {
        const href = await root.evaluate(() => document.activeElement.getAttribute('href'));
        if (destinations.includes(href)) focused.add(href);
        if (focused.size<destinations.length) await page.keyboard.press('Tab');
      }
      for (const href of destinations) {
        const matching=layout.links.filter(a=>a.href===href);
        assert.equal(matching.length,1,href);
        assert.ok(matching[0].top < height*.48 && matching[0].reachable, `not reachable at top: ${href}`);
        assert.ok(focused.has(href), `not keyboard reachable: ${href}`);
      }
      const controls=root.locator('button:visible');
      record.controls=await controls.count();
      if (record.controls) await controls.first().click({timeout:3500});
      await page.locator('#stitches').click();
      await page.locator('body.watching').waitFor();
      await page.keyboard.press('Escape');
      await root.waitFor();
    } catch (e) { errors.push(e.message.slice(0,500)); }
    console.log(id, width, record.moved, errors.slice(0,2));
    errors=[];
  }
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
  assert.equal(results.filter(r=>r.errors.length).length,0,'see results.json');
} finally { await browser.close(); }
