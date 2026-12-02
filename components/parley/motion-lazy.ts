import type { MotionValue, Transition } from "motion/react";

// The motion engine (motion-features.ts) arrives after the first render. Loading it goes through here, so the springs
// after a drag can use it without each screen carrying its own copy.
type Engine = typeof import("./motion-features");
let engine: Engine | null = null;

export const loadMotionFeatures = () =>
  import("./motion-features").then((m) => {
    engine = m;
    return m.default;
  });

// Springs a value to `to`, such as a swiped row or bubble going back into place. Before the engine has loaded nothing
// can have been dragged, so the value just goes there.
export function springTo(value: MotionValue<number>, to: number, transition: Transition) {
  if (engine) {
    void engine.animate(value, to, transition);
    return;
  }
  value.set(to);
}

// The same, giving back the running animation (to stop it, or to wait for it to settle), such as a sheet gliding to its
// new height. Before the engine has loaded the value just goes there, and there is no animation: null.
export function glideTo(value: MotionValue<number>, to: number, transition: Transition) {
  if (engine) return engine.animate(value, to, transition);
  value.set(to);
  return null;
}
