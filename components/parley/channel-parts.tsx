"use client";

import { Fragment } from "react";
import { cn } from "@/lib/cn";
import { hueGradient } from "@/lib/hues";
import { initials } from "@/lib/format";
import { linkPieces } from "@/lib/channel-text";

// A channel's mark: its initials on the colour its name chose. A channel has no photo.
export function ChannelAvatar({ name, hue, size = 44, className }: { name: string; hue: number; size?: number; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("grid shrink-0 place-items-center rounded-[30%] font-semibold tracking-tight text-white select-none", className)}
      style={{ width: size, height: size, background: hueGradient(hue), fontSize: Math.round(size * 0.38) }}
    >
      {initials(name) || "#"}
    </span>
  );
}

// A post's words: each line break kept, and each web address a link. Every piece is drawn as text, so nothing runs as markup.
export function LinkedText({ text }: { text: string }) {
  return (
    <>
      {linkPieces(text).map((piece, i) =>
        piece.kind === "link" ? (
          <a key={i} href={piece.href} target="_blank" rel="noopener noreferrer nofollow" className="break-words underline underline-offset-2 decoration-current/50">
            {piece.text}
          </a>
        ) : (
          <Fragment key={i}>{piece.text}</Fragment>
        ),
      )}
    </>
  );
}
