// The keys at the top of a chat (components/parley/key-morph.ts, group-call-start.tsx CallPicker), on a phone and in both looks:
//  - Classic has one Call key, which opens a picker: Voice call, Video call, Send call link, Schedule a call; in a group Select
//    people too.
//  - Opening the chat's info, the Call key grows into Edit while back and the … hold their place, and back again going back or
//    pulled from the edge. Nothing of it is left on the page after.
//  - Edit opens the person's details, or a group's name.
// Needs PARLEY_URL and DATABASE_URL. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "key-morph");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const ADA = { name: "Ada Keys", handle: `adakey${R}`, pw: "keys-Pass-1" };
const BEN = { name: "Ben Keys", handle: `benkey${R}`, pw: "keys-Pass-2" };
const log = (ok, label, extra = "") => {
  if (!ok) process.exitCode = 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const A = await (await browser.newContext(phone)).newPage();
const B = await (await browser.newContext(phone)).newPage();
const errors = [];
A.on("pageerror", (e) => errors.push(e.message));
const shot = (n) => A.screenshot({ path: path.join(OUT, `${n}.png`) });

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


// Slows the keys' and screens' own animations, so a picture can be taken in the middle, then stops them all half way.
const half = async (at) => {
  await A.waitForFunction(() => document.querySelector("[data-key-morphing]"), null, { timeout: 8000, polling: "raf" });
  return A.evaluate((k) => {
    const all = document.getAnimations().filter((a) => a.effect?.getTiming().iterations === 1);
    for (const a of all) {
      a.pause();
      a.currentTime = Number(a.effect.getTiming().duration) * k;
    }
    window.__held = all;
    const r = (el) => el && { x: Math.round(el.getBoundingClientRect().x), w: Math.round(el.getBoundingClientRect().width) };
    return [...document.querySelector("[data-key-morphing]").children].map(r);
  }, at);
};
const go = () => A.evaluate(() => window.__held.forEach((a) => a.play()));
const clean = async (label) => {
  await A.waitForFunction(() => !document.querySelector("[data-key-morphing]"), null, { timeout: 8000 });
  const lost = await A.evaluate(() => [...document.querySelectorAll("[data-key-morph]")].filter((e) => e.style.visibility === "hidden").length);
  log(lost === 0, label, `${lost} hidden`);
};
const menu = async (want, label, name) => {
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: want[0], exact: true }).waitFor({ timeout: T });
  await A.waitForTimeout(600);
  const got = (await A.getByRole("menuitem").allInnerTexts()).map((x) => x.trim());
  log(JSON.stringify(got) === JSON.stringify(want), label, got.join(", "));
  await shot(name);
  await A.keyboard.press("Escape");
  await A.getByRole("menuitem").first().waitFor({ state: "detached", timeout: T });
};
// The picker frame by frame, on a clock of its own: a drop of glass comes out of the key, flows past the card's size and back, and closing
// goes back into the key, with nothing left over.
const film = async () => {
  await A.evaluate(() => {
    const real = window.requestAnimationFrame;
    const stop = window.cancelAnimationFrame;
    let queue = [];
    let id = 1e6;
    let now = performance.now();
    window.requestAnimationFrame = (f) => (queue.push([++id, f]), id);
    window.cancelAnimationFrame = (n) => (n > 1e6 ? (queue = queue.filter((q) => q[0] !== n)) : stop(n));
    window.__step = (ms) => {
      for (const end = now + ms; now < end; ) {
        now += 8;
        const run = queue;
        queue = [];
        for (const [, f] of run) f(now);
      }
      const pane = document.querySelector(".menu-melt-glass");
      const host = pane?.parentElement.getBoundingClientRect();
      const box = document.querySelector(".menu-melt-shade")?.getBBox();
      return box && { x: Math.round(host.x + box.x), y: Math.round(host.y + box.y), w: Math.round(box.width), h: Math.round(box.height) };
    };
    window.__real = () => {
      window.requestAnimationFrame = real;
      window.cancelAnimationFrame = stop;
      for (const [, f] of queue) real(f);
    };
  });
  const key = await A.locator("[data-call-picker]").boundingBox();
  await A.locator("[data-call-picker]").click();
  await A.getByRole("menu").waitFor({ state: "attached", timeout: T });
  const open = [];
  for (let i = 0; i < 24; i += 1) {
    open.push(await A.evaluate(() => window.__step(24)));
    if (i < 10) await shot(`film-open-${String(i).padStart(2, "0")}`);
  }
  const first = open[0];
  // A drop of glass, as large as the key is high at most, with its middle on the key.
  const drop = (b) => !!b && b.w <= key.height + 6 && b.h <= key.height + 6 && b.x + b.w / 2 > key.x && b.x + b.w / 2 < key.x + key.width && b.y + b.h / 2 > key.y && b.y + b.h / 2 < key.y + key.height + 14;
  log(drop(first), "the picker's glass starts as a drop out of the Call key", JSON.stringify({ key, first }));
  const rest = await A.getByRole("menu").boundingBox();
  const most = Math.max(...open.filter(Boolean).map((b) => b.h));
  log(most > rest.height + 3 && most < rest.height * 1.15, "it flows a little past its size and settles", `${most} then ${Math.round(rest.height)}`);
  await A.evaluate(() => window.__step(1200));
  await A.keyboard.press("Escape");
  await A.waitForTimeout(150);
  let last = null;
  for (let i = 0; i < 40; i += 1) {
    const b = await A.evaluate(() => window.__step(24));
    if (i < 8) await shot(`film-shut-${i}`);
    if (!b) break;
    last = b;
  }
  log(drop(last), "closing, it flows back into the key as a drop", JSON.stringify(last));
  await A.evaluate(() => window.__real());
  await A.waitForFunction(() => !document.querySelector("[data-menu-melt]") && !document.querySelector("[role=menu]"), null, { timeout: 8000 });
  log(true, "nothing of the picker is left over");
};
const openInfo = () => A.locator("[data-chat-header]").first().click();
const moreKey = A.locator('[data-key-morph="more"]:visible').last();

