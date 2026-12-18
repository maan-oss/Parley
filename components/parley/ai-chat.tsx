"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  BookOpen,
  CalendarDays,
  Check,
  Copy,
  EllipsisVertical,
  Lightbulb,
  Lock,
  Minimize2,
  PenLine,
  RotateCw,
  Send,
  Sparkles,
  Square,
  Volume2,
  VolumeX,
  Wand2,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type { Key } from "@/lib/i18n";
import { copyToClipboard } from "@/lib/clipboard";
import { ActionMenu, IconButton, useIsDesktop, useReduceMotion, type MenuItem } from "./ui";
import { spring } from "./motion";
import { useI18n } from "./i18n";
import { AssistantFace, type FaceMood } from "./assistant-face";
import { Tail } from "./bubble-tail";

// Parley AI's chat, as it looks: everything on screen, nothing of the model. The caller (the Parley AI chat, which runs the
// model on this device) gives the conversation and what to do with a question; this draws it.
//
// What it takes from the AI apps people know, in Parley's own way:
// - An answer is written straight onto the page, full width, not in a bubble (Claude, ChatGPT, Gemini): long answers, lists
//   and code read as a page does. The question stays in Parley's own bubble.
// - The bird says what is happening, as Claude's mark and Gemini's glow do: thinking while the answer is on its way, a
//   little hop when it lands. In the header and at the head of the answer being written; earlier answers show it at rest.
// - "Thinking" shimmers until the first words come, then the words stream in with a soft caret (ChatGPT, Claude).
// - An empty chat greets by name and offers things to ask in a few kinds (Meta AI's grouped prompts in WhatsApp,
//   ChatGPT's suggestions), each a tap away.
// - Under an answer: copy, read aloud, try again; and the next step as chips, Shorter, Simpler, More detail (Gemini's
//   "modify response").
// - A question of yours can be taken back to edit (ChatGPT): it and what followed it go, and its words return to the box.
// - The send key turns into a stop key while an answer is being written, and stopping keeps what was written (all of them).
// - A note that it can be wrong sits under the box, out of the way (Gemini, ChatGPT).

export type AiTurn = { id: string; role: "user" | "assistant"; text: string; stopped?: boolean; note?: string };

export type AiChatLabels = {
  placeholder: string;
  send: string;
  stop: string;
  copy: string;
  copied: string;
  retry: string;
  stopped: string;
  back: string;
  more: string;
  // The line under the greeting: what Parley AI is and where it runs.
  intro: string;
  // The line under the name in the header, at rest.
  subtitle: string;
};

type Props = {
  turns: AiTurn[];
  // The answer being written, if any.
  busyId: string | null;
  // Whether a question can be asked now (the model is here).
  ready: boolean;
  // What the model is doing before it can answer ("Getting ready…"), shown in place of "Thinking".
  preparing?: string | null;
  // The person's first name, for the greeting.
  name: string;
  labels: AiChatLabels;
  menu: MenuItem[];
  // Drawn under the greeting when the model isn't here yet (its download card).
  engineCard?: ReactNode;
  onAsk: (text: string) => void;
  onStop: () => void;
  onRetry: (answerId: string) => void;
  // A question taken back: it and everything after it go (the caller does that), its words go back into the box.
  onEdit?: (questionId: string) => void;
  onBack: () => void;
  className?: string;
};

// What to ask, by kind: the label key, its icon, and the keys of its questions.
const KINDS: { key: string; label: Key; icon: LucideIcon; asks: Key[] }[] = [
  { key: "write", label: "thread.ai.kind.write", icon: PenLine, asks: ["thread.ai.ask.write1", "thread.ai.ask.write2", "thread.ai.ask.write3"] },
  { key: "learn", label: "thread.ai.kind.learn", icon: BookOpen, asks: ["thread.ai.ask.learn1", "thread.ai.ask.learn2", "thread.ai.ask.learn3"] },
  { key: "plan", label: "thread.ai.kind.plan", icon: CalendarDays, asks: ["thread.ai.ask.plan1", "thread.ai.ask.plan2", "thread.ai.ask.plan3"] },
  { key: "fun", label: "thread.ai.kind.fun", icon: Lightbulb, asks: ["thread.ai.ask.fun1", "thread.ai.ask.fun2", "thread.ai.ask.fun3"] },
];

