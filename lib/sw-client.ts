// The page's side of the service worker (public/sw-core.js, served with its build at /sw.js by app/sw.js/route.ts): putting
// it in place, telling it when to keep the app's screens for this account, and its updates.
//
// Updates: a new build's worker downloads everything that build needs while the page keeps running the build it started
// with, then waits. It takes over when Parley is next opened (every tab of it closed), or at once when the person restarts
// from the Update ready bar (or the page has only just opened and nothing is on its way out, so a restart costs nothing).
// The page and the worker are never of different builds while the page runs: a worker that takes over another tab's page
// reloads it.
import { useSyncExternalStore } from "react";
import { spaceSuffix } from "./account-space";

let ready = false;
let waiting: ServiceWorker | null = null;
// Looks again at the registration for a waiting worker (a browser can learn of one it already has a moment after the page
// opens, with no event to say so).
let recheck: (() => void) | null = null;
// Another tab restarted into an update, so the worker now in charge is of a newer build than this page.
let outdated = false;
const listeners = new Set<() => void>();
let openedAt = typeof performance !== "undefined" ? performance.now() : 0;

function tell() {
  for (const l of listeners) l();
}

// The build this page was drawn by ((app)/layout.tsx, app/alert-view), and the one a worker belongs to.
export function pageBuild(): string | null {
  return document.getElementById("parley-build")?.getAttribute("data-build") || null;
}
function workerBuild(worker: ServiceWorker): Promise<string | null> {
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(null), 3000);
    channel.port1.onmessage = (e) => {
      clearTimeout(timer);
      resolve(typeof e.data === "string" ? e.data : null);
    };
    worker.postMessage({ type: "version" }, [channel.port2]);
  });
}

const watched = new WeakSet<ServiceWorkerRegistration>();
function watch(reg: ServiceWorkerRegistration) {
  if (watched.has(reg)) {
    recheck?.();
    return;
  }
  watched.add(reg);
  const check = () => {
    // A waiting worker beside an active one is an update. Without an active one, it is this browser's first and takes over by itself.
    const next = reg.waiting && reg.active ? reg.waiting : null;
    if (next !== waiting) {
      waiting = next;
      tell();
    }
  };
  recheck = check;
  check();
  reg.addEventListener("updatefound", () => {
    const worker = reg.installing;
    worker?.addEventListener("statechange", check);
  });
}

// Whether the worker serves this page. Pictures under /media/ are opened by it (a sealed photo is decrypted there), so one
// that failed before it took over (the first visit, while it installs) is tried again once it has (Avatar in ui.tsx).
// A browser without workers has nothing to wait for.
const served = () => typeof navigator === "undefined" || !("serviceWorker" in navigator) || !!navigator.serviceWorker.controller;
function onServed(cb: () => void) {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return () => {};
  navigator.serviceWorker.addEventListener("controllerchange", cb);
  return () => navigator.serviceWorker.removeEventListener("controllerchange", cb);
}
export function useWorkerServes(): boolean {
  return useSyncExternalStore(onServed, served, () => true);
}

// Whether a new version is already waiting on this device, looked up as the page opens (the worker's own registration below
// waits until the app has settled). An update downloaded the last time Parley was open is then taken straight away, before
// anything else (shell.tsx, UpdateRunner), the lock screen included.
let early: Promise<void> | null = null;
export function checkWaitingNow(): Promise<void> {
  if (early) return early;
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return (early = Promise.resolve());
  early = navigator.serviceWorker
    .getRegistration()
    .then(async (reg) => {
      if (reg) watch(reg);
      // The worker in charge already of a newer build (it took over while this page was loading): this page is the one behind.
      const worker = navigator.serviceWorker.controller;
      const mine = pageBuild();
      if (!worker || !mine || outdated) return;
      const theirs = await workerBuild(worker);
      if (theirs && theirs !== mine && !outdated) {
        outdated = true;
        tell();
      }
    })
    .catch(() => undefined);
  // The browser may only know of a waiting worker a moment after the page opens: asked again a few times in the first
  // seconds (cheap: a lookup, no network).
  for (const ms of [300, 700, 1200, 1800]) {
    window.setTimeout(() => void navigator.serviceWorker.getRegistration().then((reg) => reg && watch(reg)).catch(() => undefined), ms);
  }
  return early;
}

