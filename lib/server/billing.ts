// Parley Plus on the server: Stripe Checkout to start Plus (a monthly subscription, or a one-time payment that keeps it for good),
// the Billing Portal to manage a subscription, and the webhook that keeps
// the subscriptions table true. Who has Plus is decided here from that table (plusFor). The rules are in lib/billing-rules.ts.
//
// Stripe is the source of truth for money. The webhook (signed, and deduplicated in the same transaction as the change it
// makes) is what gives or takes Plus. The success page only asks Stripe, with our key, about the session the browser named,
// and only for the signed-in person who started it. Nothing in a URL grants Plus.

import { FOREVER_MS, grantsPlus, isInterval, PAST_DUE_GRACE_MS, type Interval } from "../billing-rules";
import { all, one, run, tx } from "./pg";
import { encodeForm, safeStripeUrl } from "./stripe-form";
import { verifyStripeSignature } from "./stripe-signature";

export type Out<T extends object = object> = ({ ok: true } & T) | { ok: false; code: string; status: number };
const fail = (code: string, status: number): { ok: false; code: string; status: number } => ({ ok: false, code, status });

const DEFAULT_API = "https://api.stripe.com";

export type BillingConfig = {
  apiBase: string;
  key: string;
  live: boolean;
  webhookSecret: string;
  prices: Record<Interval, string>;
  publicUrl: string;
  // The Billing Portal look and rules made for Parley alone. The Stripe account is shared with another app, so Parley names its
  // own configuration instead of leaning on the account default.
  portalConfig?: string;
};

// Every object Parley makes in Stripe carries this, so it can be told apart from the other app on the same account.
const APP = "parley";

// Billing is on only when every value is set. Without them nothing is offered and nothing is charged. A value that is set
// but wrong throws, so a misconfigured server says so instead of quietly giving the wrong access.
export function billingConfig(): BillingConfig | null {
  const env = process.env;
  const key = env.PARLEY_STRIPE_SECRET_KEY?.trim() ?? "";
  const webhookSecret = env.PARLEY_STRIPE_WEBHOOK_SECRET?.trim() ?? "";
  const monthly = env.PARLEY_STRIPE_PRICE_MONTHLY?.trim() ?? "";
  const once = env.PARLEY_STRIPE_PRICE_ONCE?.trim() ?? "";
  const publicUrl = (env.PARLEY_PUBLIC_URL ?? "").trim().replace(/\/+$/, "");
  if (!key || !webhookSecret || !monthly || !once || !publicUrl) return null;
  if (!/^(sk|rk)_(live|test)_[A-Za-z0-9_]{8,200}$/.test(key)) throw new Error("PARLEY_STRIPE_SECRET_KEY is not a Stripe key");
  if (!/^whsec_[A-Za-z0-9_]{8,200}$/.test(webhookSecret)) throw new Error("PARLEY_STRIPE_WEBHOOK_SECRET is not a Stripe webhook secret");
  if (!/^price_[A-Za-z0-9_]{1,200}$/.test(monthly) || !/^price_[A-Za-z0-9_]{1,200}$/.test(once) || monthly === once) {
    throw new Error("PARLEY_STRIPE_PRICE_MONTHLY and PARLEY_STRIPE_PRICE_ONCE must be two different Stripe price ids");
  }
  const portalConfig = env.PARLEY_STRIPE_PORTAL_CONFIG?.trim() || undefined;
  if (portalConfig && !/^bpc_[A-Za-z0-9_]{1,200}$/.test(portalConfig)) throw new Error("PARLEY_STRIPE_PORTAL_CONFIG is not a Billing Portal configuration id");
  const live = key.includes("_live_");
  const apiBase = (env.PARLEY_STRIPE_API_BASE?.trim() || DEFAULT_API).replace(/\/+$/, "");
  const url = new URL(apiBase);
  if (apiBase !== DEFAULT_API) {
    // Another host is for a test key only, and only on this machine or over https. A live key never leaves Stripe's own host.
    const local = url.hostname === "127.0.0.1" || url.hostname === "localhost";
    if (live || !key.includes("_test_") || (url.protocol !== "https:" && !(local && url.protocol === "http:"))) {
      throw new Error("PARLEY_STRIPE_API_BASE can only be changed for a test key, and a live key always uses Stripe's own address");
    }
  }
  return { apiBase, key, live, webhookSecret, prices: { monthly, once }, publicUrl, portalConfig };
}

