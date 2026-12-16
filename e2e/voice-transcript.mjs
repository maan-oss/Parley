// Voice message transcripts. The browser's speech recognition is stood in for by fakes, so the test checks the paths:
// - Ann's browser says it can recognize her language on the device, so her note is written down there (processLocally),
//   Ben reads the words under the note, and Settings says the recording doesn't leave the device.
// - When the language would need a download first, Ann's next note starts it and goes with the speech service as before,
//   and Settings says plainly that the speech service hears the recording.
// - With the setting off, Ann's next note goes without words. Ben's browser then writes it down from its menu
//   (Transcribe): on the device only, listening to the note's own audio track rather than the microphone, and the words
//   are never posted. They stay after a reload, the menu stops offering Transcribe, and the chat's search finds them.
// Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "voice-transcript");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Voice", handle: `annv${R}`, pw: "voice-pass-1" };
const BEN = { name: "Ben Voice", handle: `benv${R}`, pw: "voice-pass-2" };
const T = 30_000;
const PHRASE = "hello from the test";
const HEARD = "words heard on this device";
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// Stands in for Ann's recognizer: it hears PHRASE once it is stopped, if the test has asked for it. Its on-device
// recognition says "available" unless sessionStorage says otherwise; install() is counted.
const FAKE_RECOGNIZER = `
  (() => {
    class FakeRecognizer {
      constructor() { this.lang = ""; this.continuous = false; this.interimResults = false; this.onresult = null; this.onerror = null; this.onend = null; }
      start() {
        window.__recognizerStarted = (window.__recognizerStarted || 0) + 1;
        window.__lastLocal = this.processLocally === true;
      }
      stop() {
        setTimeout(() => {
          if (window.__hearPhrase && this.onresult) {
            this.onresult({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: window.__hearPhrase } }] });
          }
          if (this.onend) this.onend();
        }, 200);
      }
      abort() { if (this.onend) this.onend(); }
    }
    FakeRecognizer.prototype.processLocally = false;
    FakeRecognizer.available = async () => sessionStorage.getItem("fakeSpeechState") || "available";
    FakeRecognizer.install = async () => { window.__installs = (window.__installs || 0) + 1; return true; };
    window.SpeechRecognition = FakeRecognizer;
    window.webkitSpeechRecognition = FakeRecognizer;
    window.__hearPhrase = ${JSON.stringify(PHRASE)};
  })();
`;

// Stands in for Ben's on-device recognizer. It hears HEARD only when it was given an audio track and told to stay on the
// device; anything else (the microphone, the speech service) hears nothing.
const FAKE_LOCAL_RECOGNIZER = `
  (() => {
    class LocalRecognizer {
      constructor() { this.lang = ""; this.continuous = false; this.interimResults = false; this.onresult = null; this.onerror = null; this.onend = null; this.track = null; }
      start(track) {
        this.track = track || null;
        window.__heardTrack = track instanceof MediaStreamTrack;
        window.__heardLocal = this.processLocally === true;
      }
      stop() {
        setTimeout(() => {
          if (this.track && this.processLocally === true && this.onresult) {
            this.onresult({ resultIndex: 0, results: [{ isFinal: true, 0: { transcript: ${JSON.stringify(HEARD)} } }] });
          }
          if (this.onend) this.onend();
        }, 200);
      }
      abort() { if (this.onend) this.onend(); }
    }
    LocalRecognizer.prototype.processLocally = false;
    LocalRecognizer.available = async () => "available";
    LocalRecognizer.install = async () => true;
    window.SpeechRecognition = LocalRecognizer;
    window.webkitSpeechRecognition = LocalRecognizer;
  })();
`;

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"],
});
const errors = [];
const annCtx = await browser.newContext({ viewport: { width: 1280, height: 820 }, permissions: ["microphone"] });
await annCtx.addInitScript(FAKE_RECOGNIZER);
const A = await annCtx.newPage();
A.on("pageerror", (e) => errors.push(e.message));
const benCtx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
await benCtx.addInitScript(FAKE_LOCAL_RECOGNIZER);
const B = await benCtx.newPage();
B.on("pageerror", (e) => errors.push(e.message));
// The words Ben's browser writes down must never leave it.
let heardPosted = 0;
B.on("request", (r) => {
  if (r.method() === "POST" && (r.postData() ?? "").includes(HEARD)) heardPosted += 1;
});

