// The small things in a call that WhatsApp has, across four people and then two. In a group voice call: someone's mute
// shows on their tile for the others, a raised hand shows on the tile with a line at the top, a reaction floats over the
// sender's tile, tapping someone's tile mutes them or pins them large, joins and leaves show as lines at the top, and the
// list of people rings someone in the group who turned the call down. In a one-to-one call: the call is turned down with
// a quick message that reaches the caller's chat, the other person turning their camera on in a voice call asks whether
// to switch to video, the other person's mute shows, and a reaction floats up. Screenshots go to OUT; PHONE=1 runs it at
// a phone's size.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "call-extras");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Extra", handle: `ada${R}`, pw: "extra-pass-1" };
const BEN = { name: "Ben Extra", handle: `ben${R}`, pw: "extra-pass-2" };
const CY = { name: "Cy Extra", handle: `cy${R}`, pw: "extra-pass-3" };
const DEE = { name: "Dee Extra", handle: `dee${R}`, pw: "extra-pass-4" };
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
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("tab", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// Opens the call's ••• menu and picks one of its items (a reaction is an item too).
async function fromMenu(page, name) {
  await page.mouse.move(200, 200);
  await page.getByRole("button", { name: "More options", exact: true }).click();
  await page.getByRole("menuitem", { name, exact: true }).click();
}

const tile = (page, name) => page.locator(`[data-peer="${name}"]`);
const muteMark = (page, name) => page.locator(`[data-peer="${name}"] [aria-label="Muted"]`);

const VP = process.env.PHONE ? { width: 390, height: 844 } : { width: 1280, height: 820 };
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

  // Ada starts a voice call. Ben and Cy answer; Dee turns it down.
  await A.getByRole("button", { name: "Voice call", exact: true }).click();
  await A.waitForURL(/\/group-call\//, { timeout: T });
  for (const p of [B, C]) {
    const ring = p.getByRole("dialog", { name: "Incoming group call" });
    await ring.waitFor({ timeout: T });
    await ring.getByRole("button", { name: "Accept", exact: true }).click();
    await p.waitForURL(/\/group-call\//, { timeout: T });
  }
  await check("Ada sees a line at the top when Cy joins", A.getByText("Cy joined", { exact: true }).waitFor({ timeout: T }));
  const deeRing = D.getByRole("dialog", { name: "Incoming group call" });
  await deeRing.waitFor({ timeout: T });
  await deeRing.getByRole("button", { name: "Decline", exact: true }).click();
  await deeRing.waitFor({ state: "detached", timeout: T });
  await tile(A, "Ben").waitFor({ timeout: T });
  await tile(A, "Cy").waitFor({ timeout: T });
  await tile(B, "Cy").waitFor({ timeout: T });
  log(true, "Ada, Ben and Cy are in a group voice call, and Dee turned it down");

  // Ben mutes himself: the others see it on his tile, and it goes when he unmutes.
  await B.getByRole("button", { name: "Mute", exact: true }).click();
  await check("Ben's mute shows on his tile for Ada and Cy", Promise.all([muteMark(A, "Ben").waitFor({ timeout: T }), muteMark(C, "Ben").waitFor({ timeout: T })]));
  await B.getByRole("button", { name: "Unmute", exact: true }).click();
  await check("and goes when he unmutes", muteMark(A, "Ben").waitFor({ state: "detached", timeout: T }));

  // Cy raises a hand from the ••• menu: a hand on his tile for everyone, and a line at the top.
  await fromMenu(C, "Raise hand");
  await check("Cy's raised hand shows on his tile for Ada", A.locator('[data-peer="Cy"][data-hand]').waitFor({ timeout: T }));
  await check("with “Cy raised a hand” at the top", A.getByText("Cy raised a hand", { exact: true }).waitFor({ timeout: T }));
  await check("and on Cy's own tile", C.locator("[data-peer][data-hand]").first().waitFor({ timeout: T }));
  await shot(A, "1-group-hand-and-notice");

  // Ada sends a thumbs up: it floats over her tile on Ben's screen, and over her own.
  await A.mouse.move(200, 200);
  await A.getByRole("button", { name: "More options", exact: true }).click();
  await A.getByRole("group", { name: "Reactions" }).waitFor({ timeout: T });
  await shot(A, "2-group-menu-reactions");
  await A.getByRole("menuitem", { name: "Send 👍", exact: true }).click();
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

  // Ada opens the list of people in the call and rings Dee, who turned the call down.
  await A.getByRole("button", { name: "Participants", exact: true }).click();
  const people = A.getByRole("dialog", { name: "Participants" });
  await people.waitFor({ timeout: T });
  await check("the list of people says how many are in the call", people.getByText("3 in this call", { exact: true }).waitFor({ timeout: T }));
  await check("and lists Dee among the group's others", people.getByText("Others in the group", { exact: true }).waitFor({ timeout: T }));
  await shot(A, "7-group-participants");
  await people.getByRole("button", { name: `Ring ${DEE.name}`, exact: true }).click();
  await check("“Ringing…” shows beside Dee", people.getByText("Ringing…", { exact: true }).waitFor({ timeout: T }));
  const ringAgain = D.getByRole("dialog", { name: "Incoming group call" });
  await check("Dee's phone rings again", ringAgain.waitFor({ timeout: T }));
  await A.keyboard.press("Escape");
  await people.waitFor({ state: "detached", timeout: T });
  await ringAgain.getByRole("button", { name: "Accept", exact: true }).click();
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
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name, username or phone").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const directUrl = A.url();
  await B.goto(`${BASE}/chats`);

  // Ada rings Ben, who turns it down with a quick message. It reaches Ada's chat with him.
  await A.getByRole("button", { name: "Voice call", exact: true }).click();
  await A.waitForURL(/\/call\//, { timeout: T });
  const incoming = B.getByRole("dialog", { name: "Incoming call" });
  await incoming.waitFor({ timeout: T });
  await incoming.getByRole("button", { name: "Reply with a message", exact: true }).click();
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
  await A.getByRole("button", { name: "Voice call", exact: true }).click();
  await A.waitForURL(/\/call\//, { timeout: T });
  const again = B.getByRole("dialog", { name: "Incoming call" });
  await again.waitFor({ timeout: T });
  await again.getByRole("button", { name: "Accept", exact: true }).click();
  await B.waitForURL(/\/call\//, { timeout: T });
  await A.getByText(/^\d+:\d\d$/).first().waitFor({ timeout: T });
  await B.getByRole("button", { name: "Turn camera on", exact: true }).click();
  await check("Ben turns his camera on, and Ada is asked “Ben switched to video”", A.getByText("Ben switched to video", { exact: true }).waitFor({ timeout: T }));
  await shot(A, "10-switch-prompt");
  await A.getByRole("button", { name: "Switch", exact: true }).click();
  await check("Ada switches, and her camera comes on", A.getByRole("button", { name: "Turn camera off", exact: true }).waitFor({ timeout: T }));
  await check("and the question goes", A.getByText("Ben switched to video", { exact: true }).waitFor({ state: "detached", timeout: T }));

  // Ada mutes: Ben sees it. Then she sends a heart, which floats up both screens.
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

  await A.mouse.move(200, 200);
  await A.getByRole("button", { name: "End call", exact: true }).first().click();
  await B.getByText("Call ended", { exact: false }).first().waitFor({ timeout: T }).catch(() => {});
  log(true, "the call ends");
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  for (const [n, p] of [["a", A], ["b", B], ["c", C], ["d", D]]) await p.screenshot({ path: path.join(OUT, `fail-${n}.png`) }).catch(() => {});
  process.exitCode = 1;
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 6).join(" | "));
  await browser.close();
}
