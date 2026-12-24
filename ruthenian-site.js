// Ruthenian for grift.rs, written live by Slovnik's WASM.
// The page text is a set of S-expression trees (ruthenian-ast's `write` language). The WASM
// realizes them, converts to Cyrillic and analyzes each word for the gloss popover. It loads
// lazily, so the first page load costs nothing. The WASM is a pinned copy in this repo
// (wasm/slovnik-<ruthenian commit>.wasm): the deployed /ruthenian/ build changes its API.

const enc = new TextEncoder();
const dec = new TextDecoder('utf-8', { fatal: true });

// Minimal zero-dep client matching crates/slovnik-wasm ABI.
export const REVISION = '943cad7fef933c27788ca5d73f8a836aea4e7c6f';
export const SHA256 = '9f2e38b88ff4a3061a1af9b9e33bc64c5c2ca04f9fd220a096be8323c79c99e2';
export const SLOVNIK_WASM = `./wasm/slovnik-${REVISION}.wasm`;

export function createSlovnikWasm(url = SLOVNIK_WASM) {
  let ex = null, loading = null;
  async function init() {
    if (ex) return ex;
    if (!loading) {
      loading = fetch(url)
        .then(r => { if (!r.ok) throw new Error(`HTTP ${r.status} loading ${url}`); return r.arrayBuffer(); })
        .then(b => WebAssembly.instantiate(b))
        .then(({ instance }) => (ex = instance.exports))
        .catch(e => { loading = null; throw e; });
    }
    return loading;
  }
  async function call(op, payload = {}) {
    const { memory, alloc, dealloc, dispatch } = await init();
    const bufs = [];
    const write = (s) => {
      const b = enc.encode(s), ptr = alloc(b.length) >>> 0;
      if (!ptr) throw new RangeError('slovnik_wasm alloc failed');
      bufs.push([ptr, b.length]);
      new Uint8Array(memory.buffer, ptr, b.length).set(b);
      return [ptr, b.length];
    };
    try {
      const [opP, opL] = write(op), [rqP, rqL] = write(JSON.stringify(payload ?? {}));
      const res = dispatch(opP, opL, rqP, rqL);
      const ptr = Number(BigInt.asUintN(64, res) >> 32n);
      const len = Number(res & 0xffffffffn);
      bufs.push([ptr, len]);
      const parsed = JSON.parse(dec.decode(new Uint8Array(memory.buffer, ptr, len)));
      if (!parsed?.ok) throw new Error(parsed?.error || `slovnik_wasm op ${op} failed`);
      return parsed.data;
    } finally {
      for (const [p, l] of bufs) dealloc(p, l);
    }
  }
  return { call };
}

// The site's text as ruthenian-ast S-expressions (see crates/ruthenian-ast/src/sexpr.rs).
export const SITE_SOURCES = {
  'home.greetings.h': '(viditj gostj (stranica sjej))',
  'home.greetings.p': '(pokazyvatj (stranica tot) (i (mn (rabota nov)) (mn (kniga star))) (v (misto sjej)))',
  'home.rooms.h': '(zzitj (mn kniga) (v (dom sjej)))',
  'home.rooms.grift': '(jest @Grift (jazyk czyst))',
  'home.rooms.ruthenian': '(jest @Slovnik (kniga rusinsk (kogo (mn slovo))))',
  'home.rooms.linguistics': '(izuczatj nauka (i (mn slovo) (mn zvuk)))',
  'home.rooms.ratatui': '(jest (stranica tot) (okno czorn))',
  'home.cross.h': '(jest (krjest svjat) (znak vjelik))',
  'home.cross.p': '(stojatj (mn (slovo svjat)) (okolo (krjest svjat)))',
  'home.site.h': '(jest (riza czorn) (odjezzda vjelik))',
  'home.site.p': '(szyvatj igla (i (mn krjest) (mn slovo)) (czem (sjelk bjel)) (na (riza czorn)))',
  'grift.h': '(jest @Grift (jazyk nov))',
  'grift.p1': '(czitatj @Grift (drjevo (kogo (mn slovo))) (v (stranica sjej)))',
};

