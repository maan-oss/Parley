package app.parley.android.ui.components

import android.graphics.RenderEffect
import android.graphics.RuntimeShader
import android.os.Build
import androidx.annotation.RequiresApi
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ShaderBrush
import androidx.compose.ui.graphics.asComposeRenderEffect
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.layer.GraphicsLayer
import androidx.compose.ui.graphics.layer.drawLayer
import androidx.compose.ui.unit.IntSize
import kotlin.math.ceil

// The lens a held control lifts into: a switch's and a slider's knob, a tab bar's and a row of choices' selection. Clear glass,
// that bends and magnifies what is under it, splits its light a little at the rim, and stands off the bar on a ring of shade.
// Shading and numbers from @moerat/liquid-glass (MIT): glass.frag.glsl (thumbRefraction, tabRay, tabContent, composeThumb),
// tab-dispersion.frag.glsl and lighting.glsl.

private const val COMMON = """
uniform float4 lensBox;  // middle, half size, dp
uniform float px;
uniform float dark;
uniform float lift;
uniform float expansion;

float2 capsule(float2 p, float4 box, out float2 n) {
  float2 rel = p - box.xy;
  float r = min(box.z, box.w);
  float2 q = abs(rel) - (box.zw - r);
  float2 s = float2(rel.x < 0.0 ? -1.0 : 1.0, rel.y < 0.0 ? -1.0 : 1.0);
  float2 m = max(q, float2(0.0));
  float l = length(m);
  if (q.x > 0.0 && q.y > 0.0) n = m / max(l, 1e-4) * s;
  else if (q.x > q.y) n = float2(s.x, 0.0);
  else n = float2(0.0, s.y);
  return float2(l + min(max(q.x, q.y), 0.0) - r, r);
}
float lens(float within, float band) {
  float t = clamp(within / max(band, 1e-4), 0.0, 1.0);
  return 1.0 - sqrt(t * (2.0 - t));
}
float cover(float d) { return 1.0 - smoothstep(-0.8 / px, 0.8 / px, d); }
float gauss(float x) {
  float a = abs(x) * 0.70710678;
  float t = 1.0 + a * (0.278393 + a * (0.230389 + a * (0.000972 + a * 0.078108)));
  float t2 = t * t;
  return 0.5 * (1.0 + sign(x) * (1.0 - 1.0 / (t2 * t2)));
}
float edgeBand(float d, float width) {
  float e = 0.8 / px;
  if (d < -e || d > width + e) return 0.0;
  return smoothstep(-e, e, d) * (1.0 - smoothstep(width * 0.35 - e, width + e, d));
}
float ringOf(float2 p, float strength) {
  float2 n;
  float sigma = mix(1.0, 3.0, lift);
  float d = capsule(p - float2(0.0, 8.0), lensBox, n).x;
  return clamp(strength * lift * (gauss((d + 4.0) / sigma) - gauss(d / sigma)), 0.0, 1.0);
}
float hair(float2 n, float d, float under) {
  float band = edgeBand(d, 0.85);
  float flank = 1.0 - abs(n.y);
  // (Under half of the source's: at its full strength it read as a black line drawn round the lens.)
  float s = 0.14 * mix(mix(0.3, 0.0, dark), 1.0, flank);
  return min((1.45 + 0.6 * abs(n.y)) * band * min(s / max(under, 0.35), 0.9), 0.95);
}
"""

