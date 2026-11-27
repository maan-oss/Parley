"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { accountsHere } from "@/app/actions";
import { haptic } from "@/lib/haptics";
import { cn } from "@/lib/cn";
import type { Failure } from "@/lib/i18n/errors";
import type { User } from "@/lib/types";
import { Avatar, PopBadge } from "./ui";
import { useI18n } from "./i18n";

// The little the app's frame needs to know about the other accounts on this device (components/parley/accounts.tsx is the
// rest, loaded once the app has drawn): which accounts are here and what is unread in each, opening the Accounts sheet, the long
// press that opens it, and the Settings tab's photo. Kept apart so the first screen's code stays small.

export interface DeviceAccount {
  id: string;
  name: string;
  handle: string;
  hue: number;
  photo: string;
  unread: number;
  active: boolean;
}

export interface Listing {
  accounts: DeviceAccount[];
  addRefused: Failure | null;
  max: number;
}

// The last list the server gave, kept on the browser (they are the browser's own accounts), so the Settings tab and the profile
// card show the other accounts from the first paint after a reload.
const LIST_KEY = "parley.accounts.list";
let listing: Listing | null | undefined;
const listeners = new Set<() => void>();

function readKept(): Listing | null {
  try {
    const kept = JSON.parse(localStorage.getItem(LIST_KEY) ?? "null") as Listing | null;
    return kept && Array.isArray(kept.accounts) ? kept : null;
  } catch {
    return null;
  }
}

export function publishAccounts(next: Listing | null) {
  listing = next;
  try {
    if (next) localStorage.setItem(LIST_KEY, JSON.stringify(next));
    else localStorage.removeItem(LIST_KEY);
  } catch {
    // Not kept: the list comes from the server again next time.
  }
  for (const l of listeners) l();
}

let asking: Promise<void> | null = null;
export function refreshAccounts(): Promise<void> {
  asking ??= accountsHere()
    .then((fresh) => {
      if (fresh.accounts.length) publishAccounts(fresh);
    })
    .catch(() => undefined)
    .finally(() => {
      asking = null;
    });
  return asking;
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};

// The accounts on this device, the active one marked. Null until the server or the kept list says.
export function useDeviceAccounts(): Listing | null {
  return useSyncExternalStore(
    subscribe,
    () => (listing === undefined ? (listing = readKept()) : listing),
    () => null,
  );
}

// How many accounts are signed in here (one, until known), and the unread messages waiting in the ones that aren't `meId`.
export function useOtherAccounts(meId: string): { count: number; unread: number; others: DeviceAccount[] } {
  const list = useDeviceAccounts();
  const others = (list?.accounts ?? []).filter((a) => a.id !== meId);
  return { count: Math.max(1, list?.accounts.length ?? 1), unread: others.reduce((n, a) => n + a.unread, 0), others };
}

// ----- Opening the sheet from anywhere -----

let sheetOpen = false;
const sheetListeners = new Set<() => void>();
export function setAccountsOpen(open: boolean) {
  sheetOpen = open;
  for (const l of sheetListeners) l();
}
export function openAccounts() {
  setAccountsOpen(true);
  void refreshAccounts();
}
export function useAccountsOpen() {
  return useSyncExternalStore(
    (cb) => {
      sheetListeners.add(cb);
      return () => sheetListeners.delete(cb);
    },
    () => sheetOpen,
    () => false,
  );
}

// A long press on the Settings tab (the phone's tab bar) or on your photo in the rail opens the sheet, as WhatsApp does on its
// You tab. A finger that moves first is a drag (the tab bar's lens) or a scroll, not a press. The click that ends a long press is
// dropped, so the tab doesn't open as well; a right-click on a computer opens the sheet too.
const HOLD_MS = 420;
const HOLD_SLOP = 8;
export function useAccountsPress() {
  const timer = useRef<number | null>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const fired = useRef(false);
  const cancel = useCallback(() => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    timer.current = null;
    start.current = null;
  }, []);
  useEffect(() => cancel, [cancel]);
  const open = () => {
    fired.current = true;
    haptic("light");
    openAccounts();
  };
  return {
    onPointerDown: (e: ReactPointerEvent<HTMLElement>) => {
      if (!e.isPrimary || (e.pointerType === "mouse" && e.button !== 0)) return;
      fired.current = false;
      start.current = { x: e.clientX, y: e.clientY };
      if (timer.current !== null) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => {
        timer.current = null;
        if (start.current) open();
      }, HOLD_MS);
    },
    onPointerMove: (e: ReactPointerEvent<HTMLElement>) => {
      const s = start.current;
      if (s && Math.hypot(e.clientX - s.x, e.clientY - s.y) > HOLD_SLOP) cancel();
    },
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onPointerLeave: cancel,
    onContextMenu: (e: ReactMouseEvent<HTMLElement>) => {
      // A touch's long press would show the browser's own link menu; a right-click on a computer asks for this sheet.
      e.preventDefault();
      if (!fired.current) open();
    },
    onClickCapture: (e: ReactMouseEvent<HTMLElement>) => {
      if (!fired.current) return;
      fired.current = false;
      e.preventDefault();
      e.stopPropagation();
    },
  };
}

// The badge for what waits in the other accounts: a dot on a photo or a tab.
export function OthersDot({ meId, className }: { meId: string; className?: string }) {
  const { t } = useI18n();
  const { unread } = useOtherAccounts(meId);
  return (
    <PopBadge show={unread > 0} value={unread > 0 ? 1 : 0} label={t("settings.accounts.othersUnread", { count: unread })} className={cn("absolute! size-[10px] rounded-full bg-(--badge)", className)}>
      <span />
    </PopBadge>
  );
}

// The Settings tab's icon once more than one account is signed in here: the active account's photo, so it is always plain whose
// Parley this is, with a dot when another account has something unread. The switch's photo lands on it (switch-veil.tsx);
// the tab bar's ink copy (`copy`) is drawn without the mark, so the photo has one home.
export function AccountGlyph({ me, active, copy = false }: { me: Pick<User, "id" | "name" | "hue" | "photo">; active: boolean; copy?: boolean }) {
  return (
    <span className="relative grid place-items-center">
      <span data-tab-account={copy ? undefined : ""} className={cn("rounded-full transition-[box-shadow] duration-base", active && "shadow-[0_0_0_2px_var(--background),0_0_0_3.5px_var(--foreground)]")}>
        <Avatar name={me.name} hue={me.hue} photo={me.photo} size={24} />
      </span>
      <OthersDot meId={me.id} className="-top-0.5 -end-1 ring-2 ring-background" />
    </span>
  );
}
