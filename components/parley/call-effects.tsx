"use client";

import { useEffect, useRef, useState } from "react";
import { Ban, Check, Lightbulb, RotateCcw, Sparkles } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Key } from "@/lib/i18n";
import type { BackgroundId, EffectId, EffectsSettings, FilterId } from "@/lib/video-effects";
import { useI18n } from "./i18n";
import { StreamView } from "./call-screen";
import { BACKGROUND_IDS, EFFECT_IDS, FILTER_IDS, NONE, backgroundThumb, effectThumb, filterThumb, hasAny, useEffectsChoice } from "./camera-effects";

// The tray that picks a video call's effects (camera-effects.ts keeps the choice and puts it on the camera).

const FILTER_KEY: Record<Exclude<FilterId, "none">, Key> = {
  warm: "calls.effects.filter.warm",
  cool: "calls.effects.filter.cool",
  bw: "calls.effects.filter.bw",
  lightLeak: "calls.effects.filter.lightLeak",
  dreamy: "calls.effects.filter.dreamy",
  prism: "calls.effects.filter.prism",
  fisheye: "calls.effects.filter.fisheye",
  vintageTv: "calls.effects.filter.vintageTv",
  frostedGlass: "calls.effects.filter.frostedGlass",
  duoTone: "calls.effects.filter.duoTone",
};

const BACKGROUND_KEY: Record<Exclude<BackgroundId, "none">, Key> = {
  blur: "calls.effects.bg.blur",
  livingRoom: "calls.effects.bg.livingRoom",
  office: "calls.effects.bg.office",
  cafe: "calls.effects.bg.cafe",
  pebbles: "calls.effects.bg.pebbles",
  foodie: "calls.effects.bg.foodie",
  beach: "calls.effects.bg.beach",
  sunset: "calls.effects.bg.sunset",
  celebration: "calls.effects.bg.celebration",
  forest: "calls.effects.bg.forest",
  mountains: "calls.effects.bg.mountains",
};

const EFFECT_KEY: Record<Exclude<EffectId, "none">, Key> = {
  puppy: "calls.effects.fx.puppy",
  cat: "calls.effects.fx.cat",
  sunglasses: "calls.effects.fx.sunglasses",
  crown: "calls.effects.fx.crown",
  hearts: "calls.effects.fx.hearts",
  tears: "calls.effects.fx.tears",
  underwater: "calls.effects.fx.underwater",
  karaoke: "calls.effects.fx.karaoke",
  sunnyDay: "calls.effects.fx.sunnyDay",
  confetti: "calls.effects.fx.confetti",
};

type Tab = "filters" | "backgrounds" | "effects";
const TAB_KEY: Record<Tab, Key> = { filters: "calls.effects.filters", backgrounds: "calls.effects.backgrounds", effects: "calls.effects.tab.effects" };

// One look in the strip: a round picture with its name under it, ringed white once picked.
function Choice({ label, thumb, on, onPick }: { label: string; thumb: string | null; on: boolean; onPick: () => void }) {
  return (
    <button type="button" role="radio" aria-checked={on} onClick={onPick} className="flex w-[74px] shrink-0 snap-center flex-col items-center gap-1.5 focus-visible:outline-none">
      <span className={cn("grid size-[58px] place-items-center overflow-hidden rounded-full bg-white/[0.1] ring-offset-2 ring-offset-(--call-island) transition-[box-shadow,transform] duration-200 active:scale-95", on ? "ring-[2.5px] ring-white" : "ring-0")}>
        {thumb ? (
          // The thumbnails are tiny local files; the image component would add nothing here.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb} alt="" className="size-full object-cover" draggable={false} />
        ) : (
          <Ban size={22} strokeWidth={1.8} className="text-(--call-dim)" aria-hidden />
        )}
      </span>
      <span className={cn("max-w-full truncate text-[11.5px]", on ? "font-semibold text-white" : "text-(--call-dim)")}>{label}</span>
    </button>
  );
}

