// More than one account on one browser (Settings → Accounts, lib/server/wallet.ts, lib/account-space.ts). Ada signs up, then
// adds a second account, Bea, on the same browser without signing out. Cy, on another browser, writes to each of them.
// - Adding: the Accounts sheet's Add account opens the sign-up over the app; the new account becomes the active one, and Ada
//   is still signed in (two sessions here, both held in one httpOnly cookie that the page can't read).
// - Kept apart: Ada's things keep the plain names (parley-e2e, parley-device) and Bea's carry "@<her id>"; each page says
//   whose it is (<meta name="parley-account">).
// - Unread: with Bea active, the sheet shows Ada's unread message from Cy as a badge on Ada's row, and the Settings tab shows
//   Bea's photo with a dot.
// - Switching back and forth: each account sees only its own chats; the switch's veil comes and goes; another tab of the same
//   browser follows the switch by itself.
// - Touch and hold the Settings tab on a phone opens the sheet without opening Settings.
// - Reload keeps the active account. Removing Bea from this device ends her session here and deletes her stores.
// - The push tables are keyed by endpoint (or token) and account, so one browser's subscription serves each account.
// Needs PARLEY_URL and DATABASE_URL. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "accounts");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the sessions and push tables");
const R = Date.now().toString(36).slice(-5);
const person = (name, tag, n) => ({ name, handle: `${tag}${R}`, pw: `accounts-pass-${n}` });
const ADA = person("Ada Two", "adaa", 1);
const BEA = person("Bea Work", "beaa", 2);
const CY = person("Cy Third", "cyaa", 3);
const T = 30000;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (page, name) => page.waitForTimeout(400).then(() => page.screenshot({ path: path.join(OUT, name) })).catch(() => {});

// The page is drawn on the server first, so a click that lands before React has attached its handler does nothing.
const hydrated = (loc) =>
  loc.evaluate(async (el) => {
    for (let i = 0; i < 400 && !Object.keys(el).some((k) => k.startsWith("__reactProps")); i++) await new Promise((r) => setTimeout(r, 25));
  });
async function tap(loc) {
  await loc.waitFor({ timeout: T });
  await hydrated(loc);
  await loc.click();
}

// Fills the sign-up form (on the welcome page, or over the app when adding) and lands on Chats.
async function fillSignUp(page, scope, who) {
  await tap(scope.getByRole("button", { name: "Create account", exact: true }));
  await scope.getByLabel("First name", { exact: true }).fill(who.name);
  await scope.locator("form button[type=submit]").click();
  await scope.getByLabel("Username", { exact: true }).fill(who.handle);
  await scope.locator("form button[type=submit]").click();
  await scope.getByLabel("Password", { exact: true }).fill(who.pw);
  await scope.locator("form button[type=submit]").click();
  await scope.locator("#auth-birthDate").fill("2000-01-01");
  await scope.locator("form button[type=submit]").click();
  await scope.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await tap(page.getByRole("button", { name: "Skip setup", exact: true }));
  await page.waitForURL("**/chats", { timeout: T });
}

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await fillSignUp(page, page, who);
}

// Writes to someone from New chat, which opens (and accepts) the chat with them.
async function writeTo(page, who, text) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await tap(page.locator("button", { hasText: who.name }).first());
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await page.getByLabel("Message", { exact: true }).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await page.locator("[data-bubble]").filter({ hasText: text }).last().waitFor({ timeout: T });
}

async function userId(handle) {
  return withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle))?.id);
}
async function sessionsOf(id) {
  return withDb(async (db) => Number((await db.one("SELECT COUNT(*) AS n FROM sessions WHERE user_id = ?", id))?.n ?? 0));
}
async function until(what, fn, ms = T) {
  const end = Date.now() + ms;
  for (;;) {
    if (await fn()) return true;
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await sleep(250);
  }
}

