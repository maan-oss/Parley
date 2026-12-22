"use client";

import { useState } from "react";
import type { Id } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { directChatWith } from "./status-mentions";
import { Avatar, Button, Sheet } from "./ui";

export type Removing = { chatId: Id; group: string; id: Id; name: string; hue: number; photo?: string };

// Removing someone from a group, with a word to them if wanted. The note goes from you to them in your own chat, encrypted like
// any message there, and before they are taken out, so it is waiting as they find out.
export function RemoveMemberSheet({ person, onClose }: { person: Removing | null; onClose: () => void }) {
  const { act, chat, sync, send, toast } = useApp();
  const { t, errorText } = useI18n();
  const [shown, setShown] = useState(person);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  if (person && person !== shown) {
    setShown(person);
    setNote("");
    setBusy(false);
  }
  const p = shown;
  const go = async () => {
    if (!p || busy) return;
    const words = note.trim();
    if (words) {
      setBusy(true);
      const res = await directChatWith({ chat, sync }, p.id);
      setBusy(false);
      if (!res.ok) return toast(errorText(res));
      send(res.chatId, { kind: "text", body: t("info.member.farewellMessage", { group: p.group, note: words }), meta: {}, replyToId: null });
    }
    act({ type: "removeMember", chatId: p.chatId, userId: p.id, message: null });
    onClose();
  };
  return (
    <Sheet open={!!person} onClose={onClose} title={p ? t("info.member.removeTitle", { name: p.name, group: p.group }) : ""}>
      {p && (
        <div className="flex flex-col gap-3 px-5 pb-6 md:px-6" data-remove-member>
          <p className="text-[15px] leading-relaxed text-muted-foreground">{t("info.member.removeBody", { name: p.name })}</p>
          <label className="flex items-start gap-3 rounded-[20px] bg-foreground/[0.05] p-3">
            <Avatar name={p.name} hue={p.hue} photo={p.photo} size={36} />
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value.slice(0, 300))}
              rows={2}
              dir="auto"
              placeholder={t("info.member.farewell")}
              aria-label={t("info.member.farewell")}
              className="min-h-[52px] min-w-0 flex-1 resize-none bg-transparent pt-1.5 text-[16px] leading-snug outline-none [field-sizing:content] placeholder:text-muted-foreground"
              data-farewell
            />
          </label>
          <p className="px-1 text-[13px] text-muted-foreground">{t("info.member.farewellHint", { name: p.name })}</p>
          <Button variant="danger" className="mt-1 w-full" disabled={busy} onClick={() => void go()}>
            {t("info.member.removeAction")}
          </Button>
        </div>
      )}
    </Sheet>
  );
}
