// Status ahead of WhatsApp's, across three people: Ada on a computer, Ben on a phone (390 × 844, touch), Cy on a computer. They
// share chats, so each is the others' contact.
//
//  1. Close friends: Ada puts Ben on her close friends list (Settings → Privacy → Status), shares one update to everyone and one
//     to close friends, picked in the composer. Ben's card and viewer carry the green mark; Cy never gets the close friends one:
//     not on screen, not in the page the server sends him, and no copy of its key is kept for him. Ada then shares only with Cy:
//     Cy keeps the everyone update and still lacks the close friends one, and Ben, still a close friend, keeps that one alone.
//     Taking Ben off the list takes it from his open screen. Ada's own ring is green while her newest update is for close friends.
//  2. Archive: Ada shares a photo; this browser keeps it (IndexedDB "parley-status-archive"). Once the server has dropped it as
//     expired, My status shows an Archive row; the archive has the month and the photo, opens it, and Share again posts it as a
//     new update that Ben gets. The archive is the account's: the photo is sealed into its vault, and a second browser Ada
//     signs in on brings it into its own archive. Delete takes it out of the archive, on both. With "Keep my updates in the
//     archive" off, a new update isn't kept.
//  3. Scheduled updates: Ada books a text update that mentions Ben for an hour from now. The server holds it sealed (its words
//     are nowhere it stores) and nobody gets it yet; My status lists it. Edit moves it to tomorrow morning, with its note to Ben.
//     A second one is cancelled, a third shared at once with Share now. Brought forward in the database, the first is shared at
//     its time: Ben gets it and then the note, and Ada's list empties.
//
// Screenshots of every new screen on the phone and the computer go to OUT. Needs DATABASE_URL (the server's database) and ffmpeg.
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";
import { storedFinds } from "./support/stored.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "status-ahead");
fs.mkdirSync(OUT, { recursive: true });
const T = 25_000;
const R = Date.now().toString(36).slice(-5);
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Moreau", handle: `adaah${R}`, pw: "ahead-Pass-1" };
const BEN = { name: "Ben Okafor", handle: `benah${R}`, pw: "ahead-Pass-2" };
const CY = { name: "Cy Tanaka", handle: `cyah${R}`, pw: "ahead-Pass-3" };
const EVERYONE_TEXT = `For everyone ${TAG}`;
const CLOSE_TEXT = `Just for close friends ${TAG}`;
const LATER_TEXT = `Booked for later ${TAG}`;
const CANCEL_TEXT = `Never goes ${TAG}`;
const NOW_TEXT = `Shared now instead ${TAG}`;
const OFF_TEXT = `Not kept here ${TAG}`;
const HOUR = 3_600_000;

const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const PHOTO = path.join(OUT, "solid-teal.png");
if (!fs.existsSync(PHOTO)) ff(["-f", "lavfi", "-i", "color=c=0x0f766e:s=600x800", "-frames:v", "1", PHOTO]);

let passed = 0;
let failed = 0;
const log = (ok, label, extra = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
  if (ok) passed += 1;
  else {
    failed += 1;
    process.exitCode = 1;
  }
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
// Every screen is kept at both sizes: the page's own, then the other one, and the page is put back as it was.
const SIZES = { phone: { width: 390, height: 844 }, desktop: { width: 1280, height: 820 } };
async function shot(page, name) {
  await page.screenshot({ path: path.join(OUT, name) }).catch(() => {});
  const m = name.match(/-(phone|desktop)\.png$/);
  if (!m || process.env.ONE_SIZE) return;
  const other = m[1] === "phone" ? "desktop" : "phone";
  const own = page.viewportSize();
  await page.setViewportSize(SIZES[other]);
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(OUT, name.replace(/-(phone|desktop)\.png$/, `-${other}.png`)) }).catch(() => {});
  await page.setViewportSize(own);
  await page.waitForTimeout(250);
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const ctxC = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const C = await ctxC.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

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
async function signIn(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  // A browser that has never opened Parley shows the opening film first, which ends on Sign in.
  const film = page.locator("[data-launch]").getByRole("button", { name: "Sign in", exact: true });
  if (await film.isVisible({ timeout: 2500 }).catch(() => false)) await film.click({ force: true });
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.waitForURL("**/chats", { timeout: T });
}
async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await page.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  return page.url();
}
// The browser has registered its device keys, so an update sealed next reaches it.
async function waitForDevice(who, page) {
  for (let i = 0; i < 150; i++) {
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", who.handle)).n);
    if (n >= 1) return;
    await page.waitForTimeout(200);
  }
  throw new Error(`${who.name}'s browser did not register`);
}

