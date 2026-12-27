"use client";

// A sticker looked at closely (StickerPeek.kt in the app). Held, it grows out of its tile to the middle of the screen, playing;
// the finger slid to another shows that one instead; let go, it goes back. Held a moment longer it brings what can be done with
// it under it, and stays: let go on one of those, or tap one after. A right click brings both at once.

import { AnimatePresence } from "motion/react";
import * as motion from "motion/react-m";
import { useEffect, useEffectEvent, useRef, useState, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";
import { useMounted, useReduceMotion } from "./ui";

export const PEEK_MS = 380;
const MENU_MS = 700;

export interface PeekItem {
  key: string;
  label: string;
  icon: ReactNode;
  danger?: boolean;
  run: () => void;
}
export interface Peek {
  ref: string;
  from: DOMRect;
  menu: boolean;
}

const tileAt = (root: HTMLElement, x: number, y: number) => {
  const el = document.elementsFromPoint(x, y).find((e) => root.contains(e) && e.closest("[data-sticker]"));
  return el?.closest<HTMLElement>("[data-sticker]") ?? null;
};
const itemAt = (x: number, y: number) => document.elementsFromPoint(x, y).find((e) => e.closest("[data-peek-item]"))?.closest<HTMLElement>("[data-peek-item]") ?? null;

// The hold itself, on whatever holds the tiles (each marked data-sticker). `hasMenu`: whether there is anything to do with one.
export function useStickerPeek(root: RefObject<HTMLElement | null>, hasMenu: (ref: string) => boolean) {
  const [peek, setPeek] = useState<Peek | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const now = useRef<Peek | null>(null);
  const put = (p: Peek | null) => {
    now.current = p;
    setPeek(p);
  };
  const menuFor = useEffectEvent((ref: string) => hasMenu(ref));
  const show = useEffectEvent((p: Peek | null) => put(p));
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    let start: { x: number; y: number } | null = null;
    let holding = false;
    let timer = 0;
    let menuTimer = 0;
    let rest = 0;
    let next: string | null = null;
    const clear = () => {
      window.clearTimeout(timer);
      window.clearTimeout(menuTimer);
      window.clearTimeout(rest);
      next = null;
    };
    const armMenu = () => {
      window.clearTimeout(menuTimer);
      menuTimer = window.setTimeout(() => {
        const p = now.current;
        if (!p || p.menu || !menuFor(p.ref)) return;
        haptic("light");
        show({ ...p, menu: true });
      }, MENU_MS);
    };
    const open = (tile: HTMLElement) => {
      haptic(now.current ? "selection" : "light");
      show({ ref: tile.dataset.sticker!, from: tile.getBoundingClientRect(), menu: false });
      armMenu();
    };
    const onStart = (e: TouchEvent) => {
      clear();
      if (e.touches.length !== 1 || now.current) return;
      const tile = (e.target as HTMLElement).closest<HTMLElement>("[data-sticker]");
      if (!tile) return;
      start = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      timer = window.setTimeout(() => {
        holding = true;
        open(tile);
      }, PEEK_MS);
    };
    const onMove = (e: TouchEvent) => {
      const { clientX: x, clientY: y } = e.touches[0];
      if (!holding) {
        // Moved before it was held: the list is being scrolled.
        if (start && Math.hypot(x - start.x, y - start.y) > 8) clear();
        return;
      }
      if (e.cancelable) e.preventDefault();
      const p = now.current;
      if (!p) return;
      if (p.menu) {
        const item = itemAt(x, y)?.dataset.peekItem ?? null;
        setOver((was) => {
          if (item && item !== was) haptic("selection");
          return item;
        });
        return;
      }
      const tile = tileAt(el, x, y);
      const ref = tile?.dataset.sticker ?? null;
      if (!tile || ref === p.ref) {
        window.clearTimeout(rest);
        next = null;
      } else if (ref !== next) {
        next = ref;
        window.clearTimeout(rest);
        rest = window.setTimeout(() => open(tile), 40);
      }
    };
    const onEnd = (e: TouchEvent) => {
      clear();
      start = null;
      if (!holding) return;
      holding = false;
      // The finger lifting is not a tap on the tile under it.
      if (e.cancelable) e.preventDefault();
      const p = now.current;
      if (!p?.menu) return show(null);
      const t = e.changedTouches[0];
      const item = t && e.type === "touchend" ? itemAt(t.clientX, t.clientY) : null;
      setOver(null);
      item?.click();
    };
    const onMenu = (e: MouseEvent) => {
      const tile = (e.target as HTMLElement).closest<HTMLElement>("[data-sticker]");
      if (!tile) return;
      e.preventDefault();
      if (!now.current && !holding && !start) show({ ref: tile.dataset.sticker!, from: tile.getBoundingClientRect(), menu: menuFor(tile.dataset.sticker!) });
    };
    el.addEventListener("touchstart", onStart, { passive: true });
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd);
    el.addEventListener("touchcancel", onEnd);
    el.addEventListener("contextmenu", onMenu);
    return () => {
      clear();
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
      el.removeEventListener("contextmenu", onMenu);
    };
  }, [root]);
  return { peek, over, close: () => put(null) };
}

