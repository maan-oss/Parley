// The everyday gaps closed together (HANDOFF 2.1, 16 November):
// - New chat's Contacts leaves out a message request, and Chat info → Delete contact takes someone off it (and off the server's
//   contact list) until Add to contacts puts them back.
// - Search finds a chat by the person's username, and a message whatever its accents or case.
// - Reply to one photo of an album, from the photo viewer: the quote shows that photo.
// - A second tap on a status heart takes it back.
// - A person with a live update has the story ring round their picture in Chats, new then seen.
// - The service worker's push renewal route saves a replaced subscription for the signed-in account only.
// Needs PARLEY_URL and DATABASE_URL.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "everyday-fixes");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Everyday", handle: `adae${R}`, pw: "everyday-pass-1" };
const BEN = { name: "Ben Everyday", handle: `bene${R}`, pw: "everyday-pass-2" };
const T = 30_000;
const ACCENTED = `Un café crème ${R}`;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra && !ok ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(fn, ms = T) {
  const end = Date.now() + ms;
  let last;
  while (Date.now() < end) {
    last = await fn();
    if (last === true) return;
    await sleep(300);
  }
  throw new Error(typeof last === "string" ? last : "timed out");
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
async function writeTo(page, who, text) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator("button", { hasText: who.name }).first().click({ timeout: T });
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  if (text) await send(page, text);
  return page.url().split("#")[0];
}
async function send(page, text) {
  await page.getByLabel("Message", { exact: true }).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await page.locator("[data-bubble]").filter({ hasText: text }).last().waitFor({ timeout: T });
}
const userId = (handle) => withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle))?.id);
// Whether New chat's Contacts list (not the search results under it) names this person, given a few seconds to be drawn
// from the device's copy and the server's.
async function contactsListed(page, who, expect) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByText("Notes and reminders for yourself", { exact: true }).waitFor({ timeout: T });
  const row = page.locator("ul[role=list] li").filter({ hasText: who.name });
  const end = Date.now() + (expect ? 10_000 : 3_000);
  while (Date.now() < end) {
    if ((await row.count()) > 0 === expect) return expect;
    await sleep(300);
  }
  return (await row.count()) > 0;
}
async function photos(page, count) {
  const urls = await page.evaluate((n) => {
    const out = [];
    for (let i = 0; i < n; i++) {
      const c = document.createElement("canvas");
      c.width = 480;
      c.height = 360;
      const g = c.getContext("2d");
      g.fillStyle = `hsl(${i * 110}, 70%, 55%)`;
      g.fillRect(0, 0, 480, 360);
      g.fillStyle = "#fff";
      g.font = "bold 120px sans-serif";
      g.fillText(String(i + 1), 40, 260);
      out.push(c.toDataURL("image/jpeg", 0.85));
    }
    return out;
  }, count);
  return urls.map((d, i) => {
    const file = path.join(OUT, `photo-${i + 1}.jpg`);
    fs.writeFileSync(file, Buffer.from(d.split(",")[1], "base64"));
    return file;
  });
}