export function billingEnabled(): boolean {
  try {
    return billingConfig() !== null;
  } catch (err) {
    console.error("billing: configuration is wrong", err instanceof Error ? err.message : "");
    return false;
  }
}

// ----- Stripe's REST API -----

class StripeFailure extends Error {
  constructor(
    readonly status: number,
    readonly code: string | undefined,
  ) {
    super(`stripe ${status}`);
  }
}

async function stripe<T>(
  cfg: BillingConfig,
  method: "GET" | "POST" | "DELETE",
  path: string,
  params?: Record<string, unknown>,
  options: { idempotencyKey?: string } = {},
): Promise<T> {
  const url = new URL(`${cfg.apiBase}${path}`);
  const headers: Record<string, string> = { authorization: `Bearer ${cfg.key}`, "user-agent": "parley-billing" };
  const init: RequestInit = { method, headers, redirect: "error", signal: AbortSignal.timeout(15_000) };
  if (params) {
    const body = encodeForm(params);
    if (method === "GET") url.search = body;
    else {
      init.body = body;
      headers["content-type"] = "application/x-www-form-urlencoded";
    }
  }
  if (options.idempotencyKey) headers["idempotency-key"] = options.idempotencyKey;
  const res = await fetch(url, init);
  const json = (await res.json().catch(() => null)) as (T & { error?: { code?: string } }) | null;
  if (!res.ok) throw new StripeFailure(res.status, json?.error?.code);
  return json as T;
}

type StripeItem = { price?: { id?: string }; current_period_end?: number };
export type StripeSubscription = {
  id: string;
  object?: string;
  customer: string;
  status: string;
  created: number;
  livemode: boolean;
  current_period_end?: number;
  cancel_at_period_end?: boolean;
  metadata?: Record<string, string>;
  items?: { data?: StripeItem[] };
};
type StripeEvent = { id: string; type: string; created: number; livemode: boolean; data?: { object?: unknown } };
type StripeCheckoutSession = {
  id: string;
  mode?: string;
  status?: string;
  payment_status?: string;
  created?: number;
  client_reference_id?: string | null;
  customer?: string | null;
  subscription?: string | StripeSubscription | null;
  payment_intent?: string | null;
  line_items?: { data?: { price?: { id?: string } }[] };
  url?: string | null;
  livemode?: boolean;
};
// A charge, as a refund event shows it: how much was paid and how much refunded, and the payment it belongs to.
type StripeCharge = {
  object?: string;
  payment_intent?: string | null;
  amount?: number;
  amount_refunded?: number;
  refunded?: boolean;
  livemode?: boolean;
};

const SUBSCRIPTION_EVENTS = new Set(["customer.subscription.created", "customer.subscription.updated", "customer.subscription.deleted"]);
// A one-time payment is recorded when Stripe says it is paid (at once for a card, later for a bank transfer).
const ONE_TIME_EVENTS = new Set(["checkout.session.completed", "checkout.session.async_payment_succeeded"]);
// A refund of a one-time payment takes its Plus away (a full refund; a partial one is logged and keeps Plus).
const REFUND_EVENTS = new Set(["charge.refunded"]);
const SESSION_ID = /^cs_(test|live)_[A-Za-z0-9]{8,200}$/;
function logFailure(where: string, err: unknown): void {
  if (err instanceof StripeFailure) console.error(`billing: ${where} failed (Stripe ${err.status}${err.code ? ` ${err.code}` : ""})`);
  else console.error(`billing: ${where} failed`, err instanceof Error ? err.name : "");
}

// Cancelling something Stripe no longer has is done already, so a 404 is not an error here.
async function cancelQuietly(cfg: BillingConfig, subscriptionId: string): Promise<void> {
  try {
    await stripe(cfg, "DELETE", `/v1/subscriptions/${subscriptionId}`, { invoice_now: false, prorate: false });
  } catch (err) {
    if (!(err instanceof StripeFailure && err.status === 404)) throw err;
  }
}

// ----- Limits -----

// A short, per-process limit on starting checkouts and portals. Stripe's own idempotency keys already stop double charges; this
// stops one account from making a flood of Stripe calls.
const recent = new Map<string, number[]>();
function rateOk(key: string, limit = 12, windowMs = 60_000): boolean {
  const now = Date.now();
  if (recent.size > 50_000) recent.clear();
  const hits = (recent.get(key) ?? []).filter((t) => now - t < windowMs);
  if (hits.length >= limit) {
    recent.set(key, hits);
    return false;
  }
  hits.push(now);
  recent.set(key, hits);
  return true;
}

