// The pieces that move, watched frame by frame on a phone-sized page: thumbs pressed fast over a slow server that answers unevenly
// (what shows only ever goes where the finger put it, and one hand is drawn at a time); a channel's page growing out of its name
// and going back; a poll's bars, and a song that plays with its record out.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "x-motion");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Lind", handle: `adax${R}`, pw: "motion-Pass-1" };
const BEN = { name: "Ben Hart", handle: `benx${R}`, pw: "motion-Pass-2" };
const T = 25_000;
let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
const phone = { viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true };
const A = await (await browser.newContext(phone)).newPage();
const B = await (await browser.newContext(phone)).newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
const step = async (label, run) => {
  try {
    const extra = await run();
    log(true, label, extra ?? "");
  } catch (e) {
    await A.screenshot({ path: path.join(OUT, `fail-${failures}.png`) }).catch(() => {});
    await B.screenshot({ path: path.join(OUT, `fail-${failures}-b.png`) }).catch(() => {});
    log(false, label, String(e?.message ?? e).split("\n").slice(0, 3).join(" | "));
  }
};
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
// `n` pictures as fast as they come, each with its time.
async function film(page, name, n, clip) {
  for (let i = 0; i < n; i++) await page.screenshot({ path: path.join(OUT, `${name}-${String(i).padStart(2, "0")}.jpg`), type: "jpeg", quality: 80, ...(clip ? { clip } : {}) }).catch(() => {});
}

await step("two people sign up", async () => {
  await signUp(A, ADA);
  await signUp(B, BEN);
});
await step("Ada makes a channel and posts to it", async () => {
  await A.goto(`${BASE}/channels`);
  await A.getByRole("button", { name: "Create channel" }).first().click();
  const sheet = A.getByRole("dialog", { name: "Create channel" });
  await A.waitForTimeout(700);
  await A.screenshot({ path: path.join(OUT, "create-dots.png") });
  await sheet.locator("#channel-name").fill(`Harbour swims ${R}`);
  await sheet.locator("#channel-description").fill("Ocean swims every weekend, all levels welcome.");
  await sheet.getByRole("button", { name: "Next", exact: true }).click();
  await sheet.getByRole("button", { name: "Next", exact: true }).click();
  await sheet.getByRole("button", { name: "Create", exact: true }).click();
  await A.waitForURL(/\/channels\/[0-9a-f-]{36}/, { timeout: T });
  await A.getByPlaceholder("Write a post").fill("Saturday swim moves to 7am.");
  await A.getByRole("button", { name: "Post", exact: true }).click();
  await A.locator("[data-thumb=up]").first().waitFor({ timeout: T });
  await A.waitForTimeout(900);
});

await step("thumbs pressed fast over a slow server never go back", async () => {
  const waits = [900, 120, 1400, 60, 500];
  let sent = 0;
  await A.route("**/*", async (route) => {
    const q = route.request();
    if (q.method() === "POST" && /👍|👎/u.test(q.postData() ?? "")) await new Promise((r) => setTimeout(r, waits[sent++ % waits.length]));
    await route.continue().catch(() => {});
  });
  await A.evaluate(() => {
    const row = document.querySelector("[data-post-thumbs]");
    const frames = (window.__thumbs = []);
    const x0 = row.querySelector("[data-thumb=down]").getBoundingClientRect().left;
    const tick = () => {
      const up = row.querySelector("[data-thumb=up]");
      const down = row.querySelector("[data-thumb=down]");
      const hand = up.querySelector("[data-hand]");
      const flying = document.querySelectorAll(".thumb-leap").length;
      const lit = (h) => Number(getComputedStyle(h.querySelector(".thumb-glow")).opacity);
      frames.push({ t: performance.now(), both: Math.min(lit(up), lit(down)),  up: up.getAttribute("aria-pressed") === "true", down: down.getAttribute("aria-pressed") === "true", hands: (getComputedStyle(hand).visibility === "hidden" ? 0 : 1) + flying, moved: Math.abs(down.getBoundingClientRect().left - x0) });
      window.__raf = requestAnimationFrame(tick);
    };
    window.__taps = [];
    row.addEventListener("click", (e) => window.__taps.push({ t: performance.now(), who: e.target.closest("[data-thumb]").dataset.thumb }), true);
    tick();
  });
  const shots = film(A, "thumb", 16);
  const seq = ["up", "down", "up", "down", "up"];
  for (const s of seq) {
    await A.evaluate((w) => document.querySelector(`[data-thumb=${w}]`).click(), s);
    await A.waitForTimeout(90);
  }
  await A.waitForTimeout(900);
  for (const s of ["down", "up", "down"]) {
    await A.evaluate((w) => document.querySelector(`[data-thumb=${w}]`).click(), s);
    await A.waitForTimeout(70);
  }
  await shots;
  await A.waitForTimeout(5200);
  const { frames, taps } = await A.evaluate(() => {
    cancelAnimationFrame(window.__raf);
    return { frames: window.__thumbs, taps: window.__taps };
  });
  await A.unroute("**/*");
  let want = null;
  let i = 0;
  for (const f of frames) {
    while (taps[i] && taps[i].t < f.t) {
      want = want === taps[i].who ? null : taps[i].who;
      i++;
    }
    // A frame may be drawn just as a tap lands.
    if (taps.some((x) => Math.abs(x.t - f.t) < 40)) continue;
    if (f.up !== (want === "up") || f.down !== (want === "down")) throw new Error(`at ${Math.round(f.t - taps[0].t)} ms: wanted ${want}, shown up ${f.up} down ${f.down}`);
    if (f.both > 0.02) throw new Error(`both are lit (${f.both.toFixed(2)}) at ${Math.round(f.t - taps[0].t)} ms`);
    if (f.hands !== 1) throw new Error(`${f.hands} thumbs up drawn at ${Math.round(f.t - taps[0].t)} ms`);
    if (f.moved > 0.6) throw new Error(`the thumb down moved ${f.moved}px`);
  }
  if (sent > 5) throw new Error(`${sent} requests for ${taps.length} taps`);
  await A.reload();
  await A.locator('[data-thumb=down][aria-pressed="true"]').waitFor({ timeout: T });
  return `${taps.length} taps, ${sent} requests, ${frames.length} frames`;
});

