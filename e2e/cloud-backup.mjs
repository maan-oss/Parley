// Chat backup, end to end (lib/e2e/cloud-backup.ts, lib/server/cloud-backup.ts). Ann chats with Ben: texts both ways, a photo
// and a document, and a group with a sealed name. She turns on backup in Settings → Chats → Chat backup with a recovery key (shown
// once, then two of its groups typed back) and it backs up. What the server stores for it holds no text, no group name and no file
// key in clear. Backing up again replaces the backup and its stored parts. Then every Ann device goes away, and Ben writes to the
// group and to Ann. On a brand-new phone with no other Ann device online, Ann signs in and is offered the restore: a typo and a
// wrong key are refused with clear words, and the right key (typed with spaces) brings the texts, the group's name, the photo and
// the document back, and the group message Ben sent after the backup opens too (its group session was in the backup). Turning
// backup off deletes it from the server. Then Cy protects a backup with a passkey (Chrome's virtual authenticator with PRF),
// becomes a new phone in the same tab (signed out, storage cleared, the passkey kept as a synced one would be), says Not now to
// the offer, and restores from Settings with one tap on the passkey.
//
// Needs PARLEY_URL, DATABASE_URL and PARLEY_BLOB_DIR (or the R2 settings) as the other suites. Screenshots go to OUT.
import { chromium } from "playwright-core";
import { createHash, randomInt } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";
import { blobBytes } from "./support/stored.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "cloud-backup");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ANN = { name: "Ann Backup", handle: `annbk${R}`, pw: "backup-Pass-1" };
const BEN = { name: "Ben Backup", handle: `benbk${R}`, pw: "backup-Pass-2" };
const CY = { name: "Cy Passkey", handle: `cybk${R}`, pw: "backup-Pass-3" };
const T = 30_000;

const DIRECT = `Meet at the old library ${TAG}`;
const REPLY = `Bring the green umbrella ${TAG}`;
const GROUP_NAME = `Hill walkers ${TAG}`;
const GROUP_TEXT = `Saturday at seven sharp ${TAG}`;
const GROUP_REPLY = `I will bring tea ${TAG}`;
const LATE_GROUP = `Sent after the backup ${TAG}`;
const LATE_DIRECT = `Direct after the backup ${TAG}`;
const DOC_NAME = `trail-notes-${TAG}.txt`;
const DOC_WORDS = `trail notes body ${TAG}`;
const CY_TEXT = `Passkey protected words ${TAG}`;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n").filter((l) => l.trim()).slice(0, 4).join(" | ").slice(0, 600)));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Fails with a message if a browser call doesn't answer in time, rather than waiting out the whole run.
const withTimeout = (p, ms, what) =>
  Promise.race([p, new Promise((_, reject) => setTimeout(() => reject(new Error(`${what} did not finish in ${ms / 1000} s`)), ms))]);
async function until(label, fn, ms = T) {
  const end = Date.now() + ms;
  let last;
  while (Date.now() < end) {
    try {
      const v = await fn();
      if (v) return v;
    } catch (err) {
      last = err;
    }
    await sleep(250);
  }
  throw new Error(`${label} timed out${last ? `: ${last.message}` : ""}`);
}

