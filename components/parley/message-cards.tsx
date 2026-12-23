"use client";

import "./x-motion.css";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Car, Check, Footprints, Pause, Play, Receipt, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/money";
import { splitCosts } from "@/lib/plan-costs";
import type { LinkPreview, Message } from "@/lib/types";
import { useI18n } from "./i18n";
import { Avatar, useReduceMotion } from "./ui";
import { useApp } from "./provider";
import { RollText } from "./roll-text";
import type { PlanPerson } from "./plan-live";

// Messages that are more than words: a song with its record, a plan's bill, a poll's answers, and how long someone on the way
// still needs (native/android ui/thread/Cards.kt). Each moves only when something about it does.

// ----- A song -----

const SONG_HOSTS = /^(?:open\.spotify\.com|(?:geo\.)?music\.apple\.com|(?:m\.|on\.)?soundcloud\.com|(?:www\.)?deezer\.com|(?:listen\.)?tidal\.com|music\.youtube\.com|music\.amazon\.[a-z.]+|[a-z0-9-]+\.bandcamp\.com|(?:www\.)?jiosaavn\.com|(?:www\.)?gaana\.com)$/i;
// Whether a link goes to a song or an album on one of the music services.
export function isSong(url: string): boolean {
  try {
    return SONG_HOSTS.test(new URL(url).hostname);
  } catch {
    return false;
  }
}
// "Petit Biscuit · Song · 2015": only whose it is.
export function songBy(p: LinkPreview): string {
  const first = (p.description ?? "")
    .split(/ [·•] /)
    .map((s) => s.trim())
    .find((s) => s && !/^song$/i.test(s) && !s.startsWith("Listen") && s !== p.title && s.length < 60);
  return first ?? p.site ?? new URL(p.url).hostname.replace(/^www\./, "");
}

// A cover's two colours, from its two halves, brought down dark enough for white words. The picture is on Parley's own address.
const PLAIN: [string, string] = ["#3a342c", "#1e1b17"];
function useDeep(src: string | undefined): [string, string] {
  const [deep, setDeep] = useState<{ src: string; two: [string, string] } | null>(null);
  useEffect(() => {
    if (!src) return;
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = c.height = 6;
      const g = c.getContext("2d", { willReadFrequently: true });
      if (!g) return;
      try {
        g.drawImage(img, 0, 0, 6, 6);
        const px = g.getImageData(0, 0, 6, 6).data;
        const half = (from: number, light: number) => {
          let [r, gr, b, w] = [0, 0, 0, 0];
          for (let y = 0; y < 6; y++)
            for (let x = from; x < from + 3; x++) {
              const i = (y * 6 + x) * 4;
              const max = Math.max(px[i], px[i + 1], px[i + 2]);
              const k = 0.08 + (max - Math.min(px[i], px[i + 1], px[i + 2])) / 255;
              r += px[i] * k;
              gr += px[i + 1] * k;
              b += px[i + 2] * k;
              w += k;
            }
          const k = (light * 255) / Math.max(1, Math.max(r, gr, b) / w);
          return `rgb(${[r, gr, b].map((v) => Math.round(Math.min(255, (v / w) * k))).join(" ")})`;
        };
        setDeep({ src, two: [half(0, 0.4), half(3, 0.26)] });
      } catch {
        // A picture that can't be read keeps the plain ground.
      }
    };
    img.src = src;
  }, [src]);
  return deep && deep.src === src ? deep.two : PLAIN;
}

