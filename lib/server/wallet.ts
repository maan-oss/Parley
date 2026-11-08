import { cookies } from "next/headers";
import { all, one } from "./pg";
import { photoPath } from "@/lib/photo-path";
import { SESSION_COOKIE, SESSION_DAYS, cookieOptions, cookieSecure, lookupSession, revokeDevice, sessionFromToken, userRow } from "./accounts";
import { MAX_ACCOUNTS, WALLET_COOKIE, WALLET_SEP, sessionsOf, type Held } from "./wallet-cookie";
import { supervisionsOf } from "./family-rules";
import { accountLanguage } from "./language";
import { failure, type Failure } from "../i18n/errors";
import { t } from "../i18n";

// More than one account on one browser (Settings → Accounts). WhatsApp allows two accounts on a phone; Parley allows five.
//
// Each signed-in account on this browser has its own session, as any browser's sign-in does (lib/server/accounts.ts). Their
// tokens are kept together in one httpOnly cookie (WALLET_COOKIE), so the page's scripts never see any of them, and the active
// one is also the ordinary session cookie (SESSION_COOKIE). Every server action and route reads only SESSION_COOKIE, so each
// one acts as the active account and nothing else, exactly as before; switching is a server action that copies another
// account's token from the wallet into SESSION_COOKIE. A browser from before this has no wallet: its one session reads as a
// wallet of one.

export { MAX_ACCOUNTS, WALLET_COOKIE, sessionsOf, type Held };
const SEP = WALLET_SEP;

// This browser's signed-in accounts, with the wallet tidied when a session in it has ended (where a cookie can be written).
export async function heldSessions(): Promise<Held[]> {
  const jar = await cookies();
  const raw = jar.get(WALLET_COOKIE)?.value;
  const held = await sessionsOf(raw, jar.get(SESSION_COOKIE)?.value);
  const tidy = held.map((h) => h.token).join(SEP);
  if (tidy !== (raw ?? "")) await writeWallet(held.map((h) => h.token)).catch(() => undefined);
  return held;
}

async function writeWallet(tokens: string[]): Promise<void> {
  const jar = await cookies();
  if (tokens.length === 0) jar.delete(WALLET_COOKIE);
  else jar.set(WALLET_COOKIE, tokens.join(SEP), cookieOptions(await cookieSecure(), SESSION_DAYS * 86_400));
}

async function setActive(token: string | null): Promise<void> {
  const jar = await cookies();
  if (token) jar.set(SESSION_COOKIE, token, cookieOptions(await cookieSecure(), SESSION_DAYS * 86_400));
  else jar.delete(SESSION_COOKIE);
}

// The active account changes to one already signed in here. False when that account isn't.
export async function activateHeld(userId: string): Promise<boolean> {
  const hit = (await heldSessions()).find((h) => h.userId === userId);
  if (!hit) return false;
  await setActive(hit.token);
  return true;
}

// A new sign-in on this browser: its session joins the wallet and becomes the active one. An account the wallet already held
// keeps only the new session; its older one ends here.
export async function adoptSession(token: string, userId: string): Promise<void> {
  const held = await heldSessions();
  for (const h of held) if (h.userId === userId && h.token !== token) await revokeDevice(userId, h.sessionId);
  await writeWallet([...held.filter((h) => h.userId !== userId).map((h) => h.token), token]);
  await setActive(token);
}

// Whether `userId` may join this browser's accounts: refused past MAX_ACCOUNTS, and when family rules say no (a supervised teen
// whose parent hasn't allowed other accounts on their device, lib/family.ts). An account already here is always let back in.
// `userId` is null for an account still being made (sign-up), which no family supervises yet.
export async function mayJoin(userId: string | null): Promise<Failure | null> {
  const held = await heldSessions();
  const others = held.filter((h) => h.userId !== userId);
  if (userId && others.length < held.length) return null;
  if (others.length >= MAX_ACCOUNTS) return failure("accounts.limit", { max: MAX_ACCOUNTS });
  if (others.length === 0) return null;
  const teens = await supervisionsOf([...others.map((h) => h.userId), ...(userId ? [userId] : [])]);
  for (const sup of teens.values()) if (!sup.rules.accounts) return failure("accounts.family");
  return null;
}

// Whether the active account may add another one here, for the Add account row (the same rule as mayJoin).
export async function addRefusal(): Promise<Failure | null> {
  return mayJoin(null);
}

// Takes one account off this browser: its session ends (its alerts and its device keys go with it, as any sign-out's do) and
// it leaves the wallet. When it was the active one, the next account here becomes active. Returns that account, or null when
// nobody is left signed in.
export async function removeHeld(userId: string): Promise<{ next: string | null; removed: boolean }> {
  const jar = await cookies();
  const activeToken = jar.get(SESSION_COOKIE)?.value;
  const held = await heldSessions();
  const gone = held.find((h) => h.userId === userId);
  if (gone) await revokeDevice(userId, gone.sessionId);
  const rest = held.filter((h) => h.userId !== userId);
  await writeWallet(rest.map((h) => h.token));
  const active = rest.find((h) => h.token === activeToken) ?? rest[0] ?? null;
  await setActive(active?.token ?? null);
  return { next: active?.userId ?? null, removed: !!gone };
}

