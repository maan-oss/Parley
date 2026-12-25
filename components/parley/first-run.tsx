"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { HELLO_COOKIE } from "@/lib/first-run";
import { haptic } from "@/lib/haptics";
import { useT } from "./i18n";
import { Logo } from "./logo";
import { LightRings, NIGHT } from "./night";

// The first run's opening, played once per browser (HELLO_COOKIE, lib/first-run.ts), on a phone, on a computer and in the Android
// app alike (ui/auth/Night.kt):
//
//   1. The mark alone, large, on black. It draws in a little and goes.
//   2. Light comes in from the top of the screen in rings, and three lines of large words stack up in the middle, each rising into
//      place a beat after the last.
//   3. The two ways in spring up at the foot, one after the other, and the mark comes back small, over the words. The rings go on
//      spreading. It rests here until a way in is chosen.
//
// Any tap or key during it goes straight to its last frame, where Enter takes the first way in. Nothing here moves under reduced
// motion or when the phone is saving power: the first screen simply follows, as for a browser that has been here before.

// When the words start, and when everything is up, in milliseconds.
const WORDS_AT = 560;
const REST_AT = 1900;
// The dark clearing off the first screen at the end.
export const LIGHTS_UP_MS = 520;
// The mark's width on the launch screen (the native apps' launch screens draw it at this size too).
export const LAUNCH_MARK = 96;

// Which way in was chosen on the film's title.
export type Way = "up" | "in";