// Its cover, its name and whose it is. Played, the card grows, the cover with it, and the record slides out from behind the cover
// and turns; paused, it runs down and stops; closed, it slides back in.
export function SongCard({ cover, title, by, open, turning, progress, label, onKey, className }: { cover?: string; title: string; by: string; open: boolean; turning: boolean; progress?: number; label: string; onKey: () => void; className?: string }) {
  const deep = useDeep(cover);
  const reduce = useReduceMotion();
  const face = useRef<HTMLSpanElement>(null);
  const spin = useRef({ angle: 0, speed: 0 });
  useEffect(() => {
    if (reduce) return;
    let raf = 0;
    let last = performance.now();
    const s = spin.current;
    const go = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // A record doesn't start or stop at once.
      s.speed += ((turning ? 200 : 0) - s.speed) * (1 - Math.exp(-dt * (turning ? 3.2 : 4.2)));
      s.angle = (s.angle + s.speed * dt) % 360;
      if (face.current) face.current.style.transform = `rotate(${s.angle.toFixed(2)}deg)`;
      if (turning || s.speed > 0.5) raf = requestAnimationFrame(go);
    };
    raf = requestAnimationFrame(go);
    return () => cancelAnimationFrame(raf);
  }, [turning, reduce]);
  return (
    <div className={cn("song w-[258px] max-w-full", className)} data-open={open ? "" : undefined} data-song style={{ background: `linear-gradient(135deg, ${deep[0]}, ${deep[1]})` }}>
      <span aria-hidden className="song-disc">
        <span ref={face} className="song-label">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {cover && <img src={cover} alt="" className="size-full object-cover" />}
        </span>
        <span className="song-hole" />
      </span>
      <span aria-hidden className="song-sleeve" style={{ background: `color-mix(in srgb, ${deep[0]} 80%, white)` }}>
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt="" className="size-full object-cover" draggable={false} />
        ) : (
          <svg viewBox="0 0 100 100" className="size-full" fill="none" stroke="#fff" strokeOpacity={0.22} strokeWidth={1.6}>
            {[15.5, 23, 30.5, 38, 45.5].map((r) => (
              <circle key={r} cx={50} cy={50} r={r} />
            ))}
          </svg>
        )}
      </span>
      <span className="song-words">
        <span dir="auto" className="block truncate text-[14.5px] leading-[19px] font-semibold">{title}</span>
        <span dir="auto" className="block truncate text-[12.5px] leading-[17px] text-white/72">{by}</span>
      </span>
      <button
        type="button"
        aria-label={label}
        className="song-key hit-area"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onKey();
        }}
      >
        {progress !== undefined && (
          <svg viewBox="0 0 36 36" aria-hidden className={cn("absolute inset-0 -rotate-90 transition-opacity duration-300", !open && "opacity-0")} fill="none" stroke="#fff" strokeWidth={2} strokeLinecap="round">
            <circle cx={18} cy={18} r={17} pathLength={100} strokeDasharray={`${progress * 100} 200`} />
          </svg>
        )}
        <span className="swap-mark col-start-1 row-start-1" data-off={turning ? "" : undefined}>
          <Play size={16} fill="currentColor" strokeWidth={0} className="ms-0.5" />
        </span>
        <span className="swap-mark col-start-1 row-start-1" data-off={turning ? undefined : ""}>
          <Pause size={16} fill="currentColor" strokeWidth={0} />
        </span>
      </button>
    </div>
  );
}

// A link to a song. It plays where it lives, so the key opens it there; its record comes out to meet that.
export function SongLink({ preview, className }: { preview: LinkPreview; className?: string }) {
  const { t } = useI18n();
  const [out, setOut] = useState(false);
  useEffect(() => {
    if (!out) return;
    const back = window.setTimeout(() => setOut(false), 7000);
    return () => window.clearTimeout(back);
  }, [out]);
  return (
    <a href={preview.url} target="_blank" rel="noopener noreferrer nofollow" className={cn("block", className)}>
      <SongCard
        cover={preview.image}
        title={preview.title}
        by={songBy(preview)}
        open={out}
        turning={out}
        label={t("thread.voice.play")}
        className="w-full"
        onKey={() => {
          if (out) return setOut(false);
          setOut(true);
          window.open(preview.url, "_blank", "noopener,noreferrer");
        }}
      />
    </a>
  );
}

