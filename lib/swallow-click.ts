// After a long press has opened something under the finger (a message's menu), the finger lifting can still end in a
// click: the browser counts a hold shorter than its own long-press time as a tap, and the click lands on whatever now
// sits under the finger, such as a row of the menu that just opened. This drops that one click. If no click comes, the
// guard goes a moment after the finger lifts, so the next real tap is never lost. Called as the finger lifts (a tap
// that opened a menu), that moment starts at once.
export function swallowNextClick(lifted = false) {
  const swallow = (e: Event) => {
    e.preventDefault();
    e.stopPropagation();
    done();
  };
  let timer = 0;
  const lift = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(done, 350);
  };
  function done() {
    window.clearTimeout(timer);
    window.removeEventListener("click", swallow, true);
    window.removeEventListener("pointerup", lift, true);
    window.removeEventListener("pointercancel", lift, true);
  }
  window.addEventListener("click", swallow, true);
  if (lifted) {
    timer = window.setTimeout(done, 350);
    return;
  }
  window.addEventListener("pointerup", lift, true);
  window.addEventListener("pointercancel", lift, true);
  // Never left waiting: a finger held for a very long time still lets the next tap through.
  timer = window.setTimeout(done, 10_000);
}
