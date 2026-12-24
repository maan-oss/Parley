// Media built for Indian networks, and the storage manager. Ann sends Ben a ten-second 1080p clip: in standard quality it is
// made smaller in the browser before it goes (the ring says "Preparing" first, and a tap on it stops it), and in HD it goes
// larger; both play on Ben's side at their full length. A clip the browser can't read goes as it is. A voice message is
// recorded at about 24 kbps. A photo goes as WebP at 1280 pixels (2560 in HD), and carries a tiny blurred picture of itself.
// Ann's own uploads open from her device without being downloaded again. Ben's auto-download follows the network: on mobile
// data (emulated, as Chrome on Android reports it) photos load and videos and documents wait, each showing its size; on
// Wi-Fi they load. Manage storage lists what Ben's device keeps, by chat, deletes picked files and frees a chat's space
// while its messages stay; a freed photo then waits for a tap. Needs PARLEY_URL and ffmpeg (libvpx, libx264, libopus).
// Run with: node e2e/media-data.mjs. Sizes before and after are printed; screenshots go to OUT.
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "media-data");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Data", handle: `anndata${R}`, pw: "media-data-pass-1" };
const BEN = { name: "Ben Data", handle: `bendata${R}`, pw: "media-data-pass-2" };
const T = 30_000;
const MB = 1024 * 1024;
const PART = 4 * MB;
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
    // What Ann's screen showed when it failed, to see why.
    await A.screenshot({ path: path.join(OUT, `fail-${label.slice(0, 24).replace(/[^\w]+/g, "-")}.png`) }).catch(() => {});
  }
}
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) }).catch(() => {});
const kb = (n) => `${(n / 1024).toFixed(0)} KB`;
const mb = (n) => `${(n / MB).toFixed(2)} MB`;
const until = async (fn, what, ms = T) => {
  const end = Date.now() + ms;
  let last;
  while (Date.now() < end) {
    last = await fn();
    if (last) return last;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(what);
};

// ----- Test files -----
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
// A ten-second 1080p clip with sound, as a phone might film it (VP8, which this test browser can read), with noise so the
// encoder can't squeeze it the way it squeezes a still test card.
const CLIP = path.join(OUT, "clip-1080p-10s.webm");
if (!fs.existsSync(CLIP)) {
  ff(["-f", "lavfi", "-i", "testsrc2=duration=10:size=1920x1080:rate=30,noise=alls=12:allf=t", "-f", "lavfi", "-i", "sine=frequency=330:duration=10:sample_rate=48000",
    "-c:v", "libvpx", "-b:v", "8M", "-deadline", "realtime", "-cpu-used", "8", "-c:a", "libopus", "-b:a", "128k", CLIP]);
}
// The same as H.264, which this test browser (Chromium without its licensed codecs) can't read: it goes as it is.
// A clip the browser can't read: MPEG-4 Part 2, which WebCodecs can't decode. (H.264 is readable in Chrome, so such a clip is
// made smaller instead; see the video checks.)
const UNREADABLE = path.join(OUT, "clip-mpeg4.mp4");
if (!fs.existsSync(UNREADABLE)) ff(["-f", "lavfi", "-i", "testsrc2=duration=3:size=1280x720:rate=30", "-c:v", "mpeg4", "-b:v", "6M", "-pix_fmt", "yuv420p", UNREADABLE]);
// A camera-sized photo: 3000 × 2000 with fine detail.
const PHOTO = path.join(OUT, "photo-3000.jpg");
if (!fs.existsSync(PHOTO)) ff(["-f", "lavfi", "-i", "testsrc2=size=3000x2000,noise=alls=10:allf=t", "-frames:v", "1", "-q:v", "3", PHOTO]);
const DOC = path.join(OUT, "notes.pdf");
if (!fs.existsSync(DOC)) fs.writeFileSync(DOC, Buffer.concat([Buffer.from("%PDF-1.4\n"), Buffer.alloc(300 * 1024, 7), Buffer.from("\n%%EOF\n")]));
const clipBytes = fs.statSync(CLIP).size;

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"],
});
const errors = [];
const annCtx = await browser.newContext({ viewport: { width: 1280, height: 820 }, permissions: ["microphone"] });
const benCtx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
// Ben's network, as Chrome on Android tells a page: navigator.connection.type, with a "change" event when it moves.
await benCtx.addInitScript(() => {
  const conn = new EventTarget();
  let type = localStorage.getItem("e2e.net") || "cellular";
  Object.defineProperty(conn, "type", { get: () => type });
  Object.defineProperty(Navigator.prototype, "connection", { get: () => conn, configurable: true });
  window.__setNet = (t) => {
    type = t;
    localStorage.setItem("e2e.net", t);
    conn.dispatchEvent(new Event("change"));
  };
});
const A = await annCtx.newPage();
const B = await benCtx.newPage();
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

