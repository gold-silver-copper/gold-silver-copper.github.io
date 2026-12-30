import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const links = ['./lantern/', './gunfight/', './chinarl/', 'https://szczja.mogy.la/', './ruthenian/', './embroidery.html'];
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
    assert.equal(await home.locator('p, img, article, input, button:not(.taper), iframe').count(), 0);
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
    for (const href of ['#grift','#linguistics','#ratatui','https://github.com/gold-silver-copper']) assert.ok(await home.locator(`.profiles a[href="${href}"]`).isVisible());
  }
  const phone = await browser.newPage({isMobile:true,hasTouch:true,deviceScaleFactor:2,reducedMotion:'reduce'});
  phone.on('pageerror', error => errors.push(error.message));
  await phone.route('https://**', route => route.abort());
  const sizes = [[320,568], [360,640], [390,844], [430,932], [768,1024], [820,1180], [568,320], [844,390]];
  for (const [width,height] of sizes) {
    await phone.setViewportSize({width,height});
    await phone.goto(`${base}?trim=1&seed=1995`);
    await phone.locator('#home[data-trim]').waitFor();
    await phone.evaluate(() => document.fonts.ready);
    await phone.screenshot({path:`captures/touch-${width}.png`, fullPage:true});
    const issues = await phone.evaluate(() => {
      const report = [];
      const towel = document.querySelector('.towel'), shown = towel.getBoundingClientRect().width * devicePixelRatio;
      if (towel.width % 151 || Math.abs(shown - towel.width) > .5) report.push(`towel ${towel.width} drawn as ${shown}`);
      const area = el => el.getBoundingClientRect();
      for (const a of document.querySelectorAll('#home a, #home button')) {
        const b = area(a);
        if (b.width < 44 || b.height < 44 || !a.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2))) report.push(a.textContent.trim()||a.title);
      }
      for (const el of document.querySelectorAll('#home .cloth, #home .towel')) {
        const b = area(el);
        if (Math.abs(b.x+b.width/2-innerWidth/2)>1) report.push(el.className);
      }
      if (document.documentElement.scrollWidth>innerWidth || document.documentElement.scrollHeight>innerHeight+1) report.push('overflow');
      return report;
    });
    console.log('Touch layout:',width,height,issues);
    errors.push(...issues.map(issue=>`${width}x${height}: ${issue}`));
  }
  // Nothing is cut off in any window, of a laptop, a tablet held either way, or one made narrow.
  const cut = [];
  for (const [width,height] of [[901,541],[1024,600],[1280,600],[1366,650],[1280,720],[1920,1080],[2560,1300],[660,800],[600,800],[560,700],[559,626],[500,640],[450,721],[540,960],[559,320]]) {
    await page.setViewportSize({width,height});
    await page.goto(`${base}?trim=1&seed=1995`);
    await page.locator('#home[data-seed]').waitFor();
    await page.evaluate(() => document.fonts.ready);
    const over = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    if (over > 1) cut.push(`${width}x${height}: ${over}`);
    const covered = await page.evaluate(() => [...document.querySelectorAll('#home a, #home button')].filter(a => { const b = a.getBoundingClientRect(); return !a.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)); }).map(a => a.textContent.trim() || a.title));
    if (covered.length) cut.push(`${width}x${height}: ${covered} covered`);
  }
  assert.deepEqual(cut,[]);
  await page.setViewportSize({width:1440,height:900});
  await open(`${base}?seed=1995&trim=1`);
  await phone.locator('#home .knot').tap();
  await phone.waitForURL('**/?seed=1995&trim=1');
  await phone.close();
  // A name's sign is on the towel while it is pointed at or has the focus, and not after.
  const towel = () => page.evaluate(() => document.querySelector('.towel').toDataURL());
  await page.mouse.move(2,2);
  await page.evaluate(() => document.activeElement.blur());
  await page.waitForTimeout(400);
  const woven = await towel(), sewn = [];
  for (const [i,link] of (await actions.all()).entries()) {
    await link.hover();
    sewn.push(await towel());
    await page.screenshot({path:`captures/sign-${i+1}.png`,clip:{x:400,y:50,width:640,height:290}});
  }
  assert.equal(new Set([woven,...sewn]).size,7,'six signs, none alike');
  const uneven = await page.evaluate(async () => {
    const { signs, BROAD, DEEP } = await import('./needlework/signs.js');
    const names = [...document.querySelectorAll('#apps a')].map(a => a.dataset.sign);
    return names.filter(n => signs[n]?.length !== 2 || signs[n].some(end => end.length !== DEEP || end.some(row => !new RegExp(`^[#gc.]{${BROAD}}$`).test(row))));
  });
  assert.deepEqual(uneven,[],'every name has two ends of the full measure');
  await page.mouse.move(2,2);
  await page.waitForTimeout(400);
  assert.ok(await towel() === woven,'the flowers come back');
  await page.keyboard.press('Tab');
  assert.ok(sewn.includes(await towel()),'the focus sews too');
  await page.evaluate(() => document.activeElement.blur());
  await page.waitForTimeout(400);
  // Every module the title page runs is preloaded under the very address it is imported by.
  const loaded = await page.evaluate(() => performance.getEntriesByType('resource').filter(r => r.name.startsWith(location.origin) && /\.js(\?|$)/.test(r.name)).map(r => r.name));
  assert.equal(new Set(loaded).size, await page.locator('link[rel=modulepreload]').count(), loaded.join(' '));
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
      weaveTowel(towel,seed);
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
  assert.equal(await page.locator('#archive, a[href="#archive"], a[href="./lab.html"]').count(),0);
  // Left alone, and where motion is welcome, the page shows every sign once and is still again.
  const lively = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  lively.on('pageerror', error => errors.push(error.message));
  await lively.route('https://**', route => route.abort());
  await lively.goto(`${base}?seed=1995&trim=1`);
  await lively.locator('#home[data-seed]').waitFor();
  const rest = () => lively.evaluate(() => document.querySelector('.towel').toDataURL());
  const before = await rest();
  for (const name of ['lantern','gunfight','chinarl','szczja','ruthenian','embroidery']) {
    await lively.locator(`#apps a.lit[data-sign="${name}"]`).waitFor();
    await lively.waitForTimeout(1200);
    // The sign itself, as another towel of the same seed and size has it.
    assert.ok(await lively.evaluate(async name => {
      const { weaveTowel } = await import('./needlework/towel.js?v=3');
      const mine = document.querySelector('.towel'), other = document.createElement('canvas'), loom = weaveTowel(other, 1995);
      loom.size(mine.width / 151); loom.sew(name, true);
      return mine.toDataURL() === other.toDataURL();
    }, name), `${name} is sewn whole on the tour`);
    await lively.screenshot({path:`captures/tour-${name}.png`});
  }
  await lively.locator('#apps:not(:has(.lit))').waitFor();
  await lively.waitForTimeout(1500);
  assert.ok(await rest() === before,'the tour ends as it began');
  // Its own turning: a touch of the towel, then motion no longer welcome in the midst of the sewing.
  await lively.locator('.towel').tap({ position: { x: 24, y: 24 } });
  await lively.locator('#apps a.lit[data-sign="lantern"]').waitFor();
  // Looked at just after the page itself has heard of it.
  await lively.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => { window.halted = document.querySelector('.towel').toDataURL(); }));
  await lively.emulateMedia({ reducedMotion: 'reduce' });
  await lively.waitForFunction(() => window.halted);
  assert.ok(await lively.evaluate(async () => {
    const { weaveTowel } = await import('./needlework/towel.js?v=3');
    const mine = document.querySelector('.towel'), other = document.createElement('canvas'), loom = weaveTowel(other, 1995);
    loom.size(mine.width / 151); loom.sew('lantern', true);
    return window.halted === other.toDataURL();
  }),'stilled at once, and whole');
  await lively.close();
  // How long until the page is drawn on a slow telephone, with and without the preloading.
  const slow = async plain => {
    const visit = await browser.newPage({viewport:{width:390,height:844}});
    await visit.route('https://**', route => route.abort());
    if (plain) await visit.route(url => url.pathname === '/', async route => { const r = await route.fetch(); await route.fulfill({response:r,body:(await r.text()).replace(/<link rel="modulepreload"[^>]+>/g,'')}); });
    const line = await visit.context().newCDPSession(visit);
    await line.send('Network.enable');
    await line.send('Network.emulateNetworkConditions',{offline:false,latency:150,downloadThroughput:200000,uploadThroughput:90000});
    await visit.goto(base);
    await visit.locator('#home[data-seed]').waitFor({state:'attached'});
    const at = await visit.evaluate(() => Math.round(performance.now()));
    await visit.close();
    return at;
  };
  const drawn = {preloaded:[],plain:[]};
  for (let i=0;i<5;i++) { drawn.preloaded.push(await slow(false)); drawn.plain.push(await slow(true)); }
  console.log('Drawn on a slow line after ms:', JSON.stringify(drawn));
  // The candles put out hold everything still, now and on the next visit, until they are lit.
  const dark = await browser.newPage({viewport:{width:1280,height:800}});
  await dark.route('https://**', route => route.abort());
  await dark.goto(`${base}?seed=1995&trim=1`);
  const drawing = () => dark.evaluate(() => [...document.querySelectorAll('#home canvas')].map(c=>c.toDataURL()).join());
  const taper = dark.locator('.taper').first();
  // In the midst of the tour.
  await dark.locator('#apps a.lit').waitFor();
  await taper.click();
  for (const again of [false,true]) {
    if (again) await dark.reload();
    await dark.locator('.taper[aria-pressed=true]').waitFor();
    await dark.waitForFunction(() => document.querySelector('.trim canvas').width !== 300);
    const still = await drawing();
    await dark.waitForTimeout(3800);
    assert.ok(await drawing() === still,'nothing moves by itself');
    assert.equal(await dark.locator('#apps .lit').count(),0);
  }
  await dark.screenshot({path:'captures/dark.png'});
  await taper.click();
  const lit = await drawing();
  await dark.waitForTimeout(700);
  assert.ok(await drawing() !== lit,'and they burn again');
  await dark.close();
  for (const [width,height] of [[360,640],[1280,800]]) {
    await page.setViewportSize({width,height});
    await page.goto(`${base}404.html`);
    await page.locator('#lost[style*="--twill"]').waitFor();
    await page.locator('#lost a[href="/"]').waitFor();
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight + 1));
    await page.screenshot({path:`captures/lost-${width}.png`});
  }
  await page.setViewportSize({width:1280,height:800});
  await page.goto(`${base}#grift`);
  await page.locator('#grift').waitFor();
  await page.locator('#stitches').waitFor();
  // A shared program runs by itself only in the fresh session of a page opened with it.
  const typed = async e => { await page.locator('#repl-input').fill(e); await page.keyboard.press('Enter'); };
  const asked = () => page.locator('#repl-log .in').allTextContents();
  const follow = e => page.evaluate(x => { location.hash = `grift?expr=${encodeURIComponent(x)}`; }, e);
  await page.goto('about:blank');
  await page.goto(`${base}#grift?expr=${encodeURIComponent('(add 40 2)')}`);
  await page.locator('#repl-log .out').getByText('42',{exact:true}).waitFor();
  // In a session that is the visitor's, one is shown and not run, and what they have made is left alone.
  await typed('(define! mine 5)');
  await page.locator('#repl-log .in').nth(1).waitFor();
  await follow('(define! mine 666)');
  const offer = page.locator('#repl-log .run-line');
  await offer.waitFor();
  await page.waitForTimeout(600);
  await typed('(multiply mine 2)');
  await page.locator('#repl-log .out').getByText('10',{exact:true}).waitFor();
  assert.ok(!(await page.evaluate(() => localStorage.getItem('grift-repl-history'))).includes('666'),'not even remembered');
  // Back and forward run nothing, and offer nothing twice. Nor can one hide its end beyond the edge.
  await follow(`(add 1 ${' '.repeat(400)} 1)`);
  await offer.nth(1).waitFor();
  assert.ok(await offer.nth(1).evaluate(b => b.scrollWidth <= b.clientWidth && b.closest('.repl-log').scrollWidth <= b.closest('.repl-log').clientWidth));
  const until = await asked();
  for (const way of ['goBack','goBack','goForward','goForward','goBack','goForward']) { await page[way](); await page.waitForTimeout(250); }
  assert.deepEqual(await asked(),until);
  assert.equal(await offer.count(),2);
  // Asked for, it is run, one time.
  await offer.first().click();
  await typed('mine');
  await page.locator('#repl-log .out').getByText('666',{exact:true}).waitFor();
  assert.deepEqual(await asked(),[...until,'(define! mine 666)','mine']);
  await page.locator('nav [data-tab="home"]').click();
  await home.waitFor();
  await page.locator('#home a[href="./embroidery.html"]').click();
  // By keyboard into a section: its name on the tab, and the focus in it.
  await page.goBack();
  await home.waitFor();
  await page.locator('.profiles a[href="#linguistics"]').focus();
  await page.keyboard.press('Enter');
  await page.locator('#linguistics:focus').waitFor();
  assert.equal(await page.title(),'Linguistics ☦');
  await page.goBack();
  await home.waitFor();
  assert.equal(await page.title(),'☦');
  await page.locator('#home a[href="./embroidery.html"]').click();
  const guide = page.locator('body.watching #cloth-help');
  const pinned = () => guide.evaluate(el => {
    const b = el.getBoundingClientRect();
    return getComputedStyle(el).opacity === '1' && b.left <= 20 && innerHeight - b.bottom <= 20 && b.right <= innerWidth;
  });
  await guide.waitFor();
  // The former hint vanished after 4.5 seconds.
  await page.waitForTimeout(5000);
  assert.ok(await pinned());
  assert.match(await guide.textContent(), /pause.*zoom/s);
  await page.screenshot({path:'captures/embroidery-desktop.png'});
  // A click in it leaves the keys to the cloth: Space pauses, and does not press the same again.
  await guide.getByText('palette').click();
  await page.waitForURL('**palette=1**');
  await page.keyboard.press('Space');
  await page.locator('#cloth-hud.show').getByText('Paused').waitFor();
  assert.equal(new URL(page.url()).searchParams.get('palette'),'1');
  await page.setViewportSize({width:360,height:800});
  await page.keyboard.press('i');
  const inspector = page.locator('#cloth-inspect.show');
  await inspector.waitFor();
  assert.ok(await pinned());
  const panel = await inspector.boundingBox();
  assert.ok(panel.y + panel.height <= (await guide.boundingBox()).y);
  await page.screenshot({path:'captures/embroidery-phone.png'});
  await page.keyboard.press('Escape');
  await page.keyboard.press('h');
  assert.ok(await pinned());
  await page.keyboard.press('Escape');
  await home.waitFor();
  // By keyboard: Enter on the way back is the way back, and not the next row.
  await page.goto(`${base}embroidery.html`);
  await page.locator('#cloth-help button').first().waitFor();
  await page.locator('#stitches').focus();
  await page.keyboard.press('Enter');
  await home.waitFor();
  // By finger: the guide has names to touch, and the way back leads to the cloth that was left.
  const hand = await browser.newPage({viewport:{width:360,height:740},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  hand.on('pageerror', error => errors.push(error.message));
  await hand.route('https://**', route => route.abort());
  await hand.goto(`${base}?seed=77&trim=3`);
  await hand.locator('#apps a[data-sign=embroidery]').tap();
  const names = hand.locator('#cloth-help button');
  await names.first().waitFor();
  const small = () => hand.evaluate(() => [...document.querySelectorAll('#cloth-help button')].map(b => [b.innerText,b.getBoundingClientRect()]).filter(([,b]) => b.width<44||b.height<40||b.left<0||b.right>innerWidth||b.bottom>innerHeight).map(([t])=>t));
  assert.deepEqual(await small(),[]);
  await hand.screenshot({path:'captures/embroidery-hand.png'});
  await hand.locator('#cloth-help').getByText('palette').tap();
  await hand.waitForURL('**palette=1**');
  await hand.locator('#cloth-help').getByText('more').tap();
  await hand.locator('#cloth-help').getByText('faster').tap();
  await hand.locator('#cloth-hud.show').getByText('Speed 2').waitFor();
  assert.deepEqual(await small(),[]);
  await hand.screenshot({path:'captures/embroidery-hand-more.png'});
  await hand.locator('#stitches').tap();
  await hand.locator('#home[data-seed="77"][data-trim="3"]').waitFor();
  await hand.close();
  // What other sites load from here, as they do it (README, Layout).
  await page.goto(`${base}404.html`);
  const neighbours = await page.evaluate(async () => {
    const out = {};
    const { border } = await import('./needlework/borders.js'), { weaveTowel } = await import('./needlework/towel.js');
    const trim = document.querySelector('.trim canvas'), towel = document.createElement('canvas');
    border(trim, 7, 3); weaveTowel(towel, 7);
    out.towel = [towel.width, towel.height, towel.getContext('2d').getImageData(0,0,604,200).data.some(v => v)];
    out.fonts = await Promise.all(['MonomakhUnicode.otf','JetBrainsMono-Regular.woff2','JetBrainsMono-Bold.woff2'].map(async f => (await fetch(`./fonts/${f}`,{method:'HEAD'})).status));
    document.body.innerHTML = '<canvas id="fx"></canvas><p>Slovnik</p>';
    const part = (await import('./cloth.js?v=5')).startCloth(null);
    part(2);
    out.cloth = [typeof part, document.body.classList.contains('watching'), document.querySelectorAll('button, #cloth-help').length];
    return out;
  });
  await page.waitForTimeout(1500);
  assert.deepEqual(neighbours,{towel:[604,200,true],fonts:[200,200,200],cloth:['function',false,0]});
  await writeFile('captures/measurements.json',JSON.stringify({diversity,errors},null,2));
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
