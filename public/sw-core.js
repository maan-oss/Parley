// Parley service worker: keeps the app itself on this device, so it opens at once and without a network (below); shows
// alerts that arrive while Parley isn't open, and opens the right chat when one is tapped; and opens the encrypted files in
// messages for the page, and keeps them on this device (further down).
// The server writes each alert in the language the person reads Parley in (lib/server/push.ts and its callers),
// so nothing here needs translating. The only fallback title is the name Parley, which stays as it is.
//
// app/sw.js/route.ts serves this file as /sw.js with the build it belongs to written in front: self.PARLEY_BUILD (the build's
// id) and self.PARLEY_FILES (every script and stylesheet of the build). Without them (in development) the app isn't kept.

// ----- The app, kept on this device -----
//
// Each build's files are kept in a cache of their own (APP_CACHE): the screens below as the server draws them without the
// state (each says id="parley-shell"; the app draws from the device's copy, lib/device-store.ts), the scripts, styles and
// fonts those screens load, and libolm's code. A new build's worker fills its cache completely before it may take over,
// taking what is unchanged from the build before, so the app is never a mix of two builds. It then waits until Parley is next
// opened, or until the page asks it to take over (lib/sw-client.ts). The build before stays kept too, for any tab still
// running it.
const BUILD = self.PARLEY_BUILD || "";
const FILES = Array.isArray(self.PARLEY_FILES) ? self.PARLEY_FILES : [];
const APP_PREFIX = "parley-app-";
const APP_CACHE = APP_PREFIX + BUILD;
// Stickers and other files from public/, kept as they are first shown.
const PUBLIC_CACHE = "parley-public-v1";
// Profile photos and link pictures (files that aren't end to end encrypted), kept as they are first shown, so avatars show
// without a network. Cleared on sign-out (lib/sw-client.ts forgetKeptScreens).
const PHOTO_CACHE = "parley-photos-v1";
// The screens kept: each tab's. A chat opens from the chats screen (it draws the chat from the address).
const SHELLS = ["/chats", "/people", "/calls", "/settings", "/updates"];
const SHELL_PREFIX = "/__parley-shell";
const BUILT_KEY = "/__parley-built";
// Kept with every build, whatever its screens load.
const ALWAYS = ["/e2e/parley-crypto.wasm", "/icon-192.png", "/icon.svg", "/manifest.webmanifest"];
// The app's own addresses, which open from a kept screen.
const APP_PATH = /^\/(?:chats|people|calls|settings|updates|communities|starred|new|imports)(?:\/|$)/;

// ----- Which account is active -----
//
// Up to five accounts can be signed in on one browser (lib/account-space.ts). Each keeps its things under names of its own: the
// plain names for the first account, "@<id>" on the end for each one added after it. The page writes which account is active,
// and every account's suffix, into SPACE_CACHE before it loads into an account, so this worker opens that account's copy, its
// kept screens, its files and its keys, and never another's. Without a record (one account, as before) the plain names are used.
const SPACE_CACHE = "parley-space";
const SPACE_URL = "/__parley-space";
const NO_SPACE = { user: "", suffix: "", spaces: {} };
let space = null;

async function readSpace() {
  const before = space;
  try {
    const hit = await caches.match(new URL(SPACE_URL, self.location.origin).href, { cacheName: SPACE_CACHE });
    const value = hit ? await hit.json() : null;
    space = value && typeof value.suffix === "string" && typeof value.user === "string" ? { ...value, spaces: value.spaces || {} } : NO_SPACE;
  } catch {
    space = NO_SPACE;
  }
  // Another account is active now: nothing opened for the one before is handed out again (the media below).
  if (before && before.suffix !== space.suffix) forgetOpened();
  return space;
}

function activeSpace() {
  return space ? Promise.resolve(space) : readSpace();
}

// The suffix of one account's names, or null for an account the page hasn't told this worker about.
function suffixOf(record, user) {
  if (!user) return null;
  const known = record.spaces[user];
  if (typeof known === "string") return known;
  if (user === record.user) return record.suffix;
  // Nothing recorded at all: one account, under the plain names.
  return record.user ? null : "";
}

