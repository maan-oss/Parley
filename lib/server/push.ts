import webpush from "web-push";
import { afterCommit, all, inTx, one, run, tx } from "./pg";
import { attentiveSessions, isAttentive } from "./bus";
import { sendNative } from "./native-push";
import { quietNow } from "./family-rules";
import { forAccount, sharesDevice } from "./wallet";

// Web Push: alerts that reach a person's device when Parley has no open tab for them.
// Keys are generated once and kept in the database, unless the operator sets them in the environment.

interface PushPayload {
  title: string;
  body: string;
  tag: string;
  url: string;
  // An incoming call: urgent, and dropped after a minute (a ring lasts 40 seconds).
  ring?: boolean;
  // The two buttons of an incoming call, in the person's language (the Android ring shows them).
  actions?: { accept: string; decline: string };
  // An incoming call: who is calling (the caller's name, or the group's) and whether it's a video call, for the phone's
  // call system in the Android app (native-push.ts).
  caller?: string;
  video?: boolean;
  // The alert's own words and address, sealed under the account's vault key by one of the person's devices (a reminder,
  // lib/types.ts Reminder). The server can't read it; the service worker opens it on the device and shows it instead of
  // title, body and url, which stay as the plain fallback.
  sealed?: string;
  // A new device asks for the earlier messages (lib/server/history.ts): the device it is, so the app can send them without being
  // opened. The request's id is in the tag ("history-<id>").
  history?: string;
  // A chat set to Silent (Chat info → Notifications): the alert shows without sound or vibration.
  silent?: boolean;
  // A chat's own vibration, as a pattern of milliseconds, where the browser vibrates for alerts (Android).
  vibrate?: number[];
  // A plan's alert: the plan, and its line sealed with the plan's key (public/sw-core.js planOpened).
  plan?: string;
  planNote?: string;
}

export interface PushSubscriptionInput {
  endpoint: string;
  p256dh: string;
  auth: string;
}

interface Keys {
  publicKey: string;
  privateKey: string;
}

type Globals = typeof globalThis & { __parleyVapid?: Keys; __parleyPushReady?: boolean };
const g = globalThis as Globals;

const MAX_DEVICES_PER_ACCOUNT = 20;
const BASE64URL = /^[A-Za-z0-9_-]{10,200}$/;
// The push services browsers use (Chrome and Edge, Firefox, Safari, Windows). The server sends to these only: an
// endpoint is chosen by the browser, so anything else would make the server connect to an address of someone's choosing.
const PUSH_HOSTS = /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com|[a-z0-9-]+\.push\.apple\.com)$/;

async function keys(): Promise<Keys> {
  if (g.__parleyVapid) return g.__parleyVapid;
  const publicKey = process.env.PARLEY_VAPID_PUBLIC;
  const privateKey = process.env.PARLEY_VAPID_PRIVATE;
  if (publicKey && privateKey) return (g.__parleyVapid = { publicKey, privateKey });
  // Read, and created when missing, as one write: two servers starting at once keep one pair.
  return tx(async () => {
    const row = await one<{ value: string }>("SELECT value FROM config WHERE key = 'vapid'");
    if (row) return (g.__parleyVapid = JSON.parse(row.value) as Keys);
    const created = webpush.generateVAPIDKeys();
    await run("INSERT INTO config (key, value) VALUES ('vapid', ?)", [JSON.stringify(created)]);
    return (g.__parleyVapid = created);
  });
}

export async function vapidPublicKey(): Promise<string> {
  return (await keys()).publicKey;
}

async function configure() {
  if (g.__parleyPushReady) return;
  const subject = process.env.PARLEY_VAPID_SUBJECT || "mailto:parley-operator@localhost";
  const k = await keys();
  webpush.setVapidDetails(subject, k.publicKey, k.privateKey);
  g.__parleyPushReady = true;
}

// Whether a subscription a browser sent is one this server will send to: a known push service's https address, and keys of
// the right shape.
export function subscriptionOk(sub: PushSubscriptionInput): boolean {
  let host: URL;
  try {
    host = new URL(sub.endpoint);
  } catch {
    return false;
  }
  if (host.protocol !== "https:" || host.port !== "" || host.username || host.password || sub.endpoint.length > 2048) return false;
  if (!PUSH_HOSTS.test(host.hostname)) return false;
  return BASE64URL.test(sub.p256dh) && BASE64URL.test(sub.auth);
}

