// Delta sync, the browser's side (lib/sync.ts has the shared rules, lib/server/sync.ts the server's). What this device
// holds is described by hashes; the server answers with what differs; it is opened (decrypted) here, and folded into the
// state by the reducer (lib/sync-merge.ts). The app loads this, with the hashes, only when it syncs (provider.tsx).
import { SINGLE_KEYS, SYNC_VERSION, type SyncDelta, type SyncHave, type SyncRequest } from "./sync";
import { AGAIN, callHash, chatHash, presenceHash, singleHash, statusHash, userHash } from "./sync-hash";
import type { OpenedDelta } from "./sync-merge";
import { t } from "./i18n";
import { openEdited, openStatus } from "./e2e/flow";
import { openChatText } from "./e2e/group";
import { openDraft } from "./e2e/client";
import type { Chat, State, Status } from "./types";

// What this device holds, as the server compares it. An encrypted group whose name this browser couldn't open yet, and a
// status update it couldn't open, are asked for again.
export function haveOf(state: State): SyncHave {
  const placeholder = t(state.settings.language, "chats.palette.group");
  const one: SyncHave["one"] = {};
  for (const key of SINGLE_KEYS) one[key] = singleHash(key, state[key]);
  const users: Record<string, string> = {};
  for (const u of Object.values(state.users)) users[u.id] = userHash(u);
  return {
    chats: state.chats.map((c) => [c.id, c.nameCipher && c.name === placeholder ? AGAIN : chatHash(c)]),
    statuses: state.statuses.map((s) => [s.id, s.meta?.undecryptable ? AGAIN : statusHash(s)]),
    calls: state.calls.map((c) => [c.id, callHash(c)]),
    users,
    one,
    presence: presenceHash(state.users),
  };
}

// "moved": this browser's active account is another one now (another tab switched it, lib/account-space.ts).
export type SyncAnswer = { kind: "delta"; delta: SyncDelta } | { kind: "signed-out" } | { kind: "moved" } | { kind: "failed" };

// Asks the server for what changed. The list of hashes goes gzipped where the browser can make gzip. `as` is the account the
// page belongs to: the server answers only for that one.
export async function fetchDelta(cursor: string, have: SyncHave, as: string): Promise<SyncAnswer> {
  const body: SyncRequest = { v: SYNC_VERSION, cursor, have };
  const text = JSON.stringify(body);
  let payload: BodyInit = text;
  const headers: Record<string, string> = { "Content-Type": "application/json", "X-Parley-Account": as };
  if (typeof CompressionStream !== "undefined" && text.length > 2048) {
    try {
      payload = await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
      headers["Content-Encoding"] = "gzip";
    } catch {
      payload = text;
    }
  }
  let res: Response;
  try {
    res = await fetch("/api/sync", { method: "POST", headers, body: payload, cache: "no-store" });
  } catch {
    return { kind: "failed" };
  }
  if (res.status === 401) return { kind: "signed-out" };
  if (res.status === 409) return { kind: "moved" };
  if (!res.ok) return { kind: "failed" };
  try {
    return { kind: "delta", delta: (await res.json()) as SyncDelta };
  } catch {
    return { kind: "failed" };
  }
}

// A chat from the server as this browser shows it: an encrypted group's name and description opened, and its draft. The
// sealed draft stays beside the opened one, so the chat compares equal to the server's next time (lib/sync.ts).
async function openChat(chat: Chat, me: string, lang: State["settings"]["language"]): Promise<Chat> {
  const opened = await openChatText(chat, lang);
  return { ...opened, draft: await openDraft(chat.id, chat.draftCipher ?? "", me) };
}

// Everything sealed in a delta, opened. A message edited while this device was away has a new envelope, which openEdited
// opens afresh.
export async function openDelta(delta: SyncDelta, me: string, lang: State["settings"]["language"]): Promise<OpenedDelta> {
  const out: OpenedDelta = { delta, messages: [] };
  if (delta.chats) {
    const set: Chat[] = [];
    for (const c of delta.chats.set) set.push(await openChat(c, me, lang));
    out.chats = { ...delta.chats, set };
  }
  if (delta.statuses) {
    const set: Status[] = [];
    for (const s of delta.statuses.set) set.push(await openStatus(s));
    out.statuses = { ...delta.statuses, set };
  }
  for (const m of delta.messages ?? []) out.messages.push(await openEdited(m));
  return out;
}
