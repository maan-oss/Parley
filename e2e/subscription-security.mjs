// Parley Plus, attacked. Forged, replayed, stale, and mis-tagged webhooks; checkout and sync used by someone else, with a
// price the browser picked, without a session, or from another site; premium looks chosen without paying, after lapsing,
// and in the grace period; a second live subscription; and deleting the account while paying. Runs against the server and the
// stand-in Stripe in e2e/mock-stripe.mjs (see the header of that file for the environment). Needs PARLEY_URL and DATABASE_URL.
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";
import { DB_URL, withDb } from "./support/db.mjs";

const BASE = process.env.PARLEY_URL ?? "http://localhost:3000";
const MOCK = process.env.MOCK_URL ?? "http://localhost:3199";
const STRIPE = `${MOCK}/__stripe`;
const SECRET = "whsec_mock_secret_1234567";
const CHUNKS = path.join(process.env.PARLEY_DIR ?? process.cwd(), ".next/static/chunks");
const OUT = process.env.OUT ?? path.join(os.tmpdir(), "parley-e2e", "subscription-security");
fs.mkdirSync(OUT, { recursive: true });
if (!DB_URL) throw new Error("DATABASE_URL must be set");
const R = Date.now().toString(36).slice(-5);
const T = 30000;
let failed = 0;
const log = (ok, label, extra = "") => {
  if (!ok) failed += 1;
  console.log(`${ok ? "PASS" : "FAIL"} ${label}${extra ? ` — ${extra}` : ""}`);
};

// ----- helpers -----
function actionId(name) {
  for (const f of fs.readdirSync(CHUNKS).filter((n) => fs.statSync(path.join(CHUNKS, n)).isFile())) {
    const m = new RegExp(`"([0-9a-f]{40,42})",[\\w.]+,void 0,[\\w.]+,"${name}"\\)`).exec(fs.readFileSync(path.join(CHUNKS, f), "utf8"));
    if (m) return m[1];
  }
  throw new Error(`no server action ${name} in ${CHUNKS}`);
}
const callAction = (page, name, args) =>
  page.evaluate(
    async ({ id, args }) => {
      const res = await fetch(location.pathname, { method: "POST", headers: { "Next-Action": id, "Content-Type": "text/plain;charset=UTF-8" }, body: JSON.stringify(args) });
      return res.text();
    },
    { id: actionId(name), args },
  );
// A server action answers with "code" (and a sentence under "error"); the API routes answer { error: "<code>" }. The machine
// code is the "code", or an "error" that is a dotted code rather than a sentence.
const codeIn = (text) => /"code":"([^"]+)"/.exec(text)?.[1] ?? /"error":"([a-z]+\.[A-Za-z]+)"/.exec(text)?.[1] ?? null;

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
const userIdOf = (handle) => withDb(async (db) => (await db.one("SELECT id FROM users WHERE handle = ?", handle)).id);
const customerOf = (userId) => withDb(async (db) => (await db.one("SELECT customer_id FROM billing_customers WHERE user_id = ?", userId))?.customer_id ?? null);
const subsOf = (userId) => withDb((db) => db.all("SELECT id, status, billing_interval, price_id, period_end, event_created FROM subscriptions WHERE user_id = ? ORDER BY started, id", userId));
const liveOf = async (userId) => (await subsOf(userId)).filter((r) => ["active", "trialing", "past_due"].includes(r.status));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// A Stripe event, signed the way Stripe signs it: t=<seconds>,v1=<hmac of "t.payload">.
function signed(type, object, { created = Math.floor(Date.now() / 1000), id = `evt_sec_${crypto.randomBytes(6).toString("hex")}` } = {}) {
  const payload = JSON.stringify({ id, object: "event", type, created, livemode: false, data: { object } });
  const t = Math.floor(Date.now() / 1000);
  const sig = crypto.createHmac("sha256", SECRET).update(`${t}.${payload}`).digest("hex");
  return { payload, header: `t=${t},v1=${sig}`, id };
}
const subObject = ({ id, customer, userId, status = "active", periodEnd, price = "price_mock_monthly", cancel = false }) => ({
  id,
  object: "subscription",
  customer,
  status,
  created: Math.floor(Date.now() / 1000),
  current_period_end: periodEnd ?? Math.floor(Date.now() / 1000) + 30 * 86400,
  cancel_at_period_end: cancel,
  livemode: false,
  metadata: { userId },
  items: { object: "list", data: [{ id: `si_${id}`, object: "subscription_item", price: { id: price }, current_period_end: periodEnd ?? Math.floor(Date.now() / 1000) + 30 * 86400 }] },
});
const hook = (payload, signature) =>
  fetch(`${BASE}/api/billing/webhook`, { method: "POST", headers: { "content-type": "application/json", ...(signature ? { "stripe-signature": signature } : {}) }, body: payload });

