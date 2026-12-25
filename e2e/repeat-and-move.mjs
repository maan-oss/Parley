// Two things from 16 November 2026.
//
// Repeating scheduled messages. Ada books it daily from tomorrow morning: her bar shows it once, with its rule and next
// time, and the server keeps fourteen sealed times, none with her words in them. Its first time is made due (in the
// database): it reaches Ben, and Ada's browser seals another time ahead when her chat opens again. Skip moves the bar to
// the next day; Stop takes the rest away.
//
// Moving a call to another device. Ben has Parley open in a second tab while Ada calls him: he answers in the first, and
// the second stops ringing and offers Join here instead. Ada opens a second tab too, where the bar says she is on a call on
// another device; Join here moves the call there: the first tab says so, the second one connects, and Ben's call goes on
// throughout. Ending it from the second tab ends it for Ben.
//
// Needs PARLEY_URL, and DATABASE_URL to read and change the database.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "repeat-and-move");
fs.mkdirSync(OUT, { recursive: true });
const pages = {};
let shotNo = 0;
// On a failure, every open page is photographed, so the screenshots show where it stopped.
async function shots(label) {
  for (const [name, page] of Object.entries(pages)) {
    if (page.isClosed()) continue;
    await page.screenshot({ path: path.join(OUT, `${String(++shotNo).padStart(2, "0")}-${name}-${label.slice(0, 40).replace(/[^a-z0-9]+/gi, "-")}.png`) }).catch(() => {});
  }
}

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Repeat", handle: `adar${R}`, pw: "repeat-Pass-1" };
const BEN = { name: "Ben Repeat", handle: `benr${R}`, pw: "repeat-Pass-2" };
const T = 30_000;
const WORDS = `water-the-plants-${R}`;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, fn) =>
  fn().then(
    () => log(true, label),
    async (e) => {
      log(false, label, String(e?.message ?? e).split("\n")[0]);
      await shots(label);
    },
  );

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ARGS });
const desk = { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [p, who] of [[A, "Ada"], [B, "Ben"]]) p.on("pageerror", (e) => errors.push(`${who}: ${e.message}`));
Object.assign(pages, { ada: A, ben: B });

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

// Waits until this browser has saved its device's registration, so a message sealed next reaches it (as scheduled-send.mjs).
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
  throw new Error("the browser did not save its registration");
}

const composer = (page) => page.getByLabel("Message", { exact: true });
const bar = (page) => page.locator("[data-scheduled-row]").filter({ hasText: WORDS });
const db = (fn) => {
  if (!DB_URL) throw new Error("DATABASE_URL is not set");
  return withDb(fn);
};
const waitFor = async (what, test, ms = T) => {
  const end = Date.now() + ms;
  for (;;) {
    const value = await test();
    if (value) return value;
    if (Date.now() > end) throw new Error(`timed out: ${what}`);
    await new Promise((r) => setTimeout(r, 400));
  }
};