// The effects tray, as WhatsApp's: the person's own picture large above it, so they see the look as the others will;
// then Filters, Backgrounds and Effects (things on the face, or round it), each a strip of looks with None first; Low light
// and Touch up as switches on the top; and "Remove all effects". It takes the place of the call's controls while it's
// open, and Done closes it.
export function EffectsTray({ stream, mirror, onChange, onClose }: { stream: MediaStream | null; mirror: boolean; onChange: (patch: Partial<EffectsSettings>) => void; onClose: () => void }) {
  const { t } = useI18n();
  const s = useEffectsChoice();
  const [tab, setTab] = useState<Tab>(s.effect !== "none" ? "effects" : s.background !== "none" && s.filter === "none" ? "backgrounds" : "filters");
  const strip = useRef<HTMLDivElement>(null);
  // The segmenter (for backgrounds) is fetched as the tray opens, so the first background comes quickly.
  useEffect(() => {
    void import("@/lib/video-effects").then((m) => m.loadSegmenter?.()).catch(() => {});
  }, []);
  // The face tracker (for the effects on a face) is fetched once the Effects strip is shown.
  useEffect(() => {
    if (tab === "effects") void import("@/lib/video-effects").then((m) => m.loadFaceTracker?.()).catch(() => {});
  }, [tab]);
  // The picked look is scrolled into the middle of its strip.
  useEffect(() => {
    strip.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [tab]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const any = hasAny(s);
  return (
    <div className="relative z-30 flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 items-center justify-center px-4 pt-[calc(max(10px,env(safe-area-inset-top))+64px)] pb-3">
        <div className="relative aspect-[3/4] h-full max-h-[min(56dvh,520px)] min-h-[180px] overflow-hidden rounded-[28px] bg-(--call-card) shadow-[0_24px_60px_-28px_rgb(0_0_0/0.9)] ring-1 ring-white/[0.08]">
          {stream && <StreamView stream={stream} muted mirror={mirror} fit="cover" className="absolute inset-0 size-full" />}
          <span className="absolute start-3 top-3 rounded-full bg-black/45 px-2.5 py-1 text-[12.5px] font-medium backdrop-blur-md">{t("calls.control.yourVideo")}</span>
        </div>
      </div>
      <div role="dialog" aria-label={t("calls.effects.title")} className="relative mx-auto mb-[max(12px,env(safe-area-inset-bottom))] w-[calc(100%-16px)] max-w-[560px] rounded-[26px] bg-(--call-island) pt-3 pb-3 shadow-[0_18px_44px_-18px_rgb(0_0_0/0.9)] ring-1 ring-white/[0.06] backdrop-blur-xl">
        <div className="flex items-center gap-2 px-3">
          <div role="tablist" aria-label={t("calls.effects.title")} className="flex rounded-full bg-white/[0.08] p-1">
            {(["filters", "backgrounds", "effects"] as const).map((k) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={tab === k}
                onClick={() => setTab(k)}
                className={cn("h-8 rounded-full px-3.5 text-[13.5px] font-semibold transition-colors", tab === k ? "bg-white text-(--call-stage)" : "text-(--call-dim) hover:text-white")}
              >
                {t(TAB_KEY[k])}
              </button>
            ))}
          </div>
          <span className="flex-1" />
          <button
            type="button"
            aria-pressed={s.lowLight}
            title={t("calls.effects.lowLight")}
            aria-label={t("calls.effects.lowLight")}
            onClick={() => onChange({ lowLight: !s.lowLight })}
            className={cn("grid size-9 place-items-center rounded-full transition-colors", s.lowLight ? "bg-white text-(--call-stage)" : "bg-white/[0.1] text-white hover:bg-white/[0.16]")}
          >
            <Lightbulb size={18} strokeWidth={2} aria-hidden />
          </button>
          <button
            type="button"
            aria-pressed={s.touchUp}
            title={t("calls.effects.touchUp")}
            aria-label={t("calls.effects.touchUp")}
            onClick={() => onChange({ touchUp: !s.touchUp })}
            className={cn("grid size-9 place-items-center rounded-full transition-colors", s.touchUp ? "bg-white text-(--call-stage)" : "bg-white/[0.1] text-white hover:bg-white/[0.16]")}
          >
            <Sparkles size={18} strokeWidth={2} aria-hidden />
          </button>
          <button
            type="button"
            disabled={!any}
            title={t("calls.effects.reset")}
            aria-label={t("calls.effects.reset")}
            onClick={() => onChange(NONE)}
            className="grid size-9 place-items-center rounded-full bg-white/[0.1] text-white transition-[colors,opacity] hover:bg-white/[0.16] disabled:opacity-35"
          >
            <RotateCcw size={17} strokeWidth={2} aria-hidden />
          </button>
        </div>
        <div
          ref={strip}
          role="radiogroup"
          aria-label={t(TAB_KEY[tab])}
          className="no-scrollbar mt-3 flex snap-x gap-1.5 overflow-x-auto px-3 pb-1"
        >
          {tab === "filters" ? (
            <>
              <Choice label={t("calls.effects.none")} thumb={null} on={s.filter === "none"} onPick={() => onChange({ filter: "none" })} />
              {FILTER_IDS.map((id) => (
                <Choice key={id} label={t(FILTER_KEY[id])} thumb={filterThumb(id)} on={s.filter === id} onPick={() => onChange({ filter: id })} />
              ))}
            </>
          ) : tab === "backgrounds" ? (
            <>
              <Choice label={t("calls.effects.none")} thumb={null} on={s.background === "none"} onPick={() => onChange({ background: "none" })} />
              {BACKGROUND_IDS.map((id) => (
                <Choice key={id} label={t(BACKGROUND_KEY[id])} thumb={backgroundThumb(id)} on={s.background === id} onPick={() => onChange({ background: id })} />
              ))}
            </>
          ) : (
            <>
              <Choice label={t("calls.effects.none")} thumb={null} on={s.effect === "none"} onPick={() => onChange({ effect: "none" })} />
              {EFFECT_IDS.map((id) => (
                <Choice key={id} label={t(EFFECT_KEY[id])} thumb={effectThumb(id)} on={s.effect === id} onPick={() => onChange({ effect: id })} />
              ))}
            </>
          )}
        </div>
        <div className="mt-2 flex justify-center px-3">
          <button type="button" onClick={onClose} className="inline-flex h-10 items-center gap-1.5 rounded-full bg-white px-6 text-[14.5px] font-semibold text-(--call-stage) transition-transform active:scale-[0.97] focus-light">
            <Check size={17} strokeWidth={2.6} aria-hidden />
            {t("common.done")}
          </button>
        </div>
      </div>
    </div>
  );
}

// The magic wand of WhatsApp's effects chip.
export { WandSparkles as EffectsIcon } from "lucide-react";
