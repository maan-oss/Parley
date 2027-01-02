"use client";

import { lookEverywhere } from "./look-everywhere";
import { useDirectory } from "./directory";
export { useDirectory };

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useMemo, startTransition, useEffect, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Check, Forward, Search, Plus, Minus, X } from "lucide-react";
import { Send } from "./glyphs";
import { cn } from "@/lib/cn";
import { isPhotoWallpaper, ARTWORK_WALLPAPERS, DOODLE_WALLPAPERS, GLASS_WALLPAPERS, PHOTO_WALLPAPERS, customParts, wallpaperTile, type StatusBackground, type Wallpaper } from "@/lib/look";
import { DEFAULT_BUBBLE, DEFAULT_BUBBLE_COLOUR, bubbleColour, bubbleColourStyle, bubbleShape, chatBubble, hexToHsv, hsvToHex } from "@/lib/bubbles";
import { canAdd, forwardLimit } from "@/lib/forwarding";
import { mayInGroup } from "@/lib/groups";
import type { Chat, Id, Message, Meta, SettingsPatch, State, User } from "@/lib/types";
import { useApp } from "./provider";
import { ChoiceMenu, Unfold, Avatar, Button, ForwardedManyIcon, Sheet, Spinner, Switch, popSpring, spring, useReduceMotion, PickMark } from "./ui";

import { nameList } from "./activity";
import { GlassKnob, type KnobHandle } from "./glass-knob";
import { lazyPart } from "./lazy";
import { warmWallpaper } from "./wallpaper-ready";
import { useFileInput } from "./file-input";
import { useI18n } from "./i18n";
import type { Key, Translate } from "@/lib/i18n";
// The chat-theme sheet's own pieces: a photo of the person's own as a theme, uploaded like a profile photo.
import { ImagePlus, Lock, Palette, Trash2 } from "lucide-react";
import { LivingStill, PlusSheet, usePlusPlace } from "./plus";
import { PLUS_WALLPAPERS, findWallpaper, onPage, photoWallpaperId, photoWallpapers, wallpaperPhoto, wallpaperThumb } from "@/lib/look";
import { chatWallpaperId } from "@/lib/folders";
import { bubbleName } from "./theme-bubbles";
import { uid } from "./provider";
import { uploadBlob } from "./upload";
import { PhotoCropper, readPicked, type Picked } from "./profile-photo";

// How long disappearing messages last, in the language's own words: "24 hours", "7 days" (or "24h", "7d").
// The formatters are kept: one is costly to make, and the chat's header says this with every redraw.
const lengthFormats = new Map<string, Intl.NumberFormat>();
export function disappearingLength(value: Exclude<Chat["disappearing"], "off">, locale: string, display: "long" | "narrow" = "long"): string {
  const [n, unit] = value === "24h" ? [24, "hour"] : value === "7d" ? [7, "day"] : [90, "day"];
  const key = `${locale}|${unit}|${display}`;
  let format = lengthFormats.get(key);
  if (!format) lengthFormats.set(key, (format = new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: display })));
  return format.format(n);
}

