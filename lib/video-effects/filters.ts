import type { FilterId } from "./catalogue";
import { COMMON } from "./shaders";

// The ten filters, each one fragment shader drawn last, over the picture after the background is done. Each gets the
// picture (u_src), its size in pixels (u_size) and the seconds since the effects started (u_time, for the ones that
// move). The two that need a soft copy of the picture (Dreamy's glow, Frosted glass) also get u_blur, and say how
// soft as a share of the picture's height.

interface FilterShader {
  source: string;
  // How far to blur the copy in u_blur, as a fraction of the picture height. Absent: the filter takes no blurred copy.
  blur?: number;
}

const HEAD = `${COMMON}
uniform sampler2D u_src;
uniform sampler2D u_blur;
uniform vec2 u_size;
uniform float u_time;
vec3 hsv(float h, float s, float v) {
  vec3 k = clamp(abs(fract(h + vec3(0.0, 2.0 / 3.0, 1.0 / 3.0)) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
  return v * mix(vec3(1.0), k, s);
}
`;

const WARM = `${HEAD}
void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  c = withContrast(c, 1.08);
  c *= vec3(1.1, 1.01, 0.84);
  c += vec3(0.04, 0.014, -0.02) * (1.0 - luma(c));
  c = withSaturation(c, 1.08);
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

const COOL = `${HEAD}
void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  c = withContrast(c, 1.05);
  c *= vec3(0.88, 0.98, 1.1);
  c += vec3(-0.01, 0.006, 0.045) * (1.0 - luma(c));
  c = withSaturation(c, 0.95);
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

const BLACK_AND_WHITE = `${HEAD}
void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  float l = dot(c, vec3(0.3, 0.59, 0.11));
  l = clamp((l - 0.5) * 1.3 + 0.5, 0.0, 1.0);
  l = mix(l, l * l * (3.0 - 2.0 * l), 0.6);
  vec2 d = v_uv - 0.5;
  l *= 1.0 - 0.35 * dot(d, d);
  l += (hash(v_uv * u_size + fract(u_time * 7.0) * 113.0) - 0.5) * 0.035;
  outColor = vec4(vec3(clamp(l, 0.0, 1.0)), 1.0);
}`;

// Light spilling in as on an old film roll: a golden-to-red glow pouring across from the top-left corner and a pink
// one from the right edge, both breathing and drifting slowly.
const LIGHT_LEAK = `${HEAD}
void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  c = withContrast(c, 1.05) * vec3(1.03, 1.0, 0.96);
  float aspect = u_size.x / u_size.y;
  vec2 p = v_uv * vec2(aspect, 1.0);
  float t = u_time;
  vec2 q1 = p - vec2(-0.04 + 0.12 * sin(t * 0.21), -0.04 + 0.1 * sin(t * 0.17 + 1.3));
  float angle = 0.7 + 0.15 * sin(t * 0.09);
  // Along the diagonal into the frame (x) the glow reaches far; across it (y) it falls off fast.
  q1 = vec2(dot(q1, vec2(cos(angle), sin(angle))), dot(q1, vec2(-sin(angle), cos(angle))));
  q1.y *= 2.4;
  float d1 = length(q1);
  float leak1 = exp(-d1 * d1 * 0.85) * (0.9 + 0.1 * sin(t * 0.53));
  vec3 col1 = mix(vec3(1.0, 0.82, 0.4), vec3(1.0, 0.28, 0.05), smoothstep(0.05, 1.1, d1));
  vec2 q2 = (p - vec2(aspect + 0.08, 0.74 + 0.18 * sin(t * 0.13))) * vec2(1.0, 0.6);
  float leak2 = exp(-dot(q2, q2) * 2.6) * (0.65 + 0.35 * sin(t * 0.27 + 2.0));
  c = screen(c, col1 * leak1);
  c = screen(c, vec3(1.0, 0.22, 0.38) * leak2 * 0.85);
  c += col1 * leak1 * leak1 * 0.2;
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

// Soft focus with a glow around bright parts, lifted blacks and misty edges.
const DREAMY = `${HEAD}
void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  vec3 b = texture(u_blur, v_uv).rgb;
  c = mix(c, b, 0.3);
  vec3 glow = max(b - 0.3, 0.0) * 1.4;
  c = screen(c, glow * 0.7);
  c = c * 0.84 + 0.11;
  c = withSaturation(c, 0.82) * vec3(1.03, 0.98, 1.04);
  vec2 d = v_uv - 0.5;
  c = mix(c, vec3(1.0, 0.95, 0.97), smoothstep(0.12, 0.5, dot(d, d) * 1.6) * 0.5);
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

