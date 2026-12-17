// Parley AI's on-device model: downloading it once, keeping it on the phone, loading it, and streaming a recap from it. The
// model is a small open model (Qwen3.5, Apache 2.0) run by llama.cpp built for WebAssembly (@wllama/wllama), inside the app's
// own page: the chat's messages are already decrypted here, and nothing about them leaves the phone. The engine's code comes
// from Parley's own address (lib/assistant/files.ts); the model file is downloaded once, kept in the browser's private
// storage (OPFS), and read from there with no network after that.
//
// Nothing here is loaded until someone opens a recap or the AI settings: the package is imported then, and the model is loaded
// only to write a recap, and let go of after a minute and a half without one, so it doesn't hold the phone's memory.

import type { Model, Wllama } from "@wllama/wllama";
import { AI_BASE, AI_WASM } from "./files";
import { packsFor } from "./pack-catalogue";
import { PackMismatch, dropPacksBut, keptPacks, packBlob, removePack as deletePack, savePack } from "./pack-store";
import type { Pack, Route } from "./packs";

export type ModelId = "light" | "sharp";

export type ModelInfo = {
  id: ModelId;
  // The model's own name, shown in Settings.
  name: string;
  file: string;
  repo: string;
  // About how much it takes to download and keep, in bytes, before the download says exactly.
  bytes: number;
  // The least memory a phone should have to run it well, in GB (navigator.deviceMemory rounds down).
  minMemory: number;
};

export const MODELS: Record<ModelId, ModelInfo> = {
  // The default: small enough for a mid-range phone, multilingual, quick at a few hundred messages.
  light: { id: "light", name: "Qwen3.5 0.8B", file: "Qwen3.5-0.8B-Q4_K_M.gguf", repo: "unsloth/Qwen3.5-0.8B-GGUF", bytes: 533_000_000, minMemory: 3 },
  // Sharper recaps for a phone with memory to spare.
  sharp: { id: "sharp", name: "Qwen3.5 2B", file: "Qwen3.5-2B-Q4_K_M.gguf", repo: "unsloth/Qwen3.5-2B-GGUF", bytes: 1_280_000_000, minMemory: 6 },
};

// Where the model files come from. PARLEY_AI_MODELS (at build time, NEXT_PUBLIC_PARLEY_AI_MODELS) can point at a copy Parley's
// own server or storage keeps, with the files under their names; without it, the publisher's copy on Hugging Face.
const MIRROR = process.env.NEXT_PUBLIC_PARLEY_AI_MODELS?.replace(/\/+$/, "") ?? "";
export function modelUrl(m: ModelInfo): string {
  return MIRROR ? `${MIRROR}/${m.file}` : `https://huggingface.co/${m.repo}/resolve/main/${m.file}`;
}

export type Phase =
  // Not looked yet.
  | "unknown"
  // This browser can't run it (no WebAssembly or private storage).
  | "unsupported"
  // Not downloaded.
  | "absent"
  | "downloading"
  // Downloaded, not in memory.
  | "present"
  | "loading"
  // In memory, ready to write.
  | "ready"
  | "writing";

export type Problem = "network" | "space" | "load" | "run" | null;

export type EngineState = {
  phase: Phase;
  choice: ModelId;
  // While downloading: how far, 0 to 1, and the size it's downloading.
  progress: number;
  total: number;
  // The kept model's size, once downloaded.
  size: number;
  problem: Problem;
  // Whether the phone looks short of memory for the chosen model (it may still run, slowly).
  tight: boolean;
  // The expert packs kept for the chosen model (lib/assistant/packs.ts), by id; the one downloading and how far; and why the
  // last pack download failed.
  packs: string[];
  packJob: { id: string; progress: number } | null;
  packProblem: "network" | "space" | "mismatch" | null;
};

const CHOICE_KEY = "parley.ai.model";
const IDLE_MS = 90_000;
const CONTEXT = 4096;

function storedChoice(): ModelId {
  try {
    const v = localStorage.getItem(CHOICE_KEY);
    return v === "sharp" ? "sharp" : "light";
  } catch {
    return "light";
  }
}

function memory(): number | null {
  const m = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return typeof m === "number" && m > 0 ? m : null;
}

let state: EngineState = { phase: "unknown", choice: "light", progress: 0, total: 0, size: 0, problem: null, tight: false, packs: [], packJob: null, packProblem: null };
const listeners = new Set<() => void>();
function set(next: Partial<EngineState>) {
  state = { ...state, ...next };
  for (const l of listeners) l();
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  if (state.phase === "unknown") void probe();
  return () => listeners.delete(listener);
}
export const snapshot = (): EngineState => state;
const SERVER: EngineState = state;
export const serverSnapshot = (): EngineState => SERVER;

export function supported(): boolean {
  return typeof window !== "undefined" && typeof WebAssembly === "object" && typeof Worker === "function" && !!navigator.storage?.getDirectory;
}

// What a phone with this much memory should run.
function tightFor(id: ModelId): boolean {
  const mem = memory();
  return mem !== null && mem < MODELS[id].minMemory;
}

