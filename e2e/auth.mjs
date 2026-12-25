// Sign-up and sign-in on the welcome screen. The fields come in the order a person needs them (the optional phone
// number last). A field is checked when it's left, once it has something in it, and a message goes as soon as the
// field is right. Nothing is flagged for a field that was never touched until the form is sent, and the first field
// with a problem takes focus. The recovery code can be downloaded as a text file and is confirmed by holding a button. A field counts its letters near its limit, says how many more it needs, and says nothing more once it's right. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "auth");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANA = { name: `Ana ${R}`, handle: `anaa${R}`, pw: "auth-Pass-1" };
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
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();

  // Creating an account asks one thing a screen (birthday, name, username, password; the phone number only in India).
  const next = () => page.locator("form button[type=submit]").click();
  const onStep = (n) => page.locator(`[role="progressbar"][aria-valuenow="${n}"]`).waitFor({ timeout: T });
  // The answers asked for (the date's calendar has a hidden date field of its own behind its button, left out).
  const inputs = () => page.locator("form input:not([aria-hidden=true]):not([type=file])").evaluateAll((els) => els.map((e) => e.id).join(","));
  // A right answer is shown by nothing being said about it: no hint and no message under it (the fields carry no ticks).
  const settled = (id) => page.waitForFunction((x) => !!document.querySelector(`#auth-${x}`) && !document.querySelector(`#auth-${x}-hint`) && !document.querySelector(`#auth-${x}-error`), id, { timeout: T });

  await check("the question is the screen's heading", page.getByRole("heading", { level: 1, name: "When’s your birthday?", exact: true }).waitFor({ timeout: T }));
  await check("the progress says this is the first of four", page.locator('[role="progressbar"][aria-valuenow="1"][aria-valuemax="4"]').waitFor({ timeout: T }));
  await check("on a computer the answer has the cursor", page.waitForFunction(() => document.activeElement?.id === "auth-birthDate", null, { timeout: T }));
  log(/^auth-birthDate(,auth-birthDate-(day|month|year)){2}$/.test(await inputs()), "the first screen asks for the date of birth alone, in three parts", await inputs());
  // The date is typed part by part with the number pad, each part going on to the next when it is full (this browser is
  // American English, so month first). A month of 4 can only be one figure, so it is taken as 04 and goes on by itself.
  const born = () => page.locator("[role=group][data-value]").getAttribute("data-value");
  const order = await page.locator("[role=group][data-value] input:not([aria-hidden=true])").evaluateAll((els) => els.map((e) => e.getAttribute("autocomplete")).join(" "));
  log(order === "bday-month bday-day bday-year", "the parts are in the browser's own order: month, day, year here", order);
  await page.locator("#auth-birthDate").click();
  await page.keyboard.type("4");
  await check("a month of 4 is taken as 04 and goes on to the day", page.waitForFunction(() => document.activeElement?.getAttribute("autocomplete") === "bday-day" && document.querySelector("#auth-birthDate")?.value === "04", null, { timeout: T }));
  await page.keyboard.type("142015");
  await check("a whole date of someone under 13 is refused as it is typed", errorUnder(page, "birthDate").filter({ hasText: "13" }).waitFor({ timeout: T }));
  log((await born()) === "2015-04-14", "the date is given whole once its three parts are in", await born());
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Backspace");
  await page.keyboard.press("Backspace");
  log((await page.evaluate(() => document.activeElement?.getAttribute("autocomplete"))) === "bday-day", "Backspace in an empty part goes back to the part before");
  log((await born()) === "", "a date with a part missing gives nothing", await born());
  await page.locator("#auth-birthDate").fill("2000-01-01");
  log((await born()) === "2000-01-01", "a whole date filled into one part (pasted, or by the browser) is taken whole", await born());
  await next();
  await check("then the name", onStep(2));
  // 1. The second screen asks for the name.
  log((await inputs()) === "auth-name,auth-lastName", "the second screen asks for the name (with a photo)", await inputs());

  // 2. Nothing is flagged for an answer that hasn't been sent.
  log(!(await hasError(page, "name")), "a field that only has the cursor isn't flagged");

  // 3. A name counts its letters once it's near its limit, says so at the limit, and takes no more.
  const nameField = page.getByLabel("First name", { exact: true });
  await nameField.fill("x".repeat(30));
  await check("a name near its limit shows how much of it is used", page.getByText("30/40", { exact: true }).waitFor({ timeout: T }));
  await nameField.fill("x".repeat(39));
  await nameField.pressSequentially("y");
  await check("a name at its limit says so", page.getByText("Limit reached", { exact: true }).waitFor({ timeout: T }));
  await nameField.pressSequentially("zz");
  log((await nameField.inputValue()).length === 40, "typing past the limit adds nothing", `${(await nameField.inputValue()).length} characters`);

  // 4. Next with no answer: the answer is flagged and shakes, keeps the cursor, and the screen stays.
  await nameField.fill("");
  await next();
  // The field's box (the input or one of the few elements around it) runs the shake.
  const shook = await page.waitForFunction(() => {
    for (let f = document.querySelector("#auth-name"), i = 0; f && i < 4; f = f.parentElement, i++) {
      if (getComputedStyle(f).transform !== "none" || f.getAnimations().some((a) => a.effect?.getKeyframes?.().some((k) => String(k.transform ?? "").includes("translateX")))) return true;
    }
    return false;
  }, null, { timeout: 1500, polling: 16 }).then(() => true, () => false);
  log(shook, "an answer refused on Next shakes");
  await check("Next with no name flags it", errorUnder(page, "name").waitFor({ timeout: T }));
  const focused = await page.evaluate(() => document.activeElement?.id);
  log(focused === "auth-name" && (await inputs()) === "auth-name,auth-lastName", "the answer keeps the cursor and the screen stays", `focused ${focused}`);
  await shot(page, "2-signup-empty-sent.png");
  const [firstName, ...others] = ANA.name.split(" ");
  await nameField.fill(firstName);
  await page.getByLabel("Last name", { exact: true }).fill(others.join(" "));
  await nameField.press("Enter");
  await check("Enter goes on to the username", onStep(3));

  // 5. The username says how many letters it still needs as it is typed, and is checked once the field is left.
  log((await inputs()) === "auth-handle", "the third screen asks for the username alone", await inputs());
  const hint = page.locator("#auth-handle-hint");
  log((await hint.count()) === 0, "nothing is said under an empty username");
  await page.getByLabel("Username", { exact: true }).fill("a");
  await check("a username under 3 characters says how many more it needs", page.waitForFunction(() => document.querySelector("#auth-handle-hint")?.textContent?.includes("2 more"), null, { timeout: T }));
  await page.getByLabel("Username", { exact: true }).fill("ab");
  await page.getByLabel("Username", { exact: true }).blur();
  await check("a username that breaks the rule is flagged when the field is left", errorUnder(page, "handle").waitFor({ timeout: T }));
  await next();
  log((await inputs()) === "auth-handle", "and Next does not go on past it");
  await page.getByLabel("Username", { exact: true }).fill("abc");
  await check("the message goes as soon as the username is right", errorUnder(page, "handle").waitFor({ state: "detached", timeout: T }));
  await page.getByLabel("Username", { exact: true }).fill(ANA.handle);
  await check("a valid username shows no hint and no message", settled("handle"));
  await next();
  await check("then the password", onStep(4));
  log((await inputs()) === "auth-password", "the last screen asks for the password alone", await inputs());
  await page.getByLabel("Password", { exact: true }).fill("short");
  const ticks = () => page.locator("[data-password-checks] li").evaluateAll((els) => els.map((e) => (e.dataset.met === "true" ? "1" : "0")).join(""));
  log((await ticks()) === "0000", "a new password's four rules are listed, none met by a short word", await ticks());
  await page.getByLabel("Password", { exact: true }).fill("Password2024!");
  log((await ticks()) === "1111", "a common one can have all four", await ticks());
  await next();
  await check("and it says it is too common", page.locator("[data-password-easy]").filter({ hasText: "too common" }).waitFor({ timeout: T }));
  log((await inputs()) === "auth-password", "and Next does not go on past it");
  await page.getByLabel("Password", { exact: true }).fill("short");

  // 5b. A password under the minimum is flagged when it's left, and that clears once it's long enough.
  await page.getByLabel("Password", { exact: true }).blur();
  await check("what a short password is missing turns red when the field is left", page.locator("[data-password-checks] li.text-danger").first().waitFor({ timeout: T }));
  await page.getByLabel("Password", { exact: true }).fill("Long-enough-1");
  await check("and none is red once it has them all", page.waitForFunction(() => !document.querySelector("[data-password-checks] li.text-danger, [data-password-easy]"), null, { timeout: T }));
  // The password gets no tick (it would only say "long enough"); its rule line goes once it is met.
  await page.waitForTimeout(150);
  log((await ticks()) === "1111", "a good password ticks all four", await ticks());
  await shot(page, "1-signup-fixed.png");
  // Outside India there is no phone screen. This is the last, and its button makes the account.
  const last = ((await page.locator("form button[type=submit]").innerText()) ?? "").trim();
  log(last === "Create account", "the password is the last screen, and its button makes the account", last);
  await page.getByRole("button", { name: "Back", exact: true }).click();
  await check("Back returns to the screen before, with its answer kept", page.waitForFunction(() => (document.querySelector("#auth-handle")?.value ?? "").length > 0, null, { timeout: T }));
  for (let i = 0; i < 3; i += 1) await page.getByRole("button", { name: "Back", exact: true }).click();
  await check("Back from the first screen is sign in", page.getByRole("button", { name: "Sign in", exact: true }).waitFor({ timeout: T }));
  await page.getByRole("button", { name: "Create account", exact: true }).click();

  // 6. A full account: the recovery code comes back, and can be downloaded as a text file that holds it.
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("First name", { exact: true }).fill(ANA.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(ANA.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(ANA.pw);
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

  // 7. Sign-in: Forgot your password? sits under the password; the other ways in (a passkey, a code from another
  // device) are buttons under Sign in, as wide as it, with their names on them.
  const fresh = await newPage();
  await fresh.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await fresh.goto(`${BASE}/welcome`);
  const ways = await fresh.evaluate(() => {
    const forgot = [...document.querySelectorAll("main button")].find((b) => /forgot/i.test(b.textContent ?? ""));
    const pw = document.getElementById("auth-password")?.getBoundingClientRect();
    const submit = document.querySelector("main form button[type=submit]")?.getBoundingClientRect();
    const code = [...document.querySelectorAll("main button")].find((b) => b.textContent?.trim() === "Link with a code")?.getBoundingClientRect();
    return { forgotUnder: !!forgot && !!pw && forgot.getBoundingClientRect().top >= pw.bottom - 1, codeUnder: !!code && !!submit && code.top >= submit.bottom && Math.abs(code.width - submit.width) < 2 };
  });
  log(ways.forgotUnder && ways.codeUnder, "Forgot sits under the password, and Link with a code under Sign in", JSON.stringify(ways));
  await shot(fresh, "4-signin.png");
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
} finally {
  if (failed) process.exitCode = 1;
  await browser.close();
}
