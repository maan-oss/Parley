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

// Connect is two rings, linked: the people you can reach and the ones you have connected with. It is not a person, so it
// cannot be read as Updates' person in a ring, and the solid form is the same drawing with a heavier stroke.
function ConnectArt({ size, stroke }: { size: number | string; stroke: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" strokeWidth={stroke} {...SHARED}>
      <circle cx="9" cy="12" r="5.5" />
      <circle cx="15" cy="12" r="5.5" />
    </svg>
  );
}

export function ConnectGlyph({ size = 22 }: GlyphProps) {
  return <ConnectArt size={size} stroke={1.7} />;
}

export function ConnectGlyphSolid({ size = 22 }: { size?: number | string }) {
  return <ConnectArt size={size} stroke={2.3} />;
}
