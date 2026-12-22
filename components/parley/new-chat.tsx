"use client";

import { reservedName } from "@/lib/reserved-names";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ArrowRight, ArrowUpDown, ContactRound, Megaphone, ScanQrCode, UserPlus, Users, type LucideIcon } from "lucide-react";
import { PlanGlyph } from "./glyphs";
import { lazyPart } from "./lazy";
import { cn } from "@/lib/cn";
import { browserRegion } from "@/lib/region";
import { hueFor } from "@/lib/hues";
import type { Id, State, User } from "@/lib/types";
import { matchesQuery } from "@/lib/search-fold";
import { findByNumbers, newGroup, openDirect } from "@/app/actions";
import { isNativeShell } from "@/lib/native/files";
import { phoneContacts, type PhoneContact } from "@/lib/native/contacts";
import { rememberGroupKey, sealNewGroup } from "@/lib/e2e/group";
import { useApp } from "./provider";
import { BackChevron, Avatar, Button, CloseX, Empty, FlipList, FOLD, Folding, IconButton, SHEET_TITLE_PILL, morphTitle, useIsSplit, useMounted, useReduceMotion, SUB_HEADER, SUB_TITLE, PickMark } from "./ui";
import { FoldTitle, SearchBar, useSearchFold } from "./search-fold";
import { haptic } from "@/lib/haptics";
import { motionReduced } from "./spring-css";
import { useDirectory } from "./pickers";
import { RefusedSheet, type RefusedResult } from "./group-admin";
import { NewBroadcast } from "./broadcast";
import { PhoneContactsSheet } from "./phone-contacts";
import { QrCodeSheet } from "./qr-code";
import { InviteSheet } from "./invite";
import { useI18n } from "./i18n";
import { answered, failure, type Failure } from "@/lib/i18n/errors";
import { goBack, newSheetCloser, startedChat } from "./app-nav";
import { titleMorph } from "./shell";

function header(title: string, backLabel: string, onBack: () => void, right?: React.ReactNode) {
  return (
    <header className={SUB_HEADER}>
      <IconButton label={backLabel} icon={BackChevron} mirror tone="ghost" onClick={onBack} />
      <h1 className={SUB_TITLE}>{title}</h1>
      {right}
    </header>
  );
}

// New plan's sheet, loaded the first time it opens.
const PlanSheet = lazyPart(() => import("./plan-sheet").then((m) => m.PlanSheet));

export function NewChatScreen({ mode }: { mode: "chat" | "group" | "broadcast" }) {
  return mode === "group" ? <NewGroup /> : mode === "broadcast" ? <NewBroadcast /> : <NewChat />;
}

// The ways to start something, together in one card at the top, as WhatsApp groups New group, New contact and New community:
// each icon in a round mark the size of the people's pictures below, so icons, names and words line up down the sheet.
const CARD = "inset-rows relative mx-4 overflow-hidden rounded-[22px] glass md:mx-6";
const ROW = "group flex min-h-[58px] w-full items-center gap-3.5 px-4 py-2 text-start transition-[background-color] duration-[260ms] ease-out outline-none focus-light hover:bg-foreground/[0.065] hover:duration-100 active:bg-foreground/[0.08] active:duration-0";
const HEADING = "search-tight px-8 pt-6 pb-2 text-[13px] font-semibold text-muted-foreground md:px-10";
function Action({ icon: Icon, title, subtitle, href, onClick }: { icon: LucideIcon; title: string; subtitle?: string; href?: string; onClick?: () => void }) {
  const body = (
    <>
      <span aria-hidden data-row-avatar="" className="grid size-[42px] shrink-0 place-items-center rounded-full glass-tile text-foreground">
        <Icon size={19} strokeWidth={1.9} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15.5px] font-medium">{title}</span>
        {subtitle && <span className="block truncate text-[13px] text-muted-foreground">{subtitle}</span>}
      </span>
    </>
  );
  return (
    <li>
      {href ? (
        <Link scroll={false} href={href} className={ROW}>
          {body}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={ROW}>
          {body}
        </button>
      )}
    </li>
  );
}

function Person({ u, trailing, onClick, sub }: { u: User; trailing?: ReactNode; onClick?: () => void; sub?: string }) {
  const body = (
    <>
      <span data-row-avatar="" className="shrink-0">
        <Avatar name={u.name} hue={u.hue} photo={u.photo} size={42} online={u.online} mode={u.mode} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15.5px] font-medium">{u.name}</span>
        <span className="block truncate text-[13px] text-muted-foreground">{sub ?? (u.about || `@${u.handle}`)}</span>
      </span>
      {trailing}
    </>
  );
  return (
    <motion.li data-flip={u.id} variants={FOLD} initial="hidden" animate="shown" exit="gone" className="fold-clip">
      {onClick ? (
        <button type="button" onClick={onClick} className={ROW}>
          {body}
        </button>
      ) : (
        <div className={ROW}>{body}</div>
      )}
    </motion.li>
  );
}

// A card of people whose rows fold in and out, and glide to new places when the order changes.
function PeopleCard({ people, bulk, className, row }: { people: User[]; bulk: boolean; className?: string; row: (u: User) => ReactNode }) {
  const box = useRef<HTMLUListElement>(null);
  return (
    <ul ref={box} role="list" className={cn(CARD, className)}>
      <FlipList box={box} order={people.map((u) => u.id).join(",")}>
        <AnimatePresence initial={false} custom={bulk}>
          {people.map(row)}
        </AnimatePresence>
      </FlipList>
    </ul>
  );
}

// What a sorted list files a name under: its first letter, or # for a name that starts with anything else.
function letterOf(name: string): string {
  const c = name.trim().charAt(0).toLocaleUpperCase();
  return c && c.toLocaleLowerCase() !== c ? c : "#";
}