// Whose page this is, as the server drew it.
const pageAccount = (page) => page.evaluate(() => document.querySelector('meta[name="parley-account"]')?.getAttribute("content") ?? "");
// The browser's databases, by name.
const databases = (page) => page.evaluate(async () => ((await indexedDB.databases?.()) ?? []).map((d) => d.name));
// The app has drawn, and no switch veil is left over it.
async function settled(page) {
  await page.locator("[data-shell-ready]").first().waitFor({ timeout: T });
  // A page that loads again meanwhile (its service worker taking over, say) is asked again once it has drawn.
  await until(
    "the switch veil to lift",
    () => page.evaluate(() => !!document.querySelector("[data-shell-ready]") && !document.documentElement.hasAttribute("data-switching") && !document.querySelector(".z-\\[2147483000\\]")).catch(() => false),
    8000,
  );
}
async function openSheet(page) {
  await page.goto(`${BASE}/settings`);
  // Under ⋯ at the top of Settings: Add account, or Switch account once there are two.
  await tap(page.getByRole("button", { name: "More", exact: true }).first());
  await tap(page.getByRole("menuitem", { name: /^(Add account|Switch account)$/ }));
  await page.getByRole("dialog", { name: "Accounts" }).waitFor({ timeout: T });
}
// Switches from the sheet to the account with this handle, and waits for the page to load into it.
async function switchTo(page, who, id) {
  await openSheet(page);
  await tap(page.locator(`[data-account-handle="${who.handle}"]`));
  await until(`the page to load as ${who.name}`, async () => (await pageAccount(page).catch(() => "")) === id);
  await settled(page);
}
const chatListText = async (page) => {
  await page.goto(`${BASE}/chats`);
  await page.locator("[data-row]").first().waitFor({ timeout: T });
  return (await page.locator("main").innerText()).replace(/\s+/g, " ");
};

const desk = { viewport: { width: 1280, height: 820 } };
const ctxMe = await browser.newContext(desk);
const ctxCy = await browser.newContext(desk);
const me = await ctxMe.newPage();
const cy = await ctxCy.newPage();
const errors = [];
for (const [h, p] of [["me", me], ["cy", cy]]) p.on("pageerror", (e) => errors.push(`${h}: ${e.message}`));

