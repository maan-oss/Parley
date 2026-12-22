// Message requests, the group safety card and the screen-share warning (README: Message requests). Rae is the person being
// written to, on a computer (and at phone size for the screenshots).
// - Sam, who isn't Rae's contact, writes first: the chat goes under Message requests at the top of Chats, with a quiet count,
//   no badge on the Chats tab, no alert in the open tab and no push to Rae's closed phone. Opening it doesn't send Sam blue
//   ticks. Accept moves it to Chats and sends them; from then on her phone gets pushes from Sam.
// - Nothing is said about who Sam is beyond what's true: no "new account" note (everyone is new at first), and nothing about
//   how he writes to people, since he has written to nobody else.
// - Tia's message asks for a code: the row says it may be a scam, the chat's band says what she asked for, and Block (after
//   asking) blocks Tia and takes the request away. Uma's request is accepted by replying. Vic is reported (with Block on), and
//   the request goes. Each of these is noted against the one who wrote first (lib/server/outreach.ts).
//   Wes's request is deleted, and comes back as a request when Wes writes again. By then three other people Wes wrote to
//   two days ago have blocked him and twenty more never answered (rows put in the database), so his request says both, and
//   is marked (for the blocks).
// - Yul opens Rae's QR code: that chat is Rae's own invitation, so it lands in Chats, not Requests.
// - Val, then Wes, strangers, add Rae to groups: each opens on its safety card (who added her, members, when it was made,
//   no contacts in it, the community), stays quiet, and hides its messages until Stay. Exit group leaves without opening it.
// - Zed, a stranger, calls Rae: sharing her screen asks first. Sam, now a contact, gets her screen at once.
// Needs PARLEY_URL and DATABASE_URL. The push checks need the server's PARLEY_FCM_BASE_URL to point at FCM_PORT here
// (default 3298, as e2e/native-push.mjs); with SKIP_PUSH=1 they are left out. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "message-requests");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the stored chats");
const FCM_PORT = Number(process.env.FCM_PORT ?? 3298);
const PUSH = process.env.SKIP_PUSH !== "1";
const R = Date.now().toString(36).slice(-5);
const person = (name, tag, n) => ({ name, handle: `${tag}${R}`, pw: `request-pass-${n}` });
const RAE = person("Rae Target", "raer", 1);
const SAM = person("Sam Newcomer", "samr", 2);
const TIA = person("Tia Scammer", "tiar", 3);
const UMA = person("Uma Neighbour", "umar", 4);
const VIC = person("Vic Spammer", "vicr", 5);
const WES = person("Wes Stranger", "wesr", 6);
const YUL = person("Yul Friend", "yulr", 7);
const VAL = person("Val Promoter", "valr", 8);
const ZED = person("Zed Caller", "zedr", 9);
const T = 30000;
const ANDROID_TOKEN = `android-request-token-${R}`;

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--enable-usermedia-screen-capturing", "--auto-select-desktop-capture-source=Entire screen"],
});
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (page, name) => page.waitForTimeout(450).then(() => page.screenshot({ path: path.join(OUT, name) })).catch(() => {});
// The same screen at phone size, for the screenshots.
async function phoneShot(page, name) {
  const size = page.viewportSize();
  await page.setViewportSize({ width: 390, height: 844 });
  await shot(page, name);
  await page.setViewportSize(size);
  await page.waitForTimeout(300);
}

// ----- A stand-in for Firebase Cloud Messaging: any token is accepted, and each send is recorded. -----
const fcm = [];
let mock = null;
if (PUSH) {
  mock = http.createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      const url = new URL(req.url, "http://mock");
      res.setHeader("content-type", "application/json");
      if (req.method === "POST" && url.pathname === "/token") return res.end(JSON.stringify({ access_token: `fcm-${R}`, expires_in: 3600, token_type: "Bearer" }));
      if (req.method === "POST" && url.pathname.endsWith("/messages:send")) {
        fcm.push(JSON.parse(body));
        return res.end(JSON.stringify({ name: "projects/parley-test/messages/1" }));
      }
      res.statusCode = 404;
      res.end("{}");
    });
  });
  await new Promise((resolve, reject) => mock.once("error", reject).listen(FCM_PORT, "127.0.0.1", resolve));
}
const pushesTo = (token) => fcm.filter((m) => m.message?.token === token);

