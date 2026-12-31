import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { one, run } from "./pg";

// Password hashing with scrypt. The cost and the salt are stored with the hash, so the cost can go up again later: a password
// kept at an older cost is still checked at that one, and kept again at today's as its owner next signs in (needsRehash).
// 32 MB and three rounds a try (OWASP's figures for scrypt): what a stolen list of hashes would cost to work through.
const COST = { N: 32768, r: 8, p: 3 } as const;

function derive(password: string, salt: Buffer, length: number, cost: { N: number; r: number; p: number }): Promise<Buffer> {
  return new Promise((resolve, reject) => scrypt(password, salt, length, { ...cost, maxmem: 256 * cost.N * cost.r }, (err, key) => (err ? reject(err) : resolve(key))));
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt, 64, COST);
  return `scrypt$${COST.N}$${COST.r}$${COST.p}$${salt.toString("base64")}$${key.toString("base64")}`;
}

export function needsRehash(stored: string): boolean {
  return !stored.startsWith(`scrypt$${COST.N}$${COST.r}$${COST.p}$`);
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const parts = stored.split("$");
  // The first ones were kept without their cost, at Node's own (N 16384, r 8, p 1).
  const [N, r, p] = parts.length === 6 ? parts.slice(1, 4).map(Number) : [16384, 8, 1];
  const [saltB64, hashB64] = parts.slice(-2);
  if (parts[0] !== "scrypt" || (parts.length !== 3 && parts.length !== 6) || !saltB64 || !hashB64) return false;
  const expected = Buffer.from(hashB64, "base64");
  const key = await derive(password, Buffer.from(saltB64, "base64"), expected.length, { N, r, p });
  return key.length === expected.length && timingSafeEqual(key, expected);
}

// The same work for a username nobody has, so how long an answer takes says nothing about who is on Parley.
let nobody: Promise<string> | null = null;
export async function verifyNobody(password: string): Promise<false> {
  nobody ??= hashPassword(randomToken());
  await verifyPassword(password, await nobody);
  return false;
}

// Session tokens and recovery codes are random and high-entropy, so a plain SHA-256 is enough to store them.
export function sha256(value: string): string {
  return createHash("sha256").update(value).digest("hex");
}

export function randomToken(): string {
  return randomBytes(32).toString("base64url");
}

const CODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

// Recovery code shown once at sign-up: 16 characters in four groups.
export function newRecoveryCode(): string {
  const bytes = randomBytes(16);
  let raw = "";
  for (const b of bytes) raw += CODE_ALPHABET[b % CODE_ALPHABET.length];
  return raw.match(/.{4}/g)!.join("-");
}

export function normaliseCode(code: string): string {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, "").match(/.{1,4}/g)?.join("-") ?? "";
}

// Base32 (RFC 4648) for authenticator-app secrets.
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

function base32Encode(buf: Buffer): string {
  let bits = 0;
  let value = 0;
  let out = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      out += B32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}

function base32Decode(text: string): Buffer {
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const ch of text.replace(/=+$/, "").toUpperCase()) {
    const idx = B32.indexOf(ch);
    if (idx < 0) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export function newTotpSecret(): string {
  return base32Encode(randomBytes(20));
}

function hotp(secret: Buffer, counter: number): string {
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(counter));
  const digest = createHmac("sha1", secret).update(msg).digest();
  const offset = digest[digest.length - 1] & 0x0f;
  const code = ((digest[offset] & 0x7f) << 24) | (digest[offset + 1] << 16) | (digest[offset + 2] << 8) | digest[offset + 3];
  return String(code % 1_000_000).padStart(6, "0");
}

// The 30-second step a code belongs to, when it is the current code or one either side of it (for clock drift),
// otherwise null. Callers keep the last step used, so one code can't be accepted twice (replay).
export function totpStep(secretB32: string, code: string, now = Date.now()): number | null {
  const clean = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(clean)) return null;
  const secret = base32Decode(secretB32);
  const counter = Math.floor(now / 1000 / 30);
  for (const drift of [-1, 0, 1]) {
    const expected = hotp(secret, counter + drift);
    if (expected.length === clean.length && timingSafeEqual(Buffer.from(expected), Buffer.from(clean))) return counter + drift;
  }
  return null;
}