const errors = [];
try {
  const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  const ctxB = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  await ctxA.grantPermissions(["notifications"]);
  await ctxB.grantPermissions(["notifications"]);
  const A = await ctxA.newPage();
  const B = await ctxB.newPage();
  for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
  await signUp(A, ADA);
  await signUp(B, BEN);
  const adaId = await userId(ADA.handle);
  const benId = await userId(BEN.handle);

  // ===== Contacts: a request isn't one; Delete contact; Add to contacts =====
  const chat = await writeTo(B, ADA, `Hello Ada ${R}`);
  const chatPath = new URL(chat).pathname;
  await check("a message request isn't listed under New chat's Contacts", (async () => {
    await until(async () => (await withDb((db) => db.one("SELECT 1 AS x FROM chat_members WHERE user_id = ? AND screen IS NOT NULL", adaId))) ? true : "no request yet");
    if (await contactsListed(A, BEN, false)) throw new Error("Ben is listed");
  })());
  await A.goto(`${BASE}${chatPath}`);
  await A.locator("[data-request-panel]").getByRole("button", { name: "Accept", exact: true }).click();
  await A.locator("[data-request-panel]").waitFor({ state: "detached", timeout: T });
  await check("once accepted, he is", (async () => {
    if (!(await contactsListed(A, BEN, true))) throw new Error("Ben isn't listed");
  })());
  await check("Chat info → Delete contact asks, then takes him off the list and the server's", (async () => {
    await A.goto(`${BASE}${chatPath}/info`);
    await A.getByRole("button", { name: "Delete contact", exact: true }).click();
    await A.locator('[role="dialog"], [role="alertdialog"]').getByRole("button", { name: "Delete contact", exact: true }).click();
    await A.getByText(`Ben removed from your contacts`).waitFor({ timeout: T });
    await until(async () => ((await withDb((db) => db.one("SELECT 1 AS x FROM contact_removals WHERE user_id = ? AND contact_id = ?", adaId, benId))) ? true : "no removal row"));
    if (await contactsListed(A, BEN, false)) throw new Error("Ben is still listed");
  })());
  await check("the chat stays, and Add to contacts puts him back", (async () => {
    await A.goto(`${BASE}${chatPath}/info`);
    await A.getByRole("button", { name: "Add to contacts", exact: true }).click();
    await A.getByText(`Ben added to your contacts`).waitFor({ timeout: T });
    await until(async () => (!(await withDb((db) => db.one("SELECT 1 AS x FROM contact_removals WHERE user_id = ? AND contact_id = ?", adaId, benId))) ? true : "the removal row stayed"));
    if (!(await contactsListed(A, BEN, true))) throw new Error("Ben isn't listed again");
  })());

  // ===== Search: by username, and without accents =====
  await B.goto(`${BASE}${chatPath}`);
  await send(B, ACCENTED);
  await A.goto(`${BASE}/chats`);
  const search = A.getByPlaceholder("Search or start a new chat");
  await check("searching @username finds the chat", (async () => {
    await search.fill(`@${BEN.handle}`);
    await A.locator(`aside a[href="${chatPath}"]`).first().waitFor({ timeout: T });
  })());
  await check("searching without accents or capitals finds the message", (async () => {
    await search.fill(`UN CAFE CREME ${R}`);
    await A.getByText(/café crème/i).first().waitFor({ timeout: T });
  })());
  await search.fill("");

  // ===== Reply to one photo of an album =====
  await A.goto(`${BASE}${chatPath}`);
  await A.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  const files = await photos(A, 3);
  await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(files);
  await A.getByPlaceholder("Add a caption").waitFor({ timeout: T });
  await A.getByRole("button", { name: "Send", exact: true }).last().click();
  await check("Ben replies to the album's second photo from the viewer, and the quote shows that photo", (async () => {
    await B.goto(`${BASE}${chatPath}`);
    const tiles = B.locator('button[aria-label^="Open photo "]');
    await tiles.nth(2).waitFor({ timeout: 60_000 });
    const idOf = (src) => /\/media\/([^/?#]+)/.exec(src ?? "")?.[1] ?? null;
    await tiles.nth(1).click();
    // The photo the viewer opened on: the album's second.
    await B.getByRole("dialog").locator('img[src*="/media/"]').first().waitFor({ timeout: T });
    await sleep(800);
    // The slide in the middle of the screen (its neighbours are drawn beside it, off to the sides).
    const shown = await B.getByRole("dialog").locator('img[src*="/media/"]').evaluateAll((imgs) => {
      const mid = window.innerWidth / 2;
      const by = imgs.map((i) => ({ src: i.getAttribute("src"), d: Math.abs(i.getBoundingClientRect().left + i.getBoundingClientRect().width / 2 - mid) }));
      return by.sort((a, b) => a.d - b.d)[0]?.src ?? null;
    });
    await B.getByRole("button", { name: "Reply", exact: true }).click();
    const replyText = `The second one ${R}`;
    await B.getByLabel("Message", { exact: true }).fill(replyText);
    await B.getByRole("button", { name: "Send", exact: true }).click();
    const bubble = B.locator("[data-bubble]").filter({ hasText: replyText }).last();
    await bubble.waitFor({ timeout: T });
    const quoted = await B.locator("[data-reply]").last().locator("img").getAttribute("src");
    if (!idOf(quoted) || idOf(quoted) !== idOf(shown)) throw new Error(`quote shows ${quoted}, the second photo is ${shown}`);
  })());

  // ===== A status heart, and the story ring in Chats =====
  await B.goto(`${BASE}/updates`);
  await B.getByRole("button", { name: "Add to my updates" }).click();
  await B.getByRole("textbox", { name: "Update text", exact: true }).fill(`Sunny day ${R}`);
  await B.getByRole("button", { name: "Share update" }).click();
  await B.getByText("1 update ·", { exact: false }).waitFor({ timeout: T });
  const ring = () => A.locator(`aside a[href="${chatPath}"] [data-status-ring]`).first();
  await check("Ben's picture in Ada's Chats has the new story ring", (async () => {
    await A.goto(`${BASE}/chats`);
    await until(async () => ((await ring().getAttribute("data-status-ring").catch(() => null)) === "new" ? true : "no new ring"));
  })());
  await check("a heart on his update, then a second tap, takes it back", (async () => {
    await A.goto(`${BASE}/updates?story=${encodeURIComponent(benId)}`);
    const heart = A.getByRole("button", { name: "React with ❤️", exact: true }).last();
    await heart.waitFor({ timeout: T });
    await heart.click();
    await until(async () => ((await withDb((db) => db.one("SELECT emoji FROM status_reactions r JOIN statuses s ON s.id = r.status_id WHERE r.user_id = ? AND s.user_id = ?", adaId, benId)))?.emoji === "❤️" ? true : "no heart"));
    await heart.click();
    await until(async () => (!(await withDb((db) => db.one("SELECT 1 AS x FROM status_reactions r JOIN statuses s ON s.id = r.status_id WHERE r.user_id = ? AND s.user_id = ?", adaId, benId))) ? true : "the heart stayed"));
  })());
  await check("once seen, the ring turns grey", (async () => {
    await A.goto(`${BASE}/chats`);
    await until(async () => ((await ring().getAttribute("data-status-ring").catch(() => null)) === "seen" ? true : "not seen yet"));
  })());
  await A.screenshot({ path: path.join(OUT, "chats-ring.png") });

  // ===== The service worker's push renewal =====
  await check("a renewed subscription is saved for the signed-in account", (async () => {
    const endpoint = `https://fcm.googleapis.com/fcm/send/renew-${R}`;
    const key = (n) => Buffer.from(Array.from({ length: n }, (_, i) => (i * 7 + 3) % 256)).toString("base64url");
    const status = await A.evaluate(async (body) => (await fetch("/api/push/renew", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) })).status, { old: null, endpoint, p256dh: key(65), auth: key(16) });
    if (status !== 204) throw new Error(`answered ${status}`);
    const row = await withDb((db) => db.one("SELECT user_id FROM push_subscriptions WHERE endpoint = ?", endpoint));
    if (row?.user_id !== adaId) throw new Error("not saved for Ada");
    const anon = await (await browser.newContext()).request.post(`${BASE}/api/push/renew`, { data: { endpoint: `${endpoint}-x`, p256dh: key(65), auth: key(16) } });
    if (anon.status() !== 401) throw new Error(`without a session: ${anon.status()}`);
  })());

  log(errors.length === 0, "no uncaught errors on any page", errors.slice(0, 3).join(" | "));
} catch (err) {
  log(false, "stopped", String(err?.message ?? err).split("\n").slice(0, 3).join(" | "));
} finally {
  await browser.close();
  console.log(failed === 0 ? "EVERYDAY FIXES PASS" : `EVERYDAY FIXES ${failed} FAILED`);
  process.exitCode = failed ? 1 : 0;
}
