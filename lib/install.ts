// Installing Parley as an app. Chrome and Edge (on a computer and on Android) offer an install of their own, which they
// announce once with `beforeinstallprompt`; Parley keeps that and asks for it from a button of its own. Safari has no such
// call: on an iPhone or iPad Parley is added from the Share menu, and on a Mac from File, so Parley shows the way there.
// Installed, it opens in its own window from the Start menu, Dock or Home Screen, signed in as in the browser, with alerts.

// Kept from the first moment of the page (in the page's head, app/layout.tsx), so the browser's one announcement is never
// missed by a button drawn later.
export const INSTALL_SCRIPT = `(function(){try{var w=window,t=function(){w.dispatchEvent(new Event("parley-install"))};w.addEventListener("beforeinstallprompt",function(e){e.preventDefault();w.__parleyInstall=e;t()});w.addEventListener("appinstalled",function(){w.__parleyInstall=null;w.__parleyInstalled=true;t()})}catch(e){}})();`;

// "prompt": the browser's own install. "phone": Safari on an iPhone or iPad. "mac": Safari on a Mac. "none": installed
// already, inside the phone apps, or a browser that can't install (Firefox on a computer).
export type InstallWay = "prompt" | "phone" | "mac" | "none";

type PromptEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
type InstallWindow = Window & {
  __parleyInstall?: PromptEvent | null;
  __parleyInstalled?: boolean;
  Capacitor?: { isNativePlatform?: () => boolean };
};

const MODES = ["(display-mode: standalone)", "(display-mode: window-controls-overlay)", "(display-mode: minimal-ui)"];

function installedAlready(w: InstallWindow): boolean {
  if (w.__parleyInstalled || w.Capacitor?.isNativePlatform?.() === true) return true;
  if ((navigator as Navigator & { standalone?: boolean }).standalone === true) return true;
  return MODES.some((m) => w.matchMedia(m).matches);
}

export function installWay(): InstallWay {
  if (typeof window === "undefined") return "none";
  const w = window as InstallWindow;
  if (installedAlready(w)) return "none";
  if (w.__parleyInstall) return "prompt";
  const ua = navigator.userAgent;
  // iPadOS asks for the desktop site and names itself a Mac; its touch screen gives it away.
  const touchMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/.test(ua) || touchMac) return "phone";
  // Safari on a Mac (17 and later adds web apps to the Dock). Chrome, Edge and Firefox on a Mac name themselves too.
  if (/Macintosh/.test(ua) && /Version\/(1[7-9]|[2-9]\d)/.test(ua) && /Safari\//.test(ua) && !/Chrome|Chromium|CriOS|Edg|Firefox|FxiOS|OPR/.test(ua)) return "mac";
  return "none";
}

export function subscribeInstall(onChange: () => void): () => void {
  window.addEventListener("parley-install", onChange);
  const queries = MODES.map((m) => window.matchMedia(m));
  for (const q of queries) q.addEventListener("change", onChange);
  return () => {
    window.removeEventListener("parley-install", onChange);
    for (const q of queries) q.removeEventListener("change", onChange);
  };
}

// The browser's own install window. True when the person installed Parley. The browser's prompt works once, so it is let
// go either way; the browser announces again later if Parley still isn't installed.
export async function promptInstall(): Promise<boolean> {
  const w = window as InstallWindow;
  const event = w.__parleyInstall;
  if (!event) return false;
  w.__parleyInstall = null;
  try {
    await event.prompt();
    const { outcome } = await event.userChoice;
    if (outcome === "accepted") w.__parleyInstalled = true;
    return outcome === "accepted";
  } catch {
    return false;
  } finally {
    window.dispatchEvent(new Event("parley-install"));
  }
}

// A computer rather than a phone or tablet: the install says "this computer" there.
export function onComputer(): boolean {
  if (typeof window === "undefined") return true;
  return !/Android|iPhone|iPad|iPod|Mobile/.test(navigator.userAgent) && !(navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));
}
