// GLSL for the passes every look is built from: copying, measuring brightness (and where the person is), the low-light
// lift and skin touch-up, studio light, shrinking and blurring, cleaning up the person mask, and putting the person
// over a blur or a picture.
//
// Every texture here is stored the way pictures are: row 0 is the top of the picture, so v_uv (0, 0) is the top-left
// corner in every pass. Only the last pass, which draws into the canvas (whose row 0 is the bottom), flips (u_flipY).
// The last pass also takes the framing (u_view): which part of the picture fills the frame, for Center me.

export const VERTEX = `#version 300 es
layout(location = 0) in vec2 a_pos;
uniform float u_flipY;
// The part of the picture shown: its top-left corner and its width and height, in picture coordinates. (0, 0, 1, 1) is
// all of it; anything else zooms in.
uniform vec4 u_view;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  v_uv.y = mix(v_uv.y, 1.0 - v_uv.y, u_flipY);
  v_uv = u_view.xy + v_uv * u_view.zw;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

// Shared by every fragment shader.
export const COMMON = `#version 300 es
precision highp float;
precision highp int;
in vec2 v_uv;
out vec4 outColor;
float luma(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
vec3 withSaturation(vec3 c, float s) { return mix(vec3(luma(c)), c, s); }
vec3 withContrast(vec3 c, float k) { return (c - 0.5) * k + 0.5; }
vec3 screen(vec3 a, vec3 b) { return 1.0 - (1.0 - a) * (1.0 - b); }
float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
`;

// The brightening curve of low light and studio light: raises shadows and midtones and leaves white at white, so a
// lamp in the room doesn't burn out. s is how much, 0 to 1.
const LIFT = `
vec3 liftCurve(vec3 x, float s) {
  vec3 g = pow(max(x, vec3(0.0)), vec3(mix(1.0, 0.62, s)));
  float a = 1.15 * s;
  return g * (1.0 + a) / (1.0 + a * g);
}
`;

// Where the person is at a pixel, from the person mask. The mask is much smaller than the picture, so each pixel takes
// it from the 3 by 3 nearest mask cells, trusting the cells whose colour matches its own (a joint bilateral upsample):
// the edge then follows hair and shoulders rather than the mask's coarse grid.
const PERSON_AT = `
uniform sampler2D u_mask;
uniform sampler2D u_guide;
uniform vec2 u_maskSize;
float personAt(vec2 uv, vec3 here) {
  vec2 pf = uv * u_maskSize - 0.5;
  vec2 base = floor(pf + 0.5);
  float sum = 0.0;
  float total = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 q = base + vec2(float(i), float(j));
      vec2 d = q - pf;
      ivec2 qi = ivec2(clamp(q, vec2(0.0), u_maskSize - 1.0));
      vec3 g = texelFetch(u_guide, qi, 0).rgb - here;
      float w = exp(-dot(d, d) * 0.9) * exp(-dot(g, g) * 18.0) + 1e-4;
      sum += texelFetch(u_mask, qi, 0).r * w;
      total += w;
    }
  }
  return sum / total;
}
`;

// Straight copy, for when nothing else draws into the canvas.
export const COPY = `${COMMON}
uniform sampler2D u_src;
void main() { outColor = vec4(texture(u_src, v_uv).rgb, 1.0); }`;

// One cell of a coarse grid over the picture, read back a few times a second: its average brightness (r), its brightest
// spot (g), how much of it is the person (b) and the person's brightness weighted by that (a). They decide how much the
// low-light lift and studio light do, how bright a background picture should be, and where Center me frames.
export const MEASURE = `${COMMON}
uniform sampler2D u_src;
uniform sampler2D u_mask;
uniform float u_hasMask;
uniform vec2 u_cell;
void main() {
  float sum = 0.0;
  float top = 0.0;
  float person = 0.0;
  float personLight = 0.0;
  for (int y = 0; y < 4; y++) {
    for (int x = 0; x < 4; x++) {
      vec2 p = v_uv + (vec2(float(x), float(y)) - 1.5) * 0.25 * u_cell;
      float l = luma(texture(u_src, p).rgb);
      float m = u_hasMask > 0.5 ? texture(u_mask, p).r : 0.0;
      sum += l;
      top = max(top, l);
      person += m;
      personLight += l * m;
    }
  }
  outColor = vec4(sum / 16.0, top, person / 16.0, personLight / 16.0);
}`;

// Low light and touch-up in one pass over the camera picture.
// - An edge-keeping blur (a bilateral filter: nearby pixels count only if their colour is close) smooths skin for
//   touch-up and evens out the grain that brightening a dark picture brings up. Sharp edges such as eyes, lashes, brows,
//   lips and the outline of the face differ too much in colour to be blurred over, so they stay crisp; hair and the
//   whites of the eyes aren't skin-coloured, so they aren't smoothed at all.
// - Smoothed skin gets its finest texture back (the difference between each pixel and its nearest neighbours: pores,
//   the grain of the skin), so it is evened, never plastic. u_keep says how much.
// - With the person mask (the segmenter running for a background or studio light), only the person is smoothed, not a
//   wooden wall that happens to be skin-coloured.
// - The low-light lift raises shadows and midtones (u_lift says how much; 0 in a bright room).
export const ADJUST = `${COMMON}${LIFT}
uniform sampler2D u_src;
uniform sampler2D u_mask;
uniform float u_useMask;
uniform vec2 u_texel;
uniform float u_radius;
uniform float u_rangeSigma;
uniform float u_denoise;
uniform float u_smooth;
uniform float u_keep;
uniform float u_lift;
uniform float u_blackPoint;

