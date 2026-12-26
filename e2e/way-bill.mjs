// Two things a chat turns into cards (way-card.tsx, bill-card.tsx). "How far away are you?" offers Share ETA under it; tapped, the card
// shows to its owner only, and the key sends it as a live share that stops on arrival. A bill split in a group: each share marked paid
// is counted on everyone's card, the pile opens when everyone has, and nobody can mark somebody else's but whoever sent the bill.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { withDb } from "./support/db.mjs";
import { storedFinds } from "./support/stored.mjs";
import { asksHowFar } from "../lib/how-far.ts";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = path.join(os.tmpdir(), "parley-e2e", "way-bill");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const who = (first, h) => ({ name: first, handle: `${h}${R}`, pw: "trip-Pass-1" });
const [ADA, BEN, CAM] = [who("Ada Trip", "adaw"), who("Ben Wait", "benx"), who("Cam Lane", "camy")];
const T = 30_000;
const START = { latitude: 12.9352, longitude: 77.6245 };
let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));

for (const s of ["How far away are you?", "how far r u", "where are you", "wya", "ETA?", "are you close?", "when will you be here?", "kaha ho", "kitni der", "kya che", "tu es où ?", "wo bist du", "¿Dónde estás?", "你到哪了", "وينك انت".replace("وينك", "وين")]) log(asksHowFar(s), `reads "${s}" as asking`);
for (const s of ["Where are you from?", "I know where he is", "how far is the moon", "That was close", "The beta is out", "See you there", "Where are you going for lunch"]) log(!asksHowFar(s), `leaves "${s}" alone`);

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, permissions: ["geolocation"], geolocation: START };
const pages = [];
const errors = [];
for (const [i, opts] of [phone, phone, { viewport: { width: 1280, height: 820 } }].entries()) {
  const p = await (await browser.newContext(opts)).newPage();
  p.on("pageerror", (e) => errors.push(`${"ABC"[i]}: ${e.message}`));
  pages.push(p);
}
const [A, B, C] = pages;
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) }).catch(() => {});
const composer = (page) => page.getByLabel("Message", { exact: true });
async function say(page, text) {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await page.locator("[data-bubble-face]", { hasText: text }).last().waitFor({ timeout: T });
}
async function signUp(page, w) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("First name", { exact: true }).fill(w.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(w.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(w.pw);
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
  for (let i = 0; i < 150; i++) {
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", w.handle)).n);
    if (n >= 1) return;
    await page.waitForTimeout(200);
  }
}
async function attach(page, label) {
  const item = page.getByRole("button", { name: label, exact: true });
  for (let i = 0; i < 6; i++) {
    await page.getByRole("button", { name: "Attach", exact: true }).click();
    if (!(await item.waitFor({ timeout: 700 }).then(() => true, () => false))) await page.locator("[data-attach=more]").click({ timeout: 800 }).catch(() => {});
    if (await item.waitFor({ timeout: 1500 }).then(() => true, () => false)) break;
  }
  await item.click();
}
const paidOn = (page, n) => page.locator(`[data-bill][data-bill-paid="${n}"]`).last().waitFor({ timeout: T });

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CAM);

  // ===== Share ETA =====
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(A).waitFor({ timeout: T });
  await B.goto(A.url().split("?")[0]);
  await composer(B).waitFor({ timeout: T });
  await say(A, "Meet at the Indiranagar?");
  await B.locator("[data-bubble-face]", { hasText: "Meet at" }).last().waitFor({ timeout: T });
  log((await B.locator("[data-eta-share]").count()) === 0, "nothing is offered under an ordinary message");
  await say(B, "On my way!");
  await say(A, "How far away are you?");
  const offer = B.locator("[data-eta-offer]");
  await check("Share ETA comes up under the question", offer.waitFor({ timeout: T }));
  log((await A.locator("[data-eta-share]").count()) === 0, "but not for the one who asked");
  await B.waitForTimeout(700);
  await shot(B, "01-offer");
  await offer.click();
  await check("it opens into the card, for Ben only", B.locator("[data-eta-share]").getByText("Only you", { exact: true }).waitFor({ timeout: T }));
  await B.waitForTimeout(350);
  await shot(B, "02-only-you-drawing");
  await B.waitForTimeout(2500);
  await shot(B, "03-only-you");
  log((await A.locator("[data-live-location]").count()) === 0, "nothing has gone to Ada yet");
  await B.locator("[data-eta-cancel]").click();
  await check("the cross takes it back to the offer", offer.waitFor({ timeout: T }));
  await offer.click();
  await B.locator("[data-eta-go]").click({ timeout: T });
  const live = A.locator("[data-live-location]").last();
  await check("Ada gets the live card", live.waitFor({ timeout: T }));
  await check("with where he is going", live.getByText(/km to Indiranagar$/).waitFor({ timeout: T }));
  const eta = Number(await live.locator("[data-eta]").getAttribute("data-eta"));
  log(eta >= 8 && eta <= 15 && (await live.locator("[data-eta-rough]").count()) === 1, "and about how long he needs, marked as a guess", String(eta));
  log((await B.locator("[data-eta-share]").count()) === 0, "the offer is gone once it is answered");
  await A.waitForTimeout(2500);
  log((await live.locator("xpath=ancestor::*[@data-bubble-face]").getByText("How far away are you?").count()) === 0, "with no quote over it");
  await shot(A, "04-live-other");
  await shot(B, "05-live-own");
  const card = await live.locator("[data-way-card]").boundingBox();
  log(card.width > 250 && Math.abs(card.height - 204) < 1, "the card fills its bubble", JSON.stringify(card));
  await B.getByRole("button", { name: "Stop sharing", exact: true }).click();
  await check("stopping it says so on her side", live.getByText("Live location ended", { exact: true }).waitFor({ timeout: T }));
  await A.waitForTimeout(900);
  await shot(A, "06-ended");

  // ===== A bill in a group =====
  await A.goto(`${BASE}/new/group`);
  for (const w of [BEN, CAM]) {
    await A.getByPlaceholder("Search people").fill(w.handle);
    await A.getByText(w.name, { exact: false }).first().click();
  }
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill("Dinner crew");
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(A).waitFor({ timeout: T });
  for (const p of [B, C]) {
    await p.goto(A.url().split("?")[0]);
    // Someone outside their contacts made it: looked at first, then kept.
    const stay = p.getByRole("button", { name: "Stay", exact: true });
    await composer(p).or(stay).first().waitFor({ timeout: T });
    if (await stay.count()) await stay.click();
    await composer(p).waitFor({ timeout: T });
  }
  await attach(A, "Split a bill");
  const sheet = A.getByRole("dialog", { name: "Split a bill" });
  await sheet.waitFor({ timeout: T });
  log((await sheet.locator("[data-bill-person][aria-pressed=true]").count()) === 2, "everyone in a small group starts in it");
  for (const k of ["1", "2", "9"]) await sheet.locator(`[data-key="${k}"]`).click();
  await sheet.locator("[data-expense=what]").fill("Dinner");
  await sheet.locator("[data-expense=pay]").fill("paypal.me/adabills");
  await A.waitForTimeout(700);
  await shot(A, "10-sheet");
  await sheet.locator("[data-expense-save]").click();
  const billC = C.locator("[data-bill]").last();
  await check("the bill reaches the others", billC.waitFor({ timeout: T }));
  await check("showing the total first", billC.getByText("Total", { exact: true }).waitFor({ timeout: 3000 }));
  await C.waitForTimeout(150);
  await shot(C, "11-total");
  await C.waitForTimeout(2600);
  log(/43/.test(await billC.innerText()), "then what each one owes");
  await shot(C, "12-each");
  await shot(A, "13-own-bill");
  log((await A.locator("[data-bill-pay]").count()) === 0, "whoever paid it owes nothing");
  // Pay goes to Ada's own page with the amount filled in, and the key then asks if it's done.
  log(/You owe Ada/.test(await billC.innerText()), "it says who is owed");
  await C.evaluate(() => (window.open = (u) => ((window.__went = u), null)));
  await billC.locator("[data-bill-go]").click();
  log(/^https:\/\/paypal\.me\/adabills\/43\.00[A-Z]{3}$/.test(await C.evaluate(() => window.__went)), "pay opens her page with the amount", await C.evaluate(() => window.__went));
  await billC.locator("[data-bill-pay]").waitFor({ timeout: T });
  await C.waitForTimeout(500);
  await shot(C, "12b-went");
  await billC.locator("[data-bill-pay]").click();
  await check("Cam's share is counted on Ada's card", paidOn(A, 1));
  await check("and on Ben's", paidOn(B, 1));
  log((await C.locator("[data-bill-pay]").count()) === 0, "he isn't asked again");
  // Marked by mistake: he takes it back, and marks it again.
  await billC.locator("button[aria-expanded]").click();
  await C.waitForTimeout(500);
  await shot(C, "13b-open");
  await billC.locator("[data-bill-undo]").click();
  await check("taken back, it is owed again", Promise.all([billC.locator("[data-bill-pay]").waitFor({ timeout: T }), paidOn(A, 0)]));
  await billC.locator("[data-bill-pay]").click();
  await check("and paid again", paidOn(A, 1));
  await A.waitForTimeout(900);
  await shot(A, "14-one-paid");
  await shot(B, "15-ben");
  // Ada was handed cash: she marks Ben's herself.
  await A.locator("[data-bill] button[aria-expanded]").last().click();
  await A.waitForTimeout(600);
  await shot(A, "16-spread");
  log((await B.locator("[data-bill-mark]").count()) === 0, "only whoever sent it can mark someone else's");
  await A.locator("[data-bill-mark]").last().click();
  await check("everyone has paid, on every card", Promise.all([A, B, C].map((p) => p.locator("[data-bill][data-bill-settled]").last().waitFor({ timeout: T }))));
  await check("and it says so", billC.getByText("All settled", { exact: true }).waitFor({ timeout: T }));
  await A.waitForTimeout(1200);
  await shot(A, "17-settled");
  await shot(C, "18-settled-computer");
  // One without a name, where Ben's part is set by hand: what is left is shared by the rest.
  await attach(A, "Split a bill");
  await sheet.waitFor({ timeout: T });
  log((await sheet.locator("[data-expense=pay]").inputValue()) === "paypal.me/adabills", "how to be paid is kept for next time");
  for (const k of ["9", "0"]) await sheet.locator(`[data-key="${k}"]`).click();
  await sheet.getByRole("button", { name: /^Ben .*30/ }).click();
  for (const k of ["5", "0"]) await sheet.locator(`[data-key="${k}"]`).click();
  await A.waitForTimeout(900);
  await shot(A, "19-uneven");
  log(/20/.test(await sheet.getByRole("button", { name: /^Cam .*20/ }).innerText()), "the rest share what is left");
  await sheet.locator("[data-expense-save]").click();
  await check("Ben owes what was set", B.locator("[data-bill]").last().getByText(/You owe Ada/).waitFor({ timeout: T }));
  await B.waitForTimeout(700);
  log(/50/.test(await B.locator("[data-bill]").last().innerText()), "fifty", await B.locator("[data-bill]").last().innerText());
  await shot(B, "20-uneven-ben");
  const kept = [...(await storedFinds(["adabills", "Dinner: ", "paid $43", "billPaid", '"cents"', "12.9352", "77.6245"], []))];
  log(kept.length === 0, "the server holds none of it in the clear", kept.join(", "));
} catch (e) {
  log(false, "the run", String(e?.message ?? e).split("\n")[0]);
  for (const [i, p] of pages.entries()) await shot(p, `fail-${"ABC"[i]}`);
}
log(errors.length === 0, "no page errors", errors.join(" | ").slice(0, 300));
await browser.close();
console.log(failures ? `WAY-BILL ${failures} FAILED` : "WAY-BILL PASS");
process.exit(failures ? 1 : 0);