/** What is under the lens, drawn again bent by it. `kind` 0: the bar's glass (bent, not magnified); 1: its words and symbols. */
private const val BEND_AGSL = """
uniform shader content;
uniform float2 offset;
uniform float magnify;
uniform float kind;
uniform float reach;
uniform float2 bar;
$COMMON
half4 at(float2 p) { return content.eval(p * px - offset); }
half4 main(float2 coord) {
  float2 p = (coord + offset) / px;
  float2 n;
  float2 f = capsule(p, lensBox, n);
  float c = cover(f.x);
  if (c <= 0.0) return half4(0.0);
  float within = max(-f.x, 0.0);
  float size = 2.0 * f.y;
  float2 q;
  if (kind < 0.5) {
    // The bar's own glass, taken along its middle line: bent, its edge came through the lens several times over, as rings.
    float end = min(bar.y * 0.5, bar.x * 0.5);
    q = float2(clamp(p.x, end, bar.x - end), bar.y * 0.5);
  } else {
    float material = 0.2 * size * lift * lens(within, 0.16 * size);
    float inside = reach * lift * lens(within + material, 0.64 * reach);
    q = lensBox.xy + (p - n * (material + inside) - lensBox.xy) / max(magnify, 1e-3);
  }
  half4 base = at(q);
  // The rim splits the light it lets through (tab-dispersion.frag.glsl): seven images a hair apart, warm on one side and cool on
  // the other, all the way out at the edge and gone 14 in.
  float band = min(14.0, 0.5 * f.y);
  if (kind > 0.5 && within < band && lift > 0.01) {
    float2 axis = float2(-0.258819 * n.x + 0.965926 * n.y, 0.965926 * n.x + 0.258819 * n.y);
    float2 st = axis * (size * lift / 57.0);
    half4 w1 = at(q + st); half4 c1 = at(q - st);
    half4 w2 = at(q + 2.0 * st); half4 c2 = at(q - 2.0 * st);
    half4 w3 = at(q + 3.0 * st); half4 c3 = at(q - 3.0 * st);
    half4 sum;
    sum.r = (w1.r + 2.0 * w2.r + 3.0 * w3.r) / 6.0;
    sum.g = (3.0 * base.g + 2.0 * (w1.g + c1.g) + (w2.g + c2.g)) / 9.0;
    sum.b = (c1.b + 2.0 * c2.b + 3.0 * c3.b) / 6.0;
    sum.a = max(max((w1.a + 2.0 * w2.a + 3.0 * w3.a) / 6.0, (c1.a + 2.0 * c2.a + 3.0 * c3.a) / 6.0), (3.0 * base.a + 2.0 * (w1.a + c1.a) + w2.a + c2.a) / 9.0);
    base = mix(base, half4(min(sum.rgb, half3(sum.a)), sum.a), half((1.0 - within / band) * lift));
  }
  // Words bent right into the rim ran round it as black dashes: they thin out over its last few points.
  float clear = kind < 0.5 ? 1.0 : mix(1.0, smoothstep(0.0, 5.0, within), lift);
  return base * half(c * clear);
}
"""

/** The light and shade of the lens itself, over what it bends. */
private const val SHELL_AGSL = """
$COMMON
uniform float milk;
half4 main(float2 coord) {
  float2 p = coord / px;
  float2 n;
  float2 f = capsule(p, lensBox, n);
  float d = f.x;
  float c = cover(d);
  float within = max(-d, 0.0);
  float shade = c < 1.0 ? ringOf(p, 0.1) : 0.0;
  shade += hair(n, d, mix(0.95, 0.1, dark)) * lift * (1.0 - c) * (1.0 - shade);
  half4 outside = half4(0.0, 0.0, 0.0, half(shade * (1.0 - c)));
  if (c <= 0.0) return outside;
  float t = within / max(f.y, 1.0);
  float along = abs(n.y);
  float shine = along * along * along;
  float white = milk * lift;
  float ends = (1.0 - along) * (1.0 - smoothstep(0.16, 0.56, t));
  // lighting.glsl finish: a sheen just inside its top and foot, and a hair of light on the bevel itself.
  white += (within < 6.0 ? mix(0.099, 0.0825, dark) * shine * (1.0 - within / 6.0) : 0.0) * lift;
  white += mix(0.3, 0.26, dark) * shine * edgeBand(within, 1.02) * lift;
  float black = mix(0.05, 0.1, dark) * ends * lift;
  black += edgeBand(within, 0.9 / px) * mix(0.05, 0.05 * (1.0 - along), dark) * lift;
  float a = 1.0 - (1.0 - white) * (1.0 - black);
  return half4(half3(half(white * (1.0 - black))), half(a)) * half(c) + outside;
}
"""

