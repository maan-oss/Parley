// Join approval: in a group that approves new members, a person who opens the invite link sends a request instead of
// joining. Ann (an admin) sees the request under Pending requests and approves Ben, who is then in the group. Cat's
// request is declined and Cat stays out. Needs PARLEY_URL and DATABASE_URL to read the stored rows.
import { chromium } from "playwright-core";
import { DB_URL, withDb } from "./support/db.mjs";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "join-approval");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the stored rows");
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Gatekeeper", handle: `ann${R}`, pw: "gate-Pass-1" };
const BEN = { name: "Ben Waiting", handle: `ben${R}`, pw: "gate-Pass-2" };
const CAT = { name: "Cat Declined", handle: `cat${R}`, pw: "gate-Pass-3" };
const DAN = { name: "Dan Member", handle: `dan${R}`, pw: "gate-Pass-4" };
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
const dbRow = (sql, ...args) =>
  withDb(async (db) => {
    return db.one(sql, ...args);
  });
const isMember = async (chatId, userId) => !!(await dbRow("SELECT 1 AS x FROM chat_members WHERE chat_id = ? AND user_id = ?", chatId, userId));
const isWaiting = async (chatId, userId) => !!(await dbRow("SELECT 1 AS x FROM join_requests WHERE chat_id = ? AND user_id = ?", chatId, userId));
async function waitFor(fn, what) {
  for (let i = 0; i < 60; i++) {
    if (await fn()) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`timed out: ${what}`);
}

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxC = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxD = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const C = await ctxC.newPage();
const D = await ctxD.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ANN);
  await signUp(B, BEN);
  await signUp(C, CAT);
  await signUp(D, DAN);
  const catId = await userIdOf(CAT.handle);
  const danId = await userIdOf(DAN.handle);
  const benId = await userIdOf(BEN.handle);
  const annId = await userIdOf(ANN.handle);

  // Ann makes a group with Dan in it, then turns approval on from the group's info. Ben and Cat aren't in it.
  const made = await callAction(A, "newGroup", [{ name: "Gatekept", description: "", memberIds: [danId], communityId: null, hue: 210 }]);
  const gid = /"chatId":"([^"]+)"/.exec(made)?.[1];
  log(!!gid, "Ann makes a group with Dan");
  await A.goto(`${BASE}/chats/${gid}/info`);
  const approval = A.getByRole("switch", { name: "Approve new members", exact: true });
  await approval.waitFor({ timeout: T });
  await approval.click();
  await waitFor(async () => (await dbRow("SELECT join_approval AS f FROM chats WHERE id = ?", gid))?.f === 1, "join_approval stored");
  log(true, "Ann turns on Approve new members, and the server keeps it");
  await shot(A, "1-a-approval-on.png");

  // Ann gives out the link.
  const linked = await callAction(A, "inviteLink", [gid, false]);
  const token = /"token":"([^"]+)"/.exec(linked)?.[1];
  log(!!token, "Ann gets the invite link");

  // Ben opens it: a request, not a join.
  await B.goto(`${BASE}/join/${token}`);
  const requestBtn = B.getByRole("button", { name: "Request to join", exact: true });
  await requestBtn.waitFor({ timeout: T });
  await requestBtn.click();
  await B.getByText("Request sent. An admin will review it.", { exact: true }).waitFor({ timeout: T });
  log((await isWaiting(gid, benId)) && !(await isMember(gid, benId)), "Ben's request waits: he isn't in the group yet");
  await shot(B, "2-b-requested.png");

  // Cat asks too.
  await C.goto(`${BASE}/join/${token}`);
  await C.getByRole("button", { name: "Request to join", exact: true }).waitFor({ timeout: T });
  await C.getByRole("button", { name: "Request to join", exact: true }).click();
  await C.getByText("Request sent. An admin will review it.", { exact: true }).waitFor({ timeout: T });
  await waitFor(() => isWaiting(gid, catId), "Cat's request stored");

  // Ann sees both under Pending requests and lets Ben in, turns Cat away.
  await A.goto(`${BASE}/chats/${gid}/info`);
  await A.getByRole("button", { name: /Pending requests/ }).click();
  const benRow = A.getByRole("listitem").filter({ hasText: BEN.name });
  const catRow = A.getByRole("listitem").filter({ hasText: CAT.name });
  await benRow.waitFor({ timeout: T });
  await catRow.waitFor({ timeout: T });
  await benRow.getByRole("button", { name: "Approve", exact: true }).click();
  await waitFor(() => isMember(gid, benId), "Ben admitted");
  log(!(await isWaiting(gid, benId)), "approving lets Ben in, and removes his request");
  await catRow.getByRole("button", { name: "Decline", exact: true }).click();
  await waitFor(async () => !(await isWaiting(gid, catId)), "Cat's request removed");
  log(!(await isMember(gid, catId)), "declining turns Cat away");
  await shot(A, "3-a-decided.png");

  // Ben can open the group now.
  await B.goto(`${BASE}/chats/${gid}`);
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  log(true, "Ben opens the group after approval");
  log(await isMember(gid, annId), "Ann is still an admin member");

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
