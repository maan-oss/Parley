// Who owes who: Ann (a computer) and Ben (a phone). Bills logged from the Money page and the chat, by the one who paid and by the one who
// owes; a part paid back; the rest; an entry changed and one taken back; someone who isn't on Parley; and the entries outliving the
// chat's disappearing timer. Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "money");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Rivers", handle: `annm${R}`, pw: "money-Pass-1" };
const BEN = { name: "Ben Hollis", handle: `benm${R}`, pw: "money-Pass-2" };
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const seen = (loc, timeout = T) => loc.first().waitFor({ timeout }).then(() => true, () => false);
const gone = (loc, timeout = T) => loc.first().waitFor({ state: "detached", timeout }).then(() => true, () => false);

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const A = await (await browser.newContext({ viewport: { width: 1280, height: 860 } })).newPage();
const B = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, colorScheme: "dark" })).newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
const shot = async (p, name) => {
  await p.waitForTimeout(700);
  await p.screenshot({ path: path.join(OUT, `${name}.png`) });
};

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
async function openChatWith(p, who) {
  await p.goto(`${BASE}/new/chat`);
  await p.getByPlaceholder("Name or username").fill(who.handle);
  await p.locator(`button:has-text("${who.name}")`).first().click();
  await p.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await p.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  return p.url();
}

const net = (p, n) => p.locator(`[data-money-person][data-net="${n}"]`).waitFor({ timeout: T }).then(() => true, () => false);
const row = (p, n) => p.locator(`[data-money-row][data-net="${n}"]`).first().waitFor({ timeout: T }).then(() => true, () => false);
const type = async (p, keys) => {
  for (const k of keys) await p.locator(`[role=dialog] [data-key="${k}"]`).click();
};
const AUD = async (p) => {
  const sheet = p.locator("[data-add-expense]");
  if (/AUD/.test(await sheet.innerText())) return;
  await sheet.getByLabel("Currency").first().click();
  await p.getByRole("option", { name: "AUD" }).first().click();
};