// ----- Prices (shown in the app; Stripe holds them) -----

export type PriceView = { amount: number; currency: string; interval: Interval };
export type PublicPrices = { monthly: PriceView; once: PriceView };
let priceCache: { at: number; value: PublicPrices } | null = null;
let priceFailedAt = 0;
const PRICE_TTL_MS = 3_600_000;
const PRICE_RETRY_MS = 60_000;

async function priceOf(cfg: BillingConfig, id: string, plan: Interval): Promise<PriceView> {
  const p = await stripe<{
    id: string;
    active?: boolean;
    currency?: string;
    unit_amount?: number | null;
    type?: string;
    livemode?: boolean;
    recurring?: { interval?: string; interval_count?: number } | null;
  }>(cfg, "GET", `/v1/prices/${encodeURIComponent(id)}`);
  // A monthly plan is a recurring monthly price; the one-time plan is a one-time price with no recurring part.
  const shapeOk = plan === "once" ? p.type === "one_time" : p.type === "recurring" && p.recurring?.interval === "month" && (p.recurring.interval_count ?? 1) === 1;
  if (p.id !== id || p.active !== true || p.livemode !== cfg.live || !shapeOk || typeof p.currency !== "string" || typeof p.unit_amount !== "number") {
    throw new Error(`price ${plan} is not a live ${plan === "once" ? "one-time" : "monthly"} price`);
  }
  return { amount: p.unit_amount, currency: p.currency.toUpperCase(), interval: plan };
}

// The prices Stripe reports, cached for an hour. If Stripe can't be asked, the last good prices are shown; if there are none,
// the caller shows that prices are unavailable.
// One request to Stripe at a time: callers that arrive while it is in flight share its answer, so a slow Stripe can't be flooded
// by people opening the Plus section.
let priceFlight: Promise<PublicPrices | null> | null = null;
export async function publicPrices(): Promise<PublicPrices | null> {
  const cfg = billingConfig();
  if (!cfg) return null;
  const now = Date.now();
  if (priceCache && now - priceCache.at < PRICE_TTL_MS) return priceCache.value;
  if (now - priceFailedAt < PRICE_RETRY_MS) return priceCache?.value ?? null;
  if (priceFlight) return priceFlight;
  priceFlight = (async () => {
    try {
      const [monthly, once] = await Promise.all([priceOf(cfg, cfg.prices.monthly, "monthly"), priceOf(cfg, cfg.prices.once, "once")]);
      priceCache = { at: Date.now(), value: { monthly, once } };
      return priceCache.value;
    } catch (err) {
      priceFailedAt = Date.now();
      logFailure("prices", err);
      return priceCache?.value ?? null;
    } finally {
      priceFlight = null;
    }
  })();
  return priceFlight;
}

// ----- Who has Plus -----

type GrantRow = { id: string; billing_interval: string; status: string; period_end: number; cancel_at_end: boolean };

async function grantFor(userId: string, now: number): Promise<GrantRow | undefined> {
  const rows = await all<GrantRow>(
    // A monthly subscription is listed ahead of a one-time payment, so its Manage button is shown when both exist.
    "SELECT id, billing_interval, status, period_end, cancel_at_end FROM subscriptions WHERE user_id = ? AND period_end > ? ORDER BY (billing_interval = 'once') ASC, period_end DESC LIMIT 5",
    [userId, now - PAST_DUE_GRACE_MS],
  );
  return rows.find((r) => grantsPlus({ status: r.status, periodEnd: Number(r.period_end), cancelAtEnd: r.cancel_at_end }, now));
}

// Whether the account has Plus right now. The chat and settings checks use this; it reads only our own table.
export async function plusFor(userId: string, now = Date.now()): Promise<boolean> {
  return (await grantFor(userId, now)) !== undefined;
}

// `trial`: without Plus, whether the monthly plan would start with its free month (an account that never had Plus, by any plan).
export type StatusView = { enabled: boolean; plus: boolean; interval?: Interval; status?: string; endsAt?: number; cancelAtEnd?: boolean; trial?: boolean };

// The first month of the monthly plan is free, once per account: an account that has had Plus before (a subscription of any
// state, a one-time payment, a grant) pays from the first day.
export const TRIAL_DAYS = 30;
async function trialOpen(userId: string): Promise<boolean> {
  return !(await one<{ id: string }>("SELECT id FROM subscriptions WHERE user_id = ? LIMIT 1", [userId]));
}

