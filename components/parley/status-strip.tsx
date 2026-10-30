"use client";

import type { ReactNode } from "react";
import type { Status } from "@/lib/types";
import type { Translate } from "@/lib/i18n";

// The status ring: a picture inside a ring, the same wherever an update shows. A person with an update you have not seen
// has the solid ink ring; once seen it turns to a thin grey ring. Updates.tsx draws the ring round your own picture and
// the people's pictures, so the Updates tab icon and its empty picture (components/parley/nav-glyphs.tsx, public/empty)
// are the same drawing as this ring.

const GREY = "color-mix(in oklab, var(--foreground) 22%, transparent)";
const LIVE = "linear-gradient(135deg, var(--fresh) 0%, var(--fresh-ink) 100%)";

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

// A picture in its ring. The rings are layers that fade into each other, so a person's ring turns grey as it is seen.
export function StoryRing({ tone, progress = 0, children }: { tone: RingTone; progress?: number; children: ReactNode }) {
  const layer = (on: boolean, background: string) => <span aria-hidden className="absolute inset-0 rounded-full transition-opacity duration-500" style={{ background, opacity: on ? 1 : 0 }} />;
  return (
    <span className="relative grid shrink-0 place-items-center rounded-full p-[2.5px]">
      {layer(tone === "live", LIVE)}
      {layer(tone === "seen", GREY)}
      {layer(tone === "failed", "var(--danger)")}
      {layer(tone === "sending", `conic-gradient(var(--fresh) ${Math.max(0.04, progress) * 360}deg, ${GREY} 0)`)}
      <span className="relative grid place-items-center rounded-full bg-background p-[2.5px]">{children}</span>
    </span>
  );
}
