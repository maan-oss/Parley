"use client";

import { useAppMaybe } from "./provider";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { lazyPart } from "./lazy";
import { ArrowUpRight, Ban, CalendarClock, CalendarDays, CalendarOff, CalendarPlus, Check, CircleCheck, CircleHelp, CircleX, Copy, Download, Ellipsis, Link2, MapPin, Megaphone, MessageCircleQuestion, Pencil, Share, ShoppingBasket, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { PLAN_NEWS_CHARS, PLAN_NEWS_MAX, PLAN_GOING_MAX, PLAN_NOTE_CHARS, PLAN_PLUS_MAX, headsOf, keepGuestName, keptGuestName, newPlanKey, placeMapsUrl, planLink, planOwnPhotos, planTime, type PlanAnswer, type PlanBody, type PlanChoice, type PlanLink, type PlanNews } from "@/lib/plans";
import { deviceCurrency } from "@/lib/money";
import { browserRegion } from "@/lib/region";
import { EVENT_LENGTH_MS, googleCalendarUrl, icsFor, icsName, type CalendarEvent } from "@/lib/events";
import { phoneMapsLink } from "@/lib/google-maps";
import { OPENS, inviteStyle, tuneOf } from "@/lib/invite-scenes";
import { InviteCountdown, InviteScene, InviteSeal, InviteWords, MusicBars, useInviteMusic, waxOf, type Tosses } from "./invite-scene";
import { useI18n } from "./i18n";
import { ActionMenu, Avatar, Button, ConfirmSheet, Empty, Sheet, Unfold, useReduceMotion, type MenuItem } from "./ui";
import { copyText } from "./call-link-store";
import { CLUSTER_MAX, PlanCover, PlanFace, TileHead, clusterLayout, coverStyle, coverTint, Stepper, hoursWords, hueOf, shortDay, theirTimeWords, inkClass, planFontClass, titleSize, usePlanPhoto, whenWords } from "./plan-parts";
import { callOffPlan, changePlan, dropAnswer, letIn, makePlan, placeShots, removePhoto, sendAnswer, planSong } from "./plan-api";
import { PlaceGlyph, PlaceMap } from "./plan-place";
import type { PlanShots } from "./plan-form";
import { usePlan, type PlanPerson } from "./plan-live";
import { PlanCosts } from "./plan-costs";
import { PlanGift } from "./plan-gift";
import { PlanWatch } from "./plan-news";
import { PlanPhotos } from "./plan-photos";
import { GrowOverlay } from "./grow-overlay";

// On the plan's day: who is on their way, on the live map (loaded only then).
const PlanOnTheWay = lazyPart(() => import("./plan-way").then((m) => m.PlanOnTheWay));
// From four hours before a plan starts until an hour after it ends.
function onTheDay(at: { start: number; end?: number }): boolean {
  const now = Date.now();
  return now >= at.start - 4 * 3_600_000 && now <= (at.end ?? at.start + 3 * 3_600_000) + 3_600_000;
}

// A plan's page: its cover with the name, when and where, the question (Going, Maybe, Can't go), the times to choose between
// while it's finding one, the things to bring, and who has answered. Anyone with the link sees the same page, signed in or
// not; its maker also changes it, picks the time and can call it off. It stays up to date while it's open (plan-live.ts).
// Shown on its own address (app/plan/[id]) and, inside the app, over the screen it was opened from (PlanOverlay).

const PlanForm = lazyPart(() => import("./plan-form").then((m) => m.PlanForm));

const first = (name: string) => name.trim().split(/\s+/)[0] ?? name;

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
  "--glass": "rgb(0 0 0 / 0.2)",
  "--glass-strong": "rgb(0 0 0 / 0.26)",
  "--page-glass": "rgb(0 0 0 / 0.2)",
  "--page-glass-strong": "rgb(0 0 0 / 0.26)",
  "--glass-line": "rgb(255 255 255 / 0.11)",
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

export function PlanView({ id, planKey, onBack, footer, chatId }: { id: string; planKey: string | null | undefined; onBack?: () => void; footer?: ReactNode; chatId?: string }) {
  const { t, locale, format } = useI18n();
  const live = usePlan(id, planKey);
  const reduce = useReduceMotion();
  const [guestName, setGuestName] = useState("");
  const [sendFailed, setSendFailed] = useState(false);
  const [editing, setEditing] = useState(false);
  const [duplicating, setDuplicating] = useState(false);
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  const [burst, setBurst] = useState(0);
  // The reply being given (the sheet it's given in), the menus at the top, and the host's and the guests' sheets.
  const [replying, setReplying] = useState<PlanChoice | null>(null);
  const [menu, setMenu] = useState<null | { kind: "calendar" | "more" | "maps"; x: number; y: number }>(null);
  const [noting, setNoting] = useState(false);
  const [inviting, setInviting] = useState(false);
  const [listing, setListing] = useState(false);
  // When the page was opened: whether the plan's day has come (its photos show from then).
  const [openedAt] = useState(() => Date.now());
  useEffect(() => setGuestName(keptGuestName()), []);
  // Only what is there when the plan first shows rises in. A part that comes later (the questions, the day's photos, once
  // their part of the plan has been read) is simply there: starting it hidden left it hidden when its animation never ran.
  const [entering, setEntering] = useState(true);
  const ready = live.status === "ready";
  const own = usePlanPhoto(id, planKey, ready ? live.plan.photo : undefined);
  // Its host's own photo, when the plan carries it.
  const account = useAppMaybe()?.state;
  const face = usePlanPhoto(id, planKey, ready ? live.plan.hostPhoto : undefined, true);
  // The small map of where it is, when its maker's app drew one.
  const placeMap = usePlanPhoto(id, planKey, ready ? live.plan.where?.map : undefined);
  useSheetTint(ready ? (live.plan.photo && own.tint) || coverTint(live.plan.cover) : null);
  // An invite that moves (lib/invite-scenes.ts) comes sealed, the first time it is seen on this device: null until it is opened,
  // when it was opened, or 0 for one opened before (and for someone who asked for less motion: it is simply there).
  const scene = ready && !live.wire.cancelled ? inviteStyle(live.plan) : null;
  const [unsealed, setUnsealed] = useState<number | null | undefined>(undefined);
  // The seal stays until it has finished opening (it goes of itself), so whether there was one is kept apart from when it was opened.
  const [sealed, setSealed] = useState(false);
  if (unsealed === null && !sealed) setSealed(true);
  if (ready && unsealed === undefined) setUnsealed(!scene || scene.open === "none" || reduce || wasOpened(id) ? 0 : null);
  const song = ready ? live.plan.song?.id : undefined;
  const music = useInviteMusic(ready && !live.wire.cancelled ? tuneOf(live.plan) : null, () => (song && planKey ? planSong(id, planKey, song) : Promise.resolve(null)));
  const tune = music.has;
  // Handfuls thrown by a tap on the picture itself, where there is nothing else to press.
  const tosses = useRef<Tosses>([]);
  // The words come once it is most of the way open.
  const [shown, setShown] = useState(false);
  useEffect(() => {
    if (unsealed === undefined || unsealed === null) return;
    const wait = unsealed && scene ? OPENS[scene.open] * 620 : 0;
    const id = window.setTimeout(() => setShown(true), wait);
    return () => window.clearTimeout(id);
    // (How it opens is settled with the plan.)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unsealed]);
  useEffect(() => {
    if (!shown) return;
    const id = window.setTimeout(() => setEntering(false), 1500);
    return () => window.clearTimeout(id);
  }, [shown]);

  // The picture behind the page grows softer as the page goes up over it.
  const page = useRef<HTMLDivElement>(null);
  const soft = useRef<HTMLDivElement>(null);
  const open = live.status === "ready";
  useEffect(() => {
    if (!open) return;
    let el: HTMLElement | null = page.current;
    while (el && !/auto|scroll/.test(getComputedStyle(el).overflowY)) el = el.parentElement;
    const on: HTMLElement | Window = el && el !== document.documentElement && el !== document.body ? el : window;
    const read = () => {
      if (soft.current) soft.current.style.opacity = String(Math.min(0.8, (on instanceof Window ? window.scrollY : on.scrollTop) / 460));
    };
    read();
    on.addEventListener("scroll", read, { passive: true });
    return () => on.removeEventListener("scroll", read);
  }, [open]);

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
          <div className="skeleton-bar h-24 rounded-[22px] glass-tile" />
          <div className="skeleton-bar h-32 rounded-[22px] glass-tile" />
        </div>
        {live.status === "error" && (
          <div className="mx-auto mt-4 flex flex-col items-center gap-2">
            <Button variant="glass" onClick={live.refresh}>{t("common.tryAgain")}</Button>
          </div>
        )}
      </div>
    );
  }

  const { wire, plan, me } = live;
  // Someone waiting to be let in counts nowhere yet.
  const people = live.people.filter((p) => !p.waiting || p.who === me);
  const key = planKey!;
  const signedIn = !!wire.me;
  const isMaker = signedIn && wire.me!.id === wire.creator.id;
  const off = wire.cancelled;
  const mine = people.find((p) => p.who === me)?.answer ?? null;
  const name = signedIn ? wire.me!.name : guestName.trim();
  const at = planTime(plan);
  const link = typeof window === "undefined" ? "" : planLink(window.location.origin, id, key);

  // This person's answer changed: shown at once, then sent. Someone not signed in has given their name with their reply
  // (`as`); until they have, there is nothing to put an answer under, and the reply sheet opens to ask.
  const answer = async (change: Partial<PlanAnswer>, as?: string) => {
    if (off) return;
    const who = (as ?? name).trim();
    if (!who) {
      setReplying(mine?.choice ?? "yes");
      return;
    }
    setSendFailed(false);
    if (!signedIn) {
      keepGuestName(who);
      setGuestName(who);
    }
    // Everything of the answer so far is kept (what they paid, their replies, how many they bring), with the change over it.
    const next: PlanAnswer = { choice: null, can: [], bring: [], ...mine, name: who, ...change };
    if (next.payTo === undefined) delete next.payTo;
    if (!next.note) delete next.note;
    // Going, as Apple Invites cheers a yes: a moment of confetti (none with reduced motion).
    if (next.choice === "yes" && mine?.choice !== "yes" && !reduce && (isMaker || !wire.approve)) setBurst((n) => n + 1);
    const ok = await live.submit(me, next, async (a) => (await sendAnswer(id, key, a, signedIn)).ok);
    if (!ok) setSendFailed(true);
  };
  const toggle = (list: number[], i: number) => (list.includes(i) ? list.filter((x) => x !== i) : [...list, i].sort((a, b) => a - b));

  // Its maker's change. A new time (one picked, or moved) is told to everyone who asked to hear, in the maker's words.
  const save = async (picked: PlanBody, shots: PlanShots = {}) => {
    let next = picked;
    if (Object.keys(shots).length) {
      const named = await placeShots(id, key, next, shots);
      if (!named) return false;
      next = named;
    }
    const was = planTime(plan);
    const now = planTime(next);
    const moved = !!now && (!was || was.start !== now.start || was.end !== now.end);
    const note = moved ? { title: next.title, body: t("chats.plan.noteTime", { when: whenWords(now, locale, format) }) } : undefined;
    const res = await changePlan(id, key, next, note);
    if (!res.ok) return false;
    // A picture of the plan's own given up (its background changed, a link taken out) goes from the plan's photos too.
    const kept = planOwnPhotos(next);
    for (const was of planOwnPhotos(plan)) if (!kept.has(was)) void removePhoto(id, was, true);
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
    await copyText(link);
  };

  const enter = (i: number) =>
    reduce || !entering
      ? {}
      : { initial: { opacity: 0, transform: "translateY(12px)" }, animate: { opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }, transition: { type: "spring" as const, stiffness: 380, damping: 34, delay: 0.04 * i } };

  const choices: { value: PlanChoice; label: string }[] = [
    { value: "yes", label: t("thread.event.going") },
    { value: "no", label: t("thread.event.cantGo") },
    { value: "maybe", label: t("thread.event.maybe") },
  ];
  const groups = choices.map((c) => {
    const them = people.filter((p) => p.answer.choice === c.value && !p.waiting);
    return { ...c, people: them, heads: them.reduce((n, p) => n + headsOf(p.answer), 0) };
  });
  // On a plan that approves its guests: who is waiting for its maker, and whether that is this person.
  const waiting = live.people.filter((p) => p.waiting && p.answer.choice && p.answer.choice !== "no" && p.who !== me);
  const imWaiting = people.some((p) => p.who === me && p.waiting && p.answer.choice !== null && p.answer.choice !== "no");
  const answeredCount = groups.reduce((n, g) => n + g.people.length, 0);
  // Spots: everyone going counts, with whoever they bring. Full, Going is closed to anyone not going already.
  const goingHeads = groups[0].heads;
  // (A plan whose maker set no limit still holds PLAN_GOING_MAX; the spots left are said once its maker set one, or few are.)
  const left = (plan.spots ?? PLAN_GOING_MAX) - goingHeads;
  const full = left <= 0;
  const saysLeft = !!plan.spots || left <= 10;
  const myHeads = mine ? headsOf(mine) : 1;
  const imGoing = mine?.choice === "yes";
  // The most this person can make it (themselves and others): the plan's own limit, and the spots there are for them.
  const headsMax = 1 + Math.min(PLAN_PLUS_MAX, Math.max(0, left + (imGoing ? myHeads : 0) - 1));
  const asks = plan.asks ?? [];
  const theirs = at ? theirTimeWords(plan, at.start, locale) : null;
  // Its own photo for the background, when its maker gave it one; it isn't one of the day's photos.
  const ownPhotos = planOwnPhotos(plan);
  const album = wire.photos.filter((p) => !ownPhotos.has(p.id));
  // The colour the page takes from its background (a cover's own, or its maker's photo's), and that colour's pale and deep sides.
  const tint = (plan.photo && own.tint) || coverTint(plan.cover);
  const look = { ...INVITE_LOOK, "--plan-tint": tint, "--plan-accent": `color-mix(in oklab, ${tint} 32%, white)`, "--plan-deep": `color-mix(in oklab, ${tint} 52%, black)` } as CSSProperties;
  const tile = "plan-glass flex flex-col rounded-[28px]";
  const label = "text-center text-[15px] font-semibold text-(--plan-accent)";
  // A guest's own photo, where this account sees it already (yourself, or someone you talk to); anyone else keeps their initials.
  const faceOf = (who: string) => (who === wire.creator.id ? face.url : null) || (account && who === account.me.id ? account.me.photo : account?.users[who]?.photo) || null;
  const hueFor = (p: PlanPerson) => (p.who === wire.creator.id ? wire.creator.hue : hueOf(p.who));
  // Who's coming, the host first: the faces gathered in the guests tile, and the latest thing one of them said.
  const coming = [...groups[0].people, ...groups[2].people].sort((a, b) => Number(b.who === wire.creator.id) - Number(a.who === wire.creator.id));
  const said = [...people].reverse().find((p) => p.answer.note && p.answer.choice);
  const counts = groups.filter((g) => g.people.length > 0);
  const news = [...(plan.news ?? [])].slice(-3).reverse();
  const event: CalendarEvent | null = at ? { id: `plan-${id}`, title: plan.title, startsAt: at.start, endsAt: at.end ?? at.start + EVENT_LENGTH_MS, place: plan.place, details: plan.details, note: "" } : null;
  // Open in Maps: an Android phone asks which of its maps apps itself; an iPhone or a Mac has Apple's as well as Google's, so the
  // button asks there; anywhere else it is Google Maps.
  const mapsUrl = placeMapsUrl(plan) ?? "#";
  const spot = plan.where && plan.where.lat !== undefined && plan.where.lon !== undefined ? { lat: plan.where.lat, lng: plan.where.lon } : null;
  const toMaps = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const phone = spot && phoneMapsLink(spot, plan.where?.name);
    if (phone) {
      e.preventDefault();
      window.location.href = phone;
    } else if (/iPhone|iPad|Macintosh/.test(navigator.userAgent)) {
      e.preventDefault();
      setMenu({ kind: "maps", x: Math.max(8, Math.min(e.clientX || innerWidth / 2, innerWidth - 8) - 120), y: e.clientY || e.currentTarget.getBoundingClientRect().bottom });
    }
  };
  const menuItems: MenuItem[] =
    menu?.kind === "maps"
      ? [
          { key: "apple", label: "Apple Maps", icon: MapPin, onSelect: () => void window.open(`https://maps.apple.com/?q=${encodeURIComponent(plan.where?.name ?? plan.place ?? "")}${spot ? `&ll=${spot.lat},${spot.lng}` : ""}`, "_blank", "noopener,noreferrer") },
          { key: "google", label: "Google Maps", icon: MapPin, onSelect: () => void window.open(mapsUrl, "_blank", "noopener,noreferrer") },
        ]
    : menu?.kind === "calendar" && event
      ? [
          { key: "google", label: t("thread.event.calendar.google"), icon: CalendarDays, onSelect: () => window.open(googleCalendarUrl(event), "_blank", "noopener,noreferrer") },
          {
            key: "file",
            label: t("thread.event.calendar.file"),
            icon: Download,
            onSelect: () => {
              const href = URL.createObjectURL(new Blob([icsFor(event)], { type: "text/calendar;charset=utf-8" }));
              const a = document.createElement("a");
              a.href = href;
              a.download = icsName(plan.title);
              a.click();
              window.setTimeout(() => URL.revokeObjectURL(href), 1000);
            },
          },
        ]
      : [
          ...(off ? [] : [{ key: "share", label: t("chats.plan.shareLink"), icon: Share, onSelect: () => void share() }]),
          { key: "copy", label: t("chats.plan.copyLink"), icon: Link2, onSelect: () => void copyText(link) },
          ...(isMaker && !off
            ? [
                { key: "edit", label: t("chats.plan.edit"), icon: Pencil, onSelect: () => setEditing(true) },
                { key: "duplicate", label: t("chats.plan.duplicate"), icon: Copy, onSelect: () => setDuplicating(true) },
                {
                  key: "off",
                  label: t("chats.plan.callOff"),
                  icon: Ban,
                  danger: true,
                  onSelect: () =>
                    setConfirm({
                      title: t("chats.plan.callOffTitle"),
                      body: t("chats.plan.callOffText"),
                      label: t("chats.plan.callOff"),
                      danger: true,
                      run: () => void callOffPlan(id, key, { title: plan.title, body: t("chats.plan.off") }).then(() => live.refresh()),
                    }),
                },
              ]
            : []),
          // A plan that's off can still be started again as a new one.
          ...(isMaker && off ? [{ key: "duplicate", label: t("chats.plan.duplicate"), icon: Copy, onSelect: () => setDuplicating(true) }] : []),
        ];
  const openMenu = (kind: "calendar" | "more") => (e: React.MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setMenu({ kind, x: r.right, y: r.bottom + 6 });
  };
  const onTop = "grid h-11 w-[46px] place-items-center text-white transition-[background-color,scale] hover:bg-white/10 active:scale-[0.92]";

  return (
    // As Apple Invites lays an invitation out, whatever the app's theme: the picture full and tall at the top, melting into
    // the colour the page takes from it; the name large in the middle, when and where under it; the reply as one capsule of
    // three (for its maker: Send a note and Invite guests); then tiles, each with its words in the middle.
    <div ref={page} className="invite-page relative isolate flex min-h-dvh flex-col text-foreground" style={look} data-plan-view={id} onClick={(e) => { if (scene && scene.fx !== "none" && unsealed !== null && !reduce && !(e.target as Element).closest("button,a,input,textarea,[role],.glass,.plan-glass,.glass-tile,[data-sheet-panel]")) tosses.current.push({ x: e.clientX, y: e.clientY, now: performance.now() }); }}>
      {/* What the page's glass is over: on a phone the picture itself, sharp and filling the screen, staying where it is as the page
          goes up over it and growing softer and deeper as it does; on a computer, that softer picture round the page's own. */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-(--plan-tint)">
        <div className="absolute inset-0 md:hidden" style={coverStyle(plan.cover, own.url)} />
        <div ref={soft} className="absolute inset-0 opacity-0 md:opacity-100!">
          <div className="absolute inset-0 bg-(--plan-tint)" />
          <div className="absolute inset-[-12%] scale-110 opacity-60 blur-[48px] saturate-150" style={coverStyle(plan.cover, own.url)} />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent,color-mix(in_oklab,var(--plan-tint)_40%,transparent)_40%,color-mix(in_oklab,var(--plan-deep)_88%,transparent))]" />
        </div>
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgb(0_0_0/0.16),transparent_16%,rgb(0_0_0/0.1)_40%,color-mix(in_oklab,var(--plan-deep)_55%,transparent))]" />
      </div>
      {scene && <div className="pointer-events-none fixed inset-0 -z-10">
        <InviteScene look={scene} cover={plan.cover} photo={own.url} openedAt={unsealed ?? null} still={reduce} tosses={tosses} />
        <div className={cn("absolute inset-x-0 bottom-0 h-[82%] bg-[linear-gradient(180deg,transparent,color-mix(in_oklab,var(--plan-deep)_30%,transparent)_14%,color-mix(in_oklab,var(--plan-deep)_60%,transparent)_30%,color-mix(in_oklab,var(--plan-deep)_76%,transparent)_52%,color-mix(in_oklab,var(--plan-deep)_86%,transparent))] transition-opacity duration-700", !shown && "opacity-0")} />
        {/* And for the keys at the top, over a bright picture as over the night. */}
        <div className={cn("absolute inset-x-0 top-0 h-32 bg-[linear-gradient(180deg,rgb(0_0_0/0.4),transparent)] transition-opacity duration-700", !shown && "opacity-0")} />
      </div>}
      {scene && (sealed || unsealed === null) && (
        <InviteSeal
          look={scene}
          hello={plan.hello}
          wax={waxOf(plan.wax, wire.creator.name)}
          font={plan.font}
          name={first(wire.creator.name)}
          hue={wire.creator.hue}
          photo={face.url}
          onOpen={() => {
            keepOpened(id);
            music.play();
            setUnsealed(performance.now());
          }}
        />
      )}
      {burst > 0 && <Confetti key={burst} />}
      {shown && <>
      <div className="relative mx-auto grid w-full max-w-[560px] md:px-4 md:pt-6">
        <PlanCover cover={plan.cover} photo={own.url} className={cn("min-h-[440px] [grid-area:1/1] max-md:opacity-0 md:min-h-[400px] md:rounded-[28px]", off && "md:opacity-85", scene && "min-h-[min(560px,64dvh)] opacity-0 md:min-h-[min(560px,64dvh)]")}>
          <span />
        </PlanCover>
        {/* A soft shade behind the words alone, with no edge to it, so they read on a bright picture as on a dark one. */}
        <motion.div {...enter(0)} className="relative z-0 flex flex-col self-end pt-[84px] [grid-area:1/1] items-center gap-[5px] px-6 pb-3.5 text-center text-white [text-shadow:0_1px_2px_rgb(0_0_0/0.3),0_2px_22px_rgb(0_0_0/0.45)] md:px-10">
          {!scene && <span aria-hidden className="pointer-events-none absolute inset-x-[-5%] top-[30px] -bottom-[52px] -z-10 bg-[radial-gradient(closest-side,rgb(0_0_0/0.46),rgb(0_0_0/0.3)_45%,transparent)]" />}
          <h1 className={cn("pb-[5px] leading-[1.08]", titleSize(plan.title), " text-balance break-words", planFontClass(plan.font), !unsealed && inkClass(plan.ink), off && "line-through decoration-2 opacity-80")} dir="auto">
            {scene && unsealed ? <InviteWords text={plan.title} go ink={inkClass(plan.ink)} /> : plan.title}
          </h1>
          <span className="text-[16px] leading-snug opacity-95" suppressHydrationWarning>
            {at ? whenWords(at, locale, format) : t("chats.plan.finding")}
          </span>
          {plan.place?.trim() && <span className="line-clamp-2 text-[16px] leading-snug opacity-95" dir="auto">{plan.place}</span>}
          {scene && at && plan.count !== false && at.start > openedAt && <InviteCountdown to={at.start} className="mt-3" />}
        </motion.div>
        <TopBar onBack={onBack}>
          {/* Add to a calendar, and everything else (share it, copy its link; for its maker, change it or call it off). */}
          <div className="flex h-11 items-center overflow-hidden rounded-full plan-glass">
            {tune && (
              <button type="button" onClick={() => (music.on ? music.stop() : music.play())} aria-label={t("status.music.title")} aria-pressed={music.on} className={onTop} data-plan-music>
                <MusicBars on={music.on} />
              </button>
            )}
            {event && !off && (
              <button type="button" onClick={openMenu("calendar")} aria-label={t("thread.event.calendar.action")} aria-haspopup="menu" className={onTop} data-plan-calendar>
                <CalendarPlus size={19} strokeWidth={1.9} aria-hidden />
              </button>
            )}
            <button type="button" onClick={openMenu("more")} aria-label={t("common.more")} aria-haspopup="menu" className={onTop} data-plan-more>
              <Ellipsis size={23} strokeWidth={2} aria-hidden />
            </button>
          </div>
        </TopBar>
      </div>

      <main className="mx-auto flex w-full max-w-[560px] flex-col gap-3 px-4 pt-3 pb-10">
        {off && (
          <motion.div {...enter(1)} role="status" className={cn(tile, "items-center px-4 py-[18px] text-center")} data-plan-off>
            <CalendarOff size={22} strokeWidth={1.8} aria-hidden className="mb-1.5 text-(--plan-accent)" />
            <p className="text-[17px] leading-snug font-semibold tracking-[-0.01em]" dir="auto">{isMaker ? t("chats.plan.offYou") : t("chats.plan.offBy", { name: first(wire.creator.name) })}</p>
            {/* Its maker can start it again as a new plan, everything kept but the time. */}
            {isMaker && (
              <button type="button" onClick={() => setDuplicating(true)} className="mt-3 flex h-[42px] items-center gap-2 rounded-full glass-tile px-5 text-[15px] font-semibold transition-[background-color,scale] active:scale-[0.96]" data-plan-again>
                <Copy size={16} strokeWidth={2} aria-hidden />
                {t("chats.plan.duplicate")}
              </button>
            )}
          </motion.div>
        )}

        {/* The reply: one capsule of three. Its maker has Send a note and Invite guests in its place. */}
        {!off && isMaker && (
          <motion.div {...enter(1)} className="grid grid-cols-2 gap-2.5">
            <button type="button" onClick={() => setNoting(true)} className="plan-glass flex h-[68px] flex-col items-center justify-center gap-[3px] rounded-full transition-[scale] active:scale-[0.97]" data-plan-news-open>
              <Megaphone size={19} strokeWidth={1.9} aria-hidden className="text-(--plan-accent)" />
              <span className="truncate text-[15px] font-semibold">{t("chats.plan.sendNote")}</span>
            </button>
            <button type="button" onClick={() => setInviting(true)} className="plan-glass flex h-[68px] flex-col items-center justify-center gap-[3px] rounded-full transition-[scale] active:scale-[0.97]" data-plan-invite>
              <Share size={19} strokeWidth={1.9} aria-hidden className="text-(--plan-accent)" />
              <span className="truncate text-[15px] font-semibold">{t("chats.plan.inviteGuests")}</span>
            </button>
          </motion.div>
        )}
        {/* People waiting to be let in: said here, where its maker looks first, and opened as the guest list. */}
        {!off && isMaker && waiting.length > 0 && (
          <button type="button" onClick={() => setListing(true)} className="plan-glass flex min-h-[60px] items-center gap-3 rounded-full py-2 ps-3 pe-5 text-start transition-[scale] active:scale-[0.98]" data-plan-waiting-open>
            <span className="flex shrink-0 -space-x-2.5 rtl:space-x-reverse" aria-hidden>
              {waiting.slice(0, 3).map((p) => (
                <PlanFace key={p.who} name={p.answer.name} hue={hueFor(p)} photo={null} size={36} />
              ))}
            </span>
            <span className="min-w-0 flex-1 truncate text-[15px] font-semibold">{t("chats.requests.reviewGroup")}</span>
            <span className="shrink-0 text-[15px] font-semibold tabular-nums text-(--plan-accent)">{format.number(waiting.length)}</span>
          </button>
        )}
        {!off && !isMaker && (
          <motion.div {...enter(1)} className="flex flex-col items-center gap-2">
            <div role="radiogroup" aria-label={t("chats.plan.question")} className="plan-glass flex h-[68px] w-full items-center rounded-full p-[5px]">
              {choices.map((c, i) => {
                const on = mine?.choice === c.value;
                const shut = c.value === "yes" && full && !imGoing;
                const Icon = c.value === "yes" ? CircleCheck : c.value === "no" ? CircleX : CircleHelp;
                const ink = c.value === "yes" ? "text-[#1f9d49]" : c.value === "no" ? "text-[#d5443c]" : "text-[#b47a0c]";
                // A fine line between two that aren't chosen, as a segmented control has.
                const line = i > 0 && !on && mine?.choice !== choices[i - 1].value;
                return (
                  <button
                    key={c.value}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    data-plan-choice={c.value}
                    disabled={shut}
                    onClick={() => setReplying(c.value)}
                    className={cn(
                      "relative flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-[3px] rounded-full text-[15px] font-semibold transition-[background-color,scale] active:scale-[0.96] disabled:opacity-45",
                      on ? cn("bg-[#f6f4ee]", ink) : "text-white",
                      line && "before:absolute before:start-0 before:top-1/2 before:h-[30px] before:w-px before:-translate-y-1/2 before:bg-white/14",
                    )}
                  >
                    <Icon size={19} strokeWidth={1.9} aria-hidden className={on ? "" : "opacity-90"} />
                    <span className="max-w-full truncate px-1">{shut ? t("chats.plan.full") : c.label}</span>
                  </button>
                );
              })}
            </div>
            {imWaiting && (
              <p role="status" className="text-center text-[13.5px] font-medium" data-plan-waiting>
                {t("errors.calls.waitApproval")}
              </p>
            )}
            {saysLeft && !imWaiting && (
              <span className="text-[13px] tabular-nums opacity-80" data-plan-spots>
                {full ? t("chats.plan.full") : t("chats.plan.spotsLeft", { count: left })}
              </span>
            )}
            {sendFailed && <p role="alert" className="text-center text-[13px]">{t("chats.plan.failed")}</p>}
          </motion.div>
        )}
        {at && !off && theirs && (
          <p className="px-1 text-center text-[12px] text-muted-foreground" suppressHydrationWarning>
            {t("thread.event.theirTime", { time: theirs.time, place: theirs.place, name: first(wire.creator.name) })}
          </p>
        )}

        {/* Finding a time: which work for each person, how many can make each, and (for its maker) picking one. */}
        {plan.times.length > 1 && !off && (
          <motion.section {...enter(2)} className={cn(tile, "gap-1 px-2 pt-4 pb-2")} aria-labelledby="plan-times">
            <TileHead id="plan-times" icon={CalendarClock} className="px-3 pb-1.5">{t("chats.plan.whichTimes")}</TileHead>
            <ul className="flex flex-col">
              {plan.times.map((time, i) => {
                const can = people.filter((p) => p.answer.can.includes(i));
                const ticked = !!mine?.can.includes(i);
                const picked = plan.fixed === i;
                return (
                  <li key={i} className={cn("flex items-center gap-3 rounded-[18px] px-2 py-2", picked && "bg-white/10")} data-plan-time={i}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={ticked}
                      disabled={off}
                      onClick={() => void answer({ can: toggle(mine?.can ?? [], i) })}
                      className="flex min-w-0 flex-1 items-center gap-3 text-start"
                    >
                      <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center rounded-full transition-[background-color,box-shadow] duration-200", ticked ? "metal" : "shadow-[inset_0_0_0_1.5px_rgb(255_255_255/0.4)]")}>
                        {ticked && <Check size={14} strokeWidth={3} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] font-medium" suppressHydrationWarning>{shortDay(time.start, locale)}</span>
                        <span className="block truncate text-[13px] text-muted-foreground" suppressHydrationWarning>
                          {hoursWords(time, format)} · {t("chats.plan.canMake", { count: can.length })}
                        </span>
                      </span>
                    </button>
                    {isMaker && !off && !picked && (
                      <button type="button" onClick={() => void save({ ...plan, fixed: i })} className="h-8 shrink-0 rounded-full bg-white/16 px-3.5 text-[12px] font-semibold transition-colors hover:bg-white/22" data-plan-pick={i}>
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

        {/* Who's hosting, what it's about, and what the host has told everyone since. */}
        <motion.section {...enter(2)} className={cn(tile, "items-center gap-1.5 px-5 py-[18px] text-center")} data-plan-host>
          <PlanFace name={wire.creator.name} hue={wire.creator.hue} photo={face.url} size={44} />
          <h2 className="pt-0.5 text-[16px] leading-snug font-semibold" dir="auto">{t("chats.plan.hostedBy", { name: wire.creator.name })}</h2>
          {plan.details && <p className="text-[16px] leading-[1.4] whitespace-pre-wrap" dir="auto">{plan.details}</p>}
          {news.map((n) => (
            <div key={n.at} className="flex flex-col items-center gap-0.5 pt-1" data-plan-news>
              <span aria-hidden className="my-2 h-px w-9 bg-white/22" />
              <p className="text-[15px] leading-snug whitespace-pre-wrap" dir="auto">{n.text}</p>
              <span className="flex items-center gap-1.5 text-[12px] text-muted-foreground" suppressHydrationWarning>
                {whenWords({ start: n.at }, locale, format)}
                {isMaker && !off && (
                  <button type="button" onClick={() => void removeNews(n.at)} aria-label={t("common.delete")} className="grid size-6 place-items-center rounded-full hover:bg-white/10">
                    <X size={12} strokeWidth={2.4} aria-hidden />
                  </button>
                )}
              </span>
            </div>
          ))}
        </motion.section>

        {/* Who's coming: how many of each, their faces together, and the latest thing one of them said. It opens the list. */}
        <motion.section {...enter(3)} data-plan-people>
          <button type="button" disabled={answeredCount === 0} onClick={() => setListing(true)} className={cn(tile, "w-full items-center gap-2.5 px-5 py-[18px] text-center transition-[scale] enabled:active:scale-[0.99]")}>
            {counts.length === 0 ? (
              <span className="text-[15px] leading-snug text-muted-foreground">{t("chats.plan.nobody")}</span>
            ) : (
              <span className={label} data-plan-counts>
                {counts.map((g, i) => (
                  <span key={g.value} data-plan-count={g.value}>
                    {i > 0 && <span aria-hidden className="px-2 opacity-70">•</span>}
                    {format.number(g.heads)} {g.label}
                  </span>
                ))}
              </span>
            )}
            {coming.length > 0 && <FaceCluster faces={coming.map((p) => ({ who: p.who, name: p.answer.name, hue: hueFor(p), photo: faceOf(p.who) }))} />}
            {said && !off && (
              <span className="flex max-w-full flex-col items-center">
                <span className="line-clamp-2 text-[15px] leading-snug [overflow-wrap:anywhere]" dir="auto">{said.answer.note}</span>
                <span className="text-[13px] text-muted-foreground" dir="auto">{said.who === me ? t("common.you") : said.answer.name}</span>
              </span>
            )}
          </button>
        </motion.section>

        {/* Cards and gifts: an envelope sent from here and opened here (plan-gift.tsx). */}
        <motion.div {...enter(4)} className="empty:hidden">
          <PlanGift id={id} planKey={key} gifts={plan.gifts} list={live.gifts} me={me} isMaker={isMaker} host={first(wire.creator.name)} planTitle={plan.title} at={(at ?? plan.times[0]).start} link={link} name={mine?.name ?? (signedIn ? (wire.me?.name ?? "") : guestName)} signedIn={signedIn} off={off} onChanged={live.refresh} />
        </motion.div>

        {/* Where: the kind of place it is, its name and the rest of its address, and the way into Maps. */}
        {plan.place && !off && (
          <motion.section {...enter(4)} className={cn(tile, "overflow-hidden")} aria-labelledby="plan-place" data-plan-place>
            {/* The map edge to edge across the top, the place's own picture as its pin; tapped, it opens Maps there. */}
            {placeMap.url && plan.where ? (
              <a href={mapsUrl} onClick={toMaps} target="_blank" rel="noopener noreferrer" aria-label={t("thread.location.openMaps")} className="block">
                <PlaceMap src={placeMap.url} kind={plan.where.kind} className="rounded-none shadow-none" />
              </a>
            ) : (
              <TileHead id="plan-place" icon={MapPin} className="px-5 pt-[18px]">{t("thread.preview.location")}</TileHead>
            )}
            <div className={cn("flex items-center gap-3 px-5", placeMap.url ? "pt-3.5" : "pt-3")}>
              <PlaceGlyph kind={plan.where?.kind ?? "pin"} size={40} />
              <div className="min-w-0 flex-1">
                <p id={placeMap.url ? "plan-place" : undefined} className="line-clamp-2 text-[17px] leading-snug font-semibold [overflow-wrap:anywhere]" dir="auto">{plan.where?.name ?? plan.place}</p>
                {plan.where?.detail && <p className="line-clamp-2 text-[13px] leading-snug text-muted-foreground" dir="auto">{plan.where.detail}</p>}
              </div>
            </div>
            {/* On the day, opened from a chat: who in that chat is on their way here, on the live map, and a way to share
                yours (plan-way.tsx). */}
            {chatId && plan.where?.lat !== undefined && plan.where.lon !== undefined && at && onTheDay(at) && (
              <PlanOnTheWay chatId={chatId} dest={{ lat: plan.where.lat, lng: plan.where.lon, name: plan.where.name }} />
            )}
            <div className="px-4 pt-3.5 pb-4">
              <a href={mapsUrl} onClick={toMaps} target="_blank" rel="noopener noreferrer" className="flex h-11 w-full items-center justify-center gap-2 rounded-full glass-tile text-[15px] font-semibold transition-[background-color,scale] active:scale-[0.98]" data-plan-directions>
                <MapPin size={17} strokeWidth={2} aria-hidden />
                {t("thread.location.openMaps")}
              </a>
            </div>
          </motion.section>
        )}

        {/* Its links, each a tile of its own: the page's own card when it has one (picture, title, site), and where it goes. */}
        {!off && plan.links?.map((l, i) => (
          <motion.div {...enter(4)} key={`${i}:${l.url}`}>
            <LinkTile id={id} planKey={key} link={l} index={i} />
          </motion.div>
        ))}

        {/* Things to bring: who's bringing what. */}
        {plan.bring.length > 0 && !off && (
          <motion.section {...enter(5)} className={cn(tile, "gap-1 px-3 pt-4 pb-2")} aria-labelledby="plan-bring">
            <TileHead id="plan-bring" icon={ShoppingBasket} className="px-2 pb-1">{t("chats.plan.bringTitle")}</TileHead>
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
        {asks.length > 0 && !off && (
          <motion.section {...enter(5)} className={cn(tile, "gap-4 px-5 py-[18px]")} aria-labelledby="plan-asks">
            <TileHead id="plan-asks" icon={MessageCircleQuestion}>{t("chats.plan.questions")}</TileHead>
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
                        <li key={p.who} className="flex items-start gap-2 text-[13px] leading-snug">
                          <Avatar name={p.answer.name} hue={hueFor(p)} size={22} />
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

        {/* Photos from the day, once the day has come (or once there are some). */}
        {(album.length > 0 || ((!!mine || isMaker) && !off)) && (
          <motion.div {...enter(6)} className="empty:hidden">
            <PlanPhotos
              id={id}
              planKey={key}
              photos={album}
              people={people}
              me={me}
              makerId={wire.creator.id}
              makerHue={wire.creator.hue}
              makerPhoto={face.url}
              planTitle={plan.title}
              isMaker={isMaker}
              canAdd={((!!mine && !people.some((p) => p.who === me && p.waiting)) || isMaker) && !off}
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

        {/* Once they've answered: hearing about changes with the page closed. */}
        {mine && !isMaker && !off && (
          <PlanWatch id={id} planKey={key} signedIn={signedIn} className={tile} />
        )}
      </main>
      {footer}
      </>}
      <ActionMenu className="invite-sheet" open={!!menu} onClose={() => setMenu(null)} items={menuItems} title={menu?.kind === "calendar" ? t("thread.event.calendar.title") : menu?.kind === "maps" ? t("thread.location.openMaps") : undefined} anchor={menu ? { x: menu.x, y: menu.y } : null} />
      <ReplySheet
        open={replying !== null}
        start={replying ?? "yes"}
        onClose={() => setReplying(null)}
        choices={choices}
        mine={mine}
        party={!!plan.party}
        headsMax={headsMax}
        full={full && !imGoing}
        askName={!signedIn}
        name={guestName}
        hue={hueOf(me)}
        onSend={(change, as) => {
          setReplying(null);
          void answer(change, as);
        }}
      />
      <NoteSheet open={noting} onClose={() => setNoting(false)} onPost={async (text) => !!(await postNews(text))} />
      <Sheet open={inviting} onClose={() => setInviting(false)} title={t("chats.plan.inviteGuests")} className="invite-sheet">
        <div className="grid grid-cols-2 gap-2.5 px-5 pb-6 md:px-6">
          <Button variant="glass" onClick={() => void share()} data-plan-share>
            <Share size={16} aria-hidden /> {t("chats.plan.shareLink")}
          </Button>
          <Button variant="glass" onClick={() => void copyText(link).then(() => setInviting(false))} data-plan-copy>
            <Link2 size={16} aria-hidden /> {t("chats.plan.copyLink")}
          </Button>
        </div>
      </Sheet>
      <Sheet open={listing} onClose={() => setListing(false)} title={t("chats.plan.guestList")} className="invite-sheet">
        <div className="flex flex-col gap-2 px-4 pb-6 md:px-5">
          {isMaker && waiting.length > 0 && (
            <div className="flex flex-col gap-2" data-plan-group="waiting">
              <h3 className="px-1.5 pt-2 text-[13px] font-semibold text-muted-foreground">
                {t("chats.requests.reviewGroup")} · {format.number(waiting.length)}
              </h3>
              {waiting.map((p) => (
                <div key={p.who} className="flex flex-col gap-2.5 rounded-2xl glass-tile px-3 py-2.5">
                  <div className="flex items-center gap-3">
                    <PlanFace name={p.answer.name} hue={hueFor(p)} photo={null} size={38} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-[16px] font-medium" dir="auto">{p.answer.name}</span>
                        {!!p.answer.plus && <span className="shrink-0 rounded-full bg-foreground/[0.08] px-2 py-0.5 text-[12px] font-semibold tabular-nums">+{format.number(p.answer.plus)}</span>}
                      </span>
                      <span className="block truncate text-[13px] text-muted-foreground" dir="auto">{p.answer.note ?? choices.find((c) => c.value === p.answer.choice)?.label}</span>
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Button variant="glass" size="sm" onClick={() => void dropAnswer(id, p.who).then(() => live.refresh())} data-plan-turn-away>
                      {t("calls.remove.remove")}
                    </Button>
                    <Button size="sm" onClick={() => void letIn(id, p.who).then(() => live.refresh())} data-plan-let-in>
                      {t("calls.request.approve")}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
          {groups
            .filter((g) => g.people.length > 0)
            .map((g) => (
              <div key={g.value} className="flex flex-col gap-2" data-plan-group={g.value}>
                <h3 className="px-1.5 pt-2 text-[13px] font-semibold text-muted-foreground">
                  {g.label} · {format.number(g.heads)}
                </h3>
                {[...g.people].sort((a, b) => Number(b.who === wire.creator.id) - Number(a.who === wire.creator.id)).map((p) => (
                  <div key={p.who} className="flex min-h-14 items-center gap-3 rounded-2xl glass-tile px-3 py-2">
                    <PlanFace name={p.answer.name} hue={hueFor(p)} photo={p.who === wire.creator.id ? face.url : null} size={38} />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-[16px] font-medium" dir="auto">{p.who === me ? t("common.you") : p.answer.name}</span>
                        {!!p.answer.plus && <span className="shrink-0 rounded-full bg-foreground/[0.08] px-2 py-0.5 text-[12px] font-semibold tabular-nums">+{format.number(p.answer.plus)}</span>}
                      </span>
                      {p.answer.note && <span className="line-clamp-2 text-[13px] leading-snug text-muted-foreground italic [overflow-wrap:anywhere]" dir="auto">{p.answer.note}</span>}
                    </span>
                    {isMaker && p.who !== wire.creator.id && (
                      <button
                        type="button"
                        data-plan-remove
                        aria-label={t("calls.remove.name", { name: p.answer.name })}
                        onClick={() =>
                          setConfirm({
                            title: t("calls.remove.name", { name: p.answer.name }),
                            body: "",
                            label: t("calls.remove.remove"),
                            danger: true,
                            run: () => void dropAnswer(id, p.who).then(() => live.refresh()),
                          })
                        }
                        className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-[color,transform] duration-150 hover:text-foreground active:scale-[0.88]"
                      >
                        <X size={17} strokeWidth={2} aria-hidden />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ))}
        </div>
      </Sheet>
      <Sheet open={editing} onClose={() => setEditing(false)} title={t("chats.plan.edit")} className="invite-sheet">
        <PlanForm initial={plan} planRef={{ id, key }} host={{ ...wire.creator, photo: face.url }} submitLabel={t("common.save")} onSubmit={save} />
      </Sheet>
      {/* Duplicate: a new plan started from this one, opened as soon as it is made. */}
      <Sheet open={duplicating} onClose={() => setDuplicating(false)} title={t("chats.menu.newPlan")} className="invite-sheet">
        <PlanForm
          seed={plan}
          seedPhoto={plan.photo ? own.url : null}
          host={{ ...wire.creator, photo: face.url }}
          hostFace={face.url}
          submitLabel={t("chats.plan.create")}
          onSubmit={async (next, shots) => {
            let made = next;
            const k = newPlanKey();
            const res = await makePlan(k, made);
            if (!res.ok) return false;
            if (Object.keys(shots).length) {
              const named = await placeShots(res.value.id, k, made, shots);
              if (named && named !== made && (await changePlan(res.value.id, k, named)).ok) made = named;
            }
            await sendAnswer(res.value.id, k, { name: wire.creator.name, choice: "yes", can: made.times.map((_, i) => i), bring: [] }, true);
            window.location.assign(planLink(window.location.origin, res.value.id, k));
            return true;
          }}
        />
      </Sheet>
      <ConfirmSheet className="invite-sheet" state={confirm} onClose={() => setConfirm(null)} />
    </div>
  );
}

// The animated invites opened on this device (the newest two hundred), so each is sealed only the first time.
const OPENED = "parley-invites-opened";
function wasOpened(id: string): boolean {
  try {
    return (JSON.parse(localStorage.getItem(OPENED) ?? "[]") as string[]).includes(id);
  } catch {
    return false;
  }
}
function keepOpened(id: string) {
  try {
    const all = JSON.parse(localStorage.getItem(OPENED) ?? "[]") as string[];
    localStorage.setItem(OPENED, JSON.stringify([...all.filter((x) => x !== id), id].slice(-200)));
  } catch {
    // It comes sealed again next time.
  }
}

// The plan's colour, told to the page while the plan is open: its sheets (globals.css .invite-sheet) are drawn outside the
// plan's own part of the page, and take the colour from here.
function useSheetTint(tint: string | null) {
  useEffect(() => {
    if (!tint) return;
    document.documentElement.style.setProperty("--plan-sheet", tint);
    return () => {
      document.documentElement.style.removeProperty("--plan-sheet");
    };
  }, [tint]);
}

// The reply, as Apple Invites takes one: the answer (still changeable here), a name from someone not signed in, how many are
// coming when the plan lets people bring others, a few words for the host and everyone going, and Send reply.
function ReplySheet({
  open,
  start,
  onClose,
  choices,
  mine,
  party,
  headsMax,
  full,
  askName,
  name,
  hue,
  onSend,
}: {
  open: boolean;
  start: PlanChoice;
  onClose: () => void;
  choices: { value: PlanChoice; label: string }[];
  mine: PlanAnswer | null;
  party: boolean;
  headsMax: number;
  full: boolean;
  askName: boolean;
  name: string;
  hue: number;
  onSend: (change: Partial<PlanAnswer>, as?: string) => void;
}) {
  const { t } = useI18n();
  const [choice, setChoice] = useState<PlanChoice>(start);
  const [heads, setHeads] = useState(1);
  const [note, setNote] = useState("");
  const [who, setWho] = useState("");
  const [missing, setMissing] = useState(false);
  // Opened: it starts from the answer tapped and whatever this person had said before.
  const [was, setWas] = useState(false);
  if (open !== was) {
    setWas(open);
    if (open) {
      setChoice(start);
      setHeads(Math.min(mine ? headsOf(mine) : 1, Math.max(1, headsMax)));
      setNote(mine?.note ?? "");
      setWho(name);
      setMissing(false);
    }
  }
  const send = () => {
    if (askName && !who.trim()) return setMissing(true);
    onSend({ choice, plus: party && choice !== "no" ? heads - 1 : 0, note: note.trim().slice(0, PLAN_NOTE_CHARS) }, askName ? who.trim() : undefined);
  };
  return (
    <Sheet open={open} onClose={onClose} title={t("chats.plan.question")} className="invite-sheet">
      <div className="flex flex-col gap-3 px-4 pb-5 md:px-5" data-plan-reply-sheet>
        {/* The answer, the same capsule of three as on the page: it can still be changed here. */}
        <div role="radiogroup" aria-label={t("chats.plan.question")} className="flex h-16 rounded-full bg-foreground/[0.08] p-[5px]">
          {choices.map((c) => {
            const on = choice === c.value;
            const shut = c.value === "yes" && full;
            const Icon = c.value === "yes" ? CircleCheck : c.value === "no" ? CircleX : CircleHelp;
            const ink = c.value === "yes" ? "text-[#1f9d49]" : c.value === "no" ? "text-[#d5443c]" : "text-[#b47a0c]";
            return (
              <button key={c.value} type="button" role="radio" aria-checked={on} disabled={shut} onClick={() => setChoice(c.value)} className={cn("flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-2 text-[15px] font-semibold transition-[background-color,scale] active:scale-[0.96] disabled:opacity-40", on && cn("bg-[#f6f4ee]", ink))} data-plan-pick-choice={c.value}>
                <Icon size={18} strokeWidth={1.9} aria-hidden />
                <span className="max-w-full truncate">{c.label}</span>
              </button>
            );
          })}
        </div>
        {askName && (
          <div className="flex flex-col gap-1.5">
            {/* Who's answering: their name, and the face it makes, as everyone will see them on the plan. */}
            <label className={cn("field flex h-14 items-center gap-3 ps-2.5 pe-5")} data-invalid={missing || undefined}>
              <Avatar name={who.trim() || "?"} hue={hue} size={36} glyph={who.trim() ? undefined : "?"} />
              <input
                value={who}
                onChange={(e) => {
                  setWho(e.target.value);
                  setMissing(false);
                }}
                placeholder={t("chats.plan.yourName")}
                aria-label={t("chats.plan.yourName")}
                aria-invalid={missing || undefined}
                maxLength={40}
                autoComplete="name"
                enterKeyHint="done"
                dir="auto"
                className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
                data-plan-name
              />
            </label>
            <p role={missing ? "alert" : undefined} className={cn("px-1 text-[12px] leading-snug transition-colors", missing ? "text-(--danger)" : "text-muted-foreground")}>
              {missing ? t("chats.plan.nameFirst") : t("chats.plan.nameWhy")}
            </p>
          </div>
        )}
        <AnimatePresence initial={false}>
          {party && choice !== "no" && (
            <Unfold key="party">
              <div className="flex items-center justify-between gap-3 rounded-[18px] glass-tile py-2 ps-4 pe-2" data-plan-party>
                <span className="min-w-0">
                  <span className="block text-[15px] font-medium">{t("chats.plan.howMany")}</span>
                  <span className="block truncate text-[13px] text-muted-foreground">{heads > 1 ? t("chats.plan.withMore", { count: heads - 1 }) : t("chats.plan.justYou")}</span>
                </span>
                <Stepper value={heads} min={1} max={Math.max(heads, headsMax)} onChange={setHeads} fewer={t("chats.plan.fewer")} more={t("chats.plan.more")} />
              </div>
            </Unfold>
          )}
        </AnimatePresence>
        <textarea
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, PLAN_NOTE_CHARS))}
          placeholder={t("chats.plan.addMessage")}
          aria-label={t("chats.plan.addMessage")}
          rows={2}
          dir="auto"
          className="min-h-[72px] field-many resize-none px-5 py-3.5 text-[15px] leading-snug outline-none placeholder:text-muted-foreground"
          data-plan-note
        />
        <Button onClick={send} className="w-full" data-plan-send>
          {t("chats.plan.sendReply")}
        </Button>
      </div>
    </Sheet>
  );
}

// Send a note: a few words from the host to everyone, shown under what the plan is about and told to whoever asked to hear.
function NoteSheet({ open, onClose, onPost }: { open: boolean; onClose: () => void; onPost: (text: string) => Promise<boolean> }) {
  const { t } = useI18n();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const post = async () => {
    const words = text.trim();
    if (!words || busy) return;
    setBusy(true);
    setFailed(false);
    const ok = await onPost(words);
    setBusy(false);
    if (!ok) return setFailed(true);
    setText("");
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title={t("chats.plan.sendNote")} className="invite-sheet">
      <div className="flex flex-col gap-3 px-4 pb-5 md:px-5">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, PLAN_NEWS_CHARS))}
          placeholder={t("chats.plan.updateHint")}
          aria-label={t("chats.plan.updateHint")}
          rows={3}
          dir="auto"
          className="min-h-[96px] field-many resize-none px-5 py-3.5 text-[15px] leading-snug outline-none placeholder:text-muted-foreground"
          data-plan-news-text
        />
        {failed && <p role="alert" className="text-[13px] text-(--danger)">{t("chats.plan.failed")}</p>}
        <Button onClick={() => void post()} disabled={!text.trim() || busy} className="w-full" data-plan-news-post>
          {t("chats.plan.sendNote")}
        </Button>
      </div>
    </Sheet>
  );
}

// The faces of everyone coming, gathered the way an iPhone gathers a group's at the top of its conversation (plan-parts.tsx
// clusterLayout): each in a place of its own, the host first. Past seven, the last one counts the rest.
function FaceCluster({ faces }: { faces: { who: string; name: string; hue: number; photo?: string | null }[] }) {
  const { format } = useI18n();
  const shown = faces.slice(0, CLUSTER_MAX);
  const more = faces.length - shown.length;
  const spots = clusterLayout(shown.length);
  // The gathering's own width: a little for one or two, more as it fills.
  const width = shown.length <= 2 ? 124 : shown.length <= 4 ? 148 : 172;
  return (
    <span aria-hidden className="relative block" style={{ width, height: width * (shown.length === 2 ? 0.82 : shown.length === 1 ? 0.6 : 1) }} data-plan-faces={shown.length}>
      {shown.map((p, i) => {
        const [x, y, d] = spots[i];
        const size = Math.round(d * width);
        return (
          <span key={p.who} className="absolute top-1/2 left-1/2 rounded-full shadow-[0_0_0_2.5px_color-mix(in_oklab,var(--plan-deep)_70%,transparent)]" style={{ width: size, height: size, transform: `translate(calc(-50% + ${Math.round(x * width)}px), calc(-50% + ${Math.round(y * width)}px))` }}>
            {i === shown.length - 1 && more > 0 ? (
              <span className="grid size-full place-items-center rounded-full bg-white/22 font-semibold tabular-nums" style={{ fontSize: Math.round(size * 0.34) }}>
                +{format.number(more + 1)}
              </span>
            ) : (
              <PlanFace name={p.name} hue={p.hue} photo={p.photo} size={size} />
            )}
          </span>
        );
      })}
    </span>
  );
}

// One of a plan's links: the page's own card when its maker's app read one (its picture across the top, its title, its
// site), else what its maker called it over a plain glyph. The whole tile opens it.
function LinkTile({ id, planKey, link, index }: { id: string; planKey: string; link: PlanLink; index: number }) {
  const shot = usePlanPhoto(id, planKey, link.preview?.photo, true).url;
  const host = (() => {
    try {
      return new URL(link.url).hostname.replace(/^www\./, "");
    } catch {
      return link.url;
    }
  })();
  const title = link.label ?? link.preview?.title ?? host;
  const site = link.preview?.site ?? host;
  // As a link reads in Messages: its page's picture across the top when it has one, then what it is and where it goes, with
  // the way out at the end. Without a picture, the link's mark in its own tile at the start.
  return (
    <a href={link.url} target="_blank" rel="noopener noreferrer nofollow" className="plan-glass flex flex-col overflow-hidden rounded-[28px] transition-[scale] active:scale-[0.985]" data-plan-url={index}>
      {link.preview?.photo && (
        // The picture keeps the tile's shape while it is opened with the key, so nothing jumps when it arrives.
        <span className="block aspect-[1.91/1] w-full bg-white/8" data-plan-url-shot>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {shot && <img src={shot} alt="" className="size-full object-cover" />}
        </span>
      )}
      <span className="flex items-center gap-3 px-5 py-4">
        {!link.preview?.photo && (
          <span className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-white/14">
            <Link2 size={19} strokeWidth={2} aria-hidden />
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="line-clamp-2 text-[16px] leading-snug font-semibold [overflow-wrap:anywhere]" dir="auto">{title}</span>
          <span className="truncate text-[13px] text-muted-foreground">{site}</span>
        </span>
        <ArrowUpRight size={19} strokeWidth={2} aria-hidden className="shrink-0 opacity-70 rtl:-scale-x-100" />
      </span>
    </a>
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
      className="field h-[46px] px-5 text-[15px] outline-none placeholder:text-muted-foreground"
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
      className={cn("relative isolate grid h-9 shrink-0 overflow-hidden rounded-full glass-tile px-3.5 text-[13px] font-semibold transition-[background-color,scale] active:scale-[0.96]", !on && "hover:bg-foreground/[0.11]")}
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
        <button type="button" onClick={onBack} aria-label={t("common.close")} className="grid size-11 place-items-center rounded-full plan-glass text-white transition-[background-color,scale] hover:bg-black/38 active:scale-[0.94]">
          <X size={19} strokeWidth={2.2} aria-hidden />
        </button>
      ) : (
        <span className="ps-2 text-[17px] font-bold tracking-[-0.02em] text-white [text-shadow:0_1px_10px_rgb(0_0_0/0.3)]">Parley</span>
      )}
      {children}
    </div>
  );
}

// A few faces of the people who can make a time, overlapping.
// Inside the app: the plan pushed in from the side over the screen it was opened from (grow-overlay.tsx), as the board is.
export function PlanOverlay({ id, planKey, onClose, from, chatId }: { id: string; planKey: string; onClose: () => void; from?: () => HTMLElement | null; chatId?: string }) {
  return (
    <GrowOverlay onClose={onClose} from={from} side>
      <PlanView id={id} planKey={planKey} onBack={onClose} chatId={chatId} />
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
