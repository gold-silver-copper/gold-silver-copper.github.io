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

`cloth.js` sews an endless great-schema robe behind the page with WebGL 2, at the screen's resolution (capped at 2.5 million pixels, and lowered if frames come slowly). There is one way to embroider: a tape of needle moves, sewn stitch by stitch into a hoop. Nothing is unpicked. The eye climbs the cloth, so the cloth goes down the screen; a panel is sewn as it comes into view at the top, stays sewn, and is forgotten once it has left. The screen is drawn in six small passes: the ground (black wool twill and what every hoop's needle has laid so far), the light, the needle and its thread, and a glow of three more. A seventh pass, the chalk, never reaches the screen: it draws one panel's design at 400×600 for the digitiser. They are small on purpose. One large fragment shader made Mesa's Apple GPU compiler spill registers to scratch memory, which halted the GPU and painted the page magenta; keeping every pass well under 104 half-registers (currently at most 87, with 0 scratch and full 1024-thread occupancy) keeps it off that path. At start-up WebGL 2 limits and framebuffer completeness are verified and each full-screen program is asked for a known colour on a valid 4×4 target, and the stitch program sews a test thread. A wrong answer, a framebuffer error, a lost context, no WebGL 2 or no half-float targets, and the cloth is sewn with Canvas 2D instead (round-ended strokes from the same border and motif tapes, without the chalked designs or relief), and a startup failure is remembered. `?view=canvas` and `?view=webgl` choose by hand, `?view=embroidery` (optionally `&palette=...`) shows the cloth alone, `?view=plain` disables it.

