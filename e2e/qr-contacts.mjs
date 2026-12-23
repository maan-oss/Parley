// QR codes for contacts (Settings → QR code). Ada's My code is a QR code; it is read from the picture on screen with jsQR
// (not from the page's text) and holds her own contact link, /add/<token>. Ada takes new chats only from her contacts,
// and Ben isn't one: New chat refuses him, but her link opens her card and Message opens a chat, where his message
// reaches her. Under Nobody the card offers no Message. Cy, who has blocked Ada or is blocked by her, can't use it, and
// the server refuses Message even from a card opened before the block. Someone signed out sees only her name, makes an
// account and comes back to the card. Scan code reads a QR code from a photo (Ada's opens her card; another site's is
// refused), and the scanner opens over the QR screen on a phone too. No time left is shown. Reset QR code makes the old link show the error page.
// Needs PARLEY_URL and DATABASE_URL. Screenshots go to OUT.
import { chromium } from "playwright-core";
import jsQR from "jsqr";
import QRCode from "qrcode";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "qr-contacts");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the stored links and blocks");
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Coder", handle: `adaqr${R}`, pw: "qr-pass-1" };
const BEN = { name: "Ben Scanner", handle: `benqr${R}`, pw: "qr-pass-2" };
const CY = { name: "Cy Blocked", handle: `cyqr${R}`, pw: "qr-pass-3" };
const DEE = { name: "Dee Newcomer", handle: `deeqr${R}`, pw: "qr-pass-4" };
const T = 20000;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

// A fake camera, so the scanner shows a picture as it would on a phone.
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
});
const desk = { viewport: { width: 1280, height: 820 } };
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const ctxA = await browser.newContext({ ...desk, permissions: ["camera", "clipboard-read", "clipboard-write"] });
const ctxB = await browser.newContext({ ...phone, permissions: ["camera"] });
const ctxC = await browser.newContext({ ...desk, permissions: ["camera"] });
const ctxD = await browser.newContext(phone);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const C = await ctxC.newPage();
const D = await ctxD.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C], ["D", D]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await fillSignUp(page, who);
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

async function fillSignUp(page, who) {
  await page.getByLabel("First name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
}

const userIdOf = (handle) => withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle))?.id);
// The lasting link as it is given out: its short form (eight letters).
const tokenOf = (userId) => withDb(async (db) => (await db.one("SELECT short FROM contact_links WHERE user_id = ?", userId))?.short);
// Whose short-lived screen code this is, and how long it had (contact_codes, lib/server/contact-links.ts).
const codeOf = (url) =>
  withDb(async (db) => {
    const token = /\/add\/([A-Za-z0-9_-]+)$/.exec(url ?? "")?.[1];
    return token ? await db.one("SELECT user_id, expires_at FROM contact_codes WHERE token = ?", token) : undefined;
  });
const directChat = (a, b) => withDb(async (db) => !!(await db.one("SELECT 1 FROM chats WHERE id = ?", `d_${[a, b].sort().join("_")}`)));

// Who can message you, set on the privacy screen and waited for until the server holds it.
async function chooseMessages(page, userId, option, value) {
  await page.goto(`${BASE}/settings/privacy`);
  await page.getByRole("button", { name: /Who can message you/ }).click();
  await page.getByRole("radiogroup", { name: "Who can message you" }).getByRole("radio", { name: new RegExp(`^${option}`) }).click();
  for (let i = 0; i < 60; i++) {
    const same = await withDb(async (db) => {
      const row = await db.one("SELECT json FROM docs WHERE user_id = ?", userId);
      return row ? JSON.parse(row.json).settings?.messagesFrom === value : false;
    });
    if (same) return true;
    await page.waitForTimeout(250);
  }
  return false;
}

// The QR code as the screen shows it: a screenshot of it, read back to pixels in the page, and decoded with jsQR here.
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
  return { text: jsQR(new Uint8ClampedArray(Buffer.from(b64, "base64")), w, h)?.data ?? null, png };
}

