// Every page of this repository through axe-core, at the size of a desk and of a telephone.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const axe = await readFile('node_modules/axe-core/axe.min.js', 'utf8');
const pages = { home: '?seed=1995&trim=1', grift: '#grift', linguistics: '#linguistics', ratatui: '#ratatui', embroidery: 'embroidery.html', lost: '404.html' };
const browser = await chromium.launch({ channel: 'chrome' }), found = [];
try {
  for (const [size, options] of Object.entries({
    desk: { viewport: { width: 1280, height: 800 } },
    phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  })) for (const [name, path] of Object.entries(pages)) {
    const page = await browser.newPage({ ...options, reducedMotion: 'reduce' });
    await page.route('https://**', (route) => route.abort());
    await page.goto(`http://127.0.0.1:8000/${path}`);
    await page.waitForTimeout(1500);
    await page.evaluate(axe);
    // What the terminal draws in its frame is another repository's page.
    const { violations } = await page.evaluate(() => axe.run({ exclude: [['iframe']] }, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }));
    for (const v of violations) found.push({ page: `${name}, ${size}`, rule: v.id, impact: v.impact, help: v.help, nodes: v.nodes.slice(0, 4).map((n) => `${n.target.join(' ')} ${(n.any[0] ?? n.all[0] ?? n.none[0])?.message ?? ''}`.slice(0, 220)), count: v.nodes.length });
    await page.close();
  }
} finally { await browser.close(); }
console.log(JSON.stringify(found, null, 1));
assert.deepEqual(found.map((v) => `${v.page}: ${v.rule}`), []);
