// UPI payment cards (README: Payments). Four people: Ada on a computer, Ben on an Android phone, Cy on a computer, and Dan, a
// stranger to Ben, on a computer.
// - Ada saves her UPI ID in Settings → Payments and turns on Show my UPI QR, which decodes to her UPI link. Her second browser
//   signs in and shows the same UPI ID, once her first browser has sent it the account's vault key.
// - Ada asks Ben for ₹250 · Dinner. Ben's Pay with UPI is a upi://pay link with NPCI's parameters (the tap is caught before
//   anything opens), his card's QR code decodes to the same link, and coming back from the UPI app asks "Mark as paid".
//   I've paid (with a UTR) → "Paid · waiting for Ada to confirm" on both screens → Received on both.
// - Ben pays Ada back with Send money (her UPI ID comes from her card), and Ada sends Ben money: he has none on file, so the
//   card asks him, he shares one with a tap, and Ada's QR code then pays it.
// - In a group, Ada splits ₹1,500 with Ben and Cy, her share included: Ben's phone link and Cy's computer QR code are the
//   same link for ₹500, and the tally goes ₹0 → ₹500 → ₹1,000 of ₹1,000 received.
// - Dan, a stranger, asks Ben for money: Message requests marks it Possible scam, the card warns, and Pay with UPI asks first.
// - The server's copies hold none of the amounts, notes or UPI IDs, and it refuses a payment card or an answer it could read.
//
// Needs PARLEY_URL and DATABASE_URL (the server's database). Screenshots go to OUT.
import { chromium } from "playwright-core";
import jsQR from "jsqr";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";
import { storedFinds } from "./support/stored.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "upi-cards");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Upi", handle: `adaupi${R}`, pw: "upi-pass-1", vpa: `ada.${TAG}@okaxis` };
const BEN = { name: "Ben Upi", handle: `benupi${R}`, pw: "upi-pass-2", vpa: `ben.${TAG}@okicici` };
const CY = { name: "Cy Upi", handle: `cyupi${R}`, pw: "upi-pass-3" };
const DAN = { name: "Dan Upi", handle: `danupi${R}`, pw: "upi-pass-4", vpa: `refund.${TAG}@ybl` };
const NOTES = { dinner: `Dinner ${TAG}`, back: `Cab back ${TAG}`, rent: `Rent ${TAG}`, trip: `Trip dinner ${TAG}`, dan: `Refund fee ${TAG}` };
const T = 25_000;
const ANDROID = "Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36";

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function until(what, fn, ms = T) {
  const end = Date.now() + ms;
  for (;;) {
    if (await fn().catch(() => false)) return;
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await sleep(250);
  }
}

