"use client";

// Settings, Appearance (Telegram's order): the preview, the colour themes and chat colours, the text size and message corners,
// the wallpaper and night mode. Loaded when the page opens (settings.tsx).

import { ACCENTS, AccentRow, CLASSIC_WALLPAPER, CornerGlyph, MessageStyleCards, NightKey, StopSlider, THEME_PRESETS, ThemeCards, ThemeChat, useIsDark, type ThemeMode, type ThemePick, type ThemePreset } from "./appearance";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLayer, useReduceMotion } from "./ui";
import { TEXT_STEPS } from "@/lib/text-scale";
import { revealInwardNext } from "@/lib/theme";
import dynamic from "next/dynamic";
import type * as DeviceLink from "./device-link";
import type * as Qr from "./qr-code";
import { lazyPart, useLatch, whenIdle } from "./lazy";
import { PUSHED, PullEdge, usePush } from "./screen-push";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type ComponentProps, type FormEvent, type ReactNode } from "react";
import { Bell, LayoutGrid, Check, ChevronDown, PhoneIncoming, CircleHelp, ScrollText, Contrast, Database, Download, FileUp, Lock, Compass, LogOut, MessageCircle, Palette, PhoneOff, Smartphone, ShieldCheck, WandSparkles, Trash2, Type, User, Wallpaper, Zap, Sparkles, Gem, KeyRound, Timer, History, Image as ImageIcon, Archive, Link2, LockOpen, Eye, Play, Keyboard, QrCode, SmilePlus, Vibrate, Store, Mic, EyeOff, Clock3, MoonStar, ShieldHouse, UserRoundX, ImageOff, Globe, Link2Off, Ban, BellRing, CircleDashed, CircleUserRound, Clock, Info, Users, Volume2, AudioLines, UserPlus, MessageSquare, FileText, RotateCcw, HardDrive, Signal, Wifi, Headphones, ImageUp, BadgeCheck, CheckCheck, type LucideIcon, Settings2, LockKeyhole, Fingerprint, LifeBuoy } from "lucide-react";
import { Send, StrictShield } from "./glyphs";
import { PlusBackdrop, PlusPanel, usePlusPlace } from "./plus";
import { PlusColourPage, PlusIconPage, RingtoneSheet, ringtoneName } from "./plus-pages";
import { PhoneGlyph as Phone, VideoGlyph as Video } from "./call-glyphs";
import { TimeField } from "./time-field";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { rememberAccountRows } from "@/lib/viewport";
import { useServerHint } from "@/components/parley/viewport";
import { browserRegion } from "@/lib/region";
import { strictOff, strictOn } from "@/lib/strict-mode";
import { withoutLocked, type FamilyGroups, type FamilyMessages } from "@/lib/family";
import { FamilyOff, LockedBy, familySubtitle, firstName, quietSpan, useSupervision } from "./family-parts";
import { DEFAULT_DARK_HOURS } from "@/lib/theme";
import type { AutoMediaKind, Disappearing, MediaCleanup, MediaQuality, PowerSaving as PowerSavingChoice, Settings, SettingsPatch, Visibility } from "@/lib/types";
import { AUTO_MEDIA_KINDS, choiceFor, downloadsOn, kindLoadsOn, listedOn, type Network } from "@/lib/auto-download";
import { readDevice, subscribeDevice, deviceVersion } from "@/lib/media-cache";
import { cleanUp, lastCleanup, subscribeCleanup } from "@/lib/media-cleanup";
import {
  changeChatLockPin,
  changePassword,
  changeUsername,
  chatLockStatus,
  deleteAccount,
  getDevices,
  turnOffChatLock,
  usernameStatus,
  removeDevice,
  securityStatus,
  setPhone,
  sendTestAlert,
  signOut,
  signOutOtherDevices,
  activeAccount,
} from "@/app/actions";
import { useApp, useCalmMotion, usePrefs } from "./provider";
import { useBattery } from "./power";
import { disablePush, enablePush, pushState, type PushState } from "./push";
import { forgetDevice } from "@/lib/e2e/client";
import { Unfold, BackChevron, Avatar, Button, Choices, Empty, Group, IconButton, LockChip, Reveal, Row, SHEET_CARD, Segmented, Sheet, Spinner, Switch, spring, useIsDesktop, useIsComputer, useTouchScreen, useIsSplit, useMounted, usePrefersReducedMotion, useShake, ConfirmSheet, SUB_HEADER, SUB_TITLE, keepFieldFocus, useAreaPathname, PickMark } from "./ui";
import { InstallCard } from "./install";
import { Crumb, ScrollPage, paneEnter, scrollPageTop } from "./shell";
import { SECTION_PARENTS, SECTION_TITLES } from "./settings-sections";
import { PickerSheet, WallpaperSheet, wallpaperName } from "./pickers";
import { AUTO_BUBBLE, BUBBLE_CORNERS_DEFAULT, BUBBLE_CORNERS_MAX, BUBBLE_CORNERS_MIN, DEFAULT_BUBBLE, bubbleColour, bubbleColourStyle, bubbleShape, chatBubble } from "@/lib/bubbles";
import { bubbleAccentStyle, findWallpaper } from "@/lib/look";
import { usePhotoAccent } from "./photo-accent";
import { FeedbackSheet, PinSheet, ShortcutsSheet, useOpenLocked } from "./chat-controls";
import { AppLockSettings, AppLockSetup } from "./app-lock";
import { PasskeysSheet, RecoverySheet, RowPill, TwoStepSheet, useSecurityStatus } from "./account-security";
import { readAppLock } from "@/lib/app-lock";
import { TONES, previewTone } from "./tone-preview";
import { ProfileCard } from "./profile-card";
import { SettingsHero } from "./settings-hero";
import { keptSearch, SettingsSearch, useFoundRow } from "./settings-search";
import { useOtherAccounts } from "./accounts-store";
import { announceSpace, forgetAllSpaces, pageAccount, retireSpace, spaced } from "@/lib/account-space";
import { arrivalFor, keepArrival } from "@/lib/switch-veil";
import { BumpButton } from "./bump";
import { StatusPrivacy, statusAudienceLabel } from "./status-privacy";
import { ChatBackupPage, ChatBackupRow } from "./chat-backup";
import { deviceName } from "./device-name";
import { useI18n, useT } from "./i18n";
import { LanguageSetting } from "./language-picker";
import { AssistantRow, AssistantSettings } from "./assistant-settings";
import type { MeetProfile } from "@/lib/meet";
import { goBack } from "./app-nav";
import { screeningMode, type CallScreening } from "@/lib/call-screening";
import { languageInfo, type Key, type Translate } from "@/lib/i18n";
import { SPEECH_LANG, speechHere } from "./transcript";
import { answered } from "@/lib/i18n/errors";
import { getServerUsage, getUsage, resetUsage, subscribeUsage } from "@/lib/usage";
import * as motion from "motion/react-m";
import { AnimatePresence } from "motion/react";
import { Pad, TimeRow, textSizeOptions, useSettings } from "./settings";

