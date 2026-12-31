import type { ComponentType } from "react";

// The glyphs for the two tabs that are not in Lucide's set as they should look. Each is an outline on a 24 grid,
// drawn with the same stroke and round ends as the other icons, so the rail, the phone bar and the Chats list
// draw them alike. The solid form (the open tab) is the same drawing with a heavier stroke, not a filled blob.

// Every nav and shelf icon is drawn at one size and weight, so a glyph reads the same on the rail, the phone bar and the Chats list.
export const NAV_ICON = 22;

export type GlyphProps = { size?: number | string; strokeWidth?: number | string; fill?: string; className?: string };
export type Glyph = ComponentType<GlyphProps>;

const SHARED = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

// Channels is the top of the Channels picture and nothing else: a ring, and two arcs of signal out on each side. The ring
// and the arcs are measured from the picture (the ring's centre sits a little below the arcs' centres, and the arcs open
// out, not round the ring), drawn on the 24 grid at the picture's proportions, so it reads as the same drawing.
// The weight is set here, not by the tab, so the glyph keeps the picture's line at every size.
function ChannelsArt({ size, stroke }: { size: number | string; stroke: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth={stroke} {...SHARED}>
      <circle cx="12" cy="12.5" r="2.3" />
      <path d="M7.99 8.04A4.62 4.62 0 0 0 7.99 15.96M16.01 8.04A4.62 4.62 0 0 1 16.01 15.96" />
      <path d="M5.94 5.5A7.58 7.58 0 0 0 5.94 18.5M18.06 5.5A7.58 7.58 0 0 1 18.06 18.5" />
    </svg>
  );
}

export function ChannelsGlyph({ size = 22 }: GlyphProps) {
  return <ChannelsArt size={size} stroke={1.5} />;
}

export function ChannelsGlyphSolid({ size = 22 }: { size?: number | string }) {
  return <ChannelsArt size={size} stroke={2.1} />;
}

// An update is a picture in a ring, the same as the status ring round a person's picture in the app: one unbroken
// ring, with the person filled in inside it.
export function UpdatesGlyph({ size = 22, strokeWidth = 1.7, className }: GlyphProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth={strokeWidth} className={className} {...SHARED}>
      <circle cx="12" cy="12" r="9.5" />
      <circle cx="12" cy="9.6" r="2.6" fill="currentColor" />
      <path d="M7.7 18c.5-2.6 2.2-4.1 4.3-4.1s3.8 1.5 4.3 4.1z" fill="currentColor" />
    </svg>
  );
}

export function UpdatesGlyphSolid({ size = 22 }: { size?: number | string }) {
  return <UpdatesGlyph size={size} strokeWidth={2.3} />;
}

// Connect is a hand waving hello: meeting someone new starts with "Say hi", and it can't be mistaken for Communities' people.
// The hand is tipped a little, with one stroke of movement off the fingertips. Opening the tab, the solid hand waves once
// (globals.css, .connect-hand). The hand's outline is Lucide's (ISC), on the same grid and round ends as the other tabs.
function ConnectArt({ size, stroke, waves }: { size: number | string; stroke: number; waves?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth={stroke} overflow="visible" {...SHARED}>
      <g className={waves ? "connect-hand" : undefined}>
        <g transform="translate(-0.6 0.9) rotate(-12 12 12) scale(0.95) translate(0.6 0.6)">
          <path d="M18 11V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2" />
          <path d="M14 10V4a2 2 0 0 0-2-2a2 2 0 0 0-2 2v2" />
          <path d="M10 10.5V6a2 2 0 0 0-2-2a2 2 0 0 0-2 2v8" />
          <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
        </g>
      </g>
      <path className={waves ? "connect-swish" : undefined} d="M20.3 1.5c1 .5 1.8 1.3 2.2 2.4" />
    </svg>
  );
}

export function ConnectGlyph({ size = 22 }: GlyphProps) {
  return <ConnectArt size={size} stroke={1.7} />;
}

export function ConnectGlyphSolid({ size = 22 }: { size?: number | string }) {
  return <ConnectArt size={size} stroke={2.3} waves />;
}

