// Stickers, across a computer (Ada) and a phone (Ben): a built-in sticker reaching the other person as an animation with
// no tile under it, Recent, Favourites (from a chat and from the panel), making a sticker from a photo (Rounded and Cut
// out person) and sending it, the GIFs tab with its search only when the server has a GIPHY key (and Your GIFs without
// one), and sticker messages from before the animated packs still showing. Screenshots go to OUT.
//   PARLEY_URL=http://localhost:3200 CHROME_PATH=/path/to/chromium node e2e/stickers.mjs
import { chromium } from "playwright-core";
import os from "node:os";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "stickers");
fs.mkdirSync(OUT, { recursive: true });
const PHOTO = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../public/marketing/people/smiling-selfie-portrait.jpg");
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Lovelace", handle: `ada${R}`, pw: "stickers-Pass-1" };
const BEN = { name: "Ben Okafor", handle: `ben${R}`, pw: "stickers-Pass-2" };
const T = 30000;
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const check = async (label, promise, extra) => log(await promise.then(() => true, () => false), label, extra);
const shot = (page, name) => page.screenshot({ path: path.join(OUT, name) }).catch(() => {});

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

async function openChatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  await page.getByLabel("Message", { exact: true }).waitFor();
  return page.url();
}

async function sendText(page, text) {
  const box = page.getByLabel("Message", { exact: true });
  await box.fill(text);
  await box.press("Control+Enter");
}

async function openStickers(page) {
  await page.getByRole("button", { name: "Emoji and stickers", exact: true }).click();
  await page.locator("[data-emoji-panel]").waitFor({ timeout: 5000 });
  await page.getByRole("tab", { name: "Stickers", exact: true }).click();
  await page.locator("[data-section=yours]").waitFor({ timeout: 5000 });
}

// A finger held on an element, as the message list sees it: a touch pointer going down and, a moment later, up.
async function longPress(page, locator, ms = 700) {
  const box = await locator.boundingBox();
  const at = { clientX: box.x + box.width / 2, clientY: box.y + box.height / 2 };
  await locator.dispatchEvent("pointerdown", { pointerType: "touch", isPrimary: true, ...at });
  await page.waitForTimeout(ms);
  await locator.dispatchEvent("pointerup", { pointerType: "touch", isPrimary: true, ...at });
  // A real finger's lift is followed by a click, which the menu swallows (lib/swallow-click.ts) so it can't pick a row; this
  // lift has none, so the swallow waits 350 ms for one and would eat a tap made sooner.
  await page.waitForTimeout(400);
}

// True when nothing from the sticker up to its row paints a ground: no bubble colour, no gradient tile, no picture.
const bareSticker = (img) =>
  img.evaluate((el) => {
    for (let n = el; n && !n.matches("[data-bubble]"); n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.backgroundImage !== "none") return false;
      const c = s.backgroundColor;
      if (c && c !== "transparent" && !/rgba\(.*,\s*0\)$/.test(c)) return false;
    }
    return true;
  });

// The share of the maker's canvas that is see-through.
const clearShare = (page) =>
  page.locator("[data-sticker-maker] canvas[data-flight-source]").evaluate((c) => {
    const { data } = c.getContext("2d").getImageData(0, 0, c.width, c.height);
    let clear = 0;
    for (let i = 3; i < data.length; i += 4) if (data[i] < 8) clear += 1;
    return clear / (data.length / 4);
  });

// Rewrites what this browser has read for a message (IndexedDB parley-e2e, "plain"), as an old sticker would have been.
const rewriteRead = (page, id, meta) =>
  page.evaluate(
    ({ id, meta }) =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open("parley-e2e");
        req.onsuccess = () => {
          const tx = req.result.transaction("plain", "readwrite");
          const store = tx.objectStore("plain");
          const get = store.get(id);
          get.onsuccess = () => {
            if (!get.result) return reject(new Error(`nothing read for ${id}`));
            store.put({ ...get.result, meta }, id);
          };
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => reject(tx.error);
        };
        req.onerror = () => reject(req.error);
      }),
    { id, meta },
  );

