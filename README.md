# gold.silver.copper – grift.rs

My website: plain HTML with four tabs and Slovnik, dressed as the analav of the great schema (white on black, with a little gold, silver and copper) over a procedural embroidered cloth.

**Live site:** [grift.rs](https://grift.rs)

## Tabs

- **Home** — the analav, what is here, games and demos.
- **Grift** — the [grift](https://github.com/gold-silver-copper/grift) Lisp, with a REPL: grift 7.0.0 compiled to WebAssembly, running in a worker.
- **Ruthenian** — [Slovnik](https://grift.rs/ruthenian/), the dictionary of the [Ruthenian](https://github.com/gold-silver-copper/ruthenian) language, written in Ruthenian. It is not in this repository: the `ruthenian` repository publishes it as its own GitHub Pages site, which the `grift.rs` domain serves at `/ruthenian/`. It hangs this site's cloth (`../cloth.js`) and uses its fonts (`../fonts/`).
- **Linguistics** — [flexion](https://github.com/gold-silver-copper/flexion) and the other linguistics and readable-model experiments.
- **Ratatui** — terminal work. This tab alone is a ratatui application, drawn by [Ratzilla](https://github.com/ratatui/ratzilla) with [TachyonFX](https://github.com/ratatui/tachyonfx), in an iframe.

## Layout

```
index.html        the page: every tab's markup            (hand-written)
site.css          the look                                (hand-written)
site.js           tabs, REPL, ison                       (hand-written)
cloth.js          the cloth; /ruthenian/ loads it too     (hand-written)
chalk.js          CPU signed-distance evaluator & layouts (hand-written)
grammar.js        8-tradition Orthodox & Ruthenian grammar(hand-written)
dst.js            Tajima .dst encoder & round-trip decoder(hand-written)
glyphs.js         compiled Monomakh Unicode outlines      (generated)
corpus.js         MAP-Elites curated motif corpus         (generated)
scripts/          glyph compiler, critics & QD search     (build tools)
grift-worker.js   the REPL's worker                       (hand-written)
sw.js             removes the service worker the old site installed
fonts/            JetBrains Mono, Iosevka, Monomakh Unicode (SIL OFL)

web/              Rust source of the WebAssembly module
  grift-repl/       one grift session: text in, text out
pkg/              its build output                        (generated)

code/             Rust source of the ratatui tab (trunk project)
tui/              its build output                        (generated)
md-tui/           vendored markdown renderer the ratatui tab's blog uses
```

GitHub Pages serves the repository root, so `pkg/` and `tui/` are committed.

## The cloth

`cloth.js` sews an endless great-schema robe behind the page with WebGL 2, at the screen's resolution (capped at 2.5 million pixels, and lowered if frames come slowly). There is one way to embroider: a tape of needle moves, sewn stitch by stitch into a hoop. Nothing is unpicked. The eye climbs the cloth, so the cloth goes down the screen; a panel is sewn as it comes into view at the top, stays sewn, and is forgotten once it has left. The screen is drawn in six small full-screen passes — the ground (black wool twill and what every hoop's needle has laid so far), the light, the needle and its thread, and a glow of three more — plus one instanced stitch pass that writes newly completed stitches directly into persistent hoop layers. All design planning, signed-distance evaluation (`chalk.js`), grammar interpretation (`grammar.js`) and vector lettering (`glyphs.js`) run off-thread in a module worker with zero GPU readbacks. The shader passes are small on purpose: one large fragment shader made Mesa's Apple GPU compiler spill registers to scratch memory, halting the GPU; keeping every pass well under 92 half-registers (at most 87, with 0 scratch and full 1024-thread occupancy) keeps it off that path. At start-up WebGL 2 limits and framebuffer completeness are verified, each full-screen program is asked for a known colour on a valid 4×4 target, and the stitch program sews a test thread. A wrong answer, a framebuffer error, a lost context, no WebGL 2 or no half-float targets, and the cloth is sewn with Canvas 2D instead — using the exact same CPU digitiser (motifs, corpus, chalk designs, cartouches, monumental icons and vector lettering), without shader relief — and a startup failure is remembered. `?view=canvas` and `?view=webgl` choose by hand, `?view=embroidery` (optionally `&palette=...`) shows the cloth alone, `?view=plain` disables it.

- **Layout**: the cloth is organized into `6×6` macro-vestment chapters (*Analav*, *Polystavrion*, *Vazon*, *Psalter*) with continuous vertical golden orphrey columns along every sixth gutter and coherent regional motif/Psalter cadence. Within each chapter, `laidOut` decides whether a panel is whole, cut into halves or quarters, one half of a `1×2` Calvary cartouche (rocky cave with Adam's skull, full-height 8-pointed cross, Lance and Sponge-reed, radiant *siyanie*, crowning Seraph, and Great Schema inscriptions), or one quadrant of a `2×2` monumental spanning icon (Grand Calvary with Four Seraphim, Grand *Kupina* Star-Mandorla, or Grand Quincunx & Chi-Rho Seal) framed seamlessly across four hoops with interior seams and central clasp suppressed. The borders and `chalk.js` both ask `laidOut`, so they cannot disagree.
- **Borders**: `punchBorders` sews what goes round a panel directly as stitches; no shader draws it. There are four single-panel frames (plain rule, corners bitten out with pearls, chamfered with an inner cord, pearl-beaded galloon), continuous outer bitten-out frames with waist pearls for `1×2` cartouches and `2×2` monuments, twelve friezes for the ribbons between columns and the bands between rows (diamond chain, over-under two-strand *pletenie* braid, Greek key, Ruthenian diamond-with-hooks, grapevine *rinceau*, crosses in diamonds, scalloped arcade, wolf's-tooth chevron, linked chain, three-strand plait *kosa*, heart palmette, battlement *zubatka*), seven clasps (*naugol'niki*) at the crossroads, and deterministic Wang-tile edge-port botanical scrolls bridging shared borders continuously across neighboring panels. Roughly a quarter of columns carry continuous phase-coherent climbing vines whose stems and tendrils thread cleanly across clasps from panel to panel. A band carries either a frieze or one phrase of a prayer (six liturgical prayers plus four running Psalter cycles: Psalms 90, 50, 26 and 102), laid whole between its two clasps and scaled to fit so no word is cut. A panel that is cut into pieces takes the plain frame so the cords round its pieces clear it, and all hoops of a spanning composition share one trim and metallic ore.
- **Embroidery**: every page visit starts on a fresh random cloth seed (or pass `?seed=<n>`). Select Embroidery (or open `?view=embroidery`, optionally `&zoom=0.4..4&palette=...`) and the page steps aside: the same moving cloth, with only the ison button and Back to site over it. Click any panel (or press `I`) to open its provenance card — motif name, vestment chapter, stitch technique, stitch count, metallic thread, a **Watch it sew** single-panel replay button, and a one-click Tajima `.dst` download (automatically assembling all hoops of `1×2` cartouches and `2×2` monuments into one complete machine file). In the **Grift** tab, evaluating any S-expression starting with `"embroidery"` (`("embroidery" ("braid" ...) ("interlace" ...) ("cross" ...) ("text" ...))`) stitches your Lisp output directly onto the live robe behind the page. Use `[`/`]` (or `,`/`.`) and `1`–`6` to vary sewing and scroll speed from `0.5×` to `32×`, `Space` to pause/resume, `J` or `PageDown` to jump ahead one row, and `N`/`R` to pick a new seed on the spot. Scroll or press `+`/`−` to zoom from `0.4×` (sweeping panoramic tapestry across up to 5×9 active hoops) to `4×` macro close-up, drag or use arrow keys to pan, and press `0` to reset. `P` cycles four vestment palettes (Great Schema, Imperial Gold, Athonite Silver, Lenten Crimson), `L` toggles a handheld pointer-tracked candle, `S` saves a full-resolution PNG, `D` exports the inspected/centered panel as a spec-compliant Tajima `.dst` file (`dst.js` / `exportPanelDST(x, y, part)`), `?`/`H` toggles the key legend, and Escape returns to the page. Every panel has a hoop and a needle of its own (up to nine columns by five rows, reused as the cloth scrolls), with plunge-modulated candle shadows, live wool-dimpling needle impulses, and a material-matched 2-ply catenary upper thread that cinches flat onto the wool during take-up. A module worker in `cloth.js` plans penetrations, trims, jumps, topological over/under *pletenie* interlace crossings, and per-panel stitch weight maps, returning a packed tape of moves and their timing. If workers are unavailable, the page punches tapes itself. WebGL draws only newly completed stitches as instanced quads into four 4-level mipmapped texture arrays; the lighting passes read those same layers without a copy.
- **Motifs, fills & compiled corpus**: motifs separate geometry from fill and thread. Eight canonical fills (`satin`, `fishbone`, `long-and-short`, `tatami`, `pattern darning`, `split shading`, `chain-bordered`, `seeded lattice`) combine orthogonally with two base threads (`white silk` and `linen`) across all 102 classic `punchCross` families (35 cross traditions, 19 Great Schema motifs, 24 Church emblems, 24 folk and Byzantine/Caucasus/Egypt ornaments — 1,632 classic variants). Alongside them, `grammar.js` defines a 12-tradition canon-constrained vestment grammar (Liturgical Cross, Byzantine Roundel, Tree of Life *Vazon*, Ruthenian Geometric Star, Sanctuary Vessel & Cupola, Sacred Knotwork & Wheel, Inscribed Liturgical Seal, Celestial & Angelic Emblem, Six-Winged Seraph Plumes, Byzantine *Girih* Star-Polygon Interlace, Architectural *Kokoshnik* & *Panikadilo*, and Illuminated *Vyaz'* Monogram Cartouche). At build time, `scripts/build-corpus.mjs` runs a MAP-Elites quality-diversity search gated by automatic embroidery critics (`scripts/critics.mjs` — verifying bounds, stitch lengths, symmetry, balance, coverage, cell density, Great Schema metallic restraint and Tajima `.dst` round-trip decoding) to ship 574 verified elites in `corpus.js` (12.7 KB). On open single panels, `colonizeScrolls` inspects the motif's live stitch occupancy grid and grows collision-free symmetric acanthus volutes, pomegranate sprigs and Byzantine corner rosettes into empty wool pockets.
- **Chalked panels**: elsewhere `chalk.js` evaluates each panel's signed distances directly on the CPU inside the worker using adaptive 4×4 Lipschitz-exact culling, and `punchChalk` digitises the board into the same stitch tape. Each piece is worked in one of sixteen ways: satin and tatami, chain stitch, appliqué, counted cross-stitch, *or nué*, seed pearls, bullion coils, blackwork, echo quilting, curvilinear SDF flow-aligned long-and-short shading (*glad' po forme*), trellis couching, seeding in French knots, pattern darning (*nyz*), fishbone stitch, spangles, and basket-stitch goldwork. The designs include fifteen cross families with fourteen arm endings, radiant glory, firesteels (*pyrekbola*), quatrefoil mandorlas, Khachkar volutes, Chi-Rho, Golgotha, seraphim, *ophanim*, *polystavrion* lattices, Burning Bush stars, chalices, Solomon's knots, mandorlas, the *semisvechnik*, the Dove, the *arevakhach*, Adam's skull, the instruments of the Passion, the crown of thorns, stars, prayers, `1×2` Calvary cartouches and `2×2` monumental spanning icons.
- **Letters**: the abbreviations, Church Slavonic Great Schema tetragrams (`ІС ХС НИ КА`, `Ф Х Ф П`, `Т К П Г`, `Г Г`, `Г А`, `А Ѡ`), six prayers and four running Psalter verses are compiled offline from `fonts/MonomakhUnicode.otf` by `scripts/build-glyphs.py` into exact polygon contours in `glyphs.js` (38 glyphs, 15.1 KB). `sewText` stitches them directly as vector scanlines with crisp counter holes — zero font-load waits, zero DOM canvas masks, and crisp calligraphy even at 4× macro zoom.
- **Material**: worsted black wool in a two-and-two twill of spun helical yarns with hand-loomed weft slub variation, stray fibres, stitch draw-in pucker, strain-coupled weave shear, and Charlie velvet grazing sheen; six distinct embroidered materials encoded across persistent mipmapped hoop sheets — 2-ply Z-twist silk with dual-lobe Marschner sheen (R + warm internal TT) and edge translucency, slubbed matte bast linen, iridescent nacre seed pearls (`style = 4`), spiral-wrapped metallic foil with couching tacks, and coiled bullion wire (*kanitel'*) with Conductor Schlick Fresnel, antique metallic crevice oxidation patina and dual-frequency moving micro-facet glints — shaded with analytical per-stitch 3D cylindrical cross-section normals (`shines.g`), mipmapped LEAN/Toksvig anisotropic coherence filtering, 3-step macro heightfield parallax occlusion (`2×–4×`), multi-scale cavity ambient occlusion, deep needle-puncture contact occlusion, and directional relief shadows.
- **Cloth & light**: a live 80×56 anisotropic 2D Verlet cloth solver (`drapeTex`) couples each panel's real `8×12` embroidered stitch-weight map (catenary vertical tension + buckram bending stiffness), rising candle thermal convection, pointer billowing, and subtle needle-plunge micro-tugs, then integrates exact inextensible horizontal arc-length gather so motifs physically foreshorten into deep fold troughs. A flickering vertical-flame area candle self-shadows folds and raised embroidery; a swinging sanctuary lamp tilts gently with the pointer; lathe-turned brushed steel presser feet and plunging needles follow physical stitch choreography and cast dynamic shadows; diagonal micro-diffraction glints on hot bullion peaks, curl-noise incense smoke (*ladan*) drifting through the candle cone, micro-contrast sharpening, warm candle halation, drifting dust motes, and a deep-velvet filmic tone curve finish the frame.

Opening a tab sews a new cloth. The `♪ ison` button starts a Web Audio drone with bells and, while active, couples subtle procedural sewing Foley (wool thump, silk/metallic draw, scissor snip, completion chime) to the live needle. `prefers-reduced-motion` stills it.

## Building

Editing `index.html`, `site.css`, `site.js`, `cloth.js`, `chalk.js`, `grammar.js` or `dst.js` needs no build. To regenerate the compiled glyph outlines or the MAP-Elites motif corpus:

```bash
python3 scripts/build-glyphs.py     # fonts/MonomakhUnicode.otf -> glyphs.js
node scripts/build-corpus.mjs       # grammar.js + critics -> corpus.js
```

The Rust parts build via:

```bash
cargo install trunk
cargo install wasm-bindgen-cli --version 0.2.130   # the version web/Cargo.toml pins
rustup target add wasm32-unknown-unknown

./build.sh          # code/ -> tui/, web/ -> pkg/
```

## Viewing locally

```bash
python3 -m http.server 8000     # from the repository root
```

Then open `http://localhost:8000/`. It must be served over HTTP: modules, workers and WebAssembly do not load from `file://`.