const viewer = (page) => page.getByRole("dialog", { name: /’s update$/ });
const tile = (page, who) => page.getByRole("button", { name: new RegExp(`^${who.name}: `) });
const userId = (who) => withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", who.handle)).id);
const pageHtml = async (page) => (await page.request.get(`${BASE}/updates`)).text();
// The newest update of a person, as the server keeps it.
const newestStatus = (who) => withDb((db) => db.one("SELECT s.id, s.audience, s.created_at FROM statuses s JOIN users u ON u.id = s.user_id WHERE u.handle = ? ORDER BY s.created_at DESC LIMIT 1", who.handle));
const statusCount = (who) => withDb(async (db) => Number((await db.one("SELECT COUNT(*) AS n FROM statuses s JOIN users u ON u.id = s.user_id WHERE u.handle = ?", who.handle)).n));
async function waitFor(fn, label, timeout = 30_000) {
  const end = Date.now() + timeout;
  for (;;) {
    if (await fn()) return;
    if (Date.now() > end) throw new Error(label);
    await new Promise((r) => setTimeout(r, 300));
  }
}

async function openTextComposer(page) {
  await page.goto(`${BASE}/updates`);
  await page.locator("[data-scroll-page]").evaluateAll((els) => els.forEach((el) => { el.scrollTop = 0; }));
  await page.waitForTimeout(300);
  const add = page.getByRole("button", { name: "Add to my updates" });
  await add.click({ timeout: 4000 }).catch(() => add.dispatchEvent("click"));
  await page.getByRole("textbox", { name: "Update text", exact: true }).waitFor({ timeout: T });
}
// Shares a text update from the composer: Done shows it as it will go, and the round button shares (or books) it.
async function shareText(page, text, { close = false, later = false } = {}) {
  await openTextComposer(page);
  await page.getByRole("textbox", { name: "Update text", exact: true }).fill(text);
  if (close) {
    await page.getByRole("button", { name: /^Who can see this:/ }).click();
    const sheet = page.getByRole("dialog", { name: "Who gets this update" });
    await sheet.waitFor({ timeout: T });
    await sheet.getByRole("radio", { name: /^Close friends/ }).click();
    await sheet.waitFor({ state: "detached", timeout: T });
    await page.locator('[data-audience="close"]').waitFor({ timeout: T });
  }
  if (later) await later(page);
  await page.getByRole("button", { name: later ? "Schedule update" : "Share update" }).click();
}
// The composer's Schedule button, and the quick pick for an hour from now.
async function inAnHour(page) {
  await page.locator("[data-schedule-button]").click();
  const sheet = page.getByRole("dialog", { name: "Schedule update" });
  await sheet.waitFor({ timeout: T });
  await sheet.locator("[data-quick=hour]").click();
  await sheet.getByRole("button", { name: /^Schedule for / }).click();
  await sheet.waitFor({ state: "detached", timeout: T });
  await page.locator("[data-scheduled-at]").waitFor({ timeout: T });
}
async function privacySheet(page) {
  await page.goto(`${BASE}/settings/privacy#status`);
  // Another browser of the account asking for its earlier messages (a sheet over everything): put away.
  const ask = page.getByRole("dialog", { name: "Share earlier messages with this device?" });
  if (await ask.isVisible({ timeout: 1500 }).catch(() => false)) {
    await page.keyboard.press("Escape");
    await ask.waitFor({ state: "detached", timeout: T }).catch(() => {});
  }
  const sheet = page.getByRole("dialog").filter({ has: page.getByRole("radiogroup", { name: "Who can see my updates" }) }).first();
  await sheet.getByRole("radiogroup", { name: "Who can see my updates" }).waitFor({ timeout: T });
  return sheet;
}
async function setCloseFriends(page, people) {
  const sheet = await privacySheet(page);
  await sheet.getByRole("button", { name: "Edit your close friends" }).click();
  const picker = page.getByRole("dialog", { name: "Close friends" });
  await picker.waitFor({ timeout: T });
  for (const who of people.on ?? []) {
    // The person's row in the list (the row of people picked at the top has a button for them too, to take them off).
    const row = picker.locator("button[aria-pressed]").filter({ hasText: who.name });
    if ((await row.getAttribute("aria-pressed")) !== "true") await row.click();
  }
  for (const who of people.off ?? []) {
    const row = picker.locator("button[aria-pressed]").filter({ hasText: who.name });
    if ((await row.getAttribute("aria-pressed")) === "true") await row.click();
  }
  return picker;
}
// What this browser keeps in its archive, by update id (with the size of the kept file).
const keptHere = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve) => {
        const req = indexedDB.open("parley-status-archive", 1);
        req.onupgradeneeded = () => req.result.createObjectStore("updates", { keyPath: "id" });
        req.onerror = () => resolve({});
        req.onsuccess = () => {
          const r = req.result.transaction("updates", "readonly").objectStore("updates").getAll();
          r.onsuccess = () => resolve(Object.fromEntries(r.result.map((u) => [u.id, { kind: u.kind, size: u.file?.size ?? 0, body: u.body }])));
          r.onerror = () => resolve({});
        };
      }),
  );

