"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ArrowDown, ArrowLeft, Copy, EllipsisVertical, Sparkles, Square } from "lucide-react";
import { cn } from "@/lib/cn";
import { copyToClipboard } from "@/lib/clipboard";
import { ActionMenu, Avatar, IconButton, Segmented, Sheet, useIsDesktop, type MenuItem } from "./ui";
import { spring } from "./motion";
import { useI18n } from "./i18n";
import { AssistantFace, type FaceMood } from "./assistant-face";
import { Tail } from "./bubble-tail";
import { TypingDots } from "./activity";
import { SearchField } from "./pickers";

// Parley AI's chat: it catches you up, and does nothing else. You pick a chat or a person, and the bird answers in a bubble
// with what happened and what is waiting on you. Everything on screen and nothing of the model: the caller (on-device-ai's
// lib/assistant, whose recaps are points that name the messages they come from) gives the turns and does the catching up.
//
// - One key at the foot, "Catch me up", opens a sheet of your chats and people (unread first, as the caller orders them).
// - What you asked shows as your own bubble ("Catch me up on Family"); the answer comes as the bird's bubble, typing dots
//   first, then each point dropping in as it is written. A tap on a point opens the chat at the message it comes from; a
//   hold copies the recap.
// - While a recap is being written the key is a stop key, and stopping keeps the points so far.
// - No keyboard opens here: nothing is typed except a search in the sheet, and only when the person taps it.

// A chat or a person to be caught up on.
export type AiSubject = { id: string; kind: "chat" | "person"; name: string; hue: number; photo?: string; unread?: number };
// One thing in a recap, and the messages it comes from. A recap of a person names the chat each point is from (where).
export type AiPoint = { text: string; refs: string[]; where?: string };
export type AiTurn =
  | { id: string; role: "user"; subject: AiSubject }
  | { id: string; role: "assistant"; subject: AiSubject; points: AiPoint[]; asks: AiPoint[]; stopped?: boolean };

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
  menu: MenuItem[];
  // Drawn under the greeting when the model can't run yet (its download card).
  engineCard?: ReactNode;
  onCatchUp: (subject: AiSubject) => void;
  onStop: () => void;
  // A point tapped: open the chat at that message. For a person's recap, ref names the chat too (the caller's ids).
  onJump: (subject: AiSubject, ref: string) => void;
  onBack: () => void;
  className?: string;
};

// How long the bird stays pleased after a recap lands.
const PLEASED_MS = 2400;

