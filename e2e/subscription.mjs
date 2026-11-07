// Parley Plus, the happy path in a browser: a person opens Settings → Parley Plus, picks yearly, pays on Stripe's page (the
// stand-in in e2e/mock-stripe.mjs), comes back, sees the welcome once, and has the subscription in the database. Also: the
// monthly price, a cancelled payment, and that a second visit doesn't celebrate again. Needs PARLEY_URL, DATABASE_URL, and the
// server and mock started as the README for these tests says (the billing variables, pointed at the stand-in).
import { chromium } from "playwright-core";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const STRIPE = `${process.env.MOCK_URL ?? "http://localhost:3199"}/__stripe`;
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "subscription");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the subscription rows");
const R = Date.now().toString(36).slice(-5);
const PIA = { name: "Pia Plus", handle: `pia${R}`, pw: "plus-pass-1" };
const NO = { name: "Nina Free", handle: `nina${R}`, pw: "plus-pass-2" };
const T = 30000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

async function signUp(page, who) {
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("tab", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

const userIdOf = (handle) => withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle)).id);
const subsOf = (userId) =>
  withDb((db) => db.all("SELECT status, billing_interval, price_id, cancel_at_end, period_end FROM subscriptions WHERE user_id = ? ORDER BY started", userId));
const mockLog = () => fetch(`${STRIPE}/__log`).then((r) => r.json());
await fetch(`${STRIPE}/__reset`, { method: "POST" });