// The link the card should open: NPCI's parameters, in order, percent-encoded with %20 for spaces.
const enc = (s) => encodeURIComponent(s).replace(/%40/g, "@");
const upi = (vpa, name, rupees, note) => `upi://pay?pa=${vpa}&pn=${enc(name)}&am=${rupees}${note ? `&tn=${enc(note)}` : ""}&cu=INR`;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: ANDROID };
// Every tap on a upi: link is caught here before the app sees it, and its navigation is stopped, so nothing is ever opened.
// The app's own preventDefault is watched: a link the app let through is recorded, since that is what would have opened the
// UPI app. (A sheet's taps don't reach the window, so this listens in the capture phase.)
const catchUpi = () => {
  window.__upi = [];
  window.addEventListener(
    "click",
    (e) => {
      const a = e.target instanceof Element ? e.target.closest('a[href^="upi:"]') : null;
      if (!a) return;
      let stopped = false;
      const stop = e.preventDefault.bind(e);
      e.preventDefault = () => {
        stopped = true;
        stop();
      };
      stop();
      setTimeout(() => {
        if (!stopped) window.__upi.push(a.getAttribute("href"));
      }, 0);
    },
    true,
  );
};
const ctx = {
  A: await browser.newContext(desk),
  B: await browser.newContext(phone),
  C: await browser.newContext(desk),
  D: await browser.newContext(desk),
};
for (const c of Object.values(ctx)) await c.addInitScript(catchUpi);
const A = await ctx.A.newPage();
const B = await ctx.B.newPage();
const C = await ctx.C.newPage();
const D = await ctx.D.newPage();
const errors = [];
for (const [n, p] of [["Ada", A], ["Ben", B], ["Cy", C], ["Dan", D]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

const composer = (page) => page.getByLabel("Message", { exact: true });
const cards = (page) => page.locator("[data-payment-card]");
const cardWith = (page, note) => cards(page).filter({ hasText: note }).last();
const status = (card) => card.locator("[data-pay-status]");
const caught = (page) => page.evaluate(() => window.__upi.slice());
const dialog = (page, name) => page.getByRole("dialog", { name, exact: true });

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

async function waitForDevice(who, page) {
  await until(`${who.name}'s device`, async () => {
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", who.handle)).n);
    return n >= 1;
  });
  await until(`${who.name}'s registration`, () =>
    page.evaluate(() => new Promise((resolve) => {
      const req = indexedDB.open("parley-e2e", 1);
      req.onerror = () => resolve(false);
      req.onsuccess = () => {
        const r = req.result.transaction("kv", "readonly").objectStore("kv").get("registered");
        r.onsuccess = () => resolve(!!r.result);
        r.onerror = () => resolve(false);
      };
    })),
  );
}

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name, username or phone").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(page).waitFor({ timeout: T });
  return page.url();
}

async function say(page, text) {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await page.locator("[data-bubble]").filter({ hasText: text }).last().waitFor({ timeout: T });
}

async function goTo(page, url) {
  await page.goto(url);
  await composer(page).waitFor({ timeout: T });
}

async function attach(page, label) {
  const item = page.locator(`[data-attach="${label}"]`).filter({ visible: true }).first();
  for (let i = 0; i < 6; i++) {
    await page.getByRole("button", { name: "Attach", exact: true }).click();
    if (await item.waitFor({ timeout: 1500 }).then(() => true, () => false)) break;
  }
  await item.click();
}

// Attach → Payment, on the given tab.
async function paymentSheet(page, tab) {
  await attach(page, "payment");
  const sheet = dialog(page, "Payment");
  await sheet.waitFor({ timeout: T });
  await sheet.getByRole("tab", { name: tab, exact: true }).click();
  return sheet;
}

// Reads a QR code on screen back with jsQR: a screenshot of it, turned into pixels in the page.
async function readQr(page, locator) {
  const png = await locator.screenshot();
  const { w, h, b64 } = await page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const x = c.getContext("2d");
    x.drawImage(img, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data;
    let s = "";
    for (let i = 0; i < d.length; i += 0x8000) s += String.fromCharCode.apply(null, d.subarray(i, i + 0x8000));
    return { w: c.width, h: c.height, b64: btoa(s) };
  }, `data:image/png;base64,${png.toString("base64")}`);
  return jsQR(new Uint8ClampedArray(Buffer.from(b64, "base64")), w, h)?.data ?? null;
}

// The app's commit server action, called directly the way a modified browser could.
async function rawCommit(page, op) {
  return page.evaluate(async (op) => {
    let id = null;
    for (const s of document.querySelectorAll("script[src]")) {
      const text = await (await fetch(s.src)).text();
      const m = /"([0-9a-f]{40,})",\w+\.callServer,void 0,\w+\.findSourceMapURL,"commit"\)/.exec(text);
      if (m) {
        id = m[1];
        break;
      }
    }
    if (!id) return "no action id found";
    const res = await fetch(location.href, {
      method: "POST",
      headers: { "Next-Action": id, Accept: "text/x-component", "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify([op, "e2e-raw"]),
    });
    return await res.text();
  }, op);
}

