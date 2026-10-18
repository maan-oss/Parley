// Bot limits, kept in the database so every server counts together: one address can open only so many accounts in an
// hour, and one network can try only so many sign-ins in fifteen minutes. The limits come from the server's environment,
// so run this against a server started with low ones (the defaults would take too long to reach):
//   PARLEY_LIMIT_SIGNUP_PER_ADDRESS_HOUR=3 PARLEY_LIMIT_SIGNIN_PER_NETWORK_15MIN=5 npm start
// then run this file with PARLEY_URL pointing at that server. Requests from this test carry the address they are said to
// come from, the way the proxy sends it. Requests from this machine (no address of their own) must not be limited at all.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "bot-limits");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const errors = [];

// A fresh browser context (so no cookies carry over) that says it comes from `address`, or from no address at all.
async function pageFrom(address) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 820 },
    extraHTTPHeaders: address ? { "x-forwarded-for": address } : {},
  });
  const page = await context.newPage();
  page.on("pageerror", (e) => errors.push(e.message));
  return page;
}

// Tries to open an account. Resolves "created" when the recovery code appears, or "refused" when the limit message does.
async function openAccount(page, who) {
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("tab", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  return Promise.race([
    page.getByRole("button", { name: "I’ve saved it", exact: true }).waitFor({ timeout: T }).then(() => "created"),
    page.getByText("Too many attempts", { exact: false }).waitFor({ timeout: T }).then(() => "refused"),
  ]);
}

// Tries to sign in as a username that doesn't exist, with a wrong password. Resolves whether the limit message showed.
async function tryToSignIn(page, handle) {
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("tab", { name: "Sign in", exact: true }).click().catch(() => {});
  await page.getByLabel("Username", { exact: true }).fill(handle);
  await page.getByLabel("Password", { exact: true }).fill("wrong-pass-1");
  await page.locator("form button[type=submit]").click();
  await page.waitForTimeout(1500);
  return (await page.getByText("Too many attempts", { exact: false }).count()) > 0;
}

try {
  // 1. Account creation from one address is limited: with a limit of 3, the fourth try is refused.
  const addr = `198.51.100.${10 + Math.floor(Math.random() * 200)}`;
  const outcomes = [];
  for (let i = 1; i <= 4; i++) {
    const page = await pageFrom(addr);
    outcomes.push(await openAccount(page, { name: `Bot Test ${i}`, handle: `bt${R}${i}`, pw: "bot-pass-1" }));
    await page.context().close();
  }
  log(outcomes.slice(0, 3).every((o) => o === "created"), "first three accounts from one address are created", outcomes.join(", "));
  log(outcomes[3] === "refused", "the fourth account from that address is refused", outcomes[3]);

  // 2. Requests from this machine are not limited: four accounts open from it, although the address limit is three.
  const direct = [];
  for (let i = 1; i <= 4; i++) {
    const page = await pageFrom(null);
    direct.push(await openAccount(page, { name: `Direct ${i}`, handle: `dir${R}${i}`, pw: "bot-pass-2" }));
    await page.context().close();
  }
  log(direct.every((o) => o === "created"), "accounts opened from this machine are not limited", direct.join(", "));

  // 3. Sign-in tries from one network are limited across usernames: with a limit of five, the sixth try is refused.
  // A fresh network each run: the count lasts fifteen minutes, so a network reused from the last run would still be full.
  const netAddr = `${10 + Math.floor(Math.random() * 100)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.20`;
  const tries = [];
  for (let i = 1; i <= 6; i++) {
    const page = await pageFrom(netAddr);
    tries.push((await tryToSignIn(page, `nobody${R}${i}`)) ? "refused" : "allowed");
    await page.context().close();
  }
  log(tries.slice(0, 5).every((t) => t === "allowed"), "the first five sign-in tries from one network are allowed", tries.join(", "));
  log(tries[5] === "refused", "the sixth sign-in try from that network is refused", tries[5]);
} catch (e) {
  failed += 1;
  console.log(`FAIL the run stopped: ${e.message}`);
} finally {
  if (errors.length) console.log(`page errors:\n${errors.join("\n")}`);
  await browser.close();
}
console.log(failed ? `${failed} check(s) failed` : "all checks passed");
process.exit(failed ? 1 : 0);
