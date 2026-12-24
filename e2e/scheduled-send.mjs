// Scheduled messages across two browsers. Ada books three texts to Ben in a direct chat, all for the same minute:
// one she leaves to go then, one she cancels, and one she sends now from the bar. The booked text stays out of Ben's
// chat until its minute, then arrives within about 25 seconds of it. The cancelled one never arrives. While the booked
// one waits, its words are not in the database files (the server keeps only the sealed copy).
//
// The minute is the first one at least 80 seconds away, so the test waits about two minutes once; the other checks run
// during that wait. Needs PARLEY_URL, and DATABASE_URL to read the database.
import { chromium } from "playwright-core";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Sched", handle: `adas${R}`, pw: "sched-pass-1" };
const BEN = { name: "Ben Sched", handle: `bens${R}`, pw: "sched-pass-2" };
const T = 20_000;
const WORDS = { later: `harbour-later-${R}`, cancel: `lantern-cancel-${R}`, now: `kettle-now-${R}` };

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const A = await (await browser.newContext(desk)).newPage(); // Ada
const B = await (await browser.newContext(desk)).newPage(); // Ben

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

// Waits until this browser has saved its device's registration, so a message sealed next reaches it (as history-sync.mjs).
async function waitRegistered(page, who) {
  for (let i = 0; i < 150; i++) {
    const saved = await page
      .evaluate(() => new Promise(async (resolve) => {
        const known = indexedDB.databases ? await indexedDB.databases() : [];
        if (!known.some((d) => d.name === "parley-e2e")) return resolve(false);
        const req = indexedDB.open("parley-e2e");
        req.onerror = () => resolve(false);
        req.onsuccess = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains("kv")) {
            db.close();
            return resolve(false);
          }
          const r = db.transaction("kv", "readonly").objectStore("kv").get("registered");
          r.onsuccess = () => {
            db.close();
            resolve(!!r.result);
          };
          r.onerror = () => {
            db.close();
            resolve(false);
          };
        };
      }))
      .catch(() => false);
    if (saved) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`${who.name}'s browser did not save its registration`);
}

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(page).waitFor({ timeout: T });
  return page.url();
}

const composer = (page) => page.getByLabel("Message", { exact: true });
const thread = (page) => page.locator("section[aria-label^='Chat with']").first();
const row = (page, text) => page.locator("[data-scheduled-row]").filter({ hasText: text });

// Types the text in the box and books it for a minute, through the attach menu's Schedule message sheet. The sheet
// opens about an hour out; its Time wheels (hour, minute and, in 12-hour clocks, AM/PM) are stepped from the keyboard to
// the minute, one press at a time, and the sheet's own "Schedule for …" button books it.
async function book(page, text, at) {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "Attach", exact: true }).click();
  await page.locator("[data-attach=more]").click();
  await page.getByRole("button", { name: "Schedule", exact: true }).first().click();
  const sheet = page.getByRole("dialog", { name: "Schedule message", exact: true });
  const target = new Date(at);
  // The sheet opens an hour out, which can be the next day: pick the target's day in the month calendar first.
  await sheet.getByRole("button", { name: /^Date/ }).click();
  // The month and the wheels open in a card over the sheet (schedule.tsx, DateTimeCard).
  const picker = page.locator("[data-date-picker]");
  await picker.getByRole("group", { name: /\d{4}/ }).getByRole("button", { name: new RegExp(`\\b${target.getDate()}\\b`) }).click();
  await picker.waitFor({ state: "detached", timeout: T });
  await sheet.getByRole("button", { name: /^Time/ }).click();
  const wheels = picker.getByRole("spinbutton");
  await wheels.first().waitFor({ timeout: T });
  const twelve = (await wheels.count()) === 3;
  // Hour, minute, then AM/PM (12-hour clocks only). The hour wheel in a 12-hour clock lists 12 first, so its index is hour % 12.
  const goal = twelve ? [target.getHours() % 12 || 12, target.getMinutes(), target.getHours() >= 12 ? 1 : 0] : [target.getHours(), target.getMinutes()];
  const indexOf = (i, v) => (twelve && i === 0 ? v % 12 : v);
  for (let i = 0; i < goal.length; i++) {
    const wheel = wheels.nth(i);
    for (let guard = 0; guard < 80; guard++) {
      const cur = Number(await wheel.getAttribute("aria-valuenow"));
      if (indexOf(i, cur) === indexOf(i, goal[i])) break;
      await wheel.focus();
      await page.keyboard.press(indexOf(i, goal[i]) > indexOf(i, cur) ? "ArrowDown" : "ArrowUp");
      await page.waitForFunction(([idx, prev]) => document.querySelectorAll('[role="dialog"] [role="spinbutton"]')[idx]?.getAttribute("aria-valuenow") !== String(prev), [i, cur]);
    }
  }
  await page.keyboard.press("Escape");
  await picker.waitFor({ state: "detached", timeout: T });
  await sheet.getByRole("button", { name: /^Schedule for/ }).click();
  await sheet.waitFor({ state: "detached", timeout: T });
  await row(page, text).waitFor({ timeout: T });
}

