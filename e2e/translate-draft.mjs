// Translating the words in the composer's box before they go (components/parley/draft-translate.tsx). Only this device
// translates them. The test has no translator of its own, so the browser's Translator and LanguageDetector are stood in
// for by a stub (the device's own APIs, as translate-device.ts reads them), installed for this page only. First, with no
// translator: the sheet says this device can't translate yet, and the box keeps its words. Then, with the stub: the
// translation shows, and Use translation replaces the box's words. Needs PARLEY_URL.
import { chromium } from "playwright-core";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Draft", handle: `adad${R}`, pw: "draft-pass-1" };
const BEN = { name: "Ben Draft", handle: `bend${R}`, pw: "draft-pass-2" };
const T = 20_000;
const WORDS = "Where is the station?";

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));

// The device's translator, as translate-device.ts reads it: English in, the target's tag in front of the words out.
const STUB = `
  window.LanguageDetector = { availability: async () => "available", create: async () => ({ detect: async () => [{ detectedLanguage: "en", confidence: 0.95 }] }) };
  window.Translator = { availability: async () => "available", create: async ({ targetLanguage }) => ({ translate: async (text) => "[" + targetLanguage + "] " + text }) };
`;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const A = await (await browser.newContext(desk)).newPage(); // Ada
const B = await (await browser.newContext(desk)).newPage(); // Ben

async function signUp(page, who) {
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
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

const composer = (page) => page.getByLabel("Message", { exact: true });
const sheet = (page) => page.getByRole("dialog", { name: "Translate your message", exact: true });
const translateButton = (page) => page.getByRole("button", { name: "Translate", exact: true });

try {
  await check("Ada and Ben sign up", (async () => {
    await signUp(A, ADA);
    await signUp(B, BEN);
  })());

  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name, username or phone").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(A).waitFor({ timeout: T });

  await check("the Translate button appears once the box has words, and not before", (async () => {
    if (await translateButton(A).count()) throw new Error("shown with an empty box");
    await composer(A).fill(WORDS);
    await translateButton(A).waitFor({ timeout: T });
  })());

  // No translator on this page: the sheet says so, and the words stay as they were.
  await A.evaluate(() => {
    delete window.Translator;
    delete window.LanguageDetector;
  });
  await translateButton(A).click();
  await sheet(A).waitFor({ timeout: T });
  await check("with no translator, the sheet says this device can't translate yet", (async () => {
    await sheet(A).getByRole("button", { name: "English", exact: true }).click();
    await sheet(A).getByText("This device can’t translate into English yet.", { exact: false }).waitFor({ timeout: T });
  })());
  await check("Keep my words closes the sheet, and the box keeps its words", (async () => {
    await sheet(A).getByRole("button", { name: "Keep my words", exact: true }).click();
    await sheet(A).waitFor({ state: "detached", timeout: T });
    const value = await composer(A).inputValue();
    if (value !== WORDS) throw new Error(`the box reads "${value}"`);
  })());

  // With a translator: the translation shows, and Use translation puts it in the box.
  await A.evaluate(STUB);
  await translateButton(A).click();
  await sheet(A).waitFor({ timeout: T });
  await check("with a translator, a chosen language shows the translation", (async () => {
    await sheet(A).getByText("Français", { exact: true }).first().click();
    await sheet(A).getByText(`[fr] ${WORDS}`, { exact: true }).waitFor({ timeout: T });
  })());
  await check("Use translation replaces the box's words and closes the sheet", (async () => {
    await sheet(A).getByRole("button", { name: "Use translation", exact: true }).click();
    await sheet(A).waitFor({ state: "detached", timeout: T });
    const value = await composer(A).inputValue();
    if (value !== `[fr] ${WORDS}`) throw new Error(`the box reads "${value}"`);
  })());
} catch (err) {
  log(false, "the translate-draft run", String(err?.message ?? err).split("\n")[0]);
} finally {
  await browser.close();
  console.log(failures === 0 ? "TRANSLATE DRAFT PASS" : `TRANSLATE DRAFT ${failures} FAILED`);
  process.exit(failures === 0 ? 0 : 1);
}
