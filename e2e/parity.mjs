// WhatsApp-style text marks, the edit window, timed pins (a chat keeps three, and an expired pin stops counting), and
// silencing unknown callers. Ada and Ben (contacts) cover marks, pins and the edit window, with the server's
// window tested by aging the message in the database while Ada's clock is set just inside it. Dee calls Eve, who
// silences unknown callers: nothing rings for Eve, and once she turns the setting off, the same call rings.
// Needs PARLEY_URL and DATABASE_URL to read and age the stored documents.
import { chromium } from "playwright-core";
import { DB_URL, withDb } from "./support/db.mjs";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "parity");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to age messages in the database");
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Parity", handle: `ada${R}`, pw: "parity-Pass-1" };
const BEN = { name: "Ben Parity", handle: `ben${R}`, pw: "parity-Pass-2" };
const DEE = { name: "Dee Caller", handle: `dee${R}`, pw: "parity-Pass-3" };
const EVE = { name: "Eve Quiet", handle: `eve${R}`, pw: "parity-Pass-4" };
const T = 30000;
const MIN = 60_000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = async (label, promise, extra) => log(await promise.then(() => true, () => false), label, extra);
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
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await page.getByLabel("Message", { exact: true }).waitFor();
  return page.url();
}

async function sendText(page, text) {
  const box = page.getByLabel("Message", { exact: true });
  await box.fill(text);
  await box.press("Control+Enter");
}

const bubble = (page, text) => page.locator("[data-bubble]").filter({ hasText: text }).last();
const banner = (page) => page.locator("button").filter({ hasText: /^Pinned/ });

async function menuPick(page, text, item) {
  await bubble(page, text).click({ button: "right" });
  // Short menus fold the rarer items (Pin, Select, Message info, Remind me, Save, Search the web) under More.
  const wanted = page.getByRole("menuitem", { name: item, exact: true }).first();
  await page.getByRole("menu").last().waitFor({ timeout: 5000 }).catch(() => {});
  if (!(await wanted.isVisible().catch(() => false))) await page.getByRole("menuitem", { name: "More", exact: true }).click().catch(() => {});
  await wanted.click();
}

// The Pin sheet lists how long (a radio each), then Pin confirms the choice.
async function pinFor(page, text, span) {
  await menuPick(page, text, "Pin");
  const sheet = page.getByRole("dialog", { name: "Pin message", exact: true });
  await sheet.getByRole("radio", { name: span, exact: true }).click();
  await sheet.getByRole("button", { name: "Pin", exact: true }).click();
  await sheet.waitFor({ state: "detached", timeout: T });
}

