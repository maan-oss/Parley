import { FRAME_SHADERS, LIGHT_LAYERS } from "./ar-shaders";
import { effectNeedsFace, type EffectId } from "./catalogue";
import type { FacePose, Vec3 } from "./face-tracks";
import { Sheet, SpriteBatch, WHITE, type Rgb, type SpriteRect } from "./sprites";
import { ART, type ArtName } from "./stickers";

// The ten AR effects: what each draws, where, and how it moves.
//
// Things on the face are placed in the face's own coordinates (face-tracks.ts: x to the person's left, y down, z away
// from the camera, in eye spacings from the point between the eyes), so they follow the head's position, size, tilt
// and turn. Each is a flat picture laid in 3D and seen straight on (the camera's perspective over the width of a head
// is small enough to leave out): ears turn edge-on as the head turns, the arm of the sunglasses shows on the near side.
// Things that float (hearts around the head, notes, bubbles, confetti) stand upright on the screen. Particles are
// worked out from the time alone, so they need no bookkeeping and never pile up; the few things that swing (the
// puppy's ears, the karaoke spotlight) keep a little state per face.
//
// Each frame an effect fills a SpriteBatch; the renderer draws the effect's frame shader (if it has one) and then the
// batch, on top of the picture with the background done and before the filter.

export interface ArView {
  width: number;
  height: number;
  // Seconds since the effects started, and since the last frame (at most a tenth of a second).
  time: number;
  dt: number;
  faces: readonly FacePose[];
}

// What the renderer needs for one frame of an effect.
export interface ArFrame {
  // Names the effect's shader programs.
  key: string;
  // The whole-frame shader, and the light layer it reads (drawn at a quarter size first); null for none.
  frame: string | null;
  layer: string | null;
  // The spotlight for the frame shader: centre x, y and radius in pixels, and strength 0 to 1.
  focus: readonly [number, number, number, number];
  sheet: Sheet;
  batch: SpriteBatch;
  // How bright the room is, to dim what is laid over the picture to match (1 in a well-lit room).
  light: number;
}

interface Scene {
  draw(batch: SpriteBatch, view: ArView): void;
  focus?(view: ArView): readonly [number, number, number, number];
}

interface Definition {
  art: readonly ArtName[];
  frame?: string;
  layer?: string;
  create(sheet: Sheet): Scene;
}

const NO_FOCUS = [0, 0, 1, 0] as const;

// ---- Placing things on a face ------------------------------------------------------------------------------------

// Output pixels of a point given in a face's own coordinates.
function project(f: FacePose, p: Vec3): [number, number] {
  const u = f.unit;
  return [f.x + u * (p[0] * f.right[0] + p[1] * f.down[0] + p[2] * f.back[0]), f.y + u * (p[0] * f.right[1] + p[1] * f.down[1] + p[2] * f.back[1])];
}

interface Placement {
  // Which point of the picture sits at the given spot: 0 to 1 across and down it (default its middle).
  anchor?: readonly [number, number];
  // Turned within the face's plane, clockwise as seen from the camera (radians).
  spin?: number;
  // Tipped back around the picture's own horizontal line, its top going away from the camera (radians).
  lean?: number;
  flip?: boolean;
  opacity?: number;
  additive?: number;
  tint?: Rgb;
}

// The corners of a picture lying on the face, in face coordinates: top-left, top-right, bottom-right, bottom-left of
// the picture as drawn (after any flip).
function corners(at: Vec3, width: number, height: number, o: Placement): [Vec3, Vec3, Vec3, Vec3] {
  const s = o.spin ?? 0;
  const l = o.lean ?? 0;
  const across: Vec3 = [Math.cos(s), Math.sin(s), 0];
  const down: Vec3 = [-Math.sin(s) * Math.cos(l), Math.cos(s) * Math.cos(l), -Math.sin(l)];
  const [ax0, ay] = o.anchor ?? [0.5, 0.5];
  // Mirrored, the anchor's point of the picture is as far from the right edge as it was from the left.
  const ax = o.flip ? 1 - ax0 : ax0;
  const at2 = (fx: number, fy: number): Vec3 => {
    const a = (fx - ax) * width;
    const b = (fy - ay) * height;
    return [at[0] + a * across[0] + b * down[0], at[1] + a * across[1] + b * down[1], at[2] + a * across[2] + b * down[2]];
  };
  const tl = at2(0, 0);
  const tr = at2(1, 0);
  const br = at2(1, 1);
  const bl = at2(0, 1);
  return o.flip ? [tr, tl, bl, br] : [tl, tr, br, bl];
}

