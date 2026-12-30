// Up to five accounts on one browser (Settings → Accounts, components/parley/accounts.tsx). Everything this browser keeps for
// an account lives under names of that account's own, so one account never opens another's keys, read messages, media,
// stickers or settings: its encryption store (lib/e2e/store.ts), its copy of the chats (lib/device-store.ts), its media
// (lib/media-cache.ts), its stickers, imports, status archive and call backgrounds, the copies of big files it is sending
// (lib/outgoing-files.ts), and its localStorage keys (the app lock among them). The service worker (public/sw-core.js) opens
// the same names.
//
// The first account a browser signs in to keeps the plain names (parley-e2e, parley-device, parley.appLock, ...), so someone
// who used Parley here before more than one account was possible keeps everything as it was, under the names it was saved
// under. Each account added after it gets the same names with "@<account id>" on the end. Which account owns the plain names
// is kept in localStorage (REGISTRY), and the account a page belongs to is in the page itself: <meta name="parley-account">,
// written by app/layout.tsx from the session cookie. Switching accounts always loads the page again, so a page belongs to one
// account for its whole life and every store opens under that account's names.

const REGISTRY = "parley.spaces";
const META = "parley-account";
// The account active in this browser, as the last tab to switch left it. Other tabs reload when it changes.
const ACTIVE_KEY = "parley.accounts.active";
const CHANNEL = "parley-accounts";
// Where the service worker reads which account is active (and every account's suffix), since it can't read localStorage.
export const SPACE_CACHE = "parley-space";
export const SPACE_URL = "/__parley-space";

// Every database and cache that belongs to an account, by its plain name.
const SPACED_DBS = ["parley-e2e", "parley-device", "parley-stickers", "parley-imports", "parley-status-archive", "parley-call-backgrounds", "parley-gifs", "parley-outgoing", "parley-sounds"] as const;
const SPACED_CACHES = ["parley-media-v1"] as const;
// localStorage keys that belong to an account. Device preferences (theme, layout, the camera and microphone picked for
// calls, emoji skin tone) stay shared by every account on the browser.
const SPACED_KEYS = ["parley-face-me", 
  "parley.appLock",
  "parley.alerts",
  "parley.pushOff",
  "parley:call-links",
  "parley.liveShares",
  "parley.loadedMedia",
  "parley.freedMedia",
  "parley.mediaCleanup",
  "parley.pausedMedia",
  "parley.stickers.recent",
  "parley.stickers.favourites",
  "parley.statusArchive",
  "parley.historyDismissed",
  "parley.emoji.recent",
  "parley.gifs.recent",
  "parley.gifs.favourites",
];
const SPACED_PREFIXES = ["parley-face-album:", "parley-album-stars:", "parley:trusted:"];

interface Registry {
  // The account whose things use the plain names; "" once that account has left this browser (then nobody's do, and they are
  // deleted); null before any account has signed in here.
  home: string | null;
  // Every account with things kept on this browser, the home one included.
  known: string[];
  // Suffixes ("" for the plain names) whose things are to be deleted: accounts removed from this browser. A page that opens
  // deletes them, when nothing has them open (dropRetired).
  drop: string[];
}

function readRegistry(): Registry {
  try {
    const raw = JSON.parse(localStorage.getItem(REGISTRY) ?? "null") as Partial<Registry> | null;
    const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
    return { home: typeof raw?.home === "string" ? raw.home : null, known: list(raw?.known), drop: list(raw?.drop) };
  } catch {
    return { home: null, known: [], drop: [] };
  }
}

function writeRegistry(reg: Registry): void {
  try {
    localStorage.setItem(REGISTRY, JSON.stringify(reg));
  } catch {
    // Blocked storage: every account then uses the plain names, as one account always did, and nothing is kept anyway.
  }
}

// The suffix an account's names carry on this browser. The first account to ask takes the plain names. Kept in step with
// SPACE_SCRIPT below, which works it out the same way before the app's code has loaded.
function suffixFor(userId: string): string {
  if (!userId) return "";
  let reg: Registry;
  try {
    // Blocked storage: the plain names, as the early script falls back to.
    localStorage.getItem(REGISTRY);
    reg = readRegistry();
  } catch {
    return "";
  }
  if (reg.home === null) {
    writeRegistry({ home: userId, known: [userId], drop: reg.drop.filter((s) => s !== "") });
    return "";
  }
  if (!reg.known.includes(userId)) writeRegistry({ ...reg, known: [...reg.known, userId], drop: reg.drop.filter((s) => s !== `@${userId}`) });
  return reg.home === userId ? "" : `@${userId}`;
}

