// Parley Plus, the happy paths in a browser: a person opens Settings → Parley Plus and takes the monthly plan (a subscription),
// pays on Stripe's page (the stand-in in e2e/mock-stripe.mjs), comes back, sees the welcome once, and has the subscription in
// the database. Another person takes the one-time payment, which keeps Plus for good, with no renewal and nothing to manage. A
// third cancels their payment and is charged nothing. Needs PARLEY_URL, DATABASE_URL, and the server and mock started as the
// README for these tests says (the billing variables, pointed at the stand-in).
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
const OM = { name: "Omar Cancel", handle: `omar${R}`, pw: "plus-pass-3" };
const T = 30000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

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

const userIdOf = (handle) => withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle)).id);
const subsOf = (userId) =>
  withDb((db) => db.all("SELECT status, billing_interval, price_id, cancel_at_end, period_end FROM subscriptions WHERE user_id = ? ORDER BY started", userId));
const mockLog = () => fetch(`${STRIPE}/__log`).then((r) => r.json());
const lastSession = async () => (await mockLog()).filter((e) => e.path === "/v1/checkout/sessions").at(-1);
await fetch(`${STRIPE}/__reset`, { method: "POST" });

// Pays on the stand-in's page and waits for the welcome, then closes it.
async function payAndWelcome(page) {
  await page.getByRole("button", { name: "Pay", exact: true }).click();
  const welcome = page.getByRole("dialog", { name: "Welcome to Parley Plus" });
  await welcome.waitFor({ timeout: 30000 });
  return welcome;
}

