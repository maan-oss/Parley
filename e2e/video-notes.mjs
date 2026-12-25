// Video messages (round "video notes"), as WhatsApp's: Ada on a phone and Ben on a computer. A tap on Ada's microphone
// switches it to the camera, and the choice stays after a reload. Holding it records with the camera large and round over
// the chat while Ben's header says "recording video"; letting go sends it, and Ben sees it round, looping without sound.
// A click plays it with sound and a ring, a second pauses it, a click elsewhere stops it. Sliding up locks a recording
// (Delete, View once, Send), sliding towards the start cancels it, and Escape cancels one on the computer. On the computer
// the quiet switch beside the record button picks video, a click records, Enter sends. View once goes as a view once
// message. Opening a chat with ?record=video starts a locked recording at once. The chat list says "Video message". A
// recording stops and goes by itself at one minute. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "video-notes");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Round", handle: `adavn${R}`, pw: "video-notes-Pass-1" };
const BEN = { name: "Ben Round", handle: `benvn${R}`, pw: "video-notes-Pass-2" };
const T = 30000;
// SKIP_LIMIT=1 leaves out the minute-long recording.
const SKIP_LIMIT = process.env.SKIP_LIMIT === "1";
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--enable-unsafe-swiftshader"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
async function check(label, fn) {
  try {
    const extra = await fn();
    log(true, label, typeof extra === "string" ? extra : "");
  } catch (err) {
    log(false, label, err.message.split("\n")[0]);
  }
}
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) }).catch(() => {});
const until = async (fn, what, ms = T) => {
  const end = Date.now() + ms;
  let last;
  while (Date.now() < end) {
    last = await fn();
    if (last) return last;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(what);
};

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

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await page.getByLabel("Message", { exact: true }).waitFor();
  return page.url();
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

// The n-th video message on a page (from the top), as its video element reports it.
const noteState = (page, n) =>
  page.evaluate((i) => {
    const all = [...document.querySelectorAll("[data-video-note]")];
    const box = all.at(i);
    const v = box?.querySelector("video");
    if (!box || !v) return null;
    const r = box.querySelector("[data-note-play]")?.getBoundingClientRect();
    return { mode: box.getAttribute("data-note-mode"), muted: v.muted, paused: v.paused, t: v.currentTime, ready: v.readyState, src: v.getAttribute("src") ?? "", w: r ? Math.round(r.width) : 0, h: r ? Math.round(r.height) : 0, radius: r ? getComputedStyle(box.querySelector("[data-note-play]")).borderRadius : "" };
  }, n);
const notes = (page) => page.locator("[data-video-note]").count();

const ctxA = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, permissions: ["microphone", "camera"] });
const ctxB = await browser.newContext({ viewport: { width: 1280, height: 820 }, permissions: ["microphone", "camera"] });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const cdpA = await ctxA.newCDPSession(A);
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => !/Failed to fetch/.test(e.message) && errors.push(`${n}: ${e.message}`));

