// Sealed profiles, group photos and communities, and strict mode's hold on a new safety number.
// - Ada's about line and photo are sealed under her profile key: the database holds no plain about line and no JPEG bytes,
//   Ben (a contact) reads both, Cy (a stranger) sees initials and no about line until they share a group, then sees the photo.
// - A group photo is an encrypted file with its reference sealed under the group's key; members see it.
// - A private community's name is sealed: no row or file holds it, and Ada sees it.
// - Strict mode lists what it changes (the hold, two-step verification). With Ben verified, Ben signs in on a new browser: Ada's
//   next message waits behind the card "Ben's safety number changed. Check it before you send", doesn't reach the new browser,
//   and goes once she chooses Send anyway.
// - Ada blocks Ben: he loses her about line and photo live, and her profile key is replaced so his copy no longer opens it.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";
import { blobBytes, storedFinds } from "./support/stored.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "sealed-profile");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
// Letters only, so the tag can sit inside texts the checks look for whole.
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Sealed", handle: `adasl${R}`, pw: "sealed-Pass-1" };
const BEN = { name: "Ben Sealed", handle: `bensl${R}`, pw: "sealed-Pass-2" };
const CY = { name: "Cy Sealed", handle: `cysl${R}`, pw: "sealed-Pass-3" };
const ABOUT = `Growing tomatoes on the balcony ${TAG}`;
const GROUP = `Sealed Club ${TAG}`;
const COMMUNITY = `Garden Circle ${TAG}`;
const HELLO = `Hello Ben ${TAG}`;
const HELD = `Are you on a new phone ${TAG}`;
const T = 20_000;
const SEALED = /^[A-Za-z0-9_-]{16,}\.[A-Za-z0-9_-]{16,}$/;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const ctxC = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const C = await ctxC.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

const composer = (page) => page.getByLabel("Message", { exact: true });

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
  await page.getByRole("button", { name: "Sign in", exact: true }).waitFor(); // sign in is the first screen
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.waitForURL("**/chats", { timeout: T });
}

async function devicesOf(who) {
  return withDb(async (db) => Number((await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", who.handle)).n));
}

async function until(fn, label, timeout = T) {
  const end = Date.now() + timeout;
  let last;
  while (Date.now() < end) {
    last = await fn();
    if (last === true) return;
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`${label}: ${JSON.stringify(last)}`);
}

const userRow = (who) =>
  withDb((db) => db.one("SELECT id, about, about_cipher, photo, photo_cipher, profile_epoch, profile_vault FROM users WHERE handle = ?", who.handle));

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(page).waitFor({ timeout: T });
  return new URL(page.url()).pathname.split("/").pop();
}

// A test photo made in the browser.
async function makePhoto(page, w, h, tint) {
  const dataUrl = await page.evaluate(
    ({ w, h, tint }) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      g.fillStyle = `hsl(${tint} 70% 50%)`;
      g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(255,255,255,0.85)";
      g.beginPath();
      g.arc(w / 2, h / 2, h * 0.25, 0, Math.PI * 2);
      g.fill();
      return c.toDataURL("image/png");
    },
    { w, h, tint },
  );
  return Buffer.from(dataUrl.split(",")[1], "base64");
}

async function setPhoto(page, subject, file) {
  await page.getByRole("button", { name: `Change ${subject}`, exact: true }).click();
  const chooser = page.waitForEvent("filechooser", { timeout: T });
  await page.getByRole("menuitem", { name: /^Upload (new )?photo$/ }).click();
  await (await chooser).setFiles({ name: "photo.png", mimeType: "image/png", buffer: file });
  const title = subject[0].toUpperCase() + subject.slice(1);
  const dialog = page.getByRole("dialog", { name: `${title}: move and scale` });
  await dialog.waitFor({ timeout: T });
  await page.waitForTimeout(300);
  await dialog.getByRole("button", { name: "Save photo", exact: true }).click();
  await dialog.waitFor({ state: "detached", timeout: T });
}

// Whether the avatar inside a container shows a loaded photo. Written out in the page function, since the app's content
// policy doesn't let a page evaluate a string as code.
function waitAvatar(page, selector, kind) {
  return page.waitForFunction(
    ({ sel, kind }) => {
      const el = !sel.startsWith("text:")
        ? document.querySelector(sel + " [data-avatar]")
        : ([...document.querySelectorAll("[data-avatar]")].find((a) => (a.closest("button, a, li") ?? a.parentElement)?.textContent?.includes(sel.slice(5))) ?? null);
      if (!el || el.getAttribute("data-avatar") !== kind) return false;
      if (kind === "initials") return true;
      const img = el.querySelector("img");
      return !!img && img.complete && img.naturalWidth > 0;
    },
    { sel: selector, kind },
    { timeout: T },
  );
}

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

// A stored photo file is ciphertext: not a JPEG (no FF D8 FF at the start), and named as an encrypted file.
async function encryptedFile(mediaId) {
  const row = await withDb((db) => db.one("SELECT mime, size FROM media WHERE id = ?", mediaId));
  if (!row) throw new Error(`no media row for ${mediaId}`);
  if (row.mime !== "application/octet-stream") throw new Error(`stored as ${row.mime}`);
  const bytes = await blobBytes(mediaId);
  if (!bytes) throw new Error("the file isn't stored");
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) throw new Error("the stored bytes are a plain JPEG");
}

