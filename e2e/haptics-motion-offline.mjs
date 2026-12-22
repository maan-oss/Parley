// Haptics, motion photos and opening without a network (README "Haptics", "Photos, albums and video" → Motion photos,
// "Opening without a network"). Ann and Ben talk in a direct chat; Ann's navigator.vibrate is stubbed to record every call.
// - Haptics: a segmented control ticks (the selection pattern), Reduce motion leaves haptics on, Settings → Appearance →
//   Haptics off stops them everywhere and turning it on ticks at once, the choice survives a reload, Send is a light tap and
//   Delete for me is a warning.
// - Motion photos: the send preview shows the clip's frames under the photo; a drag along them shows each moment on the
//   photo and ticks frame by frame, and lifting picks it; Motion off sends the still only; with Motion on the clip and the
//   picked moment go, sealed (nothing of either in the server's copy), and Ben's viewer has the moment. Ben presses and holds
//   the photo and the clip plays until he lets go; Save → Save as video downloads the clip as an MP4.
// - Offline: with Ann's network off, a text and a photo both wait: the photo's file sealed and kept on her device (its parts
//   in the media cache, its key marked waiting, the message in the outbox store), the bar says "2 to send" and lists them,
//   search finds the waiting photo's caption and an old message, and a reload keeps the photo, drawn from the device. Back
//   online, both reach Ben and nothing is left waiting. With Ben's network off, the motion photo he has already seen opens,
//   clip and all, from his device.
//
// Needs PARLEY_URL and DATABASE_URL. OUT: where screenshots go.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

// Playwright then applies setOffline to the service worker's own requests too, so offline is offline for the whole app.
process.env.PW_EXPERIMENTAL_SERVICE_WORKER_NETWORK_EVENTS = "1";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "haptics-motion-offline");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Haptic", handle: `annhm${R}`, pw: "haptic-pass-1" };
const BEN = { name: "Ben Haptic", handle: `benhm${R}`, pw: "haptic-pass-2" };
const PHOTO = path.join(path.dirname(new URL(import.meta.url).pathname), "fixtures", "motion", "motion-photo.jpg");
const T = 30_000;
const W = {
  hello: `willow-hello-${R}`,
  doomed: `pebble-doomed-${R}`,
  queued: `harbour-queued-${R}`,
  caption: `lantern-caption-${R}`,
};
// lib/haptics.ts HAPTIC_PATTERNS, as a browser vibrates them.
const SELECTION = 7;
const LIGHT = 12;
const WARNING = "18,80,18";

let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0].slice(0, 300)));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) }).catch(() => {});

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
// Notifications are granted as in run.mjs: the desktop alerts line would otherwise cover the bottom right of the chat.
const desk = { viewport: { width: 1280, height: 820 }, acceptDownloads: true, permissions: ["notifications"] };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
// Every vibration Ann's pages ask for, in order, as the pattern it was ("7", "18,80,18").
await ctxA.addInitScript(() => {
  window.__buzzes = [];
  Object.defineProperty(Navigator.prototype, "vibrate", {
    configurable: true,
    value(pattern) {
      window.__buzzes.push(Array.isArray(pattern) ? pattern.join(",") : String(pattern));
      return true;
    },
  });
});
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
const watch = (page, who) => page.on("pageerror", (e) => errors.push(`${who}: ${e.message}`));
watch(A, "A");
watch(B, "B");

const buzzes = (page) => page.evaluate(() => [...window.__buzzes]);
// The vibrations asked for while `run` ran.
async function felt(page, run) {
  const before = (await buzzes(page)).length;
  await run();
  await page.waitForTimeout(250);
  return (await buzzes(page)).slice(before);
}

