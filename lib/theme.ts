import type { ThemeMode } from "./types";

// Light, Dark, or Automatic (follows the phone). Chosen in Settings → Appearance and saved with the account like any other
// setting; light is the default, so nothing changes for anyone until they pick another.
//
// The page is drawn in the right theme from its first paint. The server puts `dark` on <html> when it knows the choice is
// Dark (app/layout.tsx, from the account or this cookie), and THEME_SCRIPT, in <head>, settles it before anything is drawn:
// it reads the cookie (a screen this device keeps, public/sw-core.js, was drawn when it was kept, so the cookie is the newer
// word), and for Automatic asks the phone, and follows the phone while the page is open. The app hands each choice to the
// same script (setPageTheme, from components/parley/provider.tsx), which writes the cookie, so the welcome screen after
// signing out keeps the theme too. The script is in the page rather than the app's code, so the app's first load stays small.
export const THEME_COOKIE = "parley-theme";
// Two more choices the first paint needs, kept beside the theme: pure black at night, and the hours a scheduled theme is dark.
const BLACK_COOKIE = "parley-black";
const HOURS_COOKIE = "parley-dark-hours";
// The text size (Settings → Appearance), for the same reason: a page this device kept was drawn at the size of the day it was
// kept, and the first paint takes the size from here.
const TEXT_COOKIE = "parley-text";
// "schedule": dark between two times of day (Settings → Appearance), on this device's clock.
const THEME_MODES: readonly ThemeMode[] = ["light", "dark", "auto", "schedule"];
// Dark from 9 pm to 7 am, until the person picks other times. Minutes after midnight.
export const DEFAULT_DARK_HOURS = { from: 21 * 60, to: 7 * 60 } as const;

// The page's colour in each theme (the --background tokens in app/globals.css): the browser's bar takes it. The head script
// reads the page's own --background once the page is styled, so a Plus look's page colour (lib/plus-look-bars.ts) is the bar's too. An open chat on
// a phone holds the bar in its header's colour instead (--surface; components/parley/chats-frame.tsx).
export const THEME_BAR = { light: "#f5f1e8", dark: "#141311", black: "#000000" } as const;
const THEME_HEADER = { light: "#ffffff", dark: "#23211d", black: "#121212" } as const;

export function isThemeMode(value: unknown): value is ThemeMode {
  return typeof value === "string" && (THEME_MODES as readonly string[]).includes(value);
}

export function parseTheme(value: string | undefined): ThemeMode {
  return isThemeMode(value) ? value : "light";
}

export function darkHoursOk(value: unknown): value is { from: number; to: number } {
  if (!value || typeof value !== "object") return false;
  const { from, to } = value as { from?: unknown; to?: unknown };
  return Number.isInteger(from) && Number.isInteger(to) && (from as number) >= 0 && (from as number) < 1440 && (to as number) >= 0 && (to as number) < 1440 && from !== to;
}

