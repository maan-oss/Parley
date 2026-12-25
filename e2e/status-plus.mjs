// Status parity, across three people: Ada on a computer, Ben on a phone (390 × 844, touch), Cy on a computer. They share
// chats, so each is the others' contact.
//
//  1. Mentions: Ada types "@Be" in a text update, picks Ben from the list and shares. Ben gets a note in his chat with Ada
//     ("Ada mentioned you in their update") and an alert saying so; the update picks his name out and says "Mentioned you".
//     He reshares it from the note: his own update, marked "Reshared from Ada Moreau", which Ada then sees. The server never
//     stores the words or who was mentioned in a readable form.
//  2. Poll sticker: Ada shares an update with a poll; Ben and Cy vote. Ada sees the tally and who voted for what; Ben sees only
//     his own pick (after a reload too), never the tally, and the page the server sends him holds no one else's vote. Each vote
//     is stored sealed: no row says which option.
//  3. Question sticker: Ben shares "What should I cook tonight?"; Ada types an answer on the sticker, and it arrives in Ben's
//     chat with her as a private reply quoting the question.
//  4. Voice update: Ben records a few seconds (the fake microphone's tone), shares it, and Ada's viewer plays it with its
//     waveform.
//  5. Collage: Ada picks four photos of four colours, chooses "One big, three below", swaps the first two by dragging, and
//     shares. Ben's viewer shows one picture whose cells have the right colours in the right places.
//  6. Video: Ada shares a 50-second clip bigger than the 16 MB an update may be. It is made smaller in the browser, stored
//     well under the limit, and plays for Ben at its full length.
//  7. Text polish: short words are drawn big and long words fitted; Hindi, Gujarati, Tamil and Bengali change face with the
//     face button (each script's own serif, hand and condensed faces load), and the typewriter face is skipped for them; a
//     link in a text update shows its card, which opens the page.
//
// Screenshots of every new screen on the phone and the computer go to OUT. Needs DATABASE_URL (the server's database) and
// ffmpeg with libvpx and libopus.
import { chromium } from "playwright-core";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";
import { storedFinds } from "./support/stored.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "status-plus");
fs.mkdirSync(OUT, { recursive: true });
const T = 25_000;
const R = Date.now().toString(36).slice(-5);
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Moreau", handle: `adapl${R}`, pw: "plus-Pass-1" };
const BEN = { name: "Ben Okafor", handle: `benpl${R}`, pw: "plus-Pass-2" };
const CY = { name: "Cy Tanaka", handle: `cypl${R}`, pw: "plus-Pass-3" };
const MENTION_TEXT = `Lunch at one ${TAG}?`;
const POLL_Q = `Weekend plan ${TAG}?`;
const OPTIONS = ["Hike", "Movie", "Sleep"];
const QUESTION = `What should I cook tonight ${TAG}?`;
const ANSWER = `Biryani with raita ${TAG}`;

// ----- Files the test shares -----
const ff = (args) => execFileSync("ffmpeg", ["-hide_banner", "-loglevel", "error", "-y", ...args]);
const COLOURS = [
  ["red", "0xe02424", [224, 36, 36]],
  ["green", "0x16a34a", [22, 163, 74]],
  ["blue", "0x1d4ed8", [29, 78, 216]],
  ["yellow", "0xfacc15", [250, 204, 21]],
];
const PHOTOS = COLOURS.map(([name, hex]) => {
  const file = path.join(OUT, `solid-${name}.png`);
  if (!fs.existsSync(file)) ff(["-f", "lavfi", "-i", `color=c=${hex}:s=600x800`, "-frames:v", "1", file]);
  return file;
});
// Fifty seconds of a moving test picture with a little grain and a tone, at about 3.5 Mbps: some 22 MB, more than an update may
// be as it is. Small and at 24 frames a second, so making it smaller doesn't take this busy test machine too long.
const CLIP = path.join(OUT, "fifty-seconds.webm");
if (!fs.existsSync(CLIP)) {
  ff([
    "-f", "lavfi", "-i", "testsrc2=size=640x360:rate=24,noise=alls=6:allf=t",
    "-f", "lavfi", "-i", "sine=frequency=440:sample_rate=48000",
    "-t", "50", "-c:v", "libvpx", "-crf", "4", "-b:v", "3500k", "-deadline", "realtime", "-cpu-used", "8",
    "-c:a", "libopus", "-b:a", "64k", CLIP,
  ]);
}
const CLIP_BYTES = fs.statSync(CLIP).size;

// A page with Open Graph tags, for a link's card.
const site = http.createServer((req, res) => {
  if (req.url?.startsWith("/og")) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(`<!doctype html><html><head><title>Fallback</title><meta property="og:title" content="Dosa place menu"><meta property="og:site_name" content="Parley Tests"><meta property="og:description" content="Today's specials."></head><body>Hi</body></html>`);
  } else {
    res.writeHead(404);
    res.end();
  }
});
await new Promise((resolve) => site.listen(0, "0.0.0.0", resolve));
const PORT = site.address().port;
const LINK = `http://localhost:${PORT}/og?status=${TAG}`;

