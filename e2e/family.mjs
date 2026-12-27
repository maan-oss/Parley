// Family supervision (Settings → Family, lib/server/family.ts). Pam supervises Tee's account; Sid is a stranger to Tee, and Kit
// is someone Tee talks to.
// - Linking: Pam shows a code, Tee enters it, sees whose family it is and what Pam can see, and joins; Pam confirms. The
//   link is kept on the server, both sides show it, and Tee's locked settings are now Pam's choices.
// - A locked setting: Tee's Privacy shows "Set by Pam" on Last seen, and the server refuses Tee's change to it.
// - Sid, a stranger, can't start a chat with Tee (contacts only), and can't add Tee to a group.
// - Tee messages Kit (a teen may reach out), so Kit is Tee's contact: Kit adds Tee to a group, and Pam's chat with Tee gets the
//   line "Tee is now in a group of 2 people", with the count and nothing else. Tee's copy says what Pam was told.
// - Pam switches messages to "people you say yes to": Sid's chat now waits for Pam and never reaches Tee's devices, until Pam
//   says yes in Family; then it is a message request for Tee, with Sid's message in it.
// - Ending: Tee asks to end it, Pam is told and agrees, the link is gone, and Tee can change Last seen again.
// Needs PARLEY_URL and DATABASE_URL (to read the stored link and chats), and PARLEY_DIR for the built app (the refused change
// is sent straight to the server, as e2e/privacy.mjs does). Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "family");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the stored family link");
const R = Date.now().toString(36).slice(-5);
const person = (name, tag, n) => ({ name, handle: `${tag}${R}`, pw: `family-Pass-${n}` });
const PAM = person("Pam Parent", "pamf", 1);
const TEE = person("Tee Teen", "teef", 2);
const SID = person("Sid Stranger", "sidf", 3);
const KIT = person("Kit Friend", "kitf", 4);
const T = 30000;

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (page, name) => page.waitForTimeout(400).then(() => page.screenshot({ path: path.join(OUT, name) })).catch(() => {});
async function phoneShot(page, name) {
  const size = page.viewportSize();
  await page.setViewportSize({ width: 390, height: 844 });
  await shot(page, name);
  await page.setViewportSize(size);
  await page.waitForTimeout(300);
}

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

// The page is drawn on the server first, so a click that lands before React has attached its handler does nothing.
const hydrated = (loc) =>
  loc.evaluate(async (el) => {
    for (let i = 0; i < 400 && !Object.keys(el).some((k) => k.startsWith("__reactProps")); i++) await new Promise((r) => setTimeout(r, 25));
  });
async function tap(loc) {
  await loc.waitFor({ timeout: T });
  await hydrated(loc);
  await loc.click();
}

async function openFamily(page) {
  await page.goto(`${BASE}/settings/family`);
  await page.locator("[data-family-hero]").first().waitFor({ timeout: T });
}

// Writes to someone from New chat. Returns the chat's address, or null when Parley refused to open it.
async function writeTo(page, who, text) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await tap(page.locator("button", { hasText: who.name }).first());
  const opened = await page.waitForURL(/\/chats\/[^/?]+/, { timeout: 8000 }).then(() => true, () => false);
  if (!opened) return null;
  if (text) {
    await page.getByLabel("Message", { exact: true }).fill(text);
    await page.getByRole("button", { name: "Send", exact: true }).click();
    await page.locator("[data-bubble]").filter({ hasText: text }).last().waitFor({ timeout: T });
  }
  return page.url().split("#")[0];
}

async function newGroup(page, name, people) {
  await page.goto(`${BASE}/new/group`);
  for (const who of people) {
    await page.getByPlaceholder("Search people").fill(who.handle);
    await page.getByText(who.name, { exact: false }).first().click();
  }
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByPlaceholder("Group name").fill(name);
  await page.getByRole("button", { name: "Create group" }).click();
  await page.waitForURL(/\/chats\/g_[^/?]+$/, { timeout: T });
  return page.url();
}

const idOf = (url) => new URL(url).pathname.split("/")[2];
async function userId(handle) {
  return withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle))?.id);
}
async function linkOf(teen) {
  return withDb((db) => db.one("SELECT parent_id, state, rules, end_asked_at FROM family_links WHERE teen_id = ?", teen));
}
async function settingsOf(id) {
  const row = await withDb((db) => db.one("SELECT json FROM docs WHERE user_id = ?", id));
  return row ? JSON.parse(row.json).settings ?? {} : {};
}
async function memberRow(chatId, id) {
  return withDb((db) => db.one("SELECT screen FROM chat_members WHERE chat_id = ? AND user_id = ?", chatId, id));
}
async function messagesIn(owner, chatId) {
  const rows = await withDb((db) => db.all("SELECT json FROM messages WHERE user_id = ? AND chat_id = ? ORDER BY created_at, seq", owner, chatId));
  return rows.map((r) => JSON.parse(r.json));
}
const notices = (list) => list.filter((m) => m.kind === "system").map((m) => m.meta?.notice?.key ?? "");
async function until(what, fn, ms = T) {
  const end = Date.now() + ms;
  for (;;) {
    if (await fn()) return true;
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await sleep(250);
  }
}

