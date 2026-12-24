// Strict mode (Settings → Privacy): one switch that asks first and then sets the tightest privacy and security settings, which
// the server keeps along with what each was before. While it's on, a setting it holds can't be changed on its own; turning it
// off puts every setting back.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "strict-mode");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
// Letters only, so the tag can sit inside the option texts without changing their last word (the count) on screen.
const ADA = { name: "Ada Strict", handle: `adast${R}`, pw: "strict-pass-1" };
const T = 20_000;


let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext(desk);
const A = await ctxA.newPage();
const errors = [];
for (const [n, p] of [["A", A]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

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


async function settingsOf(who) {
  return withDb(async (db) => {
    const row = await db.one("SELECT d.json FROM docs d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", who.handle);
    return JSON.parse(row.json).settings;
  });
}
async function until(fn, label) {
  const end = Date.now() + T;
  let last;
  while (Date.now() < end) {
    last = await fn();
    if (last === true) return;
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`${label}: ${JSON.stringify(last)}`);
}
const strictSwitch = () => A.getByRole("switch", { name: "Strict mode", exact: true });

try {
  await check("Ada signs up", signUp(A, ADA));
  await A.goto(`${BASE}/settings/privacy`);
  await check("Privacy opens with Strict mode at the top, off", (async () => {
    await strictSwitch().waitFor({ timeout: T });
    if ((await strictSwitch().getAttribute("aria-checked")) !== "false") throw new Error("it starts on");
  })());
  await check("turning it on asks first, saying what changes", (async () => {
    await strictSwitch().click();
    const ask = A.getByRole("dialog", { name: "Turn on strict mode?", exact: true }).or(A.getByRole("alertdialog", { name: "Turn on strict mode?", exact: true }));
    await ask.waitFor({ timeout: T });
    await ask.getByText("Only contacts can message you", { exact: true }).waitFor({ timeout: T });
    // Beyond WhatsApp's list: the hold on a verified contact's new safety number, and two-step verification's state.
    await ask.getByText("Messages to a verified contact wait if their safety number changes", { exact: true }).waitFor({ timeout: T });
    await ask.locator("[data-strict-two-step]").waitFor({ timeout: T });
    await shot(A, "strict-ask.png");
    await ask.getByRole("button", { name: "Turn on", exact: true }).click();
    await ask.waitFor({ state: "hidden", timeout: T });
  })());
  await check("the server keeps the strict settings and what they were before", until(async () => {
    const s = await settingsOf(ADA);
    const ok = s.strictMode === true && s.messagesFrom === "contacts" && s.groupsAdd === "contacts" && s.lastSeen === "contacts" && s.linkPreviews === false && s.silenceUnknownCalls === true && s.callScreening === "silence" && s.verifiedHold === true && s.strictBefore?.lastSeen === "everyone";
    return ok || s;
  }, "settings"));
  await check("a setting it holds can't be changed on its own while it's on", (async () => {
    await A.getByRole("button", { name: /^Last seen/ }).first().click();
    await A.getByText("Strict mode sets this. Turn it off to change it.", { exact: true }).waitFor({ timeout: T });
    if (await A.getByRole("dialog", { name: "Last seen" }).count()) throw new Error("the choices opened");
  })());
  await shot(A, "strict-on.png");
  await check("turning it off puts every setting back", (async () => {
    await strictSwitch().click();
    await until(async () => {
      const s = await settingsOf(ADA);
      return (s.strictMode === false && s.messagesFrom === "everyone" && s.lastSeen === "everyone" && s.linkPreviews === true && s.silenceUnknownCalls === false && s.verifiedHold === false) || s;
    }, "settings");
  })());
  log(errors.length === 0, "no uncaught errors on the page", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
  console.log(failures === 0 ? "STRICT PASS" : `STRICT ${failures} FAILED`);
  process.exitCode = failures ? 1 : 0;
}
