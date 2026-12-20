# WebAssembly Performance

*2025-06-01*

Compiling Rust to WebAssembly gives near-native performance in
the browser. There is no garbage collector, so there are no
collection pauses. Combined with
Ratzilla's **WebGL2** renderer, the UI maintains smooth 60fps
animation even on mid-range mobile devices.
