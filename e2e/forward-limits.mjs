// Forwarding limits and "Forwarded many times", in browsers (lib/forwarding.ts; the rules alone are in forwarding-rules.mjs).
// Ada sends Ben a text and an album. Ben forwards the text to five chats at once: a sixth can't be ticked, and each copy
// reads "Forwarded" for the people it reaches. A message forwarded before goes to one group at a time. Ben forwards his own
// copies on, chat to chat, until a copy has been forwarded five times: Cy sees "Forwarded many times" with a search button
// beside it, which asks before sending the words to a web search in a new tab, and Cy can forward it to one chat at a time.
// The album is forwarded too and reads "Forwarded". The count never reaches the server: the stored copies hold none of it.
// A broadcast list is never offered as a place to forward to, and nor is a group still on its safety card.
// Needs PARLEY_URL and DATABASE_URL. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "forward-limits");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the stored copies");
const R = Date.now().toString(36).slice(-5);
const person = (name, tag, n) => ({ name, handle: `${tag}${R}`, pw: `forward-Pass-${n}` });
const ADA = person("Ada Source", "adaf", 1);
const BEN = person("Ben Sharer", "benf", 2);
const CY = person("Cy Reader", "cyf", 3);
const DEE = person("Dee Reader", "deef", 4);
const EVE = person("Eve Reader", "evef", 5);
const FAY = person("Fay Reader", "fayf", 6);
const GUS = person("Gus Reader", "gusf", 7);
const NEWS = `Free gold coins for everyone today ${R}`;
const CAPTION = `Look at these ${R}`;
const GROUP_A = `Fwd Club A ${R}`;
const GROUP_B = `Fwd Club B ${R}`;
const LIST = `Fwd list ${R}`;
const T = 30000;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const shot = (page, name) => page.waitForTimeout(400).then(() => page.screenshot({ path: path.join(OUT, name) })).catch(() => {});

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
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await page.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  return page.url().split("#")[0];
}

async function send(page, text) {
  await page.getByLabel("Message", { exact: true }).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await bubble(page, text).waitFor({ timeout: T });
}

async function newGroup(page, name, people) {
  await page.goto(`${BASE}/new/group`);
  for (const who of people) {
    await page.getByPlaceholder("Search people").fill(who.handle);
    await page.getByText(who.name, { exact: false }).first().click();
  }
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByPlaceholder("Group name").fill(name);
  await page.getByRole("button", { name: "Create group" }).click();
  await page.waitForURL(/\/chats\/g_[^/?]+$/, { timeout: T });
}

const bubble = (page, text) => page.locator("[data-bubble]").filter({ hasText: text }).last();
const sheet = (page) => page.getByRole("dialog", { name: "Forward to" });
const row = (page, name) => sheet(page).locator("button[role=checkbox], button[role=radio]").filter({ hasText: name }).first();

// A finger held on an element, as the message list sees it: a touch pointer going down and, a moment later, up.
// A tap on a bubble with a finger: its menu (a hold picks it instead).
async function tap(page, locator) {
  const box = await locator.boundingBox();
  const at = { clientX: box.x + box.width / 2, clientY: box.y + box.height / 2 };
  await locator.dispatchEvent("pointerdown", { pointerType: "touch", isPrimary: true, ...at });
  await page.waitForTimeout(80);
  await locator.dispatchEvent("pointerup", { pointerType: "touch", isPrimary: true, ...at });
  await page.waitForTimeout(400);
}
async function longPress(page, locator, ms = 700) {
  const box = await locator.boundingBox();
  const at = { clientX: box.x + box.width / 2, clientY: box.y + box.height / 2 };
  await locator.dispatchEvent("pointerdown", { pointerType: "touch", isPrimary: true, ...at });
  await page.waitForTimeout(ms);
  await locator.dispatchEvent("pointerup", { pointerType: "touch", isPrimary: true, ...at });
  // A real finger's lift is followed by a click, which the menu swallows (lib/swallow-click.ts) so it can't pick a row; this
  // lift has none, so the swallow waits 350 ms for one and would eat a tap made sooner.
  await page.waitForTimeout(400);
}

// Opens the menu on the newest bubble holding `text` and picks Forward.
async function forwardFrom(page, text) {
  await bubble(page, text).click({ button: "right" });
  await page.getByRole("menuitem", { name: "Forward", exact: true }).click();
  await sheet(page).waitFor({ timeout: T });
}