// The same rule as suffixFor, for the inline scripts that run before the app's code: returns the suffix of the page's account.
export const SPACE_SCRIPT = `function(){try{var m=document.querySelector('meta[name="${META}"]'),u=m&&m.getAttribute("content");if(!u)return"";var r=JSON.parse(localStorage.getItem("${REGISTRY}")||"null")||{};if(typeof r.home!=="string"){localStorage.setItem("${REGISTRY}",JSON.stringify({home:u,known:[u],drop:(r.drop||[]).filter(function(s){return s!==""})}));return""}return r.home===u?"":"@"+u}catch(e){return""}}`;

// The account this page belongs to: the session's, as the server drew the page. Empty on a page drawn for nobody.
export function pageAccount(): string {
  if (typeof document === "undefined") return "";
  return document.querySelector(`meta[name="${META}"]`)?.getAttribute("content") ?? "";
}

let cached: { user: string; suffix: string } | null = null;

// The suffix of this page's account's names.
export function spaceSuffix(): string {
  if (typeof window === "undefined") return "";
  const user = pageAccount();
  if (cached?.user === user) return cached.suffix;
  cached = { user, suffix: suffixFor(user) };
  return cached.suffix;
}

// A database, cache or localStorage key of this page's account.
export function spaced(name: string): string {
  return name + spaceSuffix();
}

// ----- The active account, for the service worker and the other tabs -----

interface SpaceRecord {
  user: string;
  suffix: string;
  // Every account kept here, by id, with its suffix: an alert for an account that isn't active opens that account's store.
  spaces: Record<string, string>;
}

function recordFor(userId: string): SpaceRecord {
  const suffix = suffixFor(userId);
  const reg = readRegistry();
  const spaces: Record<string, string> = {};
  for (const id of reg.known) spaces[id] = reg.home === id ? "" : `@${id}`;
  spaces[userId] = suffix;
  return { user: userId, suffix, spaces };
}

// Set once this page has made another account active: it is about to load into that account itself, so it doesn't follow its
// own news the way other tabs do (onAccountMoved).
let movingSelf = false;

// Set while this page adds an account and shows the new account's recovery code (components/parley/accounts.tsx): the new
// account is already the active one on the server, but this page stays on that code until it has been saved, and then loads
// into the account itself. Nothing the page hears meanwhile (a sync answering for the new account, another tab's news) takes
// it there first, past the code.
let addingHere = false;

export function holdForAdding(on: boolean): void {
  addingHere = on;
}

export function heldForAdding(): boolean {
  return addingHere;
}

// Tells the service worker, and every other tab, which account is active now. Called by every page of the app as it opens,
// and before a page loads into another account (a switch, a sign-in), so the worker opens that account's screens and files.
// `moved`: this page made that account active, and the other tabs load again into it.
export async function announceSpace(userId: string, moved = false): Promise<void> {
  if (typeof window === "undefined" || !userId) return;
  if (moved) movingSelf = true;
  const record = recordFor(userId);
  const text = JSON.stringify(record);
  try {
    if (typeof caches !== "undefined") {
      const cache = await caches.open(SPACE_CACHE);
      const url = new URL(SPACE_URL, location.origin).href;
      const kept = await cache.match(url);
      if (!kept || (await kept.text()) !== text) await cache.put(url, new Response(text, { headers: { "Content-Type": "application/json" } }));
    }
  } catch {
    // No Cache Storage: the worker keeps using the plain names, which is right for one account.
  }
  navigator.serviceWorker?.controller?.postMessage({ type: "space", record });
  if (!moved) return;
  try {
    localStorage.setItem(ACTIVE_KEY, userId);
  } catch {
    // The other tabs still hear it on the channel below.
  }
  try {
    const channel = new BroadcastChannel(CHANNEL);
    channel.postMessage({ type: "active", user: userId });
    channel.close();
  } catch {
    // No BroadcastChannel: the storage event above reaches the other tabs.
  }
}

