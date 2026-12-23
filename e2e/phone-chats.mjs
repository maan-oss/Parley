// The website on a phone, used with real touches: search (opened from the top and cancelled, kept with the keyboard away, tucked
// away by a scroll), choosing chats and messages by holding them, a deleted message leaving nothing, the time at the far right
// of every bubble, New chat and New contact. What moves is read on every frame, so a jump or a step back fails.
import { chromium } from "playwright-core";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "phone-chats");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 25000;
const ADA = { name: "Ada Lovelace", handle: `ada${R}`, pw: "phone-pass-1" };
const BEN = { name: "Ben Okafor", handle: `ben${R}`, pw: "phone-pass-2" };
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const log = (ok, label, extra = "") => {
  if (!ok) process.exitCode = 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const only = process.env.ONLY?.split(",");
const part = async (name, fn) => {
  if (only && !only.includes(name)) return;
  try {
    await fn();
  } catch (e) {
    log(false, name, String(e.message).split("\n")[0]);
    await A.screenshot({ path: path.join(OUT, `fail-${name}.png`) }).catch(() => {});
  }
};

async function signUp(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByRole("button", { name: "Create account", exact: true }).click();
  await page.getByLabel("First name", { exact: true }).fill(who.name);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.locator("form button[type=submit]").click();
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
  await page.locator("#auth-birthDate").fill("2000-01-01");
  await page.locator("form button[type=submit]").click();
  await page.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}
const phone = { viewport: { width: 390, height: 760 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const ctxA = await browser.newContext(phone);
const ctxB = await browser.newContext({ viewport: { width: 1200, height: 800 } });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
A.on("pageerror", (e) => errors.push(e.message));
const cdp = await ctxA.newCDPSession(A);
const wait = (ms) => A.waitForTimeout(ms);
const shot = (name, clip) => A.screenshot({ path: path.join(OUT, `${name}.png`), clip });
const touch = (type, x, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y, id: 1, radiusX: 8, radiusY: 8, force: 1 }] });
const box = async (loc) => (await loc.boundingBox()) ?? { x: NaN, y: NaN, width: 0, height: 0 };
const mid = async (loc) => {
  const b = await box(loc);
  return [b.x + b.width / 2, b.y + b.height / 2];
};
const tap = async (loc) => {
  const [x, y] = await mid(loc);
  await touch("touchStart", x, y);
  await wait(40);
  await touch("touchEnd");
};
const drag = async (x, from, to, steps = 14) => {
  await touch("touchStart", x, from);
  for (let i = 1; i <= steps; i++) {
    await touch("touchMove", x, from + ((to - from) * i) / steps);
    await wait(14);
  }
  await wait(120);
  await touch("touchEnd");
};
// Where `sel` (an element, by a function run in the page) is on every frame for `ms`, along x or y.
const watch = async (js, ms, axis) =>
  A.evaluate(
    ([src, ms, axis]) =>
      new Promise((done) => {
        const find = new Function(`return (${src})`);
        const out = [];
        const t0 = performance.now();
        const step = () => {
          const el = find();
          out.push(el ? Math.round(el.getBoundingClientRect()[axis] * 10) / 10 : null);
          if (performance.now() - t0 < ms) requestAnimationFrame(step);
          else done(out);
        };
        step();
      }),
    [js, ms, axis],
  );
