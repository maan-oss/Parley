import { MARK } from "./mark";

// The screen Parley shows while it updates itself (components/parley/updating.ts): the Parley mark drawn once, a piece for
// each step the update really goes through, over a faint outline of the whole, with a line saying what is happening.
//   1. The stem, while the new version takes over from the old one (this page, before it loads again).
//   2. The band, while the new version loads (the page after, from its first frame until the app's code is running).
//   3. The wedge, while the app opens; the mark is then whole, and the screen goes.
// Each step is a third of the mark: as a step begins its piece fills, the whole of it, over the time the step is expected to
// take (quickly at first, easing in at the end), and the next piece starts only with the next step, so the mark goes a clear
// third at a time. A step over sooner fills the rest of its piece at once (never faster than a pen would draw it). Nothing is
// drawn twice.
//
// It is in the page from the server, hidden, so the page that loads after the update can show it from its very first frame,
// before any of the app's code has run: the script under it shows it when the page before asked it to (sessionStorage), with
// the words that page wrote in the person's own language and as far drawn as that page had it. Opening Parley with a new
// version already waiting on the device, the script shows it at once too (window.__parleyUpdateEarly), before the app or its
// lock screen; the app then takes the update (updating.ts), or lets the screen go if it can't now. The script also holds the
// drawing (window.__parleyUpdate), which updating.ts moves on as each step ends.

