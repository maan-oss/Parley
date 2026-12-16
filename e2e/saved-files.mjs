// Files in Message yourself. Ann keeps a photo and a document from her chat with Ben in her Files view (Save to my files
// from the message menu), then adds a file of her own from the Files view, and deletes it again. Her second device, a phone,
// lists the same files live and after a reload, and its delete reaches the first device. Ben has no Message yourself yet:
// saving Ben's photo creates it. Every list counts its files, and the sizes add up to the total on each screen. Ann isn't
// Ben's contact, so in his message request her photo waits for a tap and says why. Then Manage storage on Ann's first
// device: the bar splits what it keeps by kind, Duplicates finds the document she sent twice and keeps one copy, Biggest
// files lists everything largest first with its chat and date, and Remove old media takes off a file that is old (made
// to look a year and more) while her saved files stay. The server's storage holds no file name, no words and no bytes of
// a file in clear. Needs PARLEY_URL (default port 3100) and DATABASE_URL, the test server's database.
import { chromium } from "playwright-core";
import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";
import { blobKeys, storedFinds } from "./support/stored.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "saved-files");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Files", handle: `annf${R}`, pw: "files-pass-1" };
const BEN = { name: "Ben Files", handle: `benf${R}`, pw: "files-pass-2" };
const T = 30_000;

// Words that must never reach the server in readable form: the names and the contents of the files.
const DOC_NAME = `files-doc-marker-${R}.txt`;
const DOC_WORDS = `files-body-marker-${R}`;
const ADD_NAME = `files-added-marker-${R}.txt`;
const ADD_WORDS = `files-added-body-${R}`;
const CHAT_WORDS = `files-chat-marker-${R}`;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0].slice(0, 300)));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Retries fn until it returns a truthy value (or throws) within ms; throws the last outcome when time runs out.
async function until(label, fn, ms = T) {
  const end = Date.now() + ms;
  let last = null;
  while (Date.now() < end) {
    try {
      const v = await fn();
      if (v) return v;
      last = v;
    } catch (e) {
      last = e;
    }
    await sleep(250);
  }
  throw new Error(`${label} (last: ${String(last?.message ?? last).slice(0, 160)})`);
}

const desk = { viewport: { width: 1280, height: 820 } };
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const A = await (await browser.newContext(desk)).newPage(); // Ann, first device
const B = await (await browser.newContext(phone)).newPage(); // Ann, second device: a phone
const C = await (await browser.newContext(desk)).newPage(); // Ben
const pageErrors = [];
const consoleErrors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) {
  p.on("pageerror", (e) => pageErrors.push(`${n}: ${e.message}`));
  p.on("console", (m) => {
    if (m.type() === "error") consoleErrors.push(`${n}: ${m.text()}`.slice(0, 300));
  });
}

// The files the test saves and adds. The document's size is the file's size on disk.
const docPath = path.join(OUT, DOC_NAME);
fs.writeFileSync(docPath, `${DOC_WORDS}\n`.repeat(160));
const addPath = path.join(OUT, ADD_NAME);
fs.writeFileSync(addPath, `${ADD_WORDS}\n`.repeat(40));
const DOC_SIZE = fs.statSync(docPath).size;
const ADD_SIZE = fs.statSync(addPath).size;

const composer = (page) => page.getByLabel("Message", { exact: true });
const thread = (page) => page.locator("section[aria-label^='Chat with']").first();
const filesButton = (page) => thread(page).getByRole("button", { name: "Files", exact: true });
const filesDialog = (page) => page.getByRole("dialog", { name: "Files", exact: true });

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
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

async function signIn(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.waitForURL("**/chats", { timeout: T });
}

async function send(page, text) {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await thread(page).getByText(text, { exact: false }).first().waitFor({ timeout: T });
}

// The server writes a device's keys when its browser starts the app. Waits until the database lists n devices for this
// person, and until this browser has saved its own registration (kv "registered"), so a message sealed next reaches it.
async function devicesOf(handle) {
  return withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", handle)).n);
}
async function waitForDevices(who, n, page) {
  await until(`${who.name} has ${n} devices`, async () => (await devicesOf(who.handle)) >= n, 30_000);
  await until(`${who.name}'s browser saved its registration`, () =>
    page.evaluate(() => new Promise((resolve) => {
      const req = indexedDB.open("parley-e2e", 1);
      req.onerror = () => resolve(false);
      req.onsuccess = () => {
        const r = req.result.transaction("kv", "readonly").objectStore("kv").get("registered");
        r.onsuccess = () => resolve(!!r.result);
        r.onerror = () => resolve(false);
      };
    })).catch(() => false), 30_000);
}

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(page).waitFor({ timeout: T });
  return page.url();
}

