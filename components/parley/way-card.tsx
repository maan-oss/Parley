"use client";

// Someone on their way, as one dark card (native/android ui/thread/WayCard.kt): the streets at night, a solid line to where they are
// going, their photo riding on it, how long they still need at the top, and their name with Live at the foot.
import "./x-motion.css";
import { useEffect, useRef, useState, type ReactNode } from "react";
import * as motion from "motion/react-m";
import { Car, Flag, Footprints } from "lucide-react";
import { cn } from "@/lib/cn";
import type { User } from "@/lib/types";
import type { LatLng } from "@/lib/google-maps";
import { lookAround, offsetOn } from "@/lib/map-look";
import { roughWay } from "@/lib/on-my-way";
import { useI18n } from "./i18n";
import { Avatar } from "./ui";
import { MapArt } from "./map-art";
import { StillMap } from "./map-still";
import { RollText } from "./roll-text";

const glide = { type: "tween", duration: 1.3, ease: [0.32, 0.72, 0, 1] } as const;

// The person on the map: a blue dot where they are, their photo standing over it.
function Rider({ user, running }: { user: User | undefined; running: boolean }) {
  return (
    <span className="absolute -translate-x-1/2 -translate-y-1/2" aria-hidden>
      <span className={cn("block size-[13px] rounded-full border-[2.5px] border-white shadow-[0_1px_5px_rgb(0_0_0/0.5)]", running ? "bg-[#1e96ff]" : "bg-[#8b8f98]")} />
      <span className="absolute bottom-[calc(100%+3px)] left-1/2 -translate-x-1/2 rounded-full bg-white p-[2.5px] shadow-[0_4px_12px_-2px_rgb(0_0_0/0.6)]">
        <Avatar name={user?.name ?? "?"} hue={user?.hue ?? 0} photo={user?.photo} size={32} />
      </span>
    </span>
  );
}

