// What this browser has sent and received, for Settings → Storage and data. It counts the browser's own traffic: the bodies
// of the requests it makes, and the bytes on the wire for each response, as the browser reports them. Calls are not in it:
// their sound and picture go peer to peer, not through a request. The counts stay on this browser, from the day counting
// began (or was last reset), and nothing about them is sent anywhere.

export interface Usage {
  // When counting began, in milliseconds since the epoch.
  since: number;
  sent: number;
  received: number;
  // The part of each that is photos, videos, voice notes and files (the /media/ requests).
  mediaSent: number;
  mediaReceived: number;
}

const KEY = "parley:usage";
const SAVE_DELAY_MS = 2000;
const MEDIA_PATH = "/media/";

function fresh(): Usage {
  return { since: Date.now(), sent: 0, received: 0, mediaSent: 0, mediaReceived: 0 };
}

// What was stored, if it reads back as counts. Anything else starts again.
function load(): Usage {
  try {
    const raw = typeof localStorage === "undefined" ? null : localStorage.getItem(KEY);
    if (raw) {
      const v = JSON.parse(raw) as Partial<Usage> | null;
      const numbers = ["since", "sent", "received", "mediaSent", "mediaReceived"] as const;
      if (v && numbers.every((k) => typeof v[k] === "number" && Number.isFinite(v[k]) && v[k]! >= 0)) return v as Usage;
    }
  } catch {
    // Storage can't be read here; the counts start from zero.
  }
  return fresh();
}

let usage: Usage = typeof window === "undefined" ? fresh() : load();
const listeners = new Set<() => void>();
let saveTimer: ReturnType<typeof setTimeout> | null = null;
let started = false;

function save() {
  saveTimer = null;
  try {
    localStorage.setItem(KEY, JSON.stringify(usage));
  } catch {
    // Storage is full or blocked: the counts still run for this visit.
  }
}

function notify() {
  for (const fn of listeners) fn();
}

function add(patch: Partial<Pick<Usage, "sent" | "received" | "mediaSent" | "mediaReceived">>) {
  usage = {
    ...usage,
    sent: usage.sent + (patch.sent ?? 0),
    received: usage.received + (patch.received ?? 0),
    mediaSent: usage.mediaSent + (patch.mediaSent ?? 0),
    mediaReceived: usage.mediaReceived + (patch.mediaReceived ?? 0),
  };
  if (!saveTimer) saveTimer = setTimeout(save, SAVE_DELAY_MS);
  notify();
}

export const getUsage = (): Usage => usage;

// What a page shows before this browser's counts are read: the same on the server and in the first client render, so the
// page hydrates without a mismatch, and the real counts come in right after.
const NOTHING_YET: Usage = { since: 0, sent: 0, received: 0, mediaSent: 0, mediaReceived: 0 };
export const getServerUsage = (): Usage => NOTHING_YET;

export const subscribeUsage = (fn: () => void) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function resetUsage() {
  usage = fresh();
  if (saveTimer) clearTimeout(saveTimer);
  save();
  notify();
}

// Counts bytes this browser sent: a request's body, or part of an upload as it goes.
export function countSent(bytes: number, media: boolean) {
  if (bytes <= 0) return;
  add(media ? { sent: bytes, mediaSent: bytes } : { sent: bytes });
}

// Counts bytes received that the page's own timing can't see: what the service worker fetched from the network for
// media (public/sw-core.js). A file opened from what this device keeps isn't counted, since nothing was downloaded.
export function countReceived(bytes: number, media: boolean) {
  if (!(bytes > 0)) return;
  add(media ? { received: bytes, mediaReceived: bytes } : { received: bytes });
}

// Media requests go through the service worker once it runs this page. It reports what it really downloads, so the
// page's own entries for them (which would count a file opened from this device as downloaded) are left out then.
const workerCounts = () => typeof navigator !== "undefined" && !!navigator.serviceWorker?.controller;

function bodyBytes(body: BodyInit | null | undefined): number {
  if (!body) return 0;
  if (typeof body === "string") return new TextEncoder().encode(body).length;
  if (body instanceof Blob) return body.size;
  if (body instanceof ArrayBuffer) return body.byteLength;
  if (ArrayBuffer.isView(body)) return body.byteLength;
  // Form data and search parameters are not measured; they are small here.
  return 0;
}

// Starts counting once per page: wraps fetch to count request bodies, and reads the bytes of each response from the
// browser's resource timing. Safe to call again.
export function startUsage() {
  if (started || typeof window === "undefined") return;
  started = true;
  const native = window.fetch.bind(window);
  window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    countSent(bodyBytes(init?.body), url.includes(MEDIA_PATH));
    return native(input, init);
  };
  if (typeof PerformanceObserver === "undefined") return;
  try {
    const observer = new PerformanceObserver((list) => {
      let received = 0;
      let mediaReceived = 0;
      const byWorker = workerCounts();
      for (const entry of list.getEntries()) {
        const bytes = (entry as PerformanceResourceTiming).transferSize ?? 0;
        if (bytes <= 0) continue;
        const media = entry.name.includes(MEDIA_PATH);
        if (media && byWorker) continue;
        received += bytes;
        if (media) mediaReceived += bytes;
      }
      if (received > 0) add({ received, mediaReceived });
    });
    // One type per call: with a list of types the browser ignores `buffered`, and the page itself and everything it
    // loaded before this ran went uncounted (and Chrome warned about it on every page).
    observer.observe({ type: "resource", buffered: true });
    observer.observe({ type: "navigation", buffered: true });
  } catch {
    // This browser doesn't report transfer sizes: only what was sent is counted.
  }
}
