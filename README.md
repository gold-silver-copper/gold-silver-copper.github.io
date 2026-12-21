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

`cloth.js` sews an endless great-schema robe behind the page with WebGL 2, at the screen's resolution (capped at 2.5 million pixels, and lowered if frames come slowly). There is one way to embroider a panel: a tape of needle moves, sewn stitch by stitch into a hoop and unpicked the same way. The screen is drawn in seven small passes: the borders (frames, 1×2 cartouches, column ribbons, clasps and prayer bands), the ground (black wool twill, the borders sewn on it, and over them what every hoop's needle has laid so far), the light, the embroidery machine and walnut hoop, and a glow of three more. An eighth pass, the chalk, never reaches the screen: it draws one panel's design at 400×600 for the digitiser. They are small on purpose. One large fragment shader made Mesa's Apple GPU compiler spill registers to scratch memory, which halted the GPU and painted the page magenta; keeping every pass well under 104 half-registers (currently at most 91, with 0 scratch and full 1024-thread occupancy) keeps it off that path. At start-up WebGL 2 limits and framebuffer completeness are verified and each program is asked for a known colour on a valid 4×4 target. A wrong answer, a framebuffer error, a lost context, no WebGL 2 or no half-float targets, and the cloth is sewn with Canvas 2D instead, and a startup failure is remembered. `?view=canvas` and `?view=webgl` choose by hand, `?view=embroidery` (optionally `&seed=...`, `&p=...`, `&palette=...`) opens on the hoop, `?view=plain` disables the cloth.

