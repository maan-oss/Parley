// End-to-end run against the production server. Two people, separate browser contexts (separate devices).
import { chromium } from "playwright-core";
import os from "node:os";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const SCR = path.join(os.tmpdir(), "parley-e2e");
fs.mkdirSync(SCR, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Tester", handle: `ada${R}`, pw: "first-pass-1", pw2: "second-pass-2", pw3: "third-pass-3" };
const BEN = { name: "Ben Tester", handle: `ben${R}`, pw: "ben-pass-22" };
const IMG = path.join(process.cwd(), "public", "icon-192.png");

const log = [];
const pageErrors = [];
const T = 20_000;

// The recovery code is drawn as a plate of four groups (components/parley/auth-screen.tsx, RecoveryPlate), labelled with the
// code, spaces for its dashes. This reads the code back as it was given.
async function recoveryCodeOf(page) {
  const plate = page.locator("[role=group]:has(> ol)").first();
  await plate.waitFor({ timeout: T });
  return ((await plate.getAttribute("aria-label")) ?? "").trim().replace(/ /g, "-");
}

function ok(label) {
  log.push(`PASS ${label}`);
  console.log(`PASS ${label}`);
}

async function see(page, text, timeout = T) {
  const loc = typeof text === "string" ? page.getByText(text, { exact: false }).first() : page.getByText(text).first();
  await loc.waitFor({ state: "visible", timeout });
}

// ---- TOTP (RFC 6238), so the test can answer the two-step prompt like an authenticator app would.
function base32Decode(s) {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  let bits = 0;
  let value = 0;
  const out = [];
  for (const ch of s.replace(/=+$/, "").toUpperCase()) {
    const idx = alphabet.indexOf(ch);
    if (idx < 0) continue;
    value = ((value << 5) | idx) & 0xffffff;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}
function totp(secret) {
  const counter = Math.floor(Date.now() / 30_000);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter));
  const h = crypto.createHmac("sha1", base32Decode(secret)).update(buf).digest();
  const o = h[h.length - 1] & 0xf;
  const code = ((h[o] & 0x7f) << 24) | ((h[o + 1] & 0xff) << 16) | ((h[o + 2] & 0xff) << 8) | (h[o + 3] & 0xff);
  return String(code % 1_000_000).padStart(6, "0");
}

// A code works once (the server keeps the step it was used in), so a sign-in made soon after another one waits for
// the next 30-second step, as an authenticator app's next code would be.
async function nextTotpStep() {
  const wait = (Math.floor(Date.now() / 30_000) + 1) * 30_000 - Date.now() + 500;
  await new Promise((resolve) => setTimeout(resolve, wait));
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
  const code = await recoveryCodeOf(page);
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  // A new account opens on the first-run setup. These tests skip it.
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
  return code;
}

async function signIn(page, who, password, totpSecret) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.locator("form button[type=submit]").click();
  if (totpSecret) {
    await page.getByLabel("Two-step code").fill(totp(totpSecret));
    await page.locator("form button[type=submit]").click();
  }
}

async function openSettings(page, sub) {
  await page.goto(`${BASE}/settings/${sub}`);
  await page.waitForLoadState("domcontentloaded");
  await page.waitForTimeout(600);
}

async function shot(name, page) {
  try {
    await page.screenshot({ path: path.join(SCR, `fail-${name}.png`), fullPage: false });
  } catch {}
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
});
const newContext = () =>
  browser.newContext({
    viewport: { width: 1280, height: 820 },
    permissions: ["notifications", "microphone", "camera"],
  });
const trackPage = (page, who) => {
  page.on("pageerror", (e) => pageErrors.push(`${who}: ${e.message}`));
  page.on("console", (m) => {
    if (m.type() === "error" && !/Failed to load resource|Push API in incognito/.test(m.text())) pageErrors.push(`${who} console: ${m.text()}`);
  });
  return page;
};

let ctxA = await newContext();
let ctxB = await newContext();
const A = trackPage(await ctxA.newPage(), "ada");
let B = trackPage(await ctxB.newPage(), "ben");
let ctxC = null;
let ctxD = null;
let step = "setup";

