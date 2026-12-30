"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { SCENE_ART, SCENE_OPENS, drawScene, sceneBack, sceneOf, type Art, type Scene } from "@/lib/invite-scenes";
import { useI18n } from "./i18n";
import { PlanFace } from "./plan-parts";

// An animated invite as a page has it (lib/invite-scenes.ts draws it): the painting with its scene alive in front, the seal it
// arrives under, and its music. Loaded only by a plan that wears one.

const pictures = new Map<string, Promise<HTMLImageElement | undefined>>();
function picture(url: string) {
  let p = pictures.get(url);
  if (!p) {
    p = new Promise((done) => {
      const img = new Image();
      img.onload = () => done(img);
      img.onerror = () => { pictures.delete(url); done(undefined); };
      img.src = url;
    });
    pictures.set(url, p);
  }
  return p;
}
const artFile = (name: string) => `/invites/${name}.webp?v=1`;

// `openedAt`: when it was opened, on performance.now's clock; null while sealed, and 0 for one opened before.
export function InviteScene({ cover, openedAt, still, small, className, style }: { cover: number; openedAt: number | null; still?: boolean; small?: boolean; className?: string; style?: CSSProperties }) {
  const scene = sceneOf(cover);
  const canvas = useRef<HTMLCanvasElement>(null);
  const back = useRef<HTMLImageElement>(null);
  const dark = useRef<HTMLDivElement>(null);
  const opened = useRef(openedAt);
  useEffect(() => {
    opened.current = openedAt;
  }, [openedAt]);
  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g || !scene) return;
    let gone = false;
    let raf = 0;
    let last = 0;
    // The clock of the scene stops with the page out of sight, and goes on from there.
    let t = 40;
    let sharp = Math.min(2, window.devicePixelRatio || 1);
    let slow = 0;
    let seen = true;
    const art: Art = {};
    const size = () => {
      const w = Math.round(el.clientWidth * sharp);
      const h = Math.round(el.clientHeight * sharp);
      if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
    };
    const paint = (now: number) => {
      const at = opened.current;
      const o = at === null ? -1 : at === 0 ? 60 : (now - at) / 1000;
      size();
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      g.setTransform(sharp, 0, 0, sharp, 0, 0);
      g.clearRect(0, 0, w, h);
      drawScene(g, scene, art, w, h, t, o);
      const b = sceneBack(scene, t, o);
      if (back.current) back.current.style.transform = `scale(${b.near.toFixed(4)})`;
      if (dark.current) dark.current.style.opacity = b.dark.toFixed(3);
    };
    const tick = (now: number) => {
      raf = 0;
      if (gone) return;
      const dt = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      t += Math.min(0.05, dt);
      paint(now);
      // A phone that can't keep up is given fewer dots to draw, not fewer frames.
      slow = dt > 0.024 && dt < 0.2 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 24) {
        slow = 0;
        // And the frost of the tiles over it, which is worked out again for every frame, goes first (globals.css).
        if (!document.documentElement.dataset.sceneSlow) document.documentElement.dataset.sceneSlow = "1";
        else sharp = Math.max(1, sharp - 0.5);
      }
      if (seen && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const go = () => {
      if (gone || raf || still || document.hidden || !seen) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    void Promise.all(SCENE_ART[scene].map((name) => picture(artFile(name)).then((img) => { art[name] = img; }))).then(() => {
      if (gone) return;
      if (still) paint(performance.now());
      else go();
    });
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; go(); });
    io.observe(el);
    const ro = new ResizeObserver(() => { if (still) paint(performance.now()); });
    ro.observe(el);
    document.addEventListener("visibilitychange", go);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", go);
    };
  }, [scene, still]);
  if (!scene) return null;
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} style={style} data-invite-scene={scene}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={back} src={`/plan-covers/${small ? "m" : ""}${cover}.webp?v=3`} alt="" draggable={false} className="absolute inset-0 size-full object-cover will-change-transform" />
      <div ref={dark} className="absolute inset-0 bg-black opacity-0" />
      <canvas ref={canvas} className="absolute inset-0 size-full" />
    </div>
  );
}