// The chat's messages load in steps: until the count of bubbles holding `text` stops changing, the newest copy may not be
// on the screen yet, and forwarding the one before it would count wrongly.
async function settled(page, text) {
  const shown = () => page.locator("[data-bubble]").filter({ hasText: text }).count();
  let last = -1;
  let since = Date.now();
  const until = Date.now() + 15000;
  while (Date.now() < until) {
    const n = await shown();
    if (n !== last) {
      last = n;
      since = Date.now();
    } else if (Date.now() - since >= 1500 && n > 0) {
      return;
    }
    await page.waitForTimeout(250);
  }
}

// Forwards the newest bubble holding `text` to one chat, and waits for it to go.
async function forwardOnce(page, chatUrl, text, to) {
  await page.goto(chatUrl);
  await bubble(page, text).waitFor({ timeout: T });
  await settled(page, text);
  await forwardFrom(page, text);
  await row(page, to).click();
  await sheet(page).getByRole("button", { name: "Send", exact: true }).click();
  await page.getByText("Forwarded", { exact: true }).first().waitFor({ timeout: T });
  await sheet(page).waitFor({ state: "detached", timeout: T });
  await page.waitForTimeout(800);
}

async function userId(handle) {
  return withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle))?.id);
}

const desk = { viewport: { width: 1280, height: 820 } };
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const people = [ADA, BEN, CY, DEE, EVE, FAY, GUS];
const ctxs = {};
const pages = {};
for (const who of people) {
  ctxs[who.handle] = await browser.newContext(who === CY ? phone : desk);
  pages[who.handle] = await ctxs[who.handle].newPage();
}
const [A, B, C, E] = [ADA, BEN, CY, EVE].map((w) => pages[w.handle]);
const errors = [];
for (const who of people) pages[who.handle].on("pageerror", (e) => errors.push(`${who.name}: ${e.message}`));

