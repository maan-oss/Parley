// Bump to share, across three phones. Ada and Ben are close to each other; Cy is across the room. Each phone plays its
// own tone and hears the others, but a headless browser has no speaker that reaches another page's microphone, so the
// sound is replaced by a relay here (window.__parleyBump, see components/parley/bump-sound.ts). The relay passes a tone
// only between phones marked as near each other. So the test checks what the app decides: near phones pair, a far
// phone pairs with nothing, phones listening at once get different channels, and saving makes both of them contacts.
// Real speakers and microphones are not covered here. Screenshots go to OUT.
import { chromium } from "playwright-core";
import { withDb } from "./support/db.mjs";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "bump");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Lovelace", handle: `ada${R}`, pw: "bump-pass-1" };
const BEN = { name: "Ben Bump", handle: `ben${R}`, pw: "bump-pass-2" };
const CY = { name: "Cy Quiet", handle: `cy${R}`, pw: "bump-pass-3" };
const T = 20000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, e.message.split("\n")[0]));
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const ctxA = await browser.newContext(phone);
const ctxB = await browser.newContext(phone);
const ctxC = await browser.newContext(phone);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const C = await ctxC.newPage();
const errors = [];
for (const [who, page] of [["Ada", A], ["Ben", B], ["Cy", C]]) {
  page.on("pageerror", (e) => errors.push(`${who}: ${e.message}`));
}

// The sound relay. Every phone's tone and hearing goes through here, in the page's own context so the name is known.
const NEAR = [["Ada", "Ben"]];
const near = (x, y) => NEAR.some(([p, q]) => (p === x && q === y) || (p === y && q === x));
const playing = new Map(); // name -> the channel it plays now, or null
const hearing = new Map(); // name -> its own channel, while it listens
const firstChannel = new Map(); // name -> the first channel it played, to check concurrent phones differ
const clashes = []; // pairs of phones listening at the same moment on one channel
const pageOf = new Map(); // name -> page

// Installed before any page script runs: the app finds the relay and uses it instead of the speaker and microphone.
const seam = () => {
  window.__parleyBump = {
    play(channel) {
      window.__bumpPlay(channel);
      return () => window.__bumpPlay(null);
    },
    hear(own, onHeard) {
      window.__bumpDeliver = onHeard;
      window.__bumpHear(own);
      return () => {
        window.__bumpDeliver = null;
        window.__bumpHear(null);
      };
    },
  };
};
for (const [name, ctx] of [["Ada", ctxA], ["Ben", ctxB], ["Cy", ctxC]]) {
  await ctx.exposeBinding("__bumpPlay", (_src, channel) => {
    playing.set(name, channel);
    if (channel !== null && !firstChannel.has(name)) firstChannel.set(name, channel);
  });
  await ctx.exposeBinding("__bumpHear", (_src, own) => {
    if (own === null) {
      hearing.delete(name);
      return;
    }
    // Two phones listening at the same moment must not share a channel. A phone that paired and let go before another
    // one started is not listening at the same moment, so it may share a channel with a later phone.
    for (const [other, channel] of hearing) if (other !== name && channel === own) clashes.push(`${name} and ${other} on ${own}`);
    hearing.set(name, own);
  });
  await ctx.addInitScript(seam);
}
pageOf.set("Ada", A);
pageOf.set("Ben", B);
pageOf.set("Cy", C);

// Each listening phone is told, about every 150 ms, which other channels it can hear right now.
const busy = new Set();
const relay = setInterval(() => {
  for (const [name, own] of hearing) {
    if (busy.has(name)) continue;
    const heard = [];
    for (const [other, channel] of playing) {
      if (other !== name && channel !== null && channel !== own && near(name, other)) heard.push(channel);
    }
    busy.add(name);
    pageOf
      .get(name)
      .evaluate((h) => window.__bumpDeliver?.(h), heard)
      .catch(() => {})
      .finally(() => busy.delete(name));
  }
}, 150);

async function signUp(page, who) {
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("tab", { name: "Create account", exact: true }).click();
  await page.getByLabel("Your name", { exact: true }).fill(who.name);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// A test banner: wide, the way a real banner usually is.
async function makeBanner(page, w, h) {
  const dataUrl = await page.evaluate(
    ({ w, h }) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const g = c.getContext("2d");
      const grad = g.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, "hsl(200 60% 60%)");
      grad.addColorStop(1, "hsl(30 70% 65%)");
      g.fillStyle = grad;
      g.fillRect(0, 0, w, h);
      return c.toDataURL("image/png");
    },
    { w, h },
  );
  return Buffer.from(dataUrl.split(",")[1], "base64");
}

const sheet = (page) => page.getByRole("dialog", { name: "Bump to share" });
const listening = (page) => page.getByRole("heading", { name: "Touch the phones together", exact: true });
const saveButton = (page) => page.getByRole("button", { name: "Save contact", exact: true });

