// What the title page does while nobody does anything: as it is on main (port 8011) and here (8000).
// Counts what its own code runs and draws, and the time that the browser's processes take for it.
import { tmpdir } from 'node:os';
import { mkdtemp } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';

const SECONDS = 8, rows = [], wrong = [];
const wait = (s) => new Promise((on) => { setTimeout(on, s * 1000); });
// In a window, for a tab behind another is only then truly hidden.
const context = await chromium.launchPersistentContext(await mkdtemp(join(tmpdir(), 'idle-')), { channel: 'chrome', headless: false, viewport: { width: 1280, height: 800 }, args: ['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'] });
await context.addInitScript(() => {
  const n = window.count = { timers: 0, frames: 0, strokes: 0 };
  for (const name of ['setTimeout', 'setInterval']) { const real = window[name].bind(window); window[name] = (f, ms, ...rest) => real(typeof f === 'function' ? (...a) => { n.timers++; f(...a); } : f, ms, ...rest); }
  const frame = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (f) => frame((t) => { n.frames++; f(t); });
  for (const name of ['fillRect', 'clearRect', 'drawImage']) { const real = CanvasRenderingContext2D.prototype[name]; CanvasRenderingContext2D.prototype[name] = function (...a) { n.strokes++; return real.apply(this, a); }; }
});
const spare = context.pages()[0] ?? await context.newPage(), whole = await context.browser()?.newBrowserCDPSession().catch(() => null) ?? null;
const processes = async (line) => { try { return (await (whole ?? line).send('SystemInfo.getProcessInfo')).processInfo.reduce((s, p) => s + p.cpuTime, 0); } catch { return NaN; } };

/** Eight seconds of a state, each number a second. */
async function measure(page, line, site, state) {
  const read = async () => ({ ...await page.evaluate(() => ({ ...window.count })), ...Object.fromEntries((await line.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value])), cpu: await processes(line) });
  const a = await read(), from = Date.now();
  await wait(SECONDS);
  const b = await read(), s = (Date.now() - from) / 1000, per = (k) => (b[k] - a[k]) / s;
  const row = { site, state, seen: await page.evaluate(() => document.visibilityState), timers: +per('timers').toFixed(1), frames: +per('frames').toFixed(1), strokes: Math.round(per('strokes')), script: +(per('ScriptDuration') * 1000).toFixed(2), page: +(per('TaskDuration') * 1000).toFixed(2), all: +(per('cpu') * 1000).toFixed(1), styles: +per('RecalcStyleCount').toFixed(1) };
  rows.push(row);
  console.log('IDLE', JSON.stringify(row));
  return row;
}
for (const round of [1, 2]) for (const [site, port] of round === 1 ? [['main', 8011], ['here', 8000]] : [['here', 8000], ['main', 8011]]) {
  const page = await context.newPage(), line = await context.newCDPSession(page);
  page.on('pageerror', (e) => wrong.push(`${site}: ${e.message}`));
  // Playwright tells every tab that it is in front.
  await line.send('Emulation.setFocusEmulationEnabled', { enabled: false });
  await line.send('Performance.enable');
  await page.bringToFront();
  await page.goto(`http://127.0.0.1:${port}/?seed=1995&trim=1`);
  await page.locator('#home[data-seed]').waitFor();
  if (site === 'here') { await wait(4); await measure(page, line, site, 'the tour'); await page.waitForFunction(() => !document.querySelector('#apps .lit'), null, { timeout: 40000 }); await wait(2); } else await wait(3);
  await measure(page, line, site, 'at rest');
  await spare.bringToFront(); await wait(1.5);
  await measure(page, line, site, 'behind another tab');
  await page.bringToFront(); await wait(1);
  await page.evaluate(() => { location.hash = 'grift'; }); await wait(6);
  await page.evaluate(() => { location.hash = 'home'; }); await wait(2);
  await measure(page, line, site, 'back from Grift');
  await page.emulateMedia({ reducedMotion: 'reduce' }); await wait(1);
  await measure(page, line, site, 'reduced motion');
  await page.emulateMedia({ reducedMotion: 'no-preference' }); await wait(1);
  if (site === 'here') {
    await page.locator('.taper').first().click(); await page.mouse.move(3, 300); await wait(1.5);
    await measure(page, line, site, 'candles out');
    await page.locator('.taper').first().click();
  }
  await page.close();
}
await spare.bringToFront(); 
const none = await context.newCDPSession(spare), a = await processes(none); await wait(SECONDS);
console.log('IDLE an empty tab, all processes', +(((await processes(none)) - a) / SECONDS * 1000).toFixed(1));
await context.close();
for (const w of wrong) console.log('IDLE WRONG', w);
if (wrong.length) process.exitCode = 1;
