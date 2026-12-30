# gold.silver.copper – mogy.la

My website: a pixel-stitched title page and a separate embroidery viewer. Plain HTML, CSS and JavaScript.

**Live site:** [mogy.la](https://mogy.la)

## Tabs

- **Home** — The top links open the projects directly. The hanging bookmark, rushnyk and trim are woven afresh on each visit. Each name sews its own sign on the ends of the rushnyk while it is pointed at or has the focus; left alone, the page shows the six once by itself, unless motion is reduced. The small links under the candles lead to the tabs below. Click the small knot to pin the design in the URL. Use `?seed=1995&trim=1` to replay a pattern; `trim` selects any of the ten border families (1–10). [Lantern](https://mogy.la/lantern/), [ChinaRL](https://mogy.la/chinarl/), [Gunfight](https://mogy.la/gunfight/) and [szczja](https://szczja.mogy.la/) publish their own project Pages sites.
- **Embroidery** — [the full cloth](https://mogy.la/embroidery.html), with optional ison and the original stitch inspector.
- **Grift** — the [grift](https://github.com/gold-silver-copper/grift) Lisp, with a REPL: grift 7.0.0 compiled to WebAssembly, running in a worker.
- **Ruthenian** — [Slovnik](https://mogy.la/ruthenian/), the dictionary of the [Ruthenian](https://github.com/gold-silver-copper/ruthenian) language, written in Ruthenian. It is not in this repository: the `ruthenian` repository publishes it as its own GitHub Pages site, which the `mogy.la` domain serves at `/ruthenian/`. It hangs this site's cloth (`../cloth.js`) and uses its fonts (`../fonts/`).
- **Linguistics** — [flexion](https://github.com/gold-silver-copper/flexion) and the other linguistics and readable-model experiments.
- **Ratatui** — terminal work. This tab alone is a ratatui application, drawn by [Ratzilla](https://github.com/ratatui/ratzilla) with [TachyonFX](https://github.com/ratatui/tachyonfx), in an iframe.

## Layout

```
index.html        the page: every tab's markup            (hand-written)
site.css          the look                                (hand-written)
intro.js          seed selection, the signs' turns and small animations
needlework/       borders, rushnyk and its signs, twill and analav
404.html, lost.js the page for an address that leads nowhere
embroidery.js     opens the cloth viewer in embroidery.html
ison.js           optional ison and sewing Foley
site.js           tabs, REPL, language tools                       (hand-written)
cloth.js          the cloth; /ruthenian/ loads it too     (hand-written)
chalk.js          CPU signed-distance evaluator & layouts (hand-written)
grammar.js        8-tradition Orthodox & Ruthenian grammar(hand-written)
dst.js            Tajima .dst encoder & round-trip decoder(hand-written)
glyphs.js         compiled Monomakh Unicode outlines      (generated)
corpus.js         MAP-Elites curated motif corpus         (generated)
scripts/          glyph compiler, icons, critics & QD search (build tools)
grift-worker.js   the REPL's worker                       (hand-written)
ruthenian-site.js the Ruthenian toggle: page text as S-expression trees,
                  written, glossed and Cyrillized by Slovnik's WASM (hand-written)
wasm/slovnik-<commit>.wasm  pinned copy of Slovnik's WASM from the ruthenian repo;
                  upgrade deliberately (the deployed /ruthenian/ API changes)
fonts/            JetBrains Mono, Iosevka, Monomakh Unicode (SIL OFL)

web/              Rust source of the WebAssembly module
  grift-repl/       one grift session: text in, text out
pkg/              its build output                        (generated)

code/             Rust source of the ratatui tab (trunk project)
tui/              its build output                        (generated)
md-tui/           vendored markdown renderer the ratatui tab's blog uses
```

GitHub Pages serves the repository root, so `pkg/` and `tui/` are committed.

Two other sites load files from here, by these addresses: Slovnik `cloth.js?v=5` (`startCloth(null)` on a page with a bare `#fx`), and szczja `needlework/borders.js` and `needlework/towel.js` (`border(canvas, seed, family)`, `weaveTowel(canvas, seed)`). Both use the whole `fonts/MonomakhUnicode.otf` and `fonts/JetBrainsMono-{Regular,Bold}.woff2`. CI keeps to these.

## The cloth

`cloth.js` sews an endless great-schema robe in the embroidery viewer and behind the Grift, Linguistics and Ratatui panels with WebGL 2, at the screen's resolution (capped at 2.5 million pixels, and lowered if frames come slowly). There is one way to embroider: a tape of needle moves, sewn stitch by stitch into a hoop. Nothing is unpicked. The eye climbs the cloth, so the cloth goes down the screen; a panel is sewn as it comes into view at the top, stays sewn, and is forgotten once it has left. The screen is drawn in six small full-screen passes — the ground (black wool twill and what every hoop's needle has laid so far), the light, the needle and its thread, and a glow of three more — plus one instanced stitch pass that writes newly completed stitches directly into persistent hoop layers. All design planning, signed-distance evaluation (`chalk.js`), grammar interpretation (`grammar.js`) and vector lettering (`glyphs.js`) run off-thread in a module worker with zero GPU readbacks. The shader passes are small on purpose: one large fragment shader made Mesa's Apple GPU compiler spill registers to scratch memory, halting the GPU; keeping every pass well under 92 half-registers (at most 87, with 0 scratch and full 1024-thread occupancy) keeps it off that path. At start-up WebGL 2 limits and framebuffer completeness are verified, each full-screen program is asked for a known colour on a valid 4×4 target, and the stitch program sews a test thread. A wrong answer, a framebuffer error, a lost context, no WebGL 2 or no half-float targets, and the cloth is sewn with Canvas 2D instead — using the exact same CPU digitiser (motifs, corpus, chalk designs, cartouches, monumental icons and vector lettering), without shader relief — and a startup failure is remembered. `?view=canvas` and `?view=webgl` choose by hand, `?view=embroidery` (optionally `&palette=...`) shows the cloth alone, `?view=plain` disables it.

- **Layout**: the cloth is organized into twelve `6×6` macro-vestment chapters (*Analav*, *Polystavrion*, *Vazon*, *Psalter*, *Novgorod Cathedral*, *Athonite Goldwork*, *Byzantine Girih*, *Seraphic Choir*, *Kyivan Baroque*, *Caucasus Khachkar*, *Lenten Austerity*, *Galician Ruzha*) with continuous vertical golden orphrey columns along every sixth gutter and coherent regional motif/Psalter cadence. Within each chapter, `laidOut` decides whether a panel is whole, cut into halves or quarters, one half of a `1×2` spanning cartouche (Golgotha Calvary with Adam's skull & crowning Seraph, Tree of Life *Vazon* Pillar, Seven-Branch *Semisvechnik* Candelabrum, or Cathedral Belfry Tower), one half of a `2×1` horizontal choir lintel (Cherubic Choir Lintel with twin Seraphim, Twin-Medallion Trisagion Lintel, or Paschal Sanctuary Arcade Lintel), or one quadrant of a `2×2` monumental spanning icon (Grand Calvary with Four Seraphim, Grand *Kupina* Star-Mandorla, Grand Quincunx & Chi-Rho Seal, Grand Twelve-Fold Cathedral Rose Window, Grand *Kokoshnik* Iconostasis & *Panikadilo*, or Grand Tree of Jesse) framed seamlessly across hoops with interior seams suppressed. The borders and `chalk.js` both ask `laidOut`, so they cannot disagree.
- **Borders**: `punchBorders` sews what goes round a panel directly as stitches; no shader draws it. Single-panel frames are synthesized by an **Architectural Frame Algebra** (7 silhouettes — rectangle, *kokoshnik* ogee arch, double-ogee mandorla, scalloped gothic arcade, pinched-waist cartouche, octagon, tall lozenge — × 10 corner profiles × 8 molding stacks = 560+ distinct frame architectures); ribbons and bands combine 12 classic friezes with a **7-Group Mathematical Frieze Symmetry Engine (`F1–F7`)** × 20 canonical tile atoms × 6 rail moldings (`2,520+` period-exact borders); crossroads clasps combine 7 classics with a **Dihedral $D_n$ Clasp Synthesizer** ($n \in \{4,6,8,12\}$ × 6 bezels × 10 radial cores × 5 center bosses × 4 corner satellites = `4,800+` clasps); and deterministic Wang-tile edge-port botanical scrolls bridge shared borders continuously across neighboring panels. Roughly a quarter of columns carry continuous phase-coherent climbing vines whose stems and tendrils thread cleanly across clasps from panel to panel. A band carries either a frieze or one phrase of twenty liturgical hymns, troparia and running Psalter cycles (Trisagion, Jesus Prayer, Cherubic Hymn, *Phos Hilaron*, Paschal Troparion, Beatitudes, Great Doxology, Heavenly King, and Psalms 22, 26, 50, 90, 102, 117, 148), laid whole between clasps from compiled Monomakh vector outlines.
- **Embroidery**: every page visit starts on a fresh random cloth seed (or pass `?seed=<n>`). Select Embroidery (or open `?view=embroidery`, optionally `&zoom=0.4..4&palette=...`) and the page steps aside: the same moving cloth, with a persistent control guide in the bottom left. Click any panel (or press `I`) to open its provenance card — motif name, vestment chapter, stitch technique, stitch count, metallic thread, a **Watch it sew** single-panel replay button, and a one-click Tajima `.dst` download (automatically assembling all hoops of `1×2` cartouches and `2×2` monuments into one complete machine file). In the **Grift** tab, evaluating any S-expression starting with `"embroidery"` (`("embroidery" ("braid" ...) ("interlace" ...) ("cross" ...) ("text" ...))`) stitches your Lisp output directly onto the live robe behind the page. Use `[`/`]` (or `,`/`.`) and `1`–`6` to vary sewing and scroll speed from `0.5×` to `32×`, `Space` to pause/resume, `J` or `PageDown` to jump ahead one row, and `N`/`R` to pick a new seed on the spot. Scroll or press `+`/`−` to zoom from `0.4×` (sweeping panoramic tapestry across up to 5×9 active hoops) to `4×` macro close-up, drag or use arrow keys to pan, and press `0` to reset. `P` cycles four vestment palettes (Great Schema, Imperial Gold, Athonite Silver, Lenten Crimson), `L` toggles a handheld pointer-tracked candle, `S` saves a full-resolution PNG, `D` exports the inspected/centered panel as a spec-compliant Tajima `.dst` file (`dst.js` / `exportPanelDST(x, y, part)`), `?`/`H` switches between the full and compact key guides, and Escape returns to the page. Every panel has a hoop and a needle of its own (up to nine columns by five rows, reused as the cloth scrolls), with plunge-modulated candle shadows, live wool-dimpling needle impulses, and a material-matched 2-ply catenary upper thread that cinches flat onto the wool during take-up. A module worker in `cloth.js` plans penetrations, trims, jumps, topological over/under *pletenie* interlace crossings, and per-panel stitch weight maps, returning a packed tape of moves and their timing. If workers are unavailable, the page punches tapes itself. WebGL draws only newly completed stitches as instanced quads into four 4-level mipmapped texture arrays; the lighting passes read those same layers without a copy.
- **Motifs, fills & compiled corpus**: motifs separate geometry from fill and thread. Twenty historical stitch fills (`satin`, `fishbone`, `long-and-short`, `tatami`, `pattern darning`, `split shading`, `chain-bordered`, `seeded lattice`, `chevron satin`, `herringbone braid`, `byzantine brickwork`, `wave tatami`, `pearl-bordered satin`, `counterchange checker`, `open honeycomb`, `couched parallel`, `spiral conch`, `feather plume`, `diagonal twill`, `sunburst fan`) combine orthogonally with two base threads (`white silk` and `linen`) across all 102 classic `punchCross` families (4,080 classic variants). Alongside them, `grammar.js` defines a 12-tradition canon-constrained vestment grammar (Liturgical Cross, Byzantine Roundel, Tree of Life *Vazon*, Ruthenian Geometric Star, Sanctuary Vessel & Cupola, Sacred Knotwork & Wheel, Inscribed Liturgical Seal, Celestial & Angelic Emblem, Six-Winged Seraph Plumes, Byzantine *Girih* Star-Polygon Interlace, Architectural *Kokoshnik* & *Panikadilo*, and Illuminated *Vyaz'* Monogram Cartouche) compiled by `scripts/build-corpus.mjs` into 574 MAP-Elites in `corpus.js` (12.7 KB), while `punchHybrid` synthesizes fresh composite motifs live inside the worker (10 architectural/celestial surrounds × mutated 12-tradition cores × 20 stitch fills, gated by a `<0.4 ms` online `fastCritic` for 100,000+ verified variations). On open single panels, a shared occupancy grid drives 16 collision-free corner botanical colonizers (`colonizeScrolls`) and 8 whisper-subtle tonal linen micro-diaper background grounds (`punchDiaper`) masked strictly to empty wool.
- **Chalked panels**: elsewhere `chalk.js` evaluates each panel's signed distances directly on the CPU inside the worker using adaptive 4×4 Lipschitz-exact culling — combining 20 classic icon families, a **Parametric Dihedral Kaleidoscope SDF Synthesizer** ($n \in \{4,6,8,12\}$ × 14 arm endings × 5 core primitives × 4 aureoles = `1,120+` chalk geometries), 4 distinct `1×2` spanning cartouches, and 6 distinct `2×2` monumental spanning icons — and `punchChalk` digitises the board into the same stitch tape across sixteen historical fill techniques including curvilinear SDF flow-aligned *glad' po forme*.
- **Letters**: the abbreviations, Church Slavonic Great Schema tetragrams (`ІС ХС НИ КА`, `Ф Х Ф П`, `Т К П Г`, `Г Г`, `Г А`, `А Ѡ`), twenty liturgical hymns and Psalter cycles, and full Slavonic uppercase alphabet are compiled offline from `fonts/MonomakhUnicode.otf` by `scripts/build-glyphs.py` into exact polygon contours in `glyphs.js` (44 glyphs, 18.9 KB). `sewText` stitches them directly as vector scanlines with crisp counter holes — zero font-load waits, zero DOM canvas masks, and crisp calligraphy even at 4× macro zoom.
- **Material**: worsted black wool in a two-and-two twill of spun helical yarns with hand-loomed weft slub variation, stray fibres, stitch draw-in pucker, strain-coupled weave shear, and Charlie velvet grazing sheen; six distinct embroidered materials encoded across persistent mipmapped hoop sheets — 2-ply Z-twist silk with dual-lobe Marschner sheen (R + warm internal TT) and edge translucency, slubbed matte bast linen, iridescent nacre seed pearls (`style = 4`), spiral-wrapped metallic foil with couching tacks, and coiled bullion wire (*kanitel'*) with Conductor Schlick Fresnel, antique metallic crevice oxidation patina and dual-frequency moving micro-facet glints — shaded with analytical per-stitch 3D cylindrical cross-section normals (`shines.g`), mipmapped LEAN/Toksvig anisotropic coherence filtering, 3-step macro heightfield parallax occlusion (`2×–4×`), multi-scale cavity ambient occlusion, deep needle-puncture contact occlusion, and directional relief shadows.
- **Cloth & light**: a live 80×56 anisotropic 2D Verlet cloth solver (`drapeTex`) couples each panel's real `8×12` embroidered stitch-weight map (catenary vertical tension + buckram bending stiffness), rising candle thermal convection, pointer billowing, and subtle needle-plunge micro-tugs, then integrates exact inextensible horizontal arc-length gather so motifs physically foreshorten into deep fold troughs. A flickering vertical-flame area candle self-shadows folds and raised embroidery; a swinging sanctuary lamp tilts gently with the pointer; lathe-turned brushed steel presser feet and plunging needles follow physical stitch choreography and cast dynamic shadows; diagonal micro-diffraction glints on hot bullion peaks, curl-noise incense smoke (*ladan*) drifting through the candle cone, micro-contrast sharpening, warm candle halation, drifting dust motes, and a deep-velvet filmic tone curve finish the frame.

Opening a tab sews a new cloth. The `♪ ison` button starts a Web Audio drone with bells and, while active, couples subtle procedural sewing Foley (wool thump, silk/metallic draw, scissor snip, completion chime) to the live needle. `prefers-reduced-motion` stills it.

## Building

Editing `index.html`, `site.css`, `site.js`, `cloth.js`, `chalk.js`, `grammar.js` or `dst.js` needs no build. To regenerate the compiled glyph outlines or the MAP-Elites motif corpus:

```bash
python3 scripts/build-glyphs.py     # fonts/MonomakhUnicode.otf -> glyphs.js
node scripts/build-corpus.mjs       # grammar.js + critics -> corpus.js
python3 scripts/build-icons.py      # the cross -> icon-192.png, icon-512.png
node scripts/build-wordmark.mjs     # the name -> a picture inside site.css
for w in Regular Bold; do           # the letters the title page needs (fonttools, brotli)
  pyftsubset fonts/JetBrainsMono-$w.woff2 --unicodes=U+0020-007E,U+00B7 --flavor=woff2 --output-file=fonts/JetBrainsMono-$w-latin.woff2
done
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

A module of the title page is preloaded in `index.html` under the same address, `?v=` and all, as it is imported by; CI compares them.

Then open `http://localhost:8000/`. It must be served over HTTP: modules, workers and WebAssembly do not load from `file://`.

### Slovnik engine

The dictionary publishes `wasm/engine.json` beside its WASM. Run
`scripts/sync-ruthenian.sh` from a clean checkout to download that release,
verify its SHA-256, update the pin and compare the translations against the
previous binary. `node scripts/check-ruthenian.mjs` tests the current pin offline.
Keep old binaries for cached clients. Revert the pin commit to roll back.

The Slovnik workflow runs daily and on demand. It pushes a candidate branch only
after compatibility checks. For automatic PRs, Actions must be allowed to create
pull requests; otherwise open the comparison link in the run summary manually.
