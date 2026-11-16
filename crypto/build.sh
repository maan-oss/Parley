#!/bin/bash
# Builds the binding and puts its two files where the app reads them:
#   lib/e2e/wasm/parley_crypto.js (+ .d.ts)   the glue the browser code imports
#   public/e2e/parley-crypto.wasm             the module itself, fetched the first time encryption is needed
# Needs: rustup target add wasm32-unknown-unknown; cargo install wasm-bindgen-cli --version <the wasm-bindgen in Cargo.lock> --locked
set -euo pipefail
cd "$(dirname "$0")"
RUSTFLAGS='--cfg getrandom_backend="wasm_js"' cargo build --release --locked --target wasm32-unknown-unknown
rm -rf pkg
wasm-bindgen --target web --out-dir pkg --out-name parley_crypto target/wasm32-unknown-unknown/release/parley_crypto.wasm
# The glue's fallback address for the module is never used (the app always names /e2e/parley-crypto.wasm), and a bundler would
# try to resolve it, so it is taken out.
sed -i "s|module_or_path = new URL('parley_crypto_bg.wasm', import.meta.url);|throw new Error('parley-crypto: no module given');|" pkg/parley_crypto.js
mkdir -p ../lib/e2e/wasm ../public/e2e
cp pkg/parley_crypto.js pkg/parley_crypto.d.ts ../lib/e2e/wasm/
cp pkg/parley_crypto_bg.wasm ../public/e2e/parley-crypto.wasm
ls -la ../public/e2e/parley-crypto.wasm
