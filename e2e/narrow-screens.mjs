// Narrow phones and page titles: on a 320-wide phone the Chats shortcuts' names keep their words whole, a contact's
// Schedule button and Settings → Chats' four choices show their words in full; on a phone every page stepped into shows its
// name big beside the back arrow at the top (Channels and Communities too), and a title with a line under it (the updates
// archive's "End-to-end encrypted") keeps that line under the big name, clear of it.
import { chromium } from "playwright-core";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "narrow-screens");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Narrow", handle: `nar${R}`, pw: "narrow-pass-1" };
const BEN = { name: "Ben Narrow", handle: `nbr${R}`, pw: "narrow-pass-2" };
const T = 20000;
const UA = "Mozilla/5.0 (Linux; Android 15; SM-S901B) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36";
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const log = (ok, label, extra = "") => {
  if (!ok) process.exitCode = 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// The lines a piece of text is drawn on.
const lines = (page, sel) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return -1;
    const range = document.createRange();
    range.selectNodeContents(el);
    return new Set([...range.getClientRects()].filter((r) => r.width > 0).map((r) => Math.round(r.top))).size;
  }, sel);
// Whether a label's words are all shown (not cut short with an ellipsis or by its box).
const whole = (page, sel) =>
  page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    return el.scrollWidth <= el.clientWidth + 1;
  }, sel);
const overlap = (a, b) => a && b && Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;

const errors = [];
try {
  const other = await browser.newContext();
  const B = await other.newPage();
  await signUp(B, BEN);
  await other.close();

  const ctx = await browser.newContext({ viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true, userAgent: UA });
  const A = await ctx.newPage();
  A.on("pageerror", (e) => errors.push(e.message));
  await signUp(A, ADA);
  await A.waitForTimeout(1200);

  // ----- Chats' shortcuts at 320 -----
  const tile = '[data-shortcut="communities"] span.line-clamp-2';
  await A.locator(tile).waitFor({ timeout: T });
  const commLines = await lines(A, tile);
  log(commLines === 1, "Communities' shortcut keeps its name on one line at 320 wide (no word broken)", `${commLines} lines`);
  await A.screenshot({ path: path.join(OUT, "1-chats-320.png") });

  // ----- A contact's buttons -----
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatPath = new URL(A.url()).pathname;
  await A.goto(`${BASE}${chatPath}/info`);
  const schedule = A.getByRole("button", { name: "Schedule", exact: true });
  await schedule.waitFor({ timeout: T });
  const fits = await schedule.evaluate((b) => { const s = b.querySelector("span"); return s ? s.scrollWidth <= s.clientWidth + 1 : false; });
  log(fits, "a contact's Schedule button shows its word in full at 320 wide");

  // ----- Settings → Chats: four choices -----
  await A.goto(`${BASE}/settings/chats`);
  const personal = A.getByRole("tab", { name: "Personal", exact: true });
  await personal.waitFor({ timeout: T });
  const allShown = await A.evaluate(() => [...document.querySelectorAll("[role=tablist] [role=tab] span")].every((s) => s.scrollWidth <= s.clientWidth + 1));
  log(allShown, "Settings → Chats' four choices each show their word in full at 320 wide");

  // ----- Titles on a phone -----
  await ctx.close();
  const pctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, userAgent: UA });
  const P = await pctx.newPage();
  P.on("pageerror", (e) => errors.push(e.message));
  await P.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await P.goto(`${BASE}/welcome`);
  await P.getByLabel("Username", { exact: true }).fill(ADA.handle);
  await P.getByLabel("Password", { exact: true }).fill(ADA.pw);
  await P.locator("form button[type=submit]").click();
  await P.waitForURL("**/chats", { timeout: T });
  await P.waitForTimeout(1500);
  // A new device may be asked about its history first: that sheet is closed.
  await P.keyboard.press("Escape").catch(() => {});

  for (const [where, title] of [["/channels", "Channels"], ["/communities", "Communities"]]) {
    await P.goto(`${BASE}${where}`);
    const big = P.locator(".sub-header > .big-title");
    const shown = await big.waitFor({ timeout: T }).then(() => true, () => false);
    const words = shown ? (await big.textContent())?.trim() : "";
    const opacity = shown ? await big.evaluate((el) => getComputedStyle(el).opacity) : "0";
    log(shown && words === title && opacity === "1", `${title} shows its name big beside the back arrow at the top`, `${shown ? `"${words}", opacity ${opacity}` : "no big title"}`);
  }

  await P.goto(`${BASE}/updates/archive`);
  await P.locator(".sub-header > .big-sub").waitFor({ timeout: T });
  await P.waitForTimeout(500);
  const arch = await P.evaluate(() => {
    const box = (el) => (el ? (({ left, right, top, bottom }) => ({ left, right, top, bottom }))(el.getBoundingClientRect()) : null);
    const big = document.querySelector(".sub-header > .big-title");
    const sub = document.querySelector(".sub-header > .big-sub");
    const range = document.createRange();
    range.selectNodeContents(big);
    const words = range.getBoundingClientRect();
    const line = document.querySelector('.sub-header p[data-morph="small"]');
    const head = document.querySelector(".sub-header");
    const list = head?.parentElement?.querySelector(":scope > [data-scroll-page]");
    return {
      title: big?.textContent?.trim(),
      sub: sub?.textContent?.trim(),
      titleBox: { left: words.left, right: words.right, top: words.top, bottom: words.bottom },
      subBox: box(sub),
      subOpacity: sub ? getComputedStyle(sub).opacity : null,
      lineOpacity: line ? getComputedStyle(line).opacity : null,
      headBottom: head?.getBoundingClientRect().bottom ?? 0,
      listPad: list ? parseFloat(getComputedStyle(list).paddingTop) + list.getBoundingClientRect().top : 0,
    };
  });
  log(arch.title === "Archive" && arch.sub === "End-to-end encrypted", "the archive's big title has its line under it", `"${arch.title}" / "${arch.sub}"`);
  log(!overlap(arch.titleBox, arch.subBox) && arch.subBox && arch.subBox.top >= arch.titleBox.bottom - 1, "the line sits under the big title, clear of it", JSON.stringify({ title: arch.titleBox, sub: arch.subBox }));
  log(arch.subOpacity === "1" && arch.lineOpacity === "0", "at the top only the line under the big title shows, not the bar's own", `under big ${arch.subOpacity}, bar's ${arch.lineOpacity}`);
  log(arch.subBox && arch.subBox.bottom <= arch.headBottom + 1, "the line stays within the header, above the page", `line ends ${Math.round(arch.subBox?.bottom ?? -1)}, header ${Math.round(arch.headBottom)}`);
  await P.screenshot({ path: path.join(OUT, "2-archive.png") });
  await pctx.close();
  log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
} catch (err) {
  log(false, "narrow-screens run", String(err.message).split("\n")[0]);
} finally {
  await browser.close();
}
