// Calls that keep going in the Android app (lib/native/call-service.ts, components/parley/call-native.ts). Ada and Ben both
// run "the Android app": each page has a stand-in for the Capacitor bridge that records what the web app asks of the
// ParleyCall plugin and can send the plugin's events back, as ParleyCallService.java would. Checked:
//  - Ada's voice call to Ben starts the service as it rings (no clock yet), and it's updated once Ben answers (the clock,
//    "Ongoing voice call", Mute and Unmute in the person's language).
//  - Muting on the call screen updates it; Mute and Unmute from the notification act on the call.
//  - A phone call on the mobile network ("hold") puts the call on hold: "On hold" on Ada's screen and in her notification,
//    and Ben sees her muted; it comes back afterwards.
//  - A tap on the notification ("open") goes back to the call screen from elsewhere in the app.
//  - Hang up from the notification ends the call for both, and both services stop.
//  - The full-screen ring's Accept ("answer", for the ring's tag) answers that call in Ben's app by itself, and its Decline
//    turns the next one down, and the phone is told to let go of that ring ("dismiss").
//  - The phone's call system: the call goes to it dialing, with its ring's tag once it has one, then active, with the
//    server's switch; and the speaker key follows the phone moving the sound itself (ParleyAudio's "route").
//  - A video call starts the service with the camera; picture in picture gets the shape of the other person's picture,
//    the call's picture alone covers the app while the phone has it small ("pip"), and the call's Picture in picture asks
//    the phone for it; ending it on the call screen stops the service.
//  - A group call: the service shows the group, Ben joins from the ring's Accept, the notification's hold and Hang up act on
//    the group call.
//  - A call from a browser (no bridge) works as before, and the Android side runs it in its service.
// Screenshots go to OUT. Needs PARLEY_URL only.
import { chromium } from "playwright-core";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "native-calls");
fs.mkdirSync(OUT, { recursive: true });
const R = Date.now().toString(36).slice(-5);
const T = 45000;
const ADA = { name: "Ada Native", handle: `adanat${R}`, pw: "native-Pass-1" };
const BEN = { name: "Ben Native", handle: `bennat${R}`, pw: "native-Pass-2" };
const CY = { name: "Cy Browser", handle: `cynat${R}`, pw: "native-Pass-3" };
const GROUP = `Native ${R}`;
const ARGS = ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) {
    failed += 1;
    process.exitCode = 1;
  }
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};
const pages = {};
let shots = 0;
// A step that must happen in time: PASS, or FAIL with the reason and a picture of every screen; the run goes on.
const check = async (label, work) => {
  try {
    const extra = await work();
    log(true, label, typeof extra === "string" ? extra : "");
    return true;
  } catch (err) {
    log(false, label, err.message.split("\n")[0]);
    shots += 1;
    for (const [n, p] of Object.entries(pages)) await p.screenshot({ path: path.join(OUT, `fail-${shots}-${n}.png`) }).catch(() => {});
    return false;
  }
};

