// WhatsApp's calling, across four people and then two. A group voice call started with Select people (Dee left out isn't
// rung); someone's mute shows on their tile; a raised hand shows on the tile with a line; the More sheet holds the
// reactions, noise cancellation and the connection's quality; a reaction floats over the sender's tile; tapping a tile mutes
// (with WhatsApp's wait after an unmute) or pins; Add people rings someone in; joins and leaves show as lines. One to one:
// turning a call down with a quick message that reaches the caller's chat; the ask to switch to video; the other person's
// mute, reaction and raised hand; call waiting ("In another call" for the caller, Decline for the person on a call); adding
// someone to a one-to-one call, which moves it to a room of its own; and "No answer" with Record voice message (and Record
// video message after a video call).
// Screenshots go to OUT; PHONE=1 runs it at a phone's size.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "call-extras");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Extra", handle: `ada${R}`, pw: "extra-Pass-1" };
const BEN = { name: "Ben Extra", handle: `ben${R}`, pw: "extra-Pass-2" };
const CY = { name: "Cy Extra", handle: `cy${R}`, pw: "extra-Pass-3" };
const DEE = { name: "Dee Extra", handle: `dee${R}`, pw: "extra-Pass-4" };
const GROUP = `Extras ${R}`;
const T = 30000;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
const log = (ok, label, extra = "") => {
  if (!ok) process.exitCode = 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const shot = async (page, name) => {
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
};
// A step that must happen within the time: PASS or FAIL with the reason, and the run goes on. A failure saves a
// picture of every screen.
let failures = 0;
const check = async (label, promise) => {
  try {
    await promise;
    log(true, label);
    return true;
  } catch (err) {
    log(false, label, err.message.split("\n")[0]);
    failures += 1;
    for (const [n, p] of Object.entries(pages)) await p.screenshot({ path: path.join(OUT, `fail-${failures}-${n}.png`) }).catch(() => {});
    return false;
  }
};
const pages = {};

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

// Picks something from the call's ••• (More): a reaction, Raise hand, Send message. On a computer a group call has Raise
// hand as a key on the island itself; a one-to-one call, and a phone, have it in the More sheet.
async function fromMenu(page, name) {
  await page.mouse.move(200, 200);
  if (!PHONE && /hand$/.test(name)) {
    const key = page.getByRole("button", { name, exact: true });
    if (await key.count()) return key.first().click();
  }
  await page.getByRole("button", { name: "More options", exact: true }).click();
  await page.getByRole("dialog", { name: "More options", exact: true }).getByRole("button", { name, exact: true }).click();
}

// Opens a chat with someone from New chat, and returns its address.
async function chatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  return page.url();
}

const tile = (page, name) => page.locator(`[data-peer="${name}"]`);
const muteMark = (page, name) => page.locator(`[data-peer="${name}"] [aria-label="Muted"]`);