try {
  for (const who of people) await signUp(pages[who.handle], who);

  // Ben has a chat with each of them, and his own Message yourself.
  const chats = {};
  for (const who of [ADA, CY, DEE, EVE, FAY, GUS]) chats[who.handle] = await openChatWith(B, who);
  await B.goto(`${BASE}/new/chat`);
  await B.getByText("Notes and reminders for yourself", { exact: true }).click();
  await B.waitForURL(/\/chats\/[^/?]+/, { timeout: T });

  // Ada writes to Ben: a text, and an album of two photos with a caption.
  const adaChat = await openChatWith(A, BEN);
  await send(A, NEWS);
  const files = await A.evaluate(() =>
    [0, 1].map((i) => {
      const c = document.createElement("canvas");
      c.width = 640;
      c.height = 480;
      const g = c.getContext("2d");
      g.fillStyle = i ? "#2b6cb0" : "#c05621";
      g.fillRect(0, 0, 640, 480);
      return c.toDataURL("image/jpeg", 0.8);
    }),
  );
  const paths = files.map((d, i) => {
    const file = path.join(OUT, `photo-${i}.jpg`);
    fs.writeFileSync(file, Buffer.from(d.split(",")[1], "base64"));
    return file;
  });
  await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(paths);
  await A.getByPlaceholder("Add a caption").fill(CAPTION);
  await A.getByRole("button", { name: "Send", exact: true }).last().click();
  await bubble(A, CAPTION).waitFor({ timeout: 60000 });
  await A.waitForTimeout(1500);
  log(adaChat === chats[ADA.handle], "Ada and Ben share one chat");

  // ----- 1. Five chats at once, and no sixth -----
  await B.goto(chats[ADA.handle]);
  await bubble(B, NEWS).waitFor({ timeout: T });
  await forwardFrom(B, NEWS);
  log((await sheet(B).locator("[data-forward-limit]").count()) === 0, "a message never forwarded shows no limit note");
  for (const who of [CY, DEE, EVE, FAY, GUS]) await row(B, who.name).click();
  await check("five chats are ticked, five of five", sheet(B).getByText("5 of 5", { exact: true }).waitFor({ timeout: T }));
  const sixth = row(B, "Message yourself");
  log((await sixth.getAttribute("aria-disabled")) === "true", "the sixth chat can't be ticked");
  // A row that can't be ticked is marked aria-disabled, but a tap on it still says why (Playwright needs force for that).
  await sixth.click({ force: true });
  await check("trying says forwards go to up to five chats", B.getByText("You can forward to up to 5 chats at a time").waitFor({ timeout: T }));
  log((await sixth.getAttribute("aria-checked")) === "false", "and it stays unticked");
  await shot(B, "1-ben-five-chats.png");
  await sheet(B).getByRole("button", { name: "Send", exact: true }).click();
  await check("Ben is told it went to five chats", B.getByText("Forwarded to 5 chats").waitFor({ timeout: T }));
  await B.waitForTimeout(1500);

  // Each of them gets it marked Forwarded (Cy on a phone, opening the request from Ben).
  await C.goto(chats[CY.handle]);
  await check("Cy's copy reads Forwarded", bubble(C, NEWS).locator("[data-forwarded='once']").waitFor({ timeout: T }));
  await shot(C, "2-cy-forwarded.png");
  await E.goto(chats[EVE.handle]);
  await check("Eve's copy reads Forwarded too", bubble(E, NEWS).locator("[data-forwarded='once']").waitFor({ timeout: T }));

  // ----- 2. A message forwarded before goes to one group at a time -----
  await newGroup(B, GROUP_A, [CY]);
  await newGroup(B, GROUP_B, [DEE]);
  await B.goto(chats[CY.handle]);
  await bubble(B, NEWS).waitFor({ timeout: T });
  await forwardFrom(B, NEWS);
  await check("a forwarded message's sheet says it goes to one group at a time", sheet(B).locator("[data-forward-limit='forwarded']").waitFor({ timeout: T }));
  await row(B, GROUP_A).click();
  const second = row(B, GROUP_B);
  log((await second.getAttribute("aria-disabled")) === "true", "a second group can't be ticked");
  await second.click({ force: true });
  await check("trying says one group at a time", B.getByText("A forwarded message can go to one group at a time").waitFor({ timeout: T }));
  await row(B, DEE.name).click();
  log((await row(B, DEE.name).getAttribute("aria-checked")) === "true", "a one-to-one chat can still go with the group");
  await shot(B, "3-ben-one-group.png");
  // Neither a broadcast list nor anything else beyond the chats is offered.
  await B.keyboard.press("Escape");
  await sheet(B).waitFor({ state: "detached", timeout: T });

  // A broadcast list is never offered as a place to forward to.
  await B.goto(`${BASE}/new/chat`);
  await B.getByText("New broadcast list", { exact: true }).click();
  await B.waitForURL("**/new/broadcast", { timeout: T });
  for (const who of [CY, DEE]) await B.getByRole("checkbox", { name: new RegExp(who.name) }).click();
  await B.getByRole("button", { name: "Next", exact: true }).click();
  await B.getByLabel("List name").fill(LIST);
  await B.getByRole("button", { name: "Create broadcast list" }).click();
  await B.waitForURL(/\/chats\/bl_[^/?]+$/, { timeout: T });
  await B.goto(chats[ADA.handle]);
  await bubble(B, NEWS).waitFor({ timeout: T });
  await forwardFrom(B, NEWS);
  log((await sheet(B).getByText(LIST).count()) === 0, "a broadcast list isn't offered as a place to forward to");
  await B.keyboard.press("Escape");

  // ----- 3. Forwarded again and again: "Forwarded many times" -----
  // Ben's own copies carry their count, so forwarding them on chat to chat counts up: Cy's copy is 1, then 2 to Dee, 3 to
  // Cy, 4 to Dee, 5 to Cy.
  await forwardOnce(B, chats[CY.handle], NEWS, DEE.name);
  await forwardOnce(B, chats[DEE.handle], NEWS, CY.name);
  await forwardOnce(B, chats[CY.handle], NEWS, DEE.name);
  await B.goto(chats[DEE.handle]);
  await check("four forwards still read Forwarded", bubble(B, NEWS).locator("[data-forwarded='once']").waitFor({ timeout: T }));
  await forwardOnce(B, chats[DEE.handle], NEWS, CY.name);
  await B.goto(chats[CY.handle]);
  await check("Ben's fifth forward reads Forwarded many times", bubble(B, NEWS).locator("[data-forwarded='many']").waitFor({ timeout: T }));

  await C.goto(chats[CY.handle]);
  const many = bubble(C, NEWS);
  await check("Cy's copy reads Forwarded many times", many.getByText("Forwarded many times", { exact: true }).waitFor({ timeout: T }));
  const searchButton = C.locator("div[id^='m-']").filter({ has: C.locator("[data-forwarded='many']") }).last().locator("[data-search-web]");
  await check("a search button sits beside it", searchButton.waitFor({ timeout: T }));
  await shot(C, "4-cy-many-times.png");

  // Search the web asks first, then opens the search in a new tab.
  await ctxs[CY.handle].route("https://www.google.com/**", (route) => route.fulfill({ status: 200, contentType: "text/html", body: "<title>search</title>" }));
  await searchButton.click();
  const ask = C.getByRole("dialog", { name: "Search the web?" }).or(C.getByRole("alertdialog", { name: "Search the web?" }));
  await check("Search the web asks first", ask.waitFor({ timeout: T }));
  log((await ask.getByText(/outside Parley/).count()) === 1, "and says the words leave Parley");
  await shot(C, "5-cy-search-ask.png");
  // The tab opens without an opener (noopener), so it is caught as a new page of Cy's browser.
  const popup = ctxs[CY.handle].waitForEvent("page", { timeout: T });
  await ask.getByRole("button", { name: "Search", exact: true }).click();
  const tab = await popup;
  // The new tab starts blank and then goes to the search: wait for it to get there before reading its address.
  await tab.waitForURL((u) => u.hostname === "www.google.com", { timeout: T }).catch(() => {});
  await tab.waitForLoadState("domcontentloaded").catch(() => {});
  const url = new URL(tab.url() || "about:blank");
  log(url.hostname === "www.google.com" && url.searchParams.get("q") === NEWS, "the search opens in a new tab with the message's words", tab.url());
  await tab.close();

  // Cy can forward it to one chat at a time: picking another moves the tick.
  await openChatWith(C, DEE);
  await openChatWith(C, EVE);
  await C.goto(chats[CY.handle]);
  await bubble(C, NEWS).waitFor({ timeout: T });
  // On a phone the menu opens with a tap.
  await tap(C, bubble(C, NEWS));
  await C.getByRole("menuitem", { name: "Forward", exact: true }).waitFor({ timeout: T });
  // Folded under More in the short menu.
  await C.getByRole("menu").last().waitFor({ timeout: 5000 }).catch(() => {});
  if (!(await C.getByRole("menuitem", { name: "Search the web", exact: true }).isVisible().catch(() => false))) await C.getByRole("menuitem", { name: "More", exact: true }).click().catch(() => {});
  log((await C.getByRole("menuitem", { name: "Search the web", exact: true }).count()) === 1, "the message's menu has Search the web");
  await shot(C, "5b-cy-menu.png");
  await C.getByRole("menuitem", { name: "Forward", exact: true }).click();
  await sheet(C).waitFor({ timeout: T });
  await check("the sheet says it goes to one chat at a time", sheet(C).locator("[data-forward-limit='many']").waitFor({ timeout: T }));
  log((await sheet(C).getByText(GROUP_A).count()) === 0, "a group still on its safety card isn't offered");
  await row(C, DEE.name).click();
  await row(C, EVE.name).click();
  log(
    (await row(C, DEE.name).getAttribute("aria-checked")) === "false" && (await row(C, EVE.name).getAttribute("aria-checked")) === "true",
    "picking a second chat moves the tick to it",
  );
  await check("one of one", sheet(C).getByText("1 of 1", { exact: true }).waitFor({ timeout: T }));
  await shot(C, "6-cy-one-chat.png");
  await sheet(C).getByRole("button", { name: "Send", exact: true }).click();
  await C.waitForTimeout(1500);
  await openChatWith(E, CY);
  await check("Eve gets it as Forwarded many times", bubble(E, NEWS).locator("[data-forwarded='many']").waitFor({ timeout: T }));

  // ----- 4. An album follows the same rules -----
  await B.goto(chats[ADA.handle]);
  await bubble(B, CAPTION).waitFor({ timeout: T });
  await forwardFrom(B, CAPTION);
  await row(B, CY.name).click();
  await sheet(B).getByRole("button", { name: "Send", exact: true }).click();
  await B.getByText("Forwarded", { exact: true }).first().waitFor({ timeout: T });
  await B.waitForTimeout(2500);
  await C.goto(chats[CY.handle]);
  await check("Cy gets the album marked Forwarded", bubble(C, CAPTION).locator("[data-forwarded='once']").waitFor({ timeout: 60000 }));
  await shot(C, "7-cy-album.png");

  // ----- 5. The server never has the count -----
  const cyId = await userId(CY.handle);
  const chatId = chats[CY.handle].split("/").pop();
  const rows = await withDb((db) => db.all("SELECT json FROM messages WHERE user_id = ? AND chat_id = ?", cyId, chatId));
  const sealed = rows.map((r) => JSON.parse(r.json)).filter((m) => m.forwarded);
  log(sealed.length >= 3 && sealed.every((m) => typeof m.cipher === "string" && m.body === ""), "Cy's forwarded copies are stored sealed", `${sealed.length} forwarded`);
  log(rows.every((r) => !r.json.includes('"forwards"')), "no stored copy holds the forward count");

  log(errors.length === 0, "no page errors", errors.join("; "));
} catch (e) {
  failed += 1;
  console.log(`FAIL run — ${String(e?.message ?? e).split("\n")[0]}`);
  for (const who of people) await shot(pages[who.handle], `fail-${who.handle.replace(R, "")}.png`);
} finally {
  await browser.close();
}
console.log(failed === 0 ? "ALL PASS" : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