// Puts the worker in place (or checks it is the newest), once per page.
export function registerWorker(): void {
  if (ready || typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  ready = true;
  watchServerMoves();
  void checkWaitingNow();
  // A newer build is looked for at once too (only the worker's script is asked for: a few hundred bytes when unchanged). A page
  // on the build before can't move between screens without loading the whole page again until the new build takes over, so
  // it is found, kept and in charge (public/sw-core.js) as soon as it can be, not seconds after the page has settled.
  void navigator.serviceWorker
    .getRegistration()
    .then((reg) => reg?.update())
    .catch(() => undefined);
  // A page loaded past the worker (a hard reload) isn't served by it until the next load, so its sealed pictures wouldn't
  // open. The worker is asked to take it over now, when it is of this page's build.
  if (!navigator.serviceWorker.controller) {
    void navigator.serviceWorker
      .getRegistration()
      .then((reg) => reg?.active?.postMessage({ type: "claim", build: pageBuild() }))
      .catch(() => undefined);
  }
  // A worker that takes over while this page runs: the first one this browser has, or another tab restarted into an update.
  // A newer build's worker keeps this page's own files too, so the page goes on working, and offers the restart.
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    const worker = navigator.serviceWorker.controller;
    const mine = pageBuild();
    if (!worker || !mine) return;
    void workerBuild(worker).then((theirs) => {
      if (!theirs || theirs === mine || outdated) return;
      outdated = true;
      tell();
    });
  });
  whenSettled(() => {
    void navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then((reg) => {
        watch(reg);
        // Opening the app is when an update is looked for. The browser does too, but at most once a day for a page it serves.
        void reg.update().catch(() => undefined);
      })
      .catch(() => undefined);
  });
}

// Once the app has settled after opening: the page has loaded, then a quiet moment. A first install keeps every screen of
// the app, and an update downloads a new build, and either would otherwise compete with this very open.
function whenSettled(run: () => void) {
  const idle = () => {
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(run, { timeout: 5000 });
    else run();
  };
  const later = () => window.setTimeout(idle, 3000);
  if (document.readyState === "complete") later();
  else window.addEventListener("load", later, { once: true });
}

function post(message: unknown) {
  void navigator.serviceWorker?.ready.then((reg) => reg.active?.postMessage(message)).catch(() => undefined);
}

// The app's screens for this account, kept on the device so it opens without a network. Asked for once the account's copy
// is on the device, and again after the language changes (`fresh`), since each screen is drawn in it.
export function keepScreens(fresh = false): void {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  post({ type: "shells", fresh });
}

// The rest of the build's code, fetched once the app has settled, so every screen opens without a network. Only where data
// isn't counted: on a metered connection, or with Data Saver, code is kept as each screen first loads it instead.
export function keepEverything(): void {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  const conn = (navigator as Navigator & { connection?: { saveData?: boolean; type?: string; effectiveType?: string } }).connection;
  if (conn?.saveData) return;
  if (conn?.type && conn.type !== "wifi" && conn.type !== "ethernet" && conn.type !== "unknown") return;
  post({ type: "fill" });
}

// Sign-out: the screens kept for the account (they carry its language and id), and the profile photos kept with them. Each
// account's screens are kept under its own suffix (public/sw-core.js, lib/account-space.ts): only this page's account's go,
// and the photos only when no other account is signed in here (`everyone`).
export async function forgetKeptScreens(everyone = true): Promise<void> {
  if (typeof caches === "undefined") return;
  const prefix = `/__parley-shell${spaceSuffix()}/`;
  for (const name of await caches.keys()) {
    if (name === "parley-photos-v1") {
      if (everyone) await caches.delete(name);
      continue;
    }
    if (!name.startsWith("parley-app-")) continue;
    const cache = await caches.open(name);
    for (const req of await cache.keys()) {
      const path = new URL(req.url).pathname;
      if (everyone ? path.startsWith("/__parley-shell") : path.startsWith(prefix)) await cache.delete(req);
    }
  }
}

// Whether an update is ready, for the Update ready bar.
export function useUpdateReady(): boolean {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => waiting !== null || outdated,
    () => false,
  );
}

