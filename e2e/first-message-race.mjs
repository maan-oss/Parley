// Two people who have never talked send their first messages at the same moment, before either has seen the other's.
// Each side then sends a reply. Both sides must read all four messages: the race leaves each device holding a session the
// other can't pair with, so this catches a session being overwritten. Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "first-message-race");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Race", handle: `annr${R}`, pw: "race-pass-1" };
const BEN = { name: "Ben Race", handle: `benr${R}`, pw: "race-pass-2" };
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const errors = [];
const page = async () => {
  const p = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  return p;
};
const A = await page();
const B = await page();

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
const composer = (p) => p.getByLabel("Message", { exact: true });
const thread = (p) => p.locator("section[aria-label^='Chat with']").first();
const sendNow = async (p, text) => {
  await composer(p).fill(text);
  await p.getByRole("button", { name: "Send", exact: true }).click();
};
const seen = (p, text) => thread(p).getByText(text, { exact: false }).first().waitFor({ timeout: T });

try {
  await signUp(A, ANN);
  await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await composer(A).waitFor({ timeout: T });
  await B.goto(`${BASE}/chats/${chatId}`);
  await composer(B).waitFor({ timeout: T });

  // Both first messages go out together.
  const tag = `race${R}`;
  await Promise.all([sendNow(A, `ann first ${tag}`), sendNow(B, `ben first ${tag}`)]);
  await Promise.all([seen(A, `ben first ${tag}`), seen(B, `ann first ${tag}`)]).then(
    () => log(true, "each side reads the other's first message"),
    (e) => log(false, "each side reads the other's first message", String(e.message).split("\n")[0]),
  );

  // Replies, one each way, after both sides hold the first messages.
  await sendNow(A, `ann reply ${tag}`);
  await seen(B, `ann reply ${tag}`).then(
    () => log(true, "Ben reads Ann's reply"),
    (e) => log(false, "Ben reads Ann's reply", String(e.message).split("\n")[0]),
  );
  await sendNow(B, `ben reply ${tag}`);
  await seen(A, `ben reply ${tag}`).then(
    () => log(true, "Ann reads Ben's reply"),
    (e) => log(false, "Ann reads Ben's reply", String(e.message).split("\n")[0]),
  );

  // And after a reload on each side, all four are still readable.
  await A.reload();
  await B.reload();
  await Promise.all([seen(A, `ben reply ${tag}`), seen(B, `ann reply ${tag}`)]).then(
    () => log(true, "after a reload both sides still read the replies"),
    (e) => log(false, "after a reload both sides still read the replies", String(e.message).split("\n")[0]),
  );
  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n").slice(0, 3).join(" | ").slice(0, 400));
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
} finally {
  await browser.close();
}
console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
