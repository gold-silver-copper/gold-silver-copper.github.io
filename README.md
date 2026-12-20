# gold.silver.copper – grift.rs

My website: plain HTML with five tabs, dressed as the analav of the great schema (white on black, with a little gold, silver and copper) over a procedural embroidered cloth.

**Live site:** [grift.rs](https://grift.rs)

## Tabs

- **Home** — the analav, what is here, games and demos.
- **Grift** — the [grift](https://github.com/gold-silver-copper/grift) Lisp, with a REPL: grift 7.0.0 compiled to WebAssembly, running in a worker.
- **Ruthenian** — the [Ruthenian](https://github.com/gold-silver-copper/ruthenian) language. The noun, verb and numeral tables and the transliterator are `ruthenian-core` and `ruthenian-orthography` compiled to WebAssembly.
- **Linguistics** — [flexion](https://github.com/gold-silver-copper/flexion) and the other linguistics and readable-model experiments.
- **Ratatui** — terminal work. This tab alone is a ratatui application, drawn by [Ratzilla](https://github.com/ratatui/ratzilla) with [TachyonFX](https://github.com/ratatui/tachyonfx), in an iframe.

## Layout

```
index.html        the page: every tab's markup            (hand-written)
site.css          the look                                (hand-written)
site.js           tabs, cloth shader, REPL, tables, ison (hand-written)
grift-worker.js   the REPL's worker                       (hand-written)
sw.js             removes the service worker the old site installed
fonts/            JetBrains Mono, Iosevka, Monomakh Unicode (SIL OFL)

web/              Rust sources of the two WebAssembly modules
  grift-repl/       one grift session: text in, text out
  ruthenian-live/   a word in, its forms out
pkg/              their build output                      (generated)

code/             Rust source of the ratatui tab (trunk project)
tui/              its build output                        (generated)
md-tui/           vendored markdown renderer the ratatui tab's blog uses
```

GitHub Pages serves the repository root, so `pkg/` and `tui/` are committed.

## The cloth

`site.js` sews an endless great-schema robe behind the page with WebGL 2, at the screen's resolution (capped at 2.5 million pixels, and lowered if frames come slowly). It draws in eight small passes: the borders (frames, column ribbons and prayer bands), the pattern (signed distances to each panel's motif, plus exact 8-bit stitch flags), the ground (black wool twill and borders), the stitching (panel motifs and live hoops), the light, and a glow of three more. They are small on purpose. One large fragment shader made Mesa's Apple GPU compiler spill registers to scratch memory, which halted the GPU and painted the page magenta; keeping every pass well under 104 half-registers (currently at most 89, with 0 scratch and full 1024-thread occupancy) keeps it off that path. At start-up WebGL 2 limits and framebuffer completeness are verified and each program is asked for a known colour on a valid 4×4 target. A wrong answer, a framebuffer error, a lost context, no WebGL 2 or no half-float targets, and the cloth is sewn with Canvas 2D instead, and a startup failure is remembered. `?view=canvas` and `?view=webgl` choose by hand, `?view=embroidery` opens on the hoop, `?view=plain` disables the cloth.

- **Layout**: the cloth is cut into panels; a hash of each panel's place leaves it whole or cuts it into halves or quarters. Panels sit inside four frame styles (classic, Byzantine inward-notched corners, chamfered octagon, or pearl-beaded galloon), separated by nine frieze styles (including true over-under Byzantine *pletenie* braid, Greek key, Ruthenian diamond-with-hooks, Eucharistic grapevine *rinceau*, scalloped arcade, wolf's-tooth chevron and 3-strand cable) and anchored at every grid intersection by five corner clasps (*naugol'niki*).
- **Embroidery**: select Embroidery to watch a single hoop. Escape or Back to site returns to the page. The same machine works alternate columns in the background. JavaScript plans the penetrations, trims and jumps, then updates the exposed thread direction, brightness, relief and material (white silk, linen, or gold/silver/copper metallic thread) across a 24-slice WebGL texture array. Unpicking restores both geometry and material of the underlying threads in reverse order. This is a visual simulation, not machine-ready stitch data or a bobbin physics model.
- **Crosses**: the hoop combines twelve families (Greek, three-barred, patriarchal, slanted foot, anchor, saltire, Jerusalem, flowering, Cross of St. Euphrosyne of Polotsk, Bolnisi, Armenian Khachkar and pierced Coptic lattice) with different arm ends, braided rings, radiant glory (*siyanie*), steps, French-knot pearls and quarter ornaments. A centre walk supports satin columns; broad flares get staggered tatami fill; couched goldwork bars (*v prikrep*) lay parallel metallic cords tacked down by diamond silk ties. Scrolls turn the satin rails, rings use triple running stitch, couched cord or interlaced braid.
- **Other panels**: the shader works in passes over signed-distance drawings, including eleven cross families with fourteen arm endings, radiant glory, Byzantine firesteels (*pyrekbola*), quatrefoil mandorlas, Khachkar vine volutes, Chi-Rho, Golgotha, seraphim, Cherubim Thrones wheels (*ophanim*), quilted cross lattices (*polystavrion*), Adam's skull, the instruments of the Passion, the crown of thorns, stars and prayers.
- **Letters**: the abbreviations and six Church Slavonic prayers come from a mipmapped texture the page writes with the Monomakh face.
- **Material**: black wool in a two-and-two twill of round, uneven yarns with stray fibres; silk laid in satin stitch, each stitch with its own tension and slant, with an anisotropic highlight across the thread; couched goldwork (*v prikrep*) with diamond tie-downs; a shape too narrow to be worth filling is one satin column from side to side; gold, silver or copper metallic thread accents on frames, clasps, motifs and live hoops; the embroidery stands up from the wool and casts a shadow on it.
- **Light**: folds are a height field whose slope also stretches the cloth, self-shadowed toward a flickering candle; a lamp swings slowly on the other side, so the sheen crosses the silk; the night gives a little cool light, bright silk glows, and a film curve keeps the wool black.

Opening a tab sews a new cloth. The `♪ ison` button starts a Web Audio drone with bells. `prefers-reduced-motion` stills it.

## Building

Editing `index.html`, `site.css` or `site.js` needs no build. The Rust parts do:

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