let passed = 0;
let failed = 0;
const log = (ok, label, extra = "") => {
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
  if (ok) passed += 1;
  else {
    failed += 1;
    process.exitCode = 1;
  }
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
// Every screen is kept at both sizes: the page's own, then the other one (a phone's width on the computer, a computer's on
// the phone), and the page is put back as it was.
const SIZES = { phone: { width: 390, height: 844 }, desktop: { width: 1280, height: 820 } };
async function shot(page, name) {
  await page.screenshot({ path: path.join(OUT, name) }).catch(() => {});
  const m = name.match(/-(phone|desktop)\.png$/);
  if (!m || process.env.ONE_SIZE) return;
  const other = m[1] === "phone" ? "desktop" : "phone";
  const own = page.viewportSize();
  await page.setViewportSize(SIZES[other]);
  await page.waitForTimeout(450);
  await page.screenshot({ path: path.join(OUT, name.replace(/-(phone|desktop)\.png$/, `-${other}.png`)) }).catch(() => {});
  await page.setViewportSize(own);
  await page.waitForTimeout(250);
}

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required", "--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream"],
});
const desk = { viewport: { width: 1280, height: 820 }, permissions: ["microphone"] };
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, permissions: ["microphone"] };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(phone);
const ctxC = await browser.newContext(desk);
// Ben's phone records alerts instead of showing them, and the test says whether the tab is out of sight.
await ctxB.addInitScript(() => {
  window.__hidden = false;
  Object.defineProperty(Document.prototype, "hidden", { configurable: true, get: () => window.__hidden });
  window.__alerts = [];
  window.Notification = class {
    static permission = "granted";
    static requestPermission() {
      return Promise.resolve("granted");
    }
    constructor(title, opts) {
      window.__alerts.push({ title, body: opts?.body ?? "" });
    }
    close() {}
  };
});
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const C = await ctxC.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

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
  await page.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  return page.url();
}
// The browser has registered its device keys, so an update sealed next reaches it.
async function waitForDevice(who, page) {
  for (let i = 0; i < 150; i++) {
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", who.handle)).n);
    if (n >= 1) break;
    await page.waitForTimeout(200);
  }
  for (let i = 0; i < 150; i++) {
    const saved = await page
      .evaluate(
        () =>
          new Promise((resolve) => {
            const req = indexedDB.open("parley-e2e", 1);
            req.onerror = () => resolve(false);
            req.onsuccess = () => {
              const r = req.result.transaction("kv", "readonly").objectStore("kv").get("registered");
              r.onsuccess = () => resolve(!!r.result);
              r.onerror = () => resolve(false);
            };
          }),
      )
      .catch(() => false);
    if (saved) return;
    await page.waitForTimeout(200);
  }
  throw new Error(`${who.name}'s browser did not register`);
}

const viewer = (page) => page.getByRole("dialog", { name: /’s update$/ });
const tile = (page, who) => page.getByRole("button", { name: new RegExp(`^${who.name}: `) });
const myStatus = (page) => page.getByRole("button", { name: /^My updates/ }).first();
const userId = (who) => withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", who.handle)).id);