const vec2 TAPS[24] = vec2[24](
  vec2(0.33, 0.0), vec2(0.233, 0.233), vec2(0.0, 0.33), vec2(-0.233, 0.233),
  vec2(-0.33, 0.0), vec2(-0.233, -0.233), vec2(0.0, -0.33), vec2(0.233, -0.233),
  vec2(0.61, 0.253), vec2(0.253, 0.61), vec2(-0.253, 0.61), vec2(-0.61, 0.253),
  vec2(-0.61, -0.253), vec2(-0.253, -0.61), vec2(0.253, -0.61), vec2(0.61, -0.253),
  vec2(1.0, 0.0), vec2(0.707, 0.707), vec2(0.0, 1.0), vec2(-0.707, 0.707),
  vec2(-1.0, 0.0), vec2(-0.707, -0.707), vec2(0.0, -1.0), vec2(0.707, -0.707)
);

vec3 edgeKeepingBlur(vec3 c) {
  vec3 sum = c;
  float total = 1.0;
  float k = 1.0 / (2.0 * u_rangeSigma * u_rangeSigma);
  for (int i = 0; i < 24; i++) {
    vec2 off = TAPS[i];
    vec3 s = texture(u_src, v_uv + off * u_radius * u_texel).rgb;
    vec3 d = s - c;
    float w = exp(-dot(d, d) * (1.0 / 3.0) * k) * (1.0 - 0.4 * length(off));
    sum += s * w;
    total += w;
  }
  return sum / total;
}

// How likely a colour is skin, from where it falls in YCbCr (any skin tone, mostly by hue).
float skinLikelihood(vec3 c) {
  float y = luma(c);
  float cb = 0.5 + dot(c, vec3(-0.168736, -0.331264, 0.5));
  float cr = 0.5 + dot(c, vec3(0.5, -0.418688, -0.081312));
  vec2 d = (vec2(cb, cr) - vec2(0.41, 0.595)) / vec2(0.085, 0.07);
  return (1.0 - smoothstep(0.7, 1.3, length(d))) * smoothstep(0.08, 0.22, y);
}

vec3 lift(vec3 x, float s) {
  x = max(x - u_blackPoint, 0.0) / (1.0 - u_blackPoint);
  return liftCurve(x, s);
}

