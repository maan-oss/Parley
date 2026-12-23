"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { AnimatePresence, LayoutGroup } from "motion/react";
import * as motion from "motion/react-m";
import { Compass, ArrowLeft, ArrowUpRight, CalendarDays, ChevronDown, Megaphone, type LucideIcon, CalendarPlus, Check, Download, Ellipsis, Globe, MapPin, Pencil, Pin, PinOff, Plus, Share2, SlidersHorizontal, StickyNote, Trash2, Copy } from "lucide-react";
import { cn } from "@/lib/cn";
import { mayInGroup } from "@/lib/groups";
import type { Chat, User } from "@/lib/types";
import { boardItemText, boardLink, defaultCover, type BoardItem, type BoardKind } from "@/lib/boards";
import { EVENT_LENGTH_MS, googleCalendarUrl, icsFor, icsName, type CalendarEvent } from "@/lib/events";
import { useI18n } from "./i18n";
import { useApp } from "./provider";
import { ActionMenu, Avatar, Button, ConfirmSheet, PickMark, Sheet, useReduceMotion, type MenuItem } from "./ui";
import { PlanCover } from "./plan-parts";
import { copyText } from "./call-link-store";
import { lazyPart } from "./lazy";
import { GrowOverlay } from "./grow-overlay";
import { PlansStrip, useChatPlans } from "./chat-front";
import { BOARD_ICONS } from "./board-icons";
import { boardOrder, pinOnBoard, removeFromBoard, setBoardFace, tickOnBoard, useGroupBoard, type BoardEntry, type BoardOpen, seenOnBoard, startBoardAt } from "./board-live";

// A group's board: the notes, lists, links and dates the group keeps at its top, where they don't scroll away with the chat.
// Its cover carries the group's name and line; under it, what's pinned, then everything else as a wall of cards in two
// columns, the newest first. Everyone in the group adds to it and ticks its lists; whoever added a thing changes or takes it
// off (an admin any). Its admins can open it to anyone with its link (board-page.tsx), which is how people outside see what
// the group is about and ask to join.

const BoardCompose = lazyPart(() => import("./board-compose").then((m) => m.BoardCompose));
const BoardSettings = lazyPart(() => import("./board-compose").then((m) => m.BoardSettings));

const first = (name: string) => name.trim().split(/\s+/)[0] ?? name;
const toneStyle = (tone: number): CSSProperties => ({ "--board-tone": `var(--board-tone-${tone})` }) as CSSProperties;

// About how tall a card comes out, to share the cards between the two columns so neither runs far past the other.
function heightOf(e: BoardEntry): number {
  const it = e.item;
  const words = (s?: string) => (s ? Math.ceil(s.length / 20) * 20 : 0);
  if (it.kind === "list") return 64 + (it.lines?.length ?? 0) * 34 + (it.title ? 22 : 0);
  if (it.kind === "link") return 120 + words(it.text);
  if (it.kind === "date") return 130 + (it.place ? 22 : 0) + words(it.text);
  return 54 + (it.title ? 24 : 0) + words(it.text);
}

