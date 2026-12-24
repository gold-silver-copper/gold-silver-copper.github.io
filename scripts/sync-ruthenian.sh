#!/usr/bin/env bash
# Upgrade to the engine actually deployed by Slovnik, not an arbitrary latest release.
set -euo pipefail
cd "$(dirname "$0")/.."
repo=gold-silver-copper/ruthenian
pin=$(curl -fsSL "https://grift.rs/ruthenian/wasm/engine.json?v=$(date +%s)")
rev=$(jq -er .revision <<<"$pin")
sha=$(jq -er .sha256 <<<"$pin")
[[ $rev =~ ^[a-f0-9]{40}$ && $sha =~ ^[a-f0-9]{64}$ ]]
old=$(node --input-type=module -e "import {REVISION} from './ruthenian-site.js'; console.log(REVISION)")
if [[ $old == "$rev" ]]; then
  echo "$sha  wasm/slovnik-$rev.wasm" | sha256sum --check
  exit 0
fi
out=$(mktemp -d "${RUNNER_TEMP:-${TMPDIR:-$HOME/.cache}}/slovnik.XXXXXX")
trap 'rm -rf "$out"' EXIT
gh release download "engine-$rev" -R "$repo" -p slovnik_wasm.wasm -D "$out"
echo "$sha  $out/slovnik_wasm.wasm" | sha256sum --check
cp "$out/slovnik_wasm.wasm" "wasm/slovnik-$rev.wasm"
sed -i "s/$old/$rev/;s/^export const SHA256 = .*/export const SHA256 = '$sha';/" ruthenian-site.js
sed -i "s/${old:0:12}/${rev:0:12}/g" site.js index.html
node scripts/check-ruthenian.mjs "wasm/slovnik-$old.wasm"