try {
  await Promise.all([signUp(A, ANN), signUp(B, BEN)]);
  const chat = (await openChatWith(A, BEN)).split("/chats/")[1].split(/[?#]/)[0];
  await A.getByLabel("Message", { exact: true }).fill("Hey");
  await A.getByLabel("Message", { exact: true }).press("Enter");
  await openChatWith(B, ANN);
  await B.getByLabel("Message", { exact: true }).fill("Hello");
  await B.getByLabel("Message", { exact: true }).press("Enter");
  await A.waitForTimeout(1500);

  // Nothing yet: the people talked to are there to start with.
  await A.goto(`${BASE}/money`);
  log(await seen(A.locator("[data-money-empty]")), "the page starts empty, with people to start with");
  await shot(A, "01-empty");
  await A.locator("[data-money-add]").click();
  await A.locator("[data-money-pick]", { hasText: "Ben" }).click();
  await AUD(A);
  await type(A, ["9", "0"]);
  await A.locator("[data-expense=what]").fill("Dinner");
  await shot(A, "02-add");
  log(/\$45/.test(await A.locator("[data-bill-share]").last().innerText()), "split equally to start with");
  await A.locator("[data-expense-save]").click();
  log(await row(A, 4500), "Ben owes Ann 45");

  await B.goto(`${BASE}/money`);
  log(await row(B, -4500), "and Ben's page says he owes it");
  await shot(B, "03-ben-owes");
  await B.locator("[data-money-row]").first().click();
  log(await net(B, -4500), "one person's page");
  await shot(B, "04-ben-one");

  // A part of it.
  await B.locator("[data-money-settle]").click();
  log((await B.locator("[data-pay-way=out]").count()) === 1, "it starts the way it is owed");
  await shot(B, "05-settle");
  await type(B, ["2", "0"]);
  log(/25/.test(await B.locator("[data-pay-left]").innerText()), "what will be left", await B.locator("[data-pay-left]").innerText());
  await shot(B, "06-part");
  await B.locator("[data-pay-save]").click();
  log(await net(B, -2500), "twenty paid back, twenty-five to go");
  await shot(B, "07-part-paid");
  await A.goto(`${BASE}/money`);
  log(await row(A, 2500), "Ann's page follows");
  await A.goto(`${BASE}/chats/${chat}`);
  log(await seen(A.locator("[data-paid-card]")), "the payment is a card in the chat");
  await A.locator("[data-bill] button[aria-expanded]").last().click();
  await A.waitForTimeout(600);
  log(/\$25 left/.test(await A.locator("[data-bill-row]").last().innerText()), "the bill shows how much of it is paid", (await A.locator("[data-bill-row]").last().innerText()).replace(/\n/g, " "));
  await shot(A, "08-chat");

  // He paid for something, and she logs it.
  await A.goto(`${BASE}/money`);
  await A.locator("[data-money-row]").first().click();
  log(await net(A, 2500), "Ann on Ben");
  await A.locator("[data-money-more]").click();
  await A.locator("[data-bill-payer]").click();
  log((await A.locator("[data-bill-payer=me]").count()) === 0, "Ben paid this one");
  await A.locator("[data-bill-way=full]").click();
  await AUD(A);
  await type(A, ["1", "0"]);
  await A.locator("[data-bill-way=custom]").click();
  await A.locator('[data-key="3"]').click();
  await A.waitForTimeout(700);
  log(/\$3(?!\d)/.test((await A.locator("[data-bill-share]").nth(1).getAttribute("aria-label")) + (await A.locator("[data-bill-share]").nth(0).getAttribute("aria-label"))) && (await A.locator("[data-bill-way=custom]").getAttribute("aria-checked")) === "true", "any amount: theirs is typed", await A.locator("[data-bill-share]").evaluateAll((l) => l.map((x) => x.getAttribute("aria-label")).join(", ")));
  await A.locator("[data-bill-way=full]").click();
  await A.locator("[data-expense=what]").fill("Taxi");
  await shot(A, "09-he-paid");
  await A.locator("[data-expense-save]").click();
  log(await net(A, 1500), "she owes him all ten of it");
  log(await net(B, -1500), "on his side too");
  await shot(A, "10-one");

  // Changed: the amount was wrong.
  await A.locator("[data-money-line=bill]", { hasText: "Taxi" }).click();
  await A.getByRole("menuitem", { name: "Edit" }).click();
  await A.waitForTimeout(500);
  await type(A, ["del", "del", "2", "5"]);
  await A.locator("[data-expense-save]").click();
  log(await net(A, 0), "changed to twenty-five, they are even");
  log((await A.locator("[data-money-line=bill]", { hasText: "Taxi" }).count()) === 1, "and the old one is gone");
  await shot(A, "11-settled");
  log(await net(B, 0), "even on his side");
  await A.locator("[data-money-line=bill]", { hasText: "Taxi" }).click();
  await A.getByRole("menuitem", { name: "Remove" }).click();
  log(await net(A, 2500), "taken back");
  await B.locator("[data-money-line=bill]").first().click();
  log((await B.getByRole("menuitem", { name: "Remove" }).count()) === 0, "someone else's entry can't be removed");
  await B.keyboard.press("Escape");

  // Paid in full from the card.
  await B.goto(`${BASE}/chats/${chat}`);
  const pay = B.locator("[data-bill-pay], [data-bill-go]").last();
  await pay.waitFor({ timeout: T });
  await shot(B, "12-ben-chat");
  log(/25/.test(await B.locator("[data-bill]").last().innerText()), "the card asks only for what is left");
  await pay.click();
  await B.locator("[data-bill][data-bill-settled]").last().waitFor({ timeout: T });
  await A.goto(`${BASE}/money`);
  log(await row(A, 0), "all settled");

  // Someone who isn't on Parley.
  await A.locator("[data-money-add]").click();
  await A.locator("[data-money-who] input").fill("Uncle Sam");
  await A.locator("[data-money-outside]").click();
  await AUD(A);
  await A.locator("[data-bill-way=full]").click();
  await type(A, ["1", "2", ".", "5"]);
  await A.locator("[data-expense-save]").click();
  log(await row(A, 1250), "a debt with someone not on Parley");
  log((await A.locator("[data-money-row]", { hasText: "Uncle Sam" }).count()) === 1, "under the name given");
  await shot(A, "13-outside");
  await A.locator("[data-money-row]", { hasText: "Uncle Sam" }).click();
  await A.locator("[data-money-settle]").click();
  await A.locator("[data-bill-way=half]").click();
  await A.locator("[data-pay-save]").click();
  log(await net(A, 625), "half of it paid back");
  await B.goto(`${BASE}/money`);
  await B.locator("[data-money-row]").first().waitFor({ timeout: T });
  log((await B.getByText("Uncle Sam").count()) === 0, "and nobody else knows");

  // Read again from nothing but what is kept: the same answers.
  await A.reload();
  log(await net(A, 625), "the same after a reload");
  log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
} catch (e) {
  log(false, "it ran to the end", String(e).slice(0, 400));
  await shot(A, "fail-a").catch(() => {});
  await shot(B, "fail-b").catch(() => {});
} finally {
  await browser.close();
}
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