// Calls `onMoved` when another tab makes a different account active. A page belongs to one account, so it loads again.
export function onAccountMoved(onMoved: () => void): () => void {
  const mine = pageAccount();
  const check = (user: unknown) => {
    if (!movingSelf && !addingHere && typeof user === "string" && user && mine && user !== mine) onMoved();
  };
  const onStorage = (e: StorageEvent) => {
    if (e.key === ACTIVE_KEY) check(e.newValue);
  };
  window.addEventListener("storage", onStorage);
  let channel: BroadcastChannel | null = null;
  try {
    channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = (e: MessageEvent<{ type?: string; user?: string }>) => {
      if (e.data?.type === "active") check(e.data.user);
    };
  } catch {
    channel = null;
  }
  return () => {
    window.removeEventListener("storage", onStorage);
    channel?.close();
  };
}

// ----- Removing an account's things -----

function deleteDb(name: string): Promise<void> {
  return new Promise<void>((resolve) => {
    try {
      const req = indexedDB.deleteDatabase(name);
      req.onsuccess = req.onerror = () => resolve();
      // Another tab still has it open: it goes once that tab lets go (each store closes on versionchange or on reload).
      req.onblocked = () => resolve();
    } catch {
      resolve();
    }
  });
}

function dropKeys(suffix: string): void {
  try {
    const all: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key) all.push(key);
    }
    for (const key of all) {
      const base = suffix ? (key.endsWith(suffix) ? key.slice(0, -suffix.length) : null) : key.includes("@") ? null : key;
      if (base === null) continue;
      if (SPACED_KEYS.includes(base) || SPACED_PREFIXES.some((p) => base.startsWith(p))) localStorage.removeItem(key);
    }
  } catch {
    // Blocked storage keeps nothing to remove.
  }
}

// The account no longer keeps a copy here: the server stops sending its pages without the state ((app)/layout.tsx, the
// cookie lib/device-store.ts writes).
function dropCopyOwner(userId: string): void {
  try {
    const raw = document.cookie.split("; ").find((c) => c.startsWith("parley_copy="))?.slice("parley_copy=".length) ?? "";
    const owners = decodeURIComponent(raw).split(".").filter((o) => o && o !== userId);
    const secure = location.protocol === "https:" ? "; Secure" : "";
    document.cookie = owners.length ? `parley_copy=${owners.join(".")}; Path=/; Max-Age=31536000; SameSite=Lax${secure}` : "parley_copy=; Path=/; Max-Age=0; SameSite=Lax";
  } catch {
    // No cookies.
  }
}

// Everything kept under one suffix: its databases, its media, the screens the worker keeps for it and its localStorage keys.
async function dropSuffix(suffix: string): Promise<void> {
  dropKeys(suffix);
  if (typeof indexedDB !== "undefined") await Promise.all(SPACED_DBS.map((name) => deleteDb(name + suffix)));
  if (typeof caches === "undefined") return;
  try {
    for (const name of SPACED_CACHES) await caches.delete(name + suffix);
    for (const name of await caches.keys()) {
      if (!name.startsWith("parley-app-")) continue;
      const cache = await caches.open(name);
      for (const req of await cache.keys()) if (new URL(req.url).pathname.startsWith(`/__parley-shell${suffix}/`)) await cache.delete(req);
    }
  } catch {
    // Cache Storage unreadable: nothing of it to drop.
  }
}

// An account leaves this browser (Remove from this device, or its session ended). Its things are deleted: at once when this
// page isn't using them (`now`), otherwise by the next page that opens (dropRetired), so nothing this page still has open is
// pulled from under it.
export async function retireSpace(userId: string, now: boolean): Promise<void> {
  if (!userId) return;
  const reg = readRegistry();
  const suffix = reg.home === userId ? "" : `@${userId}`;
  const next: Registry = {
    home: reg.home === userId ? "" : reg.home,
    known: reg.known.filter((id) => id !== userId),
    drop: now ? reg.drop.filter((s) => s !== suffix) : [...new Set([...reg.drop, suffix])],
  };
  writeRegistry(next);
  cached = null;
  dropCopyOwner(userId);
  if (now) await dropSuffix(suffix);
}

