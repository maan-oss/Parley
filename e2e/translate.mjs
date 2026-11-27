// Translating messages for the person who reads them. Ben's and Cy's Meet languages say Hindi, so their translations are
// into Hindi.
//
// Ben's browser has no translator of its own (the init script takes Chrome's built-in one away), so his first translation
// asks once whether Parley's server may do it, and after "Translate" the chat goes to the server without asking again.
// Ada's English message is translated from the menu; a Hindi message is "already in Hindi"; a message the service can't
// translate says so under it; and Ada's own messages offer no translation. Turning on "Translate new messages" in the
// chat's info translates what arrives, and turning it off hides those, while a translation Ben asked for by hand stays.
//
// Cy's browser has a stand-in for Chrome's built-in Translator and LanguageDetector (FAKE_DEVICE), so the order of
// choices can be checked: a message the device can translate is done there, with the language's download shown, and its
// words are never posted; a message in a language the device can't translate asks first, "Not now" keeps the words
// here, and asking again by hand then "Translate" uses the server.
//
// The server's translator is stood in by e2e/mock-services.mjs (PARLEY_TRANSLATE_URL), which answers "[hi] text", so the
// tests can read what was asked for. Screenshots go to OUT.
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
const CY = { name: `Cy ${R}`, handle: `cyt${R}`, pw: "translate-pass-3" };
const T = 20000;

// No translator on the device: Chrome's built-in APIs are taken away, whichever Chromium runs the test.
const NO_DEVICE = `
  Object.defineProperty(window, "Translator", { value: undefined, configurable: true, writable: true });
  Object.defineProperty(window, "LanguageDetector", { value: undefined, configurable: true, writable: true });
`;

// Stands in for Chrome's built-in Translator and LanguageDetector. Hindi script reads as Hindi, "zz:" as Esperanto (which
// this translator can't do), anything else as English. The first use of a pair downloads its model, with progress.
const FAKE_DEVICE = `
  (() => {
    const ready = new Set();
    window.__deviceCreates = 0;
    const langOf = (text) => (/[\\u0900-\\u097F]/.test(text) ? "hi" : text.startsWith("zz:") ? "eo" : "en");
    window.LanguageDetector = {
      availability: async () => "available",
      create: async () => ({ detect: async (text) => [{ detectedLanguage: langOf(text), confidence: 0.95 }] }),
    };
    window.Translator = {
      availability: async ({ sourceLanguage, targetLanguage }) =>
        sourceLanguage === "eo" ? "unavailable" : ready.has(sourceLanguage + ">" + targetLanguage) ? "available" : "downloadable",
      create: async ({ sourceLanguage, targetLanguage, monitor }) => {
        window.__deviceCreates += 1;
        const events = new EventTarget();
        if (monitor) monitor(events);
        for (const loaded of [0.25, 0.6, 1]) {
          await new Promise((r) => setTimeout(r, 400));
          const e = new Event("downloadprogress");
          e.loaded = loaded;
          events.dispatchEvent(e);
        }
        ready.add(sourceLanguage + ">" + targetLanguage);
        return { translate: async (text) => "[device-" + targetLanguage + "] " + text };
      },
    };
  })();
`;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, e.message.split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) });

async function newPage(init) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  if (init) await ctx.addInitScript(init);
  return ctx.newPage();
}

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
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// Sets the reader's first Meet language to Hindi. The languages are picked in the row's own sheet, which closes with Done.
async function readHindi(page) {
  await page.goto(`${BASE}/settings/meet`);
  await page.getByRole("button", { name: /^Languages/ }).first().click();
  const langs = page.getByRole("dialog").filter({ hasText: "Languages" }).first();
  await langs.getByPlaceholder("Search languages").fill("Hindi");
  await langs.getByRole("button", { name: /Hindi/ }).first().click();
  await langs.getByRole("button", { name: "Done", exact: true }).click();
  await langs.waitFor({ state: "detached", timeout: T });
  // The row now shows the chosen languages in their own script.
  return page.getByRole("button", { name: /^Languages/ }).first().filter({ hasText: /हिन्दी|Hindi/ }).waitFor({ timeout: T });
}

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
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
const onDevice = (page, text) => page.locator("div[id^='m-']").filter({ hasText: `[device-hi] ${text}` }).first();
// The question asked once per chat before Parley's server translates.
const serverAsk = (page) => page.getByRole("dialog").filter({ hasText: "Translate with Parley’s server?" });

