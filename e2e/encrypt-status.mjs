// End-to-end encryption for status updates, across two browsers (Ada and Ben, each a device of its own; they share a chat, so
// they are contacts). Ada posts a text update and a photo update. Ben's Updates screen takes the text live, then the photo, and
// the viewer opens both: the words, and the picture through the service worker. Then the server's own storage is read directly:
// no word of either update, no picture bytes, and no key is in any row or stored file, while positive controls show the sealed
// content and Ben's envelope are there. The server also refuses a plain update it would have to read.
//
// Screenshots go to OUT. The test reads DATABASE_URL (the server's Postgres database) so it can look at what is stored.
import { chromium } from "playwright-core";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";
import { storedFinds } from "./support/stored.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "encrypt-status");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
// Letters only, so the tag can sit inside the words without changing how they read.
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Sealed", handle: `adasl${R}`, pw: "sealed-pass-1" };
const BEN = { name: "Ben Sealed", handle: `bensl${R}`, pw: "sealed-pass-2" };
const T = 25_000;

// The updates' words. Each must never reach the server in readable form.
const TEXT = `Morning sealed ${TAG}`;
const CAPTION = `Lab sealed ${TAG}`;
const WORDS = [TEXT, CAPTION];
// An update the server must refuse: it would be stored in the clear.
const PROBE = `plain update probe ${TAG}`;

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

// The Updates screen's tile for Ada, and the viewer of one person's updates.
const adaTile = (page) => page.getByRole("button", { name: new RegExp(`^${ADA.name}: `) });
const viewer = (page) => page.getByRole("dialog", { name: /’s update$/ });

// Calls the app's commit server action directly with any op, the way a modified browser could.
// The commit action's id is named in the built client code. Node reads it from the chunk files, nested folders included,
// because the page loads only some of them (the chunk that holds the commit action is not among the page's scripts).
function commitActionId() {
  const files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(d, e.name)) : e.name.endsWith(".js") ? [path.join(d, e.name)] : []));
  for (const f of files(path.join(process.env.PARLEY_DIR ?? process.cwd(), ".next/static/chunks"))) {
    const m = /"([0-9a-f]{40,})",\w+\.callServer,void 0,\w+\.findSourceMapURL,"commit"\)/.exec(fs.readFileSync(f, "utf8"));
    if (m) return m[1];
  }
  throw new Error("no server action commit in the built chunks");
}

async function rawCommit(page, op) {
  const id = commitActionId();
  return page.evaluate(async ({ id, op }) => {
    const res = await fetch(location.href, {
      method: "POST",
      headers: { "Next-Action": id, Accept: "text/x-component", "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify([op, "e2e-raw"]),
    });
    return await res.text();
  }, { id, op });
}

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
  await page.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  return page.url();
}

// The server writes a device's keys when its browser starts the app. Wait until the database lists the device, and until the
// browser has saved its registration, so an update sealed next reaches it.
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

// A PNG made in the page: a solid colour with a bright square, so the picture is recognisable on screen.
async function makePng(page, name) {
  const dataUrl = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 320;
    c.height = 200;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#1d4ed8";
    ctx.fillRect(0, 0, 320, 200);
    ctx.fillStyle = "#fde047";
    ctx.fillRect(40, 40, 240, 120);
    return c.toDataURL("image/png");
  });
  const file = path.join(OUT, name);
  fs.writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));
  return file;
}