const oneMove = (label, t, slack = 1.2) => {
  const v = t.filter((x) => x !== null);
  const whole = v[v.length - 1] - v[0];
  const dir = whole >= 0 ? 1 : -1;
  let back = 0;
  let most = 0;
  for (let i = 1; i < v.length; i++) {
    const s = (v[i] - v[i - 1]) * dir;
    back = Math.max(back, -s);
    most = Math.max(most, s);
  }
  const ok = back <= slack && (Math.abs(whole) < 8 || most <= Math.max(4, Math.abs(whole) * 0.5));
  log(ok, label, `${v[0]} to ${v[v.length - 1]}, back ${back.toFixed(1)}, biggest step ${most.toFixed(1)}${ok ? "" : ` [${v.join(" ")}]`}`);
};
// The line about alerts comes up when it likes and lies over the rows these touches need: put away whenever it is there.
const quiet = async () => {
  const hide = A.locator("[data-rides-tab-bar] button").last();
  if (!(await hide.count()) || !(await hide.isVisible())) return;
  await tap(hide);
  await wait(600);
};
const top = (js) => A.evaluate((s) => new Function(`return (${s})`)()?.getBoundingClientRect().top ?? null, js);
const vis = `[...document.querySelectorAll('[data-screen]')].find((s) => s.offsetParent !== null || s.getClientRects().length)`;
const FIELD = `[...document.querySelectorAll('[data-search-field]')].find((e) => e.getClientRects().length && e.closest('aside,[data-screen]'))`;
const row = (name) => `[...document.querySelectorAll('a[data-row]')].find((a) => a.textContent.includes(${JSON.stringify(name)}))?.querySelector('[data-chat-avatar]')`;

