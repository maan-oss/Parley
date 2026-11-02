"use client";

// A large file's transfer, on its bubble: the ring that fills as it goes up or comes down (the same ring and spring as an
// upload's), with Pause on it while it goes, Resume once it is paused, and a quiet breathing arc while it waits for the
// network: around a clock for a send, as a message waiting to go shows one, and a cloud for a download. And the line under a document's name that says how far it has got: "1.2 GB of 3.4 GB · 4 min left",
// "Paused · 1.2 GB of 3.4 GB", "Waiting for network · …".
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, Clock3, CloudOff, Pause } from "lucide-react";
import { cn } from "@/lib/cn";
import { timeLeftOf } from "@/lib/transfer-rate";
import type { Formatters } from "@/lib/i18n/format";
import type { Translate } from "@/lib/i18n";
import { useI18n } from "./i18n";
import { DUR, EASE, popSpring, progressSpring, useReduceMotion } from "./ui";

export type TransferState = "running" | "paused" | "waiting";


export function TransferRing({
  value,
  state,
  direction,
  size = 36,
  className,
  onToggle,
}: {
  value: number;
  state: TransferState;
  direction: "up" | "down";
  size?: number;
  className?: string;
  // Running or waiting: pauses. Paused: resumes.
  onToggle: () => void;
}) {
  const { t, locale } = useI18n();
  const reduce = useReduceMotion();
  const r = size / 2 - 3;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(1, value));
  const started = v > 0.015;
  const spinning = state === "running" && !started;
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(v);
  const up = direction === "up";
  const label =
    state === "paused"
      ? t(up ? "thread.send.resume" : "thread.transfer.resumeDownload")
      : state === "waiting"
        ? `${t("thread.send.waiting")}. ${t(up ? "thread.send.pause" : "thread.transfer.pauseDownload")}`
        : `${t(up ? "thread.send.pause" : "thread.transfer.pauseDownload")}. ${up ? t("thread.send.progress", { percent }) : t("media.downloading", { percent })}`;
  const Glyph = state === "paused" ? (up ? ArrowUp : ArrowDown) : state === "waiting" ? (up ? Clock3 : CloudOff) : Pause;
  // The data- names say what the ring is doing, for the bubble's own checks (e2e) as for the eye.
  const marks = up
    ? { "data-upload-ring": state === "running" ? "" : undefined, "data-resume": state === "paused" ? "" : undefined, "data-waiting": state === "waiting" ? "" : undefined }
    : { "data-download-ring": state === "running" ? "" : undefined, "data-resume-download": state === "paused" ? "" : undefined, "data-waiting": state === "waiting" ? "" : undefined };
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      aria-label={label}
      {...marks}
      className={cn("relative grid shrink-0 place-items-center rounded-full transition-transform duration-150 active:scale-90", className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size} aria-hidden className={cn("absolute inset-0 -rotate-90", spinning && "animate-spin")}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="currentColor" strokeOpacity={0.22} strokeWidth={2.5} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={false}
          animate={{
            strokeDashoffset: spinning ? c * 0.75 : c * (1 - v),
            // Waiting breathes, so it reads as held rather than stuck; paused rests a little dimmer.
            opacity: state === "waiting" && !reduce ? [1, 0.38, 1] : state === "paused" ? 0.7 : 1,
          }}
          transition={state === "waiting" && !reduce ? { strokeDashoffset: progressSpring, opacity: { duration: 1.8, ease: "easeInOut", repeat: Infinity } } : progressSpring}
        />
      </svg>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={state}
          className="relative grid place-items-center"
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4 }}
          transition={reduce ? { duration: 0.12 } : popSpring}
        >
          {/* Pause as two solid bars; the other glyphs as lines. */}
          <Glyph size={Math.round(size * (state === "running" ? 0.34 : 0.4))} {...(state === "running" ? { fill: "currentColor", strokeWidth: 0 } : { strokeWidth: 2.2 })} />
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

// One control in a place where it changes (the ring, Retry, Download): the new one pops in as the old one pops out, with
// the same spring as the ring's glyph. `id` null leaves the place empty.
export function Swap({ id, className, children }: { id: string | null; className?: string; children: ReactNode }) {
  const reduce = useReduceMotion();
  return (
    <AnimatePresence mode="popLayout" initial={false}>
      {id && (
        <motion.span
          key={id}
          className={className}
          initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.6 }}
          transition={reduce ? { duration: 0.12 } : popSpring}
        >
          {children}
        </motion.span>
      )}
    </AnimatePresence>
  );
}

// "4 min left", "About 2 hours left", from seconds.
export function timeLeftText(t: Translate, seconds: number): string {
  const left = timeLeftOf(seconds);
  return left.unit === "second"
    ? t("thread.transfer.secondsLeft", { count: left.count })
    : left.unit === "minute"
      ? t("thread.transfer.minutesLeft", { count: left.count })
      : t("thread.transfer.hoursLeft", { count: left.count });
}

// The line that says how far a transfer has got, in the reader's language and digits.
export function transferText(t: Translate, format: Formatters, s: { state: TransferState | "failed"; done: number; total: number; left?: number | null }): string {
  const done = format.bytes(Math.min(s.done, s.total));
  const total = format.bytes(s.total);
  if (s.state === "paused") return t("thread.transfer.paused", { done, total });
  if (s.state === "waiting") return t("thread.transfer.waiting", { done, total });
  if (s.state === "failed") return t("thread.transfer.downloadFailed", { done, total });
  return typeof s.left === "number" ? t("thread.transfer.sizesLeft", { done, total, left: timeLeftText(t, s.left) }) : t("thread.transfer.sizes", { done, total });
}

// The line itself. It changes in place with a short cross-fade when what it says changes (going, paused, waiting), and the
// figures counting up change without one, in fixed-width digits so they don't jitter.
export function TransferLine({ text, kind, tone, className }: { text: string; kind: string; tone?: "danger"; className?: string }) {
  const reduce = useReduceMotion();
  return (
    <span className={cn("relative block min-w-0 overflow-hidden", className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={kind}
          dir="auto"
          className={cn("block truncate tabular-nums", tone === "danger" && "text-(--danger)")}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? { opacity: 0 } : { opacity: 0, y: -4 }}
          transition={{ duration: DUR.base, ease: EASE }}
        >
          {text}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
