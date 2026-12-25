import fs from "node:fs";
import http2 from "node:http2";
import { createCipheriv, createPrivateKey, randomBytes, sign, type KeyObject } from "node:crypto";
import { all, run, tx } from "./pg";
import { forAccount, sharesDevice } from "./wallet";
import { accountLanguage } from "./language";
import { t } from "../i18n";

// Alerts for the Capacitor apps (android/ and ios/) while they are closed. pushToUser (push.ts) calls sendNative at
// the same points as Web Push, so what counts as an alert is decided once. Android goes through Firebase Cloud
// Messaging (HTTP v1); iPhone and iPad through Apple's push service (APNs, over HTTP/2). Each provider is set up by
// environment variables (see the README, Native apps). Without them its alerts are skipped, and logged once.
//
// What an alert says (who wrote, the chat, a call's caller) is sealed for the app install it goes to, so Google and Apple
// carry it without reading it, as a browser's Web Push is encrypted to the browser. Each install makes its own 32-byte key
// and registers it with its token (registerNativePush). The alert's words travel as one AES-256-GCM value, "s": the 12-byte
// nonce, then the ciphertext and its tag, in base64. The Android app opens it and draws the alert itself
// (PushSeal.java, CallMessagingService.java). An iPhone shows a plain "New message" or "Incoming call", with the sealed
// value beside it for a notification extension to open; the extension isn't built yet (HANDOFF.md). An install that
// registered no key (an app from before) gets the alert as before.

interface NativePayload {
  title: string;
  body: string;
  tag: string;
  url: string;
  // A new device asking for the earlier messages (push.ts): its device id.
  history?: string;
  // An incoming call: sent at high priority and shown as time-sensitive, so it reaches the person while the app is closed.
  ring?: boolean;
  // The two buttons of an incoming call, in the person's language (the Android ring shows them).
  actions?: { accept: string; decline: string };
  // An incoming call: who is calling (the caller's name, or the group's), as a car, a watch or a Bluetooth headset shows
  // it through the phone's call system, and whether it's a video call.
  caller?: string;
  video?: boolean;
  // A reminder's own words and address, sealed under the account's vault key by one of the person's devices: the app opens
  // it and shows what it says, in place of the plain "Reminder".
  sealed?: string;
  // A plan someone asked to hear about (lib/server/plans.ts): which one, and what its maker's app sealed about the change.
  plan?: string;
  planNote?: string;
}

type NativePlatform = "android" | "ios";

// Whether the Android app puts calls in the phone's own call system (ParleyTelecom.java). On unless
// PARLEY_ANDROID_TELECOM=0: a switch to turn it off for everyone at once, should phones misbehave with it. The ring push
// and the app's state carry it.
export function androidTelecomOn(): boolean {
  return process.env.PARLEY_ANDROID_TELECOM?.trim() !== "0";
}

const MAX_TOKENS_PER_ACCOUNT = 20;
const TOKEN = /^[\x21-\x7e]{8,4096}$/;
const FCM_SCOPE = "https://www.googleapis.com/auth/firebase.messaging";
const FCM_TOKEN_URI = "https://oauth2.googleapis.com/token";
const APNS_TOPIC = "app.parley.messenger";
const TIMEOUT_MS = 10_000;

interface FcmConfig {
  base: string;
  projectId: string;
  clientEmail: string;
  tokenUri: string;
  key: KeyObject;
}

interface ApnsConfig {
  host: string;
  topic: string;
  keyId: string;
  teamId: string;
  key: KeyObject;
}

interface State {
  fcm?: FcmConfig | null;
  apns?: ApnsConfig | null;
  access?: { token: string; until: number };
  exchanging?: Promise<string>;
  apnsJwt?: { token: string; at: number };
  session?: http2.ClientHttp2Session;
  warned: Set<string>;
}

type Globals = typeof globalThis & { __parleyNative?: State };
const g = globalThis as Globals;
const state: State = (g.__parleyNative ??= { warned: new Set<string>() });

// Remembers one app install's push token for the signed-in session. The row goes when that session ends. An install has one
// token whichever accounts are signed in on it (Settings → Accounts), so each account keeps its own row for it, and another
// account's row is never taken over.
const SEAL_KEY = /^[A-Za-z0-9+/]{43}=$/;

// `level`: what the install's build of the app does with a push, as the app says it (ParleyPushPlugin.level). 2 and up stops a
// ring when told its call is over (stopRing). An app from before says nothing: 0.
export const RING_STOP_LEVEL = 2;

