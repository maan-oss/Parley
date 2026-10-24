// A tap on a button that lands before the page has hydrated (the server has drawn the page, the scripts are still
// loading) used to do nothing: React had not attached its handlers yet. On a desktop that window is a few hundred
// milliseconds, and it is exactly when the info sections are rising into place. So the page records those taps, and
// once it hydrates it performs them again, in order. A tap that is more than ten seconds old is dropped: it no longer
// means what the person meant.
//
// Hydration can take a part of the page that was drawn by the server out and draw it again (the route segments are
// activity boundaries, and React re-creates one whose server markup it cannot keep). The control a tap was made on is
// then no longer in the page, so a queued tap remembers where its control sat (the path of child positions from the
// root, its tag and its words) and finds the control drawn in its place. A control that is gone for good is dropped.
//
// Only buttons and button-like controls are queued. Links navigate on their own before hydration, and inputs and labels
// take their tap natively, so neither can be lost. The head script does not run any app code; it only queues.

export type EarlyTap = { el: HTMLElement; at: number; path: number[] | null; tag: string; words: string };

const QUEUE = "__parleyEarlyTaps";
const MAX_AGE_MS = 10_000;

// Runs in <head>, before any app code. Plain ES5 so that it runs in every browser that can load the page.
export const EARLY_TAP_SCRIPT = `(function(){try{
var q=window.${QUEUE}=[];
var SEL="button,[role=button],[role=tab],[role=switch],[role=menuitem],[role=option]";
var P=function(el){var p=[];for(var n=el;n.parentElement;n=n.parentElement){p.unshift(Array.prototype.indexOf.call(n.parentElement.children,n));}return p;};
var W=function(el){return (el.textContent||"").replace(/[0-9]+/g,"").trim();};
document.addEventListener("click",function(e){
if(document.documentElement.dataset.hydrated==="true")return;
var t=e.target;if(!t||!t.closest)return;
var c=t.closest(SEL);
if(!c||c.disabled||c.getAttribute("aria-disabled")==="true")return;
e.preventDefault();
q.push({el:c,at:Date.now(),path:P(c),tag:c.tagName,words:W(c)});
},true);
}catch(e){}})();`;

// React keeps a control's handlers on its DOM node once that node has hydrated. Part of a page can still be waiting to
// hydrate after the page's root has (a part that streams in, behind a Suspense boundary), and a control there has no
// handlers yet. So a queued tap waits until its control has them.
function hydrated(el: HTMLElement): boolean {
  return Object.keys(el).some((key) => key.startsWith("__reactProps$"));
}

// The control a queued tap was made on, or the control drawn in its place when hydration re-created it. The same tag and
// the same words, at the same place in the page: a count in the words may change as the page's data loads, so digits are
// left out of the comparison.
function controlOf(tap: EarlyTap): HTMLElement | null {
  if (tap.el.isConnected) return tap.el;
  if (!tap.path) return null;
  let node: Element | null = document.documentElement;
  for (const i of tap.path) node = node?.children[i] ?? null;
  if (!node || node.tagName !== tap.tag) return null;
  if ((node.textContent ?? "").replace(/[0-9]+/g, "").trim() !== tap.words) return null;
  return node as HTMLElement;
}

// Called once, by the page's hydration marker. Performs the queued taps in order, each once its control is hydrated.
export function replayEarlyTaps(): void {
  const w = window as unknown as Record<string, unknown>;
  const queue = w[QUEUE] as EarlyTap[] | undefined;
  if (!Array.isArray(queue) || queue.length === 0) return;
  const pending = queue.splice(0);
  const step = () => {
    const now = Date.now();
    for (let i = 0; i < pending.length; ) {
      const tap = pending[i];
      const el = now - tap.at > MAX_AGE_MS ? null : controlOf(tap);
      if (!el || (el as HTMLButtonElement).disabled) {
        pending.splice(i, 1);
      } else if (hydrated(el)) {
        pending.splice(i, 1);
        el.click();
      } else {
        tap.el = el;
        i += 1;
      }
    }
    if (pending.length > 0) requestAnimationFrame(step);
  };
  step();
}
