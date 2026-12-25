// Messaging during a one-to-one call. Ada calls Ben by voice and Ben accepts. Ada's call screen has a Message button:
// it opens her chat with Ben while the call goes on, and the call bar at the top brings her back to the call. Ada sends
// a message from the chat during the call; Ben gets it live, while he is still on the call. Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "call-chat");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const ADA = { name: "Ada Mid", handle: `adamid${R}`, pw: "mid-Pass-1" };
const BEN = { name: "Ben Mid", handle: `benmid${R}`, pw: "mid-Pass-2" };
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
const WORDS = `during the call ${R}`;
const log = (ok, label, extra = "") => {
  if (!ok) {
    process.exitCode = 1;
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
const errors = [];
const ctxA = await browser.newContext({ viewport: { width: 1000, height: 700 } });
const ctxB = await browser.newContext({ viewport: { width: 1000, height: 700 } });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
A.on("pageerror", (e) => errors.push(`Ada: ${e.message}`));
B.on("pageerror", (e) => errors.push(`Ben: ${e.message}`));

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

try {
  await signUp(A, ADA);
  await signUp(B, BEN);

  // Ada opens a chat with Ben and starts a voice call from it.
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await A.goto(`${BASE}/chats/${chatId}`);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Voice call", exact: true }).click({ timeout: T });
  await A.waitForURL(/\/call\//, { timeout: T });

  const ring = B.getByRole("dialog", { name: "Incoming call", exact: true });
  await ring.waitFor({ timeout: T });
  await ring.getByRole("button", { name: "Accept", exact: true }).click();
  await B.waitForURL(/\/call\//, { timeout: T });
  await A.getByRole("button", { name: "End call", exact: true }).waitFor({ timeout: T });
  log(true, "Ada calls Ben by voice, and Ben accepts");

  // Message, in the call's ••• menu on Ada's call screen, opens her chat with Ben.
  await A.getByRole("button", { name: "More options", exact: true }).click();
  const message = A.getByRole("dialog", { name: "More options", exact: true }).getByRole("button", { name: "Send message", exact: true });
  await message.waitFor({ timeout: T });
  await message.click();
  await A.waitForURL(new RegExp(`/chats/${chatId}$`), { timeout: T }).then(
    () => log(true, "the Message button opens the chat with Ben from the call"),
    () => log(false, "the Message button opens the chat with Ben from the call", `went to ${A.url()}`),
  );

  // The call goes on: the call bar shows at the top of the chat, and Ada can still send.
  const bar = A.getByRole("button", { name: /^Return to call with/ });
  await bar.waitFor({ timeout: T }).then(
    () => log(true, "the call bar shows while Ada is in the chat"),
    () => log(false, "the call bar shows while Ada is in the chat", "no call bar"),
  );
  await A.getByLabel("Message", { exact: true }).fill(WORDS);
  await A.getByRole("button", { name: "Send", exact: true }).click();
  await A.locator("div[id^='m-']").filter({ hasText: WORDS }).first().waitFor({ timeout: T });
  log(true, "Ada sends a message from the chat during the call");

  // Ben, still on the call, gets it: he opens the same chat and the message is there, without a reload of the call.
  // Ben folds his call away and opens Ada's chat from the list (not a reload, which would end the call).
  await B.getByRole("button", { name: "Minimise call", exact: true }).click({ timeout: T });
  await B.locator("aside").getByText(ADA.name, { exact: true }).first().click({ timeout: T });
  await B.locator("div[id^='m-']").filter({ hasText: WORDS }).first().waitFor({ timeout: T }).then(
    () => log(true, "Ben gets Ada's message while on the call"),
    () => log(false, "Ben gets Ada's message while on the call", "the message did not arrive"),
  );
  await B.getByRole("button", { name: /^Return to call with/ }).waitFor({ timeout: T }).then(
    () => log(true, "Ben's call bar shows while he reads the chat"),
    () => log(false, "Ben's call bar shows while he reads the chat", "no call bar on Ben's side"),
  );

  // Ada returns to the call from the bar, and the call is still connected.
  await bar.click();
  await A.waitForURL(new RegExp(`/call/`), { timeout: T });
  await A.getByRole("button", { name: "End call", exact: true }).waitFor({ timeout: T }).then(
    () => log(true, "Ada returns to the call from the bar, and it is still running"),
    () => log(false, "Ada returns to the call from the bar, and it is still running", "the call had ended"),
  );
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await A.screenshot({ path: path.join(OUT, "fail-ada.png") }).catch(() => {});
} finally {
  for (const e of errors) console.log(`PAGE ERROR ${e}`);
  await browser.close();
}
