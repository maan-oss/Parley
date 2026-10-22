import type { Art } from "./sprites";

// The AR effects' pictures, drawn by code (canvas 2D) the first time an effect is picked: ears, noses, sunglasses, a
// crown, hearts, tears, bubbles, a microphone, music notes, confetti and soft lights. All original, in a glossy cartoon
// style: soft gradients for shape, a highlight where the light from above would catch, a darker rim and a faint shadow
// underneath so each piece sits on the face rather than floating over it. Fur is many short strokes along an edge.
//
// Pictures that are coloured per piece (confetti, notes, sparkles, lights) are drawn white and tinted when drawn.
// Ears and whiskers are drawn for the left side of the picture and mirrored for the right.

type Ctx = CanvasRenderingContext2D;
type Pt = readonly [number, number];
// A closed outline: a start point, then cubic Bézier segments as [control 1, control 2, end].
type Outline = { start: Pt; segments: readonly (readonly [Pt, Pt, Pt])[] };

// Points along an outline (each segment cut into `steps`), for filling and for walking along the edge.
function sample(o: Outline, steps = 28): Pt[] {
  const pts: Pt[] = [o.start];
  let p0 = o.start;
  for (const [c1, c2, p1] of o.segments) {
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const a = (1 - t) ** 3;
      const b = 3 * (1 - t) ** 2 * t;
      const c = 3 * (1 - t) * t * t;
      const d = t ** 3;
      pts.push([a * p0[0] + b * c1[0] + c * c2[0] + d * p1[0], a * p0[1] + b * c1[1] + c * c2[1] + d * p1[1]]);
    }
    p0 = p1;
  }
  return pts;
}

function path(ctx: Ctx, pts: readonly Pt[]): void {
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
}

// A small seeded random generator (mulberry32), so every piece of fur lands in the same place each time.
function random(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function linear(ctx: Ctx, x0: number, y0: number, x1: number, y1: number, stops: readonly (readonly [number, string])[]): CanvasGradient {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

function radial(ctx: Ctx, x: number, y: number, r: number, stops: readonly (readonly [number, string])[], x0 = x, y0 = y, r0 = 0): CanvasGradient {
  const g = ctx.createRadialGradient(x0, y0, r0, x, y, r);
  for (const [at, colour] of stops) g.addColorStop(at, colour);
  return g;
}

// Fills a shape with its soft shadow falling below it.
function dropShadow(ctx: Ctx, pts: readonly Pt[], colour: string, blur: number, dy: number): void {
  ctx.save();
  ctx.shadowColor = colour;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetY = dy;
  path(ctx, pts);
  ctx.fillStyle = "#000";
  ctx.fill();
  ctx.restore();
}

// Darkens a shape's inside along its edge, as if it were rounded: the shadow of everything outside the shape,
// clipped to the shape.
function innerShadow(ctx: Ctx, pts: readonly Pt[], colour: string, blur: number, dx = 0, dy = 0): void {
  ctx.save();
  path(ctx, pts);
  ctx.clip();
  ctx.shadowColor = colour;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = dx;
  ctx.shadowOffsetY = dy;
  ctx.beginPath();
  ctx.rect(-4000, -4000, 8000, 8000);
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.closePath();
  ctx.fillStyle = "#000";
  ctx.fill("evenodd");
  ctx.restore();
}

// Short strokes of fur along an edge, pointing outward (away from `centre`, a point inside the shape) and drooping
// down by `droop`, as fur lies, in mixed shades.
function furEdge(ctx: Ctx, pts: readonly Pt[], centre: Pt, seed: number, colours: readonly string[], length: number, width: number, droop = 0.35): void {
  const rnd = random(seed);
  const [cx, cy] = centre;
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1];
    const b = pts[i + 1];
    let nx = b[1] - a[1];
    let ny = a[0] - b[0];
    const n = Math.hypot(nx, ny) || 1;
    nx /= n;
    ny /= n;
    const p = pts[i];
    if (nx * (p[0] - cx) + ny * (p[1] - cy) < 0) {
      nx = -nx;
      ny = -ny;
    }
    // Lean the strand down a little and wiggle its direction.
    const angle = Math.atan2(ny + droop, nx) + (rnd() - 0.5) * 0.7;
    const len = length * (0.55 + rnd() * 0.7);
    const inset = len * 0.45;
    ctx.strokeStyle = colours[Math.floor(rnd() * colours.length)];
    ctx.globalAlpha = 0.55 + rnd() * 0.45;
    ctx.lineWidth = width * (0.6 + rnd() * 0.6);
    ctx.beginPath();
    ctx.moveTo(p[0] - nx * inset, p[1] - ny * inset);
    ctx.quadraticCurveTo(p[0] + Math.cos(angle) * len * 0.5, p[1] + Math.sin(angle) * len * 0.5 - 1, p[0] + Math.cos(angle) * len, p[1] + Math.sin(angle) * len);
    ctx.stroke();
  }
  ctx.restore();
}

// Fur texture inside a shape: many faint strands running in roughly one direction.
function furTexture(ctx: Ctx, pts: readonly Pt[], seed: number, count: number, angle: number, length: number, colours: readonly string[], alpha: number): void {
  const rnd = random(seed);
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const p of pts) {
    minX = Math.min(minX, p[0]);
    minY = Math.min(minY, p[1]);
    maxX = Math.max(maxX, p[0]);
    maxY = Math.max(maxY, p[1]);
  }
  ctx.save();
  path(ctx, pts);
  ctx.clip();
  ctx.lineCap = "round";
  for (let i = 0; i < count; i++) {
    const x = minX + rnd() * (maxX - minX);
    const y = minY + rnd() * (maxY - minY);
    const a = angle + (rnd() - 0.5) * 0.6;
    const len = length * (0.5 + rnd());
    ctx.strokeStyle = colours[Math.floor(rnd() * colours.length)];
    ctx.globalAlpha = alpha * (0.5 + rnd() * 0.5);
    ctx.lineWidth = 1.2 + rnd() * 1.6;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len);
    ctx.stroke();
  }
  ctx.restore();
}

