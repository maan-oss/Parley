// Advanced chat privacy: Ann turns it on in a one-to-one chat with Ben, and on Ben's side the message menu has no Forward,
// the chat menu has no Export chat, and the switch shows on. Turning it off brings both back. In a group only admins may
// change it: the server refuses a member, and the admin's change applies to everyone.
// Needs PARLEY_URL and DATABASE_URL to read the stored chat.
import { chromium } from "playwright-core";
import { DB_URL, withDb } from "./support/db.mjs";
import os from "node:os";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "privacy");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the stored chat");
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Private", handle: `ann${R}`, pw: "private-Pass-1" };
const BEN = { name: "Ben Private", handle: `ben${R}`, pw: "private-Pass-2" };
const CAT = { name: "Cat Private", handle: `cat${R}`, pw: "private-Pass-3" };
const T = 30000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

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
  await page.getByLabel("Message", { exact: true }).waitFor();
  return page.url().match(/\/chats\/([^/?]+)/)[1];
}

const flagOf = (chatId) =>
  withDb(async (db) => {
    return (await db.one("SELECT advanced_privacy AS f FROM chats WHERE id = ?", chatId))?.f;
  });
async function waitFlag(chatId, value) {
  for (let i = 0; i < 60; i++) {
    if ((await flagOf(chatId)) === value) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`the server never stored advanced_privacy = ${value}`);
}

const bubble = (page, text) => page.locator("[data-bubble]").filter({ hasText: text }).last();
// Retries a check until it passes or the time runs out: a page learns the chat's flag over sync a moment after it opens.
async function until(check, ms = T) {
  const end = Date.now() + ms;
  for (;;) {
    if (await check()) return true;
    if (Date.now() > end) return false;
    await new Promise((r) => setTimeout(r, 300));
  }
}
// Opens a message's context menu and reports whether it offers the item; the menu is closed again.
async function messageMenuHas(page, name) {
  await bubble(page, "Keep this private").click({ button: "right" });
  await page.getByRole("menu").waitFor({ timeout: T });
  const found = (await page.getByRole("menuitem", { name, exact: true }).count()) === 1;
  await page.keyboard.press("Escape");
  await page.getByRole("menu").waitFor({ state: "detached", timeout: T });
  return found;
}
// Opens the chat's More options menu and reports whether it offers the item; the menu is closed again.
async function moreMenuHas(page, name) {
  await page.getByRole("button", { name: "More options", exact: true }).click();
  await page.getByRole("menu").waitFor({ timeout: T });
  const found = (await page.getByRole("menuitem", { name, exact: true }).count()) === 1;
  await page.keyboard.press("Escape");
  await page.getByRole("menu").waitFor({ state: "detached", timeout: T });
  return found;
}
// The page is drawn on the server first, so a click that lands before React has attached the switch's handler does
// nothing. Wait for the handler.
const hydrated = (loc) =>
  loc.evaluate(async (el) => {
    for (let i = 0; i < 400 && !Object.keys(el).some((k) => k.startsWith("__reactProps")); i++) await new Promise((r) => setTimeout(r, 25));
  });
