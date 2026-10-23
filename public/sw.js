// Parley service worker: shows alerts that arrive while Parley isn't open, and opens the right chat when one is tapped.
// It also opens the encrypted files in messages for the page, and keeps them on this device (below).
// The server writes each alert in the language the person reads Parley in (lib/server/push.ts and its callers),
// so nothing here needs translating. The only fallback title is the name Parley, which stays as it is.
self.addEventListener("install", (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "Parley", body: event.data ? event.data.text() : "" };
  }
  event.waitUntil(
    opened(data.sealed).then((own) =>
      self.registration.showNotification((own && own.title) || data.title || "Parley", {
        body: (own && own.body) || data.body || "",
        tag: data.tag || "parley",
        renotify: false,
        // An incoming call stays on screen until it is answered, declined or times out, instead of fading after a few seconds.
        requireInteraction: data.ring === true,
        // A chat set to Silent shows its alert quietly; a chat's own vibration is a pattern (lib/chat-sound.ts).
        silent: data.silent === true,
        ...(Array.isArray(data.vibrate) && data.silent !== true ? { vibrate: data.vibrate } : {}),
        icon: "/icon-192.png",
        badge: "/icon-192.png",
        data: { url: (own && own.url) || data.url || "/chats" },
      }),
    ),
  );
});

// A reminder's alert is sealed under the account's vault key by the device that set it (components/parley/reminders.tsx), so
// the server never has its words. The key is in this browser's store (kept by lib/import/vault.ts as "vault:key"). Opens it to
// { title, body, url }, or null when this browser can't: the plain words the server sent are shown then.
async function opened(sealed) {
  if (typeof sealed !== "string" || !sealed.includes(".")) return null;
  try {
    const db = await openStore();
    const kept = await new Promise((resolve, reject) => {
      const get = db.transaction("plain", "readonly").objectStore("plain").get("vault:key");
      get.onsuccess = () => resolve(get.result);
      get.onerror = () => reject(get.error);
    });
    db.close();
    const key = kept && kept.meta && kept.meta.key;
    if (typeof key !== "string") return null;
    const bytes = (text) => {
      const s = text.replace(/-/g, "+").replace(/_/g, "/");
      const bin = atob(s + "=".repeat((4 - (s.length % 4)) % 4));
      return Uint8Array.from(bin, (c) => c.charCodeAt(0));
    };
    const [nonce, cipher] = sealed.split(".");
    const aes = await crypto.subtle.importKey("raw", bytes(key), "AES-GCM", false, ["decrypt"]);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(nonce) }, aes, bytes(cipher));
    const value = JSON.parse(new TextDecoder().decode(plain));
    if (!value || typeof value.title !== "string") return null;
    // Only an address inside Parley is opened.
    const url = typeof value.url === "string" && value.url.startsWith("/") && !value.url.startsWith("//") ? value.url : null;
    return { title: value.title.slice(0, 120), body: typeof value.body === "string" ? value.body.slice(0, 300) : "", url };
  } catch {
    return null;
  }
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || "/chats";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
      for (const w of windows) {
        if ("focus" in w) {
          w.focus();
          if ("navigate" in w) return w.navigate(url);
          return undefined;
        }
      }
      return self.clients.openWindow(url);
    }),
  );
});

// Encrypted files (lib/e2e/media.ts). A page asks for /media/<id>; when this browser holds the file's key, the file is
// opened here and handed over. Its key sits in the same IndexedDB the page uses (parley-e2e).
//
// What is fetched is kept on this device (lib/media-cache.ts holds the page's side): each file's sealed parts, exactly as
// the server stores them, in the cache MEDIA_CACHE. So a file downloads once and opens from here after that, without a
// network too. A view once file is never kept. Before a kept file is handed out, the server is asked whether this person
// may still have it (one byte, as before for files held in memory): an update that has ended or been hidden from them is
// refused at once, and what was kept of it is dropped. The byte ranges a playing video asks for one after another reuse an
// answer from the last minute. With no network, what is kept still opens. A few small files are also held decrypted in
// memory, under the same check.
const E2E_DB = "parley-e2e";
const MEDIA_CACHE = "parley-media-v1";
const KEPT_PREFIX = "/__parley-media/";
const KEEP_OPEN = 6;
const RANGE_CHECK_MS = 60 * 1000;
const decrypted = new Map();
const checked = new Map();
const asking = new Map();
const inflight = new Map();
let cacheOpen = null;

