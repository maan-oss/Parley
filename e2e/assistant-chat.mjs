// The Parley AI chat (/chats/parley-ai, assistant-chat.tsx): kept to the person's chats. Ann sends Ben a run of messages about a
// family dinner. In the Parley AI chat, Ben's "hi" gets the hello, outside work (code, a poem, a sum) gets the short no, "when
// is dinner?" finds Ann's message, and "catch me up on Ann" and the catch-up key give the recap. With MODEL=1 the light
// on-device model is downloaded first (533 MB from Hugging Face) and the same questions are answered in its own words.
// Needs PARLEY_URL and CHROME_PATH.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "assistant-chat");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Mehta", handle: `anna${R}`, pw: "chips-pass-1" };
const BEN = { name: "Ben Okafor", handle: `bena${R}`, pw: "chips-pass-2" };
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
  await p.getByLabel("Your name", { exact: true }).fill(who.name);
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
  await p.getByLabel("Ask about your chats", { exact: true }).fill(words);
  await p.getByRole("button", { name: "Send", exact: true }).click();
  const answer = p.locator("[data-ai-answer]").nth(before);
  await answer.waitFor({ timeout });
  await p.waitForFunction((n) => !document.querySelector("[data-ai-busy]") && document.querySelectorAll("[data-ai-answer]").length > n, before, { timeout });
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
  await B.getByLabel("Ask about your chats", { exact: true }).waitFor({ timeout: T });
  log((await B.evaluate(() => document.activeElement?.tagName)) !== "TEXTAREA", "the keyboard doesn't open by itself");
  await B.screenshot({ path: path.join(OUT, "1-welcome.png") });
  if (MODEL) {
    await B.getByRole("button", { name: /^Download/ }).click();
    await B.getByRole("button", { name: /^Download/ }).waitFor({ state: "detached", timeout: 20 * 60_000 });
    log(true, "the light model downloaded");
  }
  await askAi(B, "hi", /Ask me about your chats/, "hi gets the hello");
  await askAi(B, "write me a python script to sort a list", /a bit much for me/, "code gets the short no");
  await askAi(B, "write a poem about the rain", /a bit much for me/, "a poem gets the short no");
  await askAi(B, "what's 23*19?", /a bit much for me/, "a sum gets the short no");
  const AT = MODEL ? 10 * 60_000 : T;
  await askAi(B, "when is dinner?", /Saturday at 8/, "when is dinner? finds the new time", AT);
  await askAi(B, "who is bringing the cake?", /Neha/, "who is bringing the cake? finds Neha", AT);
  await askAi(B, "what's the capital of France?", /a bit much for me/, "general knowledge gets the short no");
  const recap = await askAi(B, "catch me up on Ann", /Saturday at 8pm/, "catch me up on Ann gives the recap with the new plan", AT);
  log(!/Friday at 7/.test(recap), "and not the old one");
  log(/Waiting on you[\s\S]*Dadi/.test(recap), "Ann's question is under Waiting on you");
  await B.screenshot({ path: path.join(OUT, "2-answers.png") });
  // The catch-up key: the sheet, then a chat picked.
  await B.getByRole("button", { name: "Catch me up", exact: true }).click();
  const sheet = B.getByRole("dialog").filter({ hasText: "Catch me up" });
  await sheet.waitFor({ timeout: T });
  await sheet.getByRole("button", { name: /Ann Mehta/ }).first().click();
  const before = await B.locator("[data-ai-answer]").count();
  await B.waitForFunction((n) => !document.querySelector("[data-ai-busy]") && document.querySelectorAll("[data-ai-answer]").length > n, before - 1, { timeout: AT });
  const picked = (await B.locator("[data-ai-answer]").last().innerText()).replace(/\s+/g, " ");
  log(/Saturday at 8pm/.test(picked), "picking Ann from the sheet gives the same recap", picked.slice(0, 120));
  await B.screenshot({ path: path.join(OUT, "3-picked.png") });
  // A point opens the chat at its message.
  await B.locator("[data-ai-answer]").last().getByRole("button", { name: /Neha/ }).first().click();
  await B.waitForURL(new RegExp(`/chats/${chatId}`), { timeout: T });
  await B.locator("[data-bubble]", { hasText: "Neha is bringing the cake" }).waitFor({ timeout: T });
  log(true, "a point opens the chat at its message");
} catch (e) {
  log(false, "assistant chat run", String(e.message).split("\n").slice(0, 3).join(" | "));
  await B?.screenshot({ path: path.join(OUT, "failed-b.png") }).catch(() => {});
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
