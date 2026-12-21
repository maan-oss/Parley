import type { CSSProperties } from "react";

// The bubble a chat wears: one plain bubble, in a colour the person picks (WhatsApp-style). The shape is drawn by
// app/globals.css through the --bubble-* variables on a chat's stage (`data-chat-bubble`), which messages.tsx reads. The
// Chat tab in the theme sheet (components/parley/pickers.tsx) offers the colours, and a "Default" that is the plain colour.
//
// Retired styles (Classic, Pill, Outline, Glass, Original and the rest) are no longer offered, but a chat or Settings that
// already has one still draws it.
const BUBBLE_STYLES = ["plain"] as const;
const RETIRED_BUBBLE_STYLES = [
  "classic", "soft", "outline", "glass", "original", "sharp", "pill", "candy", "sticker", "pop", "neon", "forest",
] as const;
export type BubbleStyle = (typeof BUBBLE_STYLES)[number] | (typeof RETIRED_BUBBLE_STYLES)[number];
export const DEFAULT_BUBBLE: BubbleStyle = "plain";

export const DEFAULT_BUBBLE_COLOUR = "#1f1d1a";

// Message corners (Appearance): how round a bubble is, as Telegram's slider sets it. The plain bubble's own is 22.
export const BUBBLE_CORNERS_MIN = 4;
export const BUBBLE_CORNERS_MAX = 24;
export const BUBBLE_CORNERS_DEFAULT = 22;
export function bubbleCornersOk(n: unknown): n is number {
  return typeof n === "number" && Number.isInteger(n) && n >= BUBBLE_CORNERS_MIN && n <= BUBBLE_CORNERS_MAX;
}

// "Match theme": the plain shape, its outgoing bubbles in the colour of the chat's theme (bubbleAccentStyle, lib/look.ts).
// Picking a theme sets it; a style or colour picked after that is the person's own.
export const AUTO_BUBBLE = "auto";
export type BubbleChoice = BubbleStyle | typeof AUTO_BUBBLE | `${BubbleStyle}@${string}`;

const COLOUR = /^#[0-9a-f]{6}$/i;

// A choice is a style, or a style and a colour: "mochi" or "mochi@#0a4d8c".
export function splitBubble(choice: string): { style: string; colour?: string } {
  const at = choice.indexOf("@");
  return at < 0 ? { style: choice } : { style: choice.slice(0, at), colour: choice.slice(at + 1) };
}

export function isBubbleStyle(id: unknown): id is BubbleStyle {
  return typeof id === "string" && ([...BUBBLE_STYLES, ...RETIRED_BUBBLE_STYLES] as readonly string[]).includes(id);
}

export function isBubbleChoice(id: unknown): id is BubbleChoice {
  if (typeof id !== "string") return false;
  const { style, colour } = splitBubble(id);
  if (colour !== undefined && !COLOUR.test(colour)) return false;
  return style === AUTO_BUBBLE || isBubbleStyle(style);
}

// The style a choice draws: "match theme" is the plain shape with the theme's colours laid over it.
export function bubbleShape(choice: BubbleChoice | string): BubbleStyle {
  const { style } = splitBubble(choice);
  return isBubbleStyle(style) ? style : DEFAULT_BUBBLE;
}

// The sent colour a choice picked, if it picked one.
export function bubbleColour(choice: BubbleChoice | string): string | undefined {
  const { colour } = splitBubble(choice);
  // Lower case, as the colour square writes them, so a saved colour always matches the palette and the picked ring.
  return colour && COLOUR.test(colour) ? colour.toLowerCase() : undefined;
}

function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const lin = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin((n >> 16) & 255) + 0.7152 * lin((n >> 8) & 255) + 0.0722 * lin(n & 255);
}
const contrast = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

// The text colour that reads on a sent colour: dark on a pale one, white on a deep one.
export function textOn(hex: string): string {
  return luminance(hex) > 0.4 ? "#1d1b18" : "#ffffff";
}

// Read ticks are blue on every sent colour, as bright or as deep as that colour needs for them to stand out (4:1 where a
// blue can, else the clearest there is): a lighter blue on a deep bubble, a deeper one on a pale bubble. The bubble styles'
// own colours were picked the same way (app/globals.css, --read-on-out).
const BLUES = ["#0b2f8a", "#123fa8", "#1a4fc4", "#1f5fd8", "#2a6ff0", "#3f86ff", "#5c9dff", "#7ab2ff", "#9ac6ff", "#b9d8ff", "#d4e8ff"];
export function readBlueOn(hex: string): string {
  const bg = luminance(hex);
  const lighter = BLUES.slice(5);
  const deeper = BLUES.slice(0, 5).reverse();
  const order = bg < 0.25 ? [...lighter, ...deeper] : [...deeper, ...lighter];
  const on = (blue: string) => contrast(luminance(blue), bg);
  return order.find((blue) => on(blue) >= 4) ?? order.reduce((a, b) => (on(b) > on(a) ? b : a));
}

// The variables a picked colour sets on the stage: the sent bubble, its text, and the read ticks. The ink is the app's accent,
// so it follows the theme as the accent does (ivory with ink words in the dark, app/globals.css --ink-bubble).
export function bubbleColourStyle(choice: BubbleChoice | string): CSSProperties | undefined {
  const colour = bubbleColour(choice);
  if (!colour) return undefined;
  if (colour === DEFAULT_BUBBLE_COLOUR) {
    return { "--bubble-out": "var(--ink-bubble)", "--bubble-out-text": "var(--ink-bubble-text)", "--read-on-out": "var(--ink-bubble-read)" } as CSSProperties;
  }
  const text = textOn(colour);
  return {
    "--bubble-out": colour,
    "--bubble-out-text": text,
    "--read-on-out": readBlueOn(colour),
  } as CSSProperties;
}

// The style a chat draws: its own when it picked one, otherwise the one in Settings ("default" on the chat, or nothing
// saved yet, from before bubble styles existed).
export function chatBubble(own: string | undefined, fallback: string | undefined): BubbleChoice {
  if (isBubbleChoice(own)) return own;
  return isBubbleChoice(fallback) ? fallback : DEFAULT_BUBBLE;
}

// The colour square's maths: hue in degrees (0–360), saturation and value in 0–1, and back to a #rrggbb colour.
export function hsvToHex(h: number, s: number, v: number): string {
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    const c = v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
    return Math.round(c * 255).toString(16).padStart(2, "0");
  };
  return `#${channel(5)}${channel(3)}${channel(1)}`;
}

export function hexToHsv(hex: string): { h: number; s: number; v: number } {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = (g - b) / d;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}
