"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import { HELLO_COOKIE } from "@/lib/first-run";
import { haptic } from "@/lib/haptics";
import { useT } from "./i18n";
import { Logo } from "./logo";
import { MARK } from "./mark";
import { EASE_CSS } from "./motion";
import { easeInOut, ribbonHead, RibbonMark, strokeProgress, TAIL_TIP, type RibbonHandle } from "./ribbon-mark";

// The first run's opening: a short film, played once per browser (HELLO_COOKIE, lib/first-run.ts), on a phone, on a computer
// and in the Android app alike.
//
//   1. The lights go down: the screen dims from the app's own canvas to near black.
//   2. A broad band of light rises out of the bottom edge. It is the mark's stem, seen so close that it is most of the
//      screen's width. The ribbon goes on being laid as one stroke (up the stem from the speech tail, across the top, back to
//      the centre) while the view draws back and up until the whole mark is in frame, in the middle of the screen.
//   3. The mark lands: it brightens, gives once, and its glow swells and settles. It is held, alone.
//   4. The mark rises to make room, and the name is set under it a letter at a time, then one line about what Parley is,
//      then the two ways in: Create account and Sign in. The film rests here until one is chosen.
//   5. The lights come up on the first screen, already on the tab that was chosen.
//
// Any tap or key during the film goes straight to its last frame (the title), where Enter takes the first way in. Nothing here moves under reduced motion or when
// the phone is saving power: the mark is simply there and the first screen follows, as for a browser that has been here before.

// The film's beats, in milliseconds from its start.
const FILM = {
  dim: [0, 420] as [number, number],
  stroke: [320, 2400] as [number, number],
  camera: [360, 2560] as [number, number],
  landed: 2360,
  rise: 3180,
  title: 3360,
  total: 4820,
  // When the title aims to be up, counted from the page starting to load: a page that was slow to start plays the film
  // faster, down to a little over half its length.
  onScreenBy: 5700,
};
// The view starts turned a little and straightens as it draws back, as a camera coming round to face the mark.
const TILT = -7;
// How close the view starts: close enough that the stem alone is this share of the screen's width, within these limits.
const STEM_FILLS = 0.82;
const CLOSE_UP: [number, number] = [2.2, 3.4];
// The stem's width as a share of the mark's.
const STEM_WIDTH = 0.42;
const RISE_MS = 720;
// The lights coming up at the end: how long the dark takes to clear.
export const LIGHTS_UP_MS = 620;
// Of that, how long the mark's light takes to fill the screen (a light first screen).
const BURST_MS = 430;
// When that light has reached every corner (it grows fast and settles slowly), and the layer can start to clear.
const FLOODED_MS = 250;
// The film's own colours, the same in every theme: Parley's own dark (the dark theme's canvas), flat, with nothing on it but the
// mark, in the dark theme's own paper. No glow, no gradient, no grain: the motion is the whole show.
const DARK = "#141311";
const LIGHT = "#f2ede3";
// The mark's width on the launch screen (the native apps' launch screens draw it at this size too).
export const LAUNCH_MARK = 96;

// A gentle ease in and out (a sine), so the stroke never stalls at a fold.
const glide = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const unit = (v: number) => Math.min(1, Math.max(0, v));
const part = (t: number, [a, b]: [number, number]) => easeInOut(unit((t - a) / (b - a)));

