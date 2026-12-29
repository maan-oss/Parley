// Chat folders: Ann makes a folder from the Chats menu with Bo in it, and the folder's tab shows only Bo. The folder
// survives a reload (it is kept on the server), can be renamed, and deleting it leaves the chats where they were.
// Needs PARLEY_URL and DATABASE_URL to read the stored document.
import { chromium } from "playwright-core";
import { DB_URL, withDb } from "./support/db.mjs";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "folders");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the stored document");
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Folder", handle: `ann${R}`, pw: "folder-Pass-1" };
const BO = { name: "Bo Folder", handle: `bo${R}`, pw: "folder-Pass-2" };
const CY = { name: "Cy Folder", handle: `cy${R}`, pw: "folder-Pass-3" };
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
}

// The Chats list on its own (no chat open beside it), so only the list's names are on the page.
async function listed(page) {
  await page.goto(`${BASE}/chats`);
  await page.getByRole("button", { name: "More", exact: true }).first().waitFor({ timeout: T });
  await page.waitForTimeout(400);
  return page.innerText("body");
}
async function openMenu(page, item) {
  await page.getByRole("button", { name: "More", exact: true }).first().click();
  // Some of it waits behind the menu's own More.
  const wanted = page.getByRole("menuitem", { name: item, exact: true });
  if (!(await wanted.waitFor({ timeout: 1500 }).then(() => true, () => false))) await page.getByRole("menuitem", { name: "More", exact: true }).click();
  await wanted.click();
}
const storedFolders = (userId) =>
  withDb(async (db) => {
    return JSON.parse((await db.one("SELECT json FROM docs WHERE user_id = ?", userId)).json).folders;
  });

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
  await signUp(B, BO);
  await signUp(C, CY);
  await openChatWith(A, BO);
  await openChatWith(A, CY);
  const annId = await withDb(async (db) => {
    return (await db.one("SELECT id FROM users WHERE handle = ?", ANN.handle)).id;
  });

  // ----- 1. A folder with one chat in it -----
  let body = await listed(A);
  log(body.includes(BO.name) && body.includes(CY.name), "both chats are in All");
  await openMenu(A, "New folder");
  // A step at a time: its name, what goes in by itself, then the chats.
  await A.getByLabel("Folder name", { exact: true }).fill("Work");
  await A.getByRole("dialog").getByRole("button", { name: "Next", exact: true }).click();
  await A.getByRole("switch", { name: "All groups" }).waitFor({ timeout: T });
  await A.getByRole("dialog").getByRole("button", { name: "Next", exact: true }).click();
  await A.getByRole("checkbox", { name: new RegExp(BO.name) }).click();
  await A.getByRole("button", { name: "Save", exact: true }).click();
  await A.getByRole("tab", { name: "Work", exact: true }).waitFor({ timeout: T });
  log(true, "the new folder gets its own filter tab");
  await A.getByRole("tab", { name: "Work", exact: true }).click();
  await A.waitForTimeout(400);
  body = await A.innerText("body");
  log(body.includes(BO.name) && !body.includes(CY.name), "the Work tab shows Bo and not Cy");
  await shot(A, "1-work-tab.png");

  // ----- 2. It is kept on the server, so it's there after a reload -----
  await A.reload();
  await A.getByRole("tab", { name: "Work", exact: true }).waitFor({ timeout: T });
  await A.getByRole("tab", { name: "Work", exact: true }).click();
  await A.waitForTimeout(400);
  body = await A.innerText("body");
  log(body.includes(BO.name) && !body.includes(CY.name), "after a reload the folder is still there, with Bo in it");
  const saved = await storedFolders(annId);
  // The folder's name is sealed for Ann's own devices (lib/e2e/own.ts): the server keeps "" and a sealed copy.
  log(saved.length === 1 && saved[0].name === "" && !!saved[0].nameCipher && saved[0].chatIds.length === 1, "the server holds the folder, its name sealed", JSON.stringify(saved.map((f) => [f.name, !!f.nameCipher])));

  // ----- 3. Rename -----
  await openMenu(A, "Edit folder");
  await A.getByLabel("Folder name", { exact: true }).fill("Team");
  await A.getByRole("button", { name: "Save", exact: true }).click();
  await A.getByRole("tab", { name: "Team", exact: true }).waitFor({ timeout: T });
  log((await A.getByRole("tab", { name: "Work", exact: true }).count()) === 0, "renaming replaces the tab's name");
  // The renamed folder is still the one open, so a second tap on its tab opens it for editing (as Telegram's tabs do).
  await A.getByRole("tab", { name: "Team", exact: true }).click();
  const editing = A.getByLabel("Folder name", { exact: true });
  await editing.waitFor({ timeout: T });
  log((await editing.inputValue()) === "Team", "a second tap on the open folder's tab opens it for editing");
  await A.keyboard.press("Escape");
  await editing.waitFor({ state: "detached", timeout: T });

  // ----- 4. Delete: its chats stay in All -----
  await openMenu(A, "Edit folder");
  await A.getByRole("button", { name: "Delete folder", exact: true }).click();
  await A.getByRole("button", { name: "Delete", exact: true }).click();
  await A.getByRole("tab", { name: "Team", exact: true }).waitFor({ state: "detached", timeout: T });
  body = await listed(A);
  log(body.includes(BO.name) && body.includes(CY.name), "deleting the folder keeps both chats, in All");
  log((await storedFolders(annId)).length === 0, "the server no longer holds the folder");
  await shot(A, "4-after-delete.png");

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
