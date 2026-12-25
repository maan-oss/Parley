// Calls in other languages, across two browsers. Sofia (a computer) uses Parley in French and Layla (a phone)
// in Arabic. Sofia rings Layla with a voice call from the Calls tab; Layla answers on the Arabic ring screen.
// Then Layla rings Sofia back with a video call from her call log's menu, and Sofia answers. Each books a
// scheduled call, and each opens the call log. Along the way the main labels are found by role in each
// language, the accessible names on the Calls tab are checked for English words, call times use the
// language's own digits, and Layla's screens run right to left: the minimise button on the right, end call on
// the left of the controls, and the calendar's weekdays run from the right. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "i18n-calls");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const SOFIA = { name: "Sofia Lopez", handle: `sofia${R}`, pw: "Calls-spanish-1" };
const LAYLA = { name: "Layla Hassan", handle: `layla${R}`, pw: "Calls-arabic-2" };
const T = 20000;

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
});
let failed = 0;
let passed = 0;
const log = (ok, label, extra = "") => {
  if (ok) passed += 1;
  else failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, e.message.split("\n")[0]));
const shot = async (page, name) => {
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, name) });
};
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
const middle = (b) => b.x + b.width / 2;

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

// Arabic: any Latin word of three or more letters in the accessibility tree that isn't a name, a role or allowed.
const ROLE_WORDS = /^(textbox|button|link|heading|img|list|listitem|menu|menuitem|tab|tablist|switch|dialog|region|navigation|complementary|main|banner|toolbar|status|alert|option|radio|radiogroup|checkbox|group|text|separator|paragraph|article|contentinfo|search|level|checked|disabled|expanded|pressed|selected|time|generic|figure|timer|note|document|application|slider|progressbar|tooltip|false|true|mixed|placeholder|url)$/;
async function englishLeft(scope, names) {
  const ok = new Set(["parley", "am", "pm", ...names.flatMap((s) => s.split(/[^A-Za-z]+/)).map((w) => w.toLowerCase())]);
  const tree = await scope.ariaSnapshot({ timeout: T });
  const words = new Set();
  for (const line of tree.split("\n").filter((l) => !/^\s*- \/url:/.test(l))) {
    for (const w of line.match(/[A-Za-z]{3,}/g) ?? []) if (!ok.has(w.toLowerCase()) && !ROLE_WORDS.test(w)) words.add(w);
  }
  return [...words];
}

// French is written in Latin letters too, so there the check is for the English words these screens used
// (not role names such as "link" or "log", which the snapshot prints).
const ENGLISH = ["Call", "Calls", "call", "Recent", "Incoming", "Outgoing", "Missed", "missed", "Schedule", "scheduled", "Upcoming", "Keypad", "New", "Join", "Share", "Link", "Voice", "Favourites", "Filter", "All", "options", "Today", "Tomorrow", "Done", "Mute", "camera", "screen", "Ringing", "ended", "Delete"];
async function englishWords(scope) {
  const tree = await scope.ariaSnapshot({ timeout: T });
  const found = new Set();
  for (const line of tree.split("\n").filter((l) => !/^\s*- \/url:/.test(l))) for (const w of line.replace(/^\s*- [a-z]+\b/, "").match(/[A-Za-z]+/g) ?? []) if (ENGLISH.includes(w)) found.add(w);
  return [...found];
}

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const A = track(await ctxA.newPage(), "sofia");
const B = track(await ctxB.newPage(), "layla");
const names = [SOFIA.name, LAYLA.name, SOFIA.handle, LAYLA.handle];