// One alert to browsers that aren't an account's devices (a plan's page asked to hear about it, lib/server/plans.ts). A
// subscription the push service says is gone, or refuses this server's key for, is handed to `forget`.
export async function pushToBrowsers(subs: { endpoint: string; p256dh: string; auth: string }[], payload: object, forget: (endpoint: string) => Promise<void>): Promise<void> {
  if (subs.length === 0) return;
  await configure();
  const body = JSON.stringify(payload);
  await Promise.all(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, body, { TTL: 24 * 60 * 60, urgency: "normal" });
      } catch (err) {
        const code = (err as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410 || code === 401 || code === 403) await forget(s.endpoint);
        else console.error("plan push failed", code ?? err);
      }
    }),
  );
}

// Remembers one browser's push subscription for the signed-in device. The row goes when that device's session ends.
export async function saveSubscription(userId: string, sessionId: string, sub: PushSubscriptionInput): Promise<boolean> {
  if (!subscriptionOk(sub)) return false;
  // A browser has one endpoint whichever accounts are signed in on it (Settings → Accounts), so each account keeps its own row
  // for it; another account's row is never taken over. Each row goes when its account's session on that browser ends (see
  // push_subscriptions in db.ts). The save and the trim to the newest devices are one write.
  return tx(async () => {
    const out = await run(
      `INSERT INTO push_subscriptions (endpoint, user_id, session_id, p256dh, auth, created_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(endpoint, user_id) DO UPDATE SET session_id = excluded.session_id, p256dh = excluded.p256dh, auth = excluded.auth`,
      [sub.endpoint, userId, sessionId, sub.p256dh, sub.auth, Date.now()],
    );
    if (Number(out.changes) === 0) return false;
    // Keep only the newest devices for one account.
    await run(
      `DELETE FROM push_subscriptions WHERE user_id = ? AND endpoint NOT IN
         (SELECT endpoint FROM push_subscriptions WHERE user_id = ? ORDER BY created_at DESC LIMIT ?)`,
      [userId, userId, MAX_DEVICES_PER_ACCOUNT],
    );
    return true;
  });
}

export async function deleteSubscription(userId: string, endpoint: string) {
  await run("DELETE FROM push_subscriptions WHERE endpoint = ? AND user_id = ?", [endpoint, userId]);
}

export async function hasSubscription(userId: string, endpoint: string): Promise<boolean> {
  return !!(await one("SELECT 1 FROM push_subscriptions WHERE endpoint = ? AND user_id = ?", [endpoint, userId]));
}

// Sends an alert to one person's devices: each device that can't show it by itself right now.
// - A browser is skipped while it has Parley open where it can alert by itself (on screen, or a computer's tab in the
//   background): the person sees it there. A tab that is only connected, the app in the background, doesn't count
//   (lib/server/bus.ts, attentiveSessions). Their other browsers still get it.
// - An Android app always gets it, and keeps quiet by itself while it is on screen (CallMessagingService.java). The server
//   can't know that as surely: an app frozen or cut off without a word still looks open for up to two minutes, and an alert
//   held back then is never sent again. (Before, any open tab anywhere held back every device: a computer left on with Parley
//   open meant a silent phone.)
// - A call's ring keeps the old rule, the whole person at once: it goes only when nothing of theirs can show the call, since
//   a phone that has begun to ring can't yet be told from afar that the call was answered elsewhere.
// The same alert goes to the person's Capacitor apps (lib/server/native-push.ts), when they have one.
// Inside a transaction the alert waits for the commit (a retried transaction must not alert twice), and the online check
// then is the one that holds at send time.
export function pushToUser(userId: string, payload: PushPayload): Promise<void> {
  if (inTx()) {
    afterCommit(() => void pushNow(userId, payload));
    return Promise.resolve();
  }
  return pushNow(userId, payload);
}

