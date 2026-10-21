"use client";

import { useRouter } from "next/navigation";
import { buzz } from "@/lib/buzz";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { MessageSquare, Pencil } from "lucide-react";
import { openDirect } from "@/app/actions";
import type { Key } from "@/lib/i18n";
import { answered } from "@/lib/i18n/errors";
import type { Id } from "@/lib/types";
import { AnswerButtons, CallHalo, CallSheet, EncryptedLine, SheetAction } from "./call-screen";
import { useI18n, useT } from "./i18n";
import { useApp } from "./provider";
import { fade, Avatar, spring, useIsDesktop } from "./ui";

// A two-tone ring made in the browser, so there is no audio file to ship. On a phone that can, it vibrates
// in time with the ring.
function useRingtone(active: boolean) {
  useEffect(() => {
    if (!active || typeof window === "undefined") return;
    const ctx = window.AudioContext ? new AudioContext() : null;
    const vibrate = (pattern: number | number[]) => {
      try {
        buzz(pattern);
      } catch {
        // Not allowed before the first tap; the ring still plays.
      }
    };
    const beep = () => {
      vibrate([380, 180, 380]);
      if (!ctx) return;
      const t = ctx.currentTime;
      for (const offset of [0, 0.25]) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 880;
        gain.gain.setValueAtTime(0, t + offset);
        gain.gain.linearRampToValueAtTime(0.18, t + offset + 0.02);
        gain.gain.linearRampToValueAtTime(0, t + offset + 0.18);
        osc.connect(gain).connect(ctx.destination);
        osc.start(t + offset);
        osc.stop(t + offset + 0.2);
      }
    };
    beep();
    const timer = setInterval(beep, 2200);
    return () => {
      clearInterval(timer);
      try {
        vibrate(0);
      } catch {
        // Nothing to stop.
      }
      void ctx?.close();
    };
  }, [active]);
}

interface Ring {
  label: string;
  kind: string;
  name: string;
  hue: number;
  photo?: string;
  from?: string;
  video: boolean;
  onAccept: () => void;
  onDecline: () => void;
  // Turning the call down with a message instead, as WhatsApp offers: one of the quick replies, or the person's own words
  // in the chat. One-to-one calls only.
  onReply?: (text: string) => void;
  onWriteOwn?: () => void;
}

// The quick replies offered when turning a call down with a message.
const QUICK_REPLIES: Key[] = ["calls.reply.q1", "calls.reply.q2", "calls.reply.q3", "calls.reply.q4"];

// The quick replies, and writing one's own, as rows. `close` runs before the chosen one.
function ReplyRows({ close, onReply, onWriteOwn, Row }: { close: () => void; onReply: (text: string) => void; onWriteOwn: () => void; Row: typeof SheetAction }) {
  const t = useT();
  return (
    <>
      {QUICK_REPLIES.map((key) => (
        <Row
          key={key}
          icon={MessageSquare}
          label={t(key)}
          onClick={() => {
            close();
            onReply(t(key));
          }}
        />
      ))}
      <Row
        icon={Pencil}
        label={t("calls.reply.custom")}
        onClick={() => {
          close();
          onWriteOwn();
        }}
      />
    </>
  );
}

// One reply in the ring card on a computer: smaller than a sheet's row, to fit the card.
function CardRow({ icon: Icon, label, onClick }: { icon: typeof MessageSquare; label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5 text-start text-[14px] text-(--call-ink) transition-colors hover:bg-white/[0.06] focus-visible:bg-white/[0.08] focus-visible:outline-none">
      <Icon size={17} className="shrink-0 text-(--call-dim)" aria-hidden />
      <span className="min-w-0 truncate">{label}</span>
    </button>
  );
}