void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  vec3 lifted = u_lift > 0.0 ? lift(c, u_lift) : c;
  float skin = 0.0;
  if (u_smooth > 0.0) {
    skin = u_smooth * skinLikelihood(lifted);
    if (u_useMask > 0.5) skin *= smoothstep(0.3, 0.7, texture(u_mask, v_uv).r);
  }
  float amount = max(u_denoise, skin);
  vec3 r = c;
  if (amount > 0.004) {
    r = mix(c, edgeKeepingBlur(c), amount);
    if (skin > 0.004) {
      vec3 near = texture(u_src, v_uv + vec2(u_texel.x, 0.0)).rgb + texture(u_src, v_uv - vec2(u_texel.x, 0.0)).rgb
                + texture(u_src, v_uv + vec2(0.0, u_texel.y)).rgb + texture(u_src, v_uv - vec2(0.0, u_texel.y)).rgb;
      r += (c - near * 0.25) * u_keep * skin;
    }
  }
  if (u_lift > 0.0) {
    r = lift(r, u_lift);
    r = withSaturation(r, 1.0 + 0.08 * u_lift);
  }
  // Touched-up skin is a touch brighter and warmer, as a beauty light makes it.
  if (skin > 0.0) r = mix(r, screen(r, vec3(0.05, 0.038, 0.03)), skin);
  outColor = vec4(clamp(r, 0.0, 1.0), 1.0);
}`;

// Studio light: what a soft key light in front of the person would do.
// - The light on the person is evened out: u_light is their picture blurred widely over their own outline only (alpha
//   is the weight), i.e. how the light falls across them rather than what colour they are. Where it is weaker than
//   their average (the side away from a window) it is raised; where stronger, held back a little. Only the light
//   changes, so the features keep their shape, and the evening is capped so dark hair isn't greyed.
// - Then they are lifted toward a good exposure (u_gain, from their measured brightness), with highlights rolled off,
//   and given a touch of warmth. The lift scales the brightness and keeps each colour's hue, so shadows don't pick up
//   a colour cast.
// - The room is lifted much less and dimmed a little (u_dim), and a bright window's highlights are held back (more
//   the more it is dimmed), so the eye goes to the person and a backlit person no longer reads as a silhouette.
// - Nothing here follows the person's exact outline. The light falls off smoothly from them (the mask's coarse levels),
//   as a real light's does, lighting the wall just behind them a little too. A cut-out would give every miss of the
//   mask (a wisp of hair, a strip of cheek) a bright or dark rim; a smooth falloff can't.
export const STUDIO = `${COMMON}${LIFT}
uniform sampler2D u_src;
uniform sampler2D u_mask;
uniform sampler2D u_light;
uniform float u_level;
uniform float u_gain;
uniform float u_dim;
// Brightens by the lift curve's effect on the brightness, keeping each colour's hue.
vec3 brighten(vec3 c, float s) {
  float l = luma(c);
  float lifted = luma(liftCurve(vec3(l), s));
  vec3 r = c * min(lifted / max(l, 0.004), 2.2);
  return r / (1.0 + 0.5 * max(max(r.r, max(r.g, r.b)) - 0.9, 0.0));
}
void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  // How much of the light reaches here: 1 on the person, falling off over a tenth of the picture around them.
  float spot = smoothstep(0.0, 0.75, textureLod(u_mask, v_uv, 4.2).r);
  vec4 b = texture(u_light, v_uv);
  float local = luma(b.rgb / max(b.a, 0.02));
  float even = clamp(pow(u_level / max(local, 0.03), 0.45), 0.85, 1.4);
  vec3 p = c * mix(1.0, even, 0.75 * smoothstep(0.05, 0.4, b.a) * spot);
  p = brighten(p, u_gain * mix(0.45, 1.0, spot));
  p *= mix(vec3(1.0), vec3(1.02, 1.0, 0.985), spot);
  float dim = u_dim * (1.0 - spot);
  p *= 1.0 - dim;
  p = p / (1.0 + 2.0 * dim * max(p - 0.5, 0.0));
  outColor = vec4(clamp(p, 0.0, 1.0), 1.0);
}`;

// Halves the picture (each output pixel averages a 4 by 4 patch). With u_weigh the parts are weighted by the person
// mask and the weight kept in alpha: 1 counts the background and barely the person (a blurred background then has no
// halo of the person in it), -1 counts the person only (for studio light's picture of the light on them).
export const SHRINK = `${COMMON}
uniform sampler2D u_src;
uniform vec2 u_srcTexel;
uniform sampler2D u_mask;
uniform float u_weigh;
void main() {
  vec2 o = u_srcTexel;
  vec4 s = texture(u_src, v_uv + vec2(-o.x, -o.y)) + texture(u_src, v_uv + vec2(o.x, -o.y))
         + texture(u_src, v_uv + vec2(-o.x, o.y)) + texture(u_src, v_uv + vec2(o.x, o.y));
  s *= 0.25;
  if (u_weigh > 0.5) {
    float w = max(1.0 - texture(u_mask, v_uv).r, 0.02);
    s = vec4(s.rgb * w, w);
  } else if (u_weigh < -0.5) {
    float w = texture(u_mask, v_uv).r;
    s = vec4(s.rgb * w, w);
  }
  outColor = s;
}`;

// One direction of a Gaussian blur (run once across, once down). Pairs of neighbouring taps are read with one linear
// fetch, so 8 fetches each side reach 16 pixels out. All four channels are blurred, so a mask-weighted picture stays
// weighted.
export const BLUR = `${COMMON}
uniform sampler2D u_src;
uniform vec2 u_step;
uniform float u_sigma;
void main() {
  float k = 1.0 / (2.0 * u_sigma * u_sigma);
  vec4 sum = texture(u_src, v_uv);
  float total = 1.0;
  for (int i = 0; i < 8; i++) {
    float a = float(2 * i + 1);
    float b = a + 1.0;
    float wa = exp(-a * a * k);
    float wb = exp(-b * b * k);
    float w = wa + wb;
    float off = (a * wa + b * wb) / w;
    sum += (texture(u_src, v_uv + u_step * off) + texture(u_src, v_uv - u_step * off)) * w;
    total += 2.0 * w;
  }
  outColor = sum / total;
}`;

// Folds the segmenter's newest mask into the running one. Small changes (the model flickering on hair or an
// armrest) are taken slowly, big ones (the person moving) quickly, so edges stay calm without lagging behind.
// The segmenter's texture may be a float texture that can't be filtered, so it is read texel by texel.
export const MASK_UPDATE = `${COMMON}
uniform sampler2D u_raw;
uniform ivec2 u_rawSize;
uniform float u_rawFlipY;
uniform sampler2D u_prev;
uniform float u_fresh;
float rawAt(ivec2 p) { return texelFetch(u_raw, clamp(p, ivec2(0), u_rawSize - 1), 0).r; }
void main() {
  vec2 uv = v_uv;
  uv.y = mix(uv.y, 1.0 - uv.y, u_rawFlipY);
  vec2 pf = uv * vec2(u_rawSize) - 0.5;
  ivec2 p = ivec2(floor(pf));
  vec2 f = fract(pf);
  float raw = mix(mix(rawAt(p), rawAt(p + ivec2(1, 0)), f.x), mix(rawAt(p + ivec2(0, 1)), rawAt(p + ivec2(1, 1)), f.x), f.y);
  raw = clamp(raw, 0.0, 1.0);
  float prev = texture(u_prev, v_uv).r;
  float speed = mix(0.4, 0.92, smoothstep(0.12, 0.45, abs(raw - prev)));
  float m = u_fresh > 0.5 ? raw : mix(prev, raw, speed);
  outColor = vec4(m, 0.0, 0.0, 1.0);
}`;

// The camera picture at the mask's size, for matching mask edges to the real edges in the picture.
export const GUIDE = `${COMMON}
uniform sampler2D u_src;
uniform vec2 u_cell;
void main() {
  vec2 o = u_cell * 0.25;
  vec3 s = texture(u_src, v_uv + vec2(-o.x, -o.y)).rgb + texture(u_src, v_uv + vec2(o.x, -o.y)).rgb
         + texture(u_src, v_uv + vec2(-o.x, o.y)).rgb + texture(u_src, v_uv + vec2(o.x, o.y)).rgb;
  outColor = vec4(s * 0.25, 1.0);
}`;

// The person's outline, refined against the camera picture with a guided filter (He, Sun and Tang; the fast version
// from He and Sun 2015). The segmenter's mask is coarse (each cell is several pixels) and doesn't know where a shoulder
// or a strand of hair really ends; scaling it up, even smoothly, gives soft blobs or stair-steps. Instead, over each small
// window of the mask, the mask is fitted as a linear function of the picture's colour there (mask = a . colour + b), and
// the full-size picture is then put through that function: where the person's colour differs from the wall's, the
// edge lands exactly on the picture's own edge, to the pixel; where they are the same colour (a white shirt on a pale
// wall) the fit falls back to the smooth mask. u_eps says how strongly the fit leans on the colour.
//
// Pass 1 fits a and b for each mask cell over the (2R+1)-cell window around it, from the picture at the mask's size.
export const EDGE_FIT = `${COMMON}
uniform sampler2D u_guide;
uniform sampler2D u_mask;
uniform float u_eps;
const int R = 3;
void main() {
  ivec2 size = textureSize(u_guide, 0);
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec3 mI = vec3(0.0);
  vec3 mIp = vec3(0.0);
  vec3 sq = vec3(0.0);
  vec3 cross = vec3(0.0);
  float mp = 0.0;
  for (int j = -R; j <= R; j++) {
    for (int i = -R; i <= R; i++) {
      ivec2 q = clamp(at + ivec2(i, j), ivec2(0), size - 1);
      vec3 c = texelFetch(u_guide, q, 0).rgb;
      // Firmed up first: where the segmenter is unsure (a desk under the arms, a white shirt on a pale wall) the fit
      // then settles on one side of the colour edge instead of leaving a half-see-through smear.
      float p = smoothstep(0.25, 0.75, texelFetch(u_mask, q, 0).r);
      mI += c;
      mp += p;
      mIp += c * p;
      sq += c * c;
      cross += c.rrg * c.gbb;
    }
  }
  float n = float((2 * R + 1) * (2 * R + 1));
  mI /= n;
  mp /= n;
  mIp /= n;
  sq /= n;
  cross /= n;
  vec3 v = sq - mI * mI + u_eps;
  vec3 k = cross - mI.rrg * mI.gbb;
  mat3 s = mat3(v.x, k.x, k.y, k.x, v.y, k.z, k.y, k.z, v.z);
  vec3 a = inverse(s) * (mIp - mI * mp);
  outColor = vec4(a, mp - dot(a, mI));
}`;

// Pass 2 averages each cell's a and b over a slightly wider window, so the fits of neighbouring windows blend into one
// smooth function of position and an edge the colours can't settle (a white shirt on a pale wall) comes out as a
// smooth curve rather than the mask's steps. The composite then reads them with linear filtering at full size.
export const EDGE_SMOOTH = `${COMMON}
uniform sampler2D u_src;
const int R = 3;
void main() {
  ivec2 size = textureSize(u_src, 0);
  ivec2 at = ivec2(gl_FragCoord.xy);
  vec4 sum = vec4(0.0);
  for (int j = -R; j <= R; j++) {
    for (int i = -R; i <= R; i++) sum += texelFetch(u_src, clamp(at + ivec2(i, j), ivec2(0), size - 1), 0);
  }
  outColor = sum / float((2 * R + 1) * (2 * R + 1));
}`;

// The person over the new background, made to look as if they are in it rather than pasted on:
// - The edge follows the picture's own edges (the guided filter's a and b in u_edges, see EDGE_FIT), averaged over a
//   couple of pixels so it is feathered and never jagged. The mask itself was already steadied over time as it came in
//   (MASK_UPDATE), so the edge doesn't shimmer. Without half-float targets the edge falls back to personAt.
// - The mask can still run a pixel or two wide in places, so the pixels along the edge are partly the camera's own
//   background (a light rim round a jaw or a shoulder against a white wall, which would show against a darker room).
//   They take their colour from a few pixels further inside the person instead (along the mask's slope), the more the
//   nearer the edge, so no fringe of the old background is carried onto the new one.
// - blur (u_mode 0): the background is the frame blurred with the person left out, so no halo; u_dim darkens it for
//   studio light.
// - picture (u_mode 1): drawn to cover the frame, softened a little more like a lens would, matched to the room's
//   brightness (u_sceneGain), with a faint grain like the camera's. The person takes on a little of the room's colour
//   (as light bouncing off its walls would give them), the room's light wraps onto their edge, and the room is a shade
//   darker right behind them, as a person standing in it would shade it.
export const COMPOSITE = `${COMMON}${PERSON_AT}
uniform sampler2D u_fg;
uniform vec2 u_size;
uniform float u_mode;
uniform sampler2D u_blur;
uniform sampler2D u_scene;
uniform vec2 u_sceneScale;
uniform float u_sceneGain;
uniform float u_dim;
uniform float u_time;
uniform sampler2D u_edges;
uniform float u_guided;