const round = async (look, url) => {
  await A.goto(url);
  await A.locator('[data-key-morph="call"]').first().waitFor({ timeout: T });
  await A.waitForTimeout(1500);
  const call = await A.locator('[data-key-morph="call"]').first().boundingBox();
  await openInfo();
  const mid = await half(0.25);
  await shot(`${look}-1-to-info`);
  log(mid.length === 2, `${look}: Back and More hold together on the way to the info`, JSON.stringify(mid));
  await go();
  await clean(`${look}: nothing left over at the info`);
  await moreKey.waitFor({ timeout: T });
  await A.waitForTimeout(500);
  await shot(`${look}-2-info`);
  await A.getByRole("button", { name: "Back to chat", exact: true }).first().click();
  await half(0.3);
  await shot(`${look}-3-back`);
  await go();
  await clean(`${look}: nothing left over back in the chat`);
};

// A pull from the edge, held half way, then let go of.
const pull = async (look) => {
  await openInfo();
  await moreKey.waitFor({ timeout: T });
  await A.waitForTimeout(1200);
  const cdp = await A.context().newCDPSession(A);
  const at = (type, x) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y: 500 }] });
  await at("touchStart", 4);
  for (let x = 14; x <= 200; x += 12) await at("touchMove", x);
  await A.waitForTimeout(150);
  log((await A.locator("[data-key-morphing]").count()) === 1, `${look}: the keys follow a finger from the edge`);
  await shot(`${look}-4-pull`);
  for (let x = 210; x <= 340; x += 26) await at("touchMove", x);
  await at("touchEnd", 0);
  await A.waitForURL((u) => !u.pathname.endsWith("/info"), { timeout: T });
  await clean(`${look}: nothing left over after the pull`);
};

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chat = `${BASE}/chats/${A.url().match(/\/chats\/([^/?]+)/)[1]}`;
  await A.goto(chat);
  await menu(["Voice call", "Video call", "Send call link", "Schedule a call"], "the Call key opens a picker", "classic-0-picker");
  await film();
  await round("classic", chat);
  await pull("classic");
  await openInfo();
  await moreKey.waitFor({ timeout: T });
  await A.waitForTimeout(900);
  await moreKey.click();
  await A.getByRole("menuitem", { name: "Edit contact" }).click();
  await A.getByRole("dialog").first().waitFor({ timeout: T });
  await A.waitForTimeout(700);
  await shot("classic-5-edit");
  log(true, "Edit opens the person's details");

  // The portrait look, which is Plus: the account is given it in the test database, then the setting is saved as anyone's is.
  const now = Date.now();
  await withDb((db) => db.run("INSERT INTO subscriptions (id, user_id, customer_id, price_id, billing_interval, status, period_end, started, event_created, updated_at) SELECT ?, id, 'test', 'test', 'month', 'active', ?::bigint, ?::bigint, ?::bigint, ?::bigint FROM users WHERE handle = ?", `test-${R}`, now + 864e5, now, now, now, ADA.handle));
  const saved = await A.evaluate(async () => {
    const res = await fetch("/api/commit", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ op: { type: "settings", patch: { chatStyle: "portrait" } }, clientId: "key-morph" }) });
    return res.status;
  });
  log(saved === 200, "the portrait look is saved", String(saved));
  await A.goto(chat);
  await A.locator("[data-portrait-head] [data-call-picker]").waitFor({ timeout: T });
  await A.waitForTimeout(1500);
  await menu(["Voice call", "Video call", "Send call link", "Schedule a call"], "portrait's Call key opens the same picker", "portrait-0-picker");
  await round("portrait", chat);
  await pull("portrait");
  log(errors.length === 0, "no page errors", errors.join(" | "));
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  await shot("fail");
} finally {
  await browser.close();
}
