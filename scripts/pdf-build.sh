#!/bin/bash
# The website's side of asking PDFs: native/pdf as WebAssembly, into public/pdf/ask-1 (needs rustup target add wasm32-unknown-unknown).
# The files there are kept by browsers for good: a change to what they answer goes in a new folder (ask-2), with ASK in lib/pdf-ask.ts.
set -euo pipefail
cd "$(dirname "$0")/../native/pdf"
T=${CARGO_TARGET_DIR:-target}
RUSTFLAGS='--cfg getrandom_backend="custom"' cargo build --release --lib --target wasm32-unknown-unknown
mkdir -p ../../public/pdf/ask-1
cp "$T/wasm32-unknown-unknown/release/parley_pdf.wasm" ../../public/pdf/ask-1/pdf.wasm
ls -la ../../public/pdf/ask-1