export function saveNativeToken(userId: string, sessionId: string, platform: string, token: string, sealKey?: string | null, level?: number | null): Promise<boolean> {
  if ((platform !== "android" && platform !== "ios") || !TOKEN.test(token)) return Promise.resolve(false);
  const key = typeof sealKey === "string" && SEAL_KEY.test(sealKey) ? sealKey : null;
  const can = typeof level === "number" && Number.isInteger(level) && level >= 0 && level <= 1000 ? level : 0;
  // The save and the trim to the newest installs are one write.
  return tx(async () => {
    const out = await run(
      `INSERT INTO native_push (token, user_id, session_id, platform, created_at, seal_key, level) VALUES (?, ?, ?, ?, ?, ?, ?)
       ON CONFLICT(token, user_id) DO UPDATE SET session_id = excluded.session_id, platform = excluded.platform, created_at = excluded.created_at, seal_key = excluded.seal_key, level = excluded.level`,
      [token, userId, sessionId, platform, Date.now(), key, can],
    );
    if (Number(out.changes) === 0) return false;
    // Keep only the newest installs for one account.
    await run(
      `DELETE FROM native_push WHERE user_id = ? AND token NOT IN
         (SELECT token FROM native_push WHERE user_id = ? ORDER BY created_at DESC LIMIT ?)`,
      [userId, userId, MAX_TOKENS_PER_ACCOUNT],
    );
    return true;
  });
}

// Sends to every saved app install of one person. Never throws: a failed or unconfigured provider costs only its own alert.
// `onScreen` (lib/server/push.ts): the sessions showing Parley themselves. An Android app is sent the alert all the same and
// keeps quiet while it is on screen (CallMessagingService.java). An iPhone would show it over the open app, so there the
// session is left out.
// `stoppableOnly`: only Android apps that can be told a ring is over (stopRing), for a call that also rings on a screen
// showing Parley, so a phone never keeps ringing for a call answered elsewhere.
export async function sendNative(userId: string, payload: NativePayload, onScreen?: ReadonlySet<string>, opts?: { stoppableOnly?: boolean }): Promise<void> {
  try {
    const rows = (
      await all<{
        token: string;
        platform: NativePlatform;
        seal_key: string | null;
        session_id: string;
        level: number | null;
      }>("SELECT token, platform, seal_key, session_id, level FROM native_push WHERE user_id = ?", [userId])
    )
      .filter((row) => row.platform === "android" || !onScreen?.has(row.session_id))
      .filter((row) => !opts?.stoppableOnly || (row.platform === "android" && !onScreen?.has(row.session_id) && Number(row.level ?? 0) >= RING_STOP_LEVEL && !!row.seal_key));
    if (rows.length === 0) return;
    // An install where another account is signed in too gets the alert with the account named, opening in that account
    // (lib/server/push.ts, forAccount).
    const shared = await sharesDevice("native_push", userId);
    const labelled = shared.size ? await forAccount(userId, payload) : payload;
    // The plain words an iPhone shows in place of the sealed ones, in the person's language.
    const lang = await accountLanguage(userId);
    const plain = { title: "Parley", body: payload.ring ? t(lang, payload.video ? "calls.incoming.video" : "calls.incoming.voice") : t(lang, "chats.alert.newMessage") };
    await Promise.all(
      rows.map((row) => ({ row, p: shared.has(row.token) ? labelled : payload })).map(({ row, p }) =>
        (row.platform === "android" ? sendAndroid(row.token, p, row.seal_key) : sendIos(row.token, p, row.seal_key, plain)).catch((err) =>
          console.error(`native push (${row.platform}) failed`, (err as Error).message ?? err),
        ),
      ),
    );
  } catch (err) {
    console.error("native push", (err as Error).message ?? err);
  }
}

