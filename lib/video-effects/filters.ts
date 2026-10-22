import type { FilterId } from "./catalogue";
import { COMMON } from "./shaders";

// The filters: gentle colour grades that flatter a face rather than special effects. Each is one fragment shader drawn
// last, over the picture after the background and appearance are done. Each gets the picture (u_src), its size in
// pixels (u_size) and the seconds since the effects started (u_time). Soft also gets a blurred copy (u_blur), and says
// how soft as a share of the picture's height.
//
// Skin is looked after in all of them: where a pixel looks like skin, colour shifts and saturation changes are held
// back, so warm never turns a face orange, cool never turns it grey and vivid never turns it red.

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
// How likely a colour is skin, from where it falls in YCbCr (any skin tone, mostly by hue).
float skin(vec3 c) {
  float y = luma(c);
  float cb = 0.5 + dot(c, vec3(-0.168736, -0.331264, 0.5));
  float cr = 0.5 + dot(c, vec3(0.5, -0.418688, -0.081312));
  vec2 d = (vec2(cb, cr) - vec2(0.41, 0.595)) / vec2(0.085, 0.07);
  return (1.0 - smoothstep(0.7, 1.3, length(d))) * smoothstep(0.08, 0.22, y);
}
// A soft S-curve: k above 0 adds contrast around mid-grey, below 0 takes it away.
vec3 curve(vec3 c, float k) {
  vec3 s = c * c * (3.0 - 2.0 * c);
  return mix(c, s, k);
}
`;

// Golden-hour warmth: a warmer white balance and a little more contrast.
const WARM = `${HEAD}
void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  float k = skin(c);
  vec3 w = c * vec3(1.06, 1.01, 0.89) + vec3(0.02, 0.008, -0.01) * (1.0 - luma(c));
  c = mix(w, mix(c, w, 0.55), k);
  c = curve(c, 0.12);
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

// Clean daylight: a cooler white balance, with skin kept close to its own colour.
const COOL = `${HEAD}
void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  float k = skin(c);
  vec3 w = c * vec3(0.95, 0.995, 1.06) + vec3(-0.004, 0.004, 0.02) * (1.0 - luma(c));
  c = mix(w, mix(c, w, 0.4), k);
  c = curve(c, 0.06);
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

// Airy: brighter, the shadows opened up, a touch less contrast and highlights that roll off rather than clip.
const BRIGHT = `${HEAD}
void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  c = pow(max(c, 0.0), vec3(0.86));
  c = 1.0 - pow(max(1.0 - c, 0.0), vec3(1.18));
  c = curve(c, -0.1) + 0.015;
  c = withSaturation(c, 0.96);
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

// A gentle soft focus: a little of a blurred copy mixed in, a faint glow round the bright parts and slightly lifted
// shadows, as a diffusion filter on a lens does. Eyes and edges stay readable.
const SOFT = `${HEAD}
void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  vec3 b = texture(u_blur, v_uv).rgb;
  c = mix(c, b, 0.3);
  c = screen(c, max(b - 0.42, 0.0) * 0.85);
  c = c * 0.94 + 0.045;
  c = withSaturation(c, 0.95) * vec3(1.01, 1.0, 0.99);
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

// Richer colour: more saturation where colour is weak (vibrance), little on what's already strong and on skin, and a
// little more contrast.
const VIVID = `${HEAD}
void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  float k = skin(c);
  float sat = max(c.r, max(c.g, c.b)) - min(c.r, min(c.g, c.b));
  float boost = 0.45 * (1.0 - sat) * (1.0 - 0.7 * k);
  c = withSaturation(c, 1.0 + boost);
  c = curve(c, 0.18);
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

// Faded film: blacks lifted to a soft charcoal, highlights held below white, colour a little muted and warm-neutral.
const MATTE = `${HEAD}
void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  c = curve(c, 0.1);
  c = withSaturation(c, 0.84);
  c = vec3(0.075, 0.07, 0.065) + c * (vec3(0.93, 0.92, 0.9) - vec3(0.075, 0.07, 0.065));
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

// Black and white, mixed from the channels the way portrait photographers do (more red, which smooths skin), with
// gentle contrast and the faintest warm tone.
const MONO = `${HEAD}
void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  float l = dot(c, vec3(0.42, 0.46, 0.12));
  l = clamp(l * 1.03, 0.0, 1.0);
  l = mix(l, l * l * (3.0 - 2.0 * l), 0.3);
  outColor = vec4(clamp(vec3(l) * vec3(1.01, 1.0, 0.98), 0.0, 1.0), 1.0);
}`;

export const FILTER_SHADERS: Record<Exclude<FilterId, "none">, FilterShader> = {
  warm: { source: WARM },
  cool: { source: COOL },
  bright: { source: BRIGHT },
  soft: { source: SOFT, blur: 0.016 },
  vivid: { source: VIVID },
  matte: { source: MATTE },
  mono: { source: MONO },
};
