// Media auto-download, kind by kind and network by network, as WhatsApp's Storage and data, and the rules Parley adds on
// top. Your data → Media auto-download has a list for mobile data, one for Wi-Fi and one for roaming, each with Photos,
// Audio, Videos and Documents, and what loads by itself follows the list for the network the browser says it is on (a
// desktop browser counts as Wi-Fi; only the Android app can tell roaming apart). Media from people who aren't your
// contacts waits for a tap whatever the lists say (on by default), and each chat can say Always or Never for itself.
//
// First the rules on their own (lib/auto-download.ts). Then: Ben unticks Photos and Audio on Wi-Fi and ticks Documents for
// roaming. Ann, who isn't his contact, sends a photo, a video and a voice message: in her message request all three wait,
// and the placeholders say she isn't one of his contacts. Ben accepts: now the video loads by itself, and the photo and
// voice message wait as his Wi-Fi list says. A tapped photo stays loaded on this browser. Later he ticks Audio again, and a
// new voice message is ready before anyone taps. Then Chat info → Media auto-download: Never holds Ann's next video back,
// and Always loads her next photo though Photos is off. Settings saved before the lists (one choice per kind) read the
// same.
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
const ANN = { name: "Ann Auto", handle: `annauto${R}`, pw: "auto-Pass-1" };
const BEN = { name: "Ben Auto", handle: `benauto${R}`, pw: "auto-Pass-2" };
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// ===== The rules on their own =====
{
  const { listedOn, waitReason } = await import("../lib/auto-download.ts");
  const lists = { mediaAutoDownload: { photos: "cellular", videos: "wifi", audio: "cellular", documents: "wifi" }, mediaRoaming: [], mediaStrangersTap: true };
  const contact = { chat: "default", stranger: false, screened: false };
  const stranger = { ...contact, stranger: true };
  log(waitReason(lists, "photos", "mobile", contact) === null && waitReason(lists, "photos", "roaming", contact) === "list", "roaming has its own list, empty by default, while mobile data loads photos");
  log(JSON.stringify(listedOn({ ...lists, mediaRoaming: ["documents"] }, "roaming")) === JSON.stringify(["documents"]), "a kind ticked for roaming loads while roaming, and only that kind");
  log(waitReason(lists, "photos", "wifi", stranger) === "stranger", "a photo from someone who isn't a contact waits on Wi-Fi, though the list allows it");
  log(waitReason({ ...lists, mediaStrangersTap: false }, "photos", "wifi", stranger) === null, "with that switch off, it follows the list");
  log(waitReason(lists, "videos", "mobile", { ...contact, chat: "always" }) === null, "a chat set to Always loads a video on mobile data, which the list leaves out");
  log(waitReason(lists, "photos", "wifi", { ...stranger, chat: "always" }) === null, "Always loads a stranger's media in a chat you've said yes to");
  log(waitReason(lists, "photos", "wifi", { ...stranger, chat: "always", screened: true }) === "stranger", "but not in a message request you haven't accepted");
  log(waitReason(lists, "photos", "wifi", { ...contact, chat: "never" }) === "chat", "a chat set to Never waits whatever the list says");
}

const photo = path.join(OUT, "photo.jpg");
const photo2 = path.join(OUT, "photo2.jpg");
const clip = path.join(OUT, "clip.webm");
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "testsrc2=size=640x480", "-frames:v", "1", photo]);
execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "mandelbrot=size=640x480", "-frames:v", "1", photo2]);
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
  await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("button", { name: "Create account", exact: true }).click();
  await p.locator("#auth-birthDate").fill("2000-01-01");
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("First name", { exact: true }).fill(who.name);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Username", { exact: true }).fill(who.handle);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Password", { exact: true }).fill(who.pw);
  await p.locator("form button[type=submit]").click();
  await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await p.waitForURL("**/setup", { timeout: T });
  await p.getByRole("button", { name: "Skip setup", exact: true }).click();
  await p.waitForURL("**/chats", { timeout: T });
}

// Waits for the save itself: the POST whose body carries the setting, so leaving the page can't lose it.
const saved = (p, key) => p.waitForResponse((r) => r.request().method() === "POST" && (r.request().postData() ?? "").includes(key), { timeout: T });

