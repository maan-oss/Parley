"use client";

import type { ReactNode } from "react";
import * as motion from "motion/react-m";
import { MapPin } from "lucide-react";
import { cn } from "@/lib/cn";
import { Avatar } from "./ui";

// The drawn map a shared place shows, and its pin: in the bubble (messages.tsx) and in the sheet that shares a place
// (pickers.tsx). Kept apart from the message renderer, so a screen that only shares a place doesn't load every bubble.
// A steady random sequence from a number (mulberry32), so a place always gets the same drawing.
function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = a;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function seedOf(text: string) {
  let h = 2166136261;
  for (const ch of text) {
    h ^= ch.charCodeAt(0);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

// The drawing is a fixed 640 × 320 sheet centred on the map, never scaled, so a street is as wide in the sheet that
// shares a place as in the bubble that shows it, and the bubble shows the middle of what the sheet showed.
const MAP_W = 640;
const MAP_H = 320;

interface MapPlan {
  angle: number;
  xs: number[];
  ys: number[];
  avenue: { vertical: boolean; at: number };
  road: string;
  water: { kind: "river"; d: string } | { kind: "lake"; cx: number; cy: number; rx: number; ry: number; turn: number };
  parks: { x: number; y: number; w: number; h: number }[];
}

// Streets on a slightly turned grid with a corner at the middle (where the pin stands), one avenue, one road
// across, water near an edge, and a park or two, all picked from the seed.
function mapPlan(seed: number): MapPlan {
  const r = seeded(seed);
  const cx = MAP_W / 2;
  const cy = MAP_H / 2;
  const lines = (mid: number, reach: number) => {
    const out = [mid];
    for (let p = mid; p < mid + reach; ) out.push((p += 54 + r() * 34));
    for (let p = mid; p > mid - reach; ) out.push((p -= 54 + r() * 34));
    return out.sort((a, b) => a - b);
  };
  const xs = lines(cx, 460);
  const ys = lines(cy, 380);
  const vertical = r() < 0.5;
  const list = vertical ? xs : ys;
  const centre = list.indexOf(vertical ? cx : cy);
  const avenue = { vertical, at: list[centre + (r() < 0.5 ? -1 : 1) * (1 + Math.floor(r() * 2))] };
  const y0 = cy + (r() - 0.5) * 150;
  const y3 = cy + (r() - 0.5) * 150;
  const road = `M -40 ${y0.toFixed(1)} C ${(cx - 120).toFixed(1)} ${(y0 + (r() - 0.5) * 90).toFixed(1)}, ${(cx + 120).toFixed(1)} ${(y3 + (r() - 0.5) * 90).toFixed(1)}, ${MAP_W + 40} ${y3.toFixed(1)}`;
  const side = r() < 0.5 ? -1 : 1;
  let water: MapPlan["water"];
  if (r() < 0.55) {
    // A river along the top or the foot of what the bubble shows.
    const base = cy + side * (40 + r() * 14);
    const d = `M -40 ${(base + (r() - 0.5) * 24).toFixed(1)} C ${(cx - 140).toFixed(1)} ${(base + side * 22).toFixed(1)}, ${(cx + 60).toFixed(1)} ${(base - side * 20).toFixed(1)}, ${MAP_W + 40} ${(base + (r() - 0.5) * 24).toFixed(1)}`;
    water = { kind: "river", d };
  } else {
    water = { kind: "lake", cx: cx + (r() < 0.5 ? -1 : 1) * (96 + r() * 40), cy: cy + side * (48 + r() * 16), rx: 46 + r() * 26, ry: 24 + r() * 12, turn: (r() - 0.5) * 40 };
  }
  // A park fills a block or two near the middle, never one of the four around the pin.
  const ix = xs.indexOf(cx);
  const iy = ys.indexOf(cy);
  const parks: MapPlan["parks"] = [];
  for (let n = 0; n < 2; n++) {
    const i = ix + Math.floor(r() * 6) - 3;
    const j = iy + Math.floor(r() * 4) - 2;
    if ((i === ix || i === ix - 1) && (j === iy || j === iy - 1)) continue;
    if (i < 0 || j < 0 || i + 1 >= xs.length || j + 1 >= ys.length) continue;
    const wide = r() < 0.35 && i + 2 < xs.length;
    parks.push({ x: xs[i], y: ys[j], w: xs[wide ? i + 2 : i + 1] - xs[i], h: ys[j + 1] - ys[j] });
  }
  return { angle: (r() - 0.5) * 22, xs, ys, avenue, road, water, parks };
}

// A drawn map: streets, an avenue and a road, water and parks, the same drawing every time for the same `seed`.
// Without a Maps key (google-map.tsx has the real map), Parley doesn't load map tiles from anyone, so nothing about a
// location leaves the server until someone opens it in Maps. The middle of the map is the spot itself.
export function MapArt({ id, seed, dim = false, className, children }: { id: string; seed?: string; dim?: boolean; className?: string; children?: ReactNode }) {
  const key = seed ?? id;
  const plan = mapPlan(seedOf(key));
  const cx = MAP_W / 2;
  const cy = MAP_H / 2;
  const far = 520;
  const turn = `rotate(${plan.angle} ${cx} ${cy})`;
  return (
    <div
      className={cn(
        "relative isolate h-[132px] overflow-hidden rounded-[14px] bg-[#f1eee8] transition-[filter] duration-500 dark:bg-[#252320]",
        dim && "grayscale-[0.85]",
        className,
      )}
    >
      <motion.svg
        key={key}
        aria-hidden
        width={MAP_W}
        height={MAP_H}
        viewBox={`0 0 ${MAP_W} ${MAP_H}`}
        className="pointer-events-none absolute top-1/2 left-1/2 max-w-none -translate-x-1/2 -translate-y-1/2"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.35 }}
      >
        {/* Land first: the blocks between the streets, a shade deeper than the pavement around them, and the parks. */}
        <g transform={turn}>
          <g className="fill-[#e5e0d5] dark:fill-[#2c2925]">
            {plan.xs.slice(0, -1).flatMap((x, i) =>
              plan.ys.slice(0, -1).map((y, j) => <rect key={`b${i}-${j}`} x={x + 5} y={y + 5} width={plan.xs[i + 1] - x - 10} height={plan.ys[j + 1] - y - 10} rx={3} />),
            )}
          </g>
          {plan.parks.map((p, i) => (
            <rect key={i} x={p.x + 5} y={p.y + 5} width={Math.max(0, p.w - 10)} height={Math.max(0, p.h - 10)} rx={4} className="fill-[#cde4bf] dark:fill-[#27392c]" />
          ))}
        </g>
        {/* A river runs over the land, and the streets cross it on bridges. */}
        {plan.water.kind === "river" && (
          <>
            <path d={plan.water.d} fill="none" strokeWidth={32} strokeLinecap="round" className="stroke-[#d3e3ea] dark:stroke-[#22343f]" />
            <path d={plan.water.d} fill="none" strokeWidth={26} strokeLinecap="round" className="stroke-[#a9cde2] dark:stroke-[#1c3a4f]" />
          </>
        )}
        <g transform={turn}>
          <g strokeLinecap="butt" className="stroke-white dark:stroke-[#3a3631]" strokeWidth={6}>
            {plan.xs.map((x) => (
              <line key={`x${x}`} x1={x} y1={cy - far} x2={x} y2={cy + far} />
            ))}
            {plan.ys.map((y) => (
              <line key={`y${y}`} x1={cx - far} y1={y} x2={cx + far} y2={y} />
            ))}
          </g>
          {plan.avenue.at !== undefined && (
            <g>
              <line {...(plan.avenue.vertical ? { x1: plan.avenue.at, y1: cy - far, x2: plan.avenue.at, y2: cy + far } : { x1: cx - far, y1: plan.avenue.at, x2: cx + far, y2: plan.avenue.at })} strokeWidth={12} className="stroke-[#e2c47e] dark:stroke-[#4c4330]" />
              <line {...(plan.avenue.vertical ? { x1: plan.avenue.at, y1: cy - far, x2: plan.avenue.at, y2: cy + far } : { x1: cx - far, y1: plan.avenue.at, x2: cx + far, y2: plan.avenue.at })} strokeWidth={9} className="stroke-[#f7dc96] dark:stroke-[#6a5b38]" />
            </g>
          )}
        </g>
        {/* A lake has no streets through it. */}
        {plan.water.kind === "lake" && (
          <ellipse cx={plan.water.cx} cy={plan.water.cy} rx={plan.water.rx} ry={plan.water.ry} transform={`rotate(${plan.water.turn} ${plan.water.cx} ${plan.water.cy})`} className="fill-[#a9cde2] stroke-[#d3e3ea] dark:fill-[#1c3a4f] dark:stroke-[#22343f]" strokeWidth={5} />
        )}
        <path d={plan.road} fill="none" strokeWidth={11} strokeLinecap="round" className="stroke-[#d9d3c6] dark:stroke-[#2b2824]" />
        <path d={plan.road} fill="none" strokeWidth={8} strokeLinecap="round" className="stroke-white dark:stroke-[#45403a]" />
      </motion.svg>
      {/* A soft light over the drawing, so it reads as a surface rather than flat paper. */}
      <span aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_0%,rgb(255_255_255/0.18),transparent_60%)] dark:bg-[radial-gradient(120%_90%_at_50%_0%,rgb(255_255_255/0.04),transparent_60%)]" />
      {children}
    </div>
  );
}

