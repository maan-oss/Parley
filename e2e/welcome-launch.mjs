// The first screen of the app (components/parley/auth-screen.tsx): the launch cover that holds the mark alone in the middle
// (the native splash's place), the intro that takes it to its place, one centred column at every width, and the two rules
// for an Indian number: sign-up asks for the number, and a browser can't sign in with a password to an account with one (the
// app's link does it). Screenshots go to OUT for a look.
//   node e2e/welcome-launch.mjs     (PARLEY_URL, DATABASE_URL and CHROME_PATH from the test environment)
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { withDb } from "./support/db.mjs";
const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "welcome-launch");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 20000;
const APP_UA = "Mozilla/5.0 (Linux; Android 14; Pixel 8; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/130.0 Mobile Safari/537.36 ParleyApp/1.0";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const phone = () => `9${String(Math.floor(Math.random() * 1e9)).padStart(9, "0")}`;

async function createAccount(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  const next = () => page.locator("form button[type=submit]").click();
  // The phone step is first, and asked only from India.
  if (who.phone) {
    await page.locator("#auth-phone").fill(who.phone);
    await next();
  }
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await next();
  await page.getByLabel("First name", { exact: true }).fill(who.name);
  await next();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await next();
  await page.locator("[role=group]:has(> ol)").first().waitFor({ timeout: T });
  const saved = page.getByRole("button", { name: "I’ve saved it", exact: true });
  await saved.focus();
  await page.keyboard.press("Enter");
  await page.waitForURL((u) => !u.pathname.startsWith("/welcome"), { timeout: T });
}

