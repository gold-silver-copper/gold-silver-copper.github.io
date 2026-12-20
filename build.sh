#!/usr/bin/env bash
# Builds what the hand-written site (index.html, site.css, site.js) loads:
#   tui/  the ratatui application of the Ratatui tab, from code/
#   pkg/  the grift and Ruthenian WebAssembly modules, from web/
set -euo pipefail

REPO_ROOT="$(cd "$(dirname "$0")" && pwd)"
TARGET=wasm32-unknown-unknown

# The wasm-bindgen CLI must be the version web/Cargo.toml pins. trunk keeps
# one in its cache, which serves when none is on PATH.
BINDGEN_VERSION="$(sed -n 's/^wasm-bindgen = "=\(.*\)"$/\1/p' "$REPO_ROOT/web/Cargo.toml")"
BINDGEN="$(command -v wasm-bindgen || true)"
if [ -z "$BINDGEN" ]; then
  BINDGEN="${XDG_CACHE_HOME:-$HOME/.cache}/trunk/wasm-bindgen-$BINDGEN_VERSION/wasm-bindgen"
fi

echo "==> Building the ratatui tab with trunk..."
cd "$REPO_ROOT/code"
trunk build --release --public-url ./ 2> >(grep -v 'templates/simple' >&2)
rm -rf "$REPO_ROOT/tui"
mkdir "$REPO_ROOT/tui"
cp -r dist/. "$REPO_ROOT/tui/"
rm -f "$REPO_ROOT/tui/.trunk-lock"

echo "==> Building the grift and Ruthenian modules..."
if [ ! -x "$BINDGEN" ] || [ "$("$BINDGEN" --version)" != "wasm-bindgen $BINDGEN_VERSION" ]; then
  echo "wasm-bindgen $BINDGEN_VERSION is needed: cargo install wasm-bindgen-cli --version $BINDGEN_VERSION" >&2
  exit 1
fi
cd "$REPO_ROOT/web"
cargo build --release --target "$TARGET"
rm -rf "$REPO_ROOT/pkg"
for module in grift_repl ruthenian_live; do
  "$BINDGEN" --target web --no-typescript --out-dir "$REPO_ROOT/pkg" \
    "target/$TARGET/release/$module.wasm"
done

echo "==> Done:"
ls -lh "$REPO_ROOT"/tui/*.wasm "$REPO_ROOT"/pkg/*.wasm
