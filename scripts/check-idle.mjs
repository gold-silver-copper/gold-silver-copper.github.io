// What the title page does while nobody does anything: as it is on main (port 8011) and here (8000).
// Counts what its own code runs and draws, and the time that the browser's processes take for it.
// Chrome is spoken to directly, since a test library tells every tab that it is in front.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const SECONDS = 8, rows = [], wrong = [], wait = (s) => new Promise((on) => { setTimeout(on, s * 1000); });
const home = await mkdtemp(join(tmpdir(), 'idle-'));
const chrome = spawn('google-chrome', ['--remote-debugging-port=0', `--user-data-dir=${home}`, '--no-first-run', '--no-default-browser-check', '--window-size=1280,900', '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1', 'about:blank'], { stdio: 'ignore' });
let address;
for (let i = 0; i < 100 && !address; i++) { await wait(0.2); address = await readFile(join(home, 'DevToolsActivePort'), 'utf8').catch(() => ''); }
const [port, path] = address.trim().split('\n'), socket = new WebSocket(`ws://127.0.0.1:${port}${path}`), calls = new Map();
await new Promise((on, off) => { socket.onopen = on; socket.onerror = off; });
let id = 0;
socket.onmessage = ({ data }) => {
  const m = JSON.parse(data);
  if (m.id) { const { on, off } = calls.get(m.id); calls.delete(m.id); if (m.error) off(new Error(m.error.message)); else on(m.result); }
  if (m.method === 'Runtime.exceptionThrown') wrong.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text);
};
const ask = (method, params = {}, sessionId) => new Promise((on, off) => { calls.set(++id, { on, off }); socket.send(JSON.stringify({ id, method, params, sessionId })); });

const COUNT = `(() => {
  const n = window.count = { timers: 0, frames: 0, strokes: 0 };
  for (const name of ['setTimeout', 'setInterval']) { const real = window[name].bind(window); window[name] = (f, ms, ...rest) => real(typeof f === 'function' ? (...a) => { n.timers++; f(...a); } : f, ms, ...rest); }
  const frame = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (f) => frame((t) => { n.frames++; f(t); });
  for (const name of ['fillRect', 'clearRect', 'drawImage']) { const real = CanvasRenderingContext2D.prototype[name]; CanvasRenderingContext2D.prototype[name] = function (...a) { n.strokes++; return real.apply(this, a); }; }
})()`;
async function open(url, still = false) {
  const { targetId } = await ask('Target.createTarget', { url: 'about:blank' }), { sessionId } = await ask('Target.attachToTarget', { targetId, flatten: true });
  const tab = { front: () => ask('Target.activateTarget', { targetId }), close: () => ask('Target.closeTarget', { targetId }), ask: (m, p) => ask(m, p, sessionId), run: async (f) => (await ask('Runtime.evaluate', { expression: f, awaitPromise: true, returnByValue: true }, sessionId)).result.value };
  for (const domain of ['Page', 'Runtime', 'Performance']) await tab.ask(`${domain}.enable`);
  await tab.ask('Page.addScriptToEvaluateOnNewDocument', { source: COUNT });
  if (still) await tab.ask('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  if (url === 'about:blank') return tab;
  await tab.ask('Page.navigate', { url });
  for (let i = 0; i < 100 && !await tab.run('Boolean(document.querySelector("#home[data-seed]"))'); i++) await wait(0.1);
  return tab;
}
const taken = async () => (await ask('SystemInfo.getProcessInfo')).processInfo.reduce((s, p) => s + p.cpuTime, 0);
/** Eight seconds of a state, each number a second; times in thousandths of one. */
async function measure(tab, site, state) {
  const read = async () => ({ ...await tab.run('({ ...window.count })'), ...Object.fromEntries((await tab.ask('Performance.getMetrics')).metrics.map((m) => [m.name, m.value])), cpu: await taken() });
  const a = await read(), from = performance.now();
  await wait(SECONDS);
  const b = await read(), s = (performance.now() - from) / 1000, per = (k, times = 1) => +((b[k] - a[k]) / s * times).toFixed(1);
  const row = { site, state, seen: await tab.run('document.visibilityState'), timers: per('timers'), frames: per('frames'), strokes: per('strokes'), script: per('ScriptDuration', 1000), page: per('TaskDuration', 1000), all: per('cpu', 1000) };
  rows.push(row);
  console.log('IDLE', JSON.stringify(row));
}
const spare = await open('about:blank');
const empty = await taken(); await wait(SECONDS);
console.log('IDLE an empty tab', ((await taken() - empty) / SECONDS * 1000).toFixed(1));
const PORTS = { main: 8011, here: 8000 };
for (const order of [['main', 'here'], ['here', 'main']]) for (const site of order) {
  const url = `http://127.0.0.1:${PORTS[site]}/?seed=1995&trim=1`;
  let tab = await open(url);
  await tab.front(); await wait(4);
  if (site === 'here') { await measure(tab, site, 'the tour'); await wait(20); }
  await measure(tab, site, 'at rest');
  await spare.front(); await wait(1.5);
  await measure(tab, site, 'behind another tab');
  await tab.front(); await wait(0.5);
  await tab.run('location.hash = "grift"'); await wait(6);
  await measure(tab, site, 'Grift, with its cloth');
  await tab.run('location.hash = "home"'); await wait(2);
  await measure(tab, site, 'home again from Grift');
  await tab.close();
  tab = await open(url, true);
  await tab.front(); await wait(2);
  await measure(tab, site, 'reduced motion');
  await tab.close();
  if (site === 'here') {
    tab = await open(url);
    await tab.front(); await wait(1);
    await tab.run('document.querySelector(".taper").click()'); await wait(1);
    await measure(tab, site, 'candles out');
    await tab.run('document.querySelector(".taper").click()');
    await tab.close();
  }
}
chrome.kill();
for (const r of rows.filter((x) => x.site === 'here')) {
  const say = () => wrong.push(`${r.state}: ${JSON.stringify(r)}`);
  if (r.state === 'behind another tab' && r.seen !== 'hidden') wrong.push('the tab behind another was not hidden, and nothing was learned of it');
  if (['behind another tab', 'reduced motion', 'candles out'].includes(r.state) && r.timers + r.frames + r.strokes > 0) say();
  if (['at rest', 'home again from Grift'].includes(r.state) && (r.frames > 0 || r.timers > 12)) say();
  if (r.state === 'Grift, with its cloth' && r.frames < 5) say();
}
for (const w of wrong) console.log('IDLE WRONG', w);
assert.deepEqual(wrong, []);
