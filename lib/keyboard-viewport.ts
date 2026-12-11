import { PAGE_VARS, PAGE_VARS_SELECTOR } from "./page-vars";

// A phone's keyboard and the app moving with it, as a phone's own apps do: the keys and the message box (or whatever field
// is being typed in) rise together, at the keyboard's own speed and on its own curve, with nothing showing between them.
// Runs in <head>, before anything is drawn (app/layout.tsx); the rules are in app/globals.css (data-keyboard).
//
// - Chrome on Android (and any browser with the VirtualKeyboard API, outside an app's WebView): the keyboard is asked to slide
//   over the page (overlaysContent) instead of the browser making the page shorter. Left to the browser, the page was cut to
//   its new height the moment the keys started up, and the strip between the cut and the rising keys was the browser's own
//   blank. Now nothing is cut: the browser says how tall the keys will be as they start to rise (geometrychange), and the app
//   fits itself above them on the keyboard's curve (data-kb-overlay), screens over the app too (sheets, editors, composers).
// - The Android app (from the build that has ParleyIme, MainActivity.java): the same, with the app's own shell in the
//   browser's part. The shell lets the keys slide over the web view instead of shortening it, and says how tall they will be
//   as they start to rise or fall (window.__parleyIme, in CSS pixels; ParleyIme.height() for a page loading with them up;
//   the shell also calls __parleyIme once each page has loaded, so the page knows the keys slide over it even if it was
//   drawn before ParleyIme was there).
//   An older build of the app has no ParleyIme, and its web view is shortened by Android as before. Told by the shell at
//   the very start of the keys' move, the app makes no guess of its own there (below), so the box and the keys leave
//   together; except when the keys are taking the emoji panel's place (composer.tsx), where the box must hold where it is
//   from the tap.
// - Safari on an iPhone (and any browser that slides the keyboard over the page): the app is fitted to the part left visible
//   (visualViewport), from the top of what's visible (--vvt), so the chat's foot sits just above the keys and the page isn't
//   slid up under the top of the screen and back. The keys' height is the window less what's visible (not less where it
//   starts as well): when Safari pushed the page up to show the box, the keys measured as nothing, the app fell back to its
//   full height a beat later, and the box first rose twice as far as the keys (a gap) and then dropped back. A push of the
//   page itself (Safari scrolling the document to reach the box) is taken back at once, and a move of what's visible is
//   followed in the same frame, not eased (globals.css), so the app stays put while only the box rises with the keys. The
//   message box is never scrolled into view by the app: it already sits on the keys.
// - Anywhere else the browser makes the page shorter itself (resizes-content), and the app follows that.
//
// The keys and the field rise together from the first frame: the keyboard's height is remembered from the last time it was
// up, and when a field is tapped the app starts fitting itself to it at once, instead of waiting for the browser to say how
// tall the keys are. That holds for a field tapped again after its keys were put away (Android's back leaves the field
// focused, so no focus comes to say the keys are on their way), and going, the app starts down in the frame the field is
// left, with the keys, rather than a beat after them. The first time on an iPhone, before any keyboard has been measured, a usual keyboard's height stands in.
// The browser's own numbers take over as they come; a guess not borne out within a moment (a hardware keyboard: an iPad on
// its keyboard case) is let go, and no more guesses are made until the keys have shown on the glass again, so typing on a
// keyboard case doesn't lift the box for a moment at every tap into a field.
// Each change is told around itself ("parley:kb", detail "before" then "after"), so a sheet can measure where it was and
// where it now goes, and travel between the two on the keyboard's curve (components/parley/ui.tsx, SheetPanel).
// Once the keys are down, the page is put back at the top if the browser left it pushed up. A pinch zoom is left alone. A
// search field is never scrolled into view: it lifts itself to the top as it is tapped (search-fold.tsx), and being scrolled
// as well moved the sheet or page it is in. Nor is a field in a screen that places its own fields above the keys
// (data-no-scroll-into: the photo, video and text update editors): scrolled into view as well, the whole editor was pushed up
// off the top of the screen.
//
// The numbers the rules need (--kb, --vvh, --vvt, and the others in lib/page-vars.ts) are handed straight to the few parts
// that use them, through one rule of their own, and are not passed down (registered, inherits: false). Set on <html> as they
// were, each change made the browser work out the style of every element on the page again before the next frame: on a
// phone that was the stutter at the very start of the keys' rise, and again at each line the message box grew.
export const KEYBOARD_SCRIPT = `(function(){
var d=document.documentElement,pv={},pr=null,pn=${JSON.stringify(PAGE_VARS)};
try{var ps=new CSSStyleSheet();ps.replaceSync(${JSON.stringify(PAGE_VARS_SELECTOR)}+"{}");document.adoptedStyleSheets=document.adoptedStyleSheets.concat([ps]);pr=ps.cssRules[0].style;for(var pi=0;pi<pn.length;pi++)try{CSS.registerProperty({name:pn[pi],syntax:"*",inherits:false})}catch(e){}}catch(e){pr=null}
function pset(k,x){if(x==null){if(!(k in pv))return;delete pv[k];(pr||d.style).removeProperty(k)}else{x=String(x);if(pv[k]===x)return;pv[k]=x;(pr||d.style).setProperty(k,x)}}
window.__pageVar=pset;window.__pageVars=pv;
var v=window.visualViewport;if(!v)return;
var r=0,soon=0,nog=0,moveT=0,mem=0,memR=0,full=window.innerHeight;
try{mem=+localStorage.getItem("parley.kb")||0;memR=+localStorage.getItem("parley.kbr")||0}catch(e){}
var ua=navigator.userAgent,ios=/iP(hone|od|ad)/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
if(ios){var vm=document.querySelector('meta[name="viewport"]');if(vm&&!/maximum-scale/.test(vm.content))vm.content+=", maximum-scale=1"}
var vk=null,nat=null;
function natOn(h){if(!nat){nat={boundingRect:{height:0},addEventListener:function(){}};vk=nat;d.setAttribute("data-kb-overlay","")}nat.boundingRect.height=+h||0}
window.__parleyIme=function(h){natOn(h);a()};
try{if(window.ParleyIme&&window.ParleyIme.height)natOn(window.ParleyIme.height())}catch(e){}
if(!nat&&!ios&&!/; wv\\)/.test(ua)&&navigator.virtualKeyboard&&matchMedia("(pointer: coarse)").matches){try{navigator.virtualKeyboard.overlaysContent=true;vk=navigator.virtualKeyboard;d.setAttribute("data-kb-overlay","")}catch(e){vk=null}}
function keep(k,n){try{localStorage.setItem(k,String(Math.round(n)))}catch(e){}}
function typing(){var f=document.activeElement;return!!f&&(f.tagName==="TEXTAREA"||f.isContentEditable||(f.tagName==="INPUT"&&!/^(button|checkbox|radio|range|color|file|submit|reset|image)$/i.test(f.type)))}
function move(way){d.setAttribute("data-keyboard-move",way);clearTimeout(moveT);moveT=setTimeout(function(){d.removeAttribute("data-keyboard-move")},700)}
function into(){setTimeout(function(){var f=document.activeElement;if(f&&typing()&&f.scrollIntoView&&!f.closest("[data-search-field],[data-no-scroll-into],[data-composer-root]"))try{f.scrollIntoView({block:"nearest",inline:"nearest"})}catch(e){}},vk?320:60)}
function tell(w){try{document.dispatchEvent(new CustomEvent("parley:kb",{detail:w}))}catch(e){}}
function on(h,t){var kb=Math.max(0,Math.round(window.innerHeight-h-t)),nh=Math.round(h)+"px",nt=Math.round(t)+"px",was=d.hasAttribute("data-keyboard");if(was&&pv["--vvh"]===nh&&pv["--vvt"]===nt&&pv["--kb"]===kb+"px")return;tell("before");pset("--vvh",nh);pset("--vvt",nt);pset("--kb",kb+"px");if(!was){move("up");d.setAttribute("data-keyboard","");into()}tell("after")}
function off(){if(d.hasAttribute("data-keyboard")){tell("before");move("down");d.removeAttribute("data-keyboard");pset("--vvh",null);pset("--vvt",null);pset("--kb",null);tell("after")}if(window.scrollY||window.scrollX)setTimeout(function(){if(!typing()&&(window.scrollY||window.scrollX))window.scrollTo(0,0)},80)}
function a(){r=0;var ih=window.innerHeight,t=typing();
if(vk){var kh=Math.round(vk.boundingRect.height);if(kh>80&&t){soon=0;nog=0;on(ih-kh,0);if(Math.abs(kh-mem)>8){mem=kh;keep("parley.kb",kh)}}else if(soon&&t&&Date.now()-soon<900){}else{if(soon){soon=0;nog=1}off()}return}
if(!t||ih>full)full=ih;else if(ih<full-80&&Math.abs(full-ih-memR)>8){memR=full-ih;keep("parley.kbr",memR)}
if(ios&&t&&(window.scrollY||window.scrollX))window.scrollTo(0,0);
var kh=ih-v.height;if(kh>80&&v.scale<1.01&&t){soon=0;nog=0;on(v.height,v.offsetTop);if(Math.abs(kh-mem)>8){mem=kh;keep("parley.kb",kh)}}else if(soon&&t&&Date.now()-soon<900){}else{if(soon){soon=0;nog=1}off()}}
function s(){if(!r)r=requestAnimationFrame(a)}
v.addEventListener("resize",s);v.addEventListener("scroll",s);window.addEventListener("resize",s);if(ios)window.addEventListener("scroll",s,{passive:true});
if(vk)vk.addEventListener("geometrychange",a);
function ty(){if(typing())d.setAttribute("data-typing","");else d.removeAttribute("data-typing")}
function guess(){if(nat&&!d.hasAttribute("data-emoji-kb")&&!d.hasAttribute("data-emoji-swap"))return;var ih=window.innerHeight;if(!nog&&!d.hasAttribute("data-keyboard")&&(vk||ih>full-80)&&v.scale<1.01&&typing()&&matchMedia("(pointer: coarse)").matches){var g=mem>80?mem:memR>80?memR:ios?Math.round(ih*0.4):vk?Math.round(ih*0.38):0;if(g){soon=Date.now();on(ih-g,0);setTimeout(s,950)}}}
document.addEventListener("focusin",function(){ty();guess();s()});
document.addEventListener("click",function(e){var f=document.activeElement,n=e.target,l=f&&f.closest&&f.closest("label");if(f&&n&&typing()&&(n===f||(f.contains&&f.contains(n))||(l&&l.contains(n))))guess()},true);
document.addEventListener("focusout",function(){requestAnimationFrame(function(){if(!typing()&&d.hasAttribute("data-keyboard"))off()});setTimeout(function(){ty();s()},60)});
a()})();`;

// Puts the keys away: the field that has them lets go. For a recording (a voice or video message): the keys would sit over
// the bar that shows it, and there is nothing to type while it runs.
export function putKeysAway(): void {
  if (typeof document === "undefined") return;
  const el = document.activeElement as HTMLElement | null;
  if (el && (el.tagName === "TEXTAREA" || el.tagName === "INPUT" || el.isContentEditable)) el.blur();
}