// A call that rang this person's phones is over before any of them answered it here: its caller gave up, it ran out, or it
// was answered or turned down on another of their devices. A phone that is ringing for it stops now, not when its minute is
// up (CallRing.over). Only to Android apps that know the message (level): an older one would draw it as an empty alert. Sealed
// like every push, data only, and kept no longer than a ring lasts. Never throws.
export async function stopRing(userId: string, callId: string): Promise<void> {
  try {
    const rows = await all<{ token: string; seal_key: string | null }>("SELECT token, seal_key FROM native_push WHERE user_id = ? AND platform = 'android' AND level >= ? AND seal_key IS NOT NULL", [
      userId,
      RING_STOP_LEVEL,
    ]);
    if (rows.length === 0) return;
    const cfg = fcmConfig();
    if (!cfg) return;
    const access = await accessToken(cfg);
    await Promise.all(
      rows.map(async (row) => {
        const res = await fetch(`${cfg.base}/v1/projects/${encodeURIComponent(cfg.projectId)}/messages:send`, {
          method: "POST",
          headers: { authorization: `Bearer ${access}`, "content-type": "application/json" },
          body: JSON.stringify({ message: { token: row.token, data: { s: sealForInstall(row.seal_key!, { ring: "0", tag: `call-${callId}` }) }, android: { priority: "high", ttl: "60s" } } }),
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (res.status === 404 && (await res.text().catch(() => "")).includes("UNREGISTERED")) await dropToken(row.token);
      }),
    );
  } catch (err) {
    console.error("native push (ring stop) failed", (err as Error).message ?? err);
  }
}

async function dropToken(token: string) {
  await run("DELETE FROM native_push WHERE token = ?", [token]);
}

function unconfigured(platform: string, reason: string): null {
  if (!state.warned.has(platform)) {
    state.warned.add(platform);
    console.warn(`native push: ${platform} alerts are off (${reason}).`);
  }
  return null;
}

// ----- Android: Firebase Cloud Messaging, HTTP v1 -----

function fcmConfig(): FcmConfig | null {
  if (state.fcm !== undefined) return state.fcm;
  state.fcm = null;
  const file = process.env.PARLEY_FCM_SERVICE_ACCOUNT_FILE;
  const raw = file ? safeRead(file) : process.env.PARLEY_FCM_SERVICE_ACCOUNT;
  if (!raw) {
    return unconfigured("android", file ? "PARLEY_FCM_SERVICE_ACCOUNT_FILE cannot be read" : "set PARLEY_FCM_SERVICE_ACCOUNT_FILE or PARLEY_FCM_SERVICE_ACCOUNT");
  }
  try {
    const account = JSON.parse(raw) as { client_email?: unknown; private_key?: unknown; project_id?: unknown; token_uri?: unknown };
    const projectId = process.env.PARLEY_FCM_PROJECT_ID || (typeof account.project_id === "string" ? account.project_id : "");
    if (typeof account.client_email !== "string" || typeof account.private_key !== "string" || !projectId) {
      return unconfigured("android", "the service account needs client_email, private_key and a project id");
    }
    state.fcm = {
      base: (process.env.PARLEY_FCM_BASE_URL || "https://fcm.googleapis.com").replace(/\/$/, ""),
      projectId,
      clientEmail: account.client_email,
      tokenUri: typeof account.token_uri === "string" ? account.token_uri : FCM_TOKEN_URI,
      key: createPrivateKey(account.private_key),
    };
    return state.fcm;
  } catch (err) {
    return unconfigured("android", `could not load the service account: ${(err as Error).message}`);
  }
}

function safeRead(file: string): string | null {
  try {
    return fs.readFileSync(file, "utf8");
  } catch {
    return null;
  }
}

// Seals an alert's words for one install (see the top of this file). The fields are strings, as FCM's data fields are.
export function sealForInstall(key: string, fields: Record<string, string>): string {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", Buffer.from(key, "base64"), nonce);
  const body = Buffer.concat([cipher.update(JSON.stringify(fields), "utf8"), cipher.final()]);
  return Buffer.concat([nonce, body, cipher.getAuthTag()]).toString("base64");
}

// The words of an alert for Android, as its data fields: what the app's ring and its own alerts read.
function androidFields(payload: NativePayload): Record<string, string> {
  return payload.ring
    ? {
        url: payload.url,
        tag: payload.tag,
        title: payload.title,
        body: payload.body,
        ring: "1",
        accept: payload.actions?.accept ?? "Accept",
        decline: payload.actions?.decline ?? "Decline",
        name: payload.caller ?? "",
        video: payload.video ? "1" : "0",
        telecom: androidTelecomOn() ? "1" : "0",
      }
    : { url: payload.url, tag: payload.tag, title: payload.title, body: payload.body, ...(payload.sealed ? { sealed: payload.sealed } : {}), ...(payload.history ? { history: payload.history } : {}), ...(payload.plan ? { plan: payload.plan } : {}), ...(payload.planNote ? { planNote: payload.planNote } : {}) };
}

async function sendAndroid(token: string, payload: NativePayload, sealKey: string | null, retry = true): Promise<void> {
  const cfg = fcmConfig();
  if (!cfg) return;
  const access = await accessToken(cfg);
  // Sealed: data only, which the app opens and shows itself (CallMessagingService.java), at high priority so it is woken
  // for it. Nothing in it reads as who or what: a call lasts a minute, a message an hour, as before.
  const message = sealKey
    ? { token, data: { s: sealForInstall(sealKey, androidFields(payload)) }, android: { priority: "high", ttl: payload.ring ? "60s" : "3600s" } }
    : null;
  const res = await fetch(`${cfg.base}/v1/projects/${encodeURIComponent(cfg.projectId)}/messages:send`, {
    method: "POST",
    headers: { authorization: `Bearer ${access}`, "content-type": "application/json" },
    body: JSON.stringify({
      message: message ?? (payload.ring
        ? {
            // A call rings through the app's own service (CallRing.java), so it carries no notification of its own: the
            // system would show a plain banner and never ring. Data only, at high priority, and only for a minute.
            token,
            data: androidFields(payload),
            android: { priority: "high", ttl: "60s" },
          }
        : {
            token,
            notification: { title: payload.title, body: payload.body },
            data: { url: payload.url, tag: payload.tag },
            android: { priority: "high", notification: { tag: payload.tag } },
          }),
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (res.ok) return;
  const reply = await res.text().catch(() => "");
  if (res.status === 401) {
    // Our access token was refused (it expired early, or was revoked): fetch a new one and send once more. The refused
    // request delivered nothing, so this can't make a second alert.
    state.access = undefined;
    if (retry) return sendAndroid(token, payload, sealKey, false);
  }
  // The app was uninstalled or its token is no longer valid.
  if (res.status === 404 && reply.includes("UNREGISTERED")) return dropToken(token);
  console.error("native push failed (android)", res.status, reply.slice(0, 300));
}

// The OAuth access token for FCM, from a JWT signed with the service account key. Kept until five minutes before it expires.
function accessToken(cfg: FcmConfig): Promise<string> {
  if (state.access && state.access.until > Date.now()) return Promise.resolve(state.access.token);
  state.exchanging ??= exchange(cfg).finally(() => {
    state.exchanging = undefined;
  });
  return state.exchanging;
}

async function exchange(cfg: FcmConfig): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const assertion = signJwt(
    { alg: "RS256", typ: "JWT" },
    { iss: cfg.clientEmail, sub: cfg.clientEmail, scope: FCM_SCOPE, aud: cfg.tokenUri, iat: now, exp: now + 3600 },
    cfg.key,
    "RS256",
  );
  const res = await fetch(cfg.tokenUri, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const json = (await res.json().catch(() => null)) as { access_token?: unknown; expires_in?: unknown } | null;
  if (!res.ok || typeof json?.access_token !== "string") throw new Error(`FCM sign-in failed (${res.status})`);
  const lifetime = typeof json.expires_in === "number" ? json.expires_in : 3600;
  state.access = { token: json.access_token, until: Date.now() + (lifetime - 300) * 1000 };
  return json.access_token;
}

// ----- iPhone and iPad: Apple Push Notification service, HTTP/2 -----

function apnsConfig(): ApnsConfig | null {
  if (state.apns !== undefined) return state.apns;
  state.apns = null;
  const keyFile = process.env.PARLEY_APNS_KEY_FILE;
  const keyId = process.env.PARLEY_APNS_KEY_ID;
  const teamId = process.env.PARLEY_APNS_TEAM_ID;
  if (!keyFile || !keyId || !teamId) return unconfigured("ios", "set PARLEY_APNS_KEY_FILE, PARLEY_APNS_KEY_ID and PARLEY_APNS_TEAM_ID");
  try {
    const production = process.env.PARLEY_APNS_PRODUCTION === "1";
    state.apns = {
      host: process.env.PARLEY_APNS_BASE_URL || (production ? "https://api.push.apple.com" : "https://api.sandbox.push.apple.com"),
      topic: process.env.PARLEY_APNS_TOPIC || APNS_TOPIC,
      keyId,
      teamId,
      key: createPrivateKey(fs.readFileSync(keyFile, "utf8")),
    };
    return state.apns;
  } catch (err) {
    return unconfigured("ios", `could not read the APNs key: ${(err as Error).message}`);
  }
}

async function sendIos(token: string, payload: NativePayload, sealKey: string | null, plain: { title: string; body: string }): Promise<void> {
  const cfg = apnsConfig();
  if (!cfg) return;
  // Sealed: Apple sees only "New message" or "Incoming call". The words, the chat and the page to open travel sealed ("s"),
  // with mutable-content so a notification extension can open them and show them instead. Alerts aren't grouped by chat
  // then, since the chat's id would show.
  const body = JSON.stringify(
    sealKey
      ? {
          aps: {
            alert: plain,
            sound: "default",
            "mutable-content": 1,
            ...(payload.ring ? { "interruption-level": "time-sensitive" } : {}),
          },
          s: sealForInstall(sealKey, { url: payload.url, tag: payload.tag, title: payload.title, body: payload.body }),
        }
      : {
          aps: {
            alert: { title: payload.title, body: payload.body },
            sound: "default",
            "thread-id": payload.tag,
            ...(payload.ring ? { "interruption-level": "time-sensitive" } : {}),
          },
          url: payload.url,
        },
  );
  const res = await postApns(cfg, token, body);
  if (res.status === 200) return;
  // Unregistered (410), or the token itself is bad: this install won't get alerts again.
  if (res.status === 410 || (res.status === 400 && res.reason === "BadDeviceToken")) return dropToken(token);
  console.error("native push failed (ios)", res.status, res.reason);
}

// The provider token is reused for 30 minutes; Apple accepts one for up to an hour.
function apnsJwt(cfg: ApnsConfig): string {
  if (state.apnsJwt && Date.now() - state.apnsJwt.at < 30 * 60_000) return state.apnsJwt.token;
  const token = signJwt({ alg: "ES256", kid: cfg.keyId }, { iss: cfg.teamId, iat: Math.floor(Date.now() / 1000) }, cfg.key, "ES256");
  state.apnsJwt = { token, at: Date.now() };
  return token;
}

// One HTTP/2 connection to Apple, reused. Plain http (the tests' mock) is HTTP/2 without TLS.
function apnsSession(cfg: ApnsConfig): http2.ClientHttp2Session {
  const current = state.session;
  if (current && !current.closed && !current.destroyed) return current;
  const session = http2.connect(cfg.host);
  const clear = () => {
    if (state.session === session) state.session = undefined;
  };
  session.on("error", clear);
  session.on("close", clear);
  // Close the connection after a minute with no alerts; the next one reconnects.
  session.setTimeout(60_000, () => session.close());
  state.session = session;
  return session;
}

function postApns(cfg: ApnsConfig, token: string, body: string): Promise<{ status: number; reason: string }> {
  return new Promise((resolve, reject) => {
    const req = apnsSession(cfg).request({
      ":method": "POST",
      ":path": `/3/device/${encodeURIComponent(token)}`,
      authorization: `bearer ${apnsJwt(cfg)}`,
      "apns-topic": cfg.topic,
      "apns-push-type": "alert",
      "apns-priority": "10",
      "content-type": "application/json",
    });
    let status = 0;
    let reply = "";
    req.setEncoding("utf8");
    req.on("response", (headers) => {
      status = Number(headers[":status"]);
    });
    req.on("data", (chunk: string) => {
      reply += chunk;
    });
    req.on("error", reject);
    req.on("close", () => resolve({ status, reason: reasonOf(reply) }));
    req.setTimeout(TIMEOUT_MS, () => req.close(http2.constants.NGHTTP2_CANCEL));
    req.end(body);
  });
}

function reasonOf(reply: string): string {
  try {
    const parsed = JSON.parse(reply) as { reason?: unknown };
    return typeof parsed.reason === "string" ? parsed.reason : "";
  } catch {
    return "";
  }
}

// ----- JWTs -----

function signJwt(header: object, claims: object, key: KeyObject, alg: "RS256" | "ES256"): string {
  const input = `${Buffer.from(JSON.stringify(header)).toString("base64url")}.${Buffer.from(JSON.stringify(claims)).toString("base64url")}`;
  const data = Buffer.from(input);
  // ES256 signatures are the raw r and s values (ieee-p1363), as JWT expects, not DER.
  const signature = alg === "RS256" ? sign("sha256", data, key) : sign("sha256", data, { key, dsaEncoding: "ieee-p1363" });
  return `${input}.${signature.toString("base64url")}`;
}
