"use client";

// Things the poster puts on a text update and arranges by hand, as on an iPhone: emoji, a person's name tag, the record for the
// music, and the question or poll sticker. A finger drags one; two fingers pinch it bigger or smaller and turn it; on a computer
// the corner handle does both, and the wheel resizes. A tap picks one out (a ring with its handles), a second tap on one that
// can change opens it again, and one dragged onto the bin at the foot is taken off. Where each sits and how big it is go with
// the update as fractions of the card (StatusPlace), drawn for a card 360 wide, so everyone sees it as it was put, on any screen.

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode, type RefObject } from "react";
import { Mic, Pencil, Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { isLightStatus, statusBackground } from "@/lib/look";
import { STATUS_DECOR_MAX } from "@/lib/status";
import type { Id, StatusDecor, StatusPlace, User } from "@/lib/types";
import { Avatar, spring, useLayer } from "./ui";
import { PickerSheet } from "./pickers";
import { EmojiPanel } from "./emoji-panel";
import { COLOUR_HEX } from "./colour-popover";
import { BOX_PAD, INK, LINE_EM, OUTLINE_EM, PLAIN_PAD, TEXT_START, TEXT_WEIGHT, WRAP_EM, contrastOf, fontFamilyOf, inkOf, isTextFont, isTextStyle, type TextStyle } from "./text-look";
import { useI18n } from "./i18n";

// The card width the sizes are drawn for: on a wider card everything grows with it.
export const PLACE_BASE = 360;

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const num = (v: unknown, d: number) => (typeof v === "number" && Number.isFinite(v) ? v : d);

// How far each kind can be made smaller or bigger than its own size.
export const PLACE_SCALE = {
  words: { min: 0.35, max: 3.5 },
  emoji: { min: 0.4, max: 3.6 },
  mention: { min: 0.6, max: 2.4 },
  music: { min: 0.6, max: 1.8 },
  sticker: { min: 0.7, max: 1.35 },
} as const;

// A place as it is drawn: every part there and in range, whoever made it. One kept from before (`y`, a fraction of the
// card's height) is read as on a 9:16 card.
export type Place = { x: number; dy: number; s: number; r: number };
export function cleanPlace(p: Partial<StatusPlace> | undefined): Place {
  const dy = typeof p?.dy === "number" ? p.dy : typeof p?.y === "number" ? (p.y - 0.5) * (16 / 9) : 0;
  return { x: clamp(num(p?.x, 0.5), 0, 1), dy: clamp(num(dy, 0), -2, 2), s: clamp(num(p?.s, 1), 0.3, 4), r: clamp(num(p?.r, 0), -180, 180) };
}

// A place as it is kept: finer than a finger is never needed, and the size and turn only when they aren't the plain ones.
export function keepPlace(p: Place): StatusPlace {
  const r3 = (v: number) => Math.round(v * 1000) / 1000;
  const out: StatusPlace = { x: r3(p.x), dy: r3(p.dy) };
  if (Math.abs(p.s - 1) > 0.005) out.s = r3(p.s);
  if (Math.abs(p.r) >= 0.5) out.r = Math.round(p.r);
  return out;
}

// How far up or down from the middle something may sit on a card this shape, in widths: its middle stays on the card, a
// little in from the edge. A card shorter than the one it was put on brings what is near its edges in, never off it.
export function reach(w: number, h: number) {
  return w > 0 && h > 0 ? (h * 0.46) / w : 0.8;
}

// The emoji and name tags on someone's update, as far as they can be drawn: anything malformed is left out.
export function cleanDecor(list: unknown): StatusDecor[] {
  if (!Array.isArray(list)) return [];
  const out: StatusDecor[] = [];
  for (const d of list.slice(0, STATUS_DECOR_MAX) as (Record<string, unknown> | null)[]) {
    if (!d || typeof d !== "object") continue;
    const place = cleanPlace(d as Partial<StatusPlace>);
    if (d.kind === "emoji" && typeof d.e === "string" && d.e.length > 0 && d.e.length <= 16) out.push({ kind: "emoji", e: d.e, ...place });
    else if (d.kind === "mention" && typeof d.id === "string" && typeof d.name === "string" && d.name.trim()) out.push({ kind: "mention", id: d.id, name: d.name.slice(0, 80), ...place });
    else if (d.kind === "text" && typeof d.text === "string" && d.text.trim() && typeof d.color === "string" && COLOUR_HEX.test(d.color))
      out.push({
        kind: "text",
        text: d.text.slice(0, STATUS_TEXT_DECOR_MAX),
        color: d.color,
        ...(isTextStyle(d.look) && d.look !== "plain" ? { look: d.look } : {}),
        ...(isTextFont(d.font) && d.font !== "sans" ? { font: d.font } : {}),
        size: clamp(num(d.size, TEXT_START), 8, 120),
        wrap: clamp(num(d.wrap, WRAP_EM), 2, 30),
        ...place,
      });
  }
  return out;
}

// A colour of its own for a song, from its name: the sleeve and the record's label are in it.
function songHue(title: string) {
  let h = 0;
  for (const ch of title) h = (h * 31 + (ch.codePointAt(0) ?? 0)) % 360;
  return h;
}

// ----- The stickers themselves -----

// Words put on a video, as long as a short caption can be.
export const STATUS_TEXT_DECOR_MAX = 300;

// Words put on a video (status-video-editor.tsx), drawn as the photo editor draws them: their face and colour, on a box of
// that colour or outlined in one that shows, at their size on a card 360 wide (the place's scale grows them with the card).
export function TextArt({ text, color, look = "plain", font, size, wrap }: { text: string; color: string; look?: TextStyle; font?: string; size: number; wrap: number }) {
  const pad = look === "box" ? BOX_PAD : PLAIN_PAD;
  const ink = inkOf({ style: look, color });
  return (
    <span
      dir="auto"
      className="block text-center whitespace-pre-wrap [overflow-wrap:anywhere]"
      style={{
        width: "max-content",
        maxWidth: `${wrap + pad.x * 2}em`,
        fontSize: size,
        fontWeight: TEXT_WEIGHT,
        lineHeight: LINE_EM,
        fontFamily: fontFamilyOf(isTextFont(font) ? font : "sans", "var(--font-sans)"),
        color: ink,
        background: look === "box" ? color : undefined,
        padding: `${pad.y}em ${pad.x}em`,
        borderRadius: `${BOX_PAD.radius}em`,
        textShadow: look === "plain" && color !== INK ? "0 0.03em 0.18em rgb(0 0 0 / 0.35)" : undefined,
        ...(look === "outline" ? { WebkitTextStroke: `${size * OUTLINE_EM}px ${contrastOf(color)}`, paintOrder: "stroke fill" } : {}),
      }}
    >
      {text}
    </span>
  );
}

// An emoji as a sticker: large, with a soft shadow under it so it sits on the card rather than being printed on it.
export function EmojiArt({ e }: { e: string }) {
  return (
    <span aria-hidden className="emoji-text block px-1 text-[72px] leading-[1.12] [filter:drop-shadow(0_7px_10px_rgb(0_0_0/0.2))]">
      {e}
    </span>
  );
}

// A person's name tag: their picture, and their first name after an @ in their own colour, on a white pill.
export function NameTag({ name, hue, photo }: { name: string; hue?: number; photo?: string }) {
  const first = name.trim().split(/\s+/)[0] || name;
  return (
    <span className="flex items-center gap-2 rounded-full bg-white py-[5px] ps-[5px] pe-4 text-[#1d1b18] shadow-[0_16px_30px_-16px_rgb(0_0_0/0.6),0_0_0_1px_rgb(0_0_0/0.04)]">
      <Avatar name={name} hue={hue ?? 0} photo={photo} size={30} />
      <span dir="auto" className="text-[17px] leading-none font-bold tracking-[-0.015em] whitespace-nowrap">
        <span style={{ color: `oklch(0.56 0.15 ${(hue ?? 210) + 20})` }}>@</span>
        {first}
      </span>
    </span>
  );
}

// The music: the song's cover (or a sleeve in colours drawn from its name), and the name beside it over a few bars. The bars
// move only while the song is really playing (`playing`, with its `audio`), each with its own part of the sound, low to high,
// so they rise and fall with the music's own beat; paused, held, or with nothing playing (on the composer's card), they settle
// low and still.
export function MusicRecord({ title, playing = false, art, audio }: { title: string; playing?: boolean; art?: string; audio?: RefObject<HTMLAudioElement | null> }) {
  const hue = songHue(title);
  return (
    <span className="flex w-[236px] items-center gap-3 rounded-[22px] bg-white p-[7px] pe-4 text-[#1d1b18] shadow-[0_18px_34px_-18px_rgb(0_0_0/0.6),0_0_0_1px_rgb(0_0_0/0.04)]" data-music-record>
      <SongCover title={title} art={art} size={52} radius={15} />
      <span className="min-w-0 flex-1">
        <span dir="auto" className="block truncate text-[15px] leading-tight font-bold tracking-[-0.01em]">
          {title}
        </span>
        <MusicBars playing={playing} audio={audio} color={`hsl(${hue} 60% 45%)`} />
      </span>
    </span>
  );
}

// The sound's parts the bars show, as fractions of the analyser's bins (low to high, spaced as an ear hears them).
const BANDS: [number, number][] = [
  [0.0, 0.02],
  [0.02, 0.05],
  [0.05, 0.11],
  [0.11, 0.22],
  [0.22, 0.42],
];
const REST = 0.28;
let listening: AudioContext | null = null;
function MusicBars({ playing, audio, color }: { playing: boolean; audio?: RefObject<HTMLAudioElement | null>; color: string }) {
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  useEffect(() => {
    const set = (i: number, v: number, eased: boolean) => {
      const el = bars.current[i];
      if (!el) return;
      el.style.transition = eased ? "transform 260ms cubic-bezier(0.32, 0.72, 0, 1)" : "transform 70ms linear";
      el.style.transform = `scaleY(${v.toFixed(3)})`;
    };
    const el = audio?.current ?? null;
    if (!playing || !el || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (let i = 0; i < BANDS.length; i++) set(i, REST + (i % 2) * 0.12, true);
      return;
    }
    // The sound itself, heard beside the speaker (a copy of what the element plays), so listening changes nothing of how it
    // plays. Where a browser can't give that copy, the bars follow the song's own clock instead, still only while it plays.
    let analyser: AnalyserNode | null = null;
    let source: MediaStreamAudioSourceNode | null = null;
    try {
      const capture = (el as HTMLAudioElement & { captureStream?: () => MediaStream }).captureStream?.();
      if (capture && capture.getAudioTracks().length) {
        listening ??= new AudioContext();
        if (listening.state !== "running") void listening.resume().catch(() => {});
        source = listening.createMediaStreamSource(capture);
        analyser = listening.createAnalyser();
        analyser.fftSize = 512;
        analyser.smoothingTimeConstant = 0.72;
        source.connect(analyser);
      }
    } catch {
      analyser = null;
    }
    const bins = analyser ? new Uint8Array(analyser.frequencyBinCount) : null;
    const level = BANDS.map(() => REST);
    let raf = 0;
    const tick = () => {
      let heard = false;
      if (analyser && bins && listening?.state === "running") {
        analyser.getByteFrequencyData(bins);
        BANDS.forEach(([a, b], i) => {
          const from = Math.floor(a * bins.length);
          const to = Math.max(from + 1, Math.floor(b * bins.length));
          let sum = 0;
          for (let k = from; k < to; k++) sum += bins[k];
          const v = sum / (to - from) / 255;
          if (v > 0.02) heard = true;
          // Up at once with a beat, down more slowly, as a meter falls.
          const target = REST + (1 - REST) * Math.min(1, v * 1.35);
          level[i] = target > level[i] ? target : level[i] + (target - level[i]) * 0.18;
        });
      }
      if (!heard) {
        // No copy of the sound to hear: the song's own time, so the bars move with it and stop when it does.
        const t = el.currentTime;
        BANDS.forEach((_, i) => {
          const v = Math.abs(Math.sin(t * (3.4 + i * 0.9) + i * 1.7)) * Math.abs(Math.sin(t * 1.9 + i));
          level[i] = REST + (1 - REST) * v;
        });
      }
      for (let i = 0; i < BANDS.length; i++) set(i, el.paused ? REST : level[i], el.paused);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      try {
        source?.disconnect();
      } catch {
        // Already let go.
      }
    };
  }, [playing, audio]);
  return (
    <span aria-hidden className="mt-1.5 flex h-3 items-end gap-[3px]">
      {BANDS.map((_, i) => (
        <span key={i} ref={(n) => void (bars.current[i] = n)} className="h-full w-[3px] origin-bottom rounded-full" style={{ background: color, transform: `scaleY(${REST + (i % 2) * 0.12})` }} />
      ))}
    </span>
  );
}

// The song's own cover when it has one; else a sleeve drawn in colours from its name.
function SongCover({ title, art, size, radius }: { title?: string; art?: string | null; size: number; radius: number }) {
  const hue = title ? songHue(title) : 30;
  return (
    <span
      aria-hidden
      className="relative block shrink-0 overflow-hidden shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]"
      style={{ width: size, height: size, borderRadius: radius, background: art ? `center / cover no-repeat url("${art}")` : `linear-gradient(150deg, hsl(${hue} 82% 66%), hsl(${(hue + 48) % 360} 70% 44%))` }}
    >
      {!art && <span className="absolute rounded-full border-white/25" style={{ right: -size * 0.24, bottom: -size * 0.24, width: size * 0.77, height: size * 0.77, borderWidth: Math.max(3, size * 0.1) }} />}
    </span>
  );
}

// The music's mark at a small size: the song's cover, or its sleeve in the song's colours (the warm ones before a song is
// chosen). For the music sheet and the tray.
export function RecordMini({ title, size = 48, art }: { title?: string; size?: number; art?: string | null }) {
  return <SongCover title={title} art={art} size={size} radius={Math.round(size * 0.24)} />;
}

// ----- On the composer -----

export interface PlacedItem {
  key: string;
  place: StatusPlace;
  label: string;
  scale: { min: number; max: number };
  children: ReactNode;
  // A second tap on it, or its pencil, opens it to change (a poll's words, the song).
  onEdit?: () => void;
  // Its own width, for things whose width isn't their content's (the question and poll cards).
  width?: number;
  // The words while they are being typed: drawn upright and at their own size where `editPlace` is (the middle), gliding
  // there from where they were put and back again after, and the fingers go to the typing, not to moving them.
  editing?: boolean;
  editPlace?: StatusPlace;
  // Shown but not picked up (the words' placeholder): a tap goes through to the card.
  passThrough?: boolean;
  // Comes in with the rest of the card rather than popping in on its own.
  still?: boolean;
  // A box whose sides can be pulled (the words): picked out, it has a handle on each side. Pulled, the box is made wider or
  // narrower, taller or shorter, about its middle: `dw` and `dh` are how much, in the card's own units (360 wide).
  frame?: { onStretch: (dw: number, dh: number, phase: "start" | "move" | "end") => void };
}

// Where the words are typed: the middle of the card, upright, at their own size.
export const EDIT_PLACE: StatusPlace = { x: 0.5, dy: 0 };

type Point = { x: number; y: number };
type Gesture = {
  key: string;
  mode: "drag" | "knob";
  fingers: Map<number, Point>;
  start: { place: Place; fingers: Map<number, Point> };
  now: Place;
  rect: DOMRect;
  scale: { min: number; max: number };
  moved: boolean;
  wasPicked: boolean;
  over: boolean;
  onEdit?: () => void;
};

const deg = (rad: number) => (rad * 180) / Math.PI;
// Keeps a sticker, with the ring and handles round it when picked out, whole on the card: its middle comes in from an edge
// as far as its turned size reaches. `size` is its own size (on a card 360 wide); a card of W by H.
// `safe` is how much of the card's top and foot the composer's own bars cover: nothing is put away under them.
type Safe = { top: number; bottom: number };
function keepOn(p: Place, size: { w: number; h: number } | undefined, W: number, H: number, safe: Safe = { top: 0, bottom: 0 }): Place {
  if (!W || !H) return p;
  const k = (p.s * W) / PLACE_BASE;
  const [w, h] = size ? [size.w * k, size.h * k] : [0, 0];
  const a = (p.r * Math.PI) / 180;
  const ex = (w * Math.abs(Math.cos(a)) + h * Math.abs(Math.sin(a))) / 2 + 26;
  const ey = (w * Math.abs(Math.sin(a)) + h * Math.abs(Math.cos(a))) / 2 + 26;
  const x = ex * 2 >= W ? 0.5 : clamp(p.x, ex / W, 1 - ex / W);
  // The middle may go from just under the top bar to just over the foot, as far as the sticker reaches.
  const lo = safe.top + ey - H / 2;
  const hi = H / 2 - safe.bottom - ey;
  const dy = lo > hi ? (lo + hi) / 2 / W : clamp(p.dy, lo / W, hi / W);
  return { ...p, x, dy };
}
// While a sticker is held the card under it doesn't scroll or zoom, so a second finger anywhere pinches the sticker.
function holdStill(el: HTMLElement | null | undefined, on: boolean) {
  if (el) el.style.touchAction = on ? "none" : "";
}
const turn = (a: Point, b: Point) => Math.atan2(b.y - a.y, b.x - a.x);
// Turns within a few degrees of upright settle upright, as an iPhone's do.
const settle = (r: number) => {
  const n = ((((r + 180) % 360) + 360) % 360) - 180;
  return Math.abs(n) < 4 ? 0 : n;
};

export function PlaceLayer({
  items,
  picked,
  onPick,
  onPlace,
  onRemove,
  onMoving,
  light,
  safe = { top: 0, bottom: 0 },
}: {
  items: PlacedItem[];
  picked: string | null;
  onPick: (key: string | null) => void;
  onPlace: (key: string, place: StatusPlace) => void;
  onRemove: (key: string) => void;
  // While one is dragged, so the composer can clear its bars out of the way for the bin.
  onMoving?: (moving: boolean) => void;
  light: boolean;
  // How much of the card's top and foot the composer's bars cover (keepOn).
  safe?: Safe;
}) {
  const { t } = useI18n();
  const hint = useId();
  const layer = useRef<HTMLDivElement>(null);
  const bin = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: PLACE_BASE, h: 640 });
  const [moving, setMoving] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  // Where the bin's middle is on the layer, measured when something comes over it: the sticker shrinks and floats to just
  // over the open lid there.
  const [binAt, setBinAt] = useState<{ x: number; y: number } | null>(null);
  // One let go over the bin: it falls into it (to the bin's middle, on the layer) before it is taken off.
  const [dropping, setDropping] = useState<{ key: string; x: number; y: number } | null>(null);
  // The lid stays up while it falls, and shuts on it as it goes in.
  const [lidShut, setLidShut] = useState(false);
  const gesture = useRef<Gesture | null>(null);
  // Something picked out is the top layer: Escape lets it go, and only that.
  useLayer(picked !== null, () => onPick(null));
  // Each sticker's own size, as it last measured, so a move keeps it whole on the card (keepOn).
  const sizes = useRef(new Map<string, { w: number; h: number }>());
  const live = useRef({ onPlace, onRemove, onPick, onMoving, safe });
  useEffect(() => {
    live.current = { onPlace, onRemove, onPick, onMoving, safe };
  });

  useLayoutEffect(() => {
    const el = layer.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox((b) => (b.w === el.clientWidth && b.h === el.clientHeight ? b : { w: el.clientWidth || PLACE_BASE, h: el.clientHeight || 640 })));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const k = box.w / PLACE_BASE;

  // The fingers are followed on the window, so one that leaves the sticker keeps it, and a second one anywhere on the card
  // joins in to pinch and turn the one picked up.
  useEffect(() => {
    const stage = () => (layer.current?.closest<HTMLElement>("[data-status-stage]") ?? layer.current?.parentElement) ?? null;
    const finish = (g: Gesture, removed: boolean) => {
      gesture.current = null;
      holdStill(stage(), false);
      const lr = layer.current?.getBoundingClientRect();
      const br = bin.current?.getBoundingClientRect();
      if (removed && lr && br) {
        // It drops into the bin, the lid shuts on it, and then it's gone; the bars come back after.
        haptic("light");
        setDropping({ key: g.key, x: br.left + br.width / 2 - lr.left, y: br.top + br.height / 2 - lr.top });
        setOver(false);
        setLidShut(false);
        window.setTimeout(() => setLidShut(true), DROP_MS * 0.6);
        window.setTimeout(() => {
          live.current.onRemove(g.key);
          live.current.onPick(null);
          setDropping(null);
          setBinAt(null);
          setMoving(null);
          live.current.onMoving?.(false);
        }, DROP_MS);
        return;
      }
      if (removed) {
        live.current.onRemove(g.key);
        live.current.onPick(null);
      } else if (!g.moved && g.wasPicked && g.mode === "drag") g.onEdit?.();
      setMoving(null);
      setOver(false);
      live.current.onMoving?.(false);
    };
    const down = (e: PointerEvent) => {
      const g = gesture.current;
      if (!g || g.mode !== "drag" || g.fingers.has(e.pointerId) || g.fingers.size >= 2) return;
      e.preventDefault();
      e.stopPropagation();
      g.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      g.start = { place: g.now, fingers: new Map(g.fingers) };
      g.moved = true;
      if (g.over) {
        g.over = false;
        setOver(false);
      }
    };
    const move = (e: PointerEvent) => {
      const g = gesture.current;
      if (!g || !g.fingers.has(e.pointerId)) return;
      g.fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const [a0, b0] = [...g.start.fingers.values()];
      const [a, b] = [...g.fingers.values()];
      const p0 = g.start.place;
      const next = { ...p0 };
      if (g.mode === "knob") {
        const c = { x: g.rect.left + p0.x * g.rect.width, y: g.rect.top + g.rect.height / 2 + p0.dy * g.rect.width };
        next.s = p0.s * (Math.hypot(a.x - c.x, a.y - c.y) / Math.max(10, Math.hypot(a0.x - c.x, a0.y - c.y)));
        next.r = p0.r + deg(turn(c, a) - turn(c, a0));
        g.moved = true;
      } else if (a0 && b0 && a && b) {
        next.x += ((a.x + b.x) / 2 - (a0.x + b0.x) / 2) / g.rect.width;
        next.dy += ((a.y + b.y) / 2 - (a0.y + b0.y) / 2) / g.rect.width;
        next.s = p0.s * (Math.hypot(a.x - b.x, a.y - b.y) / Math.max(10, Math.hypot(a0.x - b0.x, a0.y - b0.y)));
        next.r = p0.r + deg(turn(a, b) - turn(a0, b0));
      } else if (a0 && a) {
        const dx = a.x - a0.x;
        const dy = a.y - a0.y;
        if (!g.moved && Math.hypot(dx, dy) < 5) return;
        if (!g.moved) {
          g.moved = true;
          setMoving(g.key);
          live.current.onMoving?.(true);
        }
        next.x += dx / g.rect.width;
        next.dy += dy / g.rect.width;
        // Over the bin: in a little way to take it, out a little further to let it go, so a finger resting on the edge
        // doesn't flick it between the two.
        const box = bin.current?.getBoundingClientRect();
        const away = box ? Math.hypot(a.x - (box.left + box.width / 2), a.y - (box.top + box.height / 2)) : Infinity;
        const near = g.over ? away < 84 : away < 58;
        if (near !== g.over) {
          g.over = near;
          const lr = layer.current?.getBoundingClientRect();
          if (near && box && lr) setBinAt({ x: box.left + box.width / 2 - lr.left, y: box.top + box.height / 2 - lr.top });
          setOver(near);
          if (near) haptic("selection");
        }
      }
      next.s = clamp(next.s, g.scale.min, g.scale.max);
      next.r = settle(next.r);
      const kept = keepOn(next, sizes.current.get(g.key), g.rect.width, g.rect.height, live.current.safe);
      next.x = kept.x;
      next.dy = kept.dy;
      g.now = next;
      live.current.onPlace(g.key, keepPlace(next));
    };
    const up = (e: PointerEvent) => {
      const g = gesture.current;
      if (!g || !g.fingers.has(e.pointerId)) return;
      g.fingers.delete(e.pointerId);
      if (g.fingers.size > 0) {
        g.start = { place: g.now, fingers: new Map(g.fingers) };
        return;
      }
      finish(g, g.over && e.type === "pointerup");
    };
    window.addEventListener("pointerdown", down, true);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointerdown", down, true);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, []);

  // On a computer: the wheel over the one picked out, or a pinch on the trackpad anywhere on the card (which comes as the
  // wheel with Ctrl held), makes it bigger or smaller. The pinch is kept from zooming the whole page.
  const wheelItems = useRef({ items, picked });
  useEffect(() => {
    wheelItems.current = { items, picked };
  });
  useEffect(() => {
    const card = layer.current?.closest<HTMLElement>("[data-status-stage]") ?? layer.current?.parentElement;
    if (!card) return;
    const wheel = (e: WheelEvent) => {
      const { items: list, picked: key } = wheelItems.current;
      const item = key ? list.find((i) => i.key === key) : undefined;
      if (!item || item.editing) return;
      const over = e.target instanceof Element && e.target.closest(`[data-placed="${CSS.escape(item.key)}"]`);
      if (!e.ctrlKey && !over) return;
      e.preventDefault();
      const p = cleanPlace(item.place);
      const size = clamp(p.s * Math.exp(-e.deltaY / (e.ctrlKey ? 110 : 480)), item.scale.min, item.scale.max);
      if (Math.abs(size - p.s) > 0.001) live.current.onPlace(item.key, keepPlace(keepOn({ ...p, s: size }, sizes.current.get(item.key), card.clientWidth, card.clientHeight, live.current.safe)));
    };
    card.addEventListener("wheel", wheel, { passive: false });
    return () => card.removeEventListener("wheel", wheel);
  }, []);

  const begin = (e: ReactPointerEvent, item: PlacedItem, mode: Gesture["mode"]) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if (item.editing || item.passThrough || dropping) return;
    const rect = layer.current?.getBoundingClientRect();
    if (!rect || gesture.current) return;
    e.stopPropagation();
    // A drag with the mouse doesn't select text on its way, and picking something up ends any typing.
    if (e.pointerType === "mouse") e.preventDefault();
    getSelection()?.removeAllRanges();
    const typing = document.activeElement;
    if (typing instanceof HTMLTextAreaElement || typing instanceof HTMLInputElement) typing.blur();
    const place = cleanPlace(item.place);
    const fingers = new Map([[e.pointerId, { x: e.clientX, y: e.clientY }]]);
    gesture.current = { key: item.key, mode, fingers, start: { place, fingers: new Map(fingers) }, now: place, rect, scale: item.scale, moved: false, wasPicked: picked === item.key, over: false, onEdit: item.onEdit };
    // The card stops scrolling and zooming under the fingers while one is held, so a second finger pinches the sticker.
    holdStill(layer.current?.closest<HTMLElement>("[data-status-stage]") ?? layer.current?.parentElement, true);
    if (picked !== item.key) onPick(item.key);
  };

  const onKey = (e: ReactKeyboardEvent, item: PlacedItem) => {
    // Keys typed into the words are the words'.
    if (item.editing || e.target !== e.currentTarget) return;
    const p = cleanPlace(item.place);
    const next = { ...p };
    const step = e.shiftKey ? 0.05 : 0.01;
    switch (e.key) {
      case "ArrowLeft":
        next.x -= step;
        break;
      case "ArrowRight":
        next.x += step;
        break;
      case "ArrowUp":
        next.dy -= step;
        break;
      case "ArrowDown":
        next.dy += step;
        break;
      case "+":
      case "=":
        next.s *= 1.1;
        break;
      case "-":
      case "_":
        next.s /= 1.1;
        break;
      case "[":
        next.r -= 15;
        break;
      case "]":
        next.r += 15;
        break;
      case "Delete":
      case "Backspace":
        e.preventDefault();
        onRemove(item.key);
        onPick(null);
        return;
      case "Enter":
      case " ":
        e.preventDefault();
        item.onEdit?.();
        return;
      case "Escape":
        e.preventDefault();
        e.stopPropagation();
        onPick(null);
        (e.currentTarget as HTMLElement).blur();
        return;
      default:
        return;
    }
    e.preventDefault();
    next.s = clamp(next.s, item.scale.min, item.scale.max);
    next.r = settle(next.r);
    onPlace(item.key, keepPlace(keepOn(next, sizes.current.get(item.key), box.w, box.h, safe)));
  };

  return (
    <div ref={layer} className="pointer-events-none absolute inset-0 z-[9]">
      <span id={hint} hidden>
        {t("status.place.hint")}
      </span>
      <AnimatePresence initial={false}>
        {items.map((item) => (
          <Placed
            key={item.key}
            item={item}
            k={k}
            box={box}
            onSize={(size) => {
              sizes.current.set(item.key, size);
              // A sticker that grew (a question changed to a longer poll) is brought back whole onto the card, clear of
              // the bars, from wherever it was.
              // The words being typed are drawn in the middle at their own size, not where they were put: what they measure
              // then says nothing about where they were put, which is kept exactly as it was, to the pixel, for when they go
              // back there (Placed checks them again once typing ends, in case they grew).
              const el = layer.current;
              if (!el || gesture.current?.key === item.key || item.editing) return;
              const p = cleanPlace(item.place);
              const kept = keepOn(p, size, el.clientWidth, el.clientHeight, safe);
              if (Math.abs(kept.x - p.x) > 0.002 || Math.abs(kept.dy - p.dy) > 0.002) onPlace(item.key, keepPlace(kept));
            }}
            picked={picked === item.key}
            dragging={moving === item.key}
            over={over && moving === item.key && !dropping ? binAt : null}
            drop={dropping?.key === item.key ? dropping : null}
            light={light}
            hint={hint}
            onDown={(e, mode) => begin(e, item, mode)}
            onKey={(e) => onKey(e, item)}
            onFocus={(e) => !item.editing && e.target === e.currentTarget && picked !== item.key && onPick(item.key)}
            onRemove={() => {
              onRemove(item.key);
              onPick(null);
            }}
          />
        ))}
      </AnimatePresence>
      <AnimatePresence>
        {moving && (
          <motion.div
            key="bin"
            ref={bin}
            aria-hidden
            initial={{ opacity: 0, y: 18, scale: 0.8 }}
            // Over it, the bin grows and lifts its lid; let go, it takes the sticker in with a little gulp.
            animate={dropping ? { opacity: 1, y: 0, scale: [1.18, 0.9, 1.04, 1] } : { opacity: 1, y: 0, scale: over ? 1.18 : 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.85, transition: { duration: 0.2 } }}
            transition={dropping ? { duration: DROP_MS / 1000, times: [0, 0.45, 0.75, 1], ease: "easeOut" } : spring}
            className={cn(
              "absolute bottom-[max(30px,calc(env(safe-area-inset-bottom)+22px))] left-1/2 z-[5] -ms-7 grid size-14 place-items-center rounded-full text-white transition-colors duration-150",
              over || dropping ? "bg-[#ff3b30]" : "bg-black/45 backdrop-blur-md",
            )}
          >
            <BinGlyph open={over || (!!dropping && !lidShut)} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// How long something takes to fall into the bin, and to shrink to it (and grow back to the finger, taken off it again).
const DROP_MS = 380;
const BIN_MS = 300;
const BIN_EASE = "cubic-bezier(0.32, 0.72, 0, 1)";
// Over the bin, the sticker is no wider or taller than this, floating this far over the bin's middle.
const BIN_SIZE = 64;
const BIN_LIFT = 52;

// The bin, drawn with its lid apart so it can open: tipped up over the bin when something is over it, shut when let go.
function BinGlyph({ open }: { open: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" className="overflow-visible">
      <motion.g initial={false} animate={{ rotate: open ? -24 : 0, y: open ? -1.5 : 0 }} transition={spring} style={{ originX: 0, originY: 1 }}>
        <path d="M3 6h18" />
        <path d="M9 6V4.6A1.6 1.6 0 0 1 10.6 3h2.8A1.6 1.6 0 0 1 15 4.6V6" />
      </motion.g>
      <path d="M5.4 6.8 6.3 19a2.2 2.2 0 0 0 2.2 2h7a2.2 2.2 0 0 0 2.2-2l.9-12.2" />
      <path d="M10 10.5v6M14 10.5v6" />
    </svg>
  );
}

function Placed({
  item,
  k,
  box,
  onSize,
  picked,
  dragging,
  over,
  drop,
  light,
  hint,
  onDown,
  onKey,
  onFocus,
  onRemove,
}: {
  item: PlacedItem;
  k: number;
  box: { w: number; h: number };
  onSize: (size: { w: number; h: number }) => void;
  picked: boolean;
  dragging: boolean;
  // Held over the bin: where the bin is on the layer.
  over: { x: number; y: number } | null;
  drop: { x: number; y: number } | null;
  light: boolean;
  hint: string;
  onDown: (e: ReactPointerEvent, mode: Gesture["mode"]) => void;
  onKey: (e: ReactKeyboardEvent) => void;
  onFocus: (e: React.FocusEvent) => void;
  onRemove: () => void;
}) {
  const { t } = useI18n();
  const editing = !!item.editing;
  const p = cleanPlace(editing ? (item.editPlace ?? EDIT_PLACE) : item.place);
  const scale = p.s * k;
  const content = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const sizeRef = useRef(onSize);
  useEffect(() => {
    sizeRef.current = onSize;
  });
  useLayoutEffect(() => {
    const el = content.current;
    if (!el) return;
    const read = () => {
      const next = { w: el.offsetWidth, h: el.offsetHeight };
      sizeRef.current(next);
      setSize((s) => (s.w === next.w && s.h === next.h ? s : next));
    };
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Back from typing, the words are checked against the card at the size they are now, so words that grew while being
  // typed come back whole onto it; words that didn't go back exactly where they were.
  useEffect(() => {
    const el = content.current;
    if (editing || !el) return;
    sizeRef.current({ w: el.offsetWidth, h: el.offsetHeight });
  }, [editing]);
  // Going into typing and out of it, the words glide between where they were put and the middle, turning and resizing as
  // they go, rather than jumping. A move by hand follows the finger at once.
  const [glide, setGlide] = useState(false);
  const [wasEditing, setWasEditing] = useState(editing);
  if (wasEditing !== editing) {
    setWasEditing(editing);
    setGlide(true);
  }
  useEffect(() => {
    if (!glide) return;
    const id = window.setTimeout(() => setGlide(false), GLIDE_MS + 40);
    return () => clearTimeout(id);
  }, [glide]);
  const ease = `${GLIDE_MS}ms cubic-bezier(0.32, 0.72, 0, 1)`;
  // Over the bin it shrinks and floats to just over the open lid; taken off it, it grows back to the finger on the same
  // curve, and follows the finger at once again after that.
  const [wasOver, setWasOver] = useState(!!over);
  const [leaving, setLeaving] = useState(false);
  if (wasOver !== !!over) {
    setWasOver(!!over);
    setLeaving(!over);
  }
  useEffect(() => {
    if (!leaving) return;
    const id = window.setTimeout(() => setLeaving(false), BIN_MS);
    return () => clearTimeout(id);
  }, [leaving]);
  const binEase = `${BIN_MS}ms ${BIN_EASE}`;
  const binScale = size.w > 0 ? Math.min(0.45, BIN_SIZE / (Math.max(size.w, size.h) * scale)) : 0.4;
  const moveTransition = drop
    ? `left ${DROP_MS}ms cubic-bezier(0.45, 0, 0.75, 0.3), top ${DROP_MS}ms cubic-bezier(0.45, 0, 0.75, 0.3)`
    : over || leaving
      ? `left ${binEase}, top ${binEase}`
      : glide
        ? `left ${ease}, top ${ease}`
        : undefined;
  const pad = 9;
  const ring = light ? "ring-[#1d1b18]/75" : "ring-white/95";
  // On a phone each handle answers a finger over 44px (hit-area), though it is drawn small.
  // The three handles are one family: round, 26px, drawn on the ring's corners in the ring's colour with a soft shadow under.
  const knob = cn(
    "hit-area pointer-events-auto absolute grid size-[26px] place-items-center rounded-full shadow-[0_3px_10px_-3px_rgb(0_0_0/0.45),0_0_0_0.5px_rgb(0_0_0/0.12)] transition-transform duration-150 hover:scale-110 active:scale-95",
    light ? "bg-[#1d1b18] text-white" : "bg-white text-[#1d1b18]",
  );
  const top = clamp(p.dy, -reach(box.w, box.h), reach(box.w, box.h)) * box.w;
  const handle = !editing && !item.passThrough;
  return (
    <motion.div
      className="absolute size-0"
      // The one picked out, or being moved, sits over the others.
      style={{
        left: drop ? drop.x : over ? over.x : `${p.x * 100}%`,
        top: drop ? drop.y : over ? over.y - BIN_LIFT : `calc(50% + ${top}px)`,
        zIndex: picked || dragging || drop ? 2 : undefined,
        transition: moveTransition,
      }}
      initial={item.still ? false : { opacity: 0, scale: 0.5 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.3, transition: { type: "spring", visualDuration: 0.22, bounce: 0 } }}
      transition={spring}
      data-placed={item.key}
    >
      <div
        ref={content}
        role={handle ? "button" : undefined}
        tabIndex={handle ? 0 : undefined}
        aria-label={handle ? item.label : undefined}
        aria-pressed={handle ? picked : undefined}
        aria-describedby={handle ? hint : undefined}
        onPointerDown={(e) => onDown(e, "drag")}
        onKeyDown={onKey}
        onFocus={onFocus}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "absolute top-0 left-0 outline-none",
          item.passThrough ? "pointer-events-none" : "pointer-events-auto",
          handle && "cursor-grab touch-none select-none active:cursor-grabbing",
          dragging && "cursor-grabbing",
        )}
        style={{
          transform: `translate(-50%, -50%) rotate(${p.r}deg) scale(${drop ? scale * binScale * 0.15 : over ? scale * binScale : scale})`,
          width: item.width,
          opacity: drop ? 0 : over ? 0.92 : undefined,
          transition: drop
            ? `transform ${DROP_MS}ms cubic-bezier(0.45, 0, 0.75, 0.3), opacity ${DROP_MS * 0.5}ms ease-in ${DROP_MS * 0.5}ms`
            : over || leaving
              ? `transform ${binEase}, opacity ${binEase}`
              : glide
                ? `transform ${ease}`
                : undefined,
        }}
      >
        <div>{item.children}</div>
      </div>
      <AnimatePresence>
        {picked && !dragging && !editing && !drop && size.w > 0 && (
          <motion.div
            key="ring"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.16 }}
            className="pointer-events-none absolute top-0 left-0"
            style={{ width: size.w * scale + pad * 2, height: size.h * scale + pad * 2, transform: `translate(-50%, -50%) rotate(${p.r}deg)` }}
          >
            <span aria-hidden className={cn("absolute inset-0 rounded-[18px] ring-[1.5px] shadow-[0_0_0_1px_rgb(0_0_0/0.08)]", ring)} />
            <button
              type="button"
              aria-label={t("status.sticker.remove")}
              title={t("status.sticker.remove")}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onRemove();
              }}
              className={cn(knob, "-top-[13px] -left-[13px]")}
            >
              <X size={13} strokeWidth={2.6} />
            </button>
            {item.onEdit && (
              <button
                type="button"
                aria-label={t("status.sticker.editTitle")}
                title={t("status.sticker.editTitle")}
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.stopPropagation();
                  item.onEdit?.();
                }}
                className={cn(knob, "-top-[13px] -right-[13px]")}
              >
                <Pencil size={12} strokeWidth={2.4} />
              </button>
            )}
            <span
              aria-hidden
              title={t("status.place.resize")}
              onPointerDown={(e) => onDown(e, "knob")}
              className={cn(knob, "-right-[13px] -bottom-[13px] cursor-nwse-resize touch-none")}
              data-resize
            >
              <ResizeGlyph />
            </span>
            {item.frame &&
              (["left", "right", "top", "bottom"] as const).map((edge) => (
                <SideHandle key={edge} edge={edge} turn={p.r} scale={scale} light={light} onStretch={item.frame!.onStretch} />
              ))}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// A side of a box that can be pulled: a short bar in the middle of the side, in the ring's colour. A finger (or the pointer)
// pulls it out or in, and the box grows or shrinks about its middle, so the side follows the finger. The move is read in the
// box's own turn and size, so a turned or enlarged box is pulled the way its side faces.
function SideHandle({ edge, turn, scale, light, onStretch }: { edge: "left" | "right" | "top" | "bottom"; turn: number; scale: number; light: boolean; onStretch: (dw: number, dh: number, phase: "start" | "move" | "end") => void }) {
  const start = useRef<{ id: number; x: number; y: number } | null>(null);
  const across = edge === "left" || edge === "right";
  const sign = edge === "right" || edge === "bottom" ? 1 : -1;
  const pull = (e: ReactPointerEvent) => {
    const s = start.current;
    if (!s) return { dw: 0, dh: 0 };
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    const a = (-turn * Math.PI) / 180;
    const lx = dx * Math.cos(a) - dy * Math.sin(a);
    const ly = dx * Math.sin(a) + dy * Math.cos(a);
    const k = Math.max(0.05, scale);
    return across ? { dw: (2 * sign * lx) / k, dh: 0 } : { dw: 0, dh: (2 * sign * ly) / k };
  };
  return (
    <span
      aria-hidden
      data-side={edge}
      onPointerDown={(e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
        onStretch(0, 0, "start");
      }}
      onPointerMove={(e) => {
        if (start.current?.id !== e.pointerId) return;
        const { dw, dh } = pull(e);
        onStretch(dw, dh, "move");
      }}
      onPointerUp={(e) => {
        if (start.current?.id !== e.pointerId) return;
        const { dw, dh } = pull(e);
        start.current = null;
        onStretch(dw, dh, "end");
      }}
      onPointerCancel={() => {
        start.current = null;
        onStretch(0, 0, "end");
      }}
      className={cn(
        "hit-area pointer-events-auto absolute rounded-full shadow-[0_2px_8px_-2px_rgb(0_0_0/0.45),0_0_0_0.5px_rgb(0_0_0/0.12)] touch-none transition-transform duration-150 hover:scale-110",
        light ? "bg-[#1d1b18]" : "bg-white",
        across ? "top-1/2 h-[26px] w-[7px] -translate-y-1/2 cursor-ew-resize" : "left-1/2 h-[7px] w-[26px] -translate-x-1/2 cursor-ns-resize",
        edge === "left" && "-left-[4px]",
        edge === "right" && "-right-[4px]",
        edge === "top" && "-top-[4px]",
        edge === "bottom" && "-bottom-[4px]",
      )}
    />
  );
}

// The resize handle's sign: a corner pulled out, two arrowheads on a diagonal, drawn to sit with the × and the pencil.
function ResizeGlyph() {
  return (
    <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 4 12 12" />
      <path d="M12 7.5V12H7.5" />
      <path d="M4 8.5V4h4.5" />
    </svg>
  );
}

// How long the words take to glide to the middle for typing, and back.
const GLIDE_MS = 420;

// ----- In the viewer -----

// Something placed on an update, where the poster put it and at their size, grown with the card. Only the question and poll
// take taps; the rest let a tap through to the card (back and forward).
export function PlacedView({ place, cardW, cardH, children, interactive = false, width, className }: { place: StatusPlace | undefined; cardW: number; cardH: number; children: ReactNode; interactive?: boolean; width?: number; className?: string }) {
  const p = cleanPlace(place);
  const w = cardW || PLACE_BASE;
  const scale = (p.s * w) / PLACE_BASE;
  const lim = reach(w, cardH);
  return (
    <div className={cn("absolute size-0", interactive ? "z-[9]" : "pointer-events-none z-[8]", className)} style={{ left: `${p.x * 100}%`, top: `calc(50% + ${clamp(p.dy, -lim, lim) * w}px)` }}>
      <div
        data-no-hold={interactive || undefined}
        onPointerDown={interactive ? (e) => e.stopPropagation() : undefined}
        onClick={interactive ? (e) => e.stopPropagation() : undefined}
        className="absolute top-0 left-0"
        style={{ transform: `translate(-50%, -50%) rotate(${p.r}deg) scale(${scale})`, width }}
      >
        {children}
      </div>
    </div>
  );
}

// ----- The tray -----

export type TrayPick = { kind: "question" | "poll" | "music" | "voice" | "mention" } | { kind: "emoji"; e: string };

// Everything that can go on a text update, in one sheet: the five that do something (a question, a poll, music, a voice note,
// a name tag), each shown as it will look on this update's colour, and every emoji under them.
// `only`: the kinds a video update can carry (a name tag): the rest aren't offered.
export function StickerTray({ open, onClose, bg, me, onPick, mentionOff, only }: { open: boolean; onClose: () => void; bg: string; me: Pick<User, "name" | "hue" | "photo">; onPick: (pick: TrayPick) => void; mentionOff?: boolean; only?: ("question" | "poll" | "music" | "voice" | "mention")[] }) {
  const { t } = useI18n();
  // The kinds of sticker side by side in one even row, each a white tile with its own drawn sign and its name under it, set on
  // a panel the colour of the update being made, so they read as things to put on it.
  const kinds: { kind: "question" | "poll" | "music" | "voice" | "mention"; label: string; sign: ReactNode; off?: boolean }[] = [
    { kind: "question", label: t("status.sticker.question"), sign: <QuestionSign /> },
    { kind: "poll", label: t("status.sticker.poll"), sign: <PollSign /> },
    { kind: "music", label: t("status.music.title"), sign: <MusicSign /> },
    {
      kind: "voice",
      label: t("status.compose.mode.voice"),
      sign: (
        <span className="metal-ink grid size-[26px] place-items-center rounded-full">
          <Mic size={14} strokeWidth={2.3} />
        </span>
      ),
    },
    { kind: "mention", label: t("status.compose.addon.mention"), off: mentionOff, sign: <Avatar name={me.name} hue={me.hue} photo={me.photo} size={26} /> },
  ];
  const onLight = isLightStatus(bg);
  const shown = only ? kinds.filter((k) => only.includes(k.kind)) : kinds;
  return (
    <PickerSheet open={open} onClose={onClose} title={t("thread.emoji.stickers")} layer="z-[80]">
      {only ? (
        // Just a kind or two (a video update's name tag): a pill each over the emoji, rather than a panel of one tile.
        <div className="flex flex-wrap gap-2" data-sticker-tray>
          {shown.map((k) => (
            <button
              key={k.kind}
              type="button"
              disabled={k.off}
              onClick={() => onPick({ kind: k.kind })}
              data-tray={k.kind}
              className="inline-flex h-11 items-center gap-2.5 rounded-full bg-foreground/[0.06] ps-1.5 pe-4 text-[14.5px] font-semibold transition-[background-color,transform] duration-150 hover:bg-foreground/[0.1] active:scale-[0.97] disabled:opacity-40 focus-light"
            >
              <span aria-hidden className="grid size-8 place-items-center">
                {k.sign}
              </span>
              {k.label}
            </button>
          ))}
        </div>
      ) : (
      <div className="grid grid-cols-5 gap-1 rounded-[22px] px-2 pt-3.5 pb-3 shadow-[inset_0_0_0_1px_rgb(0_0_0/0.06)]" style={{ background: statusBackground(bg) }} data-sticker-tray>
        {shown.map((k) => (
          <button
            key={k.kind}
            type="button"
            disabled={k.off}
            onClick={() => onPick({ kind: k.kind })}
            data-tray={k.kind}
            className="group flex min-w-0 flex-col items-center gap-1.5 rounded-[16px] outline-none disabled:opacity-40"
          >
            <span className="grid size-[52px] place-items-center rounded-[16px] bg-white shadow-[0_10px_20px_-12px_rgb(0_0_0/0.6),0_0_0_0.5px_rgb(0_0_0/0.06)] transition-transform duration-200 ease-out group-hover:scale-[1.05] group-active:scale-[0.93] group-focus-visible:ring-2 group-focus-visible:ring-white group-disabled:scale-100">
              <span aria-hidden className="grid size-7 place-items-center">
                {k.sign}
              </span>
            </span>
            <span className={cn("w-full truncate text-center text-[12px] font-semibold tracking-[-0.005em]", onLight ? "text-[#1d1b18]" : "text-white drop-shadow-[0_1px_2px_rgb(0_0_0/0.25)]")}>{k.label}</span>
          </button>
        ))}
      </div>
      )}
      <div className="-mx-5 mt-4 border-t border-foreground/[0.08] px-2 pt-1">
        <EmojiPanel surface={false} onPick={(e) => onPick({ kind: "emoji", e })} />
      </div>
    </PickerSheet>
  );
}

// The signs on the tray's chips, drawn for them: a speech bubble asking, and the bars of a poll.
function QuestionSign() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden>
      <defs>
        <linearGradient id="q-sign" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff9f0a" />
          <stop offset="1" stopColor="#ff375f" />
        </linearGradient>
      </defs>
      <path d="M12 3.2c4.9 0 8.8 3.4 8.8 7.7s-3.9 7.7-8.8 7.7c-.9 0-1.8-.1-2.6-.3l-3.9 2.2c-.5.3-1.1-.2-.9-.7l1-2.9C3.9 15.5 3.2 13.3 3.2 10.9 3.2 6.6 7.1 3.2 12 3.2Z" fill="url(#q-sign)" />
      <path d="M9.8 9.1a2.3 2.3 0 1 1 3.2 2.1c-.6.3-1 .8-1 1.4v.3" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" />
      <circle cx="12" cy="15.3" r="1.1" fill="#fff" />
    </svg>
  );
}
function MusicSign() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden>
      <defs>
        <linearGradient id="m-sign" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#30d158" />
          <stop offset="1" stopColor="#0a84ff" />
        </linearGradient>
      </defs>
      <circle cx="12" cy="12" r="10" fill="#1d1b18" />
      <circle cx="12" cy="12" r="7.6" fill="none" stroke="#fff" strokeOpacity="0.14" strokeWidth="0.8" />
      <circle cx="12" cy="12" r="5.8" fill="none" stroke="#fff" strokeOpacity="0.1" strokeWidth="0.8" />
      <circle cx="12" cy="12" r="4" fill="url(#m-sign)" />
      <circle cx="12" cy="12" r="1" fill="#1d1b18" />
    </svg>
  );
}
function PollSign() {
  return (
    <svg viewBox="0 0 24 24" width="28" height="28" aria-hidden>
      <defs>
        <linearGradient id="p-sign" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5e5ce6" />
          <stop offset="1" stopColor="#0a84ff" />
        </linearGradient>
      </defs>
      <rect x="2.5" y="2.5" width="19" height="19" rx="6" fill="url(#p-sign)" />
      <rect x="6.5" y="7.2" width="11" height="3.2" rx="1.6" fill="#fff" />
      <rect x="6.5" y="13.6" width="6.5" height="3.2" rx="1.6" fill="#fff" opacity="0.75" />
    </svg>
  );
}