// The Android app's bridge, as Capacitor's native side puts it on the page (see native-push.mjs). ParleyCall's and
// ParleyAudio's calls are recorded in window.__native; window.__emit sends a plugin event to the page's listeners. The
// event stream is watched for rings, so the test knows each ring's tag as the push would carry it.
function androidShell() {
  window.androidBridge = {};
  const listeners = {};
  const calls = [];
  window.__native = calls;
  window.__rings = [];
  const methods = (list) => [["addListener", "callback"], ["removeListener", "promise"], ["removeAllListeners", "promise"], ...list].map(([name, rtype]) => ({ name, rtype }));
  window.Capacitor = {
    isNativePlatform: () => true,
    getPlatform: () => "android",
    Plugins: {},
    PluginHeaders: [
      { name: "ParleyCall", methods: methods([["start", "promise"], ["update", "promise"], ["stop", "promise"], ["pip", "promise"], ["dismiss", "promise"]]) },
      { name: "ParleyAudio", methods: methods([["setRoute", "promise"], ["reset", "promise"]]) },
      { name: "PushNotifications", methods: methods([["requestPermissions", "promise"], ["register", "promise"]]) },
      { name: "ParleyFiles", methods: methods([["listPending", "promise"]]) },
    ],
    nativeCallback(plugin, method, options, callback) {
      if (method !== "addListener") return undefined;
      (listeners[`${plugin}:${options.eventName}`] ??= []).push(callback);
      return `cb-${Math.random().toString(36).slice(2)}`;
    },
    nativePromise(plugin, method, options) {
      if (plugin === "ParleyCall" || plugin === "ParleyAudio") calls.push({ plugin, method, options: JSON.parse(JSON.stringify(options ?? {})), at: Date.now() });
      if (plugin === "ParleyCall" && method === "start") return Promise.resolve({ started: true });
      if (plugin === "ParleyAudio" && method === "setRoute") return Promise.resolve({ speaker: !!options?.speaker, headset: false });
      if (plugin === "PushNotifications" && method === "requestPermissions") return Promise.resolve({ receive: "denied" });
      if (plugin === "ParleyFiles" && method === "listPending") return Promise.resolve({ files: [] });
      return Promise.resolve();
    },
  };
  window.__emit = (plugin, event, data) => {
    for (const cb of listeners[`${plugin}:${event}`] ?? []) cb(data ?? {});
    return (listeners[`${plugin}:${event}`] ?? []).length;
  };
  const Source = window.EventSource;
  window.EventSource = class extends Source {
    constructor(...args) {
      super(...args);
      this.addEventListener("message", (e) => {
        try {
          const ev = JSON.parse(e.data);
          if (ev.type === "call" && ev.event?.kind === "ring") window.__rings.push(`call-${ev.event.callId}`);
        } catch {
          // Not an event of ours.
        }
      });
    }
  };
}

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/opt/pw-browsers/chromium", args: ARGS });
const errors = [];
// Ada and Ben are on phones (the Android app); Cy is on a computer. DESKTOP=1 puts Ada and Ben on computers too.
const PHONE = process.env.DESKTOP ? { viewport: { width: 1280, height: 820 } } : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const ctxA = await browser.newContext(PHONE);
const ctxB = await browser.newContext(PHONE);
const ctxC = await browser.newContext({ viewport: { width: 1280, height: 820 } });
await ctxA.addInitScript(androidShell);
await ctxB.addInitScript(androidShell);
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const C = await ctxC.newPage();
Object.assign(pages, { ada: A, ben: B, cy: C });
for (const [n, p] of Object.entries(pages)) p.on("pageerror", (e) => errors.push(`${n}: ${e.message}`));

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

async function chatWith(page, who) {
  await page.goto(`${BASE}/new/chat`);
  await page.getByPlaceholder("Name or username").fill(who.handle);
  await page.locator(`button:has-text("${who.name}")`).first().click();
  await page.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  return page.url().match(/\/chats\/([^/?]+)/)[1];
}

// The ParleyCall plugin's calls on a page, from `from` on.
const service = async (page, from = 0) => (await page.evaluate(() => window.__native.filter((c) => c.plugin === "ParleyCall"))).slice(from);
const mark = async (page) => (await service(page)).length;
// Waits for a ParleyCall call that matches, and returns it.
async function serviceCall(page, label, match, from = 0, timeout = T) {
  const until = Date.now() + timeout;
  for (;;) {
    const calls = await service(page, from);
    const hit = calls.find(match);
    if (hit) return hit;
    if (Date.now() > until) throw new Error(`no ParleyCall ${label}; saw ${calls.map((c) => `${c.method}(${c.options.status ?? ""}${c.options.muted ? ",muted" : ""}${c.options.held ? ",held" : ""})`).join(" ") || "nothing"}`);
    await page.waitForTimeout(150);
  }
}
const emit = (page, event, data) => page.evaluate(([e, d]) => window.__emit("ParleyCall", e, d), [event, data]);
const shot = async (page, name) => {
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
};

