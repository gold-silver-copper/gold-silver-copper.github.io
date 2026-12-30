// Round 2 / Entry 06: Minimal S-Expr & Pixel-Formula Scratchpad + Passive Vector Octahedron
const LINKS = [
  ['Lantern', './lantern/'], ['Gunfight', './gunfight/'], ['ChinaRL', './chinarl/'],
  ['szczja', './szczja/app/index.html'], ['Ruthenian', './ruthenian/'], ['Archive', './#archive'],
];

const PRESETS = [
  ['MUNCH', '(fn (x y) (= (mod (xor x y) 3) 0))'],
  ['SIERP', '(fn (x y) (= (and x y) 0))'],
  ['LOOM', '(fn (x y) (= (mod (+ (* x x) (* y y)) 7) 1))'],
  ['SQUARES', '(map (fn (n) (* n n)) (range 1 9))'],
];

function parse(src) {
  const toks = src.replace(/[()]/g, (m) => ` ${m} `).trim().split(/\s+/).filter(Boolean);
  let i = 0;
  const read = () => {
    if (i >= toks.length) throw new Error('unexpected eof');
    const t = toks[i++];
    if (t === '(') {
      const a = [];
      while (toks[i] !== ')') { if (i >= toks.length) throw new Error('unclosed ('); a.push(read()); }
      i++; return a;
    }
    if (t === ')') throw new Error('unexpected )');
    return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : t;
  };
  const ast = read();
  if (i !== toks.length) throw new Error('trailing tokens');
  return ast;
}

function runLisp(src) {
  let steps = 0;
  const base = {
    __proto__: null,
    '+': (...a) => a.reduce((x, y) => x + y, 0), '-': (a, b) => (b === undefined ? -a : a - b),
    '*': (...a) => a.reduce((x, y) => x * y, 1), '/': (a, b) => (b === 0 ? 0 : a / b),
    mod: (a, b) => (b === 0 ? 0 : ((a % b) + b) % b), xor: (a, b) => (a | 0) ^ (b | 0),
    and: (a, b) => (a | 0) & (b | 0), or: (...a) => (a.some(Boolean) ? 1 : 0),
    '=': (a, b) => (a === b ? 1 : 0), '<': (a, b) => (a < b ? 1 : 0), '>': (a, b) => (a > b ? 1 : 0),
    abs: (a) => Math.abs(a), list: (...a) => a,
    range: (a, b) => Array.from({ length: Math.max(0, Math.min(32, b - a + 1)) }, (_, k) => a + k),
    map: (f, xs) => (Array.isArray(xs) ? xs.map((x) => f(x)) : []),
  };
  const ev = (x, env) => {
    if (++steps > 16000) throw new Error('step limit');
    if (typeof x === 'number') return x;
    if (typeof x === 'string') { if (x in env) return env[x]; throw new Error(`unbound: ${x}`); }
    const [op, ...rest] = x;
    if (op === 'if') return ev(rest[0], env) ? ev(rest[1], env) : ev(rest[2], env);
    if (op === 'let') {
      const sub = Object.create(env);
      for (let k = 0; k < rest[0].length; k += 2) sub[rest[0][k]] = ev(rest[0][k + 1], sub);
      return ev(rest[1], sub);
    }
    if (op === 'fn') {
      const [params, body] = rest;
      return (...args) => {
        const sub = Object.create(env);
        params.forEach((p, idx) => { sub[p] = args[idx] ?? 0; });
        return ev(body, sub);
      };
    }
    const fn = ev(op, env);
    if (typeof fn !== 'function') throw new Error('not callable');
    return fn(...rest.map((r) => ev(r, env)));
  };
  return ev(parse(src), base);
}

const el = (t, c, txt) => { const n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; };

