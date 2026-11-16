"use client";

import { useEffect, useState } from "react";
import { Logo } from "@/components/parley/logo";

// The loading screen. The server draws it in the first HTML, so it shows on the first paint, and CSS lifts it away
// (see .intro-screen in landing.css). This component only handles the two things that need the page to be running:
// a click or Escape skips the screen, and the element is removed once the lift has finished.
export function IntroOverlay() {
  const [phase, setPhase] = useState<"show" | "hidden">("show");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPhase("hidden");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (phase === "hidden") return null;

  return (
    <div
      role="status"
      aria-label="Loading Parley"
      onClick={() => setPhase("hidden")}
      onAnimationEnd={(event) => {
        if (event.animationName === "intro-lift") setPhase("hidden");
      }}
      className="intro-screen fixed inset-0 z-[80] flex cursor-pointer flex-col items-center justify-center gap-6 bg-[var(--background)]"
    >
      <div className="motion-safe:animate-[intro-mark_900ms_cubic-bezier(0.22,1,0.36,1)_both]">
        <Logo size={56} />
      </div>
      <p className="text-[18px] font-semibold tracking-[-0.01em] motion-safe:animate-[intro-rise_700ms_200ms_cubic-bezier(0.22,1,0.36,1)_both]">Parley</p>
      <div className="h-[2px] w-44 overflow-hidden rounded-full bg-[var(--muted)]">
        <div className="h-full origin-left rounded-full metal motion-safe:animate-[intro-fill_900ms_ease-out_200ms_both]" />
      </div>
      <p className="absolute bottom-8 text-[13px] text-muted-foreground">
        <span className="pointer-coarse:hidden">Click to skip</span>
        <span className="hidden pointer-coarse:inline">Tap to skip</span>
      </p>
    </div>
  );
}
