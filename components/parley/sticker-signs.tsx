import { useId } from "react";

// The signs of what can be put on an update: a question, a poll, music, a voice note, a name tag. Small drawings in colour, made of
// their own shapes, on a grid of 32 (the Android app has the same ones, ui/updates/StickerSigns.kt).

export type StickerSignName = "question" | "poll" | "music" | "voice" | "mention";

// Each shape: its path, the width of its line (0: filled), and the two colours it runs between, top left to foot.
const SIGNS: Record<StickerSignName, { tint: string; bits: [string, number, string, string][] }> = {
  question: {
    tint: "#7C5CF6",
    bits: [
      ["M20 11h2a7 7 0 0 1 7 7v1.5c0 2.2-.9 4-2.4 5.3v3.4c0 .8-.9 1.2-1.5.7L21.5 26H18a7 7 0 0 1-7-7v-1a7 7 0 0 1 7-7z", 0, "#D9CCFF", "#A98FFF"],
      ["M11 3h6a8 8 0 0 1 8 8v2a8 8 0 0 1-8 8h-4.5L7 25.5c-.7.6-1.6.1-1.6-.8V19A8 8 0 0 1 3 13v-2a8 8 0 0 1 8-8z", 0, "#A07BFF", "#5B3DF0"],
      ["M11.3 9.4a2.8 2.8 0 1 1 4.3 2.4c-1 .7-1.6 1.2-1.6 2.2", 2.3, "#FFFFFF", "#FFFFFF"],
      ["M14 17.2v.01", 2.7, "#FFFFFF", "#FFFFFF"],
    ],
  },
  poll: {
    tint: "#F59E0B",
    bits: [
      ["M7 15a3 3 0 0 1 3 3v7a3 3 0 0 1-6 0v-7a3 3 0 0 1 3-3z", 0, "#FF9A7A", "#F04A3A"],
      ["M16 4a3 3 0 0 1 3 3v18a3 3 0 0 1-6 0V7a3 3 0 0 1 3-3z", 0, "#FFD766", "#F59A0B"],
      ["M25 10a3 3 0 0 1 3 3v12a3 3 0 0 1-6 0V13a3 3 0 0 1 3-3z", 0, "#5BE0CB", "#0C9A8A"],
    ],
  },
  music: {
    tint: "#EC3C86",
    bits: [
      ["M11 8.4c0-1.2.8-2.2 2-2.4l11-2.3c1.3-.3 2.5.7 2.5 2V11L11 14.2z", 0, "#FFB56B", "#FF6A8E"],
      ["M12.4 23V9M25.1 20V7", 2.8, "#FF7FAE", "#E0246F"],
      ["M8.7 19.3a4.6 4.6 0 1 1 0 9.2a4.6 4.6 0 1 1 0-9.2z", 0, "#FF9CC2", "#E0246F"],
      ["M21.4 16.3a4.6 4.6 0 1 1 0 9.2a4.6 4.6 0 1 1 0-9.2z", 0, "#FF9CC2", "#E0246F"],
    ],
  },
  voice: {
    tint: "#2F6FED",
    bits: [
      ["M6.5 14.6a9.5 9.5 0 0 0 19 0M16 24.2v4.2M11.6 28.6h8.8", 2.5, "#5B8DF5", "#1E3FA8"],
      ["M16 2.8a5.2 5.2 0 0 1 5.2 5.2v6.4a5.2 5.2 0 0 1-10.4 0V8A5.2 5.2 0 0 1 16 2.8z", 0, "#7FCBFF", "#2563EB"],
      ["M14 8h4M14 11.4h4", 1.7, "#FFFFFFCC", "#FFFFFFCC"],
    ],
  },
  mention: {
    tint: "#10A878",
    bits: [
      ["M21.3 10.7v6.6a4 4 0 0 0 8 0V16a13.3 13.3 0 1 0-5.3 10.7", 2.9, "#3FDBA5", "#067A5B"],
      ["M16 10.4a5.6 5.6 0 1 1 0 11.2a5.6 5.6 0 1 1 0-11.2z", 0, "#B6F5DA", "#2FC992"],
    ],
  },
};

export const signTint = (name: StickerSignName) => SIGNS[name].tint;

export function StickerSign({ name, size, className }: { name: StickerSignName; size: number; className?: string }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden className={className} data-sticker-sign={name}>
      <defs>
        {SIGNS[name].bits.map(([, , a, b], i) => (
          // Over the whole drawing for a line, whose own box may have no width to run across.
          <linearGradient key={i} id={`${id}-${i}`} x1="0" y1="0" x2="1" y2="1" {...(SIGNS[name].bits[i][1] ? { gradientUnits: "userSpaceOnUse", x1: 4, y1: 4, x2: 28, y2: 28 } : null)}>
            <stop stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
      </defs>
      {SIGNS[name].bits.map(([d, w], i) =>
        w ? <path key={i} d={d} stroke={`url(#${id}-${i})`} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /> : <path key={i} d={d} fill={`url(#${id}-${i})`} />,
      )}
    </svg>
  );
}