// The song a voice message really is, when it was sent as a file: its name, whose it is and its small cover.
export interface Song {
  title: string;
  artist?: string;
  art?: string;
}
export function songIn(m: Message): Song | null {
  const s = m.meta.song as Partial<Song> | undefined;
  if (!s || typeof s.title !== "string" || !s.title.trim()) return null;
  const art = typeof s.art === "string" && s.art.startsWith("data:image/") && s.art.length < 60_000 ? s.art : undefined;
  return { title: s.title.trim().slice(0, 120), artist: typeof s.artist === "string" ? s.artist.trim().slice(0, 120) : undefined, art };
}

let sounding: HTMLAudioElement | null = null;
// A song sent as a file: it plays here, one at a time.
export function SongFile({ m, song, stamp }: { m: Message; song: Song; stamp: ReactNode }) {
  const { t, format } = useI18n();
  const audio = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [length, setLength] = useState(m.meta.duration ?? 0);
  useEffect(
    () => () => {
      audio.current?.pause();
    },
    [],
  );
  const toggle = () => {
    if (!m.meta.src) return;
    if (!audio.current) {
      const a = new Audio(m.meta.src);
      a.onloadedmetadata = () => Number.isFinite(a.duration) && a.duration > 0 && setLength(a.duration);
      a.ontimeupdate = () => a.duration > 0 && setProgress(a.currentTime / a.duration);
      a.onplay = () => setPlaying(true);
      a.onpause = () => setPlaying(false);
      a.onended = () => {
        setPlaying(false);
        setProgress(0);
        a.currentTime = 0;
      };
      audio.current = a;
    }
    const a = audio.current;
    if (!a.paused) return a.pause();
    if (sounding !== a) sounding?.pause();
    sounding = a;
    void a.play().catch(() => setPlaying(false));
  };
  const time = length > 0 ? format.callDuration(Math.round(length)) : "";
  return (
    <div>
      <SongCard cover={song.art} title={song.title} by={[song.artist, time].filter(Boolean).join(" · ")} open={playing || progress > 0} turning={playing} progress={progress} label={playing ? t("thread.voice.pause") : t("thread.voice.play")} onKey={toggle} />
      <div className="flex justify-end px-[7px] pt-1 pb-0.5">{stamp}</div>
    </div>
  );
}

// ----- A poll's answer -----

// The row fills from its start to its share of the votes, its number rolls to the new one, and its mark takes its tick.
export function PollBar({ share, count, on, multi, mine, tone, children }: { share: number; count: string | null; on: boolean; multi: boolean; mine: boolean; tone?: "right" | "wrong"; children: ReactNode }) {
  const lit = on || tone === "right";
  const hue = tone === "right" ? "#22A06B" : tone === "wrong" ? "#E5484D" : null;
  return (
    <span className="relative flex min-h-[42px] w-full items-center gap-2.5 overflow-hidden rounded-[12px] bg-current/[0.055] px-[11px] py-[9px] text-start">
      <span aria-hidden className="poll-fill" style={{ width: `${share * 100}%`, backgroundColor: `color-mix(in srgb, ${hue ?? "currentColor"} ${on || tone ? 20 : 10}%, transparent)` }} />
      <span className={cn("relative grid size-5 shrink-0 place-items-center border-[1.5px] transition-[background-color,border-color] duration-200", multi ? "rounded-[6px]" : "rounded-full", lit ? "border-transparent" : "border-current/40")} style={lit ? { backgroundColor: hue ?? "currentColor" } : undefined}>
        <span className="swap-mark grid place-items-center" data-off={lit ? undefined : ""}>
          {tone === "wrong" ? <X size={12} strokeWidth={3} className="text-white" /> : <Check size={12} strokeWidth={3} className={tone ? "text-white" : mine ? "text-(--bubble-out)" : "text-(--bubble-in)"} />}
        </span>
      </span>
      <span className="relative min-w-0 flex-1">{children}</span>
      {count !== null && <RollText text={count} className="shrink-0 text-[13px] leading-[20px] font-semibold opacity-75" />}
    </span>
  );
}