async function openTextComposer(page) {
  await page.goto(`${BASE}/updates`);
  // The list can come back scrolled a little, which puts “Add to my updates” under the page header; bring every scroll page to its top.
  await page.locator("[data-scroll-page]").evaluateAll((els) => els.forEach((el) => { el.scrollTop = 0; }));
  await page.waitForTimeout(300);
  // If the page header sits over the button (the list can settle a little way down), a click lands on the header; dispatch the click instead.
  const add = page.getByRole("button", { name: "Add to my updates" });
  await add.click({ timeout: 4000 }).catch(() => add.dispatchEvent("click"));
  await page.getByRole("textbox", { name: "Update text", exact: true }).waitFor({ timeout: T });
}
// The composer's Stickers button opens the tray; a question or a poll from it opens the sticker sheet on that kind.
async function fromTray(page, kind) {
  const btn = page.getByRole("button", { name: "Stickers", exact: true }).first();
  await btn.click({ timeout: 4000 }).catch(() => btn.dispatchEvent("click"));
  await page.locator(`[data-sticker-tray] [data-tray="${kind}"]`).click();
}
// My updates count n updates. The page stays where it is: a reload while an update is still being sealed would drop it.
// Waits for My status to count n updates, failing straight away (with the reason) if the one being shared doesn't send.
async function countUpdates(page, n, timeout = 120_000) {
  // A computer's card writes the count out ("2 updates · 10:41 pm"); the phone's small card carries it in its name.
  const counted = page
    .getByText(n === 1 ? "1 update ·" : `${n} updates ·`, { exact: false })
    .or(page.getByRole("button", { name: n === 1 ? "My updates, 1 update" : `My updates, ${n} updates`, exact: true }));
  const failed = page.locator("[data-status-error]");
  await counted.or(failed).first().waitFor({ timeout });
  if (await failed.count()) throw new Error(`the update didn't send: ${await failed.first().getAttribute("data-status-error")}, “${await failed.first().textContent()}”`);
  // The update shows at once; the server has it once it has been sealed for everyone, which can take a moment more.
  const who = page === A ? ADA : page === B ? BEN : CY;
  for (let i = 0; i < 300; i++) {
    const row = await withDb((db) => db.one("SELECT COUNT(*) AS n FROM statuses s JOIN users u ON u.id = s.user_id WHERE u.handle = ?", who.handle));
    if (Number(row.n) >= n) return;
    await page.waitForTimeout(200);
  }
  throw new Error(`${who.name}'s update didn't reach the server`);
}
async function closeViewer(page) {
  // The controls step aside a couple of seconds after they show (status-viewer.tsx); Escape closes it then.
  await page.getByRole("button", { name: "Close updates" }).click({ timeout: 5000 }).catch(() => page.keyboard.press("Escape"));
  await viewer(page).waitFor({ state: "detached", timeout: T });
}
// Opens someone's updates and steps forward until `match` is on screen. Then, unless `play` (a voice update or a clip, which
// play on their own), Space pauses it, so a busy test machine doesn't let the story move on before the checks are done.
async function openUpdate(page, who, match, play = false) {
  await page.goto(`${BASE}/updates`);
  // A tap while the list is still settling (a person moving between sections) is tried again.
  for (let i = 0; i < 4; i++) {
    await tile(page, who).first().click();
    if (await viewer(page).waitFor({ timeout: 6000 }).then(() => true, () => false)) break;
  }
  await viewer(page).waitFor({ timeout: T });
  // What the viewer showed while the update wasn't found, for the failure message.
  let shown = "";
  const found = async () => {
    for (let i = 0; i < 8; i++) {
      // Each update is given a moment to draw before the next is asked for (the first one longer: it opens the person's
      // updates, which a busy machine can be slow to do).
      if (await match().waitFor({ timeout: i === 0 ? 6000 : 1500 }).then(() => true, () => false)) return true;
      shown ||= (await viewer(page).innerText({ timeout: 1000 }).catch(() => "")).replace(/\s+/g, " ").slice(0, 160);
      await page.keyboard.press("ArrowRight");
    }
    return false;
  };
  if (!(await found())) {
    await match()
      .waitFor({ timeout: T })
      .catch((err) => {
        throw new Error(`${String(err.message).split("\n")[0]} (the viewer showed “${shown}”)`);
      });
  }
  if (play) return;
  await pauseStory(page);
  // Paused just as the story moved on: go back to it.
  if (!(await match().isVisible().catch(() => false))) {
    await page.keyboard.press("ArrowLeft");
    await match().waitFor({ timeout: T });
    await pauseStory(page);
  }
}

// Space on the page pauses the story (as a person presses it), whatever button has the keys.
async function pauseStory(page) {
  await page.evaluate(() => document.body.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true })));
  await viewer(page).getByText("Paused", { exact: true }).waitFor({ timeout: 5000 }).catch(() => {});
}