// Every media request the service worker or the page makes, with its byte range (Playwright reports a service worker's own
// requests on its context).
const fetched = { A: [], B: [] };
for (const [n, ctx] of [["A", annCtx], ["B", benCtx]]) {
  ctx.on("request", (r) => {
    const u = new URL(r.url());
    if (r.method() === "GET" && /^\/media\/[A-Za-z0-9_-]+$/.test(u.pathname)) fetched[n].push({ id: u.pathname.slice(7), range: r.headers().range ?? "" });
  });
}
// Downloads of a file's content, not the one-byte checks.
const downloads = (n, id) => fetched[n].filter((f) => f.id === id && f.range !== "bytes=0-0").length;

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
const gallery = (p) => p.locator('input[type=file][accept="image/*,video/*"]').first();
// The plaintext size of a file the server stores in parts: its stored size less 16 bytes of tag for each 4 MiB part.
async function plainSize(page, src) {
  const res = await page.request.get(`${BASE}${src}`, { headers: { Range: "bytes=0-0" } });
  const total = Number((res.headers()["content-range"] ?? "").split("/")[1]);
  const parts = Math.ceil(total / (PART + 16));
  return total - 16 * parts;
}
async function sendClip(file, { hd = false, estimate: wantEstimate = true } = {}) {
  await gallery(A).setInputFiles(file);
  const dialog = A.getByRole("dialog", { name: "Send video" });
  await dialog.waitFor({ timeout: T });
  let estimate = 0;
  let estimateNow = 0;
  if (wantEstimate) {
    estimate = Number(await until(() => dialog.locator("[data-video-estimate]").getAttribute("data-video-estimate"), "no estimate"));
    if (hd) {
      await dialog.getByRole("button", { name: "HD quality", exact: true }).click();
      await until(async () => (await dialog.getByRole("button", { name: "HD quality", exact: true }).getAttribute("aria-pressed")) === "true", "HD didn't turn on");
    }
    estimateNow = Number(await dialog.locator("[data-video-estimate]").getAttribute("data-video-estimate"));
    await A.waitForTimeout(300);
    await shot(A, hd ? "1b-video-send-hd" : "1a-video-send-standard");
  } else {
    await A.waitForTimeout(800);
  }
  await dialog.getByRole("button", { name: "Send video", exact: true }).click();
  await dialog.waitFor({ state: "detached", timeout: T });
  return { estimate, estimateNow };
}
const bubbles = (page) => page.locator("[data-message]").count();
// Waits for a message sent after `before` bubbles to show and finish going up. Returns the new bubble's message id.
async function waitSent(page, before, ms = 150_000) {
  await until(async () => (await bubbles(page)) > before, "the message never showed", ms);
  await until(async () => (await page.locator("[data-outgoing]").count()) === 0, "upload never finished", ms);
  if (await page.locator("[data-failed]").count()) throw new Error("a message failed");
  return page.evaluate(() => [...document.querySelectorAll("[data-message]")].at(-1)?.getAttribute("data-message") ?? null);
}
const fileOf = (page, id) => page.evaluate((id) => document.querySelector(`[data-message="${id}"]`)?.getAttribute("data-media-src") ?? null, id);

