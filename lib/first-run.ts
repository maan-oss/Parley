// Set once a browser has seen the first run's opening (components/parley/first-run.tsx), so it plays once. Read on the server
// too (app/welcome/page.tsx), so the page is drawn the right way from its first frame.
export const HELLO_COOKIE = "parley-hello";

// The element the first run's mark lands on in Chats carries this attribute (components/parley/first-run.tsx): "mark" when it
// is the same picture, so the travelling mark becomes it, or "art" when it is another picture in the same place.
export const HANDOFF_TARGET = "data-first-run-target";

// The mark carried across a full page load (the new account's first page, /setup, is loaded afresh). The page being left
// writes where its mark is and the mark's own picture; CARRY_SCRIPT, in the next page's head, puts the canvas and that mark
// back before anything is drawn, so the two pages are one picture; the hand-off then takes the mark to its place
// (components/parley/first-run.tsx).
export const CARRY_KEY = "parley-carry";
export const CARRY_ID = "parley-carry";
const CARRY_FRESH_MS = 10_000;
export type Carry = { x: number; y: number; w: number; h: number; to: string; at: number; svg: string };
export const CARRY_SCRIPT = `(function(){try{var r=JSON.parse(sessionStorage.getItem(${JSON.stringify(CARRY_KEY)})||"null");if(!r||!(Date.now()-r.at<${CARRY_FRESH_MS})||location.pathname.indexOf(r.to)!==0)return;var d=document.documentElement,e=document.createElement("div");e.id=${JSON.stringify(CARRY_ID)};e.setAttribute("aria-hidden","true");e.style.cssText="position:fixed;z-index:91;pointer-events:none;left:"+r.x+"px;top:"+r.y+"px;width:"+r.w+"px;height:"+r.h+"px";e.innerHTML=String(r.svg);d.setAttribute("data-carry","");d.appendChild(e)}catch(e){}})();`;
