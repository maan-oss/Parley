"use client";

import { Fragment, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { hueGradient } from "@/lib/hues";
import { initials } from "@/lib/format";
import { linkPieces } from "@/lib/channel-text";
import { parseMarks, type Inline } from "@/lib/format-text";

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

// *Bold*, _italic_, ~struck through~ and ```monospace```, as a chat's messages have them (lib/format-text.ts).
function markOf(node: Inline, key: number): ReactNode {
  if (typeof node === "string") return <Fragment key={key}>{node}</Fragment>;
  const kids = node.children.map(markOf);
  if (node.mark === "bold") return <strong key={key} className="font-semibold">{kids}</strong>;
  if (node.mark === "italic") return <em key={key}>{kids}</em>;
  if (node.mark === "strike") return <s key={key}>{kids}</s>;
  return <code key={key} className="rounded-[5px] bg-foreground/[0.08] px-1 py-px font-mono text-[0.9em] whitespace-pre-wrap">{kids}</code>;
}

// A post's words: each line break kept, its marks drawn, and each web address a link. Every piece is drawn as text, so nothing runs as markup.
export function LinkedText({ text }: { text: string }) {
  return (
    <>
      {linkPieces(text).map((piece, i) =>
        piece.kind === "link" ? (
          <a key={i} href={piece.href} target="_blank" rel="noopener noreferrer nofollow" className="break-words underline underline-offset-2 decoration-current/50">
            {piece.text}
          </a>
        ) : (
          <Fragment key={i}>{parseMarks(piece.text).map(markOf)}</Fragment>
        ),
      )}
    </>
  );
}
