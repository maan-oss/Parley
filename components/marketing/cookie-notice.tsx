"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const SEEN = "parley.cookies";

// The cookie notice. It names the three cookies Parley sets and says there are no advertising or analytics cookies.
// It comes up once after the page settles, and "Got it" remembers the choice on this device.
export function CookieNotice() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(SEEN)) return;
    } catch {
      // Without storage the notice comes back on each visit, which is harmless.
    }
    const timer = window.setTimeout(() => setOpen(true), 2000);
    return () => window.clearTimeout(timer);
  }, []);

  if (!open) return null;

  const accept = () => {
    try {
      localStorage.setItem(SEEN, "ok");
    } catch {
      // As above.
    }
    setOpen(false);
  };

  return (
    <section
      aria-labelledby="cookie-title"
      className="glass-strong fixed inset-x-3 bottom-3 z-[55] rounded-3xl p-5 motion-safe:animate-[toast-in_420ms_cubic-bezier(0.22,1,0.36,1)_both] md:inset-x-auto md:right-6 md:bottom-6 md:max-w-[440px] md:p-6"
    >
      <h2 id="cookie-title" className="text-[16px] font-semibold tracking-[-0.01em]">Cookies</h2>
      <p className="mt-2 text-[14.5px] leading-relaxed text-muted-foreground">
        Parley sets three cookies. <code className="text-[13.5px] text-foreground">session</code> keeps you signed in.{" "}
        <code className="text-[13.5px] text-foreground">parley_lang</code> remembers your language.{" "}
        <code className="text-[13.5px] text-foreground">parley_link</code> holds a new device&apos;s place while it waits to be approved. Settings such as your
        theme stay in this browser. There are no advertising or analytics cookies.
      </p>
      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={accept}
          className="metal inline-flex h-10 items-center rounded-full px-5 text-[14.5px] font-semibold transition-[filter] duration-200 hover:brightness-110 active:scale-[0.98]"
        >
          Got it
        </button>
        <Link href="/privacy" className="glass inline-flex h-10 items-center rounded-full px-4 text-[14.5px] font-medium">
          Privacy details
        </Link>
      </div>
    </section>
  );
}
