"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import * as motion from "motion/react-m";
import type { Status } from "@/lib/types";
import type { Translate } from "@/lib/i18n";
import { EASE } from "./motion";

// The status ring: a picture inside a ring, the same wherever an update shows. A person with an update you have not seen
// has the solid ink ring; once seen it turns to a thin grey ring. Updates.tsx draws the ring round your own picture and
// the people's pictures, so the Updates tab icon and its empty picture (components/parley/nav-glyphs.tsx, public/empty)
// are the same drawing as this ring.

const GREY = "color-mix(in oklab, var(--foreground) 22%, transparent)";
const LIVE = "linear-gradient(135deg, var(--fresh) 0%, var(--fresh-ink) 100%)";
// The ring of a close friends update: green, as its mark is (app/globals.css, --close).
const CLOSE = "linear-gradient(135deg, var(--close-ring-a) 0%, var(--close-ring-b) 100%)";

// What an update is, in a word or a few: the text, or the kind of picture or sound it is. Used for labels.
export function describeStatus(s: Status, t: Translate): string {
  if (s.meta?.undecryptable) return t("thread.waiting");
  if (s.kind === "photo") return s.meta?.collage ? t("status.tile.collage") : t("status.tile.photo");
  if (s.kind === "video") return t("status.tile.video");
  if (s.kind === "voice") return t("status.tile.voice");
  const sticker = s.meta?.sticker;
  return s.body || (sticker?.kind === "question" ? sticker.prompt : sticker?.kind === "poll" ? sticker.question : "");
}

export type RingTone = "live" | "seen" | "none" | "sending" | "failed";

// A comet that runs once round a live ring, just outside it: a tail of the ring's own colour, a bright head, and nothing
// else. The mask keeps it to a thin band beside the ring, so it never crosses the picture.
const COMET = "conic-gradient(from 0deg, transparent 0deg 215deg, var(--fresh) 318deg, var(--fresh-ink) 346deg, transparent 360deg)";
const CLOSE_COMET = "conic-gradient(from 0deg, transparent 0deg 215deg, var(--close-ring-b) 318deg, var(--close-ring-a) 346deg, transparent 360deg)";
const COMET_BAND = "radial-gradient(farthest-side, transparent calc(100% - 4px), #000 calc(100% - 1px))";

// The ring in pieces, one for each update, with the same small gap between each: drawn as strokes round one circle (SVG), so
// every piece is exactly as long as the others, the line is the same width all the way round, and its ends are smooth at any
// size. Each piece ends round, not cut square. The pieces go round from the top, oldest first; those not yet seen are in the
// update's colour, those seen grey. One update is a whole ring (the caller draws that itself).
const PIECE_GAP_PX = 3.4;
function RingPieces({ viewed, width, close = false, shown = true, className }: { viewed: readonly boolean[]; width: number; close?: boolean; shown?: boolean; className?: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState(0);
  const grad = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Its own box, untouched by any scale it is shown at (a row rising in, a picture pressed).
    const ro = new ResizeObserver((entries) => setSize(entries[0]?.contentRect.width ?? 0));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const n = viewed.length;
  const r = Math.max(0, size / 2 - width / 2);
  const around = 2 * Math.PI * r;
  const each = around / Math.max(1, n);
  // A round end reaches half the line's width past where the stroke stops, at both ends: taken off each piece's length, so
  // the gap between two ends is still the gap.
  const dash = Math.max(0.01, each - PIECE_GAP_PX - width);
  return (
    <svg ref={ref} aria-hidden className={cn("pointer-events-none absolute overflow-visible transition-opacity duration-500", className)} style={{ opacity: shown ? 1 : 0 }}>
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: close ? "var(--close-ring-a)" : "var(--fresh)" }} />
          <stop offset="1" style={{ stopColor: close ? "var(--close-ring-b)" : "var(--fresh-ink)" }} />
        </linearGradient>
      </defs>
      {size > 0 &&
        viewed.map((seen, i) => (
          <circle
            key={i}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth={width}
            style={{ stroke: seen ? GREY : `url(#${grad})` }}
            strokeLinecap="round"
            strokeDasharray={`${dash} ${around - dash}`}
            // From the top, going round: each piece starts half a gap (and its round end) after its share begins.
            strokeDashoffset={-(i * each + PIECE_GAP_PX / 2 + width / 2) + around / 4}
            className="transition-[stroke] duration-500"
          />
        ))}
    </svg>
  );
}
const split = (segments: readonly boolean[] | undefined): segments is readonly boolean[] => !!segments && segments.length > 1;

