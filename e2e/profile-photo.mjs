// Profile and group photos, with privacy: Ada crops and saves a photo and Ben sees it live; About and
// photo privacy hide them on the server (initials, no about line, the file refused); removing the photo
// brings the initials back; a group admin sets a group photo that members see, and a member can't
// change it (no control, and the server refuses). Reloads must show the same. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "profile-photo");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Lovelace", handle: `ada${R}`, pw: "photo-Pass-1" };
const BEN = { name: "Ben Photo", handle: `ben${R}`, pw: "photo-Pass-2" };
const CY = { name: "Cy Photo", handle: `cy${R}`, pw: "photo-Pass-3" };
const GROUP = `Photo Club ${R}`;
const ABOUT = "Tuning the difference engine";
const T = 20000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, e.message.split("\n")[0]));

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
  // A new account opens on the first-run setup. These tests skip it.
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
  return new URL(page.url()).pathname.split("/").pop();
}

// A test photo made in the browser: wide, so the crop has to choose a square from it.
async function makePhoto(page, w, h, tint) {
  const dataUrl = await page.evaluate(
    ({ w, h, tint }) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      const grad = g.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, `hsl(${tint} 70% 55%)`);
      grad.addColorStop(1, `hsl(${(tint + 80) % 360} 60% 25%)`);
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
      g.fillStyle = "rgba(255,255,255,0.85)";
      g.beginPath();
      g.arc(w / 2, h * 0.42, h * 0.2, 0, Math.PI * 2);
      g.fill();
      g.fillRect(w / 2 - h * 0.28, h * 0.66, h * 0.56, h * 0.4);
      return c.toDataURL("image/png");
    },
    { w, h, tint },
  );
  return Buffer.from(dataUrl.split(",")[1], "base64");
}

// Avatars are found by a CSS selector for their container, or by "text:..." for the row whose text holds it. Written out in
// each page function, since the app's content policy doesn't let a page evaluate a string as code.
function avatarState(page, selector) {
  return page.evaluate((sel) => {
    const el = !sel.startsWith("text:")
      ? document.querySelector(sel + " [data-avatar]")
      : ([...document.querySelectorAll("[data-avatar]")].find((a) => [a.parentElement, a.closest("button, a, li")].some((n) => n?.textContent?.includes(sel.slice(5)))) ?? null);
    if (!el) return { kind: "missing" };
    const img = el.querySelector("img");
    return { kind: el.getAttribute("data-avatar"), loaded: !!img && img.complete && img.naturalWidth > 0, w: img?.naturalWidth ?? 0, h: img?.naturalHeight ?? 0, src: img?.getAttribute("src") ?? "" };
  }, selector);
}

function waitAvatar(page, selector, kind) {
  return page.waitForFunction(
    ({ sel, kind }) => {
      const el = !sel.startsWith("text:")
        ? document.querySelector(sel + " [data-avatar]")
        : ([...document.querySelectorAll("[data-avatar]")].find((a) => [a.parentElement, a.closest("button, a, li")].some((n) => n?.textContent?.includes(sel.slice(5)))) ?? null);
      if (!el || el.getAttribute("data-avatar") !== kind) return false;
      if (kind === "initials") return true;
      const img = el.querySelector("img");
      return !!img && img.complete && img.naturalWidth > 0;
    },
    { sel: selector, kind },
    { timeout: T },
  );
}

// Fetches a file as this person, returning the HTTP status.
const fetchStatus = (page, src) => page.evaluate(async (u) => (await fetch(u, { cache: "no-store" })).status, src);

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

// Picks a photo through the editable avatar, then zooms, drags and saves it in the cropper.
async function setPhoto(page, subject, file, { phone = false, shot } = {}) {
  await page.getByRole("button", { name: `Change ${subject}`, exact: true }).click();
  const chooser = page.waitForEvent("filechooser", { timeout: T });
  await page.getByRole("menuitem", { name: phone ? "Choose from gallery" : /^Upload (new )?photo$/ }).click();
  await (await chooser).setFiles({ name: "photo.png", mimeType: "image/png", buffer: file });
  const title = subject[0].toUpperCase() + subject.slice(1);
  const dialog = page.getByRole("dialog", { name: `${title}: move and scale` });
  await dialog.waitFor({ timeout: T });
  await dialog.getByLabel("Zoom", { exact: true }).fill("1.5");
  const box = await dialog.locator("[data-crop-stage]").boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 40, box.y + box.height / 2 + 10, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(450);
  if (shot) await page.screenshot({ path: path.join(OUT, shot) });
  await dialog.getByRole("button", { name: "Save photo", exact: true }).click();
  await dialog.waitFor({ state: "detached", timeout: T });
}

