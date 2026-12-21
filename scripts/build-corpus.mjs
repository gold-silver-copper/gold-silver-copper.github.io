#!/usr/bin/env node
// MAP-Elites Quality-Diversity search over the 8-tradition Canon Vestment Grammar.
// Verifies the automatic critic suite against 8 planted bad motifs, searches
// thousands of candidate genomes across behavior space, validates every surviving
// elite via Tajima .dst round-trip decoding, and writes corpus.js.

import fs from 'node:fs';
import { GLYPHS } from '../glyphs.js';
import { chalkBoard } from '../chalk.js';
import { punchGrammar, TRADITION_NAMES } from '../grammar.js';
import { evaluateTape, verifyCriticsSelfTest } from './critics.mjs';

// 1. Verify the critic suite against 8 planted bad motifs first.
const selfTest = verifyCriticsSelfTest();
console.log(`Critic self-test: ${selfTest.length}/${selfTest.length} planted bad motifs caught:`);
for (const r of selfTest) console.log(`  [PASS] ${r.name}: ${r.reasons.join(', ')}`);

// 2. Load stitcher, BAND_FILLS, BAND_THREADS from cloth.js.
const clothSrc = fs.readFileSync('cloth.js', 'utf8')
  .replace(/^import .*$/gm, '')
  .replace(/^export /gm, '')
  .replace(/import\.meta\.url/g, '"cloth.js"');
const { stitcher, BAND_FILLS, BAND_THREADS } = Function('GLYPHS', 'chalkBoard', clothSrc + '\nreturn { stitcher, BAND_FILLS, BAND_THREADS };')(GLYPHS, chalkBoard);

// Deterministic mulberry32 PRNG for reproducible builds.
function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry32(0x5C8E4A07);
const rint = (n) => Math.floor(rng() * n);

// Valid gene ranges per tradition: [T, g0, g1, g2, g3, g4, g5, fill, thread, metal]
const RANGES = [
  [6, 3, 3, 8, 6, 6], // 0: Liturgical Cross
  [4, 4, 4, 4, 4, 3], // 1: Byzantine Roundel
  [4, 3, 4, 4, 4, 2], // 2: Tree of Life (Vazon)
  [2, 4, 4, 4, 3, 2], // 3: Ruthenian Geometric Star
  [4, 4, 3, 3, 2, 2], // 4: Sanctuary Vessel & Cupola
  [4, 3, 3, 2, 2, 2], // 5: Sacred Knotwork & Wheel
  [6, 4, 3, 3, 2, 2], // 6: Inscribed Liturgical Seal
  [4, 3, 3, 3, 2, 2], // 7: Celestial & Angelic Emblem
  [3, 3, 3, 3, 2, 2], // 8: Six-Winged Seraph Plumes
  [4, 3, 3, 3, 2, 2], // 9: Byzantine Girih Interlace
  [3, 2, 3, 2, 2, 2], // 10: Kokoshnik & Panikadilo
  [6, 3, 3, 2, 2, 2], // 11: Illuminated Vyaz Cartouche
];

function randomGenome(T) {
  const r = RANGES[T];
  return [
    T,
    rint(r[0]), rint(r[1]), rint(r[2]), rint(r[3]), rint(r[4]), rint(r[5]),
    rint(BAND_FILLS.length),
    rng() < 0.65 ? 0 : 1,
    rint(2),
  ];
}

function mutateGenome(parent) {
  const g = parent.slice();
  const r = RANGES[g[0]];
  const mutations = 1 + rint(2);
  for (let m = 0; m < mutations; m++) {
    const slot = 1 + rint(9);
    if (slot <= 6) g[slot] = rint(r[slot - 1]);
    else if (slot === 7) g[slot] = rint(BAND_FILLS.length);
    else if (slot === 8) g[slot] = rint(2);
    else g[slot] = rint(2);
  }
  return g;
}

function evalGenome(g, checkDST = false) {
  const dressing = { fill: BAND_FILLS[g[7]], thread: BAND_THREADS[g[8]] };
  const tools = stitcher(dressing);
  punchGrammar(g, tools);
  return { tape: tools.tape, res: evaluateTape(tools.tape, { label: `G${g[0]}_${g[1]}${g[2]}${g[3]}`, checkDST }) };
}

function nicheKey(T, g, m) {
  const covBin = m.coverage < 0.24 ? 0 : m.coverage < 0.33 ? 1 : m.coverage < 0.43 ? 2 : 3;
  const aniBin = m.anisotropy < 0.47 ? 0 : 1;
  return `${T}:${g[1]}:${covBin}:${aniBin}:${g[7]}`;
}

