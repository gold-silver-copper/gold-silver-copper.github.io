// A visitor of the site as it is on main comes back after this branch has taken its place.
// Each file is served with the ten minutes that GitHub Pages gives it. Old copies are in
// /tmp/before (git archive of main), new ones here.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright-core';

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.wasm': 'application/wasm', '.woff2': 'font/woff2', '.otf': 'font/otf' };
let root = '/tmp/before', pages = 600, oldPages = false;
const server = createServer(async (ask, give) => {
  const path = normalize(decodeURIComponent(new URL(ask.url, 'http://x').pathname));
  try {
    const file = path.endsWith('/') ? `${path}index.html` : path, body = await readFile(join(oldPages && file.endsWith('.html') ? '/tmp/before' : root, file)), tag = `"${createHash('sha1').update(body).digest('hex')}"`;
    const head = { ETag: tag, 'Cache-Control': `max-age=${file.endsWith('.html') ? pages : 600}`, 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' };
    if (ask.headers['if-none-match'] === tag) { give.writeHead(304, head); give.end(); return; }
    give.writeHead(200, head); give.end(body);
  } catch { give.writeHead(404, { 'Content-Type': 'text/html' }); give.end(await readFile(join(root, '404.html')).catch(() => 'nothing')); }
}).listen(8010, '127.0.0.1');
await new Promise((on) => { server.once('listening', on); });

const base = 'http://127.0.0.1:8010/', wrong = [];
// Nothing outside is asked for: it would count a visit, and routing would turn the cache off.
const browser = await chromium.launch({ channel: 'chrome', args: ['--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'] });
/** The ways through the site; `all` of them, or the title page alone. */
async function walk(context, how, all) {
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on('pageerror', (e) => wrong.push(`${how}: ${e.message}`));
  const step = async (what, f) => { try { await f(); } catch (e) { wrong.push(`${how}, ${what}: ${e.message.split('\n')[0]}`); } };
  await step('the title page', async () => {
    await page.goto(`${base}?seed=7&trim=2`);
    await page.locator('#home[data-seed="7"]').waitFor();
    const blank = await page.evaluate(() => [...document.querySelectorAll('#home canvas')].filter((c) => !c.getContext('2d').getImageData(0, 0, c.width, c.height).data.some((v) => v)).length);
    if (blank) throw new Error(`${blank} drawings are blank`);
    if ((await page.locator('#home h1').screenshot()).length < 700) throw new Error('no name');
  });
  if (all) {
    for (const id of ['grift', 'linguistics', 'ratatui']) await step(id, async () => { await page.goto(`${base}#${id}`); await page.locator(`#${id}`).waitFor(); await page.waitForTimeout(1200); });
    await step('the embroidery', async () => { await page.goto(`${base}embroidery.html`); await page.locator('#cloth-help').waitFor(); await page.waitForTimeout(800); });
    await step('a lost address', async () => { await page.goto(`${base}no/such/page`); await page.waitForTimeout(500); });
  }
  await page.close();
}
for (const [how, seen, fresh] of [
  // What is kept is asked for again or not, as the browser likes; or the pages are new and all else still kept.
  ['everything seen before, still kept', true, 600],
  ['only the title page seen before, still kept', false, 600],
  ['everything seen before, new pages', true, 0],
  ['only the title page seen before, new pages', false, 0],
]) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  root = '/tmp/before'; pages = fresh;
  await walk(context, `${how} (before)`, seen);
  root = process.cwd();
  await walk(context, how, true);
  await context.close();
}
// All of that is a new page with files that may be old. The other way about, an old page with new
// files, can only be while the two are ten minutes apart. It is told here, and not held against the branch.
{
  oldPages = true;
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  await walk(context, 'OLD PAGE, NEW FILES', true);
  await context.close();
  oldPages = false;
}
await browser.close(); server.close(); server.closeAllConnections();
for (const w of wrong) console.log('RETURN', w);
// A page that is still kept has the faults it had, for its ten minutes. Anything else is this branch's.
const old = new Set(wrong.filter((w) => w.includes(' (before)')).map((w) => w.replace(' (before)', '')));
assert.deepEqual(wrong.filter((w) => !w.startsWith('OLD PAGE') && !w.includes(' (before)') && !(w.includes('still kept') && old.has(w))), []);
