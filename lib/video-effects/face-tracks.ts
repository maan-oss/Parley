import type { FaceLandmarks } from "./faces";

// Turns the face tracker's points into what the AR effects draw against: for each face, where it is, how big, which
// way it is turned and where its features sit, steady from frame to frame.
//
// - Each face gets its own frame of reference, built from points that don't move with expressions: the origin
//   halfway between the eyes, "right" from the person's right eye to their left, "down" from the top of the forehead
//   to the chin, and "back" away from the camera. Lengths are in eye spacings (the distance between the eye centres),
//   so an effect sized in those units fits any face at any distance.
// - Raw points shake by a pixel or two from frame to frame. Position, size and the three turning angles go through a
//   One Euro filter (a low-pass filter that loosens as things move faster): still faces are calm, quick turns don't lag.
// - The tracker may run on only every second or third frame. In between, the pose is carried forward at the speed it
//   was moving, for at most a tenth of a second, so the effects move at the camera's frame rate.
// - Faces are matched to the ones before by position, so each keeps its smoothing and its id (effects keep per-face
//   state such as swinging ears). A new face fades in; a lost one stays where it was last seen and fades out.

export type Vec3 = [number, number, number];

// Where the features of a face sit, in its own frame (x right, y down, z away from the camera, in eye spacings, from
// the point between the eyes). Pairs are [the side with negative x, the side with positive x]: the person's right then
// their left, which is the picture's left then right when the camera isn't mirrored.
export interface FaceFeatures {
  foreheadTop: Vec3;
  chin: Vec3;
  noseTip: Vec3;
  // The middle of the mouth (between the lips) and the lips' inner edges.
  mouth: Vec3;
  upperLip: Vec3;
  lowerLip: Vec3;
  eyes: [Vec3, Vec3];
  // The middle of each lower eyelid.
  lowerLids: [Vec3, Vec3];
  // The round of each cheek, below the eye.
  cheeks: [Vec3, Vec3];
  // The sides of the face at eye height (where it meets the ears).
  sides: [Vec3, Vec3];
  // The upper corners of the forehead, toward the temples.
  temples: [Vec3, Vec3];
}

export interface FacePose {
  // Stays the same while the face is followed.
  id: number;
  // The point between the eyes, in output pixels.
  x: number;
  y: number;
  // The distance between the eye centres in pixels, measured in 3D so it doesn't shrink as the head turns.
  unit: number;
  // The face's axes in pixel space (unit vectors): right, down and back (away from the camera).
  right: Vec3;
  down: Vec3;
  back: Vec3;
  // Radians. Roll: the head tipped toward a shoulder (clockwise on screen is positive). Yaw: turned to a side. Pitch:
  // nodding.
  roll: number;
  yaw: number;
  pitch: number;
  // 0 with the lips together, 1 wide open.
  mouthOpen: number;
  features: FaceFeatures;
  // 0 to 1: rises when the face is found, falls when it's lost. Effects multiply their opacity by it.
  presence: number;
  // How fast the point between the eyes is moving, in eye spacings per second, and the roll speed in radians per
  // second (for things that swing).
  vx: number;
  vy: number;
  rollSpeed: number;
}

// Point numbers in MediaPipe's face mesh.
const MESH = {
  eyeOuterR: 33,
  eyeInnerR: 133,
  eyeInnerL: 362,
  eyeOuterL: 263,
  foreheadTop: 10,
  chin: 152,
  noseTip: 1,
  upperLipInner: 13,
  lowerLipInner: 14,
  mouthCornerR: 61,
  mouthCornerL: 291,
  lowerLidR: 145,
  lowerLidL: 374,
  cheekR: 50,
  cheekL: 280,
  sideR: 234,
  sideL: 454,
  templeR: 54,
  templeL: 284,
} as const;

// Seconds a face takes to fade in when found and to fade out when lost.
const FADE_IN = 0.15;
const FADE_OUT = 0.3;
// The longest a pose is carried forward past its last sighting.
const MAX_PREDICTION = 0.1;

// The One Euro filter (Casiez, Roussel and Vogel, 2012): a low-pass filter whose cutoff rises with speed.
class OneEuro {
  private value = NaN;
  private speedEstimate = 0;

