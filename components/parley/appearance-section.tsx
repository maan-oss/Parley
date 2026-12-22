"use client";

// Settings, Appearance, laid out as Telegram's Chat Settings: the message text size with the chat it changes right under it, the
// wallpaper and chat colour, the colour themes, the message styles and corners, then night mode and the rest. Switching to day
// or night is under the header's ⋯. Loaded when the page opens (settings.tsx).

import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { CheckCheck, ChevronLeft, Contrast, Ellipsis, Gem, LayoutGrid, MoonStar, Palette, RotateCcw, Sun, Vibrate, Wallpaper, Zap } from "lucide-react";
import { ACCENTS, CornerGlyph, MessageStyleCards, NightKey, QuoteFace, StopSlider, THEME_PRESETS, ThemeChat, ThemeSwatch, useIsDark, type ThemeMode, type ThemePreset } from "./appearance";
import { MESSAGE_SIZE, MESSAGE_SIZE_MAX, MESSAGE_SIZE_MIN, TEXT_STEPS } from "@/lib/text-scale";
import type { MessageStyle } from "@/lib/message-style";
import { DEFAULT_DARK_HOURS, revealInwardNext } from "@/lib/theme";
import { AUTO_BUBBLE, BUBBLE_CORNERS_DEFAULT, BUBBLE_CORNERS_MAX, BUBBLE_CORNERS_MIN, DEFAULT_BUBBLE, bubbleColour, bubbleColourStyle, bubbleShape, chatBubble } from "@/lib/bubbles";
import { bubbleAccentStyle, findWallpaper } from "@/lib/look";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";
import type { Settings } from "@/lib/types";
import type { Key } from "@/lib/i18n";
import { usePlusPlace } from "./plus";
import { useApp } from "./provider";
import { useI18n, useT } from "./i18n";
import { usePhotoAccent } from "./photo-accent";
import { WallpaperSheet, wallpaperName } from "./pickers";
import { LanguageSetting } from "./language-picker";
import { ActionMenu, Choices, Group, Row, Sheet, Switch, useLayer, useMounted, useReduceMotion, type MenuItem } from "./ui";
import { Pad, TimeRow, useSettings } from "./settings";

const SIZES = Array.from({ length: MESSAGE_SIZE_MAX - MESSAGE_SIZE_MIN + 1 }, (_, i) => MESSAGE_SIZE_MIN + i);
const CORNERS = Array.from({ length: BUBBLE_CORNERS_MAX - BUBBLE_CORNERS_MIN + 1 }, (_, i) => BUBBLE_CORNERS_MIN + i);
const themeKey = (id: string) => `settings.appearance.theme${id[0].toUpperCase()}${id.slice(1)}` as Key;

// The header's ⋯ (Telegram's): night or day now, whatever Automatic would say, and the themes' page. Night floods out of where it
// was tapped; day closes the night back into it.
export function AppearanceNightKey() {
  const { s, set } = useSettings();
  const { t, dir } = useI18n();
  const dark = useIsDark();
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const items: MenuItem[] = [
    {
      key: "night",
      label: dark ? t("settings.appearance.toDay") : t("settings.appearance.toNight"),
      icon: dark ? Sun : MoonStar,
      // The menu closes first, so it isn't in the picture the new colours open over.
      onSelect: () =>
        window.setTimeout(() => {
          if (dark) revealInwardNext();
          set({ theme: dark ? "light" : "dark" });
        }, 220),
    },
    { key: "themes", label: t("settings.appearance.browseThemes"), icon: Palette, onSelect: () => window.dispatchEvent(new Event(OPEN_THEMES)) },
    ...(s.messageSize || s.bubbleCorners !== undefined || (s.messageStyle ?? "bubbles") !== "bubbles"
      ? [{ key: "reset", label: t("settings.appearance.resetLook"), icon: RotateCcw, divider: true, onSelect: () => set({ messageSize: MESSAGE_SIZE, bubbleCorners: BUBBLE_CORNERS_DEFAULT, messageStyle: "bubbles" }) }]
      : []),
  ];
  return (
    <>
      <button
        type="button"
        data-night-menu
        aria-label={t("common.more")}
        aria-haspopup="menu"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setMenu({ x: dir === "rtl" ? r.left : r.right - 264, y: r.bottom + 8 });
        }}
        className="glass relative ms-auto grid size-10 shrink-0 place-items-center rounded-full text-foreground transition-transform duration-150 active:scale-[0.9]"
      >
        <Ellipsis size={20} strokeWidth={1.9} />
      </button>
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={items} anchor={menu} />
    </>
  );
}
const OPEN_THEMES = "parley:themes";