const shellUrl = (path, suffix) => new URL(SHELL_PREFIX + suffix + path, self.location.origin).href;

// The kept screen an address opens from: the chats screen for anything in the chats area, a tab's screen for that tab.
function shellFor(pathname) {
  if (pathname === "/chats" || pathname.startsWith("/chats/")) return "/chats";
  return SHELLS.includes(pathname) ? pathname : null;
}

// Whether this device keeps a copy of the account (lib/device-store.ts). Without one, pages come from the network as
// before, since a kept screen has nothing to draw.
function hasCopy(suffix) {
  return new Promise((resolve) => {
    let req;
    try {
      req = indexedDB.open("parley-device" + suffix, 1);
    } catch {
      return resolve(false);
    }
    req.onupgradeneeded = () => {
      for (const name of ["meta", "tails", "chunks"]) if (!req.result.objectStoreNames.contains(name)) req.result.createObjectStore(name);
    };
    req.onerror = req.onblocked = () => resolve(false);
    req.onsuccess = () => {
      const db = req.result;
      try {
        const get = db.transaction("meta", "readonly").objectStore("meta").get("head");
        get.onsuccess = () => {
          db.close();
          resolve(!!get.result);
        };
        get.onerror = () => {
          db.close();
          resolve(false);
        };
      } catch {
        db.close();
        resolve(false);
      }
    };
  });
}

// A screen as the server draws it for this device's copy, the files it loads, and the account it was drawn for (the page says,
// app/layout.tsx). Null when the server sent something else (the sign-in page, for someone signed out).
async function fetchShell(path) {
  const res = await fetch(path, { headers: { "X-Parley-Shell": "1", Accept: "text/html" }, credentials: "same-origin", cache: "no-store", signal: yielding.signal });
  if (!res.ok) return null;
  const html = await res.text();
  if (!html.includes('id="parley-shell"')) return null;
  const files = new Set();
  for (const m of html.matchAll(/\/_next\/static\/[A-Za-z0-9_\-./~%]+?\.(?:js|css|woff2)/g)) files.add(m[0]);
  const account = /<meta name="parley-account" content="([^"]*)"/.exec(html)?.[1] ?? "";
  return { html, files: [...files], account };
}

// Puts a file in `cache`: from any cache that already has it (the build before), or from the network.
// Stopped when the page restarts into a waiting update ("yield"): this worker's own downloads (the rest of its build's files,
// the account's screens) end where they are, since a browser holds the next worker back while this one has work in hand.
const yielding = new AbortController();

async function keepFile(cache, url) {
  if (yielding.signal.aborted) throw new Error("yielding");
  if (await cache.match(url, { ignoreVary: true })) return;
  const kept = await caches.match(url, { ignoreVary: true });
  if (kept) return cache.put(url, kept);
  const res = await fetch(url, { credentials: "same-origin", signal: yielding.signal });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  await cache.put(url, res);
}

// `strict`: one file that can't be kept fails it all (an install, which must be whole). Otherwise each is tried on its own.
async function keepAll(cache, urls, at = 4, strict = true) {
  const list = [...urls];
  const work = Array.from({ length: Math.min(at, list.length) }, async () => {
    for (let url = list.shift(); url && !yielding.signal.aborted; url = list.shift()) {
      if (strict) await keepFile(cache, url);
      else await keepFile(cache, url).catch(() => undefined);
    }
  });
  await Promise.all(work);
  // Stopped part way: an install or a set of screens that must be whole isn't kept as if it were.
  if (strict && yielding.signal.aborted) throw new Error("yielding");
}

