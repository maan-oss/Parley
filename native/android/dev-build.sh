#!/bin/bash
# Quick loop for working on the app: the engine for this machine (for the screen tests), its Kotlin binding, and the debug app.
# The phone's engine libraries come from build-core.sh.
set -euo pipefail
cd "$(dirname "$0")"
HERE=$(pwd)
(cd ../core && cargo build --lib --quiet && cargo run --quiet --features bindgen --bin uniffi-bindgen -- generate --library target/debug/libparley_core.so --language kotlin --out-dir "$HERE/app/src/main/java" --no-format) 2>&1 | grep -E "^error" -A6 || true
bash bridge-hop.sh app/src/main/java/uniffi/parley_core/parley_core.kt
export ANDROID_HOME=${ANDROID_HOME:-/opt/android-sdk}
./gradlew --no-daemon -q compileDebugKotlin 2>&1 | grep -E "^e: " | sed "s#file://$HERE/app/src/main/java/app/parley/android/##" || true