// Appearance's key in its header (Telegram's sun and moon): night or day now, whatever Automatic would say. Night floods out of
// the key; day closes the night back into it.
export function AppearanceNightKey() {
  const { set } = useSettings();
  const t = useT();
  const dark = useIsDark();
  return (
    <NightKey
      dark={dark}
      label={dark ? t("settings.appearance.toDay") : t("settings.appearance.toNight")}
      onToggle={() => {
        if (dark) revealInwardNext();
        set({ theme: dark ? "light" : "dark" });
      }}
    />
  );
}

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
  const bubbleNow = s.bubbleDefault || DEFAULT_BUBBLE;
  const dark = useIsDark();
  // The theme in use now: by night the dark or the black, by day the plain or Classic (its doodles).
  const themePick: ThemePick = dark ? (s.darkBlack ? "black" : "night") : s.wallpaperDefault === CLASSIC_WALLPAPER ? "classic" : "day";
  const auto = s.theme === "auto" || s.theme === "schedule";
  const [themes, setThemes] = useState(false);
  const currentPreset = presetFor(s.wallpaperDefault, dark ? (s.darkBlack ? "black" : "night") : "day");
  const previewWords = usePreviewWords();
  const pickTheme = (pick: ThemePick) => {
    if (pick === themePick) return;
    const night = pick === "night" || pick === "black";
    // Switching between day and night opens out of the card tapped (lib/theme.ts); within Automatic, a card of the side it
    // is on now keeps Automatic.
    const theme = auto && night === dark ? s.theme : night ? "dark" : "light";
    if (night) set({ theme, darkBlack: pick === "black" });
    else set({ theme, wallpaperDefault: pick === "classic" ? CLASSIC_WALLPAPER : s.wallpaperDefault === CLASSIC_WALLPAPER ? "default" : s.wallpaperDefault });
  };
  // Text size and Message corners: the preview follows the finger; the setting is saved where it is let go.
  const corners = s.bubbleCorners ?? BUBBLE_CORNERS_DEFAULT;
  const slideCorners = (v: number) => document.documentElement.style.setProperty("--corners", `${v}px`);
  const cornerStops = Array.from({ length: (BUBBLE_CORNERS_MAX - BUBBLE_CORNERS_MIN) / 2 + 1 }, (_, i) => BUBBLE_CORNERS_MIN + i * 2);
  const preview = () => document.querySelector<HTMLElement>("[data-appearance-preview]");
  const percent = (v: number) => `${format.number(Math.round(v * 100))}%`;
  const nightMode = s.theme === "schedule" ? t("settings.appearance.nightScheduled") : s.theme === "auto" ? t("settings.appearance.themeAuto") : s.theme === "dark" ? t("settings.appearance.nightOn") : t("settings.appearance.nightOff");
  return (
    <Pad>
      {/* Telegram's order: what it looks like, the colour themes and chat colours, the text size, the message corners, then
          the wallpaper and night mode. The preview changes with each, live as a slider slides. */}
      <AppearancePreview />
      {/* Message style (Telegram's): Bubbles, or Plain. The preview above floods into the new style as it is picked. */}
      <Group title={t("settings.appearance.messageStyle")} plain>
        <MessageStyleCards
          value={s.messageStyle === "plain" ? "plain" : "bubbles"}
          onPick={(v) => set({ messageStyle: v })}
          label={t("settings.appearance.messageStyle")}
          labels={{ bubbles: t("settings.appearance.styleBubbles"), plain: t("settings.appearance.stylePlain") }}
        />
      </Group>
      {/* Colour theme: the one in use as a small chat, opening its own page (WhatsApp's and Telegram's way). */}
      <Group title={t("settings.appearance.colourTheme")}>
        <button type="button" data-colour-theme-open onClick={() => setThemes(true)} className="focus-inset flex w-full items-center gap-4 px-4 py-3 text-start transition-colors hover:bg-foreground/[0.04] active:bg-foreground/[0.08]">
          <span className="relative block h-[72px] w-[58px] shrink-0 overflow-hidden rounded-[14px] ring-1 ring-foreground/[0.1]">
            <ThemeChat small preset={currentPreset} accent={bubbleColour(bubbleNow) ?? null} words={previewWords} plain={s.messageStyle === "plain"} />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[16px] font-medium">{t(`settings.appearance.theme${currentPreset.id[0].toUpperCase()}${currentPreset.id.slice(1)}` as Key)}</span>
            <span className="block text-[13px] text-muted-foreground">{t("settings.appearance.colourThemeSub")}</span>
          </span>
          <ChevronRight size={18} aria-hidden className="shrink-0 text-muted-foreground/70 rtl:rotate-180" />
        </button>
      </Group>
      <ThemePage open={themes} onClose={() => setThemes(false)} current={currentPreset} words={previewWords} />
      <Group title={t("settings.a11y.textSize")}>
        <div className="px-4 py-1.5">
          <StopSlider
            label={t("settings.a11y.textSize")}
            values={[...TEXT_STEPS]}
            dots={false}
            value={s.textScale}
            valueText={percent}
            onSlide={(v) => preview()?.style.setProperty("--pv-scale", String(v))}
            onChange={(v) => {
              set({ textScale: v });
              preview()?.style.removeProperty("--pv-scale");
            }}
            start={<span className="text-[13px] font-semibold">A</span>}
            end={<span className="text-[21px] font-semibold">A</span>}
          />
        </div>
      </Group>
      <Group title={t("settings.appearance.corners")}>
        <div className="px-4 py-1.5">
          <StopSlider
            label={t("settings.appearance.corners")}
            values={cornerStops}
            value={corners}
            dots={false}
            valueText={(v) => format.number(v)}
            onSlide={slideCorners}
            onChange={(v) => set({ bubbleCorners: v })}
            start={<CornerGlyph round={false} />}
            end={<CornerGlyph round />}
          />
        </div>
      </Group>
      <Group>
        <Row icon={Wallpaper} title={t("settings.appearance.wallpaper")} subtitle={wallpaperName(s.wallpaperDefault, t)} onClick={() => setWall(true)} />
        <Row icon={MoonStar} title={t("settings.appearance.nightMode")} subtitle={nightMode} onClick={() => setNightSheet(true)} />
        {/* Parley Plus's looks, app colours, bubbles and chat header live on its own page. */}
        {plus.shown && <Row icon={Gem} title={t("settings.section.plus")} subtitle={plus.has ? t("settings.plus.rowActive") : undefined} href="/settings/plus" />}
      </Group>
      <WallpaperSheet open={wall} onClose={() => setWall(false)} current={s.wallpaperDefault} onPick={(id) => set({ wallpaperDefault: id })} />
      <WallpaperSheet open={chatColour} onClose={() => setChatColour(false)} startTab="chat" />
      {/* Night mode: off, on, with the phone, or on a schedule of its own, with pure black for any of the night. */}
      <Sheet open={nightSheet} onClose={() => setNightSheet(false)} title={t("settings.appearance.nightMode")}>
        <div className="flex flex-col gap-4 pb-2">
          <div className="overflow-hidden rounded-[20px] bg-foreground/[0.04]">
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
          <div className="overflow-hidden rounded-[20px] bg-foreground/[0.04]">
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

// What Appearance's choices look like (settings' own preview, as WhatsApp, Telegram and Signal have): a message in and one
// out on the chat theme, in the chat colour, at the text size picked (the page's own --text-scale), with the read ticks.
function AppearancePreview() {
  const { state } = useApp();
  const { t, format } = useI18n();
  const reduce = useReduceMotion();
  const wall = usePhotoAccent(findWallpaper(state.settings.wallpaperDefault));
  const choice = chatBubble(undefined, state.settings.bubbleDefault);
  const look = choice === AUTO_BUBBLE ? bubbleAccentStyle(wall) : bubbleColourStyle(choice);
  const [now] = useState(() => Date.now());
  const plain = state.settings.messageStyle === "plain";
  // The bubble's own corners (Message corners sets them, live as its slider slides: app/globals.css, --corners).
  // Its words follow the text size slider while it slides (--pv-scale), before the page itself takes the size.
  const size = "text-[calc(0.9375rem*var(--pv-scale,1)/var(--text-scale,1))] leading-snug transition-[font-size] duration-150";
  const bubble = cn("max-w-[78%] rounded-(--bubble-radius) px-3 pt-1.5 pb-1", size);
  const theirs = (words: string, at: number) => (
    <div className="flex justify-start">
      <p className={plain ? cn("max-w-[86%] px-1", size) : cn(bubble, "rounded-es-(--bubble-corner) bg-(--bubble-in) text-foreground shadow-[inset_0_0_0_1px_rgb(31_29_26/0.05)]")}>
        {words}
        <span suppressHydrationWarning className="ms-2 inline-block translate-y-[3px] text-[0.6875rem] text-muted-foreground tabular-nums">{format.clock(now - at)}</span>
      </p>
    </div>
  );
  const msgs = (
    <div className="flex flex-col gap-1.5 px-3 py-4">
      {theirs(t("settings.appearance.previewIn"), 120_000)}
      {/* Your answer, as a reply to it. */}
      <div className="flex justify-end">
        <div className={cn(bubble, "rounded-ee-(--bubble-corner) bg-(--bubble-out) px-2 pt-1.5 text-(--bubble-out-text)")}>
          <div className="mb-1 rounded-[8px] border-s-[3px] border-current bg-current/10 px-2 py-0.5 text-[0.75rem] leading-snug">
            <span className="line-clamp-1 opacity-80">{t("settings.appearance.previewIn")}</span>
          </div>
          <span className="px-1">{t("settings.appearance.previewOut").replace(/\p{So}/gu, "").trim()}</span>
          <span suppressHydrationWarning className="ms-2 inline-flex translate-y-[3px] items-center gap-0.5 text-[0.6875rem] tabular-nums opacity-80">
            {format.clock(now - 60_000)}
            <CheckCheck size={14} strokeWidth={2.2} className="text-(--read-on-out)" />
          </span>
        </div>
      </div>
      {theirs(t("settings.appearance.previewMore"), 0)}
    </div>
  );
  return (
    <div aria-hidden data-appearance-preview className="relative mb-6 overflow-hidden rounded-[22px] bg-background ring-1 ring-foreground/[0.08]">
      {wall && wall.id !== "default" && <div className="absolute inset-0" style={{ background: wall.css }} />}
      <div data-chat-bubble={bubbleShape(choice)} style={look} className="relative grid">
        {/* A change of style floods in over the last: Plain from the foot's middle, Bubbles from its corner on your side. */}
        <AnimatePresence initial={false}>
          <motion.div
            key={plain ? "plain" : "bubbles"}
            className="[grid-area:1/1]"
            initial={reduce ? { opacity: 0 } : { clipPath: plain ? "circle(0% at 50% 100%)" : "circle(0% at 100% 100%)" }}
            animate={reduce ? { opacity: 1 } : { clipPath: plain ? "circle(160% at 50% 100%)" : "circle(160% at 100% 100%)" }}
            exit={{ opacity: 1, transition: { duration: 0.65 } }}
            transition={{ duration: 0.65, ease: [0.32, 0.72, 0, 1] }}
            style={{ background: wall && wall.id !== "default" ? wall.css : "var(--background)" }}
          >
            {msgs}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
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
    time: (offset: number) => format.clock(now - offset),
  };
}

// The colour themes' own page: the theme drawn large, Day and Night, the themes to swipe through, the chat colours, and Apply.
// The preview floods into each theme picked from the foot of its frame.
function ThemePage({ open, onClose, current, words }: { open: boolean; onClose: () => void; current: ThemePreset; words: ReturnType<typeof usePreviewWords> }) {
  const { s, set } = useSettings();
  const t = useT();
  const reduce = useReduceMotion();
  const mounted = useMounted();
  useLayer(open, onClose);
  const [pick, setPick] = useState(current.id);
  const [accent, setAccent] = useState<string | null>(bubbleColour(s.bubbleDefault || DEFAULT_BUBBLE) ?? null);
  const [side, setSide] = useState<"day" | "night">(current.mode === "day" ? "day" : "night");
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setPick(current.id);
      setSide(current.mode === "day" ? "day" : "night");
      setAccent(bubbleColour(s.bubbleDefault || DEFAULT_BUBBLE) ?? null);
    }
  }
  if (!mounted) return null;
  const preset = THEME_PRESETS.find((p) => p.id === pick) ?? current;
  const list = THEME_PRESETS.filter((p) => (side === "day" ? p.mode === "day" : p.mode !== "day"));
  const name = (p: ThemePreset) => t(`settings.appearance.theme${p.id[0].toUpperCase()}${p.id.slice(1)}` as Key);
  const choose = (p: ThemePreset) => {
    setPick(p.id);
    setAccent(p.accent);
  };
  const apply = () => {
    set({ theme: preset.mode === "day" ? "light" : "dark", darkBlack: preset.mode === "black", wallpaperDefault: preset.wallpaper, bubbleDefault: (accent ? `${DEFAULT_BUBBLE}@${accent}` : DEFAULT_BUBBLE) as Settings["bubbleDefault"] });
    onClose();
  };
  const glass = "glass grid size-11 place-items-center rounded-full text-foreground transition-transform active:scale-[0.92]";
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
          <div className="flex shrink-0 items-center justify-between gap-2 px-3 pt-[calc(env(safe-area-inset-top)+8px)] pb-2">
            <button type="button" aria-label={t("common.back")} onClick={onClose} className={glass}>
              <ChevronLeft size={22} strokeWidth={2} className="rtl:-scale-x-100" />
            </button>
            <h1 className="min-w-0 truncate text-[17px] font-semibold">{t("settings.appearance.colourTheme")}</h1>
            <button type="button" data-theme-apply onClick={apply} className="metal h-11 rounded-full px-5 text-[15px] font-semibold transition-transform active:scale-[0.95]">
              {t("settings.appearance.apply")}
            </button>
          </div>
          <div className="mx-auto flex min-h-0 w-full max-w-[520px] flex-1 flex-col px-4 pb-[calc(env(safe-area-inset-bottom)+14px)]">
            <div data-theme-preview className="relative min-h-[220px] flex-1 overflow-hidden rounded-[30px] ring-1 ring-foreground/[0.08] shadow-[0_24px_50px_-30px_rgb(0_0_0/0.5)]">
              <AnimatePresence initial={false}>
                <motion.div
                  key={`${preset.id}|${accent}`}
                  className="absolute inset-0"
                  initial={reduce ? { opacity: 0 } : { clipPath: "circle(0% at 50% 100%)" }}
                  animate={reduce ? { opacity: 1 } : { clipPath: "circle(150% at 50% 100%)" }}
                  exit={{ opacity: 1, transition: { duration: 0.6 } }}
                  transition={{ duration: 0.6, ease: [0.32, 0.72, 0, 1] }}
                >
                  <ThemeChat preset={preset} accent={accent} words={words} plain={s.messageStyle === "plain"} />
                </motion.div>
              </AnimatePresence>
            </div>
            <div className="mt-4 shrink-0">
              <Segmented
                id="theme-side"
                label={t("settings.appearance.colourTheme")}
                value={side}
                onChange={(v) => {
                  setSide(v);
                  const first = THEME_PRESETS.find((p) => (v === "day" ? p.mode === "day" : p.mode !== "day"));
                  if (first && (v === "day") !== (preset.mode === "day")) choose(first);
                }}
                options={[
                  { value: "day", label: t("settings.appearance.themeDay") },
                  { value: "night", label: t("settings.appearance.themeNight") },
                ]}
              />
            </div>
            <div role="radiogroup" aria-label={t("settings.appearance.colourTheme")} className="no-scrollbar -mx-4 mt-3 flex shrink-0 snap-x gap-3 overflow-x-auto px-4 py-2">
              {list.map((p, i) => {
                const on = p.id === pick;
                return (
                  <motion.button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    data-theme-preset={p.id}
                    onClick={() => choose(p)}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ type: "spring", visualDuration: 0.35, bounce: 0.2, delay: i * 0.03 }}
                    className="group flex w-[76px] shrink-0 snap-start flex-col items-center gap-1.5"
                  >
                    <span className="relative block h-[100px] w-full">
                      <span className="absolute inset-0 overflow-hidden rounded-[16px] ring-1 ring-foreground/[0.1] transition-transform group-active:scale-95">
                        <ThemeChat small preset={p} accent={on ? accent : p.accent} words={words} plain={s.messageStyle === "plain"} />
                      </span>
                      {on && <motion.span layoutId="theme-preset-ring" aria-hidden className="absolute -inset-[4px] rounded-[20px] border-2 border-foreground" transition={{ type: "spring", visualDuration: 0.3, bounce: 0.22 }} />}
                    </span>
                    <span className={cn("w-full truncate text-center text-[12px]", on ? "font-semibold" : "text-muted-foreground")}>{name(p)}</span>
                  </motion.button>
                );
              })}
            </div>
            <div className="no-scrollbar -mx-4 mt-1 flex shrink-0 gap-3 overflow-x-auto px-4 py-2" role="radiogroup" aria-label={t("settings.appearance.chatColour")}>
              {[preset.accent, ...ACCENTS.filter((a) => a !== preset.accent)].map((a, i) => {
                const on = (accent ?? null) === (a ?? null);
                const face = a ?? SURFACE_INK[preset.mode];
                return (
                  <button key={a ?? `own-${i}`} type="button" role="radio" aria-checked={on} aria-label={a ?? name(preset)} onClick={() => setAccent(a)} className="relative grid size-9 shrink-0 place-items-center rounded-full">
                    <span className="absolute inset-0 rounded-full transition-transform" style={{ background: face, transform: on ? "scale(0.78)" : undefined }} />
                    {on && <motion.span layoutId="theme-accent-ring" aria-hidden className="absolute -inset-[1px] rounded-full border-2 border-foreground" transition={{ type: "spring", visualDuration: 0.3, bounce: 0.25 }} />}
                  </button>
                );
              })}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
const SURFACE_INK: Record<ThemeMode, string> = { day: "#1f1d1a", night: "#ece6da", black: "#ece6da" };
