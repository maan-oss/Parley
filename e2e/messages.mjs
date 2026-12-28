// Message features across four browsers (Ada on a computer, Ben on a computer and a phone, and a third
// Ben screen with a fake clock): view once (opened once, then gone from both of Ben's devices and the sender's, after a
// reload, the file refused afterwards), the photo editor (rotate and crop give the right size), link
// previews of a page served by this test (and the request-forgery guard refusing 127.0.0.1, ::1, a
// private address and a redirect to one, without any request reaching them), the Link previews switch,
// mentions with an alert naming the person, and live location updating, stopping and ending on time.
//
// The server must run with PARLEY_PREVIEW_ALLOW_PRIVATE=1, so the preview of http://localhost can be
// fetched. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "messages");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Msg", handle: `adam${R}`, pw: "msg-Pass-1" };
const BEN = { name: "Ben Msg", handle: `benm${R}`, pw: "msg-Pass-2" };
const CY = { name: "Cy Msg", handle: `cym${R}`, pw: "msg-Pass-3" };
const GROUP = `Mention crew ${R}`;
const T = 20000;
const HOME = { latitude: -27.4698, longitude: 153.0251 };
const MOVED = { latitude: -27.471, longitude: 153.03 };

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

// ----- A tiny web server with a page that has Open Graph tags -----
const hits = [];
let PNG = Buffer.alloc(0);
const site = http.createServer((req, res) => {
  hits.push({ host: req.headers.host ?? "", url: req.url ?? "" });
  if (req.url?.startsWith("/og")) {
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(`<!doctype html><html><head><title>Fallback title</title>
<meta property="og:title" content="Parley test page &amp; friends">
<meta property="og:description" content="A small page served by the end-to-end test, with a picture and two lines of words to show under the title.">
<meta property="og:site_name" content="Parley Tests">
<meta property="og:image" content="/img.png">
</head><body>Hello</body></html>`);
  } else if (req.url === "/img.png") {
    res.writeHead(200, { "Content-Type": "image/png", "Content-Length": PNG.length });
    res.end(PNG);
  } else if (req.url === "/redirect") {
    res.writeHead(302, { Location: `http://127.0.0.1:${PORT}/og-redirected` });
    res.end();
  } else {
    res.writeHead(404);
    res.end();
  }
});
// Every interface, so a request to 127.0.0.1, ::1 or the machine's own address would land here if the guard let it.
await new Promise((resolve, reject) => {
  site.once("error", reject);
  site.listen(0, "::", resolve);
}).catch(() => new Promise((resolve) => site.listen(0, "0.0.0.0", resolve)));
const PORT = site.address().port;
const LAN = Object.values(os.networkInterfaces()).flat().find((i) => i && i.family === "IPv4" && !i.internal)?.address ?? "10.0.0.1";

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const desk = { viewport: { width: 1280, height: 820 } };
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 };
const ctxA = await browser.newContext({ ...desk, permissions: ["geolocation"], geolocation: HOME });
const ctxB = await browser.newContext(desk);
const ctxB2 = await browser.newContext(phone);
const ctxC = await browser.newContext(desk);
// Ben's computer records alerts instead of showing them, and the test says whether the tab is out of sight.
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
const B2 = await ctxB2.newPage();
const C = await ctxC.newPage();
// Ben's first browser is asked to share earlier messages with his second phone. This test doesn't share them, so it
// declines whenever that question covers a click.
await B.addLocatorHandler(B.getByRole("dialog", { name: "Share earlier messages with this device?" }), async () => {
  await B.getByRole("button", { name: "Not now", exact: true }).click();
});
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["B2", B2], ["C", C]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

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

async function signIn(page, who) {
  await page.context().addCookies([{ name: "parley-hello", value: "1", url: BASE }]);
  await page.goto(`${BASE}/welcome`);
  await page.getByLabel("Username", { exact: true }).fill(who.handle);
  await page.getByLabel("Password", { exact: true }).fill(who.pw);
  await page.locator("form button[type=submit]").click();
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

async function send(page, text) {
  await page.getByLabel("Message", { exact: true }).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await page.locator("div[id^='m-']").filter({ hasText: text }).first().waitFor({ timeout: T });
}

const rowWith = (page, text) => page.locator("div[id^='m-']").filter({ hasText: text }).last();

// A PNG drawn in the page: the left half red, the right half blue, so a turn shows which way it went.
async function makePng(page, w, h, name) {
  const dataUrl = await page.evaluate(([w, h]) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const x = c.getContext("2d");
    x.fillStyle = "#e5484d";
    x.fillRect(0, 0, w / 2, h);
    x.fillStyle = "#3d6df2";
    x.fillRect(w / 2, 0, w / 2, h);
    x.fillStyle = "#fff";
    x.font = `bold ${Math.round(h / 6)}px sans-serif`;
    x.fillText("Parley", w * 0.1, h * 0.55);
    return c.toDataURL("image/png");
  }, [w, h]);
  const file = path.join(OUT, name);
  fs.writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));
  return file;
}