// Lays a picture on the face, width by height eye spacings, its anchor point at `at`.
function onFace(batch: SpriteBatch, f: FacePose, r: SpriteRect, at: Vec3, width: number, height: number, o: Placement = {}): void {
  const [a, b, c, d] = corners(at, width, height, o).map((p) => project(f, p));
  batch.quad(r, a[0], a[1], b[0], b[1], c[0], c[1], d[0], d[1], (o.opacity ?? 1) * f.presence, o.additive ?? 0, o.tint ?? WHITE);
}

// A point of a picture placed as onFace() would place it (fx, fy: 0 to 1 across and down the picture), in face
// coordinates. For putting a sparkle on a crown's point, say.
function pointOn(at: Vec3, width: number, height: number, o: Placement, fx: number, fy: number): Vec3 {
  const [tl, tr, , bl] = corners(at, width, height, { ...o, flip: false });
  return [tl[0] + (tr[0] - tl[0]) * fx + (bl[0] - tl[0]) * fy, tl[1] + (tr[1] - tl[1]) * fx + (bl[1] - tl[1]) * fy, tl[2] + (tr[2] - tl[2]) * fx + (bl[2] - tl[2]) * fy];
}

// A damped spring, for things that swing.
class Spring {
  value = 0;
  speed = 0;

  step(target: number, dt: number, stiffness: number, damping: number): number {
    // In small steps, so a slow frame doesn't throw it.
    const steps = Math.max(1, Math.ceil(dt / 0.012));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      this.speed += (stiffness * (target - this.value) - damping * this.speed) * h;
      this.value += this.speed * h;
    }
    return this.value;
  }
}

// Per-face state, dropped once the face is gone.
class PerFace<T> {
  private states = new Map<number, T>();

  constructor(private readonly make: () => T) {}

  get(id: number): T {
    let s = this.states.get(id);
    if (!s) {
      s = this.make();
      this.states.set(id, s);
    }
    return s;
  }

  keep(faces: readonly FacePose[]): void {
    for (const id of this.states.keys()) if (!faces.some((f) => f.id === id)) this.states.delete(id);
  }
}

// ---- Small helpers for particles ---------------------------------------------------------------------------------

// A fixed pseudo-random number from 0 to 1 for particle i (and a salt, for a second, independent one).
function rand(i: number, salt = 0): number {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function fract(x: number): number {
  return x - Math.floor(x);
}

function clamp(x: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, x));
}

