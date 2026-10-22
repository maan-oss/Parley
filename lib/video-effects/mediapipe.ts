import { ASSET_BASE } from "./catalogue";

// The MediaPipe runtime (@mediapipe/tasks-vision, Apache-2.0) that both the person segmenter (segmenter.ts) and the
// face tracker (faces.ts) run on. Nothing of it loads until one of them is first needed, and everything is served by
// Parley itself:
//
//   public/video-effects/wasm/vision_wasm_internal.js
//   public/video-effects/wasm/vision_wasm_internal.wasm
//     Copied unchanged from node_modules/@mediapipe/tasks-vision/wasm/ at version 1.1.0, the exact version pinned in
//     package.json. The JS side (the import below) and these two files must come from the same version: after
//     updating the package, copy both files again. Only the SIMD build is shipped; every browser Parley supports has
//     SIMD.
//
// The models are listed where they're used.

export const WASM = {
  wasmLoaderPath: `${ASSET_BASE}/wasm/vision_wasm_internal.js`,
  wasmBinaryPath: `${ASSET_BASE}/wasm/vision_wasm_internal.wasm`,
};

export type Vision = typeof import("@mediapipe/tasks-vision");

let vision: Promise<Vision> | null = null;
let wasmWarm: Promise<void> | null = null;
const models = new Map<string, Promise<Uint8Array>>();

// The library's JavaScript, loaded once.
export function loadVision(): Promise<Vision> {
  vision ??= import("@mediapipe/tasks-vision").catch((err: unknown) => {
    vision = null;
    throw err;
  });
  return vision;
}

// Fetches the 13 MB runtime into the browser's cache ahead of time, so the first task starts at once.
export function warmWasm(): Promise<void> {
  wasmWarm ??= fetch(WASM.wasmBinaryPath)
    .then((res) => res.arrayBuffer())
    .then(() => undefined)
    .catch(() => {
      wasmWarm = null;
    });
  return wasmWarm;
}

// A model file, fetched once and kept. A failed fetch is forgotten, so the next attempt tries again.
export function loadModel(url: string, what: string): Promise<Uint8Array> {
  let model = models.get(url);
  if (!model) {
    model = fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error(`video effects: ${what} ${res.status}`);
        return res.arrayBuffer();
      })
      .then((buf) => new Uint8Array(buf));
    void model.catch(() => models.delete(url));
    models.set(url, model);
  }
  return model;
}
