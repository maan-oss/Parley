"use client";

// What plays on after its chat has been left (voice-play.ts), across the top of the page on a phone, on a card at the foot of the
// list on a computer: pause, whose it is, the speed, and away with it. Pressed, it opens the chat there.

import { AnimatePresence } from "motion/react";
import { PauseMark, PlayMark } from "./play-marks";
import * as motion from "motion/react-m";
import { useEffect } from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Message } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { spring } from "./ui";
import { useAppRouter } from "./app-nav";
import { setNextVoice, setVoiceRate, stopVoice, toggleVoice, useVoiceNow, useVoiceRate } from "./voice-play";

const SPEEDS = [1, 1.5, 2];

export default function VoiceMini({ pathname }: { pathname: string }) {
  const { state } = useApp();
  const { t, format } = useI18n();
  const router = useAppRouter();
  const now = useVoiceNow();
  const rate = useVoiceRate();
  useEffect(() => {
    // The next thing said, for as long as they follow each other: anything else between ends the run.
    setNextVoice((m) => {
      const list = state.messages[m.chatId] ?? [];
      const at = list.findIndex((x) => x.id === m.id);
      const next = at < 0 ? undefined : list.slice(at + 1).find((x) => !x.deleted && x.kind !== "system" && x.kind !== "pin");
      return next && isSaid(next) ? next : null;
    });
  }, [state.messages]);
  const m = now?.m;
  const chat = m ? state.chats.find((c) => c.id === m.chatId) : null;
  const shown = !!m && !!chat && isSaid(m) && !pathname.endsWith(`/${m.chatId}`);
  const who = !m ? "" : m.senderId === state.me.id ? t("common.you") : (state.users[m.senderId]?.name ?? t("common.unknown"));
  const key = "hit-area relative grid size-9 shrink-0 place-items-center rounded-full transition-[background-color,transform] active:scale-[0.9]";
  return (
    <AnimatePresence>
      {shown && now && (
        <motion.div
          key="voice-mini"
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 40, opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={spring}
          role="region"
          aria-label={t("thread.preview.voice")}
          data-voice-mini
          className="relative z-[45] shrink-0 overflow-hidden md:glass-strong md:fixed md:start-[88px] md:bottom-5 md:w-[336px] md:rounded-[20px]"
        >
          <div className="relative flex h-10 items-center justify-between px-1">
            <button type="button" onClick={() => toggleVoice(now.m!)} aria-label={now.playing ? t("thread.voice.pause") : t("thread.voice.play")} className={cn(key, "z-10")}>
              {now.playing ? <PauseMark size={18} /> : <PlayMark size={18} />}
            </button>
            {/* Whose it is, in the middle, whatever stands either side. */}
            <button type="button" onClick={() => router.push(`/chats/${chat!.id}#m-${now.id}`)} className="absolute inset-0 flex flex-col items-center justify-center px-[84px] text-center">
              <span className="max-w-full truncate text-[13px] leading-4 font-semibold" dir="auto">{who}</span>
              <span className="max-w-full truncate text-[11px] leading-[13px] text-muted-foreground" dir="auto">{chat!.name !== who ? chat!.name : t("thread.preview.voice")}</span>
            </button>
            <span className="z-10 flex items-center">
              <button type="button" onClick={() => setVoiceRate(SPEEDS[(SPEEDS.indexOf(rate) + 1) % SPEEDS.length])} aria-label={t("thread.voice.speed", { speed: `${format.number(rate)}×` })} className={cn(key, "text-[14px] font-semibold tabular-nums", rate === 1 && "text-muted-foreground")}>
                <bdi dir="ltr">{format.number(rate)}×</bdi>
              </button>
              <button type="button" onClick={stopVoice} aria-label={t("common.close")} className={key}>
                <X size={17} />
              </button>
            </span>
          </div>
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-[2px] bg-foreground/10">
            <span className="block h-full rounded-full bg-foreground" style={{ width: `${now.progress * 100}%` }} />
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const isSaid = (m: Message) => m.kind === "voice" && !m.meta.song && !m.meta.viewOnce && !!m.meta.src && !m.deleted;
