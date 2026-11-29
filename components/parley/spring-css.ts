// A spring as a CSS easing, for animations run straight on the page (element.animate): the same springs as the rest of
// the app (motion.ts), so a panel grown by hand moves exactly like one moved by motion. visualDuration and bounce mean
// what they mean there: how long it looks to take, and how much it gives as it lands. The curve is the spring sampled
// sixty times a second into linear(), and the duration runs until it has come to rest.

const made = new Map<string, { easing: string; duration: number }>();

export function springCss(visualDuration: number, bounce = 0): { easing: string; duration: number } {
  const key = `${visualDuration}:${bounce}`;
  const hit = made.get(key);
  if (hit) return hit;
  // motion's own reading of visualDuration and bounce (a spring of mass 1).
  const root = (2 * Math.PI) / (visualDuration * 1.2);
  const stiffness = root * root;
  const damping = 2 * Math.min(1, Math.max(0.05, 1 - bounce)) * Math.sqrt(stiffness);
  const dt = 1 / 600;
  const points = [0];
  let x = 0;
  let v = 0;
  let t = 0;
  let next = 1 / 60;
  while (t < 3) {
    v += (-stiffness * (x - 1) - damping * v) * dt;
    x += v * dt;
    t += dt;
    if (t >= next) {
      points.push(x);
      next += 1 / 60;
      if (Math.abs(1 - x) < 0.002 && Math.abs(v) < 0.05) break;
    }
  }
  points[points.length - 1] = 1;
  const out = { easing: `linear(${points.map((p) => Number(p.toFixed(4))).join(", ")})`, duration: Math.round(t * 1000) };
  made.set(key, out);
  return out;
}

// The same spring, started already moving: `velocity` is how fast the thing was going when the finger let go, as a share of
// the whole way per second (pixels a second over the pixels to go). This is how an iPhone hands a gesture over to its
// animation: the spring picks up at the finger's own speed, so a flick carries on and settles rather than stopping dead and
// setting off again. The curve may run past 1 on the way (overshoot) and come back.
export function springFrom(visualDuration: number, bounce: number, velocity: number): { easing: string; duration: number } {
  if (!Number.isFinite(velocity) || Math.abs(velocity) < 0.05) return springCss(visualDuration, bounce);
  const root = (2 * Math.PI) / (visualDuration * 1.2);
  const stiffness = root * root;
  const damping = 2 * Math.min(1, Math.max(0.05, 1 - bounce)) * Math.sqrt(stiffness);
  const dt = 1 / 600;
  const points = [0];
  let x = 0;
  let v = Math.max(-40, Math.min(40, velocity));
  let t = 0;
  let next = 1 / 60;
  while (t < 3) {
    v += (-stiffness * (x - 1) - damping * v) * dt;
    x += v * dt;
    t += dt;
    if (t >= next) {
      points.push(x);
      next += 1 / 60;
      if (Math.abs(1 - x) < 0.002 && Math.abs(v) < 0.05) break;
    }
  }
  points[points.length - 1] = 1;
  return { easing: `linear(${points.map((p) => Number(p.toFixed(4))).join(", ")})`, duration: Math.round(t * 1000) };
}

// Whether movement is turned down, by the system or in Parley's own settings.
export function motionReduced(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.reduceMotion === "true";
}
