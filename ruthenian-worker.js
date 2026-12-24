// Keep the solver's first English vocabulary lookup off the rendering thread.
import { GLYPHS } from './glyphs.js';
const engine = import(`./ruthenian-site.js${location.search}`);
self.onmessage = async ({ data: source }) => {
  try {
    const { createSlovnikWasm, cyr, glossTokens, sewable } = await engine;
    const wasm = createSlovnikWasm();
    if (!source.startsWith('(')) {
      self.postMessage({ readings: await wasm.call('lib_read', { text: source }) });
      return;
    }
    const d = await wasm.call('lib_write', { source });
    if (d.unknown.length || d.clashes.length || !d.text) {
      const errors = [...d.unknown, ...d.clashes.map(c => `${c.node}: ${c.refused}`)];
      self.postMessage({ error: `Cannot resolve: ${errors.join(', ') || source}` });
      return;
    }
    const inscription = sewable(await cyr(wasm, d.text));
    self.postMessage({ ...d,
      inscription: [...inscription].every(c => GLYPHS.g[c]) ? inscription : '',
      latin: await glossTokens(wasm, d.text, d.tree, 'Latin'),
      cyrillic: await glossTokens(wasm, d.text, d.tree, 'Cyrillic'),
    });
  } catch (error) {
    self.postMessage({ error: error.message });
  }
};
