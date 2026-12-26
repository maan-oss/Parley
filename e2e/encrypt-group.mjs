// End-to-end encryption for groups, across three browsers (Ada, Ben and Cy, each a device of its own). Ada makes a group with Ben,
// with a distinctive name and description. Ben sees the name and the description. Ada renames the group and changes its description,
// and Ben sees both live, with the notices that say so. Ada reads the group's invite link from her browser: its key is after #, so
// the server never has it. Cy opens the link, and the join page shows the group's name from that key. Cy joins, and sees the name.
// Then the server's own storage is read directly: no name, description or link key is in any row or stored file, while positive
// controls show the sealed name, the notices without the name, and Ben's copy of the group's key. The server also refuses a plain
// name for an encrypted group, and the join page the server sends carries no name.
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
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "encrypt-group");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
// Letters only, so the tag can sit inside the words without changing how they read.
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Grouped", handle: `adagr${R}`, pw: "grouped-Pass-1" };
const BEN = { name: "Ben Grouped", handle: `bengr${R}`, pw: "grouped-Pass-2" };
const CY = { name: "Cy Grouped", handle: `cygr${R}`, pw: "grouped-Pass-3" };
const T = 25_000;

// The group's words. Each must never reach the server in readable form, under any of its names.
const NAME = `Quiet sealed group ${TAG}`;
const RENAMED = `Loud sealed group ${TAG}`;
const DESC = `Sealed description words ${TAG}`;
const CHANGED = `Changed sealed words ${TAG}`;
const WORDS = [NAME, RENAMED, DESC, CHANGED];
// A plain name the server must refuse for an encrypted group.
const PROBE = `plain group probe ${TAG}`;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n").filter((l) => l.trim()).slice(0, 6).join(" | ").slice(0, 900)));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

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

// Calls the app's commit server action directly with any op, the way a modified browser could.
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

const composer = (page) => page.getByLabel("Message", { exact: true });

// Sharing a chat makes two people contacts, so a group can take one in.
async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(page).waitFor({ timeout: T });
  return page.url();
}

