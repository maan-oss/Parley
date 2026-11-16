"use client";

import { useId } from "react";
import { Laptop } from "lucide-react";
import { MARKS, type Mark, type MarkName } from "./device-marks";

// The mark for each part of a device's name as the server makes it ("Chrome on Linux", deviceLabel in lib/server/accounts.ts).
// Those names are in English whatever the person's language, so they can be matched here.
const BROWSERS: Partial<Record<string, MarkName>> = { Chrome: "chrome", Safari: "safari", Firefox: "firefox", Edge: "edge" };
const SYSTEMS: Partial<Record<string, MarkName>> = { iPhone: "apple", iPad: "apple", Mac: "apple", Android: "android", Windows: "windows", Linux: "linux" };

// A thin edge in the card's own colour round the system's mark, so where it sits over the browser's mark the two stay apart
// without a disc behind either.
const CUT = "[filter:drop-shadow(1.5px_0_0_var(--card))_drop-shadow(-1.5px_0_0_var(--card))_drop-shadow(0_1.5px_0_var(--card))_drop-shadow(0_-1.5px_0_var(--card))]";

// One mark in its own colours. Its gradients get ids of this copy's own, so two marks on the page never draw with each other's.
// The bodies are the app's own generated files (device-marks.ts), not anything a person typed. Apple's mark has no colour of
// its own and takes the text colour: black on a light page, white on a dark one.
function Glyph({ mark, className }: { mark: Mark; className?: string }) {
  const own = `dl${useId().replace(/[^a-zA-Z0-9]/g, "")}-`;
  return <svg viewBox={mark.viewBox} className={className} fill="currentColor" aria-hidden focusable="false" dangerouslySetInnerHTML={{ __html: mark.body.replaceAll("__ID__", own) }} />;
}

// A device on Linked devices: its browser's mark at full size, with its system's mark over the corner, so "Chrome on Linux"
// shows Chrome with Tux and "Safari on iPhone" Safari with the Apple. When only one of the two is known it stands alone at full
// size; neither, a laptop.
export function DeviceLogo({ device }: { device: string }) {
  const [browserName = "", systemName = ""] = device.split(" on ");
  const browser = BROWSERS[browserName];
  const system = SYSTEMS[systemName];
  const main = browser ?? system;
  return (
    <span data-row-icon className="relative grid size-10 shrink-0 place-items-center text-foreground">
      {main ? <Glyph mark={MARKS[main]} className="size-10" /> : <Laptop size={28} strokeWidth={1.6} aria-hidden />}
      {browser && system && (
        <span className={`absolute -end-1.5 -bottom-1.5 grid size-[22px] place-items-center ${CUT}`}>
          <Glyph mark={MARKS[system]} className="size-[22px]" />
        </span>
      )}
    </span>
  );
}