// What earlier pages left to delete, deleted now. Called once a page of the app has opened; never the page's own things.
export async function dropRetired(): Promise<void> {
  const reg = readRegistry();
  const mine = spaceSuffix();
  const waiting = reg.drop.filter((s) => s !== mine);
  if (waiting.length === 0) return;
  for (const suffix of waiting) await dropSuffix(suffix);
  const after = readRegistry();
  writeRegistry({ ...after, drop: after.drop.filter((s) => !waiting.includes(s)) });
}

// Nobody is signed in on this browser any more: everything any account kept here goes, and the next account to sign in takes
// the plain names again.
export async function forgetAllSpaces(): Promise<void> {
  const reg = readRegistry();
  const suffixes = new Set<string>(["", ...reg.drop, ...reg.known.map((id) => `@${id}`)]);
  // Databases left by an account the registry no longer lists (storage half cleared) are found by name where the browser
  // can list them.
  try {
    const listed = typeof indexedDB !== "undefined" && "databases" in indexedDB ? await indexedDB.databases() : [];
    for (const db of listed) {
      const at = db.name?.indexOf("@") ?? -1;
      if (db.name && at > 0 && (SPACED_DBS as readonly string[]).includes(db.name.slice(0, at))) suffixes.add(db.name.slice(at));
    }
  } catch {
    // Not listed: the registry's own list is used.
  }
  for (const suffix of suffixes) await dropSuffix(suffix);
  try {
    localStorage.removeItem(REGISTRY);
    localStorage.removeItem(ACTIVE_KEY);
    // The Accounts sheet's list of this browser's accounts (components/parley/accounts-store.tsx).
    localStorage.removeItem("parley.accounts.list");
  } catch {
    // Nothing kept.
  }
  cached = null;
  try {
    if (typeof caches !== "undefined") await caches.delete(SPACE_CACHE);
  } catch {
    // Nothing kept.
  }
}

// The welcome screen with nobody signed in here: every account's copy of its chats and the screens kept for it go, so nothing of
// an account whose session ended elsewhere opens on this device again. Its keys and read messages stay until another account
// signs in (forgetOtherSpaces), as they always did, so signing back in to the same account keeps them.
export async function forgetAllCopies(): Promise<void> {
  const reg = readRegistry();
  const suffixes = new Set<string>(["", ...reg.known.map((id) => (reg.home === id ? "" : `@${id}`))]);
  if (typeof indexedDB !== "undefined") await Promise.all([...suffixes].map((s) => deleteDb(`parley-device${s}`)));
  try {
    document.cookie = "parley_copy=; Path=/; Max-Age=0; SameSite=Lax";
  } catch {
    // No cookies.
  }
  if (typeof caches === "undefined") return;
  try {
    for (const name of await caches.keys()) {
      if (name === "parley-photos-v1") {
        await caches.delete(name);
        continue;
      }
      if (!name.startsWith("parley-app-")) continue;
      const cache = await caches.open(name);
      for (const req of await cache.keys()) if (new URL(req.url).pathname.startsWith("/__parley-shell")) await cache.delete(req);
    }
  } catch {
    // Cache Storage unreadable: nothing kept to drop.
  }
}

// Someone signed in on the welcome screen: the things kept for every account that is no longer signed in on this browser go,
// as another account's keys always went when someone else signed in here. `held` is every account signed in here now.
export async function forgetOtherSpaces(held: string[]): Promise<void> {
  for (const id of readRegistry().known) if (!held.includes(id)) await retireSpace(id, true);
  // Nobody's things are left: the account signing in takes the plain names, as the first account on a browser does.
  const reg = readRegistry();
  if (reg.known.length === 0) writeRegistry({ home: null, known: [], drop: reg.drop });
  cached = null;
  try {
    // The Accounts sheet's list (components/parley/accounts-store.tsx) is asked for again.
    localStorage.removeItem("parley.accounts.list");
  } catch {
    // Nothing kept.
  }
}

// How many accounts keep things on this browser, as far as this browser knows (the server's list is the true one).
export function knownAccounts(): string[] {
  return readRegistry().known;
}
