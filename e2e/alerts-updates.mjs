// Alerts and Updates settings. Until alerts are on in this browser, "Send a test alert" is off and says why. Show Updates
// hides the Updates row in the chat list, and the Updates screen goes back to Chats; turning it on brings the row back.
// Both choices are saved on the account, so they survive a reload and apply on another visit. Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "alerts-updates");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANA = { name: "Ana Alerts", handle: `anaal${R}`, pw: "alerts-pass-1" };
const T = 20000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) {
    failed += 1;
    process.exitCode = 1;
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) =>
  promise.then(
    () => log(true, label),
    (err) => log(false, label, err.message.split("\n")[0]),
  );

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const errors = [];
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  const A = await ctx.newPage();
  A.on("pageerror", (e) => errors.push(e.message));

  // Sign up, then skip setup: the same path the other suites take.
  await A.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await A.goto(`${BASE}/welcome`);
  await A.getByRole("button", { name: "Create account", exact: true }).click();
  await A.locator("#auth-birthDate").fill("2000-01-01");
  await A.locator("form button[type=submit]").click();
  await A.getByLabel("First name", { exact: true }).fill(ANA.name);
  await A.locator("form button[type=submit]").click();
  await A.getByLabel("Username", { exact: true }).fill(ANA.handle);
  await A.locator("form button[type=submit]").click();
  await A.getByLabel("Password", { exact: true }).fill(ANA.pw);
  await A.locator("form button[type=submit]").click();
  await A.locator("button", { hasText: /^I’ve saved it$/ }).focus({ timeout: T });
  await A.keyboard.press("Enter");
  await A.waitForURL("**/setup", { timeout: T });
  await A.getByRole("button", { name: "Skip setup", exact: true }).click();
  await A.waitForURL("**/chats", { timeout: T });

  const chatList = A.locator('aside[aria-label="Chats"]');
  // Updates is a tab on the rail beside the chat list (it used to be a row in the list itself).
  const updatesRow = () => A.locator('nav[aria-label="Primary"] a[href="/updates"]:visible');
  // The list is up once its search field is (on a computer, Communities is a rail tab, not a row in the list).
  const listReady = () => chatList.getByRole("searchbox").or(chatList.getByRole("textbox")).first().waitFor({ timeout: T });

  // Alerts are off in this browser, so the test alert can't be sent yet.
  await A.goto(`${BASE}/settings/notifications`);
  await check("the test alert says alerts must be on first", A.getByText("Turn on alerts above first", { exact: true }).waitFor({ timeout: T }));
  await check("the test alert button is off until alerts are on", A.getByRole("button", { name: "Send", exact: true }).waitFor({ state: "attached", timeout: T }).then(async () => {
    if (!(await A.getByRole("button", { name: "Send", exact: true }).isDisabled())) throw new Error("the button is enabled");
  }));

  // Updates shows by default.
  await A.goto(`${BASE}/chats`);
  await check("the Updates row shows by default", listReady().then(() => updatesRow().waitFor({ timeout: T })));

  // Hide it from Settings → Chats.
  await A.goto(`${BASE}/settings/chats`);
  const showUpdates = A.getByRole("switch", { name: "Show Updates", exact: true });
  await showUpdates.click();
  await check("the Show Updates switch turns off", A.locator('[role=switch][aria-label="Show Updates"][aria-checked="false"]').waitFor({ timeout: T }));
  await A.waitForTimeout(800);
  await A.reload();
  await check("the hidden setting is saved", A.locator('[role=switch][aria-label="Show Updates"][aria-checked="false"]').waitFor({ timeout: T }));

  await A.goto(`${BASE}/chats`);
  await check("the chat list has no Updates row when hidden", listReady().then(async () => {
    if ((await updatesRow().count()) !== 0) throw new Error("the Updates row is still shown");
  }));

  await A.goto(`${BASE}/updates`);
  await check("the Updates screen goes back to Chats when hidden", A.waitForURL("**/chats", { timeout: T }));

  // Show it again.
  await A.goto(`${BASE}/settings/chats`);
  await A.getByRole("switch", { name: "Show Updates", exact: true }).click();
  await check("the Show Updates switch turns on", A.locator('[role=switch][aria-label="Show Updates"][aria-checked="true"]').waitFor({ timeout: T }));
  await A.waitForTimeout(800);
  await A.reload();
  await A.goto(`${BASE}/chats`);
  await check("the Updates row comes back when shown again", listReady().then(() => updatesRow().waitFor({ timeout: T })));

  if (errors.length) log(false, "no page errors", errors.join(" | "));
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
} finally {
  await browser.close();
}
if (failed) console.log(`${failed} check(s) failed`);