function smoothstep(a: number, b: number, x: number): number {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

// Particles and lights are sized by the picture's shorter side, so they look the same whichever way the phone is held.
function shorterSide(view: ArView): number {
  return Math.min(view.width, view.height);
}

// The face the effect centres on when it can only follow one: the biggest that is fully there.
function mainFace(faces: readonly FacePose[]): FacePose | null {
  let best: FacePose | null = null;
  for (const f of faces) if (!best || f.unit * f.presence > best.unit * best.presence) best = f;
  return best;
}

const SIDES = [0, 1] as const;
// Which way is outward for each side's features: the first of a pair is on the negative-x side.
const OUT = [-1, 1] as const;

// ---- The effects -------------------------------------------------------------------------------------------------

// Floppy brown ears hanging from the top of the head, a shiny black nose, and a tongue when the mouth opens. The ears
// are on a spring: they hang toward the floor as the head tips and trail behind when it moves.
const puppy: Definition = {
  art: ["puppyEar", "dogNose", "tongue"],
  create(sheet) {
    const ear = sheet.rect("puppyEar");
    const nose = sheet.rect("dogNose");
    const tongue = sheet.rect("tongue");
    const swings = new PerFace(() => new Spring());
    return {
      draw(batch, view) {
        swings.keep(view.faces);
        for (const f of view.faces) {
          const target = clamp(-0.55 * f.roll + 0.07 * f.vx, -0.7, 0.7);
          const swing = swings.get(f.id).step(target, view.dt, 60, 5.5);
          // The face mesh stops at the upper forehead (about one eye spacing above the eyes); the top of the head is
          // most of another above that. The ears hang from its sides.
          const top = f.features.foreheadTop;
          for (const side of SIDES) {
            const s = OUT[side];
            const temple = f.features.temples[side];
            onFace(batch, f, ear, [temple[0] * 0.86, top[1] - 0.86, temple[2] + 0.2], 1.15, 1.15 / ear.aspect, {
              anchor: [0.53, 0.05],
              spin: -s * 0.48 + swing,
              flip: side === 1,
            });
          }
          const open = smoothstep(0.25, 0.75, f.mouthOpen);
          if (open > 0.01) {
            const lip = f.features.lowerLip;
            onFace(batch, f, tongue, [lip[0], lip[1] - 0.1, lip[2] - 0.04], 0.5 * (0.8 + 0.2 * open), 0.72 * open, {
              anchor: [0.5, 0.04],
              opacity: Math.min(1, open * 3),
            });
          }
          const n = f.features.noseTip;
          onFace(batch, f, nose, [n[0], n[1] - 0.05, n[2] - 0.06], 0.66, 0.56);
        }
      },
    };
  },
};

// Pointed ginger tabby ears, a little pink nose and whiskers.
const cat: Definition = {
  art: ["catEar", "catNose", "whiskers"],
  create(sheet) {
    const ear = sheet.rect("catEar");
    const nose = sheet.rect("catNose");
    const whiskers = sheet.rect("whiskers");
    return {
      draw(batch, view) {
        for (const f of view.faces) {
          const top = f.features.foreheadTop;
          for (const side of SIDES) {
            const s = OUT[side];
            const temple = f.features.temples[side];
            onFace(batch, f, ear, [temple[0] * 0.78, top[1] - 0.55, temple[2]], 1.0, 1.0 / ear.aspect, {
              anchor: [0.5, 0.9],
              spin: s * 0.3,
              lean: 0.2,
              flip: side === 1,
            });
          }
          const n = f.features.noseTip;
          for (const side of SIDES) {
            const s = OUT[side];
            onFace(batch, f, whiskers, [n[0] + s * 0.36, n[1] + 0.17, n[2] + 0.3], 1.2, 1.2 / whiskers.aspect, {
              anchor: [0.93, 0.5],
              spin: s * 0.06,
              flip: side === 1,
            });
          }
          onFace(batch, f, nose, [n[0], n[1] - 0.03, n[2] - 0.04], 0.34, 0.29);
        }
      },
    };
  },
};

// Dark sunglasses over the eyes, the arm on the near side showing as the head turns, and a twinkle off one lens now
// and then.
const sunglasses: Definition = {
  art: ["sunglasses", "sunglassesArm", "sparkle"],
  create(sheet) {
    const front = sheet.rect("sunglasses");
    const arm = sheet.rect("sunglassesArm");
    const sparkle = sheet.rect("sparkle");
    return {
      draw(batch, view) {
        for (const f of view.faces) {
          // Only the arm on the side turned toward the camera; the other is behind the head.
          for (const side of SIDES) {
            const s = OUT[side];
            const showing = smoothstep(0.04, 0.22, -s * f.right[2]);
            if (showing <= 0) continue;
            // From the hinge at the frame's outer corner back along the side of the head to the ear.
            const side3d: Vec3[] = [
              [s * 1.0, -0.12, -0.18],
              [s * 1.1, -0.06, 1.7],
              [s * 1.1, 0.03, 1.7],
              [s * 1.0, 0.0, -0.18],
            ];
            const pts = side3d.map((p) => project(f, p));
            batch.quad(arm, pts[0][0], pts[0][1], pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1], showing * f.presence);
          }
          onFace(batch, f, front, [0, 0.05, -0.2], 2.2, 2.2 / front.aspect, { anchor: [0.5, 0.47] });
          const phase = fract(view.time / 3.4 + f.id * 0.3) * 3.4;
          if (phase < 0.6) {
            const k = Math.sin((phase / 0.6) * Math.PI);
            const [x, y] = project(f, [-0.78, -0.16, -0.3]);
            const size = 0.55 * f.unit * k;
            batch.upright(sparkle, x, y, size, size, phase * 1.2, f.presence, 1);
          }
        }
      },
    };
  },
};