type Lib = typeof import("@wllama/wllama");
let lib: Promise<Lib> | null = null;
const load = () => (lib ??= import("@wllama/wllama"));

async function kept(id: ModelId): Promise<Model | null> {
  const { ModelManager } = await load();
  const url = modelUrl(MODELS[id]);
  const models = await new ModelManager().getModels();
  return models.find((m) => m.url === url && m.size > 0) ?? null;
}

let probing: Promise<void> | null = null;
export function probe(): Promise<void> {
  return (probing ??= (async () => {
    const choice = storedChoice();
    if (!supported()) return set({ phase: "unsupported", choice });
    try {
      const model = await kept(choice);
      const packs = model ? (await keptPacks(packsFor(choice))).map((p) => p.id) : [];
      set({ phase: model ? "present" : "absent", choice, size: model?.size ?? 0, tight: tightFor(choice), problem: null, packs });
    } catch {
      set({ phase: "absent", choice, tight: tightFor(choice) });
    }
  })().finally(() => (probing = null)));
}

let downloadAbort: AbortController | null = null;

// Downloads the chosen model and keeps it. Checks there's room first; an interrupted download picks up where it stopped.
export async function download(): Promise<void> {
  if (state.phase !== "absent") return;
  const info = MODELS[state.choice];
  try {
    const est = await navigator.storage.estimate();
    if (est.quota !== undefined && est.usage !== undefined && est.quota - est.usage < info.bytes * 1.1) return set({ problem: "space" });
  } catch {
    // No estimate: try anyway, and a full disk shows as a failed download.
  }
  downloadAbort = new AbortController();
  set({ phase: "downloading", progress: 0, total: info.bytes, problem: null });
  try {
    const { ModelManager } = await load();
    const model = await new ModelManager().downloadModel(modelUrl(info), {
      signal: downloadAbort.signal,
      progressCallback: ({ loaded, total }) => set({ progress: total ? loaded / total : 0, total: total || info.bytes }),
    });
    // Asks the browser to keep it when space runs low (granted without a prompt in Chrome and the app).
    void navigator.storage.persist?.().catch(() => false);
    set({ phase: "present", size: model.size, progress: 1 });
    void dropOthers();
  } catch (err) {
    const stopped = downloadAbort?.signal.aborted;
    set({ phase: "absent", progress: 0, problem: stopped ? null : /quota|space/i.test(String(err)) ? "space" : "network" });
  } finally {
    downloadAbort = null;
  }
}

export function cancelDownload() {
  downloadAbort?.abort();
}

// Deletes the kept model from the phone.
export async function remove(): Promise<void> {
  await unload();
  try {
    const model = await kept(state.choice);
    await model?.remove();
  } catch {
    // Already gone.
  }
  // Packs are trained for this model and do nothing without it.
  await dropPacksBut([]);
  set({ phase: "absent", size: 0, progress: 0, problem: null, packs: [] });
}

// Switches between the light and the sharp model. A model already kept stays until the other one has downloaded, so switching
// never leaves the phone without one by surprise.
export async function choose(id: ModelId): Promise<void> {
  if (id === state.choice || state.phase === "downloading" || state.phase === "writing") return;
  await unload();
  try {
    localStorage.setItem(CHOICE_KEY, id);
  } catch {
    // Kept for this visit only.
  }
  set({ choice: id, phase: "unknown", size: 0, problem: null, packs: [], packProblem: null });
  await probe();
}

// Deletes every kept model but the chosen one: the phone keeps one at a time.
async function dropOthers() {
  try {
    const { ModelManager } = await load();
    const url = modelUrl(MODELS[state.choice]);
    for (const m of await new ModelManager().getModels()) if (m.url !== url) await m.remove();
    await dropPacksBut(await keptPacks(packsFor(state.choice)));
  } catch {
    // Left for the next download.
  }
}

let packAbort: AbortController | null = null;

// Downloads one expert pack for the chosen model and keeps it. The model reloads with it at the next recap.
export async function downloadPack(id: string): Promise<void> {
  const pack = packsFor(state.choice).find((p) => p.id === id);
  if (!pack || state.packJob || state.packs.includes(id)) return;
  try {
    const est = await navigator.storage.estimate();
    if (est.quota !== undefined && est.usage !== undefined && est.quota - est.usage < pack.bytes * 1.2) return set({ packProblem: "space" });
  } catch {
    // No estimate: try anyway.
  }
  packAbort = new AbortController();
  set({ packJob: { id, progress: 0 }, packProblem: null });
  try {
    await savePack(pack, packAbort.signal, (loaded, total) => set({ packJob: { id, progress: total ? loaded / total : 0 } }));
    set({ packs: [...state.packs, id], packJob: null });
    await unloadIfPacksChanged();
  } catch (err) {
    const stopped = packAbort?.signal.aborted;
    set({ packJob: null, packProblem: stopped ? null : err instanceof PackMismatch ? "mismatch" : /quota|space/i.test(String(err)) ? "space" : "network" });
  } finally {
    packAbort = null;
  }
}

export function cancelPack() {
  packAbort?.abort();
}