// The page asks for "forget" on sign-out, so files opened for the account that just left aren't held, and "drop" when it
// takes files off this device (Manage storage).
self.addEventListener("message", (event) => {
  const d = event.data;
  if (d?.type === "forget") {
    decrypted.clear();
    checked.clear();
    cacheOpen = null;
  } else if (d?.type === "drop" && Array.isArray(d.ids)) {
    for (const id of d.ids) {
      decrypted.delete(id);
      checked.delete(id);
    }
  }
});

function openStore() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(E2E_DB, 1);
    req.onupgradeneeded = () => {
      for (const name of ["kv", "sessions", "plain", "media"]) if (!req.result.objectStoreNames.contains(name)) req.result.createObjectStore(name);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function keyFor(id) {
  const db = await openStore();
  return new Promise((resolve, reject) => {
    const get = db.transaction("media", "readonly").objectStore("media").get(id);
    get.onsuccess = () => {
      db.close();
      resolve(get.result);
    };
    get.onerror = () => {
      db.close();
      reject(get.error);
    };
  });
}

// ----- What this device keeps -----

// The address a kept part is filed under, as lib/media-cache.ts builds it: part 0, 1, 2… of a file in parts, or "w" for a
// file sent in one request. Its size and when it was kept ride along in the query, so the page can list sizes without
// reading any part.
function keptUrl(id, part, bytes) {
  const base = `${KEPT_PREFIX}${encodeURIComponent(id)}/${part}`;
  return new URL(bytes === undefined ? base : `${base}?b=${bytes}&t=${Date.now()}`, self.location.origin).href;
}

function mediaCache() {
  if (typeof caches === "undefined") return Promise.resolve(null);
  cacheOpen ??= caches.open(MEDIA_CACHE).catch(() => {
    cacheOpen = null;
    return null;
  });
  return cacheOpen;
}

async function everyWindow(message) {
  try {
    for (const c of await self.clients.matchAll({ type: "window" })) c.postMessage(message);
  } catch {
    // No page to tell.
  }
}

async function keptPart(id, part, length) {
  const cache = await mediaCache();
  if (!cache) return null;
  try {
    const hit = await cache.match(keptUrl(id, part), { ignoreSearch: true });
    if (!hit) return null;
    const bytes = new Uint8Array(await hit.arrayBuffer());
    if (length === undefined || bytes.byteLength === length) return bytes;
    await cache.delete(keptUrl(id, part), { ignoreSearch: true });
  } catch {
    // Unreadable: fetched again.
  }
  return null;
}

async function keepPart(id, part, bytes) {
  const cache = await mediaCache();
  if (!cache) return;
  try {
    await cache.put(keptUrl(id, part, bytes.byteLength), new Response(bytes, { headers: { "Content-Type": "application/octet-stream" } }));
    void everyWindow({ type: "media-stored", id, part: String(part), bytes: bytes.byteLength, at: Date.now() });
  } catch {
    // Storage full or blocked: the file still opens now, and is fetched again next time.
  }
}

async function hasKept(id, part) {
  const cache = await mediaCache();
  if (!cache) return false;
  try {
    return !!(await cache.match(keptUrl(id, part), { ignoreSearch: true }));
  } catch {
    return false;
  }
}

async function dropKept(id, record) {
  decrypted.delete(id);
  checked.delete(id);
  const cache = await mediaCache();
  if (!cache) return;
  const parts = record?.format === 2 && record.parts ? Array.from({ length: record.parts }, (_, i) => i) : ["w"];
  await Promise.all(parts.map((p) => cache.delete(keptUrl(id, p), { ignoreSearch: true }).catch(() => false)));
  void everyWindow({ type: "media-dropped", id });
}

// Whether this person may still have the file, as the server says. Only asked before something kept here is handed out;
// a file fetched from the server is checked by that fetch. `range`: a byte range of a file being played, which may use an
// answer from the last minute. Asks that come at the same moment share one request.
function allowed(id, record, range = false) {
  const at = checked.get(id);
  if (range && at && Date.now() - at < RANGE_CHECK_MS) return Promise.resolve(true);
  let pending = asking.get(id);
  if (!pending) {
    pending = ask(id, record).finally(() => asking.delete(id));
    asking.set(id, pending);
  }
  return pending;
}

async function ask(id, record) {
  let res;
  try {
    res = await fetch(`/media/${encodeURIComponent(id)}`, { headers: { Range: "bytes=0-0" }, credentials: "same-origin", cache: "no-store" });
  } catch {
    // No network: what this device keeps is still this person's.
    return true;
  }
  if (res.body) res.body.cancel().catch(() => {});
  if (res.ok || res.status === 416) {
    checked.set(id, Date.now());
    return true;
  }
  if (res.status === 404 || res.status === 403 || res.status === 410) {
    await dropKept(id, record);
    return false;
  }
  // Signed out (401) or refused for another reason: not handed out. A server error keeps what is here usable.
  return res.status >= 500;
}

// ----- Download progress, for the page's rings -----

// How far a request for a file has got, in sealed bytes of the whole file, told to the page that asked. Parts opened from
// this device count at once; parts on their way count as they arrive, about eight times a second.
function tracker(clientId, id, total) {
  let loaded = 0;
  let last = 0;
  let told = false;
  const post = async (message) => {
    if (!clientId) return;
    try {
      (await self.clients.get(clientId))?.postMessage(message);
    } catch {
      // The page has gone.
    }
  };
  return {
    add(bytes, network) {
      loaded += bytes;
      const now = Date.now();
      if (network && now - last > 120) {
        last = now;
        told = true;
        void post({ type: "media-progress", id, loaded, total });
      }
    },
    end() {
      if (told) void post({ type: "media-progress", id, loaded: total, total, done: true });
    },
  };
}

// Reads a response's body whole, counting it as it comes. Checks its length when the length is known.
async function readAll(res, length, track) {
  const reader = res.body.getReader();
  const chunks = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    if (length !== undefined && got + value.byteLength > length) throw new Error("too long");
    chunks.push(value);
    got += value.byteLength;
    track?.add(value.byteLength, true);
  }
  if (length !== undefined && got !== length) throw new Error(`${got} of ${length} bytes`);
  const out = new Uint8Array(got);
  let at = 0;
  for (const c of chunks) {
    out.set(c, at);
    at += c.byteLength;
  }
  return out;
}

