// The worker a clip is made smaller in (transcode.ts), so the page stays smooth while it works. The page sends
// { type: "start", file, quality } and may send { type: "cancel" }; the worker answers with progress, then the result, or
// "unsupported" when it has no WebCodecs (the page then does the work itself).
import { transcode, type VideoEdit } from "./transcode";
import type { MediaQuality } from "@/lib/types";

const scope = self as unknown as {
  postMessage: (message: unknown, transfer?: Transferable[]) => void;
  onmessage: ((e: MessageEvent) => void) | null;
};
let cancel: (() => void) | null = null;
let cancelled = false;

scope.onmessage = (e: MessageEvent<{ type: "start"; file: Blob; quality: MediaQuality; edit?: VideoEdit } | { type: "cancel" }>) => {
  const d = e.data;
  if (d.type === "cancel") {
    cancelled = true;
    cancel?.();
    return;
  }
  if (typeof VideoEncoder === "undefined" || typeof VideoDecoder === "undefined" || typeof OffscreenCanvas === "undefined") {
    scope.postMessage({ type: "unsupported" });
    return;
  }
  void transcode(d.file, d.quality, {
    onProgress: (p) => scope.postMessage({ type: "progress", p }),
    onCancellable: (fn) => {
      cancel = fn;
      if (cancelled) fn();
    },
  }, d.edit).then((result) => scope.postMessage({ type: "done", result }, result.ok ? [result.data] : []));
};
