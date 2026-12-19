"use client";

import { useEffect, useRef, useState } from "react";
import { lazyPart } from "./lazy";
import { findWallpaper } from "@/lib/look";
import type { Key } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { Mic, Phone } from "lucide-react";
import { livingSceneOf } from "./living-scene";
import { useT } from "./i18n";
import { usePrefersReducedMotion } from "./ui";

const LivingWallpaper = lazyPart(() => import("./living-wallpaper").then((m) => m.LivingWallpaper));
const LivingStill = lazyPart(() => import("./living-wallpaper").then((m) => m.LivingStill));

// What Plus is, shown before it's bought, as WhatsApp shows its Plus: one piece of artwork at the top (a phone with a chat on
// it going through the looks Plus has, one after another: its wallpaper, its colours, its header, its bubbles), the list of
// what Plus gives under it, and each of those opening a drawer with that one thing shown on the phone (PerkPreview).
// Words in the chats are drawn as bars, so the artwork reads the same in every language. Only what is on the screen moves.

export type Look = { id: string; name: Key; colour: string; wallpaper: string; head: "portrait" | "classic"; bubble: string; moving?: boolean };
export const LOOKS: Look[] = [
  { id: "dawn", name: "settings.plus.wallpaper.dawn", colour: "ink", wallpaper: "plus-dawn", head: "portrait", bubble: "plain" },
  { id: "tide", name: "settings.plus.colour.tide", colour: "tide", wallpaper: "plus-lagoon", head: "classic", bubble: "glass" },
  { id: "ember", name: "settings.plus.colour.ember", colour: "ember", wallpaper: "plus-ember", head: "portrait", bubble: "pop" },
  { id: "fern", name: "settings.plus.colour.fern", colour: "fern", wallpaper: "plus-moss", head: "portrait", bubble: "soft", moving: true },
  { id: "dusk", name: "settings.plus.colour.dusk", colour: "dusk", wallpaper: "plus-nocturne", head: "classic", bubble: "glass" },
  { id: "rose", name: "settings.plus.colour.rose", colour: "rose", wallpaper: "plus-blossom", head: "portrait", bubble: "pill" },
];
const COLOURS = ["ink", "tide", "ember", "fern", "dusk", "rose"];
export const BUBBLE_STYLES = ["plain", "soft", "glass", "pill", "sticker", "pop"] as const;

// The chat on the phone: who sent each line (true: you), and how long it is, as a share of the room.
// The chat in the phone: real lines, received and sent in turn (the app's own sample lines, without their emoji).
const LINES: [boolean, Key][] = [
  [false, "settings.appearance.previewIn"],
  [true, "settings.appearance.previewOut"],
  [false, "settings.plus.previewIn"],
  [true, "settings.plus.previewOut"],
];
// The person the phone is talking to. A name, not a word to translate.
const PREVIEW_NAME = "Maya Chen";
const plain = (s: string) => s.replace(/\p{Extended_Pictographic}\uFE0F?/gu, "").trim();
const LOOP_S = 7.2;
const CSS = `
.pls[data-on] .pls-msg{animation:pls-msg ${LOOP_S}s cubic-bezier(.2,.8,.2,1) infinite both}
.pls:not([data-on]) .pls-msg{opacity:1}
.pls[data-on] .pls-face{animation:pls-face 7s ease-in-out infinite alternate}
.pls[data-on] .pls-ring{animation:pls-ring 2.6s ease-in-out infinite}
.pls[data-on] .pls-dots i{animation:pls-dot 1.1s ease-in-out infinite}
.pls[data-on] .pls-dots{animation:pls-typing ${LOOP_S}s linear infinite both}
.pls:not([data-on]) .pls-dots{opacity:0}
.pls .pls-layer[data-fresh]{animation:pls-in .9s ease both}
.pls [data-bubble-face]{transition:background-color .8s ease,box-shadow .8s ease,border-radius .5s ease}
@keyframes pls-msg{0%{opacity:0;transform:translateY(10px) scale(.94)}6%{opacity:1;transform:none}86%{opacity:1;transform:none}94%,100%{opacity:0;transform:translateY(-4px)}}
@keyframes pls-face{0%{background-position:0% 30%;transform:scale(1.08)}100%{background-position:100% 70%;transform:scale(1.24)}}
@keyframes pls-ring{0%,100%{box-shadow:0 0 0 2.5px var(--metal-mid),0 0 0 0 color-mix(in oklab,var(--metal-mid) 45%,transparent)}50%{box-shadow:0 0 0 2.5px var(--metal-mid),0 0 0 8px color-mix(in oklab,var(--metal-mid) 0%,transparent)}}
@keyframes pls-in{from{opacity:0}to{opacity:1}}
@keyframes pls-dot{0%,100%{opacity:.35;transform:translateY(0)}50%{opacity:1;transform:translateY(-2px)}}
@keyframes pls-typing{0%,40%{opacity:0}43%,52%{opacity:1}55%,100%{opacity:0}}
html[data-reduce-motion="true"] .pls *{animation:none!important}
@media (prefers-reduced-motion: reduce){.pls *{animation:none!important}}
`;

