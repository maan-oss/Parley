import { chromium } from "playwright-core";
import fs from "node:fs"; import path from "node:path";
import { grantPlus } from "./native-setup.mjs";
const BASE = "http://localhost:3100"; const OUT = "/home/claude/work/probe/plusall"; fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5); const T = 30000;
const ROWS = ["Send premium stickers","Choose a custom app icon","Change your app’s colour","Get premium ringtones","Upgrade your folders","Pin extra chats","Apply a complete look","Use premium chat themes","Style your bubbles","Show a portrait chat header","Use a moving profile photo"];
const errors = [];
const b = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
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
const only = process.argv[2]; const pick = process.argv[3] ? process.argv[3].split(",").map(Number) : null; const memberOnly = !!process.argv[3];
for (const [tag, vp] of [["phone", { width: 390, height: 844 }], ["desk", { width: 1440, height: 900 }]]) {
  if (only && only !== tag) continue;
  const c = await b.newContext({ viewport: vp, deviceScaleFactor: tag === "phone" ? 2 : 1, isMobile: tag === "phone", hasTouch: tag === "phone" });
  const p = await c.newPage();
  p.on("pageerror", (e) => errors.push(`${tag} ${e.message}`));
  const handle = `pall${tag}${R}`;
  await signUp(p, { name: "Maya Chen", handle, pw: "plus-pass-1" });
  for (const member of memberOnly ? [true] : [false, true]) {
    if (member) { grantPlus(handle); }
    await p.goto(`${BASE}/settings/plus`); await p.waitForTimeout(2500);
    await p.screenshot({ path: path.join(OUT, `${tag}-${member ? "m" : "x"}-00-page.png`) });
    for (const [i, row] of ROWS.entries()) { if (pick && !pick.includes(i + 1)) continue;
      const el = p.getByText(row, { exact: true }).first();
      if (!(await el.count())) { errors.push(`${tag} no row ${row}`); continue; }
      await el.scrollIntoViewIfNeeded(); await el.click(); await p.waitForTimeout(1600);
      const n = String(i + 1).padStart(2, "0");
      await p.screenshot({ path: path.join(OUT, `${tag}-${member ? "m" : "x"}-${n}-${row.split(" ").slice(-2).join("-").replace(/[’']/g, "")}.png`) });
      // the drawer's own scroll, to its end
      await p.evaluate(() => { for (const el of document.querySelectorAll("[role=dialog] *")) if (el.scrollHeight > el.clientHeight + 40 && getComputedStyle(el).overflowY !== "visible") el.scrollTop = el.scrollHeight; });
      await p.waitForTimeout(500);
      await p.screenshot({ path: path.join(OUT, `${tag}-${member ? "m" : "x"}-${n}b.png`) });
      await p.keyboard.press("Escape"); await p.waitForTimeout(500);
      if (await p.locator("[role=dialog]").count()) { await p.goto(`${BASE}/settings/plus`); await p.waitForTimeout(1500); }
    }
  }
}
console.log("ERRORS", JSON.stringify(errors));
await b.close();