async function pushNow(userId: string, payload: PushPayload): Promise<void> {
  if (payload.ring) {
    if (!(await isAttentive(userId))) {
      void sendNative(userId, payload);
      await sendWeb(userId, payload);
      return;
    }
    // A screen showing Parley rings by itself (the stream). The person's phones ring too, unless they are that screen:
    // a computer left open used to keep every phone quiet, so a call to someone away from their desk never rang. Only apps
    // that hear when the call is answered or ends elsewhere (stopRing) are rung this way.
    void sendNative(userId, payload, await attentiveSessions(userId), { stoppableOnly: true });
    return;
  }
  // A supervised teen's quiet hours (lib/family.ts): no alerts on their devices. A call's ring is the exception, since only
  // their parent's calls ring then (lib/server/calls.ts).
  if (await quietNow(userId)) return;
  const onScreen = await attentiveSessions(userId);
  void sendNative(userId, payload, onScreen);
  await sendWeb(userId, payload, onScreen);
}

// Whether an alert for this person would reach anything now: false only when every device they have set up for alerts is
// showing Parley itself. Lets a caller skip the work of wording an alert nobody would be sent (lib/server/engine.ts).
export async function alertHasSomewhere(userId: string, hasApp: boolean, browserSessions: readonly string[]): Promise<boolean> {
  if (hasApp) return true;
  const onScreen = await attentiveSessions(userId);
  return onScreen.size === 0 || browserSessions.some((s) => !onScreen.has(s));
}

// An alert that matters even with Parley open (a sign-in on a new device): to every device of the person, now.
export async function pushEvenIfOpen(userId: string, payload: PushPayload): Promise<void> {
  void sendNative(userId, payload);
  await sendWeb(userId, payload);
}

// Sends one alert to each device of the person now, whether Parley is open or not, so that "Send a test alert" shows
// whether this person's devices can get alerts at all. Returns how many devices it was sent to (0 when none is set up).
export async function sendTestPush(userId: string, payload: PushPayload): Promise<number> {
  const native = await one<{ n: number }>("SELECT COUNT(*) AS n FROM native_push WHERE user_id = ?", [userId]);
  const web = await all<{ endpoint: string }>("SELECT endpoint FROM push_subscriptions WHERE user_id = ?", [userId]);
  const devices = web.length + Number(native?.n ?? 0);
  if (devices === 0) return 0;
  void sendNative(userId, payload);
  await sendWeb(userId, payload);
  return devices;
}

// `onScreen`: sessions whose browser is showing Parley itself, which are left out.
async function sendWeb(userId: string, payload: PushPayload, onScreen?: ReadonlySet<string>): Promise<void> {
  const subs = (
    await all<{
      endpoint: string;
      p256dh: string;
      auth: string;
      session_id: string;
    }>("SELECT endpoint, p256dh, auth, session_id FROM push_subscriptions WHERE user_id = ?", [userId])
  ).filter((s) => !onScreen?.has(s.session_id));
  if (subs.length === 0) return;
  await configure();
  // Every alert names the account it is for, and the service worker knows whose store to open for a sealed one (sw-core.js).
  const body = JSON.stringify({ ...payload, account: userId });
  const shared = await sharesDevice("push_subscriptions", userId);
  const sharedBody = shared.size ? JSON.stringify(await forAccount(userId, payload)) : body;
  await Promise.all(
    subs.map(async (s) => {
      try {
        // Every alert is high urgency: a push service holds a normal one back while the device sleeps, which is the delay people
        // see when Parley is closed. A ring lasts a minute; a message alert is kept an hour for a device that is offline.
        await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, shared.has(s.endpoint) ? sharedBody : body, { TTL: payload.ring ? 60 : 60 * 60, urgency: "high" });
      } catch (err) {
        // The device has revoked permission or uninstalled: forget it. A 401 or 403 is the push service refusing this server's
        // key for it (made with another key): it never works again, so it goes too, and the browser makes a fresh one the next
        // time Parley opens there (components/parley/push.ts, renewBrowserAlerts).
        const code = (err as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410 || code === 401 || code === 403) {
          await run("DELETE FROM push_subscriptions WHERE endpoint = ?", [s.endpoint]);
          if (code === 401 || code === 403) console.error("push refused, subscription dropped", code, new URL(s.endpoint).hostname);
        } else console.error("push failed", code ?? err);
      }
    }),
  );
}