// Stands in for the Capacitor bridge: the app registers for push and saves this token (as e2e/native-push.mjs does).
function nativeShell({ token }) {
  const listeners = {};
  window.androidBridge = {};
  const methods = [["addListener", "callback"], ["removeListener", "promise"], ["requestPermissions", "promise"], ["register", "promise"]].map(([name, rtype]) => ({ name, rtype }));
  window.Capacitor = {
    isNativePlatform: () => true,
    getPlatform: () => "android",
    Plugins: {},
    PluginHeaders: [{ name: "PushNotifications", methods }],
    nativeCallback(plugin, method, options, callback) {
      if (method === "addListener") (listeners[options.eventName] ??= []).push(callback);
    },
    nativePromise(plugin, method) {
      if (method === "requestPermissions") return Promise.resolve({ receive: "granted" });
      if (method === "register") setTimeout(() => (listeners.registration ?? []).forEach((cb) => cb({ value: token })), 50);
      return Promise.resolve();
    },
  };
}

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByLabel("First name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

async function signIn(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.waitForURL("**/chats", { timeout: T });
}

// Writes to someone from New chat, the way a stranger would. Returns the chat's address.
async function writeTo(page, who, text) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator("button", { hasText: who.name }).first().click({ timeout: T });
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  if (text) await send(page, text);
  return page.url().split("#")[0];
}

async function send(page, text) {
  await page.getByLabel("Message", { exact: true }).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await bubble(page, text).waitFor({ timeout: T });
}

async function newGroup(page, name, people) {
  await page.goto(`${BASE}/new/group`);
  for (const who of people) {
    await page.getByPlaceholder(/^Search (people|by name or username)$/).fill(who.handle);
    await page.getByText(who.name, { exact: false }).first().click();
  }
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByPlaceholder("Group name").fill(name);
  await page.getByRole("button", { name: "Create group" }).click();
  await page.waitForURL(/\/chats\/g_[^/?]+$/, { timeout: T });
  return page.url();
}

const bubble = (page, text) => page.locator("[data-bubble]").filter({ hasText: text }).last();
const chatRow = (page, chatUrl) => page.locator(`aside a[href="${new URL(chatUrl).pathname}"]`);
const requestsRow = (page) => page.getByRole("button", { name: /^Message requests/ });
const panel = (page) => page.locator("[data-request-panel]");
const card = (page) => page.locator("[data-safety-card]");
const chatsTab = (page) => page.locator("nav a[href='/chats']").first();
const idOf = (url) => new URL(url).pathname.split("/")[2];

async function userId(handle) {
  return withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle))?.id);
}
async function screenOf(chatId, handle) {
  const id = await userId(handle);
  return withDb(async (db) => (await db.one("SELECT screen FROM chat_members WHERE chat_id = ? AND user_id = ?", chatId, id))?.screen ?? null);
}
async function isMemberRow(chatId, handle) {
  const id = await userId(handle);
  return withDb(async (db) => (await db.one("SELECT 1 FROM chat_members WHERE chat_id = ? AND user_id = ?", chatId, id)) !== undefined);
}
// The ticks the sender's own copy of their messages in a chat shows.
async function ticksOf(handle, chatId) {
  const id = await userId(handle);
  const rows = await withDb((db) => db.all("SELECT json FROM messages WHERE user_id = ? AND chat_id = ?", id, chatId));
  return rows.map((r) => JSON.parse(r.json)).filter((m) => m.senderId === id && m.kind !== "system").map((m) => m.ticks);
}
// What was noted about a chat `from` started with `to` (lib/server/outreach.ts).
async function outreachOf(from, to) {
  return withDb(async (db) => db.one("SELECT at, answered_at, blocked_at, reported_at FROM outreach WHERE sender_id = ? AND recipient_id = ?", await userId(from), await userId(to)));
}
async function until(what, fn, ms = T) {
  const end = Date.now() + ms;
  for (;;) {
    if (await fn()) return true;
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await sleep(250);
  }
}

// Rae's phone app signed in as a new device, so her computer may ask whether to share earlier messages with it. That isn't
// what this test is about: Not now.
async function notNow(page, wait = 2500) {
  const ask = page.getByRole("dialog", { name: "Share earlier messages with this device?" });
  if (await ask.waitFor({ timeout: wait }).then(() => true, () => false)) await ask.getByRole("button", { name: "Not now", exact: true }).click();
}

// Opens Message requests from Chats, then the request from this person.
async function openRequest(page, chatUrl) {
  await page.goto(`${BASE}/chats`);
  await notNow(page, 800);
  await requestsRow(page).click();
  const row = page.locator(`[data-request-row="${idOf(chatUrl)}"]`);
  await row.waitFor({ timeout: T });
  await row.click();
  await page.waitForURL(`**${new URL(chatUrl).pathname}`, { timeout: T });
  await panel(page).waitFor({ timeout: T });
}

