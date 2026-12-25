// A tap that lands before the page has hydrated is not lost. The scripts are held back for a moment, so the page is drawn
// but not yet hydrated when the test taps the Media, links and docs row on the info page. The tap is performed once the page hydrates,
// and the Media sheet opens. Checked on a desktop and on a phone. Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "early-tap");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const ANN = { name: "Early Tap", handle: `early${R}`, pw: "early-Pass-1" };
const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1";
const HOLD_MS = 1500;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) {
    failed += 1;
    process.exitCode = 1;
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const errors = [];
try {
  const desk = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  const page = await desk.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("First name", { exact: true }).fill(ANN.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(ANN.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(ANN.pw);
  await page.locator("form button[type=submit]").click();
  await page.locator("button", { hasText: /^I’ve saved it$/ }).focus({ timeout: T });
  await page.keyboard.press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
  await page.goto(`${BASE}/new/chat`);
  await page.getByText("Notes and reminders for yourself", { exact: true }).click({ timeout: T });
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = page.url().match(/\/chats\/([^/?]+)/)[1];
  await page.close();

  // Each run loads the info page with its JavaScript held back, taps the row once it is drawn, and checks the sheet opens.
  const runs = [
    { label: "desktop", ctx: desk },
    { label: "phone", ctx: await browser.newContext({ viewport: { width: 390, height: 844 }, userAgent: IPHONE, isMobile: true, hasTouch: true }) },
  ];
  for (const { label, ctx } of runs) {
    // A browser that keeps a copy of the account gets the page without the state and draws it from the copy once its code
    // runs ((app)/layout.tsx), so there is nothing to tap before hydration. The copy's cookie is dropped, so the server
    // draws the page, as it does for a browser that keeps no copy.
    await ctx.clearCookies({ name: "parley_copy" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${label}: ${e.message}`));
    // The phone is a separate browser, so it signs in on its own. The desktop context is still signed in from above.
    if (label === "phone") {
      await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
      await p.goto(`${BASE}/welcome`);
      await p.getByRole("button", { name: "Sign in", exact: true }).waitFor(); // sign in is the first screen
      await p.getByLabel("Username", { exact: true }).fill(ANN.handle);
      await p.getByLabel("Password", { exact: true }).fill(ANN.pw);
      await p.locator("form button[type=submit]").click();
      await p.waitForURL("**/chats", { timeout: T });
    }
    // The browser's memory cache would serve the scripts this page already has, and the hold would never see them.
    const cdp = await ctx.newCDPSession(p);
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: true });
    // The app fetches more code once it has settled (lazy.tsx), so a script can still be held when the page closes: its
    // request is gone by then, and that is fine.
    await p.route("**/_next/static/**/*.js", async (route) => {
      await new Promise((r) => setTimeout(r, HOLD_MS));
      await route.continue().catch(() => {});
    });
    // The page is opened by its own navigation, not goto(): the shared helper waits for hydration after a goto(), and this
    // test has to look at the page before it hydrates. The navigation may end the script that started it.
    await p.evaluate((url) => {
      location.href = url;
    }, `${BASE}/chats/${chatId}/info`).catch(() => {});
    // The chat has nothing shared yet, so the row stands alone (its four tiles show once something has been shared).
    const row = p.getByRole("button", { name: /^Media, links and docs/ }).first();
    await row.waitFor({ state: "attached", timeout: T });
    const drawnNotHydrated = (await p.evaluate(() => document.documentElement.dataset.hydrated)) !== "true";
    log(drawnNotHydrated, `${label}: the row is drawn before the page has hydrated`);
    await row.click({ timeout: T, force: true });
    const sheet = p.getByRole("dialog", { name: "Media, links and docs", exact: true });
    await sheet.waitFor({ timeout: T }).then(
      () => log(true, `${label}: a tap made before hydration still opens the Media sheet`),
      () => log(false, `${label}: a tap made before hydration still opens the Media sheet`, "the tap was lost"),
    );
    await p.unroute("**/_next/static/**/*.js");
    await cdp.send("Network.setCacheDisabled", { cacheDisabled: false });
    await p.close();
  }
  if (errors.length) log(false, "no page errors", errors.join(" | "));
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
} finally {
  await browser.close();
}
if (failed) console.log(`${failed} check(s) failed`);
