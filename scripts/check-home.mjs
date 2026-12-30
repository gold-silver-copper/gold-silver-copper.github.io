import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const links = ['./lantern/', './gunfight/', './chinarl/', './szczja/app/index.html', './ruthenian/', './embroidery.html', './lab.html', '#archive'];
const browser = await chromium.launch({ channel: 'chrome' });
const base = 'http://127.0.0.1:8000/';
const offline = pathToFileURL(resolve('preview/index.html')).href;
await mkdir('captures', {recursive:true});
try {
  const page = await browser.newPage({ reducedMotion:'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('https://**', route => route.abort());
  page.setDefaultTimeout(10000);
  const home = page.locator('#home');
  const actions = page.locator('#apps a');
  async function open(url) {
    await page.goto(url);
    await page.locator('#home[data-seed]').waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => document.querySelector('.trim canvas').width !== 300);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    assert.equal(await home.locator('p, img, article, input, button, iframe').count(), 0);
    assert.equal(await page.locator('a[href*="gameta"]').count(),0);
    assert.ok(await page.evaluate(() => !performance.getEntriesByType('resource').some(r=>r.name.includes('/cloth.js'))));
  }
  const collect = () => page.evaluate(() => [...document.querySelectorAll('#home canvas')].map(c=>c.toDataURL()));
  for (const width of [320,360,430,481,720,768,960,1440]) {
    await page.setViewportSize({width,height:width===1440?900:800});
    await open(`${base}?seed=1995&trim=1`);
    await page.screenshot({path:`captures/home-${width}.png`,fullPage:true});
    assert.deepEqual(await actions.evaluateAll(all=>all.map(a=>a.getAttribute('href'))),links);
    for (const link of await actions.all()) {
      await page.keyboard.press('Tab');
      assert.ok(await link.evaluate(a => {
        const b=a.getBoundingClientRect();
        return document.activeElement === a && b.top < innerHeight/3 && a.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
      }));
    }
    assert.ok(await home.locator('.cloth').isVisible());
    assert.equal(await home.locator('.candle:visible').count(),2);
    assert.ok(await home.locator('.profiles a[href="https://github.com/gold-silver-copper"]').isVisible());
  }
  const first = await collect();
  await open(`${offline}?seed=1995&trim=1`);
  assert.ok(JSON.stringify(first) === JSON.stringify(await collect()),'preview matches served pixels');
  await page.setViewportSize({width:1280,height:800});
  for (let family=1;family<=10;family++) {
    await open(`${base}?seed=${1009*family}&trim=${family}`);
    assert.equal(await home.getAttribute('data-trim'),String(family));
    await page.screenshot({path:`captures/trim-${family}.jpg`,quality:92,fullPage:true});
  }
  const diversity = await page.evaluate(async () => {
    const { border }=await import('./needlework/borders.js');
    const { bookmark }=await import('./needlework/bookmark.js');
    const { weaveTowel }=await import('./needlework/towel.js');
    const towel=document.createElement('canvas'), ribbon=document.createElement('canvas');
    ribbon.width=59;ribbon.height=310;
    const trim=document.querySelector('.trim canvas');
    const trims=Array.from({length:10},()=>new Set()), bookmarks=new Set(), towels=new Set();
    for (let i=0;i<256;i++) {
      const seed=i*76543;
      bookmark(ribbon.getContext('2d'),seed);
      weaveTowel(towel,seed,true);
      bookmarks.add(ribbon.toDataURL()); towels.add(towel.toDataURL());
      if(i<40)for(let j=0;j<10;j++){
        border(trim,seed,j+1);
        trims[j].add(trim.toDataURL());
      }
    }
    return {bookmarks:bookmarks.size,towels:towels.size,trims:trims.map(set=>set.size)};
  });
  console.log('Distinct rendered designs:', JSON.stringify(diversity));
  assert.ok(diversity.bookmarks>=240 && diversity.towels>=240 && diversity.trims.every(n=>n>=10));
  await page.locator('#home a[href="#archive"]').click();
  await page.locator('#archive .analav').waitFor();
  await page.locator('#stitches').waitFor();
  await page.locator('nav [data-tab="grift"]').click();
  await page.locator('#grift').waitFor();
  await page.goBack(); await page.locator('#archive').waitFor();
  await page.goBack(); await home.waitFor();
  await page.locator('#home a[href="./lab.html"]').click();
  for(let n=1;n<=10;n++) {
    const id=String(n).padStart(2,'0');
    if(n>1)await page.locator('#lab select').selectOption(id);
    await page.locator(`body[data-ready="${id}"]`).waitFor();
  }
  await page.locator('#lab a').click();
  await home.waitFor();
  await page.locator('#home a[href="./embroidery.html"]').click();
  await page.locator('body.watching #fx:visible').waitFor();
  await page.keyboard.press('Escape');
  await home.waitFor();
  await writeFile('captures/measurements.json',JSON.stringify({diversity,errors},null,2));
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