const composer = (page) => page.getByLabel("Message", { exact: true });
const thread = (page) => page.locator("section[aria-label^='Chat with']").first();
const bubble = (page, text) => page.locator("[data-bubble]").filter({ hasText: text }).last();

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByLabel("First name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// The server writes a device's keys when its browser starts the app; wait until the browser has saved its registration, so
// a message sealed next reaches it.
async function waitForDevice(page) {
  for (let i = 0; i < 150; i++) {
    const saved = await page
      .evaluate(
        () =>
          new Promise((resolve) => {
            const req = indexedDB.open("parley-e2e", 1);
            req.onerror = () => resolve(false);
            req.onsuccess = () => {
              const r = req.result.transaction("kv", "readonly").objectStore("kv").get("registered");
              r.onsuccess = () => resolve(!!r.result);
              r.onerror = () => resolve(false);
            };
          }),
      )
      .catch(() => false);
    if (saved) return;
    await page.waitForTimeout(200);
  }
  throw new Error("the browser did not save its registration");
}

async function send(page, text) {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await thread(page).getByText(text, { exact: false }).first().waitFor({ timeout: T });
}

// The tick on the newest bubble with these words: Sending (a clock), Sent, Delivered or Read.
async function tickOf(page, text) {
  return thread(page).locator("[data-message]", { hasText: text }).last().locator("svg[aria-label]").last().getAttribute("aria-label").catch(() => null);
}

// A plain grey photo, made in the page, written where the file input can take it.
async function greyPng(page, name) {
  const dataUrl = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 480;
    const x = c.getContext("2d");
    x.fillStyle = "#7d8a96";
    x.fillRect(0, 0, 640, 480);
    return c.toDataURL("image/png");
  });
  const file = path.join(OUT, name);
  fs.writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));
  return file;
}

