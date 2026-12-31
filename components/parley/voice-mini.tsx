"use client";

// What plays on after its chat has been left (voice-play.ts), across the top of the page on a phone, on a card at the foot of the
// list on a computer: pause, whose it is, passing over silences, the speed, and away with it. Pressed, it opens the chat there.

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect } from "react";
import { Pause, Play, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Message } from "@/lib/types";
import { useApp } from "./provider";
import { useI18n } from "./i18n";
import { spring } from "./ui";
import { useAppRouter } from "./app-nav";
import { setNextVoice, setSkipSilence, setVoiceRate, stopVoice, toggleVoice, useSkipSilence, useVoiceNow, useVoiceRate } from "./voice-play";

const SPEEDS = [1, 1.5, 2];

export default function VoiceMini({ pathname }: { pathname: string }) {
  const { state } = useApp();
  const { t, format } = useI18n();
  const router = useAppRouter();
  const now = useVoiceNow();
  const rate = useVoiceRate();
  const skips = useSkipSilence();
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
          animate={{ height: 46, opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={spring}
          role="region"
          aria-label={t("thread.preview.voice")}
          data-voice-mini
          className="relative z-[45] shrink-0 overflow-hidden md:glass-strong md:fixed md:start-[88px] md:bottom-5 md:w-[336px] md:rounded-[23px]"
        >
          <div className="flex h-[46px] items-center gap-0.5 ps-1.5 pe-1">
            <button type="button" onClick={() => toggleVoice(now.m!)} aria-label={now.playing ? t("thread.voice.pause") : t("thread.voice.play")} className={key}>
              {now.playing ? <Pause size={18} fill="currentColor" strokeWidth={0} /> : <Play size={17} fill="currentColor" className="ms-0.5" />}
            </button>
            <button type="button" onClick={() => router.push(`/chats/${chat!.id}#m-${now.id}`)} className="flex h-full min-w-0 flex-1 items-center gap-2 ps-1 text-start">
              <span className="truncate text-[14.5px] font-semibold" dir="auto">{who}</span>
              {chat!.name !== who && <span className="min-w-0 truncate text-[13px] text-muted-foreground" dir="auto">{chat!.name}</span>}
              <span className="ms-auto shrink-0 pe-1 text-[13px] tabular-nums text-muted-foreground" dir="ltr">{format.number(Math.floor(now.at / 60))}:{format.number(Math.floor((now.at % 60) / 10))}{format.number(Math.floor(now.at % 10))}</span>
            </button>
            <button type="button" role="switch" aria-checked={skips} aria-label={t("thread.voice.skipSilence")} title={t("thread.voice.skipSilence")} onClick={() => setSkipSilence(!skips)} className={cn(key, "size-8", skips && "bg-foreground text-background")}>
              <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="rtl:-scale-x-100">
                <path d="M3 10v4M6.5 7v10M20.9 10v4M17.5 7v10M9.3 13.4c1-2.6 4.4-2.6 5.4 0M15.1 10.9l-.3 2.7-2.6-.5" />
              </svg>
            </button>
            <button type="button" onClick={() => setVoiceRate(SPEEDS[(SPEEDS.indexOf(rate) + 1) % SPEEDS.length])} aria-label={t("thread.voice.speed", { speed: `${format.number(rate)}×` })} className={cn(key, "text-[14px] font-semibold tabular-nums")}>
              <bdi dir="ltr">{format.number(rate)}×</bdi>
            </button>
            <button type="button" onClick={stopVoice} aria-label={t("common.close")} className={key}>
              <X size={17} />
            </button>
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
