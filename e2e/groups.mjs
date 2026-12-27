// Groups and broadcast lists, across three browsers (Cy on a phone): a member can't rename a group (no
// control, and the server refuses); an admin makes Ben an admin and Ben renames it, with the line shown to
// everyone; "Send messages: Only admins" stops Cy (bar and server) while admins still send; a group keeps
// at least one admin, and the last admin leaving hands it to the longest-standing member; a broadcast to
// Ben and Cy lands in two separate one-to-one chats (text, a photo and a voice message), neither sees the
// other, and the list's recipients can be edited and the list deleted; Ben's "Groups: Nobody" keeps him out
// of a new group and out of Add people, and the result names him; and a chat open on screen never counts
// new messages as unread. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "groups");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Groups", handle: `adag${R}`, pw: "group-Pass-1" };
const BEN = { name: "Ben Groups", handle: `beng${R}`, pw: "group-Pass-2" };
const CY = { name: "Cy Groups", handle: `cyg${R}`, pw: "group-Pass-3" };
const GROUP = `Book Club ${R}`;
const RENAMED = `Readers ${R}`;
const LIST = `Club news ${R}`;
const T = 20000;
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
});
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, e.message.split("\n")[0]));
const shot = (page, name) => page.waitForTimeout(450).then(() => page.screenshot({ path: path.join(OUT, name) }));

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

async function newGroup(page, name, people) {
  await page.goto(`${BASE}/new/group`);
  for (const who of people) {
    await page.getByPlaceholder("Search people").fill(who.handle);
    await page.getByText(who.name, { exact: false }).first().click();
  }
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.getByPlaceholder("Group name").fill(name);
  await page.getByRole("button", { name: "Create group" }).click();
}

