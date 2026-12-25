// Business tools, across two browsers: Sam runs a tea shop and Cleo is a customer. Sam turns Business tools on (the account
// gets the usual labels and a quick reply), sets a category, a description, a greeting, an away note and opening hours that
// have him closed now. Cleo opens a chat with him: the greeting shows at the top and the away note above the box, drawn by her
// own app from his public profile (nothing is sent), and his header and info show the Business mark and his category. Away
// now and removing the hours change her away note live. Sam answers with a quick reply picked by typing "/", puts a label on
// Cleo's chat and filters by it, adds a catalogue item with a photo and a price, and sends it into the chat as a card; Cleo
// asks about it, and her words carry the item as a quote. The server's copy of the card holds nothing of the item. Turning
// Business tools off takes the mark away from Cleo's screen. Needs PARLEY_URL and DATABASE_URL. Screenshots go to OUT.
import { chromium } from "playwright-core";
import { DB_URL, withDb } from "./support/db.mjs";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "business");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the stored profile and documents");
const R = Date.now().toString(36).slice(-5);
const SAM = { name: "Sam Chai", handle: `samchai${R}`, pw: "business-Pass-1" };
const CLEO = { name: "Cleo Buyer", handle: `cleo${R}`, pw: "business-Pass-2" };
const GREETING = `Namaste! Thanks for writing to Sam's Chai ${R}.`;
const AWAY = `We're closed right now ${R}. We'll reply when we open.`;
const DESCRIPTION = `Fresh masala chai and snacks ${R}`;
const QUICK_TEXT = `We open at nine every morning ${R}`;
const ITEM = "Masala chai";
const T = 30000;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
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
  await page.locator("div[id^='m-']").filter({ hasText: text }).first().waitFor({ timeout: T });
}

// A switch is clicked until it shows the state asked for: a click that lands before the page has hydrated does nothing.
async function flip(page, name, on) {
  const sw = page.getByRole("switch", { name, exact: true }).first();
  await sw.waitFor({ timeout: T });
  for (let i = 0; i < 10 && (await sw.getAttribute("aria-checked")) !== String(on); i++) {
    await sw.click();
    await page.waitForTimeout(500);
  }
  await page.locator(`[role=switch][aria-label="${name}"][aria-checked="${on}"]`).first().waitFor({ timeout: T });
}

// A settings row that opens a sheet, by the start of its name.
async function openRow(page, title, dialog) {
  const row = page.locator("[data-business-settings]").getByRole("button", { name: new RegExp(`^${title}`) }).first();
  const sheet = page.getByRole("dialog", { name: dialog ?? title });
  for (let i = 0; i < 6; i++) {
    await row.click();
    if (await sheet.waitFor({ timeout: 1500 }).then(() => true, () => false)) break;
  }
  return sheet;
}

// Writes a profile field in its sheet and saves it.
async function writeField(page, title, text) {
  const sheet = await openRow(page, title);
  const box = sheet.getByRole("textbox", { name: title, exact: true });
  await box.fill(text);
  await sheet.getByRole("button", { name: "Save", exact: true }).click();
  await sheet.waitFor({ state: "detached", timeout: T });
}

// Opens the attach menu and picks an item. A click before the page has hydrated is retried.
async function attach(page, label) {
  const item = page.getByRole("button", { name: label, exact: true });
  for (let i = 0; i < 6; i++) {
    await page.getByRole("button", { name: "Attach", exact: true }).click();
    // The less used ones are behind More.
    if (!(await item.waitFor({ timeout: 700 }).then(() => true, () => false))) await page.locator("[data-attach=more]").click({ timeout: 800 }).catch(() => {});
    if (await item.waitFor({ timeout: 1500 }).then(() => true, () => false)) break;
  }
  await item.click();
}

const storedDoc = (handle) =>
  withDb(async (db) => {
    const u = await db.one("SELECT id FROM users WHERE handle = ?", handle);
    return JSON.parse((await db.one("SELECT json FROM docs WHERE user_id = ?", u.id)).json);
  });
const storedProfile = (handle) => withDb(async (db) => db.one("SELECT p.* FROM business_profiles p JOIN users u ON u.id = p.user_id WHERE u.handle = ?", handle));

