// How liquid glass moves: springs solved exactly for each step, a knob lifting into a lens, and the lens stretching as it goes.
// Ported, with its numbers, from @moerat/liquid-glass (MIT, unzoid): core/spring.ts, core/rubber-band.ts, motion/lift.ts,
// motion/deform.ts. The Android app has the same in GlassMotion.kt. Distances in px, times in seconds.

export class Spring {
  velocity = 0;
  target: number;
  active = false;
  private response = 0.4;
  private damping = 1;
  constructor(public value = 0) {
    this.target = value;
  }
  to(target: number, response: number, damping: number, velocity = this.velocity) {
    this.target = target;
    this.response = response;
    this.damping = damping;
    this.velocity = velocity;
    this.active = true;
  }
  set(v: number) {
    this.value = this.target = v;
    this.velocity = 0;
    this.active = false;
  }
  step(dt: number): boolean {
    if (!this.active || dt <= 0) return this.active;
    const x0 = this.value - this.target;
    const v0 = this.velocity;
    const om = (2 * Math.PI) / this.response;
    const z = this.damping;
    let x: number;
    let v: number;
    if (z < 1) {
      const zw = z * om;
      const wd = om * Math.sqrt(1 - z * z);
      const e = Math.exp(-zw * dt);
      const b = (v0 + zw * x0) / wd;
      const c = Math.cos(wd * dt);
      const s = Math.sin(wd * dt);
      x = e * (x0 * c + b * s);
      v = e * ((b * wd - zw * x0) * c - (x0 * wd + zw * b) * s);
    } else {
      const b = v0 + om * x0;
      const e = Math.exp(-om * dt);
      const d = x0 + b * dt;
      x = d * e;
      v = (b - om * d) * e;
    }
    if (Math.abs(x) < 1e-4 && Math.abs(v) < 1e-3) this.set(this.target);
    else {
      this.value = this.target + x;
      this.velocity = v;
    }
    return this.active;
  }
}

export const rubberBand = (d: number, limit: number, resistance = 0.55) => (d === 0 ? 0 : Math.sign(d) * (1 - 1 / ((Math.abs(d) * resistance) / limit + 1)) * limit);
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

// A knob lifting into a lens: its size may overshoot, how much it is glass doesn't. Raised for 220 ms at least.
export class LensLift {
  private size = new Spring();
  private material = new Spring();
  private clock = 0;
  private raisedAt = 0;
  private lowerAt = -1;
  private aim(s: Spring, target: number, r: number, d: number, impulse: number) {
    s.to(target, r, d, s.velocity + (target - s.target) * ((2 * Math.PI) / r) ** 2 * impulse);
  }
  get raised() {
    return this.size.target === 1;
  }
  get expansion() {
    return this.size.value;
  }
  get progress() {
    return clamp(this.material.value, 0, 1);
  }
  get moving() {
    return this.lowerAt >= 0 || this.size.active || this.material.active;
  }
  press() {
    this.lowerAt = -1;
    this.raisedAt = this.clock;
    if (this.raised) return;
    this.aim(this.size, 1, 0.27, 0.625, 0.032);
    this.aim(this.material, 1, 0.27, 0.625, 0.032);
  }
  release() {
    if (this.raised) this.lowerAt = Math.max(this.clock, this.raisedAt + 0.22);
  }
  step(dt: number) {
    let left = dt;
    if (this.lowerAt >= 0 && this.clock + dt >= this.lowerAt) {
      const first = Math.max(0, this.lowerAt - this.clock);
      this.size.step(first);
      this.material.step(first);
      this.clock += first;
      left -= first;
      this.lowerAt = -1;
      this.aim(this.size, 0, 0.5, 0.7, 0.016);
      this.aim(this.material, 0, 0.4, 1, 0);
    }
    this.size.step(left);
    this.material.step(left);
    this.clock += left;
  }
}

// A lens stretching along its way and thinning across, by how fast it speeds up.
export class LensFlex {
  private width = new Spring(1);
  private height = new Spring(1);
  private drift = new Spring();
  private position: number | null = null;
  private velocity = 0;
  private acceleration = 0;
  private sampled = false;
  private elapsed = 0;
  get sx() {
    return this.width.value;
  }
  get sy() {
    return this.height.value;
  }
  get offset() {
    return this.drift.value * this.width.value;
  }
  get moving() {
    return this.width.active || this.height.active || this.drift.active;
  }
  reset() {
    this.position = null;
    this.sampled = false;
    this.velocity = this.acceleration = this.elapsed = 0;
    this.width.set(1);
    this.height.set(1);
    this.drift.set(0);
  }
  step(dt: number, x: number, w: number, h: number) {
    this.elapsed += dt;
    const drawn = x + this.drift.value * this.width.value;
    if (this.position === null || this.elapsed > 0.05) {
      this.sampled = false;
      this.position = drawn;
      this.velocity = this.acceleration = this.elapsed = 0;
    } else if (this.elapsed >= 0.4 / 120) {
      const next = this.position + 0.3 * (drawn - this.position);
      const k = this.sampled ? 0.3 : 1;
      const speed = this.velocity + k * ((next - this.position) / this.elapsed - this.velocity);
      this.acceleration += k * ((Math.abs(speed) - Math.abs(this.velocity)) / this.elapsed - this.acceleration);
      this.velocity = speed;
      this.position = next;
      this.sampled = true;
      this.elapsed = 0;
    }
    this.width.step(dt);
    this.height.step(dt);
    this.drift.step(dt);
    const t = clamp((Math.min(w, h) - 37) / 33, 0, 1);
    const movement = 10 + 90 * t;
    const low = 0.9 - 0.15 * t;
    const high = 1.1 + 0.05 * t;
    const a = Math.abs(this.acceleration) < 0.001 ? 0 : this.acceleration / (2000 + 500 * t);
    const maxX = Math.min(high, 1 + movement / w);
    const minY = Math.max(low, 1 - movement / h);
    const soft = (v: number, lo: number, hi: number) => {
      const edge = clamp(v, lo, hi);
      const tail = (hi - lo) / 3;
      return tail > 0 ? edge + tail * Math.tanh((0.55 * (v - edge)) / tail) : edge;
    };
    const tx = soft(1 + a * (maxX - 1), Math.max(low, 1 - movement / w), maxX);
    const ty = soft(1 + a * (minY - 1), minY, Math.min(high, 1 + movement / h));
    const td = (((1 - tx) * w) / 2) * (this.velocity < -0.001 ? -1 : 1);
    const r = 0.444 + 0.056 * t;
    const d = 0.56 + 0.34 * t;
    if (this.width.target !== tx || this.width.active) this.width.to(tx, r, d);
    if (this.height.target !== ty || this.height.active) this.height.to(ty, r, d);
    if (this.drift.target !== td || this.drift.active) this.drift.to(td, r, d);
  }
}

// Runs `step` on every frame while it says it is still moving.
export function runner(step: (dt: number) => boolean): { wake: () => void; stop: () => void } {
  let raf = 0;
  let last = 0;
  const frame = (now: number) => {
    // A frame that took long moves things on by two frames at most: more, and a quick movement was over before it had been seen.
    const dt = last ? Math.min(0.034, (now - last) / 1000) : 1 / 120;
    last = now;
    if (step(dt)) raf = requestAnimationFrame(frame);
    else raf = 0;
  };
  return {
    wake: () => {
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    },
    stop: () => {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}
