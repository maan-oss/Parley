#!/bin/bash
# Builds Parley AI's native engine (ai-engine/: llama.cpp at its pinned commit, the engine and its JNI side) for arm64 phones
# into app/src/main/jniLibs/arm64-v8a, beside the Rust engine: libparley_ai.so, libllama.so, libllama-common.so, libggml*.so
# (one CPU backend per family of phone chip, picked at run time) and libc++_shared.so. Other phones run Parley AI's quick
# recaps without the model. Every library is laid out for 16 KB memory pages, as Google Play requires.
# Needs the NDK (ANDROID_HOME/ndk/27.2.12479018), cmake and ninja. About 20 minutes on two cores, once.
# LLAMA_SRC: a llama.cpp checkout at the pinned commit (ai-engine/CMakeLists.txt) when GitHub's archives can't be downloaded:
#   git init llama && cd llama && git remote add origin https://github.com/ggml-org/llama.cpp &&
#   git fetch --depth 1 origin <commit> && git checkout FETCH_HEAD
set -euo pipefail
cd "$(dirname "$0")"
HERE=$(pwd)
NDK=${NDK:-${ANDROID_HOME:-/opt/android-sdk}/ndk/27.2.12479018}
BUILD=${BUILD:-/tmp/parley-ai-build}
cmake -S "$HERE/ai-engine" -B "$BUILD" -G Ninja \
  -DCMAKE_TOOLCHAIN_FILE="$NDK/build/cmake/android.toolchain.cmake" \
  -DANDROID_ABI=arm64-v8a -DANDROID_PLATFORM=android-26 -DANDROID_STL=c++_shared \
  -DCMAKE_BUILD_TYPE=Release -DCMAKE_SHARED_LINKER_FLAGS="-Wl,-z,max-page-size=16384" -DLLAMA_SRC="${LLAMA_SRC:-}"
cmake --build "$BUILD" -j"${JOBS:-2}"
OUT="$HERE/app/src/main/jniLibs/arm64-v8a"
mkdir -p "$OUT"
find "$BUILD" -name '*.so' -not -path '*/CMakeFiles/*' -exec cp {} "$OUT/" \;
cp "$NDK/toolchains/llvm/prebuilt/linux-x86_64/sysroot/usr/lib/aarch64-linux-android/libc++_shared.so" "$OUT/"
STRIP="$NDK/toolchains/llvm/prebuilt/linux-x86_64/bin/llvm-strip"
for f in "$OUT"/*.so; do [ "$(basename "$f")" = libparley_core.so ] || "$STRIP" --strip-unneeded "$f"; done
ls -la "$OUT"
