// The unread line, opened from the chat list (bug 2 in the 17 Dec test): Ben has read Ann's first messages, then 16 more come
// while he is on the list; opening the chat from the list shows "16 unread messages" above the first new one, in view.
// Needs PARLEY_URL and CHROME_PATH.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "unread-line");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Unread", handle: `annu${R}`, pw: "chips-Pass-1" };
const BEN = { name: "Ben Unread", handle: `benu${R}`, pw: "chips-Pass-2" };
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
  for (let i = 1; i <= 6; i++) {
    await composer(A).fill(`earlier note ${i} ${R}`);
    await composer(A).press("Enter");
  }
  await B.goto(`${BASE}/chats/${chatId}`);
  await B.locator("[data-bubble]", { hasText: `earlier note 6 ${R}` }).waitFor({ timeout: T });
  const accept = B.getByRole("button", { name: "Accept", exact: true });
  if (await accept.count()) await accept.click();
  await B.goto(`${BASE}/chats`);
  await B.waitForTimeout(1500);
  for (let i = 1; i <= 16; i++) {
    await composer(A).fill(`new line ${i} ${R}`);
    await composer(A).press("Enter");
  }
  await B.locator("[data-chat-row], a, button", { hasText: `new line 16 ${R}` }).first().waitFor({ timeout: T });
  await B.locator("[data-chat-row], a, button", { hasText: `new line 16 ${R}` }).first().click();
  await B.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const line = B.locator("[data-unread-divider]");
  await line.waitFor({ timeout: T });
  const label = await line.getAttribute("aria-label");
  log(label === "16 unread messages", "opened from the list, the chat shows the unread line", String(label));
  await B.waitForTimeout(800);
  const box = await line.boundingBox();
  log(!!box && box.y > 60 && box.y < 760, "and it is in view, under the header", box ? `y=${Math.round(box.y)}` : "none");
  const next = await B.locator("[data-bubble]", { hasText: `new line 1 ${R}` }).first().boundingBox();
  log(!!next && !!box && next.y > box.y, "with the first new message under it");
  await B.screenshot({ path: path.join(OUT, "unread.png") });
} catch (e) {
  log(false, "unread line run", String(e.message).split("\n")[0]);
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
