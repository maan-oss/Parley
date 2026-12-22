// End-to-end encryption, across three browsers (Ada, Ben and Cy, each a device of its own). A direct chat: Ada's
// text reaches Ben live and after a reload; Ben's reply reaches Ada. A group of three: a message reaches both
// others. An edit reaches Ben. A photo, sent encrypted, shows for Ben through the service worker. Then the server's
// own storage is read directly (the docs table, the messages inside it, and the media table) and must hold none of
// the words or the picture's bytes, while a positive control shows the ciphertext is there.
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
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "encrypt");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Enc", handle: `adae${R}`, pw: "enc-pass-1" };
const BEN = { name: "Ben Enc", handle: `bene${R}`, pw: "enc-pass-2" };
const CY = { name: "Cy Enc", handle: `cye${R}`, pw: "enc-pass-3" };
const GROUP = `Crew ${R}`;
const T = 20_000;

// Words that must never reach the server in readable form. Each is unusual enough that finding it means a leak.
const WORDS = {
  direct: `zebra-marker-${R}`,
  live: `lantern-marker-${R}`,
  reply: `kettle-marker-${R}`,
  group: `harbour-marker-${R}`,
  edited: `orchard-marker-${R}`,
  again: `pebble-marker-${R}`,
  probe: `plain-probe-${R}`,
};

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
const ctxC = await browser.newContext(desk);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const C = await ctxC.newPage();
const pageErrors = [];
const consoleErrors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) {
  p.on("pageerror", (e) => pageErrors.push(`${n}: ${e.message}`));
  p.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(`${n}: ${m.text()}`.slice(0, 300));
  });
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

const composer = (page) => page.getByLabel("Message", { exact: true });
const thread = (page) => page.locator("section[aria-label^='Chat with']").first();

async function send(page, text) {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await thread(page).getByText(text, { exact: false }).first().waitFor({ timeout: T });
}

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

async function signIn(page, who) {
  // Right after a sign-out the app can still be loading the sign-in page on its own, which cuts a first attempt short.
  // Each attempt starts from a full load of the page, and a second try covers that.
  for (let attempt = 1; ; attempt++) {
    try {
      await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
      await page.goto(`${BASE}/welcome`);
      await page.getByLabel("Username", { exact: true }).fill(who.handle);
      await page.getByLabel("Password", { exact: true }).fill(who.pw);
      await page.locator("form button[type=submit]").click();
      await page.waitForURL("**/chats", { timeout: T });
      return;
    } catch (err) {
      if (attempt >= 2) throw err;
      await page.waitForTimeout(1000);
    }
  }
}

// What this browser keeps for encryption: the rows in each of its stores (kv, sessions, plain, media).
async function localStoreRows(page) {
  return page.evaluate(() => new Promise((resolve) => {
    const req = indexedDB.open("parley-e2e", 1);
    // Never creates the database. A missing one holds nothing, and one created empty here would stop the app's own store from
    // getting its object stores (the app opens it at version 1 and expects them to be there already).
    req.onupgradeneeded = () => req.transaction.abort();
    req.onerror = () => resolve(req.error?.name === "AbortError" ? {} : { error: String(req.error) });
    req.onsuccess = () => {
      const db = req.result;
      const names = [...db.objectStoreNames];
      const counts = {};
      // Closed when read: an open connection left here would hold the database for the page's life, and a later delete or
      // version change of it would queue behind it.
      if (names.length === 0) {
        db.close();
        return resolve(counts);
      }
      const tx = db.transaction(names, "readonly");
      let pending = names.length;
      for (const name of names) {
        const r = tx.objectStore(name).count();
        r.onsuccess = () => {
          counts[name] = r.result;
          if (--pending === 0) {
            db.close();
            resolve(counts);
          }
        };
      }
    };
  }));
}

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(page).waitFor({ timeout: T });
  return page.url();
}