export function mount(root) {
  root.textContent = '';
  const style = el('style');
  style.textContent = `
    main { max-width:none !important; margin:0 !important; padding:0 !important; width:100%; min-height:100vh; background:transparent; }
    .r2b { min-height:100vh; display:flex; flex-direction:column; padding-bottom:68px; color:var(--ash); font-family:var(--mono); }
    .r2b-bar { display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:8px 14px;
      padding:10px clamp(12px,2.4vw,24px); background:rgba(5,4,4,.8); border-bottom:1px solid rgba(207,181,59,.24); }
    .r2b-id { display:flex; align-items:center; gap:10px; }
    .r2b-vec { width:34px; height:34px; display:block; flex:none; }
    .r2b-mark { margin:0; font:400 clamp(22px,2.6vw,30px)/1 var(--ustav); letter-spacing:.08em; color:var(--bone); }
    .r2b-mark span { color:var(--gold); }
    .r2b-nav { display:flex; flex-wrap:wrap; gap:5px; margin:0; }
    .r2b-nav a { display:inline-flex; align-items:center; justify-content:center; min-height:32px; padding:6px 10px;
      font:700 11px/1 var(--mono); letter-spacing:.11em; text-transform:uppercase; text-decoration:none;
      color:var(--bone); background:rgba(8,7,7,.86); border:1px solid var(--iron); border-top-color:rgba(207,181,59,.45);
      box-shadow:inset 0 1px 0 rgba(232,226,210,.08); transition:color .14s, background .14s, border-color .14s; }
    .r2b-nav a:hover { color:var(--black); background:var(--gold); border-color:var(--bone); }
    .r2b-nav a:focus-visible, .r2b button:focus-visible, .r2b input:focus-visible { outline:2px solid var(--gold); outline-offset:2px; }
    .r2b-stage { flex:1; display:flex; align-items:flex-end; justify-content:flex-end; padding:clamp(14px,3vh,28px) clamp(12px,2.4vw,24px) 0; }
    .r2b-pad { width:min(440px, 100%); background:rgba(6,5,5,.86); border:1px solid var(--iron); border-right:2px solid var(--gold);
      padding:12px 13px; box-shadow:0 10px 28px rgba(0,0,0,.55); }
    .r2b-head { display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px; }
    .r2b-kicker { font:700 10px/1 var(--mono); letter-spacing:.16em; text-transform:uppercase; color:var(--gold); }
    .r2b-btn { font:700 10px/1 var(--mono); letter-spacing:.09em; text-transform:uppercase; color:var(--bone);
      background:rgba(14,13,12,.92); border:1px solid var(--iron); padding:5px 8px; cursor:pointer; }
    .r2b-btn:hover { color:var(--black); background:var(--gold); border-color:var(--gold); }
    .r2b-presets { display:flex; flex-wrap:wrap; gap:4px; margin-bottom:8px; }
    .r2b-form { display:flex; gap:5px; margin-bottom:9px; }
    .r2b-in { flex:1; min-width:0; padding:6px 8px; font:400 12px/1.2 var(--mono); color:var(--bone); background:rgba(12,11,10,.96); border:1px solid var(--iron); }
    .r2b-out { display:grid; grid-template-columns:64px 1fr; gap:11px; align-items:center; padding-top:9px; border-top:1px solid rgba(61,59,56,.7); }
    .r2b-px { width:64px; height:64px; image-rendering:pixelated; background:rgba(10,9,9,.95); border:1px solid var(--iron); display:block; }
    .r2b-res { font:400 12px/1.45 var(--mono); color:var(--bone); overflow-wrap:anywhere; }
    .r2b-res.err { color:#e27b66; }
    .r2b-hint { font:400 10px/1.4 var(--mono); color:var(--dust); margin-top:3px; }
    .r2b-pad[data-collapsed='1'] .r2b-fold { display:none; }
    .r2b-pad[data-collapsed='1'] { width:auto; padding:8px 10px; }
    .r2b-pad[data-collapsed='1'] .r2b-head { margin-bottom:0; }
    @media (max-width:680px) {
      .r2b-bar { flex-direction:column; align-items:stretch; padding:8px 10px; }
      .r2b-nav { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:4px; }
      .r2b-nav a { font-size:10px; padding:6px 4px; letter-spacing:.05em; }
      .r2b-stage { align-items:flex-start; justify-content:stretch; }
    }
    @media (prefers-reduced-motion:reduce) { .r2b-nav a { transition:none; } }
  `;

  const wrap = el('div', 'r2b');
  const bar = el('header', 'r2b-bar');
  const id = el('div', 'r2b-id');
  const vec = el('canvas', 'r2b-vec');
  vec.width = 68; vec.height = 68; vec.setAttribute('aria-hidden', 'true');
  const mark = el('h1', 'r2b-mark');
  mark.setAttribute('aria-label', 'MOGY.LA');
  mark.append('MOGY', el('span', '', '.'), 'LA');
  id.append(vec, mark);

  const nav = el('nav', 'r2b-nav');
  nav.setAttribute('aria-label', 'Projects and archive');
  for (const [label, href] of LINKS) { const a = el('a', '', label); a.href = href; nav.append(a); }
  bar.append(id, nav);

  const stage = el('div', 'r2b-stage');
  const pad = el('section', 'r2b-pad');
  pad.setAttribute('aria-label', 'Tiny Lisp and 16 by 16 pixel formula scratchpad');
  const head = el('div', 'r2b-head');
  head.append(el('span', 'r2b-kicker', '◈ PIXEL-LISP SCRATCHPAD'));
  const btnMin = el('button', 'r2b-btn', 'HIDE');
  btnMin.type = 'button'; btnMin.setAttribute('aria-expanded', 'true');
  head.append(btnMin);

  const fold = el('div', 'r2b-fold');
  const presets = el('div', 'r2b-presets');
  const form = el('form', 'r2b-form');
  const input = el('input', 'r2b-in');
  input.type = 'text'; input.maxLength = 512; input.value = PRESETS[0][1]; input.setAttribute('aria-label', 'S-expression input');
  const runBtn = el('button', 'r2b-btn', 'EVAL'); runBtn.type = 'submit';
  form.append(input, runBtn);

  const out = el('div', 'r2b-out');
  const px = el('canvas', 'r2b-px');
  px.width = 16; px.height = 16; px.setAttribute('aria-hidden', 'true');
  const resBox = el('div');
  const resText = el('div', 'r2b-res');
  resBox.append(resText, el('div', 'r2b-hint', 'Evaluate (fn (x y) ...) for a 16×16 plot, or any math/list expr.'));
  out.append(px, resBox);

  const pCtx = px.getContext('2d');
  function evaluate() {
    pCtx.clearRect(0, 0, 16, 16);
    resText.className = 'r2b-res';
    try {
      const val = runLisp(input.value);
      if (typeof val === 'function') {
        let lit = 0;
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (val(x, y)) {
          lit++; pCtx.fillStyle = ((x ^ y) & 3) === 0 ? '#cfb53b' : '#e8e2d2'; pCtx.fillRect(x, y, 1, 1);
        }
        resText.textContent = `λ(x,y) → ${lit}/256 px lit`;
      } else {
        const nums = Array.isArray(val) ? val : [val];
        resText.textContent = Array.isArray(val) ? `(${val.join(' ')})` : String(val);
        nums.slice(0, 16).forEach((n, row) => {
          const bits = Math.abs(Math.round(Number(n) || 0));
          for (let b = 0; b < 16; b++) if ((bits >> b) & 1) {
            pCtx.fillStyle = b % 4 === 0 ? '#cfb53b' : '#d6d0c4'; pCtx.fillRect(15 - b, row, 1, 1);
          }
        });
      }
    } catch (err) { resText.className = 'r2b-res err'; resText.textContent = `err: ${err.message}`; }
  }

  for (const [name, code] of PRESETS) {
    const b = el('button', 'r2b-btn', name); b.type = 'button';
    b.addEventListener('click', () => { input.value = code; evaluate(); });
    presets.append(b);
  }
  form.addEventListener('submit', (e) => { e.preventDefault(); evaluate(); });
  btnMin.addEventListener('click', () => {
    const c = pad.dataset.collapsed === '1';
    pad.dataset.collapsed = c ? '0' : '1';
    btnMin.textContent = c ? 'HIDE' : 'LISP';
    btnMin.setAttribute('aria-expanded', String(c));
  });

  fold.append(presets, form, out);
  pad.append(head, fold);
  stage.append(pad);
  wrap.append(bar, stage);
  root.append(style, wrap);

  // Passive accent: delicate rotating 1px wireframe octahedron beside MOGY.LA
  const vCtx = vec.getContext('2d');
  const V = [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  const E = [[0,2],[0,3],[0,4],[0,5],[1,2],[1,3],[1,4],[1,5],[2,4],[4,3],[3,5],[5,2]];
  const rm = window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, a = 0.7, last = 0;

  function drawOcta(ang) {
    vCtx.clearRect(0, 0, 68, 68);
    const cy = Math.cos(ang), sy = Math.sin(ang), cx = Math.cos(ang * 0.6), sx = Math.sin(ang * 0.6);
    const pts = V.map(([x, y, z]) => {
      const x1 = x * cy + z * sy, z1 = -x * sy + z * cy;
      const y2 = y * cx - z1 * sx, z2 = y * sx + z1 * cx;
      const p = 22 / (2.7 - z2 * 0.55);
      return [34 + x1 * p * 2.2, 34 + y2 * p * 2.2, z2];
    });
    vCtx.lineWidth = 1.25;
    for (const [i, j] of E) {
      vCtx.strokeStyle = (pts[i][2] + pts[j][2]) > 0 ? '#cfb53b' : 'rgba(214,208,196,0.45)';
      vCtx.beginPath(); vCtx.moveTo(pts[i][0], pts[i][1]); vCtx.lineTo(pts[j][0], pts[j][1]); vCtx.stroke();
    }
    vCtx.fillStyle = '#e8e2d2';
    for (const [px0, py0] of pts) vCtx.fillRect(px0 - 1, py0 - 1, 2, 2);
  }

  function tick(ts) {
    raf = 0; if (rm.matches) return;
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0;
    last = ts; a += dt * 0.55; drawOcta(a);
    raf = requestAnimationFrame(tick);
  }
  const onRm = () => { if (rm.matches && raf) { cancelAnimationFrame(raf); raf = 0; } drawOcta(a); if (!rm.matches && !raf) { last = 0; raf = requestAnimationFrame(tick); } };
  rm.addEventListener?.('change', onRm);

  evaluate(); drawOcta(a);
  if (!rm.matches) raf = requestAnimationFrame(tick);
  return () => { if (raf) cancelAnimationFrame(raf); rm.removeEventListener?.('change', onRm); };
}
