#!/bin/bash
# The website's side of "Photos of me": native/face as WebAssembly, into public/face/match-1 (needs rustup target add wasm32-unknown-unknown).
# The files there are kept by browsers for good: a change to what they answer goes in a new folder (match-2), with FACE_MATCH in
# lib/face/match.ts and FACES in native/android FaceMatch.kt.
set -euo pipefail
cd "$(dirname "$0")/../native/face"
T=${CARGO_TARGET_DIR:-target}
RUSTFLAGS="-C target-feature=+simd128" cargo build --release --lib --target wasm32-unknown-unknown
cp "$T/wasm32-unknown-unknown/release/parley_face.wasm" ../../public/face/match-1/faces.wasm
ls -la ../../public/face/match-1
