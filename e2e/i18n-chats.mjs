// The chat screens in other languages, across two browsers. Asha (a computer) uses Parley in Hindi and Omar
// (a phone) in Arabic. Asha starts a chat with Omar and writes to him; he answers. On the chat list, the open
// chat, its menus and chat info, every label each of them sees is in their own language: the accessible
// names of buttons, links, headings, fields and menu items are checked for English words, and the main
// labels are found by role in each language. Omar's screens run right to left: his own messages sit on the
// left, the back button on the right. Day labels, unread counts and member counts use the language's own
// words and plurals. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "i18n-chats");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ASHA = { name: "Asha Bhasha", handle: `asha${R}`, pw: "chats-hindi-1" };
const OMAR = { name: "Omar Lugha", handle: `omar${R}`, pw: "chats-arabic-2" };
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
const box = async (locator) => {
  const b = await locator.boundingBox();
  if (!b) throw new Error("not on screen");
  return b;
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

// Settings → Appearance → Language opens the list in a sheet (language-picker.tsx, LanguageSetting).
async function openLanguages(page) {
  const list = page.getByRole("radiogroup", { name: "Language" });
  if (await list.isVisible().catch(() => false)) return;
  await page.getByRole("button", { name: /^Language\b/ }).first().click();
  await list.waitFor({ timeout: 30_000 });
}

// Settings → Appearance → Language. The rows are named in their own language, so these never change.
// A click that lands before the page has hydrated does nothing, so it tries again.
async function chooseLanguage(page, native, lang, dir) {
  await page.goto(`${BASE}/settings/appearance`);
  for (let i = 0; ; i++) {
    await openLanguages(page);
    await page.getByRole("radiogroup", { name: "Language" }).getByRole("radio", { name: new RegExp(native) }).click();
    const done = await page
      .waitForFunction(([l, d]) => document.documentElement.lang === l && document.documentElement.dir === d, [lang, dir], { timeout: i < 3 ? 4000 : T })
      .then(() => true, () => false);
    if (done) return;
    if (i >= 3) throw new Error(`the language didn't change to ${lang}`);
  }
}

// Words that may stay as they are in any language: people's names and usernames, the name Parley, the
// PIN, the Ctrl key cap, and the am/pm the language's own clock uses.
const allowed = (extra) => new Set(["parley", "pin", "am", "pm", "ctrl", ...extra.map((w) => w.toLowerCase())]);

// Every name and text in the accessibility tree of `scope` (buttons, links, headings, fields, menu items,
// text), less link addresses. Any Latin word of three or more letters that isn't allowed is English left behind.
async function englishLeft(scope, extra) {
  const tree = await scope.ariaSnapshot({ timeout: T });
  const ok = allowed(extra);
  const lines = tree.split("\n").filter((l) => !/^\s*- \/url:/.test(l));
  const words = new Set();
  for (const line of lines) for (const w of line.match(/[A-Za-z]{3,}/g) ?? []) if (!ok.has(w.toLowerCase()) && !/^(textbox|button|link|heading|img|list|listitem|menu|menuitem|tab|tablist|switch|dialog|region|navigation|complementary|main|banner|toolbar|status|alert|option|listbox|radio|radiogroup|checkbox|group|text|separator|paragraph|article|contentinfo|search|level|checked|disabled|expanded|pressed|selected|time|code|strong|emphasis|generic|figure|cell|row|grid|rowgroup|columnheader|mark|term|definition|log|marquee|timer|math|note|document|application|tooltip|progressbar|slider|spinbutton|meter|scrollbar|searchbox|combobox|tree|treeitem|treegrid|insertion|deletion|subscript|superscript|blockquote|caption|false|true|mixed|placeholder|url)$/.test(w)) words.add(w);
  return [...words];
}

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 }, permissions: [] });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
// Next's development error pill sits in the bottom corner and covers the send button on a phone-sized screen; a
// production build has no such overlay, so the test hides it.
for (const c of [ctxA, ctxB]) await c.addInitScript(() => {
  document.addEventListener("DOMContentLoaded", () => {
    const s = document.createElement("style");
    s.textContent = "nextjs-portal { display: none !important; }";
    document.head.appendChild(s);
  });
});
const A = track(await ctxA.newPage(), "asha");
const B = track(await ctxB.newPage(), "omar");
const ashaWords = [ASHA.name, OMAR.name, ASHA.handle, OMAR.handle].flatMap((s) => s.split(/[^A-Za-z]+/));
const omarWords = ashaWords;

