"use client";

import { AssistantBadge } from "./assistant-badge";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ArrowDown, ArrowLeft, Check, Copy, Download, Lock, Settings, Sparkles, Square, WifiOff, X } from "lucide-react";
import { Send } from "./glyphs";
import { cn } from "@/lib/cn";
import { copyToClipboard } from "@/lib/clipboard";
import { ActionMenu, Avatar, IconButton, Segmented, Sheet, useIsDesktop } from "./ui";
import { spring } from "./motion";
import { useI18n } from "./i18n";
import { AssistantFace, type FaceMood } from "./assistant-face";
import { Tail } from "./bubble-tail";
import { TypingDots } from "./activity";
import { SearchField } from "./pickers";

// Parley AI's chat: it keeps to your chats. It catches you up on a chat, a person or everything unread, and finds what was
// said; anything else gets a short, friendly no (lib/assistant/scope.ts). Everything on screen and nothing of the model: the
// caller (assistant-chat.tsx) gives the turns and does the work.
//
// - The box at the foot takes a question ("when is dinner?", "catch me up on Family"); the key beside it opens a sheet of
//   your chats and people (unread first, as the caller orders them).
// - What you asked shows as your own bubble; the answer comes as the bird's bubble, typing dots first, then its words or
//   each point dropping in as it is written. A tap on a point opens the chat at the message it comes from; a hold copies.
// - While an answer is being written the send key is a stop key, and stopping keeps what was written.
// - The keyboard never opens by itself, and goes once a question is sent on a phone.

// A chat or a person to be caught up on.
export type AiSubject = { id: string; kind: "chat" | "person"; name: string; hue: number; photo?: string; unread?: number };
// One thing in a recap, and the messages it comes from. A recap of a person names the chat each point is from (where).
export type AiPoint = { text: string; refs: string[]; where?: string };
// What was asked: a chat or person picked from the sheet, or words typed. An answer: words, points, or both (an answer and
// the lines it comes from), and the chat or person it is about.
export type AiTurn =
  | { id: string; role: "user"; subject?: AiSubject; text?: string }
  | { id: string; role: "assistant"; subject?: AiSubject | null; text?: string; points: AiPoint[]; asks: AiPoint[]; stopped?: boolean };

type Props = {
  turns: AiTurn[];
  // The recap being written, if any.
  busyId: string | null;
  // Whether a recap can be asked for now.
  ready: boolean;
  // The person's first name, for the greeting.
  name: string;
  // What can be caught up on, in the order to show them (unread first).
  chats: AiSubject[];
  people: AiSubject[];
  // Where the box is while the model isn't on this device: its download bar (DownloadBar).
  download?: ReactNode;
  // The header's settings key: the Parley AI settings page.
  onSettings: () => void;
  onCatchUp: (subject: AiSubject) => void;
  // Words typed and sent.
  onAsk: (text: string) => void;
  onStop: () => void;
  // A point tapped: open the chat at that message (the caller's ids say which chat).
  onJump: (ref: string) => void;
  onBack: () => void;
  className?: string;
};

// How long the bird stays pleased after a recap lands.
const PLEASED_MS = 2400;