// The actions the app sends to the server are named in the built client code (as in e2e/privacy.mjs and e2e/parity.mjs).
const CHUNKS = path.join(process.env.PARLEY_DIR ?? process.cwd(), ".next/static/chunks");
function chunkFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? chunkFiles(path.join(dir, d.name)) : d.name.endsWith(".js") ? [path.join(dir, d.name)] : []));
}
function actionId(name) {
  for (const f of chunkFiles(CHUNKS)) {
    const m = new RegExp(`"([0-9a-f]{40,42})",[\\w.]+,void 0,[\\w.]+,"${name}"\\)`).exec(fs.readFileSync(f, "utf8"));
    if (m) return m[1];
  }
  throw new Error(`no server action ${name} in ${CHUNKS}`);
}
const callAction = (page, name, args) =>
  page.evaluate(
    async ({ id, args }) => {
      const res = await fetch(location.pathname, { method: "POST", headers: { "Next-Action": id, "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(args) });
      return res.text();
    },
    { id: actionId(name), args },
  );

const desk = { viewport: { width: 1280, height: 820 } };
const ctx = {};
const pages = {};
for (const who of [PAM, TEE, SID, KIT]) {
  ctx[who.handle] = await browser.newContext(desk);
  pages[who.handle] = await ctx[who.handle].newPage();
}
const [P, Te, S, K] = [PAM, TEE, SID, KIT].map((w) => pages[w.handle]);
const errors = [];
for (const [h, p] of Object.entries(pages)) p.on("pageerror", (e) => errors.push(`${h}: ${e.message}`));

try {
  for (const who of [PAM, TEE, SID, KIT]) await signUp(pages[who.handle], who);
  const pamId = await userId(PAM.handle);
  const teeId = await userId(TEE.handle);
  const sidId = await userId(SID.handle);

  // ===== 1. Linking =====
  await openFamily(P);
  log((await P.getByText("What a new link starts with").count()) === 1, "Family shows the rules a new link starts with, before anything starts");
  await tap(P.getByRole("button", { name: /Supervise a teen’s account/ }));
  const codeEl = P.locator("[data-family-code]");
  await codeEl.waitFor({ timeout: T });
  const code = await codeEl.getAttribute("data-family-code");
  log(/^\d{6}$/.test(code ?? ""), "Pam gets a six-digit code", code ?? "");
  log((await P.locator("[data-family-qr] svg[role=img]").count()) === 1, "and a QR code for it");
  await shot(P, "1-pam-code.png");
  await phoneShot(P, "1-pam-code-phone.png");

  await openFamily(Te);
  await tap(Te.getByRole("button", { name: /Join a family/ }));
  await Te.locator("[data-family-input]").fill(code);
  const preview = Te.locator("[data-family-preview]");
  await check("Tee sees whose family it is before joining", preview.getByText(`${PAM.name} will supervise your account`).waitFor({ timeout: T }));
  log((await preview.getByText(/won’t be able to read your messages/).count()) === 1, "and that Pam can't read Tee's messages");
  await phoneShot(Te, "1-tee-preview-phone.png");
  await tap(Te.locator("[data-family-join]"));
  await until("the link to wait for Pam", async () => (await linkOf(teeId))?.state === "pending");
  log((await linkOf(teeId))?.parent_id === pamId, "the server keeps Tee's link to Pam, waiting for Pam");

  const confirmPanel = P.locator("[data-family-confirm]");
  await check("Pam's sheet asks her to confirm Tee", confirmPanel.getByText(`${TEE.name} entered your code`).waitFor({ timeout: T }));
  await tap(confirmPanel.getByRole("button", { name: "Confirm", exact: true }));
  await until("the link to be active", async () => (await linkOf(teeId))?.state === "active");
  log(true, "Pam confirms, and the link is active on the server");
  const held = await settingsOf(teeId);
  log(held.lastSeen === "contacts" && held.photoVisibility === "contacts" && held.messagesFrom === "contacts", "Tee's locked settings take Pam's rules", JSON.stringify({ lastSeen: held.lastSeen, messagesFrom: held.messagesFrom }));

  await openFamily(Te);
  await check("Tee's Family screen says who supervises the account", Te.getByText(`Your account is supervised by ${PAM.name}`).waitFor({ timeout: T }));
  log((await Te.getByText("Who you talk to").count()) >= 1, "and lists what Pam never sees");
  await shot(Te, "1-tee-supervised.png");
  await phoneShot(Te, "1-tee-supervised-phone.png");
  await openFamily(P);
  await check("Pam's Family screen shows Tee's controls", P.getByText(`Who can message ${TEE.name.split(" ")[0]}`).waitFor({ timeout: T }));
  await shot(P, "1-pam-controls.png");
  await phoneShot(P, "1-pam-controls-phone.png");

  // ===== 2. A locked setting =====
  await Te.goto(`${BASE}/settings/privacy`);
  await check("Tee's Privacy shows Last seen as set by Pam", Te.getByText(`Set by ${PAM.name.split(" ")[0]}`).first().waitFor({ timeout: T }));
  await shot(Te, "2-tee-privacy-locked.png");
  const refused = await callAction(Te, "commit", [{ type: "settings", patch: { lastSeen: "everyone" } }, "e2e-family"]);
  log(refused.includes("settings.setByParent"), "the server refuses Tee's change to Last seen", refused.slice(0, 120));
  await sleep(500);
  log((await settingsOf(teeId)).lastSeen === "contacts", "and Last seen stays as Pam set it");
  const allowed = await callAction(Te, "commit", [{ type: "settings", patch: { readReceipts: false } }, "e2e-family"]);
  log(!allowed.includes("setByParent"), "a setting Pam doesn't hold still changes");

  // ===== 3. A stranger can't message the teen, or add them to a group =====
  // The refusal is a toast, which goes after a few seconds: watched for from before the attempt.
  const told = S.getByText(`${TEE.name} isn’t taking new chats from you.`).waitFor({ timeout: T });
  const sidChat = await writeTo(S, TEE, null);
  log(sidChat === null, "Sid can't start a chat with Tee");
  await check("and is told only that Tee isn't taking new chats", told);
  log((await withDb((db) => db.one("SELECT 1 FROM chat_members a JOIN chat_members b ON a.chat_id = b.chat_id WHERE a.user_id = ? AND b.user_id = ?", sidId, teeId))) === undefined, "no chat between them exists");
  // A group with someone refused stays on its "Couldn't add" sheet, so the group is found from the database.
  await S.goto(`${BASE}/new/group`);
  for (const who of [KIT, TEE]) {
    await S.getByPlaceholder("Search people").fill(who.handle);
    await S.getByText(who.name, { exact: false }).first().click();
  }
  await S.getByRole("button", { name: "Next", exact: true }).click();
  await S.getByPlaceholder("Group name").fill(`Sid's group ${R}`);
  await S.getByRole("button", { name: "Create group" }).click();
  await check("Sid is told Tee couldn't be added, as for anyone's privacy", S.getByText(`Couldn’t add ${TEE.name.split(" ")[0]}`).first().waitFor({ timeout: T }));
  const sidGroup = await withDb(async (db) => (await db.one("SELECT m.chat_id FROM chat_members m JOIN chats c ON c.id = m.chat_id WHERE m.user_id = ? AND c.kind = 'group' ORDER BY m.joined_at DESC LIMIT 1", sidId))?.chat_id);
  log(!!sidGroup && (await memberRow(sidGroup, teeId)) === undefined, "Sid's group is made without Tee: the add is refused");
  log(!!sidGroup && (await memberRow(sidGroup, await userId(KIT.handle))) !== undefined, "and Kit, whom nothing holds back, is in it");
  await shot(S, "3-sid-refused.png");

  // ===== 4. Joining a group reaches the parent =====
  // Tee reaches out to Kit (a teen's own reach isn't held back), so Kit is Tee's contact and may add them. Sid stays out of
  // it, so he is still a stranger to Tee below.
  await writeTo(Te, KIT, `Hi Kit ${R}`);
  const kitGroup = await newGroup(K, `Study group ${R}`, [TEE]);
  await until("Tee to be in Kit's group", async () => (await memberRow(idOf(kitGroup), teeId)) !== undefined);
  const familyChat = `d_${[pamId, teeId].sort().join("_")}`;
  await until("the join alert in Pam's chat with Tee", async () => notices(await messagesIn(pamId, familyChat)).includes("notices.family.inGroup"));
  const alert = (await messagesIn(pamId, familyChat)).find((m) => m.meta?.notice?.key === "notices.family.inGroup");
  log(alert?.meta?.notice?.vars?.count === 2, "Pam's line gives the group's size", JSON.stringify(alert?.meta?.notice?.vars ?? {}));
  log(!JSON.stringify(alert ?? {}).includes("Study group") && !JSON.stringify(alert ?? {}).includes(KIT.name), "and neither the group's name nor who is in it");
  // Both copies are written at the same time (lib/server/engine.ts, eachAtOnce), so Tee's may land a moment after Pam's.
  // Tee's copy is the same line worded for Tee: "Pam was told you …" (lib/server/family.ts, aboutTeen).
  await until("the same alert in Tee's copy", async () => notices(await messagesIn(teeId, familyChat)).includes("notices.family.inGroupTeen")).then(
    () => log(true, "Tee's copy of the chat shows the same alert"),
    (e) => log(false, "Tee's copy of the chat shows the same alert", e.message),
  );
  await P.goto(`${BASE}/chats/${familyChat}`);
  await check("Pam reads it in their chat", P.getByText(/is now in a group of 2 people/).first().waitFor({ timeout: T }));
  await shot(P, "4-pam-alert.png");
  await Te.goto(`${BASE}/chats/${familyChat}`);
  await check("Tee reads what Pam was told", Te.getByText(/was told you’re now in a group of 2 people/).first().waitFor({ timeout: T }));
  await phoneShot(Te, "4-tee-alert-phone.png");

  // ===== 5. A new person waits for the parent's yes =====
  await openFamily(P);
  await tap(P.getByRole("button", { name: new RegExp(`Who can message ${TEE.name.split(" ")[0]}`) }));
  await tap(P.getByRole("menuitemradio", { name: /Contacts, and people you say yes to/ }));
  await until("the rule to change on the server", async () => JSON.parse((await linkOf(teeId))?.rules ?? "{}").messages === "approve");
  const waitingChat = await writeTo(S, TEE, `Hello Tee ${R}`);
  log(!!waitingChat, "Sid can start a chat now, as with anyone who hasn't read it yet");
  const heldId = waitingChat ? idOf(waitingChat) : "";
  await sleep(800);
  log((await memberRow(heldId, teeId))?.screen === "held", "it waits for Pam: Tee's membership is held");
  log((await messagesIn(teeId, heldId)).length === 0, "and nothing of it is in Tee's copy");
  await openFamily(P);
  const ask = P.locator("[data-family-ask=message]");
  await check("Pam is asked about Sid", ask.getByText(SID.name).waitFor({ timeout: T }));
  await shot(P, "5-pam-ask.png");
  await tap(ask.getByRole("button", { name: `Say yes to ${SID.name}` }));
  await until("the chat to reach Tee as a request", async () => (await memberRow(heldId, teeId))?.screen === "request");
  log((await messagesIn(teeId, heldId)).some((m) => m.senderId === sidId), "Pam says yes: Tee gets it as a message request, with Sid's message");

  // ===== 6. Ending the link =====
  await openFamily(Te);
  await tap(Te.getByRole("button", { name: /Ask to end supervision/ }));
  await tap(Te.getByRole("button", { name: "Ask to end", exact: true }));
  await until("the request to end to be kept", async () => (await linkOf(teeId))?.end_asked_at !== null);
  log(true, "Tee asks to end supervision");
  await until("Pam to be told", async () => notices(await messagesIn(pamId, familyChat)).includes("notices.family.endAsked"));
  log(true, "Pam is told in their chat");
  await openFamily(P);
  await check("Pam's Family screen says Tee asked to end it", P.getByText(`${TEE.name.split(" ")[0]} asked to end supervision`).waitFor({ timeout: T }));
  await tap(P.getByRole("button", { name: "End it now", exact: true }));
  await until("the link to be gone", async () => (await linkOf(teeId)) === undefined);
  log(true, "Pam agrees, and the link is gone");
  await openFamily(Te);
  await check("Tee's Family screen is back to the start", Te.getByRole("button", { name: /Join a family/ }).waitFor({ timeout: T }));
  const free = await callAction(Te, "commit", [{ type: "settings", patch: { lastSeen: "everyone" } }, "e2e-family"]);
  log(!free.includes("setByParent"), "Tee can change Last seen again");
  await until("Last seen to change", async () => (await settingsOf(teeId)).lastSeen === "everyone");
  log(true, "and the change is kept");

  log(errors.length === 0, "no page errors", errors.join("; "));
} catch (e) {
  failed += 1;
  console.log(`FAIL run — ${String(e?.message ?? e).split("\n")[0]}`);
  for (const [h, p] of Object.entries(pages)) await shot(p, `fail-${h.replace(R, "")}.png`);
} finally {
  await browser.close();
}
console.log(failed === 0 ? "ALL PASS" : `${failed} FAILED`);
process.exit(failed === 0 ? 0 : 1);
