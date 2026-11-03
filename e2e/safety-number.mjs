// Safety numbers: the code in the chat's safety number sheet shows as a QR code and as 60 digits, and Ada marks it verified.
// Then Ben signs in on a new browser. Ada's next message reaches it, her chat with Ben gets a line saying his safety number
// changed, and her verification no longer stands (the sheet offers Mark as verified again). The line stays after a reload.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";
import { storedFinds } from "./support/stored.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "safety-number");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
// Letters only, so the tag can sit inside the option texts without changing their last word (the count) on screen.
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Safe", handle: `adasf${R}`, pw: "safe-pass-1" };
const BEN = { name: "Ben Safe", handle: `bensf${R}`, pw: "safe-pass-2" };
const T = 20_000;

const FIRST = `Hello there ${TAG}`;
const SECOND = `Are you on a new phone ${TAG}`;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

const composer = (page) => page.getByLabel("Message", { exact: true });
const thread = (page) => page.locator("section[aria-label^='Chat with']").first();
// A chat on a computer is ready to use once its desktop-only search button has rendered.
const ready = (page) => page.getByRole("button", { name: "Search in chat", exact: true }).waitFor({ timeout: T });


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

async function signUp(page, who) {
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("tab", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name, username or phone").fill(who.handle);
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



async function signIn(page, who) {
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("tab", { name: "Sign in", exact: true }).click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.waitForURL("**/chats", { timeout: T });
}
const sheet = (page) => page.getByRole("dialog", { name: "Safety number" });

try {
  await check("Ada signs up", signUp(A, ADA));
  await check("Ben signs up on another device", signUp(B, BEN));
  await check("Ada's browser registers its keys with the server", waitForDevice(ADA, A));
  await check("Ben's browser registers its keys with the server", waitForDevice(BEN, B));

  const chatUrl = await openChatWith(A, BEN);
  await composer(A).fill(FIRST);
  await composer(A).press("Enter");
  await B.goto(chatUrl);
  await check("Ben gets Ada's first message", B.getByText(FIRST, { exact: false }).first().waitFor({ timeout: T }));

  await check("the safety number shows as a QR code and as digits, and Ada marks it verified", (async () => {
    await A.locator("[data-chat-intro]").click();
    await sheet(A).locator("[data-safety-qr] svg").waitFor({ timeout: T });
    const digits = (await sheet(A).locator("[data-safety-digits] > span").allInnerTexts()).join("");
    if (!/^\d{60}$/.test(digits)) throw new Error(`digits "${digits}"`);
    await sheet(A).getByRole("button", { name: "Mark as verified", exact: true }).click();
    await sheet(A).getByText("Verified", { exact: true }).waitFor({ timeout: T });
  })());
  await shot(A, "safety-verified.png");
  await check("the Scan tab asks for the camera", (async () => {
    await sheet(A).getByRole("tab", { name: "Scan", exact: true }).click();
    await sheet(A).getByText(/Point at the code|The camera isn’t available|Starting/).first().waitFor({ timeout: T });
    await A.keyboard.press("Escape");
    await sheet(A).waitFor({ state: "hidden", timeout: T });
  })());

  // ===== Ben signs in on a new browser: his safety number changes =====
  const ctxB2 = await browser.newContext(desk);
  const B2 = await ctxB2.newPage();
  B2.on("pageerror", (e) => errors.push(`B2: ${e.message}`));
  await check("Ben signs in on a new browser", signIn(B2, BEN));
  await check("Ben's new browser registers its keys", (async () => {
    for (let i = 0; i < 150; i++) {
      const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", BEN.handle)).n);
      if (Number(n) >= 2) return;
      await new Promise((r) => setTimeout(r, 200));
    }
    throw new Error("no second device");
  })());
  await check("Ada's next message reaches Ben's new browser", (async () => {
    await composer(A).fill(SECOND);
    await composer(A).press("Enter");
    await B2.goto(chatUrl);
    await B2.getByText(SECOND, { exact: false }).first().waitFor({ timeout: T });
  })());
  await check("Ada's chat says Ben's safety number changed, and the verification no longer stands", (async () => {
    const line = A.locator("[data-key-notice]");
    await line.waitFor({ timeout: T });
    const text = (await line.innerText()).trim();
    if (!text.includes("Ben’s safety number changed")) throw new Error(text);
    await A.waitForTimeout(600);
    await shot(A, "safety-line.png");
    await line.click();
    await sheet(A).getByRole("button", { name: "Mark as verified", exact: true }).waitFor({ timeout: T });
  })());
  await shot(A, "safety-changed.png");
  await check("the line stays after a reload", (async () => {
    await A.keyboard.press("Escape");
    await A.reload();
    await A.locator("[data-key-notice]").waitFor({ timeout: T });
  })());

  log(errors.length === 0, "no uncaught errors on any page", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
  console.log(failures === 0 ? "SAFETY PASS" : `SAFETY ${failures} FAILED`);
  process.exitCode = failures ? 1 : 0;
}