try {
  await signUp(cy, CY);
  await signUp(me, ADA);
  const adaId = await userId(ADA.handle);
  log((await pageAccount(me)) === adaId, "the page says whose it is");
  await writeTo(me, CY, `hello from Ada ${R}`);

  // ===== 1. Adding a second account without signing out =====
  await openSheet(me);
  log((await me.locator("[data-account-row]").count()) === 1, "the sheet lists the one account signed in");
  await shot(me, "1-sheet-one.png");
  await tap(me.locator("[data-accounts-add]"));
  const adding = me.locator("[data-accounts-adding]");
  await adding.waitFor({ timeout: T });
  await fillSignUp(me, adding, BEA);
  const beaId = await userId(BEA.handle);
  await settled(me);
  log((await pageAccount(me)) === beaId, "the new account is the active one");
  log((await sessionsOf(adaId)) === 1 && (await sessionsOf(beaId)) === 1, "both accounts are signed in on this browser");
  const cookies = await me.evaluate(() => document.cookie);
  log(!cookies.includes("parley_session") && !cookies.includes("parley_accounts"), "no session token is readable by the page");
  const jar = await ctxMe.cookies();
  log(jar.some((c) => c.name === "parley_accounts" && c.httpOnly), "the sessions are kept in one httpOnly cookie");
  await writeTo(me, CY, `hello from Bea ${R}`);
  // Away from the chat, so Cy's reply stays unread for Bea.
  await me.goto(`${BASE}/settings`);

  // ===== 2. Each account's things kept apart =====
  const dbs = await databases(me);
  log(dbs.includes("parley-e2e") && dbs.includes("parley-device"), "the first account keeps the plain store names", dbs.join(", "));
  log(dbs.includes(`parley-e2e@${beaId}`) && dbs.includes(`parley-device@${beaId}`), "the added account's stores carry its own suffix");
  const registry = await me.evaluate(() => JSON.parse(localStorage.getItem("parley.spaces") ?? "{}"));
  log(registry.home === adaId && registry.known?.includes(beaId), "the browser records whose the plain names are");

  // ===== 3. Cy writes to each; the switcher shows the inactive account's unread =====
  await writeTo(cy, ADA, `reply to Ada ${R}`);
  await writeTo(cy, BEA, `reply to Bea ${R}`);
  await until("Ada's unread to reach the sheet", async () => {
    await openSheet(me);
    const shown = await me.locator(`[data-account-unread="${ADA.handle}"]`).waitFor({ timeout: 4000 }).then(() => true, () => false);
    if (!shown) await me.keyboard.press("Escape");
    return shown;
  });
  log((await me.locator(`[data-account-unread="${ADA.handle}"]`).innerText()).trim() === "1", "Ada's row shows her one unread message");
  log((await me.locator(`[data-account-unread="${BEA.handle}"]`).count()) === 0, "the active account's row has no badge");
  await shot(me, "2-sheet-unread.png");
  await me.keyboard.press("Escape");

  // ===== 4. Switching back and forth =====
  const second = await ctxMe.newPage();
  second.on("pageerror", (e) => errors.push(`second: ${e.message}`));
  await second.goto(`${BASE}/chats`);
  await settled(second);
  await switchTo(me, ADA, adaId);
  log(true, "switching to Ada loads her account");
  // The list loads after the switch; it must show Ada's chats and none of Bea's once it has.
  await check("Ada sees only her own chats", until("Ada's chats to load", async () => {
    const l = await chatListText(me);
    return l.includes(`reply to Ada ${R}`) && !l.includes(`reply to Bea ${R}`) && !l.includes(`hello from Bea ${R}`);
  }));
  await check(
    "another tab of the browser follows the switch",
    until("the second tab to load as Ada", async () => (await pageAccount(second).catch(() => "")) === adaId),
  );
  await openSheet(me);
  await check("now Bea's row shows her unread message", me.locator(`[data-account-unread="${BEA.handle}"]`).waitFor({ timeout: T }));
  log((await me.locator(`[data-account-unread="${ADA.handle}"]`).count()) === 0, "and Ada's own row, now active, has none");
  await me.keyboard.press("Escape");
  await switchTo(me, BEA, beaId);
  await check("Bea sees only her own chats", until("Bea's chats to load", async () => {
    const l = await chatListText(me);
    return l.includes(`reply to Bea ${R}`) && !l.includes(`reply to Ada ${R}`) && !l.includes(`hello from Ada ${R}`);
  }));
  await second.close();

  // ===== 5. The Settings tab on a phone: whose this is, and touch and hold =====
  await me.setViewportSize({ width: 390, height: 844 });
  await me.goto(`${BASE}/chats`);
  await settled(me);
  await check("the Settings tab shows the active account's photo", me.locator("[data-tab-bar] [data-tab-account]").waitFor({ timeout: T }));
  const tab = me.locator('[data-tab-bar] a[href="/settings"]');
  await hydrated(tab);
  const box = await tab.boundingBox();
  await me.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await me.mouse.down();
  await sleep(700);
  await me.mouse.up();
  await check("touch and hold Settings opens the Accounts sheet", me.getByRole("dialog", { name: "Accounts" }).waitFor({ timeout: 5000 }));
  log(new URL(me.url()).pathname === "/chats", "and doesn't open Settings as well");
  await shot(me, "3-hold-sheet-phone.png");
  await me.keyboard.press("Escape");
  await me.setViewportSize(desk.viewport);

  // ===== 6. Reload keeps the active account =====
  await me.reload();
  await settled(me);
  log((await pageAccount(me)) === beaId, "after a reload Bea is still the active account");

  // ===== 7. Removing Bea from this device =====
  await switchTo(me, ADA, adaId);
  await openSheet(me);
  await tap(me.getByRole("button", { name: `More for ${BEA.name}`, exact: true }));
  await tap(me.getByRole("button", { name: "Remove from this device", exact: true }));
  await tap(me.getByRole("button", { name: "Remove", exact: true }));
  await until("Bea's session here to end", async () => (await sessionsOf(beaId)) === 0);
  log(true, "removing Bea ends her session on this browser");
  await check("the sheet lists only Ada", until("one row", async () => (await me.locator("[data-account-row]").count()) === 1));
  await until("Bea's stores to go", async () => !(await databases(me)).some((n) => n?.endsWith(`@${beaId}`)), 10000);
  log(true, "Bea's stores are deleted from this browser");
  log((await pageAccount(me)) === adaId && (await sessionsOf(adaId)) === 1, "Ada stays signed in");
  const list = await chatListText(me);
  log(list.includes(`reply to Ada ${R}`), "Ada's chats are as they were");

  // ===== 8. Push rows: one browser endpoint, kept for each account =====
  const keys = await withDb((db) =>
    db.all("SELECT conrelid::regclass::text AS t, array_length(conkey, 1) AS n FROM pg_constraint WHERE contype = 'p' AND conrelid IN ('push_subscriptions'::regclass, 'native_push'::regclass)"),
  );
  log(keys.length === 2 && keys.every((k) => Number(k.n) === 2), "push_subscriptions and native_push are keyed by endpoint (or token) and account");

  log(errors.length === 0, "no page errors", errors.join("; "));
} catch (e) {
  failed += 1;
  console.log(`FAIL run — ${String(e?.message ?? e).split("\n")[0]}`);
  await shot(me, "fail-me.png");
  await shot(cy, "fail-cy.png");
} finally {
  await browser.close();
}
console.log(failed === 0 ? "ALL PASS" : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