function ellipse(ctx: Ctx, x: number, y: number, rx: number, ry: number, rotation: number, fill: string | CanvasGradient): void {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

// A soft highlight: an ellipse of white fading out from its middle.
function sheen(ctx: Ctx, x: number, y: number, rx: number, ry: number, rotation: number, alpha: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.scale(1, ry / rx);
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fillStyle = radial(ctx, 0, 0, rx, [
    [0, `rgba(255,255,255,${alpha})`],
    [0.55, `rgba(255,255,255,${alpha * 0.45})`],
    [1, "rgba(255,255,255,0)"],
  ]);
  ctx.fill();
  ctx.restore();
}

// ---- Puppy -------------------------------------------------------------------------------------------------------

// A long floppy brown ear hanging from its root (top middle, about x 150, y 30): narrow where it joins the head,
// its lobe swinging out to the left.
const PUPPY_EAR: Outline = {
  start: [128, 34],
  segments: [
    [
      [96, 70],
      [70, 150],
      [58, 240],
    ],
    [
      [44, 340],
      [52, 430],
      [110, 470],
    ],
    [
      [160, 500],
      [232, 470],
      [240, 400],
    ],
    [
      [248, 320],
      [226, 190],
      [196, 40],
    ],
    [
      [180, 14],
      [144, 12],
      [128, 34],
    ],
  ],
};

const puppyEar: Art = {
  name: "puppyEar",
  width: 300,
  height: 510,
  draw(ctx) {
    const pts = sample(PUPPY_EAR);
    dropShadow(ctx, pts, "rgba(30,15,0,0.4)", 18, 8);
    path(ctx, pts);
    ctx.fillStyle = linear(ctx, 0, 20, 0, 490, [
      [0, "#47280f"],
      [0.25, "#7a4822"],
      [0.62, "#9c6334"],
      [1, "#6e3e1c"],
    ]);
    ctx.fill();
    ctx.save();
    path(ctx, pts);
    ctx.clip();
    // Light from the upper left catching the round of the lobe; the side toward the head in shade.
    ctx.fillStyle = radial(ctx, 122, 330, 150, [
      [0, "rgba(255,206,150,0.4)"],
      [1, "rgba(255,206,150,0)"],
    ]);
    ctx.fillRect(0, 0, 300, 510);
    ctx.fillStyle = linear(ctx, 50, 0, 250, 0, [
      [0, "rgba(60,30,10,0)"],
      [0.6, "rgba(60,30,10,0)"],
      [1, "rgba(50,24,8,0.5)"],
    ]);
    ctx.fillRect(0, 0, 300, 510);
    // Where the ear folds over at the root.
    ctx.strokeStyle = "rgba(40,20,6,0.6)";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.shadowColor = "rgba(40,20,6,0.7)";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.moveTo(100, 104);
    ctx.quadraticCurveTo(150, 80, 220, 106);
    ctx.stroke();
    ctx.restore();
    furTexture(ctx, pts, 11, 560, Math.PI / 2 + 0.1, 40, ["#4f2c12", "#c88a50", "#6e4220", "#e2aa6c"], 0.34);
    innerShadow(ctx, pts, "rgba(40,18,4,0.55)", 22, 0, -6);
    // A soft fringe hanging off the lobe.
    furEdge(ctx, pts.slice(Math.floor(pts.length * 0.14), Math.floor(pts.length * 0.64)), [150, 280], 5, ["#6e4220", "#8c5a2e", "#a86c3a", "#c08048"], 13, 3.2, 0.9);
    // The root comes out of the hair rather than ending in an edge.
    ctx.save();
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = linear(ctx, 0, 10, 0, 76, [
      [0, "rgba(0,0,0,0)"],
      [1, "rgba(0,0,0,1)"],
    ]);
    ctx.fillRect(0, 0, 300, 510);
    ctx.restore();
  },
};

const DOG_NOSE: Outline = {
  start: [110, 24],
  segments: [
    [
      [160, 20],
      [205, 32],
      [205, 72],
    ],
    [
      [205, 112],
      [150, 152],
      [110, 158],
    ],
    [
      [70, 152],
      [15, 112],
      [15, 72],
    ],
    [
      [15, 32],
      [60, 20],
      [110, 24],
    ],
  ],
};

const dogNose: Art = {
  name: "dogNose",
  width: 220,
  height: 186,
  draw(ctx) {
    const pts = sample(DOG_NOSE);
    dropShadow(ctx, pts, "rgba(0,0,0,0.45)", 12, 6);
    path(ctx, pts);
    ctx.fillStyle = radial(ctx, 96, 58, 150, [
      [0, "#565656"],
      [0.45, "#232323"],
      [1, "#080808"],
    ]);
    ctx.fill();
    // Leathery pebbles.
    const rnd = random(3);
    ctx.save();
    path(ctx, pts);
    ctx.clip();
    for (let i = 0; i < 420; i++) {
      ctx.globalAlpha = 0.06 + rnd() * 0.06;
      ctx.fillStyle = rnd() < 0.5 ? "#fff" : "#000";
      ctx.beginPath();
      ctx.arc(15 + rnd() * 190, 24 + rnd() * 134, 1 + rnd() * 1.6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    // Nostrils and the groove between them.
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.9)";
    ctx.shadowBlur = 6;
    ellipse(ctx, 70, 108, 25, 13, -0.5, "#000");
    ellipse(ctx, 150, 108, 25, 13, 0.5, "#000");
    ctx.restore();
    ctx.strokeStyle = "rgba(0,0,0,0.75)";
    ctx.lineWidth = 3.5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(110, 118);
    ctx.quadraticCurveTo(108, 138, 110, 156);
    ctx.stroke();
    innerShadow(ctx, pts, "rgba(0,0,0,0.6)", 14, 0, -5);
    // Wet shine.
    sheen(ctx, 86, 52, 46, 20, -0.15, 0.5);
    sheen(ctx, 78, 47, 10, 7, -0.2, 0.95);
    sheen(ctx, 160, 64, 16, 8, 0.4, 0.25);
  },
};

const TONGUE: Outline = {
  start: [28, 28],
  segments: [
    [
      [60, 16],
      [140, 16],
      [172, 28],
    ],
    [
      [184, 110],
      [180, 200],
      [142, 240],
    ],
    [
      [120, 264],
      [80, 264],
      [58, 240],
    ],
    [
      [20, 200],
      [16, 110],
      [28, 28],
    ],
  ],
};

const tongue: Art = {
  name: "tongue",
  width: 200,
  height: 280,
  draw(ctx) {
    const pts = sample(TONGUE);
    dropShadow(ctx, pts, "rgba(80,0,20,0.35)", 10, 5);
    path(ctx, pts);
    ctx.fillStyle = linear(ctx, 0, 16, 0, 264, [
      [0, "#a51c38"],
      [0.22, "#e94a6a"],
      [1, "#ff8299"],
    ]);
    ctx.fill();
    ctx.save();
    path(ctx, pts);
    ctx.clip();
    ctx.fillStyle = radial(ctx, 80, 150, 80, [
      [0, "rgba(255,200,212,0.5)"],
      [1, "rgba(255,200,212,0)"],
    ]);
    ctx.fillRect(0, 0, 200, 280);
    // The groove down the middle.
    ctx.strokeStyle = "rgba(170,30,62,0.7)";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.shadowColor = "rgba(150,20,50,0.6)";
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(100, 40);
    ctx.quadraticCurveTo(96, 130, 101, 205);
    ctx.stroke();
    ctx.restore();
    innerShadow(ctx, pts, "rgba(110,10,40,0.5)", 16);
    // Where it comes out of the mouth: in shadow.
    ctx.save();
    path(ctx, pts);
    ctx.clip();
    ctx.fillStyle = linear(ctx, 0, 16, 0, 80, [
      [0, "rgba(60,0,15,0.75)"],
      [1, "rgba(60,0,15,0)"],
    ]);
    ctx.fillRect(0, 0, 200, 90);
    ctx.restore();
    sheen(ctx, 66, 160, 14, 30, 0.15, 0.6);
    sheen(ctx, 138, 186, 8, 16, -0.2, 0.3);
  },
};

// ---- Cat ---------------------------------------------------------------------------------------------------------

// A pointed ginger tabby ear standing on its base (y about 300), its outer side on the left.
const CAT_EAR: Outline = {
  start: [28, 302],
  segments: [
    [
      [38, 200],
      [70, 92],
      [122, 32],
    ],
    [
      [134, 14],
      [156, 14],
      [166, 34],
    ],
    [
      [206, 104],
      [240, 204],
      [252, 302],
    ],
    [
      [180, 320],
      [100, 320],
      [28, 302],
    ],
  ],
};

const CAT_EAR_INNER: Outline = {
  start: [72, 290],
  segments: [
    [
      [86, 204],
      [110, 124],
      [142, 72],
    ],
    [
      [168, 124],
      [194, 210],
      [208, 290],
    ],
    [
      [160, 304],
      [112, 304],
      [72, 290],
    ],
  ],
};

const catEar: Art = {
  name: "catEar",
  width: 280,
  height: 340,
  draw(ctx) {
    const pts = sample(CAT_EAR);
    dropShadow(ctx, pts, "rgba(0,0,0,0.35)", 14, 6);
    path(ctx, pts);
    ctx.fillStyle = linear(ctx, 60, 30, 200, 320, [
      [0, "#ffc37a"],
      [0.45, "#f0973c"],
      [1, "#b9611d"],
    ]);
    ctx.fill();
    // Tabby stripes from the outer edge.
    ctx.save();
    path(ctx, pts);
    ctx.clip();
    ctx.strokeStyle = "rgba(150,64,14,0.55)";
    ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const y = 120 + i * 46;
      ctx.lineWidth = 15 - i * 2;
      ctx.beginPath();
      ctx.moveTo(10, y);
      ctx.quadraticCurveTo(60, y - 12, 92 - i * 4, y + 18);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(270, y + 4);
      ctx.quadraticCurveTo(232, y - 8, 210 + i * 4, y + 20);
      ctx.stroke();
    }
    ctx.restore();
    furTexture(ctx, pts, 21, 160, -Math.PI / 2, 20, ["#a85614", "#ffd49c"], 0.25);
    const inner = sample(CAT_EAR_INNER);
    path(ctx, inner);
    ctx.fillStyle = linear(ctx, 0, 72, 0, 300, [
      [0, "#ffd0da"],
      [1, "#f08aa5"],
    ]);
    ctx.fill();
    innerShadow(ctx, inner, "rgba(150,40,70,0.55)", 14, 0, 4);
    // Fluffy white tufts rising from inside the ear.
    const rnd = random(8);
    ctx.save();
    path(ctx, pts);
    ctx.clip();
    ctx.lineCap = "round";
    for (let i = 0; i < 70; i++) {
      const x = 92 + rnd() * 96;
      const y = 300 - rnd() * 30;
      const len = 50 + rnd() * 90;
      const lean = (x - 140) * 0.006 + (rnd() - 0.5) * 0.35;
      ctx.strokeStyle = rnd() < 0.75 ? "#ffffff" : "#ffe9d6";
      ctx.globalAlpha = 0.5 + rnd() * 0.5;
      ctx.lineWidth = 1.6 + rnd() * 2.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.sin(lean) * len * 0.5, y - len * 0.55, x + Math.sin(lean) * len, y - len);
      ctx.stroke();
    }
    ctx.restore();
    innerShadow(ctx, pts, "rgba(100,40,5,0.45)", 16, -3, -4);
    // A soft fringe up the two sides (not along the base, which sits in the hair).
    furEdge(ctx, pts.slice(0, Math.floor(pts.length * 0.75)), [140, 220], 9, ["#e59642", "#f4a957", "#ffc37a"], 7, 2.6, 0);
  },
};

