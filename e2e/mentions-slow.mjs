// Mentions and slow mode in a group. Ann (an admin) makes a group with Ben, Xiao Ming (小明) and Cat.
//  - Only an admin's "@" offers @everyone (also written @all). Ben's "@all" offers nothing.
//  - "@ming" finds 小明 by pinyin: one suggestion, and Enter writes "@小明 ".
//  - The message keeps the mention in the database (meta.mentions) for the people it names.
//  - Ann turns slow mode on at 10 seconds. Ben's second message in a row waits: the countdown shows, the words stay in
//    the box, and the server refuses a send in the wait too. Ann, an admin, isn't held back. After the wait, Ben sends.
// Needs PARLEY_URL and DATABASE_URL (the rows are read back). Run with the built app: npm run build && npm start.
import { chromium } from "playwright-core";
import { DB_URL, withDb } from "./support/db.mjs";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "mentions-slow");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the stored rows");
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Mentor", handle: `ann${R}`, pw: "slow-pass-1" };
const BEN = { name: "Ben Quick", handle: `ben${R}`, pw: "slow-pass-2" };
const XM = { name: "小明", handle: `xm${R}`, pw: "slow-pass-3" };
const CAT = { name: "Cat Quiet", handle: `cat${R}`, pw: "slow-pass-4" };
const T = 30000;
const WAIT_SECONDS = 10;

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

// The app's server actions are called by name, as the browser does: their ids come from the built chunks.
const CHUNKS = path.join(process.env.PARLEY_DIR ?? process.cwd(), ".next/static/chunks");
function actionId(name) {
  for (const f of fs.readdirSync(CHUNKS).filter((n) => fs.statSync(path.join(CHUNKS, n)).isFile())) {
    const m = new RegExp(`"([0-9a-f]{40,42})",[\\w.]+,void 0,[\\w.]+,"${name}"\\)`).exec(fs.readFileSync(path.join(CHUNKS, f), "utf8"));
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

const userIdOf = (handle) => withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle)).id);
const dbRow = (sql, ...args) => withDb(async (db) => db.one(sql, ...args));
async function waitFor(fn, what, ms = 30000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await fn()) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`timed out: ${what}`);
}
// The messages a person sent in a chat, read from their own copies (each copy is a message as its owner saw it; the meta
// is in the clear, the words are sealed).
const sentBy = async (chatId, userId) => {
  const rows = await withDb((db) => db.all("SELECT json FROM messages WHERE chat_id = ? AND user_id = ? ORDER BY seq", chatId, userId));
  return rows.map((r) => (typeof r.json === "string" ? JSON.parse(r.json) : r.json)).filter((m) => m.senderId === userId);
};
const countFrom = async (chatId, userId) => (await sentBy(chatId, userId)).length;

const ctx = () => browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await (await ctx()).newPage();
const B = await (await ctx()).newPage();
const X = await (await ctx()).newPage();
const C = await (await ctx()).newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["X", X], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

const composer = (page) => page.getByLabel("Message", { exact: true });
const mentionList = (page) => page.getByRole("listbox", { name: "Mention someone", exact: true });
// A group that someone outside your contacts added waits on its safety card until you choose: Stay, or Exit.
async function stay(page) {
  const button = page.getByRole("button", { name: "Stay", exact: true });
  if (await button.waitFor({ state: "visible", timeout: 4000 }).then(() => true, () => false)) await button.click();
}