// One kind's box in one network's list (Your data → Media auto-download).
const LIST_NAMES = { wifi: "When connected on Wi-Fi", mobile: "When using mobile data", roaming: "When roaming" };
async function openList(p, network) {
  await p.goto(`${BASE}/settings/storage`);
  const name = LIST_NAMES[network];
  await p.getByRole("button", { name: new RegExp(`^${name}`) }).click();
  const sheet = p.getByRole("dialog", { name });
  await sheet.waitFor({ timeout: T });
  return sheet;
}
async function setKind(p, network, kind, on) {
  const sheet = await openList(p, network);
  const box = sheet.getByRole("checkbox", { name: new RegExp(`^${kind}`) });
  if (((await box.getAttribute("aria-checked")) === "true") !== on) {
    await Promise.all([saved(p, network === "roaming" ? "mediaRoaming" : "mediaAutoDownload"), box.click()]);
  }
  await sheet.getByRole("button", { name: "Close", exact: true }).click();
}
async function recordNote(p) {
  await p.getByRole("button", { name: "Record a voice message", exact: true }).click();
  await p.waitForTimeout(1200);
  await p.getByRole("button", { name: "Send voice message", exact: true }).click();
}
async function sendPhoto(p, file) {
  await p.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(file);
  // A photo waits in the message box; a tap on it opens the editor.
  await p.locator("[data-tray-id] button").first().click({ timeout: 15000 });
  const editor = p.getByRole("dialog", { name: "Edit photo" });
  await editor.waitFor({ timeout: T });
  await editor.getByRole("button", { name: "Send photo", exact: true }).click();
  await editor.waitFor({ state: "detached", timeout: T });
}
async function sendVideo(p) {
  // A video from the gallery opens its send screen (caption, view once) first.
  await p.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(clip);
  await p.getByRole("dialog", { name: "Send video" }).getByRole("button", { name: "Send video", exact: true }).click();
}
// Waits until nothing on Ann's screen is still uploading, so what she sent is on the server before Ben looks.
async function uploaded(p) {
  await p.waitForTimeout(400);
  await p.waitForFunction(() => !document.querySelector("[data-upload-ring]"), null, { timeout: T });
  await p.waitForTimeout(600);
}
// Chat info → Media auto-download, set to one of Default, Always, Never. The sheet closes once the choice is saved.
async function setChatMedia(p, chatId, choice) {
  await p.goto(`${BASE}/chats/${chatId}/info`);
  await p.getByRole("button", { name: /^Media auto-download/ }).click({ timeout: T });
  const sheet = p.getByRole("menu", { name: "Media auto-download" });
  await sheet.waitFor({ timeout: T });
  await Promise.all([saved(p, "mediaDownload"), sheet.getByRole("menuitemradio", { name: new RegExp(`^${choice}`) }).click()]);
  await sheet.waitFor({ state: "detached", timeout: T }).catch(() => {});
  return (await p.getByRole("button", { name: /^Media auto-download/ }).innerText()).replace(/\s+/g, " ");
}
// What Ben's open chat shows after a fresh load, once `videos` videos and `photos` photos are there (shown or waiting) and
// the media has had time to load by itself.
async function benSees(chatId, { videos = 0, photos = 0 } = {}, settle = 2500) {
  await B.evaluate(() => localStorage.removeItem("parley.loadedMedia"));
  await B.goto(`${BASE}/chats/${chatId}`);
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T }).catch(() => {});
  await B.locator("[data-bubble]").last().waitFor({ timeout: T });
  await B.waitForFunction(
    ([v, ph]) =>
      document.querySelectorAll('button[aria-label="Load video"], button[aria-label="Play video"]').length >= v &&
      document.querySelectorAll('button[aria-label="Load photo"], button[aria-label="Open photo"]').length >= ph,
    [videos, photos],
    { timeout: T },
  );
  await B.waitForTimeout(settle);
  return {
    photosWaiting: await B.getByRole("button", { name: "Load photo", exact: true }).count(),
    videosWaiting: await B.getByRole("button", { name: "Load video", exact: true }).count(),
    videosShown: await B.getByRole("button", { name: "Play video", exact: true }).count(),
    notContact: await B.locator("[data-media-placeholder] [data-media-why]").count(),
    voices: await B.evaluate(() => window.__audioSrc.length),
  };
}