// `onDone(way, lit)`: the opening is over. `way` is the choice made on it; `lit` is true when it is on screen and now clearing (the
// caller keeps this layer for LIGHTS_UP_MS so it can). With neither, the first screen simply follows.
export function HelloFilm({ onDone, splash = false }: { onDone: (way?: Way, lit?: boolean) => void; splash?: boolean }) {
  const t = useT();
  const title = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const big = useRef<HTMLDivElement>(null);
  const choose = useRef<(way: Way) => void>(() => {});
  const after = useRef(onDone);
  useEffect(() => {
    after.current = onDone;
  }, [onDone]);

  useEffect(() => {
    // "film": coming in. "title": all up, resting. "gone": a way in was chosen, or nothing was to be played.
    let state: "film" | "title" | "gone" = "film";
    const timers: number[] = [];
    const later = (f: () => void, ms: number) => timers.push(window.setTimeout(f, ms));
    const seen = () => {
      document.cookie = `${HELLO_COOKIE}=1;path=/;max-age=31536000;samesite=lax`;
    };
    if (still()) {
      later(() => {
        state = "gone";
        seen();
        after.current();
      }, 260);
      return () => timers.forEach((x) => window.clearTimeout(x));
    }
    const show = (now: boolean) => {
      const el = title.current;
      if (!el) return;
      el.dataset.on = now ? "now" : "1";
      el.inert = false;
      if (now && big.current) big.current.style.display = "none";
      seen();
    };
    // The tap that cut the opening short ends a moment later, over whichever button has come up under the finger: not a choice.
    let skipped = -Infinity;
    const skip = (e: Event) => {
      if (state === "title" && e instanceof KeyboardEvent && e.key === "Enter" && !e.repeat && !(document.activeElement instanceof HTMLButtonElement)) {
        e.preventDefault();
        choose.current("up");
        return;
      }
      if (state !== "film") return;
      // A key that belongs to the browser or the system (a shortcut, Tab away) is left alone.
      if (e instanceof KeyboardEvent && (e.metaKey || e.ctrlKey || e.altKey)) return;
      state = "title";
      if (!(e instanceof KeyboardEvent)) skipped = performance.now();
      show(true);
    };
    window.addEventListener("pointerdown", skip, true);
    window.addEventListener("keydown", skip, true);
    choose.current = (way) => {
      if (state === "gone" || performance.now() - skipped < 450) return;
      state = "gone";
      seen();
      haptic("light");
      if (title.current) title.current.inert = true;
      layer.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: LIGHTS_UP_MS, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" });
      requestAnimationFrame(() => window.setTimeout(() => after.current(way, true), 0));
    };
    layer.current?.setAttribute("data-going", "");
    later(() => state === "film" && show(false), WORDS_AT);
    later(() => {
      if (state === "film") state = "title";
    }, REST_AT);
    return () => {
      timers.forEach((x) => window.clearTimeout(x));
      window.removeEventListener("pointerdown", skip, true);
      window.removeEventListener("keydown", skip, true);
    };
  }, []);

  const lines = t("auth.welcome.words").split("|");
  const way = "inline-flex h-14 cursor-pointer items-center justify-center rounded-full px-8 text-[17px] font-semibold tracking-[-0.01em] outline-offset-[3px] outline-[#f2ede3] transition-[scale,background-color] duration-150 ease-out select-none active:scale-[0.97] focus-visible:outline-2";
  return (
    <div ref={layer} data-film-stage className="absolute inset-0 overflow-hidden text-[#f2ede3]" style={{ background: NIGHT }}>
      <LightRings delay={WORDS_AT - 160} />
      {/* The mark alone (in the app its launch screen has just shown it, at the launch screen's own size). */}
      <div ref={big} aria-hidden className="pointer-events-none absolute inset-0 grid place-items-center">
        <div data-film="on" className="film-mark" style={{ width: splash ? LAUNCH_MARK : 132 }}>
          <Logo size={splash ? LAUNCH_MARK : 132} />
        </div>
      </div>
      <div ref={title} data-film-title inert className="absolute inset-0 flex flex-col items-center text-center md:justify-center">
        <div className="flex flex-1 flex-col items-center justify-center px-6 md:flex-none">
          {/* data-launch-mark: the first screen measures this to move its own mark from here (auth-screen.tsx). */}
          <div data-in="mark" data-launch-mark style={{ "--i": 420 } as CSSProperties}>
            <Logo size={62} className="[@media(max-height:560px)]:!h-10 [@media(max-height:560px)]:!w-auto" />
          </div>
          <h1 aria-label={lines.join(" ")} className="mt-9 text-[clamp(44px,14vw,60px)] leading-[1.06] font-extrabold tracking-[-0.035em] md:mt-8 md:text-[clamp(64px,7vw,104px)] [@media(max-height:560px)]:mt-3 [@media(max-height:560px)]:text-[34px]">
            {lines.map((line, i) => (
              <span key={i} aria-hidden data-in="word" className={line.includes("Parley") ? "block text-[#3fa9ff]" : "block"} style={{ "--i": i * 105 } as CSSProperties}>
                {line}
              </span>
            ))}
          </h1>
        </div>
        <div className="flex w-full max-w-[440px] flex-col items-stretch gap-3 px-5 pb-[max(1.1rem,env(safe-area-inset-bottom))] md:mt-[3.4vw] md:w-auto md:max-w-none md:flex-row md:items-center md:px-0 md:pb-0 [@media(max-height:560px)]:flex-row [@media(max-height:560px)]:justify-center">
          <button type="button" data-in="way" data-way="up" onClick={() => choose.current("up")} className={`${way} bg-[linear-gradient(#fffaf0,#e6dfd1)] text-[#141311] hover:brightness-105 md:min-w-[230px]`} style={{ "--i": 330 } as CSSProperties}>
            {t("auth.mode.signUp")}
          </button>
          <button type="button" data-in="way" data-way="in" onClick={() => choose.current("in")} className={`${way} bg-[#f2ede3]/12 backdrop-blur-xl hover:bg-[#f2ede3]/18 md:min-w-[180px]`} style={{ "--i": 430 } as CSSProperties}>
            {t("auth.mode.signIn")}
          </button>
        </div>
      </div>
    </div>
  );
}

// Motion is off: the person asked for less of it, or the phone is saving power.
const still = () => document.documentElement.dataset.powerSave === "true" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The hand-off lives in its own module, so the app's pages don't load the film for it (first-run-handoff.tsx).
export { FirstRunHandoff, startHandoff } from "./first-run-handoff";
