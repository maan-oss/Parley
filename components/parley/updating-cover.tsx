import { MARK } from "./mark";

// The screen Parley shows while it updates itself (components/parley/updating.ts): the Parley mark drawn once, a piece for
// each step the update really goes through, over a faint outline of the whole, with a line saying what is happening.
//   1. The stem, while the new version takes over from the old one (this page, before it loads again).
//   2. The band, while the new version loads (the page after, from its first frame until the app's code is running).
//   3. The wedge, while the app opens; the mark is then whole, and the screen goes.
// A step that takes a while creeps most of the way along its piece and waits there; a step that is over fills the rest of
// its piece at once (never faster than a pen would draw it). Nothing is drawn twice.
//
// It is in the page from the server, hidden, so the page that loads after the update can show it from its very first frame,
// before any of the app's code has run: the script under it shows it when the page before asked it to (sessionStorage), with
// the words that page wrote in the person's own language and as far drawn as that page had it. Opening Parley with a new
// version already waiting on the device, the script shows it at once too (window.__parleyUpdateEarly), before the app or its
// lock screen; the app then takes the update (updating.ts), or lets the screen go if it can't now. The script also holds the
// drawing (window.__parleyUpdate), which updating.ts moves on as each step ends.

const NOTE = "parley.restart";
const FAR = 4000;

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

// The drawing's controller, and the showing of the screen on a page loaded for an update. Plain script, in the page.
// p: how much is drawn, 0 to 3 (a piece a unit); it moves towards the target at a pen's pace at most. A step begun creeps
// its target towards 85% of its piece over the time it is expected to take; a step done moves the target to its end.
const SCRIPT = `(function(){try{
var el=document.getElementById("parley-updating");if(!el)return;
var rects=el.querySelectorAll("[data-piece]");var p=0,target=0,creep=null,raf=0,last=0,leaving=false,onWhole=null;
var PEN=300;
function draw(){for(var i=0;i<rects.length;i++){var r=rects[i];var f=Math.max(0,Math.min(1,p-i));var a=+r.getAttribute("data-a"),b=+r.getAttribute("data-b");r.setAttribute("width",String(a+(b-a)*f))}}
function tick(now){var dt=last?Math.min(64,now-last):16;last=now;
if(creep){var k=Math.min(1,(now-creep.t)/creep.ms);var e=1-Math.pow(1-k,2.2);target=Math.max(target,creep.from+(creep.to-creep.from)*e)}
if(p<target){p=Math.min(target,p+dt/PEN);draw()}
if(p>=3&&onWhole){var w=onWhole;onWhole=null;w()}
if(p<target||(creep&&target<creep.to)||onWhole){raf=requestAnimationFrame(tick)}else{raf=0;last=0}}
function run(){if(!raf){last=0;raf=requestAnimationFrame(tick)}}
var ctl={
get p(){return p},
at:function(v){p=Math.max(0,Math.min(3,v));target=Math.max(target,p);draw()},
begin:function(step,ms){creep={from:Math.max(target,step),to:step+0.85,t:performance.now(),ms:ms};run()},
done:function(step){if(creep&&creep.to<=step+1)creep=null;target=Math.max(target,step+1);run()},
show:function(state){if(!el.hidden)return;el.setAttribute("data-state",state);el.hidden=false},
cancel:function(){if(el.hidden||leaving)return;leaving=true;creep=null;el.setAttribute("data-state","out");setTimeout(function(){el.hidden=true;el.removeAttribute("data-state");leaving=false;p=0;target=0;draw()},460)},
finish:function(){if(leaving||el.hidden)return;leaving=true;ctl.done(2);onWhole=function(){setTimeout(function(){try{sessionStorage.removeItem(${JSON.stringify(NOTE)})}catch(e){}
el.setAttribute("data-state","out");setTimeout(function(){el.hidden=true;el.removeAttribute("data-state");leaving=false;p=0;target=0;creep=null;draw()},460)},240)};run()}
};
window.__parleyUpdate=ctl;draw();
var n=JSON.parse(sessionStorage.getItem(${JSON.stringify(NOTE)})||"null");
if(!n||Date.now()-n.at>60000){
var sw=navigator.serviceWorker,bt=document.getElementById("parley-build"),mine=bt&&bt.getAttribute("data-build");
var lately=function(k){try{return Date.now()-Number(sessionStorage.getItem(k)||0)<180000}catch(e){return false}};
var early=function(){if(!el.hidden||performance.now()>5000||lately("parley.update-missed")||lately("parley.update-dropped"))return;window.__parleyUpdateEarly=true;ctl.at(0);ctl.show("still");ctl.begin(0,1100)};
if(sw&&sw.getRegistration&&sw.controller){var c=sw.controller;if(mine){var ch=new MessageChannel();ch.port1.onmessage=function(e){if(typeof e.data==="string"&&e.data&&e.data!==mine)early()};c.postMessage({type:"version"},[ch.port2])}
[0,300,700,1200,1800].forEach(function(ms){setTimeout(function(){if(window.__parleyUpdateEarly)return;sw.getRegistration().then(function(r){if(r&&r.waiting&&r.active)early()}).catch(function(){})},ms)});
if(mine&&window.fetch&&!lately("parley.update-missed")){fetch("/api/build",{cache:"no-store"}).then(function(r){return r.ok?r.json():null}).then(function(j){if(j&&j.build&&j.build!==mine&&!window.__parleyUpdateEarly){window.__parleyServerAhead=true;early()}}).catch(function(){})}}
return}
var a=el.querySelector("[data-updating-title]"),b=el.querySelector("[data-updating-sub]");if(a&&n.title)a.textContent=n.title;if(b&&n.sub)b.textContent=n.sub;
ctl.at(typeof n.drawn==="number"?n.drawn:0.5);ctl.show("still");ctl.done(0);ctl.begin(1,1600);
var later=function(){setTimeout(ctl.finish,6000)};if(document.readyState==="complete")later();else addEventListener("load",later,{once:true});setTimeout(ctl.finish,15000)
}catch(e){}})();`;

// `title` and `sub` in the person's language (the page loaded for an update writes in the ones the page before had).
export function UpdatingCover({ title, sub }: { title: string; sub: string }) {
  return (
    <>
      <div id="parley-updating" hidden role="status" aria-live="polite">
        <div data-updating-art>
          <svg viewBox={`0 0 ${MARK.width} ${MARK.height}`} aria-hidden data-updating-mark>
            <defs>
              {PIECES.map((pc, i) => {
                const a = pc.min + FAR;
                const b = pc.max + FAR;
                return (
                  <clipPath key={i} id={`parley-updating-c${i}`}>
                    <rect data-piece={i} data-a={a} data-b={b} x={-FAR} y={-FAR} width={a} height={FAR * 2} transform={`rotate(${pc.angle})`} />
                  </clipPath>
                );
              })}
            </defs>
            {/* The whole mark, faintly, under what is drawn: what is left to do. */}
            {PIECES.map((pc, i) => (
              <path key={i} d={pc.d} fill="var(--logo)" fillOpacity={0.06} stroke="var(--logo)" strokeOpacity={0.28} strokeWidth={9} strokeLinejoin="round" />
            ))}
            {PIECES.map((pc, i) => (
              <path key={i} d={pc.d} fill="var(--logo)" clipPath={`url(#parley-updating-c${i})`} />
            ))}
          </svg>
        </div>
        <p data-updating-title>{title}</p>
        <p data-updating-sub>{sub}</p>
      </div>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
    </>
  );
}
