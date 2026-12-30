// The title page where things go wrong: no scripts, no fonts, a script that is lost, a slow machine.
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const base = 'http://127.0.0.1:8000/', wrong = [], say = (...a) => console.log('HARD', ...a);
await mkdir('captures', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome' });
const visit = async (options, before = () => {}) => {
  const page = await browser.newPage(options);
  await page.route('https://**', (route) => route.abort());
  await before(page);
  return page;
};
try {
  // Without scripts: the name is seen, and every link on the page leads somewhere.
  for (const [how, options, before] of [
    ['no scripts', { javaScriptEnabled: false }],
    ['a lost module', {}, (p) => p.route('**/needlework/towel.js*', (r) => r.abort())],
  ]) {
    const page = await visit({ viewport: { width: 1280, height: 800 }, ...options }, before);
    await page.goto(base, { waitUntil: 'load' });
    await page.waitForTimeout(500);
    const file = `captures/hard-${how.replaceAll(' ', '-')}.png`;
    await page.screenshot({ path: file });
    // The heading is a picture of 959 bytes with the name in it, and of 355 without.
    const mark = (await page.locator('#home h1').screenshot()).length;
    if (mark < 700) wrong.push(`${how}: the name is not seen (${mark})`);
    if (await page.locator('.taper:visible, .knot:visible').count()) wrong.push(`${how}: a candle or the knot is offered and not drawn`);
    for (const id of ['grift', 'linguistics', 'ratatui']) {
      await page.goto(`${base}#${id}`);
      await page.waitForTimeout(300);
      if (!await page.locator(`#${id}`).isVisible() || await page.locator('#home').isVisible() || !await page.locator('header a[href="#home"]').isVisible()) wrong.push(`${how}: #${id} does not open`);
    }
    await page.goto(`${base}embroidery.html`);
    if (how === 'no scripts') { await page.locator('#stitches').click(); await page.waitForURL(base); }
    await page.close();
  }
  // With the scripts off every page has the links that it has with them, to the same places, and offers no button.
  const seen = {};
  for (const scripts of [true, false]) {
    const page = await visit({ viewport: { width: 1280, height: 800 }, javaScriptEnabled: scripts, reducedMotion: 'reduce' });
    for (const path of ['', '#grift', '#linguistics', '#ratatui', 'embroidery.html', '404.html']) {
      await page.goto('about:blank');
      await page.goto(base + path);
      await page.waitForTimeout(scripts ? 1500 : 300);
      const list = async (what) => { const out = []; for (const el of await page.locator(what).all()) if (await el.isVisible()) out.push(await el.evaluate((e) => `${e.textContent.trim() || e.getAttribute('aria-label')} -> ${e.href ?? 'button'}`)); return out; };
      (seen[path] ??= {})[scripts] = await list('a');
      if (!scripts) {
        for (const b of await list('button')) wrong.push(`no scripts, ${path || 'title page'}: offers ${b}`);
        await page.screenshot({ path: `captures/off-${path.replace(/\W/g, '') || 'home'}.png` });
      }
    }
    await page.close();
  }
  for (const [path, { true: on, false: off }] of Object.entries(seen)) {
    // The knot is the address of what a script has woven.
    const lost = on.filter((l) => !off.includes(l) && !l.startsWith('Link to this pattern')), other = off.filter((l) => !on.includes(l));
    say('links with scripts off,', path || 'title page', `${off.length} of ${on.length}, lost ${JSON.stringify(lost)}, other ${JSON.stringify(other)}`);
    if (lost.length || other.length) wrong.push(`no scripts, ${path || 'title page'}: other links`);
  }
  // Without the fonts, nor any that the page can count on.
  const bare = await visit({ reducedMotion: 'reduce' }, (p) => p.route('**/fonts/**', (r) => r.abort()));
  for (const [width, height] of [[320, 568], [360, 640], [390, 844], [768, 1024], [844, 390], [901, 541], [1280, 600], [1440, 900]]) {
    await bare.setViewportSize({ width, height });
    await bare.goto(`${base}?seed=1995&trim=1`);
    await bare.locator('#home[data-seed]').waitFor();
    const [wide, tall, cut] = await bare.evaluate(() => [document.documentElement.scrollWidth - innerWidth, document.documentElement.scrollHeight - innerHeight, [...document.querySelectorAll('#home a')].filter((a) => a.scrollWidth > a.clientWidth + 1).map((a) => a.textContent)]);
    if (wide > 1 || tall > 1 || cut.length) wrong.push(`no fonts at ${width}x${height}: ${wide} wide, ${tall} tall, ${cut}`);
    if (width === 390) await bare.screenshot({ path: 'captures/hard-no-fonts.png' });
  }
  await bare.close();
  // Made large by the visitor: a laptop's window at 200, 300 and 400 per cent may scroll down, never across, and nothing covers a link.
  for (const [width, height, large] of [[640, 400, 2], [480, 300, 2.67], [427, 267, 3], [320, 256, 4], [320, 200, 4]]) {
    const near = await visit({ viewport: { width, height }, deviceScaleFactor: large, reducedMotion: 'reduce' });
    await near.goto(`${base}?seed=1995&trim=1`);
    await near.locator('#home[data-seed]').waitFor();
    const found = await near.evaluate(() => {
      const out = [], wide = document.documentElement.scrollWidth - innerWidth;
      if (wide > 1) out.push(`${wide} too wide`);
      const all = [...document.querySelectorAll('#home a, #home button, #home .mark')];
      for (const a of all) {
        a.scrollIntoView({ block: 'center' });
        const b = a.getBoundingClientRect();
        if (!a.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2)) || b.left < 0 || b.right > innerWidth) out.push(`${a.textContent.trim() || a.title || a.className} covered`);
      }
      return out;
    });
    if (found.length) wrong.push(`made ${large} times larger, ${width}x${height}: ${found}`);
    if (large === 4) await near.screenshot({ path: `captures/hard-large-${height}.png`, fullPage: true });
    await near.close();
  }
  // On a machine six times slower than this one.
  const slow = await visit({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 });
  const line = await slow.context().newCDPSession(slow);
  await line.send('Emulation.setCPUThrottlingRate', { rate: 6 });
  await slow.addInitScript(() => { window.long = []; new PerformanceObserver((l) => window.long.push(...l.getEntries().map((e) => [Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: 'longtask', buffered: true }); });
  await slow.goto(`${base}?seed=1995&trim=1`);
  await slow.locator('#home[data-seed]').waitFor();
  await slow.waitForTimeout(2500);
  say('slow machine, long tasks at the start [at, for ms]', JSON.stringify(await slow.evaluate(() => window.long.splice(0))));
  const sewing = await slow.evaluate(async () => {
    const names = [...document.querySelectorAll('#apps a')], out = [];
    for (const a of names) {
      const from = performance.now();
      a.dispatchEvent(new PointerEvent('pointerenter', { pointerType: 'mouse' }));
      const answered = performance.now() - from, gaps = [];
      let was = await new Promise(requestAnimationFrame);
      const first = was - from;
      while (performance.now() - from < 1000) { const now = await new Promise(requestAnimationFrame); gaps.push(now - was); was = now; }
      gaps.sort((x, y) => x - y);
      out.push({ sign: a.dataset.sign, handler: +answered.toFixed(1), first: Math.round(first), median: Math.round(gaps[gaps.length >> 1]), worst: Math.round(gaps.at(-1)) });
    }
    return out;
  });
  for (const s of sewing) say('slow machine, sewing', JSON.stringify(s));
  say('slow machine, long tasks while sewing', JSON.stringify(await slow.evaluate(() => window.long)));
  for (const s of sewing) if (s.handler > 50 || s.worst > 100) wrong.push(`slow machine: ${s.sign} ${JSON.stringify(s)}`);
  // When the name of the site is first painted on a slow line.
  const wire = await visit({ viewport: { width: 390, height: 844 } }), c = await wire.context().newCDPSession(wire);
  await c.send('Network.enable');
  await c.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200000, uploadThroughput: 90000 });
  await wire.goto(base, { waitUntil: 'load' });
  await wire.waitForTimeout(800);
  say('slow line', JSON.stringify(await wire.evaluate(() => Object.fromEntries(performance.getEntriesByType('paint').map((e) => [e.name, Math.round(e.startTime)])))));
} finally { await browser.close(); }
for (const w of wrong) say('WRONG', w);
assert.deepEqual(wrong, []);
