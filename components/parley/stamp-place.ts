// Where a message's time stands: at the end of its last line when there is room, down in the corner; and when there isn't, on a
// line of its own drawn close under the words rather than a full line's height away (globals.css, .stamp-inline). Which of the two
// is only known once the words are laid out, so it is looked at then, before anything is drawn: all the times of a chat
// opening are measured together and only then marked, so the page is laid out once, not once a message.
const all = new Set<HTMLElement>();
const due = new Set<HTMLElement>();
let asked = false;

export function settleStamps() {
  if (!due.size) return;
  const marks: [HTMLElement, boolean][] = [];
  const range = document.createRange();
  for (const el of due) {
    const words = el.parentElement;
    if (!el.isConnected || !words || !el.previousSibling) continue;
    range.setStart(words, 0);
    range.setEndBefore(el);
    const lines = range.getClientRects();
    const last = lines[lines.length - 1];
    if (last) marks.push([el, el.getBoundingClientRect().top >= last.bottom - 3]);
  }
  due.clear();
  for (const [el, own] of marks) if (el.hasAttribute("data-own-line") !== own) el.toggleAttribute("data-own-line", own);
}

function ask() {
  if (asked) return;
  asked = true;
  queueMicrotask(() => {
    asked = false;
    settleStamps();
  });
}

export function placeStamp(el: HTMLElement): () => void {
  if (!all.size) window.addEventListener("resize", again);
  all.add(el);
  due.add(el);
  ask();
  return () => {
    all.delete(el);
    due.delete(el);
    if (!all.size) window.removeEventListener("resize", again);
  };
}
function again() {
  for (const el of all) due.add(el);
  ask();
}