export function AiChatView({ turns, busyId, ready, name, chats, people, menu, engineCard, onCatchUp, onStop, onJump, onBack, className }: Props) {
  const { t, dir } = useI18n();
  const desktop = useIsDesktop();
  const [menuAt, setMenuAt] = useState<{ x: number; y: number } | null>(null);
  const [held, setHeld] = useState<{ turn: AiTurn; x: number; y: number } | null>(null);
  const [picking, setPicking] = useState(false);
  const [pleased, setPleased] = useState(false);
  const [away, setAway] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const stuck = useRef(true);
  const last = turns.at(-1);
  const busy = !!busyId;
  const busyTurn = busyId ? turns.find((x) => x.id === busyId) : undefined;
  const lastPoints = last?.role === "assistant" ? last.points.length + last.asks.length : 0;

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

  const copy = (turn: AiTurn) => {
    if (turn.role !== "assistant") return;
    const lines = [...turn.points, ...turn.asks].map((p) => `• ${p.where ? `${p.where}: ` : ""}${plain(p.text)}`);
    void copyToClipboard(`${turn.subject.name}\n${lines.join("\n")}`);
  };

  const empty = turns.length === 0;
  const lastAnswer = [...turns].reverse().find((x) => x.role === "assistant");

  return (
    <section className={cn("relative flex min-h-0 min-w-0 flex-1 flex-col bg-background", className)} aria-label="Parley AI">
      <header className="relative z-20 flex items-center gap-1.5 bg-background px-2 pt-[calc(env(safe-area-inset-top)+8px)] pb-2 after:pointer-events-none after:absolute after:inset-x-0 after:top-full after:h-5 after:bg-gradient-to-b after:from-background after:to-transparent md:px-4 md:pt-3">
        <IconButton label={t("chats.backToChats")} icon={ArrowLeft} mirror tone="bar" className="split:hidden" onClick={onBack} />
        <div className="flex min-w-0 flex-1 items-center gap-2.5 px-1.5">
          <AssistantFace size={desktop ? 40 : 38} mood={mood} />
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[15.5px] font-semibold tracking-[-0.01em]">Parley AI</span>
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
                  <span className="ai-shimmer">{t("thread.ai.reading", { name: busyTurn.subject.name })}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </span>
        </div>
        {menu.length > 0 && (
          <IconButton
            label={t("common.more")}
            icon={EllipsisVertical}
            tone="bar"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              setMenuAt({ x: dir === "rtl" ? r.left : Math.min(r.right - 264, window.innerWidth - 280), y: r.bottom + 6 });
            }}
          />
        )}
      </header>

      <div ref={scrollRef} onScroll={onScroll} className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 md:px-[6%]" aria-live="polite" aria-busy={busy}>
        <div className="mx-auto flex min-h-full max-w-[680px] flex-col pb-4">
          {empty ? (
            <Welcome name={name} ready={ready} engineCard={engineCard} />
          ) : (
            <div className="mt-auto flex flex-col gap-3 pt-4">
              {turns.map((turn) =>
                turn.role === "user" ? (
                  <Asked key={turn.id} subject={turn.subject} />
                ) : (
                  <Recap
                    key={turn.id}
                    turn={turn}
                    live={turn.id === busyId}
                    face={turn.id === lastAnswer?.id ? mood : "idle"}
                    still={turn.id !== lastAnswer?.id}
                    onJump={(ref) => onJump(turn.subject, ref)}
                    onHold={(x, y) => setHeld({ turn, x, y })}
                  />
                ),
              )}
              {!ready && engineCard && <div className="mx-auto mt-2 w-full max-w-[420px]">{engineCard}</div>}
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

      <div className="relative z-10 flex justify-center px-4 pt-2 pb-[calc(env(safe-area-inset-bottom)+12px)] md:pb-5">
        <AnimatePresence initial={false} mode="popLayout">
          {busy ? (
            <motion.button
              key="stop"
              type="button"
              onClick={onStop}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={spring}
              className="glass-strong flex h-[52px] items-center gap-2.5 rounded-full px-6 text-[15.5px] font-semibold shadow-[0_12px_28px_-16px_rgb(0_0_0/0.55)] active:scale-95"
            >
              <span className="grid size-6 place-items-center rounded-full bg-foreground text-background">
                <Square size={9} strokeWidth={0} fill="currentColor" />
              </span>
              {t("thread.ai.stop")}
            </motion.button>
          ) : (
            <motion.button
              key="catch"
              type="button"
              disabled={!ready}
              onClick={() => setPicking(true)}
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={spring}
              className="metal flex h-[52px] w-full max-w-[340px] items-center justify-center gap-2 rounded-full px-6 text-[16px] font-semibold shadow-[0_14px_30px_-16px_rgb(0_0_0/0.6)] transition-opacity active:scale-[0.97] disabled:opacity-50"
            >
              <Sparkles size={18} strokeWidth={2.1} />
              {t("thread.ai.catchUp")}
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <PickSheet open={picking} onClose={() => setPicking(false)} chats={chats} people={people} onPick={pick} />
      <ActionMenu open={!!menuAt} onClose={() => setMenuAt(null)} items={menu} anchor={menuAt} />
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

function Welcome({ name, ready, engineCard }: { name: string; ready: boolean; engineCard?: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="my-auto flex flex-col items-center pt-4 pb-6 text-center">
      <motion.div initial={{ opacity: 0, y: 18, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...spring, delay: 0.05 }}>
        <AssistantFace size={152} mood="idle" plate={false} />
      </motion.div>
      <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.12 }} className="mt-2 text-[28px] font-semibold tracking-[-0.025em]">
        {t("thread.ai.hello", { name })}
      </motion.h2>
      {!ready && engineCard && <div className="mt-6 w-full max-w-[420px]">{engineCard}</div>}
    </div>
  );
}

// ----- What was asked for: your own bubble -----

function Asked({ subject }: { subject: AiSubject }) {
  const { t } = useI18n();
  return (
    <motion.div initial={{ opacity: 0, y: 12, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={spring} className="flex justify-end ps-[18%]">
      <div className="relative flex min-w-0 items-center gap-2 rounded-(--bubble-radius) rounded-se-(--bubble-corner) bg-(--bubble-out) py-1.5 ps-1.5 pe-3.5 text-[0.96875rem] leading-[1.42] text-(--bubble-out-text) [box-shadow:var(--bubble-out-shadow)]">
        <Tail mine />
        <Avatar name={subject.name} hue={subject.hue} photo={subject.photo} size={26} />
        <span className="min-w-0 truncate" dir="auto">
          {t("thread.ai.catchMe", { name: subject.name })}
        </span>
      </div>
    </motion.div>
  );
}

// ----- The recap: the bird's bubble -----

function Recap({
  turn,
  live,
  face,
  still,
  onJump,
  onHold,
}: {
  turn: Extract<AiTurn, { role: "assistant" }>;
  live: boolean;
  face: FaceMood;
  still: boolean;
  onJump: (ref: string) => void;
  onHold: (x: number, y: number) => void;
}) {
  return <RecapBubble points={turn.points} asks={turn.asks} stopped={turn.stopped} live={live} face={face} still={still} onJump={onJump} onHold={onHold} />;
}

// The bird's bubble with a recap in it: also the chat's own summary of its unread messages (summary.tsx).
export function RecapBubble({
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
  const waiting = live && turn.points.length === 0 && turn.asks.length === 0;
  const nothing = !live && turn.points.length === 0 && turn.asks.length === 0;
  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={spring} className={cn("flex items-end gap-2", face && "pe-[10%]")}>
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