// The ring filling round as an update goes up: a grey ring with the update's colour drawn round it from the top, its leading
// end round (as the pieces' are), easing from one step to the next when `ease` is on.
function RingFill({ fill, ease, shown }: { fill: number; ease: boolean; shown: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const [size, setSize] = useState(0);
  const grad = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => setSize(entries[0]?.contentRect.width ?? 0));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const width = 2.5;
  const r = Math.max(0, size / 2 - width / 2);
  const around = 2 * Math.PI * r;
  // A round end reaches past the stroke's end by half its width: the arc is drawn that much shorter at each end, so a full
  // ring closes exactly and a nearly empty one is a short round mark, not a blob.
  const arc = Math.max(0, Math.min(1, fill)) * around;
  const drawn = fill >= 1 ? around : Math.max(0.01, arc - width);
  return (
    <svg ref={ref} aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible transition-opacity duration-500" style={{ opacity: shown ? 1 : 0 }}>
      <defs>
        <linearGradient id={grad} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" style={{ stopColor: "var(--fresh)" }} />
          <stop offset="1" style={{ stopColor: "var(--fresh-ink)" }} />
        </linearGradient>
      </defs>
      {size > 0 && (
        <>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={width} style={{ stroke: GREY }} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            strokeWidth={width}
            strokeLinecap={fill >= 1 ? "butt" : "round"}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            strokeDasharray={`${drawn} ${around}`}
            strokeDashoffset={fill >= 1 ? 0 : -width / 2}
            style={{ stroke: `url(#${grad})`, transition: ease ? `stroke-dasharray ${FILL_MS}ms cubic-bezier(0.22, 1, 0.36, 1)` : undefined }}
          />
        </>
      )}
    </svg>
  );
}

// While an update goes up, the ring fills round with it; the fill follows the upload on a short ease rather than jumping from
// step to step, and once it is up the ring fills the rest of the way before it turns to the update's colour.
const FILL_MS = 420;