// A line of words that arrives a word at a time, each rising in a beat after the last (the global reduced-motion rule
// shortens it to nothing). The first run's headings use it, so its type moves with the same hand as its mark.
export function Words({ text, delay = 0, step = 45 }: { text: string; delay?: number; step?: number }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={`${i}${w}`}>
          <span className="inline-block [animation:enter-rise_440ms_var(--ease-out)_both]" style={{ animationDelay: `${delay + i * step}ms` }}>
            {w}
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

// Which way in was chosen on the film's title.
export type Way = "up" | "in";

// `onDone(way, lit)`: the film is over. `way` is the choice made on its title; `lit` is true when the film's dark is on screen
// and is now clearing (the caller keeps this layer for LIGHTS_UP_MS so it can; its mark goes with the first screen's, markFollows). With neither, the mark is simply whole.
// `splash`: the app's native launch screen has already shown the whole mark, so the film starts from it.
export function HelloFilm({ onDone, splash = false }: { onDone: (way?: Way, lit?: boolean) => void; splash?: boolean }) {
  const t = useT();
  const ribbon = useRef<RibbonHandle>(null);
  const stage = useRef<HTMLDivElement>(null);
  const camera = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const give = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const burst = useRef<HTMLDivElement>(null);
  const choose = useRef<(way: Way) => void>(() => {});
  const after = useRef(onDone);
  useEffect(() => {
    after.current = onDone;
  }, [onDone]);

  // Reduced motion: the mark is whole before the browser first draws this screen, so nothing is seen to appear.
  // It is the size the launch always shows it at, so the first screen takes it exactly as it does on a later visit.
  useLayoutEffect(() => {
    if (!still()) return;
    if (box.current) box.current.style.width = `${LAUNCH_MARK}px`;
    ribbon.current?.set(3);
  }, []);

  useEffect(() => {
    let raf = 0;
    let timer = 0;
    // "film": playing. "title": resting on its last frame. "gone": a way in was chosen, or there was no film to play.
    let state: "film" | "title" | "gone" = "film";
    const el = { stage: stage.current, camera: camera.current, box: box.current, give: give.current, title: title.current };
    const seen = () => {
      document.cookie = `${HELLO_COOKIE}=1;path=/;max-age=31536000;samesite=lax`;
    };

    // Reduced motion: the mark is there, whole (above), and the first screen follows after a breath.
    if (still()) {
      timer = window.setTimeout(() => {
        state = "gone";
        seen();
        after.current();
      }, 260);
      return () => window.clearTimeout(timer);
    }

    // The mark's place at the title: where the title's own layout leaves room for it. Measured with the view at rest, so
    // `r` is the mark at its full size in the middle of the screen.
    const titlePlace = (): Place => {
      const r = el.box?.getBoundingClientRect();
      const to = slot.current?.getBoundingClientRect();
      if (!r || !to || r.width === 0) return { x: 0, y: 0, s: 1 };
      return { x: to.left + to.width / 2 - (r.left + r.width / 2), y: to.top + to.height / 2 - (r.top + r.height / 2), s: to.width / r.width };
    };
    const atRest = <T,>(read: () => T): T => {
      const cam = el.camera;
      if (!cam) return read();
      const moves = cam.getAnimations();
      moves.forEach((m) => m.cancel());
      const was = cam.style.transform;
      cam.style.transform = "none";
      const v = read();
      cam.style.transform = was;
      return v;
    };

    // The film's last frame, set at once: for a tap or a key during the film, and when the window changes size on the title.
    const rest = () => {
      cancelAnimationFrame(raf);
      ribbon.current?.set(3);
      if (el.stage) el.stage.style.opacity = "1";
      if (el.camera) el.camera.style.transform = view(atRest(titlePlace));
    };
    const showTitle = (now: boolean) => {
      if (!el.title) return;
      el.title.dataset.on = now ? "now" : "1";
      el.title.inert = false;
      seen();
    };
    // When a tap or key cut the film short. The tap that does it ends a moment later, by then over the title, and must not
    // count as a choice of whichever button has appeared under the finger.
    let skipped = -Infinity;
    const skip = (e: Event) => {
      // On the title, Enter goes on by the first way in (unless Tab has put the keys on one of the two, which then answers).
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
      rest();
      showTitle(true);
    };
    const resized = () => {
      if (state === "title") rest();
    };
    window.addEventListener("pointerdown", skip, true);
    window.addEventListener("keydown", skip, true);
    window.addEventListener("resize", resized);

    // A way in was chosen: the title goes, the light of the mark goes out, and the dark clears off the first screen, which
    // takes the mark from where it is.
    choose.current = (way) => {
      if (state === "gone" || performance.now() - skipped < 450) return;
      rest();
      state = "gone";
      seen();
      haptic("light");
      window.clearTimeout(timer);
      if (el.title) el.title.inert = true;
      el.title?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110, easing: "ease-out", fill: "forwards" });
      const at = el.box?.getBoundingClientRect();
      const flood = burst.current;
      const layer = el.stage?.parentElement;
      if (flood && layer && at && at.width > 0 && !document.documentElement.classList.contains("dark")) {
        // On to a light first screen: the mark's light swells from where it stands until it is the whole screen, and the
        // screen is there under it, its own mark (in ink) just arriving at its place. The dark was faded off the first
        // screen before, with the light mark fading over the ink one: half way, mark and ground were the same grey, so the
        // mark went faint, showed its folds the wrong way round and came back dark: a flicker of the one thing on screen.
        const cx = at.left + at.width / 2;
        const cy = at.top + at.height / 2;
        const R = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy)) + 24;
        Object.assign(flood.style, { display: "block", left: `${cx - R}px`, top: `${cy - R}px`, width: `${2 * R}px`, height: `${2 * R}px` });
        flood.animate([{ transform: "scale(0.03)" }, { transform: "scale(1)" }], { duration: BURST_MS, easing: "cubic-bezier(0.5, 0, 0.15, 1)", fill: "forwards" });
        // The layer, all light by then, clears off the first screen.
        layer.animate([{ opacity: 1 }, { opacity: 1, offset: FLOODED_MS / LIGHTS_UP_MS }, { opacity: 0, offset: (FLOODED_MS + 220) / LIGHTS_UP_MS }, { opacity: 0 }], { duration: LIGHTS_UP_MS, easing: "linear", fill: "forwards" });
        following = null;
      } else {
        // On to a dark first screen, whose mark is light too: this mark stays on screen and moves with the first screen's
        // to its place (markFollows), fading as the film's own dark gives way to the screen's.
        const lift = [{ opacity: 1 }, { opacity: 1, offset: 0.12 }, { opacity: 0 }];
        const timing: KeyframeAnimationOptions = { duration: LIGHTS_UP_MS, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" };
        el.give?.animate(lift, timing);
        el.stage?.animate(lift, timing);
        following = el.camera && at ? { view: el.camera, place: atRest(titlePlace), at } : null;
      }
      // The phone's bars go back to the page's colour half way through, as the dark is half gone.
      window.setTimeout(() => barsDark(false), LIGHTS_UP_MS / 2);
      // The first screen is drawn under the light once it is on its way: drawn in the same moment as the press, the light
      // waited on it, and the screen held still a beat before anything moved.
      requestAnimationFrame(() => window.setTimeout(() => after.current(way, true), 0));
    };

    // Measured with the view at rest: the mark at its full size in the middle of the screen.
    const r = atRest(() => el.box?.getBoundingClientRect());
    if (!r || r.width === 0) {
      // Nothing to measure (the layer is not on screen): no film.
      state = "gone";
      after.current();
      return () => {
        window.removeEventListener("pointerdown", skip, true);
        window.removeEventListener("keydown", skip, true);
        window.removeEventListener("resize", resized);
      };
    }
    // The ribbon is the dark theme's paper; the edge where it turns over is the dark theme's shade of it.
    el.give?.style.setProperty("--logo", LIGHT);
    el.give?.style.setProperty("--ribbon-turn", "#8b867c");
    // Where the view starts: so close that the stem is most of the screen's width, with the tip of the speech tail just under
    // the bottom edge and the stem over the middle of it. So the ribbon rises out of the bottom edge as a broad band.
    const W = window.innerWidth;
    const H = window.innerHeight;
    const close = Math.max(CLOSE_UP[0], Math.min(CLOSE_UP[1], (STEM_FILLS * W) / (STEM_WIDTH * r.width)));
    const stem = ribbonHead(0.5);
    const start: Place = { x: -close * (stem.x - 0.5) * r.width, y: H + 8 - (r.top + r.height / 2 + close * (TAIL_TIP.y - 0.5) * r.height), s: close };
    if (el.camera) {
      el.camera.style.transform = view(start, TILT);
      el.camera.dataset.film = "on";
    }
    barsDark(true);

    const t0 = performance.now();
    const pace = Math.min(1, Math.max(0.55, (FILM.onScreenBy - t0) / FILM.total));
    let landed = false;
    let risen = false;
    let titled = false;
    // In a browser the film's dark is there from the first frame (data-film-dark): the lights going down over a page with
    // nothing on it yet read as a blank page flashing to black. After the app's launch screen they go down over its mark.
    if (!splash && el.stage) el.stage.style.opacity = "1";
    const tick = (now: number) => {
      const ms = (now - t0) / pace;
      if (el.stage && splash) el.stage.style.opacity = part(ms, FILM.dim).toFixed(3);

      const k = unit((ms - FILM.stroke[0]) / (FILM.stroke[1] - FILM.stroke[0]));
      const laid = strokeProgress(glide(k));
      ribbon.current?.set(laid);

      // The view draws back and up from the close-up to the whole mark, gently at both ends.
      const back = 1 - easeInOut(unit((ms - FILM.camera[0]) / (FILM.camera[1] - FILM.camera[0])));
      if (el.camera && !risen) el.camera.style.transform = back > 0.0005 ? view({ x: start.x * back, y: start.y * back, s: 1 + (close - 1) * back }, TILT * back) : "none";

      if (ms >= FILM.landed && !landed) {
        landed = true;
        // It lands: one small give, as a thing set down, and the phone's tick.
        el.give?.animate([{ transform: "scale(1)" }, { transform: "scale(1.035)" }, { transform: "scale(1)" }], { duration: 460, easing: EASE_CSS });
        haptic("light");
      }
      if (ms >= FILM.rise && !risen) {
        risen = true;
        const place = view(atRest(titlePlace));
        el.camera?.animate([{ transform: "none" }, { transform: place }], { duration: RISE_MS, easing: EASE_CSS, fill: "forwards" });
      }
      if (ms >= FILM.title && !titled) {
        titled = true;
        showTitle(false);
      }
      // Once the two ways in are up, the film is on its title as far as a key or a tap is concerned.
      if (ms >= FILM.title + 1100 && state === "film") state = "title";
      if (ms >= FILM.total) {
        if (state === "film") state = "title";
        // The rise is over: the mark's place is held by its own style from here, so a change of window size can move it.
        if (el.camera) el.camera.style.transform = view(atRest(titlePlace));
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      barsDark(false);
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
      window.removeEventListener("pointerdown", skip, true);
      window.removeEventListener("keydown", skip, true);
      window.removeEventListener("resize", resized);
    };
  }, [splash]);

  // The two ways in. The first is the one thing filled on the screen: paper on the dark, as the mark is. The second is words
  // only, as a phone's own setup puts its quieter choice. Both are the same height, so a finger finds either.
  const way = "inline-flex h-14 cursor-pointer items-center justify-center rounded-full text-[17px] tracking-[-0.01em] outline-offset-[3px] outline-[#f2ede3] transition-[scale,background-color,color] duration-150 ease-out select-none active:scale-[0.96] focus-visible:outline-2";
  return (
    <>
      {/* The app's launch screen left the whole mark here; it goes as the lights go down. */}
      {splash && <Logo size={LAUNCH_MARK} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />}
      <div ref={stage} aria-hidden data-film-stage data-film-dark={splash ? undefined : ""} className="pointer-events-none absolute inset-0 opacity-0" style={{ background: DARK }} />
      {/* The view: everything the film looks at. Drawing back and rising to the title are this layer's own transform. */}
      <div ref={camera} aria-hidden className="pointer-events-none absolute inset-0 grid origin-center place-items-center will-change-transform">
        {/* data-launch-mark: the first screen measures this to move its own mark from here (auth-screen.tsx). */}
        <div data-launch-mark ref={box} className="w-[min(64vw,42vh,380px)]">
          <div ref={give} className="will-change-transform">
            <RibbonMark progress={0} handle={ribbon} className="block w-full" />
          </div>
        </div>
      </div>
      {/* The title. Its first block leaves room for the mark (the empty box), which the view brings to it. On a phone the two
          ways in sit at the foot, under the thumb; on a computer they follow the line. */}
      <div ref={title} data-film-title inert className="absolute inset-0 flex flex-col items-center text-center text-[#f2ede3] md:justify-center">
        <div className="flex flex-1 flex-col items-center justify-center px-8 md:flex-none">
          <div ref={slot} className="w-[120px] md:w-[clamp(148px,13.5vw,232px)] [@media(max-height:520px)]:w-[64px]" style={{ aspectRatio: `${MARK.width} / ${MARK.height}` }} />
          {/* The name is set a letter at a time, each rising into place from just under its own baseline. */}
          <div role="heading" aria-level={1} aria-label="Parley" className="mt-7 text-[52px] leading-none font-bold tracking-[-0.035em] md:mt-[2.4vw] md:text-[clamp(80px,8.2vw,136px)] [@media(max-height:520px)]:mt-3 [@media(max-height:520px)]:text-[34px]">
            {"Parley".split("").map((c, i) => (
              <span key={i} aria-hidden className="-mx-[0.04em] -mb-[0.2em] inline-block overflow-hidden px-[0.04em] pb-[0.2em] align-top">
                <span data-in="letter" className="inline-block" style={{ "--i": i * 55 } as CSSProperties}>
                  {c}
                </span>
              </span>
            ))}
          </div>
          <p data-in className="mt-4 max-w-[27ch] text-[16px] leading-[1.45] text-balance text-[#f2ede3]/55 md:mt-[1.6vw] md:max-w-none md:text-[clamp(18px,1.5vw,22px)] [@media(max-height:520px)]:hidden" style={{ "--i": 460 } as CSSProperties}>
            {t("auth.welcome.tagline")}
          </p>
        </div>
        <div className="flex w-full max-w-[440px] flex-col items-stretch gap-1 px-6 pb-[max(1rem,env(safe-area-inset-bottom))] md:mt-[3vw] md:w-auto md:max-w-none md:flex-row md:items-center md:gap-2 md:px-0 md:pb-0 [@media(max-height:520px)]:flex-row [@media(max-height:520px)]:gap-2 [@media(max-height:520px)]:pb-3">
          <button type="button" data-in data-way="up" onClick={() => choose.current("up")} className={`${way} bg-[#f2ede3] px-9 font-semibold text-[#141311] hover:bg-white active:bg-[#e4ded2]`} style={{ "--i": 760 } as CSSProperties}>
            {t("auth.mode.signUp")}
          </button>
          <button type="button" data-in data-way="in" onClick={() => choose.current("in")} className={`${way} px-7 font-medium text-[#f2ede3]/70 hover:text-[#f2ede3] active:text-[#f2ede3]/50`} style={{ "--i": 820 } as CSSProperties}>
            {t("auth.mode.signIn")}
          </button>
        </div>
      </div>
      {/* The light that fills the screen as a way in is chosen (above): the first screen's own ground colour, round, grown
          from the mark. Placed and sized when it is needed. */}
      <div ref={burst} aria-hidden className="pointer-events-none absolute hidden rounded-full bg-background will-change-transform" />
    </>
  );
}

