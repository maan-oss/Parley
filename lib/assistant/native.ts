// Parley AI's native engine in the Android app (ParleyAiPlugin.java): llama.cpp built into the app, reading the model straight
// from the phone's storage, so the model's weights stay in the system's file cache instead of the app's own memory, and a
// model too big for the WebAssembly engine (Gemma 4 E2B) runs. engine.ts uses it when the app has it and this phone can run
// it (an arm64 phone), and keeps using @wllama/wllama otherwise. The model and packs are kept as files in the app's own
// folder; chats never leave the phone.
import { hasNativePlugin, nativePlugin } from "@/lib/native/plugin";

export type NativeFile = { file: string; size: number };
export type NativeStatus = { available: boolean; loaded: boolean; threads: number; files: NativeFile[]; free: number };
export type NativeStats = { promptTokens: number; replyTokens: number; promptMs: number; replyMs: number };
type Listener = { remove(): Promise<void> };

type AiPlugin = {
  status(): Promise<NativeStatus>;
  download(o: { url: string; file: string; bytes?: number; sha256?: string }): Promise<NativeFile>;
  cancelDownload(o: { file: string }): Promise<void>;
  remove(o: { files: string[] }): Promise<void>;
  load(o: { model: string; packs: string[]; context: number }): Promise<{ packs: number; skipped: string[] }>;
  generate(o: {
    id: string;
    messages: { role: string; content: string }[];
    maxTokens: number;
    temperature: number;
    topP: number;
    packScales: number[];
  }): Promise<NativeStats>;
  stop(): Promise<void>;
  unload(): Promise<void>;
  addListener(event: "progress", cb: (e: { file: string; loaded: number; total: number }) => void): Promise<Listener>;
  addListener(event: "text", cb: (e: { id: string; text: string }) => void): Promise<Listener>;
};

const plugin = nativePlugin<AiPlugin>("ParleyAi");
const ai = async () => (await plugin()).plugin;

// Whether this is the Android app with the native engine in it (an older build doesn't have it). Whether this phone can run it
// is status().available.
export function hasNativeEngine(): boolean {
  return hasNativePlugin("ParleyAi", "android");
}

export async function nativeStatus(): Promise<NativeStatus> {
  return (await ai()).status();
}

export class NativeError extends Error {
  constructor(
    message: string,
    readonly code: string,
  ) {
    super(message);
  }
}

// Downloads a file into the engine's folder; an interrupted download picks up where it stopped. Rejects with a NativeError
// whose code is "cancelled", "space", "mismatch" or "network".
export async function nativeDownload(
  o: { url: string; file: string; bytes?: number; sha256?: string },
  progress: (loaded: number, total: number) => void,
  signal: AbortSignal,
): Promise<NativeFile> {
  const p = await ai();
  const listener = await p.addListener("progress", (e) => {
    if (e.file === o.file) progress(e.loaded, e.total);
  });
  const stop = () => void p.cancelDownload({ file: o.file });
  signal.addEventListener("abort", stop);
  try {
    return await p.download(o);
  } catch (err) {
    const code = (err as { code?: string }).code ?? (signal.aborted ? "cancelled" : "network");
    throw new NativeError(String((err as Error).message ?? err), code);
  } finally {
    signal.removeEventListener("abort", stop);
    await listener.remove();
  }
}

export async function nativeRemove(files: string[]): Promise<void> {
  if (files.length) await (await ai()).remove({ files });
}

export async function nativeLoad(model: string, packs: string[], context: number): Promise<{ packs: number; skipped: string[] }> {
  return (await ai()).load({ model, packs, context });
}

export async function nativeUnload(): Promise<void> {
  await (await ai()).unload();
}

let nextId = 0;

// Streams the reply a piece at a time. Stops the engine when the signal aborts.
export async function* nativeGenerate(
  messages: { role: string; content: string }[],
  opts: { maxTokens: number; temperature: number; topP: number; packScales: number[] },
  signal: AbortSignal,
): AsyncGenerator<string, NativeStats | null> {
  const p = await ai();
  const id = `r${++nextId}`;
  const pieces: string[] = [];
  let wake: (() => void) | null = null;
  let done = false;
  let stats: NativeStats | null = null;
  let failure: unknown = null;
  const listener = await p.addListener("text", (e) => {
    if (e.id !== id) return;
    pieces.push(e.text);
    wake?.();
  });
  const stop = () => void p.stop();
  signal.addEventListener("abort", stop);
  p.generate({ id, messages, ...opts })
    .then((s) => (stats = s))
    .catch((err) => (failure = err))
    .finally(() => {
      done = true;
      wake?.();
    });
  try {
    for (;;) {
      while (pieces.length) yield pieces.shift() as string;
      if (done) break;
      await new Promise<void>((resolve) => (wake = resolve));
      wake = null;
    }
    // Text events can arrive after the call resolves; give them a moment to land.
    while (pieces.length) yield pieces.shift() as string;
    if (failure && !signal.aborted) throw failure;
    return stats;
  } finally {
    signal.removeEventListener("abort", stop);
    if (!done) void p.stop();
    await listener.remove();
  }
}
