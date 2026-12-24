// The Audio tab in Media, links and docs: a voice note Ann sends shows up there for both of them, with its sender, a
// play button that works, and the count on the chip. A chat with no voice notes shows the empty line instead.
// Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "media-audio");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Audio", handle: `anna${R}`, pw: "audio-pass-1" };
const BEN = { name: "Ben Audio", handle: `benau${R}`, pw: "audio-pass-2" };
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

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
const composer = (p) => p.getByLabel("Message", { exact: true });
const mediaGroup = (p) => p.getByRole("group", { name: "Media, links and docs", exact: true });
const mediaSheet = (p) => p.getByRole("dialog", { name: "Media, links and docs", exact: true });

// The info sections rise into place as the page loads (a scroll-linked entrance, about half a second). A tap is only
// reliable once the control has stopped moving, so the test waits for that before it clicks.
async function settled(locator) {
  await locator.evaluate((el) => new Promise((res) => {
    let last = "";
    let still = 0;
    const t0 = performance.now();
    const tick = () => {
      const r = el.getBoundingClientRect();
      const k = [r.x, r.y, r.width, r.height].map(Math.round).join(",");
      still = k === last ? still + 1 : 0;
      last = k;
      if (still >= 12 || performance.now() - t0 > 5000) return res();
      requestAnimationFrame(tick);
    };
    tick();
  }));
}

async function recordNote(p) {
  await p.getByRole("button", { name: "Record a voice message", exact: true }).click();
  await p.waitForTimeout(1200);
  await p.getByRole("button", { name: "Send voice message", exact: true }).click();
}

try {
  await signUp(A, ANN);
  await signUp(B, BEN);

  // A chat with no voice notes yet: the Audio tab says so.
  await A.goto(`${BASE}/new/chat`);
  await A.getByText("Notes and reminders for yourself", { exact: true }).click({ timeout: T });
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const selfId = A.url().match(/\/chats\/([^/?]+)/)[1];
  // With nothing shared, the info page shows the Media, links and docs row alone (no tiles): it opens the sheet on Media.
  await A.goto(`${BASE}/chats/${selfId}/info`);
  const emptyRow = A.getByRole("button", { name: /^Media, links and docs/ }).first();
  await emptyRow.waitFor({ timeout: T });
  log((await mediaGroup(A).count()) === 0, "a chat with nothing shared shows no media tiles");
  await settled(emptyRow);
  await emptyRow.click({ timeout: T });
  const emptyDialog = mediaSheet(A);
  await emptyDialog.waitFor({ timeout: T });
  await emptyDialog.getByRole("tab", { name: "Audio", exact: true }).click({ timeout: T });
  await emptyDialog.getByText("No voice notes yet", { exact: true }).waitFor({ timeout: T }).then(
    () => log(true, "a chat with no voice notes says so on the Audio tab"),
    () => log(false, "a chat with no voice notes says so on the Audio tab"),
  );
  await A.keyboard.press("Escape");
  await emptyDialog.waitFor({ state: "detached", timeout: T });

  // Ann sends Ben a voice note.
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await composer(A).waitFor({ timeout: T });
  await B.goto(`${BASE}/chats/${chatId}`);
  await composer(B).waitFor({ timeout: T });
  await recordNote(A);
  await B.getByRole("button", { name: "Play voice message", exact: true }).first().waitFor({ timeout: T });

  // Ann's info page: the Media row counts the note, and the sheet it opens has an Audio tab that lists it with her name.
  await A.goto(`${BASE}/chats/${chatId}/info`);
  const mediaRow = A.getByRole("button", { name: /^Media, links and docs/ }).first();
  await mediaRow.waitFor({ timeout: T });
  // The count waits for the note to be stored on the device, so read the row once it shows the note.
  // The row's label is followed by the count, so the count is the row's last character ("Media, links and docs1").
  await mediaRow.filter({ hasText: /1\s*$/ }).waitFor({ timeout: T }).catch(() => {});
  const countText = ((await mediaRow.textContent()) ?? "").replace(/\s+/g, " ").trim();
  log(/1$/.test(countText), "the Media row counts the voice note", countText);
  await settled(mediaRow);
  await mediaRow.click();
  const sheet = mediaSheet(A);
  await sheet.waitFor({ timeout: T });
  const audioTab = sheet.getByRole("tab", { name: "Audio", exact: true });
  await audioTab.click({ timeout: T });
  log((await audioTab.getAttribute("aria-selected")) === "true", "the Audio tab opens from the Media sheet");
  const rows = sheet.locator("ul[role=list] > li");
  await rows.first().waitFor({ timeout: T });
  log((await rows.count()) === 1, "the Audio tab lists one voice note");
  const rowText = (await rows.first().textContent()) ?? "";
  log(rowText.includes(ANN.name), "the voice note shows who sent it", rowText.slice(0, 60));

  await sheet.screenshot({ path: path.join(OUT, "audio-tab.png") }).catch(() => {});
  // The note plays from the tab: the button turns into a pause button.
  const play = rows.first().getByRole("button", { name: "Play voice message", exact: true });
  await play.click({ timeout: T });
  await rows.first().getByRole("button", { name: "Pause voice message", exact: true }).waitFor({ timeout: T }).then(
    () => log(true, "the note plays from the Audio tab"),
    () => log(false, "the note plays from the Audio tab"),
  );
  await rows.first().getByRole("button", { name: "Pause voice message", exact: true }).click();

  // Ben's info page shows the same note: his Media sheet's Audio tab lists it.
  await B.goto(`${BASE}/chats/${chatId}/info`);
  const benRow = B.getByRole("button", { name: /^Media, links and docs/ }).first();
  await benRow.waitFor({ timeout: T });
  await settled(benRow);
  await benRow.click();
  const benSheet = mediaSheet(B);
  await benSheet.waitFor({ timeout: T });
  await benSheet.getByRole("tab", { name: "Audio", exact: true }).click({ timeout: T });
  await benSheet.locator("ul[role=list] > li").first().waitFor({ timeout: T });
  log((await benSheet.locator("ul[role=list] > li").count()) === 1, "Ben's Audio tab lists the same voice note");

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
