import { MARK } from "./mark";

// The screen Parley shows while it updates itself (components/parley/updating.ts): the Parley mark drawing itself, its
// ribbon laid down piece by piece as the first run draws it (ribbon-mark.tsx), over and over, with a line saying what is
// happening. It is in the page from the server, hidden, so the page that loads after the update can show it from its very
// first frame, before any of the app's code has run: the script under it shows it when the page before asked it to
// (sessionStorage), with the words that page wrote in the person's own language. The drawing runs on its own (SVG
// animation), so it moves before the app has loaded too.

const NOTE = "parley.restart";
const FAR = 4000;
// The loop's length, and how far into it the mark is whole (updating.ts waits for that before the screen goes).
export const UPDATE_LOOP = 2.8;
export const UPDATE_DRAWN = 0.62;
const LOOP = UPDATE_LOOP;

const [WEDGE, STEM, BAND] = MARK.d.split(/(?=M)/).map((s) => s.trim());
function piece(d: string, angle: number) {
  const n = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const r = (angle * Math.PI) / 180;
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i + 1 < n.length; i += 2) {
    const s = n[i] * Math.cos(r) + n[i + 1] * Math.sin(r);
    min = Math.min(min, s);
    max = Math.max(max, s);
  }
  return { d, angle, min: min - 3, max: max + 3 };
}
// In the order the stroke is made: up the stem from the tail, down the band, back in along the wedge.
const PIECES = [piece(STEM, -90), piece(BAND, 30), piece(WEDGE, 150)];
const SPANS = PIECES.map((p) => p.max - p.min);
const WHOLE = SPANS.reduce((a, b) => a + b, 0);
// Each piece's share of the drawing, at one steady speed, between 4% and 62% of the loop; the mark then rests, and fades
// away before it is drawn again.
const DRAW_FROM = 0.04;
const DRAW_TO = UPDATE_DRAWN;
const WINDOWS = SPANS.map((_, i) => {
  const before = SPANS.slice(0, i).reduce((a, b) => a + b, 0);
  const from = DRAW_FROM + ((DRAW_TO - DRAW_FROM) * before) / WHOLE;
  const to = DRAW_FROM + ((DRAW_TO - DRAW_FROM) * (before + SPANS[i])) / WHOLE;
  return [from, to].map((x) => Number(x.toFixed(4)));
});

// Shows the screen if the page before this one is updating into it (a minute at most, so an old note never shows it).
// Hidden, its drawing is held still: the browser runs an SVG's own animation even when nothing of it is drawn, and this one,
// looping in the page for its whole life, kept a phone's processor busy for nothing (updating.ts starts it when it shows).
// Shown, the drawing carries on from where the page before had it (it started when the note was written), so nothing is
// undrawn and drawn again across the reload. And it never outstays the app: if nothing lets it go (updating.ts,
// finishUpdate) within a few seconds of the app's code arriving, it goes by itself.
const SHOW = `(function(){try{var el=document.getElementById("parley-updating");if(!el)return;var sv=el.querySelector("svg");var n=JSON.parse(sessionStorage.getItem(${JSON.stringify(NOTE)})||"null");if(!n||Date.now()-n.at>60000){if(sv&&sv.pauseAnimations)sv.pauseAnimations();return}var a=el.querySelector("[data-updating-title]"),b=el.querySelector("[data-updating-sub]");if(a&&n.title)a.textContent=n.title;if(b&&n.sub)b.textContent=n.sub;try{if(sv&&sv.setCurrentTime)sv.setCurrentTime(Math.max(0,(Date.now()-n.at)/1000))}catch(e){}el.setAttribute("data-state","still");el.hidden=false;var go=function(){if(el.hidden||el.getAttribute("data-state")!=="still")return;try{sessionStorage.removeItem(${JSON.stringify(NOTE)})}catch(e){}el.setAttribute("data-state","out");setTimeout(function(){el.hidden=true;el.removeAttribute("data-state");if(sv&&sv.pauseAnimations)sv.pauseAnimations()},460)};var later=function(){setTimeout(go,6000)};if(document.readyState==="complete")later();else addEventListener("load",later,{once:true});setTimeout(go,15000)}catch(e){}})();`;

export function UpdatingCover() {
  return (
    <>
      <div id="parley-updating" hidden role="status" aria-live="polite">
        <div data-updating-art>
          <svg viewBox={`0 0 ${MARK.width} ${MARK.height}`} aria-hidden data-updating-mark>
            <defs>
              {PIECES.map((pc, i) => {
                const a = pc.min + FAR;
                const b = pc.max + FAR;
                const [from, to] = WINDOWS[i];
                return (
                  <clipPath key={i} id={`parley-updating-c${i}`}>
                    <rect x={-FAR} y={-FAR} width={a} height={FAR * 2} transform={`rotate(${pc.angle})`}>
                      <animate attributeName="width" dur={`${LOOP}s`} repeatCount="indefinite" values={`${a};${a};${b};${b}`} keyTimes={`0;${from};${to};1`} calcMode="spline" keySplines="0 0 1 1;0.45 0 0.3 1;0 0 1 1" />
                    </rect>
                  </clipPath>
                );
              })}
            </defs>
            {/* The whole mark, faintly, under what is laid. */}
            {PIECES.map((pc, i) => (
              <path key={i} d={pc.d} fill="var(--logo)" fillOpacity={0.06} stroke="var(--logo)" strokeOpacity={0.28} strokeWidth={9} strokeLinejoin="round" />
            ))}
            <g>
              <animate attributeName="opacity" dur={`${LOOP}s`} repeatCount="indefinite" values="1;1;0;0" keyTimes="0;0.8;0.95;1" />
              {PIECES.map((pc, i) => (
                <path key={i} d={pc.d} fill="var(--logo)" clipPath={`url(#parley-updating-c${i})`} />
              ))}
            </g>
          </svg>
        </div>
        <p data-updating-title>Updating Parley</p>
        <p data-updating-sub>Just a moment</p>
      </div>
      <script dangerouslySetInnerHTML={{ __html: SHOW }} />
    </>
  );
}
