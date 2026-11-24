"use client";

import * as motion from "motion/react-m";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Link2Off } from "lucide-react";
import { joinInvite } from "@/app/actions";
import { linkKeyOf, openInvitePreview, ownKeyEnvelope, rememberGroupKey } from "@/lib/e2e/group";
import type { InvitePreview } from "@/lib/server/engine";
import { Avatar, Button, Empty, spring } from "./ui";
import { useI18n } from "./i18n";
import type { Failure } from "@/lib/i18n/errors";

// A signed-out visitor goes to sign in, with the link (and its key, in the fragment) to come back to.
export function SignInFirst({ next }: { next: string }) {
  useEffect(() => {
    window.location.replace(`/welcome?next=${encodeURIComponent(next)}${window.location.hash}`);
  }, [next]);
  return <div className="app-canvas min-h-dvh" aria-busy="true" />;
}

// The page behind an invite link: what the group is, and a button to join it.
export function JoinCard({ token, preview }: { token: string; preview: InvitePreview | null }) {
  const router = useRouter();
  const { t, errorText } = useI18n();
  const [busy, setBusy] = useState(false);
  // The refusal itself, not its words, so it follows a change of language.
  const [error, setError] = useState<Pick<Failure, "error" | "code" | "vars"> | null>(null);
  // Asked to join a group that approves new members: waiting for an admin (set once the request is sent).
  const [requested, setRequested] = useState(preview?.requested ?? false);
  // An encrypted group's name and description, opened with the link's key from the address's fragment (it never reaches the server).
  const [shown, setShown] = useState<{ key: string; name: string; description: string; photo: string } | null>(null);
  useEffect(() => {
    let live = true;
    void openInvitePreview(linkKeyOf(window.location.hash), preview ?? {}).then((opened) => {
      if (live && opened) setShown(opened);
    });
    return () => {
      live = false;
    };
  }, [preview]);
  const name = preview?.keyCipher ? (shown?.name ?? t("chats.palette.group")) : (preview?.name ?? "");
  const description = preview?.keyCipher ? (shown?.description ?? "") : (preview?.description ?? "");

  if (!preview) {
    return (
      <div className="app-canvas flex min-h-dvh items-center justify-center p-6">
        <Empty
          icon={Link2Off}
          art="expired"
          title={t("groups.join.invalidTitle")}
          action={<Button variant="glass" onClick={() => router.push("/chats")}>{t("chats.backToChats")}</Button>}
        />
      </div>
    );
  }

  const join = async () => {
    if (preview.alreadyIn) return router.push(`/chats/${preview.chatId}`);
    setBusy(true);
    setError(null);
    // The group's key goes to this person's own devices, so their other browsers can read its name too (lib/e2e/group.ts). A group that
    // approves new members sends the key later, from an admin.
    const keyEnvelope = shown && !preview.approval ? await ownKeyEnvelope(shown.key).catch(() => undefined) : undefined;
    const res = await joinInvite(token, keyEnvelope);
    if (!res.ok) {
      setBusy(false);
      return setError(res);
    }
    if (res.pending) {
      setBusy(false);
      return setRequested(true);
    }
    if (shown) await rememberGroupKey(res.chatId, shown.key).catch(() => undefined);
    router.replace(`/chats/${res.chatId}`);
  };

  return (
    <div className="app-canvas flex min-h-dvh items-center justify-center p-5">
      <motion.div
        initial={{ opacity: 0, transform: "translateY(14px) scale(0.98)" }}
        animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
        transition={spring}
        className="glass-strong flex w-full max-w-[380px] flex-col items-center rounded-[28px] px-7 pt-9 pb-7 text-center"
      >
        {/* A sealed photo opens with the link's key, as the name does (lib/e2e/group.ts). */}
        <Avatar name={name} hue={preview.hue} photo={shown?.photo || preview.photo} size={84} />
        <h1 className="mt-5 text-[22px] leading-tight font-bold tracking-[-0.02em]" dir="auto">{name}</h1>
        <p className="mt-1 text-[13.5px] text-muted-foreground tabular-nums">
          {t("groups.join.members", { count: preview.memberCount })}
        </p>
        {description && (
          <p className="mt-4 text-[14.5px] leading-relaxed text-foreground/85" dir="auto">{description}</p>
        )}
        <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground">
          {preview.alreadyIn
            ? t("groups.join.already")
            : requested
              ? t("groups.join.requestedNote")
              : preview.approval
                ? undefined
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