// Opens a message's menu with a right click and picks an item by name.
async function menuPick(page, text, item) {
  await rowWith(page, text).getByText(text, { exact: false }).first().click({ button: "right" });
  // Short menus fold the rarer items (Pin, Select, Message info, Remind me, Save, Search the web) under More.
  const wanted = page.getByRole("menuitem", { name: item, exact: true }).first();
  await page.getByRole("menu").last().waitFor({ timeout: 5000 }).catch(() => {});
  if (!(await wanted.isVisible().catch(() => false))) await page.getByRole("menuitem", { name: "More", exact: true }).click().catch(() => {});
  await wanted.click();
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
  const B = await newPage(NO_DEVICE);
  const C = await newPage(FAKE_DEVICE);
  // Every request Cy's browser posts that carries one of these words: the words leaving the device.
  const DEVICE_TEXT = "Hello on this device";
  const OTHER_TEXT = "zz: saluton el la kafejo";
  const posted = [];
  C.on("request", (r) => {
    if (r.method() !== "POST") return;
    const body = r.postData() ?? "";
    for (const words of [DEVICE_TEXT, OTHER_TEXT]) if (body.includes(words)) posted.push(words);
  });
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CY);

  // ----- 1. Ben and Cy read Hindi -----
  await check("Ben's Hindi is saved in Meet people", readHindi(B));
  await check("Cy's Hindi is saved in Meet people", readHindi(C));

  // ----- 2. A message from Ada, translated from the menu: Ben's device can't, so Parley asks once -----
  await openChatWith(A, BEN);
  await send(A, "Hello from Koramangala");
  await send(A, "Second message");
  await send(A, "Third message");
  await openChatWith(B, ADA);
  await rowWith(B, "Hello from Koramangala").waitFor({ timeout: T });

  await menuPick(B, "Hello from Koramangala", "Translate");
  await check("with no translator on the device, Parley asks before using its server", serverAsk(B).waitFor({ timeout: T }));
  await check("the question says the words leave the device", serverAsk(B).getByText("The message’s words leave this device for translating, and aren’t kept.").waitFor({ timeout: T }));
  await shot(B, "1-ask.png");
  await serverAsk(B).getByRole("button", { name: "Translate", exact: true }).click();
  await check("Ben's translation appears under the message", translated(B, "Hello from Koramangala").waitFor({ timeout: T }));
  await check("the translation says what language it's in", B.getByText(/Translated to/).first().waitFor({ timeout: T }));
  await check("the translation says Parley’s server made it", B.getByText(/by Parley’s server/).first().waitFor({ timeout: T }));
  await shot(B, "1-translated.png");

  await rowWith(B, "[hi] Hello from Koramangala").getByRole("button", { name: "Show original", exact: true }).click();
  await check("Show original hides the translation", translated(B, "Hello from Koramangala").waitFor({ state: "detached", timeout: T }));
  await rowWith(B, "Hello from Koramangala").getByRole("button", { name: "Show translation", exact: true }).click();
  await check("Show translation brings it back", translated(B, "Hello from Koramangala").waitFor({ timeout: T }));

  // ----- 3. Edge cases: already in the language, a failure, and Ada's own messages. The answer is remembered. -----
  await send(A, "नमस्ते दोस्त");
  await menuPick(B, "नमस्ते दोस्त", "Translate");
  await check("a message already in Hindi says so", B.getByText(/already in/).first().waitFor({ timeout: T }));
  log((await serverAsk(B).count()) === 0, "the chat's answer is remembered: no second question");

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

  // ----- 5. Cy's browser translates on the device first -----
  await openChatWith(A, CY);
  await send(A, DEVICE_TEXT);
  await send(A, OTHER_TEXT);
  await openChatWith(C, ADA);
  await rowWith(C, DEVICE_TEXT).waitFor({ timeout: T });

  await menuPick(C, DEVICE_TEXT, "Translate");
  await check("the language's download shows how far it has got", C.getByText(/Getting .+ ready on this device/).first().waitFor({ timeout: T }));
  await shot(C, "4-device-downloading.png");
  await check("the device translates it", onDevice(C, DEVICE_TEXT).waitFor({ timeout: T }));
  await check("the translation says it was made on this device", C.getByText(/Translated to .+ on this device/).first().waitFor({ timeout: T }));
  log((await serverAsk(C).count()) === 0, "nothing is asked when the device can translate");
  log(!posted.includes(DEVICE_TEXT), "the words translated on the device are never posted", posted.join(", "));
  await shot(C, "5-device-translated.png");

  // A language the device can't translate: asked first, and "Not now" keeps the words on the device.
  await menuPick(C, OTHER_TEXT, "Translate");
  await check("a language the device can't translate asks before using the server", serverAsk(C).waitFor({ timeout: T }));
  await serverAsk(C).getByRole("button", { name: "Not now", exact: true }).click();
  await serverAsk(C).waitFor({ state: "detached", timeout: T });
  await C.waitForTimeout(1200);
  log((await translated(C, OTHER_TEXT).count()) === 0, "after Not now, the message isn't translated");
  log(!posted.includes(OTHER_TEXT), "after Not now, the words are never posted", posted.join(", "));

  // Asked for by hand again, the question comes back, and Translate sends it to the server.
  await menuPick(C, OTHER_TEXT, "Translate");
  await check("asking by hand after Not now asks again", serverAsk(C).waitFor({ timeout: T }));
  await serverAsk(C).getByRole("button", { name: "Translate", exact: true }).click();
  await check("then Parley’s server translates it", translated(C, OTHER_TEXT).waitFor({ timeout: T }));
  await check("and the line says the server made it", rowWith(C, `[hi] ${OTHER_TEXT}`).getByText(/by Parley’s server/).waitFor({ timeout: T }));
  log((await C.evaluate(() => window.__deviceCreates)) === 1, "the device's translator was made once, for the one pair it could do");
  await shot(C, "6-server-after-asking.png");
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
} finally {
  if (failed) process.exitCode = 1;
  await browser.close();
}
