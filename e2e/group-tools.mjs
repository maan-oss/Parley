// Groups and organisation tools (README: Groups, Messages, Chat folders, Alerts). Ann (a computer), Ben (a computer) and Cy
// (a phone) check each one, with what the server keeps looked at behind the app:
//   1. member tags: set for oneself and by an admin, shown on messages and in the member list, sealed in the database, and
//      kept to admins by the group's rule;
//   2. events in a one-to-one chat: sealed, Going sets the suggested reminder, Remind me moves it, Add to calendar;
//   3. Favourites: from a row's menu, the tab in the person's order, reordered with the keyboard, kept on the server;
//   4. groups in common on a contact's info and in search;
//   5. search in a chat: the Links filter and Go to date;
//   6. Remind me on a message: sealed, its due card opening the message, the scheduler's sealed alert opened by the
//      service worker;
//   7. a chat's own tone, and Silent (in the app and on an alert);
//   8. Share recent messages: a new member reads what was shared, and the server has nothing readable.
// Needs PARLEY_URL and DATABASE_URL. PHONE=1 runs Ann and Ben at phone size too (390 × 844, touch), for the screenshots.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "group-tools");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to look at what the server keeps");
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Tools", handle: `annt${R}`, pw: "tools-pass-1" };
const BEN = { name: "Ben Tools", handle: `bent${R}`, pw: "tools-pass-2" };
const CY = { name: "Cy Tools", handle: `cyt${R}`, pw: "tools-pass-3" };
const GROUP = `Crew ${R}`;
const HELLO = `hello crew ${R}`;
const BEN_SAYS = `hi from ben ${R}`;
const LINK = `see https://example.com/notes-${R}`;
const LUNCH = `Lunch ${R}`;
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});
const settle = (page, ms = 500) => page.waitForTimeout(ms);
const DAY = 86_400_000;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const PHONE = process.env.PHONE === "1";
const desk = PHONE ? phone : { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const ctxC = await browser.newContext(phone);
// Ann's tones are counted: each oscillator's starting pitch is noted (Pop starts at 420 Hz, Glass at 1568 Hz; tones.ts).
await ctxA.addInitScript(() => {
  const Ctx = window.AudioContext;
  if (!Ctx) return;
  const orig = Ctx.prototype.createOscillator;
  Ctx.prototype.createOscillator = function () {
    const o = orig.call(this);
    const set = o.frequency.setValueAtTime.bind(o.frequency);
    o.frequency.setValueAtTime = (v, t) => {
      (window.__tones ??= []).push(Math.round(v));
      return set(v, t);
    };
    return o;
  };
});
await ctxA.grantPermissions(["notifications"], { origin: BASE }).catch(() => {});
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const C = await ctxC.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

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

// Calls the app's commit server action directly with any op, the way a modified browser could.
async function rawCommit(page, op) {
  return page.evaluate(async (op) => {
    let id = null;
    for (const s of document.querySelectorAll("script[src]")) {
      const text = await (await fetch(s.src)).text();
      const m = /"([0-9a-f]{40,})",\w+\.callServer,void 0,\w+\.findSourceMapURL,"commit"\)/.exec(text);
      if (m) {
        id = m[1];
        break;
      }
    }
    if (!id) return "no action id found";
    const res = await fetch(location.href, {
      method: "POST",
      headers: { "Next-Action": id, Accept: "text/x-component", "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify([op, "e2e-raw"]),
    });
    return await res.text();
  }, op);
}

const composer = (page) => page.getByLabel("Message", { exact: true });
const thread = (page) => page.locator("section[aria-label^='Chat with']").first();
const infoPanel = (page) => page.locator("section[aria-label='Group info'], section[aria-label='Contact info']").first();
const rowWith = (page, text) => page.locator("div[id^='m-']").filter({ hasText: text }).first();
async function send(page, text) {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await thread(page).getByText(text).first().waitFor({ timeout: T });
}
// Opens something's menu: a right-click on a computer, a held touch on a phone.
async function openMenuOn(page, target) {
  if (!PHONE) return target.click({ button: "right" });
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  const cdp = await page.context().newCDPSession(page);
  const x = box.x + Math.min(box.width / 2, 40);
  const y = box.y + box.height / 2;
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id: 1 }] });
  await page.waitForTimeout(700);
  // Lifted as a cancel: a release would also click whatever the menu has put under the finger (its reactions, say).
  await cdp.send("Input.dispatchTouchEvent", { type: "touchCancel", touchPoints: [] });
  await cdp.detach();
}
async function menuPick(page, text, item) {
  await openMenuOn(page, rowWith(page, text).getByText(text, { exact: false }).first());
  // Short menus fold the rarer items under More.
  const wanted = page.getByRole("menuitem", { name: item }).first();
  await page.getByRole("menu").last().waitFor({ timeout: 5000 }).catch(() => {});
  if (!(await wanted.isVisible().catch(() => false))) await page.getByRole("menuitem", { name: "More", exact: true }).click().catch(() => {});
  await wanted.click();
}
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
async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(page).waitFor({ timeout: T });
  return new URL(page.url()).pathname.split("/")[2];
}
const userId = (handle) => withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle)).id);
const docOf = (id) => withDb(async (db) => JSON.parse((await db.one("SELECT json FROM docs WHERE user_id = ?", id)).json));
// Edits a person's saved copy, then touches the row so the server's copy in memory is read again (README: How it is put together).
const editDoc = (id, fn) =>
  withDb(async (db) => {
    const doc = JSON.parse((await db.one("SELECT json FROM docs WHERE user_id = ?", id)).json);
    fn(doc);
    // The saved copy's rev moves on as well: a device's copy takes what changed at its next sync (lib/server/sync.ts).
    await db.run("UPDATE docs SET json = ?, rev = nextval('message_rev') WHERE user_id = ?", JSON.stringify(doc), id);
  });
