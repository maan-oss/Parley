package app.parley.android.ui.components

import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawOutline
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import app.parley.android.ui.theme.Palette
import kotlin.math.max
import kotlin.math.min

// What liquid glass looks like. The material's numbers (core/material.ts) and its shading (render/shaders/glass.frag.glsl,
// lighting.glsl, corners.glsl) are those of @moerat/liquid-glass (MIT, unzoid), written again in Android's shader language:
//  - the backdrop, blurred with a sigma of 10, is given a tone: its darks lifted to a milky half in light glass, its brights
//    rolled off in dark glass, its colour kept strong;
//  - at the rim, over a band of up to 20, it is pulled inwards by a circular lens, the deeper the nearer the edge;
//  - light from straight above catches two thin edges, a sheen lies just inside them and a breath of shade behind that, and
//    bright colour just outside the piece spills in over its rim;
//  - a hairline of shade runs just outside the edge, darkest down the sides.
//
// One thing is ours: Parley's page is a flat warm cream, where glass of its own colour would hardly show, so over light the face
// is also a touch whiter than its tone alone ([PAPER]) and its shadow is a real one.

/** Gaussian sigma of the frost, in dp. Android's blur radius r has a sigma of 0.577 r + 0.5. */
internal const val FROST = 10f
internal fun blurRadius(sigmaPx: Float) = max(0f, (sigmaPx - 0.5f) / 0.57735f)

/** How far the light face is taken on towards white. */
internal const val PAPER = 0.42f

/** The face's tone on brightness: lift, gain, curve, saturation. */
internal fun faceTone(dark: Boolean) = if (dark) floatArrayOf(19f / 255f, 0.83f, 0.405f, 1.7f) else floatArrayOf(128f / 255f, 0.55f, 0.06f, 1.2f)

/** A menu's: a step less bright than a key, so it reads as glass over a light page and not as a white card. */
internal fun menuTone(dark: Boolean) = if (dark) faceTone(true) else floatArrayOf(0.5f, 0.52f, 0.06f, 1.4f)

/** The colour glass has over a flat ground: the same sum as the shader's, for the pieces that lie on one. */
fun glassOn(ground: Color, dark: Boolean): Color {
    val f = faceTone(dark)
    val l = 0.2126f * ground.red + 0.7152f * ground.green + 0.0722f * ground.blue
    val tl = f[0] + l * (f[1] - f[2] * l)
    fun ch(v: Float): Float {
        val x = (tl + (v - l) * f[3]).coerceIn(0f, 1f)
        return if (dark) x else x + (1f - x) * PAPER
    }
    return Color(ch(ground.red), ch(ground.green), ch(ground.blue), 1f)
}

