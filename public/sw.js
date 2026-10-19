// Parley service worker: shows alerts that arrive while Parley isn't open, and opens the right chat when one is tapped.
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
    self.registration.showNotification(data.title || "Parley", {
      body: data.body || "",
      tag: data.tag || "parley",
      renotify: false,
      // An incoming call stays on screen until it is answered, declined or times out, instead of fading after a few seconds.
      requireInteraction: data.ring === true,
      icon: "/icon-192.png",
      badge: "/icon-192.png",
      data: { url: data.url || "/chats" },
    }),
  );
});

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

// Encrypted files (lib/e2e/media.ts). A page asks for /media/<id>; when this browser holds the file's key, the
// file is fetched, decrypted here and handed over. Its key sits in the same IndexedDB the page uses (parley-e2e).
// Decrypted files are kept for a few minutes, and a view once file for about a minute, the same window the server allows.
const E2E_DB = "parley-e2e";
const KEEP_FILES = 6;
const decrypted = new Map();

// The page asks for this on sign-out, so files decrypted for the account that just left aren't kept.
self.addEventListener("message", (event) => {
  if (event.data?.type === "forget") decrypted.clear();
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

// A file kept decrypted is handed out only while the server still allows it: the server decides who may have it now
// (a deleted, expired or hidden update is refused at once). One byte is enough for that answer, and the body is dropped.
async function kept(id) {
  const entry = decrypted.get(id);
  if (!entry) return null;
  const res = await fetch(`/media/${encodeURIComponent(id)}`, { headers: { Range: "bytes=0-0" }, credentials: "same-origin", cache: "no-store" });
  if (res.body) res.body.cancel().catch(() => {});
  if (res.ok || res.status === 416) return entry;
  decrypted.delete(id);
  return null;
}

async function plainFile(id, record) {
  const cached = await kept(id);
  if (cached) return cached;
  const res = await fetch(`/media/${encodeURIComponent(id)}`, { credentials: "same-origin" });
  if (!res.ok) return null;
  const bytes = await res.arrayBuffer();
  const key = await crypto.subtle.importKey("raw", record.key, "AES-GCM", false, ["decrypt"]);
  const buffer = await crypto.subtle.decrypt({ name: "AES-GCM", iv: new Uint8Array(bytes, 0, 12) }, key, bytes.slice(12));
  const entry = { buffer, mime: record.mime || "application/octet-stream" };
  // A view-once file is not kept here: the server serves it once, and its viewer copies it into the page when it's opened.
  if (record.once) return entry;
  decrypted.delete(id);
  decrypted.set(id, entry);
  while (decrypted.size > KEEP_FILES) decrypted.delete(decrypted.keys().next().value);
  return entry;
}

// Large files (format 2, lib/e2e/chunks.ts): kept as parts of 4 MiB of plaintext, each sealed with AES-256-GCM. The
// numbers and layouts below are the ones in that file. Only the parts a request needs are fetched and opened. A small
// file is kept decrypted like the others; a large one is never kept.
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

// One part, opened. Its sealed bytes are a byte range of the file as the server stores it.
async function openPart(id, record, key, idx) {
  const plainLength = Math.min(PART, record.size - idx * PART);
  const from = idx * SEALED;
  const res = await fetch(`/media/${encodeURIComponent(id)}`, {
    headers: { Range: `bytes=${from}-${from + plainLength + TAG - 1}` },
    credentials: "same-origin",
    cache: "no-store",
  });
  if (res.status !== 206) throw new Error(`part ${idx}: ${res.status}`);
  const sealed = await res.arrayBuffer();
  if (sealed.byteLength !== plainLength + TAG) throw new Error(`part ${idx}: ${sealed.byteLength} bytes`);
  const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: partNonce(record.prefix, idx), additionalData: partAdditionalData(idx, record.parts, record.size) }, key, sealed);
  return new Uint8Array(plain);
}

