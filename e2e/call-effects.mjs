// Video call effects. Ada video-calls Ben and opens the effects tray from the wand chip. Its tabs: Background, Appearance
// and Filters. Checked from Ben's side, on the picture he actually receives:
// - Filters → Mono takes the colour out of Ada's picture.
// - Background → Blur softens it; "Your photo" adds a picture from a file, which then fills the frame behind her (there's
//   no person in her test camera, so it fills all of it) and is kept on her device.
// - Appearance → Touch up, Studio light and Center me switch on and off and are kept; Low light brightens a dark room.
// - Remove all effects turns everything off and gives Ben the plain picture back; with Allow camera effects off
//   (Settings → Privacy) the chip is gone.
// Ada's camera is a test pattern drawn on a canvas (colourful tiles with a moving square), so colour, sharpness and
// brightness can be measured; the room can be darkened for Low light. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "call-effects");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Fx", handle: `adafx${R}`, pw: "effects-Pass-1" };
const BEN = { name: "Ben Fx", handle: `benfx${R}`, pw: "effects-Pass-2" };
const T = 30000;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required", "--enable-unsafe-swiftshader"];
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
async function check(label, fn) {
  try {
    const extra = await fn();
    log(true, label, typeof extra === "string" ? extra : "");
  } catch (err) {
    log(false, label, err.message.split("\n")[0]);
  }
}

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
  await page.waitForURL("**/setup**", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// Ada's camera: a canvas of colourful tiles with a white square moving over them, 640 by 360 at 24 frames a second.
// window.__room.level dims it (1 is a lit room). Every camera the page asks for is this one; sound stays the fake device's.
const TEST_CAMERA = () => {
  window.__room = { level: 1 };
  const real = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  navigator.mediaDevices.getUserMedia = async (constraints = {}) => {
    if (!constraints.video) return real(constraints);
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 360;
    const g = c.getContext("2d");
    const hues = [8, 32, 55, 140, 190, 215, 265, 320];
    let frame = 0;
    const draw = () => {
      frame++;
      const l = window.__room.level;
      for (let y = 0; y < 9; y++) {
        for (let x = 0; x < 16; x++) {
          g.fillStyle = `hsl(${hues[(x + y * 3) % hues.length]} 70% ${Math.round(50 * l)}%)`;
          g.fillRect(x * 40, y * 40, 40, 40);
        }
      }
      g.fillStyle = `hsl(0 0% ${Math.round(95 * l)}%)`;
      g.fillRect(80 + ((frame * 4) % 440), 140, 60, 60);
    };
    draw();
    setInterval(draw, 1000 / 24);
    const stream = c.captureStream(24);
    if (constraints.audio) for (const t of (await real({ audio: constraints.audio })).getAudioTracks()) stream.addTrack(t);
    return stream;
  };
};

// What Ben's picture of Ada is like: average red, green and blue, how colourful it is (the average spread between a
// pixel's channels, 0 for black and white), its brightness and its detail (the root mean square step between
// neighbouring pixels: a blur spreads each edge over more pixels, which lowers it). Read from the other person's playing picture (data-call-picture).
const look = (page) =>
  page.evaluate(() => {
    const v = [...document.querySelectorAll("video")].find((x) => x.hasAttribute("data-call-picture") && x.videoWidth > 0);
    if (!v) return null;
    const w = 160;
    const h = 90;
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(v, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data;
    let r = 0;
    let gr = 0;
    let b = 0;
    let spread = 0;
    let step = 0;
    const lum = (i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        r += d[i];
        gr += d[i + 1];
        b += d[i + 2];
        spread += Math.max(d[i], d[i + 1], d[i + 2]) - Math.min(d[i], d[i + 1], d[i + 2]);
        if (x + 1 < w) step += (lum(i + 4) - lum(i)) ** 2;
        if (y + 1 < h) step += (lum(i + w * 4) - lum(i)) ** 2;
      }
    }
    const n = w * h;
    return { r: r / n, g: gr / n, b: b / n, colour: spread / n, light: (0.299 * r + 0.587 * gr + 0.114 * b) / n, detail: Math.sqrt(step / n) };
  });

// Waits until Ben's picture passes the test, reading it a few times a second.
async function lookUntil(page, test, what) {
  const until = Date.now() + T;
  let last = null;
  while (Date.now() < until) {
    last = await look(page);
    if (last && test(last)) return last;
    await page.waitForTimeout(300);
  }
  const f = (k) => (last ? last[k].toFixed(1) : "-");
  throw new Error(`${what} (colour ${f("colour")}, light ${f("light")}, detail ${f("detail")}, rgb ${f("r")}/${f("g")}/${f("b")})`);
}

// The choice Ada's browser keeps for the next call.
const kept = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("parley:call-effects") ?? "{}"));