// A gold crown with jewels sitting on the head, twinkles running over its points.
const crown: Definition = {
  art: ["crown", "sparkle"],
  create(sheet) {
    const art = sheet.rect("crown");
    const sparkle = sheet.rect("sparkle");
    // Where the five points' tips are in the picture (0 to 1).
    const tips = [
      [0.1, 0.33],
      [0.3, 0.22],
      [0.5, 0.09],
      [0.7, 0.22],
      [0.9, 0.33],
    ] as const;
    return {
      draw(batch, view) {
        for (const f of view.faces) {
          const top = f.features.foreheadTop;
          const at: Vec3 = [0, top[1] - 0.5, top[2] + 0.45];
          const place: Placement = { anchor: [0.5, 0.9], lean: 0.3 };
          onFace(batch, f, art, at, 1.9, 1.5, place);
          tips.forEach(([fx, fy], i) => {
            const k = Math.max(0, Math.sin(view.time * 2.1 + i * 1.9 + f.id)) ** 8;
            if (k < 0.02) return;
            const [x, y] = project(f, pointOn(at, 1.9, 1.5, place, fx, fy));
            const size = 0.5 * f.unit * k;
            batch.upright(sparkle, x, y, size, size, view.time * 0.8 + i, f.presence * k, 1, [1, 0.95, 0.78]);
          });
        }
      },
    };
  },
};

// Hearts circling the head (passing behind it on the far side), rosy cheeks, and a few more hearts drifting up.
const hearts: Definition = {
  art: ["heart", "heartPink", "blush"],
  frame: FRAME_SHADERS.hearts,
  create(sheet) {
    const red = sheet.rect("heart");
    const pink = sheet.rect("heartPink");
    const blush = sheet.rect("blush");
    const COUNT = 7;
    return {
      draw(batch, view) {
        const t = view.time;
        // Drifting up through the whole picture, small and faint, behind the rest.
        for (let i = 0; i < 6; i++) {
          const p = fract(t * 0.09 + rand(i, 1));
          const size = shorterSide(view) * (0.035 + 0.03 * rand(i, 2));
          const x = view.width * (0.06 + 0.88 * rand(i, 3)) + Math.sin(t * 1.3 + i * 2) * size;
          const y = view.height * (1.08 - 1.25 * p);
          batch.upright(i % 2 ? pink : red, x, y, size, size * 0.97, Math.sin(t + i) * 0.3, Math.sin(p * Math.PI) * 0.55);
        }
        for (const f of view.faces) {
          for (const side of SIDES) {
            const c = f.features.cheeks[side];
            onFace(batch, f, blush, [c[0] + OUT[side] * 0.04, c[1] + 0.08, c[2] - 0.06], 0.62, 0.4, { opacity: 0.8 });
          }
          const top = f.features.foreheadTop;
          const centre: Vec3 = [0, top[1] - 0.62, 0.9];
          const ring = [];
          for (let i = 0; i < COUNT; i++) {
            const a = t * 1.5 + (i * 2 * Math.PI) / COUNT;
            const sin = Math.sin(a);
            const p: Vec3 = [centre[0] + 1.55 * Math.cos(a), centre[1] - 0.26 * sin, centre[2] + 1.25 * sin];
            // Behind the head and within its outline: hidden.
            const hidden = smoothstep(0.0, 0.4, sin) * (1 - smoothstep(0.95, 1.35, Math.abs(p[0])));
            const beat = 1 + 0.12 * Math.max(0, Math.sin(t * 6 + i)) ** 4;
            ring.push({ p, depth: sin, hidden, beat, i });
          }
          ring.sort((a, b) => b.depth - a.depth);
          for (const h of ring) {
            if (h.hidden > 0.98) continue;
            const [x, y] = project(f, h.p);
            const size = 0.42 * f.unit * (1 - 0.2 * h.depth) * h.beat;
            batch.upright(h.i % 2 ? pink : red, x, y, size, size * 0.97, f.roll + 0.3 * Math.sin(t * 2 + h.i), f.presence * (1 - h.hidden));
          }
        }
      },
    };
  },
};

