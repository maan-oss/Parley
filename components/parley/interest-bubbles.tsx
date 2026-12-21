"use client";

// Interests as a field of bubbles ("what's your jam?"): each a round with its picture and name, packed together; picking one
// swells it into its own colour and nudges the others aside, as soap bubbles make room. The packing is worked out here, a few
// dozen rounds of pushing overlapping circles apart while gravity draws them to the middle, and each bubble springs to its
// place, so a pick ripples outwards rather than jumping.

import { useEffect, useMemo, useRef, useState } from "react";
import * as motion from "motion/react-m";
import {
  Baby,
  BookOpen,
  Bike,
  Brain,
  Briefcase,
  CakeSlice,
  Camera,
  Car,
  ChefHat,
  CircleDot,
  Clapperboard,
  CodeXml,
  Coffee,
  Crown,
  Disc,
  Drama,
  Dumbbell,
  Feather,
  Flower,
  Flower2,
  Footprints,
  Gamepad2,
  Guitar,
  HandFist,
  HandHeart,
  Hammer,
  HeartHandshake,
  Landmark,
  Languages,
  Laugh,
  MessageCircle,
  Mic,
  Mountain,
  Music2,
  Palette,
  PawPrint,
  PenLine,
  Plane,
  Podcast,
  Recycle,
  Rocket,
  Ruler,
  Scissors,
  Shirt,
  Soup,
  Sparkles,
  Sprout,
  Sticker,
  Swords,
  Target,
  Telescope,
  Tent,
  Trees,
  TrendingUp,
  Trophy,
  Tv,
  Volleyball,
  Waves,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { useReduceMotion } from "./ui";

export const INTEREST_ICONS: Record<string, LucideIcon> = {
  cricket: Trophy, football: Volleyball, kabaddi: HandFist, badminton: Target, basketball: CircleDot, tennis: Disc, running: Footprints, swimming: Waves, fitness: Dumbbell, yoga: Flower2, meditation: Flower, martialArts: Swords, hiking: Mountain, cycling: Bike,
  music: Music2, singing: Mic, instruments: Guitar, dance: Sparkles, movies: Clapperboard, tv: Tv, anime: Sticker, comedy: Laugh, theatre: Drama, podcasts: Podcast, gaming: Gamepad2,
  art: Palette, photography: Camera, design: Ruler, crafts: Scissors, writing: PenLine, poetry: Feather, books: BookOpen, fashion: Shirt,
  cooking: ChefHat, baking: CakeSlice, food: Soup, coffee: Coffee, gardening: Sprout, diy: Hammer, pets: PawPrint, parenting: Baby,
  coding: CodeXml, business: Briefcase, investing: TrendingUp, science: Telescope, space: Rocket, psychology: Brain, philosophy: MessageCircle, history: Landmark, learnLanguages: Languages, chess: Crown,
  travel: Plane, nature: Trees, camping: Tent, cars: Car, motorbikes: Bike, environment: Recycle, volunteering: HeartHandshake, faith: HandHeart,
};

// Each interest's own colour, steady across screens.
export function interestHue(key: string): number {
  let h = 7;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 360;
  return h;
}

// An interest's picture on its colour, small, for lists and profiles.
export function InterestGlyph({ id, size = 22 }: { id: string; size?: number }) {
  const Icon = INTEREST_ICONS[id] ?? Sparkles;
  const h = interestHue(id);
  return (
    <span aria-hidden className="grid shrink-0 place-items-center rounded-full" style={{ width: size, height: size, background: `oklch(0.92 0.07 ${h})`, color: `oklch(0.45 0.15 ${h})` }}>
      <Icon size={Math.round(size * 0.56)} strokeWidth={2.1} />
    </span>
  );
}

type Spot = { x: number; y: number; r: number };

// Packs circles of the given sizes into a block `w` wide: started on a spiral in their order, then pushed apart and drawn
// together until they rest. Deterministic, so the same picks always land the same way.
function pack(radii: number[], w: number): { spots: Spot[]; h: number } {
  const n = radii.length;
  const area = radii.reduce((s, r) => s + Math.PI * r * r, 0);
  const h0 = Math.max(160, (area / 0.72) / w);
  const cx = w / 2;
  const cy = h0 / 2;
  const minR = Math.min(...radii);
  const p = radii.map((r, i) => {
    const a = i * 2.399963;
    const d = Math.sqrt(i + 0.5) * 30;
    return { x: cx + Math.cos(a) * d, y: cy + Math.sin(a) * d * 0.8, r };
  });
  for (let it = 0; it < 140; it++) {
    for (let i = 0; i < n; i++) {
      const a = p[i];
      // Gravity towards a wide middle line, so the field spreads across rather than into a ball.
      // Picked ones (the bigger) are drawn harder, so they sit in the middle with the rest round them.
      const pull = a.r > minR + 1 ? 3 : 1;
      a.x += (cx - a.x) * 0.012 * pull;
      a.y += (cy - a.y) * 0.03 * pull;
      for (let j = i + 1; j < n; j++) {
        const b = p[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 0.01;
        const min = a.r + b.r + 5;
        if (d < min) {
          const push = (min - d) / 2;
          const ux = dx / d;
          const uy = dy / d;
          const wa = b.r / (a.r + b.r);
          a.x -= ux * push * 2 * wa;
          a.y -= uy * push * 2 * wa;
          b.x += ux * push * 2 * (1 - wa);
          b.y += uy * push * 2 * (1 - wa);
        }
      }
      a.x = Math.max(a.r + 2, Math.min(w - a.r - 2, a.x));
    }
  }
  const top = Math.min(...p.map((s) => s.y - s.r));
  const bottom = Math.max(...p.map((s) => s.y + s.r));
  return { spots: p.map((s) => ({ x: s.x, y: s.y - top + 4, r: s.r })), h: bottom - top + 8 };
}

export function InterestBubbles({ items, picked, full, label, onToggle }: { items: string[]; picked: string[]; full: boolean; label: (key: string) => string; onToggle: (key: string) => void }) {
  const reduce = useReduceMotion();
  const box = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(340);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setW(el.clientWidth || 340));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const small = Math.max(32, Math.min(40, w / 9.5));
  const big = small * 1.5;
  const key = items.map((k) => `${k}${picked.includes(k) ? "*" : ""}`).join(",");
  const { spots, h } = useMemo(() => pack(items.map((k) => (picked.includes(k) ? big : small)), w), [key, w, big, small]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div ref={box} className="relative w-full" style={{ height: h }} data-interest-bubbles>
      {items.map((k, i) => {
        const s = spots[i];
        const on = picked.includes(k);
        const hue = interestHue(k);
        const Icon = INTEREST_ICONS[k] ?? Sparkles;
        const disabled = !on && full;
        return (
          <motion.button
            key={k}
            type="button"
            aria-pressed={on}
            disabled={disabled}
            onClick={() => {
              haptic(on ? "light" : "rigid");
              onToggle(k);
            }}
            className={cn("absolute top-0 left-0 flex flex-col items-center justify-center gap-0.5 rounded-full text-center transition-[opacity,box-shadow] disabled:opacity-40", on ? "shadow-[0_14px_28px_-14px_rgb(0_0_0/0.45)]" : "glass")}
            initial={false}
            animate={{ x: s.x - s.r, y: s.y - s.r, width: s.r * 2, height: s.r * 2, backgroundColor: on ? `oklch(0.88 0.11 ${hue})` : "rgba(0,0,0,0)" }}
            whileTap={{ scale: 0.92 }}
            transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 260, damping: 20, mass: 0.8 }}
            style={{ color: `oklch(${on ? 0.32 : 0.5} 0.14 ${hue})` }}
            data-interest={k}
          >
            <motion.span animate={{ scale: on ? 1.25 : 1 }} transition={{ type: "spring", stiffness: 400, damping: 15 }}>
              <Icon size={Math.round(small * 0.48)} strokeWidth={2} aria-hidden />
            </motion.span>
            <span className={cn("max-w-[92%] truncate leading-tight", on ? "text-[12.5px] font-bold" : "text-[10.5px] font-semibold text-foreground/80")}>{label(k)}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