try {
  await signUp(B, BEN);
  await signUp(A, ADA);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = new URL(A.url()).pathname.split("/")[2];
  const say = async (page, words) => {
    const boxEl = page.locator("[data-composer] textarea, [data-composer] [contenteditable=true], textarea").first();
    await boxEl.click();
    await boxEl.fill(words);
    await page.getByRole("button", { name: "Send", exact: true }).first().click();
    await page.waitForTimeout(400);
  };
  await say(A, "First words");
  // Enough chats to scroll.
  const many = Number(process.env.GROUPS ?? 9);
  for (let i = 0; i < many; i++) {
    await A.goto(`${BASE}/new/group`);
    await A.locator(`button:has-text("${BEN.name}")`).first().click();
    await A.getByRole("button", { name: "Next" }).click();
    await A.getByLabel("Group name").first().fill(`Group ${String.fromCharCode(65 + i)}`);
    await A.getByRole("button", { name: "Create group" }).click();
    await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  }
  await A.goto(`${BASE}/chats`);
  await A.locator("a[data-row]").first().waitFor({ timeout: T });
  await wait(2200);
  // The line about alerts lies over the rows these touches need.
  await quiet();
  await shot("0-chats");

  await part("search", async () => {
    const under = `document.querySelector('[data-chat-filters]')`;
    const f0 = await top(FIELD);
    const u0 = await top(under);
    const r0 = await top(row("Group B"));
    const field = A.getByLabel("Search chats", { exact: true });
    const cancel = A.getByRole("button", { name: "Cancel", exact: true });
    let up = watch(row("Group F"), 900, "top");
    await tap(field);
    oneMove("the list rises with the field in one move", await up);
    await wait(200);
    await shot("b1-open");
    const gap = await A.evaluate(`(() => { const f = (${FIELD}).getBoundingClientRect(); const r = [...document.querySelectorAll('a[data-row]')].map((e) => e.getBoundingClientRect().top).filter((y) => y > 0); return Math.min(...r) - f.bottom; })()`);
    log(gap < 40, "no gap left under the field", String(gap));
    log(await cancel.isVisible(), "the search lifts");
    let seen = watch(FIELD, 900, "top");
    await tap(cancel);
    oneMove("the field comes back down in one move", await seen);
    await wait(300);
    await shot("b1-cancelled");
    const near = (a, b) => Math.abs(a - b) < 1;
    const f1 = await top(FIELD), u1 = await top(under), r1 = await top(row("Group B"));
    log(near(f1, f0) && near(u1, u0) && near(r1, r0), "Cancel lands where it started", `field ${f0}/${f1} filters ${u0}/${u1} row ${r0}/${r1}`);
    // The list moved while it was up (results scrolled), then Cancel.
    await tap(field);
    await wait(700);
    await drag(200, 600, 330);
    await wait(500);
    await tap(cancel);
    await wait(1100);
    const u2 = await top(under), r2 = await top(row("Group B"));
    log(near(u2, u0) && near(r2, r0), "and after scrolling the results", `filters ${u0}/${u2} row ${r0}/${r2}`);
    // B2: the keyboard put away.
    await tap(field);
    await wait(700);
    await A.evaluate(() => document.activeElement?.blur());
    await wait(900);
    await shot("b2-keys-away");
    log((await A.evaluate(`getComputedStyle([...document.querySelectorAll('button')].find((b) => b.textContent === 'Cancel' && b.closest('aside'))).opacity`)) === "1", "the keyboard put away leaves the search up");
    await tap(cancel);
    await wait(900);
    // B3: it goes with the scroll.
    await quiet();
    await drag(200, 640, 420);
    await wait(700);
    await shot("b3-scrolled");
    const gone = await A.evaluate(`(() => { const r = (${FIELD}).closest('.shrink-0'); return Number(getComputedStyle(r).opacity) < 0.05 || r.inert; })()`);
    log(gone, "a scroll takes the field away");
    await drag(200, 300, 700);
    await wait(300);
    await drag(200, 300, 700);
    await wait(900);
    await shot("b3-top");
    log(near(await top(FIELD), f0), "back at the top, it is back", `${f0}/${await top(FIELD)}`);
  });

  await part("choose", async () => {
    const x0 = (await box(A.locator("a[data-row]:has-text('Group F') [data-chat-avatar]"))).x;
    const y0 = await top(row("Group F"));
    const [x, y] = await mid(A.locator("a[data-row]:has-text('Group F')"));
    let seen = watch(row("Group F"), 1300, "left");
    await touch("touchStart", x, y);
    await wait(700);
    await touch("touchEnd");
    oneMove("holding a chat: the rows make room for the circles in one move", await seen);
    await wait(300);
    await shot("c1-held");
    log((await A.locator("[role=menu], [data-menu-preview]").count()) === 0, "no preview and no menu");
    log((await A.locator("a[data-row][aria-checked=true]").count()) === 1, "the chat held is ticked");
    // K1: Communities, Archived, requests go as the choosing starts, the rows rising with them, and come back as it ends.
    const shelf = `document.querySelector('[data-list-rows]')`;
    log((await top(shelf)) === null && (await top(row("Group F"))) < y0 - 30, "Communities and the like are gone, the rows risen", `${y0} to ${await top(row("Group F"))}`);
    await tap(A.locator("a[data-row]:has-text('Group E')"));
    await wait(400);
    await shot("c1-two");
    log((await A.locator("a[data-row][aria-checked=true]").count()) === 2, "a tap ticks another");
    seen = watch(row("Group F"), 900, "left");
    await tap(A.getByRole("button", { name: "Cancel selection" }));
    oneMove("closing: the rows go back in one move", await seen);
    await wait(200);
    await shot("c2-closed");
    log(Math.abs((await box(A.locator("a[data-row]:has-text('Group F') [data-chat-avatar]"))).x - x0) < 0.6 && Math.abs((await top(row("Group F"))) - y0) < 1 && (await top(shelf)) !== null, "and land where they were, Communities back");
    // Both ways once more, up and down on every frame.
    const [hx, hy] = await mid(A.locator("a[data-row]:has-text('Group F')"));
    let rise = watch(row("Group F"), 1300, "top");
    // Any row but the one held that is tinted, on any frame: they rise under the finger, and the next one lit up.
    const lit = A.evaluate(() => new Promise((done) => {
      const seen = new Set();
      const t0 = performance.now();
      const step = () => {
        for (const a of document.querySelectorAll("a[data-row]")) if (!a.textContent.includes("Group F") && !/, 0\)$|\/ 0\)$|transparent/.test(getComputedStyle(a).backgroundColor)) seen.add(a.textContent.slice(0, 12));
        if (performance.now() - t0 < 1600) requestAnimationFrame(step);
        else done([...seen]);
      };
      step();
    }));
    await touch("touchStart", hx, hy);
    await wait(900);
    await touch("touchEnd");
    oneMove("the rows rise in one move", await rise);
    const tinted = await lit;
    log(tinted.length === 0, "no other row lights up under the finger", tinted.join(", "));
    rise = watch(row("Group F"), 900, "top");
    await tap(A.getByRole("button", { name: "Cancel selection" }));
    oneMove("and come down in one", await rise);
  });

  await part("messages", async () => {
    await A.goto(`${BASE}/chats/${chatId}`);
    await wait(1500);
    await say(A, "Dinner at eight?");
    await B.goto(`${BASE}/chats/${chatId}`);
    await B.waitForTimeout(1500);
    const accept = B.getByRole("button", { name: "Accept" });
    if (await accept.count()) await accept.first().click();
    await B.waitForTimeout(600);
    await say(B, "Yes, see you there");
    await A.getByText("Yes, see you there").last().waitFor({ timeout: T });
    await wait(900);
    const theirs = `[...document.querySelectorAll('[data-bubble]')].reverse().find((e) => e.textContent.includes('Yes, see you there'))`;
    const [x, y] = await mid(A.getByText("Yes, see you there").last());
    let seen = watch(theirs, 1300, "left");
    await touch("touchStart", x, y);
    await wait(700);
    await touch("touchEnd");
    oneMove("holding a message: one move", await seen);
    await wait(300);
    await shot("c4-held");
    log((await A.locator("[role=menu]").count()) === 0 && (await A.getByRole("button", { name: "Cancel selection" }).count()) > 0, "holding a message chooses it, no preview");
    seen = watch(theirs, 900, "left");
    await tap(A.getByRole("button", { name: "Cancel selection" }).last());
    oneMove("closing: one move", await seen);
    await wait(300);
    await tap(A.getByText("Yes, see you there").last());
    await wait(800);
    await shot("c4-tapped");
    log((await A.getByRole("menuitem", { name: "Reply", exact: true }).count()) > 0, "a tap opens its menu");
    const menuAt = await box(A.locator("[role=menu]").first());
    const saidAt = await box(A.locator("[data-bubble-face]:has-text('Yes, see you there')").last());
    log(Math.abs(menuAt.x - saidAt.x) < 14 && menuAt.y > saidAt.y + saidAt.height, "hanging from the message, at its own side", `menu ${menuAt.x},${menuAt.y} message ${saidAt.x},${saidAt.y + saidAt.height}`);
    await A.keyboard.press("Escape");
    await wait(500);
  });

  await part("stamps", async () => {
    await A.goto(`${BASE}/chats/${chatId}`);
    await wait(1500);
    const words = "the ferry leaves at nine so be at the wharf a little before that and bring something warm because it blows out there".split(" ");
    for (let n = 1; n <= words.length; n += 2) await say(A, words.slice(0, n).join(" "));
    for (const scale of [1, 1.4]) {
      await A.evaluate((s) => document.documentElement.style.setProperty("--text-scale", String(s)), scale);
      await A.evaluate(() => window.dispatchEvent(new Event("resize")));
      await wait(500);
      const wrong = await A.evaluate(() =>
        [...document.querySelectorAll("[data-bubble-face]")].flatMap((b) => {
          const s = b.querySelector("time")?.closest("span[class*=whitespace-nowrap]");
          if (!s) return [];
          const gap = b.getBoundingClientRect().right - s.getBoundingClientRect().right;
          return gap < 2 || gap > 18 ? [`${gap.toFixed(0)}: ${b.textContent.slice(0, 40)}`] : [];
        }),
      );
      log(wrong.length === 0, `every time at the bubble's far right, text at ${scale}`, wrong.slice(0, 5).join(" | "));
      await shot(`c5-text-${scale}`);
    }
  });

  await part("stay", async () => {
    await A.goto(`${BASE}/chats/${chatId}`);
    await wait(1500);
    await drag(200, 260, 620);
    await wait(900);
    const mark = `[...document.querySelectorAll('[data-bubble]')].find((e) => { const r = e.getBoundingClientRect(); return r.top > 250 && r.bottom < 480; })`;
    const id = await A.evaluate(`(${mark})?.dataset.message`);
    const one = `document.querySelector('[data-message="${id}"]')`;
    const y0 = await top(one);
    const [x, y] = await mid(A.locator(`[data-message="${id}"]`));
    let seen = watch(one, 1300, "top");
    await touch("touchStart", x, y);
    await wait(700);
    await touch("touchEnd");
    const a = (await seen).filter((v) => v !== null);
    log(Math.max(...a) - Math.min(...a) < 1.5, "holding a message higher up leaves the chat where it is", `${Math.min(...a)} to ${Math.max(...a)}`);
    await shot("c4-stay");
    seen = watch(one, 900, "top");
    await tap(A.getByRole("button", { name: "Cancel selection" }).last());
    const b = (await seen).filter((v) => v !== null);
    log(Math.max(...b) - Math.min(...b) < 1.5 && Math.abs(b[b.length - 1] - y0) < 1.5, "and so does closing", `${Math.min(...b)} to ${Math.max(...b)}, was ${y0}`);
  });

  await part("new", async () => {
    await A.goto(`${BASE}/chats`);
    await wait(1500);
    await tap(A.getByRole("button", { name: "New chat", exact: true }));
    await wait(1400);
    await shot("e1-new-chat");
    for (const w of ["Scan QR code", "Invite someone"]) log((await A.getByText(w, { exact: true }).count()) === 0, `${w} is off New chat`);
    let gone = watch(`[...document.querySelectorAll('h1')].find((h) => h.textContent === 'New contact')`, 800, "left");
    await tap(A.getByText("New contact", { exact: true }));
    oneMove("New contact comes in in one move", (await gone).map((v) => (v === 0 ? null : v)));
    await wait(1200);
    await shot("e2-new-contact");
    gone = watch(`[...document.querySelectorAll('span,a')].find((h) => h.childElementCount === 0 && h.textContent === 'New group')`, 700, "left");
    await tap(A.getByRole("button", { name: "Back", exact: true }).last());
    // (Before the tap lands New chat isn't there at all; from the first frame of the move it must be, to the last.)
    const all = await gone;
    const first = all.findIndex((v) => v !== null);
    const behind = all.slice(first);
    log(first >= 0 && first < 12 && !behind.includes(null), "New chat is behind it on every frame as it leaves", `there from frame ${first} of ${all.length}`);
    oneMove("and comes back in one move", behind);
    for (const ms of [80, 100, 120]) {
      await wait(ms);
      await shot(`e2-leaving-${ms}`);
    }
    await wait(700);
    await shot("e2-back");
    log(await A.getByText("New group", { exact: true }).isVisible(), "New chat is there after New contact");
    // The browser's own back (a phone's back button) goes there too, not out to the chats.
    await tap(A.getByText("New contact", { exact: true }));
    await wait(1200);
    await A.goBack();
    await wait(1300);
    log(new URL(A.url()).pathname === "/new/chat" && (await A.getByText("New group", { exact: true }).isVisible()), "the phone's back from New contact goes to New chat", A.url());
  });

  await part("calls", async () => {
    await A.goto(`${BASE}/calls`);
    await wait(1800);
    await shot("d1-calls");
    log((await A.getByText("New call link", { exact: true }).count()) === 0, "no New call link on Calls");
    const f0 = await top(FIELD);
    const field = A.locator("[data-search-field] input:visible").first();
    await tap(field);
    await wait(700);
    await A.evaluate(() => document.activeElement?.blur());
    await wait(700);
    await shot("b2-calls");
    const words = `[...document.querySelectorAll('h1,h2,h3,p')].find((e) => e.textContent === 'No calls yet' && e.getClientRects().length)`;
    const down = watch(words, 900, "top");
    await tap(A.getByRole("button", { name: "Cancel", exact: true }));
    await wait(900);
    oneMove("Calls: what is under the field comes down in one move", await down);
    log(Math.abs((await top(FIELD)) - f0) < 1, "Calls: Cancel lands where it started", `${f0}/${await top(FIELD)}`);
    await tap(A.getByRole("button", { name: "Call log options" }));
    await wait(700);
    await shot("d1-menu");
    log((await A.getByText("New call link", { exact: true }).count()) > 0, "New call link is in the menu");
  });
  log(errors.length === 0, "no page errors", errors.slice(0, 2).join(" | "));
} catch (e) {
  log(false, "ran to the end", String(e.message).split("\n").slice(0, 3).join(" "));
  await A.screenshot({ path: path.join(OUT, "fail.png") }).catch(() => {});
}
await browser.close();
