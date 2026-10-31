// After a long press has opened something under the finger (a message's menu), the finger lifting can still end in a
// click: the browser counts a hold shorter than its own long-press time as a tap, and the click lands on whatever now
// sits under the finger, such as a row of the menu that just opened. This drops that one click. If no click comes, the
// guard goes a moment after the finger lifts, so the next real tap is never lost.
export function swallowNextClick() {
  const swallow = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    done();
  };
  let timer = 0;
  const lifted = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(done, 350);
  };
  function done() {
    window.clearTimeout(timer);
    window.removeEventListener("click", swallow, true);
    window.removeEventListener("pointerup", lifted, true);
    window.removeEventListener("pointercancel", lifted, true);
  }
  window.addEventListener("click", swallow, true);
  window.addEventListener("pointerup", lifted, true);
  window.addEventListener("pointercancel", lifted, true);
  // Never left waiting: a finger held for a very long time still lets the next tap through.
  timer = window.setTimeout(done, 10_000);
}
