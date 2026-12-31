"use client";

// What Parley AI shows outside its own chat as well: the model's key (its settings) and the bubble a recap comes in (a chat's summary
// of its unread messages). Apart from ai-chat.tsx, so the chat itself is only fetched when it is opened.

import { useMemo, useRef } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { Check, Download } from "lucide-react";
import { cn } from "@/lib/cn";
import { spring } from "./motion";
import { useI18n } from "./i18n";
import { AssistantFace, type FaceMood } from "./assistant-face";
import { Tail } from "./bubble-tail";
import { TypingDots } from "./activity";

// One thing in a recap, and the messages it comes from. A recap of a person names the chat each point is from (where).
export type AiPoint = { text: string; refs: string[]; where?: string };

// The model's key: a metal disc with the download arrow, which turns into a ring that fills as the model comes in, then into a
// tick once it's here. One shape all the way through, so each state grows out of the last (AiSettings.kt ModelKey).
export function ModelKey({ state, progress, size = 48 }: { state: "get" | "downloading" | "done"; progress: number; size?: number }) {
  const r = 19;
  const round = 2 * Math.PI * r;
  const pop = { initial: { opacity: 0, scale: 0.5 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.5 }, transition: spring };
  return (
    <span className="metal relative grid shrink-0 place-items-center rounded-full" style={{ width: size, height: size }}>
      <AnimatePresence initial={false} mode="popLayout">
        {state === "downloading" ? (
          <motion.svg key="ring" viewBox="0 0 44 44" className="-rotate-90" style={{ width: size * 0.92, height: size * 0.92 }} {...pop} aria-hidden>
            <circle cx="22" cy="22" r={r} fill="none" stroke="currentColor" strokeOpacity={0.18} strokeWidth={3} />
            <motion.circle
              cx="22"
              cy="22"
              r={r}
              fill="none"
              stroke="currentColor"
              strokeWidth={3}
              strokeLinecap="round"
              strokeDasharray={round}
              initial={false}
              animate={{ strokeDashoffset: round * (1 - Math.max(0.02, progress)) }}
              transition={{ type: "tween", duration: 0.45, ease: "easeOut" }}
            />
          </motion.svg>
        ) : state === "done" ? (
          <motion.span key="done" className="grid place-items-center" {...pop}>
            <Check size={size * 0.42} strokeWidth={2.4} aria-hidden />
          </motion.span>
        ) : (
          <motion.span key="get" className="grid place-items-center" {...pop}>
            <Download size={size * 0.4} strokeWidth={2.1} aria-hidden />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  );
}

// The bird's bubble with a recap in it: also the chat's own summary of its unread messages (summary.tsx).
export function RecapBubble({
  text,
  points,
  asks,
  stopped,
  live,
  face,
  still,
  onJump,
  onHold,
  enter = false,
}: {
  // An answer in words, above the points it comes from.
  text?: string;
  points: AiPoint[];
  asks: AiPoint[];
  stopped?: boolean;
  live: boolean;
  // Points that are all there at once still drop in one after another (a summary opened in a chat).
  enter?: boolean;
  // The bird beside the bubble; none where the bird is already shown above it (the summary sheet).
  face: FaceMood | null;
  still: boolean;
  onJump: (ref: string) => void;
  onHold?: (x: number, y: number) => void;
}) {
  const turn = { points, asks, stopped };
  const { t } = useI18n();
  const timer = useRef<number | null>(null);
  const clear = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };
  const waiting = live && !text && turn.points.length === 0 && turn.asks.length === 0;
  const nothing = !live && !text && turn.points.length === 0 && turn.asks.length === 0;
  return (
    <motion.div data-ai-answer="" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={spring} className={cn("flex items-end gap-2", face && "pe-[10%]")}>
      {/* The bird beside its bubble as a person's picture sits beside theirs in a group: at the foot, the bubble's tail at it. */}
      {face && <AssistantFace size={34} mood={face} still={still} className="mb-px" />}
      <motion.div
        layout="size"
        transition={spring}
        onContextMenu={(e) => {
          if (waiting) return;
          if (!onHold) return;
          e.preventDefault();
          onHold(e.clientX, e.clientY);
        }}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse" || waiting || !onHold) return;
          const { clientX, clientY } = e;
          clear();
          timer.current = window.setTimeout(() => {
            timer.current = null;
            onHold?.(clientX, clientY);
          }, 420);
        }}
        onPointerUp={clear}
        onPointerLeave={clear}
        onPointerCancel={clear}
        className={cn(
          "relative min-w-0 rounded-(--bubble-radius) bg-(--bubble-in) text-[0.96875rem] leading-[1.45] [box-shadow:var(--bubble-in-shadow)] select-none",
          face ? "rounded-es-(--bubble-corner)" : "flex-1",
          waiting ? "px-4 py-3.5" : "px-3.5 pt-2.5 pb-2",
        )}
      >
        {face && <Tail mine={false} />}
        {waiting ? (
          <TypingDots />
        ) : nothing ? (
          <p className="text-muted-foreground">{t("thread.ai.nothing")}</p>
        ) : (
          <div className="flex flex-col gap-1">
            {text && (
              <p className="px-0.5 pb-0.5 whitespace-pre-wrap [overflow-wrap:anywhere]" dir="auto">
                <Inline text={text} />
              </p>
            )}
            {text && turn.points.length > 0 && <span aria-hidden className="my-1 h-px bg-foreground/[0.08]" />}
            <Points points={turn.points} live={live || enter} stagger={enter ? 0 : -1} onJump={onJump} />
            {turn.asks.length > 0 && (
              <div className="mt-1.5 flex flex-col gap-1 border-t border-foreground/[0.08] pt-2">
                <p className="text-[12.5px] font-semibold text-(--badge)">{t("thread.ai.waiting")}</p>
                <Points points={turn.asks} live={live || enter} stagger={enter ? turn.points.length : -1} onJump={onJump} ask />
              </div>
            )}
            {turn.stopped && <p className="mt-0.5 text-[12px] text-muted-foreground">{t("thread.ai.stopped")}</p>}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

function Points({ points, live, onJump, ask = false, stagger = -1 }: { points: AiPoint[]; live: boolean; onJump: (ref: string) => void; ask?: boolean; stagger?: number }) {
  const wait = (i: number) => (stagger >= 0 ? 0.12 + (stagger + i) * 0.11 : 0);
  return (
    <ul className="flex flex-col">
      {points.map((p, i) => (
        <motion.li
          key={`${i}-${p.refs[0] ?? ""}`}
          initial={live ? { opacity: 0, y: 6, filter: "blur(3px)" } : false}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ ...spring, delay: wait(i), opacity: { duration: 0.28, delay: wait(i) }, filter: { duration: 0.32, delay: wait(i) } }}
        >
          <button
            type="button"
            disabled={!p.refs[0]}
            onClick={() => p.refs[0] && onJump(p.refs[0])}
            className="-mx-1.5 flex w-[calc(100%+0.75rem)] items-start gap-2.5 rounded-[10px] px-1.5 py-1 text-start transition-colors duration-150 hover:bg-foreground/[0.045] active:bg-foreground/[0.07] disabled:hover:bg-transparent"
            dir="auto"
          >
            <span aria-hidden className={cn("mt-[0.6em] size-[6px] shrink-0 rounded-full", ask ? "bg-(--badge)" : "bg-foreground/30")} />
            <span className="min-w-0 [overflow-wrap:anywhere]">
              {p.where && <span className="font-semibold">{p.where} </span>}
              <Inline text={p.text} />
            </span>
          </button>
        </motion.li>
      ))}
    </ul>
  );
}

// **bold** as the model writes names and times; nothing else is marked up.
export function Inline({ text }: { text: string }) {
  const parts = useMemo(() => text.split(/(\*\*[^*]+\*\*)/g), [text]);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("**") && part.endsWith("**") && part.length > 4 ? (
          <strong key={i} className="font-semibold">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export function plain(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, "$1");
}