async function signUp(p, who) {
  await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("button", { name: "Create account", exact: true }).click();
  await p.getByLabel("Your name", { exact: true }).fill(who.name);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Username", { exact: true }).fill(who.handle);
  await p.locator("form button[type=submit]").click();
  await p.getByLabel("Password", { exact: true }).fill(who.pw);
  await p.locator("form button[type=submit]").click();
  await p.locator("#auth-birthDate").fill("2000-01-01");
  await p.locator("form button[type=submit]").click();
  await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await p.waitForURL("**/setup", { timeout: T });
  await p.getByRole("button", { name: "Skip setup", exact: true }).click();
  await p.waitForURL("**/chats", { timeout: T });
}
const composer = (p) => p.getByLabel("Message", { exact: true });
const thread = (p) => p.locator("section[aria-label^='Chat with']").first();
const voiceNotes = (p) => thread(p).locator("[data-bubble]").filter({ has: p.getByRole("slider", { name: "Voice message position" }) });
const settingsNote = (p, text) => p.getByText(text, { exact: false }).first();

// One voice note: start recording with a click, let it run, send it.
async function recordNote(p) {
  await p.getByRole("button", { name: "Record a voice message", exact: true }).click();
  await p.waitForTimeout(1200);
  await p.getByRole("button", { name: "Send voice message", exact: true }).click();
}