export async function removePack(id: string): Promise<void> {
  const pack = packsFor(state.choice).find((p) => p.id === id);
  if (!pack) return;
  await deletePack(pack).catch(() => undefined);
  set({ packs: state.packs.filter((p) => p !== id) });
  await unloadIfPacksChanged();
}

// The model holds its packs from when it loaded, so a pack kept or deleted since means loading it again (at the next recap).
async function unloadIfPacksChanged() {
  if (!engine || state.phase === "writing") return;
  if (loadedPacks.map((p) => p.id).join() !== state.packs.join()) await unload();
}

let engine: Wllama | null = null;
// The packs the loaded model holds, in the order llama.cpp numbers them.
let loadedPacks: Pack[] = [];
let loading: Promise<Wllama> | null = null;
let idle: ReturnType<typeof setTimeout> | undefined;

async function unload() {
  clearTimeout(idle);
  const e = engine;
  engine = null;
  loading = null;
  loadedPacks = [];
  if (e) await e.exit().catch(() => undefined);
  if (state.phase === "ready") set({ phase: "present" });
}

async function ready(): Promise<Wllama> {
  if (engine) return engine;
  return (loading ??= (async () => {
    set({ phase: "loading", problem: null });
    try {
      const { Wllama, LoggerWithoutDebug } = await load();
      const model = await kept(state.choice);
      if (!model) throw new Error("not downloaded");
      const w = new Wllama({ default: new URL(`${AI_BASE}/${AI_WASM}`, location.origin).href }, { allowOffline: true, suppressNativeLog: true, logger: LoggerWithoutDebug });
      // Every kept pack is loaded with the model, switched off; generate() switches on the ones a chat needs. A pack that fails
      // to read is left out rather than stopping the recap.
      const packs: Pack[] = [];
      const adapters: { blob: Blob; scale: number }[] = [];
      for (const p of packsFor(state.choice).filter((p) => state.packs.includes(p.id))) {
        try {
          adapters.push({ blob: await packBlob(p), scale: 0 });
          packs.push(p);
        } catch {
          // Read again next time.
        }
      }
      try {
        await w.loadModel(model, { n_ctx: CONTEXT, ...(adapters.length ? { lora_adapters: adapters, lora_init_without_apply: true } : {}) });
        loadedPacks = packs;
      } catch (err) {
        if (!adapters.length) throw err;
        // A pack that doesn't fit this build of the engine shouldn't cost the recap: the model alone, then.
        await w.exit().catch(() => undefined);
        const bare = new Wllama({ default: new URL(`${AI_BASE}/${AI_WASM}`, location.origin).href }, { allowOffline: true, suppressNativeLog: true, logger: LoggerWithoutDebug });
        await bare.loadModel(model, { n_ctx: CONTEXT });
        loadedPacks = [];
        engine = bare;
        set({ phase: "ready" });
        return bare;
      }
      engine = w;
      set({ phase: "ready" });
      return w;
    } catch (err) {
      loading = null;
      set({ phase: "present", problem: "load" });
      throw err;
    }
  })());
}

// The packs a recap ran with, for the line under it.
export function packsUsed(route: Route): Pack[] {
  return route.flatMap((r) => loadedPacks.find((p) => p.id === r.id) ?? []);
}

// The packs this phone keeps for the chosen model, for the router.
export function installedPacks(): Pack[] {
  return packsFor(state.choice).filter((p) => state.packs.includes(p.id));
}

// Streams the model's answer to one prompt, a piece at a time, with the packs the route switches on. Stops when the signal
// aborts.
export type GenerateOptions = { maxTokens?: number; temperature?: number };
type Messages = { role: "system" | "user" | "assistant"; content: string }[];

export async function* generate(
  prompt: { system: string; user: string } | { messages: Messages },
  signal: AbortSignal,
  route: Route = [],
  opts: GenerateOptions = {},
): AsyncGenerator<string> {
  const w = await ready();
  if (signal.aborted) return;
  clearTimeout(idle);
  set({ phase: "writing" });
  try {
    const stream = await w.createChatCompletion({
      messages:
        "messages" in prompt
          ? prompt.messages
          : [
              { role: "system", content: prompt.system },
              { role: "user", content: prompt.user },
            ],
      stream: true,
      max_tokens: opts.maxTokens ?? 320,
      temperature: opts.temperature ?? 0.2,
      top_p: 0.9,
      abortSignal: signal,
      // Qwen3.5 answers straight away instead of thinking aloud first.
      chat_template_kwargs: { enable_thinking: false },
      // Each loaded pack, on at the route's strength or off; every one is named, so none keeps a strength from an earlier recap.
      ...(loadedPacks.length ? { lora: loadedPacks.map((p, id) => ({ id, scale: route.find((r) => r.id === p.id)?.scale ?? 0 })) } : {}),
    });
    for await (const chunk of stream) {
      const piece = chunk.choices[0]?.delta?.content;
      if (piece) yield piece;
    }
  } catch (err) {
    if (!signal.aborted) {
      set({ problem: "run" });
      throw err;
    }
  } finally {
    if (engine) set({ phase: "ready" });
    idle = setTimeout(() => void unload(), IDLE_MS);
  }
}