// Tears welling up on the lower lids and running down the cheeks along wet trails, in a blue mood.
const tears: Definition = {
  art: ["tear", "tearTrail"],
  frame: FRAME_SHADERS.tears,
  create(sheet) {
    const drop = sheet.rect("tear");
    const trail = sheet.rect("tearTrail");
    const FALL = 1.45;
    return {
      draw(batch, view) {
        const t = view.time;
        for (const f of view.faces) {
          for (const side of SIDES) {
            const s = OUT[side];
            const lid = f.features.lowerLids[side];
            const start: Vec3 = [lid[0] + s * 0.05, lid[1] + 0.04, lid[2] - 0.04];
            const end: Vec3 = [start[0] + s * 0.12, start[1] + FALL, start[2] - 0.05];
            // The trail: a strip from the eye down the cheek.
            const angle = Math.atan2(end[0] - start[0], end[1] - start[1]);
            onFace(batch, f, trail, start, 0.1, Math.hypot(end[0] - start[0], end[1] - start[1]), {
              anchor: [0.5, 0],
              spin: -angle,
              opacity: 0.5 + 0.1 * Math.sin(t * 3 + side),
            });
            for (let k = 0; k < 3; k++) {
              const p = fract(t / 2.4 + k / 3 + side * 0.17);
              let at: Vec3;
              let size: number;
              let opacity = 1;
              if (p < 0.25) {
                // Welling up on the lid.
                const g = p / 0.25;
                at = [start[0], start[1] + 0.03 * g, start[2]];
                size = 0.07 + 0.12 * g;
              } else {
                const q = (p - 0.25) / 0.75;
                const fall = q ** 1.7;
                at = [start[0] + s * 0.12 * fall, start[1] + 0.03 + FALL * fall, start[2] - 0.05 * fall];
                size = 0.19 * (1 - 0.25 * q);
                opacity = 1 - smoothstep(0.72, 1, q);
              }
              onFace(batch, f, drop, at, size, size / drop.aspect, { anchor: [0.5, 0.35], spin: -angle, opacity });
            }
          }
        }
      },
    };
  },
};