// The ring, as WhatsApp shows it. On a phone it fills the screen: "End-to-end encrypted" at the top, who is calling and
// how under it, their picture large in the middle, and decline and accept at the foot where a thumb rests. On a computer
// it is a card in the corner, so the window behind stays in view, with decline and accept as two pills.
function RingScreen({ label, kind, name, hue, photo, from, video, onAccept, onDecline, onReply, onWriteOwn }: Ring) {
  const desktop = useIsDesktop();
  const t = useT();
  const [replying, setReplying] = useState(false);
  const list = useRef<HTMLDivElement>(null);
  const canReply = !!onReply && !!onWriteOwn;
  if (desktop) {
    return (
      <motion.div
        role="dialog"
        aria-label={label}
        initial={{ opacity: 0, y: -16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={spring}
        className="fixed end-6 top-6 z-[70] w-[344px] rounded-[22px] bg-(--call-card) p-4 text-(--call-ink) shadow-[0_30px_70px_-24px_rgb(0_0_0/0.75)] ring-1 ring-white/[0.08]"
      >
        <div className="flex items-center gap-3.5">
          <span className="relative grid shrink-0 place-items-center">
            {[0, 1].map((i) => <span key={i} aria-hidden className="call-ring pointer-events-none absolute inset-0 rounded-full border border-white/30" style={{ animationDelay: `${i * 1.2}s` }} />)}
            <Avatar name={name} hue={hue} photo={photo} size={56} />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-[17px] font-semibold text-white">{name}</h2>
            <p className="truncate text-[13.5px] text-(--call-dim)">{kind}</p>
            {from && <p className="truncate text-[13px] text-(--call-dim)">{from}</p>}
          </div>
        </div>
        <div className="mt-4">
          <AnswerButtons video={video} onDecline={onDecline} onAccept={onAccept} compact />
        </div>
        {canReply && !replying && (
          <button type="button" onClick={() => setReplying(true)} className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-full py-1.5 text-[13.5px] text-(--call-dim) transition-colors hover:text-white focus-light">
            <MessageSquare size={14} aria-hidden />
            {t("calls.reply.open")}
          </button>
        )}
        <AnimatePresence initial={false}>
          {canReply && replying && (
            <motion.div
              key="replies"
              role="group"
              aria-label={t("calls.reply.open")}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2, ease: [0.2, 0.7, 0.3, 1] }}
              onAnimationStart={() => list.current?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true })}
              onKeyDown={(e) => {
                if (e.key === "Escape") setReplying(false);
              }}
              className="-mx-1.5 overflow-hidden"
            >
              <div ref={list} className="mt-3 border-t border-white/[0.08] pt-2">
                <ReplyRows close={() => setReplying(false)} onReply={onReply!} onWriteOwn={onWriteOwn!} Row={CardRow} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  }
  return (
    <motion.div
      role="dialog"
      aria-label={label}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={fade}
      className="focus-light fixed inset-0 z-[70] flex flex-col items-center bg-(--call-stage) px-6 pt-[calc(env(safe-area-inset-top)+20px)] pb-[calc(env(safe-area-inset-bottom)+40px)] text-white"
    >
      <EncryptedLine />
      <div className="mt-9 max-w-full text-center">
        <h2 className="truncate text-[30px] font-semibold tracking-[-0.01em]">{name}</h2>
        <p className="mt-1 text-[15px] text-(--call-dim)">{kind}</p>
        {from && <p className="mt-0.5 truncate text-[14px] text-(--call-dim)">{from}</p>}
      </div>
      <div className="flex w-full flex-1 items-center justify-center">
        <CallHalo name={name} hue={hue} photo={photo} size={156} ringing />
      </div>
      {canReply && (
        <button type="button" onClick={() => setReplying(true)} className="mb-8 inline-flex h-10 items-center gap-2 rounded-full bg-(--call-key) px-4 text-[14px] font-medium text-(--call-ink) transition-[transform,background-color] hover:bg-(--call-key-hover) active:scale-[0.97] focus-light">
          <MessageSquare size={16} aria-hidden />
          {t("calls.reply.open")}
        </button>
      )}
      <AnswerButtons video={video} onDecline={onDecline} onAccept={onAccept} />
      {canReply && (
        <CallSheet open={replying} onClose={() => setReplying(false)} label={t("calls.reply.open")}>
          <h2 className="px-5 pt-1 pb-2 text-[16px] font-semibold">{t("calls.reply.open")}</h2>
          <ReplyRows close={() => setReplying(false)} onReply={onReply!} onWriteOwn={onWriteOwn!} Row={SheetAction} />
        </CallSheet>
      )}
    </motion.div>
  );
}

// Shown wherever the person is in the app.
export function IncomingCall() {
  const { call, controller, toast, send, sync, chat, state } = useApp();
  const { t, errorText } = useI18n();
  const router = useRouter();
  const ringing = call.phase === "incoming";
  useRingtone(ringing);

  // A call that stops ringing before it is answered (the caller gave up, or nobody picked up) leaves a note,
  // so it isn't missed without a trace.
  const rang = useRef<{ name: string; video: boolean } | null>(null);
  useEffect(() => {
    if (call.phase === "incoming" && call.other) {
      rang.current = { name: call.other.name.split(" ")[0], video: call.media === "video" };
      return;
    }
    const was = rang.current;
    rang.current = null;
    if (was && call.phase === "ended" && (call.endReason === "missed" || call.endReason === "timeout")) {
      toast(t(was.video ? "calls.toast.missedVideo" : "calls.toast.missedVoice", { name: was.name }));
    }
  }, [call.phase, call.other, call.media, call.endReason, toast, t]);
  if (!ringing || !call.other) return null;
  const other = call.other;
  const video = call.media === "video";

  const accept = async () => {
    await controller.accept();
    router.push(`/call/${other.id}?media=${call.media}&dir=in`);
  };
  // The one-to-one chat with the caller, started first if there isn't one yet.
  const directChat = async (): Promise<Id | null> => {
    const known = state.chats.find((c) => c.kind === "direct" && c.memberIds.includes(other.id) && c.memberIds.includes(state.me.id) && !c.exited);
    if (known) return known.id;
    const r = await answered(() => openDirect(other.id));
    if (!r.ok) {
      toast(errorText(r));
      return null;
    }
    return r.chatId;
  };
  // Turns the call down and sends the caller a message in their chat, end-to-end encrypted like any other.
  const reply = async (text: string) => {
    await controller.decline();
    const chatId = await directChat();
    if (!chatId) return;
    if (!chat(chatId)) {
      await sync();
      // A chat just started reaches the screen a moment after it arrives.
      for (let i = 0; i < 30 && !chat(chatId); i++) await new Promise((r) => setTimeout(r, 100));
    }
    if (!send(chatId, { kind: "text", body: text })) return router.push(`/chats/${chatId}`);
    toast(t("calls.reply.sent", { name: other.name.split(" ")[0] }));
  };
  // Turns the call down and opens the chat, to write a reply there.
  const writeOwn = async () => {
    await controller.decline();
    const chatId = await directChat();
    if (chatId) router.push(`/chats/${chatId}`);
  };

  return (
    <RingScreen
      label={t("calls.incoming.label")}
      kind={video ? t("calls.incoming.video") : t("calls.incoming.voice")}
      name={other.name}
      hue={other.hue}
      photo={other.photo}
      video={video}
      onAccept={() => void accept()}
      onDecline={() => void controller.decline()}
      onReply={(text) => void reply(text)}
      onWriteOwn={() => void writeOwn()}
    />
  );
}

// The ring for a group call. The people in the group see it the same way; accepting joins the call.
export function IncomingGroupCall() {
  const { group, groupController: controller, state } = useApp();
  const t = useT();
  const router = useRouter();
  const ringing = group.phase === "incoming";
  useRingtone(ringing);
  if (!ringing || !group.chatId || !group.from) return null;
  const chatId = group.chatId;
  const video = group.media === "video";
  // The server names an encrypted group only by its generic label. This device holds the group's key, so it shows
  // the name it has decrypted, and falls back to the server's label when the chat isn't in the list yet.
  const chat = state.chats.find((c) => c.id === chatId);

  // The call screen opens and starts the join once it is on screen (GroupCallScreen). The join isn't started from here:
  // its requests queue ahead of the navigation, so the screen wouldn't open until every one of them had finished.
  const accept = () => {
    router.push(`/group-call/${chatId}?media=${group.media}&dir=in`);
  };

  return (
    <RingScreen
      label={t("group-call.incoming.label")}
      kind={video ? t("group-call.incoming.video") : t("group-call.incoming.voice")}
      name={chat?.name || group.chatName}
      hue={group.chatHue}
      photo={chat?.photo}
      from={t("group-call.incoming.from", { name: group.from.name })}
      video={video}
      onAccept={accept}
      onDecline={() => void controller.decline()}
    />
  );
}