export async function statusFor(userId: string, now = Date.now()): Promise<StatusView> {
  const enabled = billingEnabled();
  const row = await grantFor(userId, now);
  if (!row || !isInterval(row.billing_interval)) return { enabled, plus: false, trial: enabled && (await trialOpen(userId)) };
  return { enabled, plus: true, interval: row.billing_interval, status: row.status, endsAt: Number(row.period_end), cancelAtEnd: row.cancel_at_end };
}

// ----- Checkout -----

async function customerFor(cfg: BillingConfig, userId: string): Promise<string> {
  const have = await one<{ customer_id: string }>("SELECT customer_id FROM billing_customers WHERE user_id = ?", [userId]);
  if (have) return have.customer_id;
  // The same idempotency key returns the same customer if this runs twice, so a retry never makes a second one.
  const created = await stripe<{ id: string }>(cfg, "POST", "/v1/customers", { metadata: { app: APP, userId } }, { idempotencyKey: `customer:${userId}` });
  await run("INSERT INTO billing_customers (user_id, customer_id, created_at) VALUES (?, ?, ?) ON CONFLICT (user_id) DO NOTHING", [userId, created.id, Date.now()]);
  const row = await one<{ customer_id: string }>("SELECT customer_id FROM billing_customers WHERE user_id = ?", [userId]);
  if (!row) throw new Error("customer row missing after insert");
  return row.customer_id;
}

const LIVE_STATUSES = new Set(["active", "trialing", "past_due"]);

// Whether Stripe already has a live subscription for this customer. Our table can lag a payment by a few seconds, so before a
// second subscription is started, Stripe is asked too. A list too long to read is refused rather than risked.
async function stripeHasLiveSubscription(cfg: BillingConfig, customer: string): Promise<boolean> {
  let after: string | undefined;
  for (let page = 0; page < 20; page++) {
    const list = await stripe<{ data: StripeSubscription[]; has_more: boolean }>(cfg, "GET", "/v1/subscriptions", {
      customer,
      status: "all",
      limit: 100,
      starting_after: after,
    });
    if (list.data.some((s) => LIVE_STATUSES.has(s.status))) return true;
    if (!list.has_more || list.data.length === 0) return false;
    after = list.data[list.data.length - 1].id;
  }
  return true;
}

export async function startCheckout(userId: string, plan: Interval): Promise<Out<{ url: string }>> {
  const cfg = billingConfig();
  if (!cfg) return fail("billing.unavailable", 503);
  if (!rateOk(`checkout:${userId}`)) return fail("billing.tooMany", 429);
  try {
    return await tx(async () => {
      // One checkout at a time per account, so two taps can't start two subscriptions.
      await run("SELECT pg_advisory_xact_lock(hashtext(?))", [`billing:${userId}`]);
      if (await plusFor(userId)) return fail("billing.alreadyPlus", 409);
      const customer = await customerFor(cfg, userId);
      if (await stripeHasLiveSubscription(cfg, customer)) return fail("billing.alreadyPlus", 409);
      const trial = plan === "monthly" && (await trialOpen(userId));
      // One key per account, plan and minute: a double tap gets the same session, and a later attempt gets a new one.
      const minute = Math.floor(Date.now() / 60_000);
      const session = await stripe<StripeCheckoutSession>(
        cfg,
        "POST",
        "/v1/checkout/sessions",
        {
          // A monthly plan is a subscription; the one-time plan is a single payment that keeps Plus for good.
          mode: plan === "once" ? "payment" : "subscription",
          customer,
          client_reference_id: userId,
          line_items: [{ price: cfg.prices[plan], quantity: 1 }],
          metadata: { app: APP, userId, plan },
          ...(plan === "once"
            ? { payment_intent_data: { metadata: { app: APP, userId } } }
            : { subscription_data: { metadata: { app: APP, userId }, ...(trial ? { trial_period_days: TRIAL_DAYS } : {}) } }),
          success_url: `${cfg.publicUrl}/settings/plus?checkout=success&session={CHECKOUT_SESSION_ID}`,
          cancel_url: `${cfg.publicUrl}/settings/plus?checkout=cancelled`,
          allow_promotion_codes: false,
        },
        { idempotencyKey: `checkout:${userId}:${plan}:${trial ? "trial" : "paid"}:${minute}` },
      );
      if (typeof session.url !== "string" || !safeStripeUrl(cfg, session.url)) return fail("billing.stripeFailed", 502);
      return { ok: true, url: session.url };
    });
  } catch (err) {
    logFailure("checkout", err);
    return fail("billing.stripeFailed", 502);
  }
}

