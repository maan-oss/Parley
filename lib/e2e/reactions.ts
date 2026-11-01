// Reactions on encrypted messages, the browser side. Every encrypted message carries its own reaction key (meta.rk), made by the
// sender's browser and sealed inside the message with the rest of its meta, so only the people in the chat have it. A reaction
// is the person's whole pick sealed with that key; the server keeps it as meta.reacts[person] and never sees the emoji. Each
// browser opens the picks into the message's `reactions`, so the screens draw them as they always have.
import type { Id, Message } from "../types";
import { plainFor } from "./client";
import { newKey, openWith, sealWith } from "./secret";

// The longest emoji a reaction may be: a family or a flag with skin tones runs to a dozen or so code units.
const MAX_EMOJI = 32;

// A key for a message about to be sent. Made fresh for each send, so a forwarded copy doesn't share the original's.
export function newReactionKey(): string {
  return newKey();
}

// The reaction key of a message, from its meta, or from the copy of its contents this browser kept when it sent it (its own
// message, before the server's copy has come back).
export async function reactionKeyOf(m: Message | undefined): Promise<string | null> {
  if (!m) return null;
  if (typeof m.meta.rk === "string") return m.meta.rk;
  const kept = await plainFor(m.id);
  const rk = (kept?.meta as { rk?: unknown } | undefined)?.rk;
  return typeof rk === "string" ? rk : null;
}

// A person's pick, sealed: "" takes their reaction back.
export async function sealReaction(key: string, emoji: string): Promise<string> {
  return emoji ? sealWith(key, { emoji }) : "";
}

// One sealed pick, opened: the emoji, or "" for one that doesn't open or isn't an emoji's length.
export async function openReaction(key: string, cipher: string): Promise<string> {
  if (!cipher) return "";
  const value = await openWith<{ emoji?: unknown }>(key, cipher);
  const emoji = value?.emoji;
  return typeof emoji === "string" && emoji.length > 0 && emoji.length <= MAX_EMOJI ? emoji : "";
}

// A message with its sealed reactions opened into `reactions`, beside any it had in the clear (from before reactions were sealed).
// A person's sealed pick wins over a plain one of theirs.
export async function withReactions(m: Message): Promise<Message> {
  const reacts = m.meta.reacts;
  if (!reacts || Object.keys(reacts).length === 0) return m;
  const key = await reactionKeyOf(m);
  if (!key) return m;
  const reactions: Record<string, Id[]> = {};
  const sealed = new Set(Object.keys(reacts));
  for (const [emoji, users] of Object.entries(m.reactions ?? {})) {
    const left = users.filter((u) => !sealed.has(u));
    if (left.length) reactions[emoji] = left;
  }
  for (const [person, cipher] of Object.entries(reacts)) {
    const emoji = await openReaction(key, cipher);
    if (emoji) reactions[emoji] = [...(reactions[emoji] ?? []), person];
  }
  return { ...m, reactions };
}
