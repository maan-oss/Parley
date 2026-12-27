// Call screening: Calls from unknown people → Ask why they're calling. Sue chooses it in Settings → Privacy. Cal, who
// isn't her contact, calls her: nothing rings for Sue; Cal's call screen asks him to say who he is and why he's calling.
// He types it and sends it; then it rings for Sue, with his words on the ring ("Screened call") and "Not in your
// contacts". They aren't contacts until she answers; answering makes them contacts both ways. Cal's next call rings
// straight through. Dot calls without saying anything and cancels: Sue never sees it ring. Screenshots go to OUT.
// Needs PARLEY_URL and DATABASE_URL.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "call-screening");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the stored documents");
const R = Date.now().toString(36).slice(-5);
const SUE = { name: "Sue Screens", handle: `sue${R}`, pw: "screen-Pass-1" };
const CAL = { name: "Cal Baker", handle: `cal${R}`, pw: "screen-Pass-2" };
const DOT = { name: "Dot Quiet", handle: `dot${R}`, pw: "screen-Pass-3" };
const WORDS = "Hi Sue, it’s Cal from the bakery. Your cake order is ready.";
const T = 30000;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
async function check(label, fn) {
  try {
    await fn();
    log(true, label);
  } catch (err) {
    log(false, label, err.message.split("\n")[0]);
  }
}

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
  await page.waitForURL("**/setup**", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}
const userIdOf = (handle) => withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle))?.id);
const contactRow = (userId, contactId) => withDb(async (db) => (await db.one("SELECT 1 FROM contacts WHERE user_id = ? AND contact_id = ?", userId, contactId)) !== undefined);
async function storedSetting(userId, key, value) {
  for (let i = 0; i < 60; i++) {
    const same = await withDb(async (db) => JSON.parse((await db.one("SELECT json FROM docs WHERE user_id = ?", userId)).json).settings[key] === value);
    if (same) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`the server never stored ${key} = ${value}`);
}
async function dialFromCalls(page, who) {
  await page.goto(`${BASE}/calls`);
  await page.getByRole("button", { name: "New call", exact: true }).click();
  await page.getByPlaceholder(/^Search (people|by name or username)$/).fill(who.handle);
  await page.getByRole("button", { name: `Voice call ${who.name}`, exact: true }).or(page.locator(`button:has-text("${who.name}")`)).first().click();
}

const desk = { viewport: { width: 1280, height: 820 } };
// Cal is on a phone, where the panel has the least room.
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const ctxS = await browser.newContext(desk);
const ctxC = await browser.newContext(phone);
const ctxD = await browser.newContext(desk);
const [S, C, D] = await Promise.all([ctxS.newPage(), ctxC.newPage(), ctxD.newPage()]);
const errors = [];
for (const [n, p] of [["S", S], ["C", C], ["D", D]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) }).catch(() => {});
const ring = () => S.getByRole("dialog", { name: "Incoming call" });

