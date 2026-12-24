// A setting changed on a slow connection, then the page reloaded at once. The save is still on its way when the
// reload happens, so the choice must not be lost: the page turns to it after the reload, and a later visit (on a
// fresh page, with no change pending) is drawn with it. Covers the language (the page turns).
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "settings-reload");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ASHA = { name: "Asha Reload", handle: `reload${R}`, pw: "reload-pass-1" };
const T = 20000;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
let passed = 0;
const log = (ok, label, extra = "") => {
  if (ok) passed += 1;
  else failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, e.message.split("\n")[0]));

const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const page = await ctx.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));

await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);

await page.goto(`${BASE}/welcome`);
await page.getByRole("button", { name: "Create account", exact: true }).click();
await page.locator("#auth-birthDate").fill("2000-01-01");
await page.locator("form button[type=submit]").click();
await page.getByLabel("First name", { exact: true }).fill(ASHA.name);
await page.locator("form button[type=submit]").click();
await page.getByLabel("Username", { exact: true }).fill(ASHA.handle);
await page.locator("form button[type=submit]").click();
await page.getByLabel("Password", { exact: true }).fill(ASHA.pw);
await page.locator("form button[type=submit]").click();
await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
await page.waitForURL("**/setup", { timeout: T });
await page.getByRole("button", { name: "Skip setup", exact: true }).click();
await page.waitForURL("**/chats", { timeout: T });

await page.goto(`${BASE}/settings/appearance`);
// The section is named for what it holds now: Appearance preferences (settings.section.appearance in the English namespace).
await check("Settings → Appearance preferences opens", page.getByRole("heading", { name: "Appearance", exact: true }).waitFor({ timeout: T }));

// The save now takes well over a second, so the reload comes while it is still on its way.
const cdp = await ctx.newCDPSession(page);
await cdp.send("Network.enable");
const slow = () => cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 1500, downloadThroughput: -1, uploadThroughput: -1 });
const fast = () => cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
// The list opens in a sheet from the Language row.
await page.getByRole("button", { name: /^Language\b/ }).first().click();
await page.getByRole("radiogroup", { name: "Language", exact: true }).waitFor({ timeout: T });
await slow();
await page.getByRole("radiogroup", { name: "Language", exact: true }).getByRole("radio", { name: /हिन्दी/ }).click();
await page.reload({ waitUntil: "load" });
await fast();

await check("after the reload the page turns to Hindi", page.getByRole("heading", { name: "दिखावट", exact: true }).waitFor({ timeout: T }));
// Let the save land, then visit the page fresh: the server itself now draws Hindi, with nothing left to replay.
await page.waitForTimeout(3000);
await page.goto(`${BASE}/settings/appearance`);
await check("a fresh visit is drawn in Hindi, so the server kept it", page.getByRole("heading", { name: "दिखावट", exact: true }).waitFor({ timeout: T }));
const lang = await page.evaluate(() => document.documentElement.lang);
log(lang === "hi", "the document is Hindi", `lang=${lang}`);
log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | "));

await page.screenshot({ path: path.join(OUT, "after-reload.png") });
await browser.close();
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
