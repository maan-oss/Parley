// A group call through the media server, where each picture is sent in three sizes and each person asks for the size their
// tile draws it at. Ada and Ben are on ordinary screens and Cy on a sharp one (two device pixels per CSS pixel), all in a
// 800 by 560 window to begin with. Checked:
//   - Cy asks for a larger size than Ada for the same tiles, because her screen has twice the pixels;
//   - Ben's browser only encodes the sizes someone asks for, and turns larger ones on as Cy's window grows (a smaller window
//     asks for less again);
//   - a tile out of view gets no video at all (its bytes stop), and gets it back when it's in view again;
//   - when Cy leaves, what she was receiving no longer counts, and Ben's browser stops the sizes only she wanted.
// The picture widths are logged for information: the browser only sends a large layer once its uplink estimate covers it.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "sfu-layers");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 60000;
const ADA = { name: "Ada Layer", handle: `adal${R}`, pw: "Sfu-layer-1" };
const BEN = { name: "Ben Layer", handle: `benl${R}`, pw: "Sfu-layer-2" };
const CY = { name: "Cy Layer", handle: `cyl${R}`, pw: "Sfu-layer-3" };
const GROUP = `Layers crew ${R}`;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// Runs in every page before the app: records each peer connection the page opens, for its senders and stats.
function recordPeers() {
  window.__pcs = [];
  const Native = window.RTCPeerConnection;
  window.RTCPeerConnection = class extends Native {
    constructor(...args) {
      super(...args);
      window.__pcs.push(this);
    }
  };
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
const pages = {};
for (const who of [ADA, BEN, CY]) {
  const ctx = await browser.newContext({ viewport: { width: 800, height: 560 }, deviceScaleFactor: who === CY ? 2 : 1 });
  await ctx.addInitScript(recordPeers);
  pages[who.name.split(" ")[0]] = await ctx.newPage();
}
const A = pages.Ada;
const B = pages.Ben;
const C = pages.Cy;
const errors = [];
for (const [n, p] of Object.entries(pages)) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

// The size asks a page makes: the group call's media route (app/api/group-media) takes { op: "layer", callId, consumerId,
// layer }, or the server action (call, consumer, layer) should the route not be reached; the layer -1 for none, else 0 for the
// smallest picture to 2 for the largest. Each is recorded with when it was made and the status it came back with.
const asks = [];
function watchAsks(page, who) {
  page.on("request", (req) => {
    const route = req.url().includes("/api/group-media");
    if (req.method() !== "POST" || (!route && !req.headers()["next-action"])) return;
    let args;
    try {
      args = JSON.parse(req.postData() ?? "");
    } catch {
      return;
    }
    if (route) args = args?.op === "layer" ? [args.callId, args.consumerId, args.layer] : null;
    if (!Array.isArray(args) || args.length !== 3) return;
    const [call, consumer, layer] = args;
    if (typeof call !== "string" || typeof consumer !== "string" || ![-1, 0, 1, 2].includes(layer)) return;
    asks.push({ who, consumer, layer, at: Date.now(), req, status: null });
  });
  page.on("response", (res) => {
    const hit = asks.find((a) => a.req === res.request());
    if (hit) hit.status = res.status();
  });
}
watchAsks(A, "Ada");
watchAsks(C, "Cy");

// Which camera each person sends, and which camera each received video carries, read from the media server's replies: a
// produce reply names the producer ({ ok, id }), and a consume reply pairs each consumer id with its producer id. Matching
// the asks to these ids says whose tile each layer is for, whatever order the asks were made in.
const cameras = new Map();
const carries = new Map();
// Runs in each page before its own scripts. It wraps fetch, so each server action's request and reply text are handed to Node
// (reportAction). Playwright's response bodies can't be relied on here: Chromium often has no data for them by the time they
// are read.
const REPORT_REPLIES = `(() => {
  const fetchNow = window.fetch;
  window.fetch = function (input, init) {
    const sent = fetchNow.apply(this, arguments);
    try {
      const headers = new Headers(init?.headers ?? input?.headers ?? {});
      const url = typeof input === "string" ? input : input?.url ?? "";
      if (headers.get("next-action") || url.includes("/api/group-media")) {
        const body = typeof init?.body === "string" ? Promise.resolve(init.body) : input instanceof Request ? input.clone().text() : Promise.resolve(null);
        const copy = sent.then((res) => res.clone());
        Promise.all([body, copy])
          .then(([text, res]) => (text ? res.text().then((reply) => window.reportAction(text, reply)) : null))
          .catch(() => {});
      }
    } catch {}
    return sent;
  };
})();`;
function onReply(who, req, res) {
  let args;
  try {
    args = JSON.parse(req);
  } catch {
    return;
  }
  // Through the media route: the same steps, named.
  if (args?.op === "produce") args = [args.callId, args.track];
  else if (args?.op === "consume") args = [args.callId, args.producerIds];
  if (!Array.isArray(args)) return;
  if (args[1] === "video") {
    const id = /"ok":true,"id":"([^"]+)"/.exec(res)?.[1];
    if (id && !cameras.has(who)) cameras.set(who, id);
  } else if (Array.isArray(args[1])) {
    for (const m of res.matchAll(/"id":"([^"]+)","producerId":"([^"]+)"/g)) carries.set(`${who}:${m[1]}`, m[2]);
  }
}
async function watchMedia(page, who) {
  await page.exposeFunction("reportAction", (req, res) => onReply(who, req, res));
  await page.addInitScript(REPORT_REPLIES);
}
await Promise.all([["Ada", A], ["Ben", B], ["Cy", C]].map(([who, page]) => watchMedia(page, who)));