// The server writes a device's keys when its browser starts the app. Wait until the database lists the device, and until the
// browser has saved its registration, so a group's key can be sealed to it.
async function waitForDevice(who, page) {
  for (let i = 0; i < 150; i++) {
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", who.handle)).n);
    if (n >= 1) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  for (let i = 0; i < 150; i++) {
    const saved = await page.evaluate(() => new Promise((resolve) => {
      const req = indexedDB.open("parley-e2e", 1);
      req.onerror = () => resolve(false);
      req.onsuccess = () => {
        const r = req.result.transaction("kv", "readonly").objectStore("kv").get("registered");
        r.onsuccess = () => resolve(!!r.result);
        r.onerror = () => resolve(false);
      };
    })).catch(() => false);
    if (saved) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`${who.name}'s browser did not save its registration`);
}

// Makes a group with the people given, with its name and description, the way the New group screen does.
async function newGroup(page, name, description, people) {
  await page.goto(`${BASE}/new/group`);
  for (const who of people) {
    await page.getByPlaceholder("Search people").fill(who.handle);
    await page.getByText(who.name, { exact: false }).first().click();
  }
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByPlaceholder("Group name").fill(name);
  await page.getByLabel("Description (optional)", { exact: true }).fill(description);
  await page.getByRole("button", { name: "Create group" }).click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(page).waitFor({ timeout: T });
  return new URL(page.url()).pathname.split("/")[2];
}

// Renames a group from its info page, through the Group name sheet.
async function renameGroup(page, chatId, name) {
  await page.goto(`${BASE}/chats/${chatId}/info`);
  await page.getByRole("button", { name: "Edit group name", exact: true }).click();
  const sheet = page.getByRole("dialog", { name: "Group name" });
  await sheet.getByLabel("Group name", { exact: true }).fill(name);
  await sheet.getByRole("button", { name: "Save", exact: true }).click();
  await sheet.waitFor({ state: "detached", timeout: T });
}

// Sets a group's description from its info page: the card's add row when there is none, or its edit control when there is one.
async function setDescription(page, chatId, text) {
  await page.goto(`${BASE}/chats/${chatId}/info`);
  // The group already has a description (set when it was made), so its edit control shows only once the browser has opened
  // the description's key. Until then the page can show an "Add group description" row, which must not be clicked.
  const edit = page.getByRole("button", { name: "Edit group description", exact: true });
  await edit.waitFor({ timeout: T });
  await edit.click();
  const sheet = page.getByRole("dialog", { name: "Group description" });
  await sheet.getByLabel("Description", { exact: true }).fill(text);
  await sheet.getByRole("button", { name: "Save", exact: true }).click();
  await sheet.waitFor({ state: "detached", timeout: T });
}

// Opens the invite sheet from the group's info page and reads the link out of it.
async function readInviteLink(page, chatId) {
  await page.goto(`${BASE}/chats/${chatId}/info`);
  await page.getByText("Invite via link", { exact: true }).click();
  const dlg = page.getByRole("dialog", { name: "Invite via link" });
  await dlg.waitFor({ timeout: T });
  const text = (await dlg.locator("span[dir=ltr]").first().innerText()).trim();
  await page.keyboard.press("Escape");
  await dlg.waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
  return text;
}

// The lines of a group's chat as one person sees them.
const thread = (page) => page.locator("section[aria-label^='Chat with']").first();

let chatId = null;
let link = "";
try {
  await check("Ada signs up", signUp(A, ADA));
  await check("Ben signs up on another device", signUp(B, BEN));
  await check("Cy signs up on a third device", signUp(C, CY));
  await check("Ada's browser registers its keys with the server", waitForDevice(ADA, A));
  await check("Ben's browser registers its keys with the server", waitForDevice(BEN, B));
  await check("Cy's browser registers its keys with the server", waitForDevice(CY, C));
  // Ada and Ben become contacts, so Ada may add Ben to a group.
  await openChatWith(A, BEN);

  // ===== Ada makes a group with a name and a description; Ben sees the name live =====
  await check("Ada makes a group with a name and a description", (async () => {
    chatId = await newGroup(A, NAME, DESC, [BEN]);
    if (!chatId) throw new Error("no group id");
  })());
  // Ada's own copy of the group: a fresh load of its info page shows the description she wrote, opened with her copy of the key.
  await check("Ada's own info page shows the description she wrote", (async () => {
    await A.goto(`${BASE}/chats/${chatId}/info`);
    try {
      await A.getByText(DESC, { exact: true }).first().waitFor({ timeout: T });
    } catch (err) {
      const text = await A.locator("body").innerText().catch(() => "(no text)");
      console.log(`DIAG Ada's info page text: ${JSON.stringify(text.slice(0, 1200))}`);
      throw err;
    }
  })());
  await check("Ben sees the group's name in his chats, decrypted", (async () => {
    await B.goto(`${BASE}/chats`);
    await B.getByText(NAME, { exact: true }).first().waitFor({ timeout: T });
  })());
  // Ben never answered Ada, so she isn't his contact yet: the group opens on its safety card for him until he chooses Stay.
  await check("Ben chooses Stay on the group's safety card", (async () => {
    await B.goto(`${BASE}/chats/${chatId}`);
    await B.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click();
    await composer(B).waitFor({ timeout: T });
  })());
  await check("Ben's copy of the group says Ada created the group", (async () => {
    await B.goto(`${BASE}/chats/${chatId}`);
    await thread(B).getByText("Ada created the group", { exact: true }).first().waitFor({ timeout: T });
  })());
  // The notice at the top of the group: WhatsApp's words for a group, and a tap shows what the group's encryption covers,
  // and what isn't encrypted yet (the README's list: the group photo, members and admins, events, reactions, pins).
  await check("the group opens with the notice that its messages and calls are end-to-end encrypted", (async () => {
    const notice = B.locator("[data-chat-intro]");
    await notice.waitFor({ timeout: T });
    const words = (await notice.innerText()).replace(/\s+/g, " ").trim();
    if (words !== "Encrypted Disappearing after 7 days") throw new Error(words);
  })());
  await check("the group's info explains what is encrypted in a group and what isn't yet", (async () => {
    await B.goto(`${BASE}/chats/${chatId}/info`);
    await B.getByRole("button", { name: "More", exact: true }).last().click();
    await B.getByRole("menuitem", { name: "Encryption" }).click();
    const sheet = B.getByRole("dialog", { name: "Encryption" });
    await sheet.getByText("Messages, photos, videos, voice messages and documents", { exact: true }).waitFor({ timeout: T });
    await sheet.getByText("The group’s photo", { exact: true }).waitFor({ timeout: T });
    await sheet.getByText(/^Not end-to-end encrypted: who is in the group/).waitFor({ timeout: T });
    await B.waitForTimeout(400);
    await B.screenshot({ path: path.join(OUT, "group-encryption-sheet.png") }).catch(() => {});
    await B.keyboard.press("Escape");
    await sheet.waitFor({ state: "detached", timeout: T });
    await B.goto(`${BASE}/chats/${chatId}`);
  })());

  // ===== Ada renames the group and changes its description; Ben sees both =====
  await check("Ada renames the group", renameGroup(A, chatId, RENAMED));
  await check("Ben's chats show the new name, live", (async () => {
    await B.goto(`${BASE}/chats`);
    await B.getByText(RENAMED, { exact: true }).first().waitFor({ timeout: T });
  })());
  await check("Ben's copy says Ada changed the group name", (async () => {
    await B.goto(`${BASE}/chats/${chatId}`);
    await thread(B).getByText("Ada changed the group name", { exact: true }).first().waitFor({ timeout: T });
  })());
  await check("Ada changes the group's description", setDescription(A, chatId, CHANGED));
  await check("Ben sees the changed description", (async () => {
    await B.goto(`${BASE}/chats/${chatId}/info`);
    await B.getByText(CHANGED, { exact: true }).first().waitFor({ timeout: T });
  })());
  await shot(B, "encrypt-group-ben-info.png");

  // ===== Ada reads the invite link: its key is in the fragment =====
  await check("Ada reads the group's invite link, with its key after #", (async () => {
    link = await readInviteLink(A, chatId);
    const hash = new URL(link).hash.slice(1);
    if (!/^[A-Za-z0-9_-]{43}$/.test(hash)) throw new Error(`no key in the link's fragment: ${link}`);
  })());
  const linkUrl = new URL(link);
  const token = linkUrl.pathname.split("/").pop();
  const linkKey = linkUrl.hash.slice(1);

  // ===== Cy opens the link: the join page shows the name, from the fragment, and Cy joins =====
  await check("Cy opens the link, and the join page shows the group's new name", (async () => {
    await C.goto(link);
    await C.getByRole("heading", { name: RENAMED, exact: true }).waitFor({ timeout: T });
  })());
  await check("Cy joins the group from the link, and sees its name", (async () => {
    await C.getByRole("button", { name: "Join group", exact: true }).click();
    await C.waitForURL(new RegExp(`/chats/${chatId}$`), { timeout: T });
    await C.getByText(RENAMED, { exact: true }).first().waitFor({ timeout: T });
  })());
  await shot(C, "encrypt-group-cy-joined.png");

  // The join page the server sends, without the fragment (which a browser never sends), carries no name or description.
  const html = await (await fetch(`${BASE}/join/${token}`)).text();
  log(!WORDS.some((w) => html.includes(w)), "the join page the server sends carries no name or description");

  // A plain name for an encrypted group is refused by the server.
  const probe = await rawCommit(A, { type: "groupInfo", chatId, patch: { name: PROBE }, message: null });
  log(probe.includes("e2e.badKeys"), "a plain name for an encrypted group is refused by the server", probe.slice(0, 120).replace(/\s+/g, " "));

  // ===== What the server stores =====
  const stored = await storedFinds([...WORDS, "notices.renamedSecret", "notices.createdSecret", linkKey, token]);
  const row = await withDb(async (db) => db.one("SELECT name, description, name_cipher, description_cipher FROM chats WHERE id = ?", chatId));
  await check("positive control: the group's row keeps a sealed name and no plain text", (async () => {
    if (row.name !== "" || row.description !== "") throw new Error("the row keeps plain text");
    if (typeof row.name_cipher !== "string" || !/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(row.name_cipher)) throw new Error("no sealed name");
  })());
  const keeps = await withDb(async (db) => db.one("SELECT COUNT(*) AS n FROM chat_members m JOIN users u ON u.id = m.user_id WHERE m.chat_id = ? AND u.handle = ? AND m.key_envelope IS NOT NULL", chatId, BEN.handle));
  log(Number(keeps.n) === 1, "positive control: Ben keeps a copy of the group's key, sealed to his devices", `${keeps.n}`);
  log(stored.has("notices.renamedSecret") && stored.has("notices.createdSecret"), "positive control: the group's notices are kept without the name");
  for (const word of WORDS) {
    log(!stored.has(word), `the server's storage holds no trace of "${word.slice(0, 22)}…"`, stored.has(word) ? "FOUND" : "");
  }
  log(!stored.has(linkKey), "the invite link's key (after #) is in no stored row");
  log(stored.has(token), "positive control: the invite link's token is stored, the key is not");

  // ===== Errors on the page =====
  log(errors.length === 0, "no uncaught errors on any page", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
  console.log(failures === 0 ? "ENCRYPT GROUP PASS" : `ENCRYPT GROUP ${failures} FAILED`);
  process.exitCode = failures ? 1 : 0;
}
