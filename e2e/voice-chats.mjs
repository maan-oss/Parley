// A group's voice chat, as WhatsApp's. Ada starts one from the group's call button (Voice chat): it rings nobody, and it
// docks at the foot of the chat ("Waiting for others to join"). Ben opens the group: the dock says Ada is in it, with
// Join. He joins without leaving the chat, they hear each other (the ring round whoever speaks lights up), and he can still
// write in the chat. Cy, on a phone, joins with Listen: no microphone is opened, and he shows as muted. Ben goes to his chat
// list: the bar there says Voice chat and takes him back. Ben mutes, and Ada sees it. Then, past WhatsApp's: Cy and Ben raise
// hands and line up 1 and 2; Ada, the group's admin, sees Cy next to speak and invites him; he's asked (never unmuted for him),
// and Unmute opens his microphone and puts his hand down; Ada lowers Ben's hand from his card, and mutes Cy again straight
// after he unmutes, which the others' limits wouldn't allow; captions are offered only with on-device recognition. Ada
// leaves; it goes on for Ben and Cy. Once they leave it ends, and the chat has a line saying so, with how many joined.
// Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "voice-chats");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Voice", handle: `adv${R}`, pw: "voice-pass-1" };
const BEN = { name: "Ben Voice", handle: `bnv${R}`, pw: "voice-pass-2" };
const CY = { name: "Cy Voice", handle: `cyv${R}`, pw: "voice-pass-3" };
const GROUP = `Hangout ${R}`;
const T = 30000;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
async function check(label, fn) {
  try {
    await fn();
    log(true, label);
  } catch (err) {
    log(false, label, err.message.split("\n")[0]);
  }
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
  await page.waitForURL("**/setup**", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

const desk = { viewport: { width: 1280, height: 820 } };
const phone = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const ctxs = [await browser.newContext(desk), await browser.newContext(desk), await browser.newContext(phone)];
// Counts the microphones a page opens, so joining to listen can be shown to open none.
await ctxs[2].addInitScript(() => {
  const devices = navigator.mediaDevices;
  if (!devices?.getUserMedia) return;
  const open = devices.getUserMedia.bind(devices);
  devices.getUserMedia = async (constraints) => {
    const stream = await open(constraints);
    window.__parleyMicTracks = (window.__parleyMicTracks ?? 0) + stream.getAudioTracks().length;
    return stream;
  };
});
const [A, B, C] = await Promise.all(ctxs.map((c) => c.newPage()));
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) }).catch(() => {});
const dock = (page) => page.getByRole("region", { name: "Voice chat in this group" });
const speakers = (page) => dock(page).locator("[data-speaker]");
const speaker = (page, name) => speakers(page).filter({ hasText: name });
// Someone other than this person is heard: the ring round their picture lights up.
const hears = (page) => page.waitForFunction(() => [...document.querySelectorAll("[data-voice-chat] [data-speaker]")].slice(1).some((el) => el.hasAttribute("data-speaking")), null, { timeout: T });

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CY);

  await A.goto(`${BASE}/new/group`);
  for (const who of [BEN, CY]) {
    await A.getByPlaceholder("Search people").fill(who.handle);
    await A.getByText(who.name, { exact: false }).first().click();
  }
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(GROUP);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = new URL(A.url()).pathname.split("/").pop();
  // Ada isn't Ben's or Cy's contact, so the group opens on its safety card for each of them until they choose Stay.
  for (const p of [B, C]) {
    await p.goto(`${BASE}/chats/${chatId}`);
    await p.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click();
    await p.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  }
  await B.goto(`${BASE}/chats`);

  await check("Ada starts a voice chat from the call button: it docks in the chat and rings nobody", async () => {
    // The group's other ways to call are in the header's … menu, under Call options.
    await A.locator("header").getByRole("button", { name: "More options", exact: true }).last().click();
    await A.getByRole("menuitem", { name: "Call options", exact: true }).click();
    await A.getByRole("menuitem", { name: "Voice chat", exact: true }).click();
    await dock(A).waitFor({ timeout: T });
    await dock(A).getByText("Waiting for others to join", { exact: true }).waitFor({ timeout: T });
    if (!/\/chats\//.test(A.url())) throw new Error(`Ada left the chat: ${A.url()}`);
    await B.waitForTimeout(2500);
    if ((await B.getByRole("dialog", { name: /Incoming group/ }).count()) > 0) throw new Error("it rang for Ben");
    await A.waitForTimeout(400);
    await shot(A, "1-ada-started");
  });

  await check("Ben opens the group: the dock says Ada is in it, with Join", async () => {
    await B.goto(`${BASE}/chats/${chatId}`);
    await dock(B).getByText("Ada is in it", { exact: true }).waitFor({ timeout: T });
    await dock(B).getByRole("button", { name: "Join the voice chat", exact: true }).waitFor({ timeout: T });
    if ((await B.locator("button").filter({ hasText: "Group call in progress" }).count()) > 0) throw new Error("shown as a group call too");
    await B.waitForTimeout(400);
    await shot(B, "2-ben-sees-dock");
  });

  await check("Ben joins in the chat; they hear each other", async () => {
    await dock(B).getByRole("button", { name: "Join the voice chat", exact: true }).click();
    await dock(B).getByRole("button", { name: "Leave", exact: true }).waitFor({ timeout: T });
    if (!/\/chats\//.test(B.url())) throw new Error(`Ben left the chat: ${B.url()}`);
    await speakers(A).nth(1).waitFor({ timeout: T });
    await speakers(B).nth(1).waitFor({ timeout: T });
    await hears(A);
    await hears(B);
    await A.waitForTimeout(500);
    await shot(A, "3-ada-with-ben");
  });

  await check("in the voice chat, Ben still writes in the chat", async () => {
    const box = B.getByRole("textbox", { name: /Message/ }).first();
    await box.fill("Can you hear me?");
    await box.press("Enter");
    await A.locator("[data-voice-chat]").waitFor({ timeout: T });
    await A.getByText("Can you hear me?").first().waitFor({ timeout: T });
  });

  await check("Cy, on a phone, sees Ada and Ben in it and joins to listen: his microphone stays closed, and he shows as muted", async () => {
    await C.goto(`${BASE}/chats/${chatId}`);
    await dock(C).getByText("Ada and Ben are in it", { exact: true }).waitFor({ timeout: T });
    await C.waitForTimeout(400);
    await shot(C, "4-cy-phone-dock");
    await dock(C).getByRole("button", { name: "Listen to the voice chat, with your microphone off", exact: true }).click();
    await speakers(C).nth(2).waitFor({ timeout: T });
    await speakers(A).nth(2).waitFor({ timeout: T });
    await hears(C);
    await dock(C).locator("[data-voice-status]").getByText("Listening · your microphone is off", { exact: true }).waitFor({ timeout: T });
    // No microphone was opened at all: the page holds no live audio track of its own.
    const micOpen = await C.evaluate(() => (window.__parleyMicTracks ?? 0) > 0);
    if (micOpen) throw new Error("a microphone was opened");
    await speaker(A, "Cy").getByRole("img", { name: "Muted" }).waitFor({ timeout: T });
    await C.waitForTimeout(600);
    await shot(C, "5-cy-phone-listening");
  });

  await check("away from the chat, Ben's bar says Voice chat and leads back to it", async () => {
    // Inside the app (a page load would leave the voice chat, as closing Parley does). On a computer the rail's Chats keeps the
    // open chat open (shell.tsx, Rail), so Calls is the way away from it.
    await B.getByRole("link", { name: /^Calls/ }).first().click();
    await B.waitForURL(/\/calls$/, { timeout: T });
    const bar = B.getByRole("region", { name: "Ongoing group call" });
    await bar.getByText("Voice chat", { exact: true }).waitFor({ timeout: T });
    await shot(B, "6-ben-bar");
    await bar.getByRole("button", { name: /Return to group call/ }).first().click();
    await B.waitForURL(new RegExp(`/chats/${chatId}`), { timeout: T });
    await dock(B).getByRole("button", { name: "Leave", exact: true }).waitFor({ timeout: T });
  });

  await check("Ben mutes; Ada sees him muted", async () => {
    await dock(B).getByRole("button", { name: "Mute", exact: true }).click();
    await dock(A).locator("[data-speaker]").filter({ hasText: "Ben" }).getByRole("img", { name: "Muted" }).waitFor({ timeout: T });
  });

  await check("Cy then Ben raise hands: they line up 1 and 2 in the order they went up, for everyone", async () => {
    await dock(C).getByRole("button", { name: "Raise hand", exact: true }).click();
    await speaker(A, "Cy").locator('[data-hand="1"]').waitFor({ timeout: T });
    await dock(B).getByRole("button", { name: "Raise hand", exact: true }).click();
    await speaker(A, "Ben").locator('[data-hand="2"]').waitFor({ timeout: T });
    await speaker(C, "Ben").locator('[data-hand="2"]').waitFor({ timeout: T });
    await speaker(A, "Cy").getByRole("img", { name: "Hand raised, number 1 in line" }).waitFor({ timeout: T });
    // Raised hands come first: Cy is right after Ada's own picture.
    const second = await speakers(A).nth(1).getAttribute("data-speaker");
    const cyFirst = await speaker(A, "Cy").getAttribute("data-speaker");
    if (second !== cyFirst) throw new Error("Cy isn't first after Ada");
  });

  await check("Ada, the group's admin, sees Cy next to speak with Invite to speak; Ben, not an admin, doesn't", async () => {
    const next = dock(A).locator("[data-next-to-speak]");
    await next.getByText(CY.name, { exact: true }).waitFor({ timeout: T });
    await next.getByRole("button", { name: "Invite Cy to speak", exact: true }).waitFor({ timeout: T });
    if ((await dock(B).locator("[data-next-to-speak]").count()) > 0) throw new Error("Ben sees Next to speak");
    await A.waitForTimeout(400);
    await shot(A, "6a-ada-next-to-speak");
  });

  await check("Ada invites Cy: he's asked, not unmuted for him; Unmute opens his microphone and puts his hand down", async () => {
    await dock(A).locator("[data-next-to-speak]").getByRole("button", { name: "Invite Cy to speak", exact: true }).click();
    const ask = dock(C).locator("[data-speak-ask]");
    await ask.getByText("Ada invites you to speak", { exact: true }).waitFor({ timeout: T });
    await speaker(A, "Cy").getByRole("img", { name: "Muted" }).waitFor({ timeout: T });
    await C.waitForTimeout(400);
    await shot(C, "6b-cy-asked-phone");
    await ask.getByRole("button", { name: "Unmute", exact: true }).click();
    await dock(C).locator("[data-voice-status]").getByText("Listening · your microphone is off", { exact: true }).waitFor({ state: "detached", timeout: T });
    await speaker(A, "Cy").getByRole("img", { name: "Muted" }).waitFor({ state: "detached", timeout: T });
    await speaker(A, "Cy").locator("[data-hand]").waitFor({ state: "detached", timeout: T });
    // Ben is next now, and moves up to 1.
    await speaker(A, "Ben").locator('[data-hand="1"]').waitFor({ timeout: T });
    await dock(A).locator("[data-next-to-speak]").getByText(BEN.name, { exact: true }).waitFor({ timeout: T });
  });

  await check("Ada puts Ben's hand down from his card, and Ben is told", async () => {
    await speaker(A, "Ben").getByRole("button", { name: "Ben Voice: what you can do", exact: true }).click();
    const card = A.getByRole("dialog", { name: BEN.name });
    await card.waitFor({ timeout: T });
    await A.waitForTimeout(300);
    await shot(A, "6c-ada-ben-card");
    await card.getByRole("button", { name: "Lower Ben’s hand", exact: true }).click();
    await B.getByText("Ada lowered your hand", { exact: true }).first().waitFor({ timeout: T });
    await speaker(A, "Ben").locator("[data-hand]").waitFor({ state: "detached", timeout: T });
    await dock(A).locator("[data-next-to-speak]").waitFor({ state: "detached", timeout: T });
  });

  await check("as an admin, Ada can mute Cy again straight after he unmutes, which the others' half-minute wait would stop", async () => {
    for (let round = 0; round < 2; round++) {
      await speaker(A, "Cy").getByRole("button", { name: "Cy Voice: what you can do", exact: true }).click();
      const card = A.getByRole("dialog", { name: CY.name });
      await card.getByRole("button", { name: "Mute Cy", exact: true }).click();
      await C.getByText("Ada muted you", { exact: true }).first().waitFor({ timeout: T });
      await speaker(A, "Cy").getByRole("img", { name: "Muted" }).waitFor({ timeout: T });
      await dock(C).getByRole("button", { name: "Unmute", exact: true }).click();
      await speaker(A, "Cy").getByRole("img", { name: "Muted" }).waitFor({ state: "detached", timeout: T });
    }
  });

  await check("live captions are offered only where the browser recognizes speech on the device", async () => {
    // The app asks the browser about on-device speech only where that is safe: a headless browser (or a WebView) answers
    // with a crash, so there captions are not offered (components/parley/transcript.ts, canAskOnDevice). The test follows the same rule.
    const local = await A.evaluate(() => {
      const R = window.SpeechRecognition ?? window.webkitSpeechRecognition;
      if (!(!!R && typeof R.available === "function" && typeof R.install === "function" && "processLocally" in R.prototype)) return false;
      const native = /\[native code\]/.test(Function.prototype.toString.call(R.available));
      return !native || !/HeadlessChrome|; wv\)/.test(navigator.userAgent);
    });
    const toggle = dock(A).getByRole("button", { name: "Turn on live captions", exact: true });
    const shown = (await toggle.count()) > 0;
    if (shown !== local) throw new Error(`captions ${shown ? "offered" : "not offered"} with on-device recognition ${local ? "there" : "missing"}`);
    if (local) {
      await toggle.click();
      // Either the panel opens, or the language can't be done on this device and the person is told.
      await Promise.race([
        dock(A).locator("[data-captions]").waitFor({ timeout: T }),
        A.getByText("Live captions aren’t available in your language on this device.", { exact: true }).waitFor({ timeout: T }),
      ]);
    }
  });

  await check("Ada leaves; it goes on for Ben and Cy, and she can join again", async () => {
    await dock(A).getByRole("button", { name: "Leave", exact: true }).click();
    await dock(A).getByText("Ben and Cy are in it", { exact: true }).waitFor({ timeout: T });
    await dock(A).getByRole("button", { name: "Join the voice chat", exact: true }).waitFor({ timeout: T });
    await speakers(B).nth(2).waitFor({ state: "detached", timeout: T });
  });

  await check("once Ben and Cy leave it ends, and the chat says so, with how many joined", async () => {
    await dock(B).getByRole("button", { name: "Leave", exact: true }).click();
    await dock(C).getByRole("button", { name: "Leave", exact: true }).click();
    await dock(A).waitFor({ state: "detached", timeout: T });
    await A.getByText("Voice chat ended", { exact: true }).waitFor({ timeout: T });
    await A.locator("[data-call-row]").filter({ hasText: "3 joined" }).waitFor({ timeout: T });
    await A.waitForTimeout(400);
    await shot(A, "7-ended-line");
  });

  log(errors.length === 0, "no page errors", errors.slice(0, 4).join(" | "));
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
} finally {
  for (const [n, p] of [["a", A], ["b", B], ["c", C]]) await shot(p, `end-${n}`);
  await browser.close();
  if (failed) process.exitCode = 1;
}