try {
  await signUp(A, SOFIA);
  await signUp(B, LAYLA);
  await chooseLanguage(A, "Français", "fr", "ltr");
  log(true, "Sofia's Parley is in French");
  await chooseLanguage(B, "العربية", "ar", "rtl");
  log(true, "Layla's Parley is in Arabic (dir rtl)");

  // They become contacts: Sofia starts a chat with Layla.
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Nom, nom d’utilisateur ou téléphone").fill(LAYLA.handle);
  await A.locator(`button:has-text("${LAYLA.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+$/, { timeout: T });

  // ----- 1. A voice call: Sofia rings Layla from the Calls tab -----
  await A.goto(`${BASE}/calls`);
  await check("Sofia's Calls tab is titled Appels", A.getByRole("heading", { name: "Appels", exact: true }).waitFor({ timeout: T }));
  for (const name of ["Nouvel appel", "Options du journal d’appels"]) {
    await check(`Calls header button “${name}”`, A.getByRole("button", { name, exact: true }).waitFor({ timeout: T }));
  }
  // Scheduling and the keypad live in the options menu.
  await A.getByRole("button", { name: "Options du journal d’appels", exact: true }).click();
  // Parley has no phone numbers, so there is no keypad: the menu offers scheduling.
  await check("the options menu offers Programmer un appel", A.getByRole("menuitem", { name: "Programmer un appel", exact: true }).waitFor({ timeout: T }));
  await A.keyboard.press("Escape");
  await check("the call filter is in French", A.getByRole("tablist", { name: "Filtrer les appels" }).getByRole("tab", { name: "Manqués" }).waitFor({ timeout: T }));
  await A.getByRole("button", { name: "Nouvel appel", exact: true }).click();
  // On a computer the picker opens beside the log, titled as a page.
  await check("the picker is titled Appeler quelqu’un", A.getByRole("heading", { name: "Appeler quelqu’un", exact: true }).waitFor({ timeout: T }));
  await A.getByRole("button", { name: `Appeler ${LAYLA.name} en vocal`, exact: true }).click();
  await A.waitForURL(/\/call\//, { timeout: T });
  await check("Sofia's call screen says Sonnerie…", A.getByRole("status").filter({ hasText: "Sonnerie…" }).first().waitFor({ timeout: T }));
  for (const name of ["Couper le micro", "Activer la caméra", "Partager l’écran", "Annuler l’appel", "Réduire l’appel"]) {
    await check(`call control “${name}”`, A.getByRole("button", { name, exact: true }).waitFor({ timeout: T }));
  }

  const ring = B.getByRole("dialog", { name: "مكالمة واردة" });
  await check("Layla's phone rings in Arabic", ring.waitFor({ timeout: T }));
  await check("the ring says مكالمة صوتية واردة", ring.getByText("مكالمة صوتية واردة", { exact: true }).waitFor({ timeout: T }));
  const decline = await box(ring.getByRole("button", { name: "رفض", exact: true }));
  const accept = await box(ring.getByRole("button", { name: "قبول", exact: true }));
  log(middle(decline) > middle(accept), "the ring's buttons are mirrored: decline on the right", `decline x=${Math.round(middle(decline))}, accept x=${Math.round(middle(accept))}`);
  await shot(B, "01-arabic-ring.png");
  await ring.getByRole("button", { name: "قبول", exact: true }).click();
  await B.waitForURL(/\/call\//, { timeout: T });

  const endA = A.getByRole("button", { name: "Raccrocher", exact: true });
  await check("once connected, Sofia can Raccrocher", endA.waitFor({ timeout: T }));
  await A.waitForFunction(() => [...document.querySelectorAll('[role="status"]')].some((e) => /^\d+:\d\d$/.test(e.textContent.trim())), null, { timeout: T }).then(
    () => log(true, "Sofia's call time ticks (0:0x)"),
    () => log(false, "Sofia's call time ticks (0:0x)"),
  );
  // Arabic digits are whatever the browser's Arabic number format gives (Arabic-Indic or Western).
  const arDigits = await B.evaluate(() => [...Array(10).keys()].map((i) => new Intl.NumberFormat("ar").format(i)).join(""));
  const arTime = new RegExp(`[${arDigits}]+:[${arDigits}]{2}`);
  await B.waitForFunction((src) => [...document.querySelectorAll('[role="status"]')].some((e) => new RegExp(`^${src}$`).test(e.textContent.trim())), arTime.source, { timeout: T }).then(
    () => log(true, "Layla's call time is written with the Arabic number format"),
    () => log(false, "Layla's call time is written with the Arabic number format"),
  );
  const muteB = B.getByRole("button", { name: "كتم الصوت", exact: true });
  const endB = B.getByRole("button", { name: "إنهاء المكالمة", exact: true });
  const minB = B.getByRole("button", { name: "تصغير المكالمة", exact: true });
  await check("Layla's controls are in Arabic", Promise.all([muteB, endB, minB, B.getByRole("button", { name: "تشغيل الكاميرا", exact: true }), B.getByRole("button", { name: "خيارات إضافية", exact: true })].map((l) => l.waitFor({ timeout: T }))));
  // On a phone, sharing the screen is in the call's ••• sheet, as WhatsApp has it.
  await check("Layla's More sheet offers screen sharing in Arabic", (async () => {
    await B.getByRole("button", { name: "خيارات إضافية", exact: true }).click();
    await B.getByRole("dialog", { name: "خيارات إضافية", exact: true }).getByRole("button", { name: "مشاركة الشاشة", exact: true }).waitFor({ timeout: T });
    await B.keyboard.press("Escape");
  })());
  const muteBox = await box(muteB);
  const endBox = await box(endB);
  const minBox = await box(minB);
  log(middle(endBox) < middle(muteBox), "the call controls run right to left: end call is the leftmost", `end x=${Math.round(middle(endBox))}, mute x=${Math.round(middle(muteBox))}`);
  log(middle(minBox) > 195, "the minimise button sits on the right", `x=${Math.round(middle(minBox))}`);
  log(endBox.y > minBox.y && endBox.x >= 0 && endBox.x + endBox.width <= 390, "the controls fit on the phone", `end at ${Math.round(endBox.x)},${Math.round(endBox.y)}`);
  await shot(A, "02-spanish-call-screen.png");
  await shot(B, "03-arabic-call-screen.png");
  let left = await englishLeft(B.locator("body"), names);
  log(left.length === 0, "no English on Layla's call screen", left.join(", "));

  await endA.click();
  await check("Sofia sees Appel terminé", A.getByRole("status").filter({ hasText: "Appel terminé" }).first().waitFor({ timeout: T }));
  await check("Layla sees انتهت المكالمة", B.getByRole("status").filter({ hasText: "انتهت المكالمة" }).first().waitFor({ timeout: T }));
  await A.getByRole("button", { name: "Terminé", exact: true }).click();
  await A.waitForURL("**/calls", { timeout: T });
  await B.getByRole("button", { name: "تم", exact: true }).click();
  // Done goes back to the screen the call was answered on (Layla was in Settings), as WhatsApp's does.
  await check("Done takes Layla back to the screen she answered on", B.waitForURL((u) => !u.pathname.startsWith("/call/"), { timeout: T }));
  await B.goto(`${BASE}/calls`);

  // ----- 2. A video call: Layla rings back from her call log's menu -----
  await check("Layla's Calls tab is titled المكالمات", B.getByRole("heading", { name: "المكالمات", exact: true }).waitFor({ timeout: T }));
  const rowB = B.locator("li").filter({ hasText: SOFIA.name }).first();
  await check("Layla's call log shows the incoming call (واردة)", rowB.getByText(/واردة/).waitFor({ timeout: T }));
  const rowText = (await rowB.innerText()).replace(/\s+/g, " ");
  log(arTime.test(rowText) && /واردة · /.test(rowText), "the call's length follows, in the Arabic number format", rowText);
  await rowB.locator("div").first().click({ button: "right" });
  const menuB = B.getByRole("menu");
  await check("the call log menu is in Arabic", menuB.getByRole("menuitem", { name: "حذف من سجل المكالمات" }).waitFor({ timeout: T }));
  await menuB.getByRole("menuitem", { name: "مكالمة فيديو", exact: true }).click();
  await B.waitForURL(/\/call\/.*media=video/, { timeout: T });
  const ringA = A.getByRole("dialog", { name: "Appel entrant" });
  await check("Sofia's ring says Appel vidéo entrant", ringA.getByText("Appel vidéo entrant", { exact: true }).waitFor({ timeout: T }));
  await ringA.getByRole("button", { name: "Accepter", exact: true }).click();
  await A.waitForURL(/\/call\//, { timeout: T });
  await check("on video, Layla's camera button says إيقاف الكاميرا", B.getByRole("button", { name: "إيقاف الكاميرا", exact: true }).waitFor({ timeout: T }));
  await check("and Sofia's says Désactiver la caméra", A.getByRole("button", { name: "Désactiver la caméra", exact: true }).waitFor({ timeout: T }));
  await check("Layla sees her own video, labelled in Arabic", B.getByLabel("الفيديو الخاص بك", { exact: true }).waitFor({ timeout: T }));
  const selfBox = await box(B.getByLabel("الفيديو الخاص بك", { exact: true }));
  log(selfBox.x < 195, "Layla's own video floats at the left (the end side)", `x=${Math.round(selfBox.x)}`);
  await B.waitForTimeout(1500);
  await shot(B, "04-arabic-video-call.png");
  await shot(A, "05-spanish-video-call.png");
  await B.getByRole("button", { name: "إنهاء المكالمة", exact: true }).click();
  await check("the video call ends for Sofia", A.getByRole("status").filter({ hasText: "Appel terminé" }).first().waitFor({ timeout: T }));
  await A.getByRole("button", { name: "Terminé", exact: true }).click();
  await B.getByRole("button", { name: "تم", exact: true }).click();

  // ----- 3. A scheduled call, booked in each language -----
  await A.waitForURL("**/calls", { timeout: T });
  await A.getByRole("button", { name: "Options du journal d’appels", exact: true }).click();
  await A.getByRole("menuitem", { name: "Programmer un appel", exact: true }).click();
  const sheetA = A.getByRole("dialog", { name: "Programmer un appel" }).or(A.getByRole("region", { name: "Programmer un appel" }));
  await check("Sofia's schedule sheet is in French", sheetA.waitFor({ timeout: T }));
  // The Calls tab's sheet on a phone, its pane on a computer (calls.tsx PaneForm), schedule.tsx either way: the person, when it
  // starts (a day and a time, each in a pill), and the call type in a small menu.
  await check("schedule label “Avec”", sheetA.getByText("Avec", { exact: true }).waitFor({ timeout: T }));
  await check("the times are labelled “Heure”", sheetA.getByRole("region", { name: "Heure", exact: true }).waitFor({ timeout: T }));
  await check("the start reads “Début”", sheetA.getByText("Début", { exact: true }).waitFor({ timeout: T }));
  await check("the call type reads Type d’appel, Vocal", sheetA.getByRole("button", { name: /^Type d’appel/ }).filter({ hasText: "Vocal" }).waitFor({ timeout: T }));
  // Its day opens the month calendar over the form, whose days are named by their weekday and long date in the language
  // (schedule.tsx longDay). The calendar opens on the month of the time picked: late on a month's last day that is tomorrow,
  // in the next month, so the day looked for is today or tomorrow.
  await sheetA.getByRole("button", { name: /^Début: / }).first().click();
  const daysFr = await A.evaluate(() => [0, 1].map((n) => new Intl.DateTimeFormat("fr", { weekday: "long", day: "numeric", month: "long" }).format(Date.now() + n * 86_400_000)));
  await check("today's day is named in French on the calendar", A.locator("[data-date-picker]").getByRole("button", { name: new RegExp(`^(${daysFr.join("|")})`) }).first().waitFor({ timeout: T }));
  await A.keyboard.press("Escape");
  await A.locator("[data-date-picker]").waitFor({ state: "detached", timeout: T });
  await shot(A, "06-spanish-schedule.png");
  await sheetA.getByRole("button", { name: "Programmer l’appel", exact: true }).click();
  const upcomingA = A.getByRole("region", { name: "Appels à venir" });
  await check("the booked call shows under Appels à venir", upcomingA.waitFor({ timeout: T }));
  await check("counted as 1 programmé", upcomingA.getByText("1 programmé", { exact: true }).waitFor({ timeout: T }));

  await B.waitForURL("**/calls", { timeout: T });
  await B.getByRole("button", { name: "خيارات سجل المكالمات", exact: true }).click();
  await B.getByRole("menuitem", { name: "جدولة مكالمة", exact: true }).click();
  const sheetB = B.getByRole("dialog", { name: "جدولة مكالمة" }).or(B.getByRole("region", { name: "جدولة مكالمة" }));
  await check("Layla's schedule sheet is in Arabic", sheetB.waitFor({ timeout: T }));
  await check("schedule label “مع”", sheetB.getByText("مع", { exact: true }).waitFor({ timeout: T }));
  await check("the times are labelled “الوقت”", sheetB.getByRole("region", { name: "الوقت", exact: true }).waitFor({ timeout: T }));
  await sheetB.getByRole("button", { name: /^يبدأ: / }).first().click();
  const pickerB = B.locator("[data-date-picker]");
  const daysAr = await B.evaluate(() => [0, 1].map((n) => new Intl.DateTimeFormat("ar", { weekday: "long", day: "numeric", month: "long" }).format(Date.now() + n * 86_400_000)));
  await check("today's day is named in Arabic on the calendar", pickerB.getByRole("button", { name: new RegExp(`^(${daysAr.join("|")})`) }).first().waitFor({ timeout: T }));
  // The calendar's weekday headings run right to left: the first one is on the right.
  const weekdays = pickerB.locator("div.grid.grid-cols-7").first().locator("span");
  const firstWeekday = await box(weekdays.first());
  const lastWeekday = await box(weekdays.last());
  log(firstWeekday.x > lastWeekday.x, "the calendar runs right to left: its first weekday is on the right", `first x=${Math.round(firstWeekday.x)}, last x=${Math.round(lastWeekday.x)}`);
  await B.keyboard.press("Escape");
  await pickerB.waitFor({ state: "detached", timeout: T });
  // Sofia's call is in Layla's diary too, so its time is taken: hers opens on the next free half hour.
  await sheetB.getByRole("button", { name: "جدولة المكالمة", exact: true }).scrollIntoViewIfNeeded();
  await shot(B, "07-arabic-schedule.png");
  left = await englishLeft(sheetB, names);
  log(left.length === 0, "no English in Layla's schedule sheet", left.join(", "));
  await sheetB.getByRole("button", { name: "جدولة المكالمة", exact: true }).click();
  const upcomingB = B.getByRole("region", { name: "المكالمات القادمة" });
  await check("Layla's booked call shows under المكالمات القادمة", upcomingB.waitFor({ timeout: T }));
  await check("both calls counted with the Arabic dual (مكالمتان مجدولتان)", upcomingB.getByText("مكالمتان مجدولتان", { exact: true }).waitFor({ timeout: T }));

  // ----- 4. The call log in each language -----
  await A.goto(`${BASE}/calls`);
  await check("Sofia's log has its Récents heading", A.getByRole("heading", { name: "Récents", exact: true }).waitFor({ timeout: T }));
  const rowsA = A.locator("li").filter({ hasText: LAYLA.name });
  await check("her outgoing voice call reads Sortant", rowsA.filter({ hasText: "Sortant" }).first().waitFor({ timeout: T }));
  await check("her incoming video call reads Entrant", rowsA.filter({ hasText: "Entrant" }).first().waitFor({ timeout: T }));
  await check("the row's button says Appeler Layla Hassan en vidéo", A.getByRole("button", { name: `Appeler ${LAYLA.name} en vidéo`, exact: true }).first().waitFor({ timeout: T }));
  await A.waitForTimeout(400);
  left = await englishWords(A.locator("body"));
  log(left.length === 0, "no English on Sofia's Calls tab", left.join(", "));
  await shot(A, "08-spanish-calls-tab.png");
  await A.getByRole("button", { name: "Options du journal d’appels", exact: true }).click();
  await check("the log menu is in French", A.getByRole("menu").getByRole("menuitem", { name: "Effacer le journal d’appels" }).waitFor({ timeout: T }));
  await A.keyboard.press("Escape");

  await B.goto(`${BASE}/calls`);
  await check("Layla's log has its الأخيرة heading", B.getByRole("heading", { name: "الأخيرة", exact: true }).waitFor({ timeout: T }));
  const outB = B.locator("li").filter({ hasText: SOFIA.name }).filter({ hasText: "صادرة" }).first();
  await check("her outgoing video call reads صادرة", outB.waitFor({ timeout: T }));
  const title = await box(B.getByRole("heading", { name: "المكالمات", exact: true }));
  const plus = await box(B.getByRole("button", { name: "مكالمة جديدة", exact: true }));
  log(title.x > plus.x, "the Calls title is on the right, the new call button on the left", `title x=${Math.round(title.x)}, + x=${Math.round(plus.x)}`);
  // The row's avatar: Sofia's initials on her picture.
  const avatar = await box(outB.getByText(SOFIA.name.split(" ").map((w) => w[0]).join(""), { exact: true }).first());
  const callBtn = await box(outB.getByRole("button", { name: `مكالمة فيديو مع ${SOFIA.name}`, exact: true }));
  log(avatar.x > callBtn.x, "a log row runs right to left: avatar right, call button left", `avatar x=${Math.round(avatar.x)}, button x=${Math.round(callBtn.x)}`);
  await B.waitForTimeout(400);
  left = await englishLeft(B.locator("body"), names);
  log(left.length === 0, "no English on Layla's Calls tab", left.join(", "));
  await shot(B, "09-arabic-calls-tab.png");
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
