"use client";

import { useEffect, useRef, useState } from "react";

// A called-off plan's picture: a little ghost booing. It draws itself in, its face comes, and it keeps saying it: "Booo" is
// written out a letter at a time beside it, drifts up and fades, and comes again on its other side, round and round, its
// mouth opening with each one as it floats over its own shadow. It plays from the start each time it comes into view (the
// plan opened again, scrolled back to, the app brought back), and waits, undrawn, until it is in view, so it is never found
// already finished. Still (drawn, one "Booo") for anyone who asked for less motion (the system's setting, or Parley's own:
// html[data-reduce-motion="true"]).
//
// `card`: the small one on a called-off plan's card in a chat, in white on its cover: drawn in and one "Booo", then it just
// floats.
//
// Lines only, no filters: the whole picture moves, and a filter over it (the pencil look it once had) was drawn again on
// every frame, which a phone showed as a stutter. Everything that moves moves by transform, opacity or a line's dash.

const SAY_MS = 6000;
// Where each "Booo" is written, in turn, round the ghost: up on its right, over its head on the left, low on its left. Each
// is placed from the first (drawn at 185–277 across, 38–74 down), turned about its own middle.
const PLACES = [
  { at: "translate(0 0)", delay: 1100 },
  { at: "translate(-191 -44) rotate(-8 231 56) translate(231 56) scale(0.9) translate(-231 -56)", delay: 3100 },
  { at: "translate(-254 60) rotate(6 231 56) translate(231 56) scale(0.84) translate(-231 -56)", delay: 5100 },
];
// The letters, and when each is written after its word starts.
const LETTERS = [
  { d: "M188 38l-3 36M188 38c18-4 22 14 2 17M190 55c24-3 25 21-5 19", after: 0 },
  { d: "M222 52c-6 0-9 5-9 11s3 11 9 11 9-5 9-11-3-11-9-11z", after: 160 },
  { d: "M245 46c-6 0-9.5 5.5-9.5 12s3.5 12 9.5 12 9.5-5.5 9.5-12-3.5-12-9.5-12z", after: 320 },
  { d: "M267 38c-6 0-9.5 6-9.5 13s3.5 13 9.5 13 9.5-6 9.5-13-3.5-13-9.5-13z", after: 480 },
];
const BODY = "M62 168C58 120 56 72 92 52c26-14 60-6 68 30 5 24 3 58 4 84-8 10-16 10-16 0-8-10-17-10-17 1-9 10-18 10-18-1-9-10-17-10-17 1-9 10-17 10-17-1-8-9-17-9-17 2z";

const CSS = `
.poa-line{stroke-dasharray:1;stroke-dashoffset:0}
.poa-say,.poa-mouth,.poa-eye,.poa-shadow{transform-box:fill-box;transform-origin:50% 50%}
.poa-word[data-again]{display:none}
@media (prefers-reduced-motion:no-preference){
html:not([data-reduce-motion="true"]) .poa .poa-word{display:inline}
html:not([data-reduce-motion="true"]) .poa:not([data-play]) :is(.poa-body,.poa-arm,.poa-say){stroke-dashoffset:1}
html:not([data-reduce-motion="true"]) .poa:not([data-play]) :is(.poa-face,.poa-fill,.poa-shadow){opacity:0}
html:not([data-reduce-motion="true"]) .poa[data-play] .poa-body{stroke-dashoffset:1;animation:poa-draw .85s cubic-bezier(.45,.05,.25,1) forwards}
html:not([data-reduce-motion="true"]) .poa[data-play] .poa-fill{opacity:0;animation:poa-in .5s .55s ease-out forwards}
html:not([data-reduce-motion="true"]) .poa[data-play] .poa-shadow{opacity:0;animation:poa-in .5s .4s ease-out forwards,poa-shade 3.2s 1s ease-in-out infinite}
html:not([data-reduce-motion="true"]) .poa[data-play] .poa-arm{stroke-dashoffset:1;animation:poa-draw .45s .55s cubic-bezier(.45,.05,.25,1) forwards,poa-wave 1.8s 1.2s ease-in-out infinite}
html:not([data-reduce-motion="true"]) .poa[data-play] .poa-face{opacity:0;animation:poa-pop .45s .75s cubic-bezier(.3,1.5,.5,1) forwards}
html:not([data-reduce-motion="true"]) .poa[data-play] .poa-ghost{animation:poa-float 3.2s 1s ease-in-out infinite}
html:not([data-reduce-motion="true"]) .poa[data-play] .poa-say{stroke-dashoffset:1;opacity:0;animation:poa-say ${SAY_MS}ms linear infinite both}
html:not([data-reduce-motion="true"]) .poa[data-play][data-card] .poa-say{animation-iteration-count:1}
html:not([data-reduce-motion="true"]) .poa[data-play] .poa-mouth{animation:poa-mouth 2000ms 1100ms ease-in-out infinite}
html:not([data-reduce-motion="true"]) .poa[data-play][data-card] .poa-mouth{animation-iteration-count:1}
html:not([data-reduce-motion="true"]) .poa[data-play] .poa-eye{animation:poa-blink 4.6s 2.2s ease-in-out infinite}
}
@keyframes poa-draw{to{stroke-dashoffset:0}}
@keyframes poa-in{to{opacity:1}}
@keyframes poa-pop{0%{opacity:0;transform:scale(.6)}100%{opacity:1;transform:scale(1)}}
@keyframes poa-float{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-8px) rotate(-2deg)}}
@keyframes poa-shade{0%,100%{transform:scale(1)}50%{transform:scale(.8)}}
@keyframes poa-wave{0%,100%{rotate:0deg}50%{rotate:-14deg}}
@keyframes poa-say{
0%{stroke-dashoffset:1;opacity:0;transform:translate(0,5px) scale(.7) rotate(-8deg);animation-timing-function:cubic-bezier(.2,.8,.3,1.25)}
1.5%{opacity:1}
6%{stroke-dashoffset:0;transform:translate(0,0) scale(1.1) rotate(3deg);animation-timing-function:ease-out}
9%{transform:translate(0,0) scale(1) rotate(0deg);animation-timing-function:ease-in-out}
18%{opacity:1;stroke-dashoffset:0;transform:translate(0,-3px) scale(1) rotate(-2deg);animation-timing-function:ease-in}
27%{opacity:0;stroke-dashoffset:0;transform:translate(0,-16px) scale(.92) rotate(4deg)}
100%{opacity:0;stroke-dashoffset:0;transform:translate(0,-16px) scale(.92)}
}
@keyframes poa-mouth{0%,100%{transform:scale(1)}8%{transform:scale(1.4,1.3)}22%{transform:scale(1.15)}40%{transform:scale(1)}}
@keyframes poa-blink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}
`;