// ----- The seal -----

// What an invite is hidden behind until it is tapped: the scene's own way of being closed (the canvas draws the curtain, the
// balloons, the dark; the palace has its doors here), with who it is from in the middle. The whole screen is the button.
export function InviteSeal({ cover, name, hue, photo, onOpen }: { cover: number; name: string; hue: number; photo?: string | null; onOpen: () => void }) {
  const { t } = useI18n();
  const scene = sceneOf(cover);
  const [open, setOpen] = useState(false);
  const [gone, setGone] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => button.current?.focus({ preventScroll: true }), []);
  if (!scene || gone) return null;
  const go = () => {
    if (open) return;
    setOpen(true);
    haptic("success");
    onOpen();
    window.setTimeout(() => setGone(true), SCENE_OPENS[scene] * 1000 + 700);
  };
  const doors = scene === "palace";
  return (
    <button
      ref={button}
      type="button"
      onClick={go}
      aria-label={`${t("chats.plan.invited", { name })}. ${t("chats.plan.tapOpen")}`}
      className={cn("fixed inset-0 z-[45] block size-full overflow-hidden text-white outline-none [perspective:1500px]", open && "pointer-events-none")}
      data-invite-seal={open ? "open" : "closed"}
    >
      {doors &&
        (["l", "r"] as const).map((side) => (
          <motion.span
            key={side}
            aria-hidden
            className={cn("absolute inset-y-0 w-[50.2%] [backface-visibility:hidden]", side === "l" ? "left-0 origin-left" : "right-0 origin-right")}
            initial={false}
            animate={open ? { rotateY: side === "l" ? -104 : 104 } : { rotateY: 0 }}
            transition={{ duration: 1.7, ease: [0.45, 0.02, 0.18, 1], delay: 0.12 }}
          >
            {/* On a wide screen each is a row of leaves at their own shape, from the gap outwards, not one drawn wide. */}
            <span className={cn("absolute inset-0 bg-[#3a1026] bg-[length:100%_100%] md:bg-[length:auto_100%] md:bg-repeat-x", side === "l" ? "bg-right" : "bg-left")} style={{ backgroundImage: `url(${artFile(`door-${side}`)})` }} />
            {/* The light that falls in along the gap, and the shade a door takes as it turns away. */}
            <motion.span className="absolute inset-0" style={{ background: `linear-gradient(${side === "l" ? "270deg" : "90deg"}, rgb(255 196 120 / 0.75), rgb(255 160 80 / 0.16) 12%, transparent 34%)` }} initial={false} animate={{ opacity: open ? [0, 1, 0.5] : 0 }} transition={{ duration: 1.3 }} />
            <motion.span className="absolute inset-0 bg-black" initial={false} animate={{ opacity: open ? 0.55 : 0 }} transition={{ duration: 1.5, delay: 0.3 }} />
            <span className={cn("absolute inset-y-0 w-7", side === "l" ? "right-0 bg-[linear-gradient(270deg,rgb(0_0_0/0.5),transparent)]" : "left-0 bg-[linear-gradient(90deg,rgb(0_0_0/0.5),transparent)]")} />
          </motion.span>
        ))}
      <motion.span
        className="absolute inset-x-6 top-1/2 flex flex-col items-center gap-4 text-center"
        style={{ y: "-50%" }}
        initial={{ opacity: 0, scale: 0.94 }}
        animate={open ? { opacity: 0, scale: 1.16, filter: "blur(10px)" } : { opacity: 1, scale: 1, filter: "blur(0px)" }}
        transition={open ? { duration: 0.42, ease: [0.3, 0, 0.7, 1] } : { type: "spring", stiffness: 210, damping: 24, delay: 0.15 }}
      >
        {/* A soft dark behind the words, so they read over flowers and balloons as over the night. */}
        <span aria-hidden className="absolute top-1/2 left-1/2 -z-10 h-[430px] w-[min(560px,140vw)] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgb(0_0_0/0.72),rgb(0_0_0/0.5)_46%,transparent)]" />
        <span className={cn("invite-beat relative grid place-items-center rounded-full", scene === "diwali" && "mt-[136px]")}>
          <PlanFace name={name} hue={hue} photo={photo} size={92} />
        </span>
        <span className="text-[27px] leading-[1.14] font-bold tracking-[-0.025em] text-balance [text-shadow:0_2px_18px_rgb(0_0_0/0.5)]" dir="auto">{t("chats.plan.invited", { name })}</span>
        <span className="plan-glass flex h-[50px] items-center rounded-full px-7 text-[16.5px] font-semibold">{t("chats.plan.tapOpen")}</span>
      </motion.span>
    </button>
  );
}

