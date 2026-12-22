// Old messages put away (lib/server/archive.ts), seen from the browsers. Both turn off the default message timer, so the
// chat keeps its messages, and Ada sends Ben six more than a chat keeps in the table (KEEP_PER_CHAT), which both read. The chat is then made to look 70 days old in the database, and both copies are swept: each keeps the chat's newest in the
// table and puts the first 6 away in a bundle. Ben's browser drops its copy of the chats and loads everything from the
// server again: the chat opens from those, and the 6 come back from the bundle in the background, with their words (this
// browser kept what it read). Ben reacts to the very first message; it comes back into both tables, and Ada sees the reaction.
// Needs PARLEY_URL, DATABASE_URL, and the server's blob store reachable from here (the default disk store, or the same R2).
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createJiti } from "jiti";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to age the rows");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "archive-history");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Away", handle: `adaaw${R}`, pw: "away-pass-1" };
const BEN = { name: "Ben Away", handle: `benaw${R}`, pw: "away-pass-2" };
const text = (i) => `Note ${String(i).padStart(2, "0")} ${TAG}`;
const DAY = 24 * 60 * 60_000;
const T = 20_000;

const jiti = createJiti(import.meta.url, { alias: { "@": path.resolve(path.dirname(new URL(import.meta.url).pathname), "..") } });
const archive = await jiti.import("../lib/server/archive.ts");
// The chat keeps its newest KEEP_PER_CHAT in the table; six more are put away.
const KEEP = archive.KEEP_PER_CHAT;
const N = KEEP + 6;
const pg = await jiti.import("../lib/server/pg.ts");

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0].slice(0, 300)));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const A = await (await browser.newContext(desk)).newPage();
const B = await (await browser.newContext(desk)).newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

const composer = (page) => page.getByLabel("Message", { exact: true });
const bubble = (page, t) => page.locator("div[id^='m-']").filter({ hasText: t }).first();
const reads = (page, t, timeout = T) => bubble(page, t).waitFor({ timeout });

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

async function waitForDevice(page) {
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
  throw new Error("the browser did not save its registration");
}

// The thread draws its newest messages first and older ones as the reader scrolls up (components/parley/thread.tsx).
async function scrollTo(page, t, timeout = T) {
  const until = Date.now() + timeout;
  const box = await page.getByLabel("Message", { exact: true }).boundingBox();
  for (;;) {
    if (await bubble(page, t).count()) return bubble(page, t).waitFor({ timeout: 2000 });
    if (Date.now() > until) throw new Error(`"${t}" never showed`);
    if (box) await page.mouse.move(box.x + box.width / 2, Math.max(120, box.y - 300));
    await page.mouse.wheel(0, -4000);
    await page.waitForTimeout(400);
  }
}

// The default message timer off, in the saved settings, so a new chat keeps its messages.
const timerOff = (handle) =>
  withDb(async (db) => {
    const id = (await db.one("SELECT id FROM users WHERE handle = ?", handle)).id;
    await db.run("UPDATE docs SET json = jsonb_set(json::jsonb, '{settings,defaultDisappearing}', '\"off\"')::text WHERE user_id = ?", id);
  });

async function shows(page, t, emoji) {
  const chip = bubble(page, t).locator("[data-reactions]");
  const until = Date.now() + T;
  let got = "";
  while (Date.now() < until) {
    got = (await chip.count()) ? (await chip.innerText()).replace(/\s+/g, "") : "";
    if (got.includes(emoji)) return;
    await page.waitForTimeout(300);
  }
  throw new Error(`the reaction shows "${got}", expected "${emoji}"`);
}