try {
  await Promise.all([signUp(A, ADA), signUp(B, BEN)]);
  const chatA = await openChatWith(A, BEN);
  const chatB = await openChatWith(B, ADA);
  await A.getByLabel("Message", { exact: true }).fill("Hi Ben");
  await A.getByLabel("Message", { exact: true }).press("Control+Enter");
  await B.locator("[data-bubble]").filter({ hasText: "Hi Ben" }).waitFor({ timeout: T });

  // ----- 1. A tap switches the phone's microphone to video messages, and it stays so -----
  await check("a tap on the microphone switches it to video messages", async () => {
    await A.getByRole("button", { name: "Record a voice message", exact: true }).tap();
    await A.getByRole("button", { name: "Record a video message", exact: true }).waitFor({ timeout: 5000 });
    await A.getByText("Hold to record video, release to send").waitFor({ timeout: 4000 });
  });
  await check("the choice is still video after a reload", async () => {
    await A.reload();
    await A.getByRole("button", { name: "Record a video message", exact: true }).waitFor({ timeout: T });
  });
  await check("a quick tap on the camera button never turns the camera on", async () => {
    await A.getByRole("button", { name: "Record a video message", exact: true }).tap();
    await A.getByRole("button", { name: "Record a voice message", exact: true }).waitFor({ timeout: 5000 });
    const staged = await A.locator("[data-note-stage]").count();
    if (staged) throw new Error("the recorder showed for a tap");
    await A.getByRole("button", { name: "Record a voice message", exact: true }).tap();
    await A.getByRole("button", { name: "Record a video message", exact: true }).waitFor({ timeout: 5000 });
  });
  await A.waitForTimeout(2600);

  // ----- 2. Hold to record on the phone, let go to send -----
  let f = await finger(A, cdpA, A.getByRole("button", { name: "Record a video message", exact: true }));
  await check("holding shows the camera large and round over the chat", async () => {
    await A.locator("[data-note-stage=hold]").waitFor({ timeout: 8000 });
    await until(() => A.evaluate(() => (document.querySelector("[data-note-live]")?.videoWidth ?? 0) > 0), "the camera's picture never showed");
  });
  await check("Ben's header says Ada is recording video", async () => {
    const mark = B.locator("[data-activity=recordingVideo]");
    await mark.waitFor({ timeout: 8000 });
    const text = await mark.innerText();
    if (!/recording video/.test(text)) throw new Error(`reads “${text}”`);
    return text.trim();
  });
  await A.waitForTimeout(1400);
  await shot(A, "01-phone-recorder-hold");
  await shot(B, "02-desktop-sees-recording-video");
  await A.waitForTimeout(1200);
  await f.up();
  await check("letting go sends it: Ben gets a round video message", async () => {
    await B.locator("[data-video-note]").first().waitFor({ timeout: T });
    const s = await until(async () => {
      const x = await noteState(B, 0);
      return x && x.ready >= 2 ? x : null;
    }, "Ben's copy never loaded");
    if (s.w !== s.h || !(parseFloat(s.radius) >= s.w / 2)) throw new Error(`not round: ${s.w}×${s.h}, radius ${s.radius}`);
    return `${s.w}×${s.h}px`;
  });
  await check("Ben's header goes back once it's sent", () => B.locator("[data-activity=recordingVideo]").waitFor({ state: "detached", timeout: 10000 }));
  await check("on screen, it loops without sound", async () => {
    const a = await until(async () => {
      const x = await noteState(B, 0);
      return x && !x.paused ? x : null;
    }, "it isn't playing");
    await B.waitForTimeout(900);
    const b = await noteState(B, 0);
    if (!b.muted) throw new Error("it plays with sound");
    if (!(b.t !== a.t)) throw new Error(`time didn't move (${a.t} → ${b.t})`);
    return `muted, ${a.t.toFixed(2)}s → ${b.t.toFixed(2)}s`;
  });
  await check("its length shows, and it's small: under ~0.8 MB for ten seconds", async () => {
    const pill = await B.locator("[data-video-note] [data-note-length]").first().innerText();
    const size = await B.evaluate(async () => {
      const v = document.querySelector("[data-video-note] video");
      const r = await fetch(v.getAttribute("src"));
      return (await r.blob()).size;
    });
    // Held for about six seconds (the camera starting, the screenshots).
    const secs = Number(/0:0(\d)/.exec(pill)?.[1] ?? 0);
    if (secs < 3 || secs > 9) throw new Error(`length shows ${pill}`);
    const perTen = (size / secs) * 10;
    if (perTen > 0.8 * 1024 * 1024) throw new Error(`${Math.round(perTen / 1024)} KB per ten seconds`);
    return `${secs}s, ${Math.round(size / 1024)} KB (${Math.round(perTen / 1024)} KB per 10 s)`;
  });
  await check("Ada's own copy is round in her chat, at about 240px", async () => {
    const s = await until(async () => {
      const x = await noteState(A, -1);
      return x && x.src.startsWith("/media/") ? x : null;
    }, "it never finished uploading");
    if (s.w < 220 || s.w > 250) throw new Error(`${s.w}px`);
    return `${s.w}px`;
  });
  await A.waitForTimeout(800);
  await shot(A, "03-phone-sender-note");
  await shot(B, "04-desktop-receiver-note");

  // ----- 3. Ben plays it with sound, pauses it, and a click elsewhere stops it -----
  const before = await noteState(B, 0);
  await check("a click plays it larger, from the start, with sound", async () => {
    await B.locator("[data-video-note] [data-note-play]").first().click();
    await until(async () => (await noteState(B, 0))?.mode === "playing", "it didn't start");
    await B.waitForTimeout(700);
    const a = await noteState(B, 0);
    await B.waitForTimeout(700);
    const b = await noteState(B, 0);
    if (a.muted || b.muted) throw new Error("still muted");
    if (!(b.t > a.t)) throw new Error(`time didn't move (${a.t} → ${b.t})`);
    if (!(b.w > before.w)) throw new Error(`didn't grow (${before.w} → ${b.w})`);
    return `sound on, ${a.t.toFixed(2)}s → ${b.t.toFixed(2)}s, ${before.w} → ${b.w}px`;
  });
  await shot(B, "05-desktop-playing");
  await check("a second click pauses it", async () => {
    await B.locator("[data-video-note] [data-note-play]").first().click();
    await until(async () => (await noteState(B, 0))?.mode === "paused", "it didn't pause");
    const s = await noteState(B, 0);
    if (!s.paused) throw new Error("the video still plays");
  });
  await shot(B, "06-desktop-paused");
  await check("a click elsewhere stops it, back to its silent loop", async () => {
    await B.locator("[data-bubble]").filter({ hasText: "Hi Ben" }).click();
    await until(async () => (await noteState(B, 0))?.mode === "loop", "it didn't stop");
    const s = await until(async () => {
      const x = await noteState(B, 0);
      return x && !x.paused ? x : null;
    }, "the loop didn't resume");
    if (!s.muted) throw new Error("the loop has sound");
  });

  // ----- 3b. A reply quotes it as "Video message", with a round still -----
  await check("a reply quotes it as “Video message” with a round still", async () => {
    await B.locator("[data-video-note] [data-note-play]").first().click({ button: "right" });
    await B.getByRole("menuitem", { name: "Reply", exact: true }).click();
    const bar = B.locator("[data-composer-dock]").locator("..").getByText("Video message", { exact: true });
    await bar.waitFor({ timeout: 5000 });
    const round = await B.evaluate(() => {
      const img = [...document.querySelectorAll("img")].find((i) => i.closest("[data-composer-dock]") === null && i.parentElement?.className.includes("glass-strong"));
      return img ? parseFloat(getComputedStyle(img).borderTopLeftRadius) >= img.getBoundingClientRect().width / 2 : null;
    });
    if (round === false) throw new Error("the reply bar's still isn't round");
    await B.waitForTimeout(400);
    await shot(B, "06b-desktop-reply-bar");
    await B.getByLabel("Message", { exact: true }).fill("Lovely to see you");
    await B.getByLabel("Message", { exact: true }).press("Control+Enter");
    const quote = A.locator("[data-bubble]").filter({ hasText: "Lovely to see you" }).locator("[data-quote]");
    await quote.waitFor({ timeout: T });
    const text = await quote.innerText();
    if (!/Video message/.test(text)) throw new Error(`the quote reads “${text.replace(/\s+/g, " ")}”`);
    await A.waitForTimeout(500);
    await shot(A, "06c-phone-reply-quote");
  });

  // ----- 4. Locked on the phone: slide up, then Send -----
  const sentBefore = await notes(B);
  f = await finger(A, cdpA, A.getByRole("button", { name: "Record a video message", exact: true }));
  await A.waitForTimeout(900);
  await f.to(0, -120, 6);
  await f.up();
  await check("sliding up locks it: Delete, View once and Send", async () => {
    await A.locator("[data-note-stage=locked]").waitFor({ timeout: 6000 });
    await A.getByRole("button", { name: "Send video message", exact: true }).waitFor({ timeout: 4000 });
    await A.getByRole("button", { name: "View once", exact: true }).waitFor({ timeout: 4000 });
    await A.getByRole("button", { name: "Cancel recording", exact: true }).waitFor({ timeout: 4000 });
  });
  await A.waitForTimeout(1800);
  await shot(A, "07-phone-recorder-locked");
  await A.getByRole("button", { name: "Send video message", exact: true }).tap();
  await check("Send sends the locked recording", () => until(async () => (await notes(B)) === sentBefore + 1, "it didn't arrive"));

  // ----- 5. Cancelling: slide towards the start, Delete, and Escape -----
  f = await finger(A, cdpA, A.getByRole("button", { name: "Record a video message", exact: true }));
  await A.waitForTimeout(1200);
  await f.to(-160, 0);
  await f.up();
  await A.waitForTimeout(400);
  f = await finger(A, cdpA, A.getByRole("button", { name: "Record a video message", exact: true }));
  await A.waitForTimeout(800);
  await f.to(0, -120, 6);
  await f.up();
  await A.locator("[data-note-stage=locked]").waitFor({ timeout: 6000 }).catch(() => {});
  await A.waitForTimeout(800);
  await A.getByRole("button", { name: "Cancel recording", exact: true }).tap().catch(() => {});
  await check("sliding to cancel, and Delete on a locked one, send nothing", async () => {
    await A.locator("[data-note-stage]").waitFor({ state: "detached", timeout: 6000 });
    await B.waitForTimeout(2500);
    if ((await notes(B)) !== sentBefore + 1) throw new Error("something was sent");
  });

  // ----- 6. On the computer: the switch beside the record button, a click, Enter -----
  await check("the computer's switch turns the record button to video", async () => {
    await B.getByRole("button", { name: "Switch to video message", exact: true }).click();
    await B.getByRole("button", { name: "Record a video message", exact: true }).waitFor({ timeout: 4000 });
    await B.getByRole("button", { name: "Switch to voice message", exact: true }).waitFor({ timeout: 4000 });
  });
  await B.mouse.move(700, 400);
  await B.waitForTimeout(700);
  await shot(B, "08-desktop-composer-video-mode");
  const atAda = await notes(A);
  await check("Escape cancels a recording on the computer", async () => {
    await B.getByRole("button", { name: "Record a video message", exact: true }).click();
    await B.locator("[data-note-stage=locked]").waitFor({ timeout: 8000 });
    await B.waitForTimeout(800);
    await B.keyboard.press("Escape");
    await B.locator("[data-note-stage]").waitFor({ state: "detached", timeout: 6000 });
  });
  await check("a click records, locked, with the camera over the chat; Enter sends", async () => {
    await B.getByRole("button", { name: "Record a video message", exact: true }).click();
    await B.locator("[data-note-stage=locked]").waitFor({ timeout: 8000 });
    await until(() => B.evaluate(() => (document.querySelector("[data-note-live]")?.videoWidth ?? 0) > 0), "the camera's picture never showed");
    await B.waitForTimeout(2200);
    await shot(B, "09-desktop-recorder-locked");
    const focused = await B.evaluate(() => document.activeElement?.getAttribute("aria-label"));
    if (focused !== "Send video message") throw new Error(`focus is on ${focused}`);
    await B.keyboard.press("Enter");
    await until(async () => (await notes(A)) === atAda + 1, "Ada didn't get it");
  });
  await check("Ada sees it round at about 240px on her phone, looping without sound", async () => {
    const s = await until(async () => {
      const x = await noteState(A, -1);
      return x && x.ready >= 2 && !x.paused ? x : null;
    }, "it never played");
    if (!s.muted) throw new Error("it plays with sound");
    // Its size once it has landed: it can start playing while it is still growing in as a new message (a busy machine).
    await A.waitForTimeout(600);
    const at = (await noteState(A, -1)) ?? s;
    if (at.w < 220 || at.w > 250 || at.w !== at.h) throw new Error(`${at.w}×${at.h}px`);
    return `${at.w}px`;
  });
  await A.waitForTimeout(600);
  await shot(A, "10-phone-receiver-note");
  await check("a tap on the phone plays it with sound", async () => {
    await A.locator("[data-video-note] [data-note-play]").last().tap();
    await until(async () => (await noteState(A, -1))?.mode === "playing", "it didn't start");
    await A.waitForTimeout(600);
    const a = await noteState(A, -1);
    await A.waitForTimeout(600);
    const b = await noteState(A, -1);
    if (b.muted || !(b.t > a.t)) throw new Error(`muted ${b.muted}, ${a.t} → ${b.t}`);
    return `${b.w}px while playing`;
  });
  await shot(A, "11-phone-playing");
  await A.locator("[data-bubble]").filter({ hasText: "Hi Ben" }).tap();
  // The tap opens that message's menu: put it away.
  await A.waitForTimeout(500);
  await A.keyboard.press("Escape");
  await A.waitForTimeout(500);

  // ----- 7. View once -----
  const onceBefore = await A.locator("[data-view-once-bubble]").count();
  await check("View once on the locked recorder sends a view once video message", async () => {
    await B.getByRole("button", { name: "Record a video message", exact: true }).click();
    await B.locator("[data-note-stage=locked]").waitFor({ timeout: 8000 });
    await B.waitForTimeout(1500);
    const once = B.getByRole("button", { name: "View once", exact: true });
    await once.click();
    if ((await once.getAttribute("aria-pressed")) !== "true") throw new Error("the toggle didn't turn on");
    await B.mouse.move(700, 300);
    await B.waitForTimeout(400);
    await shot(B, "12-desktop-recorder-view-once");
    await B.getByRole("button", { name: "Send video message", exact: true }).click();
    await A.locator("[data-view-once-bubble]").nth(onceBefore).waitFor({ timeout: T });
    const text = await A.locator("[data-view-once-bubble]").nth(onceBefore).innerText();
    if (!/Video message/.test(text)) throw new Error(`reads “${text.replace(/\s+/g, " ")}”`);
  });
  await check("Ada opens it once, round, and then it reads Opened", async () => {
    await A.locator("[data-view-once-bubble]").nth(onceBefore).getByRole("button", { name: "Open view once video", exact: true }).tap();
    const viewer = A.getByRole("dialog", { name: "View once video", exact: true });
    await viewer.waitFor({ timeout: T });
    const shape = await until(
      () =>
        A.evaluate(() => {
          const v = document.querySelector("[role=dialog] video");
          if (!v || !v.videoWidth) return null;
          const r = v.getBoundingClientRect();
          return { w: Math.round(r.width), h: Math.round(r.height), radius: parseFloat(getComputedStyle(v).borderTopLeftRadius) };
        }),
      "the clip didn't load",
    );
    if (shape.w !== shape.h || !(shape.radius >= shape.w / 2)) throw new Error(`not round: ${shape.w}×${shape.h}, radius ${shape.radius}`);
    await A.waitForTimeout(800);
    await shot(A, "12b-phone-view-once-open");
    await A.keyboard.press("Escape");
    await viewer.waitFor({ state: "detached", timeout: 8000 });
    // Opened, it stays in the chat as Opened, with Ask again under it.
    await A.locator("[data-view-once-bubble]").nth(onceBefore).filter({ hasText: "Opened" }).filter({ hasText: "Ask again" }).waitFor({ timeout: 8000 });
    return `${shape.w}px`;
  });

  // ----- 8. ?record=video, from a call nobody answered -----
  await check("opening the chat with ?record=video starts a locked recording at once", async () => {
    await B.goto(`${chatB}?record=video`);
    await B.locator("[data-note-stage=locked]").waitFor({ timeout: 10000 });
    await until(() => !B.url().includes("record="), "the address kept ?record=video", 5000);
    await B.getByRole("button", { name: "Send video message", exact: true }).waitFor({ timeout: 4000 });
    await B.waitForTimeout(1000);
    await B.getByRole("button", { name: "Cancel recording", exact: true }).click();
    await B.locator("[data-note-stage]").waitFor({ state: "detached", timeout: 6000 });
  });

  // ----- 9. The chat list says "Video message" -----
  await check("the chat list shows “Video message” with its mark", async () => {
    // The last message in the chat is the view once note; one ordinary note last makes the row read "Video message".
    const had = await notes(A);
    await B.getByRole("button", { name: "Record a video message", exact: true }).click();
    await B.locator("[data-note-stage=locked]").waitFor({ timeout: 8000 });
    await B.waitForTimeout(1500);
    await B.getByRole("button", { name: "Send video message", exact: true }).click();
    await until(async () => (await notes(A)) === had + 1, "Ada didn't get it");
    await A.goto(`${BASE}/chats`);
    const row = A.locator("a[href*='/chats/']").filter({ hasText: BEN.name }).first();
    await row.waitFor({ timeout: T });
    await until(async () => /Video message/.test(await row.innerText()), "the row doesn't say Video message");
    const desk = B.locator("a[href*='/chats/']").filter({ hasText: ADA.name }).first();
    await until(async () => /Video message/.test(await desk.innerText()), "the computer's list doesn't say it");
  });
  await A.waitForTimeout(1000);
  await shot(A, "13-phone-chat-list");
  await shot(B, "14-desktop-chat-list");

  // ----- 10. One minute at most -----
  if (SKIP_LIMIT) {
    console.log("SKIP the one-minute limit (SKIP_LIMIT=1)");
  } else {
    await A.goto(chatA);
    await A.locator("[data-video-note]").first().waitFor({ timeout: T });
    await A.waitForTimeout(1500);
    const n = await notes(A);
    await check("a recording stops and goes by itself at one minute", async () => {
      await B.getByRole("button", { name: "Record a video message", exact: true }).click();
      await B.locator("[data-note-stage=locked]").waitFor({ timeout: 8000 });
      await B.waitForTimeout(52_000);
      await shot(B, "15-desktop-last-ten-seconds");
      await B.locator("[data-note-stage]").waitFor({ state: "detached", timeout: 15_000 });
      await B.getByText("Video messages can be up to 1 minute long, so yours was sent.").waitFor({ timeout: 5000 });
      await until(async () => (await notes(A)) === n + 1, "Ada didn't get it", 60_000);
      // As it arrives it is kept unseen until it has its place in the chat (a flight from the message box), so its length is
      // read once it shows.
      const length = A.locator("[data-video-note] [data-note-length]").last();
      await until(async () => /1:00|0:59/.test(await length.innerText()), "the length doesn't show 1:00", 10_000);
      const pill = await length.innerText();
      return `length ${pill}`;
    });
  }
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await shot(A, "fail-a");
  await shot(B, "fail-b");
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 4).join(" | "));
  log(errors.length === 0, "no page errors");
  await browser.close();
  if (failed) process.exitCode = 1;
}
