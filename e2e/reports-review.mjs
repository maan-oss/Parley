// Reports and their review. Ann reports her chat with Ben. Ann, and someone signed out, get the not-found page at
// /admin/reports. The operator (the username listed in PARLEY_OPERATORS, here "opsreview") sees the chat with its
// members and who reported it, and dismisses it: the reports leave the database. Needs PARLEY_URL, DATABASE_URL, and a
// server started with PARLEY_OPERATORS=opsreview.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the reports");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "reports-review");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Report", handle: `annr${R}`, pw: "report-Pass-1" };
const BEN = { name: "Ben Report", handle: `benr${R}`, pw: "report-Pass-2" };
const OPS = { name: "Review Desk", handle: "opsreview", pw: "review-Pass-3" };
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const errors = [];
const annCtx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await annCtx.newPage();
const B = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
const O = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
for (const p of [A, B, O]) p.on("pageerror", (e) => errors.push(e.message));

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
async function signIn(p, who) {
  await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await p.goto(`${BASE}/welcome`);
  await p.getByLabel("Username", { exact: true }).fill(who.handle);
  await p.getByLabel("Password", { exact: true }).fill(who.pw);
  await p.locator("form button[type=submit]").click();
  await p.waitForURL("**/chats", { timeout: T });
}

// Reads the database the server writes to. A fresh connection each time, so nothing is held open between checks.
async function reportCount(chatId) {
  return withDb(async (db) => {
    return (await db.one("SELECT COUNT(*) AS n FROM reports WHERE chat_id = ?", chatId)).n;
  });
}
async function waitForReports(chatId, atLeast) {
  const deadline = Date.now() + 10_000;
  while (Date.now() < deadline) {
    if ((await reportCount(chatId)) >= atLeast) return reportCount(chatId);
    await new Promise((r) => setTimeout(r, 300));
  }
  return reportCount(chatId);
}

try {
  await signUp(A, ANN);
  await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await A.getByLabel("Message", { exact: true }).waitFor({ timeout: T });

  // Ann reports the chat from its menu. The report is confirmed first, as the chat's info screen does.
  // The chat's own header (its section is labelled "Chat with …"), not the chat list's menu beside it.
  await A.getByRole("region", { name: `Chat with ${BEN.name}`, exact: true }).getByRole("button", { name: "More options", exact: true }).click();
  // Report is among the rarer items, folded under More options in the short menu.
  await A.getByRole("menu").last().waitFor({ timeout: 5000 }).catch(() => {});
  if (!(await A.getByRole("menuitem", { name: "Report contact", exact: true }).isVisible().catch(() => false))) await A.getByRole("menu").last().getByRole("menuitem", { name: /^More/ }).last().click().catch(() => {});
  await A.getByRole("menuitem", { name: "Report contact", exact: true }).click();
  // The report sheet asks for a reason first (Spam here), then sends it from its details step.
  const reportSheet = A.getByRole("dialog").last();
  await reportSheet.getByRole("list", { name: "Reason", exact: true }).waitFor({ timeout: T });
  await reportSheet.getByRole("list", { name: "Reason", exact: true }).getByRole("button", { name: /^Spam/ }).click();
  await reportSheet.getByRole("button", { name: "Send report", exact: true }).click();
  const saved = await waitForReports(chatId, 1);
  log(saved === 1, "Ann's report is saved", `${saved} report(s) in the database`);

  // The screen is for operators only. Ann isn't one, and nobody signed out is either: both get a real 404 page that
  // doesn't show the screen or the chat (the proxy answers before the page renders, so the status is 404).
  const annRes = await annCtx.request.get(`${BASE}/admin/reports`, { maxRedirects: 0 });
  const annBody = await annRes.text();
  log(annRes.status() === 404 && !annBody.includes("Reported chats") && !annBody.includes(chatId), "a member who isn't an operator gets the not-found page", `status ${annRes.status()}`);
  const anon = await browser.newContext();
  const anonRes = await anon.request.get(`${BASE}/admin/reports`, { maxRedirects: 0 });
  const anonBody = await anonRes.text();
  log(anonRes.status() === 404 && !anonBody.includes("Reported chats") && !anonBody.includes(chatId), "someone signed out gets the not-found page", `status ${anonRes.status()}`);
  await anon.close();
  // Signed-out visitors to a signed-in page go to the welcome screen with a redirect, not a 200 page that redirects.
  // A browser asks for a page with Accept: text/html; the redirect is for that kind of visit.
  const anonChats = await (await browser.newContext()).request.get(`${BASE}/chats`, { maxRedirects: 0, headers: { accept: "text/html" } });
  log(anonChats.status() === 307 && (anonChats.headers().location ?? "").endsWith("/welcome"), "a signed-out visit to chats redirects to the welcome screen", `status ${anonChats.status()}`);

  // The operator account is made once and signed in to after that. The server must list it in PARLEY_OPERATORS.
  const opsExists = await withDb(async (db) => !!(await db.one("SELECT 1 FROM users WHERE handle = ?", OPS.handle)));
  if (opsExists) await signIn(O, OPS);
  else await signUp(O, OPS);
  await O.goto(`${BASE}/admin/reports`);
  const row = O.locator(`[data-chat="${chatId}"]`);
  const shown = await row.waitFor({ timeout: T }).then(
    () => true,
    () => false,
  );
  log(shown, "the operator sees the reported chat", shown ? "" : "no row (is PARLEY_OPERATORS=opsreview set on the server?)");
  if (shown) {
    const text = await row.innerText();
    log(text.includes(BEN.name) && text.includes(`@${ANN.handle}`), "the review shows the members and who reported it");
    await row.getByRole("button", { name: "Dismiss reports", exact: true }).click();
    await row.waitFor({ state: "detached", timeout: T }).then(
      () => log(true, "dismissing takes the chat off the review"),
      () => log(false, "dismissing takes the chat off the review", "the row is still there"),
    );
    log((await reportCount(chatId)) === 0, "dismissing clears the reports from the database", `${await reportCount(chatId)} left`);
  }
  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n")[0].slice(0, 300));
  await O.screenshot({ path: path.join(OUT, "fail-operator.png") }).catch(() => {});
} finally {
  await browser.close();
}
console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
