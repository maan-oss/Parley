// Opening Parley from the device, with and without a network (README "Opening without a network"). A reload straight after
// skipping the first-run setup doesn't bring the setup back (the copy is written a moment after a change). Ann and Ben talk in
// a direct chat. Then, for Ann:
// - a reload opens from the copy on her device: the page carries no state, the chat list is there the moment the app starts,
//   and no hydration error;
// - with the network off, Parley still opens: the chat list, "Waiting for network", the chat's history, and a text typed then
//   waits with its clock;
// - Ben writes while she is away; back online, her text goes (Ben gets it, and its tick moves on) and his reaches her;
// - a reopen costs little: every byte the network carries for it is counted (CDP), and must stay under REOPEN_BUDGET_KB;
// - the app lock still asks for the PIN, offline, before anything of the chats shows;
// - a new build takes over cleanly: it is downloaded while the old one runs, offered as Update ready, and after Restart the
//   page, the worker and the kept screens are all the new build's;
// - signing out wipes the copy, the kept screens and the cookie, so an offline reload shows nothing of hers.
//
// Needs PARLEY_URL, and PARLEY_DIR (the directory the server was built in), where the new-build check writes
// <distDir>/PARLEY_SW_TAG (lib/server/build-id.ts) and removes it after. OUT: where screenshots go.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// Playwright then applies setOffline to the service worker's own requests too, and reports them, so offline is offline for
// the whole app and the worker's downloads are counted. Read when the browser starts.
process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS = "1";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const DIR = process.env.PARLEY_DIR ?? process.cwd();
const DIST = path.join(DIR, process.env.PARLEY_DIST_DIR || ".next");
const TAG_FILE = path.join(DIST, "PARLEY_SW_TAG");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "offline");
const REOPEN_BUDGET_KB = Number(process.env.REOPEN_BUDGET_KB ?? 50);
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Offline", handle: `annof${R}`, pw: "offline-pass-1" };
const BEN = { name: "Ben Offline", handle: `benof${R}`, pw: "offline-pass-2" };
const T = 30_000;
const W = {
  hello: `harbour-hello-${R}`,
  reply: `lantern-reply-${R}`,
  offline: `pebble-offline-${R}`,
  away: `kettle-away-${R}`,
  later: `meadow-later-${R}`,
};