// Restarts into the update: the waiting worker takes over, and this page loads again from it.
export function applyUpdate(): void {
  if (!waiting) {
    window.location.reload();
    return;
  }
  navigator.serviceWorker.addEventListener("controllerchange", () => window.location.reload(), { once: true });
  // Taken over as soon as the new version says it has (a browser can be slow to tell the page its controller changed).
  const next = waiting;
  next.addEventListener("statechange", () => {
    if (next.state === "activated") window.location.reload();
  });
  // The worker in charge stops keeping files first (public/sw-core.js, "yield"): a browser holds the new worker back until
  // the one in charge has nothing in hand, so a download still going made Restart do nothing for as long as it took.
  navigator.serviceWorker.controller?.postMessage({ type: "yield" });
  waiting.postMessage({ type: "skip-waiting" });
}

// A page opened a moment ago, not yet touched, with nothing on its way out, loses nothing by restarting, so the update is
// taken at once. Coming back to Parley after a while away (a phone keeps the app in the background rather than closing it)
// counts as opening it again: an update is looked for, and taken the same way.
let touched = false;
const AWAY_MS = 5 * 60_000;
let opens = 0;
const openListeners = new Set<() => void>();
function watchTouch() {
  for (const type of ["pointerdown", "keydown"]) window.addEventListener(type, () => void (touched = true), { capture: true, passive: true, once: true });
}
if (typeof window !== "undefined") {
  watchTouch();
  let hiddenAt = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") {
      hiddenAt = Date.now();
      return;
    }
    const away = hiddenAt ? Date.now() - hiddenAt : 0;
    hiddenAt = 0;
    if (away < AWAY_MS) return;
    touched = false;
    openedAt = performance.now();
    watchTouch();
    opens += 1;
    for (const l of openListeners) l();
    void navigator.serviceWorker
      ?.getRegistration()
      .then((reg) => reg?.update())
      .catch(() => undefined);
  });
}
// Unlocking Parley is opening it, as far as an update goes: what was typed into the lock screen isn't anything in hand.
export function markOpened(): void {
  touched = false;
  openedAt = performance.now();
  watchTouch();
}
// The server answered one of this page's calls as a newer build (below): the page is in use, and its update can't wait.
export function serverHasMoved(): boolean {
  return moved;
}
export function updateCostsNothing(): boolean {
  // The update screen already up as Parley opened (components/parley/updating-cover.tsx): nothing under it can be used, so
  // whatever was pressed on it is nothing in hand.
  const coverUp = typeof window !== "undefined" && (window as Window & { __parleyUpdateEarly?: boolean }).__parleyUpdateEarly === true;
  return moved || coverUp || (!touched && typeof performance !== "undefined" && performance.now() - openedAt < 20_000);
}
// The server answered the page's first question with a newer build (updating-cover.tsx): the update screen stays up while the
// new build is fetched and kept, longer than for one already waiting on the device.
export function serverAheadAtOpen(): boolean {
  return typeof window !== "undefined" && (window as Window & { __parleyServerAhead?: boolean }).__parleyServerAhead === true;
}

// The server is on a newer build than this page: it answers one of the page's calls (a server action, which each build
// names afresh) with "not found". Nothing the page asks of it can work until it restarts, so the update is taken as soon as
// nothing is on its way out (the Update ready bar, shell.tsx), the newer worker looked for first if the browser hasn't yet.
let moved = false;
function watchServerMoves() {
  const base = window.fetch.bind(window);
  window.fetch = async (...args: Parameters<typeof fetch>) => {
    const res = await base(...args);
    if (!moved && res.headers.get("x-nextjs-action-not-found") === "1") serverMoved();
    return res;
  };
}
function serverMoved() {
  moved = true;
  opens += 1;
  for (const l of openListeners) l();
  if (waiting || outdated) {
    tell();
    return;
  }
  // No worker in charge (a page loaded past it): loading again brings the new build straight from the server.
  if (!navigator.serviceWorker.controller) {
    void import("./new-build").then((m) => {
      if (m.mayReloadForNewBuild()) window.location.reload();
    });
    return;
  }
  void navigator.serviceWorker
    .getRegistration()
    .then((reg) => reg?.update())
    .catch(() => undefined);
}
// How many times Parley has been come back to after a while away, for the Update ready bar to look again.
export function useReopened(): number {
  return useSyncExternalStore(
    (cb) => {
      openListeners.add(cb);
      return () => openListeners.delete(cb);
    },
    () => opens,
    () => 0,
  );
}
