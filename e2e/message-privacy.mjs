// Who can message you, and finding people in a phone's contacts. Ben keeps new chats to nobody, so Ann, who shares no
// chat with him, is refused by name when she opens one from New chat (a search still finds him). Cat chatted with Ben before
// he changed the choice, so she still opens her chat. Ben allows everyone again and Ann opens one. New contact
// finds Ben by his number once it is proved, not Dan (he has blocked Ann), and a number nobody has finds no one.
// Needs PARLEY_URL and DATABASE_URL to read and change the stored documents.
import { chromium } from "playwright-core";
import { DB_URL, withDb } from "./support/db.mjs";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "message-privacy");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read and change the stored documents");
const R = Date.now().toString(36).slice(-5);
// Phone numbers unique to this run, so no account from an earlier run shares one (digits only, as sign-up stores them).
// Each is a valid Indian mobile number: 91, then ten national digits. A number with too few digits has no country, so
// the import couldn't read Ben's number without his country code.
const NUM = String(Date.now()).slice(-8);
// Ann's own number gives the country code for numbers her contacts hold without one.
const ANN = { name: "Ann Importer", handle: `ann${R}`, pw: "message-Pass-1", phone: `9196${NUM}` };
const BEN = { name: "Ben Closed", handle: `ben${R}`, pw: "message-Pass-2", phone: `9198${NUM}` };
const CAT = { name: "Cat Earlier", handle: `cat${R}`, pw: "message-Pass-3" };
const DAN = { name: "Dan Blocker", handle: `dan${R}`, pw: "message-Pass-4", phone: `9177${NUM}` };
const NOBODY_PHONE = `1${NUM}9`;
const T = 30000;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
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

async function userIdOf(handle) {
  return withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle))?.id);
}

// Turns on "Find me by my number" for each of these accounts.
async function setFindable(ids) {
  await withDb(async (db) => {
    for (const id of ids) {
      const doc = JSON.parse((await db.one("SELECT json FROM docs WHERE user_id = ?", id)).json);
      doc.settings.findByNumber = true;
      await db.run("UPDATE docs SET json = ? WHERE user_id = ?", JSON.stringify(doc), id);
    }
  });
}

// The browser shows a choice at once and sends it after, so wait until the server holds the value.
async function storedSetting(userId, key, value) {
  for (let i = 0; i < 60; i++) {
    const same = await withDb(async (db) => {
      const row = await db.one("SELECT json FROM docs WHERE user_id = ?", userId);
      return row ? JSON.parse(row.json).settings?.[key] === value : false;
    });
    if (same) return true;
    await new Promise((r) => setTimeout(r, 250));
  }
  return false;
}

// Sets Who can message you on the privacy screen, choosing one of its options by its first word.
async function chooseMessages(page, option) {
  await page.goto(`${BASE}/settings/privacy`);
  await page.getByRole("button", { name: /Who can message you/ }).click();
  await page.getByRole("menu", { name: "Who can message you" }).getByRole("menuitemradio", { name: new RegExp(`^${option}`) }).click();
}

// Opens a person from New chat by searching their username. Waits for the result to appear first.
async function openFromNewChat(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator("button", { hasText: who.name }).first().click({ timeout: T });
}

const refusal = (page) => page.getByText(/isn.t taking new chats from you/).first();

const annCtx = await browser.newContext();
const benCtx = await browser.newContext();
const catCtx = await browser.newContext();
const danCtx = await browser.newContext();
const A = await annCtx.newPage();
const B = await benCtx.newPage();
const C = await catCtx.newPage();
const D = await danCtx.newPage();

