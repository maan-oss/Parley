// Cloudflare Turnstile, the bot check on sign-up, sign-in and account recovery. It is off until TURNSTILE_SECRET_KEY is
// set, and the browser needs TURNSTILE_SITE_KEY too to show the check. Turnstile's free plan has no request cap.
// Setup: a widget for Parley's domain in the Cloudflare dashboard, and its two keys in the server settings.

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
// Cloudflare's own limit on a token's length. Anything longer is not a token.
const MAX_TOKEN = 2048;

export function turnstileSiteKey(): string | null {
  return process.env.TURNSTILE_SITE_KEY?.trim() || null;
}

// "off": no check is set up. "passed" or "failed": Cloudflare's answer. "unreachable": Cloudflare couldn't be asked.
export type BotCheck = "off" | "passed" | "failed" | "unreachable";

// `action`: the form the check was made for ("signup", "signin"). A token made for another form is refused, so one solved
// check can't be carried from sign-in to opening accounts. A check made without one (older apps) still counts.
export async function checkBot(token: string | undefined, address: string, action?: string): Promise<BotCheck> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return "off";
  if (!token || token.length > MAX_TOKEN) return "failed";
  try {
    const body = new URLSearchParams({ secret, response: token });
    // "direct" is not a real address (see clientAddress), so Cloudflare isn't told it.
    if (address !== "direct") body.set("remoteip", address);
    const res = await fetch(VERIFY_URL, { method: "POST", body, signal: AbortSignal.timeout(5000) });
    const data = (await res.json()) as { success?: boolean; action?: string };
    if (data.success === true && action && data.action && data.action !== action) return "failed";
    return data.success === true ? "passed" : "failed";
  } catch {
    return "unreachable";
  }
}
