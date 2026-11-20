"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { BarChart3, Check, MessageCircleQuestion, Minus, Plus, Trash2, Users } from "lucide-react";
import { Send } from "./glyphs";
import { cn } from "@/lib/cn";
import { POLL_OPTION_MAX, POLL_OPTIONS_MAX, POLL_OPTIONS_MIN, STICKER_PROMPT_MAX } from "@/lib/status";
import type { Id, Status, StatusSticker, User } from "@/lib/types";
import { newPollKeys } from "@/lib/e2e/status-poll";
import { AutoHeight, Avatar, Button, Segmented, spring } from "./ui";
import { PickerSheet } from "./pickers";
import { useI18n } from "./i18n";

// Stickers people can answer, on a status update: a question ("Ask me anything"), whose answers come to the poster as private
// replies in their chats, and a poll of two to four options, whose votes are sealed to the poster alone (lib/e2e/status-poll.ts).
// One sticker to an update. The poster places it on the card with a finger; everyone sees it there.

// A sticker being made: a poll's private key stays with the composer until the update is shared (meta.pollKey).
export interface StickerDraft {
  sticker: StatusSticker;
  pollKey?: string;
}

const PLACE = { x: 0.5, y: 0.66 };
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

// Where a text update's words go when it has a sticker: in the larger space the sticker leaves on the card, above it or
// below it, so the two don't sit on each other wherever it's put. In px of the card: `top` and `bottom` are what the bars
// take, and the answer is how far the words keep from the card's top and bottom, and the height between.
export function wordsBeside(sticker: StatusSticker | undefined | null, stickerH: number, cardH: number, top: number, bottom: number): { top: number; bottom: number; h: number } | null {
  if (!sticker || !stickerH || !cardH) return null;
  const gap = 18;
  const above = sticker.y * cardH - stickerH / 2 - gap;
  const below = sticker.y * cardH + stickerH / 2 + gap;
  return above - top >= cardH - bottom - below ? { top, bottom: cardH - above, h: Math.max(0, above - top) } : { top: below, bottom, h: Math.max(0, cardH - bottom - below) };
}