/** A knob over its track: the track is worked out where the lens looks, so nothing has to be captured. */
private const val KNOB_AGSL = """
$COMMON
uniform float4 track;    // middle, half size
uniform float4 fillBox;  // the filled part of it: middle, half size
uniform float4 trackA;   // its colour
uniform float4 trackB;   // the rest's
uniform float4 ground;
uniform float toggle;

float3 scene(float2 p) {
  float2 n;
  float3 under = mix(ground.rgb, trackB.rgb, trackB.a * cover(capsule(p, track, n).x));
  return fillBox.z <= 0.0 ? under : mix(under, trackA.rgb, trackA.a * cover(capsule(p, fillBox, n).x));
}
half4 main(float2 coord) {
  float2 p = coord / px;
  float2 n;
  float2 f = capsule(p, lensBox, n);
  float d = f.x + 0.5;
  float c = cover(d);
  float shade = 0.0;
  if (c < 1.0) {
    shade = ringOf(p, mix(0.15, 0.4, dark)) * (1.0 - c);
    shade += hair(n, d, dot(ground.rgb, float3(0.2126, 0.7152, 0.0722))) * (1.0 - shade);
  }
  half4 result = half4(0.0, 0.0, 0.0, half(shade));
  if (c <= 0.0) return result * half(lift);
  float within = max(-d, 0.0);
  float size = 2.0 * f.y;
  float inner = min(60.0, 0.3 * size) * lift * lens(within, min(20.0, 0.18 * size) * lift);
  float below = toggle > 0.5 ? (50.0 - 41.0 * expansion) * lens(within + inner, 36.0) : 0.0;
  float3 seen = scene(p + n * (below * lift - inner));
  float t = within / f.y;
  float facing = -n.y;
  float flank = 1.0 - abs(facing);
  float shoulder = t < 0.5 ? smoothstep(0.0, 0.5, t) : 1.0 - smoothstep(0.5, 0.94, t);
  float sh = max(facing, 0.0) * shoulder;
  float ends = flank * (1.0 - smoothstep(0.16, 0.56, t));
  float l = dot(seen, float3(0.2126, 0.7152, 0.0722));
  float3 chroma = seen - l;
  seen = mix(seen, float3(1.0), 0.1) + 0.1 * chroma;
  float deep = 0.05;
  if (toggle > 0.5) { deep = 0.16; sh *= smoothstep(0.08, 0.26, dot(seen, float3(0.2126, 0.7152, 0.0722))); ends *= 1.35; }
  seen = min(seen, float3(1.0)) * (1.0 - deep * sh - mix(0.07, 0.145, dark) * ends);
  seen = max(seen - 0.032 * sh, float3(0.0));
  if (toggle > 0.5) {
    float bevel = edgeBand(within, 1.2);
    if (bevel > 0.0) {
      float reach = max(0.28 * size * abs(n.y), 1.0 / px);
      float x = p.x - lensBox.x;
      float y = p.y - n.y * (0.135 * size);
      float3 left = scene(float2(min(p.x, lensBox.x - reach), y));
      float3 right = scene(float2(max(p.x, lensBox.x + reach), y));
      seen = mix(seen, mix(left, right, smoothstep(-reach, reach, x)), bevel * abs(n.y) * lift);
    }
  }
  float along = abs(facing);
  seen *= 1.0 - edgeBand(within, 0.9 / px) * mix(0.16, (toggle > 0.5 ? 0.4 : 0.07) * (1.0 - along), dark);
  half4 body = half4(half3(clamp(seen, 0.0, 1.0)), 1.0) * half(c);
  return (body + result * half(1.0 - c)) * half(lift);
}
"""

/** Whether this phone draws glass with shaders: Android 13 and up, and its own compiler takes every one of them (asked once). */
internal val lensAble: Boolean by lazy { Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU && runCatching { listOf(GLASS_AGSL, MELT_AGSL, BEND_AGSL, SHELL_AGSL, KNOB_AGSL).forEach { RuntimeShader(it) } }.isSuccess }