private const val GLASS_BASE = """
uniform shader content;
uniform float2 offset;
uniform float2 size;
uniform float4 radii;
uniform float px;
uniform float dark;
uniform float4 optics;   // bezel, pull, split, dimming
uniform float4 tone;     // lift, gain, curve, saturation
uniform float3 lights;   // specular, sheen, press
uniform float paper;
uniform float2 veil;     // what it goes towards, how far
uniform float reach;
uniform float4 tint;
uniform float4 ground;

const float3 LUMA = float3(0.2126, 0.7152, 0.0722);

float3 at(float2 p) {
  half4 c = content.eval(p * px - offset);
  return float3(c.rgb) + ground.rgb * (1.0 - float(c.a));
}

//FIELD
float lens(float within, float band) {
  float t = clamp(within / max(band, 1e-4), 0.0, 1.0);
  return 1.0 - sqrt(t * (2.0 - t));
}

float3 faced(float3 seen) {
  if (tone.x == 0.0) return seen;
  float l = dot(seen, LUMA);
  float tl = tone.x + l * (tone.y - tone.z * l);
  float chroma = max(max(seen.r, seen.g), seen.b) - min(min(seen.r, seen.g), seen.b);
  float sat = tone.w * (1.0 - 0.38 * smoothstep(0.12, 0.72, chroma));
  float3 c = clamp(float3(tl) + (seen - float3(l)) * sat, 0.0, 1.0);
  // The last of the way to white is taken only over what is light and plain; a picture keeps its colour.
  float plain = smoothstep(0.55, 0.9, l) * (1.0 - smoothstep(0.06, 0.3, chroma));
  c += (1.0 - c) * paper * plain;
  // Glass that carries words is thicker: what is behind it only tints the face.
  return mix(c, float3(veil.x), veil.y);
}

float rim(float d, float width) {
  float e = 0.8 / px;
  if (d < -e || d > width + e) return 0.0;
  return smoothstep(-e, e, d) * (1.0 - smoothstep(width * 0.35 - e, width + e, d));
}

half4 main(float2 coord) {
  float2 p = (coord + offset) / px;
  float4 f = field(p);
  float d = f.x;
  float2 n = f.yz;
  //OUTSIDE
  float within = max(-d, 0.0);
  float half0 = f.w;
  float radius = max(half0, 1.0);
  float band = clamp(optics.x, 1.0, radius);
  float bend = within < band ? radius * optics.y * lens(within, band) : 0.0;
  float2 shift = -n * bend;
  float3 seen;
  float split = optics.z * (bend / max(radius * optics.y, 1e-3));
  if (split > 1e-3) {
    seen = float3(at(p + shift * (1.0 - split)).r, at(p + shift).g, at(p + shift * (1.0 + split)).b);
  } else {
    seen = at(p + shift);
  }
  seen = faced(seen * (1.0 - optics.w));
  // The outermost point sees both sides of the edge.
  if (tone.x > 0.0 && within < 1.0) {
    float outer = max(16.0, half0 * 0.5) * lens(within, max(16.0, half0 * 0.4));
    seen = mix(seen, at(p + n * outer), 0.6 * (1.0 - within) * (1.0 - 0.85 * dark));
  }
  if (tint.a > 0.0) {
    float l = dot(seen, LUMA);
    seen = mix(seen, clamp(tint.rgb * (0.75 + 0.5 * l), 0.0, 1.0), tint.a);
  }
  seen += (1.0 - seen) * lights.z * mix(0.3, 0.18, dark);

  // Light from straight above.
  float facing = -n.y;
  float along = abs(facing);
  float flank = 1.0 - along;
  float bump = within < 7.0 ? smoothstep(0.0, 7.0, within) : 1.0 - smoothstep(7.0, 18.0, within);
  float side = within < 5.0 ? 1.0 : 1.0 - smoothstep(5.0, 17.0, within);
  float deep = 0.019 + 0.014 * paper * smoothstep(0.85, 0.96, dot(seen, LUMA));
  seen *= 1.0 - (deep * max(facing, 0.0) * bump + deep * flank * side);
  float shine = along * along * along;
  if (within < 6.0) seen += (1.0 - seen) * lights.y * shine * (1.0 - within / 6.0);
  seen = min(seen + lights.x * shine * rim(within, 1.02), float3(1.0));

  // Bright colour near the piece spills in over its rim.
  float depth = min(tone.x > 0.0 ? 12.0 : 5.0, 0.6 * half0);
  if (within < depth && reach > 1.0) {
    float wash = 1.0 - within / depth;
    float2 edge = p - d * n;
    float3 far = at(edge + n * reach);
    float3 near = max(0.42 * at(edge + n * reach * 0.33) + 0.34 * at(edge + n * reach * 0.66) + 0.24 * far, 0.62 * far);
    float chroma = max(near.r, max(near.g, near.b)) - min(near.r, min(near.g, near.b));
    if (chroma > 0.008) {
      float3 delta = max(near - at(edge), float3(0.0));
      float peak = max(delta.r, max(delta.g, delta.b));
      if (peak > 0.0) {
        float gain = tone.x > 0.0 ? inversesqrt(0.05 + peak) : 0.55;
        float3 spill = delta * (gain * smoothstep(0.008, 0.075, chroma));
        float2 off = (edge - size * 0.5) / max(size * 0.5, float2(1.0));
        float glint = 1.0 - smoothstep(0.0, 0.75, abs(dot(off, float2(-n.y, n.x))));
        // In dark glass the colour comes in as a soft wash only: a lit rim there reads as a grey line drawn round the piece.
        float weight = mix(0.30, 0.18, dark) * wash * wash + (0.16 + 0.10 * glint) * rim(within, 1.2) * (1.0 - dark);
        seen += (1.0 - seen) * clamp(spill * weight, 0.0, 1.0);
      }
    }
  }
  //END
}
"""