try {
  await check("Ada, Ben and Cy sign up", (async () => {
    await signUp(A, ADA);
    await signUp(B, BEN);
    await signUp(C, CY);
    await until(async () => (await devicesOf(ADA)) >= 1 && (await devicesOf(BEN)) >= 1 && (await devicesOf(CY)) >= 1, "devices");
  })());

  // ===== Profiles =====
  await check("Ada's browser seals her profile by itself, with its key under her vault", until(async () => {
    const row = await userRow(ADA);
    return (row.profile_epoch >= 1 && SEALED.test(row.profile_vault ?? "")) || row;
  }, "sealed profile"));

  const dm = await openChatWith(A, BEN);
  await composer(A).fill(HELLO);
  await composer(A).press("Enter");
  await B.goto(`${BASE}/chats/${dm}`);
  // The bubble itself: the page also carries the words where they aren't shown (the chat list behind a request, a live region).
  await check("Ben gets Ada's first message", B.locator("div[id^='m-']").filter({ hasText: HELLO }).first().waitFor({ timeout: T }));

  await A.goto(`${BASE}/settings/account`);
  await A.waitForFunction(() => {
    const b = document.querySelector('button[aria-label="Edit about"]');
    return !!b && Object.keys(b).some((k) => k.startsWith("__reactProps"));
  });
  await check("Ada's profile card says her about line and photos are end-to-end encrypted", A.locator("[data-profile-sealed], [data-lock-chip]").first().waitFor({ timeout: T }));
  await A.getByRole("button", { name: "Edit about", exact: true }).click();
  await A.getByRole("textbox", { name: "Edit about", exact: true }).fill(ABOUT);
  await A.getByRole("textbox", { name: "Edit about", exact: true }).press("Enter");
  await check("Ada saves an about line", A.getByText("Profile saved", { exact: true }).waitFor({ timeout: T }));
  await setPhoto(A, "profile photo", await makePhoto(A, 1200, 900, 140));
  await check("Ada sees her own photo, opened in her browser", waitAvatar(A, `button[aria-label="View profile photo"]`, "photo"));
  await shot(A, "1-ada-sealed-profile.png");

  await check("the database holds Ada's about line only sealed", until(async () => {
    const row = await userRow(ADA);
    return (row.about === "" && SEALED.test(row.about_cipher ?? "")) || row;
  }, "about"));
  await check("Ada's photo is stored as an encrypted file, with its reference sealed", (async () => {
    const row = await userRow(ADA);
    if (!row.photo || !SEALED.test(row.photo_cipher ?? "")) throw new Error(JSON.stringify(row));
    await encryptedFile(row.photo);
  })());

  await check("Ben, a contact, reads Ada's about line on her info screen", (async () => {
    await B.goto(`${BASE}/chats/${dm}/info`);
    await B.getByText(ABOUT, { exact: true }).waitFor({ timeout: T });
  })());
  await check("Ben sees Ada's photo", (async () => {
    await B.goto(`${BASE}/chats/${dm}`);
    await waitAvatar(B, "button[data-chat-header]", "photo");
  })());
  await check("the server holds Ben's copy of Ada's profile key", until(async () => {
    const row = await withDb((db) => db.one("SELECT k.epoch FROM profile_keys k JOIN users o ON o.id = k.owner_id JOIN users v ON v.id = k.viewer_id WHERE o.handle = ? AND v.handle = ?", ADA.handle, BEN.handle));
    return !!row || "no row";
  }, "key copy"));
  await shot(B, "2-ben-sees-ada.png");

  await check("Cy, a stranger, sees Ada's initials in search and no about line", (async () => {
    await C.goto(`${BASE}/new/chat`);
    await C.getByPlaceholder("Name or username").fill(ADA.handle);
    await C.locator(`button:has-text("${ADA.name}")`).first().waitFor({ timeout: T });
    await waitAvatar(C, `text:${ADA.name}`, "initials");
    if (await C.getByText(ABOUT, { exact: true }).count()) throw new Error("the about line shows");
  })());

  // ===== A group: Cy gets Ada's key, and the group photo is sealed =====
  let groupId = "";
  await check("Ada makes a group with Ben and Cy", (async () => {
    await A.goto(`${BASE}/new/group`);
    for (const who of [BEN, CY]) {
      await A.getByPlaceholder("Search people").fill(who.handle);
      await A.getByText(who.name, { exact: false }).first().click();
    }
    await A.getByRole("button", { name: "Next", exact: true }).click();
    await A.getByPlaceholder("Group name").fill(GROUP);
    await A.getByRole("button", { name: "Create group" }).click();
    await A.waitForURL(/\/chats\/g_[^/?]+$/, { timeout: T });
    groupId = new URL(A.url()).pathname.split("/").pop();
  })());
  // Cy isn't Ada's contact, so the group opens on its safety card for Cy; search shows Ada as Cy's browser can open her.
  const cySearch = async () => {
    await C.goto(`${BASE}/new/chat`);
    await C.getByPlaceholder("Name or username").fill(ADA.handle);
    await C.locator(`button:has-text("${ADA.name}")`).first().waitFor({ timeout: T });
    await waitAvatar(C, `text:${ADA.name}`, "photo");
  };
  await check("sharing a group, Cy is sent Ada's key and sees her photo", until(async () => {
    const row = await withDb((db) => db.one("SELECT 1 AS x FROM profile_keys k JOIN users o ON o.id = k.owner_id JOIN users v ON v.id = k.viewer_id WHERE o.handle = ? AND v.handle = ?", ADA.handle, CY.handle));
    return !!row || "no copy for Cy";
  }, "Cy's key").then(cySearch));
  await check("Ada sets the group photo, stored encrypted with its reference sealed under the group's key", (async () => {
    await A.goto(`${BASE}/chats/${groupId}/info`);
    await setPhoto(A, "group photo", await makePhoto(A, 900, 1200, 20));
    await waitAvatar(A, `button[aria-label="View group photo"]`, "photo");
    await until(async () => {
      const row = await withDb((db) => db.one("SELECT photo, photo_cipher FROM chats WHERE id = ?", groupId));
      return (!!row?.photo && SEALED.test(row.photo_cipher ?? "")) || row;
    }, "group photo");
    const row = await withDb((db) => db.one("SELECT photo FROM chats WHERE id = ?", groupId));
    await encryptedFile(row.photo);
  })());
  await check("Ben sees the sealed group photo", (async () => {
    await B.goto(`${BASE}/chats/${groupId}`);
    await waitAvatar(B, "button[data-chat-header]", "photo");
  })());
  await shot(B, "3-ben-group-photo.png");

  // ===== A private community =====
  await check("Ada makes a private community, whose name the database holds only sealed", (async () => {
    await A.goto(`${BASE}/communities`);
    await A.getByRole("button", { name: "New community" }).first().click();
    await A.getByLabel("Community name", { exact: true }).fill(COMMUNITY);
    const listed = A.getByRole("switch", { name: "List in Discover", exact: true });
    if ((await listed.getAttribute("aria-checked")) !== "false") throw new Error("a new community starts listed");
    await shot(A, "4-new-community.png");
    await A.locator("form button[type=submit]").last().click();
    await A.waitForURL(/\/communities\/cm_[^/?]+$/, { timeout: T });
    await A.getByText(COMMUNITY, { exact: true }).locator("visible=true").first().waitFor({ timeout: T });
    await A.getByText("Encrypted", { exact: true }).locator("visible=true").first().waitFor({ timeout: T });
    const id = new URL(A.url()).pathname.split("/").pop();
    const row = await withDb((db) => db.one("SELECT c.name, c.name_cipher, a.name AS channel, a.name_cipher AS channel_cipher FROM communities c JOIN chats a ON a.id = c.announcement_chat_id WHERE c.id = ?", id));
    if (row.name !== "" || !SEALED.test(row.name_cipher ?? "") || row.channel !== "" || row.channel_cipher !== row.name_cipher) throw new Error(JSON.stringify(row));
  })());
  await shot(A, "5-private-community.png");
  await check("no row or file the server keeps holds the about line or the community's name", (async () => {
    const found = await storedFinds([ABOUT, COMMUNITY]);
    if (found.size) throw new Error([...found].join(", "));
  })());

  // ===== Strict mode, and the hold on a new safety number =====
  await check("Ada marks Ben verified", (async () => {
    await A.goto(`${BASE}/chats/${dm}`);
    await composer(A).waitFor({ timeout: T });
    await A.goto(`${BASE}/chats/${dm}/info`);
    await A.getByRole("button", { name: "More", exact: true }).last().click();
    await A.getByRole("menuitem", { name: "Check safety number", exact: true }).click();
    const sheet = A.getByRole("dialog", { name: "Safety number" });
    await sheet.getByRole("button", { name: "Mark as verified", exact: true }).click();
    await sheet.getByText("Verified", { exact: true }).waitFor({ timeout: T });
    await A.keyboard.press("Escape");
    await sheet.waitFor({ state: "hidden", timeout: T });
    await A.goto(`${BASE}/chats/${dm}`);
    await composer(A).waitFor({ timeout: T });
  })());
  await check("strict mode lists the hold and two-step verification before it turns on", (async () => {
    await A.goto(`${BASE}/settings/privacy`);
    await A.getByRole("switch", { name: "Strict mode", exact: true }).click();
    const ask = A.getByRole("dialog", { name: "Turn on strict mode?", exact: true }).or(A.getByRole("alertdialog", { name: "Turn on strict mode?", exact: true }));
    await ask.getByText("Messages to a verified contact wait if their safety number changes", { exact: true }).waitFor({ timeout: T });
    await ask.locator('[data-strict-two-step="off"]').waitFor({ timeout: T });
    await shot(A, "6-strict-ask.png");
    await ask.getByRole("button", { name: "Turn on", exact: true }).click();
    await ask.waitFor({ state: "hidden", timeout: T });
    await A.locator("[data-strict-nudge]").waitFor({ timeout: T });
    await until(async () => {
      const s = JSON.parse((await withDb((db) => db.one("SELECT d.json FROM docs d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", ADA.handle))).json).settings;
      return (s.strictMode === true && s.verifiedHold === true && s.strictBefore?.verifiedHold === false) || s;
    }, "settings");
  })());
  await shot(A, "7-strict-on.png");

  const ctxB2 = await browser.newContext(desk);
  const B2 = await ctxB2.newPage();
  B2.on("pageerror", (e) => errors.push(`B2: ${e.message}`));
  await check("Ben signs in on a new browser", (async () => {
    await signIn(B2, BEN);
    await until(async () => (await devicesOf(BEN)) >= 2 || "one device", "second device");
  })());
  await check("Ada's next message waits behind the card, and the new browser doesn't get it", (async () => {
    await A.goto(`${BASE}/chats/${dm}`);
    await composer(A).fill(HELD);
    await composer(A).press("Enter");
    const card = A.locator("[data-key-hold]");
    await card.waitFor({ timeout: T });
    const text = (await card.innerText()).trim();
    if (!text.includes("Ben’s safety number changed. Check it before you send")) throw new Error(text);
    await B2.goto(`${BASE}/chats/${dm}`);
    await composer(B2).waitFor({ timeout: T });
    await B2.waitForTimeout(3000);
    if (await B2.getByText(HELD, { exact: true }).count()) throw new Error("the held message arrived");
  })());
  await shot(A, "8-held.png");
  await check("Send anyway lets it go, and the new browser gets it", (async () => {
    await A.locator("[data-key-hold]").getByRole("button", { name: "Send anyway", exact: true }).click();
    await A.locator("[data-key-hold]").waitFor({ state: "detached", timeout: T });
    await B2.locator("div[id^='m-']").filter({ hasText: HELD }).first().waitFor({ timeout: T });
  })());

  // ===== A block: Ben loses the profile, and the key is replaced =====
  const before = await userRow(ADA);
  const benId = (await userRow(BEN)).id;
  await B.goto(`${BASE}/chats/${dm}/info`);
  await B.getByText(ABOUT, { exact: true }).waitFor({ timeout: T }).catch(() => {});
  await check("Ada blocks Ben", (async () => {
    const res = await rawCommit(A, { type: "block", userId: benId, value: true });
    if (res.includes('"ok":false')) throw new Error(res.slice(0, 160));
  })());
  await check("Ben loses Ada's about line live", B.getByText(ABOUT, { exact: true }).waitFor({ state: "detached", timeout: T }));
  await check("and sees her initials", (async () => {
    await B.goto(`${BASE}/chats/${dm}`);
    await waitAvatar(B, "button[data-chat-header]", "initials");
  })());
  await check("Ada's browser replaces her profile key, and Ben holds no copy of the new one", until(async () => {
    const row = await userRow(ADA);
    const copy = await withDb((db) => db.one("SELECT 1 AS x FROM profile_keys WHERE owner_id = ? AND viewer_id = ?", row.id, benId));
    return (row.profile_epoch > before.profile_epoch && !copy) || { epoch: row.profile_epoch, copy: !!copy };
  }, "rotation"));
  await check("Cy is sent the new key and still sees Ada's photo", until(async () => {
    const row = await withDb((db) =>
      db.one("SELECT 1 AS x FROM profile_keys k JOIN users o ON o.id = k.owner_id JOIN users v ON v.id = k.viewer_id WHERE o.handle = ? AND v.handle = ? AND k.epoch = o.profile_epoch", ADA.handle, CY.handle),
    );
    return !!row || "no copy of the new key for Cy";
  }, "Cy's new key").then(cySearch));
  await shot(B, "9-ben-blocked.png");

  // ===== Unblocked: Ben gets Ada's picture and about line back =====
  await check("Ada unblocks Ben", (async () => {
    const res = await rawCommit(A, { type: "block", userId: benId, value: false });
    if (res.includes('"ok":false')) throw new Error(res.slice(0, 160));
  })());
  await check("Ada's browser sends Ben the current key again", until(async () => {
    const row = await userRow(ADA);
    const copy = await withDb((db) => db.one("SELECT 1 AS x FROM profile_keys WHERE owner_id = ? AND viewer_id = ? AND epoch = ?", row.id, benId, row.profile_epoch));
    return !!copy || "no copy of the current key for Ben";
  }, "Ben's key after the unblock"));
  await check("Ben sees Ada's photo again", (async () => {
    await B.goto(`${BASE}/chats/${dm}`);
    await waitAvatar(B, "button[data-chat-header]", "photo");
  })());
  await check("and her about line", (async () => {
    await B.goto(`${BASE}/chats/${dm}/info`);
    await B.getByText(ABOUT, { exact: true }).waitFor({ timeout: T });
  })());

  log(errors.length === 0, "no uncaught errors on any page", errors.slice(0, 3).join(" | "));
} catch (err) {
  log(false, "stopped", String(err?.message ?? err).split("\n").slice(0, 3).join(" | "));
} finally {
  await browser.close();
  console.log(failures === 0 ? "SEALED PROFILE PASS" : `SEALED PROFILE ${failures} FAILED`);
  process.exitCode = failures ? 1 : 0;
}
