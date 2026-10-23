// Media auto-download, kind by kind and network by network, as WhatsApp's Storage and data. Your data → Media auto-download
// has a list for mobile data and one for Wi-Fi, each with Photos, Audio, Videos and Documents, and what loads by itself
// follows the list for the network the browser says it is on (a desktop browser counts as Wi-Fi). Ben unticks Photos and
// Audio on Wi-Fi: photos and voice messages wait for a tap, videos load by themselves. Later he ticks Audio again, and a new
// voice message is ready before anyone taps. A tapped photo stays loaded on this browser. Settings saved before the lists
// (one choice per kind) read the same.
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

// One kind's box in one network's list (Your data → Media auto-download).
async function openList(p, network) {
  await p.goto(`${BASE}/settings/storage`);
  const name = network === "wifi" ? "When connected on Wi-Fi" : "When using mobile data";
  await p.getByRole("button", { name: new RegExp(`^${name}`) }).click();
  const sheet = p.getByRole("dialog", { name });
  await sheet.waitFor({ timeout: T });
  return sheet;
}
async function setKind(p, network, kind, on) {
  const sheet = await openList(p, network);
  const box = sheet.getByRole("checkbox", { name: new RegExp(`^${kind}`) });
  if (((await box.getAttribute("aria-checked")) === "true") !== on) {
    // Wait for the save itself: the POST whose body carries the setting, so leaving the page can't lose it.
    await Promise.all([p.waitForResponse((r) => r.request().method() === "POST" && (r.request().postData() ?? "").includes("mediaAutoDownload"), { timeout: T }), box.click()]);
  }
  await sheet.getByRole("button", { name: "Close", exact: true }).click();
}
async function recordNote(p) {
  await p.getByRole("button", { name: "Record a voice message", exact: true }).click();
  await p.waitForTimeout(1200);
  await p.getByRole("button", { name: "Send voice message", exact: true }).click();
}

try {
  await signUp(A, ANN);
  await signUp(B, BEN);

  await setKind(B, "wifi", "Photos", false);
  await setKind(B, "wifi", "Audio", false);
  const sheet = await openList(B, "wifi");
  const states = Object.fromEntries(
    await Promise.all(["Photos", "Audio", "Videos", "Documents"].map(async (k) => [k, await sheet.getByRole("checkbox", { name: new RegExp(`^${k}`) }).getAttribute("aria-checked")])),
  );
  await B.screenshot({ path: path.join(OUT, "wifi-list.png") });
  await sheet.getByRole("button", { name: "Close", exact: true }).click();
  log(states.Photos === "false" && states.Audio === "false" && states.Videos === "true" && states.Documents === "true", "the Wi-Fi list is saved, a box for each kind", JSON.stringify(states));
  const mobile = await B.getByRole("button", { name: /^When using mobile data/ }).innerText();
  log(/Photos/.test(mobile) && /Audio/.test(mobile) && !/Videos/.test(mobile), "the mobile data list keeps its own choices (photos and audio)", mobile.replace(/\s+/g, " "));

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

  // Ben opens the chat on a computer (Wi-Fi). The photo and the voice message wait, the video loads by itself.
  await B.goto(`${BASE}/chats`);
  // Ann isn't Ben's contact, so her chat waits under Message requests (message-requests.mjs).
  await B.getByRole("button", { name: /^Message requests/ }).click({ timeout: T });
  await B.getByText(ANN.name, { exact: false }).first().click({ timeout: T });
  await B.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const benChat = B.url().match(/\/chats\/([^/?]+)/)[1];
  await B.getByRole("button", { name: "Load photo", exact: true }).waitFor({ timeout: T });
  await B.getByRole("button", { name: "Play video", exact: true }).waitFor({ timeout: T });
  await B.getByRole("button", { name: "Play voice message", exact: true }).waitFor({ timeout: T });
  await B.waitForTimeout(2500);
  const beforeTap = {
    photosWaiting: await B.getByRole("button", { name: "Load photo", exact: true }).count(),
    photoBlurred: await B.locator('[data-media-placeholder][aria-label="Load photo"] [data-blur-thumb]').count(),
    photoSize: Number((await B.getByRole("button", { name: "Load photo", exact: true }).getAttribute("data-media-size")) || 0),
    videoPreview: await B.getByRole("button", { name: "Play video", exact: true }).count(),
    videoWaits: await B.getByRole("button", { name: "Load video", exact: true }).count(),
    voices: await B.evaluate(() => window.__audioSrc.length),
  };
  await B.screenshot({ path: path.join(OUT, "waiting.png") });
  log(
    beforeTap.photosWaiting === 1 && beforeTap.photoBlurred === 1 && beforeTap.photoSize > 0 && beforeTap.videoPreview === 1 && beforeTap.videoWaits === 0 && beforeTap.voices === 0,
    "photos (blurred, with their size) and voice messages wait for a tap, and the video's preview shows without one",
    JSON.stringify(beforeTap),
  );

  // A tap loads the photo, and play loads the voice message.
  await B.getByRole("button", { name: "Load photo", exact: true }).click();
  await B.locator("img[src^='/media/']").first().waitFor({ state: "visible", timeout: T });
  await B.getByRole("button", { name: "Play voice message", exact: true }).click();
  await B.waitForFunction(() => window.__audioSrc.length === 1, null, { timeout: T });
  log(true, "a tap loads the photo, and play loads the voice message");

  // Ben lets voice messages load by themselves on Wi-Fi. Ann sends another; Ben's next visit has it ready before he taps.
  await setKind(B, "wifi", "Audio", true);
  await A.goto(`${BASE}/chats/${annChat}`);
  await recordNote(A);
  await B.evaluate(() => localStorage.removeItem("parley.loadedMedia"));
  await B.goto(`${BASE}/chats/${benChat}`);
  await B.getByRole("button", { name: "Play voice message", exact: true }).nth(1).waitFor({ timeout: T });
  await B.waitForTimeout(2500);
  const afterChange = {
    voices: await B.evaluate(() => window.__audioSrc.length),
    // The photo tapped earlier is on this device now, so it shows even though Photos is off.
    photoWaits: await B.getByRole("button", { name: "Load photo", exact: true }).count(),
  };
  log(
    afterChange.voices === 2 && afterChange.photoWaits === 0,
    "once Audio loads by itself, both voice messages are ready before a tap, and the photo already on this device shows",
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