// The bytes of uploads are blobs (lib/server/blobs.ts), not rows: files under PARLEY_BLOB_DIR, or objects in the R2 bucket
// when PARLEY_BLOB_STORE=r2. The test reads the blobs the database names, from whichever store is set (as encrypt.mjs does).
const R2_MODE = (process.env.PARLEY_BLOB_STORE ?? "disk").trim().toLowerCase() === "r2";
const BLOB_ROOT = process.env.PARLEY_BLOB_DIR?.trim() || path.join(process.cwd(), "data", "blobs");
let s3;
async function blobBytes(key) {
  if (R2_MODE) {
    s3 ??= new S3Client({
      region: "auto",
      endpoint: process.env.R2_ENDPOINT,
      credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
    });
    try {
      const res = await s3.send(new GetObjectCommand({ Bucket: process.env.R2_BUCKET, Key: key }));
      return Buffer.from(await res.Body.transformToByteArray());
    } catch (err) {
      if (err.name === "NoSuchKey") return null;
      throw err;
    }
  }
  const file = path.join(BLOB_ROOT, key.slice(0, 2), key);
  return fs.existsSync(file) ? fs.readFileSync(file) : null;
}
// The blobs of the files one person uploaded: a whole file's key when it has no parts, and one key per part. Only Ada's, so
// the check is about this test's photo and not plain files other suites keep (such as profile photos).
async function blobKeysOf(handle) {
  return withDb(async (db) =>
    (await db.all(
      "SELECT m.id AS k FROM media m WHERE m.owner_id = (SELECT id FROM users WHERE handle = ?) AND NOT EXISTS (SELECT 1 FROM media_parts p WHERE p.media_id = m.id) UNION ALL SELECT p.media_id || '.' || p.idx AS k FROM media_parts p JOIN media m ON m.id = p.media_id WHERE m.owner_id = (SELECT id FROM users WHERE handle = ?)",
      handle,
      handle,
    )).map((r) => r.k),
  );
}
async function blobsOf(handle) {
  const out = [];
  for (const key of await blobKeysOf(handle)) {
    const bytes = await blobBytes(key);
    if (bytes) out.push(bytes);
  }
  return out;
}

// Waits until this page's Updates screen shows Ada's card with exactly this label (its name says what the newest update is).
async function showsAda(page, label) {
  await page.getByRole("button", { name: label, exact: true }).waitFor({ timeout: T });
}