const atoms = (src) => new Set((src.match(/[@\p{L}']+/gu) || []).map(a => a.replace(/^@/, '').toLowerCase()));
export const cyr = async (wasm, text) => (await wasm.call('ortho_convert', { script: 'ru', direction: 'from_qru', text })).output;

// One gloss token per word. The reading whose lemma occurs in the tree wins, so «sju» glosses as `sjej`.
// Older AST spellings are not necessarily dictionary headwords.
const headwords = new Map(Object.entries({
  gostj: 'Gostj', rabota: 'robota', czyst: 'czist', rusinsk: 'rusinskij',
  czorn: 'czern', stojatj: "stojatj'", szyvatj: 'szitj',
}));

export async function glossTokens(wasm, latin, src, script, legacy = false) {
  const tree = atoms(src);
  const words = latin.match(/[\p{L}']+|[^\s\p{L}']+/gu) || [];
  const out = [];
  for (const w of words) {
    if (!/\p{L}/u.test(w)) { out.push(w); continue; } // punctuation: no space before it
    let readings = [];
    try { readings = await wasm.call('analyze_form', { surface: w.toLowerCase(), known_lemmas: {} }); } catch { /* unknown word */ }
    const r = readings.find(x => tree.has(x.lemma)) || readings[0];
    const slug = (legacy && headwords.get(r?.lemma)) || r?.lemma;
    const pos = { adjective: 'adj', adverb: 'adv' }[r?.pos] || r?.pos;
    // No dictionary shards here: never invent an attested path for a derived word.
    const entry = r && (await wasm.call('lib_word', { word: slug, etymons: [] }))
      .readings.find(x => x.pos === pos);
    const root = entry && `${entry.meaning || entry.literal} · ${entry.root.form} ${entry.root.etymon}`;
    const shown = script === 'Cyrillic' ? await cyr(wasm, w) : w;
    if (out.length) out.push(' ');
    out.push({
      s: shown,
      lemma: r?.lemma,
      pos: r?.pos,
      morph: r ? [r.case, r.number, r.gender, r.person].filter(Boolean).join(' · ') : '',
      gloss: [root, r ? `tree ${src}` : 'not in Slovnik'].filter(Boolean).join(' · '),
      slug,
      sep: '',
    });
  }
  return out;
}

// The cloth sews capitals only, from glyphs.js: letters and spaces.
export const sewable = (text) => text.replace(/[^\p{L}\s]/gu, '').replace(/\s+/g, ' ').trim().toUpperCase();

// Write every block, in Latin (S1) or Cyrillic, and the cloth's prayer cycles.
export async function buildRuthenianBundle(wasm, { script = 'Latin' } = {}) {
  const blocks = {};
  const cloth = [];
  for (const [key, src] of Object.entries(SITE_SOURCES)) {
    const [original] = await wasm.call('write', { source: src });
    // The library annotates plurals after the noun. Keep the AST realization
    // whenever a word is missing or the solver would change the translation.
    const source = key === 'home.rooms.h' && '(zzitj (kniga mn) (v (dom sjej)))';
    const solved = source && await wasm.call('lib_write', { source });
    const match = solved && !solved.unknown.length && !solved.clashes.length && solved.text === original;
    const latin = match ? solved.text : original;
    blocks[key] = await glossTokens(wasm, latin, match ? solved.tree : src, script, !match);
    if (match) for (const token of blocks[key]) {
      if (!token.lemma) continue;
      const reasons = solved.why.filter(r => r.node === token.lemma).map(r => r.because);
      if (reasons.length) token.gloss += ` · ${[...new Set(reasons)].join('; ')}`;
    }
    cloth.push(sewable(await cyr(wasm, latin)));
  }
  const verses = (await readerTexts(wasm)).flatMap(t => t.verses.map(v => sewable(v.cyrillic)));
  return {
    lang: script === 'Cyrillic' ? 'qru-cyrl' : 'qru',
    label: script === 'Cyrillic' ? 'Русински' : 'Rusinskyj',
    blocks,
    prayers: [verses.slice(0, 5), cloth.slice(0, 4), cloth.slice(4, 8)].filter(c => c.length),
  };
}

// The AST reader's texts (grammar quine, Genesis, Psalm 22, John), each verse with its tokens.
export async function readerTexts(wasm) {
  const texts = await wasm.call('ast_reader', {});
  return texts.map(t => ({
    id: t.id,
    title: t.title_qru,
    subtitle: t.subtitle_qru,
    verses: t.verses.map(v => ({ ref: v.ref_label, latin: v.realized.latin, cyrillic: v.realized.cyrillic, tokens: v.realized.tokens })),
  }));
}