await step("the channel's page grows out of its name, and goes back", async () => {
  await A.waitForTimeout(600);
  const watch = (sel) =>
    A.evaluate((s) => {
      const out = (window.__path = []);
      const end = performance.now() + 900;
      const tick = () => {
        const r = document.querySelector(s)?.getBoundingClientRect();
        if (r) out.push([Math.round(r.left), Math.round(r.top), Math.round(r.width)]);
        if (performance.now() < end) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, sel);
  const PIC = "[data-channel-page] [data-info-avatar], [data-channel-page] [data-hero-photo]";
  await watch(PIC);
  const f1 = film(A, "info-in", 8);
  await A.locator("[data-channel-head]").click();
  await f1;
  await A.waitForTimeout(500);
  const there = await A.evaluate(() => window.__path);
  await A.screenshot({ path: path.join(OUT, "info.png") });
  await watch(PIC);
  const f2 = film(A, "info-out", 7);
  await A.locator("[data-channel-page]").getByRole("button", { name: "Back", exact: true }).click();
  await f2;
  await A.waitForTimeout(400);
  const back = await A.evaluate(() => window.__path);
  if (there.length < 8) throw new Error(`only ${there.length} frames of it opening`);
  // One way only, but for the spring's own small overshoot.
  let turned = 0;
  for (let i = 1; i < there.length; i++) if (there[i][2] < there[i - 1][2] - 6) turned++;
  if (turned) throw new Error(`it went back ${turned} times on the way in`);
  if (there[0][2] > there.at(-1)[2] * 0.75) throw new Error(`it began at ${there[0][2]} of ${there.at(-1)[2]}`);
  return `in ${there[0]} to ${there.at(-1)}, out from ${back[0]} to ${back.at(-1)}`;
});

await step("a follower's channel: its bars, search, list and steps", async () => {
  const url = A.url();
  for (const w of ["Lap night: warm up at six.", "New caps are in, say hello at the kiosk.", "Bring fins for lap night on Tuesday.", "The kiosk is closed on Sunday.", "Tide is low at noon, swim early."]) {
    await A.getByPlaceholder("Write a post").fill(w);
    await A.getByRole("button", { name: "Post", exact: true }).click();
    await A.locator("[data-channel-post]").filter({ hasText: w }).first().waitFor({ timeout: T });
  }
  await B.goto(url);
  const main = B.locator("[data-channel-main=follow]");
  await main.waitFor({ timeout: T });
  await B.waitForTimeout(700);
  await B.screenshot({ path: path.join(OUT, "k7-follow.png") });
  await main.click();
  await B.locator("[data-channel-main=mute]").waitFor({ timeout: T });
  await B.waitForTimeout(3200);
  await B.screenshot({ path: path.join(OUT, "k7-feed.png") });
  const box = (sel) => B.locator(sel).boundingBox();
  const back0 = await box("[data-channel-back]");
  const pill0 = await box("[data-channel-pill]");
  const f = film(B, "k7-search", 8);
  await B.locator("[data-channel-search-open]").click();
  await f;
  await B.waitForTimeout(500);
  const back1 = await box("[data-channel-back]");
  const pill1 = await box("[data-channel-pill]");
  if (Math.abs(back0.x - back1.x) > 0.5 || Math.abs(back0.y - back1.y) > 0.5) throw new Error("the back key moved");
  if (Math.abs(pill1.width - pill0.width - 52) > 1.5) throw new Error(`the field is ${pill1.width}, the pill was ${pill0.width}`);
  await B.locator("[data-channel-search] input").fill("kiosk");
  await B.getByText("1 of 2", { exact: true }).waitFor({ timeout: T });
  await B.waitForTimeout(700);
  await B.screenshot({ path: path.join(OUT, "k7-found.png") });
  await B.locator("[data-channel-steps] button").first().click();
  await B.getByText("2 of 2", { exact: true }).waitFor({ timeout: T });
  const g = film(B, "k7-list", 5);
  await B.locator("[data-search-list]").click();
  await g;
  if ((await B.locator("[data-channel-found] li").count()) !== 2) throw new Error("not two in the list");
  await B.screenshot({ path: path.join(OUT, "k7-list.png") });
  await B.locator("[data-channel-found] li button").first().click();
  await B.getByText("1 of 2", { exact: true }).waitFor({ timeout: T });
  await B.locator("[data-channel-date]").click();
  await B.waitForTimeout(900);
  await B.screenshot({ path: path.join(OUT, "k7-date.png") });
  await B.keyboard.press("Escape");
  await B.waitForTimeout(600);
  const h = film(B, "k7-close", 6);
  await B.locator("[data-channel-back]").click();
  await h;
  await B.waitForTimeout(400);
  await film(B, "k7-info", 1);
  const i1 = film(B, "k7-info", 8);
  await B.locator("[data-channel-head]").click();
  await i1;
  await B.waitForTimeout(600);
  await B.screenshot({ path: path.join(OUT, "k7-info.png") });
  for (let y = 0, n = 0; y <= 130; y += 13, n++) {
    await B.evaluate((v) => (document.querySelector("[data-channel-page]").scrollTop = v), y);
    await B.waitForTimeout(60);
    await B.screenshot({ path: path.join(OUT, `k7-melt-${String(n).padStart(2, "0")}.jpg`), type: "jpeg", quality: 85, clip: { x: 0, y: 0, width: 393, height: 330 } });
  }
  const o = film(B, "k7-scrolled-out", 6);
  await B.locator("[data-channel-page]").getByRole("button", { name: "Back", exact: true }).click();
  await o;
});

let chatId = "";
await step("they open a chat", async () => {
  for (const [p, who] of [[A, BEN], [B, ADA]]) {
    await p.goto(`${BASE}/new/chat`);
    await p.getByPlaceholder("Name or username").fill(who.handle);
    await p.locator(`button:has-text("${who.name}")`).first().click();
    await p.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
    await p.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  }
  chatId = decodeURIComponent(new URL(A.url()).pathname.split("/").pop());
  for (const [p, words] of [[A, "Swim on Saturday?"], [B, "Always"]]) {
    await p.getByLabel("Message", { exact: true }).fill(words);
    await p.getByRole("button", { name: "Send", exact: true }).click();
  }
  await A.locator('[data-bubble-face]:has-text("Always")').first().waitFor({ timeout: T });
});

await step("a friend's recording: its mark, its bars and the words under it with a light passing along", async () => {
  await B.context().grantPermissions(["microphone"], { origin: BASE });
  const key = B.getByRole("button", { name: "Record a voice message" }).first();
  const at = await key.boundingBox();
  const finger = await B.context().newCDPSession(B);
  await finger.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: at.x + at.width / 2, y: at.y + at.height / 2 }] });
  const line = A.locator("[data-typing-row=recording] .act-line");
  await line.waitFor({ timeout: T });
  await A.waitForTimeout(500);
  const pass = () => line.evaluate((el) => getComputedStyle(el).backgroundPositionX);
  const a = await pass();
  await film(A, "recording", 8, { x: 0, y: 90, width: 393, height: 230 });
  if (a === (await pass())) throw new Error("the light stands still");
  const f = film(A, "grow", 10);
  await finger.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await f;
  return await line.innerText().catch(() => "sent");
});