const ctxA = await browser.newContext({ viewport: { width: 1280, height: 820 } });
const ctxB = await browser.newContext({ viewport: { width: 1100, height: 760 } });
await ctxA.addInitScript(TEST_CAMERA);
const [A, B] = await Promise.all([ctxA.newPage(), ctxB.newPage()]);
const errors = [];
for (const [n, p] of [["A", A], ["B", B]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
const shot = (page, name) => page.screenshot({ path: path.join(OUT, `${name}.png`) });

try {
  await Promise.all([signUp(A, ADA), signUp(B, BEN)]);
  await A.goto(`${BASE}/new/chat`);
  await A.getByPlaceholder("Name or username").fill(BEN.handle);
  await A.locator(`button:has-text("${BEN.name}")`).first().click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });

  // A video call, answered.
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Video call", exact: true }).click();
  await A.waitForURL(/\/call\//, { timeout: T });
  const ring = B.getByRole("dialog", { name: "Incoming call" });
  await ring.waitFor({ timeout: T });
  await ring.getByRole("button", { name: "Accept", exact: true }).click();
  await B.waitForURL(/\/call\//, { timeout: T });
  let plain = null;
  await check("Ben sees Ada's camera, sharp and in colour", async () => {
    plain = await lookUntil(B, (l) => l.colour > 40 && l.detail > 6, "Ada's picture never showed");
    return `colour ${plain.colour.toFixed(1)}, detail ${plain.detail.toFixed(1)}`;
  });

  // The wand chip opens the tray: Ada's own picture large, the tabs, and Background first (nothing is picked yet).
  const tray = A.getByRole("dialog", { name: "Effects" });
  await check("the Effects chip opens the tray on Background, with Appearance and Filters beside it", async () => {
    await A.mouse.move(400, 300);
    await A.getByRole("button", { name: "Effects", exact: true }).click();
    await tray.waitFor({ timeout: T });
    for (const name of ["Background", "Appearance", "Filters"]) await tray.getByRole("tab", { name, exact: true }).waitFor({ timeout: T });
    if ((await tray.getByRole("tab", { name: "Background", exact: true }).getAttribute("aria-selected")) !== "true") throw new Error("not on Background");
    for (const name of ["None", "Slight blur", "Blur", "Bookshelf", "Plants", "Plain wall", "Studio", "Home office", "Office", "Library", "Café", "Garden", "Loft"]) {
      await tray.getByRole("radio", { name, exact: true }).waitFor({ timeout: T });
    }
    await tray.getByRole("button", { name: "Your photo", exact: true }).waitFor({ timeout: T });
    await A.waitForTimeout(400);
    await shot(A, "1-tray-background");
  });

  await check("Filters → Mono takes the colour out of Ben's picture of Ada", async () => {
    await tray.getByRole("tab", { name: "Filters", exact: true }).click();
    for (const name of ["None", "Warm", "Cool", "Bright", "Soft", "Vivid", "Matte", "Mono"]) await tray.getByRole("radio", { name, exact: true }).waitFor({ timeout: T });
    await tray.getByRole("radio", { name: "Mono", exact: true }).click();
    const after = await lookUntil(B, (l) => l.colour < Math.max(4, plain.colour * 0.15), "the picture kept its colour");
    await A.waitForTimeout(300);
    await shot(A, "2-filters-mono");
    await shot(B, "3-ben-sees-mono");
    await tray.getByRole("radio", { name: "None", exact: true }).click();
    await lookUntil(B, (l) => l.colour > plain.colour * 0.6, "the colour didn't come back with None");
    return `colour ${after.colour.toFixed(1)}`;
  });

  await check("Background → Blur softens Ben's picture of Ada", async () => {
    await tray.getByRole("tab", { name: "Background", exact: true }).click();
    await tray.getByRole("radio", { name: "Blur", exact: true }).click();
    if ((await tray.getByRole("radio", { name: "Blur", exact: true }).getAttribute("aria-checked")) !== "true") throw new Error("Blur isn't picked");
    const after = await lookUntil(B, (l) => l.detail < plain.detail * 0.5, "the picture stayed sharp").finally(async () => {
      await shot(A, "4-blur");
      await shot(B, "5-ben-sees-blur");
    });
    return `detail ${plain.detail.toFixed(1)} → ${after.detail.toFixed(1)}`;
  });

  await check("Your photo: a picture from a file goes behind Ada, and is kept on her device", async () => {
    // A magenta picture with a darker band, made in the page and handed to the file picker.
    const png = await A.evaluate(() => {
      const c = document.createElement("canvas");
      c.width = 900;
      c.height = 600;
      const g = c.getContext("2d");
      g.fillStyle = "#d0308a";
      g.fillRect(0, 0, 900, 600);
      g.fillStyle = "#a02068";
      g.fillRect(0, 420, 900, 180);
      return c.toDataURL("image/png").split(",")[1];
    });
    await tray.getByLabel("Your photo", { exact: true }).setInputFiles({ name: "magenta.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
    const own = tray.getByRole("radio", { name: "Photo", exact: true });
    await own.waitFor({ timeout: T });
    if ((await own.getAttribute("aria-checked")) !== "true") throw new Error("the photo isn't picked");
    await tray.getByRole("button", { name: "Remove this photo", exact: true }).waitFor({ timeout: T });
    const choice = await kept(A);
    if (choice.background !== "custom" || typeof choice.customId !== "string") throw new Error(`kept ${JSON.stringify(choice)}`);
    const stored = await A.evaluate(
      () =>
        new Promise((resolve) => {
          const req = indexedDB.open("parley-call-backgrounds");
          req.onsuccess = () => {
            const all = req.result.transaction("photos").objectStore("photos").getAll();
            all.onsuccess = () => resolve(all.result.length);
            all.onerror = () => resolve(-1);
          };
          req.onerror = () => resolve(-1);
        }),
    );
    if (stored !== 1) throw new Error(`${stored} photos stored`);
    const after = await lookUntil(B, (l) => l.r > l.g + 60 && l.b > l.g + 25, "Ben doesn't see the photo");
    await A.waitForTimeout(300);
    await shot(A, "6-your-photo");
    await shot(B, "7-ben-sees-your-photo");
    return `rgb ${after.r.toFixed(0)}/${after.g.toFixed(0)}/${after.b.toFixed(0)}`;
  });

  await check("Appearance: Touch up, Studio light and Center me switch on and are kept", async () => {
    await tray.getByRole("tab", { name: "Appearance", exact: true }).click();
    const touch = tray.getByRole("radiogroup", { name: "Touch up", exact: true });
    await touch.getByRole("radio", { name: "Subtle", exact: true }).click();
    if ((await touch.getByRole("radio", { name: "Subtle", exact: true }).getAttribute("aria-checked")) !== "true") throw new Error("Subtle isn't picked");
    await touch.getByRole("radio", { name: "Smooth", exact: true }).click();
    for (const name of ["Studio light", "Center me"]) {
      const b = tray.getByRole("button", { name, exact: true });
      if ((await b.getAttribute("aria-pressed")) !== "false") throw new Error(`${name} was already on`);
      await b.click();
      if ((await b.getAttribute("aria-pressed")) !== "true") throw new Error(`${name} didn't turn on`);
    }
    const choice = await kept(A);
    if (choice.touchUp !== "smooth" || choice.studioLight !== true || choice.framing !== true) throw new Error(`kept ${JSON.stringify(choice)}`);
    await A.waitForTimeout(800);
    await shot(A, "8-appearance");
  });

  await check("Appearance → Low light brightens Ben's picture of Ada in a dark room", async () => {
    // Back to Ada's own room for this one: no background, nothing else on.
    await tray.getByRole("button", { name: "Remove all effects", exact: true }).click();
    await A.evaluate(() => {
      window.__room.level = 0.3;
    });
    const dark = await lookUntil(B, (l) => l.light < plain.light * 0.45 && l.colour > 8, "the room didn't go dark");
    await tray.getByRole("button", { name: "Low light", exact: true }).click();
    const lifted = await lookUntil(B, (l) => l.light > dark.light * 1.3, "Low light didn't brighten the picture");
    await A.waitForTimeout(300);
    await shot(A, "9-low-light");
    await shot(B, "10-ben-sees-low-light");
    return `light ${dark.light.toFixed(1)} → ${lifted.light.toFixed(1)}`;
  });

  await check("Remove all effects turns everything off and gives Ben the plain picture back", async () => {
    await tray.getByRole("button", { name: "Remove all effects", exact: true }).click();
    const choice = await kept(A);
    const off = choice.filter === "none" && choice.background === "none" && choice.touchUp === "off" && !choice.lowLight && !choice.studioLight && !choice.framing;
    if (!off) throw new Error(`kept ${JSON.stringify(choice)}`);
    if ((await tray.getByRole("button", { name: "Low light", exact: true }).getAttribute("aria-pressed")) !== "false") throw new Error("Low light still on");
    const back = await lookUntil(B, (l) => l.light < plain.light * 0.45 && l.detail > plain.detail * 0.15, "the picture didn't go back to the plain dark room");
    await A.evaluate(() => {
      window.__room.level = 1;
    });
    await lookUntil(B, (l) => l.colour > plain.colour * 0.6 && l.detail > plain.detail * 0.6, "the plain picture didn't come back");
    if (!(await tray.getByRole("button", { name: "Remove all effects", exact: true }).isDisabled())) throw new Error("Remove all effects is still on offer");
    return `light ${back.light.toFixed(1)}`;
  });

  await check("Done closes the tray, and the call goes on", async () => {
    await tray.getByRole("button", { name: "Done", exact: true }).click();
    await tray.waitFor({ state: "detached", timeout: T });
    await A.getByRole("button", { name: "End call", exact: true }).waitFor({ timeout: T });
  });

  // Allow camera effects off: no effects on the camera, and the chip goes, in the call too.
  await check("with Allow camera effects off, Ben gets the plain camera and the Effects chip is gone", async () => {
    await A.mouse.move(400, 300);
    await A.getByRole("button", { name: "Effects", exact: true }).click();
    await tray.waitFor({ timeout: T });
    await tray.getByRole("tab", { name: "Filters", exact: true }).click();
    await tray.getByRole("radio", { name: "Mono", exact: true }).click();
    await lookUntil(B, (l) => l.colour < Math.max(4, plain.colour * 0.15), "Mono didn't take");
    await tray.getByRole("button", { name: "Done", exact: true }).click();
    const settings = await ctxA.newPage();
    await settings.goto(`${BASE}/settings/privacy`);
    const toggle = settings.getByRole("switch", { name: "Allow camera effects", exact: true });
    await toggle.click();
    if ((await toggle.getAttribute("aria-checked")) !== "false") throw new Error("the switch didn't turn off");
    // The change is saved before the tab closes.
    await settings.waitForLoadState("networkidle").catch(() => {});
    await settings.waitForTimeout(1500);
    await settings.close();
    await lookUntil(B, (l) => l.colour > plain.colour * 0.6, "Ben still gets the Mono picture");
    await A.mouse.move(420, 320);
    await A.getByRole("button", { name: "Effects", exact: true }).waitFor({ state: "detached", timeout: T });
  });
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
} finally {
  for (const [n, p] of [["a", A], ["b", B]]) await p.screenshot({ path: path.join(OUT, `end-${n}.png`) }).catch(() => {});
  if (errors.length) console.log("page errors:", errors.slice(0, 6).join(" | "));
  await browser.close();
  if (failed) process.exitCode = 1;
}