// A stored message is its own row (messages), one per person who has it: each row is changed the same way.
async function storedMessage(messageId, change) {
  await withDb(async (db) => {
    for (const row of await db.all("SELECT user_id, json FROM messages WHERE id = ?", messageId)) {
      const m = JSON.parse(row.json);
      change(m);
      // A device syncs message rows by their rev (lib/sync.ts), so the edit takes the next rev, as the server's own writes do
      // (lib/server/docs.ts upsertMessage). Without it a device keeps the message it already holds.
      const bumped = Number((await db.one("SELECT nextval('message_rev') AS n")).n);
      await db.run("UPDATE messages SET json = ?, rev = ? WHERE user_id = ? AND id = ?", JSON.stringify(m), bumped, row.user_id, messageId);
      // The saved copy's rev moves up to it as well, and the copy in memory is read again (lib/server/docs.ts). The sync sends
      // only what is at or below the copy's rev (lib/server/sync.ts), so a row left above it is never sent.
      await db.run("UPDATE docs SET json = json, rev = GREATEST(rev, ?) WHERE user_id = ?", bumped, row.user_id);
    }
  });
}
// The id of the newest pin message this person made in a chat, once it is stored.
async function newestPinIn(userId, chatId) {
  for (let i = 0; i < 60; i++) {
    const id = await withDb(async (db) => {
      const rows = await db.all("SELECT json FROM messages WHERE user_id = ? AND chat_id = ? ORDER BY created_at, seq", userId, chatId);
      const mine = rows.map((r) => JSON.parse(r.json)).filter((m) => m.senderId === userId && m.kind === "pin");
      return mine.length ? mine[mine.length - 1].id : null;
    });
    if (id) return id;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("no pin message of this person's in the chat");
}

// The id of the newest message this person sent in a chat, once it is stored.
async function newestOwnIn(userId, chatId) {
  for (let i = 0; i < 60; i++) {
    const id = await withDb(async (db) => {
      const rows = await db.all("SELECT json FROM messages WHERE user_id = ? AND chat_id = ? ORDER BY created_at, seq", userId, chatId);
      const mine = rows.map((r) => JSON.parse(r.json)).filter((m) => m.senderId === userId && m.kind === "text");
      return mine.length ? mine[mine.length - 1].id : null;
    });
    if (id) return id;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error("no text message of this person's in the chat");
}

// The browser shows a switch at once and sends the change after it, so wait until the server holds the value.
async function storedSetting(userId, key, value) {
  for (let i = 0; i < 60; i++) {
    const same = await withDb(async (db) => {
      return JSON.parse((await db.one("SELECT json FROM docs WHERE user_id = ?", userId)).json).settings[key] === value;
    });
    if (same) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`the server never stored ${key} = ${value}`);
}
async function userIdOf(handle) {
  return withDb(async (db) => {
    return (await db.one("SELECT id FROM users WHERE handle = ?", handle))?.id;
  });
}

// The id the browser sends for a server action, read from the built app's client code.
const CHUNKS = path.join(process.env.PARLEY_DIR ?? process.cwd(), ".next/static/chunks");
function actionId(name) {
  for (const f of fs.readdirSync(CHUNKS).filter((n) => fs.statSync(path.join(CHUNKS, n)).isFile())) {
    const m = new RegExp(`"([0-9a-f]{40,42})",[\\w.]+,void 0,[\\w.]+,"${name}"\\)`).exec(fs.readFileSync(path.join(CHUNKS, f), "utf8"));
    if (m) return m[1];
  }
  throw new Error(`no server action ${name} in ${CHUNKS}`);
}

// Notifications are granted as in run.mjs: the desktop alerts line would otherwise cover the bottom right of the chat, where
// the messages' menus open.
const desk = { viewport: { width: 1280, height: 820 }, permissions: ["notifications"] };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const ctxD = await browser.newContext(desk);
const ctxE = await browser.newContext(desk);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const D = await ctxD.newPage();
const E = await ctxE.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["D", D], ["E", E]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  const chatA = await openChatWith(A, BEN);
  const chatB = await openChatWith(B, ADA);
  const adaId = await userIdOf(ADA.handle);

  // ----- 1. Text marks: bold, italic, struck through and monospace, on both sides -----
  await sendText(A, "*Bold* and _italic_ ~gone~ ```x = 1``` and snake_case_name");
  await B.goto(chatB);
  const marked = bubble(B, "snake_case_name");
  await check("Ben sees *bold* as bold", marked.locator("strong", { hasText: "Bold" }).waitFor({ timeout: T }));
  await check("Ben sees _italic_ as italic", marked.locator("em", { hasText: "italic" }).waitFor({ timeout: T }));
  await check("Ben sees ~gone~ struck through", marked.locator("s", { hasText: "gone" }).waitFor({ timeout: T }));
  await check("Ben sees ```x = 1``` as monospace", marked.locator("code", { hasText: "x = 1" }).waitFor({ timeout: T }));
  log((await marked.locator("em").count()) === 1 && !/_italic_/.test(await marked.innerText()), "the marks are drawn, not shown, and snake_case_name stays plain");
  await shot(B, "1-b-marks.png");
  // The chat list shows the same message as plain words, without the marks.
  await B.goto(`${BASE}/chats`);
  await B.getByText("Bold and italic gone", { exact: false }).first().waitFor({ timeout: T });
  const listed = await B.innerText("body");
  log(!listed.includes("*Bold*") && !listed.includes("~gone~") && listed.includes("Bold and italic"), "the chat list previews the message without its marks");

  // The composer's shortcut: select a word and press Ctrl+B to wrap it.
  await A.goto(chatA);
  const box = A.getByLabel("Message", { exact: true });
  await box.fill("make this bold");
  await box.evaluate((el) => el.setSelectionRange(5, 9));
  await box.press("Control+b");
  log((await box.inputValue()) === "make *this* bold", "Ctrl+B wraps the selected word in asterisks", await box.inputValue());
  await box.fill("");

  // ----- 2. Timed pins: ten at most; an expired pin stops counting -----
  const pins = ["Pin one", "Pin two", "Pin three", "Pin four", "Pin five", "Pin six", "Pin seven", "Pin eight", "Pin nine", "Pin ten", "Pin eleven"];
  const chatId = chatA.split("/").pop();
  await sendText(A, pins[0]);
  for (const t of pins.slice(1)) await sendText(A, t);
  await bubble(A, "Pin eleven").waitFor({ timeout: T });
  await pinFor(A, "Pin one", "For 24 hours");
  // A pin is a message of its own (lib/pins.ts), sealed, so the test finds the one it just made by its kind.
  const pinOnePin = await newestPinIn(adaId, chatId);
  await pinFor(A, "Pin two", "For 7 days");
  await pinFor(A, "Pin three", "For 30 days");
  await banner(A).getByText(/^Pinned message \d+ of 3\b/).waitFor({ timeout: T });
  log(true, "three pins, each for a day, a week or a month, show as a count");
  for (const t of pins.slice(3, 10)) await pinFor(A, t, "For 30 days");
  await banner(A).getByText(/^Pinned message \d+ of 10\b/).waitFor({ timeout: T });
  log(true, "ten pins show as a count");
  await menuPick(A, "Pin eleven", "Pin");
  await A.getByText(/already has 10 pinned messages/).waitFor({ timeout: T });
  const full = await A.getByRole("dialog", { name: "Pin message", exact: true }).getByRole("radio", { name: "For 24 hours", exact: true }).isDisabled();
  log(full, "an eleventh pin is refused on the sheet, which says to unpin one first");
  await A.getByRole("button", { name: "Cancel", exact: true }).click();
  await shot(A, "2-a-pin-limit.png");

  // Age "Pin one" past its day in both copies: it stops counting, so an eleventh pin fits.
  // "For 24 hours" runs from when the pin was made: moved back past a day, the pin has ended.
  const past = Date.now() - 25 * 60 * MIN;
  await storedMessage(pinOnePin, (m) => {
    m.createdAt = past;
  });
  await A.goto(chatA);
  await banner(A).getByText(/^Pinned message \d+ of 9\b/).waitFor({ timeout: T });
  log(true, "an expired pin stops being pinned");
  await pinFor(A, "Pin eleven", "For 24 hours");
  await banner(A).getByText(/^Pinned message \d+ of 10\b/).waitFor({ timeout: T });
  log(true, "with one expired, an eleventh pin is accepted (the server counts only live pins)");

  // ----- 3. The edit window: the server refuses an edit after 15 minutes, even when the browser's clock says it's in time -----
  await sendText(A, "Too late to edit");
  await bubble(A, "Too late to edit").waitFor({ timeout: T });
  const lateId = await newestOwnIn(adaId, chatId);
  // The message is 20 minutes old on the server. Ada's clock is set 10 minutes after it was sent, so her browser thinks
  // it can still be edited.
  await storedMessage(lateId, (m) => {
    m.createdAt = Date.now() - 20 * MIN;
  });
  await A.clock.setFixedTime(Date.now() - 10 * MIN);
  await menuPick(A, "Too late to edit", "Edit");
  await box.fill("Changed");
  await box.press("Control+Enter");
  await check("the server refuses the edit and says why", A.getByText(/can be edited for 15 minutes/).waitFor({ timeout: 8000 }));
  await B.goto(chatB);
  await bubble(B, "Too late to edit").waitFor({ timeout: T });
  await B.waitForTimeout(800);
  log((await B.locator("[data-bubble]").filter({ hasText: "Changed" }).count()) === 0, "Ben still sees the message as it was sent");
  await shot(A, "3-a-edit-refused.png");

  // ----- 4. Silencing unknown callers -----
  // Dee doesn't know Eve. The call is placed through the same server action the Calls screen uses, which is where the
  // setting applies (e2e/strangers.mjs covers dialling from the Calls screen itself).
  await signUp(D, DEE);
  await signUp(E, EVE);
  const eveId = await userIdOf(EVE.handle);
  await E.goto(`${BASE}/settings/privacy`);
  // Calls from unknown people → Silence unknown callers, as WhatsApp's switch.
  await E.getByRole("button", { name: /^Calls from unknown people/ }).click();
  await E.getByRole("menuitemradio", { name: /^Silence unknown callers/ }).click();
  await check("Eve turns on Silence unknown callers", E.getByRole("button", { name: /^Calls from unknown people.*Silence unknown callers/ }).waitFor({ timeout: 8000 }));
  await storedSetting(eveId, "silenceUnknownCalls", true);

  const placeCall = (page, calleeId) =>
    page.evaluate(async ({ id, calleeId }) => {
      const res = await fetch(location.pathname, {
        method: "POST",
        headers: { "Next-Action": id, "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify([calleeId, "voice"]),
      });
      return res.text();
    }, { id: actionId("placeCall"), calleeId });

  const silenced = await placeCall(D, eveId);
  await E.waitForTimeout(4000);
  log(/"status":"ringing"/.test(silenced), "the server takes the call as it would any other, so the caller hears it ring");
  log((await E.getByRole("dialog", { name: "Incoming call" }).count()) === 0, "Eve's phone doesn't ring for a call from someone who isn't her contact");
  await shot(E, "4-e-silenced.png");

  // The same kind of call rings once the setting is off. Ben makes it: Dee's silenced call is still open for a while.
  await E.goto(`${BASE}/settings/privacy`);
  await E.getByRole("button", { name: /^Calls from unknown people/ }).click();
  await E.getByRole("menuitemradio", { name: /^Ring as usual/ }).click();
  await E.getByRole("button", { name: /^Calls from unknown people.*Ring as usual/ }).waitFor({ timeout: 8000 });
  await storedSetting(eveId, "silenceUnknownCalls", false);
  await placeCall(B, eveId);
  await check("with the setting off, the call rings for Eve", E.getByRole("dialog", { name: "Incoming call" }).waitFor({ timeout: T }));
  await E.getByRole("dialog", { name: "Incoming call" }).getByRole("button", { name: "Decline" }).click();
} catch (err) {
  log(false, "stopped", err.message.split("\n").slice(0, 4).join(" | "));
  await shot(A, "fail-a.png");
  await shot(B, "fail-b.png");
  await shot(D, "fail-d.png");
  await shot(E, "fail-e.png");
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 4).join(" | "));
  await browser.close();
  if (failed) process.exitCode = 1;
}