// The layer `viewer` last got of `name`'s camera (the last ask the server took for it), or null before any ask.
async function layerOf(viewer, name) {
  const camera = cameras.get(name);
  if (!camera) throw new Error(`no video id was captured for ${name}'s camera`);
  let layer = null;
  for (const a of asks) {
    if (a.who === viewer && a.status === 200 && carries.get(`${viewer}:${a.consumer}`) === camera) layer = a.layer;
  }
  return layer;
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
  await page.waitForURL("**/setup", { timeout: T });
  await page.getByRole("button", { name: "Skip setup", exact: true }).click();
  await page.waitForURL("**/chats", { timeout: T });
}

// Resolves once this person's picture of the named tile is really playing (a frame has arrived).
const picture = (page, who, name) =>
  page
    .waitForFunction(
      (n) => {
        const v = document.querySelector(`[data-peer="${n}"] video`);
        return !!v && v.videoWidth > 0 && !!v.srcObject;
      },
      name,
      { timeout: T },
    )
    .then(
      () => true,
      async () => {
        const tiles = await page
          .evaluate(() => Array.from(document.querySelectorAll("[data-peer]")).map((t) => t.getAttribute("data-peer")))
          .catch(() => ["unreadable"]);
        throw new Error(`${who} never saw ${name}'s picture; tiles: ${tiles.join(", ")}`);
      },
    );

const widthOf = (page, name) => page.evaluate((n) => document.querySelector(`[data-peer="${n}"] video`)?.videoWidth ?? 0, name);

// Which of Ben's three camera layers his browser is encoding right now.
const benLayers = () =>
  B.evaluate(() => {
    for (const pc of window.__pcs) {
      if (pc.connectionState === "closed") continue;
      for (const s of pc.getSenders()) {
        if (s.track?.kind !== "video") continue;
        const enc = s.getParameters().encodings ?? [];
        if (enc.length === 3) return enc.map((e) => e.active !== false);
      }
    }
    return null;
  });

// Waits until Ben's browser encodes layers 0 to `top` and no larger ones.
async function benEncodes(top) {
  const want = JSON.stringify([0, 1, 2].map((i) => i <= Math.max(0, top)));
  const deadline = Date.now() + T;
  let got = null;
  while (Date.now() < deadline) {
    got = await benLayers();
    if (JSON.stringify(got) === want) return { ok: true, got };
    await B.waitForTimeout(400);
  }
  return { ok: false, got };
}

