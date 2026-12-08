"use client";

import { useEffect, useSyncExternalStore } from "react";
import type { Chat, SenderFlags } from "@/lib/types";

// What a message request says about the person who sent it (lib/server/outreach.ts). The chat arrives with what was true
// then (Chat.screen.sender); opening the request asks the server again (app/api/sender), at most once a minute a chat, since
// someone writing to everyone they can find looks different an hour later.

const fresh = new Map<string, SenderFlags | null>();
const asked = new Map<string, number>();
const listeners = new Set<() => void>();

function subscribe(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

async function ask(chatId: string): Promise<void> {
  const last = asked.get(chatId);
  if (last && Date.now() - last < 60_000) return;
  asked.set(chatId, Date.now());
  try {
    const res = await fetch("/api/sender", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ chatId }), cache: "no-store", credentials: "same-origin" });
    if (!res.ok) return;
    const body = (await res.json()) as { ok?: boolean; sender?: SenderFlags | null };
    if (body.ok !== true) return;
    fresh.set(chatId, body.sender ?? null);
    for (const f of listeners) f();
  } catch {
    // Offline: what came with the chat stands.
  }
}

export function useSenderFlags(chat: Chat | undefined | null): SenderFlags | undefined {
  const id = chat?.screen?.kind === "request" ? chat.id : null;
  useEffect(() => {
    if (id) void ask(id);
  }, [id]);
  const got = useSyncExternalStore(
    subscribe,
    () => (id ? fresh.get(id) : undefined),
    () => undefined,
  );
  if (!id) return undefined;
  return got === undefined ? chat?.screen?.sender : (got ?? undefined);
}