// A PNG made in the page: a solid colour with a bright square.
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

// The Files sheet, and what it lists: each row's id, size in bytes and title, and the total the list reports.
// A click made before the page has finished loading does nothing, so the button is pressed again until the sheet opens.
async function openFiles(page) {
  await until("the Files sheet opens", async () => {
    if (await filesDialog(page).count()) return true;
    await filesButton(page).click({ timeout: 5000 }).catch(() => {});
    return filesDialog(page).waitFor({ timeout: 3000 }).then(() => true, () => false);
  }, 60_000);
}
async function rowsOf(page) {
  return filesDialog(page).locator("li[data-saved-file]").evaluateAll((els) =>
    els.map((el) => ({ id: el.getAttribute("data-saved-file"), size: Number(el.getAttribute("data-size-bytes")), text: el.innerText })),
  );
}
async function totalOf(page) {
  return Number(await filesDialog(page).locator("ul[data-saved-files]").getAttribute("data-total-bytes"));
}
async function waitRows(page, label, count) {
  return until(`${label}: ${count} files`, async () => {
    const rows = await rowsOf(page);
    return rows.length === count && rows.every((r) => r.size > 0) ? rows : null;
  });
}
// Saved from another chat, the message's own menu is opened by a right click and its item chosen.
async function saveFromMenu(page, target) {
  await target.click({ button: "right" });
  await page.getByRole("menu").last().waitFor({ timeout: 5000 }).catch(() => {});
  if (!(await page.getByRole("menuitem", { name: "Save to my files", exact: true }).isVisible().catch(() => false))) await page.getByRole("menuitem", { name: "More", exact: true }).click().catch(() => {});
  await page.getByRole("menuitem", { name: "Save to my files", exact: true }).click();
}