// The success page asks: did the session the browser named belong to this person, and is its payment or subscription live? It is
// answered from Stripe, and the result is applied only if the session is theirs.
export async function syncCheckout(userId: string, sessionId: string): Promise<Out<{ plus: boolean; pending: boolean }>> {
  if (!SESSION_ID.test(sessionId)) return fail("billing.sessionInvalid", 400);
  const cfg = billingConfig();
  if (!cfg) return fail("billing.unavailable", 503);
  if (!rateOk(`sync:${userId}`, 30)) return fail("billing.tooMany", 429);
  try {
    // Stamped with the time before Stripe is asked. A change Stripe makes after that is newer than this answer, and its webhook
    // (stamped with Stripe's own time) is never overwritten by this write.
    const readAt = Math.floor(Date.now() / 1000);
    const session = await stripe<StripeCheckoutSession>(cfg, "GET", `/v1/checkout/sessions/${sessionId}`, { expand: ["subscription", "line_items"] });
    // Someone else's session, or one that isn't a Plus purchase, reads as not found: nothing about it is revealed.
    if (session.client_reference_id !== userId || (session.mode !== "subscription" && session.mode !== "payment") || session.livemode !== cfg.live) {
      return fail("billing.sessionNotFound", 404);
    }
    if (session.mode === "payment") {
      if (session.status !== "complete" || session.payment_status !== "paid") return { ok: true, plus: await plusFor(userId), pending: true };
      await tx(() => recordOneTime(cfg, session, readAt));
      return { ok: true, plus: await plusFor(userId), pending: false };
    }
    const sub = await subscriptionOf(cfg, session.subscription);
    if (session.status !== "complete" || !sub) return { ok: true, plus: await plusFor(userId), pending: true };
    await tx(() => applySubscription(cfg, sub, readAt));
    return { ok: true, plus: await plusFor(userId), pending: false };
  } catch (err) {
    if (err instanceof StripeFailure && err.status === 404) return fail("billing.sessionNotFound", 404);
    logFailure("sync", err);
    return fail("billing.stripeFailed", 502);
  }
}

async function subscriptionOf(cfg: BillingConfig, value: string | StripeSubscription | null | undefined): Promise<StripeSubscription | null> {
  if (!value) return null;
  if (typeof value === "object") return value;
  if (!/^sub_[A-Za-z0-9_]{1,200}$/.test(value)) return null;
  return stripe<StripeSubscription>(cfg, "GET", `/v1/subscriptions/${value}`);
}

// ----- Manage: the Billing Portal (card, invoices, cancel) -----

export async function portalFor(userId: string): Promise<Out<{ url: string }>> {
  const cfg = billingConfig();
  if (!cfg) return fail("billing.unavailable", 503);
  if (!rateOk(`portal:${userId}`)) return fail("billing.tooMany", 429);
  const row = await one<{ customer_id: string }>("SELECT customer_id FROM billing_customers WHERE user_id = ?", [userId]);
  if (!row) return fail("billing.noSubscription", 404);
  try {
    const session = await stripe<{ url?: string }>(cfg, "POST", "/v1/billing_portal/sessions", {
      customer: row.customer_id,
      return_url: `${cfg.publicUrl}/settings/plus`,
      ...(cfg.portalConfig ? { configuration: cfg.portalConfig } : {}),
    });
    if (typeof session.url !== "string" || !safeStripeUrl(cfg, session.url)) return fail("billing.stripeFailed", 502);
    return { ok: true, url: session.url };
  } catch (err) {
    logFailure("portal", err);
    return fail("billing.stripeFailed", 502);
  }
}

