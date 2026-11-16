// Two servers, one database, one Redis (REDIS_URL set on both). Ada is signed in on the second server with a tab open.
// On the first server she signs out her other devices. The open tab on the second server must end its session at once,
// without a reload: its stream is closed by the other machine's signal. Set PARLEY_URL_A and PARLEY_URL_B.
import { chromium } from "playwright-core";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const A_BASE = process.env.PARLEY_URL_A ?? "http://localhost:3000";
const B_BASE = process.env.PARLEY_URL_B ?? "http://localhost:3001";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "cross-node-signout");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Lovelace", handle: `ada${R}`, pw: "signout-pass-1" };
const T = 60000;

const log = (ok, label, extra = "") => {
  if (!ok) process.exitCode = 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const ctxFirst = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxSecond = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const first = await ctxFirst.newPage();
const second = await ctxSecond.newPage();
const errors = [];
for (const [n, p] of [["first", first], ["second", second]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  // Ada signs up on the first server, then signs in on the second, where she stays with a tab open.
  await first.goto(`${A_BASE}/welcome`);
  await first.getByRole("button", { name: "Create account", exact: true }).click();
  await first.getByLabel("Your name", { exact: true }).fill(ADA.name);
  await first.locator("form button[type=submit]").click();
  await first.getByLabel("Username", { exact: true }).fill(ADA.handle);
  await first.locator("form button[type=submit]").click();
  await first.getByLabel("Password", { exact: true }).fill(ADA.pw);
  await first.locator("form button[type=submit]").click();
  await first.locator("#auth-birthDate").fill("2000-01-01");
  await first.locator("form button[type=submit]").click();
  await first.locator("form button[type=submit]").click();
  await first.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await first.waitForURL("**/setup", { timeout: T });
  await first.getByRole("button", { name: "Skip setup", exact: true }).click();
  await first.waitForURL("**/chats", { timeout: T });

  await second.goto(`${B_BASE}/welcome`);
  await second.getByLabel("Username", { exact: true }).fill(ADA.handle);
  await second.getByLabel("Password", { exact: true }).fill(ADA.pw);
  await second.locator("form button[type=submit]").click();
  await second.waitForURL("**/chats", { timeout: T });
  // Let the second tab's stream open and register before the sign-out.
  await second.waitForTimeout(2000);

  // On the first server, sign out of all other devices.
  await first.goto(`${A_BASE}/settings/devices`);
  await first.waitForLoadState("domcontentloaded");
  // A new sign-in asks this device whether to share earlier messages with it. The test declines, which is the default.
  const declineHistory = first.getByRole("button", { name: "Not now", exact: true });
  if (await declineHistory.waitFor({ state: "visible", timeout: 15000 }).then(() => true).catch(() => false)) await declineHistory.click();
  await first.getByRole("button", { name: /Sign out of all other devices/ }).first().click();
  const confirmedAt = Date.now();
  await first.getByRole("button", { name: "Sign out others", exact: true }).click();

  // The second server's open tab must leave the app without a reload.
  const signedOut = await second.waitForURL("**/welcome", { timeout: 30000 }).then(() => true).catch(() => false);
  const ms = Date.now() - confirmedAt;
  log(signedOut, "Ada's open tab on the second server ends its session when she signs out other devices on the first", `${ms} ms after confirming`);
} catch (err) {
  log(false, "stopped", err instanceof Error ? err.message.split("\n")[0] : String(err));
  await second.screenshot({ path: path.join(OUT, "fail-second.png") }).catch(() => {});
  process.exitCode = 1;
} finally {
  if (errors.length) console.log(`page errors: ${errors.join(" | ")}`);
  await browser.close();
}