- **Layout**: the cloth is cut into panels. `laidOut` decides, from a panel's place, whether it is whole, cut into halves or quarters, or one half of a `1×2` Calvary cartouche (rocky cave with Adam's skull, full-height 8-pointed cross, Lance and Sponge-reed, radiant *siyanie*, crowning Seraph, and Great Schema inscriptions), and whether its design is chalked or a hoop motif. The borders and the chalk both ask it, so they cannot disagree.
- **Borders**: `punchBorders` sews what goes round a panel directly as stitches; no shader draws it. There are four frames (plain rule, corners bitten out with pearls, chamfered with an inner cord, pearl-beaded galloon), twelve friezes for the ribbons between columns and the bands between rows (diamond chain, over-under two-strand *pletenie* braid, Greek key, Ruthenian diamond-with-hooks, grapevine *rinceau*, crosses in diamonds, scalloped arcade, wolf's-tooth chevron, linked chain, three-strand plait *kosa*, heart palmette, battlement *zubatka*), and seven clasps (*naugol'niki*) at the crossroads. A frieze is spaced so that a whole number of repeats fits between two clasps. A band carries either a frieze or one phrase of a prayer, laid whole between its two clasps and made smaller if it is long, so no word is cut; the next phrase follows after the next clasp. A panel that is cut into pieces takes the plain frame, so the cords round its pieces clear it, and the two halves of a cartouche share one trim.
- **Embroidery**: select Embroidery (or open `?view=embroidery`) and the page steps aside: the same moving cloth, with only the ison button and Back to site over it. Scroll or press `+`/`−` to zoom up to 4×, drag to pan, and press `0` to reset. Escape returns to the page; `P` cycles four vestment palettes (Great Schema, Imperial Gold, Athonite Silver, Lenten Crimson), `L` toggles a handheld pointer-tracked candle, and `S` saves a full-resolution PNG. Every panel has a hoop and a needle of its own (up to seven columns by three rows, reused as the cloth scrolls), with plunge-modulated candle shadows and a material-matched catenary upper thread that cinches flat onto the wool during take-up. A module worker in `cloth.js` plans penetrations, trims and jumps, returning a packed tape of moves and their timing. If workers are unavailable, the page punches tapes itself. WebGL draws only newly completed stitches as instanced quads, blending direction, brightness, relief and material directly into four persistent texture arrays. The lighting passes read those same layers without a copy. This is a visual simulation, not machine-ready stitch data or a bobbin physics model.
- **Hoop motifs**: `punchCross` punches 102 families. Thirty-five are cross traditions (Greek, three-barred, patriarchal, slanted foot, anchor, saltire, Jerusalem, flowering, St. Euphrosyne of Polotsk, Bolnisi, Armenian Khachkar, Coptic pierced, Celtic High Cross, Maltese, St. Nino's Grapevine, Serbian *Ocila*, Novgorodian *Korsun*, Roofed *Golubets*, Lorraine, Papal, Lalibela, Canterbury, St. Brigid, St. James, Burning Bush *Kupina*, St. Andrew wreath, Imperial tetragrammic, Pattée Alisée, *Arevakhach*, St. Peter & Keys, *Tau*, Korsun with *Tsata*, Kievan Enkolpion, Moline, Triquetra) with twelve arm endings. Nineteen are Great Schema and sacred motifs (Chi-Rho, Golgotha, Seraph, *Ophanim*, Crown of Thorns, Adam's Skull, Instruments of the Passion, *Potir*, Solomon's Knot, Mandorla, *Polystavrion*, *Chotki*, Double-Headed Eagle, Dove, *Ripida*, Tree of Life, Pelican, *Semisvechnik*, *Analav*). Twenty-four are emblems of the Church (Ichthys, Anchor with Two Fish, Alpha and Omega, Lamb of God, Crossed Keys, Censer, Mitre, Trikirion and Dikirion, Gospel Book, Ladder of Divine Ascent, Ship of the Church, Three-Domed Church, Bell, Star of Bethlehem, Wheat and Grapes, Pomegranate, Peacock, Phoenix, Hand of God, Sun and Moon, Rooster of St Peter, Scales of the Archangel, Martyr's Palm and Sword, Lampada). Twenty-four are folk embroidery of Rus' and ornament of Byzantium, the Caucasus and Egypt (Berehynia, Kalyna, Oak Leaf and Acorns, Eight-Point *Ruzha*, Ram's Horns, Hop Vine, Sown Field, *Vazon*, Paired Birds, Deer, Six-Petal Rosette, Poppies, Periwinkle Wreath, Pysanka, Hutsul Cross, Griffin Roundel, Lion Passant, Sirin, Palmette, Acanthus Scroll, Guilloche, Crux Ansata, Borjgali, Quincunx). They are sewn in the odd columns and in some whole panels of the even ones. Stitches: satin columns, staggered tatami, couched goldwork (*v prikrep*), *or nué*, bullion coils (*kanitel'*), split stitch (*v raskol*), chain stitch (*tambur*), long-and-short shading (*glad'*), braided rings (*pletenie*) and French-knot pearls.
- **Bands and petals**: the Six-Petal Sun Rosette, Byzantine Palmette, Acanthus Scroll, Guilloche Interlace Roundel and Borjgali describe their main shapes by a spine and a changing half-width. Satin crosses from edge to edge, fishbone crosses the midrib, and long-and-short follows the grain. Each fill can use white silk or linen. The choice is stable for each panel; the knots, metallic accents and order of the interlaced bands stay with the design.
- **Chalked panels**: elsewhere the chalk pass draws a panel's design as signed distances, the page reads it back, and transfers the two buffers to the worker. `punchChalk` digitises one board at a time into the same kind of tape. Each piece is worked in one of sixteen ways: satin and tatami, chain stitch, appliqué, counted cross-stitch, *or nué*, seed pearls, bullion coils, blackwork, echo quilting, long-and-short shading, trellis couching, seeding in French knots, pattern darning (*nyz*), fishbone stitch, spangles, and basket-stitch goldwork. The designs include fifteen cross families with fourteen arm endings, radiant glory, firesteels (*pyrekbola*), quatrefoil mandorlas, Khachkar volutes, Chi-Rho, Golgotha, seraphim, *ophanim*, *polystavrion* lattices, Burning Bush stars, chalices, Solomon's knots, mandorlas, the *semisvechnik*, the Dove, the *arevakhach*, Adam's skull, the instruments of the Passion, the crown of thorns, stars and prayers.
- **Letters**: the abbreviations, Church Slavonic Great Schema tetragrams (`ІС ХС НИ КА`, `Ф Х Ф П`, `Т К П Г`, `Г Г`, `Г А`, `А Ѡ`) and six prayers are written with the Monomakh face: into a mipmapped texture for the chalk, and as ink masks that `punchBorders` fills with close rows of fine thread. The letters are the one thing in the borders that is digitised from a picture, because a typeface has no stitches of its own.
- **Material**: black wool in a two-and-two twill of round, uneven yarns with stray fibres, subtle fabric draw-in/pucker around dense stitches, and strain-coupled weave shear; silk with dual-lobe helical-ply Marschner sheen and warm edge translucency; shaded goldwork, bullion with moving micro-facet glints, and seed-pearl couching (*sazhenie po beli*); sparing gold, silver or copper thread; the embroidery stands up from the wool and casts shadows on it.
- **Cloth & light**: a live 80×56 anisotropic 2D Verlet cloth solver (`drapeTex`) simulates structural, shear and bending stiffness, candle thermal draft and pointer billowing. A flickering candle self-shadows folds and raised embroidery; a swinging sanctuary lamp tilts gently with the pointer; candle dust motes drift through the warm cone while the night gives a little cool light, bright silk glows, and a film curve keeps the wool black.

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
