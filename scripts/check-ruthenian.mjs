import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { GLYPHS } from '../glyphs.js';
import { createSlovnikWasm, buildRuthenianBundle, glossTokens, SITE_SOURCES, SLOVNIK_WASM, SHA256, readerTexts, sewable } from '../ruthenian-site.js';

const bytes = readFileSync(SLOVNIK_WASM);
assert.equal(createHash('sha256').update(bytes).digest('hex'), SHA256);
const client = data => createSlovnikWasm(`data:application/wasm;base64,${data.toString('base64')}`);
const wasm = client(bytes);
const slots = [...readFileSync('index.html', 'utf8').matchAll(/data-t="([^"]+)"/g)].map(m => m[1]);
assert.deepEqual(Object.keys(SITE_SOURCES).sort(), slots.sort());
const glyphs = text => { for (const letter of sewable(text)) assert.ok(GLYPHS.g[letter], letter); };
for (const script of ['Latin', 'Cyrillic']) {
  const { blocks, prayers } = await buildRuthenianBundle(wasm, { script });
  const previous = process.argv[2] && client(readFileSync(process.argv[2]));
  for (const key of slots) {
    const tokens = blocks[key];
    const text = tokens.map(t => t.s ?? t).join('');
    assert.ok(text && !text.includes('?'), key);
    if (previous) {
      const [latin] = await previous.call('write', { source: SITE_SOURCES[key] });
      const old = script === 'Latin' ? latin : (await previous.call('ortho_convert', { script: 'ru', direction: 'from_qru', text: latin })).output;
      assert.equal(text, old, key);
    }
    if (script === 'Cyrillic') glyphs(text);
    for (const t of tokens.filter(t => t.lemma)) assert.ok(t.slug && t.gloss && t.pos);
  }
  prayers.flat().forEach(glyphs);
  const books = await wasm.call('lib_write', { source: '(zzitj (kniga mn) (v (dom sjej)))' });
  const words = await glossTokens(wasm, books.text, books.tree, script);
  assert.ok(words.some(t => t.gloss?.includes('book')));
  console.log(`${slots.length} ${script} blocks`);
}
const texts = await readerTexts(wasm);
assert.ok(texts.length);
for (const t of texts) for (const v of t.verses) glyphs(v.cyrillic);
for (const source of ['(know I truth)', '(vidjetj ja (zvjezda mal))']) {
  const d = await wasm.call('lib_write', { source });
  const tokens = await glossTokens(wasm, d.text, d.tree, 'Latin');
  assert.ok(d.tree.includes(tokens[0].lemma), tokens[0].lemma);
  assert.ok(d.why.length && !d.unknown.length && !d.clashes.length);
  assert.ok((await wasm.call('lib_read', { text: d.text })).some(r => r.tree === d.tree), source);
}
