// Puts the person's Plus app colours and browser icon on this page. Browser only: it touches the document's root attribute and
// its icon links. Anything not one of the known ids (lib/billing-rules.ts) falls back to the default, so a stored value can't
// style the page in an unknown way.
import { DEFAULT_APP_ICON, DEFAULT_APP_THEME, isAppIcon, isAppTheme, isCustomAppTheme } from "./billing-rules";

// Puts a colour of one's own on the page's style element (used by the page and by the swatch that previews it). The CSS for it
// is worked out in plus-custom.ts, loaded the first time someone has a colour of their own; until it has loaded, the page keeps
// the colours it had. Resolves once the colour is on the page.
let latest: string | null = null;
export async function setCustomTheme(id: string | null): Promise<void> {
  if (typeof document === "undefined") return;
  latest = id;
  if (!id || !isCustomAppTheme(id)) {
    document.getElementById("plus-custom-theme")?.remove();
    return;
  }
  const { customThemeCss } = await import("./plus-custom");
  if (latest !== id) return;
  let el = document.getElementById("plus-custom-theme") as HTMLStyleElement | null;
  if (!el) {
    el = document.createElement("style");
    el.id = "plus-custom-theme";
    document.head.append(el);
  }
  const css = customThemeCss(id);
  if (el.textContent !== css) el.textContent = css;
}

// The icon files each choice uses, as the app serves them (public/icon.svg and friends; public/plus-icons for the rest).
function iconHrefs(icon: string): { svg: string; png: string } {
  if (icon === DEFAULT_APP_ICON) return { svg: "/icon.svg", png: "/icon-192.png" };
  return { svg: `/plus-icons/${icon}.svg`, png: `/plus-icons/${icon}-192.png` };
}

export function applyPlusLook(theme: unknown, icon: unknown): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const chosen = isAppTheme(theme) ? theme : DEFAULT_APP_THEME;
  const custom = isCustomAppTheme(chosen);
  const colours = custom ? "custom" : chosen;
  const show = () => {
    if (colours === DEFAULT_APP_THEME) {
      if (root.dataset.plusTheme !== undefined) delete root.dataset.plusTheme;
    } else if (root.dataset.plusTheme !== colours) {
      root.dataset.plusTheme = colours;
    }
  };
  // A colour of one's own shows once its CSS is on the page (the root's attribute alone would show the default meanwhile).
  if (custom && !document.getElementById("plus-custom-theme")) void setCustomTheme(chosen).then(show);
  else {
    if (custom) void setCustomTheme(chosen);
    show();
  }

  const choice = isAppIcon(icon) ? icon : DEFAULT_APP_ICON;
  const { svg, png } = iconHrefs(choice);
  for (const link of document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]')) {
    const want = link.type === "image/svg+xml" || link.href.endsWith(".svg") ? svg : png;
    // Set the attribute only when it changes: browsers re-read an icon when it is set, and that can flicker the tab.
    if (link.getAttribute("href") !== want) link.setAttribute("href", want);
  }
}
