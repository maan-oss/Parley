// Calling someone found by search who isn't a contact yet. Fay finds Gus on the Calls screen and calls him: Gus's
// phone rings and Gus becomes Fay's contact; Fay becomes his only if he answers, so an unanswered stranger's call shows
// her nothing more of him. Hal silences unknown callers, so Fay's call to him doesn't
// ring (Fay hears it ring, and can cancel). Ida has blocked Fay, so the call screen says so instead of waiting.
// Needs PARLEY_URL and DATABASE_URL to read and change the stored documents.
import { chromium } from "playwright-core";
import { DB_URL, withDb } from "./support/db.mjs";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "strangers");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read and change the stored documents");
const R = Date.now().toString(36).slice(-5);
const FAY = { name: "Fay Stranger", handle: `fay${R}`, pw: "stranger-Pass-1" };
const GUS = { name: "Gus Found", handle: `gus${R}`, pw: "stranger-Pass-2" };
const HAL = { name: "Hal Quiet", handle: `hal${R}`, pw: "stranger-Pass-3" };
const IDA = { name: "Ida Blocked", handle: `ida${R}`, pw: "stranger-Pass-4" };
const T = 30000;
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
});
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
  return withDb(async (db) => {
    return (await db.one("SELECT id FROM users WHERE handle = ?", handle))?.id;
  });
}
// The server stores contacts as it places the call, so the row is there by the time the callee's phone rings.
async function contactRow(userId, contactId) {
  return withDb(async (db) => {
    return (await db.one("SELECT 1 FROM contacts WHERE user_id = ? AND contact_id = ?", userId, contactId)) !== undefined;
  });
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

// Finds someone on the Calls screen by their handle, the way a person would, and taps them.
async function dialFromCalls(page, who) {
  await page.goto(`${BASE}/calls`);
  await page.getByRole("button", { name: "New call", exact: true }).click();
  await page.getByPlaceholder(/^Search (people|by name or username)$/).fill(who.handle);
  await page.getByRole("button", { name: `Voice call ${who.name}`, exact: true }).or(page.locator(`button:has-text("${who.name}")`)).first().click();
}

const ctxs = await Promise.all([FAY, GUS, HAL, IDA].map(() => browser.newContext({ viewport: { width: 1280, height: 820 } })));
const [F, G, H, I] = await Promise.all(ctxs.map((c) => c.newPage()));
const errors = [];
for (const [n, p] of [["F", F], ["G", G], ["H", H], ["I", I]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(F, FAY);
  await signUp(G, GUS);
  await signUp(H, HAL);
  await signUp(I, IDA);
  const fayId = await userIdOf(FAY.handle);
  const gusId = await userIdOf(GUS.handle);
  const halId = await userIdOf(HAL.handle);
  const idaId = await userIdOf(IDA.handle);

  // ----- 1. A stranger found by search can be called; the call rings them -----
  await G.goto(`${BASE}/chats`);
  await dialFromCalls(F, GUS);
  await F.waitForURL(new RegExp(`/call/${gusId}`), { timeout: T });
  await check("Gus's phone rings for a stranger's call", G.getByRole("dialog", { name: "Incoming call" }).waitFor({ timeout: T }));
  log(
    (await F.getByText(/isn.t on Parley/).count()) === 0,
    "Fay's call screen doesn't refuse the stranger",
  );
  await F.getByRole("button", { name: "Cancel call", exact: true }).waitFor({ timeout: T });
  log((await contactRow(fayId, gusId)) && !(await contactRow(gusId, fayId)), "ringing makes Gus Fay's contact, not the other way until he answers");
  await shot(G, "1-g-ringing.png");
  await G.getByRole("button", { name: "Decline", exact: true }).click();
  await G.getByRole("dialog", { name: "Incoming call" }).waitFor({ state: "detached", timeout: T });

  // ----- 2. Someone who silences unknown callers doesn't ring for a stranger; the caller hears it ring -----
  await H.goto(`${BASE}/settings/privacy`);
  await H.getByRole("button", { name: /^Calls from unknown people/ }).click();
  await H.getByRole("menuitemradio", { name: /^Silence unknown callers/ }).click();
  await H.getByRole("button", { name: /^Calls from unknown people.*Silence unknown callers/ }).waitFor({ timeout: 8000 });
  await storedSetting(halId, "silenceUnknownCalls", true);

  await dialFromCalls(F, HAL);
  await F.waitForURL(new RegExp(`/call/${halId}`), { timeout: T });
  await F.getByRole("button", { name: "Cancel call", exact: true }).waitFor({ timeout: T });
  await H.waitForTimeout(3000);
  log((await H.getByRole("dialog", { name: "Incoming call" }).count()) === 0, "Hal's phone doesn't ring for a stranger while silenced");
  log(!(await contactRow(halId, fayId)), "a silenced call doesn't make Fay a contact of Hal");
  await F.getByRole("button", { name: "Cancel call", exact: true }).click();

  // ----- 3. Someone who has blocked the caller: the call screen says so, and doesn't wait -----
  await withDb(async (db) => {
    await db.run("INSERT INTO blocks (user_id, blocked_id) VALUES (?, ?) ON CONFLICT DO NOTHING", idaId, fayId);
  });
  await F.goto(`${BASE}/call/${idaId}?media=voice&dir=out`);
  await check("Fay is told she can't call someone who blocked her", F.getByText(/can.t call this contact/).waitFor({ timeout: T }));
  await shot(F, "3-f-blocked.png");

  log(errors.length === 0, "no page errors", errors.join("; "));
} catch (e) {
  failed += 1;
  console.log(`FAIL run — ${e.message}`);
  await Promise.all([F, G, H, I].map((p, i) => shot(p, `fail-${i}.png`)));
} finally {
  await browser.close();
}
console.log(failed === 0 ? "ALL PASS" : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);

async function check(label, promise, extra) {
  log(await promise.then(() => true, () => false), label, extra);
}