// A small PNG, drawn in the page, for the catalogue item's photo.
async function makePng(page, name) {
  const dataUrl = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 480;
    const x = c.getContext("2d");
    x.fillStyle = "#c2541d";
    x.fillRect(0, 0, 640, 480);
    x.fillStyle = "#fff";
    x.font = "bold 64px sans-serif";
    x.fillText("Chai", 220, 260);
    return c.toDataURL("image/png");
  });
  const file = path.join(OUT, name);
  fs.writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));
  return file;
}

// Both browsers keep their clocks in UTC, so "closed now" can be set up the same whatever the machine's zone.
const desk = { viewport: { width: 1280, height: 820 }, timezoneId: "UTC" };
const ctxS = await browser.newContext(desk);
const ctxC = await browser.newContext(desk);
const S = await ctxS.newPage();
const C = await ctxC.newPage();
const errors = [];
for (const [n, p] of [["Sam", S], ["Cleo", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(S, SAM);
  await signUp(C, CLEO);

  // ===== 1. Turning Business tools on =====
  await S.goto(`${BASE}/settings/business`);
  await S.locator("[data-business-settings]").waitFor({ timeout: T });
  await check("Business tools start off, with what they offer said", S.getByText("Parley for business", { exact: true }).waitFor({ timeout: T }));
  await flip(S, "Business account", true);
  await check("turning it on shows the profile, hours, notes and tools", S.getByRole("button", { name: /^Category/ }).waitFor({ timeout: T }));
  log(!!(await storedProfile(SAM.handle))?.enabled, "the server keeps the business profile, on");
  await S.waitForTimeout(800);
  let doc = await storedDoc(SAM.handle);
  // Label names and quick replies are sealed for Sam's own devices (lib/e2e/own.ts): the server keeps "" and a sealed copy.
  log((doc.labels ?? []).length === 5 && doc.labels.every((l) => l.name === "" && l.nameCipher), "the account starts with the usual labels, their names sealed", JSON.stringify((doc.labels ?? []).map((l) => l.name)));
  log(!!doc.settings.quickRepliesCipher && !(doc.settings.quickReplies ?? []).length, "and a quick reply, sealed");
  // Opened again on a fresh load, from the sealed copies.
  await S.reload();
  await check("after a reload the labels are named again", S.getByRole("button", { name: /^Labels\s*5/ }).first().waitFor({ timeout: T }));
  await check("and the quick reply is back", S.getByRole("button", { name: /^Quick replies\s*1/ }).first().waitFor({ timeout: T }));

  // ===== 2. Profile, greeting, away note and hours =====
  {
    const sheet = await openRow(S, "Category");
    await sheet.getByRole("radio", { name: "Food and drink", exact: true }).click();
    await sheet.waitFor({ state: "detached", timeout: T });
  }
  await writeField(S, "Description", DESCRIPTION);
  await writeField(S, "Greeting", GREETING);
  await writeField(S, "Away note", AWAY);
  await check("the greeting is on once it has words", S.locator('[role=switch][aria-label="Greeting"][aria-checked="true"]').waitFor({ timeout: T }));
  // Open one day only, two days from now: closed today, by the hours, whatever the time.
  {
    const sheet = await openRow(S, "Hours", "Opening hours");
    const today = new Date().getUTCDay();
    const open = (today + 2) % 7;
    for (let d = 0; d < 7; d++) {
      const sw = sheet.locator(`[data-hours-day="${d}"] [role=switch]`);
      const want = d === open;
      for (let i = 0; i < 5 && (await sw.getAttribute("aria-checked")) !== String(want); i++) {
        await sw.click();
        await S.waitForTimeout(150);
      }
    }
    await sheet.getByRole("button", { name: "Save", exact: true }).click();
    await sheet.waitFor({ state: "detached", timeout: T });
  }
  await S.waitForTimeout(800);
  const saved = await storedProfile(SAM.handle);
  const hours = saved?.hours ? JSON.parse(saved.hours) : null;
  log(saved?.category === "food" && saved?.description === DESCRIPTION && saved?.greeting === GREETING && saved?.greeting_on === true && saved?.away_on === true, "the profile is kept as written");
  log(!!hours && hours.tz === "UTC" && hours.days.filter(Boolean).length === 1, "the hours are kept with their time zone", saved?.hours ?? "none");
  await shot(S, "1-business-settings.png");

  // ===== 3. The customer's own app shows the greeting and the away note =====
  const cleoChat = await openChatWith(C, SAM);
  await check("Cleo sees Sam's greeting at the top of the new chat", C.locator("[data-business-greeting]").filter({ hasText: GREETING }).waitFor({ timeout: T }));
  await check("and his away note above the box, since he is closed", C.locator("[data-business-away]").filter({ hasText: AWAY }).waitFor({ timeout: T }));
  await check("the chat header carries the Business mark", C.locator("[data-chat-header]").getByRole("img", { name: "Business account" }).waitFor({ timeout: T }));
  await check("and his category in its line", C.locator("[data-chat-header]").getByText("Food and drink", { exact: false }).waitFor({ timeout: T }));
  await shot(C, "2-greeting-and-away.png");
  await send(C, `Hello Sam ${R}`);
  const chatId = cleoChat.split("/chats/")[1];
  const stored = await withDb(async (db) => db.all("SELECT json FROM messages WHERE chat_id = ?", chatId));
  log(stored.every((r) => !r.json.includes(GREETING) && !r.json.includes(AWAY)), "nothing of the greeting or away note is a message in the chat");

  await C.goto(`${cleoChat}/info`);
  await check("his info shows the Business mark and category", C.locator("[data-business-pill]").filter({ hasText: "Food and drink" }).waitFor({ timeout: T }));
  await check("with his description", C.getByText(DESCRIPTION, { exact: true }).waitFor({ timeout: T }));
  await check("and that he's closed now", C.getByText("Closed now", { exact: true }).first().waitFor({ timeout: T }));
  await shot(C, "3-business-info.png");
  await C.goto(cleoChat);

  // Away now keeps the note up with no hours; turning it off takes the note away, live.
  await S.goto(`${BASE}/settings/business`);
  await flip(S, "Away now", true);
  {
    const sheet = await openRow(S, "Hours", "Opening hours");
    await sheet.getByRole("button", { name: "Remove opening hours", exact: true }).click();
    await sheet.waitFor({ state: "detached", timeout: T });
  }
  await C.waitForTimeout(1500);
  log((await C.locator("[data-business-away]").count()) === 1, "with Away now on and no hours, the away note stays");
  await flip(S, "Away now", false);
  await check("turning Away now off takes the away note off Cleo's screen", C.locator("[data-business-away]").waitFor({ state: "detached", timeout: T }));

  // ===== 4. Quick replies =====
  {
    const sheet = await openRow(S, "Quick replies");
    await sheet.getByRole("button", { name: "New quick reply", exact: true }).click();
    const form = S.getByRole("dialog", { name: "New quick reply" });
    await form.getByRole("textbox", { name: "Shortcut", exact: true }).fill("hours");
    await form.getByRole("textbox", { name: "Reply", exact: true }).fill(QUICK_TEXT);
    await form.getByRole("button", { name: "Save", exact: true }).click();
    await form.waitFor({ state: "detached", timeout: T });
    await check("the new quick reply is listed", sheet.getByText("/hours", { exact: true }).waitFor({ timeout: T }));
    await S.keyboard.press("Escape");
  }
  const samChat = await openChatWith(S, CLEO);
  const box = S.getByLabel("Message", { exact: true });
  await box.fill("/");
  await check("typing / lists the quick replies", S.locator("[data-quick-list]").getByText("/thanks", { exact: true }).waitFor({ timeout: T }));
  await box.fill("/ho");
  await check("and more letters narrow the list", S.locator("[data-quick-list]").getByText("/hours", { exact: true }).waitFor({ timeout: T }));
  log((await S.locator("[data-quick-list]").getByText("/thanks", { exact: true }).count()) === 0, "to the replies whose shortcut starts with them");
  await box.press("Enter");
  log((await box.inputValue()) === QUICK_TEXT, "Enter puts the reply's words in the box", await box.inputValue());
  await S.getByRole("button", { name: "Send", exact: true }).click();
  await check("Cleo gets the quick reply as an ordinary message", C.locator("div[id^='m-']").filter({ hasText: QUICK_TEXT }).first().waitFor({ timeout: T }));
  await check("and with Sam having written, the greeting card goes", C.locator("[data-business-greeting]").waitFor({ state: "detached", timeout: T }));
  await box.fill("/thanks");
  await S.locator("[data-quick-list]").getByRole("option").first().click();
  log((await box.inputValue()).startsWith("Thank you for your order"), "a tap on a reply fills the box too");
  await box.fill("");

  // ===== 5. Labels =====
  await S.goto(`${samChat}/info`);
  {
    const row = S.getByRole("button", { name: /^Labels/ }).first();
    const sheet = S.getByRole("dialog", { name: "Label chat" });
    for (let i = 0; i < 6; i++) {
      await row.click();
      if (await sheet.waitFor({ timeout: 1500 }).then(() => true, () => false)) break;
    }
    await sheet.getByRole("checkbox", { name: "Paid" }).click();
    await sheet.getByRole("button", { name: "Save", exact: true }).click();
    await sheet.waitFor({ state: "detached", timeout: T });
  }
  await S.goto(`${BASE}/chats`);
  await check("Cleo's row carries the Paid label", S.locator('[data-chat-labels*="Paid"]').first().waitFor({ timeout: T }));
  await check("and Paid is a filter in Chats", S.getByRole("tab", { name: "Paid", exact: true }).waitFor({ timeout: T }));
  await S.getByRole("tab", { name: "Pending payment", exact: true }).click();
  await S.waitForTimeout(500);
  log((await S.locator("a[data-row]").filter({ hasText: CLEO.name }).count()) === 0, "the Pending payment filter leaves Cleo out");
  await S.getByRole("tab", { name: "Paid", exact: true }).click();
  await check("the Paid filter shows Cleo", S.locator("a[data-row]").filter({ hasText: CLEO.name }).first().waitFor({ timeout: T }));
  await shot(S, "4-label-filter.png");
  doc = await storedDoc(SAM.handle);
  log(doc.labels.some((l) => l.nameCipher && l.chatIds.includes(chatId)), "the server keeps the label on the chat");

  // ===== 6. The catalogue =====
  const photo = await makePng(S, "chai.png");
  await S.goto(`${BASE}/settings/business`);
  {
    const sheet = await openRow(S, "Catalogue");
    await sheet.getByRole("button", { name: "Add item", exact: true }).click();
    const form = S.getByRole("dialog", { name: "Add item" });
    await form.locator("input[type=file]").setInputFiles(photo);
    await check("the item's photo uploads", form.locator("[data-item-form] img").first().waitFor({ timeout: T }));
    await form.getByRole("textbox", { name: "Name", exact: true }).fill(ITEM);
    await form.getByRole("textbox", { name: "Price", exact: true }).fill("40");
    // Parley's own select: a button naming the choice, which opens the list in a sheet (select-field.tsx).
    await form.getByRole("button", { name: /^Currency:/ }).click();
    await S.getByRole("dialog", { name: "Currency" }).getByRole("option", { name: /^INR/ }).click();
    await S.getByRole("dialog", { name: "Currency" }).waitFor({ state: "detached", timeout: T });
    await form.getByRole("textbox", { name: "Description", exact: true }).fill("Strong, with ginger and cardamom");
    await form.getByRole("button", { name: "Save", exact: true }).click();
    await form.waitFor({ state: "detached", timeout: T });
    await check("the item is in the catalogue", sheet.locator(`[data-catalogue-item="${ITEM}"]`).waitFor({ timeout: T }));
    await S.keyboard.press("Escape");
  }
  const item = await withDb(async (db) => db.one("SELECT i.* FROM business_items i JOIN users u ON u.id = i.owner_id WHERE u.handle = ?", SAM.handle));
  log(item?.name === ITEM && Number(item?.price) === 4000 && item?.currency === "INR" && JSON.parse(item?.photos ?? "[]").length === 1, "the server keeps the price in paise, with its photo", JSON.stringify(item));

  // Cleo sees it on Sam's profile.
  await C.goto(`${cleoChat}/info`);
  await check("Cleo sees the item in Sam's catalogue", C.locator(`[data-catalogue-item="${ITEM}"]`).waitFor({ timeout: T }));
  // The tile fades in when the catalogue opens: tap it once it is fully there.
  await C.waitForFunction((n) => { const el = document.querySelector(`[data-catalogue-item="${n}"]`); return !!el && getComputedStyle(el.closest("li")).opacity === "1"; }, ITEM, { timeout: T });
  await C.waitForTimeout(1000);
  // Open the sheet. It covers the tile once open, so tap again only while it is still shut (a first tap sometimes lands before the tile is ready).
  for (let tries = 0; tries < 3; tries++) {
    if ((await C.locator("[data-item-sheet]").count()) > 0) break;
    await C.locator(`[data-catalogue-item="${ITEM}"]`).click({ timeout: 5000 }).catch(() => {});
    if (await C.locator("[data-item-sheet]").waitFor({ timeout: 4000 }).then(() => true, () => false)) break;
  }
  // Rupees print as ₹40.00 in most locales and as INR 40.00 in some (en-AU): either is the price of 40 rupees.
  await check("opening it shows its price", C.locator("[data-item-sheet]").getByText(/(₹|INR)\s?40(\.00)?(?!\d)/).first().waitFor({ timeout: T }));
  await C.locator("[data-item-sheet]").getByRole("button", { name: "Ask about this", exact: true }).click();
  await C.waitForURL(/\/chats\/[^/?]+$/, { timeout: T });
  await check("Ask about this opens the chat with the item over the box", C.locator("[data-ask-bar]").filter({ hasText: ITEM }).waitFor({ timeout: T }));
  await C.getByLabel("Message", { exact: true }).fill(`Is it sugar free? ${R}`);
  await C.getByRole("button", { name: "Send", exact: true }).click();
  await check("her words carry the item as a quote", C.locator("div[id^='m-']").filter({ hasText: `Is it sugar free? ${R}` }).locator(`[data-product-quote="${ITEM}"]`).waitFor({ timeout: T }));
  await check("which Sam sees too", S.goto(samChat).then(() => S.locator(`[data-product-quote="${ITEM}"]`).first().waitFor({ timeout: T })));
  log((await C.locator("[data-ask-bar]").count()) === 0, "the item leaves the box once the words have gone");

  // Sam sends the item into the chat as a card.
  await attach(S, "Catalogue");
  const pick = S.getByRole("dialog", { name: "Send an item" });
  await pick.getByRole("button", { name: `Open ${ITEM}`, exact: true }).click();
  await check("Sam's card shows in his chat", S.locator(`[data-product-card="${ITEM}"]`).first().waitFor({ timeout: T }));
  await check("and reaches Cleo, opened on her side", C.locator(`[data-product-card="${ITEM}"]`).first().waitFor({ timeout: T }));
  await shot(C, "5-product-card.png");
  const cards = await withDb(async (db) => db.all("SELECT json FROM messages WHERE chat_id = ? ORDER BY created_at DESC LIMIT 4", chatId));
  log(cards.length > 0 && cards.every((r) => !r.json.includes(ITEM) && !r.json.includes("ginger")), "the server's copies hold nothing of the item: the card is sealed");
  await C.locator("div[id^='m-']").filter({ has: C.locator(`[data-product-card="${ITEM}"]`) }).last().locator("[data-ask-about]").first().click();
  await check("Ask about this on a card puts it over the box", C.locator("[data-ask-bar]").filter({ hasText: ITEM }).waitFor({ timeout: T }));

  // ===== 7. Turning Business tools off =====
  await S.goto(`${BASE}/settings/business`);
  await flip(S, "Business account", false);
  await check("turning it off takes the mark off Cleo's chat header", C.locator("[data-chat-header]").getByRole("img", { name: "Business account" }).waitFor({ state: "detached", timeout: T }));
  log((await storedProfile(SAM.handle))?.enabled === false, "the profile is kept, turned off");

  log(errors.length === 0, "no page errors", errors.join("; "));
} catch (e) {
  failed += 1;
  console.log(`FAIL run — ${e.message}`);
  await Promise.all([S, C].map((p, i) => shot(p, `fail-${i}.png`)));
} finally {
  await browser.close();
}
console.log(failed === 0 ? "ALL PASS" : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
