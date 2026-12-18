// The engine files Parley AI needs, served from Parley's own address by app/ai/[tag]/[file]/route.ts straight out of the
// installed package, so running the model never asks another site for code. Shared by that route and lib/assistant/engine.ts.

import wllama from "@wllama/wllama/package.json";

// The package's version in every address: the browser and the service worker keep the file for good, and a new version is a
// new address.
export const AI_TAG = `wllama-${wllama.version}`;
export const AI_BASE = `/ai/${AI_TAG}`;
// llama.cpp built for WebAssembly, about 10 MB. Its worker's script is inside it.
export const AI_WASM = "wllama.wasm";
