import { useSyncExternalStore } from "react";
import type { GlassSwitch } from "./glass-controls";
import type { meltMenu } from "@/lib/menu-melt";

// The glass that only shows once something is touched (a switch's lens, the outline a menu melts out of its key), kept off the
// first load: the chat list has neither. It is fetched as soon as the page is touched, or once it is idle, and until it is here
// a switch is drawn still and works by its tap (ui.tsx), and a menu opens out of its key without the melt.
let switches: typeof GlassSwitch | null = null;
let melting: typeof meltMenu | null = null;
let asked: Promise<unknown> | null = null;
let held = false;
const heard = new Set<() => void>();

export function loadGlass(): Promise<unknown> {
  return (asked ??= Promise.all([
    import("@/lib/menu-melt").then((m) => (melting = m.meltMenu)),
    import("./glass-controls").then((m) => {
      // Never swapped under a finger: the press would be lost with the still one.
      const put = () => {
        if (held) return void window.setTimeout(put, 60);
        switches = m.GlassSwitch;
        heard.forEach((f) => f());
      };
      put();
    }),
  ]).catch(() => {
    // Asked again at the next touch: offline for a moment isn't for good.
    asked = null;
  }));
}

/** A still switch is being pressed: it stays until the press has been taken. */
export function holdStill(on: boolean) {
  if (on) held = true;
  else window.setTimeout(() => (held = false), 80);
}

/** What melts a menu out of its key, if it is here yet. */
export const menuMelt = () => melting;

/** The switch with its lens, or null while it is on its way (and on the server). */
export const useGlassSwitch = () =>
  useSyncExternalStore(
    (f) => {
      heard.add(f);
      return () => void heard.delete(f);
    },
    () => switches,
    () => null,
  );
