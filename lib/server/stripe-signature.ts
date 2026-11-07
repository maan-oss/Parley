import crypto from "node:crypto";

// Checks a Stripe webhook's Stripe-Signature header: the HMAC-SHA256 of "<t>.<raw body>" with the endpoint's secret, in one of
// the v1 entries, and a timestamp no more than five minutes from now (so a captured request can't be sent again later).
// The body must be the exact bytes Stripe sent: a parsed or re-encoded copy will not match.

export const WEBHOOK_TOLERANCE_SECONDS = 300;
export const WEBHOOK_MAX_BYTES = 65_536;

export function verifyStripeSignature(payload: string, header: string | null, secret: string, nowMs: number): boolean {
  if (!header || header.length > 1024 || !secret) return false;
  let timestamp = Number.NaN;
  const signatures: string[] = [];
  for (const part of header.split(",")) {
    const eq = part.indexOf("=");
    if (eq < 0) continue;
    const name = part.slice(0, eq).trim();
    const value = part.slice(eq + 1).trim();
    if (name === "t") timestamp = Number(value);
    else if (name === "v1") signatures.push(value);
  }
  if (!Number.isInteger(timestamp) || signatures.length === 0) return false;
  if (Math.abs(nowMs / 1000 - timestamp) > WEBHOOK_TOLERANCE_SECONDS) return false;
  const expected = crypto.createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest();
  // Every candidate is compared in constant time, and only well-formed hex can match.
  return signatures.some((sig) => {
    if (!/^[0-9a-f]{64}$/i.test(sig)) return false;
    const got = Buffer.from(sig, "hex");
    return got.length === expected.length && crypto.timingSafeEqual(got, expected);
  });
}