// What the network really carried for media, for the page's Network usage (lib/usage.ts): this worker's own fetches, as the
// browser measures them, so a file opened from this device costs nothing. Told to one page, so it is counted once.
let unsentBytes = 0;
async function tellNetwork() {
  if (!unsentBytes) return;
  try {
    const [page] = await self.clients.matchAll({ type: "window" });
    if (!page) return;
    page.postMessage({ type: "media-net", bytes: unsentBytes });
    unsentBytes = 0;
  } catch {
    // Told later.
  }
}
try {
  new PerformanceObserver((list) => {
    for (const e of list.getEntries()) {
      if (e.name.includes("/media/") && e.transferSize > 0) unsentBytes += e.transferSize;
    }
    if (typeof performance.clearResourceTimings === "function") performance.clearResourceTimings();
    void tellNetwork();
  }).observe({ type: "resource" });
} catch {
  // This browser doesn't time a worker's fetches: media downloads aren't counted.
}

// ----- Files sent in one request -----

async function plainFile(id, record, track) {
  const open = decrypted.get(id);
  if (open && (await allowed(id, record))) return open;
  let bytes = record.once ? null : await keptPart(id, "w");
  if (bytes && !(await allowed(id, record))) return null;
  if (bytes) {
    track.add(bytes.byteLength, false);
  } else {
    const res = await fetch(`/media/${encodeURIComponent(id)}`, { credentials: "same-origin", cache: "no-store" });
    if (!res.ok) return null;
    bytes = await readAll(res, undefined, track);
    // A view once file is not kept anywhere here: the server serves it once, and its viewer copies it into the page.
    if (!record.once) await keepPart(id, "w", bytes);
  }
  const key = await crypto.subtle.importKey("raw", record.key, "AES-GCM", false, ["decrypt"]);
  const buffer = await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes.subarray(0, 12) }, key, bytes.subarray(12));
  const entry = { buffer, mime: record.mime || "application/octet-stream" };
  if (record.once) return entry;
  decrypted.delete(id);
  decrypted.set(id, entry);
  while (decrypted.size > KEEP_OPEN) decrypted.delete(decrypted.keys().next().value);
  return entry;
}

