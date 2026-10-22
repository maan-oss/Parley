// Media auto-download, kind by kind. Settings → Chats gives photos, videos and voice messages each their own choice, and
// what loads by itself follows that choice. Ben's choices: photos wait for a tap, videos load by themselves (Wi-Fi only,
// and a desktop browser counts as Wi-Fi), voice messages wait for a tap. Later he lets voice messages load by themselves,
// and a new one is ready before anyone taps. A tapped photo stays loaded on this browser.
// Needs PARLEY_URL and ffmpeg with libvpx (for the short clip). Run with: node e2e/media-autodownload.mjs
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "media-autodownload");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Auto", handle: `annauto${R}`, pw: "auto-pass-1" };
const BEN = { name: "Ben Auto", handle: `benauto${R}`, pw: "auto-pass-2" };
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

const photo = path.join(OUT, "photo.jpg");
const clip = path.join(OUT, "clip.webm");
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "testsrc2=size=640x480", "-frames:v", "1", photo]);
execFileSync("ffmpeg", [
  "-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "testsrc2=duration=2:size=320x240:rate=15",
  "-c:v", "libvpx", "-b:v", "300k", "-deadline", "realtime", clip,
]);

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
});
const errors = [];
const annCtx = await browser.newContext({ viewport: { width: 1280, height: 820 }, permissions: ["microphone"] });
const A = await annCtx.newPage();
A.on("pageerror", (e) => errors.push(e.message));
const bCtx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const B = await bCtx.newPage();
B.on("pageerror", (e) => errors.push(e.message));
// Every voice message this page creates an audio player for, in order, reset on each page load. A player is made when a
// voice message is tapped, or ahead of that when its choice says it loads by itself.
await B.addInitScript(() => {
  const Native = window.Audio;
  window.__audioSrc = [];
  window.Audio = function Audio(src) {
    window.__audioSrc.push(String(src));
    return new Native(src);
  };
  window.Audio.prototype = Native.prototype;
});

async function signUp(p, who) {
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("tab", { name: "Create account", exact: true }).click();
  await p.getByLabel("Your name", { exact: true }).fill(who.name);
  await p.getByLabel("Username", { exact: true }).fill(who.handle);
  await p.getByLabel("Password", { exact: true }).fill(who.pw);
  await p.locator("form button[type=submit]").click();
  await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await p.waitForURL("**/setup", { timeout: T });
  await p.getByRole("button", { name: "Skip setup", exact: true }).click();
  await p.waitForURL("**/chats", { timeout: T });
}

// The radio for one choice in one kind's group (Photos, Video, Audio).
const choice = (p, group, option) => p.getByRole("radiogroup", { name: group, exact: true }).getByRole("radio", { name: option });
async function choose(p, group, option) {
  await p.goto(`${BASE}/settings/chats`);
  const radio = choice(p, group, option);
  await radio.waitFor({ timeout: T });
  // Wait for the save itself: the POST whose body carries the setting. Another request could finish first, and leaving the
  // page before this one lands would lose the change.
  await Promise.all([p.waitForResponse((r) => r.request().method() === "POST" && (r.request().postData() ?? "").includes("mediaAutoDownload"), { timeout: T }), radio.click()]);
}
async function recordNote(p) {
  await p.getByRole("button", { name: "Record a voice message", exact: true }).click();
  await p.waitForTimeout(1200);
  await p.getByRole("button", { name: "Send voice message", exact: true }).click();
}

try {
  await signUp(A, ANN);
  await signUp(B, BEN);

  await choose(B, "Photos", "Never");
  await choose(B, "Audio", "Never");
  await B.goto(`${BASE}/settings/chats`);
  const saved = async (group, option) => (await choice(B, group, option).getAttribute("aria-checked")) === "true";
  const states = { photos: await saved("Photos", "Never"), videos: await saved("Video", "Wi-Fi only"), audio: await saved("Audio", "Never") };
  log(states.photos && states.videos && states.audio, "the three choices are saved, one for each kind", JSON.stringify(states));

  // Ann sends Ben a photo, a video and a voice note.
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name, username or phone").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const annChat = A.url().match(/\/chats\/([^/?]+)/)[1];
  await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(photo);
  const editor = A.getByRole("dialog", { name: "Edit photo" });
  await editor.waitFor({ timeout: T });
  await editor.getByRole("button", { name: "Send photo", exact: true }).click();
  await editor.waitFor({ state: "detached", timeout: T });
  // A video from the gallery opens its send screen (caption, view once) first.
  await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(clip);
  await A.getByRole("dialog", { name: "Send video" }).getByRole("button", { name: "Send video", exact: true }).click();
  await recordNote(A);

  // Ben opens the chat. The photo and the voice message wait, the video loads by itself.
  await B.goto(`${BASE}/chats`);
  await B.getByText(ANN.name, { exact: false }).first().click({ timeout: T });
  await B.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const benChat = B.url().match(/\/chats\/([^/?]+)/)[1];
  await B.getByRole("button", { name: "Load photo", exact: true }).waitFor({ timeout: T });
  await B.getByRole("button", { name: "Play video", exact: true }).waitFor({ timeout: T });
  await B.getByRole("button", { name: "Play voice message", exact: true }).waitFor({ timeout: T });
  await B.waitForTimeout(2500);
  const beforeTap = {
    photosWaiting: await B.getByRole("button", { name: "Load photo", exact: true }).count(),
    videoPreview: await B.getByRole("button", { name: "Play video", exact: true }).count(),
    videoWaits: await B.getByRole("button", { name: "Load video", exact: true }).count(),
    voices: await B.evaluate(() => window.__audioSrc.length),
  };
  log(
    beforeTap.photosWaiting === 1 && beforeTap.videoPreview === 1 && beforeTap.videoWaits === 0 && beforeTap.voices === 0,
    "photos and voice messages wait for a tap, and the video's preview shows without one",
    JSON.stringify(beforeTap),
  );

  // A tap loads the photo, and play loads the voice message.
  await B.getByRole("button", { name: "Load photo", exact: true }).click();
  await B.locator("img[src^='/media/']").first().waitFor({ state: "visible", timeout: T });
  await B.getByRole("button", { name: "Play voice message", exact: true }).click();
  await B.waitForFunction(() => window.__audioSrc.length === 1, null, { timeout: T });
  log(true, "a tap loads the photo, and play loads the voice message");

  // Ben lets voice messages load by themselves. Ann sends another; Ben's next visit has it ready before he taps anything.
  await choose(B, "Audio", "Wi-Fi and cellular");
  await A.goto(`${BASE}/chats/${annChat}`);
  await recordNote(A);
  await B.evaluate(() => localStorage.removeItem("parley.loadedMedia"));
  await B.goto(`${BASE}/chats/${benChat}`);
  await B.getByRole("button", { name: "Play voice message", exact: true }).nth(1).waitFor({ timeout: T });
  await B.waitForTimeout(2500);
  const afterChange = {
    voices: await B.evaluate(() => window.__audioSrc.length),
    photoWaits: await B.getByRole("button", { name: "Load photo", exact: true }).count(),
  };
  log(
    afterChange.voices === 2 && afterChange.photoWaits === 1,
    "once Audio loads by itself, both voice messages are ready before a tap, and photos still wait",
    JSON.stringify(afterChange),
  );
} catch (err) {
  log(false, "stopped", err.message.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 3).join(" | "));
  failed += 1;
  await A.screenshot({ path: path.join(OUT, "fail-ada.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-ben.png") }).catch(() => {});
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 6).join(" | "));
  await browser.close();
}
if (failed > 0) process.exitCode = 1;
