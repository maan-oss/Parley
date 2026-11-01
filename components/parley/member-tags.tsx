"use client";

import { useEffect, useEffectEvent, useMemo, useSyncExternalStore } from "react";
import { MEMBER_TAG_MAX } from "@/lib/groups";
import { groupKeyOf, isEncryptedGroup } from "@/lib/e2e/group";
import { openWith, sealWith } from "@/lib/e2e/secret";
import type { Chat, Id } from "@/lib/types";

// Member tags: a short label each member of an encrypted group can give themselves ("Bride's side", "Class 7B parent",
// "Treasurer"), shown beside their name on their messages and in the member list. Admins can set or clear anyone's, and the
// group can keep tags to admins (lib/groups.ts, mayTag). Each tag is sealed under the group's key, K_G, as the group's name is
// (lib/e2e/group.ts), so the server keeps only the sealed text (Chat.tagCiphers).

// What opened, by chat and sealed text (null: it doesn't open here, yet).
const opened = new Map<string, string | null>();
const pending = new Set<string>();
const listeners = new Set<() => void>();
let version = 0;
const cacheKey = (chatId: Id, cipher: string) => `${chatId}\u0000${cipher}`;

function notify() {
  version += 1;
  for (const fn of listeners) fn();
}

function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// A tag as typed, tidied: one line, single spaces, at most MEMBER_TAG_MAX characters.
export function cleanTag(text: string): string {
  return Array.from(text.replace(/\s+/g, " ").trim()).slice(0, MEMBER_TAG_MAX).join("").trim();
}

// Seals a tag under the group's key, or "" to clear it. Null when this browser has no key for the group yet.
export async function sealTag(chat: Chat, text: string): Promise<string | null> {
  const clean = cleanTag(text);
  if (!clean) return "";
  const key = await groupKeyOf(chat).catch(() => null);
  if (!key) return null;
  const cipher = await sealWith(key, clean);
  opened.set(cacheKey(chat.id, cipher), clean);
  return cipher;
}

async function openAll(chat: Chat) {
  const waiting = Object.values(chat.tagCiphers ?? {}).filter((c) => !opened.has(cacheKey(chat.id, c)) && !pending.has(cacheKey(chat.id, c)));
  if (waiting.length === 0) return;
  for (const c of waiting) pending.add(cacheKey(chat.id, c));
  const key = await groupKeyOf(chat).catch(() => null);
  for (const c of waiting) {
    const value = key ? await openWith<unknown>(key, c) : null;
    opened.set(cacheKey(chat.id, c), typeof value === "string" ? cleanTag(value) || null : null);
    pending.delete(cacheKey(chat.id, c));
  }
  notify();
}

// The member tags of a group as this browser reads them, by member. Empty for a chat with none, or one that has no tags.
export function useMemberTags(chat: Chat | undefined): Record<Id, string> {
  const seen = useSyncExternalStore(subscribe, () => version, () => 0);
  const ciphers = chat?.tagCiphers;
  const encrypted = !!chat && isEncryptedGroup(chat);
  const chatId = chat?.id;
  const keyEnvelope = chat?.keyEnvelope;
  const memberIds = chat?.memberIds;
  // Opening depends on the tags and the group's key, which comes with the chat.
  const openTags = useEffectEvent(() => {
    if (chat && encrypted && ciphers) void openAll(chat);
  });
  useEffect(() => {
    openTags();
  }, [chatId, ciphers, keyEnvelope, encrypted]);
  return useMemo(() => tagsOpened(chatId, ciphers, memberIds, seen), [chatId, ciphers, memberIds, seen]);
}

// The tags opened so far, by member. `version` is the store's count of what has opened (seen above): the result is worked
// out again when it moves.
function tagsOpened(chatId: Id | undefined, ciphers: Chat["tagCiphers"], memberIds: Id[] | undefined, version: number): Record<Id, string> {
  const out: Record<Id, string> = {};
  if (!chatId || !ciphers || !memberIds || version < 0) return out;
  for (const [id, c] of Object.entries(ciphers)) {
    const text = opened.get(cacheKey(chatId, c));
    if (text && memberIds.includes(id)) out[id] = text;
  }
  return out;
}