export function WayCard({ id, from, to, user, running = true, fresh = false, chip, name, live, line, stamp, action, className }: {
  id: string;
  from: LatLng | null;
  to: LatLng | null;
  user: User | undefined;
  running?: boolean;
  // Just shown for the first time: the line draws itself to the flag.
  fresh?: boolean;
  chip?: ReactNode;
  name: string;
  // Beside the name: Live, with its dot, or a plain word.
  live?: { dot: boolean; text: string } | null;
  line?: ReactNode;
  stamp?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const see = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    see();
    const eye = new ResizeObserver(see);
    eye.observe(el);
    return () => eye.disconnect();
  }, []);
  const w = box.w || 262;
  const h = box.h || 186;
  // The photo stands over its dot and the words lie over the foot, so what has to be seen keeps to the middle.
  // With neither place known (a new position still being opened), the last look stays.
  const spot = from ?? to;
  const next = from && to ? lookAround([from, to], w - 92, h - 112, 15.6, 6) : spot ? lookAround([spot], w, h, 15.2, 2) : null;
  const [kept, setKept] = useState(next);
  if (next && (next.lat !== kept?.lat || next.lng !== kept.lng || next.zoom !== kept.zoom)) setKept(next);
  const look = next ?? kept;
  const at = (p: LatLng) => {
    const o = look ? offsetOn(look, p) : { x: 0, y: 0 };
    return { x: o.x + w / 2, y: o.y + h / 2 };
  };
  const a = from ? at(from) : null;
  const b = to ? at(to) : null;
  return (
    <div className={cn("way-card dark relative isolate h-[186px] w-full overflow-hidden bg-[#1c1e22] text-white", className)} data-way-card={running ? "live" : "over"}>
      <MapArt id={id} dim={!running} className="absolute! inset-0 h-full! rounded-none">
        <div ref={ref} className="absolute inset-0">
          {box.w > 0 && look && <StillMap look={look} dim={!running} night />}
        </div>
      </MapArt>
      <span aria-hidden className="absolute inset-0 bg-[#2757a8]/18 mix-blend-screen" />
      {a && b && running && (
        <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible" strokeLinecap="round" fill="none">
          <motion.line initial={false} animate={{ x1: a.x, y1: a.y, x2: b.x, y2: b.y }} transition={glide} stroke="rgb(6 20 48 / 0.55)" strokeWidth={8} pathLength={100} className={fresh ? "way-line" : undefined} />
          <motion.line initial={false} animate={{ x1: a.x, y1: a.y, x2: b.x, y2: b.y }} transition={glide} stroke="#1e96ff" strokeWidth={4.5} pathLength={100} className={fresh ? "way-line" : undefined} data-way-line />
        </svg>
      )}
      {b && (
        <motion.span aria-hidden className="absolute top-0 left-0" initial={false} animate={{ x: b.x, y: b.y }} transition={glide}>
          <span className={cn("absolute grid size-[22px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white shadow-[0_2px_8px_rgb(0_0_0/0.5)]", running ? "bg-[#e5304a]" : "bg-[#6d7078]", fresh && "way-pop")}>
            <Flag size={10} strokeWidth={2.6} className="fill-current" />
          </span>
        </motion.span>
      )}
      {a && (
        <motion.span className="absolute top-0 left-0" initial={false} animate={{ x: a.x, y: a.y }} transition={glide}>
          <Rider user={user} running={running} />
        </motion.span>
      )}
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-[92px] bg-linear-to-t from-black/92 via-black/60 to-transparent" />
      {chip}
      {action}
      <div className="absolute inset-x-0 bottom-0 px-3 pb-2.5">
        <p className="flex items-center gap-1.5 text-[15px] leading-[20px] font-semibold">
          <span dir="auto" className="min-w-0 truncate">{name}</span>
          {live && (
            <span className={cn("flex shrink-0 items-center gap-1 text-[12.5px] font-medium", live.dot ? "text-[#4be07a]" : "text-white/65")}>
              {live.dot && <span aria-hidden className="way-live size-[6px] rounded-full bg-[#4be07a]" />}
              {live.text}
            </span>
          )}
        </p>
        <div className="flex items-end gap-2">
          <p dir="auto" suppressHydrationWarning className="min-w-0 flex-1 truncate text-start text-[12.5px] leading-[17px] text-white/72">{line}</p>
          <span className="card-stamp shrink-0">{stamp}</span>
        </div>
      </div>
    </div>
  );
}

// How long someone sharing their way still needs: a rough guess from the distance at first, then from how fast they have really come
// closer since this page began watching.
const seen = new Map<string, { at: number; left: number; lastAt: number; last: number }>();
export function EtaChip({ id, left, at }: { id: string; left: number; at?: number }) {
  const { locale } = useI18n();
  let { minutes, car } = roughWay(left);
  let rough = true;
  if (at !== undefined) {
    let s = seen.get(id);
    if (!s) seen.set(id, (s = { at, left, lastAt: at, last: left }));
    if (at >= s.lastAt) {
      s.lastAt = at;
      s.last = left;
    }
    const took = (s.lastAt - s.at) / 1000;
    const gone = s.left - s.last;
    if (took >= 45 && gone >= 60) {
      const real = Math.ceil(s.last / (gone / took) / 60);
      if (real >= 1 && real <= 600) {
        minutes = real;
        car = gone / took > 3.5;
        rough = false;
      }
    }
  }
  const Mark = car ? Car : Footprints;
  const unit = minutes < 90 ? new Intl.NumberFormat(locale, { style: "unit", unit: "minute", unitDisplay: "short" }).format(minutes) : new Intl.NumberFormat(locale, { style: "unit", unit: "hour", unitDisplay: "short", maximumFractionDigits: 1 }).format(minutes / 60);
  return (
    <span className="absolute start-2.5 top-2.5 z-[2] flex h-[27px] items-center gap-[6px] rounded-full bg-black/62 px-[10px] text-[12.5px] font-semibold text-white" data-eta={minutes} data-eta-rough={rough ? "" : undefined}>
      <Mark size={14} strokeWidth={2.1} aria-hidden />
      <RollText text={rough ? `~${unit}` : unit} />
    </span>
  );
}