// Settings → Chats → Link previews, checked after a reload so the change is known to be saved.
async function setLinkPreviews(page, on) {
  await page.goto(`${BASE}/settings/chats`);
  const sw = page.getByRole("switch", { name: "Link previews" });
  // A click that lands before the page has hydrated does nothing, so try again until it takes.
  for (let i = 0; i < 10 && (await sw.getAttribute("aria-checked")) !== String(on); i++) {
    await sw.click();
    await page.waitForTimeout(400);
  }
  await page.locator(`[role=switch][aria-label="Link previews"][aria-checked="${on}"]`).waitFor({ timeout: T });
  await page.waitForTimeout(800);
  await page.reload();
  await page.locator(`[role=switch][aria-label="Link previews"][aria-checked="${on}"]`).waitFor({ timeout: T });
}

// Opens the attach menu and picks an item. A click before the page has hydrated is retried.
async function attach(page, label) {
  const item = page.getByRole("button", { name: label, exact: true });
  for (let i = 0; i < 6; i++) {
    await page.getByRole("button", { name: "Attach", exact: true }).click();
    // The less used ones are behind More.
    if (!(await item.waitFor({ timeout: 700 }).then(() => true, () => false))) await page.locator("[data-attach=more]").click({ timeout: 800 }).catch(() => {});
    if (await item.waitFor({ timeout: 1500 }).then(() => true, () => false)) break;
  }
  await item.click();
}

