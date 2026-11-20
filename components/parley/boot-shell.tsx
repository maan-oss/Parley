"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { Logo, Spinner } from "./ui";
import { useI18n } from "./i18n";

// What the app shows in the moment before it has its state: the page sent without the state (this device keeps a copy,
// lib/device-store.ts) between the page's first paint and its code starting, and, when the device has no copy to draw from,
// while the state is fetched. Most opens draw the chats in the very next frame, so the mark only fades in after a beat;
// a slow phone shows it, as a native app shows its splash. Without a copy and without a network, it says what it waits for.
// Whether the splash was on screen before the chats took over (the page came without the state), so the hand-over can be a
// quick fade, as a phone's own launch screen gives way to the app, rather than a cut.
let shown = false;
export function bootWasShown(): boolean {
  return shown;
}

export function BootShell({ waiting }: { waiting: boolean }) {
  const { t } = useI18n();
  useLayoutEffect(() => {
    shown = true;
  }, []);
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    if (!waiting) return;
    const sync = () => setOffline(!navigator.onLine);
    sync();
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, [waiting]);
  return (
    // The mark is where the native splash put it (the same size and place as android/app/src/main/res/drawable/splash.xml), so it doesn't move on the
    // hand-over. Only the status line comes in, after a beat, when there is something to wait for.
    <div className="app-canvas grid h-dvh w-full place-items-center" aria-busy="true" data-boot="">
      <div className="flex flex-col items-center gap-6">
        <Logo size={96} className="drop-shadow-[0_18px_26px_rgb(0_0_0/0.24)]" />
        <p role="status" aria-live="polite" className="flex h-5 items-center gap-2 text-[13px] font-medium text-muted-foreground [animation:enter-rise_520ms_var(--ease-out)_700ms_both]">
          {waiting && (
            <>
              <Spinner size={13} className="shrink-0" />
              <span>{offline ? t("chats.connection.waiting") : t("chats.connection.connecting")}</span>
            </>
          )}
        </p>
      </div>
    </div>
  );
}
