"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/cn";
import { haptic } from "@/lib/haptics";
import { ENVELOPE_PARTS, OPENS, PAPER, TINTED, WAX_AT, drawInvite, envelopePart, envelopeTall, inviteBack, lightOf, recolour, rgbOf, styleArt, type Art, type InviteStyle, type Toss } from "@/lib/invite-scenes";
import { useI18n } from "./i18n";
import { PlanFace, coverStyle, planFontClass } from "./plan-parts";
import { initials } from "@/lib/format";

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
export const artFile = (name: string) => `/invites/${name}.webp?v=2`;

// A small painting in the colour its maker chose, made once for each.
const dyed = new Map<string, HTMLCanvasElement>();
function dye(name: string, img: HTMLImageElement, shade: string): CanvasImageSource {
  const at = `${name}|${shade}`;
  let c = dyed.get(at);
  if (!c) {
    c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const g = c.getContext("2d", { willReadFrequently: true });
    if (!g) return img;
    g.drawImage(img, 0, 0);
    const px = g.getImageData(0, 0, c.width, c.height);
    recolour(px.data, rgbOf(shade, TINTED[name]));
    g.putImageData(px, 0, 0);
    if (dyed.size > 40) dyed.clear();
    dyed.set(at, c);
  }
  return c;
}

// How far the phone leans (or where the pointer is), from -1 to 1 each way, for what is near to move by. A phone that asks before it says
// (an iPhone) isn't asked: the invite is as good without.
const lean = { x: 0, y: 0, on: false };
function watchLean() {
  if (lean.on || typeof window === "undefined") return;
  lean.on = true;
  const set = (x: number, y: number) => { lean.x = Math.max(-1, Math.min(1, x)); lean.y = Math.max(-1, Math.min(1, y)); };
  window.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse") set((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1); }, { passive: true });
  let flat: number | null = null;
  window.addEventListener("deviceorientation", (e) => {
    if (e.gamma === null || e.beta === null) return;
    // However it is being held is level, and becomes so again a little after it is held another way.
    flat = flat === null ? e.beta : flat + (e.beta - flat) * 0.01;
    set(e.gamma / 28, (e.beta - flat) / 28);
  });
}

// A handful to throw where the picture was tapped: pushed by whoever has the picture, drawn here.
export type Tosses = { x: number; y: number; now: number }[];

