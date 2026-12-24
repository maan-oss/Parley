// Live location ahead of WhatsApp's: "Until I arrive" and Live now. Ada (a computer) shares her live location with Ben (a
// phone, 390 × 844, touch) until she arrives in Indiranagar, found through the place lookup. Playwright's geolocation moves
// her from Koramangala towards it:
//
//  1. The sheet: Live → Until I arrive, a search for the place, how far it is, and Share until I arrive.
//  2. Ben's card shows where she's going and the straight-line distance left, which shrinks as she moves.
//  3. Live now: the band under each side's header, the sheet with one map of everyone sharing (a tap on Ada's row centres
//     the map on her, Show everyone frames them all again), and the row in chat info.
//  4. Within 150 m of the place the share stops by itself: both sides get "Arrived at Indiranagar", the card says Arrived,
//     and the band goes. After a reload it still does.
//  5. What the server stores: the destination and the arrival note only sealed, and no decimal of the destination or of
//     any position in any table.
//
// The place lookup is stood in by e2e/mock-services.mjs: run it and point the server's PARLEY_GEOCODER_URL at it (no Maps
// key, so the drawn map and Parley's own lookup are used). Needs PARLEY_URL and DATABASE_URL, the same as encrypt-location.mjs.
// Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";
import { storedFinds } from "./support/stored.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "live-location-ahead");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Trip", handle: `adat${R}`, pw: "trip-pass-1" };
const BEN = { name: "Ben Wait", handle: `benw${R}`, pw: "trip-pass-2" };
const T = 30_000;
const LONG = 60_000;

// Koramangala, half way, and about 95 m short of Indiranagar (the stand-in lookup's point for it, 12.9719, 77.6412).
const START = { latitude: 12.9352, longitude: 77.6245 };
const MID = { latitude: 12.9536, longitude: 77.6329 };
const NEAR = { latitude: 12.9713, longitude: 77.6406 };
const DEST = { latitude: 12.9719, longitude: 77.6412 };
const DECIMALS = [START, MID, NEAR, DEST].flatMap((p) => [String(p.latitude), String(p.longitude)]);

// The straight-line distance in metres, the way the app works it out (haversine).
function meters(a, b) {
  const rad = Math.PI / 180;
  const dLat = (b.latitude - a.latitude) * rad;
  const dLng = (b.longitude - a.longitude) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.latitude * rad) * Math.cos(b.latitude * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6_371_008.8 * Math.asin(Math.min(1, Math.sqrt(h)));
}

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 }, permissions: ["geolocation"], geolocation: START });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

const composer = (page) => page.getByLabel("Message", { exact: true });
// A chat on a computer is ready to use once its desktop-only search button has rendered.
const ready = (page) => page.locator("[data-chat-header]").waitFor({ timeout: T });

async function attach(page, label) {
  const item = page.getByRole("button", { name: label, exact: true });
  for (let i = 0; i < 6; i++) {
    await page.getByRole("button", { name: "Attach", exact: true }).click();
    // The less used ones are behind More.
    if (!(await item.waitFor({ timeout: 700 }).then(() => true, () => false))) await page.locator("[data-attach=more]").click({ timeout: 800 }).catch(() => {});
    if (await item.waitFor({ timeout: 1500 }).then(() => true, () => false)) break;
  }
  await item.click();
}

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

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(page).waitFor({ timeout: T });
  return page.url().split("?")[0];
}