const thread = (page) => page.locator("section[aria-label^='Chat with']").first();
const composer = (page) => page.getByLabel("Message", { exact: true });
async function send(page, text) {
  await composer(page).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  // A bubble's words share their element with the time, so match them as part of it.
  await thread(page).getByText(text).first().waitFor({ timeout: T });
}
const infoPanel = (page) => page.locator("section[aria-label='Group info']");
const member = (page, who) => infoPanel(page).getByRole("button", { name: new RegExp(`^${who.name}(, admin)?$`) });
async function memberAction(page, who, item, confirmLabel) {
  await member(page, who).click();
  await page.getByRole("menuitem", { name: item, exact: true }).click();
  const dialog = page.getByRole("alertdialog").last();
  await dialog.getByRole("button", { name: confirmLabel, exact: true }).click();
  await dialog.waitFor({ state: "detached", timeout: T });
}
// The unread badge in a chat list row, if any.
const unreadIn = (page, chatId) => page.locator(`aside a[href="/chats/${chatId}"] [aria-label$="unread"], aside a[href="/chats/${chatId}"] [aria-label*="unread,"]`);
const idOf = (page) => new URL(page.url()).pathname.split("/")[2];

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

  // 1. Ada makes a group with Ben, then Cy. She made it, so she is its only admin.
  await newGroup(A, GROUP, [BEN, CY]);
  await A.waitForURL(/\/chats\/g_[^/?]+$/, { timeout: T });
  const groupId = idOf(A);
  const groupUrl = `${BASE}/chats/${groupId}`;
  log(true, "Ada creates a group with Ben and Cy");
  // Ada isn't Ben's or Cy's contact yet, so the group opens on its safety card for each of them (message-requests.mjs).
  // Both choose Stay, which makes the three of them contacts.
  for (const page of [B, C]) {
    await page.goto(groupUrl);
    await page.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click({ timeout: T });
    await composer(page).waitFor({ timeout: T });
  }
  log(true, "Ben and Cy stay in the group from its safety card");

  // 2. Ben isn't an admin: no control to rename the group, and the server refuses him.
  await B.goto(`${groupUrl}/info`);
  await member(B, ADA).waitFor({ timeout: T });
  log((await B.getByRole("button", { name: "Edit group name" }).count()) === 0, "a member who isn't an admin gets no control to rename the group");
  log((await B.getByText("Group permissions", { exact: true }).count()) === 0, "a member who isn't an admin doesn't see Group permissions");
  const refusedName = await rawCommit(B, { type: "groupInfo", chatId: groupId, patch: { name: "Hijacked" }, message: null });
  log(refusedName.includes("Only admins can edit this group"), "the server refuses a member's rename", refusedName.slice(0, 100).replace(/\s+/g, " "));
  await B.reload();
  await member(B, ADA).waitFor({ timeout: T });
  // The name is decrypted once the page has loaded, so wait for it to show before counting.
  const named = await infoPanel(B).getByRole("heading", { name: GROUP }).first().waitFor({ timeout: T }).then(() => true, () => false);
  log(named && (await infoPanel(B).getByRole("heading", { name: GROUP }).count()) === 1 && (await B.getByText("Hijacked").count()) === 0, "after the refused rename and a reload, the name is unchanged");
  await shot(B, "1-ben-member-info.png");

  // 3. Ada makes Ben an admin, with a confirmation. Ben's screen gets the admin's controls live.
  await A.goto(`${groupUrl}/info`);
  await member(A, BEN).waitFor({ timeout: T });
  await member(A, BEN).click();
  await A.getByRole("menuitem", { name: "Make group admin", exact: true }).waitFor({ timeout: T });
  await shot(A, "2-ada-member-menu.png");
  await A.getByRole("menuitem", { name: "Make group admin", exact: true }).click();
  const confirmAdmin = A.getByRole("alertdialog", { name: `Make ${BEN.name.split(" ")[0]} a group admin?` });
  await confirmAdmin.waitFor({ timeout: T });
  await shot(A, "3-ada-confirm-admin.png");
  await confirmAdmin.getByRole("button", { name: "Make admin", exact: true }).click();
  await check("Ada's member list labels Ben as an admin", A.getByRole("button", { name: `${BEN.name}, admin` }).waitFor({ timeout: T }));
  await check("Ben gets the rename control live once he's an admin", B.getByRole("button", { name: "Edit group name" }).waitFor({ timeout: T }));
  await C.goto(`${groupUrl}/info`);
  await check("Cy sees the Admin label on Ben", C.getByRole("button", { name: `${BEN.name}, admin` }).waitFor({ timeout: T }));
  await C.getByRole("button", { name: `${BEN.name}, admin` }).scrollIntoViewIfNeeded();
  await shot(C, "4-cy-phone-group-members.png");

  // 4. Ben renames the group. Everyone gets the new name and the line saying who did it.
  await B.getByRole("button", { name: "Edit group name" }).click();
  const nameSheet = B.getByRole("dialog", { name: "Group name" });
  await nameSheet.getByLabel("Group name").fill(RENAMED);
  await shot(B, "5-ben-rename-sheet.png");
  await nameSheet.getByRole("button", { name: "Save", exact: true }).click();
  await A.goto(groupUrl);
  await C.goto(groupUrl);
  // The group is encrypted (made from the New group screen), so its lines don't name it (encrypt-group.mjs).
  const line = "Ben changed the group name";
  await check("Ada sees the line saying Ben renamed the group", thread(A).getByText(line, { exact: true }).waitFor({ timeout: T }));
  await check("Cy sees the same line", thread(C).getByText(line, { exact: true }).waitFor({ timeout: T }));
  await check("Ada's chat header shows the new name", A.locator("button[data-chat-header]").getByText(RENAMED, { exact: true }).waitFor({ timeout: T }));
  await B.goto(groupUrl);
  await check("Ben's own copy reads “You changed the group name”", thread(B).getByText("You changed the group name", { exact: true }).waitFor({ timeout: T }));
  await check("Ben's copy says Ada made him an admin", thread(B).getByText("Ada made you an admin", { exact: true }).waitFor({ timeout: T }));

  // 5. Ada sets Send messages to Only admins. Cy can't write (bar and server); Ada and Ben still can.
  await A.goto(`${groupUrl}/info`);
  await A.getByText("Group permissions", { exact: true }).click();
  const rules = A.getByRole("dialog", { name: "Group permissions" });
  await rules.getByRole("radiogroup", { name: "Send messages" }).getByRole("radio", { name: "Only admins" }).click();
  await check("the permission reads back as Only admins", rules.getByRole("radiogroup", { name: "Send messages" }).getByRole("radio", { name: "Only admins", checked: true }).waitFor({ timeout: T }));
  await shot(A, "6-ada-permissions.png");
  await A.keyboard.press("Escape");
  await check("Cy sees the line about the new rule", thread(C).getByText("Ada changed this group's settings to allow only admins to send messages to this group", { exact: true }).waitFor({ timeout: T }));
  await check("Cy's composer turns into “Only admins can send messages”", C.getByText("Only admins can send messages", { exact: true }).waitFor({ timeout: T }));
  log((await composer(C).count()) === 0, "Cy has no message box while only admins can send");
  await shot(C, "7-cy-phone-admins-only.png");
  const refusedSend = await rawCommit(C, {
    type: "insert",
    bumpUnread: false,
    message: { id: `e2e-${R}`, chatId: groupId, senderId: "x", kind: "text", body: "sneaky", meta: {}, replyToId: null, forwarded: false, createdAt: Date.now(), ticks: "sending", starred: false, deleted: false, edited: false, reactions: {} },
  });
  log(refusedSend.includes("Only admins can send messages"), "the server refuses Cy's message", refusedSend.slice(0, 100).replace(/\s+/g, " "));
  await A.goto(groupUrl);
  await send(A, `Admins only ${R}`);
  await check("an admin still sends, and Cy gets it", thread(C).getByText(`Admins only ${R}`).waitFor({ timeout: T }));
  await B.goto(groupUrl);
  await composer(B).waitFor({ timeout: T }).catch(() => {});
  log((await composer(B).count()) === 1, "Ben, an admin, still has the message box");
  await C.reload();
  await check("after a reload Cy still can't write", C.getByText("Only admins can send messages", { exact: true }).waitFor({ timeout: T }));

  // 6. A group keeps at least one admin. Ada dismisses Ben; the server refuses Ada dismissing herself.
  await A.goto(`${groupUrl}/info`);
  await memberAction(A, BEN, "Dismiss as admin", "Dismiss as admin");
  await check("Ben is no longer labelled an admin", A.getByRole("button", { name: BEN.name, exact: true }).waitFor({ timeout: T }));
  await B.goto(`${groupUrl}/info`);
  await member(B, ADA).waitFor({ timeout: T });
  // The rename control goes when the device takes the dismissal from the server, so wait for it to leave.
  await B.getByRole("button", { name: "Edit group name" }).waitFor({ state: "detached", timeout: T }).catch(() => {});
  log((await B.getByRole("button", { name: "Edit group name" }).count()) === 0, "dismissed, Ben loses the rename control");

  // 7. A broadcast list to Ben and Cy. Each gets it in a separate one-to-one chat with Ada.
  await A.goto(`${BASE}/chats`);
  await A.locator("aside").getByRole("button", { name: "More", exact: true }).first().click();
  await A.getByRole("menuitem", { name: "New broadcast list", exact: true }).click();
  await A.waitForURL("**/new/broadcast", { timeout: T });
  for (const who of [BEN, CY]) await A.getByRole("checkbox", { name: new RegExp(who.name) }).click();
  await A.getByText("2 of 256 selected", { exact: true }).waitFor({ timeout: T });
  await shot(A, "8-ada-new-broadcast.png");
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByLabel("List name").fill(LIST);
  await shot(A, "8b-ada-name-broadcast.png");
  await A.getByRole("button", { name: "Create broadcast list" }).click();
  await A.waitForURL(/\/chats\/bl_[^/?]+$/, { timeout: T });
  const listId = idOf(A);
  const listThread = A.locator("section[aria-label^='Broadcast list']").first();
  await composer(A).fill(`Broadcast hello ${R}`);
  await A.getByRole("button", { name: "Send", exact: true }).click();
  await listThread.getByText(`Broadcast hello ${R}`).waitFor({ timeout: T });
  log(true, "Ada makes a broadcast list and sends to it");
  await check("the list shows under Broadcast lists in Ada's chat list", A.locator("aside section[aria-labelledby='broadcast-lists']").getByText(LIST, { exact: true }).waitFor({ timeout: T }));

  // Ben and Cy each find a one-to-one chat with Ada holding the message.
  const openFromList = async (page, text) => {
    await page.goto(`${BASE}/chats`);
    const row = page.locator("aside a[href^='/chats/d_']").filter({ hasText: text }).first();
    await row.waitFor({ timeout: T });
    const href = await row.getAttribute("href");
    await row.click();
    await page.waitForURL(`**${href}`, { timeout: T });
    return href.split("/").pop();
  };
  const benDm = await openFromList(B, `Broadcast hello ${R}`);
  const cyDm = await openFromList(C, `Broadcast hello ${R}`);
  log(benDm !== cyDm && benDm.startsWith("d_") && cyDm.startsWith("d_"), "the broadcast made two separate one-to-one chats", `${benDm} / ${cyDm}`);
  // Ada's own id is the one both chats share. She is the group's only admin now, so she can't step down.
  const ids = (dm) => dm.match(/u_[0-9a-f-]+/g) ?? [];
  const adaId = ids(benDm).find((id) => ids(cyDm).includes(id));
  const lastAdmin = await rawCommit(A, { type: "admin", chatId: groupId, userId: adaId, value: false, message: null });
  log(lastAdmin.includes("A group needs at least one admin"), "the server refuses dismissing the last admin", lastAdmin.slice(0, 90).replace(/\s+/g, " "));
  await check("Ben's chat is a one-to-one chat with Ada", B.locator("button[data-chat-header]").getByText(ADA.name, { exact: true }).waitFor({ timeout: T }));
  await check("Cy's chat is a one-to-one chat with Ada", C.locator("button[data-chat-header]").getByText(ADA.name, { exact: true }).waitFor({ timeout: T }));
  // Whole word only: a plain "Cy" also matches inside words like "privacy" and "policy".
  log((await thread(B).getByText(new RegExp(`\\b${CY.name.split(" ")[0]}\\b`)).count()) === 0, "Ben's chat shows nothing of Cy");
  log((await thread(C).getByText(BEN.name.split(" ")[0]).count()) === 0, "Cy's chat shows nothing of Ben");
  await B.goto(`${BASE}/chats/${benDm}/info`);
  await B.getByText(`@${ADA.handle}`, { exact: true }).waitFor({ timeout: T });
  log((await B.getByText(CY.name).count()) === 0 && (await B.getByText(LIST).count()) === 0, "Ben's contact info has no trace of the list or Cy");
  await shot(C, "9-cy-phone-broadcast-received.png");

  // A photo and a voice message go to the list too. The editor offers no view once for a list.
  const png = await A.evaluate(() => {
    const c = document.createElement("canvas");
    c.width = 800;
    c.height = 600;
    const g = c.getContext("2d");
    g.fillStyle = "#2c6e8f";
    g.fillRect(0, 0, 800, 600);
    g.fillStyle = "#f2c14e";
    g.fillRect(200, 150, 400, 300);
    return c.toDataURL("image/png").split(",")[1];
  });
  await A.getByRole("button", { name: "Attach" }).click();
  const chooser = A.waitForEvent("filechooser", { timeout: T });
  await A.getByRole("button", { name: "Gallery", exact: true }).click();
  await (await chooser).setFiles({ name: "broadcast.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
  // A photo waits in the message box; a tap on it opens the editor.
  await A.locator("[data-tray-id] button").first().click({ timeout: 15000 });
  await A.getByRole("button", { name: "Send photo" }).waitFor({ timeout: T });
  log((await A.getByRole("dialog", { name: "Edit photo" }).getByRole("button", { name: "View once" }).count()) === 0, "the photo editor offers no view once for a broadcast list");
  await A.getByRole("button", { name: "Send photo" }).click();
  await A.getByLabel("Record a voice message", { exact: true }).click();
  await A.waitForTimeout(1300);
  await A.getByLabel("Send voice message", { exact: true }).click();
  await B.goto(`${BASE}/chats/${benDm}`);
  await check("Ben gets the broadcast photo in his chat with Ada", thread(B).locator("div[id^='m-'] img").first().waitFor({ timeout: T }));
  await check("Ben gets the broadcast voice message", thread(B).getByLabel("Play voice message").first().waitFor({ timeout: T }));
  await check("Cy gets the photo too", thread(C).locator("div[id^='m-'] img").first().waitFor({ timeout: T }));
  await check("Ada's list thread shows all three, with ticks", listThread.getByLabel(/^(Sent|Delivered|Read)$/).nth(2).waitFor({ timeout: T }));
  await shot(A, "10-ada-broadcast-thread.png");
  // The same on a phone: the list's thread, and the chat list with its Broadcast lists section.
  await A.setViewportSize({ width: 390, height: 844 });
  await shot(A, "10b-ada-phone-broadcast-thread.png");
  await A.goto(`${BASE}/chats`);
  await A.locator("aside section[aria-labelledby='broadcast-lists']").scrollIntoViewIfNeeded();
  await shot(A, "10c-ada-phone-chat-list.png");
  await A.setViewportSize({ width: 1280, height: 820 });
  await A.goto(`${BASE}/chats/${listId}`);
  await listThread.getByText(`Broadcast hello ${R}`).waitFor({ timeout: T });
  const refusedKind = await rawCommit(A, {
    type: "broadcastMessage",
    listId,
    message: { id: `poll-${R}`, chatId: listId, senderId: "x", kind: "poll", body: "", meta: { question: "?", options: [] }, replyToId: null, forwarded: false, createdAt: Date.now(), ticks: "sending", starred: false, deleted: false, edited: false, reactions: {} },
  });
  log(refusedKind.includes("Broadcast lists can send text, photos and voice messages"), "a poll to a broadcast list is refused with a clear message", refusedKind.slice(0, 100).replace(/\s+/g, " "));

  // Message info on the broadcast lists each recipient.
  await listThread.getByText(`Broadcast hello ${R}`).click({ button: "right" });
  await A.getByRole("menu").last().waitFor({ timeout: 5000 }).catch(() => {});
  if (!(await A.getByRole("menuitem", { name: "Message info", exact: true }).isVisible().catch(() => false))) await A.getByRole("menuitem", { name: "More", exact: true }).click().catch(() => {});
  await A.getByRole("menuitem", { name: "Message info", exact: true }).click();
  const info = A.getByRole("dialog", { name: "Message info" });
  await check("Message info lists both recipients", Promise.all([info.getByText(BEN.name, { exact: true }).waitFor({ timeout: T }), info.getByText(CY.name, { exact: true }).waitFor({ timeout: T })]));
  await shot(A, "11-ada-broadcast-info.png");
  await A.keyboard.press("Escape");

  // Edit recipients: Cy comes off the list, and the next message only reaches Ben.
  await A.goto(`${BASE}/chats/${listId}/info`);
  await A.getByRole("button", { name: "Edit recipients" }).click();
  const editSheet = A.getByRole("dialog", { name: "Edit recipients" });
  await editSheet.getByRole("checkbox", { name: new RegExp(CY.name) }).click();
  await shot(A, "12a-ada-edit-recipients.png");
  await editSheet.getByRole("button", { name: "Save", exact: true }).click();
  await check("the list now has one recipient", A.locator("section[aria-label='Broadcast list info']").getByText("Broadcast list · 1 recipient", { exact: true }).waitFor({ timeout: T }));
  await shot(A, "12-ada-broadcast-list-info.png");
  await A.goto(`${BASE}/chats/${listId}`);
  await composer(A).fill(`Only Ben now ${R}`);
  await A.getByRole("button", { name: "Send", exact: true }).click();
  await check("Ben gets the message sent after the edit", thread(B).getByText(`Only Ben now ${R}`).waitFor({ timeout: T }));
  await C.waitForTimeout(1200);
  log((await C.getByText(`Only Ben now ${R}`).count()) === 0, "Cy, taken off the list, doesn't get it");
  await A.reload();
  await check("after a reload the list keeps its thread", A.locator("section[aria-label^='Broadcast list']").first().getByText(`Only Ben now ${R}`).waitFor({ timeout: T }));

  // 8. Ada leaves while she's the only admin. Ben, in the group longest after her, becomes its admin.
  await A.goto(`${groupUrl}/info`);
  await A.getByText("Exit group", { exact: true }).click();
  const exitSheet = A.getByRole("dialog", { name: "Exit this group?" }).or(A.getByRole("alertdialog", { name: "Exit this group?" }));
  await check("the exit confirmation says Ben will become an admin", exitSheet.getByText(/so Ben will become one/).waitFor({ timeout: T }));
  await exitSheet.getByRole("button", { name: "Exit group", exact: true }).click();
  await B.goto(groupUrl);
  await check("Ben's copy says he's now an admin", thread(B).getByText("You’re now an admin", { exact: true }).waitFor({ timeout: T }));
  await C.goto(`${groupUrl}/info`);
  await check("Cy sees Ben labelled as the admin", C.getByRole("button", { name: `${BEN.name}, admin` }).waitFor({ timeout: T }));
  log((await C.getByRole("button", { name: new RegExp(ADA.name) }).count()) === 0, "Ada is no longer in Cy's member list");
  await B.goto(`${groupUrl}/info`);
  await check("Ben now has Group permissions", B.getByText("Group permissions", { exact: true }).waitFor({ timeout: T }));

  // 9. Ben's privacy: nobody can add him to groups. A new group takes Cy and names Ben as refused.
  await B.goto(`${BASE}/settings/privacy`);
  // The privacy choices are rows that open their own sheet of radio choices.
  await B.getByRole("button", { name: /^Who can add you to groups/ }).first().click();
  await B.getByRole("menu", { name: "Who can add you to groups", exact: true }).getByRole("menuitemradio", { name: /^Nobody/ }).click();
  await B.keyboard.press("Escape");
  await B.waitForTimeout(600);
  await shot(B, "13-ben-privacy-groups.png");
  const second = `Second group ${R}`;
  await newGroup(A, second, [BEN, CY]);
  const refusedSheet = A.getByRole("dialog", { name: "Couldn’t add Ben" });
  await check("the result names Ben, refused by his privacy setting", refusedSheet.getByText(`${BEN.name} can’t be added because of their privacy settings.`, { exact: false }).waitFor({ timeout: T }));
  await shot(A, "14-ada-refused.png");
  await refusedSheet.getByRole("button", { name: "Send invite link" }).click();
  await A.waitForURL(/\/chats\/g_[^/?]+$/, { timeout: T });
  const secondId = idOf(A);
  await check("Cy, who allows it, is in the new group", C.goto(`${BASE}/chats`).then(() => C.locator("aside").getByText(second, { exact: true }).first().waitFor({ timeout: T })));
  await B.goto(`${BASE}/chats/${benDm}`);
  await check("Ben gets a private invite link from Ada instead", thread(B).getByText(/Follow this link to join my Parley group/).first().waitFor({ timeout: T }));
  log((await B.locator(`aside a[href="/chats/${secondId}"]`).count()) === 0, "Ben is not in the new group");
  await A.goto(`${BASE}/chats/${secondId}/info`);
  await A.getByRole("button", { name: "Add people" }).click();
  const addSheet = A.getByRole("dialog", { name: "Add people" });
  await addSheet.getByRole("textbox").fill(BEN.handle);
  await addSheet.getByRole("button", { name: new RegExp(BEN.name) }).first().click();
  // A group asks first, with Share recent messages (left at None here).
  await A.getByRole("dialog", { name: `Add ${BEN.name.split(" ")[0]}?` }).getByRole("button", { name: "Add", exact: true }).click();
  await check("Add people names Ben as refused too", A.getByRole("dialog", { name: "Couldn’t add Ben" }).waitFor({ timeout: T }));
  await A.keyboard.press("Escape");
  await B.reload();
  await B.goto(`${BASE}/settings/privacy`);
  await B.getByRole("button", { name: /^Who can add you to groups/ }).first().click();
  await check(
    "Ben's choice reads back as Nobody after a reload",
    B.getByRole("menu", { name: "Who can add you to groups", exact: true }).getByRole("menuitemradio", { name: /^Nobody/, checked: true }).waitFor({ timeout: T }),
  );
  await B.keyboard.press("Escape");

  // 10. A chat open on screen counts nothing as unread, however many messages arrive.
  await B.goto(`${BASE}/chats/${benDm}`);
  await composer(B).waitFor({ timeout: T });
  const adaDm = benDm;
  await A.goto(`${BASE}/chats/${adaDm}`);
  let stuck = 0;
  for (let i = 1; i <= 3; i++) {
    await send(A, `Unread check ${i} ${R}`);
    await thread(B).getByText(`Unread check ${i} ${R}`).waitFor({ timeout: T });
    await B.waitForTimeout(700);
    stuck = Math.max(stuck, await unreadIn(B, adaDm).count());
  }
  log(stuck === 0, "messages arriving in an open chat leave its unread count at zero", `badges seen: ${stuck}`);
  await shot(B, "15-ben-open-chat-no-unread.png");
  await B.goto(`${BASE}/chats`);
  await B.locator(`aside a[href="/chats/${adaDm}"]`).waitFor({ timeout: T });
  await B.waitForTimeout(500);
  log((await unreadIn(B, adaDm).count()) === 0, "after a reload the chat still has no unread count");

  // 11. Deleting the list removes it from Ada's chats, and it stays gone after a reload.
  await A.goto(`${BASE}/chats/${listId}/info`);
  await A.getByText("Delete broadcast list", { exact: true }).click();
  await A.getByRole("alertdialog", { name: `Delete “${LIST}”?` }).getByRole("button", { name: "Delete list", exact: true }).click();
  await A.waitForURL("**/chats", { timeout: T });
  await A.reload();
  await A.locator("aside").getByText(second, { exact: true }).first().waitFor({ timeout: T });
  // The sidebar can still show the list from the device's copy until the server's state reaches it, so wait for it to leave.
  await A.locator("aside").getByText(LIST, { exact: true }).first().waitFor({ state: "detached", timeout: T }).catch(() => {});
  log((await A.locator("aside").getByText(LIST, { exact: true }).count()) === 0, "a deleted broadcast list is gone after a reload");
  log((await A.locator(`aside a[href="/chats/${adaDm}"]`).count()) === 1, "the one-to-one chats it made stay");
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
  await C.screenshot({ path: path.join(OUT, "fail-c.png") }).catch(() => {});
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 4).join(" | "));
  await browser.close();
  if (failed) process.exitCode = 1;
}
