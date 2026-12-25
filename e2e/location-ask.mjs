// Asking where someone is, and Check in: Ada asks Ben where he is from the attach menu; the card offers him one tap to answer,
// which opens his location sheet; he shares until he arrives with Check in on, and the server holds the sealed Check in
// message (it can't read it); Ada's card then says he has answered.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";
import { storedFinds } from "./support/stored.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = path.join(os.tmpdir(), "parley-e2e", "ask");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Trip", handle: `adat${R}`, pw: "trip-Pass-1" };
const BEN = { name: "Ben Wait", handle: `benw${R}`, pw: "trip-Pass-2" };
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
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, permissions: ["geolocation"], geolocation: START });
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

  // ===== Ask where they are =====
  await attach(A, "Ask where they are");
  const askA = A.locator("[data-location-ask]").last();
  await check("Ada's ask shows as a card in her chat", askA.waitFor({ timeout: T }));
  const askB = B.locator("[data-location-ask]").last();
  await check("Ben gets the card with a way to answer", B.locator("[data-location-answer]").last().waitFor({ timeout: T }));
  await B.waitForTimeout(800);
  await shot(A, "a-asked.png");
  await shot(B, "b-asked.png");
  await B.locator("[data-location-answer]").last().click();
  const sheet = B.getByRole("dialog", { name: "Share location" });
  await check("answering opens the location sheet", sheet.waitFor({ timeout: T }));
  await sheet.getByRole("radio", { name: "Live", exact: true }).click();
  await sheet.getByRole("radio", { name: "Until I arrive", exact: true }).click();
  await sheet.getByLabel("Where are you going?", { exact: true }).fill("Indiranagar");
  const option = sheet.locator("[data-dest-option]", { hasText: "Indiranagar" }).first();
  await option.waitFor({ timeout: T });
  await option.click();
  await check("Check in is offered for a share until arriving", sheet.locator("[data-check-in]").waitFor({ timeout: T }));
  await sheet.locator("[data-check-in]").getByRole("switch").click();
  await B.waitForTimeout(500);
  await sheet.locator("[data-check-in]").scrollIntoViewIfNeeded();
  await shot(B, "b-check-in.png");
  await sheet.getByRole("button", { name: "Share until I arrive", exact: true }).click();
  await check("Ada's card says Ben shared", askA.locator("[data-location-answered]").waitFor({ timeout: LONG }));
  await A.waitForTimeout(1500);
  await shot(A, "a-answered.png");
  await shot(B, "b-answered.png");
  const held = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM scheduled_messages s JOIN users u ON u.id = s.user_id WHERE u.handle = ?", BEN.handle)).n).catch((e) => String(e));
  log(Number(held) === 1, "the check in is held on the server", String(held));
} catch (e) {
  log(false, "the run", String(e?.message ?? e).split("\n")[0]);
}
await browser.close();
console.log(failures ? `ASK ${failures} FAILED` : "ASK PASS");
process.exit(failures ? 1 : 0);
