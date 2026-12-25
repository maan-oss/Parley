// End-to-end encryption for reactions, across two browsers (Ada and Ben, each a device of its own). Ben reacts to Ada's message and
// Ada reacts to her own straight after sending it; both screens show both. The server's copies keep only the sealed picks: no
// emoji and no reaction key in any copy. A change and a taking back follow on both screens, a reload opens the picks again, and
// the server refuses a sealed reaction sent with its emoji in the clear beside it.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "encrypt-reactions");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
// Letters only, so the tag can sit inside the option texts without changing their last word (the count) on screen.
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada React", handle: `adare${R}`, pw: "react-Pass-1" };
const BEN = { name: "Ben React", handle: `benre${R}`, pw: "react-Pass-2" };
const T = 20_000;

const TEXT = `Dinner at eight ${TAG}`;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

// Calls the app's commit server action directly with any op, the way a modified browser could.
async function rawCommit(page, op) {
  return page.evaluate(async (op) => {
    let id = null;
    for (const s of document.querySelectorAll("script[src]")) {
      const text = await (await fetch(s.src)).text();
      const m = /"([0-9a-f]{40,})",\w+\.callServer,void 0,\w+\.findSourceMapURL,"commit"\)/.exec(text);
      if (m) {
        id = m[1];
        break;
      }
    }
    if (!id) return "no action id found";
    const res = await fetch(location.href, {
      method: "POST",
      headers: { "Next-Action": id, Accept: "text/x-component", "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify([op, "e2e-raw"]),
    });
    return await res.text();
  }, op);
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

const composer = (page) => page.getByLabel("Message", { exact: true });
// A chat on a computer is ready to use once its desktop-only search button has rendered.
const ready = (page) => page.locator("[data-chat-header]").waitFor({ timeout: T });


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


const bubble = (page) => page.locator("div[id^='m-']").filter({ hasText: TEXT }).first();
// What the reaction under the bubble shows: its emoji, as the chip draws them (empty when there is none).
const chip = (page) => bubble(page).locator("[data-reactions]");
async function shows(page, emoji) {
  const until = Date.now() + T;
  let got = "";
  while (Date.now() < until) {
    // The chip can go between being counted and being read (its exit): read briefly, and a chip that went reads as none.
    got = (await chip(page).count()) ? (await chip(page).innerText({ timeout: 1000 }).catch(() => "")).replace(/\s+/g, "") : "";
    if (emoji ? got.includes(emoji) && (await chip(page).count()) === 1 : got === "") return;
    await page.waitForTimeout(300);
  }
  throw new Error(`the reaction shows "${got}", expected "${emoji}"`);
}
async function reactWith(page, emoji) {
  // On a computer the message's menu has React, which brings up the reactions.
  await bubble(page).getByText(TEXT, { exact: false }).click({ button: "right", timeout: 8000 }).catch(async (e) => {
    await shot(page, `bubble-fail-${Date.now()}.png`);
    throw new Error(e.message.split("\n").slice(0, 12).join(" / "));
  });
  await page.getByRole("menuitem", { name: "React", exact: true }).click({ timeout: 8000 }).catch(async (e) => {
    await shot(page, `menu-fail-${Date.now()}.png`);
    throw e;
  });
  const b = page.getByRole("button", { name: `React with ${emoji}`, exact: true });
  try {
    await b.click({ timeout: 8000 });
  } catch (e) {
    await shot(page, `react-fail-${Date.now()}.png`);
    const labels = await page.locator("[aria-label]").evaluateAll((els) => els.filter((e) => e.getAttribute("aria-label").startsWith("React")).map((e) => `${e.tagName}:${e.getAttribute("aria-label")}`));
    throw new Error(`${e.message.split("\n")[0]} | ${labels.join(", ")}`);
  }
}
async function copiesOf(messageId) {
  return withDb(async (db) => db.all("SELECT id, json FROM messages WHERE id = ?", messageId));
}

try {
  await check("Ada signs up", signUp(A, ADA));
  await check("Ben signs up on another device", signUp(B, BEN));
  await check("Ada's browser registers its keys with the server", waitForDevice(ADA, A));
  await check("Ben's browser registers its keys with the server", waitForDevice(BEN, B));

  const chatUrl = await openChatWith(A, BEN);
  await B.goto(chatUrl);
  await composer(B).waitFor({ timeout: T });
  await ready(A);

  await composer(A).fill(TEXT);
  await composer(A).press("Enter");
  await check("Ben gets Ada's message", bubble(B).waitFor({ timeout: T }));
  const messageId = (await bubble(B).getAttribute("id")).slice(2);

  await check("Ben reacts with a thumbs up and Ada sees it", (async () => {
    await reactWith(B, "👍");
    await shows(B, "👍");
    await shows(A, "👍");
  })());
  await check("Ada reacts to her own message straight after sending", (async () => {
    await reactWith(A, "😂");
    await shows(A, "😂");
    await shows(B, "😂");
  })());
  await shot(A, "reactions-ada.png");

  // ===== What the server keeps: sealed picks only =====
  await check("each copy keeps both picks sealed, and no emoji", (async () => {
    const rows = await copiesOf(messageId);
    if (rows.length < 2) throw new Error(`${rows.length} copies`);
    for (const r of rows) {
      const m = JSON.parse(r.json);
      const reacts = m.meta?.reacts ?? {};
      if (Object.keys(reacts).length !== 2) throw new Error(`a copy keeps ${Object.keys(reacts).length} sealed picks`);
      for (const v of Object.values(reacts)) if (!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(v)) throw new Error("a pick is not sealed text");
      if (Object.keys(m.reactions ?? {}).length) throw new Error(`a copy has plain reactions ${JSON.stringify(m.reactions)}`);
      if (m.meta?.rk !== undefined) throw new Error("a copy has the reaction key");
      if (/👍|😂/.test(r.json)) throw new Error("an emoji is in a stored copy");
    }
  })());

  await check("Ben changes to a heart, and both screens follow", (async () => {
    await reactWith(B, "❤️");
    await shows(A, "❤️");
    // The thumbs up leaves the chip with a short exit, so it is given a moment to go.
    const end = Date.now() + 5000;
    let text = "";
    while (Date.now() < end) {
      text = (await chip(A).innerText()).replace(/\s+/g, "");
      if (!text.includes("👍")) break;
      await A.waitForTimeout(200);
    }
    if (text.includes("👍")) throw new Error("the thumbs up is still there");
  })());
  await check("after a reload, the reactions are opened again", (async () => {
    await A.reload();
    await composer(A).waitFor({ timeout: T });
    await shows(A, "❤️");
    await shows(A, "😂");
  })());
  await check("Ben takes his reaction back, Ada takes hers back, and none is left", (async () => {
    await reactWith(B, "❤️");
    await reactWith(A, "😂");
    await shows(A, "");
    await shows(B, "");
    const rows = await copiesOf(messageId);
    for (const r of rows) if (Object.keys(JSON.parse(r.json).meta?.reacts ?? {}).length) throw new Error("a sealed pick is left");
  })());

  const probe = await rawCommit(B, { type: "react", messageId, userId: "x", emoji: "🔥", set: true, cipher: "abc.def" });
  log(probe.includes("e2e.badEnvelope"), "a sealed reaction with the emoji beside it is refused", probe.slice(0, 120).replace(/\s+/g, " "));

  log(errors.length === 0, "no uncaught errors on either page", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
  console.log(failures === 0 ? "REACTIONS PASS" : `REACTIONS ${failures} FAILED`);
  process.exitCode = failures ? 1 : 0;
}