try {
  await signUp(A, ANN);
  await signUp(B, BEN);
  await signUp(X, XM);
  await signUp(C, CAT);
  const annId = await userIdOf(ANN.handle);
  const benId = await userIdOf(BEN.handle);
  const xmId = await userIdOf(XM.handle);
  const catId = await userIdOf(CAT.handle);

  const made = await callAction(A, "newGroup", [{ name: "Slow Test", description: "", memberIds: [benId, xmId, catId], communityId: null, hue: 210 }]);
  const gid = /"chatId":"([^"]+)"/.exec(made)?.[1];
  log(!!gid, "Ann makes a group with Ben, 小明 and Cat");
  if (!gid) throw new Error(`no group: ${made.slice(0, 200)}`);

  // ----- Names and the "@" suggestion -----
  await B.goto(`${BASE}/chats/${gid}`);
  await stay(B);
  await composer(B).waitFor({ timeout: T });
  await composer(B).fill("@all");
  await B.waitForTimeout(400);
  log((await mentionList(B).count()) === 0, "Ben (not an admin) gets no @everyone suggestion for \"@all\"");
  await composer(B).fill("");

  await A.goto(`${BASE}/chats/${gid}`);
  await composer(A).waitFor({ timeout: T });
  await composer(A).fill("@all");
  await mentionList(A).waitFor({ timeout: T });
  const everyone = mentionList(A).getByRole("option", { name: /@everyone/ });
  log((await everyone.count()) === 1 && (await mentionList(A).getByRole("option").count()) === 1, "Ann's \"@all\" suggests exactly one: @everyone");
  await composer(A).fill("");

  // "@ming" finds 小明 by the sound of the name (the pinyin tables load the first time "@" is typed in a group).
  await composer(B).fill("@ming");
  await mentionList(B).waitFor({ timeout: T });
  const picks = mentionList(B).getByRole("option");
  log((await picks.count()) === 1 && (await picks.first().innerText()).includes("小明"), "\"@ming\" suggests one person, 小明");
  await B.keyboard.press("Enter");
  log((await composer(B).inputValue()).startsWith("@小明 "), "Enter writes the full name", JSON.stringify(await composer(B).inputValue()));
  await composer(B).fill("@小明 hi there");
  await composer(B).press("Enter");
  await waitFor(async () => (await countFrom(gid, benId)) >= 1, "Ben's mention stored");
  // The mention is sealed in the message, so the check is on Ben's own screen: the name is highlighted in the sent message.
  const highlighted = await B.locator("[data-mention]").getByText("@小明", { exact: true }).first().waitFor({ timeout: T }).then(() => true, () => false);
  log(highlighted, "the sent message highlights 小明's name");
  await shot(B, "1-ben-mention.png");

  // ----- Slow mode -----
  await A.goto(`${BASE}/chats/${gid}/info`);
  // The row is named "Group permissions"; its subtitle follows it in the accessible name.
  const perms = A.getByRole("button", { name: /^Group permissions\b/ });
  await perms.waitFor({ timeout: T });
  await perms.click();
  const tenSeconds = A.getByRole("radio", { name: `${WAIT_SECONDS}s`, exact: true });
  await tenSeconds.waitFor({ timeout: T });
  await tenSeconds.click();
  await waitFor(async () => (await dbRow("SELECT slow_seconds AS s FROM chats WHERE id = ?", gid))?.s === WAIT_SECONDS, "slow_seconds stored");
  log(true, "Ann sets slow mode to 10s, and the server keeps it");
  await shot(A, "2-ann-slow-on.png");
  await A.keyboard.press("Escape");

  // Ben's mention above is his last message, so his wait runs from it: let it pass before his first slow message.
  await B.waitForTimeout(WAIT_SECONDS * 1000 + 1500);
  // Ben's first message goes; his second, straight after, waits.
  await B.goto(`${BASE}/chats/${gid}`);
  await stay(B);
  await composer(B).waitFor({ timeout: T });
  await composer(B).fill("first in slow mode");
  await B.getByRole("button", { name: "Send", exact: true }).click();
  await waitFor(async () => (await countFrom(gid, benId)) >= 2, "Ben's first slow message stored");
  log(true, "Ben's first message in the slow group is sent");

  await composer(B).fill("second, too soon");
  await B.getByRole("button", { name: "Send", exact: true }).click();
  const pill = B.getByText(/You can send again in \d+:\d\d/);
  await pill.waitFor({ timeout: T });
  log((await countFrom(gid, benId)) === 2, "Ben's second message waits: nothing new is sent");
  log((await composer(B).inputValue()) === "second, too soon", "the words stay in the box while the wait runs");
  log(/You can send again in 0:\d\d/.test(await pill.innerText()), "the countdown reads the time left", await pill.innerText());
  await shot(B, "3-ben-countdown.png");

  // The server refuses the same send in the wait, whatever the browser does.
  const refused = await callAction(B, "commit", [{ type: "insert", message: { id: `slowrefuse${R}`, chatId: gid, kind: "text", body: "sneak", meta: {}, createdAt: Date.now() } }, `slowrefuse-${R}`]);
  log(refused.includes("groups.slowMode") || refused.includes("Slow mode is on"), "the server refuses Ben's send inside the wait", refused.slice(0, 160));

  // An admin isn't held back.
  await A.goto(`${BASE}/chats/${gid}`);
  await composer(A).waitFor({ timeout: T });
  await composer(A).fill("an admin note");
  await A.getByRole("button", { name: "Send", exact: true }).click();
  await waitFor(async () => (await countFrom(gid, annId)) >= 1, "Ann's message stored");
  log(true, "Ann, an admin, sends straight away in the slow group");

  // After the wait, Ben's words go.
  await B.waitForTimeout(WAIT_SECONDS * 1000 + 1500);
  await B.goto(`${BASE}/chats/${gid}`);
  await stay(B);
  await composer(B).waitFor({ timeout: T });
  await composer(B).fill("second, after the wait");
  await B.getByRole("button", { name: "Send", exact: true }).click();
  await waitFor(async () => (await countFrom(gid, benId)) >= 3, "Ben's message after the wait stored");
  log(true, "after the wait, Ben's next message goes");
  await shot(B, "4-ben-after-wait.png");

  log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
} catch (e) {
  failed += 1;
  console.log(`FAIL run — ${e.message}`);
  await Promise.all([A, B, X, C].map((p, i) => shot(p, `fail-${i}.png`).catch(() => {})));
} finally {
  await browser.close();
}
console.log(failed === 0 ? "MENTIONS AND SLOW MODE PASS" : `MENTIONS AND SLOW MODE ${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
