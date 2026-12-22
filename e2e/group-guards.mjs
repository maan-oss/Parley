// A group's guards. Ada makes a group with Ben and Cy and makes Ben an admin: Ben can't dismiss her or remove her (the maker
// stays unless she leaves), though he can dismiss himself. With "Add members" for everyone, Cy reads the invite link; when Ada
// sets it to admins only, that link stops working.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "group-guards");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
// Letters only, so the tag can sit inside the words without changing how they read.
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Guard", handle: `adagu${R}`, pw: "guard-pass-1" };
const BEN = { name: "Ben Guard", handle: `bengu${R}`, pw: "guard-pass-2" };
const CY = { name: "Cy Guard", handle: `cygu${R}`, pw: "guard-pass-3" };
const T = 25_000;

const GROUP = `Guarded group ${TAG}`;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) =>
  promise.then(
    () => log(true, label),
    (e) => log(false, label, String(e?.message ?? e).split("\n").filter((l) => l.trim()).slice(0, 6).join(" | ").slice(0, 900)),
  );

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const ctxC = await browser.newContext(desk);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const C = await ctxC.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

// Calls the app's commit server action directly with any op, the way a modified browser could.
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
  return page.evaluate(
    async ({ id, op }) => {
      const res = await fetch(location.href, {
        method: "POST",
        headers: { "Next-Action": id, Accept: "text/x-component", "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify([op, "e2e-raw"]),
      });
      return await res.text();
    },
    { id, op },
  );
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


// Makes a group with the people given, the way the New group screen does. Returns its chat id.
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
  return new URL(page.url()).pathname.split("/")[2];
}


// The id of a person, by handle, and the newest update of a person as the database holds it.
async function userIdOf(handle) {
  return withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle))?.id);
}


const roleOf = (chatId, handle) => withDb(async (db) => (await db.one("SELECT role FROM chat_members WHERE chat_id = ? AND user_id = (SELECT id FROM users WHERE handle = ?)", chatId, handle))?.role ?? null);

try {
  await check("Ada, Ben and Cy sign up", Promise.all([signUp(A, ADA), signUp(B, BEN), signUp(C, CY)]));
  const adaId = await userIdOf(ADA.handle);
  const benId = await userIdOf(BEN.handle);
  let groupId = "";
  await check("Ada makes a group with Ben and Cy", (async () => {
    groupId = await newGroup(A, GROUP, [BEN, CY]);
  })());
  await check("Ada makes Ben an admin", (async () => {
    const out = await rawCommit(A, { type: "admin", chatId: groupId, userId: benId, value: true, message: null });
    if ((await roleOf(groupId, BEN.handle)) !== "admin") throw new Error(out.slice(0, 160));
  })());
  await check("Ben can't dismiss Ada, who made the group", (async () => {
    await rawCommit(B, { type: "admin", chatId: groupId, userId: adaId, value: false, message: null });
    if ((await roleOf(groupId, ADA.handle)) !== "admin") throw new Error("Ada was dismissed");
  })());
  await check("nor remove her", (async () => {
    await rawCommit(B, { type: "removeMember", chatId: groupId, userId: adaId, message: null });
    if ((await roleOf(groupId, ADA.handle)) === null) throw new Error("Ada was removed");
  })());
  await check("Ben can still step down himself", (async () => {
    await rawCommit(B, { type: "admin", chatId: groupId, userId: benId, value: false, message: null });
    if ((await roleOf(groupId, BEN.handle)) !== "member") throw new Error("Ben is still an admin");
  })());
  await check("with Add members for everyone, a link made exists; set to admins only, it is gone", (async () => {
    await withDb((db) => db.run("INSERT INTO invites (chat_id, token, created_at) VALUES (?, ?, ?) ON CONFLICT (chat_id) DO NOTHING", groupId, `guard${R}`, Date.now()));
    await rawCommit(A, { type: "groupPermissions", chatId: groupId, patch: { addMembers: "all" }, message: null });
    if (!(await withDb((db) => db.one("SELECT 1 FROM invites WHERE chat_id = ?", groupId)))) throw new Error("no link to start with");
    await rawCommit(A, { type: "groupPermissions", chatId: groupId, patch: { addMembers: "admins" }, message: null });
    if (await withDb((db) => db.one("SELECT 1 FROM invites WHERE chat_id = ?", groupId))) throw new Error("the old link still works");
  })());

  log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
}

console.log(failures === 0 ? "ALL PASS" : `${failures} FAILED`);
process.exit(failures === 0 ? 0 : 1);