// A recovery key that passes the check digits, so it is refused as a wrong key rather than a typo (lib/e2e/cloud-backup-crypto.ts).
function validKey() {
  let body = "";
  for (let i = 0; i < 60; i++) body += String(randomInt(10));
  const n = createHash("sha256").update(`parley/recovery-key/v1/${body}`).digest().readUInt32BE(0) % 10_000;
  return body + String(n).padStart(4, "0");
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
const watch = (name, page) => page.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
watch("A", A);
watch("B", B);

const composer = (page) => page.getByLabel("Message", { exact: true });
const thread = (page) => page.locator("section[aria-label^='Chat with']").first();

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

async function signIn(page, who) {
  // Straight after a sign-out and a cleared origin the page may reload itself once (its service worker has gone), which
  // cuts a navigation short; it is simply made again.
  for (let i = 0; ; i++) {
    try {
      await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
      await page.goto(`${BASE}/welcome`);
      break;
    } catch (err) {
      if (i >= 2 || !/ERR_ABORTED|interrupted by another navigation/.test(String(err?.message))) throw err;
      await page.waitForTimeout(1000);
    }
  }
  await page.getByRole("button", { name: "Sign in", exact: true }).waitFor(); // sign in is the first screen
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

async function devicesOf(handle) {
  return withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", handle)).n);
}

// Waits until this browser has registered its keys, so a message sealed next reaches it.
async function waitRegistered(who, page, n = 1) {
  await until(`${who.name} has ${n} device(s)`, async () => (await devicesOf(who.handle)) >= n);
  await until(`${who.name}'s browser saved its registration`, () =>
    page.evaluate(() => new Promise((resolve) => {
      const req = indexedDB.open("parley-e2e", 1);
      req.onerror = () => resolve(false);
      req.onsuccess = () => {
        const r = req.result.transaction("kv", "readonly").objectStore("kv").get("registered");
        r.onsuccess = () => resolve(!!r.result);
        r.onerror = () => resolve(false);
      };
    })).catch(() => false),
  );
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
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(page).waitFor({ timeout: T });
  return page.url();
}

async function makePng(page, name) {
  const dataUrl = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 320;
    c.height = 200;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#0f766e";
    ctx.fillRect(0, 0, 320, 200);
    ctx.fillStyle = "#fde047";
    ctx.fillRect(40, 40, 240, 120);
    return c.toDataURL("image/png");
  });
  const file = path.join(OUT, name);
  fs.writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));
  return file;
}

// Every entry of one of this browser's encryption stores, with byte arrays as base64.
function storeEntries(page, store) {
  return page.evaluate((store) => new Promise((resolve, reject) => {
    const req = indexedDB.open("parley-e2e", 1);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const out = [];
      const tx = req.result.transaction(store, "readonly");
      const cursor = tx.objectStore(store).openCursor();
      const b64 = (u8) => btoa(String.fromCharCode(...u8));
      cursor.onsuccess = () => {
        const c = cursor.result;
        if (!c) return;
        const v = c.value;
        out.push([String(c.key), v && v.key instanceof Uint8Array ? { ...v, key: b64(v.key), prefix: v.prefix ? b64(v.prefix) : undefined } : v]);
        c.continue();
      };
      tx.oncomplete = () => resolve(out);
    };
  }), store);
}

const backupDialog = (page, name) => page.getByRole("dialog", { name, exact: true }).or(page.getByRole("alertdialog", { name, exact: true }));

// Settings → Chats → Chat backup. A click that lands before the page's scripts are running does nothing, so the page is
// loaded and checked until its header shows.
async function openBackupPage(page) {
  await page.goto(`${BASE}/settings/chat-backup`);
  await page.getByRole("heading", { name: "Chat backup", exact: true }).waitFor({ timeout: T });
}

async function backupRows(handle) {
  return withDb((db) => db.all("SELECT b.* FROM backups b JOIN users u ON u.id = b.user_id WHERE u.handle = ? ORDER BY b.created_at", handle));
}

const partKey = (id, n) => `bk-${id}.${n}`;