const catNose: Art = {
  name: "catNose",
  width: 140,
  height: 120,
  draw(ctx) {
    const pts = sample({
      start: [70, 20],
      segments: [
        [
          [100, 16],
          [124, 24],
          [122, 42],
        ],
        [
          [118, 64],
          [86, 92],
          [70, 96],
        ],
        [
          [54, 92],
          [22, 64],
          [18, 42],
        ],
        [
          [16, 24],
          [40, 16],
          [70, 20],
        ],
      ],
    });
    dropShadow(ctx, pts, "rgba(90,0,30,0.35)", 8, 4);
    path(ctx, pts);
    ctx.fillStyle = radial(ctx, 62, 36, 80, [
      [0, "#ffc2d3"],
      [0.55, "#f06d98"],
      [1, "#c94378"],
    ]);
    ctx.fill();
    innerShadow(ctx, pts, "rgba(130,20,60,0.5)", 9, 0, -3);
    sheen(ctx, 54, 36, 18, 10, -0.2, 0.85);
  },
};

// Three whiskers fanning out to the left from roots on the right (beside the nose).
const whiskers: Art = {
  name: "whiskers",
  width: 400,
  height: 220,
  draw(ctx) {
    const lines: [Pt, Pt, Pt][] = [
      [
        [372, 92],
        [200, 52],
        [22, 34],
      ],
      [
        [376, 112],
        [200, 104],
        [18, 112],
      ],
      [
        [372, 132],
        [200, 156],
        [26, 192],
      ],
    ];
    const shape = ([a, c, b]: [Pt, Pt, Pt]): Pt[] => {
      // A tapering strand: wide at the root, a hair at the tip.
      const left: Pt[] = [];
      const right: Pt[] = [];
      for (let i = 0; i <= 40; i++) {
        const t = i / 40;
        const x = (1 - t) ** 2 * a[0] + 2 * (1 - t) * t * c[0] + t * t * b[0];
        const y = (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * c[1] + t * t * b[1];
        const dx = 2 * (1 - t) * (c[0] - a[0]) + 2 * t * (b[0] - c[0]);
        const dy = 2 * (1 - t) * (c[1] - a[1]) + 2 * t * (b[1] - c[1]);
        const n = Math.hypot(dx, dy) || 1;
        const w = 3.4 * (1 - t) + 0.6;
        left.push([x - (dy / n) * w, y + (dx / n) * w]);
        right.push([x + (dy / n) * w, y - (dx / n) * w]);
      }
      return [...left, ...right.reverse()];
    };
    for (const l of lines) {
      const pts = shape(l);
      // A pale halo so dark whiskers show on any skin.
      ctx.save();
      ctx.shadowColor = "rgba(255,255,255,0.85)";
      ctx.shadowBlur = 5;
      path(ctx, pts);
      ctx.fillStyle = "#2a2522";
      ctx.fill();
      ctx.restore();
      path(ctx, pts);
      ctx.fillStyle = linear(ctx, l[0][0], 0, l[2][0], 0, [
        [0, "#1d1917"],
        [1, "#5a514c"],
      ]);
      ctx.fill();
    }
  },
};

// ---- Sunglasses --------------------------------------------------------------------------------------------------

// The left lens, around (180, 122); the right one is its mirror image. Eye centres are 340 apart in this picture.
const LENS: Outline = {
  start: [44, 62],
  segments: [
    [
      [130, 52],
      [230, 52],
      [312, 64],
    ],
    [
      [318, 120],
      [296, 196],
      [228, 210],
    ],
    [
      [170, 220],
      [96, 210],
      [66, 178],
    ],
    [
      [44, 154],
      [36, 104],
      [44, 62],
    ],
  ],
};

const sunglasses: Art = {
  name: "sunglasses",
  width: 700,
  height: 260,
  draw(ctx) {
    const left = sample(LENS);
    const right = left.map(([x, y]) => [700 - x, y] as Pt);
    // Shadow on the face.
    for (const lens of [left, right]) dropShadow(ctx, lens, "rgba(0,0,0,0.42)", 16, 10);
    for (const lens of [left, right]) {
      path(ctx, lens);
      ctx.fillStyle = linear(ctx, 0, 52, 0, 216, [
        [0, "rgba(12,12,16,0.97)"],
        [0.5, "rgba(36,26,50,0.95)"],
        [1, "rgba(92,64,104,0.9)"],
      ]);
      ctx.fill();
      ctx.save();
      path(ctx, lens);
      ctx.clip();
      // A faint rainbow coating and two streaks of reflected sky.
      ctx.fillStyle = linear(ctx, 0, 40, 700, 230, [
        [0, "rgba(255,120,90,0)"],
        [0.35, "rgba(255,110,170,0.2)"],
        [0.65, "rgba(90,200,255,0.18)"],
        [1, "rgba(90,200,255,0)"],
      ]);
      ctx.fillRect(0, 0, 700, 260);
      ctx.fillStyle = "rgba(255,255,255,0.2)";
      const x0 = lens === left ? 90 : 430;
      ctx.beginPath();
      ctx.moveTo(x0 + 40, 40);
      ctx.lineTo(x0 + 95, 40);
      ctx.lineTo(x0 + 10, 230);
      ctx.lineTo(x0 - 45, 230);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.1)";
      ctx.beginPath();
      ctx.moveTo(x0 + 120, 40);
      ctx.lineTo(x0 + 142, 40);
      ctx.lineTo(x0 + 57, 230);
      ctx.lineTo(x0 + 35, 230);
      ctx.fill();
      ctx.restore();
    }
    // The frame: rims, a heavier brow bar and the bridge.
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (const lens of [left, right]) {
      path(ctx, lens);
      ctx.strokeStyle = "#111";
      ctx.lineWidth = 16;
      ctx.stroke();
    }
    ctx.strokeStyle = "#151515";
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.moveTo(30, 70);
    ctx.bezierCurveTo(130, 50, 240, 52, 318, 66);
    ctx.quadraticCurveTo(350, 52, 382, 66);
    ctx.bezierCurveTo(460, 52, 570, 50, 670, 70);
    ctx.stroke();
    // Hinges at the outer corners.
    ctx.fillStyle = "#161616";
    ctx.fillRect(14, 58, 30, 28);
    ctx.fillRect(656, 58, 30, 28);
    // Gloss along the top of the frame.
    ctx.strokeStyle = "rgba(255,255,255,0.32)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(48, 62);
    ctx.bezierCurveTo(130, 46, 240, 48, 300, 58);
    ctx.moveTo(400, 58);
    ctx.bezierCurveTo(460, 48, 570, 46, 652, 62);
    ctx.stroke();
    sheen(ctx, 120, 62, 26, 5, -0.05, 0.5);
    sheen(ctx, 470, 60, 26, 5, -0.05, 0.4);
  },
};

