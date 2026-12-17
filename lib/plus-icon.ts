// Parley's icon, wherever it shows: the installed phone app's own icon on the home screen (lib/native/app-icon.ts), and in a
// browser the tab (with the unread count on it, as Gmail does), the home screen when
// Parley is added there (the web app manifest and Apple's touch icon), the count on that home-screen icon, and the alerts the
// service worker shows (public/sw-core.js). Loaded only once there is an icon or a count to put somewhere (lib/plus-look.ts,
// shell.tsx), so none of it is in the app's first load.
import { DEFAULT_APP_ICON, isAppIcon } from "./billing-rules";
import { LOOK_COOKIE } from "./plus-look-script";
import { setAppIcon } from "./native/app-icon";

let icon = DEFAULT_APP_ICON;
let count = 0;
let drawn = "";

function hrefs(id: string) {
  if (id === DEFAULT_APP_ICON) return { svg: "/icon.svg", png: "/icon-192.png", apple: "/apple-icon.png", manifest: "/manifest.webmanifest" };
  return { svg: `/plus-icons/${id}.svg`, png: `/plus-icons/${id}-192.png`, apple: `/plus-icons/${id}-180.png`, manifest: `/plus-manifest/${id}` };
}

function setHref(selector: string, href: string) {
  for (const link of document.querySelectorAll<HTMLLinkElement>(selector)) if (link.getAttribute("href") !== href) link.setAttribute("href", href);
}

// The page's icon links, each marked once with the kind it was drawn as (the SVG one and the PNG one), so it can be put back.
function iconLinks(): HTMLLinkElement[] {
  const links = [...document.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]')];
  for (const l of links) l.dataset.icon ??= l.type === "image/svg+xml" || /\.svg(?:$|\?)/.test(l.getAttribute("href") ?? "") ? "svg" : "png";
  return links;
}

// The icon's picture, decoded once per icon rather than for every count drawn on it.
const pictures = new Map<string, Promise<HTMLImageElement>>();
function picture(src: string): Promise<HTMLImageElement> {
  let p = pictures.get(src);
  if (!p) {
    const img = new Image();
    img.src = src;
    p = img.decode().then(() => img);
    p.catch(() => pictures.delete(src));
    pictures.set(src, p);
  }
  return p;
}

// At most one drawing every 800 ms: a burst of messages changes the count with each one, and drawing the tab's icon each time
// took more than half the work of showing them (17 Dec test). The last count always gets drawn.
let lastPaint = 0;
let paintTimer: ReturnType<typeof setTimeout> | null = null;
function paintTab(): Promise<void> {
  const wait = 800 - (Date.now() - lastPaint);
  if (wait > 0) {
    paintTimer ??= setTimeout(() => {
      paintTimer = null;
      void paintTab();
    }, wait);
    return Promise.resolve();
  }
  lastPaint = Date.now();
  return paintNow();
}

// The tab's icon: the icon itself, or with the unread count drawn on its corner.
async function paintNow() {
  const { svg, png } = hrefs(icon);
  const want = `${icon}:${count}`;
  if (want === drawn) return;
  drawn = want;
  if (count <= 0) {
    for (const link of iconLinks()) {
      const isSvg = link.dataset.icon === "svg";
      if (isSvg && link.type !== "image/svg+xml") link.type = "image/svg+xml";
      const href = isSvg ? svg : png;
      // Only when it changes: browsers read an icon again each time it is set, and the tab can flicker.
      if (link.getAttribute("href") !== href) link.setAttribute("href", href);
    }
    return;
  }
  let img: HTMLImageElement;
  try {
    img = await picture(png);
  } catch {
    drawn = "";
    return;
  }
  if (drawn !== want) return;
  const size = 64;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d");
  if (!ctx) return;
  ctx.drawImage(img, 0, 0, size, size);
  const text = count > 99 ? "99+" : String(count);
  ctx.font = `700 ${text.length > 2 ? 22 : 28}px system-ui, -apple-system, "Segoe UI", sans-serif`;
  const w = Math.max(36, ctx.measureText(text).width + 16);
  const h = 36;
  const x = size - w;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.roundRect(x - 2, -2, w + 4, h + 4, (h + 4) / 2);
  ctx.fill();
  ctx.fillStyle = "#e5262b";
  ctx.beginPath();
  ctx.roundRect(x, 0, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + w / 2, h / 2 + 1);
  const url = c.toDataURL("image/png");
  for (const link of iconLinks()) {
    link.removeAttribute("type");
    link.setAttribute("href", url);
  }
}

// Next.js may put the page's icon links back as a screen changes: drawn again over them.
function repaintTab(): void {
  drawn = "";
  void paintTab();
}

// The icon chosen (and the look and colours it came with, for the next first paint).
export function settleIcon(id: string, saved: string): void {
  icon = isAppIcon(id) ? id : DEFAULT_APP_ICON;
  const { apple, manifest } = hrefs(icon);
  if (!document.cookie.split("; ").includes(`${LOOK_COOKIE}=${saved}`)) document.cookie = `${LOOK_COOKIE}=${saved};path=/;max-age=31536000;samesite=lax`;
  setHref('link[rel="apple-touch-icon"]', apple);
  // Chrome reads the manifest again when Parley added to a home screen is opened, and takes a new icon from it.
  setHref('link[rel="manifest"]', manifest);
  void paintTab();
  setAppIcon(icon);
  setTabCount(Number(document.documentElement.dataset.unreadTotal) || 0);
  // The service worker's alerts show it too: it keeps the icon of each account on this device.
  const account = document.querySelector<HTMLMetaElement>('meta[name="parley-account"]')?.content ?? "";
  navigator.serviceWorker?.ready.then((reg) => reg.active?.postMessage({ type: "plus-icon", account, icon })).catch(() => {});
}

// The unread count, as the tab's title has it (shell.tsx writes it on the page's root, data-unread-total): on the tab's icon, and
// on Parley's icon on the home screen or dock where the system shows one. Icon links Next.js puts back as a screen changes
// get the count drawn on them again. Watched from when this is first loaded (lib/plus-look.ts loads it as the app starts).
if (typeof document !== "undefined") {
  const root = document.documentElement;
  const read = () => setTabCount(Number(root.dataset.unreadTotal) || 0);
  new MutationObserver(read).observe(root, { attributes: true, attributeFilter: ["data-unread-total"] });
  new MutationObserver((list) => {
    if (list.some((m) => [...m.addedNodes].some((node) => node instanceof HTMLLinkElement && /\bicon\b/.test(node.rel)))) repaintTab();
  }).observe(document.head, { childList: true });
}
function setTabCount(n: number): void {
  if (n === count && drawn) return;
  count = Math.max(0, Math.floor(n));
  void paintTab();
  const nav = navigator as Navigator & { setAppBadge?: (n?: number) => Promise<void>; clearAppBadge?: () => Promise<void> };
  if (count > 0) nav.setAppBadge?.(count).catch(() => {});
  else nav.clearAppBadge?.().catch(() => {});
}