private const val CORNERS = """
// Continuous corners (corners.glsl): a corner of radius r keeps an arc round its middle and eases into each edge over a stretch
// that reaches (1 + s) r along it; in polar form round the arc's centre. psi: the angle from that edge. Gives rho / r, its slope.
float2 eased(float s, float psi) {
  float pa = 1.5707963 - 0.7853982 * s;
  if (s < 0.001 || psi <= pa) return float2(1.0, 0.0);
  float span = 1.5707963 + atan(s, 1.0) - pa;
  float root = sqrt(1.0 + s * s);
  float m1 = s * root * span;
  float s2 = s * s;
  float k1 = s2 * (-0.76417 + s * (0.00658 + s * (1.63745 - 0.77474 * s)));
  float k2 = s2 * (0.29963 + s * (-0.15395 + s * (0.60184 + 0.57503 * s)));
  float u = clamp((psi - pa) / span, 0.0, 1.0);
  float v = 1.0 - u;
  float bump = u * u * v * v;
  float dBump = 2.0 * u * v * v - 2.0 * u * u * v;
  float value = 1.0 + u * u * ((3.0 - 2.0 * u) * (root - 1.0) + (u - 1.0) * m1) + k1 * bump + k2 * bump * u;
  float slope = u * (6.0 * v * (root - 1.0) + (3.0 * u - 2.0) * m1) + k1 * dBump + k2 * (dBump * u + bump);
  return float2(value, slope / span);
}

// The signed distance to the edge, the way out of it, and half the short side.
float4 cornered(float2 rel, float2 h, float r, float smoothing) {
  float2 s = float2(rel.x < 0.0 ? -1.0 : 1.0, rel.y < 0.0 ? -1.0 : 1.0);
  float2 q = abs(rel) - (h - r);
  float l = min(h.x, h.y);
  float edge = max(q.x, q.y) - r;
  float sx = r > 0.5 ? clamp(h.x / r - 1.0, 0.0, 0.8125) * smoothing : 0.0;
  float sy = r > 0.5 ? clamp(h.y / r - 1.0, 0.0, 0.8125) * smoothing : 0.0;
  float span = length(q);
  if (span > 0.001 && q.y >= -sy * q.x && q.x >= -sx * q.y && max(q.x, q.y) > 0.0) {
    float phi = atan(q.y, q.x);
    bool top = phi > 0.7853982;
    float2 e = eased(top ? sx : sy, top ? phi : 1.5707963 - phi);
    float slope = (top ? e.y : -e.y) / e.x;
    float inv = 1.0 / sqrt(1.0 + slope * slope);
    float2 ray = q / span;
    return float4(max((span - r * e.x) * inv, edge), (ray - slope * float2(-ray.y, ray.x)) * inv * s, l);
  }
  if (max(q.x, q.y) > 0.0) return float4(edge, (q.x > q.y ? float2(1.0, 0.0) : float2(0.0, 1.0)) * s, l);
  float diff = abs(q.x - q.y);
  float scale = max(optics.x * 0.35, 1.0);
  float e = diff > 18.0 * scale ? 0.0 : exp(-diff / scale);
  float2 n = (q.x > q.y ? float2(1.0, e) : float2(e, 1.0)) / sqrt(1.0 + e * e);
  return float4(edge, n * s, l);
}
"""

private const val FIELD_ONE = """
uniform float smoothing;
float4 field(float2 p) {
  float2 h = size * 0.5;
  float2 rel = p - h;
  float r = rel.x < 0.0 ? (rel.y < 0.0 ? radii.x : radii.w) : (rel.y < 0.0 ? radii.y : radii.z);
  return cornered(rel, h, r, smoothing);
}
"""

/** Two bodies melted into one by a smooth minimum (a menu's panel and the key it comes out of). */
private const val FIELD_TWO = """
uniform float4 bodyA;    // middle, half size
uniform float4 bodyB;
uniform float2 corners;
uniform float melt;
uniform float shadow;
uniform float seen0;
float4 body(float2 p, float4 b, float r0) { return cornered(p - b.xy, b.zw, min(r0, min(b.z, b.w)), 1.0); }
float4 field(float2 p) {
  float4 a = body(p, bodyA, corners.x);
  if (bodyB.z <= 0.5) return a;
  float4 b = body(p, bodyB, corners.y);
  float k = max(melt, 1e-3);
  float s = clamp(0.5 + 0.5 * (b.x - a.x) / k, 0.0, 1.0);
  float2 n = mix(b.yz, a.yz, s);
  return float4(mix(b.x, a.x, s) - k * s * (1.0 - s), n / max(length(n), 1e-3), mix(b.w, a.w, s));
}
float soft(float x) { return 1.0 - smoothstep(-1.0, 1.0, x); }
"""

internal val GLASS_AGSL = GLASS_BASE.replace("//FIELD", CORNERS + FIELD_ONE).replace("//OUTSIDE", "if (d > 1.5) return half4(0.0);").replace("//END", "return half4(half3(clamp(seen, 0.0, 1.0)), 1.0);")

