// Drafts across two browsers of one person. Ben types a draft on his desktop; his phone-sized browser, signed in to the same
// account, shows it after a reload, and the database holds no trace of the words. The desktop gets its own draft back after a
// reload. Sending clears the draft on both. A draft typed on the phone reaches the desktop. Needs PARLEY_URL, and
// DATABASE_URL to read the database.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "drafts");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const BEN = { name: "Ben Draft", handle: `bend${R}`, pw: "draft-Pass-1" };
const WORDS_DESKTOP = `draft-desktop-${R}-unsent words`;
const WORDS_PHONE = `draft-phone-${R}-more unsent words`;
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const errors = [];
const desk = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
const phone = await (await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
for (const p of [desk, phone]) p.on("pageerror", (e) => errors.push(e.message));

const composer = (page) => page.getByLabel("Message", { exact: true });
const thread = (page) => page.locator("section[aria-label^='Chat with']").first();

// The desktop and the phone each save their device registration, so a draft sealed next reaches both.
async function waitRegistered(page) {
  for (let i = 0; i < 150; i++) {
    const saved = await page
      .evaluate(() => new Promise(async (resolve) => {
        const known = indexedDB.databases ? await indexedDB.databases() : [];
        if (!known.some((d) => d.name === "parley-e2e")) return resolve(false);
        const req = indexedDB.open("parley-e2e");
        req.onerror = () => resolve(false);
        req.onsuccess = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("kv")) return (db.close(), resolve(false));
          const r = db.transaction("kv", "readonly").objectStore("kv").get("registered");
          r.onsuccess = () => (db.close(), resolve(!!r.result));
          r.onerror = () => (db.close(), resolve(false));
        };
      }))
      .catch(() => false);
    if (saved) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("device registration not saved");
}

// Waits until the composer holds `text` (or is empty, for "").
async function composerShows(page, text) {
  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    if ((await composer(page).inputValue()) === text) return true;
    await new Promise((r) => setTimeout(r, 300));
  }
  return false;
}

// True when the database holds the text anywhere: in a text or bytea column of any table in the public schema (the live
// rows, not the table storage that the SQLite file used to be).
async function databaseHolds(text) {
  return withDb(async (db) => {
    const columns = await db.all(
      "SELECT table_name, column_name, data_type FROM information_schema.columns WHERE table_schema = 'public' AND data_type IN ('text', 'character varying', 'bytea')",
    );
    for (const c of columns) {
      const table = `"${c.table_name.replaceAll('"', '""')}"`;
      const column = `"${c.column_name.replaceAll('"', '""')}"`;
      const match = c.data_type === "bytea" ? `position(convert_to(?, 'UTF8') in ${column}) > 0` : `strpos(${column}, ?) > 0`;
      if (await db.one(`SELECT 1 AS hit FROM ${table} WHERE ${match} LIMIT 1`, text)) return true;
    }
    return false;
  });
}

try {
  await desk.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await desk.goto(`${BASE}/welcome`);
  await desk.getByRole("button", { name: "Create account", exact: true }).click();
  await desk.locator("#auth-birthDate").fill("2000-01-01");
  await desk.locator("form button[type=submit]").click();
  await desk.getByLabel("First name", { exact: true }).fill(BEN.name);
  await desk.locator("form button[type=submit]").click();
  await desk.getByLabel("Username", { exact: true }).fill(BEN.handle);
  await desk.locator("form button[type=submit]").click();
  await desk.getByLabel("Password", { exact: true }).fill(BEN.pw);
  await desk.locator("form button[type=submit]").click();
  await desk.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await desk.waitForURL("**/setup", { timeout: T });
  await desk.getByRole("button", { name: "Skip setup", exact: true }).click();
  await desk.waitForURL("**/chats", { timeout: T });

  await desk.goto(`${BASE}/new/chat`);
  await desk.getByText("Notes and reminders for yourself", { exact: true }).click();
  await desk.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatUrl = desk.url();
  await composer(desk).waitFor({ timeout: T });
  await waitRegistered(desk);

  // The phone signs in to the same account. The desktop may be asked to share earlier messages; there are none.
  await phone.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await phone.goto(`${BASE}/welcome`);
  await phone.getByLabel("Username", { exact: true }).fill(BEN.handle);
  await phone.getByLabel("Password", { exact: true }).fill(BEN.pw);
  await phone.locator("form button[type=submit]").click();
  await phone.waitForURL("**/chats", { timeout: T });
  await waitRegistered(phone);
  const notNow = desk.getByRole("button", { name: "Not now", exact: true });
  if (await notNow.waitFor({ timeout: 5000 }).then(() => true, () => false)) await notNow.click();

  // A draft typed on the desktop reaches the phone once it opens the chat.
  await desk.waitForTimeout(300);
  await composer(desk).fill(WORDS_DESKTOP);
  await desk.waitForTimeout(1500);
  await phone.goto(chatUrl);
  await composer(phone).waitFor({ timeout: T });
  log(await composerShows(phone, WORDS_DESKTOP), "a draft from the desktop shows on the phone");
  log(!(await databaseHolds(WORDS_DESKTOP)), "the database holds no trace of the draft words");

  // The desktop still has its own draft after a reload, from what it kept.
  await desk.reload();
  await composer(desk).waitFor({ timeout: T });
  log(await composerShows(desk, WORDS_DESKTOP), "the desktop keeps its own draft across a reload");

  // Sending the draft clears it on the desktop and on the phone.
  await desk.getByRole("button", { name: "Send", exact: true }).click();
  await thread(desk).getByText(WORDS_DESKTOP, { exact: false }).first().waitFor({ timeout: T });
  log(await composerShows(desk, ""), "sending clears the draft on the desktop");
  await phone.reload();
  await composer(phone).waitFor({ timeout: T });
  log(await composerShows(phone, ""), "the cleared draft is gone on the phone too");

  // A draft typed on the phone reaches the desktop.
  await composer(phone).fill(WORDS_PHONE);
  await phone.waitForTimeout(1500);
  await desk.reload();
  await composer(desk).waitFor({ timeout: T });
  log(await composerShows(desk, WORDS_PHONE), "a draft typed on the phone reaches the desktop");
  log(!(await databaseHolds(WORDS_PHONE)), "the phone's draft leaves no trace in the database either");

  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n")[0].slice(0, 300));
  await phone.screenshot({ path: path.join(OUT, "fail-phone.png") }).catch(() => {});
} finally {
  await browser.close();
}
console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
