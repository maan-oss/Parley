// A stand-in for the parts of Stripe that Parley Plus uses, for the end-to-end tests (e2e/subscription*.mjs). It is mounted by
// e2e/mock-services.mjs under /__stripe, and the server is pointed at it with a test key:
//
//   PARLEY_STRIPE_SECRET_KEY=sk_test_mock_1234567 PARLEY_STRIPE_WEBHOOK_SECRET=whsec_mock_secret_1234567 \
//   PARLEY_STRIPE_PRICE_MONTHLY=price_mock_monthly PARLEY_STRIPE_PRICE_ONCE=price_mock_once \
//   PARLEY_STRIPE_API_BASE=http://localhost:3199/__stripe PARLEY_PUBLIC_URL=http://localhost:3100 npm start
//
// It answers the REST calls lib/server/billing.ts makes (customers, checkout sessions, prices, subscriptions, the portal and
// deleting a customer), in Stripe's shapes. Its checkout page is a plain "Pay" button, which completes the session and sends
// Stripe's signed webhooks to Parley, as Stripe does. Every call is logged at /__stripe/__log, so a test can check what was
// sent (and that no price id came from the browser). /__stripe/__reset starts again. /__stripe/__set/<subscription> changes a
// subscription and sends the update, for renewals that fail and periods that end.
import crypto from "node:crypto";

const SECRET = "whsec_mock_secret_1234567";
const WEBHOOK = process.env.PARLEY_MOCK_WEBHOOK_URL ?? "http://localhost:3100/api/billing/webhook";
const ORIGIN = `http://localhost:${Number(process.env.MOCK_PORT ?? 3199)}`;
const DAY = 86_400;

const PRICES = {
  price_mock_monthly: { id: "price_mock_monthly", interval: "month", unit_amount: 9900, currency: "inr" },
  // The one-time price has no interval: it is a single payment, not a subscription.
  price_mock_once: { id: "price_mock_once", interval: null, unit_amount: 49900, currency: "inr" },
};

const state = { n: 0, customers: new Map(), sessions: new Map(), subs: new Map(), idem: new Map(), log: [] };
const now = () => Math.floor(Date.now() / 1000);
const newId = (prefix) => `${prefix}_mock_${(++state.n).toString(36)}${crypto.randomBytes(4).toString("hex")}`;

// A signed webhook, sent after the response (so Parley is never waiting on itself) and with the same bytes that were signed.
function sendWebhook(type, object, { created = now(), eventId = newId("evt") } = {}) {
  const payload = JSON.stringify({ id: eventId, object: "event", type, created, livemode: false, data: { object } });
  const t = now();
  const sig = crypto.createHmac("sha256", SECRET).update(`${t}.${payload}`).digest("hex");
  setTimeout(() => {
    fetch(WEBHOOK, { method: "POST", headers: { "content-type": "application/json", "stripe-signature": `t=${t},v1=${sig}` }, body: payload }).catch(() => {});
  }, 150);
  return eventId;
}

// The subscription as Stripe shows it: its one item carries the price and the period end.
const pub = (s) => ({
  id: s.id,
  object: "subscription",
  customer: s.customer,
  status: s.status,
  created: s.created,
  current_period_end: s.current_period_end,
  cancel_at_period_end: s.cancel_at_period_end,
  livemode: false,
  metadata: s.metadata,
  items: { object: "list", data: [{ id: `si_${s.id}`, object: "subscription_item", price: { id: s.priceId }, current_period_end: s.current_period_end }] },
});

function body(status, data) {
  return { status, data };
}
const errorBody = (status, code, message) => ({ status, data: { error: { type: "invalid_request_error", code, message } } });

function formOf(raw) {
  return new URLSearchParams(raw);
}