// The bytes Cy has received of Ben's video so far.
const cyBytesOfBen = () =>
  C.evaluate(async () => {
    const track = document.querySelector('[data-peer="Ben"] video')?.srcObject?.getVideoTracks?.()[0];
    if (!track) return -1;
    let bytes = 0;
    for (const pc of window.__pcs) {
      if (pc.connectionState === "closed") continue;
      (await pc.getStats()).forEach((r) => {
        if (r.type === "inbound-rtp" && r.trackIdentifier === track.id) bytes += r.bytesReceived ?? 0;
      });
    }
    return bytes;
  });

// How many bytes of Ben's video reach Cy over three seconds.
async function cyGetsOfBen() {
  const before = await cyBytesOfBen();
  await C.waitForTimeout(3000);
  return (await cyBytesOfBen()) - before;
}

// Waits until the asks have settled (no new ones for a second and a half), so `layerOf` is what each page means.
async function settled() {
  let count = -1;
  for (let i = 0; i < 40 && count !== asks.length; i++) {
    count = asks.length;
    await C.waitForTimeout(1500);
  }
}

async function joinFromBanner(page, chatId) {
  await page.goto(`${BASE}/chats/${chatId}`);
  const banner = page.locator("button").filter({ hasText: "Group call in progress" });
  await banner.waitFor({ timeout: T });
  await banner.click();
  await page.waitForURL(/\/group-call\//, { timeout: T });
}

try {
  await Promise.all([signUp(A, ADA), signUp(B, BEN), signUp(C, CY)]);
  log(true, "three people sign up");

  await A.goto(`${BASE}/new/group`);
  for (const who of [BEN, CY]) {
    await A.getByPlaceholder("Search people").fill(who.handle);
    await A.getByText(who.name, { exact: false }).first().click();
  }
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(GROUP);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const chatId = new URL(A.url()).pathname.split("/").pop();
  // Ada isn't Ben's or Cy's contact, so the group opens on its safety card for each of them until they choose Stay.
  for (const p of [B, C]) {
    await p.goto(`${BASE}/chats/${chatId}`);
    await p.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click();
    await p.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  }

  // Ada starts a video call, Cy accepts, and Ben joins from the banner.
  await A.goto(`${BASE}/chats/${chatId}`);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Video call", exact: true }).click();
  await A.waitForURL(/\/group-call\//, { timeout: T });
  const ringCy = C.getByRole("dialog", { name: "Incoming group call" });
  await ringCy.waitFor({ timeout: T });
  await ringCy.getByRole("button", { name: "Join", exact: true }).click();
  await C.waitForURL(/\/group-call\//, { timeout: T });
  await joinFromBanner(B, chatId);
  for (const [p, n, m] of [[A, "Ada", "Ben"], [A, "Ada", "Cy"], [B, "Ben", "Ada"], [B, "Ben", "Cy"], [C, "Cy", "Ada"], [C, "Cy", "Ben"]]) await picture(p, n, m);
  log(true, "three people in a call through the media server see each other's pictures");

  // The same tile on a screen with twice the pixels needs a larger picture: Ben's camera, as Cy and as Ada see it.
  await settled();
  const adaBen = await layerOf("Ada", "Ben");
  const cyBen = await layerOf("Cy", "Ben");
  log(adaBen !== null && cyBen !== null && cyBen > adaBen, "Cy's sharper screen asks for a larger picture than Ada's for the same tile", `Ada ${adaBen}, Cy ${cyBen}`);
  const first = await benEncodes(Math.max(adaBen ?? 0, cyBen ?? 0));
  log(first.ok, "Ben's browser encodes only the sizes someone asked for", `layers on: ${JSON.stringify(first.got)}`);

  // Cy's window grows, so her tile asks for a larger picture, and Ben's browser turns the larger size on. Then the window goes
  // back to where it began, and she asks for less. Both sizes stay in the desktop grid: under 768 px wide is a phone's grid,
  // where Ben's tile spans the whole width and needs the largest picture, so a smaller phone window would not ask for less.
  await C.setViewportSize({ width: 1600, height: 1000 });
  await settled();
  const cyBig = await layerOf("Cy", "Ben");
  log(cyBig !== null && cyBen !== null && cyBig > cyBen, "a bigger window asks for a larger picture", `Cy ${cyBen} → ${cyBig}`);
  const grown = await benEncodes(Math.max(adaBen ?? 0, cyBig ?? 0));
  log(grown.ok, "Ben's browser starts encoding the larger size once Cy wants it", `layers on: ${JSON.stringify(grown.got)}`);
  const bigWidth = await widthOf(C, "Ben");
  await C.setViewportSize({ width: 800, height: 560 });
  await settled();
  const cySmall = await layerOf("Cy", "Ben");
  log(cySmall !== null && cyBig !== null && cySmall < cyBig, "a smaller window asks for a smaller picture", `Cy ${cyBig} → ${cySmall}`);
  await C.setViewportSize({ width: 1600, height: 1000 });
  await settled();

  // Ben's tile leaves Cy's view: she asks for none of his video, and it stops coming.
  const hideAt = Date.now();
  await C.evaluate(() => {
    document.querySelector('[data-peer="Ben"]').style.display = "none";
  });
  await settled();
  const hid = asks.some((a) => a.who === "Cy" && a.layer === -1 && a.at >= hideAt && a.status === 200);
  log(hid, "a tile out of view asks for no video");
  const offBytes = await cyGetsOfBen();
  log(offBytes >= 0 && offBytes < 4000, "a tile out of view receives no video", `${offBytes} bytes in 3 s`);
  // Only Ada's ask counts now: Cy's is "none".
  const adaNow = await layerOf("Ada", "Ben");
  const hidden = await benEncodes(adaNow ?? 0);
  log(hidden.ok, "Ben's browser drops the sizes only Cy wanted while his tile is out of her view", `Ada asks ${adaNow}; layers on: ${JSON.stringify(hidden.got)}`);

  // Back in view: Cy asks again, the video comes back, and Ben's browser encodes the larger size again.
  await C.evaluate(() => {
    document.querySelector('[data-peer="Ben"]').style.display = "";
  });
  await settled();
  const onBytes = await cyGetsOfBen();
  log(onBytes > 20000, "back in view, the tile's video comes back", `${onBytes} bytes in 3 s`);
  await picture(C, "Cy", "Ben");
  const cyBack = await layerOf("Cy", "Ben");
  const back = await benEncodes(Math.max((await layerOf("Ada", "Ben")) ?? 0, cyBack ?? 0));
  log(back.ok, "Ben's browser encodes the larger size again", `layers on: ${JSON.stringify(back.got)}`);

  // Cy leaves: only Ada's asks count now. Ada's tiles grow with one person fewer, so she may ask for more herself; what
  // counts is her last ask for Ben.
  await C.getByRole("button", { name: "Leave call", exact: true }).click();
  await A.locator('[data-peer="Cy"]').waitFor({ state: "detached", timeout: T });
  await settled();
  const adaTop = (await layerOf("Ada", "Ben")) ?? 0;
  const after = await benEncodes(adaTop);
  log(after.ok && adaTop < (cyBig ?? 0), "when Cy leaves, Ben's browser stops the sizes only she wanted", `Ada asks ${adaTop}; layers on: ${JSON.stringify(after.got)}`);
  await picture(A, "Ada", "Ben");
  await picture(B, "Ben", "Ada");
  log(true, "Ada and Ben still see each other", `Ben's picture on Cy's big window was ${bigWidth}px wide`);
} catch (err) {
  failed += 1;
  console.log(`FAIL stopped — ${err.message.split("\n")[0]}`);
} finally {
  if (errors.length) {
    failed += 1;
    console.log(`FAIL page errors:\n  ${errors.join("\n  ")}`);
  } else {
    console.log("PASS no page errors");
  }
  await browser.close();
  console.log(failed === 0 ? "ALL PASS" : `${failed} failed`);
  process.exit(failed === 0 ? 0 : 1);
}
