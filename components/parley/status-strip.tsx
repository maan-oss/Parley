"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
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

// The ring in pieces, one for each update, with a small gap between them: a mask for the pieces not yet seen (drawn in the
// update's colour) and one for those seen (drawn grey), as conic gradients from the top, going round with the oldest first.
// One update is a whole ring (no masks). The gap is a few degrees, a little less the more pieces there are.
function pieceMasks(viewed: readonly boolean[] | undefined): { fresh?: string; seen?: string } {
  const n = viewed?.length ?? 0;
  if (!viewed || n < 2) return {};
  const gap = n > 24 ? 3 : n > 12 ? 4.5 : 7;
  const seg = 360 / n;
  const mask = (want: boolean) =>
    `conic-gradient(${viewed
      .map((v, i) => {
        const a = (i * seg + gap / 2).toFixed(2);
        const b = ((i + 1) * seg - gap / 2).toFixed(2);
        const c = v === want ? "#000" : "transparent";
        return `transparent ${(i * seg).toFixed(2)}deg ${a}deg, ${c} ${a}deg ${b}deg, transparent ${b}deg ${((i + 1) * seg).toFixed(2)}deg`;
      })
      .join(", ")})`;
  return { fresh: mask(false), seen: mask(true) };
}
const masked = (style: CSSProperties, ...masks: (string | undefined)[]): CSSProperties => {
  const list = masks.filter((m): m is string => !!m);
  if (!list.length) return style;
  const image = list.join(", ");
  const many = list.length > 1;
  return { ...style, WebkitMaskImage: image, maskImage: image, ...(many ? { WebkitMaskComposite: "source-in", maskComposite: "intersect" } : null) };
};

// While an update goes up, the ring fills round with it; the fill follows the upload on a short ease rather than jumping from
// step to step, and once it is up the ring fills the rest of the way before it turns to the update's colour.
const FILL_MS = 420;

// A picture in its ring. The rings are layers that fade into each other, so a person's ring turns grey as it is seen.
// With `orbit`, a live ring has its comet run round once as it appears (the caller leaves it off for reduced motion).
// `close`: the newest update is for close friends, so a live ring is green. `segments`: one entry for each live update,
// oldest first, true where it has been seen: the ring is drawn in that many pieces.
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
  const pieces = pieceMasks(segments);
  const anyFresh = !segments || segments.some((v) => !v);
  const anySeen = !!segments && segments.length > 1 && segments.some((v) => v);
  const layer = (on: boolean, style: CSSProperties) => <span aria-hidden className="absolute inset-0 rounded-full transition-opacity duration-500" style={{ ...style, opacity: on ? 1 : 0 }} />;
  const liveOn = (shownTone === "live" || (shownTone === "seen" && !!segments && segments.length > 1)) && anyFresh;
  return (
    <span className="relative grid shrink-0 place-items-center rounded-full p-[2.5px]" data-ring-close={close && tone === "live" ? "" : undefined} data-ring-pieces={segments && segments.length > 1 ? segments.length : undefined}>
      {layer(liveOn && !close, masked({ background: LIVE }, pieces.fresh))}
      {layer(liveOn && close, masked({ background: CLOSE }, pieces.fresh))}
      {layer((shownTone === "seen" && !(segments && segments.length > 1)) || ((shownTone === "seen" || shownTone === "live") && anySeen), masked({ background: GREY }, pieces.seen))}
      {layer(shownTone === "failed", { background: "var(--danger)" })}
      {layer(shownTone === "sending", { background: `conic-gradient(var(--fresh) var(--ring-fill), ${GREY} 0)`, ["--ring-fill" as string]: `${fill * 360}deg`, transition: easeFill ? `--ring-fill ${FILL_MS}ms cubic-bezier(0.22, 1, 0.36, 1), opacity 500ms` : "opacity 500ms" })}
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
      <span className="relative grid place-items-center rounded-full bg-background p-[2.5px]">{children}</span>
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
  const split = !!segments && segments.length > 1;
  const pieces = pieceMasks(segments);
  const band = "pointer-events-none absolute -inset-[4px] rounded-full transition-opacity duration-500";
  return (
    <span className="relative grid shrink-0 place-items-center rounded-full" data-status-ring={ring ?? undefined} data-ring-pieces={split ? segments.length : undefined}>
      {children}
      {split ? (
        <>
          <span aria-hidden className={band} style={{ ...masked({ background: LIVE }, HALO_BAND, pieces.fresh), opacity: ring && segments.some((v) => !v) ? 1 : 0 }} />
          <span aria-hidden className={band} style={{ ...masked({ background: GREY }, HALO_BAND, pieces.seen), opacity: ring && segments.some((v) => v) ? 1 : 0 }} />
        </>
      ) : (
        <span aria-hidden className={band} style={{ background: ring === "seen" ? GREY : LIVE, WebkitMaskImage: HALO_BAND, maskImage: HALO_BAND, opacity: ring ? 1 : 0 }} />
      )}
    </span>
  );
}