// Every account on this browser signs out.
export async function removeAllHeld(): Promise<string[]> {
  const held = await heldSessions();
  for (const h of held) await revokeDevice(h.userId, h.sessionId);
  await writeWallet([]);
  await setActive(null);
  return held.map((h) => h.userId);
}

// The active session has ended (signed out elsewhere, or run out) while other accounts here are still signed in: the first of
// them becomes active. Returns the active account, or null when nobody here is signed in.
export async function settleActive(): Promise<string | null> {
  const jar = await cookies();
  const activeToken = jar.get(SESSION_COOKIE)?.value;
  // A session that is still good stays active (a guest's too, which no wallet holds).
  const live = activeToken ? await sessionFromToken(activeToken) : undefined;
  if (live) return live.user_id;
  const held = await heldSessions();
  const next = held[0] ?? null;
  // A session that has run out, with no other account here, keeps its cookie: the page that asks may still be open, and the
  // person's next visit must still find the cookie to be told why (lookupSession; HANDOFF section 2.8).
  if (activeToken && !next && (await lookupSession(activeToken)) === "ranOut") return null;
  if (activeToken || next) await setActive(next?.token ?? null).catch(() => undefined);
  return next?.userId ?? null;
}

export interface DeviceAccount {
  id: string;
  name: string;
  handle: string;
  hue: number;
  photo: string;
  // Unread messages, counted as that account's Chats badge counts them (components/parley/shell.tsx, unreadBadge): muted,
  // archived and locked chats, message requests and groups on their safety card are left out.
  unread: number;
  active: boolean;
}

// What the Accounts sheet shows of each account here. An account sees its own profile, so nothing here is more than each
// account would see of itself; it goes only to this browser, which holds all of their sessions.
export async function deviceAccounts(): Promise<DeviceAccount[]> {
  const jar = await cookies();
  const activeToken = jar.get(SESSION_COOKIE)?.value;
  const held = await heldSessions();
  const out: DeviceAccount[] = [];
  for (const h of held) {
    const row = await userRow(h.userId);
    if (!row) continue;
    out.push({
      id: row.id,
      name: row.name,
      handle: row.handle,
      hue: row.hue,
      photo: row.photo ? photoPath(row.photo, row.photo_motion) : "",
      unread: await unreadFor(row.id),
      active: h.token === activeToken,
    });
  }
  return out;
}

// One account's Chats badge, read from its saved copy (lib/server/docs.ts) without loading the copy: the chats' unread counts,
// leaving out what the badge leaves out.
async function unreadFor(userId: string): Promise<number> {
  const now = Date.now();
  const row = await one<{ n: string | number | null }>(
    `SELECT COALESCE(SUM(CASE WHEN (c->>'unread') ~ '^[0-9]+$' THEN (c->>'unread')::bigint ELSE 0 END), 0) AS n
       FROM docs d, json_array_elements(COALESCE(d.json::json->'chats', '[]'::json)) c
      WHERE d.user_id = ?
        AND COALESCE(c->>'archived', 'false') <> 'true'
        AND COALESCE(c->>'locked', 'false') <> 'true'
        AND COALESCE(c->>'mutedUntil', '0') <> 'always'
        AND NOT (CASE WHEN COALESCE(c->>'mutedUntil', '0') ~ '^[0-9]+$' THEN COALESCE(c->>'mutedUntil', '0')::bigint > ? ELSE false END)
        AND (c->>'id') NOT IN (SELECT chat_id FROM chat_members WHERE user_id = ? AND screen IS NOT NULL)`,
    [userId, now, userId],
  );
  return Math.max(0, Number(row?.n ?? 0));
}

// This account's push endpoints (or app install tokens) that another account is signed in on too: alerts there say which
// account they are for (lib/server/push.ts, lib/server/native-push.ts).
export async function sharesDevice(table: "push_subscriptions" | "native_push", userId: string): Promise<Set<string>> {
  const key = table === "push_subscriptions" ? "endpoint" : "token";
  const rows = await all<{ k: string }>(`SELECT DISTINCT s.${key} AS k FROM ${table} s WHERE s.user_id = ? AND EXISTS (SELECT 1 FROM ${table} o WHERE o.${key} = s.${key} AND o.user_id <> s.user_id)`, [userId]);
  return new Set(rows.map((r) => r.k));
}

// An alert to a device where more than one account is signed in says which account it is for, keeps a tag of that account's
// own (so one account's alert never replaces another's), and opens in that account: its address goes through /switch
// (app/switch/page.tsx), which makes that account active first. The same for the Capacitor apps. A ring keeps its tag, which
// the Android app matches to the call it answers (components/parley/call-native.ts).
export async function forAccount<T extends { title: string; tag: string; url: string; ring?: boolean }>(userId: string, payload: T): Promise<T & { account: string; forAccount: string }> {
  const row = await userRow(userId);
  const label = `@${row?.handle ?? ""}`;
  const lang = await accountLanguage(userId);
  return {
    ...payload,
    title: t(lang, "chats.alert.forAccount", { title: payload.title, account: label }),
    tag: payload.ring ? payload.tag : `${userId}:${payload.tag}`,
    url: switchUrl(userId, payload.url),
    account: userId,
    forAccount: label,
  };
}

export function switchUrl(userId: string, url: string): string {
  const next = url.startsWith("/") && !url.startsWith("//") ? url : "/chats";
  return `/switch?to=${encodeURIComponent(userId)}&next=${encodeURIComponent(next)}`;
}
