"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, LayoutGroup } from "motion/react";
import * as motion from "motion/react-m";
import { lazyPart } from "./lazy";
import { ArrowLeft, CalendarDays, CalendarOff, Check, Download, ExternalLink, Link2, MapPin, Share2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { PLAN_NEWS_MAX, PLAN_PLUS_MAX, headsOf, keepGuestName, keptGuestName, planLink, planTime, type PlanAnswer, type PlanBody, type PlanChoice, type PlanNews } from "@/lib/plans";
import { deviceCurrency } from "@/lib/money";
import { browserRegion } from "@/lib/region";
import { EVENT_LENGTH_MS, googleCalendarUrl, icsFor, icsName, type CalendarEvent } from "@/lib/events";
import { useI18n } from "./i18n";
import { AutoHeight, Avatar, Button, ChoiceRow, ConfirmSheet, Empty, Sheet, Unfold, choiceChip, useReduceMotion } from "./ui";
import { copyText } from "./call-link-store";
import { PlanCover, coverStyle, Stepper, dayWords, hoursWords, hueOf, shortDay, theirTimeWords, planFontClass, usePlanPhoto } from "./plan-parts";
import { addPhoto, callOffPlan, changePlan, removePhoto, sendAnswer } from "./plan-api";
import type { PlanPhotoPick } from "./plan-form";
import { usePlan, type PlanPerson } from "./plan-live";
import { PlanCosts } from "./plan-costs";
import { PlanUpdates, PlanWatch } from "./plan-news";
import { PlanPhotos } from "./plan-photos";
import { GrowOverlay } from "./grow-overlay";

// A plan's page: its cover with the name, when and where, the question (Going, Maybe, Can't go), the times to choose between
// while it's finding one, the things to bring, and who has answered. Anyone with the link sees the same page, signed in or
// not; its maker also changes it, picks the time and can call it off. It stays up to date while it's open (plan-live.ts).
// Shown on its own address (app/plan/[id]) and, inside the app, over the screen it was opened from (PlanOverlay).

const PlanForm = lazyPart(() => import("./plan-form").then((m) => m.PlanForm));

const first = (name: string) => name.trim().split(/\s+/)[0] ?? name;
const PEOPLE_MOVE = { type: "spring" as const, stiffness: 420, damping: 38 };

// `planKey`: the key from the link, null when the link has none, undefined until the page has read it.
// The plan page's own look (Apple Invites'): white words, dark frosted glass, a white pill for what's chosen. Set as the
// app's own colour names on the page, so every part of it (cards, fields, buttons) takes it without a style of its own.
const INVITE_LOOK = {
  "--background": "#0e0e10",
  "--foreground": "#ffffff",
  "--card": "rgb(255 255 255 / 0.10)",
  "--muted": "rgb(255 255 255 / 0.08)",
  "--muted-foreground": "rgb(255 255 255 / 0.68)",
  "--border": "rgb(255 255 255 / 0.14)",
  "--input": "rgb(255 255 255 / 0.16)",
  "--field": "rgb(255 255 255 / 0.11)",
  "--glass": "rgb(255 255 255 / 0.12)",
  "--glass-strong": "rgb(255 255 255 / 0.14)",
  "--page-glass": "rgb(255 255 255 / 0.11)",
  "--page-glass-strong": "rgb(255 255 255 / 0.13)",
  "--glass-line": "rgb(255 255 255 / 0.14)",
  "--glass-shadow": "transparent",
  "--surface": "#1c1c1f",
  "--popover": "#1c1c1f",
  "--popover-foreground": "#ffffff",
  "--metal-top": "#ffffff",
  "--metal-mid": "#f3f3f3",
  "--metal-bottom": "#dcdcdc",
  "--metal-text": "#111111",
  colorScheme: "dark",
} as CSSProperties;

export function PlanView({ id, planKey, onBack, footer }: { id: string; planKey: string | null | undefined; onBack?: () => void; footer?: ReactNode }) {
  const { t, locale, format } = useI18n();
  const live = usePlan(id, planKey);
  const reduce = useReduceMotion();
  const [guestName, setGuestName] = useState("");
  const [askName, setAskName] = useState(false);
  const [sendFailed, setSendFailed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  const [copied, setCopied] = useState(false);
  const [burst, setBurst] = useState(0);
  // When the page was opened: whether the plan's day has come (its photos show from then).
  const [openedAt] = useState(() => Date.now());
  useEffect(() => setGuestName(keptGuestName()), []);
  // Only what is there when the plan first shows rises in. A part that comes later (the questions, the day's photos, once
  // their part of the plan has been read) is simply there: starting it hidden left it hidden when its animation never ran.
  const [entering, setEntering] = useState(true);
  const ready = live.status === "ready";
  const ownPhoto = usePlanPhoto(id, planKey, ready ? live.plan.photo : undefined);
  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(() => setEntering(false), 900);
    return () => window.clearTimeout(id);
  }, [ready]);

  if (live.status === "gone" || live.status === "badKey") {
    return (
      <div className="flex min-h-dvh flex-col">
        {onBack && <TopBar onBack={onBack} />}
        <div role="alert" className="flex flex-1 items-center justify-center p-6">
          <Empty icon={CalendarOff} title={t("chats.plan.goneTitle")} text={t("chats.plan.goneText")} />
        </div>
        {footer}
      </div>
    );
  }
  if (live.status !== "ready") {
    return (
      <div className="flex min-h-dvh flex-col" aria-busy>
        <div className="relative mx-auto w-full max-w-[560px] md:px-4 md:pt-6">
          <div className="skeleton-bar h-[268px] bg-foreground/[0.06] md:rounded-[28px]" />
          {onBack && <TopBar onBack={onBack} />}
        </div>
        <div className="mx-auto flex w-full max-w-[560px] flex-col gap-3 px-4 pt-4">
          <div className="skeleton-bar h-24 rounded-[22px] bg-foreground/[0.05]" />
          <div className="skeleton-bar h-32 rounded-[22px] bg-foreground/[0.05]" />
        </div>
        {live.status === "error" && (
          <div className="mx-auto mt-4 flex flex-col items-center gap-2">
            <Button variant="glass" onClick={live.refresh}>{t("common.tryAgain")}</Button>
          </div>
        )}
      </div>
    );
  }

  const { wire, plan, people, me } = live;
  const key = planKey!;
  const signedIn = !!wire.me;
  const isMaker = signedIn && wire.me!.id === wire.creator.id;
  const off = wire.cancelled;
  const mine = people.find((p) => p.who === me)?.answer ?? null;
  const name = signedIn ? wire.me!.name : guestName.trim();
  const at = planTime(plan);
  const link = typeof window === "undefined" ? "" : planLink(window.location.origin, id, key);

  // This person's answer changed: shown at once, then sent.
  const answer = async (change: Partial<PlanAnswer>) => {
    if (off) return;
    if (!name) {
      setAskName(true);
      return;
    }
    setAskName(false);
    setSendFailed(false);
    if (!signedIn) keepGuestName(name);
    // Everything of the answer so far is kept (what they paid, their replies, how many they bring), with the change over it.
    const next: PlanAnswer = { choice: null, can: [], bring: [], ...mine, name, ...change };
    if (next.payTo === undefined) delete next.payTo;
    const ok = await live.submit(me, next, async (a) => (await sendAnswer(id, key, a, signedIn)).ok);
    if (!ok) setSendFailed(true);
  };
  const toggle = (list: number[], i: number) => (list.includes(i) ? list.filter((x) => x !== i) : [...list, i].sort((a, b) => a - b));

  // Its maker's change. A new time (one picked, or moved) is told to everyone who asked to hear, in the maker's words.
  const save = async (picked: PlanBody, photo: PlanPhotoPick | null = null) => {
    let next = picked;
    if (photo) {
      const up = await addPhoto(id, key, photo.thumb, photo.full, true);
      if (!up.ok) return false;
      next = { ...next, photo: up.value.id };
    }
    const was = planTime(plan);
    const now = planTime(next);
    const moved = !!now && (!was || was.start !== now.start || was.end !== now.end);
    const note = moved ? { title: next.title, body: t("chats.plan.noteTime", { when: `${dayWords(now.start, locale)} · ${hoursWords(now, format)}` }) } : undefined;
    const res = await changePlan(id, key, next, note);
    if (!res.ok) return false;
    // A background photo given up (for another, or for a cover) goes from the plan's photos too.
    if (plan.photo && plan.photo !== next.photo) void removePhoto(id, plan.photo, true);
    setEditing(false);
    live.refresh();
    return true;
  };
  const postNews = async (text: string): Promise<PlanNews | null> => {
    const one = { at: Date.now(), text };
    const news = [...(plan.news ?? []), one].slice(-PLAN_NEWS_MAX);
    const res = await changePlan(id, key, { ...plan, news }, { title: plan.title, body: `${first(wire.creator.name)}: ${text}` });
    if (!res.ok) return null;
    live.refresh();
    return one;
  };
  // An update taken back: out of the plan, quietly (nobody is told).
  const removeNews = async (at: number): Promise<boolean> => {
    const res = await changePlan(id, key, { ...plan, news: (plan.news ?? []).filter((n) => n.at !== at) });
    if (!res.ok) return false;
    live.refresh();
    return true;
  };
  const share = async () => {
    if (typeof navigator.share === "function") {
      await navigator.share({ title: plan.title, url: link }).catch(() => {});
      return;
    }
    if (await copyText(link)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const enter = (i: number) =>
    reduce || !entering
      ? {}
      : { initial: { opacity: 0, transform: "translateY(12px)" }, animate: { opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }, transition: { type: "spring" as const, stiffness: 380, damping: 34, delay: 0.04 * i } };

  const choices: { value: PlanChoice; label: string }[] = [
    { value: "yes", label: t("thread.event.going") },
    { value: "maybe", label: t("thread.event.maybe") },
    { value: "no", label: t("thread.event.cantGo") },
  ];
  const groups = choices.map((c) => {
    const them = people.filter((p) => p.answer.choice === c.value);
    return { ...c, people: them, heads: them.reduce((n, p) => n + headsOf(p.answer), 0) };
  });
  const answeredCount = groups.reduce((n, g) => n + g.people.length, 0);
  // Spots: everyone going counts, with whoever they bring. Full, Going is closed to anyone not going already.
  const goingHeads = groups[0].heads;
  const left = plan.spots ? plan.spots - goingHeads : null;
  const full = left !== null && left <= 0;
  const myHeads = mine ? headsOf(mine) : 1;
  const imGoing = mine?.choice === "yes";
  // The most this person can make it (themselves and others): the plan's own limit, and the spots there are for them.
  const headsMax = 1 + Math.min(PLAN_PLUS_MAX, left === null ? PLAN_PLUS_MAX : Math.max(0, left + (imGoing ? myHeads : 0) - 1));
  const asks = plan.asks ?? [];
  const theirs = at ? theirTimeWords(plan, at.start, locale) : null;
  // Its own photo for the background, when its maker gave it one; it isn't one of the day's photos.
  const album = wire.photos.filter((p) => p.id !== plan.photo);
  const card = "flex flex-col rounded-[24px] border border-white/14 bg-white/[0.11] px-4 py-3.5 backdrop-blur-xl";
  const heading = "text-[15.5px] font-semibold";

  return (
    // As Apple Invites opens an invitation: the page wears the plan's cover, whatever the app's theme. The cover full and tall
    // at the top, melting into the same picture blurred and dimmed behind everything; light words on dark frosted glass;
    // the chosen answer a white pill (INVITE_LOOK).
    <div className="relative isolate flex min-h-dvh flex-col text-foreground" style={INVITE_LOOK} data-plan-view={id}>
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 bg-[#0e0e10]">
        <div className="absolute inset-[-12%] scale-110 blur-[60px] saturate-150" style={coverStyle(plan.cover, ownPhoto)} />
        <div className="absolute inset-0 bg-black/45" />
      </div>
      {burst > 0 && <Confetti key={burst} />}
      <div className="relative mx-auto w-full max-w-[560px] md:px-4 md:pt-6">
        <PlanCover cover={plan.cover} photo={ownPhoto} className="flex min-h-[430px] flex-col items-center justify-end px-6 pt-[calc(env(safe-area-inset-top)+68px)] pb-6 text-center [mask-image:linear-gradient(180deg,black_55%,transparent)] md:min-h-[380px] md:rounded-[28px] md:[mask-image:none]">
          <span />
        </PlanCover>
        <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-6 pb-6 text-center text-white [text-shadow:0_1px_14px_rgb(0_0_0/0.35)] md:px-10">
          <motion.div {...enter(0)} className="flex flex-col items-center gap-1.5">
            <span className="flex items-center gap-2 rounded-full bg-black/25 py-1 ps-1 pe-3 text-[13px] font-semibold backdrop-blur-md">
              <Avatar name={wire.creator.name} hue={wire.creator.hue} size={22} />
              <span className="truncate">{t("chats.plan.by", { name: first(wire.creator.name) })}</span>
            </span>
            <h1 className={cn("mt-1.5 text-[36px] leading-[1.05] text-balance break-words", planFontClass(plan.font), off && "line-through decoration-2 opacity-80")} dir="auto">
              {plan.title}
            </h1>
            <span className="text-[16px] font-semibold" suppressHydrationWarning>
              {at ? `${dayWords(at.start, locale)} · ${hoursWords(at, format)}` : t("chats.plan.finding")}
            </span>
            {plan.place?.trim() && <span className="line-clamp-2 text-[15px] opacity-85" dir="auto">{plan.place}</span>}
          </motion.div>
        </div>
        <TopBar onBack={onBack}>
          <button type="button" onClick={() => void share()} aria-label={t("chats.plan.shareLink")} className="flex h-10 items-center gap-1.5 rounded-full bg-black/25 px-3.5 text-[14px] font-semibold text-white backdrop-blur-md transition-[background-color,scale] hover:bg-black/35 active:scale-[0.95]" data-plan-share>
            {copied ? <Check size={16} strokeWidth={2.4} aria-hidden /> : <Share2 size={16} strokeWidth={2} aria-hidden />}
            <span aria-live="polite">{copied ? t("common.copied") : t("common.share")}</span>
          </button>
        </TopBar>
      </div>

      <main className="mx-auto flex w-full max-w-[560px] flex-col gap-3 px-4 pt-4 pb-10">
        {off && (
          <motion.div {...enter(1)} role="status" className="glass flex flex-col items-center rounded-[22px] px-4 py-4 text-center" data-plan-off>
            <p className="text-[17px] font-semibold tracking-[-0.01em]">{t("chats.plan.off")}</p>
          </motion.div>
        )}

        {/* What its maker has said since (and, for them, a way to say something). */}
        <PlanUpdates news={plan.news ?? []} maker={wire.creator} isMaker={isMaker} off={off} onPost={postNews} onRemove={removeNews} />

        {/* When: the cover already says it, so here only what it is where they are (if that's elsewhere) and the way into a
            calendar. */}
        {at && !off && (
          <motion.div {...enter(1)} className="flex flex-col gap-1.5">
            <CalendarChips plan={plan} at={at.start} end={at.end} id={id} />
            {theirs && (
              <p className="px-1 text-center text-[12.5px] text-muted-foreground" suppressHydrationWarning>
                {t("thread.event.theirTime", { time: theirs.time, place: theirs.place, name: first(wire.creator.name) })}
              </p>
            )}
          </motion.div>
        )}

        {/* Where, and what it's about. */}
        {(plan.place || plan.details) && (
          <motion.section {...enter(1)} className={cn(card, "gap-3")}>
            {plan.place && (
              <Row icon={<MapPin size={18} strokeWidth={1.8} />}>
                <a href={`https://maps.google.com/?q=${encodeURIComponent(plan.place)}`} target="_blank" rel="noopener noreferrer" className="block text-[15.5px] font-medium underline decoration-foreground/25 underline-offset-[3px]" dir="auto">
                  {plan.place}
                </a>
              </Row>
            )}
            {plan.details && <p className="text-[15px] leading-relaxed whitespace-pre-wrap" dir="auto">{plan.details}</p>}
          </motion.section>
        )}

        {/* Its links, each a tile that opens it: a playlist, tickets, a registry. */}
        {!!plan.links?.length && (
          <motion.section {...enter(1)} className={cn(card, "gap-0 py-1.5")} aria-label={t("chats.plan.links")}>
            {plan.links.map((l, i) => {
              const host = (() => {
                try {
                  return new URL(l.url).hostname.replace(/^www\./, "");
                } catch {
                  return l.url;
                }
              })();
              return (
                <a
                  key={`${i}:${l.url}`}
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className={cn("flex min-h-[54px] items-center gap-3 py-2", i > 0 && "border-t border-white/10")}
                  data-plan-url={i}
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-white/14">
                    <Link2 size={17} strokeWidth={1.9} aria-hidden />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-[15.5px] font-medium" dir="auto">{l.label ?? host}</span>
                    {l.label && <span className="truncate text-[13px] text-muted-foreground">{host}</span>}
                  </span>
                  <ExternalLink size={16} strokeWidth={1.9} aria-hidden className="shrink-0 text-muted-foreground" />
                </a>
              );
            })}
          </motion.section>
        )}

        {/* Are you in? Someone not signed in gives a name first (kept in this browser for the next plan). */}
        {!off && (
          <motion.section {...enter(2)} className={cn(card, "gap-3")} aria-labelledby="plan-question">
            <div className="flex items-center justify-between gap-3">
              <h2 id="plan-question" className={heading}>{t("chats.plan.question")}</h2>
              {left !== null && (
                <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-[12.5px] font-semibold tabular-nums", full ? "bg-(--danger)/10 text-(--danger)" : "bg-foreground/[0.06]")} data-plan-spots>
                  {full ? t("chats.plan.full") : t("chats.plan.spotsLeft", { count: left })}
                </span>
              )}
            </div>
            {!signedIn && (
              <div className="flex flex-col gap-1.5">
                {/* Who's answering: their name, and the face it makes, as everyone will see them on the plan. */}
                <label className={cn("flex h-14 items-center gap-3 rounded-2xl bg-foreground/[0.05] ps-2.5 pe-4 transition-shadow focus-within:shadow-[0_0_0_2px_var(--ring)]", askName && "shadow-[0_0_0_2px_var(--danger)]")}>
                  <Avatar name={guestName.trim() || "?"} hue={hueOf(me)} size={36} glyph={guestName.trim() ? undefined : "?"} />
                <input
                  value={guestName}
                  onChange={(e) => {
                    setGuestName(e.target.value);
                    setAskName(false);
                  }}
                  onBlur={() => {
                    // A name changed after answering goes with the answer.
                    if (mine && guestName.trim() && guestName.trim() !== mine.name) void answer({});
                  }}
                  placeholder={t("chats.plan.yourName")}
                  aria-label={t("chats.plan.yourName")}
                  aria-invalid={askName || undefined}
                  maxLength={40}
                  autoComplete="name"
                  enterKeyHint="done"
                  dir="auto"
                  className="h-full min-w-0 flex-1 bg-transparent text-[15.5px] outline-none placeholder:text-muted-foreground"
                  data-plan-name
                />
                </label>
                <p role={askName ? "alert" : undefined} className={cn("px-1 text-[12.5px] leading-snug transition-colors", askName ? "text-(--danger)" : "text-muted-foreground")}>
                  {askName ? t("chats.plan.nameFirst") : t("chats.plan.nameWhy")}
                </p>
              </div>
            )}
            <ChoiceRow chosen={mine?.choice ?? ""} labelledBy="plan-question" className="grid grid-cols-3 gap-2">
              {choices.map((c) => {
                const on = mine?.choice === c.value;
                return (
                  <button
                    key={c.value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    data-pill-on={on ? "" : undefined}
                    data-plan-choice={c.value}
                    disabled={c.value === "yes" && full && !imGoing}
                    onClick={() => {
                      // Going, as Apple Invites cheers a yes: a moment of confetti from the button (none with reduced motion).
                      if (c.value === "yes" && !imGoing && name && !reduce) setBurst((n) => n + 1);
                      void answer(c.value === "yes" && !imGoing && mine?.plus ? { choice: c.value, plus: Math.min(mine.plus, headsMax - 1) } : { choice: c.value });
                    }}
                    className={cn(choiceChip(on), "h-12 px-2 text-[15px] font-semibold disabled:opacity-45")}
                  >
                    {c.value === "yes" && full && !imGoing ? t("chats.plan.full") : c.label}
                  </button>
                );
              })}
            </ChoiceRow>
            {/* How many are coming: shown once they're going (or might), when the plan asks. */}
            <AnimatePresence initial={false}>
              {plan.party && (mine?.choice === "yes" || mine?.choice === "maybe") && (
                <Unfold key="party">
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-foreground/[0.045] py-2 ps-4 pe-2" data-plan-party>
                    <span className="min-w-0">
                      <span className="block text-[15px] font-medium">{t("chats.plan.howMany")}</span>
                      <span className="block truncate text-[13px] text-muted-foreground">{myHeads > 1 ? t("chats.plan.withMore", { count: myHeads - 1 }) : t("chats.plan.justYou")}</span>
                    </span>
                    <Stepper value={myHeads} min={1} max={Math.max(myHeads, headsMax)} onChange={(n) => void answer({ plus: n - 1 })} fewer={t("chats.plan.fewer")} more={t("chats.plan.more")} />
                  </div>
                </Unfold>
              )}
            </AnimatePresence>
            {sendFailed && <p role="alert" className="text-[13px] text-(--danger)">{t("chats.plan.failed")}</p>}
            {/* Once they've answered: hearing about changes with the page closed. */}
            {mine && !isMaker && <PlanWatch id={id} planKey={key} signedIn={signedIn} />}
          </motion.section>
        )}

        {/* Finding a time: which work for each person, how many can make each, and (for its maker) picking one. */}
        {plan.times.length > 1 && (
          <motion.section {...enter(3)} className={cn(card, "gap-1 px-2 pb-2")} aria-labelledby="plan-times">
            <h2 id="plan-times" className={cn(heading, "px-2 pb-1")}>{t("chats.plan.whichTimes")}</h2>
            <ul className="flex flex-col">
              {plan.times.map((time, i) => {
                const can = people.filter((p) => p.answer.can.includes(i));
                const ticked = !!mine?.can.includes(i);
                const picked = plan.fixed === i;
                return (
                  <li key={i} className={cn("flex items-center gap-3 rounded-[16px] px-2 py-2", picked && "bg-foreground/[0.06]")} data-plan-time={i}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={ticked}
                      disabled={off}
                      onClick={() => void answer({ can: toggle(mine?.can ?? [], i) })}
                      className="flex min-w-0 flex-1 items-center gap-3 text-start"
                    >
                      <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center rounded-full transition-[background-color,box-shadow] duration-200", ticked ? "metal" : "shadow-[inset_0_0_0_1.5px_color-mix(in_oklab,var(--foreground)_30%,transparent)]")}>
                        {ticked && <Check size={14} strokeWidth={3} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-medium" suppressHydrationWarning>{shortDay(time.start, locale)}</span>
                        <span className="block truncate text-[13px] text-muted-foreground" suppressHydrationWarning>
                          {hoursWords(time, format)} · {t("chats.plan.canMake", { count: can.length })}
                        </span>
                      </span>
                      <Faces people={can} creator={wire.creator} />
                    </button>
                    {isMaker && !off && !picked && (
                      <button type="button" onClick={() => void save({ ...plan, fixed: i })} className="h-8 shrink-0 rounded-full bg-foreground/[0.07] px-3 text-[12.5px] font-semibold transition-colors hover:bg-foreground/[0.11]" data-plan-pick={i}>
                        {t("chats.plan.pick")}
                      </button>
                    )}
                    {picked && <Check size={18} strokeWidth={2.4} aria-hidden className="shrink-0" />}
                  </li>
                );
              })}
            </ul>
          </motion.section>
        )}

        {/* Things to bring: who's bringing what. */}
        {plan.bring.length > 0 && (
          <motion.section {...enter(4)} className={cn(card, "gap-1 px-2 pb-2")} aria-labelledby="plan-bring">
            <h2 id="plan-bring" className={cn(heading, "px-2 pb-1")}>{t("chats.plan.bringTitle")}</h2>
            <ul className="flex flex-col">
              {plan.bring.map((thing, i) => {
                const by = people.filter((p) => p.answer.bring.includes(i));
                const me2 = !!mine?.bring.includes(i);
                return (
                  <li key={i} className="flex min-h-12 items-center gap-3 px-2 py-1.5" data-plan-thing={i}>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-medium" dir="auto">{thing}</span>
                      {/* Who else is bringing it (this person's own part is the button beside it). */}
                      {by.some((p) => p.who !== me) && <span className="block truncate text-[13px] text-muted-foreground">{by.filter((p) => p.who !== me).map((p) => first(p.answer.name)).join(", ")}</span>}
                    </span>
                    {!off && <BringButton on={me2} onClick={() => void answer({ bring: toggle(mine?.bring ?? [], i) })} />}
                  </li>
                );
              })}
            </ul>
          </motion.section>
        )}

        {/* The questions its maker asked: this person's answer to each, and everyone else's under it. */}
        {asks.length > 0 && (
          <motion.section {...enter(4)} className={cn(card, "gap-4")} aria-labelledby="plan-asks">
            <h2 id="plan-asks" className={heading}>{t("chats.plan.questions")}</h2>
            {asks.map((q, i) => {
              const others = people.filter((p) => p.who !== me && p.answer.replies?.[i]?.trim());
              return (
                <div key={i} className="flex flex-col gap-2" data-plan-ask={i}>
                  <p className="text-[15px] leading-snug font-medium" dir="auto">{q}</p>
                  {!off && (
                    <ReplyField
                      value={mine?.replies?.[i] ?? ""}
                      label={`${q} ${t("chats.plan.yourReply")}`}
                      placeholder={t("chats.plan.yourReply")}
                      onSave={(text) => void answer({ replies: Array.from({ length: asks.length }, (_, j) => (j === i ? text : (mine?.replies?.[j] ?? ""))) })}
                    />
                  )}
                  {others.length > 0 && (
                    <ul className="flex flex-col gap-1.5">
                      {others.map((p) => (
                        <li key={p.who} className="flex items-start gap-2 text-[14px] leading-snug">
                          <Avatar name={p.answer.name} hue={p.who === wire.creator.id ? wire.creator.hue : hueOf(p.who)} size={22} />
                          <span className="min-w-0 pt-0.5 break-words" dir="auto">
                            <span className="font-semibold">{first(p.answer.name)}</span> {p.answer.replies![i]}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })}
          </motion.section>
        )}

        {/* Who has answered, by answer. A person changing their answer moves across to the new group, and the card takes its
            new height with what is under it sliding (AutoHeight), rather than everything jumping. */}
        <motion.section {...enter(5)} className={card} data-plan-people>
          <AutoHeight>
            <LayoutGroup id={`plan-people-${id}`}>
              <div className="flex flex-col gap-3">
                {answeredCount === 0 ? (
                  <motion.p key="nobody" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} className="text-[14.5px] leading-snug text-muted-foreground">
                    {t("chats.plan.nobody")}
                  </motion.p>
                ) : (
                  groups
                    .filter((g) => g.people.length > 0)
                    .map((g) => (
                      <motion.div key={g.value} layout={reduce ? false : "position"} transition={PEOPLE_MOVE} className="flex flex-col gap-2" data-plan-group={g.value}>
                        <motion.h2 initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.2 }} className="text-[13px] font-semibold text-muted-foreground">
                          {g.label} · {format.number(g.heads)}
                        </motion.h2>
                        <ul className="flex flex-wrap gap-1.5">
                          {g.people.map((p) => (
                            <motion.li
                              key={p.who}
                              layoutId={reduce ? undefined : `plan-person-${p.who}`}
                              layout={reduce ? false : "position"}
                              transition={PEOPLE_MOVE}
                              className="flex h-8 max-w-full items-center gap-1.5 rounded-full bg-foreground/[0.06] ps-1 pe-3 text-[13.5px] font-medium"
                            >
                              <Avatar name={p.answer.name} hue={p.who === wire.creator.id ? wire.creator.hue : hueOf(p.who)} size={24} />
                              <span className="truncate" dir="auto">{p.who === me ? t("common.you") : p.answer.name}</span>
                              {!!p.answer.plus && <span className="shrink-0 text-muted-foreground tabular-nums">+{format.number(p.answer.plus)}</span>}
                            </motion.li>
                          ))}
                        </ul>
                      </motion.div>
                    ))
                )}
              </div>
            </LayoutGroup>
          </AutoHeight>
        </motion.section>

        {/* Photos from the day, once the day has come (or once there are some). */}
        {(album.length > 0 || (!!at && openedAt >= at.start - 60 * 60_000)) && (
          <motion.div {...enter(6)} className="empty:hidden">
            <PlanPhotos
              id={id}
              planKey={key}
              photos={album}
              people={people}
              me={me}
              makerId={wire.creator.id}
              makerHue={wire.creator.hue}
              isMaker={isMaker}
              canAdd={(!!mine || isMaker) && !off}
              signedIn={signedIn}
              onChanged={live.refresh}
            />
          </motion.div>
        )}

        {/* What people paid, split, and who pays whom. */}
        <motion.div {...enter(6)} className="empty:hidden">
          <PlanCosts
            plan={{ ...plan, currency: plan.currency ?? deviceCurrency(browserRegion()) }}
            people={people}
            me={me}
            mine={mine}
            makerId={wire.creator.id}
            makerHue={wire.creator.hue}
            isMaker={isMaker}
            off={off}
            onAnswer={(change) => void answer(change)}
            onCurrency={(currency) => void save({ ...plan, currency })}
          />
        </motion.div>

        {isMaker && !off && (
          <motion.div {...enter(7)} className="grid grid-cols-2 gap-2 pt-1">
            <Button variant="glass" onClick={() => setEditing(true)} data-plan-edit>{t("chats.plan.edit")}</Button>
            <Button
              variant="danger"
              onClick={() =>
                setConfirm({
                  title: t("chats.plan.callOffTitle"),
                  body: t("chats.plan.callOffText"),
                  label: t("chats.plan.callOff"),
                  danger: true,
                  run: () => void callOffPlan(id, key, { title: plan.title, body: t("chats.plan.off") }).then(() => live.refresh()),
                })
              }
            >
              {t("chats.plan.callOff")}
            </Button>
          </motion.div>
        )}
      </main>
      {footer}
      <Sheet open={editing} onClose={() => setEditing(false)} title={t("chats.plan.edit")}>
        <PlanForm initial={plan} planRef={{ id, key }} submitLabel={t("common.save")} onSubmit={save} />
      </Sheet>
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}

// One answer to a plan's question: kept as typed, and sent when the field is left or Done is pressed (and only if it changed).
// A newer answer from elsewhere (this person on another device) shows when the field isn't being typed in.
function ReplyField({ value, label, placeholder, onSave }: { value: string; label: string; placeholder: string; onSave: (text: string) => void }) {
  const [text, setText] = useState(value);
  const [typing, setTyping] = useState(false);
  useEffect(() => {
    if (!typing) setText(value);
  }, [value, typing]);
  const save = () => {
    setTyping(false);
    const clean = text.trim().slice(0, 160);
    if (clean !== value.trim()) onSave(clean);
  };
  return (
    <input
      value={text}
      onChange={(e) => {
        setTyping(true);
        setText(e.target.value);
      }}
      onBlur={save}
      onKeyDown={(e) => {
        if (e.key === "Enter" && !e.nativeEvent.isComposing) {
          e.preventDefault();
          (e.target as HTMLInputElement).blur();
        }
      }}
      placeholder={placeholder}
      aria-label={label}
      maxLength={160}
      enterKeyHint="done"
      dir="auto"
      className="h-11 rounded-xl bg-foreground/[0.05] px-3.5 text-[15px] outline-none transition-shadow placeholder:text-muted-foreground focus:shadow-[0_0_0_2px_var(--ring)]"
      data-plan-reply
    />
  );
}

// "I'll bring" / "You": one size whichever it says (the wider of the two), the metal coming up under the words and the words
// trading places, so taking a thing on (or letting it go) doesn't change the row or jump the button.
function BringButton({ on, onClick }: { on: boolean; onClick: () => void }) {
  const { t } = useI18n();
  const face = "col-start-1 row-start-1 flex items-center justify-center gap-1.5 transition-[opacity,translate] duration-200 ease-out";
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={t("chats.plan.illBring")}
      onClick={onClick}
      className={cn("relative isolate grid h-9 shrink-0 overflow-hidden rounded-full bg-foreground/[0.07] px-3.5 text-[13.5px] font-semibold transition-[background-color,scale] active:scale-[0.96]", !on && "hover:bg-foreground/[0.11]")}
    >
      <span aria-hidden className={cn("metal absolute inset-0 -z-10 rounded-full transition-opacity duration-200", on ? "opacity-100" : "opacity-0")} />
      <span aria-hidden className={cn(face, "text-(--metal-text)", on ? "opacity-100" : "translate-y-1.5 opacity-0")}>
        <Check size={14} strokeWidth={2.6} />
        {t("common.you")}
      </span>
      <span aria-hidden className={cn(face, on ? "-translate-y-1.5 opacity-0" : "opacity-100")}>{t("chats.plan.illBring")}</span>
    </button>
  );
}

// The bar over the cover: back (in the app) and what goes at its other end.
function TopBar({ onBack, children }: { onBack?: () => void; children?: ReactNode }) {
  const { t } = useI18n();
  return (
    <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 px-3 pt-[calc(env(safe-area-inset-top)+12px)] md:px-7 md:pt-9">
      {onBack ? (
        <button type="button" onClick={onBack} aria-label={t("common.back")} className="grid size-10 place-items-center rounded-full bg-black/25 text-white backdrop-blur-md transition-[background-color,scale] hover:bg-black/35 active:scale-[0.94] rtl:-scale-x-100">
          <ArrowLeft size={20} strokeWidth={2} aria-hidden />
        </button>
      ) : (
        <span className="ps-2 text-[17px] font-bold tracking-[-0.02em] text-white [text-shadow:0_1px_10px_rgb(0_0_0/0.3)]">Parley</span>
      )}
      {children}
    </div>
  );
}

function Row({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-[12px] bg-foreground/[0.06] text-muted-foreground">{icon}</span>
      <div className="min-w-0 flex-1 pt-0.5">{children}</div>
    </div>
  );
}

// A few faces of the people who can make a time, overlapping.
function Faces({ people, creator }: { people: PlanPerson[]; creator: { id: string; hue: number } }) {
  if (people.length === 0) return null;
  return (
    <span aria-hidden className="flex shrink-0 -space-x-2 rtl:space-x-reverse">
      {people.slice(0, 3).map((p) => (
        <span key={p.who} className="rounded-full ring-2 ring-background">
          <Avatar name={p.answer.name} hue={p.who === creator.id ? creator.hue : hueOf(p.who)} size={24} />
        </span>
      ))}
    </span>
  );
}

// Add to calendar, made on this device: Google Calendar's page, or a calendar file for any other app. The plan's link
// isn't put in either (its key would go with it).
function CalendarChips({ plan, at, end, id }: { plan: PlanBody; at: number; end?: number; id: string }) {
  const { t } = useI18n();
  const event: CalendarEvent = { id: `plan-${id}`, title: plan.title, startsAt: at, endsAt: end ?? at + EVENT_LENGTH_MS, place: plan.place, details: plan.details, note: "" };
  const download = () => {
    const href = URL.createObjectURL(new Blob([icsFor(event)], { type: "text/calendar;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = href;
    a.download = icsName(plan.title);
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(href), 1000);
  };
  const chip = "glass inline-flex h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-3 text-[13.5px] font-semibold whitespace-nowrap transition-[background-color,scale] hover:bg-foreground/[0.065] active:scale-[0.97] [&>span]:truncate";
  return (
    <div className="flex gap-2">
      <a href={googleCalendarUrl(event)} target="_blank" rel="noopener noreferrer" className={chip} data-calendar-google>
        <CalendarDays size={15} aria-hidden className="shrink-0" /> <span>{t("thread.event.calendar.google")}</span>
      </a>
      <button type="button" onClick={download} className={chip} data-calendar-file>
        <Download size={15} aria-hidden className="shrink-0" /> <span>{t("thread.event.calendar.file")}</span>
      </button>
    </div>
  );
}

// Inside the app: the plan over the screen it was opened from (grow-overlay.tsx), growing out of its card in a chat on a phone.
export function PlanOverlay({ id, planKey, onClose, from }: { id: string; planKey: string; onClose: () => void; from?: () => HTMLElement | null }) {
  return (
    <GrowOverlay onClose={onClose} from={from}>
      <PlanView id={id} planKey={planKey} onBack={onClose} />
    </GrowOverlay>
  );
}



// A short burst of confetti falling from the top of the screen, once: thin paper pieces in the cover's light, turning as they
// fall. Drawn with the page's own motion, and gone after two seconds.
const CONFETTI = ["#ffffff", "#ffd66b", "#ff8fa3", "#8fd3ff", "#b8f28c", "#c9a7ff"];
function Confetti() {
  const [pieces] = useState(() =>
    Array.from({ length: 64 }, (_, i) => ({
      x: Math.random() * 100,
      drift: (Math.random() - 0.5) * 140,
      delay: Math.random() * 0.25,
      fall: 1.3 + Math.random() * 0.9,
      spin: (Math.random() < 0.5 ? -1 : 1) * (360 + Math.random() * 540),
      w: 6 + Math.random() * 5,
      h: 9 + Math.random() * 7,
      colour: CONFETTI[i % CONFETTI.length],
    })),
  );
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((p, i) => (
        <motion.span
          key={i}
          className="absolute top-0 block rounded-[2px]"
          style={{ left: `${p.x}%`, width: p.w, height: p.h, background: p.colour }}
          initial={{ y: -24, x: 0, rotate: 0, rotateX: 0, opacity: 1 }}
          animate={{ y: "105vh", x: p.drift, rotate: p.spin, rotateX: p.spin * 1.5, opacity: [1, 1, 0] }}
          transition={{ duration: p.fall, delay: p.delay, ease: [0.2, 0.6, 0.4, 1], opacity: { times: [0, 0.8, 1], duration: p.fall, delay: p.delay } }}
        />
      ))}
    </div>
  );
}