try {
  await signUp(A, ASHA);
  await signUp(B, OMAR);
  // Omar opens a chat with Asha first, so her message lands in his Chats: a first message from someone who isn't your
  // contact would wait under Message requests (message-requests.mjs).
  await B.goto(`${BASE}/new/chat`);
  await B.getByPlaceholder("Name or username").fill(ASHA.handle);
  await B.locator(`button:has-text("${ASHA.name}")`).first().click();
  await B.waitForURL(/\/chats\/[^/?]+$/, { timeout: T });
  await chooseLanguage(A, "हिन्दी", "hi", "ltr");
  log(true, "Asha's Parley is in Hindi (lang hi, dir ltr)");
  await chooseLanguage(B, "العربية", "ar", "rtl");
  log(true, "Omar's Parley is in Arabic (lang ar, dir rtl)");

  // ----- 1. Asha starts a chat with Omar, in Hindi -----
  await A.goto(`${BASE}/new/chat`);
  await check("New chat is in Hindi", A.getByRole("heading", { name: "नई चैट", exact: true }).waitFor({ timeout: T }));
  await A.getByPlaceholder("नाम, यूज़रनेम या फ़ोन नंबर").fill(OMAR.handle);
  await A.locator(`button:has-text("${OMAR.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+$/, { timeout: T });
  const composerA = A.getByRole("textbox", { name: "मैसेज", exact: true });
  await check("the composer is labelled in Hindi", composerA.waitFor({ timeout: T }));
  await check("the thread is named “Omar Lugha के साथ चैट”", A.getByRole("region", { name: `${OMAR.name} के साथ चैट` }).waitFor({ timeout: T }));
  for (const name of ["वीडियो कॉल", "वॉइस कॉल", "चैट के विकल्प", "अटैच करें", "इमोजी और स्टिकर", "वॉइस मैसेज रिकॉर्ड करें"]) {
    await check(`thread button “${name}”`, A.getByRole("button", { name, exact: true }).first().waitFor({ timeout: T }));
  }
  // Search is in the chat's More menu on every size (commit b15ade3a), not a header key.
  await A.getByRole("button", { name: "चैट के विकल्प", exact: true }).first().click();
  await check("Search is in the More menu as “खोजें”", A.getByRole("menuitem", { name: "खोजें", exact: true }).waitFor({ timeout: T }));
  await A.keyboard.press("Escape");
  await composerA.fill("नमस्ते ओमर");
  await A.getByRole("button", { name: "भेजें", exact: true }).click();
  await check("Asha's message is sent", A.locator("div[id^='m-']").filter({ hasText: "नमस्ते ओमर" }).first().waitFor({ timeout: T }));
  await check("the day divider says आज (today)", A.getByText("आज", { exact: true }).first().waitFor({ timeout: T }));
  await check("the chat list is in Hindi", A.getByRole("heading", { name: "चैट", exact: true }).waitFor({ timeout: T }));
  await check("with its filters in Hindi", A.getByRole("tablist", { name: "चैट फ़िल्टर करें" }).getByRole("tab", { name: "अपठित" }).waitFor({ timeout: T }));
  await A.waitForTimeout(500);
  let left = await englishLeft(A.locator("body"), ashaWords);
  log(left.length === 0, "no English left on Asha's chat list and thread", left.join(", "));
  await shot(A, "01-hindi-thread.png");

  // The chat's menu.
  await A.getByRole("button", { name: "चैट के विकल्प", exact: true }).click();
  const menuA = A.getByRole("menu");
  await check("the chat menu opens in Hindi", menuA.getByRole("menuitem", { name: "म्यूट करें", exact: true }).waitFor({ timeout: T }));
  left = await englishLeft(menuA, ashaWords);
  log(left.length === 0, "no English in the chat menu", left.join(", "));
  await shot(A, "02-hindi-menu.png");
  await A.keyboard.press("Escape");

  // ----- 2. Omar gets it on his phone, in Arabic -----
  await B.goto(`${BASE}/chats`);
  await check("Omar's chat list is in Arabic", B.getByRole("heading", { name: "الدردشات", exact: true }).waitFor({ timeout: T }));
  await check("with Asha's message in it", B.getByText("नमस्ते ओमर").first().waitFor({ timeout: T }));
  for (const name of ["الكل", "غير المقروءة", "المجموعات", "الشخصية"]) {
    // A tab with a count (Unread, Personal) reads “name N”, so the name is matched from its start.
    await check(`filter “${name}”`, B.getByRole("tab", { name: new RegExp(`^${name}`) }).waitFor({ timeout: T }));
  }
  await check("the search field is labelled in Arabic", B.getByRole("textbox", { name: "البحث في الدردشات" }).waitFor({ timeout: T }));
  const unread = await B.locator("[data-unread]").first().getAttribute("aria-label");
  log(unread === "رسالة واحدة غير مقروءة", "the unread count uses the Arabic singular", unread ?? "");
  const nav = B.getByRole("navigation", { name: "التنقل الرئيسي" });
  await check("the tab bar is in Arabic", nav.getByRole("link").getByText("المكالمات", { exact: true }).waitFor({ timeout: T }));
  // Mirrored: the first tab (Chats) sits at the right end of the bar, the title on the right.
  const chatsTab = await box(nav.getByRole("link").getByText("الدردشات", { exact: true }));
  const settingsTab = await box(nav.getByRole("link").getByText("الإعدادات", { exact: true }));
  log(chatsTab.x > settingsTab.x, "the tab bar runs right to left", `chats x=${Math.round(chatsTab.x)}, settings x=${Math.round(settingsTab.x)}`);
  const title = await box(B.getByRole("heading", { name: "الدردشات", exact: true }));
  log(title.x + title.width > 300, "the Chats title sits on the right", `right edge ${Math.round(title.x + title.width)}`);
  await B.waitForTimeout(400);
  left = await englishLeft(B.locator("body"), omarWords);
  log(left.length === 0, "no English left on Omar's chat list", left.join(", "));
  await shot(B, "03-arabic-chat-list.png");

  // The chat list's own menu.
  await B.getByRole("button", { name: "المزيد", exact: true }).click();
  const menuB = B.getByRole("menu");
  // On a phone the menu holds only what the phone can't reach another way (New group is a row on the compose screen), so
  // the check looks for an item the phone menu does show.
  await check("the chat list menu opens in Arabic", menuB.getByRole("menuitem", { name: "الرسائل المميزة بنجمة", exact: true }).waitFor({ timeout: T }));
  left = await englishLeft(menuB, omarWords);
  log(left.length === 0, "no English in the chat list menu", left.join(", "));
  await shot(B, "04-arabic-list-menu.png");
  await B.mouse.click(195, 120);
  await menuB.waitFor({ state: "detached", timeout: T });

  // ----- 3. Omar opens the chat and answers -----
  await B.locator(`a:has-text("${ASHA.name}")`).first().click();
  await B.waitForURL(/\/chats\/[^/?]+$/, { timeout: T });
  const composerB = B.getByRole("textbox", { name: "رسالة", exact: true });
  await check("Omar's composer is labelled in Arabic", composerB.waitFor({ timeout: T }));
  for (const name of ["العودة إلى الدردشات", "مكالمة فيديو", "مكالمة صوتية", "خيارات إضافية", "إرفاق", "الرموز التعبيرية والملصقات", "تسجيل رسالة صوتية"]) {
    await check(`thread button “${name}”`, B.getByRole("button", { name, exact: true }).first().waitFor({ timeout: T }));
  }
  await check("the day divider says اليوم (today)", B.getByText("اليوم", { exact: true }).first().waitFor({ timeout: T }));
  await composerB.fill("مرحبا آشا");
  await B.getByRole("button", { name: "إرسال", exact: true }).click();
  const mine = B.locator("div[id^='m-']").filter({ hasText: "مرحبا آشا" }).first().locator("[data-bubble]");
  const theirs = B.locator("div[id^='m-']").filter({ hasText: "नमस्ते ओमर" }).first().locator("[data-bubble]");
  await check("Omar's answer is sent", mine.waitFor({ timeout: T }));
  const mineBox = await box(mine);
  const theirsBox = await box(theirs);
  log(mineBox.x < theirsBox.x, "right to left: Omar's own message sits on the left, Asha's on the right", `mine x=${Math.round(mineBox.x)}, theirs x=${Math.round(theirsBox.x)}`);
  log(mineBox.x < 40 && theirsBox.x + theirsBox.width > 350, "each bubble hugs its own side", `mine left ${Math.round(mineBox.x)}, theirs right ${Math.round(theirsBox.x + theirsBox.width)}`);
  const back = await box(B.getByRole("button", { name: "العودة إلى الدردشات", exact: true }));
  const more = await box(B.getByRole("button", { name: "خيارات إضافية", exact: true }));
  log(back.x > more.x, "the back button is on the right and the menu on the left", `back x=${Math.round(back.x)}, menu x=${Math.round(more.x)}`);
  const field = await box(composerB);
  const attach = await box(B.getByRole("button", { name: "إرفاق", exact: true }));
  // The attach button starts the row, so in Arabic it sits on the right and the field runs off to its left.
  log(attach.x > field.x + field.width / 2, "the attach button starts the row on the right, the field to its left", `attach x=${Math.round(attach.x)}, field x=${Math.round(field.x)}`);
  await B.waitForTimeout(400);
  left = await englishLeft(B.locator("body"), omarWords);
  log(left.length === 0, "no English left on Omar's open chat", left.join(", "));
  await shot(B, "05-arabic-thread.png");

  // The message menu: long press on the phone.
  const answer = B.locator("div[id^='m-']").filter({ hasText: "مرحبا آشا" }).first().getByText("مرحبا آشا");
  const ab = await box(answer);
  await B.mouse.move(ab.x + ab.width / 2, ab.y + ab.height / 2);
  await answer.dispatchEvent("pointerdown", { pointerType: "touch", clientX: ab.x + ab.width / 2, clientY: ab.y + ab.height / 2, isPrimary: true });
  await B.waitForTimeout(700);
  await answer.dispatchEvent("pointerup", { pointerType: "touch", isPrimary: true });
  const msgMenu = B.getByRole("menu");
  await check("the message menu opens in Arabic", msgMenu.getByRole("menuitem", { name: "رد", exact: true }).waitFor({ timeout: T }));
  // Message info is folded under More (المزيد) in the short menu.
  await check("with More", msgMenu.getByRole("menuitem", { name: "المزيد", exact: true }).waitFor({ timeout: T }));
  await check("and the reactions bar", B.getByRole("toolbar", { name: "التفاعل مع الرسالة" }).waitFor({ timeout: T }));
  left = await englishLeft(msgMenu, omarWords);
  log(left.length === 0, "no English in the message menu", left.join(", "));
  await B.waitForTimeout(300);
  await shot(B, "06-arabic-message-menu.png");
  await msgMenu.getByRole("menuitem", { name: "المزيد", exact: true }).click();
  await check("with Message info under it", msgMenu.getByRole("menuitem", { name: "معلومات الرسالة" }).waitFor({ timeout: T }));
  await msgMenu.getByRole("menuitem", { name: "معلومات الرسالة" }).click();
  const infoSheet = B.getByRole("dialog", { name: "معلومات الرسالة" });
  await check("Message info is in Arabic", infoSheet.getByText("تم الإرسال", { exact: true }).waitFor({ timeout: T }));
  left = await englishLeft(infoSheet, omarWords);
  log(left.length === 0, "no English in Message info", left.join(", "));
  await B.waitForTimeout(400);
  await shot(B, "07-arabic-message-info.png");
  await infoSheet.getByRole("button", { name: "إغلاق" }).click();
  await infoSheet.waitFor({ state: "detached", timeout: T });

  // ----- 4. Chat info on both sides -----
  await check("Asha sees the answer", A.locator("div[id^='m-']").filter({ hasText: "مرحبا آشا" }).first().waitFor({ timeout: T }));
  // The header is named by its visible name and status, so it is found by its hook; the translated "Contact info" is in the chat menu.
  await A.locator("button[data-chat-header]:visible").click();
  await A.waitForURL(/\/info$/, { timeout: T });
  const infoA = A.getByRole("region", { name: "कॉन्टैक्ट की जानकारी" });
  await check("Asha's chat info is in Hindi", infoA.getByRole("heading", { name: "कॉन्टैक्ट की जानकारी" }).waitFor({ timeout: T }));
  for (const name of ["ऑडियो", "वीडियो", "शेड्यूल", "चैट पर वापस जाएँ"]) {
    await check(`info button “${name}”`, infoA.getByRole("button", { name, exact: true }).waitFor({ timeout: T }));
  }
  // Mute is a row that opens its choices; Chat lock is a switch.
  await check("info row “नोटिफ़िकेशन म्यूट करें”", infoA.getByRole("button", { name: /^नोटिफ़िकेशन म्यूट करें/ }).first().waitFor({ timeout: T }));
  await check("info switch “चैट लॉक”", infoA.getByRole("switch", { name: "चैट लॉक", exact: true }).waitFor({ timeout: T }));
  // The media section: with nothing shared yet it is one row that says "None", and it opens a sheet with a tab per kind,
  // each named in Hindi.
  await check("the media section is in Hindi", (async () => {
    const row = infoA.getByRole("button", { name: /^मीडिया, लिंक और डॉक्यूमेंट/ }).first();
    await row.waitFor({ timeout: T });
    if (!/कोई नहीं/.test((await row.textContent()) ?? "")) throw new Error(`row reads “${await row.textContent()}”`);
    await row.click();
    const sheet = A.getByRole("dialog", { name: "मीडिया, लिंक और डॉक्यूमेंट", exact: true });
    for (const name of ["मीडिया", "लिंक", "डॉक्यूमेंट", "ऑडियो"]) await sheet.getByRole("tab", { name, exact: true }).waitFor({ timeout: T });
    await A.keyboard.press("Escape");
    await sheet.waitFor({ state: "detached", timeout: T });
  })());
  await check("the block row names Omar in Hindi", infoA.getByRole("button", { name: "Omar को ब्लॉक करें" }).waitFor({ timeout: T }));
  await A.waitForTimeout(500);
  left = await englishLeft(A.locator("body"), ashaWords);
  log(left.length === 0, "no English left on Asha's chat info", left.join(", "));
  await shot(A, "08-hindi-info.png");

  await B.locator("button[data-chat-header]:visible").click();
  await B.waitForURL(/\/info$/, { timeout: T });
  const infoB = B.getByRole("region", { name: "معلومات جهة الاتصال" });
  await check("Omar's chat info is in Arabic", infoB.getByRole("heading", { name: "معلومات جهة الاتصال" }).waitFor({ timeout: T }));
  for (const name of ["صوت", "فيديو", "جدولة", "العودة إلى الدردشة"]) {
    await check(`info button “${name}”`, infoB.getByRole("button", { name, exact: true }).waitFor({ timeout: T }));
  }
  await check("the mute row is in Arabic", infoB.getByRole("button", { name: /^كتم الإشعارات/ }).first().waitFor({ timeout: T }));
  await check("the media section is in Arabic", (async () => {
    const row = infoB.getByRole("button", { name: /^الوسائط والروابط والمستندات/ }).first();
    await row.waitFor({ timeout: T });
    if (!/لا شيء/.test((await row.textContent()) ?? "")) throw new Error(`row reads “${await row.textContent()}”`);
    await row.click();
    const sheet = B.getByRole("dialog", { name: "الوسائط والروابط والمستندات", exact: true });
    for (const name of ["الوسائط", "الروابط", "المستندات", "الصوت"]) await sheet.getByRole("tab", { name, exact: true }).waitFor({ timeout: T });
    await B.keyboard.press("Escape");
    await sheet.waitFor({ state: "detached", timeout: T });
  })());
  const backInfo = await box(infoB.getByRole("button", { name: "العودة إلى الدردشة", exact: true }));
  const infoTitle = await box(infoB.getByRole("heading", { name: "معلومات جهة الاتصال" }));
  log(backInfo.x > infoTitle.x, "the info header reads right to left", `back x=${Math.round(backInfo.x)}, title x=${Math.round(infoTitle.x)}`);
  // Row icons sit at the start (right) of each row, with the words after them.
  const lockSwitch = infoB.getByRole("switch", { name: "قفل الدردشة", exact: true });
  const lockSwitchBox = await box(lockSwitch);
  const lockRowBox = await box(lockSwitch.locator("xpath=ancestor::div[contains(@class,'items-center')][1]"));
  log(lockSwitchBox.x < lockRowBox.x + lockRowBox.width / 2, "the switch sits at the end (left) of its row", `switch x=${Math.round(lockSwitchBox.x)}`);
  await B.waitForTimeout(400);
  left = await englishLeft(B.locator("body"), omarWords);
  log(left.length === 0, "no English left on Omar's chat info", left.join(", "));
  await shot(B, "09-arabic-info.png");
  await infoB.evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
  await B.waitForTimeout(400);
  await shot(B, "10-arabic-info-end.png");

  // Mute from info: the sheet, its lengths and the toast are Arabic.
  await infoB.getByRole("button", { name: /^كتم الإشعارات/ }).first().click();
  const muteSheet = B.getByRole("dialog", { name: "كتم الإشعارات" });
  await check("the mute sheet is in Arabic", muteSheet.getByRole("radio", { name: /^[8٨] ساعات/ }).waitFor({ timeout: T }));
  left = await englishLeft(muteSheet, omarWords);
  log(left.length === 0, "no English in the mute sheet", left.join(", "));
  await muteSheet.getByRole("radio", { name: /^[8٨] ساعات/ }).click();
  await check("the toast says it was muted, in Arabic", B.getByText(/^تم الكتم لمدة [8٨] ساعات$/).waitFor({ timeout: T }));
  await check("and chat info says until when, in Arabic", infoB.getByText(/^مكتومة حتى/).waitFor({ timeout: T }));
  await B.waitForTimeout(400);
  await shot(B, "11-arabic-muted.png");

  // ----- 5. The other widths: Arabic on a computer, Hindi on a phone -----
  await B.setViewportSize({ width: 1280, height: 820 });
  await B.goto(B.url().replace(/\/info$/, ""));
  const listB = B.getByRole("complementary", { name: "الدردشات" });
  const threadB = B.getByRole("region", { name: `دردشة مع ${ASHA.name}` });
  await check("on a computer, Omar sees the list beside the chat", threadB.getByRole("textbox", { name: "رسالة", exact: true }).waitFor({ timeout: T }));
  const listBox = await box(listB);
  const threadBox = await box(threadB);
  log(listBox.x > threadBox.x, "the chat list sits on the right of the open chat", `list x=${Math.round(listBox.x)}, chat x=${Math.round(threadBox.x)}`);
  await B.waitForTimeout(500);
  left = await englishLeft(B.locator("body"), omarWords);
  log(left.length === 0, "no English left on Omar's computer screen", left.join(", "));
  await shot(B, "12-arabic-desktop.png");

  await A.setViewportSize({ width: 390, height: 844 });
  await A.goto(A.url().replace(/\/info$/, ""));
  await check("on a phone, Asha's chat is still Hindi", A.getByRole("button", { name: "चैट पर वापस जाएँ", exact: true }).waitFor({ timeout: T }));
  await A.waitForTimeout(500);
  left = await englishLeft(A.locator("body"), ashaWords);
  log(left.length === 0, "no English left on Asha's phone screen", left.join(", "));
  await shot(A, "13-hindi-phone-thread.png");
  await A.goto(`${BASE}/chats`);
  await A.getByRole("heading", { name: "चैट", exact: true }).waitFor({ timeout: T });
  await A.waitForTimeout(500);
  await shot(A, "14-hindi-phone-list.png");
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