  constructor(
    private readonly minCutoff: number,
    private readonly beta: number,
    private readonly speedCutoff = 1,
  ) {}

  // speedScale converts the value's speed into the units beta was chosen for (e.g. pixels into eye spacings).
  filter(raw: number, dt: number, speedScale = 1): number {
    if (Number.isNaN(this.value) || dt <= 0) {
      if (Number.isNaN(this.value)) this.value = raw;
      return this.value;
    }
    const rawSpeed = (raw - this.value) / dt;
    this.speedEstimate += smoothing(dt, this.speedCutoff) * (rawSpeed - this.speedEstimate);
    const cutoff = this.minCutoff + this.beta * Math.abs(this.speedEstimate * speedScale);
    this.value += smoothing(dt, cutoff) * (raw - this.value);
    return this.value;
  }

  get current(): number {
    return this.value;
  }

  get speed(): number {
    return this.speedEstimate;
  }
}

// How far a first-order low-pass filter with the given cutoff (Hz) moves toward a new value after dt seconds.
function smoothing(dt: number, cutoff: number): number {
  const tau = 1 / (2 * Math.PI * cutoff);
  return 1 / (1 + tau / dt);
}

interface Measurement {
  x: number;
  y: number;
  unit: number;
  roll: number;
  yaw: number;
  pitch: number;
  mouthOpen: number;
  features: FaceFeatures;
}

class Track {
  // Tuned on the face's real points moved along known paths with webcam-like noise: a still face shakes about a third
  // of a pixel (a third of the raw points' shake); a head swaying at a normal talking pace trails by a few pixels.
  readonly x = new OneEuro(1.4, 3);
  readonly y = new OneEuro(1.4, 3);
  readonly unit = new OneEuro(1.0, 1);
  readonly roll = new OneEuro(1.2, 1.5);
  readonly yaw = new OneEuro(0.9, 1);
  readonly pitch = new OneEuro(0.9, 1);
  readonly mouth = new OneEuro(4, 0);
  features: FaceFeatures;
  seen = true;
  lastSeen: number;
  presence = 0;
  private lastPresenceAt: number;

  constructor(
    readonly id: number,
    m: Measurement,
    now: number,
  ) {
    this.features = m.features;
    this.lastSeen = now;
    this.lastPresenceAt = now;
    this.fold(m, 0);
  }

  // Takes in a new sighting dt seconds after the last one.
  fold(m: Measurement, dt: number): void {
    const unit = this.unit.filter(m.unit, dt, 1 / Math.max(m.unit, 1));
    const perUnit = 1 / Math.max(unit, 1);
    this.x.filter(m.x, dt, perUnit);
    this.y.filter(m.y, dt, perUnit);
    this.roll.filter(unwrap(m.roll, this.roll.current), dt);
    this.yaw.filter(m.yaw, dt);
    this.pitch.filter(m.pitch, dt);
    this.mouth.filter(m.mouthOpen, dt);
    // Feature positions only change with expressions and the odd misreading, so they are simply eased (a quarter of
    // a second), apart from the lips, which have to keep up with talking.
    const ease = dt > 0 ? 1 - Math.exp(-dt / 0.25) : 1;
    const lips = dt > 0 ? 1 - Math.exp(-dt / 0.06) : 1;
    this.features = blendFeatures(this.features, m.features, ease, lips);
  }

  // Moves presence toward 1 while seen and toward 0 once lost.
  updatePresence(now: number): void {
    const dt = Math.max(0, (now - this.lastPresenceAt) / 1000);
    this.lastPresenceAt = now;
    this.presence = this.seen ? Math.min(1, this.presence + dt / FADE_IN) : Math.max(0, this.presence - dt / FADE_OUT);
  }

  pose(now: number): FacePose {
    // Carried forward at its speed while it's followed; frozen once lost.
    const ahead = this.seen ? Math.min(MAX_PREDICTION, Math.max(0, (now - this.lastSeen) / 1000)) : 0;
    const unit = this.unit.current;
    const roll = this.roll.current + this.roll.speed * ahead;
    const yaw = this.yaw.current;
    const pitch = this.pitch.current;
    const { right, down, back } = axesFrom(roll, yaw, pitch);
    return {
      id: this.id,
      x: this.x.current + this.x.speed * ahead,
      y: this.y.current + this.y.speed * ahead,
      unit,
      right,
      down,
      back,
      roll,
      yaw,
      pitch,
      mouthOpen: Math.min(1, Math.max(0, this.mouth.current)),
      features: this.features,
      presence: this.presence,
      vx: this.x.speed / Math.max(unit, 1),
      vy: this.y.speed / Math.max(unit, 1),
      rollSpeed: this.roll.speed,
    };
  }
}

