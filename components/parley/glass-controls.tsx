"use client";

import { useEffect, useLayoutEffect, useRef, type CSSProperties, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";
import { LensCopies, bendCopies } from "./glass-knob";
import { LensFlex, LensLift, Spring, rubberBand, runner } from "@/lib/glass-motion";

// The switch and the slider, whose knob lifts into a drop of clear glass under a finger, as the Android app draws them
// (GlassControls.kt). Sizes, springs and thresholds from @moerat/liquid-glass (MIT): motion/switch.ts and slider.ts. Moved by
// hand, one style write a frame, so nothing of the page is drawn again as they go.

const calm = () => document.documentElement.dataset.reduceMotion === "true" || matchMedia("(prefers-reduced-motion: reduce)").matches;
const KNOB = { w: 37, h: 24 };
const SW = { w: 63, h: 28, pad: 2, travel: 63 - 37 - 4 };

class SwitchMotion {
  position: Spring;
  well: Spring;
  lift = new LensLift();
  flex = new LensFlex();
  held = false;
  moved = false;
  landing: boolean;
  private start = false;
  private from = 0;
  private anchor = 0;
  constructor(public on: boolean) {
    this.position = new Spring(Number(on));
    this.well = new Spring(Number(on));
    this.landing = on;
  }
  private go(v: number) {
    if (calm()) this.position.set(v);
    else if (this.position.target !== v) this.position.to(v, 0.3, 1);
  }
  private fill(on: boolean) {
    if (calm()) this.well.set(Number(on));
    else if (this.well.target !== Number(on)) this.well.to(Number(on), on ? 0.68 : 0.4, 1, 0);
  }
  set(on: boolean, animate: boolean) {
    if (this.held || (on === this.on && this.position.target === Number(on))) return;
    this.on = on;
    if (animate && !calm()) {
      this.lift.press();
      this.lift.release();
      this.go(Number(on));
      this.fill(on);
    } else {
      this.position.set(Number(on));
      this.well.set(Number(on));
    }
  }
  press(x: number) {
    this.held = true;
    this.moved = false;
    this.start = this.landing = this.on;
    this.from = this.anchor = x;
    if (!calm()) this.lift.press();
  }
  drag(x: number, sign: number) {
    if (!this.held) return;
    const delta = (x - this.from) * sign;
    if (Math.abs(delta) > 6) this.moved = true;
    if ((x - this.anchor) * sign * (this.landing ? -1 : 1) > 25) {
      this.landing = !this.landing;
      this.anchor = x;
      this.fill(this.landing);
    }
    const raw = Number(this.start) * SW.travel + delta;
    const edge = Math.min(SW.travel, Math.max(0, raw));
    this.go((edge + (calm() ? 0 : rubberBand(raw - edge, 12))) / SW.travel);
  }
  release(commit: boolean): boolean {
    const to = !commit ? this.on : this.moved ? this.landing : !this.on;
    this.held = false;
    this.on = to;
    this.lift.release();
    this.go(Number(to));
    this.fill(to);
    return to;
  }
  step(dt: number): boolean {
    const a = this.position.step(dt);
    const b = this.well.step(dt);
    this.lift.step(dt);
    if (this.lift.raised || this.lift.moving) this.flex.step(dt, this.position.value * SW.travel, KNOB.w * (this.lift.raised ? 58 / 37 : 1), KNOB.h * (this.lift.raised ? 115 / 72 : 1));
    else this.flex.reset();
    return a || b || this.lift.moving || this.flex.moving;
  }
}

export function GlassSwitch({ checked, onChange, label, disabled = false, rtl = false, autoFocus = false, className, style }: { checked: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean; rtl?: boolean; /** It took the place of the still one, which had the focus (ui.tsx, Switch). */ autoFocus?: boolean; className?: string; style?: CSSProperties }) {
  const root = useRef<HTMLButtonElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const face = useRef<HTMLSpanElement>(null);
  const seen = useRef<HTMLSpanElement>(null);
  const seenFill = useRef<HTMLSpanElement>(null);
  const motion = useRef<SwitchMotion | null>(null);
  const run = useRef<ReturnType<typeof runner> | null>(null);
  const skip = useRef(false);
  const first = useRef(true);
  const live = useRef({ checked, onChange });
  useEffect(() => {
    live.current = { checked, onChange };
  });
  const get = () => (motion.current ??= new SwitchMotion(checked));
  const draw = () => {
    const m = get();
    const k = knob.current;
    if (!k || !fill.current || !face.current || !seen.current || !seenFill.current) return;
    const e = m.lift.expansion;
    const lift = m.lift.progress;
    const w = KNOB.w * (1 + (21 / 37) * e) * m.flex.sx;
    const h = KNOB.h * (1 + (43 / 72) * e) * m.flex.sy;
    const mid = SW.pad + KNOB.w / 2 + m.position.value * SW.travel + m.flex.offset;
    const cx = rtl ? SW.w - mid : mid;
    k.style.width = `${w.toFixed(2)}px`;
    k.style.height = `${h.toFixed(2)}px`;
    k.style.transform = `translate(${(cx - w / 2).toFixed(2)}px, ${(SW.h / 2 - h / 2).toFixed(2)}px)`;
    k.style.setProperty("--lift", lift.toFixed(3));
    face.current.style.opacity = String(1 - lift);
    const on = Math.min(1, Math.max(0, m.well.value));
    fill.current.style.opacity = String(on);
    seenFill.current.style.opacity = String(on);
    // Through the lens the track is seen drawn in: thinner, and its ends nearer.
    const show = lift > 0.01;
    seen.current.style.display = show ? "" : "none";
    if (show) {
      const l = (0 - (cx - w / 2)) * 0.86 + w * 0.07;
      seen.current.style.left = `${l.toFixed(2)}px`;
      seen.current.style.width = `${(SW.w * 0.86).toFixed(2)}px`;
      seen.current.style.height = `${(SW.h * (1 - 0.36 * lift)).toFixed(2)}px`;
    }
  };
  useLayoutEffect(() => {
    const r = runner((dt) => {
      const more = get().step(dt);
      draw();
      return more;
    });
    run.current = r;
    draw();
    return () => r.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rtl]);
  useLayoutEffect(() => {
    // As its page opens it is simply there; after that a change is seen crossing.
    get().set(checked, !first.current);
    first.current = false;
    run.current?.wake();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checked]);
  const done = (commit: boolean) => {
    const m = get();
    if (!m.held) return;
    const to = m.release(commit);
    run.current?.wake();
    if (commit) {
      // The browser's click follows a press that ended here: it is this same one, not another.
      skip.current = true;
      window.setTimeout(() => (skip.current = false), 80);
      if (to !== live.current.checked) live.current.onChange(to);
    }
    // A change that wasn't taken (a question asked first) leaves it where it was.
    window.setTimeout(() => {
      if (!m.held && m.on !== live.current.checked) {
        m.set(live.current.checked, true);
        run.current?.wake();
      }
    }, 60);
  };
  return (
    <button
      ref={root}
      type="button"
      role="switch"
      autoFocus={autoFocus}
      aria-checked={checked}
      aria-label={label}
      aria-disabled={disabled || undefined}
      data-keep-motion
      style={style}
      onClick={() => {
        if (skip.current) return void (skip.current = false);
        if (!disabled) onChange(!checked);
      }}
      onPointerDown={(e) => {
        if (e.button !== 0 || disabled) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        get().press(e.clientX);
        run.current?.wake();
      }}
      onPointerMove={(e) => {
        if (!get().held) return;
        get().drag(e.clientX, rtl ? -1 : 1);
        run.current?.wake();
      }}
      onPointerUp={() => done(true)}
      onPointerCancel={() => done(false)}
      onLostPointerCapture={() => done(false)}
      className={cn("press-quiet hit-area relative isolate h-7 w-[63px] shrink-0 touch-pan-y rounded-full select-none", disabled && "opacity-50", className)}
    >
      <span aria-hidden className="absolute inset-0 rounded-full bg-(--glass-track)" />
      <span ref={fill} aria-hidden className="absolute inset-0 rounded-full bg-(--metal-mid)" style={{ opacity: checked ? 1 : 0 }} />
      <span ref={knob} aria-hidden data-keep-motion className="glass-lens pointer-events-none absolute top-0 left-0 overflow-hidden rounded-full [--lens-ground:var(--field)]" style={{ width: KNOB.w, height: KNOB.h, transform: `translate(${checked !== rtl ? SW.pad + SW.travel : SW.pad}px, ${SW.pad}px)` }}>
        <span ref={seen} className="absolute top-1/2 -translate-y-1/2 overflow-hidden rounded-full bg-(--glass-track)" style={{ display: "none" }}>
          <span ref={seenFill} className="absolute inset-0 bg-(--metal-mid)" />
        </span>
        <span ref={face} className={cn("absolute inset-0 rounded-full bg-white", checked && "dark:bg-(--metal-text)")} />
      </span>
    </button>
  );
}

// The slider: the browser's own, unseen, takes the finger, the keys and the reader, and the glass is drawn from its value: a
// track 6 high and a knob that lifts into a lens, follows on a soft spring and stretches as it goes. `track` paints the track
// (a run of colours); without it the filled part is the ink.
export function GlassRange({ className, wrap, track, dark, onPointerDown, onPointerUp, onPointerCancel, ...rest }: InputHTMLAttributes<HTMLInputElement> & { wrap?: string; track?: string; dark?: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const big = useRef<HTMLSpanElement>(null);
  const rim = useRef<HTMLSpanElement>(null);
  const knob = useRef<HTMLSpanElement>(null);
  const face = useRef<HTMLSpanElement>(null);
  const seen = useRef<HTMLSpanElement>(null);
  const m = useRef<{ x: Spring; lift: LensLift; flex: LensFlex; ready: boolean; near: boolean } | null>(null);
  const run = useRef<ReturnType<typeof runner> | null>(null);
  const min = Number(rest.min ?? 0);
  const max = Number(rest.max ?? 100);
  const at = max > min ? Math.min(1, Math.max(0, (Number(rest.value ?? min) - min) / (max - min))) : 0;
  const want = useRef(at);
  const get = () => (m.current ??= { x: new Spring(0), lift: new LensLift(), flex: new LensFlex(), ready: false, near: false });
  const draw = () => {
    const el = box.current;
    const k = knob.current;
    if (!el || !k || !face.current || !seen.current) return;
    const s = get();
    const W = el.offsetWidth;
    const rtl = getComputedStyle(el).direction === "rtl";
    const e = s.lift.expansion;
    const lift = s.lift.progress;
    const w = KNOB.w * (1 + 0.55 * e) * s.flex.sx;
    const h = KNOB.h * (1 + 0.55 * e) * s.flex.sy;
    const mid = KNOB.w / 2 + s.x.value + s.flex.offset;
    const cx = rtl ? W - mid : mid;
    k.style.width = `${w.toFixed(2)}px`;
    k.style.height = `${h.toFixed(2)}px`;
    k.style.transform = `translate(${(cx - w / 2).toFixed(2)}px, ${(-h / 2).toFixed(2)}px)`;
    k.style.setProperty("--lift", lift.toFixed(3));
    face.current.style.opacity = String(1 - lift);
    const rail = Math.max(1, W - KNOB.w);
    const p = Math.min(1, Math.max(0, s.x.value / rail));
    // From nothing to all of the track as the knob crosses it, always ending under the knob, so it never jumps at an end.
    el.style.setProperty("--filled", `${(W * p).toFixed(2)}px`);
    // Held, the track is seen through the lens: larger in its middle, drawn in at its rim, and cut away under it.
    const clear = lift > 0.01;
    seen.current.style.display = clear ? "" : "none";
    if (clear) bendCopies(big.current, rim.current, { x: cx, y: el.offsetHeight / 2, w, h, W, H: el.offsetHeight });
    if (bar.current) {
      const l = (cx - w / 2 + 0.5).toFixed(1);
      const r = (cx + w / 2 - 0.5).toFixed(1);
      bar.current.style.maskImage = clear ? `linear-gradient(to right, #000 ${l}px, transparent ${l}px, transparent ${r}px, #000 ${r}px)` : "";
    }
  };
  const aim = () => {
    const el = box.current;
    if (!el) return;
    const s = get();
    const to = want.current * Math.max(1, el.offsetWidth - KNOB.w);
    if (!s.ready || calm()) s.x.set(to);
    // Under a finger it is with the finger; touched somewhere else along it, it glides there.
    else if (s.x.target !== to) {
      if (Math.abs(s.x.value - to) < 26) s.near = true;
      s.x.to(to, s.lift.raised && s.near ? 0.1 : 0.3, 1);
    }
    s.ready = el.offsetWidth > 0;
    run.current?.wake();
  };
  useLayoutEffect(() => {
    const r = runner((dt) => {
      const s = get();
      const a = s.x.step(dt);
      s.lift.step(dt);
      const g = s.lift.raised ? 1.55 : 1;
      if (s.lift.raised || s.lift.moving) s.flex.step(dt, s.x.value, KNOB.w * g, KNOB.h * g);
      else s.flex.reset();
      draw();
      return a || s.lift.moving || s.flex.moving;
    });
    run.current = r;
    const sizes = new ResizeObserver(() => {
      get().ready = false;
      aim();
    });
    if (box.current) sizes.observe(box.current);
    return () => {
      sizes.disconnect();
      r.stop();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useLayoutEffect(() => {
    want.current = at;
    aim();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);
  const lower = () => {
    get().lift.release();
    run.current?.wake();
  };
  const line = (
    <span className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 overflow-hidden rounded-full bg-(--glass-track)" style={track ? { background: track } : undefined}>
      {!track && <span className="absolute inset-y-0 start-0 rounded-full bg-(--metal-mid)" style={{ width: "var(--filled)" }} />}
    </span>
  );
  return (
    <span ref={box} data-glass-dark={dark || undefined} className={cn("relative flex h-11 min-w-[80px] flex-1 items-center", wrap)}>
      <span ref={bar} aria-hidden className="pointer-events-none absolute inset-x-0 top-1/2 h-11 -translate-y-1/2">
        {line}
      </span>
      <input
        {...rest}
        type="range"
        onPointerDown={(e) => {
          get().near = false;
          if (!calm()) get().lift.press();
          run.current?.wake();
          onPointerDown?.(e);
        }}
        onPointerUp={(e) => {
          lower();
          onPointerUp?.(e);
        }}
        onPointerCancel={(e) => {
          lower();
          onPointerCancel?.(e);
        }}
        className={cn("glass-range peer absolute inset-0 m-0 size-full cursor-pointer appearance-none bg-transparent opacity-0", className)}
      />
      <span ref={knob} aria-hidden className="glass-lens pointer-events-none absolute top-1/2 left-0 rounded-full" style={{ width: KNOB.w, height: KNOB.h }}>
        <LensCopies copy={line} big={big} rim={track ? rim : null} holder={seen} />
        <span ref={face} className="absolute inset-0 rounded-full bg-white shadow-[0_1px_10px_rgb(0_0_0/0.15)]" />
      </span>
    </span>
  );
}