try {
  await signUp(A, ANN);
  await signUp(B, BEN);

  // ===== Ben's lists =====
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

  // Roaming: a third list, empty by default. A computer can't tell when it is roaming, and the sheet says so.
  const roamingRow = (await B.getByRole("button", { name: /^When roaming/ }).innerText()).replace(/\s+/g, " ");
  log(/No media/.test(roamingRow), "When roaming loads no media by itself by default", roamingRow);
  await setKind(B, "roaming", "Documents", true);
  await B.reload();
  const roamingAfter = (await B.getByRole("button", { name: /^When roaming/ }).innerText()).replace(/\s+/g, " ");
  const roamingSheet = await openList(B, "roaming");
  await B.screenshot({ path: path.join(OUT, "roaming-list.png") });
  await roamingSheet.getByRole("button", { name: "Close", exact: true }).click();
  log(/Documents/.test(roamingAfter) && !/Photos/.test(roamingAfter), "ticking Documents for roaming is saved, on its own", roamingAfter);
  log((await B.getByRole("button", { name: /^When connected on Wi-Fi/ }).innerText()).includes("Videos"), "the roaming list leaves the Wi-Fi list as it was");

  // From people who aren't your contacts: only when you tap, on by default.
  const strangers = B.getByRole("switch", { name: "Only when you tap, from people who aren’t your contacts", exact: true });
  log((await strangers.getAttribute("aria-checked")) === "true", "media from people who aren't your contacts waits for a tap by default");

  // ===== Ann sends Ben a photo, a video and a voice note =====
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const annChat = A.url().match(/\/chats\/([^/?]+)/)[1];
  await sendPhoto(A, photo);
  await sendVideo(A);
  await recordNote(A);
  await uploaded(A);

  // Ben opens it from Message requests on a computer (Wi-Fi). Ann isn't his contact: all three wait, though his Wi-Fi
  // list loads videos, and the placeholders say why.
  await B.goto(`${BASE}/chats`);
  await B.getByRole("button", { name: /^Message requests/ }).click({ timeout: T });
  await B.getByText(ANN.name, { exact: false }).first().click({ timeout: T });
  await B.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const benChat = B.url().match(/\/chats\/([^/?]+)/)[1];
  await B.getByRole("button", { name: "Load photo", exact: true }).waitFor({ timeout: T });
  await B.getByRole("button", { name: "Play voice message", exact: true }).waitFor({ timeout: T });
  await B.waitForTimeout(2500);
  const inRequest = {
    photosWaiting: await B.getByRole("button", { name: "Load photo", exact: true }).count(),
    videosWaiting: await B.getByRole("button", { name: "Load video", exact: true }).count(),
    videosShown: await B.getByRole("button", { name: "Play video", exact: true }).count(),
    notContact: await B.locator("[data-media-placeholder] [data-media-why]").count(),
    noteText: (await B.locator("[data-media-why]").first().innerText().catch(() => "")).trim(),
    voices: await B.evaluate(() => window.__audioSrc.length),
  };
  await B.screenshot({ path: path.join(OUT, "request-waiting.png") });
  log(
    inRequest.photosWaiting === 1 && inRequest.videosWaiting === 1 && inRequest.videosShown === 0 && inRequest.voices === 0,
    "in a message request from someone who isn't a contact, the photo, the video and the voice message all wait for a tap",
    JSON.stringify(inRequest),
  );
  log(inRequest.notContact === 2 && inRequest.noteText === "Not one of your contacts", "the photo's and the video's placeholders say she isn't one of his contacts", JSON.stringify(inRequest));

  // Ben accepts the request: now Ann is his contact, and only his lists decide.
  await B.getByRole("button", { name: "Accept", exact: true }).click({ timeout: T });
  await B.waitForTimeout(800);
  const accepted = await benSees(benChat, { videos: 1, photos: 1 });
  await B.screenshot({ path: path.join(OUT, "accepted.png") });
  log(
    accepted.photosWaiting === 1 && accepted.videosWaiting === 0 && accepted.videosShown === 1 && accepted.voices === 0 && accepted.notContact === 0,
    "once accepted, the video loads by itself, and the photo (blurred, with its size) and the voice message wait as the Wi-Fi list says, with no stranger note",
    JSON.stringify(accepted),
  );
  const placeholder = B.getByRole("button", { name: "Load photo", exact: true });
  const blurred = await B.locator('[data-media-placeholder][aria-label="Load photo"] [data-blur-thumb]').count();
  const photoSize = Number((await placeholder.getAttribute("data-media-size")) || 0);
  log(blurred === 1 && photoSize > 0, "the waiting photo shows its blurred picture and its size", JSON.stringify({ blurred, photoSize }));

  // Nor do the lists of what was shared fetch it: Chat info's latest photos, and Media, links and docs.
  const fetched = [];
  const listen = (r) => r.resourceType() === "image" && /\/media\//.test(r.url()) && fetched.push(r.url());
  B.on("request", listen);
  await B.goto(`${BASE}/chats/${benChat}/info`);
  await B.locator("[data-media-block] [data-blur-thumb]").first().waitFor({ timeout: T });
  await B.waitForTimeout(1500);
  await B.screenshot({ path: path.join(OUT, "info-waiting.png") });
  await B.locator("[data-media-block]").getByText("Media, links and docs", { exact: true }).click();
  const all = B.getByRole("dialog", { name: "Media, links and docs" });
  await all.locator("[data-blur-thumb]").first().waitFor({ timeout: T });
  await B.waitForTimeout(1500);
  // The video's still, in the chat beside it, may load: videos do here.
  const stills = await B.evaluate(() => [...document.querySelectorAll("[aria-label='Play video'] img")].map((e) => e.src));
  const loadedInLists = await B.locator("[data-media-block] img[src*='/media/'], [role=dialog] img[src*='/media/']").count();
  B.off("request", listen);
  const others = fetched.filter((u) => !stills.includes(u));
  log(loadedInLists === 0 && others.length === 0, "Chat info and Media, links and docs show it blurred too, and fetch nothing", JSON.stringify({ loadedInLists, others }));
  await B.goto(`${BASE}/chats/${benChat}`);
  await placeholder.waitFor({ timeout: T });

  // A tap loads the photo, and play loads the voice message.
  await placeholder.click();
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

  // ===== Chat info → Media auto-download =====
  // Never: Ann's next video waits, though the Wi-Fi list loads videos.
  const neverRow = await setChatMedia(B, benChat, "Never");
  log(/Never: waits for a tap/.test(neverRow), "Chat info says the chat is set to Never", neverRow);
  await A.goto(`${BASE}/chats/${annChat}`);
  await sendVideo(A);
  await uploaded(A);
  const never = await benSees(benChat, { videos: 2, photos: 1 });
  await B.screenshot({ path: path.join(OUT, "chat-never.png") });
  log(never.videosWaiting >= 1 && never.notContact === 0, "with the chat set to Never, Ann's new video waits for a tap", JSON.stringify(never));

  // Always: Ann's next photo loads by itself, though Photos is off for Wi-Fi, and so does the video that waited.
  const alwaysRow = await setChatMedia(B, benChat, "Always");
  log(/Always: loads by itself/.test(alwaysRow), "Chat info says the chat is set to Always", alwaysRow);
  await A.goto(`${BASE}/chats/${annChat}`);
  await sendPhoto(A, photo2);
  await uploaded(A);
  const always = await benSees(benChat, { videos: 2, photos: 2 });
  await B.screenshot({ path: path.join(OUT, "chat-always.png") });
  log(always.photosWaiting === 0 && always.videosWaiting === 0, "with the chat set to Always, the new photo and the video load by themselves, whatever the Wi-Fi list says", JSON.stringify(always));

  // Back to Default: the lists decide again.
  const defaultRow = await setChatMedia(B, benChat, "Default");
  log(/Default: as Settings says/.test(defaultRow), "Default puts the chat back on the lists in Settings", defaultRow);

  // The strangers' switch can be turned off, and that is saved.
  await B.goto(`${BASE}/settings/storage`);
  await Promise.all([saved(B, "mediaStrangersTap"), strangers.click()]);
  await B.reload();
  log((await strangers.getAttribute("aria-checked")) === "false", "turning off \"only when you tap\" for people who aren't contacts is saved");
  await Promise.all([saved(B, "mediaStrangersTap"), strangers.click()]);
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