// The screens of this build for the signed-in account, and what they load. Returns false when nobody is signed in. Each screen
// is kept under the suffix of the account it was drawn for, read from the screen itself, so a screen drawn as one account can
// never open as another's, even if the active account changed while they were being fetched.
async function keepShells(fresh) {
  if (!BUILD) return false;
  const cache = await caches.open(APP_CACHE);
  const record = await readSpace();
  if (!fresh && record.user && (await cache.match(shellUrl("/chats", record.suffix)))) return true;
  const shells = [];
  for (const path of SHELLS) {
    const shell = await fetchShell(path);
    if (!shell || (shells.length && shell.account !== shells[0][1].account)) return false;
    shells.push([path, shell]);
  }
  const suffix = suffixOf(record, shells[0][1].account);
  if (suffix === null) return false;
  await keepAll(cache, [...new Set([...ALWAYS, ...shells.flatMap(([, s]) => s.files)])]);
  for (const [path, shell] of shells) {
    await cache.put(shellUrl(path, suffix), new Response(shell.html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" } }));
  }
  return true;
}

async function installBuild() {
  const cache = await caches.open(APP_CACHE);
  await cache.put(BUILT_KEY, new Response(String(Date.now())));
  // Everything a screen loads must be here before this build may take over; a failure fails the install, and the browser
  // tries again later. Nobody signed in: only the files every build keeps; the screens come once someone signs in.
  const signedIn = await keepShells(true);
  if (!signedIn) await keepAll(cache, ALWAYS);
}

self.addEventListener("install", (event) => {
  if (!BUILD) {
    event.waitUntil(self.skipWaiting());
    return;
  }
  event.waitUntil(
    (async () => {
      await installBuild();
      // A new build takes over as soon as it is kept whole, rather than waiting for the page to hand over. A page left on the
      // build before couldn't move between screens without loading the whole page again (the server, already on the new
      // build, can't draw the old one's screens), every time, for as long as the update waited; and a page whose own code
      // held the update back kept it so. Taken over now, the next screen it opens is the new build's, and the page still
      // running the old one keeps its own files (activate keeps the build before) and offers its restart (sw-client.ts).
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      // This build's cache and the two before it stay (a tab may still run one: the build before can itself have been an
      // update that was kept but never took over); older ones go.
      if (BUILD) {
        const builds = [];
        for (const name of await caches.keys()) {
          if (!name.startsWith(APP_PREFIX) || name === APP_CACHE) continue;
          const at = await (await caches.open(name)).match(BUILT_KEY);
          builds.push([name, at ? Number(await at.text()) || 0 : 0]);
        }
        builds.sort((a, b) => b[1] - a[1]);
        for (const [name] of builds.slice(2)) await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});

// A kept screen of one account, as a fresh response.
async function keptShell(path, suffix) {
  if (!BUILD) return null;
  const cache = await caches.open(APP_CACHE);
  return (await cache.match(shellUrl(path, suffix))) ?? null;
}

// Opening a page of the app. With a copy of the active account on this device, the app's screens open from here at once; the
// app then asks the server only for what changed. Without one, or for any other page, the network as usual, falling back to a
// kept screen when there is no network. The active account is read afresh for every page opened: a switch writes it just
// before the page loads.
// A screen opened from here needs no network, so nothing reaches the server until the page's code has started and asks what
// changed (a quarter to half a second on a phone). By then the connection to the server has to be opened first: on a mobile
// network and far from the server, two or three round trips before the first answer. It is opened here instead, as the kept
// screen is handed over, so it is ready (the page and this worker share it) by the time the page asks. At most once in a while.
let warmedAt = 0;
function warmConnection() {
  const now = Date.now();
  if (now - warmedAt < 20_000) return;
  warmedAt = now;
  void fetch("/api/health", { cache: "no-store", priority: "high" }).catch(() => undefined);
}

async function navigate(request, url) {
  const path = url.pathname;
  const { suffix } = await readSpace();
  const copy = await hasCopy(suffix);
  // The landing page is for people who aren't signed in: with a copy, Parley opens on the chats.
  if (path === "/" && copy && (await keptShell("/chats", suffix))) return Response.redirect(new URL("/chats", self.location.origin).href, 302);
  const shell = shellFor(path);
  if (copy && shell) {
    const hit = await keptShell(shell, suffix);
    if (hit) {
      warmConnection();
      return hit;
    }
  }
  try {
    return await fetch(request);
  } catch (err) {
    if (!APP_PATH.test(path) && path !== "/") throw err;
    // No network: the screen that fits, or the chats.
    if (shell) {
      const hit = await keptShell(shell, suffix);
      if (hit) return hit;
    }
    if (await keptShell("/chats", suffix)) return Response.redirect(new URL("/chats", self.location.origin).href, 302);
    throw err;
  }
}

// The build's own files never change under one address, so a kept one is served at once. One not kept yet is kept as it
// comes, in this build's cache.
async function staticFile(request) {
  const hit = await caches.match(request, { ignoreVary: true, ignoreSearch: false });
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok && BUILD) {
    const copy = res.clone();
    void caches
      .open(APP_CACHE)
      .then((c) => c.put(request, copy))
      .catch(() => undefined);
  }
  return res;
}

// Files from public/ (stickers): kept as first shown, served from here at once, and brought up to date in the background.
async function publicFile(request) {
  const cache = await caches.open(PUBLIC_CACHE);
  const hit = await cache.match(request, { ignoreVary: true });
  const fresh = fetch(request)
    .then((res) => {
      if (res.ok) void cache.put(request, res.clone()).catch(() => undefined);
      return res;
    })
    .catch(() => null);
  if (hit) return hit;
  return (await fresh) ?? Response.error();
}

// Parley AI's engine (app/ai/[tag]/[file], its version in the address, about 10 MB): kept for good once fetched and served from
// here, never fetched again, so summarizing works with no network and a new build doesn't download it again.
async function keptFile(request) {
  const cache = await caches.open(PUBLIC_CACHE);
  const hit = await cache.match(request, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) void cache.put(request, res.clone()).catch(() => undefined);
  return res;
}

// A file that isn't end to end encrypted (a profile photo, a link's picture): from the network, and kept so it shows without
// one. Only whole images are kept.
async function plainMedia(request) {
  try {
    const res = await fetch(request);
    const type = res.headers.get("Content-Type") ?? "";
    if (res.status === 200 && type.startsWith("image/") && !request.headers.get("range")) {
      const copy = res.clone();
      void caches
        .open(PHOTO_CACHE)
        .then((c) => c.put(request.url, copy))
        .catch(() => undefined);
    }
    return res;
  } catch (err) {
    const kept = await caches.match(request.url, { cacheName: PHOTO_CACHE });
    if (kept) return kept;
    throw err;
  }
}

// The push service replaced this browser's subscription (it does now and then): a new one is made with the same key and
// saved for the signed-in account straight away (app/api/push/renew), so alerts keep coming while Parley stays closed.
// Parley also saves it again each time it opens (components/parley/push.ts, renewBrowserAlerts).
self.addEventListener("pushsubscriptionchange", (event) => {
  event.waitUntil(
    (async () => {
      const old = event.oldSubscription;
      let sub = event.newSubscription;
      if (!sub) {
        const key = old && old.options ? old.options.applicationServerKey : null;
        if (!key) return;
        sub = await self.registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
      }
      const json = sub.toJSON();
      await fetch("/api/push/renew", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ old: old ? old.endpoint : null, endpoint: sub.endpoint, p256dh: (json.keys && json.keys.p256dh) || "", auth: (json.keys && json.keys.auth) || "" }),
      });
    })().catch(() => {}),
  );
});

// The alert's words are in the payload (lib/server/push.ts), so it is shown at once. Only a sealed alert (a reminder) waits to
// be opened on this device first.
self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { title: "Parley", body: event.data ? event.data.text() : "" };
  }
  // With more than one account on this device the server names the account in the title (lib/server/wallet.ts, forAccount);
  // a sealed alert's own title is named here the same way.
  const titleOf = (own) => (own && own.title ? (typeof data.forAccount === "string" ? `${own.title} · ${data.forAccount}` : own.title) : data.title || "Parley");
  // A sealed alert's own address opens through /switch too, when the server's did (the alert is for one of several accounts).
  const urlOf = (own) =>
    own && own.url
      ? typeof data.forAccount === "string" && typeof data.account === "string"
        ? `/switch?to=${encodeURIComponent(data.account)}&next=${encodeURIComponent(own.url)}`
        : own.url
      : data.url || "/chats";
  const show = (own) =>
    self.registration.showNotification(titleOf(own), {
      body: (own && own.body) || data.body || "",
      tag: data.tag || "parley",
      renotify: false,
      // An incoming call stays on screen until it is answered, declined or times out, instead of fading after a few seconds.
      requireInteraction: data.ring === true,
      // A chat set to Silent shows its alert quietly; a chat's own vibration is a pattern (lib/chat-sound.ts).
      silent: data.silent === true,
      ...(Array.isArray(data.vibrate) && data.silent !== true ? { vibrate: data.vibrate } : {}),
      icon,
      badge: "/icon-192.png",
      data: { url: urlOf(own) },
    });
  let icon = "/icon-192.png";
  const withIcon = (next) => alertIcon(data.account).then((own) => {
    icon = own;
    return next();
  });
  event.waitUntil(
    withIcon(() =>
      typeof data.sealed === "string"
        ? opened(data.sealed, data.account).then(show)
        : typeof data.planNote === "string" && typeof data.plan === "string"
          ? planOpened(data.plan, data.planNote).then(show)
          : show(null),
    ),
  );
});

