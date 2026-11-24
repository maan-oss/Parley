"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { Lock } from "lucide-react";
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

// With `cover`, it is the splash kept over the first screen as that takes over: fixed on top, still (nothing rises in again),
// fading out on the compositor, and gone (onGone) once it has.
export function BootShell({ waiting, cover = false, onGone }: { waiting: boolean; cover?: boolean; onGone?: () => void }) {
  const { t } = useI18n();
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (!cover) shown = true;
  }, [cover]);
  const goneRef = useRef(onGone);
  useEffect(() => {
    goneRef.current = onGone;
  });
  useLayoutEffect(() => {
    const el = root.current;
    if (!cover || !el) return;
    const fade = el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, delay: 40, easing: "cubic-bezier(0.33, 0, 0.2, 1)", fill: "forwards" });
    fade.onfinish = () => goneRef.current?.();
    return () => fade.cancel();
  }, [cover]);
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
    // hand-over: it sits at the very middle, and what comes under it hangs below it rather than pushing it up. After a beat
    // (most opens never see it) a slim bar runs under the mark; the line about what it waits for comes only when there is
    // something to wait for; and at the foot, as a phone's messenger says it while it opens, that it is end-to-end encrypted.
    <div ref={root} className={cn("app-canvas grid h-dvh w-full place-items-center", cover ? "pointer-events-none fixed inset-0 z-[300] [&_*]:[animation:none]" : "relative")} aria-busy={cover ? undefined : true} aria-hidden={cover || undefined} data-boot="">
      <div className="relative">
        <Logo size={96} className="drop-shadow-[0_18px_26px_rgb(0_0_0/0.24)]" />
        <div className="absolute start-1/2 top-full mt-9 flex w-56 -translate-x-1/2 flex-col items-center gap-4 rtl:translate-x-1/2">
          <span aria-hidden className={cn("boot-bar", cover && "invisible")} />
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
      <p className="absolute inset-x-0 bottom-[calc(env(safe-area-inset-bottom)+30px)] flex items-center justify-center gap-1.5 text-[12.5px] font-medium text-muted-foreground [animation:enter-rise_520ms_var(--ease-out)_250ms_both]">
        <Lock size={12} strokeWidth={2.2} aria-hidden />
        {t("calls.screen.encrypted")}
      </p>
    </div>
  );
}