// The next step after an answer: its chip, and what is asked for it.
const NEXT: { label: Key; ask: Key; icon: LucideIcon }[] = [
  { label: "thread.ai.next.shorter", ask: "thread.ai.next.shorterAsk", icon: Minimize2 },
  { label: "thread.ai.next.simpler", ask: "thread.ai.next.simplerAsk", icon: Wand2 },
  { label: "thread.ai.next.more", ask: "thread.ai.next.moreAsk", icon: Sparkles },
];

// How long the bird stays pleased after an answer lands.
const PLEASED_MS = 2400;

export function AiChatView({ turns, busyId, ready, preparing, name, labels, menu, engineCard, onAsk, onStop, onRetry, onEdit, onBack, className }: Props) {
  const { t, dir, lang } = useI18n();
  const desktop = useIsDesktop();
  const [text, setText] = useState("");
  const [menuAt, setMenuAt] = useState<{ x: number; y: number } | null>(null);
  const [held, setHeld] = useState<{ turn: AiTurn; x: number; y: number } | null>(null);
  const [kind, setKind] = useState(KINDS[0].key);
  const [pleased, setPleased] = useState(false);
  const [reading, setReading] = useState<string | null>(null);
  const [away, setAway] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLTextAreaElement>(null);
  const stuck = useRef(true);
  const last = turns.at(-1);
  const busy = !!busyId;
  const busyTurn = busyId ? turns.find((x) => x.id === busyId) : undefined;
  const writing = !!busyTurn?.text;

  // Pleased for a moment when an answer lands.
  const wasBusy = useRef(busy);
  useEffect(() => {
    if (wasBusy.current && !busy && last?.role === "assistant" && last.text) {
      setPleased(true);
      const id = window.setTimeout(() => setPleased(false), PLEASED_MS);
      wasBusy.current = busy;
      return () => window.clearTimeout(id);
    }
    wasBusy.current = busy;
  }, [busy, last?.role, last?.text]);
  const mood: FaceMood = busy ? "thinking" : pleased ? "happy" : "idle";

  // Kept at the newest words while they stream in, unless the reader has scrolled up to read; then a button brings them back.
  const onScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const fromFoot = el.scrollHeight - el.scrollTop - el.clientHeight;
    stuck.current = fromFoot < 48;
    setAway(fromFoot > 240);
  };
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (el && stuck.current) el.scrollTop = el.scrollHeight;
  }, [turns.length, last?.text, busyId]);
  const toFoot = () => {
    const el = scrollRef.current;
    if (!el) return;
    stuck.current = true;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  };

  // Reading aloud, with the phone's own voice in the reader's language; one answer at a time.
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  const readAloud = (turn: AiTurn) => {
    const synth = typeof window !== "undefined" ? window.speechSynthesis : undefined;
    if (!synth) return;
    synth.cancel();
    if (reading === turn.id) return setReading(null);
    const say = new SpeechSynthesisUtterance(plainOf(turn.text));
    say.lang = lang;
    say.onend = () => setReading((r) => (r === turn.id ? null : r));
    say.onerror = () => setReading((r) => (r === turn.id ? null : r));
    setReading(turn.id);
    synth.speak(say);
  };

  const [copied, setCopied] = useState<string | null>(null);
  const copy = (turn: AiTurn) =>
    void copyToClipboard(plainOf(turn.text)).then((ok) => {
      if (!ok) return;
      setCopied(turn.id);
      window.setTimeout(() => setCopied((c) => (c === turn.id ? null : c)), 1600);
    });

  const ask = (words: string) => {
    const q = words.trim();
    if (!q || busy || !ready) return;
    stuck.current = true;
    onAsk(q);
    setText("");
    // On a phone the keyboard goes once the question is sent, as it does after a message.
    if (!desktop) boxRef.current?.blur();
  };

  const heldItems = (turn: AiTurn): MenuItem[] => [
    { key: "copy", label: labels.copy, icon: Copy, onSelect: () => copy(turn) },
    ...(onEdit && turn.role === "user" && !busy
      ? [
          {
            key: "edit",
            label: t("thread.ai.edit"),
            icon: PenLine,
            onSelect: () => {
              onEdit(turn.id);
              setText(turn.text);
            },
          } satisfies MenuItem,
        ]
      : []),
  ];

  const empty = turns.length === 0;
  const status = busy ? (writing ? t("thread.ai.writing") : (preparing ?? t("thread.ai.thinking"))) : labels.subtitle;
  const lastAnswer = [...turns].reverse().find((x) => x.role === "assistant");
  const hasWords = !!text.trim();

  return (
    <section className={cn("relative flex min-h-0 min-w-0 flex-1 flex-col bg-background", className)} aria-label="Parley AI">
      <header className="relative z-20 flex items-center gap-1.5 bg-background px-2 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-5 after:bg-gradient-to-b after:from-background after:to-transparent pt-[calc(env(safe-area-inset-top)+8px)] pb-2 md:px-4 md:pt-3">
        <IconButton label={labels.back} icon={ArrowLeft} mirror tone="bar" className="split:hidden" onClick={onBack} />
        <div className="flex min-w-0 flex-1 items-center gap-2.5 px-1.5">
          <AssistantFace size={desktop ? 40 : 38} mood={mood} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15.5px] font-semibold tracking-[-0.01em]">Parley AI</span>
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={status}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className={cn("flex items-center gap-1 truncate text-[12.5px]", busy ? "text-foreground/80" : "text-muted-foreground")}
              >
                {!busy && <Lock size={11} strokeWidth={2.2} className="shrink-0" />}
                <span className={cn("truncate", busy && !writing && "ai-shimmer")}>{status}</span>
              </motion.span>
            </AnimatePresence>
          </span>
        </div>
        <IconButton
          label={labels.more}
          icon={EllipsisVertical}
          tone="bar"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setMenuAt({ x: dir === "rtl" ? r.left : Math.min(r.right - 264, window.innerWidth - 280), y: r.bottom + 6 });
          }}
        />
      </header>

      <div ref={scrollRef} onScroll={onScroll} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 md:px-[6%]" aria-live="polite" aria-busy={busy}>
        <div className="mx-auto flex min-h-full max-w-[720px] flex-col pb-6">
          {empty ? (
            <Welcome name={name} intro={labels.intro} ready={ready} engineCard={engineCard} kind={kind} onKind={setKind} onAsk={ask} />
          ) : (
            <div className="flex flex-col gap-5 pt-3">
              {turns.map((turn, i) =>
                turn.role === "user" ? (
                  <Question
                    key={turn.id}
                    turn={turn}
                    onHold={(x, y) => setHeld({ turn, x, y })}
                  />
                ) : (
                  <Answer
                    key={turn.id}
                    turn={turn}
                    live={turn.id === busyId}
                    newest={turn.id === lastAnswer?.id}
                    mood={turn.id === lastAnswer?.id ? mood : "idle"}
                    preparing={preparing}
                    labels={labels}
                    copied={copied === turn.id}
                    reading={reading === turn.id}
                    onCopy={() => copy(turn)}
                    onRead={() => readAloud(turn)}
                    onRetry={!busy && i === turns.length - 1 ? () => onRetry(turn.id) : undefined}
                    onNext={!busy && ready && i === turns.length - 1 && !!turn.text && !turn.stopped ? (k) => ask(t(k)) : undefined}
                  />
                ),
              )}
              {!ready && engineCard && <div className="mx-auto w-full max-w-[420px]">{engineCard}</div>}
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
            className="glass-strong absolute start-1/2 bottom-[calc(env(safe-area-inset-bottom)+92px)] z-20 grid size-10 -translate-x-1/2 place-items-center rounded-full shadow-[0_10px_24px_-12px_rgb(0_0_0/0.45)] rtl:translate-x-1/2 md:bottom-[108px]"
          >
            <ArrowDown size={18} strokeWidth={2.1} />
          </motion.button>
        )}
      </AnimatePresence>

      <div className="relative z-10 px-3 pt-1.5 pb-[calc(env(safe-area-inset-bottom)+8px)] md:px-6 md:pb-4">
        <form
          className="mx-auto flex max-w-[720px] flex-col gap-1.5"
          onSubmit={(e) => {
            e.preventDefault();
            ask(text);
          }}
        >
          <div className="flex min-h-[52px] items-end gap-1.5 rounded-[26px] bg-surface p-1.5 ps-4 shadow-[inset_0_0_0_1px_rgb(127_127_127/0.14),0_10px_28px_-18px_rgb(0_0_0/0.5)]">
            <textarea
              ref={boxRef}
              value={text}
              rows={1}
              disabled={!ready}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing && (desktop || e.ctrlKey || e.metaKey)) {
                  e.preventDefault();
                  ask(text);
                }
              }}
              placeholder={labels.placeholder}
              aria-label={labels.placeholder}
              dir="auto"
              className="max-h-[168px] min-h-10 min-w-0 flex-1 resize-none [field-sizing:content] bg-transparent py-[9px] text-start text-[0.96875rem] leading-[22px] outline-none placeholder:text-muted-foreground disabled:opacity-60"
            />
            <AnimatePresence initial={false} mode="popLayout">
              {busy ? (
                <motion.button
                  key="stop"
                  type="button"
                  aria-label={labels.stop}
                  onClick={onStop}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={spring}
                  className="hit-area relative grid size-10 shrink-0 place-items-center rounded-full bg-foreground text-background active:scale-90"
                >
                  <Square size={13} strokeWidth={0} fill="currentColor" />
                </motion.button>
              ) : (
                <motion.button
                  key="send"
                  type="submit"
                  aria-label={labels.send}
                  disabled={!hasWords || !ready}
                  onMouseDown={(e) => desktop && e.preventDefault()}
                  initial={{ scale: 0.5, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.5, opacity: 0 }}
                  transition={spring}
                  className={cn(
                    "hit-area relative grid size-10 shrink-0 place-items-center rounded-full transition-[background-color,color,opacity] duration-200 active:scale-90",
                    hasWords && ready ? "metal" : "bg-foreground/[0.07] text-muted-foreground",
                  )}
                >
                  <Send size={desktop ? 18 : 17} strokeWidth={2} className="rtl:-scale-x-100" />
                </motion.button>
              )}
            </AnimatePresence>
          </div>
          <p className="px-4 text-center text-[11.5px] leading-snug text-muted-foreground">{t("thread.ai.mistakes")}</p>
        </form>
      </div>

      <ActionMenu open={!!menuAt} onClose={() => setMenuAt(null)} items={menu} anchor={menuAt} />
      <ActionMenu open={!!held} onClose={() => setHeld(null)} items={held ? heldItems(held.turn) : []} anchor={held ? { x: held.x, y: held.y } : null} />
    </section>
  );
}

