// Settings and chat controls, across three people. Ada changes her username and Ben sees it live; the
// old one is free for Cy to take. Ada mutes Ben for 8 hours: the chat list shows the mute and the time
// left, and Ben's next message makes no sound and only a grey count. Ada locks the chat with a PIN: it
// leaves the list and search, its alert carries no text, a wrong PIN is refused, the right one opens it,
// and repeated misses make her wait. Ada's default disappearing timer applies to a new chat with Cy.
// Media auto-download holds a photo back until tapped, a tone choice persists, and Download my data
// returns a ZIP whose JSON parses and holds a sent message. The shortcuts sheet and keys work.
// Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "settings");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Settings", handle: `adas${R}`, pw: "settings-Pass-1" };
const BEN = { name: "Ben Settings", handle: `bens${R}`, pw: "settings-Pass-2" };
// Cy signs up with the username Ada gives up.
const CY = { name: "Cy Settings", handle: ADA.handle, pw: "settings-Pass-3" };
const NEW_HANDLE = `adanew${R}`;
const PIN = "246813";
const T = 20000;

// Autoplay is allowed so the tone can be counted without a real speaker.
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, e.message.split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) });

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

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+$/, { timeout: T });
  await page.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  return page.url();
}

async function send(page, text) {
  await page.getByLabel("Message", { exact: true }).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await page.locator("div[id^='m-']").filter({ hasText: text }).first().waitFor({ timeout: T });
}

// The chat list row for a chat, by its name.
const row = (page, name) => page.locator('aside[aria-label="Chats"] li').filter({ hasText: name }).first();
const oscillators = (page) => page.evaluate(() => window.__osc);
const button = (page, name) => page.getByRole("button", { name, exact: true });
// The Locked chats row at the top of the list. Its name adds "new messages" when one is waiting.
const lockedRow = (page) => page.getByRole("button", { name: /^Locked chats/ });

// Reads a ZIP the way an unzip tool does: end record, central directory, then each local header.
function readZip(buf) {
  let end = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      end = i;
      break;
    }
  }
  if (end < 0) throw new Error("no end-of-archive record");
  const count = buf.readUInt16LE(end + 10);
  let p = buf.readUInt32LE(end + 16);
  const files = [];
  for (let k = 0; k < count; k++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error(`bad central header ${k}`);
    const method = buf.readUInt16LE(p + 10);
    const crc = buf.readUInt32LE(p + 16);
    const size = buf.readUInt32LE(p + 24);
    const nameLen = buf.readUInt16LE(p + 28);
    const skip = buf.readUInt16LE(p + 30) + buf.readUInt16LE(p + 32);
    const offset = buf.readUInt32LE(p + 42);
    const name = buf.toString("utf8", p + 46, p + 46 + nameLen);
    if (buf.readUInt32LE(offset) !== 0x04034b50) throw new Error(`bad local header for ${name}`);
    const start = offset + 30 + buf.readUInt16LE(offset + 26) + buf.readUInt16LE(offset + 28);
    const data = buf.subarray(start, start + size);
    files.push({ name, method, data, crcOk: zlib.crc32(data) === crc });
    p += 46 + nameLen + skip;
  }
  return files;
}

async function makePhoto(page) {
  const dataUrl = await page.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 1200;
    c.height = 900;
    const g = c.getContext("2d");
    const grad = g.createLinearGradient(0, 0, 1200, 900);
    grad.addColorStop(0, "hsl(200 60% 55%)");
    grad.addColorStop(1, "hsl(260 45% 28%)");
    g.fillStyle = grad;
    g.fillRect(0, 0, 1200, 900);
    return c.toDataURL("image/jpeg", 0.85);
  });
  const file = path.join(OUT, "photo.jpg");
  fs.writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));
  return file;
}

