// Entry 10: TRACKER SCRIPTORIUM — Live-Code Score & Monobook Oscilloscope
// Handcoded ES module (zero imports, zero external assets, zero audio).

const NAV_LINKS = [
  { label: 'Lantern', href: './lantern/' },
  { label: 'Gunfight', href: './gunfight/' },
  { label: 'ChinaRL', href: './chinarl/' },
  { label: 'szczja', href: './szczja/app/index.html' },
  { label: 'Ruthenian', href: './ruthenian/' },
  { label: 'Archive', href: './#archive' },
];

// Channel voices inspired by Lantern's baroque/dungeon-synth inks & mogy.la metals
const CHANNELS = [
  { id: 0, code: 'CH1', label: 'GOLD', color: '#cfb53b', bright: '#fff2be', layer: 'S1' },
  { id: 1, code: 'CH2', label: 'SILV', color: '#d6d0c4', bright: '#ffffff', layer: 'S2' },
  { id: 2, code: 'CH3', label: 'COPP', color: '#cc8340', bright: '#fbe0c4', layer: 'S3' },
  { id: 3, code: 'CH4', label: 'LOOM', color: '#9fbf9a', bright: '#e6f5dc', layer: 'S4' },
];

const BPMS = [96, 72, 120];

// Three pattern banks with harmonic Lissajous ratios + Lantern-style live-lit S-expr tokens
const BANKS = [
  {
    id: 'vespers',
    name: '01 VESPERS',
    subtitle: 'ІС ХС НИ КА · 3:2 HARMONIC ROSE',
    ratios: [
      { fx: 3, fy: 2, phase: 0.4 },
      { fx: 2, fy: 3, phase: 1.2 },
      { fx: 4, fy: 3, phase: 2.1 },
      { fx: 1, fy: 2, phase: 0.8 },
    ],
    // Each token: [text, channelIndex (-1 = syntax punctuation)]
    codeTokens: [
      ['(', -1], ['embroidery', 0], [' ', -1], [':motif', 1], [' ', -1], ['schema-cross', 0], ['\n', -1],
      ['  ', -1], [':stitch', 2], [' ', -1], ['(tatami 3 2)', 2], [' ', -1], [':silk', 1], [' ', -1], ['bone', 1], ['\n', -1],
      ['  ', -1], [':cantus', 3], [' ', -1], ['"СВѦТЫЙ БОЖЕ"', 3], [')', -1],
    ],
    rows: [
      ['D-4 01', 'A-3 02', 'F-3 03', '╬-0 04'],
      ['--- ..', '--- ..', '--- ..', '··· ..'],
      ['F-4 01', '--- ..', 'A-3 03', '--- ..'],
      ['--- ..', 'C-4 02', '--- ..', '··· ..'],
      ['A-4 01', 'E-4 02', 'D-4 03', '╬-1 04'],
      ['--- ..', '--- ..', '--- ..', '--- ..'],
      ['G-4 01', 'D-4 02', '--- ..', '··· ..'],
      ['--- ..', '--- ..', 'C-4 03', '--- ..'],
      ['F-4 01', 'A-3 02', 'D-3 03', '╬-2 04'],
      ['--- ..', '--- ..', '--- ..', '··· ..'],
      ['E-4 01', 'C-4 02', '--- ..', '--- ..'],
      ['--- ..', '--- ..', 'A-3 03', '··· ..'],
      ['D-4 01', 'A-3 02', 'F-3 03', '╬-3 04'],
      ['--- ..', 'E-4 02', '--- ..', '--- ..'],
      ['C-4 01', '--- ..', 'G-3 03', '··· ..'],
      ['--- ..', 'A-3 02', '--- ..', '--- ..'],
    ],
  },
  {
    id: 'fugue',
    name: '02 FUGUE',
    subtitle: 'ЦРЬ СЛВЫ · 5:4 COPPER COUNTERPOINT',
    ratios: [
      { fx: 5, fy: 4, phase: 0.2 },
      { fx: 3, fy: 5, phase: 1.5 },
      { fx: 5, fy: 2, phase: 0.9 },
      { fx: 4, fy: 3, phase: 2.3 },
    ],
    codeTokens: [
      ['(', -1], ['embroidery', 0], [' ', -1], [':motif', 2], [' ', -1], ['copper-knot', 2], ['\n', -1],
      ['  ', -1], [':voices', 1], [' ', -1], ['(fugue 5 4)', 0], [' ', -1], [':rim', 2], [' ', -1], ['bullion', 1], ['\n', -1],
      ['  ', -1], [':layer', 3], [' ', -1], ['"S2 SLOVNIK"', 3], [')', -1],
    ],
    rows: [
      ['E-4 01', '--- ..', 'B-3 03', '╬-0 04'],
      ['G-4 01', 'B-3 02', '--- ..', '--- ..'],
      ['B-4 01', '--- ..', 'E-4 03', '··· ..'],
      ['--- ..', 'D-4 02', '--- ..', '--- ..'],
      ['A-4 01', 'C-4 02', 'F#4 03', '╬-1 04'],
      ['--- ..', '--- ..', '--- ..', '··· ..'],
      ['G-4 01', 'B-3 02', 'E-4 03', '--- ..'],
      ['F#4 01', '--- ..', '--- ..', '--- ..'],
      ['E-4 01', 'G-3 02', 'B-3 03', '╬-2 04'],
      ['--- ..', 'A-3 02', '--- ..', '··· ..'],
      ['D-4 01', '--- ..', 'A-3 03', '--- ..'],
      ['E-4 01', 'B-3 02', '--- ..', '--- ..'],
      ['F#4 01', 'D-4 02', 'A-3 03', '╬-3 04'],
      ['--- ..', '--- ..', '--- ..', '··· ..'],
      ['G-4 01', 'E-4 02', 'B-3 03', '--- ..'],
      ['B-4 01', '--- ..', '--- ..', '--- ..'],
    ],
  },
  {
    id: 'stitch',
    name: '03 STITCH',
    subtitle: 'МЛ РБ · 7:5 TWILL WEAVE',
    ratios: [
      { fx: 7, fy: 5, phase: 0.7 },
      { fx: 5, fy: 7, phase: 1.8 },
      { fx: 3, fy: 4, phase: 0.3 },
      { fx: 6, fy: 5, phase: 2.5 },
    ],
    codeTokens: [
      ['(', -1], ['embroidery', 0], [' ', -1], [':hoop', 3], [' ', -1], ['twill-loom', 3], ['\n', -1],
      ['  ', -1], [':chain', 0], [' ', -1], ['(knot 7 5)', 0], [' ', -1], [':ore', 2], [' ', -1], ['trinity', 2], ['\n', -1],
      ['  ', -1], [':gloss', 1], [' ', -1], ['"ГОСПОДИ"', 1], [')', -1],
    ],
    rows: [
      ['C-4 01', 'G-3 02', '--- ..', '╬-0 04'],
      ['--- ..', '--- ..', 'E-4 03', '··· ..'],
      ['E-4 01', 'B-3 02', '--- ..', '--- ..'],
      ['G-4 01', '--- ..', 'D-4 03', '╬-1 04'],
      ['--- ..', 'C-4 02', '--- ..', '··· ..'],
      ['A-4 01', '--- ..', 'E-4 03', '--- ..'],
      ['G-4 01', 'D-4 02', '--- ..', '╬-2 04'],
      ['--- ..', '--- ..', 'B-3 03', '··· ..'],
      ['E-4 01', 'C-4 02', 'G-3 03', '--- ..'],
      ['--- ..', '--- ..', '--- ..', '╬-3 04'],
      ['D-4 01', 'A-3 02', 'F-3 03', '··· ..'],
      ['--- ..', '--- ..', '--- ..', '--- ..'],
      ['C-4 01', 'G-3 02', 'E-3 03', '╬-0 04'],
      ['E-4 01', '--- ..', '--- ..', '··· ..'],
      ['G-4 01', 'B-3 02', 'D-4 03', '--- ..'],
      ['--- ..', '--- ..', '--- ..', '--- ..'],
    ],
  },
];

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function isHit(cell) {
  return cell && cell[0] !== '-' && cell[0] !== '·';
}