// Under the sea: the frame shader does the water; bubbles rise through it and specks drift.
const underwater: Definition = {
  art: ["bubble", "glow"],
  frame: FRAME_SHADERS.underwater,
  layer: LIGHT_LAYERS.underwater,
  create(sheet) {
    const bubble = sheet.rect("bubble");
    const glow = sheet.rect("glow");
    return {
      draw(batch, view) {
        const { width: w, height: h, time: t } = view;
        const s = shorterSide(view);
        for (let i = 0; i < 34; i++) {
          const size = s * (0.012 + 0.05 * rand(i, 1) ** 3);
          const speed = h * (0.07 + 0.12 * rand(i, 2)) + size * 1.4;
          const travel = h * 1.3;
          const y = h * 1.12 - fract((t * speed) / travel + rand(i, 3)) * travel;
          const x = rand(i, 4) * w + Math.sin(t * (1.2 + 2 * rand(i, 5)) + i) * size * 0.7;
          const fade = smoothstep(-0.12 * h, 0.12 * h, y);
          batch.upright(bubble, x, y, size, size, 0, 0.9 * fade, 0.35);
        }
        for (let i = 0; i < 26; i++) {
          const size = s * (0.008 + 0.012 * rand(i, 6));
          const x = fract(rand(i, 7) + t * 0.006 * (rand(i, 8) - 0.5)) * w;
          const y = fract(rand(i, 9) - t * 0.012 * (0.5 + rand(i, 10))) * h;
          batch.upright(glow, x, y, size, size, 0, 0.35 + 0.2 * Math.sin(t * 2 + i), 1, [0.75, 0.95, 1]);
        }
      },
    };
  },
};

// On stage: a spotlight follows the singer, a microphone sits under each chin, and music notes float up beside the
// head.
const karaoke: Definition = {
  art: ["microphone", "noteSingle", "noteDouble", "glow"],
  frame: FRAME_SHADERS.karaoke,
  create(sheet) {
    const mic = sheet.rect("microphone");
    const notes = [sheet.rect("noteSingle"), sheet.rect("noteDouble")];
    const glow = sheet.rect("glow");
    const COLOURS: Rgb[] = [
      [1, 0.36, 0.72],
      [0.36, 0.82, 1],
      [1, 0.82, 0.3],
      [0.72, 0.5, 1],
    ];
    let spot: [number, number, number] | null = null;
    return {
      focus(view) {
        // One circle of light taking in everyone in the picture (each singer's head and shoulders), or the middle of
        // the stage when nobody is there.
        const lit = view.faces.filter((f) => f.presence > 0.3).map((f) => [f.x, f.y + 0.75 * f.unit, 3.4 * f.unit] as const);
        let target: [number, number, number] = [view.width / 2, view.height * 0.45, shorterSide(view) * 0.48];
        if (lit.length) {
          const cx = lit.reduce((s, c) => s + c[0], 0) / lit.length;
          const cy = lit.reduce((s, c) => s + c[1], 0) / lit.length;
          target = [cx, cy, Math.max(...lit.map((c) => Math.hypot(c[0] - cx, c[1] - cy) + c[2]))];
        }
        // The light glides after the singer rather than snapping to them.
        const k = spot ? 1 - Math.exp(-view.dt / 0.22) : 1;
        spot = spot ? [spot[0] + (target[0] - spot[0]) * k, spot[1] + (target[1] - spot[1]) * k, spot[2] + (target[2] - spot[2]) * k] : target;
        return [spot[0], spot[1], spot[2], 1];
      },
      draw(batch, view) {
        const t = view.time;
        const f = mainFace(view.faces);
        const cx = f ? f.x : view.width / 2;
        const cy = f ? f.y : view.height * 0.42;
        const u = f ? f.unit : shorterSide(view) / 7;
        const roll = f ? f.roll : 0;
        // In a narrow (upright) picture the notes keep closer to the head, so they stay in the picture.
        const spread = Math.min(1, (view.width / 2 - 0.35 * u) / (2.6 * u));
        for (let k = 0; k < 9; k++) {
          const side = k % 2 ? 1 : -1;
          const p = fract(t * 0.21 + k * 0.37);
          const x = cx + side * (1.55 + 0.9 * rand(k, 1)) * u * spread + Math.sin(t * 1.3 + k) * 0.25 * u;
          const y = cy + (0.9 - 3.8 * p) * u;
          const size = (0.42 + 0.18 * rand(k, 2)) * u;
          const opacity = smoothstep(0, 0.15, p) * (1 - smoothstep(0.62, 1, p));
          const colour = COLOURS[k % COLOURS.length];
          const angle = roll + 0.3 * Math.sin(t * 2 + k);
          batch.upright(glow, x, y, size * 2, size * 2, 0, opacity * 0.5, 1, colour);
          batch.upright(notes[k % 3 === 0 ? 1 : 0], x, y, size, size * 1.15, angle, opacity, 0, colour);
        }
        for (const face of view.faces) {
          const chin = face.features.chin;
          const mouth = face.features.mouth;
          onFace(batch, face, mic, [mouth[0] + 0.12, chin[1] + 0.12, chin[2] - 0.7], 0.72, 0.72 / mic.aspect, { anchor: [0.5, 0.17], spin: -0.2 });
        }
      },
    };
  },
};