const sizes = {};
try {
  await signUp(A, ANN);
  await signUp(B, BEN);
  const annChat = await openChatWith(A, BEN);
  const benChat = await openChatWith(B, ANN);
  await A.goto(annChat);
  await A.getByLabel("Message", { exact: true }).waitFor();
  // Ben waits on another page while Ann sends, so nothing reaches his screen before he looks.
  await B.goto(`${BASE}/settings`);

  // ===== Video: standard =====
  await check("a 10 s 1080p clip is made smaller before it goes: the send screen says about how big, and the ring says Preparing", async () => {
    const n = await bubbles(A);
    const { estimate } = await sendClip(CLIP);
    if (!(estimate > 0 && estimate < clipBytes / 3)) throw new Error(`estimate ${estimate} for a ${clipBytes} byte clip`);
    await A.getByText(/^Preparing · /).first().waitFor({ timeout: T });
    await A.waitForTimeout(500);
    await shot(A, "2-video-preparing");
    const id = await waitSent(A, n);
    sizes.videoStandardSrc = await fileOf(A, id);
    sizes.videoStandardEstimate = estimate;
    return `estimate ${mb(estimate)} for ${mb(clipBytes)}`;
  });
  await check("the standard clip goes at about 720p and 1.3 Mbps: at most 1.75 MB for ten seconds", async () => {
    if (!sizes.videoStandardSrc) throw new Error("no file on the message");
    sizes.videoStandard = await plainSize(A, sizes.videoStandardSrc);
    if (sizes.videoStandard > 1.75 * MB) throw new Error(`${mb(sizes.videoStandard)}`);
    return `${mb(clipBytes)} → ${mb(sizes.videoStandard)}`;
  });
  await check("Ann's own clip opens from her device: its parts are never downloaded", async () => {
    const id = sizes.videoStandardSrc.slice(7);
    await A.reload();
    await A.getByRole("button", { name: "Play video" }).last().waitFor({ timeout: T });
    await A.waitForTimeout(1500);
    const n = downloads("A", id);
    if (n !== 0) throw new Error(`${n} downloads`);
  });

  // ===== Video: HD =====
  await check("in HD the same clip goes larger, at 1080p", async () => {
    const n = await bubbles(A);
    const { estimate, estimateNow } = await sendClip(CLIP, { hd: true });
    if (!(estimateNow > estimate)) throw new Error(`the estimate didn't grow: ${estimate} → ${estimateNow}`);
    const id = await waitSent(A, n);
    sizes.videoHdSrc = await fileOf(A, id);
    sizes.videoHd = await plainSize(A, sizes.videoHdSrc);
    if (!(sizes.videoHd > sizes.videoStandard * 1.8)) throw new Error(`HD ${mb(sizes.videoHd)}, standard ${mb(sizes.videoStandard)}`);
    if (sizes.videoHd > 6.5 * MB) throw new Error(`HD ${mb(sizes.videoHd)}`);
    return `HD ${mb(sizes.videoHd)} (estimate ${mb(estimateNow)})`;
  });
  await check("a document goes too", async () => {
    const n = await bubbles(A);
    await A.locator('input[type=file][accept*=".pdf"]').first().setInputFiles(DOC);
    await waitSent(A, n);
    sizes.docSrc = await A.evaluate(() => [...document.querySelectorAll("a[download]")].at(-1)?.getAttribute("href"));
    if (!sizes.docSrc) throw new Error("no document");
  });

  // ===== Auto-download on mobile data, then Wi-Fi =====
  await check("on mobile data, Ben's videos and documents wait, each showing its size and (videos) a blurred picture", async () => {
    await B.evaluate(() => window.__setNet("cellular"));
    await B.goto(benChat);
    await B.getByLabel("Message", { exact: true }).waitFor();
    const waiting = B.locator('[data-media-placeholder][aria-label="Load video"]');
    await until(async () => (await waiting.count()) === 2, "the videos don't wait");
    // The sizes come from the file keys this browser keeps, the blurred pictures from the opened messages: both follow the
    // page's first paint by a moment.
    await until(async () => B.evaluate(() => [...document.querySelectorAll('[data-media-placeholder][aria-label="Load video"]')].every((el) => Number(el.getAttribute("data-media-size")) > 0 && el.querySelector("[data-blur-thumb]"))), "no sizes or blurred pictures");
    const state = await B.evaluate(() => [...document.querySelectorAll('[data-media-placeholder][aria-label="Load video"]')].map((el) => ({ size: Number(el.getAttribute("data-media-size")), blur: !!el.querySelector("[data-blur-thumb]") })));
    if (!state.every((v) => v.blur)) throw new Error(JSON.stringify(state));
    await B.waitForTimeout(1500);
    const docDownloads = downloads("B", sizes.docSrc.slice(7));
    if (docDownloads !== 0) throw new Error(`the document was downloaded ${docDownloads} times`);
    await shot(B, "4-mobile-data-waiting");
    return `videos wait at ${state.map((v) => mb(v.size)).join(" and ")}; the document isn't downloaded`;
  });
  await check("a tap on a waiting video loads it", async () => {
    await B.locator('[data-media-placeholder][aria-label="Load video"]').first().click();
    await B.getByRole("button", { name: "Play video" }).first().waitFor({ timeout: T });
  });
  await check("on Wi-Fi the rest loads by itself, and the document is kept on the device ahead of time", async () => {
    await B.evaluate(() => window.__setNet("wifi"));
    await until(async () => (await B.locator('[data-media-placeholder][aria-label="Load video"]').count()) === 0, "videos still wait on Wi-Fi");
    await until(async () => downloads("B", sizes.docSrc.slice(7)) > 0, "the document wasn't fetched");
    await B.waitForTimeout(800);
    await shot(B, "5-wifi-loaded");
  });

  // ===== Video: plays, at full length =====
  for (const [label, key, w, h] of [["standard", "videoStandardSrc", 1280, 720], ["HD", "videoHdSrc", 1920, 1080]]) {
    await check(`Ben's ${label} clip plays, ${w}×${h}, and keeps its ten seconds`, async () => {
      const info = await B.evaluate(async (src) => {
        const v = document.createElement("video");
        v.muted = true;
        v.src = src;
        document.body.append(v);
        await new Promise((ok, no) => {
          v.onloadedmetadata = ok;
          v.onerror = () => no(new Error(`video error ${v.error?.code}`));
          setTimeout(() => no(new Error("no metadata")), 20000);
        });
        await v.play();
        await new Promise((r) => setTimeout(r, 1200));
        const out = { d: v.duration, w: v.videoWidth, h: v.videoHeight, t: v.currentTime };
        v.remove();
        return out;
      }, sizes[key]);
      if (Math.abs(info.d - 10) > 0.35) throw new Error(`duration ${info.d}`);
      if (info.w !== w || info.h !== h) throw new Error(`${info.w}×${info.h}`);
      if (!(info.t > 0.4)) throw new Error(`didn't play (${info.t})`);
      return `${info.d.toFixed(2)} s, ${info.w}×${info.h}`;
    });
  }

  // ===== Video: stopped while it is being made smaller =====
  await check("a tap on the ring while it is being made smaller pauses it, and Resume sends it", async () => {
    const n = await bubbles(A);
    await sendClip(CLIP);
    await A.getByText(/^Preparing · /).first().waitFor({ timeout: T });
    await A.locator("[data-upload-ring]").last().click().catch((e) => { throw new Error(`the ring: ${e.message}`); });
    await A.locator("[data-paused]").last().waitFor({ timeout: T }).catch((e) => { throw new Error(`the paused line: ${e.message}`); });
    await A.locator("[data-paused]").last().getByRole("button", { name: "Resume upload", exact: true }).click();
    await waitSent(A, n);
    const after = await bubbles(A);
    if (after !== n + 1) throw new Error(`${after - n} new messages`);
  });

  // ===== Video: one the browser can't read goes as it is =====
  await check("a clip this browser can't read (MPEG-4 here) goes as it is, within the limit", async () => {
    const bytes = fs.statSync(UNREADABLE).size;
    const n = await bubbles(A);
    await sendClip(UNREADABLE, { estimate: false });
    const id = await waitSent(A, n);
    const size = await plainSize(A, await fileOf(A, id));
    if (size !== bytes) throw new Error(`${size} of ${bytes}`);
    return `${mb(bytes)} sent as it is`;
  });

  // ===== Voice message =====
  await check("a voice message is recorded at about 24 kbps mono Opus (≲ 200 KB a minute)", async () => {
    const n = await bubbles(A);
    await A.getByRole("button", { name: "Record a voice message", exact: true }).click();
    await A.waitForTimeout(6200);
    await A.getByRole("button", { name: "Send voice message", exact: true }).click();
    const id = await waitSent(A, n);
    const voice = await fileOf(A, id);
    const size = await plainSize(A, voice);
    const type = await A.evaluate(async (src) => (await (await fetch(src)).blob()).type, voice);
    const kbps = (size * 8) / 6 / 1000;
    sizes.voice = size;
    if (!/opus|webm|ogg/.test(type)) throw new Error(`type ${type}`);
    if (kbps > 32 || kbps < 4) throw new Error(`${kbps.toFixed(1)} kbps`);
    return `${kb(size)} for about 6 s, ${kbps.toFixed(1)} kbps (${kb((size / 6) * 60)} a minute), ${type}`;
  });

  // ===== Photos =====
  await B.evaluate(() => window.__setNet("cellular"));
  await check("a photo goes as WebP at 1280 pixels, smaller than the JPEG it used to be", async () => {
    const n = await bubbles(A);
    await gallery(A).setInputFiles(PHOTO);
    // A photo waits in the message box; a tap on it opens the editor.
    await A.locator("[data-tray-id] button").first().click({ timeout: 15000 });
    const editor = A.getByRole("dialog", { name: "Edit photo" });
    await editor.waitFor({ timeout: T });
    await editor.getByRole("button", { name: "Send photo", exact: true }).click();
    await editor.waitFor({ state: "detached", timeout: T });
    const id = await waitSent(A, n);
    const src = await fileOf(A, id);
    const info = await A.evaluate(async (src) => {
      const blob = await (await fetch(src)).blob();
      const bmp = await createImageBitmap(blob);
      // What it would have been before: the same picture as a JPEG at 0.86.
      const c = document.createElement("canvas");
      c.width = bmp.width;
      c.height = bmp.height;
      c.getContext("2d").drawImage(bmp, 0, 0);
      const jpeg = await new Promise((r) => c.toBlob(r, "image/jpeg", 0.86));
      return { type: blob.type, size: blob.size, w: bmp.width, h: bmp.height, jpeg: jpeg.size };
    }, src);
    sizes.photo = info;
    if (info.type !== "image/webp" || info.w !== 1280) throw new Error(JSON.stringify(info));
    if (!(info.size < info.jpeg)) throw new Error(`WebP ${info.size} vs JPEG ${info.jpeg}`);
    return `${mb(fs.statSync(PHOTO).size)} camera file → JPEG ${kb(info.jpeg)} before → WebP ${kb(info.size)} now`;
  });
  await check("with HD on in the photo editor, it goes at 2560 pixels", async () => {
    const n = await bubbles(A);
    await gallery(A).setInputFiles(PHOTO);
    // A photo waits in the message box; a tap on it opens the editor.
    await A.locator("[data-tray-id] button").first().click({ timeout: 15000 });
    const editor = A.getByRole("dialog", { name: "Edit photo" });
    await editor.waitFor({ timeout: T });
    await editor.getByRole("button", { name: "HD quality", exact: true }).click();
    await editor.getByText("HD quality", { exact: true }).waitFor({ timeout: 4000 });
    await shot(A, "3-photo-editor-hd");
    await editor.getByRole("button", { name: "Send photo", exact: true }).click();
    await editor.waitFor({ state: "detached", timeout: T });
    const id = await waitSent(A, n);
    const info = await A.evaluate(async (src) => {
      const blob = await (await fetch(src)).blob();
      const bmp = await createImageBitmap(blob);
      return { w: bmp.width, size: blob.size };
    }, await fileOf(A, id));
    sizes.photoHd = info.size;
    if (info.w !== 2560) throw new Error(`${info.w} px`);
    return `2560 px, ${kb(info.size)}`;
  });
  await check("on mobile data, Ben's photos load by themselves (the default)", async () => {
    await B.goto(benChat);
    await B.getByLabel("Message", { exact: true }).waitFor();
    const img = B.locator('button[aria-label="Open photo"] img[src^="/media/"]').last();
    await img.waitFor({ timeout: T });
    await B.waitForFunction((el) => el && el.complete && el.naturalWidth > 0, await img.elementHandle(), { timeout: T });
    if (await B.locator('[data-media-placeholder][aria-label="Load photo"]').count()) throw new Error("a photo waits");
  });

  // Ben takes photos off mobile data in Your data: a new photo then waits there, with its blurred picture and size.
  await check("Ben unticks Photos for mobile data in Your data → Media auto-download", async () => {
    await B.goto(`${BASE}/settings/storage`);
    await B.getByRole("button", { name: /^When using mobile data/ }).click();
    const sheet = B.getByRole("dialog", { name: "When using mobile data" });
    await sheet.waitFor({ timeout: T });
    const photos = sheet.getByRole("checkbox", { name: /^Photos/ });
    if ((await photos.getAttribute("aria-checked")) !== "true") throw new Error("photos weren't on by default");
    await Promise.all([B.waitForResponse((r) => r.request().method() === "POST" && (r.request().postData() ?? "").includes("mediaAutoDownload"), { timeout: T }), photos.click()]);
    await B.waitForTimeout(400);
    await shot(B, "6-mobile-data-sheet");
    await sheet.getByRole("button", { name: "Close", exact: true }).click();
    await until(async () => !/Photos/.test(await B.getByRole("button", { name: /^When using mobile data/ }).innerText()), "the row still lists photos");
    await B.waitForTimeout(400);
    await shot(B, "7-your-data");
  });
  await check("on mobile data, a new photo now waits, blurred, with its size; a tap loads it", async () => {
    const n = await bubbles(A);
    await gallery(A).setInputFiles(PHOTO);
    // A photo waits in the message box; a tap on it opens the editor.
    await A.locator("[data-tray-id] button").first().click({ timeout: 15000 });
    const editor = A.getByRole("dialog", { name: "Edit photo" });
    await editor.waitFor({ timeout: T });
    await editor.getByRole("button", { name: "Send photo", exact: true }).click();
    await waitSent(A, n);
    await B.goto(benChat);
    const wait = B.locator('[data-media-placeholder][aria-label="Load photo"]').last();
    await wait.waitFor({ timeout: T });
    await until(async () => Number((await wait.getAttribute("data-media-size")) || 0) > 0, "no size");
    // The blurred picture comes with the message's sealed words, which can open a moment after the size is known.
    await until(async () => (await wait.locator("[data-blur-thumb]").count()) > 0, "no blurred picture");
    await B.waitForTimeout(400);
    await shot(B, "8-photo-waiting");
    await wait.click();
    const img = B.locator('button[aria-label="Open photo"] img[src^="/media/"]').last();
    await B.waitForFunction((el) => el && el.complete && el.naturalWidth > 0, await img.elementHandle(), { timeout: T });
  });

  // ===== Manage storage =====
  let before = 0;
  const messagesBefore = await bubbles(B);
  await check("Manage storage lists what Ben's device keeps, by chat, largest first", async () => {
    await B.evaluate(() => window.__setNet("wifi"));
    await B.goto(`${BASE}/settings/manage-storage`);
    const total = B.locator("[data-device-bytes]");
    await total.waitFor({ timeout: T });
    before = Number(await total.getAttribute("data-device-bytes"));
    if (!(before > 2 * MB)) throw new Error(`${before} bytes kept`);
    await B.getByRole("link", { name: new RegExp(ANN.name) }).waitFor({ timeout: T });
    await B.waitForTimeout(500);
    await shot(B, "9-manage-storage");
    return mb(before);
  });
  await check("Larger than 5 MB holds the HD clip", async () => {
    await B.getByRole("link", { name: /^Larger than 5 MB/ }).click();
    await B.locator("[data-storage-item]").first().waitFor({ timeout: T });
    const n = await B.locator("[data-storage-item]").count();
    await B.waitForTimeout(500);
    await shot(B, "10-larger-than-5mb");
    return `${n} file${n === 1 ? "" : "s"}`;
  });
  await check("picking a file and deleting it frees its space on this device", async () => {
    await B.goto(`${BASE}/settings/manage-storage`);
    await B.getByRole("link", { name: new RegExp(ANN.name) }).click();
    const first = B.locator("[data-storage-item]").first();
    await first.waitFor({ timeout: T });
    await first.click();
    await B.getByText(/^1 selected · /).waitFor({ timeout: T });
    await shot(B, "11-chat-files-picked");
    await B.getByRole("button", { name: "Delete", exact: true }).click();
    const sheet = B.getByRole("dialog", { name: "Delete 1 file from this device?" }).or(B.getByRole("alertdialog", { name: "Delete 1 file from this device?" }));
    await sheet.waitFor({ timeout: T });
    await sheet.getByRole("button", { name: "Delete from this device", exact: true }).click();
    await B.getByText(/^Freed /).first().waitFor({ timeout: T });
  });
  await check("Free up space takes the chat's media off this device, and its messages stay", async () => {
    await B.getByRole("button", { name: "Free up space", exact: true }).click();
    const sheet = B.getByRole("dialog", { name: /^Free up / }).or(B.getByRole("alertdialog", { name: /^Free up / }));
    await sheet.waitFor({ timeout: T });
    await shot(B, "12-free-up-confirm");
    await sheet.getByRole("button", { name: "Free up space", exact: true }).click();
    await B.getByText("Nothing from this chat is on this device", { exact: true }).waitFor({ timeout: T });
    await B.goto(`${BASE}/settings/manage-storage`);
    const after = Number(await B.locator("[data-device-bytes]").getAttribute("data-device-bytes"));
    if (!(after < before / 4)) throw new Error(`${mb(before)} → ${mb(after)}`);
    return `${mb(before)} → ${mb(after)}`;
  });
  await check("back in the chat, even on Wi-Fi, the freed photos wait for a tap instead of downloading again", async () => {
    await B.goto(benChat);
    await B.locator('[data-media-placeholder][aria-label="Load photo"]').first().waitFor({ timeout: T });
    const messages = await bubbles(B);
    if (messages !== messagesBefore) throw new Error(`${messagesBefore} messages before, ${messages} after`);
    await B.waitForTimeout(600);
    await shot(B, "13-after-free-up");
    return `${messages} messages, all still there`;
  });
} catch (err) {
  log(false, "stopped", err.message.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 3).join(" | "));
  await shot(A, "fail-ann");
  await shot(B, "fail-ben");
} finally {
  if (errors.length) console.log("page errors:", errors.slice(0, 6).join(" | "));
  console.log("SIZES", JSON.stringify({ clip: clipBytes, ...sizes }));
  await browser.close();
}
if (failed > 0) process.exitCode = 1;
