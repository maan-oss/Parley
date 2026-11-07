"use client";

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode, type Ref } from "react";
import { createPortal } from "react-dom";
import { Check, Forward, Search, Plus, Minus, Timer, X } from "lucide-react";
import { Send } from "./glyphs";
import { cn } from "@/lib/cn";
import { ARTWORK_WALLPAPERS, STATUS_BACKGROUNDS, STATUS_BACKGROUND_IDS, customParts, wallpaperTile, type StatusBackground, type Wallpaper } from "@/lib/look";
import { DEFAULT_BUBBLE, DEFAULT_BUBBLE_COLOUR, bubbleColour, bubbleColourStyle, chatBubble, hexToHsv, hsvToHex } from "@/lib/bubbles";
import { canAdd, forwardLimit } from "@/lib/forwarding";
import { mayInGroup } from "@/lib/groups";
import type { Chat, Id, Message, Meta, SettingsPatch, State, User } from "@/lib/types";
import { findPeople } from "@/app/actions";
import { useApp } from "./provider";
import { Avatar, Button, ForwardedManyIcon, Segmented, Sheet, Spinner, Switch, spring, useLayer, useReduceMotion, Tick } from "./ui";

import { nameList } from "./activity";
import { useFileInput } from "./file-input";
import { useI18n } from "./i18n";
import type { Key, Translate } from "@/lib/i18n";
// The chat-theme sheet's own pieces: a photo of the person's own as a theme, uploaded like a profile photo.
import { ImagePlus, Lock, Trash2 } from "lucide-react";
import { PlusSheet, usePlus, usePlusOffered } from "./plus";
import { PLUS_WALLPAPERS, findWallpaper, photoWallpaperId, photoWallpapers, wallpaperPhoto } from "@/lib/look";
import { bubbleName } from "./theme-bubbles";
import { uid } from "./provider";
import { canvasToJpeg, uploadBlob } from "./upload";

// How long disappearing messages last, in the language's own words: "24 hours", "7 days" (or "24h", "7d").
export function disappearingLength(value: Exclude<Chat["disappearing"], "off">, locale: string, display: "long" | "narrow" = "long"): string {
  const [n, unit] = value === "24h" ? [24, "hour"] : value === "7d" ? [7, "day"] : [90, "day"];
  return new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: display }).format(n);
}

// The themes' names. The artwork and the live pictures are offered; doodles and the colours offered before are still named
// for a chat set to one (lib/look.ts keeps drawing them).
const WALLPAPER_NAMES: Record<string, Key> = {
  "plus-dawn": "settings.plus.wallpaper.dawn",
  "plus-lagoon": "settings.plus.wallpaper.lagoon",
  "plus-ember": "settings.plus.wallpaper.ember",
  "plus-moss": "settings.plus.wallpaper.moss",
  "plus-nocturne": "settings.plus.wallpaper.nocturne",
  "plus-blossom": "settings.plus.wallpaper.blossom",
  "sleepy-otter": "thread.wallpaper.sleepyOtter",
  "paper-boats": "thread.wallpaper.paperBoats",
  "moss-hillside": "thread.wallpaper.mossHillside",
  "tangerine-dunes": "thread.wallpaper.tangerineDunes",
  "blue-tiles": "thread.wallpaper.blueTiles",
  "cherry-blossom": "thread.wallpaper.cherryBlossom",
  "night-harbour": "thread.wallpaper.nightHarbour",
  "lavender-clouds": "thread.wallpaper.lavenderClouds",
  "misty-pines": "thread.wallpaper.mistyPines",
  "open-ocean": "thread.wallpaper.openOcean",
  "cream-marble": "thread.wallpaper.creamMarble",
  "linen-paper": "thread.wallpaper.linenPaper",
  "rainy-night": "thread.wallpaper.rainyNight",
  "desert-dunes": "thread.wallpaper.desertDunes",
  "ink-mountains": "thread.wallpaper.inkMountains",
  "plum-silk": "thread.wallpaper.plumSilk",
  "watercolour-wash": "thread.wallpaper.watercolourWash",
  "milky-way-lake": "thread.wallpaper.milkyWayLake",
  "northern-lights": "thread.wallpaper.northernLights",
  "autumn-birches": "thread.wallpaper.autumnBirches",
  "pastel-terrazzo": "thread.wallpaper.pastelTerrazzo",
  "monstera-shadow": "thread.wallpaper.monsteraShadow",
  leaves: "thread.wallpaper.leaves",
  fern: "thread.wallpaper.fern",
  olive: "thread.wallpaper.olive",
  sunset: "thread.wallpaper.dusk",
  tide: "thread.wallpaper.tide",
  bands: "thread.wallpaper.bands",
  arches: "thread.wallpaper.arches",
  blocks: "thread.wallpaper.blocks",
  monstera: "thread.wallpaper.monstera",
  garden: "thread.wallpaper.garden",
  scribbles: "thread.wallpaper.scribbles",
  bars: "thread.wallpaper.bars",
  moon: "thread.wallpaper.moon",
  orbit: "thread.wallpaper.orbit",
  poppy: "thread.wallpaper.poppy",
  reeds: "thread.wallpaper.reeds",
  wheat: "thread.wallpaper.wheat",
  dots: "thread.wallpaper.dots",
  grid: "thread.wallpaper.grid",
  waves: "thread.wallpaper.waves",
  rings: "thread.wallpaper.rings",
  circles: "thread.wallpaper.circles",
  triangles: "thread.wallpaper.triangles",
  diamonds: "thread.wallpaper.diamonds",
  cream: "thread.wallpaper.cream",
  stone: "thread.wallpaper.stone",
  coral: "thread.wallpaper.coral",
  teal: "thread.wallpaper.teal",
  rose: "thread.wallpaper.rose",
  fog: "thread.wallpaper.fog",
  sand: "thread.wallpaper.sand",
  pearl: "thread.wallpaper.pearl",
  doodles: "thread.wallpaper.doodles",
  aurora: "thread.wallpaper.aurora",
  sage: "thread.wallpaper.sage",
  mint: "thread.wallpaper.mint",
  sky: "thread.wallpaper.sky",
  iris: "thread.wallpaper.iris",
  lavender: "thread.wallpaper.lavender",
  blush: "thread.wallpaper.blush",
  peach: "thread.wallpaper.peach",
  butter: "thread.wallpaper.butter",
  paper: "thread.wallpaper.paper",
  dusk: "thread.wallpaper.dusk",
  ocean: "thread.wallpaper.ocean",
  ember: "thread.wallpaper.ember",
  moss: "thread.wallpaper.moss",
};


// A chat theme's name, as a row's value (Settings → Chats, a chat's info). The built-in "default" theme is called Plain
// there, so the row doesn't read "Chat theme: Default"; a photo is "Your photo". One not listed reads as Plain.
export function wallpaperName(id: string, t: Translate): string {
  if (wallpaperPhoto(id)) return t("settings.wallpaper.photo");
  if (customParts(id)) return t("thread.wallpaper.custom");
  const key = WALLPAPER_NAMES[id];
  return key ? t(key) : t("settings.wallpaper.plain");
}

const STATUS_BACKGROUND_NAMES: Record<StatusBackground, Key> = {
  teal: "status.bg.teal",
  green: "status.bg.green",
  blue: "status.bg.blue",
  indigo: "status.bg.indigo",
  violet: "status.bg.violet",
  magenta: "status.bg.magenta",
  rose: "status.bg.rose",
  coral: "status.bg.coral",
  orange: "status.bg.orange",
  amber: "status.bg.amber",
  slate: "status.bg.slate",
  midnight: "status.bg.midnight",
  cream: "status.bg.cream",
};

