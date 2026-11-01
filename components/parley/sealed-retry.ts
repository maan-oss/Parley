"use client";

// A file that has only just arrived (a message, or chats brought back from a backup) can be asked for a moment before this
// browser has stored its key where the service worker reads it (public/sw-core.js). The worker then hands back the sealed
// bytes, which a player or a picture can't read, and it would stay black or broken for good. Such a file is asked for again
// at a fresh address a few times, a little later each time, and shows once it opens.

const TRIES = 5;
const STEP_MS = 400;
const tries = new WeakMap<HTMLMediaElement | HTMLImageElement, number>();

function again(el: HTMLMediaElement | HTMLImageElement, then: () => void): boolean {
  const src = el.currentSrc || el.src;
  if (!/\/media\//.test(src)) return false;
  const n = tries.get(el) ?? 0;
  if (n >= TRIES) return false;
  tries.set(el, n + 1);
  window.setTimeout(() => {
    if (!el.isConnected) return;
    const url = new URL(src, location.href);
    url.searchParams.set("again", String(n + 1));
    el.src = url.pathname + url.search;
    then();
  }, STEP_MS * (n + 1));
  return true;
}

// For a <video> or <audio>: only a file the player couldn't read is asked for again. Says whether it will be.
export function retrySealed(e: { currentTarget: HTMLMediaElement }): boolean {
  const v = e.currentTarget;
  if (v.error?.code !== MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED) return false;
  return again(v, () => {
    if (v.autoplay) void v.play().catch(() => {});
  });
}

// For an <img> that didn't decode.
export function retrySealedImage(e: { currentTarget: HTMLImageElement }) {
  again(e.currentTarget, () => {});
}
