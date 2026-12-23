// Group and channel status updates, end to end, across three browsers (Ada, Ben and Cy, each a device of its own). Ada and Ben are
// contacts (they share a chat); Cy is no one's contact. Ada makes a group with Ben, and posts a text update to it. Ben sees it live,
// and reads it. Cy, who is in no group with Ada, never sees it. The server's own storage is then read directly: no word of the
// update is in any row or stored file, while the positive controls show a sealed update to the group, and Ben's envelope for it.
// Ada removes Ben from the group, and his copy of the update goes at once.
//
// Then Ada makes a channel and posts a text update to its followers. Cy follows the channel (and so sees it, though Cy is not a
// contact); Ben doesn't follow it and doesn't see it. Cy unfollows, and the update goes from Cy's screen. The server refuses a plain
// group update, and a group update from someone who is not in the group.
//
// Screenshots go to OUT. The test reads DATABASE_URL (the server's Postgres database) so it can look at what is stored.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";
import { storedFinds } from "./support/stored.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "encrypt-group-status");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
// Letters only, so the tag can sit inside the words without changing how they read.
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Scoped", handle: `adasc${R}`, pw: "scoped-pass-1" };
const BEN = { name: "Ben Scoped", handle: `bensc${R}`, pw: "scoped-pass-2" };
const CY = { name: "Cy Scoped", handle: `cysc${R}`, pw: "scoped-pass-3" };
const T = 25_000;

const GROUP = `Scoped group ${TAG}`;
const CHANNEL = `Scoped channel ${TAG}`;
// The updates' words. None may reach the server in readable form.
const GROUP_TEXT = `Group sealed ${TAG}`;
const CHANNEL_TEXT = `Channel sealed ${TAG}`;
const WORDS = [GROUP_TEXT, CHANNEL_TEXT];
// Plain words the server must refuse for a group update.
const PROBE = `plain scoped probe ${TAG}`;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) =>
  promise.then(
    () => log(true, label),
    (e) => log(false, label, String(e?.message ?? e).split("\n").filter((l) => l.trim()).slice(0, 6).join(" | ").slice(0, 900)),
  );
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// Asks again until it answers true, or fails with its last answer.
async function until(ask, ms = 20_000) {
  const end = Date.now() + ms;
  let last = "";
  while (Date.now() < end) {
    const got = await ask();
    if (got === true) return;
    last = String(got);
    await sleep(400);
  }
  throw new Error(last || "timed out");
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const ctxC = await browser.newContext(desk);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const C = await ctxC.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

// The Updates row for a group or channel, labelled as the screen labels it: its name, then the newest update's words.
const rowFor = (page, name, text) => page.getByRole("button", { name: `${name}: ${text}`, exact: true });
const viewer = (page) => page.getByRole("dialog", { name: /’s update$/ });

// Calls the app's commit server action directly with any op, the way a modified browser could.
function commitActionId() {
  const files = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(path.join(d, e.name)) : e.name.endsWith(".js") ? [path.join(d, e.name)] : []));
  for (const f of files(path.join(process.env.PARLEY_DIR ?? process.cwd(), ".next/static/chunks"))) {
    const m = /"([0-9a-f]{40,})",\w+\.callServer,void 0,\w+\.findSourceMapURL,"commit"\)/.exec(fs.readFileSync(f, "utf8"));
    if (m) return m[1];
  }
  throw new Error("no server action commit in the built chunks");
}
async function rawCommit(page, op) {
  const id = commitActionId();
  return page.evaluate(
    async ({ id, op }) => {
      const res = await fetch(location.href, {
        method: "POST",
        headers: { "Next-Action": id, Accept: "text/x-component", "Content-Type": "text/plain;charset=UTF-8" },
        body: JSON.stringify([op, "e2e-raw"]),
      });
      return await res.text();
    },
    { id, op },
  );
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

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await page.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  return page.url();
}

// Makes a group with the people given, the way the New group screen does. Returns its chat id.
async function newGroup(page, name, people) {
  await page.goto(`${BASE}/new/group`);
  for (const who of people) {
    await page.getByPlaceholder("Search people").fill(who.handle);
    await page.getByText(who.name, { exact: false }).first().click();
  }
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByPlaceholder("Group name").fill(name);
  await page.getByRole("button", { name: "Create group" }).click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  return new URL(page.url()).pathname.split("/")[2];
}

