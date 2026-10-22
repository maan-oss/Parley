import type { Measurement } from "./renderer";

// Center me: which part of the picture to show so the person stays centred and nicely sized, as FaceTime's Center Stage
// does. It works from the person mask's coarse grid (renderer.ts' Measurement), so it needs no face model.
//
// - Where: the top of the person's head, and the middle of them across, taken over the head and shoulders.
// - How big: the head's width says how far away they are. The view is sized so the head is about a third of the
//   frame's height across; someone near the camera gets the whole frame, someone across the room is zoomed in on (up
//   to 1.8 times). With more than one person, the view widens to keep them all in.
// - Calm: a new target is only taken when it differs clearly from the current one (the mask flickers by a cell or so),
//   and the view moves to it on a critically damped spring, about a second from start to rest, so it glides and never
//   overshoots or jitters.

export type View = readonly [number, number, number, number];
export const FULL: View = [0, 0, 1, 1];

// The most the view zooms in (the share of the frame it may shrink to).
const SMALLEST = 0.55;
// The head's width (with hair) as a share of the view's height, when framed: a person sitting at a desk an arm's length
// from the camera.
const HEAD_SHARE = 0.3;
// Where the top of the head sits, as a share of the view's height from its top.
const HEADROOM = 0.12;
// The spring's speed (radians per second): about a second to settle.
const SPEED = 3.2;

export class Framer {
  private view: [number, number, number, number] = [0, 0, 1, 1];
  private speed = [0, 0, 0];
  private target: View = FULL;
  private lastReading: Measurement | null = null;

  // Moves the view on by dt seconds toward where it should be, given the latest grid reading (null: none yet), whether
  // Center me is on and the frame's width over its height. Returns the view, or null once it is back to the whole frame
  // and resting there.
  step(reading: Measurement | null, on: boolean, dt: number, aspect: number): View | null {
    if (!on) {
      this.target = FULL;
      this.lastReading = null;
    } else if (reading && reading !== this.lastReading) {
      this.lastReading = reading;
      const next = aim(reading, aspect);
      if (next && this.differs(next)) this.target = next;
      if (!next && reading.personShare < 0.005) this.target = FULL;
    }
    // x, y and size follow critically damped springs (size first; the corner follows from the centre).
    const [tx, ty, ts] = [this.target[0] + this.target[2] / 2, this.target[1] + this.target[3] / 2, this.target[2]];
    const now = [this.view[0] + this.view[2] / 2, this.view[1] + this.view[3] / 2, this.view[2]];
    const goal = [tx, ty, ts];
    const steps = Math.max(1, Math.ceil(dt / 0.02));
    const h = dt / steps;
    for (let s = 0; s < steps; s++) {
      for (let i = 0; i < 3; i++) {
        const a = SPEED * SPEED * (goal[i] - now[i]) - 2 * SPEED * this.speed[i];
        this.speed[i] += a * h;
        now[i] += this.speed[i] * h;
      }
    }
    const size = Math.min(1, Math.max(SMALLEST, now[2]));
    const x = Math.min(1 - size, Math.max(0, now[0] - size / 2));
    const y = Math.min(1 - size, Math.max(0, now[1] - size / 2));
    this.view = [x, y, size, size];
    const resting = Math.abs(this.speed[0]) + Math.abs(this.speed[1]) + Math.abs(this.speed[2]) < 1e-3;
    if (!on && size > 0.999 && resting) {
      this.view = [0, 0, 1, 1];
      return null;
    }
    return this.view;
  }

  reset(): void {
    this.view = [0, 0, 1, 1];
    this.speed = [0, 0, 0];
    this.target = FULL;
    this.lastReading = null;
  }

  // Whether a new target is far enough from the current one to move for: 4% of the frame sideways or up and down, or
  // 7% in size.
  private differs(next: View): boolean {
    const t = this.target;
    const dx = Math.abs(next[0] + next[2] / 2 - (t[0] + t[2] / 2));
    const dy = Math.abs(next[1] + next[3] / 2 - (t[1] + t[3] / 2));
    const ds = Math.abs(next[2] - t[2]) / t[2];
    return dx > 0.04 || dy > 0.04 || ds > 0.07;
  }
}

// The view that frames the person in a grid reading, or null if there's no one to frame.
function aim(m: Measurement, aspect: number): View | null {
  const { cols, rows, person } = m;
  const at = (c: number, r: number) => person[r * cols + c];
  // The top of the head: the first row with a clear part of the person in it, placed within the cell by how much of
  // the row's fullest cell is person.
  let top = -1;
  for (let r = 0; r < rows && top < 0; r++) {
    let most = 0;
    for (let c = 0; c < cols; c++) most = Math.max(most, at(c, r));
    if (most > 0.35) top = r + (1 - most);
  }
  if (top < 0) return null;
  const topShare = top / rows;
  // Across: the middle of everything person in the head-and-shoulders band (the top 30% of the frame below the head),
  // and its outer edges.
  const bandEnd = Math.min(rows, Math.ceil(top + rows * 0.3));
  let weight = 0;
  let sumX = 0;
  let left = cols;
  let right = -1;
  for (let r = Math.floor(top); r < bandEnd; r++) {
    for (let c = 0; c < cols; c++) {
      const v = at(c, r);
      if (v <= 0.02) continue;
      weight += v;
      sumX += v * (c + 0.5);
      if (v > 0.35) {
        left = Math.min(left, c);
        right = Math.max(right, c + 1);
      }
    }
  }
  if (weight < 0.5 || right < 0) return null;
  const centreX = sumX / weight / cols;
  // The head's width: the widest the person is in the rows just under the top of the head (about a seventh of the
  // frame), counted as the row's total coverage so a head a few cells wide is still measured to a fraction of a cell.
  let head = 0;
  for (let r = Math.floor(top); r < Math.min(rows, Math.ceil(top + rows * 0.15)); r++) {
    let across = 0;
    for (let c = 0; c < cols; c++) across += at(c, r);
    head = Math.max(head, across);
  }
  // As a share of the frame's height: the grid has cols cells across the width, whatever the frame's shape.
  const headShare = (head / cols) * aspect;
  let size = Math.min(1, Math.max(SMALLEST, headShare / HEAD_SHARE));
  // Everyone in the band fits across, with a little room either side. When that is what sets the size (more than one
  // person), the view is centred on all of them rather than on where most of the person is, so no one is at the edge.
  const span = (right - left) / cols + 0.08;
  let middle = centreX;
  if (span > size) {
    size = Math.min(1, span);
    middle = (left + right) / 2 / cols;
  }
  const y = topShare - HEADROOM * size;
  return [middle - size / 2, y, size, size];
}