export function AppearanceSection() {
  const { s, set } = useSettings();
  const t = useT();
  const { format } = useI18n();
  const [wall, setWall] = useState(false);
  const [nightSheet, setNightSheet] = useState(false);
  const hours = s.darkHours ?? DEFAULT_DARK_HOURS;
  // A time of day as this device writes it (9:00 pm, 21:00).
  const clockOf = (minutes: number) => format.clock(new Date(2026, 0, 1, Math.floor(minutes / 60), minutes % 60).getTime());
  const [chatColour, setChatColour] = useState(false);
  const plus = usePlusPlace();
  const dark = useIsDark();
  const [themes, setThemes] = useState(false);
  useLayoutEffect(() => {
    const open = () => setThemes(true);
    window.addEventListener(OPEN_THEMES, open);
    return () => window.removeEventListener(OPEN_THEMES, open);
  }, []);
  const mode: ThemeMode = dark ? (s.darkBlack ? "black" : "night") : "day";
  const preset = presetFor(s.wallpaperDefault, mode);
  const accent = bubbleColour(s.bubbleDefault || DEFAULT_BUBBLE) ?? null;
  const style: MessageStyle = s.messageStyle ?? "bubbles";
  const words = usePreviewWords();
  // The sliders: the preview follows the finger; the setting is saved where it is let go.
  const card = useRef<HTMLDivElement>(null);
  const [liveSize, setLiveSize] = useState<number | null>(null);
  const [liveCorners, setLiveCorners] = useState<number | null>(null);
  const size = s.messageSize ?? MESSAGE_SIZE;
  const corners = s.bubbleCorners ?? BUBBLE_CORNERS_DEFAULT;
  const number = "min-w-[2ch] text-end text-[16px] font-semibold tabular-nums";
  const nightMode = s.theme === "schedule" ? t("settings.appearance.nightScheduled") : s.theme === "auto" ? t("settings.appearance.themeAuto") : s.theme === "dark" ? t("settings.appearance.nightOn") : t("settings.appearance.nightOff");
  // Taken on at once: the page itself opens out into the theme from the swatch tapped.
  const wear = (p: ThemePreset) => set(themePatch(p, p.accent, s.bubbleDefault));
  return (
    <Pad>
      {/* Message text size, the chat it changes, and what else that chat is made of: one card. */}
      <Group title={t("settings.appearance.messageSize")}>
        <div ref={card}>
          <div className="px-4 pt-1.5 pb-1">
            <StopSlider
              label={t("settings.appearance.messageSize")}
              values={SIZES}
              dots={false}
              value={size}
              preview={(v) => <span className="font-semibold" style={{ fontSize: v }}>Aa</span>}
              valueText={(v) => format.number(v)}
              onSlide={(v) => {
                setLiveSize(v);
                card.current?.style.setProperty("--msg-text", `${v / 16}rem`);
              }}
              onChange={(v) => {
                setLiveSize(null);
                set({ messageSize: v });
                card.current?.style.removeProperty("--msg-text");
              }}
              start={null}
              end={<span data-message-size className={number}>{format.number(liveSize ?? size)}</span>}
            />
          </div>
          <AppearancePreview words={words} />
        </div>
        <Row icon={Wallpaper} title={t("settings.appearance.wallpaper")} subtitle={wallpaperName(s.wallpaperDefault, t)} onClick={() => setWall(true)} />
        <Row
          icon={Palette}
          title={t("settings.appearance.chatColour")}
          onClick={() => setChatColour(true)}
          trailing={<span aria-hidden className="size-6 rounded-full ring-1 ring-foreground/[0.1]" style={{ background: accent ?? SURFACE_INK[mode] }} />}
        />
      </Group>

      <Group title={t("settings.appearance.colourTheme")}>
        <div role="radiogroup" aria-label={t("settings.appearance.colourTheme")} className="no-scrollbar flex snap-x scroll-px-4 gap-3 overflow-x-auto px-4 pt-3 pb-3.5">
          {THEME_PRESETS.map((p) => (
            <ThemeCard key={p.id} preset={p} accent={p.id === preset.id ? accent : p.accent} style={style} on={p.id === preset.id} ring="theme-now" name={t(themeKey(p.id))} onPick={() => p.id !== preset.id && wear(p)} />
          ))}
        </div>
        <Row icon={Palette} data-colour-theme-open title={t("settings.appearance.browseThemes")} subtitle={t("settings.appearance.colourThemeSub")} onClick={() => setThemes(true)} />
      </Group>
      <ThemePage open={themes} onClose={() => setThemes(false)} current={preset} words={words} style={style} />

      <Group title={t("settings.appearance.messageStyle")}>
        <MessageStyleCards
          value={style}
          onPick={(v) => set({ messageStyle: v })}
          label={t("settings.appearance.messageStyle")}
          labels={{ bubbles: t("settings.appearance.styleBubbles"), plain: t("settings.appearance.stylePlain"), outline: t("settings.appearance.styleOutline"), compact: t("settings.appearance.styleCompact"), edge: t("settings.appearance.styleEdge") }}
          preset={preset}
          accent={accent}
        />
        {/* Parley Plus's finishes for the bubbles, its looks and app colours live on its own page. */}
        {plus.shown && <Row icon={Gem} title={t("settings.appearance.moreStyles")} subtitle={plus.has ? t("settings.plus.rowActive") : t("settings.section.plus")} href="/settings/plus" />}
      </Group>

      <Group title={t("settings.appearance.corners")}>
        <div className="px-4 py-1.5">
          <StopSlider
            label={t("settings.appearance.corners")}
            values={CORNERS}
            value={corners}
            dots={false}
            preview={(v) => <span className="block h-[22px] w-[34px] border-2 border-current" style={{ borderRadius: v / 2, borderEndEndRadius: 3 }} />}
            valueText={(v) => format.number(v)}
            onSlide={(v) => {
              setLiveCorners(v);
              document.documentElement.style.setProperty("--corners", `${v}px`);
            }}
            onChange={(v) => {
              setLiveCorners(null);
              set({ bubbleCorners: v });
            }}
            start={<CornerGlyph round />}
            end={<span className={number}>{format.number(liveCorners ?? corners)}</span>}
          />
        </div>
      </Group>
      <Group>
        <Row icon={MoonStar} title={t("settings.appearance.nightMode")} subtitle={nightMode} onClick={() => setNightSheet(true)} />
      </Group>
      <WallpaperSheet open={wall} onClose={() => setWall(false)} current={s.wallpaperDefault} onPick={(id) => set({ wallpaperDefault: id })} />
      <WallpaperSheet open={chatColour} onClose={() => setChatColour(false)} startTab="chat" />
      {/* Night mode: off, on, with the phone, or on a schedule of its own, with pure black for any of the night. */}
      <Sheet open={nightSheet} onClose={() => setNightSheet(false)} title={t("settings.appearance.nightMode")}>
        <div className="flex flex-col gap-4 pb-2">
          <div className="overflow-hidden rounded-[20px] glass-tile">
            <Choices
              label={t("settings.appearance.nightMode")}
              value={s.theme}
              onChange={(v) => set(v === "schedule" ? { theme: "schedule", darkHours: hours } : { theme: v })}
              options={[
                { value: "light", label: t("settings.appearance.nightOff") },
                { value: "dark", label: t("settings.appearance.nightOn") },
                { value: "auto", label: t("settings.appearance.themeAuto"), sub: t("settings.appearance.themeNote") },
                { value: "schedule", label: t("settings.appearance.nightScheduled"), sub: t("settings.appearance.scheduleSub", { from: clockOf(hours.from), to: clockOf(hours.to) }) },
              ]}
            />
          </div>
          <div className="overflow-hidden rounded-[20px] glass-tile">
            {s.theme === "schedule" && <TimeRow label={t("settings.appearance.darkFrom")} minutes={hours.from} onChange={(from) => from !== hours.to && set({ darkHours: { ...hours, from } })} />}
            {s.theme === "schedule" && <TimeRow label={t("settings.appearance.darkTo")} minutes={hours.to} onChange={(to) => to !== hours.from && set({ darkHours: { ...hours, to } })} />}
            <Row
              icon={MoonStar}
              title={t("settings.appearance.blackAtNight")}
              chevron={false}
              trailing={<Switch checked={s.darkBlack === true} onChange={(v) => set({ darkBlack: v })} label={t("settings.appearance.blackAtNight")} />}
            />
          </div>
        </div>
      </Sheet>
      <Group title={t("settings.a11y.textSize")}>
        <div className="px-4 py-1.5">
          <StopSlider
            label={t("settings.a11y.textSize")}
            values={[...TEXT_STEPS]}
            dots={false}
            value={s.textScale}
            preview={(v) => <span className="font-semibold" style={{ fontSize: 15 * v }}>Aa</span>}
            valueText={(v) => `${format.number(Math.round(v * 100))}%`}
            onChange={(v) => set({ textScale: v })}
            start={<span className="text-[13px] font-semibold">A</span>}
            end={<span className="text-[21px] font-semibold">A</span>}
          />
        </div>
      </Group>
      <Group title={t("settings.a11y.motion")}>
        <Row icon={Zap} title={t("settings.a11y.reduceMotion")} chevron={false} trailing={<Switch checked={s.reduceMotion} onChange={(v) => set({ reduceMotion: v })} label={t("settings.a11y.reduceMotion")} />} />
        <Row
          icon={LayoutGrid}
          title={t("settings.appearance.pictureList")}
          subtitle={t("settings.appearance.pictureListSub")}
          chevron={false}
          trailing={<Switch checked={!!s.pictureList} onChange={(v) => set({ pictureList: v })} label={t("settings.appearance.pictureList")} />}
        />
        <Row icon={Contrast} title={t("settings.a11y.highContrast")} chevron={false} trailing={<Switch checked={s.highContrast} onChange={(v) => set({ highContrast: v })} label={t("settings.a11y.highContrast")} />} />
        {/* Taps you can feel (lib/haptics.ts). Turned on, it ticks at once, so the switch shows what it brings back. Only
            where there's a touch screen to feel them: a computer with a mouse has nothing to vibrate. */}
        <Row
          icon={Vibrate}
          title={t("settings.a11y.haptics")}
          chevron={false}
          className="pointer-fine:hidden"
          trailing={
            <Switch
              checked={s.haptics !== false}
              onChange={(v) => {
                if (v) haptic("selection", true);
                set({ haptics: v });
              }}
              label={t("settings.a11y.haptics")}
            />
          }
        />
      </Group>
      <Group className="mb-0">
        <LanguageSetting />
      </Group>
    </Pad>
  );
}