// A chat on a computer is ready to type in once its desktop-only search button has rendered.
const ready = (page) => page.locator("[data-chat-header]").waitFor({ timeout: T });

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CY);
  // Cy writes to Ada, so Ada can add Cy to a group.
  await openChatWith(C, ADA);
  await send(C, "Hi Ada, it's Cy");
  await signIn(B2, BEN);
  const adaChat = await openChatWith(A, BEN);
  const benChat = await openChatWith(B, ADA);
  await send(A, "Hello Ben");
  PNG = fs.readFileSync(await makePng(A, 600, 315, "og.png"));

  // ===== 1. View once =====
  // As in WhatsApp, view once is the "1" on the photo before it goes: the attach menu's Gallery opens the editor, and the
  // "1" beside the caption turns it on. The menu has no View once item of its own.
  const voFile = await makePng(A, 480, 360, "view-once.png");
  await check("the attach menu has the seven most used, the rest behind More, and no View once or Monospace", (async () => {
    const menu = A.getByRole("group", { name: "Attach" });
    for (let i = 0; i < 6; i++) {
      await A.getByRole("button", { name: "Attach", exact: true }).click();
      if (await menu.waitFor({ timeout: 1500 }).then(() => true, () => false)) break;
    }
    const names = (await menu.getByRole("button").allInnerTexts()).map((s) => s.trim());
    const want = ["Gallery", "Camera", "Document", "Location", "Contact", "Poll", "Event", "More"];
    if (names.join("|") !== want.join("|")) throw new Error(names.join(", "));
    await A.locator("[data-attach=more]").click();
    await A.locator("[data-attach=back]").waitFor({ timeout: T });
    const rest = (await menu.getByRole("button").allInnerTexts()).map((s) => s.trim());
    if (rest.join("|") !== ["Ask where they are", "Scan", "Audio", "Split a bill", "Schedule", "Back"].join("|")) throw new Error(rest.join(", "));
    await A.keyboard.press("Escape");
    await menu.waitFor({ state: "detached", timeout: T });
  })());
  const chooser = A.waitForEvent("filechooser", { timeout: T });
  await attach(A, "Gallery");
  const picker = await chooser;
  await check("Gallery picks photos and videos together", (async () => {
    const accept = await picker.element().getAttribute("accept");
    if (accept !== "image/*,video/*" || !picker.isMultiple()) throw new Error(`accept ${accept}, multiple ${picker.isMultiple()}`);
  })());
  await picker.setFiles(voFile);
  // A photo waits in the message box; a tap on it opens the editor.
  await A.locator("[data-tray-id] button").first().click({ timeout: 15000 });
  const editor = A.getByRole("dialog", { name: "Edit photo" });
  await editor.waitFor({ timeout: T });
  const once = editor.getByRole("button", { name: "View once", exact: true });
  await check("the editor opens with view once off", editor.locator('button[aria-label="View once"][aria-pressed="false"]').waitFor({ timeout: T }));
  await once.click();
  await check("the “1” turns view once on, and the caption goes", (async () => {
    await editor.locator('button[aria-label="View once"][aria-pressed="true"]').waitFor({ timeout: T });
    if (!(await editor.getByLabel("Caption", { exact: true }).isDisabled())) throw new Error("caption still open");
  })());
  await A.waitForTimeout(400);
  await shot(A, "1-a-view-once-editor.png");
  await editor.getByRole("button", { name: "Send photo", exact: true }).click();
  await editor.waitFor({ state: "detached", timeout: T });
  await check("the sender sees “View once” and that it hasn't been opened", A.locator("[data-view-once-bubble]").filter({ hasText: "Not opened yet" }).first().waitFor({ timeout: T }));
  await A.waitForTimeout(300);
  await shot(A, "1b-a-view-once-sent.png");

  await B.goto(benChat);
  const tileB = B.locator("[data-view-once]").last();
  await check("the recipient sees a “Photo · View once” tile", tileB.filter({ hasText: "Photo" }).filter({ hasText: "View once" }).waitFor({ timeout: T }));
  await B2.goto(benChat);
  await check("Ben's phone shows the same tile", B2.locator("[data-view-once]").last().filter({ hasText: "View once" }).waitFor({ timeout: T }));
  await B.waitForTimeout(300);
  await shot(B, "2-b-view-once-tile.png");

  const mediaHits = [];
  B.on("response", (r) => {
    if (new URL(r.url()).pathname.startsWith("/media/")) mediaHits.push({ url: r.url(), status: r.status() });
  });
  await ready(B);
  await B.getByRole("button", { name: "Open view once photo", exact: true }).click();
  const onceViewer = B.getByRole("dialog", { name: "View once photo" });
  await onceViewer.waitFor({ timeout: T });
  await B.waitForFunction(() => document.querySelector('[role=dialog][aria-label="View once photo"] img')?.naturalWidth > 0, null, { timeout: T });
  log(true, "one tap opens it full screen");
  await B.waitForTimeout(450);
  await shot(B, "3-b-view-once-open.png");
  await B.keyboard.press("Escape");
  await onceViewer.waitFor({ state: "detached", timeout: T });
  await check("after closing, it stays in Ben's chat as Opened", B.locator("[data-view-once][data-opened=true]").getByText("Opened", { exact: true }).waitFor({ timeout: T }));
  await check("and on his phone, without a reload", B2.locator("[data-view-once][data-opened=true]").waitFor({ timeout: T }));
  await check("and the sender sees that it has been opened", A.locator("[data-view-once-bubble]").filter({ hasText: "Photo · Opened" }).waitFor({ timeout: T }));
  await shot(B, "3b-b-view-once-opened.png");
  await B.reload();
  await ready(B);
  await B.locator("[data-view-once][data-opened=true]").waitFor({ timeout: T });
  log((await B.locator("button[data-view-once]").count()) === 0, "after a reload it still can't be opened again");
  const served = mediaHits.filter((h) => h.status === 200);
  log(served.length === 1, "the file was served exactly once", JSON.stringify(mediaHits.map((h) => h.status)));
  const fileUrl = served[0]?.url;
  if (fileUrl) {
    const again = await B.evaluate((u) => fetch(u, { cache: "no-store" }).then((r) => r.status), fileUrl);
    const phoneAgain = await B2.evaluate((u) => fetch(u, { cache: "no-store" }).then((r) => r.status), fileUrl);
    const sender = await A.evaluate((u) => fetch(u, { cache: "no-store" }).then((r) => r.status), fileUrl);
    log(again === 404 && phoneAgain === 404, "the media route refuses the file to Ben afterwards, on both devices", `${again}, ${phoneAgain}`);
    log(sender === 200, "the sender can still fetch their own file", String(sender));
  }
  await shot(B2, "4-b2-view-once-opened-phone.png");
  // Asked for again, sent once more, opened once more.
  log((await A.locator("[data-once-again]").count()) === 0, "the sender has no Send again before being asked");
  await B2.getByRole("button", { name: "Ask again", exact: true }).click();
  await check("asked on the phone, it says Asked on both of Ben's devices", Promise.all([B, B2].map((p) => p.locator("[data-once-again=ask]").filter({ hasText: "Asked" }).waitFor({ timeout: T }))));
  await check("the sender has Send again under it", A.getByRole("button", { name: "Send again", exact: true }).waitFor({ timeout: T }));
  await A.waitForTimeout(400);
  await shot(A, "4b-a-view-once-send-again.png");
  await shot(B2, "4c-b2-view-once-asked.png");
  await A.getByRole("button", { name: "Send again", exact: true }).click();
  await check("Ben gets it once more", B.locator("button[data-view-once]").waitFor({ timeout: T }));
  await check("the first can't be asked for again, on either side", Promise.all([A, B, B2].map((p) => p.locator("[data-once-again]").first().waitFor({ state: "detached", timeout: T }))));
  await A.locator("[data-view-once-bubble]").filter({ hasText: "Photo · Sent again" }).waitFor({ timeout: T });
  await shot(A, "4d-a-view-once-sent-again.png");
  await B.locator("button[data-view-once]").click();
  await onceViewer.waitFor({ timeout: T });
  await check("and it opens that once", B.waitForFunction(() => document.querySelector('[role=dialog][aria-label="View once photo"] img')?.naturalWidth > 0, null, { timeout: T }));
  await B.keyboard.press("Escape");
  await onceViewer.waitFor({ state: "detached", timeout: T });
  await check("then says Opened as well", B.waitForFunction(() => document.querySelectorAll("[data-view-once][data-opened=true]").length === 2, null, { timeout: T }));

  // ===== 2. The photo editor: rotate and crop =====
  const land = await makePng(A, 400, 200, "landscape.png");
  await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(land);
  await A.locator("[data-tray-id] button").first().click({ timeout: 15000 });
  await editor.waitFor({ timeout: T });
  await editor.getByRole("button", { name: "Crop", exact: true }).click();
  await editor.getByRole("button", { name: "Rotate 90°", exact: true }).click();
  const cropBox = A.locator("[data-crop-box]");
  await cropBox.waitFor({ timeout: T });
  await cropBox.focus();
  for (let i = 0; i < 10; i++) await A.keyboard.press("Shift+ArrowUp");
  await A.waitForTimeout(300);
  await shot(A, "5-a-editor-crop.png");
  await editor.getByRole("button", { name: "Done", exact: true }).click();
  await editor.getByLabel("Caption", { exact: true }).fill("Turned and cropped");
  await A.waitForTimeout(300);
  await shot(A, "6-a-editor-edited.png");
  await editor.getByRole("button", { name: "Send photo", exact: true }).click();
  await editor.waitFor({ state: "detached", timeout: T });
  await B.getByText("Turned and cropped", { exact: true }).waitFor({ timeout: T });
  const img = rowWith(B, "Turned and cropped").locator("img").first();
  await img.waitFor({ timeout: T });
  await B.waitForFunction((el) => el.complete && el.naturalWidth > 0, await img.elementHandle(), { timeout: T });
  const got = await img.evaluate((el) => {
    const c = document.createElement("canvas");
    c.width = el.naturalWidth;
    c.height = el.naturalHeight;
    const x = c.getContext("2d");
    x.drawImage(el, 0, 0);
    const top = x.getImageData(Math.floor(c.width / 2), 8, 1, 1).data;
    const bottom = x.getImageData(Math.floor(c.width / 2), c.height - 8, 1, 1).data;
    return { w: el.naturalWidth, h: el.naturalHeight, top: [...top], bottom: [...bottom] };
  });
  log(got.w === 200 && got.h === 320, "the received photo has the turned and cropped size (200 × 320 from 400 × 200)", `${got.w} × ${got.h}`);
  log(got.top[0] > 150 && got.top[2] < 140 && got.bottom[2] > 150 && got.bottom[0] < 140, "it was turned clockwise: the left (red) half is now on top", JSON.stringify([got.top.slice(0, 3), got.bottom.slice(0, 3)]));

  // The editor on a phone, then closed without sending.
  await B2.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(await makePng(A, 900, 1200, "portrait.png"));
  // A photo waits in the message box; a tap on it opens the editor.
  await B2.locator("[data-tray-id] button").first().click({ timeout: 15000 });
  const phoneEditor = B2.getByRole("dialog", { name: "Edit photo" });
  await phoneEditor.waitFor({ timeout: T });
  await B2.waitForTimeout(500);
  await shot(B2, "7-b2-editor-phone.png");
  // Crop is a free area with handles now (no fixed shapes to pick), so the crop state is what's shown.
  await phoneEditor.getByRole("button", { name: "Crop", exact: true }).click();
  await B2.waitForTimeout(400);
  await shot(B2, "8-b2-editor-crop.png");
  await phoneEditor.getByRole("button", { name: "Cancel", exact: true }).click();
  await phoneEditor.getByRole("button", { name: "Close editor", exact: true }).click();
  await check("the editor closes without sending", phoneEditor.waitFor({ state: "detached", timeout: T }));

  // ===== 3. Link previews =====
  const blocked = [
    { label: "Blocked loopback", url: `http://127.0.0.1:${PORT}/og?a` },
    { label: "Blocked private", url: `http://${LAN}:${PORT}/og?b` },
    { label: "Blocked six", url: `http://[::1]:${PORT}/og?c` },
    { label: "Blocked hop", url: `http://localhost:${PORT}/redirect` },
  ];
  for (const b of blocked) await send(A, `${b.label} ${b.url}`);
  await send(A, `Read this http://localhost:${PORT}/og?good`);
  const card = rowWith(B, "Read this").locator("[data-link-preview]");
  await check("a link to a page gets a preview card", card.waitFor({ timeout: T }));
  const cardText = (await card.innerText().catch(() => "")).replace(/\s+/g, " ");
  log(cardText.includes("Parley test page & friends") && cardText.includes("Parley Tests") && cardText.includes("served by the end-to-end test"), "the card has the site name, title and description from the Open Graph tags", cardText.slice(0, 120));
  const cardImg = card.locator("img");
  await check("the card's picture loads from Parley's own storage", B.waitForFunction((el) => el?.complete && el.naturalWidth > 0 && new URL(el.src).pathname.startsWith("/media/"), await cardImg.elementHandle(), { timeout: T }));
  await A.waitForTimeout(1500);
  for (const b of blocked) {
    const n = (await rowWith(A, b.label).locator("[data-link-preview]").count()) + (await rowWith(B, b.label).locator("[data-link-preview]").count());
    log(n === 0, `${b.label.toLowerCase()}: no preview (${b.url.replace(`:${PORT}`, "")})`);
  }
  const forbidden = hits.filter((h) => /^(127\.0\.0\.1|\[::1\]|\d+\.\d+\.\d+\.\d+)(:\d+)?$/.test(h.host));
  log(forbidden.length === 0, "the server never connected to 127.0.0.1, ::1 or a private address", JSON.stringify(forbidden));
  log(hits.some((h) => h.url === "/redirect") && !hits.some((h) => h.url === "/og-redirected"), "a redirect to 127.0.0.1 is refused at the hop");
  const stillThere = await rowWith(A, "Blocked loopback").count();
  log(stillThere === 1 && !errors.length, "refused links send as plain messages, with no error");
  await B.waitForTimeout(300);
  await shot(B, "9-b-link-preview.png");
  await B2.goto(benChat);
  await B2.locator("[data-link-preview]").last().waitFor({ timeout: T });
  await B2.waitForTimeout(400);
  await shot(B2, "10-b2-link-preview-phone.png");

  // The Link previews switch: off means nothing is fetched for links Ben sends, and no cards for him.
  await setLinkPreviews(B, false);
  await B.goto(benChat);
  await send(B, `Off link http://localhost:${PORT}/og?off`);
  await B.waitForTimeout(3000);
  const offCards = (await rowWith(A, "Off link").locator("[data-link-preview]").count()) + (await rowWith(B, "Off link").locator("[data-link-preview]").count());
  log(offCards === 0 && !hits.some((h) => h.url === "/og?off"), "with Link previews off, nothing is fetched for a link Ben sends");
  log((await rowWith(B, "Read this").locator("[data-link-preview]").count()) === 0, "with Link previews off, Ben sees no cards");
  await setLinkPreviews(B, true);

  // ===== 4. Mentions =====
  await A.goto(`${BASE}/new/group`);
  for (const who of [BEN, CY]) {
    await A.getByPlaceholder("Search people").fill(who.handle);
    await A.getByText(who.name, { exact: false }).first().click();
  }
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(GROUP);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const groupUrl = A.url();
  await B.goto(`${BASE}/chats`);
  await B.locator("aside").getByText(GROUP, { exact: true }).waitFor({ timeout: T });
  await B.evaluate(() => {
    window.__hidden = true;
    window.__alerts.length = 0;
  });

  const box = A.getByLabel("Message", { exact: true });
  await ready(A);
  await box.click();
  await A.keyboard.type("@");
  const list = A.getByRole("listbox", { name: "Mention someone" });
  await list.waitFor({ timeout: T });
  const all = await list.getByRole("option").allInnerTexts();
  log(all.some((t) => t.includes(BEN.name)) && all.some((t) => t.includes(CY.name)) && all.some((t) => t.includes("@everyone")), "typing @ lists the group's members, and @everyone for an admin", all.map((t) => t.split("\n")[0]).join(", "));
  await A.waitForTimeout(250);
  await shot(A, "11-a-mention-list.png");
  await A.keyboard.type("b");
  const filtered = await list.getByRole("option").allInnerTexts();
  log(filtered.length === 1 && filtered[0].includes(BEN.name), "typing after @ filters the list", filtered.map((t) => t.split("\n")[0]).join(", "));
  await A.keyboard.press("Enter");
  log((await box.inputValue()) === `@${BEN.name} `, "Enter puts the name in the message", JSON.stringify(await box.inputValue()));
  await A.keyboard.type("are you in tonight?");
  await A.keyboard.press("Enter");
  const sentMention = rowWith(A, "are you in tonight?").locator("[data-mention]");
  await check("the sent message shows the mention highlighted", sentMention.getByText(`@${BEN.name}`, { exact: true }).waitFor({ timeout: T }));

  await B.waitForFunction(() => window.__alerts.length > 0, null, { timeout: T }).catch(() => {});
  const alerts = await B.evaluate(() => window.__alerts);
  const named = alerts.find((a) => a.title.includes("mentioned you") && `${a.title} ${a.body}`.includes(BEN.name));
  log(!!named, "Ben gets an alert that names him", JSON.stringify(alerts));
  const groupRow = B.locator("aside li").filter({ hasText: GROUP });
  await check("the chat list shows “@you” in the preview", groupRow.getByText("@you", { exact: true }).waitFor({ timeout: T }));
  await check("and an @ mark by the unread count", groupRow.getByLabel("Mentioned you").waitFor({ timeout: T }));
  await B.evaluate(() => {
    window.__hidden = false;
  });
  await B.waitForTimeout(300);
  await shot(B, "12-b-mention-chat-list.png");

  await B.goto(groupUrl);
  await ready(B);
  await check("Ben sees his name highlighted in the message", rowWith(B, "are you in tonight?").locator("[data-mention]").getByText(`@${BEN.name}`, { exact: true }).waitFor({ timeout: T }));
  await B.getByLabel("Message", { exact: true }).click();
  await B.keyboard.type("@");
  const benList = B.getByRole("listbox", { name: "Mention someone" });
  await benList.waitFor({ timeout: T });
  const benOptions = await benList.getByRole("option").allInnerTexts();
  log(benOptions.some((t) => t.includes(ADA.name)) && !benOptions.some((t) => t.includes("@everyone")), "someone who isn't an admin can't mention everyone", benOptions.map((t) => t.split("\n")[0]).join(", "));
  await B.keyboard.press("Escape");
  await check("Escape closes the list", benList.waitFor({ state: "detached", timeout: T }));
  await B.getByLabel("Message", { exact: true }).fill("");

  await box.click();
  await A.keyboard.type("@every");
  await list.waitFor({ timeout: T });
  await A.keyboard.press("Enter");
  await A.keyboard.type("lunch at one");
  await A.keyboard.press("Enter");
  await check("an admin's @everyone shows on the other side", rowWith(B, "lunch at one").locator('[data-mention="everyone"]').getByText("@everyone", { exact: true }).waitFor({ timeout: T }));
  await B.waitForTimeout(300);
  await shot(B, "13-b-mentions-in-group.png");

  // ===== 5. Live location =====
  await A.goto(adaChat);
  await B.goto(benChat);
  await ready(A);
  await ready(B);
  await attach(A, "Location");
  const sheet = A.getByRole("dialog", { name: "Share location" });
  await sheet.waitFor({ timeout: T });
  await sheet.getByText(/Koramangala/).first().waitFor({ timeout: T });
  await A.waitForTimeout(300);
  await shot(A, "14-a-location-sheet.png");
  // The length choices only appear once the Live mode is picked, so switch mode first.
  await sheet.getByRole("radio", { name: "Live", exact: true }).click();
  await sheet.getByRole("radio", { name: "15 minutes", exact: true }).click();
  await sheet.getByRole("button", { name: "Share live location", exact: true }).click();
  const liveB = B.locator("[data-live-location]").last();
  await check("the live location arrives with its end time", liveB.getByText(/^Live until /).waitFor({ timeout: T }));
  // The share shows its map and its end time; the place itself is drawn on the map, not written out as coordinates.
  await check("it shows where Ada is, on a map", liveB.locator("svg").first().waitFor({ timeout: T }));
  await B.waitForTimeout(400);
  await shot(B, "15-b-live-location.png");
  await shot(A, "15b-a-live-location-sender.png");
  await ctxA.setGeolocation(MOVED);
  // The map and the bubble hold no coordinates in view, so the point the bubble carries is what's checked.
  const movedBy = Date.now() + 45_000;
  let point = null;
  while (Date.now() < movedBy) {
    point = await liveB.getAttribute("data-live-point");
    if (point === "-27.4710,153.0300") break;
    await B.waitForTimeout(500);
  }
  log(point === "-27.4710,153.0300", "it moves when Ada's position changes (within about 15 seconds)", String(point));
  await A.getByRole("button", { name: "Stop sharing", exact: true }).click();
  await check("Stop sharing ends it on the other side", liveB.getByText("Live location ended", { exact: true }).waitFor({ timeout: T }));
  await check("and on the sender's side", A.locator("[data-live-location]").last().getByText("Live location ended", { exact: true }).waitFor({ timeout: T }));
  await B.waitForTimeout(400);
  await shot(B, "16-b-live-ended.png");

  // A plain location (not live) is encrypted like any other message, so it has to reach Ben too. It carries the place's
  // name the sheet found. Counted first, so the live share above, which is on the same spot, can't stand in for it.
  const PLAIN = B.locator("section[aria-label^='Chat with']").getByText(/Koramangala/);
  const plainBefore = await PLAIN.count();
  await attach(A, "Location");
  await sheet.waitFor({ timeout: T });
  // The place's name is looked up once the position is known; sent before that, the pin goes without it.
  await sheet.getByText(/Koramangala/).first().waitFor({ timeout: T });
  await sheet.getByRole("button", { name: "Send your current location" }).click();
  await check("a plain location arrives in Ben's chat", PLAIN.nth(plainBefore).waitFor({ timeout: T }));

  // A second share ends by itself at its time. A third Ben screen runs a fake clock and jumps 16 minutes. The screen is a device
  // of its own, signed in before the share starts, so the share is sealed to it: a device that signs in after a share can't
  // read it until earlier messages are shared with it, and would show "Waiting for this message" instead.
  const ctxClock = await browser.newContext(desk);
  const K = await ctxClock.newPage();
  K.on("pageerror", (e) => errors.push(`K: ${e.message}`));
  await K.clock.install();
  await signIn(K, BEN);
  await K.goto(benChat);
  for (let i = 0; i < 150; i++) {
    // The database is only opened once it exists: opening it first would create an empty one, which the app then can't use.
    const saved = await K.evaluate(() => new Promise(async (resolve) => {
      const known = indexedDB.databases ? await indexedDB.databases() : [];
      if (!known.some((d) => d.name === "parley-e2e")) return resolve(false);
      const req = indexedDB.open("parley-e2e");
      req.onerror = () => resolve(false);
      req.onsuccess = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains("kv")) return (db.close(), resolve(false));
        const r = db.transaction("kv", "readonly").objectStore("kv").get("registered");
        r.onsuccess = () => (db.close(), resolve(!!r.result));
        r.onerror = () => (db.close(), resolve(false));
      };
    })).catch(() => false);
    if (saved) break;
    await K.waitForTimeout(200);
  }
  await attach(A, "Location");
  await sheet.waitFor({ timeout: T });
  await sheet.getByRole("radio", { name: "Live", exact: true }).click();
  await sheet.getByRole("button", { name: "Share live location", exact: true }).click();
  await B.locator('[data-live-location][data-live-state="live"]').waitFor({ timeout: T });
  const liveK = K.locator("[data-live-location]").last();
  await liveK.getByText(/^Live until /).waitFor({ timeout: T });
  await K.clock.fastForward("16:00");
  await check("a live location ends by itself at its end time", liveK.getByText("Live location ended", { exact: true }).waitFor({ timeout: T }));
  await ctxClock.close();

  // Someone whose browser won't share their position is told so plainly.
  const cdp = await ctxB.newCDPSession(B);
  const { targetInfo } = await cdp.send("Target.getTargetInfo");
  await cdp.send("Browser.setPermission", { permission: { name: "geolocation" }, setting: "denied", origin: new URL(BASE).origin, browserContextId: targetInfo.browserContextId });
  await attach(B, "Location");
  const denied = B.getByRole("dialog", { name: "Share location" });
  await check("with location blocked, the sheet says so", denied.getByText("Location access is blocked", { exact: true }).waitFor({ timeout: T }));
  await B.waitForTimeout(300);
  await shot(B, "17-b-location-blocked.png");
  await B.keyboard.press("Escape");

  await B2.goto(benChat);
  await B2.locator("[data-live-location]").last().waitFor({ timeout: T });
  await B2.waitForTimeout(500);
  await shot(B2, "18-b2-phone-thread.png");

  // ===== 6. Chat themes: Misty pines =====
  // The Background tab is one grid: the upload tile, then Default and the pictures, in that order.
  // Misty pines draws its picture behind the messages, is kept after a reload, and is named in Chat info.
  await A.goto(adaChat);
  await ready(A);
  await A.getByRole("button", { name: "More options", exact: true }).first().click();
  await A.getByRole("menuitem", { name: "Background", exact: true }).click();
  const themes = A.getByRole("dialog", { name: "Background" });
  await check("the background grid is the upload tile, then Default and the pictures, in order", (async () => {
    const all = await themes.locator("[data-theme-tile]").evaluateAll((els) => els.map((e) => e.getAttribute("data-theme-tile")));
    // The photographs come right after Default, then the glass, then the doodles.
    const ids = all.filter((id) => !/^(photo|glass|doodle)-/.test(id));
    if (all.slice(2, 23).some((id) => !id.startsWith("photo-")) || all.slice(23, 35).some((id) => !id.startsWith("glass-")) || all.slice(35, 51).some((id) => !id.startsWith("doodle-"))) throw new Error(all.join());
    const want = "photo,default,misty-pines,open-ocean,cream-marble,linen-paper,rainy-night,desert-dunes,ink-mountains,plum-silk,watercolour-wash,milky-way-lake,northern-lights,autumn-birches,pastel-terrazzo,monstera-shadow,sleepy-otter,paper-boats,moss-hillside,tangerine-dunes,blue-tiles,cherry-blossom,night-harbour,lavender-clouds";
    // Parley Plus's own pictures follow the free ones.
    const rest = ids.join().slice(want.length).split(",").filter(Boolean);
    if (!ids.join().startsWith(want) || !rest.every((id) => id.startsWith("plus-"))) throw new Error(ids.join());
  })());
  await themes.locator('[data-theme-tile="misty-pines"]').first().click();
  // The tile opens the picture over the whole screen, with Set wallpaper under it.
  await A.locator("[data-wallpaper-set]").click();
  await A.locator("[data-wallpaper-preview]").waitFor({ state: "detached", timeout: T });
  await check("picking Misty pines marks it and says so", (async () => {
    await themes.locator('[data-theme-tile="misty-pines"][aria-pressed="true"]').first().waitFor({ timeout: T });
    await A.getByText("Misty pines applied", { exact: true }).waitFor({ timeout: T });
  })());
  await A.keyboard.press("Escape");
  await themes.waitFor({ state: "detached", timeout: T });
  const drawsPicture = () =>
    A.waitForFunction(() => [...document.querySelectorAll("div")].some((el) => getComputedStyle(el).backgroundImage.includes("misty-pines.webp") && el.getBoundingClientRect().height > 300), null, { timeout: T });
  await check("the chat draws the picture behind its messages", drawsPicture());
  await A.waitForTimeout(400);
  await shot(A, "19-a-misty-pines.png");
  await A.reload();
  await ready(A);
  await check("after a reload the chat still has the picture", drawsPicture());
  await A.goto(`${adaChat}/info`);
  await check("Chat info names the background Misty pines", A.getByRole("button", { name: /^Background\s*Misty pines/ }).first().waitFor({ timeout: T }));
} catch (err) {
  log(false, "stopped", String(err?.message ?? err).split("\n")[0]);
  await shot(A, "fail-a.png");
  await shot(B, "fail-b.png");
  await shot(B2, "fail-b2.png");
} finally {
  if (errors.length) {
    console.log("page errors:", errors.slice(0, 4).join(" | "));
    log(false, "no page errors");
  }
  await browser.close();
  site.close();
  console.log(`${failures === 0 ? "ALL PASSED" : `${failures} FAILED`}`);
  process.exitCode = failures ? 1 : 0;
}