// Taps the button on the account page and waits until the phone is listening.
async function listen(page) {
  await page.goto(`${BASE}/settings/account`);
  await page.getByRole("button", { name: "Bump to share", exact: true }).click();
  await listening(page).waitFor({ timeout: T });
}

await signUp(A, ADA);
await signUp(B, BEN);
await signUp(C, CY);
await B.goto(`${BASE}/settings/account`);
await B.locator("[data-profile-card]").waitFor({ timeout: T });

// 1. Ada's profile card edits in place: the name first, then a banner.
await A.goto(`${BASE}/settings/account`);
const card = A.locator("[data-profile-card]");
await card.waitFor({ timeout: T });
await A.getByRole("button", { name: "Edit name", exact: true }).click();
await A.getByRole("textbox", { name: "Edit name", exact: true }).fill("Ada Byron");
await A.getByRole("textbox", { name: "Edit name", exact: true }).press("Enter");
await check("Ada's name is edited in place on her card", card.getByText("Ada Byron", { exact: true }).waitFor({ timeout: T }));

const banner = await makeBanner(A, 1600, 800);
await A.setInputFiles('input[data-banner-input="gallery"]', { name: "banner.png", mimeType: "image/png", buffer: banner });
const cropper = A.getByRole("dialog", { name: "Banner: move and scale" });
await cropper.waitFor({ timeout: T });
await cropper.getByRole("button", { name: "Save photo", exact: true }).click();
await cropper.waitFor({ state: "detached", timeout: T });
await check("Ada's banner is saved and shows on her card", A.locator("[data-banner-trigger] img").first().evaluate((img) => img.complete && img.naturalWidth === 1200 && img.src.includes("/media/")).then((ok) => { if (!ok) throw new Error("no banner"); }));
await A.waitForTimeout(400);
await A.screenshot({ path: path.join(OUT, "1-ada-card.png") });

// 2. Ada, Ben and Cy all bump at once. Ada and Ben are close; Cy is across the room and hears neither of them.
await listen(A);
await A.screenshot({ path: path.join(OUT, "2a-listening-alone.png") });
// BUMP_CPU_SLOWDOWN=4 makes every page run about four times slower, closer to a phone's processor. Used to measure
// how the reveal keeps up; the normal run leaves it off.
const slowdown = Number(process.env.BUMP_CPU_SLOWDOWN || 1);
// The other phones are kept out of the way while Ada's reveal is measured: Ben runs at full speed so the match
// completes quickly, and Cy, who only listens, is slowed hard so its animations don't take the processor from Ada.
if (slowdown > 1) {
  for (const [page, rate] of [[A, slowdown], [B, 1], [C, 20]]) {
    const session = await page.context().newCDPSession(page);
    await session.send("Emulation.setCPUThrottlingRate", { rate });
  }
}
// Ada's page marks the moment the match cards appear, and Chrome's screencast keeps every frame painted from then on.
// The frames of the match are saved, so the motion can be checked frame by frame.
await A.evaluate(() => {
  window.__matchStart = null;
  window.__probe = null;
  new MutationObserver((_muts, obs) => {
    const revealed = [...document.querySelectorAll('[role="dialog"][aria-label="Bump to share"] button')].some((b) => b.textContent?.includes("Save contact"));
    if (revealed) {
      obs.disconnect();
      window.__revealed = performance.now();
      const times = [];
      const end = performance.now() + 2500;
      const tick = (now) => {
        times.push(now);
        if (now < end) requestAnimationFrame(tick);
        else window.__probe = times;
      };
      requestAnimationFrame(tick);
    }
  }).observe(document.body, { childList: true, subtree: true });
  new MutationObserver((_muts, obs) => {
    if (document.querySelector('[role="dialog"][aria-label="Bump to share"] div[style*="margin-left: -60px"]')) {
      window.__matchStart = Date.now();
      obs.disconnect();
    }
  }).observe(document.body, { childList: true, subtree: true });
});
const cdp = await ctxA.newCDPSession(A);
const shots = [];
cdp.on("Page.screencastFrame", (f) => {
  shots.push({ t: f.metadata.timestamp, data: f.data });
  cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
});
// The frame capture costs CPU, so a slowed-down timing run leaves it off and measures the page alone.
const capture = slowdown <= 1;
if (capture) await cdp.send("Page.startScreencast", { format: "jpeg", quality: 85, everyNthFrame: 1 });
// With the slowdown on, Ada's page is profiled through the match, to find what takes the time.
await listen(B);
await listen(C);
await C.waitForTimeout(600);
await A.screenshot({ path: path.join(OUT, "2-listening-ada.png") });
await check("Ada's phone shows Ben's card once the phones touch", sheet(A).getByText("Ben Bump", { exact: true }).waitFor({ timeout: T }));
await check("Ben's phone shows Ada's card once the phones touch", sheet(B).getByText("Ada Byron", { exact: true }).waitFor({ timeout: T }));
await saveButton(A).waitFor({ timeout: T });
await A.waitForFunction(() => window.__probe, null, { timeout: T });
{
  const times = await A.evaluate(() => window.__probe);
  const gaps = times.slice(1).map((t, i) => t - times[i]);
  const worst = Math.round(Math.max(...gaps));
  const slow = gaps.filter((g) => g > 50).length;
  console.log(`PERF reveal (cpu x${slowdown}): ${times.length} frames in 2.5 s, worst gap ${worst} ms, gaps over 50 ms: ${slow}`);
}
await A.screenshot({ path: path.join(OUT, "3-match-ada.png") });
await cdp.send("Page.stopScreencast").catch(() => {});
const matchStart = await A.evaluate(() => window.__matchStart);
const matchFrames = shots.filter((f) => matchStart && f.t * 1000 >= matchStart - 200 && f.t * 1000 <= matchStart + 3400);
matchFrames.forEach((f, i) => fs.writeFileSync(path.join(OUT, `match-${String(i).padStart(2, "0")}.jpg`), Buffer.from(f.data, "base64")));
fs.writeFileSync(path.join(OUT, "match-times.json"), JSON.stringify(matchFrames.map((f) => Math.round(f.t * 1000 - matchStart))));
if (capture) log(matchFrames.length >= 8, "the match is captured frame by frame", `${matchFrames.length} frames`);
log((await saveButton(C).count()) === 0 && (await listening(C).count()) === 1, "Cy, who is far away, pairs with no one and keeps listening");

