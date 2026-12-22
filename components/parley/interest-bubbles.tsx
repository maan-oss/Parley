"use client";

// Interests as rows of round pictures ("What are you into?"): three to a row, each its object with its name under it. One picked
// opens out where it stands, taking its own colour and more of its row while the two beside it draw in, so nothing ever
// changes row or falls out of place.
// The objects are Microsoft's Fluent Emoji 3D (MIT licence; public/objects/LICENSE.txt), drawn as pictures.

import { Check } from "lucide-react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";

// Each interest's own colour, steady across screens.
export function interestHue(key: string): number {
  let h = 7;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) % 360;
  return h;
}
// A bubble's colour when picked, by its place in the field, so two beside each other are never alike.
const COLOURS = ["#ffd978", "#c6bcff", "#ffc0e4", "#a9ecc4", "#ffc79a", "#a6dcff", "#ffb3ac", "#d9ec8b"];
export const interestObject = (key: string) => `/objects/${key}.webp`;

// An interest's object, small, for lists and profiles.
export function InterestGlyph({ id, size = 22 }: { id: string; size?: number }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={interestObject(id)} alt="" aria-hidden width={size} height={size} draggable={false} className="shrink-0 object-contain" style={{ width: size, height: size }} />;
}

// Rows of three; a last row of one joins the row before it.
function rowsOf(items: string[]): string[][] {
  const rows: string[][] = [];
  for (let i = 0; i < items.length; i += 3) rows.push(items.slice(i, i + 3));
  if (rows.length > 1 && rows[rows.length - 1].length === 1) rows[rows.length - 2].push(...rows.pop()!);
  return rows;
}

export function InterestRows({ items, picked, full, label, onToggle }: { items: string[]; picked: string[]; full: boolean; label: (key: string) => string; onToggle: (key: string) => void }) {
  return (
    <div className="flex flex-col gap-2" data-interest-bubbles>
      {rowsOf(items).map((row, y) => (
        <div key={row[0]} className="flex h-[92px] gap-2">
          {row.map((key, x) => {
            const on = picked.includes(key);
            const name = label(key);
            return (
              <button
                key={key}
                type="button"
                data-interest={key}
                aria-pressed={on}
                disabled={full && !on}
                onClick={() => {
                  haptic("selection");
                  onToggle(key);
                }}
                className={cn("interest-tile press-quiet relative flex min-w-0 basis-0 flex-col items-center justify-center gap-1 rounded-[26px] px-1.5 disabled:opacity-40", on ? "text-black" : "bg-foreground/[0.05] text-foreground")}
                style={{ flexGrow: on ? 1.55 : 1, backgroundColor: on ? COLOURS[(y * 3 + x + y) % COLOURS.length] : undefined }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={interestObject(key)} alt="" aria-hidden width={42} height={42} draggable={false} className="interest-pic size-[42px] shrink-0 object-contain" style={{ scale: on ? "1.18" : "1" }} />
                <span className="line-clamp-2 max-w-full text-center text-[12.5px] leading-[1.15] font-semibold">{name}</span>
                <span aria-hidden className="interest-tick absolute end-2.5 top-2.5 grid size-5 place-items-center rounded-full bg-black text-white" style={{ scale: on ? "1" : "0", opacity: on ? 1 : 0 }}>
                  <Check size={12} strokeWidth={3.2} />
                </span>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}
