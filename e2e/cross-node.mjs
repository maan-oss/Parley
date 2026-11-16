// Two servers, one database, one Redis (REDIS_URL set on both). Ada is signed in on the first server, Ben on the second.
// A message from Ada reaches Ben's open chat live on the second server, Ben's reply reaches Ada on the first, Ada sees Ben
// online across the two, and once Ben's tab closes Ada sees him go. Set PARLEY_URL_A and PARLEY_URL_B.
import { chromium } from "playwright-core";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const A_BASE = process.env.PARLEY_URL_A ?? "http://localhost:3000";
const B_BASE = process.env.PARLEY_URL_B ?? "http://localhost:3001";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "cross-node");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Lovelace", handle: `ada${R}`, pw: "cross-pass-1" };
const BEN = { name: "Ben Okafor", handle: `ben${R}`, pw: "cross-pass-2" };
const T = 60000;

const log = (ok, label, extra = "") => {
  if (!ok) process.exitCode = 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

async function signUp(page, who, base) {
  await page.goto(`${base}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ADA, A_BASE);
  await signUp(B, BEN, B_BASE);

  await A.goto(`${A_BASE}/new/chat`);
  await A.getByPlaceholder("Name, username or phone").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await B.goto(`${B_BASE}/new/chat`);
  await B.getByPlaceholder("Name, username or phone").fill(ADA.handle);
  await B.locator(`button:has-text("${ADA.name}")`).first().click();
  await B.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await A.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T });

  // Ada, on the first server, sees Ben online while Ben's tab is open on the second.
  const seesOnline = await A.getByText("online", { exact: true }).waitFor({ timeout: T }).then(() => true).catch(() => false);
  log(seesOnline, "Ada, on the first server, sees Ben online (his tab is open on the second)");

  // Ada to Ben, across servers, live.
  const one = `hello across servers ${R}`;
  await A.getByLabel("Message", { exact: true }).fill(one);
  await A.getByRole("button", { name: "Send", exact: true }).click();
  const gotOne = await B.locator("div[id^='m-']").filter({ hasText: one }).first().waitFor({ timeout: T }).then(() => true).catch(() => false);
  log(gotOne, "Ben, on the second server, gets Ada's message live", one);

  // Ben to Ada, back across.
  const two = `reply from the second server ${R}`;
  await B.getByLabel("Message", { exact: true }).fill(two);
  await B.getByRole("button", { name: "Send", exact: true }).click();
  const gotTwo = await A.locator("div[id^='m-']").filter({ hasText: two }).first().waitFor({ timeout: T }).then(() => true).catch(() => false);
  log(gotTwo, "Ada, on the first server, gets Ben's reply live", two);

  // Ben closes his tab: Ada sees him go offline.
  await B.close();
  const wentOffline = await A.getByText("online", { exact: true }).waitFor({ state: "detached", timeout: T }).then(() => true).catch(() => false);
  log(wentOffline, "once Ben's tab closes, Ada sees him offline");
} catch (err) {
  log(false, "stopped", err instanceof Error ? err.message.split("\n")[0] : String(err));
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
  process.exitCode = 1;
} finally {
  if (errors.length) console.log(`page errors: ${errors.join(" | ")}`);
  await browser.close();
}