export class FaceTracks {
  private tracks: Track[] = [];
  private nextId = 1;
  private lastUpdate = 0;
  private size = { width: 0, height: 0 };

  // Folds in the faces the tracker found in a frame of the given size, at time now (milliseconds).
  update(found: FaceLandmarks[], width: number, height: number, now: number): void {
    // A new frame size (the phone turned): the old positions mean nothing in it.
    if (width !== this.size.width || height !== this.size.height) {
      this.tracks = [];
      this.size = { width, height };
    }
    const dt = this.lastUpdate ? Math.min(0.5, Math.max(0.001, (now - this.lastUpdate) / 1000)) : 0;
    this.lastUpdate = now;
    const measured = found.map((points) => measure(points, width, height)).filter((m): m is Measurement => m !== null);
    // Biggest faces first: they get first pick of the existing tracks.
    measured.sort((a, b) => b.unit - a.unit);
    const free = new Set(this.tracks);
    for (const t of this.tracks) t.seen = false;
    for (const m of measured) {
      let best: Track | null = null;
      let bestDistance = Infinity;
      for (const t of free) {
        const d = Math.hypot(t.x.current - m.x, t.y.current - m.y);
        // The same face can't have jumped more than about two eye spacings since it was last seen.
        if (d < bestDistance && d < 2 * Math.max(m.unit, t.unit.current)) {
          best = t;
          bestDistance = d;
        }
      }
      if (best) {
        free.delete(best);
        best.fold(m, dt);
        best.seen = true;
        best.lastSeen = now;
      } else {
        this.tracks.push(new Track(this.nextId++, m, now));
      }
    }
  }

  // The faces as they should be drawn at time now (milliseconds), including ones still fading out.
  poses(now: number): FacePose[] {
    const out: FacePose[] = [];
    for (const t of this.tracks) t.updatePresence(now);
    this.tracks = this.tracks.filter((t) => t.seen || t.presence > 0);
    for (const t of this.tracks) out.push(t.pose(now));
    return out;
  }

  clear(): void {
    this.tracks = [];
    this.lastUpdate = 0;
  }
}

// One face's measurement from its points, or null if they don't make a usable face (e.g. squashed to a line).
function measure(points: FaceLandmarks, width: number, height: number): Measurement | null {
  if (points.length < 468) return null;
  const at = (i: number): Vec3 => {
    const p = points[i];
    // x and z are on the frame's width scale, y on its height: in pixels all three are alike.
    return [p.x * width, p.y * height, p.z * width];
  };
  const eyeR = mid(at(MESH.eyeOuterR), at(MESH.eyeInnerR));
  const eyeL = mid(at(MESH.eyeInnerL), at(MESH.eyeOuterL));
  const origin = mid(eyeR, eyeL);
  const across = sub(eyeL, eyeR);
  const unit = length(across);
  if (unit < 2) return null;
  const right = scale(across, 1 / unit);
  const vertical = sub(at(MESH.chin), at(MESH.foreheadTop));
  const downRaw = sub(vertical, scale(right, dot(vertical, right)));
  const downLength = length(downRaw);
  if (downLength < 1e-3) return null;
  const down = scale(downRaw, 1 / downLength);
  const back = cross(right, down);
  const local = (i: number): Vec3 => {
    const d = sub(at(i), origin);
    return [dot(d, right) / unit, dot(d, down) / unit, dot(d, back) / unit];
  };
  const upperLip = local(MESH.upperLipInner);
  const lowerLip = local(MESH.lowerLipInner);
  const cornerR = local(MESH.mouthCornerR);
  const cornerL = local(MESH.mouthCornerL);
  // How open the mouth is, as the gap between the lips over the mouth's width: a broad smile parts the lips too, but
  // stretches the mouth wide, so it stays low; an open "O" or a yawn is tall for its width.
  const gap = Math.max(0, lowerLip[1] - upperLip[1]);
  const mouthWidth = Math.max(0.1, Math.hypot(cornerL[0] - cornerR[0], cornerL[1] - cornerR[1], cornerL[2] - cornerR[2]));
  return {
    x: origin[0],
    y: origin[1],
    unit,
    roll: Math.atan2(right[1], right[0]),
    yaw: Math.asin(Math.max(-1, Math.min(1, -right[2]))),
    pitch: Math.atan2(down[2], back[2]),
    // The gap is about 0.14 of the width for a smile showing teeth, 0.24 for a surprised "O", 0.4 and more wide open.
    mouthOpen: (gap / mouthWidth - 0.1) / 0.3,
    features: {
      foreheadTop: local(MESH.foreheadTop),
      chin: local(MESH.chin),
      noseTip: local(MESH.noseTip),
      mouth: mid(mid(upperLip, lowerLip), mid(cornerR, cornerL)),
      upperLip,
      lowerLip,
      eyes: [local(MESH.eyeOuterR), local(MESH.eyeOuterL)].map((outer, i) => mid(outer, local(i === 0 ? MESH.eyeInnerR : MESH.eyeInnerL))) as [Vec3, Vec3],
      lowerLids: [local(MESH.lowerLidR), local(MESH.lowerLidL)],
      cheeks: [local(MESH.cheekR), local(MESH.cheekL)],
      sides: [local(MESH.sideR), local(MESH.sideL)],
      temples: [local(MESH.templeR), local(MESH.templeL)],
    },
  };
}

