// The composer, across a computer (Ada) and a phone (Ben): "recording audio…" on the other side while someone
// records, holding the microphone on a phone (slide to cancel, slide up to lock, listen, send), one click to
// record on a computer, a refused microphone explained, a message sent offline waiting with its clock under
// the connection bar and going by itself once the connection is back, an upload's progress and Cancel on the
// bubble, and the emoji panel's Escape, outside click and remembered tab. Screenshots go to OUT.
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "composer");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Lovelace", handle: `ada${R}`, pw: "composer-pass-1" };
const BEN = { name: "Ben Okafor", handle: `ben${R}`, pw: "composer-pass-2" };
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
  await page.getByLabel("First name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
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

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 }, permissions: ["microphone"] });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, permissions: ["microphone"] });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const cdpB = await ctxB.newCDPSession(B);
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => !/Failed to fetch/.test(e.message) && errors.push(`${n}: ${e.message}`));
const voiceNotes = () => A.locator("[data-bubble]").getByLabel("Play voice message").count();

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  const chatA = await openChatWith(A, BEN);
  await openChatWith(B, ADA);
  await A.locator("[data-chat-header]").waitFor({ timeout: T });
  await sendText(A, "Hi Ben");
  await B.locator("[data-bubble]").filter({ hasText: "Hi Ben" }).waitFor({ timeout: T });

  // ----- 1. Recording on a computer: one click starts, Ben sees "recording audio", Stop, listen, send -----
  await A.getByLabel("Record a voice message", { exact: true }).click();
  const benSees = B.locator("[data-activity=recording]");
  await check("Ben's header says recording audio while Ada records", benSees.waitFor({ timeout: 8000 }));
  log(/recording audio/.test(await benSees.innerText().catch(() => "")), "it reads “recording audio”");
  await shot(B, "1-b-recording-audio.png");
  await A.waitForTimeout(1200);
  await shot(A, "1-a-recording.png");
  await A.getByRole("button", { name: "Stop and listen", exact: true }).click();
  await check("Stop leaves the recording to listen to", A.locator("[data-voice-review]").waitFor({ timeout: 5000 }));
  await check("Ben's header goes back once Ada stops", benSees.waitFor({ state: "detached", timeout: 8000 }));
  await A.getByRole("button", { name: "Play recording", exact: true }).click();
  await check("the recording plays before it's sent", A.getByRole("button", { name: "Pause recording", exact: true }).waitFor({ timeout: 4000 }));
  await A.getByLabel("Send voice message", { exact: true }).click();
  await check("the reviewed voice message reaches Ben", B.getByLabel("Play voice message").first().waitFor({ timeout: T }));

  // ----- 2. Holding the microphone on a phone -----
  const before = await voiceNotes();
  let f = await finger(B, cdpB, B.getByLabel("Record a voice message", { exact: true }));
  await B.waitForTimeout(1500);
  await check("Ada's chat list and header say Ben is recording audio", A.locator("[data-activity=recording]").waitFor({ timeout: 8000 }));
  await f.to(-50, 0);
  await shot(B, "2-b-holding.png");
  await f.to(-160, 0);
  await f.up();
  await B.waitForTimeout(1500);
  log((await voiceNotes()) === before, "sliding towards the start cancels: nothing is sent");
  f = await finger(B, cdpB, B.getByLabel("Record a voice message", { exact: true }));
  await B.waitForTimeout(1200);
  await f.to(0, -120, 6);
  await f.up();
  await B.waitForTimeout(1000);
  await check("sliding up locks the recording", B.getByRole("button", { name: "Stop and listen", exact: true }).waitFor({ timeout: 4000 }));
  await shot(B, "3-b-locked.png");
  await B.getByLabel("Send voice message", { exact: true }).tap();
  await check("the locked recording is sent", A.locator("[data-bubble]").getByLabel("Play voice message").nth(before).waitFor({ timeout: T }));
  f = await finger(B, cdpB, B.getByLabel("Record a voice message", { exact: true }));
  await B.waitForTimeout(1400);
  await f.up();
  await check("hold and let go sends", A.locator("[data-bubble]").getByLabel("Play voice message").nth(before + 1).waitFor({ timeout: T }));
  // A quick tap switches the microphone to video messages and says how to record, as WhatsApp's does; a second switches back.
  await B.getByLabel("Record a voice message", { exact: true }).tap();
  await check("a quick tap switches to video messages and says to hold", B.getByText("Hold to record video, release to send").waitFor({ timeout: 4000 }));
  await B.getByLabel("Record a video message", { exact: true }).tap();
  await check("another tap switches back and says to hold the microphone", B.getByText("Hold to record, release to send").waitFor({ timeout: 4000 }));
  await B.waitForTimeout(1200);
  log((await B.locator("[data-note-stage]").count()) + (await B.getByRole("button", { name: "Stop and listen", exact: true }).count()) === 0, "a tap records nothing");

  // ----- 3. A message sent offline waits with its clock, and goes by itself once the connection is back -----
  // (WhatsApp's behaviour. A message the server refuses still shows Not sent with a Retry.)
  await ctxA.setOffline(true);
  await check("going offline shows the slim connection bar", A.locator("[data-connection]").waitFor({ timeout: 10000 }));
  await sendText(A, "Sent while offline");
  const waiting = A.locator("[data-bubble]").filter({ hasText: "Sent while offline" }).getByLabel("Sending", { exact: true });
  await check("a message sent offline waits on its bubble with a clock", waiting.waitFor({ timeout: 10000 }));
  await A.waitForTimeout(1500);
  log((await A.locator("[data-failed]").count()) === 0, "it isn't marked as not sent while it waits");
  await shot(A, "4-a-waiting.png");
  await ctxA.setOffline(false);
  await check("it goes by itself once the connection is back", B.locator("[data-bubble]").filter({ hasText: "Sent while offline" }).waitFor({ timeout: T }));
  await check("the connection bar goes once it's back", A.locator("[data-connection]").waitFor({ state: "detached", timeout: T }));
  log((await A.locator("[data-failed]").count()) === 0, "nothing is left marked as not sent");

  // ----- 4. An upload's progress and Cancel on the bubble -----
  const clip = path.join(OUT, "clip-2mb.webm");
  let haveClip = fs.existsSync(clip);
  if (!haveClip) {
    try {
      execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "testsrc2=duration=4:size=640x360:rate=30,noise=alls=30:allf=t", "-c:v", "libvpx", "-b:v", "4M", "-deadline", "realtime", "-cpu-used", "8", clip]);
      haveClip = true;
    } catch {
      console.log("SKIP upload progress: needs ffmpeg with libvpx");
    }
  }
  if (haveClip) {
    const cdpA = await ctxA.newCDPSession(A);
    await cdpA.send("Network.enable");
    await cdpA.send("Network.emulateNetworkConditions", { offline: false, latency: 40, downloadThroughput: -1, uploadThroughput: 300 * 1024 });
    await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(clip);
    await A.getByRole("dialog", { name: "Send video" }).getByRole("button", { name: "Send video", exact: true }).click();
    const ring = A.locator("[data-upload-ring]").first();
    await check("the clip shows at once with a progress ring", ring.waitFor({ timeout: 8000 }));
    await A.waitForTimeout(1200);
    await shot(A, "5-a-uploading.png");
    await ring.click();
    await check("a tap on the ring pauses it and leaves Resume", A.locator("[data-resume]").first().waitFor({ timeout: 5000 }));
    await cdpA.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    const plays = await B.getByRole("button", { name: "Play video" }).count();
    await A.locator("[data-resume]").first().click();
    await check("Resume uploads and sends the clip", B.waitForFunction((n) => document.querySelectorAll('button[aria-label="Play video"]').length > n, plays, { timeout: T }));
  }

  // ----- 5. The emoji panel -----
  const panel = A.locator("[data-emoji-panel]");
  await A.getByRole("button", { name: "Emoji and stickers", exact: true }).click();
  await panel.waitFor({ timeout: 5000 });
  await A.getByRole("tab", { name: "Emoji", exact: true }).click();
  for (const e of ["😂", "🔥"]) await A.getByRole("button", { name: `Insert ${e}`, exact: true }).first().click();
  log((await A.getByLabel("Message", { exact: true }).inputValue()) === "😂🔥" && (await panel.count()) === 1, "two emoji in a row go in and the panel stays open");
  await A.getByLabel("Search emoji").fill("pizza");
  await check("searching finds an emoji", A.getByRole("button", { name: "Insert 🍕", exact: true }).waitFor({ timeout: 3000 }));
  await A.keyboard.press("Escape");
  log((await A.getByLabel("Search emoji").inputValue()) === "" && (await panel.count()) === 1, "Escape clears the search first");
  await A.getByRole("tab", { name: "Stickers", exact: true }).click();
  await A.keyboard.press("Escape");
  await check("Escape closes the panel", panel.waitFor({ state: "hidden", timeout: 3000 }));
  await A.getByRole("button", { name: "Emoji and stickers", exact: true }).click();
  log((await A.getByRole("tab", { name: "Stickers", exact: true }).getAttribute("aria-selected")) === "true", "it opens again on the tab it was left on");
  await A.mouse.click(700, 250);
  await check("a click outside closes it", panel.waitFor({ state: "hidden", timeout: 3000 }));
  await A.getByLabel("Message", { exact: true }).fill("");
  await A.getByRole("button", { name: "Attach", exact: true }).click();
  await A.getByRole("group", { name: "Attach" }).waitFor({ timeout: 3000 });
  await A.keyboard.press("Escape");
  await check("Escape closes the attach menu", A.getByRole("group", { name: "Attach" }).waitFor({ state: "detached", timeout: 3000 }));

  // ----- 5b. Monospace and code blocks from the keyboard -----
  // The attach menu has no Monospace item: Ctrl+Shift+M (⌘ on a Mac) marks the words picked, and on more than one line
  // it makes a code block, a line of ``` above and below them.
  const box = A.getByLabel("Message", { exact: true });
  const mod = process.platform === "darwin" ? "Meta" : "Control";
  await box.fill("x = 1");
  await box.press(`${mod}+a`);
  await box.press(`${mod}+Shift+M`);
  log((await box.inputValue()) === "```x = 1```", "Ctrl+Shift+M marks one line as monospace", JSON.stringify(await box.inputValue()));
  await box.fill("let a = 1\nlet b = 2");
  await box.press(`${mod}+a`);
  await box.press(`${mod}+Shift+M`);
  log((await box.inputValue()) === "```\nlet a = 1\nlet b = 2\n```", "on two lines it makes a code block", JSON.stringify(await box.inputValue()));
  await box.fill("");

  // ----- 5c. The attach menu on a phone: soft round tiles, four across for a one-to-one chat's eleven items -----
  await B.getByRole("button", { name: "Attach", exact: true }).click();
  const grid = B.getByRole("group", { name: "Attach" });
  await check(
    "Ben's attach menu: Gallery, Camera, Location, Ask where they are, Contact, Document, Scan, Audio, Poll, Event and Schedule, in three rows",
    (async () => {
      await grid.waitFor({ timeout: 3000 });
      await B.waitForTimeout(500);
      // Rows by layout (offsetTop), not by where each tile is drawn: the tiles spring in one after another.
      const items = await grid.locator("[data-attach]").evaluateAll((els) => els.map((e) => ({ key: e.getAttribute("data-attach"), y: e.offsetTop, round: getComputedStyle(e.querySelector("span")).borderRadius })));
      const keys = items.map((i) => i.key).join();
      if (keys !== "gallery,camera,location,askLocation,contact,document,scan,audio,poll,event,schedule") throw new Error(keys);
      const rows = new Set(items.map((i) => i.y));
      if (rows.size !== 3) throw new Error(`${rows.size} rows`);
      if (!items.every((i) => i.round === "9999px" || i.round === "50%" || parseFloat(i.round) >= 27)) throw new Error(items.map((i) => i.round).join());
    })(),
  );
  await shot(B, "5c-b-attach-grid.png");
  await B.keyboard.press("Escape");
  await grid.waitFor({ state: "detached", timeout: 3000 }).catch(() => B.mouse.click(200, 120));

  // ----- 6. A refused microphone -----
  const strict = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--deny-permission-prompts"] });
  try {
    const N = await (await strict.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
    await signIn(N, ADA);
    await N.goto(chatA);
    await N.locator("[data-chat-header]").waitFor({ timeout: T });
    await N.getByLabel("Record a voice message", { exact: true }).click();
    // A refused microphone brings the sheet that says how to allow it (permission-sheet.tsx), not a line of red.
    await check("a refused microphone says how to allow it", N.getByText("The microphone is blocked", { exact: true }).waitFor({ timeout: 8000 }));
    log(await N.getByText("allow it for this site", { exact: false }).isVisible(), "with the steps to allow it");
    await shot(N, "6-mic-refused.png");
  } finally {
    await strict.close();
  }
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await shot(A, "fail-a.png");
  await shot(B, "fail-b.png");
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 4).join(" | "));
  await browser.close();
  if (failed) process.exitCode = 1;
}