// The arm of the sunglasses running back to the ear, seen from the side: hinge end on the left.
const sunglassesArm: Art = {
  name: "sunglassesArm",
  width: 320,
  height: 48,
  draw(ctx) {
    ctx.beginPath();
    ctx.moveTo(4, 8);
    ctx.lineTo(296, 16);
    ctx.quadraticCurveTo(316, 22, 300, 32);
    ctx.lineTo(4, 38);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, 0, 8, 0, 38, [
      [0, "#3a3a3a"],
      [0.35, "#161616"],
      [1, "#050505"],
    ]);
    ctx.fill();
  },
};

// ---- Crown -------------------------------------------------------------------------------------------------------

const crown: Art = {
  name: "crown",
  width: 520,
  height: 410,
  draw(ctx) {
    // Five points rising from a band, the middle one tallest.
    const body: Pt[] = [];
    const tips: Pt[] = [
      [52, 150],
      [158, 104],
      [260, 52],
      [362, 104],
      [468, 150],
    ];
    body.push([62, 372], [62, 292], tips[0]);
    for (let i = 0; i < tips.length - 1; i++) {
      const a = tips[i];
      const b = tips[i + 1];
      const valley: Pt = [(a[0] + b[0]) / 2, 258];
      for (let s = 1; s <= 16; s++) {
        const t = s / 16;
        body.push([(1 - t) ** 2 * a[0] + 2 * (1 - t) * t * valley[0] + t * t * b[0], (1 - t) ** 2 * a[1] + 2 * (1 - t) * t * valley[1] + t * t * b[1]]);
      }
    }
    body.push([458, 292], [458, 372]);
    for (let s = 1; s < 16; s++) {
      const t = s / 16;
      body.push([458 - t * 396, 372 + Math.sin(t * Math.PI) * 8]);
    }
    const gold = (y0: number, y1: number) =>
      linear(ctx, 52, y0, 468, y1, [
        [0, "#9a6a0c"],
        [0.16, "#e8b93a"],
        [0.4, "#fff0a6"],
        [0.58, "#f6c946"],
        [0.84, "#c88b14"],
        [1, "#875606"],
      ]);
    dropShadow(ctx, body, "rgba(0,0,0,0.4)", 16, 8);
    path(ctx, body);
    ctx.fillStyle = gold(0, 0);
    ctx.fill();
    ctx.save();
    path(ctx, body);
    ctx.clip();
    ctx.fillStyle = linear(ctx, 0, 50, 0, 380, [
      [0, "rgba(255,250,210,0.25)"],
      [0.6, "rgba(160,90,0,0)"],
      [1, "rgba(110,60,0,0.35)"],
    ]);
    ctx.fillRect(0, 0, 520, 410);
    ctx.restore();
    innerShadow(ctx, body, "rgba(110,62,0,0.6)", 12, 0, -3);
    path(ctx, body);
    ctx.strokeStyle = "#7a4d06";
    ctx.lineWidth = 3.5;
    ctx.stroke();
    // The band, with bright rims top and bottom.
    ctx.fillStyle = linear(ctx, 62, 0, 458, 0, [
      [0, "#a2700e"],
      [0.18, "#f0c444"],
      [0.42, "#fff4b8"],
      [0.6, "#f8cf50"],
      [0.86, "#c48812"],
      [1, "#8a5807"],
    ]);
    ctx.fillRect(62, 292, 396, 80);
    ctx.fillStyle = "rgba(255,248,200,0.75)";
    ctx.fillRect(62, 292, 396, 5);
    ctx.fillStyle = "rgba(120,70,0,0.55)";
    ctx.fillRect(62, 365, 396, 7);
    // Pearls along the top of the band.
    for (let x = 76; x <= 446; x += 26) {
      ctx.beginPath();
      ctx.arc(x, 288, 9, 0, Math.PI * 2);
      ctx.fillStyle = radial(
        ctx,
        x,
        288,
        11,
        [
          [0, "#ffffff"],
          [0.6, "#efe6d6"],
          [1, "#a8977c"],
        ],
        x - 3,
        284,
        1,
      );
      ctx.fill();
    }
    // Gems: a ruby in the middle, sapphires and emeralds either side.
    const gem = (x: number, y: number, rx: number, ry: number, light: string, mid: string, dark: string) => {
      ctx.beginPath();
      ctx.ellipse(x, y, rx + 5, ry + 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = "#fbe08a";
      ctx.fill();
      ctx.strokeStyle = "#8a5807";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fillStyle = radial(
        ctx,
        x,
        y,
        Math.max(rx, ry) * 1.1,
        [
          [0, light],
          [0.5, mid],
          [1, dark],
        ],
        x - rx * 0.3,
        y - ry * 0.35,
        1,
      );
      ctx.fill();
      // Facet lines and a glint.
      ctx.strokeStyle = "rgba(255,255,255,0.25)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - rx * 0.6, y);
      ctx.lineTo(x, y - ry * 0.6);
      ctx.lineTo(x + rx * 0.6, y);
      ctx.lineTo(x, y + ry * 0.6);
      ctx.closePath();
      ctx.stroke();
      sheen(ctx, x - rx * 0.35, y - ry * 0.4, rx * 0.35, ry * 0.22, -0.4, 0.9);
    };
    gem(260, 332, 34, 25, "#ff9a9a", "#d4102c", "#5e000f");
    gem(170, 332, 21, 17, "#9fd0ff", "#1f5fd6", "#0a1f5c");
    gem(350, 332, 21, 17, "#9fd0ff", "#1f5fd6", "#0a1f5c");
    gem(104, 332, 16, 14, "#a8f5c4", "#14a25a", "#04401f");
    gem(416, 332, 16, 14, "#a8f5c4", "#14a25a", "#04401f");
    // A diamond in the middle point.
    ctx.beginPath();
    ctx.moveTo(260, 140);
    ctx.lineTo(288, 180);
    ctx.lineTo(260, 222);
    ctx.lineTo(232, 180);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, 232, 140, 288, 222, [
      [0, "#ffffff"],
      [0.45, "#c9ecff"],
      [1, "#5c9fd6"],
    ]);
    ctx.fill();
    ctx.strokeStyle = "#8a5807";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(232, 180);
    ctx.lineTo(288, 180);
    ctx.moveTo(260, 140);
    ctx.lineTo(260, 222);
    ctx.stroke();
    // Gold balls on the points.
    tips.forEach(([x, y], i) => {
      const r = i === 2 ? 20 : i % 2 ? 17 : 15;
      ctx.beginPath();
      ctx.arc(x, y - r * 0.6, r, 0, Math.PI * 2);
      ctx.fillStyle = radial(
        ctx,
        x,
        y - r * 0.6,
        r,
        [
          [0, "#fffbe0"],
          [0.4, "#f6cf55"],
          [1, "#93600a"],
        ],
        x - r * 0.35,
        y - r * 0.95,
        1,
      );
      ctx.fill();
      ctx.strokeStyle = "#7a4d06";
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    // Glints down the lit side of the points.
    sheen(ctx, 205, 200, 8, 46, 0.42, 0.55);
    sheen(ctx, 112, 222, 6, 34, 0.35, 0.4);
  },
};

// ---- Hearts, blush and tears -------------------------------------------------------------------------------------

const HEART: Outline = {
  start: [110, 60],
  segments: [
    [
      [110, 30],
      [85, 8],
      [58, 10],
    ],
    [
      [25, 12],
      [8, 40],
      [10, 72],
    ],
    [
      [14, 120],
      [70, 160],
      [110, 192],
    ],
    [
      [150, 160],
      [206, 120],
      [210, 72],
    ],
    [
      [212, 40],
      [195, 12],
      [162, 10],
    ],
    [
      [135, 8],
      [110, 30],
      [110, 60],
    ],
  ],
};

function heartArt(name: string, light: string, mid: string, deep: string, rim: string): Art {
  return {
    name,
    width: 220,
    height: 214,
    draw(ctx) {
      const pts = sample(HEART);
      dropShadow(ctx, pts, "rgba(90,0,30,0.3)", 10, 6);
      path(ctx, pts);
      ctx.fillStyle = radial(
        ctx,
        110,
        100,
        150,
        [
          [0, light],
          [0.4, mid],
          [1, deep],
        ],
        74,
        56,
        4,
      );
      ctx.fill();
      innerShadow(ctx, pts, rim, 16, 0, -4);
      sheen(ctx, 60, 52, 24, 14, -0.65, 0.85);
      sheen(ctx, 90, 36, 7, 5, 0, 0.7);
      sheen(ctx, 160, 120, 12, 6, -0.8, 0.25);
    },
  };
}

const heart = heartArt("heart", "#ffa3bd", "#ff3f6f", "#c3123f", "rgba(110,0,30,0.45)");
const heartPink = heartArt("heartPink", "#ffe0ea", "#ff8db4", "#e2427f", "rgba(150,20,70,0.4)");

const blush: Art = {
  name: "blush",
  width: 200,
  height: 130,
  draw(ctx) {
    ctx.save();
    ctx.translate(100, 65);
    ctx.scale(1, 0.58);
    ctx.beginPath();
    ctx.arc(0, 0, 96, 0, Math.PI * 2);
    ctx.fillStyle = radial(ctx, 0, 0, 96, [
      [0, "rgba(255,84,124,0.6)"],
      [0.55, "rgba(255,96,134,0.32)"],
      [1, "rgba(255,110,145,0)"],
    ]);
    ctx.fill();
    ctx.restore();
    // Three little shy strokes.
    ctx.strokeStyle = "rgba(226,58,104,0.55)";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const x = 74 + i * 22;
      ctx.beginPath();
      ctx.moveTo(x + 7, 52);
      ctx.lineTo(x - 5, 78);
      ctx.stroke();
    }
  },
};

const TEAR: Outline = {
  start: [50, 8],
  segments: [
    [
      [62, 40],
      [88, 70],
      [88, 100],
    ],
    [
      [88, 125],
      [70, 142],
      [50, 142],
    ],
    [
      [30, 142],
      [12, 125],
      [12, 100],
    ],
    [
      [12, 70],
      [38, 40],
      [50, 8],
    ],
  ],
};

const tear: Art = {
  name: "tear",
  width: 100,
  height: 156,
  draw(ctx) {
    const pts = sample(TEAR);
    dropShadow(ctx, pts, "rgba(0,40,90,0.25)", 6, 3);
    path(ctx, pts);
    ctx.fillStyle = linear(ctx, 0, 8, 0, 142, [
      [0, "rgba(186,232,255,0.8)"],
      [1, "rgba(84,166,246,0.9)"],
    ]);
    ctx.fill();
    ctx.save();
    path(ctx, pts);
    ctx.clip();
    ctx.fillStyle = radial(ctx, 56, 108, 34, [
      [0, "rgba(230,248,255,0.65)"],
      [1, "rgba(230,248,255,0)"],
    ]);
    ctx.fillRect(0, 0, 100, 156);
    ctx.restore();
    path(ctx, pts);
    ctx.strokeStyle = "rgba(28,98,190,0.6)";
    ctx.lineWidth = 3;
    ctx.stroke();
    sheen(ctx, 35, 92, 9, 17, 0.3, 0.95);
    sheen(ctx, 66, 124, 5, 4, 0, 0.7);
  },
};

// A wet trail down the cheek, stretched between the eye and a falling tear.
const tearTrail: Art = {
  name: "tearTrail",
  width: 40,
  height: 256,
  draw(ctx) {
    ctx.fillStyle = linear(ctx, 0, 0, 40, 0, [
      [0, "rgba(170,220,255,0)"],
      [0.35, "rgba(170,220,255,0.55)"],
      [0.5, "rgba(225,245,255,0.75)"],
      [0.65, "rgba(150,205,250,0.55)"],
      [1, "rgba(150,205,250,0)"],
    ]);
    ctx.fillRect(0, 0, 40, 256);
    ctx.fillStyle = "rgba(255,255,255,0.7)";
    ctx.fillRect(15, 0, 3, 256);
    // Fade in and out along its length.
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = linear(ctx, 0, 0, 0, 256, [
      [0, "rgba(0,0,0,0)"],
      [0.12, "rgba(0,0,0,1)"],
      [0.8, "rgba(0,0,0,0.85)"],
      [1, "rgba(0,0,0,0)"],
    ]);
    ctx.fillRect(0, 0, 40, 256);
    ctx.globalCompositeOperation = "source-over";
  },
};

// ---- Water, light and sparkle ------------------------------------------------------------------------------------

const bubble: Art = {
  name: "bubble",
  width: 128,
  height: 128,
  draw(ctx) {
    ctx.beginPath();
    ctx.arc(64, 64, 58, 0, Math.PI * 2);
    ctx.fillStyle = radial(ctx, 64, 64, 58, [
      [0, "rgba(255,255,255,0.04)"],
      [0.72, "rgba(190,240,255,0.1)"],
      [0.93, "rgba(220,250,255,0.5)"],
      [1, "rgba(255,255,255,0.15)"],
    ]);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.6)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.lineCap = "round";
    ctx.strokeStyle = "rgba(255,255,255,0.92)";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(64, 64, 44, Math.PI * 1.1, Math.PI * 1.42);
    ctx.stroke();
    ctx.strokeStyle = "rgba(200,255,250,0.4)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(64, 64, 46, Math.PI * 0.1, Math.PI * 0.4);
    ctx.stroke();
    sheen(ctx, 44, 40, 7, 6, 0, 0.9);
  },
};