// The face's axes for a roll, yaw and pitch: the columns of Rz(roll) · Ry(yaw) · Rx(pitch), which is how measure()
// reads the angles off the axes.
function axesFrom(roll: number, yaw: number, pitch: number): { right: Vec3; down: Vec3; back: Vec3 } {
  const cr = Math.cos(roll);
  const sr = Math.sin(roll);
  const cy = Math.cos(yaw);
  const sy = Math.sin(yaw);
  const cp = Math.cos(pitch);
  const sp = Math.sin(pitch);
  return {
    right: [cr * cy, sr * cy, -sy],
    down: [cr * sy * sp - sr * cp, sr * sy * sp + cr * cp, cy * sp],
    back: [cr * sy * cp + sr * sp, sr * sy * cp - cr * sp, cy * cp],
  };
}

function blendFeatures(a: FaceFeatures, b: FaceFeatures, k: number, lipsK: number): FaceFeatures {
  const v = (p: Vec3, q: Vec3, t = k): Vec3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
  const pair = (p: [Vec3, Vec3], q: [Vec3, Vec3]): [Vec3, Vec3] => [v(p[0], q[0]), v(p[1], q[1])];
  return {
    foreheadTop: v(a.foreheadTop, b.foreheadTop),
    chin: v(a.chin, b.chin, lipsK),
    noseTip: v(a.noseTip, b.noseTip),
    mouth: v(a.mouth, b.mouth, lipsK),
    upperLip: v(a.upperLip, b.upperLip, lipsK),
    lowerLip: v(a.lowerLip, b.lowerLip, lipsK),
    eyes: pair(a.eyes, b.eyes),
    lowerLids: pair(a.lowerLids, b.lowerLids),
    cheeks: pair(a.cheeks, b.cheeks),
    sides: pair(a.sides, b.sides),
    temples: pair(a.temples, b.temples),
  };
}

// The angle nearest to `previous` that is the same direction as `angle` (so smoothing never goes the long way round).
function unwrap(angle: number, previous: number): number {
  if (Number.isNaN(previous)) return angle;
  let a = angle;
  while (a - previous > Math.PI) a -= 2 * Math.PI;
  while (a - previous < -Math.PI) a += 2 * Math.PI;
  return a;
}

function mid(a: Vec3, b: Vec3): Vec3 {
  return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
}

function sub(a: Vec3, b: Vec3): Vec3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function scale(a: Vec3, k: number): Vec3 {
  return [a[0] * k, a[1] * k, a[2] * k];
}

function dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function cross(a: Vec3, b: Vec3): Vec3 {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function length(a: Vec3): number {
  return Math.hypot(a[0], a[1], a[2]);
}
