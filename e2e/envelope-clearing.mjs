// Envelopes cleared once they have done their job (lib/server/envelopes.ts). Ada and Ben, each a device of its own, swap
// messages. Once Ben's browser has opened the first and kept its words, his device's entry comes out of his saved copy, and
// with no other device in it the copy is cleared, its rev untouched (stripOpened); Ada's own copy, which holds no device's
// entry since she sent from her only one, never takes a clock. A message that reaches Ben while his browser is closed keeps
// its envelope; made to look older than PARLEY_ENVELOPE_KEEP_DAYS by moving its clock back in the database, the server's
// sweep (every 30 seconds) clears it, again without touching its rev. Ben's browser, opened again, shows that one as
// waiting, and Ask again brings its words back from Ada's device. Both browsers still read the first message: after a
// reload, and after Ben's browser drops its copy of the chats and loads them all from the server again. Ada can still react
// to it, and Ben sees the reaction. A group message's one sealed copy past the same time is dropped. Needs DATABASE_URL and a
// running server; it waits up to about a minute for the sweep.
import { chromium } from "playwright-core";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to age the rows");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "envelope-clearing");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Clear", handle: `adacl${R}`, pw: "clear-pass-1" };
const BEN = { name: "Ben Clear", handle: `bencl${R}`, pw: "clear-pass-2" };
const OLD = `Old news ${TAG}`;
const NEW = `Fresh news ${TAG}`;
const LATE = `Late news ${TAG}`;
const CLEARED = '{"v":1,"sd":"","c":{}}';
const DAY = 24 * 60 * 60_000;
const T = 20_000;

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
const ctxB = await browser.newContext(desk);
let B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

const composer = (page) => page.getByLabel("Message", { exact: true });
const ready = (page) => page.locator("[data-chat-header]").waitFor({ timeout: T });
const bubble = (page, text) => page.locator("div[id^='m-']").filter({ hasText: text }).first();
const reads = (page, text) => bubble(page, text).waitFor({ timeout: T });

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

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(page).waitFor({ timeout: T });
  return page.url();
}

// Until the database lists the browser's device and the browser has saved its registration, so the next message reaches it.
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

async function send(page, text) {
  await composer(page).fill(text);
  await composer(page).press("Enter");
  await reads(page, text);
}

async function reactWith(page, text, emoji) {
  await bubble(page, text).getByText(text, { exact: false }).click({ button: "right", timeout: 8000 });
  await page.getByRole("menuitem", { name: "React", exact: true }).click({ timeout: 8000 });
  await page.getByRole("button", { name: `React with ${emoji}`, exact: true }).click({ timeout: 8000 });
}

async function shows(page, text, emoji) {
  const chip = bubble(page, text).locator("[data-reactions]");
  const until = Date.now() + T;
  let got = "";
  while (Date.now() < until) {
    got = (await chip.count()) ? (await chip.innerText()).replace(/\s+/g, "") : "";
    if (got.includes(emoji)) return;
    await page.waitForTimeout(300);
  }
  throw new Error(`the reaction shows "${got}", expected "${emoji}"`);
}

// The saved copies of a message: whose, its cipher, its clock and its rev.
const copies = (messageId) => withDb((db) => db.all("SELECT user_id, json, sealed_at, rev FROM messages WHERE id = ? ORDER BY user_id", messageId));
const cipherOf = (row) => JSON.parse(row.json).cipher;

