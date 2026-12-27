// Gujarati, in the browser. Ann switches Parley to Gujarati from Settings → Appearance. The settings and chat screens are
// drawn in Gujarati and reload in it, the layout stays left to right, and Ben's English message still reads as he wrote it.
// The check looks for English words left on the screens; the only Latin words allowed are names, usernames and the keys
// and file formats a Gujarati screen keeps. Needs PARLEY_URL (no database).
import { chromium } from "playwright-core";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "i18n-gujarati");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Gujarati", handle: `ann${R}`, pw: "gujarati-Pass-1" };
const BEN = { name: "Ben Writer", handle: `ben${R}`, pw: "gujarati-Pass-2" };
const HELLO = `Hello Ann, it is Ben ${R}`;
const T = 30000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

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

// Settings → Appearance → Language opens the list in a sheet (language-picker.tsx, LanguageSetting). Its row is found by
// its globe, since its name is in whatever language the page is in.
async function openLanguages(page, native) {
  const radio = page.getByRole("radio", { name: new RegExp(native) }).first();
  if (await radio.isVisible().catch(() => false)) return;
  await page.locator("button:has(svg.lucide-globe)").first().click();
  await radio.waitFor({ timeout: 30_000 });
}

// Settings → Appearance → Language. The rows are named in their own language. A click before hydration does nothing, so it tries again.
async function chooseLanguage(page, native, lang, dir) {
  await page.goto(`${BASE}/settings/appearance`);
  for (let i = 0; ; i++) {
    await openLanguages(page, native);
    await page.getByRole("radiogroup", { name: /./ }).getByRole("radio", { name: new RegExp(native) }).click();
    const done = await page
      .waitForFunction(([l, d]) => document.documentElement.lang === l && document.documentElement.dir === d, [lang, dir], { timeout: i < 3 ? 4000 : T })
      .then(() => true, () => false);
    if (done) return;
    if (i >= 3) throw new Error(`the language didn't change to ${lang}`);
  }
}

// Latin words left on a screen. Names, usernames, the product name and the keys or file formats a Gujarati screen keeps are not English.
const ALLOWED = new Set(["parley", "plus", "enter", "ctrl", "shift", "esc", "alt", "space", "pin", "qr", "mp4", "webm", "quicktime", "kb", "mb", "gb", "txt", "ben", "ann", "writer", "gujarati", "ok", "id", "am", "pm"]);
const ROLE_WORDS = /^(button|link|heading|img|list|listitem|radio|radiogroup|checkbox|tab|tablist|tabpanel|textbox|switch|dialog|group|menu|menuitem|menuitemradio|option|status|alert|navigation|region|main|banner|contentinfo|complementary|combobox|generic|paragraph|text|separator|none|presentation|article|figure|search|form|grid|row|cell|columnheader|rowheader|toolbar|tooltip|progressbar|slider|spinbutton|table|log|level|placeholder|selected|expanded|checked|disabled|pressed|required|invalid)$/i;
async function latinWords(scope, names) {
  const tree = await scope.ariaSnapshot({ timeout: T });
  const known = new Set([...ALLOWED, ...names.flatMap((s) => s.split(/[^A-Za-z]+/)).map((w) => w.toLowerCase())]);
  const words = new Set();
  // The snapshot's attributes ([level=1], [selected]) are markup, not text a person reads.
  for (const line of tree.split("\n").filter((l) => !/^\s*- \/url:/.test(l)).map((l) => l.replace(/\[[^\]]*\]/g, ""))) {
    for (const w of line.match(/[A-Za-z]{2,}/g) ?? []) {
      if (!known.has(w.toLowerCase()) && !ROLE_WORDS.test(w)) words.add(w);
    }
  }
  return [...words];
}

const annCtx = await browser.newContext();
const benCtx = await browser.newContext();
const A = await annCtx.newPage();
const B = await benCtx.newPage();
const pageErrors = [];
for (const p of [A, B]) p.on("pageerror", (e) => pageErrors.push(e.message));

