// A video message end to end: Ada sends a clip, Ben sees it arrive with a still frame, presses play,
// and the picture moves on. Then a clip of about 5 MB, which is made smaller in the browser before it goes (standard
// quality), goes up as binary with its progress on the bubble, plays on Ben's side too, and a clip over 4 GB is refused
// before anything is sent. Screenshots go to OUT.
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "video");
fs.mkdirSync(OUT, { recursive: true });
const CLIP = process.env.CLIP ?? path.join(OUT, "clip.webm");
// A four-second test clip, made with ffmpeg unless CLIP points at a WebM file.
if (!fs.existsSync(CLIP)) {
  try {
    execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "testsrc=duration=4:size=640x360:rate=30", "-c:v", "libvpx", "-b:v", "400k", "-deadline", "realtime", "-cpu-used", "8", CLIP]);
  } catch {
    console.log("SKIP video: needs ffmpeg with libvpx on the PATH, or set CLIP to a WebM file");
    process.exit(0);
  }
}
// About 5 MB of ordinary footage (a moving test picture, 5 Mbps), which a phone or a browser's encoder makes much smaller.
// Pure noise is not used: a software encoder in headless Chromium ignores its bitrate on noise and comes out bigger. And one
// over the 4 GB limit (MAX_FILE_GB in lib/e2e/chunks.ts).
const MB = 1024 * 1024;
const LIMIT = 4 * 1024 * MB;
const BIG = process.env.BIG_CLIP ?? path.join(OUT, "clip-5mb.webm");
const HUGE = path.join(OUT, "clip-over-2gb.webm");
const makeClip = (file, size, seconds, rate) =>
  execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", `testsrc2=duration=${seconds}:size=${size}:rate=30`, "-c:v", "libvpx", "-b:v", rate, "-deadline", "realtime", "-cpu-used", "8", file]);