// The letters down the sheet's edge, as a launcher's A to Z does it. At rest a plain column of small letters with no backing.
// Held, the column bends out towards the finger in one smooth curve: the letter under the finger furthest out, in a small
// round of its own just clear of the finger (the spot under the thumb stays empty), its neighbours following less and less,
// the far ones staying at the edge. Up and down moves the curve with the finger; in pulls it further out, up to two thirds of
// the way across. The list goes to each letter as it is reached, with a tick; let go, the curve eases back into the column.
// Everything is drawn straight onto the letters each frame from springs (nothing is laid out again).
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
// The search lifting and coming down: an iPhone's keyboard curve and length, the same as the field's (search-fold.tsx).
const LIFT_CURVE = "cubic-bezier(0.32, 0.72, 0, 1)";
const LIFT_MS = 380;
// How far the letter under the finger stands clear of it.
const CLEAR = 52;
function LetterIndex({ letters, have, onPick }: { letters: string[]; have: ReadonlySet<string>; onPick: (letter: string) => void }) {
  const { dir } = useI18n();
  const still = useReduceMotion();
  const root = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const marks = useRef<(HTMLSpanElement | null)[]>([]);
  const [shown, setShown] = useState(-1);
  // The round keeps the last letter as it fades away.
  const [lastShown, setLastShown] = useState(0);
  if (shown >= 0 && shown !== lastShown) setLastShown(shown);
  // The finger (`target`, in letters down the column) and where the curve's peak is (`pos`), how far out it stands (`pull`,
  // following `pullTo`), with their speeds.
  const run = useRef({ target: 0, pos: 0, v: 0, pull: 0, pv: 0, pullTo: 0, held: false, raf: 0, last: 0, picked: -1, most: 0 });
  const geo = useRef({ boxTop: 0, boxEdge: 0, slot: 15 });
  const n = letters.length;
  const out = dir === "rtl" ? 1 : -1;

  const bubble = useRef<HTMLSpanElement>(null);
  const draw = () => {
    const r = run.current;
    const reach = Math.min(1, r.pull / 70);
    const step = Math.min(1, r.pull / 40);
    for (let i = 0; i < n; i++) {
      const el = marks.current[i];
      if (!el) continue;
      const d = r.pos - (i + 0.5);
      const bend = Math.exp(-(d * d) / 26);
      const x = still ? 0 : out * r.pull * bend;
      const k = still ? 1 : 1 + 0.28 * bend * reach;
      el.style.transform = `translate3d(${x.toFixed(2)}px, 0, 0) scale(${k.toFixed(3)})`;
      // Under the round that names the letter, the letters step back so the round reads alone.
      el.style.opacity = (1 - 0.85 * Math.exp(-(d * d) / 0.5) * step).toFixed(3);
    }
    // The one round, gliding with the finger down the curve's peak, just clear of the thumb.
    const b = bubble.current;
    if (b) {
      const y = 6 + r.pos * geo.current.slot - 22;
      const x = out * (r.pull + 10);
      const show = Math.min(1, r.pull / 24);
      b.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${(0.55 + 0.45 * show).toFixed(3)})`;
      b.style.opacity = show.toFixed(3);
    }
  };
  const frame = (now: number) => {
    const r = run.current;
    const dt = Math.min(0.032, Math.max(0.001, (now - r.last) / 1000));
    r.last = now;
    const k = 1400;
    r.v += ((r.target - r.pos) * k - 2 * Math.sqrt(k) * r.v) * dt;
    r.pos += r.v * dt;
    const kp = r.held ? 520 : 380;
    const zp = 1;
    r.pv += ((r.pullTo - r.pull) * kp - 2 * zp * Math.sqrt(kp) * r.pv) * dt;
    r.pull += r.pv * dt;
    const done = Math.abs(r.target - r.pos) < 0.002 && Math.abs(r.v) < 0.01 && Math.abs(r.pullTo - r.pull) < 0.3 && Math.abs(r.pv) < 1;
    if (done) {
      r.pos = r.target;
      r.pull = r.pullTo;
    }
    draw();
    r.raf = done ? 0 : requestAnimationFrame(frame);
  };
  const kick = () => {
    const r = run.current;
    if (r.raf) return;
    r.last = performance.now();
    r.raf = requestAnimationFrame(frame);
  };
  useEffect(() => () => cancelAnimationFrame(run.current.raf), []);

  const measure = () => {
    const b = box.current?.getBoundingClientRect();
    const wide = root.current?.getBoundingClientRect().width ?? window.innerWidth;
    // The letters start 6px into the column (its padding).
    if (b) geo.current = { boxTop: b.top + 6, boxEdge: dir === "rtl" ? b.left : b.right, slot: (b.height - 12) / Math.max(1, n) };
    run.current.most = Math.max(CLEAR, wide * 0.32 - 22);
  };
  const follow = (clientX: number, clientY: number) => {
    const r = run.current;
    const { boxTop, boxEdge, slot } = geo.current;
    r.target = Math.min(n - 0.001, Math.max(0, (clientY - boxTop) / slot));
    // From the letters' own column (the last 22px of the touch area), so a press anywhere on the area starts the same.
    const inward = Math.max(0, (dir === "rtl" ? clientX - boxEdge : boxEdge - clientX) - 22);
    r.pullTo = Math.min(r.most, inward + CLEAR);
    const at = Math.floor(r.target);
    if (at !== r.picked) {
      r.picked = at;
      haptic("selection");
      onPick(letters[at]);
      setShown(at);
    }
    kick();
  };
  const release = () => {
    const r = run.current;
    if (!r.held) return;
    r.held = false;
    r.pullTo = 0;
    r.picked = -1;
    setShown(-1);
    kick();
  };

  return (
    <div ref={root} aria-hidden className="pointer-events-none absolute inset-0 z-[2] overflow-hidden">
      <div
        ref={box}
        data-no-sheet-drag
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          measure();
          const r = run.current;
          // From rest the curve starts at the finger rather than running down to it from wherever it last was.
          if (r.pull < 2) {
            r.target = r.pos = Math.min(n - 0.001, Math.max(0, (e.clientY - geo.current.boxTop) / geo.current.slot));
            r.v = 0;
          }
          r.held = true;
          follow(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) follow(e.clientX, e.clientY);
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onLostPointerCapture={release}
        className="pointer-events-auto absolute end-1 top-1/2 flex -translate-y-1/2 touch-none flex-col items-center ps-6 pe-1 py-1.5 select-none"
      >
        {letters.map((l, i) => (
          <span
            key={l}
            ref={(el) => {
              marks.current[i] = el;
            }}
            data-letter-on={shown === i || undefined}
            className={cn(
              "relative grid h-[15px] w-3.5 place-items-center text-center text-[11px] leading-[15px] font-semibold",
              have.has(l) ? "text-(--fresh-ink)" : "text-muted-foreground/55",
            )}
          >
            {l}
          </span>
        ))}
        {/* The letter the finger is on, in one round that glides with the finger (never one popping out of each letter). */}
        <span
          ref={bubble}
          aria-hidden
          className="pointer-events-none absolute top-0 -end-[11px] grid size-11 place-items-center rounded-full bg-(--card) text-[20px] font-semibold text-foreground opacity-0 shadow-[0_6px_18px_-6px_rgb(0_0_0/0.35),inset_0_0_0_0.5px_var(--glass-line)]"
        >
          {letters[shown >= 0 ? shown : lastShown] ?? ""}
        </span>
      </div>
    </div>
  );
}

// The people listed as contacts here: those you have a one-to-one chat with that you said yes to. A message request someone
// sent (chat.screen), someone blocked either way and someone you deleted from your contacts aren't, though a search still
// finds them.
function contactIdsOf(state: Pick<State, "chats" | "blocked" | "removedContacts">): Set<Id> {
  const out = new Set<Id>();
  const removed = new Set(state.removedContacts ?? []);
  for (const c of state.chats) {
    if (c.kind !== "direct" || c.screen) continue;
    for (const id of c.memberIds) if (!removed.has(id) && !state.blocked.includes(id)) out.add(id);
  }
  return out;
}

// The phone's contact list, where the browser offers it (the Contact Picker: Chrome on Android, at present). Nothing is read
// until the person picks contacts, and only the numbers they pick are sent (findByNumbers).
type ContactsApi = { select: (properties: string[], options: { multiple: boolean }) => Promise<{ tel?: string[] }[]> };
function contactsApi(): ContactsApi | null {
  if (typeof window === "undefined" || !("ContactsManager" in window)) return null;
  return (navigator as Navigator & { contacts?: ContactsApi }).contacts ?? null;
}

function NewChat() {
  const { state, sync, toast } = useApp();
  const { t, errorText } = useI18n();
  const router = useRouter();
  // A shared contact link (Share contact in a chat's info) opens here with the person's username already searched.
  const params = useSearchParams();
  const [q, setQ] = useState(() => params.get("q")?.slice(0, 64) ?? "");
  const [opening, setOpening] = useState<string | null>(null);
  const { results, searching } = useDirectory(q);
  const typing = q.trim().length > 0;
  // People found among the numbers picked from the phone's contacts. Kept only while this screen is open.
  const [imported, setImported] = useState<User[] | null>(null);
  const [importing, setImporting] = useState(false);
  // In the Capacitor apps the phone's contacts come from the contacts plugin, and the person ticks who to check.
  const [native, setNative] = useState(false);
  const [phoneList, setPhoneList] = useState<PhoneContact[] | null>(null);
  // Scan QR code: the QR code sheet, open on its camera (Settings → QR code).
  const [scanning, setScanning] = useState(false);
  // New plan: null until it's first asked for, so its code loads only then.
  const [planning, setPlanning] = useState<boolean | null>(null);
  const [inviting, setInviting] = useState(false);
  useEffect(() => {
    void isNativeShell().then(setNative);
  }, []);
  const canImport = useMounted() && (native || contactsApi() !== null);

  // Checks the numbers once on the server; the people found are listed, and nothing else is kept.
  const checkNumbers = async (numbers: string[]) => {
    if (numbers.length === 0 || importing) return;
    setImporting(true);
    const res = await answered(() => findByNumbers(numbers, browserRegion() ?? undefined));
    setImporting(false);
    if (!res.ok) return toast(errorText(res));
    setImported(res.people);
  };

  const importFromContacts = async () => {
    if (native) {
      if (importing) return;
      let access;
      try {
        access = await phoneContacts();
      } catch {
        return toast(t("chats.new.contactsDenied"));
      }
      if (!access) return;
      if (!access.ok) return toast(t("chats.new.contactsDenied"));
      if (access.contacts.length === 0) return toast(t("chats.new.noNumbers"));
      setPhoneList(access.contacts);
      return;
    }
    const api = contactsApi();
    if (!api || importing) return;
    let picked: { tel?: string[] }[];
    try {
      picked = await api.select(["tel"], { multiple: true });
    } catch {
      return; // Cancelled, or the browser refused the picker.
    }
    await checkNumbers(picked.flatMap((c) => c.tel ?? []));
  };

  // By name, under their letters, or by who was here last (Telegram's two orders). The choice stays on this device.
  const [bySeen, setBySeen] = useState(() => typeof localStorage !== "undefined" && localStorage.getItem("parley-contacts-order") === "seen");
  const contacts = useMemo(() => {
    const direct = contactIdsOf({ chats: state.chats, blocked: state.blocked, removedContacts: state.removedContacts });
    return Object.values(state.users)
      .filter((u) => !u.isMe && direct.has(u.id) && matchesQuery(q, u.name, u.handle, u.phone))
      .sort((a, b) => (bySeen ? Number(!!b.online) - Number(!!a.online) || (b.lastSeen ?? 0) - (a.lastSeen ?? 0) : 0) || a.name.localeCompare(b.name));
  }, [state.users, state.chats, state.blocked, state.removedContacts, q, bySeen]);

  // Who the directory found stays listed while the next letters are looked up (only those still matching), rather than the
  // list emptying and filling again at every key.
  const asking = q.trim().length >= 2 || q.replace(/\D/g, "").length >= 4;
  const [lastFound, setLastFound] = useState<User[]>([]);
  if (asking && !searching && lastFound !== results) setLastFound(results);
  const found = !asking ? [] : searching ? lastFound.filter((u) => matchesQuery(q, u.name, u.handle, u.phone)) : results;
  const contactIds = new Set(contacts.map((u) => u.id));
  const others = found.filter((u) => !contactIds.has(u.id));
  const meShown = !typing || matchesQuery(q, state.me.name, state.me.handle);
  // A big change at once (more than a screenful of people going or coming) is made at once, not row by row.
  const [change, setChange] = useState({ n: contacts.length, bulk: false });
  if (change.n !== contacts.length) setChange({ n: contacts.length, bulk: Math.abs(change.n - contacts.length) > 18 });
  const bulk = change.n !== contacts.length ? Math.abs(change.n - contacts.length) > 18 : change.bulk;

  const open = async (userId: string) => {
    setOpening(userId);
    const res = await answered(() => openDirect(userId));
    setOpening(null);
    if (!res.ok) return toast(errorText(res));
    await sync();
    startedChat(router, `/chats/${res.chatId}`);
  };

  // On a phone this is a tall sheet over the chats (chats-frame.tsx): its own title and close, and the search lifts to the
  // sheet's top while it is used. On a computer it is the side panel, with a way back.
  const split = useIsSplit();
  const fold = useSearchFold();
  const looking = typing || fold.on;
  const list = useRef<HTMLDivElement>(null);
  // The big name and the small one on its pill: scrolled, the one travels into the other (morphTitle).
  const bigName = useRef<HTMLHeadingElement>(null);
  const pillName = useRef<HTMLSpanElement>(null);
  // Lifting the search: the ways to start something (and the people talked to most) lift out of the list where they are,
  // fading, and the contacts come up into their room on the field's own curve and length, so the field, Cancel and the
  // list all arrive together. Put down, the same in reverse: the contacts slide down to make room as the field comes down,
  // and the ways to start something fade back in over it. Each moves on the compositor (the new places are laid out at once
  // and the list glides from where it was), so nothing is laid out again frame after frame. A list scrolled far down while
  // searching is put back at its top with a short fade instead of a long slide.
  // Scrolled down on a phone, the title tucks away and the field takes its place (above). Lifting the search does that anyway.
  const [scrolledDown, setTucked] = useState(false);
  const tucked = scrolledDown && !looking && !split;
  useLayoutEffect(() => {
    if (bigName.current && pillName.current) morphTitle(bigName.current, pillName.current, tucked);
  }, [tucked]);
  const startRef = useRef<HTMLDivElement>(null);
  const rest = useRef<HTMLDivElement>(null);
  const lookedBefore = useRef(looking);
  useLayoutEffect(() => {
    const was = lookedBefore.current;
    lookedBefore.current = looking;
    const box = list.current;
    const moving = rest.current;
    if (was === looking || !box || !moving || motionReduced()) return;
    const room = startRef.current?.offsetHeight ?? 0;
    const glide = (from: number) => moving.animate([{ transform: `translateY(${from}px)` }, { transform: "translateY(0px)" }], { duration: LIFT_MS, easing: LIFT_CURVE });
    if (looking) {
      if (room) glide(room);
      return;
    }
    const down = box.scrollTop;
    box.scrollTop = 0;
    if (down > 160) {
      moving.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: LIFT_CURVE });
      return;
    }
    if (room + down) glide(-(room + down));
  }, [looking]);
  const [since] = useState(() => Date.now() - 30 * 24 * 3600 * 1000);

  // The people talked with most over the last month, as WhatsApp's Frequently contacted: only worth a list of its own once
  // there are enough contacts that they would be hard to find.
  const frequent = useMemo(() => {
    if (typing) return [];
    const direct = contactIdsOf({ chats: state.chats, blocked: state.blocked, removedContacts: state.removedContacts });
    if (direct.size < 6) return [];
    return state.chats
      .filter((c) => c.kind === "direct" && !c.screen)
      .map((c) => {
        const id = c.memberIds.find((m) => m !== state.me.id);
        const u = id ? state.users[id] : undefined;
        const count = (state.messages[c.id] ?? []).filter((m) => m.createdAt > since && !m.deleted).length;
        return { u, score: count + (c.lastAt > since ? 2 : 0) };
      })
      .filter((x): x is { u: User; score: number } => !!x.u && direct.has(x.u.id) && x.score > 2)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
      .map((x) => x.u);
  }, [typing, since, state.chats, state.blocked, state.removedContacts, state.users, state.messages, state.me.id]);

  // The contacts filed under their letters, for the list and the letters down its edge.
  const sections = useMemo(() => {
    if (bySeen) return contacts.length ? [{ letter: "", people: contacts }] : [];
    const out: { letter: string; people: User[] }[] = [];
    for (const u of contacts) {
      const l = letterOf(u.name);
      const last = out[out.length - 1];
      if (last && last.letter === l) last.people.push(u);
      else out.push({ letter: l, people: [u] });
    }
    // Names that start with something else come last, under #.
    return [...out.filter((x) => x.letter !== "#"), ...out.filter((x) => x.letter === "#")];
  }, [contacts, bySeen]);
  // The whole alphabet down the edge, as an iPhone's contacts and Niagara have it, whatever letters are in use: those with
  // nobody under them are quieter, and a touch on one goes to the next letter that has someone (or the last one, past the end).
  const filed = useMemo(() => new Set(sections.map((x) => x.letter)), [sections]);
  const indexLetters = useMemo(() => {
    const extra = sections.map((x) => x.letter).filter((l) => l !== "#" && !ALPHABET.includes(l));
    return [...ALPHABET, ...extra, "#"];
  }, [sections]);
  // The letters are there only while the list is longer than its room: with a handful of people all in view, a finger run
  // down them had nothing to move, and they looked broken.
  const [scrolls, setScrolls] = useState(false);
  useEffect(() => {
    const box = list.current;
    if (!box) return;
    const look = () => setScrolls(box.scrollHeight > box.clientHeight + 48);
    look();
    const ro = new ResizeObserver(look);
    ro.observe(box);
    for (const child of Array.from(box.children)) ro.observe(child);
    return () => ro.disconnect();
  }, [contacts.length]);
  const jump = (letter: string) => {
    const box = list.current;
    if (!box) return;
    const order = indexLetters;
    const from = order.indexOf(letter);
    const target = [...order.slice(from), ...order.slice(0, from).reverse()].find((l) => filed.has(l));
    const at = target ? box.querySelector<HTMLElement>(`[data-letter="${CSS.escape(target)}"]`) : null;
    // Just under the field, which floats over the top of the list. Measured on the screen, from where the list now is:
    // a section's own offset is counted from whatever frame it sits in, which is not always the list.
    if (at) box.scrollTop += at.getBoundingClientRect().top - box.getBoundingClientRect().top - 60;
  };
  const opener = (u: User) => (opening === u.id ? <span className="text-[13px] text-muted-foreground">{t("chats.new.opening")}</span> : null);
  // On a phone the sheet goes down first, and the address changes after (app-nav.ts newSheetCloser).
  const close = () => void (newSheetCloser.current?.() || goBack(router, "/chats"));

  return (
    <>
      {/* On a phone: at the top, "New chat" big and plain at the start, the close on its own round glass at the end. As the
          list scrolls, the big name goes up with it and fades; once it has gone, the name comes in small at the top in the
          middle on its pill, rising and growing into place; back at the top, the big name returns and the pill goes. Lifting
          the search, the title and the close go together with everything else, on one curve. */}
      <FoldTitle fold={fold}>
        {split ? (
          header(t("chats.newChat"), t("common.back"), close)
        ) : (
          // The name in the middle of its row, the close at the end.
          <header className="relative flex h-[52px] shrink-0 items-center justify-center px-16">
            <h1 ref={bigName} data-morph="big" className="min-w-0 truncate text-[24px] leading-[30px] font-bold tracking-[-0.02em]">
              {t("chats.newChat")}
            </h1>
            <span ref={pillName} aria-hidden data-morph="small" className={cn(SHEET_TITLE_PILL, "pointer-events-none absolute inset-x-0 top-2 mx-auto w-fit")}>
              {t("chats.newChat")}
            </span>
          </header>
        )}
      </FoldTitle>
      {!split && (
        <CloseX
          round
          label={t("common.close")}
          onClick={close}
          className={cn("absolute end-3 top-2 z-[3] transition-opacity duration-[380ms] ease-[cubic-bezier(0.32,0.72,0,1)]", looking ? "pointer-events-none opacity-0" : "opacity-100")}
        />
      )}
      <SearchBar stays fold={fold} liftPad="pt-1" className="px-4 pb-3 md:px-6" value={q} onValue={setQ} placeholder={t("chats.new.search")} />
      {/* The list runs up under the search field (its room is the list's own padding), so what scrolls up passes beneath the
          field and fades at the top, with no band behind the field: only the field and the close have backgrounds. */}
      <div data-search-moves className="relative isolate -mt-14 flex min-h-0 flex-1 flex-col">
        <div
          ref={list}
          onScroll={(e) => {
            const top = e.currentTarget.scrollTop;
            setTucked((was) => (was ? top > 18 : top > 30));
          }}
          // With the A to Z column at the end (a phone with contacts to file), the cards stop short of it, so its letters sit
          // in the margin and never on a card's edge. Kept while searching too, so the cards don't widen and narrow as it goes.
          className={cn(
            "edge-top relative min-h-0 flex-1 scroll-pt-14 overflow-y-auto overscroll-contain [overflow-anchor:none] pt-14 pb-[calc(env(safe-area-inset-bottom)+28px)] md:pb-10",
            !split && contacts.length >= 2 && "pe-3.5",
          )}
        >
          {/* While searching, the ways to start something and the people talked to most step aside, so who it finds is at the top.
              They leave the list's flow at once (popLayout) and fade where they are, while the rest glides up (above). */}
          <AnimatePresence initial={false} mode="popLayout">
          {!looking && (
          <motion.div
            key="start"
            ref={startRef}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, transition: { duration: 0.38, ease: [0.32, 0.72, 0, 1] } }}
            exit={{ opacity: 0, transition: { duration: 0.38, ease: [0.32, 0.72, 0, 1] } }}
            // Its room above the card is padding, not the card's margin, so the height measured (startRef) is all the room it takes.
            className="relative z-[1] pt-1"
          >
            <ul role="list" className={CARD}>
              <Action icon={Users} title={t("chats.menu.newGroup")} href="/new/group" />
              <Action icon={Megaphone} title={t("chats.menu.newBroadcast")} href="/new/broadcast" />
              {/* A plan: a link anyone can open and answer, in Parley or not (plan-sheet.tsx). */}
              <Action icon={PlanGlyph} title={t("chats.menu.newPlan")} onClick={() => setPlanning(true)} />
              <Action icon={ScanQrCode} title={t("chats.new.scanQr")} onClick={() => setScanning(true)} />
              {/* Someone not on Parley yet: your link, sent through the app you talk to them on. */}
              <Action icon={UserPlus} title={t("settings.invite.someone")} onClick={() => setInviting(true)} />
              {canImport && <Action icon={ContactRound} title={t("chats.new.fromContacts")} subtitle={importing ? t("chats.new.importing") : undefined} onClick={importFromContacts} />}
            </ul>
            <Folding show={frequent.length > 0} id="frequent" className="pb-1">
              <section aria-labelledby="new-frequent">
                <h3 id="new-frequent" className={HEADING}>
                  {t("chats.new.frequent")}
                </h3>
                <PeopleCard people={frequent} bulk={false} row={(u) => <Person key={u.id} u={u} onClick={() => open(u.id)} trailing={opener(u)} />} />
              </section>
            </Folding>
          </motion.div>
          )}
          </AnimatePresence>

          <div ref={rest}>

          <Folding show={!!imported} id="imported">
            <section>
              <h3 className={HEADING}>{t("chats.new.fromContacts")}</h3>
              {imported?.length === 0 ? (
                <p className="px-8 pb-4 text-center text-[14px] text-muted-foreground">{t("chats.new.importNone")}</p>
              ) : (
                <PeopleCard people={imported ?? []} bulk={false} row={(u) => <Person key={u.id} u={u} onClick={() => open(u.id)} trailing={opener(u)} />} />
              )}
            </section>
          </Folding>

          {/* Your contacts: yourself first (notes to yourself), then everyone under their letters. A search keeps the same
              list and folds away whoever doesn't match, and a letter with nobody left goes with them. */}
          <Folding show={meShown || contacts.length > 0} id="contacts" className="pb-4">
            <section aria-labelledby="new-contacts">
              <h3 id="new-contacts" className={HEADING}>
                <span className="flex items-center justify-between gap-3">
                  {t("chats.new.contacts")}
                  {contacts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = !bySeen;
                        setBySeen(next);
                        try {
                          localStorage.setItem("parley-contacts-order", next ? "seen" : "name");
                        } catch {
                          // Private browsing: it holds for this visit.
                        }
                      }}
                      className="hit-area inline-flex items-center gap-1 text-[13px] font-medium text-foreground/80"
                      data-contacts-order={bySeen ? "seen" : "name"}
                    >
                      <ArrowUpDown size={13} strokeWidth={2.2} aria-hidden />
                      {t(bySeen ? "chats.new.bySeen" : "settings.account.name")}
                    </button>
                  )}
                </span>
              </h3>
              <Folding show={meShown} id="me" bulk={bulk} className="pb-3">
                <ul role="list" className={CARD}>
                  <AnimatePresence initial={false}>
                    <Person key="me" u={state.me} sub={t("chats.messageYourselfHint")} onClick={() => open(state.me.id)} trailing={opener(state.me)} />
                  </AnimatePresence>
                </ul>
              </Folding>
              <AnimatePresence initial={false} custom={bulk}>
                {sections.map((sec) => (
                  <motion.div key={sec.letter} data-letter={sec.letter} custom={bulk} variants={FOLD} initial={bulk ? false : "hidden"} animate="shown" exit="gone" className="fold-clip pb-3">
                    {sec.letter && <h4 className="px-8 pt-1.5 pb-1.5 text-[13px] font-semibold text-muted-foreground md:px-10">{sec.letter}</h4>}
                    <PeopleCard people={sec.people} bulk={bulk} row={(u) => <Person key={u.id} u={u} onClick={() => open(u.id)} trailing={opener(u)} />} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </section>
          </Folding>

          <QrCodeSheet open={scanning} onClose={() => setScanning(false)} tab="scan" />
          <InviteSheet open={inviting} onClose={() => setInviting(false)} />
          {planning !== null && <PlanSheet open={planning} onClose={() => setPlanning(false)} />}
          {phoneList && (
            <PhoneContactsSheet
              contacts={phoneList}
              onClose={() => setPhoneList(null)}
              onCheck={(numbers) => {
                setPhoneList(null);
                void checkNumbers(numbers);
              }}
            />
          )}

          {/* Anyone else on Parley who matches, as they are found. */}
          <Folding show={asking && others.length > 0} id="others" className="pb-4">
            <section>
              <h3 className={HEADING}>{t("chats.new.onParley")}</h3>
              <PeopleCard people={others} bulk={false} row={(u) => <Person key={u.id} u={u} onClick={() => open(u.id)} trailing={<UserPlus size={18} className="me-1 text-muted-foreground" />} />} />
            </section>
          </Folding>
          <Folding show={asking && !searching && others.length === 0 && contacts.length === 0 && !meShown} id="none">
            <p className="px-8 py-10 text-center text-[14px] text-pretty text-muted-foreground">{t("chats.new.noMatch")}</p>
          </Folding>
          {/* No contacts yet: the picture, which steps aside while a search is on. */}
          <Folding show={!looking && contacts.length === 0} id="empty">
            <div className="px-8 py-6">
              <Empty compact icon={UserPlus} art="contacts" title={t("chats.empty.action")} text={t("chats.empty.text")} />
            </div>
          </Folding>
          </div>
        </div>
        <AnimatePresence initial={false}>
          {!split && !looking && scrolls && !bySeen && (
            <motion.div key="index" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.38, ease: [0.32, 0.72, 0, 1] }} className="pointer-events-none absolute inset-x-0 top-14 bottom-0 z-[2]">
              <LetterIndex letters={indexLetters} have={filed} onPick={jump} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

function NewGroup() {
  const { state, sync, toast } = useApp();
  const { t, errorText, dir } = useI18n();
  const router = useRouter();
  const params = useSearchParams();
  const communityId = params.get("community");
  const community = communityId ? state.communities.find((c) => c.id === communityId && c.joined) : undefined;
  const [step, setStep] = useState<1 | 2>(1);
  // Picking people: the name big beside the back arrow at the top, small in the middle once the list scrolls (titleMorph).
  const pickWrap = useRef<HTMLDivElement>(null);
  const pickList = useRef<HTMLUListElement>(null);
  useLayoutEffect(() => {
    const head = pickWrap.current?.querySelector<HTMLElement>(".sub-header");
    const list = pickList.current;
    if (step !== 1 || !head || !list) return;
    return titleMorph(head, list);
  }, [step]);
  // "Create group with Ben" (a contact's info screen) starts with that person picked.
  const [picked, setPicked] = useState<Record<string, User>>(() => {
    const start = params.get("with");
    // "New group with these people" (a group's info screen) starts with everyone in it.
    const from = params.get("from");
    const same = from ? state.chats.find((c) => c.id === from && c.kind === "group") : undefined;
    if (same) return Object.fromEntries(same.memberIds.flatMap((id) => (state.users[id] && !state.users[id].isMe && !state.blocked.includes(id) ? [[id, state.users[id]]] : [])));
    const u = start ? state.users[start] : undefined;
    return u && !u.isMe ? { [u.id]: u } : {};
  });
  const [name, setName] = useState("");
  const [about, setAbout] = useState("");
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  // The refusal itself, not its words, so it follows a change of language.
  const [error, setError] = useState<Pick<Failure, "error" | "code" | "vars"> | null>(null);
  // People the new group couldn't take because of their privacy, shown before going to the group.
  const [refused, setRefused] = useState<RefusedResult | null>(null);
  const { results, searching } = useDirectory(q);

  const contacts = useMemo(() => {
    const direct = contactIdsOf({ chats: state.chats, blocked: state.blocked, removedContacts: state.removedContacts });
    return Object.values(state.users)
      .filter((u) => !u.isMe && direct.has(u.id) && matchesQuery(q, u.name, u.handle, u.phone))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [state.users, state.chats, state.blocked, state.removedContacts, q]);
  const contactIds = new Set(contacts.map((u) => u.id));
  const others = results.filter((u) => !contactIds.has(u.id) && !picked[u.id]);
  const pickedList = Object.values(picked);

  const toggle = (u: User) =>
    setPicked((p) => {
      const next = { ...p };
      if (next[u.id]) delete next[u.id];
      else next[u.id] = u;
      return next;
    });

  const create = async () => {
    setBusy(true);
    setError(null);
    // The name and description are sealed under a new key, which goes to the members' devices. The server keeps neither in the clear
    // (lib/e2e/group.ts).
    const memberIds = pickedList.map((u) => u.id);
    // The server can't read a sealed name, so a name kept for Parley is turned away here (lib/reserved-names.ts).
    if (reservedName(name)) {
      setBusy(false);
      return setError(failure("auth.nameReserved"));
    }
    const sealed = await sealNewGroup(name.trim(), about, [state.me.id, ...memberIds]).catch(() => null);
    if (!sealed) {
      setBusy(false);
      return setError(failure("e2e.badKeys"));
    }
    const res = await answered(() =>
      newGroup({
        name: "",
        description: "",
        memberIds,
        communityId: community?.id ?? null,
        // The colour is not from the name, which the server doesn't know.
        hue: hueFor(crypto.randomUUID()),
        nameCipher: sealed.nameCipher,
        descriptionCipher: sealed.descriptionCipher,
        keyEnvelope: sealed.keyEnvelope,
      }),
    );
    setBusy(false);
    if (!res.ok) return setError(res);
    await rememberGroupKey(res.chatId, sealed.key);
    await sync();
    toast(t("chats.group.created", { name: name.trim() }));
    if (res.refused.length) {
      setRefused({ chatId: res.chatId, chatName: name.trim(), refused: res.refused, canInvite: true });
      return;
    }
    startedChat(router, `/chats/${res.chatId}`);
  };

  // The two steps (who, then the name) move as screens do, the next in from the end and back from the start.
  const split = useIsSplit();
  const fold = useSearchFold();
  const [wentForward, setWentForward] = useState(true);
  const goStep = (next: 1 | 2) => {
    setWentForward(next === 2);
    setStep(next);
  };
  const unpickedContacts = contacts.filter((u) => !picked[u.id]);
  const unpickedOthers = others.filter((u) => !picked[u.id]);
  const stepOne = (
      <div ref={pickWrap} className="flex min-h-0 flex-1 flex-col">
      <FoldTitle fold={fold}>{header(t("chats.menu.newGroup"), t("common.back"), () => goBack(router, community ? `/communities/${community.id}` : "/chats"), null)}</FoldTitle>
      <SearchBar stays fold={fold} liftPad="pt-1" className="px-4 pb-3 md:px-6" value={q} onValue={setQ} placeholder={t("chats.group.search")} />
      <ul ref={pickList} role="list" data-search-moves className="scroll-edge min-h-0 flex-1 overflow-y-auto overscroll-contain pb-4">
        {pickedList.length > 0 && (
          <li className="px-4 pb-2 text-[12.5px] font-semibold text-muted-foreground md:px-6">{t("chats.group.selected")}</li>
        )}
        {pickedList.map((u) => (
          <Pick key={u.id} u={u} on onToggle={() => toggle(u)} />
        ))}
        {/* A heading only over people to show: everyone matching may already be picked above. */}
        {unpickedContacts.length > 0 && <li className="px-4 pt-3 pb-2 text-[12.5px] font-semibold text-muted-foreground md:px-6">{t("chats.new.contacts")}</li>}
        {unpickedContacts.map((u) => (
          <Pick key={u.id} u={u} on={false} onToggle={() => toggle(u)} />
        ))}
        {(q.trim().length >= 2 || q.replace(/\D/g, "").length >= 4) && (searching || unpickedOthers.length > 0) && (
          <>
            <li className="px-4 pt-3 pb-2 text-[12.5px] font-semibold text-muted-foreground md:px-6">{searching ? t("common.searching") : t("chats.new.onParley")}</li>
            {unpickedOthers.map((u) => (
              <Pick key={u.id} u={u} on={false} onToggle={() => toggle(u)} />
            ))}
          </>
        )}
        {contacts.length === 0 && q.trim().length < 2 && pickedList.length === 0 && (
          <li><Empty compact icon={Users} art="contacts" title={t("chats.empty.action")} text={t("chats.empty.text")} /></li>
        )}
      </ul>
      <div className="flex shrink-0 items-center justify-between gap-3 border-t border-foreground/[0.08] bg-background/85 px-5 pt-3 pb-[calc(env(safe-area-inset-bottom)+12px)] backdrop-blur-xl md:px-7 md:pb-4">
        <span className="text-[14px] text-muted-foreground">{pickedList.length ? t("chats.selected", { count: pickedList.length }) : t("chats.group.choose")}</span>
        <Button disabled={pickedList.length === 0} onClick={() => goStep(2)}>
          {t("common.next")} <ArrowRight size={16} className="rtl:-scale-x-100" />
        </Button>
      </div>
    </div>
  );

  const stepTwo = (
    <div className="flex min-h-0 flex-1 flex-col">
    <>
      {header(t("chats.menu.newGroup"), t("common.back"), () => goStep(1))}
      <div className="flex flex-col gap-5 px-5 md:px-6">
        <div className="flex items-center gap-4">
          <span className="metal grid size-[72px] shrink-0 place-items-center rounded-full">
            <Users size={28} />
          </span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("chats.group.name")} aria-label={t("chats.group.name")} maxLength={60} autoFocus className="glass h-14 min-w-0 flex-1 rounded-2xl px-4 text-[16px] outline-none placeholder:text-muted-foreground" />
        </div>
        <textarea value={about} onChange={(e) => setAbout(e.target.value)} placeholder={t("chats.group.description")} aria-label={t("chats.group.description")} rows={3} maxLength={300} className="glass resize-none rounded-2xl px-4 py-3 text-[15px] outline-none placeholder:text-muted-foreground" />
        {community && <p className="px-1 text-[13px] text-muted-foreground">{t("chats.group.inCommunity", { name: community.name })}</p>}
        <div>
          <p className="px-1 pb-2 text-[12.5px] font-semibold text-muted-foreground">{t("chats.group.members", { count: pickedList.length + 1 })}</p>
          <div className="glass flex flex-wrap gap-2 rounded-[22px] p-3">
            <span className="glass flex items-center gap-2 rounded-full py-1 ps-1 pe-3 text-[13px]">
              <Avatar name={state.me.name} hue={state.me.hue} photo={state.me.photo} size={24} />
              {t("common.you")}
            </span>
            {pickedList.map((u) => (
              <span key={u.id} className="glass flex items-center gap-2 rounded-full py-1 ps-1 pe-3 text-[13px]">
                <Avatar name={u.name} hue={u.hue} photo={u.photo} size={24} />
                {u.name.split(" ")[0]}
              </span>
            ))}
          </div>
        </div>
        {error && <p role="alert" className="px-1 text-[13.5px] leading-relaxed text-(--danger)">{errorText(error)}</p>}
        <Button className="w-full" disabled={!name.trim() || busy || !!refused} onClick={create}>
          {busy ? t("chats.group.creating") : t("chats.group.create")}
        </Button>
      </div>
      <RefusedSheet
        result={refused}
        onClose={() => {
          const id = refused?.chatId;
          setRefused(null);
          if (id) startedChat(router, `/chats/${id}`);
        }}
      />
    </>
    </div>
  );

  const s = dir === "rtl" ? -1 : 1;
  const variants = {
    in: (f: boolean) => ({ x: f ? `${100 * s}%` : `${-28 * s}%`, opacity: f ? 1 : 0.7 }),
    shown: { x: "0%", opacity: 1, transition: { duration: 0.42, ease: [0.32, 0.72, 0, 1] as const }, transitionEnd: { x: 0 } },
    out: (f: boolean) => ({ x: f ? `${-28 * s}%` : `${100 * s}%`, opacity: f ? 0.7 : 1, transition: { duration: 0.42, ease: [0.32, 0.72, 0, 1] as const } }),
  };
  return (
    <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden">
      <AnimatePresence initial={false} custom={wentForward}>
        <motion.div key={step} custom={wentForward} variants={variants} initial="in" animate="shown" exit="out" className={cn("absolute inset-0 flex min-h-0 flex-col", split ? "bg-surface" : "bg-background", wentForward ? "z-[1]" : "z-0")}>
          {step === 1 ? stepOne : stepTwo}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Pick({ u, on, onToggle }: { u: User; on: boolean; onToggle: () => void }) {
  return (
    <li>
      <button onClick={onToggle} className="flex w-full items-center gap-3.5 px-4 py-2.5 text-start transition-colors hover:bg-foreground/[0.065] md:px-6" aria-pressed={on}>
        <Avatar name={u.name} hue={u.hue} photo={u.photo} size={46} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15.5px] font-medium">{u.name}</span>
          <span className="block truncate text-[13px] text-muted-foreground">{u.about || `@${u.handle}`}</span>
        </span>
        <PickMark on={on} size={24} />
      </button>
    </li>
  );
}