// Colour fringes that grow toward the edges, a rainbow sheen around the frame and a slow streak of light across it.
const PRISM = `${HEAD}
void main() {
  vec2 d = v_uv - 0.5;
  float r = length(d);
  vec2 shift = d * (0.01 + 0.03 * r);
  vec3 c = vec3(texture(u_src, v_uv + shift).r, texture(u_src, v_uv).g, texture(u_src, v_uv - shift).b);
  float band = v_uv.x * 0.9 + v_uv.y * 0.55 - u_time * 0.06;
  vec3 rainbow = hsv(fract(band), 0.6, 1.0);
  float edge = smoothstep(0.3, 0.75, r * 1.35);
  float sweep = fract(u_time * 0.045) * 2.2 - 0.6;
  float streak = exp(-pow((v_uv.x * 0.7 + v_uv.y * 0.5 - sweep) * 7.0, 2.0)) * 0.35;
  c = screen(c, rainbow * (edge * 0.5 + streak));
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

// A bulging lens: the middle magnified, the edges squeezed, the corners where they were, darker toward the rim.
const FISHEYE = `${HEAD}
void main() {
  float aspect = u_size.x / u_size.y;
  vec2 scale = vec2(aspect, 1.0);
  vec2 p = (v_uv - 0.5) * scale;
  float corner = length(scale * 0.5);
  float k = length(p) / corner;
  vec2 q = p * (0.52 + 0.48 * k * k) / scale + 0.5;
  vec3 c = texture(u_src, q).rgb;
  c *= 1.0 - 0.5 * smoothstep(0.55, 1.0, k);
  outColor = vec4(c, 1.0);
}`;

// An old television: a curved screen with rounded corners, scan lines, a slow rolling band, colour bleeding sideways,
// faded colour, flickering snow and dark edges.
const VINTAGE_TV = `${HEAD}
void main() {
  vec2 cc = v_uv - 0.5;
  vec2 uv = v_uv + cc * dot(cc, cc) * 0.22;
  float line = floor(uv.y * 240.0);
  float jitter = (hash(vec2(line, floor(u_time * 20.0))) - 0.5) * 0.002;
  vec3 c = vec3(
    texture(u_src, uv + vec2(jitter + 0.0016, 0.0)).r,
    texture(u_src, uv + vec2(jitter, 0.0)).g,
    texture(u_src, uv + vec2(jitter - 0.0016, 0.0)).b
  );
  c = withSaturation(c, 0.5);
  c = withContrast(c, 1.18) * vec3(1.03, 1.04, 0.9);
  c *= 0.8 + 0.2 * sin(uv.y * 240.0 * 3.14159);
  float roll = fract(uv.y * 0.6 - u_time * 0.11);
  c *= 0.92 + 0.08 * smoothstep(0.0, 0.12, roll) * smoothstep(0.3, 0.12, roll) + 0.04;
  c += (hash(uv * u_size + fract(u_time * 13.0) * 211.0) - 0.5) * 0.1;
  c *= 1.0 - 1.3 * dot(cc, cc);
  vec2 inner = abs(uv - 0.5) - (0.5 - 0.06);
  float outside = length(max(inner, 0.0)) / 0.06;
  c *= 1.0 - smoothstep(0.85, 1.0, outside);
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

// Looking through a frosted pane: every pixel sees through a slightly different spot of rough glass (a fixed random
// scatter) over a gently uneven pane, so the picture is diffused into a fine grain; milky and a little cool.
const FROSTED_GLASS = `${HEAD}
void main() {
  // Sizes are in pixels of a 720-line picture, so the grain looks the same at any resolution.
  float scale = u_size.y / 720.0;
  vec2 px = v_uv * u_size / scale;
  vec2 toUv = scale / u_size;
  vec2 grain = vec2(hash(floor(px)), hash(floor(px) + 19.19)) - 0.5;
  vec2 wave = vec2(valueNoise(px / 26.0), valueNoise(px / 26.0 + 41.3)) - 0.5;
  vec3 sharp = texture(u_src, v_uv + (grain * 10.0 + wave * 9.0) * toUv).rgb;
  vec3 soft = texture(u_blur, v_uv + (grain * 6.0 + wave * 9.0) * toUv).rgb;
  vec3 c = mix(sharp, soft, 0.6);
  c = mix(c, vec3(0.94, 0.96, 1.0), 0.13);
  c += (hash(floor(px) * 1.7 + 3.1) - 0.5) * 0.03;
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

// The picture's light and dark mapped onto two colours: deep purple in the shadows, peach in the highlights.
const DUO_TONE = `${HEAD}
void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  float l = smoothstep(0.04, 0.96, luma(c));
  vec3 dark = vec3(0.2, 0.06, 0.4);
  vec3 light = vec3(1.0, 0.77, 0.6);
  vec3 o = mix(dark, light, l);
  o += vec3(0.08, -0.02, 0.04) * l * (1.0 - l) * 2.0;
  outColor = vec4(clamp(o, 0.0, 1.0), 1.0);
}`;

export const FILTER_SHADERS: Record<Exclude<FilterId, "none">, FilterShader> = {
  warm: { source: WARM },
  cool: { source: COOL },
  bw: { source: BLACK_AND_WHITE },
  lightLeak: { source: LIGHT_LEAK },
  dreamy: { source: DREAMY, blur: 0.03 },
  prism: { source: PRISM },
  fisheye: { source: FISHEYE },
  vintageTv: { source: VINTAGE_TV },
  frostedGlass: { source: FROSTED_GLASS, blur: 0.016 },
  duoTone: { source: DUO_TONE },
};