internal val MELT_AGSL = GLASS_BASE.replace("//FIELD", CORNERS + FIELD_TWO).replace("//OUTSIDE", """
  float inside = 1.0 - smoothstep(-0.8 / px, 0.8 / px, d);
  float dim = shadow * soft(field(p - float2(0.0, 8.0)).x / 40.0);
  float line = rim(d, 0.85) * mix(mix(0.05, 0.2, abs(n.x)), mix(0.1, 0.42, abs(n.x)), dark);
  half4 around = half4(0.0, 0.0, 0.0, half((dim + line * (1.0 - dim)) * (1.0 - inside)));
  if (inside <= 0.0) return around * half(seen0);""").replace("//END", "return (half4(half3(clamp(seen, 0.0, 1.0)), 1.0) * half(inside) + around) * half(seen0);")

/** The outline of a piece and the two lines of light and shade drawn on it, kept until its size changes. */
internal class GlassEdge {
    private var shape: Shape? = null
    private var size = Size.Unspecified
    private var rtl = false
    private var dark = false
    private var density = 0f
    private val out = Path()
    private val inn = Path()
    private var outBrush: Brush? = null
    private var inBrush: Brush? = null
    private var glintBrush: Brush? = null
    private var sheenBrush: Brush? = null
    private var bare: Path? = null
    private var shadeV: Brush? = null
    private var shadeH: Brush? = null
    var radii = floatArrayOf(0f, 0f, 0f, 0f)
        private set

    fun fit(shape: Shape, size: Size, dir: LayoutDirection, d: Density, dark: Boolean) {
        if (!(size.width > 0f && size.height > 0f)) return
        val r = dir == LayoutDirection.Rtl
        if (this.shape == shape && this.size == size && rtl == r && this.dark == dark && density == d.density) return
        this.shape = shape; this.size = size; rtl = r; this.dark = dark; density = d.density
        val o = shape.createOutline(size, dir, d)
        out.reset(); inn.reset(); bare = null; shadeV = null; shadeH = null
        val by = 0.42f * d.density
        when (o) {
            is Outline.Rounded -> {
                val q = o.roundRect
                radii = floatArrayOf(q.topLeftCornerRadius.x, q.topRightCornerRadius.x, q.bottomRightCornerRadius.x, q.bottomLeftCornerRadius.x)
                out.addRoundRect(grown(q, by))
                inn.addRoundRect(grown(q, -by))
            }
            is Outline.Rectangle -> { radii = floatArrayOf(0f, 0f, 0f, 0f); out.addRect(o.rect.inflate(by)); inn.addRect(o.rect.deflate(by)) }
            is Outline.Generic -> if (shape is ContinuousShape) {
                val q = shape.rounded(size, dir, d)
                radii = floatArrayOf(q.topLeftCornerRadius.x, q.topRightCornerRadius.x, q.bottomRightCornerRadius.x, q.bottomLeftCornerRadius.x)
                out.addPath(continuousPath(grown(q, by)))
                inn.addPath(continuousPath(grown(q, -by)))
            } else { val c = min(22f * d.density, size.minDimension / 2f); radii = floatArrayOf(c, c, c, c); bare = o.path }
        }
        val rad = max(1f, radii.max())
        val f = (rad / max(1f, size.height)).coerceIn(0.001f, 0.5f)
        // The hairline: down the sides, less along the top and foot: a breath, so no line is seen drawn round a piece, light or dark.
        // (Its width is averaged over the pixels it crosses, which leaves about two thirds of it.) On the light page it is kept
        // to a breath: any more there and it reads as a drawn border, where the shape should come from the light and the shadow.
        val side = if (dark) 0.12f else 0.03f
        val cap = if (dark) 0.03f else 0.018f
        val ink = Color.Black
        outBrush = Brush.verticalGradient(0f to ink.copy(alpha = cap), f to ink.copy(alpha = side), 1f - f to ink.copy(alpha = side), 1f to ink.copy(alpha = cap * 1.25f), startY = 0f, endY = size.height)
        // The bevel: the cube of how far the edge faces up or down.
        // None on dark glass: any light there reads as a grey line round every key.
        // Light glass has only a breath of it: more reads as a white line along its top and foot.
        val shine = if (dark) 0f else 0.14f
        fun bevel(a: Float) = arrayOf(0f to a, f * 0.25f to a * 0.42f, f * 0.5f to a * 0.125f, f to 0f)
        val w = Color.White
        // The light a rounded edge of glass catches: along the corner that faces it, and again, fainter, where it leaves on the far side.
        val g = if (dark) 0.12f else 0.16f
        glintBrush = Brush.linearGradient(0f to w.copy(alpha = g), 0.26f to w.copy(alpha = g * 0.28f), 0.5f to w.copy(alpha = 0f), 0.76f to w.copy(alpha = g * 0.16f), 1f to w.copy(alpha = g * 0.62f), start = androidx.compose.ui.geometry.Offset.Zero, end = androidx.compose.ui.geometry.Offset(size.width, size.height))
        inBrush = Brush.verticalGradient(
            *bevel(shine).map { it.first to w.copy(alpha = it.second) }.toTypedArray(),
            *bevel(shine * 0.8f).reversed().map { (1f - it.first) to w.copy(alpha = it.second) }.toTypedArray(),
            startY = 0f, endY = size.height,
        )
    }