// A soft round light: bright in the middle, gone at the edge. Tinted per use.
const glow: Art = {
  name: "glow",
  width: 128,
  height: 128,
  draw(ctx) {
    ctx.beginPath();
    ctx.arc(64, 64, 63, 0, Math.PI * 2);
    ctx.fillStyle = radial(ctx, 64, 64, 63, [
      [0, "rgba(255,255,255,1)"],
      [0.2, "rgba(255,255,255,0.6)"],
      [0.45, "rgba(255,255,255,0.22)"],
      [0.72, "rgba(255,255,255,0.06)"],
      [1, "rgba(255,255,255,0)"],
    ]);
    ctx.fill();
  },
};

// A four-pointed twinkle. Tinted per use.
const sparkle: Art = {
  name: "sparkle",
  width: 128,
  height: 128,
  draw(ctx) {
    ctx.beginPath();
    ctx.arc(64, 64, 26, 0, Math.PI * 2);
    ctx.fillStyle = radial(ctx, 64, 64, 26, [
      [0, "rgba(255,255,255,1)"],
      [0.4, "rgba(255,255,255,0.45)"],
      [1, "rgba(255,255,255,0)"],
    ]);
    ctx.fill();
    const ray = (angle: number, length: number, width: number) => {
      ctx.save();
      ctx.translate(64, 64);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(-length, 0);
      ctx.quadraticCurveTo(0, -width, length, 0);
      ctx.quadraticCurveTo(0, width, -length, 0);
      ctx.fillStyle = linear(ctx, -length, 0, length, 0, [
        [0, "rgba(255,255,255,0)"],
        [0.5, "rgba(255,255,255,1)"],
        [1, "rgba(255,255,255,0)"],
      ]);
      ctx.fill();
      ctx.restore();
    };
    ray(0, 62, 9);
    ray(Math.PI / 2, 62, 9);
    ray(Math.PI / 4, 30, 5);
    ray(-Math.PI / 4, 30, 5);
  },
};

