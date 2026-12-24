// The scam warning, in a browser. Eve, who shares no chat with Fay, writes to her asking for a code: Fay's chat shows the
// warning band, saying that Eve asked for a code, with Block, Report and Trust this chat. Gil, a stranger whose message is an
// ordinary hello, gets no band. Trust this chat hides the band on this browser, and it stays hidden after a reload. Needs
// PARLEY_URL (no database).
import { chromium } from "playwright-core";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "scam-warning");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const FAY = { name: "Fay Target", handle: `fay${R}`, pw: "scam-pass-1" };
const EVE = { name: "Eve Caller", handle: `eve${R}`, pw: "scam-pass-2" };
const GIL = { name: "Gil Neighbour", handle: `gil${R}`, pw: "scam-pass-3" };
const SCAM_TEXT = `Your bank KYC expires today. Share the OTP code we just sent you to keep your account ${R}`;
const HELLO_TEXT = `Hi Fay, it is Gil from the book club, see you Saturday ${R}`;
const WARNING = "Be careful with this chat";
const T = 30000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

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

// Sends a first message to someone from New chat, the way a stranger would.
async function writeTo(page, who, text) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator("button", { hasText: who.name }).first().click({ timeout: T });
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await page.getByLabel("Message", { exact: true }).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
}

// Opens the chat with a stranger from Fay's chat list, after a reload so the list is current. A stranger's first message is
// a message request (message-requests.mjs), so it waits under Message requests.
async function openChatWith(page, who) {
  await page.goto(`${BASE}/chats`);
  await page.getByRole("button", { name: /^Message requests/ }).click({ timeout: T });
  await page.locator("a[href^='/chats/']", { hasText: who.name }).first().click({ timeout: T });
  await page.getByText(who.name, { exact: false }).first().waitFor({ timeout: T });
}

const band = (page) => page.getByRole("note", { name: WARNING, exact: true });

const fayCtx = await browser.newContext();
const eveCtx = await browser.newContext();
const gilCtx = await browser.newContext();
const F = await fayCtx.newPage();
const E = await eveCtx.newPage();
const G = await gilCtx.newPage();

try {
  await signUp(F, FAY);
  await signUp(E, EVE);
  await signUp(G, GIL);

  await writeTo(E, FAY, SCAM_TEXT);
  await writeTo(G, FAY, HELLO_TEXT);
  await E.getByText(SCAM_TEXT).first().waitFor({ timeout: T });
  await G.getByText(HELLO_TEXT).first().waitFor({ timeout: T });

  // Fay's chat with Eve: the band shows, with its three choices.
  await openChatWith(F, EVE);
  await F.getByText(SCAM_TEXT).first().waitFor({ timeout: T });
  await band(F).waitFor({ timeout: T });
  log(true, "Fay's chat with a stranger who asks for a code shows the warning band");
  log((await band(F).locator('[data-scam-reason="secret"]').count()) === 1, "the band says she asked for a code", await band(F).innerText().catch(() => ""));
  log((await band(F).getByText("isn’t in your contacts").count()) === 0, "not being in Fay's contacts isn't given as the reason");
  log(
    (await F.getByRole("button", { name: "Block", exact: true }).count()) > 0 &&
      (await F.getByRole("button", { name: "Report", exact: true }).count()) > 0 &&
      (await F.getByRole("button", { name: "Trust this chat", exact: true }).count()) > 0,
    "the band offers Block, Report and Trust this chat",
  );
  await shot(F, "1-band.png");

  // Trust this chat hides the band here, and it stays hidden after a reload.
  await F.getByRole("button", { name: "Trust this chat", exact: true }).click();
  await band(F).waitFor({ state: "detached", timeout: T });
  log(true, "Trust this chat hides the band");
  await F.reload();
  await F.getByText(SCAM_TEXT).first().waitFor({ timeout: T });
  await F.waitForTimeout(1000);
  log((await band(F).count()) === 0, "the band stays hidden after a reload on this browser");

  // A stranger whose message is an ordinary hello gets no band.
  await openChatWith(F, GIL);
  await F.getByText(HELLO_TEXT).first().waitFor({ timeout: T });
  await F.waitForTimeout(1000);
  log((await band(F).count()) === 0, "an ordinary message from a stranger shows no band");
  await shot(F, "2-no-band.png");
} catch (e) {
  failed += 1;
  console.log(`FAIL run — ${e.message}`);
  await Promise.all([F, E, G].map((p, i) => shot(p, `fail-${i}.png`).catch(() => {})));
} finally {
  await browser.close();
}
console.log(failed === 0 ? "ALL PASS" : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