@RequiresApi(33)
private fun RuntimeShader.common(lens: Rect, density: Float, dark: Boolean, lift: Float, expansion: Float) {
    setFloatUniform("lensBox", lens.center.x / density, lens.center.y / density, lens.width / 2f / density, lens.height / 2f / density)
    setFloatUniform("px", density)
    setFloatUniform("dark", if (dark) 1f else 0f)
    setFloatUniform("lift", lift)
    setFloatUniform("expansion", expansion)
}

/** A control's lens: its shaders, made once, and the layers it bends. */
@RequiresApi(33)
internal class LensPainter {
    private val bend = RuntimeShader(BEND_AGSL)
    private val shell by lazy { RuntimeShader(SHELL_AGSL) }
    private val knob by lazy { RuntimeShader(KNOB_AGSL) }

    /** Draws `from` (a picture of the control, its corner at 0,0) again through the lens, into `into`. */
    fun DrawScope.bent(from: GraphicsLayer, into: GraphicsLayer, lens: Rect, dark: Boolean, lift: Float, expansion: Float, magnify: Float, words: Boolean, reach: Float = 17.5f) {
        val pad = ceil(28f * density)
        val s = IntSize((size.width + 2 * pad).toInt(), (size.height + 2 * pad).toInt())
        into.record(this, layoutDirection, s) { translate(pad, pad) { drawLayer(from) } }
        // A shader's values are read when the effect is made, so each layer keeps its own.
        val sh = bend
        sh.common(lens, density, dark, lift, expansion)
        sh.setFloatUniform("offset", -pad, -pad)
        sh.setFloatUniform("magnify", magnify)
        sh.setFloatUniform("kind", if (words) 1f else 0f)
        sh.setFloatUniform("reach", reach)
        sh.setFloatUniform("bar", size.width / density, size.height / density)
        into.renderEffect = RenderEffect.createRuntimeShaderEffect(sh, "content").asComposeRenderEffect()
        into.alpha = (4f * lift).coerceAtMost(1f)
        translate(-pad, -pad) { drawLayer(into) }
    }

    fun DrawScope.shell(lens: Rect, dark: Boolean, lift: Float, milk: Float = 0.06f) {
        shell.common(lens, density, dark, lift, lift)
        shell.setFloatUniform("milk", milk)
        val r = lens.inflate(24f * density)
        drawRect(ShaderBrush(shell), r.topLeft, r.size)
    }

    fun DrawScope.knob(lens: Rect, dark: Boolean, lift: Float, expansion: Float, track: Rect, filled: Rect, a: Color, b: Color, ground: Color, toggle: Boolean) {
        knob.common(lens, density, dark, lift, expansion)
        knob.setFloatUniform("track", track.center.x / density, track.center.y / density, track.width / 2f / density, track.height / 2f / density)
        knob.setFloatUniform("trackA", a.red, a.green, a.blue, a.alpha)
        knob.setFloatUniform("trackB", b.red, b.green, b.blue, b.alpha)
        knob.setFloatUniform("fillBox", filled.center.x / density, filled.center.y / density, filled.width / 2f / density, filled.height / 2f / density)
        knob.setFloatUniform("ground", ground.red, ground.green, ground.blue, 1f)
        knob.setFloatUniform("toggle", if (toggle) 1f else 0f)
        val r = lens.inflate(24f * density)
        drawRect(ShaderBrush(knob), r.topLeft, r.size)
    }
}

/** The lens on a phone that can't bend light: clear, with its shade. */
internal fun DrawScope.plainLens(lens: Rect, lift: Float, dark: Boolean) {
    val r = androidx.compose.ui.geometry.CornerRadius(lens.height / 2f)
    drawRoundRect(Color.White.copy(alpha = (if (dark) 0.12f else 0.4f) * lift), lens.topLeft, Size(lens.width, lens.height), r)
    drawRoundRect(Color.Black.copy(alpha = 0.16f * lift), lens.topLeft - Offset(0.5f, 0.5f) * density, Size(lens.width + density, lens.height + density), r, androidx.compose.ui.graphics.drawscope.Stroke(density))
}
