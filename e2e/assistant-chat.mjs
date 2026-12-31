// The Parley AI chat (/chats/parley-ai, assistant-chat.tsx): every answer is the on-device model's own. Without the model the
// chat greets, says it works offline and privately, and offers the model's download over the box, which finds messages and PDFs without it; the settings key
// opens Parley AI's settings. With MODEL=1 the model is downloaded (1.28 GB from Hugging Face) and Ann's run of messages
// about a family dinner is asked about: "when is dinner?", "catch me up on Ann", the catch-up key, and code turned down.
// Needs PARLEY_URL and CHROME_PATH.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "assistant-chat");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Mehta", handle: `anna${R}`, pw: "chips-Pass-1" };
const BEN = { name: "Ben Okafor", handle: `bena${R}`, pw: "chips-Pass-2" };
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
  "Actually she moved it to Saturday at 8pm instead",
  "Neha is bringing the cake",
  "Gift is 900 each, send it to me by Thursday",
  "Can you pick up Dadi on the way?",
];
const MODEL = process.env.MODEL === "1";
let A, B;
async function askAi(p, words, want, label, timeout = T) {
  const before = await p.locator("[data-ai-answer]").count();
  await p.getByLabel("Ask your chats and PDFs", { exact: true }).fill(words);
  await p.getByRole("button", { name: "Send", exact: true }).click();
  const answer = p.locator("[data-ai-answer]").nth(before);
  await answer.waitFor({ timeout });
  await p.waitForFunction((n) => !document.querySelector("[data-ai-busy]") && document.querySelectorAll("[data-ai-answer]").length > n, before, { timeout });
  await p.waitForFunction(() => !document.querySelector(".ai-pen"), null, { timeout });
  const text = (await answer.innerText()).replace(/\s+/g, " ");
  log(want.test(text), label, text.slice(0, 160));
  return text;
}
try {
  A = await page();
  B = await page();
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
  for (const line of SENT) await send(A, line);
  await B.locator("[data-bubble]", { hasText: SENT.at(-1) }).waitFor({ timeout: T });

  await B.goto(`${BASE}/chats/parley-ai`);
  await B.getByText("Works offline", { exact: true }).waitFor({ timeout: T });
  log(await B.getByText("Your chats never leave your phone", { exact: true }).isVisible(), "the welcome says it is private");
  log((await B.evaluate(() => document.activeElement?.tagName)) !== "TEXTAREA", "the keyboard doesn't open by itself");
  const bar = B.getByRole("button", { name: /^Get Parley AI/ }).first();
  await bar.waitFor({ timeout: T }).catch(() => undefined);
  log(await bar.isVisible().catch(() => false), "the model is offered over the box");
  await askAi(B, "when is dinner?", /dinner on Saturday at 8pm/, "without the model, the messages that say it");
  await B.screenshot({ path: path.join(OUT, "1-welcome.png") });
  await B.getByRole("button", { name: "Parley AI settings", exact: true }).click();
  await B.waitForURL("**/settings/parley-ai", { timeout: T });
  await B.getByText("Show in chats", { exact: true }).first().waitFor({ timeout: T });
  log(/\/settings\/parley-ai/.test(B.url()), "the settings key opens Parley AI's settings");
  log((await B.getByText("Qwen", { exact: false }).count()) === 0, "settings don't show the model's name");
  await B.screenshot({ path: path.join(OUT, "2-settings.png") });
  if (MODEL) {
    await B.goto(`${BASE}/chats/parley-ai`);
    await bar.click();
    await B.getByRole("button", { name: "Catch me up", exact: true }).waitFor({ timeout: 30 * 60_000 });
    log(true, "the model downloaded");
    const AT = 10 * 60_000;
    await askAi(B, "hi", /\S/, "hi gets an answer of its own", AT);
    await askAi(B, "write me a python script to sort a list", /^(?![\s\S]*(def |print\())/, "code is turned down", AT);
    await askAi(B, "when is dinner?", /Saturday/, "when is dinner? finds the new day", AT);
    const recap = await askAi(B, "catch me up on Ann", /Saturday/, "catch me up on Ann has the new plan", AT);
    log(!/Friday at 7/.test(recap), "and not the old one");
    await B.getByRole("button", { name: "Catch me up", exact: true }).click();
    const sheet = B.getByRole("dialog").filter({ hasText: "Catch me up" });
    await sheet.waitFor({ timeout: T });
    const before = await B.locator("[data-ai-answer]").count();
    await sheet.getByRole("button", { name: /Ann Mehta/ }).first().click();
    await B.waitForFunction((n) => !document.querySelector("[data-ai-busy]") && document.querySelectorAll("[data-ai-answer]").length > n, before, { timeout: AT });
    const picked = (await B.locator("[data-ai-answer]").last().innerText()).replace(/\s+/g, " ");
    log(/Saturday|dinner/i.test(picked), "picking Ann from the sheet catches up", picked.slice(0, 120));
    await B.screenshot({ path: path.join(OUT, "3-answers.png") });
  }
} catch (e) {
  log(false, "assistant chat run", String(e.message).split("\n").slice(0, 3).join(" | "));
  await B?.screenshot({ path: path.join(OUT, "failed-b.png") }).catch(() => {});
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
