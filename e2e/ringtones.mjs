// The free ringtones: a plain list of seven, each heard when tapped (its own recording, loud enough, from a file that loads), kept
// without Parley Plus and still there after a reload; one of Plus's is not. Pictures go to $SHOTS.
import { chromium } from "playwright-core";
import fs from "node:fs";
const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.SHOTS ?? "/tmp/ringtones-web";
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
const ctx = await browser.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, locale: "en-AU", permissions: ["camera"], colorScheme: "light" });
const page = await ctx.newPage();
page.on("pageerror", (e) => console.log("pageerror", e.message));
const next = () => page.locator("form button[type=submit]").click();
await ctx.addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
await page.goto(`${BASE}/welcome`);
await page.getByRole("button", { name: "Create account", exact: true }).click(); await page.waitForTimeout(700);
await page.locator("#auth-birthDate").fill("2000-01-01");
await next();
await page.getByLabel("First name", { exact: true }).fill("Tyler"); await page.getByLabel("Last name", { exact: true }).fill("Brooks");
await next();
await page.getByLabel("Username", { exact: true }).fill(`tyler${R}`);
await page.locator("form button[type=submit]").click();
await page.getByLabel("Password", { exact: true }).fill("stm-Pass-9"); await next();
await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
await page.waitForURL("**/setup", { timeout: 20000 }); await page.waitForTimeout(3300);
await page.getByRole("button", { name: "Skip setup", exact: true }).click(); await page.waitForURL("**/chats", { timeout: 20000 });
let bad = 0;
const is = (ok, what) => { console.log(ok ? "ok" : "FAIL", what); if (!ok) bad++; };
const open = async () => {
  await page.goto(`${BASE}/settings/notifications`); await page.waitForTimeout(1500);
  await page.getByText("Ringtone", { exact: true }).first().click(); await page.waitForTimeout(1200);
};
await open();
const ids = ["classic", "glass", "ripple", "pulse", "horizon", "telephone", "digital"];
const row = (id) => page.locator(`[data-ringtone="${id}"]`);
is((await Promise.all(ids.map((id) => row(id).count()))).every((n) => n === 1), "seven free ringtones");
is((await page.locator("[data-ringtone-sheet] img, [data-ringtone-sheet] canvas").count()) === 0 && (await row("marimba").count()) === 1, "Plus's are names in a list too, no pictures");
await page.screenshot({ path: `${OUT}/list.png` });
for (const id of [...ids.slice(1), "classic"]) {
  const got = page.waitForResponse((r) => r.url().includes(`/ringtones/${id}.m4a`), { timeout: 8000 }).then((r) => r.status(), () => 0);
  await row(id).click();
  const status = await got; await page.waitForTimeout(700);
  // Its bars move only with sound heard in it.
  const bars = await row(id).locator("i").evaluateAll((els) => els.map((e) => new DOMMatrix(getComputedStyle(e).transform).d));
  is([200, 206, 304].includes(status) && (await row(id).getAttribute("aria-checked")) === "true" && Math.max(...bars) > 0.3, `${id}: file ${status}, picked, bars ${Math.max(...bars).toFixed(2)}`);
  if (id === "glass") await page.screenshot({ path: `${OUT}/playing.png` });
}
await row("horizon").click(); await page.waitForTimeout(1500);
await open();
is((await row("horizon").getAttribute("aria-checked")) === "true", "kept after a reload, without Plus");
await browser.close();
console.log(bad ? `${bad} FAILED` : "ALL PASSED");
process.exit(bad ? 1 : 0);
