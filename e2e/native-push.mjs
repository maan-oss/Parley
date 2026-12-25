// Alerts for the Capacitor apps while closed. Ben's closed "android" shell gets one mock-FCM send, data only, its words sealed
// with the key the app made (title names Ada, body "New message", no text), so Google reads nothing. Then Ben's closed "ios"
// shell gets one mock-APNs HTTP/2 request that says only "New message" in the clear, the rest sealed. Port 3298 serves the OAuth route,
// FCM (HTTP/1.1) and APNs (h2c). Start the server with:
//   PARLEY_FCM_BASE_URL=http://127.0.0.1:3298 PARLEY_APNS_BASE_URL=http://127.0.0.1:3298
//   PARLEY_APNS_KEY_FILE=e2e/fixtures/native-push/apns-test.p8 PARLEY_APNS_KEY_ID=TESTKEY123 PARLEY_APNS_TEAM_ID=TEAM123456
//   PARLEY_FCM_SERVICE_ACCOUNT_FILE=e2e/fixtures/native-push/service-account.json
import { chromium } from "playwright-core";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import http2 from "node:http2";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3100";
const FIXTURES = path.join(path.dirname(fileURLToPath(import.meta.url)), "fixtures", "native-push");
const account = JSON.parse(fs.readFileSync(path.join(FIXTURES, "service-account.json"), "utf8"));
// The stand-ins' port: 3298, or FCM_PORT for a server pointed elsewhere (with a copy of the service account whose token_uri
// names that port, as message-requests.mjs takes it).
const PORT = Number(process.env.FCM_PORT ?? 3298);
const TOKEN_URI = account.token_uri.replace(/:\d+\//, `:${PORT}/`);
const fcmPub = crypto.createPublicKey(account.private_key);
const apnsPub = crypto.createPublicKey(crypto.createPrivateKey(fs.readFileSync(path.join(FIXTURES, "apns-test.p8"), "utf8")));
const R = Date.now().toString(36).slice(-5);
const ADA = { name: "Ada Native", handle: `adan${R}`, pw: "native-Pass-1" };
const BEN = { name: "Ben Native", handle: `benn${R}`, pw: "native-Pass-2" };
const T = 20_000;
const ANDROID_TOKEN = `android-test-token-${R}`; // unique per run: a token stays with the account that registered it while its session lasts
const IOS_TOKEN = `ios-test-token-${R}`;
const FIRST = `hello-first-${R}`;
const SECOND = `hello-second-${R}`;

// The keys the shells made (each new shell makes its own), to open what the stand-ins received (lib/server/native-push.ts).
const keys = [];
function opened(sealed) {
  if (typeof sealed !== "string") return null;
  const all = Buffer.from(sealed, "base64");
  for (const key of keys) {
    try {
      const d = crypto.createDecipheriv("aes-256-gcm", Buffer.from(key, "base64"), all.subarray(0, 12));
      d.setAuthTag(all.subarray(all.length - 16));
      return JSON.parse(Buffer.concat([d.update(all.subarray(12, all.length - 16)), d.final()]).toString("utf8"));
    } catch {
      // Another shell's key.
    }
  }
  return null;
}
const keyOf = (page) => page.evaluate(() => localStorage.getItem("parley.pushSealKey"));

const results = [];
const check = (label, ok, detail = "") => {
  results.push(ok);
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${ok || !detail ? "" : ` — ${detail}`}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ----- mock servers -----
const seen = { fcm: [], apns: [] };
// Access tokens the OAuth stand-in has handed out. The server keeps one for about an hour, so a later run can be sent a token
// from an earlier run; the file keeps every one, so such a token is still recognised.
const TOKENS_FILE = path.join(process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e"), "native-push-tokens.txt");
fs.mkdirSync(path.dirname(TOKENS_FILE), { recursive: true });
const issued = new Set(fs.existsSync(TOKENS_FILE) ? fs.readFileSync(TOKENS_FILE, "utf8").split("\n").filter(Boolean) : []);

// Verifies a JWT's signature against a key, and returns its parts.
function readJwt(jwt, key, alg) {
  const [h, c, s] = jwt.split(".");
  const verifyKey = alg === "ES256" ? { key, dsaEncoding: "ieee-p1363" } : key;
  const ok = crypto.verify("sha256", Buffer.from(`${h}.${c}`), verifyKey, Buffer.from(s ?? "", "base64url"));
  return { ok, header: JSON.parse(Buffer.from(h, "base64url")), claims: JSON.parse(Buffer.from(c, "base64url")) };
}

function route(req, body) {
  const url = new URL(req.url, "http://mock");
  if (req.method === "POST" && url.pathname === "/token") {
    const form = new URLSearchParams(body);
    const jwt = readJwt(form.get("assertion") ?? "", fcmPub, "RS256");
    const good = jwt.ok && jwt.claims.iss === account.client_email && jwt.claims.aud === TOKEN_URI;
    if (!good || form.get("grant_type") !== "urn:ietf:params:oauth:grant-type:jwt-bearer") return { status: 400, json: { error: "invalid_grant" } };
    const access = `fcm-access-${crypto.randomUUID()}`;
    issued.add(access);
    fs.appendFileSync(TOKENS_FILE, `${access}\n`);
    return { status: 200, json: { access_token: access, expires_in: 3600, token_type: "Bearer" } };
  }
  if (req.method === "POST" && url.pathname === "/v1/projects/parley-test/messages:send") {
    const bearer = String(req.headers.authorization ?? "").replace("Bearer ", "");
    // A token this stand-in never issued is refused, as FCM refuses one it doesn't know. The server then fetches a new token
    // and sends once more, so the refused request is kept too, marked, and the checks count only the accepted ones.
    const accepted = issued.has(bearer);
    seen.fcm.push({ bearer, accepted, body: JSON.parse(body) });
    return accepted ? { status: 200, json: { name: "projects/parley-test/messages/1" } } : { status: 401, json: {} };
  }
  if (req.method === "POST" && url.pathname.startsWith("/3/device/")) {
    const jwt = readJwt(String(req.headers.authorization ?? "").replace(/^bearer /, ""), apnsPub, "ES256");
    seen.apns.push({ token: decodeURIComponent(url.pathname.slice("/3/device/".length)), headers: req.headers, body: JSON.parse(body), jwt });
    return { status: 200, json: {} };
  }
  return { status: 404, json: { reason: "NotFound" } };
}

function serve(req, res) {
  let body = "";
  req.setEncoding("utf8");
  req.on("data", (chunk) => (body += chunk));
  req.on("end", () => {
    const out = route(req, body);
    res.writeHead(out.status, { "content-type": "application/json" });
    res.end(JSON.stringify(out.json));
  });
}

// A connection that opens with the HTTP/2 preface goes to the HTTP/2 server, anything else to HTTP/1.1.
const h1 = http.createServer(serve);
const h2 = http2.createServer(serve);
const listenOn = (server, port) => new Promise((resolve, reject) => server.once("error", reject).listen(port, "127.0.0.1", () => resolve(server.address().port)));
const [port1, port2] = [await listenOn(h1, 0), await listenOn(h2, 0)];
const front = net.createServer((socket) => {
  socket.on("error", () => {});
  socket.once("data", (first) => {
    const upstream = net.connect(first.subarray(0, 3).toString("latin1") === "PRI" ? port2 : port1, "127.0.0.1", () => {
      upstream.write(first);
      socket.pipe(upstream).on("error", () => {});
      upstream.pipe(socket).on("error", () => {});
    });
    upstream.on("error", () => socket.destroy());
  });
});
await listenOn(front, PORT);

// ----- the browser -----
// Stands in for the Capacitor bridge. The push plugin's calls land here, and "registration" fires after register().
// `level`: what the app's build says it does with a push (ParleyPushPlugin.level); left out, it is an app from before.
function nativeShell({ platform, token, level }) {
  const listeners = {};
  if (platform === "android") window.androidBridge = {};
  else window.webkit = { messageHandlers: { bridge: {} } };
  const methods = [
    ["addListener", "callback"],
    ["removeListener", "promise"],
    ["requestPermissions", "promise"],
    ["register", "promise"],
  ].map(([name, rtype]) => ({ name, rtype }));
  // The Android app's own plugin for sealed alerts (ParleyPush.java): it keeps the key the web app made.
  const pushMethods = [
    ["addListener", "callback"],
    ["removeListener", "promise"],
    ["setSealKey", "promise"],
    ...(level ? [["level", "promise"]] : []),
  ].map(([name, rtype]) => ({ name, rtype }));
  window.Capacitor = {
    isNativePlatform: () => true,
    getPlatform: () => platform,
    Plugins: {},
    PluginHeaders: [{ name: "PushNotifications", methods }, ...(platform === "android" ? [{ name: "ParleyPush", methods: pushMethods }] : [])],
    nativeCallback(plugin, method, options, callback) {
      if (method === "addListener") (listeners[options.eventName] ??= []).push(callback);
    },
    nativePromise(plugin, method) {
      if (method === "requestPermissions") return Promise.resolve({ receive: "granted" });
      if (method === "level") return Promise.resolve({ level });
      if (method === "register") setTimeout(() => (listeners.registration ?? []).forEach((cb) => cb({ value: token })), 50);
      return Promise.resolve();
    },
  };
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
}

async function send(page, text) {
  await page.getByLabel("Message", { exact: true }).fill(text);
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await page.getByText(text, { exact: false }).first().waitFor({ timeout: T });
}

// The app saves its token with a server action; wait for that request, so the test knows the server has it.
const savedToken = (page, token) =>
  page.waitForResponse((r) => r.request().method() === "POST" && (r.request().postData() ?? "").includes(token), { timeout: T });

async function until(what, fn) {
  const end = Date.now() + T;
  for (let value = fn(); !value; value = fn()) {
    if (Date.now() > end) throw new Error(`timed out waiting for ${what}`);
    await sleep(200);
  }
  return fn();
}

// The fake camera and microphone let a call start: a call needs a microphone before it rings anyone.
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox", "--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] });
try {
  const ctxAda = await browser.newContext();
  const ada = await ctxAda.newPage();
  await signUp(ada, ADA);

  // Ben on Android. Alerts are on by default, so the shell asks for permission and registers its token.
  const ctxAndroid = await browser.newContext();
  await ctxAndroid.addInitScript(nativeShell, { platform: "android", token: ANDROID_TOKEN });
  const ben = await ctxAndroid.newPage();
  const androidSaved = savedToken(ben, ANDROID_TOKEN);
  await signUp(ben, BEN);
  await androidSaved;
  keys.push(await keyOf(ben));
  // Ben opens a chat with Ada, so her messages reach him as an ordinary chat: a first message from someone who isn't
  // your contact is a message request, which pushes nothing (message-requests.mjs).
  await openChatWith(ben, ADA);
  await ctxAndroid.close(); // Ben's app is closed: no open connection.
  check("Ben's Android shell registers its token", true);

  await openChatWith(ada, BEN);
  await send(ada, FIRST);
  await until("the FCM send", () => seen.fcm.some((s) => s.accepted && s.body.message?.token === ANDROID_TOKEN));
  await sleep(1000);
  const sends = seen.fcm.filter((s) => s.accepted && s.body.message?.token === ANDROID_TOKEN);
  const m = sends[0]?.body.message ?? {};
  const words = opened(m.data?.s) ?? {};
  check("exactly one FCM send for the message", sends.length === 1, `got ${sends.length}`);
  check("the FCM alert is data only and sealed: Google reads no name, chat or text", m.notification === undefined && Object.keys(m.data ?? {}).join() === "s" && !/Ada|chat-|\/chats\//.test(JSON.stringify({ ...m, data: undefined })), JSON.stringify(m));
  check("opened with the app's key, it names Ada and says New message, never the text", /Ada/.test(words.title ?? "") && words.body === "New message" && !JSON.stringify(words).includes(FIRST), JSON.stringify(words));
  check("the FCM alert carries a chat path, a tag and high priority", String(words.url).startsWith("/chats/") && String(words.tag).startsWith("chat-") && m.android?.priority === "high", JSON.stringify(words));
  check("the FCM request used an access token from the OAuth route", issued.has(sends[0]?.bearer));

  // Ben on iPhone: the shell registers its token, then closes again.
  const ctxIos = await browser.newContext();
  await ctxIos.addInitScript(nativeShell, { platform: "ios", token: IOS_TOKEN });
  const benIos = await ctxIos.newPage();
  const iosSaved = savedToken(benIos, IOS_TOKEN);
  await signIn(benIos, BEN);
  await iosSaved;
  const iosKey = await keyOf(benIos);
  await ctxIos.close();
  check("Ben's iOS shell registers its token", true);

  await send(ada, SECOND);
  await until("the APNs request", () => seen.apns.some((r) => r.token === IOS_TOKEN));
  await sleep(1000);
  const apns = seen.apns.filter((r) => r.token === IOS_TOKEN);
  const req = apns[0];
  check("exactly one APNs request for the iPhone token", apns.length === 1, `got ${apns.length}`);
  check("the APNs request has the topic, alert type and priority 10", req?.headers["apns-topic"] === "app.parley.messenger" && req.headers["apns-push-type"] === "alert" && req.headers["apns-priority"] === "10", JSON.stringify(req?.headers));
  check("the APNs JWT is signed with the test key", req?.jwt.ok && req.jwt.header.kid === "TESTKEY123" && req.jwt.claims.iss === "TEAM123456", JSON.stringify(req?.jwt));
  keys.push(iosKey);
  const iosWords = opened(req?.body.s) ?? {};
  check("Apple reads only Parley and New message: no name, chat or text", req?.body.aps?.alert?.title === "Parley" && req.body.aps.alert.body === "New message" && req.body.aps["mutable-content"] === 1 && Object.keys(req.body).sort().join() === "aps,s" && !/Ada|chat-|\/chats\//.test(JSON.stringify(req.body.aps)), JSON.stringify(req?.body));
  check("opened with the app's key, the iPhone's alert names Ada and the chat, never the text", /Ada/.test(iosWords.title ?? "") && String(iosWords.url).startsWith("/chats/") && !JSON.stringify(iosWords).includes(SECOND), JSON.stringify(iosWords));
  // Ben's Android app open and on screen: it plays the message itself, and the alert is sent to it all the same. The real
  // app shows nothing for it while it is on screen (CallMessagingService.java); the server doesn't hold an alert back on
  // its own belief that an app is open, which is out of date for up to two minutes when an app is frozen or cut off
  // (lib/server/push.ts, pushNow). Put in the background, it says so as it goes (away=1), and the next message is pushed too.
  const ctxBg = await browser.newContext();
  // This one is today's build of the app: it says it can stop a ring from afar (level 2), which the ring's end uses below.
  await ctxBg.addInitScript(nativeShell, { platform: "android", token: ANDROID_TOKEN, level: 2 });
  const benBg = await ctxBg.newPage();
  const bgSaved = savedToken(benBg, ANDROID_TOKEN);
  await signIn(benBg, BEN);
  await bgSaved;
  keys.push(await keyOf(benBg));
  await sleep(2500);
  const fcmFor = () => seen.fcm.filter((s) => s.accepted && s.body.message?.token === ANDROID_TOKEN && opened(s.body.message?.data?.s)?.ring !== "1").length;
  const onScreen = fcmFor();
  await send(ada, `${SECOND} on screen`);
  await sleep(2500);
  check("with the app on screen, the alert is still sent to it once (the app keeps quiet by itself)", fcmFor() === onScreen + 1, `${fcmFor() - onScreen} sent`);
  const away = benBg.waitForRequest((r) => r.url().includes("/api/events/alive") && r.url().includes("away=1"), { timeout: T });
  await benBg.evaluate(() => {
    Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true });
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await away;
  await sleep(500);
  const inBackground = fcmFor();
  await send(ada, `${SECOND} in the background`);
  await until("the push for the app in the background", () => fcmFor() > inBackground);
  check("with the app in the background (still connected), the message is pushed", fcmFor() === inBackground + 1, `${fcmFor() - inBackground} sent`);
  await ctxBg.close();

  // Ben has Parley open on a computer, on screen, and his phone's app closed. His phone is alerted all the same: a
  // computer left on with Parley open used to keep every other device of his quiet.
  const ctxDesk = await browser.newContext();
  const benDesk = await ctxDesk.newPage();
  await signIn(benDesk, BEN);
  await sleep(3000);
  const withComputer = fcmFor();
  await send(ada, `${SECOND} with his computer open`);
  await until("the push for the phone while his computer shows Parley", () => fcmFor() > withComputer);
  await sleep(800);
  check("with Parley open on his computer, his phone's app is still alerted, once", fcmFor() === withComputer + 1, `${fcmFor() - withComputer} sent`);
  await ctxDesk.close();

  // A call to Ben while his app is closed. His Android phone gets a data-only ring: its own service rings and shows the
  // full-screen alert (CallRing.java), so the message carries no notification of its own, which the system would show as
  // a plain banner. It carries the two buttons in his language, and it lasts a minute.
  // Ben counts as online until his last connection is stale (PARLEY_STREAM_STALE_MS), so wait that out: a closed app is
  // not connected, and only then does the server send the ring by push.
  await sleep(Number(process.env.PARLEY_STREAM_STALE_MS ?? 60000) + 5000);
  await ada.getByRole("button", { name: "Call", exact: true }).click();
  await ada.getByRole("menuitem", { name: "Voice call", exact: true }).click({ timeout: T });
  const isRing = (s) => s.accepted && s.body.message?.token === ANDROID_TOKEN && opened(s.body.message?.data?.s)?.ring === "1";
  await until("the ring for Ben's Android phone", () => seen.fcm.some(isRing));
  const rings = seen.fcm.filter(isRing);
  const ring = rings[0]?.body.message ?? {};
  const ringWords = opened(ring.data?.s) ?? {};
  check("a call rings Ben's Android phone once", rings.length === 1, `got ${rings.length}`);
  check("the ring is data only and sealed, with no notification of its own", ring.notification === undefined && Object.keys(ring.data ?? {}).join() === "s" && !JSON.stringify({ ...ring, data: undefined }).includes("Ada"), JSON.stringify(ring));
  check("the ring is high priority and lasts a minute", ring.android?.priority === "high" && ring.android?.ttl === "60s", JSON.stringify(ring.android));
  check("the ring opens the calls page and carries the two buttons", ringWords.url === "/calls" && ringWords.accept === "Accept" && ringWords.decline === "Decline", JSON.stringify(ringWords));
  // For the phone's call system (ParleyTelecom.java): who is calling, as a car or a watch shows it, that it's a voice call,
  // and the server's switch (on unless PARLEY_ANDROID_TELECOM=0).
  check("the ring names Ada for the phone's call system, says voice, and has the switch on", ringWords.name === ADA.name && ringWords.video === "0" && ringWords.telecom === (process.env.PARLEY_ANDROID_TELECOM === "0" ? "0" : "1"), JSON.stringify(ringWords));

  // Ada gives up before Ben answers: his phone is told the call is over, so it stops ringing now and not when its minute
  // is up (CallRing.over). Sealed, data only, for the same call.
  const isStop = (s) => s.accepted && s.body.message?.token === ANDROID_TOKEN && opened(s.body.message?.data?.s)?.ring === "0";
  check("no word that the call is over while it still rings", !seen.fcm.some(isStop));
  await ada.getByRole("button", { name: "Cancel call", exact: true }).click({ timeout: T });
  await until("the word that the call is over", () => seen.fcm.some(isStop));
  const stop = seen.fcm.filter(isStop);
  const stopWords = opened(stop[0]?.body.message?.data?.s) ?? {};
  check("when Ada gives up, Ben's phone is told once that the call is over, for the same call", stop.length === 1 && stopWords.tag === ringWords.tag && Object.keys(stopWords).sort().join() === "ring,tag", JSON.stringify(stopWords));
  check("that word is sealed, data only, high priority and short-lived", stop[0]?.body.message?.notification === undefined && Object.keys(stop[0]?.body.message?.data ?? {}).join() === "s" && stop[0]?.body.message?.android?.priority === "high" && stop[0]?.body.message?.android?.ttl === "60s", JSON.stringify(stop[0]?.body.message?.android));
} catch (err) {
  check("native push scenario", false, err.message);
} finally {
  await browser.close();
  front.close();
  h1.close();
  h2.close();
}

const failed = results.filter((ok) => !ok).length;
console.log(failed === 0 ? "All native push checks passed." : `${failed} check(s) failed.`);
process.exit(failed === 0 ? 0 : 1);