// `openedAt`: when it was opened, on performance.now's clock; null while sealed, and 0 for one opened before.
export function InviteScene({ look, cover, photo, openedAt, still, small, tosses, className }: { look: InviteStyle; cover: number; photo?: string | null; openedAt: number | null; still?: boolean; small?: boolean; tosses?: RefObject<Tosses>; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const back = useRef<HTMLDivElement>(null);
  const dark = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const opened = useRef(openedAt);
  useEffect(() => {
    opened.current = openedAt;
  }, [openedAt]);
  const at = JSON.stringify(look);
  useEffect(() => {
    const el = canvas.current;
    const g = el?.getContext("2d");
    if (!el || !g) return;
    const s = JSON.parse(at) as InviteStyle;
    let gone = false;
    let raf = 0;
    let last = 0;
    // The clock of the scene stops with the page out of sight, and goes on from there.
    let t = 40;
    let sharp = Math.min(small ? 1.5 : 2, window.devicePixelRatio || 1);
    let slow = 0;
    let lazy = false;
    let seen = true;
    const tilt: [number, number] = [0, 0];
    const art: Art = {};
    if (!small && !still) watchLean();
    // The envelope's parts, each drawn once at this size.
    let folded = "";
    const fold = (w: number, h: number) => {
      const k = `${w}x${h}`;
      if (s.open !== "envelope" || folded === k) return;
      folded = k;
      for (const part of ENVELOPE_PARTS) {
        const c = document.createElement("canvas");
        c.width = Math.round(w * sharp);
        c.height = Math.round(envelopeTall(part, h) * sharp);
        const cg = c.getContext("2d");
        if (!cg) continue;
        cg.scale(sharp, sharp);
        envelopePart(cg, art, w, h, part, s.shade);
        art[`env-${part}`] = c;
      }
    };
    const size = () => {
      const w = Math.round(el.clientWidth * sharp);
      const h = Math.round(el.clientHeight * sharp);
      if (el.width !== w || el.height !== h) { el.width = w; el.height = h; }
    };
    const paint = (now: number) => {
      const from = opened.current;
      const o = from === null ? -1 : from === 0 ? 60 : (now - from) / 1000;
      size();
      const w = el.clientWidth;
      const h = el.clientHeight;
      if (!w || !h) return;
      if (o < 2.3) fold(w, h);
      g.setTransform(sharp, 0, 0, sharp, 0, 0);
      g.clearRect(0, 0, w, h);
      const thrown: Toss[] = [];
      if (tosses?.current.length) {
        tosses.current = tosses.current.filter((x) => now - x.now < 2700).slice(-6);
        for (const x of tosses.current) thrown.push({ x: x.x, y: x.y, at: t - (now - x.now) / 1000 });
      }
      drawInvite(g, s, art, w, h, t, o, thrown, tilt);
      const b = inviteBack(s, t, o);
      if (back.current) back.current.style.transform = `translate3d(${(-tilt[0] * 7).toFixed(2)}px,${(-tilt[1] * 5).toFixed(2)}px,0) scale(${b.near.toFixed(4)})`;
      if (dark.current) dark.current.style.opacity = b.dark.toFixed(3);
    };
    const tick = (now: number) => {
      raf = 0;
      if (gone) return;
      // A shelf of a dozen tiles, all alive at once, is drawn at half the rate on a device that can't keep up with them.
      if (lazy && last && now - last < 30) { raf = requestAnimationFrame(tick); return; }
      const dt = last ? (now - last) / 1000 : 1 / 60;
      last = now;
      t += Math.min(0.1, dt);
      if (!small) for (const [i, to] of [lean.x, lean.y].entries()) tilt[i] += (to - tilt[i]) * Math.min(1, dt * 5);
      paint(now);
      // A phone that can't keep up is given fewer dots to draw, not fewer frames.
      slow = !lazy && dt > 0.024 && dt < 0.2 ? slow + 1 : Math.max(0, slow - 0.5);
      if (slow > 24) {
        slow = 0;
        if (small) lazy = true;
        // And the frost of the tiles over it, which is worked out again for every frame, goes first (globals.css).
        else if (!document.documentElement.dataset.sceneSlow) document.documentElement.dataset.sceneSlow = "1";
        else sharp = Math.max(1, sharp - 0.5);
      }
      if (seen && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const go = () => {
      if (gone || raf || still || document.hidden || !seen) return;
      last = 0;
      raf = requestAnimationFrame(tick);
    };
    void Promise.all(styleArt(s).map((name) => picture(artFile(name)).then((img) => { art[name] = img && s.shade && name in TINTED ? dye(name, img, s.shade) : img; }))).then(() => {
      if (gone) return;
      setReady(true);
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
  }, [at, still, small, tosses]);
  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} data-invite-scene={look.scene ?? "own"} data-invite-fx={look.fx} data-invite-open={look.open}>
      <div ref={back} className="absolute inset-0 will-change-transform" style={{ ...coverStyle(cover, photo, small ? "card" : "page"), transform: "scale(1.07)" }} />
      <div ref={dark} className="absolute inset-0 bg-black opacity-0" />
      {/* Its parts are a moment in the coming: until they are drawn it is plain paper, never the invite it hides. */}
      {look.open === "envelope" && openedAt === null && !ready && <div className="absolute inset-0" style={{ backgroundColor: look.shade ?? PAPER }} />}
      <canvas ref={canvas} className="absolute inset-0 size-full" />
    </div>
  );
}

// ----- The seal -----

// The letters pressed into the wax: its maker's own, or theirs from their name.
export const waxOf = (wax: string | undefined, name: string) => (wax?.trim() || initials(name)).slice(0, 4);

// What an invite is hidden behind until it is tapped: closed in the way its maker chose (the canvas draws the envelope, the curtain, the
// balloons, the dark; the doors are here), with who it is from in the middle, or the wax over an envelope's flap. The whole screen is the button.
export function InviteSeal({ look, name, hue, photo, hello, wax, font, after, onOpen }: { look: InviteStyle; name: string; hue: number; photo?: string | null; hello?: string; wax?: string; font?: number; after?: number; onOpen: () => void }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const [gone, setGone] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (after === undefined) button.current?.focus({ preventScroll: true }); }, [after]);
  const go = () => {
    if (open) return;
    setOpen(true);
    if (after === undefined) haptic("success");
    onOpen();
    window.setTimeout(() => setGone(true), OPENS[look.open] * 1000 + 700);
  };
  // Shown while it is being chosen, it opens by itself after a moment.
  const self = useRef(() => {});
  useEffect(() => { self.current = go; });
  useEffect(() => {
    if (after === undefined) return;
    const id = window.setTimeout(() => self.current(), after);
    return () => window.clearTimeout(id);
  }, [after]);
  if (gone || look.open === "none") return null;
  const doors = look.open === "doors";
  const letter = look.open === "envelope";
  const words = hello || t("chats.plan.invited", { name });
  const dark = letter && lightOf(look.shade ?? PAPER) > 150;
  const said = cn("text-[27px] leading-[1.16] text-balance break-words", font ? planFontClass(font) : letter ? planFontClass(6) : "font-bold tracking-[-0.025em]");
  return (
    <button
      ref={button}
      type="button"
      onClick={go}
      aria-label={`${words}. ${t("chats.plan.tapOpen")}`}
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
      {/* The whole of it darker towards the middle, with no edge to be seen, so the words read over flowers and balloons as over the night. */}
      {!letter && <motion.span aria-hidden className="absolute inset-0 bg-[radial-gradient(130%_62%_at_50%_50%,rgb(0_0_0/0.66),rgb(0_0_0/0.5)_34%,rgb(0_0_0/0.26)_68%,rgb(0_0_0/0.12))]" initial={{ opacity: 0 }} animate={{ opacity: open ? 0 : 1 }} transition={{ duration: open ? 0.45 : 0.6 }} />}
      {letter ? (
        <>
          {/* The wax, broken in two by the tap: each half falls its own way. */}
          <motion.span aria-hidden className="absolute left-1/2 size-[138px]" style={{ top: `${WAX_AT * 100}%`, x: "-50%", y: "-50%" }} initial={{ opacity: 0, scale: 1.25 }} animate={open ? { opacity: 1, scale: 1 } : { opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20, delay: open ? 0 : 0.2 }}>
            {(["l", "r"] as const).map((side) => (
              <motion.span
                key={side}
                className="absolute inset-0 grid place-items-center [filter:drop-shadow(0_5px_9px_rgb(40_12_8/0.45))]"
                initial={false}
                animate={open ? { x: side === "l" ? -46 : 50, y: 300, rotate: side === "l" ? -58 : 66, opacity: [1, 1, 0] } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
                transition={{ duration: 0.95, ease: [0.5, 0, 0.9, 0.6], opacity: { duration: 0.95, times: [0, 0.6, 1] } }}
              >
                <span className="absolute inset-0 grid place-items-center" style={{ clipPath: side === "l" ? "polygon(-10% -10%, 54% -10%, 45% 22%, 56% 45%, 44% 70%, 51% 110%, -10% 110%)" : "polygon(54% -10%, 110% -10%, 110% 110%, 51% 110%, 44% 70%, 56% 45%, 45% 22%)" }}>
                  <span className="absolute inset-0 bg-contain bg-center bg-no-repeat" style={{ backgroundImage: `url(${artFile("wax")})` }} />
                  <span className={cn("relative font-[family-name:invite-5,serif] font-bold tracking-[0.01em] text-[#43040d] [text-shadow:0_1.5px_0.5px_rgb(255_170_160/0.5),0_-1px_1px_rgb(30_0_4/0.7)]", waxOf(wax, name).length > 2 ? "text-[25px]" : "text-[37px]")}>{waxOf(wax, name)}</span>
                </span>
              </motion.span>
            ))}
          </motion.span>
          <motion.span
            className={cn("absolute inset-x-9 flex flex-col items-center gap-5 text-center", dark ? "text-[#4a3423]" : "text-white")}
            style={{ top: `calc(${WAX_AT * 100}% + 94px)` }}
            initial={{ opacity: 0, y: 10 }}
            animate={open ? { opacity: 0, y: 60 } : { opacity: 1, y: 0 }}
            transition={open ? { duration: 0.3 } : { type: "spring", stiffness: 210, damping: 24, delay: 0.3 }}
          >
            <span className={said} dir="auto">{words}</span>
            <span className={cn("flex h-[46px] items-center rounded-full px-6 text-[16px] font-semibold", dark ? "bg-[#4a3423]/[0.09] shadow-[inset_0_0_0_1px_rgb(74_52_35/0.2)]" : "plan-glass")}>{t("chats.plan.tapOpen")}</span>
          </motion.span>
        </>
      ) : (
        <motion.span
          className="absolute inset-x-6 top-1/2 flex flex-col items-center gap-4 text-center"
          style={{ y: "-50%" }}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={open ? { opacity: 0, scale: 1.16, filter: "blur(10px)" } : { opacity: 1, scale: 1, filter: "blur(0px)" }}
          transition={open ? { duration: 0.42, ease: [0.3, 0, 0.7, 1] } : { type: "spring", stiffness: 210, damping: 24, delay: 0.15 }}
        >
          <span className={cn("invite-beat relative grid place-items-center rounded-full", look.open === "lamp" && "mt-[136px]")}>
            <PlanFace name={name} hue={hue} photo={photo} size={92} />
          </span>
          <span className={cn(said, "[text-shadow:0_2px_18px_rgb(0_0_0/0.5)]")} dir="auto">{words}</span>
          <span className="plan-glass flex h-[50px] items-center rounded-full px-7 text-[16.5px] font-semibold">{t("chats.plan.tapOpen")}</span>
        </motion.span>
      )}
    </button>
  );
}

// ----- How long until it -----

// Days, hours, minutes and seconds left, each in the reader's own words, going down as it is watched. Nothing once it has begun.
export function InviteCountdown({ to, className }: { to: number; className?: string }) {
  const { locale } = useI18n();
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    // Woken just past each second of what is left. A plain one-second timer drifts, and now and then a second was missed.
    let id = 0;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      id = window.setTimeout(tick, (((to - t) % 1000) + 1000) % 1000 + 8);
    };
    tick();
    return () => window.clearTimeout(id);
  }, [to]);
  const left = Math.floor((to - now) / 1000);
  if (left <= 0) return null;
  const parts = [["day", Math.floor(left / 86_400)], ["hour", Math.floor(left / 3600) % 24], ["minute", Math.floor(left / 60) % 60], ["second", left % 60]] as const;
  return (
    <span role="timer" className={cn("flex justify-center gap-2 [text-shadow:none]", className)} data-invite-countdown>
      {(parts[0][1] ? parts.slice(0, 4) : parts.slice(1)).map(([unit, n]) => {
        const said = new Intl.NumberFormat(locale, { style: "unit", unit, unitDisplay: "long" }).formatToParts(n);
        const figure = said.filter((p) => p.type === "integer" || p.type === "group").map((p) => p.value).join("");
        return (
          <span key={unit} className="plan-glass flex min-w-[62px] flex-col items-center rounded-[16px] px-2 pt-[7px] pb-[8px]">
            <span className="relative block h-[25px] overflow-hidden text-[21px] leading-[25px] font-semibold tabular-nums">
              <motion.span key={n} className="block" initial={{ y: -7, opacity: 0.25 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.2, ease: [0.2, 0.8, 0.2, 1] }}>{figure}</motion.span>
            </span>
            <span className="text-[11.5px] leading-[14px] opacity-80">{said.filter((p) => p.type === "unit").map((p) => p.value).join(" ").trim()}</span>
          </span>
        );
      })}
    </span>
  );
}