// A picture in its ring. The rings are layers that fade into each other, so a person's ring turns grey as it is seen.
// With `orbit`, a live ring has its comet run round once as it appears (the caller leaves it off for reduced motion).
// `close`: the newest update is for close friends, so a live ring is green. `segments`: one entry for each live update,
// oldest first, true where it has been seen: the ring is drawn in that many pieces.
// Only the ring itself: what is between it and the picture is whatever the row stands on, never a line of its own colour.
const RING_BAND = "radial-gradient(farthest-side, transparent calc(100% - 2.5px), #000 calc(100% - 2.5px))";
export function StoryRing({ tone, progress = 0, orbit = false, close = false, segments, grow = false, children }: { tone: RingTone; progress?: number; orbit?: boolean; close?: boolean; segments?: readonly boolean[]; grow?: boolean; children: ReactNode }) {
  // The fill drawn over the ring for a moment (0 to 1), or null: just sent, the ring completes its fill before it turns to the
  // update's colour; and with `grow` (your own ring), one shared too quickly to be seen going up still fills round once.
  const [fillAt, setFillAt] = useState<number | null>(null);
  const was = useRef({ tone, count: segments?.length ?? 0 });
  // Updates that arrive as the page first fills (from the device's copy, or the server) aren't new: no fill for them.
  const [bornAt] = useState(() => (typeof performance === "undefined" ? 0 : performance.now()));
  useEffect(() => {
    const before = was.current;
    const count = segments?.length ?? 0;
    was.current = { tone, count };
    const fromSending = before.tone === "sending" && tone !== "sending" && tone !== "failed";
    const added = grow && tone === "live" && before.tone !== "sending" && count > before.count && performance.now() - bornAt > 1500;
    if (!fromSending && !added) return;
    let raf = 0;
    if (fromSending) setFillAt(1);
    else {
      setFillAt(0);
      raf = requestAnimationFrame(() => (raf = requestAnimationFrame(() => setFillAt(1))));
    }
    const id = window.setTimeout(() => setFillAt(null), FILL_MS + (fromSending ? 80 : 140));
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(id);
    };
  }, [tone, segments?.length, grow, bornAt]);
  const shownTone: RingTone = fillAt !== null ? "sending" : tone;
  // The fill eases only from one sending draw to the next: coming up it starts where it is (it never unwinds from the last
  // fill), and going it stays full as it fades.
  const [prevShown, setPrevShown] = useState(shownTone);
  if (prevShown !== shownTone) setPrevShown(shownTone);
  const easeFill = shownTone === "sending" && prevShown === "sending" && fillAt !== 0;
  const fill = shownTone === "sending" ? (fillAt ?? Math.max(0.04, Math.min(1, progress))) : 1;
  const pieces = split(segments);
  const layer = (on: boolean, style: CSSProperties) => <span aria-hidden className="absolute inset-0 rounded-full transition-opacity duration-500" style={{ ...style, WebkitMaskImage: RING_BAND, maskImage: RING_BAND, opacity: on ? 1 : 0 }} />;
  const whole = !pieces || shownTone === "sending" || shownTone === "failed";
  return (
    <span className="relative grid shrink-0 place-items-center rounded-full p-[2.5px]" data-ring-close={close && tone === "live" ? "" : undefined} data-ring-pieces={pieces ? segments.length : undefined}>
      {layer(whole && shownTone === "live" && !close, { background: LIVE })}
      {layer(whole && shownTone === "live" && close, { background: CLOSE })}
      {layer(whole && shownTone === "seen", { background: GREY })}
      {pieces && <RingPieces viewed={segments} width={2.5} close={close} shown={shownTone === "live" || shownTone === "seen"} className="inset-0 size-full" />}
      {layer(shownTone === "failed", { background: "var(--danger)" })}
      <RingFill fill={fill} ease={easeFill} shown={shownTone === "sending"} />
      {orbit && tone === "live" && (
        <motion.span
          aria-hidden
          className="absolute -inset-[4px] rounded-full"
          style={{ background: close ? CLOSE_COMET : COMET, WebkitMaskImage: COMET_BAND, maskImage: COMET_BAND }}
          initial={{ rotate: 0, opacity: 1 }}
          animate={{ rotate: 360, opacity: 0 }}
          transition={{ rotate: { duration: 1.1, ease: EASE }, opacity: { duration: 1.1, times: [0, 0.6, 1], ease: "linear" } }}
        />
      )}
      <span className="relative grid place-items-center rounded-full p-[2.5px]">{children}</span>
    </span>
  );
}

// A thin ring round a picture that is already in place (a chat's row, a chat's header), drawn just outside it so nothing around
// it moves: the update colours while there is one you haven't seen, a faint grey once you've seen them all, as WhatsApp marks a
// contact's status. It fades in and between the two.
const HALO_BAND = "radial-gradient(farthest-side, transparent calc(100% - 2px), #000 calc(100% - 2px))";
// `segments`: one entry for each of their live updates, oldest first, true where seen: the halo is drawn in that many pieces,
// the ones not yet seen in the update's colour and the ones seen in grey.
export function StatusHalo({ ring, segments, children }: { ring: "new" | "seen" | null; segments?: readonly boolean[]; children: ReactNode }) {
  const pieces = split(segments);
  return (
    <span className="relative grid shrink-0 place-items-center rounded-full" data-status-ring={ring ?? undefined} data-ring-pieces={pieces ? segments.length : undefined}>
      {children}
      {pieces ? (
        <RingPieces viewed={segments} width={2} shown={!!ring} className="-inset-[4px] size-[calc(100%+8px)]" />
      ) : (
        <span
          aria-hidden
          className="pointer-events-none absolute -inset-[4px] rounded-full transition-opacity duration-500"
          style={{ background: ring === "seen" ? GREY : LIVE, WebkitMaskImage: HALO_BAND, maskImage: HALO_BAND, opacity: ring ? 1 : 0 }}
        />
      )}
    </span>
  );
}