try {
  // ----- The launch cover and the intro, on a phone -----
  const phoneCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "en-US" });
  const page = await phoneCtx.newPage();
  await page.goto(`${BASE}/welcome`, { waitUntil: "domcontentloaded" });
  const cover = page.locator(".fixed.inset-0.z-50");
  await cover.waitFor({ state: "attached", timeout: T });
  await page.waitForTimeout(160);
  // Counted before the screenshot, which can take longer than the cover stays up on a busy machine.
  const covers = await cover.count();
  await page.screenshot({ path: path.join(OUT, "launch-phone-160ms.png") });
  log(covers === 1, "the first screen opens on the mark alone, in the middle of the screen", `${covers} found`);
  // (A browser that has never opened Parley is shown the opening film first; that is e2e/first-run.mjs. Every other suite's
  // browser has seen it, e2e/wait-for-hydration.mjs.)
  await cover.waitFor({ state: "detached", timeout: 3000 }).catch(() => {});
  log(await cover.count() === 0, "the cover is gone once the mark has taken its place");
  await page.waitForTimeout(900);
  const title = page.getByRole("heading", { level: 1, name: "Parley", exact: true });
  log(await title.isVisible(), "the name sits under the mark once it has settled");
  // The first screen is the mark and the name only: no tagline and no lines of copy under them.
  const copy = (await page.getByText("Text, voice notes and files, in one place.", { exact: true }).count()) + (await page.getByText("Messages, calls and updates, in one calm place.", { exact: true }).count());
  log(copy === 0, "the first screen is the mark and the name, with no lines of copy", `${copy} lines found`);
  log((await page.getByRole("button", { name: "Sign in", exact: true }).isVisible()) && (await page.getByRole("button", { name: "Create account", exact: true }).isVisible()), "the first screen is sign in, with Create account at its foot");
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  log(fits, "the first screen fits a phone's width, with no sideways scroll");
  const phonePhoto = await page.locator('img[src*="hero-laughing-phone"]').isVisible();
  log(!phonePhoto, "a phone's first screen has no photograph (the mark, the name and the form only)");
  await page.screenshot({ path: path.join(OUT, "welcome-phone.png"), fullPage: true });
  await phoneCtx.close();

  // ----- The same screen on a wide screen: intro on the left, the form on the right -----
  const deskCtx = await browser.newContext({ viewport: { width: 1280, height: 820 }, locale: "en-US" });
  const desk = await deskCtx.newPage();
  await desk.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await desk.goto(`${BASE}/welcome`);
  await desk.getByRole("heading", { level: 1, name: "Parley", exact: true }).waitFor({ timeout: T });
  // The title is in the page under the launch cover; measure and capture only once the cover has gone.
  await desk.locator(".fixed.inset-0.z-50").waitFor({ state: "detached", timeout: T });
  await desk.waitForTimeout(700);
  const h1 = await desk.getByRole("heading", { level: 1, name: "Parley", exact: true }).boundingBox();
  const handle = await desk.locator("#auth-handle").boundingBox();
  log(h1 && handle && h1.y + h1.height <= handle.y, "on a wide screen the name sits above the form, in one column", `name bottom ${Math.round(h1.y + h1.height)}, form top ${Math.round(handle.y)}`);
  log(h1 && handle && Math.abs(h1.x + h1.width / 2 - (handle.x + handle.width / 2)) < 40, "on a wide screen the name and the form share one centre line");
  // No photograph on a wide screen: the mark and the name sit at the left, beside the form.
  const deskPhoto = await desk.locator('img[src*="hero-laughing-phone"]').count();
  log(deskPhoto === 0, "a wide screen has no photograph (the mark and the name sit at the left, beside the form)", `${deskPhoto} found`);
  await desk.screenshot({ path: path.join(OUT, "welcome-desktop.png") });
  await deskCtx.close();

  // ----- An Indian number: sign-up asks for it -----
  const inCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "en-IN" });
  const ip = await inCtx.newPage();
  await ip.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await ip.goto(`${BASE}/welcome`);
  await ip.getByRole("button", { name: "Create account", exact: true }).click();
  await ip.locator("form button[type=submit]").click();
  const phoneErr = ip.locator("#auth-phone-error");
  await phoneErr.waitFor({ timeout: T });
  log((await phoneErr.textContent())?.includes("Accounts made in India need one"), "sign-up from India asks for a phone number when none is given", await phoneErr.textContent());
  const phoneLabel = (await ip.getByLabel("Phone number", { exact: true }).count()) === 1;
  log(phoneLabel && !(await ip.locator("#auth-phone").evaluate((el) => (el.closest("label, div")?.textContent ?? "").includes("optional"))), "the phone field is not marked optional for India");
  await ip.screenshot({ path: path.join(OUT, "signup-india-phone-required.png") });
  await ip.locator("#auth-phone").fill(phone());
  await ip.locator("form button[type=submit]").click();
  log(await ip.getByText("need the Parley app for Android", { exact: false }).first().waitFor({ timeout: T }).then(() => true, () => false), "an Indian number is sent to the Android app, where its SIM is");
  // A number from somewhere else, whole: taken in a browser.
  await ip.locator("#auth-phone").fill(`+614${String(Math.floor(Math.random() * 1e8)).padStart(8, "0")}`);
  await ip.locator("form button[type=submit]").click();
  await ip.locator("#auth-birthDate").fill("2000-01-01");
  await ip.locator("form button[type=submit]").click();
  await ip.getByLabel("First name", { exact: true }).fill("India Test");
  await ip.locator("form button[type=submit]").click();
  await ip.getByLabel("Username", { exact: true }).fill(`in${R}`);
  await ip.locator("form button[type=submit]").click();
  await ip.getByLabel("Password", { exact: true }).fill("india-Pass-1");
  await ip.locator("form button[type=submit]").click();
  await ip.locator("[role=group]:has(> ol)").first().waitFor({ timeout: T });
  log(true, "with a number, the account from India is made");
  await inCtx.close();

  // ----- A browser can't sign an Indian account in with a password (it links from the app) -----
  const indianHandle = `ib${R}`;
  const who = { name: "India Browser", handle: indianHandle, pw: "India-kettle-1" };
  const maker = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "en-US" });
  await createAccount(await maker.newPage(), who);
  await maker.close();
  // Given its Indian number in the database: an account can't be made with one in a browser (above).
  await withDb((db) => db.run("UPDATE users SET phone = ? WHERE handle = ?", `91${phone()}`, indianHandle));

  const fresh = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "en-IN" });
  const fp = await fresh.newPage();
  await fp.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await fp.goto(`${BASE}/welcome`);
  await fp.getByLabel("Username", { exact: true }).fill(indianHandle);
  await fp.getByLabel("Password", { exact: true }).fill(who.pw);
  await fp.locator("form button[type=submit]").click();
  const refused = fp.getByText("This account signs in to a browser only by a link from the Parley app", { exact: false });
  await refused.waitFor({ timeout: T });
  log(await refused.isVisible(), "a browser's password sign-in to an Indian account is refused, and says to link from the app");
  log(new URL(fp.url()).pathname === "/welcome", "the refused browser stays on the welcome screen");
  await fp.screenshot({ path: path.join(OUT, "signin-india-link-from-app.png") });
  await fresh.close();

  // The app's own sign-in is not refused for the same account.
  const appCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: APP_UA, locale: "en-IN" });
  const ap = await appCtx.newPage();
  await ap.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await ap.goto(`${BASE}/welcome`);
  await ap.getByLabel("Username", { exact: true }).fill(indianHandle);
  await ap.getByLabel("Password", { exact: true }).fill(who.pw);
  await ap.locator("form button[type=submit]").click();
  await ap.waitForURL((u) => !u.pathname.startsWith("/welcome"), { timeout: T });
  log(true, "the Parley app signs the same account in with its password");
  await appCtx.close();

  // A non-Indian account signs in to a browser as before.
  const plainCtx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "en-US" });
  const plain = { name: "Plain Browser", handle: `pb${R}`, pw: "Plain-kettle-1" };
  await createAccount(await plainCtx.newPage(), plain);
  await plainCtx.close();
  const plainBack = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "en-US" });
  const pbp = await plainBack.newPage();
  await pbp.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await pbp.goto(`${BASE}/welcome`);
  await pbp.getByLabel("Username", { exact: true }).fill(plain.handle);
  await pbp.getByLabel("Password", { exact: true }).fill(plain.pw);
  await pbp.locator("form button[type=submit]").click();
  await pbp.waitForURL((u) => !u.pathname.startsWith("/welcome"), { timeout: T });
  log(true, "an account without an Indian number signs in to a browser with its password");
  await plainBack.close();
} catch (err) {
  failed += 1;
  console.log(`FAIL unexpected — ${err && err.message ? err.message.split("\n")[0] : err}`);
} finally {
  await browser.close();
}
console.log(failed ? `${failed} check(s) failed` : "all passed");
process.exitCode = failed ? 1 : 0;
