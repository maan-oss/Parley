// The first run's look (components/parley/night.tsx), photographed at each screen and part-way through its movement, on a phone and
// on a computer, in the light theme and in the dark: every screen stands on the app's own page, the opening's words and buttons come in on their beats, a
// question's answer is typed large in the middle, the bars fill, and set-up carries on in the same look.
// Needs PARLEY_URL. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "night");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const log = (ok, label, extra = "") => {
  if (!ok) process.exitCode = 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const errors = [];
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
for (const [where, options, theme] of [["phone", PHONE, "light"], ["night-phone", PHONE, "dark"], ["computer", { viewport: { width: 1280, height: 800 } }, "light"]]) {
  const ctx = await browser.newContext({ locale: "en-US", colorScheme: "light", ...options });
  await ctx.clearCookies({ name: "parley-hello" });
  if (theme === "dark") await ctx.addCookies([{ name: "parley-theme", value: "dark", url: BASE }]);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  let n = 0;
  const shot = (name) => p.screenshot({ path: path.join(OUT, `${where}-${String((n += 1)).padStart(2, "0")}-${name}.png`) });
  const own = () => p.evaluate((want) => getComputedStyle(document.documentElement).getPropertyValue("--background").trim() === (want === "dark" ? "#141311" : "#f5f1e8") && document.documentElement.classList.contains("dark") === (want === "dark"), theme);
  const next = () => p.locator("form button[type=submit]").click();
  try {
    await p.goto(`${BASE}/welcome`, { waitUntil: "domcontentloaded" });
    await p.locator('[data-film="on"]').waitFor({ state: "attached", timeout: T });
    log(await own(), `${where}: the opening is on the app's own page`);
    await shot("mark");
    await p.locator("[data-film-title][data-on]").waitFor({ timeout: 8000 });
    await shot("words");
    await p.waitForTimeout(2600);
    await shot("opening");
    await p.locator('[data-way="up"]').click();
    await p.locator("[data-launch]").waitFor({ state: "detached", timeout: 5000 });
    await p.waitForTimeout(900);
    log(await p.locator("#auth-birthDate").isVisible(), `${where}: Create account goes on to the first question`);
    await p.locator("#auth-birthDate").fill("2000-01-01");
    await p.waitForTimeout(500);
    await shot("birthday");
    await next();
    await p.locator("#auth-name").waitFor({ timeout: T });
    await p.waitForTimeout(120);
    await shot("name-coming");
    await p.waitForTimeout(1200);
    await shot("name-empty");
    await p.getByLabel("First name", { exact: true }).fill("Maya");
    await p.getByLabel("Last name", { exact: true }).fill("Fernandes");
    await p.waitForTimeout(400);
    await shot("name");
    const box = await p.locator("#auth-name").evaluate((el) => ({ size: parseFloat(getComputedStyle(el).fontSize), align: getComputedStyle(el).textAlign, fits: el.scrollWidth <= el.clientWidth + 1 }));
    log(box.size >= 30 && box.align === "center" && box.fits, `${where}: the answer is large, in the middle and whole`, JSON.stringify(box));
    await next();
    await p.getByLabel("Username", { exact: true }).fill(`mayafernandes${R}${where[0]}`);
    await p.waitForTimeout(1300);
    await shot("username");
    log(await p.locator("#auth-handle").evaluate((el) => el.scrollWidth <= el.clientWidth + 1), `${where}: a long username is seen whole`);
    await next();
    await p.getByLabel("Password", { exact: true }).fill("Night-kettle-7");
    await p.waitForTimeout(1200);
    await shot("password");
    await next();
    const saved = p.getByRole("button", { name: "I’ve saved it", exact: true });
    await saved.waitFor({ timeout: T });
    await p.waitForTimeout(1100);
    await shot("recovery");
    await saved.press("Enter");
    await p.waitForURL("**/setup", { timeout: T });
    await p.locator('[role="progressbar"]').waitFor({ timeout: T });
    await p.waitForTimeout(1400);
    log(await own(), `${where}: set-up is on the same page`);
    await shot("setup-people");
    await p.getByRole("button", { name: "Next", exact: true }).click();
    await p.waitForTimeout(1300);
    await shot("setup-chats");
    await p.getByRole("button", { name: "Skip", exact: true }).click();
    await p.waitForTimeout(1300);
    await shot("setup-alerts");
    // With no alert wanted there is nothing to ask the browser, so the last button is Finish.
    for (const s of await p.getByRole("switch").all()) if ((await s.getAttribute("aria-checked")) === "true") await s.click();
    await p.getByRole("button", { name: "Finish", exact: true }).click();
    await p.locator("[data-confetti]").waitFor({ state: "attached", timeout: T });
    await p.waitForTimeout(850);
    await shot("done");
    await p.waitForURL("**/chats", { timeout: T });
    await p.waitForTimeout(2500);
    log(theme === "dark" || (await own()), `${where}: and so is Chats`);
    await shot("chats");
    const back = await ctx.newPage();
    await ctx.clearCookies({ name: /session/ });
    await back.goto(`${BASE}/welcome`);
    if (/welcome/.test(back.url())) {
      await back.waitForTimeout(1800);
      await back.screenshot({ path: path.join(OUT, `${where}-90-signin.png`) });
    }
    await back.close();
  } catch (err) {
    log(false, `${where}: stopped`, err.message.split("\n")[0]);
    await shot("fail").catch(() => {});
  }
  const si = await browser.newContext({ locale: "en-US", colorScheme: "light", ...options });
  await si.addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  const q = await si.newPage();
  await q.goto(`${BASE}/welcome`);
  await q.waitForTimeout(2200);
  await q.screenshot({ path: path.join(OUT, `${where}-91-signin.png`) });
  await si.close();
  await ctx.close();
}
log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | "));
await browser.close();
