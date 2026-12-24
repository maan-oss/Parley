import "server-only";
import { spend, takeTurn } from "./security";

// How much one person may ask of the server, kept in one place. Each number sits well above what anyone does by hand, and
// above what the apps do for them after a day offline; it stops a script, or an app gone wrong, from loading the server or
// flooding other people. Counted per account, on this server.
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const MB = 1024 * 1024;

const LIMITS = {
  // Every function the native apps call by name, all together (app/api/app/[fn]).
  ask: [1500, MINUTE],
  // Changes of every kind (messages, reactions, reads, settings), and new messages among them.
  change: [900, MINUTE],
  message: [240, MINUTE],
  // Chats, groups, communities and boards made. Starting chats with people is the one spam needs.
  chat: [150, HOUR],
  group: [40, HOUR],
  community: [10, DAY],
  // Keys asked for, which uses up the other person's one-time keys.
  keys: [400, 10 * MINUTE],
  // A profile, status or view once file in one request.
  upload: [300, HOUR],
  // A new number typed or proved. A number already in use is refused, so this also stops numbers being tried one by one.
  number: [6, HOUR],
  testAlert: [6, HOUR],
  export: [6, HOUR],
  billing: [30, HOUR],
  bump: [600, MINUTE],
  board: [240, MINUTE],
  typing: [240, MINUTE],
} as const satisfies Record<string, readonly [max: number, windowMs: number]>;

export type Limited = keyof typeof LIMITS;

export function allow(what: Limited, who: string): boolean {
  const [max, windowMs] = LIMITS[what];
  return takeTurn(`limit:${what}:${who}`, max, windowMs);
}

// The bytes one account may send as single files in a day. Files in parts have limits of their own (uploads.ts).
export function allowUpload(who: string, bytes: number): boolean {
  return spend(`limit:upload-bytes:${who}`, bytes, 2048 * MB, DAY) && allow("upload", who);
}

// A change someone's screen sends (lib/ops.ts).
export function allowChange(who: string, op: { type?: unknown } | null | undefined): boolean {
  return allow("change", who) && (op?.type !== "insert" || allow("message", who));
}
