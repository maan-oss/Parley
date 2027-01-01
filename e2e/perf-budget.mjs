// The low-end performance budget and Power saving.
//
// 1. First-load JS of /chats: every script the page's HTML names for a signed-in account (what a phone has to download,
//    parse and run before the chat list works), gzipped. Fails over BUDGET_KB (PERF_BUDGET_KB overrides it). The rest
//    of the app loads when it is first used, or once the app is idle.
// 2. Power saving (Settings → Storage and data): On solidifies the glass (no backdrop blur), turns motion down and stops
//    stickers playing, keeps a GIF on its first frame, and is saved with the account (it holds after a reload); Off undoes
//    it. Automatic follows the battery: on below 20% while not charging, off when charging or above it. The Battery
//    Status API is replaced by a stand-in the test moves.
import { chromium } from "playwright-core";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "perf-budget");
fs.mkdirSync(OUT, { recursive: true });
// The first load of /chats was 591 KB of gzipped JS before the budget work, which brought it to under 350. Two weeks of
// features since took it to 388; keeping the motion engine off the first load (ui.tsx's springs go through motion-lazy.ts)
// brought it back to 375. The budget is that, with a little room, so anything that adds to the first load is seen. It sat at
// 380.0 when Chats' blank-screen guard, the tab bar's no-slide rule and the back step's kept scroll place went in (380.4, with
// the theme's circle reveal moved off the first load to make room): 381 since. On 19 Dec it was found at 893: the app's
// layout named the guest chat directly, which brought the whole chat screen into every page's first load. With it loaded
// only for a guest it is 388, the rest being the features added since (event cards, request cards, the call bar's words):
// 390 since. On 21 Dec it was 391.2, with the search under the title putting itself away on a scroll, the words for a chat's
// Shared page and plan link pictures, and New chat's sheet closing before the page goes (picture mode itself is loaded only
// for those who turn it on): 392 since. On 22 Dec it was 393.2, with group moderators, view once messages leaving the list,
// message styles and sizes from the first paint and the power saving choices: 395 since. The rules reminder and the SIM words: 396.
const BUDGET_KB = Number(process.env.PERF_BUDGET_KB ?? 396);
// A three-frame GIF, 96 by 64.
const MOVING_GIF = "R0lGODlhYABAAIEAANw8PAAAAAAAAAAAACH/C05FVFNDQVBFMi4wAwEAAAAh+QQAFAAAACwAAAAAYABAAAAIgAABCBxIsKDBgwgTKlzIsKHDhxAjSpxIsaLFixgzatzIsaPHjyBDihxJsqTJkyhTqlzJsqXLlzBjypxJs6bNmzhz6tzJs6fPn0CDCh1KtKjRo0iTKl3KtKnTp1CjSp1KtarVq1izat3KtavXr2DDih1LtqzZs2jTql3Ltq3bkwEBACH5BAEUAAEALAAAAABgAEAAgTxa3AAAAAAAAAAAAAiAAAEIHEiwoMGDCBMqXMiwocOHECNKnEixosWLGDNq3Mixo8ePIEOKHEmypMmTKFOqXMmypcuXMGPKnEmzps2bOHPq3Mmzp8+fQIMKHUq0qNGjSJMqXcq0qdOnUKNKnUq1qtWrWLNq3cq1q9evYMOKHUu2rNmzaNOqXcu2rduTAQEAIfkEARQAAQAsAAAAAGAAQACBPLRaAAAAAAAAAAAACIAAAQgcSLCgwYMIEypcyLChw4cQI0qcSLGixYsYM2rcyLGjx48gQ4ocSbKkyZMoU6pcybKly5cwY8qcSbOmzZs4c+rcybOnz59AgwodSrSo0aNIkypdyrSp06dQo0qdSrWq1atYs2rdyrWr169gw4odS7as2bNo06pdy7at25MBAQA7";
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Budget", handle: `pb${R}`, pw: "budget-Pass-1" };
const T = 20000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const log = (ok, label, extra = "") => {
  if (!ok) process.exitCode = 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
// The Power saving setting in the middle of the screen, then the screenshot.
const shot = async (page, name) => {
  await page
    .getByRole("tablist", { name: "Power saving" })
    .evaluate((el) => el.scrollIntoView({ block: "center" }))
    .catch(() => {});
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, name) });
};

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("First name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// Every script the HTML of a page names (script src and preload links), fetched with the page's cookies, gzipped.
// A script marked noModule is the legacy-browser polyfill bundle: a browser that runs ES modules (every phone Parley
// supports) never downloads it, so it is left out of the first load. Preload links are counted as before.
async function firstLoadJs(context, url) {
  const html = await (await context.request.get(url)).text();
  const files = new Set();
  for (const m of html.matchAll(/<(script|link)\b[^>]*?\b(?:src|href)="([^"]+\.js(?:\?[^"]*)?)"[^>]*>/g)) {
    if (m[1] === "script" && /\bnomodule\b/i.test(m[0])) continue;
    files.add(new URL(m[2].replace(/&amp;/g, "&"), url).href);
  }
  let raw = 0;
  let gzip = 0;
  for (const f of files) {
    const body = await (await context.request.get(f)).body();
    raw += body.length;
    gzip += zlib.gzipSync(body, { level: 9 }).length;
  }
  return { files: files.size, raw, gzip };
}

// The stand-in battery: a page script reads navigator.getBattery(), and the test moves it with window.__battery.
const FAKE_BATTERY = `
  (() => {
    const battery = new EventTarget();
    battery.level = 0.15;
    battery.charging = false;
    window.__battery = (level, charging) => {
      battery.level = level;
      battery.charging = charging;
      battery.dispatchEvent(new Event("levelchange"));
      battery.dispatchEvent(new Event("chargingchange"));
    };
    Object.defineProperty(Navigator.prototype, "getBattery", { configurable: true, value: () => Promise.resolve(battery) });
  })();
`;

const html = (page, name) => page.evaluate((n) => document.documentElement.dataset[n] ?? null, name);
// Waits (up to T, on a busy machine) for power saving to read `want` on the page; the check after says whether it did.
const powerSaveIs = (page, want) => page.waitForFunction((w) => document.documentElement.dataset.powerSave === w, want, { timeout: T }).catch(() => {});
// The blur of the glass on screen: the first visible glass surface that blurs, or "none" when none does. Buttons, fields and
// the pills a title sits on are drawn solid on purpose (app/globals.css), so the bars (the tab bar) are what is looked at.
const glassBlur = (page) =>
  page.evaluate(() => {
    const all = [...document.querySelectorAll(".glass, .glass-strong, .crisp-face")].filter((el) => el.getClientRects().length > 0);
    if (!all.length) return null;
    const blurs = all.map((el) => {
      const s = getComputedStyle(el);
      return s.backdropFilter || s.webkitBackdropFilter || "none";
    });
    return blurs.find((b) => b && b !== "none") ?? "none";
  });

// The phone's page, for a screenshot when a step fails.
let page = null;
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
  await ctx.addInitScript(FAKE_BATTERY);
  const A = await ctx.newPage();
  page = A;
  const errors = [];
  A.on("pageerror", (e) => errors.push(e.message));
  await signUp(A, ADA);

  // ----- 1. The budget -----
  const js = await firstLoadJs(ctx, `${BASE}/chats`);
  const kb = Math.round(js.gzip / 102.4) / 10;
  log(kb <= BUDGET_KB, `first-load JS of /chats is within ${BUDGET_KB} KB gzip`, `${kb} KB gzip (${Math.round(js.raw / 1024)} KB raw) in ${js.files} files`);
  // The chat list is drawn and works (a tap opens New chat) on that first load.
  await A.goto(`${BASE}/chats`);
  await A.getByRole("link", { name: "New chat" }).first().waitFor({ timeout: T }).catch(() => {});
  log((await A.locator("main").count()) === 1, "the chat list loads");

  // ----- 2. Power saving: On, then Off -----
  log((await html(A, "powerSave")) === "false", "power saving starts off", String(await html(A, "powerSave")));
  const blurBefore = await glassBlur(A);
  log(!!blurBefore && blurBefore !== "none", "the glass blurs what's behind it", blurBefore ?? "no glass");

  await A.goto(`${BASE}/settings/storage`);
  const segment = A.getByRole("tablist", { name: "Power saving" });
  await segment.waitFor({ timeout: T });
  await shot(A, "1-storage-off.png");
  await segment.getByRole("tab", { name: "On", exact: true }).click();
  await powerSaveIs(A, "true");
  log((await html(A, "powerSave")) === "true", "On turns power saving on");
  log((await html(A, "reduceMotion")) === "true", "power saving turns motion down");
  // Read until it settles: the bars ease their blur in and out, so straight after the switch it can still be on its way.
  let blurOn = await glassBlur(A);
  for (let i = 0; i < 20 && blurOn !== "none"; i++) {
    await A.waitForTimeout(150);
    blurOn = await glassBlur(A);
  }
  log(blurOn === "none", "power saving draws the glass without a blur", String(blurOn));
  await shot(A, "2-storage-on.png");

  // Saved with the account: still on after a reload.
  await A.waitForTimeout(800);
  await A.reload();
  await A.waitForFunction(() => document.documentElement.dataset.powerSave !== undefined, null, { timeout: T });
  log((await html(A, "powerSave")) === "true", "power saving holds after a reload");
  log((await A.getByRole("tablist", { name: "Power saving" }).getByRole("tab", { name: "On", exact: true }).getAttribute("aria-selected")) === "true", "the choice reads On after a reload");

  // Stickers show their still while it is on.
  await A.goto(`${BASE}/new/chat`);
  await A.getByText("Notes and reminders for yourself", { exact: true }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const selfChat = A.url();
  await A.getByRole("button", { name: "Emoji and stickers", exact: true }).click();
  await A.locator("[data-emoji-panel]").waitFor({ timeout: T });
  await A.getByRole("tab", { name: "Stickers", exact: true }).click();
  await A.locator("[data-section=mochi] [data-sticker-id]").first().waitFor({ timeout: T });
  await A.waitForTimeout(600);
  const playingOn = await A.locator("[data-section=mochi] [data-sticker-id][data-playing]").count();
  log(playingOn === 0, "stickers don't play while power saving is on", `${playingOn} playing`);
  await shot(A, "3-stickers-on.png");
  await A.keyboard.press("Escape");

  // A GIF shows its first frame while it is on. It goes as the original, so it stays a GIF.
  const gifFile = path.join(OUT, "moving.gif");
  fs.writeFileSync(gifFile, Buffer.from(MOVING_GIF, "base64"));
  await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(gifFile);
  // A photo waits in the message box; a tap on it opens the editor.
  await A.locator("[data-tray-id] button").first().click({ timeout: 15000 });
  const editor = A.getByRole("dialog", { name: "Edit photo" });
  await editor.waitFor({ timeout: T });
  const original = editor.getByRole("button", { name: "Send original", exact: true });
  if ((await original.getAttribute("aria-pressed")) !== "true") await original.click();
  await editor.getByRole("button", { name: "Send photo", exact: true }).click();
  await editor.waitFor({ state: "detached", timeout: T });
  await A.waitForFunction(
    () => {
      const img = [...document.querySelectorAll("[data-photo] img")].pop();
      return !!img && img.hasAttribute("data-still") && img.complete && img.naturalWidth > 0;
    },
    null,
    { timeout: 15000 },
  ).catch(() => {});
  const gifOn = A.locator("[data-photo] img").last();
  log((await gifOn.count()) === 1 && (await gifOn.evaluate((el) => el.hasAttribute("data-still") && el.complete && el.naturalWidth === 96)), "a GIF shows its first frame while power saving is on", String(await gifOn.getAttribute("src").catch(() => null)));
  // Sent before the page is left: until it is uploaded, its file lives only in this tab.
  await A.waitForFunction(
    () => !![...document.querySelectorAll("[data-message]")].pop()?.querySelector('[aria-label="Sent"], [aria-label="Delivered"], [aria-label="Read"]'),
    null,
    { timeout: T * 2 },
  );

  await A.goto(`${BASE}/settings/storage`);
  await A.getByRole("tablist", { name: "Power saving" }).getByRole("tab", { name: "Off", exact: true }).click();
  await powerSaveIs(A, "false");
  log((await html(A, "powerSave")) === "false", "Off turns it off again");
  log((await html(A, "reduceMotion")) === "false", "motion comes back with it off");
  // Looked at on Chats, as before it was turned on: a settings page's glass scrolls with it and is drawn solid anyway.
  await A.goto(`${BASE}/chats`);
  await A.locator("[data-tab-bar]").waitFor({ timeout: T }).catch(() => {});
  let blurOff = await glassBlur(A);
  for (let i = 0; i < 20 && (!blurOff || blurOff === "none"); i++) {
    await A.waitForTimeout(150);
    blurOff = await glassBlur(A);
  }
  log(!!blurOff && blurOff !== "none", "the blur comes back", String(blurOff));
  await A.goto(selfChat);
  const gifOff = A.locator("[data-photo] img").last();
  await gifOff.waitFor({ timeout: T });
  await A.waitForFunction(() => {
    const img = [...document.querySelectorAll("[data-photo] img")].pop();
    return img && !img.hasAttribute("data-still") && img.complete && img.naturalWidth > 0;
  }, null, { timeout: 10000 }).catch(() => {});
  log(!(await gifOff.evaluate((el) => el.hasAttribute("data-still"))), "the GIF moves again with it off", String(await gifOff.getAttribute("src")));
  await A.getByRole("button", { name: "Emoji and stickers", exact: true }).click();
  await A.getByRole("tab", { name: "Stickers", exact: true }).click();
  await A.locator("[data-section=mochi] [data-sticker-id]").first().waitFor({ timeout: T });
  await A.waitForTimeout(800);
  const playingOff = await A.locator("[data-section=mochi] [data-sticker-id][data-playing]").count();
  log(playingOff > 0, "stickers play again with it off", `${playingOff} playing`);
  await A.keyboard.press("Escape");

  // ----- 3. Automatic follows the battery -----
  await A.goto(`${BASE}/settings/storage`);
  await A.getByRole("tablist", { name: "Power saving" }).getByRole("tab", { name: "Automatic", exact: true }).click();
  await powerSaveIs(A, "true");
  log((await html(A, "powerSave")) === "true", "Automatic is on at 15% and not charging");
  const nowNote = (await A.locator("[data-power-auto]").textContent()) ?? "";
  log(nowNote.includes("15%"), "the note says it is on now, with the level", nowNote);
  await shot(A, "4-storage-auto-low.png");
  await A.evaluate(() => window.__battery(0.15, true));
  await powerSaveIs(A, "false");
  log((await html(A, "powerSave")) === "false", "charging turns Automatic off");
  await A.evaluate(() => window.__battery(0.5, false));
  await A.waitForTimeout(500);
  log((await html(A, "powerSave")) === "false", "above 20% it stays off");
  // Waiting for the battery to run down, there is nothing to say: no note.
  log((await A.locator("[data-power-auto]").count()) === 0, "no note while Automatic waits");
  await A.evaluate(() => window.__battery(0.12, false));
  await powerSaveIs(A, "true");
  log((await html(A, "powerSave")) === "true", "dropping below 20% turns it on again");

  // A browser without the Battery Status API: Automatic never turns on, and says why.
  const plain = await browser.newContext({ viewport: { width: 1280, height: 820 }, storageState: await ctx.storageState() });
  await plain.addInitScript(() => {
    Object.defineProperty(Navigator.prototype, "getBattery", { configurable: true, value: undefined });
  });
  const P = await plain.newPage();
  await P.goto(`${BASE}/settings/storage`);
  await P.getByRole("tablist", { name: "Power saving" }).waitFor({ timeout: T });
  await P.locator("[data-power-auto]").waitFor({ timeout: T });
  await P.waitForTimeout(500);
  log((await html(P, "powerSave")) === "false", "without the battery level, Automatic stays off");
  const unknownNote = (await P.locator("[data-power-auto]").textContent()) ?? "";
  log(unknownNote.includes("doesn’t say"), "and the note says the browser can't tell", unknownNote);
  await shot(P, "5-storage-auto-desktop.png");
  await plain.close();

  log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
} catch (err) {
  log(false, "perf-budget run", String(err.message).split("\n")[0]);
  await page?.screenshot({ path: path.join(OUT, "failed.png") }).catch(() => {});
} finally {
  await browser.close();
}