await step("a poll grows out of the dots and its bars fill", async () => {
  const item = B.getByRole("button", { name: "Poll", exact: true });
  for (let i = 0; i < 6; i++) {
    await B.getByRole("button", { name: "Attach", exact: true }).click();
    // The less used ones are behind More.
    if (!(await item.waitFor({ timeout: 700 }).then(() => true, () => false))) await B.locator("[data-attach=more]").click({ timeout: 800 }).catch(() => {});
    if (await item.waitFor({ timeout: 1500 }).then(() => true, () => false)) break;
  }
  await item.click();
  const sheet = B.getByRole("dialog", { name: "New poll", exact: true });
  await sheet.getByLabel("Ask a question", { exact: true }).fill("Which day?");
  await sheet.getByLabel("Option 1", { exact: true }).fill("Friday");
  await sheet.getByLabel("Option 2", { exact: true }).fill("Saturday");
  await sheet.getByRole("button", { name: "Send poll", exact: true }).click();
  const poll = A.getByRole("group", { name: "Which day?", exact: true }).last();
  await poll.waitFor({ timeout: T });
  await A.waitForTimeout(900);
  const f = film(A, "poll", 8);
  await poll.getByText("Saturday", { exact: true }).first().click();
  await f;
  await A.waitForTimeout(500);
  await A.screenshot({ path: path.join(OUT, "poll.png") });
});

