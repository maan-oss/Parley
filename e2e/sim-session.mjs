// India's SIM rule (lib/session-policy.ts), on the test server: a browser of an account tied to an Indian number stays signed in
// while the phone finds its SIM, and is signed out, told why, once that SIM has been gone for three days; any other browser, and the
// Parley app, keep their own lengths; and a new account with an Indian number isn't made in a browser. Sessions are aged in the
// database (DATABASE_URL). Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "sim-session");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const HOUR = 3_600_000;
const T = 20000;
// The Parley app's WebView carries the app's mark in its user agent (capacitor.config.ts).
const APP_UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0 Mobile Safari/537.36 ParleyApp/1.0";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// Moves every session of this account back by `hours`, as if it had been signed in that long ago.
async function age(handle, hours) {
  await withDb((db) =>
    db.run("UPDATE sessions SET created_at = created_at - ? WHERE user_id = (SELECT id FROM users WHERE handle = ?)", hours * HOUR, handle),
  );
}

// Marks the account's browser sessions as those of an account tied to an Indian number (the kind createSession gives them when
// the account's number is Indian; signing up here takes no number).
async function indianNumber(handle) {
  await withDb((db) => db.run("UPDATE sessions SET kind = 'web' WHERE kind = 'browser' AND user_id = (SELECT id FROM users WHERE handle = ?)", handle));
}

// A phone signed in to the account with its SIM tied, that has been out of it for `days`.
async function phoneWithSim(handle, days) {
  await withDb(async (db) => {
    await db.run("DELETE FROM sessions WHERE kind = 'app' AND user_id = (SELECT id FROM users WHERE handle = ?)", handle);
    const now = Date.now();
    await db.run(
      "INSERT INTO sessions (token_hash, id, user_id, device, created_at, last_seen, kind, sim, sim_seen, sim_missing) SELECT ?, ?, id, 'Parley on Android', ?, ?, 'app', '4', ?, ? FROM users WHERE handle = ?",
      `t${now}`, `s${now}`, now, now, now - days * 24 * HOUR, now - days * 24 * HOUR, handle,
    );
  });
}

// The account's session rows in the database.
async function sessionRows(handle) {
  return withDb(async (db) => Number((await db.one("SELECT COUNT(*) AS n FROM sessions s JOIN users u ON u.id = s.user_id WHERE u.handle = ?", handle))?.n ?? 0));
}

async function createAccount(page, who) {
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
  await page.locator("[role=group]:has(> ol)").first().waitFor({ timeout: T });
  const saved = page.getByRole("button", { name: "I’ve saved it", exact: true });
  await saved.focus();
  await page.keyboard.press("Enter");
  await page.waitForURL((u) => !u.pathname.startsWith("/welcome"), { timeout: T });
}

const web = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const app = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: APP_UA });

try {
  // ----- A browser of an account tied to an Indian number: it lasts while the phone finds its SIM -----
  const WEB7 = { name: "Browser Seven", handle: `bs${R}`, pw: "session-Pass-1" };
  const p7 = await web.newPage();
  await createAccount(p7, WEB7);
  await indianNumber(WEB7.handle);
  await age(WEB7.handle, 7);
  await p7.goto(`${BASE}/chats`, { waitUntil: "domcontentloaded" });
  log(!new URL(p7.url()).pathname.startsWith("/welcome"), "a browser at seven hours is still signed in: the six-hour rule is gone");
  await phoneWithSim(WEB7.handle, 2);
  await p7.goto(`${BASE}/chats`, { waitUntil: "domcontentloaded" });
  log(!new URL(p7.url()).pathname.startsWith("/welcome"), "the phone's SIM out for two days: the browser is still signed in");
  await phoneWithSim(WEB7.handle, 4);
  await p7.request.get(`${BASE}/chats`, { headers: { rsc: "1" } });
  log((await sessionRows(WEB7.handle)) === 2, "a tab still open then does not remove the session");
  await p7.close();
  const p7b = await web.newPage();
  await p7b.goto(`${BASE}/chats`, { waitUntil: "domcontentloaded" });
  await p7b.waitForURL((u) => u.pathname === "/welcome", { timeout: T });
  const u7 = new URL(p7b.url());
  log(u7.searchParams.get("ended") === "1", "the phone's SIM out for four days: the browser is signed out, with the way back in", u7.pathname + u7.search);
  const why = p7b.getByText("link it from the Parley app", { exact: false });
  log(await why.first().waitFor({ timeout: T }).then(() => true, () => false), "the sign-in screen says to link it from the phone");
  await p7b.screenshot({ path: path.join(OUT, "01-browser-signed-out.png") });

  // ----- A new account with an Indian number, in a browser -----
  await p7b.goto(`${BASE}/welcome`);
  const made = await (await browser.newContext({ locale: "en-IN", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
  await made.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await made.goto(`${BASE}/welcome`);
  await made.getByRole("button", { name: "Create account", exact: true }).click();
  await made.locator("#auth-phone").fill("98765 43210");
  await made.locator("form button[type=submit]").click();
  log(await made.getByText("need the Parley app for Android", { exact: false }).first().waitFor({ timeout: T }).then(() => true, () => false), "an Indian number in a browser is sent to the Android app");
  await made.waitForTimeout(700);
  await made.screenshot({ path: path.join(OUT, "03-india-in-a-browser.png") });
  await made.context().close();
  await p7b.close();

  // ----- A browser of an account with no Indian number: seven hours is inside its 90 days -----
  const ANY7 = { name: "Browser Any", handle: `ba${R}`, pw: "session-Pass-4" };
  // A browser of its own (the one above is still signed in as Browser Five).
  const other = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const pb = await other.newPage();
  await createAccount(pb, ANY7);
  await age(ANY7.handle, 7);
  await pb.goto(`${BASE}/chats`, { waitUntil: "domcontentloaded" });
  const ub = new URL(pb.url());
  log(!ub.pathname.startsWith("/welcome"), "another account's browser at seven hours is still signed in", ub.pathname);
  await other.close();

  // ----- The Parley app: seven hours is inside its 90 days -----
  const APP7 = { name: "App Seven", handle: `as${R}`, pw: "session-Pass-3" };
  const pa = await app.newPage();
  await createAccount(pa, APP7);
  await age(APP7.handle, 7);
  await pa.goto(`${BASE}/chats`, { waitUntil: "domcontentloaded" });
  const ua = new URL(pa.url());
  log(!ua.pathname.startsWith("/welcome"), "the Parley app's session at seven hours is still signed in", ua.pathname);
  await pa.screenshot({ path: path.join(OUT, "02-app-still-in.png") });
  await pa.close();
} catch (e) {
  log(false, "the session checks ran", e.message.split("\n")[0]);
} finally {
  await web.close();
  await app.close();
  await browser.close();
}

console.log(failed ? `${failed} check(s) failed` : "all passed");
process.exitCode = failed ? 1 : 0;
