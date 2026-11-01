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
export const THEME_MODES: readonly ThemeMode[] = ["light", "dark", "auto"];

// The page's colour in each theme (the --background tokens in app/globals.css): the browser's bar takes it. An open chat on
// a phone holds the bar in its header's colour instead (--surface; components/parley/chats-frame.tsx).
export const THEME_BAR = { light: "#f5f1e8", dark: "#141311" } as const;
export const THEME_HEADER = { light: "#ffffff", dark: "#23211d" } as const;

export function isThemeMode(value: unknown): value is ThemeMode {
  return typeof value === "string" && (THEME_MODES as readonly string[]).includes(value);
}

export function parseTheme(value: string | undefined): ThemeMode {
  return isThemeMode(value) ? value : "light";
}

// Runs in <head> before the page is drawn. `a` applies a choice (or, with none, the one on <html>): the attribute the
// listener follows, the cookie, the class and colour scheme, and the browser's bar (a held bar keeps the header's colour,
// with the page's noted for when it lets go). The first run leaves the bar's <meta> tags as the server wrote them: React
// matches them when the page hydrates, and one it can't match it adds again. The app paints the bar once it is running. A change of theme repaints every colour at once: transitions are held for
// that one frame (data-theme-switch, app/globals.css), so nothing fades through the other theme's colours on its way.
// The theme comes from the cookie, else what the server wrote on <html>; for Automatic, from the phone, now and whenever it
// changes. Plain ES5, so it runs in every browser that can load the page.
export const THEME_SCRIPT = `(function(){try{var d=document.documentElement,q=matchMedia("(prefers-color-scheme: dark)"),c=/(?:^|; )${THEME_COOKIE}=(light|dark|auto)(?:;|$)/.exec(document.cookie);function a(m,s){if(m){if(d.getAttribute("data-theme")!==m)d.setAttribute("data-theme",m);if(document.cookie.split("; ").indexOf("${THEME_COOKIE}="+m)<0)document.cookie="${THEME_COOKIE}="+m+";path=/;max-age=31536000;samesite=lax"}m=d.getAttribute("data-theme");var k=m==="dark"||(m==="auto"&&q.matches);if(d.classList.contains("dark")!==k){d.setAttribute("data-theme-switch","");d.classList.toggle("dark",k);requestAnimationFrame(function(){requestAnimationFrame(function(){d.removeAttribute("data-theme-switch")})})}d.style.colorScheme=k?"dark":"light";if(s)return;var b=k?"${THEME_BAR.dark}":"${THEME_BAR.light}",h=k?"${THEME_HEADER.dark}":"${THEME_HEADER.light}",t=document.querySelectorAll('meta[name="theme-color"]');for(var i=0;i<t.length;i++){if(t[i].hasAttribute("data-held")){t[i].setAttribute("data-restore",b);t[i].content=h}else if(t[i].content!==b)t[i].content=b}}if(c)d.setAttribute("data-theme",c[1]);a(0,1);var f=function(){a()};q.addEventListener?q.addEventListener("change",f):q.addListener(f);window.__parleyTheme=a}catch(e){}})();`;

// Applies a choice to the open page through the head script; with none, paints the bar again for the theme on show.
// Browser-side only.
export function setPageTheme(mode?: ThemeMode): void {
  (window as Window & { __parleyTheme?: (mode?: ThemeMode) => void }).__parleyTheme?.(mode);
}