// The chat the sliders and styles change, in real words on the wallpaper in use: a message in, your reply to it, and one more.
function AppearancePreview({ words }: { words: ReturnType<typeof usePreviewWords> }) {
  const { state } = useApp();
  const wall = usePhotoAccent(findWallpaper(state.settings.wallpaperDefault));
  const choice = chatBubble(undefined, state.settings.bubbleDefault);
  const look = choice === AUTO_BUBBLE ? bubbleAccentStyle(wall) : bubbleColourStyle(choice);
  // The page's own message style and corners draw these too (app/globals.css), so they are exactly what a chat shows.
  const face = "relative max-w-[82%] rounded-(--bubble-radius) px-3 pt-1.5 pb-1.5 text-(length:--msg-text,0.9375rem) leading-[1.42] [backdrop-filter:var(--bubble-backdrop)]";
  const theirs = (text: string, at: number) => (
    <p data-bubble-face className={cn(face, "self-start bg-(--bubble-in) text-foreground [box-shadow:var(--bubble-in-shadow)]")}>
      {text}
      <span suppressHydrationWarning className="ms-2 inline-block translate-y-[3px] text-[0.6875rem] text-muted-foreground tabular-nums">
        {words.time(at)}
      </span>
    </p>
  );
  return (
    <div aria-hidden data-appearance-preview data-chat-bubble={bubbleShape(choice)} className="relative overflow-hidden border-y border-foreground/[0.07] bg-background" style={look}>
      {wall && wall.id !== "default" && <div className="absolute inset-0" style={{ background: wall.css }} />}
      <div className="relative flex flex-col gap-1.5 px-3 py-4">
        {theirs(words.a, 120_000)}
        <div data-bubble-face data-mine="" className={cn(face, "self-end bg-(--bubble-out) text-(--bubble-out-text) [box-shadow:var(--bubble-out-shadow)]")}>
          <QuoteFace name={words.who} text={words.a} />
          {words.b}
          <span suppressHydrationWarning className="ms-2 inline-flex translate-y-[3px] items-center gap-0.5 text-[0.6875rem] tabular-nums opacity-80">
            {words.time(60_000)}
            <CheckCheck size={14} strokeWidth={2.2} className="text-(--read-on-out)" />
          </span>
        </div>
        {theirs(words.c, 0)}
      </div>
    </div>
  );
}

