// Switching accounts (components/parley/accounts.tsx) loads the page again, since a page belongs to one account
// (lib/account-space.ts). The switch is still one movement: the screen fades to a veil with the chosen account's photo in its
// middle, the page loads under the veil, and the veil lifts with the photo moving to its place in the tab bar or the rail
// (components/parley/switch-veil.tsx). Between the two pages, the veil is drawn by CSS (app/globals.css, html[data-switching])
// from what the page that left wrote here, so the first paint of the new page is the same picture the old page ended on.

import { hueGradient } from "./hues";
import { initials } from "./format";

export const SWITCH_KEY = "parley.switching";
// A record older than this is from a switch that never arrived (the page was closed): it is ignored.
export const SWITCH_FRESH_MS = 8000;
// Where the photo sits on the veil, as the CSS draws it: centred across, its top this far above the middle of the screen.
export const VEIL_FACE = 88;
export const VEIL_FACE_TOP = 63;
export const VEIL_NAME_TOP = 39;

export interface Arrival {
  id: string;
  name: string;
  handle: string;
  hue: number;
  photo: string;
  // What the CSS draws: the initials, and the photo or the colour behind them.
  initials: string;
  face: string;
  at: number;
}

export function arrivalFor(account: { id: string; name: string; handle: string; hue: number; photo: string }): Arrival {
  const colour = hueGradient(account.hue);
  // Only an address on this site, as Parley's own photos are.
  const photo = /^\/media\/[A-Za-z0-9_-]+$/.test(account.photo) ? account.photo : "";
  return { ...account, photo, initials: initials(account.name), face: photo ? `url("${photo}") center / cover, ${colour}` : colour, at: Date.now() };
}

export function keepArrival(a: Arrival): void {
  try {
    sessionStorage.setItem(SWITCH_KEY, JSON.stringify(a));
  } catch {
    // Without session storage the new page simply opens without the veil.
  }
}

// The switch this page has arrived from, once: it is forgotten as it is read.
export function takeArrival(): Arrival | null {
  try {
    const raw = sessionStorage.getItem(SWITCH_KEY);
    sessionStorage.removeItem(SWITCH_KEY);
    const a = raw ? (JSON.parse(raw) as Arrival) : null;
    return a && typeof a.at === "number" && Date.now() - a.at < SWITCH_FRESH_MS && typeof a.name === "string" ? a : null;
  } catch {
    return null;
  }
}

// Run in the page's head, before anything is drawn: a page arriving from a switch starts under the veil.
export const ARRIVAL_SCRIPT = `(function(){try{var r=JSON.parse(sessionStorage.getItem(${JSON.stringify(SWITCH_KEY)})||"null");if(!r||!(Date.now()-r.at<${SWITCH_FRESH_MS}))return;var d=document.documentElement;d.setAttribute("data-switching","");d.setAttribute("data-switch-initials",String(r.initials||""));d.style.setProperty("--switch-face",String(r.face||""));d.style.setProperty("--switch-name",JSON.stringify(String(r.name||"")))}catch(e){}})();`;

// Takes the CSS veil down, once the page's own veil is in its place.
export function clearCssVeil(): void {
  const d = document.documentElement;
  d.removeAttribute("data-switching");
  d.removeAttribute("data-switch-initials");
  d.style.removeProperty("--switch-face");
  d.style.removeProperty("--switch-name");
}