    /** The breath of shade just inside the edge, deepest 7 in under the lit top and along the sides (for a face drawn flat). */
    fun DrawScope.shade(o: androidx.compose.ui.graphics.Outline, face: Color) {
        if (size.minDimension < 24f * density) return
        val k = if (dark) 0.03f else 0.026f
        val v = shadeV ?: Brush.verticalGradient(0f to Color.Transparent, 7f * density / size.height.coerceAtLeast(20f * density) to Color.Black.copy(alpha = k), 18f * density / size.height.coerceAtLeast(20f * density) to Color.Transparent, startY = 0f, endY = size.height).also { shadeV = it }
        val e = 14f * density / size.width.coerceAtLeast(30f * density)
        val h = shadeH ?: Brush.horizontalGradient(0f to Color.Black.copy(alpha = k * 0.9f), e to Color.Transparent, 1f - e to Color.Transparent, 1f to Color.Black.copy(alpha = k * 0.9f), startX = 0f, endX = size.width).also { shadeH = it }
        drawOutline(o, v)
        drawOutline(o, h)
    }

    private fun grown(q: RoundRect, by: Float): RoundRect {
        fun c(r: CornerRadius) = CornerRadius(max(0f, r.x + by), max(0f, r.y + by))
        return RoundRect(q.left - by, q.top - by, q.right + by, q.bottom + by, c(q.topLeftCornerRadius), c(q.topRightCornerRadius), c(q.bottomRightCornerRadius), c(q.bottomLeftCornerRadius))
    }

    fun DrawScope.hairline(alpha: Float = 1f) {
        val b = outBrush ?: return
        drawPath(bare ?: out, b, alpha = alpha, style = Stroke((if (bare != null) 1.7f else 0.85f) * density))
    }

    fun DrawScope.bevel(alpha: Float = 1f) {
        val b = inBrush ?: return
        if (bare == null) { drawPath(inn, b, alpha = alpha, style = Stroke(1f * density)); glintBrush?.let { drawPath(inn, it, alpha = alpha, style = Stroke(1.1f * density)) } }
    }
}

/** What the face of glass that carries words goes towards, and how far: it reads over a strong photo and is
 * still tinted by it, but no shape behind it (a dark bubble, a drawing) stands in it as a stain. */
internal fun veilOf(dark: Boolean) = if (dark) floatArrayOf(0.1f, 0.62f) else floatArrayOf(1f, 0.5f)

/** The frost behind words is a little deeper too (the reference's tinted end). */
internal const val FROST_WORDS = 11f

/** What a piece of glass casts. Small pieces cast a close one, what floats over the page (a menu, a dialog) a wide one. */
internal fun glassShadows(c: Palette, floating: Boolean, card: Boolean = false): Array<androidx.compose.ui.graphics.shadow.Shadow> {
    fun s(r: Float, y: Float, a: Float, spread: Float = 0f) = androidx.compose.ui.graphics.shadow.Shadow(radius = r.dp, spread = spread.dp, color = Color.Black.copy(alpha = a), offset = androidx.compose.ui.unit.DpOffset(0.dp, y.dp))
    // Barely there: enough to lift a key off a page of its own colour, never a glow round it.
    // In the dark a shadow is only dirt on the page: what lies on it is told by being lighter than it, and only what floats casts one.
    if (c.dark && !floating) return emptyArray()
    if (card) return arrayOf(s(6f, 1.5f, 0.03f))
    return if (floating) arrayOf(s(32f, 8f, if (c.dark) 0.36f else 0.11f)) else arrayOf(s(7f, 1.5f, 0.055f))
}

/** A tint for a colour's ink on glass. */
internal fun Palette.glassFace(): Color = if (seeThrough) glass else glassOn(background, dark)

/** A card's or a chip's face: clear enough for the page's light to come through, clear of it enough for its words. */
internal fun Palette.clearFace(): Color = if (seeThrough || contrasted) glassFace() else if (dark) foreground.copy(alpha = 0.075f) else Color.White.copy(alpha = 0.56f)

/** A page tinted by its own picture (a plan, an editor): its glass is a veil of light that takes the page's colour, and casts nothing. */
internal val Palette.seeThrough: Boolean get() = glassShadow == Color.Transparent
