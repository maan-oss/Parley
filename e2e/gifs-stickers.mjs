// GIFs and stickers beyond WhatsApp, across a computer (Ada) and a phone (Ben), against the GIPHY stand-in in
// e2e/mock-services.mjs. Start the stand-in, then the server pointed at it:
//
//   node e2e/mock-services.mjs &
//   PARLEY_GIPHY_URL=http://localhost:3199 PARLEY_GIPHY_KEY=stand-in npm start
//   PARLEY_URL=http://localhost:3000 CHROME_PATH=/path/to/chromium DATABASE_URL=... node e2e/gifs-stickers.mjs
//
// GIF search through Parley's server: trending, a search, its next page, categories, no results and GIPHY failing, with
// "Powered by GIPHY"; the browser never asking GIPHY (or the stand-in) for anything, and every request GIPHY got coming
// from the server with no cookie, referrer, account or browser in it. A GIF sent from search reaching the phone as a
// sealed clip from /media that loops silently with GIF on it, kept under Recent, added to Your GIFs from the chat and
// sent back from there. Make a GIF: a nine-second clip with sound cut to four seconds on its filmstrip, arriving without
// sound, and kept under Your GIFs. The video send screen's GIF switch for a short clip, and none for a long one. The
// sticker maker's Add text (face, colour, outline) on a photo; animated stickers from a video and from a GIF arriving as
// animated WebP; Your stickers sent as one pack, added on the phone with one tap and sent again from the pack's section.
// None of the GIF's GIPHY details, the pack's name or the files' plain bytes in the server's storage. Reduced motion
// keeping GIFs on their first frame. Needs ffmpeg with libvpx and libopus. Screenshots go to OUT.
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";
import { ALL_FORMATS, BufferSource, Input } from "mediabunny";
import { storedFinds } from "./support/stored.mjs";
import { withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const MOCK = process.env.MOCK_URL ?? "http://localhost:3199";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "gifs-stickers");
fs.mkdirSync(OUT, { recursive: true });
const PHOTO = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../public/marketing/people/smiling-selfie-portrait.jpg");
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Lovelace", handle: `ada${R}`, pw: "gifs-Pass-1" };
const BEN = { name: "Ben Okafor", handle: `ben${R}`, pw: "gifs-Pass-2" };
const PACK = `Pack ${R}`;
const T = 30000;

// The clips: nine seconds with sound (Make a GIF, an animated sticker, no GIF switch), three without (the GIF switch), and
// a moving GIF (an animated sticker, two seconds: at 12 frames a second that is 24 frames). They are made fresh each run: a
// clip left in the folder from an earlier run can be a different length, and the checks count on these lengths.
const LONG = path.join(OUT, "long.webm");
const SHORT = path.join(OUT, "short.webm");
const MOVING = path.join(OUT, "moving.gif");
try {
  const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
  ff(["-f", "lavfi", "-i", "testsrc2=duration=9:size=640x360:rate=24", "-f", "lavfi", "-i", "sine=frequency=440:duration=9", "-c:v", "libvpx", "-b:v", "500k", "-deadline", "realtime", "-cpu-used", "8", "-c:a", "libopus", "-shortest", LONG]);
  ff(["-f", "lavfi", "-i", "testsrc=duration=3:size=480x360:rate=24", "-c:v", "libvpx", "-b:v", "300k", "-deadline", "realtime", "-cpu-used", "8", SHORT]);
  ff(["-f", "lavfi", "-i", "testsrc2=duration=2:size=200x150:rate=10", MOVING]);
} catch {
  console.log("SKIP gifs-stickers: needs ffmpeg with libvpx and libopus on the PATH");
  process.exit(0);
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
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
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await page.getByLabel("Message", { exact: true }).waitFor();
}

async function sendText(page, text) {
  const box = page.getByLabel("Message", { exact: true });
  await box.fill(text);
  await box.press("Control+Enter");
}

async function openPanel(page, tab) {
  if (!(await page.locator("[data-emoji-panel]").isVisible().catch(() => false))) {
    await page.getByRole("button", { name: "Emoji and stickers", exact: true }).click();
    await page.locator("[data-emoji-panel]").waitFor({ timeout: 5000 });
  }
  await page.getByRole("tab", { name: tab, exact: true }).click();
  await page.locator(tab === "GIFs" ? "[data-gif-panel]" : "[data-sticker-create]").waitFor({ timeout: 8000 });
}

