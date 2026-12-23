// Languages, across two browsers. Asha (a computer) picks Hindi on the welcome screen: the screen turns at
// once, a reload is drawn in Hindi by the server (no English first), a server error arrives in Hindi, and
// she signs up into a Hindi account (<html lang="hi" dir="ltr">, with the Devanagari font loaded). Signed
// out, the sign-in screen stays in Hindi. Omar (a phone) picks Arabic: the page turns right to left and the
// layout mirrors (checked by position, and in screenshots). He signs up, Settings → Appearance preferences is Arabic and
// mirrored, a reload keeps it, and choosing English turns everything back. Signing in on Omar's phone as
// Asha, with no language picked, uses her account's Hindi. Asha then picks Español on the sign-in screen
// and signs in: that becomes her account's language, and her other open device turns French live.
// Finally English is chosen from Settings and sticks. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "language");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ASHA = { name: "Asha Bhasha", handle: `asha${R}`, pw: "bhasha-pass-1" };
const OMAR = { name: "Omar Lugha", handle: `omar${R}`, pw: "lugha-pass-2" };
const T = 20000;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
let passed = 0;
const log = (ok, label, extra = "") => {
  if (ok) passed += 1;
  else failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, e.message.split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) });
const errors = [];
const track = (page, who) => {
  page.on("pageerror", (e) => errors.push(`${who}: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" && /hydrat|did not match|Minified React error #4(18|23|25)/i.test(m.text())) errors.push(`${who} console: ${m.text().slice(0, 160)}`);
  });
  return page;
};

const htmlAttrs = (page) => page.evaluate(() => ({ lang: document.documentElement.lang, dir: document.documentElement.dir }));
const langCookie = async (ctx) => (await ctx.cookies()).find((c) => c.name === "parley_lang")?.value;
const box = async (locator) => {
  const b = await locator.boundingBox();
  if (!b) throw new Error("not on screen");
  return b;
};
// Waits for <html lang dir> to read as expected (they change in a layout effect, before paint).
async function expectHtml(page, lang, dir) {
  await page.waitForFunction(([l, d]) => document.documentElement.lang === l && document.documentElement.dir === d, [lang, dir], { timeout: T });
}

// The setup is drawn in the language just chosen: English, Hindi or Arabic here.
async function skipSetup(page) {
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: /^(Skip setup|सेटअप छोड़ें|تخطي الإعداد)$/ }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// Settings → Appearance → Language opens the list in a sheet; `name` is "Language" in the page's language.
async function openLanguages(page, name) {
  const list = page.getByRole("radiogroup", { name });
  if (await list.isVisible().catch(() => false)) return;
  await page.getByRole("button", { name: new RegExp(`^${name}`) }).first().click();
  await list.waitFor({ timeout: T });
}

// The sign-in screen has one language button; it opens the full list in a sheet, where each row is named by its own
// language (and by its English name too, when that differs).
async function pickWelcomeLanguage(page, native) {
  await page.locator('button[aria-haspopup="dialog"]').first().click();
  await page.getByRole("dialog").getByRole("radio", { name: new RegExp(native) }).click();
  await page.getByRole("dialog").waitFor({ state: "detached", timeout: T });
}

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const A = track(await ctxA.newPage(), "asha");
const B = track(await ctxB.newPage(), "omar");

try {
  // ----- 1. Asha picks Hindi before there is an account -----
  await A.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await A.goto(`${BASE}/welcome`);
  const first = await htmlAttrs(A);
  log(first.lang === "en-AU" && first.dir === "ltr", "with no choice made, the welcome screen is English, left to right", JSON.stringify(first));
  await pickWelcomeLanguage(A, "हिन्दी");
  await check("picking हिन्दी turns the welcome screen to Hindi at once", A.getByRole("button", { name: "खाता बनाएँ", exact: true }).waitFor({ timeout: T }));
  await expectHtml(A, "hi", "ltr");
  log(true, 'the document says lang="hi" dir="ltr"');
  log((await langCookie(ctxA)) === "hi", "the choice is kept in the parley_lang cookie", await langCookie(ctxA));
  log((await A.locator('button[aria-haspopup="dialog"]').first().textContent()).includes("हिन्दी"), "the language button now names हिन्दी");

  // The server draws the next page in Hindi from the cookie, so nothing shows in English first.
  const res = await A.goto(`${BASE}/welcome`);
  const served = await res.text();
  log(/<html[^>]*\blang="hi"/.test(served) && /<html[^>]*\bdir="ltr"/.test(served), "after a reload the server sends <html lang=\"hi\" dir=\"ltr\">");
  log(served.includes("सुकून भरी जगह") && !served.includes("in one calm place"), "and the page it sends is already in Hindi, with no English to flash first");
  log(served.includes("साइन इन"), "sign in is Hindi in the server's page");

  // A refusal from the server arrives as a code, and shows in Hindi.
  await A.getByLabel("यूज़रनेम", { exact: true }).fill(`nobody${R}`);
  await A.getByLabel("पासवर्ड", { exact: true }).fill("wrong-password-1");
  await A.locator("form button[type=submit]").click();
  await check("a wrong password is refused in Hindi", A.getByRole("alert").filter({ hasText: "यूज़रनेम और पासवर्ड मेल नहीं खाते।" }).waitFor({ timeout: T }));
  await A.waitForTimeout(300);
  await shot(A, "01-hindi-welcome-error.png");

  // ----- 2. Asha signs up in Hindi -----
  // Creating an account asks one thing a screen; each screen's button goes on to the next.
  const nextA = () => A.locator("form button[type=submit]").click();
  await A.getByRole("button", { name: "खाता बनाएँ", exact: true }).click();
  await check("the first question is in Hindi", A.getByRole("heading", { level: 1, name: "आपका नाम क्या है?", exact: true }).waitFor({ timeout: T }));
  await A.getByLabel("पहला नाम", { exact: true }).fill(ASHA.name);
  await nextA();
  await A.getByLabel("यूज़रनेम", { exact: true }).fill(ASHA.handle);
  await nextA();
  log((await A.getByLabel("पासवर्ड", { exact: true }).getAttribute("placeholder")) === "पासवर्ड (कम से कम 8 अक्षर)", "the password hint is Hindi, with its number filled in");
  await A.getByLabel("पासवर्ड", { exact: true }).fill(ASHA.pw);
  await nextA();
  await A.locator("#auth-birthDate").fill("2000-01-01");
  // The date of birth is the last screen (the phone number is asked for only from India).
  await nextA();
  await check("the recovery code screen is in Hindi", A.getByRole("heading", { name: "अपना रिकवरी कोड सेव करें" }).waitFor({ timeout: T }));
  await shot(A, "02-hindi-recovery.png");
  // Going on from the recovery code is a hold; the keyboard press confirms at once.
  await A.getByRole("button", { name: "मैंने सेव कर लिया", exact: true }).press("Enter");
  await skipSetup(A);
  await expectHtml(A, "hi", "ltr");
  log(true, "signed up, the app is still Hindi (lang hi, dir ltr)");

  await A.goto(`${BASE}/settings/appearance`);
  await check("Settings → Appearance preferences is in Hindi", A.getByRole("heading", { name: "दिखावट", exact: true }).waitFor({ timeout: T }));
  // The list opens in a sheet from the Language row (language-picker.tsx, LanguageSetting), named in the page's language.
  await openLanguages(A, "भाषा");
  const hiRow = A.getByRole("radiogroup", { name: "भाषा" }).getByRole("radio", { name: /हिन्दी/ });
  log((await hiRow.getAttribute("aria-checked")) === "true", "the new account's language is Hindi, checked in the list");
  log((await A.getByRole("radiogroup", { name: "भाषा" }).getByRole("radio").count()) === 68, "the list has the 68 shipped languages");
  const attrsA = await htmlAttrs(A);
  log(attrsA.lang === "hi" && attrsA.dir === "ltr", "the document has lang hi and dir ltr", JSON.stringify(attrsA));
  const devanagari = await A.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].some((f) => f.family.includes("Noto Sans Devanagari") && f.status === "loaded");
  });
  log(devanagari, "Hindi is drawn with Noto Sans Devanagari, not missing-glyph boxes");
  await A.waitForTimeout(400);
  await shot(A, "03-hindi-appearance.png");

  // Signing out keeps the welcome screen in Hindi.
  await A.goto(`${BASE}/settings`);
  await A.getByRole("button", { name: "साइन आउट करें", exact: true }).click();
  await A.getByRole("alertdialog").getByRole("button", { name: "साइन आउट करें", exact: true }).click();
  await A.waitForURL("**/welcome", { timeout: T });
  await check("after signing out, the sign-in screen is still Hindi", A.getByRole("button", { name: "साइन इन करें", exact: true }).waitFor({ timeout: T }));
  await check("with its links in Hindi", A.getByRole("button", { name: "पासवर्ड भूल गए?" }).waitFor({ timeout: T }));
  await A.waitForTimeout(300);
  await shot(A, "04-hindi-sign-in.png");

  // ----- 3. Omar picks Arabic on a phone -----
  await B.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await B.goto(`${BASE}/welcome`);
  await pickWelcomeLanguage(B, "العربية");
  await expectHtml(B, "ar", "rtl");
  log(true, 'picking العربية makes the document lang="ar" dir="rtl"');
  await check("the welcome screen is in Arabic", B.getByRole("button", { name: "تسجيل الدخول", exact: true }).waitFor({ timeout: T }));
  // Mirrored: fields run right to left.
  const fieldDir = await B.getByLabel("اسم المستخدم", { exact: true }).evaluate((el) => getComputedStyle(el).direction + " " + getComputedStyle(el).textAlign);
  log(fieldDir.startsWith("rtl"), "the fields type right to left", fieldDir);
  const servedAr = await (await B.goto(`${BASE}/welcome`)).text();
  log(/<html[^>]*\bdir="rtl"/.test(servedAr) && /<html[^>]*\blang="ar"/.test(servedAr), "a reload is served right to left from the start");
  await B.getByRole("button", { name: "تسجيل الدخول", exact: true }).waitFor({ timeout: T });
  await B.waitForTimeout(400);
  await shot(B, "05-arabic-welcome.png");

  const nextB = () => B.locator("form button[type=submit]").click();
  await B.getByRole("button", { name: "إنشاء حساب", exact: true }).click();
  await check("the first question is in Arabic", B.getByRole("heading", { level: 1, name: "ما اسمك؟", exact: true }).waitFor({ timeout: T }));
  // Mirrored: Back is on the right, where a right-to-left screen starts.
  const backBox = await box(B.locator("main button.hit-area").first());
  const barBox = await box(B.locator('[role="progressbar"]'));
  log(backBox.x + backBox.width / 2 > barBox.x + barBox.width / 2, "the create-account screens are mirrored: Back is on the right");
  await B.getByLabel("الاسم الأول", { exact: true }).fill(OMAR.name);
  await nextB();
  await B.getByLabel("اسم المستخدم", { exact: true }).fill(OMAR.handle);
  await nextB();
  await B.getByLabel("كلمة المرور", { exact: true }).fill("short");
  await B.waitForTimeout(200);
  await shot(B, "06-arabic-sign-up.png");
  await B.getByLabel("كلمة المرور", { exact: true }).fill(OMAR.pw);
  await nextB();
  await B.locator("#auth-birthDate").fill("2000-01-01");
  // The date of birth is the last screen (the phone number is asked for only from India).
  await nextB();
  await check("the recovery code screen is in Arabic", B.getByRole("heading", { name: "احفظ رمز الاسترداد" }).waitFor({ timeout: T }));
  await shot(B, "07-arabic-recovery.png");
  await B.getByRole("button", { name: "حفظته", exact: true }).press("Enter");
  await skipSetup(B);
  await expectHtml(B, "ar", "rtl");
  log(true, "signed up, the app stays right to left");

  await B.goto(`${BASE}/settings/appearance`);
  await check("Settings → Appearance preferences is in Arabic", B.getByRole("heading", { name: "المظهر", exact: true }).waitFor({ timeout: T }));
  const back = await box(B.getByRole("button", { name: "العودة إلى الإعدادات" }));
  const title = await box(B.getByRole("heading", { name: "المظهر", exact: true }));
  log(back.x > title.x, "the back button sits on the right, before the title, as Arabic reads", `back x=${Math.round(back.x)}, title x=${Math.round(title.x)}`);
  await openLanguages(B, "اللغة");
  const arRow = B.getByRole("radiogroup", { name: "اللغة" }).getByRole("radio", { name: /العربية/ });
  log((await arRow.getAttribute("aria-checked")) === "true", "Arabic is the checked language");
  const tick = await box(arRow.locator("> :last-child"));
  const label = await box(arRow.getByText("العربية", { exact: true }));
  log(tick.x < label.x, "the check sits at the end (left) of each row, as every picker's does");
  const arabicFont = await B.evaluate(async () => {
    await document.fonts.ready;
    return [...document.fonts].some((f) => f.family.includes("Noto Sans Arabic") && f.status === "loaded");
  });
  log(arabicFont, "Arabic is drawn with Noto Sans Arabic");
  await B.waitForTimeout(400);
  await shot(B, "08-arabic-appearance.png");
  await B.getByRole("radiogroup", { name: "اللغة" }).scrollIntoViewIfNeeded();
  await B.waitForTimeout(300);
  await shot(B, "09-arabic-language-list.png");

  // A reload keeps the language: the account setting, drawn by the server.
  const servedSettings = await (await B.goto(`${BASE}/settings/appearance`)).text();
  log(/<html[^>]*\bdir="rtl"/.test(servedSettings) && servedSettings.includes("المظهر"), "a reload of Settings is served in Arabic, right to left");
  await check("and shows Arabic after it loads", B.getByRole("heading", { name: "المظهر", exact: true }).waitFor({ timeout: T }));

  // Back to English.
  await openLanguages(B, "اللغة");
  await B.getByRole("radiogroup", { name: "اللغة" }).getByRole("radio", { name: /English/ }).click();
  await check("choosing English turns the screen back at once", B.getByRole("heading", { name: "Appearance", exact: true }).waitFor({ timeout: T }));
  await expectHtml(B, "en-AU", "ltr");
  log(true, "the document is English, left to right, again");
  await B.waitForTimeout(500);
  await B.reload();
  await check("and English survives a reload", B.getByRole("heading", { name: "Appearance", exact: true }).waitFor({ timeout: T }));
  log((await langCookie(ctxB)) === "en", "the cookie follows the account setting", await langCookie(ctxB));
  const backEn = await box(B.getByRole("button", { name: "Back to settings" }));
  const titleEn = await box(B.getByRole("heading", { name: "Appearance", exact: true }));
  log(backEn.x < titleEn.x, "and the header reads left to right again");
  await shot(B, "10-english-again.png");

  // ----- 4. Signing in uses the account's language -----
  await B.goto(`${BASE}/settings`);
  await B.getByRole("button", { name: "Sign out", exact: true }).click();
  await B.getByRole("alertdialog").getByRole("button", { name: "Sign out", exact: true }).click();
  await B.waitForURL("**/welcome", { timeout: T });
  // The sign-out loads the welcome screen in full: the form is filled once the page has settled, so a submit cannot
  // land before the page's scripts are running.
  await B.waitForLoadState("networkidle", { timeout: T });
  await B.getByLabel("Username", { exact: true }).fill(ASHA.handle);
  await B.getByLabel("Password", { exact: true }).fill(ASHA.pw);
  await B.locator("form button[type=submit]").click();
  await B.waitForURL("**/chats", { timeout: T });
  await expectHtml(B, "hi", "ltr");
  log(true, "signing in as Asha with no language picked uses her account's Hindi");
  await B.goto(`${BASE}/settings/appearance`);
  await check("her settings open in Hindi on this phone too", B.getByRole("heading", { name: "दिखावट", exact: true }).waitFor({ timeout: T }));
  log((await langCookie(ctxB)) === "hi", "and this browser's cookie now says Hindi");

  // A language picked on the sign-in screen becomes the account's, and reaches her other device live.
  await pickWelcomeLanguage(A, "Français");
  await check("Asha's sign-in screen turns French", A.getByRole("button", { name: "Se connecter", exact: true }).waitFor({ timeout: T }));
  await A.getByLabel("Nom d’utilisateur", { exact: true }).fill(ASHA.handle);
  await A.getByLabel("Mot de passe", { exact: true }).fill(ASHA.pw);
  await A.locator("form button[type=submit]").click();
  await A.waitForURL("**/chats", { timeout: T });
  await A.goto(`${BASE}/settings/appearance`);
  await check("signed in, her account is now French", A.getByRole("heading", { name: "Apparence", exact: true }).waitFor({ timeout: T }));
  await check("and her phone, open on Settings, turned French without a reload", B.getByRole("heading", { name: "Apparence", exact: true }).waitFor({ timeout: T }));
  const attrsB = await htmlAttrs(B);
  log(attrsB.lang === "fr" && attrsB.dir === "ltr", "with the document's lang following", JSON.stringify(attrsB));

  // ----- 5. English from Settings -----
  await openLanguages(A, "Langue");
  await A.getByRole("radiogroup", { name: "Langue" }).getByRole("radio", { name: /English/ }).click();
  await check("choosing English in Settings changes the app at once", A.getByRole("heading", { name: "Appearance", exact: true }).waitFor({ timeout: T }));
  await check("on both of her devices", B.getByRole("heading", { name: "Appearance", exact: true }).waitFor({ timeout: T }));
  await A.waitForTimeout(500);
  await A.reload();
  await check("and stays English after a reload", A.getByRole("heading", { name: "Appearance", exact: true }).waitFor({ timeout: T }));
  const finalA = await htmlAttrs(A);
  log(finalA.lang === "en-AU" && finalA.dir === "ltr", "the document is back to lang en-AU, dir ltr", JSON.stringify(finalA));
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
} finally {
  log(errors.length === 0, "no page errors or hydration mismatches", errors.slice(0, 4).join(" | "));
  console.log(`${passed} passed, ${failed} failed`);
  if (failed) process.exitCode = 1;
  await browser.close();
}
