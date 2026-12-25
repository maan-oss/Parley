// An automated accessibility pass (axe-core, WCAG 2.0 and 2.1 A and AA) over the screens a person meets first: the welcome
// screen in both tabs, the first setup screen, the chat list and settings. The check fails on any serious or critical
// violation. Moderate and minor ones are printed for a look but do not fail the run. Automated checks find only part of
// what a screen reader or keyboard user meets, so this is a floor, not a sign-off (HANDOFF section 2.5 keeps the rest).
//   node e2e/a11y-axe.mjs     (PARLEY_URL, DATABASE_URL and CHROME_PATH from the test environment)
import { chromium } from "playwright-core";
import { createRequire } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const require = createRequire(import.meta.url);
const AXE = require.resolve("axe-core/axe.min.js");
const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "a11y-axe");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 20000;
const TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];
const BLOCKING = new Set(["serious", "critical"]);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// Runs axe on the page as it is now, after its entrance animations have settled, and checks the blocking impacts.
async function audit(page, label) {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(1200);
  await page.addScriptTag({ path: AXE });
  // TAGS is passed in: the function below runs in the page, where this file's constants don't exist.
  const result = await page.evaluate((tags) => window.axe.run(document, { runOnly: { type: "tag", values: tags } }).then((r) => ({
    violations: r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map((n) => `${n.target.join(" ")} ${n.html.slice(0, 240)}`).slice(0, 4) })),
    incomplete: r.incomplete.length,
  })), TAGS);
  const blocking = result.violations.filter((v) => BLOCKING.has(v.impact));
  const minor = result.violations.filter((v) => !BLOCKING.has(v.impact));
  for (const v of minor) console.log(`      note ${v.impact} ${v.id}: ${v.help} (${v.nodes.join(" | ")})`);
  for (const v of blocking) console.log(`      ${v.impact} ${v.id}: ${v.help} (${v.nodes.join(" | ")})`);
  log(blocking.length === 0, `${label}: no serious or critical accessibility violations`, blocking.length ? blocking.map((v) => v.id).join(", ") : `${result.violations.length} minor or moderate note(s), ${result.incomplete} to check by hand`);
}

async function createAccount(page, who) {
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
  await page.locator("[role=group]:has(> ol)").first().waitFor({ timeout: T });
  const saved = page.getByRole("button", { name: "I’ve saved it", exact: true });
  await saved.focus();
  await page.keyboard.press("Enter");
  await page.waitForURL((u) => !u.pathname.startsWith("/welcome"), { timeout: T });
}

const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const desk = await browser.newContext({ viewport: { width: 1280, height: 800 } });
try {
  // The welcome screen, phone and computer, in both tabs.
  const welcome = await context.newPage();
  await welcome.goto(`${BASE}/welcome`, { waitUntil: "domcontentloaded" });
  await audit(welcome, "welcome, sign in (phone)");
  await welcome.getByRole("button", { name: "Create account", exact: true }).click();
  await audit(welcome, "welcome, create account (phone)");
  await welcome.close();
  const wideWelcome = await desk.newPage();
  await wideWelcome.goto(`${BASE}/welcome`, { waitUntil: "domcontentloaded" });
  await audit(wideWelcome, "welcome, sign in (computer)");
  await wideWelcome.close();

  // A signed-in account: where it lands, the chat list and settings.
  const WHO = { name: "Access Check", handle: `ax${R}`, pw: "access-Pass-1" };
  const page = await context.newPage();
  await createAccount(page, WHO);
  await audit(page, `after sign-up, ${new URL(page.url()).pathname} (phone)`);
  await page.goto(`${BASE}/chats`, { waitUntil: "domcontentloaded" });
  await audit(page, "chat list (phone)");
  await page.goto(`${BASE}/settings`, { waitUntil: "domcontentloaded" });
  await audit(page, "settings (phone)");
  await page.close();
} catch (e) {
  log(false, "the accessibility checks ran", e.message.split("\n")[0]);
} finally {
  await context.close();
  await desk.close();
  await browser.close();
}

console.log(failed ? `${failed} check(s) failed` : "all passed");
process.exitCode = failed ? 1 : 0;