// Pays a checkout session the way the stand-in's Pay button does (the server gets the webhooks from the stand-in).
async function pay(sessionUrl) {
  const res = await fetch(`${sessionUrl}/pay`, { method: "POST", redirect: "manual" });
  return res.status;
}
// Starts a checkout as the signed-in page, and returns the response and the stand-in's session id (from its url).
async function checkout(page, body) {
  const r = await page.evaluate(async (b) => {
    const res = await fetch("/api/billing/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });
    return { status: res.status, text: await res.text() };
  }, body);
  const url = /"url":"([^"]+)"/.exec(r.text)?.[1]?.replace(/\\\//g, "/") ?? null;
  return { status: r.status, text: r.text, url, session: url ? url.split("/").pop() : null };
}
const lastSessionPrice = async () => (await (await fetch(`${STRIPE}/__log`)).json()).filter((e) => e.path === "/v1/checkout/sessions").at(-1)?.form?.["line_items[0][price]"];

await fetch(`${STRIPE}/__reset`, { method: "POST" });
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined, args: ["--no-sandbox"] });
const anon = await browser.newContext();

try {
  // ----- users -----
  const ctxA = await browser.newContext({ locale: "en-US" });
  const A = await ctxA.newPage();
  const ua = { name: "Ari Attack", handle: `ari${R}`, pw: "sec-pass-1" };
  await signUp(A, ua);
  const aId = await userIdOf(ua.handle);

  const ctxB = await browser.newContext({ locale: "en-US" });
  const B = await ctxB.newPage();
  const ub = { name: "Bea Bystander", handle: `bea${R}`, pw: "sec-pass-2" };
  await signUp(B, ub);
  const bId = await userIdOf(ub.handle);

  // ----- A pays for monthly (the real flow, without the browser's clicks) -----
  const a1 = await checkout(A, { plan: "monthly" });
  log(a1.status === 200 && !!a1.session, "A starts a monthly checkout");
  const payStatus = await pay(a1.url);
  log(payStatus === 303, "the stand-in's payment completes and sends Stripe's return", `status ${payStatus}`);
  let aSub = null;
  for (let i = 0; i < 30 && !aSub; i++) {
    await sleep(500);
    aSub = (await liveOf(aId))[0] ?? null;
  }
  log(!!aSub && aSub.status === "active", "A's subscription arrives through the signed webhook", JSON.stringify(aSub));
  const aCustomer = await customerOf(aId);
  const aSubId = aSub?.id;

  // ----- webhooks: forged, replayed, stale, mis-tagged -----
  const w1 = await hook(JSON.stringify({ id: "evt_none", type: "customer.subscription.deleted", data: { object: subObject({ id: aSubId, customer: aCustomer, userId: aId, status: "canceled" }) } }));
  log(w1.status === 400, "a webhook with no signature is refused", `status ${w1.status}`);

  const wrong = signed("customer.subscription.deleted", subObject({ id: aSubId, customer: aCustomer, userId: aId, status: "canceled" }));
  const w2 = await hook(wrong.payload, wrong.header.replace(/v1=[0-9a-f]{64}/, `v1=${"0".repeat(64)}`));
  log(w2.status === 400, "a webhook with a forged signature is refused", `status ${w2.status}`);
  log((await liveOf(aId)).length === 1, "the forged cancellation does nothing");

  const big = JSON.stringify({ id: "evt_big", type: "x", pad: "a".repeat(70_000) });
  const w3 = await hook(big, `t=${Math.floor(Date.now() / 1000)},v1=${"0".repeat(64)}`);
  log(w3.status === 413, "an oversized webhook body is refused before anything is read", `status ${w3.status}`);

  const unknown = signed("customer.subscription.created", subObject({ id: `sub_sec_unknown_${R}`, customer: "cus_nobody_here", userId: aId }));
  const w4 = await hook(unknown.payload, unknown.header);
  log(w4.status < 500, "a valid event for a customer we don't know is not an error", `status ${w4.status}`);
  log((await withDb((db) => db.all("SELECT id FROM subscriptions WHERE id = ?", `sub_sec_unknown_${R}`))).length === 0, "...and creates no subscription");

  const mismatch = signed("customer.subscription.created", subObject({ id: `sub_sec_mismatch_${R}`, customer: aCustomer, userId: bId }));
  const w5 = await hook(mismatch.payload, mismatch.header);
  log(w5.status < 500 && (await withDb((db) => db.all("SELECT id FROM subscriptions WHERE id = ?", `sub_sec_mismatch_${R}`))).length === 0, "an event tagged with another user's id is not attached to anyone");
  log((await liveOf(bId)).length === 0, "B gets nothing from A's customer");

  // A stale cancellation (created an hour ago) must not undo a newer active state.
  const staleEvt = signed("customer.subscription.updated", subObject({ id: aSubId, customer: aCustomer, userId: aId, status: "canceled" }), { created: Math.floor(Date.now() / 1000) - 3600 });
  const w6 = await hook(staleEvt.payload, staleEvt.header);
  log(w6.status === 200, "a stale event is accepted (acknowledged) but not applied", `status ${w6.status}`);
  log((await liveOf(aId)).length === 1, "A stays subscribed after a stale cancellation");

  // The same event twice: applied once.
  const replay = signed("customer.subscription.updated", subObject({ id: aSubId, customer: aCustomer, userId: aId, status: "active", periodEnd: Math.floor(Date.now() / 1000) + 90 * 86400 }));
  const r1 = await hook(replay.payload, replay.header);
  const r2 = await hook(replay.payload, replay.header);
  log(r1.status === 200 && r2.status === 200, "a replayed event is acknowledged both times", `${r1.status}, ${r2.status}`);
  log((await subsOf(aId)).length === 1, "a replayed event creates no second row");

  // ----- checkout -----
  const cNoCookie = await anon.request.post(`${BASE}/api/billing/checkout`, { data: { plan: "monthly" }, headers: { origin: BASE } });
  log(cNoCookie.status() === 401, "checkout without a session is refused", `status ${cNoCookie.status()}`);

  // A page can't set Origin itself, so these go out as the request context: A's cookies, another site's Origin.
  const cCross = await ctxA.request.post(`${BASE}/api/billing/checkout`, { data: { plan: "monthly" }, headers: { origin: "https://evil.example" } });
  log(cCross.status() === 403, "a checkout request from another site is refused, even with A's session", `status ${cCross.status()}`);
  const pCross = await ctxA.request.post(`${BASE}/api/billing/portal`, { data: {}, headers: { origin: "https://evil.example" } });
  log(pCross.status() === 403, "a billing portal request from another site is refused", `status ${pCross.status()}`);
  const sCross = await ctxA.request.post(`${BASE}/api/billing/sync`, { data: { session: a1.session }, headers: { origin: "https://evil.example" } });
  log(sCross.status() === 403, "a sync request from another site is refused", `status ${sCross.status()}`);

  const c3 = await checkout(A, { plan: "lifetime" });
  log(c3.status === 400 && codeIn(c3.text) === "billing.badRequest", "an unknown plan is refused");

  // A price chosen in the browser is ignored: the server's choice of plan is the only one.
  const c4 = await checkout(B, { plan: "monthly", price: "price_mock_once", priceId: "price_mock_once", amount: 1 });
  log(c4.status === 200 && (await lastSessionPrice()) === "price_mock_monthly", "a price sent by the browser is ignored (monthly was asked, monthly is charged)", `price ${await lastSessionPrice()}`);

  const c5 = await A.evaluate(async () => (await fetch("/api/billing/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: "{not json" })).status);
  log(c5 === 400, "a malformed checkout body is refused", `status ${c5}`);
  const c6 = await A.evaluate(async () => (await fetch("/api/billing/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ plan: "monthly", pad: "x".repeat(4000) }) })).status);
  log(c6 === 413 || c6 === 400, "an oversized checkout body is refused", `status ${c6}`);

  // ----- sync: someone else's or an unpaid session -----
  const s1 = await A.evaluate(async () => (await fetch("/api/billing/sync", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ session: "../../x" }) })).text());
  log(codeIn(s1) === "billing.sessionInvalid", "a session id that isn't a Stripe session is refused");
  const s2 = await A.evaluate(async () => (await fetch("/api/billing/sync", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ session: "cs_test_0123456789abcdef01234567" }) })).text());
  log(codeIn(s2) === "billing.sessionNotFound", "a well-formed session id that Stripe doesn't know is not found");
  const s3 = await B.evaluate(async (sess) => (await fetch("/api/billing/sync", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ session: sess }) })).text(), a1.session);
  log(codeIn(s3) === "billing.sessionNotFound", "B can't check A's paid session", codeIn(s3) ?? s3.slice(0, 80));
  const s4 = await B.evaluate(async (sess) => (await fetch("/api/billing/sync", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ session: sess }) })).text(), c4.session);
  log(!/"plus":true/.test(s4) && (await liveOf(bId)).length === 0, "an unpaid session grants nothing");
  const s5 = await A.evaluate(async (sess) => (await fetch("/api/billing/sync", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ session: sess }) })).text(), a1.session);
  log(/"plus":true/.test(s5) && (await subsOf(aId)).length === 1, "A checking their own paid session again changes nothing");

  // ----- status and portal -----
  const st0 = await anon.request.get(`${BASE}/api/billing/status`);
  log(st0.status() === 401, "status without a session is refused", `status ${st0.status()}`);
  const stA = await A.evaluate(async () => (await fetch("/api/billing/status")).text());
  const stB = await B.evaluate(async () => (await fetch("/api/billing/status")).text());
  log(/"plus":true/.test(stA) && !/"plus":true/.test(stB), "status answers for the signed-in person only");

  const ctxE = await browser.newContext({ locale: "en-US" });
  const E = await ctxE.newPage();
  await signUp(E, { name: "Eli Nocustomer", handle: `eli${R}`, pw: "sec-pass-3" });
  const pE = await E.evaluate(async () => (await fetch("/api/billing/portal", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" })).text());
  log(codeIn(pE) === "billing.noSubscription", "the billing portal needs a customer first");

  // ----- rate limit -----
  const ctxF = await browser.newContext({ locale: "en-US" });
  const F = await ctxF.newPage();
  await signUp(F, { name: "Fay Flood", handle: `fay${R}`, pw: "sec-pass-4" });
  const statuses = await F.evaluate(async () => {
    const out = [];
    for (let i = 0; i < 14; i++) out.push((await fetch("/api/billing/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ plan: "monthly" }) })).status);
    return out;
  });
  log(statuses.includes(429), "checkout attempts are rate limited", `statuses ${[...new Set(statuses)].join(",")}`);

  // ----- premium looks: only with Plus, and only while Plus holds -----
  const commit = (page, op) => callAction(page, "commit", [op, `sec-${R}`]);
  const bLook = await commit(B, { type: "settings", patch: { wallpaperDefault: "plus-dawn" } });
  log(codeIn(bLook) === "plus.required", "a free account can't choose a premium look (settings)", codeIn(bLook) ?? bLook.slice(0, 80));
  const aLook = await commit(A, { type: "settings", patch: { wallpaperDefault: "plus-dawn" } });
  log(/"ok":true/.test(aLook), "a Plus account can choose a premium look (positive control)", codeIn(aLook) ?? "");
  const bChat = await commit(B, { type: "chat", chatId: "chat_does_not_exist", patch: { wallpaper: "plus-dawn" } });
  log(codeIn(bChat) === "plus.required", "a free account can't set a premium look on a chat", codeIn(bChat) ?? bChat.slice(0, 80));

  // Plus colour sets and browser icons: the same rule. A free account keeps the default; a bad id is refused, whatever it holds.
  const bColour = await commit(B, { type: "settings", patch: { plusTheme: "tide" } });
  log(codeIn(bColour) === "plus.required", "a free account can't choose a Plus colour set", codeIn(bColour) ?? bColour.slice(0, 80));
  const bIcon = await commit(B, { type: "settings", patch: { appIcon: "tide" } });
  log(codeIn(bIcon) === "plus.required", "a free account can't choose a Plus browser icon", codeIn(bIcon) ?? bIcon.slice(0, 80));
  const bDefault = await commit(B, { type: "settings", patch: { plusTheme: "ink", appIcon: "default" } });
  log(/"ok":true/.test(bDefault), "a free account can keep the default colours and icon");
  const bBad = await commit(B, { type: "settings", patch: { plusTheme: 'x"}body{display:none}' } });
  log(codeIn(bBad) === "settings.unavailable", "an unknown colour set is refused, whatever it contains", codeIn(bBad) ?? bBad.slice(0, 80));
  // A colour of one's own ("c-" and six hex digits) is Plus too, and nothing else after "c-" passes.
  const bCustom = await commit(B, { type: "settings", patch: { plusTheme: "c-12ab34" } });
  log(codeIn(bCustom) === "plus.required", "a free account can't choose a colour of its own", codeIn(bCustom) ?? bCustom.slice(0, 80));
  const bCustomBad = await commit(B, { type: "settings", patch: { plusTheme: "c-12ab3g;}" } });
  log(codeIn(bCustomBad) === "settings.unavailable", "a malformed own colour is refused", codeIn(bCustomBad) ?? bCustomBad.slice(0, 80));
  const bBadIcon = await commit(B, { type: "settings", patch: { appIcon: "../../icon" } });
  log(codeIn(bBadIcon) === "settings.unavailable", "an unknown browser icon is refused", codeIn(bBadIcon) ?? bBadIcon.slice(0, 80));
  // Complete looks: the same rule. None ("") is everyone's; a look is Plus; anything else is refused.
  const bWhole = await commit(B, { type: "settings", patch: { plusLook: "dusk" } });
  log(codeIn(bWhole) === "plus.required", "a free account can't choose a complete look", codeIn(bWhole) ?? bWhole.slice(0, 80));
  const bNoLook = await commit(B, { type: "settings", patch: { plusLook: "" } });
  log(/"ok":true/.test(bNoLook), "a free account can keep no look");
  const bBadLook = await commit(B, { type: "settings", patch: { plusLook: 'dusk"]{}' } });
  log(codeIn(bBadLook) === "settings.unavailable", "an unknown look is refused, whatever it contains", codeIn(bBadLook) ?? bBadLook.slice(0, 80));
  // The portrait chat header: the same rule, and only the two known styles.
  const bStyle = await commit(B, { type: "settings", patch: { chatStyle: "portrait" } });
  log(codeIn(bStyle) === "plus.required", "a free account can't choose the portrait chat header", codeIn(bStyle) ?? bStyle.slice(0, 80));
  const bClassic = await commit(B, { type: "settings", patch: { chatStyle: "classic" } });
  log(/"ok":true/.test(bClassic), "a free account can keep the classic chat header");
  const bBadStyle = await commit(B, { type: "settings", patch: { chatStyle: "x" } });
  log(codeIn(bBadStyle) === "settings.unavailable", "an unknown chat header style is refused", codeIn(bBadStyle) ?? bBadStyle.slice(0, 80));
  const aStyle = await commit(A, { type: "settings", patch: { chatStyle: "portrait" } });
  log(/"ok":true/.test(aStyle), "a Plus account can choose the portrait chat header (positive control)", codeIn(aStyle) ?? "");
  // Plus's ringtones, a folder's look and sounds, and pins past three: the same rule, held where they are saved.
  const bRing = await commit(B, { type: "settings", patch: { ringtone: "marimba" } });
  log(codeIn(bRing) === "plus.required", "a free account can't choose a Plus ringtone", codeIn(bRing) ?? bRing.slice(0, 80));
  const bRingBad = await commit(B, { type: "settings", patch: { ringtone: "x" } });
  log(codeIn(bRingBad) === "settings.unavailable", "an unknown ringtone is refused", codeIn(bRingBad) ?? bRingBad.slice(0, 80));
  const bFolder = await commit(B, { type: "folders", folders: [{ id: `f${R}`, name: "Work", chatIds: [], ringtone: "kite" }] });
  log(codeIn(bFolder) === "plus.required", "a free account can't give a folder a ringtone", codeIn(bFolder) ?? bFolder.slice(0, 80));
  const aFolder = await commit(A, { type: "folders", folders: [{ id: `f${R}`, name: "Work", chatIds: [], ringtone: "kite", tone: "pop", wallpaper: "plus-dawn" }] });
  log(/"ok":true/.test(aFolder), "a Plus account can give a folder a look and sounds (positive control)", codeIn(aFolder) ?? "");
  const aFolderBad = await commit(A, { type: "folders", folders: [{ id: `f${R}`, name: "Work", chatIds: [], ringtone: "x", wallpaper: "nope" }] });
  log(/"ok":true/.test(aFolderBad), "a folder's unknown ringtone and theme are dropped, not kept", codeIn(aFolderBad) ?? "");
  const aRing = await commit(A, { type: "settings", patch: { ringtone: "marimba" } });
  log(/"ok":true/.test(aRing), "a Plus account can choose a Plus ringtone (positive control)", codeIn(aRing) ?? "");
  // A ringtone of one's own (made from a video or song, lib/custom-sounds.ts) is Plus's too, and only its own shape is taken.
  const ownSound = `sound:${crypto.randomUUID()}`;
  const bOwn = await commit(B, { type: "settings", patch: { ringtone: ownSound } });
  log(codeIn(bOwn) === "plus.required", "a free account can't ring with a sound of its own", codeIn(bOwn) ?? bOwn.slice(0, 80));
  const aOwnBad = await commit(A, { type: "settings", patch: { ringtone: "sound:../../etc" } });
  log(codeIn(aOwnBad) === "settings.unavailable", "a sound id that isn't one is refused, even with Plus", codeIn(aOwnBad) ?? aOwnBad.slice(0, 80));
  const aOwn = await commit(A, { type: "settings", patch: { ringtone: ownSound } });
  log(/"ok":true/.test(aOwn), "a Plus account can ring with a sound of its own (positive control)", codeIn(aOwn) ?? "");
  const aOwnFolder = await commit(A, { type: "folders", folders: [{ id: `f${R}`, name: "Work", chatIds: [], ringtone: ownSound }] });
  log(/"ok":true/.test(aOwnFolder), "and give a folder one", codeIn(aOwnFolder) ?? "");
  const aColour = await commit(A, { type: "settings", patch: { plusTheme: "tide", appIcon: "ember" } });
  log(/"ok":true/.test(aColour), "a Plus account can choose a colour set and a browser icon (positive control)", codeIn(aColour) ?? "");
  const aWhole = await commit(A, { type: "settings", patch: { plusLook: "tide" } });
  log(/"ok":true/.test(aWhole), "a Plus account can choose a complete look (positive control)", codeIn(aWhole) ?? "");
  const aCustom = await commit(A, { type: "settings", patch: { plusTheme: "c-3a7bd5" } });
  log(/"ok":true/.test(aCustom), "a Plus account can choose a colour of its own (positive control)", codeIn(aCustom) ?? "");
  await sleep(800);
  const own = await A.evaluate(() => ({ theme: document.documentElement.dataset.plusTheme ?? null, css: document.getElementById("plus-custom-theme")?.textContent?.length ?? 0 }));
  log(own.theme === "custom" && own.css > 100, "the page takes its own colour", JSON.stringify(own));
  const aColourBack = await commit(A, { type: "settings", patch: { plusTheme: "tide" } });
  log(/"ok":true/.test(aColourBack), "and back to a colour set", codeIn(aColourBack) ?? "");
  await sleep(800);
  const aTheme = await A.evaluate(() => document.documentElement.dataset.plusTheme ?? null);
  const aTabIcon = await A.evaluate(() => document.querySelector('link[rel~="icon"][type="image/svg+xml"]')?.getAttribute("href") ?? null);
  log(aTheme === "tide", "the page takes the colour set on the spot", `dataset ${aTheme}`);
  const aWholeOn = await A.evaluate(() => document.documentElement.dataset.plusLook ?? null);
  log(aWholeOn === "tide", "the page wears the complete look on the spot", `dataset ${aWholeOn}`);
  log(aTabIcon === "/plus-icons/ember.svg", "the browser tab takes the icon on the spot", `href ${aTabIcon}`);

  // Grace: a missed payment (past due, within a week of the period end) keeps Plus.
  const pastDue = await fetch(`${STRIPE}/__set/${aSubId}`, { method: "POST", headers: { authorization: "Bearer sk_test_mock_1234567", "content-type": "application/x-www-form-urlencoded" }, body: JSON.stringify({ status: "past_due", current_period_end: Math.floor(Date.now() / 1000) - 86400 }) });
  log(pastDue.status === 200, "the stand-in marks A's subscription past due, a day after its period", `status ${pastDue.status}`);
  await sleep(1500);
  const graceLook = await commit(A, { type: "settings", patch: { wallpaperDefault: "plus-lagoon" } });
  log(/"ok":true/.test(graceLook), "a past-due account within the grace keeps Plus");

  // Lapsed: canceled means no premium looks for new picks.
  await fetch(`${STRIPE}/__set/${aSubId}`, { method: "POST", headers: { authorization: "Bearer sk_test_mock_1234567", "content-type": "application/x-www-form-urlencoded" }, body: JSON.stringify({ status: "canceled" }) });
  await sleep(1500);
  const lapsedLook = await commit(A, { type: "settings", patch: { wallpaperDefault: "plus-moss" } });
  log(codeIn(lapsedLook) === "plus.required", "once canceled, A can't choose a premium look any more", codeIn(lapsedLook) ?? lapsedLook.slice(0, 80));
  const stAfter = await A.evaluate(async () => (await fetch("/api/billing/status")).text());
  log(!/"plus":true/.test(stAfter), "status shows no Plus after the cancellation");

  // A lapsed account can't choose a new colour set, and keeps the one it had.
  const lapsedColour = await commit(A, { type: "settings", patch: { plusTheme: "rose" } });
  log(codeIn(lapsedColour) === "plus.required", "once canceled, A can't choose a new colour set", codeIn(lapsedColour) ?? lapsedColour.slice(0, 80));
  await A.reload();
  await A.waitForTimeout(1500);
  const kept = await A.evaluate(() => document.documentElement.dataset.plusTheme ?? null);
  log(kept === "tide", "a lapsed account keeps the colour set it had", `dataset ${kept}`);
  const keptServer = await A.evaluate(async () => (await (await fetch(location.href)).text()).match(/<html[^>]*data-plus-look="([a-z]+)"/)?.[1] ?? null);
  log(keptServer === "tide", "and the page comes from the server already wearing its look", `html ${keptServer}`);

  // ----- duplicate live subscriptions: one is kept, the other is cancelled -----
  const b1 = await checkout(B, { plan: "monthly" });
  await pay(b1.url);
  let bSub = null;
  for (let i = 0; i < 30 && !bSub; i++) {
    await sleep(500);
    bSub = (await liveOf(bId))[0] ?? null;
  }
  log(!!bSub, "B subscribes for real");
  const bCustomer = await customerOf(bId);
  const dup = signed("customer.subscription.created", subObject({ id: `sub_sec_dup_${R}`, customer: bCustomer, userId: bId, price: "price_mock_monthly" }));
  await hook(dup.payload, dup.header);
  await sleep(1500);
  const bLive = await liveOf(bId);
  log(bLive.length === 1, "a second live subscription doesn't stack: one is kept", `live ${bLive.length}`);
  log(bLive[0]?.id === bSub?.id, "the first subscription is the one kept");

  // ----- one time: keeps Plus for good, is recorded once, and can't be stacked on -----
  const ctxC = await browser.newContext({ locale: "en-US" });
  const C = await ctxC.newPage();
  const uc = { name: "Cy Once", handle: `cy${R}`, pw: "sec-pass-6" };
  await signUp(C, uc);
  const cId = await userIdOf(uc.handle);
  const o1 = await checkout(C, { plan: "once" });
  log(o1.status === 200 && !!o1.session, "C starts a one-time checkout");
  log((await lastSessionPrice()) === "price_mock_once", "a one-time checkout is charged the one-time price");
  log((await pay(o1.url)) === 303, "the one-time payment completes");
  let oRow = null;
  for (let i = 0; i < 30 && !oRow; i++) {
    await sleep(500);
    oRow = (await liveOf(cId))[0] ?? null;
  }
  log(oRow?.billing_interval === "once" && oRow?.status === "active" && oRow?.price_id === "price_mock_once", "the one-time payment arrives through the webhook as a row that never ends", JSON.stringify(oRow));
  log(Number(oRow?.period_end) >= Date.UTC(9000, 0, 1), "...and it runs for good");
  const oSync = await C.evaluate(async (sess) => (await fetch("/api/billing/sync", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ session: sess }) })).text(), o1.session);
  log(/"plus":true/.test(oSync) && (await subsOf(cId)).length === 1, "checking the paid session again changes nothing");
  const o2 = await checkout(C, { plan: "monthly" });
  log(codeIn(o2.text) === "billing.alreadyPlus", "someone with a one-time Plus can't start a subscription on top of it");
  // A monthly subscription that arrives beside the one-time payment is ended at once: one payment gives Plus for good, so nothing
  // keeps charging for it. It is logged for a refund check (lib/server/billing.ts, endSubscriptions).
  const cCustomer = await customerOf(cId);
  const late = signed("customer.subscription.created", subObject({ id: `sub_sec_late_${R}`, customer: cCustomer, userId: cId, price: "price_mock_monthly" }));
  await hook(late.payload, late.header);
  let lateRow = null;
  for (let i = 0; i < 20; i++) {
    await sleep(300);
    lateRow = (await subsOf(cId)).find((r) => r.id === `sub_sec_late_${R}`);
    if (lateRow?.status === "canceled") break;
  }
  log(lateRow?.status === "canceled", "a monthly subscription that arrives beside a one-time payment is ended, not kept", JSON.stringify(lateRow ?? null));
  log((await subsOf(cId)).find((r) => r.billing_interval === "once")?.status === "active", "...and the one-time Plus stands");
  // A signed "paid" event for a session Stripe doesn't know grants nothing.
  const forged = signed("checkout.session.completed", { id: "cs_test_0123456789abcdef01234567", object: "checkout.session", mode: "payment" });
  const fo = await hook(forged.payload, forged.header);
  log(fo.status >= 400, "a signed payment event for a session Stripe doesn't know grants nothing", `status ${fo.status}`);
  log((await subsOf(cId)).filter((r) => r.billing_interval === "once").length === 1, "...and adds no one-time row");

  // Refunds: a partial refund keeps the one-time Plus; a full refund ends it at once, and a repeat of its paid event doesn't bring it back.
  const partial = await fetch(`${STRIPE}/__refund/${o1.session}?amount=100`, { method: "POST" });
  await sleep(800);
  log(partial.status === 200 && (await subsOf(cId)).find((r) => r.billing_interval === "once")?.status === "active", "a partial refund keeps the one-time Plus");
  const full = await fetch(`${STRIPE}/__refund/${o1.session}`, { method: "POST" });
  let oneAfter = null;
  for (let i = 0; i < 20; i++) {
    await sleep(300);
    oneAfter = (await subsOf(cId)).find((r) => r.billing_interval === "once");
    if (oneAfter?.status === "canceled") break;
  }
  log(full.status === 200 && oneAfter?.status === "canceled", "a full refund ends the one-time Plus at once", JSON.stringify(oneAfter ?? null));
  const repeatPaid = signed("checkout.session.completed", { id: o1.session, object: "checkout.session", mode: "payment" });
  await hook(repeatPaid.payload, repeatPaid.header);
  await sleep(800);
  log((await subsOf(cId)).find((r) => r.billing_interval === "once")?.status === "canceled", "a repeat of the paid event does not bring a refunded payment back");
  await C.goto(`${BASE}/settings/plus`);
  log(await C.locator("[data-plus-try]").filter({ hasText: "Get Parley Plus" }).waitFor({ timeout: T }).then(() => true, () => false), "after a full refund the account can choose a plan again (with no second free month)");
  await ctxC.close();

  // ----- a one-time and a monthly checkout open together: the one-time payment ends the monthly subscription -----
  const ctxRace = await browser.newContext({ locale: "en-US" });
  const raceP = await ctxRace.newPage();
  const ue = { name: "Eve Both", handle: `eve${R}`, pw: "sec-pass-7" };
  await signUp(raceP, ue);
  const eId = await userIdOf(ue.handle);
  const eOnce = await checkout(raceP, { plan: "once" });
  const eMonthly = await checkout(raceP, { plan: "monthly" });
  log(eOnce.status === 200 && eMonthly.status === 200, "raceP starts a one-time and a monthly checkout while neither is paid");
  await pay(eMonthly.url);
  for (let i = 0; i < 30 && (await liveOf(eId)).length === 0; i++) await sleep(500);
  log((await liveOf(eId)).length === 1, "raceP's monthly subscription starts");
  await pay(eOnce.url);
  let eMonthlyRow = null;
  for (let i = 0; i < 30; i++) {
    await sleep(300);
    eMonthlyRow = (await subsOf(eId)).find((r) => r.billing_interval === "monthly");
    if (eMonthlyRow?.status === "canceled") break;
  }
  log(eMonthlyRow?.status === "canceled", "a one-time payment that lands beside a monthly subscription ends the monthly one", JSON.stringify(eMonthlyRow ?? null));
  log((await subsOf(eId)).find((r) => r.billing_interval === "once")?.status === "active", "...and the one-time Plus stands");
  await ctxRace.close();

  // ----- deleting the account while paying -----
  const ctxD = await browser.newContext({ locale: "en-US" });
  const D = await ctxD.newPage();
  const ud = { name: "Dan Deleter", handle: `dan${R}`, pw: "sec-pass-5" };
  await signUp(D, ud);
  const dId = await userIdOf(ud.handle);
  const d1 = await checkout(D, { plan: "monthly" });
  await pay(d1.url);
  for (let i = 0; i < 30 && (await liveOf(dId)).length === 0; i++) await sleep(500);
  log((await liveOf(dId)).length === 1, "D is subscribed before deleting the account");
  const beforeDel = (await (await fetch(`${STRIPE}/__log`)).json()).length;
  const del = await callAction(D, "deleteAccount", [ud.pw]);
  log(/"ok":true/.test(del) || /"next"/.test(del), "deleting the account succeeds", del.slice(0, 80));
  const dStill = await withDb((db) => db.all("SELECT id FROM users WHERE id = ?", dId));
  log(dStill.length === 0, "the account is gone");
  const newEntries = (await (await fetch(`${STRIPE}/__log`)).json()).slice(beforeDel);
  log(newEntries.some((e) => e.method === "DELETE" && e.path.startsWith("/v1/customers/")), "the Stripe customer is deleted with it");
  log(newEntries.some((e) => e.method === "DELETE" && e.path.startsWith("/v1/subscriptions/")), "the subscription is cancelled first");

  await ctxA.close();
  await ctxB.close();
  await ctxE.close();
  await ctxF.close();
} catch (err) {
  failed += 1;
  console.log(`FAIL unexpected: ${err?.stack ?? err}`);
} finally {
  await browser.close();
}

if (failed) {
  console.log(`${failed} failed — ${OUT}`);
  process.exit(1);
}
console.log("subscription security checks passed");