// Each privacy choice is a row that opens its own sheet of radio choices, named after the row.
async function setPrivacy(page, row, choice) {
  if (!page.url().endsWith("/settings/privacy")) await page.goto(`${BASE}/settings/privacy`);
  await page.getByRole("button", { name: new RegExp(`^${row}\\b`) }).first().click();
  // A choice's name carries its one-line description, so match its start.
  await page.getByRole("radiogroup", { name: row, exact: true }).getByRole("radio", { name: new RegExp(`^${choice}\\b`) }).click();
  await page.getByRole("radiogroup", { name: row, exact: true }).waitFor({ state: "detached", timeout: T }).catch(() => {});
}

const desk = { viewport: { width: 1280, height: 820 } };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
const ctxC = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const C = await ctxC.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CY);
  const dm = await openChatWith(A, BEN);
  await A.getByLabel("Message", { exact: true }).fill("Hello from Ada");
  await A.getByRole("button", { name: "Send", exact: true }).click();
  await openChatWith(B, ADA);
  await B.getByText("Hello from Ada", { exact: true }).waitFor({ timeout: T });
  const benRow = `a[href="/chats/${dm}"]`;
  const benHeader = `button[data-chat-header]`;
  const before = await avatarState(B, benRow);
  log(before.kind === "initials", "before a photo, Ben sees Ada's initials", before.kind);

  // 1. The about line saves from the profile card: tap it, type, press Enter.
  await A.goto(`${BASE}/settings/account`);
  // The page arrives rendered by the server. A click before React has attached its handlers does nothing, so wait until
  // the button has them (React stores its props on the element).
  await A.waitForFunction(() => {
    const b = document.querySelector('button[aria-label="Edit about"]');
    return !!b && Object.keys(b).some((k) => k.startsWith("__reactProps"));
  });
  await A.getByRole("button", { name: "Edit about", exact: true }).click();
  await A.getByRole("textbox", { name: "Edit about", exact: true }).fill(ABOUT);
  await A.getByRole("textbox", { name: "Edit about", exact: true }).press("Enter");
  await check("Ada saves an about line from her profile card", A.getByText("Profile saved", { exact: true }).waitFor({ timeout: T }));

  // 2. Ada picks a photo, zooms and drags it in the cropper, and saves it.
  const photoA = await makePhoto(A, 1600, 1200, 210);
  await setPhoto(A, "profile photo", photoA, { shot: "1-ada-cropper-desktop.png" });
  await waitAvatar(A, `button[aria-label="View profile photo"]`, "photo");
  const own = await avatarState(A, `button[aria-label="View profile photo"]`);
  log(own.loaded && own.w === 512 && own.h === 512, "the saved photo is a 512-pixel square JPEG on Ada's profile", `${own.w}x${own.h}`);
  await A.waitForTimeout(400);
  await A.screenshot({ path: path.join(OUT, "2-ada-account.png") });

  // 3. Ben sees it live, in the chat list and the chat header, with no reload.
  await check("Ben sees Ada's photo live in the chat list", waitAvatar(B, benRow, "photo"));
  await check("Ben sees Ada's photo live in the chat header", waitAvatar(B, benHeader, "photo"));
  const adaSrc = (await avatarState(B, benRow)).src;
  await B.waitForTimeout(400);
  await B.screenshot({ path: path.join(OUT, "3-ben-sees-photo.png") });

  // 4. About set to Nobody: Ben's info screen loses the line live, and a reload doesn't bring it back.
  await B.goto(`${BASE}/chats/${dm}/info`);
  await B.getByText(ABOUT, { exact: true }).waitFor({ timeout: T });
  log(true, "Ben sees Ada's about line while it's visible to everyone");
  await setPrivacy(A, "About", "Nobody");
  await check("About set to Nobody: Ben's view loses the about line live", B.getByText(ABOUT, { exact: true }).waitFor({ state: "detached", timeout: T }));
  await B.reload();
  await B.getByText(`@${ADA.handle}`, { exact: true }).waitFor({ timeout: T });
  log((await B.getByText(ABOUT, { exact: true }).count()) === 0, "after a reload Ben still sees no about line");
  await A.reload();
  await A.goto(`${BASE}/settings/privacy`);
  await A.getByRole("button", { name: /^About\b/ }).first().click();
  const aboutNobody = A.getByRole("radiogroup", { name: "About", exact: true }).getByRole("radio", { name: /^Nobody\b/ });
  await aboutNobody.waitFor({ timeout: T });
  log((await aboutNobody.getAttribute("aria-checked")) === "true", "Ada's About choice reads back as Nobody after a reload");
  await A.keyboard.press("Escape");
  await A.getByRole("radiogroup", { name: "About", exact: true }).waitFor({ state: "detached", timeout: T }).catch(() => {});
  await A.waitForTimeout(400);
  await A.screenshot({ path: path.join(OUT, "3b-ada-privacy.png") });

  // 5. Photo set to My contacts: Cy isn't a contact, so search shows initials and the file is refused.
  await setPrivacy(A, "Profile photo", "My contacts");
  await C.goto(`${BASE}/new/chat`);
  await C.getByPlaceholder("Name or username").fill(ADA.handle);
  const cySearch = `text:${ADA.name}`;
  await C.locator(`button:has-text("${ADA.name}")`).first().waitFor({ timeout: T });
  const stranger = await avatarState(C, cySearch);
  log(stranger.kind === "initials", "a non-contact sees initials in search when the photo is for My contacts", stranger.kind);
  log((await fetchStatus(C, adaSrc)) === 404, "the server refuses Ada's photo file to a non-contact");
  await B.goto(`${BASE}/chats/${dm}`);
  await check("Ben, a contact through their chat, still sees the photo", waitAvatar(B, benHeader, "photo"));

  // 6. A group with all three. Ada set it up, so she is its admin. Cy is now a contact and sees the photo.
  await A.goto(`${BASE}/new/group`);
  for (const who of [BEN, CY]) {
    await A.getByPlaceholder("Search people").fill(who.handle);
    await A.getByText(who.name, { exact: false }).first().click();
  }
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(GROUP);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/g_[^/?]+$/, { timeout: T });
  const groupId = new URL(A.url()).pathname.split("/").pop();
  await C.goto(`${BASE}/chats/${groupId}/info`);
  const cyMember = `text:@${ADA.handle}`;
  await check("sharing a group makes Cy a contact, so Cy now sees Ada's photo", waitAvatar(C, cyMember, "photo"));
  log((await fetchStatus(C, adaSrc)) === 200, "the photo file is served to Cy once they share a group");

  // 7. Ada, the admin, sets the group photo from the group's info screen.
  await A.goto(`${BASE}/chats/${groupId}/info`);
  await B.goto(`${BASE}/chats/${groupId}`);
  await B.getByText(GROUP, { exact: false }).first().waitFor({ timeout: T });
  const groupRow = `a[href="/chats/${groupId}"]`;
  const groupHeader = `button[data-chat-header]`;
  log((await avatarState(B, groupHeader)).kind === "initials", "before a group photo, Ben sees the group's initials");
  await setPhoto(A, "group photo", await makePhoto(A, 1200, 1600, 20), { shot: "4-ada-group-cropper.png" });
  await waitAvatar(A, `button[aria-label="View group photo"]`, "photo");
  await A.waitForTimeout(400);
  await A.screenshot({ path: path.join(OUT, "4b-ada-group-info.png") });
  await check("Ben sees the group photo live in the chat list", waitAvatar(B, groupRow, "photo"));
  await check("Ben sees the group photo live in the chat header", waitAvatar(B, groupHeader, "photo"));
  await check("the chat says who changed the group photo", B.locator(`section[aria-label="Chat with ${GROUP}"]`).getByText(`${ADA.name.split(" ")[0]} changed the group photo`, { exact: true }).waitFor({ timeout: T }));
  const groupSrc = (await avatarState(B, groupHeader)).src;
  await B.waitForTimeout(400);
  await B.screenshot({ path: path.join(OUT, "5-ben-group-photo.png") });

  // 8. Ben isn't an admin: no control on the info screen, and the server refuses a direct attempt.
  await B.goto(`${BASE}/chats/${groupId}/info`);
  await waitAvatar(B, `button[aria-label="View group photo"]`, "photo");
  log((await B.getByRole("button", { name: "Change group photo" }).count()) === 0, "a member who isn't an admin gets no control to change the group photo");
  await B.screenshot({ path: path.join(OUT, "5b-ben-group-info.png") });
  const refused = await rawCommit(B, { type: "chatPhoto", chatId: groupId, src: "", message: null });
  log(refused.includes("Only group admins can change the group photo."), "the server refuses a non-admin's group photo change", refused.slice(0, 120).replace(/\s+/g, " "));
  const stolen = await rawCommit(B, { type: "photo", src: adaSrc });
  log(stolen.includes("That photo isn't uploaded."), "the server refuses a profile photo that someone else uploaded");
  await B.reload();
  await waitAvatar(B, `button[aria-label="View group photo"]`, "photo");
  log((await avatarState(B, `button[aria-label="View group photo"]`)).src === groupSrc, "after the refused change and a reload, the group photo is unchanged");

  // 9. Cy on a phone: the group photo in the list and header, and the phone's photo picker and cropper.
  await C.goto(`${BASE}/chats`);
  await check("Cy sees the group photo in the chat list on a phone", waitAvatar(C, groupRow, "photo"));
  await C.waitForTimeout(500);
  await C.screenshot({ path: path.join(OUT, "6-cy-phone-list.png") });
  await C.goto(`${BASE}/settings/account`);
  await C.getByRole("button", { name: "Change profile photo", exact: true }).click();
  await C.getByRole("menuitem", { name: "Take photo" }).waitFor({ timeout: T });
  log(true, "on a phone the photo menu offers the camera and the gallery");
  await C.waitForTimeout(400);
  await C.screenshot({ path: path.join(OUT, "7-cy-phone-menu.png") });
  await C.keyboard.press("Escape");
  await C.waitForTimeout(400);
  await setPhoto(C, "profile photo", await makePhoto(C, 1080, 1920, 120), { phone: true, shot: "8-cy-phone-cropper.png" });
  await check("Cy's own photo saves from the phone cropper", waitAvatar(C, `button[aria-label="View profile photo"]`, "photo"));
  await C.waitForTimeout(400);
  await C.screenshot({ path: path.join(OUT, "9-cy-phone-account.png") });

  // 10. Photo set to Nobody: even a contact gets initials live, and the file is refused.
  await B.goto(`${BASE}/chats/${dm}`);
  await waitAvatar(B, benHeader, "photo");
  await setPrivacy(A, "Profile photo", "Nobody");
  await check("profile photo set to Nobody: Ben gets initials live", waitAvatar(B, benHeader, "initials"));
  log((await fetchStatus(B, adaSrc)) === 404, "the server refuses the photo file to Ben while it's set to Nobody");
  await setPrivacy(A, "Profile photo", "Everyone");
  await check("back to Everyone: Ben sees the photo again", waitAvatar(B, benHeader, "photo"));

  // Her own picture with no photo is named by its initials and her name (a tap opens it large); changing it is the camera's.
  const ownFace = `button[data-photo][aria-label$=", ${ADA.name}"]`;
  // 11. Ada removes the photo. Ben sees initials live and after a reload; the old file is gone.
  await A.goto(`${BASE}/settings/account`);
  // On a computer the account screen first draws in the phone layout, and the desktop layout takes over a moment later
  // (useIsDesktop has no server value). The button moves across in that moment, so a click taken then misses it.
  // Wait until the button has stopped moving: four reads, 150 ms apart, all the same.
  const badge = A.getByRole("button", { name: "Change profile photo", exact: true });
  await badge.waitFor({ timeout: T });
  for (let tries = 0, same = 0, last = ""; same < 3 && tries < 60; tries++) {
    await A.waitForTimeout(150);
    const now = JSON.stringify(await badge.boundingBox());
    same = now === last ? same + 1 : 0;
    last = now;
  }
  await badge.click();
  await A.getByRole("menuitem", { name: "Remove photo" }).click();
  await A.getByRole("dialog", { name: "Remove profile photo?" }).or(A.getByRole("alertdialog", { name: "Remove profile photo?" })).getByRole("button", { name: "Remove", exact: true }).click();
  await check("Ada's own profile shows initials after removing the photo", waitAvatar(A, ownFace, "initials"));
  await check("Ben sees Ada's initials again in the header, live", waitAvatar(B, benHeader, "initials"));
  await check("and in the chat list", waitAvatar(B, benRow, "initials"));
  await B.reload();
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await B.waitForTimeout(500);
  const afterReload = await avatarState(B, benHeader);
  log(afterReload.kind === "initials", "after a reload Ben still sees initials, not a stale photo", afterReload.kind);
  log((await fetchStatus(B, adaSrc)) === 404, "the removed photo's file is deleted from the server");
  await A.reload();
  await A.locator(ownFace).first().waitFor({ timeout: T });
  log((await avatarState(A, ownFace)).kind === "initials", "after a reload Ada's profile still shows initials");
  await B.screenshot({ path: path.join(OUT, "10-ben-initials-again.png") });
} catch (err) {
  // The first lines of Playwright's message name the locator that timed out, so they are kept.
  log(false, "stopped", err.message.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 4).join(" | "));
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
  await C.screenshot({ path: path.join(OUT, "fail-c.png") }).catch(() => {});
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 4).join(" | "));
  if (failed) process.exitCode = 1;
  await browser.close();
}