async function openMyCode(page) {
  await page.goto(`${BASE}/settings`);
  await page.getByRole("button", { name: "QR code", exact: true }).first().click();
  const sheet = page.getByRole("dialog", { name: "QR code" });
  await sheet.waitFor({ timeout: T });
  await sheet.locator("[data-my-qr] [role=img]").waitFor({ timeout: T });
  return sheet;
}

const card = (page) => page.locator("[data-contact-card]");

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CY);
  const adaId = await userIdOf(ADA.handle);
  const benId = await userIdOf(BEN.handle);
  const cyId = await userIdOf(CY.handle);

  // ===== 1. My code =====
  // The code on screen is a short-lived one of Ada's (two minutes); the lasting link is what Copy link gives.
  const sheet = await openMyCode(A);
  await A.waitForTimeout(500);
  const qr = await readQr(A, sheet.locator("[data-my-qr]"));
  const code = await codeOf(qr.text);
  log(!!code && code.user_id === adaId && qr.text.startsWith(`${BASE}/add/`), "My code is a QR code of a code of Ada's, read from the picture", qr.text);
  log((await sheet.getByText(/Expires/).count()) === 0, "nothing on it says when it runs out");
  log(!!code && code.expires_at - Date.now() > 30_000 && code.expires_at - Date.now() <= 120_000, "and it runs out in two minutes");
  fs.writeFileSync(path.join(OUT, "ada-code.png"), qr.png);
  await shot(A, "1-a-my-code-desktop.png");
  // Share: Copy link (the lasting link; Share in the apps), then Reset.
  await sheet.getByRole("button", { name: "Share", exact: true }).click();
  const qrMenu = A.getByRole("menu");
  log((await qrMenu.getByRole("menuitem", { name: "Copy link", exact: true }).count()) === 1 && (await qrMenu.getByRole("menuitem", { name: "Share link", exact: true }).count()) === 0, "Share offers Copy link (no share sheet in this browser)");
  await qrMenu.getByRole("menuitem", { name: "Copy link", exact: true }).click();
  await check("Copy link says so", A.getByText("Link copied", { exact: true }).first().waitFor({ timeout: T }));
  const token = await tokenOf(adaId);
  const link = `${BASE}/add/${token}`;
  log(!!token && (await A.evaluate(() => navigator.clipboard.readText()).catch(() => "")) === link, "and Ada's lasting link is on the clipboard");
  // Opened again, it shows a new code.
  await A.keyboard.press("Escape");
  await sheet.waitFor({ state: "detached", timeout: T });
  const again = await openMyCode(A);
  await A.waitForTimeout(500);
  const qr2 = await readQr(A, again.locator("[data-my-qr]"));
  log(qr2.text !== qr.text && (await codeOf(qr2.text))?.user_id === adaId, "a fresh code each time the screen opens", `${qr2.text} vs ${qr.text}`);
  log(!(await codeOf(qr.text)), "and the one before it stops working");
  // The code on her screen opens her card, and is over once she closes it; what follows uses the lasting link.
  await B.goto(qr2.text);
  await check("Ben, scanning the code on her screen, sees her card", card(B).getByRole("heading", { name: ADA.name }).waitFor({ timeout: T }));
  await A.keyboard.press("Escape");
  await again.waitFor({ state: "detached", timeout: T });
  let ended = false;
  for (let i = 0; i < 20 && !ended; i++) { await A.waitForTimeout(250); ended = !(await codeOf(qr2.text)); }
  log(!(await codeOf(qr2.text)), "and it ends as she closes the screen");

  // Ada takes new chats only from her contacts. Ben isn't one, so New chat refuses him.
  log(await chooseMessages(A, adaId, "My contacts", "contacts"), "Ada's Who can message you is My contacts");
  await B.goto(`${BASE}/new/chat`);
  await B.getByPlaceholder("Name or username").fill(ADA.handle);
  await B.locator("button", { hasText: ADA.name }).first().click({ timeout: T });
  await check("New chat refuses Ben, who isn't Ada's contact", B.getByText(/isn.t taking new chats from you/).first().waitFor({ timeout: T }));
  log(!(await directChat(adaId, benId)), "no chat was made");

  // ===== 2. The card, and Message =====
  await B.goto(link);
  await card(B).waitFor({ timeout: T });
  log((await card(B).getByRole("heading", { name: ADA.name }).count()) === 1, "Ben opening the link sees Ada's card");
  log((await card(B).getByText(`@${ADA.handle}`).count()) === 1, "with her username");
  await B.waitForTimeout(400);
  await shot(B, "2-b-card-phone.png");
  await card(B).getByRole("button", { name: "Message", exact: true }).click();
  await B.waitForURL(/\/chats\/d_/, { timeout: T });
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  log(await directChat(adaId, benId), "Message opens a one-to-one chat with Ada, though her choice is My contacts");
  await B.getByLabel("Message", { exact: true }).fill("Hi Ada, I scanned your code");
  await B.getByRole("button", { name: "Send", exact: true }).click();
  await A.goto(`${BASE}/chats`);
  await check("Ada gets Ben's message", A.getByText("Hi Ada, I scanned your code").first().waitFor({ timeout: T }));
  // A second visit goes to the same chat.
  await B.goto(link);
  await card(B).getByRole("button", { name: "Message", exact: true }).click();
  await B.waitForURL(/\/chats\/d_/, { timeout: T });
  await check("opening the link again goes back to the same chat", B.locator("div[id^='m-']").filter({ hasText: "Hi Ada, I scanned your code" }).first().waitFor({ timeout: T }));

  // Desktop view of the card.
  await C.goto(link);
  await card(C).waitFor({ timeout: T });
  await C.waitForTimeout(400);
  await shot(C, "3-c-card-desktop.png");

  // ===== 3. Nobody =====
  log(await chooseMessages(A, adaId, "Nobody", "nobody"), "Ada's choice is now Nobody");
  await C.goto(link);
  await card(C).waitFor({ timeout: T });
  log((await card(C).getByRole("button", { name: "Message", exact: true }).count()) === 0, "under Nobody the card offers no Message");
  await check("and says Ada isn't taking new chats", card(C).getByText(/isn.t taking new chats/).waitFor({ timeout: T }));
  await shot(C, "4-c-card-nobody.png");
  // Ben already shares a chat with her, so his still opens.
  await B.goto(link);
  log((await card(B).getByRole("button", { name: "Message", exact: true }).count()) === 1, "someone who already chats with her still gets Message");
  log(await chooseMessages(A, adaId, "My contacts", "contacts"), "Ada goes back to My contacts");

  // ===== 4. Blocks =====
  await withDb((db) => db.run("INSERT INTO blocks (user_id, blocked_id) VALUES (?, ?)", cyId, adaId));
  await C.goto(link);
  await card(C).waitFor({ timeout: T });
  log((await card(C).getByRole("button", { name: "Message", exact: true }).count()) === 0, "Cy, who has blocked Ada, gets no Message");
  await check("and is told to unblock first", card(C).getByText(/You've blocked this contact/).waitFor({ timeout: T }));
  await withDb((db) => db.run("DELETE FROM blocks WHERE user_id = ? AND blocked_id = ?", cyId, adaId));
  // A card opened before Ada blocks Cy: the server refuses Message.
  await C.goto(link);
  await card(C).getByRole("button", { name: "Message", exact: true }).waitFor({ timeout: T });
  await withDb((db) => db.run("INSERT INTO blocks (user_id, blocked_id) VALUES (?, ?)", adaId, cyId));
  await card(C).getByRole("button", { name: "Message", exact: true }).click();
  await check("Message is refused once Ada has blocked Cy", card(C).getByRole("alert").filter({ hasText: /can't reach this person/ }).waitFor({ timeout: T }));
  log(!(await directChat(adaId, cyId)), "and no chat was made between them");
  await C.goto(link);
  log((await card(C).getByRole("button", { name: "Message", exact: true }).count()) === 0, "the card for someone Ada blocked offers no Message");
  await withDb((db) => db.run("DELETE FROM blocks WHERE user_id = ? AND blocked_id = ?", adaId, cyId));

  // ===== 5. Signed out: sign up and come back =====
  await D.goto(link);
  await card(D).waitFor({ timeout: T });
  await check("someone signed out sees whose code it is", card(D).getByText(/^Ada invited you to Parley\./).waitFor({ timeout: T }));
  log((await card(D).locator("img").count()) === 0, "but no photo and no username");
  await D.waitForTimeout(300);
  await shot(D, "5-d-card-signed-out-phone.png");
  await card(D).getByRole("button", { name: "Create account", exact: true }).click();
  await D.waitForURL(/\/welcome\?new=1/, { timeout: T });
  await D.getByLabel("First name", { exact: true }).waitFor({ timeout: T });
  await fillSignUp(D, DEE);
  await D.waitForURL("**/setup**", { timeout: T });
  await D.getByRole("button", { name: "Skip setup", exact: true }).click();
  // Back at the link, the chat opens by itself: they asked for it before making the account.
  await D.waitForURL(/\/chats\/d_/, { timeout: T });
  log(await directChat(adaId, await userIdOf(DEE.handle)), "after making an account they come back to the link, and the chat opens by itself");

  // ===== 6. Scan code: from a photo, and from New chat =====
  await C.goto(`${BASE}/settings`);
  await C.getByRole("button", { name: "QR code", exact: true }).first().click();
  const cSheet = C.getByRole("dialog", { name: "QR code" });
  await cSheet.getByRole("button", { name: "Scan QR", exact: true }).click();
  await cSheet.locator("video").waitFor({ timeout: T });
  await C.waitForTimeout(900);
  await shot(C, "6-c-scan-desktop.png");
  const other = path.join(OUT, "other-site.png");
  await QRCode.toFile(other, "https://example.com/hello", { width: 360, margin: 2 });
  await cSheet.locator("input[data-qr-photo]").setInputFiles(other);
  await check("a QR code from another site is refused", cSheet.getByRole("alert").filter({ hasText: "That QR code isn’t a Parley code." }).waitFor({ timeout: T }));
  await shot(C, "7-c-scan-not-parley.png");
  // A fresh picture of Ada's code, taken while her screen stays open: closing it ends the code.
  const adaNow = await openMyCode(A);
  await A.waitForTimeout(900);
  fs.writeFileSync(path.join(OUT, "ada-code.png"), (await readQr(A, adaNow.locator("[data-my-qr]"))).png);
  await cSheet.locator("input[data-qr-photo]").setInputFiles(path.join(OUT, "ada-code.png"));
  // Her card shows in the sheet, in the scanner's place: the app isn't left for the link's own page.
  await check("Scan from a photo of Ada's code shows her card in the sheet", cSheet.locator("[data-scanned-card]").getByText(ADA.name, { exact: true }).waitFor({ timeout: T }));
  log(!new URL(C.url()).pathname.startsWith("/add/"), "and the app stays where it was");
  await A.keyboard.press("Escape");
  await shot(C, "7b-c-scanned-card.png");

  // The scanner is reached from the QR screen, on a phone too.
  const bSheet = await openMyCode(B);
  await bSheet.getByRole("button", { name: "Scan QR", exact: true }).click();
  await check("Scan QR opens the scanner over the code", bSheet.getByRole("heading", { name: "Scan QR code", exact: true }).waitFor({ timeout: T }));
  await bSheet.locator("video").waitFor({ timeout: T });
  await B.waitForTimeout(900);
  await shot(B, "8-b-scan-phone.png");
  await bSheet.getByRole("button", { name: "Back", exact: true }).click();
  await bSheet.locator("[data-my-qr] [role=img]").waitFor({ timeout: T });
  await B.waitForTimeout(500);
  await shot(B, "9-b-my-code-phone.png");
  const benQr = await readQr(B, bSheet.locator("[data-my-qr]"));
  log((await codeOf(benQr.text))?.user_id === benId, "Ben's own code is his");
  await B.keyboard.press("Escape").catch(() => {});

  // ===== 7. Reset =====
  const resetSheet = await openMyCode(A);
  await A.waitForTimeout(500);
  const beforeReset = (await readQr(A, resetSheet.locator("[data-my-qr]"))).text;
  await resetSheet.getByRole("button", { name: "Share", exact: true }).click();
  await A.getByRole("menu").getByRole("menuitem", { name: "Reset QR code", exact: true }).click();
  const confirm = A.getByRole("alertdialog", { name: "Reset your QR code?" });
  await confirm.waitFor({ timeout: T });
  await shot(A, "10-a-reset-confirm.png");
  await confirm.getByRole("button", { name: "Reset", exact: true }).click();
  await check("Reset says it's done", A.getByText("QR code reset", { exact: true }).first().waitFor({ timeout: T }));
  await A.waitForTimeout(1600);
  const afterReset = (await readQr(A, resetSheet.locator("[data-my-qr]"))).text;
  log(!!afterReset && afterReset !== beforeReset && (await codeOf(afterReset))?.user_id === adaId, "the code on screen is a new one after Reset", afterReset);
  log(!(await codeOf(beforeReset)), "and the one before it no longer works");
  const newLink = `${BASE}/add/${await tokenOf(adaId)}`;
  await resetSheet.getByRole("button", { name: "Share", exact: true }).click();
  await A.getByRole("menu").getByRole("menuitem", { name: "Copy link", exact: true }).click();
  await A.waitForTimeout(300);
  const copied = await A.evaluate(() => navigator.clipboard.readText()).catch(() => "");
  log(copied === newLink && copied !== link, "after Reset Copy link gives a new link", copied);
  await A.keyboard.press("Escape").catch(() => {});
  await B.goto(link);
  await check("the old link shows the error page", B.getByText("This QR code isn’t valid anymore").waitFor({ timeout: T }));
  log((await B.locator("[data-contact-card]").count()) === 0, "with no card");
  await B.waitForTimeout(300);
  await shot(B, "11-b-old-link-phone.png");
  await C.goto(link);
  await C.getByText("This QR code isn’t valid anymore").waitFor({ timeout: T });
  await C.waitForTimeout(300);
  await shot(C, "12-c-old-link-desktop.png");
  // The error page is centred on both.
  for (const [page, label] of [[B, "phone"], [C, "desktop"]]) {
    const box = await page.getByText("This QR code isn’t valid anymore").boundingBox();
    const vp = page.viewportSize();
    const mid = box ? box.x + box.width / 2 : -1;
    log(box && Math.abs(mid - vp.width / 2) < 4 && box.y > vp.height * 0.3 && box.y < vp.height * 0.7, `the error page is centred on a ${label}`, JSON.stringify(box));
  }
  await B.goto(newLink);
  await check("the new link works", card(B).getByRole("heading", { name: ADA.name }).waitFor({ timeout: T }));
  // Signed out, the old link is the same error page.
  const ctxE = await browser.newContext(desk);
  const E = await ctxE.newPage();
  await E.goto(link);
  await check("signed out, the old link shows the error page too", E.getByText("This QR code isn’t valid anymore").waitFor({ timeout: T }));
  await shot(E, "13-e-old-link-signed-out.png");
  await E.goto(newLink);
  await card(E).waitFor({ timeout: T });
  await shot(E, "14-e-card-signed-out-desktop.png");
  await ctxE.close();

  log(errors.length === 0, "no page errors", errors.join(" | "));
} catch (e) {
  failures += 1;
  console.log(`FAIL ${String(e?.stack ?? e)}`);
  await shot(A, "fail-a.png");
  await shot(B, "fail-b.png");
  await shot(C, "fail-c.png");
  await shot(D, "fail-d.png");
} finally {
  await browser.close();
}

if (failures > 0) {
  console.log(`${failures} check(s) failed.`);
  process.exit(1);
}
console.log("All QR code checks passed.");