// The server writes a device's keys when its browser starts the app. Wait until the database lists the device, and the browser
// has saved its registration, so an update sealed next reaches it.
async function waitForDevice(who, page) {
  for (let i = 0; i < 150; i++) {
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", who.handle)).n);
    if (n >= 1) break;
    await sleep(200);
  }
  for (let i = 0; i < 150; i++) {
    const saved = await page
      .evaluate(
        () =>
          new Promise((resolve) => {
            const req = indexedDB.open("parley-e2e", 1);
            req.onerror = () => resolve(false);
            req.onsuccess = () => {
              const r = req.result.transaction("kv", "readonly").objectStore("kv").get("registered");
              r.onsuccess = () => resolve(!!r.result);
              r.onerror = () => resolve(false);
            };
          }),
      )
      .catch(() => false);
    if (saved) return;
    await sleep(200);
  }
  throw new Error(`${who.name}'s browser did not save its registration`);
}

// Posts a text update. With `audience`, the sheet is set to that group or channel first (its name, as the sheet lists it).
async function postText(page, text, audience = null) {
  await page.goto(`${BASE}/updates`);
  await page.getByRole("button", { name: "Add to my updates" }).click();
  await page.getByRole("textbox", { name: "Update text", exact: true }).fill(text);
  await page.getByRole("button", { name: "Backgrounds", exact: true }).click();
  await page.getByRole("slider", { name: "Colour", exact: true }).focus();
  await page.keyboard.press("Shift+ArrowRight");
  await page.getByRole("button", { name: "Done", exact: true }).click();
  if (audience) {
    await page.locator("[data-audience]").first().click();
    await page.getByRole("radio", { name: audience, exact: true }).click();
  }
  await page.getByRole("button", { name: "Share update" }).click();
}

// The id of a person, by handle, and the newest update of a person as the database holds it.
async function userIdOf(handle) {
  return withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle))?.id);
}
async function newestUpdate(handle) {
  return withDb(async (db) => db.one("SELECT id, audience, scope_id, body, cipher FROM statuses WHERE user_id = (SELECT id FROM users WHERE handle = ?) ORDER BY created_at DESC LIMIT 1", handle));
}