// ----- Its music -----

// A tune that goes round with no seam (public/invites/<scene>.m4a, scripts/invite-music.py), begun by the tap that opens the invite or by the
// speaker key, and quiet whenever the page isn't in front.
interface Tune {
  ctx: AudioContext;
  gain: GainNode;
  src?: AudioBufferSourceNode;
}
export function useInviteMusic(scene: Scene | null) {
  const [on, setOn] = useState(false);
  const live = useRef<Tune | null>(null);
  const stop = useCallback((after = 0.5) => {
    const a = live.current;
    live.current = null;
    setOn(false);
    if (!a) return;
    a.gain.gain.cancelScheduledValues(a.ctx.currentTime);
    a.gain.gain.setTargetAtTime(0, a.ctx.currentTime, after / 4);
    window.setTimeout(() => void a.ctx.close().catch(() => {}), after * 1000 + 100);
  }, []);
  // (Called from a tap: a browser lets no page make a sound before one.)
  const play = useCallback(() => {
    if (!scene || live.current) return;
    try {
      const ctx = new AudioContext();
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(ctx.destination);
      const a: Tune = { ctx, gain };
      live.current = a;
      setOn(true);
      void ctx.resume();
      void fetch(`/invites/${scene}.m4a?v=1`)
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
        .then((b) => ctx.decodeAudioData(b))
        .then((buffer) => {
          if (live.current !== a) return;
          const src = ctx.createBufferSource();
          src.buffer = buffer;
          src.loop = true;
          src.connect(gain);
          src.start();
          a.src = src;
          gain.gain.setTargetAtTime(0.85, ctx.currentTime, 0.5);
        })
        .catch(() => { if (live.current === a) stop(0); });
    } catch {
      live.current = null;
      setOn(false);
    }
  }, [scene, stop]);
  useEffect(() => {
    const look = () => {
      const a = live.current;
      if (!a) return;
      if (document.hidden) void a.ctx.suspend();
      else void a.ctx.resume();
    };
    document.addEventListener("visibilitychange", look);
    return () => {
      document.removeEventListener("visibilitychange", look);
      stop(0.2);
    };
  }, [stop]);
  return { on, play, stop };
}

// The speaker key's mark: four bars going while it plays, lying flat when it doesn't.
export function MusicBars({ on }: { on: boolean }) {
  return (
    <span aria-hidden className="flex h-[17px] items-center gap-[2.5px]" data-invite-bars={on || undefined}>
      {[0, 1, 2, 3].map((i) => (
        <i key={i} className={cn("block h-full w-[3px] rounded-full bg-current transition-transform duration-300", on ? "invite-bar" : "scale-y-[0.24] opacity-70")} style={{ animationDelay: `${i * -0.31}s` }} />
      ))}
    </span>
  );
}

// A name coming in word by word (whole words, so no script's letters are pulled apart).
export function InviteWords({ text, go, delay = 0 }: { text: string; go: boolean; delay?: number }) {
  return (
    <>
      {text.split(/(\s+)/).map((word, i) =>
        /^\s*$/.test(word) ? (
          " "
        ) : (
          <motion.span
            key={i}
            className="inline-block"
            initial={{ opacity: 0, y: 26, filter: "blur(8px)" }}
            animate={go ? { opacity: 1, y: 0, filter: "blur(0px)", transitionEnd: { filter: "none" } } : {}}
            transition={{ type: "spring", stiffness: 150, damping: 19, delay: delay + i * 0.055 }}
          >
            {word}
          </motion.span>
        ),
      )}
    </>
  );
}
