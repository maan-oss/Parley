// What Parley Plus's app colours look like on their own, for the picker's dots (components/parley/plus-pages.tsx) and the
// perk's artwork: each colour as it is, light or dark mode alike, as WhatsApp's theme dots are. The app itself takes its
// colours from app/globals.css by id (lib/plus-look.ts); nothing here styles the page.
import { DEFAULT_APP_THEME, PLUS_APP_THEMES } from "./billing-rules";

export const THEME_DOTS: Record<string, string> = {
  ink: "#2b2925",
  ocean: "#2563eb",
  navy: "#22417a",
  dusk: "#5a49a0",
  lavender: "#8a6ee0",
  tide: "#2a7a84",
  emerald: "#0f8a5f",
  fern: "#4d7337",
  olive: "#6b7428",
  lemon: "#f2cd1d",
  gold: "#d9a31c",
  sand: "#cdb08a",
  cocoa: "#7a4a2e",
  ember: "#b04a26",
  coral: "#ef6a50",
  crimson: "#d22f3c",
  wine: "#7d1f3d",
  rose: "#a43d78",
  graphite: "#4b5059",
};

// The colours in the picker's order: the default first, then Plus's eighteen.
export const THEME_CHOICES = [DEFAULT_APP_THEME, ...PLUS_APP_THEMES] as const;
