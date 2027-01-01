import { all, run } from "./pg";
import { sealAtRest } from "./at-rest";

// India's IT Rules 2021, rule 3(1)(h): what a person gave to register is kept for 180 days after the account is closed. It is
// kept only for an account with an Indian number, only what sign-up asked for (name, username, number, the dates), sealed
// under the server's own key, and read for nothing but a lawful order. Then it goes. The privacy page says so.
const KEEP_MS = 180 * 86_400_000;

export async function keepRegistration(who: { id: string; name: string; handle: string; phone: string; createdAt: number }, now = Date.now()): Promise<void> {
  await run("INSERT INTO closed_accounts (id, record, closed_at) VALUES (?, ?, ?) ON CONFLICT (id) DO NOTHING", [who.id, sealAtRest(JSON.stringify({ ...who, closedAt: now }), `closed:${who.id}`), now]);
}

export async function sweepClosedAccounts(now = Date.now()): Promise<number> {
  return (await all<{ id: string }>("DELETE FROM closed_accounts WHERE closed_at < ? RETURNING id", [now - KEEP_MS])).length;
}
