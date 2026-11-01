"use client";

import { useState } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { BarChart3, Check, Lock, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  CHANNEL_POLL_DURATIONS,
  CHANNEL_POLL_OPTION_MAX,
  CHANNEL_POLL_OPTIONS_MAX,
  CHANNEL_POLL_OPTIONS_MIN,
  CHANNEL_POLL_QUESTION_MAX,
  ballotWith,
  pollClosed,
  type ChannelPoll,
  type ChannelPollDraft,
  type ChannelPollDuration,
} from "@/lib/channel";
import { useI18n } from "./i18n";
import { Button, Sheet, progressSpring, spring, useNow } from "./ui";
import { PollSwitch } from "./pickers";

// A poll in a channel post, drawn as the chat's poll is (messages.tsx Poll): the question, whether one or several answers
// may be picked and when voting closes, then each option with its marker, its result and a bar. Votes are kept per follower
// on the server, and nobody is shown who voted: a follower sees each option's share once they have voted (or the poll has
// closed), and the owner and admins see the counts.
export function ChannelPollView({ poll, canVote, staff, onVote }: { poll: ChannelPoll; canVote: boolean; staff: boolean; onVote: (choices: number[]) => void }) {
  const { t, format, locale } = useI18n();
  // The clock is read once the page is up, and twice a minute, so a poll closes on screen when its time comes.
  const now = useNow(30_000);
  const closed = now !== null && pollClosed(poll, now);
  const ready = canVote && !closed;
  const shares = poll.shares;
  const top = shares ? Math.max(0, ...shares) : 0;
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 });
  // When the poll closes, as the person would say it: a time today, or a day and a time.
  const whenOf = (at: number) => (now !== null && new Date(at).toDateString() === new Date(now).toDateString() ? format.clock(at) : `${format.date(at)}, ${format.clock(at)}`);
  const subtitle = [closed ? t("thread.poll.closed") : poll.multi ? t("thread.poll.multi") : t("thread.poll.single"), !closed && poll.endsAt !== undefined ? t("thread.poll.closes", { when: whenOf(poll.endsAt) }) : null]
    .filter(Boolean)
    .join(" · ");
  const footer = staff
    ? t("channels.poll.voters", { count: poll.voters ?? 0 })
    : shares
      ? t("channels.poll.totalsOnly")
      : closed
        ? t("thread.poll.closed")
        : t("channels.poll.voteToSee");
  return (
    <div data-channel-poll className="flex flex-col text-foreground">
      <p dir="auto" className="text-start text-[15.5px] leading-snug font-semibold [overflow-wrap:anywhere]">
        {poll.question}
      </p>
      <p className="mt-0.5 flex items-center gap-1 text-[12px] text-muted-foreground">
        {closed ? <Lock size={11} strokeWidth={2.2} aria-hidden className="shrink-0" /> : <BarChart3 size={12} aria-hidden className="shrink-0" />}
        <span suppressHydrationWarning className="min-w-0 truncate">
          {subtitle}
        </span>
      </p>
      <div className="mt-3.5 flex flex-col gap-3.5" role="group" aria-label={poll.question}>
        {poll.options.map((text, i) => {
          const share = shares?.[i] ?? 0;
          const voted = poll.mine.includes(i);
          const leading = closed && shares !== null && share > 0 && share === top;
          const result = shares === null ? null : staff && poll.counts ? format.number(poll.counts[i] ?? 0) : percent.format(share);
          return (
            <button
              key={i}
              type="button"
              role={poll.multi ? "checkbox" : "radio"}
              aria-checked={voted}
              disabled={!ready}
              onClick={() => onVote(ballotWith(poll.mine, i, poll.multi))}
              className="group/opt flex min-h-11 flex-col justify-center gap-1.5 rounded-lg text-start disabled:cursor-default"
            >
              <span className="flex w-full items-center gap-2.5">
                <span
                  aria-hidden
                  className={cn(
                    "grid size-5 shrink-0 place-items-center border-[1.5px] transition-[background-color,border-color] duration-200",
                    poll.multi ? "rounded-[6px]" : "rounded-full",
                    voted ? "metal border-transparent" : "border-current/40 group-hover/opt:border-current/70 group-disabled/opt:border-current/30",
                  )}
                >
                  <AnimatePresence initial={false}>
                    {voted && (
                      <motion.span key="on" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} transition={spring} className="grid place-items-center">
                        <Check size={12} strokeWidth={3} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span dir="auto" className={cn("min-w-0 flex-1 text-start text-[14.5px] leading-snug [overflow-wrap:anywhere]", leading && "font-semibold")}>
                  {text}
                </span>
                {result !== null && <span className={cn("shrink-0 text-[12.5px] tabular-nums", share > 0 ? "text-foreground/80" : "text-muted-foreground")}>{result}</span>}
              </span>
              <span aria-hidden className="ms-[30px] h-[5px] overflow-hidden rounded-full bg-current/15">
                <motion.span className="block h-full rounded-full bg-current" initial={false} animate={{ width: `${share * 100}%` }} transition={progressSpring} />
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-3 text-[12px] text-muted-foreground" data-poll-footer>
        {footer}
      </p>
    </div>
  );
}

type PollEnd = ChannelPollDuration | "never";
const POLL_END_CHOICES: PollEnd[] = ["never", ...(Object.keys(CHANNEL_POLL_DURATIONS) as ChannelPollDuration[])];

// The sheet that makes a poll for the next post: the question, 2 to 12 options, one answer or several, and when voting
// closes (counted from when the post goes out). It looks as the chat's New poll does (pickers.tsx PollSheet), without the
// chat-only choices. Adding it puts it on the composer; the post takes it when it is posted or scheduled.
export function ChannelPollSheet({ open, initial, onClose, onDone }: { open: boolean; initial: ChannelPollDraft | null; onClose: () => void; onDone: (poll: ChannelPollDraft) => void }) {
  const { t } = useI18n();
  return (
    <Sheet open={open} onClose={onClose} title={t("thread.poll.new")}>
      <PollForm
        initial={initial}
        onDone={(poll) => {
          onDone(poll);
          onClose();
        }}
      />
    </Sheet>
  );
}

// Mounted as the sheet opens, so it starts from the poll already on the composer, or from nothing.
function PollForm({ initial, onDone }: { initial: ChannelPollDraft | null; onDone: (poll: ChannelPollDraft) => void }) {
  const { t } = useI18n();
  const [question, setQuestion] = useState(initial?.question ?? "");
  // Each option keeps its own key, so one removed from the middle folds away rather than the last one.
  const [options, setOptions] = useState<{ key: number; text: string }[]>(() => (initial?.options ?? ["", ""]).map((text, key) => ({ key, text })));
  const [nextKey, setNextKey] = useState(() => options.length);
  const [multi, setMulti] = useState(initial?.multi ?? false);
  const [ends, setEnds] = useState<PollEnd>(initial?.duration ?? "never");
  const filled = options.map((o) => o.text.replace(/\s+/g, " ").trim()).filter(Boolean);
  const distinct = new Set(filled.map((o) => o.toLocaleLowerCase())).size === filled.length;
  const valid = !!question.trim() && filled.length >= CHANNEL_POLL_OPTIONS_MIN && distinct;
  return (
    <div className="flex min-h-full flex-col">
      <div className="flex flex-col gap-3 px-5 pb-4">
        <input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder={t("thread.poll.question")}
          aria-label={t("thread.poll.question")}
          maxLength={CHANNEL_POLL_QUESTION_MAX}
          dir="auto"
          className="glass h-12 rounded-2xl px-4 text-[15.5px] outline-none placeholder:text-muted-foreground"
        />
        <AnimatePresence initial={false}>
          {options.map((o, i) => (
            <motion.div
              key={o.key}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={spring}
              className="overflow-hidden"
            >
              <div className="glass flex h-12 items-center gap-2 rounded-2xl ps-4 pe-2">
                <input
                  value={o.text}
                  onChange={(e) => setOptions((arr) => arr.map((x) => (x.key === o.key ? { ...x, text: e.target.value } : x)))}
                  placeholder={t("thread.poll.option", { n: i + 1 })}
                  aria-label={t("thread.poll.option", { n: i + 1 })}
                  maxLength={CHANNEL_POLL_OPTION_MAX}
                  dir="auto"
                  className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
                />
                {options.length > CHANNEL_POLL_OPTIONS_MIN && (
                  <button
                    type="button"
                    aria-label={t("thread.poll.removeOption")}
                    onClick={() => setOptions((arr) => arr.filter((x) => x.key !== o.key))}
                    className="hit-area relative grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-foreground/[0.07]"
                  >
                    <Minus size={15} aria-hidden />
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        {options.length < CHANNEL_POLL_OPTIONS_MAX && (
          <button
            type="button"
            onClick={() => {
              setOptions((arr) => [...arr, { key: nextKey, text: "" }]);
              setNextKey((k) => k + 1);
            }}
            className="flex h-11 items-center justify-center gap-2 rounded-2xl text-[14px] font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.05] hover:text-foreground"
          >
            <Plus size={16} aria-hidden /> {t("thread.poll.addOption")}
          </button>
        )}
        {!distinct && <p className="px-1 text-[12.5px] text-(--danger)">{t("channels.poll.sameOption")}</p>}
        <div className="glass flex flex-col rounded-2xl">
          <PollSwitch label={t("thread.poll.multiple")} checked={multi} onChange={setMulti} />
        </div>
        <div className="glass flex flex-col gap-2.5 rounded-2xl px-4 pt-3 pb-3.5">
          <span id="channel-poll-ends" className="text-[15px]">
            {t("thread.poll.ends")}
          </span>
          <div role="radiogroup" aria-labelledby="channel-poll-ends" className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1">
            {POLL_END_CHOICES.map((choice) => (
              <button
                key={choice}
                type="button"
                role="radio"
                aria-checked={ends === choice}
                onClick={() => setEnds(choice)}
                className={cn(
                  "hit-area relative h-8 shrink-0 rounded-full px-3.5 text-[13.5px] font-medium transition-colors",
                  ends === choice ? "metal" : "bg-foreground/[0.06] text-muted-foreground hover:text-foreground",
                )}
              >
                {t(`thread.poll.end.${choice}`)}
              </button>
            ))}
          </div>
          <p className="text-[12.5px] leading-snug text-muted-foreground">{t("channels.poll.endsNote")}</p>
        </div>
        <p className="px-1 text-[12.5px] leading-snug text-muted-foreground">{t("channels.poll.privacy")}</p>
      </div>
      <div className="sticky bottom-0 mt-auto border-t border-foreground/[0.06] bg-[color-mix(in_oklab,var(--card)_86%,transparent)] px-5 pt-3 pb-4 backdrop-blur-xl">
        <Button
          className="w-full"
          disabled={!valid}
          onClick={() => onDone({ question: question.trim(), options: filled, multi, duration: ends === "never" ? null : ends })}
        >
          <BarChart3 size={16} aria-hidden />
          {initial ? t("channels.poll.update") : t("channels.poll.attach")}
        </Button>
      </div>
    </div>
  );
}