// The themes' names. The artwork and the live pictures are offered; doodles and the colours offered before are still named
// for a chat set to one (lib/look.ts keeps drawing them).
const WALLPAPER_NAMES: Record<string, Key> = {
  "doodle-travel": "settings.wallpaper.doodle.travel",
  "doodle-food": "settings.wallpaper.doodle.food",
  "doodle-music": "settings.wallpaper.doodle.music",
  "doodle-space": "settings.wallpaper.doodle.space",
  "doodle-nature": "settings.wallpaper.doodle.nature",
  "doodle-pets": "settings.wallpaper.doodle.pets",
  "doodle-love": "settings.wallpaper.doodle.love",
  "doodle-games": "settings.wallpaper.doodle.games",
  "doodle-sport": "settings.wallpaper.doodle.sport",
  "doodle-school": "settings.wallpaper.doodle.school",
  "doodle-tech": "settings.wallpaper.doodle.tech",
  "doodle-weather": "settings.wallpaper.doodle.weather",
  "doodle-party": "settings.wallpaper.doodle.party",
  "doodle-sea": "settings.wallpaper.doodle.sea",
  "doodle-cosy": "settings.wallpaper.doodle.cosy",
  "doodle-city": "settings.wallpaper.doodle.city",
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
  "photo-ribbon": "thread.wallpaper.waves",
  "photo-silk": "thread.wallpaper.blush",
  "photo-amber": "status.bg.amber",
  "photo-coral": "thread.wallpaper.coral",
  "photo-sun": "status.bg.orange",
  "photo-iris": "thread.wallpaper.iris",
  "photo-candy": "thread.wallpaper.bubble.candy",
  "photo-sand": "thread.wallpaper.sand",
  "photo-poppy": "thread.wallpaper.poppy",
  "photo-ocean": "thread.wallpaper.ocean",
  "photo-rings": "thread.wallpaper.rings",
  "photo-orbit": "thread.wallpaper.orbit",
  "photo-indigo": "status.bg.indigo",
  "photo-magenta": "status.bg.magenta",
  "photo-teal": "thread.wallpaper.teal",
  "photo-slate": "status.bg.slate",
  "photo-green": "status.bg.green",
  "photo-gold": "thread.wallpaper.wheat",
  "photo-dusk": "thread.wallpaper.dusk",
  "photo-moon": "status.bg.blue",
  "photo-peaks": "thread.wallpaper.stone",
  "glass-mist": "thread.wallpaper.fog",
  "glass-peach": "thread.wallpaper.peach",
  "glass-lilac": "thread.wallpaper.lavender",
  "glass-sky": "thread.wallpaper.sky",
  "glass-rose": "thread.wallpaper.rose",
  "glass-pearl": "thread.wallpaper.pearl",
  "glass-lagoon": "settings.plus.wallpaper.lagoon",
  "glass-citrus": "thread.wallpaper.butter",
  "glass-midnight": "status.bg.midnight",
  "glass-violet": "status.bg.violet",
  "glass-ember": "thread.wallpaper.ember",
  "glass-forest": "thread.wallpaper.bubble.forest",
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


// What was picked last on this device, the newest first: backgrounds and bubble colours.
const recentLooks = (kind: "walls" | "colours"): string[] => {
  try {
    const kept: unknown = JSON.parse(localStorage.getItem(`parley-looks-${kind}`) ?? "[]");
    return Array.isArray(kept) ? kept.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
};
const usedLook = (kind: "walls" | "colours", id: string | undefined) => {
  if (!id || id === "default") return;
  try {
    localStorage.setItem(`parley-looks-${kind}`, JSON.stringify([id, ...recentLooks(kind).filter((x) => x !== id)].slice(0, 8)));
  } catch {}
};

// A chat theme's name, as a row's value (Settings → Chats, a chat's info). The built-in "default" theme is called Plain
// there, so the row doesn't read "Chat theme: Default"; a photo is "Your photo". One not listed reads as Plain.
export function wallpaperName(id: string, t: Translate): string {
  if (wallpaperPhoto(id)) return t("settings.wallpaper.photo");
  if (customParts(id)) return t("thread.wallpaper.custom");
  const key = WALLPAPER_NAMES[id];
  return key ? t(key) : t("settings.wallpaper.plain");
}

export const STATUS_BACKGROUND_NAMES: Record<StatusBackground, Key> = {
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
// `tall`: a list to search, standing at its full height from the start, as an iPhone's pickers do, so the sheet doesn't grow
// and shrink as the search narrows the list or the keyboard comes and goes.
export const TALL_SHEET = "h-[calc(100dvh-max(76px,env(safe-area-inset-top)_+_56px))] md:h-[min(640px,calc(100dvh-48px))]";
export function PickerSheet({ open, onClose, title, children, footer, layer, tall = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; layer?: string; tall?: boolean }) {
  return (
    <Sheet open={open} onClose={onClose} title={title} bodyClassName="flex flex-col" layer={layer} className={tall ? TALL_SHEET : undefined}>
      <div className="flex-1 px-5 pb-5">{children}</div>
      {/* Pinned at the sheet's foot, so with a phone's keyboard up (searching the list) the button rides above the keys. */}
      {footer && <div className="sheet-bar">{footer}</div>}
    </Sheet>
  );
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
  // Each opening starts with an empty search: a name typed last time isn't kept.
  const [seen, setSeen] = useState(open);
  if (open !== seen) {
    setSeen(open);
    if (open) setQ("");
  }
  const { results, searching } = useDirectory(q);
  const needle = q.trim().toLowerCase();
  const contacts = Object.values(state.users).filter((u) => !u.isMe && !exclude.includes(u.id) && (!needle || u.name.toLowerCase().includes(needle) || u.handle.includes(needle)));
  const contactIds = new Set(Object.keys(state.users));
  const others = results.filter((u) => !u.isMe && !exclude.includes(u.id) && !contactIds.has(u.id));
  const nothing = contacts.length === 0 && others.length === 0;
  return (
    <PickerSheet open={open} onClose={onClose} title={title ?? t("thread.contactSheet.title")} tall>
      <SearchField value={q} onChange={setQ} placeholder={t("thread.contactSheet.search")} />
      {contacts.length > 0 && <h4 className="mt-4 mb-1 text-[12px] font-semibold text-muted-foreground">{t("thread.contactSheet.contacts")}</h4>}
      <ul role="list" className="-mx-2 flex flex-col">
        {contacts.map((u) => (
          <PersonButton key={u.id} u={u} onClick={() => onPick(u.id, u)} />
        ))}
      </ul>
      {others.length > 0 && <h4 className="mt-4 mb-1 text-[12px] font-semibold text-muted-foreground">{t("chats.new.onParley")}</h4>}
      <ul role="list" className="-mx-2 flex flex-col">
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
      <button onClick={onClick} className="flex w-full items-center gap-3.5 rounded-2xl px-2 py-2.5 text-start transition-colors hover:bg-foreground/[0.065] active:bg-foreground/[0.1]">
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
  const { t } = useI18n();
  return (
    <label data-search-field className="search-field flex h-11 items-center gap-2.5 rounded-full px-4">
      <Search size={17} className="text-muted-foreground" />
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} autoComplete="off" enterKeyHint="search" className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground" aria-label={placeholder} />
      {value && (
        <button type="button" aria-label={t("chats.search.clear")} onClick={() => onChange("")} className="hit-area relative -me-2 grid size-8 shrink-0 place-items-center text-muted-foreground transition-colors hover:text-foreground active:scale-90">
          <X size={20} strokeWidth={2} />
        </button>
      )}
    </label>
  );
}

const WallpaperPreview = lazyPart(() => import("./wallpaper-preview").then((m) => m.WallpaperPreview));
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
  // A key that stays with each option while others come and go, so a row going out is the one that was taken out.
  const [optionKeys, setOptionKeys] = useState(() => [uid(), uid()]);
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
    setOptionKeys([uid(), uid()]);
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
    setOptionKeys((arr) => arr.filter((_, j) => j !== i));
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
          {t("thread.poll.send")}
        </Button>
      }
    >
      <div className="flex flex-col gap-3">
        <input value={question} onChange={(e) => setQuestion(e.target.value)} placeholder={t("thread.poll.question")} aria-label={t("thread.poll.question")} maxLength={120} className="field h-[50px] px-5 text-[15.5px] outline-none placeholder:text-muted-foreground" />
        {/* Options come in by growing open under the last one, and go by folding shut, and the rows below close up. In a quiz
            each row's circle grows in at its start and the words slide over to make room; off, they slide back. */}
        <AnimatePresence initial={false}>
          {options.map((o, i) => {
            const right = quiz && answer === i;
            return (
              <motion.div
                key={optionKeys[i]}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 48, opacity: 1 }}
                exit={{ height: 0, opacity: 0, marginTop: -12 }}
                transition={spring}
                className="shrink-0"
              >
                <div className="field flex h-[50px] items-center ps-2.5 pe-2">
                  <AnimatePresence initial={false}>
                    {quiz && (
                      <motion.span key="right" initial={{ width: 0, opacity: 0 }} animate={{ width: 36, opacity: 1 }} exit={{ width: 0, opacity: 0 }} transition={spring} className="flex shrink-0 justify-start overflow-hidden">
                        <button
                          type="button"
                          role="radio"
                          aria-checked={right}
                          aria-label={t("thread.poll.pickRight", { option: o.trim() || t("thread.poll.option", { n: i + 1 }) })}
                          onClick={() => setAnswer(i)}
                          className="hit-area relative grid size-8 shrink-0 place-items-center rounded-full"
                        >
                          <PickMark on={right} fill="green" />
                        </button>
                      </motion.span>
                    )}
                  </AnimatePresence>
                  <input
                    value={o}
                    onChange={(e) => setOptions((arr) => arr.map((x, j) => (j === i ? e.target.value : x)))}
                    placeholder={t("thread.poll.option", { n: i + 1 })}
                    aria-label={t("thread.poll.option", { n: i + 1 })}
                    maxLength={100}
                    className="ms-2 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground"
                  />
                  <AnimatePresence initial={false}>
                    {options.length > 2 && (
                      <motion.button
                        key="minus"
                        initial={{ transform: "scale(0)", opacity: 0 }}
                        animate={{ transform: "scale(1)", opacity: 1 }}
                        exit={{ transform: "scale(0)", opacity: 0 }}
                        transition={spring}
                        aria-label={t("thread.poll.removeOption")}
                        onClick={() => removeOption(i)}
                        className="hit-area relative grid size-7 place-items-center rounded-full text-muted-foreground hover:bg-foreground/[0.07]"
                      >
                        <Minus size={15} />
                      </motion.button>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
        {options.length < POLL_OPTIONS_MAX && (
          <button
            onClick={() => {
              setOptions((arr) => [...arr, ""]);
              setOptionKeys((arr) => [...arr, uid()]);
            }}
            className="flex h-11 items-center justify-center gap-2 rounded-full text-[14px] font-medium text-muted-foreground transition-colors hover:bg-foreground/[0.065] hover:text-foreground"
          >
            <Plus size={16} /> {t("thread.poll.addOption")}
          </button>
        )}
        <div className="glass flex flex-col rounded-2xl">
          {/* Why it's right belongs to the quiz, so it opens inside the quiz's own row, under its note. */}
          <PollSwitch label={t("thread.poll.quizMode")} note={quiz && answer === null ? t("thread.poll.pickRightFirst") : undefined} checked={quiz} onChange={(on) => {
            setQuiz(on);
            if (on) setAddable(false);
          }}>
            <AnimatePresence initial={false}>
              {quiz && (
                <Unfold key="why" className="overflow-hidden">
                  <div className="pt-2.5">
                    <input value={explain} onChange={(e) => setExplain(e.target.value)} maxLength={200} placeholder={t("thread.poll.explain")} aria-label={t("thread.poll.explain")} className="field h-11 w-full px-5 text-[14.5px] outline-none placeholder:text-muted-foreground" />
                  </div>
                </Unfold>
              )}
            </AnimatePresence>
          </PollSwitch>
          <PollSwitch label={t("thread.poll.multiple")} checked={multi && !quiz} disabled={quiz} onChange={setMulti} />
          <PollSwitch label={t("thread.poll.hideVoters")} checked={hideVoters} onChange={setHideVoters} />
          <PollSwitch label={t("thread.poll.letAdd")} checked={addable && !quiz} disabled={quiz} onChange={setAddable} />
        </div>
        <div className="glass flex flex-col gap-2.5 rounded-2xl px-4 pt-3 pb-3.5">
          <span id="poll-ends" className="text-[15px]">{t("thread.poll.ends")}</span>
          {/* The choices wrap onto a second line when they don't fit, so none is cut off at the card's edge. */}
          <div role="radiogroup" aria-labelledby="poll-ends" className="flex flex-wrap gap-1">
            {POLL_END_CHOICES.map((choice) => (
              <button
                key={choice}
                type="button"
                role="radio"
                aria-checked={ends === choice}
                onClick={() => setEnds(choice)}
                className={cn(
                  "relative h-8 shrink-0 rounded-full px-3 text-[13px] font-medium transition-colors duration-base",
                  ends === choice ? "text-(--metal-text)" : "bg-foreground/[0.06] text-muted-foreground hover:text-foreground",
                )}
              >
                {ends === choice && <motion.span layoutId="poll-ends" className="metal absolute inset-0 rounded-full shadow-none!" transition={spring} />}
                <span className="relative">{t(`thread.poll.end.${choice}`)}</span>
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
export function PollSwitch({ label, note, checked, disabled, onChange, children }: { label: string; note?: string; checked: boolean; disabled?: boolean; onChange: (on: boolean) => void; children?: ReactNode }) {
  return (
    <div className="flex flex-col border-b border-foreground/[0.07] px-4 py-3 last:border-b-0">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[15px]">{label}</span>
        <Switch checked={checked} disabled={disabled} onChange={onChange} label={label} />
      </div>
      {/* A note opens under its switch (and closes again), and a note that changes its words fades from one to the next. */}
      <AnimatePresence initial={false} mode="popLayout">
        {note && (
          <Unfold as="p"
            key={note}
            className="overflow-hidden pe-12 text-[12.5px] leading-snug text-muted-foreground"
          >
            <span className="block pt-1">{note}</span>
          </Unfold>
        )}
      </AnimatePresence>
      {children}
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
      {/* The rows' pictures start on the title's line; their highlight reaches a little past it. */}
      <ul role="list" className="-mx-2 flex flex-col">
        {list.map((c) => (
          <li key={c.id}>
            <button onClick={() => onPick(c.id)} className="flex w-full items-center gap-3.5 rounded-2xl px-2 py-2.5 text-start transition-colors hover:bg-foreground/[0.065] active:bg-foreground/[0.1]">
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
            className="metal-sheen hit-area relative grid size-11 shrink-0 place-items-center rounded-full transition-[transform,filter,opacity] duration-base active:scale-[0.92] disabled:opacity-40"
          >
            <Send size={18} className="rtl:-scale-x-100" />
          </button>
        </div>
      }
    >
      <div className="flex flex-col gap-3">
        {/* The search stays in view while the list scrolls under it, on its own glass with nothing behind it; the note and the
            chosen chats scroll with the list. */}
        {limit.reason && (
          <div className="px-5">
          <p data-forward-limit={limit.reason} className="flex items-start gap-2.5 rounded-2xl glass-tile px-3.5 py-2.5 text-[12.5px] leading-relaxed text-muted-foreground">
            {limit.reason === "many" ? <ForwardedManyIcon size={15} className="mt-0.5 shrink-0 rtl:-scale-x-100" /> : <Forward size={15} aria-hidden className="mt-0.5 shrink-0 rtl:-scale-x-100" />}
            {limit.reason === "many" ? t("thread.forward.manyNote") : t("thread.forward.forwardedNote")}
          </p>
          </div>
        )}
        <div className="sticky top-[var(--sheet-head,0px)] z-10 px-5">
          <SearchField value={q} onChange={setQ} placeholder={t("thread.forward.search")} />
        </div>
        <div className="px-5 empty:hidden">
        <AnimatePresence initial={false}>
          {pickedChats.length > 0 && limit.chats > 1 && (
            <Unfold as="ul"
              key="chips"
              aria-label={t("thread.forward.picked")}
              className="no-scrollbar -mx-1 flex shrink-0 gap-3 overflow-x-auto px-1"
            >
              {pickedChats.map((c) => (
                <motion.li key={c.id} layout initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={spring} className="w-[58px] shrink-0">
                  <button type="button" onClick={() => toggle(c)} aria-label={t("thread.forward.unpick", { name: c.name })} className="group flex w-full flex-col items-center gap-1">
                    <span className="relative">
                      <Avatar name={c.name} hue={c.hue} photo={c.photo} size={46} />
                      <span className="absolute -end-0.5 -bottom-0.5 grid size-5 place-items-center rounded-full metal ring-2 ring-background transition-transform group-active:scale-[0.92]">
                        <X size={11} strokeWidth={3} />
                      </span>
                    </span>
                    <span className="w-full truncate text-center text-[11.5px] font-medium">{c.name.split(" ")[0]}</span>
                  </button>
                </motion.li>
              ))}
            </Unfold>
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
                  className={cn("focus-inset flex w-full items-center gap-3.5 rounded-2xl px-2 py-2.5 text-start transition-[background-color,opacity] duration-150 hover:bg-foreground/[0.065] active:bg-foreground/[0.1]", off && "opacity-45")}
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
                  <PickMark on={on} size={24} />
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
// The colours people pick for their bubbles most (the messengers' own blues and greens first), in rainbow order, then the
// quiet ones. The owner found the earlier set of muted, mixed tones random.
const SET_COLOURS: readonly string[] = [
  "#0a84ff", "#2aabee", "#0e9f9a", "#34c759", "#1f9d55", "#2e7d32", "#1f3a68", "#5856d6",
  "#8e44ec", "#af8cf0", "#e64a8b", "#f08db0", "#e53935", "#ff6f5e", "#f57c00", "#f2b705",
  "#8d6e63", "#5b6b7f", "#8e8e93", "#3a3a3c", "#7b1fa2", "#00838f",
];
const RAINBOW = "conic-gradient(from 90deg, #ff5f6d, #ffb347, #f7f35b, #5be39a, #4fc3f7, #8f7cff, #f06ac8, #ff5f6d)";
// The selection ring: one element, shared by layout id, so it glides from the colour picked before to this one.
// The picked colour's mark: a ring round the circle with a little of the sheet showing between (white on the dark theme, ink
// on the light), and no tick over the colour.
const COLOUR_RING = "pointer-events-none absolute -inset-[4.5px] rounded-full border-2 border-foreground";
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

// One colour, a circle of it: ringed when it is the one picked.
function BubbleColourTile({ id, hex, on, name, onPick }: { id: string; hex: string; on: boolean; name: string; onPick: () => void }) {
  const reduce = useReduceMotion();
  return (
    <button
      type="button"
      aria-label={name}
      aria-pressed={on}
      data-bubble-colour={id}
      onClick={onPick}
      className="group grid min-w-0 place-items-center rounded-full focus-visible:outline-none"
    >
      <span
        style={bubbleColourStyle(`${DEFAULT_BUBBLE}@${hex}`)}
        className="relative block aspect-square w-full max-w-11 rounded-full bg-(--bubble-out) transition-transform duration-base group-active:scale-[0.9] dark:shadow-[inset_0_0_0_1px_rgb(255_248_235/0.1)]"
      >
        {on && <motion.span initial={reduce ? false : { opacity: 0, transform: "scale(0.85)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={popSpring} aria-hidden className={COLOUR_RING} />}
      </span>
    </button>
  );
}

// The rainbow circle. A press opens the colour mixer under the colours, inside the sheet (ColourMixer), and a press again
// closes it. It is ringed while the mixer is open or the chat's colour is one of the mixer's.
function CustomColourTile({ on, open, name, onToggle }: { on: boolean; open: boolean; name: string; onToggle: () => void }) {
  const reduce = useReduceMotion();
  return (
    <button
      type="button"
      aria-label={name}
      aria-expanded={open}
      aria-pressed={on}
      aria-controls="colour-mixer"
      data-bubble-colour="custom"
      onClick={onToggle}
      className="group grid min-w-0 place-items-center rounded-full focus-visible:outline-none"
    >
      <span style={{ background: RAINBOW }} className="relative block aspect-square w-full max-w-11 rounded-full transition-transform duration-base group-active:scale-[0.9]">
        {on && <motion.span initial={reduce ? false : { opacity: 0, transform: "scale(0.85)" }} animate={{ opacity: 1, transform: "scale(1)" }} transition={popSpring} aria-hidden className={COLOUR_RING} />}
      </span>
    </button>
  );
}

// The colour mixer, opened under the colours: a wide field for how strong and how light the colour is, the hue strip under it,
// and the colour itself with its code. While a finger moves, the chat's preview above follows it (onLive); the colour is
// saved when the press ends (onCommit), not on every move.
// The square's own face, on the page and again in the lens over it: its hue is a variable, so both follow a drag at once.
const SQUARE = <span className="block size-full rounded-[18px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]" style={{ background: "linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(var(--pad-hue) 100% 50%))" }} />;
const HUE_BAR = <span className="absolute inset-x-0 top-1/2 h-4 -translate-y-1/2 rounded-full bg-[linear-gradient(to_right,#f00,#ff0,#0f0,#0ff,#00f,#f0f,#f00)] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]" />;

export function ColourMixer({ hex, onLive, onCommit, onDone }: { hex: string; onLive: (hex: string | null) => void; onCommit: (hex: string) => void; onDone: () => void }) {
  const { t } = useI18n();
  const pad = useRef<HTMLDivElement>(null);
  const [hsv, setHsv] = useState(() => hexToHsv(hex));
  const current = hsvToHex(hsv.h, hsv.s, hsv.v);
  // A colour picked from the row above while the mixer is open moves the mixer to it. A grey keeps the hue it had, so the
  // strip's knob doesn't jump to red when the colour loses its hue.
  const [shown, setShown] = useState(hex);
  if (hex !== shown) {
    setShown(hex);
    if (hex.toLowerCase() !== current.toLowerCase()) {
      const next = hexToHsv(hex);
      setHsv(next.s === 0 ? { ...next, h: hsv.h } : next);
    }
  }
  // However fast a finger moves, the knob is where it is at once (drawn straight onto the page, not through a render), and the
  // rest follows at the screen's own pace: the mixer drawn once a frame, and what takes the colour (the whole app, for a
  // colour of one's own) a little less often than that, always ending on the last colour reached. Each move went through
  // both before, and a fast drag fell behind the finger and juddered.
  const latest = useRef(hsv);
  const knob = useRef<KnobHandle>(null);
  // Its middle in the square's own px: where the colour is.
  const place = (at: { s: number; v: number }, glide: boolean) => {
    const el = pad.current;
    if (el) knob.current?.place(at.s * el.clientWidth, (1 - at.v) * el.clientHeight, glide);
  };
  const pace = useRef({ frame: 0, told: 0, owed: false });
  useEffect(() => () => cancelAnimationFrame(pace.current.frame), []);
  // (What a pick from the row above set, once drawn, is where the next move starts from.)
  useEffect(() => {
    if (!pace.current.frame) latest.current = hsv;
    place(latest.current, true);
  }, [hsv]);
  useEffect(() => {
    const el = pad.current;
    if (!el) return;
    const sizes = new ResizeObserver(() => place(latest.current, false));
    sizes.observe(el);
    return () => sizes.disconnect();
  }, []);

  const flush = (now: number) => {
    const p = pace.current;
    p.frame = 0;
    const next = latest.current;
    setHsv(next);
    if (now - p.told >= 32) {
      p.told = now;
      p.owed = false;
      onLive(hsvToHex(next.h, next.s, next.v));
    } else {
      p.owed = true;
      p.frame = requestAnimationFrame(flush);
    }
  };
  const move = (next: { h: number; s: number; v: number }) => {
    latest.current = next;
    place(next, true);
    pad.current?.style.setProperty("--pad-hue", String(next.h));
    pad.current?.style.setProperty("--pad-colour", hsvToHex(next.h, next.s, next.v));
    if (!pace.current.frame) pace.current.frame = requestAnimationFrame(flush);
  };
  const commit = () => {
    cancelAnimationFrame(pace.current.frame);
    pace.current.frame = 0;
    const last = latest.current;
    setHsv(last);
    onLive(null);
    onCommit(hsvToHex(last.h, last.s, last.v));
  };

  const reach = (e: ReactPointerEvent<HTMLDivElement>) => {
    const r = pad.current?.getBoundingClientRect();
    if (!r) return;
    move({ ...latest.current, s: clamp01((e.clientX - r.left) / r.width), v: clamp01(1 - (e.clientY - r.top) / r.height) });
  };

  return (
    <div id="colour-mixer" className="flex flex-col gap-3.5">
      <div
        ref={pad}
        role="application"
        aria-label={t("thread.wallpaper.shade")}
        tabIndex={0}
        className="relative aspect-[1.6/1] w-full cursor-crosshair touch-none rounded-[18px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        style={{ "--pad-hue": hsv.h, "--pad-colour": current } as CSSProperties}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          // Held, the knob lifts into clear glass under the finger, and settles back when let go.
          knob.current?.press();
          reach(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) reach(e);
        }}
        onPointerUp={(e) => {
          e.currentTarget.releasePointerCapture(e.pointerId);
          knob.current?.release();
          commit();
        }}
        // A cancelled press (the system took the pointer) still keeps the colour it reached.
        onPointerCancel={() => {
          knob.current?.release();
          commit();
        }}
        // The arrow keys move through the field from the keyboard, a step at a time (a larger one with Shift).
        onKeyDown={(e) => {
          const step = e.shiftKey ? 0.1 : 0.02;
          const by: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
          const m = by[e.key];
          if (!m) return;
          e.preventDefault();
          const at = latest.current;
          move({ ...at, s: clamp01(at.s + m[0]), v: clamp01(at.v + m[1]) });
        }}
        onKeyUp={(e) => {
          if (e.key.startsWith("Arrow")) commit();
        }}
      >
        <span data-under-lens className="absolute inset-0">
          {SQUARE}
        </span>
        <GlassKnob tight ref={knob} copy={SQUARE} face={<span className="block size-full rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.22),0_3px_10px_rgb(0_0_0/0.3)]" style={{ background: "var(--pad-colour)" }} />} />
      </div>
      <HueStrip hue={hsv.h} label={t("thread.wallpaper.hue")} onChange={(h) => move({ ...latest.current, h })} onDone={commit} />
      <div className="flex items-center gap-3 pt-0.5">
        <span aria-hidden className="size-9 shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)]" style={{ background: current }} />
        <span className="min-w-0 flex-1 text-[15px] font-medium tabular-nums uppercase" dir="ltr">{current}</span>
        <Button variant="glass" size="sm" className="px-5" onClick={onDone}>
          {t("common.done")}
        </Button>
      </div>
    </div>
  );
}

// The hue strip under the square: a thin rainbow with its knob centred on it (drawn here, not the browser's own range
// control, whose knob each browser places differently). Dragged or stepped with the arrows; the colour is saved when the
// press or the key ends.
function HueStrip({ hue, label, onChange, onDone }: { hue: number; label: string; onChange: (h: number) => void; onDone: () => void }) {
  const strip = useRef<HTMLDivElement>(null);
  const knob = useRef<KnobHandle>(null);
  const place = (h: number, glide: boolean) => {
    const el = strip.current;
    if (el) knob.current?.place(14 + (el.clientWidth - 28) * (h / 359), 14, glide);
  };
  const now = useRef(hue);
  useEffect(() => {
    now.current = hue;
    place(hue, true);
  }, [hue]);
  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const sizes = new ResizeObserver(() => place(now.current, false));
    sizes.observe(el);
    return () => sizes.disconnect();
  }, []);
  const at = (x: number) => {
    const r = strip.current?.getBoundingClientRect();
    if (!r) return;
    onChange(Math.round(clamp01((x - r.left - 14) / Math.max(1, r.width - 28)) * 359));
  };
  return (
    <div
      ref={strip}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={Math.round(hue)}
      onPointerDown={(e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        knob.current?.press();
        at(e.clientX);
      }}
      onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && at(e.clientX)}
      onPointerUp={() => {
        knob.current?.release();
        onDone();
      }}
      onPointerCancel={() => {
        knob.current?.release();
        onDone();
      }}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 20 : 4;
        const by = e.key === "ArrowRight" || e.key === "ArrowUp" ? step : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -step : 0;
        if (!by) return;
        e.preventDefault();
        onChange(Math.max(0, Math.min(359, Math.round(hue) + by)));
      }}
      onKeyUp={(e) => {
        if (e.key.startsWith("Arrow")) onDone();
      }}
      className="relative h-7 w-full cursor-pointer touch-none outline-none select-none focus-visible:rounded-full focus-visible:ring-2 focus-visible:ring-foreground/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
    >
      <span data-under-lens aria-hidden className="absolute inset-0">
        {HUE_BAR}
      </span>
      <GlassKnob ref={knob} copy={HUE_BAR} face={<span className="block size-full rounded-full border-[3px] border-white shadow-[0_0_0_1px_rgb(0_0_0/0.22),0_3px_10px_rgb(0_0_0/0.3)]" style={{ background: `hsl(${hue} 100% 50%)` }} />} />
    </div>
  );
}

export function WallpaperSheet({
  open,
  onClose,
  chat,
  current,
  onPick,
  backgroundOnly = false,
  layer,
  only = "themes",
}: {
  open: boolean;
  onClose: () => void;
  chat?: Chat;
  current?: string;
  onPick?: (id: string) => void;
  // Only the backgrounds, with no way on to the chat's colour (a list's theme sets the background alone).
  backgroundOnly?: boolean;
  layer?: string;
  // The themes, or the bubble colours: two drawers, never one with both.
  only?: "themes" | "colours";
}) {
  const { state, act, toast } = useApp();
  const { t, format, errorText } = useI18n();
  const [colours, setColours] = useState(false);
  // The colour mixer under the bubble colours, and the colour a finger is moving through in it.
  const [mixing, setMixing] = useState(false);
  const [mixLive, setMixLive] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  // Parley Plus: its looks are offered where billing is set up, and a person without Plus sees them locked until they get it.
  // In the phone app, where Plus isn't sold, they show only for an account that has Plus.
  const plus = usePlusPlace(open);
  const plusOffered = plus.offered;
  const plusStatus = plus.status;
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

  // What is saved for this chat (or, in Settings, the default), or what was just picked while the app catches up: a pick shows
  // at once and the change goes through the app at a lower priority, so picking one look after another never waits.
  const [active, showWall] = useQuickPick(current ?? chat?.wallpaper ?? "default");
  const [bubbleActive, showBubble] = useQuickPick(chat ? (chat.bubble ?? "default") : state.settings.bubbleDefault);
  // The person's photos, in the order added. A photo a chat or the default uses is listed too, so none goes missing.
  const photos = photoWallpapers(state.settings.wallpaperPhotos, [state.settings.wallpaperDefault, ...state.chats.map((c) => c.wallpaper)]);

  // Picking a background changes only the background; the bubble is the person's own colour.
  const setWall = (id: string) => {
    showWall(id);
    usedLook("walls", id);
    startTransition(() => {
      if (onPick) onPick(id);
      else if (chat) act({ type: "chat", chatId: chat.id, patch: { wallpaper: id } });
      else lookEverywhere(state.chats, act, { wallpaperDefault: id });
    });
  };
  // A picked look takes effect at once. The chat's picture fades into the new one where it is drawn (StageWallpaper,
  // thread.tsx), and the bubble colour blends (lib/bubbles.ts, app/globals.css), so no page-wide transition is needed.
  const pickWall = (id: string, message: string) => {
    setWall(id);
    if (message) say(message);
  };
  const pickBubble = (id: string) => {
    showBubble(id);
    usedLook("colours", bubbleColour(id));
    startTransition(() => {
      if (chat) act({ type: "chat", chatId: chat.id, patch: { bubble: id } });
      else lookEverywhere(state.chats, act, { bubbleDefault: id });
    });
    say(t("thread.wallpaper.bubbleApplied", { name: id === "default" ? t("thread.wallpaper.default") : (bubbleColour(id) ?? bubbleName(id, t)) }));
  };

  // A photo first opens in the cropper, framed the shape of this screen: drag and zoom it to the part wanted. That part goes up
  // as a JPEG of up to 4K, joins the list, and becomes the theme.
  const [adjusting, setAdjusting] = useState<Picked | null>(null);
  const addPhoto = async (file: File | undefined) => {
    if (!file || busy) return;
    if (!file.type.startsWith("image/")) return toast(t("errors.media.choosePhoto"));
    if (file.size > WALLPAPER_SOURCE_BYTES) return toast(t("errors.media.photoTooLarge", { size: t("common.size.megabytes", { n: format.number(WALLPAPER_SOURCE_BYTES / 1024 / 1024) }) }));
    const picked = await readPicked(file);
    if (!picked) return toast(t("errors.media.photoUnreadableTry"));
    setAdjusting(picked);
  };
  const dropAdjusting = () =>
    setAdjusting((p) => {
      if (p) {
        p.bmp.close();
        URL.revokeObjectURL(p.url);
      }
      return null;
    });
  const saveAdjusted = async (dataUrl: string): Promise<boolean> => {
    setBusy(true);
    try {
      const blob = await (await fetch(dataUrl)).blob();
      const media = uid();
      const res = await uploadBlob(media, blob);
      if (!res.ok) {
        toast(errorText(res));
        return false;
      }
      const id = photoWallpaperId(media);
      act({ type: "settings", patch: { wallpaperPhotos: [...photos.filter((p) => p !== id), id] } });
      pickWall(id, t("settings.wallpaper.photoSet"));
      return true;
    } catch {
      toast(t("errors.media.photoUnreadableTry"));
      return false;
    } finally {
      setBusy(false);
    }
  };
  // The frame takes the shape of the screen the chat is read on, within reason.
  const screenShape = typeof window === "undefined" ? 9 / 16 : Math.min(1.8, Math.max(0.45, window.innerWidth / Math.max(1, window.innerHeight)));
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
  // A background tapped shows over the whole screen first (wallpaper-preview.tsx), and is set from there.
  const [previewing, setPreviewing] = useState<string | null>(null);
  const stopSelecting = () => {
    setSelecting(false);
    setPicked([]);
  };
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  // In a chat, the first theme means "the one in Settings", and its picture shows that one. In Settings it is plain.
  const look = (id: string) => {
    const w = findWallpaper(id === "default" && chat ? chatWallpaperId({ ...chat, wallpaper: "default" }, state.settings.wallpaperDefault, state.folders) : id);
    return w && w.css !== "none" ? onPage(wallpaperTile(w)) : "var(--background)";
  };
  const dark = typeof document !== "undefined" && document.documentElement.classList.contains("dark");
  const label = (id: string) => (id === "default" && chat ? t("thread.wallpaper.default") : wallpaperName(id, t));
  // The background tab is one continuous grid: your photos, then the tile that uploads one, then the plain background and
  // the generated pictures. The select and delete controls for the photos sit on the line above the grid.
  const gridItem = "min-w-0";
  // Beside Upload: the one in use, then the ones used lately, then the plain page, and the rest of the person's own photos.
  const before = useMemo(() => (open ? recentLooks("walls") : []), [open]);
  // Each is here once: in a chat, the one every chat has is the Default tile itself, and what is up here isn't again further down.
  const every = chat ? chatWallpaperId({ ...chat, wallpaper: "default" }, state.settings.wallpaperDefault, state.folders) : null;
  const [asOpened, setAsOpened] = useState({ open, active });
  if (asOpened.open !== open) setAsOpened({ open, active });
  const lately = [...new Set([asOpened.active, ...before.filter((id) => id !== "default")])].filter((id) => id !== every).filter((id) => (isPhotoWallpaper(id) ? photos.includes(id) : !!findWallpaper(id))).slice(0, asOpened.active === "default" ? 5 : 4);
  const first = [...new Set([...lately, "default"]), ...photos.filter((id) => !lately.includes(id) && id !== every)];
  const further = (w: Wallpaper) => !first.includes(w.id) && w.id !== every;
  const photoTile = (id: string) => (
    <motion.div key={id} layout initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={spring} className={gridItem}>
      <ThemeTile
        label={t("settings.wallpaper.photo")}
        ariaLabel={t("thread.wallpaper.photoN", { n: format.number(photos.indexOf(id) + 1) })}
        on={active === id}
        data={id}
        picked={selecting ? picked.includes(id) : undefined}
        background={`url("${wallpaperPhoto(id) ?? ""}") center / cover no-repeat, var(--background)`}
        onClick={() => (selecting ? toggle(id) : setPreviewing(id))}
      />
    </motion.div>
  );
  const wallTile = (w: Wallpaper) => (
    <div key={w.id} className={gridItem}>
      <ThemeTile label={label(w.id)} on={active === w.id || (w.id === "default" && active === every)} background={look(w.id)} picture={wallpaperThumb(w, dark)} data={w.id} disabled={selecting} warm={w.css} onClick={() => setPreviewing(w.id)} />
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
          onClick={locked ? () => setPlusOpen(true) : () => setPreviewing(w.id)}
        >
          <LivingStill id={w.id} />
          {locked && (
            <span aria-hidden className="glass absolute end-1.5 top-1.5 grid size-6 place-items-center rounded-full">
              <Lock size={12} strokeWidth={2} />
            </span>
          )}
        </ThemeTile>
      </div>
    );
  };
  // Select turns into the count, Cancel and Delete in place, and back: the line changes over rather than jumping.
  const photosHead = selecting ? (
    <motion.div key="selecting" className="flex min-w-0 flex-1 items-center gap-2" initial={{ opacity: 0, transform: "translateY(-6px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: "translateY(6px)" }} transition={spring}>
      <span className="min-w-0 flex-1 text-[13px] text-muted-foreground" aria-live="polite">
        {t("thread.wallpaper.selected", { n: format.number(picked.length) })}
      </span>
      <Button variant="ghost" size="sm" onClick={stopSelecting}>
        {t("thread.wallpaper.cancel")}
      </Button>
      <Button variant="danger" size="sm" disabled={picked.length === 0 || busy} onClick={removePicked}>
        <Trash2 size={15} strokeWidth={1.9} /> {t("thread.wallpaper.deleteSelected", { n: format.number(picked.length) })}
      </Button>
    </motion.div>
  ) : (
    photos.length > 0 && (
      <motion.div key="select" className="ms-auto" initial={{ opacity: 0, transform: "translateY(-6px)" }} animate={{ opacity: 1, transform: "translateY(0px)", transitionEnd: { transform: "none" } }} exit={{ opacity: 0, transform: "translateY(6px)" }} transition={spring}>
        <Button variant="glass" size="sm" onClick={() => setSelecting(true)}>
          {t("thread.wallpaper.select")}
        </Button>
      </motion.div>
    )
  );
  const background = (
    <>
      {(selecting || photos.length > 0) && (
        <div className="relative mb-2 flex min-h-8 items-center gap-2">
          <AnimatePresence initial={false} mode="popLayout">
            {photosHead}
          </AnimatePresence>
        </div>
      )}
      <div role="group" aria-label={t("thread.wallpaper.tabBackground")} className="grid grid-cols-3 gap-x-3 gap-y-4 pt-1">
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
                <span className="grid size-9 place-items-center rounded-full glass-tile transition-colors duration-base group-hover:bg-foreground/[0.12]">
                  <ImagePlus size={18} strokeWidth={1.8} />
                </span>
              </span>
            )}
          </ThemeTile>
        </motion.div>
        <AnimatePresence initial={false}>
          {first.map((id) => {
            if (isPhotoWallpaper(id)) return photoTile(id);
            const w = findWallpaper(id);
            return w ? wallTile(w) : null;
          })}
        </AnimatePresence>
        {/* The photographs first, then the glass, the doodles and the drawn pictures. */}
        <p className="col-span-3 pt-2 text-[13px] font-medium text-muted-foreground">{t("media.attach.photos")}</p>
        {PHOTO_WALLPAPERS.filter(further).map(wallTile)}
        <p className="col-span-3 pt-2 text-[13px] font-medium text-muted-foreground">{t("thread.wallpaper.bubble.glass")}</p>
        {GLASS_WALLPAPERS.filter(further).map(wallTile)}
        <p className="col-span-3 pt-2 text-[13px] font-medium text-muted-foreground">{t("settings.wallpaper.doodles")}</p>
        {DOODLE_WALLPAPERS.filter(further).map(wallTile)}
        <p className="col-span-3 pt-2 text-[13px] font-medium text-muted-foreground">{t("settings.wallpaper.pictures")}</p>
        {ARTWORK_WALLPAPERS.slice(1).filter(further).map(wallTile)}
        {plus.shown && (
          <>
            <p className="col-span-3 pt-2 text-[13px] font-medium text-muted-foreground">{t("settings.plus.wallpapersGroup")}</p>
            {PLUS_WALLPAPERS.filter(further).map(plusTile)}
          </>
        )}
      </div>
    </>
  );

  const choices = previewing
    ? [
        ...photos.map((id) => ({ id, name: t("settings.wallpaper.photo"), background: `url("${wallpaperPhoto(id) ?? ""}") center / cover no-repeat, var(--background)` })),
        ...[...ARTWORK_WALLPAPERS.slice(0, 1), ...PHOTO_WALLPAPERS, ...GLASS_WALLPAPERS, ...DOODLE_WALLPAPERS, ...ARTWORK_WALLPAPERS.slice(1), ...(plus.shown && !plusLocked ? PLUS_WALLPAPERS : [])].map((w) => {
          const real = findWallpaper(w.id === "default" && chat ? chatWallpaperId({ ...chat, wallpaper: "default" }, state.settings.wallpaperDefault, state.folders) : w.id);
          return { id: w.id, name: label(w.id), background: real && real.css !== "none" ? onPage(real.css) : "var(--background)", css: real?.css };
        }),
      ]
    : [];

  // The chat's bubble is one plain bubble in a colour the person picks, as WhatsApp's are. "Default" is the plain colour: in a
  // chat it is the one in Settings, and in Settings it is the app's own.
  const bubbleEffective = bubbleActive === "default" ? chatBubble(undefined, state.settings.bubbleDefault) : bubbleActive;
  const bubbleHex = bubbleColour(bubbleEffective);
  // The style of the bubbles (Parley Plus) stays: only their colour is chosen here.
  const style = bubbleShape(bubbleEffective) || DEFAULT_BUBBLE;
  const defaultOn = (chat ? bubbleActive === "default" : bubbleActive === style) || bubbleHex === DEFAULT_BUBBLE_COLOUR;
  const customOn = bubbleHex !== undefined && bubbleHex !== DEFAULT_BUBBLE_COLOUR && !SET_COLOURS.includes(bubbleHex);
  // The colour in use and the ones used lately come first, in the order they were as this opened, so nothing moves under a finger.
  const [opened, setOpened] = useState<string[] | null>(null);
  if (open && !opened) setOpened([...new Set([defaultOn ? undefined : bubbleHex, ...recentLooks("colours")])].filter((h): h is string => !!h && h !== DEFAULT_BUBBLE_COLOUR && bubbleColour(`plain@${h}`) === h).slice(0, 6));
  if (!open && opened) setOpened(null);
  const colourRow = [...(opened ?? []), ...SET_COLOURS.filter((h) => !opened?.includes(h))];
  // The preview shows the colour a finger is moving through in the mixer before it is saved.
  const previewHex = mixLive ?? bubbleHex ?? DEFAULT_BUBBLE_COLOUR;
  // One line: the default, a set of colours, then the rainbow, which opens a square for any colour at all.
  const bubbles = (
    <>
    {/* The chat as it will look: its background, a bubble from them and one of yours in the colour picked, each with a
        short line of its own in the person's language. The colours sit under it. */}
    <div aria-hidden className="relative mb-3 flex h-[132px] flex-col justify-center gap-2 overflow-hidden rounded-[22px] px-4 shadow-[inset_0_0_0_1px_var(--glass-line)]" style={{ background: look(active) }}>
      <span className="max-w-[78%] self-start rounded-[18px] rounded-ss-[6px] bg-(--bubble-in) px-3.5 py-2 text-[14px] leading-snug text-foreground shadow-[0_1px_1px_rgb(31_29_26/0.07)]">{t("settings.appearance.previewIn").replace(/\p{So}/gu, "").trim()}</span>
      <span
        style={bubbleColourStyle(`${DEFAULT_BUBBLE}@${previewHex}`)}
        className={cn("max-w-[78%] self-end rounded-[18px] rounded-se-[6px] bg-(--bubble-out) px-3.5 py-2 text-[14px] leading-snug text-(--bubble-out-text)", !mixLive && "transition-[background-color] duration-300")}
      >
        {t("settings.appearance.previewOut").replace(/\p{So}/gu, "").trim()}
      </span>
    </div>
    <div role="group" aria-label={t("thread.wallpaper.bubbleColours")} className="grid grid-cols-8 gap-x-2.5 gap-y-3 px-1 pt-2">
      <BubbleColourTile id="default" hex={(chat && bubbleColour(chatBubble(undefined, state.settings.bubbleDefault))) || DEFAULT_BUBBLE_COLOUR} on={defaultOn} name={t("thread.wallpaper.default")} onPick={() => pickBubble(chat ? "default" : style)} />
      {colourRow.map((hex) => (
        <BubbleColourTile key={hex} id={hex} hex={hex} on={bubbleHex === hex && !defaultOn} name={hex} onPick={() => pickBubble(`${style}@${hex}`)} />
      ))}
      <CustomColourTile on={customOn && !defaultOn && !colourRow.includes(bubbleHex ?? "")} open={mixing} name={t("thread.wallpaper.customColour")} onToggle={() => setMixing((m) => !m)} />
    </div>
    <AnimatePresence initial={false}>
      {mixing && (
        // The fold reaches past the colours on each side, so the field's knob, centred on the colour, is still whole at either
        // edge (it hangs half outside the field there) and its shadow isn't cut off.
        <Unfold key="mixer" className="-mx-4 overflow-hidden px-4">
          <div className="pt-5 pb-1">
            <ColourMixer hex={bubbleHex ?? DEFAULT_BUBBLE_COLOUR} onLive={setMixLive} onCommit={(hex) => pickBubble(`${style}@${hex}`)} onDone={() => setMixing(false)} />
          </div>
        </Unfold>
      )}
    </AnimatePresence>
    </>
  );

  return (
    <>
    <PickerSheet
      open={open}
      onClose={() => {
        stopSelecting();
        setMixing(false);
        setMixLive(null);
        onClose();
      }}
      title={t(only === "colours" ? "settings.appearance.chatColour" : "settings.chats.theme")}
      layer={layer}
    >
      {picker.input}
      {/* One chat's colour is a drawer of its own, over this one. */}
      {chat && !backgroundOnly && only === "themes" && (
        <button type="button" onClick={() => setColours(true)} className="mb-3 flex w-full items-center gap-3 rounded-[16px] px-1 py-2 text-start active:opacity-60">
          <Palette size={22} strokeWidth={1.8} aria-hidden />
          <span className="flex-1 text-[15.5px] font-medium">{t("settings.appearance.chatColour")}</span>
          <span aria-hidden className="size-6 rounded-full ring-1 ring-foreground/[0.1]" style={{ background: bubbleHex ?? DEFAULT_BUBBLE_COLOUR }} />
        </button>
      )}
      {/* What a pick did is told to screen readers only: on the screen the picked tile's own mark says it, and the tiles sit
          right under the tabs with no line of words above them. */}
      <p role="status" aria-live="polite" className="sr-only">
        {note?.text ?? ""}
      </p>
      {only === "themes" || backgroundOnly ? background : bubbles}
    </PickerSheet>
    <WallpaperPreview
      open={previewing}
      list={choices}
      onClose={() => setPreviewing(null)}
      bubble={bubbleShape(bubbleEffective)}
      look={bubbleColourStyle(bubbleEffective) ?? {}}
      onSet={(id) => {
        setPreviewing(null);
        pickWall(id, photos.includes(id) ? t("settings.wallpaper.photoSet") : t("thread.wallpaper.applied", { name: label(id) }));
      }}
    />
    {chat && only === "themes" && <WallpaperSheet open={colours} onClose={() => setColours(false)} chat={chat} only="colours" layer={layer ?? "z-[60]"} />}
    <PlusSheet open={plusOpen} onClose={() => setPlusOpen(false)} />
    <PhotoCropper picked={adjusting} title={t("settings.wallpaper.photo")} aspect={screenShape} output={WALLPAPER_OUTPUT} onCancel={dropAdjusting} onSave={saveAdjusted} onDone={dropAdjusting} />
    </>
  );
}

// A photo for a chat theme may start this big; the part kept is saved at up to 4K on its longer side, under 6 MB.
const WALLPAPER_SOURCE_BYTES = 40 * 1024 * 1024;
const WALLPAPER_OUTPUT = { side: 3840, maxBytes: 6 * 1024 * 1024 };

// One theme in the chat-theme sheet: its picture and its name. The picked one is ringed inside its own edge (so nothing
// is cut by the sheet) and carries a tick. While several are being chosen (`picked` is set), it carries a check circle instead.
// The mark on an animated theme's tile (WhatsApp's Live icon).
function ThemeTile({
  label,
  ariaLabel,
  on,
  dashed = false,
  background,
  picture,
  data,
  bubble = false,
  disabled = false,
  picked,
  warm,
  onClick,
  children,
}: {
  label: string;
  ariaLabel?: string;
  on: boolean;
  dashed?: boolean;
  background?: string;
  // Its small picture, where it has one.
  picture?: string;
  // The theme's id, on the button (data-theme-tile, or data-bubble-tile for a bubble style), for tests.
  data?: string;
  bubble?: boolean;
  disabled?: boolean;
  picked?: boolean;
  // How the look draws in a chat: its full picture starts loading as the tile is pointed at or pressed (wallpaper-ready.ts).
  warm?: string;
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
      onPointerEnter={warm ? () => warmWallpaper(warm) : undefined}
      onPointerDown={warm ? () => warmWallpaper(warm) : undefined}
      data-theme-tile={bubble ? undefined : data}
      data-bubble-tile={bubble ? data : undefined}
      onClick={onClick}
      className={cn("group relative flex w-full min-w-0 flex-col items-center gap-2 rounded-[18px] disabled:cursor-default", disabled && "opacity-45")}
    >
      {/* The tick: picking another look takes it off the old tile and puts it on the new one, each where it is (it doesn't
          travel between them). */}
      <AnimatePresence initial={false}>
        {on && !selecting && (
          <motion.span
            key="tick"
            initial={{ opacity: 0, transform: "scale(0.5)" }}
            animate={{ opacity: 1, transform: "scale(1)" }}
            exit={{ opacity: 0, transform: "scale(0.7)", transition: { duration: 0.14, ease: [0.4, 0, 1, 1] } }}
            transition={popSpring}
            aria-hidden
            className="pointer-events-none absolute end-2 top-2 z-10 grid size-6 place-items-center rounded-full bg-foreground text-background shadow-[0_2px_6px_rgb(0_0_0/0.3)]"
          >
            <Check size={13} strokeWidth={2.8} />
          </motion.span>
        )}
      </AnimatePresence>
      <span
        className={cn(
          // No outline round a picture: its own edge is the tile's (a line round a photo drew dark corners where it curved).
          "relative block w-full overflow-hidden rounded-[16px] transition-transform duration-base group-active:scale-[0.92]",
          bubble ? "aspect-square" : "aspect-[3/4]",
          dashed ? "border border-dashed border-foreground/25 bg-foreground/[0.025]" : "shadow-[0_6px_16px_-10px_rgb(0_0_0/0.35)]",
        )}
        style={background && !picture ? { background } : undefined}
      >
        {picture && <TilePicture key={picture} src={picture} />}
        {children}
        {selecting && (
          <>
            {picked && <span aria-hidden className="pointer-events-none absolute inset-0 rounded-[15px] shadow-[inset_0_0_0_2px_var(--foreground),inset_0_0_0_4px_var(--background)]" />}
            <motion.span
              aria-hidden
              initial={{ transform: "scale(0.4)", opacity: 0 }}
              animate={{ transform: "scale(1)", opacity: 1 }}
              transition={popSpring}
              className="absolute end-2 top-2 grid"
            >
              <PickMark on={picked} size={20} photo />
            </motion.span>
          </>
        )}
      </span>
      <span className={cn("line-clamp-2 w-full text-center text-[12.5px] leading-tight", on ? "font-medium text-foreground" : "text-muted-foreground")}>{label}</span>
    </button>
  );
}

// A theme's small picture, asked for again (four times, further and further apart) when a request for it is dropped: as a CSS
// background, one dropped request left its tile empty until the page was opened again.
function TilePicture({ src }: { src: string }) {
  const [go, setGo] = useState(0);
  const [there, setThere] = useState(false);
  return (
    <span aria-hidden className={cn("absolute inset-0 bg-foreground/[0.06]", !there && "animate-pulse")}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={go}
        src={go ? `${src}?again=${go}` : src}
        alt=""
        draggable={false}
        loading="lazy"
        decoding="async"
        onLoad={() => setThere(true)}
        onError={() => go < 4 && window.setTimeout(() => setGo((g) => g + 1), 500 * 2 ** go)}
        className={cn("size-full object-cover transition-opacity duration-200", !there && "opacity-0")}
      />
      <span className="absolute inset-0" style={{ background: "var(--wp-photo-dim)" }} />
    </span>
  );
}

// Disappearing messages for a chat, from its info and from the chat: Off and three lengths, the one in use ticked. Picking
// another moves the tick there, and the sheet goes a moment after.
export function DisappearingSheet({ open, onClose, chat }: { open: boolean; onClose: () => void; chat: Chat }) {
  const { act, toast } = useApp();
  const { t, locale } = useI18n();
  const options: { value: Chat["disappearing"]; label: string }[] = [
    { value: "off", label: t("thread.disappearing.off") },
    { value: "24h", label: disappearingLength("24h", locale) },
    { value: "7d", label: disappearingLength("7d", locale) },
    { value: "90d", label: disappearingLength("90d", locale) },
  ];
  const pick = (value: Chat["disappearing"]) => {
    if (value === chat.disappearing) return;
    act({ type: "chat", chatId: chat.id, patch: { disappearing: value } });
    toast(value === "off" ? t("thread.disappearing.offToast") : t("thread.disappearing.onToast", { length: options.find((o) => o.value === value)?.label ?? "" }));
  };
  return <ChoiceMenu open={open} onClose={onClose} title={t("thread.disappearing.title")} note={t("thread.disappearing.note")} value={chat.disappearing} options={options} onChange={pick} />;
}

// The colours for a text update, as a row of swatches on the update itself. The chosen one is ringed in the update's
// own ink: white, or near-black on the light colour. On a phone the row is wider than the screen: it scrolls, its edges
// fade where there is more to see, and the chosen swatch is brought to the middle.
export { useFileInput };

// A choice shown at once while the app catches up (WallpaperSheet): held until the app's own value says the same.
function useQuickPick<T>(value: T): [T, (next: T) => void] {
  const [held, setHeld] = useState<{ v: T } | null>(null);
  if (held && held.v === value) setHeld(null);
  return [held ? held.v : value, (next: T) => setHeld({ v: next })];
}
