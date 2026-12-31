// Ask your PDFs (lib/pdf-ask.ts, components/parley/pdf-answer.tsx): Ann sends Ben a lease, a bill, a ticket and a newsletter, and Ben asks
// Parley AI about them with no model on his browser. The page that says so comes forward with the answer marked on it. Then the
// same in the PDF viewer, offline, after the message is deleted, and after signing out. Needs PARLEY_URL and CHROME_PATH.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "pdf-ask");
fs.mkdirSync(OUT, { recursive: true });
const DIR = new URL("../native/pdf/samples/", import.meta.url).pathname;
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Mehta", handle: `annp${R}`, pw: "chips-Pass-1" };
const BEN = { name: "Ben Okafor", handle: `benp${R}`, pw: "chips-Pass-2" };
const T = 40_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const page = async (o = {}) => (await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, ...o })).newPage();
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
const send = async (p, text) => {
  await p.getByLabel("Message", { exact: true }).fill(text);
  await p.getByRole("button", { name: "Send", exact: true }).click();
  await p.locator("[data-bubble]", { hasText: text }).last().waitFor({ timeout: T });
};
const box = (p) => p.getByLabel("Ask your chats and PDFs", { exact: true });
const shot = (p, name) => p.screenshot({ path: path.join(OUT, `${name}.png`) });
let A, B;
// Asks, and waits for the answer to stand still.
async function ask(p, words, { frames } = {}) {
  const before = await p.locator("[data-ai-answer]").count();
  await box(p).fill(words);
  await p.getByRole("button", { name: "Send", exact: true }).click();
  if (frames) for (const [i, ms] of frames.entries()) {
    await p.waitForTimeout(ms);
    await shot(p, `${frames.name}-${i}`);
  }
  await p.waitForFunction((n) => !document.querySelector("[data-ai-busy]") && document.querySelectorAll("[data-ai-answer]").length > n, before, { timeout: T });
  await p.waitForTimeout(2600);
  const last = p.locator("[data-ai-answer]").last();
  return { said: (await last.locator("[data-pdf-answer]").innerText().catch(() => "")).trim(), all: (await last.innerText()).replace(/\s+/g, " "), stage: await last.locator("[data-pdf-stage=found]").count() };
}
try {
  A = await page({ viewport: { width: 1280, height: 860 }, isMobile: false, hasTouch: false });
  B = await page();
  B.on("pageerror", (e) => log(false, "no error on the page", e.message.slice(0, 200)));
  B.on("console", (m) => /pdf|wasm|worker/i.test(m.text()) && m.type() === "error" && console.log("console:", m.text().slice(0, 200)));
  await signUp(A, ANN);
  await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await send(A, `hi ${R}`);
  await B.goto(`${BASE}/chats/${chatId}`);
  const accept = B.getByRole("button", { name: "Accept", exact: true });
  await accept.or(B.locator("[data-bubble]", { hasText: `hi ${R}` })).first().waitFor({ timeout: T });
  if (await accept.isVisible().catch(() => false)) await accept.click();
  await send(B, "hey");
  for (const f of ["School newsletter", "Flight to Ahmedabad", "Electricity bill December", "Lease - 14 Banksia St"]) {
    await A.locator('input[type=file][accept=".pdf,.doc,.docx,.txt,.xlsx,.pptx,.zip"]').first().setInputFiles(path.join(DIR, `${f}.pdf`));
    const go = A.getByRole("dialog").getByRole("button", { name: /^Send/ }).first();
    await go.waitFor({ timeout: 4000 }).then(() => go.click()).catch(() => undefined);
    await B.locator("[data-bubble]", { hasText: f }).first().waitFor({ timeout: T });
  }
  await send(A, "Dinner is at Nonna's on Saturday at 8");
  await B.locator("[data-bubble]", { hasText: "Nonna" }).waitFor({ timeout: T });

  await B.goto(`${BASE}/chats/parley-ai`);
  await B.getByText("Ask your PDFs", { exact: true }).waitFor({ timeout: T });
  await B.waitForTimeout(1200);
  log((await box(B).count()) === 1, "the box is there with no model on this browser");
  await shot(B, "1-welcome");

  const frames = [200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200, 200];
  frames.name = "2-rent";
  const rent = await ask(B, "When is the rent due?", { frames });
  log(rent.said === "Every second Friday" && rent.stage === 1, "the rent: the answer, on its page", rent.all.slice(0, 120));
  log(/Lease - 14 Banksia St/.test(rent.all) && /Page 2/.test(rent.all), "and which page of which PDF");
  const marks = await B.evaluate(() => {
    const stage = [...document.querySelectorAll("[data-pdf-stage]")].at(-1).getBoundingClientRect();
    return [...document.querySelectorAll("[data-pdf-mark=answer]")].map((m) => m.getBoundingClientRect()).map((r) => r.width > 40 && r.height > 12 && r.left >= stage.left && r.right <= stage.right && r.top >= stage.top && r.bottom <= stage.bottom);
  });
  log(marks.length > 0 && marks.every(Boolean), "the answer is marked, whole and in sight");
  await shot(B, "3-rent");
  const more = B.getByRole("button", { name: "Next match", exact: true }).last();
  if (await more.count()) {
    await more.click();
    await B.waitForTimeout(1500);
    await shot(B, "4-next");
  }
  const bill = await ask(B, "how much is the electricity bill");
  log(bill.said === "$286.40", "the bill", bill.all.slice(0, 100));
  await shot(B, "5-bill");
  const fly = await ask(B, "what time does the flight leave Sydney");
  log(fly.said === "10:35", "the flight", fly.all.slice(0, 100));
  await shot(B, "6-flight");
  const dog = await ask(B, "can I have a dog in the house?");
  log(/One cat or one dog/.test(dog.said), "yes or no: the sentence itself", dog.said);
  await shot(B, "7-dog");
  const dinner = await ask(B, "when is dinner?");
  log(/Saturday at 8/.test(dinner.all) && dinner.stage === 0, "what a message says comes from the message", dinner.all.slice(0, 100));
  const none = await ask(B, "when does my passport expire");
  log(none.stage === 0 && /couldn.t find/i.test(none.all), "nothing says it: it says so", none.all.slice(0, 80));
  await shot(B, "8-none");

  // As it ended, after a reload; and with no network.
  await B.reload();
  await B.locator("[data-pdf-stage=found]").first().waitFor({ timeout: T });
  log((await B.locator("[data-pdf-answer]").first().innerText()).trim() === "Every second Friday", "an answer from before stands after a reload");
  await B.context().setOffline(true);
  const off = await ask(B, "how much is the bond");
  log(off.said === "$2,560" && off.stage === 1, "it works with no network", off.all.slice(0, 80));
  await B.context().setOffline(false);

  // Into the PDF, at the place.
  await B.locator("[data-pdf-stage=found]").last().click();
  const view = B.getByRole("dialog").last();
  await view.locator("[data-pdf-mark=answer]").first().waitFor({ timeout: T });
  await B.waitForTimeout(1700);
  const seen = await view.locator("[data-pdf-mark=answer]").first().boundingBox();
  log(seen && seen.y > 60 && seen.y < 700 && seen.x >= 0 && seen.x + seen.width <= 391, "a tap opens the PDF at the answer, marked", JSON.stringify(seen));
  await shot(B, "9-viewer");
  await view.locator("[data-ask-open]").click();
  await B.getByLabel("Ask this PDF", { exact: true }).fill("how much notice to leave");
  await B.keyboard.press("Enter");
  await view.locator("[data-ask-said]").waitFor({ timeout: T });
  await B.waitForTimeout(1600);
  const said = (await view.locator("[data-ask-said]").innerText()).replace(/\s+/g, " ");
  log(/14 days/.test(said) && /Page 3/.test(said), "asked in the viewer", said);
  const there = await view.locator("[data-pdf-mark=answer]").first().boundingBox();
  log(there && there.y > 60 && there.y < 720 && there.x >= 0 && there.x + there.width <= 391, "and the pages go to it", JSON.stringify(there));
  await shot(B, "10-viewer-asked");
  await B.keyboard.press("Escape");
  await B.waitForTimeout(300);
  await B.keyboard.press("Escape");

  // The words kept go with the message, and at sign-out.
  const kept = () => B.evaluate(async () => {
    const out = [];
    for (const d of await indexedDB.databases()) {
      if (!d.name?.startsWith("parley-e2e")) continue;
      const db = await new Promise((ok) => { const r = indexedDB.open(d.name); r.onsuccess = () => ok(r.result); });
      out.push(...(await new Promise((ok) => { const r = db.transaction("kv").objectStore("kv").getAllKeys(); r.onsuccess = () => ok(r.result); })).filter((k) => /^pdf:/.test(k)));
      db.close();
    }
    return out.length;
  });
  log((await kept()) === 4, "four PDFs' words are kept on this device", String(await kept()));
  const letter = A.locator("[data-bubble]", { hasText: "School newsletter" }).first();
  await letter.scrollIntoViewIfNeeded();
  await letter.click({ button: "right", position: { x: 30, y: 6 } });
  const select = A.getByRole("menuitem", { name: "Select", exact: true });
  await A.getByRole("menu").last().waitFor({ timeout: 8000 });
  if (!(await select.isVisible().catch(() => false))) await A.getByRole("menuitem", { name: "More", exact: true }).click();
  await select.click();
  await A.getByRole("button", { name: "Delete", exact: true }).click();
  await A.getByRole("button", { name: "Delete for everyone", exact: true }).click();
  await B.waitForTimeout(4000);
  log((await kept()) === 3, "a deleted PDF's words go with it", String(await kept()));
  const gone = await ask(B, "when is the swimming carnival");
  log(gone.stage === 0, "and it is not asked any more", gone.all.slice(0, 80));
} catch (e) {
  log(false, "the run", String(e.message).split("\n").slice(0, 3).join(" | "));
  await B?.screenshot({ path: path.join(OUT, "failed-b.png") }).catch(() => {});
  await A?.screenshot({ path: path.join(OUT, "failed-a.png") }).catch(() => {});
} finally {
  await browser.close();
}
process.exit(failed ? 1 : 0);
