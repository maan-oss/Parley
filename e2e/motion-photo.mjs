// Motion photos: Ada sends a photo with its clip inside (a Google motion photo: the MP4 after the JPEG, its length in the XMP).
// The fixture's clip is VP9 in MP4, since the test browser (Chromium) can't play H.264; phones write H.264 or HEVC.
// The clip goes up beside the photo, sealed, and both bubbles carry the motion mark; the server's copy has no clip address in
// the clear. Ben opens the photo and the clip plays over it once, then again from the Motion button.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";
import { storedFinds } from "./support/stored.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "motion-photo");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
// Letters only, so the tag can sit inside the option texts without changing their last word (the count) on screen.
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Motion", handle: `adamo${R}`, pw: "motion-pass-1" };
const BEN = { name: "Ben Motion", handle: `benmo${R}`, pw: "motion-pass-2" };
const PHOTO = path.join(path.dirname(new URL(import.meta.url).pathname), "fixtures", "motion", "motion-photo.jpg");
const T = 20_000;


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



try {
  await check("Ada signs up", signUp(A, ADA));
  await check("Ben signs up on another device", signUp(B, BEN));
  await check("Ada's browser registers its keys with the server", waitForDevice(ADA, A));
  await check("Ben's browser registers its keys with the server", waitForDevice(BEN, B));
  const chatUrl = await openChatWith(A, BEN);
  await B.goto(chatUrl);
  await composer(B).waitFor({ timeout: T });

  await check("Ada sends a motion photo, and both bubbles carry the motion mark", (async () => {
    await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(PHOTO);
    await A.getByRole("button", { name: "Send photo", exact: true }).click();
    await A.locator("[data-motion-mark]").first().waitFor({ timeout: 30_000 });
    // Ada isn't one of Ben's contacts yet: her photo waits for a tap until Ben accepts the chat (Settings → Storage and data).
    await B.locator("[data-request-panel]").getByRole("button", { name: "Accept", exact: true }).click();
    await B.locator("[data-motion-mark]").first().waitFor({ timeout: 30_000 });
  })());
  await shot(B, "motion-bubble.png");
  await shot(A, "motion-bubble-ada.png");
  await check("the server's copy keeps the photo but not the clip in the clear", (async () => {
    const rows = await withDb(async (db) => db.all("SELECT m.json FROM messages m JOIN chats c ON c.id = m.chat_id WHERE m.chat_id = ?", chatUrl.split("/chats/")[1]));
    const photo = rows.map((r) => JSON.parse(r.json)).find((m) => m.kind === "image");
    if (!photo) throw new Error("no photo");
    if (photo.meta?.motionClip !== undefined) throw new Error("the clip's address is in the clear");
  })());
  await check("Ben opens it, and the clip plays over the photo once", (async () => {
    await B.locator("[data-photo]").last().click();
    await B.locator("[data-motion-clip]").waitFor({ timeout: T });
    // A clip of under two seconds: it is seen playing, or has played and handed back to the photo.
    await B.waitForFunction(() => {
      const v = document.querySelector("[data-motion-clip]");
      return !!v && (v.getAttribute("data-motion-clip") === "playing" || (v.getAttribute("data-motion-clip") === "done" && v.readyState >= 2));
    }, null, { timeout: T });
    await B.locator("[data-motion-clip=done]").waitFor({ timeout: T });
  })());
  await check("the Motion button plays it again", (async () => {
    await B.getByRole("button", { name: "Play motion", exact: true }).click();
    await B.waitForFunction(() => {
      const v = document.querySelector("[data-motion-clip]");
      return !!v && v.getAttribute("data-motion-clip") !== "done" && !v.paused;
    }, null, { timeout: T, polling: 50 });
  })());
  await shot(B, "motion-viewer.png");
  log(errors.length === 0, "no uncaught errors on either page", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
  console.log(failures === 0 ? "MOTION PASS" : `MOTION ${failures} FAILED`);
  process.exitCode = failures ? 1 : 0;
}
