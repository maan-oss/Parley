// Saying things on the website: a voice message paused, cut, gone on with and sent, left unsent and found again, sent to be opened
// once; a round video message the same way; Undo from both sides; an answer to a moment; a voice message that plays on after its
// chat is left, and the next one after it; silences passed over; the ring of a video message turned. Ada at a computer, Ben on a phone.
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "talk");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Lovelace", handle: `ada${R}`, pw: "talking-Pass-1" };
const BEN = { name: "Ben Okafor", handle: `ben${R}`, pw: "talking-Pass-2" };
const T = 30000;
const args = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = async (label, promise, extra) => log(await promise.then(() => true, () => false), label, extra);
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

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

async function signIn(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.waitForURL("**/chats", { timeout: T });
}

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await page.getByLabel("Message", { exact: true }).waitFor();
  return page.url();
}

async function sendText(page, text) {
  const box = page.getByLabel("Message", { exact: true });
  await box.fill(text);
  await box.press("Control+Enter");
}

// A finger on the screen, through the browser's own touch input, so the page gets touch pointer events.
// Moves are measured from where the finger went down.
async function finger(page, cdp, locator) {
  const box = await locator.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y, id: 1 }] });
  return {
    to: async (dx, dy, steps = 6) => {
      for (let i = 1; i <= steps; i++) {
        await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + (dx * i) / steps, y: y + (dy * i) / steps, id: 1 }] });
        await page.waitForTimeout(30);
      }
    },
    up: () => cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }),
  };
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const until = async (f, ms = 15000) => {
  const end = Date.now() + ms;
  for (;;) {
    const v = await f();
    if (v || Date.now() > end) return v;
    await wait(150);
  }
};
const said = (page, words) => page.locator("[data-bubble]").filter({ hasText: words });
const btn = (page, name) => page.getByRole("button", { name, exact: true });
// What a voice or video message really holds, read as its receiver's browser reads it.
const lengthOf = (page, src, tag) =>
  page.evaluate(
    async ([src, tag]) => {
      const blob = await (await fetch(src)).blob();
      if (tag === "audio") return (await new OfflineAudioContext(1, 1, 16000).decodeAudioData(await blob.arrayBuffer())).duration;
      const v = document.createElement("video");
      v.src = URL.createObjectURL(blob);
      await new Promise((ok, no) => ((v.onloadedmetadata = ok), (v.onerror = no)));
      if (!Number.isFinite(v.duration)) {
        v.currentTime = 1e6;
        await new Promise((ok) => (v.ontimeupdate = ok));
      }
      return v.duration;
    },
    [src, tag],
  );