try {
  // ===== 1. Ann and Ben chat: texts, a photo, a document and a group =====
  await check("Ann and Ben sign up", (async () => {
    await signUp(A, ANN);
    await signUp(B, BEN);
    await waitRegistered(ANN, A);
    await waitRegistered(BEN, B);
  })());
  const directUrl = await openChatWith(A, BEN);
  const docPath = path.join(OUT, DOC_NAME);
  fs.writeFileSync(docPath, `${DOC_WORDS}\n`.repeat(40));
  await check("Ann and Ben write to each other", (async () => {
    await send(A, DIRECT);
    await B.goto(directUrl);
    await thread(B).getByText(DIRECT, { exact: false }).first().waitFor({ timeout: T });
    await send(B, REPLY);
    await thread(A).getByText(REPLY, { exact: false }).first().waitFor({ timeout: T });
  })());
  await check("Ann sends Ben a photo and a document", (async () => {
    const photo = await makePng(A, "photo.png");
    await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(photo);
    // A photo waits in the message box; a tap on it opens the editor.
    await A.locator("[data-tray-id] button").first().click({ timeout: 15000 });
    const editor = A.getByRole("dialog", { name: "Edit photo" });
    await editor.waitFor({ timeout: T });
    await editor.getByRole("button", { name: "Send photo", exact: true }).click();
    await editor.waitFor({ state: "detached", timeout: T });
    await A.locator('input[type=file][accept=".pdf,.doc,.docx,.txt,.xlsx,.pptx,.zip"]').first().setInputFiles(docPath);
    await thread(A).getByText(DOC_NAME, { exact: false }).first().waitFor({ timeout: T });
    await A.locator("[data-outgoing]").first().waitFor({ state: "detached", timeout: T }).catch(() => {});
    await thread(B).getByText(DOC_NAME, { exact: false }).first().waitFor({ timeout: T });
  })());
  let groupUrl = "";
  await check("Ann makes a group with Ben, and both write in it", (async () => {
    groupUrl = await newGroup(A, GROUP_NAME, [BEN]);
    await send(A, GROUP_TEXT);
    await B.goto(groupUrl);
    await thread(B).getByText(GROUP_TEXT, { exact: false }).first().waitFor({ timeout: T });
    await send(B, GROUP_REPLY);
    await thread(A).getByText(GROUP_REPLY, { exact: false }).first().waitFor({ timeout: T });
  })());

  // The secrets that must never be in the server's copy of the backup: each file's key and the group's key, as this browser keeps them.
  const mediaKeys = (await storeEntries(A, "media")).map(([, v]) => v.key).filter(Boolean);
  const groupKeys = (await storeEntries(A, "plain")).filter(([k]) => k.startsWith("group:")).map(([, v]) => v.meta.key);
  log(mediaKeys.length >= 2 && groupKeys.length === 1, "Ann's browser holds the files' keys and the group's key", `${mediaKeys.length} file keys, ${groupKeys.length} group key`);

  // ===== 2. Ann turns on backup with a recovery key =====
  let recoveryKey = "";
  await check("Chat backup shows in Settings → Chats, off", (async () => {
    await A.goto(`${BASE}/settings/chats`);
    await A.getByRole("link", { name: /Chat backup/ }).first().waitFor({ timeout: T });
    await A.getByRole("link", { name: /Chat backup/ }).first().click();
    await A.waitForURL("**/settings/chat-backup", { timeout: T });
    await A.getByRole("heading", { name: "Back up your chats", exact: true }).waitFor({ timeout: T });
    await shot(A, "a-off.png");
  })());
  await check("turning it on asks how to protect it, and shows a 64-digit recovery key once", (async () => {
    await until("the protect sheet opens", async () => {
      await A.getByRole("button", { name: "Turn on backup", exact: true }).click({ timeout: 5000 });
      return backupDialog(A, "Protect your backup").waitFor({ timeout: 3000 }).then(() => true, () => false);
    });
    await shot(A, "a-protect-choose.png");
    await backupDialog(A, "Protect your backup").getByRole("radio", { name: /64-digit recovery key/ }).click();
    await backupDialog(A, "Protect your backup").getByRole("button", { name: "Continue", exact: true }).click();
    const plate = backupDialog(A, "Your recovery key").getByRole("group", { name: /Recovery key/ });
    await plate.waitFor({ timeout: T });
    const groups = await plate.locator("li span:last-child").allInnerTexts();
    recoveryKey = groups.join("");
    if (!/^[0-9]{64}$/.test(recoveryKey)) throw new Error(`the key read back is ${recoveryKey}`);
    await shot(A, "a-key.png");
  })());
  await check("confirming the wrong groups is refused, the right ones turn backup on and it backs up", (async () => {
    const keyDialog = backupDialog(A, "Your recovery key");
    await keyDialog.getByRole("button", { name: "I’ve saved it", exact: true }).click();
    const confirm = backupDialog(A, "Confirm your key");
    await confirm.waitFor({ timeout: T });
    const body = await confirm.getByText(/Type groups/).innerText();
    const [, a, b] = /groups (\d+) and (\d+)/.exec(body) ?? [];
    const group = (n) => recoveryKey.slice((Number(n) - 1) * 4, Number(n) * 4);
    const wrong = group(a) === "0000" ? "1111" : "0000";
    await confirm.getByLabel(`Group ${a}`, { exact: true }).fill(wrong);
    await confirm.getByLabel(`Group ${b}`, { exact: true }).fill(group(b));
    await confirm.getByRole("button", { name: "Turn on backup", exact: true }).click();
    await confirm.getByText(/doesn’t match your key/).waitFor({ timeout: T });
    await shot(A, "a-confirm-wrong.png");
    await confirm.getByLabel(`Group ${a}`, { exact: true }).fill(group(a));
    await confirm.getByRole("button", { name: "Turn on backup", exact: true }).click();
    await A.getByRole("heading", { name: "Your chats are backed up", exact: true }).waitFor({ timeout: 60_000 });
    await A.locator("[data-backup-last]").getByText(/ · /).waitFor({ timeout: T });
    await shot(A, "a-on.png");
  })());

  let first = null;
  await check("the server keeps one finished backup, protected by a key, with its parts stored", (async () => {
    const rows = await backupRows(ANN.handle);
    first = rows.find((r) => r.state === "complete");
    if (rows.length !== 1 || !first) throw new Error(`${rows.length} rows, states ${rows.map((r) => r.state).join(",")}`);
    if (first.mode !== "key" || first.prf_id !== null || Number(first.version) !== 1) throw new Error(`mode ${first.mode}, version ${first.version}`);
    for (let n = 0; n < Number(first.parts); n++) if (!(await blobBytes(partKey(first.id, n)))) throw new Error(`part ${n} is missing`);
  })());

  await check("the stored backup holds no text, group name, document name or file key in clear", (async () => {
    const needles = [DIRECT, REPLY, GROUP_NAME, GROUP_TEXT, GROUP_REPLY, DOC_NAME, DOC_WORDS, ...mediaKeys, ...groupKeys, recoveryKey];
    const raw = [...mediaKeys, ...groupKeys].map((k) => Buffer.from(k, "base64").toString("latin1"));
    const found = [];
    for (let n = 0; n < Number(first.parts); n++) {
      const bytes = (await blobBytes(partKey(first.id, n))).toString("latin1");
      for (const s of [...needles, ...raw]) if (bytes.includes(s)) found.push(s.slice(0, 24));
    }
    const rows = await withDb(async (db) => [
      ...(await db.all("SELECT * FROM backups WHERE id = ?", first.id)),
      ...(await db.all("SELECT * FROM backup_parts WHERE backup_id = ?", first.id)),
      ...(await db.all("SELECT s.* FROM backup_settings s JOIN users u ON u.id = s.user_id WHERE u.handle = ?", ANN.handle)),
    ]);
    const text = JSON.stringify(rows);
    for (const s of needles) if (text.includes(s)) found.push(s.slice(0, 24));
    if (found.length) throw new Error(`found in clear: ${found.join(", ")}`);
  })());

  await check("another account can't read Ann's backup", (async () => {
    const status = await B.evaluate(async (id) => (await fetch(`/api/backup/${id}/parts/0`, { cache: "no-store" })).status, first.id);
    if (status !== 404) throw new Error(`status ${status}`);
  })());

  await check("the frequency can be changed", (async () => {
    await A.getByRole("button", { name: /Back up automatically/ }).click();
    const picker = A.getByRole("menu", { name: "Back up automatically" });
    await picker.waitFor({ timeout: T });
    await shot(A, "a-frequency.png");
    await picker.getByRole("menuitemradio", { name: /Weekly/ }).click();
    await until("the setting is saved as weekly", async () => (await withDb((db) => db.one("SELECT s.frequency FROM backup_settings s JOIN users u ON u.id = s.user_id WHERE u.handle = ?", ANN.handle)))?.frequency === "weekly");
    await A.getByRole("button", { name: /Back up automatically/ }).getByText("Weekly", { exact: true }).waitFor({ timeout: T });
  })());

  let second = null;
  await check("Back up now replaces the backup, and the old one's parts are deleted", (async () => {
    await A.getByRole("button", { name: "Back up now", exact: true }).click();
    await until("a second backup finishes", async () => {
      const rows = await backupRows(ANN.handle);
      second = rows.find((r) => r.state === "complete" && r.id !== first.id) ?? null;
      return second && rows.length === 1;
    }, 60_000);
    for (let n = 0; n < Number(first.parts); n++) if (await blobBytes(partKey(first.id, n))) throw new Error(`the old part ${n} is still stored`);
    if (!(await blobBytes(partKey(second.id, 0)))) throw new Error("the new backup's first part isn't stored");
  })());

  await check("an automatic backup runs while Parley is open, once one is due", (async () => {
    await A.getByRole("button", { name: /Back up automatically/ }).click();
    await A.getByRole("menu", { name: "Back up automatically" }).getByRole("menuitemradio", { name: /Daily/ }).click();
    await until("the setting is saved as daily", async () => (await withDb((db) => db.one("SELECT s.frequency FROM backup_settings s JOIN users u ON u.id = s.user_id WHERE u.handle = ?", ANN.handle)))?.frequency === "daily");
    // The server's backup made two days ago, so a daily one is due; the app is opened again, as after a night away.
    await withDb((db) => db.run("UPDATE backups SET completed_at = completed_at - ? WHERE id = ?", 2 * 86_400_000, second.id));
    await A.goto(`${BASE}/chats`);
    await until("an automatic backup finishes", async () => {
      const rows = await backupRows(ANN.handle);
      const third = rows.find((r) => r.state === "complete" && r.id !== second.id);
      if (third) second = third;
      return !!third && rows.length === 1;
    }, 90_000);
  })());

  // ===== 3. Every Ann device goes away; Ben writes after the backup =====
  await ctxA.close();
  await check("Ben writes to the group and to Ann after the backup, with no Ann device online", (async () => {
    await B.goto(groupUrl);
    await send(B, LATE_GROUP);
    await B.goto(directUrl);
    await send(B, LATE_DIRECT);
  })());

  // ===== 4. A brand-new phone =====
  const ctxN = await browser.newContext(phone);
  const N = await ctxN.newPage();
  watch("N", N);
  const offer = backupDialog(N, "Restore your chats");
  await check("Ann signs in on a new phone and is offered her backup at once", (async () => {
    await signIn(N, ANN);
    await offer.waitFor({ timeout: T });
    await offer.getByText(/Backup from/).waitFor({ timeout: T });
    await shot(N, "n-offer.png");
  })());
  await check("the group's name can't be read here before the restore", (async () => {
    // The chat list behind the offer has loaded (Ben's chat shows by his name, which isn't sealed), and the group is "Group".
    await N.getByText(BEN.name, { exact: false }).first().waitFor({ state: "attached", timeout: T });
    await N.getByText("Group", { exact: true }).first().waitFor({ state: "attached", timeout: T });
    if ((await N.getByText(GROUP_NAME, { exact: false }).count()) !== 0) throw new Error("the name shows already");
  })());
  await check("a key with a typo is refused before anything is downloaded", (async () => {
    const typo = recoveryKey.slice(0, 30) + ((Number(recoveryKey[30]) + 3) % 10) + recoveryKey.slice(31);
    await offer.locator("textarea").fill(typo);
    await offer.getByRole("button", { name: "Restore", exact: true }).click();
    await offer.getByText("One of the digits is wrong. Check the key group by group.", { exact: true }).waitFor({ timeout: T });
    await shot(N, "n-typo.png");
  })());
  await check("a wrong key is refused with a clear message", (async () => {
    await offer.locator("textarea").fill(validKey());
    await offer.getByRole("button", { name: "Restore", exact: true }).click();
    await offer.getByText(/That key doesn’t open this backup/).waitFor({ timeout: T });
    await shot(N, "n-wrong.png");
  })());
  await check("the right key, typed with spaces, restores the chats", (async () => {
    await offer.locator("textarea").fill(recoveryKey.match(/.{4}/g).join(" "));
    await offer.getByRole("button", { name: "Restore", exact: true }).click();
    await backupDialog(N, "Chats restored").getByText(/came back from your backup/).waitFor({ timeout: 60_000 });
    await shot(N, "n-restored.png");
    await backupDialog(N, "Chats restored").getByRole("button", { name: "Done", exact: true }).click();
  })());
  await check("the group's name shows in the chat list", (async () => {
    await N.goto(`${BASE}/chats`);
    await N.getByText(GROUP_NAME, { exact: false }).first().waitFor({ timeout: T });
  })());
  await check("the direct chat shows its texts again", (async () => {
    await N.goto(directUrl);
    await thread(N).getByText(DIRECT, { exact: false }).first().waitFor({ timeout: T });
    await thread(N).getByText(REPLY, { exact: false }).first().waitFor({ timeout: T });
    await shot(N, "n-direct.png");
  })());
  await check("the photo opens", (async () => {
    const img = N.locator("img[src^='/media/']").last();
    await img.waitFor({ state: "visible", timeout: T });
    await until("the photo decodes", () => img.evaluate((el) => el.complete && el.naturalWidth > 0));
  })());
  await check("the document opens", (async () => {
    await thread(N).getByText(DOC_NAME, { exact: false }).first().waitFor({ timeout: T });
    const link = N.locator('a[download][href^="/media/"]').last();
    await link.waitFor({ state: "attached", timeout: T });
    const href = await link.getAttribute("href");
    const text = await until("the document reads back", () => N.evaluate(async (href) => {
      const res = await fetch(href, { cache: "no-store", credentials: "same-origin" });
      return res.ok ? await res.text() : null;
    }, href));
    if (!text.includes(DOC_WORDS)) throw new Error("the document's words aren't in it");
  })());
  await check("the group shows its texts, and Ben's message from after the backup opens too", (async () => {
    await N.goto(groupUrl);
    await thread(N).getByText(GROUP_TEXT, { exact: false }).first().waitFor({ timeout: T });
    await thread(N).getByText(GROUP_REPLY, { exact: false }).first().waitFor({ timeout: T });
    await thread(N).getByText(LATE_GROUP, { exact: false }).first().waitFor({ timeout: T });
    await shot(N, "n-group.png");
  })());
  await check("the new phone makes the backups from now on, though the lost one is still signed in", (async () => {
    const devices = await withDb((db) => db.all("SELECT d.id FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ? ORDER BY d.created_at", ANN.handle));
    if (devices.length !== 2) throw new Error(`${devices.length} Ann devices`);
    const settings = await withDb((db) => db.one("SELECT s.device_id FROM backup_settings s JOIN users u ON u.id = s.user_id WHERE u.handle = ?", ANN.handle));
    if (settings?.device_id !== devices[1].id) throw new Error(`the backups are made by ${settings?.device_id}, not the new phone ${devices[1].id}`);
    await openBackupPage(N);
    await N.getByRole("button", { name: "Back up now", exact: true }).waitFor({ timeout: T });
    if (await N.getByText(/makes your backups/).count()) throw new Error("the page says another device makes them");
    await shot(N, "n-backup-page.png");
  })());

  // ===== 5. Turning backup off =====
  await check("turning backup off deletes it from the server", (async () => {
    const before = await backupRows(ANN.handle);
    await N.getByRole("button", { name: /Turn off backup/ }).click();
    const confirm = backupDialog(N, "Turn off chat backup?");
    await confirm.waitFor({ timeout: T });
    await shot(N, "n-turn-off.png");
    await confirm.getByRole("button", { name: "Turn off", exact: true }).click();
    await N.getByRole("heading", { name: "Back up your chats", exact: true }).waitFor({ timeout: T });
    await until("no backup rows are left", async () => (await backupRows(ANN.handle)).length === 0);
    const settings = await withDb((db) => db.one("SELECT 1 AS x FROM backup_settings s JOIN users u ON u.id = s.user_id WHERE u.handle = ?", ANN.handle));
    if (settings) throw new Error("its settings are still there");
    for (const row of before) for (let n = 0; n < Number(row.parts); n++) if (await blobBytes(partKey(row.id, n))) throw new Error(`part ${n} is still stored`);
  })());
  await ctxN.close();

  // ===== 6. A passkey (WebAuthn PRF) =====
  const ctxP = await browser.newContext(phone);
  const P = await ctxP.newPage();
  watch("P", P);
  const cdp = await ctxP.newCDPSession(P);
  await cdp.send("WebAuthn.enable", { enableUI: false });
  const { authenticatorId } = await cdp.send("WebAuthn.addVirtualAuthenticator", {
    options: { protocol: "ctap2", transport: "internal", hasResidentKey: true, hasUserVerification: true, isUserVerified: true, automaticPresenceSimulation: true, hasPrf: true },
  });
  await check("Cy signs up and writes to Ben", (async () => {
    await signUp(P, CY);
    await waitRegistered(CY, P);
    await openChatWith(P, BEN);
    await send(P, CY_TEXT);
  })());
  const cyChat = P.url();
  await check("Cy protects a backup with a passkey, and it backs up", (async () => {
    await openBackupPage(P);
    await until("the protect sheet opens", async () => {
      await P.getByRole("button", { name: "Turn on backup", exact: true }).click({ timeout: 5000 });
      return backupDialog(P, "Protect your backup").waitFor({ timeout: 3000 }).then(() => true, () => false);
    });
    const sheet = backupDialog(P, "Protect your backup");
    await sheet.getByRole("radio", { name: /Passkey/ }).click();
    await sheet.getByRole("button", { name: "Continue", exact: true }).click();
    await P.getByRole("heading", { name: "Your chats are backed up", exact: true }).waitFor({ timeout: 60_000 });
    await P.getByText("Protected with a passkey", { exact: true }).waitFor({ timeout: T });
    await shot(P, "p-on.png");
  })());
  await check("the server lists it as protected by that passkey, and keeps no PRF output", (async () => {
    const rows = await backupRows(CY.handle);
    const creds = (await cdp.send("WebAuthn.getCredentials", { authenticatorId })).credentials;
    const ids = creds.map((c) => c.credentialId.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""));
    if (rows.length !== 1 || rows[0].mode !== "passkey" || !ids.includes(rows[0].prf_id)) throw new Error(`rows ${rows.length}, mode ${rows[0]?.mode}, prf ${rows[0]?.prf_id}, creds ${ids.join(",")}`);
    const passkeys = await withDb((db) => db.all("SELECT p.id FROM passkeys p JOIN users u ON u.id = p.user_id WHERE u.handle = ?", CY.handle));
    if (!passkeys.some((p) => p.id === rows[0].prf_id)) throw new Error("the passkey isn't one of Cy's sign-in passkeys");
  })());
  await check("Cy's phone is replaced: signed out, its storage cleared, the passkey kept", (async () => {
    await P.goto(`${BASE}/settings`);
    await P.getByRole("button", { name: "Sign out", exact: true }).click();
    await P.locator('[role="dialog"], [role="alertdialog"]').getByRole("button", { name: "Sign out", exact: true }).click();
    await P.waitForURL("**/welcome", { timeout: T });
    // The page still holds its database connections, and a clear can stall while it does: leave the page first.
    await P.goto("about:blank");
    await withTimeout(cdp.send("Storage.clearDataForOrigin", { origin: new URL(BASE).origin, storageTypes: "all" }), T, "clearing the phone's storage");
    await ctxP.clearCookies();
    await signIn(P, CY);
  })());
  await check("Not now closes the offer, and the chat can't be read yet", (async () => {
    const sheet = backupDialog(P, "Restore your chats");
    await sheet.waitFor({ timeout: T });
    await sheet.getByRole("button", { name: "Restore with passkey", exact: true }).waitFor({ timeout: T });
    await shot(P, "p-offer.png");
    await sheet.getByRole("button", { name: "Not now", exact: true }).click();
    await sheet.waitFor({ state: "detached", timeout: T });
    await P.goto(cyChat);
    await composer(P).waitFor({ timeout: T });
    await sleep(1500);
    if ((await thread(P).getByText(CY_TEXT, { exact: false }).count()) !== 0) throw new Error("the text shows already");
  })());
  await check("Restore from backup in Settings, with one tap on the passkey", (async () => {
    await openBackupPage(P);
    await P.getByRole("button", { name: /Restore from backup/ }).click();
    const sheet = backupDialog(P, "Restore your chats");
    await sheet.getByRole("button", { name: "Restore with passkey", exact: true }).click();
    await backupDialog(P, "Chats restored").getByText(/came back from your backup/).waitFor({ timeout: 60_000 });
    await backupDialog(P, "Chats restored").getByRole("button", { name: "Done", exact: true }).click();
    await P.goto(cyChat);
    await thread(P).getByText(CY_TEXT, { exact: false }).first().waitFor({ timeout: T });
    await shot(P, "p-restored-chat.png");
  })());
  await check("Cy turns backup off", (async () => {
    await openBackupPage(P);
    await P.getByRole("button", { name: /Turn off backup/ }).click();
    await backupDialog(P, "Turn off chat backup?").getByRole("button", { name: "Turn off", exact: true }).click();
    await until("Cy's backup is gone", async () => (await backupRows(CY.handle)).length === 0);
  })());
  await ctxP.close();
} catch (err) {
  log(false, "cloud-backup run", String(err?.message ?? err).split("\n")[0]);
}

log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(failures ? `\n${failures} check(s) failed` : "\nAll chat backup checks passed");
process.exit(failures ? 1 : 0);