const on = (name) => !process.env.SECTIONS || process.env.SECTIONS.split(",").includes(name);

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CY);
  await waitForDevice(ADA, A);
  await waitForDevice(BEN, B);
  await waitForDevice(CY, C);
  const adaBen = await openChatWith(A, BEN);
  const adaCy = await openChatWith(A, CY);
  for (const [page, url] of [[B, adaBen], [C, adaCy]]) {
    await page.goto(url);
    await page.getByRole("button", { name: "Accept", exact: true }).click();
    await page.getByRole("button", { name: "Accept", exact: true }).waitFor({ state: "detached", timeout: T });
  }
  const adaId = await userId(ADA);
  const benId = await userId(BEN);
  const cyId = await userId(CY);

  // ===== 1. Close friends =====
  if (on("close")) {
    const picker = await setCloseFriends(A, { on: [BEN] });
    await A.waitForTimeout(300);
    await shot(A, "01-ada-close-friends-picker-desktop.png");
    await picker.getByRole("button", { name: "Done", exact: true }).click();
    await check(
      "Ada's close friends list is saved with Ben on it",
      waitFor(async () => {
        const doc = await withDb((db) => db.one("SELECT json FROM docs WHERE user_id = ?", adaId));
        return JSON.parse(doc.json).settings.statusClose?.includes(benId);
      }, "statusClose never held Ben"),
    );
    await A.getByRole("dialog").first().locator("[data-close-friends-row]").getByText("Ben", { exact: false }).waitFor({ timeout: T });
    await shot(A, "02-ada-status-settings-desktop.png");

    await shareText(A, EVERYONE_TEXT);
    await waitFor(async () => (await statusCount(ADA)) === 1, "the everyone update didn't reach the server");
    // The close friends choice, in the composer's audience sheet.
    await openTextComposer(A);
    await A.getByRole("textbox", { name: "Update text", exact: true }).fill(CLOSE_TEXT);
    await A.getByRole("button", { name: /^Who can see this:/ }).click();
    const who = A.getByRole("dialog", { name: "Who gets this update" });
    await who.waitFor({ timeout: T });
    await A.waitForTimeout(350);
    await shot(A, "03-ada-audience-sheet-desktop.png");
    await who.getByRole("radio", { name: /^Close friends/ }).click();
    await check("picking Close friends marks the composer's audience chip", A.locator('[data-audience="close"]').waitFor({ timeout: T }));
    await shot(A, "04-ada-composer-close-desktop.png");
    await A.getByRole("button", { name: "Share update" }).click();
    await waitFor(async () => (await statusCount(ADA)) === 2, "the close friends update didn't reach the server");
    const close = await newestStatus(ADA);
    log(close.audience === "close", "the server keeps the update as a close friends one", close.audience);
    const keys = await withDb((db) => db.all("SELECT user_id FROM status_envelopes WHERE status_id = ?", close.id));
    const holders = new Set(keys.map((k) => k.user_id));
    log(holders.has(adaId) && holders.has(benId) && !holders.has(cyId), "its key is kept for Ada and Ben only, never for Cy", [...holders].join(", "));

    await B.goto(`${BASE}/updates`);
    const benCard = tile(B, ADA).first();
    await check("Ben's card for Ada says it's for close friends", B.getByRole("button", { name: new RegExp(`^${ADA.name}: .*for close friends$`) }).waitFor({ timeout: T }));
    await check("and carries the green mark", B.locator("[data-close-friends], [data-ring-close]").first().waitFor({ timeout: T }));
    await B.waitForTimeout(400);
    await shot(B, "05-ben-close-card-phone.png");
    await benCard.click();
    await viewer(B).waitFor({ timeout: T });
    for (let i = 0; i < 4 && !(await viewer(B).getByText(CLOSE_TEXT).waitFor({ timeout: 1500 }).then(() => true, () => false)); i++) await B.keyboard.press("ArrowRight");
    await check("Ben's viewer shows the close friends update with its pill", viewer(B).locator("[data-close-friends]").waitFor({ timeout: T }));
    log((await viewer(B).locator("[data-segment-close]").count()) === 1, "one of Ada's two segments is the green close friends one");
    await shot(B, "06-ben-close-viewer-phone.png");
    await B.getByRole("button", { name: "Close updates" }).click();

    await C.goto(`${BASE}/updates`);
    await tile(C, ADA).first().waitFor({ timeout: T });
    log(!(await C.getByRole("button", { name: /for close friends$/ }).count()), "Cy's card for Ada isn't a close friends one");
    let html = await pageHtml(C);
    log(!html.includes(close.id), "the page the server sends Cy doesn't hold the close friends update, not even its id");

    // My status: the ring is green while the newest update is for close friends.
    await A.goto(`${BASE}/updates`);
    await check("Ada's own ring is green", A.locator("[data-ring-close]").waitFor({ timeout: T }));
    await shot(A, "07-ada-my-status-close-desktop.png");

    // Only share with Cy: the close friends update stays with close friends.
    const sheet = await privacySheet(A);
    await sheet.getByRole("radio", { name: "Only share with…", exact: true }).click();
    const only = A.getByRole("dialog", { name: "Share updates with…" });
    await only.locator("button[aria-pressed]").filter({ hasText: CY.name }).click();
    await only.getByRole("button", { name: "Done", exact: true }).click();
    await A.waitForTimeout(800);
    await C.reload();
    await tile(C, ADA).first().waitFor({ timeout: T });
    html = await pageHtml(C);
    log(!html.includes(close.id), "after Only share with Cy, Cy still gets nothing of the close friends update");
    log((await C.getByRole("button", { name: `${ADA.name}: ${EVERYONE_TEXT}`, exact: true }).count()) === 1, "and Cy's card shows only the everyone update");
    await B.reload();
    await check(
      "Ben, a close friend but not on Only share with, keeps the close friends update alone",
      // Once seen, a row drops the "for close friends" it says while it is new (updates.tsx), as its ring goes grey.
      B.getByRole("button", { name: new RegExp(`^${ADA.name}: ${CLOSE_TEXT}(, for close friends)?$`) }).waitFor({ timeout: T }),
    );
    log(!(await withDb((db) => db.one("SELECT 1 FROM status_envelopes WHERE status_id = ? AND user_id = ?", close.id, cyId))), "no copy of its key was ever kept for Cy");

    // Off the list: Ben loses it from his open screen.
    await B.goto(`${BASE}/updates`);
    await tile(B, ADA).first().waitFor({ timeout: T });
    const off = await setCloseFriends(A, { off: [BEN] });
    await off.getByRole("button", { name: "Done", exact: true }).click();
    await check("taking Ben off close friends takes the update from his open screen", tile(B, ADA).first().waitFor({ state: "detached", timeout: T }));
    // Back to the usual for the rest: all contacts, Ben a close friend again.
    const back = await privacySheet(A);
    await back.getByRole("radio", { name: "My contacts", exact: true }).click();
    await A.waitForTimeout(500);
    const again = await setCloseFriends(A, { on: [BEN] });
    await again.getByRole("button", { name: "Done", exact: true }).click();
    await check("putting Ben back gives him the close friends update again", B.getByRole("button", { name: /for close friends/ }).first().waitFor({ timeout: T }));
  }

  // ===== 2. Archive =====
  if (on("archive")) {
    const before = await statusCount(ADA);
    await A.goto(`${BASE}/updates`);
    await A.getByRole("button", { name: "Add to my updates" }).click();
    await A.locator('input[type=file][accept^="image/*,"]').setInputFiles(PHOTO);
    await A.getByLabel("Caption", { exact: true }).fill(`Teal wall ${TAG}`);
    await A.getByRole("button", { name: "Share photo" }).click();
    await waitFor(async () => (await statusCount(ADA)) === before + 1, "the photo didn't reach the server");
    const photo = await newestStatus(ADA);
    await check(
      "this browser keeps the photo in its archive, with the picture itself",
      waitFor(async () => ((await keptHere(A))[photo.id]?.size ?? 0) > 0, "the archive has no copy of the photo"),
    );
    // The server drops it as expired: its time is set back a day, and the sweep (every 30 seconds) takes it.
    await withDb((db) => db.run("UPDATE statuses SET created_at = created_at - ? WHERE id = ?", 25 * HOUR, photo.id));
    await check(
      "the server drops the expired photo",
      waitFor(async () => !(await withDb((db) => db.one("SELECT 1 FROM statuses WHERE id = ?", photo.id))), "the sweep never ran", 90_000),
    );
    // The copy kept here carries the time it was shared, and only an update that has ended shows in the archive; set it back
    // the day the server's was set back.
    await A.evaluate(
      ({ id, back }) =>
        new Promise((resolve) => {
          const req = indexedDB.open("parley-status-archive", 1);
          req.onerror = () => resolve(null);
          req.onsuccess = () => {
            const tx = req.result.transaction("updates", "readwrite");
            const store = tx.objectStore("updates");
            const got = store.get(id);
            got.onsuccess = () => {
              if (got.result) store.put({ ...got.result, createdAt: got.result.createdAt - back });
            };
            tx.oncomplete = () => resolve(null);
            tx.onerror = () => resolve(null);
          };
        }),
      { id: photo.id, back: 25 * HOUR },
    );
    await A.goto(`${BASE}/updates`);
    const row = A.locator("[data-archive-row]");
    await check("My status has an Archive row", row.waitFor({ timeout: T }));
    await shot(A, "08-ada-archive-row-desktop.png");
    await row.click();
    await A.waitForURL("**/updates/archive", { timeout: T });
    await check("the archive shows the month", A.locator("[data-archive-month]").first().waitFor({ timeout: T }));
    const kept = A.locator(`[data-archive-tile="${photo.id}"]`);
    await check("and the expired photo in it", kept.waitFor({ timeout: T }));
    // The archive is the account's: the photo is sealed into its vault, and another browser of Ada's brings it in.
    const adaId = await userId(ADA);
    const archiveDocs = () => withDb(async (db) => Number((await db.one("SELECT COUNT(*) AS n FROM vault_chats WHERE user_id = ? AND id LIKE '5a7a2c41-%'", adaId)).n));
    await check("the photo is sealed into the account's vault", waitFor(async () => (await archiveDocs()) >= 1, "no archive document in the vault"));
    const ctxA2 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const A2 = await ctxA2.newPage();
    A2.on("pageerror", (e) => errors.push(`A2: ${e.message}`));
    await signIn(A2, ADA);
    await waitFor(async () => Number((await withDb((db) => db.one("SELECT COUNT(*) AS n FROM e2e_devices WHERE user_id = ?", adaId))).n) >= 2, "the second browser did not register");
    // Ada's first browser gives the vault's key to the new one when it next connects. (It also asks whether to share earlier
    // messages with the new browser: put away.)
    await A.reload();
    const ask = A.locator("[data-sheet-layer]").first();
    if (await ask.isVisible({ timeout: 6000 }).catch(() => false)) {
      await A.keyboard.press("Escape");
      await ask.waitFor({ state: "detached", timeout: T }).catch(() => {});
    }
    await check(
      "Ada's second browser brings the photo into its own archive, picture and all",
      waitFor(async () => ((await keptHere(A2))[photo.id]?.size ?? 0) > 0, "the second browser has no copy of the photo", 90_000),
    );
    await A.waitForTimeout(500);
    await shot(A, "09-ada-archive-grid-desktop.png");
    // A sheet that came up meanwhile (Ada's first browser asked whether to share earlier messages with the new one): put away.
    for (let i = 0; i < 3 && (await A.locator("[data-sheet-layer]").first().isVisible().catch(() => false)); i++) {
      log(true, "a sheet over the archive is put away", (await A.locator("[data-sheet-layer] [role=dialog]").first().getAttribute("aria-label").catch(() => null)) ?? "");
      await A.keyboard.press("Escape");
      await A.waitForTimeout(600);
    }
    await kept.click();
    const stage = A.locator("[data-archive-viewer]");
    await check(
      "tapping it opens the photo as it was, from this device",
      stage.getByRole("img", { name: `Teal wall ${TAG}` }).waitFor({ timeout: T }).then(async () => {
        const src = await stage.getByRole("img", { name: `Teal wall ${TAG}` }).getAttribute("src");
        if (!src?.startsWith("blob:")) throw new Error(src ?? "no src");
      }),
    );
    await A.waitForTimeout(400);
    await shot(A, "10-ada-archive-viewer-desktop.png");
    const count = await statusCount(ADA);
    await stage.locator("[data-share-again]").click();
    await A.waitForURL("**/updates", { timeout: T });
    await A.getByRole("button", { name: "Share photo" }).click();
    await check("Share again posts it as a new update", waitFor(async () => (await statusCount(ADA)) === count + 1, "no new update"));
    const again = await newestStatus(ADA);
    log(again.id !== photo.id, "under an id of its own");
    await B.goto(`${BASE}/updates`);
    await check("which Ben gets", B.getByRole("button", { name: new RegExp(`^${ADA.name}: photo update`) }).first().waitFor({ timeout: T }));

    // Delete from the archive.
    await A.goto(`${BASE}/updates/archive`);
    await A.locator(`[data-archive-tile="${photo.id}"]`).click();
    await A.locator("[data-archive-viewer]").getByRole("button", { name: "Delete from archive" }).click();
    const confirm = A.getByRole("dialog", { name: "Delete from the archive?" }).or(A.getByRole("alertdialog", { name: "Delete from the archive?" }));
    await confirm.waitFor({ timeout: T });
    await confirm.getByRole("button", { name: "Delete", exact: true }).click();
    await check("Delete takes it out of the archive", A.locator(`[data-archive-tile="${photo.id}"]`).waitFor({ state: "detached", timeout: T }));
    log(!(await keptHere(A))[photo.id], "and out of this browser's store");
    await check("and out of Ada's second browser too", waitFor(async () => !(await keptHere(A2))[photo.id], "the second browser still has it", 60_000));
    // Clear the archive here, with one update still up on the status (kept, though the archive screen shows it only once it is
    // over): gone from the second browser too, which doesn't keep it again from the live status (and so put it back everywhere).
    await check("the update shared again is kept in the second browser", waitFor(async () => !!(await keptHere(A2))[again.id], "the second browser didn't keep it", 60_000));
    const clearing = await privacySheet(A);
    await clearing.getByRole("button", { name: /^Clear the archive/ }).click();
    await clearing.getByRole("button", { name: "Clear", exact: true }).click();
    await A.getByText("Archive cleared", { exact: true }).first().waitFor({ timeout: T }).catch(() => {});
    if (process.env.VERBOSE) await shot(A, "debug-after-clear.png");
    await check("Clear the archive empties it here", waitFor(async () => Object.keys(await keptHere(A)).length === 0, "this browser still keeps some"));
    await check("and in the second browser, the live update too", waitFor(async () => !(await keptHere(A2))[again.id], "the second browser still has it", 60_000));
    const againDoc = (() => {
      const h = createHash("sha256").update(`parley.status-archive:${again.id}`).digest("hex");
      return `5a7a2c41-${h.slice(0, 4)}-4${h.slice(4, 7)}-8${h.slice(7, 10)}-${h.slice(10, 22)}`;
    })();
    const againRev = async () => Number((await withDb((db) => db.one("SELECT rev FROM vault_chats WHERE user_id = ? AND id = ?", adaId, againDoc)))?.rev ?? 0);
    // Its document is now a marker that it was deleted (sealed: the server sees only that it changed).
    await check("its document in the vault is marked deleted", waitFor(async () => (await againRev()) > 0, "no document for it"));
    const marked = await againRev();
    await A2.reload();
    await A2.waitForTimeout(6000);
    log(!(await keptHere(A2))[again.id], "and the second browser doesn't keep it again from the status");
    // A browser that signs in afterwards keeps the live update at first (it can't know yet), then finds the marker once it has
    // the vault's key, and lets it go instead of sending it back.
    const ctxA3 = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const A3 = await ctxA3.newPage();
    A3.on("pageerror", (e) => errors.push(`A3: ${e.message}`));
    await signIn(A3, ADA);
    await waitFor(async () => Number((await withDb((db) => db.one("SELECT COUNT(*) AS n FROM e2e_devices WHERE user_id = ?", adaId))).n) >= 3, "the third browser did not register");
    // (It may get the key before its keeper runs, and never keep it at all.)
    const letGoIn = (page) => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("parley.statusArchive.letGo")).map((k) => localStorage.getItem(k)).join(" "));
    // Ada's first browser hands the new one the vault's key when it next connects (and asks about earlier messages: put away).
    await A.goto(`${BASE}/updates`);
    const askA = A.getByRole("dialog", { name: "Share earlier messages with this device?" });
    if (await askA.isVisible({ timeout: 6000 }).catch(() => false)) {
      await A.keyboard.press("Escape");
      await askA.waitFor({ state: "detached", timeout: T }).catch(() => {});
    }
    await check("a browser signed in after the clear reads the marker and lets the live update go", waitFor(async () => (await letGoIn(A3)).includes(again.id), "it never read the marker", 90_000));
    await A3.waitForTimeout(3000);
    log(!(await keptHere(A3))[again.id], "so it doesn't keep it");
    const after = await againRev();
    log(after === marked, "and doesn't send it back to the vault", `rev ${marked} → ${after}`);
    await ctxA3.close();
    await ctxA2.close();

    // The archive on Ben's phone, and the switch.
    await B.goto(`${BASE}/updates/archive`);
    await B.waitForTimeout(600);
    await shot(B, "11-ben-archive-empty-phone.png");
    const settings = await privacySheet(A);
    const toggle = settings.getByRole("switch", { name: "Keep my updates in the archive" });
    await toggle.click();
    await check("the switch turns the archive off", settings.getByRole("switch", { name: "Keep my updates in the archive", checked: false }).waitFor({ timeout: T }));
    await shot(A, "12-ada-archive-switch-desktop.png");
    const n = await statusCount(ADA);
    await shareText(A, OFF_TEXT);
    await waitFor(async () => (await statusCount(ADA)) === n + 1, "the update didn't reach the server");
    const offId = (await newestStatus(ADA)).id;
    await A.waitForTimeout(3000);
    log(!(await keptHere(A))[offId], "with it off, a new update isn't kept");
    const on2 = await privacySheet(A);
    await on2.getByRole("switch", { name: "Keep my updates in the archive" }).click();
  }

  // ===== 3. Scheduled updates =====
  if (on("schedule")) {
    const before = await statusCount(ADA);
    // A booked update that mentions Ben.
    await openTextComposer(A);
    const box = A.getByRole("textbox", { name: "Update text", exact: true });
    await box.pressSequentially(`${LATER_TEXT} @Be`);
    const list = A.getByRole("listbox", { name: "People to mention" });
    await list.getByRole("option", { name: new RegExp(BEN.name) }).click();
    await A.locator("[data-schedule-button]").click();
    const when = A.getByRole("dialog", { name: "Schedule update" });
    await when.waitFor({ timeout: T });
    await A.waitForTimeout(350);
    await shot(A, "13-ada-schedule-sheet-desktop.png");
    await when.locator("[data-quick=hour]").click();
    await when.getByRole("button", { name: /^Schedule for / }).click();
    await when.waitFor({ state: "detached", timeout: T });
    await check("the composer shows when it will go", A.locator("[data-scheduled-at]").waitFor({ timeout: T }));
    await shot(A, "14-ada-composer-scheduled-desktop.png");
    await A.getByRole("button", { name: "Schedule update" }).click();
    const booked = await (async () => {
      let row;
      await waitFor(async () => (row = await withDb((db) => db.one("SELECT * FROM scheduled_statuses WHERE user_id = ? ORDER BY created_at DESC LIMIT 1", adaId))), "nothing was booked");
      return row;
    })();
    const ahead = Number(booked.send_at) - Date.now();
    log(ahead > 55 * 60_000 && ahead < 65 * 60_000, "the server holds it for an hour from now", `${Math.round(ahead / 60_000)} minutes`);
    log(!(await withDb((db) => db.one("SELECT 1 FROM statuses WHERE id = ?", booked.status_id))) && (await statusCount(ADA)) === before, "it isn't shared yet");
    const notes = JSON.parse(booked.notes);
    log(notes.length === 1, "the note to Ben is booked with it");
    const stored = await storedFinds([LATER_TEXT], []);
    log(!stored.has(LATER_TEXT), "the server stores its words nowhere in a readable form");
    await A.goto(`${BASE}/updates`);
    const listed = A.locator(`[data-scheduled-update="${booked.status_id}"]`);
    await check("My status lists it", listed.waitFor({ timeout: T }));
    await check("opened on this device from its sealed copy", listed.getByText(LATER_TEXT, { exact: false }).first().waitFor({ timeout: T }));
    await shot(A, "15-ada-scheduled-list-desktop.png");

    // Edit: tomorrow morning.
    await listed.getByRole("button", { name: "Change the scheduled update" }).click();
    const edit = A.getByRole("dialog", { name: "Scheduled update" });
    await edit.waitFor({ timeout: T });
    await A.waitForTimeout(350);
    await shot(A, "16-ada-scheduled-edit-desktop.png");
    await edit.locator("[data-quick=morning]").click();
    await edit.getByRole("button", { name: /^Save for / }).click();
    await edit.waitFor({ state: "detached", timeout: T });
    const moved = await withDb((db) => db.one("SELECT send_at FROM scheduled_statuses WHERE id = ?", booked.id));
    const nine = new Date(moved.send_at);
    log(nine.getHours() === 9 && nine.getMinutes() === 0 && Number(moved.send_at) > Date.now() + HOUR, "Edit moves it to nine tomorrow morning", nine.toString());
    const note = await withDb((db) => db.one("SELECT send_at FROM scheduled_messages WHERE id = ?", notes[0]));
    log(Number(note?.send_at) === Number(moved.send_at) + 2000, "and its note to Ben moves with it");

    // A second one, cancelled.
    await shareText(A, CANCEL_TEXT, { later: inAnHour });
    let second;
    await waitFor(async () => (second = await withDb((db) => db.one("SELECT * FROM scheduled_statuses WHERE user_id = ? AND id <> ? ORDER BY created_at DESC LIMIT 1", adaId, booked.id))), "the second wasn't booked");
    await A.goto(`${BASE}/updates`);
    const secondRow = A.locator(`[data-scheduled-update="${second.status_id}"]`);
    await secondRow.waitFor({ timeout: T });
    await secondRow.getByRole("button", { name: "Cancel the scheduled update" }).click();
    const cancel = A.getByRole("dialog", { name: "Cancel this scheduled update?" }).or(A.getByRole("alertdialog", { name: "Cancel this scheduled update?" }));
    await cancel.waitFor({ timeout: T });
    await shot(A, "17-ada-scheduled-cancel-desktop.png");
    await cancel.getByRole("button", { name: "Cancel update" }).click();
    await check("Cancel takes it off the list", secondRow.waitFor({ state: "detached", timeout: T }));
    log(!(await withDb((db) => db.one("SELECT 1 FROM scheduled_statuses WHERE id = ?", second.id))), "and off the server");

    // A third, shared now from its edit sheet.
    await shareText(A, NOW_TEXT, { later: inAnHour });
    let third;
    await waitFor(async () => (third = await withDb((db) => db.one("SELECT * FROM scheduled_statuses WHERE user_id = ? AND id <> ? ORDER BY created_at DESC LIMIT 1", adaId, booked.id))), "the third wasn't booked");
    await A.goto(`${BASE}/updates`);
    const thirdRow = A.locator(`[data-scheduled-update="${third.status_id}"]`);
    await thirdRow.getByRole("button", { name: "Change the scheduled update" }).click();
    await A.getByRole("dialog", { name: "Scheduled update" }).getByRole("button", { name: "Share now" }).click();
    await check("Share now shares it at once", waitFor(async () => !!(await withDb((db) => db.one("SELECT 1 FROM statuses WHERE id = ?", third.status_id))), "it wasn't shared"));
    await B.goto(`${BASE}/updates`);
    await check("Ben gets it", B.getByRole("button", { name: new RegExp(`^${ADA.name}: ${NOW_TEXT}`) }).waitFor({ timeout: T }));

    // The first goes at its time, brought forward to a few seconds from now.
    const soon = Date.now() + 4000;
    await withDb(async (db) => {
      await db.run("UPDATE scheduled_statuses SET send_at = ? WHERE id = ?", soon, booked.id);
      await db.run("UPDATE scheduled_messages SET send_at = ? WHERE id = ?", soon + 2000, notes[0]);
    });
    await check(
      "at its time the server shares it",
      waitFor(async () => !!(await withDb((db) => db.one("SELECT 1 FROM statuses WHERE id = ?", booked.status_id))), "it was never shared", 40_000),
    );
    await check("Ben gets it then", B.getByRole("button", { name: new RegExp(`^${ADA.name}: ${LATER_TEXT}`) }).waitFor({ timeout: T }));
    // The chat's address is the same on both sides.
    await B.goto(adaBen);
    await check("followed by the note that it mentions him", B.locator("[data-status-mention-card]").last().getByText("Ada mentioned you in their update", { exact: true }).waitFor({ timeout: T }));
    log(!(await withDb((db) => db.one("SELECT 1 FROM scheduled_statuses WHERE user_id = ?", adaId))), "nothing of Ada's is waiting on the server any more");
    await A.goto(`${BASE}/updates`);
    await A.waitForTimeout(1500);
    log((await A.locator("[data-scheduled-updates]").count()) === 0, "and Ada's My status lists nothing scheduled");
    await shot(A, "18-ada-after-schedule-desktop.png");
  }

  log(errors.length === 0, "no uncaught errors on any page", errors.slice(0, 3).join(" | "));
} catch (err) {
  log(false, "stopped", String(err?.message ?? err).split("\n").slice(0, process.env.VERBOSE ? 12 : 1).join(" | "));
  await shot(A, "fail-a.png");
  await shot(B, "fail-b.png");
  await shot(C, "fail-c.png");
} finally {
  console.log(`${passed} passed, ${failed} failed`);
  await browser.close();
}
