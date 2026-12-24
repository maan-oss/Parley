// Message yourself. Ann opens a chat with herself from New chat, writes a note, and finds it again after a reload. The
// chat is named for what it is, offers no calls and no block, and sits in her chat list. Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "self-chat");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Self", handle: `anns${R}`, pw: "self-pass-1" };
const NOTE = `note to self ${R}`;
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox"],
});
const errors = [];
const A = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
A.on("pageerror", (e) => errors.push(e.message));

const composer = (p) => p.getByLabel("Message", { exact: true });
const thread = (p) => p.locator("section[aria-label^='Chat with']").first();

try {
  await A.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await A.goto(`${BASE}/welcome`);
  await A.getByRole("button", { name: "Create account", exact: true }).click();
  await A.locator("#auth-birthDate").fill("2000-01-01");
  await A.locator("form button[type=submit]").click();
  await A.getByLabel("First name", { exact: true }).fill(ANN.name);
  await A.locator("form button[type=submit]").click();
  await A.getByLabel("Username", { exact: true }).fill(ANN.handle);
  await A.locator("form button[type=submit]").click();
  await A.getByLabel("Password", { exact: true }).fill(ANN.pw);
  await A.locator("form button[type=submit]").click();
  await A.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await A.waitForURL("**/setup", { timeout: T });
  await A.getByRole("button", { name: "Skip setup", exact: true }).click();
  await A.waitForURL("**/chats", { timeout: T });

  await A.goto(`${BASE}/new/chat`);
  await A.getByText("Notes and reminders for yourself", { exact: true }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await composer(A).waitFor({ timeout: T });
  log(true, "New chat opens a chat with yourself");
  log((await A.locator(`section[aria-label="Chat with Message yourself"]`).count()) === 1, "the chat is named Message yourself");

  await composer(A).fill(NOTE);
  await A.getByRole("button", { name: "Send", exact: true }).click();
  await thread(A).getByText(NOTE, { exact: false }).first().waitFor({ timeout: T });
  log(true, "the note is written and shown");

  // After a reload the note is still there: this browser keeps the text it sent.
  await A.goto(`${BASE}/chats/${chatId}`);
  await composer(A).waitFor({ timeout: T });
  await thread(A).getByText(NOTE, { exact: false }).first().waitFor({ timeout: T }).then(
    () => log(true, "the note is still there after a reload"),
    () => log(false, "the note is still there after a reload", "missing"),
  );

  // No calls and no block against yourself.
  const callButtons = await thread(A).getByRole("button", { name: /call/i }).count();
  log(callButtons === 0, "no call buttons in a chat with yourself", `${callButtons} found`);
  await thread(A).getByRole("button", { name: "Block", exact: true }).count().then(
    (n) => log(n === 0, "no Block action in a chat with yourself"),
  );

  // It is in the chat list.
  await A.goto(`${BASE}/chats`);
  await A.getByText("Message yourself", { exact: true }).first().waitFor({ timeout: T }).then(
    () => log(true, "the chat sits in the chat list"),
    () => log(false, "the chat sits in the chat list", "not listed"),
  );
  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n")[0].slice(0, 300));
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
} finally {
  await browser.close();
}
console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