// SECTIONS=poll,voice runs only those parts (each needs only the setup before it).
const on = (name) => !process.env.SECTIONS || process.env.SECTIONS.split(",").includes(name);
let adaShared = 0;
let benShared = 0;

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CY);
  await waitForDevice(ADA, A);
  await waitForDevice(BEN, B);
  await waitForDevice(CY, C);
  const adaBen = await openChatWith(A, BEN);
  const adaCy = await openChatWith(A, CY);
  const benAda = adaBen.replace(BASE, "");
  const adaId = await userId(ADA);
  const benId = await userId(BEN);
  const cyId = await userId(CY);
  // Ben accepts Ada's chat, so each is the other's contact and sees the other's updates.
  await B.goto(`${BASE}${benAda}`);
  await B.getByRole("button", { name: "Accept", exact: true }).click();
  await B.getByRole("button", { name: "Accept", exact: true }).waitFor({ state: "detached", timeout: T });
  // Cy accepts Ada's too: a chat both have said yes to makes them contacts (Cy votes on her poll below).
  await C.goto(adaCy);
  await C.getByRole("button", { name: "Accept", exact: true }).click();
  await C.getByRole("button", { name: "Accept", exact: true }).waitFor({ state: "detached", timeout: T });

  // ===== 1. Mentions =====
  if (on("mention")) {
  await B.goto(`${BASE}/chats`);
  await B.evaluate(() => {
    window.__hidden = true;
    window.__alerts.length = 0;
  });
  await openTextComposer(A);
  const box = A.getByRole("textbox", { name: "Update text", exact: true });
  await box.pressSequentially(`${MENTION_TEXT} @Be`);
  const list = A.getByRole("listbox", { name: "People to mention" });
  await check("typing @ in a text update lists the people it will be shared with", list.getByRole("option", { name: new RegExp(BEN.name) }).waitFor({ timeout: T }));
  await A.waitForTimeout(400);
  await shot(A, "01-ada-mention-list-desktop.png");
  await list.getByRole("option", { name: new RegExp(BEN.name) }).click();
  await check("picking Ben writes his name into the words", A.waitForFunction((want) => document.querySelector('textarea[aria-label="Update text"]')?.value.includes(want), `@${BEN.name}`, { timeout: T }));
  await A.getByRole("button", { name: "Share update" }).click();
  await countUpdates(A, ++adaShared);

  const alert = await B.waitForFunction(() => window.__alerts.find((a) => a.title.includes("mentioned you")), null, { timeout: T }).then((h) => h.jsonValue()).catch(() => null);
  // Previews are on unless the person turned them off, so the alert carries the update's words.
  log(!!alert && alert.title === "Ada mentioned you in their update" && alert.body.startsWith(MENTION_TEXT), "Ben gets an alert: “Ada mentioned you in their update”, with its words", JSON.stringify(alert));
  await B.evaluate(() => (window.__hidden = false));
  await B.goto(`${BASE}${benAda}`);
  const note = B.locator("[data-status-mention-card]").last();
  await check("the note arrives in Ben's chat with Ada", note.getByText("Ada mentioned you in their update", { exact: true }).waitFor({ timeout: T }));
  await B.waitForTimeout(500);
  await shot(B, "02-ben-mention-note-phone.png");
  await A.goto(`${BASE}${benAda}`);
  await check("Ada's side of the chat says whom she mentioned", A.locator("[data-status-mention-card]").last().getByText("You mentioned them in your update", { exact: true }).waitFor({ timeout: T }));
  await shot(A, "02b-ada-mention-note-desktop.png");

  await openUpdate(B, ADA, () => viewer(B).getByText(MENTION_TEXT, { exact: false }));
  await check("Ben's viewer picks his name out and says the update mentions him", (async () => {
    await viewer(B).locator("[data-status-mention]").getByText(`@${BEN.name}`, { exact: true }).waitFor({ timeout: T });
    await viewer(B).locator("[data-mentioned-you]").waitFor({ timeout: T });
  })());
  await B.waitForTimeout(300);
  await shot(B, "03-ben-mentioned-viewer-phone.png");
  await closeViewer(B);

  // Reshare from the note in the chat.
  await B.goto(`${BASE}${benAda}`);
  await B.locator("[data-status-mention-card]").last().getByRole("button", { name: "Reshare" }).click();
  await check("Reshare opens Ben's text composer with Ada's words and her name on it", (async () => {
    await B.waitForURL("**/updates", { timeout: T });
    await B.getByText(`Reshared from ${ADA.name}`, { exact: true }).waitFor({ timeout: T });
    const v = await B.getByRole("textbox", { name: "Update text", exact: true }).inputValue();
    if (!v.includes(MENTION_TEXT)) throw new Error(v);
  })());
  await B.waitForTimeout(400);
  await shot(B, "04-ben-reshare-composer-phone.png");
  await B.getByRole("button", { name: "Share update" }).click();
  await countUpdates(B, ++benShared);
  await openUpdate(A, BEN, () => viewer(A).getByText(MENTION_TEXT, { exact: false }));
  await check("Ada sees Ben's reshare, marked as reshared from her", viewer(A).locator("[data-reshare-line]").getByText(`Reshared from ${ADA.name}`).waitFor({ timeout: T }));
  await A.waitForTimeout(300);
  await shot(A, "05-ada-sees-reshare-desktop.png");
  await closeViewer(A);
  const mentionStored = await storedFinds([MENTION_TEXT, "statusMention", `"mentions"`], []);
  log(!mentionStored.has(MENTION_TEXT) && !mentionStored.has("statusMention"), "the server stores neither the words nor the mention note in a readable form", [...mentionStored].join(", "));

  }
  // ===== 2. Poll sticker =====
  if (on("poll")) {
  await openTextComposer(A);
  await fromTray(A, "poll");
  const sheet = A.getByRole("dialog", { name: "Add a sticker" });
  await sheet.waitFor({ timeout: T });
  await sheet.getByRole("tab", { name: "Poll" }).click();
  await A.waitForTimeout(400);
  await sheet.getByLabel("Ask a question", { exact: true }).fill(POLL_Q);
  await sheet.getByLabel("Option 1", { exact: true }).fill(OPTIONS[0]);
  await sheet.getByLabel("Option 2", { exact: true }).fill(OPTIONS[1]);
  await sheet.getByRole("button", { name: "Add option" }).click();
  await sheet.getByLabel("Option 3", { exact: true }).fill(OPTIONS[2]);
  await A.waitForTimeout(300);
  await shot(A, "06-ada-poll-sheet-desktop.png");
  await sheet.getByRole("button", { name: "Done" }).click();
  await check("the poll sits on the update in the composer", A.locator('[data-status-sticker="poll"]').getByText(POLL_Q).waitFor({ timeout: T }));
  await A.getByRole("textbox", { name: "Update text", exact: true }).fill("Vote!");
  await A.waitForTimeout(400);
  // The words and the sticker each have their own place on the card: the words are never under it.
  const clear = async (page, words) => {
    const w = await words.boundingBox();
    const s = await page.locator("[data-status-sticker]").boundingBox();
    return !!w && !!s && (w.y + w.height <= s.y + 1 || s.y + s.height <= w.y + 1);
  };
  log(await clear(A, A.getByRole("textbox", { name: "Update text", exact: true })), "the words sit clear of the sticker in the composer, not under it");
  await shot(A, "07-ada-poll-composer-desktop.png");
  await A.getByRole("button", { name: "Share update" }).click();
  await countUpdates(A, ++adaShared);

  await openUpdate(B, ADA, () => viewer(B).getByText(POLL_Q));
  const benPoll = viewer(B).getByRole("radiogroup", { name: POLL_Q });
  await benPoll.getByRole("radio", { name: OPTIONS[0] }).click();
  await check("Ben's pick shows on the poll", benPoll.getByRole("radio", { name: OPTIONS[0], checked: true }).waitFor({ timeout: T }));
  log((await viewer(B).locator("[data-poll-result]").count()) === 0 && (await viewer(B).getByText("Only Ada sees the results").count()) === 1, "Ben sees no tally, only that Ada sees the results");
  await B.waitForTimeout(400);
  log(await clear(B, viewer(B).getByText("Vote!", { exact: true })), "and in Ben's viewer on his phone");
  await shot(B, "08-ben-voted-phone.png");
  await closeViewer(B);
  await openUpdate(C, ADA, () => viewer(C).getByText(POLL_Q));
  await viewer(C).getByRole("radiogroup", { name: POLL_Q }).getByRole("radio", { name: OPTIONS[1] }).click();
  await check("Cy’s pick shows on the poll", viewer(C).getByRole("radio", { name: OPTIONS[1], checked: true }).waitFor({ timeout: T }));
  await shot(C, "08b-cy-voted-desktop.png");
  await closeViewer(C);

  await A.goto(`${BASE}/updates`);
  // The card sits at the top of the list, where the page header can cover it; dispatch the click if so.
  await myStatus(A).click({ timeout: 4000 }).catch(() => myStatus(A).dispatchEvent("click"));
  await viewer(A).waitFor({ timeout: T });
  for (let i = 0; i < 4 && !(await viewer(A).getByText(POLL_Q).waitFor({ timeout: 1500 }).then(() => true, () => false)); i++) await A.keyboard.press("ArrowRight");
  await pauseStory(A);
  await check("Ada's poll shows two votes, half on each of the first two options", (async () => {
    await viewer(A).getByRole("button", { name: "2 votes" }).waitFor({ timeout: T });
    const shares = await viewer(A).locator("[data-poll-option]").allInnerTexts();
    if (!shares[0]?.includes("50%") || !shares[1]?.includes("50%") || !shares[2]?.includes("0%")) throw new Error(JSON.stringify(shares));
  })());
  await A.waitForTimeout(300);
  await shot(A, "09-ada-poll-tally-desktop.png");
  await viewer(A).getByRole("button", { name: "2 votes" }).click();
  const results = A.locator("[data-poll-results]");
  await check("Ada's results say who voted for what", (async () => {
    await results.locator('[data-poll-result="0"]').getByText(BEN.name.split(" ")[0]).waitFor({ timeout: T });
    await results.locator('[data-poll-result="1"]').getByText(CY.name.split(" ")[0]).waitFor({ timeout: T });
  })());
  await A.waitForTimeout(400);
  await shot(A, "10-ada-poll-results-desktop.png");
  await A.keyboard.press("Escape");
  await A.keyboard.press("Escape");
  await B.reload();
  await openUpdate(B, ADA, () => viewer(B).getByText(POLL_Q));
  await check("after a reload Ben's own pick still shows (his other devices open it too)", viewer(B).getByRole("radio", { name: OPTIONS[0], checked: true }).waitFor({ timeout: T }));
  await closeViewer(B);
  const stored = await withDb((db) => db.all("SELECT v.user_id, v.cipher, v.self FROM status_votes v JOIN statuses s ON s.id = v.status_id WHERE s.user_id = ?", adaId));
  log(
    stored.length === 2 && stored.every((v) => /^[A-Za-z0-9_-]{80,}\.[A-Za-z0-9_-]{16}\.[A-Za-z0-9_-]+$/.test(v.cipher) && !OPTIONS.some((o) => v.cipher.includes(o) || v.self.includes(o))),
    "each vote is stored sealed, with nothing saying which option",
    JSON.stringify(stored.map((v) => v.cipher.slice(0, 24))),
  );
  const benVote = stored.find((v) => v.user_id === benId);
  const cyVote = stored.find((v) => v.user_id === cyId);
  // A device with a copy gets no state in its page (app/(app)/layout.tsx): the server's statuses reach it in its sync delta. So
  // what the server sends each device is read from a full sync from its own copy's cursor, with nothing held.
  const syncText = (page) =>
    page.evaluate(async () => {
      const db = await new Promise((res, rej) => {
        const r = indexedDB.open("parley-device");
        r.onsuccess = () => res(r.result);
        r.onerror = () => rej(r.error);
      });
      const head = await new Promise((res, rej) => {
        const q = db.transaction("meta", "readonly").objectStore("meta").get("head");
        q.onsuccess = () => res(q.result);
        q.onerror = () => rej(q.error);
      });
      const body = { v: 1, cursor: head.cursor, have: { chats: [], statuses: [], calls: [], users: {}, one: {}, presence: "" } };
      const res = await fetch("/api/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store" });
      return res.text();
    });
  const benHtml = await syncText(B);
  log(!!benVote && !!cyVote && benHtml.includes(benVote.self), "positive control: the server sends Ben's device his own sealed pick");
  log(!!benVote && !!cyVote && !benHtml.includes(cyVote.cipher) && !benHtml.includes(cyVote.self) && !benHtml.includes(benVote.cipher), "and no vote sealed for Ada, Cy's or his own");
  const adaHtml = await syncText(A);
  log(!!benVote && !!cyVote && adaHtml.includes(benVote.cipher) && adaHtml.includes(cyVote.cipher) && !adaHtml.includes(benVote.self), "the server sends Ada's device both votes sealed for her, and not the voters' own copies");
  const pollWords = await storedFinds([POLL_Q, ...OPTIONS.map((o) => `"${o}"`)], []);
  log(!pollWords.has(POLL_Q), "the poll's question and options are stored only sealed", [...pollWords].join(", "));

  }
  // ===== 3. Question sticker (Ben, on his phone) =====
  if (on("question")) {
  await openTextComposer(B);
  await fromTray(B, "question");
  const qsheet = B.getByRole("dialog", { name: "Add a sticker" });
  await qsheet.getByLabel("Your question", { exact: true }).fill(QUESTION);
  await B.waitForTimeout(400);
  await shot(B, "11-ben-question-sheet-phone.png");
  await qsheet.getByRole("button", { name: "Done" }).click();
  await B.locator('[data-status-sticker="question"]').getByText(QUESTION).waitFor({ timeout: T });
  await B.waitForTimeout(400);
  await shot(B, "12-ben-question-composer-phone.png");
  await B.getByRole("button", { name: "Share update" }).click();
  await countUpdates(B, ++benShared);
  await openUpdate(A, BEN, () => viewer(A).getByText(QUESTION));
  await viewer(A).getByLabel("Answer Ben’s question", { exact: true }).fill(ANSWER);
  await shot(A, "13-ada-answering-desktop.png");
  await viewer(A).getByRole("button", { name: "Send answer" }).click();
  await check("Ada's answer is sent from the sticker", viewer(A).locator('[data-status-sticker="question"]').getByText("Sent to Ben").waitFor({ timeout: T }));
  await closeViewer(A);
  await B.goto(`${BASE}${benAda}`);
  const answerRow = B.locator("div[id^='m-']").filter({ hasText: ANSWER }).last();
  await check("Ben gets the answer in his chat with Ada, quoting his question", (async () => {
    await answerRow.waitFor({ timeout: T });
    await answerRow.locator("[data-status-quote]").getByText("You · Question").waitFor({ timeout: T });
    await answerRow.locator("[data-status-quote]").getByText(QUESTION).first().waitFor({ timeout: T });
  })());
  await B.waitForTimeout(400);
  await shot(B, "14-ben-answer-in-chat-phone.png");
  const answerStored = await storedFinds([ANSWER, QUESTION], []);
  log(answerStored.size === 0, "the answer and the question are stored only sealed", [...answerStored].join(", "));

  }
  // ===== 4. Voice (Ben records it on his phone; it goes on a text update as a sticker, from the tray) =====
  if (on("voice")) {
  await openTextComposer(B);
  await fromTray(B, "voice");
  const voice = B.getByRole("dialog", { name: "Voice" });
  await voice.waitFor({ timeout: T });
  await B.waitForTimeout(300);
  await shot(B, "15-ben-voice-ready-phone.png");
  await voice.getByRole("button", { name: "Start recording" }).click();
  await voice.getByRole("button", { name: "Stop recording" }).waitFor({ timeout: T });
  await B.waitForTimeout(3200);
  await shot(B, "16-ben-voice-recording-phone.png");
  await voice.getByRole("button", { name: "Stop recording" }).click();
  await check("the take is ready to listen to and share", voice.getByRole("button", { name: "Play" }).waitFor({ timeout: T }));
  await voice.getByRole("button", { name: "Done", exact: true }).click();
  await voice.waitFor({ state: "detached", timeout: T });
  await check("the voice sits on the update as a sticker", B.locator("[data-voice-note]").first().waitFor({ timeout: T }));
  await B.waitForTimeout(400);
  await shot(B, "17-ben-voice-review-phone.png");
  await B.getByRole("button", { name: "Share update" }).click();
  await countUpdates(B, ++benShared);
  await openUpdate(A, BEN, () => viewer(A).locator("[data-voice-note]"), true);
  await check(
    "Ada's viewer plays Ben's voice on his update",
    A.waitForFunction(() => (document.querySelector("[data-status-music-audio]")?.currentTime ?? 0) > 0.8, null, { timeout: T }),
  );
  await shot(A, "18-ada-voice-viewer-desktop.png");
  await closeViewer(A);

  }
  // ===== 5. Collage =====
  if (on("collage")) {
  await openTextComposer(A);
  const chooser = A.waitForEvent("filechooser");
  // Photo, at the foot of the text composer: two or more photos picked together make a collage.
  await A.getByRole("group", { name: "Kind of update" }).getByRole("button", { name: "Photo", exact: true }).click();
  await (await chooser).setFiles(PHOTOS);
  const collage = A.getByRole("dialog", { name: "New collage" });
  await collage.waitFor({ timeout: T });
  await collage.getByRole("button", { name: "Photo 4 of 4" }).waitFor({ timeout: T });
  // The first across the top, the next two side by side, the last across a row of its own (lib/collage.ts).
  await A.waitForTimeout(500);
  const box1 = await collage.getByRole("button", { name: "Photo 1 of 4" }).boundingBox();
  const box2 = await collage.getByRole("button", { name: "Photo 2 of 4" }).boundingBox();
  await A.mouse.move(box1.x + box1.width / 2, box1.y + box1.height / 2);
  await A.mouse.down();
  await A.waitForTimeout(500);
  await A.mouse.move(box1.x + box1.width / 2 + 10, box1.y + box1.height / 2 + 10, { steps: 3 });
  await A.mouse.move(box2.x + box2.width / 2, box2.y + box2.height / 2, { steps: 8 });
  await A.waitForTimeout(150);
  await A.mouse.up();
  await A.waitForTimeout(500);
  await shot(A, "19-ada-collage-desktop.png");
  await collage.getByRole("button", { name: "Share collage" }).click();
  await countUpdates(A, ++adaShared);
  await openUpdate(B, ADA, () => viewer(B).getByRole("img", { name: `Collage of 4 photos from ${ADA.name}` }));
  const img = viewer(B).getByRole("img", { name: `Collage of 4 photos from ${ADA.name}` });
  await B.waitForFunction((el) => el.complete && el.naturalWidth > 0, await img.elementHandle(), { timeout: T });
  await B.waitForTimeout(300);
  await shot(B, "20-ben-collage-viewer-phone.png");
  // The colour at the middle of each cell, after the first two photos were swapped.
  const sampled = await img.evaluate((el) => {
    const c = document.createElement("canvas");
    c.width = el.naturalWidth;
    c.height = el.naturalHeight;
    const g = c.getContext("2d");
    g.drawImage(el, 0, 0);
    const at = (fx, fy) => [...g.getImageData(Math.round(fx * c.width), Math.round(fy * c.height), 1, 1).data].slice(0, 3);
    return { w: c.width, h: c.height, cells: [at(0.5, 0.19), at(0.25, 0.54), at(0.75, 0.54), at(0.5, 0.85)], gap: at(0.5, 1.25 / 3.25) };
  });
  const near = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 40);
  const want = [COLOURS[1][2], COLOURS[0][2], COLOURS[2][2], COLOURS[3][2]];
  log(sampled.w === 1080 && sampled.h === 1920, "the collage is one picture the shape of the card (1080 × 1920)", `${sampled.w} × ${sampled.h}`);
  log(sampled.cells.every((c, i) => near(c, want[i])), "its cells hold the right photos in the chosen layout, the first two swapped", JSON.stringify(sampled.cells));
  log(sampled.gap.every((v) => v < 40), "with the dark gap between the cells", JSON.stringify(sampled.gap));
  await closeViewer(B);
  // The collage composer on the phone too, with three photos.
  await B.goto(`${BASE}/updates`);
  await B.locator('input[type=file][accept^="image/*,"]').setInputFiles(PHOTOS.slice(0, 3));
  await B.getByRole("dialog", { name: "New collage" }).getByRole("button", { name: "Photo 3 of 3" }).waitFor({ timeout: T });
  await B.waitForTimeout(500);
  await shot(B, "21-ben-collage-composer-phone.png");
  await B.getByRole("dialog", { name: "New collage" }).getByRole("button", { name: "Close without sharing" }).click();

  }
  // ===== 6. A 50-second video, made smaller =====
  if (on("video")) {
  await A.goto(`${BASE}/updates`);
  await A.locator('input[type=file][accept^="image/*,"]').setInputFiles(CLIP);
  await check("a 50-second clip opens in the video editor, all of it kept, within the minute an update may be", A.locator('[data-trim-length="50"]').waitFor({ timeout: T }));
  log((await A.getByText(/^Up to 60 seconds/).count()) === 0, "no “up to 60 seconds” note for 50 seconds");
  await A.waitForTimeout(500);
  await shot(A, "22-ada-video-50s-desktop.png");
  await A.getByRole("button", { name: "Share video" }).click();
  // Fifty seconds of video are made smaller in the browser first, which takes a while with no hardware encoder.
  await countUpdates(A, ++adaShared, 600_000);
  const video = await withDb((db) =>
    db.one(
      "SELECT s.media, COALESCE((SELECT SUM(size) FROM media_parts p WHERE p.media_id = s.media), (SELECT size FROM media m WHERE m.id = s.media)) AS bytes FROM statuses s WHERE s.user_id = ? AND s.kind = 'video' ORDER BY s.created_at DESC LIMIT 1",
      adaId,
    ),
  );
  log(!!video && video.bytes > 0 && video.bytes < CLIP_BYTES * 0.6 && video.bytes <= 16 * 1024 * 1024, "the clip was made smaller before it went up", `${(CLIP_BYTES / 1048576).toFixed(1)} MB picked, ${((video?.bytes ?? 0) / 1048576).toFixed(1)} MB stored`);
  await openUpdate(B, ADA, () => viewer(B).getByRole("button", { name: "Play video" }), true);
  await viewer(B).getByRole("button", { name: "Play video" }).click();
  await check("Ben plays the whole 50 seconds", B.waitForFunction(() => {
    const v = document.querySelector("[role=dialog] video");
    return !!v && v.currentTime > 0.3 && Math.abs(v.duration - 50) < 1.5;
  }, null, { timeout: T }));
  await shot(B, "23-ben-video-playing-phone.png");
  await closeViewer(B);

  }
  // ===== 7. Text polish =====
  if (on("text")) {
  await openTextComposer(A);
  const ta = A.getByRole("textbox", { name: "Update text", exact: true });
  await ta.fill("Hi");
  const shortSize = await ta.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  await ta.fill("A longer update that goes on for a while, to see the words drawn smaller so that all of them fit on the card at once without running off the edge, however long it gets.");
  const longSize = await ta.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  log(shortSize >= 42 && longSize < shortSize && longSize >= 16, "short words are drawn big and long words fitted smaller", `${shortSize}px, ${longSize}px`);
  const faceButton = () => A.getByRole("button", { name: /^Font: / });
  const faceName = async () => (await faceButton().getAttribute("aria-label")).replace("Font: ", "");
  const scripts = [
    ["hi", "नमस्ते दोस्तों, आज क्या बना है?", { Serif: /noto.serif.devanagari/i, Handwriting: /kalam/i, Condensed: /anek.devanagari/i }],
    ["gu", "કેમ છો મિત્રો, આજે શું બનાવ્યું?", { Serif: /noto.serif.gujarati/i, Handwriting: /baloo.bhai/i, Condensed: /anek.gujarati/i }],
    ["ta", "வணக்கம் நண்பர்களே, இன்று என்ன சமையல்?", { Serif: /noto.serif.tamil/i, Handwriting: /baloo.thambi/i, Condensed: /anek.tamil/i }],
    ["bn", "নমস্কার বন্ধুরা, আজ কী রান্না হলো?", { Serif: /noto.serif.bengali/i, Handwriting: /baloo.da/i, Condensed: /anek.bangla/i }],
  ];
  for (const [code, words, faces] of scripts) {
    await ta.fill(words);
    const seen = [];
    for (let i = 0; i < 4; i++) {
      const name = await faceName();
      seen.push(name);
      if (faces[name]) {
        await A.waitForFunction(
          (src) => [...document.fonts].some((f) => f.status === "loaded" && new RegExp(src, "i").test(f.family)),
          faces[name].source,
          { timeout: T },
        ).then(
          () => log(true, `${code}: the ${name} face draws the words in the script's own face`),
          async () => log(false, `${code}: the ${name} face draws the words in the script's own face`, [...new Set(await A.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => f.family)))].join(", ").slice(0, 300)),
        );
        await A.waitForTimeout(250);
        await shot(A, `24-ada-font-${code}-${name.toLowerCase()}-desktop.png`);
      }
      await faceButton().click();
    }
    log(!seen.includes("Typewriter") && (await faceName()) === "Clean", `${code}: the faces cycle Clean, Serif, Handwriting, Condensed, leaving out the typewriter`, seen.join(", "));
  }
  await B.goto(`${BASE}/updates`);
  await B.getByRole("button", { name: "Add to my updates" }).click();
  await B.getByRole("textbox", { name: "Update text", exact: true }).fill(scripts[1][1]);
  await B.getByRole("button", { name: /^Font: / }).click();
  await B.getByRole("button", { name: /^Font: / }).click();
  await B.waitForTimeout(800);
  await shot(B, "25-ben-gujarati-hand-phone.png");
  await B.getByRole("button", { name: "Close without sharing", exact: true }).click();

  // A link's card.
  await ta.fill(`Menu here ${LINK}`);
  await check("a link in a text update shows its card in the composer", A.locator("[data-status-link]").getByText("Dosa place menu").waitFor({ timeout: T }));
  await shot(A, "26-ada-link-composer-desktop.png");
  await A.getByRole("button", { name: "Share update" }).click();
  await countUpdates(A, ++adaShared);
  await openUpdate(B, ADA, () => viewer(B).locator("a[data-status-link]"));
  const link = viewer(B).locator("a[data-status-link]");
  await check("Ben's viewer shows the card, which opens the page", (async () => {
    await link.getByText("Dosa place menu").waitFor({ timeout: T });
    if ((await link.getAttribute("href")) !== LINK) throw new Error(await link.getAttribute("href"));
  })());
  await B.waitForTimeout(300);
  await shot(B, "27-ben-link-viewer-phone.png");
  await closeViewer(B);

  }
  // ===== The list, with all of them =====
  await B.goto(`${BASE}/updates`);
  if (adaShared) await tile(B, ADA).first().waitFor({ timeout: T });
  await B.waitForTimeout(500);
  await shot(B, "28-ben-updates-list-phone.png");
  await A.goto(`${BASE}/updates`);
  if (benShared) await tile(A, BEN).first().waitFor({ timeout: T });
  await A.waitForTimeout(500);
  await shot(A, "29-ada-updates-list-desktop.png");

  log(errors.length === 0, "no uncaught errors on any page", errors.slice(0, 3).join(" | "));
} catch (err) {
  log(false, "stopped", String(err?.message ?? err).split("\n")[0]);
  await shot(A, "fail-a.png");
  await shot(B, "fail-b.png");
  await shot(C, "fail-c.png");
} finally {
  console.log(`${passed} passed, ${failed} failed`);
  site.close();
  await browser.close();
}