const SEALED = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;
// The ids of the chat rows a list shows, in order.
const listOrder = (page) => page.evaluate(() => [...document.querySelectorAll("aside ul[aria-label='Chats'] a[data-row]")].map((a) => a.getAttribute("href").split("/")[2]));
const notifications = (page) =>
  page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    return (await reg.getNotifications()).map((n) => ({ title: n.title, body: n.body, silent: n.silent, url: n.data?.url }));
  });
// Sends a push to Ann's service worker as a browser vendor would (CDP), and returns what it showed.
async function pushToA(payload) {
  const cdp = await ctxA.newCDPSession(A);
  const regs = [];
  cdp.on("ServiceWorker.workerRegistrationUpdated", (e) => regs.push(...e.registrations));
  await cdp.send("ServiceWorker.enable");
  for (let i = 0; i < 40 && !regs.some((r) => r.scopeURL.startsWith(BASE) && !r.isDeleted); i++) await A.waitForTimeout(100);
  const reg = regs.find((r) => r.scopeURL.startsWith(BASE) && !r.isDeleted);
  if (!reg) return null;
  await A.evaluate(async () => {
    for (const n of await (await navigator.serviceWorker.ready).getNotifications()) n.close();
  });
  await cdp.send("ServiceWorker.deliverPushMessage", { origin: new URL(BASE).origin, registrationId: reg.registrationId, data: JSON.stringify(payload) });
  for (let i = 0; i < 30; i++) {
    const shown = await notifications(A);
    if (shown.length) return shown;
    await A.waitForTimeout(150);
  }
  return [];
}