// ----- The empty chat: the bird, a greeting, and things to ask -----

function Welcome({ name, intro, ready, engineCard, kind, onKind, onAsk }: { name: string; intro: string; ready: boolean; engineCard?: ReactNode; kind: string; onKind: (k: string) => void; onAsk: (q: string) => void }) {
  const { t } = useI18n();
  const still = useReduceMotion();
  const picked = KINDS.find((k) => k.key === kind) ?? KINDS[0];
  return (
    <div className="my-auto flex flex-col items-center pt-4 pb-2 text-center">
      <motion.div initial={still ? false : { opacity: 0, y: 18, scale: 0.92 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...spring, delay: 0.05 }} className="relative">
        <span aria-hidden className="absolute inset-x-6 -bottom-1 h-4 rounded-[50%] bg-foreground/[0.10] blur-[6px]" />
        <AssistantFace size={136} mood="idle" plate={false} />
      </motion.div>
      <motion.h2 initial={still ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.12 }} className="mt-3 text-[26px] font-semibold tracking-[-0.025em]">
        {t("thread.ai.hello", { name })}
      </motion.h2>
      <motion.p initial={still ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.16 }} className="mt-0.5 text-[17px] text-muted-foreground">
        {t("thread.ai.helloAsk")}
      </motion.p>
      <motion.p initial={still ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3, delay: 0.24 }} className="mt-3 max-w-[36ch] text-balance text-[13px] leading-snug text-muted-foreground">
        <Lock size={12} strokeWidth={2.2} aria-hidden className="me-1 inline-block align-[-1px]" />
        {intro}
      </motion.p>

      {ready ? (
        <motion.div initial={still ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.28 }} className="mt-7 flex w-full max-w-[460px] flex-col gap-3">
          <div role="tablist" aria-label={t("thread.ai.kinds")} className="flex justify-center gap-1.5">
            {KINDS.map((k) => {
              const on = k.key === picked.key;
              const Icon = k.icon;
              return (
                <button
                  key={k.key}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  onClick={() => onKind(k.key)}
                  className={cn(
                    "flex h-9 items-center gap-1.5 rounded-full px-3.5 text-[13.5px] font-medium transition-[background-color,color,transform] duration-200 active:scale-95",
                    on ? "bg-foreground text-background" : "bg-surface text-foreground/80 shadow-[inset_0_0_0_1px_rgb(127_127_127/0.16)]",
                  )}
                >
                  <Icon size={14.5} strokeWidth={2.1} />
                  {t(k.label)}
                </button>
              );
            })}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.ul key={picked.key} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.16 }} className="flex flex-col gap-2">
              {picked.asks.map((key) => (
                <li key={key}>
                  <button
                    type="button"
                    onClick={() => onAsk(t(key))}
                    className="group flex w-full items-center gap-3 rounded-[18px] bg-surface px-4 py-3.5 text-start text-[14.5px] leading-snug shadow-[inset_0_0_0_1px_rgb(127_127_127/0.12)] transition-[background-color,transform] duration-150 hover:bg-foreground/[0.04] active:scale-[0.985]"
                  >
                    <span className="min-w-0 flex-1">{t(key)}</span>
                    <ArrowUp size={16} strokeWidth={2.1} className="shrink-0 rotate-45 text-muted-foreground transition-transform duration-200 group-hover:rotate-0 rtl:-rotate-45" />
                  </button>
                </li>
              ))}
            </motion.ul>
          </AnimatePresence>
        </motion.div>
      ) : (
        engineCard && <div className="mt-7 w-full max-w-[420px]">{engineCard}</div>
      )}
    </div>
  );
}