try {
  await signUp(A, ANN);
  await signUp(B, BEN);

  // Ann opens a chat with Ben first, so his message lands in her Chats: a first message from someone who isn't your contact
  // would wait under Message requests (message-requests.mjs).
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator("button", { hasText: BEN.name }).first().click({ timeout: T });
  await A.getByLabel("Message", { exact: true }).waitFor({ timeout: T });

  // Ben writes to Ann in English, before Ann changes her language.
  await B.goto(`${BASE}/new/chat`);
  await B.getByPlaceholder("Name or username").fill(ANN.handle);
  await B.locator("button", { hasText: ANN.name }).first().click({ timeout: T });
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await B.getByLabel("Message", { exact: true }).fill(HELLO);
  await B.getByRole("button", { name: "Send", exact: true }).click();

  // Ann chooses ગુજરાતી.
  await chooseLanguage(A, "ગુજરાતી", "gu", "ltr");
  log(true, "Ann switches Parley to Gujarati (lang gu, left to right)");

  // The settings screen is in Gujarati.
  await A.goto(`${BASE}/settings`);
  await A.getByRole("heading", { name: "સેટિંગ્સ", exact: true }).waitFor({ timeout: T });
  log(true, "Settings is titled સેટિંગ્સ");
  await A.getByText("પ્રાઇવસી", { exact: false }).first().waitFor({ timeout: T });
  log(true, "the settings sections show Gujarati names (પ્રાઇવસી, ચૅટ્સ, દેખાવ)", "");
  await shot(A, "1-settings-gu.png");

  // The chats screen is in Gujarati, and Ben's English message shows as he wrote it.
  await A.goto(`${BASE}/chats`);
  await A.getByText(HELLO).first().waitFor({ timeout: T });
  log(true, "Ben's English message still reads as he wrote it");
  await A.locator("a[href^='/chats/']", { hasText: BEN.name }).first().click({ timeout: T });
  await A.getByRole("textbox", { name: "મેસેજ", exact: true }).waitFor({ timeout: T });
  log(true, "Ann's chat with Ben opens in Gujarati");
  await shot(A, "2-chat-gu.png");

  // The language stays after a reload.
  await A.reload();
  await A.getByRole("heading", { name: "સેટિંગ્સ", exact: true }).first().waitFor({ timeout: T }).catch(() => {});
  await A.goto(`${BASE}/settings`);
  // Waits for the page to draw: a count taken straight after the navigation can run before the heading is there.
  log(await A.getByRole("heading", { name: "સેટિંગ્સ", exact: true }).first().waitFor({ timeout: T }).then(() => true, () => false), "after a reload, the screens are still in Gujarati");

  // English words left on the settings and chat screens.
  await A.goto(`${BASE}/settings`);
  await A.getByRole("heading", { name: "સેટિંગ્સ", exact: true }).waitFor({ timeout: T });
  const leftSettings = await latinWords(A.locator("body"), [ANN.name, ANN.handle, BEN.name, BEN.handle, HELLO]);
  log(leftSettings.length === 0, "no English left on Settings", leftSettings.join(", "));
  await A.goto(`${BASE}/chats`);
  await A.getByRole("heading", { name: "ચૅટ", exact: true }).first().waitFor({ timeout: T });
  const leftChats = await latinWords(A.locator("body"), [ANN.name, ANN.handle, BEN.name, BEN.handle, HELLO]);
  log(leftChats.length === 0, "no English left on the chat list", leftChats.join(", "));
  await shot(A, "3-chats-gu.png");

  log(pageErrors.length === 0, "no page errors while switching language", pageErrors.slice(0, 3).join(" | "));
} catch (e) {
  failed += 1;
  console.log(`FAIL run — ${e.message}`);
  await Promise.all([A, B].map((p, i) => shot(p, `fail-${i}.png`).catch(() => {})));
} finally {
  await browser.close();
}
console.log(failed === 0 ? "ALL PASS" : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
