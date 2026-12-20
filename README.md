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

`site.js` runs one fragment shader at the screen's resolution (capped at 2.5 million pixels, and lowered if frames come slowly): an endless great-schema robe.

- **Layout**: the cloth is cut into panels; a hash of each panel's place leaves it whole or cuts it into halves or quarters. Borders between columns and bands between rows are each one of several styles.
- **Motifs**: ten signed-distance drawings (the cross on Golgotha, the flowering cross, a seraph, the ІС ХС НИ КА cross, the head of Adam, the instruments of the Passion, the crown of thorns, an eight-pointed star, a panel of prayer, a field of crosses), each with variants. A panel's motif is chosen by hashing its place and how often it has been unpicked, so the cloth never repeats; it is sewn in stitch by stitch and later unpicked.
- **Letters**: the abbreviations and three prayers come from a mipmapped texture the page writes with the Monomakh face.
- **Material**: black wool twill; silk laid in satin stitch with an anisotropic highlight along the thread; about one panel in seven has a small detail in gold, silver or copper thread; the embroidery stands up from the wool and casts a shadow on it.
- **Light**: folds are a height field whose slope also stretches the cloth, self-shadowed toward a flickering candle, with a cool fill and a sheen at grazing angles.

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