// ----- A question: in Parley's own bubble, held for Copy and Edit -----

function Question({ turn, onHold }: { turn: AiTurn; onHold: (x: number, y: number) => void }) {
  const timer = useRef<number | null>(null);
  const clear = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
  };
  return (
    <motion.div initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring} className="flex justify-end ps-[14%]">
      <div
        role="button"
        tabIndex={0}
        onContextMenu={(e) => {
          e.preventDefault();
          onHold(e.clientX, e.clientY);
        }}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") return;
          const { clientX, clientY } = e;
          clear();
          timer.current = window.setTimeout(() => onHold(clientX, clientY), 420);
        }}
        onPointerUp={clear}
        onPointerLeave={clear}
        onPointerCancel={clear}
        onKeyDown={(e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          const r = e.currentTarget.getBoundingClientRect();
          onHold(r.left, r.bottom + 6);
        }}
        className="relative flow-root min-w-0 rounded-(--bubble-radius) rounded-se-(--bubble-corner) bg-(--bubble-out) px-3.5 py-2 text-[0.96875rem] leading-[1.42] text-(--bubble-out-text) [box-shadow:var(--bubble-out-shadow)] [overflow-wrap:anywhere] select-text"
        dir="auto"
      >
        <Tail mine />
        <span className="whitespace-pre-wrap">{turn.text}</span>
      </div>
    </motion.div>
  );
}

