// The photo editor's Draw and Text, on a computer (mouse and keyboard) and on a phone (touch). Ada draws a red line on a
// grey photo: the picture changes where she drew and nowhere else. A blue line taken back with Undo goes; a turn moves the
// line with the picture, and Undo turns it back. She writes "Hello" on a green box, drags it lower, drops a second text on
// the bin, brings it back with Undo and deletes it with the keyboard, then sends: Ben's copy has the red line and the
// green box where she put them. Ben, on a phone, draws with a finger, pinches his text larger, and his photo reaches Ada
// with the line in it. Escape leaves a tool, and in Arabic the bars mirror. Needs PARLEY_URL, and DATABASE_URL for the
// Arabic check (it is skipped without). Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "photo-editor");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Draws", handle: `adape${R}`, pw: "editor-pass-1" };
const BEN = { name: "Ben Writes", handle: `benpe${R}`, pw: "editor-pass-2" };
const T = 20000;

let failures = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failures += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = (label, promise) => promise.then(() => log(true, label), (e) => log(false, label, String(e?.message ?? e).split("\n")[0]));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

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

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await page.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  return page.url();
}

// A plain grey photo, so anything drawn on it is easy to find.
async function greyPng(page, w, h, name) {
  const dataUrl = await page.evaluate(([w, h]) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const x = c.getContext("2d");
    x.fillStyle = "#808080";
    x.fillRect(0, 0, w, h);
    return c.toDataURL("image/png");
  }, [w, h]);
  const file = path.join(OUT, name);
  fs.writeFileSync(file, Buffer.from(dataUrl.split(",")[1], "base64"));
  return file;
}

// The colour at a spot of the editor's picture on screen, as a share of its width and height.
const previewAt = (page, fx, fy) =>
  page.evaluate(([fx, fy]) => {
    const c = document.querySelector("[data-editor-canvas]");
    const d = c.getContext("2d").getImageData(Math.floor(fx * c.width), Math.floor(fy * c.height), 1, 1).data;
    return [d[0], d[1], d[2]];
  }, [fx, fy]);

// The colour on the editor's picture under a spot of the window.
async function previewUnder(page, x, y) {
  const b = await page.locator("[data-editor-box]").boundingBox();
  return previewAt(page, (x - b.x) / b.width, (y - b.y) / b.height);
}

// Where a spot of the window is on the editor's picture, as shares of its width and height.
async function share(page, x, y) {
  const b = await page.locator("[data-editor-box]").boundingBox();
  return [(x - b.x) / b.width, (y - b.y) / b.height];
}

// A spot of the editor's picture, in the window.
async function spot(page, fx, fy) {
  const b = await page.locator("[data-editor-box]").boundingBox();
  return { x: b.x + fx * b.width, y: b.y + fy * b.height };
}

const near = (rgb, target, tol = 40) => rgb.every((v, i) => Math.abs(v - target[i]) <= tol);
const GREY = [128, 128, 128];
const RED = [242, 7, 7];
const BLUE = [7, 85, 241];
const GREEN_INK = [7, 241, 46];
// The text's green is the swatch's (the text colours are still the seven swatches).
const GREEN = [47, 179, 109];

// Picks a colour for the drawing: the colour wheel opens the popover, and the Colour slider, from its start (red) by the
// keyboard (Shift+arrow 10%, arrow 1%), sets the hue; from black, a colour comes in at middle darkness. Escape closes it.
async function pickColour(page, editor, hue) {
  await editor.getByRole("button", { name: "Colour", exact: true }).click();
  const pop = editor.getByRole("dialog", { name: "Colour", exact: true });
  const slider = pop.getByRole("slider", { name: "Colour", exact: true });
  await slider.focus();
  await page.keyboard.press("Home");
  const pct = Math.round((hue / 360) * 100);
  for (let i = 0; i < Math.floor(pct / 10); i++) await page.keyboard.press("Shift+ArrowRight");
  for (let i = 0; i < pct % 10; i++) await page.keyboard.press("ArrowRight");
  await page.keyboard.press("Escape");
  await pop.waitFor({ state: "detached", timeout: T });
}
// The colour in use, as the colour wheel shows it.
async function inkOf(editor) {
  const bg = await editor.getByRole("button", { name: "Colour", exact: true }).evaluate((b) => getComputedStyle(b.querySelector("span")).backgroundColor);
  return bg.match(/\d+/g).map(Number);
}

