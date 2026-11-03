// Sign-up and sign-in on the welcome screen. The fields come in the order a person needs them (the optional phone
// number last). A field is checked when it's left, once it has something in it, and a message goes as soon as the
// field is right. Nothing is flagged for a field that was never touched until the form is sent, and the first field
// with a problem takes focus. The recovery code can be downloaded as a text file and is confirmed by holding a button. A field counts its letters near its limit, says how many more it needs, and gets a tick once it's right. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "auth");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANA = { name: `Ana ${R}`, handle: `anaa${R}`, pw: "auth-pass-1" };
const T = 20000;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, e.message.split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) });

// The error under a field, if any: its message is the role=alert right after the input's own container.
const errorUnder = (page, id) => page.locator(`#auth-${id}-error`);
const hasError = async (page, id) => (await errorUnder(page, id).count()) === 1;

async function newPage() {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  return ctx.newPage();
}

try {
  const page = await newPage();
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("tab", { name: "Create account", exact: true }).click();

  // 1. The order of the fields: what's needed first, the optional phone number last.
  const order = await page.locator("form input").evaluateAll((els) => els.map((e) => e.id));
  log(JSON.stringify(order) === JSON.stringify(["auth-name", "auth-handle", "auth-password", "auth-birthDate", "auth-phone"]), "sign-up asks for name, username, password and date of birth, then the optional phone number", order.join(", "));

  // 2. Nothing is flagged for a field that was never touched, even when it's passed over.
  await page.getByLabel("Your name", { exact: true }).focus();
  await page.getByLabel("Username", { exact: true }).focus();
  log(!(await hasError(page, "name")), "a field that was only passed over isn't flagged");

  // 3. The username's rule is shown before anything is wrong, and checked once the field is left.
  const hint = page.locator("#auth-handle-hint");
  log((await hint.count()) === 1 && (await hint.innerText()).includes("3"), "the username's rule is shown under the field");
  await page.getByLabel("Username", { exact: true }).fill("a");
  await check("a username under 3 characters says how many more it needs", page.waitForFunction(() => document.querySelector("#auth-handle-hint")?.textContent?.includes("2 more"), null, { timeout: T }));
  await page.getByLabel("Username", { exact: true }).fill("ab");
  await page.getByLabel("Password", { exact: true }).focus();
  await check("a username that breaks the rule is flagged when the field is left", errorUnder(page, "handle").waitFor({ timeout: T }));
  await page.getByLabel("Username", { exact: true }).fill("abc");
  await check("the message goes as soon as the username is right, before the form is sent", errorUnder(page, "handle").waitFor({ state: "detached", timeout: T }));
  await page.getByLabel("Username", { exact: true }).fill(ANA.handle);
  await check("a valid username gets a tick and no hint", page.waitForFunction(() => !!document.querySelector("#auth-handle")?.closest(".field")?.querySelector(".lucide-check") && !document.querySelector("#auth-handle-hint"), null, { timeout: T }));

  // 4. A password under the minimum is flagged when it's left, and that clears once it's long enough.
  await page.getByLabel("Password", { exact: true }).fill("short");
  await check("a password under the minimum says how many more it needs", page.waitForFunction(() => document.querySelector("#auth-password-hint")?.textContent?.includes("3 more"), null, { timeout: T }));
  await page.getByLabel("Your name", { exact: true }).focus();
  await check("a short password is flagged when the field is left", errorUnder(page, "password").waitFor({ timeout: T }));
  await page.getByLabel("Password", { exact: true }).fill("long-enough-1");
  await check("the password message clears once it's long enough", errorUnder(page, "password").waitFor({ state: "detached", timeout: T }));
  await check("a password that's long enough gets a tick and no hint", page.waitForFunction(() => !!document.querySelector("#auth-password")?.closest(".field")?.querySelector(".lucide-check") && !document.querySelector("#auth-password-hint"), null, { timeout: T }));
  await shot(page, "1-signup-fixed.png");

  // 4b. A name counts its letters once it's near its limit, says so at the limit, and takes no more.
  const nameField = page.getByLabel("Your name", { exact: true });
  await nameField.fill("x".repeat(30));
  await check("a name near its limit shows how much of it is used", page.getByText("30/40", { exact: true }).waitFor({ timeout: T }));
  await nameField.fill("x".repeat(39));
  await nameField.pressSequentially("y");
  await check("a name at its limit says so", page.getByText("Limit reached", { exact: true }).waitFor({ timeout: T }));
  await nameField.pressSequentially("zz");
  log((await nameField.inputValue()).length === 40, "typing past the limit adds nothing", `${(await nameField.inputValue()).length} characters`);
  await nameField.fill("");

  // 5. Sending an empty form checks everything at once, and the first field with a problem takes focus.
  await page.getByLabel("Your name", { exact: true }).fill("");
  await page.getByLabel("Username", { exact: true }).fill("");
  await page.locator("form button[type=submit]").click();
  // The field that's refused shakes, once, each time it's refused.
  const shook = await page.waitForFunction(() => {
    const f = document.querySelector("#auth-name")?.closest(".field");
    return !!f && getComputedStyle(f).transform !== "none";
  }, null, { timeout: 1500 }).then(() => true, () => false);
  log(shook, "a field refused on sending shakes");
  await check("sending the form flags the empty name", errorUnder(page, "name").waitFor({ timeout: T }));
  const focused = await page.evaluate(() => document.activeElement?.id);
  log(focused === "auth-name", "the first problem takes focus", `focused ${focused}`);
  await shot(page, "2-signup-empty-sent.png");

  // 6. A full account: the recovery code comes back, and can be downloaded as a text file that holds it.
  await page.getByLabel("Your name", { exact: true }).fill(ANA.name);
  await page.getByLabel("Username", { exact: true }).fill(ANA.handle);
  await page.getByLabel("Password", { exact: true }).fill(ANA.pw);
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  // The code is drawn as four groups in a plate whose label is the code with spaces for its dashes.
  const plate = page.locator('div[role="group"][dir="ltr"]').filter({ has: page.locator("li") }).first();
  await plate.waitFor({ timeout: T });
  const codeText = ((await plate.getAttribute("aria-label")) ?? "").trim().replace(/ /g, "-");
  await shot(page, "3-recovery-code.png");
  const download = page.waitForEvent("download", { timeout: T });
  await page.getByRole("button", { name: "Download", exact: true }).click();
  const file = await download;
  const saved = path.join(OUT, "recovery-code.txt");
  await file.saveAs(saved);
  const body = fs.readFileSync(saved, "utf8");
  log(file.suggestedFilename() === "parley-recovery-code.txt" && body.includes(codeText) && body.includes(ANA.handle), "the recovery code downloads as a text file with the code and the username", file.suggestedFilename());
  // Going on is a hold: a click only drains the fill, a short press doesn't count, and holding it goes on to setup.
  const keep = page.getByRole("button", { name: "I’ve saved it", exact: true });
  await keep.click();
  log(await plate.isVisible(), "a click doesn't go on from the recovery code");
  const at = await keep.boundingBox();
  const mid = { x: at.x + at.width / 2, y: at.y + at.height / 2 };
  await page.mouse.move(mid.x, mid.y);
  await page.mouse.down();
  await page.waitForTimeout(400);
  await page.mouse.up();
  log(await plate.isVisible(), "a short press doesn't go on either");
  await page.mouse.move(mid.x, mid.y);
  await page.mouse.down();
  await check("holding it goes on to setup", page.waitForURL("**/setup", { timeout: T }));
  await page.mouse.up().catch(() => {});

  // 7. Sign-in: both links under the form have the same weight.
  const fresh = await newPage();
  await fresh.goto(`${BASE}/welcome`);
  const linkWeights = await fresh.evaluate(() => {
    const links = [...document.querySelectorAll("main button")].filter((b) => /code|forgot/i.test(b.textContent ?? ""));
    return links.map((b) => `${b.textContent}:${getComputedStyle(b).color}`);
  });
  log(linkWeights.length === 2 && new Set(linkWeights.map((l) => l.split(":").pop())).size === 1, "the two links under sign-in share one colour", linkWeights.join(" | "));
  await shot(fresh, "4-signin.png");
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
} finally {
  if (failed) process.exitCode = 1;
  await browser.close();
}