// What wearing a theme changes: day or night, its wallpaper and its sent colour (the Plus finish on the bubbles stays).
function themePatch(p: ThemePreset, accent: string | null, bubble: string | undefined) {
  const shape = (bubble || DEFAULT_BUBBLE).split("@")[0];
  const base = !shape || shape === AUTO_BUBBLE ? DEFAULT_BUBBLE : shape;
  return { theme: p.mode === "day" ? ("light" as const) : ("dark" as const), darkBlack: p.mode === "black", wallpaperDefault: p.wallpaper, bubbleDefault: (accent ? `${base}@${accent}` : base) as Settings["bubbleDefault"] };
}

function ThemeCard({ preset, accent, style, on, ring, name, onPick }: { preset: ThemePreset; accent: string | null; style: MessageStyle; on: boolean; ring: string; name: string; onPick: () => void }) {
  return (
    <button type="button" role="radio" aria-checked={on} data-theme-preset={preset.id} onClick={onPick} className="group flex w-[116px] shrink-0 snap-start flex-col items-center gap-2 focus-visible:outline-none">
      <span className="relative block h-[136px] w-full">
        <span className="absolute inset-0 overflow-hidden rounded-[22px] ring-1 ring-foreground/[0.08] transition-transform group-active:scale-[0.96]">
          <ThemeSwatch tall preset={preset} accent={accent} style={style} />
        </span>
        {on && <motion.span layoutId={ring} aria-hidden className="absolute -inset-[4px] rounded-[26px] border-[2.5px] border-foreground" transition={{ type: "spring", visualDuration: 0.3, bounce: 0.22 }} />}
      </span>
      <span className={cn("w-full truncate text-center text-[14px]", on ? "font-semibold" : "text-muted-foreground")}>{name}</span>
    </button>
  );
}

