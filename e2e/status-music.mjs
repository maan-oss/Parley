// Music on a status update: Ada adds a song from her files to a text update, moves the part that plays and listens to it, and
// shares it (the 15 seconds are cut in the browser and go up sealed). Ben opens the update: the song's name shows, its music
// plays, and the update lasts as long as the music rather than the usual five seconds.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "status-music");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
// Letters only, so the tag can sit inside the option texts without changing their last word (the count) on screen.
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Music", handle: `adamu${R}`, pw: "music-pass-1" };
const BEN = { name: "Ben Music", handle: `benmu${R}`, pw: "music-pass-2" };
const SONG = path.join(path.dirname(new URL(import.meta.url).pathname), "fixtures", "music", "Harbour Lights.mp3");
const T = 20_000;

const TEXT = `Sunset swim ${TAG}`;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
const desk = { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

const composer = (page) => page.getByLabel("Message", { exact: true });
// A chat on a computer is ready to use once its desktop-only search button has rendered.


// Calls the app's commit server action directly with any op, the way a modified browser could.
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
// browser has saved its registration, so a poll sealed next reaches it.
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



const viewer = (page) => page.getByRole("dialog", { name: /’s update$/ });

try {
  await check("Ada signs up", signUp(A, ADA));
  await check("Ben signs up on another device", signUp(B, BEN));
  await check("Ada's browser registers its keys with the server", waitForDevice(ADA, A));
  await check("Ben's browser registers its keys with the server", waitForDevice(BEN, B));
  // A chat both have said yes to makes them each other's contacts, who see each other's updates.
  const adaBen = await openChatWith(A, BEN);
  for (const [page, url] of [[B, adaBen]]) {
    await page.goto(url);
    await page.getByRole("button", { name: "Accept", exact: true }).click();
    await page.getByRole("button", { name: "Accept", exact: true }).waitFor({ state: "detached", timeout: T });
  }
  await composer(A).fill("hi");
  await composer(A).press("Enter");

  await check("Ada adds a song to a text update, picks the part that plays and hears it", (async () => {
    await A.goto(`${BASE}/updates`);
    await A.getByRole("button", { name: "Add to my updates" }).click();
    await A.getByRole("textbox", { name: "Update text", exact: true }).fill(TEXT);
    // Music is in the Stickers tray, with the question, the poll and the voice note.
    const stickers = A.getByRole("button", { name: "Stickers", exact: true }).first();
    await stickers.click({ timeout: 4000 }).catch(() => stickers.dispatchEvent("click"));
    await A.locator('[data-sticker-tray] [data-tray="music"]').click();
    const sheet = A.getByRole("dialog", { name: "Music" });
    await sheet.locator("input[type=file]").setInputFiles(SONG);
    await sheet.locator("[data-music-title]").filter({ hasText: "Harbour Lights" }).waitFor({ timeout: T });
    const slider = sheet.getByRole("slider", { name: "The part of the song that plays" });
    const before = Number(await slider.getAttribute("aria-valuenow"));
    await slider.focus();
    for (let i = 0; i < 5; i++) await A.keyboard.press("ArrowRight");
    const after = Number(await slider.getAttribute("aria-valuenow"));
    if (after !== before + 5) throw new Error(`the part moved from ${before} to ${after}`);
    // A song starts playing as soon as it is chosen, so the part is heard as it is placed; Stop and Listen still work.
    await sheet.getByRole("button", { name: "Stop", exact: true }).waitFor({ timeout: T });
    await shot(A, "music-sheet.png");
    await sheet.getByRole("button", { name: "Stop", exact: true }).click();
    await sheet.getByRole("button", { name: "Listen", exact: true }).click();
    await sheet.getByRole("button", { name: "Stop", exact: true }).waitFor({ timeout: T });
    await sheet.getByRole("button", { name: "Stop", exact: true }).click();
    await sheet.getByRole("button", { name: "Add music", exact: true }).click();
    // On a text update the song sits on the card as its record (a chip below when it's set not to show).
    await A.locator("[data-music-record], [data-music-chip]").filter({ hasText: "Harbour Lights" }).first().waitFor({ timeout: T });
  })());
  await shot(A, "music-composer.png");
  await check("Ada shares it, and it goes up with its music", (async () => {
    await A.getByRole("button", { name: "Share update" }).click();
    await A.getByText("1 update ·", { exact: false }).waitFor({ timeout: 60_000 });
  })());
  await check("Ben opens it: the song's name shows and its music plays", (async () => {
    await B.goto(`${BASE}/updates`);
    await B.getByRole("button", { name: new RegExp(`^${ADA.name}: `) }).click();
    await viewer(B).getByText(TEXT, { exact: true }).waitFor({ timeout: T }).catch(async (e) => {
      await shot(B, "music-fail.png");
      throw e;
    });
    await viewer(B).locator("[data-status-music]").filter({ hasText: "Harbour Lights" }).waitFor({ timeout: T });
    await B.waitForFunction(() => {
      const a = document.querySelector("[data-status-music-audio]");
      return !!a && !a.paused && a.currentTime > 0.2;
    }, null, { timeout: T });
  })());
  await shot(B, "music-viewer.png");
  await check("the update runs as long as its music, not the usual five seconds", (async () => {
    await B.waitForTimeout(6500);
    await viewer(B).getByText(TEXT, { exact: true }).waitFor({ timeout: 1000 });
  })());
  log(errors.length === 0, "no uncaught errors on either page", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
  console.log(failures === 0 ? "MUSIC PASS" : `MUSIC ${failures} FAILED`);
  process.exitCode = failures ? 1 : 0;
}