try {
  await check("Ada signs up", signUp(A, ADA));
  await check("Ben signs up on another device", signUp(B, BEN));
  await waitForDevice(A);
  await waitForDevice(B);
  await timerOff(ADA.handle);
  await timerOff(BEN.handle);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatUrl = A.url();
  const chatId = new URL(chatUrl).pathname.split("/").pop();
  await composer(A).waitFor({ timeout: T });
  await B.goto(chatUrl);
  await composer(B).waitFor({ timeout: T });

  for (let i = 1; i <= N; i++) {
    await composer(A).fill(text(i));
    await composer(A).press("Enter");
    await reads(A, text(i));
  }
  await check(`Ben reads all ${N}`, reads(B, text(N), 60_000).then(() => scrollTo(B, text(1))));
  // The browsers tell the server what they opened every few seconds; give them time, so the envelopes are gone.
  await B.waitForTimeout(12_000);

  const ids = await withDb(async (db) => ({
    ada: (await db.one("SELECT id FROM users WHERE handle = ?", ADA.handle)).id,
    ben: (await db.one("SELECT id FROM users WHERE handle = ?", BEN.handle)).id,
  }));
  // Seventy days back (past the time a person's few old rows wait to be put away together), in the rows and in the messages
  // they hold, then a new version of each copy's row so the server reads them again.
  await withDb(async (db) => {
    await db.run(
      "UPDATE messages SET created_at = created_at - ?, json = jsonb_set(json::jsonb, '{createdAt}', to_jsonb(created_at - ?))::text WHERE chat_id = ?",
      70 * DAY, 70 * DAY, chatId,
    );
    await db.run("UPDATE docs SET rev = rev WHERE user_id IN (?, ?)", ids.ada, ids.ben);
  });
  const firstId = await withDb(async (db) => (await db.one("SELECT id FROM messages WHERE chat_id = ? ORDER BY created_at LIMIT 1", chatId)).id);
  const movedAda = await archive.archiveUser(ids.ada);
  const movedBen = await archive.archiveUser(ids.ben);
  log(movedAda === N - KEEP && movedBen === N - KEEP, `the sweep puts away the first ${N - KEEP} messages of each copy`, `${movedAda} and ${movedBen}`);
  const left = await withDb(async (db) => Number((await db.one("SELECT COUNT(*) AS n FROM messages WHERE user_id = ? AND chat_id = ?", ids.ben, chatId)).n));
  log(left === KEEP, `Ben's table keeps the chat's newest ${KEEP}`, String(left));

  // Ben's browser lets go of its copy of the chats (it keeps its keys and what it has read) and loads everything again.
  await B.evaluate(async () => {
    const known = indexedDB.databases ? await indexedDB.databases() : [];
    await Promise.all(known.filter((d) => d.name?.startsWith("parley-device")).map((d) => new Promise((resolve) => {
      const req = indexedDB.deleteDatabase(d.name);
      req.onsuccess = req.onerror = req.onblocked = () => resolve(true);
    })));
    document.cookie = "parley_copy=; path=/; max-age=0";
  });
  await B.reload();
  await check("the chat opens from what the table kept", reads(B, text(N)));
  await check("and the put-away messages come back from the bundle, with their words", scrollTo(B, text(1), 30_000));
  log((await bubble(B, text(1)).getByText("Waiting for this message", { exact: false }).count()) === 0, "none of them waits to be opened");
  let order = true;
  const shown = await B.locator("div[id^='m-']").allInnerTexts();
  const at = Array.from({ length: N }, (_, i) => shown.findIndex((t) => t.includes(text(i + 1))));
  for (let i = 1; i < at.length; i++) if (!(at[i] > at[i - 1])) order = false;
  log(at.every((x) => x >= 0) && order, `all ${N} show, in order`);
  await shot(B, "1-history.png");

  // Ben reacts to the very first message: it comes back into the tables, and Ada sees it.
  await check("Ben reacts to the first message", (async () => {
    await bubble(B, text(1)).getByText(text(1), { exact: false }).click({ button: "right", timeout: 8000 });
    await B.getByRole("menuitem", { name: "React", exact: true }).click({ timeout: 8000 });
    await B.getByRole("button", { name: "React with 👍", exact: true }).click({ timeout: 8000 });
  })());
  await A.reload();
  await check("Ada sees the reaction on her put-away message", composer(A).waitFor({ timeout: T }).then(() => scrollTo(A, text(1), 30_000)).then(() => shows(A, text(1), "👍")));
  const backIn = await withDb(async (db) => (await db.all("SELECT user_id FROM messages WHERE id = ?", firstId)).length);
  log(backIn === 2, "the first message is back in both tables", String(backIn));
  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err?.message ?? err).split("\n")[0].slice(0, 300));
  await shot(A, "fail-a.png");
  await shot(B, "fail-b.png");
} finally {
  await browser.close();
  await pg.close().catch(() => {});
}
console.log(failures ? `${failures} FAILED` : "ALL PASS");
process.exit(failures ? 1 : 0);