// The page coming back to the front after the UPI app had it hidden.
async function leaveAndReturn(page) {
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await sleep(200);
  await page.evaluate(() => {
    Object.defineProperty(document, "hidden", { value: false, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

try {
  await check("four people sign up", (async () => {
    await Promise.all([signUp(A, ADA), signUp(B, BEN), signUp(C, CY), signUp(D, DAN)]);
    await Promise.all([waitForDevice(ADA, A), waitForDevice(BEN, B), waitForDevice(CY, C), waitForDevice(DAN, D)]);
  })());

  // ===== Settings → Payments =====
  await A.goto(`${BASE}/settings/payments`);
  await check("Settings → Payments starts empty, with Add UPI ID", A.getByRole("button", { name: "Add UPI ID", exact: true }).waitFor({ timeout: T }));
  await shot(A, "settings-empty.png");
  await check("a UPI ID that isn't one is refused", (async () => {
    await A.getByRole("button", { name: "Add UPI ID", exact: true }).click();
    const sheet = dialog(A, "Add UPI ID");
    await sheet.getByLabel("UPI ID", { exact: true }).fill("ada at okaxis");
    await sheet.getByRole("button", { name: "Save", exact: true }).click();
    await sheet.getByText("Enter a UPI ID like name@bank.", { exact: true }).waitFor({ timeout: T });
  })());
  await check("Ada saves her UPI ID and the name payers see", (async () => {
    const sheet = dialog(A, "Add UPI ID");
    await sheet.getByLabel("UPI ID", { exact: true }).fill(` ${ADA.vpa.toUpperCase()} `);
    await sheet.getByLabel("Name shown to payers", { exact: true }).fill(ADA.name);
    await sheet.getByRole("button", { name: "Save", exact: true }).click();
    await A.locator("[data-saved-vpa]").filter({ hasText: ADA.vpa }).waitFor({ timeout: T });
  })());
  await check("Show my UPI QR shows her code, which decodes to her UPI link with no amount", (async () => {
    await A.getByRole("switch", { name: "Show my UPI QR", exact: true }).click();
    const qr = A.locator("[data-my-upi-qr] [data-upi-qr]");
    await qr.waitFor({ timeout: T });
    await sleep(600);
    const text = await readQr(A, qr);
    const want = `upi://pay?pa=${ADA.vpa}&pn=${enc(ADA.name)}&cu=INR`;
    if (text !== want) throw new Error(`decoded ${text}, want ${want}`);
  })());
  await shot(A, "settings-qr.png");
  await check("after a reload the UPI ID and the QR choice are still there (opened from the sealed copy)", (async () => {
    await A.reload();
    await A.locator("[data-saved-vpa]").filter({ hasText: ADA.vpa }).waitFor({ timeout: T });
    await A.locator("[data-my-upi-qr]").waitFor({ timeout: T });
  })());

  // ===== Ada's other device gets her UPI ID, sealed for her devices only =====
  const A2ctx = await browser.newContext(desk);
  const A2 = await A2ctx.newPage();
  A2.on("pageerror", (e) => errors.push(`Ada's second browser: ${e.message}`));
  await check("Ada's second browser shows her UPI ID once her first browser has sent it the key", (async () => {
    await A2.goto(`${BASE}/welcome`);
    await A2.getByLabel("Username", { exact: true }).fill(ADA.handle);
    await A2.getByLabel("Password", { exact: true }).fill(ADA.pw);
    await A2.locator("form button[type=submit]").click();
    await A2.waitForURL("**/chats", { timeout: T });
    // Her first browser is asked whether to share earlier messages with the new one: there are none to share.
    const ask = dialog(A, "Share earlier messages with this device?");
    if (await ask.waitFor({ timeout: 8000 }).then(() => true, () => false)) await ask.getByRole("button", { name: "Not now", exact: true }).click();
    await A2.goto(`${BASE}/settings/payments`);
    await A2.locator("[data-saved-vpa]").filter({ hasText: ADA.vpa }).waitFor({ timeout: 45_000 });
  })());
  await A2ctx.close();

  // ===== Ada and Ben are contacts =====
  const abUrl = await openChatWith(A, BEN);
  await say(A, `Hi Ben ${TAG}`);
  await goTo(B, abUrl);
  // Ben's side starts as a message request (Ada isn't his contact yet); replying accepts it.
  await say(B, `Hey Ada ${TAG}`);

  // ===== Ada asks Ben for ₹250 =====
  const reqSheet = await paymentSheet(A, "Request money");
  await check("the amount field groups digits the Indian way", (async () => {
    const amount = reqSheet.getByLabel("Amount", { exact: true });
    await amount.fill("100000");
    await until("1,00,000", async () => (await amount.inputValue()) === "1,00,000");
    await amount.fill("250");
  })());
  await check("the request sheet uses Ada's saved UPI ID", reqSheet.locator("[data-my-vpa]").filter({ hasText: ADA.vpa }).waitFor({ timeout: T }));
  await reqSheet.getByLabel("Note", { exact: true }).fill(NOTES.dinner);
  await shot(A, "request-sheet.png");
  await check("Ada sends the request", (async () => {
    await reqSheet.getByRole("button", { name: "Request ₹250", exact: true }).click();
    await cardWith(A, NOTES.dinner).waitFor({ timeout: T });
  })());
  const benCard = cardWith(B, NOTES.dinner);
  await check("Ben sees ₹250 · Dinner with Pay with UPI and no warning (Ada is his contact)", (async () => {
    await benCard.waitFor({ timeout: T });
    const amount = (await benCard.locator("[data-pay-amount]").innerText()).trim();
    if (amount !== "₹250") throw new Error(`amount ${amount}`);
    await benCard.getByRole("link", { name: "Pay with UPI" }).waitFor({ timeout: T });
    if ((await benCard.locator("[data-pay-warning]").count()) !== 0) throw new Error("a warning shows");
  })());
  await check("Ada's chat list says what it is", A.locator("aside").getByText(`₹250 request · ${NOTES.dinner}`).first().waitFor({ timeout: T }));
  await shot(B, "phone-request.png");
  await shot(A, "desk-request.png");

  const dinnerLink = upi(ADA.vpa, ADA.name, "250.00", NOTES.dinner);
  await check("Pay with UPI on the phone is the upi://pay link with NPCI's parameters", (async () => {
    await benCard.getByRole("link", { name: "Pay with UPI" }).click();
    await until("the link", async () => (await caught(B)).length === 1);
    const [got] = await caught(B);
    if (got !== dinnerLink) throw new Error(`got ${got}, want ${dinnerLink}`);
  })());
  await check("coming back from the UPI app asks whether he paid", (async () => {
    await leaveAndReturn(B);
    await dialog(B, "Mark as paid").waitFor({ timeout: T });
    await shot(B, "phone-paid-sheet.png");
    await dialog(B, "Mark as paid").getByRole("button", { name: "Not yet", exact: true }).click();
    await dialog(B, "Mark as paid").waitFor({ state: "detached", timeout: T });
  })());
  await check("the card's details show a QR code that decodes to the same link, and say Parley can't verify payments", (async () => {
    await benCard.getByRole("button", { name: "Details", exact: true }).click();
    const sheet = dialog(B, "Payment details");
    const qr = sheet.locator("[data-upi-qr]");
    await qr.waitFor({ timeout: T });
    await sheet.locator("[data-pay-note]").filter({ hasText: "can’t see payments" }).waitFor({ timeout: T });
    await sleep(500);
    const text = await readQr(B, qr);
    if (text !== dinnerLink) throw new Error(`decoded ${text}`);
    await shot(B, "phone-details.png");
    await B.keyboard.press("Escape");
    await sheet.waitFor({ state: "detached", timeout: T });
  })());
  await check("I've paid with a UTR: both screens say Paid · waiting for Ada to confirm", (async () => {
    await benCard.getByRole("button", { name: "I’ve paid", exact: true }).click();
    const sheet = dialog(B, "Mark as paid");
    await sheet.getByLabel("UPI transaction ID (optional)", { exact: true }).fill("412345678901");
    await sheet.getByRole("button", { name: "I’ve paid", exact: true }).click();
    await until("Ben's card", async () => (await status(benCard).innerText()).includes("Paid · waiting for Ada to confirm"));
    await until("Ada's card", async () => (await status(cardWith(A, NOTES.dinner)).innerText()).includes("Paid · waiting for you to confirm"));
  })());
  await shot(A, "desk-paid.png");
  await check("Ada sees the UTR in the details", (async () => {
    await cardWith(A, NOTES.dinner).getByRole("button", { name: "Details", exact: true }).click();
    await dialog(A, "Payment details").getByText("UTR 412345678901", { exact: false }).waitFor({ timeout: T });
    await shot(A, "desk-details.png");
    await A.keyboard.press("Escape");
  })());
  await check("Received: both screens say so, and the buttons go", (async () => {
    await cardWith(A, NOTES.dinner).getByRole("button", { name: "Received", exact: true }).click();
    await until("Ada's card", async () => (await status(cardWith(A, NOTES.dinner)).innerText()).includes("Received"));
    await until("Ben's card", async () => (await status(benCard).innerText()).includes("Received · confirmed by Ada"));
    if ((await benCard.getByRole("link", { name: "Pay with UPI" }).count()) !== 0) throw new Error("Pay with UPI still shows");
  })());
  await shot(B, "phone-received.png");
  await check("after a reload Ben's card is still Received (opened from the sealed answers)", (async () => {
    await B.reload();
    await composer(B).waitFor({ timeout: T });
    await until("Ben's card", async () => (await status(cardWith(B, NOTES.dinner)).innerText()).includes("Received · confirmed by Ada"));
  })());

  // ===== Ben pays Ada back with Send money: her UPI ID comes from her card =====
  await check("Ben's Send money knows Ada's UPI ID from her card, and Pay opens it", (async () => {
    const sheet = await paymentSheet(B, "Send money");
    await sheet.locator("[data-pay-send-to]").filter({ hasText: ADA.vpa }).waitFor({ timeout: T });
    await sheet.getByLabel("Amount", { exact: true }).fill("120");
    await sheet.getByLabel("Note", { exact: true }).fill(NOTES.back);
    await shot(B, "phone-send-sheet.png");
    const before = (await caught(B)).length;
    await sheet.getByRole("link", { name: "Pay ₹120" }).click();
    await until("the link", async () => (await caught(B)).length === before + 1);
    const got = (await caught(B)).at(-1);
    const want = upi(ADA.vpa, ADA.name, "120.00", NOTES.back);
    if (got !== want) throw new Error(`got ${got}, want ${want}`);
    await cardWith(B, NOTES.back).waitFor({ timeout: T });
    await cardWith(A, NOTES.back).waitFor({ timeout: T });
  })());

  // ===== Ada sends Ben money: he has no UPI ID on file, so the card asks him =====
  await check("Ada's Send money to Ben asks for his UPI ID", (async () => {
    const sheet = await paymentSheet(A, "Send money");
    await sheet.getByLabel("Amount", { exact: true }).fill("500");
    await sheet.getByLabel("Note", { exact: true }).fill(NOTES.rent);
    await sheet.getByRole("button", { name: "Ask Ben for their UPI ID", exact: true }).click();
    await until("Ada's card", async () => (await status(cardWith(A, NOTES.rent)).innerText()).includes("Waiting for Ben’s UPI ID"));
  })());
  await check("Ben shares his UPI ID with one tap (typed once, then saved)", (async () => {
    const card = cardWith(B, NOTES.rent);
    await card.waitFor({ timeout: T });
    await card.getByRole("button", { name: "Share my UPI ID", exact: true }).click();
    const sheet = dialog(B, "Share my UPI ID");
    await sheet.getByLabel("UPI ID", { exact: true }).fill(BEN.vpa);
    await sheet.getByRole("button", { name: "Share my UPI ID", exact: true }).click();
    await cardWith(A, NOTES.rent).getByRole("link", { name: "Pay with UPI" }).waitFor({ timeout: T });
  })());
  await check("Ada's Pay with UPI on a computer shows the QR code, which decodes to Ben's link", (async () => {
    await cardWith(A, NOTES.rent).getByRole("link", { name: "Pay with UPI" }).click();
    const sheet = dialog(A, "Pay with UPI");
    const qr = sheet.locator("[data-upi-qr]");
    await qr.waitFor({ timeout: T });
    await sleep(500);
    const text = await readQr(A, qr);
    const want = upi(BEN.vpa, BEN.name, "500.00", NOTES.rent);
    if (text !== want) throw new Error(`decoded ${text}, want ${want}`);
    if ((await caught(A)).length !== 0) throw new Error("the computer tried to open a UPI app");
    await shot(A, "desk-qr.png");
    await sheet.getByRole("button", { name: "I’ve paid", exact: true }).click();
    await dialog(A, "Mark as paid").getByRole("button", { name: "I’ve paid", exact: true }).click();
    await until("Ben's card", async () => (await status(cardWith(B, NOTES.rent)).innerText()).includes("Paid · waiting for you to confirm"));
  })());
  await check("Ben's UPI ID is saved in his Settings → Payments", (async () => {
    await B.goto(`${BASE}/settings/payments`);
    await B.locator("[data-saved-vpa]").filter({ hasText: BEN.vpa }).waitFor({ timeout: T });
    await shot(B, "phone-settings.png");
  })());

  // ===== A split in a group =====
  const acUrl = await openChatWith(A, CY);
  await say(A, `Hi Cy ${TAG}`);
  await goTo(C, acUrl);
  await say(C, `Hi Ada ${TAG}`);
  await A.goto(`${BASE}/new/group`);
  for (const who of [BEN, CY]) {
    await A.getByPlaceholder("Search people").fill(who.handle);
    await A.getByText(who.name, { exact: false }).first().click();
  }
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(`Trip ${TAG}`);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(A).waitFor({ timeout: T });
  const groupUrl = A.url();
  await check("Ada splits ₹1,500 with Ben and Cy, her share included: ₹500 each", (async () => {
    const sheet = await paymentSheet(A, "Request money");
    await sheet.getByLabel("Total", { exact: true }).fill("1500");
    await sheet.getByText("₹500 each, split 3 ways with you", { exact: true }).waitFor({ timeout: T });
    await sheet.getByLabel("Note", { exact: true }).fill(NOTES.trip);
    await shot(A, "split-sheet.png");
    await sheet.getByRole("button", { name: "Request ₹1,000", exact: true }).click();
    const card = cardWith(A, NOTES.trip);
    await card.waitFor({ timeout: T });
    await until("the tally", async () => (await card.locator("[data-pay-tally]").innerText()).includes("₹0 of ₹1,000 received"));
  })());
  const tripLink = upi(ADA.vpa, ADA.name, "500.00", NOTES.trip);
  await check("Ben's Pay ₹500 on the phone is the link for his share", (async () => {
    await goTo(B, groupUrl);
    const card = cardWith(B, NOTES.trip);
    await card.waitFor({ timeout: T });
    const before = (await caught(B)).length;
    await card.getByRole("link", { name: "Pay ₹500" }).click();
    await until("the link", async () => (await caught(B)).length === before + 1);
    const got = (await caught(B)).at(-1);
    if (got !== tripLink) throw new Error(`got ${got}, want ${tripLink}`);
    await card.getByRole("button", { name: "I’ve paid", exact: true }).click();
    await dialog(B, "Mark as paid").getByRole("button", { name: "I’ve paid", exact: true }).click();
  })());
  await check("Cy's Pay ₹500 on a computer shows a QR code that decodes to the same link", (async () => {
    await goTo(C, groupUrl);
    const card = cardWith(C, NOTES.trip);
    await card.waitFor({ timeout: T });
    await card.getByRole("link", { name: "Pay ₹500" }).click();
    const sheet = dialog(C, "Pay with UPI");
    const qr = sheet.locator("[data-upi-qr]");
    await qr.waitFor({ timeout: T });
    await sleep(500);
    const text = await readQr(C, qr);
    if (text !== tripLink) throw new Error(`decoded ${text}, want ${tripLink}`);
    await sheet.getByRole("button", { name: "I’ve paid", exact: true }).click();
    await dialog(C, "Mark as paid").getByRole("button", { name: "I’ve paid", exact: true }).click();
  })());
  await check("Ada confirms Ben: ₹500 of ₹1,000 received on every screen", (async () => {
    const card = cardWith(A, NOTES.trip);
    const benRow = card.locator("[data-pay-row]").filter({ hasText: "Ben" });
    await until("Ben paid", async () => (await benRow.getAttribute("data-state")) === "paid");
    await shot(A, "split-paid.png");
    await benRow.getByRole("button", { name: "Confirm", exact: true }).click();
    const sheet = dialog(A, "Payment from Ben");
    await sheet.getByRole("button", { name: "Received", exact: true }).click();
    for (const page of [A, B, C]) {
      await until("the tally", async () => (await cardWith(page, NOTES.trip).locator("[data-pay-tally]").innerText()).includes("₹500 of ₹1,000 received"));
    }
  })());
  await check("Ada confirms Cy: ₹1,000 of ₹1,000 received", (async () => {
    const card = cardWith(A, NOTES.trip);
    const cyRow = card.locator("[data-pay-row]").filter({ hasText: "Cy" });
    await until("Cy paid", async () => (await cyRow.getAttribute("data-state")) === "paid");
    await cyRow.getByRole("button", { name: "Confirm", exact: true }).click();
    await dialog(A, "Payment from Cy").getByRole("button", { name: "Received", exact: true }).click();
    for (const page of [A, C]) {
      await until("the tally", async () => (await cardWith(page, NOTES.trip).locator("[data-pay-tally]").innerText()).includes("₹1,000 of ₹1,000 received"));
    }
  })());
  await shot(A, "split-done.png");
  await shot(C, "split-cy.png");

  // ===== A stranger asks for money =====
  const dbUrl = await openChatWith(D, BEN);
  await check("Dan, a stranger, sends Ben a request, typing a UPI ID in the sheet", (async () => {
    const sheet = await paymentSheet(D, "Request money");
    await sheet.getByLabel("Amount", { exact: true }).fill("2999");
    await sheet.getByLabel("Note", { exact: true }).fill(NOTES.dan);
    await sheet.getByLabel("UPI ID", { exact: true }).fill(DAN.vpa);
    await sheet.getByRole("button", { name: "Request ₹2,999", exact: true }).click();
    await cardWith(D, NOTES.dan).waitFor({ timeout: T });
  })());
  await check("Ben's Message requests marks it Possible scam", (async () => {
    await B.goto(`${BASE}/chats`);
    await B.getByRole("button", { name: /^Message requests/ }).click();
    await B.locator(`[data-request-row="${new URL(dbUrl).pathname.split("/")[2]}"] [data-scam-tag]`).waitFor({ timeout: T });
  })());
  await check("the card warns, and the chat shows the scam band", (async () => {
    await B.goto(dbUrl);
    const card = cardWith(B, NOTES.dan);
    await card.locator("[data-pay-warning]").filter({ hasText: "isn’t in your contacts" }).waitFor({ timeout: T });
    await B.getByRole("note", { name: "Be careful with this chat" }).waitFor({ timeout: T });
    await shot(B, "phone-stranger.png");
  })());
  await check("Pay with UPI asks first, opening nothing; Pay anyway opens it", (async () => {
    const card = cardWith(B, NOTES.dan);
    const before = (await caught(B)).length;
    await card.getByRole("link", { name: "Pay with UPI" }).click();
    const sheet = dialog(B, "Pay someone you don’t know?");
    await sheet.waitFor({ timeout: T });
    await sleep(400);
    if ((await caught(B)).length !== before) throw new Error("the UPI app opened without asking");
    await shot(B, "phone-stranger-sheet.png");
    await sheet.getByRole("link", { name: "Pay anyway" }).click();
    await until("the link", async () => (await caught(B)).length === before + 1);
    const got = (await caught(B)).at(-1);
    const want = upi(DAN.vpa, DAN.name, "2999.00", NOTES.dan);
    if (got !== want) throw new Error(`got ${got}`);
  })());

  // ===== What the server stores =====
  const payRows = await withDb((db) => db.all("SELECT m.id, m.json, u.handle FROM messages m JOIN users u ON u.id = m.user_id WHERE u.handle IN (?, ?, ?, ?)", ADA.handle, BEN.handle, CY.handle, DAN.handle));
  const payCopies = payRows.map((r) => ({ ...r, m: JSON.parse(r.json) })).filter((r) => r.m.kind === "payment");
  await check("every person's copy of each card is stored (a positive control)", (async () => {
    // Dinner, Cab back and Rent (two people each), the trip split (three) and Dan's request (two).
    if (payCopies.length < 11) throw new Error(`${payCopies.length} copies`);
    const answered = payCopies.filter((c) => Object.keys(c.m.meta?.payStates ?? {}).length > 0);
    if (answered.length < 6) throw new Error(`${answered.length} copies hold answers`);
    for (const c of answered) {
      for (const v of Object.values(c.m.meta.payStates)) if (!/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(v)) throw new Error(`an answer isn't sealed: ${String(v).slice(0, 40)}`);
    }
  })());
  await check("no stored card carries its amount, note, UPI ID or key", (async () => {
    for (const c of payCopies) {
      if (c.m.body !== "") throw new Error("a copy has body text");
      for (const k of ["pay", "key", "amount", "note", "vpa"]) if (c.m.meta?.[k] !== undefined) throw new Error(`a copy has meta.${k}`);
      if (/upi:|"amount"|"utr"|"split"/.test(c.json)) throw new Error("a copy holds payment details in the clear");
    }
  })());
  await check("the UPI IDs, notes and UTR are in no row of any table", (async () => {
    const found = [...(await storedFinds([ADA.vpa, BEN.vpa, DAN.vpa, ...Object.values(NOTES), "412345678901"], []))];
    if (found.length) throw new Error(`found ${found.join(", ")}`);
  })());
  await check("Ada's settings keep her UPI details sealed", (async () => {
    const row = await withDb((db) => db.one("SELECT d.json FROM docs d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", ADA.handle));
    const cipher = JSON.parse(row.json).settings?.payCipher;
    if (typeof cipher !== "string" || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(cipher)) throw new Error(`payCipher is ${String(cipher).slice(0, 40)}`);
  })());

  // ===== The server refuses what it could read =====
  const chatId = new URL(abUrl).pathname.split("/")[2];
  const plain = await rawCommit(A, {
    type: "insert",
    bumpUnread: false,
    message: { id: `pay-probe-${R}`, chatId, senderId: "x", kind: "payment", body: "", meta: { pay: { v: 1, type: "request", amount: 777700, vpa: `probe.${TAG}@okaxis`, name: "Probe" } }, replyToId: null, forwarded: false, createdAt: Date.now(), ticks: "sending", starred: false, deleted: false, edited: false, reactions: {} },
  });
  log(plain.includes("e2e.badEnvelope"), "a payment card sent without encryption is refused", plain.slice(0, 120).replace(/\s+/g, " "));
  const textId = payRows.map((r) => JSON.parse(r.json)).find((m) => m.kind === "text" && m.chatId === chatId)?.id;
  const notPay = await rawCommit(A, { type: "payState", messageId: textId, cipher: "abc.def", userId: "x" });
  log(notPay.includes("message.notPayment"), "an answer on a message that isn't a payment card is refused", notPay.slice(0, 120).replace(/\s+/g, " "));
  const cardId = payCopies.find((c) => c.handle === ADA.handle)?.m.id;
  const clear = await rawCommit(A, { type: "payState", messageId: cardId, cipher: '{"paid":1}', userId: "x" });
  log(clear.includes("e2e.badEnvelope"), "an answer that isn't sealed is refused", clear.slice(0, 120).replace(/\s+/g, " "));
  const stored = await storedFinds([`probe.${TAG}@okaxis`], []);
  log(stored.size === 0, "the refused card was kept nowhere");

  log(errors.length === 0, "no uncaught errors on any page", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
  console.log(failures === 0 ? "UPI CARDS PASS" : `UPI CARDS ${failures} FAILED`);
  process.exitCode = failures ? 1 : 0;
}
