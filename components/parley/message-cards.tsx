"use client";

import "./x-motion.css";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PauseMark, PlayMark } from "./play-marks";
import { Check, Music2, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { LinkPreview, Message } from "@/lib/types";
import { useI18n } from "./i18n";
import { RollText } from "./roll-text";

// Messages that are more than words: a song with its cover, and a poll's answers
// (native/android ui/thread/Cards.kt). Each moves only when something about it does.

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

// The cover, edge to edge, melting into its own colours at the foot, where the song's name, whose it is and a glass key stand. Playing,
// the cover comes a little closer and a line to follow and move along it opens under the name.
export function SongCard({ cover, title, by, playing, progress, seconds, label, onKey, onSeek, start, stamp, className }: { cover?: string; title: string; by: string; playing: boolean; progress?: number; seconds?: number; label: string; onKey: () => void; onSeek?: (at: number) => void; start?: ReactNode; stamp?: ReactNode; className?: string }) {
  const { format } = useI18n();
  const deep = useDeep(cover);
  const line = useRef<HTMLSpanElement>(null);
  const [held, setHeld] = useState<number | null>(null);
  const open = progress !== undefined;
  const at = held ?? progress ?? 0;
  const under = (x: number) => {
    const r = line.current!.getBoundingClientRect();
    return Math.min(1, Math.max(0, (x - r.left) / r.width));
  };
  const time = (s: number) => <span className="tabular-nums">{format.callDuration(Math.round(s))}</span>;
  return (
    <div className={cn("song", className)} data-open={open ? "" : undefined} data-playing={playing ? "" : undefined} data-song style={{ background: `linear-gradient(160deg, ${deep[0]}, ${deep[1]})` }}>
      {cover ? (
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img aria-hidden src={cover} alt="" className="song-melt" draggable={false} />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cover} alt="" className="song-art" draggable={false} />
        </>
      ) : (
        <span aria-hidden className="song-bare">
          <Music2 size={76} strokeWidth={1.5} />
        </span>
      )}
      <span aria-hidden className="song-shade" />
      <span className="song-words">
        <span dir="auto" className="block truncate text-[16.5px] leading-[21px] font-semibold tracking-[-0.01em]">{title}</span>
        <span dir="auto" className="block truncate text-[13.5px] leading-[18px] text-white/75">{by}</span>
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
        <span className="swap-mark col-start-1 row-start-1" data-off={playing ? "" : undefined}>
          <PlayMark size={19} />
        </span>
        <span className="swap-mark col-start-1 row-start-1" data-off={playing ? undefined : ""}>
          <PauseMark size={19} />
        </span>
      </button>
      {onSeek && (
        <span
          className="song-line"
          data-held={held !== null ? "" : undefined}
          onPointerDown={(e) => {
            if (!open) return;
            e.stopPropagation();
            e.currentTarget.setPointerCapture(e.pointerId);
            setHeld(under(e.clientX));
          }}
          onPointerMove={(e) => held !== null && setHeld(under(e.clientX))}
          onPointerUp={(e) => {
            if (held === null) return;
            onSeek(under(e.clientX));
            setHeld(null);
          }}
          onPointerCancel={() => setHeld(null)}
        >
          <span ref={line} className="song-track">
            <i style={{ width: `${at * 100}%` }} />
          </span>
        </span>
      )}
      <span className="song-foot">
        <span className="min-w-0 truncate">{open && seconds ? <>{time(at * seconds)} / {time(seconds)}</> : seconds ? time(seconds) : start}</span>
        <span className="card-stamp shrink-0">{stamp}</span>
      </span>
    </div>
  );
}

// A link to a song. It plays where it lives, so the key opens it there.
export function SongLink({ preview, stamp, className }: { preview: LinkPreview; stamp?: ReactNode; className?: string }) {
  const { t } = useI18n();
  return (
    <a href={preview.url} target="_blank" rel="noopener noreferrer nofollow" className={cn("block", className)}>
      <SongCard cover={preview.image} title={preview.title} by={songBy(preview)} playing={false} start={preview.site} stamp={stamp} label={t("thread.voice.play")} onKey={() => window.open(preview.url, "_blank", "noopener,noreferrer")} />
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
  const { t } = useI18n();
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
      // On every frame while it plays, so its line glides.
      const follow = () => {
        if (a.paused || a.ended) return;
        if (a.duration > 0) setProgress(a.currentTime / a.duration);
        requestAnimationFrame(follow);
      };
      a.onplay = () => {
        setPlaying(true);
        follow();
      };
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
  const seek = (to: number) => {
    const a = audio.current;
    if (!a || !(a.duration > 0)) return;
    a.currentTime = to * a.duration;
    setProgress(to);
  };
  return <SongCard cover={song.art} title={song.title} by={song.artist ?? ""} playing={playing} progress={playing || progress > 0 ? progress : undefined} seconds={length > 0 ? length : undefined} label={playing ? t("thread.voice.pause") : t("thread.voice.play")} onKey={toggle} onSeek={seek} stamp={stamp} />;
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