// Ends a monthly subscription when the period it is in runs out (Plus stays on until then), or, `renew`, takes that back.
// Stripe is told first; the table is written from its answer at once, so the page shows the change without waiting for the
// webhook, which writes the same thing when it comes.
export async function setRenewal(userId: string, renew: boolean): Promise<Out<{ cancelAtEnd: boolean; endsAt: number }>> {
  const cfg = billingConfig();
  if (!cfg) return fail("billing.unavailable", 503);
  if (!rateOk(`renewal:${userId}`)) return fail("billing.tooMany", 429);
  const row = await one<{ id: string; period_end: number }>(
    "SELECT id, period_end FROM subscriptions WHERE user_id = ? AND billing_interval = 'monthly' AND status IN ('active', 'trialing', 'past_due') AND period_end > ? ORDER BY period_end DESC LIMIT 1",
    [userId, Date.now()],
  );
  if (!row) return fail("billing.noSubscription", 404);
  try {
    const sub = await stripe<StripeSubscription>(cfg, "POST", `/v1/subscriptions/${encodeURIComponent(row.id)}`, { cancel_at_period_end: !renew });
    const cancelAtEnd = sub.cancel_at_period_end === true;
    await run("UPDATE subscriptions SET cancel_at_end = ?, updated_at = ? WHERE id = ? AND user_id = ?", [cancelAtEnd, Date.now(), row.id, userId]);
    return { ok: true, cancelAtEnd, endsAt: Number(row.period_end) };
  } catch (err) {
    logFailure("renewal", err);
    return fail("billing.renewalFailed", 502);
  }
}

// ----- Webhooks -----

// Stripe's events, handled once each. Returns the HTTP status to answer with: 200 when done (or already done), 400 for a bad
// signature or body, 500 when the change failed (Stripe sends the event again).
export async function handleWebhook(raw: string, signature: string | null): Promise<number> {
  const cfg = billingConfig();
  if (!cfg) return 503;
  if (!verifyStripeSignature(raw, signature, cfg.webhookSecret, Date.now())) return 400;
  let event: StripeEvent;
  try {
    event = JSON.parse(raw) as StripeEvent;
  } catch {
    return 400;
  }
  if (!event || typeof event.id !== "string" || typeof event.type !== "string" || !Number.isFinite(event.created)) return 400;
  // A test event sent to the live endpoint (or the reverse) is acknowledged and not applied.
  if (event.livemode !== cfg.live) return 200;
  try {
    await tx(async () => {
      // The event's record and its change are one transaction: if the change fails, the record goes too, and the retry runs it.
      const fresh = await one<{ id: string }>("INSERT INTO billing_events (id, type, at) VALUES (?, ?, ?) ON CONFLICT (id) DO NOTHING RETURNING id", [
        event.id,
        event.type,
        Date.now(),
      ]);
      if (!fresh) return;
      if (SUBSCRIPTION_EVENTS.has(event.type)) {
        const sub = event.data?.object as StripeSubscription | undefined;
        if (sub && typeof sub.id === "string" && sub.object === "subscription") await applySubscription(cfg, sub, event.created);
      } else if (ONE_TIME_EVENTS.has(event.type)) {
        // The event shows only the session's id, so the session is read from Stripe (with its price) before anything is written.
        const shown = event.data?.object as { id?: unknown; mode?: unknown } | undefined;
        if (shown && typeof shown.id === "string" && SESSION_ID.test(shown.id) && shown.mode === "payment") {
          const session = await stripe<StripeCheckoutSession>(cfg, "GET", `/v1/checkout/sessions/${shown.id}`, { expand: ["line_items"] });
          await recordOneTime(cfg, session, event.created);
        }
      } else if (REFUND_EVENTS.has(event.type)) {
        const charge = event.data?.object as StripeCharge | undefined;
        if (charge?.object === "charge" && typeof charge.payment_intent === "string" && charge.livemode === cfg.live) {
          await revokeOneTime(charge, event.created);
        }
      }
    });
    return 200;
  } catch (err) {
    logFailure("webhook", err);
    return 500;
  }
}

// Records a paid one-time Plus payment as a row that never ends (FOREVER_MS). Keyed by the Checkout session, so the same payment
// recorded twice (the success page and the webhook both see it) makes one row. Only a paid session that belongs to the customer
// it names, for the one price we sell as a one-time price, grants anything. Runs inside a transaction.
async function recordOneTime(cfg: BillingConfig, session: StripeCheckoutSession, eventCreated: number): Promise<void> {
  if (session.mode !== "payment" || session.status !== "complete" || session.payment_status !== "paid" || session.livemode !== cfg.live) return;
  if (typeof session.customer !== "string") return;
  const link = await one<{ user_id: string }>("SELECT user_id FROM billing_customers WHERE customer_id = ?", [session.customer]);
  if (!link || session.client_reference_id !== link.user_id) return;
  if (!(await one("SELECT 1 AS present FROM users WHERE id = ?", [link.user_id]))) return;
  const items = session.line_items?.data ?? [];
  if (items.length !== 1 || items[0].price?.id !== cfg.prices.once) return;
  const now = Date.now();
  // ON CONFLICT keeps a row that already exists: a refunded payment (its row canceled) is not revived by a repeat of its event.
  await run(
    `INSERT INTO subscriptions (id, user_id, customer_id, price_id, billing_interval, status, period_end, cancel_at_end, started, event_created, updated_at, payment_intent)
     VALUES (?, ?, ?, ?, 'once', 'active', ?, false, ?, ?, ?, ?)
     ON CONFLICT (id) DO NOTHING`,
    [
      `once:${session.id}`,
      link.user_id,
      session.customer,
      cfg.prices.once,
      FOREVER_MS,
      Number(session.created ?? eventCreated),
      eventCreated,
      now,
      typeof session.payment_intent === "string" ? session.payment_intent : null,
    ],
  );
  await endMonthlyBesideForever(cfg, link.user_id, now);
}

