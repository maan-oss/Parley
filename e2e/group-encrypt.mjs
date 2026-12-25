// Encrypted group calls and call-link rooms. Three people (Ada, Ben, Cy) take a group video call: each person's
// microphone and camera go out encrypted, and each person decrypts everyone else's. Ben reloads mid-call and gets back in,
// then leaves, so the others change their keys. Ada makes a call link, and Ben joins her room from it. A fourth person's
// browser can't encrypt media through the media server, so her call runs in mesh mode: she and Ben connect directly.
// Throughout, no media key may appear in any request the browsers send to the server. Screenshots go to OUT.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "group-encrypt");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Enc", handle: `adae${R}`, pw: "enc-Pass-1" };
const BEN = { name: "Ben Enc", handle: `bene${R}`, pw: "enc-Pass-2" };
const CY = { name: "Cy Enc", handle: `cye${R}`, pw: "enc-Pass-3" };
const DEE = { name: "Dee Enc", handle: `deee${R}`, pw: "enc-Pass-4" };
const GROUP = `Enc crew ${R}`;
const T = 30000;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
// On a phone a call link opens in a sheet; on a computer, in the Calls page's own pane (a region named by its title).
const panel = (page, name) => page.getByRole("dialog", { name }).or(page.getByRole("region", { name }));
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH ?? "/opt/pw-browsers/chromium", args: ARGS });
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// Runs in each page before the app. It records every frame transform the page attaches, and every key the page hands to
// its frame worker, so the test can read them back.
function spyOnFrames() {
  const frames = { transforms: [], keys: [], sends: [] };
  window.__frames = frames;
  const Orig = window.RTCRtpScriptTransform;
  if (Orig) {
    const Wrapped = function (worker, options) {
      frames.transforms.push({ mode: options?.mode, kind: options?.kind ?? null, senderId: options?.senderId ?? null });
      return new Orig(worker, options);
    };
    Wrapped.prototype = Orig.prototype;
    window.RTCRtpScriptTransform = Wrapped;
  }
  const post = Worker.prototype.postMessage;
  Worker.prototype.postMessage = function (msg, ...rest) {
    if (msg && msg.raw) frames.keys.push(btoa(String.fromCharCode(...msg.raw)));
    if (msg && msg.type === "send") frames.sends.push(msg.keyId);
    return post.call(this, msg, ...rest);
  };
}

// Runs in the one page whose browser has no encrypted-frame transforms.
function withoutFrameTransforms() {
  Object.defineProperty(window, "RTCRtpScriptTransform", { value: undefined, configurable: true, writable: true });
}

const ctxs = await Promise.all([1, 2, 3, 4].map(async (i) => {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 820 } });
  await ctx.addInitScript(i === 4 ? withoutFrameTransforms : spyOnFrames);
  return ctx;
}));
const [A, B, C, D] = await Promise.all(ctxs.map((c) => c.newPage()));
const errors = [];
for (const [n, p] of [["A", A], ["B", B], ["C", C], ["D", D]]) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));
// Every request body the pages send, to check that no media key is in one.
const bodies = [];
for (const p of [A, B, C, D]) p.on("request", (req) => {
  const data = req.postData();
  if (data) bodies.push(data);
});
// Keys the pages used, gathered before each page goes somewhere new (a reload or a navigation resets the spy).
const allKeys = new Set();
async function harvest(...pages) {
  for (const p of pages) for (const k of await p.evaluate(() => window.__frames?.keys ?? [])) allKeys.add(k);
}
const spy = (page) => page.evaluate(() => window.__frames ?? { transforms: [], keys: [], sends: [] });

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

// Resolves once this person's picture for the named tile is really playing (a frame has arrived).
const picture = (page, name) =>
  page.waitForFunction(
    (n) => {
      const v = document.querySelector(`[data-peer="${n}"] video`);
      return !!v && v.videoWidth > 0 && !!v.srcObject;
    },
    name,
    { timeout: T },
  );

// Whether the picture is still moving: frames keep being decoded, not just one having arrived. Frames that can't be
// decrypted never reach the screen, so a stalled count means the keys have gone wrong.
async function moving(page, name) {
  const count = () =>
    page.evaluate((n) => {
      const v = document.querySelector(`[data-peer="${n}"] video`);
      return v?.getVideoPlaybackQuality?.().totalVideoFrames ?? 0;
    }, name);
  const first = await count();
  await page.waitForTimeout(1500);
  return (await count()) > first;
}