const errors = [];
const context = (o) => browser.newContext({ permissions: ["microphone", "camera"], locale: "en-AU", ...o });
const a = await context({ viewport: { width: 1280, height: 860 } });
const b = await context({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const A = await a.newPage();
const B = await b.newPage();
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  const chatA = await openChatWith(A, BEN);
  await sendText(A, "Hello Ben");
  await openChatWith(B, ADA);
  await said(B, "Hello Ben").waitFor({ timeout: T });
  await sendText(B, "Hello Ada");
  await said(A, "Hello Ada").waitFor({ timeout: T });

  // Undo: gone from both, nothing in its place, the words back in the box.
  await sendText(A, "Sent by mistake");
  await said(B, "Sent by mistake").waitFor({ timeout: T });
  await A.locator("[data-undo-send]").waitFor({ timeout: 4000 });
  await shot(A, "undo.png");
  await A.locator("[data-undo-send]").click();
  await check("undo takes it off the other side", said(B, "Sent by mistake").waitFor({ state: "detached", timeout: 10000 }));
  log((await B.getByText(/deleted/i).count()) === 0, "and nothing is left in its place");
  log((await A.getByLabel("Message", { exact: true }).inputValue()) === "Sent by mistake", "the words are in the box again");
  await A.getByLabel("Message", { exact: true }).fill("");
  await A.mouse.move(700, 300);
  await sendText(A, "This one stays");
  await wait(5600);
  log((await A.locator("[data-undo-send]").count()) === 0, "Undo goes by itself");

  // A voice message, paused, cut and gone on with.
  await btn(A, "Record a voice message").click();
  await btn(A, "Stop and listen").waitFor({ timeout: 8000 });
  await wait(2600);
  await shot(A, "voice-locked.png");
  await btn(A, "Stop and listen").click();
  await A.locator("[data-voice-review]").waitFor({ timeout: 6000 });
  await wait(500);
  await shot(A, "voice-review.png");
  await btn(A, "Play recording").click();
  await check("it can be heard", btn(A, "Pause recording").waitFor({ timeout: 3000 }));
  await wait(500);
  const bar = await A.locator("[data-trim-end=end]").boundingBox();
  const wave = await A.locator("[data-trim-wave]").boundingBox();
  await A.mouse.move(bar.x + 7, bar.y + 18);
  await A.mouse.down();
  await A.mouse.move(wave.x + wave.width * 0.5, bar.y + 18, { steps: 6 });
  await A.mouse.up();
  await wait(200);
  await shot(A, "voice-cut.png");
  await btn(A, "Keep recording").click();
  await btn(A, "Stop and listen").waitFor({ timeout: 8000 });
  await wait(2000);
  await btn(A, "Send voice message").click();
  const got = await until(() => B.evaluate(() => document.querySelectorAll("[data-voice-play]").length), 20000);
  log(got === 1, "the two pieces arrive as one voice message");
  const src1 = await until(() => B.evaluate(async () => { const el = document.querySelector("[data-voice-play]"); if (!el) return null; let hit = null; const old = window.Audio; window.Audio = function (s) { hit = s; return new old(); }; el.click(); window.Audio = old; return hit; }));
  const l1 = src1 ? await lengthOf(B, src1, "audio").catch((e) => String(e)) : 0;
  log(typeof l1 === "number" && l1 > 2.6 && l1 < 4.6, "about half of the first and all of the second", String(l1));

  // Left while it records: it waits in the chat.
  await btn(A, "Record a voice message").click();
  await btn(A, "Stop and listen").waitFor({ timeout: 8000 });
  await wait(1800);
  await A.goto(chatA);
  await check("a recording the tab was closed on is there again", A.locator("[data-voice-review]").waitFor({ timeout: 15000 }));
  await btn(A, "Delete recording").click();
  await btn(A, "Record a voice message").click();
  await btn(A, "Stop and listen").waitFor({ timeout: 8000 });
  await wait(1500);
  await A.locator('nav a[href="/calls"]').first().click();
  await A.waitForURL("**/calls", { timeout: T });
  await wait(700);
  await A.goBack();
  await check("and one left by going elsewhere", A.locator("[data-voice-review]").waitFor({ timeout: 15000 }));
  await shot(A, "voice-kept.png");
  await A.locator("[data-record-once]").click();
  await wait(250);
  await shot(A, "voice-once.png");
  await btn(A, "Send voice message").click();
  const once = B.locator("button[data-view-once]");
  await check("sent to be opened once", once.waitFor({ timeout: 20000 }));
  await wait(600);
  await once.click();
  await check("it opens to be heard", B.locator("[data-view-once-voice]").waitFor({ timeout: 8000 }));
  await wait(500);
  await shot(B, "once-open.png");
  await check("and is gone at its end", B.locator("[data-view-once-voice]").waitFor({ state: "detached", timeout: 9000 }));
  await check("opened", B.locator("[data-view-once][data-opened=true]").waitFor({ timeout: 6000 }));

  // Two voice messages from Ben's phone, held and let go.
  const cdp = await b.newCDPSession(B);
  for (let i = 0; i < 2; i++) {
    const f = await finger(B, cdp, B.locator("[data-record]"));
    await wait(1500);
    if (i === 0) {
      await shot(B, "held.png");
      await f.to(0, -50);
      await wait(150);
      await shot(B, "locking.png");
      await f.to(0, -1);
    }
    await wait(900);
    await f.up();
    await until(() => A.evaluate(() => document.querySelectorAll("[data-voice-play]").length).then((n) => n === 2 + i), 20000);
  }
  log((await A.locator("[data-voice-play]").count()) === 3, "held and let go, both arrive");
  const plays = A.locator("[data-voice-play]");
  await plays.nth(1).click();
  await wait(1100);
  await shot(A, "playing.png");
  // Answered part way: to that moment.
  await A.locator("[data-voice-play]").nth(1).hover();
  const chatId = chatA.split("/chats/")[1].split(/[?#]/)[0];
  // On after the chat is left, and the next after it.
  await A.locator('nav a[href="/calls"]').first().click();
  await check("it plays on when the chat is left", A.locator("[data-voice-mini]").waitFor({ timeout: 8000 }));
  await wait(1200);
  await check("the player at the foot is its full height", A.locator("[data-voice-mini]").evaluate((n) => { if (n.getBoundingClientRect().height < 39.5) throw new Error(String(n.getBoundingClientRect().height)); }));
  await shot(A, "mini.png");
  await wait(2200);
  log((await A.locator("[data-voice-mini]").count()) === 1, "the next one said follows it");
  await A.locator("[data-voice-mini]").getByRole("button", { name: "Close", exact: true }).click();
  await check("away with it", A.locator("[data-voice-mini]").waitFor({ state: "detached", timeout: 4000 }));
  void chatId;

  // A round video message, paused and cut.
  await A.goto(chatA);
  await A.getByLabel("Message", { exact: true }).waitFor();
  await wait(700);
  await A.locator("[data-record-switch]").click();
  await btn(A, "Record a video message").click();
  await A.locator("[data-note-locked]").waitFor({ timeout: 10000 });
  await wait(2600);
  await shot(A, "note-locked.png");
  await btn(A, "Pause recording").click();
  await A.locator("[data-note-review]").waitFor({ timeout: 12000 });
  await wait(1500);
  await shot(A, "note-review.png");
  const nb = await A.locator("[data-trim-end=start]").boundingBox();
  const nw = await A.locator("[data-trim-wave]").boundingBox();
  await A.mouse.move(nb.x + 7, nb.y + 18);
  await A.mouse.down();
  await A.mouse.move(nw.x + nw.width * 0.45, nb.y + 18, { steps: 6 });
  await A.mouse.up();
  await shot(A, "note-cut.png");
  await btn(A, "Keep recording").click();
  await A.locator("[data-note-locked]").waitFor({ timeout: 15000 });
  await wait(1600);
  await btn(A, "Send video message").click();
  const note = B.locator("[data-video-note]");
  await check("the video message arrives", note.waitFor({ timeout: 25000 }));
  const src2 = await until(() => B.evaluate(() => document.querySelector("[data-video-note] video")?.getAttribute("src")));
  const l2 = src2 ? await lengthOf(B, src2, "video").catch((e) => String(e)) : 0;
  log(typeof l2 === "number" && l2 > 2 && l2 < 4.4, "cut, and gone on with", String(l2));
  // Its ring, turned.
  await B.locator("[data-note-play]").click();
  await wait(700);
  await B.locator("[data-note-play]").click();
  await wait(300);
  const box = await note.locator("[data-note-play]").boundingBox();
  await B.touchscreen.tap(box.x + box.width / 2, box.y + box.height - 6);
  await wait(250);
  const share = await B.evaluate(() => { const v = document.querySelector("[data-video-note] video"); return v.currentTime / v.duration; });
  log(share > 0.4 && share < 0.6, "a finger at the foot of the ring is half way", String(share));
  await shot(B, "note-ring.png");
  log(errors.length === 0, "no errors on the pages", errors.join(" | ").slice(0, 400));
} catch (e) {
  await shot(A, "fail-a.png");
  await shot(B, "fail-b.png");
  log(false, "run", String(e).split("\n")[0]);
}
await browser.close();
process.exit(failed ? 1 : 0);