// Whether the account holds a one-time Plus that stands now (a payment that is not refunded).
async function holdsForever(userId: string, now: number): Promise<boolean> {
  return (await one("SELECT 1 AS present FROM subscriptions WHERE user_id = ? AND billing_interval = 'once' AND status = 'active' AND period_end > ?", [userId, now])) !== undefined;
}

// The account's monthly subscriptions that are live now, oldest first (what a second one is judged against).
async function liveMonthly(userId: string, now: number): Promise<{ id: string }[]> {
  return all<{ id: string }>(
    "SELECT id FROM subscriptions WHERE user_id = ? AND billing_interval <> 'once' AND status IN ('active', 'trialing') AND period_end > ? ORDER BY started ASC, id ASC",
    [userId, now],
  );
}

// Every monthly subscription that could still charge: live, past due (Stripe keeps retrying it) or not yet paid. Used when a
// one-time Plus is held, so none of them keeps charging.
async function openMonthly(userId: string): Promise<{ id: string }[]> {
  return all<{ id: string }>(
    "SELECT id FROM subscriptions WHERE user_id = ? AND billing_interval <> 'once' AND status NOT IN ('canceled', 'incomplete_expired') ORDER BY started ASC, id ASC",
    [userId],
  );
}

// One payment gives Plus for good, so a monthly subscription beside it is ended at once, and logged for a refund of what it
// took after the payment. Only while the one-time Plus stands, so a repeat of an old payment's event ends nothing.
async function endMonthlyBesideForever(cfg: BillingConfig, userId: string, now: number): Promise<void> {
  if (!(await holdsForever(userId, now))) return;
  await endSubscriptions(cfg, (await openMonthly(userId)).map((r) => r.id), now, "forever");
}

// Ends subscriptions in Stripe and in our table, and logs each for a refund check. `reason` is "duplicate" (a second monthly one)
// or "forever" (it is beside a one-time payment). Runs inside a transaction.
async function endSubscriptions(cfg: BillingConfig, ids: string[], now: number, reason: "duplicate" | "forever"): Promise<void> {
  for (const id of ids) {
    await cancelQuietly(cfg, id);
    await run("UPDATE subscriptions SET status = 'canceled', updated_at = ? WHERE id = ?", [now, id]);
    await run("INSERT INTO billing_events (id, type, at) VALUES (?, ?, ?) ON CONFLICT (id) DO NOTHING", [`${reason}:${id}`, `${reason}.cancelled`, now]);
    console.warn(
      reason === "duplicate"
        ? `billing: cancelled a duplicate subscription (${id}); check it for a refund`
        : `billing: ended a subscription (${id}) beside a one-time payment that keeps Plus; check it for a refund`,
    );
  }
}

// A full refund of a one-time payment ends the Plus it gave, at once. A partial refund keeps it, and is logged for a look. Runs
// inside a transaction (the webhook's).
async function revokeOneTime(charge: StripeCharge, eventCreated: number): Promise<void> {
  const amount = Number(charge.amount ?? 0);
  const refunded = Number(charge.amount_refunded ?? 0);
  const full = charge.refunded === true || (amount > 0 && refunded >= amount);
  if (!full) {
    console.warn(`billing: a partial refund of a one-time payment (${charge.payment_intent}) keeps its Plus; check it`);
    return;
  }
  const ended = await all<{ id: string }>(
    "UPDATE subscriptions SET status = 'canceled', updated_at = ? WHERE payment_intent = ? AND billing_interval = 'once' AND status <> 'canceled' RETURNING id",
    [Date.now(), charge.payment_intent],
  );
  for (const row of ended) console.warn(`billing: a one-time payment was refunded in full; its Plus ended (${row.id}, event ${eventCreated})`);
}

