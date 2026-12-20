// Probe: the new backgrounds in the theme picker and behind a chat, light and dark, phone size.
import { chromium } from "playwright-core";
import fs from "node:fs";
import { grantPlus } from "./native-setup.mjs";
const BASE = "http://localhost:3100"; const OUT = "/home/claude/work/probe/walls"; fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5); const T = 30000;
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
const c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const p = await c.newPage(); const errors = []; p.on("pageerror", (e) => errors.push(e.message));
await c.addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
await p.goto(`${BASE}/welcome`);
await p.getByRole("button", { name: "Create account", exact: true }).click();
await p.getByLabel("Your name", { exact: true }).fill("Maya Chen"); await p.locator("form button[type=submit]").click();
await p.getByLabel("Username", { exact: true }).fill(`walls${R}`); await p.locator("form button[type=submit]").click();
await p.getByLabel("Password", { exact: true }).fill("walls-pass-1"); await p.locator("form button[type=submit]").click();
await p.locator("#auth-birthDate").fill("2000-01-01"); await p.locator("form button[type=submit]").click();
await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
await p.waitForURL("**/setup", { timeout: T }); await p.getByRole("button", { name: "Skip setup", exact: true }).click();
await p.waitForURL("**/chats", { timeout: T }); await p.waitForTimeout(1500);
await p.goto(`${BASE}/new/chat`);
await p.getByPlaceholder("Name or username").fill(`walls${R}`);
await p.locator(`button:has-text("Maya Chen")`).first().click();
await p.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
for (const m of ["Are we still on for Saturday?", "Yes! See you at nine", "Look at this", "It’s mine now"]) { await p.getByLabel("Message", { exact: true }).fill(m); await p.getByRole("button", { name: "Send", exact: true }).click(); await p.waitForTimeout(400); }
await p.locator("textarea, [contenteditable]").first().blur().catch(() => {});
const theme = async () => { await p.getByRole("button", { name: "More options", exact: true }).first().click(); await p.getByRole("menuitem", { name: "Theme", exact: true }).click(); return p.getByRole("dialog", { name: "Theme" }); };
grantPlus(`walls${R}`); await p.reload(); await p.waitForTimeout(2000);
if (process.argv[2] === "plus") {
  for (const id of ["plus-dawn", "plus-lagoon", "plus-ember", "plus-moss", "plus-nocturne", "plus-blossom"]) {
    const d0 = await theme(); await d0.locator(`[data-theme-tile="${id}"]`).click(); await p.waitForTimeout(600); await p.keyboard.press("Escape"); await p.waitForTimeout(2500);
    await p.screenshot({ path: `${OUT}/plus-${id}-a.png` }); await p.waitForTimeout(1500); await p.screenshot({ path: `${OUT}/plus-${id}-b.png` });
    await p.evaluate(() => document.documentElement.classList.add("dark")); await p.waitForTimeout(800);
    await p.screenshot({ path: `${OUT}/plus-${id}-dark.png` });
    await p.evaluate(() => document.documentElement.classList.remove("dark")); await p.waitForTimeout(300);
  }
  const d1 = await theme(); await p.waitForTimeout(1200);
  await d1.evaluate((el) => { for (const x of el.querySelectorAll("*")) if (x.scrollHeight > x.clientHeight + 40 && getComputedStyle(x).overflowY !== "visible") x.scrollTop = x.scrollHeight; }); await p.waitForTimeout(1500);
  await p.screenshot({ path: `${OUT}/plus-picker.png` });
  console.log("ERRORS", JSON.stringify(errors)); await b.close(); process.exit(0);
}
let d = await theme(); await p.waitForTimeout(1500);
await p.screenshot({ path: `${OUT}/picker-1.png` });
await d.evaluate((el) => { for (const x of el.querySelectorAll("*")) if (x.scrollHeight > x.clientHeight + 40 && getComputedStyle(x).overflowY !== "visible") x.scrollTop = 700; }); await p.waitForTimeout(1200);
await p.screenshot({ path: `${OUT}/picker-2.png` });
await d.evaluate((el) => { for (const x of el.querySelectorAll("*")) if (x.scrollHeight > x.clientHeight + 40 && getComputedStyle(x).overflowY !== "visible") x.scrollTop = x.scrollHeight; }); await p.waitForTimeout(1200);
await p.screenshot({ path: `${OUT}/picker-3.png` });
await p.keyboard.press("Escape"); await p.waitForTimeout(500);
for (const id of ["sleepy-otter", "rainy-night", "cream-marble", "night-harbour"]) {
  d = await theme(); await d.locator(`[data-theme-tile="${id}"]`).click(); await p.waitForTimeout(600); await p.keyboard.press("Escape"); await p.waitForTimeout(1800);
  await p.screenshot({ path: `${OUT}/chat-${id}-light.png` });
  await p.evaluate(() => document.documentElement.classList.add("dark")); await p.waitForTimeout(600);
  await p.screenshot({ path: `${OUT}/chat-${id}-dark.png` });
  await p.evaluate(() => document.documentElement.classList.remove("dark")); await p.waitForTimeout(300);
}
console.log("ERRORS", JSON.stringify(errors)); await b.close();
