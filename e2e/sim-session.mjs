// The session lengths of India's rule (lib/session-policy.ts), on the test server. A browser's session of an account tied to an
// Indian number lasts six hours; any other browser's, and the Parley app's, keep their 90 days. Each account's session is aged
// in the database (DATABASE_URL), then: a browser of an Indian-number account that has run seven hours is signed out and told
// why, one at five hours is still in, another account's browser at seven hours is still in, and the app at seven hours is still in.
// Screenshots go to OUT.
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
  // ----- A browser: seven hours is too long -----
  const WEB7 = { name: "Browser Seven", handle: `bs${R}`, pw: "session-Pass-1" };
  const p7 = await web.newPage();
  await createAccount(p7, WEB7);
  await indianNumber(WEB7.handle);
  // The signing-up tab stays open, as a person's tab does. Once the six hours run out, a request from that tab (not a page
  // visit) must leave the session in place, or the sign-in screen loses the reason (HANDOFF section 2.8).
  await age(WEB7.handle, 7);
  await p7.request.get(`${BASE}/chats`, { headers: { rsc: "1" } });
  log((await sessionRows(WEB7.handle)) === 1, "a tab still open after its six hours run out does not remove the session");
  await p7.close();
  const p7b = await web.newPage();
  await p7b.goto(`${BASE}/chats`, { waitUntil: "domcontentloaded" });
  await p7b.waitForURL((u) => u.pathname === "/welcome", { timeout: T });
  const u7 = new URL(p7b.url());
  log(u7.pathname === "/welcome" && u7.searchParams.get("ended") === "1", "a browser's session at seven hours is signed out, with the reason shown", u7.pathname + u7.search);
  const why = p7b.getByText("signs out every six hours", { exact: false });
  log(await why.first().waitFor({ timeout: T }).then(() => true, () => false), "the sign-in screen says a browser signs out every six hours");
  await p7b.screenshot({ path: path.join(OUT, "01-browser-signed-out.png") });
  await p7b.close();

  // ----- A browser: five hours is still inside the six -----
  const WEB5 = { name: "Browser Five", handle: `bf${R}`, pw: "session-Pass-2" };
  const p5 = await web.newPage();
  await createAccount(p5, WEB5);
  await indianNumber(WEB5.handle);
  await age(WEB5.handle, 5);
  await p5.goto(`${BASE}/chats`, { waitUntil: "domcontentloaded" });
  const u5 = new URL(p5.url());
  log(!u5.pathname.startsWith("/welcome"), "a browser's session at five hours is still signed in", u5.pathname);
  await p5.close();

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
