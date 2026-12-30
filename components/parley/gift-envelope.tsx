"use client";

import "./gift.css";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { ENVELOPES, type Gift } from "@/lib/plan-gifts";
import { shortPrice } from "@/lib/money";

// A gift's envelope (gift.css says how it is folded): its front, a picture with something in the middle, and its back, which opens.
export const envFile = (env: number) => `/invites/env-${ENVELOPES[env]?.id ?? "red"}.webp?v=1`;

export interface EnvelopePose {
  side?: "front" | "back";
  flap?: "shut" | "open";
  // Where the card is: in the envelope, over it (on its way in), or drawn up out of it.
  card?: "in" | "above" | "up";
  seal?: "on" | "off" | "land" | "fall";
}

export function Envelope({ env, w, pose = {}, front, card, shine, className, style }: { env: number; w: number | string; pose?: EnvelopePose; front?: ReactNode; card?: ReactNode; shine?: boolean; className?: string; style?: CSSProperties }) {
  const e = ENVELOPES[env] ?? ENVELOPES[0];
  return (
    <div
      className={cn("gift-env shrink-0", className)}
      data-side={pose.side ?? "front"}
      data-flap={pose.flap ?? "shut"}
      data-card={pose.card ?? "in"}
      data-seal={pose.seal ?? "on"}
      data-jolt={pose.seal === "land" ? "" : undefined}
      style={{ "--w": typeof w === "number" ? `${w}px` : w, "--env": e.colour, "--env-art": `url(${envFile(env)})`, ...style } as CSSProperties}
    >
      <div className="gift-turn">
        <div className={cn("gift-face gift-front grid place-items-center", shine && "gift-shine")} style={{ backgroundImage: `url(${envFile(env)})`, backgroundColor: e.colour, color: e.ink }}>
          {front}
        </div>
        <div className="gift-face gift-back" aria-hidden={pose.side !== "back"}>
          <span className="gift-lining" />
          <div className="gift-card">{card}</div>
          <span className="gift-pocket" />
          <span className="gift-flap">
            <span className="gift-flap-out" />
            <span className="gift-flap-in" />
          </span>
          <span className="gift-seal" />
        </div>
      </div>
    </div>
  );
}

// The amount as it is struck in the coin: smaller the longer it is.
export function Coin({ gift, size, locale, turn }: { gift: Pick<Gift, "cents" | "cur">; size: number; locale: string; turn?: boolean }) {
  const words = shortPrice(gift.cents, gift.cur, locale);
  return (
    <span className="gift-coin" data-turn={turn ? "" : undefined} style={{ width: size, height: size, fontSize: Math.min(size * 0.25, (size * 0.94) / Math.max(3, words.length)) }}>
      {words}
    </span>
  );
}

// Gold dust thrown from a point, once: from under the coin as it lands, and from an envelope as it opens.
export function GoldDust({ x = 0.5, y = 0.4, n = 90, reach = 1 }: { x?: number; y?: number; n?: number; reach?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = ref.current;
    const g = el?.getContext("2d");
    if (!el || !g || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const d = Math.min(2, window.devicePixelRatio || 1);
    const [w, h] = [el.clientWidth, el.clientHeight];
    el.width = w * d;
    el.height = h * d;
    g.scale(d, d);
    const bits = Array.from({ length: n }, () => {
      const a = Math.random() * Math.PI * 2;
      const v = (90 + Math.random() * 330) * reach;
      return { vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8 - 120 * reach, s: 0.8 + Math.random() * 2.4, life: 0.7 + Math.random() * 1.1, spin: Math.random() * 9, tone: ["#fff1c2", "#f5d27a", "#d9a441", "#ffe49a"][Math.floor(Math.random() * 4)] };
    });
    let raf = 0;
    let began = 0;
    const tick = (now: number) => {
      began ||= now;
      const t = (now - began) / 1000;
      g.clearRect(0, 0, w, h);
      let alive = false;
      for (const b of bits) {
        const k = t / b.life;
        if (k >= 1) continue;
        alive = true;
        const air = (1 - Math.exp(-3.1 * t)) / 3.1;
        g.globalAlpha = (1 - k) * (0.55 + 0.45 * Math.sin(b.spin + t * 16));
        g.fillStyle = b.tone;
        g.beginPath();
        g.arc(x * w + b.vx * air, y * h + b.vy * air + 95 * t * t, b.s, 0, 7);
        g.fill();
      }
      if (alive) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [x, y, n, reach]);
  return <canvas ref={ref} aria-hidden className="pointer-events-none absolute inset-0 z-10 size-full" />;
}