try {
  await check("Ada signs up", signUp(A, ADA));
  await check("Ben signs up on another device", signUp(B, BEN));
  await check("Ada's browser registers its keys with the server", waitForDevice(ADA, A));
  await check("Ben's browser registers its keys with the server", waitForDevice(BEN, B));
  // A chat both have said yes to makes them contacts for updates, so Ben may see Ada's.
  const adaBen = await openChatWith(A, BEN);
  for (const [page, url] of [[B, adaBen]]) {
    await page.goto(url);
    await page.getByRole("button", { name: "Accept", exact: true }).click();
    await page.getByRole("button", { name: "Accept", exact: true }).waitFor({ state: "detached", timeout: T });
  }
  await check("Ben's Updates screen is open before Ada posts", B.goto(`${BASE}/updates`));

  // ===== Ada posts a text update; Ben's screen takes it live =====
  await check("Ada posts a text update, and Ben's Updates screen shows it live", (async () => {
    await A.goto(`${BASE}/updates`);
    await A.getByRole("button", { name: "Add to my updates" }).click();
    await A.getByRole("textbox", { name: "Update text", exact: true }).fill(TEXT);
    await A.getByRole("button", { name: "Backgrounds", exact: true }).click();
    // The colour is turned on a slider (status-composer.tsx): Home takes it to the start.
    await A.getByRole("slider", { name: "Colour", exact: true }).focus();
    await A.keyboard.press("Home");
    await A.getByRole("button", { name: "Backgrounds", exact: true }).click();
    await A.getByRole("button", { name: "Share update" }).click();
    await A.getByText("1 update ·", { exact: false }).waitFor({ timeout: T });
    await showsAda(B, `${ADA.name}: ${TEXT}`);
  })());

  // ===== Ada posts a photo update, with a caption; Ben's screen takes it live =====
  const photo = await makePng(A, "sealed-photo.png");
  await check("Ada posts a photo update, and Ben's Updates screen shows it live", (async () => {
    await A.getByRole("button", { name: "Add to my updates" }).click();
    await A.locator('input[type=file][accept^="image/*,"]').setInputFiles(photo);
    await A.getByLabel("Caption", { exact: true }).fill(CAPTION);
    await A.getByRole("button", { name: "Share photo" }).click();
    await A.getByText("2 updates ·", { exact: false }).waitFor({ timeout: T });
    await showsAda(B, `${ADA.name}: photo update, 2 updates`);
  })());

  // ===== Ben opens the updates: the text first, then the photo, which opens through the service worker =====
  await check("Ben's service worker controls the page", (async () => {
    await B.evaluate(() => navigator.serviceWorker.ready);
    if (!(await B.evaluate(() => !!navigator.serviceWorker.controller))) await B.reload();
    await B.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: T });
  })());
  await check("Ben reads the text update, decrypted", (async () => {
    await adaTile(B).click();
    await viewer(B).getByText(TEXT, { exact: false }).first().waitFor({ timeout: T });
  })());
  await check("Ben sees the photo update, decrypted, as an image", (async () => {
    await B.getByRole("button", { name: "Next update" }).click();
    const img = viewer(B).getByRole("img", { name: CAPTION, exact: true });
    await img.waitFor({ state: "visible", timeout: T });
    await B.waitForFunction((el) => el.complete && el.naturalWidth > 0, await img.elementHandle(), { timeout: T });
  })());
  await shot(B, "encrypt-status-ben-photo.png");
  await B.getByRole("button", { name: "Close updates" }).click();
  await viewer(B).waitFor({ state: "detached", timeout: T });

  // ===== After a reload, both updates still open for Ben (the key comes from his envelope) =====
  await check("after a reload Ben still reads both updates", (async () => {
    await B.reload();
    await B.getByText("My updates", { exact: true }).waitFor({ timeout: T });
    await adaTile(B).click();
    await viewer(B).getByText(TEXT, { exact: false }).first().waitFor({ timeout: T });
    await B.getByRole("button", { name: "Next update" }).click();
    const img = viewer(B).getByRole("img", { name: CAPTION, exact: true });
    await img.waitFor({ state: "visible", timeout: T });
    await B.waitForFunction((el) => el.complete && el.naturalWidth > 0, await img.elementHandle(), { timeout: T });
    await B.getByRole("button", { name: "Close updates" }).click();
  })());

  // ===== The server refuses an update it would have to read =====
  const probe = await rawCommit(A, {
    type: "addStatus",
    status: { id: `status-probe-${R}`, userId: "x", kind: "text", body: PROBE, bg: "dusk", createdAt: Date.now(), viewed: true },
  });
  log(probe.includes("e2e.badEnvelope"), "a text update sent without encryption is refused by the server", probe.slice(0, 120).replace(/\s+/g, " "));

  // ===== What the server stores =====
  // Every row, and the files Ada uploaded (her handle is new in each run, so these are this run's).
  const stored = await storedFinds([...WORDS, PROBE], await blobKeysOf(ADA.handle));
  const blobs = await blobsOf(ADA.handle);
  const rows = await withDb(async (db) => db.all("SELECT id, body, cipher, media, poster, meta FROM statuses WHERE user_id = (SELECT id FROM users WHERE handle = ?) ORDER BY created_at", ADA.handle));
  await check("positive control: the stored updates carry sealed content and no words", (async () => {
    if (rows.length !== 2) throw new Error(`${rows.length} updates stored`);
    for (const r of rows) {
      if (typeof r.cipher !== "string" || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(r.cipher)) throw new Error("an update has no sealed content");
      if (r.body !== "") throw new Error("an update keeps body text");
      if (r.meta !== "{}") throw new Error("an update keeps meta in the clear");
    }
  })());
  const envelopes = await withDb(async (db) => db.one("SELECT COUNT(*) AS n FROM status_envelopes e JOIN users u ON u.id = e.user_id WHERE u.handle = ?", BEN.handle));
  log(Number(envelopes.n) >= 2, "positive control: Ben keeps an envelope for each update", `${envelopes.n}`);
  for (const word of [...WORDS, PROBE]) {
    log(!stored.has(word), `the server's storage holds no trace of "${word.slice(0, 18)}…"`, stored.has(word) ? "FOUND" : "");
  }
  const jpeg = Buffer.from([0xff, 0xd8, 0xff]);
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
  log(blobs.length > 0, "the photo's bytes are stored as blobs", `${blobs.length} blob(s)`);
  log(blobs.every((b) => !b.subarray(0, 3).equals(jpeg) && !b.subarray(0, 4).equals(png)), "no stored blob of the photo starts as a JPEG or a PNG (the picture is encrypted)");
  log(blobs.every((b) => !b.includes(Buffer.from("JFIF")) && !b.includes(Buffer.from("Exif")) && !b.includes(Buffer.from("IHDR"))), "no stored blob of the photo has image-file headers in it");
  const media = await withDb(async (db) => db.all("SELECT mime FROM media WHERE owner_id = (SELECT id FROM users WHERE handle = ?)", ADA.handle));
  log(media.length > 0 && media.every((m) => m.mime === "application/octet-stream"), "the photo's file is recorded as opaque bytes", media.map((m) => m.mime).join(", "));

  // ===== Errors on the page =====
  log(errors.length === 0, "no uncaught errors on either page", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
  console.log(failures === 0 ? "STATUS ENCRYPT PASS" : `STATUS ENCRYPT ${failures} FAILED`);
  process.exitCode = failures ? 1 : 0;
}
