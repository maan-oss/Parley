// Sign-in attempts are limited per account: ten tries in a row count against it, and the eleventh is refused, even with
// the right password, for the next fifteen minutes. The count is kept in the database (the attempts table), so a restart
// doesn't clear it. Needs PARLEY_URL and DATABASE_URL.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the attempt counts");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "sign-in-limit");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const WHO = { name: "Lim Attempt", handle: `lim${R}`, pw: "limit-pass-1" };
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const errors = [];
const owner = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
const guest = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
for (const p of [owner, guest]) p.on("pageerror", (e) => errors.push(e.message));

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

// The count for this account, read fresh from the database each time.
async function attemptCount() {
  return withDb(async (db) => {
    const row = await db.one("SELECT count FROM attempts WHERE key = ?", `signin:${WHO.handle}`);
    return row ? Number(row.count) : 0;
  });
}

// One sign-in try from a browser that isn't signed in. Resolves once the page shows the answer. The answer is shown only
// after the server has decided the try, and the try is counted before it is decided, so the count can be read then.
async function tryPassword(password) {
  await guest.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await guest.goto(`${BASE}/welcome`);
  await guest.getByLabel("Username", { exact: true }).fill(WHO.handle);
  await guest.getByLabel("Password", { exact: true }).fill(password);
  await guest.locator("form button[type=submit]").click();
  await guest.getByText(/That username and password don't match\.|Too many attempts/).first().waitFor({ timeout: T });
}
const refused = () => guest.getByText("Too many attempts", { exact: false }).waitFor({ timeout: 5000 }).then(() => true, () => false);

try {
  await signUp(owner, WHO);
  log((await attemptCount()) === 0, "a new account starts with no failed attempts");

  // Ten wrong passwords are each counted, and none is refused yet.
  let counted = true;
  for (let i = 1; i <= 10; i++) {
    await tryPassword("wrong-password-" + i);
    if ((await attemptCount()) !== i) counted = false;
  }
  log(counted, "ten wrong passwords are each counted in the database", `count ${await attemptCount()}`);
  log(!(await refused()), "the tenth wrong password is still answered normally");

  // The eleventh is refused before the password is checked, and a refused try is not counted again.
  await tryPassword("wrong-password-11");
  log(await refused(), "the eleventh try is refused for too many attempts");
  log((await attemptCount()) === 10, "a refused try is not counted again", `count ${await attemptCount()}`);

  // The right password is refused as well while the window is open.
  await tryPassword(WHO.pw);
  log(await refused(), "the right password is refused while the limit holds");
  log(guest.url().includes("/welcome"), "the browser stays on the sign-in screen");
  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n")[0].slice(0, 300));
  await guest.screenshot({ path: path.join(OUT, "fail-guest.png") }).catch(() => {});
} finally {
  await browser.close();
}
console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
