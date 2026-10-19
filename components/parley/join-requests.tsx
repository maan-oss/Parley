"use client";

import { useEffect, useState } from "react";
import { decideJoinRequest, joinRequests } from "@/app/actions";
import { keyEnvelopeForPeople } from "@/lib/e2e/group";
import type { Chat, User } from "@/lib/types";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { Avatar, Button, Sheet } from "./ui";

// The people waiting to join a group that approves new members. An admin lets each one in, or turns them away. Letting someone in
// sends them the group's key, when this browser holds it (lib/e2e/group.ts).
export function JoinRequestsSheet({ open, onClose, chat }: { open: boolean; onClose: () => void; chat: Chat }) {
  const chatId = chat.id;
  const { t, errorText } = useI18n();
  const { toast } = useApp();
  const [list, setList] = useState<{ user: User; at: number }[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  // Fetched when the sheet opens; a reply that comes after it closed is dropped.
  useEffect(() => {
    if (!open) return;
    let live = true;
    void joinRequests(chatId).then((res) => {
      if (!live) return;
      if (res.ok) setList(res.requests);
      else toast(errorText(res));
    });
    return () => {
      live = false;
    };
  }, [open, chatId, errorText, toast]);

  const refresh = async () => {
    const res = await joinRequests(chatId);
    if (res.ok) setList(res.requests);
    else toast(errorText(res));
  };

  const decide = async (userId: string, approve: boolean) => {
    setBusy(userId);
    const keyEnvelope = approve ? await keyEnvelopeForPeople(chat, [userId]) : undefined;
    const res = await decideJoinRequest(chatId, userId, approve, keyEnvelope);
    setBusy(null);
    if (!res.ok) return toast(errorText(res));
    await refresh();
  };

  return (
    <Sheet open={open} onClose={onClose} title={t("info.requests.title")}>
      <div className="flex flex-col gap-3 px-5 pt-1 pb-6">
        <p className="text-[13px] leading-relaxed text-muted-foreground">{t("info.requests.hint")}</p>
        {list !== null && list.length === 0 && <p className="py-6 text-center text-[14px] text-muted-foreground">{t("info.requests.empty")}</p>}
        {list !== null && list.length > 0 && (
          <ul role="list" className="flex flex-col gap-2">
            {list.map(({ user }) => (
              <li key={user.id} className="glass flex items-center gap-3 rounded-[20px] px-3.5 py-3">
                <Avatar name={user.name} hue={user.hue} photo={user.photo} size={40} />
                <span className="min-w-0 flex-1 truncate text-[15px] font-medium">{user.name}</span>
                <Button variant="glass" size="sm" disabled={busy !== null} onClick={() => void decide(user.id, false)}>
                  {t("info.requests.decline")}
                </Button>
                <Button size="sm" disabled={busy !== null} onClick={() => void decide(user.id, true)}>
                  {t("info.requests.approve")}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Sheet>
  );
}