const chans = ["Ada", "Ben", "Cy"].map((n) => firstChannel.get(n));
log(chans.every((c) => Number.isInteger(c)), "each phone plays a channel when it listens", chans.join(", "));
log(clashes.length === 0, "phones listening at the same moment never share a channel", clashes.join("; "));
// A PC has a window much wider than a phone: the match must still fit its card, with the buttons inside it. Checked
// after the reveal is measured, so the resize does not count against it.
await check("the match fits a desktop window", (async () => {
  await A.setViewportSize({ width: 1280, height: 800 });
  await saveButton(A).waitFor({ timeout: T });
  await A.waitForTimeout(400);
  const card = await sheet(A).boundingBox();
  const save = await saveButton(A).boundingBox();
  if (!card || !save) throw new Error("the card or its button is missing");
  const inside = save.x >= card.x && save.x + save.width <= card.x + card.width && save.y + save.height <= card.y + card.height;
  if (!inside) throw new Error(`the save button is outside the card (card ${card.width}x${card.height})`);
  await A.screenshot({ path: path.join(OUT, "5-desktop-match.png") });
  await A.setViewportSize({ width: 390, height: 844 });
  await saveButton(A).waitFor({ timeout: T });
})());

// 3. Both save, and each phone sees it confirmed.
await saveButton(A).click();
await check("Ada sees the save confirmed", A.getByText("Saved to your contacts", { exact: true }).waitFor({ timeout: T }));
await A.waitForTimeout(900);
await A.screenshot({ path: path.join(OUT, "4-saved-ada.png") }).catch(() => {});
await saveButton(B).waitFor({ timeout: T });
await saveButton(B).click();
await check("Ben sees the save confirmed too", B.getByText("Saved to your contacts", { exact: true }).waitFor({ timeout: T }));
await A.waitForTimeout(500);
const ids = await withDb(async (db) => {
  const idOf = async (handle) => (await db.one("SELECT id FROM users WHERE handle = ?", handle))?.id;
  return { ada: await idOf(ADA.handle), ben: await idOf(BEN.handle), cy: await idOf(CY.handle) };
});
const contact = (owner, other) =>
  withDb(async (db) => (await db.one("SELECT 1 FROM contacts WHERE user_id = ? AND contact_id = ?", owner, other)) !== undefined);
log(await contact(ids.ada, ids.ben), "saving makes Ben Ada's contact");
log(await contact(ids.ben, ids.ada), "Ben saving makes Ada his contact too");
log(!(await contact(ids.cy, ids.ada)) && !(await contact(ids.ada, ids.cy)) && !(await contact(ids.cy, ids.ben)), "Cy, who never paired, is no one's contact");
await check("the sheet closes after saving", sheet(A).waitFor({ state: "detached", timeout: T }));

// 4. Cy taps Cancel: the phone stops listening and the sheet closes.
await C.getByRole("button", { name: "Cancel", exact: true }).click();
await check("Cancel closes the sheet on Cy's phone", sheet(C).waitFor({ state: "detached", timeout: T }));

clearInterval(relay);
console.log(`\n${failed === 0 ? "ALL PASS" : `${failed} FAILED`}`);
if (errors.length) console.log("page errors:", errors.slice(0, 5));
await browser.close();
process.exit(failed === 0 && errors.length === 0 ? 0 : 1);
