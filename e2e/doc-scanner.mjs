// The document scanner, on a phone-sized screen with a camera that films a page lying on a table. Scan, from the attach menu,
// finds the page live; the shutter takes two pages into the stack; review shows them squared up and cleaned; Send reads the
// words on them on the phone ("Reading the text…") and makes one PDF that the other person gets and opens (pdf.js reads two
// pages). The PDF holds the words read, as text a reader finds (the page says "Rental agreement"), and the viewer's Copy text
// copies them. A photo of a page opens with its corners placed, to keep; sent with the reading skipped, it still arrives.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { DB_URL, withDb } from "./support/db.mjs";
import { storedFinds } from "./support/stored.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
if (!DB_URL) throw new Error("DATABASE_URL must be set, to read the database");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "doc-scanner");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
// Letters only, so the tag can sit inside the option texts without changing their last word (the count) on screen.
const TAG = [...R].map((c) => (/\d/.test(c) ? "abcdefghij"[Number(c)] : c)).join("");
const ADA = { name: "Ada Scan", handle: `adasc${R}`, pw: "scan-pass-1" };
const BEN = { name: "Ben Scan", handle: `bensc${R}`, pw: "scan-pass-2" };
const T = 20_000;


let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

// The camera is a photo of a page on a table, played as a short video (Chromium's fake camera reads a .y4m file).
const PAGE_PHOTO = path.join(path.dirname(new URL(import.meta.url).pathname), "fixtures", "scan", "page-on-table.jpg");
const CAM = path.join(os.tmpdir(), "parley-scan-cam.y4m");
if (!fs.existsSync(CAM)) execFileSync("ffmpeg", ["-loglevel", "error", "-y", "-loop", "1", "-i", PAGE_PHOTO, "-t", "2", "-r", "5", "-vf", "scale=960:720", "-pix_fmt", "yuv420p", CAM]);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", `--use-file-for-fake-video-capture=${CAM}`] });
const desk = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 };
const ctxA = await browser.newContext(desk);
const ctxB = await browser.newContext(desk);
// Ben's Copy text is read back off the clipboard.
await ctxB.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

const composer = (page) => page.getByLabel("Message", { exact: true });
const thread = (page) => page.locator("section[aria-label^='Chat with']").first();
// A chat on a computer is ready to use once its desktop-only search button has rendered.
const ready = (page) => page.getByRole("button", { name: "Search in chat", exact: true }).waitFor({ timeout: T });


// Calls the app's commit server action directly with any op, the way a modified browser could.
async function rawCommit(page, op) {
  return page.evaluate(async (op) => {
    let id = null;
    for (const s of document.querySelectorAll("script[src]")) {
      const text = await (await fetch(s.src)).text();
      const m = /"([0-9a-f]{40,})",\w+\.callServer,void 0,\w+\.findSourceMapURL,"commit"\)/.exec(text);
      if (m) {
        id = m[1];
        break;
      }
    }
    if (!id) return "no action id found";
    const res = await fetch(location.href, {
      method: "POST",
      headers: { "Next-Action": id, Accept: "text/x-component", "Content-Type": "text/plain;charset=UTF-8" },
      body: JSON.stringify([op, "e2e-raw"]),
    });
    return await res.text();
  }, op);
}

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

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name, username or phone").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await composer(page).waitFor({ timeout: T });
  return page.url();
}

// The server writes a device's keys when its browser starts the app. Wait until the database lists the device, and until the
// browser has saved its registration, so a poll sealed next reaches it.
async function waitForDevice(who, page) {
  for (let i = 0; i < 150; i++) {
    const n = await withDb(async (db) => (await db.one("SELECT COUNT(*) AS n FROM e2e_devices d JOIN users u ON u.id = d.user_id WHERE u.handle = ?", who.handle)).n);
    if (n >= 1) break;
    await new Promise((r) => setTimeout(r, 200));
  }
  for (let i = 0; i < 150; i++) {
    const saved = await page.evaluate(() => new Promise((resolve) => {
      const req = indexedDB.open("parley-e2e", 1);
      req.onerror = () => resolve(false);
      req.onsuccess = () => {
        const r = req.result.transaction("kv", "readonly").objectStore("kv").get("registered");
        r.onsuccess = () => resolve(!!r.result);
        r.onerror = () => resolve(false);
      };
    })).catch(() => false);
    if (saved) return;
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`${who.name}'s browser did not save its registration`);
}