async function newGroup(page, name, people) {
  await page.goto(`${BASE}/new/group`);
  for (const who of people) {
    await page.getByPlaceholder("Search people").fill(who.handle);
    await page.getByText(who.name, { exact: false }).first().click();
  }
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByPlaceholder("Group name").fill(name);
  await page.getByRole("button", { name: "Create group" }).click();
  // If the group is not made, say what the page shows instead of a bare timeout.
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T }).catch(async (e) => {
    const shown = (await page.locator("body").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 400);
    throw new Error(`group not created: ${e.message.split("\n")[0]} | page: ${shown}`);
  });
  await composer(page).waitFor({ timeout: T });
  return page.url();
}

// The server writes a device's keys when its browser starts the app. Wait until the database lists n devices for this
// person, and until the browser itself has saved that registration, so a message sent next has a key to be sealed with.
async function devicesOf(handle) {
  if (!DB_URL) return 0;
  return withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", handle)).n);
}
async function waitForDevices(who, n, page) {
  for (let i = 0; i < 150; i++) {
    if ((await devicesOf(who.handle)) >= n) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  const count = await devicesOf(who.handle);
  if (count < n) throw new Error(`${who.name} has ${count} devices, expected ${n}`);
  if (!page) return;
  for (let i = 0; i < 150; i++) {
    // Each read closes its connection, and is capped: an open that waits on a database still being deleted is retried next time.
    const read = page.evaluate(() => new Promise((resolve) => {
      const req = indexedDB.open("parley-e2e", 1);
      // Never creates the database (see localStoreRows): a missing one means the browser has not registered yet.
      req.onupgradeneeded = () => req.transaction.abort();
      req.onerror = () => resolve(false);
      req.onblocked = () => resolve(false);
      req.onsuccess = () => {
        const db = req.result;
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
    })).catch(() => false);
    const cap = new Promise((resolve) => setTimeout(() => resolve(false), 5000));
    const saved = await Promise.race([read, cap]);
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

// What the server has stored, as text and bytes, for the leak check.
// The bytes of uploads are blobs (lib/server/blobs.ts), not rows: files under PARLEY_BLOB_DIR, or objects in the R2 bucket
// when PARLEY_BLOB_STORE=r2. The test reads the blobs the database names, from whichever store is set.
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

// ===== 1. Three people, three devices =====
await check("Ada signs up", signUp(A, ADA));
await check("Ben signs up on another device", signUp(B, BEN));
await check("Cy signs up on a third device", signUp(C, CY));
await check("Ada's browser registers its keys with the server", waitForDevices(ADA, 1, A));
await check("Ben's browser registers its keys with the server", waitForDevices(BEN, 1, B));
await check("Cy's browser registers its keys with the server", waitForDevices(CY, 1, C));

// ===== 2. Direct chat =====
const directUrl = await openChatWith(A, BEN);
await check("Ada sends a text to Ben", send(A, WORDS.direct));
await check("Ben opens the chat and reads Ada's text (after a reload, from the key he was sent)", (async () => {
  await B.goto(directUrl);
  await composer(B).waitFor({ timeout: T });
  await thread(B).getByText(WORDS.direct, { exact: false }).first().waitFor({ timeout: T });
})());
await check("Ben's screen has the text live, with the chat open", (async () => {
  await send(A, WORDS.live);
  await thread(B).getByText(WORDS.live, { exact: false }).first().waitFor({ timeout: T });
})());
await check("Ben replies, and Ada reads it live", (async () => {
  await send(B, WORDS.reply);
  await thread(A).getByText(WORDS.reply, { exact: false }).first().waitFor({ timeout: T });
})());
await shot(A, "1-direct-ada.png");
await shot(B, "1-direct-ben.png");

// ===== 2b. Safety number: the same on both phones =====
async function safetyNumberOn(page, chatUrl) {
  await page.goto(`${chatUrl}/info`);
  await page.getByRole("button", { name: /^Encryption/ }).first().click();
  const dialog = page.getByRole("dialog", { name: "Safety number" });
  await dialog.locator("div[dir=ltr] > span").nth(11).waitFor({ timeout: T });
  const groups = await dialog.locator("div[dir=ltr] > span").allInnerTexts();
  await page.keyboard.press("Escape");
  await dialog.waitFor({ state: "detached", timeout: T }).catch(() => {});
  return groups.join("");
}
let safetyA = "";
let safetyB = "";
await check("Ada's safety number is 60 digits in twelve groups", (async () => {
  safetyA = await safetyNumberOn(A, directUrl);
  if (!/^\d{60}$/.test(safetyA)) throw new Error(`got ${safetyA.length} characters: ${safetyA.slice(0, 20)}`);
})());
await check("Ben's safety number is the same as Ada's", (async () => {
  safetyB = await safetyNumberOn(B, directUrl);
  if (safetyB !== safetyA) throw new Error(`Ada ${safetyA.slice(0, 10)}… Ben ${safetyB.slice(0, 10)}…`);
})());

// ===== 2c. The notice at the top of the chat says so, and opens the safety number =====
await check("the chat opens with the notice: messages and calls are end-to-end encrypted", (async () => {
  await A.goto(directUrl);
  const notice = A.locator("[data-chat-intro]");
  await notice.waitFor({ timeout: T });
  const words = (await notice.innerText()).replace(/\s+/g, " ").trim();
  // A new chat takes the 7-day default timer, so the notice also says so (thread.tsx, intro.disappearing).
  const want = "Messages and calls are end-to-end encrypted. Disappearing after 7 days";
  if (words !== want) throw new Error(words);
  if (/server/i.test(words)) throw new Error("still talks about the server");
})());
await check("tapping the notice opens the chat's safety number, the same digits as Chat info → Encryption", (async () => {
  await A.locator("[data-chat-intro]").click();
  const dialog = A.getByRole("dialog", { name: "Safety number" });
  await dialog.locator("div[dir=ltr] > span").nth(11).waitFor({ timeout: T });
  const digits = (await dialog.locator("div[dir=ltr] > span").allInnerTexts()).join("");
  await shot(A, "2c-notice-safety-number.png");
  await A.keyboard.press("Escape");
  await dialog.waitFor({ state: "detached", timeout: T });
  if (digits !== safetyA) throw new Error(`${digits.slice(0, 10)}… vs ${safetyA.slice(0, 10)}…`);
})());

// ===== 3. Edit =====
await check("Ada edits her text, and Ben sees the edit", (async () => {
  await A.locator("div[id^='m-']").filter({ hasText: WORDS.direct }).first().getByText(WORDS.direct, { exact: false }).click({ button: "right" });
  await A.getByRole("menuitem", { name: "Edit", exact: true }).click();
  await composer(A).fill(WORDS.edited);
  await A.getByRole("button", { name: "Save edit", exact: true }).click();
  await thread(B).getByText(WORDS.edited, { exact: false }).first().waitFor({ timeout: T });
})());

// ===== 4. Group of three =====
const groupUrl = await newGroup(A, GROUP, [BEN, CY]);
await check("Ada sends to the group", send(A, WORDS.group));
// Someone Ada isn't a contact of (Cy; Ben too unless he has answered her) sees the group's safety card first, and chooses Stay.
const stayIfAsked = async (page) => {
  const card = page.locator("[data-safety-card]");
  await Promise.race([card.waitFor({ timeout: T }), composer(page).waitFor({ timeout: T })]);
  if (await card.count()) await card.getByRole("button", { name: "Stay", exact: true }).click();
};
await check("Ben and Cy both read the group text", (async () => {
  await B.goto(groupUrl);
  await C.goto(groupUrl);
  await stayIfAsked(B);
  await stayIfAsked(C);
  await composer(B).waitFor({ timeout: T });
  await composer(C).waitFor({ timeout: T });
  await thread(B).getByText(WORDS.group, { exact: false }).first().waitFor({ timeout: T });
  await thread(C).getByText(WORDS.group, { exact: false }).first().waitFor({ timeout: T });
})());
await shot(C, "2-group-cy.png");

// ===== 5. Photo, encrypted, shown through the service worker =====
const photo = await makePng(A, "photo.png");
await check("Ada sends a photo", (async () => {
  await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(photo);
  // A photo waits in the message box; a tap on it opens the editor.
  await A.locator("[data-tray-id] button").first().click({ timeout: 15000 });
  const editor = A.getByRole("dialog", { name: "Edit photo" });
  await editor.waitFor({ timeout: T });
  await editor.getByRole("button", { name: "Send photo", exact: true }).click();
  await editor.waitFor({ state: "detached", timeout: T });
})());
await check("Ben's device has a service worker controlling the page", (async () => {
  await B.goto(groupUrl);
  await B.evaluate(() => navigator.serviceWorker.ready);
  if (!(await B.evaluate(() => !!navigator.serviceWorker.controller))) await B.reload();
  await B.waitForFunction(() => !!navigator.serviceWorker.controller, null, { timeout: T });
})());
let mediaId = null;
await check("Ben sees the photo, decrypted, as an image", (async () => {
  const img = thread(B).locator("img[src^='/media/']").last();
  await img.waitFor({ state: "visible", timeout: T });
  // Photos in a thread load lazily: a picture away from the screen is not fetched until it is scrolled to, as it would be for a reader.
  await img.scrollIntoViewIfNeeded();
  mediaId = (await img.getAttribute("src")).split("/media/")[1]?.split(/[?#]/)[0] ?? null;
  await B.waitForFunction((el) => el.complete && el.naturalWidth > 0, await img.elementHandle(), { timeout: T });
  const size = await img.evaluate((el) => `${el.naturalWidth}x${el.naturalHeight}`);
  log(size === "320x200", "the photo decodes at its original size", size);
})());
await shot(B, "3-photo-ben.png");

// ===== 6. Sign-out, then sign-in on the same browser =====
await check("Ben signs out, and this browser's keys and read text are gone", (async () => {
  await B.goto(`${BASE}/settings`);
  await B.getByRole("button", { name: "Sign out", exact: true }).click();
  // Signing out asks first (the confirm sheet), so the sheet's own button ends it.
  await B.getByRole("dialog").getByRole("button", { name: "Sign out", exact: true }).click();
  await B.waitForURL("**/welcome", { timeout: T });
  // Sign-out ends by loading the sign-in page in full, after the wipe. The check reads that new page, and waits out a
  // load that is still settling (a read during a navigation finds no page to read from).
  // The wipe finishes before the page leaves, but the server's redirect can show the welcome screen first, so the stores
  // are read until they are empty (or the wait runs out), not once.
  let left = [];
  const end = Date.now() + T;
  for (let i = 0; ; i++) {
    try {
      await B.waitForLoadState("load", { timeout: T });
      const rows = await localStoreRows(B);
      left = Object.entries(rows).filter(([, n]) => n > 0);
      if (left.length === 0 || Date.now() > end) break;
    } catch (err) {
      if (i >= 10 || !/context was destroyed|navigation/i.test(String(err.message))) throw err;
    }
    await B.waitForTimeout(300);
  }
  if (left.length) throw new Error(`still holds ${JSON.stringify(Object.fromEntries(left))}`);
})());
await check("Ben signs in again on the same browser: one device, a new one, registered", (async () => {
  await signIn(B, BEN);
  await waitForDevices(BEN, 1, B);
  const count = await devicesOf(BEN.handle);
  if (count !== 1) throw new Error(`${count} devices`);
})());
await check("a message sent after that sign-in reaches Ben", (async () => {
  await A.goto(directUrl);
  await composer(A).waitFor({ timeout: T });
  await send(A, WORDS.again);
  await B.goto(directUrl);
  await composer(B).waitFor({ timeout: T });
  try {
    await thread(B).getByText(WORDS.again, { exact: false }).first().waitFor({ timeout: T });
  } catch (e) {
    // Diagnostics: what Ben's screen shows, what his store holds, and whether his newest device has a key claimed.
    const text = (await thread(B).innerText().catch(() => "")).replace(/\s+/g, " ");
    console.log(`  diag Ben's thread: ${text.slice(-300)}`);
    console.log(`  diag Ben's store: ${JSON.stringify(await localStoreRows(B))}`);
    if (DB_URL) {
      await withDb(async (db) => {
        const newest = await db.all("SELECT id, user_id FROM e2e_devices ORDER BY created_at DESC LIMIT 3");
        for (const d of newest) {
          const k = await db.one("SELECT COUNT(*) AS n, SUM(CASE WHEN claimed_at IS NOT NULL THEN 1 ELSE 0 END) AS claimed FROM e2e_keys WHERE device_id = ?", d.id);
          console.log(`  diag device ${d.id.slice(0, 6)} owner ${d.user_id.slice(0, 6)}: keys ${k.n}, claimed ${k.claimed}`);
        }
      });
    }
    throw e;
  }
})());

// ===== 6b. The server refuses a text it would have to keep in the clear =====
const directId = directUrl.split("/chats/")[1];
const probe = await rawCommit(A, {
  type: "insert",
  bumpUnread: false,
  message: { id: `probe-${R}`, chatId: directId, senderId: "x", kind: "text", body: WORDS.probe, meta: {}, replyToId: null, forwarded: false, createdAt: Date.now(), ticks: "sending", starred: false, deleted: false, edited: false, reactions: {}, pinnedAt: null },
});
log(probe.includes("e2e.badEnvelope"), "a text sent without encryption is refused by the server", probe.slice(0, 120).replace(/\s+/g, " "));

// ===== 7. What the server stores =====
if (!DB_URL) {
  log(false, "DATABASE_URL is set so the stored data can be checked", "DATABASE_URL is not set");
} else {
  const stored = await storedFinds([...Object.values(WORDS), "cipher"]);
  log(stored.has("cipher"), "positive control: the stored chat data carries the encrypted copies");
  for (const [label, word] of Object.entries(WORDS)) {
    log(!stored.has(word), `the server's storage holds no trace of the ${label} text`, stored.has(word) ? "FOUND" : "");
  }
  const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47]);
  const rows = mediaId ? await withDb(async (db) => db.all("SELECT mime, size FROM media WHERE id = ?", mediaId)) : [];
  log(rows.length === 1, "the photo is stored in the media table");
  if (rows.length === 1) {
    // A photo is stored in parts (lib/e2e/chunks.ts): the media row holds metadata only, and the stored bytes are the part
    // files in order (lib/server/blobs.ts).
    const parts = await withDb(async (db) => db.all("SELECT idx FROM media_parts WHERE media_id = ? ORDER BY idx", mediaId));
    const keys = parts.length ? parts.map((p) => `${mediaId}.${Number(p.idx)}`) : [mediaId];
    const pieces = [];
    for (const key of keys) {
      const piece = await blobBytes(key);
      if (!piece) throw new Error(`the stored photo is missing its blob ${key}`);
      pieces.push(piece);
    }
    const bytes = Buffer.concat(pieces);
    log(!bytes.subarray(0, 4).equals(pngSignature), "the stored photo is not a PNG (it is encrypted)");
    log(rows[0].mime === "application/octet-stream", "the stored photo is recorded as opaque bytes", rows[0].mime);
    const jpeg = Buffer.from([0xff, 0xd8, 0xff]);
    log(!bytes.subarray(0, 3).equals(jpeg), "the stored photo is not a JPEG either");
    log(!bytes.includes(Buffer.from("JFIF")) && !bytes.includes(Buffer.from("Exif")), "the stored photo has no image-file headers in it");
  }
}

// ===== 8. Errors on the page =====
log(pageErrors.length === 0, "no uncaught errors on any page", pageErrors.slice(0, 3).join(" | "));
for (const line of consoleErrors.slice(0, 12)) console.log(`  console ${line}`);

await browser.close();
console.log(failures === 0 ? "ENCRYPT PASS" : `ENCRYPT ${failures} FAILED`);
process.exit(failures === 0 ? 0 : 1);
