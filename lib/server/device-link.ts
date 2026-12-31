import { randomInt, randomUUID } from "node:crypto";
import QRCode from "qrcode";
import { all, one, run, tx } from "./pg";
import { emit } from "./bus";
import { deviceLabel } from "./accounts";
import { attemptAllowed, countedAs, randomToken, recordAttempt, sha256 } from "./security";
import type { LinkEvent } from "../protocol";
import { failure, type ErrorCode, type Failure } from "../i18n/errors";

// Linking a new browser without typing a password on it. A signed-in browser shows a QR code and a
// six-digit code, good for two minutes and for one use. The new browser scans or types it, then waits.
// The signed-in browser is asked whether to allow it, naming the new browser and the time. Only once it
// is allowed does the new browser get a session of its own (a new sessions row), made when it next asks.
// Nothing about the account's password or recovery code is involved. The code, the QR token and the new
// browser's secret (an httpOnly cookie) are all kept as SHA-256 hashes.

const LINK_CODE_MS = 120_000;
// Once the new browser has used the code, how long the signed-in browser has to allow or deny it.
const LINK_DECIDE_MS = 120_000;
// Once allowed, how long the new browser has to pick up its session (it asks every second and a half).
const PICKUP_MS = 60_000;
const TOKEN = /^[A-Za-z0-9_-]{32,128}$/;
// Wrong codes: 10 per 15 minutes from one address, like sign-in, and 200 across the whole server, so a
// guesser spreading over many addresses still gets almost nowhere in a code's two minutes.
const WINDOW_MINUTES = 15;
const PER_SOURCE = 10;
const SERVER_WIDE = 200;

type LinkRowState = "open" | "claimed" | "approved" | "denied" | "done" | "cancelled" | "expired";

interface LinkRow {
  id: string;
  user_id: string;
  created_at: number;
  expires_at: number;
  state: LinkRowState;
  device: string | null;
  claimed_at: number | null;
  decided_at: number | null;
}

// Refusals carry an error code (errors.device.*), so the new browser shows them in its own language.
type Fail = Failure;
const fail = (code: ErrorCode, vars?: Record<string, number>): Fail => failure(code, vars);

function tell(userId: string, event: LinkEvent) {
  emit(userId, { type: "link", event });
}

const COLUMNS = "id, user_id, created_at, expires_at, state, device, claimed_at, decided_at";

export interface LinkCode {
  id: string;
  code: string;
  url: string;
  // The QR code's modules, row by row, "1" for dark. The browser draws it.
  qr: { size: number; cells: string };
  expiresAt: number;
}

// A fresh code for this account. Any code it still had open stops working.
export async function startLink(userId: string, origin: string): Promise<LinkCode> {
  const now = Date.now();
  // One transaction: the old codes are closed and the new one is written together, and no other new code can take the same digits.
  return tx<LinkCode>(async () => {
    await run("DELETE FROM device_links WHERE created_at < ?", [now - 86_400_000]);
    for (const old of await all<{ id: string }>("SELECT id FROM device_links WHERE user_id = ? AND state IN ('open', 'claimed')", [userId])) {
      await run("UPDATE device_links SET state = 'cancelled', decided_at = ? WHERE id = ?", [now, old.id]);
      tell(userId, { kind: "closed", id: old.id, reason: "cancelled" });
    }
    // Six digits that no other open code is using right now.
    let code = "";
    do {
      code = String(randomInt(0, 1_000_000)).padStart(6, "0");
    } while (await one("SELECT 1 FROM device_links WHERE code_hash = ? AND state = 'open' AND expires_at > ?", [sha256(code), now]));
    const token = randomToken();
    const id = randomUUID();
    const expiresAt = now + LINK_CODE_MS;
    await run("INSERT INTO device_links (id, user_id, code_hash, qr_hash, created_at, expires_at, state) VALUES (?, ?, ?, ?, ?, ?, 'open')", [
      id,
      userId,
      sha256(code),
      sha256(token),
      now,
      expiresAt,
    ]);
    // Scanning it with a phone's camera opens the sign-in page with the code filled in; Parley's own
    // scanner reads the token out of the same address.
    const url = `${origin}/welcome?link=${token}`;
    const matrix = QRCode.create(url, { errorCorrectionLevel: "M" }).modules;
    let cells = "";
    for (let i = 0; i < matrix.data.length; i++) cells += matrix.data[i] ? "1" : "0";
    return { id, code, url, qr: { size: matrix.size, cells }, expiresAt };
  });
}

export async function cancelLink(userId: string, id: string): Promise<void> {
  if (typeof id !== "string") return;
  const res = await run("UPDATE device_links SET state = 'cancelled', decided_at = ? WHERE id = ? AND user_id = ? AND state IN ('open', 'claimed')", [Date.now(), id, userId]);
  if (Number(res.changes) > 0) tell(userId, { kind: "closed", id, reason: "cancelled" });
}

type Claim = { ok: true; secret: string; device: string; decideBy: number } | Fail;