const GROW = { type: "spring", visualDuration: 0.34, bounce: 0.2 } as const;

export function StickerPeek({ peek, over, onClose, art, items, label }: { peek: Peek | null; over: string | null; onClose: (back?: boolean) => void; art: (ref: string) => ReactNode; items: PeekItem[]; label: string }) {
  const mounted = useMounted();
  const reduce = useReduceMotion();
  const menu = useRef<HTMLDivElement>(null);
  const close = useEffectEvent(() => onClose(true));
  const on = !!peek;
  const withMenu = !!peek?.menu;
  useEffect(() => {
    if (!on) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopImmediatePropagation();
      close();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [on]);
  useEffect(() => {
    if (withMenu && window.matchMedia("(pointer: fine)").matches) menu.current?.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
  }, [withMenu]);
  if (!mounted) return null;
  const size = Math.min(210, window.innerWidth * 0.54);
  // Over the tiles, where there is room above them: the ones to slide to stay in sight.
  const top = peek && peek.from.top > size + 190 ? Math.min(peek.from.top - 24, window.innerHeight * 0.62) : window.innerHeight;
  return createPortal(
    <AnimatePresence>
      {peek && (
        <motion.div
          key="peek"
          role="dialog"
          aria-label={label}
          data-sticker-peek={peek.ref}
          data-sticker-menu-open={peek.menu ? "" : undefined}
          className={cn("fixed inset-0 z-[90] bg-background/55 backdrop-blur-[14px]", !peek.menu && "pointer-events-none")}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.16 } }}
          transition={{ duration: 0.18 }}
          // On the lift, not the press: gone at the press, the same tap went on to the sticker under it and sent it.
          onClick={(e) => e.target === e.currentTarget && onClose()}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 flex flex-col items-center justify-center" style={{ height: top }}>
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.div
                key={peek.ref}
                className="grid place-items-center"
                style={{ width: size, height: size }}
                initial={reduce ? { opacity: 0 } : { opacity: 0.2, scale: 0.55 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: reduce ? 1 : 0.7, transition: { duration: 0.12 } }}
                transition={GROW}
              >
                {art(peek.ref)}
              </motion.div>
            </AnimatePresence>
            {/* Its room is kept, so the sticker doesn't move as this comes. */}
            <div className="mt-5 h-[104px]">
              <AnimatePresence>
                {peek.menu && items.length > 0 && (
                  <motion.div
                    ref={menu}
                    key="menu"
                    role="menu"
                    aria-label={label}
                    data-sticker-menu
                    className="menu-glass pointer-events-auto w-[256px] origin-top rounded-[32px] p-1.5"
                    initial={{ opacity: 0, scale: reduce ? 1 : 0.86, y: reduce ? 0 : -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.1 } }}
                    transition={GROW}
                  >
                    {items.map((x) => (
                      <button
                        key={x.key}
                        type="button"
                        role="menuitem"
                        data-peek-item={x.key}
                        onClick={x.run}
                        className={cn(
                          "focus-inset flex min-h-[44px] w-full items-center gap-3.5 rounded-[22px] px-3.5 py-[5px] text-start text-[17px] leading-[22px] tracking-[-0.025em] transition-colors hover:bg-foreground/[0.07] focus-visible:bg-foreground/[0.08] active:bg-foreground/[0.1]",
                          over === x.key && "bg-foreground/[0.1]",
                          x.danger && "text-(--danger)",
                        )}
                      >
                        {x.icon}
                        {x.label}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
