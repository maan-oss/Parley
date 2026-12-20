// A crawl of every page at a phone, a small dark phone and a computer: page errors, console errors, the page wider than the
// screen, and words drawn past the screen's edge with nothing clipping them. A screenshot of each for a look by eye.
import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const BASE = "http://localhost:3100";
const OUT = process.env.OUT ?? "/home/claude/work/probe/crawl";
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 30000;
const A = { name: "Crawl Ada", handle: `crawla${R}`, pw: "crawl-pass-1" };
const B = { name: "Crawl Ben", handle: `crawlb${R}`, pw: "crawl-pass-2" };
const b = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });

async function signUp(p, who) {
  await p.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await p.goto(`${BASE}/welcome`);
  await p.getByRole("button", { name: "Create account", exact: true }).click();
  await p.getByLabel("Your name", { exact: true }).fill(who.name); await p.locator("form button[type=submit]").click();
  await p.getByLabel("Username", { exact: true }).fill(who.handle); await p.locator("form button[type=submit]").click();
  await p.getByLabel("Password", { exact: true }).fill(who.pw); await p.locator("form button[type=submit]").click();
  await p.locator("#auth-birthDate").fill("2000-01-01"); await p.locator("form button[type=submit]").click();
  await p.getByRole("button", { name: "I’ve saved it", exact: true }).press("Enter");
  await p.waitForURL("**/setup", { timeout: T }); await p.getByRole("button", { name: "Skip setup", exact: true }).click();
  await p.waitForURL("**/chats", { timeout: T });
}

const ctxA = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const ctxB = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const pa = await ctxA.newPage();
const pb = await ctxB.newPage();
await Promise.all([signUp(pa, A), signUp(pb, B)]);
await pa.goto(`${BASE}/new/chat`);
await pa.getByPlaceholder("Name or username").fill(B.handle);
await pa.locator(`button:has-text("${B.name}")`).first().click();
await pa.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
const chat = new URL(pa.url()).pathname;
const box = pa.getByRole("textbox").last();
for (const line of ["Hey Ben, are we still on for Saturday?", "I booked the table at Harbour Kitchen for 7", "A really long message to check that long lines wrap properly inside the bubble and nothing runs off the edge of the screen even on the smallest phones people use"]) {
  await box.fill(line);
  await box.press("Enter");
  await pa.waitForTimeout(400);
}
await pb.goto(`${BASE}${chat}`).catch(() => {});
await pb.waitForTimeout(1500);
const accept = pb.getByRole("button", { name: "Accept", exact: true });
if (await accept.count()) await accept.first().click().catch(() => {});
await pb.waitForTimeout(800);
const storage = await ctxA.storageState();
await Promise.all([ctxA.close(), ctxB.close()]);

const SECTIONS = "account plus privacy safety meet family business chats notifications storage manage-storage chat-backup devices appearance accessibility help".split(" ");
const ROUTES = [
  "/chats", chat, `${chat}/info`, "/calls", "/updates", "/updates/archive", "/channels", "/communities", "/people", "/starred", "/imports",
  "/new/chat", "/new/group", "/settings", ...SECTIONS.map((s) => `/settings/${s}`),
];
const PUBLIC = ["/welcome", "/features", "/how-it-works", "/faq", "/privacy", "/terms", "/contact", "/languages", "/get", "/grievance"];

const SIZES = [
  ["phone", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: "light" }],
  ["small-dark", { viewport: { width: 360, height: 640 }, isMobile: true, hasTouch: true, colorScheme: "dark" }],
  ["desk", { viewport: { width: 1440, height: 900 }, colorScheme: "light" }],
];
const report = [];
for (const [tag, opts] of SIZES) {
  for (const [signed, list] of [[true, ROUTES], [false, PUBLIC]]) {
    const ctx = await b.newContext({ ...opts, ...(signed ? { storageState: storage } : {}) });
    if (!signed) await ctx.addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
    if (opts.colorScheme === "dark") await ctx.addCookies([{ name: "parley-theme", value: "dark", url: BASE }]);
    const p = await ctx.newPage();
    let errs = [];
    p.on("pageerror", (e) => errs.push("pageerror: " + e.message.split("\n")[0]));
    p.on("console", (m) => { if (m.type() === "error" && !/favicon|Failed to load resource: the server responded with a status of 40[134]/.test(m.text())) errs.push("console: " + m.text().slice(0, 160)); });
    for (const r of list) {
      errs = [];
      try {
        await p.goto(`${BASE}${r}`, { waitUntil: "load", timeout: T });
      } catch (e) { report.push(`${tag} ${r} LOAD ${e.message.split("\n")[0]}`); continue; }
      await p.waitForTimeout(1800);
      const found = await p.evaluate(() => {
        const W = innerWidth;
        const out = [];
        if (document.documentElement.scrollWidth > W + 1) out.push(`page wider than screen: ${document.documentElement.scrollWidth} > ${W}`);
        const clipped = (el) => {
          for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
            const s = getComputedStyle(a);
            if (s.overflowX !== "visible" || s.overflow !== "visible") {
              const r = a.getBoundingClientRect();
              if (r.right <= W + 1 && r.left >= -1) return true;
            }
            if (s.position === "fixed" && (s.visibility === "hidden" || s.opacity === "0")) return true;
          }
          return false;
        };
        for (const el of document.querySelectorAll("body *")) {
          if (!el.childNodes.length || ![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) continue;
          const s = getComputedStyle(el);
          if (s.visibility === "hidden" || s.display === "none" || Number(s.opacity) === 0) continue;
          const r = el.getBoundingClientRect();
          if (!r.width || !r.height || r.bottom < 0 || r.top > innerHeight) continue;
          if ((r.right > W + 2 || r.left < -2) && !clipped(el) && !el.closest("[aria-hidden=true],[inert]")) out.push(`text past edge: "${el.textContent.trim().slice(0, 40)}" ${Math.round(r.left)}..${Math.round(r.right)}`);
          // Words cut off with no ellipsis: a single-line box narrower than its words, clipping them.
          if (el.scrollWidth > el.clientWidth + 2 && s.overflowX !== "visible" && s.textOverflow !== "ellipsis" && s.whiteSpace === "nowrap" && el.clientWidth > 0) out.push(`words cut: "${el.textContent.trim().slice(0, 40)}"`);
        }
        return [...new Set(out)].slice(0, 12);
      });
      const name = `${tag}-${r.replace(/\//g, "_").replace(/^_/, "") || "root"}`.slice(0, 80);
      await p.screenshot({ path: path.join(OUT, `${name}.png`) });
      for (const f of [...found, ...new Set(errs)]) report.push(`${tag} ${r.replace(chat, "/chats/<id>")} ${f}`);
    }
    await ctx.close();
  }
}
fs.writeFileSync(path.join(OUT, "report.txt"), report.join("\n") + "\n");
console.log(report.length ? report.join("\n") : "clean");
await b.close();