// The seed for a pinned place: its point to about 10 m, so the sheet that sent it and the bubble draw the same map.
export function mapSeed(lat: number, lng: number) {
  return `${lat.toFixed(4)},${lng.toFixed(4)}`;
}

// The pin on a drawn map: brushed metal, its point on the middle of the map, with a small shadow under the point.
// `waiting` fades it while the place is still being found.
// Whose pin it is: their photo (or their initials on their colour) shows in it.
export interface PinPerson {
  name: string;
  hue: number;
  photo?: string;
}

// A map pin with someone's photo in it: a white disc with a point at its foot, the point on the spot. The same pin on the
// drawn map and, as a marker's content, on Google's (google-map.tsx).
export function PhotoPin({ who, size = 40, waiting = false }: { who: PinPerson; size?: number; waiting?: boolean }) {
  const ring = 3;
  const d = size + ring * 2;
  const h = d + 9;
  return (
    <span aria-hidden className={cn("relative block drop-shadow-[0_6px_10px_rgb(0_0_0/0.32)] transition-opacity duration-300", waiting && "opacity-60")} style={{ width: d, height: h }}>
      <svg width={d} height={h} viewBox={`0 0 ${d} ${h}`} className="absolute inset-0 text-white">
        <circle cx={d / 2} cy={d / 2} r={d / 2} fill="currentColor" />
        <path d={`M${d / 2 - 7} ${d - 5} L${d / 2} ${h - 1} L${d / 2 + 7} ${d - 5} Z`} fill="currentColor" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" />
      </svg>
      <span className="absolute" style={{ top: ring, left: ring }}>
        <Avatar name={who.name} hue={who.hue} photo={who.photo} size={size} />
      </span>
    </span>
  );
}

export function PinMark({ waiting = false, who, size = 40 }: { waiting?: boolean; who?: PinPerson | null; size?: number }) {
  return (
    <>
      <span aria-hidden className="absolute top-1/2 left-1/2 h-[7px] w-4 -translate-x-1/2 -translate-y-1/2 rounded-[50%] bg-black/30 blur-[1.5px]" />
      {who ? (
        // Their photo in the pin, its point on the spot.
        <span aria-hidden className="absolute left-1/2 -translate-x-1/2" style={{ top: `calc(50% - ${size + 15}px)` }}>
          <PhotoPin who={who} waiting={waiting} size={size} />
        </span>
      ) : (
        // One ordinary map pin, its point on the spot.
        <span aria-hidden className={cn("absolute left-1/2 -translate-x-1/2 transition-opacity duration-300", waiting && "opacity-55")} style={{ top: "calc(50% - 40px)" }}>
          <MapPin size={40} strokeWidth={1.9} className="fill-background text-foreground drop-shadow-[0_8px_10px_rgb(0_0_0/0.35)]" />
        </span>
      )}
    </>
  );
}