// The app opens from this browser's copy of its state (lib/device-store.ts), which already holds what each message said. To
// see an old sticker as an old sticker, the copy is cleared too, so the reload reads the messages again (and their words
// from the "plain" store rewritten above).
const forgetDeviceCopy = (page) =>
  page.evaluate(
    () =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open("parley-device");
        req.onsuccess = () => {
          const db = req.result;
          const names = [...db.objectStoreNames];
          if (!names.length) return resolve(true);
          const tx = db.transaction(names, "readwrite");
          for (const name of names) tx.objectStore(name).clear();
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => reject(tx.error);
        };
        req.onerror = () => reject(req.error);
      }),
  );

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => !/Failed to fetch/.test(e.message) && errors.push(`${n}: ${e.message}`));

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await openChatWith(A, BEN);
  await openChatWith(B, ADA);
  await sendText(A, "Stickers test");
  await B.locator("[data-bubble]").filter({ hasText: "Stickers test" }).waitFor({ timeout: T });

  // ----- 1. The GIFs tab works with or without a GIPHY key -----
  const giphy = (await A.evaluate(async () => (await fetch("/api/gifs", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ list: "trending" }) })).status)) !== 404;
  await A.getByRole("button", { name: "Emoji and stickers", exact: true }).click();
  await A.locator("[data-emoji-panel]").waitFor({ timeout: 5000 });
  const tabs = (await A.locator("[data-emoji-panel]").getByRole("tab").allInnerTexts()).join(",");
  log(tabs === "Emoji,GIFs,Stickers", "the panel has Emoji, GIFs and Stickers", tabs);
  await A.getByRole("tab", { name: "GIFs", exact: true }).click();
  await A.locator("[data-gif-panel]").waitFor({ timeout: 8000 });
  if (giphy) {
    log(await A.getByLabel("Search GIFs").isVisible(), "with a GIPHY key the GIF tab has its search");
  } else {
    log((await A.getByLabel("Search GIFs").count()) === 0, "without a GIPHY key the GIF tab has no search");
    log(!(await A.locator("[data-gif-panel]").innerText()).includes("GIPHY"), "and says nothing about GIPHY");
    log(await A.locator("[data-gif-make]").isVisible(), "but has Your GIFs, with Make a GIF");
  }
  await A.getByRole("tab", { name: "Emoji", exact: true }).click();
  await A.keyboard.press("Escape");

  // ----- 2. A built-in sticker, sent from the computer, plays on the phone with no tile -----
  await openStickers(A);
  await A.waitForTimeout(600);
  await shot(A, "1-a-panel-desktop.png");
  const playingInPanel = await A.locator("[data-section=mochi] [data-sticker-id][data-playing]").count();
  log(playingInPanel > 0, "stickers in view play in the panel", `${playingInPanel} playing`);
  await A.getByRole("button", { name: "Send sticker: Laughing", exact: true }).first().click();
  await check("the panel closes once a sticker is sent", A.locator("[data-emoji-panel]").waitFor({ state: "hidden", timeout: 3000 }));
  const bSticker = B.locator('[data-sticker-message=pack] [data-sticker-id="mochi-laughing"]').last();
  await check("Ben gets the sticker", bSticker.waitFor({ timeout: T }));
  await bSticker.scrollIntoViewIfNeeded();
  await check("it plays while it's on screen", B.waitForFunction(() => {
    const el = [...document.querySelectorAll('[data-sticker-message=pack] [data-sticker-id="mochi-laughing"]')].at(-1);
    const live = el?.querySelector("canvas");
    // Drawn live over its still, at the screen's own pixels.
    return !!el && el.hasAttribute("data-playing") && el.hasAttribute("data-live") && !!live && live.width >= Math.floor(live.clientWidth * Math.min(3, devicePixelRatio));
  }, null, { timeout: 8000 }));
  // Twelve looks, each on a new frame: no two next to each other are the same picture, so it moves on every frame and not in steps.
  const moved = await bSticker.evaluate(async (el) => {
    const c = el.querySelector("canvas");
    const ctx = c.getContext("2d");
    const seen = [];
    for (let i = 0; i < 12; i++) {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => requestAnimationFrame(r))));
      const d = ctx.getImageData(0, 0, c.width, c.height).data;
      let h = 0;
      for (let k = 0; k < d.length; k += 97) h = (h * 31 + d[k]) | 0;
      seen.push(h);
    }
    return seen.filter((h, i) => i && h !== seen[i - 1]).length;
  });
  log(moved >= 10, "and it is drawn anew on each frame", `${moved} of 11`);
  log(await bareSticker(bSticker), "it stands on the chat with no bubble or tile under it");
  const box = await bSticker.boundingBox();
  log(!!box && box.width >= 130 && box.width <= 150, "it's about 140 px wide on a phone", box ? `${Math.round(box.width)} px` : "");
  const pill = B.locator("[data-bubble]").filter({ has: B.locator("[data-sticker-message=pack]") }).last().locator("[data-bare-stamp] time");
  await check("its time sits at its foot", pill.waitFor({ timeout: 3000 }));
  await shot(B, "2-b-sticker-in-chat.png");

  // ----- 3. Recent -----
  await openStickers(A);
  await check("Recent is the top row and starts with the sticker just sent", A.locator('[data-section=recent] [data-sticker="mochi-laughing"]').first().waitFor({ timeout: 3000 }));
  log((await A.locator("[data-picker-page=stickers] [data-section]").first().getAttribute("data-section")) === "recent", "Recent comes first");
  await A.getByRole("button", { name: "Send sticker: Party popper", exact: true }).first().click();
  await B.locator('[data-sticker-message=pack] [data-sticker-id="pip-partyPopper"]').waitFor({ timeout: T });
  await openStickers(A);
  const recent = await A.locator("[data-section=recent] [data-sticker]").evaluateAll((els) => els.map((e) => e.getAttribute("data-sticker")));
  log(recent[0] === "pip-partyPopper" && recent[1] === "mochi-laughing", "the newest sent goes to the front of Recent", recent.join(","));
  await A.getByLabel("Search stickers").fill("cheers");
  await check("search finds a sticker by name", A.getByRole("button", { name: "Send sticker: Cheers", exact: true }).first().waitFor({ timeout: 3000 }));
  await A.keyboard.press("Escape");
  log((await A.getByLabel("Search stickers").inputValue()) === "", "Escape clears the search first");
  log((await A.locator("[data-picker-page=stickers] [data-section]").evaluateAll((els) => els.map((e) => e.getAttribute("data-section")))).slice(-11).join(",") === "mochi,capy,pip,chai,biscuit,boo,waddle,avo,plus-ziggy,plus-bao,plus-kiko", "Parley's eight packs, then Plus's three sets last");
  await A.getByRole("toolbar", { name: "Sticker packs" }).getByRole("button", { name: "Capy", exact: true }).click();
  await A.waitForTimeout(900);
  const gap = await A.evaluate(() => {
    const section = document.querySelector("[data-section=capy]");
    const list = section?.parentElement;
    return section && list ? Math.round(section.getBoundingClientRect().top - list.getBoundingClientRect().top) : null;
  });
  log(gap !== null && Math.abs(gap) <= 2, "a pack on the bar scrolls to the top of its section", `${gap} px`);
  log((await A.getByRole("button", { name: "Capy", exact: true }).getAttribute("aria-pressed")) === "true", "and the bar marks it");
  await shot(A, "3b-a-panel-pack.png");

  // ----- 4. Favourites: from the panel (right click) and from a chat (long press on the phone) -----
  await A.locator('[data-section=pip] [data-sticker="pip-redHeart"]').click({ button: "right" });
  await A.getByRole("menuitem", { name: "Add to favourites" }).click();
  await check("a right click adds a sticker to the favourites", A.locator('[data-section=yours] [data-sticker="pip-redHeart"]').waitFor({ timeout: 3000 }));
  await check("and its menu closes", A.locator("[data-sticker-menu]").waitFor({ state: "detached", timeout: 3000 }));
  await A.keyboard.press("Escape");
  await check("Escape closes the panel", A.locator("[data-emoji-panel]").waitFor({ state: "hidden", timeout: 3000 }));

  await longPress(B, bSticker);
  // A hold picks it; the picked bar's More has its menu.
  await B.getByRole("button", { name: "More", exact: true }).last().click();
  const msgMenu = B.getByRole("menu");
  // Short menus: a sticker's own actions are folded under More.
  const moreRow = msgMenu.getByRole("menuitem", { name: "More", exact: true });
  if (await moreRow.waitFor({ timeout: 2000 }).then(() => true, () => false)) await moreRow.click();
  await msgMenu.getByRole("menuitem", { name: "Add to favourites" }).waitFor({ timeout: 5000 });
  await B.waitForTimeout(400);
  await shot(B, "3a-b-message-menu.png");
  await msgMenu.getByRole("menuitem", { name: "Add to favourites" }).click();
  await check("a long press on a sticker in a chat adds it to the favourites", B.getByText("Added to favourite stickers").waitFor({ timeout: 5000 }));
  // Enough messages to fill Ben's screen down to the message box, so something could show through.
  for (let i = 1; i <= 8; i++) await sendText(A, `Filler message ${i}, long enough to take a couple of lines on a phone screen`);
  await B.locator("[data-bubble]").filter({ hasText: "Filler message 8" }).waitFor({ timeout: T });
  await B.getByLabel("Message", { exact: true }).click();
  await openStickers(B);
  await check("it is among Your stickers", B.locator('[data-section=yours] [data-sticker="mochi-laughing"]').waitFor({ timeout: 3000 }));
  await B.waitForTimeout(600);
  await shot(B, "3-b-panel-phone.png");
  const panelBox = await B.locator("[data-emoji-panel]").boundingBox();
  log((await B.locator("[data-section=mochi] [data-sticker]").first().boundingBox()).width > 70, "four to a row on a phone");
  // Nothing of the chat shows between the panel and the message box.
  const leak = await B.evaluate(({ bottom }) => {
    const box = document.querySelector("[data-composer-dock] [data-composer-pill]")?.getBoundingClientRect();
    if (!box) return "no box";
    for (let y = Math.ceil(bottom) + 1; y < box.top; y += 2) {
      for (let x = 40; x < innerWidth - 40; x += 25) {
        const el = document.elementFromPoint(x, y);
        if (el?.closest("[data-bubble], [data-call-row]")) return `${el.tagName} at ${x},${y}`;
      }
    }
    return "";
  }, { bottom: panelBox.y + panelBox.height });
  log(leak === "", "no message shows between the panel and the message box", leak);
  const overflow = await B.evaluate(() => document.scrollingElement.scrollHeight - innerHeight);
  log(overflow <= 1, "and the surface behind it doesn't make the page scroll", `${overflow} px`);
  await B.keyboard.press("Escape").catch(() => {});

  // ----- 5. Making a sticker from a photo -----
  await openStickers(A);
  const [chooser] = await Promise.all([A.waitForEvent("filechooser", { timeout: 5000 }), A.locator("[data-sticker-create]").click()]);
  await chooser.setFiles(PHOTO);
  const maker = A.locator("[data-sticker-maker]");
  await check("the photo opens in the sticker maker", maker.waitFor({ timeout: 8000 }));
  await check("and is ready to send once the photo is read", A.waitForFunction(() => {
    const send = document.querySelector("[data-sticker-send]");
    return !!send && !send.disabled;
  }, null, { timeout: 15000 }));
  await A.waitForTimeout(500);
  const rounded = await clearShare(A);
  log(rounded > 0.08 && rounded < 0.3, "Rounded fills the frame but its corners and edge", `${Math.round(rounded * 100)}% clear`);
  await shot(A, "4-a-maker-rounded.png");
  await A.getByRole("tab", { name: "Cut out person", exact: true }).click();
  await check("Cut out finds the person", A.getByText("Finding the person…").waitFor({ state: "detached", timeout: 60000 }));
  await A.waitForTimeout(400);
  const cut = await clearShare(A);
  log((await A.getByRole("tab", { name: "Cut out person", exact: true }).getAttribute("aria-selected")) === "true" && cut > rounded + 0.1, "Cut out keeps only the person", `${Math.round(cut * 100)}% clear`);
  await shot(A, "5-a-maker-cutout.png");
  await A.getByRole("button", { name: "Make sticker", exact: true }).click();
  await check("the maker closes on Send", maker.waitFor({ state: "detached", timeout: 5000 }));
  const custom = B.locator("[data-sticker-message=custom] img").last();
  await check("Ben gets the sticker made from the photo", custom.waitFor({ timeout: T }));
  await check("it opens on Ben's phone (sealed, then decrypted there)", B.waitForFunction(() => {
    const img = [...document.querySelectorAll("[data-sticker-message=custom] img")].at(-1);
    return !!img && img.complete && img.naturalWidth === 512;
  }, null, { timeout: T }));
  log(await bareSticker(custom), "it stands on the chat with no bubble");
  await openStickers(A);
  await check("it's kept under Your stickers", A.locator('[data-section=yours] [data-sticker^="img:"]').first().waitFor({ timeout: 5000 }));
  await check("and is the newest in Recent", A.locator('[data-section=recent] [data-sticker^="img:"]').first().waitFor({ timeout: 3000 }));
  await shot(A, "6-a-panel-yours.png");
  await A.locator('[data-section=yours] [data-sticker^="img:"]').first().click();
  await check("one's own sticker sends again from the panel", B.waitForFunction(() => document.querySelectorAll("[data-sticker-message=custom] img").length >= 2, null, { timeout: T }));
  await B.waitForTimeout(800);
  await shot(B, "7-b-chat-stickers.png");
  await A.waitForTimeout(800);
  await shot(A, "8-a-chat-stickers.png");

  // ----- 6. Sticker messages from before the animated packs -----
  const ids = await B.locator("[data-sticker-message=pack]").evaluateAll((els) => els.map((e) => e.closest("[data-message]")?.getAttribute("data-message")));
  log(ids.length >= 2, "two built-in stickers to turn into old ones", ids.join(","));
  await rewriteRead(B, ids[0], { glyph: "😂", hue: 222 });
  await rewriteRead(B, ids[1], { glyph: "👻", hue: 0, motion: "float" });
  await forgetDeviceCopy(B);
  await B.reload();
  await check("an old sticker whose emoji is in a pack shows as the sticker that means the same", B.locator(`[data-message="${ids[0]}"] [data-sticker-message=pack] [data-sticker-id="mochi-laughing"]`).waitFor({ timeout: T }));
  const ghost = B.locator(`[data-message="${ids[1]}"] [data-sticker-message=glyph]`);
  await check("one whose emoji isn't shows the emoji itself", ghost.waitFor({ timeout: T }));
  log((await ghost.innerText()).includes("👻"), "the emoji is there, large");
  log(await bareSticker(ghost.locator("[role=img]")), "with no coloured tile under it");
  await ghost.scrollIntoViewIfNeeded();
  await shot(B, "9-b-old-stickers.png");

  // ----- 7. Reduced motion: the first frame only -----
  await B.emulateMedia({ reducedMotion: "reduce" });
  await B.reload();
  const still = B.locator("[data-sticker-message=pack] [data-sticker-id]").first();
  await still.waitFor({ timeout: T });
  await still.scrollIntoViewIfNeeded();
  await B.waitForTimeout(800);
  log((await still.locator("img").first().getAttribute("src"))?.includes("/stickers/still/") && (await still.getAttribute("data-playing")) === null && (await still.locator("img.stk-strip").count()) === 0, "under reduced motion a sticker shows its first frame");

  log(errors.length === 0, "no page errors", errors.join(" | "));
} catch (err) {
  failed += 1;
  console.log(`FAIL ${err.stack ?? err}`);
  await shot(A, "x-a-error.png");
  await shot(B, "x-b-error.png");
} finally {
  await browser.close();
}
console.log(failed ? `${failed} failed` : "all passed");
process.exit(failed ? 1 : 0);