// The new browser uses a code (typed) or a token (scanned). On success it gets a secret to wait with.
export async function claimLink(input: { code?: string; token?: string }, userAgent: string, source: string): Promise<Claim> {
  // One transaction: the rate limit is checked, and a wrong code counted, before the code is looked at. So a burst of
  // guesses can't all pass the check before the first one is counted.
  return tx<Claim>(async () => {
    const sourceKey = `link:${countedAs(source)}`;
    if (!(await attemptAllowed(sourceKey, PER_SOURCE)) || !(await attemptAllowed("link:*", SERVER_WIDE))) return fail("device.tooManyWrong", { count: WINDOW_MINUTES });
    const token = typeof input.token === "string" ? input.token : "";
    const code = typeof input.code === "string" ? input.code.replace(/\D/g, "") : "";
    let row: LinkRow | undefined;
    if (token) {
      if (!TOKEN.test(token)) return wrong(sourceKey, "device.notParleyQr");
      row = await one<LinkRow>(`SELECT ${COLUMNS} FROM device_links WHERE qr_hash = ?`, [sha256(token)]);
    } else {
      if (!/^\d{6}$/.test(code)) return fail("device.allDigits");
      row = await one<LinkRow>(`SELECT ${COLUMNS} FROM device_links WHERE code_hash = ? ORDER BY created_at DESC LIMIT 1`, [sha256(code)]);
    }
    if (!row) return wrong(sourceKey, token ? "device.notParleyQr" : "device.codeWrong");
    const now = Date.now();
    if (row.state === "cancelled") return fail("device.codeCancelled");
    if (row.state !== "open") return fail("device.codeUsed");
    if (row.expires_at <= now) return fail("device.codeExpired");
    const secret = randomToken();
    const device = deviceLabel(userAgent);
    // The WHERE clause holds the condition: only an open code is claimed, so it can be used once.
    const res = await run("UPDATE device_links SET state = 'claimed', claim_hash = ?, device = ?, claimed_at = ? WHERE id = ? AND state = 'open'", [sha256(secret), device, now, row.id]);
    if (Number(res.changes) === 0) return fail("device.codeUsed");
    tell(row.user_id, { kind: "claimed", id: row.id, device, at: now });
    return { ok: true, secret, device, decideBy: now + LINK_DECIDE_MS };
  });
}

async function wrong(key: string, code: ErrorCode): Promise<Fail> {
  await recordAttempt(key);
  await recordAttempt("link:*");
  return fail(code);
}

type Poll =
  | { state: "waiting"; decideBy: number }
  | { state: "approved"; id: string; userId: string }
  | { state: "denied" | "expired" | "cancelled" | "gone" };

// The new browser asks how its request stands. An allowed request is handed over once: the caller makes
// the session, and the request can't be used again.
export async function pollLink(secret: string): Promise<Poll> {
  if (typeof secret !== "string" || !TOKEN.test(secret)) return { state: "gone" };
  const row = await one<LinkRow>(`SELECT ${COLUMNS} FROM device_links WHERE claim_hash = ?`, [sha256(secret)]);
  if (!row) return { state: "gone" };
  const now = Date.now();
  if (row.state === "claimed") {
    const decideBy = (row.claimed_at ?? now) + LINK_DECIDE_MS;
    if (decideBy > now) return { state: "waiting", decideBy };
    const res = await run("UPDATE device_links SET state = 'expired', decided_at = ? WHERE id = ? AND state = 'claimed'", [now, row.id]);
    if (Number(res.changes) > 0) tell(row.user_id, { kind: "closed", id: row.id, reason: "expired" });
    return { state: "expired" };
  }
  if (row.state === "approved") {
    if ((row.decided_at ?? 0) + PICKUP_MS <= now) {
      await run("UPDATE device_links SET state = 'expired' WHERE id = ? AND state = 'approved'", [row.id]);
      return { state: "expired" };
    }
    const res = await run("UPDATE device_links SET state = 'done' WHERE id = ? AND state = 'approved'", [row.id]);
    if (Number(res.changes) === 0) return { state: "gone" };
    return { state: "approved", id: row.id, userId: row.user_id };
  }
  if (row.state === "denied" || row.state === "expired" || row.state === "cancelled") return { state: row.state };
  return { state: "gone" };
}

// The new browser's session exists now. The sheet on the other device says so.
export function linked(userId: string, id: string, device: string) {
  tell(userId, { kind: "linked", id, device });
}

// The new browser gives up waiting.
export async function withdrawLink(secret: string): Promise<void> {
  if (typeof secret !== "string" || !TOKEN.test(secret)) return;
  const row = await one<LinkRow>(`SELECT ${COLUMNS} FROM device_links WHERE claim_hash = ?`, [sha256(secret)]);
  if (!row || row.state !== "claimed") return;
  const res = await run("UPDATE device_links SET state = 'cancelled', decided_at = ? WHERE id = ? AND state = 'claimed'", [Date.now(), row.id]);
  if (Number(res.changes) > 0) tell(row.user_id, { kind: "closed", id: row.id, reason: "cancelled" });
}

// The signed-in browser allows or refuses the request it was shown.
export async function decideLink(userId: string, id: string, allow: boolean): Promise<{ ok: true } | Fail> {
  if (typeof id !== "string") return fail("device.requestGone");
  const row = await one<LinkRow>(`SELECT ${COLUMNS} FROM device_links WHERE id = ? AND user_id = ?`, [id, userId]);
  if (!row || row.state !== "claimed") return fail("device.requestNotWaiting");
  const now = Date.now();
  if ((row.claimed_at ?? 0) + LINK_DECIDE_MS <= now) {
    await run("UPDATE device_links SET state = 'expired', decided_at = ? WHERE id = ? AND state = 'claimed'", [now, row.id]);
    return fail("device.requestTimedOut");
  }
  // Only a request still waiting can be decided: if it changed since it was read, this decision is refused.
  const res = await run("UPDATE device_links SET state = ?, decided_at = ? WHERE id = ? AND state = 'claimed'", [allow ? "approved" : "denied", now, row.id]);
  if (Number(res.changes) === 0) return fail("device.requestNotWaiting");
  if (!allow) tell(userId, { kind: "closed", id: row.id, reason: "denied" });
  return { ok: true };
}
