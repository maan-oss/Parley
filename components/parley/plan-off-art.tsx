"use client";

import { useEffect, useId, useRef, useState } from "react";

// A called-off plan's picture: a little ghost. It rises into view, opens its mouth and says "Boo!", and then, while it's in
// view, keeps it up softly: "boo… boo… boo…" drifting up out of it and fading, its mouth going with each, a blink now and
// then, floating over its own shadow. The rise and the "Boo!" come once, when the plan is opened (not again each time it is
// scrolled back to); the "boo"s rest while it's out of sight.
//
// It is drawn, not lettered: a soft white sheet with a light on it, dark eyes with a glint, a blush, little arms. It stays
// white on the dark too (a ghost glows), so it reads the same on every cover and in either theme. Everything that moves
// moves by transform or opacity, nothing drawn again at each frame. Still (the ghost and its "Boo!") for anyone who asked for
// less motion: the system's setting, or Parley's own (html[data-reduce-motion="true"]).
//
// `card`: the small one on a called-off plan's card in a chat: it rises and says "Boo!" once, then just floats.

const BODY =
  "M60 150 C 56 112 56 60 104 46 C 150 34 172 76 168 116 L 168 150 C 163 160 154 160 149 150 C 144 140 136 140 131 150 C 126 160 117 160 112 150 C 107 140 99 140 94 150 C 89 160 80 160 75 150 C 70 141 63 142 60 150 Z";

const CSS = `
.pgh *{transform-box:fill-box}
.pgh .pgh-rise,.pgh .pgh-float,.pgh .pgh-shadow,.pgh .pgh-mouth,.pgh .pgh-eyes,.pgh .pgh-boo,.pgh .pgh-echo{transform-origin:50% 50%}
.pgh .pgh-rise{transform-origin:50% 100%}
.pgh .pgh-arm-l{transform-origin:100% 60%}
.pgh .pgh-arm-r{transform-origin:0% 60%}
.pgh .pgh-echo{opacity:0}
@media (prefers-reduced-motion:no-preference){
html:not([data-reduce-motion="true"]) .pgh:not([data-on]) :is(.pgh-rise,.pgh-boo,.pgh-shadow){opacity:0}
html:not([data-reduce-motion="true"]) .pgh[data-on]:not([data-seen]) .pgh-rise{animation:pgh-rise .9s cubic-bezier(.2,.9,.25,1.12) both}
html:not([data-reduce-motion="true"]) .pgh[data-on]:not([data-seen]) .pgh-shadow{animation:pgh-shadow-in .9s cubic-bezier(.2,.9,.25,1) both}
html:not([data-reduce-motion="true"]) .pgh[data-on]:not([data-seen]) .pgh-boo{animation:pgh-boo .7s .95s cubic-bezier(.25,1.6,.4,1) both}
html:not([data-reduce-motion="true"]) .pgh[data-on]:not([data-seen]):not([data-talk]) .pgh-mouth{animation:pgh-say .7s .9s ease-out both}
html:not([data-reduce-motion="true"]) .pgh[data-on]:not([data-seen]) .pgh-arm-l{animation:pgh-wave-l 1.1s .85s ease-in-out 2}
html:not([data-reduce-motion="true"]) .pgh[data-on]:not([data-seen]) .pgh-arm-r{animation:pgh-wave-r 1.1s .85s ease-in-out 2}
html:not([data-reduce-motion="true"]) .pgh[data-seen] .pgh-shadow{animation:pgh-shade 3.4s ease-in-out infinite}
html:not([data-reduce-motion="true"]) .pgh[data-on] .pgh-float{animation:pgh-float 3.4s .9s ease-in-out infinite}
html:not([data-reduce-motion="true"]) .pgh[data-on] .pgh-eyes{animation:pgh-blink 5.2s 2.4s ease-in-out infinite}
html:not([data-reduce-motion="true"]) .pgh[data-talk] .pgh-mouth{animation:pgh-talk 3.6s ease-in-out infinite}
html:not([data-reduce-motion="true"]) .pgh[data-talk] .pgh-echo{animation:pgh-echo 3.6s ease-out infinite}
}
@keyframes pgh-rise{0%{opacity:0;transform:translateY(26px) scale(.86,.9)}55%{opacity:1;transform:translateY(-6px) scale(1.03,.98)}100%{opacity:1;transform:none}}
@keyframes pgh-shadow-in{0%{opacity:0;transform:scale(.4)}100%{opacity:1;transform:none}}
@keyframes pgh-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes pgh-shade{0%,100%{transform:scale(1)}50%{transform:scale(.82)}}
@keyframes pgh-blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.12)}}
@keyframes pgh-wave-l{0%,100%{transform:rotate(0)}50%{transform:rotate(18deg)}}
@keyframes pgh-wave-r{0%,100%{transform:rotate(0)}50%{transform:rotate(-18deg)}}
@keyframes pgh-boo{0%{opacity:0;transform:translate(-14px,14px) scale(.3) rotate(-14deg)}100%{opacity:1;transform:none}}
@keyframes pgh-say{0%{transform:scale(1)}35%{transform:scale(1.5,1.65)}100%{transform:scale(1)}}
@keyframes pgh-talk{0%,10%,16.7%,26.7%,33.3%,43.3%,100%{transform:scale(1)}4%,20.7%,37.3%{transform:scale(1.32,1.48)}}
@keyframes pgh-echo{0%{opacity:0;transform:translate(-6px,6px) scale(.6)}5%{opacity:1;transform:translate(0,0) scale(1)}40%{opacity:0;transform:translate(12px,-28px) scale(1.06)}100%{opacity:0;transform:translate(12px,-28px) scale(1.06)}}
`;