// ----- An answer: written onto the page under the bird -----

function Answer({
  turn,
  live,
  newest,
  mood,
  preparing,
  labels,
  copied,
  reading,
  onCopy,
  onRead,
  onRetry,
  onNext,
}: {
  turn: AiTurn;
  live: boolean;
  newest: boolean;
  mood: FaceMood;
  preparing?: string | null;
  labels: AiChatLabels;
  copied: boolean;
  reading: boolean;
  onCopy: () => void;
  onRead: () => void;
  onRetry?: () => void;
  onNext?: (askKey: Key) => void;
}) {
  const { t } = useI18n();
  const blocks = useMemo(() => parseBlocks(turn.text), [turn.text]);
  const done = !live && (!!turn.text || !!turn.stopped);
  return (
    <motion.article initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={spring} className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <AssistantFace size={28} mood={mood} still={!newest} />
        <span className="text-[13px] font-semibold tracking-[-0.005em] text-foreground/85">Parley AI</span>
      </div>
      <div className="ps-0.5 text-[0.98rem] leading-[1.6] [overflow-wrap:anywhere] select-text" dir="auto">
        {live && !turn.text ? (
          <p className="ai-shimmer text-[15px] font-medium">{preparing ?? t("thread.ai.thinking")}</p>
        ) : !turn.text ? null : (
          <Rich blocks={blocks} caret={live} labels={labels} />
        )}
      </div>
      {done && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }} className="flex flex-col gap-2.5">
          <div className="-ms-2 flex items-center gap-0.5 text-muted-foreground">
            {!!turn.text && (
              <>
                <Tool label={copied ? labels.copied : labels.copy} icon={copied ? Check : Copy} onClick={onCopy} on={copied} />
                <Tool label={reading ? t("thread.ai.stopReading") : t("thread.ai.read")} icon={reading ? VolumeX : Volume2} onClick={onRead} on={reading} />
              </>
            )}
            {onRetry && <Tool label={labels.retry} icon={RotateCw} onClick={onRetry} />}
            {turn.stopped && <span className={cn("text-[12px]", turn.text ? "ms-1.5" : "ms-2 text-[13px]")}>{labels.stopped}</span>}
          </div>
          {onNext && (
            <div className="flex flex-wrap gap-1.5">
              {NEXT.map((n, i) => (
                <motion.button
                  key={n.label}
                  type="button"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ ...spring, delay: 0.08 + i * 0.05 }}
                  onClick={() => onNext(n.ask)}
                  className="flex h-8 items-center gap-1.5 rounded-full bg-surface px-3 text-[13px] font-medium text-foreground/85 shadow-[inset_0_0_0_1px_rgb(127_127_127/0.16)] transition-[background-color,transform] duration-150 hover:bg-foreground/[0.04] active:scale-95"
                >
                  <n.icon size={13.5} strokeWidth={2.1} />
                  {t(n.label)}
                </motion.button>
              ))}
            </div>
          )}
        </motion.div>
      )}
    </motion.article>
  );
}