export function AiChatView({ turns, busyId, ready, name, chats, people, download, onSettings, onCatchUp, onAsk, onStop, onJump, onBack, className }: Props) {
  const { t } = useI18n();
  const desktop = useIsDesktop();
  const [held, setHeld] = useState<{ turn: AiTurn; x: number; y: number } | null>(null);
  const [picking, setPicking] = useState(false);
  const [pleased, setPleased] = useState(false);
  const [away, setAway] = useState(false);
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const stuck = useRef(true);
  const last = turns.at(-1);
  const busy = !!busyId;
  const busyTurn = busyId ? turns.find((x) => x.id === busyId) : undefined;
  // How much of the newest answer is there: its points and its words, so the view follows it as it grows.
  const lastPoints = last?.role === "assistant" ? last.points.length + last.asks.length + (last.text ? 1 + Math.floor(last.text.length / 40) : 0) : 0;

  const wasBusy = useRef(busy);
  useEffect(() => {
    if (wasBusy.current && !busy && lastPoints > 0) {
      setPleased(true);
      const id = window.setTimeout(() => setPleased(false), PLEASED_MS);
      wasBusy.current = busy;
      return () => window.clearTimeout(id);
    }
    wasBusy.current = busy;
  }, [busy, lastPoints]);
  const mood: FaceMood = busy ? "thinking" : pleased ? "happy" : "idle";

  // Kept at the newest point while a recap comes in, unless the reader has scrolled up; then a button brings it back.
  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const fromFoot = el.scrollHeight - el.scrollTop - el.clientHeight;
    stuck.current = fromFoot < 48;
    setAway(fromFoot > 240);
  };
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && stuck.current) el.scrollTo({ top: el.scrollHeight, behavior: turns.length > 1 ? "smooth" : "auto" });
  }, [turns.length, lastPoints, busyId]);
  const toFoot = () => {
    const el = scrollRef.current;
    if (!el) return;
    stuck.current = true;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  };

  const pick = (s: AiSubject) => {
    setPicking(false);
    if (busy || !ready) return;
    stuck.current = true;
    onCatchUp(s);
  };

  const send = () => {
    const q = text.trim();
    if (!q || busy || !ready) return;
    stuck.current = true;
    onAsk(q);
    setText("");
    // On a phone the keyboard goes once the question is sent, as it does after a message.
    if (!desktop) boxRef.current?.blur();
  };

  const copy = (turn: AiTurn) => {
    if (turn.role !== "assistant") return;
    const words = turn.text ? plain(turn.text) : turn.points.map((p) => plain(p.text)).join("\n");
    void copyToClipboard([words, ...turn.asks.map((p) => plain(p.text))].filter(Boolean).join("\n"));
  };

  const empty = turns.length === 0;

  return (
    <section className={cn("relative flex min-h-0 min-w-0 flex-1 flex-col bg-background", className)} aria-label="Parley AI" data-ai-busy={busy ? "" : undefined}>
      <header className="relative z-20 flex items-center gap-1.5 bg-background px-2 pt-[calc(env(safe-area-inset-top)+8px)] pb-2 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-5 after:bg-gradient-to-b after:from-background after:to-transparent md:px-4 md:pt-3">
        <IconButton label={t("chats.backToChats")} icon={ArrowLeft} mirror tone="bar" className="split:hidden" onClick={onBack} />
        <div className="flex min-w-0 flex-1 items-center gap-2.5 px-1.5">
          <AssistantFace size={desktop ? 40 : 38} mood={mood} />
          <span className="min-w-0 flex-1">
            <span className="flex min-w-0 items-center gap-1.5">
              <span className="truncate text-[15.5px] font-semibold tracking-[-0.01em]">Parley AI</span>
              <AssistantBadge />
            </span>
            <AnimatePresence initial={false}>
              {busyTurn && (
                <motion.span
                  key="reading"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className="block truncate text-[12.5px] text-foreground/75"
                >
                  <span className="ai-shimmer">{t("thread.ai.reading", { name: busyTurn.subject?.name ?? t("chats.nav.chats") })}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        </div>
        <IconButton label={t("assistant.chatSettings")} icon={Settings} tone="bar" onClick={onSettings} />
      </header>

      <div ref={scrollRef} onScroll={onScroll} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 md:px-[6%]" aria-live="polite" aria-busy={busy}>
        <div className="mx-auto flex min-h-full max-w-[680px] flex-col pb-4">
          {empty ? (
            <Welcome name={name} />
          ) : (
            <div className="mt-auto flex flex-col gap-3 pt-4">
              {turns.map((turn) =>
                turn.role === "user" ? (
                  <Asked key={turn.id} subject={turn.subject} text={turn.text} />
                ) : (
                  <Answer key={turn.id} turn={turn} live={turn.id === busyId} onJump={onJump} onHold={(x, y) => setHeld({ turn, x, y })} />
                ),
              )}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {away && !empty && (
          <motion.button
            type="button"
            key="foot"
            aria-label={t("thread.ai.latest")}
            onClick={toFoot}
            initial={{ opacity: 0, scale: 0.8, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 8 }}
            transition={spring}
            className="glass-strong absolute start-1/2 bottom-[calc(env(safe-area-inset-bottom)+84px)] z-20 grid size-10 -translate-x-1/2 place-items-center rounded-full shadow-[0_10px_24px_-12px_rgb(0_0_0/0.45)] rtl:translate-x-1/2 md:bottom-[96px]"
          >
            <ArrowDown size={18} strokeWidth={2.1} />
          </motion.button>
        )}
      </AnimatePresence>

      <div className="relative z-10 px-3 pt-1.5 pb-[calc(env(safe-area-inset-bottom)+10px)] md:px-6 md:pb-4">
        <AnimatePresence initial={false} mode="popLayout">
          {!ready && download ? (
            <motion.div key="get" initial={{ opacity: 0, y: 14, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.97 }} transition={spring} className="mx-auto max-w-[680px]">
              {download}
            </motion.div>
          ) : (
            <motion.div key="box" initial={{ opacity: 0, y: 14, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 8 }} transition={spring}>
        <form
          className="mx-auto flex max-w-[680px] items-end gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          {/* Catch up on a chat or a person, picked from a sheet: the bird's own key, beside the box. */}
          <button
            type="button"
            disabled={!ready || busy}
            onClick={() => setPicking(true)}
            aria-label={t("thread.ai.catchUp")}
            className="metal hit-area relative grid size-[52px] shrink-0 place-items-center rounded-full shadow-[0_12px_26px_-16px_rgb(0_0_0/0.6)] transition-[transform,opacity] duration-150 active:scale-90 disabled:opacity-50"
          >
            <Sparkles size={20} strokeWidth={2} />
          </button>
          <div className="flex min-h-[52px] min-w-0 flex-1 items-end gap-1.5 rounded-[26px] bg-surface p-1.5 ps-4 shadow-[inset_0_0_0_1px_rgb(127_127_127/0.14),0_10px_28px_-18px_rgb(0_0_0/0.5)]">
            <textarea
              ref={boxRef}
              value={text}
              rows={1}
              disabled={!ready}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && (desktop || e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder={t("thread.ai.placeholder")}
              aria-label={t("thread.ai.placeholder")}
              enterKeyHint="send"
              dir="auto"
              className="max-h-[140px] min-h-10 min-w-0 flex-1 resize-none [field-sizing:content] bg-transparent py-[9px] text-start text-[0.96875rem] leading-[22px] outline-none placeholder:text-muted-foreground disabled:opacity-60"
            />
            <AnimatePresence initial={false} mode="popLayout">
              {busy ? (
                <motion.button
                  key="stop"
                  type="button"
                  aria-label={t("thread.ai.stop")}
                  onClick={onStop}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={spring}
                  className="hit-area relative grid size-10 shrink-0 place-items-center rounded-full bg-foreground text-background active:scale-90"
                >
                  <Square size={12} strokeWidth={0} fill="currentColor" />
                </motion.button>
              ) : (
                <motion.button
                  key="send"
                  type="submit"
                  aria-label={t("thread.composer.send")}
                  disabled={!text.trim() || !ready}
                  onMouseDown={(e) => desktop && e.preventDefault()}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={spring}
                  className={cn(
                    "hit-area relative grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,color] duration-200 active:scale-90",
                    text.trim() && ready ? "metal" : "bg-foreground/[0.07] text-muted-foreground",
                  )}
                >
                  <Send size={17} strokeWidth={2} className="rtl:-scale-x-100" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <PickSheet open={picking} onClose={() => setPicking(false)} chats={chats} people={people} onPick={pick} />
      <ActionMenu
        open={!!held}
        onClose={() => setHeld(null)}
        items={held ? [{ key: "copy", label: t("common.copy"), icon: Copy, onSelect: () => copy(held.turn) }] : []}
        anchor={held ? { x: held.x, y: held.y } : null}
      />
    </section>
  );
}

// ----- The empty chat: the bird and a hello -----

function Welcome({ name }: { name: string }) {
  const { t } = useI18n();
  const lines = [
    { icon: WifiOff, text: t("thread.ai.offline") },
    { icon: Lock, text: t("thread.ai.private") },
    { icon: Sparkles, text: t("thread.ai.helps") },
  ];
  return (
    <div className="my-auto flex flex-col items-center pt-4 pb-6 text-center">
      <motion.div initial={{ opacity: 0, y: 18, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...spring, delay: 0.05 }}>
        <AssistantFace size={152} mood="idle" plate={false} />
      </motion.div>
      <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.12 }} className="mt-2 text-[28px] font-semibold tracking-[-0.025em]">
        {t("thread.ai.hello", { name })}
      </motion.h2>
      <ul className="mt-5 flex flex-col gap-2.5 text-start">
        {lines.map(({ icon: Icon, text }, i) => (
          <motion.li
            key={text}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...spring, delay: 0.2 + i * 0.07 }}
            className="flex items-center gap-3 text-[14.5px] text-foreground/80"
          >
            <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-foreground/[0.06] text-foreground/75">
              <Icon size={16} strokeWidth={2} />
            </span>
            {text}
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

// ----- The model's download, where the box goes until it is on this device -----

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

// ----- The model's download, where the box goes until it is on this device -----

// The title, and under it only what's happening: how much has come in, or what went wrong.
export function DownloadBar({
  state,
  progress,
  title,
  line,
  problem,
  onGet,
  onCancel,
}: {
  state: "absent" | "downloading" | "unsupported" | "unknown";
  progress: number;
  title: string;
  line?: string | null;
  problem?: boolean;
  onGet: () => void;
  onCancel: () => void;
}) {
  const { t } = useI18n();
  const downloading = state === "downloading";
  const off = state === "unsupported" || state === "unknown";
  return (
    <div className="flex min-h-[64px] items-center gap-3 rounded-[32px] bg-surface p-2 pe-3 shadow-[inset_0_0_0_1px_rgb(127_127_127/0.14),0_10px_28px_-18px_rgb(0_0_0/0.5)]">
      {!off && (
        <button type="button" disabled={downloading} onClick={onGet} aria-label={title} className="hit-area relative rounded-full transition-transform duration-150 active:scale-90 disabled:active:scale-100">
          <ModelKey state={downloading ? "downloading" : "get"} progress={progress} />
        </button>
      )}
      <button type="button" disabled={off || downloading} onClick={onGet} className={cn("min-w-0 flex-1 text-start", off && "ps-2")}>
        <span className={cn("block truncate", off ? "text-[14.5px] text-muted-foreground" : "text-[15px] font-semibold tracking-[-0.01em]")}>{title}</span>
        <AnimatePresence initial={false}>
          {line && (
            <motion.span
              key="line"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className={cn("block truncate text-[13px] tabular-nums", problem ? "text-(--danger)" : "text-muted-foreground")}
            >
              {line}
            </motion.span>
          )}
        </AnimatePresence>
      </button>
      <AnimatePresence initial={false}>
        {downloading && (
          <motion.span key="x" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }} transition={spring}>
            <IconButton label={t("assistant.cancel")} icon={X} size="sm" onClick={onCancel} />
          </motion.span>
        )}
      </AnimatePresence>
    </div>
  );
}

// ----- What was asked for: your own bubble -----

function Asked({ subject, text }: { subject?: AiSubject; text?: string }) {
  const { t } = useI18n();
  return (
    <motion.div initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring} className="flex justify-end ps-[18%]">
      <div
        className={cn(
          "relative flex min-w-0 items-center gap-2 rounded-(--bubble-radius) rounded-se-(--bubble-corner) bg-(--bubble-out) text-[0.96875rem] leading-[1.42] text-(--bubble-out-text) [box-shadow:var(--bubble-out-shadow)]",
          subject ? "py-1.5 ps-1.5 pe-3.5" : "px-3.5 py-2",
        )}
      >
        <Tail mine />
        {subject && <Avatar name={subject.name} hue={subject.hue} photo={subject.photo} size={26} />}
        <span className={cn("min-w-0", subject ? "truncate" : "whitespace-pre-wrap [overflow-wrap:anywhere]")} dir="auto">
          {subject ? t("thread.ai.catchMe", { name: subject.name }) : text}
        </span>
      </div>
    </motion.div>
  );
}

// ----- The answer: the model's own words, written out as they come -----

// The words shown so far: they catch up with what the model has written a few letters a frame, so an answer reads as typed
// rather than landing in lumps. An answer already there when the chat opens shows whole.
function useTyped(text: string, live: boolean): string {
  const [count, setCount] = useState(() => (live ? 0 : text.length));
  const target = text.length;
  useEffect(() => {
    if (count >= target) return;
    const id = window.setTimeout(() => setCount((c) => Math.min(target, c + Math.max(1, Math.ceil((target - c) / 18)))), 16);
    return () => window.clearTimeout(id);
  }, [count, target]);
  return text.slice(0, Math.min(count, target));
}

function Answer({ turn, live, onJump, onHold }: { turn: Extract<AiTurn, { role: "assistant" }>; live: boolean; onJump: (ref: string) => void; onHold: (x: number, y: number) => void }) {
  const { t } = useI18n();
  const full = turn.text ?? turn.points.map((p) => p.text).join("\n");
  const typed = useTyped(full, live);
  const typing = live || typed.length < full.length;
  const waiting = live && !full;
  const nothing = !live && !full && turn.asks.length === 0;
  const timer = useRef<number | null>(null);
  const clear = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };
  // Each line that is one of the answer's points opens the message it comes from, once the answer is written.
  const refOf = useMemo(() => new Map(turn.points.filter((p) => p.refs[0]).map((p) => [plain(p.text).trim(), p.refs[0]])), [turn.points]);
  const lines = typed.split("\n").filter((l) => l.trim());
  return (
    <motion.div data-ai-answer="" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={spring} className="flex pe-[10%]">
      <motion.div
        layout="size"
        transition={spring}
        onContextMenu={(e) => {
          if (waiting) return;
          e.preventDefault();
          onHold(e.clientX, e.clientY);
        }}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse" || waiting) return;
          const { clientX, clientY } = e;
          clear();
          timer.current = window.setTimeout(() => {
            timer.current = null;
            onHold(clientX, clientY);
          }, 420);
        }}
        onPointerUp={clear}
        onPointerLeave={clear}
        onPointerCancel={clear}
        className={cn(
          "relative min-w-0 rounded-(--bubble-radius) rounded-ss-(--bubble-corner) bg-(--bubble-in) text-[0.96875rem] leading-[1.45] [box-shadow:var(--bubble-in-shadow)] select-none",
          waiting ? "px-4 py-3.5" : "px-3.5 py-2",
        )}
      >
        {waiting ? (
          <TypingDots />
        ) : nothing ? (
          <p className="text-muted-foreground">{t("thread.ai.nothing")}</p>
        ) : (
          <div className="flex flex-col gap-1" dir="auto">
            {lines.map((line, i) => {
              const at = !typing ? refOf.get(plain(line).trim()) : undefined;
              const pen = typing && i === lines.length - 1;
              const words = (
                <>
                  <Inline text={line} />
                  {pen && <span aria-hidden className="ai-pen ms-px text-foreground/60">▍</span>}
                </>
              );
              return at ? (
                <button
                  key={i}
                  type="button"
                  onClick={() => onJump(at)}
                  className="-mx-1.5 rounded-[10px] px-1.5 py-0.5 text-start transition-colors duration-150 [overflow-wrap:anywhere] hover:bg-foreground/[0.045] active:bg-foreground/[0.07]"
                >
                  {words}
                </button>
              ) : (
                <p key={i} className="whitespace-pre-wrap [overflow-wrap:anywhere]">
                  {words}
                </p>
              );
            })}
            {!typing && turn.asks.length > 0 && (
              <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={spring} className="mt-1 flex flex-col gap-0.5 border-t border-foreground/[0.08] pt-2">
                <p className="text-[12.5px] font-semibold text-(--badge)">{t("thread.ai.waiting")}</p>
                {turn.asks.map((p, i) => (
                  <button
                    key={`${i}-${p.refs[0] ?? ""}`}
                    type="button"
                    disabled={!p.refs[0]}
                    onClick={() => p.refs[0] && onJump(p.refs[0])}
                    className="-mx-1.5 rounded-[10px] px-1.5 py-0.5 text-start transition-colors duration-150 [overflow-wrap:anywhere] hover:bg-foreground/[0.045] active:bg-foreground/[0.07] disabled:hover:bg-transparent"
                  >
                    {p.where && <span className="font-semibold">{p.where} </span>}
                    <Inline text={p.text} />
                  </button>
                ))}
              </motion.div>
            )}
            {turn.stopped && !typing && <p className="mt-0.5 text-[12px] text-muted-foreground">{t("thread.ai.stopped")}</p>}
          </div>
        )}
      </motion.div>
    </motion.div>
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
function Inline({ text }: { text: string }) {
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

function plain(text: string): string {
  return text.replace(/\*\*([^*]+)\*\*/g, "$1");
}

// ----- What to catch up on: your chats and your people -----

function PickSheet({ open, onClose, chats, people, onPick }: { open: boolean; onClose: () => void; chats: AiSubject[]; people: AiSubject[]; onPick: (s: AiSubject) => void }) {
  const { t } = useI18n();
  const [tab, setTab] = useState<"chat" | "person">("chat");
  const [q, setQ] = useState("");
  const close = () => {
    setQ("");
    onClose();
  };
  const list = (tab === "chat" ? chats : people).filter((s) => !q.trim() || s.name.toLocaleLowerCase().includes(q.trim().toLocaleLowerCase()));
  return (
    <Sheet open={open} onClose={close} title={t("thread.ai.catchUp")}>
      <div className="flex flex-col gap-3">
        <Segmented
          id="ai-pick"
          label={t("thread.ai.catchUp")}
          value={tab}
          onChange={setTab}
          options={[
            { value: "chat", label: t("chats.nav.chats") },
            { value: "person", label: t("thread.ai.people") },
          ]}
        />
        <SearchField value={q} onChange={setQ} placeholder={t("common.search")} />
        <ul className="-mx-2 flex max-h-[min(56vh,520px)] flex-col overflow-y-auto overscroll-contain">
          {list.map((s) => (
            <li key={`${s.kind}-${s.id}`}>
              <button
                type="button"
                onClick={() => {
                  setQ("");
                  onPick(s);
                }}
                className="flex w-full items-center gap-3 rounded-[14px] px-2 py-2 text-start transition-colors duration-150 hover:bg-foreground/[0.045] active:bg-foreground/[0.07]"
              >
                <Avatar name={s.name} hue={s.hue} photo={s.photo} size={44} />
                <span className="min-w-0 flex-1 truncate text-[15.5px] font-medium" dir="auto">
                  {s.name}
                </span>
                {!!s.unread && (
                  <span className="grid h-[22px] min-w-[22px] place-items-center rounded-full bg-(--badge) px-1.5 text-[12px] font-bold text-(--badge-text) tabular-nums">
                    {s.unread > 99 ? "99+" : s.unread}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </Sheet>
  );
}
