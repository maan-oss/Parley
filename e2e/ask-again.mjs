// A browser that has lost its session with someone can't read their next message, and shows "Ask again". Ann's browser
// (which still holds the text) answers with a fresh session, so Ben reads it, and the messages after it too. Ben's
// session store is cleared to make the loss. Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "ask-again");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Again", handle: `anna${R}`, pw: "again-pass-1" };
const BEN = { name: "Ben Again", handle: `bena${R}`, pw: "again-pass-2" };
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const step = (label, promise) => promise.then(
  (v) => { log(true, label); return v; },
  (e) => { log(false, label, String(e.message).split("\n")[0].slice(0, 200)); throw e; },
);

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
const thread = (p) => p.locator("section[aria-label^='Chat with']").first();
async function send(p, text) {
  await composer(p).fill(text);
  await p.getByRole("button", { name: "Send", exact: true }).click();
  await thread(p).getByText(text, { exact: false }).first().waitFor({ timeout: T });
}
const seen = (p, text) => thread(p).getByText(text, { exact: false }).first().waitFor({ timeout: T });

try {
  await step("Ann and Ben sign up", (async () => { await signUp(A, ANN); await signUp(B, BEN); })());
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await composer(A).waitFor({ timeout: T });
  await B.goto(`${BASE}/chats/${chatId}`);
  await composer(B).waitFor({ timeout: T });

  const tag = R;
  await send(A, `first ${tag}`);
  await step("Ben reads the first message", seen(B, `first ${tag}`));

  // Ben's browser loses its sessions (as after a restore, or a store that was cleared).
  await step("Ben's sessions are cleared", B.evaluate(() => new Promise((resolve, reject) => {
    const req = indexedDB.open("parley-e2e");
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const tx = req.result.transaction("sessions", "readwrite");
      tx.objectStore("sessions").clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error);
    };
  })));

  await send(A, `lost ${tag}`);
  const askButton = B.getByRole("button", { name: "Ask again", exact: true });
  await step("Ben can't read the message and is offered Ask again", askButton.waitFor({ timeout: T }));
  await askButton.click();
  await step("Ben sees that it was asked again", B.getByText("Asked again", { exact: false }).first().waitFor({ timeout: T }));
  await step("Ben reads the message once Ann's browser answers", seen(B, `lost ${tag}`));

  await send(A, `after ${tag}`);
  await step("Ben reads a message sent after the answer", seen(B, `after ${tag}`));
  await B.reload();
  await step("after a reload Ben still reads both", Promise.all([seen(B, `lost ${tag}`), seen(B, `after ${tag}`)]));
  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | ").slice(0, 300));
} catch {
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
} finally {
  await browser.close();
}
console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
