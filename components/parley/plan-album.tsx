"use client";

// A plan's photos as an album, in a drawer of its own, after the trip-album reference Maan sent, in three steps:
//
// 1. Gathering. "Trip album" at the top, the plan's name huge and faint behind. The photos come up one after another from top
//    to bottom, small and pale, each growing into its colours where it lands, and then the people who took them. Held, the
//    people move to their places round the middle and hand their photos in, one flying after another onto a square of nine
//    while the count climbs; let go of too soon, it all drifts apart again. Once everything is in, the lines under it change
//    to how many photos over how many days, and who shot the most.
// 2. By person, a page that comes up over the drawer: a grey card each, newest first, with when, how many, their name, and
//    three of their photos fanned at its foot.
//    At the top of the page, one key: "Photos of me" (plan-me.tsx). What it makes is an album of its own that stays first; a starred
//    album stays right after it.
// 3. One person's: their photos big, one at a time, the ones either side pressed to slivers at its edges; the time it was taken
//    in a black tag standing on a ruler whose ticks rise like a hill towards the middle. Closed, the photo flies back into the
//    fan on its card.

import dynamic from "next/dynamic";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ChevronLeft, ChevronRight, Clock, Download, Ellipsis, Images, ScanFace, Star, Trash2, UserX, X } from "lucide-react";
import { spaced } from "@/lib/account-space";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { closeMatch, forgetMyFace, keepMyAlbum, lookThrough, myAlbum, myFace, type MyAlbum } from "@/lib/face/match";
import { FaceGlyph } from "./face-glyph";
import { IrisSweep } from "./iris";
import { PhotoRow } from "./photo-row";
import { useI18n } from "./i18n";
import { ActionMenu, Avatar, IconButton, Spinner, useLayer, useMounted, useReduceMotion } from "./ui";
import { keptPhotoUrl, photoForFaces, photoUrl } from "./plan-api";
import { RollingText } from "./plan-expense";

export type AlbumPhoto = { id: string; who: string; at: number };

const MeFlow = dynamic(() => import("./plan-me").then((m) => m.MeFlow), { ssr: false });
const MeAsk = dynamic(() => import("./plan-me").then((m) => m.MeAsk), { ssr: false });
// The album of one's own among those by person.
const ME = "\u0000me";

// The albums starred on this plan, in this browser.
const STARS = "parley-album-stars:";
function starsOf(plan: string): string[] {
  try {
    return (JSON.parse(localStorage.getItem(spaced(STARS + plan)) ?? "[]") as string[]).filter((x) => typeof x === "string");
  } catch {
    return [];
  }
}
function keepStars(plan: string, l: string[]) {
  try {
    if (l.length) localStorage.setItem(spaced(STARS + plan), JSON.stringify(l));
    else localStorage.removeItem(spaced(STARS + plan));
  } catch {}
}

// Small copies (and, asked for, full ones), fetched once and kept for the album's life.
function usePhotoUrls(planId: string, planKey: string, photos: AlbumPhoto[], small: boolean) {
  const [urls, setUrls] = useState<Record<string, string>>(() => Object.fromEntries(photos.map((p) => [p.id, keptPhotoUrl(p.id, small) ?? ""]).filter(([, u]) => u)));
  const ids = photos.map((p) => p.id).join(",");
  useEffect(() => {
    let live = true;
    for (const p of photos)
      void photoUrl(planId, planKey, p.id, small).then((u) => {
        if (live && u) setUrls((m) => (m[p.id] === u ? m : { ...m, [p.id]: u }));
      });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planId, planKey, ids, small]);
  return urls;
}

// A steady pseudo-random number for a photo, so its place in the scatter stays put between renders.
function seeded(id: string, n: number): number {
  let h = 2166136261 ^ n;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000;
}

// fullOf: the name a face's letters come from (yours, where the words say "You").
type Who = { nameOf: (w: string) => string; fullOf: (w: string) => string; hueOf: (w: string) => number; photoOf: (w: string) => string | undefined };
const UP = { type: "spring", visualDuration: 0.46, bounce: 0.06 } as const;