// Runs in <head> before the page is drawn. `a` applies a choice (or, with none, the one on <html>): the attribute the
// listener follows, the cookie, the class and colour scheme, and the browser's bar (a held bar keeps the header's colour,
// with the page's noted for when it lets go). The first run leaves the bar's <meta> tags as the server wrote them: React
// matches them when the page hydrates, and one it can't match it adds again. The app paints the bar once it is running. A change of theme repaints every colour at once: transitions are held for
// that one frame (data-theme-switch, app/globals.css), so nothing fades through the other theme's colours on its way.
// The theme comes from the cookie, else what the server wrote on <html>; for Automatic, from the phone, now and whenever it
// changes; for a schedule, from this device's clock, and again at the next time it turns (a timer). Pure black ("black" on
// <html>) comes from its own cookie and only shows while the page is dark. Plain ES5, so it runs in every browser that can
// load the page. The first run (the welcome and set-up pages) is black whatever the theme (data-night, components/parley/night.tsx).
export const THEME_SCRIPT = `(function(){try{var ts=/(?:^|; )${TEXT_COOKIE}=([01](?:\\.\\d{1,2})?)(?:;|$)/.exec(document.cookie);if(ts&&+ts[1]>=0.85&&+ts[1]<=1.4)document.documentElement.style.setProperty("--text-scale",ts[1])}catch(e){}})();(function(){try{var d=document.documentElement,q=matchMedia("(prefers-color-scheme: dark)"),c=/(?:^|; )${THEME_COOKIE}=(light|dark|auto|schedule)(?:;|$)/.exec(document.cookie),tm=0;function ck(n){var r=new RegExp("(?:^|; )"+n+"=([^;]*)").exec(document.cookie);return r?r[1]:null}function hrs(){var v=(ck("${HOURS_COOKIE}")||"${DEFAULT_DARK_HOURS.from}-${DEFAULT_DARK_HOURS.to}").split("-"),f=+v[0],t=+v[1],n=new Date(),x=n.getHours()*60+n.getMinutes(),on=f<t?(x>=f&&x<t):(x>=f||x<t),nx=on?t:f,w=((nx-x+1440)%1440||1440)*60000-n.getSeconds()*1000-n.getMilliseconds()+500;return[on,w]}function a(m,s){if(m){if(d.getAttribute("data-theme")!==m)d.setAttribute("data-theme",m);if(document.cookie.split("; ").indexOf("${THEME_COOKIE}="+m)<0)document.cookie="${THEME_COOKIE}="+m+";path=/;max-age=31536000;samesite=lax"}m=d.getAttribute("data-theme");var nt=/^\\/(welcome|setup)(\\/|$)/.test(location.pathname),k=nt||m==="dark"||(m==="auto"&&q.matches);if(nt)d.setAttribute("data-night","");else d.removeAttribute("data-night");clearTimeout(tm);if(m==="schedule"){var h=hrs();k=nt||h[0];tm=setTimeout(function(){a()},h[1])}var bl=k&&ck("${BLACK_COOKIE}")==="1";if(d.classList.contains("dark")!==k||d.classList.contains("black")!==bl){d.setAttribute("data-theme-switch","");d.classList.toggle("dark",k);d.classList.toggle("black",bl);requestAnimationFrame(function(){requestAnimationFrame(function(){d.removeAttribute("data-theme-switch")})})}d.style.colorScheme=k?"dark":"light";if(s)return;var pb=getComputedStyle(d).getPropertyValue("--background").trim(),b=/^#[0-9a-f]{6}$/i.test(pb)?pb:k?(bl?"${THEME_BAR.black}":"${THEME_BAR.dark}"):"${THEME_BAR.light}",h2=k?(bl?"${THEME_HEADER.black}":"${THEME_HEADER.dark}"):"${THEME_HEADER.light}",t=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<t.length;i++){if(t[i].hasAttribute("data-held")){t[i].setAttribute("data-restore",b);t[i].content=h2}else if(t[i].content!==b)t[i].content=b}}if(c)d.setAttribute("data-theme",c[1]);a(0,1);var f=function(){a()};q.addEventListener?q.addEventListener("change",f):q.addListener(f);document.addEventListener("visibilitychange",function(){if(!document.hidden)a(0,1)});window.__parleyTheme=a}catch(e){}})();`;

function writeCookie(name: string, value: string | null): void {
  document.cookie = value === null ? `${name}=;path=/;max-age=0;samesite=lax` : `${name}=${value};path=/;max-age=31536000;samesite=lax`;
}

// The text size on the open page, kept in its cookie for the next first paint (THEME_SCRIPT). Browser-side only.
export function setPageTextScale(scale: number): void {
  document.documentElement.style.setProperty("--text-scale", String(scale));
  if (!document.cookie.split("; ").includes(`${TEXT_COOKIE}=${scale}`)) writeCookie(TEXT_COOKIE, String(scale));
}

// Applies a choice to the open page through the head script; with none, paints the bar again for the theme on show. Pure black
// and a schedule's hours go in their cookies first, so the next first paint has them too. Browser-side only.
export function setPageTheme(mode?: ThemeMode, extra?: { black?: boolean; hours?: { from: number; to: number } }): void {
  if (extra) {
    writeCookie(BLACK_COOKIE, extra.black ? "1" : null);
    writeCookie(HOURS_COOKIE, extra.hours && darkHoursOk(extra.hours) ? `${extra.hours.from}-${extra.hours.to}` : null);
  }
  const apply = () => (window as Window & { __parleyTheme?: (mode?: ThemeMode) => void }).__parleyTheme?.(mode);
  const key = `${mode ?? ""}|${extra?.black ? 1 : 0}`;
  const before = lastApplied;
  // Chosen with a tap (chooseTheme): its circle is putting it on the page already.
  if (before === key && opening > 0) return;
  lastApplied = key;
  // The first call, as the app starts, and one that changes nothing just apply; a change from elsewhere (another device, the
  // clock) crossfades.
  if (before !== null && before !== key && mode) return turn(mode, !!extra?.black, extra?.hours, apply, null);
  apply();
}

