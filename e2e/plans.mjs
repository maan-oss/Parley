// Plans: Ann makes a plan from New chat (two times to choose from and a thing to bring), and its link goes out. Someone with
// no account (Gus) opens it in a fresh browser, gives a name, says Going, ticks a time and takes the thing to bring. Ann sees
// it as it lands, picks the time, and Gus sees the time set. Ben gets the link in a chat, sees it drawn as the plan, opens
// it there and says Maybe as himself. The server keeps only sealed text and is never sent the key; a link without its key
// opens nothing; called off, everyone sees it's off. Needs PARLEY_URL and DATABASE_URL.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "plans");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Plan", handle: `annp${R}`, pw: "plan-Pass-1" };
const BEN = { name: "Ben Plan", handle: `benp${R}`, pw: "plan-Pass-2" };
const TITLE = `Rooftop dinner ${R}`;
// Found by searching (the stand-in for the place lookup knows it as a bar: e2e/mock-services.mjs).
const PLACE = "The Rooftop Bar";
const THING = "Dessert";
const T = 30_000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = async (label, p) => {
  try {
    await p;
    log(true, label);
  } catch (e) {
    log(false, label, String(e.message ?? e).split("\n")[0].slice(0, 160));
  }
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const errors = [];
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const A = await (await browser.newContext(phone)).newPage();
A.on("pageerror", (e) => errors.push(`A: ${e.message}`));
const B = await (await browser.newContext({ viewport: { width: 1280, height: 820 } })).newPage();
B.on("pageerror", (e) => errors.push(`B: ${e.message}`));
const G = await (await browser.newContext(phone)).newPage();
G.on("pageerror", (e) => errors.push(`G: ${e.message}`));

// Adds an expense on the plan's own keypad (components/parley/plan-expense.tsx): the amount pressed key by key, what it was
// typed, then Save, the sheet going down once it says Saved.
// A made-up view for the album: sky, hills and a road, in colours from a seed.
async function scene(seed) {
  const skies = [["#7fb6e8", "#e6f2ff"], ["#f6a96b", "#ffe3c4"], ["#5a6f9e", "#c9d5f0"], ["#8fd1c3", "#eefaf6"], ["#c77dbb", "#fbe0f2"], ["#e9c46a", "#fff3cf"], ["#4a8fb8", "#d3ecf7"]];
  const hills = ["#2f5d50", "#6b4f3a", "#3b4a6b", "#527a3c", "#5b3f63", "#8a6a2f", "#2c4f66"];
  const [a, b] = skies[seed % skies.length];
  const h = hills[seed % hills.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="900" height="1200" fill="url(#s)"/><circle cx="${200 + seed * 80}" cy="260" r="70" fill="#fff" opacity="0.7"/><path d="M0 700 L${180 + seed * 20} ${430 + seed * 10} L420 640 L${640 - seed * 15} 380 L900 620 L900 1200 L0 1200Z" fill="${h}" opacity="0.85"/><path d="M0 820 Q450 690 900 840 L900 1200 L0 1200Z" fill="${h}"/><path d="M420 1200 L470 820 L490 820 L560 1200Z" fill="#2a2a2e"/><path d="M478 1200 L480 840 L483 840 L488 1200Z" fill="#f4c542"/></svg>`;
  const sharp = (await import("sharp")).default;
  return sharp(Buffer.from(svg)).jpeg({ quality: 82 }).toBuffer();
}

async function addExpense(page, what, amount) {
  await page.locator("[data-plan-add-cost]").click();
  const sheet = page.locator("[data-add-expense]");
  await sheet.waitFor({ timeout: 15000 });
  for (const k of amount) await sheet.locator(`[data-key="${k}"]`).click();
  await sheet.locator("[data-expense=what]").fill(what);
  await page.waitForTimeout(400);
  await shot(page, `2b-expense-${what}.png`);
  await sheet.locator("[data-expense-save]").click();
  await sheet.waitFor({ state: "detached", timeout: 15000 });
}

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
const shot = (p, name) => p.screenshot({ path: path.join(OUT, name) }).catch(() => {});
// The whole page, top to foot, for looking over (not a check); and a step taken only for a picture, which never fails the run.
const whole = async (p, name) => {
  // The page scrolls inside the app's own box, so the window is made as tall as the plan for the picture, then put back.
  const was = p.viewportSize();
  try {
    // Short first: the page is at least as tall as the window, so its own height is read with the window out of the way.
    await p.setViewportSize({ width: was.width, height: 400 });
    await p.waitForTimeout(400);
    const tall = await p.evaluate(() => Math.ceil(document.querySelector("[data-plan-view]")?.scrollHeight ?? 0));
    if (tall > 200) await p.setViewportSize({ width: was.width, height: Math.min(tall, 6000) });
    await p.waitForTimeout(500);
    await p.screenshot({ path: path.join(OUT, name) });
  } catch { /* a picture only */ }
  await p.setViewportSize(was).catch(() => {});
  await p.waitForTimeout(300);
};
const look = async (fn) => { try { await fn(); } catch { /* a picture only */ } };

try {
  await signUp(A, ANN);
  await signUp(B, BEN);

  // Anything Ann's browser sends from here is watched for the plan's key.
  const sent = [];
  A.on("request", (r) => sent.push(`${r.url()} ${r.postData() ?? ""}`));

  // ----- 1. Ann makes the plan -----
  await A.goto(`${BASE}/new/chat`);
  await A.getByRole("button", { name: /^New plan/ }).click();
  const sheet = A.getByRole("dialog", { name: "New plan" });
  await check("New plan opens its sheet", sheet.waitFor({ timeout: T }));
  log((await A.evaluate(() => document.activeElement?.tagName)) !== "INPUT", "the keyboard isn't brought up by itself");
  await shot(A, "0-new.png");
  await sheet.getByLabel("What’s the plan?", { exact: true }).fill(TITLE);
  // With no time yet the key makes nothing: it says what is missing, in its own place.
  await sheet.locator("[data-plan-submit]").click();
  await A.waitForTimeout(700);
  log((await sheet.getByText("Missing. Fill this in.").count()) === 1 && (await A.locator("[data-plan-made]").count()) === 0, "Create plan says the time is missing, and makes nothing");
  await sheet.locator("[data-plan-when]").click();
  await A.waitForTimeout(500);
  await shot(A, "0-time.png");
  await sheet.getByRole("button", { name: "Suggest another time", exact: true }).click();
  await check("a second time is added, and the cover says a time is being found", sheet.getByText("Finding a time", { exact: true }).waitFor({ timeout: 3000 }));
  log((await sheet.getByRole("button", { name: "Date: " + "", exact: false }).count()) === 2, "two date cards");
  // Where: searched for, each place with the picture for its kind; picking one puts the sheet away.
  await sheet.locator("[data-plan-where]").click();
  const places = A.getByRole("dialog", { name: "Location" });
  await places.locator("[data-place-search]").fill("rooftop");
  await check("typing finds places, each with a picture for its kind", places.locator("[data-place-result=drinks]", { hasText: PLACE }).waitFor({ timeout: 8000 }));
  log((await places.locator("[data-place-typed]").count()) === 1, "what was typed can be used as it is");
  await A.evaluate(() => document.activeElement?.blur?.());
  await A.waitForTimeout(400);
  await shot(A, "0e-place-search.png");
  await places.locator("[data-place-result=drinks]").click();
  await check("the place picked is on the plan, with the rest of its address", sheet.locator("[data-plan-where]", { hasText: PLACE }).filter({ hasText: "Wharf Street" }).waitFor({ timeout: 5000 }));
  await check("and a small map of it is drawn under its name", sheet.locator("[data-plan-where] [data-place-map] img").waitFor({ timeout: 25000 }));
  await sheet.locator("[data-plan-where]").scrollIntoViewIfNeeded();
  await A.waitForTimeout(400);
  await shot(A, "0f-place-map.png");
  const item = sheet.getByLabel("Something to bring", { exact: true }).first();
  await item.fill(THING);
  await item.press("Enter");
  await check("a thing to bring is added", sheet.getByText(THING, { exact: true }).waitFor({ timeout: 3000 }));
  // As Apple Invites: a photo of your own for the background, the name in another style, and a link for everyone.
  const sharp = (await import("sharp")).default;
  const photo = await sharp({ create: { width: 1600, height: 1000, channels: 3, background: { r: 214, g: 92, b: 70 } } })
    .composite([{ input: Buffer.from('<svg width="1600" height="1000"><circle cx="1100" cy="420" r="180" fill="#ffd98a"/><rect y="640" width="1600" height="360" fill="#1d2738"/></svg>') }])
    .jpeg({ quality: 85 }).toBuffer();
  await sheet.locator("[data-plan-background]").click();
  // Add background is a sheet of its own, over the plan's.
  const grounds = A.getByRole("dialog", { name: /^(Add|Edit) background$/ });
  await check("Add background opens over the plan, the backgrounds shelved by kind", grounds.getByRole("radiogroup", { name: "Colours", exact: true }).waitFor({ timeout: 5000 }));
  await check("photographs are shelved first, by the sort of plan they suit", grounds.getByRole("radiogroup", { name: "Celebrations", exact: true }).getByRole("radio").nth(9).waitFor({ state: "attached", timeout: 5000 }));
  log((await grounds.getByRole("radiogroup").count()) === 8, "whole designs, the animated ones, four shelves of photographs, one of gradients and one of colours");
  log((await grounds.getByRole("radiogroup").getByRole("radio").count()) === 61, "ten whole designs, seven animated, twenty-eight photographs, eight gradients and eight colours");
  await A.waitForTimeout(500);
  await shot(A, "0a-backgrounds.png");
  await grounds.getByRole("radio", { name: "Cover 18", exact: true }).click();
  await check("choosing puts the sheet away", grounds.waitFor({ state: "hidden", timeout: 5000 }));
  await check("a photograph is worn as the background", sheet.locator("[data-plan-background]", { hasText: "Design" }).waitFor({ timeout: 5000 }));
  await A.waitForTimeout(500);
  await shot(A, "0a2-photograph.png");
  await sheet.locator("[data-plan-background]").click();
  // Once there is a background, the same key opens the whole design (invite-studio.tsx), the backgrounds first in it.
  const studio = A.getByRole("dialog", { name: "Design", exact: true });
  await studio.locator('[data-plan-backgrounds] input[type="file"][accept="image/*"]').first().setInputFiles({ name: "rooftop.jpg", mimeType: "image/jpeg", buffer: photo });
  await A.waitForTimeout(1500);
  await studio.locator("[data-studio-done]").click();
  await check("Done puts the design away", studio.waitFor({ state: "hidden", timeout: 8000 }));
  await check("the photo becomes the background", sheet.locator("[data-plan-background]", { hasText: "Design" }).waitFor({ timeout: 8000 }));
  await sheet.getByLabel("What’s the plan?", { exact: true }).focus();
  await sheet.getByRole("radio", { name: "Title style 2", exact: true }).click();
  await sheet.getByLabel("Paste a link: playlist, tickets, registry", { exact: true }).fill("open.spotify.com/playlist/rooftop");
  await sheet.getByLabel("What it is (optional)", { exact: true }).fill("Dinner playlist");
  await sheet.getByRole("button", { name: "Add link", exact: true }).click();
  await check("the link is added", sheet.getByText("Dinner playlist", { exact: true }).waitFor({ timeout: 3000 }));
  await shot(A, "0b-styled.png");
  await look(async () => {
    await A.evaluate(() => document.activeElement?.blur?.());
    const box = sheet.locator(".sheet-scroll").first();
    await box.evaluate((el) => el.scrollTo(0, el.scrollHeight));
    await A.waitForTimeout(400);
    await shot(A, "0d-form-foot.png");
    await box.evaluate((el) => el.scrollTo(0, 0));
    await A.waitForTimeout(400);
    await shot(A, "0c-form-top.png");
  });
  await sheet.locator("[data-plan-submit]").click();
  await check("the plan is made and its link shown", A.locator("[data-plan-made]").waitFor({ timeout: T }));
  const link = (await A.locator("[data-plan-link]").innerText()).trim();
  const m = /\/plan\/([A-Za-z0-9_-]{22})#k=([A-Za-z0-9_-]{43})$/.exec(link);
  log(!!m, "the link carries the plan's id and its key after #", link.slice(0, 60));
  const [, planId, key] = m ?? [];
  await shot(A, "1-made.png");

  // The server keeps only sealed text, and was never sent the key.
  const row = await withDb((db) => db.one("SELECT body FROM plans WHERE id = ?", planId));
  log(!!row && !row.body.includes(TITLE) && !row.body.includes(PLACE) && /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(row.body), "the server keeps the plan sealed");
  // The maker is down as going (sealed too).
  await check("its maker's own answer is in", (async () => {
    for (let i = 0; i < 20; i++) {
      const n = await withDb((db) => db.one("SELECT count(*)::int AS n FROM plan_answers WHERE plan_id = ?", planId));
      if (n?.n === 1) return;
      await A.waitForTimeout(300);
    }
    throw new Error("no answer");
  })());

  // ----- 2. Gus, with no account, opens the link and answers -----
  await G.goto(link);
  await check("the plan opens for someone with no account", G.locator("h1", { hasText: TITLE }).waitFor({ timeout: T }));
  log(await G.getByText("Finding a time", { exact: true }).first().isVisible(), "with two times it's still finding one");
  log((await G.locator("[data-plan-footer]").count()) === 1, "a line about Parley sits under it");
  await check("its own photo is its background, opened with the key", G.waitForFunction(() => [...document.querySelectorAll("[data-plan-view] div")].some((d) => d.style.backgroundImage.includes("blob:")), null, { timeout: T }));
  log(/serif/i.test(await G.locator("h1", { hasText: TITLE }).evaluate((h) => getComputedStyle(h).fontFamily)), "the name is set in the style its maker chose");
  log((await G.locator("[data-plan-url]").getAttribute("href")) === "https://open.spotify.com/playlist/rooftop", "its link is there for everyone");
  log(/ll=-27\.4661,153\.0301/.test((await G.locator("[data-plan-place] a").first().getAttribute("href")) ?? ""), "Maps opens at its place's own point");
  await check("its place shows a small map, opened with the key, with nothing asked of a map service", G.locator("[data-plan-place] [data-place-map] img").waitFor({ timeout: T }));
  log((await G.locator("[data-plan-place] [data-place-map]", { hasText: "OpenStreetMap" }).count()) === 1, "the map says whose it is");
  log((await G.locator("[data-plan-time] [data-avatar]").count()) === 0, "the times carry no faces");
  await shot(G, "2a-guest-photo.png");
  // The reply, as Apple Invites takes one: the answer opens a sheet for a name, how many, a few words, and Send reply.
  await G.locator("[data-plan-choice=yes]").click();
  const reply = G.locator("[data-plan-reply-sheet]");
  await check("answering opens the reply", reply.waitFor({ timeout: 5000 }));
  await G.waitForTimeout(600);
  await shot(G, "2c0-reply-empty.png");
  await reply.locator("[data-plan-send]").click();
  await check("sending with no name asks for one first", G.getByText("Add your name first, so people know who’s answering.").waitFor({ timeout: 3000 }));
  await reply.locator("[data-plan-name]").fill("Gus Guest");
  // A new plan lets people say how many are coming: Gus brings one more, and that stays as the rest of the answer changes.
  await reply.locator("[data-plan-party]").getByRole("button", { name: "More", exact: true }).click();
  await check("Gus says one more is coming with him", reply.locator("[data-plan-party]", { hasText: "You and 1 more" }).waitFor({ timeout: 5000 }));
  await reply.locator("[data-plan-note]").fill("Bringing my sister");
  await G.evaluate(() => document.activeElement?.blur?.());
  await G.waitForTimeout(500);
  await shot(G, "2c-reply.png");
  await reply.locator("[data-plan-send]").click();
  await check("Gus is going, and the capsule says so", G.locator("[data-plan-choice=yes][aria-checked=true]").waitFor({ timeout: T }));
  await check("with one more, counted in who's going", G.locator("[data-plan-count=yes]", { hasText: "3 Going" }).waitFor({ timeout: T }));
  await check("what he said shows with who's coming", G.locator("[data-plan-people]", { hasText: "Bringing my sister" }).waitFor({ timeout: 5000 }));
  await G.locator("[data-plan-time='0'] button[role=checkbox]").click();
  await check("Gus ticks the first time", G.locator("[data-plan-time='0'] button[aria-checked=true]").waitFor({ timeout: 5000 }));
  await G.locator("[data-plan-thing='0'] button").click();
  await check("and takes the thing to bring", G.locator("[data-plan-thing='0'] button[aria-pressed=true]").waitFor({ timeout: 5000 }));
  await G.locator("[data-plan-time='1'] button[role=checkbox]").click();
  await G.waitForTimeout(600);
  await G.locator("[data-plan-time='1'] button[role=checkbox]").click();
  await G.waitForTimeout(800);
  await shot(G, "2-guest.png");
  // The album: there from the start for anyone who has answered, going or not. Gus adds a photo; it isn't the background.
  await check("the album is there once he has answered", G.locator("[data-plan-photos] [data-plan-add-photos]").waitFor({ timeout: 8000 }));
  // Picked photos wait in a drawer: taken back out, more added, and nothing sent until Add.
  const other = await sharp({ create: { width: 1200, height: 1200, channels: 3, background: { r: 52, g: 120, b: 160 } } }).jpeg({ quality: 85 }).toBuffer();
  await G.locator("[data-plan-photo-input]").setInputFiles([{ name: "us.jpg", mimeType: "image/jpeg", buffer: photo }, { name: "sky.jpg", mimeType: "image/jpeg", buffer: other }, { name: "sky2.jpg", mimeType: "image/jpeg", buffer: other }]);
  const picks = G.locator("[data-plan-picks]");
  await check("the photos picked wait in a drawer", picks.locator("[data-plan-pick]").nth(2).waitFor({ timeout: 5000 }));
  log(await G.getByText("You can add 27 more.", { exact: true }).isVisible(), "which says how many more will fit");
  log((await G.locator("[data-plan-photos] [data-plan-photo-pending]").count()) === 0, "and nothing is sent yet");
  await G.waitForTimeout(500);
  await shot(G, "2h-album-drawer.png");
  await picks.locator("[data-plan-pick-x]").nth(2).click();
  await check("one is taken back out", G.getByText("You can add 28 more.", { exact: true }).waitFor({ timeout: 5000 }));
  log((await picks.locator("[data-plan-pick-more]").count()) === 1, "there is a way to pick more");
  await picks.locator("[data-plan-picks-send]").click();
  await check("Add puts the drawer away", picks.waitFor({ state: "hidden", timeout: 5000 }));
  await check("his photos are in the album", G.locator("[data-plan-photos] button[aria-label=Photos] img").nth(1).waitFor({ timeout: 20_000 }));
  await G.locator("[data-plan-photos]").scrollIntoViewIfNeeded();
  await G.waitForTimeout(500);
  await shot(G, "2i-album.png");
  // Ann adds the trip's views too, so the album has more than one person's.
  const scenes = await Promise.all([0, 1, 2, 3, 4, 5, 6].map(scene));
  await A.goto(link);
  await A.locator("[data-plan-photo-input]").setInputFiles(scenes.map((buffer, i) => ({ name: `view${i}.jpg`, mimeType: "image/jpeg", buffer })));
  await A.locator("[data-plan-picks] [data-plan-picks-send]").click();
  await check("Ann's photos go in", A.locator("[data-plan-photos] button[aria-label=Photos] img").nth(6).waitFor({ timeout: 30_000 }));
  await G.reload();
  await check("and Gus sees them", G.locator("[data-plan-photos] button[aria-label=Photos] img").nth(6).waitFor({ timeout: 30_000 }));
  // The album over the whole screen: held, the photos gather into one; then by person, and one person's one at a time.
  await G.locator("[data-plan-album-open]").click();
  await check("the album opens over the page", G.locator("[data-plan-album] [data-album-stage]").waitFor({ timeout: 5000 }));
  await G.waitForTimeout(480);
  await shot(G, "2k0-album-coming.png");
  await G.waitForTimeout(2000);
  await shot(G, "2k-album-scatter.png");
  // No face over a photo, nor its name.
  const over = await G.evaluate(() => {
    const box = (sel) => [...document.querySelectorAll(sel)].map((e) => e.getBoundingClientRect());
    const tiles = box("[data-album-tile]");
    return box("[data-album-face]").filter((f) => tiles.some((r) => f.left + 14 < r.right - 3 && f.right - 14 > r.left + 3 && f.top + 2 < r.bottom - 3 && f.bottom - 2 > r.top + 3)).length;
  });
  log(over === 0, "no one's picture lies over a photo", String(over));
  const gather = G.locator("[data-album-gather]");
  const gb = await gather.boundingBox();
  await G.mouse.move(gb.x + gb.width / 2, gb.y + gb.height / 2);
  await G.mouse.down();
  await G.waitForTimeout(750);
  await shot(G, "2l0-album-gathering.png");
  await G.waitForTimeout(3600);
  await G.mouse.up();
  await G.waitForTimeout(700);
  await shot(G, "2l-album-gathered.png");
  await check("held, every photo is gathered and the album offers them all", gather.filter({ hasText: /See all \d+ photos/ }).waitFor({ timeout: 4000 }));
  await gather.click();
  await check("by person", G.locator("[data-album-person]").first().waitFor({ timeout: 4000 }));
  await G.waitForTimeout(700);
  await shot(G, "2m-album-people.png");
  await G.locator("[data-album-person]").first().click();
  await check("one person's photos, one at a time, with their times to scrub", G.locator("[data-album-ruler]").waitFor({ timeout: 4000 }));
  await G.waitForTimeout(1100);
  await shot(G, "2n-album-person.png");
  const rr = await G.locator("[data-album-ruler]").boundingBox();
  await G.mouse.move(rr.x + rr.width / 2, rr.y + 74);
  await G.mouse.down();
  for (let i = 1; i <= 10; i++) await G.mouse.move(rr.x + rr.width / 2 - i * 9, rr.y + 74);
  await shot(G, "2n1-album-scrub.png");
  await G.mouse.up();
  await G.waitForTimeout(800);
  await shot(G, "2n2-album-scrubbed.png");
  log(Number(await G.locator("[data-album-ruler]").getAttribute("aria-valuenow")) === 2, "the ruler dragged two photos along shows the third");
  await G.locator("[data-album-row]").click();
  await check("a photo tapped fills the screen", G.locator("[data-album-big]").waitFor({ timeout: 4000 }));
  await G.waitForTimeout(600);
  await shot(G, "2o-album-big.png");
  await G.locator("[data-album-big]").click();
  await G.locator("[data-album-big]").waitFor({ state: "detached", timeout: 4000 });
  await G.keyboard.press("Escape");
  await G.waitForTimeout(240);
  await shot(G, "2p-album-closing.png");
  await G.waitForTimeout(700);
  await shot(G, "2p1-album-back.png");
  await G.keyboard.press("Escape");
  await G.waitForTimeout(700);
  await shot(G, "2p2-album-drawer.png");
  await G.keyboard.press("Escape");
  await check("and the album closes", G.locator("[data-plan-album]").waitFor({ state: "detached", timeout: 5000 }));
  // Get updates: one tile, the whole of it the row (where this browser can be told of changes at all).
  if ((await G.locator("[data-plan-watch]").count()) === 1) {
    log(await G.locator("[data-plan-watch]").evaluate((el) => el.className.includes("glass") && !el.querySelector(".rounded-2xl, .glass")), "Get updates is one tile, with no second ground inside it");
    await G.locator("[data-plan-watch]").scrollIntoViewIfNeeded();
    await G.waitForTimeout(400);
    await shot(G, "2j-updates.png");
  }
  await look(async () => { await G.evaluate(() => window.scrollTo(0, 0)); await G.waitForTimeout(300); await whole(G, "2f-guest-whole.png"); });
  const answers = await withDb((db) => db.all("SELECT responder, user_id FROM plan_answers WHERE plan_id = ?", planId));
  log(answers.length === 2 && answers.some((a) => a.responder.startsWith("g_") && a.user_id === null), "the guest's answer is kept under a token, not an account");

  // ----- 3. Ann opens it, sees Gus, and picks the time -----
  await A.goto(link);
  await check("Ann sees three going", A.locator("[data-plan-count=yes]", { hasText: "3 Going" }).waitFor({ timeout: T }));
  log((await A.locator("[data-plan-choice]").count()) === 0 && (await A.locator("[data-plan-invite]").count()) === 1, "its maker has Send a note and Invite guests where the reply is");
  await A.waitForTimeout(700);
  await shot(A, "4-host.png");
  await whole(A, "4-host-whole.png");
  await look(async () => {
    await A.locator("[data-plan-more]").click();
    await A.waitForTimeout(500);
    await shot(A, "4a-host-menu.png");
    await A.keyboard.press("Escape");
    await A.waitForTimeout(400);
    await A.locator("[data-plan-invite]").click();
    await A.locator("[data-plan-copy]").waitFor({ timeout: 4000 });
    await A.waitForTimeout(500);
    await shot(A, "4d-host-invite.png");
    await A.keyboard.press("Escape");
    await A.waitForTimeout(500);
    await A.locator("[data-plan-more]").click();
    await A.getByRole("menuitem", { name: "Edit plan" }).or(A.getByRole("button", { name: "Edit plan", exact: true })).first().click();
    await A.getByRole("dialog", { name: "Edit plan" }).waitFor({ timeout: 4000 });
    await A.waitForTimeout(600);
    await shot(A, "4e-host-edit.png");
    await A.keyboard.press("Escape");
    await A.waitForTimeout(600);
  });
  await A.locator("[data-plan-people] button").click();
  await check("the guest list has Gus, with one more and what he said", A.locator("[data-plan-group=yes]", { hasText: "Gus Guest" }).filter({ hasText: "+1" }).filter({ hasText: "Bringing my sister" }).waitFor({ timeout: 5000 }));
  await shot(A, "2d-guests.png");
  await A.keyboard.press("Escape");
  await A.locator("[data-plan-group]").first().waitFor({ state: "detached", timeout: 5000 }).catch(() => {});
  await check("and that Gus is bringing it", A.locator("[data-plan-thing='0']", { hasText: "Gus" }).waitFor({ timeout: 5000 }));
  await A.locator("[data-plan-pick='0']").click();
  await check("Gus sees the time set", G.locator("h1 + span").filter({ hasNotText: "Finding a time" }).waitFor({ timeout: 15_000 }));
  await G.locator("[data-plan-calendar]").click();
  await check("and can add it to a calendar", G.getByText("Google Calendar", { exact: true }).waitFor({ timeout: 5000 }));
  await G.waitForTimeout(400);
  await shot(G, "2g-guest-calendar.png");
  await G.keyboard.press("Escape");

  // ----- 4. Ben gets the link in a chat and answers there, as himself -----
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatPath = new URL(A.url()).pathname;
  await A.getByLabel("Message", { exact: true }).fill(link);
  await A.getByRole("button", { name: "Send", exact: true }).click();
  await check("in the chat the link is drawn as the plan", A.locator(`[data-plan-card="${planId}"]`).waitFor({ timeout: T }));
  await A.waitForTimeout(1200);
  await shot(A, "5-card.png");
  await B.goto(`${BASE}${chatPath}`);
  const card = B.locator(`[data-plan-card="${planId}"]`);
  await check("Ben sees the plan in the chat", card.filter({ hasText: TITLE }).waitFor({ timeout: T }));
  await B.waitForTimeout(1200);
  await shot(B, "5b-desktop-chat.png");
  await card.click();
  await check("it opens over the chat", B.locator(`[data-plan-view="${planId}"]`).waitFor({ timeout: T }));
  await B.waitForTimeout(1200);
  await shot(B, "5c-desktop-plan.png");
  log((await B.locator("[data-plan-name]").count()) === 0, "signed in, no name is asked for");
  await B.locator("[data-plan-choice=maybe]").click();
  await B.waitForTimeout(600);
  await shot(B, "5d-desktop-reply.png");
  await B.locator("[data-plan-send]").click();
  await check("Ben's Maybe is in", B.locator("[data-plan-choice=maybe][aria-checked=true]").waitFor({ timeout: T }));
  await check("Ann sees Ben's Maybe", A.locator(`[data-plan-card="${planId}"]`).waitFor({ timeout: 2000 }).then(async () => {
    await A.goto(link);
    await A.locator("[data-plan-count=maybe]", { hasText: "1 Maybe" }).waitFor({ timeout: T });
  }));
  await B.keyboard.press("Escape");
  await check("Escape closes it back to the chat", B.locator(`[data-plan-view="${planId}"]`).waitFor({ state: "detached", timeout: 5000 }));

  log(!sent.some((s) => s.includes(key) && !s.startsWith(`${BASE}/plan/`)), "Ann's browser never sent the key anywhere");

  // ----- 5. A link without its key, and one with the wrong key, open nothing -----
  await G.goto(`${BASE}/plan/${planId}`);
  await check("no key: the plan can't be opened", G.getByText("This plan can’t be opened", { exact: true }).waitFor({ timeout: T }));
  await shot(G, "6-gone.png");
  await G.goto(`${BASE}/plan/${planId}#k=${"A".repeat(43)}`);
  await check("the wrong key: the plan can't be opened", G.getByText("This plan can’t be opened", { exact: true }).waitFor({ timeout: T }));

  // ----- 5b. An update from Ann, and the costs split between who's going -----
  await A.goto(link);
  await A.locator("[data-plan-news-open]").click();
  await A.locator("[data-plan-news-text]").fill("Bring a jacket, it gets windy up there");
  await look(async () => { await A.evaluate(() => document.activeElement?.blur?.()); await A.waitForTimeout(500); await shot(A, "4c-host-note.png"); });
  await A.locator("[data-plan-news-post]").click();
  await G.goto(link);
  await check("Gus sees Ann's update", G.locator("[data-plan-news]", { hasText: "Bring a jacket" }).waitFor({ timeout: T }));
  await addExpense(G, "Snacks", "30");
  await A.reload();
  await addExpense(A, "Pizza", "90");
  // Ann splits the pizza with Gus alone: dragged onto it, the cost divides into a bubble each.
  await A.locator("[data-plan-cost=mine] [data-plan-cost-split]").first().click();
  const splitSheet = A.locator("[data-split-sheet]");
  await splitSheet.waitFor({ timeout: 5000 });
  await A.waitForTimeout(700);
  await shot(A, "2b-split-empty.png");
  const gus = splitSheet.locator("[data-split-person]", { hasText: "Gus" });
  const from = await gus.boundingBox();
  const to = await splitSheet.locator("[data-split-bubble=me]").boundingBox();
  await A.mouse.move(from.x + from.width / 2, from.y + 20);
  await A.mouse.down();
  for (let i = 1; i <= 12; i++) await A.mouse.move(from.x + from.width / 2 + ((to.x + to.width / 2 - from.x - from.width / 2) * i) / 12, from.y + 20 + ((to.y + to.height / 2 - from.y - 20) * i) / 12);
  await A.waitForTimeout(150);
  await shot(A, "2b-split-drag.png");
  await A.mouse.up();
  await check("dropped on it, the cost splits in two", splitSheet.locator("[data-split-bubble]").nth(1).waitFor({ timeout: 4000 }));
  await A.waitForTimeout(140);
  await shot(A, "2b-split-tearing.png");
  await A.waitForTimeout(1500);
  await shot(A, "2b-split.png");
  await splitSheet.locator("[data-split-save]").click();
  await A.waitForTimeout(420);
  await shot(A, "2b1-split-melt.png");
  await A.waitForTimeout(480);
  await shot(A, "2b2-split-fly.png");
  await check("the drop opens at the top as Request sent", A.locator("[data-split-sent]", { hasText: "Request sent" }).waitFor({ timeout: 4000 }));
  await A.waitForTimeout(500);
  await shot(A, "2b3-split-sent.png");
  await check("the pizza now says it is split two ways", A.locator("[data-plan-cost-with]").first().waitFor({ timeout: 8000 }));
  await check("Ann sees Gus owes her", A.locator("[data-plan-transfer=owed]", { hasText: "Gus" }).waitFor({ timeout: T }));
  await G.reload();
  await check("Gus sees what he owes Ann", G.locator("[data-plan-transfer=mine]", { hasText: "Ann" }).waitFor({ timeout: T }));
  await G.locator("[data-plan-mark-paid]").click();
  await check("marked paid: nothing left owing, the payment kept with a way to undo it", G.locator("[data-plan-settled]", { hasText: "Ann" }).waitFor({ timeout: T }));
  await check("and no transfer left", G.locator("[data-plan-transfer]").waitFor({ state: "detached", timeout: T }));
  await shot(G, "2b-costs.png");
  await look(async () => { await G.evaluate(() => window.scrollTo(0, 0)); await G.waitForTimeout(300); await whole(G, "2h-guest-whole-later.png"); await A.reload(); await A.locator("[data-plan-invite]").waitFor({ timeout: 8000 }); await A.waitForTimeout(800); await whole(A, "4f-host-whole-later.png"); });

  // ----- 6. Called off -----
  await G.goto(link);
  await G.locator("h1", { hasText: TITLE }).waitFor({ timeout: T });
  // Duplicate: a new plan started from this one, its name kept and its time still to set.
  await A.locator("[data-plan-more]").click();
  await A.getByRole("menuitem", { name: "Duplicate" }).or(A.getByRole("button", { name: "Duplicate", exact: true })).first().click();
  const copy = A.getByRole("dialog", { name: "New plan" });
  await check("Duplicate opens a new plan with this one's name", copy.getByLabel("What’s the plan?", { exact: true }).waitFor({ timeout: 5000 }));
  log((await copy.getByLabel("What’s the plan?", { exact: true }).inputValue()) === TITLE && (await copy.locator("[data-plan-when]").getAttribute("aria-expanded")) !== null, "the name is kept, its time still to set");
  // Its own photo comes with it (a copy, made ready as a chosen photo is).
  await check("the copy wears the same photo", copy.locator('[style*="blob:"]').first().waitFor({ timeout: 8000 }));
  await A.waitForTimeout(600);
  await shot(A, "2e-duplicate.png");
  await A.keyboard.press("Escape");
  await copy.waitFor({ state: "hidden", timeout: 5000 });
  await A.locator("[data-plan-more]").click();
  await A.getByRole("menuitem", { name: "Call off" }).or(A.getByRole("button", { name: "Call off", exact: true })).first().click();
  await A.waitForTimeout(500);
  await shot(A, "3a-calloff.png");
  await A.getByRole("alertdialog", { name: "Call off this plan?" }).getByRole("button", { name: "Call off", exact: true }).click();
  await check("Gus sees it's off, and who called it off", G.getByText("Ann called this plan off.", { exact: true }).waitFor({ timeout: 15_000 }));
  log((await G.locator("#plan-times, #plan-bring, #plan-asks, [data-plan-place], [data-plan-url]").count()) === 0, "off: the times, what to bring, the place's tile and the links are gone");
  log((await G.locator("[data-plan-people]").count()) === 1 && (await G.locator("[data-plan-host]").count()) === 1, "off: who hosted and who was coming stay");
  log((await G.locator("[data-plan-choice]").count()) === 0, "and can no longer answer");
  await shot(G, "3-off.png");
  // Its maker's own page: the same, in their words, with the way to start it again.
  await check("Ann's page says she called it off, and offers to start it again", A.locator("[data-plan-off]", { hasText: "You called this plan off." }).locator("[data-plan-again]").waitFor({ timeout: 15_000 }));
  await A.locator("[data-plan-more]").click();
  await A.waitForTimeout(500);
  log((await A.getByRole("menuitem", { name: "Share link" }).count()) === 0 && (await A.getByRole("menuitem", { name: "Duplicate" }).count()) === 1, "off: the menu keeps Copy link and Duplicate, and drops Share");
  await shot(A, "3c-off-host-menu.png");
  await A.keyboard.press("Escape");
  await A.waitForTimeout(400);
  await shot(A, "3d-off-host.png");
  await whole(G, "3b-off-whole.png");
  // The maker takes an answer off the plan; nobody else is offered it.
  await G.locator("[data-plan-people] button").first().click();
  await G.locator("[data-plan-group]").first().waitFor({ timeout: 5000 });
  log((await G.locator("[data-plan-remove]").count()) === 0, "a guest isn't offered to remove anyone");
  await A.locator("[data-plan-people] button").first().click();
  await A.getByRole("button", { name: "Remove Gus Guest", exact: true }).click();
  await A.waitForTimeout(500);
  await shot(A, "3e-remove.png");
  await A.getByRole("button", { name: "Remove", exact: true }).click();
  await check("Gus's answer is gone from the plan", A.locator("[data-plan-group]", { hasText: "Gus Guest" }).waitFor({ state: "detached", timeout: 8000 }));
} catch (e) {
  log(false, "plans run", String(e.message ?? e).split("\n")[0].slice(0, 200));
}

const real = errors.filter((e) => !/ResizeObserver|Server Reference/.test(e));
log(real.length === 0, "no page errors", real.join(" | ").slice(0, 300));
await browser.close();
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