// The text a PDF holds, page by page, as pdf.js reads it. The PDF is fetched in the page (it is opened on the device, through
// the app's media path) and read here.
async function pdfTextOf(page, href) {
  const b64 = await page.evaluate(async (u) => {
    const buf = new Uint8Array(await (await fetch(u)).arrayBuffer());
    let s = "";
    for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode(...buf.subarray(i, i + 0x8000));
    return btoa(s);
  }, href);
  const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const doc = await pdfjs.getDocument({ data: new Uint8Array(Buffer.from(b64, "base64")), verbosity: 0 }).promise;
  const pages = [];
  for (let i = 1; i <= doc.numPages; i++) pages.push((await (await doc.getPage(i)).getTextContent()).items.map((it) => it.str ?? "").join(" "));
  return pages;
}
// Words of the page in the fixture, below its title: a page read well has several of them.
const BODY_WORDS = ["lease", "rent", "notice", "tenant", "landlord", "weekly", "premises", "bond", "agreed"];

const scanner = (page) => page.getByRole("dialog", { name: "Scan document" });
async function openScanner(page) {
  const item = page.getByRole("button", { name: "Scan", exact: true });
  for (let i = 0; i < 6; i++) {
    await page.getByRole("button", { name: "Attach", exact: true }).click();
    if (await item.waitFor({ timeout: 1500 }).then(() => true, () => false)) break;
  }
  await item.click();
  await scanner(page).waitFor({ timeout: T });
}