try {
  await check("Ada, Ben and Cy sign up", Promise.all([signUp(A, ADA), signUp(B, BEN), signUp(C, CY)]));
  await check("each browser registers its keys with the server", Promise.all([waitForDevice(ADA, A), waitForDevice(BEN, B), waitForDevice(CY, C)]));
  // Sharing a chat makes Ada and Ben contacts. Cy shares no chat with either of them.
  let adaBen = "";
  await check("Ada and Ben share a chat, so they are contacts", (async () => {
    adaBen = await openChatWith(A, BEN);
  })());
  // Ben says yes to it, so a group Ada adds him to isn't held on its safety card (whose updates wait until he chooses Stay).
  await check("Ben accepts Ada's chat", (async () => {
    await B.goto(adaBen);
    await B.getByRole("button", { name: "Accept", exact: true }).click();
    await B.getByRole("button", { name: "Accept", exact: true }).waitFor({ state: "detached", timeout: T });
  })());
  const benId = await userIdOf(BEN.handle);
  const adaId = await userIdOf(ADA.handle);
  let groupId = "";
  await check("Ada makes a group with Ben", (async () => {
    groupId = await newGroup(A, GROUP, [BEN]);
    if (!groupId) throw new Error("no group id");
  })());
  await check("Ben's Updates screen is open before Ada posts", B.goto(`${BASE}/updates`));
  await check("Cy's Updates screen is open before Ada posts", C.goto(`${BASE}/updates`));

  // ===== A group update: Ben sees it live, and reads it =====
  await check("Ada posts a text update to the group, and Ben's screen shows it live", (async () => {
    await postText(A, GROUP_TEXT, GROUP);
    await rowFor(B, GROUP, GROUP_TEXT).waitFor({ timeout: T });
  })());
  await check("Ben reads the group update", (async () => {
    await rowFor(B, GROUP, GROUP_TEXT).click();
    await viewer(B).getByText(GROUP_TEXT, { exact: false }).first().waitFor({ timeout: T });
  })());
  await shot(B, "group-update-ben.png");
  await check("Cy, who is not in the group, never sees it", (async () => {
    await sleep(4000);
    await C.reload();
    await sleep(1500);
    const n = await C.getByRole("button", { name: new RegExp(`^${GROUP}: `) }).count();
    if (n !== 0) throw new Error(`Cy sees the group's update (${n})`);
  })());

  // ===== What the server stores for the group update =====
  await check("positive control: the group update is stored for the group, sealed, with no words", (async () => {
    const row = await newestUpdate(ADA.handle);
    if (!row) throw new Error("no update stored");
    if (row.audience !== "group") throw new Error(`audience is ${row.audience}`);
    if (row.scope_id !== groupId) throw new Error("scope is not the group");
    if (typeof row.cipher !== "string" || row.cipher === "") throw new Error("not sealed");
    if (row.body !== "") throw new Error("body kept in the clear");
  })());
  await check("positive control: Ben keeps an envelope for the group update", (async () => {
    const row = await newestUpdate(ADA.handle);
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM status_envelopes WHERE user_id = ? AND status_id = ?", benId, row.id))?.n);
    if (Number(n) < 1) throw new Error("Ben has no envelope");
  })());
  await check("the group's words are in no stored row or file", (async () => {
    const found = await storedFinds(WORDS, []);
    if (found.size) throw new Error(`found in storage: ${[...found].join(", ")}`);
  })());

  // ===== The server refuses a plain group update, and one from someone outside the group =====
  await check("a plain group update is refused by the server", (async () => {
    const probe = await rawCommit(A, {
      type: "addStatus",
      status: { id: `probe${R}plain`, userId: adaId, kind: "text", body: PROBE, bg: "", createdAt: Date.now(), viewed: false, audience: "group", scope: groupId },
    });
    if (!probe.includes("e2e.badEnvelope")) throw new Error(probe.slice(0, 160).replace(/\s+/g, " "));
  })());
  await check("someone outside the group cannot post a group update to it", (async () => {
    const probe = await rawCommit(C, {
      type: "addStatus",
      status: { id: `probe${R}cy`, userId: await userIdOf(CY.handle), kind: "text", body: PROBE, bg: "", createdAt: Date.now(), viewed: false, audience: "group", scope: groupId },
    });
    if (!probe.includes("status.cantShare") && !probe.includes("e2e.badEnvelope")) throw new Error(probe.slice(0, 160).replace(/\s+/g, " "));
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM statuses WHERE user_id = ? AND scope_id = ?", await userIdOf(CY.handle), groupId))?.n);
    if (Number(n) !== 0) throw new Error("Cy's group update was stored");
  })());

  // ===== Ada removes Ben from the group: his copy of the update goes =====
  await check("Ada removes Ben from the group, and his copy of the update goes at once", (async () => {
    const res = await rawCommit(A, { type: "removeMember", chatId: groupId, userId: benId, message: null });
    if (res.includes("error")) throw new Error(res.slice(0, 160));
    await rowFor(B, GROUP, GROUP_TEXT).waitFor({ state: "detached", timeout: T });
  })());
  await check("Ben's envelope for the group update is gone from the server", (async () => {
    const row = await newestUpdate(ADA.handle);
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM status_envelopes WHERE user_id = ? AND status_id = ?", benId, row.id))?.n);
    if (Number(n) !== 0) throw new Error(`Ben still has ${n} envelope(s)`);
  })());

  // ===== A channel update: the followers see it, and only they =====
  let channelId = "";
  const follows = async (handle) => Number((await withDb(async (db) => db.one("SELECT COUNT(*) AS n FROM channel_follows WHERE channel_id = ? AND user_id = (SELECT id FROM users WHERE handle = ?)", channelId, handle))).n);
  await check("Ada makes a discoverable channel", (async () => {
    await A.goto(`${BASE}/channels`);
    await A.getByRole("button", { name: "Create channel" }).first().click();
    const sheet = A.getByRole("dialog", { name: "Create channel" });
    // A step at a time: what it is, who can find it, who to tell.
    await sheet.locator("#channel-name").fill(CHANNEL);
    await sheet.getByRole("button", { name: "Next", exact: true }).click();
    await sheet.getByRole("radio", { name: /^Public/ }).click();
    await sheet.getByRole("button", { name: "Next", exact: true }).click();
    await sheet.getByRole("button", { name: "Create", exact: true }).click();
    await A.waitForURL(/\/channels\/[0-9a-f-]{36}/, { timeout: T });
    channelId = new URL(A.url()).pathname.split("/")[2];
  })());
  await check("Cy follows the channel; Cy is still no one's contact", (async () => {
    await C.goto(`${BASE}/channels/${channelId}`);
    // The open channel's own Follow (the list beside it offers other channels to follow too).
    await C.locator('[data-channel-main="follow"]').click();
    await C.locator('[data-channel-main="mute"]').waitFor({ timeout: T });
    // The button turns at once; leaving the page before the server has the follow drops it on a busy machine.
    await until(async () => ((await follows(CY.handle)) === 1 ? true : "the server has no follow yet"));
  })());
  await check("Ada posts a text update to the channel's followers, and Cy's screen shows it live", (async () => {
    // Cy's Updates screen is where the row shows; it has been on the channel's page since following it.
    await C.goto(`${BASE}/updates`);
    await postText(A, CHANNEL_TEXT, CHANNEL);
    await rowFor(C, CHANNEL, CHANNEL_TEXT).waitFor({ timeout: T });
  })());
  await check("Cy reads the channel update", (async () => {
    await rowFor(C, CHANNEL, CHANNEL_TEXT).click();
    await viewer(C).getByText(CHANNEL_TEXT, { exact: false }).first().waitFor({ timeout: T });
  })());
  await check("the channel speaks as itself: Cy is never handed the profile of the admin who shared it", (async () => {
    const html = await (await C.request.get(`${BASE}/updates`)).text();
    if (html.includes(ADA.handle)) throw new Error("Ada's username is in the page Cy is sent");
  })());
  await check("and Ada's own copy counts Cy's view without naming Cy", (async () => {
    const row = await newestUpdate(ADA.handle);
    await until(async () => (await withDb((db) => db.one("SELECT 1 FROM status_views WHERE status_id = ?", row.id))) ? true : "no view yet");
    const cyId = await userIdOf(CY.handle);
    // Ada's saved copy, as every device of hers is given it.
    await until(async () => {
      const doc = await withDb((db) => db.one("SELECT json FROM docs WHERE user_id = (SELECT id FROM users WHERE handle = ?)", ADA.handle));
      const viewers = (JSON.parse(doc.json).statuses ?? []).find((x) => x.id === row.id)?.viewers ?? [];
      if (viewers.some((v) => v.id === cyId)) throw new Error("Cy's id is in Ada's viewers");
      return viewers.some((v) => v.id.startsWith("~")) ? true : `viewers: ${JSON.stringify(viewers)}`;
    });
  })());
  await check("Ben, who does not follow the channel, never sees its update", (async () => {
    await sleep(4000);
    await B.reload();
    await sleep(1500);
    const n = await B.getByRole("button", { name: new RegExp(`^${CHANNEL}: `) }).count();
    if (n !== 0) throw new Error(`Ben sees the channel's update (${n})`);
  })());
  await check("positive control: the channel update is stored for the channel, sealed, with no words", (async () => {
    const row = await newestUpdate(ADA.handle);
    if (row.audience !== "channel" || row.scope_id !== channelId) throw new Error(`audience ${row.audience}, scope ${row.scope_id}`);
    if (typeof row.cipher !== "string" || row.cipher === "") throw new Error("not sealed");
  })());
  await check("the channel's words are in no stored row or file", (async () => {
    const found = await storedFinds([CHANNEL_TEXT], []);
    if (found.size) throw new Error(`found in storage: ${[...found].join(", ")}`);
  })());

  // ===== Cy unfollows: the channel's update goes from Cy's screen =====
  await check("Cy unfollows the channel, and its update goes from Cy's screen", (async () => {
    await C.goto(`${BASE}/channels/${channelId}`);
    await C.getByRole("button", { name: "More", exact: true }).click();
    await C.getByRole("menuitem", { name: "Leave channel", exact: true }).click();
    await C.getByRole("alertdialog", { name: `Leave ${CHANNEL}?` }).getByRole("button", { name: "Leave channel", exact: true }).click();
    // The server has it once the notice says so (see following, above).
    await C.getByText(`Unfollowed ${CHANNEL}`, { exact: true }).waitFor({ timeout: T });
    // Read again from the server: the update is no longer among those Cy may see.
    await C.goto(`${BASE}/updates`);
    await sleep(1500);
    if (await rowFor(C, CHANNEL, CHANNEL_TEXT).count()) throw new Error("the channel's update is still on Cy's screen");
  })());
  await shot(C, "channel-update-cy.png");

  log(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
}

console.log(failures === 0 ? "ALL PASS" : `${failures} FAILED`);
process.exit(failures === 0 ? 0 : 1);