// The edge filter's answer at a point, from the picture's colour there.
float edgeAt(vec2 uv) {
  vec4 ab = texture(u_edges, uv);
  return dot(ab.rgb, texture(u_fg, uv).rgb) + ab.a;
}

void main() {
  vec3 fg = texture(u_fg, v_uv).rgb;
  float m;
  float a;
  if (u_guided > 0.5) {
    // The filter's a and b barely change over a pixel, so they are read once and the colour is averaged over a
    // couple of pixels: the feather.
    vec2 o = 0.8 / u_size;
    vec3 around = texture(u_fg, v_uv + vec2(-o.x, -o.y)).rgb + texture(u_fg, v_uv + vec2(o.x, -o.y)).rgb
                + texture(u_fg, v_uv + vec2(-o.x, o.y)).rgb + texture(u_fg, v_uv + o).rgb;
    vec4 ab = texture(u_edges, v_uv);
    m = clamp(dot(ab.rgb, around * 0.25) + ab.a, 0.0, 1.0);
    a = smoothstep(0.3, 0.8, m);
    // The camera's own edge pixels (half person, half old wall) can read as all person. Pixels within a couple of
    // pixels of the edge count as edge for the colour clean-up below, so a light wall leaves no light line.
    vec2 q = 2.0 / u_size;
    float near = min(min(edgeAt(v_uv + vec2(q.x, 0.0)), edgeAt(v_uv - vec2(q.x, 0.0))), min(edgeAt(v_uv + vec2(0.0, q.y)), edgeAt(v_uv - vec2(0.0, q.y))));
    m = min(m, clamp(near, 0.0, 1.0));
  } else {
    m = personAt(v_uv, fg);
    a = smoothstep(0.36, 0.8, m);
  }
  float edge = clamp((0.985 - m) * 3.0, 0.0, 0.9);
  if (a > 0.0 && edge > 0.0) {
    vec2 px = 1.0 / u_size;
    vec2 slope = vec2(
      textureLod(u_mask, v_uv + vec2(3.0 * px.x, 0.0), 1.0).r - textureLod(u_mask, v_uv - vec2(3.0 * px.x, 0.0), 1.0).r,
      textureLod(u_mask, v_uv + vec2(0.0, 3.0 * px.y), 1.0).r - textureLod(u_mask, v_uv - vec2(0.0, 3.0 * px.y), 1.0).r);
    float steep = length(slope);
    if (steep > 0.002) fg = mix(fg, texture(u_fg, v_uv + slope / steep * px * 5.0).rgb, edge);
  }
  vec3 bg;
  if (u_mode < 0.5) {
    vec4 b = texture(u_blur, v_uv);
    bg = b.rgb / max(b.a, 0.001) * (1.0 - u_dim);
  } else {
    vec2 suv = (v_uv - 0.5) * u_sceneScale + 0.5;
    bg = textureLod(u_scene, suv, 0.6).rgb * u_sceneGain * (1.0 - u_dim);
    bg += (hash(v_uv * u_size + fract(u_time) * 97.0) - 0.5) * 0.018;
    vec3 ambient = textureLod(u_scene, suv, 5.0).rgb * u_sceneGain;
    float wide = textureLod(u_mask, v_uv, 2.5).r;
    // The room's colour cast on the person: its average colour over its brightness, a little of it.
    vec3 roomTint = ambient / max(luma(ambient), 0.05);
    fg *= mix(vec3(1.0), clamp(roomTint, 0.7, 1.3), 0.12);
    // The room's light wraps a few pixels onto the person's edge: faint, or it reads as a bright outline.
    float wrap = clamp(a * (1.0 - textureLod(u_mask, v_uv, 1.5).r) * 1.6, 0.0, 1.0) * 0.22;
    fg = mix(fg, screen(fg, ambient * 0.9), wrap);
    bg *= 1.0 - 0.14 * clamp(wide - a, 0.0, 1.0);
  }
  outColor = vec4(clamp(mix(bg, fg, a), 0.0, 1.0), 1.0);
}`;
