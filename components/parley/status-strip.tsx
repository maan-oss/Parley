"use client";

import type { ReactNode } from "react";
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

// A picture in its ring. The rings are layers that fade into each other, so a person's ring turns grey as it is seen.
// With `orbit`, a live ring has its comet run round once as it appears (the caller leaves it off for reduced motion).
// `close`: the newest update is for close friends, so a live ring is green.
export function StoryRing({ tone, progress = 0, orbit = false, close = false, children }: { tone: RingTone; progress?: number; orbit?: boolean; close?: boolean; children: ReactNode }) {
  const layer = (on: boolean, background: string) => <span aria-hidden className="absolute inset-0 rounded-full transition-opacity duration-500" style={{ background, opacity: on ? 1 : 0 }} />;
  return (
    <span className="relative grid shrink-0 place-items-center rounded-full p-[2.5px]" data-ring-close={close && tone === "live" ? "" : undefined}>
      {layer(tone === "live" && !close, LIVE)}
      {layer(tone === "live" && close, CLOSE)}
      {layer(tone === "seen", GREY)}
      {layer(tone === "failed", "var(--danger)")}
      {layer(tone === "sending", `conic-gradient(var(--fresh) ${Math.max(0.04, progress) * 360}deg, ${GREY} 0)`)}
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
export function StatusHalo({ ring, children }: { ring: "new" | "seen" | null; children: ReactNode }) {
  return (
    <span className="relative grid shrink-0 place-items-center rounded-full" data-status-ring={ring ?? undefined}>
      {children}
      <span
        aria-hidden
        className="pointer-events-none absolute -inset-[4px] rounded-full transition-opacity duration-500"
        style={{ background: ring === "seen" ? GREY : LIVE, WebkitMaskImage: HALO_BAND, maskImage: HALO_BAND, opacity: ring ? 1 : 0 }}
      />
    </span>
  );
}