const PHONE = !!process.env.PHONE;
const VP = PHONE ? { width: 390, height: 844 } : { width: 1280, height: 820 };
const ctxs = await Promise.all([1, 2, 3, 4].map(() => browser.newContext({ viewport: VP, deviceScaleFactor: process.env.PHONE ? 2 : 1 })));
const [A, B, C, D] = await Promise.all(ctxs.map((c) => c.newPage()));
Object.assign(pages, { a: A, b: B, c: C, d: D });
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C], ["D", D]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  for (const [p, who] of [[A, ADA], [B, BEN], [C, CY], [D, DEE]]) await signUp(p, who);

  // Ada makes a group with the other three.
  await A.goto(`${BASE}/new/group`);
  for (const who of [BEN, CY, DEE]) {
    await A.getByPlaceholder("Search people").fill(who.handle);
    await A.getByText(who.name, { exact: false }).first().click();
  }
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(GROUP);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  // Ada isn't the others' contact, so the group opens on its safety card for each and stays quiet (no ring) until they
  // choose Stay.
  const groupUrl = A.url();
  for (const p of [B, C, D]) {
    await p.goto(groupUrl);
    await p.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click();
    await p.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  }

  // Ada starts a voice call with Select people: everyone starts picked, she unpicks Dee. Ben and Cy are rung and join;
  // Dee isn't rung.
  // The group's ways to call are all in the header's Call key.
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await shot(A, "0-group-call-menu");
  await A.getByRole("menuitem", { name: "Select people", exact: true }).click();
  const select = A.getByRole("dialog", { name: "Select people" });
  await select.waitFor({ timeout: T });
  await check("Select people starts with everyone picked", select.getByText("3 of 3 selected", { exact: true }).waitFor({ timeout: T }));
  await select.getByRole("checkbox", { name: DEE.name }).click();
  await shot(A, "0b-select-people");
  await select.getByRole("button", { name: "Voice", exact: true }).click();
  await A.waitForURL(/\/group-call\//, { timeout: T });
  // The line is up for under four seconds, so it is waited for from before Cy can press Join.
  const cyJoined = A.getByText("Cy joined", { exact: true }).waitFor({ timeout: T * 2 });
  cyJoined.catch(() => {});
  for (const p of [B, C]) {
    const ring = p.getByRole("dialog", { name: "Incoming group call" });
    await ring.waitFor({ timeout: T });
    await ring.getByRole("button", { name: "Join", exact: true }).click();
    await p.waitForURL(/\/group-call\//, { timeout: T });
  }
  await check("Ada sees a line at the top when Cy joins", cyJoined);
  await tile(A, "Ben").waitFor({ timeout: T });
  await tile(A, "Cy").waitFor({ timeout: T });
  await tile(B, "Cy").waitFor({ timeout: T });
  log((await D.getByRole("dialog", { name: "Incoming group call" }).count()) === 0, "Ada, Ben and Cy are in a group voice call, and Dee, not picked, wasn't rung");

  // Ben mutes himself: the others see it on his tile, and it goes when he unmutes.
  await B.getByRole("button", { name: "Mute", exact: true }).click();
  await check("Ben's mute shows on his tile for Ada and Cy", Promise.all([muteMark(A, "Ben").waitFor({ timeout: T }), muteMark(C, "Ben").waitFor({ timeout: T })]));
  await B.getByRole("button", { name: "Unmute", exact: true }).click();
  await check("and goes when he unmutes", muteMark(A, "Ben").waitFor({ state: "detached", timeout: T }));

  // Cy raises a hand: a hand on his tile for everyone, and a line saying so.
  await fromMenu(C, "Raise hand");
  await check("Cy's raised hand shows on his tile for Ada", A.locator('[data-peer="Cy"][data-hand]').waitFor({ timeout: T }));
  await check("with “Cy raised a hand”", A.getByText("Cy raised a hand", { exact: true }).waitFor({ timeout: T }));
  await check("and on Cy's own tile", C.locator("[data-peer][data-hand]").first().waitFor({ timeout: T }));
  await shot(A, "1-group-hand-and-notice");

  // The More sheet, as WhatsApp's: "End-to-end encrypted", the reactions, noise cancellation and the connection's quality.
  // Ada sends a thumbs up from it: it floats over her tile on Ben's screen, and over her own.
  await A.mouse.move(200, 200);
  await A.getByRole("button", { name: "More options", exact: true }).click();
  const more = A.getByRole("dialog", { name: "More options", exact: true });
  await check("the More sheet holds the reactions", more.getByRole("group", { name: "Reactions" }).waitFor({ timeout: T }));
  await check("and noise cancellation, on", more.getByRole("switch", { name: "Noise cancellation" }).and(A.locator('[aria-checked="true"]')).waitFor({ timeout: T }));
  await check("and how good the connection is", more.getByText(/^(Good|Fair|Poor) connection$/).waitFor({ timeout: T }));
  await shot(A, "2-group-more");
  await more.getByRole("button", { name: "Send 👍", exact: true }).click();
  await check("Ada's 👍 floats over her tile for Ben", tile(B, "Ada").locator(".call-float", { hasText: "👍" }).waitFor({ timeout: T }));
  await check("and over her own tile", A.locator("[data-peer] .call-float", { hasText: "👍" }).first().waitFor({ timeout: T }));
  await shot(B, "3-group-reaction");

  // Ada taps Ben's tile and mutes him: Ben's microphone goes off, and he's told who did it.
  await tile(A, "Ben").click();
  const benSheet = A.getByRole("dialog", { name: BEN.name });
  await benSheet.waitFor({ timeout: T });
  await shot(A, "4-group-tile-sheet");
  await benSheet.getByRole("button", { name: "Mute Ben", exact: true }).click();
  await check("Ada mutes Ben from his tile, and his microphone goes off", B.getByRole("button", { name: "Unmute", exact: true }).waitFor({ timeout: T }));
  await check("Ben is told “Ada muted you”", B.getByText("Ada muted you", { exact: true }).waitFor({ timeout: T }));
  await check("and Ben's tile shows him muted for Cy", muteMark(C, "Ben").waitFor({ timeout: T }));
  await shot(B, "5-group-muted-you");
  // Within half a minute of Ben unmuting, nobody can mute him again (WhatsApp's rule).
  await B.getByRole("button", { name: "Unmute", exact: true }).click();
  await muteMark(A, "Ben").waitFor({ state: "detached", timeout: T });
  await tile(A, "Ben").click();
  await check("right after Ben unmutes, Mute Ben waits", A.getByRole("dialog", { name: BEN.name }).getByRole("button", { name: /^Mute Ben/ }).and(A.locator("[disabled]")).waitFor({ timeout: T }));
  await A.keyboard.press("Escape");

  // Ada pins Cy: his tile takes the big space.
  await tile(A, "Cy").click();
  await A.getByRole("dialog", { name: CY.name }).getByRole("button", { name: "Pin", exact: true }).click();
  await A.waitForTimeout(500);
  const cyBox = await tile(A, "Cy").boundingBox();
  const benBox = await tile(A, "Ben").boundingBox();
  log(!!cyBox && !!benBox && cyBox.width * cyBox.height > 3 * benBox.width * benBox.height, "Ada pins Cy, and his tile takes the big space", JSON.stringify({ cy: cyBox && Math.round(cyBox.width), ben: benBox && Math.round(benBox.width) }));
  await shot(A, "6-group-pinned");
  await tile(A, "Cy").click();
  await A.getByRole("dialog", { name: CY.name }).getByRole("button", { name: "Unpin", exact: true }).click();

  // Ada opens the list of people in the call, then Add people, and rings Dee in.
  await A.getByRole("button", { name: "Participants", exact: true }).click();
  const people = A.getByRole("dialog", { name: "Participants" });
  await people.waitFor({ timeout: T });
  await check("the list of people says how many are in the call", people.getByText("3 in this call", { exact: true }).waitFor({ timeout: T }));
  await check("and lists Dee among the group's others, with Ring", people.getByRole("button", { name: `Ring ${DEE.name}`, exact: true }).waitFor({ timeout: T }));
  await shot(A, "7-group-participants");
  await people.getByRole("button", { name: "Add people", exact: true }).click();
  const add = A.getByRole("dialog", { name: "Add people" });
  await add.waitFor({ timeout: T });
  await add.getByRole("checkbox", { name: DEE.name }).click();
  await shot(A, "7b-add-people");
  await add.getByRole("button", { name: "Add to call", exact: true }).click();
  const deeRing = D.getByRole("dialog", { name: "Incoming group call" });
  await check("Dee is rung", deeRing.waitFor({ timeout: T }));
  await check("and her ring shows who's in the call", deeRing.getByText("3 in this call", { exact: true }).waitFor({ timeout: T }));
  await shot(D, "7c-group-ring");
  await deeRing.getByRole("button", { name: "Join", exact: true }).click();
  await D.waitForURL(/\/group-call\//, { timeout: T });
  await check("Dee joins, and Ada sees “Dee joined”", A.getByText("Dee joined", { exact: true }).waitFor({ timeout: T }));
  await check("with Dee's tile on Ada's screen", tile(A, "Dee").waitFor({ timeout: T }));

  // Ben leaves: the others see a line saying so.
  await B.getByRole("button", { name: "Leave call", exact: true }).click();
  await check("Ben leaves, and Ada sees “Ben left”", A.getByText("Ben left", { exact: true }).waitFor({ timeout: T }));
  await shot(A, "8-group-left");
  for (const p of [C, D, A]) await p.getByRole("button", { name: "Leave call", exact: true }).click().catch(() => {});
  await A.waitForTimeout(1500);

  // ----- One to one -----
  const directUrl = await chatWith(A, BEN);
  await B.goto(`${BASE}/chats`);

  // Ada rings Ben, who turns it down with a quick message (a phone's Message key, or the computer card's link). It reaches
  // Ada's chat with him.
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Voice call", exact: true }).click();
  await A.waitForURL(/\/call\//, { timeout: T });
  const incoming = B.getByRole("dialog", { name: "Incoming call" });
  await incoming.waitFor({ timeout: T });
  await shot(B, "9a-ring");
  await incoming.getByRole("button", { name: PHONE ? "Message" : "Reply with a message", exact: true }).click();
  // A phone shows the replies in a sheet; a computer, inside the ring card.
  const replies = B.locator('[role="dialog"][aria-label="Reply with a message"], [role="group"][aria-label="Reply with a message"]');
  await replies.waitFor({ timeout: T });
  await shot(B, "9-reply-sheet");
  await replies.getByRole("button", { name: "Can’t talk now. What’s up?", exact: true }).click();
  await check("Ben is told the message went", B.getByText("Message sent to Ada", { exact: true }).waitFor({ timeout: T }));
  await check("Ada's call stops ringing", A.getByText("Declined", { exact: true }).first().waitFor({ timeout: T }));
  await A.goto(directUrl);
  await check("and Ben's quick reply is in Ada's chat with him", A.getByText("Can’t talk now. What’s up?").locator("visible=true").first().waitFor({ timeout: T }));

  // Ada rings again and Ben answers. He turns his camera on; Ada is asked whether to switch to video too, and does.
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Voice call", exact: true }).click();
  await A.waitForURL(/\/call\//, { timeout: T });
  const again = B.getByRole("dialog", { name: "Incoming call" });
  await again.waitFor({ timeout: T });
  await again.getByRole("button", { name: "Accept", exact: true }).click();
  await B.waitForURL(/\/call\//, { timeout: T });
  await A.getByText(/^\d+:\d\d$/).first().waitFor({ timeout: T });
  await shot(A, "9b-voice-call");
  await B.getByRole("button", { name: "Turn camera on", exact: true }).click();
  await check("Ben turns his camera on, and Ada is asked “Ben switched to video”", A.getByText("Ben switched to video", { exact: true }).waitFor({ timeout: T }));
  await shot(A, "10-switch-prompt");
  await A.getByRole("button", { name: "Switch", exact: true }).click();
  await check("Ada switches, and her camera comes on", A.getByRole("button", { name: "Turn camera off", exact: true }).waitFor({ timeout: T }));
  await check("and the question goes", A.getByText("Ben switched to video", { exact: true }).waitFor({ state: "detached", timeout: T }));

  // Ada mutes: Ben sees it. Then she sends a heart, which floats up both screens, and Ben raises his hand.
  await A.mouse.move(200, 200);
  await A.getByRole("button", { name: "Mute", exact: true }).click();
  await B.mouse.move(200, 200);
  await check("Ada's mute shows on Ben's screen", B.locator('[aria-label="Muted"]').first().waitFor({ timeout: T }));
  await A.getByRole("button", { name: "Unmute", exact: true }).click();
  await check("and goes when she unmutes", B.locator('[aria-label="Muted"]').first().waitFor({ state: "detached", timeout: T }));
  await fromMenu(A, "Send ❤️");
  await check("Ada's ❤️ floats up Ben's screen", B.locator(".call-float", { hasText: "❤️" }).first().waitFor({ timeout: T }));
  await check("and her own", A.locator(".call-float", { hasText: "❤️" }).first().waitFor({ timeout: T }));
  await shot(B, "11-direct-reaction");
  await fromMenu(B, "Raise hand");
  await check("Ben raises his hand, and Ada sees it", A.getByRole("img", { name: "Ben raised a hand" }).waitFor({ timeout: T }));
  await shot(A, "11b-direct-hand");

  // Call waiting: Cy calls Ben while he's on with Ada. Cy sees "In another call"; Ben gets a card and turns it down, and
  // his call with Ada goes on.
  await chatWith(C, BEN);
  await C.getByRole("button", { name: "Call", exact: true }).click();
  await C.getByRole("menuitem", { name: "Voice call", exact: true }).click();
  await C.waitForURL(/\/call\//, { timeout: T });
  await check("Cy's call says Ben is “In another call”", C.getByText("In another call", { exact: true }).waitFor({ timeout: T }));
  const waiting = B.getByRole("dialog", { name: "Incoming call" });
  await check("Ben gets the call waiting", waiting.getByText("Answering ends the call you’re on.", { exact: true }).waitFor({ timeout: T }));
  await shot(B, "12-call-waiting");
  await waiting.getByRole("button", { name: "Decline", exact: true }).click();
  await check("Ben declines it, and Cy's call ends", C.getByText("Declined", { exact: true }).first().waitFor({ timeout: T }));
  await check("while Ben's call with Ada goes on", B.getByRole("button", { name: "End call", exact: true }).waitFor({ timeout: T }));
  await C.getByRole("button", { name: "Done", exact: true }).click().catch(() => {});

  // Ada adds Cy to the call: it becomes a group call in a room of its own, Ben moves there with her, and Cy is rung in.
  await A.mouse.move(200, 200);
  await A.getByRole("button", { name: "Add people", exact: true }).click();
  const addCy = A.getByRole("dialog", { name: "Add people" });
  await addCy.waitFor({ timeout: T });
  await addCy.getByRole("checkbox", { name: CY.name }).click();
  await addCy.getByRole("button", { name: "Add to call", exact: true }).click();
  await check("Ada's call moves to a room of its own", A.waitForURL(/\/call-room\//, { timeout: T }));
  await check("and Ben's moves with it", B.waitForURL(/\/call-room\//, { timeout: T }));
  const cyRing = C.getByRole("dialog", { name: "Incoming group call" });
  await check("Cy is rung", cyRing.waitFor({ timeout: T }));
  await cyRing.getByRole("button", { name: "Join", exact: true }).click();
  await check("Cy joins the room", C.waitForURL(/\/call-room\//, { timeout: T }));
  await check("and Ada sees Ben and Cy in it", Promise.all([tile(A, "Ben").waitFor({ timeout: T }), tile(A, "Cy").waitFor({ timeout: T })]));
  await shot(A, "13-added-to-call");
  // Each leaves, and the call is over for them before they go on (leaving is a request a page change would cut off).
  for (const p of [A, B, C]) {
    await p.getByRole("button", { name: "Leave call", exact: true }).click().catch(() => {});
    await p.getByRole("button", { name: "Done", exact: true }).waitFor({ timeout: T }).catch(() => {});
  }

  // Nobody answers: Ada calls Dee, who doesn't pick up. After the ring runs out, Ada sees WhatsApp's "No answer" with
  // Record voice message, which opens the chat with the microphone recording.
  await chatWith(A, DEE);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Voice call", exact: true }).click();
  await A.waitForURL(/\/call\//, { timeout: T });
  await check("Dee's call rings out to “No answer”", A.getByText("No answer", { exact: true }).first().waitFor({ timeout: 70_000 }));
  await shot(A, "14-no-answer");
  await A.getByRole("button", { name: "Record voice message", exact: true }).click();
  await check("Record voice message opens the chat, recording", A.getByRole("timer", { name: "Recording…" }).waitFor({ timeout: T }));
  await shot(A, "15-recording");
  await A.getByRole("button", { name: "Cancel recording", exact: true }).click().catch(() => {});

  // After a video call nobody answers, it's Record video message: the chat opens recording a round video message.
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Video call", exact: true }).click();
  await A.waitForURL(/\/call\//, { timeout: T });
  // Waits for the call screen's own key: as the call screen opens, the chat it opened over (which has "No answer" calls in
  // it) is still drawn under it for a moment.
  await A.getByRole("button", { name: "Record video message", exact: true }).waitFor({ timeout: 70_000 });
  await A.getByRole("button", { name: "Record video message", exact: true }).click();
  await check("after a video call, Record video message opens the chat recording a video message", A.locator("[data-note-stage=locked]").waitFor({ timeout: T }));
  await shot(A, "16-recording-video");
  await A.getByRole("button", { name: "Cancel recording", exact: true }).click().catch(() => {});
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  for (const [n, p] of [["a", A], ["b", B], ["c", C], ["d", D]]) await p.screenshot({ path: path.join(OUT, `fail-${n}.png`) }).catch(() => {});
  process.exitCode = 1;
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 6).join(" | "));
  await browser.close();
}
