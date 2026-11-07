// The pure helpers of the Stripe client: the form encoding Stripe takes, and the check on the links it gives back. No
// network and no database here, so they are unit tested directly (e2e/billing-unit.mjs).

const STRIPE_HOSTS = new Set(["checkout.stripe.com", "billing.stripe.com"]);

// Stripe takes form-encoded bodies with nested keys written out: items[0][price]=price_..., metadata[userId]=...
export function encodeForm(params: Record<string, unknown>): string {
  const out = new URLSearchParams();
  const walk = (name: string, value: unknown): void => {
    if (value === undefined || value === null) return;
    if (Array.isArray(value)) value.forEach((item, i) => walk(`${name}[${i}]`, item));
    else if (typeof value === "object") for (const [key, inner] of Object.entries(value)) walk(`${name}[${key}]`, inner);
    else out.append(name, String(value));
  };
  for (const [name, value] of Object.entries(params)) walk(name, value);
  return out.toString();
}

// A link Stripe gives back is followed only if it is Stripe's own, over https (or plain http to a test address on a test key).
export function safeStripeUrl(cfg: { apiBase: string; live: boolean }, raw: string): boolean {
  let u: URL;
  try {
    u = new URL(raw);
  } catch {
    return false;
  }
  const apiHost = new URL(cfg.apiBase).hostname;
  const hostOk = STRIPE_HOSTS.has(u.hostname) || (!cfg.live && u.hostname === apiHost);
  const protocolOk = u.protocol === "https:" || (!cfg.live && u.protocol === "http:");
  return hostOk && protocolOk && !u.username && !u.password;
}
