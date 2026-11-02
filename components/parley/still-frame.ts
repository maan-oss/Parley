"use client";

import { useEffect, useState } from "react";
import { isAnimatedWebpHead } from "@/lib/stickers";

// Power saving keeps an animated GIF still in the chat: its first frame, drawn once, in place of the animation, so the
// phone isn't decoding frame after frame. Opening it in the viewer still plays it. Other pictures are left as they are.
// The picture is read from the browser's cache (or its decrypted copy in memory), so nothing more is downloaded.
const MAX_KEPT = 60;
const stills = new Map<string, Promise<string | undefined>>();

async function firstFrame(src: string): Promise<string | undefined> {
  const blob = await (await fetch(src)).blob();
  // "GIF8": a GIF by its first bytes, whatever type the copy was given. An animated WebP (a sticker made from a video)
  // says so in its header.
  const head = new Uint8Array(await blob.slice(0, 32).arrayBuffer());
  if (String.fromCharCode(...head.slice(0, 4)) !== "GIF8" && !isAnimatedWebpHead(head)) return undefined;
  const frame = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = frame.width;
  canvas.height = frame.height;
  canvas.getContext("2d")?.drawImage(frame, 0, 0);
  frame.close();
  const still = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"));
  return still ? URL.createObjectURL(still) : undefined;
}

function stillOf(src: string): Promise<string | undefined> {
  let job = stills.get(src);
  if (!job) {
    job = firstFrame(src).catch(() => undefined);
    stills.set(src, job);
    // The oldest stills are let go, so a long session doesn't keep them all.
    if (stills.size > MAX_KEPT) {
      const [oldest, gone] = stills.entries().next().value!;
      stills.delete(oldest);
      void gone.then((url) => url && URL.revokeObjectURL(url));
    }
  }
  return job;
}

// The picture to show for `src`: itself, or its first frame while power saving is on and it is a GIF. `null` while
// that is being worked out, so an animation never starts and then stops.
export function useStillSrc(src: string, on: boolean): string | null {
  const [found, setFound] = useState<{ src: string; still: string | undefined } | null>(null);
  useEffect(() => {
    if (!on) return;
    let live = true;
    void stillOf(src).then((still) => {
      if (live) setFound({ src, still });
    });
    return () => {
      live = false;
    };
  }, [src, on]);
  if (!on) return src;
  if (found?.src !== src) return null;
  return found.still ?? src;
}
