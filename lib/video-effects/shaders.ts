// GLSL for the passes every look is built from: copying, measuring brightness, the low-light lift and skin touch-up,
// shrinking and blurring, cleaning up the person mask, and putting the person over a blur or a picture.
//
// Every texture here is stored the way pictures are: row 0 is the top of the picture, so v_uv (0, 0) is the top-left
// corner in every pass. Only the last pass, which draws into the canvas (whose row 0 is the bottom), flips (u_flipY).

export const VERTEX = `#version 300 es
layout(location = 0) in vec2 a_pos;
uniform float u_flipY;
out vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  v_uv.y = mix(v_uv.y, 1.0 - v_uv.y, u_flipY);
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
float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
`;

// Straight copy, for when nothing else draws into the canvas.
export const COPY = `${COMMON}
uniform sampler2D u_src;
void main() { outColor = vec4(texture(u_src, v_uv).rgb, 1.0); }`;

// Brightness of one cell of a coarse grid over the picture: its average (r) and its brightest spot (g). Read back a
// few times a second to decide how much the low-light lift does and to match a picture's brightness to the room.
export const MEASURE = `${COMMON}
uniform sampler2D u_src;
uniform vec2 u_cell;
void main() {
  float sum = 0.0;
  float top = 0.0;
  for (int y = 0; y < 4; y++) {
    for (int x = 0; x < 4; x++) {
      vec2 p = v_uv + (vec2(float(x), float(y)) - 1.5) * 0.25 * u_cell;
      float l = luma(texture(u_src, p).rgb);
      sum += l;
      top = max(top, l);
    }
  }
  outColor = vec4(sum / 16.0, top, 0.0, 1.0);
}`;

// Low light and touch-up in one pass over the camera picture.
// - An edge-keeping blur (a bilateral filter: nearby pixels count only if their colour is close) smooths skin for
//   touch-up and evens out the grain that brightening a dark picture brings up. Sharp edges such as eyes, lashes and
//   the outline of the face differ too much in colour to be blurred over, so they stay crisp.
// - The low-light lift raises shadows and midtones with a curve that leaves white at white, so a lamp in a dim room
//   doesn't burn out; u_lift says how much (0 in a bright room).
export const ADJUST = `${COMMON}
uniform sampler2D u_src;
uniform vec2 u_texel;
uniform float u_radius;
uniform float u_rangeSigma;
uniform float u_denoise;
uniform float u_smooth;
uniform float u_lift;
uniform float u_blackPoint;

const vec2 TAPS[16] = vec2[16](
  vec2(0.5, 0.0), vec2(0.354, 0.354), vec2(0.0, 0.5), vec2(-0.354, 0.354),
  vec2(-0.5, 0.0), vec2(-0.354, -0.354), vec2(0.0, -0.5), vec2(0.354, -0.354),
  vec2(0.924, 0.383), vec2(0.383, 0.924), vec2(-0.383, 0.924), vec2(-0.924, 0.383),
  vec2(-0.924, -0.383), vec2(-0.383, -0.924), vec2(0.383, -0.924), vec2(0.924, -0.383)
);

vec3 edgeKeepingBlur(vec3 c) {
  vec3 sum = c;
  float total = 1.0;
  float k = 1.0 / (2.0 * u_rangeSigma * u_rangeSigma);
  for (int i = 0; i < 16; i++) {
    vec2 off = TAPS[i];
    vec3 s = texture(u_src, v_uv + off * u_radius * u_texel).rgb;
    vec3 d = s - c;
    float w = exp(-dot(d, d) * (1.0 / 3.0) * k) * (1.0 - 0.45 * length(off));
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
  vec3 g = pow(max(x, vec3(0.0)), vec3(mix(1.0, 0.62, s)));
  float a = 1.15 * s;
  return g * (1.0 + a) / (1.0 + a * g);
}

void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  vec3 lifted = u_lift > 0.0 ? lift(c, u_lift) : c;
  float amount = u_denoise;
  if (u_smooth > 0.0) amount = max(amount, u_smooth * skinLikelihood(lifted));
  vec3 r = c;
  if (amount > 0.004) r = mix(c, edgeKeepingBlur(c), amount);
  if (u_lift > 0.0) {
    r = lift(r, u_lift);
    r = withSaturation(r, 1.0 + 0.08 * u_lift);
  }
  if (u_smooth > 0.0) {
    // Touched-up skin is a touch brighter and warmer, as WhatsApp's is.
    float skin = skinLikelihood(r) * u_smooth;
    r = mix(r, screen(r, vec3(0.06, 0.045, 0.035)), skin);
  }
  outColor = vec4(clamp(r, 0.0, 1.0), 1.0);
}`;

// Halves the picture (each output pixel averages a 4 by 4 patch). With u_weighByMask the background counts and the
// person barely does, and the weight is kept in alpha: the blurred background then has no halo of the person in it.
export const SHRINK = `${COMMON}
uniform sampler2D u_src;
uniform vec2 u_srcTexel;
uniform sampler2D u_mask;
uniform float u_weighByMask;
void main() {
  vec2 o = u_srcTexel;
  vec4 s = texture(u_src, v_uv + vec2(-o.x, -o.y)) + texture(u_src, v_uv + vec2(o.x, -o.y))
         + texture(u_src, v_uv + vec2(-o.x, o.y)) + texture(u_src, v_uv + vec2(o.x, o.y));
  s *= 0.25;
  if (u_weighByMask > 0.5) {
    float w = max(1.0 - texture(u_mask, v_uv).r, 0.02);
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

// The person over the new background.
// The mask is much smaller than the picture. Each pixel takes it from the 3 by 3 nearest mask cells, trusting the
// cells whose colour matches its own (a joint bilateral upsample), so the edge follows hair and shoulders rather
// than the mask's coarse grid. Then:
// - blur (u_mode 0): the background is the frame blurred with the person left out, so no halo.
// - picture (u_mode 1): drawn to cover the frame, softened a little like a lens would, matched to the room's
//   brightness, with a faint grain like the camera's; and some of its light wraps onto the person's edge so they
//   don't look cut out.
export const COMPOSITE = `${COMMON}
uniform sampler2D u_fg;
uniform sampler2D u_mask;
uniform sampler2D u_guide;
uniform vec2 u_maskSize;
uniform vec2 u_size;
uniform float u_mode;
uniform sampler2D u_blur;
uniform sampler2D u_scene;
uniform vec2 u_sceneScale;
uniform float u_sceneGain;
uniform float u_time;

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

void main() {
  vec3 fg = texture(u_fg, v_uv).rgb;
  float m = personAt(v_uv, fg);
  float a = smoothstep(0.3, 0.72, m);
  vec3 bg;
  if (u_mode < 0.5) {
    vec4 b = texture(u_blur, v_uv);
    bg = b.rgb / max(b.a, 0.001);
  } else {
    vec2 suv = (v_uv - 0.5) * u_sceneScale + 0.5;
    bg = textureLod(u_scene, suv, 0.6).rgb * u_sceneGain;
    bg += (hash(v_uv * u_size + fract(u_time) * 97.0) - 0.5) * 0.02;
    vec3 ambient = textureLod(u_scene, suv, 5.0).rgb * u_sceneGain;
    float wide = textureLod(u_mask, v_uv, 2.5).r;
    float wrap = clamp(a * (1.0 - wide) * 1.6, 0.0, 1.0) * 0.55;
    fg = mix(fg, screen(fg, ambient * 0.9), wrap);
  }
  outColor = vec4(clamp(mix(bg, fg, a), 0.0, 1.0), 1.0);
}`;