export function PlanOffArt({ className, card = false }: { className?: string; card?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  const id = useId().replace(/:/g, "");
  // `on`: it has been in view (the rise and the "Boo!" play once, from then). `talk`: the "boo"s, while it is in view, after
  // the "Boo!" (never on a chat's card). `seen`: the rise is over, so a re-render or a return to view doesn't play it again.
  const [on, setOn] = useState(false);
  const [talk, setTalk] = useState(false);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setOn(true);
      return;
    }
    let first = 0;
    let started = false;
    const io = new IntersectionObserver(
      ([e]) => {
        const inView = e.isIntersecting && e.intersectionRatio >= 0.5;
        if (inView && !started) {
          started = true;
          // A moment after it is in view, so a page still sliding in has settled and the rise is seen from its start.
          first = window.setTimeout(() => {
            setOn(true);
            window.setTimeout(() => setSeen(true), 1700);
            if (!card) window.setTimeout(() => setTalk(true), 1900);
          }, 160);
        } else if (started && !card) setTalk(inView);
      },
      { threshold: [0, 0.5] },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(first);
    };
  }, [card]);

  const body = `pgh-body-${id}`;
  const light = `pgh-light-${id}`;
  const ink = "#26222e";
  return (
    <svg
      ref={ref}
      viewBox={card ? "40 4 236 172" : "-20 -8 330 196"}
      className={`pgh ${className ?? ""}`}
      aria-hidden
      data-plan-off-art
      data-on={on ? "" : undefined}
      data-talk={talk ? "" : undefined}
      data-seen={seen ? "" : undefined}
    >
      <style>{CSS}</style>
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.62" stopColor="#f6f4fb" />
          <stop offset="1" stopColor="#e4e1ee" />
        </linearGradient>
        <radialGradient id={light} cx="0.36" cy="0.22" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Its shadow on the ground, smaller as it floats up. */}
      <ellipse className="pgh-shadow" cx="114" cy="174" rx="40" ry="5.5" fill="currentColor" fillOpacity={card ? 0.28 : 0.12} />

      <g className="pgh-rise">
        <g className="pgh-float">
          {/* Arms, behind the sheet. */}
          <path className="pgh-arm-l" d="M66 112 C 50 108 42 116 44 124 C 46 131 56 128 64 122 Z" fill={`url(#${body})`} stroke="rgb(40 34 60 / 0.12)" strokeWidth="1.5" />
          <path className="pgh-arm-r" d="M162 106 C 178 98 188 104 187 113 C 186 121 175 120 166 116 Z" fill={`url(#${body})`} stroke="rgb(40 34 60 / 0.12)" strokeWidth="1.5" />
          {/* The sheet: soft white, a light on its crown, a fine edge so it holds on a white page. */}
          <path d={BODY} fill={`url(#${body})`} stroke="rgb(40 34 60 / 0.14)" strokeWidth="1.5" strokeLinejoin="round" />
          <path d={BODY} fill={`url(#${light})`} />
          {/* The face. */}
          <g className="pgh-eyes">
            <ellipse cx="97" cy="92" rx="7.2" ry="9.6" fill={ink} />
            <ellipse cx="133" cy="91" rx="7.2" ry="9.6" fill={ink} />
            <circle cx="99.6" cy="88" r="2.6" fill="#fff" />
            <circle cx="135.6" cy="87" r="2.6" fill="#fff" />
          </g>
          <ellipse cx="85" cy="108" rx="7.5" ry="4.2" fill="#ff8fa6" fillOpacity="0.55" />
          <ellipse cx="146" cy="107" rx="7.5" ry="4.2" fill="#ff8fa6" fillOpacity="0.55" />
          <ellipse className="pgh-mouth" data-talking={talk ? "" : undefined} cx="115" cy="114" rx="6.2" ry="7.4" fill={ink} />
          <ellipse cx="115" cy="117.5" rx="3.4" ry="2.2" fill="#ff6f8a" fillOpacity="0.85" />
        </g>
      </g>

      {/* "Boo!", out of its mouth, up to its right. */}
      <g className="pgh-boo">
        <text x="178" y="68" fontSize="38" fontWeight="800" letterSpacing="-1" fill="currentColor" style={{ fontFamily: "var(--font-stack)" }} transform="rotate(-8 214 56)">
          Boo!
        </text>
      </g>

      {/* And again, softly, drifting up and fading: boo, boo, boo. */}
      {!card &&
        [0, 1, 2].map((i) => (
          <g key={i} className="pgh-echo" style={{ animationDelay: `${i * 0.6}s` }}>
            <text x={194 + i * 30} y={136 + i * 12} fontSize={18 - i * 2} fontWeight="700" fill="currentColor" fillOpacity={0.7 - i * 0.15} style={{ fontFamily: "var(--font-stack)" }}>
              boo
            </text>
          </g>
        ))}
    </svg>
  );
}
