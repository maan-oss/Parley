#!/usr/bin/env bash
# Builds Parley AI's native engine for Android (arm64-v8a) and copies the libraries into the app, so building the app itself
# needs no NDK. Run it on a Linux machine that can download the NDK from Google (a Colab runtime does):
#   tools/native-ai/build-android.sh /path/to/llama.cpp [/path/to/parley]
# The llama.cpp commit the libraries were built from is written to tools/native-ai/android-build.txt.
set -euo pipefail
LLAMA_SRC=$(cd "$1" && pwd)
APP=$(cd "${2:-$(dirname "$0")/../..}" && pwd)
NDK_VERSION=r27c
WORK=${WORK:-/tmp/parley-ai-android}
mkdir -p "$WORK"

if [ ! -d "$WORK/android-ndk-$NDK_VERSION" ]; then
  curl -fsSL -o "$WORK/ndk.zip" "https://dl.google.com/android/repository/android-ndk-$NDK_VERSION-linux.zip"
  (cd "$WORK" && unzip -q ndk.zip && rm ndk.zip)
fi
NDK="$WORK/android-ndk-$NDK_VERSION"

cmake -S "$APP/android/app/src/main/cpp" -B "$WORK/build" \
  -DCMAKE_TOOLCHAIN_FILE="$NDK/build/cmake/android.toolchain.cmake" \
  -DANDROID_ABI=arm64-v8a -DANDROID_PLATFORM=android-24 -DANDROID_STL=c++_shared \
  -DCMAKE_BUILD_TYPE=Release -DLLAMA_SRC="$LLAMA_SRC"
cmake --build "$WORK/build" -j"$(nproc)"

OUT="$APP/android/app/src/main/jniLibs/arm64-v8a"
rm -rf "$OUT"
mkdir -p "$OUT"
find "$WORK/build" -name '*.so' -exec cp {} "$OUT/" \;
cp "$NDK/toolchains/llvm/prebuilt/linux-x86_64/sysroot/usr/lib/aarch64-linux-android/libc++_shared.so" "$OUT/"
STRIP="$NDK/toolchains/llvm/prebuilt/linux-x86_64/bin/llvm-strip"
for f in "$OUT"/*.so; do "$STRIP" --strip-unneeded "$f"; done
{
  echo "llama.cpp $(git -C "$LLAMA_SRC" rev-parse HEAD)"
  echo "ndk $NDK_VERSION"
  echo "built $(date -u +%Y-%m-%dT%H:%M:%SZ)"
} > "$APP/tools/native-ai/android-build.txt"
ls -la "$OUT"
