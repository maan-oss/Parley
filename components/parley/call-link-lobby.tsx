"use client";

import { motion } from "motion/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Link2Off, Phone, Video } from "lucide-react";
import { sameDay } from "@/lib/format";
import type { Translate } from "@/lib/i18n";
import type { Failure } from "@/lib/i18n/errors";
import { openCallLink, peekCallLink } from "@/app/actions";
import type { CallLinkPreview, LinkPerson } from "@/lib/server/calls";
import { callBackdrop } from "./call-screen";
import { linkUrl, rememberLink } from "./call-link-store";
import { useI18n } from "./i18n";
import { Avatar, Button, Empty, spring, useNow } from "./ui";


const first = (name: string) => name.split(" ")[0];

function whoIsIn(t: Translate, people: LinkPerson[]) {
  const names = people.map((p) => first(p.name));
  if (names.length === 0) return t("calls.lobby.nobody");
  if (names.length === 1) return t("calls.lobby.one", { name: names[0] });
  if (names.length === 2) return t("calls.lobby.two", { first: names[0], second: names[1] });
  return t("calls.lobby.more", { first: names[0], second: names[1], count: names.length - 2 });
}

// The page behind a call link: whose call it is, who's in it now, and a button to join.
// Signed-out visitors are sent to sign in first and come back here (see app/call-link/[token]/page.tsx).
export function CallLinkLobby({ token, preview }: { token: string; preview: CallLinkPreview }) {
  const router = useRouter();
  const { t, format, errorText } = useI18n();
  const [view, setView] = useState(preview);
  const [busy, setBusy] = useState(false);
  // The refusal itself, not its words, so it follows a change of language.
  const [error, setError] = useState<Failure | null>(null);
  const now = useNow(30_000);

  // Who's in the call is kept fresh while the page is open.
  useEffect(() => {
    if (view.state !== "open") return;
    const id = window.setInterval(() => void peekCallLink(token).then(setView), 5000);
    return () => window.clearInterval(id);
  }, [token, view.state]);

  if (view.state !== "open") {
    const who = view.creatorName ? first(view.creatorName) : null;
    const copy =
      view.state === "expired"
        ? { title: t("calls.lobby.expiredTitle"), text: who ? t("calls.lobby.expiredText", { name: who }) : t("calls.lobby.expiredTextAnon") }
        : view.state === "ended"
          ? { title: t("calls.lobby.revokedTitle"), text: who ? t("calls.lobby.revokedText", { name: who }) : t("calls.lobby.revokedTextAnon") }
          : { title: t("calls.lobby.invalidTitle"), text: t("calls.lobby.invalidText") };
    return (
      <div className="app-canvas flex min-h-dvh items-center justify-center p-6">
        <div role="alert">
          <Empty icon={Link2Off} title={copy.title} text={copy.text} action={<Button variant="glass" onClick={() => router.push("/calls")}>{t("calls.lobby.goToCalls")}</Button>} />
        </div>
      </div>
    );
  }

  const video = view.media === "video";
  const join = async () => {
    setBusy(true);
    setError(null);
    const res = await openCallLink(token);
    if (!res.ok) {
      setBusy(false);
      setError(res);
      void peekCallLink(token).then(setView);
      return;
    }
    rememberLink(res.linkId, linkUrl(token));
    router.replace(`/call-room/${res.linkId}`);
  };

  return (
    <div className="app-canvas flex min-h-dvh items-center justify-center p-4">
      <motion.main
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={spring}
        aria-labelledby="call-link-title"
        className="glass-strong w-full max-w-[400px] overflow-hidden rounded-[30px]"
      >
        {/* The call's own colours, so the card looks like the call it leads to. */}
        <div className="relative flex h-[184px] flex-col items-center justify-center gap-3 text-white" style={{ background: callBackdrop(view.creator.hue) }}>
          <span className="relative">
            <Avatar name={view.creator.name} hue={view.creator.hue} photo={view.creator.photo} size={88} className="rounded-full ring-4 ring-white/15" />
            <span className="metal absolute -end-1 -bottom-1 grid size-8 place-items-center rounded-full ring-[3px] ring-black/20">
              {video ? <Video size={15} /> : <Phone size={14} />}
            </span>
          </span>
        </div>

        <div className="flex flex-col items-center px-7 pt-6 pb-7 text-center">
          <p className="text-[13px] font-medium text-muted-foreground">{video ? t("calls.link.videoTitle") : t("calls.link.voiceTitle")}</p>
          <h1 id="call-link-title" className="mt-1 text-[22px] leading-tight font-bold tracking-[-0.02em]" dir="auto">
            {view.mine ? t("calls.lobby.yours") : t("calls.lobby.theirs", { name: view.creator.name })}
          </h1>
          {/* A div, not a p: the avatars inside it are divs. */}
          <div className="mt-3 flex items-center gap-2.5 text-[14.5px]" role="status" aria-live="polite">
            {view.inCall.length > 0 && (
              <span className="flex -space-x-2" aria-hidden>
                {view.inCall.slice(0, 4).map((p) => (
                  <Avatar key={p.id} name={p.name} hue={p.hue} photo={p.photo} size={26} className="rounded-full ring-2 ring-(--glass-strong)" />
                ))}
              </span>
            )}
            <span>{view.full ? t("calls.lobby.full", { count: view.max }) : whoIsIn(t, view.inCall)}</span>
          </div>
          <p className="mt-4 text-[13px] leading-relaxed text-muted-foreground" suppressHydrationWarning>
            {t(
              now && !sameDay(view.expiresAt, now)
                ? video
                  ? "calls.lobby.noteVideoTomorrow"
                  : "calls.lobby.noteVoiceTomorrow"
                : video
                  ? "calls.lobby.noteVideo"
                  : "calls.lobby.noteVoice",
              { time: now ? format.clock(view.expiresAt) : "…" },
            )}
          </p>

          {view.approval && !view.mine && <p className="mt-2 text-[13px] leading-relaxed text-muted-foreground">{t("calls.lobby.needsApproval", { name: first(view.creator.name) })}</p>}

          {error && (
            <p role="alert" className="mt-4 text-[13.5px] text-(--danger)">
              {errorText(error)}
            </p>
          )}

          <Button className="mt-6 w-full" disabled={busy || view.full} onClick={() => void join()}>
            {video ? <Video size={17} /> : <Phone size={17} />} {busy ? t("calls.lobby.joining") : view.approval && !view.mine ? t("calls.lobby.askToJoin") : t("calls.link.joinCall")}
          </Button>
          <Button variant="ghost" className="mt-1.5 w-full" onClick={() => router.push("/calls")}>
            {t("calls.lobby.notNow")}
          </Button>
        </div>
      </motion.main>
    </div>
  );
}