// A sunny afternoon: the frame shader does the sun and its light; specks of light drift in the air.
const sunnyDay: Definition = {
  art: ["bokeh", "glow"],
  frame: FRAME_SHADERS.sunnyDay,
  create(sheet) {
    const bokeh = sheet.rect("bokeh");
    const glow = sheet.rect("glow");
    return {
      draw(batch, view) {
        const { width: w, height: h, time: t } = view;
        const s = shorterSide(view);
        for (let i = 0; i < 26; i++) {
          // More of them toward the sun's side.
          const x = w * (1 - rand(i, 1) ** 1.5) + Math.sin(t * 0.3 + i) * s * 0.02;
          const y = fract(rand(i, 2) - t * 0.01 * (0.4 + rand(i, 3))) * h;
          const size = s * (0.012 + 0.035 * rand(i, 4) ** 2);
          const twinkle = 0.55 + 0.45 * Math.sin(t * (1 + rand(i, 5)) + i * 3);
          batch.upright(rand(i, 6) < 0.6 ? glow : bokeh, x, y, size, size, 0, 0.4 * twinkle, 1, [1, 0.88, 0.62]);
        }
      },
    };
  },
};

// Confetti falling all over, fluttering as it goes, with a burst from both bottom corners every few seconds.
const confetti: Definition = {
  art: ["confettiStrip", "confettiDot", "confettiStar", "streamer"],
  create(sheet) {
    const shapes = [sheet.rect("confettiStrip"), sheet.rect("confettiDot"), sheet.rect("confettiStar"), sheet.rect("streamer")];
    const COLOURS: Rgb[] = [
      [1, 0.25, 0.4],
      [1, 0.75, 0.15],
      [0.25, 0.8, 0.45],
      [0.2, 0.6, 1],
      [0.7, 0.35, 1],
      [1, 0.5, 0.15],
      [0.2, 0.85, 0.9],
      [1, 0.45, 0.75],
    ];
    // Which shape a piece is: mostly strips, some dots and stars, a few streamers.
    const shapeOf = (i: number) => {
      const r = rand(i, 11);
      return r < 0.55 ? 0 : r < 0.78 ? 1 : r < 0.92 ? 2 : 3;
    };
    const piece = (batch: SpriteBatch, i: number, x: number, y: number, size: number, t: number, opacity: number) => {
      const shape = shapeOf(i);
      const r = shapes[shape];
      const spin = t * (1 + 3 * rand(i, 12)) * (rand(i, 13) < 0.5 ? -1 : 1) + rand(i, 14) * 6;
      // Turning over as it falls: narrower and darker when edge-on.
      const flutter = Math.cos(t * (3 + 4 * rand(i, 15)) + rand(i, 16) * 6);
      const facing = 0.18 + 0.82 * Math.abs(flutter);
      const shade = 0.68 + 0.32 * Math.abs(flutter);
      const colour = COLOURS[Math.floor(rand(i, 17) * COLOURS.length)];
      const tint: Rgb = [colour[0] * shade, colour[1] * shade, colour[2] * shade];
      const height = shape === 3 ? size * 3.2 : size;
      const width = shape === 3 ? height * r.aspect : size * r.aspect;
      batch.upright(r, x, y, width * (shape === 3 ? 1 : facing), height, shape === 3 ? Math.sin(t + i) * 0.4 : spin, opacity, 0, tint);
    };
    return {
      draw(batch, view) {
        const { width: w, height: h, time: t } = view;
        const s = shorterSide(view);
        for (let i = 0; i < 150; i++) {
          // Near pieces are bigger and fall faster.
          const depth = rand(i, 1);
          const size = s * (0.016 + 0.03 * depth * depth);
          const speed = 0.12 + 0.2 * depth;
          const y = (fract(t * speed * 0.8 + rand(i, 2)) * 1.25 - 0.12) * h;
          const x = rand(i, 3) * w + Math.sin(t * (0.8 + rand(i, 4)) + i) * s * 0.03;
          piece(batch, i, x, y, size, t, 0.95);
        }
        // Bursts: 45 pieces from each bottom corner, thrown up and in, slowed by the air and pulled down again.
        const PERIOD = 6;
        const age = t % PERIOD;
        const round = Math.floor(t / PERIOD);
        if (age < 3.6) {
          const drag = 1.7;
          const gravity = h * 1.1;
          const spread = (1 - Math.exp(-drag * age)) / drag;
          for (let i = 0; i < 90; i++) {
            const id = 1000 + i + round * 97;
            const left = i < 45;
            // Thrown up and in toward the middle, between 15 and 45 degrees off straight up.
            const angle = 0.25 + 0.5 * rand(id, 5);
            const speed = h * (1.4 + 1.2 * rand(id, 6));
            const vx = Math.sin(angle) * speed * (left ? 1 : -1);
            const vy = -Math.cos(angle) * speed;
            const x0 = left ? -0.02 * w : 1.02 * w;
            const x = x0 + vx * spread;
            const y = h * 1.02 + (gravity / drag) * age + (vy - gravity / drag) * spread;
            const size = s * (0.02 + 0.022 * rand(id, 7));
            piece(batch, id, x, y, size, t, 1 - smoothstep(2.6, 3.6, age));
          }
        }
      },
    };
  },
};