const NOTE = "parley.restart";
// A window big enough to cover the whole mark however it is turned (three times its diagonal), in the mark's own units.
const BIG = Math.round(3 * Math.hypot(MARK.width, MARK.height));
// The window's side as a share of the mark's width on screen (cqw: the art is a size container).
const SIDE = (BIG * 100) / MARK.width;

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
// p: how much is drawn, 0 to 3 (a piece a unit). A step begun is drawn ahead (at a pen's pace, if behind) and then fills the
// whole of its piece over the time it is expected to take; a step done is drawn to its end at a pen's pace.
// Each piece is uncovered by a window turned the way the stroke goes, slid along while what is in it slides back by as
// much (two moves, element.animate): the phone runs them by itself, so the drawing keeps going while the page is busy
// loading the new version, which is exactly when this screen is up. (Drawn from script, frame by frame, it stalled then.)
const SCRIPT = `(function(){try{
var el=document.getElementById("parley-updating");if(!el)return;
var W=${MARK.width},U=100/W,BIG=${BIG},PEN=300;
var pcs=[].map.call(el.querySelectorAll("[data-win]"),function(w){return{w:w,f:w.firstElementChild,a:+w.getAttribute("data-a"),lo:+w.getAttribute("data-lo"),hi:+w.getAttribute("data-hi")}});
var LIN=function(k){return k},CREEP=function(k){return 1-Math.pow(1-k,2.2)};
var creepCss="cubic-bezier(0.25,0.55,0.4,1)";try{if(window.CSS&&CSS.supports("transition-timing-function","linear(0,1)")){var q=[];for(var i=0;i<=24;i++)q.push(CREEP(i/24).toFixed(4));creepCss="linear("+q.join(",")+")"}}catch(e){}
function tf(pc,i,v){var f=Math.max(0,Math.min(1,v-i)),b=pc.lo+(pc.hi-pc.lo)*f;return["rotate("+pc.a+"deg) translate("+((b-BIG)*U)+"cqw,"+(-BIG/2*U)+"cqw)","translate("+((BIG-b)*U)+"cqw,"+(BIG/2*U)+"cqw) rotate("+(-pc.a)+"deg)"]}
function place(v){for(var i=0;i<pcs.length;i++){var t=tf(pcs[i],i,v);pcs[i].w.style.transform=t[0];pcs[i].f.style.transform=t[1]}}
var p=0,plan=null,runs=[],timer=0,leaving=false,onWhole=null;
function at(){if(!plan)return p;var t=performance.now()-plan.t;for(var i=0;i<plan.s.length;i++){var s=plan.s[i];if(t<s.ms)return s.a+(s.b-s.a)*s.e(Math.max(0,t)/s.ms);t-=s.ms}return plan.end}
function halt(){var v=at();for(var i=0;i<runs.length;i++)runs[i].cancel();runs=[];clearTimeout(timer);timer=0;plan=null;p=v;place(v);return v}
function go(segs){var v=halt();segs=segs.filter(function(s){return s.ms>0&&s.b!==s.a});if(!segs.length)return;var T=0,end=v;for(var i=0;i<segs.length;i++){T+=segs[i].ms;end=segs[i].b}
plan={t:performance.now(),s:segs,end:end};place(end);
for(var j=0;j<pcs.length;j++){var pc=pcs[j],kw=[],kf=[],tt=0,push=function(off,val,ease){var x=tf(pc,j,val);var a={transform:x[0],offset:off},b={transform:x[1],offset:off};if(ease){a.easing=ease;b.easing=ease}kw.push(a);kf.push(b)};
var moves=false;push(0,segs[0].a,null);
for(var i=0;i<segs.length;i++){var s=segs[i],lo=Math.min(s.a,s.b),hi=Math.max(s.a,s.b);if(hi>j&&lo<j+1)moves=true;
kw[kw.length-1].easing=kf[kf.length-1].easing=s.css;
if(s.css==="linear"){var cuts=[j,j+1].filter(function(c){return c>lo&&c<hi}).sort(function(x,y){return(x-s.a)*(s.b-s.a)-(y-s.a)*(s.b-s.a)});for(var c=0;c<cuts.length;c++){push((tt+s.ms*(cuts[c]-s.a)/(s.b-s.a))/T,cuts[c],"linear")}}
tt+=s.ms;push(Math.min(1,tt/T),s.b,"linear")}
if(!moves)continue;
try{runs.push(pc.w.animate(kw,{duration:T,easing:"linear"}),pc.f.animate(kf,{duration:T,easing:"linear"}))}catch(e){}}
timer=setTimeout(function(){timer=0;var w=onWhole;if(end>=3&&w){onWhole=null;w()}},T+16)}
function chase(from,to){return{a:from,b:to,ms:Math.abs(to-from)*PEN,e:LIN,css:"linear"}}
var ctl={
get p(){return at()},
at:function(v){halt();p=Math.max(0,Math.min(3,v));place(p)},
begin:function(step,ms){var v=at();var segs=[];if(v<step){segs.push(chase(v,step));v=step}if(v<step+1)segs.push({a:v,b:step+1,ms:Math.max(240,ms*(step+1-v)),e:CREEP,css:creepCss});go(segs)},
done:function(step){var v=at();if(v<step+1)go([chase(v,step+1)])},
show:function(state){if(!el.hidden)return;el.setAttribute("data-state",state);el.hidden=false},
cancel:function(){if(el.hidden||leaving)return;leaving=true;halt();el.setAttribute("data-state","out");setTimeout(function(){el.hidden=true;el.removeAttribute("data-state");leaving=false;ctl.at(0)},460)},
finish:function(){if(leaving||el.hidden)return;leaving=true;var gone=function(){setTimeout(function(){try{sessionStorage.removeItem(${JSON.stringify(NOTE)})}catch(e){}
el.setAttribute("data-state","out");setTimeout(function(){el.hidden=true;el.removeAttribute("data-state");leaving=false;ctl.at(0)},460)},240)};
var v=at();if(v>=3){gone();return}onWhole=gone;go([chase(v,3)])}
};
window.__parleyUpdate=ctl;place(0);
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
          {/* The whole mark, faintly, under what is drawn: what is left to do. */}
          <svg viewBox={`0 0 ${MARK.width} ${MARK.height}`} aria-hidden data-updating-mark>
            {PIECES.map((pc, i) => (
              <path key={i} d={pc.d} fill="var(--logo)" fillOpacity={0.06} stroke="var(--logo)" strokeOpacity={0.28} strokeWidth={9} strokeLinejoin="round" />
            ))}
          </svg>
          {/* Each piece in a window turned the way its stroke goes, uncovered as the window slides on (the script above). */}
          {PIECES.map((pc, i) => (
            <div key={i} data-win={i} data-a={pc.angle} data-lo={pc.min} data-hi={pc.max} data-updating-win style={{ width: `${SIDE}cqw`, height: `${SIDE}cqw` }}>
              <div data-updating-face>
                <svg viewBox={`0 0 ${MARK.width} ${MARK.height}`} aria-hidden>
                  <path d={pc.d} fill="var(--logo)" />
                </svg>
              </div>
            </div>
          ))}
        </div>
        <p data-updating-title>{title}</p>
        <p data-updating-sub>{sub}</p>
      </div>
      <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
    </>
  );
}