async function gifView(page, name) {
  await page.locator("[data-gif-panel]").getByRole("button", { name, exact: true }).click();
}

// A finger held on an element, as the message list sees it.
async function longPress(page, locator, ms = 700) {
  const box = await locator.boundingBox();
  const at = { clientX: box.x + box.width / 2, clientY: box.y + box.height / 2 };
  await locator.dispatchEvent("pointerdown", { pointerType: "touch", isPrimary: true, ...at });
  await page.waitForTimeout(ms);
  await locator.dispatchEvent("pointerup", { pointerType: "touch", isPrimary: true, ...at });
  // A real finger's lift is followed by a click, which the menu swallows (lib/swallow-click.ts) so it can't pick a row; this
  // lift has none, so the swallow waits 350 ms for one and would eat a tap made sooner.
  await page.waitForTimeout(400);
}

async function chooseFile(page, trigger, file) {
  const [chooser] = await Promise.all([page.waitForEvent("filechooser", { timeout: 5000 }), trigger.click()]);
  await chooser.setFiles(file);
}

// The bytes a page sees at an address (a sealed /media file comes back opened by the service worker).
const bytesAt = (page, src) =>
  page.evaluate(async (s) => {
    const buf = new Uint8Array(await (await fetch(s)).arrayBuffer());
    let bin = "";
    for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return btoa(bin);
  }, src).then((b64) => Buffer.from(b64, "base64"));

// A clip's length and whether it has sound, read with Mediabunny.
async function clipFacts(bytes) {
  const input = new Input({ source: new BufferSource(bytes), formats: ALL_FORMATS });
  try {
    return { duration: await input.computeDuration(), audio: (await input.getAudioTracks()).length, video: (await input.getVideoTracks()).length };
  } finally {
    input.dispose();
  }
}

// An animated WebP's frames, by its ANMF chunks.
function webpFrames(bytes) {
  if (bytes.toString("latin1", 0, 4) !== "RIFF" || bytes.toString("latin1", 8, 12) !== "WEBP" || bytes.toString("latin1", 12, 16) !== "VP8X") return 0;
  if (!(bytes[20] & 0x02)) return 0;
  let n = 0;
  for (let at = 12; at + 8 <= bytes.length; ) {
    const size = bytes.readUInt32LE(at + 4);
    if (bytes.toString("latin1", at, at + 4) === "ANMF") n += 1;
    at += 8 + size + (size & 1);
  }
  return n;
}

const giphyLog = async () => (await fetch(`${MOCK}/__giphy/log`)).json();

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
const outside = [];
for (const [n, p] of [["A", A], ["B", B]]) {
  p.on("pageerror", (e) => !/Failed to fetch/.test(e.message) && errors.push(`${n}: ${e.message}`));
  // Nothing the browser asks for may go to GIPHY or to its stand-in: only Parley's server talks to them.
  p.on("request", (r) => {
    const u = r.url();
    if (/giphy\.com/i.test(u) || u.startsWith(MOCK)) outside.push(`${n}: ${u}`);
  });
}

