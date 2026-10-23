// A clip made smaller before it is sent (video-plan.ts says how small; transcode.ts does it). The work runs in a worker
// where the browser has WebCodecs there, otherwise on the page, and nothing of it loads until a clip is sent. Resolves with
// the smaller clip, or null when the clip should go as it is: the browser can't read or make it, the result wouldn't be
// meaningfully smaller, or it was stopped (check the signal).
import type { MediaQuality } from "@/lib/types";
import type { TranscodeResult } from "./transcode";

export interface CompressedVideo {
  blob: Blob;
  width: number;
  height: number;
  duration: number;
}

// The smaller clip is used only when it saves at least a tenth.
const MIN_SAVING = 0.9;

function hasWebCodecs(): boolean {
  return typeof VideoEncoder !== "undefined" && typeof VideoDecoder !== "undefined";
}

function inWorker(file: Blob, quality: MediaQuality, signal: AbortSignal, onProgress: (f: number) => void): Promise<TranscodeResult | "unsupported"> {
  return new Promise((resolve) => {
    let worker: Worker;
    try {
      worker = new Worker(new URL("./video-worker.ts", import.meta.url), { type: "module" });
    } catch {
      return resolve("unsupported");
    }
    const finish = (out: TranscodeResult | "unsupported") => {
      signal.removeEventListener("abort", stop);
      worker.terminate();
      resolve(out);
    };
    const stop = () => {
      worker.postMessage({ type: "cancel" });
      // Given a moment to stop cleanly, then ended.
      setTimeout(() => finish({ ok: false, reason: "cancelled" }), 300);
    };
    signal.addEventListener("abort", stop, { once: true });
    worker.onmessage = (e: MessageEvent<{ type: string; p?: number; result?: TranscodeResult }>) => {
      if (e.data.type === "progress") onProgress(e.data.p ?? 0);
      else if (e.data.type === "unsupported") finish("unsupported");
      else if (e.data.type === "done" && e.data.result) finish(e.data.result);
    };
    worker.onerror = () => finish("unsupported");
    worker.postMessage({ type: "start", file, quality });
  });
}

async function onPage(file: Blob, quality: MediaQuality, signal: AbortSignal, onProgress: (f: number) => void): Promise<TranscodeResult> {
  if (!hasWebCodecs()) return { ok: false, reason: "no WebCodecs" };
  const { transcode } = await import("./transcode");
  return transcode(file, quality, {
    onProgress,
    onCancellable: (cancel) => {
      if (signal.aborted) cancel();
      else signal.addEventListener("abort", cancel, { once: true });
    },
  });
}

export async function compressVideo(file: Blob, quality: MediaQuality, opts: { signal: AbortSignal; onProgress: (fraction: number) => void }): Promise<CompressedVideo | null> {
  if (opts.signal.aborted) return null;
  try {
    let out = typeof Worker !== "undefined" ? await inWorker(file, quality, opts.signal, opts.onProgress) : ("unsupported" as const);
    if (out === "unsupported" && !opts.signal.aborted) out = await onPage(file, quality, opts.signal, opts.onProgress);
    if (out === "unsupported" || !out.ok || opts.signal.aborted) return null;
    const blob = new Blob([out.data], { type: out.mime });
    if (blob.size >= file.size * MIN_SAVING) return null;
    return { blob, width: out.width, height: out.height, duration: out.duration };
  } catch {
    return null;
  }
}