// Making or changing the sticker. A poll gets its key pair when it's first made; changing its words keeps the pair.
export function StickerSheet({ open, onClose, draft, onDone, onRemove }: { open: boolean; onClose: () => void; draft: StickerDraft | null; onDone: (d: StickerDraft) => void; onRemove: () => void }) {
  const { t } = useI18n();
  const id = useId();
  const [kind, setKind] = useState<StatusSticker["kind"]>("question");
  const [prompt, setPrompt] = useState("");
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState<string[]>(["", ""]);
  // Each option's own key, so one added opens in place and one taken out folds away, the rest sliding to close the gap.
  const [optionKeys, setOptionKeys] = useState<number[]>([0, 1]);
  const addOption = () => {
    setOptions((arr) => [...arr, ""]);
    setOptionKeys((k) => [...k, Math.max(-1, ...k) + 1]);
  };
  const removeOption = (i: number) => {
    setOptions((arr) => arr.filter((_, j) => j !== i));
    setOptionKeys((k) => k.filter((_, j) => j !== i));
  };
  const [busy, setBusy] = useState(false);
  const firstRef = useRef<HTMLInputElement>(null);

  // Opening fills the form from the sticker there is, or starts a fresh question.
  const [seen, setSeen] = useState(false);
  if (open !== seen) {
    setSeen(open);
    if (open) {
      const s = draft?.sticker;
      setKind(s?.kind ?? "question");
      setPrompt(s?.kind === "question" ? s.prompt : "");
      setQuestion(s?.kind === "poll" ? s.question : "");
      const opts = s?.kind === "poll" ? [...s.options] : ["", ""];
      setOptions(opts);
      setOptionKeys(opts.map((_, i) => i));
    }
  }
  // The first field takes the keys once the sheet has risen, unless a field already has them.
  useEffect(() => {
    if (!open) return;
    const id = window.setTimeout(() => {
      if (document.activeElement instanceof HTMLInputElement) return;
      firstRef.current?.focus({ preventScroll: true });
    }, 260);
    return () => clearTimeout(id);
  }, [open, kind]);

  const filled = options.map((o) => o.trim()).filter(Boolean);
  const valid = kind === "question" ? true : !!question.trim() && filled.length >= POLL_OPTIONS_MIN;
  const done = async () => {
    if (!valid || busy) return;
    const place = draft ? { x: draft.sticker.x, y: draft.sticker.y } : PLACE;
    if (kind === "question") {
      onDone({ sticker: { kind: "question", prompt: prompt.trim() || t("status.sticker.questionDefault"), ...place } });
      return;
    }
    setBusy(true);
    // A poll keeps its key pair while it's edited; a new one is made for a new poll.
    const keys = await (draft?.sticker.kind === "poll" && draft.pollKey ? Promise.resolve({ pub: draft.sticker.pub, priv: draft.pollKey }) : newPollKeys()).finally(() => setBusy(false));
    onDone({ sticker: { kind: "poll", question: question.trim(), options: filled, pub: keys.pub, ...place }, pollKey: keys.priv });
  };

  const field = "glass h-12 w-full rounded-2xl px-4 text-[15.5px] outline-none placeholder:text-muted-foreground";
  return (
    <PickerSheet
      open={open}
      onClose={onClose}
      layer="z-[80]"
      title={draft ? t("status.sticker.editTitle") : t("status.sticker.title")}
      footer={
        <div className="flex gap-2.5">
          {draft && (
            <Button variant="glass" onClick={onRemove} aria-label={t("status.sticker.remove")} className="px-4">
              <Trash2 size={16} />
            </Button>
          )}
          <Button className="flex-1" disabled={!valid || busy} onClick={() => void done()}>
            {t("common.done")}
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4">
        <Segmented
          id={`${id}-kind`}
          label={t("status.sticker.kind")}
          value={kind}
          onChange={setKind}
          options={[
            { value: "question", label: t("status.sticker.question") },
            { value: "poll", label: t("status.sticker.poll") },
          ]}
        />
        {/* Question and Poll change over in place: one form slides out as the other slides in, and the sheet eases to its height. */}
        <AutoHeight>
        <AnimatePresence initial={false} mode="popLayout">
        {kind === "question" ? (
          <motion.div key="question" initial={{ opacity: 0, transform: "translateX(-24px)" }} animate={{ opacity: 1, transform: "translateX(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: "translateX(-24px)" }} transition={spring} className="flex flex-col gap-2">
            <input
              ref={firstRef}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && void done()}
              maxLength={STICKER_PROMPT_MAX}
              placeholder={t("status.sticker.questionDefault")}
              aria-label={t("status.sticker.questionLabel")}
              dir="auto"
              className={field}
            />
          </motion.div>
        ) : (
          <motion.div key="poll" initial={{ opacity: 0, transform: "translateX(24px)" }} animate={{ opacity: 1, transform: "translateX(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: "translateX(24px)" }} transition={spring} className="flex flex-col gap-2.5">
            <input ref={firstRef} value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={STICKER_PROMPT_MAX} placeholder={t("status.sticker.pollQuestion")} aria-label={t("status.sticker.pollQuestion")} dir="auto" className={field} />
            <AnimatePresence initial={false}>
            {options.map((o, i) => (
              <motion.div
                key={optionKeys[i] ?? i}
                layout
                initial={{ opacity: 0, height: 0, marginTop: -10 }}
                animate={{ opacity: 1, height: 48, marginTop: 0 }}
                exit={{ opacity: 0, height: 0, marginTop: -10 }}
                transition={spring}
                className="glass flex items-center gap-2 overflow-hidden rounded-2xl ps-4 pe-2"
              >
                <input
                  value={o}
                  onChange={(e) => setOptions((arr) => arr.map((x, j) => (j === i ? e.target.value : x)))}
                  maxLength={POLL_OPTION_MAX}
                  placeholder={t("thread.poll.option", { n: i + 1 })}
                  aria-label={t("thread.poll.option", { n: i + 1 })}
                  dir="auto"
                  className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
                />
                <AnimatePresence initial={false}>
                  {options.length > POLL_OPTIONS_MIN && (
                    <motion.button
                      key="minus"
                      type="button"
                      aria-label={t("thread.poll.removeOption")}
                      onClick={() => removeOption(i)}
                      initial={{ opacity: 0, transform: "scale(0.5)" }}
                      animate={{ opacity: 1, transform: "scale(1)" }}
                      exit={{ opacity: 0, transform: "scale(0.5)" }}
                      transition={spring}
                      className="hit-area relative grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-foreground/[0.07]"
                    >
                      <Minus size={15} />
                    </motion.button>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
            </AnimatePresence>
            <AnimatePresence initial={false}>
              {options.length < POLL_OPTIONS_MAX && (
                <motion.button key="add" layout type="button" onClick={addOption} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={spring} className="flex h-11 items-center justify-center gap-2 rounded-2xl text-[14px] font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.05] hover:text-foreground">
                  <Plus size={16} /> {t("thread.poll.addOption")}
                </motion.button>
              )}
            </AnimatePresence>
          </motion.div>
        )}
        </AnimatePresence>
        </AutoHeight>
      </div>
    </PickerSheet>
  );
}

// ----- On the card -----

// Where the sticker sits on the card, and on the composer a finger moves it (a tap opens it to change).
export function PlacedSticker({
  sticker,
  children,
  onMove,
  onTap,
  onHeight,
  className,
}: {
  sticker: StatusSticker;
  children: React.ReactNode;
  onMove?: (x: number, y: number) => void;
  onTap?: () => void;
  // Told the sticker's height as it changes, so the words can keep clear of it (wordsBeside).
  onHeight?: (h: number) => void;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || !onHeight) return;
    const report = () => onHeight(el.offsetHeight);
    report();
    const ro = new ResizeObserver(report);
    ro.observe(el);
    return () => ro.disconnect();
  }, [onHeight]);
  const drag = useRef<{ id: number; sx: number; sy: number; x: number; y: number; moved: boolean; w: number; h: number } | null>(null);
  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (!onMove) return;
    if ((e.target as HTMLElement).closest("input, button:not([data-sticker-face])")) return;
    const card = ref.current?.offsetParent as HTMLElement | null;
    if (!card) return;
    drag.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, x: sticker.x, y: sticker.y, moved: false, w: card.clientWidth, h: card.clientHeight };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || !onMove) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    d.moved = true;
    onMove(clamp(d.x + dx / d.w, 0.2, 0.8), clamp(d.y + dy / d.h, 0.14, 0.86));
  };
  const up = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    if (d && d.id === e.pointerId && !d.moved) onTap?.();
  };
  return (
    <div
      ref={ref}
      data-no-hold
      data-status-sticker={sticker.kind}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => (drag.current = null)}
      onClick={(e) => e.stopPropagation()}
      className={cn("absolute z-[9] w-[min(78%,316px)] -translate-x-1/2 -translate-y-1/2", onMove && "cursor-grab touch-none active:cursor-grabbing", className)}
      style={{ left: `${sticker.x * 100}%`, top: `${sticker.y * 100}%` }}
    >
      {children}
    </div>
  );
}

// The card itself: white on any background, as a sticker would be.
function Card({ children, label, icon: Icon }: { children: React.ReactNode; label: string; icon: typeof BarChart3 }) {
  return (
    <div className="rounded-[26px] bg-white/[0.97] p-4 pt-3.5 text-[#1d1b18] shadow-[0_22px_48px_-20px_rgb(0_0_0/0.6),0_0_0_1px_rgb(0_0_0/0.04)] backdrop-blur">
      <p className="mb-2 flex items-center justify-center gap-1.5 text-[11.5px] font-semibold text-[#1d1b18]/55">
        <Icon size={13} strokeWidth={2.2} aria-hidden /> {label}
      </p>
      {children}
    </div>
  );
}

// A question sticker. The poster sees where its answers go; anyone else types an answer, which goes to the poster as a private
// reply in their chat (onAnswer).
export function QuestionSticker({ prompt, mode, ownerName, onAnswer, onTyping }: { prompt: string; mode: "compose" | "own" | "other"; ownerName?: string; onAnswer?: (text: string) => Promise<boolean>; onTyping?: (on: boolean) => void }) {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    const words = text.trim();
    if (!words || !onAnswer || busy) return;
    setBusy(true);
    const ok = await onAnswer(words);
    setBusy(false);
    if (ok) {
      setText("");
      setSent(true);
      onTyping?.(false);
      (document.activeElement as HTMLElement | null)?.blur();
    }
  };
  return (
    <Card label={t("status.sticker.question")} icon={MessageCircleQuestion}>
      <p dir="auto" className="text-center text-[18px] leading-snug font-bold tracking-[-0.01em] [overflow-wrap:anywhere]">
        {prompt}
      </p>
      {mode === "other" ? (
        sent ? (
          <motion.p initial={{ opacity: 0, transform: "translateY(4px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} transition={spring} role="status" className="mt-3 flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-[#1d1b18]/[0.06] text-[14px] font-medium">
            <Check size={16} strokeWidth={2.4} /> {t("status.sticker.answerSent", { name: ownerName ?? "" })}
          </motion.p>
        ) : (
          <form
            className="mt-3 flex h-11 items-center gap-1 rounded-2xl bg-[#1d1b18]/[0.06] ps-3.5 pe-1 transition-colors focus-within:bg-[#1d1b18]/[0.09]"
            onSubmit={(e) => {
              e.preventDefault();
              void submit();
            }}
          >
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onFocus={() => onTyping?.(true)}
              onBlur={() => onTyping?.(false)}
              onKeyDown={(e) => e.stopPropagation()}
              maxLength={1000}
              placeholder={t("status.sticker.answerPlaceholder")}
              aria-label={t("status.sticker.answerLabel", { name: ownerName ?? "" })}
              dir="auto"
              className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-[#1d1b18]/45"
            />
            <AnimatePresence>
              {text.trim() && (
                <motion.button
                  key="send"
                  type="submit"
                  disabled={busy}
                  aria-label={t("status.sticker.answerSend")}
                  initial={{ opacity: 0, transform: "scale(0.7)" }}
                  animate={{ opacity: 1, transform: "scale(1)" }}
                  exit={{ opacity: 0, transform: "scale(0.7)" }}
                  transition={spring}
                  className="metal-ink grid size-9 shrink-0 place-items-center rounded-xl"
                >
                  <Send size={16} className="rtl:-scale-x-100" />
                </motion.button>
              )}
            </AnimatePresence>
          </form>
        )
      ) : (
        <p className="mt-3 flex h-11 items-center justify-center rounded-2xl bg-[#1d1b18]/[0.06] px-3 text-center text-[13.5px] text-[#1d1b18]/55">
          {mode === "own" ? t("status.sticker.answersToChats") : t("status.sticker.answerPlaceholder")}
        </p>
      )}
    </Card>
  );
}

// A poll sticker. Anyone but the poster picks an option (and can change it); only the poster sees how many picked each and who.
export function PollSticker({
  sticker,
  mode,
  ownerName,
  myChoice,
  tally,
  onVote,
  onResults,
}: {
  sticker: Extract<StatusSticker, { kind: "poll" }>;
  mode: "compose" | "own" | "other";
  ownerName?: string;
  myChoice?: number;
  tally?: Status["tally"];
  onVote?: (choice: number) => void;
  onResults?: () => void;
}) {
  const { t, format: f, locale } = useI18n();
  const counts = useMemo(() => sticker.options.map((_, i) => (tally ?? []).filter((v) => v.choice === i).length), [sticker.options, tally]);
  const total = counts.reduce((a, b) => a + b, 0);
  const pct = (n: number) => (total ? n / total : 0);
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
  return (
    <Card label={t("status.sticker.poll")} icon={BarChart3}>
      <p dir="auto" className="mb-3 text-center text-[17px] leading-snug font-bold tracking-[-0.01em] [overflow-wrap:anywhere]">
        {sticker.question}
      </p>
      <div role={mode === "other" ? "radiogroup" : "list"} aria-label={sticker.question} className="flex flex-col gap-1.5">
        {sticker.options.map((o, i) => {
          if (mode === "own") {
            return (
              <div key={i} role="listitem" data-poll-option={i} className="relative flex h-11 items-center overflow-hidden rounded-[14px] bg-[#1d1b18]/[0.06] px-3.5">
                <motion.span aria-hidden className="absolute inset-y-0 start-0 bg-[#1d1b18]/[0.12]" initial={false} animate={{ width: `${pct(counts[i]) * 100}%` }} transition={spring} />
                <span dir="auto" className="relative min-w-0 flex-1 truncate text-[14.5px] font-medium">
                  {o}
                </span>
                <span className="relative ms-2 shrink-0 text-[13px] font-semibold tabular-nums" aria-label={t("status.sticker.votesFor", { count: counts[i] })}>
                  {percent.format(pct(counts[i]))}
                </span>
              </div>
            );
          }
          const picked = myChoice === i;
          // On the composer the options are only shown (a finger on them moves the sticker).
          if (mode === "compose") {
            return (
              <div key={i} role="listitem" data-poll-option={i} className="flex h-11 items-center rounded-[14px] bg-[#1d1b18]/[0.06] px-3.5 text-[14.5px] font-medium">
                <span dir="auto" className="min-w-0 flex-1 truncate">
                  {o}
                </span>
              </div>
            );
          }
          return (
            <button
              key={i}
              type="button"
              role={mode === "other" ? "radio" : undefined}
              aria-checked={mode === "other" ? picked : undefined}
              disabled={mode !== "other"}
              data-poll-option={i}
              onClick={(e) => {
                e.stopPropagation();
                onVote?.(i);
              }}
              className={cn(
                "flex h-11 items-center gap-2 rounded-[14px] px-3.5 text-start text-[14.5px] font-medium transition-[background-color,color,transform,opacity] duration-200 active:scale-[0.98] disabled:active:scale-100",
                picked ? "metal-ink" : "bg-[#1d1b18]/[0.06] hover:bg-[#1d1b18]/[0.1]",
                myChoice !== undefined && !picked && "opacity-70",
              )}
            >
              <span dir="auto" className="min-w-0 flex-1 truncate">
                {o}
              </span>
              {picked && (
                <motion.span initial={{ transform: "scale(0.4)", opacity: 0 }} animate={{ transform: "scale(1)", opacity: 1 }} transition={spring}>
                  <Check size={16} strokeWidth={2.6} />
                </motion.span>
              )}
            </button>
          );
        })}
      </div>
      {mode === "own" ? (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onResults?.();
          }}
          className="mt-2.5 flex h-9 w-full items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold text-[#1d1b18]/70 transition-colors hover:bg-[#1d1b18]/[0.06] hover:text-[#1d1b18]"
        >
          <Users size={14} strokeWidth={2.2} /> {total ? t("status.sticker.votes", { count: total }) : t("status.sticker.noVotes")}
        </button>
      ) : (
        <p className="mt-2.5 text-center text-[12px] leading-snug text-[#1d1b18]/50">{mode === "compose" ? t("status.sticker.onlyYou") : t("status.sticker.onlyOwner", { name: ownerName ?? "" })}</p>
      )}
      <span className="sr-only">{f.number(total)}</span>
    </Card>
  );
}

// The poll's results for the poster, in the viewers sheet: each option, how many picked it, and who.
export function PollResults({ sticker, tally, users }: { sticker: Extract<StatusSticker, { kind: "poll" }>; tally: NonNullable<Status["tally"]>; users: Record<Id, User | undefined> }) {
  const { t, locale } = useI18n();
  const total = tally.length;
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
  return (
    <section aria-label={t("status.sticker.results")} className="mb-4 rounded-[22px] bg-foreground/[0.04] p-3.5" data-poll-results>
      <p dir="auto" className="mb-2.5 px-0.5 text-[15px] leading-snug font-semibold">
        <BarChart3 size={15} className="me-1.5 inline align-[-2px] text-muted-foreground" aria-hidden />
        {sticker.question}
      </p>
      <ul className="flex flex-col gap-2.5">
        {sticker.options.map((o, i) => {
          const voters = tally.filter((v) => v.choice === i).sort((a, b) => b.at - a.at);
          const share = total ? voters.length / total : 0;
          return (
            <li key={i} data-poll-result={i}>
              <div className="flex items-center gap-2 text-[14px]">
                <span dir="auto" className="min-w-0 flex-1 truncate font-medium">
                  {o}
                </span>
                <span className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">
                  {t("status.sticker.votes", { count: voters.length })} · {percent.format(share)}
                </span>
              </div>
              <span className="mt-1 block h-[5px] overflow-hidden rounded-full bg-foreground/[0.08]">
                <motion.span className="metal block h-full rounded-full" initial={{ width: 0 }} animate={{ width: `${share * 100}%` }} transition={spring} />
              </span>
              {voters.length > 0 && (
                <ul className="mt-1.5 flex flex-wrap gap-1.5" aria-label={t("status.sticker.votersFor", { option: o })}>
                  {voters.map((v) => {
                    const u = users[v.id];
                    if (!u) return null;
                    return (
                      <li key={v.id} className="glass flex items-center gap-1.5 rounded-full py-0.5 ps-0.5 pe-2.5 text-[12.5px] font-medium">
                        <Avatar name={u.name} hue={u.hue} photo={u.photo} size={20} />
                        {u.name.split(" ")[0]}
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