// ----- Files in parts -----

// Large files (format 2, lib/e2e/chunks.ts): kept as parts of 4 MiB of plaintext, each sealed with AES-256-GCM. The
// numbers and layouts below are the ones in that file. Only the parts a request needs are opened. A small file is held
// decrypted in memory like the others; a large one is never held whole.
const PART = 4 * 1024 * 1024;
const TAG = 16;
const SEALED = PART + TAG;
const SMALL_FILE = 12 * 1024 * 1024;
const TWO_POW_32 = 4294967296;

function partNonce(prefix, idx) {
  const nonce = new Uint8Array(12);
  nonce.set(prefix.subarray(0, 8), 0);
  new DataView(nonce.buffer).setUint32(8, idx);
  return nonce;
}

function partAdditionalData(idx, parts, size) {
  const aad = new Uint8Array(16);
  const view = new DataView(aad.buffer);
  view.setUint32(0, idx);
  view.setUint32(4, parts);
  view.setUint32(8, Math.floor(size / TWO_POW_32));
  view.setUint32(12, size % TWO_POW_32);
  return aad;
}

function mediaHeaders(mime) {
  return {
    "Content-Type": mime,
    "Cache-Control": "private, max-age=3600",
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
  };
}

// The bytes a request asks for: the whole file, or one byte range of it ("unsatisfiable" past its end).
function spanOf(header, size) {
  const range = /^bytes=(\d*)-(\d*)$/.exec(header ?? "");
  if (!range || (range[1] === "" && range[2] === "")) return { start: 0, end: size - 1, partial: false };
  let start;
  let end;
  if (range[1] === "") {
    start = Math.max(0, size - Number(range[2]));
    end = size - 1;
  } else {
    start = Number(range[1]);
    end = range[2] === "" ? size - 1 : Math.min(Number(range[2]), size - 1);
  }
  if (start >= size || start > end) return "unsatisfiable";
  return { start, end, partial: true };
}

// One part's sealed bytes: from this device when kept, otherwise as a byte range of the file the server stores, kept here
// on the way. Two requests for the same part at once share one download.
async function sealedPart(id, idx, length, track) {
  const kept = await keptPart(id, idx, length);
  if (kept) {
    track.add(length, false);
    return kept;
  }
  const k = `${id}/${idx}`;
  let pending = inflight.get(k);
  if (!pending) {
    pending = (async () => {
      const from = idx * SEALED;
      const res = await fetch(`/media/${encodeURIComponent(id)}`, {
        headers: { Range: `bytes=${from}-${from + length - 1}` },
        credentials: "same-origin",
        cache: "no-store",
      });
      if (res.status !== 206) throw new Error(`part ${idx}: ${res.status}`);
      const bytes = await readAll(res, length, track);
      await keepPart(id, idx, bytes);
      return bytes;
    })().finally(() => inflight.delete(k));
    inflight.set(k, pending);
    return pending;
  }
  const bytes = await pending;
  track.add(length, false);
  return bytes;
}

// One part, opened.
async function openPart(id, record, key, idx, track) {
  const plainLength = Math.min(PART, record.size - idx * PART);
  const sealed = await sealedPart(id, idx, plainLength + TAG, track);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: partNonce(record.prefix, idx), additionalData: partAdditionalData(idx, record.parts, record.size) }, key, sealed);
  return new Uint8Array(plain);
}