// The asked-for bytes of a large file, opened one part at a time as the response is read.
function streamLarge(id, record, key, start, end, first) {
  let at = start;
  let ready = first;
  return new ReadableStream({
    async pull(controller) {
      try {
        if (at > end) return controller.close();
        const idx = Math.floor(at / PART);
        const plain = ready && ready.idx === idx ? ready.plain : await openPart(id, record, key, idx);
        ready = null;
        const from = idx * PART;
        const last = Math.min(end, from + plain.byteLength - 1);
        controller.enqueue(plain.subarray(at - from, last - from + 1));
        at = last + 1;
      } catch (err) {
        controller.error(err);
      }
    },
  });
}

async function serveLarge(request, id, record) {
  const key = await crypto.subtle.importKey("raw", record.key, "AES-GCM", false, ["decrypt"]);
  const span = spanOf(request.headers.get("range"), record.size);
  if (span === "unsatisfiable") return new Response(null, { status: 416, headers: { ...mediaHeaders(record.mime), "Content-Range": `bytes */${record.size}` } });
  const headers = { ...mediaHeaders(record.mime), "Content-Length": String(span.end - span.start + 1) };
  if (span.partial) headers["Content-Range"] = `bytes ${span.start}-${span.end}/${record.size}`;
  const status = span.partial ? 206 : 200;
  if (record.size <= SMALL_FILE) {
    let entry = await kept(id);
    if (!entry) {
      const buffer = new Uint8Array(record.size);
      for (let idx = 0; idx * PART < record.size; idx++) buffer.set(await openPart(id, record, key, idx), idx * PART);
      entry = { buffer: buffer.buffer, mime: record.mime || "application/octet-stream" };
      decrypted.delete(id);
      decrypted.set(id, entry);
      while (decrypted.size > KEEP_FILES) decrypted.delete(decrypted.keys().next().value);
    }
    return new Response(entry.buffer.slice(span.start, span.end + 1), { status, headers });
  }
  // The first part is opened before the response starts, so a file that can't be opened is refused, not cut short.
  const idx = Math.floor(span.start / PART);
  const first = { idx, plain: await openPart(id, record, key, idx) };
  return new Response(streamLarge(id, record, key, span.start, span.end, first), { status, headers });
}

async function serveMedia(request, id) {
  let record;
  try {
    record = await keyFor(id);
  } catch {
    record = undefined;
  }
  if (!record) return fetch(request);
  if (record.format === 2) {
    try {
      return await serveLarge(request, id, record);
    } catch {
      return new Response("Not found", { status: 404 });
    }
  }
  let entry;
  try {
    entry = await plainFile(id, record);
  } catch {
    return new Response("Not found", { status: 404 });
  }
  if (!entry) return new Response("Not found", { status: 404 });
  const total = entry.buffer.byteLength;
  const common = {
    "Content-Type": entry.mime,
    "Cache-Control": "private, max-age=3600",
    "X-Content-Type-Options": "nosniff",
    "Accept-Ranges": "bytes",
  };
  const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
  if (range && (range[1] !== "" || range[2] !== "")) {
    let start;
    let end;
    if (range[1] === "") {
      start = Math.max(0, total - Number(range[2]));
      end = total - 1;
    } else {
      start = Number(range[1]);
      end = range[2] === "" ? total - 1 : Math.min(Number(range[2]), total - 1);
    }
    if (start >= total || start > end) return new Response(null, { status: 416, headers: { ...common, "Content-Range": `bytes */${total}` } });
    return new Response(entry.buffer.slice(start, end + 1), {
      status: 206,
      headers: { ...common, "Content-Range": `bytes ${start}-${end}/${total}`, "Content-Length": String(end - start + 1) },
    });
  }
  return new Response(entry.buffer, { headers: { ...common, "Content-Length": String(total) } });
}

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin || !url.pathname.startsWith("/media/") || event.request.method !== "GET") return;
  const id = decodeURIComponent(url.pathname.slice("/media/".length));
  if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) return;
  event.respondWith(serveMedia(event.request, id));
});