// ----- Its music -----

// A tune that goes round with no seam (public/invites/<scene>.m4a, scripts/invite-music.py), or its maker's own song, begun by the tap that opens the invite or by the
// speaker key, and quiet whenever the page isn't in front.
interface Playing {
  ctx: AudioContext;
  gain: GainNode;
  src?: AudioBufferSourceNode;
}
// `tune`: what to play, by name; `own`: how a song of its maker's is had, when that is it. A new name stops what was playing.
export function useInviteMusic(tune: string | null, own?: () => Promise<ArrayBuffer | null>) {
  const [on, setOn] = useState(false);
  const live = useRef<Playing | null>(null);
  const fetchOwn = useRef(own);
  useEffect(() => {
    fetchOwn.current = own;
  });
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
    if (!tune || live.current) return;
    try {
      const ctx = new AudioContext();
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(ctx.destination);
      const a: Playing = { ctx, gain };
      live.current = a;
      setOn(true);
      void ctx.resume();
      const mine = tune.startsWith("own");
      void (mine ? (fetchOwn.current?.() ?? Promise.resolve(null)) : fetch(`/invites/${tune}.m4a?v=1`).then((r) => (r.ok ? r.arrayBuffer() : null)))
        .then((b) => (b ? ctx.decodeAudioData(b.slice(0)) : Promise.reject(new Error("no tune"))))
        .then((buffer) => {
          if (mine) softEnds(buffer);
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
  }, [tune, stop]);
  useEffect(() => () => stop(0.3), [tune, stop]);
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
  return { on, play, stop, has: !!tune };
}

// A stretch cut out of a song starts and ends mid-sound: it comes in quickly and goes out over a second and a half, so going round again is
// a breath and not a jump.
function softEnds(b: AudioBuffer) {
  const up = Math.min(b.length, Math.round(b.sampleRate * 0.12));
  const down = Math.min(b.length, Math.round(b.sampleRate * 1.5));
  for (let c = 0; c < b.numberOfChannels; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < up; i++) d[i] *= i / up;
    for (let i = 0; i < down; i++) d[b.length - 1 - i] *= Math.sin((i / down) * (Math.PI / 2));
  }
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
export function InviteWords({ text, go, delay = 0, ink }: { text: string; go: boolean; delay?: number; ink?: string }) {
  return (
    <>
      {text.split(/(\s+)/).map((word, i) =>
        /^\s*$/.test(word) ? (
          " "
        ) : (
          <motion.span
            key={i}
            // (Its ink is each word's own: a gradient cut to letters is lost on ones that move inside it.)
            className={cn("inline-block", ink)}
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
