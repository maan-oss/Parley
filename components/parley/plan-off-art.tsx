// A called-off plan's picture: a little ghost booing, drawn in the empty screens' pencil line (public/empty/*). It draws
// itself in, the "Booo" pops out a letter at a time, and then it floats while the o's bob. Still for anyone who asked for
// less motion (the system's setting, or Parley's own: html[data-reduce-motion]).

const CSS = `
.poa-line{stroke-dasharray:1;stroke-dashoffset:0}
.poa-pop{transform-box:fill-box;transform-origin:50% 60%}
@media (prefers-reduced-motion:no-preference){
html:not([data-reduce-motion]) .poa .poa-line{stroke-dashoffset:1;animation:poa-draw .9s cubic-bezier(.45,.05,.25,1) forwards}
html:not([data-reduce-motion]) .poa .poa-face{opacity:0;animation:poa-in .35s .75s ease-out forwards}
html:not([data-reduce-motion]) .poa .poa-pop{opacity:0;transform:scale(.2) rotate(-14deg);animation:poa-pop .5s cubic-bezier(.3,1.6,.5,1) forwards,poa-bob 2.6s ease-in-out infinite}
html:not([data-reduce-motion]) .poa .poa-b{animation-delay:.95s,1.6s}
html:not([data-reduce-motion]) .poa .poa-o1{animation-delay:1.1s,1.8s}
html:not([data-reduce-motion]) .poa .poa-o2{animation-delay:1.25s,2s}
html:not([data-reduce-motion]) .poa .poa-o3{animation-delay:1.4s,2.2s}
html:not([data-reduce-motion]) .poa .poa-ghost{animation:poa-float 3.2s 1s ease-in-out infinite}
html:not([data-reduce-motion]) .poa .poa-arm-l{transform-box:fill-box;transform-origin:100% 100%;animation:poa-draw .9s cubic-bezier(.45,.05,.25,1) forwards,poa-wave 1.6s 1.2s ease-in-out infinite}
html:not([data-reduce-motion]) .poa .poa-arm-r{transform-box:fill-box;transform-origin:0% 100%;animation:poa-draw .9s cubic-bezier(.45,.05,.25,1) forwards,poa-wave 1.6s 1.5s ease-in-out infinite reverse}
}
@keyframes poa-draw{to{stroke-dashoffset:0}}
@keyframes poa-in{to{opacity:1}}
@keyframes poa-pop{to{opacity:1;transform:scale(1) rotate(0deg)}}
@keyframes poa-bob{0%,100%{translate:0 0}50%{translate:0 -4px}}
@keyframes poa-float{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-7px) rotate(-2deg)}}
@keyframes poa-wave{0%,100%{rotate:0deg}50%{rotate:-12deg}}
`;

export function PlanOffArt({ className }: { className?: string }) {
  const line = { fill: "none", stroke: "currentColor", strokeWidth: 3.4, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, pathLength: 1, className: "poa-line" };
  return (
    <svg viewBox="0 0 280 190" className={`poa ${className ?? ""}`} aria-hidden data-plan-off-art>
      <style>{CSS}</style>
      <defs>
        {/* The pencil: lines a little uneven at their edges, as the empty screens' drawings are. */}
        <filter id="poa-pencil" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="1.8" />
        </filter>
      </defs>
      <g filter="url(#poa-pencil)">
        <g className="poa-ghost" style={{ transformBox: "fill-box", transformOrigin: "50% 80%" }}>
          <path {...line} d="M62 168C58 120 56 72 92 52c26-14 60-6 68 30 5 24 3 58 4 84-8 10-16 10-16 0-8-10-17-10-17 1-9 10-18 10-18-1-9-10-17-10-17 1-9 10-17 10-17-1-8-9-17-9-17 2z" />
          <path {...line} className="poa-line poa-arm-l" d="M60 114c-11-9-19-6-23 3" />
          <path {...line} className="poa-line poa-arm-r" d="M163 108c11-11 20-9 25-2" />
          <g className="poa-face">
            <ellipse cx="96" cy="96" rx="5.5" ry="7.5" fill="currentColor" />
            <ellipse cx="127" cy="95" rx="5.5" ry="7.5" fill="currentColor" />
            <ellipse cx="112" cy="123" rx="7" ry="9" fill="none" stroke="currentColor" strokeWidth={3.2} />
            {/* Brows tipped in, cross. */}
            <path d="M88 82l13 5M135 81l-13 5" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
          </g>
        </g>
        <g fill="none" stroke="currentColor" strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round">
          <path className="poa-pop poa-b" d="M188 38l-3 36M188 38c18-4 22 14 2 17M190 55c24-3 25 21-5 19" />
          <ellipse className="poa-pop poa-o1" cx="222" cy="63" rx="9" ry="11" />
          <ellipse className="poa-pop poa-o2" cx="245" cy="58" rx="9.5" ry="12" />
          <ellipse className="poa-pop poa-o3" cx="267" cy="51" rx="9.5" ry="13" />
        </g>
      </g>
    </svg>
  );
}