// Where the view is: moved by x and y and scaled by s, about the middle of the screen (where the mark is).
type Place = { x: number; y: number; s: number };
const view = (p: Place, turn = 0) => `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) scale(${p.s.toFixed(4)})${turn ? ` rotate(${turn.toFixed(2)}deg)` : ""}`;

// As the lights come up, the first screen moves its own mark from where the film's was (`at`) to its place. The film's mark,
// above it and fading, makes the same move, so the two are one mark all the way.
let following: { view: HTMLElement; place: Place; at: DOMRect } | null = null;
export function markFollows(to: DOMRect, ms: number, easing: string) {
  const f = following;
  following = null;
  if (!f || f.at.width === 0) return;
  const there: Place = { x: f.place.x + to.left + to.width / 2 - (f.at.left + f.at.width / 2), y: f.place.y + to.top + to.height / 2 - (f.at.top + f.at.height / 2), s: (f.place.s * to.width) / f.at.width };
  f.view.animate([{ transform: view(f.place) }, { transform: view(there) }], { duration: ms, easing, fill: "forwards" });
}

// Motion is off: the person asked for less of it, or the phone is saving power.
// The phone's own bars (its status bar, a browser's address bar) take the film's dark while it is up, so the film reaches the
// edges of the screen; the page's colour comes back as the dark clears.
function barsDark(on: boolean) {
  for (const m of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
    if (on) {
      if (!m.hasAttribute("data-film")) m.setAttribute("data-film", m.content);
      m.content = DARK;
    } else if (m.hasAttribute("data-film")) {
      m.content = m.getAttribute("data-film") ?? m.content;
      m.removeAttribute("data-film");
    }
  }
}

const still = () => document.documentElement.dataset.powerSave === "true" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// The hand-off lives in its own module, so the app's pages don't load the film for it (first-run-handoff.tsx).
export { FirstRunHandoff, LANDED_EVENT, markOnItsWay, startCarry, startHandoff } from "./first-run-handoff";