const DEFINITIONS: Record<Exclude<EffectId, "none">, Definition> = {
  puppy,
  cat,
  sunglasses,
  crown,
  hearts,
  tears,
  underwater,
  karaoke,
  sunnyDay,
  confetti,
};

// Drawn sheets of the last few effects used, so flicking between them in the picker doesn't draw them again.
const KEEP_SHEETS = 3;
const sheets = new Map<EffectId, Sheet>();

function sheetFor(id: Exclude<EffectId, "none">): Sheet {
  let sheet = sheets.get(id);
  if (sheet) {
    sheets.delete(id);
  } else {
    sheet = Sheet.build(DEFINITIONS[id].art.map((name) => ART[name]));
  }
  sheets.set(id, sheet);
  while (sheets.size > KEEP_SHEETS) {
    const oldest = sheets.keys().next().value;
    if (oldest === undefined) break;
    sheets.delete(oldest);
  }
  return sheet;
}

// One effect while it's on: its pictures, its moving parts and the batch it fills each frame.
export class ArEffect {
  readonly needsFace: boolean;
  private readonly sheet: Sheet;
  private readonly scene: Scene;
  private readonly frame: string | null;
  private readonly layer: string | null;
  private readonly batch = new SpriteBatch();

  constructor(readonly id: Exclude<EffectId, "none">) {
    const definition = DEFINITIONS[id];
    this.needsFace = effectNeedsFace(id);
    this.sheet = sheetFor(id);
    this.scene = definition.create(this.sheet);
    this.frame = definition.frame ?? null;
    this.layer = definition.layer ?? null;
  }

  // Everything the renderer needs to draw this effect on this frame.
  prepare(view: ArView, light: number): ArFrame {
    this.batch.clear();
    this.scene.draw(this.batch, view);
    return {
      key: this.id,
      frame: this.frame,
      layer: this.layer,
      focus: this.scene.focus?.(view) ?? NO_FOCUS,
      sheet: this.sheet,
      batch: this.batch,
      light,
    };
  }
}