// A soft out-of-focus disc of light, brighter at the rim, as a lens draws a speck of light. Tinted per use.
const bokeh: Art = {
  name: "bokeh",
  width: 96,
  height: 96,
  draw(ctx) {
    ctx.beginPath();
    ctx.arc(48, 48, 45, 0, Math.PI * 2);
    ctx.fillStyle = radial(ctx, 48, 48, 45, [
      [0, "rgba(255,255,255,0.32)"],
      [0.82, "rgba(255,255,255,0.42)"],
      [0.93, "rgba(255,255,255,0.75)"],
      [1, "rgba(255,255,255,0)"],
    ]);
    ctx.fill();
  },
};

// ---- Karaoke -----------------------------------------------------------------------------------------------------

// A handheld microphone, the ball of its grille at the top (centre 120, 112) and the handle running down.
const microphone: Art = {
  name: "microphone",
  width: 240,
  height: 660,
  draw(ctx) {
    const cx = 120;
    const cy = 112;
    const r = 100;
    // Handle, narrowing toward the end.
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.45)";
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    ctx.beginPath();
    ctx.moveTo(cx - 48, 236);
    ctx.lineTo(cx + 48, 236);
    ctx.lineTo(cx + 30, 630);
    ctx.quadraticCurveTo(cx, 648, cx - 30, 630);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, cx - 48, 0, cx + 48, 0, [
      [0, "#0c0c0c"],
      [0.28, "#3a3a3d"],
      [0.42, "#66666b"],
      [0.6, "#232325"],
      [1, "#070707"],
    ]);
    ctx.fill();
    ctx.restore();
    // A switch on the handle.
    ctx.fillStyle = "#1c1c1e";
    ctx.fillRect(cx - 12, 330, 24, 52);
    ctx.fillStyle = "#ff3d8b";
    ctx.fillRect(cx - 8, 336, 16, 18);
    // The collar between grille and handle, with a pink band.
    ctx.beginPath();
    ctx.moveTo(cx - 64, 196);
    ctx.lineTo(cx + 64, 196);
    ctx.lineTo(cx + 50, 244);
    ctx.lineTo(cx - 50, 244);
    ctx.closePath();
    ctx.fillStyle = linear(ctx, cx - 64, 0, cx + 64, 0, [
      [0, "#5a5a5e"],
      [0.3, "#d9d9de"],
      [0.45, "#ffffff"],
      [0.65, "#9a9aa0"],
      [1, "#3c3c40"],
    ]);
    ctx.fill();
    ctx.fillStyle = linear(ctx, cx - 60, 0, cx + 60, 0, [
      [0, "#a3125a"],
      [0.4, "#ff5aa0"],
      [1, "#8a0c4a"],
    ]);
    ctx.fillRect(cx - 58, 214, 116, 12);
    // The grille: a metal ball with a mesh of holes that shrink toward its rim.
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.4)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = radial(
      ctx,
      cx,
      cy,
      r * 1.05,
      [
        [0, "#f6f6f8"],
        [0.38, "#c3c3c8"],
        [0.78, "#77777d"],
        [1, "#3e3e42"],
      ],
      cx - 38,
      cy - 44,
      4,
    );
    ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
    ctx.clip();
    for (let row = 0, y = cy - r; y <= cy + r; row++, y += 8.5) {
      for (let x = cx - r + (row % 2 ? 4.25 : 0); x <= cx + r; x += 8.5) {
        const dx = (x - cx) / r;
        const dy = (y - cy) / r;
        const d = dx * dx + dy * dy;
        if (d >= 1) continue;
        const facing = Math.sqrt(1 - d);
        ctx.fillStyle = `rgba(28,28,32,${0.35 + 0.3 * facing})`;
        ctx.beginPath();
        ctx.arc(x, y, 2.6 * Math.sqrt(facing), 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // The seam around the middle of the ball.
    ctx.strokeStyle = "rgba(235,235,240,0.75)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8, r, 20, 0, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
    sheen(ctx, cx - 36, cy - 42, 34, 24, -0.6, 0.8);
    sheen(ctx, cx + 54, cy + 50, 14, 8, -0.6, 0.25);
  },
};

const noteSingle: Art = {
  name: "noteSingle",
  width: 140,
  height: 190,
  draw(ctx) {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(48, 148, 34, 25, -0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(74, 30, 9, 120);
    ctx.beginPath();
    ctx.moveTo(78, 26);
    ctx.bezierCurveTo(100, 52, 136, 70, 114, 122);
    ctx.bezierCurveTo(120, 88, 102, 74, 82, 66);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },
};

const noteDouble: Art = {
  name: "noteDouble",
  width: 190,
  height: 190,
  draw(ctx) {
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(42, 152, 30, 22, -0.38, 0, Math.PI * 2);
    ctx.ellipse(138, 130, 30, 22, -0.38, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(64, 34, 9, 118);
    ctx.fillRect(160, 14, 9, 116);
    ctx.beginPath();
    ctx.moveTo(64, 30);
    ctx.lineTo(169, 8);
    ctx.lineTo(169, 36);
    ctx.lineTo(64, 58);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },
};

// ---- Confetti ----------------------------------------------------------------------------------------------------

// A strip of paper, shaded across as if a little curled. Tinted per piece.
const confettiStrip: Art = {
  name: "confettiStrip",
  width: 44,
  height: 84,
  draw(ctx) {
    ctx.beginPath();
    ctx.roundRect(4, 4, 36, 76, 3);
    ctx.fillStyle = linear(ctx, 4, 0, 40, 0, [
      [0, "#d8d8d8"],
      [0.45, "#ffffff"],
      [1, "#bdbdbd"],
    ]);
    ctx.fill();
  },
};

const confettiDot: Art = {
  name: "confettiDot",
  width: 64,
  height: 64,
  draw(ctx) {
    ctx.beginPath();
    ctx.arc(32, 32, 28, 0, Math.PI * 2);
    ctx.fillStyle = radial(
      ctx,
      32,
      32,
      30,
      [
        [0, "#ffffff"],
        [0.7, "#ececec"],
        [1, "#bcbcbc"],
      ],
      24,
      22,
      2,
    );
    ctx.fill();
  },
};

const confettiStar: Art = {
  name: "confettiStar",
  width: 72,
  height: 72,
  draw(ctx) {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 14 : 33;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = 36 + Math.cos(a) * r;
      const y = 38 + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.lineJoin = "round";
    ctx.fillStyle = radial(ctx, 36, 38, 34, [
      [0, "#ffffff"],
      [1, "#d0d0d0"],
    ]);
    ctx.fill();
  },
};

// A curly streamer: a ribbon twisting as it falls, darker where it turns away.
const streamer: Art = {
  name: "streamer",
  width: 80,
  height: 280,
  draw(ctx) {
    for (let y = 8; y < 272; y += 1) {
      const phase = y * 0.055;
      const x = 40 + Math.sin(phase) * 20;
      const facing = Math.abs(Math.cos(phase));
      const shade = Math.round(150 + 105 * facing);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.fillRect(x - 3 - 6 * facing, y, 6 + 12 * facing, 1.6);
    }
  },
};

// Every picture the effects use, by name; each effect lists the ones it needs.
export const ART = {
  puppyEar,
  dogNose,
  tongue,
  catEar,
  catNose,
  whiskers,
  sunglasses,
  sunglassesArm,
  crown,
  heart,
  heartPink,
  blush,
  tear,
  tearTrail,
  bubble,
  glow,
  sparkle,
  bokeh,
  microphone,
  noteSingle,
  noteDouble,
  confettiStrip,
  confettiDot,
  confettiStar,
  streamer,
} satisfies Record<string, Art>;

export type ArtName = keyof typeof ART;