const song = process.env.SONG ?? "/tmp/x/song/song.mp3";
if (fs.existsSync(song))
  await step("a song keeps its name and cover, and plays with a line to follow", async () => {
    await B.locator('input[type=file][accept="audio/*"]').first().setInputFiles(song);
    const card = A.locator("[data-song]").first();
    await card.waitFor({ timeout: T });
    await A.waitForTimeout(700);
    if (!(await card.innerText()).includes("Golden Hour Drive")) throw new Error(await card.innerText());
    const shut = (await card.boundingBox()).height;
    const f = film(A, "song", 10);
    await card.getByRole("button", { name: "Play" }).click();
    await f;
    await A.waitForTimeout(600);
    const open = (await card.boundingBox()).height;
    if (Math.abs(open - shut - 24) > 2) throw new Error(`${shut} to ${open}`);
    const along = () => A.evaluate(() => parseFloat(document.querySelector(".song-track i").style.width));
    const a = await along();
    await A.waitForTimeout(700);
    if (!((await along()) > a)) throw new Error("the line isn't moving");
    const line = await card.locator(".song-line").boundingBox();
    await A.mouse.click(line.x + line.width * 0.7, line.y + line.height / 2);
    await A.waitForTimeout(150);
    if (Math.abs((await along()) - 70) > 9) throw new Error(`moved to ${await along()}%`);
    await A.screenshot({ path: path.join(OUT, "song.png") });
    await card.getByRole("button", { name: "Pause" }).click();
    return `${Math.round(shut)} to ${Math.round(open)} px`;
  });

await step("a plan in the chat is a ticket with its day and who is going", async () => {
  await A.goto(`${BASE}/new/chat`);
  await A.getByRole("button", { name: /^New plan/ }).click();
  const sheet = A.getByRole("dialog", { name: "New plan" });
  await sheet.getByLabel("What’s the plan?", { exact: true }).fill("Dinner at the wharf");
  await sheet.locator("[data-plan-when]").click();
  await A.waitForTimeout(400);
  await sheet.locator("[data-plan-submit]").click();
  await A.locator("[data-plan-made]").waitFor({ timeout: T });
  const link = (await A.locator("[data-plan-link]").innerText()).trim();
  await B.goto(link);
  await B.locator("[data-plan-choice=yes]").click();
  const reply = B.locator("[data-plan-reply-sheet]");
  await reply.waitFor({ timeout: T });
  const name = reply.locator("[data-plan-name]");
  if (await name.count()) await name.fill("Ben Hart");
  await reply.locator("[data-plan-send]").click();
  await B.locator("[data-plan-choice=yes][aria-checked=true]").waitFor({ timeout: T });
  await A.goto(link);
  await A.locator("[data-plan-add-cost]").click();
  const cost = A.locator("[data-add-expense]");
  await cost.waitFor({ timeout: T });
  for (const k of "90") await cost.locator(`[data-key="${k}"]`).click();
  await cost.locator("[data-expense=what]").fill("Pizza");
  await A.waitForTimeout(400);
  await cost.locator("[data-expense-save]").click();
  await cost.waitFor({ state: "detached", timeout: T });
  await B.reload();
  await B.locator("[data-plan-mark-paid]").click();
  await B.locator("[data-plan-settled]").waitFor({ timeout: T });
  await B.goto(`${BASE}/chats/${encodeURIComponent(chatId)}`);
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await A.goto(`${BASE}/chats/${encodeURIComponent(chatId)}`);
  await A.getByLabel("Message", { exact: true }).fill(link);
  await A.getByRole("button", { name: "Send", exact: true }).click();
  const card = B.locator("[data-plan-card]").last();
  await card.getByText("2 going").waitFor({ timeout: T });
  if (!(await card.innerText()).includes("Dinner at the wharf")) throw new Error(await card.innerText());
  await film(B, "plan", 12);
  await B.waitForTimeout(3000);
  await B.screenshot({ path: path.join(OUT, "plan.png") });
  return (await card.innerText()).replace(/\s+/g, " ").slice(0, 160);
});

log(errors.length === 0, "no errors in the page", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(failures ? `${failures} failed` : "all passed");
process.exit(failures ? 1 : 0);
