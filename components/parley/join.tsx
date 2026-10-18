"use client";

import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Link2Off } from "lucide-react";
import { joinInvite } from "@/app/actions";
import type { InvitePreview } from "@/lib/server/engine";
import { Avatar, Button, Empty, spring } from "./ui";
import { useI18n } from "./i18n";
import type { Failure } from "@/lib/i18n/errors";

// The page behind an invite link: what the group is, and a button to join it.
export function JoinCard({ token, preview }: { token: string; preview: InvitePreview | null }) {
  const router = useRouter();
  const { t, errorText } = useI18n();
  const [busy, setBusy] = useState(false);
  // The refusal itself, not its words, so it follows a change of language.
  const [error, setError] = useState<Pick<Failure, "error" | "code" | "vars"> | null>(null);
  // Asked to join a group that approves new members: waiting for an admin (set once the request is sent).
  const [requested, setRequested] = useState(preview?.requested ?? false);

  if (!preview) {
    return (
      <div className="app-canvas flex min-h-dvh items-center justify-center p-6">
        <Empty
          icon={Link2Off}
          title={t("groups.join.invalidTitle")}
          text={t("groups.join.invalidText")}
          action={<Button variant="glass" onClick={() => router.push("/chats")}>{t("chats.backToChats")}</Button>}
        />
      </div>
    );
  }

  const join = async () => {
    if (preview.alreadyIn) return router.push(`/chats/${preview.chatId}`);
    setBusy(true);
    setError(null);
    const res = await joinInvite(token);
    if (!res.ok) {
      setBusy(false);
      return setError(res);
    }
    if (res.pending) {
      setBusy(false);
      return setRequested(true);
    }
    router.replace(`/chats/${res.chatId}`);
  };

  return (
    <div className="app-canvas flex min-h-dvh items-center justify-center p-5">
      <motion.div
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={spring}
        className="glass-strong flex w-full max-w-[380px] flex-col items-center rounded-[28px] px-7 pt-9 pb-7 text-center"
      >
        <Avatar name={preview.name} hue={preview.hue} photo={preview.photo} size={84} />
        <h1 className="mt-5 text-[22px] leading-tight font-bold tracking-[-0.02em]" dir="auto">{preview.name}</h1>
        <p className="mt-1 text-[13.5px] text-muted-foreground tabular-nums">
          {t("groups.join.members", { count: preview.memberCount })}
        </p>
        {preview.description && (
          <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/85" dir="auto">{preview.description}</p>
        )}
        <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
          {preview.alreadyIn
            ? t("groups.join.already")
            : requested
              ? t("groups.join.requestedNote")
              : preview.approval
                ? t("groups.join.requestNote")
                : t("groups.join.note")}
        </p>
        {requested && !preview.alreadyIn && <p className="mt-3 text-[14.5px] font-medium">{t("groups.join.requested")}</p>}

        {error && (
          <p role="alert" className="mt-4 text-[13.5px] text-(--danger)">
            {errorText(error)}
          </p>
        )}

        {requested && !preview.alreadyIn ? (
          <Button variant="glass" className="mt-6 w-full" onClick={() => router.push("/chats")}>
            {t("chats.backToChats")}
          </Button>
        ) : (
          <Button variant="metal" className="mt-6 w-full" disabled={busy} onClick={() => void join()}>
            {preview.alreadyIn ? t("groups.join.open") : busy ? t("groups.join.joining") : preview.approval ? t("groups.join.request") : t("groups.join.join")}
          </Button>
        )}
      </motion.div>
    </div>
  );
}