// Communities is a group of groups: one person in front, and two more a step behind on either side, their shoulders going
// in behind the first one's. No frame round them, so it sits with the other tabs' open drawings.
function CommunitiesArt({ size, stroke }: { size: number | string; stroke: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth={stroke} {...SHARED}>
      <circle cx="12" cy="7.8" r="3" />
      <path d="M6.7 19.3c0-3.3 2.3-5.6 5.3-5.6s5.3 2.3 5.3 5.6" />
      <circle cx="4.9" cy="10.2" r="2.1" />
      <path d="M1.6 18.3c0-2.4 1.5-3.9 3.4-3.9.45 0 .85.07 1.2.2" />
      <circle cx="19.1" cy="10.2" r="2.1" />
      <path d="M22.4 18.3c0-2.4-1.5-3.9-3.4-3.9-.45 0-.85.07-1.2.2" />
    </svg>
  );
}

export function CommunitiesGlyph({ size = 22 }: GlyphProps) {
  return <CommunitiesArt size={size} stroke={1.6} />;
}

export function CommunitiesGlyphSolid({ size = 22 }: { size?: number | string }) {
  return <CommunitiesArt size={size} stroke={2.2} />;
}

// Money: two coins, one half behind the other.
export function MoneyGlyph({ size = 22, strokeWidth = 1.6 }: GlyphProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth={strokeWidth} {...SHARED}>
      <circle cx="9.2" cy="14.6" r="6.2" />
      <path d="M9.4 5.4a6.2 6.2 0 1 1 8.9 8.5M9.2 12.1v5" />
    </svg>
  );
}

export function MoneyGlyphSolid({ size = 22 }: { size?: number | string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path fillRule="evenodd" d="M9.2 7.5a7.1 7.1 0 1 0 0 14.2 7.1 7.1 0 0 0 0-14.2zm.95 4.6a.95.95 0 0 0-1.9 0v5a.95.95 0 0 0 1.9 0z" />
      <path d="M8.7 5.7a7 7 0 1 1 9.3 9.3 8.9 8.9 0 0 0-9.3-9.3z" />
    </svg>
  );
}

// The calendar: a page with its two rings and the rule under its heading. Solid, the rule is cut out of the fill.
export function CalendarGlyph({ size = 22, strokeWidth = 1.6 }: GlyphProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth={strokeWidth} {...SHARED}>
      <rect x="3.4" y="4.8" width="17.2" height="16" rx="4.2" />
      <path d="M8 2.8v3.8M16 2.8v3.8M3.4 10.2h17.2M8 14.6h.01M12 14.6h.01M16 14.6h.01" />
    </svg>
  );
}

export function CalendarGlyphSolid({ size = 22 }: { size?: number | string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M8 1.9a.9.9 0 0 1 .9.9V4h6.2V2.8a.9.9 0 0 1 1.8 0v1.24A5 5 0 0 1 21.4 9H2.6a5 5 0 0 1 4.5-4.96V2.8a.9.9 0 0 1 .9-.9zM2.6 10.8h18.8v5.8a5 5 0 0 1-5 5H7.6a5 5 0 0 1-5-5z" />
    </svg>
  );
}

// Message requests: a note in a speech bubble come down into an in-tray, waiting to be let in. The same weight and round
// ends as Communities and Channels beside it on the Chats shelf.
export function RequestsGlyph({ size = 22, strokeWidth = 1.6 }: GlyphProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth={strokeWidth} {...SHARED}>
      <path d="M2.8 14h4.3l1.5 2.4h6.8l1.5-2.4h4.3" />
      <path d="M2.8 14v4.2a2 2 0 0 0 2 2h14.4a2 2 0 0 0 2-2V14" />
      <path d="M9 3.2h6a2.2 2.2 0 0 1 2.2 2.2v2.7a2.2 2.2 0 0 1-2.2 2.2h-2.4l-2.4 1.9v-1.9H9a2.2 2.2 0 0 1-2.2-2.2V5.4A2.2 2.2 0 0 1 9 3.2z" />
    </svg>
  );
}