// Whether `ref` is mostly on the screen.
export function useInView<T extends Element>(ratio = 0.5) {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setOn(e.intersectionRatio >= ratio), { threshold: [0, ratio, 1] });
    io.observe(el);
    return () => io.disconnect();
  }, [ratio]);
  return [ref, on] as const;
}

// One after another, every `ms`, while `on`.
export function useCycle(count: number, ms: number, on: boolean): number {
  const [at, setAt] = useState(0);
  useEffect(() => {
    if (!on || count < 2) return;
    const id = window.setInterval(() => setAt((i) => (i + 1) % count), ms);
    return () => window.clearInterval(id);
  }, [count, ms, on]);
  return at;
}

const PHOTO = "radial-gradient(circle at 35% 30%, #ffe2b8 0 18%, transparent 19%), radial-gradient(circle at 50% 95%, #3b5a3a 0 42%, transparent 43%), linear-gradient(160deg, #9cc58a, #4f7d4a 55%, #213a22)";
// Maya without a photo: her initials on her colour, as the app draws anyone without one.
const PLAIN_PHOTO = "linear-gradient(150deg, #e7a3d6, #a8479a)";

// A phone with a chat on it, in a look: its wallpaper (living, while it moves), the look's colours on the bubbles and the
// header, its header (the portrait one or the bar), its bubble style, and a picture that moves where the look has one.
// A change of wallpaper fades from the last one.
export function LookPhone({ look, on, big = false }: { look: Look; on: boolean; big?: boolean }) {
  const reduce = usePrefersReducedMotion();
  const moving = on && !reduce;
  const [walls, setWalls] = useState<string[]>([look.wallpaper]);
  if (walls[walls.length - 1] !== look.wallpaper) setWalls((w) => [...w.slice(-1), look.wallpaper]);
  const avatar = big ? 64 : 52;
  const t = useT();
  return (
    <div className={cn("pls relative shrink-0 rounded-[38px] bg-[#16151a] p-[6px] shadow-[0_30px_60px_-28px_rgb(20_16_40/0.55),0_0_0_1px_rgb(255_255_255/0.06)_inset]", big ? "w-[224px]" : "w-[204px]")} data-on={moving ? "" : undefined} data-plus-theme={look.colour} aria-hidden>
      <style>{CSS}</style>
      <div className={cn("relative overflow-hidden rounded-[32px]", big ? "h-[430px]" : "h-[392px]")} data-chat-bubble={look.bubble}>
        {walls.map((id, i) => {
          const wall = findWallpaper(id);
          const scene = livingSceneOf(id);
          const top = i === walls.length - 1;
          return (
            <div key={id} className="pls-layer absolute inset-0" data-fresh={top && walls.length > 1 ? "" : undefined} style={{ background: wall?.css }}>
              {scene && (moving && top ? <LivingWallpaper scene={scene} still={false} className="absolute inset-0" /> : <LivingStill id={id} className="absolute inset-0 size-full object-cover" />)}
            </div>
          );
        })}
        {/* The phone's own top: the time and the island. */}
        <div className="absolute inset-x-0 top-0 flex h-7 items-center justify-between px-5 text-[10px] font-semibold text-foreground/75 tabular-nums">
          <span className="w-7">9:41</span>
          <span className="h-[14px] w-16 rounded-full bg-[#16151a]" />
          {/* The battery. */}
          <span className="flex w-7 items-center justify-end gap-[1px]">
            <span className="relative h-[8px] w-[15px] rounded-[2.5px] border border-current p-[1px]">
              <span className="block h-full w-[70%] rounded-[1px] bg-current" />
            </span>
            <span className="h-[3px] w-[1.5px] rounded-r-full bg-current" />
          </span>
        </div>
        {look.head === "portrait" ? (
          <div className="absolute inset-x-0 top-9 flex flex-col items-center">
            <span className="pls-ring relative grid place-items-center overflow-hidden rounded-full shadow-[0_0_0_2.5px_var(--metal-mid)] transition-[box-shadow] duration-700" style={{ width: avatar, height: avatar }}>
              <span className={cn("absolute inset-[-6px] rounded-full", look.moving && "pls-face")} style={{ backgroundImage: look.moving ? PHOTO : PLAIN_PHOTO, backgroundSize: "160% 160%" }} />
              {!look.moving && <span className="relative text-[18px] font-semibold text-white">MC</span>}
            </span>
            <span className="mt-2 flex flex-col items-center rounded-[10px] bg-(--field) px-3 pt-[5px] pb-[5px] leading-none shadow-[0_2px_8px_-4px_rgb(0_0_0/0.5)]">
              <span className="text-[11px] font-semibold text-foreground">{PREVIEW_NAME}</span>
              <span className="mt-[3px] text-[9px] font-medium text-(--fresh)">{t("common.presence.online")}</span>
            </span>
          </div>
        ) : (
          <div className="absolute inset-x-2 top-8 flex h-12 items-center gap-2 rounded-[16px] bg-(--surface)/85 px-3 shadow-[0_1px_0_var(--glass-line)] backdrop-blur-md">
            <span className="grid size-7 shrink-0 place-items-center overflow-hidden rounded-full text-[10px] font-semibold text-white" style={{ backgroundImage: look.moving ? PHOTO : PLAIN_PHOTO, backgroundSize: "160% 160%" }}>
              {!look.moving && "MC"}
            </span>
            <span className="flex min-w-0 flex-col leading-none">
              <span className="truncate text-[11px] font-semibold text-foreground">{PREVIEW_NAME}</span>
              <span className="mt-[3px] text-[9px] text-muted-foreground">{t("common.presence.online")}</span>
            </span>
            <span className="metal ms-auto grid h-6 w-10 place-items-center rounded-full transition-[background] duration-700">
              <Phone size={11} strokeWidth={2.4} aria-hidden />
            </span>
          </div>
        )}
        {/* The chat: lines come in one after another, rest, and go, over and over. */}
        <div className="absolute inset-x-3 bottom-16 flex flex-col gap-1.5">
          {LINES.map(([mine, line], i) => (
            <span
              key={i}
              data-bubble-face
              data-mine={mine ? "" : undefined}
              className={cn(
                "pls-msg flex max-w-[82%] items-center px-2.5 py-[6px] text-[10.5px] leading-[1.25] [backdrop-filter:var(--bubble-backdrop)]",
                mine
                  ? "self-end rounded-(--bubble-radius) rounded-ee-(--bubble-corner) bg-(--bubble-out) [box-shadow:var(--bubble-out-shadow)]"
                  : "self-start rounded-(--bubble-radius) rounded-es-(--bubble-corner) bg-(--bubble-in) [box-shadow:var(--bubble-in-shadow)]",
              )}
              style={{ animationDelay: `${0.25 + i * 0.75}s`, color: mine ? "var(--bubble-out-text)" : undefined }}
            >
              <span className="line-clamp-2 min-w-0">{plain(t(line))}</span>
            </span>
          ))}
          <span className="pls-dots flex h-6 w-11 items-center justify-center gap-[3px] self-start rounded-full bg-(--bubble-in)" style={{ animationDelay: "0.25s" }}>
            {[0, 1, 2].map((d) => (
              <i key={d} className="block size-[5px] rounded-full bg-black/35" style={{ animationDelay: `${d * 0.15}s` }} />
            ))}
          </span>
        </div>
        {/* The message bar. */}
        <div className="absolute inset-x-3 bottom-4 flex items-center gap-2">
          <span className="flex h-9 flex-1 items-center rounded-full bg-(--field) px-3.5 text-[11px] text-muted-foreground shadow-[0_2px_8px_-4px_rgb(0_0_0/0.4)]">{t("thread.composer.placeholder")}</span>
          <span className="metal grid size-9 shrink-0 place-items-center rounded-full transition-[background] duration-700">
            <Mic size={14} strokeWidth={2.2} aria-hidden />
          </span>
        </div>
      </div>
    </div>
  );
}

