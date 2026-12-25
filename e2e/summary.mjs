// Summarize on the unread line (components/parley/summary.tsx, WhatsApp's Message Summaries): Ann sends Ben a run of messages
// about a family dinner while he is away, with a change of plan, filler and a question for him. Opening the chat shows
// "Summarize" on the unread line; the summary keeps the new plan and not the old one, leaves out the filler, puts Ann's
// question under "Waiting on you", and a tap on a point opens the chat at that message.
// Needs PARLEY_URL and CHROME_PATH.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "summary");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Summary", handle: `anns${R}`, pw: "chips-Pass-1" };
const BEN = { name: "Ben Summary", handle: `bens${R}`, pw: "chips-Pass-2" };
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const page = async () => (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })).newPage();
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
// On a phone Enter is a new line; the send key sends.
async function send(p, text) {
  await composer(p).fill(text);
  await p.getByRole("button", { name: "Send", exact: true }).click();
  await p.locator("[data-bubble]", { hasText: text }).last().waitFor({ timeout: T });
}
const SENT = [
  "Hey! Mum wants everyone over for dinner",
  "Friday at 7 at her place",
  "lol",
  "ok",
  "Actually she moved it to Saturday at 8pm instead",
  "Neha is bringing the cake",
  "haha",
  "Gift is 900 each, send it to me by Thursday",
  "Can you pick up Dadi on the way?",
];
let A, B;
try {
  A = await page();
  B = await page();
  B.on("console", (m) => m.type() === "error" && console.log("B console:", m.text().slice(0, 200)));
  B.on("pageerror", (e) => console.log("B pageerror:", e.message.slice(0, 200)));
  await signUp(A, ANN);
  await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await send(A, `hi ${R}`);
  await B.goto(`${BASE}/chats/${chatId}`);
  const accept = B.getByRole("button", { name: "Accept", exact: true });
  await accept.or(B.locator("[data-bubble]", { hasText: `hi ${R}` })).first().waitFor({ timeout: T });
  if (await accept.isVisible().catch(() => false)) await accept.click();
  await B.locator("[data-bubble]", { hasText: `hi ${R}` }).waitFor({ timeout: T });
  await send(B, "hey");
  await B.goto(`${BASE}/chats`);
  await B.waitForTimeout(1500);
  for (const line of SENT) {
    await send(A, line);
  }
  const row = B.locator("[data-chat-row], a", { hasText: SENT.at(-1) }).first();
  await row.waitFor({ timeout: T });
  await row.click();
  await B.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const key = B.locator("[data-unread-divider]").getByRole("button", { name: `Summarize ${SENT.length} unread messages`, exact: true });
  await key.waitFor({ timeout: T });
  log(true, "the unread line is one tile: Summarize and the count");
  await B.waitForTimeout(600);
  await B.screenshot({ path: path.join(OUT, "1-line.png") });
  await key.click();
  const sheet = B.getByRole("dialog").filter({ hasText: `${SENT.length} unread messages` });
  await sheet.waitFor({ timeout: T });
  await B.waitForTimeout(1500);
  await B.screenshot({ path: path.join(OUT, "2-summary.png") });
  const text = await sheet.innerText();
  log(/Mum wants everyone over for dinner on Saturday at 8pm/.test(text), "the plan and its change are one point: dinner on Saturday at 8pm");
  log(!/Friday at 7/.test(text) && !/Actually/.test(text) && !/Hey!/.test(text), "no old plan, no Hey!, no Actually");
  log(/send it to Ann by Thursday/.test(text), "Ann's \"me\" reads as Ann");
  log(!/\blol\b|\bhaha\b|^ok$/m.test(text), "filler is left out");
  log(/Waiting on you[\s\S]*pick up Dadi/.test(text), "Ann's question is under Waiting on you");
  log(/900/.test(text), "the money is in it");
  console.log("SUMMARY\n" + text);
  await sheet.getByRole("button", { name: /Neha is bringing the cake/ }).click();
  // (The sheet closes and the chat scrolls to that message.)
  await sheet.waitFor({ state: "detached", timeout: T });
  await B.waitForTimeout(900);
  const bubble = await B.locator("[data-bubble]", { hasText: "Neha is bringing the cake" }).first().boundingBox();
  log(!!bubble && bubble.y > 60 && bubble.y < 780, "a tap on a point opens the chat at that message", bubble ? `y=${Math.round(bubble.y)}` : "none");
  await B.screenshot({ path: path.join(OUT, "3-jumped.png") });
} catch (e) {
  log(false, "summary run", String(e.message).split("\n").slice(0, 3).join(" | "));
  await B?.screenshot({ path: path.join(OUT, "failed-b.png") }).catch(() => {});
  await A?.screenshot({ path: path.join(OUT, "failed-a.png") }).catch(() => {});
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
