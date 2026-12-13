// Puts the person's Plus look on this page: the app colours, the complete look the whole app wears, and Parley's icon. Anything
// not one of the known ids (lib/billing-rules.ts) falls back to the default, so a stored value can't style the page in an
// unknown way. The attributes go on at once; the icon's places (the tab, the home screen, alerts) are settled by plus-icon.ts,
// loaded when the icon or look changes.
import { DEFAULT_APP_ICON, DEFAULT_APP_THEME, isAppIcon, isAppTheme, isCustomAppTheme, isPlusLook } from "./billing-rules";

// Puts a colour of one's own on the page's style element (used by the page and by the swatch that previews it). The CSS for it
// is worked out in plus-custom.ts, loaded the first time someone has a colour of their own; until it has loaded, the page keeps
// the colours it had. Resolves once the colour is on the page.
let latest: string | null = null;
// Every colour on the page changes in the same frame (globals.css, data-theme-switch, as a change of light or dark does): the
// page's many fades, each of its own length, had the new colour arriving in patches, which read as a flicker. What marks itself
// data-keep-motion (the chosen colour's ring, the mixer's knob) moves as ever.
let snapFrame = 0;
function snap(): void {
  const root = document.documentElement;
  root.setAttribute("data-theme-switch", "");
  cancelAnimationFrame(snapFrame);
  snapFrame = requestAnimationFrame(() => (snapFrame = requestAnimationFrame(() => root.removeAttribute("data-theme-switch"))));
}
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
  if (el.textContent !== css) {
    snap();
    el.textContent = css;
  }
}

let settled = "";

// `look` left out keeps the look the page has (the icon picker previews an icon without touching it).
export function applyPlusLook(theme: unknown, icon: unknown, look?: unknown): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const chosen = isAppTheme(theme) ? theme : DEFAULT_APP_THEME;
  const custom = isCustomAppTheme(chosen);
  const colours = custom ? "custom" : chosen;
  const show = () => {
    if (colours === DEFAULT_APP_THEME) {
      if (root.dataset.plusTheme === undefined) return;
      snap();
      delete root.dataset.plusTheme;
    } else if (root.dataset.plusTheme !== colours) {
      snap();
      root.dataset.plusTheme = colours;
    }
  };
  // A colour of one's own shows once its CSS is on the page (the root's attribute alone would show the default meanwhile).
  if (custom && !document.getElementById("plus-custom-theme")) void setCustomTheme(chosen).then(show);
  else {
    if (custom) void setCustomTheme(chosen);
    show();
  }
  const want = isPlusLook(look) ? look : undefined;
  if (look !== undefined && root.dataset.plusLook !== want) {
    snap();
    if (want) root.dataset.plusLook = want;
    else delete root.dataset.plusLook;
    // The browser's bar follows the look's page colour (lib/theme.ts reads it off the page).
    (window as Window & { __parleyTheme?: () => void }).__parleyTheme?.();
  }
  const choice = isAppIcon(icon) ? icon : DEFAULT_APP_ICON;
  const key = `${root.dataset.plusLook ?? ""}.${custom ? "" : chosen}.${choice}`;
  if (key === settled) return;
  settled = key;
  void import("./plus-icon").then(({ settleIcon }) => settleIcon(choice, key)).catch(() => {});
}
