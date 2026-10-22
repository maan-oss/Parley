import { COMMON } from "./shaders";

// The AR effects that change the whole picture, not only add pictures to it: each is one fragment shader run over the
// frame before the effect's sprites are drawn on top. Each gets the picture (u_src), its size in pixels (u_size), the
// seconds since the effects started (u_time) and a spotlight (u_focus: centre and radius in pixels, and strength 0
// to 1), which only Karaoke uses.
//
// An effect may also have a light layer: a shader drawn first at a quarter of the frame's size, for patterns of soft
// light that would cost too much worked out for every pixel (Underwater's caustics). The frame shader reads it as
// u_layer, smoothly scaled up.

const HEAD = `${COMMON}
uniform sampler2D u_src;
uniform sampler2D u_layer;
uniform vec2 u_size;
uniform float u_time;
uniform vec4 u_focus;
`;

// Under the sea, the light: caustics (the bright wavy net that sunlight makes on a pool floor) in red and shafts of
// light from the surface in green, at a quarter size.
//
// The caustics are the borders of a slowly moving pattern of cells (Worley noise: each point's distance to the
// nearest and second-nearest of a scatter of moving points; the two are equal on a border), bent by slow noise so the
// borders curve rather than meeting in straight lines. Two such patterns, at different sizes and speeds, give the
// woven look; they're brightest where their lines cross, and patchy across the picture.
const UNDERWATER_LIGHT = `${COMMON}
uniform vec2 u_size;
uniform float u_time;
float cellBorder(vec2 p, float t) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float d1 = 8.0;
  float d2 = 8.0;
  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 g = vec2(float(x), float(y));
      vec2 h = vec2(hash(i + g), hash(i + g + 31.7));
      vec2 o = 0.5 + 0.42 * sin(t * (0.45 + 0.5 * h) + 6.2831 * h);
      float d = length(g + o - f);
      if (d < d1) {
        d2 = d1;
        d1 = d;
      } else if (d < d2) {
        d2 = d;
      }
    }
  }
  return d2 - d1;
}
void main() {
  float t = u_time;
  float aspect = u_size.x / u_size.y;
  vec2 p = vec2(v_uv.x * aspect, v_uv.y);
  float depth = v_uv.y;
  vec2 warp = vec2(valueNoise(p * 1.6 + t * 0.15), valueNoise(p * 1.6 - t * 0.12 + 9.0)) - 0.5;
  vec2 q = p * 3.4 + warp * 1.3;
  float a = exp(-cellBorder(q, t * 0.8) * 9.0);
  float b = exp(-cellBorder(q * 1.3 + vec2(2.0, t * 0.04), t * 1.1 + 3.0) * 10.0);
  float lines = a * 0.55 + b * 0.45;
  lines = lines * lines * 1.5 + a * b * 0.6;
  float patchy = 0.45 + 0.55 * valueNoise(p * 1.3 + vec2(t * 0.08, -t * 0.05));
  float caustic = lines * patchy * (1.0 - depth * 0.5);
  vec2 fromSurface = p - vec2(0.35 * aspect, -0.75);
  float angle = atan(fromSurface.x, fromSurface.y);
  float rays = valueNoise(vec2(angle * 14.0, t * 0.22)) * valueNoise(vec2(angle * 31.0 + 5.0, t * 0.31 + 3.0));
  rays = smoothstep(0.1, 0.65, rays) * (1.0 - smoothstep(0.0, 1.05, depth));
  // Halved to leave room above 1 in an 8-bit texture.
  outColor = vec4(clamp(caustic * 0.5, 0.0, 1.0), rays, 0.0, 1.0);
}`;