export function totpUri(account: string, secretB32: string): string {
  return `otpauth://totp/Parley:${encodeURIComponent(account)}?secret=${secretB32}&issuer=Parley&algorithm=SHA1&digits=6&period=30`;
}

// Attempt limiter for sign-in, recovery and device-link codes: 10 tries per 15 minutes per key (or `max`, for a wider
// key such as every wrong link code on the server). The counts are in the database, so a restart doesn't clear them.
// The scheduler clears the ones that have expired (sweepAttempts).
const ATTEMPT_WINDOW_MS = 15 * 60_000;

function attemptRow(key: string): Promise<{ count: number; reset_at: number } | undefined> {
  return one<{ count: number; reset_at: number }>("SELECT count, reset_at FROM attempts WHERE key = ?", [key]);
}

export async function attemptAllowed(key: string, max = 10): Promise<boolean> {
  const row = await attemptRow(key);
  if (!row || row.reset_at < Date.now()) return true;
  return row.count < max;
}

export async function recordAttempt(key: string): Promise<void> {
  const now = Date.now();
  // One statement, so two failures at once can't both start a new window or both miss the count. A key with no window,
  // or one whose window has passed, starts again at 1; otherwise its count goes up by 1.
  await run(
    "INSERT INTO attempts (key, count, reset_at) VALUES (?, 1, ?) ON CONFLICT (key) DO UPDATE SET count = CASE WHEN attempts.reset_at < ? THEN 1 ELSE attempts.count + 1 END, reset_at = CASE WHEN attempts.reset_at < ? THEN EXCLUDED.reset_at ELSE attempts.reset_at END",
    [key, now + ATTEMPT_WINDOW_MS, now, now],
  );
}

export async function clearAttempts(key: string): Promise<void> {
  await run("DELETE FROM attempts WHERE key = ?", [key]);
}

export async function sweepAttempts(now = Date.now()): Promise<void> {
  await run("DELETE FROM attempts WHERE reset_at < ?", [now]);
}

// A sliding-window limit for everyday actions, per key (a person, an address): at most `max` in `windowMs`.
// Returns false, and records nothing, when the key is over its limit.
type Windows = Map<string, { times: number[]; until: number }>;
const windowGlobal = globalThis as typeof globalThis & { __parleyTurns?: Windows; __parleySpent?: Map<string, { used: number; until: number }>; __parleySwept?: number };
const windows: Windows = (windowGlobal.__parleyTurns ??= new Map());
const spent = (windowGlobal.__parleySpent ??= new Map());

// Keys whose time has passed are cleared once a minute, however many there are, so a flood of new keys (each from its own
// address) costs one pass a minute and not one a request. Past the most kept, the oldest go first.
const MOST_KEYS = 100_000;
function sweepTurns(now: number): void {
  if (now - (windowGlobal.__parleySwept ?? 0) >= 60_000) {
    windowGlobal.__parleySwept = now;
    for (const kept of [windows, spent]) for (const [k, v] of kept) if (v.until <= now) kept.delete(k);
  }
  for (const kept of [windows, spent]) {
    while (kept.size > MOST_KEYS) {
      const first = kept.keys().next().value;
      if (first === undefined) break;
      kept.delete(first);
    }
  }
}

export function takeTurn(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  sweepTurns(now);
  const kept = windows.get(key) ?? { times: [], until: 0 };
  // Oldest first, so those that have passed are at the front.
  let past = 0;
  while (past < kept.times.length && now - kept.times[past] >= windowMs) past++;
  if (past) kept.times.splice(0, past);
  if (kept.times.length >= max) {
    windows.set(key, kept);
    return false;
  }
  kept.times.push(now);
  kept.until = now + windowMs;
  windows.set(key, kept);
  return true;
}