// Writes what Stripe says about one subscription, but only for an account we know and only for a plan we sell. Runs inside a
// transaction. An older event never overwrites a newer one (by Stripe's event time). A monthly subscription that leaves the
// account with two live ones is cancelled (the one started first is kept), and one beside a one-time Plus is cancelled too; each
// is logged for a refund.
async function applySubscription(cfg: BillingConfig, sub: StripeSubscription, eventCreated: number): Promise<void> {
  if (sub.livemode !== cfg.live) return;
  const link = await one<{ user_id: string }>("SELECT user_id FROM billing_customers WHERE customer_id = ?", [sub.customer]);
  if (!link) return;
  if (sub.metadata?.userId !== undefined && sub.metadata.userId !== link.user_id) return;
  if (!(await one("SELECT 1 AS present FROM users WHERE id = ?", [link.user_id]))) return;
  // One price, and it is one of ours. Anything else grants nothing.
  const items = sub.items?.data ?? [];
  if (items.length !== 1) return;
  const priceId = items[0].price?.id ?? "";
  const interval: Interval | null = priceId === cfg.prices.monthly ? "monthly" : null;
  if (!interval) return;
  const periodEnd = Number(sub.current_period_end ?? items[0].current_period_end ?? 0) * 1000;
  const now = Date.now();
  await run(
    `INSERT INTO subscriptions (id, user_id, customer_id, price_id, billing_interval, status, period_end, cancel_at_end, started, event_created, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET price_id = EXCLUDED.price_id, billing_interval = EXCLUDED.billing_interval, status = EXCLUDED.status,
       period_end = EXCLUDED.period_end, cancel_at_end = EXCLUDED.cancel_at_end, event_created = EXCLUDED.event_created, updated_at = EXCLUDED.updated_at
     WHERE subscriptions.event_created <= EXCLUDED.event_created`,
    [sub.id, link.user_id, sub.customer, priceId, interval, sub.status, periodEnd, sub.cancel_at_period_end === true, Number(sub.created), eventCreated, now],
  );
  // A monthly subscription beside a one-time Plus is ended (one payment, Plus for good). Otherwise, of two monthly ones, the one
  // started first is kept.
  if (await holdsForever(link.user_id, now)) {
    await endSubscriptions(cfg, (await openMonthly(link.user_id)).map((r) => r.id), now, "forever");
  } else {
    const live = await liveMonthly(link.user_id, now);
    await endSubscriptions(cfg, live.slice(1).map((r) => r.id), now, "duplicate");
  }
}

// ----- Account deletion -----

// Before an account is deleted: cancel its subscriptions and delete its Stripe customer, so nothing keeps charging it. Returns
// false if Stripe couldn't be asked; the deletion then stops, so no one is charged for an account that no longer exists.
export async function closeBillingFor(userId: string): Promise<boolean> {
  try {
    return await tx(async () => {
      // The same lock a checkout holds while it saves its customer. Taking it first means a checkout that is starting finishes
      // (and its customer is saved) before this reads the row, so nothing it creates is missed here.
      await run("SELECT pg_advisory_xact_lock(hashtext(?))", [`billing:${userId}`]);
      const row = await one<{ customer_id: string }>("SELECT customer_id FROM billing_customers WHERE user_id = ?", [userId]);
      if (!row) return true;
      const cfg = billingConfig();
      if (!cfg) return false;
      try {
        let after: string | undefined;
        for (let page = 0; page < 100; page++) {
          let list: { data: StripeSubscription[]; has_more: boolean };
          try {
            list = await stripe(cfg, "GET", "/v1/subscriptions", { customer: row.customer_id, status: "all", limit: 100, starting_after: after });
          } catch (err) {
            // A customer Stripe no longer has has nothing left to cancel. This makes a retried deletion possible after a partial one.
            if (err instanceof StripeFailure && err.status === 404) break;
            throw err;
          }
          for (const s of list.data) if (s.status !== "canceled" && s.status !== "incomplete_expired") await cancelQuietly(cfg, s.id);
          if (!list.has_more || list.data.length === 0) break;
          after = list.data[list.data.length - 1].id;
        }
        try {
          await stripe(cfg, "DELETE", `/v1/customers/${row.customer_id}`);
        } catch (err) {
          if (!(err instanceof StripeFailure && err.status === 404)) throw err;
        }
        return true;
      } catch (err) {
        logFailure("close", err);
        return false;
      }
    });
  } catch (err) {
    logFailure("close", err);
    return false;
  }
}
