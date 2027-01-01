// Parley Plus's useful three and the phone in every benefit's drawer (components/parley/plus-useful.tsx, plus-demo.tsx):
// without Plus each drawer shows the phone at work and the server refuses the settings; with Plus a focus time is made, its
// chip shows over the chats and is ended, the six reactions change and are the six over a tapped message, and a chat's folder is
// named on its row. Needs PARLEY_URL and DATABASE_URL.
import { chromium } from "playwright-core";
import { withDb } from "./support/db.mjs";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "plus-useful");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Useful", handle: `anu${R}`, pw: "folder-Pass-1" };
const BO = { name: "Bo Useful", handle: `bou${R}`, pw: "folder-Pass-2" };
const T = 30000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.jpg`), type: "jpeg", quality: 80 }).catch(() => {});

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
const commit = (page, patch) => page.evaluate(async (p) => (await fetch("/api/commit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op: { type: "settings", patch: p }, clientId: "plus-useful" }) })).json().then((r) => r.ok === true), patch);

const phone = { viewport: { width: 402, height: 874 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1.5 };
const A = await (await browser.newContext(phone)).newPage();
const B = await (await browser.newContext(phone)).newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ANN);
  await signUp(B, BO);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BO.handle);
  await A.locator(`button:has-text("${BO.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const box = A.getByLabel("Message", { exact: true });
  await box.fill("Dinner at seven?");
  await A.getByRole("button", { name: "Send", exact: true }).click();
  await A.waitForTimeout(1200);
  const chatUrl = A.url();
  const chatId = new URL(chatUrl).pathname.split("/")[2];

  // ----- 1. Without Plus: the drawers' phone, and the server's no -----
  await A.goto(`${BASE}/settings/plus`);
  const rows = A.locator("[data-plus-perks-list] button");
  await rows.first().waitFor({ timeout: T });
  await shot(A, "0-list");
  const n = await rows.count();
  log(n >= 10, "every benefit has its row", String(n));
  for (let i = 0; i < (process.env.QUICK ? 1 : n); i += 1) {
    const name = (await rows.nth(i).innerText()).split("\n")[0].trim();
    await rows.nth(i).click();
    const sheet = A.getByRole("dialog").last();
    await sheet.waitFor({ timeout: T });
    const demo = await sheet.locator("[data-p]").count();
    for (let k = 0; k < 6; k += 1) {
      await A.waitForTimeout(k === 0 ? 900 : 950);
      await sheet.screenshot({ path: path.join(OUT, `demo-${String(i).padStart(2, "0")}-${k}.jpg`), type: "jpeg", quality: 80 }).catch(() => {});
    }
    log(demo > 0, `${name}: its drawer has the phone in use`, String(demo));
    await A.keyboard.press("Escape");
    await A.waitForTimeout(600);
  }
  log(!(await commit(A, { folderTags: true })), "the server keeps them to Plus");

  // ----- 2. With Plus -----
  const now = Date.now();
  await withDb((db) => db.run("INSERT INTO subscriptions (id, user_id, customer_id, price_id, billing_interval, status, period_end, started, event_created, updated_at) SELECT ?, id, 'test', 'test', 'monthly', 'active', ?::bigint, ?::bigint, ?::bigint, ?::bigint FROM users WHERE handle = ?", `test-${R}`, now + 864e5, now, now, now, ANN.handle));
  const made = await A.evaluate(async (id) => (await fetch("/api/commit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op: { type: "folders", folders: [{ id: "f-work-1", name: "Work", chatIds: [id] }] }, clientId: "plus-useful" }) })).text(), chatId);
  console.log("folder made by the api:", made);
  await A.goto(`${BASE}/settings/plus`);
  await A.waitForTimeout(1500);
  await shot(A, "1-member");
  const open = async (word) => { await A.getByRole("button", { name: new RegExp(`^${word}`) }).first().click(); await A.getByRole("dialog").last().waitFor({ timeout: T }); await A.waitForTimeout(700); };
  await open("Set focus times");
  await shot(A, "2-focus");
  await A.getByRole("dialog").last().getByRole("button", { name: "New focus time", exact: true }).click();
  await A.waitForTimeout(800);
  await shot(A, "3-focus-new");
  const top = A.getByRole("dialog").last();
  for (const day of ["Saturday", "Sunday"]) await top.getByRole("button", { name: day, exact: true }).click();
  await shot(A, "4-focus-filled");
  await top.getByRole("button", { name: "Save", exact: true }).click();
  await A.waitForTimeout(900);
  await shot(A, "5-focus-saved");
  log((await A.getByRole("dialog").last().innerText()).includes("Work"), "a focus time is made for the folder");
  // All day, every day, so it is running whenever this is.
  log(await commit(A, { focusTimes: [{ id: "ft-1", folderId: "f-work-1", days: [0, 1, 2, 3, 4, 5, 6], from: 0, to: 1439 }], focusZone: "UTC", focusPaused: 0 }), "and can be all day");
  await A.goto(`${BASE}/chats`);
  const chip = A.locator("[data-focus-now]");
  log(await chip.waitFor({ timeout: T }).then(() => true, () => false), "the focus time running shows over the chats");
  await A.waitForTimeout(900);
  await shot(A, "6-chip");
  await chip.getByRole("button").last().click();
  log(await chip.waitFor({ state: "detached", timeout: 6000 }).then(() => true, () => false), "and is ended from there");

  log((await commit(A, { reactionPicks: ["🔥", "🎉", "😂", "👀", "🙏", "💯"], folderTags: true })) === true, "six reactions and the tags are saved");
  log(!(await commit(A, { reactionPicks: ["🔥"] })), "one reaction isn't six");
  await A.goto(`${BASE}/chats`);
  await A.waitForTimeout(1500);
  await shot(A, "7-tags");
  log((await A.locator(`a[href*="${chatId}"], [data-chat-row]`).first().innerText()).includes("Work"), "the chat's row names its folder");
  await A.goto(chatUrl);
  const bubble = A.locator("main").getByText("Dinner at seven?").locator("visible=true").last();
  await bubble.waitFor({ timeout: T });
  await A.waitForTimeout(800);
  await bubble.tap();
  await A.waitForTimeout(120);
  await bubble.tap();
  await A.waitForTimeout(700);
  await shot(A, "8-reactions");
  log((await A.getByText("💯").count()) > 0, "the six are over a tapped message");
  await A.goto(`${BASE}/settings/plus`);
  await A.waitForTimeout(1200);
  await open("Choose your reactions");
  await shot(A, "9-reactions-sheet");
  log(errors.length === 0, "no page errors", errors.join(" | "));
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await shot(A, "fail");
} finally {
  await browser.close();
}
if (failed) process.exit(1);