// ----- A plan's bill -----

// What a plan has cost so far: the whole, turning over to what each person's share is, then the ones who have paid their share
// back, one after another. Nothing while nobody has paid for anything.
export function PlanBill({ people, currency }: { people: PlanPerson[]; currency: string }) {
  const { t, locale } = useI18n();
  const { state } = useApp();
  const reduce = useReduceMotion();
  const split = splitCosts(people.filter((p) => !p.waiting));
  const back = people.flatMap((p) => (p.answer.settled ?? []).map((s) => ({ who: p.who, name: p.answer.name, cents: s.cents }))).slice(-4);
  const [step, setStep] = useState(0);
  const has = split.total > 0;
  useEffect(() => {
    if (!has) return;
    const waits = reduce ? [[0, 9]] : [[900, 1], ...[0, 1, 2, 3].map((i) => [1600 + i * 420, 2 + i]), [3400, 9]];
    const timers = waits.map(([ms, to]) => window.setTimeout(() => setStep(to), ms));
    return () => timers.forEach((x) => window.clearTimeout(x));
  }, [has, reduce]);
  if (!has) return null;
  const money = (n: number) => formatPrice(n, currency, locale);
  const share = split.heads > 1 && split.each > 0;
  return (
    <span className="block px-3.5 pt-3 pb-1" data-plan-bill>
      <span className="flex items-center justify-between gap-2">
        <RollText text={money(share && step >= 1 ? split.each : split.total)} className="text-[25px] leading-[31px] font-bold" />
        <Receipt size={17} strokeWidth={1.8} aria-hidden className="shrink-0 opacity-60" />
      </span>
      {share && <span className="block truncate text-[12.5px] leading-[17px] opacity-70">{t("chats.plan.costsEach", { total: money(split.total), each: money(split.each) })}</span>}
      {back.map((p, i) => (
        <span key={i} className="bill-row" data-in={step >= 2 + i ? "" : undefined}>
          <span className="block">
            <span className="flex items-center gap-2.5 pt-[7px]">
              <Avatar name={p.name} hue={state.users[p.who]?.hue ?? 30} photo={state.users[p.who]?.photo} size={26} />
              <span dir="auto" className="min-w-0 flex-1 truncate text-[13.5px] font-medium">{p.name}</span>
              <span className="text-[13.5px] font-semibold tabular-nums">{money(p.cents)}</span>
              <Check size={14} strokeWidth={2.6} aria-hidden className="opacity-75" />
            </span>
          </span>
        </span>
      ))}
    </span>
  );
}

// ----- Someone on the way -----

// How long someone sharing their way still needs, from how fast they have really come closer since this page began watching.
// There is no road map to ask, so it says nothing until they have moved enough to tell.
const seen = new Map<string, { at: number; left: number; lastAt: number; last: number }>();
export function EtaChip({ id, left, at }: { id: string; left: number; at: number }) {
  const { locale } = useI18n();
  let s = seen.get(id);
  if (!s) seen.set(id, (s = { at, left, lastAt: at, last: left }));
  if (at >= s.lastAt) {
    s.lastAt = at;
    s.last = left;
  }
  const took = (s.lastAt - s.at) / 1000;
  const gone = s.left - s.last;
  if (took < 45 || gone < 60) return null;
  const minutes = Math.ceil(s.last / (gone / took) / 60);
  if (minutes < 1 || minutes > 600) return null;
  const Mark = gone / took > 3.5 ? Car : Footprints;
  return (
    <span className="absolute start-2 top-2 z-[2] flex h-6 items-center gap-[5px] rounded-full bg-black/60 px-[9px] text-[12px] font-semibold text-white" data-eta={minutes}>
      <Mark size={13} strokeWidth={2} aria-hidden />
      <RollText text={new Intl.NumberFormat(locale, { style: "unit", unit: "minute", unitDisplay: "short" }).format(minutes)} />
    </span>
  );
}
