"use client";

import { useState } from "react";
import { Link2 } from "lucide-react";
import { inviteLinkOf } from "@/lib/e2e/group";
import { copyToClipboard } from "@/lib/clipboard";
import { answered } from "@/lib/i18n/errors";
import type { Chat } from "@/lib/types";
import { useApp } from "./provider";
import { Button, Row, Sheet } from "./ui";
import { useI18n } from "./i18n";

// "Invite via link" in a group's info. The link opens a page that shows the group and a Join button. An encrypted group's link carries
// its key after # (lib/e2e/group.ts).
export function InviteLinkRow({ chat }: { chat: Chat }) {
  const { toast } = useApp();
  const { t, errorText } = useI18n();
  const [open, setOpen] = useState(false);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const chatName = chat.name;
  const canShare = typeof navigator !== "undefined" && "share" in navigator;

  // Loads the group's link, or makes a new one. Called from a tap, never from an effect.
  const fetchLink = async (reset: boolean) => {
    setBusy(true);
    const res = await answered(() => inviteLinkOf(chat, reset));
    setBusy(false);
    if (!res.ok) {
      toast(errorText(res));
      return false;
    }
    setUrl(res.url);
    return true;
  };

  const copy = () => void copyToClipboard(url).then((ok) => toast(t(ok ? "groups.invite.copied" : "common.copyFailed")));

  const share = () => {
    navigator.share?.({ title: chatName, text: t("groups.invite.shareText", { name: chatName }), url }).catch(() => {});
  };

  return (
    <>
      <Row
        icon={Link2}
        title={t("groups.invite.title")}
        subtitle={t("groups.invite.subtitle")}
        chevron
        onClick={async () => {
          if (await fetchLink(false)) setOpen(true);
        }}
      />
      <Sheet open={open} onClose={() => setOpen(false)} title={t("groups.invite.title")}>
        <div className="flex flex-col gap-4 px-5 pt-1 pb-6">
          <p className="text-[14.5px] leading-relaxed text-muted-foreground">{t("groups.invite.body", { name: chatName })}</p>
          <div className="glass rounded-2xl px-4 py-3">
            <span className="block truncate text-[14.5px] select-all" dir="ltr">{url}</span>
          </div>
          <div className={canShare ? "grid grid-cols-2 gap-2.5" : "grid grid-cols-1 gap-2.5"}>
            <Button variant="metal" onClick={copy}>{t("groups.invite.copy")}</Button>
            {canShare && <Button variant="glass" onClick={share}>{t("common.share")}</Button>}
          </div>
          <Button variant="ghost" className="self-center" disabled={busy} onClick={() => void fetchLink(true).then((ok) => ok && toast(t("groups.invite.resetDone")))}>
            {t("groups.invite.reset")}
          </Button>
        </div>
      </Sheet>
    </>
  );
}
