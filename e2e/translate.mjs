// Translating messages for the person who reads them. Ben's Meet languages say Hindi, so his translations are
// into Hindi. Ada's English message is translated from the menu; a Hindi message is "already in Hindi"; a message
// the service can't translate says so under it; and Ada's own messages offer no translation. Turning on
// "Translate new messages" in the chat's info translates what arrives, and turning it off hides those, while a
// translation Ben asked for by hand stays. The translator is stood in by e2e/mock-services.mjs (PARLEY_TRANSLATE_URL),
// which answers "[hi] text", so the tests can read what was asked for. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "translate");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: `Ada ${R}`, handle: `adat${R}`, pw: "translate-pass-1" };
const BEN = { name: `Ben ${R}`, handle: `bent${R}`, pw: "translate-pass-2" };
const T = 20000;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, e.message.split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) });

async function newPage() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  return ctx.newPage();
}

async function signUp(page, who) {
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("tab", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name, username or phone").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+$/, { timeout: T });
  await page.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  return page.url();
}

async function send(page, text) {
  await page.getByLabel("Message", { exact: true }).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await page.getByText(text, { exact: true }).first().waitFor({ timeout: T });
}

// A bubble is its row (the div with the message id). A translation sits inside the bubble, so rows are found by
// what they show.
const rowWith = (page, text) => page.locator("div[id^='m-']").filter({ hasText: text }).first();
const translated = (page, text) => page.locator("div[id^='m-']").filter({ hasText: `[hi] ${text}` }).first();

// Opens a message's menu with a right click and picks an item by name.
async function menuPick(page, text, item) {
  await rowWith(page, text).getByText(text, { exact: false }).first().click({ button: "right" });
  await page.getByRole("menuitem", { name: item, exact: true }).click();
}

// Turns "Translate new messages" on or off for the open chat. The chat's info is opened and left in the app (not by
// a page load), so the translations already on screen are kept. The switch is saved before the page moves on.
async function setAutoTranslate(page, on) {
  await page.locator("button[data-chat-header]:visible").click();
  await page.waitForURL(/\/info$/, { timeout: T });
  const sw = page.getByRole("switch", { name: "Translate new messages" });
  await sw.waitFor({ timeout: T });
  if ((await sw.getAttribute("aria-checked")) !== (on ? "true" : "false")) {
    const saved = page.waitForResponse((r) => r.request().method() === "POST" && (r.request().postData() ?? "").includes("autoTranslate"), { timeout: T });
    await sw.click();
    await saved;
  }
  await page.locator(`[role=switch][aria-label="Translate new messages"][aria-checked="${on ? "true" : "false"}"]`).waitFor({ timeout: T });
  await page.goBack();
  await page.waitForURL((u) => !u.pathname.endsWith("/info"), { timeout: T });
  await page.locator("div[id^='m-']").first().waitFor({ timeout: T });
}

try {
  const A = await newPage();
  const B = await newPage();
  await signUp(A, ADA);
  await signUp(B, BEN);

  // ----- 1. Ben reads Hindi -----
  await B.goto(`${BASE}/settings/meet`);
  // The languages are picked in the row's own sheet, which closes with Done.
  await B.getByRole("button", { name: /^Languages/ }).first().click();
  const langs = B.getByRole("dialog").filter({ hasText: "Languages" }).first();
  await langs.getByPlaceholder("Search languages").fill("Hindi");
  await langs.getByRole("button", { name: /Hindi/ }).first().click();
  await langs.getByRole("button", { name: "Done", exact: true }).click();
  await langs.waitFor({ state: "detached", timeout: T });
  // The row now shows the chosen languages in their own script.
  await check("Ben's Hindi is saved in Meet people", B.getByRole("button", { name: /^Languages/ }).first().filter({ hasText: /हिन्दी|Hindi/ }).waitFor({ timeout: T }));

  // ----- 2. A message from Ada, translated from the menu -----
  await openChatWith(A, BEN);
  await send(A, "Hello from Koramangala");
  await send(A, "Second message");
  await send(A, "Third message");
  await openChatWith(B, ADA);
  await rowWith(B, "Hello from Koramangala").waitFor({ timeout: T });

  await menuPick(B, "Hello from Koramangala", "Translate");
  await check("Ben's translation appears under the message", translated(B, "Hello from Koramangala").waitFor({ timeout: T }));
  await check("the translation says what language it's in", B.getByText(/Translated to/).first().waitFor({ timeout: T }));
  await shot(B, "1-translated.png");

  await rowWith(B, "[hi] Hello from Koramangala").getByRole("button", { name: "Show original", exact: true }).click();
  await check("Show original hides the translation", translated(B, "Hello from Koramangala").waitFor({ state: "detached", timeout: T }));
  await rowWith(B, "Hello from Koramangala").getByRole("button", { name: "Show translation", exact: true }).click();
  await check("Show translation brings it back", translated(B, "Hello from Koramangala").waitFor({ timeout: T }));

  // ----- 3. Edge cases: already in the language, a failure, and Ada's own messages -----
  await send(A, "नमस्ते दोस्त");
  await menuPick(B, "नमस्ते दोस्त", "Translate");
  await check("a message already in Hindi says so", B.getByText(/already in/).first().waitFor({ timeout: T }));

  await send(A, "boom now");
  await menuPick(B, "boom now", "Translate");
  await check("a message the service can't translate says so under it", B.getByText("This message couldn’t be translated. Try again in a moment.", { exact: true }).waitFor({ timeout: T }));

  await rowWith(A, "Hello from Koramangala").getByText("Hello from Koramangala", { exact: false }).first().click({ button: "right" });
  await A.getByRole("menuitem", { name: "Reply", exact: true }).waitFor({ timeout: T });
  const offeredToAda = await A.getByRole("menuitem", { name: "Translate", exact: true }).count();
  log(offeredToAda === 0, "Ada's own messages offer no translation", `${offeredToAda} offered`);
  await A.keyboard.press("Escape");

  // ----- 4. Translate new messages, from the chat's info (in the app, so nothing reloads) -----
  await setAutoTranslate(B, true);
  await check("with the switch on, a message from Ada is translated as it arrives", translated(B, "Third message").waitFor({ timeout: T }));
  await shot(B, "2-auto-translated.png");

  await setAutoTranslate(B, false);
  await check("with the switch off, automatic translations go back to the original", translated(B, "Third message").waitFor({ state: "detached", timeout: T }));
  await check("a translation asked for by hand stays on", translated(B, "Hello from Koramangala").waitFor({ timeout: T }));

  await send(A, "Fourth message");
  await rowWith(B, "Fourth message").waitFor({ timeout: T });
  await B.waitForTimeout(1200);
  const translatedAnyway = await translated(B, "Fourth message").count();
  log(translatedAnyway === 0, "messages that arrive with the switch off are not translated", `${translatedAnyway} translated`);
  await shot(B, "3-switch-off.png");
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
} finally {
  if (failed) process.exitCode = 1;
  await browser.close();
}