// Parley's icon on an alert: the one each account on this device chose (Settings, Parley Plus; lib/plus-icon.ts tells this
// worker), kept in a small cache entry so it outlives the worker. An alert that names no account takes the last one told.
const ICON_PREFS = "parley-prefs";
const ICON_KEY = "/__plus-icons";
async function alertIcon(account) {
  try {
    const res = await (await caches.open(ICON_PREFS)).match(ICON_KEY);
    const map = res ? await res.json() : {};
    const id = (typeof account === "string" && map[account]) || map[""];
    return typeof id === "string" && /^[a-z]{2,16}$/.test(id) && id !== "default" ? `/plus-icons/${id}-192.png` : "/icon-192.png";
  } catch {
    return "/icon-192.png";
  }
}
async function keepIcon(account, id) {
  if (typeof id !== "string" || !/^[a-z]{2,16}$/.test(id)) return;
  const cache = await caches.open(ICON_PREFS);
  const res = await cache.match(ICON_KEY);
  const map = res ? await res.json().catch(() => ({})) : {};
  if (typeof account === "string" && account) map[account] = id;
  map[""] = id;
  await cache.put(ICON_KEY, new Response(JSON.stringify(map), { headers: { "content-type": "application/json" } }));
}

// A plan's alert (lib/server/plans.ts, notePlan): what its maker's browser sealed with the plan's key, which the plan's page
// left in this browser when it asked to hear about it (components/parley/plan-news.tsx). Opened here to its title and line,
// with the plan's address and key, so tapping it opens the plan. Null when this browser no longer has the key: the plain
// words the server sent are shown then.
async function planOpened(planId, note) {
  if (!/^[A-Za-z0-9_-]{22}$/.test(planId) || typeof note !== "string" || !note.includes(".")) return null;
  try {
    const kept = await new Promise((resolve) => {
      const open = indexedDB.open("parley-plans", 1);
      open.onupgradeneeded = () => open.result.createObjectStore("keys");
      open.onerror = () => resolve(null);
      open.onsuccess = () => {
        const db = open.result;
        const get = db.transaction("keys", "readonly").objectStore("keys").get(planId);
        get.onsuccess = () => (db.close(), resolve(get.result || null));
        get.onerror = () => (db.close(), resolve(null));
      };
    });
    const key = kept && typeof kept.key === "string" && /^[A-Za-z0-9_-]{43}$/.test(kept.key) ? kept.key : null;
    if (!key) return null;
    const bytes = (text) => {
      const s = text.replace(/-/g, "+").replace(/_/g, "/");
      const bin = atob(s + "=".repeat((4 - (s.length % 4)) % 4));
      return Uint8Array.from(bin, (c) => c.charCodeAt(0));
    };
    const [nonce, cipher] = note.split(".");
    const aes = await crypto.subtle.importKey("raw", bytes(key), "AES-GCM", false, ["decrypt"]);
    const value = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: bytes(nonce) }, aes, bytes(cipher))));
    if (!value || typeof value.title !== "string") return null;
    return { title: value.title.slice(0, 120), body: typeof value.body === "string" ? value.body.slice(0, 400) : "", url: `/plan/${planId}#k=${key}` };
  } catch {
    return null;
  }
}

