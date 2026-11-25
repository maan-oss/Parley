"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useIsPresent } from "motion/react";
import * as motion from "motion/react-m";
import { Ban, Check, ImagePlus, Lightbulb, RotateCcw, ScanFace, Sparkles, SunMedium, X, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Key } from "@/lib/i18n";
import type { BackgroundId, FilterId, TouchUp } from "@/lib/video-effects/catalogue";
import { addOwnPhoto, listOwnPhotos, removeOwnPhoto, subscribeOwnPhotos } from "@/lib/video-effects/own-photos";
import { useI18n } from "./i18n";
import { StreamView, useFirstFrame } from "./call-screen";
import { frameOf } from "./call-motion";
import { useCalmMotion } from "./provider";
import { spring, usePrefersReducedMotion } from "./ui";

// The layer the effects tray sits in over a call: it rises in a little as it opens and fades as Done closes it, so the
// call comes back under it rather than cutting in. Put it inside AnimatePresence. While it leaves it takes no taps.
export function EffectsLayer({ children }: { children: ReactNode }) {
  const present = useIsPresent();
  const calm = useCalmMotion();
  const still = usePrefersReducedMotion() || calm;
  return (
    <motion.div
      className={cn("absolute inset-0 z-30 flex flex-col bg-(--call-stage)", !present && "pointer-events-none")}
      inert={!present}
      initial={still ? { opacity: 0 } : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={still ? { opacity: 0 } : { opacity: 0, y: 12 }}
      transition={{ duration: still ? 0.15 : 0.26, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
import { BLUR_IDS, FILTER_IDS, NONE, SCENE_IDS, appearanceOn, backgroundThumb, filterThumb, hasAny, useEffectsChoice, type EffectsChoice } from "./camera-effects";

// The tray that picks a video call's effects (camera-effects.ts keeps the choice and puts it on the camera). Three tabs,
// as Google Meet and FaceTime arrange theirs:
// - Background: None, Slight blur, Blur, the person's own photos (added from a file, kept on this device) and ten rooms
//   that look like a real room behind a person at a desk.
// - Appearance: Touch up (Off, Subtle, Smooth), then Studio light, Low light and Center me as switches.
// - Filters: a few gentle colour grades.

const FILTER_KEY: Record<Exclude<FilterId, "none">, Key> = {
  warm: "calls.effects.filter.warm",
  cool: "calls.effects.filter.cool",
  bright: "calls.effects.filter.bright",
  soft: "calls.effects.filter.soft",
  vivid: "calls.effects.filter.vivid",
  matte: "calls.effects.filter.matte",
  mono: "calls.effects.filter.mono",
};

const BACKGROUND_KEY: Record<Exclude<BackgroundId, "none" | "custom">, Key> = {
  slightBlur: "calls.effects.bg.slightBlur",
  blur: "calls.effects.bg.blur",
  bookshelf: "calls.effects.bg.bookshelf",
  plants: "calls.effects.bg.plants",
  plainWall: "calls.effects.bg.plainWall",
  studio: "calls.effects.bg.studio",
  homeOffice: "calls.effects.bg.homeOffice",
  office: "calls.effects.bg.office",
  library: "calls.effects.bg.library",
  cafe: "calls.effects.bg.cafe",
  garden: "calls.effects.bg.garden",
  loft: "calls.effects.bg.loft",
};

const TOUCH_UP_KEY: Record<TouchUp, Key> = { off: "calls.effects.off", subtle: "calls.effects.touchUp.subtle", smooth: "calls.effects.touchUp.smooth" };

type Tab = "background" | "appearance" | "filters";
const TABS: readonly Tab[] = ["background", "appearance", "filters"];
const TAB_KEY: Record<Tab, Key> = { background: "calls.effects.tab.background", appearance: "calls.effects.tab.appearance", filters: "calls.effects.filters" };

// The tab the tray opens on: where something is already picked, Background first.
function firstTab(s: EffectsChoice): Tab {
  if (s.background !== "none") return "background";
  if (appearanceOn(s)) return "appearance";
  if (s.filter !== "none") return "filters";
  return "background";
}

const RING = "grid size-[58px] place-items-center overflow-hidden rounded-full ring-offset-2 ring-offset-(--call-island) transition-[box-shadow,transform] duration-200";

// One look in a strip: a round picture with its name under it, ringed white once picked.
function Choice({ label, thumb, on, onPick, children }: { label: string; thumb: string | null; on: boolean; onPick: () => void; children?: ReactNode }) {
  return (
    <div className="relative w-[74px] shrink-0 snap-center">
      <button type="button" role="radio" aria-checked={on} onClick={onPick} className="flex w-full flex-col items-center gap-1.5 focus-visible:outline-none">
        <span className={cn(RING, "bg-white/[0.1] active:scale-[0.96]", on ? "ring-[2.5px] ring-white" : "ring-0")}>
          {thumb ? (
            // The thumbnails are tiny local files (or the person's own, from this device); the image component would add nothing.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumb} alt="" className="size-full object-cover" draggable={false} />
          ) : (
            <Ban size={22} strokeWidth={1.8} className="text-(--call-dim)" aria-hidden />
          )}
        </span>
        <span className={cn("max-w-full truncate text-[11.5px]", on ? "font-semibold text-white" : "text-(--call-dim)")}>{label}</span>
      </button>
      {children}
    </div>
  );
}

// The person's own photos, newest first, with a picture of each for the strip (object URLs, let go when they change).
function useOwnPhotos(): { id: string; thumb: string }[] {
  const [photos, setPhotos] = useState<{ id: string; thumb: string }[]>([]);
  useEffect(() => {
    let live = true;
    let urls: string[] = [];
    const read = () => {
      listOwnPhotos()
        .then((list) => {
          if (!live) return;
          for (const u of urls) URL.revokeObjectURL(u);
          urls = list.map((p) => URL.createObjectURL(p.thumb));
          setPhotos(list.map((p, i) => ({ id: p.id, thumb: urls[i] })));
        })
        .catch(() => {});
    };
    read();
    const stop = subscribeOwnPhotos(read);
    return () => {
      live = false;
      stop();
      for (const u of urls) URL.revokeObjectURL(u);
    };
  }, []);
  return photos;
}

// One switch on the Appearance tab: an icon over its name and whether it's on, white when it is.
function Toggle({ icon: Icon, label, on, onToggle }: { icon: LucideIcon; label: string; on: boolean; onToggle: () => void }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={label}
      onClick={onToggle}
      className={cn(
        "flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-[18px] px-1.5 py-2 transition-[background-color,color,transform] duration-200 active:scale-[0.96] focus-light",
        on ? "bg-white text-(--call-stage)" : "bg-white/[0.07] text-white hover:bg-white/[0.11]",
      )}
    >
      <Icon size={21} strokeWidth={2} className="mb-0.5" aria-hidden />
      <span className="max-w-full truncate text-[13px] leading-tight font-semibold">{label}</span>
      <span aria-hidden className={cn("text-[11.5px] leading-tight", on ? "text-(--call-stage)/70" : "text-(--call-dim)")}>
        {t(on ? "calls.effects.on" : "calls.effects.off")}
      </span>
    </button>
  );
}

// The effects tray: the person's own picture large above it, so they see the look as the others will; then the tabs,
// "Remove all effects", and Done. It takes the place of the call's controls while it's open.
export function EffectsTray({ stream, mirror, onChange, onClose }: { stream: MediaStream | null; mirror: boolean; onChange: (patch: Partial<EffectsChoice>) => void; onClose: () => void }) {
  const { t } = useI18n();
  const s = useEffectsChoice();
  // The large picture starts from a still of the small one, so it isn't black for the moment its video takes to start.
  const [poster] = useState(() => frameOf(stream, 720));
  const preview = useRef<HTMLVideoElement | null>(null);
  const previewEl = useCallback(() => preview.current, []);
  const drawn = useFirstFrame(!!stream, previewEl);
  const [tab, setTab] = useState<Tab>(() => firstTab(s));
  const photos = useOwnPhotos();
  const [adding, setAdding] = useState(false);
  const [failed, setFailed] = useState(false);
  const strip = useRef<HTMLDivElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  // The segmenter (for backgrounds, studio light and Center me) is fetched as the tray opens, so the first one comes
  // quickly.
  useEffect(() => {
    void import("@/lib/video-effects").then((m) => m.loadSegmenter?.()).catch(() => {});
  }, []);
  // The picked look is scrolled into the middle of its strip when a tab opens, and again when it changes (a photo just
  // added lands at the end of what shows). The middle is also where the strip snaps, so the snap doesn't undo it.
  useEffect(() => {
    strip.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [tab]);
  const picked = tab === "filters" ? s.filter : `${s.background}:${s.customId ?? ""}`;
  useEffect(() => {
    strip.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [picked, photos.length]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  useEffect(() => {
    if (!failed) return;
    const id = setTimeout(() => setFailed(false), 5000);
    return () => clearTimeout(id);
  }, [failed]);

  // A picture from a file: made into a background (cropped to the frame's shape, at most 1280 by 720), kept on this
  // device, and put behind them.
  const addPhoto = async (file: File) => {
    setAdding(true);
    setFailed(false);
    try {
      const { preparePicture } = await import("@/lib/video-effects");
      const { picture, thumb } = await preparePicture(file);
      const id = await addOwnPhoto(picture, thumb);
      onChange({ background: "custom", customId: id });
    } catch {
      setFailed(true);
    } finally {
      setAdding(false);
    }
  };

  const removePhoto = (id: string) => {
    if (s.background === "custom" && s.customId === id) onChange({ background: "none" });
    void removeOwnPhoto(id).catch(() => {});
  };

  const any = hasAny(s);
  return (
    <div className="relative z-30 flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 items-center justify-center px-4 pt-[calc(max(10px,env(safe-area-inset-top))+64px)] pb-3">
        <div className="relative aspect-[3/4] h-full max-h-[min(56dvh,520px)] min-h-[180px] overflow-hidden rounded-[28px] bg-(--call-card) shadow-[0_24px_60px_-28px_rgb(0_0_0/0.9)] ring-1 ring-white/[0.08]">
          {poster && !drawn && (
            // eslint-disable-next-line @next/next/no-img-element -- a still drawn on this device, shown until the video draws
            <img src={poster} alt="" aria-hidden className={cn("absolute inset-0 size-full object-cover object-[50%_30%]", mirror && "-scale-x-100")} />
          )}
          {stream && (
            <StreamView stream={stream} muted mirror={mirror} fit="cover" elementRef={(el) => (preview.current = el)} className={cn("absolute inset-0 size-full", poster && !drawn && "opacity-0")} />
          )}
          <span className="absolute start-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-[12.5px] font-medium backdrop-blur-md">{t("calls.control.yourVideo")}</span>
        </div>
      </div>
      <div role="dialog" aria-label={t("calls.effects.title")} className="relative mx-auto mb-[max(12px,env(safe-area-inset-bottom))] w-[calc(100%-16px)] max-w-[560px] rounded-[26px] bg-(--call-island) pt-3 pb-3 shadow-[0_18px_44px_-18px_rgb(0_0_0/0.9)] ring-1 ring-white/[0.06] backdrop-blur-xl">
        <div className="flex items-center gap-2 px-3">
          <div role="tablist" aria-label={t("calls.effects.title")} className="flex min-w-0 flex-1 rounded-full bg-white/[0.08] p-1">
            {TABS.map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className={cn("relative h-8 min-w-0 flex-auto rounded-full px-2.5 text-[13.5px] font-semibold transition-colors duration-200", tab === k ? "text-(--call-stage)" : "text-(--call-dim) hover:text-white")}
              >
                {tab === k && <motion.span layoutId="effects-tab-light" aria-hidden className="absolute inset-0 rounded-full bg-white" transition={spring} />}
                <span className="relative block truncate">{t(TAB_KEY[k])}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            disabled={!any}
            title={t("calls.effects.reset")}
            aria-label={t("calls.effects.reset")}
            onClick={() => onChange(NONE)}
            className="grid size-10 shrink-0 place-items-center rounded-full bg-white/[0.1] text-white transition-[colors,opacity] hover:bg-white/[0.16] disabled:opacity-35"
          >
            <RotateCcw size={17} strokeWidth={2} aria-hidden />
          </button>
        </div>
        {/* One height for every tab, so the picture above doesn't jump when the tab changes. */}
        <div className="mt-3 flex h-[130px] flex-col justify-center">
          {tab === "appearance" ? (
            <div className="px-3">
              <div className="flex items-center gap-2.5 rounded-[18px] bg-white/[0.07] py-1.5 ps-3.5 pe-1.5">
                <Sparkles size={19} strokeWidth={2} className="shrink-0" aria-hidden />
                <span className="min-w-0 flex-1 truncate text-[14px] font-semibold">{t("calls.effects.touchUp")}</span>
                <div role="radiogroup" aria-label={t("calls.effects.touchUp")} className="flex shrink-0 rounded-full bg-white/[0.08] p-0.5">
                  {(["off", "subtle", "smooth"] as const).map((level) => (
                    <button
                      key={level}
                      type="button"
                      role="radio"
                      aria-checked={s.touchUp === level}
                      onClick={() => onChange({ touchUp: level })}
                      className={cn("relative h-7 rounded-full px-3 text-[13px] font-semibold transition-colors duration-200", s.touchUp === level ? "text-(--call-stage)" : "text-(--call-dim) hover:text-white")}
                    >
                      {s.touchUp === level && <motion.span layoutId="effects-touchup-light" aria-hidden className="absolute inset-0 rounded-full bg-white" transition={spring} />}
                      <span className="relative">{t(TOUCH_UP_KEY[level])}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                <Toggle icon={SunMedium} label={t("calls.effects.studioLight")} on={s.studioLight} onToggle={() => onChange({ studioLight: !s.studioLight })} />
                <Toggle icon={Lightbulb} label={t("calls.effects.lowLight")} on={s.lowLight} onToggle={() => onChange({ lowLight: !s.lowLight })} />
                <Toggle icon={ScanFace} label={t("calls.effects.framing")} on={s.framing} onToggle={() => onChange({ framing: !s.framing })} />
              </div>
            </div>
          ) : (
            <>
              <div ref={strip} role="radiogroup" aria-label={t(TAB_KEY[tab])} className="no-scrollbar flex snap-x scroll-px-3 gap-1.5 overflow-x-auto px-3 pt-1 pb-1">
                {tab === "filters" ? (
                  <>
                    <Choice label={t("calls.effects.none")} thumb={null} on={s.filter === "none"} onPick={() => onChange({ filter: "none" })} />
                    {FILTER_IDS.map((id) => (
                      <Choice key={id} label={t(FILTER_KEY[id])} thumb={filterThumb(id)} on={s.filter === id} onPick={() => onChange({ filter: id })} />
                    ))}
                  </>
                ) : (
                  <>
                    <Choice label={t("calls.effects.none")} thumb={null} on={s.background === "none"} onPick={() => onChange({ background: "none" })} />
                    {BLUR_IDS.map((id) => (
                      <Choice key={id} label={t(BACKGROUND_KEY[id])} thumb={backgroundThumb(id)} on={s.background === id} onPick={() => onChange({ background: id })} />
                    ))}
                    <div className="w-[74px] shrink-0 snap-center">
                      <button type="button" disabled={adding} onClick={() => picker.current?.click()} className="flex w-full flex-col items-center gap-1.5 focus-visible:outline-none disabled:opacity-60">
                        <span className={cn(RING, "border-[1.5px] border-dashed border-white/45 text-white active:scale-[0.96]", adding && "animate-pulse")}>
                          <ImagePlus size={22} strokeWidth={1.9} aria-hidden />
                        </span>
                        <span className="max-w-full truncate text-[11.5px] text-(--call-dim)">{t("calls.effects.bg.addPhoto")}</span>
                      </button>
                      <input
                        ref={picker}
                        type="file"
                        accept="image/*"
                        hidden
                        aria-label={t("calls.effects.bg.addPhoto")}
                        onChange={(e) => {
                          const file = e.currentTarget.files?.[0];
                          // Cleared, so picking the same file again still counts as a change.
                          e.currentTarget.value = "";
                          if (file) void addPhoto(file);
                        }}
                      />
                    </div>
                    {photos.map((p) => {
                      const on = s.background === "custom" && s.customId === p.id;
                      return (
                        <Choice key={p.id} label={t("calls.effects.bg.ownPhoto")} thumb={p.thumb} on={on} onPick={() => onChange({ background: "custom", customId: p.id })}>
                          {on && (
                            <button
                              type="button"
                              aria-label={t("calls.effects.bg.removePhoto")}
                              title={t("calls.effects.bg.removePhoto")}
                              onClick={() => removePhoto(p.id)}
                              className="absolute end-0.5 -top-0.5 grid size-6 place-items-center rounded-full bg-white text-(--call-stage) shadow-[0_2px_8px_rgb(0_0_0/0.5)] transition-transform active:scale-[0.92]"
                            >
                              <X size={14} strokeWidth={2.6} aria-hidden />
                            </button>
                          )}
                        </Choice>
                      );
                    })}
                    {SCENE_IDS.map((id) => (
                      <Choice key={id} label={t(BACKGROUND_KEY[id])} thumb={backgroundThumb(id)} on={s.background === id} onPick={() => onChange({ background: id })} />
                    ))}
                  </>
                )}
              </div>
              {failed && tab === "background" && (
                <p role="alert" className="mt-1 truncate px-4 text-center text-[12px] text-(--call-dim)">
                  {t("calls.effects.bg.photoFailed")}
                </p>
              )}
            </>
          )}
        </div>
        <div className="mt-2 flex justify-center px-3">
          <button type="button" onClick={onClose} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-6 text-[14.5px] font-semibold text-(--call-stage) transition-transform active:scale-[0.96] focus-light">
            <Check size={17} strokeWidth={2.6} aria-hidden />
            {t("common.done")}
          </button>
        </div>
      </div>
    </div>
  );
}

// The magic wand of the effects button.
export { WandSparkles as EffectsIcon } from "lucide-react";
