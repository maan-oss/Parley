// A look round the website on a computer, for review by eye: a message request, New chat, Settings' looks, the Plus page and an
// event. Takes pictures only. Needs PARLEY_URL and CHROME_PATH.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "desktop-tour");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Mehta", handle: `annt${R}`, pw: "tour-pass-1" };
const BEN = { name: "Ben Okafor", handle: `bent${R}`, pw: "tour-pass-2" };
const T = 30_000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = async () => (await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 })).newPage();
async function signUp(p, who) {
  await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("button", { name: "Create account", exact: true }).click();
  await p.getByLabel("First name", { exact: true }).fill(who.name);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Username", { exact: true }).fill(who.handle);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Password", { exact: true }).fill(who.pw);
  await p.locator("form button[type=submit]").click();
  await p.locator("#auth-birthDate").fill("2000-01-01");
  await p.locator("form button[type=submit]").click();
  await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await p.waitForURL("**/setup", { timeout: T });
  await p.getByRole("button", { name: "Skip setup", exact: true }).click();
  await p.waitForURL("**/chats", { timeout: T });
}
const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${n}.png`) });
try {
  const A = await desk();
  const B = await desk();
  await signUp(A, ANN);
  await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.waitForTimeout(1200);
  await shot(A, "1-new-chat");
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chat = A.url().match(/\/chats\/([^/?]+)/)[1];
  await A.getByLabel("Message", { exact: true }).fill(`hi ${R}`);
  await A.getByRole("button", { name: "Send", exact: true }).click();
  await A.waitForTimeout(1500);
  await B.goto(`${BASE}/chats/${chat}`);
  await B.waitForTimeout(2500);
  await shot(B, "2-request");
  await B.getByRole("button", { name: "Accept", exact: true }).click().catch(() => {});
  await B.waitForTimeout(1000);
  await B.goto(`${BASE}/settings/appearance`);
  await B.waitForTimeout(1500);
  await shot(B, "3-appearance");
  await B.goto(`${BASE}/settings/plus`);
  await B.waitForTimeout(2000);
  await shot(B, "4-plus");
} catch (e) {
  console.log("FAIL", e.message.slice(0, 300));
}
await browser.close();