const encrypting = (s, kind) => s.transforms.filter((t) => t.mode === "encrypt" && (kind === undefined || t.kind === kind));
const decrypting = (s) => s.transforms.filter((t) => t.mode === "decrypt");

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CY);

  // Ada makes a group with Ben and Cy.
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

  // Ada isn't Ben's contact, so the group stays quiet for him (no ring) until he chooses Stay on its safety card.
  await B.goto(`${BASE}/chats/${chatId}`);
  await B.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click();
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T });

  // Ada starts a video call, Ben accepts, and Cy joins from the banner.
  await A.goto(`${BASE}/chats/${chatId}`);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Video call", exact: true }).click();
  await A.waitForURL(/\/group-call\//, { timeout: T });
  const ring = B.getByRole("dialog", { name: "Incoming group call" });
  await ring.waitFor({ timeout: T });
  await ring.getByRole("button", { name: "Join", exact: true }).click();
  await B.waitForURL(/\/group-call\//, { timeout: T });
  await picture(A, "Ben");
  await picture(B, "Ada");
  await C.goto(`${BASE}/chats/${chatId}`);
  // Ada isn't Cy's contact, so the group opens on its safety card for him until he chooses Stay.
  await C.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click();
  const banner = C.locator("button").filter({ hasText: "Group call in progress" });
  await banner.waitFor({ timeout: T });
  await banner.click();
  await C.waitForURL(/\/group-call\//, { timeout: T });
  await picture(A, "Cy");
  await picture(B, "Cy");
  await picture(C, "Ada");
  await picture(C, "Ben");
  log(true, "three people in an encrypted group call see and hear each other");
  await A.waitForTimeout(800);
  await A.screenshot({ path: path.join(OUT, "1-encrypted-group.png") });

  // Every person's own media is encrypted as it leaves, and each person decrypts the others' as they arrive.
  const sA = await spy(A);
  const sB = await spy(B);
  const sC = await spy(C);
  const everyoneEncrypts = [sA, sB, sC].every((s) => encrypting(s, "audio").length > 0 && encrypting(s, "video").length > 0);
  log(everyoneEncrypts, "each person's microphone and camera are encrypted before they're sent");
  const everyoneDecrypts = [sA, sB, sC].every((s) => decrypting(s).length >= 2);
  log(everyoneDecrypts, "each person decrypts everyone else's media as it arrives", `${[sA, sB, sC].map((s) => decrypting(s).length).join(", ")} decrypt transforms`);

  // Ben reloads mid-call. He gets back in, and the others' keys reach him again.
  await harvest(B);
  await B.reload();
  await B.locator('[data-peer="Ada"]').waitFor({ timeout: T });
  await picture(A, "Ben");
  await picture(C, "Ben");
  await picture(B, "Ada");
  await picture(B, "Cy");
  log(true, "Ben reloads mid-call and gets back in, and his picture and sound come through decrypted");

  // Ben leaves. The others change their keys, and they keep seeing each other.
  const lastA = (await spy(A)).sends.at(-1);
  const lastC = (await spy(C)).sends.at(-1);
  await B.getByRole("button", { name: "Leave call", exact: true }).click();
  await A.locator('[data-peer="Ben"]').waitFor({ state: "detached", timeout: T });
  await C.locator('[data-peer="Ben"]').waitFor({ state: "detached", timeout: T });
  await A.waitForTimeout(800);
  const newA = (await spy(A)).sends.at(-1);
  const newC = (await spy(C)).sends.at(-1);
  log(newA !== undefined && newA !== lastA, "when Ben leaves, Ada's key changes", `key ${lastA} → ${newA}`);
  log(newC !== undefined && newC !== lastC, "when Ben leaves, Cy's key changes", `key ${lastC} → ${newC}`);
  log(await moving(A, "Cy"), "Ada's picture of Cy keeps moving after the key changes");
  log(await moving(C, "Ada"), "Cy's picture of Ada keeps moving after the key changes");

  // Cy leaves. Ada is alone, so the call ends for her.
  await harvest(A, C);
  await C.getByRole("button", { name: "Leave call", exact: true }).click();
  await A.getByRole("button", { name: "Done", exact: true }).waitFor({ timeout: T });
  log(true, "the group call ends for Ada once she's the only one left");

  // Ada makes a call link and joins its room. Ben opens the link and joins.
  await harvest(A);
  await A.goto(`${BASE}/calls`);
  await A.getByRole("button", { name: "Call log options", exact: true }).first().click();
    await A.getByRole("menuitem", { name: "New call link" }).click();
  const sheet = panel(A, "New call link");
  await sheet.waitFor({ timeout: T });
  await sheet.getByRole("button", { name: "Create link", exact: true }).click();
  const field = A.locator("[data-share-url]");
  await field.waitFor({ timeout: T });
  const url = await field.getAttribute("data-share-url");
  await A.keyboard.press("Escape");
  await sheet.waitFor({ state: "detached", timeout: T });
  const entry = A.getByRole("button", { name: /^Call link, works until/ });
  await entry.waitFor({ timeout: T });
  await entry.click();
  await panel(A, "Video call link").getByRole("button", { name: "Join call", exact: true }).click();
  await A.waitForURL(/\/call-room\/cl_/, { timeout: T });
  await A.getByText("Waiting for others to join", { exact: true }).first().waitFor({ timeout: T });

  await harvest(B);
  await B.goto(url);
  await B.getByRole("heading", { name: `${ADA.name}’s call` }).waitFor({ timeout: T });
  await B.getByRole("button", { name: "Join call", exact: true }).click();
  await B.waitForURL(/\/call-room\/cl_/, { timeout: T });
  await B.locator('[data-peer="Ada"]').waitFor({ timeout: T });
  await A.locator('[data-peer="Ben"]').waitFor({ timeout: T });
  await picture(A, "Ben");
  await picture(B, "Ada");
  log(await moving(A, "Ben") && (await moving(B, "Ada")), "in a call link's room, Ada and Ben's pictures come through decrypted");
  const linkA = await spy(A);
  const linkB = await spy(B);
  log(encrypting(linkA, "video").length > 0 && encrypting(linkB, "audio").length > 0 && decrypting(linkA).length >= 1 && decrypting(linkB).length >= 1, "the link's room encrypts and decrypts media the same way");
  await A.waitForTimeout(600);
  await A.screenshot({ path: path.join(OUT, "2-link-room.png") });

  // Ben leaves the room, and Ada leaves.
  await B.getByRole("button", { name: "Leave call", exact: true }).click();
  await A.locator('[data-peer="Ben"]').waitFor({ state: "detached", timeout: T });
  await A.getByRole("button", { name: "Leave call", exact: true }).click();

  // Dee's browser can't encrypt media through the media server. Her call still starts, in mesh mode: Ben is rung, joins,
  // and the two of them connect directly, with no media key involved.
  await signUp(D, DEE);
  await D.goto(`${BASE}/new/group`);
  await D.getByPlaceholder("Search people").fill(BEN.handle);
  await D.getByText(BEN.name, { exact: false }).first().click();
  await D.getByRole("button", { name: "Next", exact: true }).click();
  await D.getByPlaceholder("Group name").fill(`Dee ${R}`);
  await D.getByRole("button", { name: "Create group" }).click();
  await D.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const deeChat = new URL(D.url()).pathname.split("/").pop();
  await B.goto(`${BASE}/chats/${deeChat}`);
  await B.locator("[data-safety-card]").getByRole("button", { name: "Stay", exact: true }).click();
  await B.getByLabel("Message", { exact: true }).waitFor({ timeout: T });
  await D.goto(`${BASE}/chats/${deeChat}`);
  await D.getByRole("button", { name: "Call", exact: true }).click();
  await D.getByRole("menuitem", { name: "Video call", exact: true }).click();
  await D.waitForURL(/\/group-call\//, { timeout: T });
  const ringBen = B.getByRole("dialog", { name: "Incoming group call" });
  await ringBen.waitFor({ timeout: T });
  await ringBen.getByRole("button", { name: "Join", exact: true }).click();
  await B.waitForURL(/\/group-call\//, { timeout: T });
  await picture(D, "Ben");
  await picture(B, "Dee");
  log(true, "a browser that can't encrypt media still starts a call: it rings Ben, and their pictures come through in mesh mode");
  await D.waitForTimeout(400);
  await D.screenshot({ path: path.join(OUT, "3-mesh-call.png") });

  // No media key was in any request the browsers sent.
  await harvest(A, B, C, D);
  const leaked = [...allKeys].filter((k) => bodies.some((b) => b.includes(k) || b.includes(encodeURIComponent(k))));
  log(allKeys.size > 0 && leaked.length === 0, "no media key is in any request the browsers sent to the server", `${allKeys.size} keys checked against ${bodies.length} requests`);
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  for (const [n, p] of [["a", A], ["b", B], ["c", C], ["d", D]]) await p.screenshot({ path: path.join(OUT, `fail-${n}.png`) }).catch(() => {});
} finally {
  log(errors.length === 0, "no page errors", errors.slice(0, 6).join(" | "));
  await browser.close();
  if (failed) process.exitCode = 1;
}