// A bottom sheet on phones, a dialog on desktop. Every picker in the thread uses it.
export function PickerSheet({ open, onClose, title, children, footer, layer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; layer?: string }) {
  return (
    <Sheet open={open} onClose={onClose} title={title} bodyClassName="flex flex-col" layer={layer}>
      <div className="flex-1 px-5 pb-5">{children}</div>
      {footer && <div className="border-t border-foreground/[0.08] px-5 py-3">{footer}</div>}
    </Sheet>
  );
}

// Search the whole directory by name, username or phone. Results come from the server and are shown only for the current query.
export function useDirectory(query: string) {
  const { state } = useApp();
  const me = state.me.id;
  const trimmed = query.trim();
  const active = trimmed.length >= 2 || trimmed.replace(/\D/g, "").length >= 4;
  const [found, setFound] = useState<{ key: string; results: User[] }>({ key: "", results: [] });
  useEffect(() => {
    if (!active) return;
    let alive = true;
    const timer = window.setTimeout(() => {
      // A search that can't reach the server finds nobody, rather than leaving the list waiting. A sealed profile shows as this
      // browser can open it (lib/e2e/profile.ts): people who sent it their key show their photo, anyone else their initials.
      void findPeople(trimmed)
        .then((list) => (list.some((u) => u.sealed) ? import("@/lib/e2e/profile").then((m) => m.openUsers(list, me)) : list))
        .then(
          (list) => {
            if (alive) setFound({ key: trimmed, results: list });
          },
          () => {
            if (alive) setFound({ key: trimmed, results: [] });
          },
        );
    }, 220);
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [active, trimmed, me]);
  const current = active && found.key === trimmed;
  return { results: current ? found.results : [], searching: active && !current };
}

// Pick one person: from contacts first, then anyone on Parley who matches the search.
export function ContactSheet({
  open,
  onClose,
  onPick,
  title,
  exclude = [],
  emptyText,
}: {
  open: boolean;
  onClose: () => void;
  // The person comes too, for one found on Parley who isn't among the people this account knows yet.
  onPick: (userId: Id, person: User) => void;
  title?: string;
  exclude?: Id[];
  emptyText?: string;
}) {
  const { state } = useApp();
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const { results, searching } = useDirectory(q);
  const needle = q.trim().toLowerCase();
  const contacts = Object.values(state.users).filter((u) => !u.isMe && !exclude.includes(u.id) && (!needle || u.name.toLowerCase().includes(needle) || u.handle.includes(needle)));
  const contactIds = new Set(Object.keys(state.users));
  const others = results.filter((u) => !u.isMe && !exclude.includes(u.id) && !contactIds.has(u.id));
  const nothing = contacts.length === 0 && others.length === 0;
  return (
    <PickerSheet open={open} onClose={onClose} title={title ?? t("thread.contactSheet.title")}>
      <SearchField value={q} onChange={setQ} placeholder={t("thread.contactSheet.search")} />
      {contacts.length > 0 && <h4 className="mt-4 mb-1 px-1 text-[12px] font-semibold text-muted-foreground">{t("thread.contactSheet.contacts")}</h4>}
      <ul role="list" className="flex flex-col">
        {contacts.map((u) => (
          <PersonButton key={u.id} u={u} onClick={() => onPick(u.id, u)} />
        ))}
      </ul>
      {others.length > 0 && <h4 className="mt-4 mb-1 px-1 text-[12px] font-semibold text-muted-foreground">{t("chats.new.onParley")}</h4>}
      <ul role="list" className="flex flex-col">
        {others.map((u) => (
          <PersonButton key={u.id} u={u} onClick={() => onPick(u.id, u)} />
        ))}
      </ul>
      {searching && <p className="px-1 pt-3 text-[13px] text-muted-foreground">{t("common.searching")}</p>}
      {!searching && nothing && <p className="px-1 pt-6 text-center text-[14px] text-muted-foreground">{needle ? (emptyText ?? t("thread.contactSheet.noMatch")) : t("thread.contactSheet.empty")}</p>}
    </PickerSheet>
  );
}

function PersonButton({ u, onClick }: { u: User; onClick: () => void }) {
  return (
    <li>
      <button onClick={onClick} className="flex w-full items-center gap-3.5 rounded-2xl px-2 py-2.5 text-start transition-colors hover:bg-foreground/[0.05] active:bg-foreground/[0.07]">
        <Avatar name={u.name} hue={u.hue} photo={u.photo} size={42} />
        <span className="min-w-0">
          <span className="block truncate text-[15.5px] font-medium">{u.name}</span>
          <span className="block truncate text-[13px] text-muted-foreground">{u.about || <bdi dir="ltr">@{u.handle}</bdi>}</span>
        </span>
      </button>
    </li>
  );
}

export function SearchField({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <label data-search-field className="glass flex h-11 items-center gap-2.5 rounded-full px-4 transition-[background-color,box-shadow] duration-150">
      <Search size={17} className="text-muted-foreground" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground" aria-label={placeholder} />
    </label>
  );
}

// How long a poll can stay open for votes: no end, or one of these from when it is sent.
const POLL_ENDS = { hour: 3_600_000, day: 86_400_000, threeDays: 3 * 86_400_000, week: 7 * 86_400_000 } as const;
type PollEnd = keyof typeof POLL_ENDS | "never";
const POLL_END_CHOICES: PollEnd[] = ["never", "hour", "day", "threeDays", "week"];
// As many options as WhatsApp's polls take.
const POLL_OPTIONS_MAX = 12;

export function PollSheet({ open, onClose, onCreate }: { open: boolean; onClose: () => void; onCreate: (meta: Meta) => void }) {
  const { t } = useI18n();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [multi, setMulti] = useState(false);
  const [ends, setEnds] = useState<PollEnd>("never");
  // A quiz has one right answer (an index into the options as typed) and, if wanted, why it's right.
  const [quiz, setQuiz] = useState(false);
  const [answer, setAnswer] = useState<number | null>(null);
  const [explain, setExplain] = useState("");
  const [hideVoters, setHideVoters] = useState(false);
  const [addable, setAddable] = useState(false);
  const filled = options.map((o, i) => ({ text: o.trim(), i })).filter((o) => o.text);
  const answerOk = !quiz || (answer !== null && !!options[answer]?.trim());
  const valid = question.trim() && filled.length >= 2 && answerOk;
  const reset = () => {
    setQuestion("");
    setOptions(["", ""]);
    setMulti(false);
    setEnds("never");
    setQuiz(false);
    setAnswer(null);
    setExplain("");
    setHideVoters(false);
    setAddable(false);
  };
  const removeOption = (i: number) => {
    setOptions((arr) => arr.filter((_, j) => j !== i));
    setAnswer((a) => (a === null || a === i ? null : a > i ? a - 1 : a));
  };
  return (
    <PickerSheet
      open={open}
      onClose={() => {
        onClose();
        reset();
      }}
      title={t("thread.poll.new")}
      footer={
        <Button className="w-full" disabled={!valid} onClick={(e) => {
          // The sheet turns into the poll in the chat (lib/send-flight.ts).
          e.currentTarget.closest("[role=dialog]")?.setAttribute("data-flight-morph", "");
          onCreate({
            question: question.trim(),
            multi: quiz ? false : multi,
            options: filled.map((o) => ({ text: o.text, votes: [] })),
            ...(ends === "never" ? {} : { endsAt: Date.now() + POLL_ENDS[ends] }),
            // The right answer as an index into the options that are sent (the empty ones are left out).
            ...(quiz && answer !== null ? { quiz: { answer: filled.findIndex((o) => o.i === answer), ...(explain.trim() ? { explain: explain.trim().slice(0, 200) } : {}) } } : {}),
            ...(hideVoters ? { hideVoters: true } : {}),
            ...(addable && !quiz ? { addable: true } : {}),
          });
          onClose();
          reset();
        }}>
          <Send size={16} className="rtl:-scale-x-100" /> {t("thread.poll.send")}
        </Button>
      }
    >
      <div className="flex flex-col gap-3">
        <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={t("thread.poll.question")} aria-label={t("thread.poll.question")} maxLength={120} className="glass h-12 rounded-2xl px-4 text-[15.5px] outline-none placeholder:text-muted-foreground" />
        {options.map((o, i) => {
          const right = quiz && answer === i;
          return (
            <div key={i} className={cn("glass flex h-12 items-center gap-2 rounded-2xl pe-2 transition-[padding] duration-200", quiz ? "ps-2" : "ps-4")}>
              <AnimatePresence initial={false}>
                {quiz && (
                  <motion.button
                    key="right"
                    type="button"
                    role="radio"
                    aria-checked={right}
                    aria-label={t("thread.poll.pickRight", { option: o.trim() || t("thread.poll.option", { n: i + 1 }) })}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={spring}
                    onClick={() => setAnswer(i)}
                    className="hit-area relative grid size-8 shrink-0 place-items-center rounded-full"
                  >
                    <span className={cn("grid size-[22px] place-items-center rounded-full border-[1.5px] transition-[background-color,border-color] duration-150", right ? "border-transparent bg-[#22A06B] text-white" : "border-foreground/30")}>
                      {right && <Check size={13} strokeWidth={2.8} />}
                    </span>
                  </motion.button>
                )}
              </AnimatePresence>
              <input
                value={o}
                onChange={(e) => setOptions((arr) => arr.map((x, j) => (j === i ? e.target.value : x)))}
                placeholder={t("thread.poll.option", { n: i + 1 })}
                aria-label={t("thread.poll.option", { n: i + 1 })}
                maxLength={100}
                className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
              />
              {options.length > 2 && (
                <button aria-label={t("thread.poll.removeOption")} onClick={() => removeOption(i)} className="hit-area relative grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-foreground/[0.07]">
                  <Minus size={15} />
                </button>
              )}
            </div>
          );
        })}
        {options.length < POLL_OPTIONS_MAX && (
          <button onClick={() => setOptions((arr) => [...arr, ""])} className="flex h-11 items-center justify-center gap-2 rounded-2xl text-[14px] font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.05] hover:text-foreground">
            <Plus size={16} /> {t("thread.poll.addOption")}
          </button>
        )}
        <div className="glass flex flex-col rounded-2xl">
          <PollSwitch label={t("thread.poll.quizMode")} note={quiz ? (answer === null ? t("thread.poll.pickRightFirst") : t("thread.poll.quizModeNote")) : undefined} checked={quiz} onChange={(on) => {
            setQuiz(on);
            if (on) setAddable(false);
          }} />
          <AnimatePresence initial={false}>
            {quiz && (
              <motion.div key="why" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={spring} className="overflow-hidden">
                <div className="px-4 pb-3">
                  <input value={explain} onChange={(e) => setExplain(e.target.value)} maxLength={200} placeholder={t("thread.poll.explain")} aria-label={t("thread.poll.explain")} className="h-10 w-full rounded-xl bg-foreground/[0.05] px-3 text-[14.5px] outline-none placeholder:text-muted-foreground" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <PollSwitch label={t("thread.poll.multiple")} checked={multi && !quiz} disabled={quiz} onChange={setMulti} />
          <PollSwitch label={t("thread.poll.hideVoters")} note={hideVoters ? t("thread.poll.hideVotersNote") : undefined} checked={hideVoters} onChange={setHideVoters} />
          <PollSwitch label={t("thread.poll.letAdd")} checked={addable && !quiz} disabled={quiz} onChange={setAddable} />
        </div>
        <div className="glass flex flex-col gap-2.5 rounded-2xl px-4 pt-3 pb-3.5">
          <span id="poll-ends" className="text-[15px]">{t("thread.poll.ends")}</span>
          <div role="radiogroup" aria-labelledby="poll-ends" className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1">
            {POLL_END_CHOICES.map((choice) => (
              <button
                key={choice}
                type="button"
                role="radio"
                aria-checked={ends === choice}
                onClick={() => setEnds(choice)}
                className={cn(
                  "h-8 shrink-0 rounded-full px-3.5 text-[13.5px] font-medium transition-colors",
                  ends === choice ? "metal" : "bg-foreground/[0.06] text-muted-foreground hover:text-foreground",
                )}
              >
                {t(`thread.poll.end.${choice}`)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </PickerSheet>
  );
}

// One of a new poll's switches, a row of the card that holds them, with a note under it when it needs one. A channel's poll
// sheet uses it too (channel-poll.tsx).
export function PollSwitch({ label, note, checked, disabled, onChange }: { label: string; note?: string; checked: boolean; disabled?: boolean; onChange: (on: boolean) => void }) {
  return (
    <div className="flex flex-col border-b border-foreground/[0.07] px-4 py-3 last:border-b-0">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[15px]">{label}</span>
        <Switch checked={checked} disabled={disabled} onChange={onChange} label={label} />
      </div>
      {note && <p className="mt-1 pe-12 text-[12.5px] leading-snug text-muted-foreground">{note}</p>}
    </div>
  );
}

function sendableChats(state: State, lockedOpen: boolean, except: Id[]): Chat[] {
  const me = state.me.id;
  return state.chats
    .filter((c) => {
      if (c.exited || c.archived || except.includes(c.id) || c.screen || (c.locked && !lockedOpen)) return false;
      if (c.kind === "announcement") return c.admins.includes(me);
      if (c.kind === "group") return mayInGroup(c, me, "send");
      const other = c.memberIds.find((id) => id !== me);
      return !other || !state.blocked.includes(other);
    })
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.lastAt - a.lastAt);
}

export function ForwardSheet({ open, onClose, chatIds, onPick, title }: { open: boolean; onClose: () => void; chatIds: Id[]; onPick: (chatId: Id) => void; title?: string }) {
  const { state, lockedOpen } = useApp();
  const { t } = useI18n();
  const list = sendableChats(state, lockedOpen, chatIds);
  return (
    <PickerSheet open={open} onClose={onClose} title={title ?? t("thread.forward.title")}>
      <ul role="list" className="flex flex-col">
        {list.map((c) => (
          <li key={c.id}>
            <button onClick={() => onPick(c.id)} className="flex w-full items-center gap-3.5 rounded-2xl px-2 py-2.5 text-start transition-colors hover:bg-foreground/[0.05] active:bg-foreground/[0.07]">
              <Avatar name={c.name} hue={c.hue} photo={c.photo} size={42} />
              <span className="min-w-0 truncate text-[15.5px] font-medium">{c.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </PickerSheet>
  );
}

// Forwarding messages: tick the chats to send them to, then Send. A forward goes to at most five chats; messages forwarded
// before go to one group at a time, and a message forwarded many times to one chat at a time (lib/forwarding.ts). Where only
// one chat may be picked, picking another moves the tick. The note at the top says why when the limit is lower.
export function ForwardMessagesSheet({ open, onClose, messages, except, onSend }: { open: boolean; onClose: () => void; messages: Message[]; except: Id[]; onSend: (chatIds: Id[]) => void }) {
  const { state, lockedOpen, toast } = useApp();
  const { t, format, locale } = useI18n();
  const [picked, setPicked] = useState<Id[]>([]);
  const [q, setQ] = useState("");
  const limit = forwardLimit(messages);
  const chats = sendableChats(state, lockedOpen, except);
  const needle = q.trim().toLowerCase();
  const shown = needle ? chats.filter((c) => c.name.toLowerCase().includes(needle)) : chats;
  const pickedChats = picked.map((id) => chats.find((c) => c.id === id)).filter((c): c is Chat => !!c);
  const close = () => {
    onClose();
    setPicked([]);
    setQ("");
  };
  const toggle = (c: Chat) => {
    if (picked.includes(c.id)) return setPicked((p) => p.filter((id) => id !== c.id));
    if (shut(c)) return toast(t("thread.forward.viralOff"));
    // One chat at a time: the tick moves.
    if (limit.chats === 1) return setPicked([c.id]);
    if (canAdd(pickedChats, c, limit)) return setPicked((p) => [...p, c.id]);
    if (pickedChats.length >= limit.chats) toast(t("thread.forward.limitChats", { count: limit.chats }));
    else toast(t("thread.forward.limitGroups"));
  };
  const send = () => {
    if (!pickedChats.length) return;
    onSend(pickedChats.map((c) => c.id));
    setPicked([]);
    setQ("");
  };
  // A group whose admins keep "Forwarded many times" messages to themselves (group-admin.tsx, the viral rule).
  const shut = (c: Chat) => limit.reason === "many" && c.kind === "group" && !mayInGroup(c, state.me.id, "viral");
  const full = (c: Chat) => shut(c) || (limit.chats > 1 && !picked.includes(c.id) && !canAdd(pickedChats, c, limit));
  const names = nameList(pickedChats.map((c) => c.name), locale);

  return (
    <PickerSheet
      open={open}
      onClose={close}
      title={t("thread.forward.title")}
      footer={
        <div className="flex items-center gap-3">
          <p className="min-w-0 flex-1 truncate text-[14px]" aria-live="polite" dir="auto">
            {pickedChats.length ? (
              <span className="font-medium">{names}</span>
            ) : (
              <span className="text-muted-foreground">{limit.chats === 1 ? t("thread.forward.pickOne") : t("thread.forward.pickUpTo", { count: limit.chats })}</span>
            )}
          </p>
          <span className="shrink-0 text-[12.5px] text-muted-foreground tabular-nums">{t("thread.forward.count", { n: format.number(pickedChats.length), max: format.number(limit.chats) })}</span>
          <button
            type="button"
            onClick={send}
            disabled={!pickedChats.length}
            aria-label={t("thread.forward.send")}
            className="metal-sheen hit-area relative grid size-11 shrink-0 place-items-center rounded-full transition-[transform,filter,opacity] duration-base active:scale-[0.94] disabled:opacity-40"
          >
            <Send size={18} className="rtl:-scale-x-100" />
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {/* The note, the search and the chosen chats stay in view while the list scrolls under them. */}
        <div className="sticky top-0 z-10 flex flex-col gap-3 bg-[color-mix(in_oklab,var(--card)_88%,transparent)] px-5 pb-1 backdrop-blur-xl">
        {limit.reason && (
          <p data-forward-limit={limit.reason} className="flex items-start gap-2.5 rounded-2xl bg-foreground/[0.04] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
            {limit.reason === "many" ? <ForwardedManyIcon size={15} className="mt-0.5 shrink-0 rtl:-scale-x-100" /> : <Forward size={15} aria-hidden className="mt-0.5 shrink-0 rtl:-scale-x-100" />}
            {limit.reason === "many" ? t("thread.forward.manyNote") : t("thread.forward.forwardedNote")}
          </p>
        )}
        <SearchField value={q} onChange={setQ} placeholder={t("thread.forward.search")} />
        <AnimatePresence initial={false}>
          {pickedChats.length > 0 && limit.chats > 1 && (
            <motion.ul
              key="chips"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={spring}
              aria-label={t("thread.forward.picked")}
              className="no-scrollbar -mx-1 flex shrink-0 gap-3 overflow-x-auto px-1"
            >
              {pickedChats.map((c) => (
                <motion.li key={c.id} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={spring} className="w-[58px] shrink-0">
                  <button type="button" onClick={() => toggle(c)} aria-label={t("thread.forward.unpick", { name: c.name })} className="group flex w-full flex-col items-center gap-1">
                    <span className="relative">
                      <Avatar name={c.name} hue={c.hue} photo={c.photo} size={46} />
                      <span className="absolute -end-0.5 -bottom-0.5 grid size-5 place-items-center rounded-full bg-foreground text-background ring-2 ring-background transition-transform group-active:scale-90">
                        <X size={11} strokeWidth={3} />
                      </span>
                    </span>
                    <span className="w-full truncate text-center text-[11.5px] font-medium">{c.name.split(" ")[0]}</span>
                  </button>
                </motion.li>
              ))}
            </motion.ul>
          )}
        </AnimatePresence>
        </div>
        <ul role="list" aria-label={t("thread.forward.chats")} className="-mx-2 flex flex-col">
          {shown.map((c) => {
            const on = picked.includes(c.id);
            const off = full(c);
            return (
              <li key={c.id}>
                <button
                  type="button"
                  role={limit.chats === 1 ? "radio" : "checkbox"}
                  aria-checked={on}
                  aria-disabled={off || undefined}
                  onClick={() => toggle(c)}
                  className={cn("focus-inset flex w-full items-center gap-3.5 rounded-2xl px-2 py-2.5 text-start transition-[background-color,opacity] duration-150 hover:bg-foreground/[0.05] active:bg-foreground/[0.07]", off && "opacity-45")}
                >
                  <Avatar name={c.name} hue={c.hue} photo={c.photo} size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15.5px] font-medium" dir="auto">{c.name}</span>
                    {c.kind !== "direct" && (
                      <span data-forward-shut={shut(c) || undefined} className="block truncate text-[12.5px] text-muted-foreground">
                        {shut(c) ? t("thread.forward.viralOffShort") : t("chats.palette.group")}
                      </span>
                    )}
                  </span>
                  <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border-2 transition-colors duration-200", on ? "metal border-transparent" : "border-foreground/25")}>
                    <Tick on={on} size={13} strokeWidth={3} />
                  </span>
                </button>
              </li>
            );
          })}
          {shown.length === 0 && <li className="px-2 py-6 text-center text-[14px] text-muted-foreground">{needle ? t("thread.forward.noMatch", { query: q.trim() }) : t("thread.forward.noChats")}</li>}
        </ul>
      </div>
    </PickerSheet>
  );
}

// The line of colours in the Chat tab, after the default: the rainbow at its end opens a square for any other colour.
// Twenty-two colours, each a different tone (not a basic hue): the line is three rows of eight, the default first and the
// rainbow last, which opens the colour square for any other colour.
const SET_COLOURS: readonly string[] = [
  "#1d2a44", "#3d5a80", "#0f4c5c", "#1b7078", "#5f8f7a", "#6b8f71", "#4a5d3a", "#6b6a2e",
  "#8f9e5d", "#c9a77c", "#b08a6a", "#b5573a", "#5c1a2a", "#8a2f5b", "#6b2d5c", "#d6a0a0",
  "#8e7cc3", "#3b3f8f", "#3d2a1e", "#4a4f57", "#262626", "#4b2360",
];
const RAINBOW = "conic-gradient(from 90deg, #ff5f6d, #ffb347, #f7f35b, #5be39a, #4fc3f7, #8f7cff, #f06ac8, #ff5f6d)";
// The selection ring: one element, shared by layout id, so it glides from the colour picked before to this one.
const COLOUR_RING = "pointer-events-none absolute -inset-[4px] rounded-[calc(var(--bubble-radius)+4px)] border-[1.5px] border-foreground";
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

// One colour, drawn as a single bubble in it: ringed and ticked when it is the one picked.
function BubbleColourTile({ id, hex, on, name, onPick }: { id: string; hex: string; on: boolean; name: string; onPick: () => void }) {
  const reduce = useReduceMotion();
  return (
    <button
      type="button"
      aria-label={name}
      aria-pressed={on}
      data-bubble-colour={id}
      onClick={onPick}
      className="group flex min-w-0 justify-center rounded-2xl focus-visible:outline-none"
    >
      <span
        style={bubbleColourStyle(`${DEFAULT_BUBBLE}@${hex}`)}
        className="relative grid h-10 w-full place-items-center rounded-(--bubble-radius) bg-(--bubble-out) text-(--bubble-out-text) transition-transform duration-base group-active:scale-[0.94] dark:shadow-[inset_0_0_0_1px_rgb(255_248_235/0.1)]"
      >
        {on && (
          <>
            <motion.span layoutId="colour-ring" transition={spring} aria-hidden className={COLOUR_RING} />
            <motion.span initial={reduce ? false : { opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={spring} aria-hidden className="relative grid place-items-center">
              <Check size={14} strokeWidth={2.8} />
            </motion.span>
          </>
        )}
      </span>
    </button>
  );
}

// The colour square is this big, in CSS pixels, and keeps this far from the screen's edges and from its tile.
const SQUARE_W = 248;
const SQUARE_H = 304;
const EDGE = 8;

// Where the square opens from its tile. It grows from the tile's right corner: upward on a phone, where the sheet sits at
// the bottom of the screen, and downward on a computer. Either way it takes the side that has room when the first is short.
function squareSpot(r: DOMRect): { left: number; top: number; origin: string } {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const roomAbove = r.top - EDGE;
  const roomBelow = vh - r.bottom - EDGE;
  const up = vw < 640 ? roomAbove >= SQUARE_H || roomAbove >= roomBelow : roomBelow < SQUARE_H && roomAbove > roomBelow;
  const top = up ? r.top - EDGE - SQUARE_H : r.bottom + EDGE;
  return {
    left: Math.min(Math.max(r.right - SQUARE_W, EDGE), vw - SQUARE_W - EDGE),
    top: Math.min(Math.max(top, EDGE), vh - SQUARE_H - EDGE),
    origin: up ? "100% 100%" : "100% 0%",
  };
}

// The rainbow tile. A press opens the colour square out of it, and the square stays until it is pressed again, pressed
// outside, or Escape is pressed. The colour is saved when the press on the square ends, not on every move.
function CustomColourTile({ hex, on, name, onPick }: { hex: string; on: boolean; name: string; onPick: (hex: string) => void }) {
  const reduce = useReduceMotion();
  const tile = useRef<HTMLButtonElement>(null);
  const square = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<ReturnType<typeof squareSpot> | null>(null);
  const close = useCallback(() => setSpot(null), []);
  useLayer(spot !== null, close);

  useEffect(() => {
    if (!spot) return;
    const outside = (e: PointerEvent) => {
      const target = e.target as Node;
      if (tile.current?.contains(target) || square.current?.contains(target)) return;
      close();
    };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close, true);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close, true);
    };
  }, [spot, close]);

  const toggle = () => {
    if (spot) return close();
    const r = tile.current?.getBoundingClientRect();
    if (r) setSpot(squareSpot(r));
  };

  return (
    <>
      <button
        ref={tile}
        type="button"
        aria-label={name}
        aria-haspopup="dialog"
        aria-expanded={spot !== null}
        data-bubble-colour="custom"
        onClick={toggle}
        className="group flex min-w-0 justify-center rounded-2xl focus-visible:outline-none"
      >
        <span style={{ background: RAINBOW }} className="relative grid h-10 w-full place-items-center rounded-(--bubble-radius) transition-transform duration-base group-active:scale-[0.94]">
          {on && (
            <>
              <motion.span layoutId="colour-ring" transition={spring} aria-hidden className={COLOUR_RING} />
              <motion.span initial={reduce ? false : { opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={spring} aria-hidden className="relative grid place-items-center text-white drop-shadow-[0_1px_2px_rgb(0_0_0/0.45)]">
                <Check size={14} strokeWidth={2.8} />
              </motion.span>
            </>
          )}
        </span>
      </button>
      <AnimatePresence>{spot && <ColourSquarePopover key="square" ref={square} spot={spot} name={name} hex={hex} reduce={reduce} onPick={onPick} />}</AnimatePresence>
    </>
  );
}

// The square as a layer over the page. It grows out of its tile when it opens and shrinks back into it when it closes.
function ColourSquarePopover({
  ref,
  spot,
  name,
  hex,
  reduce,
  onPick,
}: {
  ref: Ref<HTMLDivElement>;
  spot: ReturnType<typeof squareSpot>;
  name: string;
  hex: string;
  reduce: boolean;
  onPick: (hex: string) => void;
}) {
  return createPortal(
    <motion.div
      ref={ref}
      role="dialog"
      aria-label={name}
      initial={reduce ? false : { opacity: 0, scale: 0.35 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={reduce ? undefined : { opacity: 0, scale: 0.35, transition: { duration: 0.2, ease: [0.4, 0, 0.2, 1] } }}
      transition={spring}
      style={{ position: "fixed", left: spot.left, top: spot.top, width: SQUARE_W, height: SQUARE_H, transformOrigin: spot.origin, zIndex: 60 }}
      className="rounded-[22px] bg-background p-3 shadow-[0_10px_24px_-10px_rgb(31_29_26/0.35)] ring-1 ring-foreground/10"
    >
      <ColourSquare hex={hex} onCommit={onPick} />
    </motion.div>,
    document.body,
  );
}

// The square and the hue strip under it. A drag in the square sets saturation and brightness; the strip sets hue. The
// colour is saved when the press ends, so a drag does not save a colour on every move.
function ColourSquare({ hex, onCommit }: { hex: string; onCommit: (hex: string) => void }) {
  const { t } = useI18n();
  const pad = useRef<HTMLDivElement>(null);
  const [hsv, setHsv] = useState(() => hexToHsv(hex));
  const current = hsvToHex(hsv.h, hsv.s, hsv.v);

  const reach = (e: ReactPointerEvent<HTMLDivElement>) => {
    const r = pad.current?.getBoundingClientRect();
    if (!r) return;
    const s = clamp01((e.clientX - r.left) / r.width);
    const v = clamp01(1 - (e.clientY - r.top) / r.height);
    setHsv((p) => ({ ...p, s, v }));
  };

  return (
    <div className="flex flex-col gap-2.5">
      <div
        ref={pad}
        role="application"
        aria-label={t("thread.wallpaper.shade")}
        tabIndex={0}
        className="relative aspect-square w-full cursor-crosshair touch-none rounded-[14px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))` }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          reach(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) reach(e);
        }}
        onPointerUp={(e) => {
          e.currentTarget.releasePointerCapture(e.pointerId);
          onCommit(current);
        }}
        // A cancelled press (the system took the pointer) still keeps the colour it reached.
        onPointerCancel={() => onCommit(current)}
        // The arrow keys move through the square from the keyboard, a step at a time (a larger one with Shift).
        onKeyDown={(e) => {
          const step = e.shiftKey ? 0.1 : 0.02;
          const move: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
          const m = move[e.key];
          if (!m) return;
          e.preventDefault();
          setHsv((p) => ({ ...p, s: clamp01(p.s + m[0]), v: clamp01(p.v + m[1]) }));
        }}
        onKeyUp={(e) => {
          if (e.key.startsWith("Arrow")) onCommit(current);
        }}
      >
        <span
          aria-hidden
          className="pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_2px_6px_rgb(0_0_0/0.35)]"
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: current }}
        />
      </div>
      <input
        type="range"
        min={0}
        max={359}
        step={1}
        value={Math.round(hsv.h)}
        aria-label={t("thread.wallpaper.hue")}
        onChange={(e) => setHsv((p) => ({ ...p, h: Number(e.target.value) }))}
        onPointerUp={() => onCommit(current)}
        onKeyUp={() => onCommit(current)}
        className="h-3.5 w-full cursor-pointer appearance-none rounded-full bg-[linear-gradient(to_right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)] [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[3px] [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-transparent [&::-webkit-slider-thumb]:-mt-[3px] [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[3px] [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:bg-transparent [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_rgb(0_0_0/0.25),0_1px_4px_rgb(0_0_0/0.3)]"
      />
      <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
        <span aria-hidden className="size-4 rounded-full ring-1 ring-foreground/15" style={{ background: current }} />
        <span className="tabular-nums">{current}</span>
      </div>
    </div>
  );
}

export function WallpaperSheet({
  open,
  onClose,
  chat,
  current,
  onPick,
}: {
  open: boolean;
  onClose: () => void;
  chat?: Chat;
  current?: string;
  onPick?: (id: string) => void;
}) {
  const { state, act, toast } = useApp();
  const { t, format, errorText } = useI18n();
  const reduce = useReduceMotion();
  const [tab, setTab] = useState<"background" | "chat">("background");
  const [busy, setBusy] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  // Parley Plus: its looks are offered where billing is set up, and a person without Plus sees them locked until they get it.
  const plusOffered = usePlusOffered();
  const plusStatus = usePlus(plusOffered && open).status;
  const plusLocked = plusOffered && plusStatus !== null && !plusStatus.plus;
  const [plusOpen, setPlusOpen] = useState(false);
  // What the last pick did, in one reserved line under the tabs: it takes no room over the tiles, and it clears itself.
  const [note, setNote] = useState<{ id: number; text: string } | null>(null);
  const noteTimer = useRef(0);
  // Each line the picker says gets its own number, so a repeated line still animates in again.
  const noteSeq = useRef(0);
  const say = (text: string) => {
    window.clearTimeout(noteTimer.current);
    noteSeq.current += 1;
    setNote({ id: noteSeq.current, text });
    noteTimer.current = window.setTimeout(() => setNote(null), 1800);
  };

  // What is saved for this chat (or, in Settings, the default).
  const active = current ?? chat?.wallpaper ?? "default";
  const bubbleActive = chat ? (chat.bubble ?? "default") : state.settings.bubbleDefault;
  // The person's photos, in the order added. A photo a chat or the default uses is listed too, so none goes missing.
  const photos = photoWallpapers(state.settings.wallpaperPhotos, [state.settings.wallpaperDefault, ...state.chats.map((c) => c.wallpaper)]);

  // Picking a background changes only the background; the bubble is the person's own colour.
  const setWall = (id: string) => {
    if (onPick) onPick(id);
    else if (chat) act({ type: "chat", chatId: chat.id, patch: { wallpaper: id } });
    else act({ type: "settings", patch: { wallpaperDefault: id } });
  };
  // A picked look takes effect at once. The chat's picture fades into the new one where it is drawn (StageWallpaper,
  // thread.tsx), and the bubble colour blends (lib/bubbles.ts, app/globals.css), so no page-wide transition is needed.
  const pickWall = (id: string, message: string) => {
    setWall(id);
    if (message) say(message);
  };
  const pickBubble = (id: string) => {
    if (chat) act({ type: "chat", chatId: chat.id, patch: { bubble: id } });
    else act({ type: "settings", patch: { bubbleDefault: id } });
    say(t("thread.wallpaper.bubbleApplied", { name: id === "default" ? t("thread.wallpaper.default") : (bubbleColour(id) ?? bubbleName(id, t)) }));
  };

  // The photo is turned upright, scaled down and sent as a JPEG, as a profile photo is. It joins the list, then becomes the theme.
  const addPhoto = async (file: File | undefined) => {
    if (!file || busy) return;
    if (!file.type.startsWith("image/")) return toast(t("errors.media.choosePhoto"));
    if (file.size > WALLPAPER_SOURCE_BYTES) return toast(t("errors.media.photoTooLarge", { size: t("common.size.megabytes", { n: format.number(WALLPAPER_SOURCE_BYTES / 1024 / 1024) }) }));
    setBusy(true);
    const up = await uploadWallpaper(file).finally(() => setBusy(false));
    if (!up) return toast(t("errors.media.photoUnreadableTry"));
    if (!up.ok) return toast(errorText(up));
    const id = up.id;
    act({ type: "settings", patch: { wallpaperPhotos: [...photos.filter((p) => p !== id), id] } });
    pickWall(id, t("settings.wallpaper.photoSet"));
  };
  const picker = useFileInput("image/*", false, (files) => void addPhoto(files[0]));

  // Removing photos: they leave the list, and anything that drew one (Settings, or a chat) goes back to plain.
  const removePicked = () => {
    const gone = new Set(picked);
    if (gone.size === 0) return;
    const patch: SettingsPatch = { wallpaperPhotos: photos.filter((id) => !gone.has(id)) };
    if (gone.has(state.settings.wallpaperDefault)) patch.wallpaperDefault = "default";
    act({ type: "settings", patch });
    for (const c of state.chats) if (gone.has(c.wallpaper)) act({ type: "chat", chatId: c.id, patch: { wallpaper: "default" } });
    toast(t("thread.wallpaper.photosDeleted"));
    setPicked([]);
    setSelecting(false);
  };
  const stopSelecting = () => {
    setSelecting(false);
    setPicked([]);
  };
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  // In a chat, the first theme means "the one in Settings", and its picture shows that one. In Settings it is plain.
  const look = (id: string) => {
    const w = findWallpaper(id === "default" && chat ? state.settings.wallpaperDefault : id);
    return w && w.css !== "none" ? `${wallpaperTile(w)}, var(--background)` : "var(--background)";
  };
  const label = (id: string) => (id === "default" && chat ? t("thread.wallpaper.default") : wallpaperName(id, t));
  // The background tab is one continuous grid: your photos, then the tile that uploads one, then the plain background and
  // the generated pictures. The select and delete controls for the photos sit on the line above the grid.
  const gridItem = "min-w-0";
  const wallTile = (w: Wallpaper) => (
    <div key={w.id} className={gridItem}>
      <ThemeTile label={label(w.id)} on={active === w.id} background={look(w.id)} data={w.id} disabled={selecting} onClick={() => pickWall(w.id, t("thread.wallpaper.applied", { name: label(w.id) }))}>
      </ThemeTile>
    </div>
  );
  // A Plus look: picked when the account has Plus; otherwise it shows a lock and opens Parley Plus instead. A look already in use
  // is never shown as locked, so a lapsed account keeps the look it chose.
  const plusTile = (w: Wallpaper) => {
    const locked = plusLocked && active !== w.id;
    return (
      <div key={w.id} className={gridItem}>
        <ThemeTile
          label={label(w.id)}
          ariaLabel={locked ? t("settings.plus.lockedLabel", { name: label(w.id) }) : undefined}
          on={active === w.id}
          background={look(w.id)}
          data={w.id}
          disabled={selecting}
          onClick={locked ? () => setPlusOpen(true) : () => pickWall(w.id, t("thread.wallpaper.applied", { name: label(w.id) }))}
        >
          {locked && (
            <span aria-hidden className="glass absolute end-1.5 top-1.5 grid size-6 place-items-center rounded-full">
              <Lock size={12} strokeWidth={2} />
            </span>
          )}
        </ThemeTile>
      </div>
    );
  };
  const photosHead = selecting ? (
    <>
      <span className="min-w-0 flex-1 text-[13px] text-muted-foreground" aria-live="polite">
        {t("thread.wallpaper.selected", { n: format.number(picked.length) })}
      </span>
      <Button variant="ghost" size="sm" onClick={stopSelecting}>
        {t("thread.wallpaper.cancel")}
      </Button>
      <Button variant="danger" size="sm" disabled={picked.length === 0 || busy} onClick={removePicked}>
        <Trash2 size={15} strokeWidth={1.9} /> {t("thread.wallpaper.deleteSelected", { n: format.number(picked.length) })}
      </Button>
    </>
  ) : (
    photos.length > 0 && (
      <Button variant="glass" size="sm" className="ms-auto" onClick={() => setSelecting(true)}>
        {t("thread.wallpaper.select")}
      </Button>
    )
  );
  const background = (
    <>
      {(selecting || photos.length > 0) && <div className="mb-2 flex min-h-8 items-center gap-2">{photosHead}</div>}
      <div role="group" aria-label={t("thread.wallpaper.tabBackground")} className="grid grid-cols-3 gap-x-3 gap-y-4 pt-1">
        <AnimatePresence initial={false}>
          {photos.map((id, i) => {
            const src = wallpaperPhoto(id) ?? "";
            return (
              <motion.div key={id} layout initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={spring} className={gridItem}>
                <ThemeTile
                  label={t("settings.wallpaper.photo")}
                  ariaLabel={t("thread.wallpaper.photoN", { n: format.number(i + 1) })}
                  on={active === id}
                  data={id}
                  picked={selecting ? picked.includes(id) : undefined}
                  background={`url("${src}") center / cover no-repeat, var(--background)`}
                  onClick={() => (selecting ? toggle(id) : pickWall(id, t("settings.wallpaper.photoSet")))}
                />
              </motion.div>
            );
          })}
        </AnimatePresence>
        <motion.div layout className={gridItem}>
          <ThemeTile
            label={t("thread.wallpaper.uploadTile")}
            ariaLabel={t("settings.wallpaper.upload")}
            on={false}
            dashed
            data="photo"
            disabled={selecting || busy}
            onClick={() => !busy && picker.open()}
          >
            {busy ? (
              <span className="absolute inset-0 grid place-items-center bg-background/40 backdrop-blur-[2px]">
                <Spinner size={20} />
                <span className="sr-only">{t("settings.wallpaper.uploading")}</span>
              </span>
            ) : (
              <span className="absolute inset-0 grid place-items-center text-foreground/80">
                <span className="grid size-9 place-items-center rounded-full bg-foreground/[0.08] transition-colors duration-base group-hover:bg-foreground/[0.12]">
                  <ImagePlus size={18} strokeWidth={1.8} />
                </span>
              </span>
            )}
          </ThemeTile>
        </motion.div>
        {ARTWORK_WALLPAPERS.map(wallTile)}
        {plusOffered && (
          <>
            <p className="col-span-3 pt-2 text-[13px] font-medium text-muted-foreground">{t("settings.plus.wallpapersGroup")}</p>
            {PLUS_WALLPAPERS.map(plusTile)}
          </>
        )}
      </div>
    </>
  );

  // The chat's bubble is one plain bubble in a colour the person picks, as WhatsApp's are. "Default" is the plain colour: in a
  // chat it is the one in Settings, and in Settings it is the app's own.
  const bubbleEffective = bubbleActive === "default" ? chatBubble(undefined, state.settings.bubbleDefault) : bubbleActive;
  const bubbleHex = bubbleColour(bubbleEffective);
  const defaultOn = (chat ? bubbleActive === "default" : bubbleActive === DEFAULT_BUBBLE) || bubbleHex === DEFAULT_BUBBLE_COLOUR;
  // One line: the default, a set of colours, then the rainbow, which opens a square for any colour at all.
  const bubbles = (
    <div role="group" aria-label={t("thread.wallpaper.bubbleColours")} className="grid grid-cols-8 gap-1.5 pt-1.5">
      <BubbleColourTile id="default" hex={DEFAULT_BUBBLE_COLOUR} on={defaultOn} name={t("thread.wallpaper.default")} onPick={() => pickBubble(chat ? "default" : DEFAULT_BUBBLE)} />
      {SET_COLOURS.map((hex) => (
        <BubbleColourTile key={hex} id={hex} hex={hex} on={bubbleHex === hex} name={hex} onPick={() => pickBubble(`${DEFAULT_BUBBLE}@${hex}`)} />
      ))}
      <CustomColourTile
        hex={bubbleHex ?? DEFAULT_BUBBLE_COLOUR}
        on={bubbleHex !== undefined && bubbleHex !== DEFAULT_BUBBLE_COLOUR && !SET_COLOURS.includes(bubbleHex)}
        name={t("thread.wallpaper.customColour")}
        onPick={(hex) => pickBubble(`${DEFAULT_BUBBLE}@${hex}`)}
      />
    </div>
  );

  return (
    <>
    <PickerSheet
      open={open}
      onClose={() => {
        stopSelecting();
        onClose();
      }}
      title={t("thread.wallpaper.title")}
    >
      {picker.input}
      <div className="mb-2">
        <Segmented
          id="theme-tab"
          label={t("thread.wallpaper.tabs")}
          value={tab}
          onChange={setTab}
          options={[
            { value: "background", label: t("thread.wallpaper.tabBackground") },
            { value: "chat", label: t("thread.wallpaper.tabChat") },
          ]}
        />
      </div>
      <div role="status" aria-live="polite" className="relative mb-1 h-5">
        <AnimatePresence initial={false}>
          {note && (
            <motion.p
              key={note.id}
              initial={reduce ? false : { opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? undefined : { opacity: 0, y: -5 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-x-0 top-0 flex items-center justify-center gap-1.5 text-center text-[12.5px] font-medium text-muted-foreground"
            >
              <Check size={13} strokeWidth={2.6} aria-hidden />
              {note.text}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={tab} initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -4 }} transition={{ duration: 0.16 }}>
          {tab === "background" ? background : bubbles}
        </motion.div>
      </AnimatePresence>
      <p className="mt-4 text-center text-[12.5px] leading-relaxed text-muted-foreground">{chat ? t("thread.wallpaper.chatOnly") : t("thread.wallpaper.defaultHint")}</p>
    </PickerSheet>
    <PlusSheet open={plusOpen} onClose={() => setPlusOpen(false)} />
    </>
  );
}

// A photo for a chat theme may start this big; it is saved at most this many pixels on its longer side.
const WALLPAPER_SOURCE_BYTES = 30 * 1024 * 1024;
const WALLPAPER_SIDE = 1920;

// A photo sent as a wallpaper: its wallpaper id, or null when it can't be read.
async function uploadWallpaper(file: File): Promise<{ ok: true; id: string } | Exclude<Awaited<ReturnType<typeof uploadBlob>>, { ok: true }> | null> {
  const blob = await wallpaperJpeg(file);
  if (!blob) return null;
  const media = uid();
  const res = await uploadBlob(media, blob);
  if (!res.ok) return res;
  return { ok: true, id: photoWallpaperId(media) };
}

// The photo upright, scaled down to WALLPAPER_SIDE, as a JPEG. Null when the browser can't read it.
async function wallpaperJpeg(file: File): Promise<Blob | null> {
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, WALLPAPER_SIDE / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bmp.width * scale));
    canvas.height = Math.max(1, Math.round(bmp.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      bmp.close();
      return null;
    }
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    return await canvasToJpeg(canvas, 0.86);
  } catch {
    return null;
  }
}

// One theme in the chat-theme sheet: its picture and its name. The picked one is ringed inside its own edge (so nothing
// is cut by the sheet) and carries a tick. While several are being chosen (`picked` is set), it carries a check circle instead.
// The mark on an animated theme's tile (WhatsApp's Live icon).
function ThemeTile({
  label,
  ariaLabel,
  on,
  dashed = false,
  background,
  data,
  bubble = false,
  disabled = false,
  picked,
  onClick,
  children,
}: {
  label: string;
  ariaLabel?: string;
  on: boolean;
  dashed?: boolean;
  background?: string;
  // The theme's id, on the button (data-theme-tile, or data-bubble-tile for a bubble style), for tests.
  data?: string;
  bubble?: boolean;
  disabled?: boolean;
  picked?: boolean;
  onClick: () => void;
  children?: ReactNode;
}) {
  const selecting = picked !== undefined;
  return (
    <button
      type="button"
      aria-pressed={selecting ? picked : dashed ? undefined : on}
      aria-label={ariaLabel}
      disabled={disabled}
      data-theme-tile={bubble ? undefined : data}
      data-bubble-tile={bubble ? data : undefined}
      onClick={onClick}
      className={cn("group flex w-full min-w-0 flex-col items-center gap-2 rounded-[18px] disabled:cursor-default", disabled && "opacity-45")}
    >
      <span
        className={cn(
          "relative block w-full overflow-hidden rounded-[16px] border transition-transform duration-base group-active:scale-[0.94]",
          bubble ? "aspect-square" : "aspect-[3/4]",
          dashed ? "border-dashed border-foreground/25 bg-foreground/[0.025]" : "border-foreground/10",
        )}
        style={background ? { background } : undefined}
      >
        {children}
        {on && !selecting && (
          <>
            {/* The ring is shared by layout id, so it glides from the tile picked before to this one. */}
            <motion.span
              layoutId={bubble ? "bubble-ring" : "theme-ring"}
              transition={spring}
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-[15px] shadow-[inset_0_0_0_2px_var(--foreground),inset_0_0_0_4px_var(--background)]"
            />
            <motion.span
              aria-hidden
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={spring}
              className="absolute end-2 top-2 grid size-5 place-items-center rounded-full bg-foreground text-background shadow-[0_1px_4px_rgb(0_0_0/0.25)]"
            >
              <Check size={12} strokeWidth={2.8} />
            </motion.span>
          </>
        )}
        {selecting && (
          <>
            {picked && <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[15px] shadow-[inset_0_0_0_2px_var(--foreground),inset_0_0_0_4px_var(--background)]" />}
            <span
              aria-hidden
              className={cn("absolute end-2 top-2 grid size-5 place-items-center rounded-full border-2 transition-colors duration-base", picked ? "metal border-transparent text-(--metal-text)" : "border-white bg-black/25")}
            >
              {picked && <Check size={12} strokeWidth={2.8} />}
            </span>
          </>
        )}
      </span>
      <span className={cn("line-clamp-2 w-full text-center text-[12.5px] leading-tight", on ? "font-medium text-foreground" : "text-muted-foreground")}>{label}</span>
    </button>
  );
}

export function DisappearingSheet({ open, onClose, chat }: { open: boolean; onClose: () => void; chat: Chat }) {
  const { act, toast } = useApp();
  const { t, locale } = useI18n();
  const options: { value: Chat["disappearing"]; label: string; hint: string }[] = [
    { value: "off", label: t("thread.disappearing.off"), hint: t("thread.disappearing.offHint") },
    { value: "24h", label: disappearingLength("24h", locale), hint: t("thread.disappearing.dayHint") },
    { value: "7d", label: disappearingLength("7d", locale), hint: t("thread.disappearing.weekHint") },
    { value: "90d", label: disappearingLength("90d", locale), hint: t("thread.disappearing.monthsHint") },
  ];
  return (
    <PickerSheet open={open} onClose={onClose} title={t("thread.disappearing.title")}>
      <div className="mb-3 flex items-center gap-3 rounded-2xl bg-foreground/[0.04] p-3.5 text-[13px] text-muted-foreground">
        <Timer size={18} className="shrink-0" /> {t("thread.disappearing.note")}
      </div>
      <ul role="list" className="glass overflow-hidden rounded-[22px] divide-y divide-foreground/[0.07]">
        {options.map((o) => (
          <li key={o.value}>
            <button
              onClick={() => {
                act({ type: "chat", chatId: chat.id, patch: { disappearing: o.value } });
                toast(o.value === "off" ? t("thread.disappearing.offToast") : t("thread.disappearing.onToast", { length: o.label }));
                onClose();
              }}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-start hover:bg-foreground/[0.04]"
            >
              <span className="flex-1">
                <span className="block text-[15px] font-medium">{o.label}</span>
                <span className="block text-[12.5px] text-muted-foreground">{o.hint}</span>
              </span>
              <Tick on={chat.disappearing === o.value} size={18} strokeWidth={2} />
            </button>
          </li>
        ))}
      </ul>
    </PickerSheet>
  );
}

// The colours for a text update, as a row of swatches on the update itself. The chosen one is ringed in the update's
// own ink: white, or near-black on the light colour. On a phone the row is wider than the screen: it scrolls, its edges
// fade where there is more to see, and the chosen swatch is brought to the middle.
export function StatusPicker({ value, onChange, light = false }: { value: string; onChange: (v: string) => void; light?: boolean }) {
  const { t, dir } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState({ before: false, after: false });
  const measure = (el: HTMLElement) => {
    // scrollLeft runs negative in a right-to-left row, so its size is what counts.
    const gone = Math.abs(el.scrollLeft);
    const next = { before: gone > 2, after: gone < el.scrollWidth - el.clientWidth - 2 };
    setMore((m) => (m.before === next.before && m.after === next.after ? m : next));
  };
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => measure(el));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[aria-pressed="true"]')?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [value]);
  const side = dir === "rtl" ? "left" : "right";
  const mask = `linear-gradient(to ${side}, ${more.before ? "transparent" : "#000"}, #000 28px, #000 calc(100% - 28px), ${more.after ? "transparent" : "#000"})`;
  return (
    <div
      ref={ref}
      role="group"
      aria-label={t("status.compose.backgrounds")}
      data-status-swatches
      onScroll={(e) => measure(e.currentTarget)}
      className="no-scrollbar flex gap-3 overflow-x-auto px-1.5 py-1.5"
      style={{ maskImage: mask, WebkitMaskImage: mask }}
    >
      {STATUS_BACKGROUND_IDS.map((key) => {
        const on = value === key;
        return (
          <button
            key={key}
            type="button"
            aria-pressed={on}
            aria-label={t("thread.background.label", { name: t(STATUS_BACKGROUND_NAMES[key]) })}
            data-status-bg={key}
            onClick={() => onChange(key)}
            className="hit-area relative size-8 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(255_255_255/0.32),0_4px_10px_-4px_rgb(0_0_0/0.45)] transition-transform duration-200 hover:scale-105 active:scale-90 [--focus-offset:4px] focus-light"
            style={{ background: STATUS_BACKGROUNDS[key] }}
          >
            {on && <motion.span layoutId="status-bg-ring" aria-hidden className={cn("absolute -inset-[5px] rounded-full border-2", light ? "border-[#1d1b18]" : "border-white")} transition={spring} />}
          </button>
        );
      })}
    </div>
  );
}

export { useFileInput };
