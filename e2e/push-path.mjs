// Exercises the Web Push send path: a person with no open tab and a saved device gets a message alert and a missed-call alert.
// The device endpoint is deliberately unreachable, so the server logs a failed push and carries on.
import { chromium } from "playwright-core";
import crypto from "node:crypto";
import fs from "node:fs";
import { withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const LOG = process.env.SERVER_LOG;
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Push", handle: `adap${R}`, pw: "push-pass-1" };
const BEN = { name: "Ben Push", handle: `benp${R}`, pw: "push-pass-2" };
const b64u = (buf) => buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

if (!LOG) {
  console.log("Set SERVER_LOG to the file the production server writes its output to (for example: npm start > server.log 2>&1).");
  process.exit(1);
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
const results = [];
const ok = (m) => {
  results.push(`PASS ${m}`);
  console.log(`PASS ${m}`);
};

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByLabel("First name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  // A new account opens on the first-run setup. These tests skip it.
  await page.waitForURL("**/setup", { timeout: 20000 });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: 20000 });
}

const logText = () => (LOG && fs.existsSync(LOG) ? fs.readFileSync(LOG, "utf8") : "");
const countOf = (text) => (text.match(/push failed/g) ?? []).length;
async function waitForNewPush(before, ms = 20000) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (countOf(logText()) > before) return true;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

try {
  const ctxA = await browser.newContext({ permissions: ["microphone", "camera"] });
  const ctxB = await browser.newContext({ permissions: ["microphone", "camera"] });
  const A = await ctxA.newPage();
  const B = await ctxB.newPage();
  await signUp(A, ADA);
  await signUp(B, BEN);
  ok("two accounts created");

  // Ben writes to Ada first, so her message to him later lands in an ordinary chat, not a message request (which never
  // pushes, e2e/message-requests.mjs).
  await B.goto(`${BASE}/new/chat`);
  await B.getByPlaceholder("Name or username").fill(ADA.handle);
  await B.locator(`button:has-text("${ADA.name}")`).first().click();
  await B.waitForURL(/\/chats\/[^/?]+/, { timeout: 20000 });
  await B.getByLabel("Message", { exact: true }).fill("Hi Ada");
  await B.getByRole("button", { name: "Send", exact: true }).click();
  await B.getByText("Hi Ada", { exact: false }).first().waitFor({ timeout: 10000 });
  ok("Ben writes to Ada first");

  // Save a device for Ben, the way the browser does once alerts are on. Real key material, unreachable endpoint.
  const { benRow, sessionRow } = await withDb(async (db) => {
    const ben = await db.one("SELECT id FROM users WHERE handle = ?", BEN.handle);
    const session = await db.one("SELECT id FROM sessions WHERE user_id = ? ORDER BY created_at DESC LIMIT 1", ben.id);
    const ecdh = crypto.createECDH("prime256v1");
    ecdh.generateKeys();
    await db.run(
      "INSERT INTO push_subscriptions (endpoint, user_id, session_id, p256dh, auth, created_at) VALUES (?, ?, ?, ?, ?, ?)",
      `https://push.invalid.example/device-${R}`,
      ben.id,
      session.id,
      b64u(ecdh.getPublicKey()),
      b64u(crypto.randomBytes(16)),
      Date.now(),
    );
    return { benRow: ben, sessionRow: session };
  });
  ok("device saved for Ben");

  // Ben closes his only tab, so he has no open connection. The server notices the closed connection a moment later.
  await ctxB.close();
  await new Promise((r) => setTimeout(r, 1500));

  const before = countOf(logText());
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator('button:has-text("Ben Push")').first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: 20000 });
  await A.getByLabel("Message", { exact: true }).fill("Push alert test");
  await A.getByRole("button", { name: "Send", exact: true }).click();
  await A.getByText("Push alert test", { exact: false }).first().waitFor({ timeout: 10000 });
  if (!(await waitForNewPush(before))) throw new Error("no push attempt logged for the message");
  ok("message to an offline person attempts a Web Push, and the server carries on");

  const before2 = countOf(logText());
  await A.goto(`${BASE}/calls`);
  await A.getByRole("button", { name: "New call" }).first().click();
  await A.getByRole("button", { name: "Voice call Ben Push", exact: true }).or(A.locator('button:has-text("Ben Push")')).last().click();
  await A.waitForURL(/\/call\//, { timeout: 20000 });
  if (!(await waitForNewPush(before2))) throw new Error("no push attempt logged for the missed call");
  ok("missed call to an offline person attempts a Web Push");

  await A.goto(`${BASE}/chats`);
  await A.getByText("Push alert test", { exact: false }).first().waitFor({ timeout: 10000 });
  ok("Ada's app still works after the failed pushes");

  // The server's own scheduler reminds someone with no open tab about a call that is about to start.
  await withDb(async (db) => {
    const adaRow = await db.one("SELECT id FROM users WHERE handle = ?", ADA.handle);
    const benDocRow = await db.one("SELECT json FROM docs WHERE user_id = ?", benRow.id);
    const benDoc = JSON.parse(benDocRow.json);
    const callAt = Date.now() + 2 * 60_000;
    benDoc.scheduled.push({ id: `sched-${R}`, userId: adaRow.id, media: "voice", at: callAt, note: "" });
    // The reminder tick reads docs.call_at, which the server keeps equal to the latest scheduled call (writeDoc), so set both.
    await db.run("UPDATE docs SET json = ?, call_at = ? WHERE user_id = ?", JSON.stringify(benDoc), callAt, benRow.id);
  });
  const before3 = countOf(logText());
  if (!(await waitForNewPush(before3, 75000))) throw new Error("the scheduler sent no reminder");
  ok("the server's scheduler sends a reminder to someone with no open tab");

  // Ending Ben's device session removes its push subscription (the row is tied to the session).
  const left = await withDb(async (db) => {
    await db.run("DELETE FROM sessions WHERE id = ?", sessionRow.id);
    return (await db.one("SELECT COUNT(*) AS n FROM push_subscriptions WHERE user_id = ?", benRow.id)).n;
  });
  if (left !== 0) throw new Error(`device row survived sign-out: ${left}`);
  ok("ending a device's session removes its push subscription");
} catch (err) {
  console.log("FAILED:", err.message.split("\n")[0]);
  process.exitCode = 1;
} finally {
  console.log("---- push path ----");
  results.forEach((r) => console.log(r));
  await browser.close();
}