// The server writes a device's keys when its browser starts the app. Wait until the database lists the device, and until the
// browser has saved its registration, so the share sealed next reaches it.
async function waitForDevice(who, page) {
  for (let i = 0; i < 150; i++) {
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", who.handle)).n);
    if (n >= 1) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  for (let i = 0; i < 150; i++) {
    const saved = await page.evaluate(() => new Promise((resolve) => {
      const req = indexedDB.open("parley-e2e", 1);
      req.onerror = () => resolve(false);
      req.onsuccess = () => {
        const r = req.result.transaction("kv", "readonly").objectStore("kv").get("registered");
        r.onsuccess = () => resolve(!!r.result);
        r.onerror = () => resolve(false);
      };
    })).catch(() => false);
    if (saved) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`${who.name}'s browser did not save its registration`);
}

// Waits until the share's card on this page says it has `want` metres or so left (within `slack`).
async function leftAbout(page, want, slack, ms) {
  const until = Date.now() + ms;
  let got = null;
  while (Date.now() < until) {
    got = await page.locator("[data-live-location]").last().getAttribute("data-live-left");
    if (got !== null && Math.abs(Number(got) - want) <= slack) return Number(got);
    await page.waitForTimeout(500);
  }
  throw new Error(`the card says ${got ?? "nothing"} m left, expected about ${Math.round(want)} m`);
}

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await waitForDevice(ADA, A);
  await waitForDevice(BEN, B);
  const chatUrl = await openChatWith(A, BEN);
  await B.goto(chatUrl);
  await composer(B).waitFor({ timeout: T });
  await ready(A);

  // ===== 1. The sheet =====
  await attach(A, "Location");
  const sheet = A.getByRole("dialog", { name: "Share location" });
  await sheet.waitFor({ timeout: T });
  await sheet.getByText(/Koramangala/).first().waitFor({ timeout: T });
  await sheet.getByRole("radio", { name: "Live", exact: true }).click();
  await sheet.getByRole("radio", { name: "Until I arrive", exact: true }).click();
  const shareButton = sheet.getByRole("button", { name: "Share until I arrive", exact: true });
  await check("Share until I arrive waits for a destination", (async () => {
    await shareButton.waitFor({ timeout: T });
    if (await shareButton.isEnabled()) throw new Error("it can be tapped with nowhere picked");
  })());
  await sheet.getByLabel("Where are you going?", { exact: true }).fill("Indiranagar");
  const option = sheet.locator("[data-dest-option]", { hasText: "Indiranagar" }).first();
  await check("a search finds the place through the place lookup", option.waitFor({ timeout: T }));
  await option.click();
  const chosen = sheet.locator("[data-live-dest-chosen]");
  await check("the sheet shows the destination and how far it is", (async () => {
    await chosen.getByText("Indiranagar", { exact: true }).waitFor({ timeout: T });
    await chosen.getByText(/km from here$/).waitFor({ timeout: T });
  })());
  await shot(A, "sheet-until-arrive.png");
  await shareButton.click();
  await sheet.waitFor({ state: "hidden", timeout: T });

  // ===== 2. Where she's going, and how far is left =====
  const cardB = B.locator("[data-live-location]").last();
  await check("Ben's card is a share with a destination", (async () => {
    await cardB.waitFor({ timeout: T });
    for (let i = 0; i < 60 && (await cardB.getAttribute("data-live-dest")) !== "true"; i++) await B.waitForTimeout(500);
    if ((await cardB.getAttribute("data-live-dest")) !== "true") throw new Error("no destination on the card");
  })());
  await check("Ben's card says how far she has to go to Indiranagar", cardB.getByText(/km to Indiranagar$/).waitFor({ timeout: T }));
  await check("the distance left is the straight line from her start", leftAbout(B, meters(START, DEST), 60, T).then(() => undefined));
  await shot(B, "card-on-the-way.png");

  // ===== 3. Live now =====
  const bandB = B.locator("[data-live-now-band]");
  await check("Ben's chat has the Live now band", B.getByRole("button", { name: `${ADA.name} is sharing live location`, exact: true }).waitFor({ timeout: T }));
  await check("Ada's own chat says she is sharing", A.getByRole("button", { name: "You’re sharing live location", exact: true }).waitFor({ timeout: T }));
  await B.getByRole("button", { name: `${ADA.name} is sharing live location`, exact: true }).click();
  const liveNow = B.getByRole("dialog", { name: "Live now" });
  await check("the band opens Live now", liveNow.waitFor({ timeout: T }));
  const row = liveNow.locator("[data-live-now-row]").first();
  await check("Live now lists Ada with when she last updated", (async () => {
    await row.getByText(ADA.name, { exact: true }).waitFor({ timeout: T });
    await row.getByText(/^Updated /).waitFor({ timeout: T });
    await row.getByText(/km to Indiranagar$/).waitFor({ timeout: T });
  })());
  await check("Ada's pin is on the map", liveNow.locator("[data-live-pin]").first().waitFor({ state: "attached", timeout: T }));
  await shot(B, "live-now.png");
  await row.click();
  await check("a tap on her row centres the map on her", (async () => {
    // A pin's wrapper has no size of its own (the picture inside is placed around its point), so it is looked for as attached.
    await liveNow.locator('[data-live-pin][data-live-focus="true"]').waitFor({ state: "attached", timeout: T });
    if ((await row.getAttribute("aria-pressed")) !== "true") throw new Error("the row isn't marked as the one shown");
  })());
  await liveNow.getByRole("button", { name: "Show everyone", exact: true }).click();
  await check("Show everyone frames them all again", liveNow.locator('[data-live-pin][data-live-focus="true"]').waitFor({ state: "detached", timeout: T }));
  await B.keyboard.press("Escape");
  await liveNow.waitFor({ state: "hidden", timeout: T });

  await B.goto(`${chatUrl}/info`);
  await check("chat info has the Live now row, which opens the same sheet", (async () => {
    await B.getByRole("button", { name: /^Live now/ }).click({ timeout: T });
    await B.getByRole("dialog", { name: "Live now" }).locator("[data-live-now-row]").first().waitFor({ timeout: T });
  })());
  await shot(B, "info-live-now.png");
  await B.goto(chatUrl);
  await composer(B).waitFor({ timeout: T });

  // ===== Moving closer =====
  await ctxA.setGeolocation(MID);
  await check("half way there, the distance left shrinks on Ben's card (within about 15 seconds)", leftAbout(B, meters(MID, DEST), 60, LONG).then(() => undefined));

  // ===== 4. Arriving =====
  await ctxA.setGeolocation(NEAR);
  const arrivalB = B.locator("[data-live-arrival]").last();
  await check("within 150 m, Ben gets the Arrived note", arrivalB.getByText("Arrived at Indiranagar", { exact: true }).waitFor({ timeout: LONG }));
  await check("the note says how long it took and when", arrivalB.getByText(/^Took .+ · .+/).waitFor({ timeout: T }));
  await check("Ada's chat has the Arrived note too", A.locator("[data-live-arrival]").last().getByText("Arrived at Indiranagar", { exact: true }).waitFor({ timeout: T }));
  await check("the share stopped by itself, and its card says Arrived", (async () => {
    for (let i = 0; i < 60 && (await cardB.getAttribute("data-live-state")) !== "ended"; i++) await B.waitForTimeout(500);
    if ((await cardB.getAttribute("data-live-state")) !== "ended") throw new Error("the share is still live");
    if ((await cardB.getAttribute("data-live-arrived")) !== "true") throw new Error("the card says it ended, not that she arrived");
    await cardB.getByText("Arrived at Indiranagar", { exact: true }).waitFor({ timeout: T });
  })());
  await check("Ada's own card stopped too, with no Stop sharing left", (async () => {
    const cardA = A.locator("[data-live-location]").last();
    for (let i = 0; i < 60 && (await cardA.getAttribute("data-live-state")) !== "ended"; i++) await A.waitForTimeout(500);
    if ((await cardA.getAttribute("data-live-state")) !== "ended") throw new Error("still live on Ada's side");
    if (await A.getByRole("button", { name: "Stop sharing", exact: true }).count()) throw new Error("Stop sharing is still offered");
  })());
  await check("the Live now band goes once nobody shares", bandB.waitFor({ state: "detached", timeout: LONG }));
  await check("only one arrival note was posted", (async () => {
    const n = await B.locator("[data-live-arrival]").count();
    if (n !== 1) throw new Error(`${n} notes`);
  })());
  await shot(B, "arrived.png");
  await shot(A, "arrived-ada.png");

  await B.reload();
  await check("after a reload the card still says Arrived and the note is there", (async () => {
    await B.locator("[data-live-arrival]").last().getByText("Arrived at Indiranagar", { exact: true }).waitFor({ timeout: T });
    await B.locator('[data-live-location][data-live-arrived="true"]').last().waitFor({ timeout: T });
  })());

  // ===== 5. What the server stores =====
  const shareId = await B.locator("[data-live-location]").last().getAttribute("data-live-location");
  const noteId = await B.locator("[data-live-arrival]").last().getAttribute("data-arrival-note");
  await check("the share's stored copies hold its destination sealed only", (async () => {
    const rows = await withDb(async (db) => db.all("SELECT json FROM messages WHERE id = ?", shareId));
    if (rows.length === 0) throw new Error("no copy of the share in the messages table");
    if (rows.some((r) => r.json.includes('"dest"'))) throw new Error("a copy holds the destination in the clear");
    if (!rows.every((r) => r.json.includes('"cipher"'))) throw new Error("a copy isn't sealed");
  })());
  await check("no stored message holds an arrival note in the clear", (async () => {
    const rows = await withDb(async (db) => db.all("SELECT json FROM messages WHERE json LIKE ?", `%${shareId}%`));
    if (rows.some((r) => r.json.includes('"arrived"'))) throw new Error("an arrival note is stored in the clear");
    const notes = await withDb(async (db) => db.all("SELECT json FROM messages WHERE id = ?", noteId));
    if (notes.length === 0) throw new Error("no copy of the note in the messages table");
    if (!notes.every((r) => r.json.includes('"cipher"'))) throw new Error("the note isn't sealed");
  })());
  await check("no decimal of the destination or of any position is stored, in any table", (async () => {
    const found = [...(await storedFinds(DECIMALS))];
    if (found.length) throw new Error(`found ${found.join(", ")}`);
  })());
} catch (err) {
  log(false, "stopped", String(err?.message ?? err).split("\n")[0]);
  await shot(A, "fail-a.png");
  await shot(B, "fail-b.png");
} finally {
  log(errors.length === 0, "no uncaught errors on either page", errors.slice(0, 3).join(" | "));
  await browser.close();
  console.log(failures === 0 ? "LIVE LOCATION AHEAD PASS" : `LIVE LOCATION AHEAD ${failures} FAILED`);
  process.exitCode = failures ? 1 : 0;
}
