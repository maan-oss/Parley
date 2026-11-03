// The document scanner, on a phone-sized screen with a camera that films a page lying on a table. Scan, from the attach menu,
// finds the page live; the shutter takes two pages into the stack; review shows them squared up and cleaned; Send reads the
// words on them on the phone ("Reading the text…") and makes one PDF that the other person gets and opens (pdf.js reads two
// pages). The PDF holds the words read, as text a reader finds (the page says "Rental agreement"), and the viewer's Copy text
// copies them. A photo of a page opens with its corners placed, to keep; sent with the reading skipped, it still arrives.
// Then the PDF viewer itself, with a PDF that has words on it: Find in document marks every match (case and accents aside)
// and steps through them, Escape closes the field and not the document, the words can be selected, and the pages sheet
// shows every page and jumps to the one tapped.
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
  await page.locator("#auth-birthDate").fill("2000-01-01");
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

// A two-page PDF with real words on it, set in Helvetica (which every PDF reader has, so nothing is embedded), to find in:
// "Parley" three times across the two pages in three cases, and "Café" once, which a search for "cafe" must find.
function textPdf(file, pages) {
  const objs = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    `<< /Type /Pages /Kids [${pages.map((_, i) => `${4 + i * 2} 0 R`).join(" ")}] /Count ${pages.length} >>`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>",
  ];
  pages.forEach((lines, i) => {
    const text = lines.map((line, j) => `BT /F1 20 Tf 72 ${700 - j * 36} Td (${line}) Tj ET`).join("\n");
    objs.push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 3 0 R >> >> /Contents ${5 + i * 2} 0 R >>`);
    objs.push(`<< /Length ${Buffer.byteLength(text, "latin1")} >>\nstream\n${text}\nendstream`);
  });
  let out = "%PDF-1.4\n";
  const at = [];
  objs.forEach((o, i) => {
    at.push(Buffer.byteLength(out, "latin1"));
    out += `${i + 1} 0 obj\n${o}\nendobj\n`;
  });
  const xref = Buffer.byteLength(out, "latin1");
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, "0")} 00000 n \n`).join("")}`;
  out += `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  fs.writeFileSync(file, Buffer.from(out, "latin1"));
}
const WORDS_NAME = `notes-${TAG}.pdf`;
const WORDS_PDF = path.join(OUT, WORDS_NAME);
textPdf(WORDS_PDF, [["Parley reads every page.", "Meet me at the Café at noon."], ["Parley finds words on any page.", "PARLEY does not mind the case."]]);
const viewer = (page) => page.getByRole("dialog", { name: `${WORDS_NAME}, PDF`, exact: true });
const findField = (page) => viewer(page).getByRole("textbox", { name: "Find in document", exact: true });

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

  // ===== The PDF viewer: find in a PDF with words, select them, and its pages =====
  await check("Ada sends a PDF with words on it, and Ben opens it", (async () => {
    await A.locator('input[type=file][accept=".pdf,.doc,.docx,.txt,.xlsx,.pptx,.zip"]').first().setInputFiles(WORDS_PDF);
    const card = B.locator("[data-bubble]").filter({ hasText: WORDS_NAME }).last();
    await card.waitFor({ timeout: 60_000 });
    await card.getByRole("link", { name: /Open/ }).click();
    await viewer(B).getByText("Page 1 of 2", { exact: true }).first().waitFor({ timeout: 30_000 });
  })());
  await check("Find in document marks every match, whatever the case, and steps through them both ways", (async () => {
    await viewer(B).getByRole("button", { name: "Find in document", exact: true }).click();
    await findField(B).waitFor({ timeout: T });
    await findField(B).fill("parley");
    await viewer(B).getByText("1 of 3", { exact: true }).waitFor({ timeout: T });
    // Every match is marked on its page, and the one shown is the bright one, on the first page.
    await viewer(B).locator("[data-pdf-page='1'] [data-find-hit='current']").first().waitFor({ timeout: T });
    await findField(B).press("Enter");
    await viewer(B).getByText("2 of 3", { exact: true }).waitFor({ timeout: T });
    await viewer(B).locator("[data-pdf-page='2'] [data-find-hit='current']").first().waitFor({ timeout: T });
    const marked = await viewer(B).locator("[data-find-hit]").count();
    if (marked < 3) throw new Error(`${marked} matches marked on the pages`);
    await findField(B).press("Enter");
    await viewer(B).getByText("3 of 3", { exact: true }).waitFor({ timeout: T });
    // Past the last, round to the first; Shift+Enter goes back.
    await findField(B).press("Enter");
    await viewer(B).getByText("1 of 3", { exact: true }).waitFor({ timeout: T });
    await findField(B).press("Shift+Enter");
    await viewer(B).getByText("3 of 3", { exact: true }).waitFor({ timeout: T });
    await viewer(B).getByRole("button", { name: "Previous match", exact: true }).click();
    await viewer(B).getByText("2 of 3", { exact: true }).waitFor({ timeout: T });
  })());
  await shot(B, "pdf-find.png");
  await check("a search finds a word without its accent, and says when nothing matches", (async () => {
    await findField(B).fill("cafe");
    await viewer(B).getByText("1 of 1", { exact: true }).waitFor({ timeout: T });
    await findField(B).fill("nowhere in this");
    await viewer(B).getByText("No matches", { exact: true }).waitFor({ timeout: T });
  })());
  await check("Escape closes the find field and its marks, and leaves the document open", (async () => {
    await findField(B).press("Escape");
    await findField(B).waitFor({ state: "detached", timeout: T });
    await viewer(B).getByText(/^Page \d of 2$/).first().waitFor({ timeout: T });
    const left = await viewer(B).locator("[data-find-hit]").count();
    if (left) throw new Error(`${left} marks left on the pages`);
  })());
  await check("the words on a page can be selected, to copy", (async () => {
    const run = viewer(B).locator("[data-pdf-page='1'] [data-pdf-text] span").filter({ hasText: "Parley" }).first();
    await run.waitFor({ timeout: T });
    const picked = await run.evaluate((el) => {
      if (getComputedStyle(el).userSelect !== "text") return `user-select is ${getComputedStyle(el).userSelect}`;
      const range = document.createRange();
      range.selectNodeContents(el);
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      const text = sel.toString();
      sel.removeAllRanges();
      return text;
    });
    if (!picked.includes("Parley reads")) throw new Error(`selected "${picked}"`);
  })());
  await check("the pages sheet shows every page, drawn, and jumps to the one tapped", (async () => {
    // The search left the document on one of its two pages; the sheet marks that one, and a tap goes to the other.
    const now = Number(/\d/.exec((await viewer(B).getByText(/^Page \d of 2$/).first().textContent()) ?? "")?.[0]);
    const other = now === 1 ? 2 : 1;
    // The title (the name and "Page n of 2") opens the pages.
    await viewer(B).getByRole("button", { name: /Page \d of 2/ }).click();
    const sheet = B.getByRole("dialog", { name: "2 pages", exact: true });
    await sheet.waitFor({ timeout: T });
    const reading = sheet.getByRole("button", { name: `Page ${now}`, exact: true });
    if ((await reading.getAttribute("aria-current")) !== "page") throw new Error(`page ${now} isn't marked as the page being read`);
    await sheet.locator("canvas[data-drawn]").nth(1).waitFor({ timeout: T });
    await shot(B, "pdf-pages.png");
    await sheet.getByRole("button", { name: `Page ${other}`, exact: true }).click();
    await sheet.waitFor({ state: "detached", timeout: T });
    await viewer(B).getByText(`Page ${other} of 2`, { exact: true }).first().waitFor({ timeout: T });
  })());
  await B.keyboard.press("Escape");
  await check("Escape then closes the document", viewer(B).waitFor({ state: "detached", timeout: T }));

  log(errors.length === 0, "no uncaught errors on either page", errors.slice(0, 3).join(" | "));
} finally {
  await browser.close();
  console.log(failures === 0 ? "SCANNER PASS" : `SCANNER ${failures} FAILED`);
  process.exitCode = failures ? 1 : 0;
}