// The theme in use: the one whose wallpaper and side of the day match, or the plain one of that side.
function presetFor(wallpaper: string, mode: ThemeMode): ThemePreset {
  return THEME_PRESETS.find((p) => p.mode === mode && p.wallpaper === wallpaper) ?? THEME_PRESETS.find((p) => p.mode === mode && p.wallpaper === "default") ?? THEME_PRESETS[0];
}

function usePreviewWords() {
  const { t, format } = useI18n();
  const [now] = useState(() => Date.now());
  return {
    a: t("settings.appearance.previewIn"),
    b: t("settings.appearance.previewOut").replace(/\p{So}/gu, "").trim(),
    c: t("settings.appearance.previewMore"),
    who: t("settings.appearance.previewWho"),
    time: (offset: number) => format.clock(now - offset),
  };
}

// The colour themes' own page: the theme drawn large in real words, a sun or moon at the top to see the day's themes or the night's,
// the themes to swipe through, the chat colours, and Apply. The preview floods into each theme picked; turned to night it opens
// out of the key, and to day it closes back into it.
function ThemePage({ open, onClose, current, words, style }: { open: boolean; onClose: () => void; current: ThemePreset; words: ReturnType<typeof usePreviewWords>; style: MessageStyle }) {
  const { s, set } = useSettings();
  const t = useT();
  const reduce = useReduceMotion();
  const mounted = useMounted();
  useLayer(open, onClose);
  const now = bubbleColour(s.bubbleDefault || DEFAULT_BUBBLE) ?? null;
  const [pick, setPick] = useState(current.id);
  const [accent, setAccent] = useState<string | null>(now);
  // Where the next theme floods from: the foot for one picked in the row, the key for day and night.
  const [from, setFrom] = useState<"foot" | "key">("foot");
  // The last theme looked at on each side, so the key goes back to it.
  const [last, setLast] = useState<{ day: string; night: string }>({ day: "day", night: "night" });
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setPick(current.id);
      setAccent(now);
    }
  }
  if (!mounted) return null;
  const preset = THEME_PRESETS.find((p) => p.id === pick) ?? current;
  const night = preset.mode !== "day";
  const list = THEME_PRESETS.filter((p) => (p.mode !== "day") === night);
  const choose = (p: ThemePreset, by: "foot" | "key" = "foot") => {
    setFrom(by);
    setLast((l) => ({ ...l, [p.mode === "day" ? "day" : "night"]: p.id }));
    setPick(p.id);
    setAccent(p.accent);
  };
  const apply = () => {
    set(themePatch(preset, accent, s.bubbleDefault));
    onClose();
  };
  const at = from === "key" ? "calc(100% - 30px) -20px" : "50% 100%";
  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="themes"
          role="dialog"
          aria-label={t("settings.appearance.colourTheme")}
          className="fixed inset-0 z-[45] flex flex-col bg-background"
          initial={reduce ? { opacity: 0 } : { x: "100%" }}
          animate={reduce ? { opacity: 1 } : { x: 0 }}
          exit={reduce ? { opacity: 0 } : { x: "100%" }}
          transition={{ type: "spring", visualDuration: 0.42, bounce: 0.04 }}
        >
          <div className="mx-auto flex w-full max-w-[520px] shrink-0 items-center gap-2 px-4 pt-[calc(env(safe-area-inset-top)+8px)] pb-2.5">
            <button type="button" aria-label={t("common.back")} onClick={onClose} className="glass grid size-10 shrink-0 place-items-center rounded-full text-foreground transition-transform active:scale-[0.92]">
              <ChevronLeft size={22} strokeWidth={2} className="rtl:-scale-x-100" />
            </button>
            <h1 className="min-w-0 flex-1 truncate text-center text-[17px] font-semibold">{t("settings.appearance.colourTheme")}</h1>
            <NightKey
              dark={night}
              label={night ? t("settings.appearance.toDay") : t("settings.appearance.toNight")}
              onToggle={() => {
                const to = THEME_PRESETS.find((p) => p.id === (night ? last.day : last.night));
                if (to) choose(to, "key");
              }}
            />
          </div>
          <div className="mx-auto flex min-h-0 w-full max-w-[520px] flex-1 flex-col px-4 pb-[calc(env(safe-area-inset-bottom)+14px)]">
            <div data-theme-preview className="relative min-h-[220px] flex-1 overflow-hidden rounded-[28px] ring-1 ring-foreground/[0.08]">
              <AnimatePresence initial={false}>
                <motion.div
                  key={`${preset.id}|${accent}`}
                  className="absolute inset-0"
                  initial={reduce ? { opacity: 0 } : { clipPath: `circle(0% at ${at})` }}
                  animate={reduce ? { opacity: 1 } : { clipPath: `circle(160% at ${at})` }}
                  exit={{ opacity: 1, transition: { duration: 0.6 } }}
                  transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
                >
                  <ThemeChat preset={preset} accent={accent} words={words} style={style} />
                </motion.div>
              </AnimatePresence>
            </div>
            <div key={night ? "night" : "day"} role="radiogroup" aria-label={t("settings.appearance.colourTheme")} className="no-scrollbar -mx-4 mt-3 flex shrink-0 snap-x scroll-px-4 gap-3 overflow-x-auto px-4 py-2">
              {list.map((p, i) => (
                <motion.div key={p.id} initial={reduce ? false : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ type: "spring", visualDuration: 0.35, bounce: 0.2, delay: i * 0.03 }}>
                  <ThemeCard preset={p} accent={p.id === pick ? accent : p.accent} style={style} on={p.id === pick} ring="theme-preset-ring" name={t(themeKey(p.id))} onPick={() => choose(p)} />
                </motion.div>
              ))}
            </div>
            <div className="no-scrollbar -mx-4 mt-1 flex shrink-0 gap-3 overflow-x-auto px-4 py-2" role="radiogroup" aria-label={t("settings.appearance.chatColour")}>
              {[preset.accent, ...ACCENTS.filter((a) => a !== preset.accent)].map((a, i) => {
                const on = (accent ?? null) === (a ?? null);
                const face = a ?? SURFACE_INK[preset.mode];
                return (
                  <button
                    key={a ?? `own-${i}`}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={a ?? t(themeKey(preset.id))}
                    onClick={() => {
                      setFrom("foot");
                      setAccent(a);
                    }}
                    className="relative grid size-9 shrink-0 place-items-center rounded-full"
                  >
                    <span className="absolute inset-0 rounded-full transition-transform" style={{ background: face, transform: on ? "scale(0.78)" : undefined }} />
                    {on && <motion.span layoutId="theme-accent-ring" aria-hidden className="absolute -inset-[1px] rounded-full border-2 border-foreground" transition={{ type: "spring", visualDuration: 0.3, bounce: 0.25 }} />}
                  </button>
                );
              })}
            </div>
            <button type="button" data-theme-apply onClick={apply} className="metal mt-3 h-[50px] shrink-0 rounded-full text-[16px] font-semibold transition-transform active:scale-[0.98]">
              {t("settings.appearance.apply")}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
const SURFACE_INK: Record<ThemeMode, string> = { day: "#1f1d1a", night: "#ece6da", black: "#ece6da" };