// A reminder's alert is sealed under the account's vault key by the device that set it (components/parley/reminders.tsx), so
// the server never has its words. The key is in this browser's store (kept by lib/import/vault.ts as "vault:key"): the store of
// the account the alert is for, which may not be the active one. Opens it to { title, body, url }, or null when this browser
// can't: the plain words the server sent are shown then.
async function opened(sealed, account) {
  if (typeof sealed !== "string" || !sealed.includes(".")) return null;
  try {
    const record = await readSpace();
    const known = typeof account === "string" ? suffixOf(record, account) : null;
    const db = await openStore(known ?? record.suffix);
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

// An alert for one of several accounts here opens through /switch, which makes that account active first (app/switch). When it
// is the active account already, its page opens directly.
async function alertUrl(url) {
  if (!url.startsWith("/switch?")) return url;
  const params = new URL(url, self.location.origin).searchParams;
  const next = params.get("next") || "/chats";
  const record = await readSpace();
  return record.user && params.get("to") === record.user && next.startsWith("/") && !next.startsWith("//") ? next : url;
}

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  // A call ringing on an open page (tones.ts, the ring's own alert): back to that page as it is, the call on it.
  if (event.notification.data && event.notification.data.ring) {
    event.waitUntil(
      self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((windows) => {
        const w = windows.find((c) => "focus" in c);
        return w ? w.focus() : self.clients.openWindow("/chats");
      }),
    );
    return;
  }
  const raw = (event.notification.data && event.notification.data.url) || "/chats";
  event.waitUntil(
    Promise.all([alertUrl(raw), self.clients.matchAll({ type: "window", includeUncontrolled: true })]).then(([url, windows]) => {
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

// What was opened for one account, forgotten when another becomes active.
function forgetOpened() {
  decrypted.clear();
  checked.clear();
  cacheOpen = null;
}

// The page asks for "forget" on sign-out, so files opened for the account that just left aren't held, and "drop" when it
// takes files off this device (Manage storage). For the app itself (lib/sw-client.ts): "shells" once the account's copy is on
// this device (again, `fresh`, after the language changes), "fill" for the rest of the build's code, "skip-waiting" to take
// over now (Update ready), and "version", answered with this worker's build.
self.addEventListener("message", (event) => {
  const d = event.data;
  if (d?.type === "forget") {
    decrypted.clear();
    checked.clear();
    cacheOpen = null;
  } else if (d?.type === "space" && d.record && typeof d.record.suffix === "string") {
    const before = space;
    space = { user: String(d.record.user || ""), suffix: d.record.suffix, spaces: d.record.spaces || {} };
    if (!before || before.suffix !== space.suffix) forgetOpened();
  } else if (d?.type === "drop" && Array.isArray(d.ids)) {
    for (const id of d.ids) {
      decrypted.delete(id);
      checked.delete(id);
    }
  } else if (d?.type === "shells") {
    event.waitUntil(keepShells(!!d.fresh).catch(() => false));
  } else if (d?.type === "fill") {
    event.waitUntil(BUILD ? caches.open(APP_CACHE).then((cache) => keepAll(cache, FILES, 2, false)).catch(() => undefined) : Promise.resolve());
  } else if (d?.type === "yield") {
    yielding.abort();
  } else if (d?.type === "skip-waiting") {
    event.waitUntil(self.skipWaiting());
  } else if (d?.type === "claim") {
    // A page loaded past the worker (a hard reload) asks to be served, so its sealed pictures open. Only a page of this
    // worker's own build is taken over.
    if (!BUILD || d.build === BUILD) event.waitUntil(self.clients.claim());
  } else if (d?.type === "version") {
    event.ports?.[0]?.postMessage(BUILD);
  } else if (d?.type === "plus-icon") {
    event.waitUntil(keepIcon(d.account, d.icon).catch(() => undefined));
  }
});

// One account's encryption store (lib/e2e/store.ts).
function openStore(suffix) {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(E2E_DB + suffix, 1);
    req.onupgradeneeded = () => {
      for (const name of ["kv", "sessions", "plain", "media"]) if (!req.result.objectStoreNames.contains(name)) req.result.createObjectStore(name);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// A file's key, from the active account's store: the page asking is that account's.
async function keyFor(id) {
  const db = await openStore((await activeSpace()).suffix);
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

// The active account's kept media (each account's is a cache of its own, as lib/media-cache.ts names it).
async function mediaCache() {
  if (typeof caches === "undefined") return null;
  if (!cacheOpen) {
    const { suffix } = await activeSpace();
    cacheOpen ??= caches.open(MEDIA_CACHE + suffix).catch(() => {
      cacheOpen = null;
      return null;
    });
  }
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
  // Waiting to be sent: the only copy, so it stays.
  if (record?.waiting) return;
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
// answer from the last minute. Asks that come at the same moment share one request. A file this device is waiting to send
// (its key marked `waiting`, components/parley/upload.ts) isn't on the server yet, so the server isn't asked: it is this
// person's own, and the only copy there is. Without a network nothing is asked either.
function allowed(id, record, range = false) {
  if (record?.waiting || self.navigator?.onLine === false) return Promise.resolve(true);
  const at = checked.get(id);
  if (range && at && Date.now() - at < RANGE_CHECK_MS) return Promise.resolve(true);
  let pending = asking.get(id);
  if (!pending) {
    pending = ask(id, record).finally(() => asking.delete(id));
    asking.set(id, pending);
  }
  return pending;
}

// How long the server gets to answer before what is kept opens anyway: on a network that is there but carries nothing (a
// captive Wi-Fi, a weak signal), a photo on this device shouldn't wait for it. The answer still counts when it comes: a file
// refused then is taken off this device, so the next open is refused.
const ASK_MS = 2500;

function ask(id, record) {
  const answer = (async () => {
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
  })();
  let timer;
  const late = new Promise((resolve) => {
    timer = setTimeout(() => resolve(true), ASK_MS);
  });
  return Promise.race([answer, late]).finally(() => clearTimeout(timer));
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

// A decrypted file is served from Parley's own address, with the type its sender wrote into the message. A sender can write
// any type, and a page of type text/html or image/svg+xml opened from here would run its script as Parley, with this
// device's keys. So only types that draw as a picture, a video, a sound, a PDF or plain text keep theirs; anything else is
// served as plain bytes to save, and no file served here may run script or load anything (the sandbox).
const SAFE_TYPE = /^(image\/(png|jpeg|gif|webp|heic|heif|avif|bmp)|video\/[a-z0-9.+-]+|audio\/[a-z0-9.+-]+|application\/pdf|text\/plain)$/;
function safeType(mime) {
  const raw = typeof mime === "string" ? mime.trim() : "";
  const base = raw.split(";")[0].trim().toLowerCase();
  if (!SAFE_TYPE.test(base)) return "application/octet-stream";
  // Its parameters (a voice note's codecs) only when they are plain.
  return /^[\w.+\-/=;", ]*$/.test(raw) ? raw : base;
}
function fileHeaders(mime) {
  const type = safeType(mime);
  const inline = /^(image|video|audio)\//.test(type) || type === "application/pdf";
  return {
    "Content-Type": type,
    "X-Content-Type-Options": "nosniff",
    ...(inline ? {} : { "Content-Disposition": "attachment" }),
    ...(type === "application/pdf" ? {} : { "Content-Security-Policy": "sandbox; default-src 'none'; img-src 'self' blob: data:; media-src 'self' blob:; style-src 'unsafe-inline'" }),
  };
}

function mediaHeaders(mime) {
  return {
    ...fileHeaders(mime),
    "Cache-Control": "private, max-age=3600",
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
      // A message's file whose bytes have left the server (lib/server/file-supply.ts): the page asks the chat for it, and
      // opens it again once a device that kept it has sent it back.
      if (res.status === 202 && res.headers.get("X-Parley-Gone")) {
        res.body?.cancel().catch(() => {});
        void everyWindow({ type: "media-gone", id });
        throw new Error(`part ${idx}: gone`);
      }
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
  if (!record) return plainMedia(request);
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
  const common = mediaHeaders(entry.mime);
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
  const request = event.request;
  const url = new URL(request.url);
  // Files shared to Parley from another app (the manifest's share_target): kept here a moment, and Imported chats opens to
  // take them in (components/parley/imports.tsx).
  if (url.origin === self.location.origin && url.pathname === "/share-target" && request.method === "POST") {
    event.respondWith(takeShare(request));
    return;
  }
  if (url.origin !== self.location.origin || request.method !== "GET") return;
  if (url.pathname.startsWith("/media/")) {
    const id = decodeURIComponent(url.pathname.slice("/media/".length));
    if (!/^[A-Za-z0-9_-]{8,64}$/.test(id)) return;
    event.respondWith(serveMedia(request, id, event.clientId || event.resultingClientId));
    return;
  }
  if (!BUILD) return;
  // Turbopack's worker bootstrap reads its settings from the "#params=" on its own address, and a response made here never
  // carries an address's # part: the worker would start without them and die, so a video would be made smaller on the page
  // instead (and hold it up). The browser fetches it itself, as it fetches any address with a #.
  if (url.pathname.startsWith("/_next/static/chunks/turbopack-worker-")) return;
  if (request.mode === "navigate") {
    if (APP_PATH.test(url.pathname) || url.pathname === "/") event.respondWith(navigate(request, url));
    return;
  }
  // The PDF viewer's worker (app/pdf-worker.mjs, its version in the address) is kept like the build's own files, so a PDF on
  // this device opens without a network.
  if (url.pathname.startsWith("/_next/static/") || ALWAYS.includes(url.pathname) || (url.pathname === "/pdf-worker.mjs" && url.searchParams.has("v"))) {
    event.respondWith(staticFile(request));
    return;
  }
  // The face unlock's code and models (public/face/<version>/, lib/face/engine.ts): kept once fetched and never fetched again,
  // since a version's files never change, so the lock screen knows a face with no network.
  // So is the reader that finds an answer in a PDF (public/pdf/<version>/, lib/pdf-ask.ts), which works with no network then.
  if (url.pathname.startsWith("/face/") || url.pathname.startsWith("/pdf/")) {
    event.respondWith(faceFile(request));
    return;
  }
  // An empty screen's picture (public/empty, its set's number in the address, components/parley/empty-art.tsx): kept once
  // fetched and served from here from then on, so a screen's picture is there with its words from the first frame, with no
  // trip to the server to ask whether it changed. A new set has a new address.
  if (url.pathname.startsWith("/empty/") && url.searchParams.has("v")) {
    event.respondWith(keptFile(request));
    return;
  }
  if (url.pathname.startsWith("/ai/wllama-")) {
    event.respondWith(keptFile(request));
    return;
  }
  // A language's words (public/i18n, named by their contents): kept once fetched, so switching language works offline after.
  // Parley Plus's artwork (its stickers, the benefits' pictures, the icons and the ringtones' covers) likewise: kept as first
  // shown, so the Plus page and the pickers draw it at once on every later visit.
  if (/^\/(?:stickers|i18n|plus-art|plus-icons|ringtones)\//.test(url.pathname)) event.respondWith(publicFile(request));
});

const SHARE_CACHE = "parley-share";
async function takeShare(request) {
  try {
    const form = await request.formData();
    const files = form.getAll("files").filter((f) => f && typeof f === "object" && typeof f.name === "string");
    if (!files.length) return Response.redirect("/imports", 303);
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
    const cache = await caches.open(SHARE_CACHE);
    let n = 0;
    for (const f of files) {
      await cache.put(`/share-target/${id}/${n++}`, new Response(f, { headers: { "content-type": f.type || "application/octet-stream", "x-name": encodeURIComponent(f.name) } }));
    }
    return Response.redirect(`/imports?shared=${id}`, 303);
  } catch {
    return Response.redirect("/imports", 303);
  }
}

// A file whose address changes when it does: once kept, never asked for again.
async function keptFile(request) {
  const cache = await caches.open(PUBLIC_CACHE);
  const hit = await cache.match(request.url);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) await cache.put(request.url, res.clone()).catch(() => undefined);
  return res;
}

const FACE_CACHE = "parley-face-v1";
async function faceFile(request) {
  const cache = await caches.open(FACE_CACHE);
  const hit = await cache.match(request.url);
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) await cache.put(request.url, res.clone()).catch(() => undefined);
  return res;
}