try {
  await check("Ada and Ben sign up, and both browsers register their keys", async () => {
    await signUp(A, ADA);
    await signUp(B, BEN);
    await Promise.all([waitRegistered(A), waitRegistered(B)]);
  });

  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatUrl = A.url();
  const chatId = decodeURIComponent(new URL(chatUrl).pathname.split("/").pop());
  await B.goto(chatUrl);
  await composer(B).waitFor({ timeout: T });

  // ----- Repeating scheduled messages -----

  await check("Ada books a message every day from tomorrow morning, and her bar shows it once with its rule", async () => {
    await composer(A).fill(WORDS);
    await A.getByRole("button", { name: "Attach", exact: true }).click();
    await A.locator("[data-attach=more]").click();
    await A.getByRole("button", { name: "Schedule", exact: true }).first().click();
    const sheet = A.getByRole("dialog", { name: "Schedule message", exact: true });
    await sheet.locator("[data-quick=morning]").click();
    await sheet.getByRole("group", { name: "Repeat", exact: true }).getByRole("radio", { name: "Daily", exact: true }).click();
    await sheet.getByText("It keeps repeating as long as you open Parley on this device now and then.", { exact: true }).waitFor({ timeout: T });
    await sheet.getByRole("button", { name: /^Schedule for/ }).click();
    await sheet.waitFor({ state: "detached", timeout: T });
    await bar(A).waitFor({ timeout: T });
    const rows = await A.locator("[data-scheduled-row]").count();
    if (rows !== 1) throw new Error(`${rows} rows in the bar`);
    const line = await bar(A).locator("[data-repeat-line]").innerText();
    if (!/^Daily · next /.test(line)) throw new Error(`the bar says "${line}"`);
  });

  let seriesId = null;
  await check("the server keeps fourteen sealed times, none with the words in them", async () => {
    const rows = await db((d) => d.all("SELECT series, op, send_at FROM scheduled_messages WHERE chat_id = ? ORDER BY send_at", chatId));
    if (rows.length !== 14) throw new Error(`${rows.length} times`);
    seriesId = rows[0].series;
    if (!seriesId || rows.some((r) => r.series !== seriesId)) throw new Error("not one series");
    if (rows.some((r) => String(r.op).includes(WORDS))) throw new Error("the words are in a stored copy");
    const ids = new Set(rows.map((r) => JSON.parse(r.op).message.id));
    if (ids.size !== 14) throw new Error("the times share a message id");
    const gaps = rows.slice(1).map((r, i) => Number(r.send_at) - Number(rows[i].send_at));
    if (gaps.some((g) => g < 23 * 3_600_000 || g > 25 * 3_600_000)) throw new Error(`gaps ${gaps.join(",")}`);
  });

  await check("its first time, made due, reaches Ben, and Ada's chat seals another one ahead", async () => {
    await db((d) => d.run("UPDATE scheduled_messages SET send_at = ? WHERE id = (SELECT id FROM scheduled_messages WHERE series = ? ORDER BY send_at LIMIT 1)", Date.now(), seriesId));
    await B.locator("section[aria-label^='Chat with']").first().getByText(WORDS, { exact: false }).first().waitFor({ timeout: 45_000 });
    await waitFor("thirteen left", async () => Number((await db((d) => d.one("SELECT COUNT(*) AS n FROM scheduled_messages WHERE series = ?", seriesId)))?.n) === 13);
    await A.reload();
    await bar(A).waitFor({ timeout: T });
    await waitFor("fourteen again", async () => Number((await db((d) => d.one("SELECT COUNT(*) AS n FROM scheduled_messages WHERE series = ?", seriesId)))?.n) === 14);
  });

  await check("Skip moves the bar on a day, and Stop takes the rest away", async () => {
    const before = await bar(A).locator("[data-repeat-line]").innerText();
    await bar(A).getByRole("button", { name: "Skip", exact: true }).click();
    await waitFor("the next day", async () => (await bar(A).locator("[data-repeat-line]").innerText().catch(() => before)) !== before);
    await bar(A).getByRole("button", { name: "Stop", exact: true }).click();
    await bar(A).waitFor({ state: "detached", timeout: T });
    const left = await db((d) => d.one("SELECT COUNT(*) AS n FROM scheduled_messages WHERE series = ?", seriesId));
    if (Number(left?.n) !== 0) throw new Error(`${left?.n} times left`);
  });

  // ----- Moving a call to another device -----

  const B2 = await ctxB.newPage();
  B2.on("pageerror", (e) => errors.push(`Ben 2: ${e.message}`));
  pages.ben2 = B2;
  await B2.goto(`${BASE}/chats`);
  await composer(A).waitFor({ timeout: T });

  await check("Ada calls Ben, he answers in one tab, and his other tab stops ringing and offers Join here", async () => {
    await A.getByRole("button", { name: "Call", exact: true }).click();
    await A.getByRole("menuitem", { name: "Voice call", exact: true }).click({ timeout: T });
    await A.waitForURL(/\/call\//, { timeout: T });
    const ring = B.getByRole("dialog", { name: "Incoming call", exact: true });
    await ring.waitFor({ timeout: T });
    await B2.getByRole("dialog", { name: "Incoming call", exact: true }).waitFor({ timeout: T });
    await ring.getByRole("button", { name: "Accept", exact: true }).click();
    await B.waitForURL(/\/call\//, { timeout: T });
    await A.getByText(/^\d+:\d\d$/).first().waitFor({ timeout: T });
    await B2.getByRole("dialog", { name: "Incoming call", exact: true }).waitFor({ state: "detached", timeout: T });
    await B2.locator("[data-call-elsewhere]").getByRole("button", { name: "Join here. You’re in this call on another device", exact: true }).waitFor({ timeout: T });
  });

  const A2 = await ctxA.newPage();
  A2.on("pageerror", (e) => errors.push(`Ada 2: ${e.message}`));
  pages.ada2 = A2;
  await check("Join here in Ada's second tab moves her call there, and Ben's call goes on", async () => {
    await A2.goto(`${BASE}/chats`);
    const elsewhere = A2.locator("[data-call-elsewhere]");
    await elsewhere.getByText(BEN.name, { exact: true }).waitFor({ timeout: T });
    await elsewhere.getByRole("button", { name: "Join here. You’re in this call on another device", exact: true }).click();
    await A2.waitForURL(/\/call\//, { timeout: T });
    await A.getByText("You joined this call on another device", { exact: true }).waitFor({ timeout: T });
    // The second tab is on the call once its own connection to Ben is up: its clock runs.
    await A2.getByText(/^\d+:\d\d$/).first().waitFor({ timeout: T });
    await B.waitForTimeout(3000);
    if (await B.getByText("Reconnecting…", { exact: true }).isVisible().catch(() => false)) throw new Error("Ben is still reconnecting");
    if (!/\/call\//.test(B.url())) throw new Error("Ben left the call screen");
    await B.getByText(/^\d+:\d\d$/).first().waitFor({ timeout: T });
  });

  await check("ending the call in Ada's second tab ends it for Ben, and the offer goes from his other tab", async () => {
    await A2.getByRole("button", { name: "End call", exact: true }).click();
    await B.getByText("Call ended", { exact: true }).waitFor({ timeout: T });
    await B2.locator("[data-call-elsewhere]").waitFor({ state: "detached", timeout: T });
  });

  log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
} catch (err) {
  log(false, "stopped", String(err?.message ?? err).split("\n")[0]);
} finally {
  await browser.close();
}
process.exit(failures ? 1 : 0);