// The top of the Plus page before it's bought: the phone going through the looks, on a glow of the look's own colour, its
// name under it.
export function PlusHero() {
  const t = useT();
  const reduce = usePrefersReducedMotion();
  const [ref, on] = useInView<HTMLDivElement>(0.4);
  const at = useCycle(LOOKS.length, 3600, on && !reduce);
  const look = LOOKS[at];
  return (
    <div ref={ref} className="relative -mx-4 flex flex-col items-center overflow-hidden px-4 pt-2 pb-5 md:-mx-5" data-plus-hero>
      <div aria-hidden data-plus-theme={look.colour} className="pointer-events-none absolute inset-x-0 top-6 h-[340px] bg-[radial-gradient(60%_55%_at_50%_45%,color-mix(in_oklab,var(--metal-mid)_34%,transparent),transparent_70%)] transition-[background] duration-1000" />
      <LookPhone look={look} on={on} />
      <div className="relative mt-4 flex items-center gap-1.5" aria-hidden>
        {LOOKS.map((l, i) => (
          <span key={l.id} className={cn("h-1.5 rounded-full bg-foreground transition-all duration-500", i === at ? "w-5 opacity-80" : "w-1.5 opacity-20")} />
        ))}
      </div>
      <p className="relative mt-2 h-5 text-[13.5px] font-medium text-muted-foreground" aria-live="off">
        {t(look.name)}
      </p>
    </div>
  );
}

