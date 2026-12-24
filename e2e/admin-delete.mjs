// Admins can delete a member's message for everyone in a group; a member can't do that to an admin's message. Ann makes a
// group with Ben in it (Ann is the admin). Ben's message disappears for both of them when Ann deletes it for everyone,
// and on Ann's own message Ben is offered only Delete for me. Needs PARLEY_URL and DATABASE_URL.
import { chromium } from "playwright-core";
import { DB_URL, withDb } from "./support/db.mjs";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "admin-delete");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the stored messages");
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Admin", handle: `ann${R}`, pw: "admin-pass-1" };
const BEN = { name: "Ben Member", handle: `ben${R}`, pw: "admin-pass-2" };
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
const userIdOf = (handle) =>
  withDb(async (db) => {
    return (await db.one("SELECT id FROM users WHERE handle = ?", handle)).id;
  });
// Whether the stored copy of this person's group still shows the message, and whether it is marked deleted.
const storedDeleted = (userId, messageId) =>
  withDb(async (db) => {
    const row = await db.one("SELECT json FROM messages WHERE user_id = ? AND id = ?", userId, messageId);
    return row ? JSON.parse(row.json).deleted === true : null;
  });
async function waitFor(fn, what) {
  for (let i = 0; i < 60; i++) {
    if (fn()) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`timed out: ${what}`);
}
const bubble = (page, text) => page.locator("[data-bubble]").filter({ hasText: text }).last();

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ANN);
  await signUp(B, BEN);
  const benId = await userIdOf(BEN.handle);
  const made = await callAction(A, "newGroup", [{ name: "Moderated", description: "", memberIds: [benId], communityId: null, hue: 150 }]);
  const gid = /"chatId":"([^"]+)"/.exec(made)?.[1];
  log(!!gid, "Ann makes a group with Ben in it");
  const annId = await userIdOf(ANN.handle);

  // Ben writes, Ann writes: each one is a message in the group. Ann isn't Ben's contact, so the group first opens on its
  // safety card for him, and he chooses Stay.
  await B.goto(`${BASE}/chats/${gid}`);
  await B.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click();
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await B.getByLabel("Message", { exact: true }).fill("Ben says something");
  await B.getByLabel("Message", { exact: true }).press("Control+Enter");
  await bubble(B, "Ben says something").waitFor({ timeout: T });
  await A.goto(`${BASE}/chats/${gid}`);
  await A.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await A.getByLabel("Message", { exact: true }).fill("Ann says something");
  await A.getByLabel("Message", { exact: true }).press("Control+Enter");
  await bubble(A, "Ann says something").waitFor({ timeout: T });
  await bubble(A, "Ben says something").waitFor({ timeout: T });
  const benMessageId = await latestFrom(benId, benId, gid);
  const annMessageId = await latestFrom(annId, annId, gid);
  log(benMessageId !== annMessageId, "both messages are stored, one from each");

  // Ben is a member: on Ann's message he can delete it for himself only.
  await B.goto(`${BASE}/chats/${gid}`);
  await bubble(B, "Ann says something").waitFor({ timeout: T });
  await bubble(B, "Ann says something").click({ button: "right" });
  await B.getByRole("menuitem", { name: "Delete", exact: true }).click();
  await B.getByRole("button", { name: "Delete for me", exact: true }).waitFor({ timeout: T });
  log((await B.getByRole("button", { name: "Delete for everyone", exact: true }).count()) === 0, "a member can't delete an admin's message for everyone");
  await B.keyboard.press("Escape");
  await shot(B, "1-b-member-sheet.png");

  // Ann is an admin: she deletes Ben's message for everyone.
  await A.goto(`${BASE}/chats/${gid}`);
  await bubble(A, "Ben says something").waitFor({ timeout: T });
  await bubble(A, "Ben says something").click({ button: "right" });
  await A.getByRole("menuitem", { name: "Delete", exact: true }).click();
  await A.getByRole("button", { name: "Delete for everyone", exact: true }).click();
  await waitFor(async () => (await storedDeleted(benId, benMessageId)) === true && (await storedDeleted(annId, benMessageId)) === true, "deleted for everyone on the server");
  log(true, "the admin's delete for everyone is kept for both copies");
  // Opening the chat shows Ben's kept copy at once and then what changed while he was away, so the message goes within a
  // moment rather than at the first frame.
  await B.goto(`${BASE}/chats/${gid}`);
  const gone = await B.locator("[data-bubble]").filter({ hasText: "Ben says something" }).waitFor({ state: "detached", timeout: 5000 }).then(() => true, () => false);
  log(gone, "Ben no longer sees his deleted message");
  await shot(A, "2-a-deleted.png");

  log(errors.length === 0, "no page errors", errors.join("; "));
} catch (e) {
  failed += 1;
  console.log(`FAIL run — ${e.message}`);
  await Promise.all([A, B].map((p, i) => shot(p, `fail-${i}.png`)));
} finally {
  await browser.close();
}
console.log(failed === 0 ? "ALL PASS" : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);

// The id of this sender's latest text message in the group, from a person's stored copy. Group messages are end-to-end
// encrypted, so the text itself isn't stored in the clear: the sender and the order identify it.
async function latestFrom(userId, senderId, chatId) {
  for (let i = 0; i < 60; i++) {
    const mine = await withDb(async (db) => {
      // Ties on created_at were ordered by rowid (insertion order) on SQLite. Postgres has no rowid, so they fall back to id.
      const rows = await db.all("SELECT json FROM messages WHERE user_id = ? AND chat_id = ? ORDER BY created_at, seq", userId, chatId);
      return rows.map((r) => JSON.parse(r.json)).filter((x) => x.senderId === senderId && x.kind === "text").sort((a, b) => a.createdAt - b.createdAt);
    });
    if (mine.length) return mine[mine.length - 1].id;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`no stored message from ${senderId}`);
}