export function PlanOffArt({ className, card = false }: { className?: string; card?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  // Each time it comes into view again it starts again (the moving parts are drawn afresh: `round`).
  const [round, setRound] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setOn(true);
      return;
    }
    let seen = false;
    let timer = 0;
    const start = () => {
      window.clearTimeout(timer);
      // A moment after it is in view, so a sheet or a page still sliding in has settled and it is seen from the start.
      timer = window.setTimeout(() => {
        setOn(true);
        setRound((r) => r + 1);
      }, 200);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && e.intersectionRatio >= 0.5) {
          if (!seen) {
            seen = true;
            start();
          }
        } else if (!e.isIntersecting) {
          seen = false;
          window.clearTimeout(timer);
          setOn(false);
        }
      },
      { threshold: [0, 0.5] },
    );
    io.observe(el);
    const back = () => {
      if (document.visibilityState !== "visible" || !seen) return;
      setOn(false);
      start();
    };
    document.addEventListener("visibilitychange", back);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", back);
    };
  }, []);
  const line = { fill: "none", stroke: "currentColor", strokeWidth: card ? 4.4 : 3.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1 };
  const places = card ? PLACES.slice(0, 1) : PLACES;
  const glint = card ? "rgb(0 0 0 / 0.3)" : "var(--background)";
  return (
    <svg ref={ref} viewBox={card ? "30 24 262 172" : "-80 -26 380 222"} className={`poa ${className ?? ""}`} aria-hidden data-plan-off-art data-play={on ? "" : undefined} data-card={card ? "" : undefined}>
      <style>{CSS}</style>
      <g key={round}>
        {/* Its shadow on the ground, smaller as it floats up. */}
        <ellipse className="poa-shadow" cx="112" cy="186" rx="38" ry="4.5" fill="currentColor" fillOpacity={card ? 0.22 : 0.1} />
        <g className="poa-ghost" style={{ transformBox: "fill-box", transformOrigin: "50% 80%" }}>
          {/* A sheet with a little body to it: the faintest fill, then its outline drawn over. (How faint is the fill's own
              opacity: the element's opacity is what fades it in.) */}
          <path className="poa-fill" d={BODY} fill="currentColor" fillOpacity={card ? 0.16 : 0.06} />
          <path {...line} className="poa-line poa-body" d={BODY} />
          <path {...line} className="poa-line poa-arm" style={{ transformBox: "fill-box", transformOrigin: "100% 100%" }} d="M60 114c-11-9-19-6-23 3" />
          <path {...line} className="poa-line poa-arm" style={{ transformBox: "fill-box", transformOrigin: "0% 100%", animationDirection: "normal, reverse" }} d="M163 108c11-11 20-9 25-2" />
          <g className="poa-face" style={{ transformBox: "fill-box", transformOrigin: "50% 50%" }}>
            <ellipse className="poa-eye" cx="96" cy="96" rx="5.8" ry="7.8" fill="currentColor" />
            <ellipse className="poa-eye" cx="127" cy="95" rx="5.8" ry="7.8" fill="currentColor" />
            {/* A glint in each eye, and a blush under it. */}
            <circle cx="98" cy="92.5" r="1.7" fill={glint} />
            <circle cx="129" cy="91.5" r="1.7" fill={glint} />
            <ellipse cx="84" cy="110" rx="6.5" ry="3.6" fill="#ff7d93" fillOpacity={card ? 0.55 : 0.32} />
            <ellipse cx="140" cy="109" rx="6.5" ry="3.6" fill="#ff7d93" fillOpacity={card ? 0.55 : 0.32} />
            <ellipse className="poa-mouth" cx="112" cy="123" rx="7" ry="9" fill="none" stroke="currentColor" strokeWidth={card ? 4 : 3.2} />
            {/* Brows tipped in, cross. */}
            <path d="M88 82l13 5M135 81l-13 5" fill="none" stroke="currentColor" strokeWidth={card ? 3.6 : 3} strokeLinecap="round" />
          </g>
        </g>
        {places.map((place, w) => (
          <g key={w} className="poa-word" transform={place.at} data-again={w > 0 ? "" : undefined}>
            {LETTERS.map((l, i) => (
              <path key={i} {...line} strokeWidth={card ? 4.6 : 3.6} className="poa-line poa-say" style={{ animationDelay: `${place.delay + l.after}ms` }} d={l.d} />
            ))}
          </g>
        ))}
      </g>
    </svg>
  );
}