try {
  await signUp(A, ANN);
  await signUp(B, BEN);
  await signUp(C, CY);
  const annId = await userId(ANN.handle);
  const benId = await userId(BEN.handle);
  const cyId = await userId(CY.handle);

  // A group of Ann and Ben. Ann isn't Ben's contact, so he chooses Stay on its safety card.
  await A.goto(`${BASE}/new/group`);
  await A.getByPlaceholder("Search people").fill(BEN.handle);
  await A.getByText(BEN.name, { exact: false }).first().click();
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(GROUP);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/g_[^/?]+$/, { timeout: T });
  const groupId = new URL(A.url()).pathname.split("/")[2];
  const groupUrl = `${BASE}/chats/${groupId}`;
  await composer(A).waitFor({ timeout: T });
  await B.goto(groupUrl);
  await B.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click({ timeout: T });
  await composer(B).waitFor({ timeout: T });
  await send(A, HELLO);
  await thread(B).getByText(HELLO).first().waitFor({ timeout: T });
  await send(B, BEN_SAYS);
  await send(A, LINK);
  await thread(B).getByText(LINK).first().waitFor({ timeout: T });

  // ----- 1. Member tags -----
  await A.goto(`${groupUrl}/info`);
  await infoPanel(A).getByRole("button", { name: /Your member tag/ }).click({ timeout: T });
  let sheet = A.getByRole("dialog", { name: "Your member tag" });
  await sheet.getByLabel("Member tag", { exact: true }).fill("Treasurer");
  await settle(A, 300);
  await shot(A, "1-a-tag-sheet.png");
  await sheet.getByRole("button", { name: "Save", exact: true }).click();
  await infoPanel(A).getByText("Treasurer", { exact: true }).first().waitFor({ timeout: T });
  log(true, "Ann sets her own member tag from Group info");
  await B.goto(groupUrl);
  await thread(B).locator("[data-member-tag]", { hasText: "Treasurer" }).first().waitFor({ timeout: T }).then(
    () => log(true, "Ben sees Ann's tag beside her name on her messages"),
    () => log(false, "Ben sees Ann's tag beside her name on her messages"),
  );
  await shot(B, "1-b-tag-on-message.png");
  const storedTag = await withDb(async (db) => (await db.one("SELECT tag FROM chat_members WHERE chat_id = ? AND user_id = ?", groupId, annId))?.tag);
  log(!!storedTag && SEALED.test(storedTag) && !storedTag.includes("Treasurer"), "the server keeps the tag sealed, not its words", String(storedTag).slice(0, 40));
  // An admin sets someone else's.
  await infoPanel(A).getByRole("button", { name: new RegExp(`^${BEN.name}`) }).click();
  await A.getByRole("menuitem", { name: "Set member tag", exact: true }).click();
  sheet = A.getByRole("dialog", { name: `${BEN.name.split(" ")[0]}’s member tag` });
  await sheet.getByLabel("Member tag", { exact: true }).fill("Bride’s side");
  await sheet.getByRole("button", { name: "Save", exact: true }).click();
  await B.goto(`${groupUrl}/info`);
  await infoPanel(B).getByRole("button", { name: /Your member tag/ }).getByText("Bride’s side").waitFor({ timeout: T }).then(
    () => log(true, "an admin's tag for Ben shows on Ben's own Group info"),
    () => log(false, "an admin's tag for Ben shows on Ben's own Group info"),
  );
  log((await infoPanel(B).locator("[data-member-tag]", { hasText: "Treasurer" }).count()) === 1, "the member list shows Ann's tag");
  await shot(B, "1-b-member-list.png");
  // Only admins: Ben can no longer set his own, and the server refuses him.
  await infoPanel(A).getByRole("button", { name: /Group permissions/ }).click();
  const rules = A.getByRole("dialog", { name: "Group permissions" });
  await rules.getByRole("radiogroup", { name: "Set member tags" }).getByRole("radio", { name: "Only admins" }).click();
  await settle(A, 400);
  await shot(A, "1-a-permissions.png");
  await A.keyboard.press("Escape");
  await infoPanel(B).getByRole("button", { name: /Your member tag/ }).waitFor({ state: "detached", timeout: T }).then(
    () => log(true, "with Only admins, Ben's own tag row goes"),
    () => log(false, "with Only admins, Ben's own tag row goes"),
  );
  const refusedTag = await rawCommit(B, { type: "memberTag", chatId: groupId, userId: benId, cipher: "" });
  log(/"ok":false/.test(refusedTag), "the server refuses Ben changing his tag under Only admins", refusedTag.slice(0, 80));

  // ----- 2. An event in a one-to-one chat -----
  const directA = await openChatWith(A, BEN);
  await attach(A, "Event");
  const eventSheet = A.getByRole("dialog", { name: "New event" });
  await eventSheet.waitFor({ timeout: T });
  log(true, "a one-to-one chat offers Attach → Event");
  await A.getByPlaceholder("Event name").fill(LUNCH);
  await eventSheet.getByRole("button", { name: /^Date/ }).click();
  // Two days on, not tomorrow: the event starts at midnight, so its hour-before reminder is still ahead at any time of day.
  const dayName = await A.evaluate(() => new Intl.DateTimeFormat(document.documentElement.lang || "en", { weekday: "long", day: "numeric", month: "long" }).format(new Date(Date.now() + 2 * 86_400_000)));
  const picker = A.locator("[data-date-picker]");
  const day = picker.getByRole("button", { name: dayName, exact: true });
  if (!(await day.isVisible().catch(() => false))) await picker.getByRole("button", { name: "Next month", exact: true }).click();
  await day.click();
  await picker.waitFor({ state: "detached", timeout: T });
  log((await eventSheet.getByRole("radio", { name: "1 hour before", checked: true }).count()) === 1, "the event reminds those going an hour before, by default");
  await settle(A, 300);
  await shot(A, "2-a-event-sheet.png");
  await eventSheet.getByRole("button", { name: "Send event", exact: true }).click();
  await B.goto(`${BASE}/chats/${directA}`);
  const cardB = thread(B).getByRole("group", { name: LUNCH });
  await cardB.waitFor({ timeout: T });
  log(true, "Ben sees the event card in the one-to-one chat");
  const eventId = await cardB.evaluate((el) => (el.closest("[id^='m-']")?.id ?? "").replace(/^m-/, ""));
  const eventRow = await withDb(async (db) => db.one("SELECT json FROM messages WHERE user_id = ? AND id = ?", benId, eventId));
  log(!!eventRow && !eventRow.json.includes(LUNCH) && JSON.parse(eventRow.json).cipher !== undefined, "the server keeps the event sealed: its name is not in Ben's stored copy");
  await cardB.getByRole("button", { name: /^Going/ }).click();
  await thread(B).locator("[data-event-remind]", { hasText: "1 hour before" }).waitFor({ timeout: T }).then(
    () => log(true, "answering Going sets Ben's reminder at the time the event suggests"),
    () => log(false, "answering Going sets Ben's reminder at the time the event suggests"),
  );
  await thread(A).getByText(`Going: ${BEN.name}`, { exact: false }).waitFor({ timeout: T }).then(
    () => log(true, "Ann sees Ben going (his sealed answer opens on her side)"),
    () => log(false, "Ann sees Ben going (his sealed answer opens on her side)"),
  );
  const benAnswer = await withDb(async (db) => JSON.parse((await db.one("SELECT json FROM messages WHERE user_id = ? AND id = ?", annId, eventId)).json).meta);
  log(!!benAnswer.answers?.[benId] && SEALED.test(benAnswer.answers[benId]) && !benAnswer.rsvps, "the answer is kept sealed, with no plain choice", JSON.stringify(benAnswer).slice(0, 120));
  // The reminder is set as the answer goes; the server's copy follows a moment later.
  let benReminders = [];
  for (let i = 0; i < 20 && benReminders.length === 0; i++) {
    benReminders = (await docOf(benId)).reminders ?? [];
    if (benReminders.length === 0) await new Promise((r) => setTimeout(r, 250));
  }
  log(benReminders.length === 1 && Object.keys(benReminders[0]).sort().join(",") === "at,cipher,id" && !benReminders[0].cipher.includes(LUNCH), "Ben's reminder is kept as a time, an id and a sealed value");
  log(((await docOf(annId)).reminders ?? []).length === 1, "Ann, who made the event, is reminded too");
  await shot(B, "2-b-event-card.png");
  // Remind me moves it.
  await thread(B).locator("[data-event-remind]").click();
  const remindSheet = B.getByRole("dialog", { name: "Remind me" });
  await remindSheet.waitFor({ timeout: T });
  await settle(B, 300);
  await shot(B, "2-b-event-remind.png");
  await remindSheet.getByRole("radio", { name: /15 minutes before/ }).click();
  await thread(B).locator("[data-event-remind]", { hasText: "15 minutes before" }).waitFor({ timeout: T }).then(
    () => log(true, "Remind me moves Ben's reminder to 15 minutes before"),
    () => log(false, "Remind me moves Ben's reminder to 15 minutes before"),
  );
  // Add to calendar: a Google link and a calendar file with the reminder as its alarm.
  await thread(B).locator("[data-event-calendar]").click();
  const calSheet = B.getByRole("dialog", { name: "Add to calendar" });
  await calSheet.waitFor({ timeout: T });
  const google = await calSheet.locator("[data-calendar-google]").getAttribute("href");
  log(!!google && google.startsWith("https://calendar.google.com/calendar/render?") && google.includes(encodeURIComponent(LUNCH).replace(/%20/g, "+")), "Add to calendar links Google Calendar with the event", String(google).slice(0, 90));
  await settle(B, 300);
  await shot(B, "2-b-calendar-sheet.png");
  const [download] = await Promise.all([B.waitForEvent("download", { timeout: T }), calSheet.locator("[data-calendar-file]").click()]);
  const ics = fs.readFileSync(await download.path(), "utf8");
  log(ics.startsWith("BEGIN:VCALENDAR") && ics.includes(`SUMMARY:${LUNCH}`) && ics.includes("TRIGGER:-PT15M") && /DTSTART:\d{8}T\d{6}Z/.test(ics), "the calendar file has the event and its 15-minute alarm", download.suggestedFilename());

  // ----- 3. Favourites -----
  await A.goto(`${BASE}/chats`);
  const rowLink = (id) => A.locator(`aside a[data-row][href="/chats/${id}"]`).first();
  if (PHONE) {
    // A held row's menu doesn't open under this test's touch on a phone, so the chat's own More menu adds each one.
    for (const id of [directA, groupId]) {
      await A.goto(`${BASE}/chats/${id}`);
      await A.getByRole("button", { name: "More options", exact: true }).click();
      await A.getByRole("menuitem", { name: "Add to Favourites", exact: true }).click();
      await settle(A, 400);
    }
    await A.goto(`${BASE}/chats`);
  } else {
    await openMenuOn(A, rowLink(directA));
    await A.getByRole("menuitem", { name: "Add to Favourites", exact: true }).click();
    await settle(A, 400);
    await openMenuOn(A, rowLink(groupId));
    await A.getByRole("menuitem", { name: "Add to Favourites", exact: true }).click();
  }
  await A.getByRole("tab", { name: "Favourites", exact: true }).click();
  await settle(A, 600);
  let order = await listOrder(A);
  log(order.length === 2 && order[0] === directA && order[1] === groupId, "the Favourites tab shows both, in the order they were added", order.join(","));
  await shot(A, "3-a-favourites-tab.png");
  await A.getByRole("button", { name: "Edit Favourites", exact: true }).click();
  const favSheet = A.getByRole("dialog", { name: "Edit Favourites" });
  await favSheet.waitFor({ timeout: T });
  await settle(A, 300);
  await shot(A, "3-a-edit-favourites.png");
  await favSheet.getByRole("button", { name: `Move ${GROUP}`, exact: true }).press("ArrowUp");
  await settle(A, 600);
  await A.keyboard.press("Escape");
  await settle(A, 500);
  order = await listOrder(A);
  log(order[0] === groupId && order[1] === directA, "moving the group up with the keyboard puts it first", order.join(","));
  log(JSON.stringify((await docOf(annId)).favorites) === JSON.stringify([groupId, benId]), "the server keeps the favourites in that order (Ben as himself, the group as its chat)");
  await A.reload();
  await A.getByRole("tab", { name: "Favourites", exact: true }).click({ timeout: T });
  await settle(A, 600);
  order = await listOrder(A);
  log(order[0] === groupId && order[1] === directA, "the order is still there after a reload");
  // The Calls tab shares the list: Ben is one of its favourites.
  await A.goto(`${BASE}/calls`);
  await A.getByText(BEN.name.split(" ")[0], { exact: true }).first().waitFor({ timeout: T }).then(
    () => log(true, "Ben shows among the Calls tab's favourites"),
    () => log(false, "Ben shows among the Calls tab's favourites"),
  );

  // ----- 4. Groups in common -----
  await A.goto(`${BASE}/chats/${directA}/info`);
  await infoPanel(A).getByText(/^1 group in common$/i).waitFor({ timeout: T });
  log((await infoPanel(A).locator(`[data-common-group="${groupId}"]`).count()) === 1, "Ben's contact info lists the group in common");
  await infoPanel(A).locator(`[data-common-group="${groupId}"]`).scrollIntoViewIfNeeded();
  await settle(A, 300);
  await shot(A, "4-a-groups-in-common.png");
  // The Favourite switch there takes Ben out of the favourites.
  await infoPanel(A).getByRole("switch", { name: "Favourite", exact: true }).click();
  await settle(A, 800);
  log(JSON.stringify((await docOf(annId)).favorites) === JSON.stringify([groupId]), "the Favourite switch on his info takes Ben out");
  await A.goto(`${BASE}/chats`);
  await A.getByLabel("Search chats", { exact: true }).fill(BEN.name.split(" ")[0]);
  await A.locator("[data-search-common]").getByText(GROUP).waitFor({ timeout: T }).then(
    () => log(true, "searching for Ben finds the group you share, under Groups in common"),
    () => log(false, "searching for Ben finds the group you share, under Groups in common"),
  );
  await settle(A, 300);
  await shot(A, "4-a-search-common.png");

  // ----- 5. Search in a chat: a filter, and by date -----
  // Ann's hello moves three days back in her copy, so the calendar has two days to pick from.
  const helloId = await A.goto(groupUrl).then(() => rowWith(A, HELLO).waitFor({ timeout: T })).then(() => rowWith(A, HELLO).evaluate((el) => el.id.replace(/^m-/, "")));
  const back = Date.now() - 3 * DAY;
  await withDb(async (db) => {
    const row = await db.one("SELECT json FROM messages WHERE user_id = ? AND id = ?", annId, helloId);
    const m = JSON.parse(row.json);
    m.createdAt = back;
    // A new rev as well, so a device's copy takes the moved message at its next sync (lib/sync.ts): a change the server
    // makes always takes a rev.
    // A new rev, and the saved copy's rev moved up to it: the sync sends what is at or below the copy's rev (lib/server/sync.ts).
    const bumped = Number((await db.one("SELECT nextval('message_rev') AS n")).n);
    await db.run("UPDATE messages SET created_at = ?, json = ?, rev = ? WHERE user_id = ? AND id = ?", back, JSON.stringify(m), bumped, annId, helloId);
    await db.run("UPDATE docs SET json = json, rev = GREATEST(rev, ?) WHERE user_id = ?", bumped, annId);
  });
  await A.goto(groupUrl);
  await composer(A).waitFor({ timeout: T });
  // Search is in the chat's more menu on every size.
  await A.getByRole("button", { name: "More options", exact: true }).click();
  await A.getByRole("menuitem", { name: "Search", exact: true }).click();
  await A.getByRole("radiogroup", { name: "Search filters" }).getByRole("radio", { name: "Links" }).click();
  await settle(A, 400);
  const linkShown = await thread(A).getByText(LINK).count();
  const helloShown = await thread(A).getByText(HELLO).count();
  log(linkShown > 0 && helloShown === 0, "the Links filter shows the message with a link, and not the others");
  log((await A.locator("[data-search-foot]").getByText("1 found").count()) === 1, "the search says how many it found");
  await shot(A, "5-a-search-links.png");
  await A.getByRole("button", { name: "Search by date", exact: true }).click();
  const dateSheet = A.getByRole("dialog", { name: "Go to date" });
  await dateSheet.waitFor({ timeout: T });
  const longDay = (ms) => A.evaluate((ms) => new Intl.DateTimeFormat(document.documentElement.lang || "en", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(ms)), ms);
  let pick = dateSheet.getByRole("button", { name: await longDay(back), exact: true });
  if (!(await pick.isVisible().catch(() => false))) await dateSheet.getByRole("button", { name: "Previous month", exact: true }).click();
  pick = dateSheet.getByRole("button", { name: await longDay(back), exact: true });
  const empty = dateSheet.getByRole("button", { name: await longDay(back + DAY), exact: true });
  log((await empty.isDisabled().catch(() => true)) === true, "a day without messages can't be picked");
  await settle(A, 300);
  await shot(A, "5-a-go-to-date.png");
  await pick.click();
  await A.waitForFunction((id) => !!document.querySelector(`#m-${id} [data-row-wash]`), helloId, { timeout: 8000 }).then(
    () => log(true, "picking the day closes the search and lights up that day's first message"),
    () => log(false, "picking the day closes the search and lights up that day's first message"),
  );
  log(await A.locator("[data-chat-search]").waitFor({ state: "detached", timeout: 3000 }).then(() => true, () => false), "the search bar has closed");

  // ----- 6. Remind me on a message -----
  const reminderIds = async () => new Set(((await docOf(annId)).reminders ?? []).map((r) => r.id));
  let before = await reminderIds();
  await menuPick(A, BEN_SAYS, "Remind me");
  const reminderSheet = A.getByRole("dialog", { name: "Remind me about this message" });
  await reminderSheet.waitFor({ timeout: T });
  await settle(A, 300);
  await shot(A, "6-a-remind-sheet.png");
  await reminderSheet.getByRole("button", { name: /^In 1 hour/ }).click();
  await rowWith(A, BEN_SAYS).locator("[data-reminded]").waitFor({ timeout: T }).then(
    () => log(true, "the message shows a small clock while its reminder is set"),
    () => log(false, "the message shows a small clock while its reminder is set"),
  );
  const benSaysId = await rowWith(A, BEN_SAYS).evaluate((el) => el.id.replace(/^m-/, ""));
  await settle(A, 600);
  let annDoc = await docOf(annId);
  const msgReminder = (annDoc.reminders ?? []).find((r) => !before.has(r.id));
  const plainInDoc = JSON.stringify(annDoc.reminders ?? []);
  log(!!msgReminder && !plainInDoc.includes(benSaysId) && !plainInDoc.includes(groupId) && !plainInDoc.includes(BEN_SAYS), "the server keeps the reminder's time and an opaque id: no chat, message or words");
  // The menu says when.
  await openMenuOn(A, rowWith(A, BEN_SAYS).getByText(BEN_SAYS).first());
  // The reminder's row is folded under More in the short menu.
  await A.getByRole("menu").last().waitFor({ timeout: 5000 }).catch(() => {});
  if (!(await A.getByRole("menuitem", { name: /^Reminder · / }).first().isVisible().catch(() => false))) await A.getByRole("menuitem", { name: "More", exact: true }).click().catch(() => {});
  await A.getByRole("menuitem", { name: /^Reminder · / }).first().waitFor({ timeout: 5000 }).catch(() => {});
  log((await A.getByRole("menuitem", { name: /^Reminder · / }).count()) === 1, "the message's menu says when its reminder is");
  await A.keyboard.press("Escape");
  await settle(A, 400);
  // Due now: a card with the message and Go to message.
  await editDoc(annId, (doc) => {
    doc.reminders = doc.reminders.map((r) => (r.id === msgReminder.id ? { ...r, at: Date.now() - 5000 } : r));
  });
  await A.goto(`${BASE}/chats`);
  const due = A.locator("[data-due-reminder='message']");
  await due.waitFor({ timeout: T }).then(
    () => log(true, "a due reminder shows its card in the app"),
    () => log(false, "a due reminder shows its card in the app"),
  );
  // The card shows the message once its words are opened on this device.
  log(await due.getByText(BEN_SAYS, { exact: false }).waitFor({ timeout: 8000 }).then(() => true, () => false), "the card shows the message");
  await settle(A, 500);
  await shot(A, "6-a-due-card.png");
  await due.getByRole("button", { name: "Go to message", exact: true }).click();
  await A.waitForURL(new RegExp(`/chats/${groupId}`), { timeout: T });
  await A.waitForFunction((id) => !!document.querySelector(`#m-${id} [data-row-wash]`), benSaysId, { timeout: 8000 }).then(
    () => log(true, "Go to message opens the chat at that message"),
    () => log(false, "Go to message opens the chat at that message"),
  );
  await settle(A, 800);
  annDoc = await docOf(annId);
  log(!(annDoc.reminders ?? []).some((r) => r.id === msgReminder.id), "opening it takes the reminder away");
  // The scheduler's alert: sealed for Ann's devices, opened by her service worker.
  before = await reminderIds();
  await menuPick(A, HELLO, "Remind me");
  await A.getByRole("dialog", { name: "Remind me about this message" }).getByRole("button", { name: /^Tomorrow morning/ }).click();
  await rowWith(A, HELLO).locator("[data-reminded]").waitFor({ timeout: T });
  await settle(A, 600);
  annDoc = await docOf(annId);
  const helloReminder = (annDoc.reminders ?? []).find((r) => !before.has(r.id));
  const shown = await pushToA({ title: "Reminder", body: "You asked to be reminded about a message", tag: `rem-${helloReminder?.id}`, url: `/chats?reminder=${helloReminder?.id}`, sealed: helloReminder?.cipher });
  // Previews are on unless Ann chose otherwise, so the alert carries the message's words (reminders.tsx messageAlert).
  log(
    !!shown?.length && shown[0].title === "Reminder" && shown[0].body === `You in ${GROUP}: ${HELLO}` && shown[0].url === `/chats/${groupId}#m-${helloId}`,
    "the service worker opens the sealed alert: its own words, and the message it opens",
    JSON.stringify(shown).slice(0, 160),
  );
  // Without the key (another browser, say), the plain words stand.
  const plain = await pushToA({ title: "Reminder", body: "You asked to be reminded about a message", tag: "rem-x", url: "/chats?reminder=x", sealed: "AAAAAAAAAAAAAAAA.AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA" });
  log(!!plain?.length && plain[0].body === "You asked to be reminded about a message" && plain[0].url === "/chats?reminder=x", "an alert that doesn't open shows the plain words the server sent");
  // With the page closed, the scheduler sends it when it's due (it marks each one it sends).
  await editDoc(annId, (doc) => {
    doc.reminders = doc.reminders.map((r) => (r.id === helloReminder.id ? { ...r, at: Date.now() - 2000 } : r));
  });
  let sent = null;
  for (let i = 0; i < 45 && !sent; i++) {
    sent = await withDb(async (db) => db.one("SELECT key FROM call_reminders WHERE key = ?", `rem:${annId}:${helloReminder.id}`));
    if (!sent) await new Promise((r) => setTimeout(r, 1000));
  }
  log(!!sent, "the server's scheduler sends the reminder when it's due");

  // ----- 7. A chat's own tone, and Silent -----
  await A.goto(`${groupUrl}/info`);
  await infoPanel(A).getByRole("button", { name: /^Notifications/ }).click({ timeout: T });
  const notifySheet = A.getByRole("dialog", { name: "Notifications" });
  // Picked from the keyboard: a row's play button can sit over the next row on a phone while the sheet settles, and a pointer
  // click would land on it. A radio takes Enter the same way.
  await notifySheet.locator("[data-tone='pop']").focus({ timeout: T });
  await A.keyboard.press("Enter");
  await notifySheet.locator("[data-vibrate='short']").focus({ timeout: T });
  await A.keyboard.press("Enter");
  await settle(A, 400);
  await shot(A, "7-a-notifications.png");
  await A.keyboard.press("Escape");
  await infoPanel(A).getByText("Pop · Short vibration", { exact: true }).waitFor({ timeout: T }).then(
    () => log(true, "the row says the chat's tone and vibration"),
    () => log(false, "the row says the chat's tone and vibration"),
  );
  let chatDoc = (await docOf(annId)).chats.find((c) => c.id === groupId);
  log(chatDoc?.tone === "pop" && chatDoc?.vibrate === "short", "they're kept with Ann's copy of the chat, for her other devices");
  // Away from the group, Ben's message plays Pop, not the app's Glass.
  await A.goto(`${BASE}/chats/${directA}`);
  await composer(A).click();
  await A.evaluate(() => (window.__tones = []));
  await B.goto(groupUrl);
  await send(B, `tone check ${R}`);
  await A.waitForFunction(() => (window.__tones ?? []).length > 0, null, { timeout: 8000 }).catch(() => {});
  let tones = await A.evaluate(() => window.__tones ?? []);
  log(tones.includes(420) && !tones.includes(1568), "a message in the group plays its own tone, Pop", tones.join(","));
  await A.goto(`${groupUrl}/info`);
  await infoPanel(A).getByRole("button", { name: /^Notifications/ }).click({ timeout: T });
  await A.getByRole("dialog", { name: "Notifications" }).locator("[data-tone='silent']").focus({ timeout: T });
  await A.keyboard.press("Enter");
  // Left only once the server has the choice: a page reload before that would drop it.
  for (let i = 0; i < 60; i++) {
    if ((await docOf(annId)).chats.find((c) => c.id === groupId)?.tone === "silent") break;
    await settle(A, 200);
  }
  await A.keyboard.press("Escape");
  await A.goto(`${BASE}/chats/${directA}`);
  await composer(A).click();
  await A.evaluate(() => (window.__tones = []));
  await send(B, `silent check ${R}`);
  await A.waitForTimeout(2500);
  tones = await A.evaluate(() => window.__tones ?? []);
  log(tones.length === 0, "set to Silent, the group's messages play nothing", tones.join(","));
  chatDoc = (await docOf(annId)).chats.find((c) => c.id === groupId);
  log(chatDoc?.tone === "silent", "Silent is kept too");
  const quiet = await pushToA({ title: "Ben", body: "New message", tag: `chat-${groupId}`, url: `/chats/${groupId}`, silent: true });
  log(!!quiet?.length && quiet[0].silent === true, "an alert for a Silent chat shows without sound", JSON.stringify(quiet).slice(0, 100));

  // ----- 8. Share recent messages with a new member -----
  await A.goto(`${groupUrl}/info`);
  await infoPanel(A).getByRole("button", { name: "Add people", exact: true }).click({ timeout: T });
  await A.getByRole("dialog").last().getByRole("textbox").first().fill(CY.handle);
  await A.getByRole("button", { name: new RegExp(CY.name) }).first().click({ timeout: T });
  const addSheet = A.getByRole("dialog", { name: `Add ${CY.name.split(" ")[0]}?` });
  await addSheet.waitFor({ timeout: T });
  await addSheet.locator("[data-share-span='hundred']").click();
  await settle(A, 300);
  await shot(A, "8-a-add-share.png");
  const counted = await addSheet.locator("[data-share-span='hundred']").innerText();
  // What Ann's browser sends for the share is read here: the server takes a share off as soon as Cy's open device has it, so
  // a look at the table afterwards can miss it.
  const shareBodies = [];
  const onRequest = (req) => {
    const body = req.postData();
    if (body && body.includes('"batch"')) shareBodies.push(body);
  };
  A.on("request", onRequest);
  await addSheet.getByRole("button", { name: "Add and share", exact: true }).click();
  await A.getByText(/Added Cy and shared \d+ recent messages?/).first().waitFor({ timeout: T }).then(
    () => log(true, "Ann adds Cy and shares the last 100 messages", counted.replace(/\s+/g, " ")),
    () => log(false, "Ann adds Cy and shares the last 100 messages", counted.replace(/\s+/g, " ")),
  );
  A.off("request", onRequest);
  const sentShare = shareBodies.map((b) => { try { const a = JSON.parse(b); return Array.isArray(a) ? a[0] : a; } catch { return null; } }).find((a) => a && typeof a.batch === "string");
  log(!!sentShare && SEALED.test(sentShare.batch) && shareBodies.every((b) => !b.includes(HELLO) && !b.includes(BEN_SAYS)), "what the server gets for the share is sealed: none of the messages' words", `${shareBodies.length} request(s)`);
  await C.goto(groupUrl);
  await C.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click({ timeout: T });
  await thread(C).getByText(BEN_SAYS).first().waitFor({ timeout: T }).then(
    () => log(true, "Cy, just added, reads the recent messages with their words"),
    () => log(false, "Cy, just added, reads the recent messages with their words"),
  );
  log((await thread(C).getByText(HELLO).count()) > 0 && (await thread(C).getByText("Waiting for this message", { exact: false }).count()) === 0, "every shared message opens on Cy's phone");
  await thread(C).getByText(`${ANN.name.split(" ")[0]} shared recent messages with you`).first().waitFor({ timeout: T }).then(
    () => log(true, "Cy's chat says Ann shared recent messages with him"),
    () => log(false, "Cy's chat says Ann shared recent messages with him"),
  );
  await thread(B).getByText(`${ANN.name.split(" ")[0]} shared recent messages with ${CY.name.split(" ")[0]}`).first().waitFor({ timeout: T }).then(
    () => log(true, "Ben sees that Ann shared recent messages with Cy"),
    () => log(false, "Ben sees that Ann shared recent messages with Cy"),
  );
  await settle(C, 600);
  await shot(C, "8-c-shared-history.png");
  const taken = await withDb(async (db) => db.one("SELECT 1 AS n FROM group_share_targets WHERE to_id = ?", cyId));
  log(!taken, "once Cy's device has taken it, the server lets the share go");
  const cyRow = await withDb(async (db) => db.one("SELECT json FROM messages WHERE user_id = ? AND id = ?", cyId, benSaysId));
  log(!!cyRow && !cyRow.json.includes(BEN_SAYS), "Cy's stored copy of a shared message has no words in it");

  log(errors.length === 0, "no page errors", errors.join("; "));
} catch (e) {
  failed += 1;
  console.log(`FAIL run — ${e.message}`);
  await Promise.all([A, B, C].map((p, i) => shot(p, `fail-${i}.png`)));
} finally {
  await browser.close();
}
console.log(failed === 0 ? "ALL PASS" : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