// What the server has stored, as text and bytes, for the leak check (the same reading as e2e/encrypt.mjs).
const R2_MODE = (process.env.PARLEY_BLOB_STORE ?? "disk").trim().toLowerCase() === "r2";
const BLOB_ROOT = process.env.PARLEY_BLOB_DIR?.trim() || path.join(process.cwd(), "data", "blobs");
let s3;
async function blobBytes(key) {
  if (R2_MODE) {
    s3 ??= new S3Client({ region: "auto", endpoint: process.env.R2_ENDPOINT, credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY } });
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

try {
  // ===== 1. Ann on her first device, with Message yourself =====
  await check("Ann signs up on the first device", signUp(A, ANN));
  await check("Ann opens Message yourself", (async () => {
    await A.goto(`${BASE}/new/chat`);
    await A.getByText("Notes and reminders for yourself", { exact: true }).click();
    await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
    await composer(A).waitFor({ timeout: T });
  })());
  const selfUrl = A.url();
  await check("Ann's first device registers its keys", waitForDevices(ANN, 1, A));

  // ===== 2. Ben signs up, with no Message yourself yet =====
  await check("Ben signs up", signUp(C, BEN));
  await check("Ben's browser registers its keys", waitForDevices(BEN, 1, C));

  // ===== 3. Ann's second device (a phone) signs in; her first device declines to share earlier messages (there are none) =====
  await check("Ann signs in on the phone, which registers its keys", (async () => {
    await signIn(B, ANN);
    await waitForDevices(ANN, 2, B);
  })());
  // The new device offers to bring the earlier messages here first (history-share.tsx, EarlierOffer); once it is told to,
  // the first device is asked.
  await B.getByRole("dialog", { name: "Bring your earlier chats here?" }).getByRole("button", { name: "Bring them here", exact: true }).click({ timeout: T });
  await check("the first device is asked to share earlier messages, and declines", (async () => {
    await A.getByRole("heading", { name: "Share earlier messages with this device?", exact: true }).waitFor({ timeout: T });
    await A.getByRole("button", { name: "Not now", exact: true }).click();
  })());

  // ===== 4. Ann sends Ben a photo and a document, and a line of text =====
  const directUrl = await openChatWith(A, BEN);
  const photo = await makePng(A, "photo.png");
  let photoId = null;
  await check("Ann sends Ben a photo and a document", (async () => {
    await send(A, CHAT_WORDS);
    await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(photo);
    const editor = A.getByRole("dialog", { name: "Edit photo" });
    await editor.waitFor({ timeout: T });
    await editor.getByRole("button", { name: "Send photo", exact: true }).click();
    await editor.waitFor({ state: "detached", timeout: T });
    await A.locator('input[type=file][accept=".pdf,.doc,.docx,.txt,.xlsx,.pptx,.zip"]').first().setInputFiles(docPath);
    await thread(A).getByText(DOC_NAME, { exact: false }).first().waitFor({ timeout: T });
    const img = A.locator("img[src^='/media/']").last();
    await img.waitFor({ state: "visible", timeout: T });
    photoId = ((await img.getAttribute("src")) ?? "").split("/media/")[1]?.split(/[?#]/)[0] ?? null;
  })());
  await check("Ben receives the photo and the document", (async () => {
    await C.goto(directUrl);
    await composer(C).waitFor({ timeout: T });
    await thread(C).getByText(DOC_NAME, { exact: false }).first().waitFor({ timeout: T });
  })());
  // Ann isn't Ben's contact (the chat is his message request), so her photo doesn't load by itself: it waits, blurred,
  // and says why. A tap loads it.
  await check("in Ben's message request, Ann's photo waits for a tap and says she isn't one of his contacts", (async () => {
    const wait = C.locator('[data-media-placeholder][aria-label="Load photo"]').last();
    await wait.waitFor({ timeout: T });
    await C.waitForTimeout(1500);
    if (await thread(C).locator("img[src^='/media/']").count()) throw new Error("a photo loaded by itself");
    const why = (await wait.locator("[data-media-why]").innerText()).trim();
    if (why !== "Not one of your contacts") throw new Error(`the placeholder says "${why}"`);
    await shot(C, "0-request-photo-waits.png");
    await wait.click();
    await C.locator("img[src^='/media/']").last().waitFor({ state: "visible", timeout: T });
  })());

  // ===== 5. Ann saves both from the message menu, in her chat with Ben =====
  await check("Ann saves the photo to her files from its menu", (async () => {
    await saveFromMenu(A, A.locator("img[src^='/media/']").last());
    await A.getByText("Saved to my files", { exact: true }).first().waitFor({ timeout: T });
  })());
  await check("Ann saves the document to her files from its menu", saveFromMenu(A, thread(A).getByText(DOC_NAME, { exact: false }).first()));
  // Both copies are on the server before the page is left: the next step loads Message yourself afresh.
  const selfChatId = selfUrl.split("/chats/")[1]?.split(/[?#]/)[0];
  await check("the server has both saved copies", until("two saved copies on the server", async () =>
    Number((await withDb(async (db) => db.one("SELECT COUNT(*) AS n FROM messages WHERE chat_id = ?", selfChatId))).n) >= 2, T));

  // ===== 6. Her Files view on the first device: two files, sizes that add up =====
  await A.goto(selfUrl);
  await composer(A).waitFor({ timeout: T });
  await openFiles(A);
  let rowsA = [];
  await check("Ann's Files lists the photo and the document", (async () => {
    rowsA = await waitRows(A, "Ann's Files", 2);
  })());
  await check("the document's size is the file's size on disk", (async () => {
    const doc = rowsA.find((r) => r.text.includes(DOC_NAME));
    if (!doc) throw new Error(`no row for ${DOC_NAME}`);
    if (doc.size !== DOC_SIZE) throw new Error(`${doc.size} bytes, expected ${DOC_SIZE}`);
  })());
  log(rowsA.reduce((n, r) => n + r.size, 0) === (await totalOf(A)), "the sizes add up to the total on Ann's first device", `${rowsA.map((r) => r.size).join(" + ")} = ${await totalOf(A)}`);
  log((await filesDialog(A).innerText()).includes("2 files"), "the list reports two files");
  await shot(A, "1-files-first-device.png");

  // ===== 7. Ann adds a file from the Files view, then deletes it from its menu =====
  await check("Ann adds a file from the Files view", (async () => {
    await filesDialog(A).locator("input[type=file]").setInputFiles(addPath);
    await waitRows(A, "after Add file", 3);
    const added = (await rowsOf(A)).find((r) => r.text.includes(ADD_NAME));
    if (!added || added.size !== ADD_SIZE) throw new Error(`added row ${added ? added.size : "missing"}, expected ${ADD_SIZE}`);
  })());
  await check("Ann deletes the added file from its menu, after the delete confirmation", (async () => {
    await filesDialog(A).locator("li[data-saved-file]").filter({ hasText: ADD_NAME }).click({ button: "right" });
    await A.getByRole("menuitem", { name: "Delete", exact: true }).click();
    await A.getByRole("button", { name: "Delete for me", exact: true }).click();
    await waitRows(A, "after delete", 2);
  })());

  // ===== 8. The phone lists the same files, live and after a reload; the delete reached it too =====
  await check("the phone opens its Message yourself and lists the same two files", (async () => {
    await B.goto(selfUrl);
    await composer(B).waitFor({ timeout: T });
    await openFiles(B);
    await waitRows(B, "the phone's Files", 2);
  })());
  let rowsB = [];
  await check("the phone's Files shows the document at its size", (async () => {
    rowsB = await rowsOf(B);
    const doc = rowsB.find((r) => r.text.includes(DOC_NAME));
    if (!doc || doc.size !== DOC_SIZE) throw new Error(`${doc ? doc.size : "no row"} bytes, expected ${DOC_SIZE}`);
  })());
  log(JSON.stringify(rowsB.map((r) => r.id).sort()) === JSON.stringify(rowsA.map((r) => r.id).sort()), "the phone and the first device list the same files");
  log(rowsB.reduce((n, r) => n + r.size, 0) === (await totalOf(B)), "the sizes add up to the total on the phone", `${rowsB.map((r) => r.size).join(" + ")} = ${await totalOf(B)}`);
  await B.reload();
  await composer(B).waitFor({ timeout: T });
  await check("after a reload the phone still lists the two files", (async () => {
    await openFiles(B);
    await waitRows(B, "the phone's Files after reload", 2);
  })());
  const phoneFits = await B.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  log(phoneFits, "no sideways scroll on the phone's Files screen");
  await shot(B, "2-files-phone.png");

  // ===== 9. Ben, with no Message yourself yet, saves the photo: the chat is created for him =====
  await check("Ben saves the photo to his files, and his Message yourself is created", (async () => {
    await saveFromMenu(C, C.locator("img[src^='/media/']").last());
    await C.getByText("Saved to my files", { exact: true }).first().waitFor({ timeout: T });
  })());
  await check("Ben's Message yourself lists the photo, with its size", (async () => {
    await C.goto(`${BASE}/chats`);
    await C.getByText("Message yourself", { exact: true }).first().click();
    await C.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
    await composer(C).waitFor({ timeout: T });
    await openFiles(C);
    const rows = await waitRows(C, "Ben's Files", 1);
    if (!rows[0].text) throw new Error("empty row");
  })());
  await shot(C, "3-files-ben.png");

  // ===== 10. Manage storage on Ann's first device =====
  // Ann sends the same document to Ben a second time: a new upload of the same bytes, so this device keeps two copies,
  // each sealed under its own key.
  await check("Ann sends the same document to Ben again", (async () => {
    await A.goto(directUrl);
    await composer(A).waitFor({ timeout: T });
    const before = await thread(A).getByText(DOC_NAME, { exact: false }).count();
    await A.locator('input[type=file][accept=".pdf,.doc,.docx,.txt,.xlsx,.pptx,.zip"]').first().setInputFiles(docPath);
    await until("the second copy is in the chat", async () => (await thread(A).getByText(DOC_NAME, { exact: false }).count()) > before);
    await until("both copies are uploaded", async () => (await thread(A).locator(`a[download="${DOC_NAME}"][href^="/media/"]`).count()) >= 2);
  })());
  await check("the storage bar splits what this device keeps by kind: photos and documents", (async () => {
    await A.goto(`${BASE}/settings/manage-storage`);
    const bar = A.locator("[data-storage-bar]");
    await bar.waitFor({ timeout: T });
    const kinds = await bar.locator("[data-bar-kind]").evaluateAll((els) => els.map((e) => e.getAttribute("data-bar-kind")));
    if (!kinds.includes("photo") || !kinds.includes("document")) throw new Error(`parts: ${JSON.stringify(kinds)}`);
    const label = (await bar.getAttribute("aria-label")) ?? "";
    if (!/Photos/.test(label) || !/Documents/.test(label)) throw new Error(label);
  })());
  await shot(A, "4-storage-overview.png");
  await check("Duplicates finds the document kept twice, and the space one copy would free", (async () => {
    const row = A.locator("[data-dupes-summary]");
    await until("the copies are compared", async () => (await row.getAttribute("data-dupes-summary")) === "1", 60_000);
    const text = await row.innerText();
    if (!/1 extra copy · .+ to free/.test(text)) throw new Error(text);
  })());
  await check("the Duplicates page shows the two copies with one picked to keep, and Keep one, delete the rest frees the other", (async () => {
    await A.getByRole("link", { name: /^Duplicates/ }).click();
    await A.waitForURL(/view=dupes/, { timeout: T });
    const group = A.locator('[data-dupe-group="2"]');
    await group.waitFor({ timeout: T });
    const keep = await group.locator('[role=radio][aria-checked="true"]').count();
    if (keep !== 1) throw new Error(`${keep} copies picked to keep`);
    const places = await group.innerText();
    if (!/20\d\d/.test(places)) throw new Error(`no dates under the copies: ${places.replace(/\s+/g, " ")}`);
    await shot(A, "5-duplicates.png");
    await group.getByRole("button", { name: "Keep one, delete the rest", exact: true }).click();
    await A.getByText(/^Freed /).first().waitFor({ timeout: T });
    await A.getByText("No duplicates on this device", { exact: true }).waitFor({ timeout: T });
  })());
  await check("back on Manage storage, Duplicates finds none", (async () => {
    await A.goto(`${BASE}/settings/manage-storage`);
    await until("no duplicates left", async () => (await A.locator("[data-dupes-summary]").getAttribute("data-dupes-summary")) === "0");
  })());
  await check("Biggest files lists every file on this device largest first, each with its chat and date", (async () => {
    await A.goto(`${BASE}/settings/manage-storage?view=biggest`);
    const rows = A.locator("[data-biggest-files] [data-storage-item]");
    await rows.first().waitFor({ timeout: T });
    const list = await rows.evaluateAll((els) => els.map((e) => ({ size: Number(e.getAttribute("data-size-bytes")), text: e.innerText })));
    if (list.length < 2) throw new Error(`${list.length} rows`);
    if (!list.every((r, i) => i === 0 || list[i - 1].size >= r.size)) throw new Error(`not largest first: ${list.map((r) => r.size).join(", ")}`);
    if (!list.every((r) => /·/.test(r.text) && /20\d\d/.test(r.text))) throw new Error(`a row without its chat and date: ${JSON.stringify(list.map((r) => r.text))}`);
    if (!list.some((r) => r.text.includes(DOC_NAME))) throw new Error("the document isn't listed");
  })());
  await shot(A, "6-biggest-files.png");

  // Remove old media from this device. A new document to Ben, never saved, is the file that can go; the photo and the
  // document saved in Message yourself stay. Every kept part is made to look 400 days old, then "After 1 year" is picked.
  const OLD_NAME = `files-old-marker-${R}.txt`;
  const oldPath = path.join(OUT, OLD_NAME);
  fs.writeFileSync(oldPath, `old-${R}\n`.repeat(80));
  let oldId = null;
  await check("Ann sends Ben a document she doesn't save", (async () => {
    await A.goto(directUrl);
    await composer(A).waitFor({ timeout: T });
    await A.locator('input[type=file][accept=".pdf,.doc,.docx,.txt,.xlsx,.pptx,.zip"]').first().setInputFiles(oldPath);
    const link = thread(A).locator(`a[download="${OLD_NAME}"][href^="/media/"]`);
    await link.waitFor({ state: "attached", timeout: T });
    oldId = ((await link.getAttribute("href")) ?? "").split("/media/")[1]?.split(/[?#]/)[0] ?? null;
    if (!oldId) throw new Error("no media id for the document");
  })());
  const keptIds = () => A.evaluate(async () => (await (await caches.open("parley-media-v1")).keys()).map((r) => decodeURIComponent(new URL(r.url).pathname.split("/")[2] ?? "")));
  await check("Remove old media from this device, After 1 year: the old document leaves this device, and it says how much went", (async () => {
    await until("the document is kept on this device", async () => (await keptIds()).includes(oldId));
    await A.evaluate(async (days) => {
      const cache = await caches.open("parley-media-v1");
      const then = Date.now() - days * 86_400_000;
      for (const req of await cache.keys()) {
        const url = new URL(req.url);
        if (!url.searchParams.has("t")) continue;
        const res = await cache.match(req);
        url.searchParams.set("t", String(then));
        await cache.delete(req);
        if (res) await cache.put(url.href, res);
      }
    }, 400);
    await A.goto(`${BASE}/settings/storage`);
    await A.getByRole("button", { name: /^Remove old media from this device/ }).click({ timeout: T });
    const sheet = A.getByRole("dialog", { name: "Remove old media from this device" });
    await sheet.waitFor({ timeout: T });
    await shot(A, "7-cleanup-choices.png");
    await Promise.all([
      A.waitForResponse((r) => r.request().method() === "POST" && (r.request().postData() ?? "").includes("mediaCleanup"), { timeout: T }),
      sheet.getByRole("radio", { name: /^After 1 year/ }).click(),
    ]);
    await A.getByText(/^Removed \d+ old files? from this device, freeing /).first().waitFor({ timeout: T });
    const ids = await keptIds();
    if (ids.includes(oldId)) throw new Error("the old document is still on this device");
    if (photoId && !ids.includes(photoId)) throw new Error("the saved photo was removed too");
    const note = await A.locator("[data-cleanup-last]").innerText();
    if (!/removed \d+ files?, freeing/.test(note)) throw new Error(`the note says "${note}"`);
  })());
  await shot(A, "8-cleanup-done.png");
  await check("the old document's message stays in the chat", (async () => {
    await A.goto(directUrl);
    await thread(A).getByText(OLD_NAME, { exact: false }).first().waitFor({ timeout: T });
  })());

  // ===== 11. What the server stores: no file name, no words and no bytes of a file in clear =====
  if (!DB_URL) {
    log(false, "DATABASE_URL is set so the stored data can be checked", "DATABASE_URL is not set");
  } else {
    const leaks = { "the document's name": DOC_NAME, "the document's words": DOC_WORDS, "the added file's name": ADD_NAME, "the added file's words": ADD_WORDS, "the chat's words": CHAT_WORDS };
    const stored = await storedFinds([...Object.values(leaks), "cipher"]);
    log(stored.has("cipher"), "positive control: the stored chat data carries the encrypted copies");
    for (const [label, word] of Object.entries(leaks)) log(!stored.has(word), `the server's storage holds no trace of ${label}`, stored.has(word) ? "FOUND" : "");
    // Every stored file, one at a time: none of them holds the words of the document or of the added file.
    const inFiles = await storedFinds([DOC_WORDS, ADD_WORDS], await blobKeys());
    log(!inFiles.has(DOC_WORDS) && !inFiles.has(ADD_WORDS), "the stored file bytes hold no words of the document or the added file");
    // The photo Ann sent, as the server keeps its bytes: its parts (or the whole file, with no parts), read in order.
    if (!photoId) {
      log(false, "the photo's id is known for the stored-bytes check", "no photo id");
    } else {
      const parts = await withDb(async (db) => db.all("SELECT idx FROM media_parts WHERE media_id = ? ORDER BY idx", photoId));
      const keys = parts.length ? parts.map((p) => `${photoId}.${Number(p.idx)}`) : [photoId];
      const bytes = Buffer.concat((await Promise.all(keys.map((k) => blobBytes(k)))).filter(Boolean));
      log(bytes.length > 0, "the photo's stored bytes are there to check", `${bytes.length} bytes`);
      log(!bytes.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) && !bytes.includes(Buffer.from("JFIF")) && !bytes.includes(Buffer.from("Exif")), "the photo's stored bytes are not a JPEG in clear");
    }
  }

  // ===== 12. Errors on the page =====
  log(pageErrors.length === 0, "no uncaught errors on any page", pageErrors.slice(0, 3).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n")[0].slice(0, 300));
  // Diagnostics: where each page is, what it shows, and the errors it raised.
  for (const [n, p] of [["A", A], ["B", B], ["C", C]]) {
    console.log(`  diag ${n} at ${p.url()}`);
    await shot(p, `failure-${n}.png`);
  }
  console.log(`  diag page errors: ${pageErrors.slice(0, 5).join(" | ").slice(0, 800)}`);
  console.log(`  diag console errors: ${consoleErrors.slice(0, 6).join(" | ").slice(0, 1200)}`);
} finally {
  await browser.close();
}
console.log(failures ? `SAVED FILES ${failures} FAILED` : "SAVED FILES PASS");
process.exitCode = failures ? 1 : 0;