export function PlanAlbum({
  open,
  onClose,
  planId,
  planKey,
  title,
  photos,
  nameOf,
  fullOf = nameOf,
  hueOf,
  photoOf = () => undefined,
}: {
  open: boolean;
  onClose: () => void;
  planId: string;
  planKey: string;
  title: string;
  photos: AlbumPhoto[];
  nameOf: (who: string) => string;
  fullOf?: (who: string) => string;
  hueOf: (who: string) => number;
  photoOf?: (who: string) => string | undefined;
}) {
  const { t } = useI18n();
  const mounted = useMounted();
  const reduce = useReduceMotion();
  // The page by person over the drawer, and the person open over that.
  // The photos are held together only the first time this album is ever opened here; after that it opens on them, new ones or not.
  const [before, setBefore] = useState(false);
  const [cards, setCards] = useState(false);
  const [person, setPerson] = useState<{ who: string; closing: boolean } | null>(null);
  // Photos of me: what was found of me here (kept in this browser), the selfie and the look, and the ones it asks about.
  const [mine, setMine] = useState<MyAlbum | null>(null);
  const [finding, setFinding] = useState(false);
  const [asking, setAsking] = useState(false);
  // Just made: it lands with its fan opening and a light across it.
  const [fresh, setFresh] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      const known = albumOpened(planId);
      setBefore(known);
      setCards(known);
      setPerson(null);
      setMine(myAlbum(planId));
      setFinding(false);
      setAsking(false);
      setFresh(0);
    }
  }
  // Photos added since are looked through quietly, with the face kept from last time.
  const [catching, setCatching] = useState(false);
  const ids = photos.map((p) => p.id).join(",");
  useEffect(() => {
    const face = open && cards && !finding && mine ? myFace() : null;
    const all = ids.split(",").filter(Boolean);
    if (!face || !mine || all.every((id) => mine.seen.includes(id))) return;
    let live = true;
    setCatching(true);
    void lookThrough(all, face, mine, (id) => photoForFaces(planId, planKey, id), () => undefined, () => !live)
      .then((next) => {
        if (!live) return;
        keepMyAlbum(planId, next);
        setMine(next);
      })
      .catch(() => undefined)
      .finally(() => {
        closeMatch();
        if (live) setCatching(false);
      });
    return () => {
      live = false;
      setCatching(false);
    };
    // Once as the page comes, and again when photos do.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, cards, finding, ids, planId, planKey]);
  const change = useCallback(
    (to: (a: MyAlbum) => MyAlbum) =>
      setMine((a) => {
        if (!a) return a;
        const next = to(a);
        keepMyAlbum(planId, next);
        return next;
      }),
    [planId],
  );
  const answer = (id: string, yes: boolean) => change((a) => ({ ...a, maybe: a.maybe.filter((m) => m.id !== id), mine: yes ? [...a.mine.filter((x) => x !== id), id] : a.mine, no: yes ? a.no : [...a.no, id] }));
  const notMe = (id: string) => change((a) => {
    const own = { ...a.own };
    delete own[id];
    return { ...a, own, mine: a.mine.filter((x) => x !== id), no: [...a.no.filter((x) => x !== id), id] };
  });
  const myPhotos = useMemo(() => {
    const own = new Set(mine?.mine ?? []);
    return photos.filter((p) => own.has(p.id));
  }, [mine, photos]);
  const maybe = useMemo(() => (mine?.maybe ?? []).filter((m) => photos.some((p) => p.id === m.id)), [mine, photos]);
  const back = () => {
    if (person) setPerson((p) => p && { ...p, closing: true });
    else if (cards && !before) setCards(false);
    else onClose();
  };
  useLayer(open, back);
  const who: Who = { nameOf, fullOf, hueOf, photoOf };
  if (!mounted) return null;
  const sheet = "absolute inset-0 flex flex-col overflow-hidden rounded-t-[34px] text-[#111114] dark:text-white";
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div key="shade" className="fixed inset-0 z-[55] bg-black/35" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} />
      )}
      {open && (
        <motion.div
          key="album"
          role="dialog"
          aria-label={title}
          data-plan-album
          className="fixed inset-x-0 bottom-0 z-[56] mx-auto h-[calc(100dvh-env(safe-area-inset-top)-14px)] w-full max-w-[520px] overflow-hidden rounded-t-[34px] md:h-[min(860px,calc(100dvh-40px))]"
          initial={reduce ? { opacity: 0 } : { y: "100%" }}
          animate={reduce ? { opacity: 1 } : { y: 0 }}
          exit={reduce ? { opacity: 0 } : { y: "100%" }}
          transition={UP}
        >
          <motion.div className={cn(sheet, "bg-background")} initial={false} animate={cards && !reduce ? { scale: 0.95, y: 6 } : { scale: 1, y: 0 }} transition={UP}>
            {!before && <Gather planId={planId} planKey={planKey} title={title} photos={photos} who={who} onClose={onClose} onDone={() => setCards(true)} />}
            <motion.span aria-hidden className="pointer-events-none absolute inset-0 bg-black" initial={false} animate={{ opacity: cards ? 0.22 : 0 }} />
          </motion.div>
          <AnimatePresence>
            {cards && (
              <motion.div key="cards" className={cn(sheet, "top-2.5 bg-background dark:bg-card")} initial={reduce ? { opacity: 0 } : { y: "100%" }} animate={reduce ? { opacity: 1 } : { y: 0 }} exit={reduce ? { opacity: 0 } : { y: "100%" }} transition={UP}>
                <People planId={planId} planKey={planKey} title={title} photos={photos} who={who} mine={myPhotos} maybe={maybe.length} catching={catching} fresh={fresh} onFind={() => setFinding(true)} onAsk={() => setAsking(true)} away={!!person && !person.closing} onBack={() => (before ? onClose() : setCards(false))} onOpen={(w) => setPerson({ who: w, closing: false })} />
                {person && (
                  <Person
                    key={person.who}
                    planId={planId}
                    planKey={planKey}
                    who={person.who}
                    photos={(person.who === ME ? myPhotos : photos.filter((p) => p.who === person.who)).slice().sort((a, b) => a.at - b.at)}
                    name={person.who === ME ? t("chats.plan.me") : nameOf(person.who)}
                    mine={
                      person.who === ME
                        ? {
                            notMe,
                            again: () => {
                              setPerson(null);
                              setFinding(true);
                            },
                            forget: () => {
                              forgetMyFace();
                              setPerson(null);
                              setMine(null);
                            },
                          }
                        : undefined
                    }
                    closing={person.closing}
                    onBack={() => setPerson((p) => p && { ...p, closing: true })}
                    onGone={() => setPerson(null)}
                  />
                )}
                <AnimatePresence>
                  {finding && (
                    <MeFlow
                      key="find"
                      planId={planId}
                      planKey={planKey}
                      photos={photos}
                      onClose={() => setFinding(false)}
                      onDone={(a) => {
                        setMine(a);
                        setFinding(false);
                        setFresh((n) => n + 1);
                        if (!a.mine.length && a.maybe.length) setAsking(true);
                      }}
                    />
                  )}
                  {asking && maybe.length > 0 && <MeAsk key="ask" planId={planId} planKey={planKey} list={maybe} onAnswer={answer} onClose={() => setAsking(false)} />}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

// A piece of a sentence on the key's own glass ("[84] photos over [5 days]"): it tells, and takes no press.
function Chip({ children }: { children: ReactNode }) {
  return <span className="glass inline-flex h-[34px] text-foreground items-center gap-1.5 rounded-full px-3.5 align-middle text-[15.5px] font-semibold">{children}</span>;
}

// A sentence from a translation with chips in it: the translation is given markers for its placeholders and split on them,
// so each language keeps its own word order.
function Sentence({ text, parts }: { text: string; parts: Record<string, ReactNode> }) {
  const bits = text.split(/\u0001(\w)/);
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[15.5px] text-black/45 dark:text-white/50">
      {bits.map((b, i) => (i % 2 ? <span key={i}>{parts[b]}</span> : b.trim() ? <span key={i}>{b.trim()}</span> : null))}
    </p>
  );
}

function Faces({ ids, who, size = 20 }: { ids: string[]; who: Who; size?: number }) {
  return (
    <span className="flex -space-x-2">
      {ids.slice(0, 4).map((w) => (
        <span key={w} className="rounded-full">
          <Avatar name={who.fullOf(w)} hue={who.hueOf(w)} photo={who.photoOf(w)} size={size} />
        </span>
      ))}
    </span>
  );
}

// Three of the photos as a small loose stack, where an icon would be.
function MiniStack({ urls }: { urls: (string | undefined)[] }) {
  return (
    <span aria-hidden className="relative block h-[20px] w-[36px]" data-album-stack>
      {urls.slice(0, 3).map((u, i) => (
        <span key={i} className="absolute top-0 size-[20px] overflow-hidden rounded-[6px] bg-black/10" style={{ left: i * 8, rotate: `${(i - 1) * 11}deg`, zIndex: i === 1 ? 2 : 1 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {u && <img src={u} alt="" className="size-full object-cover" />}
        </span>
      ))}
    </span>
  );
}

// "5 days", in the person's language with its own plural, from the browser's own unit names.
function dayCount(locale: string, n: number): string {
  try {
    return new Intl.NumberFormat(locale, { style: "unit", unit: "day", unitDisplay: "long" }).format(n);
  } catch {
    return String(n);
  }
}

// Whether this album has been opened here before; asking marks it opened.
function albumOpened(id: string): boolean {
  try {
    const key = "parley-album-opened";
    const seen = (localStorage.getItem(key) ?? "").split(" ").filter(Boolean);
    if (seen.includes(id)) return true;
    localStorage.setItem(key, [...seen.slice(-199), id].join(" "));
  } catch {}
  return false;
}

// ---------- 1. Gathering ----------

// A name set as large as it goes: short words share a line, and the widest line runs a little past the drawer's sides. Up to
// four lines.
function bigWords(title: string, w: number): { lines: string[]; size: number } {
  const words = title.trim().split(/\s+/).filter(Boolean);
  const longest = Math.max(5, ...words.map((x) => [...x].length));
  const lines: string[] = [];
  for (const x of words) {
    const last = lines.at(-1);
    if (last && [...last].length + 1 + [...x].length <= longest) lines[lines.length - 1] = `${last} ${x}`;
    else lines.push(x);
  }
  const shown = lines.slice(0, 4);
  return { lines: shown, size: Math.min(200, (w * 1.08) / (Math.max(4, ...shown.map((x) => [...x].length)) * 0.55)) };
}

const GRID = 3;
const CELLS = GRID * GRID;
const FACE = 48;
type XY = { x: number; y: number };

// Where everything lies before it is gathered: the people out at the edges, the photos loose between them, none over another and
// no photo over a face or its name. Worked out as circles pushed apart, the faces staying where they are.
function scatter(tiles: AlbumPhoto[], people: string[], w: number, h: number) {
  const size = (id: string) => Math.max(54, Math.min(88, w * 0.19)) * (0.86 + seeded(id, 3) * 0.34);
  const n = people.length;
  const faces: XY[] = people.map((_, i) => {
    // One at the top, then down the two sides in turn, the last ones along the foot: near the edges, never in a row.
    if (i === 0) return { x: w * 0.5, y: 40 };
    const left = i % 2 === 1;
    const rows = Math.ceil((n - 1) / 2);
    const row = Math.floor((i - 1) / 2);
    const k = rows <= 1 ? 0.5 : row / (rows - 1);
    return { x: left ? 40 : w - 40, y: h * (0.3 + 0.52 * k) + (left ? -h * 0.05 : h * 0.05) };
  });
  const p = tiles.map((t, i) => {
    const a = i * 2.399963 + seeded(t.id, 1) * 0.6;
    const d = Math.sqrt((i + 0.6) / Math.max(1, tiles.length));
    return { x: w / 2 + Math.cos(a) * w * 0.34 * d, y: h * 0.52 + Math.sin(a) * h * 0.36 * d, r: size(t.id) * 0.62 };
  });
  for (let it = 0; it < 240; it++) {
    for (let i = 0; i < p.length; i++) {
      const a = p[i];
      for (let j = i + 1; j < p.length; j++) {
        const b = p[j];
        const dx = b.x - a.x || 0.1;
        const dy = b.y - a.y || 0.1;
        const d = Math.hypot(dx, dy);
        const over = (a.r + b.r + 6 - d) / 2;
        if (over > 0) {
          a.x -= (dx / d) * over;
          a.y -= (dy / d) * over;
          b.x += (dx / d) * over;
          b.y += (dy / d) * over;
        }
      }
      for (const f of faces) {
        // The face with its name under it, as one round.
        const dx = a.x - f.x || 0.1;
        const dy = a.y - (f.y + 8) || 0.1;
        const d = Math.hypot(dx, dy);
        const over = a.r + 42 - d;
        if (over > 0) {
          a.x += (dx / d) * over;
          a.y += (dy / d) * over;
        }
      }
      a.x = Math.max(a.r * 0.86 + 4, Math.min(w - a.r * 0.86 - 4, a.x));
      a.y = Math.max(a.r * 0.86 + 4, Math.min(h - a.r * 0.86 - 4, a.y));
    }
  }
  // The rounds above only stand for what is drawn: a tilted square and a face with a name as wide as its place. In a crowded
  // corner the one can still catch the other, so any photo that does steps away from it, a little smaller each time, until clear.
  const spots = p.map((s, i) => ({ x: s.x, y: s.y, size: size(tiles[i].id) }));
  for (const s of spots) {
    for (let step = 0; step < 24; step++) {
      const half = s.size * 0.58;
      const f = faces.find((f) => Math.abs(s.x - f.x) < half + 36 && s.y + half > f.y - FACE / 2 - 2 && s.y - half < f.y + FACE / 2 + 24);
      if (!f) break;
      s.x = Math.max(half + 4, Math.min(w - half - 4, s.x + (s.x < f.x ? -3 : 3)));
      s.y = Math.max(half + 4, Math.min(h - half - 4, s.y + (s.y < f.y ? -3 : 3)));
      s.size *= 0.96;
    }
  }
  return { faces, spots };
}

function Gather({ planId, planKey, title, photos, who, onClose, onDone }: { planId: string; planKey: string; title: string; photos: AlbumPhoto[]; who: Who; onClose: () => void; onDone: () => void }) {
  const { t, format, locale } = useI18n();
  const reduce = useReduceMotion();
  const total = photos.length;
  // Everyone who took one, the busiest first; past eight the rest are a count.
  const counts = useMemo(() => {
    const by = new Map<string, number>();
    for (const p of photos) by.set(p.who, (by.get(p.who) ?? 0) + 1);
    return [...by].map(([w, n]) => ({ who: w, n })).sort((a, b) => b.n - a.n);
  }, [photos]);
  const people = counts.map((c) => c.who);
  const seats = useMemo(() => (counts.length > 8 ? [...counts.slice(0, 7).map((c) => c.who), "+"] : counts.map((c) => c.who)), [counts]);
  // What lies loose at the start: some of each person's in turn, fewer when there are more faces to leave room for.
  const { tiles, rest } = useMemo(() => {
    const by = counts.map((c) => photos.filter((p) => p.who === c.who));
    const turn: AlbumPhoto[] = [];
    for (let i = 0; turn.length < total; i++) for (const l of by) if (l[i]) turn.push(l[i]);
    const loose = Math.min(total, seats.length > 6 ? 6 : seats.length > 4 ? 7 : CELLS - 1);
    return { tiles: turn.slice(0, loose), rest: turn.slice(loose) };
  }, [counts, photos, total, seats.length]);
  const urls = usePhotoUrls(planId, planKey, useMemo(() => [...tiles, ...rest].slice(0, 60), [tiles, rest]), true);
  const stage = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const read = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const w = box?.w ?? 390;
  const h = box?.h ?? 460;

  // How many are in. It starts at the ones already on the table; held it climbs to all, let go of it runs back down.
  const start = rest.length ? tiles.length : 0;
  const [count, setCount] = useState(start);
  const [held, setHeld] = useState(false);
  const all = count >= total;
  const [flights, setFlights] = useState<{ key: number; photo: AlbumPhoto; cell: number }[]>([]);
  // The photo each cell shows once one has landed on it.
  const [cells, setCells] = useState<Record<number, AlbumPhoto>>({});
  const seq = useRef(0);
  // How many have been handed in since the hold began: they come faster and faster, the wait shrinking to a flutter and then more
  // at a time, so hundreds are in within a few seconds.
  const beat = useRef(0);
  useEffect(() => {
    if (all || (!held && count <= start)) return;
    const id = window.setTimeout(
      () => {
        if (held) beat.current += 1;
        else beat.current = 0;
        const next = held ? Math.min(total, count + Math.floor(1.16 ** Math.max(0, beat.current - 14))) : Math.max(start, count - Math.max(1, Math.round((count - start) / 8)));
        setCount(next);
        if (!held) return;
        haptic(next === total ? "success" : "light");
        const photo = rest[next - start - 1];
        if (photo) {
          seq.current += 1;
          const n = seq.current;
          // Round the square, the middle in its turn, so no cell sits still while its neighbours change.
          setFlights((f) => [...f.slice(-10), { key: n, photo, cell: n <= CELLS - tiles.length ? tiles.length + n - 1 : (n * 4) % CELLS }]);
        }
      },
      held ? (count === start ? 520 : Math.max(34, 190 * 0.88 ** beat.current)) : 26,
    );
    return () => window.clearTimeout(id);
  }, [held, count, all, rest, start, tiles.length, total]);
  const together = held || all;
  const press = () => (all ? undefined : (haptic("rigid"), setHeld(true)));
  const release = () => {
    if (all) return;
    setHeld(false);
    if (held) setCells({});
  };
  const days = total ? Math.max(1, Math.round((Math.max(...photos.map((p) => p.at)) - Math.min(...photos.map((p) => p.at))) / 86_400_000) + 1) : 0;
  const { faces, spots } = useMemo(() => scatter(tiles, seats, w, h), [tiles, seats, w, h]);
  // The square in the middle, and the people's places round it: evenly along a square just outside it, so with four they are at
  // its sides and with more they go on round its corners, never over it.
  const gap = 8;
  const cell = Math.max(44, Math.min(86, (Math.min(w - 2 * 84, h - 2 * 86) - 2 * gap) / GRID));
  const gridW = GRID * cell + (GRID - 1) * gap;
  const mid = { x: w / 2, y: h / 2 - 4 };
  const cellAt = (i: number): XY => ({ x: mid.x - gridW / 2 + (i % GRID) * (cell + gap), y: mid.y - gridW / 2 + Math.floor(i / GRID) * (cell + gap) });
  const place = (i: number): XY => {
    const a = -Math.PI / 2 - (i / Math.max(1, seats.length)) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const reach = (gridW / 2) / Math.max(Math.abs(c), Math.abs(s)) + 42;
    return { x: Math.max(34, Math.min(w - 34, mid.x + c * reach)), y: Math.max(28, Math.min(h - 40, mid.y + s * reach + (s < -0.4 ? -12 : 0))) };
  };
  const M = "\u0001";
  const ready = !!box;
  const come = (y: number) => (reduce ? 0 : 0.18 + (y / h) * 0.75);
  const giving = flights.length ? flights[flights.length - 1].photo.who : null;
  const bigName = useMemo(() => bigWords(title, w), [title, w]);
  const stack = [tiles[0], tiles[1], tiles[2]].map((p) => p && urls[p.id]);
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="relative z-20 flex shrink-0 items-center px-3.5 pt-3.5">
        <IconButton label={t("common.close")} icon={X} onClick={onClose} />
        <p className="min-w-0 flex-1 truncate text-center text-[17px] font-semibold">{t("chats.plan.albumTitle")}</p>
        <span className="size-11" />
      </div>
      {/* The plan's name, as large as the drawer is wide and a little more, a word to a line, faint behind everything. */}
      <p aria-hidden dir="auto" data-album-name className="pointer-events-none absolute inset-x-[-10%] top-[50px] text-center leading-[0.84] font-black tracking-[-0.06em] text-foreground/[0.07]" style={{ fontSize: bigName.size }}>
        {bigName.lines.map((x, i) => (
          <span key={i} className="block whitespace-nowrap">
            {x}
          </span>
        ))}
      </p>
      <div
        ref={stage}
        className="relative z-10 min-h-0 flex-1 touch-none select-none [perspective:900px] [-webkit-touch-callout:none]"
        onContextMenu={(e) => e.preventDefault()}
        onPointerDown={press}
        onPointerUp={release}
        onPointerCancel={release}
        onPointerLeave={release}
        data-album-stage
      >
        {ready &&
          tiles.map((p, i) => {
            const s = spots[i];
            const g = cellAt(i % CELLS);
            const [r1, r2, r3] = [seeded(p.id, 1), seeded(p.id, 2), seeded(p.id, 3)];
            const at = together
              ? { x: g.x, y: g.y, width: cell, height: cell, rotateX: 0, rotateY: 0, rotateZ: 0, borderRadius: cell * 0.26 }
              : { x: s.x - s.size / 2, y: s.y - s.size / 2, width: s.size, height: s.size, rotateX: (r1 - 0.5) * 34, rotateY: (r2 - 0.5) * 40, rotateZ: (r3 - 0.5) * 24, borderRadius: s.size * 0.24 };
            const top = cells[i % CELLS];
            return (
              <motion.div
                key={p.id}
                className="absolute top-0 left-0 overflow-hidden bg-black/[0.07] will-change-transform dark:bg-white/[0.08]"
                // Small, pale and out of focus at first, then up to its size and into its colours.
                initial={reduce ? false : { ...at, scale: 0.18, opacity: 0, filter: "saturate(0) brightness(1.7) blur(6px)" }}
                animate={{ ...at, scale: 1, opacity: 1, filter: "saturate(1) brightness(1) blur(0px)" }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : {
                        type: "spring",
                        stiffness: together ? 150 : 95,
                        damping: together ? 19 : 14,
                        delay: together ? i * 0.035 : 0,
                        scale: { type: "spring", stiffness: 120, damping: 14, delay: count > start || together ? 0 : come(s.y) },
                        opacity: { duration: 0.35, delay: together ? 0 : come(s.y) },
                        filter: { duration: 0.9, ease: "easeOut", delay: together ? 0 : come(s.y) + 0.12 },
                      }
                }
                data-album-tile={together ? "in" : "out"}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {urls[p.id] && <img src={urls[p.id]} alt="" draggable={false} className="size-full object-cover" />}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {top && together && urls[top.id] && <img src={urls[top.id]} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />}
                <span aria-hidden className="absolute inset-0 rounded-[inherit] shadow-[inset_0_1.5px_1px_rgb(255_255_255/0.4),inset_0_-3px_6px_rgb(0_0_0/0.16)]" />
              </motion.div>
            );
          })}
        {/* Cells with no loose photo of their own fill as the first one lands. */}
        {together &&
          Array.from({ length: CELLS }, (_, i) => i)
            .slice(tiles.length)
            .map((i) =>
              cells[i] && urls[cells[i].id] ? (
                <span key={i} className="absolute overflow-hidden" style={{ left: cellAt(i).x, top: cellAt(i).y, width: cell, height: cell, borderRadius: cell * 0.26 }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={urls[cells[i].id]} alt="" draggable={false} className="size-full object-cover" />
                </span>
              ) : null,
            )}
        {/* A photo on its way from the one who took it to the pile. */}
        {flights.map((f) => {
          const seat = Math.max(0, seats.indexOf(f.photo.who) < 0 ? seats.length - 1 : seats.indexOf(f.photo.who));
          const from = place(seat);
          const to = cellAt(f.cell);
          const turn = (seeded(f.photo.id, 5) - 0.5) * 70;
          return (
            <motion.div
              key={f.key}
              className="absolute top-0 left-0 z-[5] overflow-hidden bg-black/10"
              style={{ width: cell, height: cell, borderRadius: cell * 0.26 }}
              initial={{ x: from.x - cell / 2, y: from.y - cell / 2, scale: 0.2, rotate: turn, opacity: 0 }}
              animate={{ x: to.x, y: to.y, scale: [0.2, 1.16, 1], rotate: 0, opacity: 1 }}
              transition={{ duration: reduce ? 0 : 0.5, ease: [0.3, 0.7, 0.2, 1], opacity: { duration: 0.12 } }}
              onAnimationComplete={() => {
                setCells((c) => ({ ...c, [f.cell]: f.photo }));
                setFlights((l) => l.filter((x) => x.key !== f.key));
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {urls[f.photo.id] && <img src={urls[f.photo.id]} alt="" draggable={false} className="size-full object-cover" />}
            </motion.div>
          );
        })}
        {/* The people, up after the photos; held, they go to their places round the square and lean in as they hand one over. */}
        {ready &&
          seats.map((id, i) => {
            const at = together ? place(i) : faces[i];
            const lean = together && giving === id && !all;
            return (
              <motion.div
                key={id}
                className="pointer-events-none absolute top-0 left-0 z-10 flex w-[76px] flex-col items-center"
                initial={reduce ? false : { x: at.x - 38, y: at.y - FACE / 2, scale: 0.3, opacity: 0 }}
                animate={{ x: at.x - 38, y: at.y - FACE / 2, scale: 1, opacity: 1 }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 120, damping: 17, scale: { type: "spring", stiffness: 260, damping: 17, delay: together ? 0 : 1.05 + i * 0.08 }, opacity: { duration: 0.2, delay: together ? 0 : 1.05 + i * 0.08 } }}
                data-album-face={id}
              >
                <motion.span className="rounded-full" animate={{ scale: lean ? 0.88 : 1, x: lean ? (mid.x - at.x) * 0.06 : 0, y: lean ? (mid.y - at.y) * 0.06 : 0 }} transition={{ type: "spring", stiffness: 500, damping: 18 }}>
                  {id === "+" ? (
                    <span className="grid place-items-center rounded-full bg-[#111114] text-[15px] font-semibold text-white dark:bg-white dark:text-[#111]" style={{ width: FACE, height: FACE }}>
                      +{format.number(people.length - 7)}
                    </span>
                  ) : (
                    <Avatar name={who.fullOf(id)} hue={who.hueOf(id)} photo={who.photoOf(id)} size={FACE} />
                  )}
                </motion.span>
                {id !== "+" && <span className="mt-0.5 max-w-full truncate text-[10.5px] leading-[12px] font-medium opacity-70">{who.nameOf(id)}</span>}
              </motion.div>
            );
          })}
      </div>
      <div className="relative z-20 flex shrink-0 flex-col items-center gap-4 px-5 pt-1 pb-[calc(env(safe-area-inset-bottom)+22px)]">
        <button
          type="button"
          onPointerDown={press}
          onPointerUp={release}
          onPointerCancel={release}
          onPointerLeave={release}
          onContextMenu={(e) => e.preventDefault()}
          onClick={() => all && !held && onDone()}
          onPointerUpCapture={() => all && held && setHeld(false)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              if (all) onDone();
              else setCount(total);
            }
          }}
          className="glass flex h-[46px] items-center gap-1 rounded-full px-6 text-[15.5px] font-semibold transition-transform select-none [-webkit-touch-callout:none] active:scale-[0.95]"
          data-album-gather
        >
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={all ? "all" : held ? "going" : "hold"} className="flex items-center gap-1" initial={{ opacity: 0, y: 10, filter: "blur(4px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -10, filter: "blur(4px)" }}>
              {all ? (
                <>
                  {t("chats.plan.albumSeeAll", { count: format.number(total) })} <ChevronRight size={17} strokeWidth={2.4} aria-hidden className="rtl:-scale-x-100" />
                </>
              ) : held ? (
                t("chats.plan.albumGathering")
              ) : (
                t("chats.plan.albumHold")
              )}
            </motion.span>
          </AnimatePresence>
        </button>
        <div className="grid min-h-[74px] w-full justify-items-center">
          <AnimatePresence initial={false}>
            {all ? (
              <motion.div key="done" className="flex flex-col items-center gap-2.5 [grid-area:1/1]" initial={{ opacity: 0, y: 26, filter: "blur(8px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0 }} transition={{ type: "spring", visualDuration: 0.45, bounce: 0.1, delay: 0.24 }}>
                <Sentence
                  text={t("chats.plan.albumLine3", { photos: `${M}p`, days: `${M}d` })}
                  parts={{
                    p: (
                      <Chip>
                        <MiniStack urls={stack} /> {format.number(total)}
                      </Chip>
                    ),
                    d: <Chip>{dayCount(locale, days)}</Chip>,
                  }}
                />
                {counts[0] && (
                  <Sentence
                    text={t("chats.plan.albumLine4", { name: `${M}n`, count: `${M}c` })}
                    parts={{
                      n: (
                        <Chip>
                          <Avatar name={who.fullOf(counts[0].who)} hue={who.hueOf(counts[0].who)} photo={who.photoOf(counts[0].who)} size={20} /> {who.nameOf(counts[0].who)}
                        </Chip>
                      ),
                      c: <Chip>{format.number(counts[0].n)}</Chip>,
                    }}
                  />
                )}
              </motion.div>
            ) : (
              <motion.div key="going" className="flex flex-col items-center gap-2.5 [grid-area:1/1]" initial={{ opacity: 0 }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: 30, filter: "blur(8px)" }} transition={{ duration: 0.3 }}>
                <Sentence
                  text={t("chats.plan.albumLine1", { friends: `${M}f`, photos: `${M}p` })}
                  parts={{
                    f: (
                      <Chip>
                        <Faces ids={people} who={who} /> {people.length > 1 ? t("chats.plan.albumFriends", { count: format.number(people.length) }) : who.nameOf(people[0] ?? "")}
                      </Chip>
                    ),
                    p: (
                      <Chip>
                        <MiniStack urls={stack} /> {format.number(total)}
                      </Chip>
                    ),
                  }}
                />
                {/* Only while they gather: before that, the line above already says how many there are. */}
                {count > start && (
                  <Sentence
                    text={t("chats.plan.albumLine2", { count: `${M}c` })}
                    parts={{
                      c: (
                        <Chip>
                          <RollingText text={format.number(count)} />
                        </Chip>
                      ),
                    }}
                  />
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

// ---------- 2. By person ----------

function People({ planId, planKey, title, photos, who, mine, maybe, catching, fresh, onFind, onAsk, away, onBack, onOpen }: { planId: string; planKey: string; title: string; photos: AlbumPhoto[]; who: Who; mine: AlbumPhoto[]; maybe: number; catching: boolean; fresh: number; onFind: () => void; onAsk: () => void; away: boolean; onBack: () => void; onOpen: (who: string) => void }) {
  const { t, format } = useI18n();
  const groups = useMemo(() => {
    const by = new Map<string, AlbumPhoto[]>();
    for (const p of photos) by.set(p.who, [...(by.get(p.who) ?? []), p]);
    return [...by].map(([w, list]) => ({ who: w, list: list.sort((a, b) => b.at - a.at) })).sort((a, b) => b.list[0].at - a.list[0].at);
  }, [photos]);
  const [stars, setStars] = useState(() => starsOf(planId));
  const star = (w: string) => {
    const on = !stars.includes(w);
    haptic(on ? "success" : "light");
    const next = on ? [...stars, w] : stars.filter((x) => x !== w);
    setStars(next);
    keepStars(planId, next);
  };
  // Mine first, then those starred, then the rest, the newest first in each.
  const cards = useMemo(() => {
    const own = mine.length ? [{ who: ME, list: [...mine].sort((a, b) => b.at - a.at) }] : [];
    return [...own, ...groups.filter((g) => stars.includes(g.who)), ...groups.filter((g) => !stars.includes(g.who))];
  }, [groups, mine, stars]);
  const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (fresh) scroll.current?.scrollTo({ top: 0 });
  }, [fresh]);
  const urls = usePhotoUrls(planId, planKey, useMemo(() => [...new Map(cards.flatMap((g) => g.list.slice(0, 3)).map((p) => [p.id, p])).values()], [cards]), true);
  // The card pressed dips, then lifts, as the page lets go of everything on it.
  const [chosen, setChosen] = useState<string | null>(null);
  const pick = (w: string) => {
    haptic("rigid");
    setChosen(w);
    window.setTimeout(() => onOpen(w), 150);
  };
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex shrink-0 items-center justify-between px-3.5 pt-3.5">
        <IconButton label={t("common.back")} icon={ChevronLeft} mirror onClick={onBack} />
        <AnimatePresence initial={false} mode="popLayout">
          {!away && mine.length === 0 && (
            <motion.button key="find" type="button" onClick={maybe ? onAsk : onFind} className="bar-button flex h-11 items-center gap-2 rounded-full ps-3 pe-4 text-[15.5px] font-semibold active:scale-[0.96]" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }} transition={{ type: "spring", visualDuration: 0.34, bounce: 0.2 }} data-album-find>
              <FaceGlyph state="idle" size={23} />
              {t(maybe ? "chats.plan.meAsk" : "chats.plan.me")}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
      <motion.div className="flex min-h-0 flex-1 flex-col" initial={false} animate={away ? { opacity: 0, filter: "blur(8px)", scale: 1.02 } : { opacity: 1, filter: "blur(0px)", scale: 1 }} transition={{ duration: 0.34, ease: [0.32, 0.72, 0, 1] }}>
        <div className="shrink-0 pt-0.5 pb-4 text-center">
          <p dir="auto" className="truncate px-6 text-[21px] font-bold tracking-[-0.02em]">
            {title}
          </p>
          <p className="mt-0.5 text-[14px] text-black/45 dark:text-white/50">{t("chats.plan.albumSub", { count: format.number(photos.length), people: format.number(groups.length) })}</p>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-[calc(env(safe-area-inset-bottom)+24px)]" ref={scroll} data-album-people>
          {cards.map((g, gi) => (
            <motion.div
              key={g.who === ME ? `me${fresh}` : g.who}
              layout="position"
              className="group relative mb-3 h-[252px] w-full overflow-hidden rounded-[28px] bg-foreground/[0.05] dark:bg-white/[0.07]"
              initial={g.who === ME && fresh ? { opacity: 0, y: -90, scale: 0.86 } : { opacity: 0, y: 46 }}
              animate={{ opacity: 1, y: 0, scale: chosen === g.who && !away ? [null, 0.94, 1.02] : 1 }}
              transition={{ type: "spring", visualDuration: 0.5, bounce: 0.12, delay: chosen ? 0 : 0.08 + Math.min(gi, 5) * 0.06, scale: g.who === ME && fresh && !chosen ? { type: "spring", visualDuration: 0.6, bounce: 0.3 } : { duration: 0.3, ease: "easeOut" }, layout: { type: "spring", visualDuration: 0.5, bounce: 0.14 } }}
              whileTap={{ scale: 0.95 }}
              onAnimationComplete={() => chosen === g.who && !away && setChosen(null)}
              data-album-person={g.who === ME ? "me" : g.who}
            >
              <button type="button" onClick={() => pick(g.who)} className="absolute inset-0 flex w-full flex-col px-4 pt-3.5 text-center">
                <span className="flex items-center gap-3 text-[13.5px] font-medium text-black/60 dark:text-white/60">
                  <span className="flex items-center gap-1.5">
                    <Clock size={14} strokeWidth={2.2} aria-hidden /> {format.dayLabel(g.list[0].at)}
                  </span>
                  <span className="flex items-center gap-1.5 tabular-nums">
                    <Images size={14} strokeWidth={2.2} aria-hidden /> {format.number(g.list.length)}
                  </span>
                  {g.who === ME && catching && <Spinner />}
                </span>
                <span dir="auto" className="mt-1.5 block w-full truncate text-[21px] font-bold tracking-[-0.02em]">
                  {g.who === ME ? t("chats.plan.me") : who.nameOf(g.who)}
                </span>
                <Fan list={g.list.slice(0, 3)} urls={urls} delay={(g.who === ME && fresh ? 0.36 : 0.2) + Math.min(gi, 5) * 0.06} />
              </button>
              {g.who === ME ? (
                <>
                  {maybe > 0 && (
                    <button type="button" onClick={onAsk} className="metal absolute end-3 top-2.5 z-[4] flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold after:absolute after:-inset-1.5 active:scale-95" data-album-ask-open>
                      {t("chats.plan.meAsk")} <span className="tabular-nums opacity-60">{format.number(maybe)}</span>
                    </button>
                  )}
                  {fresh > 0 && <IrisSweep play={fresh} duration={1.3} />}
                </>
              ) : (
                <button type="button" aria-pressed={stars.includes(g.who)} aria-label={t(stars.includes(g.who) ? "thread.msg.unstar" : "thread.msg.star")} onClick={() => star(g.who)} className={cn("absolute end-1.5 top-1 z-[4] grid size-10 place-items-center rounded-full transition-[color,scale] duration-200 active:scale-75", stars.includes(g.who) ? "text-[#f5a800]" : "text-foreground/40 hover:text-foreground/70")} data-album-star>
                  <motion.span key={String(stars.includes(g.who))} initial={stars.includes(g.who) ? { scale: 0.4, rotate: -40 } : false} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", visualDuration: 0.4, bounce: 0.5 }}>
                    <Star size={20} strokeWidth={2} fill={stars.includes(g.who) ? "currentColor" : "none"} aria-hidden />
                  </motion.span>
                </button>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}

// Their newest three, standing at the card's foot like cards in a hand: the middle one in front, upright, and the other two
// behind it, leaning away and set a little lower.
function Fan({ list, urls, delay }: { list: AlbumPhoto[]; urls: Record<string, string>; delay: number }) {
  // The newest is the one in front.
  const order = list.length === 3 ? [list[1], list[0], list[2]] : list;
  return (
    <span className="absolute inset-x-0 bottom-0 block h-[156px]">
      {order.map((p, i) => {
        const off = order.length === 3 ? i - 1 : order.length === 2 ? i - 0.5 : 0;
        const front = off === 0;
        return (
          <motion.span
            key={p.id}
            data-album-fan={front || order.length < 3 ? "front" : undefined}
            className="absolute top-0 left-1/2 block h-[176px] w-[112px] overflow-hidden rounded-[17px] bg-black/10"
            style={{ zIndex: front ? 3 : 1, marginLeft: -56 }}
            initial={{ y: 150, x: 0, rotate: 0 }}
            animate={{ y: front ? 6 : 24, x: off * 98, rotate: off * 9 }}
            transition={{ type: "spring", stiffness: 170, damping: 19, delay: delay + (front ? 0 : 0.09) }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {urls[p.id] && <img src={urls[p.id]} alt="" draggable={false} className="size-full object-cover" />}
          </motion.span>
        );
      })}
    </span>
  );
}

// ---------- 3. One person's, one at a time ----------

const TICK = 9;
// Ticks between one photo and the next on the ruler.
const PER = 5;

function Person({ planId, planKey, who, photos, name, mine, closing, onBack, onGone }: { planId: string; planKey: string; who: string; photos: AlbumPhoto[]; name: string; mine?: { notMe: (id: string) => void; again: () => void; forget: () => void }; closing: boolean; onBack: () => void; onGone: () => void }) {
  const { t, format, locale } = useI18n();
  const reduce = useReduceMotion();
  const small = usePhotoUrls(planId, planKey, photos, true);
  const [at, setAt] = useState(0);
  // Full pictures only for the one showing and its neighbours.
  const near = useMemo(() => photos.slice(Math.max(0, at - 1), at + 2), [photos, at]);
  const full = usePhotoUrls(planId, planKey, near, false);
  const [big, setBig] = useState<string | null>(null);
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [saving, setSaving] = useState(false);
  // All of them at once: handed to the phone (which can keep them with its own photos), or saved one after another.
  const saveAll = async () => {
    setSaving(true);
    try {
      const files: File[] = [];
      for (const [i, p] of photos.entries()) {
        const u = await photoUrl(planId, planKey, p.id, false);
        if (u) files.push(new File([await (await fetch(u)).blob()], `photo-${i + 1}.jpg`, { type: "image/jpeg", lastModified: p.at }));
      }
      if (!files.length) return;
      if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files })) await navigator.share({ files }).catch(() => undefined);
      else
        for (const f of files) {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(f);
          a.download = f.name;
          a.click();
          await new Promise((r) => setTimeout(r, 180));
          URL.revokeObjectURL(a.href);
        }
      haptic("success");
    } finally {
      setSaving(false);
    }
  };
  // One that isn't me after all: gone from here, and the one after it takes its place.
  const drop1 = (id: string) => {
    if (n <= 1) onBack();
    else if (at === n - 1) go(at - 1);
    mine?.notMe(id);
  };
  const root = useRef<HTMLDivElement>(null);
  const row = useRef<HTMLDivElement>(null);
  const cards = useRef(new Map<number, HTMLElement>());
  const ruler = useRef<HTMLDivElement>(null);
  const ticks = useRef<HTMLDivElement>(null);
  // Where the row stands, as a photo number with a fraction, moved by a spring to the photo picked and by a finger on the ruler
  // or the row. Everything (the row, the ruler) is drawn from it.
  const pos = useRef(0);
  // How far the row moves for one photo.
  const stepPx = useRef(300);
  const speed = useRef(0);
  const goal = useRef(0);
  const finger = useRef(false);
  const frame = useRef(0);
  const n = photos.length;
  const draw = () => {
    const el = row.current;
    if (!el) return;
    const W = Math.min(el.clientWidth - 2 * 32, (el.clientHeight - 4) * 0.79, 380);
    const H = Math.min(el.clientHeight, W / 0.79);
    const rtl = document.dir === "rtl" ? -1 : 1;
    stepPx.current = W + 12;
    for (const [i, c] of cards.current) {
      const off = i - pos.current;
      // Side by side, each its whole size: only the row moves, with the finger.
      const x = off * (W + 12);
      c.style.width = `${W.toFixed(1)}px`;
      c.style.height = `${H.toFixed(1)}px`;
      c.style.transform = `translate(calc(-50% + ${(x * rtl).toFixed(1)}px), -50%)`;
      c.style.visibility = Math.abs(off) > 1.7 ? "hidden" : "visible";
    }
    const r = ticks.current;
    if (r) {
      const mid = (r.parentElement?.clientWidth ?? 300) / 2;
      for (const [i, k] of (Array.from(r.children) as HTMLElement[]).entries()) {
        const x = (i / PER - pos.current) * PER * TICK;
        const far = Math.abs(x) / mid;
        // A hill: tall by the middle, falling away to the ends.
        const tall = 7 + 17 * Math.exp(-((x / 44) ** 2));
        k.style.transform = `translateX(${(mid + x * rtl).toFixed(1)}px) scaleY(${(tall / 24).toFixed(3)})`;
        k.style.opacity = far > 1 ? "0" : ((i % PER === 0 ? 0.62 : 0.3) * (1 - far * far)).toFixed(2);
      }
    }
  };
  const run = () => {
    cancelAnimationFrame(frame.current);
    let last = 0;
    const step = (now: number) => {
      const dt = last ? Math.min(0.032, (now - last) / 1000) : 1 / 60;
      last = now;
      if (!finger.current) {
        // A long way to go is covered in the same time as a short one.
        speed.current += ((goal.current - pos.current) * 420 - speed.current * 41) * dt;
        pos.current += speed.current * dt;
        if (Math.abs(goal.current - pos.current) < 0.002 && Math.abs(speed.current) < 0.02) {
          pos.current = goal.current;
          speed.current = 0;
          draw();
          return;
        }
      } else speed.current *= 0.86;
      draw();
      frame.current = requestAnimationFrame(step);
    };
    frame.current = requestAnimationFrame(step);
  };
  const go = (to: number) => {
    const next = Math.max(0, Math.min(n - 1, to));
    if (next !== at) haptic("light");
    setAt(next);
    goal.current = next;
    if (reduce) {
      pos.current = next;
      speed.current = 0;
      draw();
    } else run();
  };
  // Follows a finger: `per` pixels a photo.
  const pull = useRef<{ x: number; from: number; per: number; moved: boolean; last: number } | null>(null);
  const down = (e: React.PointerEvent, per: number) => {
    pull.current = { x: e.clientX, from: pos.current, per, moved: false, last: e.clientX };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const drag = (e: React.PointerEvent) => {
    const p = pull.current;
    if (!p) return;
    const dx = (e.clientX - p.x) * (document.dir === "rtl" ? -1 : 1);
    if (!p.moved && Math.abs(dx) < 5) return;
    if (!p.moved) {
      p.moved = true;
      finger.current = true;
      run();
    }
    const was = pos.current;
    pos.current = Math.max(-0.35, Math.min(n - 1 + 0.35, p.from - dx / p.per));
    speed.current = (pos.current - was) * 22;
    const now = Math.max(0, Math.min(n - 1, Math.round(pos.current)));
    if (now !== at) {
      haptic("selection");
      setAt(now);
    }
  };
  const drop = (e: React.PointerEvent) => {
    const p = pull.current;
    pull.current = null;
    finger.current = false;
    if (!p) return;
    if (p.moved) {
      // A light flick, or a fifth of the way across, is enough for the next one.
      const gone = pos.current - p.from;
      const way = Math.sign(gone);
      if (Math.abs(speed.current) > 0.5 && Math.sign(speed.current) === way) return go(way > 0 ? Math.ceil(pos.current) : Math.floor(pos.current));
      if (Math.abs(gone) < 1 && Math.abs(gone) > 0.2) return go(Math.round(p.from + way));
      return go(Math.round(pos.current));
    }
    // A tap: a sliver brings its photo in, the photo itself fills the screen, the ruler goes to the tick.
    if (ruler.current?.contains(e.currentTarget)) {
      const r = ruler.current.getBoundingClientRect();
      return go(Math.round(pos.current + ((e.clientX - r.left - r.width / 2) * (document.dir === "rtl" ? -1 : 1)) / (PER * TICK)));
    }
    const hit = document.elementsFromPoint(e.clientX, e.clientY).map((el) => (el as HTMLElement).closest<HTMLElement>("[data-album-photo]")).find(Boolean);
    const i = hit ? photos.findIndex((x) => x.id === hit.dataset.albumPhoto) : -1;
    if (i === at) setBig(photos[i].id);
    else if (i >= 0) go(i);
    else {
      const r = e.currentTarget.getBoundingClientRect();
      go(at + (e.clientX < r.left + r.width / 2 ? -1 : 1) * (document.dir === "rtl" ? -1 : 1));
    }
  };
  useLayoutEffect(() => {
    draw();
    const el = row.current;
    if (!el) return;
    const ro = new ResizeObserver(() => draw());
    ro.observe(el);
    // In from the left, out of focus as it moves; its neighbours come after it.
    if (!reduce)
      for (const [i, c] of cards.current)
        c.animate(
          i === 0
            ? [
                { translate: "-40% 0", opacity: 0 },
                { translate: "0 0", opacity: 1 },
              ]
            : [{ translate: "46px 0", opacity: 0 }, { translate: "0 0", opacity: i === 1 ? 1 : 0 }],
          { duration: 320, delay: i === 0 ? 0 : 90, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" },
        );
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame.current);
    };
    // Once, as it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Closing: the photo showing flies up into the front of the fan on its card, and the page under it comes back.
  useEffect(() => {
    if (!closing) return;
    cancelAnimationFrame(frame.current);
    const card = cards.current.get(at);
    const fan = root.current?.parentElement?.querySelector<HTMLElement>(`[data-album-person="${CSS.escape(who === ME ? "me" : who)}"] [data-album-fan]`);
    if (reduce || !card || !fan) {
      const id = window.setTimeout(onGone, 180);
      return () => window.clearTimeout(id);
    }
    const a = card.getBoundingClientRect();
    const b = fan.getBoundingClientRect();
    for (const [i, c] of cards.current) if (i !== at) c.animate([{ opacity: c.style.opacity }, { opacity: 0 }], { duration: 160, fill: "forwards" });
    const fly = card.animate(
      [
        { translate: "0 0", scale: "1", filter: "blur(0px)", opacity: 1 },
        { filter: "blur(3px)", opacity: 1, offset: 0.55 },
        { translate: `${b.left + b.width / 2 - a.left - a.width / 2}px ${b.top + b.height / 2 - a.top - a.height / 2}px`, scale: `${b.width / a.width} ${b.height / a.height}`, filter: "blur(0px)", opacity: 0.9 },
      ],
      { duration: 460, easing: "cubic-bezier(0.5, 0, 0.2, 1)", fill: "forwards" },
    );
    fly.onfinish = onGone;
    return () => fly.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [closing]);
  const cur = photos[at];
  const span = Math.max(1, (photos[n - 1]?.at ?? 0) - (photos[0]?.at ?? 0));
  const days = n ? Math.max(1, Math.round(span / 86_400_000) + 1) : 0;
  const day = cur ? new Intl.DateTimeFormat(locale, { month: "short", day: "numeric" }).format(cur.at) : "";
  const words = { initial: reduce ? { opacity: 0 } : { opacity: 0, filter: "blur(12px)", scale: 0.97 }, animate: closing ? { opacity: 0, filter: "blur(8px)", scale: 1 } : { opacity: 1, filter: "blur(0px)", scale: 1 } };
  return (
    <div ref={root} className="absolute inset-0 flex flex-col">
      <div className="flex shrink-0 items-center justify-between px-3.5 pt-3.5">
        <IconButton label={t("common.back")} icon={ChevronLeft} mirror onClick={onBack} />
        {!closing && (
          <span className="flex gap-2">
            <IconButton label={t("chats.plan.saveAll")} icon={Download} onClick={() => void saveAll()} disabled={saving} data-album-save-all />
            {mine && (
              <IconButton
                label={t("common.more")}
                icon={Ellipsis}
                aria-haspopup="menu"
                onClick={(e) => {
                  const r = e.currentTarget.getBoundingClientRect();
                  setMenu({ x: r.right, y: r.bottom + 6 });
                }}
                data-album-me-more
              />
            )}
          </span>
        )}
      </div>
      {mine && (
        <ActionMenu
          layer="z-[75]"
          open={!!menu}
          onClose={() => setMenu(null)}
          anchor={menu}
          items={[
            { key: "no", label: t("chats.plan.meNo"), icon: UserX, onSelect: () => cur && drop1(cur.id) },
            { key: "again", label: t("chats.plan.meAgain"), icon: ScanFace, onSelect: mine.again },
            { key: "forget", label: t("chats.plan.meForget"), icon: Trash2, danger: true, onSelect: mine.forget },
          ]}
        />
      )}
      <motion.div className="shrink-0 pt-0.5 text-center" {...words} transition={{ duration: closing ? 0.2 : 0.6, delay: closing ? 0 : 0.12 }}>
        <p dir="auto" className="truncate px-6 text-[21px] font-bold tracking-[-0.02em]">
          {name}
        </p>
        <p className="mt-0.5 text-[14px] text-black/45 dark:text-white/50">{t("chats.plan.albumPersonSub", { count: format.number(n), days: dayCount(locale, days) })}</p>
      </motion.div>
      <div ref={row} className="relative mt-4 min-h-0 flex-1 cursor-pointer touch-pan-y select-none" onPointerDown={(e) => down(e, stepPx.current)} onPointerMove={drag} onPointerUp={drop} onPointerCancel={drop} data-album-row>
        {photos.map((p, i) =>
          Math.abs(i - at) > 4 ? null : (
            <div
              key={p.id}
              ref={(el) => {
                if (el) {
                  cards.current.set(i, el);
                  draw();
                } else cards.current.delete(i);
              }}
              role="button"
              tabIndex={Math.abs(i - at) <= 1 ? 0 : -1}
              aria-label={format.dateTime(p.at)}
              onKeyDown={(e) => {
                if (e.key !== "Enter" && e.key !== " ") return;
                e.preventDefault();
                if (i === at) setBig(p.id);
                else go(i);
              }}
              className="absolute top-1/2 left-1/2 overflow-hidden rounded-[26px] bg-black/[0.07] dark:bg-white/[0.08]"
              data-album-photo={p.id}
            >
              {(full[p.id] || small[p.id]) && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={full[p.id] || small[p.id]} alt="" draggable={false} className="size-full object-cover" />
              )}
            </div>
          ),
        )}
      </div>
      <motion.div className="shrink-0" {...words} transition={{ duration: closing ? 0.2 : 0.6, delay: closing ? 0 : 0.24 }}>
        <p suppressHydrationWarning className="pt-4 text-center text-[16px] font-semibold">
          {cur ? format.dayLabel(cur.at) : ""}
        </p>
        <div
          ref={ruler}
          className="relative mx-auto mt-4 h-[92px] w-full max-w-[380px] cursor-grab touch-none pb-[env(safe-area-inset-bottom)] active:cursor-grabbing"
          onPointerDown={(e) => down(e, PER * TICK)}
          onPointerMove={drag}
          onPointerUp={drop}
          onPointerCancel={drop}
          role="slider"
          tabIndex={0}
          aria-label={t("chats.plan.albumWhen")}
          aria-valuemin={0}
          aria-valuemax={Math.max(0, n - 1)}
          aria-valuenow={at}
          aria-valuetext={cur ? format.dateTime(cur.at) : undefined}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowUp") go(at + 1);
            else if (e.key === "ArrowLeft" || e.key === "ArrowDown") go(at - 1);
            else return;
            e.preventDefault();
          }}
          data-album-ruler
        >
          <div ref={ticks} aria-hidden className="absolute inset-x-0 top-[62px] h-6">
            {Array.from({ length: Math.max(1, (n - 1) * PER + 1) }, (_, i) => (
              <span key={i} className="absolute bottom-0 -left-px block h-6 w-[2px] origin-bottom rounded-full bg-[#111114] dark:bg-white" />
            ))}
          </div>
          {/* The black tag with the time, its stem growing out of its foot on two soft hollows and standing in the ruler. */}
          <span aria-hidden className="pointer-events-none absolute top-0 left-1/2 flex -translate-x-1/2 flex-col items-center text-[#111114] dark:text-white">
            <span className="flex h-[36px] items-center gap-2 rounded-[13px] bg-current px-3.5 text-[14.5px] font-semibold whitespace-nowrap tabular-nums">
              <span className="flex gap-2 text-white dark:text-[#111114]">
                <RollingText text={day} />
                <span className="opacity-40">·</span>
                <RollingText text={cur ? format.clock(cur.at) : ""} />
              </span>
            </span>
            <svg width="28" height="50" viewBox="0 0 28 50" className="-mt-px block">
              <path d="M0 0h28c-7.6 0-12.6 3.6-12.6 11v37.6a1.4 1.4 0 0 1-2.8 0V11C12.6 3.6 7.6 0 0 0z" fill="currentColor" />
            </svg>
          </span>
        </div>
        <div className="h-[calc(env(safe-area-inset-bottom)+14px)]" />
      </motion.div>
      <AnimatePresence>
        {big && (
          <motion.div key="big" className="fixed inset-0 z-[70] grid place-items-center bg-black" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setBig(null)} data-album-big>
            <motion.div className="size-full" initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.92 }} transition={{ type: "spring", visualDuration: 0.3, bounce: 0 }}>
              <PhotoRow ids={photos.map((p) => p.id)} at={at} onAt={go}>
                {(id) =>
                  (full[id] || small[id]) && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={full[id] || small[id]} alt="" draggable={false} className="max-h-dvh max-w-full object-contain" />
                  )
                }
              </PhotoRow>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
