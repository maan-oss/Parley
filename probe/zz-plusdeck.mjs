import { chromium } from "playwright-core";
import fs from "node:fs"; import path from "node:path";
const BASE = "http://localhost:3100"; const OUT = "/home/claude/work/probe/plusdeck3"; fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5); const T = 30000;
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome", args: ["--no-sandbox"] });
async function signUp(p, who) {
  await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("button", { name: "Create account", exact: true }).click();
  await p.getByLabel("Your name", { exact: true }).fill(who.name); await p.locator("form button[type=submit]").click();
  await p.getByLabel("Username", { exact: true }).fill(who.handle); await p.locator("form button[type=submit]").click();
  await p.getByLabel("Password", { exact: true }).fill(who.pw); await p.locator("form button[type=submit]").click();
  await p.locator("#auth-birthDate").fill("2000-01-01"); await p.locator("form button[type=submit]").click();
  await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await p.waitForURL("**/setup", { timeout: T }); await p.getByRole("button", { name: "Skip setup", exact: true }).click();
  await p.waitForURL("**/chats", { timeout: T });
}
for (const [tag, vp] of [["desk", { width: 1440, height: 900 }], ["phone", { width: 390, height: 844 }]]) {
  const c = await b.newContext({ viewport: vp, deviceScaleFactor: 1, isMobile: tag === "phone", hasTouch: tag === "phone" });
  const p = await c.newPage();
  await signUp(p, { name: "Deck " + tag, handle: `deck${tag}${R}`, pw: "deck-pass-1" });
  await p.goto(`${BASE}/settings/plus`); await p.waitForTimeout(2000);
  { const dots = p.locator("[role=tab]"); const n = await dots.count(); for (let i = 0; i < n; i++) { await dots.nth(i).click().catch(() => {}); await p.waitForTimeout(1300); await p.screenshot({ path: path.join(OUT, `${tag}-deck-${i}.png`) }); } }
  for (const row of ["Choose a custom app icon"]) { await p.getByText(row, { exact: true }).click(); await p.waitForTimeout(1800); await p.screenshot({ path: path.join(OUT, `${tag}-row-${row.slice(0, 12)}.png`) }); await p.keyboard.press("Escape"); await p.goto(`${BASE}/settings/plus`); await p.waitForTimeout(1500); }
  for (const page of []) { await p.goto(`${BASE}/settings/${page}`); await p.waitForTimeout(2500); await p.screenshot({ path: path.join(OUT, `${tag}-${page}.png`) }); }
}
await b.close();
