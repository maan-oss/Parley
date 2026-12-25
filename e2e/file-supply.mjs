// A message's file whose copy on the server has gone, fetched back from a device that kept it (lib/server/file-supply.ts,
// lib/file-supply.ts). Ada sends Ben a photo, and Ben sees it. The upload says it is a message's file, and the server kept
// the hash of each part. The photo is then made to look long unread, and the expiry sweep takes its bytes off the server.
// Ada closes Parley. Ben clears the photo from his device and opens the chat again: the photo shows its blurred preview and
// "Getting this from someone in the chat", and the chat is asked for it. Bytes that aren't the photo's are refused, even from
// someone in the chat. Ada opens Parley again; her device, which kept the photo when she sent it, sends it back, and Ben's
// photo opens by itself. Needs PARLEY_URL, DATABASE_URL, and the server's blob store reachable from here.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createJiti } from "jiti";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
if (!DB_URL) throw new Error("DATABASE_URL must be set");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "file-supply");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Supply", handle: `adasu${R}`, pw: "supply-Pass-1" };
const BEN = { name: "Ben Supply", handle: `bensu${R}`, pw: "supply-Pass-2" };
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
  const dataUrl = await page.evaluate(([w, h]) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, "#5a6f8c");
    g.addColorStop(1, "#c9a36b");
    x.fillStyle = g;
    x.fillRect(0, 0, w, h);
    return c.toDataURL("image/png");
  }, [w, h]);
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

  await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(await greyPng(A, 900, 600, "photo.png"));
  // A photo waits in the message box; a tap on it opens the editor.
  await A.locator("[data-tray-id] button").first().click({ timeout: 15000 });
  const editor = A.getByRole("dialog", { name: "Edit photo" });
  await editor.waitFor({ timeout: T });
  await editor.getByRole("button", { name: "Send photo", exact: true }).click();
  await check("Ben sees Ada's photo", photoShown(B));

  const adaId = await withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", ADA.handle)).id);
  const file = await withDb((db) => db.one("SELECT m.id, m.purpose, c.size, c.parts FROM media m JOIN media_chunks c ON c.media_id = m.id WHERE m.owner_id = ? ORDER BY m.created_at DESC LIMIT 1", adaId));
  log(file?.purpose === "message", "the upload says it is a message's file", String(file?.purpose));
  const hashes = await withDb((db) => db.all("SELECT sha256 FROM media_parts WHERE media_id = ?", file.id));
  log(hashes.length === Number(file.parts) && hashes.every((h) => /^[0-9a-f]{64}$/.test(h.sha256 ?? "")), "the server kept each part's hash");

  // Long unread: the sweep takes its bytes off the server, and keeps its rows.
  await withDb((db) => db.run("UPDATE media SET created_at = 0, read_at = 0 WHERE id = ?", file.id));
  const went = await supply.expireFiles(Date.now(), 10_000, Date.now() - 1000);
  const after = await withDb((db) => db.one("SELECT gone_at FROM media WHERE id = ?", file.id));
  log(went >= 1 && Number(after.gone_at) > 0 && (await blobs.readBlob(blobs.blobKey(file.id, 0))) === null, "the expiry sweep takes the bytes off the server and keeps the rows");
  // Asked straight from the server (the page's own fetch would go through the service worker).
  const res = await B.context().request.get(`${BASE}/media/${file.id}`, { headers: { Range: "bytes=0-99" } });
  const asked = { status: res.status(), gone: res.headers()["x-parley-gone"] ?? null };
  log(asked.status === 202 && asked.gone === "1", "asked for, it says it is gone (not refused, so devices keep their copies)", JSON.stringify(asked));

  // Ada closes Parley. Ben clears the photo from his device, and opens the chat again.
  await A.close();
  const keptHere = await B.evaluate(async (id) => {
    let left = 0;
    for (const name of (await caches.keys()).filter((n) => n.startsWith("parley-media"))) {
      const cache = await caches.open(name);
      for (const req of await cache.keys()) if (new URL(req.url).pathname.startsWith(`/__parley-media/${id}/`)) await cache.delete(req);
      for (const req of await cache.keys()) if (new URL(req.url).pathname.startsWith(`/__parley-media/${id}/`)) left += 1;
    }
    navigator.serviceWorker?.controller?.postMessage({ type: "drop", ids: [id] });
    return left;
  }, file.id);
  log(keptHere === 0, "Ben's device no longer has the photo");
  // The browser's own memory of the picture goes too, as after a restart of the phone.
  const cdp = await B.context().newCDPSession(B);
  await cdp.send("Network.clearBrowserCache");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
  await B.reload();
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await check("Ben's photo shows that it is coming from someone in the chat", B.locator("[data-from-chat]").first().waitFor({ timeout: T }));
  await shot(B, "1-waiting.png");
  const wanted = async () => withDb(async (db) => Number((await db.one("SELECT COUNT(*) AS n FROM media_wanted WHERE media_id = ?", file.id)).n));
  for (let i = 0; i < 20 && (await wanted()) === 0; i++) await B.waitForTimeout(250);
  log((await wanted()) === 1, "the chat is asked for it");

  // Bytes that aren't the photo's are refused, even from someone in the chat.
  const length = chunks.sealedPartBytes(Number(file.size), 0);
  const forged = await B.evaluate(async ([id, length]) => {
    const body = new Uint8Array(length);
    crypto.getRandomValues(body.subarray(0, Math.min(length, 65536)));
    const res = await fetch(`/media/${id}/back/0`, { method: "PUT", headers: { "Content-Type": "application/octet-stream" }, body });
    return { status: res.status, ok: (await res.json()).ok === true };
  }, [file.id, length]);
  log(forged.status === 400 && !forged.ok, "bytes that aren't the photo's are refused", JSON.stringify(forged));

  // Ada opens Parley: her device kept the photo when she sent it, and sends it back. Ben's photo opens by itself.
  A = await ctxA.newPage();
  watch("A", A);
  await A.goto(`${BASE}/chats`);
  await check("once Ada's device is back, Ben's photo opens by itself", photoShown(B));
  await check("and the line about it goes", B.locator("[data-from-chat]").first().waitFor({ state: "detached", timeout: T }));
  await shot(B, "2-back.png");
  const back = await withDb((db) => db.one("SELECT gone_at, read_at FROM media WHERE id = ?", file.id));
  log(back.gone_at === null && Number(back.read_at) > 0 && (await blobs.readBlob(blobs.blobKey(file.id, 0))) !== null, "the file is whole on the server again, and counts as just read");
  log((await wanted()) === 0, "and nobody is waiting for it any more");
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