function columns(entries: BoardEntry[]): [BoardEntry[], BoardEntry[]] {
  const out: [BoardEntry[], BoardEntry[]] = [[], []];
  const h = [0, 0];
  for (const e of entries) {
    const i = h[0] <= h[1] ? 0 : 1;
    out[i].push(e);
    h[i] += heightOf(e) + 12;
  }
  return out;
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

// "2 hours ago", "in 3 days", "tomorrow": the reader's language, from the nearest unit.
function relative(at: number, now: number, locale: string, days = false): string {
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  if (days) {
    const day = (t: number) => {
      const d = new Date(t);
      return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86_400_000;
    };
    return rtf.format(Math.round(day(at) - day(now)), "day");
  }
  const s = (at - now) / 1000;
  const a = Math.abs(s);
  if (a < 60) return rtf.format(0, "minute");
  if (a < 3600) return rtf.format(Math.round(s / 60), "minute");
  if (a < 86_400) return rtf.format(Math.round(s / 3600), "hour");
  if (a < 7 * 86_400) return rtf.format(Math.round(s / 86_400), "day");
  return new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(at);
}

export function calendarOf(e: BoardEntry): CalendarEvent | null {
  const it = e.item;
  if (it.kind !== "date" || !it.when || !it.title) return null;
  return { id: `board-${e.id}`, title: it.title, startsAt: it.when, endsAt: it.end ?? it.when + EVENT_LENGTH_MS, place: it.place, details: it.text, note: "" };
}

export function saveIcs(event: CalendarEvent) {
  const href = URL.createObjectURL(new Blob([icsFor(event)], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = href;
  a.download = icsName(event.title);
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(href), 1000);
}

// ----- The page -----

export interface BoardFace {
  name: string;
  about?: string;
  photo?: string;
  hue: number;
  cover: number;
  members: number;
  faces?: User[];
}

// The board's things by section (BoardPage): the one a new member starts with; pinned notices newest pin first; dates still to come soonest first; lists, notes and
// links newest first; dates gone, most recent first.
function shelvesOf(all: BoardEntry[], now: number, start: string | null) {
  const first = all.find((e) => e.id === start) ?? null;
  const items = first ? all.filter((e) => e !== first) : all;
  const { pinned, rest } = boardOrder(items);
  const whenOf = (e: BoardEntry) => e.item.when ?? 0;
  const over = (e: BoardEntry) => (e.item.end ?? whenOf(e) + EVENT_LENGTH_MS) < now;
  const dates = rest.filter((e) => e.item.kind === "date");
  return {
    first,
    notices: pinned,
    coming: dates.filter((e) => !over(e)).sort((a, b) => whenOf(a) - whenOf(b)),
    gone: dates.filter(over).sort((a, b) => whenOf(b) - whenOf(a)),
    lists: rest.filter((e) => e.item.kind === "list"),
    notes: rest.filter((e) => e.item.kind === "note"),
    links: rest.filter((e) => e.item.kind === "link"),
  };
}

// A section of the board: its mark in a small round and its name at the start, how many at the end, as a plan's tiles are
// headed (plan-parts.tsx TileHead).
function Shelf({ icon: Icon, title, count, id, children }: { icon: LucideIcon; title: string; count?: number; id: string; children: ReactNode }) {
  const { format } = useI18n();
  return (
    <section className="mb-7" aria-label={title} data-board-shelf={id}>
      {/* Glides with the cards when one above it grows, so none slides over it. */}
      <motion.div layout="position" transition={{ type: "spring", stiffness: 420, damping: 34 }} className="mb-3 flex items-center gap-2.5 ps-0.5">
        <span aria-hidden className="grid size-7 shrink-0 place-items-center rounded-full bg-foreground/[0.07]">
          <Icon size={15} strokeWidth={2.1} />
        </span>
        <h2 className="min-w-0 flex-1 truncate text-[17px] leading-[22px] font-semibold tracking-[-0.012em]">{title}</h2>
        {count !== undefined && count > 1 && <span className="shrink-0 pe-1 text-[13.5px] font-medium text-muted-foreground tabular-nums">{format.number(count)}</span>}
      </motion.div>
      {children}
    </section>
  );
}

// The page itself, as members and people outside both see it: the cover with the group's face, a line under it, and the wall.
export function BoardPage({
  face,
  top,
  under,
  entries,
  card,
  empty,
  foot,
  footer,
  onBack,
  start = null,
  comingUp,
  hideMembers = false,
}: {
  start?: string | null;
  // The group's plans (chat-front.tsx PlansStrip), at the head of Coming up.
  comingUp?: ReactNode;
  hideMembers?: boolean;
  face: BoardFace;
  top?: ReactNode;
  under?: ReactNode;
  entries: BoardEntry[] | null;
  card: (e: BoardEntry, wide: boolean, i: number) => ReactNode;
  empty?: ReactNode;
  foot?: ReactNode;
  footer?: ReactNode;
  onBack?: () => void;
}) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const [now] = useState(() => Date.now());
  const shelves = useMemo(() => shelvesOf(entries ?? [], now, start), [entries, now, start]);
  const noteCols = useMemo(() => columns(shelves.notes), [shelves.notes]);
  return (
    <div className="flex min-h-dvh flex-col" data-board-page>
      <div className="relative mx-auto w-full max-w-[640px] md:px-4 md:pt-6">
        <PlanCover cover={face.cover} className="flex min-h-[236px] flex-col justify-end overflow-hidden rounded-b-[28px] px-5 pt-[calc(env(safe-area-inset-top)+66px)] pb-5 md:rounded-[28px]">
          <motion.div
            initial={reduce ? false : { opacity: 0, transform: "translateY(10px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }}
            transition={{ type: "spring", stiffness: 380, damping: 34 }}
            className="flex items-end gap-3.5"
          >
            <Avatar name={face.name} hue={face.hue} photo={face.photo || undefined} size={58} className="shrink-0 shadow-[0_0_0_3px_rgb(255_255_255/0.85),0_10px_24px_-10px_rgb(0_0_0/0.5)]" />
            <div className="min-w-0 flex-1">
              <h1 className="line-clamp-2 text-[27px] leading-[1.1] font-bold tracking-[-0.025em] break-words" dir="auto" data-board-name>
                {face.name}
              </h1>
              {face.about && (
                <p className="mt-1 line-clamp-2 text-[14.5px] leading-snug opacity-90" dir="auto">
                  {face.about}
                </p>
              )}
            </div>
          </motion.div>
        </PlanCover>
        <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 px-3 pt-[calc(env(safe-area-inset-top)+12px)] md:px-7 md:pt-9">
          {onBack ? (
            <button type="button" onClick={onBack} aria-label={t("common.back")} className="grid size-10 place-items-center rounded-full glass-clear text-white transition-[background-color,scale] hover:bg-white/25 active:scale-[0.94] rtl:-scale-x-100" data-board-back>
              <ArrowLeft size={20} strokeWidth={2} aria-hidden />
            </button>
          ) : (
            <span className="ps-2 text-[17px] font-bold tracking-[-0.02em] text-white [text-shadow:0_1px_10px_rgb(0_0_0/0.3)]">Parley</span>
          )}
          <div className="flex items-center gap-2">{top}</div>
        </div>
      </div>

      {!hideMembers && <div className="mx-auto flex w-full max-w-[640px] items-center gap-2.5 px-4 pt-3.5">
        {face.faces && face.faces.length > 0 && (
          <span className="flex shrink-0 -space-x-2 rtl:space-x-reverse" aria-hidden>
            {face.faces.slice(0, 4).map((u) => (
              <Avatar key={u.id} name={u.name} hue={u.hue} photo={u.photo || undefined} size={24} className="shadow-[0_0_0_2px_var(--background)]" />
            ))}
          </span>
        )}
        <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-muted-foreground">{t("groups.join.members", { count: face.members })}</span>
        {entries && entries.length > 0 && (
          <span className="flex h-[26px] shrink-0 items-center gap-[5px] rounded-full bg-foreground/[0.06] px-2.5 text-[12px] font-semibold text-muted-foreground" data-board-count>
            <StickyNote size={13} strokeWidth={2.1} aria-hidden />
            {t("groups.board.count", { count: entries.length })}
          </span>
        )}
      </div>}

      {under}

      <main className={cn("mx-auto mt-3 flex w-full max-w-[640px] flex-1 flex-col px-4 pt-3.5 pb-6", entries && entries.length > 0 && "board-ground")}>
        {entries === null ? (
          <div className="grid grid-cols-2 items-start gap-3" aria-busy>
            <div className="flex flex-col gap-3">
              <div className="skeleton-bar h-28 rounded-[20px] glass-tile" />
              <div className="skeleton-bar h-40 rounded-[20px] glass-tile" />
            </div>
            <div className="flex flex-col gap-3">
              <div className="skeleton-bar h-36 rounded-[20px] glass-tile" />
              <div className="skeleton-bar h-24 rounded-[20px] glass-tile" />
            </div>
          </div>
        ) : entries.length === 0 ? (
          empty
        ) : (
          <LayoutGroup>
            {/* The board in sections, always in this order, so the eye learns where things are: what the admins pinned as
                notices (swiped sideways, as KakaoTalk's notices are), what's coming up (the group's plans and dates, soonest
                first), the lists, the notes, the links, and dates already gone, folded away at the foot. */}
            {shelves.first && (
              <Shelf icon={Compass} title={t("groups.board.startHere")} id="start">
                {card(shelves.first, true, 0)}
              </Shelf>
            )}
            {shelves.notices.length > 0 && (
              <Shelf icon={Megaphone} title={t("groups.board.notices")} count={shelves.notices.length} id="notices">
                <div className={cn(shelves.notices.length > 1 && "-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pt-2.5 pb-1 [scrollbar-width:none]")} data-board-pinned>
                  <AnimatePresence initial={false}>
                    {shelves.notices.map((e, i) =>
                      shelves.notices.length > 1 ? (
                        <div key={e.id} className="w-[84%] max-w-[420px] shrink-0 snap-start">
                          {card(e, true, i)}
                        </div>
                      ) : (
                        card(e, true, i)
                      ),
                    )}
                  </AnimatePresence>
                </div>
              </Shelf>
            )}
            {(shelves.coming.length > 0 || comingUp) && (
              <Shelf icon={CalendarDays} title={t("groups.board.comingUp")} id="coming">
                {comingUp}
                {shelves.coming.length > 0 && (
                  <div className={cn("flex flex-col gap-3", comingUp && "mt-3")}>
                    <AnimatePresence initial={false}>{shelves.coming.map((e, i) => card(e, true, i))}</AnimatePresence>
                  </div>
                )}
              </Shelf>
            )}
            {shelves.lists.length > 0 && (
              <Shelf icon={BOARD_ICONS.list} title={t("groups.board.lists")} count={shelves.lists.length} id="lists">
                <div className="flex flex-col gap-3">
                  <AnimatePresence initial={false}>{shelves.lists.map((e, i) => card(e, true, i))}</AnimatePresence>
                </div>
              </Shelf>
            )}
            {shelves.notes.length > 0 && (
              <Shelf icon={BOARD_ICONS.note} title={t("groups.board.notes")} count={shelves.notes.length} id="notes">
                {/* One alone takes the whole width: half of it left an empty half beside it. */}
                {shelves.notes.length === 1 ? card(shelves.notes[0], true, 0) : (
                <div className="grid grid-cols-2 items-start gap-3" data-board-wall>
                  <div className="flex min-w-0 flex-col gap-3">
                    <AnimatePresence initial={false}>{noteCols[0].map((e, i) => card(e, false, i * 2))}</AnimatePresence>
                  </div>
                  <div className="flex min-w-0 flex-col gap-3">
                    <AnimatePresence initial={false}>{noteCols[1].map((e, i) => card(e, false, i * 2 + 1))}</AnimatePresence>
                  </div>
                </div>
                )}
              </Shelf>
            )}
            {shelves.links.length > 0 && (
              <Shelf icon={BOARD_ICONS.link} title={t("groups.board.links")} count={shelves.links.length} id="links">
                <div className={cn("grid items-start gap-3", shelves.links.length > 1 && "grid-cols-2")}>
                  <AnimatePresence initial={false}>{shelves.links.map((e, i) => card(e, shelves.links.length === 1, i))}</AnimatePresence>
                </div>
              </Shelf>
            )}
            {shelves.gone.length > 0 && (
              <details className="group/gone mt-1 mb-2" data-board-gone>
                <summary className="flex h-11 cursor-pointer list-none items-center gap-2 rounded-full px-1 text-[14px] font-semibold text-muted-foreground select-none [&::-webkit-details-marker]:hidden">
                  <ChevronDown size={16} strokeWidth={2.2} aria-hidden className="transition-transform duration-200 group-open/gone:rotate-180" />
                  {t("groups.board.earlier", { count: shelves.gone.length })}
                </summary>
                <div className="mt-2 flex flex-col gap-3">{shelves.gone.map((e, i) => card(e, true, i))}</div>
              </details>
            )}
          </LayoutGroup>
        )}
        {footer}
      </main>
      {foot}
    </div>
  );
}

// ----- One card -----

// A thing on the board, drawn for what it is: a note on paper of its colour, a list that ticks, a link with where it goes, a
// date as a calendar leaf. `author` is who added it (members only); `onMenu` opens what can be done with it.
export function BoardCard({
  entry,
  wide,
  index,
  author,
  onMenu,
  onTick,
  canTick,
  now,
  seenBy,
  onSeen,
}: {
  entry: BoardEntry;
  wide: boolean;
  index: number;
  author?: User | null;
  onMenu?: (e: BoardEntry, at: { x: number; y: number }) => void;
  onTick?: (e: BoardEntry, line: number) => void;
  canTick: boolean;
  now: number;
  // The members who have seen it, on a notice or the board's Start here.
  seenBy?: User[];
  onSeen?: (e: BoardEntry) => void;
}) {
  const { t, locale, format } = useI18n();
  const reduce = useReduceMotion();
  const it = entry.item;
  const menu = (ev: { clientX: number; clientY: number }) => onMenu?.(entry, { x: ev.clientX, y: ev.clientY });
  // Who added it (and, where there's room, when), and what can be done with it. Seen from outside the group a date offers
  // its way into a calendar, and nothing else is there.
  const byline = (author || onMenu) && (
    <div className="mt-3 flex min-h-6 items-center gap-1.5 text-[12px] text-muted-foreground">
      {author && <Avatar name={author.name} hue={author.hue} photo={author.photo || undefined} size={18} />}
      <span className="min-w-0 flex-1 truncate" suppressHydrationWarning>
        {author ? (wide ? `${first(author.name)}, ${relative(entry.at, now, locale)}` : first(author.name)) : ""}
      </span>
      {onMenu && !author && it.kind === "date" ? (
        <button
          type="button"
          onClick={(ev) => {
            ev.stopPropagation();
            menu(ev);
          }}
          className="-me-1 inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-foreground/[0.07] px-3 text-[12.5px] font-semibold text-foreground transition-[background-color,scale] active:scale-[0.95]"
          data-board-calendar={entry.id}
        >
          <CalendarPlus size={14} strokeWidth={2} aria-hidden />
          {t("thread.event.calendar.action")}
        </button>
      ) : onMenu && (
        <button
          type="button"
          onClick={(ev) => {
            ev.stopPropagation();
            menu(ev);
          }}
          aria-label={t("common.more")}
          className="-me-1.5 grid size-7 shrink-0 place-items-center rounded-full text-foreground/60 transition-[background-color,scale] hover:bg-foreground/[0.07] active:scale-[0.9]"
          data-board-more={entry.id}
        >
          <Ellipsis size={17} strokeWidth={2} aria-hidden />
        </button>
      )}
    </div>
  );
  // Who has seen it: their faces and how many, opening the list of them.
  const seen = !!seenBy?.length && (
    <button
      type="button"
      onClick={(ev) => {
        ev.stopPropagation();
        onSeen?.(entry);
      }}
      className="mt-2.5 -mx-1 flex h-9 items-center gap-2 rounded-full border-0 px-1 text-start text-[12.5px] font-medium text-muted-foreground transition-[scale] active:scale-[0.98]"
      data-board-seen={seenBy.length}
    >
      <span className="flex -space-x-1.5 rtl:space-x-reverse" aria-hidden>
        {seenBy.slice(0, 4).map((u) => (
          <Avatar key={u.id} name={u.name} hue={u.hue} photo={u.photo || undefined} size={20} />
        ))}
      </span>
      <span className="min-w-0 flex-1 truncate">
        {t("status.story.seenBy")} <span className="tabular-nums">{format.number(seenBy.length)}</span>
      </span>
    </button>
  );
  const pin = entry.pinned !== null && (
    // A strip of tape holding it up, a little askew, half over its top edge.
    <span role="img" aria-label={t("groups.board.pinned")} className="board-tape pointer-events-none absolute -top-[9px] left-1/2 h-[18px] w-[52px] -translate-x-1/2 -rotate-[3.5deg] rounded-[3px]" />
  );
  const shell = (kind: string, inner: ReactNode, opts: { onClick?: (ev: { clientX: number; clientY: number }) => void; dim?: boolean } = {}) => (
    <motion.article
      key={entry.id}
      layoutId={`board-${entry.id}`}
      layout="position"
      initial={reduce ? false : { opacity: 0, scale: 0.94, y: 14 }}
      animate={{ opacity: opts.dim ? 0.62 : 1, scale: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9, transition: { duration: 0.18 } }}
      transition={{ type: "spring", stiffness: 420, damping: 34, delay: Math.min(index, 8) * 0.035 }}
      onClick={opts.onClick}
      style={toneStyle(it.tone)}
      className={cn("board-card relative flex min-w-0 flex-col rounded-[20px] p-3.5 text-start", opts.onClick && "cursor-pointer transition-[filter] active:brightness-[0.97]", wide && "p-4")}
      data-board-card={kind}
      data-board-item={entry.id}
    >
      {pin}
      {inner}
      {seen}
    </motion.article>
  );

  if (it.kind === "note") {
    // A short note with no title is the note: set large, as on a sticky note.
    const big = !it.title && (it.text?.length ?? 0) <= (wide ? 90 : 40);
    return shell(
      "note",
      <>
        {it.title && <h3 className={cn("pe-5 font-semibold leading-snug tracking-[-0.01em] break-words", wide ? "text-[17px]" : "text-[15.5px]")} dir="auto">{it.title}</h3>}
        {it.text && (
          <p className={cn("break-words whitespace-pre-wrap", big ? "pe-4 text-[19px] leading-[1.25] font-semibold tracking-[-0.015em]" : "text-[14.5px] leading-relaxed", it.title && "mt-1")} dir="auto">
            {it.text}
          </p>
        )}
        {byline}
      </>,
      { onClick: onMenu ? menu : undefined },
    );
  }

  if (it.kind === "list") {
    const lines = it.lines ?? [];
    const done = entry.state.done;
    return shell(
      "list",
      <>
        <h3 className={cn("line-clamp-2 text-[15.5px] leading-snug font-semibold tracking-[-0.01em] break-words", false)} dir="auto">{it.title ?? t("groups.board.kind.list")}</h3>
        <div className="mt-2 flex items-center gap-2.5">
          <span aria-hidden className="block h-[3px] min-w-0 flex-1 overflow-hidden rounded-full bg-foreground/[0.08]">
            <span className="block h-full rounded-full bg-foreground/70 transition-[width] duration-500 ease-out" style={{ width: `${lines.length ? (done.length / lines.length) * 100 : 0}%` }} />
          </span>
          <span className="shrink-0 text-[11.5px] font-semibold text-muted-foreground tabular-nums" data-board-done>
            {t("groups.board.done", { done: done.length, count: lines.length })}
          </span>
        </div>
        <ul className="mt-1.5 -mx-1 flex flex-col">
          {lines.map((l, i) => {
            const on = done.includes(i);
            return (
              <li key={i}>
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={on}
                  disabled={!canTick}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    onTick?.(entry, i);
                  }}
                  className="flex w-full items-start gap-2.5 rounded-[12px] px-1 py-1.5 text-start transition-[background-color] enabled:active:bg-foreground/[0.05] disabled:cursor-default"
                  data-board-line={i}
                >
                  <PickMark on={on} size={19} className="mt-px" />
                  <span className={cn("min-w-0 flex-1 text-[14px] leading-snug break-words transition-[opacity,color] duration-300", on && "text-foreground/50 line-through decoration-foreground/40")} dir="auto">
                    {l}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
        {byline}
      </>,
    );
  }

  if (it.kind === "link") {
    const host = hostOf(it.url ?? "");
    return shell(
      "link",
      <>
        <a href={it.url} target="_blank" rel="noopener noreferrer nofollow" className="-m-1 flex flex-col rounded-[14px] p-1 outline-offset-2" data-board-link>
          <span className="flex items-start justify-between gap-2.5">
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-[11px] bg-foreground text-[15px] font-bold text-background uppercase">{host.slice(0, 1)}</span>
            <ArrowUpRight size={16} strokeWidth={2} aria-hidden className="mt-0.5 shrink-0 opacity-55" />
          </span>
          <span className={cn("mt-2.5 line-clamp-3 font-semibold leading-snug tracking-[-0.01em] break-words", wide ? "text-[16.5px]" : "text-[15px]")} dir="auto">
            {it.title ?? host}
          </span>
          <span className="mt-0.5 truncate text-[12.5px] font-medium text-muted-foreground" dir="ltr">{host}</span>
          {it.text && <span className="mt-1 text-[13.5px] leading-snug text-muted-foreground break-words" dir="auto">{it.text}</span>}
        </a>
        {byline}
      </>,
    );
  }

  // A date: a leaf off a calendar, its month on red, then what and when, and where.
  const when = it.when ?? 0;
  const past = (it.end ?? when + EVENT_LENGTH_MS) < now;
  return shell(
    "date",
    <>
      <div className="flex items-center gap-3">
        <span aria-hidden className="flex w-[46px] shrink-0 flex-col overflow-hidden rounded-[12px] bg-(--card) text-center shadow-[0_0_0_1px_color-mix(in_oklab,var(--foreground)_9%,transparent),0_6px_14px_-8px_rgb(0_0_0/0.35)]">
          <span className="bg-[#e5484d] py-[2px] text-[10.5px] leading-[14px] font-semibold text-white" suppressHydrationWarning>
            {new Intl.DateTimeFormat(locale, { month: "short" }).format(when)}
          </span>
          <span className="text-[20px] leading-[30px] font-bold tracking-[-0.02em] tabular-nums" suppressHydrationWarning>
            {new Intl.DateTimeFormat(locale, { day: "numeric" }).format(when)}
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[12.5px] font-semibold text-muted-foreground first-letter:uppercase" suppressHydrationWarning>
            {relative(when, now, locale, true)}
          </span>
          <span className="block truncate text-[13.5px] font-medium" suppressHydrationWarning>
            {it.allDay ? new Intl.DateTimeFormat(locale, { weekday: "long" }).format(when) : `${new Intl.DateTimeFormat(locale, { weekday: "short" }).format(when)} ${format.clock(when)}`}
          </span>
        </span>
      </div>
      <h3 className={cn("mt-2.5 font-semibold leading-snug tracking-[-0.01em] break-words", wide ? "text-[17px]" : "text-[15.5px]")} dir="auto">{it.title}</h3>
      {it.place && (
        <p className="mt-1 flex items-start gap-1 text-[13px] leading-snug text-muted-foreground" dir="auto">
          <MapPin size={13} strokeWidth={2} aria-hidden className="mt-[2px] shrink-0" />
          <span className="min-w-0 break-words">{it.place}</span>
        </p>
      )}
      {it.text && <p className="mt-1.5 text-[13.5px] leading-snug break-words whitespace-pre-wrap" dir="auto">{it.text}</p>}
      {byline}
    </>,
    { onClick: menu, dim: past },
  );
}

// ----- Inside the app -----

// The card on a group's info that opens its board: what's on it at a glance, or what it's for while it's empty.
export function BoardTile({ chat }: { chat: Chat }) {
  const { t } = useI18n();
  const live = useGroupBoard(chat);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  const board = live.status === "ready" ? live.board : null;
  const { pinned, rest } = boardOrder(board?.items ?? []);
  const top = [...pinned, ...rest].slice(0, 3);
  const count = board?.items.length ?? 0;
  return (
    <>
      <button ref={ref} type="button" onClick={() => setOpen(true)} className="glass flex w-full flex-col gap-3 rounded-[22px] p-3.5 text-start transition-[background-color,scale] duration-150 hover:bg-foreground/[0.04] active:scale-[0.985]" data-board-tile>
        <span className="flex items-center gap-3">
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-[12px] bg-foreground text-background">
            <StickyNote size={18} strokeWidth={2} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15.5px] font-semibold">{t("groups.board.title")}</span>
            <span className="block truncate text-[13px] text-muted-foreground">
              {live.status === "loading" ? " " : count > 0 ? t("groups.board.count", { count }) : t("groups.board.tileEmpty")}
            </span>
          </span>
          {board?.open && <Globe size={16} strokeWidth={2} aria-label={t("groups.board.linkSwitch")} className="shrink-0 text-muted-foreground" />}
          {live.status !== "loading" && count === 0 && <PaperStack />}
        </span>
        {top.length > 0 && (
          <span className="flex gap-2 overflow-hidden" aria-hidden>
            {top.map((e) => {
              const Icon = BOARD_ICONS[e.item.kind];
              return (
                <span key={e.id} className="board-card flex h-[58px] min-w-0 flex-1 flex-col justify-between rounded-[14px] px-2.5 py-2" style={toneStyle(e.item.tone)}>
                  <Icon size={13} strokeWidth={2.2} className="opacity-60" />
                  <span className="line-clamp-2 text-[12px] leading-[1.2] font-semibold break-words" dir="auto">
                    {e.item.title ?? e.item.text ?? (e.item.kind === "link" ? hostOf(e.item.url ?? "") : e.item.lines?.[0])}
                  </span>
                </span>
              );
            })}
          </span>
        )}
      </button>
      <AnimatePresence>{open && <BoardOverlay key="board" chat={chat} onClose={() => setOpen(false)} from={() => ref.current} />}</AnimatePresence>
    </>
  );
}

// The board over the screen it was opened from, growing out of its card on a phone.
export function BoardOverlay({ chat, onClose, from }: { chat: Chat; onClose: () => void; from?: () => HTMLElement | null }) {
  return (
    <GrowOverlay onClose={onClose} from={from} side>
      <GroupBoard chat={chat} onBack={onClose} />
    </GrowOverlay>
  );
}

// The board as the people in the group use it.
export function GroupBoard({ chat, onBack }: { chat: Chat; onBack: () => void }) {
  const { t } = useI18n();
  const { state, toast } = useApp();
  const live = useGroupBoard(chat);
  const me = state.me.id;
  const admin = chat.admins.includes(me);
  const mayDress = mayInGroup(chat, me, "editInfo");
  // Each drawer opened is a new one (`n`): one asked for again while the last is still going away opens afresh.
  const [compose, setComposeState] = useState<null | { kind: BoardKind; entry?: BoardEntry; n: number }>(null);
  const [settings, setSettingsState] = useState(0);
  const opened = useRef(0);
  const setCompose = (c: { kind: BoardKind; entry?: BoardEntry } | null) => setComposeState(c ? { ...c, n: ++opened.current } : null);
  const setSettings = (on: boolean) => setSettingsState(on ? ++opened.current : 0);
  const [menu, setMenu] = useState<null | { entry: BoardEntry; x: number; y: number }>(null);
  const [confirm, setConfirm] = useState<null | { title: string; body: string; label: string; danger?: boolean; run: () => void }>(null);
  const [copied, setCopied] = useState(false);
  const [adding, setAdding] = useState(false);
  const [seenOpen, setSeenOpen] = useState<string | null>(null);
  const [now] = useState(() => Date.now());
  const board: BoardOpen | null = live.status === "ready" ? live.board : null;
  const entries = live.status === "ready" ? live.board.items : live.status === "none" ? [] : live.status === "loading" ? null : [];
  const people = (ids: string[] | undefined) => (ids ?? []).map((id) => (id === me ? state.me : state.users[id])).filter((u): u is User => !!u);
  // What is pinned to it and its Start here are seen once the board is up.
  const watched = board ? board.items.filter((e) => (e.pinned !== null || e.id === board.start) && e.by !== me && !e.seen?.includes(me) && !e.id.startsWith("new-")).map((e) => e.id) : [];
  const watchedKey = watched.join();
  useEffect(() => {
    if (!watchedKey) return;
    const at = window.setTimeout(() => void seenOnBoard(chat, watchedKey.split(",")), 900);
    return () => window.clearTimeout(at);
    // When there is something new to have seen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [watchedKey]);
  const link = board && typeof window !== "undefined" ? boardLink(window.location.origin, board.id, board.key) : "";
  const faces = chat.memberIds.map((id) => (id === me ? state.me : state.users[id])).filter((u): u is User => !!u);

  const failed = (code: string) => toast(code === "full" ? t("groups.board.full") : t("groups.board.failed"));

  // An open board shows people outside the group's name and line as they were when it was opened: someone who may change
  // them keeps that copy up to date as they change.
  const meta = board?.meta ?? null;
  const stale = !!board?.open && mayDress && (!meta || meta.name !== chat.name || (meta.about ?? "") !== (chat.description ?? "") || meta.hue !== chat.hue);
  useEffect(() => {
    if (!stale) return;
    void setBoardFace(chat, {
      meta: { v: 1, name: chat.name, ...(chat.description ? { about: chat.description } : {}), cover: meta?.cover ?? defaultCover(chat.id), hue: chat.hue, ...(meta?.join ? { join: meta.join } : {}) },
    });
    // When the copy and the group part ways.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stale]);

  const share = async () => {
    if (!board?.open) return setSettings(true);
    if (typeof navigator.share === "function") {
      await navigator.share({ title: t("groups.board.shareTitle", { name: chat.name }), url: link }).catch(() => {});
      return;
    }
    if (await copyText(link)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const items = (e: BoardEntry): MenuItem[] => {
    const mine = e.by === me;
    const out: MenuItem[] = [];
    const cal = calendarOf(e);
    if (cal) {
      out.push({ key: "google", label: t("thread.event.calendar.google"), icon: CalendarDays, onSelect: () => window.open(googleCalendarUrl(cal), "_blank", "noopener,noreferrer") });
      out.push({ key: "ics", label: t("thread.event.calendar.file"), icon: Download, onSelect: () => saveIcs(cal) });
    }
    if (mine || admin) out.push({ key: "edit", label: t("groups.board.edit"), icon: Pencil, onSelect: () => setCompose({ kind: e.item.kind, entry: e }), divider: !!cal });
    if (mayDress)
      out.push({
        key: "pin",
        label: e.pinned !== null ? t("groups.board.unpin") : t("groups.board.pin"),
        icon: e.pinned !== null ? PinOff : Pin,
        onSelect: async () => {
          const res = await pinOnBoard(chat, e.id, e.pinned === null);
          if (!res.ok) toast(res.code === "full" ? t("groups.board.pinFull") : t("groups.board.failed"));
        },
      });
    if (mayDress)
      out.push({
        key: "start",
        label: board?.start === e.id ? t("groups.board.startOff") : t("groups.board.startHere"),
        icon: Compass,
        onSelect: async () => {
          const res = await startBoardAt(chat, board?.start === e.id ? null : e.id);
          if (!res.ok) failed(res.code);
        },
      });
    out.push({
      key: "copy",
      label: t("common.copy"),
      icon: Copy,
      onSelect: async () => toast((await copyText(boardItemText(e.item))) ? t("common.copied") : t("common.copyFailed")),
    });
    if (mine || admin)
      out.push({
        key: "remove",
        label: t("groups.board.remove"),
        icon: Trash2,
        danger: true,
        divider: true,
        onSelect: () =>
          setConfirm({
            title: t("groups.board.removeTitle"),
            body: t("groups.board.removeBody"),
            label: t("groups.board.remove"),
            danger: true,
            run: async () => {
              const res = await removeFromBoard(chat, e.id);
              if (!res.ok) failed(res.code);
            },
          }),
      });
    return out;
  };

  const tick = async (e: BoardEntry, line: number) => {
    const done = e.state.done.includes(line) ? e.state.done.filter((n) => n !== line) : [...e.state.done, line].sort((a, b) => a - b);
    const res = await tickOnBoard(chat, e.id, { done });
    if (!res.ok) failed(res.code);
  };

  const top = (
    <>
      {(board?.open || admin) && (
        <button type="button" onClick={() => void share()} aria-label={t("common.share")} className="flex h-10 items-center gap-1.5 rounded-full glass-clear px-3.5 text-[14px] font-semibold text-white transition-[background-color,scale] hover:bg-white/25 active:scale-[0.95]" data-board-share>
          {copied ? <Check size={16} strokeWidth={2.4} aria-hidden /> : <Share2 size={16} strokeWidth={2} aria-hidden />}
          <span aria-live="polite">{copied ? t("common.copied") : t("common.share")}</span>
        </button>
      )}
      {(admin || mayDress) && (
        <button type="button" onClick={() => setSettings(true)} aria-label={t("groups.board.settings")} className="grid size-10 place-items-center rounded-full glass-clear text-white transition-[background-color,scale] hover:bg-white/25 active:scale-[0.94]" data-board-settings>
          <SlidersHorizontal size={18} strokeWidth={2} aria-hidden />
        </button>
      )}
    </>
  );

  const linkRow = board?.open ? (
    <div className="mx-auto w-full max-w-[640px] px-4 pt-2.5">
      <button type="button" onClick={() => void share()} className="glass flex w-full items-center gap-2.5 rounded-full py-2 ps-3 pe-4 text-start text-[13px] transition-[background-color,scale] active:scale-[0.985]" data-board-public>
        <Globe size={15} strokeWidth={2} aria-hidden className="shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate">{t("groups.board.linkSwitch")}</span>
        <span className="shrink-0 font-semibold">{t("common.share")}</span>
      </button>
    </div>
  ) : null;
  const under = linkRow;
  // The plans made in the group's chat lead its Coming up.
  const plans = useChatPlans(chat);
  const comingUp = plans.length > 0 ? <PlansStrip plans={plans} chatId={chat.id} /> : undefined;

  const locked = live.status === "locked" || live.status === "error";
  const empty = locked ? (
    <p role="status" className="px-6 py-14 text-center text-[14.5px] leading-relaxed text-muted-foreground">
      {live.status === "locked" ? t("groups.board.lockedText") : t("groups.board.failed")}
    </p>
  ) : (
    <BoardEmpty onAdd={(kind) => setCompose({ kind })} />
  );

  return (
    <>
      <BoardPage
        face={{ name: chat.name, about: chat.description || undefined, photo: chat.photo, hue: chat.hue, cover: board?.meta?.cover ?? defaultCover(chat.id), members: chat.memberCount ?? chat.memberIds.length, faces }}
        top={top}
        under={under}
        comingUp={comingUp}
        start={board?.start ?? null}
        entries={entries}
        onBack={onBack}
        empty={empty}
        card={(e, wide, i) => (
          <BoardCard
            key={e.id}
            entry={e}
            wide={wide}
            index={i}
            author={e.by ? (e.by === me ? state.me : (state.users[e.by] ?? null)) : null}
            onMenu={(entry, at) => setMenu({ entry, ...at })}
            onTick={(entry, line) => void tick(entry, line)}
            canTick={!chat.exited}
            now={now}
            seenBy={e.pinned !== null || e.id === board?.start ? people(e.seen) : undefined}
            onSeen={(entry) => setSeenOpen(entry.id)}
          />
        )}
        foot={
          !chat.exited && !locked && entries && entries.length > 0 ? (
            <div className="pointer-events-none sticky bottom-0 flex justify-center bg-gradient-to-t from-background via-background/80 to-transparent pt-10 pb-[calc(env(safe-area-inset-bottom)+18px)]">
              <button type="button" onClick={() => setAdding(true)} className="metal metal-sheen pointer-events-auto flex h-12 items-center gap-2 rounded-full ps-4 pe-5 text-[15px] font-semibold transition-[scale] active:scale-[0.96]" data-board-add>
                <Plus size={19} strokeWidth={2.3} aria-hidden />
                {t("groups.board.add")}
              </button>
            </div>
          ) : null
        }
      />
      <Sheet open={!!seenOpen} onClose={() => setSeenOpen(null)} title={t("status.story.seenBy")} className="md:max-w-[420px]">
        <ul className="flex flex-col px-3 pb-5" data-board-seen-list>
          {people(board?.items.find((e) => e.id === seenOpen)?.seen).map((u) => (
            <li key={u.id} className="flex min-h-[56px] items-center gap-3 px-2">
              <Avatar name={u.name} hue={u.hue} photo={u.photo || undefined} size={40} />
              <span className="min-w-0 flex-1 truncate text-[16px] font-medium" dir="auto">{u.id === me ? t("common.you") : u.name}</span>
            </li>
          ))}
        </ul>
      </Sheet>
      {/* Add: the four kinds laid out as tiles, the drawer a plan's backgrounds come in. */}
      <Sheet open={adding} onClose={() => setAdding(false)} title={t("groups.board.addTitle")} className="md:max-w-[460px]">
        <KindTiles
          className="pb-3"
          onAdd={(kind) => {
            setAdding(false);
            setCompose({ kind });
          }}
        />
      </Sheet>
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={menu ? items(menu.entry) : []} anchor={menu ? { x: menu.x, y: menu.y } : null} />
      <ConfirmSheet state={confirm} onClose={() => setConfirm(null)} />
      {compose && <BoardCompose key={compose.n} chat={chat} kind={compose.kind} entry={compose.entry} onClose={() => setComposeState((c) => (c?.n === compose.n ? null : c))} onFailed={failed} />}
      {settings > 0 && <BoardSettings key={settings} chat={chat} onClose={() => setSettingsState((n) => (n === settings ? 0 : n))} />}
    </>
  );
}

// A board with nothing on it yet, drawn small: three notes pinned at angles, in their paper colours.
function PaperStack() {
  const note = "board-card absolute h-[30px] w-[26px] rounded-[7px]";
  return (
    <span aria-hidden className="relative me-1 h-[38px] w-[52px] shrink-0">
      <span className={cn(note, "start-0 top-[5px] -rotate-[9deg]")} style={toneStyle(2)} />
      <span className={cn(note, "start-[13px] top-[1px] rotate-[4deg]")} style={toneStyle(3)} />
      <span className={cn(note, "start-[25px] top-[6px] rotate-[11deg]")} style={toneStyle(1)}>
        <span className="absolute start-1/2 top-[3px] size-[5px] -translate-x-1/2 rounded-full bg-[#e5484d] shadow-[0_1px_1px_rgb(0_0_0/0.25)]" />
      </span>
    </span>
  );
}

// An empty board: the four kinds of thing it holds, each a way to add the first.
function BoardEmpty({ onAdd }: { onAdd: (kind: BoardKind) => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center pt-4 pb-6 text-center" data-board-empty>
      <h2 className="text-[19px] font-semibold tracking-[-0.015em]">{t("groups.board.emptyTitle")}</h2>
      <p className="mt-1 max-w-[330px] text-[14.5px] leading-snug text-muted-foreground">{t("groups.board.tileEmpty")}</p>
      <KindTiles onAdd={onAdd} className="mt-5 max-w-[420px]" />
    </div>
  );
}

// The four kinds as paper tiles, two by two: on an empty board, and in the drawer Add opens.
function KindTiles({ onAdd, className }: { onAdd: (kind: BoardKind) => void; className?: string }) {
  const { t } = useI18n();
  const reduce = useReduceMotion();
  const kinds: { kind: BoardKind; tone: number }[] = [
    { kind: "note", tone: 1 },
    { kind: "list", tone: 2 },
    { kind: "link", tone: 3 },
    { kind: "date", tone: 4 },
  ];
  return (
    <div className={cn("w-full", className)}>
      <div className="grid w-full grid-cols-2 gap-3">
        {kinds.map(({ kind, tone }, i) => {
          const Icon = BOARD_ICONS[kind];
          return (
            <motion.button
              key={kind}
              type="button"
              onClick={() => onAdd(kind)}
              initial={reduce ? false : { opacity: 0, y: 12, rotate: i % 2 ? 1.5 : -1.5 }}
              animate={{ opacity: 1, y: 0, rotate: i % 2 ? 1 : -1 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: "spring", stiffness: 380, damping: 30, delay: 0.05 * i }}
              style={toneStyle(tone)}
              className="board-card flex h-[104px] flex-col justify-between rounded-[20px] p-3.5 text-start"
              data-board-start={kind}
            >
              <Icon size={20} strokeWidth={1.9} aria-hidden className="opacity-70" />
              <span className="text-[15px] font-semibold">{t(`groups.board.start.${kind}`)}</span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