const desk = { viewport: { width: 1280, height: 820 } };
const ctx = {};
const pages = {};
for (const who of [RAE, SAM, TIA, UMA, VIC, WES, YUL, VAL, ZED]) {
  ctx[who.handle] = await browser.newContext(desk);
}
// Rae's computer records alerts instead of showing them, and the test says whether her tab is out of sight.
await ctx[RAE.handle].addInitScript(() => {
  window.__hidden = false;
  Object.defineProperty(Document.prototype, "hidden", { configurable: true, get: () => window.__hidden });
  window.__alerts = [];
  window.Notification = class {
    static permission = "granted";
    static requestPermission = async () => "granted";
    constructor(title, opts) {
      window.__alerts.push({ title, body: opts?.body ?? "" });
    }
    close() {}
  };
});
for (const who of [RAE, SAM, TIA, UMA, VIC, WES, YUL, VAL, ZED]) pages[who.handle] = await ctx[who.handle].newPage();
let Rp = pages[RAE.handle];
const [S, Ti, U, V, W, Y, Va, Z] = [SAM, TIA, UMA, VIC, WES, YUL, VAL, ZED].map((w) => pages[w.handle]);
const errors = [];
for (const [h, p] of Object.entries(pages)) p.on("pageerror", (e) => errors.push(`${h}: ${e.message}`));