// The live database: the sealed copies of booked texts (scheduled_messages), and every account's saved state (docs).
// Only the live rows are read, not the table storage: a draft saved as someone types (a separate matter) and deleted rows can
// leave old copies in the storage, which says nothing about what the server holds now.
async function liveRows(sql, params = []) {
  if (!DB_URL) throw new Error("DATABASE_URL is not set, so the database can't be checked");
  return withDb(async (db) => (await db.all(sql, ...params)).map((r) => Object.values(r).join("\n")));
}
// This chat's booked copies only: the database also keeps rows from earlier runs of this suite.
const scheduledCopies = (chatId) => liveRows("SELECT op FROM scheduled_messages WHERE chat_id = ?", [chatId]);
// Every saved copy, and every saved message row: a text sent later is written to its own row.
const savedState = async () => [...(await liveRows("SELECT json FROM docs")), ...(await liveRows("SELECT json FROM messages"))];

try {
  await check("Ada and Ben sign up, and both browsers register their keys", (async () => {
    await signUp(A, ADA);
    await signUp(B, BEN);
    await Promise.all([waitRegistered(A, ADA), waitRegistered(B, BEN)]);
  })());
  const directUrl = await openChatWith(A, BEN);
  const chatId = decodeURIComponent(new URL(directUrl).pathname.split("/").pop());
  await B.goto(directUrl);
  await composer(B).waitFor({ timeout: T });

  // The minute: at least 80 seconds away now, so each booking still has over a minute to spare when it is made.
  const at = Math.ceil((Date.now() + 80_000) / 60_000) * 60_000;

  await check("Ada books a text for a set minute, and it shows in her bar", book(A, WORDS.later, at));
  await check("the server keeps the booked text sealed, with no words", (async () => {
    const copies = await scheduledCopies(chatId);
    if (!copies.some((op) => op.includes('"cipher"'))) throw new Error("no sealed copy in scheduled_messages");
    if (copies.some((op) => op.includes(WORDS.later))) throw new Error("the booked text's words are in its scheduled copy");
  })());
  await check("Ada books a second text, then cancels it, and it leaves her bar", (async () => {
    await book(A, WORDS.cancel, at);
    await row(A, WORDS.cancel).getByRole("button", { name: "Cancel", exact: true }).click();
    await row(A, WORDS.cancel).waitFor({ state: "detached", timeout: T });
  })());
  await check("Ada books a third text and sends it now from the bar, and Ben reads it", (async () => {
    await book(A, WORDS.now, at);
    await row(A, WORDS.now).getByRole("button", { name: "Send now", exact: true }).click();
    await thread(B).getByText(WORDS.now, { exact: false }).first().waitFor({ timeout: T });
    await row(A, WORDS.now).waitFor({ state: "detached", timeout: T });
  })());

  // Nothing early: a few seconds before the minute, the booked text is still not in Ben's chat.
  const before = at - 6_000 - Date.now();
  if (before > 0) await B.waitForTimeout(before);
  await check("the booked text is not in Ben's chat before its minute", (async () => {
    const early = await thread(B).getByText(WORDS.later, { exact: false }).count();
    if (early) throw new Error(`${early} copy shown early`);
  })());

  let arrived = 0;
  await check("the booked text reaches Ben within about 25 seconds of its minute", (async () => {
    await thread(B).getByText(WORDS.later, { exact: false }).first().waitFor({ timeout: Math.max(1000, at - Date.now()) + 25_000 });
    arrived = Date.now();
    if (arrived < at - 500) throw new Error(`arrived ${Math.round((at - arrived) / 1000)} s before its minute`);
    if (arrived - at > 25_000) throw new Error(`arrived ${Math.round((arrived - at) / 1000)} s after its minute`);
  })());
  await check("Ada's bar drops the text once it has gone", row(A, WORDS.later).waitFor({ state: "detached", timeout: T }));
  await check("the cancelled text never reaches Ben", (async () => {
    const count = await thread(B).getByText(WORDS.cancel, { exact: false }).count();
    if (count) throw new Error(`${count} copy shown`);
  })());
  await check("once they've gone, no scheduled copy is left and no saved state holds their words", (async () => {
    if ((await scheduledCopies(chatId)).length) throw new Error("a scheduled copy is still stored");
    const state = (await savedState()).join("\n");
    const left = [WORDS.later, WORDS.cancel, WORDS.now].filter((w) => state.includes(w));
    if (left.length) throw new Error(`${left.length} text(s) still in the saved state`);
  })());
} catch (err) {
  log(false, "the scheduled-send run", String(err?.message ?? err).split("\n")[0]);
} finally {
  await browser.close();
  console.log(failures === 0 ? "SCHEDULED SEND PASS" : `SCHEDULED SEND ${failures} FAILED`);
  process.exit(failures === 0 ? 0 : 1);
}