try {
  await signUp(A, ANN);
  await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await composer(A).waitFor({ timeout: T });
  await B.goto(`${BASE}/chats/${chatId}`);
  await composer(B).waitFor({ timeout: T });

  // ----- 1. On the device where it can be -----
  await recordNote(A);
  await thread(B).getByText(PHRASE, { exact: false }).first().waitFor({ timeout: T }).then(
    () => log(true, "Ben reads the words under Ann's voice message"),
    () => log(false, "Ben reads the words under Ann's voice message", "no transcript"),
  );
  await thread(A).getByText(PHRASE, { exact: false }).first().waitFor({ timeout: T }).then(
    () => log(true, "Ann sees the same words on her own note"),
    () => log(false, "Ann sees the same words on her own note", "no transcript"),
  );
  log((await A.evaluate(() => window.__lastLocal)) === true, "Ann's note was written down on her device (processLocally)");
  await A.goto(`${BASE}/settings/chats`);
  // Written down on the device: nothing leaves it, so Settings has no note to make about it.
  await A.getByRole("switch", { name: "Voice message transcripts" }).waitFor({ timeout: T });
  await A.waitForTimeout(600);
  log((await settingsNote(A, "speech service").count()) === 0, "Settings says nothing about a speech service when the recording stays on the device");

  // ----- 2. A language that needs a download first: started now, and this note goes as before -----
  await A.evaluate(() => sessionStorage.setItem("fakeSpeechState", "downloadable"));
  await A.goto(`${BASE}/settings/chats`);
  await settingsNote(A, "its speech service hears each recording").waitFor({ timeout: T }).then(
    () => log(true, "until the download, Settings says plainly that the speech service hears the recording"),
    (e) => log(false, "until the download, Settings says plainly that the speech service hears the recording", e.message.split("\n")[0]),
  );
  await A.goto(`${BASE}/chats/${chatId}`);
  await composer(A).waitFor({ timeout: T });
  await recordNote(A);
  await B.waitForFunction((phrase) => document.body.innerText.split(phrase).length - 1 >= 2, PHRASE, { timeout: T }).then(
    () => log(true, "the note still gets its words, from the speech service"),
    () => log(false, "the note still gets its words, from the speech service"),
  );
  log((await A.evaluate(() => window.__lastLocal)) === false, "that note was not written down on the device");
  log(((await A.evaluate(() => window.__installs)) ?? 0) >= 1, "the language's download was started for the next note");

  // ----- 3. Ann turns the setting off, then her next note goes without words -----
  await A.goto(`${BASE}/settings/chats`);
  const sw = A.getByRole("switch", { name: "Voice message transcripts", exact: true });
  await sw.waitFor({ timeout: T });
  // A click that lands before the page has hydrated does nothing, so it tries again. It clicks only while the switch
  // still reads on, so a click that did register is never undone.
  const off = () => document.querySelector('[role="switch"][aria-label="Voice message transcripts"]')?.getAttribute("aria-checked") === "false";
  for (let i = 0; ; i++) {
    if ((await sw.getAttribute("aria-checked")) === "true") await sw.click();
    const done = await A.waitForFunction(off, null, { timeout: i < 3 ? 4000 : 8000 }).then(() => true, () => false);
    if (done) break;
    if (i >= 3) throw new Error("the transcripts switch did not turn off");
  }
  // The switch is saved on the server a moment after it moves. A fresh load shows what was saved, so the next note is
  // only recorded once that load says off.
  for (let i = 0; ; i++) {
    await A.goto(`${BASE}/settings/chats`);
    await sw.waitFor({ timeout: T });
    if ((await sw.getAttribute("aria-checked")) === "false") break;
    if (i >= 20) throw new Error("the transcripts setting was not saved");
    // The save can be cut off by the load above, so a load that still reads on turns the switch off again and waits
    // for the save before the next load.
    await sw.click();
    await A.waitForFunction(off, null, { timeout: 8000 }).catch(() => {});
    await A.waitForTimeout(1500);
    await A.waitForTimeout(300);
  }
  await A.evaluate(() => { window.__hearPhrase = null; });
  await A.goto(`${BASE}/chats/${chatId}`);
  await composer(A).waitFor({ timeout: T });
  await recordNote(A);
  await voiceNotes(B).nth(2).waitFor({ timeout: T });
  await B.waitForTimeout(2500);
  const wordsCount = await thread(B).getByText(PHRASE, { exact: false }).count();
  log(wordsCount === 2, "with the setting off, the next note goes without words", `${wordsCount} transcript(s) shown`);

  // ----- 4. Ben writes the wordless note down on his own device -----
  const last = voiceNotes(B).nth(2);
  await last.click({ button: "right", position: { x: 4, y: 4 } });
  await B.getByRole("menuitem", { name: "Transcribe", exact: true }).click();
  await thread(B).getByText(HEARD, { exact: false }).first().waitFor({ timeout: T }).then(
    () => log(true, "Ben's browser writes the note down, and shows the words under it"),
    () => log(false, "Ben's browser writes the note down, and shows the words under it", "no words"),
  );
  await B.screenshot({ path: path.join(OUT, "1-heard-here.png") });
  log((await B.evaluate(() => window.__heardTrack)) === true, "the recognizer listened to the note's audio track, not the microphone");
  log((await B.evaluate(() => window.__heardLocal)) === true, "the recognizer was kept on the device (processLocally)");
  log(heardPosted === 0, "the words written down are never posted", `${heardPosted} request(s)`);

  await B.reload();
  await composer(B).waitFor({ timeout: T });
  await thread(B).getByText(HEARD, { exact: false }).first().waitFor({ timeout: T }).then(
    () => log(true, "the words are still there after a reload (kept on this device)"),
    () => log(false, "the words are still there after a reload (kept on this device)"),
  );
  await voiceNotes(B).nth(2).click({ button: "right", position: { x: 4, y: 4 } });
  await B.getByRole("menuitem", { name: "Reply", exact: true }).waitFor({ timeout: T });
  const offered = await B.getByRole("menuitem", { name: "Transcribe", exact: true }).count();
  log(offered === 0, "a note with words no longer offers Transcribe", `${offered} offered`);
  await B.keyboard.press("Escape");

  await B.getByRole("button", { name: "More options", exact: true }).click();
  await B.getByRole("menuitem", { name: "Search", exact: true }).click();
  await B.getByPlaceholder("Search this chat").fill("heard on this");
  await B.locator("[data-chat-search]").getByText("1 found").waitFor({ timeout: T }).then(
    () => log(true, "the chat's search finds the note by the words written down here"),
    () => log(false, "the chat's search finds the note by the words written down here"),
  );
  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n")[0].slice(0, 300));
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
  await B.screenshot({ path: path.join(OUT, "fail-b.png") }).catch(() => {});
} finally {
  await browser.close();
}
console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
