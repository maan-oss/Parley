// The encryption library: Parley's own WebAssembly binding to vodozemac (Olm and Megolm) and ML-KEM-1024, built from
// crypto/ (crypto/build.sh writes lib/e2e/wasm/ and public/e2e/parley-crypto.wasm). It is a file of its own, loaded the first
// time encryption is needed (the app asks for it as it starts), so the first screen doesn't wait for it.
type Lib = typeof import("./wasm/parley_crypto");
export type CryptoLib = Omit<Lib, "default" | "initSync">;

let ready: Promise<CryptoLib> | null = null;

export function loadCrypto(): Promise<CryptoLib> {
  ready ??= import("./wasm/parley_crypto").then(async (lib) => {
    await lib.default({ module_or_path: "/e2e/parley-crypto.wasm" });
    return lib;
  });
  // A load that failed (no network for the module yet) is tried again by the next caller.
  ready.catch(() => {
    ready = null;
  });
  return ready;
}