function Tool({ label, icon: Icon, onClick, on = false }: { label: string; icon: LucideIcon; onClick: () => void; on?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn("hit-area relative grid size-8 place-items-center rounded-full transition-[background-color,color,transform] duration-150 hover:bg-foreground/[0.06] active:scale-90", on && "text-foreground")}
    >
      <Icon size={15.5} strokeWidth={2} />
    </button>
  );
}

// ----- The little Markdown a model writes -----
//
// Headings, paragraphs, "-" and "1." lists, ``` code blocks (with a copy key), `code`, **bold**, *italic* and links. Read
// as it streams in: a code block not closed yet is drawn as code so far, and nothing else is read as markup.

type Block =
  | { kind: "p"; text: string }
  | { kind: "h"; level: number; text: string }
  | { kind: "list"; ordered: boolean; items: string[] }
  | { kind: "code"; lang: string; text: string; open: boolean }
  | { kind: "quote"; text: string };

function parseBlocks(src: string): Block[] {
  const out: Block[] = [];
  const lines = src.replace(/\r/g, "").split("\n");
  let para: string[] = [];
  const flush = () => {
    if (para.length) out.push({ kind: "p", text: para.join("\n") });
    para = [];
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = /^\s*```\s*([\w+-]*)\s*$/.exec(line);
    if (fence) {
      flush();
      const body: string[] = [];
      let j = i + 1;
      while (j < lines.length && !/^\s*```\s*$/.test(lines[j])) body.push(lines[j++]);
      out.push({ kind: "code", lang: fence[1], text: body.join("\n"), open: j >= lines.length });
      i = j;
      continue;
    }
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      flush();
      out.push({ kind: "h", level: heading[1].length, text: heading[2] });
      continue;
    }
    const item = /^\s*(?:([-*•])|(\d+)[.)])\s+(.*)$/.exec(line);
    if (item) {
      flush();
      const ordered = !!item[2];
      const prev = out.at(-1);
      if (prev?.kind === "list" && prev.ordered === ordered) prev.items.push(item[3]);
      else out.push({ kind: "list", ordered, items: [item[3]] });
      continue;
    }
    const quote = /^>\s?(.*)$/.exec(line);
    if (quote) {
      flush();
      const prev = out.at(-1);
      if (prev?.kind === "quote") prev.text += "\n" + quote[1];
      else out.push({ kind: "quote", text: quote[1] });
      continue;
    }
    if (!line.trim()) {
      flush();
      continue;
    }
    // A line under a list item that isn't one goes on with it.
    const prev = out.at(-1);
    if (!para.length && prev?.kind === "list" && /^\s{2,}/.test(line)) {
      prev.items[prev.items.length - 1] += " " + line.trim();
      continue;
    }
    para.push(line);
  }
  flush();
  return out;
}