// Who to put a name tag on: the people who may see the update, found by name.
export function MentionSheet({ open, onClose, people, taken, onPick }: { open: boolean; onClose: () => void; people: User[]; taken: ReadonlySet<Id>; onPick: (u: User) => void }) {
  const { t } = useI18n();
  const [q, setQ] = useState("");
  const [seen, setSeen] = useState(false);
  if (open !== seen) {
    setSeen(open);
    if (open) setQ("");
  }
  const list = useMemo(() => {
    const words = q.trim().toLowerCase();
    return people
      .filter((u) => !taken.has(u.id))
      .filter((u) => !words || u.name.toLowerCase().split(/\s+/).some((w) => w.startsWith(words)) || u.name.toLowerCase().startsWith(words) || u.handle.toLowerCase().startsWith(words.replace(/^@/, "")))
      .sort((a, b) => a.name.localeCompare(b.name))
      .slice(0, 60);
  }, [people, taken, q]);
  return (
    <PickerSheet open={open} onClose={onClose} title={t("status.mention.add")} layer="z-[80]">
      <label data-search-field className="search-field flex h-11 items-center gap-2.5 rounded-full px-4">
        <Search size={17} strokeWidth={2} className="shrink-0 text-muted-foreground" aria-hidden />
        <input autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("common.search")} aria-label={t("common.search")} className="h-full min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-muted-foreground" />
      </label>
      <ul className="no-scrollbar -mx-2 mt-3 max-h-[min(52dvh,420px)] overflow-y-auto overscroll-contain" aria-label={t("status.mention.list")}>
        {list.map((u) => (
          <li key={u.id}>
            <button type="button" onClick={() => onPick(u)} className="flex w-full items-center gap-3 rounded-2xl px-2 py-2 text-start transition-colors hover:bg-foreground/[0.065]">
              <Avatar name={u.name} hue={u.hue} photo={u.photo} size={40} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[15px] font-medium">{u.name}</span>
                <span className="block truncate text-[13px] text-muted-foreground" dir="ltr">
                  @{u.handle}
                </span>
              </span>
            </button>
          </li>
        ))}
        {list.length === 0 && <li className="px-2 py-6 text-center text-[14px] text-muted-foreground">{t("calls.pick.noMatch")}</li>}
      </ul>
    </PickerSheet>
  );
}
