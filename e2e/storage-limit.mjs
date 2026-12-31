// Manage storage → Storage limit (lib/media-room.ts, lib/server/file-supply.ts holdFiles). Ada sends Ben four photos. On Ben's
// device they are made to look old, and one is starred. The bytes of one have left the server, so only the two of them have it.
// A limit under what is there asks first, and says what it would free. Then: the starred one stays; the one that had left the
// server is back on it before it goes from here; each that went is held on the server for good (the expiry sweep passes it by);
// and tapped in the chat, one comes back. Offline, or if the server won't answer, nothing goes. Needs PARLEY_URL, DATABASE_URL,
// and the server's blob store reachable from here.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createJiti } from "jiti";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
if (!DB_URL) throw new Error("DATABASE_URL must be set");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "storage-limit");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Limit", handle: `adali${R}`, pw: "supply-Pass-1" };
const BEN = { name: "Ben Limit", handle: `benli${R}`, pw: "supply-Pass-2" };
const T = 20_000;

const jiti = createJiti(import.meta.url, { alias: { "@": path.resolve(path.dirname(new URL(import.meta.url).pathname), "..") } });
const supply = await jiti.import("../lib/server/file-supply.ts");
const blobs = await jiti.import("../lib/server/blobs.ts");
const chunks = await jiti.import("../lib/e2e/chunks.ts");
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
const ctxA = await browser.newContext(desk);
let A = await ctxA.newPage();
const B = await (await browser.newContext(desk)).newPage();
const errors = [];
const watch = (n, p) => p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
watch("A", A);
watch("B", B);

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

async function greyPng(page, w, h, name) {
  const dataUrl = await page.evaluate(([w, h, name]) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, name.includes("2") ? "#7a4f6c" : name.includes("3") ? "#3f7a5c" : name.includes("4") ? "#8c6a2f" : "#5a6f8c");
    g.addColorStop(1, "#c9a36b");
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    return c.toDataURL("image/png");
  }, [w, h, name]);
  const file = path.join(OUT, name);
  fs.writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));
  return file;
}

// The photo in the chat has opened: its picture has a size.
const photoShown = (page) =>
  page.waitForFunction(() => {
    const img = document.querySelector('button[aria-label="Open photo"] img');
    return !!img && img.complete && img.naturalWidth > 0;
  }, null, { timeout: 40_000 });