// A choice made here (Appearance's Light, Dark and Automatic): the picture of the page is taken first, before anything on it has
// moved, and `commit` (the app's own state) lands together with the new colours, under the circle opening from the tap.
export function chooseTheme(mode: ThemeMode, extra: { black: boolean; hours?: { from: number; to: number } }, commit: () => void): void {
  lastApplied = `${mode}|${extra.black ? 1 : 0}`;
  writeCookie(BLACK_COOKIE, extra.black ? "1" : null);
  const apply = () => (window as Window & { __parleyTheme?: (mode?: ThemeMode) => void }).__parleyTheme?.(mode);
  turn(mode, extra.black, extra.hours, apply, commit);
}

function turn(mode: ThemeMode, black: boolean, hours: { from: number; to: number } | undefined, apply: () => void, run: (() => void) | null): void {
  const at = lastPress && performance.now() - lastPress.t < 1200 ? lastPress : null;
  const inward = nextInward;
  nextInward = false;
  // The page asking for it has drawn the change itself (the QR code's own sun and moon).
  if (quiet) {
    quiet = false;
    run?.();
    return apply();
  }
  const want = lookFor(mode, black, hours);
  const go = (m: typeof import("./theme-reveal")) => {
    const on = document.documentElement.classList;
    const from = !on.contains("dark") ? "light" : on.contains("black") ? "black" : "dark";
    opening += 1;
    const done = () => void (opening -= 1);
    if (m.steerReveal(want, apply)) {
      run?.();
      // The circle on the screen carries it: its end is the end of this one too.
      return void setTimeout(done, 1200);
    }
    // A choice that leaves the page in the colours it has (Light to Automatic by day) has nothing to open out.
    if (from === want) {
      run?.();
      apply();
      return done();
    }
    m.circleReveal(at, () => { run?.(); apply(); }, inward, { from, to: want }, done);
  };
  // Fetched at the first tap, so it is nearly always here already: used at once, in the tap's own turn.
  if (reveal) go(reveal);
  else import("./theme-reveal").then((m) => go((reveal = m)), () => { run?.(); apply(); });
}
let reveal: typeof import("./theme-reveal") | null = null;
let opening = 0;
// The colours a choice comes out as now: light, dark or black.
function lookFor(mode: ThemeMode, black: boolean, hours?: { from: number; to: number }): string {
  const now = new Date();
  const at = now.getHours() * 60 + now.getMinutes();
  const h = hours && darkHoursOk(hours) ? hours : DEFAULT_DARK_HOURS;
  const dark = mode === "dark" || (mode === "auto" && matchMedia("(prefers-color-scheme: dark)").matches) || (mode === "schedule" && (h.from < h.to ? at >= h.from && at < h.to : at >= h.from || at < h.to));
  return !dark ? "light" : black ? "black" : "dark";
}
let lastApplied: string | null = null;
// The next change closes the old colours back into the tap rather than opening the new out of it (Appearance's day key).
let nextInward = false;
export function revealInwardNext(): void {
  nextInward = true;
}
// The next change just lands, with no circle: what is on the screen has turned by itself already.
let quiet = false;
export function quietThemeNext(): void {
  quiet = true;
  setTimeout(() => (quiet = false), 600);
}
// Where the last tap was, for the circle to open from. The circle's own code (theme-reveal.ts) is off the first load, and is
// fetched at the first tap, well before any choice of theme.
let lastPress: { x: number; y: number; t: number } | null = null;
if (typeof window !== "undefined")
  window.addEventListener(
    "pointerdown",
    (e) => {
      if (!lastPress) void import("./theme-reveal").then((m) => (reveal = m), () => {});
      lastPress = { x: e.clientX, y: e.clientY, t: performance.now() };
    },
    { capture: true, passive: true },
  );