try {
  await check("Ada signs up", signUp(A, ADA));
  await check("Ben signs up on another device", signUp(B, BEN));
  await check("Ada's browser registers its keys with the server", waitForDevice(ADA, A));
  await check("Ben's browser registers its keys with the server", waitForDevice(BEN, B));
  const chatUrl = await openChatWith(A, BEN);
  await B.goto(chatUrl);
  await composer(B).waitFor({ timeout: T });

  // ===== The camera finds the page, and two pages are taken =====
  await check("Scan in the attach menu opens the scanner, which finds the page in the camera", (async () => {
    await openScanner(A);
    await scanner(A).getByText("Page found. Tap the button to scan it.", { exact: true }).waitFor({ timeout: T });
  })());
  await shot(A, "scan-camera.png");
  await check("the shutter takes a page into the stack, twice", (async () => {
    await scanner(A).getByRole("button", { name: "Scan page", exact: true }).click();
    await scanner(A).getByRole("button", { name: "1 page scanned. Review it", exact: true }).waitFor({ timeout: T });
    await A.waitForTimeout(700);
    await scanner(A).getByRole("button", { name: "Scan page", exact: true }).click();
    await scanner(A).getByRole("button", { name: "2 pages scanned. Review them", exact: true }).waitFor({ timeout: T });
  })());
  await shot(A, "scan-stack.png");
  await check("review shows the pages cleaned up, and the look can change", (async () => {
    await scanner(A).getByRole("button", { name: "Next", exact: true }).click();
    await scanner(A).getByText("Page 2 of 2", { exact: true }).waitFor({ timeout: T });
    const img = scanner(A).locator("[data-scan-page]");
    await img.waitFor({ timeout: T });
    // The page came out straight: taller than wide, like the paper.
    const size = await img.evaluate((el) => ({ w: el.naturalWidth, h: el.naturalHeight }));
    if (!(size.h > size.w * 1.1)) throw new Error(`the page is ${size.w}x${size.h}`);
    await A.waitForTimeout(500);
    await shot(A, "scan-review.png");
    await scanner(A).getByRole("radio", { name: "Colour", exact: true }).click();
    await A.waitForTimeout(600);
    await scanner(A).getByRole("radio", { name: "Document", exact: true }).click();
  })());
  await check("Send reads the text on the pages first, with its progress and a Skip", (async () => {
    await scanner(A).locator("[data-scan-send]").click();
    await scanner(A).getByRole("progressbar", { name: "Reading the text…" }).waitFor({ timeout: T });
    await scanner(A).getByRole("button", { name: "Skip reading the text", exact: true }).waitFor({ timeout: T });
    await shot(A, "scan-reading.png");
  })());
  let pdfHref = null;
  await check("then sends a two-page PDF that Ben gets and can open", (async () => {
    // The first time, the reader and the English data load from Parley's own address before the pages are read.
    await scanner(A).waitFor({ state: "detached", timeout: 90_000 });
    const card = B.locator("[data-bubble]").filter({ hasText: /Scan .*\.pdf/ }).last();
    await card.waitFor({ timeout: 60_000 });
    pdfHref = await card.getByRole("link", { name: /Open/ }).getAttribute("href");
    await card.getByRole("link", { name: /Open/ }).click();
    await B.getByText("Page 1 of 2", { exact: true }).first().waitFor({ timeout: 30_000 });
  })());
  await shot(B, "scan-ben-pdf.png");
  await check("the PDF holds the words read off both pages, as text", (async () => {
    if (!pdfHref) throw new Error("no link to the PDF");
    const pages = await pdfTextOf(B, pdfHref);
    if (pages.length !== 2) throw new Error(`${pages.length} pages`);
    for (const [i, text] of pages.entries()) {
      const low = text.toLowerCase();
      const body = BODY_WORDS.filter((w) => low.includes(w));
      if (!low.includes("rental") || !low.includes("agreement") || body.length < 3) throw new Error(`page ${i + 1} reads: ${JSON.stringify(text.slice(0, 160))}`);
    }
  })());
  await check("Copy text in Ben's viewer copies the scan's words", (async () => {
    const copy = B.locator("[data-copy-text]");
    await copy.waitFor({ timeout: T });
    await copy.click();
    await copy.getByText("Text copied", { exact: true }).waitFor({ timeout: T });
    const copied = await B.evaluate(() => navigator.clipboard.readText());
    if (!/rental agreement/i.test(copied)) throw new Error(`the clipboard has ${JSON.stringify(copied.slice(0, 120))}`);
  })());
  await shot(B, "scan-ben-copied.png");
  await B.keyboard.press("Escape");

  // ===== A page from a photo, with its corners placed =====
  await check("a photo of a page opens with its corners on the page, and is kept", (async () => {
    await openScanner(A);
    await scanner(A).locator("input[type=file]").setInputFiles(PAGE_PHOTO);
    await scanner(A).getByText("Drag the corners onto the page", { exact: true }).waitFor({ timeout: T });
    await scanner(A).getByRole("button", { name: "Corner 1", exact: true }).waitFor({ timeout: T });
    await shot(A, "scan-adjust.png");
    await scanner(A).getByRole("button", { name: "Keep", exact: true }).click();
    await scanner(A).getByRole("button", { name: "1 page scanned. Review it", exact: true }).waitFor({ timeout: T });
    await scanner(A).getByRole("button", { name: "Close", exact: true }).click();
    await scanner(A).waitFor({ state: "detached", timeout: T });
  })());

  // ===== Skipping the reading =====
  await check("Skip sends the scan straight away, and Ben gets it", (async () => {
    const scans = B.locator("[data-bubble]").filter({ hasText: /Scan .*\.pdf/ });
    const before = await scans.count();
    await openScanner(A);
    await scanner(A).locator("input[type=file]").setInputFiles(PAGE_PHOTO);
    await scanner(A).getByRole("button", { name: "Corner 1", exact: true }).waitFor({ timeout: T });
    await scanner(A).getByRole("button", { name: "Keep", exact: true }).click();
    await scanner(A).getByRole("button", { name: "Next", exact: true }).click();
    await scanner(A).getByText("Page 1 of 1", { exact: true }).waitFor({ timeout: T });
    await scanner(A).locator("[data-scan-send]").click();
    await scanner(A).locator("[data-scan-skip]").click({ timeout: T });
    await scanner(A).waitFor({ state: "detached", timeout: T });
    for (let i = 0; (await scans.count()) <= before; i++) {
      if (i > 120) throw new Error("the scan didn't arrive");
      await B.waitForTimeout(500);
    }
  })());

  log(errors.length === 0, "no uncaught errors on either page", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
  console.log(failures === 0 ? "SCANNER PASS" : `SCANNER ${failures} FAILED`);
  process.exitCode = failures ? 1 : 0;
}