const GROUP_ID = `gm-clear-${randomUUID()}`;
try {
  await check("Ada signs up", signUp(A, ADA));
  await check("Ben signs up on another device", signUp(B, BEN));
  await check("Ada's browser registers its keys", waitForDevice(ADA, A));
  await check("Ben's browser registers its keys", waitForDevice(BEN, B));
  const chatUrl = await openChatWith(A, BEN);
  const chatId = new URL(chatUrl).pathname.split("/").pop();
  await B.goto(chatUrl);
  await composer(B).waitFor({ timeout: T });
  await ready(A);

  await send(A, OLD);
  await check("Ben reads the first message", reads(B, OLD));
  const oldId = await withDb(async (db) => (await db.one("SELECT id FROM messages WHERE chat_id = ? ORDER BY created_at LIMIT 1", chatId))?.id);
  await send(B, NEW);
  await check("Ada reads the second message", reads(A, NEW));
  const newId = await withDb(async (db) => (await db.one("SELECT id FROM messages WHERE chat_id = ? AND id <> ? ORDER BY created_at DESC LIMIT 1", chatId, oldId))?.id);

  // Ben's only device has opened the first message: his copy is cleared within a few seconds (the browser tells the server in
  // batches), and the rev stays.
  const until = async (test, ms) => {
    const stop = Date.now() + ms;
    let last;
    while (Date.now() < stop) {
      last = await test();
      if (last.ok) return last;
      await new Promise((r) => setTimeout(r, 1000));
    }
    return last;
  };
  const rowsOf = async (id) => Object.fromEntries((await copies(id)).map((r) => [r.user_id, r]));
  const adaId = await withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", ADA.handle)).id);
  const benId = await withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", BEN.handle)).id);
  const opened = await until(async () => {
    const r = await rowsOf(oldId);
    return { ok: cipherOf(r[benId]) === CLEARED && r[benId].sealed_at === null, r };
  }, 30_000);
  log(opened.ok, "once Ben's browser has opened the first message, his copy is cleared", JSON.stringify([opened.r?.[benId]?.sealed_at, String(cipherOf(opened.r?.[benId] ?? { json: "{}" })).slice(0, 30)]));
  const before = await copies(oldId);
  log(before.length === 2 && opened.r[adaId].sealed_at === null, "Ada's own copy, which holds no device's entry, takes no clock");

  // A group message's one sealed copy, past its time.
  await withDb((db) => db.run(
    "INSERT INTO group_messages (id, chat_id, sender_id, device_id, session_id, cipher, created_at) VALUES (?, 'g_none', 'u_none', 'd_none', 's_none', 'x', ?)",
    GROUP_ID, Date.now() - 40 * DAY,
  ));

  // A message that reaches Ben while his browser is closed keeps its envelope, with its clock.
  await B.close();
  await send(A, LATE);
  let lateId = null;
  for (let i = 0; i < 50 && !lateId; i++) {
    lateId = await withDb(async (db) => (await db.one("SELECT id FROM messages WHERE chat_id = ? AND user_id = ? AND id <> ? AND id <> ? ORDER BY created_at DESC LIMIT 1", chatId, benId, oldId, newId))?.id);
    if (!lateId) await new Promise((r) => setTimeout(r, 200));
  }
  const lateBefore = (await rowsOf(lateId))[benId];
  log(!!lateBefore && Number(lateBefore.sealed_at) > 0 && cipherOf(lateBefore) !== CLEARED, "a message Ben's browser hasn't opened keeps its envelope and its clock");

  // It now looks 31 days old: the sweep clears it, and its rev stays.
  await withDb((db) => db.run("UPDATE messages SET sealed_at = ? WHERE id = ? AND user_id = ?", Date.now() - 31 * DAY, lateId, benId));
  const swept = await until(async () => {
    const r = (await rowsOf(lateId))[benId];
    return { ok: r.sealed_at === null, r };
  }, 75_000);
  log(swept.ok && cipherOf(swept.r) === CLEARED, "the sweep clears an envelope left unopened past its time");
  log(swept.r.rev === lateBefore.rev, "its rev stays as it was, so delta sync has nothing to send");
  const keptJson = (() => {
    const a = JSON.parse(swept.r.json);
    const b = JSON.parse(lateBefore.json);
    delete a.cipher;
    delete b.cipher;
    return JSON.stringify(a) === JSON.stringify(b);
  })();
  log(keptJson, "everything else in the copy is unchanged");
  const fresh = (await rowsOf(newId))[adaId];
  log(!!fresh && cipherOf(fresh) !== undefined, "the other messages keep their rows");
  const group = await withDb((db) => db.one("SELECT COUNT(*) AS n FROM group_messages WHERE id = ?", GROUP_ID));
  log(group.n === 0, "a group message's sealed copy past its time is dropped");

  // Ben's browser comes back: that one waits, and Ask again brings it from Ada's device.
  B = await ctxB.newPage();
  B.on("pageerror", (e) => errors.push(`B: ${e.message}`));
  await B.goto(chatUrl);
  await composer(B).waitFor({ timeout: T });
  const waiting = B.locator("div[id^='m-']").filter({ hasText: "Waiting for this message" }).last();
  await check("Ben's browser shows the cleared message as waiting", waiting.waitFor({ timeout: T }));
  await check("Ask again brings its words back from Ada's device", (async () => {
    await waiting.getByRole("button", { name: "Ask again", exact: true }).click({ timeout: 8000 });
    await reads(B, LATE);
  })());

  await A.reload();
  await B.reload();
  await check("after a reload Ada still reads the old message", reads(A, OLD));
  await check("after a reload Ben still reads the old message", reads(B, OLD));

  // Ben's browser lets go of its copy of the chats (it keeps its keys and what it has read), and loads everything from the
  // server again: the old message comes back with the cleared envelope, and the text this browser kept fills it in.
  await B.evaluate(async () => {
    const known = indexedDB.databases ? await indexedDB.databases() : [];
    await Promise.all(known.filter((d) => d.name?.startsWith("parley-device")).map((d) => new Promise((resolve) => {
      const req = indexedDB.deleteDatabase(d.name);
      req.onsuccess = req.onerror = req.onblocked = () => resolve(true);
    })));
    document.cookie = "parley_copy=; path=/; max-age=0";
  });
  await B.reload();
  await check("loaded again from the server, Ben still reads the old message", reads(B, OLD));
  log((await bubble(B, OLD).getByText("Waiting for this message", { exact: false }).count()) === 0, "and it isn't shown as waiting");

  await check("Ada reacts to the old message", reactWith(A, OLD, "👍"));
  await check("Ben sees the reaction", shows(B, OLD, "👍"));
  const reacted = await copies(oldId);
  // Ada's own copy never had a device's entry in it; Ben's was cleared. Neither holds one now.
  const noEntries = (c) => c === CLEARED || Object.keys(JSON.parse(c ?? "{}").c ?? {}).length === 0;
  log(reacted.every((r) => noEntries(cipherOf(r)) && r.sealed_at === null), "a reaction doesn't bring the envelope back", JSON.stringify(reacted.map((r) => [r.sealed_at, String(cipherOf(r)).slice(0, 24)])));
  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err?.message ?? err).split("\n")[0].slice(0, 300));
  await shot(A, "fail-a.png");
  await shot(B, "fail-b.png");
} finally {
  await withDb((db) => db.run("DELETE FROM group_messages WHERE id = ?", GROUP_ID)).catch(() => {});
  await browser.close();
}
console.log(failures ? `${failures} FAILED` : "ALL PASS");
process.exitCode = failures ? 1 : 0;