try {
  await signUp(A, ADA);
  await signUp(B, BEN);
  await signUp(C, CY);
  const chatId = await chatWith(A, BEN);

  // ----- A voice call -----
  await A.goto(`${BASE}/chats/${chatId}`);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Voice call", exact: true }).click({ timeout: T });
  await A.waitForURL(/\/call\//, { timeout: T });
  await check("Placing a voice call starts the call's service, ringing, with no clock and the notification's words", async () => {
    const start = await serviceCall(A, "start", (c) => c.method === "start");
    const o = start.options;
    if (o.name !== BEN.name) throw new Error(`name ${o.name}`);
    if (o.video || o.camera || o.muted || o.held || o.startedAt !== null) throw new Error(`state ${JSON.stringify({ ...o, photo: undefined })}`);
    if (!["Calling…", "Ringing…"].includes(o.status)) throw new Error(`status ${o.status}`);
    if (o.labels?.mute !== "Mute" || o.labels?.unmute !== "Unmute" || o.labels?.channel !== "Ongoing calls" || o.labels?.hangUp !== "End call") throw new Error(`labels ${JSON.stringify(o.labels)}`);
    return o.status;
  });
  await check("the phone's call system gets it as dialing, with the server's switch on and no picture to float", async () => {
    const start = await serviceCall(A, "start", (c) => c.method === "start");
    const o = start.options;
    if (o.phase !== "dialing" || o.telecom !== true || o.pip !== 0) throw new Error(JSON.stringify({ phase: o.phase, telecom: o.telecom, pip: o.pip }));
    await serviceCall(A, "the ring's tag", (c) => typeof c.options.tag === "string" && c.options.tag.startsWith("call-"));
  });
  await check("the notification gets Ben's picture (his initials, drawn as a small JPEG) once", async () => {
    const withPhoto = await serviceCall(A, "with a photo", (c) => typeof c.options.photo === "string" && c.options.photo.length > 500);
    if (!withPhoto.options.photo.startsWith("/9j/")) throw new Error("not a JPEG");
    const sent = (await service(A)).filter((c) => typeof c.options.photo === "string" && c.options.photo.length > 0).length;
    if (sent !== 1) throw new Error(`sent ${sent} times`);
    return `${Math.round((withPhoto.options.photo.length * 3) / 4 / 1024)} KB`;
  });

  const ring = B.getByRole("dialog", { name: "Incoming call", exact: true });
  await ring.waitFor({ timeout: T });
  log((await service(B)).length === 0, "Ben's ringing phone doesn't start the service (the ring isn't a call yet)");
  await ring.getByRole("button", { name: "Accept", exact: true }).click();
  await B.waitForURL(/\/call\//, { timeout: T });

  await check("once Ben answers, Ada's notification has the call's clock and says “Ongoing voice call”", async () => {
    const up = await serviceCall(A, "connected", (c) => c.method === "update" && typeof c.options.startedAt === "number");
    if (up.options.status !== "Ongoing voice call") throw new Error(`status ${up.options.status}`);
    if (Math.abs(up.options.startedAt - Date.now()) > 60_000) throw new Error("clock far off");
    if (up.options.phase !== "active") throw new Error(`phase ${up.options.phase}`);
  });
  await check("Ben's service starts as he answers, and shows Ada", async () => {
    const start = await serviceCall(B, "start", (c) => c.method === "start");
    if (start.options.name !== ADA.name) throw new Error(`name ${start.options.name}`);
    await serviceCall(B, "connected", (c) => typeof c.options.startedAt === "number" && c.options.status === "Ongoing voice call");
  });
  await check("the call's sound goes to the earpiece with the screen dark against the ear (ParleyAudio is reached through the bridge)", async () => {
    const until = Date.now() + T;
    for (;;) {
      const routes = await A.evaluate(() => window.__native.filter((c) => c.plugin === "ParleyAudio" && c.method === "setRoute").map((c) => c.options));
      if (routes.some((r) => r.speaker === false && r.proximity === true)) return;
      if (Date.now() > until) throw new Error(`setRoute calls: ${JSON.stringify(routes)}`);
      await A.waitForTimeout(150);
    }
  });
  await shot(A, "1-ada-voice-call");

  // The phone moves the sound itself (a Bluetooth headset, a car): ParleyAudio's "route" event, and the speaker key follows.
  const route = (data) => A.evaluate((d) => window.__emit("ParleyAudio", "route", d), data);
  await check("when the phone puts the call on the loudspeaker itself, the speaker key follows", async () => {
    await A.getByRole("button", { name: "Turn on speaker", exact: true }).first().waitFor({ timeout: T });
    await route({ speaker: true, headset: false });
    await A.getByRole("button", { name: "Turn off speaker", exact: true }).first().waitFor({ timeout: T });
  });
  await check("and back to the earpiece (or a headset) the same way", async () => {
    await route({ speaker: false, headset: true });
    await A.getByRole("button", { name: "Turn on speaker", exact: true }).first().waitFor({ timeout: T });
  });

  // Muting on the call screen.
  let from = await mark(A);
  await A.getByRole("button", { name: "Mute", exact: true }).first().click();
  await check("muting on the call screen updates the notification (muted, so its button says Unmute)", async () => {
    await serviceCall(A, "muted", (c) => c.method === "update" && c.options.muted === true, from);
  });
  // The notification's Unmute: the native side sends the state wanted.
  from = await mark(A);
  await emit(A, "mute", { muted: false });
  await check("Unmute from the notification unmutes the call (the screen's key says Mute again)", async () => {
    await A.getByRole("button", { name: "Mute", exact: true }).first().waitFor({ timeout: T });
    await serviceCall(A, "unmuted", (c) => c.method === "update" && c.options.muted === false, from);
  });
  from = await mark(A);
  await emit(A, "mute", { muted: true });
  await check("and Mute from the notification mutes it", async () => {
    await A.getByRole("button", { name: "Unmute", exact: true }).first().waitFor({ timeout: T });
    await serviceCall(A, "muted again", (c) => c.method === "update" && c.options.muted === true, from);
    await B.getByText("Muted", { exact: true }).first().waitFor({ timeout: T });
  });
  await emit(A, "mute", { muted: false });
  await A.getByRole("button", { name: "Mute", exact: true }).first().waitFor({ timeout: T });
  await check("Mute from the notification while already in that state changes nothing but puts the notification right", async () => {
    const before = await mark(A);
    await emit(A, "mute", { muted: false });
    await serviceCall(A, "re-sent", (c) => c.method === "update" && c.options.muted === false, before);
    if ((await A.getByRole("button", { name: "Unmute", exact: true }).count()) !== 0) throw new Error("the call got muted");
  });

  // A phone call on the mobile network.
  from = await mark(A);
  await emit(A, "hold", { held: true });
  await check("a phone call on the mobile network puts the call on hold: “On hold” on Ada's screen and in her notification", async () => {
    await A.getByText("On hold", { exact: true }).first().waitFor({ timeout: T });
    await serviceCall(A, "held", (c) => c.method === "update" && c.options.held === true && c.options.status === "On hold", from);
  });
  await check("meanwhile Ben sees Ada muted, and her microphone sends nothing", async () => {
    await B.getByText("Muted", { exact: true }).first().waitFor({ timeout: T });
  });
  await shot(A, "2-ada-on-hold");

  // Away from the call screen, the call's bar says On hold too, and a tap on the notification goes back to the call.
  await A.mouse.move(200, 400);
  await A.getByRole("button", { name: "Minimise call", exact: true }).first().click();
  await A.waitForURL(/\/chats/, { timeout: T });
  await check("the call's bar says On hold away from the call screen", async () => {
    await A.locator("[data-call-mini]").getByText("On hold", { exact: true }).waitFor({ timeout: T });
  });
  await shot(A, "3-ada-call-bar-on-hold");
  await emit(A, "open", {});
  await check("a tap on the notification goes back to the call screen", async () => {
    await A.waitForURL(/\/call\//, { timeout: T });
  });

  from = await mark(A);
  await emit(A, "hold", { held: false });
  await check("when the phone call is over the call comes back, unmuted as Ada left it", async () => {
    await A.getByText("On hold", { exact: true }).first().waitFor({ state: "detached", timeout: T });
    await serviceCall(A, "back", (c) => c.method === "update" && c.options.held === false && c.options.status === "Ongoing voice call" && c.options.muted === false, from);
    await B.getByText("Muted", { exact: true }).first().waitFor({ state: "detached", timeout: T });
  });

  // Hang up from the notification.
  const fromA = await mark(A);
  const fromB = await mark(B);
  await emit(A, "hangUp", {});
  await check("Hang up from the notification ends the call for both, and both services stop", async () => {
    await B.getByText("Call ended", { exact: true }).first().waitFor({ timeout: T });
    await serviceCall(A, "stop", (c) => c.method === "stop", fromA);
    await serviceCall(B, "stop", (c) => c.method === "stop", fromB);
  });
  await A.goto(`${BASE}/chats/${chatId}`);
  await B.goto(`${BASE}/chats`);

  // ----- The full-screen ring's Accept and Decline -----
  await B.evaluate(() => (window.__rings.length = 0));
  const fromRing = await mark(A);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Voice call", exact: true }).click({ timeout: T });
  await A.waitForURL(/\/call\//, { timeout: T });
  await check("Accept on the full-screen ring answers that call in Ben's app by itself and opens its screen", async () => {
    const tag = await B.waitForFunction(() => window.__rings.at(-1), null, { timeout: T }).then((h) => h.jsonValue());
    await emit(B, "answer", { tag });
    await B.waitForURL(/\/call\//, { timeout: T });
    await serviceCall(A, "connected", (c) => typeof c.options.startedAt === "number", fromRing);
    return tag.slice(0, 12) + "…";
  });
  await A.getByRole("button", { name: "End call", exact: true }).first().click();
  await B.getByText("Call ended", { exact: true }).first().waitFor({ timeout: T });
  await A.goto(`${BASE}/chats/${chatId}`);
  await B.goto(`${BASE}/chats`);
  await B.evaluate(() => (window.__rings.length = 0));
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Voice call", exact: true }).click({ timeout: T });
  await check("Decline on the full-screen ring turns the call down in Ben's app, and Ada's ends", async () => {
    const tag = await B.waitForFunction(() => window.__rings.at(-1), null, { timeout: T }).then((h) => h.jsonValue());
    const before = await mark(A);
    const beforeB = await mark(B);
    await emit(B, "decline", { tag });
    await A.getByText("Declined", { exact: false }).first().waitFor({ timeout: T });
    await serviceCall(A, "stop", (c) => c.method === "stop", before);
    // A ring turned down in the app lets go of the phone's own ring and its call in the phone's call system.
    await serviceCall(B, "dismiss", (c) => c.method === "dismiss" && c.options.tag === tag, beforeB);
  });
  await A.goto(`${BASE}/chats/${chatId}`);
  await B.goto(`${BASE}/chats`);

  // ----- A video call -----
  let fromVideo = await mark(A);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Video call", exact: true }).click({ timeout: T });
  await A.waitForURL(/\/call\//, { timeout: T });
  await check("a video call starts the service with the camera (so Android lets it keep the camera too)", async () => {
    const start = await serviceCall(A, "video start", (c) => c.method === "start" && c.options.video === true, fromVideo);
    await serviceCall(A, "camera", (c) => c.options.camera === true, fromVideo);
    return start.options.status;
  });
  const vring = B.getByRole("dialog", { name: "Incoming call", exact: true });
  await vring.waitFor({ timeout: T });
  await vring.getByRole("button", { name: "Accept", exact: true }).click();
  await B.waitForURL(/\/call\//, { timeout: T });
  await check("connected, it says “Ongoing video call”", async () => {
    await serviceCall(A, "video connected", (c) => c.options.status === "Ongoing video call" && typeof c.options.startedAt === "number", fromVideo);
  });
  await check("picture in picture gets the shape of Ben's picture, so leaving the app floats the call", async () => {
    const up = await serviceCall(A, "a shape", (c) => typeof c.options.pip === "number" && c.options.pip > 0, fromVideo);
    return `width over height ${up.options.pip.toFixed(2)}`;
  });
  // The phone shrinks the app (MainActivity's "pip"): the call's picture alone covers it, and comes off once it's big again.
  await check("while the app is small, the call's picture covers it, with nothing else showing", async () => {
    await emit(A, "pip", { on: true });
    const cover = A.locator("[data-call-pip]");
    await cover.waitFor({ timeout: T });
    const box = await cover.boundingBox();
    const view = A.viewportSize();
    if (!box || box.width < view.width - 1 || box.height < view.height - 1) throw new Error(`cover ${JSON.stringify(box)}`);
    await A.waitForFunction(() => !!document.querySelector("[data-call-pip] video")?.srcObject, null, { timeout: T });
  });
  await shot(A, "4-ada-picture-in-picture");
  await check("and comes off when the app is big again", async () => {
    await emit(A, "pip", { on: false });
    await A.locator("[data-call-pip]").waitFor({ state: "detached", timeout: T });
  });
  const fromPip = await mark(A);
  await check("Picture in picture on the call (in the ••• menu on a phone, a key on a tablet) asks the phone for it", async () => {
    await A.mouse.move(200, 400);
    const onIsland = A.getByRole("button", { name: "Picture in picture", exact: true });
    if (await onIsland.count()) await onIsland.first().click({ timeout: T });
    else {
      await A.getByRole("button", { name: "More options", exact: true }).click({ timeout: T });
      await A.getByRole("dialog", { name: "More options", exact: true }).getByRole("button", { name: "Picture in picture", exact: true }).click({ timeout: T });
    }
    await serviceCall(A, "pip", (c) => c.method === "pip", fromPip);
  });
  fromVideo = await mark(A);
  const fromVideoB = await mark(B);
  await A.mouse.move(600, 400);
  await A.getByRole("button", { name: "End call", exact: true }).first().click();
  await check("ending the video call on the call screen stops both services", async () => {
    await serviceCall(A, "stop", (c) => c.method === "stop", fromVideo);
    await serviceCall(B, "stop", (c) => c.method === "stop", fromVideoB);
  });

  // ----- A group call -----
  await A.goto(`${BASE}/new/group`);
  await A.getByPlaceholder("Search people").fill(BEN.handle);
  await A.getByText(BEN.name, { exact: false }).first().click();
  await A.getByRole("button", { name: "Next", exact: true }).click();
  await A.getByPlaceholder("Group name").fill(GROUP);
  await A.getByRole("button", { name: "Create group" }).click();
  await A.waitForURL(/\/chats\/[^/?]+/, { timeout: T });
  const groupId = A.url().match(/\/chats\/([^/?]+)/)[1];
  await B.goto(`${BASE}/chats`);
  let fromGroup = await mark(A);
  await A.getByRole("button", { name: "Call", exact: true }).click();
  await A.getByRole("menuitem", { name: "Voice call", exact: true }).click();
  await A.waitForURL(/\/group-call\//, { timeout: T });
  await check("a group call starts the service with the group's name, ringing until someone joins", async () => {
    const start = await serviceCall(A, "group start", (c) => c.method === "start", fromGroup);
    if (start.options.name !== GROUP) throw new Error(`name ${start.options.name}`);
    if (start.options.startedAt !== null) throw new Error("a clock before anyone joined");
    return start.options.status;
  });
  await B.getByRole("dialog", { name: "Incoming group call" }).waitFor({ timeout: T });
  await emit(B, "answer", { tag: `group-call-${groupId}` });
  await check("Accept on the full-screen ring joins Ben to the group call", async () => {
    await B.waitForURL(/\/group-call\//, { timeout: T });
    await serviceCall(A, "group connected", (c) => c.options.status === "Ongoing voice call" && typeof c.options.startedAt === "number", fromGroup);
    const start = await serviceCall(B, "Ben's group start", (c) => c.method === "start");
    // The group's name once Ben's device has opened it (it's sealed to the group's members).
    await serviceCall(B, `the group's name (started as “${start.options.name}”)`, (c) => c.options.name === GROUP);
  });
  await shot(B, "4-ben-group-call");
  fromGroup = await mark(B);
  await emit(B, "hold", { held: true });
  await check("a phone call puts Ben's group call on hold: “On hold” for him, muted on his tile for Ada", async () => {
    await B.getByText("On hold", { exact: true }).first().waitFor({ timeout: T });
    await A.locator('[data-peer="Ben"] [aria-label="Muted"]').waitFor({ timeout: T });
    await serviceCall(B, "group held", (c) => c.options.held === true && c.options.status === "On hold", fromGroup);
  });
  await shot(B, "5-ben-group-on-hold");
  await emit(B, "hold", { held: false });
  await check("and back afterwards", async () => {
    await A.locator('[data-peer="Ben"] [aria-label="Muted"]').waitFor({ state: "detached", timeout: T });
  });
  fromGroup = await mark(B);
  const fromLeave = await mark(A);
  await emit(B, "hangUp", {});
  await check("Hang up from the notification leaves the group call, and Ben's service stops", async () => {
    await serviceCall(B, "group stop", (c) => c.method === "stop", fromGroup);
  });
  // With Ben gone Ada is alone: the call ends for her too (or she leaves it), and her service stops.
  const leave = A.getByRole("button", { name: "Leave call", exact: true });
  if ((await service(A, fromLeave)).every((c) => c.method !== "stop") && (await leave.count())) await leave.first().click().catch(() => {});
  await check("once the group call is over for Ada, her service stops", async () => {
    await serviceCall(A, "Ada's group stop", (c) => c.method === "stop", fromLeave);
  });

  // ----- A browser -----
  // Cy, in a browser, calls Ada: his call works as before, and nothing of the Android app's is loaded for it (the page
  // would fail on a missing bridge). Ada's app shows the service for it.
  const cyChat = await chatWith(C, ADA);
  await C.goto(`${BASE}/chats/${cyChat}`);
  const fromCy = await mark(A);
  await C.getByRole("button", { name: "Call", exact: true }).click();
  await C.getByRole("menuitem", { name: "Voice call", exact: true }).click({ timeout: T });
  await C.waitForURL(/\/call\//, { timeout: T });
  const cring = A.getByRole("dialog", { name: "Incoming call", exact: true });
  await cring.waitFor({ timeout: T });
  await cring.getByRole("button", { name: "Accept", exact: true }).click();
  await check("a call from a browser connects as before, and Ada's app runs it in its service", async () => {
    await serviceCall(A, "Cy's call", (c) => c.options.name === CY.name && typeof c.options.startedAt === "number", fromCy);
    const native = await C.evaluate(() => typeof window.Capacitor?.PluginHeaders);
    if (native !== "undefined") throw new Error("the browser has a bridge");
  });
  await C.getByRole("button", { name: "End call", exact: true }).first().click();
  await check("and it stops when the browser hangs up", async () => {
    await serviceCall(A, "stop", (c) => c.method === "stop", fromCy);
  });
} catch (err) {
  log(false, "stopped", err.message.split("\n")[0]);
  for (const [n, p] of Object.entries(pages)) await p.screenshot({ path: path.join(OUT, `stopped-${n}.png`) }).catch(() => {});
} finally {
  for (const e of errors) console.log(`PAGE ERROR ${e}`);
  await browser.close();
}
if (failed > 0) console.log(`${failed} check(s) failed.`);