async function mouseLine(page, from, to, steps = 18) {
  const a = await spot(page, ...from);
  const b = await spot(page, ...to);
  await page.mouse.move(a.x, a.y);
  await page.mouse.down();
  await page.mouse.move(b.x, b.y, { steps });
  await page.mouse.up();
}

// A drag through several spots of the picture, in order (a loop, or a line with corners).

const textMarks = (page) => page.locator("[data-text-mark]");

// The received photo's pixels at spots given as shares of its size.
async function receivedAt(page, rowText, spots) {
  const row = page.locator("div[id^='m-']").filter({ hasText: rowText }).last();
  await row.locator("img").first().waitFor({ timeout: T });
  // The bubble shows a tiny blur-up thumbnail until the photo itself has loaded (BlurThumb in messages.tsx): wait for
  // a picture that is the photo's own size, then read that one, not the thumbnail.
  await page.waitForFunction((r) => [...r.querySelectorAll("img")].some((i) => i.complete && i.naturalWidth >= 400), await row.elementHandle(), { timeout: T });
  return row.evaluate((r, spots) => {
    const el = [...r.querySelectorAll("img")].filter((i) => i.complete).sort((a, b) => b.naturalWidth - a.naturalWidth)[0];
    const c = document.createElement("canvas");
    c.width = el.naturalWidth;
    c.height = el.naturalHeight;
    const x = c.getContext("2d");
    x.drawImage(el, 0, 0);
    return { w: c.width, h: c.height, px: spots.map(([fx, fy]) => [...x.getImageData(Math.floor(fx * c.width), Math.floor(fy * c.height), 1, 1).data].slice(0, 3)) };
  }, spots);
}

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  const adaChat = await openChatWith(A, BEN);
  await A.getByLabel("Message", { exact: true }).fill("Hello Ben");
  await A.getByRole("button", { name: "Send", exact: true }).click();
  const benChat = await openChatWith(B, ADA);

  // ===== 1. Draw, on a computer =====
  await A.goto(adaChat);
  await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(await greyPng(A, 800, 600, "grey.png"));
  // A photo waits in the message box; a tap on it opens the editor.
  await A.locator("[data-tray-id] button").first().click({ timeout: 15000 });
  const editor = A.getByRole("dialog", { name: "Edit photo" });
  await editor.waitFor({ timeout: T });
  await A.locator("[data-editor-canvas]").waitFor({ timeout: T });
  await A.waitForTimeout(400);
  await editor.getByRole("button", { name: "Draw", exact: true }).click();
  const wheel = editor.getByRole("button", { name: "Colour", exact: true });
  await wheel.waitFor({ timeout: T });
  // The main bar and the caption slide away as the draw tools come in.
  const gone = await Promise.all([
    editor.getByRole("button", { name: "Close editor" }).waitFor({ state: "detached", timeout: 3000 }).then(() => true, () => false),
    A.waitForFunction(() => { const f = document.querySelector("[aria-label='Caption']")?.closest(".story-foot"); return !f || (f.inert && getComputedStyle(f).opacity === "0"); }, null, { timeout: 3000 }).then(() => true, () => false),
  ]);
  log(gone.every(Boolean), "Draw hides the main toolbar and the caption");
  await pickColour(A, editor, 0);
  log(near(await inkOf(editor), RED), "Red is picked", JSON.stringify(await inkOf(editor)));
  // The pen's size is in the draw dock, under the tools.
  await editor.getByRole("slider", { name: "Pen size", exact: true }).fill("14");
  log(near(await previewAt(A, 0.5, 0.3), GREY), "the picture is grey before drawing");
  await mouseLine(A, [0.2, 0.3], [0.8, 0.3]);
  log(near(await previewAt(A, 0.5, 0.3), RED), "a red line is on the picture where it was drawn", JSON.stringify(await previewAt(A, 0.5, 0.3)));
  log(near(await previewAt(A, 0.5, 0.6), GREY), "and nowhere else");
  await pickColour(A, editor, 220);
  await mouseLine(A, [0.2, 0.7], [0.8, 0.7]);
  log(near(await previewAt(A, 0.5, 0.7), BLUE), "a blue line is drawn too");
  await A.waitForTimeout(200);
  await shot(A, "1-a-draw-desktop.png");
  await editor.getByRole("button", { name: "Undo", exact: true }).click();
  log(near(await previewAt(A, 0.5, 0.7), GREY), "Undo takes back the last line");
  log(near(await previewAt(A, 0.5, 0.3), RED), "and leaves the one before it");
  log((await editor.getByRole("button", { name: "Undo", exact: true }).isDisabled()) === false, "Undo still has the red line to take back");
  await A.keyboard.press("Escape");
  await check("Escape leaves Draw", editor.getByRole("button", { name: "Draw", exact: true }).waitFor({ timeout: T }));
  log((await editor.count()) === 1, "and keeps the editor open");

  // A turn takes the line with the picture: the line across the top third is down the right side after a quarter turn.
  await editor.getByRole("button", { name: "Crop", exact: true }).click();
  await editor.getByRole("button", { name: "Rotate 90°", exact: true }).click();
  await editor.getByRole("button", { name: "Done", exact: true }).click();
  await A.waitForTimeout(700);
  log(near(await previewAt(A, 0.7, 0.5), RED) && near(await previewAt(A, 0.3, 0.5), GREY), "after a quarter turn the line has turned with the picture");
  await editor.getByRole("button", { name: "Undo", exact: true }).click();
  await A.waitForTimeout(200);
  log(near(await previewAt(A, 0.5, 0.3), RED), "Undo turns it back, with the line where it was");

  // ===== 1b. The rest of the draw kit: eraser, marker, highlighter and ruler =====
  await editor.getByRole("button", { name: "Draw", exact: true }).click();
  const kit = editor.getByRole("radiogroup", { name: "Drawing tools" });
  await kit.waitFor({ timeout: T });
  const pick = (name) => kit.getByRole("radio", { name, exact: true }).click();
  log((await kit.getByRole("radio").count()) === 5, "five drawing tools: pen, marker, highlighter, ruler, eraser");

  await pick("Eraser");
  log(await wheel.isDisabled(), "the eraser has no colour to pick");
  await mouseLine(A, [0.5, 0.2], [0.5, 0.4]);
  log(near(await previewAt(A, 0.5, 0.3), GREY), "the eraser takes the red line it crosses");
  await editor.getByRole("button", { name: "Undo", exact: true }).click();
  log(near(await previewAt(A, 0.5, 0.3), RED), "and Undo gives the line back");

  await pick("Marker");
  await pickColour(A, editor, 220);
  await mouseLine(A, [0.2, 0.5], [0.8, 0.5]);
  log(near(await previewAt(A, 0.5, 0.5), BLUE), "a marker draws a solid line");

  await pick("Highlighter");
  await pickColour(A, editor, 30);
  await mouseLine(A, [0.2, 0.62], [0.8, 0.62]);
  const [hlR, hlG, hlB] = await previewAt(A, 0.5, 0.62);
  log(hlR > 150 && hlR - hlB > 60, "a highlighter lays a see-through colour over the picture", JSON.stringify([hlR, hlG, hlB]));

  await pick("Ruler (straight line)");
  await pickColour(A, editor, 130);
  await mouseLine(A, [0.2, 0.1], [0.8, 0.4]);
  log(near(await previewAt(A, 0.35, 0.175), GREEN_INK), "a ruler draws one straight line from where it starts to where it ends", JSON.stringify(await previewAt(A, 0.35, 0.175)));

  // The eraser takes the marker's line across the middle, so the picture is clear there for the text that comes later.
  await pick("Eraser");
  await mouseLine(A, [0.5, 0.44], [0.5, 0.56]);
  log(near(await previewAt(A, 0.3, 0.5), GREY), "the eraser takes the whole marker line it crosses", JSON.stringify(await previewAt(A, 0.3, 0.5)));
  await A.keyboard.press("Escape");
  await editor.getByRole("button", { name: "Draw", exact: true }).waitFor({ timeout: T });

  // ===== 2. Text =====
  await editor.getByRole("button", { name: "Add text", exact: true }).click();
  const field = A.locator("[data-editor-text-field]");
  await field.waitFor({ timeout: T });
  log(await field.evaluate((el) => el === document.activeElement), "the text field has the focus");
  await A.keyboard.type("Hello");
  const typing = A.locator("[data-editor-typing]");
  await typing.getByRole("radio", { name: "Green", exact: true }).click();
  await typing.getByRole("button", { name: "Text on a colour box" }).click();
  log((await typing.getByRole("button", { name: "Text on a colour box" }).getAttribute("aria-pressed")) === "true", "the colour box style is on");
  await A.waitForTimeout(250);
  await shot(A, "2-a-text-typing-desktop.png");
  await typing.getByRole("button", { name: "Done", exact: true }).click();
  await textMarks(A).first().waitFor({ timeout: T });
  log((await textMarks(A).count()) === 1 && (await textMarks(A).first().getAttribute("aria-label")) === "Text: Hello", "Done puts the text on the picture");
  // The box's own colour shows in its padding, just inside its start edge (the handle is 6 pixels larger all round).
  const h0 = await textMarks(A).first().boundingBox();
  const inBox = (b) => ({ x: b.x + 10, y: b.y + b.height / 2 });
  const at0 = inBox(h0);
  log(Math.abs(h0.x + h0.width / 2 - (await spot(A, 0.5, 0.5)).x) < 3, "the text starts in the middle of the picture");
  log(near(await previewUnder(A, at0.x, at0.y), GREEN), "drawn on a green box", JSON.stringify(await previewUnder(A, at0.x, at0.y)));
  // Drag it lower.
  const hello = textMarks(A).first();
  const hb = await hello.boundingBox();
  const target = await spot(A, 0.3, 0.84);
  await A.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2);
  await A.mouse.down();
  await A.mouse.move(target.x, target.y, { steps: 16 });
  await A.mouse.up();
  await A.waitForTimeout(150);
  const hb2 = await hello.boundingBox();
  log(Math.abs(hb2.x + hb2.width / 2 - target.x) < 3 && Math.abs(hb2.y + hb2.height / 2 - target.y) < 3, "the text moved where it was dragged");
  const at1 = inBox(hb2);
  const movedTo = await share(A, at1.x, at1.y);
  const oldAt = await share(A, at0.x, at0.y);
  log(near(await previewUnder(A, at1.x, at1.y), GREEN) && near(await previewUnder(A, at0.x, at0.y), GREY), "the picture shows it there now, and not where it was");

  // A second text, thrown in the bin.
  await editor.getByRole("button", { name: "Add text", exact: true }).click();
  await field.waitFor({ timeout: T });
  await A.keyboard.type("Bin me");
  await A.keyboard.press("Enter");
  await check("Enter finishes the text", textMarks(A).nth(1).waitFor({ timeout: T }));
  const binMark = A.locator('[data-text-mark][aria-label="Text: Bin me"]');
  const bb = await binMark.boundingBox();
  await A.mouse.move(bb.x + bb.width / 2, bb.y + bb.height / 2);
  await A.mouse.down();
  await A.mouse.move(bb.x + bb.width / 2 + 10, bb.y + bb.height / 2 + 30, { steps: 4 });
  const trash = A.locator("[data-editor-trash] span");
  await check("the bin shows while a text is dragged", trash.waitFor({ timeout: T }));
  const tb = await trash.boundingBox();
  await A.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2, { steps: 12 });
  await check("over the bin it lights up", A.locator("[data-editor-trash] span[data-over]").waitFor({ timeout: T }));
  await shot(A, "3-a-text-over-bin.png");
  await A.mouse.up();
  await check("dropped on the bin, the text is gone", binMark.waitFor({ state: "detached", timeout: T }));
  log((await textMarks(A).count()) === 1, "the first text stays");
  await editor.getByRole("button", { name: "Undo", exact: true }).click();
  await check("Undo brings the thrown-away text back", binMark.waitFor({ timeout: T }));
  // The keyboard: focus it, move it with an arrow key, then Delete.
  await binMark.focus();
  const kb = await binMark.boundingBox();
  await A.keyboard.press("ArrowUp");
  const kb2 = await binMark.boundingBox();
  log(kb2.y < kb.y - 3, "an arrow key moves the focused text");
  await A.keyboard.press("Delete");
  await check("Delete removes the focused text", binMark.waitFor({ state: "detached", timeout: T }));
  // A tap picks a text, showing its corners (no side handles); a second tap opens it to change it; Escape keeps what's written.
  const ring = A.locator("[data-picked-ring]");
  await hello.click();
  await check("a tap picks the text and shows its corners", ring.waitFor({ timeout: T }));
  log((await ring.locator("[data-resize]").count()) === 1, "with one resize corner");
  await A.waitForTimeout(400);
  await hello.click();
  await field.waitFor({ timeout: T });
  log((await field.textContent()) === "Hello", "a second tap opens it with its words");
  await A.keyboard.press("Escape");
  await check("Escape leaves the text tool", field.waitFor({ state: "detached", timeout: T }));
  log((await textMarks(A).count()) === 1, "with the text still there");
  // A sticker: any emoji, put on the picture picked, with its corners; its X takes it off again.
  await editor.locator("[data-editor-tool=sticker]").click();
  const stickers = A.locator("[data-photo-stickers]");
  await check("the sticker sheet opens", stickers.waitFor({ timeout: T }));
  await stickers.locator("button[aria-label^='Insert ']").first().click();
  await check("the sheet closes once one is picked", stickers.waitFor({ state: "detached", timeout: T }));
  await check("the sticker is on the picture, picked", ring.waitFor({ timeout: T }));
  log((await textMarks(A).count()) === 2, "as a second thing on the picture");
  // Its corner sizes it for the whole pull, not just the first move, and its corners stay up meanwhile.
  const stuck = textMarks(A).last();
  const small = await stuck.boundingBox();
  const corner = await ring.locator("[data-resize]").boundingBox();
  await A.mouse.move(corner.x + corner.width / 2, corner.y + corner.height / 2);
  await A.mouse.down();
  for (let i = 1; i <= 8; i++) await A.mouse.move(corner.x + corner.width / 2 + i * 6, corner.y + corner.height / 2 + i * 6);
  log((await ring.count()) === 1, "its corners stay up while it is sized");
  await A.mouse.up();
  const big = await stuck.boundingBox();
  log(big.width > small.width * 1.12, `its corner grows it with the whole pull (${Math.round(small.width)} to ${Math.round(big.width)} px)`);
  await ring.getByRole("button", { name: "Remove the sticker", exact: true }).click();
  await check("its X takes it off", ring.waitFor({ state: "detached", timeout: T }));
  log((await textMarks(A).count()) === 1, "leaving the text alone");
  await A.waitForTimeout(200);
  await shot(A, "4-a-edited-desktop.png");

  // ===== 3. Send: the drawing and the text are in the photo =====
  await editor.getByLabel("Caption", { exact: true }).fill("Drawn and written");
  await editor.getByRole("button", { name: "Send photo", exact: true }).click();
  await editor.waitFor({ state: "detached", timeout: T });
  await B.goto(benChat);
  await B.locator("div[id^='m-']").filter({ hasText: "Drawn and written" }).last().waitFor({ timeout: T });
  const got = await receivedAt(B, "Drawn and written", [[0.5, 0.3], movedTo, [0.5, 0.7], oldAt, [0.9, 0.1]]);
  log(got.w === 800 && got.h === 600, "the sent photo keeps its size", `${got.w} × ${got.h}`);
  log(near(got.px[0], RED), "the sent photo has the red line", JSON.stringify(got.px[0]));
  log(near(got.px[1], GREEN), "and the green text box where it was moved", JSON.stringify(got.px[1]));
  log(near(got.px[2], GREY) && near(got.px[3], GREY) && near(got.px[4], GREY), "and nothing where the undone line, the old place of the text or the bin's text were", JSON.stringify(got.px.slice(2)));

  // ===== 4. Draw and Text on a phone, by touch =====
  const cdp = await ctxB.newCDPSession(B);
  const touch = (type, points) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points.map((p, i) => ({ x: p.x, y: p.y, id: i + 1 })) });
  await B.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(await greyPng(B, 600, 900, "grey-tall.png"));
  // A photo waits in the message box; a tap on it opens the editor.
  await B.locator("[data-tray-id] button").first().click({ timeout: 15000 });
  const phoneEditor = B.getByRole("dialog", { name: "Edit photo" });
  await phoneEditor.waitFor({ timeout: T });
  await B.locator("[data-editor-canvas]").waitFor({ timeout: T });
  await B.waitForTimeout(500);
  await shot(B, "5-b-editor-phone.png");
  await phoneEditor.getByRole("button", { name: "Draw", exact: true }).click();
  await pickColour(B, phoneEditor, 0);
  {
    const a = await spot(B, 0.2, 0.2);
    const b = await spot(B, 0.8, 0.2);
    await touch("touchStart", [a]);
    for (let i = 1; i <= 16; i++) await touch("touchMove", [{ x: a.x + ((b.x - a.x) * i) / 16, y: a.y + Math.sin(i / 3) * 2 }]);
    await touch("touchEnd", []);
  }
  log(near(await previewAt(B, 0.5, 0.2), RED), "a finger draws a red line on the phone", JSON.stringify(await previewAt(B, 0.5, 0.2)));
  await B.waitForTimeout(200);
  await shot(B, "6-b-draw-phone.png");
  await phoneEditor.getByRole("button", { name: "Done", exact: true }).click();
  await phoneEditor.getByRole("button", { name: "Add text", exact: true }).click();
  await B.locator("[data-editor-text-field]").waitFor({ timeout: T });
  await B.keyboard.type("Pinch me");
  await B.waitForTimeout(250);
  await shot(B, "7-b-text-typing-phone.png");
  await B.locator("[data-editor-typing]").getByRole("button", { name: "Done", exact: true }).click();
  const pinchMark = B.locator('[data-text-mark][aria-label="Text: Pinch me"]');
  await pinchMark.waitFor({ timeout: T });
  const p0 = await pinchMark.boundingBox();
  {
    const cx = p0.x + p0.width / 2;
    const cy = p0.y + p0.height / 2;
    await touch("touchStart", [{ x: cx - 20, y: cy }]);
    await touch("touchStart", [{ x: cx - 20, y: cy }, { x: cx + 20, y: cy + 4 }]);
    for (let i = 1; i <= 12; i++) await touch("touchMove", [{ x: cx - 20 - i * 2, y: cy }, { x: cx + 20 + i * 2, y: cy + 3 }]);
    await touch("touchEnd", []);
  }
  await B.waitForTimeout(200);
  const p1 = await pinchMark.boundingBox();
  log(p1.width > p0.width * 1.3, "pinching with two fingers makes the text larger", `${Math.round(p0.width)} → ${Math.round(p1.width)}`);
  await shot(B, "8-b-text-pinched-phone.png");
  await phoneEditor.getByRole("button", { name: "Send photo", exact: true }).click();
  await phoneEditor.waitFor({ state: "detached", timeout: T });
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  // Ada sees it, with the line in it.
  await A.goto(adaChat);
  const lastImg = A.locator("div[id^='m-'] img").last();
  await lastImg.waitFor({ timeout: T });
  await A.waitForFunction(() => {
    const imgs = [...document.querySelectorAll("div[id^='m-'] img")];
    return imgs.some((el) => el.complete && el.naturalWidth === 600);
  }, null, { timeout: T });
  const phoneGot = await A.evaluate(() => {
    const el = [...document.querySelectorAll("div[id^='m-'] img")].reverse().find((i) => i.naturalWidth === 600);
    const c = document.createElement("canvas");
    c.width = el.naturalWidth;
    c.height = el.naturalHeight;
    const x = c.getContext("2d");
    x.drawImage(el, 0, 0);
    return [...x.getImageData(Math.floor(0.5 * c.width), Math.floor(0.2 * c.height), 1, 1).data].slice(0, 3);
  });
  log(near(phoneGot, RED), "the photo sent from the phone carries the drawing", JSON.stringify(phoneGot));

  // ===== 5. Arabic: the editor mirrors =====
  // Ada's language is set to Arabic in her saved settings (the strings are looked up by place, not by their English words).
  if (DB_URL) {
    const adaId = await withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", ADA.handle))?.id);
    const setLanguage = (lang) => withDb((db) => db.run("UPDATE docs SET json = jsonb_set(json::jsonb, '{settings,language}', to_jsonb(?::text))::text WHERE user_id = ?", lang, adaId));
    await setLanguage("ar");
    await A.goto(adaChat);
    // The browser takes the saved language from the server's copy when it syncs, a moment after the page first draws.
    await A.waitForFunction(() => document.documentElement.dir === "rtl", null, { timeout: T }).catch(() => {});
    log((await A.evaluate(() => document.documentElement.dir)) === "rtl", "the page is right to left in Arabic");
    await A.locator('input[type=file][accept="image/*,video/*"]').first().setInputFiles(await greyPng(A, 800, 600, "grey-rtl.png"));
    await A.locator("[data-tray-id] button").first().click({ timeout: 15000 });
    const rtlEditor = A.locator("[role=dialog]:has([data-editor-stage])");
    await rtlEditor.waitFor({ timeout: T });
    // The bars sit in one centred column on a wide screen, so compare each button with the middle of the page.
    const middle = (await A.evaluate(() => window.innerWidth)) / 2;
    const closeBox = await rtlEditor.locator("[data-editor-tool=close]").boundingBox();
    log(closeBox.x + closeBox.width / 2 > middle, "the close button is on the right", JSON.stringify(closeBox));
    await rtlEditor.locator("[data-editor-tool=draw]").click();
    const done = await rtlEditor.locator("[data-editor-tool=done]").boundingBox();
    log(done.x + done.width / 2 < middle, "in Draw, Done is on the left", JSON.stringify(done));
    // The pen's size is in the draw dock, under the tools: its track fills from the right. The labels are in Arabic here, so the
    // slider is found by its place in the dock.
    const sizeSlider = rtlEditor.locator("input[type=range]").first();
    // Under the middle of its range, the knob stands in the right half when the track fills from the right.
    const knob = await sizeSlider.evaluate((el) => { const w = el.parentElement.getBoundingClientRect(); const k = [...el.parentElement.querySelectorAll("span")].find((x) => x.style.transform.startsWith("translate(") && x.style.width); const r = k.getBoundingClientRect(); return { low: (el.value - el.min) / (el.max - el.min) < 0.5, right: r.x + r.width / 2 > w.x + w.width / 2 }; });
    log(knob.low === knob.right, "the pen size fills from the right", JSON.stringify(knob));
    await shot(A, "9-a-draw-arabic.png");
    await A.keyboard.press("Escape");
    await rtlEditor.locator("[data-editor-tool=close]").click();
    await rtlEditor.waitFor({ state: "detached", timeout: T });
    await setLanguage("en");
  }

  log(errors.length === 0, "no page errors", errors.join(" | "));
} catch (e) {
  failures += 1;
  console.log(`FAIL ${String(e?.stack ?? e)}`);
  await shot(A, "fail-a.png");
  await shot(B, "fail-b.png");
} finally {
  await browser.close();
}

if (failures > 0) {
  console.log(`${failures} check(s) failed.`);
  process.exit(1);
}
console.log("All photo editor checks passed.");
