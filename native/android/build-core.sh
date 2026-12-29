#!/bin/bash
# Builds Parley's Rust engine (native/core) for Android and generates its Kotlin binding.
#   jniLibs: app/src/main/jniLibs/<abi>/libparley_core.so
#   binding: app/src/main/java/uniffi/parley_core/parley_core.kt
# Needs the NDK (ANDROID_HOME/ndk/27.2.12479018) and: rustup target add aarch64-linux-android armv7-linux-androideabi
set -euo pipefail
cd "$(dirname "$0")"
HERE=$(pwd)
NDK=${NDK:-${ANDROID_HOME:-/opt/android-sdk}/ndk/27.2.12479018}
TC=$NDK/toolchains/llvm/prebuilt/linux-x86_64/bin
export CC_aarch64_linux_android=$TC/aarch64-linux-android26-clang AR_aarch64_linux_android=$TC/llvm-ar CARGO_TARGET_AARCH64_LINUX_ANDROID_LINKER=$TC/aarch64-linux-android26-clang
export CC_armv7_linux_androideabi=$TC/armv7a-linux-androideabi26-clang AR_armv7_linux_androideabi=$TC/llvm-ar CARGO_TARGET_ARMV7_LINUX_ANDROIDEABI_LINKER=$TC/armv7a-linux-androideabi26-clang
export CC_x86_64_linux_android=$TC/x86_64-linux-android26-clang AR_x86_64_linux_android=$TC/llvm-ar CARGO_TARGET_X86_64_LINUX_ANDROID_LINKER=$TC/x86_64-linux-android26-clang
# 64-bit libraries are laid out for 16 KB memory pages, as Google Play requires of apps targeting Android 15 and later.
export CARGO_TARGET_AARCH64_LINUX_ANDROID_RUSTFLAGS="-C link-arg=-Wl,-z,max-page-size=16384"
export CARGO_TARGET_X86_64_LINUX_ANDROID_RUSTFLAGS="-C link-arg=-Wl,-z,max-page-size=16384"
TARGETS=${TARGETS:-"aarch64-linux-android armv7-linux-androideabi"}
cd ../core
for t in $TARGETS; do
  cargo build --release --lib --target "$t"
  case $t in
    aarch64-linux-android) abi=arm64-v8a ;;
    armv7-linux-androideabi) abi=armeabi-v7a ;;
    x86_64-linux-android) abi=x86_64 ;;
  esac
  mkdir -p "$HERE/app/src/main/jniLibs/$abi"
  cp "target/$t/release/libparley_core.so" "$HERE/app/src/main/jniLibs/$abi/"
done
cargo build --lib
cargo run --quiet --features bindgen --bin uniffi-bindgen -- generate --library target/debug/libparley_core.so --language kotlin --out-dir "$HERE/app/src/main/java" --no-format
bash "$HERE/bridge-hop.sh" "$HERE/app/src/main/java/uniffi/parley_core/parley_core.kt"
ls -la "$HERE"/app/src/main/jniLibs/*/libparley_core.so
