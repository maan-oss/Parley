// A plan whose maker approves its guests: an answer waits, seen by nobody but the two of them, until the maker lets it in.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "plans");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ANN = { name: "Ann Plan", handle: `annp${R}`, pw: "plan-pass-1" };
const BEN = { name: "Ben Plan", handle: `benp${R}`, pw: "plan-pass-2" };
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

  await A.goto(`${BASE}/new/chat`);
  await A.getByRole("button", { name: /^New plan/ }).click();
  const sheet = A.getByRole("dialog", { name: "New plan" });
  await sheet.getByLabel("What’s the plan?", { exact: true }).fill("Small dinner");
  await sheet.locator("[data-plan-when]").click();
  await A.waitForTimeout(400);
  await sheet.getByRole("switch", { name: "Approve guests first" }).click();
  await A.waitForTimeout(300);
  await sheet.locator("[data-plan-approve]").scrollIntoViewIfNeeded();
  await shot(A, "a0-switch.png");
  await sheet.locator("[data-plan-submit]").click();
  await A.locator("[data-plan-made]").waitFor({ timeout: T });
  const link = (await A.locator("[data-plan-link]").innerText()).trim();
  const id = /\/plan\/([A-Za-z0-9_-]{22})/.exec(link)[1];

  await G.goto(link);
  await G.locator("[data-plan-choice=yes]").click();
  const reply = G.locator("[data-plan-reply-sheet]");
  await reply.locator("[data-plan-name]").fill("Gus Guest");
  await reply.locator("[data-plan-send]").click();
  await check("Gus is told he is waiting for the host", G.locator("[data-plan-waiting]", { hasText: "Waiting for the host to let you in." }).waitFor({ timeout: T }));
  await G.waitForTimeout(700);
  await shot(G, "a1-waiting.png");
  await G.reload();
  await check("and still is after a reload, with his answer kept", G.locator("[data-plan-waiting]").waitFor({ timeout: T }));
  log((await G.locator("[data-plan-choice=yes][aria-checked=true]").count()) === 1, "his answer shows as he gave it");
  log((await G.locator("[data-plan-photos] [data-plan-add-photos]").count()) === 0, "he can't add photos yet");

  // Somebody else with the link: nothing of him, on the page or from the server.
  const other = await (await B.context().request.get(`${BASE}/api/plans/${id}`)).json();
  log(other.answers.every((a) => !a.waiting) && other.answers.length === 1, "nobody else is sent an answer that waits", String(other.answers.length));
  const pushy = await B.context().request.fetch(`${BASE}/api/plans/${id}/answer`, { method: "PATCH", data: { who: "g_00000000000000000000000000000000" }, headers: { origin: BASE } });
  log(pushy.status() === 401 || pushy.status() === 403, "only its maker lets people in", String(pushy.status()));

  await A.goto(link);
  await check("Ann sees someone is waiting for her", A.locator("[data-plan-waiting-open]", { hasText: "1" }).waitFor({ timeout: T }));
  await A.waitForTimeout(900);
  await shot(A, "a2-host.png");
  log((await A.locator("[data-plan-count=yes]", { hasText: "2" }).count()) === 0, "he isn't counted as going");
  await A.locator("[data-plan-waiting-open]").click();
  await A.waitForTimeout(600);
  await shot(A, "a3-host-list.png");
  await A.locator("[data-plan-let-in]").click();
  await check("let in, he is on the guest list", A.locator("[data-plan-group=yes]", { hasText: "Gus Guest" }).waitFor({ timeout: T }));
  await check("Gus sees he is in", G.locator("[data-plan-waiting]").waitFor({ state: "detached", timeout: 15_000 }));
  await check("and can add photos now", G.locator("[data-plan-photos] [data-plan-add-photos]").waitFor({ timeout: 8000 }));
} catch (e) {
  log(false, "the run", String(e.message ?? e).split("\n")[0].slice(0, 200));
  await shot(A, "a-fail-A.png");
  await shot(G, "a-fail-G.png");
}
log(errors.length === 0, "no page errors", errors.join(" | ").slice(0, 300));
await browser.close();
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