export function mount(root) {
  root.textContent = '';

  const style = document.createElement('style');
  style.textContent = `
    main {
      max-width: none !important;
      margin: 0 !important;
      padding: 0 !important;
      width: 100%;
      min-height: 100vh;
      position: relative;
      overflow-x: hidden;
      background: transparent;
    }
    .m10-shell {
      position: relative;
      min-height: 100vh;
      width: 100%;
      display: flex;
      flex-direction: column;
      color: var(--ash);
      font-family: var(--mono);
      isolation: isolate;
    }
    .m10-canvas {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      pointer-events: none;
      z-index: 0;
    }

    /* Monobook-inspired notched top namespace bar */
    .m10-top {
      position: relative;
      z-index: 3;
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 8px 16px;
      padding: 10px clamp(12px, 2.2vw, 24px) 0;
      background: linear-gradient(180deg, rgba(6, 5, 5, 0.94) 0%, rgba(6, 5, 5, 0.78) 100%);
      border-bottom: 1px solid rgba(207, 181, 59, 0.36);
    }
    .m10-crest {
      display: flex;
      align-items: baseline;
      gap: 12px;
      padding-bottom: 9px;
      min-width: 0;
    }
    .m10-logo {
      margin: 0;
      font: 400 clamp(26px, 3.2vw, 38px) / 0.96 var(--ustav);
      letter-spacing: 0.07em;
      color: var(--bone);
      text-shadow: 2px 2px 0 var(--black);
      white-space: nowrap;
    }
    .m10-logo .m10-dot {
      color: var(--gold);
    }
    .m10-span {
      font: 400 11px / 1 var(--mono);
      letter-spacing: 0.08em;
      color: var(--dust);
      white-space: nowrap;
    }
    .m10-span strong {
      color: var(--gold);
      font-weight: 700;
    }

    .m10-nav {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      gap: 4px;
      margin: 0;
    }
    .m10-nav a {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: 34px;
      padding: 7px 12px 8px;
      font: 700 12px / 1 var(--mono);
      letter-spacing: 0.1em;
      text-transform: uppercase;
      text-decoration: none;
      color: var(--bone);
      background: rgba(14, 13, 12, 0.9);
      border: 1px solid var(--iron);
      border-bottom: none;
      position: relative;
      top: 1px;
      transition: background 0.14s ease, color 0.14s ease, border-color 0.14s ease;
    }
    .m10-nav a:hover {
      color: var(--gold);
      border-color: var(--gold);
      background: rgba(24, 21, 16, 0.96);
    }
    .m10-nav a:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: -2px;
      color: var(--gold);
    }

    /* Main split workspace: left tracker scriptorium + wide open embroidery/oscilloscope stage */
    .m10-body {
      position: relative;
      z-index: 2;
      flex: 1;
      display: grid;
      grid-template-columns: minmax(290px, 340px) 1fr;
      gap: 18px;
      padding: 16px clamp(12px, 2.2vw, 24px) 74px;
      align-items: start;
      pointer-events: none;
    }
    .m10-shell[data-hud='compact'] .m10-body {
      grid-template-columns: 1fr;
    }
    .m10-shell[data-hud='compact'] .m10-tracker {
      display: none;
    }

    /* Translucent FastTracker II + Lantern Live-Code Dock */
    .m10-tracker {
      pointer-events: auto;
      background: rgba(7, 6, 6, 0.84);
      border: 1px solid var(--iron);
      border-top: 2px solid var(--gold);
      box-shadow: 0 12px 36px rgba(0, 0, 0, 0.72);
      backdrop-filter: blur(4px);
      overflow: hidden;
    }
    .m10-trk-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding: 8px 10px;
      border-bottom: 1px solid var(--iron);
      background: rgba(14, 13, 12, 0.9);
      font: 700 11px / 1 var(--mono);
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--bone);
    }
    .m10-trk-head .m10-rowbadge {
      color: var(--gold);
    }

    /* Channel mute strip */
    .m10-chbar {
      display: grid;
      grid-template-columns: 28px repeat(4, minmax(0, 1fr));
      gap: 2px;
      padding: 5px 6px;
      border-bottom: 1px solid var(--iron);
      background: rgba(10, 9, 9, 0.9);
    }
    .m10-ch-idx {
      display: flex;
      align-items: center;
      justify-content: center;
      font: 700 10px / 1 var(--mono);
      color: var(--dust);
    }
    .m10-ch-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 3px;
      padding: 4px 2px;
      font: 700 10px / 1 var(--mono);
      letter-spacing: 0.06em;
      color: var(--bone);
      background: rgba(18, 17, 15, 0.92);
      border: 1px solid var(--iron);
      cursor: pointer;
    }
    .m10-ch-btn[aria-pressed='false'] {
      opacity: 0.36;
      color: var(--dust);
    }
    .m10-ch-btn:hover {
      border-color: var(--gold);
    }
    .m10-ch-btn:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: 1px;
    }
    .m10-vu {
      width: 82%;
      height: 3px;
      background: rgba(61, 59, 56, 0.45);
      overflow: hidden;
    }
    .m10-vu-fill {
      height: 100%;
      width: 0%;
      transition: width 0.09s linear;
    }

    /* Scrolling hex pattern rows */
    .m10-grid {
      padding: 4px 6px;
      font: 400 11px / 1.55 var(--mono);
      font-variant-numeric: tabular-nums;
    }
    .m10-row {
      display: grid;
      grid-template-columns: 28px repeat(4, minmax(0, 1fr));
      gap: 2px;
      padding: 1px 2px;
      border-left: 2px solid transparent;
    }
    .m10-row.beat {
      background: rgba(232, 226, 210, 0.03);
    }
    .m10-row.active {
      background: rgba(207, 181, 59, 0.16);
      border-left-color: var(--gold);
      color: var(--bone);
    }
    .m10-rnum {
      color: var(--dust);
      text-align: center;
      font-weight: 700;
    }
    .m10-row.active .m10-rnum {
      color: var(--gold);
    }
    .m10-cell {
      text-align: center;
      white-space: nowrap;
      overflow: hidden;
    }
    .m10-cell.muted {
      opacity: 0.25;
    }

    /* Lantern-inspired live-lit homoiconic S-expression score */
    .m10-score {
      margin: 0;
      padding: 9px 10px 10px;
      border-top: 1px solid var(--iron);
      background: rgba(5, 4, 4, 0.78);
      font: 400 11px / 1.55 var(--mono);
      color: var(--dust);
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }
    .m10-tok {
      transition: color 0.22s ease, text-shadow 0.22s ease;
    }

    /* Open right/center embroidery & oscilloscope header */
    .m10-stage {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      text-align: right;
      padding: 4px 4px 0;
      pointer-events: none;
    }
    .m10-stage-mark {
      margin: 0;
      font: 400 clamp(38px, 6.2vw, 76px) / 0.94 var(--ustav);
      letter-spacing: 0.07em;
      color: var(--bone);
      text-shadow: 0 2px 0 var(--black), 3px 3px 0 var(--black), 0 0 24px rgba(5, 4, 4, 0.95);
    }
    .m10-stage-mark .m10-dot {
      color: var(--gold);
    }
    .m10-stage-sub {
      margin: 6px 0 0;
      padding: 4px 9px;
      background: rgba(5, 4, 4, 0.74);
      border: 1px solid rgba(207, 181, 59, 0.3);
      font: 700 11px / 1.2 var(--mono);
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--gold);
    }

    /* Bottom-left transport & bank deck (clears bottom-right Embroidery toggle) */
    .m10-controls {
      position: fixed;
      left: 14px;
      bottom: 14px;
      z-index: 4;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 5px;
      max-width: calc(100vw - 168px);
      padding: 6px 8px;
      background: rgba(7, 6, 6, 0.9);
      border: 1px solid var(--iron);
      border-bottom: 2px solid var(--gold);
      box-shadow: 0 8px 26px rgba(0, 0, 0, 0.75);
    }
    .m10-btn {
      font: 700 11px / 1 var(--mono);
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--bone);
      background: var(--soot);
      border: 1px solid var(--iron);
      padding: 7px 9px;
      min-height: 30px;
      cursor: pointer;
    }
    .m10-btn:hover {
      border-color: var(--gold);
      color: var(--gold);
    }
    .m10-btn[aria-pressed='true'] {
      background: var(--gold);
      color: var(--black);
      border-color: var(--gold);
    }
    .m10-btn:focus-visible {
      outline: 2px solid var(--gold);
      outline-offset: 2px;
    }

    @media (max-width: 820px) {
      .m10-top {
        flex-direction: column;
        align-items: stretch;
        gap: 6px;
        padding: 10px 10px 0;
      }
      .m10-crest {
        justify-content: space-between;
        padding-bottom: 2px;
      }
      .m10-nav {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 4px;
      }
      .m10-nav a {
        padding: 7px 4px;
        font-size: 11px;
        letter-spacing: 0.05em;
      }
      .m10-body {
        grid-template-columns: 1fr;
        gap: 12px;
        padding: 10px 10px 118px;
      }
      .m10-stage {
        order: -1;
        align-items: flex-start;
        text-align: left;
      }
      .m10-stage-mark {
        font-size: clamp(32px, 9vw, 46px);
      }
      .m10-controls {
        left: 10px;
        bottom: 56px;
        max-width: calc(100vw - 20px);
        padding: 5px 6px;
      }
    }

    @media (max-width: 400px) {
      .m10-span {
        display: none;
      }
      .m10-btn {
        font-size: 10px;
        padding: 6px 7px;
      }
      .m10-grid {
        font-size: 10px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .m10-nav a, .m10-tok, .m10-vu-fill {
        transition: none;
      }
    }
  `;

  const shell = el('div', 'm10-shell');
  shell.dataset.hud = 'full';

  const canvas = document.createElement('canvas');
  canvas.className = 'm10-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  // Top Monobook Bar
  const top = el('header', 'm10-top');
  const crest = el('div', 'm10-crest');
  const logo = el('h1', 'm10-logo');
  logo.setAttribute('aria-label', 'MOGY.LA');
  logo.append('MOGY', el('span', 'm10-dot', '.'), 'LA');
  const spanStatus = el('div', 'm10-span');
  const spanState = el('strong', '', 'working');
  const spanMeta = el('span', '', ' · 96 BPM · PTN 01');
  spanStatus.append('scriptorium · ', spanState, spanMeta);
  crest.append(logo, spanStatus);

  const nav = el('nav', 'm10-nav');
  nav.setAttribute('aria-label', 'Primary sections');
  for (const item of NAV_LINKS) {
    const a = el('a', '', item.label);
    a.href = item.href;
    nav.append(a);
  }
  top.append(crest, nav);

  // Split Workspace
  const body = el('div', 'm10-body');

  // Left Tracker Scriptorium Panel
  const tracker = el('section', 'm10-tracker');
  tracker.setAttribute('aria-label', 'Visual pattern tracker and live score');

  const trkHead = el('div', 'm10-trk-head');
  const trkName = el('span', '', '01 VESPERS');
  const trkRowBadge = el('span', 'm10-rowbadge', 'ROW 04 / 0F');
  trkHead.append(trkName, trkRowBadge);

  const chBar = el('div', 'm10-chbar');
  chBar.append(el('div', 'm10-ch-idx', 'HX'));

  const chButtons = [];
  const vuFills = [];
  for (const ch of CHANNELS) {
    const btn = el('button', 'm10-ch-btn');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', 'true');
    btn.setAttribute('aria-label', `Toggle ${ch.code} ${ch.label}`);
    const lbl = el('span', '', ch.label);
    lbl.style.color = ch.color;
    const vu = el('div', 'm10-vu');
    const fill = el('div', 'm10-vu-fill');
    fill.style.background = ch.color;
    vu.append(fill);
    btn.append(lbl, vu);
    chBar.append(btn);
    chButtons.push(btn);
    vuFills.push(fill);
  }

  const grid = el('div', 'm10-grid');
  const scorePre = el('pre', 'm10-score');

  tracker.append(trkHead, chBar, grid, scorePre);

  // Right/Center Open Stage Labels
  const stage = el('section', 'm10-stage');
  stage.setAttribute('aria-label', 'MOGY.LA oscilloscope over embroidery');
  const stageMark = el('div', 'm10-stage-mark');
  stageMark.setAttribute('aria-hidden', 'true');
  stageMark.append('MOGY', el('span', 'm10-dot', '.'), 'LA');
  const stageSub = el('div', 'm10-stage-sub', BANKS[0].subtitle);
  stage.append(stageMark, stageSub);

  body.append(tracker, stage);

  // Bottom-Left Controls
  const controls = el('div', 'm10-controls');
  controls.setAttribute('role', 'region');
  controls.setAttribute('aria-label', 'Tracker transport controls');

  const btnBank = el('button', 'm10-btn', 'BANK: 01 VESPERS');
  btnBank.type = 'button';
  const btnBpm = el('button', 'm10-btn', 'BPM: 96');
  btnBpm.type = 'button';
  const btnHud = el('button', 'm10-btn', 'HUD: FULL');
  btnHud.type = 'button';
  btnHud.setAttribute('aria-pressed', 'false');
  const btnPlay = el('button', 'm10-btn', 'HOLD');
  btnPlay.type = 'button';
  btnPlay.setAttribute('aria-pressed', 'false');
  const btnStep = el('button', 'm10-btn', 'STEP');
  btnStep.type = 'button';

  controls.append(btnBank, btnBpm, btnHud, btnPlay, btnStep);

  shell.append(canvas, top, body, controls);
  root.append(style, shell);

  const ctx = canvas.getContext('2d');
  const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  const state = {
    bankIdx: 0,
    bpmIdx: 0,
    compactHud: false,
    paused: reducedQuery.matches,
    muted: [false, false, false, false],
    energy: [0.85, 0.72, 0.68, 0.8],
    row: 4,
    rowFrac: 0,
    t: 3.1,
    lastTs: 0,
    w: 1,
    h: 1,
    dpr: 1,
    sparks: [],
    tokenSpans: [],
    raf: 0,
  };

  function buildScoreTokens() {
    scorePre.textContent = '';
    state.tokenSpans = [];
    const bank = BANKS[state.bankIdx];
    for (const [text, ch] of bank.codeTokens) {
      if (ch < 0) {
        scorePre.append(document.createTextNode(text));
      } else {
        const span = el('span', 'm10-tok', text);
        span.dataset.ch = String(ch);
        scorePre.append(span);
        state.tokenSpans.push({ span, ch });
      }
    }
    updateScoreGlow();
  }

  function updateScoreGlow() {
    for (const item of state.tokenSpans) {
      const ch = CHANNELS[item.ch];
      const e = state.muted[item.ch] ? 0 : state.energy[item.ch];
      if (e > 0.45) {
        item.span.style.color = ch.bright;
        item.span.style.textShadow = `0 0 10px ${ch.color}`;
      } else if (e > 0.14) {
        item.span.style.color = ch.color;
        item.span.style.textShadow = 'none';
      } else {
        item.span.style.color = state.muted[item.ch] ? '#44403b' : '#857c70';
        item.span.style.textShadow = 'none';
      }
    }
  }

  function renderPatternGrid() {
    const bank = BANKS[state.bankIdx];
    const compactRows = state.w < 820 ? 5 : 9;
    const half = Math.floor(compactRows / 2);
    grid.textContent = '';

    for (let offset = -half; offset <= half; offset++) {
      const rIdx = ((state.row + offset) % 16 + 16) % 16;
      const rowData = bank.rows[rIdx];
      const rowEl = el(
        'div',
        `m10-row${offset === 0 ? ' active' : ''}${rIdx % 4 === 0 ? ' beat' : ''}`,
      );
      rowEl.append(el('span', 'm10-rnum', rIdx.toString(16).toUpperCase().padStart(2, '0')));

      for (let c = 0; c < 4; c++) {
        const text = rowData[c];
        const cell = el('span', `m10-cell${state.muted[c] ? ' muted' : ''}`, text);
        if (isHit(text) && !state.muted[c]) {
          cell.style.color = offset === 0 ? CHANNELS[c].bright : CHANNELS[c].color;
        } else {
          cell.style.color = '#5c554c';
        }
        rowEl.append(cell);
      }
      grid.append(rowEl);
    }

    trkRowBadge.textContent = `ROW ${state.row.toString(16).toUpperCase().padStart(2, '0')} / 0F`;
  }

  function syncUI() {
    const bank = BANKS[state.bankIdx];
    const bpm = BPMS[state.bpmIdx];
    trkName.textContent = bank.name;
    stageSub.textContent = bank.subtitle;
    btnBank.textContent = `BANK: ${bank.name}`;
    btnBpm.textContent = `BPM: ${bpm}`;
    btnHud.textContent = state.compactHud ? 'HUD: COMPACT' : 'HUD: FULL';
    btnHud.setAttribute('aria-pressed', String(state.compactHud));
    shell.dataset.hud = state.compactHud ? 'compact' : 'full';
    btnPlay.textContent = state.paused ? 'PLAY' : 'HOLD';
    btnPlay.setAttribute('aria-pressed', String(state.paused));
    spanState.textContent = state.paused ? 'held' : 'working';
    spanMeta.textContent = ` · ${bpm} BPM · PTN 0${state.bankIdx + 1}`;
    for (let c = 0; c < 4; c++) {
      chButtons[c].setAttribute('aria-pressed', String(!state.muted[c]));
    }
    renderPatternGrid();
    updateScoreGlow();
  }

  function triggerRow(rIdx) {
    const rowData = BANKS[state.bankIdx].rows[rIdx];
    const cx = getStageCenterX();
    const cy = getStageCenterY();

    for (let c = 0; c < 4; c++) {
      if (!state.muted[c] && isHit(rowData[c])) {
        state.energy[c] = 1.0;
        // Spawn gentle phosphor sparks around the Lissajous knot on note hits (Lantern inspiration)
        if (!state.paused && state.sparks.length < 48) {
          const ang = state.t * (1.2 + c * 0.4) + c * 1.57;
          const dist = Math.min(state.w, state.h) * (0.14 + 0.04 * c);
          state.sparks.push({
            x: cx + Math.cos(ang) * dist,
            y: cy + Math.sin(ang) * dist * 0.72,
            vx: Math.cos(ang) * 24,
            vy: Math.sin(ang) * 24 - 8,
            color: CHANNELS[c].bright,
            life: 1,
          });
        }
      }
    }
    renderPatternGrid();
  }

  function getStageCenterX() {
    if (state.w >= 820 && !state.compactHud) {
      return 360 + (state.w - 360) * 0.5;
    }
    return state.w * 0.5;
  }

  function getStageCenterY() {
    return state.h * (state.w < 820 ? 0.4 : 0.54);
  }

  function resize() {
    state.w = Math.max(320, window.innerWidth);
    state.h = Math.max(400, window.innerHeight);
    state.dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(state.w * state.dpr);
    canvas.height = Math.round(state.h * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
    renderPatternGrid();
    renderCanvas(state.t, 0);
  }

  function renderCanvas(t, dt) {
    ctx.clearRect(0, 0, state.w, state.h);

    const bank = BANKS[state.bankIdx];
    const cx = getStageCenterX();
    const cy = getStageCenterY();
    const availW = state.w >= 820 && !state.compactHud ? state.w - 390 : state.w - 40;
    const availH = state.h - (state.w < 820 ? 320 : 190);
    const rx = Math.max(76, Math.min(availW * 0.38, 300));
    const ry = Math.max(64, Math.min(availH * 0.34, 210));

    // Subtle brass crosshair ticks marking the embroidery hoop stage (keeps center transparent!)
    ctx.save();
    ctx.strokeStyle = 'rgba(207, 181, 59, 0.22)';
    ctx.lineWidth = 1;
    const tick = 14;
    ctx.beginPath();
    ctx.moveTo(cx - rx - 14, cy);
    ctx.lineTo(cx - rx - 14 + tick, cy);
    ctx.moveTo(cx + rx + 14 - tick, cy);
    ctx.lineTo(cx + rx + 14, cy);
    ctx.moveTo(cx, cy - ry - 14);
    ctx.lineTo(cx, cy - ry - 14 + tick);
    ctx.moveTo(cx, cy + ry + 14 - tick);
    ctx.lineTo(cx, cy + ry + 14);
    ctx.stroke();

    // Parametric Lissajous stitch-oscilloscope beams for each active channel
    const samples = 180;
    for (let c = 0; c < 4; c++) {
      if (state.muted[c]) continue;
      const ch = CHANNELS[c];
      const ratio = bank.ratios[c];
      const e = state.energy[c];
      const scale = 0.72 + c * 0.08 + e * 0.08;
      const phaseDrift = t * (0.32 + c * 0.07) + ratio.phase;

      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const u = (i / samples) * Math.PI * 2;
        const x = cx + Math.sin(u * ratio.fx + phaseDrift) * rx * scale;
        const y = cy + Math.sin(u * ratio.fy + phaseDrift * 0.65) * ry * scale;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = e > 0.62 ? ch.bright : ch.color;
      ctx.globalAlpha = 0.16 + e * 0.42;
      ctx.lineWidth = 1.0 + e * 1.1;
      ctx.stroke();

      // Moving phosphor beam head dot along the harmonic curve
      const headU = (t * (0.9 + c * 0.22)) % (Math.PI * 2);
      const hx = cx + Math.sin(headU * ratio.fx + phaseDrift) * rx * scale;
      const hy = cy + Math.sin(headU * ratio.fy + phaseDrift * 0.65) * ry * scale;
      ctx.globalAlpha = 0.45 + e * 0.5;
      ctx.fillStyle = ch.bright;
      ctx.beginPath();
      ctx.arc(hx, hy, 2.2 + e * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // Horizontal dual-beam oscilloscope baseline along bottom open margin (desktop)
    if (state.w >= 600) {
      const scopeX = state.w >= 820 && !state.compactHud ? 378 : 24;
      const scopeW = Math.max(180, state.w - scopeX - 180);
      const scopeY = state.h - 46;
      const pts = 96;
      ctx.beginPath();
      for (let i = 0; i <= pts; i++) {
        const f = i / pts;
        const x = scopeX + f * scopeW;
        let sum = 0;
        for (let c = 0; c < 4; c++) {
          if (state.muted[c]) continue;
          sum +=
            Math.sin(f * Math.PI * (4 + c * 3) + t * (2.4 + c * 0.6)) *
            (0.25 + state.energy[c] * 0.75);
        }
        const env = Math.sin(f * Math.PI);
        const y = scopeY + sum * env * 6.5;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = '#cfb53b';
      ctx.globalAlpha = 0.52;
      ctx.lineWidth = 1.25;
      ctx.stroke();
    }

    // Sparks
    for (let i = state.sparks.length - 1; i >= 0; i--) {
      const sp = state.sparks[i];
      if (!state.paused && dt > 0) {
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.life -= dt * 1.1;
      }
      if (sp.life <= 0) {
        state.sparks.splice(i, 1);
        continue;
      }
      ctx.globalAlpha = sp.life * 0.85;
      ctx.fillStyle = sp.color;
      ctx.fillRect(sp.x - 1.2, sp.y - 1.2, 2.4, 2.4);
    }

    ctx.restore();

    // Sync VU meters
    for (let c = 0; c < 4; c++) {
      const pct = state.muted[c] ? 0 : Math.round(state.energy[c] * 100);
      vuFills[c].style.width = `${pct}%`;
    }
  }

  function loop(ts) {
    state.raf = 0;
    if (state.paused) return;
    if (!state.lastTs) state.lastTs = ts;
    const dt = Math.min(0.05, (ts - state.lastTs) / 1000);
    state.lastTs = ts;
    state.t += dt;

    // Gentle exponential decay on channel luminescence (Lantern sustain/decay spirit)
    for (let c = 0; c < 4; c++) {
      state.energy[c] = Math.max(0.06, state.energy[c] * Math.exp(-dt * 2.4));
    }

    // Advance tracker playhead at 2 rows per beat (smooth, musical, never fast flashing)
    const rowsPerSec = (BPMS[state.bpmIdx] / 60) * 2;
    state.rowFrac += dt * rowsPerSec;
    if (state.rowFrac >= 1) {
      const steps = Math.floor(state.rowFrac);
      state.rowFrac -= steps;
      state.row = (state.row + steps) % 16;
      triggerRow(state.row);
    }

    updateScoreGlow();
    renderCanvas(state.t, dt);
    state.raf = requestAnimationFrame(loop);
  }

  function startLoop() {
    if (state.paused || state.raf) return;
    state.lastTs = 0;
    state.raf = requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (state.raf) {
      cancelAnimationFrame(state.raf);
      state.raf = 0;
    }
  }

  function toggleChannel(c) {
    state.muted[c] = !state.muted[c];
    syncUI();
    renderCanvas(state.t, 0);
  }

  function stepRow() {
    state.paused = true;
    stopLoop();
    state.row = (state.row + 1) % 16;
    state.t += 0.4;
    for (let c = 0; c < 4; c++) state.energy[c] *= 0.55;
    triggerRow(state.row);
    syncUI();
    renderCanvas(state.t, 0);
  }

  // Event bindings
  chButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => toggleChannel(idx));
  });

  btnBank.addEventListener('click', () => {
    state.bankIdx = (state.bankIdx + 1) % BANKS.length;
    buildScoreTokens();
    triggerRow(state.row);
    syncUI();
    renderCanvas(state.t, 0);
  });

  btnBpm.addEventListener('click', () => {
    state.bpmIdx = (state.bpmIdx + 1) % BPMS.length;
    syncUI();
  });

  btnHud.addEventListener('click', () => {
    state.compactHud = !state.compactHud;
    syncUI();
    renderCanvas(state.t, 0);
  });

  btnPlay.addEventListener('click', () => {
    state.paused = !state.paused;
    syncUI();
    if (state.paused) stopLoop();
    else startLoop();
  });

  btnStep.addEventListener('click', stepRow);

  const onKeyDown = (e) => {
    if (document.body.classList.contains('watching')) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    const k = e.key.toLowerCase();
    if (k === 'b') {
      state.bankIdx = (state.bankIdx + 1) % BANKS.length;
      buildScoreTokens();
      triggerRow(state.row);
      syncUI();
      renderCanvas(state.t, 0);
    } else if (k === 't') {
      state.bpmIdx = (state.bpmIdx + 1) % BPMS.length;
      syncUI();
    } else if (k === 'h') {
      state.compactHud = !state.compactHud;
      syncUI();
      renderCanvas(state.t, 0);
    } else if (k === '1' || k === '2' || k === '3' || k === '4') {
      toggleChannel(Number(k) - 1);
    } else if (e.key === ' ' && document.activeElement?.tagName !== 'BUTTON' && document.activeElement?.tagName !== 'A') {
      e.preventDefault();
      state.paused = !state.paused;
      syncUI();
      if (state.paused) stopLoop();
      else startLoop();
    } else if (k === '.') {
      stepRow();
    }
  };

  const onReducedChange = (e) => {
    state.paused = e.matches;
    syncUI();
    if (state.paused) {
      stopLoop();
      renderCanvas(state.t, 0);
    } else {
      startLoop();
    }
  };

  window.addEventListener('resize', resize);
  window.addEventListener('keydown', onKeyDown);
  reducedQuery.addEventListener?.('change', onReducedChange);

  buildScoreTokens();
  syncUI();
  resize();
  if (!state.paused) startLoop();

  return () => {
    stopLoop();
    window.removeEventListener('resize', resize);
    window.removeEventListener('keydown', onKeyDown);
    reducedQuery.removeEventListener?.('change', onReducedChange);
  };
}