let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0].slice(0, 300)));

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
let A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
const watch = (page, who) => {
  page.on("pageerror", (e) => errors.push(`${who}: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" && /hydrat|did not match|#418|#423|#425/i.test(m.text())) errors.push(`${who}: ${m.text()}`);
  });
};
watch(A, "A");
watch(B, "B");

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("First name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

const composer = (page) => page.getByLabel("Message", { exact: true });
const thread = (page) => page.locator("section[aria-label^='Chat with']").first();
const row = (page, name) => page.locator("a[data-row]", { hasText: name }).first();

async function send(page, text) {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await thread(page).getByText(text, { exact: false }).first().waitFor({ timeout: T });
}

// The tick on the newest bubble with these words: Sending (a clock), Sent, Delivered or Read.
async function tickOf(page, text) {
  return thread(page)
    .locator("[data-message]", { hasText: text })
    .last()
    .locator("svg[aria-label]")
    .last()
    .getAttribute("aria-label")
    .catch(() => null);
}

// What this browser keeps: the copy (its head record), the cookie, and the screens and builds the worker keeps.
async function kept(page) {
  return page.evaluate(async () => {
    const head = await new Promise((resolve) => {
      const req = indexedDB.open("parley-device", 1);
      req.onupgradeneeded = () => {
        for (const n of ["meta", "tails", "chunks"]) if (!req.result.objectStoreNames.contains(n)) req.result.createObjectStore(n);
      };
      req.onerror = () => resolve(null);
      req.onsuccess = () => {
        const g = req.result.transaction("meta", "readonly").objectStore("meta").get("head");
        g.onsuccess = () => {
          req.result.close();
          resolve(g.result ?? null);
        };
        g.onerror = () => resolve(null);
      };
    });
    const builds = (await caches.keys()).filter((n) => n.startsWith("parley-app-"));
    let shells = 0;
    let files = 0;
    for (const name of builds) {
      for (const req of await (await caches.open(name)).keys()) {
        if (new URL(req.url).pathname.startsWith("/__parley-shell/")) shells += 1;
        else files += 1;
      }
    }
    return { head, cookie: document.cookie.includes("parley_copy="), builds, shells, files, controlled: !!navigator.serviceWorker.controller };
  });
}

// Where any of `words` can be read in what this browser keeps for the site: every database, both storages, every cached answer
// and the cookies a page can see. Bytes are read as text too, so a word inside a stored file counts.
async function traces(page, words) {
  return page.evaluate(async (words) => {
    const found = [];
    const look = (where, text) => {
      for (const w of words) if (text.includes(w)) found.push(`${where}: ${w}`);
    };
    const textOf = async (v, depth = 0) => {
      if (v === null || v === undefined || depth > 8) return "";
      if (typeof v !== "object") return String(v);
      if (v instanceof Blob) return v.size < 5e6 ? v.text() : "";
      if (v instanceof ArrayBuffer || ArrayBuffer.isView(v)) return new TextDecoder().decode(v);
      if (v instanceof CryptoKey || v instanceof Date) return "";
      const parts = [];
      for (const [k, x] of v instanceof Map ? v : v instanceof Set ? [...v].map((x) => ["", x]) : Object.entries(v)) parts.push(await textOf(k, depth + 1), await textOf(x, depth + 1));
      return parts.join("\n");
    };
    const asked = (req) => new Promise((ok, no) => ((req.onsuccess = () => ok(req.result)), (req.onerror = () => no(req.error))));
    let records = 0;
    const stores = [];
    for (const { name } of await indexedDB.databases()) {
      const db = await asked(indexedDB.open(name));
      for (const s of db.objectStoreNames) {
        const store = db.transaction(s, "readonly").objectStore(s);
        const [keys, all] = await Promise.all([asked(store.getAllKeys()), asked(store.getAll())]);
        records += all.length;
        if (all.length) stores.push(`${name}/${s} ${all.length}`);
        look(`${name}/${s}`, `${await textOf(keys)}\n${await textOf(all)}`);
      }
      db.close();
    }
    for (const [n, st] of [["localStorage", localStorage], ["sessionStorage", sessionStorage]]) for (const [k, v] of Object.entries(st)) look(`${n} ${k}`, `${k}\n${v}`);
    for (const n of await caches.keys()) {
      const c = await caches.open(n);
      for (const req of await c.keys()) {
        if (/\/_next\/static\//.test(req.url)) continue;
        look(`cache ${n} ${new URL(req.url).pathname}`, `${req.url}\n${await (await c.match(req)).text().catch(() => "")}`);
      }
    }
    look("cookie", document.cookie);
    return { found: [...new Set(found)], records, stores };
  }, words);
}

// Every byte the network carries for one open of the page: the page's own requests, counted with CDP (Network domain, which
// also sees the event stream as it arrives), and its service worker's (Playwright reports those, with
// PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS set above). A response the worker answers from what this device keeps carries
// nothing over the network, so it isn't counted on the page's side.
async function countBytes(context, page, run) {
  const cdp = await context.newCDPSession(page);
  await cdp.send("Network.enable");
  const rows = new Map();
  cdp.on("Network.requestWillBeSent", (e) => rows.set(e.requestId, { url: e.request.url, bytes: 0, streamed: 0, fromSW: false }));
  cdp.on("Network.responseReceived", (e) => {
    const r = rows.get(e.requestId);
    if (r) r.fromSW = e.response.fromServiceWorker;
  });
  cdp.on("Network.dataReceived", (e) => {
    const r = rows.get(e.requestId);
    if (r) r.streamed += e.encodedDataLength ?? 0;
  });
  cdp.on("Network.loadingFinished", (e) => {
    const r = rows.get(e.requestId);
    if (r) r.bytes = e.encodedDataLength ?? 0;
  });
  const worker = [];
  const sent = [];
  const finished = async (req) => {
    const sizes = await req.sizes().catch(() => null);
    if (!sizes) return;
    sent.push(sizes.requestBodySize + sizes.requestHeadersSize);
    if (req.serviceWorker()) worker.push({ url: req.url(), bytes: sizes.responseBodySize + sizes.responseHeadersSize, fromSW: false });
  };
  context.on("requestfinished", finished);
  await run();
  context.off("requestfinished", finished);
  await cdp.detach().catch(() => {});
  const list = [...[...rows.values()].filter((r) => !r.fromSW).map((r) => ({ url: r.url, bytes: Math.max(r.bytes, r.streamed) })), ...worker];
  return { received: list.reduce((n, r) => n + r.bytes, 0), sent: sent.reduce((n, b) => n + b, 0), list };
}

const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) }).catch(() => {});

try {
  fs.rmSync(TAG_FILE, { force: true });
  await signUp(A, ANN);
  // Opened again straight after skipping the setup, maybe before the copy on the device has it: the setup doesn't come back.
  await check("a reload straight after the setup doesn't bring the setup back", (async () => {
    await A.reload();
    await A.waitForTimeout(3000);
    if (new URL(A.url()).pathname !== "/chats") throw new Error(`at ${A.url()}`);
  })());
  await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatUrl = A.url();
  await composer(A).waitFor({ timeout: T });
  await send(A, W.hello);
  await B.goto(chatUrl);
  await thread(B).getByText(W.hello).first().waitFor({ timeout: T });
  await send(B, W.reply);
  await thread(A).getByText(W.reply).first().waitFor({ timeout: T });

  // The copy is saved, the worker keeps the screens, and then the rest of the build.
  await check("the copy, the cookie and the kept screens are on Ann's device", (async () => {
    for (let i = 0; i < 120; i++) {
      const k = await kept(A);
      if (k.head && k.cookie && k.shells >= 5 && k.controlled) return;
      await A.waitForTimeout(500);
    }
    throw new Error(JSON.stringify(await kept(A)));
  })());
  const files = await A.evaluate(async () => (await (await fetch("/sw.js")).text()).match(/PARLEY_FILES = (\[.*?\]);/)?.[1]).then((t) => (t ? JSON.parse(t).length : 0));
  await check("the worker keeps every script and stylesheet of the build", (async () => {
    for (let i = 0; i < 180; i++) {
      if ((await kept(A)).files >= files) return;
      await A.waitForTimeout(500);
    }
    throw new Error(`${(await kept(A)).files} of ${files}`);
  })());

  // ===== A reload opens from the device =====
  await check("a reload opens from the copy: no state in the page, the list there the moment the app starts", (async () => {
    await A.goto(`${BASE}/chats`);
    // goto waits for the app to start (e2e/wait-for-hydration.mjs); the list must already be drawn then.
    const drawn = await row(A, BEN.name).isVisible();
    const shell = await A.evaluate(() => !!document.getElementById("parley-shell"));
    const nav = await A.evaluate(() => performance.getEntriesByType("navigation")[0]?.transferSize ?? -1);
    if (!drawn) throw new Error("the chat list wasn't drawn when the app started");
    if (!shell) throw new Error("the page was drawn with the state, not from the device");
    if (nav > 0) throw new Error(`the page came over the network (${nav} bytes)`);
    await row(A, BEN.name).getByText(W.reply).waitFor({ timeout: 2000 });
  })());

  // ===== Offline =====
  await ctxA.setOffline(true);
  await check("offline, Parley opens: the chat list and Waiting for network", (async () => {
    await A.goto(`${BASE}/chats`);
    await row(A, BEN.name).waitFor({ timeout: T });
    await A.locator("[data-connection='offline']").getByText("Waiting for network").waitFor({ timeout: T });
    await shot(A, "offline-list-desktop");
  })());
  await check("offline, a chat opens with its history", (async () => {
    await row(A, BEN.name).click();
    await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
    await thread(A).getByText(W.hello).first().waitFor({ timeout: T });
    await thread(A).getByText(W.reply).first().waitFor({ timeout: T });
  })());
  await check("offline, a text waits with its clock", (async () => {
    await send(A, W.offline);
    await A.waitForTimeout(800);
    const tick = await tickOf(A, W.offline);
    if (tick !== "Sending") throw new Error(`tick ${tick}`);
    await shot(A, "offline-sending-desktop");
  })());
  await check("offline, a reload keeps the waiting text", (async () => {
    await A.reload();
    await thread(A).getByText(W.offline).first().waitFor({ timeout: T });
  })());
  // Ben writes while Ann is away.
  await send(B, W.away);

  // ===== Back online =====
  await ctxA.setOffline(false);
  await check("back online, the waiting text goes: Ben gets it and its tick moves on", (async () => {
    await thread(B).getByText(W.offline).first().waitFor({ timeout: T });
    for (let i = 0; i < 60; i++) {
      const tick = await tickOf(A, W.offline);
      if (tick && tick !== "Sending") return;
      await A.waitForTimeout(500);
    }
    throw new Error(`tick still ${await tickOf(A, W.offline)}`);
  })());
  await check("back online, what Ben wrote meanwhile arrives", thread(A).getByText(W.away).first().waitFor({ timeout: T }));
  await check("the text sent offline is in the chat once", (async () => {
    const n = await thread(A).getByText(W.offline).count();
    if (n !== 1) throw new Error(`${n} copies`);
  })());

  // ===== What a reopen costs =====
  await send(B, W.later);
  await thread(A).getByText(W.later).first().waitFor({ timeout: T });
  await A.waitForTimeout(1500);
  await A.close();
  A = await ctxA.newPage();
  watch(A, "A2");
  let reopen = null;
  await check(`a reopen carries at most ${REOPEN_BUDGET_KB} KB over the network`, (async () => {
    reopen = await countBytes(ctxA, A, async () => {
      await A.goto(`${BASE}/chats`);
      await row(A, BEN.name).waitFor({ timeout: T });
      await A.waitForResponse((r) => r.url().endsWith("/api/sync"), { timeout: T }).catch(() => null);
      await A.waitForTimeout(3000);
    });
    const top = reopen.list
      .sort((a, b) => b.bytes - a.bytes)
      .slice(0, 6)
      .map((r) => `${new URL(r.url).pathname} ${r.bytes}`)
      .join(", ");
    console.log(`  reopen: ${(reopen.received / 1024).toFixed(1)} KB received, ~${(reopen.sent / 1024).toFixed(1)} KB sent, ${reopen.list.length} requests (${top})`);
    if (reopen.received / 1024 > REOPEN_BUDGET_KB) throw new Error(`${(reopen.received / 1024).toFixed(1)} KB`);
  })());

  // ===== App lock, offline =====
  await check("offline, the app lock asks for the PIN before anything of the chats shows", (async () => {
    await A.goto(`${BASE}/settings/privacy`);
    await A.getByRole("switch", { name: "App lock", exact: true }).click();
    // Where a camera can be had, the lock offers the face first; the PIN is one tap away.
    const pinInstead = A.getByRole("button", { name: "Use a PIN instead", exact: true });
    const sheet = A.getByRole("dialog", { name: "Turn on app lock", exact: true });
    await pinInstead.or(sheet).first().waitFor({ timeout: T });
    if (await pinInstead.isVisible().catch(() => false)) await pinInstead.click();
    await sheet.waitFor({ timeout: T });
    await sheet.getByLabel("New PIN", { exact: true }).fill("1234");
    await sheet.getByRole("button", { name: "Next", exact: true }).click();
    await sheet.getByLabel("Enter it again", { exact: true }).fill("1234");
    await sheet.getByRole("button", { name: "Turn on", exact: true }).click();
    await A.getByText("App lock is on", { exact: true }).waitFor({ timeout: T });
    await A.goto(`${BASE}/chats`);
    await A.getByRole("dialog", { name: "Parley is locked", exact: true }).waitFor({ timeout: T });
    await ctxA.setOffline(true);
    // A row that shows behind the lock, even for a frame, fails this: the first frame is caught by an observer set up before
    // the page's own scripts run.
    await A.addInitScript(() => {
      window.__seen = [];
      new MutationObserver(() => {
        const lock = !!document.querySelector("[role=dialog][aria-label='Parley is locked'], .fixed.inset-0.z-\\[400\\]");
        const rowShown = [...document.querySelectorAll("a[data-row]")].some((a) => a.offsetParent !== null);
        if (rowShown && !lock) window.__seen.push("row without lock");
      }).observe(document, { childList: true, subtree: true });
    });
    await A.goto(`${BASE}/chats`);
    const dialog = A.getByRole("dialog", { name: "Parley is locked", exact: true });
    await dialog.waitFor({ timeout: T });
    const seen = await A.evaluate(() => window.__seen);
    if (seen.length) throw new Error(seen[0]);
    await shot(A, "offline-locked-desktop");
    await dialog.getByLabel("Enter your PIN", { exact: true }).fill("1234");
    await dialog.getByRole("button", { name: "Unlock", exact: true }).click();
    await dialog.waitFor({ state: "detached", timeout: T });
    await row(A, BEN.name).waitFor({ timeout: T });
    await ctxA.setOffline(false);
    await A.goto(`${BASE}/settings/privacy`);
    // On a computer, a page opened again soon after Parley was unlocked here doesn't ask again (lib/app-lock.ts seenWithin).
    const unlock = A.getByRole("dialog", { name: "Parley is locked", exact: true });
    const lockSwitch = A.getByRole("switch", { name: "App lock", exact: true });
    await unlock.or(lockSwitch).first().waitFor({ timeout: T });
    if (await unlock.isVisible().catch(() => false)) {
      await unlock.getByLabel("Enter your PIN", { exact: true }).fill("1234");
      await unlock.getByRole("button", { name: "Unlock", exact: true }).click();
      await unlock.waitFor({ state: "detached", timeout: T });
    }
    await lockSwitch.click();
    const off = A.getByRole("dialog", { name: "Turn off app lock", exact: true });
    await off.getByLabel("Enter your PIN", { exact: true }).fill("1234");
    await off.getByRole("button", { name: "Turn off app lock", exact: true }).click();
    await A.getByText("App lock is off", { exact: true }).waitFor({ timeout: T });
  })());

  // ===== A new build takes over =====
  await check("a new build downloads beside the old one and takes over whole once Parley is out of sight", (async () => {
    await A.goto(`${BASE}/chats`);
    await row(A, BEN.name).waitFor({ timeout: T });
    const before = await A.evaluate(() => document.getElementById("parley-build")?.getAttribute("data-build"));
    // A page that has been used isn't restarted under the person's hands (lib/sw-client.ts updateCostsNothing).
    // After the page listens for it: on a slow machine a key pressed sooner isn't heard, and the page counts as just opened.
    await A.waitForTimeout(1500);
    await A.keyboard.press("Shift");
    await A.waitForTimeout(500);
    fs.writeFileSync(TAG_FILE, `t${R}`);
    await A.evaluate(() => navigator.serviceWorker.getRegistration().then((r) => r?.update()));
    await A.waitForTimeout(3000);
    // The old build still runs, and its chats still open.
    await row(A, BEN.name).click();
    await thread(A).getByText(W.later).first().waitFor({ timeout: T });
    log((await A.evaluate(() => document.getElementById("parley-build")?.getAttribute("data-build"))) === before, "while it is in use, the page stays on the build it opened with");
    // Parley takes the update by itself as it goes out of sight (shell.tsx, UpdateRunner): the page is sent to the background
    // until it has, once the new build is kept and ready.
    const build = () => A.evaluate(() => document.getElementById("parley-build")?.getAttribute("data-build")).catch(() => before);
    const hide = () =>
      A.evaluate(() => {
        Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
        document.dispatchEvent(new Event("visibilitychange"));
      }).catch(() => {});
    const until = Date.now() + 60_000;
    while ((await build()) === before && Date.now() < until) {
      await hide();
      await A.waitForTimeout(1500);
    }
    await A.waitForFunction((b) => document.getElementById("parley-build")?.getAttribute("data-build") !== b, before, { timeout: T });
    await A.waitForLoadState("load");
    const after = await A.evaluate(() => document.getElementById("parley-build")?.getAttribute("data-build"));
    if (!after?.endsWith(`-t${R}`)) throw new Error(`page build ${after}`);
    const worker = await A.evaluate(
      () =>
        new Promise((resolve) => {
          const ch = new MessageChannel();
          ch.port1.onmessage = (e) => resolve(e.data);
          navigator.serviceWorker.controller?.postMessage({ type: "version" }, [ch.port2]);
          setTimeout(() => resolve(null), 3000);
        }),
    );
    if (worker !== after) throw new Error(`worker ${worker}, page ${after}`);
    const k = await kept(A);
    if (!k.builds.some((b) => b.endsWith(`-t${R}`)) || !k.builds.includes(`parley-app-${before}`)) throw new Error(`caches ${k.builds.join(", ")}`);
    await thread(A).getByText(W.later).first().waitFor({ timeout: T });
    // Offline, the new build's screens open too.
    await ctxA.setOffline(true);
    await A.goto(`${BASE}/chats`);
    await row(A, BEN.name).waitFor({ timeout: T });
    await ctxA.setOffline(false);
  })());

  // ===== Sign-out wipes the copy =====
  await check("sign-out wipes the copy, the kept screens and the cookie", (async () => {
    await A.goto(`${BASE}/settings`);
    const words = [BEN.name, BEN.handle, ANN.handle, ...Object.values(W)];
    const before = await traces(A, words);
    // Without anything to find before, finding nothing after would prove nothing.
    if (!before.found.some((f) => f.endsWith(BEN.name)) || !before.found.some((f) => Object.values(W).some((w) => f.endsWith(w)))) throw new Error(`nothing kept to wipe: ${before.found.join(" | ")}`);
    await A.getByRole("button", { name: "Sign out", exact: true }).last().click();
    await A.getByRole("alertdialog").getByRole("button", { name: "Sign out", exact: true }).click();
    // The sign-out's server action already moves the page to /welcome; the wipe finishes before the full load that follows it.
    await A.waitForURL("**/welcome", { timeout: T });
    await A.waitForFunction(() => performance.getEntriesByType("navigation")[0]?.name.endsWith("/welcome"), null, { timeout: T }).catch(() => null);
    await A.waitForLoadState("load");
    const k = await kept(A);
    const after = await traces(A, words);
    console.log(`     before: ${before.records} records, ${before.found.length} traces; after: ${after.records} records, ${after.found.length} traces${after.stores.length ? ` (left: ${after.stores.join(", ")})` : ""}`);
    if (after.found.length) throw new Error(`still kept: ${after.found.slice(0, 6).join(" | ")}`);
    if (k.head || k.cookie || k.shells) throw new Error(JSON.stringify({ head: !!k.head, cookie: k.cookie, shells: k.shells }));
    await ctxA.setOffline(true);
    await A.goto(`${BASE}/chats`).catch(() => null);
    await A.waitForTimeout(1500);
    const leaked = await A.getByText(BEN.name).count();
    await ctxA.setOffline(false);
    if (leaked) throw new Error("Ben's chat showed after sign-out");
  })());

  log(errors.length === 0, "no page errors and no hydration errors", errors.slice(0, 3).join(" | ").slice(0, 400));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n").slice(0, 3).join(" | ").slice(0, 400));
  await shot(A, "fail-a");
  await shot(B, "fail-b");
} finally {
  fs.rmSync(TAG_FILE, { force: true });
  await browser.close();
}
console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
