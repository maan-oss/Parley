"use client";

import { useEffect, useRef, useState } from "react";
import { answered } from "@/lib/i18n/errors";
import type { Chat, Id } from "@/lib/types";
import { decideChatScreen } from "@/app/actions";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Button, Sheet } from "./ui";
import { ReportSheet } from "./chat-controls";

// Message requests (README: Message requests). The server keeps which chats these are (lib/server/screening.ts); these
// actions decide them: Accept, Delete, Block or Report a request. The cards that show them in a chat (the request card
// and the group safety card) are in request-cards.tsx, which only an open chat loads.

export function partnerOf(chat: Chat, meId: Id): Id | undefined {
  return chat.memberIds.find((id) => id !== meId);
}

// The groups you're in with this person, as Chat info counts them: left groups and ones still on their own safety card
// don't count (lib/groups.ts).
export { groupsInCommon } from "@/lib/groups";

// What can be done with a message request, from its chat or its row in Message requests. Accept goes to the server, which
// tells every tab; Delete takes the chat out of this person's list (it comes back as a request if they write again); Block
// asks first, then blocks and deletes; Report opens the report sheet with Block on, and deletes the chat if they blocked.
export function useRequestActions(onGone?: (chat: Chat) => void) {
  const { state, act, toast, sync, chat: chatById } = useApp();
  const { t, errorText } = useI18n();
  const [busy, setBusy] = useState<Id | null>(null);
  const [blocking, setBlocking] = useState<Chat | null>(null);
  const [reporting, setReporting] = useState<Chat | null>(null);
  // The newest state, read when the report sheet closes: whether the person ended up blocked.
  const latest = useRef(state);
  useEffect(() => {
    latest.current = state;
  }, [state]);
  const first = (chat: Chat) => (state.users[partnerOf(chat, state.me.id) ?? ""]?.name ?? chat.name).split(" ")[0];

  const accept = async (chat: Chat) => {
    if (busy) return;
    setBusy(chat.id);
    const res = await answered(() => decideChatScreen(chat.id, "request"));
    setBusy(null);
    if (!res.ok) return toast(errorText(res));
    // The server's change reaches this tab on its stream; a fresh copy is fetched if it hasn't yet.
    if (chatById(chat.id)?.screen) await sync();
    toast(t("chats.requests.accepted", { name: first(chat) }));
  };
  const remove = (chat: Chat) => {
    act({ type: "remove", chatId: chat.id });
    toast(t("chats.requests.deleted"));
    onGone?.(chat);
  };
  const blockNow = (chat: Chat) => {
    const other = partnerOf(chat, state.me.id);
    if (other) act({ type: "block", userId: other, value: true });
    act({ type: "remove", chatId: chat.id });
    toast(t("chats.requests.blocked", { name: first(chat) }));
    onGone?.(chat);
  };
  const reportDone = (chat: Chat) => {
    const other = partnerOf(chat, state.me.id);
    if (other && latest.current.blocked.includes(other) && latest.current.chats.some((c) => c.id === chat.id)) {
      act({ type: "remove", chatId: chat.id });
      onGone?.(chat);
    }
  };

  const sheets = (
    <>
      <Sheet open={!!blocking} onClose={() => setBlocking(null)} title={blocking ? t("chats.requests.blockTitle", { name: first(blocking) }) : undefined}>
        <div className="flex flex-col gap-4 px-5 pt-0.5 pb-6">
          <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("chats.requests.blockBody")}</p>
          <div className="grid grid-cols-2 gap-2.5">
            <Button variant="glass" onClick={() => setBlocking(null)}>
              {t("common.cancel")}
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                const chat = blocking;
                setBlocking(null);
                if (chat) blockNow(chat);
              }}
            >
              {t("chats.requests.block")}
            </Button>
          </div>
        </div>
      </Sheet>
      <ReportSheet
        chat={reporting}
        then="block"
        onClose={() => {
          const chat = reporting;
          setReporting(null);
          // The sheet's block reaches the state a moment after it closes.
          if (chat) window.setTimeout(() => reportDone(chat), 0);
        }}
        onGone={(chat) => remove(chat)}
      />
    </>
  );

  return { accept, remove, block: (chat: Chat) => setBlocking(chat), report: (chat: Chat) => setReporting(chat), busy, sheets };
}

export type RequestActions = ReturnType<typeof useRequestActions>;