// What Ann's device keeps for messages waiting to go: the outbox's list, the files' keys marked waiting, and their parts.
async function waitingOnDevice(page) {
  return page.evaluate(async () => {
    const db = await new Promise((resolve, reject) => {
      const req = indexedDB.open("parley-e2e", 1);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    const get = (store, key) =>
      new Promise((resolve) => {
        const r = db.transaction(store, "readonly").objectStore(store).get(key);
        r.onsuccess = () => resolve(r.result);
        r.onerror = () => resolve(undefined);
      });
    const uploads = (await get("kv", "pendingUploads")) ?? [];
    const files = uploads.flatMap((u) => u.files);
    const keys = await Promise.all(files.map((id) => get("media", id)));
    const cache = await caches.open("parley-media-v1");
    const parts = (await cache.keys()).map((r) => decodeURIComponent(new URL(r.url).pathname.split("/")[2] ?? ""));
    db.close();
    return {
      uploads: uploads.length,
      files,
      waiting: keys.filter((k) => k?.waiting === true).length,
      kept: files.filter((id) => parts.includes(id)).length,
      clear: uploads.some((u) => JSON.stringify(u.message.meta).includes("blob:")),
    };
  });
}

// The service worker keeps the app's screens and the build's code, so Parley opens with the network off.
async function appKept(page) {
  for (let i = 0; i < 240; i++) {
    const k = await page.evaluate(async () => {
      let shells = 0;
      for (const name of (await caches.keys()).filter((n) => n.startsWith("parley-app-"))) {
        for (const req of await (await caches.open(name)).keys()) if (new URL(req.url).pathname.startsWith("/__parley-shell/")) shells += 1;
      }
      return { shells, controlled: !!navigator.serviceWorker.controller };
    });
    if (k.shells >= 5 && k.controlled) return;
    await page.waitForTimeout(500);
  }
  throw new Error("the app's screens weren't kept");
}

try {
  await check("Ann signs up", signUp(A, ANN));
  await check("Ben signs up on another device", signUp(B, BEN));
  await check("both browsers register their keys", Promise.all([waitForDevice(A), waitForDevice(B)]));

  // ===== Haptics =====
  // Haptics is a phone's setting: a computer with only a mouse doesn't list it. Ann's browser plays a touch screen for this part.
  const touch = await ctxA.newCDPSession(A);
  await touch.send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  await A.goto(`${BASE}/settings/appearance`);
  // Message style: a choice like any other (radios), each picked with a tick.
  const theme = A.getByRole("radiogroup", { name: "Message style", exact: true });
  await check("a choice ticks with the selection pattern", (async () => {
    const got = await felt(A, () => theme.getByRole("radio", { name: "Plain", exact: true }).click());
    if (!got.includes(String(SELECTION))) throw new Error(`felt ${JSON.stringify(got)}`);
  })());
  await check("picking what is already picked doesn't tick", (async () => {
    const got = await felt(A, () => theme.getByRole("radio", { name: "Plain", exact: true }).click());
    if (got.length) throw new Error(`felt ${JSON.stringify(got)}`);
  })());
  await check("Reduce motion leaves haptics on", (async () => {
    await A.getByRole("switch", { name: "Reduce motion", exact: true }).click();
    const got = await felt(A, () => theme.getByRole("radio", { name: "Bubbles", exact: true }).click());
    await A.getByRole("switch", { name: "Reduce motion", exact: true }).click();
    if (!got.includes(String(SELECTION))) throw new Error(`felt ${JSON.stringify(got)}`);
  })());
  const hapticsSwitch = A.getByRole("switch", { name: "Haptics", exact: true });
  await check("Haptics off: nothing is felt", (async () => {
    await hapticsSwitch.click();
    if ((await hapticsSwitch.getAttribute("aria-checked")) !== "false") throw new Error("the switch didn't turn off");
    const got = await felt(A, () => theme.getByRole("radio", { name: "Plain", exact: true }).click());
    await theme.getByRole("radio", { name: "Bubbles", exact: true }).click();
    if (got.length) throw new Error(`felt ${JSON.stringify(got)}`);
  })());
  await check("Haptics off is kept across a reload", (async () => {
    await A.waitForTimeout(800);
    await A.reload();
    await hapticsSwitch.waitFor({ timeout: T });
    if ((await hapticsSwitch.getAttribute("aria-checked")) !== "false") throw new Error("it came back on");
  })());
  await check("turned back on, Haptics ticks at once", (async () => {
    const got = await felt(A, () => hapticsSwitch.click());
    if (!got.includes(String(SELECTION))) throw new Error(`felt ${JSON.stringify(got)}`);
  })());
  await shot(A, "haptics-setting");
  await touch.send("Emulation.setTouchEmulationEnabled", { enabled: false });

  // ===== The chat =====
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatUrl = A.url();
  const chatId = chatUrl.split("/chats/")[1].split(/[/?#]/)[0];
  await composer(A).waitFor({ timeout: T });
  await check("Send is a light tap", (async () => {
    const got = await felt(A, () => send(A, W.hello));
    if (!got.includes(String(LIGHT))) throw new Error(`felt ${JSON.stringify(got)}`);
  })());
  await B.goto(chatUrl);
  await thread(B).getByText(W.hello).first().waitFor({ timeout: T });
  // Ann isn't one of Ben's contacts yet: her photos would wait for a tap (Settings → Storage and data), so Ben accepts.
  await B.locator("[data-request-panel]").getByRole("button", { name: "Accept", exact: true }).click();
  await B.locator("[data-request-panel]").waitFor({ state: "detached", timeout: T });
  await check("Delete for me is felt as a warning", (async () => {
    await send(A, W.doomed);
    await bubble(A, W.doomed).click({ button: "right" });
    await A.getByRole("menuitem", { name: "Delete", exact: true }).click();
    const got = await felt(A, () => A.getByRole("button", { name: "Delete for me", exact: true }).click());
    if (!got.includes(WARNING)) throw new Error(`felt ${JSON.stringify(got)}`);
  })());

  // ===== Motion photos =====
  const photoInput = A.locator('input[type=file][accept="image/*,video/*"]').first();
  const strip = A.getByRole("slider", { name: "Photo from the motion", exact: true });
  await check("the send preview shows the clip's frames under the photo, Motion on", (async () => {
    await photoInput.setInputFiles(PHOTO);
    await A.locator("[data-tray-id] button").first().click({ timeout: T });
    await A.locator("[data-motion-strip]").waitFor({ timeout: T });
    await A.waitForFunction(() => document.querySelectorAll("[data-motion-strip] img").length >= 9, null, { timeout: T });
    if ((await A.locator("[data-motion-toggle]").getAttribute("data-motion-toggle")) !== "on") throw new Error("Motion isn't on");
    await shot(A, "motion-strip");
  })());
  await check("Motion off sends the still only", (async () => {
    await A.getByRole("button", { name: "Send with motion", exact: true }).click();
    await A.locator("[data-motion-toggle=off]").waitFor({ timeout: T });
    const before = await B.locator("[data-photo]").count();
    await A.getByRole("button", { name: "Send photo", exact: true }).click();
    await B.waitForFunction((n) => document.querySelectorAll("[data-photo]").length > n, before, { timeout: T });
    await B.waitForTimeout(1000);
    if ((await B.locator("[data-motion-mark]").count()) !== 0) throw new Error("it went with its motion");
  })());
  let picked = null;
  await check("a drag along the frames shows each moment on the photo and ticks frame by frame; lifting picks it", (async () => {
    await photoInput.setInputFiles(PHOTO);
    await A.locator("[data-tray-id] button").first().click({ timeout: T });
    await A.waitForFunction(() => document.querySelectorAll("[data-motion-strip] img").length >= 9, null, { timeout: T });
    const box = await strip.boundingBox();
    const y = box.y + box.height / 2;
    const got = await felt(A, async () => {
      await A.mouse.move(box.x + 4, y);
      await A.mouse.down();
      for (let i = 1; i <= 12; i++) await A.mouse.move(box.x + 4 + (box.width * 0.7 * i) / 12, y);
      await A.locator("[data-motion-preview=scrub]").waitFor({ timeout: T });
      await A.mouse.up();
    });
    if (got.filter((p) => p === String(SELECTION)).length < 3) throw new Error(`felt ${JSON.stringify(got)}`);
    await A.waitForFunction(() => !document.querySelector("[data-motion-preview]"), null, { timeout: T });
    picked = Number(await strip.getAttribute("aria-valuenow"));
    if (!(picked > 0)) throw new Error(`picked ${picked}`);
    if ((await strip.getAttribute("aria-valuetext")) === "The photo the camera took") throw new Error("still the camera's photo");
  })());
  await check("with Motion on, the clip and the picked moment go, and Ben's photo has its motion", (async () => {
    await A.getByRole("button", { name: "Send photo", exact: true }).click();
    await B.locator("[data-motion-mark]").first().waitFor({ timeout: T });
  })());
  await check("the server's copy has neither the clip nor the moment in the clear", (async () => {
    const rows = await withDb((db) => db.all("SELECT json FROM messages WHERE chat_id = ?", chatId));
    const photos = rows.map((r) => JSON.parse(r.json)).filter((m) => m.kind === "image");
    if (photos.length < 2) throw new Error(`${photos.length} photos`);
    if (photos.some((m) => m.meta?.motionClip !== undefined || m.meta?.motionCover !== undefined)) throw new Error("in the clear");
  })());
  await check("Ben's viewer has the moment that was picked, sealed with the message", (async () => {
    await B.locator("[data-photo]").last().click();
    await B.locator("[data-motion-clip]").waitFor({ timeout: T });
    const cover = Number(await B.locator("[data-motion-clip]").getAttribute("data-cover"));
    if (!(Math.abs(cover - picked) < 0.2)) throw new Error(`cover ${cover}, picked ${picked}`);
    await B.locator("[data-motion-clip=done]").waitFor({ timeout: T });
  })());
  await check("press and hold plays the clip again, until the finger lifts", (async () => {
    const img = await B.locator("[role=dialog] img").first().boundingBox();
    await B.mouse.move(img.x + img.width / 2, img.y + img.height / 2);
    await B.mouse.down();
    await B.locator("[data-motion-clip][data-held]").waitFor({ timeout: T });
    await B.waitForFunction(() => {
      const v = document.querySelector("[data-motion-clip]");
      return !!v && !v.paused && v.currentTime < 1.5;
    }, null, { timeout: T, polling: 50 });
    await shot(B, "motion-held");
    await B.mouse.up();
    await B.locator("[data-motion-clip=done]:not([data-held])").waitFor({ timeout: T });
  })());
  await check("Save → Save as video downloads the clip as an MP4", (async () => {
    await B.getByRole("button", { name: "Save", exact: true }).click();
    const [download] = await Promise.all([B.waitForEvent("download", { timeout: T }), B.getByRole("menuitem", { name: "Save as video", exact: true }).click()]);
    if (!download.suggestedFilename().endsWith(".mp4")) throw new Error(download.suggestedFilename());
    const file = path.join(OUT, "motion.mp4");
    await download.saveAs(file);
    const head = fs.readFileSync(file).subarray(4, 8).toString("latin1");
    if (head !== "ftyp") {
      // What the page itself reads at the clip's address, to tell a download that missed the service worker from a bad clip.
      const seen = await B.evaluate(async () => {
        const src = document.querySelector("[data-motion-clip]")?.getAttribute("src") ?? "";
        const bytes = new Uint8Array(await (await fetch(src)).arrayBuffer());
        return `${src} ${String.fromCharCode(...bytes.subarray(4, 8))} ${bytes.length}`;
      }).catch((e) => String(e));
      throw new Error(`not an MP4 (${head}; the page reads ${seen}; saved ${fs.statSync(file).size})`);
    }
  })());
  await B.keyboard.press("Escape");

  // ===== Offline =====
  await check("Ann's device keeps the app", appKept(A));
  await ctxA.setOffline(true);
  await check("offline, the bar says Waiting for network", A.locator("[data-connection='offline']").getByText("Waiting for network").waitFor({ timeout: T }));
  await check("offline, a text waits with its clock", (async () => {
    await send(A, W.queued);
    await A.waitForTimeout(600);
    const tick = await tickOf(A, W.queued);
    if (tick !== "Sending") throw new Error(`tick ${tick}`);
  })());
  await check("offline, a photo waits too: sealed and kept on the device, with its clock", (async () => {
    await photoInput.setInputFiles(await greyPng(A, "grey.png"));
    await A.getByPlaceholder("Add a caption").fill(W.caption);
    await A.getByRole("button", { name: "Send", exact: true }).click();
    await A.locator("[data-upload-veil=waiting]").waitFor({ timeout: T });
    for (let i = 0; i < 40; i++) {
      const w = await waitingOnDevice(A);
      if (w.uploads === 1 && w.files.length >= 1 && w.waiting === w.files.length && w.kept === w.files.length) {
        if (w.clear) throw new Error("the kept message points at this page's previews");
        return;
      }
      await A.waitForTimeout(250);
    }
    throw new Error(JSON.stringify(await waitingOnDevice(A)));
  })());
  await shot(A, "offline-waiting");
  await check("the bar says 2 to send, and a tap lists them", (async () => {
    await A.locator("[data-waiting-count='2']").getByText("2 to send").waitFor({ timeout: T });
    await A.locator("[data-waiting-count]").click();
    await A.locator("[data-waiting-list]").waitFor({ timeout: T });
    const rows = await A.locator("[data-waiting-row]").count();
    if (rows !== 2) throw new Error(`${rows} rows`);
    await A.locator("[data-waiting-list]").getByText(W.queued).waitFor({ timeout: T });
    await shot(A, "offline-waiting-list");
    await A.keyboard.press("Escape");
  })());
  await check("offline, search finds the waiting photo by its caption, and an old message", (async () => {
    const search = A.getByLabel("Search chats", { exact: true });
    await search.fill(W.caption);
    await A.locator("a[data-row]", { hasText: W.caption }).first().waitFor({ timeout: T });
    await search.fill(W.hello);
    await A.locator("a[data-row]", { hasText: W.hello }).first().waitFor({ timeout: T });
    await search.fill("");
  })());
  await check("offline, a reload keeps the waiting photo, drawn from the device", (async () => {
    await A.reload();
    await thread(A).getByText(W.queued).first().waitFor({ timeout: T });
    await A.locator("[data-upload-veil=waiting]").waitFor({ timeout: T });
    await A.waitForFunction(
      () => {
        const veil = document.querySelector("[data-upload-veil=waiting]");
        const img = veil?.parentElement?.querySelector("img");
        return !!img && img.complete && img.naturalWidth > 0;
      },
      null,
      { timeout: T },
    );
  })());
  await ctxA.setOffline(false);
  await check("back online, the text and the photo both reach Ben, and nothing is left waiting", (async () => {
    await thread(B).getByText(W.queued).first().waitFor({ timeout: T });
    await thread(B).getByText(W.caption).first().waitFor({ timeout: T });
    await A.locator("[data-upload-veil=waiting]").waitFor({ state: "detached", timeout: T });
    await A.locator("[data-connection]").waitFor({ state: "detached", timeout: T });
    for (let i = 0; i < 40; i++) {
      const w = await waitingOnDevice(A);
      if (w.uploads === 0) return;
      await A.waitForTimeout(250);
    }
    throw new Error(JSON.stringify(await waitingOnDevice(A)));
  })());
  await check("Ben's copy of the photo opens: its file reached the server", (async () => {
    const photo = thread(B).locator("[data-message]", { hasText: W.caption }).last().locator("img").first();
    // Photos load lazily, once on screen: Ben scrolls to it, as he would to see it.
    await photo.scrollIntoViewIfNeeded();
    await B.waitForFunction((el) => el.complete && el.naturalWidth > 0, await photo.elementHandle(), { timeout: T });
  })());

  // ===== Media on the device opens without a network =====
  await ctxB.setOffline(true);
  await check("offline, the motion photo Ben has seen opens from his device, clip and all", (async () => {
    const motionPhoto = B.locator("[data-message]").filter({ has: B.locator("[data-motion-mark]") }).last().locator("[data-photo]");
    await motionPhoto.click();
    await B.waitForFunction(
      () => {
        const img = document.querySelector("[role=dialog] img");
        return !!img && img.complete && img.naturalWidth > 0;
      },
      null,
      { timeout: T },
    );
    await B.waitForFunction(() => {
      const v = document.querySelector("[data-motion-clip]");
      return !!v && v.readyState >= 2;
    }, null, { timeout: T });
    await B.keyboard.press("Escape");
  })());
  await ctxB.setOffline(false);

  log(errors.length === 0, "no uncaught errors on either page", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
  console.log(failed === 0 ? "HAPTICS MOTION OFFLINE PASS" : `HAPTICS MOTION OFFLINE ${failed} FAILED`);
  process.exitCode = failed ? 1 : 0;
}
