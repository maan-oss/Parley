// Settings' card and the storage drawer. A new account is offered a second code first; put away, it stays away and the next card
// waits a day; then the backup, a passkey and another account come, each only while it is missing. The card's button opens what
// it says. With the browser nearly out of room the drawer rises by itself, once in a week, and the storage card comes first.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "settings-tips");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
// How much room the browser says there is, set by the test (MB free of 100 GB; none: the browser's own answer).
await ctx.addInitScript(() => {
  const real = navigator.storage.estimate.bind(navigator.storage);
  navigator.storage.estimate = async () => {
    const mb = Number(localStorage.getItem("test.free") ?? 0);
    return mb ? { usage: 1e11 - mb * 1048576, quota: 1e11 } : real();
  };
});
const page = await ctx.newPage();
page.on("pageerror", (e) => log(false, "no page error", e.message));
const T = 20000;
await ctx.addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
await page.goto(`${BASE}/welcome`);
await page.getByRole("button", { name: "Create account", exact: true }).click();
await page.locator("#auth-birthDate").fill("2000-01-01");
const next = () => page.locator("form button[type=submit]").click();
await next();
await page.getByLabel("First name", { exact: true }).fill("Tia Tips");
await next();
await page.getByLabel("Username", { exact: true }).fill(`tia${R}`);
await next();
await page.getByLabel("Password", { exact: true }).fill("Tips-Pass-1");
await next();
await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
await page.waitForURL("**/setup", { timeout: T });
await page.getByRole("button", { name: "Skip setup", exact: true }).click();
await page.waitForURL("**/chats", { timeout: T });
const tip = page.locator("[data-settings-tip]");
const shown = async (wait = 6000) => {
  await tip.waitFor({ timeout: wait }).catch(() => undefined);
  return (await tip.count()) ? tip.getAttribute("data-settings-tip") : null;
};
// A card is chosen for the next time Settings opens, so it never pushes the rows down while someone is looking: one opening
// to choose, one to see.
const visit = async () => {
  await page.goto(`${BASE}/settings`);
  await page.waitForTimeout(2500);
  await page.goto(`${BASE}/settings`);
};
const age = (k) =>
  page.evaluate((key) => {
    for (const name of Object.keys(localStorage).filter((n) => n.startsWith("parley.settingsTips"))) {
      const v = JSON.parse(localStorage.getItem(name));
      v.gone[key] -= 2 * 86_400_000;
      localStorage.setItem(name, JSON.stringify(v));
    }
  }, k);

await visit();
for (const [k, dialog] of [["twoStep", "Two-step verification"], ["backup", null], ["passkey", "Passkeys"], ["account", "Accounts"]]) {
  log((await shown()) === k, `the ${k} card is up`, String(await shown(1)));
  await page.waitForTimeout(2200);
  await page.screenshot({ path: path.join(OUT, `${k}.png`) });
  if (dialog) {
    await tip.getByRole("button").first().click();
    const d = page.getByRole("dialog", { name: dialog, exact: true });
    log(await d.waitFor({ timeout: 8000 }).then(() => true, () => false), `its button opens ${dialog}`);
    await page.waitForTimeout(2200);
    await page.screenshot({ path: path.join(OUT, `${k}-open.png`) });
  } else {
    await tip.getByRole("button").first().click();
    log(await page.waitForURL("**/settings/chat-backup", { timeout: 8000 }).then(() => true, () => false), "its button opens Chat backup");
    await page.waitForTimeout(2200);
    await page.screenshot({ path: path.join(OUT, `${k}-open.png`) });
  }
  await visit();
  await shown();
  await tip.getByRole("button", { name: "Dismiss", exact: true }).click();
  await tip.waitFor({ state: "detached", timeout: 4000 }).catch(() => undefined);
  await visit();
  log((await shown(3000)) === null, `${k} put away: it is gone, and nothing takes its place that day`);
  await age(k);
  await visit();
}
log((await shown(3000)) === null, "with all of them put away there is no card");

await page.evaluate(() => localStorage.setItem("test.free", "220"));
await visit();
log((await shown()) === "storage", "almost out of room: the storage card comes first");
await page.goto(`${BASE}/`);
const drawer = page.locator("[data-storage-low]");
log(await drawer.waitFor({ timeout: 20000 }).then(() => true, () => false), "the drawer rises by itself");
log(/220\s?MB/.test(await drawer.innerText().catch(() => "")), "it says how much is left");
await page.waitForTimeout(2200);
await page.screenshot({ path: path.join(OUT, "drawer.png") });
await drawer.getByRole("button", { name: "Manage storage" }).click();
log(await page.waitForURL("**/settings/manage-storage", { timeout: 8000 }).then(() => true, () => false), "Manage storage opens from it");
await page.goto(`${BASE}/`);
await page.waitForTimeout(12000);
log((await drawer.count()) === 0, "it doesn't come again that week");
await browser.close();
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
