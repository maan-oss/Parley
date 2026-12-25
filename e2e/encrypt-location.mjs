// Live location, end to end. Ada starts a live share and then sends two new positions. Ben's screen follows each one, live and
// after a reload, and Ada's own screen shows the latest. The server's storage (every table: the messages and the docs included)
// holds none of the three positions in decimal form, while the sealed position is there. Stopping the share still ends it on
// Ben's side. Needs PARLEY_URL and DATABASE_URL, the same as encrypt.mjs.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";
import { storedFinds } from "./support/stored.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "encrypt-location");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Loc", handle: `adal${R}`, pw: "loc-Pass-1" };
const BEN = { name: "Ben Loc", handle: `benl${R}`, pw: "loc-Pass-2" };
const T = 30_000;
const LONG = 60_000;

// Three positions, four decimals each. Their decimal forms are what the database must not hold.
const START = { latitude: -41.2865, longitude: 174.7762 };
const NEXT = { latitude: -41.2901, longitude: 174.7803 };
const LAST = { latitude: -41.2938, longitude: 174.7849 };
const SHOWN = (p) => `${p.latitude.toFixed(4)},${p.longitude.toFixed(4)}`;
const DECIMALS = [START, NEXT, LAST].flatMap((p) => [String(p.latitude), String(p.longitude)]);

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext({ ...desk, permissions: ["geolocation"], geolocation: START });
const ctxB = await browser.newContext(desk);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

const composer = (page) => page.getByLabel("Message", { exact: true });
// A chat on a computer is ready to use once its desktop-only search button has rendered.
const ready = (page) => page.locator("[data-chat-header]").waitFor({ timeout: T });

// Opens the attach menu and picks one of its items (the menu can take a moment to open, so it is opened again if needed).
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
  return page.url();
}

// The server writes a device's keys when its browser starts the app. Wait until the database lists the device, and until the
// browser has saved its registration, so a position sealed next reaches it.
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

// Waits until the live location bubble on this page shows the position p (the point the bubble carries is decrypted in the browser).
async function showsPoint(page, p, ms) {
  const want = SHOWN(p);
  const until = Date.now() + ms;
  let got = null;
  while (Date.now() < until) {
    got = await page.locator("[data-live-location]").last().getAttribute("data-live-point");
    if (got === want) return;
    await page.waitForTimeout(500);
  }
  throw new Error(`the bubble shows ${got ?? "no point"}, expected ${want}`);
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

  // ===== Start the share =====
  await attach(A, "Location");
  const sheet = A.getByRole("dialog", { name: "Share location" });
  await sheet.waitFor({ timeout: T });
  // The place name comes from an outside lookup that this environment cannot reach, so wait for the sheet itself.
  await sheet.getByRole("radio", { name: "Live", exact: true }).waitFor({ timeout: T });
  // The length choices only appear once the Live mode is picked, so switch mode first.
  await sheet.getByRole("radio", { name: "Live", exact: true }).click();
  await sheet.getByRole("radio", { name: "15 minutes", exact: true }).click();
  await sheet.getByRole("button", { name: "Share live location", exact: true }).click();
  const liveB = B.locator("[data-live-location]").last();
  await check("Ben sees the live share with its end time", liveB.getByText(/^Live until /).waitFor({ timeout: T }));
  await check("Ben's screen shows the starting position", showsPoint(B, START, T));

  // ===== Two new positions =====
  await ctxA.setGeolocation(NEXT);
  await check("the first new position reaches Ben (within about 15 seconds)", showsPoint(B, NEXT, LONG));
  await ctxA.setGeolocation(LAST);
  await check("the second new position reaches Ben", showsPoint(B, LAST, LONG));
  await check("Ada's own screen shows the latest position", showsPoint(A, LAST, T));

  // ===== What the server stores =====
  const messageId = await liveB.getAttribute("data-live-location");
  await check("the messages hold the share's sealed position", (async () => {
    const rows = await withDb(async (db) => db.all("SELECT json FROM messages WHERE id = ?", messageId));
    if (rows.length === 0) throw new Error("no copy of the message in the messages table");
    if (!rows.some((r) => r.json.includes('"liveCipher"'))) throw new Error("no copy holds a sealed position");
  })());
  await check("no decimal coordinate of any of the three positions is stored, in any table", (async () => {
    const found = [...(await storedFinds(DECIMALS))];
    if (found.length) throw new Error(`found ${found.join(", ")}`);
  })());

  // ===== After a reload =====
  await B.reload();
  await B.locator("[data-live-location]").last().waitFor({ timeout: T });
  await check("after a reload Ben's screen still shows the latest position", showsPoint(B, LAST, T));

  // ===== Stopping still ends the share =====
  await A.getByRole("button", { name: "Stop sharing", exact: true }).click();
  await check("Stop sharing ends it on Ben's side", B.locator("[data-live-location]").last().getByText("Live location ended", { exact: true }).waitFor({ timeout: T }));
  await shot(B, "encrypt-location-b.png");
} catch (err) {
  log(false, "stopped", String(err?.message ?? err).split("\n")[0]);
  await shot(A, "fail-a.png");
  await shot(B, "fail-b.png");
} finally {
  log(errors.length === 0, "no uncaught errors on either page", errors.slice(0, 3).join(" | "));
  await browser.close();
  console.log(failures === 0 ? "LOCATION PASS" : `LOCATION ${failures} FAILED`);
  process.exitCode = failures ? 1 : 0;
}