if (!fs.existsSync(BIG)) makeClip(BIG, "960x540", 8, "5M");
// A file just over the limit, sparse so nothing of it is written: the size is all that's checked before anything is sent.
if (!fs.existsSync(HUGE) || fs.statSync(HUGE).size <= LIMIT) {
  fs.writeFileSync(HUGE, Buffer.alloc(0));
  fs.truncateSync(HUGE, LIMIT + MB);
}
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Lovelace", handle: `ada${R}`, pw: "video-pass-1" };
const BEN = { name: "Ben Okafor", handle: `ben${R}`, pw: "video-pass-2" };
const T = 30000;
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"],
});
const log = (ok, label, extra = "") => {
  if (!ok) process.exitCode = 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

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

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ADA);
  await signUp(B, BEN);

  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatUrl = A.url();

  await B.goto(`${BASE}/new/chat`);
  await B.getByPlaceholder("Name or username").fill(ADA.handle);
  await B.locator(`button:has-text("${ADA.name}")`).first().click();
  await B.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await B.getByLabel("Message", { exact: true }).waitFor();

  await A.getByLabel("Message", { exact: true }).waitFor();
  await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(CLIP);
  await A.getByRole("dialog", { name: "Send video" }).getByRole("button", { name: "Send video", exact: true }).click();
  await A.getByRole("button", { name: "Play video" }).first().waitFor({ timeout: T });
  log(true, "Ada's clip appears in her thread with a still frame");
  await A.waitForTimeout(600);
  await A.screenshot({ path: path.join(OUT, "1-a-sent.png") });

  // Ben's side: the message arrives live, then plays in place.
  await B.getByRole("button", { name: "Play video" }).first().waitFor({ timeout: T });
  log(true, "Ben receives the clip");
  await B.waitForTimeout(600);
  await B.screenshot({ path: path.join(OUT, "2-b-received.png") });

  await B.getByRole("button", { name: "Play video" }).first().click();
  await B.waitForTimeout(1800);
  const state = await B.evaluate(() => {
    const v = document.querySelector("video");
    return v ? { t: Number(v.currentTime.toFixed(2)), d: Number((v.duration || 0).toFixed(2)), paused: v.paused, ready: v.readyState, w: v.videoWidth } : null;
  });
  const moving = !!state && state.t > 0.3 && !state.paused && state.w > 0;
  log(moving, "Ben's tap opens the clip and it plays", JSON.stringify(state));
  await B.screenshot({ path: path.join(OUT, "3-b-playing.png") });

  // The media route answers byte ranges, which Safari and iOS rely on for video.
  const mediaSrc = await B.evaluate(() => document.querySelector("video")?.getAttribute("src") ?? null);
  if (mediaSrc) {
    const res = await B.request.get(`${BASE}${mediaSrc}`, { headers: { Range: "bytes=0-99" } });
    log(res.status() === 206, "media route serves byte ranges", `status ${res.status()}, accept-ranges ${res.headers()["accept-ranges"] ?? "-"}`);
  } else {
    log(false, "media route check", "no video source found");
  }
  // The tap opens the clip in the viewer, where it plays. Escape closes the viewer, so the bubbles are clickable again.
  await B.keyboard.press("Escape");
  await B.waitForFunction(() => !document.querySelector("video"), null, { timeout: 10000 });
  // ----- A clip of about 5 MB -----
  const bigSize = fs.statSync(BIG).size;
  const plays = await B.getByRole("button", { name: "Play video" }).count();
  // Slow Ada's upload a little, so the progress on the bubble can be seen.
  const cdp = await ctxA.newCDPSession(A);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 20, downloadThroughput: -1, uploadThroughput: 2 * 1024 * 1024 });
  await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(BIG);
  await A.getByRole("dialog", { name: "Send video" }).getByRole("button", { name: "Send video", exact: true }).click();
  const ring = A.locator("[data-upload-ring]").first();
  const sawRing = await ring.waitFor({ timeout: 10000 }).then(() => true, () => false);
  log(sawRing, `the ${(bigSize / 1024 / 1024).toFixed(1)} MB clip shows at once, with its upload's progress on the bubble`);
  if (sawRing) await A.screenshot({ path: path.join(OUT, "4-a-big-uploading.png") });
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  const went = await A.locator("[data-outgoing]").first().waitFor({ state: "detached", timeout: 60000 }).then(() => true, () => false);
  const refused = await A.locator("[data-failed]").count();
  log(went && refused === 0, "the 5 MB clip finishes uploading with no error");
  await B.waitForFunction((n) => document.querySelectorAll('button[aria-label="Play video"]').length > n, plays, { timeout: T });
  log(true, "Ben receives the 5 MB clip");
  await B.getByRole("button", { name: "Play video" }).last().click();
  await B.waitForTimeout(2000);
  const big = await B.evaluate(() => {
    const vids = [...document.querySelectorAll("video")];
    const v = vids.at(-1);
    return v ? { t: Number(v.currentTime.toFixed(2)), paused: v.paused, w: v.videoWidth, src: v.getAttribute("src") } : null;
  });
  log(!!big && big.t > 0.3 && !big.paused && big.w > 0, "Ben's tap plays the 5 MB clip", JSON.stringify(big));
  if (big?.src) {
    const head = await B.request.get(`${BASE}${big.src}`, { headers: { Range: "bytes=0-0" } });
    const total = Number((head.headers()["content-range"] ?? "").split("/")[1]);
    // A clip over one request goes in parts (lib/e2e/chunks.ts): the server holds each 4 MiB part sealed, with AES-GCM's
    // 16-byte tag after it, so the stored size is the clip plus 16 bytes for every part.
    // It went in standard quality, so the clip on the server is the one the browser made smaller, not the 5 MB file.
    const PART = 4 * MB;
    const parts = Math.ceil(total / (PART + 16));
    const plain = total - 16 * parts;
    const sealed = plain + 16 * Math.ceil(plain / PART);
    log(total === sealed && plain > 0, "the server holds every byte of it, encrypted in parts", `${total} bytes for ${plain}`);
    // Ordinary footage at 5 Mbps should come out at the standard rate (about 1.2 Mbps), so this asks only that it came out
    // clearly smaller, not an exact size.
    log(plain < bigSize * 0.9, "and it went made smaller, in standard quality", `${(bigSize / MB).toFixed(2)} MB → ${(plain / MB).toFixed(2)} MB`);
  }
  await B.screenshot({ path: path.join(OUT, "5-b-big-playing.png") });

  // ----- Over the limit -----
  // Refused by the composer by its size, before anything is read or sent: no media request may go out for it.
  let mediaRequests = 0;
  const countMedia = (r) => {
    if (r.method() !== "GET" && new URL(r.url()).pathname.startsWith("/media/")) mediaRequests++;
  };
  A.on("request", countMedia);
  await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(HUGE);
  const tooBig = await A.getByText(/Videos up to 4 GB/).first().waitFor({ timeout: 5000 }).then(() => true, () => false);
  A.off("request", countMedia);
  log(tooBig, "a clip over 4 GB is refused with a clear message",`${(fs.statSync(HUGE).size / MB).toFixed(1)} MB`);
  log(mediaRequests === 0, "nothing is uploaded for that clip", `${mediaRequests} requests`);
  log((await A.locator("[data-video-send]").count()) === 0, "no send screen opens for it");
  // The server refuses a single request over 12 MB as well, even if a page sends one anyway (files over 12 MB go in parts).
  const direct = await A.evaluate(async () => {
    const r = await fetch(`/media/e2e${Math.random().toString(36).slice(2, 12)}`, { method: "PUT", headers: { "Content-Type": "video/webm" }, body: new Uint8Array(13 * 1024 * 1024) });
    return { status: r.status, body: await r.json() };
  });
  log(direct.status === 413 && direct.body.code === "media.uploadTooBig", "the server refuses a 13 MB single upload with its own error", JSON.stringify(direct));
  void chatUrl;
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
  process.exitCode = 1;
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 4).join(" | "));
  await browser.close();
}