// One thing Plus gives, shown on the phone in its drawer: each one turning through its own choices.
export type PhonePerk = "looks" | "wallpapers" | "colours" | "icon" | "portrait" | "moving" | "bubbles";
export function PerkPreview({ perk }: { perk: PhonePerk }) {
  const reduce = usePrefersReducedMotion();
  const [ref, on] = useInView<HTMLDivElement>(0.4);
  const count = perk === "looks" ? LOOKS.length : perk === "wallpapers" ? LOOKS.length : perk === "colours" ? COLOURS.length : perk === "bubbles" ? BUBBLE_STYLES.length : perk === "icon" ? 6 : 1;
  const at = useCycle(count, perk === "bubbles" ? 2200 : 3000, on && !reduce);
  if (perk === "icon") {
    const ids = ["default", "tide", "ember", "fern", "dusk", "rose"];
    return (
      <div ref={ref} className="grid grid-cols-3 gap-4 py-6" aria-hidden>
        {ids.map((id, i) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={id} src={id === "default" ? "/icon.svg" : `/plus-icons/${id}.svg`} alt="" className={cn("size-20 rounded-[22px] transition-[transform,box-shadow] duration-500", i === at ? "scale-110 shadow-[0_14px_30px_-12px_rgb(0_0_0/0.45)]" : "scale-95 opacity-80")} />
        ))}
      </div>
    );
  }
  const base = LOOKS[0];
  const look: Look =
    perk === "looks"
      ? LOOKS[at]
      : perk === "wallpapers"
        ? { ...base, wallpaper: LOOKS[at].wallpaper, head: "classic" }
        : perk === "colours"
          ? { ...base, colour: COLOURS[at], head: "classic" }
          : perk === "bubbles"
            ? { ...LOOKS[2], bubble: BUBBLE_STYLES[at], head: "classic" }
            : perk === "moving"
              ? { ...LOOKS[3], head: "portrait", moving: true }
              : { ...LOOKS[2], head: "portrait" };
  return (
    <div ref={ref} className="flex justify-center py-2">
      <LookPhone look={look} on={on} big />
    </div>
  );
}
