// Dates, times and rupee amounts in a message (lib/chips.ts) on the website: Ben sees them marked in Ann's message; the time
// opens Remind me with that time first, and the amount opens Pay with the UPI ID from the message and, on a computer, a QR
// code for a phone's UPI app. Needs PARLEY_URL and CHROME_PATH.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "chips-web");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Chips", handle: `annc${R}`, pw: "chips-pass-1" };
const BEN = { name: "Ben Chips", handle: `benc${R}`, pw: "chips-pass-2" };
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const page = async () => (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
async function signUp(p, who) {
  await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("button", { name: "Create account", exact: true }).click();
  await p.locator("#auth-birthDate").fill("2000-01-01");
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("First name", { exact: true }).fill(who.name);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Username", { exact: true }).fill(who.handle);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Password", { exact: true }).fill(who.pw);
  await p.locator("form button[type=submit]").click();
  await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await p.waitForURL("**/setup", { timeout: T });
  await p.getByRole("button", { name: "Skip setup", exact: true }).click();
  await p.waitForURL("**/chats", { timeout: T });
}
const composer = (p) => p.getByLabel("Message", { exact: true });
try {
  const A = await page();
  const B = await page();
  await signUp(A, ANN);
  await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  const words = `dinner tomorrow at 7pm ${R}, ₹450 each to ann@okaxis`;
  await composer(A).fill(words);
  await composer(A).press("Enter");
  await B.goto(`${BASE}/chats/${chatId}`);
  await B.locator("[data-bubble]", { hasText: R }).first().waitFor({ timeout: T });
  const when = B.locator('[data-chip="when"]').first();
  const money = B.locator('[data-chip="money"]').first();
  log((await when.innerText()) === "tomorrow at 7pm", "the time is marked", await when.innerText());
  log((await money.innerText()) === "₹450", "the amount is marked", await money.innerText());
  await B.screenshot({ path: path.join(OUT, "marked.png") });
  // Accept the request first, so the chat is an ordinary one.
  const accept = B.getByRole("button", { name: "Accept", exact: true });
  if (await accept.count()) await accept.click();
  await when.click();
  const said = B.locator("[data-remind-said]").first();
  await said.waitFor({ timeout: T });
  log((await said.innerText()).includes("At the time in the message"), "the time opens Remind me, its own time first", (await said.innerText()).replace(/\s+/g, " "));
  log((await B.locator("[data-remind-event]").count()) === 1, "and offers to make it an event");
  await B.screenshot({ path: path.join(OUT, "remind.png") });
  await B.keyboard.press("Escape");
  await B.waitForTimeout(500);
  await money.click();
  const upi = B.locator("#chip-upi");
  await upi.waitFor({ timeout: T });
  log((await upi.inputValue()) === "ann@okaxis", "the amount opens Pay with the UPI ID from the message", await upi.inputValue());
  await B.locator("[data-chip-qr]").waitFor({ timeout: T });
  await B.waitForTimeout(900);
  log(true, "on a computer, a QR code for the phone's UPI app");
  await B.screenshot({ path: path.join(OUT, "pay.png") });
} catch (e) {
  log(false, "chips run", String(e.message).split("\n")[0]);
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