try {
  await signUp(A, ANN);
  await signUp(B, BEN);
  await signUp(C, CAT);
  await signUp(D, DAN);
  const annId = await userIdOf(ANN.handle);
  const benId = await userIdOf(BEN.handle);
  // Ann, Ben and Dan get the phone numbers Ann's contacts will hold, and Dan blocks Ann.
  await withDb(async (db) => {
    await db.run("UPDATE users SET phone = ? WHERE id = ?", ANN.phone, annId);
    await db.run("UPDATE users SET phone = ? WHERE id = ?", BEN.phone, benId);
    await db.run("UPDATE users SET phone = ? WHERE id = ?", DAN.phone, await userIdOf(DAN.handle));
    await db.run("INSERT INTO blocks (user_id, blocked_id) VALUES (?, ?)", await userIdOf(DAN.handle), annId);
  });

  // Before the choice changes, Cat opens a chat with Ben.
  await openFromNewChat(C, BEN);
  await C.waitForURL("**/chats/**", { timeout: T });
  log(true, "Cat opens a chat with Ben while he takes chats from everyone");

  // Ben keeps new chats to nobody. The screen saves it, and the row shows the choice.
  await chooseMessages(B, "Nobody");
  log(await storedSetting(benId, "messagesFrom", "nobody"), "Ben's choice is saved: nobody");
  await B.goto(`${BASE}/settings/privacy`);
  // The row reads the saved choice once the page has loaded it, so wait for it before reading the row.
  const row = B.getByRole("button", { name: /Who can message you/ }).filter({ hasText: /Nobody/ });
  await row.first().waitFor({ timeout: T }).catch(() => {});
  log((await row.count()) > 0, "the privacy row shows Nobody");
  await shot(B, "1-ben-nobody.png");

  // Ann, who shares no chat with Ben, is refused by name. A search still finds him, and she stays on New chat.
  await openFromNewChat(A, BEN);
  await refusal(A).waitFor({ timeout: T });
  log(!A.url().includes("/chats/") && A.url().includes("/new/chat"), "Ann is refused and stays on New chat", A.url());
  await shot(A, "2-ann-refused.png");

  // Cat's chat was made before the change, so it still opens.
  await openFromNewChat(C, BEN);
  await C.waitForURL("**/chats/**", { timeout: T });
  log(true, "Cat still opens her chat with Ben");

  // Finding someone by number, on New contact. A number that was only typed finds nobody, since it could be anyone's; proved by
  // a text message (users.phone_proved) and with "Find me by my number" on, it finds its owner. Ben's is typed without his
  // country code, as phones often hold it; Ann's own number supplies the code.
  await A.route("**/api/phone-proof", (r) => r.fulfill({ json: { required: true, web: null, providers: [] } }));
  const lookFor = async (number) => {
    await A.goto(`${BASE}/new/contact`);
    const reach = A.locator("#new-contact-reach");
    await reach.waitFor({ timeout: T });
    await A.getByLabel("Username or phone number", { exact: true }).waitFor({ timeout: T });
    await reach.fill(number);
  };
  const nobody = () => A.getByText("None of these numbers are on Parley.").waitFor({ timeout: T });
  await setFindable([benId, await userIdOf(DAN.handle)]);
  await lookFor(BEN.phone.slice(2));
  await nobody();
  log(true, "a number that was only typed, never proved, finds nobody");
  await withDb((db) => db.run("UPDATE users SET phone_proved = 1 WHERE phone IN (?, ?)", BEN.phone, DAN.phone));
  await lookFor(BEN.phone.slice(2));
  await A.locator("[data-new-contact]").getByText(BEN.name, { exact: true }).first().waitFor({ timeout: T });
  log(true, "a proved number finds Ben, typed without his country code");
  await shot(A, "3-ann-found.png");
  await lookFor(`+${DAN.phone}`);
  await nobody();
  log(true, "Dan, who has blocked Ann, isn't found");
  await lookFor(`+${NOBODY_PHONE}`);
  await nobody();
  log(true, "a number nobody has on Parley finds no one");

  // Ben allows everyone again, and Ann can open a chat with him.
  await chooseMessages(B, "Everyone");
  log(await storedSetting(benId, "messagesFrom", "everyone"), "Ben's choice is saved: everyone");
  await openFromNewChat(A, BEN);
  await A.waitForURL("**/chats/**", { timeout: T });
  log(true, "once Ben allows everyone, Ann opens a chat with him");
} catch (e) {
  failed += 1;
  console.log(`FAIL run — ${e.message}`);
  await Promise.all([A, B, C, D].map((p, i) => shot(p, `fail-${i}.png`)));
} finally {
  await browser.close();
}
console.log(failed === 0 ? "ALL PASS" : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
