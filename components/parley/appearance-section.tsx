"use client";

// Settings, Appearance, laid out as Telegram's Chat Settings: the message text size with the chat it changes right under it, the
// wallpaper and chat colour, the colour themes, the message styles and corners, then night mode and the rest. Switching to day
// or night is under the header's ⋯. Loaded when the page opens (settings.tsx).

import { useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { ChevronLeft, Clock3, Contrast, Ellipsis, LayoutGrid, MessageCircle, MessageSquareText, MoonStar, Palette, PanelTop, RotateCcw, Smartphone, Sun, Vibrate, Wallpaper, Zap } from "lucide-react";
import { ACCENTS, CornerGlyph, NightKey, StopSlider, THEME_PRESETS, ThemeChat, ThemeSwatch, useIsDark, type ThemeMode, type ThemePreset } from "./appearance";
import { MESSAGE_SIZE, MESSAGE_SIZE_MAX, MESSAGE_SIZE_MIN, TEXT_STEPS } from "@/lib/text-scale";
import { isMessageStyle, type MessageStyle } from "@/lib/message-style";
import { DEFAULT_DARK_HOURS, chooseTheme, revealInwardNext, setPageTextScale } from "@/lib/theme";
import { BUBBLE_CORNERS_DEFAULT, BUBBLE_CORNERS_MAX, BUBBLE_CORNERS_MIN, DEFAULT_BUBBLE, bubbleColour } from "@/lib/bubbles";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";
import type { Settings } from "@/lib/types";
import type { Key } from "@/lib/i18n";
import { HeaderSheet, usePlusPlace } from "./plus";
import { PlusColourSheet } from "./plus-pages";
import { AppearancePreview, MessageStyleSheet, presetFor, usePreviewWords, useStyleNames } from "./message-style-sheet";
import { useI18n, useT } from "./i18n";
import { WallpaperSheet, wallpaperName } from "./pickers";
import { LanguageSetting } from "./language-picker";
import { ActionMenu, Group, Row, SectionLabel, Segmented, Switch, Unfold, useLayer, useMounted, useReduceMotion, type MenuItem } from "./ui";
import { Pad, TimeRow, useSettings } from "./settings";

const SIZES = Array.from({ length: MESSAGE_SIZE_MAX - MESSAGE_SIZE_MIN + 1 }, (_, i) => MESSAGE_SIZE_MIN + i);
const CORNERS = Array.from({ length: BUBBLE_CORNERS_MAX - BUBBLE_CORNERS_MIN + 1 }, (_, i) => BUBBLE_CORNERS_MIN + i);
const themeKey = (id: string) => `settings.appearance.theme${id[0].toUpperCase()}${id.slice(1)}` as Key;

// The page a part of it scrolls in.
function scrollerOf(el: HTMLElement | null): Element | null {
  for (let p = el?.parentElement; p; p = p.parentElement) if (p.scrollHeight > p.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(p).overflowY)) return p;
  return document.scrollingElement;
}

// The header's ⋯ (Telegram's): night or day now, whatever Automatic would say. Night floods out of where it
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
        className="glass relative ms-auto grid size-11 shrink-0 place-items-center rounded-full text-foreground transition-transform duration-150 active:scale-[0.9]"
      >
        <Ellipsis size={23} strokeWidth={2} />
      </button>
      <ActionMenu open={!!menu} onClose={() => setMenu(null)} items={items} anchor={menu} />
    </>
  );
}