try {
  // ----- Pia: the monthly plan, a subscription -----
  const ctx = await browser.newContext({ locale: "en-US" });
  const page = await ctx.newPage();
  await signUp(page, PIA);
  const piaId = await userIdOf(PIA.handle);

  await page.goto(`${BASE}/settings/plus`);
  await page.getByRole("heading", { name: "Parley Plus", level: 2 }).waitFor({ timeout: T });
  // As WhatsApp Plus: the stack of what Plus gives at the top, and the way in under it, the free month for an account that
  // never had Plus, its price after the month, and the one-time payment beside it.
  log(await page.locator("[data-plus-deck] [data-front]").isVisible(), "the page opens on the stack of what Plus gives");
  const tryFree = page.getByRole("button", { name: "Try Parley Plus free for 1 month", exact: true }).first();
  log(await tryFree.waitFor({ timeout: T }).then(() => true, () => false), "a new account is offered the first month free");
  // The price comes from the server after the panel opens, so wait for it rather than look once.
  const monthlyPrice = await page.getByText(/then ₹99 a month/).first().waitFor({ timeout: T }).then(() => true, () => false);
  log(monthlyPrice, "the monthly price after the free month is shown in rupees (9900 minor units)");
  log((await page.getByText(/Save \d+%/).count()) === 0, "no plan is advertised with a saving");
  log(await page.getByRole("button", { name: /Or pay ₹499(\.00)? once/ }).isVisible(), "the one-time payment is offered beside it");
  log((await page.locator("[data-plus-perk-row]").count()) >= 10, "every way to make Parley yours is listed, a row each");
  await shot(page, "1-plus-panel-monthly.png");
  // A row opens its drawer, with the same way in.
  await page.locator('[data-plus-perk-row="stickers"]').click();
  const perkSheet = page.locator('[data-plus-perk="stickers"]');
  await perkSheet.waitFor({ timeout: T });
  log(await perkSheet.getByRole("button", { name: "Try Parley Plus free for 1 month" }).isVisible(), "a row opens its drawer, with the free month in it");
  await page.keyboard.press("Escape");
  await perkSheet.waitFor({ state: "detached", timeout: T }).catch(() => {});

  await tryFree.click();
  await page.waitForURL(/\/__stripe\/checkout\//, { timeout: T });
  log(page.url().includes("/__stripe/checkout/"), "the free month goes to the hosted payment page");
  const last = await lastSession();
  log(last?.form?.["subscription_data[trial_period_days]"] === "30", "the subscription starts with thirty free days");
  log(last?.form?.["line_items[0][price]"] === "price_mock_monthly", "the checkout session carries the monthly price the server chose");
  log(last?.form?.mode === "subscription", "the monthly checkout session is a subscription");
  log(last?.form?.["subscription_data[metadata][userId]"] === piaId, "the subscription is tagged with the user it belongs to");
  log(last?.form?.["subscription_data[metadata][app]"] === "parley" && last?.form?.["metadata[app]"] === "parley", "the session and subscription are tagged as Parley's");
  log(last?.form?.client_reference_id === piaId, "the session is tied to the same user");
  await shot(page, "2-stand-in-checkout.png");

  const welcome = await payAndWelcome(page);
  log(await welcome.isVisible(), "coming back from payment shows the welcome, once the payment is confirmed");
  log(/\/settings\/plus$/.test(new URL(page.url()).pathname) && !new URL(page.url()).search.includes("checkout"), "the return address is cleaned up after reading it");
  // Let the entrance settle before the picture, so it shows the welcome as a person sees it, not mid-animation.
  await page.waitForTimeout(1500);
  await shot(page, "3-welcome.png");
  // As WhatsApp's: a picture of what Plus brings, then a page for each of the biggest things, Next through them to Done.
  log(await welcome.getByRole("button", { name: "Next", exact: true }).isVisible(), "the welcome opens on its first page, with Next");
  let pages = 1;
  while (pages < 8 && (await welcome.getByRole("button", { name: "Next", exact: true }).isVisible().catch(() => false))) {
    await welcome.getByRole("button", { name: "Next", exact: true }).click();
    await page.waitForTimeout(650);
    pages += 1;
  }
  log(pages === 5, "the welcome has five pages", `pages=${pages}`);
  await shot(page, "3b-welcome-last.png");

  await welcome.getByRole("button", { name: "Done", exact: true }).click();
  await welcome.waitFor({ state: "detached", timeout: T }).catch(() => {});
  log((await page.getByRole("dialog", { name: "Welcome to Parley Plus" }).count()) === 0, "closing the welcome leaves no dialog behind");
  log(await page.getByText("You have Parley Plus").isVisible(), "the panel now shows the active subscription");
  log(await page.getByText(/Renews on/).isVisible(), "the active monthly panel says when it renews");
  log(await page.getByRole("button", { name: "Manage subscription", exact: true }).isVisible(), "a monthly subscriber can manage the subscription");
  await shot(page, "4-active.png");

  // Plus unlocks the app's colours. On a computer they open as a page in Settings' own pane: a set takes effect on the spot, and
  // the choice shows as chosen.
  await page.locator('[data-plus-perk-row="colours"]').click();
  await page.waitForURL("**/settings/plus-colour", { timeout: T });
  log(await page.getByRole("radio", { name: /Tide/ }).first().waitFor({ timeout: T }).then(() => true, () => false), "the app's colours open");
  const tide = page.getByRole("radio", { name: /Tide/ }).first();
  await tide.click();
  await page.waitForTimeout(400);
  log((await page.evaluate(() => document.documentElement.dataset.plusTheme ?? null)) === "tide", "a colour set takes effect at once");
  log((await tide.getAttribute("aria-checked")) === "true", "the chosen colour shows as chosen");
  await shot(page, "4b-colours.png");
  await page.goBack();
  await page.waitForURL("**/settings/plus", { timeout: T });

  const rows = await subsOf(piaId);
  log(rows.length === 1, "exactly one subscription row for the user", `rows=${rows.length}`);
  log(rows[0]?.status === "active" && rows[0]?.billing_interval === "monthly" && rows[0]?.price_id === "price_mock_monthly", "the stored subscription is active, monthly, on the monthly price", JSON.stringify(rows[0] ?? null));
  log(rows[0]?.cancel_at_end === false, "the subscription is not set to end");

  // No gift in the title row: what Plus gives is the page itself, and the plan is at its end.
  log((await page.getByRole("button", { name: "What you have", exact: true }).count()) === 0, "there is no gift key over the page");
  log(await page.locator("[data-plus-renewal]").getByText("Monthly", { exact: true }).isVisible(), "the page ends on the plan");

  // Cancelling, from the end of the page: it asks, then the subscription runs to the end of its period and says so.
  await page.getByRole("button", { name: "Cancel subscription", exact: true }).click();
  const ask = page.getByRole("dialog", { name: "Cancel Parley Plus?" }).or(page.getByRole("alertdialog", { name: "Cancel Parley Plus?" }));
  await ask.waitFor({ timeout: T });
  log(await ask.getByText(/stays on until/).isVisible(), "cancelling asks first, saying Plus stays on until the period ends");
  await ask.getByRole("button", { name: "Cancel subscription", exact: true }).click();
  await page.getByText(/Ends on/).waitFor({ timeout: T }).then(
    () => log(true, "after cancelling, the panel says when Plus ends"),
    (e) => log(false, "after cancelling, the panel says when Plus ends", e.message.split("\n")[0]),
  );
  log((await subsOf(piaId))[0]?.cancel_at_end === true, "the subscription is set to end at the period's end");
  log(await page.getByText("You have Parley Plus").isVisible(), "and Plus stays on until then");
  await shot(page, "4d-cancelled.png");
  // (The question's sheet, which has a Keep of its own, has gone.)
  await ask.waitFor({ state: "detached", timeout: T }).catch(() => {});
  await page.getByRole("button", { name: "Keep Parley Plus", exact: true }).click();
  await page.getByText(/Renews on/).waitFor({ timeout: T }).then(
    () => log(true, "keeping it after all sets it renewing again"),
    (e) => log(false, "keeping it after all sets it renewing again", e.message.split("\n")[0]),
  );
  log((await subsOf(piaId))[0]?.cancel_at_end === false, "the subscription is no longer set to end");

  // A second visit doesn't celebrate again.
  await page.reload();
  await page.getByRole("heading", { name: "Parley Plus", level: 2 }).waitFor({ timeout: T });
  await page.waitForTimeout(800);
  log((await page.getByRole("dialog", { name: "Welcome to Parley Plus" }).count()) === 0, "reloading the page does not celebrate again");
  log((await page.evaluate(() => document.documentElement.dataset.plusTheme ?? null)) === "tide", "the chosen colour set is still there after a reload");
  await ctx.close();

  // ----- Nina: the one-time payment, which keeps Plus for good -----
  const ctx2 = await browser.newContext({ locale: "en-US" });
  const nina = await ctx2.newPage();
  await signUp(nina, NO);
  const ninaId = await userIdOf(NO.handle);
  await nina.goto(`${BASE}/settings/plus`);
  await nina.getByRole("heading", { name: "Parley Plus", level: 2 }).waitFor({ timeout: T });
  await nina.getByRole("button", { name: /Or pay ₹499(\.00)? once/ }).click();
  await nina.waitForURL(/\/__stripe\/checkout\//, { timeout: T });
  const onceSession = await lastSession();
  log(onceSession?.form?.["line_items[0][price]"] === "price_mock_once" && onceSession?.form?.mode === "payment", "a one-time payment is a payment session on the one-time price");
  log(onceSession?.form?.["subscription_data[metadata][userId]"] === undefined, "a one-time payment attaches no subscription");
  log(onceSession?.form?.client_reference_id === ninaId, "the one-time session is tied to the same user");

  const ninaWelcome = await payAndWelcome(nina);
  // The cross closes it from any page.
  await ninaWelcome.getByRole("button", { name: "Close", exact: true }).click();
  await ninaWelcome.waitFor({ state: "detached", timeout: T }).catch(() => {});
  log(await nina.getByText("Thank you for supporting Parley.", { exact: true }).isVisible(), "a one-time supporter is thanked, and nothing more");
  log((await nina.getByText(/Renews on|Ends on/).count()) === 0, "a one-time supporter has no renewal or end date");
  log((await nina.getByRole("button", { name: "Manage subscription", exact: true }).count()) === 0, "there is nothing to manage for a one-time supporter");
  log((await nina.getByRole("button", { name: "Cancel subscription", exact: true }).count()) === 0, "and nothing to cancel");
  await shot(nina, "4c-one-time.png");
  const ninaRows = await subsOf(ninaId);
  log(ninaRows.length === 1 && ninaRows[0]?.status === "active" && ninaRows[0]?.billing_interval === "once" && ninaRows[0]?.price_id === "price_mock_once", "the stored one-time payment is active, one time, on the one-time price", JSON.stringify(ninaRows[0] ?? null));
  log(Number(ninaRows[0]?.period_end) >= Date.UTC(9000, 0, 1), "the one-time payment keeps Plus far into the future");
  await ctx2.close();

  // ----- Omar: backs out of the payment -----
  const ctx3 = await browser.newContext({ locale: "en-US" });
  const omar = await ctx3.newPage();
  await signUp(omar, OM);
  const omarId = await userIdOf(OM.handle);
  await omar.goto(`${BASE}/settings/plus?checkout=cancelled`);
  log(await omar.getByText("Payment was cancelled. Nothing was charged.").isVisible({ timeout: T }).catch(() => false), "a cancelled payment says nothing was charged");
  log((await omar.getByRole("dialog", { name: "Welcome to Parley Plus" }).count()) === 0, "a cancelled payment shows no welcome");
  log((await subsOf(omarId)).length === 0, "a cancelled payment creates no subscription");
  await shot(omar, "5-cancelled.png");
  await ctx3.close();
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