// The same for an amount (bytes) rather than a number of times, in windows that start with the first of them.
export function spend(key: string, amount: number, max: number, windowMs: number): boolean {
  const now = Date.now();
  sweepTurns(now);
  let kept = spent.get(key);
  if (!kept || kept.until <= now) kept = { used: 0, until: now + windowMs };
  if (kept.used + amount > max) return false;
  kept.used += amount;
  spent.set(key, kept);
  return true;
}

// The address a request came from. Behind Parley's reverse proxy the proxy adds its own entry at the END of
// X-Forwarded-For, so the last entry is the one to trust; the first entry is whatever the client typed.
export function clientAddress(headers: Headers): string {
  const forwarded = (headers.get("x-forwarded-for") ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  const address = forwarded[forwarded.length - 1] ?? headers.get("x-real-ip")?.trim() ?? "";
  return address.slice(0, 64) || "direct";
}

// Counts one try against a key in the shared attempts table, in one statement, and says whether it is within `max` for
// the window. Unlike takeTurn, the count is kept in the database, so every server sees the same numbers.
export async function takeAttempt(key: string, max: number, windowMs: number): Promise<boolean> {
  const now = Date.now();
  const row = await one<{ count: number }>(
    `INSERT INTO attempts (key, count, reset_at) VALUES (?, 1, ?)
       ON CONFLICT (key) DO UPDATE SET
         count = CASE WHEN attempts.reset_at < ? THEN 1 ELSE attempts.count + 1 END,
         reset_at = CASE WHEN attempts.reset_at < ? THEN EXCLUDED.reset_at ELSE attempts.reset_at END
       RETURNING count`,
    [key, now + windowMs, now, now],
  );
  return Number(row?.count ?? 1) <= max;
}

// An IPv6 address's first groups, as a network: "2001:db8:1:2::/64" for four.
function v6Network(address: string, groups: number): string {
  const [head, tail = ""] = address.toLowerCase().split("%")[0].split("::");
  const first = head ? head.split(":") : [];
  const last = address.includes("::") && tail ? tail.split(":") : [];
  const all = address.includes("::") ? [...first, ...Array<string>(Math.max(0, 8 - first.length - last.length)).fill("0"), ...last] : first;
  return `${all.slice(0, groups).map((g) => g.replace(/^0+(?=.)/, "")).join(":")}::/${groups * 16}`;
}

// The address limits are counted by. One home or phone on IPv6 has a whole /64 to itself and can make every request from another
// address in it, so all of it counts as one; an IPv4 address is its own.
export function limitAddress(headers: Headers): string {
  return countedAs(clientAddress(headers));
}
export function countedAs(address: string): string {
  const v4 = /^::ffff:(\d{1,3}(?:\.\d{1,3}){3})$/i.exec(address)?.[1] ?? address;
  return v4.includes(":") && !/^::1$/.test(v4) ? v6Network(v4, 4) : v4;
}

// The network a request came from, for limits that cover a block of addresses: an IPv4 /24, an IPv6 /48. A request from this
// machine (a loopback address, or "direct" when no address was sent: local tests and tools) has no network, so it isn't limited
// this way. Visitors reach Parley through the proxy with their own address, so no visitor is a loopback address.
export function networkOf(address: string): string | null {
  if (address === "direct" || /^(127\.|::1$|::ffff:127\.)/.test(address)) return null;
  const plain = address.replace(/^::ffff:(?=\d+\.)/i, "");
  const v4 = /^(\d{1,3}\.\d{1,3}\.\d{1,3})\.\d{1,3}$/.exec(plain);
  return v4 ? v4[1] : plain.includes(":") ? v6Network(plain, 3) : plain;
}

// A limit read from the environment, with a default for when it isn't set (or isn't a positive number).
export function limitFromEnv(name: string, fallback: number): number {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
}