// Under the sea, the picture: it wobbles as if seen through moving water, loses its reds as water does, gets darker
// and bluer toward the bottom, and has the light layer's caustics and shafts of light playing over it.
const UNDERWATER = `${HEAD}
void main() {
  float t = u_time;
  float aspect = u_size.x / u_size.y;
  vec2 p = vec2(v_uv.x * aspect, v_uv.y);
  vec2 wobble = vec2(sin(p.y * 11.0 + t * 1.4) + 0.5 * sin(p.y * 23.0 - t * 2.1),
                     cos(p.x * 9.0 + t * 1.2) + 0.5 * cos(p.x * 19.0 + t * 1.8)) * 0.0022;
  vec3 c = texture(u_src, v_uv + wobble).rgb;
  float depth = v_uv.y;
  float l = luma(c);
  vec3 water = mix(vec3(0.1, 0.6, 0.74), vec3(0.02, 0.2, 0.42), depth);
  c = c * vec3(0.52, 0.86, 1.0);
  c = mix(c, water * (0.35 + 0.95 * l), 0.36);
  vec2 light = texture(u_layer, v_uv).rg;
  c += vec3(0.6, 0.95, 1.0) * light.r * 0.6;
  c += vec3(0.5, 0.88, 1.0) * light.g * 0.24;
  vec2 d = v_uv - 0.5;
  c *= 1.0 - 0.9 * dot(d, d);
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

// A sunny afternoon: golden colour, a sun in the top corner with slowly turning rays and a warm haze around it, and a
// few soft rings of lens flare along the line from the sun through the middle of the picture (kept off the middle
// itself, where the face usually is).
const SUNNY_DAY = `${HEAD}
const float FLARE_AT[4] = float[4](0.38, 0.68, 1.55, 1.9);
const float FLARE_SIZE[4] = float[4](0.035, 0.07, 0.05, 0.11);
const vec3 FLARE_TINT[4] = vec3[4](vec3(1.0, 0.7, 0.3), vec3(0.55, 1.0, 0.6), vec3(0.9, 0.55, 1.0), vec3(0.45, 0.72, 1.0));
void main() {
  float t = u_time;
  float aspect = u_size.x / u_size.y;
  vec2 p = vec2(v_uv.x * aspect, v_uv.y);
  vec3 c = texture(u_src, v_uv).rgb;
  c = c * vec3(1.07, 1.0, 0.86) + vec3(0.045, 0.028, -0.005) * (1.0 - luma(c));
  c = withSaturation(c, 1.12);
  // Placed and sized by the picture's shorter side, so it sits in the corner whichever way the phone is held.
  float s = min(aspect, 1.0);
  vec2 sun = vec2(aspect - 0.17 * s, 0.12 * s);
  vec2 d = p - sun;
  float r = length(d) / s;
  float angle = atan(d.y, d.x);
  float rays = 0.5 + 0.5 * sin(angle * 11.0 + t * 0.25) * sin(angle * 7.0 - t * 0.17 + 1.7);
  rays = rays * rays * rays * exp(-r * 1.3);
  float glow = exp(-r * 4.0) * 0.85 + exp(-r * 16.0) * 0.9;
  float disc = smoothstep(0.045, 0.032, r);
  c = screen(c, vec3(1.0, 0.86, 0.55) * (glow + rays * 0.34));
  c = mix(c, vec3(1.0, 0.98, 0.9), disc);
  c = mix(c, screen(c, vec3(1.0, 0.74, 0.38)), 0.26 * smoothstep(1.4, 0.0, r));
  vec2 axis = vec2(0.5 * aspect, 0.5) - sun;
  for (int i = 0; i < 4; i++) {
    float size = FLARE_SIZE[i] * s;
    float dist = length(p - (sun + axis * FLARE_AT[i]));
    float ghost = smoothstep(size, size * 0.6, dist) * 0.08;
    float rim = smoothstep(size * 0.82, size, dist) * smoothstep(size * 1.08, size, dist) * 0.07;
    c += FLARE_TINT[i] * (ghost + rim);
  }
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

// On stage: a soft circle of warm light on the singer (u_focus), the rest of the room in purple dark, coloured beams
// sweeping down from above and specks of light from a mirror ball drifting through the dark.
const KARAOKE = `${HEAD}
const vec3 BEAM[3] = vec3[3](vec3(1.0, 0.22, 0.7), vec3(0.25, 0.7, 1.0), vec3(1.0, 0.76, 0.22));
void main() {
  float t = u_time;
  vec3 c = texture(u_src, v_uv).rgb;
  vec2 px = v_uv * u_size;
  float d = length(px - u_focus.xy) / max(u_focus.z, 1.0);
  float spot = 1.0 - smoothstep(0.72, 1.22, d);
  vec3 dark = c * vec3(0.3, 0.24, 0.44) * 0.85;
  vec3 lit = screen(c * vec3(1.05, 1.0, 0.95), vec3(0.08, 0.06, 0.04));
  c = mix(c, mix(dark, lit, spot), u_focus.w);
  float aspect = u_size.x / u_size.y;
  vec2 p = vec2(v_uv.x * aspect, v_uv.y);
  vec3 beams = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    vec2 origin = vec2((0.12 + 0.38 * fi) * aspect, -0.08);
    float sweep = 0.55 * sin(t * (0.5 + 0.13 * fi) + fi * 2.1);
    vec2 v = p - origin;
    float a = atan(v.x, v.y) - sweep;
    float beam = smoothstep(0.13, 0.0, abs(a)) * smoothstep(1.6, 0.2, length(v));
    beams += BEAM[i] * beam;
  }
  c = screen(c, beams * 0.36 * (1.0 - spot * 0.5));
  vec2 g = p * 9.0 + vec2(t * 0.35, t * 0.12);
  vec2 cell = floor(g);
  float h = hash(cell);
  vec2 off = vec2(hash(cell + 3.0), hash(cell + 7.0)) - 0.5;
  float speck = step(0.8, h) * smoothstep(0.12, 0.0, length(fract(g) - 0.5 + off * 0.6));
  float twinkle = 0.5 + 0.5 * sin(t * 3.0 + h * 40.0);
  c += vec3(0.92, 0.86, 1.0) * speck * twinkle * 0.4 * (1.0 - spot);
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

// A blue mood for Tears: paler colour, a cool cast and darker edges.
const TEARS = `${HEAD}
void main() {
  vec3 c = texture(u_src, v_uv).rgb;
  c = withSaturation(c, 0.78);
  c = c * vec3(0.93, 0.98, 1.07) + vec3(0.0, 0.01, 0.03);
  vec2 d = v_uv - 0.5;
  c *= 1.0 - 0.7 * dot(d, d);
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

// A rosy glow around the edges for Hearts.
const HEARTS = `${HEAD}
void main() {
  vec3 c = texture(u_src, v_uv).rgb * vec3(1.04, 0.99, 1.0);
  vec2 d = (v_uv - 0.5) * vec2(u_size.x / u_size.y, 1.0);
  float edge = smoothstep(0.35, 0.95, length(d));
  c = mix(c, screen(c, vec3(1.0, 0.42, 0.62)), edge * 0.5);
  outColor = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

export const FRAME_SHADERS = { underwater: UNDERWATER, sunnyDay: SUNNY_DAY, karaoke: KARAOKE, tears: TEARS, hearts: HEARTS } as const;
export const LIGHT_LAYERS = { underwater: UNDERWATER_LIGHT } as const;
