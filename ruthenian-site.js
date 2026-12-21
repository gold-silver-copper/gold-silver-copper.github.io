// Live ruthenian-ast WASM integration for grift.rs.
// Lazily loads ./ruthenian/wasm/slovnik_wasm.wasm (32 ops: realize_ast,
// optimize_meter, ast_showcase) so initial page load stays zero-overhead.

const enc = new TextEncoder();
const dec = new TextDecoder('utf-8', { fatal: true });

// Minimal zero-dep client matching crates/slovnik-wasm ABI.
export function createSlovnikWasm(url = './ruthenian/wasm/slovnik_wasm.wasm') {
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

// Compact builders for typed ruthenian-ast Clause<Lexeme> JSON.
const lex = (lemma, pos, ocs = null) => ({
  lemma, pos, hidden_stem: null, ocs_doublet: ocs, valency: {}, aspect: null,
});
const adjMod = (lemma, style = 'Auto', ocs = null) => ({ lemma: lex(lemma, 'Adjective', ocs), style });
const np = (lemma, { adjs = [], det = null, num = 'Singular', numeral = null, gen = null, pps = [], coord = [], ocs = null } = {}) => ({
  det,
  numeral,
  adjs: adjs.map(a => (typeof a === 'string' ? adjMod(a) : a)),
  head: { Noun: lex(lemma, 'Noun', ocs) },
  number: num,
  genitive_mod: gen,
  pp_mods: pps,
  coord,
});
const pp = (prep, object) => ({ prep, object });
const verbal = (subject, verb, args = [], tense = 'Present', order = 'Default', opts = {}) => ({
  subject,
  predicate: { Verbal: { verb: lex(verb, 'Verb', opts.ocs || null), tense, voice: opts.voice || 'Active', reflexive: !!opts.refl } },
  polarity: opts.neg ? 'Negative' : 'Affirmative',
  interrogative: !!opts.q,
  args,
  vocative: null,
  order,
});
const copular = (subject, comp, args = [], tense = 'Present', order = 'Default') => ({
  subject,
  predicate: { Copular: { tense, complement: comp } },
  polarity: 'Affirmative',
  interrogative: false,
  args,
  vocative: null,
  order,
});

// Typed ruthenian-ast clauses for grift.rs — every clause is realized live
// through slovnik_wasm.wasm and verified against slovnik_ling::check_sentence!
export const SITE_CLAUSES = {
  'home.greetings.h': [
    verbal(np('Gostj'), 'viditj', [
      ['DirectObject', { Np: np('stranica', { det: 'This' }) }],
    ]),
  ],
  'home.greetings.p': [
    verbal(np('Stranica', { det: 'That' }), 'pokazyvatj', [
      ['DirectObject', { Np: np('rabota', { adjs: ['nov'], num: 'Plural', coord: [['I', np('kniga', { adjs: ['star'], num: 'Plural' })]] }) }],
      ['Location', { Pp: pp('VIn', np('misto', { det: 'This' })) }],
    ]),
  ],
  'home.rooms.h': [
    verbal(np('Kniga', { num: 'Plural' }), 'zzitj', [
      ['Location', { Pp: pp('VIn', np('dom', { det: 'This' })) }],
    ]),
  ],
  'home.rooms.grift': [
    copular(np('Grift'), { Np: np('jazyk', { adjs: ['czyst'] }) }, [
      ['Location', { Pp: pp('VIn', np('stranica', { det: 'This' })) }],
    ]),
  ],
  'home.rooms.ruthenian': [
    copular(np('Slovnik'), { Np: np('kniga', { adjs: ['rusinsk'], gen: np('slovo', { num: 'Plural' }) }) }),
  ],
  'home.rooms.linguistics': [
    verbal(np('Nauka'), 'izuczatj', [
      ['DirectObject', { Np: np('slovo', { num: 'Plural', coord: [['I', np('zvuk', { num: 'Plural' })]] }) }],
    ]),
  ],
  'home.rooms.ratatui': [
    copular(np('Stranica', { det: 'That' }), { Np: np('okno', { adjs: ['czorn'] }) }),
  ],
  'home.cross.h': [
    copular(np('Krjest', { adjs: ['svjat'] }), { Np: np('znak', { adjs: ['vjelik'] }) }),
  ],
  'home.cross.p': [
    verbal(np('Slovo', { adjs: ['svjat'], num: 'Plural' }), 'stojatj', [
      ['Location', { Pp: pp('Okolo', np('krjest', { adjs: ['svjat'] })) }],
    ]),
  ],
  'home.site.h': [
    copular(np('Riza', { adjs: ['czorn'] }), { Np: np('odjezzda', { adjs: ['vjelik'] }) }),
  ],
  'home.site.p': [
    verbal(np('Igla'), 'szyvatj', [
      ['DirectObject', { Np: np('krjest', { num: 'Plural', coord: [['I', np('slovo', { num: 'Plural' })]] }) }],
      ['Instrument', { Np: np('sjelk', { adjs: ['bjel'] }) }],
      ['Location', { Pp: pp('NaOn', np('riza', { adjs: ['czorn'] })) }],
    ]),
  ],
  'grift.h': [
    copular(np('Grift'), { Np: np('jazyk', { adjs: ['nov'] }) }),
  ],
  'grift.p1': [
    verbal(np('Grift'), 'czitatj', [
      ['DirectObject', { Np: np('drjevo', { gen: np('slovo', { num: 'Plural' }) }) }],
      ['Location', { Pp: pp('VIn', np('stranica', { det: 'This' })) }],
    ]),
  ],
};

// Format stressed syllables cleanly (e.g. ['prje','dlo','zze','ni','ja'] -> "prje·dlo·zze·ˈni·ja")
function stressView(tok) {
  if (!Array.isArray(tok.syllables) || !tok.syllables.length) return '';
  return tok.syllables.map((s, i) => (i === tok.stress_syllable ? `ˈ${s}` : s)).join('·');
}

function toGlossTokens(realized) {
  const out = [];
  const toks = realized.tokens || [];
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    const morph = [t.case, t.number, t.gender, t.person, t.role ? `role:${t.role}` : null]
      .filter(Boolean).join(' · ');
    const details = [t.ast_path ? `ast: ${t.ast_path}` : '', stressView(t)].filter(Boolean).join('  |  ');
    out.push({
      s: t.surface,
      lemma: t.lemma,
      pos: t.pos,
      morph,
      gloss: details,
      slug: t.lemma,
      sep: i + 1 < toks.length ? ' ' : '.',
    });
  }
  return out;
}

// Realize every grift.rs clause + AST showcase via live slovnik_wasm.wasm.
export async function buildRuthenianBundle(wasm, { register = 'Plain', script = 'Latin' } = {}) {
  const blocks = {};
  const clothLines = [];
  for (const [key, clauses] of Object.entries(SITE_CLAUSES)) {
    const tokens = [];
    for (let ci = 0; ci < clauses.length; ci++) {
      const { realized } = await wasm.call('realize_ast', {
        clause: clauses[ci], register, script, capitalize: true,
      });
      if (ci > 0) tokens.push(' ');
      tokens.push(...toGlossTokens(realized));
      if (realized.cyrillic) clothLines.push(realized.cyrillic.toUpperCase());
    }
    blocks[key] = tokens;
  }
  const showcase = await wasm.call('ast_showcase', {});
  const prayers = [
    showcase.map(it => it.liturgical.surface.toUpperCase()),
    clothLines.slice(0, 4),
    clothLines.slice(4, 8),
  ].filter(c => c.length);
  return {
    lang: script === 'Cyrillic' ? 'qru-cyrl' : 'qru',
    label: script === 'Cyrillic' ? 'Русински (S1a)' : 'Rusinskyj (S1)',
    blocks,
    prayers,
    showcase,
  };
}