try {
  // ----- Pia: the first purchase -----
  const ctx = await browser.newContext({ locale: "en-US" });
  const page = await ctx.newPage();
  await signUp(page, PIA);
  const piaId = await userIdOf(PIA.handle);

  await page.goto(`${BASE}/settings/plus`);
  await page.getByRole("heading", { name: "Parley Plus", level: 2 }).waitFor({ timeout: T });
  const yearly = page.getByRole("radio", { name: /Yearly/ });
  log((await yearly.getAttribute("aria-checked")) === "true", "yearly is the default plan");
  log(await page.getByText("Save 16%").isVisible(), "the yearly plan shows the saving against twelve months");
  log(await page.getByText(/₹999/).first().isVisible(), "the yearly price is shown in rupees (99900 minor units)");
  await shot(page, "1-plus-panel-yearly.png");

  // Monthly is a real choice: the price changes. The saving badge belongs to the yearly option, so it stays on that option
  // and is never on the monthly one.
  const monthly = page.getByRole("radio", { name: /Monthly/ });
  await monthly.click();
  log(await page.getByText(/₹99\.00 a month|₹99 a month/).first().isVisible(), "the monthly price is shown, not the yearly one");
  log(!/Save \d+%/.test((await monthly.textContent()) ?? ""), "the monthly plan shows no saving");
  await yearly.click();

  await page.getByRole("button", { name: "Continue to payment", exact: true }).click();
  await page.waitForURL(/\/__stripe\/checkout\//, { timeout: T });
  log(page.url().includes("/__stripe/checkout/"), "continue goes to the hosted payment page");

  const created = (await mockLog()).filter((e) => e.path === "/v1/checkout/sessions");
  const last = created.at(-1);
  log(last?.form?.["line_items[0][price]"] === "price_mock_yearly", "the checkout session carries the yearly price the server chose");
  log(last?.form?.mode === "subscription", "the checkout session is a subscription");
  log(last?.form?.["subscription_data[metadata][userId]"] === piaId, "the subscription is tagged with the user it belongs to");
  log(last?.form?.client_reference_id === piaId, "the session is tied to the same user");
  await shot(page, "2-stand-in-checkout.png");

  await page.getByRole("button", { name: "Pay", exact: true }).click();
  const welcome = page.getByRole("dialog", { name: "Welcome to Parley Plus" });
  await welcome.waitFor({ timeout: 30000 });
  log(await welcome.isVisible(), "coming back from payment shows the welcome, once the payment is confirmed");
  log(/\/settings\/plus$/.test(new URL(page.url()).pathname) && !new URL(page.url()).search.includes("checkout"), "the return address is cleaned up after reading it");
  // Let the entrance settle before the picture, so it shows the welcome as a person sees it, not mid-animation.
  await page.waitForTimeout(1500);
  await shot(page, "3-welcome.png");
  // The welcome shows a sample chat in the look: the caption lands last, so wait for it before checking.
  await welcome.getByText(/mine now/).waitFor({ timeout: T });
  log(await welcome.getByText(/Look at this/).isVisible(), "the welcome shows a sample chat in the look");

  await page.getByRole("button", { name: "Done", exact: true }).click();
  await welcome.waitFor({ state: "detached", timeout: T }).catch(() => {});
  log((await page.getByRole("dialog", { name: "Welcome to Parley Plus" }).count()) === 0, "closing the welcome leaves no dialog behind");
  log(await page.getByText("You have Parley Plus").isVisible(), "the panel now shows the active subscription");
  log(await page.getByText(/Renews on/).isVisible(), "the active panel says when it renews");
  await shot(page, "4-active.png");

  // Plus unlocks the looks: a colour set takes effect on the spot, and the choice shows as chosen.
  log(await page.getByRole("heading", { name: "Make it yours", exact: true }).isVisible(), "the active panel offers the looks");
  const tide = page.getByRole("radio", { name: /Tide/ }).first();
  await tide.click();
  await page.waitForTimeout(400);
  log((await page.evaluate(() => document.documentElement.dataset.plusTheme ?? null)) === "tide", "a colour set takes effect at once");
  log((await tide.getAttribute("aria-checked")) === "true", "the chosen colour shows as chosen");
  await shot(page, "4b-looks.png");

  const rows = await subsOf(piaId);
  log(rows.length === 1, "exactly one subscription row for the user", `rows=${rows.length}`);
  log(rows[0]?.status === "active" && rows[0]?.billing_interval === "yearly" && rows[0]?.price_id === "price_mock_yearly", "the stored subscription is active, yearly, on the yearly price", JSON.stringify(rows[0] ?? null));
  log(rows[0]?.cancel_at_end === false, "the subscription is not set to end");

  // A second visit doesn't celebrate again.
  await page.reload();
  await page.getByRole("heading", { name: "Parley Plus", level: 2 }).waitFor({ timeout: T });
  await page.waitForTimeout(800);
  log((await page.getByRole("dialog", { name: "Welcome to Parley Plus" }).count()) === 0, "reloading the page does not celebrate again");
  log((await page.evaluate(() => document.documentElement.dataset.plusTheme ?? null)) === "tide", "the chosen colour set is still there after a reload");

  await ctx.close();

  // ----- Nina: pays, then backs out -----
  const ctx2 = await browser.newContext({ locale: "en-US" });
  const nina = await ctx2.newPage();
  await signUp(nina, NO);
  const ninaId = await userIdOf(NO.handle);
  await nina.goto(`${BASE}/settings/plus?checkout=cancelled`);
  await nina.getByText("Payment was cancelled. Nothing was charged.").waitFor({ timeout: T });
  log(true, "a cancelled payment says nothing was charged");
  log((await nina.getByRole("dialog", { name: "Welcome to Parley Plus" }).count()) === 0, "a cancelled payment shows no welcome");
  log((await subsOf(ninaId)).length === 0, "a cancelled payment creates no subscription");
  await shot(nina, "5-cancelled.png");
  await ctx2.close();
} catch (err) {
  failed += 1;
  console.log(`FAIL unexpected: ${err?.stack ?? err}`);
} finally {
  await browser.close();
}

if (failed) {
  console.log(`${failed} failed — screenshots in ${OUT}`);
  process.exit(1);
}
console.log("subscription checks passed");
