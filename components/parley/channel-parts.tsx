"use client";

import { Fragment } from "react";
import { cn } from "@/lib/cn";
import { hueGradient } from "@/lib/hues";
import { initials } from "@/lib/format";
import { linkPieces } from "@/lib/channel-text";

// A channel's mark: its picture, or its initials on the colour its name chose.
export function ChannelAvatar({ name, hue, photo, size = 44, className, official }: { name: string; hue: number; photo?: string; size?: number; className?: string; official?: boolean }) {
  if (photo && !official)
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={photo} alt="" aria-hidden draggable={false} data-avatar className={cn("shrink-0 rounded-full object-cover select-none", className)} style={{ width: size, height: size }} />
    );
  // Parley's own channel wears the app's mark, on the app's ink whatever the theme.
  if (official)
    return (
      <span aria-hidden data-avatar className={cn("grid shrink-0 place-items-center rounded-full bg-[#151311] ring-1 ring-white/10 select-none", className)} style={{ width: size, height: size }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/logo-white.svg" alt="" draggable={false} style={{ width: Math.round(size * 0.5), height: Math.round(size * 0.5) }} />
      </span>
    );
  return (
    <span
      aria-hidden
      data-avatar
      className={cn("grid shrink-0 place-items-center rounded-full font-semibold tracking-tight text-white select-none", className)}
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
