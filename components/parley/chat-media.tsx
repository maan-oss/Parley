"use client";

import type { Translate } from "@/lib/i18n";
import type { Chat, ChatMediaDownload } from "@/lib/types";
import { isRequest, onSafetyCard } from "@/lib/requests";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { Choices, SHEET_CARD } from "./ui";
import { PickerSheet } from "./pickers";

// Chat info → Media auto-download: this chat's own choice. Default follows the lists in Settings, and media from people
// who aren't your contacts still waits for a tap. Always loads every kind by itself on any network, from everyone in the
// chat; Never makes everything wait for a tap. It is kept with the person's copy of the chat, so it follows them to their
// other devices, and the message rows read it (media-gate.ts, mediaSourceOf). A chat you haven't said yes to (a message
// request, a group on its safety card) keeps media from strangers waiting whatever it says, and the sheet says so.

// The line under the row in Chat info.
export function chatMediaSummary(chat: Pick<Chat, "mediaDownload">, t: Translate): string {
  const choice = chat.mediaDownload ?? "default";
  return choice === "always" ? t("info.mediaDownload.rowAlways") : choice === "never" ? t("info.mediaDownload.rowNever") : t("info.mediaDownload.rowDefault");
}

export function ChatMediaSheet({ open, onClose, chat }: { open: boolean; onClose: () => void; chat: Chat }) {
  const { act } = useApp();
  const { t } = useI18n();
  const value: ChatMediaDownload = chat.mediaDownload ?? "default";
  const waiting = isRequest(chat) || onSafetyCard(chat);
  const options: { value: ChatMediaDownload; label: string; sub: string }[] = [
    { value: "default", label: t("info.mediaDownload.default"), sub: t("info.mediaDownload.defaultSub") },
    { value: "always", label: t("info.mediaDownload.always"), sub: chat.kind === "direct" ? t("info.mediaDownload.alwaysSub") : t("info.mediaDownload.alwaysGroupSub") },
    { value: "never", label: t("info.mediaDownload.never"), sub: t("info.mediaDownload.neverSub") },
  ];
  return (
    <PickerSheet open={open} onClose={onClose} title={t("info.mediaDownload.title")}>
      <div className={SHEET_CARD}>
        <Choices
          label={t("info.mediaDownload.title")}
          value={value}
          options={options}
          onChange={(v) => {
            if (v !== value) act({ type: "chat", chatId: chat.id, patch: { mediaDownload: v } });
            onClose();
          }}
        />
      </div>
      <p className="px-1 pt-3 text-[13px] leading-relaxed text-muted-foreground">{waiting ? t("info.mediaDownload.waitingNote") : t("info.mediaDownload.note")}</p>
    </PickerSheet>
  );
}