try {
  for (const who of [RAE, SAM, TIA, UMA, VIC, WES, YUL, VAL, ZED]) await signUp(pages[who.handle], who);

  // Rae's phone app registers for push, then closes.
  let phone = null;
  if (PUSH) {
    phone = await browser.newContext();
    await phone.addInitScript(nativeShell, { token: ANDROID_TOKEN });
    const app = await phone.newPage();
    const saved = app.waitForResponse((r) => r.request().method() === "POST" && (r.request().postData() ?? "").includes(ANDROID_TOKEN), { timeout: T });
    await signIn(app, RAE);
    await saved;
    await phone.close();
    log(true, "Rae's phone app registers for push");
  }

  // ===== 1. A first message from a stranger is a request: quiet, in its own list =====
  // Rae's computer is closed while Sam writes, so the server would push to her phone if it were an ordinary chat.
  await Rp.close();
  const samChat = await writeTo(S, RAE, `Hi Rae, Sam here from the school WhatsApp group ${R}`);
  if (PUSH) {
    await sleep(3000);
    log(pushesTo(ANDROID_TOKEN).length === 0, "the server sends no push for a message request", `${pushesTo(ANDROID_TOKEN).length} sent`);
  }
  log((await screenOf(idOf(samChat), RAE.handle)) === "request", "the server keeps Sam's chat as a request for Rae");
  log((await screenOf(idOf(samChat), SAM.handle)) === null, "and as an ordinary chat for Sam, who started it");
  Rp = await ctx[RAE.handle].newPage();
  Rp.on("pageerror", (e) => errors.push(`rae: ${e.message}`));
  await Rp.goto(`${BASE}/chats`);
  await notNow(Rp);
  await check("Rae's Chats shows a Message requests row", requestsRow(Rp).waitFor({ timeout: T }));
  log((await requestsRow(Rp).locator("[data-requests-count]").innerText()).trim() === "1", "with a quiet count of 1");
  // Not among Rae's chats; with nothing else in her Chats it waits there under Message requests, in place of "No chats yet".
  log((await Rp.locator(`aside a[href="${new URL(samChat).pathname}"]:not([data-waiting-requests] *)`).count()) === 0, "Sam's chat isn't among Rae's chats");
  log((await Rp.locator(`[data-waiting-requests] a[href="${new URL(samChat).pathname}"]`).count()) === 1, "with no other chats, it waits in Chats under Message requests");
  log((await Rp.getByText("No chats yet", { exact: true }).count()) === 0, "rather than a screen saying there are none");
  log((await chatsTab(Rp).getAttribute("aria-label")) === "Chats", "the Chats tab has no unread badge", await chatsTab(Rp).getAttribute("aria-label"));
  log(!(await Rp.title()).startsWith("("), "the window title has no unread count", await Rp.title());

  // While Rae's tab is out of sight, more messages from strangers make no alert.
  await Rp.evaluate(() => {
    window.__hidden = true;
    window.__alerts.length = 0;
  });
  await send(S, `Are you free to talk ${R}`);
  const tiaChat = await writeTo(Ti, RAE, `Your bank KYC expires today. Share the OTP code we just sent you to keep your account ${R}`);
  const umaChat = await writeTo(U, RAE, `Hello Rae, I live next door, flat 4B ${R}`);
  const vicChat = await writeTo(V, RAE, `Earn 5000 a day from home, reply YES ${R}`);
  const wesChat = await writeTo(W, RAE, `Hi there ${R}`);
  await sleep(2500);
  log((await Rp.evaluate(() => window.__alerts.length)) === 0, "no alert in Rae's open tab for any request", JSON.stringify(await Rp.evaluate(() => window.__alerts)));
  await Rp.evaluate(() => (window.__hidden = false));
  await check("the count shows five requests", Rp.locator("[data-requests-count]").getByText("5", { exact: true }).waitFor({ timeout: T }));
  log((await chatsTab(Rp).getAttribute("aria-label")) === "Chats", "still no badge on the Chats tab");
  await shot(Rp, "1-rae-chats-requests-row.png");
  await phoneShot(Rp, "1-rae-chats-requests-row-phone.png");

  // The list: newest first, a quiet grey count, and Tia's marked as a possible scam.
  await requestsRow(Rp).click();
  await check("Message requests opens its own list", Rp.getByRole("heading", { name: "Message requests" }).waitFor({ timeout: T }));
  const tiaRow = Rp.locator(`[data-request-row="${idOf(tiaChat)}"]`);
  await check("Tia's request is marked as a possible scam", tiaRow.locator("[data-scam-tag]").waitFor({ timeout: T }));
  log((await Rp.locator(`[data-request-row="${idOf(umaChat)}"] [data-scam-tag]`).count()) === 0, "Uma's ordinary hello isn't");
  log((await Rp.locator(`[data-request-row="${idOf(samChat)}"] [data-unread="muted"]`).count()) === 1, "Sam's unread count is the quiet grey one");
  await shot(Rp, "2-rae-requests-list.png");
  await phoneShot(Rp, "2-rae-requests-list-phone.png");

  // ===== 2. Opening a request: the panel, no blue ticks, then Accept =====
  await Rp.locator(`[data-request-row="${idOf(samChat)}"]`).click();
  await panel(Rp).waitFor({ timeout: T });
  log((await panel(Rp).getByText(`${SAM.name.split(" ")[0]} isn’t in your contacts`).count()) === 1, "the panel says Sam isn't in Rae's contacts");
  log((await panel(Rp).getByText("No groups in common").count()) === 1, "and that they share no groups");
  for (const label of ["Accept", "Block", "Report", "Delete"]) log((await panel(Rp).getByRole("button", { name: label, exact: true }).count()) === 1, `the panel offers ${label}`);
  log((await Rp.getByLabel("Message", { exact: true }).count()) === 1, "the message box stays, since replying accepts too");
  await sleep(800);
  log((await Rp.locator("[data-new-account], [data-new-account-tag]").count()) === 0, "nothing says Sam's account is new");
  log((await panel(Rp).locator("[data-sender-flags]").count()) === 0, "nor anything about how Sam writes to people, since he has written to nobody else");
  log(!!(await outreachOf(SAM.handle, RAE.handle))?.at, "Sam's first message to Rae is noted as a chat he started");
  await shot(Rp, "3-rae-request-panel.png");
  await phoneShot(Rp, "3-rae-request-panel-phone.png");
  await sleep(1500);
  log((await ticksOf(SAM.handle, idOf(samChat))).every((t) => t !== "read"), "Sam gets no blue ticks while it is a request", (await ticksOf(SAM.handle, idOf(samChat))).join(","));

  await panel(Rp).getByRole("button", { name: "Accept", exact: true }).click();
  await check("Accept says the chat moved to Chats", Rp.getByText(`${SAM.name.split(" ")[0]} moved to Chats`).waitFor({ timeout: T }));
  await check("and the panel goes", panel(Rp).waitFor({ state: "detached", timeout: T }));
  log((await screenOf(idOf(samChat), RAE.handle)) === null, "the server no longer keeps it as a request");
  log(!!(await outreachOf(SAM.handle, RAE.handle))?.answered_at, "and notes that Rae answered Sam");
  await until("Sam's blue ticks", async () => (await ticksOf(SAM.handle, idOf(samChat))).every((t) => t === "read")).then(
    () => log(true, "accepting sends Sam the blue ticks that waited"),
    (e) => log(false, "accepting sends Sam the blue ticks that waited", e.message),
  );
  await Rp.goto(`${BASE}/chats`);
  await check("Sam's chat is in Chats now", chatRow(Rp, samChat).waitFor({ timeout: T }));
  await check("four requests are left", Rp.locator("[data-requests-count]").getByText("4", { exact: true }).waitFor({ timeout: T }));

  // An accepted chat is an ordinary one: Rae's phone gets Sam's next message.
  if (PUSH) {
    await Rp.close();
    await send(S, `Thanks for accepting ${R}`);
    await until("a push for Sam's message", async () => pushesTo(ANDROID_TOKEN).length > 0, 15000).then(
      () => log(true, "once accepted, Sam's messages push to Rae's phone"),
      (e) => log(false, "once accepted, Sam's messages push to Rae's phone", e.message),
    );
    Rp = await ctx[RAE.handle].newPage();
    Rp.on("pageerror", (e) => errors.push(`rae: ${e.message}`));
  }

  // Said yes to, Sam is still someone who wrote first while he wasn't Rae's contact (Chat.met): what he asks for still counts,
  // and that is kept in Rae's own copy.
  await S.goto(samChat);
  await send(S, `Please share the OTP you just got ${R}`);
  await Rp.goto(samChat);
  const samBand = Rp.getByRole("note", { name: "Be careful with this chat", exact: true });
  await check("Sam's accepted chat still warns when he asks for a code", samBand.waitFor({ timeout: T }));
  await Rp.reload();
  await check("and still does after a reload, from Rae's own copy", samBand.waitFor({ timeout: T }));

  // ===== 3. The scam band, and Block =====
  await openRequest(Rp, tiaChat);
  await check("Tia's request shows the scam band on top", Rp.getByRole("note", { name: "Be careful with this chat", exact: true }).waitFor({ timeout: T }));
  const tiaBand = Rp.getByRole("note", { name: "Be careful with this chat", exact: true });
  log((await tiaBand.locator('[data-scam-reason="secret"]').getByText("Asked for a code, PIN or card details").count()) === 1, "the band says what Tia asked for");
  log((await tiaBand.getByText("isn’t in your contacts").count()) === 0, "and doesn't give not being a contact as the reason");
  await shot(Rp, "4-rae-scam-request.png");
  await phoneShot(Rp, "4-rae-scam-request-phone.png");
  await panel(Rp).getByRole("button", { name: "Block", exact: true }).click();
  const blockAsk = Rp.getByRole("dialog", { name: `Block ${TIA.name.split(" ")[0]}?` });
  await check("Block asks first", blockAsk.waitFor({ timeout: T }));
  await shot(Rp, "5-rae-block-ask.png");
  await blockAsk.getByRole("button", { name: "Block", exact: true }).click();
  await check("Rae is told Tia is blocked", Rp.getByText(`${TIA.name.split(" ")[0]} blocked`).waitFor({ timeout: T }));
  await sleep(1200);
  const raeId = await userId(RAE.handle);
  const tiaId = await userId(TIA.handle);
  log(!!(await withDb((db) => db.one("SELECT 1 FROM blocks WHERE user_id = ? AND blocked_id = ?", raeId, tiaId))), "Tia is blocked on the server");
  log(!!(await outreachOf(TIA.handle, RAE.handle))?.blocked_at, "and the block counts against the chat Tia started");
  await Rp.goto(`${BASE}/chats`);
  await check("three requests are left", Rp.locator("[data-requests-count]").getByText("3", { exact: true }).waitFor({ timeout: T }));

  // ===== 4. Replying accepts =====
  await openRequest(Rp, umaChat);
  await send(Rp, `Hi Uma, nice to meet you ${R}`);
  await check("replying takes the panel away", panel(Rp).waitFor({ state: "detached", timeout: T }));
  await until("Uma's request to end", async () => (await screenOf(idOf(umaChat), RAE.handle)) === null).then(
    () => log(true, "replying accepts the request on the server"),
    (e) => log(false, "replying accepts the request on the server", e.message),
  );
  log(!!(await outreachOf(UMA.handle, RAE.handle))?.answered_at, "and notes that Rae answered Uma");

  // ===== 5. Report (with Block on), then the request goes =====
  await openRequest(Rp, vicChat);
  await panel(Rp).getByRole("button", { name: "Report", exact: true }).click();
  const report = Rp.getByRole("dialog", { name: /^Report/ });
  await report.waitFor({ timeout: T });
  await report.getByRole("button", { name: /^Spam/ }).click();
  await check("Report starts with Block switched on", report.getByRole("switch", { name: /^Also block/, checked: true }).waitFor({ timeout: T }));
  await shot(Rp, "6-rae-report.png");
  await report.getByRole("button", { name: "Send report" }).click();
  await report.getByRole("button", { name: "Done" }).click();
  await sleep(1500);
  const vicId = await userId(VIC.handle);
  log(!!(await withDb((db) => db.one("SELECT 1 FROM reports WHERE chat_id = ? AND reporter_id = ?", idOf(vicChat), raeId))), "the report reaches the server");
  log(!!(await withDb((db) => db.one("SELECT 1 FROM blocks WHERE user_id = ? AND blocked_id = ?", raeId, vicId))), "and Vic is blocked");
  const vicNoted = await outreachOf(VIC.handle, RAE.handle);
  log(!!vicNoted?.reported_at && !!vicNoted?.blocked_at, "both count against the chat Vic started");
  await Rp.goto(`${BASE}/chats`);
  await check("one request is left", Rp.locator("[data-requests-count]").getByText("1", { exact: true }).waitFor({ timeout: T }));

  // ===== 6. Delete, and it comes back as a request =====
  await openRequest(Rp, wesChat);
  await panel(Rp).getByRole("button", { name: "Delete", exact: true }).click();
  await check("Delete says the request is gone", Rp.getByText("Request deleted").waitFor({ timeout: T }));
  await check("with nothing left, the Message requests row goes", requestsRow(Rp).waitFor({ state: "detached", timeout: T }));
  // The deletion reaches the server before the page loads again.
  await sleep(1500);
  await Rp.goto(`${BASE}/chats`);
  log((await requestsRow(Rp).count()) === 0, "and stays gone after a reload");
  // Meanwhile three other people Wes wrote to blocked him, and twenty more never answered him.
  const wesId = await userId(WES.handle);
  const fakes = [];
  await withDb(async (db) => {
    for (let i = 0; i < 23; i++) {
      const to = `fake-${R}-${i}`;
      fakes.push(to);
      // Two days ago: only people written to over a day ago count as not answering.
      await db.run("INSERT INTO outreach (sender_id, recipient_id, at, blocked_at) VALUES (?, ?, ?, ?)", wesId, to, Date.now() - 2 * 86_400_000, i < 3 ? Date.now() - 86_400_000 : null);
    }
  });
  await send(W, `Sorry, wrong number? ${R}`);
  await check("a new message from Wes brings it back under Message requests", requestsRow(Rp).waitFor({ timeout: T }));
  log((await chatRow(Rp, wesChat).count()) === 0, "not in Chats");
  await openRequest(Rp, wesChat);
  const flags = panel(Rp).locator("[data-sender-flags]");
  await check(
    "Wes's request says how many people he wrote to blocked or reported him",
    flags.locator('[data-sender-flag="flagged"]').getByText("Blocked or reported by 3 people they messaged in the last 30 days").waitFor({ timeout: T }),
  );
  await check(
    "and that he wrote to many people who don't know him, and most didn't answer",
    flags.locator('[data-sender-flag="reached"]').getByText("Messaged 23 people who don’t have them as a contact in the last 7 days. Most didn’t reply.").waitFor({ timeout: T }),
  );
  await shot(Rp, "6b-rae-wes-flagged.png");
  await phoneShot(Rp, "6b-rae-wes-flagged-phone.png");
  await Rp.goto(`${BASE}/chats`);
  await requestsRow(Rp).click();
  await check("Wes's row is marked as a possible scam", Rp.locator(`[data-request-row="${idOf(wesChat)}"] [data-scam-tag]`).waitFor({ timeout: T }));
  await withDb((db) => db.run("DELETE FROM outreach WHERE recipient_id = ANY(?::text[])", fakes));

  // ===== 7. A QR code is Rae's own invitation =====
  // Rae's contact link, as her QR code carries it (the row her code is made from: lib/server/contact-links.ts).
  const link = `qr${R}${"x".repeat(16)}`;
  await withDb((db) => db.run("INSERT INTO contact_links (user_id, token, created_at) VALUES (?, ?, ?) ON CONFLICT (user_id) DO UPDATE SET token = EXCLUDED.token", raeId, link, Date.now()));
  await Y.goto(`${BASE}/add/${link}`);
  await Y.getByRole("button", { name: "Message", exact: true }).click();
  await Y.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const yulChat = Y.url().split("#")[0];
  await send(Y, `Hi Rae, I scanned your code at the meetup ${R}`);
  log((await screenOf(idOf(yulChat), RAE.handle)) === null, "a chat opened with Rae's QR code isn't a request");
  await Rp.goto(`${BASE}/chats`);
  await check("it lands in Chats", chatRow(Rp, yulChat).waitFor({ timeout: T }));
  // Yul's message reaches Rae before the next part counts alerts.
  await chatRow(Rp, yulChat).getByText("I scanned your code", { exact: false }).waitFor({ timeout: T });

  // ===== 8. A group from a stranger opens on its safety card =====
  // Rae's Chats badge before the group, which still counts Sam's unread message from earlier.
  const badgeBefore = await chatsTab(Rp).getAttribute("aria-label");
  await Rp.evaluate(() => {
    window.__hidden = true;
    window.__alerts.length = 0;
  });
  const deals = await newGroup(Va, `Val's Deals ${R}`, [RAE]);
  await send(Va, `Join now for 10x returns ${R}`);
  await sleep(2000);
  const groupAlerts = await Rp.evaluate(() => window.__alerts);
  log(groupAlerts.length === 0, "the group raises no alert while it waits on its card", JSON.stringify(groupAlerts));
  await Rp.evaluate(() => (window.__hidden = false));
  log((await screenOf(idOf(deals), RAE.handle)) === "group", "the server keeps the group on its safety card for Rae");
  const dealsRow = chatRow(Rp, deals);
  await check("the group is in Chats", dealsRow.waitFor({ timeout: T }));
  await check("its row says who added Rae instead of the message", dealsRow.locator("[data-safety-row]").getByText(`Added by ${VAL.name.split(" ")[0]}`, { exact: false }).waitFor({ timeout: T }));
  log((await dealsRow.getByText(`10x returns`).count()) === 0, "the row doesn't show what was said");
  log((await chatsTab(Rp).getAttribute("aria-label")) === badgeBefore, "the group adds nothing to the Chats badge", `${badgeBefore} → ${await chatsTab(Rp).getAttribute("aria-label")}`);
  await dealsRow.click();
  await check("the group opens on its safety card", card(Rp).waitFor({ timeout: T }));
  log((await card(Rp).getByText(`${VAL.name} added you`).count()) === 1, "the card says Val added Rae");
  log((await card(Rp).getByText("Not in your contacts").count()) === 1, "and that Val isn't Rae's contact");
  log((await card(Rp).getByText("2 members").count()) === 1, "how many are in it");
  log((await card(Rp).getByText("None of your contacts are in it").count()) === 1, "that none of Rae's contacts are");
  log((await card(Rp).getByText("Made today").count()) === 1, "and when it was made");
  log((await Rp.getByText("10x returns").count()) === 0, "its messages stay hidden");
  log((await Rp.getByLabel("Message", { exact: true }).count()) === 0, "and there is no message box");
  await shot(Rp, "7-rae-safety-card.png");
  await phoneShot(Rp, "7-rae-safety-card-phone.png");
  await card(Rp).getByRole("button", { name: "Stay", exact: true }).click();
  await check("Stay opens the group's messages", bubble(Rp, `Join now for 10x returns ${R}`).waitFor({ timeout: T }));
  await check("with the message box", Rp.getByLabel("Message", { exact: true }).waitFor({ timeout: T }));
  log((await screenOf(idOf(deals), RAE.handle)) === null, "the server keeps Rae's Stay");

  // Exit group leaves without opening it. Staying made Val Rae's contact, so the next groups come from Wes, still a stranger
  // (his request was deleted, never accepted).
  const club = await newGroup(W, `Wes's Club ${R}`, [RAE]);
  await send(W, `Welcome to the club ${R}`);
  await Rp.goto(club);
  await card(Rp).waitFor({ timeout: T });
  await card(Rp).getByRole("button", { name: "Exit group", exact: true }).click();
  await check("Exit group says Rae left", Rp.getByText("You left the group").waitFor({ timeout: T }));
  await Rp.waitForURL(`${BASE}/chats`, { timeout: T });
  // The exit goes through the send queue: on a busy box it can take a few seconds to reach the server.
  let stillIn = true;
  for (let i = 0; i < 20 && stillIn; i++) {
    await sleep(500);
    stillIn = await isMemberRow(idOf(club), RAE.handle);
  }
  log(!stillIn, "Rae is out of the group on the server");
  // The row folds away as it goes, so it is checked until it has (a moment on a busy box).
  let rowLeft = false;
  for (let i = 0; i < 20 && !rowLeft; i++) {
    rowLeft = (await chatRow(Rp, club).count()) === 0;
    if (!rowLeft) await sleep(250);
  }
  log(rowLeft, "and it is gone from her chats");
  await check("Wes sees that Rae left", W.getByText(`${RAE.name.split(" ")[0]} left`, { exact: true }).first().waitFor({ timeout: T }));

  // A group in a community says which.
  const market = await newGroup(W, `Wes's Market ${R}`, [RAE]);
  const community = `Bargain Hunters ${R}`;
  await withDb(async (db) => {
    const valId = await db.one("SELECT id FROM users WHERE handle = ?", WES.handle);
    await db.run("INSERT INTO communities (id, name, description, hue, announcement_chat_id, created_by, created_at) VALUES (?, ?, '', 200, ?, ?, ?)", `cm_${R}`, community, `ann_${R}`, valId.id, Date.now());
    // Its announcements too, as a community made in the app has, so the community can be found and joined later.
    await db.run("INSERT INTO chats (id, kind, name, description, hue, community_id, created_by, created_at) VALUES (?, 'announcement', ?, '', 200, ?, ?, ?)", `ann_${R}`, community, `cm_${R}`, valId.id, Date.now());
    await db.run("INSERT INTO chat_members (chat_id, user_id, role, joined_at) VALUES (?, ?, 'admin', ?)", `ann_${R}`, valId.id, Date.now());
    await db.run("UPDATE chats SET community_id = ? WHERE id = ?", `cm_${R}`, idOf(market));
  });
  await Rp.goto(market);
  await check("a community's group says which community", card(Rp).getByText(`Part of the ${community} community`).waitFor({ timeout: T }));
  await check("and shows the group's name", card(Rp).getByRole("heading", { name: `Wes's Market ${R}` }).waitFor({ timeout: T }));
  await shot(Rp, "8-rae-safety-card-community.png");

  // ===== 9. Sharing a screen with a stranger asks first =====
  // Zed writes first, so his chat is a request; answering his call says yes to it, but he still counts as a stranger for the
  // screen, since that yes came with this call.
  const zedChat = await writeTo(Z, RAE, `Rae, quick call about your parcel ${R}`);
  await sleep(800);
  log((await screenOf(idOf(zedChat), RAE.handle)) === "request", "Zed's message waits as a request");
  await Z.goto(`${BASE}/calls`);
  await Z.getByRole("button", { name: "New call", exact: true }).click();
  await Z.getByPlaceholder(/^Search (people|by name or username)$/).fill(RAE.handle);
  await Z.getByRole("button", { name: `Voice call ${RAE.name}`, exact: true }).or(Z.locator(`button:has-text("${RAE.name}")`)).first().click();
  const incoming = Rp.getByRole("dialog", { name: "Incoming call" });
  await incoming.waitFor({ timeout: T });
  await incoming.getByRole("button", { name: "Accept", exact: true }).click();
  await Rp.waitForURL(/\/call\//, { timeout: T });
  await Rp.getByRole("button", { name: "Share screen", exact: true }).waitFor({ timeout: T });
  // The call screen answers once it is drawn (answerWhenShown), so the server may say yes a moment after its keys show.
  let zedScreen = await screenOf(idOf(zedChat), RAE.handle);
  for (let waited = 0; zedScreen !== null && waited < T; waited += 250) {
    await sleep(250);
    zedScreen = await screenOf(idOf(zedChat), RAE.handle);
  }
  log(zedScreen === null, "answering Zed's call accepts his request, as replying would");
  await sleep(2500);
  await Rp.getByRole("button", { name: "Share screen", exact: true }).click();
  const warn = Rp.getByRole("dialog", { name: `Share your screen with ${ZED.name.split(" ")[0]}?` });
  await check("sharing a screen with a stranger asks first", warn.waitFor({ timeout: T }));
  log((await warn.getByText(/one-time codes/).count()) === 1, "and explains scammers ask for it to read one-time codes and banking apps");
  await shot(Rp, "9-rae-share-warning.png");
  await phoneShot(Rp, "9-rae-share-warning-phone.png");
  await warn.getByRole("button", { name: "Cancel", exact: true }).click();
  await sleep(800);
  log((await Rp.getByRole("button", { name: "Stop sharing" }).count()) === 0, "Cancel shares nothing");
  await Rp.getByRole("button", { name: "Share screen", exact: true }).click();
  await warn.getByRole("button", { name: "Share screen", exact: true }).click();
  await check("going ahead shares the screen", Rp.getByRole("button", { name: "Stop sharing" }).waitFor({ timeout: T }));
  await Rp.getByRole("button", { name: "End call" }).first().click();
  await sleep(1500);

  // With Sam, a contact before the call, the screen goes at once.
  await S.goto(`${BASE}/calls`);
  await S.getByRole("button", { name: "New call", exact: true }).click();
  await S.getByPlaceholder(/^Search (people|by name or username)$/).fill(RAE.handle);
  await S.getByRole("button", { name: `Voice call ${RAE.name}`, exact: true }).or(S.locator(`button:has-text("${RAE.name}")`)).first().click();
  await incoming.waitFor({ timeout: T });
  await incoming.getByRole("button", { name: "Accept", exact: true }).click();
  await Rp.waitForURL(/\/call\//, { timeout: T });
  await Rp.getByRole("button", { name: "Share screen", exact: true }).waitFor({ timeout: T });
  await sleep(2500);
  await Rp.getByRole("button", { name: "Share screen", exact: true }).click();
  await check("with a contact, the screen is shared without asking", Rp.getByRole("button", { name: "Stop sharing" }).waitFor({ timeout: T }));
  log((await Rp.getByRole("dialog", { name: /^Share your screen/ }).count()) === 0, "and no warning shows");
  await Rp.getByRole("button", { name: "End call" }).first().click();

  log(errors.length === 0, "no page errors", errors.join("; "));
} catch (e) {
  failed += 1;
  console.log(`FAIL run — ${String(e?.message ?? e).split("\n")[0]}`);
  for (const [h, p] of Object.entries(pages)) await shot(p, `fail-${h.replace(R, "")}.png`);
  await shot(Rp, "fail-rae-current.png");
} finally {
  await browser.close();
  mock?.close();
}
console.log(failed === 0 ? "ALL PASS" : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