function Rich({ blocks, caret, labels }: { blocks: Block[]; caret: boolean; labels: AiChatLabels }) {
  const Caret = caret ? <span aria-hidden className="ai-caret" /> : null;
  return (
    <>
      {blocks.map((b, i) => {
        const end = i === blocks.length - 1 ? Caret : null;
        if (b.kind === "h")
          return (
            <p key={i} className={cn("mt-4 mb-1.5 font-semibold tracking-[-0.012em] first:mt-0", b.level <= 2 ? "text-[1.12rem]" : "text-[1.02rem]")}>
              <Inline text={b.text} />
              {end}
            </p>
          );
        if (b.kind === "list") {
          const Tag = b.ordered ? "ol" : "ul";
          return (
            <Tag key={i} className={cn("my-2 flex flex-col gap-1 ps-5 first:mt-0 last:mb-0", b.ordered ? "list-decimal marker:text-muted-foreground" : "list-disc marker:text-foreground/40")}>
              {b.items.map((it, j) => (
                <li key={j} className="ps-0.5">
                  <Inline text={it} />
                  {j === b.items.length - 1 && end}
                </li>
              ))}
            </Tag>
          );
        }
        if (b.kind === "code") return <CodeBlock key={i} block={b} caret={!!end} labels={labels} />;
        if (b.kind === "quote")
          return (
            <blockquote key={i} className="my-2 border-s-[3px] border-foreground/15 ps-3 text-foreground/80 first:mt-0 last:mb-0">
              <Inline text={b.text} />
              {end}
            </blockquote>
          );
        return (
          <p key={i} className="my-2 whitespace-pre-wrap first:mt-0 last:mb-0">
            <Inline text={b.text} />
            {end}
          </p>
        );
      })}
      {blocks.length === 0 && Caret}
    </>
  );
}

function CodeBlock({ block, caret, labels }: { block: Extract<Block, { kind: "code" }>; caret: boolean; labels: AiChatLabels }) {
  const { t } = useI18n();
  const [done, setDone] = useState(false);
  return (
    <div className="my-3 overflow-hidden rounded-[14px] bg-foreground/[0.055] shadow-[inset_0_0_0_1px_rgb(127_127_127/0.12)] first:mt-0 last:mb-0" dir="ltr">
      <div className="flex h-9 items-center justify-between ps-3.5 pe-1.5 text-[12px] text-muted-foreground">
        <span className="font-medium">{block.lang || t("thread.ai.code")}</span>
        {!block.open && (
          <button
            type="button"
            onClick={() =>
              void copyToClipboard(block.text).then((ok) => {
                if (!ok) return;
                setDone(true);
                window.setTimeout(() => setDone(false), 1400);
              })
            }
            className="flex h-7 items-center gap-1 rounded-full px-2.5 font-medium transition-colors hover:bg-foreground/[0.07] hover:text-foreground"
          >
            {done ? <Check size={13} strokeWidth={2.2} /> : <Copy size={13} strokeWidth={2} />}
            {done ? labels.copied : labels.copy}
          </button>
        )}
      </div>
      <pre className="overflow-x-auto px-3.5 pb-3 font-mono text-[13px] leading-[1.55]">
        <code>{block.text}</code>
        {caret && <span aria-hidden className="ai-caret" />}
      </pre>
    </div>
  );
}

// **bold**, *italic*, `code` and links, in the order they come.
function Inline({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  const re = /(\*\*[^*\n]+\*\*|`[^`\n]+`|(?<![*\w])\*[^*\n]+\*(?!\w)|https?:\/\/[^\s<>()]+[^\s<>().,!?;:'"])/g;
  let at = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > at) parts.push(text.slice(at, m.index));
    const s = m[0];
    if (s.startsWith("**")) parts.push(<strong key={k++} className="font-semibold">{s.slice(2, -2)}</strong>);
    else if (s.startsWith("`")) parts.push(<code key={k++} className="rounded-[6px] bg-foreground/[0.07] px-1.5 py-[1px] font-mono text-[0.88em]">{s.slice(1, -1)}</code>);
    else if (s.startsWith("*")) parts.push(<em key={k++}>{s.slice(1, -1)}</em>);
    else
      parts.push(
        <a key={k++} href={s} target="_blank" rel="noopener noreferrer" className="underline decoration-foreground/30 underline-offset-2 hover:decoration-foreground/70">
          {s}
        </a>,
      );
    at = m.index + s.length;
  }
  if (at < text.length) parts.push(text.slice(at));
  return <>{parts}</>;
}

// The words of an answer without its markup, for copying and reading aloud.
function plainOf(text: string): string {
  return text
    .replace(/^\s*```[\w+-]*\s*$/gm, "")
    .replace(/^#{1,4}\s+/gm, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/(?<![*\w])\*([^*\n]+)\*(?!\w)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .trim();
}