// The asked-for bytes of a large file, opened one part at a time as the response is read.
function streamLarge(id, record, key, start, end, first, track) {
  let at = start;
  let ready = first;
  return new ReadableStream({
    async pull(controller) {
      try {
        if (at > end) {
          track.end();
          return controller.close();
        }
        const idx = Math.floor(at / PART);
        const plain = ready && ready.idx === idx ? ready.plain : await openPart(id, record, key, idx, track);
        ready = null;
        const from = idx * PART;
        const last = Math.min(end, from + plain.byteLength - 1);
        controller.enqueue(plain.subarray(at - from, last - from + 1));
        at = last + 1;
      } catch (err) {
        track.end();
        controller.error(err);
      }
    },
    cancel() {
      track.end();
    },
  });
}

async function serveLarge(request, id, record, clientId) {
  const key = await crypto.subtle.importKey("raw", record.key, "AES-GCM", false, ["decrypt"]);
  const span = spanOf(request.headers.get("range"), record.size);
  if (span === "unsatisfiable") return new Response(null, { status: 416, headers: { ...mediaHeaders(record.mime), "Content-Range": `bytes */${record.size}` } });
  const headers = { ...mediaHeaders(record.mime), "Content-Length": String(span.end - span.start + 1) };
  if (span.partial) headers["Content-Range"] = `bytes ${span.start}-${span.end}/${record.size}`;
  const status = span.partial ? 206 : 200;
  const track = tracker(clientId, id, record.size + TAG * record.parts);
  const idx = Math.floor(span.start / PART);
  // Anything held here is handed out only while the server still allows it.
  if ((decrypted.has(id) || (await hasKept(id, idx))) && !(await allowed(id, record, span.partial))) return new Response("Not found", { status: 404 });
  if (record.size <= SMALL_FILE) {
    let entry = decrypted.get(id);
    if (!entry) {
      const buffer = new Uint8Array(record.size);
      try {
        for (let i = 0; i * PART < record.size; i++) buffer.set(await openPart(id, record, key, i, track), i * PART);
      } finally {
        track.end();
      }
      entry = { buffer: buffer.buffer, mime: record.mime || "application/octet-stream" };
      decrypted.delete(id);
      decrypted.set(id, entry);
      while (decrypted.size > KEEP_OPEN) decrypted.delete(decrypted.keys().next().value);
    }
    return new Response(entry.buffer.slice(span.start, span.end + 1), { status, headers });
  }
  // The first part is opened before the response starts, so a file that can't be opened is refused, not cut short.
  const first = { idx, plain: await openPart(id, record, key, idx, track) };
  return new Response(streamLarge(id, record, key, span.start, span.end, first, track), { status, headers });
}

async function serveMedia(request, id, clientId) {
  let record;
  try {
    record = await keyFor(id);
  } catch {
    record = undefined;
  }
  if (!record) return fetch(request);
  if (record.format === 2) {
    try {
      return await serveLarge(request, id, record, clientId);
    } catch {
      return new Response("Not found", { status: 404 });
    }
  }
  let entry;
  const track = tracker(clientId, id, 0);
  try {
    entry = await plainFile(id, record, track);
  } catch {
    return new Response("Not found", { status: 404 });
  } finally {
    track.end();
  }
  if (!entry) return new Response("Not found", { status: 404 });
  const total = entry.buffer.byteLength;
  const common = {
    "Content-Type": entry.mime,
    "Cache-Control": "private, max-age=3600",
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
  };
  const span = spanOf(request.headers.get("range"), total);
  if (span === "unsatisfiable") return new Response(null, { status: 416, headers: { ...common, "Content-Range": `bytes */${total}` } });
  if (span.partial) {
    return new Response(entry.buffer.slice(span.start, span.end + 1), {
      status: 206,
      headers: { ...common, "Content-Range": `bytes ${span.start}-${span.end}/${total}`, "Content-Length": String(span.end - span.start + 1) },
    });
  }
  return new Response(entry.buffer, { headers: { ...common, "Content-Length": String(total) } });
}

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith("/media/") || event.request.method !== "GET") return;
  const id = decodeURIComponent(url.pathname.slice("/media/".length));
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) return;
  event.respondWith(serveMedia(event.request, id, event.clientId || event.resultingClientId));
});