const desk = { viewport: { width: 1280, height: 820 }, acceptDownloads: true };
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const ctxC = await browser.newContext(phone);
// On Ada's side: count every oscillator the page makes (each tone makes at least one), record alerts
// instead of showing them, and let the test say whether the tab is out of sight.
await ctxA.addInitScript(() => {
  window.__osc = 0;
  const make = AudioContext.prototype.createOscillator;
  AudioContext.prototype.createOscillator = function (...args) {
    window.__osc += 1;
    return make.apply(this, args);
  };
  window.__hidden = false;
  Object.defineProperty(Document.prototype, "hidden", { configurable: true, get: () => window.__hidden });
  window.__alerts = [];
  window.Notification = class {
    static permission = "granted";
    static requestPermission() {
      return Promise.resolve("granted");
    }
    constructor(title, opts) {
      window.__alerts.push({ title, body: opts?.body ?? "" });
    }
    close() {}
  };
});
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const C = await ctxC.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  const adaChat = await openChatWith(A, BEN);
  await send(A, "Hello from Ada");
  const benChat = await openChatWith(B, ADA);

  // ----- 1. Username -----
  await B.goto(`${benChat}/info`);
  await B.getByText(`@${ADA.handle}`, { exact: true }).waitFor({ timeout: T });

  await A.goto(`${BASE}/settings/account`);
  const handleField = A.getByLabel("Username", { exact: true });
  await handleField.fill(BEN.handle);
  await button(A, "Change username").click();
  await check("a username someone else has is refused with a clear message", A.getByRole("alert").filter({ hasText: `@${BEN.handle} is taken` }).waitFor({ timeout: T }));

  await handleField.fill(NEW_HANDLE);
  await button(A, "Change username").click();
  await check("changing the username shows the new one on the account page", A.getByText(`@${NEW_HANDLE}`, { exact: true }).first().waitFor({ timeout: T }));
  await check("the other person sees the new username live, without a reload", B.getByText(`@${NEW_HANDLE}`, { exact: true }).waitFor({ timeout: T }));
  await A.reload();
  await A.getByText(/You can change it again on/).waitFor({ timeout: T });
  log(await handleField.isDisabled(), "a second change within 14 days is held back, and the page says when it opens again");
  await A.getByText(/You can change it again on/).scrollIntoViewIfNeeded();
  await shot(A, "1-username-cooldown.png");
  await signUp(C, CY);
  log(true, "the old username is free at once: Cy signs up with it");

  // ----- 2. Mute for 8 hours: icon and time left, no tone, grey count -----
  await A.goto(`${BASE}/chats`);
  await row(A, BEN.name).waitFor({ timeout: T });
  await A.getByLabel("Search chats").click(); // a first tap, which browsers need before a page makes sound
  let before = await oscillators(A);
  await B.goto(benChat);
  await send(B, "Ping one");
  await row(A, BEN.name).getByText("Ping one").waitFor({ timeout: T });
  await A.waitForTimeout(500);
  const loudBadge = await row(A, BEN.name).locator('[data-unread="loud"]').count();
  log((await oscillators(A)) > before && loudBadge === 1, "before muting, a message plays the tone and shows a green unread count", `oscillators ${before}→${await oscillators(A)}`);

  await row(A, BEN.name).click({ button: "right" });
  await A.getByRole("menuitem", { name: "Read", exact: true }).click();
  await row(A, BEN.name).click({ button: "right" });
  await A.getByRole("menuitem", { name: /^Mute( notifications)?$/ }).click();
  await A.getByRole("menu", { name: "Mute notifications" }).getByRole("menuitemradio", { name: /^8 hours/ }).click();
  await check(
    "muting for 8 hours shows the mute icon with the time left in the chat list",
    row(A, BEN.name).locator('[data-muted="timed"]').filter({ hasText: "8h" }).waitFor({ timeout: T }),
  );
  await A.waitForTimeout(400);
  await shot(A, "2-muted-row.png");

  before = await oscillators(A);
  await send(B, "Ping two");
  await row(A, BEN.name).getByText("Ping two").waitFor({ timeout: T });
  await A.waitForTimeout(800);
  log((await oscillators(A)) === before, "a message in the muted chat plays no tone", `oscillators ${before}→${await oscillators(A)}`);
  log((await row(A, BEN.name).locator('[data-unread="muted"]').count()) === 1, "its unread count shows in grey, not green");
  const railBadge = (await A.locator('nav[aria-label="Primary"] a[aria-label="Chats"]').innerText()).replace(/\D/g, "");
  log(railBadge === "", "the Chats badge leaves the muted chat out", `badge "${railBadge}"`);

  await A.goto(`${adaChat}/info`);
  await check("the info screen says until when the chat is muted", A.getByText(/^Muted until/).waitFor({ timeout: T }));
  // The row opens the same choices, with Off among them and the length in use ticked.
  await A.getByRole("button", { name: /^Mute notifications/ }).click();
  const muteSheet = A.getByRole("menu", { name: "Mute notifications" });
  await muteSheet.getByRole("menuitemradio", { name: /^Off/ }).click();
  // The sheet goes a moment after the tick moves; then the info row says the chat is on again.
  await muteSheet.waitFor({ state: "detached", timeout: T });
  await check("Off in the info screen's mute choices unmutes the chat", A.getByText(/^Muted until/).waitFor({ state: "detached", timeout: T }));

  // ----- 3. Chat lock -----
  await A.getByRole("switch", { name: "Chat lock" }).click();
  const lockSheet = A.getByRole("dialog", { name: "Lock this chat" });
  await lockSheet.getByLabel("Choose a PIN").fill(PIN);
  await lockSheet.getByRole("button", { name: "Next", exact: true }).click();
  await lockSheet.getByLabel("Confirm your PIN").fill(PIN);
  await A.waitForTimeout(300);
  await shot(A, "3-lock-confirm.png");
  await lockSheet.getByRole("button", { name: "Lock chat", exact: true }).click();
  await A.waitForURL(/\/chats$/, { timeout: T });
  await lockedRow(A).waitFor({ timeout: T });
  // The row leaves with its exit animation, so wait for it to go rather than for a fixed time.
  const left = await row(A, BEN.name).waitFor({ state: "detached", timeout: T }).then(() => true, () => false);
  log(left && (await row(A, BEN.name).count()) === 0, "a locked chat leaves the chat list, and a Locked chats row appears");
  await shot(A, "4-locked-row.png");

  // Searched by its whole name: no chat, and Ben isn't offered as someone new on Parley either (the search finds people
  // too, but never the other side of a locked chat).
  await A.getByLabel("Search chats").fill(BEN.name);
  // Other accounts with the same name (from earlier runs) may be offered under On Parley; no chat is listed for it.
  await A.locator("[data-search-people]").or(A.getByText(`No chats match “${BEN.name}”.`)).first().waitFor({ timeout: T });
  await A.waitForTimeout(400);
  log((await A.locator('aside[aria-label="Chats"] a[data-select-id]').filter({ hasText: BEN.name }).count()) === 0, "searching the chat list doesn't find it");
  log((await A.locator("[data-search-people]").getByText(`@${BEN.handle}`).count()) === 0, "nor offers the locked chat's person under On Parley");
  await A.getByLabel("Search chats").press("Escape");
  await A.keyboard.press("Control+k");
  await A.getByLabel("Search chats and messages").fill("Ping");
  await check("searching messages doesn't find it either", A.getByText("Nothing matches “Ping”.").waitFor({ timeout: T }));
  await A.keyboard.press("Escape");
  await check("Escape closes the search", A.getByRole("dialog", { name: "Search" }).waitFor({ state: "detached", timeout: T }));

  await A.evaluate(() => {
    window.__hidden = true;
    window.__alerts.length = 0;
  });
  await send(B, "Secret plan at noon");
  await A.waitForFunction(() => window.__alerts.length > 0, null, { timeout: T }).catch(() => {});
  const alerts = await A.evaluate(() => {
    window.__hidden = false;
    return window.__alerts;
  });
  log(
    alerts.length === 1 && !alerts[0].body.includes("Secret") && !alerts[0].title.includes("Ben"),
    "a locked chat's alert shows no name and no message text",
    JSON.stringify(alerts),
  );

  await lockedRow(A).click();
  const openSheet = A.getByRole("dialog", { name: "Locked chats" });
  await openSheet.getByLabel("Enter your PIN").fill("111111");
  await openSheet.getByRole("button", { name: "Open locked chats", exact: true }).click();
  await check("a wrong PIN is refused with a clear message", openSheet.getByRole("alert").filter({ hasText: "Wrong PIN" }).waitFor({ timeout: T }));
  await A.waitForTimeout(500);
  await shot(A, "5-wrong-pin.png");
  await openSheet.getByLabel("Enter your PIN").fill(PIN);
  await openSheet.getByRole("button", { name: "Open locked chats", exact: true }).click();
  await A.locator("h1").filter({ hasText: "Locked chats" }).waitFor({ timeout: T });
  await check("the right PIN opens Locked chats, with the chat in it", row(A, BEN.name).waitFor({ timeout: T }));
  await row(A, BEN.name).click();
  await check("the locked chat opens and shows its messages", A.locator("div[id^='m-']").filter({ hasText: "Secret plan at noon" }).first().waitFor({ timeout: T }));
  await A.waitForTimeout(400);
  await shot(A, "6-locked-open.png");

  // Shut them again, then miss five times: the sixth try has to wait.
  await A.goto(`${BASE}/chats`);
  await lockedRow(A).click();
  for (let i = 0; i < 5; i++) {
    await openSheet.getByLabel("Enter your PIN").fill("000000");
    await openSheet.getByRole("button", { name: "Open locked chats", exact: true }).click();
    await openSheet.getByRole("alert").filter({ hasText: /Wrong PIN|Too many/ }).waitFor({ timeout: T });
    await A.waitForTimeout(250);
  }
  await check("after five wrong PINs the next try has to wait, with a countdown", openSheet.getByText(/Try again in \d+ s/).waitFor({ timeout: T }));
  log((await openSheet.getByRole("button", { name: "Open locked chats", exact: true }).count()) === 0, "there is no unlock button to press during the wait");
  await shot(A, "7-pin-wait.png");
  await A.keyboard.press("Escape");

  // ----- 4. Default disappearing messages -----
  await A.goto(`${BASE}/settings/chats`);
  await A.getByText("Default disappearing messages", { exact: true }).click();
  await A.getByRole("menu", { name: "Default disappearing messages" }).getByRole("menuitemradio", { name: /^24 hours/ }).click();
  await A.getByText("New chats start with 24 hours").first().waitFor({ timeout: T });
  await A.reload();
  await check("the default timer is saved", A.getByText("New chats start with 24 hours").first().waitFor({ timeout: T }));
  await shot(A, "8-chat-settings.png");
  const cyChat = await openChatWith(A, CY);
  await check("a new chat takes the default timer", A.locator("[data-chat-intro]").getByText("24 hours").first().waitFor({ timeout: T }));
  await A.goto(`${cyChat}/info`);
  await check("its info screen shows the timer, and can still change it", A.getByText("Messages go after 24 hours", { exact: true }).waitFor({ timeout: T }));
  await A.goto(cyChat);
  await send(A, `Export me ${R}`);

  // ----- 5. Media auto-download: Photos off for Wi-Fi holds Cy's photo back until tapped -----
  // A computer counts as Wi-Fi, so this is the Wi-Fi list's Photos box. Wait for the save itself before leaving the page.
  await A.goto(`${BASE}/settings/storage`);
  await A.getByRole("button", { name: /^When connected on Wi-Fi/ }).click();
  const wifiList = A.getByRole("dialog", { name: "When connected on Wi-Fi" });
  await Promise.all([
    A.waitForResponse((r) => r.request().method() === "POST" && (r.request().postData() ?? "").includes("mediaAutoDownload"), { timeout: T }),
    wifiList.getByRole("checkbox", { name: /^Photos/ }).click(),
  ]);
  await wifiList.getByRole("button", { name: "Close", exact: true }).click();
  const cyThread = await openChatWith(C, { ...ADA, handle: NEW_HANDLE });
  await C.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(await makePhoto(C));
  // One photo opens the photo editor first; send it from there.
  // A photo waits in the message box; a tap on it opens the editor.
  await C.locator("[data-tray-id] button").first().click({ timeout: 15000 });
  await C.getByRole("dialog", { name: "Edit photo" }).getByRole("button", { name: "Send photo", exact: true }).click();
  await C.locator('button[aria-label="Open photo"]').first().waitFor({ timeout: T });
  await A.goto(cyChat);
  const placeholder = A.locator("[data-media-placeholder]").first();
  await check("with auto-download off, a photo from someone else waits as a placeholder", placeholder.waitFor({ timeout: T }));
  await A.waitForTimeout(400);
  await shot(A, "9-media-placeholder.png");
  await placeholder.click();
  await check("tapping the placeholder loads the photo", A.locator('button[aria-label="Open photo"] img').first().waitFor({ timeout: T }));
  void cyThread;

  // ----- 6. Message tone -----
  await A.goto(`${BASE}/settings/notifications`);
  await A.getByRole("radio", { name: /^Chime/ }).click();
  // The choice is kept on the server in the background; give that a moment before the reload.
  await A.waitForTimeout(800);
  await A.reload();
  await check("the chosen message tone is saved", A.locator('[role=radio][aria-checked="true"]').filter({ hasText: "Chime" }).waitFor({ timeout: T }));
  before = await oscillators(A);
  await button(A, "Play Drop").click();
  await A.waitForTimeout(300);
  log((await oscillators(A)) > before, "each tone has a preview button that plays it");
  await shot(A, "10-tones.png");

  // ----- 7. Download my data -----
  await A.goto(`${BASE}/settings/account`);
  // The row's own button starts the download (the row title has no handler). Wait for the handler before clicking.
  const dataRow = A.getByRole("button", { name: "Download", exact: true });
  await dataRow.waitFor({ timeout: T });
  await dataRow.evaluate(async (el) => {
    for (let i = 0; i < 400 && !Object.keys(el).some((k) => k.startsWith("__reactProps")); i++) await new Promise((r) => setTimeout(r, 25));
  });
  const [download] = await Promise.all([A.waitForEvent("download", { timeout: T }), dataRow.click()]);
  const zipPath = path.join(OUT, "export.zip");
  await download.saveAs(zipPath);
  log(/^parley-.+\.zip$/.test(download.suggestedFilename()), "Download my data saves a .zip", download.suggestedFilename());
  const files = readZip(fs.readFileSync(zipPath));
  // The photo in the chat is end to end encrypted, so it isn't in the ZIP; the data file is.
  log(files.length >= 1 && files.every((f) => f.method === 0 && f.crcOk), "the ZIP opens and every file's CRC-32 checks out", `${files.length} files`);
  const json = JSON.parse(files.find((f) => f.name === "parley-data.json")?.data.toString("utf8") ?? "{}");
  // Messages are end to end encrypted, so the server can't export their words: the message is listed with its sender and
  // time and marked encrypted, and the words appear nowhere in the ZIP.
  const all = (json.chats ?? []).flatMap((c) => c.messages ?? []);
  const sealed = all.find((m) => m.encrypted === true && m.text === null && m.sender?.handle === NEW_HANDLE && /^\d{4}-/.test(m.sentAt ?? ""));
  log(!!sealed, "its JSON parses and lists the sent message, with sender and time, marked encrypted");
  log(!files.some((f) => f.data.toString("utf8").includes(`Export me ${R}`)), "the words of the message appear nowhere in the ZIP");
  const sealedPhoto = all.find((m) => m.encrypted === true && m.attachment && m.attachment.file === null);
  log(!!sealedPhoto, "the photo sent in the chat is listed as encrypted, with no file in the ZIP");
  log(json.profile?.username === NEW_HANDLE && json.settings?.defaultDisappearing === "24h", "the profile and settings are in it");
  const anon = await fetch(`${BASE}/api/export`);
  log(anon.status === 401, "without a signed-in session the download is refused", `status ${anon.status}`);

  // ----- 8. Keyboard shortcuts -----
  await A.goto(`${BASE}/chats`);
  await A.getByRole("button", { name: "More", exact: true }).first().click();
  // Folded under More: a menu shows its first few rows.
  const keysItem = A.getByRole("menuitem", { name: "Keyboard shortcuts", exact: true });
  await A.getByRole("menu").last().waitFor({ timeout: 5000 });
  if (!(await keysItem.isVisible().catch(() => false))) await A.getByRole("menuitem", { name: "More", exact: true }).click();
  // The rows under More come out from behind it; a click waits for them, as a hand does.
  await A.waitForTimeout(500);
  await keysItem.click();
  const sheet = A.getByRole("dialog", { name: "Keyboard shortcuts" });
  await check("the shortcuts sheet opens from the chat list's menu", sheet.getByText("Search chats and messages").waitFor({ timeout: T }));
  await A.waitForTimeout(400);
  await shot(A, "11-shortcuts.png");
  await A.keyboard.press("Escape");
  await check("Escape closes the sheet", sheet.waitFor({ state: "detached", timeout: T }));
  await A.keyboard.press("Control+Shift+A");
  await check("Ctrl+Shift+A opens Archived", A.locator("h1").filter({ hasText: "Archived" }).waitFor({ timeout: T }));
  await A.keyboard.press("Control+Alt+N");
  await check("Ctrl+Alt+N starts a new chat", A.waitForURL(/\/new\/chat/, { timeout: T }));

  // ----- 9. The same screens on a phone -----
  const P = await (await browser.newContext(phone)).newPage();
  P.on("pageerror", (e) => errors.push(`P: ${e.message}`));
  await P.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await P.goto(`${BASE}/welcome`);
  await P.getByLabel("Username", { exact: true }).fill(NEW_HANDLE);
  await P.getByLabel("Password", { exact: true }).fill(ADA.pw);
  await P.locator("form button[type=submit]").click();
  await check("the new username signs in", P.waitForURL("**/chats", { timeout: T }));
  await P.waitForTimeout(600);
  await shot(P, "12-phone-chats.png");
  await P.goto(adaChat);
  await check("a link straight to a locked chat asks for the PIN first", P.getByText("This chat is locked", { exact: true }).waitFor({ timeout: T }));
  log((await P.getByText("Secret plan at noon").count()) === 0, "and shows none of its messages until then");
  await P.waitForTimeout(400);
  await shot(P, "16-phone-locked-gate.png");
  await P.goto(`${BASE}/settings/chats`);
  await P.waitForTimeout(600);
  await shot(P, "13-phone-chat-settings.png");
  await P.mouse.wheel(0, 900);
  await P.waitForTimeout(400);
  await shot(P, "14-phone-chat-settings-2.png");
  // A phone has no keyboard shortcuts to list: Help leaves the row out (the sheet opens from Help on a computer).
  await P.goto(`${BASE}/settings/help`);
  await P.getByRole("heading", { name: "Help and about" }).first().waitFor({ timeout: T });
  await P.waitForTimeout(500);
  log((await P.getByText("Keyboard shortcuts", { exact: true }).count()) === 0, "a phone's Help doesn't list keyboard shortcuts");
  await shot(P, "15-phone-help.png");
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
  await C.screenshot({ path: path.join(OUT, "fail-c.png") }).catch(() => {});
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 4).join(" | "));
  if (failed) process.exitCode = 1;
  await browser.close();
}
