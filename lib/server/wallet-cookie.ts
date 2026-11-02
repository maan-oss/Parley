import { sessionFromToken } from "./accounts";

// The cookie that holds every session signed in on this browser (lib/server/wallet.ts), and reading it. Kept apart from the
// rest of the wallet so the proxy (proxy.ts) can read it without loading the rest of the server.

export const WALLET_COOKIE = "parley_accounts";
export const MAX_ACCOUNTS = 5;
export const WALLET_SEP = ".";
const TOKEN = /^[A-Za-z0-9_-]{20,128}$/;

export interface Held {
  token: string;
  userId: string;
  sessionId: string;
}

function tokensOf(wallet: string | undefined, active: string | undefined): string[] {
  const list = (wallet ?? "").split(WALLET_SEP).filter((t) => TOKEN.test(t));
  if (active && TOKEN.test(active) && !list.includes(active)) list.push(active);
  // A wallet never holds more than the limit; anything past it (a cookie written by hand) is ignored.
  return [...new Set(list)].slice(0, MAX_ACCOUNTS + 1);
}

// The sessions a wallet holds that are still signed in, oldest first, one per account. A browser from before the wallet has
// only its session cookie (`active`), which reads as a wallet of one. Guests (a call link's visitors) are never in a wallet.
export async function sessionsOf(wallet: string | undefined, active: string | undefined): Promise<Held[]> {
  const out: Held[] = [];
  for (const token of tokensOf(wallet, active)) {
    const row = await sessionFromToken(token);
    if (!row || row.user_id.startsWith("gu_") || out.some((h) => h.userId === row.user_id)) continue;
    out.push({ token, userId: row.user_id, sessionId: row.id });
  }
  return out;
}