// Mounted under /__stripe. `url` is the request's URL, `raw` its body.
export async function stripeStand(req, res, url, raw) {
  const path = url.pathname.replace(/^\/__stripe/, "");
  const send = (out) => {
    res.writeHead(out.status, { "content-type": "application/json", "cache-control": "no-store" });
    res.end(JSON.stringify(out.data));
  };
  const html = (status, markup) => {
    res.writeHead(status, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(markup);
  };

  // Control endpoints for the tests.
  if (req.method === "GET" && path === "/__log") return send(body(200, state.log));
  if (req.method === "POST" && path === "/__reset") {
    state.customers.clear();
    state.sessions.clear();
    state.subs.clear();
    state.idem.clear();
    state.log.length = 0;
    return send(body(200, { ok: true }));
  }
  // Refunds a paid one-time payment: all of it by default, or part of it with ?amount=. Stripe sends charge.refunded.
  if (req.method === "POST" && path.startsWith("/__refund/")) {
    const session = state.sessions.get(path.slice("/__refund/".length));
    if (!session || !session.payment_intent) return send(errorBody(404, "resource_missing", "No such paid payment"));
    const amount = session.amount_total ?? 0;
    const part = Number(url.searchParams.get("amount") ?? amount);
    const refunded = Math.min(part, amount);
    const charge = { object: "charge", id: session.charge, payment_intent: session.payment_intent, customer: session.customer, amount, amount_refunded: refunded, refunded: refunded >= amount, currency: "inr", livemode: false };
    sendWebhook("charge.refunded", charge);
    return send(body(200, { ok: true, amount_refunded: refunded }));
  }
  if (req.method === "POST" && path.startsWith("/__set/")) {
    const s = state.subs.get(path.slice("/__set/".length));
    if (!s) return send(errorBody(404, "resource_missing", "No such subscription"));
    const change = JSON.parse(raw || "{}");
    Object.assign(s, { status: change.status ?? s.status, current_period_end: change.current_period_end ?? s.current_period_end, cancel_at_period_end: change.cancel_at_period_end ?? s.cancel_at_period_end });
    sendWebhook("customer.subscription.updated", pub(s), { created: change.created ?? now() });
    return send(body(200, pub(s)));
  }

  // The hosted pages: checkout (with its Pay button) and the portal.
  if (req.method === "GET" && path.startsWith("/checkout/")) {
    const session = state.sessions.get(path.slice("/checkout/".length));
    if (!session) return html(404, "<!doctype html><title>Not found</title><p>No such checkout.</p>");
    return html(
      200,
      `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Stand-in checkout</title>
       <body style="font:16px system-ui;padding:32px"><h1>Stand-in checkout</h1><p>Total ${(PRICES[session.priceId].unit_amount / 100).toFixed(2)} ${session.currency.toUpperCase()}</p>
       <form method="post" action="/__stripe/checkout/${session.id}/pay"><button type="submit" name="pay">Pay</button></form>
       <p><a href="${session.cancel_url}">Cancel</a></p></body>`,
    );
  }
  if (req.method === "POST" && path.startsWith("/checkout/") && path.endsWith("/pay")) {
    const id = path.slice("/checkout/".length, -"/pay".length);
    const session = state.sessions.get(id);
    if (!session) return html(404, "<!doctype html><p>No such checkout.</p>");
    if (session.status !== "complete") {
      session.status = "complete";
      session.payment_status = "paid";
      if (session.mode === "payment") {
        // A one-time payment: there is no subscription, only the paid session, and the payment it made (a charge refunds against it).
        session.payment_intent = newId("pi");
        session.charge = newId("ch");
        sendWebhook("checkout.session.completed", { ...session, url: undefined });
      } else {
        const subId = newId("sub");
        const s = {
          id: subId,
          object: "subscription",
          customer: session.customer,
          status: "active",
          created: now(),
          current_period_end: now() + 30 * DAY,
          cancel_at_period_end: false,
          livemode: false,
          metadata: session.subscription_metadata,
          priceId: session.priceId,
        };
        state.subs.set(subId, s);
        session.subscription = subId;
        sendWebhook("customer.subscription.created", pub(s));
        sendWebhook("checkout.session.completed", { ...session, url: undefined });
      }
    }
    res.writeHead(303, { location: session.success_url.replace("{CHECKOUT_SESSION_ID}", session.id), "cache-control": "no-store" });
    return res.end();
  }
  if (req.method === "GET" && path.startsWith("/portal/")) {
    return html(200, '<!doctype html><meta charset="utf-8"><title>Stand-in billing portal</title><body style="font:16px system-ui;padding:32px"><h1>Stand-in billing portal</h1></body>');
  }

  // Everything else is the API. Keys are checked as Stripe checks them.
  const auth = req.headers.authorization ?? "";
  if (!/^Bearer sk_test_/.test(auth)) return send(errorBody(401, "api_key_invalid", "Invalid API Key provided"));
  const form = formOf(raw ?? "");
  const idem = req.headers["idempotency-key"];
  if (req.method !== "GET") {
    state.log.push({ at: Date.now(), method: req.method, path, form: Object.fromEntries(form), idempotencyKey: idem ?? null });
    if (idem && state.idem.has(`${path}|${idem}`)) return send(state.idem.get(`${path}|${idem}`));
  }
  const remember = (out) => {
    if (idem && out.status < 500) state.idem.set(`${path}|${idem}`, out);
    return send(out);
  };

  if (req.method === "POST" && path === "/v1/customers") {
    const c = { id: newId("cus"), object: "customer", livemode: false, metadata: { userId: form.get("metadata[userId]") ?? "" } };
    state.customers.set(c.id, c);
    return remember(body(200, c));
  }
  if (req.method === "GET" && path.startsWith("/v1/prices/")) {
    const p = PRICES[decodeURIComponent(path.slice("/v1/prices/".length))];
    if (!p) return send(errorBody(404, "resource_missing", "No such price"));
    return send(
      body(200, {
        id: p.id,
        object: "price",
        active: true,
        currency: p.currency,
        unit_amount: p.unit_amount,
        type: p.interval ? "recurring" : "one_time",
        livemode: false,
        recurring: p.interval ? { interval: p.interval, interval_count: 1 } : null,
      }),
    );
  }
  if (req.method === "POST" && path === "/v1/checkout/sessions") {
    const priceId = form.get("line_items[0][price]") ?? "";
    const price = PRICES[priceId];
    if (!price) return remember(errorBody(400, "resource_missing", "No such price"));
    const mode = form.get("mode");
    if (mode !== "subscription" && mode !== "payment") return remember(errorBody(400, "parameter_invalid_empty", "mode must be subscription or payment"));
    // A subscription needs a recurring price; a payment needs a one-time one. Stripe refuses the other pairings, and so does this.
    const recurring = !!PRICES[priceId].interval;
    if (mode === "subscription" ? !recurring : recurring) return remember(errorBody(400, "parameter_invalid_empty", "the price does not match the mode"));
    const customer = form.get("customer") ?? "";
    if (!state.customers.has(customer)) return remember(errorBody(400, "resource_missing", "No such customer"));
    // Stripe's session ids are letters and digits only (lib/server/billing.ts checks that).
    const id = `cs_test_${crypto.randomBytes(12).toString("hex")}`;
    const session = {
      id,
      object: "checkout.session",
      mode,
      status: "open",
      payment_status: "unpaid",
      customer,
      client_reference_id: form.get("client_reference_id") ?? null,
      subscription: null,
      livemode: false,
      currency: price.currency,
      amount_total: price.unit_amount,
      priceId,
      success_url: form.get("success_url") ?? "",
      cancel_url: form.get("cancel_url") ?? "",
      subscription_metadata: { userId: form.get("subscription_data[metadata][userId]") ?? "" },
      url: `${ORIGIN}/__stripe/checkout/${id}`,
    };
    state.sessions.set(id, session);
    return remember(body(200, session));
  }
  if (req.method === "GET" && path.startsWith("/v1/checkout/sessions/")) {
    const s = state.sessions.get(decodeURIComponent(path.slice("/v1/checkout/sessions/".length)));
    if (!s) return send(errorBody(404, "resource_missing", "No such checkout session"));
    const out = { ...s, url: undefined };
    const expanded = [...url.searchParams.values()];
    if (expanded.includes("subscription") && s.subscription) out.subscription = pub(state.subs.get(s.subscription));
    if (expanded.includes("line_items")) out.line_items = { object: "list", data: [{ id: `li_${s.id}`, object: "item", price: { id: s.priceId }, quantity: 1 }], has_more: false };
    return send(body(200, out));
  }
  if (req.method === "POST" && path === "/v1/billing_portal/sessions") {
    const customer = form.get("customer") ?? "";
    if (!state.customers.has(customer)) return remember(errorBody(400, "resource_missing", "No such customer"));
    return remember(body(200, { id: newId("bps"), object: "billing_portal.session", url: `${ORIGIN}/__stripe/portal/${customer}` }));
  }
  if (req.method === "GET" && path === "/v1/subscriptions") {
    const customer = url.searchParams.get("customer");
    const status = url.searchParams.get("status") ?? "active";
    const limit = Math.min(100, Number(url.searchParams.get("limit") ?? 10));
    const after = url.searchParams.get("starting_after");
    let rows = [...state.subs.values()].filter((s) => s.customer === customer && (status === "all" || s.status === status));
    if (after) {
      const at = rows.findIndex((s) => s.id === after);
      rows = at >= 0 ? rows.slice(at + 1) : [];
    }
    const page = rows.slice(0, limit).map(pub);
    return send(body(200, { object: "list", data: page, has_more: rows.length > page.length }));
  }
  if (path.startsWith("/v1/subscriptions/")) {
    const id = decodeURIComponent(path.slice("/v1/subscriptions/".length));
    const s = state.subs.get(id);
    if (!s) return send(errorBody(404, "resource_missing", "No such subscription"));
    if (req.method === "GET") return send(body(200, pub(s)));
    // Cancel at the period's end, or take that back (the renewal switch on the Plus page).
    if (req.method === "POST") {
      const at = form.get("cancel_at_period_end");
      if (at === "true" || at === "false") {
        s.cancel_at_period_end = at === "true";
        sendWebhook("customer.subscription.updated", pub(s));
      }
      return remember(body(200, pub(s)));
    }
    if (req.method === "DELETE") {
      if (s.status !== "canceled") {
        s.status = "canceled";
        sendWebhook("customer.subscription.deleted", pub(s));
      }
      return remember(body(200, pub(s)));
    }
  }
  if (req.method === "DELETE" && path.startsWith("/v1/customers/")) {
    const id = decodeURIComponent(path.slice("/v1/customers/".length));
    if (!state.customers.has(id)) return remember(errorBody(404, "resource_missing", "No such customer"));
    for (const s of state.subs.values()) if (s.customer === id && s.status !== "canceled") s.status = "canceled";
    state.customers.delete(id);
    return remember(body(200, { id, object: "customer", deleted: true }));
  }
  return send(errorBody(404, "resource_missing", "Not in the stand-in"));
}