- **Layout**: the cloth is cut into panels; a hash of each panel's place leaves it whole, cuts it into halves or quarters, or pairs two vertical cells into a seamless `1×2` monumental Calvary cartouche (rocky cave with Adam's skull, full-height 8-pointed cross, Lance and Sponge-reed, radiant *siyanie*, crowning Seraph, and Great Schema inscriptions). Panels sit inside four frame styles (classic, Byzantine inward-notched corners, chamfered octagon, or pearl-beaded galloon), separated by twelve frieze styles (including true over-under Byzantine *pletenie* braid, Greek key, Ruthenian diamond-with-hooks, Eucharistic grapevine *rinceau*, scalloped arcade, wolf's-tooth chevron, 3-strand cable, 3-strand plait *kosa*, heart-leaf palmette, and battlement *zubatka*) and anchored at every grid intersection by seven corner clasps (*naugol'niki*, adding Burning Bush star and quatrefoil reliquary clasps).
- **Embroidery**: select Embroidery to watch a single hoop framed in a turned walnut ring with a threaded brass tension screw, responsively scaled so the hoop, screw and bottom marginalium never clip. Escape or Back to site returns to the page. Drag the cloth or the hairline silk-thread scrubber (or scroll / press `←` `→`) to scrub and reverse-unpick the stitch tape live; `Space` pauses, `[` / `]` changes live sewing speed (`0.25×`–`8×`), `N` advances motifs and `R` randomizes combinatorial variants (updating a permalinkable `&seed=`), `G` (or the `Motifs` button) opens a collapsible index of all 54 archetypes, `M` cycles gold/silver/copper thread, `P` cycles four liturgical vestment palettes (Great Schema, Imperial Gold, Athonite Silver, Lenten Crimson), `L` toggles a handheld pointer-tracked candle, `Z` cycles a multi-step loupe (`1×` → `1.8×` → `3.0×`, drag to pan, `0` or double-click to reset), and `S` saves a full-resolution PNG. Every panel of the robe behind has a hoop and a needle of its own (eighteen hoops, reused as the cloth scrolls), with plunge-modulated candle shadows and a material-matched catenary upper thread that cinches flat onto the wool during take-up. JavaScript plans penetrations, trims and jumps, laying inter-layer contact shadows, needle-entry pits, thread direction, brightness, relief and material (white silk, linen, or metallic ore) across a 36-slice WebGL texture array; unpicking restores both geometry and material bit-for-bit in reverse order. This is a visual simulation, not machine-ready stitch data or a bobbin physics model.
- **Live hoop motifs**: the hoop compiles fifty-four archetypes — thirty-five cross traditions (Greek, three-barred, patriarchal, slanted foot, anchor, saltire, Jerusalem, flowering, Cross of St. Euphrosyne of Polotsk, Bolnisi, Armenian Khachkar, Coptic pierced lattice, Celtic High Cross, Maltese eight-pointed, Georgian Grapevine Cross of St. Nino, Serbian *Ocila*, Novgorodian *Korsun*, Russian Roofed *Golubets*, Lorraine, Papal triple-barred, Ethiopian Lalibela, Canterbury, St. Brigid woven sunwheel, Cross of St. James, Burning Bush *Kupina* star-cross, St. Andrew saltire wreath, Imperial tetragrammic *Basileus*, Cross Pattée Alisée shield, Armenian Eternity *Arevakhach*, Cross of St. Peter & Keys, St. Anthony *Tau* & Bell, Korsun with *Tsata* crescent, Kievan Enkolpion reliquary, Moline Fleuronné mariner, and Celtic Triquetra trinity cross) with twelve combinatorial arm endings, plus nineteen Great Schema & sacred motifs (Chi-Rho in braided wreath, Golgotha with Lance & Reed, Six-Winged Seraph, Cherubim Thrones *Ophanim*, Crown of Thorns & Three Nails, Adam's Skull & Crossed Bones, Instruments of the Passion, Eucharistic Chalice *Potir*, Solomon's Endless Knot, Transfiguration Mandorla, Quilted *Polystavrion*, Monastic Prayer Rope *Chotki*, Double-Headed Byzantine Eagle, Descending Holy Spirit Dove, Liturgical *Ripida* Hexapterygon, Byzantine Tree of Life, Pelican in Her Piety, Seven-Branched Menorah *Semisvechnik*, and Miniature Great Schema *Analav*). Techniques include satin columns, staggered tatami fills, couched goldwork (*v prikrep*) and chiaroscuro *or nué* ("shaded gold"), helical metallic bullion coils (*kanitel'*), split stitch (*v raskol*), teardrop chain stitch (*tambur*), flow-aligned long-and-short silk shading (*glad'*), interlaced braided rings (*pletenie*), and French-knot pearls.
- **Chalked panels**: the even columns are not swept in by the shader any more. The chalk pass draws a panel's design as signed distances, the page reads it back, and `punchChalk` digitises it into the same stitch tape the hoop archetypes use: running underlay, tatami fill, satin thrown from the edge to the middle, chain stitch, counted crosses, laid cord in rings, pearls as knots, bullion as slanted throws, and letters in rows. The designs include fifteen cross families (adding St. Nino Grapevine, Novgorodian *Korsun*, Roofed *Golubets*, and Serbian *Ocila*) with fourteen arm endings, radiant glory, Byzantine firesteels (*pyrekbola*), quatrefoil mandorlas, Khachkar vine volutes, Chi-Rho, Golgotha, seraphim, Cherubim Thrones wheels (*ophanim*), quilted cross lattices (*polystavrion*), Burning Bush (*kupina*) stars, Eucharistic Chalices (*potir*), Solomon's endless knots, Transfiguration mandorlas, Seven-Branched Menorah (*semisvechnik*), Descending Holy Spirit Dove, Armenian Eternity wheel (*arevakhach*), Adam's skull, the instruments of the Passion, the crown of thorns, stars and prayers.
- **Letters**: the abbreviations, authentic Church Slavonic Great Schema tetragrams (`ІС ХС НИ КА`, `Ф Х Ф П`, `Т К П Г`, `Г Г`, `Г А`, `А Ѡ`) and six prayers come from a mipmapped texture the page writes with the Monomakh face.
- **Material**: black wool in a two-and-two twill of round, uneven yarns with stray fibres, subtle fabric draw-in/pucker around dense stitches, and strain-coupled weave shear; silk laid in satin, split/chain, and long-and-short stitches with dual-lobe helical-ply Marschner sheen and warm edge translucency; *or nué* shaded goldwork, *kanitel'* helical metallic bullion coils with moving micro-facet glints, and seed-pearl couching (*sazhenie po beli*); sparing gold, silver or copper metallic thread accents; the embroidery stands up from the wool and casts shadows on it.
- **Cloth & light**: a live 80×56 anisotropic 2D Verlet cloth solver (`drapeTex`) simulates structural, shear and bending stiffness (stiffer over embroidered medallions, supple in wool gutters), candle thermal draft, pointer billowing, and—in `?view=embroidery`—an oval Dirichlet clamp along the walnut hoop rim with drum-tight interior tension and localized needle-plunge elastic dimples. A flickering candle self-shadows folds and raised embroidery; a swinging sanctuary lamp tilts gently with the pointer; whisper-subtle candle dust motes drift through the warm cone while the night gives a little cool light, bright silk glows, and a film curve keeps the wool black.

Opening a tab sews a new cloth. The `♪ ison` button starts a Web Audio drone with bells and, while active, couples subtle procedural sewing Foley (wool thump, silk/metallic draw, scissor snip, completion chime) to the live needle. `prefers-reduced-motion` stills it.

## Building

Editing `index.html`, `site.css`, `site.js` or `cloth.js` needs no build. The Rust parts do:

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