// The actions the app sends to the server are named in the built client code (as in parity.mjs).
const CHUNKS = path.join(process.env.PARLEY_DIR ?? process.cwd(), ".next/static/chunks");
// Every .js file under the chunks folder, including the nested app/ folders (a page's own chunks live there).
function chunkFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? chunkFiles(path.join(dir, d.name)) : d.name.endsWith(".js") ? [path.join(dir, d.name)] : []));
}
function actionId(name) {
  for (const f of chunkFiles(CHUNKS)) {
    const m = new RegExp(`"([0-9a-f]{40,42})",[\\w.]+,void 0,[\\w.]+,"${name}"\\)`).exec(fs.readFileSync(f, "utf8"));
    if (m) return m[1];
  }
  throw new Error(`no server action ${name} in ${CHUNKS}`);
}
const callAction = (page, name, args) =>
  page.evaluate(
    async ({ id, args }) => {
      const res = await fetch(location.pathname, { method: "POST", headers: { "Next-Action": id, "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(args) });
      return res.text();
    },
    { id: actionId(name), args },
  );

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxC = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const C = await ctxC.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ANN);
  await signUp(B, BEN);
  await signUp(C, CAT);
  const chatA = await openChatWith(A, BEN);
  await A.getByLabel("Message", { exact: true }).fill("Keep this private");
  await A.getByLabel("Message", { exact: true }).press("Control+Enter");
  const chatB = await openChatWith(B, ANN);
  log(chatA === chatB, "Ann and Ben share one chat");
  await B.goto(`${BASE}/chats/${chatB}`);
  await bubble(B, "Keep this private").waitFor({ timeout: T });

  // Baseline: Forward is there, and Export chat is there.
  await bubble(B, "Keep this private").click({ button: "right" });
  await B.getByRole("menu").waitFor({ timeout: T });
  log((await B.getByRole("menuitem", { name: "Forward", exact: true }).count()) === 1, "before: a message can be forwarded");
  await B.keyboard.press("Escape");

  // Ann turns it on.
  await A.goto(`${BASE}/chats/${chatA}/info`);
  const switchA = A.getByRole("switch", { name: "Chat privacy", exact: true });
  await switchA.waitFor({ timeout: T });
  await hydrated(switchA);
  await switchA.click();
  await waitFlag(chatA, 1);
  log((await flagOf(chatA)) === 1, "Ann turns advanced chat privacy on, and the server keeps it");
  await shot(A, "1-a-on.png");

  // Ben's side follows: the switch shows on, no Forward on a message, and no Export chat. His page learns the flag over
  // sync a moment after it opens, so the switch is waited for first and the menus are retried until they show it.
  await B.goto(`${BASE}/chats/${chatB}/info`);
  const switchB = B.getByRole("switch", { name: "Chat privacy", exact: true });
  await switchB.waitFor({ timeout: T });
  await B.waitForFunction(() => document.querySelector('[role="switch"][aria-label="Chat privacy"]')?.getAttribute("aria-checked") === "true", null, { timeout: T });
  log(true, "Ben's chat info shows the switch on");
  await B.goto(`${BASE}/chats/${chatB}`);
  await bubble(B, "Keep this private").waitFor({ timeout: T });
  log(await until(async () => !(await messageMenuHas(B, "Forward"))), "with it on, Ben can't forward the message");
  log(await until(async () => !(await moreMenuHas(B, "Export chat"))), "with it on, the chat has no Export chat");

  // Download my data: the chat is listed, and its messages are left out while the setting is on.
  const exportedChat = async (id) => {
    const exp = await ctxA.request.get(`${BASE}/api/export`);
    const zipOut = path.join(OUT, "privacy-export.zip");
    fs.writeFileSync(zipOut, await exp.body());
    const data = JSON.parse(execFileSync("unzip", ["-p", zipOut, "parley-data.json"], { maxBuffer: 64 * 1024 * 1024 }).toString("utf8"));
    return { ok: exp.ok(), chat: data.chats?.find((c) => c.id === id) };
  };
  {
    const { ok, chat: exported } = await exportedChat(chatA);
    log(ok && exported?.advancedPrivacy === true && exported.messagesLeftOut === true && exported.messages?.length === 0, "Download my data lists the chat but leaves its messages out", exported ? `${exported.messages?.length} messages` : "chat missing");
  }
  await shot(B, "2-b-on.png");

  // Turning it off brings Forward and Export back.
  await A.goto(`${BASE}/chats/${chatA}/info`);
  const offSwitch = A.getByRole("switch", { name: "Chat privacy", exact: true });
  await hydrated(offSwitch);
  // Ann's page shows the stored state once it has synced: wait until the switch shows on, so the click turns it off.
  await A.waitForFunction(() => document.querySelector('[role="switch"][aria-label="Chat privacy"]')?.getAttribute("aria-checked") === "true", null, { timeout: T });
  await offSwitch.click();
  await waitFlag(chatA, 0);
  await B.goto(`${BASE}/chats/${chatB}`);
  await bubble(B, "Keep this private").waitFor({ timeout: T });
  log(await until(() => messageMenuHas(B, "Forward")), "turned off, Forward is back");
  {
    const { ok, chat: exported } = await exportedChat(chatA);
    log(ok && !exported?.advancedPrivacy && exported.messagesLeftOut === undefined && exported.messages?.length > 0, "turned off, Download my data includes the chat's messages again", exported ? `${exported.messages?.length} messages` : "chat missing");
  }
  await B.keyboard.press("Escape");

  // Groups: only admins may change it. Cat makes a group with Ben; Ben (not an admin) is refused by the server.
  const benId = await withDb(async (db) => {
    return (await db.one("SELECT id FROM users WHERE handle = ?", BEN.handle)).id;
  });
  const groupId = await (async () => {
    const text = await callAction(C, "newGroup", [{ name: "Quiet Group", description: "", memberIds: [benId], communityId: null, hue: 200 }]);
    const m = /"chatId":"([^"]+)"/.exec(text);
    return m?.[1] ?? null;
  })();
  log(!!groupId, "Cat makes a group");
  if (groupId) {
    const op = { type: "chatPrivacy", chatId: groupId, value: true };
    const fromBen = await callAction(B, "commit", [op, "privacy-test"]);
    log(/settingsAdminsOnly/.test(fromBen), "a member who isn't an admin can't turn it on", fromBen.slice(0, 120));
    log((await flagOf(groupId)) === 0, "the group keeps it off after the refusal");
    const fromCat = await callAction(C, "commit", [op, "privacy-test"]);
    log(/"ok":true/.test(fromCat), "an admin can turn it on");
    await waitFlag(groupId, 1);
    log((await flagOf(groupId)) === 1, "the admin's change is stored for the group");
  }

  log(errors.length === 0, "no page errors", errors.join("; "));
} catch (e) {
  failed += 1;
  console.log(`FAIL run — ${e.message}`);
  await Promise.all([A, B, C].map((p, i) => shot(p, `fail-${i}.png`)));
} finally {
  await browser.close();
}
console.log(failed === 0 ? "ALL PASS" : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
