"use client";

import { useRouter } from "next/navigation";
import { buzz } from "@/lib/buzz";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { AnswerButtons, CallHalo, callBackdrop } from "./call-screen";
import { useT } from "./i18n";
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
}

// The ring. On a phone it fills the screen, with the answer buttons where a thumb rests. On a computer it is
// a card in the corner, so the window behind stays in view, as it does for a call in WhatsApp on a desktop.
function RingScreen({ label, kind, name, hue, photo, from, video, onAccept, onDecline }: Ring) {
  const desktop = useIsDesktop();
  if (desktop) {
    return (
      <motion.div
        role="dialog"
        aria-label={label}
        initial={{ opacity: 0, y: -16, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={spring}
        className="fixed end-6 top-6 z-[70] w-[340px] overflow-hidden rounded-[28px] text-white shadow-[0_30px_70px_-24px_rgb(0_0_0/0.7)] ring-1 ring-white/12"
      >
        <div className="absolute inset-0" style={{ background: callBackdrop(hue) }} aria-hidden />
        <div className="relative flex flex-col items-center gap-3 px-6 pt-6 pb-6 text-center">
          <p className="text-[12.5px] font-medium tracking-wide text-white/75">{kind}</p>
          <span className="relative grid place-items-center">
            {[0, 1].map((i) => <span key={i} aria-hidden className="call-ring pointer-events-none absolute inset-0 rounded-full border border-white/45" style={{ animationDelay: `${i * 1.2}s` }} />)}
            <span className="relative rounded-full ring-4 ring-white/10">
              <Avatar name={name} hue={hue} photo={photo} size={76} />
            </span>
          </span>
          <div className="min-w-0 max-w-full">
            <h2 className="truncate text-[21px] font-semibold tracking-[-0.01em]">{name}</h2>
            {from && <p className="mt-0.5 truncate text-[13.5px] text-white/75">{from}</p>}
          </div>
          <div className="mt-2">
            <AnswerButtons video={video} onDecline={onDecline} onAccept={onAccept} compact />
          </div>
        </div>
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
      className="focus-light fixed inset-0 z-[70] flex flex-col items-center px-6 pt-[calc(env(safe-area-inset-top)+28px)] pb-[calc(env(safe-area-inset-bottom)+44px)] text-white"
    >
      <div className="absolute inset-0" style={{ background: callBackdrop(hue) }} aria-hidden />
      <p className="relative text-[14px] font-medium tracking-wide text-white/80">{kind}</p>
      {/* The caller sits in the upper middle of the screen, the answer buttons where a thumb rests. */}
      <div className="relative flex w-full flex-1 flex-col items-center justify-center gap-9 pb-16 text-center">
        <CallHalo name={name} hue={hue} photo={photo} size={136} ringing />
        <div className="min-w-0 max-w-full">
          <h2 className="truncate text-[30px] font-semibold tracking-[-0.02em]">{name}</h2>
          {from && <p className="mt-1 text-[15px] text-white/80">{from}</p>}
        </div>
      </div>
      <AnswerButtons video={video} onDecline={onDecline} onAccept={onAccept} />
    </motion.div>
  );
}

// Shown wherever the person is in the app.
export function IncomingCall() {
  const { call, controller, toast } = useApp();
  const t = useT();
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