try {
  await check("Ada signs up", signUp(A, ADA));
  await check("Ben signs up", signUp(B, BEN));
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await A.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  // Ben starts a chat with Ada too, so she is a contact and her photos load by themselves.
  await B.goto(`${BASE}/new/chat`);
  await B.getByPlaceholder("Name or username").fill(ADA.handle);
  await B.locator(`button:has-text("${ADA.name}")`).first().click();
  await B.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T });

  for (const n of [1, 2, 3, 4]) {
    await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(await greyPng(A, 900, 600, `photo${n}.png`));
    await A.locator("[data-tray-id] button").first().click({ timeout: 15000 });
    const editor = A.getByRole("dialog", { name: "Edit photo" });
    await editor.waitFor({ timeout: T });
    await editor.getByRole("button", { name: "Send photo", exact: true }).click();
    await editor.waitFor({ state: "detached", timeout: T });
    await check(`Ben sees photo ${n}`, B.waitForFunction((n) => [...document.querySelectorAll('button[aria-label="Open photo"] img')].filter((i) => i.complete && i.naturalWidth > 0).length >= n, n, { timeout: 40_000 }));
  }
  const adaId = await withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", ADA.handle)).id);
  // The files of the four messages, by what Ben's device has of them.
  const kept = await B.evaluate(async () => { const out = new Set(); for (const name of (await caches.keys()).filter((n) => n.startsWith("parley-media"))) for (const req of await (await caches.open(name)).keys()) out.add(new URL(req.url).pathname.split("/")[2]); return [...out]; });
  const ids = (await withDb((db) => db.all("SELECT id FROM media WHERE owner_id = ? AND purpose = 'message' ORDER BY created_at", adaId))).map((r) => r.id).filter((id) => kept.includes(id));
  log(ids.length === 4, "four files on the server", String(ids.length));
  const row = (id) => withDb((db) => db.one("SELECT gone_at, held_at FROM media WHERE id = ?", id));
  // The third is starred.
  await B.locator('button[aria-label="Open photo"]').nth(2).click({ button: "right" });
  await B.getByRole("menuitem", { name: "Star", exact: true }).click();
  await B.waitForTimeout(1200);
  // The first has left the server; Ada is away, so only this device can send it back.
  await A.close();
  await withDb((db) => db.run("UPDATE media SET created_at = 0, read_at = 0 WHERE id = ?", ids[0]));
  await supply.expireFiles(Date.now(), 10_000, Date.now() - 1000);
  log(Number((await row(ids[0])).gone_at) > 0, "one's bytes have left the server");

  // On this device they were kept long ago, each a day apart, the first longest.
  const age = () => B.evaluate(async (ids) => {
    for (const name of (await caches.keys()).filter((n) => n.startsWith("parley-media"))) {
      const cache = await caches.open(name);
      for (const req of await cache.keys()) {
        const u = new URL(req.url);
        const i = ids.findIndex((id) => u.pathname.startsWith(`/__parley-media/${id}/`));
        if (i < 0) continue;
        const res = await cache.match(req);
        await cache.delete(req);
        u.searchParams.set("t", String(Date.now() - (60 - i) * 86_400_000));
        await cache.put(u.pathname + u.search, res);
      }
    }
  }, ids);
  const here = () => B.evaluate(async (ids) => {
    const out = new Set();
    for (const name of (await caches.keys()).filter((n) => n.startsWith("parley-media"))) for (const req of await (await caches.open(name)).keys()) for (const [i, id] of ids.entries()) if (new URL(req.url).pathname.startsWith(`/__parley-media/${id}/`)) out.add(i + 1);
    return [...out].sort().join("");
  }, ids);
  await age();
  log((await here()) === "1234", "Ben's device has all four", await here());

  await B.goto(`${BASE}/settings/manage-storage`);
  const card = B.locator("[data-storage-limit]");
  await card.waitFor({ timeout: T });
  log((await card.getAttribute("data-storage-limit")) === "0" && (await card.locator("[data-storage-limit-value]").innerText()) === "No limit", "there is no limit to begin with");
  await shot(B, "1-none.png");
  const slider = card.getByRole("slider");
  await slider.focus();
  await B.keyboard.press("ArrowLeft"); await B.keyboard.press("ArrowLeft"); await B.keyboard.press("ArrowLeft");
  await B.waitForTimeout(500);
  log(Number(await card.getAttribute("data-storage-limit")) === 16 * 1024 ** 3, "moved, it is the limit at once: nothing here is over it", await card.getAttribute("data-storage-limit"));
  await shot(B, "2-limit.png");
  log((await here()) === "1234", "and nothing goes");

  // The slider's lowest is 1 GB; a test's photos are smaller, so the limit is set as the slider would set one of a few KB.
  const key = await B.evaluate(() => Object.keys(localStorage).find((k) => k.startsWith("parley.mediaLimit")));
  const set = (n) => B.evaluate(([k, n]) => localStorage.setItem(k, String(n)), [key, n]);
  // The server doesn't answer: nothing goes.
  await set(1000);
  await B.route("**/*", (r) => (r.request().method() === "POST" ? r.abort() : r.continue()));
  await B.reload(); await B.waitForTimeout(19_000);
  log((await here()) === "1234", "over the limit, but the server can't be asked: nothing goes", await here());
  await B.unroute("**/*");
  await B.reload();
  for (let i = 0; i < 60 && (await here()) !== "3"; i++) await B.waitForTimeout(500);
  log((await here()) === "3", "over the limit, all but the starred one go by themselves", await here());
  const first = await row(ids[0]);
  log(first.gone_at === null && (await blobs.readBlob(blobs.blobKey(ids[0], 0))) !== null, "the one that had left the server was sent back before it went");
  const held = await Promise.all([0, 1, 3].map((i) => row(ids[i])));
  log(held.every((h) => Number(h.held_at) > 0) && (await row(ids[2])).held_at === null, "those that went are the server's to keep; the starred one isn't");
  await withDb((db) => db.run("UPDATE media SET created_at = 0, read_at = 0 WHERE owner_id = ? AND id <> ?", adaId, ids[2]));
  await supply.expireFiles(Date.now(), 10_000, Date.now() - 1000);
  log((await Promise.all([0, 1, 3].map((i) => row(ids[i])))).every((h) => h.gone_at === null), "and never leave it, however long nobody opens them");
  await shot(B, "3-after.png");

  // Tapped in the chat, one comes back.
  await set(0);
  await B.goto(`${BASE}/chats`);
  await B.locator(`a:has-text("${ADA.name}")`).first().click();
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await B.waitForTimeout(1500);
  await shot(B, "4-chat.png");
  log((await here()) === "3", "in the chat they wait for a tap", await here());
  await B.getByText(/^\d+ KB$/).last().click();
  for (let i = 0; i < 40 && !(await here()).includes("4"); i++) await B.waitForTimeout(500);
  log((await here()).includes("4"), "tapped, a photo comes back", await here());
  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err?.message ?? err).split("\n")[0].slice(0, 300));
  await shot(B, "fail-b.png");
} finally {
  await browser.close();
  await pg.close().catch(() => {});
}
console.log(failures ? `${failures} FAILED` : "ALL PASS");
process.exit(failures ? 1 : 0);
