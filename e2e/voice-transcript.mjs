// Voice message transcripts. The browser's speech recognition is stood in for by a fake that hears a fixed phrase, so the
// test checks the path: Ann's voice message carries its words, Ben reads them under the note, and with the setting off
// Ann's next note goes without words. Needs PARLEY_URL only.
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
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// Stands in for the browser's recognizer: it hears PHRASE once it is stopped, if the test has asked for it.
const FAKE_RECOGNIZER = `
  (() => {
    class FakeRecognizer {
      constructor() { this.lang = ""; this.continuous = false; this.interimResults = false; this.onresult = null; this.onerror = null; this.onend = null; }
      start() { window.__recognizerStarted = (window.__recognizerStarted || 0) + 1; }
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
    window.SpeechRecognition = FakeRecognizer;
    window.webkitSpeechRecognition = FakeRecognizer;
    window.__hearPhrase = ${JSON.stringify(PHRASE)};
  })();
`;

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"],
});
const errors = [];
const annCtx = await browser.newContext({ viewport: { width: 1280, height: 820 }, permissions: ["microphone"] });
await annCtx.addInitScript(FAKE_RECOGNIZER);
const A = await annCtx.newPage();
A.on("pageerror", (e) => errors.push(e.message));
const B = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
B.on("pageerror", (e) => errors.push(e.message));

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
const composer = (p) => p.getByLabel("Message", { exact: true });
const thread = (p) => p.locator("section[aria-label^='Chat with']").first();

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
  await A.getByPlaceholder("Name, username or phone").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await composer(A).waitFor({ timeout: T });
  await B.goto(`${BASE}/chats/${chatId}`);
  await composer(B).waitFor({ timeout: T });

  await recordNote(A);
  await thread(B).getByText(PHRASE, { exact: false }).first().waitFor({ timeout: T }).then(
    () => log(true, "Ben reads the words under Ann's voice message"),
    () => log(false, "Ben reads the words under Ann's voice message", "no transcript"),
  );
  await thread(A).getByText(PHRASE, { exact: false }).first().waitFor({ timeout: T }).then(
    () => log(true, "Ann sees the same words on her own note"),
    () => log(false, "Ann sees the same words on her own note", "no transcript"),
  );

  // Ann turns the setting off, then her next note goes without words.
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
  await B.waitForTimeout(2500);
  const wordsCount = await thread(B).getByText(PHRASE, { exact: false }).count();
  log(wordsCount === 1, "with the setting off, the next note goes without words", `${wordsCount} transcript(s) shown`);
  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | ").slice(0, 300));
} catch (err) {
  log(false, "stopped", String(err.message).split("\n")[0].slice(0, 300));
  await A.screenshot({ path: path.join(OUT, "fail-a.png") }).catch(() => {});
} finally {
  await browser.close();
}
console.log(failed ? `${failed} FAILED` : "ALL PASS");
process.exitCode = failed ? 1 : 0;