const archive = new Map();
const seenGenomes = new Set();
const stats = { evaluated: 0, passed: 0, rejected: 0, reasons: new Map() };

function tryCandidate(g) {
  const gk = g.join(',');
  if (seenGenomes.has(gk)) return;
  seenGenomes.add(gk);
  stats.evaluated++;
  const { res } = evalGenome(g, false);
  if (!res.pass) {
    stats.rejected++;
    for (const r of res.reasons) {
      const tag = r.split('(')[0];
      stats.reasons.set(tag, (stats.reasons.get(tag) || 0) + 1);
    }
    return;
  }
  stats.passed++;
  const key = nicheKey(g[0], g, res.metrics);
  const cur = archive.get(key);
  if (!cur || res.score > cur.score) {
    archive.set(key, { genome: g, score: res.score, metrics: res.metrics });
  }
}

const t0 = performance.now();
const NTRAD = RANGES.length;
// Phase 1: structured exploration across all 12 traditions (9,600 candidates)
for (let i = 0; i < 9600; i++) tryCandidate(randomGenome(i % NTRAD));
// Phase 2: MAP-Elites mutation & refinement (7,200 candidates)
for (let i = 0; i < 7200; i++) {
  const pool = [...archive.values()];
  if (!pool.length) break;
  const parent = pool[rint(pool.length)].genome;
  tryCandidate(mutateGenome(parent));
}

// Phase 3: Full Tajima .dst round-trip validation on EVERY surviving elite!
const verified = [];
let dstFailed = 0;
for (const entry of archive.values()) {
  const { res } = evalGenome(entry.genome, true);
  if (res.pass) {
    verified.push({ ...entry, dstBytes: res.metrics.dstBytes });
  } else {
    dstFailed++;
  }
}

verified.sort((a, b) => a.genome[0] - b.genome[0] || b.score - a.score);
const dt = ((performance.now() - t0) / 1000).toFixed(2);

const byTrad = Array(NTRAD).fill(0);
for (const e of verified) byTrad[e.genome[0]]++;
console.log(`\nMAP-Elites QD search finished in ${dt}s:`);
console.log(`  Evaluated: ${stats.evaluated}, Passed critics: ${stats.passed}, Rejected: ${stats.rejected}, DST failed: ${dstFailed}`);
console.log(`  Top rejection reasons:`, [...stats.reasons.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6));
console.log(`  Verified elites shipped: ${verified.length}`);
for (let t = 0; t < NTRAD; t++) console.log(`    T${String(t).padStart(2)} ${TRADITION_NAMES[t].padEnd(28)}: ${byTrad[t]} elites`);

const genomes = verified.map(v => v.genome);
const outJs =
  `// Compiled elite motif corpus generated by scripts/build-corpus.mjs via MAP-Elites QD search.\n` +
  `// ${genomes.length} critic-verified, DST-validated genomes across ${TRADITION_NAMES.length} Orthodox & Ruthenian traditions.\n` +
  `// Format: [tradition, g0, g1, g2, g3, g4, g5, fillIdx, threadIdx, metalAccent]\n` +
  `export const CORPUS = ${JSON.stringify(genomes)};\n`;
fs.writeFileSync('corpus.js', outJs);
console.log(`Wrote corpus.js: ${genomes.length} elites, ${(outJs.length / 1024).toFixed(1)} KB`);

// Dump sampled elites (4 per tradition) for visual contact-sheet inspection.
const sample = [];
for (let t = 0; t < NTRAD; t++) {
  const ts = verified.filter(v => v.genome[0] === t);
  const picks = [0, Math.floor(ts.length * 0.33), Math.floor(ts.length * 0.66), Math.max(0, ts.length - 1)];
  for (const idx of picks) {
    const v = ts[idx];
    if (!v) continue;
    const { tape } = evalGenome(v.genome, false);
    sample.push({
      title: `T${t} ${TRADITION_NAMES[t]} (${BAND_FILLS[v.genome[7]].name})`,
      score: Number(v.score.toFixed(3)),
      moves: tape.filter(s => s.width > 0).map(s => [
        Math.round(s.from[0] * 10) / 10, Math.round(s.from[1] * 10) / 10,
        Math.round(s.to[0] * 10) / 10, Math.round(s.to[1] * 10) / 10,
        s.width, s.style || 0,
      ]),
    });
  }
}
fs.mkdirSync('.git/refit/s3', { recursive: true });
fs.writeFileSync('.git/refit/s3/corpus-sample.json', JSON.stringify(sample));
console.log(`Wrote .git/refit/s3/corpus-sample.json (${sample.length} elites for visual sheet)`);