try {
  await signUp(S, SUE);
  await signUp(C, CAL);
  await signUp(D, DOT);
  const sueId = await userIdOf(SUE.handle);
  const calId = await userIdOf(CAL.handle);

  await check("Sue chooses Calls from unknown people → Ask why they’re calling", async () => {
    await S.goto(`${BASE}/settings/privacy`);
    await S.getByRole("button", { name: /^Calls from unknown people.*Ring as usual/ }).click();
    const sheet = S.getByRole("menu", { name: "Calls from unknown people" });
    await sheet.waitFor({ timeout: T });
    await S.waitForTimeout(400);
    await shot(S, "1-settings-sheet");
    await sheet.getByRole("menuitemradio", { name: /^Ask why they’re calling/ }).click();
    await S.getByRole("button", { name: /^Calls from unknown people.*Ask why they’re calling/ }).waitFor({ timeout: T });
    await storedSetting(sueId, "callScreening", "ask");
  });

  await S.goto(`${BASE}/chats`);
  await check("Cal calls her: his screen asks who he is and why he’s calling, and nothing rings for Sue", async () => {
    await dialFromCalls(C, SUE);
    await C.waitForURL(new RegExp(`/call/${sueId}`), { timeout: T });
    await C.getByRole("heading", { name: "Sue screens calls from people they don’t know" }).waitFor({ timeout: T });
    await C.getByText("Screening your call", { exact: true }).first().waitFor({ timeout: T });
    if (!(await C.getByRole("button", { name: "Send", exact: true }).isDisabled())) throw new Error("Send works with nothing written");
    await S.waitForTimeout(2500);
    if ((await ring().count()) > 0) throw new Error("it rang for Sue before Cal said why");
    await shot(C, "2-caller-screening");
  });

  await check("Cal says why and sends it: his words show as sent, and it rings", async () => {
    await C.getByLabel("Why you’re calling", { exact: true }).fill(WORDS);
    await C.waitForTimeout(200);
    await shot(C, "3-caller-written");
    await C.getByRole("button", { name: "Send", exact: true }).click();
    await C.getByText("Sent to Sue", { exact: true }).waitFor({ timeout: T });
    await C.getByText(WORDS, { exact: true }).waitFor({ timeout: T });
    await C.getByText("Ringing…", { exact: true }).first().waitFor({ timeout: T });
    await C.waitForTimeout(300);
    await shot(C, "4-caller-sent");
  });

  await check("Sue’s ring shows “Screened call”, Cal’s words and “Not in your contacts”", async () => {
    await ring().waitFor({ timeout: T });
    await ring().getByText("Screened call", { exact: true }).waitFor({ timeout: T });
    await ring().getByText(WORDS, { exact: true }).waitFor({ timeout: T });
    await ring().getByText("Not in your contacts", { exact: true }).waitFor({ timeout: T });
    await S.waitForTimeout(400);
    await shot(S, "5-callee-ring");
  });

  log(!(await contactRow(sueId, calId)), "a screened call doesn’t make Cal Sue’s contact before she answers");

  await check("Sue answers; they’re in the call, and now contacts both ways", async () => {
    await ring().getByRole("button", { name: "Accept", exact: true }).click();
    await S.waitForURL(new RegExp(`/call/${calId}`), { timeout: T });
    await C.getByRole("button", { name: "End call", exact: true }).waitFor({ timeout: T });
    for (let i = 0; i < 50 && !((await contactRow(sueId, calId)) && (await contactRow(calId, sueId))); i++) await S.waitForTimeout(200);
    if (!(await contactRow(sueId, calId)) || !(await contactRow(calId, sueId))) throw new Error("not contacts after answering");
    await C.getByRole("button", { name: "End call", exact: true }).click();
  });

  await check("Cal’s next call rings straight through, without screening", async () => {
    await S.goto(`${BASE}/chats`);
    await C.goto(`${BASE}/call/${sueId}?media=voice&dir=out`);
    await ring().waitFor({ timeout: T });
    if ((await ring().getByText("Screened call", { exact: true }).count()) > 0) throw new Error("a contact's call was screened");
    if ((await C.getByRole("heading", { name: /screens calls/ }).count()) > 0) throw new Error("Cal was asked again");
    await ring().getByRole("button", { name: "Decline", exact: true }).click();
  });

  await check("Dot calls and cancels without saying why: it never rings for Sue", async () => {
    await dialFromCalls(D, SUE);
    await D.getByRole("heading", { name: "Sue screens calls from people they don’t know" }).waitFor({ timeout: T });
    await shot(D, "6-desktop-screening");
    await S.waitForTimeout(1500);
    await D.getByRole("button", { name: "Cancel call", exact: true }).click();
    await S.waitForTimeout(1500);
    if ((await ring().count()) > 0) throw new Error("Dot's call rang");
  });

  log(errors.length === 0, "no page errors", errors.slice(0, 4).join(" | "));
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
} finally {
  for (const [n, p] of [["s", S], ["c", C], ["d", D]]) await shot(p, `end-${n}`);
  await browser.close();
  if (failed) process.exitCode = 1;
}