try {
  const reachable = await fetch(`${MOCK}/__giphy/reset`, { method: "POST" }).then((r) => r.ok, () => false);
  if (!reachable) throw new Error(`the GIPHY stand-in isn't answering at ${MOCK}: start node e2e/mock-services.mjs`);

  await signUp(A, ADA);
  await signUp(B, BEN);
  await openChatWith(A, BEN);
  await openChatWith(B, ADA);
  await sendText(A, "GIFs test");
  await B.locator("[data-bubble]").filter({ hasText: "GIFs test" }).waitFor({ timeout: T });
  const on = await A.evaluate(async () => (await fetch("/api/gifs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ list: "trending" }) })).status);
  if (on === 404) throw new Error("the server has no GIPHY key: start it with PARLEY_GIPHY_KEY=stand-in PARLEY_GIPHY_URL=http://localhost:3199");

  // ----- 1. GIF search through Parley -----
  await openPanel(A, "GIFs");
  const tabs = (await A.locator("[data-emoji-panel]").getByRole("tab").allInnerTexts()).join(",");
  log(tabs === "Emoji,GIFs,Stickers", "the panel has Emoji, GIFs and Stickers", tabs);
  await gifView(A, "Trending");
  const tiles = A.locator('[data-gif-results] [data-gif-tile^="g-"]');
  await check("Trending fills the GIF tab", tiles.first().waitFor({ timeout: 8000 }));
  const src = await tiles.first().locator("img").getAttribute("src");
  log(!!src && src.startsWith("/api/gifs/trend"), "each tile is loaded from Parley, not GIPHY", String(src));
  await check("its picture loads through the proxy", A.waitForFunction(() => {
    const img = document.querySelector("[data-gif-results] [data-gif-tile] img");
    return !!img && img.complete && img.naturalWidth === 200;
  }, null, { timeout: 8000 }));
  log(await A.locator("[data-giphy-credit]").isVisible(), "Powered by GIPHY shows under GIPHY's GIFs", await A.locator("[data-giphy-credit]").innerText().catch(() => ""));
  await A.waitForTimeout(500);
  await shot(A, "1-a-trending.png");

  await A.getByLabel("Search GIFs").fill("cat");
  await check("a search finds GIFs", A.locator('[data-gif-results] [data-gif-tile^="g-cat"]').first().waitFor({ timeout: 8000 }));
  const firstPage = await A.locator("[data-gif-results] [data-gif-tile]").count();
  log(firstPage === 24, "a page of 24", String(firstPage));
  await A.locator("[data-gif-list]").evaluate((el) => el.scrollTo({ top: el.scrollHeight }));
  await check("the next page comes as the list nears its end", A.waitForFunction(() => document.querySelectorAll("[data-gif-results] [data-gif-tile]").length === 30, null, { timeout: 8000 }));
  await shot(A, "2-a-search.png");

  let gl = await giphyLog();
  const search = gl.find((e) => e.path === "/v1/gifs/search" && e.query.q === "cat");
  // The key the server was started with (PARLEY_GIPHY_KEY), which the mock GIPHY was told to expect.
  const giphyKey = process.env.PARLEY_GIPHY_KEY || "stand-in";
  log(!!search && search.query.api_key === giphyKey, "the server asked GIPHY with its key", JSON.stringify(search?.query ?? {}));
  log(!!search && search.query.offset === "0" && !!gl.find((e) => e.path === "/v1/gifs/search" && e.query.offset === "24"), "and for the next page");
  const personal = gl.filter((e) => e.cookie || e.referer || e.forwardedFor || /Mozilla|Chrome/i.test(e.userAgent ?? "") || Object.keys(e.query).some((k) => /random_id|user|account|session/i.test(k)));
  log(gl.length > 0 && personal.length === 0, "nothing of the person reached GIPHY: no cookie, referrer, browser, address or id", personal.length ? JSON.stringify(personal[0]) : `${gl.length} requests`);
  log(gl.some((e) => e.path.startsWith("/media/") && e.path.endsWith("/200w.webp")), "the files came through the server too");

  await A.getByLabel("Search GIFs").fill("nothingmatches");
  await check("a search with no results says so", A.getByText("No GIFs found.").waitFor({ timeout: 8000 }));
  await A.getByLabel("Search GIFs").fill("boom");
  await check("GIPHY failing says GIFs can't be reached", A.getByText("GIFs can’t be reached right now.").waitFor({ timeout: 8000 }));
  log(await A.locator("[data-gif-panel]").getByRole("button", { name: "Try again" }).isVisible(), "with Try again");
  await gifView(A, "Categories");
  await check("Categories shows GIPHY's categories", A.locator("[data-gif-category=cats]").waitFor({ timeout: 8000 }));
  await A.locator("[data-gif-category=cats]").click();
  log((await A.getByLabel("Search GIFs").inputValue()) === "cats", "a category searches for itself");
  await check("and shows its GIFs", A.locator('[data-gif-results] [data-gif-tile^="g-cats"]').first().waitFor({ timeout: 8000 }));
  await shot(A, "3-a-categories.png");

  // ----- 2. A GIF goes sealed, and loops silently on the phone -----
  await A.getByLabel("Search GIFs").fill("");
  await gifView(A, "Trending");
  await tiles.first().waitFor({ timeout: 8000 });
  await A.waitForTimeout(400);
  await tiles.first().click();
  await check("the panel closes once a GIF is sent", A.locator("[data-emoji-panel]").waitFor({ state: "hidden", timeout: 3000 }));
  const bGif = B.locator("[data-gif-message] video").last();
  await check("Ben gets the GIF", bGif.waitFor({ timeout: T }));
  const bSrc = await bGif.getAttribute("src");
  log(!!bSrc && /^\/media\/[A-Za-z0-9_-]+$/.test(bSrc), "from Parley's sealed media, not from GIPHY or the proxy", String(bSrc));
  await bGif.scrollIntoViewIfNeeded();
  await check("it plays on a loop, silent", B.waitForFunction(() => {
    const v = [...document.querySelectorAll("[data-gif-message] video")].at(-1);
    return !!v && v.hasAttribute("data-playing") && v.loop && v.muted && v.readyState >= 2;
  }, null, { timeout: 15000 }));
  log(await B.locator("[data-gif-badge]").last().isVisible(), "GIF in its corner");
  const sent = await bytesAt(B, bSrc);
  log(sent.toString("latin1", 4, 8) === "ftyp", "it is GIPHY's MP4, opened on the phone", `${sent.length} bytes`);
  await shot(B, "4-b-gif.png");
  const gifMedia = bSrc.slice("/media/".length);
  const parts = await withDb((db) => db.all("SELECT idx FROM media_parts WHERE media_id = ?", gifMedia));
  const keys = parts.length ? parts.map((p) => `${gifMedia}.${p.idx}`) : [gifMedia];
  const plain = await storedFinds(["ftypisom", "ftypmp4"], keys);
  log(plain.size === 0, "the server keeps it sealed: none of its plain bytes", [...plain].join(","));
  log(outside.length === 0, "the browsers never asked GIPHY or its stand-in for anything", outside.slice(0, 3).join(" | "));

  await openPanel(A, "GIFs");
  await gifView(A, "Your GIFs");
  await check("the sent GIF is first under Recent", A.locator('[data-section=recent] [data-gif-tile="g-trend0000"]').waitFor({ timeout: 5000 }));
  await A.keyboard.press("Escape");

  // ----- 3. Your GIFs: from a chat, and sent back from there -----
  await longPress(B, B.locator("[data-gif-message] button").last());
  // A hold picks it; the picked bar's More has its menu.
  await B.getByRole("button", { name: "More", exact: true }).last().click();
  // Short menus: a GIF's own actions are folded under More.
  await B.getByRole("menu").getByRole("menuitem").first().waitFor({ timeout: T });
  const moreRow = B.getByRole("menu").getByRole("menuitem", { name: "More", exact: true });
  if (await moreRow.waitFor({ timeout: 2000 }).then(() => true, () => false)) await moreRow.click();
  await B.getByRole("menu").getByRole("menuitem", { name: "Add to Your GIFs" }).click();
  await check("a long press on a GIF in a chat adds it to Your GIFs", B.getByText("Added to Your GIFs").waitFor({ timeout: 8000 }));
  await B.getByLabel("Message", { exact: true }).click();
  await openPanel(B, "GIFs");
  await gifView(B, "Your GIFs");
  const fav = B.locator('[data-section=yours] [data-gif-tile^="m-"]').first();
  await check("it is under Favourites, kept on the phone", fav.waitFor({ timeout: 5000 }));
  await B.waitForTimeout(400);
  await shot(B, "5-b-your-gifs.png");
  const before = await A.locator("[data-gif-message]").count();
  await fav.click();
  await check("a GIF from Your GIFs sends again", A.waitForFunction((n) => document.querySelectorAll("[data-gif-message]").length > n, before, { timeout: T }));

  // ----- 4. Make a GIF: up to six seconds, without sound -----
  await openPanel(A, "GIFs");
  await gifView(A, "Your GIFs");
  await chooseFile(A, A.locator("[data-gif-make]"), LONG);
  const maker = A.locator("[data-gif-maker]");
  await check("a video opens Make a GIF", maker.waitFor({ timeout: 8000 }));
  await check("its trimmer starts at the six seconds it allows", A.locator("[data-trim-length='6']").waitFor({ timeout: 8000 }));
  await A.waitForFunction(() => document.querySelectorAll("[data-clip-trimmer] img").length >= 6, null, { timeout: 15000 }).catch(() => {});
  log((await A.locator("[data-clip-trimmer] img").count()) >= 6, "with the clip's filmstrip");
  await A.locator("[data-trim-handle=end]").focus();
  await A.keyboard.press("Shift+ArrowLeft");
  await A.keyboard.press("Shift+ArrowLeft");
  await check("the end handle moves by keyboard, a second at a time", A.locator("[data-trim-length='4']").waitFor({ timeout: 3000 }));
  await A.locator("[data-trim-handle=end]").focus();
  for (let i = 0; i < 4; i++) await A.keyboard.press("Shift+ArrowRight");
  log((await A.locator("[data-trim-length]").getAttribute("data-trim-length")) === "6", "and never past six seconds", await A.locator("[data-trim-length]").getAttribute("data-trim-length"));
  await A.keyboard.press("Shift+ArrowLeft");
  await A.keyboard.press("Shift+ArrowLeft");
  await A.waitForTimeout(600);
  await shot(A, "6-a-make-gif.png");
  const gifsBefore = await B.locator("[data-gif-message]").count();
  await A.locator("[data-gif-send]").click();
  await check("Make a GIF closes once it's made", maker.waitFor({ state: "detached", timeout: 60000 }));
  await check("Ben gets the GIF made", B.waitForFunction((n) => document.querySelectorAll("[data-gif-message] video").length > n && /^\/media\//.test([...document.querySelectorAll("[data-gif-message] video")].at(-1).getAttribute("src") ?? ""), gifsBefore, { timeout: 60000 }));
  const madeSrc = await B.locator("[data-gif-message] video").last().getAttribute("src");
  const made = await clipFacts(await bytesAt(B, madeSrc));
  log(made.video === 1 && made.audio === 0, "without its sound", JSON.stringify(made));
  log(made.duration > 3.5 && made.duration < 4.5, "four seconds of it, as cut", made.duration.toFixed(2));
  await openPanel(A, "GIFs");
  await gifView(A, "Your GIFs");
  await check("it's kept under Your GIFs", A.locator("[data-section=yours] [data-gif-tile]").first().waitFor({ timeout: 5000 }));
  await A.keyboard.press("Escape");

  // ----- 5. The video send screen's GIF switch -----
  const gallery = A.locator('input[type=file][accept="image/*,video/*"]').first();
  await gallery.setInputFiles(SHORT);
  const vs = A.locator("[data-video-send]");
  await vs.waitFor({ timeout: 8000 });
  await check("a clip of six seconds or less offers GIF", A.locator("[data-video-gif]").waitFor({ timeout: 8000 }));
  await A.locator("[data-video-gif]").click();
  log((await A.locator("[data-video-gif]").getAttribute("aria-pressed")) === "true", "GIF turns on");
  log((await A.locator("[data-video-estimate]").count()) === 0, "and the size and sound controls step aside");
  log(await vs.locator("video").evaluate((v) => v.muted), "its preview plays silent");
  await shot(A, "7-a-video-gif.png");
  const n2 = await B.locator("[data-gif-message]").count();
  await vs.getByRole("button", { name: "Send GIF", exact: true }).click();
  await check("it goes as a GIF", B.waitForFunction((n) => document.querySelectorAll("[data-gif-message]").length > n, n2, { timeout: 60000 }));
  await gallery.setInputFiles(LONG);
  await vs.waitFor({ timeout: 8000 });
  await A.locator("[data-video-estimate]").waitFor({ timeout: 8000 });
  log((await A.locator("[data-video-gif]").count()) === 0, "a nine-second clip doesn't offer GIF");
  await vs.getByRole("button", { name: "Don’t send this video" }).click();
  await vs.waitFor({ state: "detached", timeout: 5000 });

  // ----- 6. Add text on a sticker -----
  await openPanel(A, "Stickers");
  await chooseFile(A, A.locator("[data-sticker-create]"), PHOTO);
  const sm = A.locator("[data-sticker-maker]");
  await check("a photo opens the sticker maker", sm.waitFor({ timeout: 8000 }));
  await A.waitForFunction(() => {
    const send = document.querySelector("[data-sticker-send]");
    return !!send && !send.disabled;
  }, null, { timeout: 15000 });
  await A.locator("[data-sticker-add-text]").click();
  await A.locator("[data-sticker-text]").fill("Hi Ben");
  await A.locator("[data-sticker-font=impact]").click();
  await A.locator('[data-swatch="#ffd43b"]').click();
  await A.waitForTimeout(400);
  const ink = await A.locator("[data-sticker-maker] canvas[data-flight-source]").evaluate((c) => {
    const { data } = c.getContext("2d").getImageData(0, 0, c.width, c.height);
    let yellow = 0;
    let white = 0;
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
      if (a > 240 && r > 235 && g > 195 && g < 225 && b < 90) yellow += 1;
      if (a > 240 && r > 248 && g > 248 && b > 248) white += 1;
    }
    return { yellow, white };
  });
  log(ink.yellow > 400, "the words are drawn in the colour picked", JSON.stringify(ink));
  log(ink.white > 4000, "with a white outline round them and the sticker");
  await shot(A, "8-a-sticker-text.png");
  await A.locator("[data-sticker-send]").click();
  await check("the sticker with words goes", sm.waitFor({ state: "detached", timeout: 8000 }));
  await check("and reaches Ben", B.waitForFunction(() => {
    const img = [...document.querySelectorAll("[data-sticker-message=custom] img")].at(-1);
    return !!img && img.complete && img.naturalWidth === 512;
  }, null, { timeout: T }));

  // ----- 7. Animated stickers from a video and from a GIF -----
  for (const [file, what] of [[LONG, "a video"], [MOVING, "a GIF"]]) {
    await openPanel(A, "Stickers");
    await chooseFile(A, A.locator("[data-sticker-create]"), file);
    await check(`${what} opens the sticker maker for a moving sticker`, A.locator("[data-sticker-maker=moving]").waitFor({ timeout: 15000 }));
    const len = Number(await A.locator("[data-trim-length]").getAttribute("data-trim-length").catch(() => "0"));
    log(len > 0 && len <= 3, "up to three seconds of it", String(len));
    await A.waitForTimeout(600);
    await shot(A, `9-a-moving-${what === "a video" ? "video" : "gif"}.png`);
    const count = await B.locator("[data-sticker-message=custom] img").count();
    await A.locator("[data-sticker-send]").click();
    await check(`the moving sticker from ${what} is made`, A.locator("[data-sticker-maker]").waitFor({ state: "detached", timeout: 90000 }));
    await check("and reaches Ben", B.waitForFunction((n) => document.querySelectorAll("[data-sticker-message=custom] img").length > n, count, { timeout: T }));
    const stickerSrc = await B.locator("[data-sticker-message=custom] img").last().getAttribute("src");
    const frames = webpFrames(await bytesAt(B, stickerSrc));
    log(frames >= 12, "as an animated WebP", `${frames} frames`);
  }
  await B.waitForTimeout(600);
  await shot(B, "10-b-moving-stickers.png");

  // ----- 7b. GIPHY's own stickers: what is trending, and a topic -----
  await openPanel(A, "Stickers");
  const bar = A.getByRole("toolbar", { name: "Sticker packs" });
  await bar.getByRole("button", { name: "Trending", exact: true }).click();
  await check("Trending stickers show", A.locator("[data-giphy-sticker]").nth(8).waitFor({ timeout: 8000 }));
  await shot(A, "10b-trending.png");
  const had = await B.locator("[data-sticker-message=custom] img").count();
  await A.locator("[data-giphy-sticker]").first().click();
  await check("one of them reaches Ben as a sticker", B.waitForFunction((n) => document.querySelectorAll("[data-sticker-message=custom] img").length > n, had, { timeout: T }));
  // The panel opens again on the tab it was left on; Recent is one tap away.
  await A.getByRole("button", { name: "Emoji and stickers", exact: true }).click();
  await bar.getByRole("button", { name: "Recent", exact: true }).click();
  await check("and is first in Recent", A.locator('[data-section=recent] [data-sticker^="img:g-"]').first().waitFor({ timeout: 5000 }));
  await A.keyboard.press("Escape");
  await A.waitForTimeout(700);

  // ----- 8. Your stickers as one pack -----
  await openPanel(A, "Stickers");
  const own = await A.locator('[data-section=yours] [data-sticker^="img:"]').count();
  log(own === 3, "Your stickers holds the three made", String(own));
  await A.locator("[data-sticker-share-pack]").click();
  const sheet = A.locator("[data-sticker-pack-sheet]");
  await check("Send as pack opens its sheet", sheet.waitFor({ timeout: 5000 }));
  log((await sheet.locator('[role=checkbox][aria-checked="true"]').count()) === 3, "with every sticker picked");
  await sheet.getByLabel("Pack name").fill(PACK);
  await A.waitForTimeout(300);
  await shot(A, "11-a-pack-sheet.png");
  await sheet.locator("[data-pack-send]").click();
  const card = B.locator("[data-sticker-pack-card='3']").last();
  await check("Ben gets the pack as one card", card.waitFor({ timeout: T }));
  log((await card.innerText()).includes(PACK) && (await card.innerText()).includes("3 stickers"), "with its name and how many");
  await check("its stickers show on the card", B.waitForFunction(() => document.querySelectorAll("[data-sticker-pack-card] img, [data-sticker-pack-card] video").length >= 3, null, { timeout: T }));
  await card.scrollIntoViewIfNeeded();
  await B.waitForTimeout(500);
  await shot(B, "12-b-pack-card.png");
  await B.locator("[data-sticker-pack-add]").last().click();
  await check("one tap adds the whole pack", B.getByText("Pack added to your stickers").waitFor({ timeout: T }));
  await check("and the card says so", B.locator("[data-sticker-pack-add]").last().filter({ hasText: "Added to your stickers" }).waitFor({ timeout: 5000 }));
  await B.getByLabel("Message", { exact: true }).click();
  await openPanel(B, "Stickers");
  const added = B.locator("[data-added-pack]");
  await check("the pack has its own section in the Stickers tab", added.waitFor({ timeout: 5000 }));
  log((await added.innerText()).includes(PACK), "under its name");
  log((await added.locator("[data-sticker]").count()) === 3, "with all three stickers");
  await B.waitForTimeout(500);
  await shot(B, "13-b-added-pack.png");
  const fromPack = await A.locator("[data-sticker-message=custom]").count();
  await added.locator("[data-sticker]").first().click();
  await check("a sticker from the pack sends", A.waitForFunction((n) => document.querySelectorAll("[data-sticker-message=custom]").length > n, fromPack, { timeout: T }));

  // ----- 9. What the server keeps -----
  const found = await storedFinds([PACK, "/api/gifs/", "trend0000", "Y2lkPXN0YW5kaW4", "localhost:3199", '"gif":true', '"stickerPack"'], []);
  log(found.size === 0, "the server keeps none of the GIF's GIPHY details, the pack's name or the GIF mark", [...found].join(","));

  // ----- 10. Reduced motion -----
  // A GIF last, so it is among the messages the chat opens with after the reload.
  await openPanel(A, "GIFs");
  await gifView(A, "Your GIFs");
  const n3 = await B.locator("[data-gif-message]").count();
  await A.locator("[data-section=recent] [data-gif-tile]").first().click();
  await B.waitForFunction((n) => document.querySelectorAll("[data-gif-message]").length > n, n3, { timeout: T });
  await B.emulateMedia({ reducedMotion: "reduce" });
  await B.reload();
  const still = B.locator("[data-gif-message] video").last();
  await still.waitFor({ timeout: T });
  await still.scrollIntoViewIfNeeded();
  await B.waitForTimeout(1500);
  log(!(await still.getAttribute("data-playing")), "under reduced motion a GIF stays on its first frame");
  await openPanel(B, "GIFs");
  await gifView(B, "Trending");
  await B.locator("[data-gif-results] [data-gif-tile] img").first().waitFor({ timeout: 8000 });
  const tileSrc = await B.locator("[data-gif-results] [data-gif-tile] img").first().getAttribute("src");
  log(!!tileSrc && tileSrc.endsWith("/200w_s.gif"), "and the GIF tab shows each one's first frame", String(tileSrc));
  await shot(B, "14-b-reduced.png");

  gl = await giphyLog();
  log(gl.every((e) => !e.cookie && !e.referer && !/Mozilla|Chrome/i.test(e.userAgent ?? "")), "every request GIPHY got came from the server alone", `${gl.length} requests`);
  log(outside.length === 0, "and no browser ever asked GIPHY or its stand-in", outside.slice(0, 3).join(" | "));
  log(errors.length === 0, "no page errors", errors.join(" | "));
} catch (err) {
  failed += 1;
  console.log(`FAIL ${err.stack ?? err}`);
  await shot(A, "x-a-error.png");
  await shot(B, "x-b-error.png");
} finally {
  await browser.close();
}
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
