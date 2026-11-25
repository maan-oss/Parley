import type { CallLog, Chat, Id, Message } from "./types";

// Calls in a chat, as WhatsApp has them among the messages and as the chat's latest line in the chat list. They come from
// the call log, so they're never sent anywhere: in a group, the group's calls; in a one-to-one chat, the calls with that
// person. A call link is its own entry in Calls and belongs to no chat.

type ChatKey = Pick<Chat, "id" | "kind" | "memberIds">;

function partnerOf(chat: ChatKey, meId: Id): Id | undefined {
  return chat.kind === "direct" ? chat.memberIds.find((id) => id !== meId) : undefined;
}

export function callsInChat(chat: ChatKey, calls: readonly CallLog[], meId: Id): CallLog[] {
  const partner = partnerOf(chat, meId);
  return calls.filter((c) => !c.link && (chat.kind === "group" ? c.chatId === chat.id : !c.chatId && !!partner && c.userId === partner));
}

// A call as a message of kind "system" carrying it (meta.callLog), dated when it rang, so it sorts and reads with the rest.
export function callMessage(chat: ChatKey, c: CallLog, meId: Id): Message {
  const partner = partnerOf(chat, meId);
  return {
    id: `call-${c.id}`,
    chatId: chat.id,
    senderId: c.direction === "out" ? meId : (partner ?? c.userId),
    kind: "system",
    body: "",
    meta: { callLog: c },
    replyToId: null,
    forwarded: false,
    createdAt: c.at,
    ticks: "sent",
    starred: false,
    deleted: false,
    edited: false,
    reactions: {},
  };
}

// The newest call of every chat, in one pass over the log, for the whole chat list (lastCallIn reads it).
export type LastCalls = ReadonlyMap<string, CallLog>;
export function lastCalls(calls: readonly CallLog[]): LastCalls {
  const out = new Map<string, CallLog>();
  for (const c of calls) {
    if (c.link) continue;
    const key = c.chatId ? `g:${c.chatId}` : `u:${c.userId}`;
    const was = out.get(key);
    if (!was || c.at > was.at) out.set(key, c);
  }
  return out;
}

export function lastCallIn(chat: ChatKey, index: LastCalls, meId: Id): CallLog | undefined {
  if (chat.kind === "group") return index.get(`g:${chat.id}`);
  const partner = partnerOf(chat, meId);
  return partner ? index.get(`u:${partner}`) : undefined;
}
