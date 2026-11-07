// Puts the person's Plus app colours and browser icon on this page. Browser only: it touches the document's root attribute and
// its icon links. Anything not one of the known ids (lib/billing-rules.ts) falls back to the default, so a stored value can't
// style the page in an unknown way.
import { DEFAULT_APP_ICON, DEFAULT_APP_THEME, isAppIcon, isAppTheme } from "./billing-rules";

// The icon files each choice uses, as the app serves them (public/icon.svg and friends; public/plus-icons for the rest).
function iconHrefs(icon: string): { svg: string; png: string } {
  if (icon === DEFAULT_APP_ICON) return { svg: "/icon.svg", png: "/icon-192.png" };
  return { svg: `/plus-icons/${icon}.svg`, png: `/plus-icons/${icon}-192.png` };
}

export function applyPlusLook(theme: unknown, icon: unknown): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const colours = isAppTheme(theme) ? theme : DEFAULT_APP_THEME;
  if (colours === DEFAULT_APP_THEME) {
    if (root.dataset.plusTheme !== undefined) delete root.dataset.plusTheme;
  } else if (root.dataset.plusTheme !== colours) {
    root.dataset.plusTheme = colours;
  }

  const choice = isAppIcon(icon) ? icon : DEFAULT_APP_ICON;
  const { svg, png } = iconHrefs(choice);
  for (const link of document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]')) {
    const want = link.type === "image/svg+xml" || link.href.endsWith(".svg") ? svg : png;
    // Set the attribute only when it changes: browsers re-read an icon when it is set, and that can flicker the tab.
    if (link.getAttribute("href") !== want) link.setAttribute("href", want);
  }
}