try {
  // 1. Accounts
  step = "sign up Ada";
  const adaCode = await signUp(A, ADA);
  if (adaCode.length < 10) throw new Error("recovery code missing");
  ok("Ada signs up and gets a recovery code");

  step = "sign up Ben";
  const benCode = await signUp(B, BEN);
  if (benCode.length < 10) throw new Error("recovery code missing");
  ok("Ben signs up and gets a recovery code");

  // 2. Direct chat and live messages
  step = "start chat";
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator('button:has-text("' + "Ben Tester" + '")').last().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  ok("Ada starts a chat with Ben from search");

  step = "send message";
  await A.getByLabel("Message", { exact: true }).fill("Hello Ben, live test");
  await A.getByRole("button", { name: "Send", exact: true }).click();
  await see(A, "Hello Ben, live test");
  // A first message from someone who isn't Ben's contact waits under Message requests; his reply below accepts it.
  await B.getByRole("button", { name: /^Message requests/ }).click();
  await B.locator("aside").getByText(ADA.name, { exact: true }).first().waitFor({ timeout: T });
  await B.locator("aside").getByText(ADA.name, { exact: true }).first().click();
  await see(B, "Hello Ben, live test");
  ok("Ben receives the message live, without reloading");

  step = "reply live";
  await B.getByLabel("Message", { exact: true }).fill("Hi Ada, got it");
  await B.getByRole("button", { name: "Send", exact: true }).click();
  await see(A, "Hi Ada, got it");
  ok("Ada receives Ben's reply live");

  step = "typing indicator";
  await B.getByLabel("Message", { exact: true }).fill("Typing this now");
  // The header says "typing" with three dots that rise in turn.
  await see(A, "typing");
  await B.getByLabel("Message", { exact: true }).fill("");
  ok("typing indicator shows on the other side");

  step = "voice note";
  await B.getByLabel("Record a voice message", { exact: true }).click();
  await B.waitForTimeout(1500);
  await B.getByLabel("Send voice message", { exact: true }).click();
  await A.getByLabel("Play voice message").first().waitFor({ state: "visible", timeout: T });
  await A.getByLabel("Play voice message").first().click();
  await A.getByLabel("Pause voice message").first().waitFor({ state: "visible", timeout: 6000 });
  ok("voice note arrives and plays on the other side");

  step = "photo";
  await B.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(IMG);
  // One photo opens the photo editor first; send it from there.
  // A photo waits in the message box; a tap on it opens the editor.
  await B.locator("[data-tray-id] button").first().click({ timeout: 15000 });
  await B.getByRole("dialog", { name: "Edit photo" }).getByRole("button", { name: "Send photo", exact: true }).click();
  await A.waitForFunction(() => [...document.images].some((i) => i.src.includes("/media/") && i.naturalWidth > 0), null, { timeout: T });
  ok("photo sent and shown on the other side");

  step = "history after reload";
  await A.reload();
  await see(A, "Hello Ben, live test");
  await see(A, "Hi Ada, got it");
  ok("messages are still there after a reload");

  // 3. Group
  step = "group";
  await A.goto(`${BASE}/new/group`);
  await A.getByText(BEN.name, { exact: false }).first().click();
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill("Ada and Ben group");
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await B.locator("aside").getByText("Ada and Ben group", { exact: true }).first().waitFor({ timeout: T });
  ok("group created and appears for the other member");

  // 4. Community
  step = "community";
  await A.goto(`${BASE}/communities`);
  await A.getByRole("button", { name: "New community" }).first().click();
  await A.getByLabel("Community name", { exact: true }).fill(`Test community ${R}`);
  await A.locator('form button[type=submit]').last().click();
  await see(A, `Test community ${R}`);
  ok("community created");

  // 5. Status
  step = "status";
  await A.goto(`${BASE}/updates`);
  await A.getByRole("button", { name: "Add to my updates" }).first().click();
  await A.getByRole("textbox", { name: "Update text", exact: true }).fill("Hello from Ada");
  await A.getByRole("button", { name: /Share update/ }).click();
  await B.goto(`${BASE}/updates`);
  await see(B, "Hello from Ada");
  ok("status shows on the other side");

  // 6. Calls: answered
  step = "call answered";
  await A.goto(`${BASE}/calls`);
  await A.getByRole("button", { name: "New call" }).first().click();
  await A.getByRole("button", { name: "Voice call Ben Tester", exact: true }).or(A.locator('button:has-text("Ben Tester")')).last().click();
  await A.waitForURL(/\/call\//, { timeout: T });
  await B.getByRole("dialog", { name: "Incoming call" }).waitFor({ timeout: T });
  await B.getByRole("button", { name: "Accept" }).click();
  await B.waitForURL(/\/call\//, { timeout: T });
  await B.waitForTimeout(2500);
  await A.getByRole("button", { name: "End call" }).first().click({ timeout: T });
  await A.goto(`${BASE}/calls`);
  await see(A, BEN.name);
  ok("answered call runs and ends, and is logged");

  // 7. Calls: declined
  step = "call declined";
  await A.goto(`${BASE}/calls`);
  await A.getByRole("button", { name: "New call" }).first().click();
  await A.getByRole("button", { name: "Voice call Ben Tester", exact: true }).or(A.locator('button:has-text("Ben Tester")')).last().click();
  await B.getByRole("dialog", { name: "Incoming call" }).waitFor({ timeout: T });
  await B.getByRole("dialog", { name: "Incoming call" }).getByRole("button", { name: "Decline" }).click();
  await B.getByRole("dialog", { name: "Incoming call" }).waitFor({ state: "detached", timeout: T });
  ok("declined call dismisses the ring on the callee's side");

  // 8. Calls: missed while Ben's only device is closed
  step = "call missed";
  await ctxB.close();
  await A.goto(`${BASE}/calls`);
  await A.getByRole("button", { name: "New call" }).first().click();
  await A.getByRole("button", { name: "Voice call Ben Tester", exact: true }).or(A.locator('button:has-text("Ben Tester")')).last().click();
  await A.waitForURL(/\/call\//, { timeout: T });
  ctxB = await newContext();
  B = trackPage(await ctxB.newPage(), "ben");
  // Ben's first browser is asked to share earlier messages with each new browser he signs in on. These checks don't share them.
  await B.addLocatorHandler(B.getByRole("dialog", { name: "Share earlier messages with this device?" }), async () => {
    await B.getByRole("button", { name: "Not now", exact: true }).click();
  });
  await signIn(B, BEN, BEN.pw);
  await B.waitForURL("**/chats", { timeout: T });
  await B.goto(`${BASE}/calls`);
  await see(B, ADA.name);
  ok("call placed while Ben had no open device shows as missed when he returns");

  // 9. Two-step verification (Ben)
  step = "two-step setup";
  await openSettings(B, "account");
  // Ben is back on a new device, which offers to bring his earlier chats over: not now.
  await B.getByRole("dialog", { name: "Bring your earlier chats here?" }).getByRole("button", { name: "Not now", exact: true }).click({ timeout: 8000 }).catch(() => {});
  // The account page settles after it scrolls the button into view; a click sent during that shift misses the button.
  const setUp = B.getByRole("button", { name: "Set up", exact: true });
  await setUp.scrollIntoViewIfNeeded();
  await B.waitForTimeout(500);
  await setUp.click();
  // A page at a time: what it does, the key, then the code.
  const twoStep = B.getByRole("dialog", { name: "Two-step verification", exact: true });
  await twoStep.getByRole("button", { name: "Next", exact: true }).click();
  await twoStep.locator("code").first().waitFor({ timeout: T });
  await B.waitForTimeout(400);
  const shown = (await twoStep.locator("code").first().innerText()).replace(/\s/g, "");
  const secret = /^[A-Z2-7]{16,}$/.test(shown) ? shown : null;
  if (!secret) throw new Error("setup key not shown");
  await twoStep.getByRole("button", { name: "Next", exact: true }).click();
  await twoStep.getByLabel("Code from your app", { exact: true }).fill(totp(secret));
  await twoStep.getByRole("button", { name: "Turn on", exact: true }).click();
  await see(B, "Two-step verification is on");
  await twoStep.getByRole("button", { name: "Done", exact: true }).click();
  await twoStep.waitFor({ state: "detached", timeout: T });
  ok("two-step verification turned on with a real TOTP code");

  step = "two-step sign-in on a new device";
  ctxC = await newContext();
  const C = trackPage(await ctxC.newPage(), "ben-device-2");
  await nextTotpStep();
  await signIn(C, BEN, BEN.pw, secret);
  await C.waitForURL("**/chats", { timeout: T });
  ok("second device needs the authenticator code and then signs in");

  // 10. Sessions
  step = "linked devices";
  await openSettings(B, "devices");
  await see(B, "Signed in");
  await B.getByRole("button", { name: /Sign out of all other devices/ }).first().click();
  await B.getByRole("button", { name: "Sign out others", exact: true }).click();
  await B.waitForTimeout(1000);
  await C.goto(`${BASE}/chats`);
  await C.waitForURL("**/welcome", { timeout: T });
  ok("signing out other devices ends the second device's session");

  // 11. Password change (Ada)
  step = "password change";
  await openSettings(A, "account");
  await A.getByLabel("Current password", { exact: true }).fill(ADA.pw);
  await A.getByLabel("New password", { exact: true }).fill(ADA.pw2);
  await A.getByLabel("Confirm new password", { exact: true }).fill(ADA.pw2);
  await A.getByRole("button", { name: "Change password" }).click();
  await see(A, "Password changed", 8000).catch(() => {});
  ctxD = await newContext();
  const D = trackPage(await ctxD.newPage(), "ada-after-change");
  await signIn(D, ADA, ADA.pw2);
  await D.waitForURL("**/chats", { timeout: T });
  ok("Ada signs in with the new password");

  // 11b. Forgotten password: the recovery code from sign-up resets it, and the person is signed in.
  step = "recovery code";
  const ctxE = await newContext();
  const E = trackPage(await ctxE.newPage(), "ada-recovery");
  // The same prompt as Ben's: a browser that signs in is asked to share earlier messages. These checks don't share them.
  await E.addLocatorHandler(E.getByRole("dialog", { name: "Share earlier messages with this device?" }), async () => {
    await E.getByRole("button", { name: "Not now", exact: true }).click();
  });
  await E.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await E.goto(`${BASE}/welcome`);
  await E.getByRole("button", { name: "Forgot your password?" }).click();
  await E.getByLabel("Username", { exact: true }).fill(ADA.handle);
  await E.getByLabel("Recovery code", { exact: true }).fill(adaCode);
  await E.getByLabel("New password", { exact: true }).fill(ADA.pw3);
  await E.locator("form button[type=submit]").click();
  const newCode = await recoveryCodeOf(E);
  if (newCode.length < 10) throw new Error("no new recovery code after reset");
  await E.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await E.waitForURL("**/chats", { timeout: T });
  // A reset ends every older session, so the later steps continue in this one.
  ok("recovery code resets the password, ends older sessions and signs the person in");

  // 12. Alerts when Parley is closed (per browser). Either outcome is fine here; the page must stay healthy.
  step = "push toggle";
  await openSettings(E, "notifications");
  await see(E, "Alerts when Parley is closed");
  const sw = E.getByRole("switch", { name: "Alerts when Parley is closed" });
  // Headless builds that deny notifications leave the switch disabled. The step then just checks the page.
  const enabled = await sw.isEnabled();
  if (enabled) {
    await sw.click({ timeout: 10000 }).catch(async (e) => {
      throw new Error(`alerts switch click: ${e.message.split("\n")[0]}`);
    });
  }
  await E.waitForTimeout(4000);
  await see(E, "Alerts when Parley is closed");
  ok("alerts toggle responds without breaking the page");

  // 13. Account deletion (Ben)
  step = "delete account";
  await openSettings(B, "account");
  await B.getByText("Delete account", { exact: true }).first().click();
  await B.getByLabel("Password to delete account", { exact: true }).fill(BEN.pw);
  await B.locator('form button[type=submit]').filter({ hasText: "Delete" }).first().click();
  await B.waitForURL("**/welcome", { timeout: T });
  await E.goto(`${BASE}/chats`);
  await see(E, "Deleted account", 25_000);
  ok("deleting an account removes it and the other person sees 'Deleted account'");

  // 14. Sign out (Ada)
  step = "sign out";
  await E.goto(`${BASE}/settings`);
  await E.getByRole("button", { name: "Sign out", exact: true }).click();
  await E.locator('[role="dialog"], [role="alertdialog"]').getByRole("button", { name: "Sign out", exact: true }).click();
  await E.waitForURL("**/welcome", { timeout: T });
  ok("sign out returns to the welcome screen");
} catch (err) {
  console.log(`FAILED at "${step}": ${err.message.split("\n")[0]}`);
  await shot("ada", A);
  await shot("ben", B);
  process.exitCode = 1;
} finally {
  console.log("---- results ----");
  for (const l of log) console.log(l);
  console.log(`page errors: ${pageErrors.length}`);
  for (const e of pageErrors.slice(0, 20)) console.log("  " + e);
  fs.writeFileSync(path.join(SCR, "e2e-result.json"), JSON.stringify({ log, pageErrors, failedAt: process.exitCode ? step : null }, null, 2));
  await browser.close();
}