export function AppearanceSection() {
  const { s, set } = useSettings();
  const t = useT();
  const { format } = useI18n();
  const [wall, setWall] = useState(false);
  const hours = s.darkHours ?? DEFAULT_DARK_HOURS;
  // A time of day as this device writes it (9:00 pm, 21:00).
  const clockOf = (minutes: number) => format.clock(new Date(2026, 0, 1, Math.floor(minutes / 60), minutes % 60).getTime());
  const [chatColour, setChatColour] = useState(false);
  const plus = usePlusPlace();
  const dark = useIsDark();
  const [themes, setThemes] = useState(false);
  const mode: ThemeMode = dark ? (s.darkBlack ? "black" : "night") : "day";
  const preset = presetFor(s.wallpaperDefault, mode);
  const accent = bubbleColour(s.bubbleDefault || DEFAULT_BUBBLE) ?? null;
  const style: MessageStyle = plus.has && isMessageStyle(s.messageStyle) ? s.messageStyle : "bubbles";
  const words = usePreviewWords();
  const names = useStyleNames();
  const textRow = useRef<HTMLDivElement>(null);
  const [sheet, setSheet] = useState<"style" | "colour" | "header" | null>(null);
  // Parley Plus's own: open to an account that has it; otherwise the row says so, and goes to Plus where it is sold.
  const plusRow = (key: "style" | "colour" | "header", value?: string) =>
    plus.has ? { subtitle: value, onClick: () => setSheet(key) } : { subtitle: t("settings.plus.makeYoursLocked").replace(/[.\u3002\u0964]$/, ""), ...(plus.offered ? { href: "/settings/plus" } : { chevron: false }) };
  // The sliders: the preview follows the finger; the setting is saved where it is let go.
  const card = useRef<HTMLDivElement>(null);
  const [liveSize, setLiveSize] = useState<number | null>(null);
  const [liveCorners, setLiveCorners] = useState<number | null>(null);
  const size = s.messageSize ?? MESSAGE_SIZE;
  const corners = s.bubbleCorners ?? BUBBLE_CORNERS_DEFAULT;
  const number = "min-w-[2ch] text-end text-[16px] font-semibold tabular-nums";
  return (
    <Pad>
      {/* Light, dark or with the phone (or on hours of its own), first, as in the app. */}
      <section className="mb-6">
        <SectionLabel>{t("settings.appearance.theme")}</SectionLabel>
        <div className="mb-3">
          <Segmented
            id="theme-choice"
            label={t("settings.appearance.theme")}
            value={s.theme === "schedule" ? "auto" : s.theme}
            onChange={(v) => chooseTheme(v, { black: s.darkBlack === true }, () => flushSync(() => set({ theme: v })))}
            options={[
              { value: "light", label: t("settings.appearance.themeLight") },
              { value: "dark", label: t("settings.appearance.themeDark") },
              { value: "auto", label: t("settings.appearance.themeAuto") },
            ]}
          />
        </div>
        <AnimatePresence initial={false}>
          {s.theme !== "light" && (
            <Unfold key="night" className="glass-tile overflow-hidden rounded-[22px]">
              <Row icon={MoonStar} title={t("settings.appearance.black")} chevron={false} trailing={<Switch checked={s.darkBlack === true} onChange={(v) => set({ darkBlack: v })} label={t("settings.appearance.black")} />} />
              {s.theme !== "dark" && (
                <Row
                  icon={Clock3}
                  title={t("settings.appearance.schedule")}
                  subtitle={s.theme === "schedule" ? t("settings.appearance.scheduleSub", { from: clockOf(hours.from), to: clockOf(hours.to) }) : t("settings.appearance.scheduleOff")}
                  chevron={false}
                  trailing={<Switch checked={s.theme === "schedule"} onChange={(v) => set(v ? { theme: "schedule", darkHours: hours } : { theme: "auto" })} label={t("settings.appearance.schedule")} />}
                />
              )}
              {s.theme === "schedule" && <TimeRow label={t("settings.appearance.darkFrom")} minutes={hours.from} onChange={(from) => from !== hours.to && set({ darkHours: { ...hours, from } })} />}
              {s.theme === "schedule" && <TimeRow label={t("settings.appearance.darkTo")} minutes={hours.to} onChange={(to) => to !== hours.from && set({ darkHours: { ...hours, to } })} />}
            </Unfold>
          )}
        </AnimatePresence>
      </section>
      {/* Message text size, the chat it changes, and what else that chat is made of: one card. */}
      <Group title={t("settings.appearance.messageSize")}>
        <div ref={card}>
          <div className="px-4 pt-1.5 pb-1">
            <StopSlider
              label={t("settings.appearance.messageSize")}
              values={SIZES}
              dots={false}
              value={size}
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
        <Row icon={Wallpaper} title={t("settings.chats.theme")} subtitle={wallpaperName(s.wallpaperDefault, t)} onClick={() => setWall(true)} />
        <Row
          icon={MessageCircle}
          title={t("settings.appearance.chatColour")}
          onClick={() => setChatColour(true)}
          trailing={<span aria-hidden className="size-6 rounded-full ring-1 ring-foreground/[0.1]" style={{ background: accent ?? SURFACE_INK[mode] }} />}
        />
      </Group>

      <Group title={t("settings.appearance.corners")}>
        <div className="px-4 py-1.5">
          <StopSlider
            label={t("settings.appearance.corners")}
            values={CORNERS}
            value={corners}
            dots={false}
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

      {/* Everything else about the look, a plain row each; what they look like is inside them. */}
      <Group>
        <Row icon={Palette} data-colour-theme-open title={t("settings.appearance.colourTheme")} subtitle={t(themeKey(preset.id))} onClick={() => setThemes(true)} />
        <Row icon={MessageSquareText} title={t("settings.appearance.messageStyle")} {...plusRow("style", names[style])} />
        <Row icon={Smartphone} title={t("settings.section.plusColour")} {...plusRow("colour")} />
        <Row icon={PanelTop} title={t("settings.plus.chatStyle")} {...plusRow("header")} />
      </Group>
      <ThemePage open={themes} onClose={() => setThemes(false)} current={preset} words={words} style={style} />
      {plus.has && (
        <>
          <MessageStyleSheet open={sheet === "style"} onClose={() => setSheet(null)} />
          <PlusColourSheet open={sheet === "colour"} onClose={() => setSheet(null)} />
          <HeaderSheet open={sheet === "header"} onClose={() => setSheet(null)} style={s.chatStyle} />
        </>
      )}
      <WallpaperSheet open={wall} onClose={() => setWall(false)} current={s.wallpaperDefault} onPick={(id) => set({ wallpaperDefault: id })} />
      <WallpaperSheet open={chatColour} onClose={() => setChatColour(false)} only="colours" />
      <Group title={t("settings.a11y.motion")}>
        <Row icon={Zap} title={t("settings.a11y.reduceMotion")} chevron={false} trailing={<Switch checked={s.reduceMotion} onChange={(v) => set({ reduceMotion: v })} label={t("settings.a11y.reduceMotion")} />} />
        <Row
          icon={LayoutGrid}
          title={t("settings.appearance.pictureList")}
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
      <Group>
        <LanguageSetting />
      </Group>
      <Group className="mb-0" title={t("settings.a11y.textSize")}>
        {/* The whole app is drawn at the size under the finger, as it moves; the page is moved with it, so the slider stays where
            it is being held. */}
        <div ref={textRow} className="px-4 py-1.5">
          <StopSlider
            label={t("settings.a11y.textSize")}
            values={[...TEXT_STEPS]}
            dots={false}
            value={s.textScale}
            valueText={(v) => `${format.number(Math.round(v * 100))}%`}
            onSlide={(v) => {
              const at = textRow.current?.getBoundingClientRect().top;
              setPageTextScale(v);
              const now = textRow.current?.getBoundingClientRect().top;
              if (at !== undefined && now !== undefined) scrollerOf(textRow.current)?.scrollBy({ top: now - at, behavior: "instant" });
            }}
            onChange={(v) => set({ textScale: v })}
            start={<span className="text-[13px] font-semibold">A</span>}
            end={<span className="text-[21px] font-semibold">A</span>}
          />
        </div>
      </Group>
    </Pad>
  );
}

// What wearing a theme changes: day or night, its wallpaper and its sent colour.
function themePatch(p: ThemePreset, accent: string | null) {
  const base = DEFAULT_BUBBLE;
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
    set(themePatch(preset, accent));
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
            <button type="button" aria-label={t("common.back")} onClick={onClose} className="glass grid size-11 shrink-0 place-items-center rounded-full text-foreground transition-transform active:scale-[0.92]">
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
