package app.parley.android.ui.chats

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.lerp
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * The streak's plants, drawn from numbers (lib/plants.ts has the same ones): flat shapes, each leaf and petal in two tones with
 * its vein, on a 200 by 200 sheet with the ground at 100, 178. `day` is how old the plant is, 1 to 21, and may fall between two
 * days while it grows.
 */
internal enum class Plant(val top: Long, val glow: Long) {
    Tulip(0xFFE8683A, 0xFFFFD79A), Bell(0xFF7A63C9, 0xFFDCCDF7), Cactus(0xFF3F8F6B, 0xFFCDEAC0), Lotus(0xFFD0577F, 0xFFFFD3CF), Sunflower(0xFFD9921E, 0xFFFFE9A3);
}
internal const val ICE_TOP = 0xFF5B95C9
internal const val ICE_GLOW = 0xFFD6EBF8

private class Tones(base: Long, light: Long, vein: Long) { val base = Color(base); val light = Color(light); val vein = Color(vein) }
private val LEAF = Tones(0xFF5B9A4C, 0xFF7FBC63, 0xFF417A39)
private val DEEP = Tones(0xFF4A8A45, 0xFF6BAB58, 0xFF356B34)

private fun span(day: Float, a: Float, b: Float): Float { val p = ((day - a) / (b - a)).coerceIn(0f, 1f); return p * p * (3 - 2 * p) }
private fun mix(a: Float, b: Float, p: Float) = a + (b - a) * p

/** The plant, filling the scope's square. `ice`: how far it is frozen over, 0 to 1. `lean`: the wind, in degrees about its foot. */
internal fun DrawScope.drawPlant(kind: Plant, day: Float, ice: Float = 0f, lean: Float = 0f, shadow: Boolean = true, ghost: Color? = null) {
    val k = min(size.width, size.height) / 200f
    withTransform({ scale(k, k, Offset.Zero) }) {
        if (shadow && ghost == null) drawOval(Color.Black, Offset(56f, 175f), androidx.compose.ui.geometry.Size(88f, 12f), alpha = 0.10f)
        withTransform({ rotate(lean, Offset(100f, 178f)) }) { Pen(this, ice, ghost).draw(kind, day) }
    }
}

private class Pen(private val d: DrawScope, private val ice: Float, private val ghost: Color?) {
    private val path = Path()
    private fun ink(c: Color): Color {
        if (ghost != null) return ghost
        if (ice <= 0f) return c
        val l = 0.3f * c.red + 0.59f * c.green + 0.11f * c.blue
        // Frozen: its own colour mostly gone to the light it has, in blue.
        return lerp(c, Color(min(1f, 0.30f + l * 0.72f), min(1f, 0.44f + l * 0.66f), min(1f, 0.58f + l * 0.56f)), ice * 0.82f)
    }
    private fun fill(c: Color) = d.drawPath(path, ink(c))

    private fun blade(x: Float, y: Float, deg: Float, len: Float, wide: Float, t: Tones, bend: Float = 0f, veined: Boolean = true) {
        if (len < 2.5f) return
        val a = -deg * Math.PI.toFloat() / 180f
        val c = cos(a); val s = sin(a)
        fun X(u: Float, v: Float) = x + u * c - v * s
        fun Y(u: Float, v: Float) = y + u * s + v * c
        fun to(u1: Float, v1: Float, u2: Float, v2: Float, u3: Float, v3: Float) = path.cubicTo(X(u1, v1), Y(u1, v1), X(u2, v2), Y(u2, v2), X(u3, v3), Y(u3, v3))
        val h = wide / 2
        path.rewind(); path.moveTo(x, y)
        to(len * 0.18f, -h * 1.25f, len * 0.72f, -h * 1.35f - bend * 0.5f, len, -bend)
        to(len * 0.78f, h * 1.2f - bend * 0.5f, len * 0.22f, h * 1.3f, 0f, 0f)
        path.close(); fill(t.base)
        if (ghost != null) return
        path.rewind(); path.moveTo(x, y)
        to(len * 0.18f, -h * 1.25f, len * 0.72f, -h * 1.35f - bend * 0.5f, len, -bend)
        to(len * 0.66f, -bend * 0.42f, len * 0.3f, -h * 0.1f, 0f, 0f)
        path.close(); fill(t.light)
        if (!veined) return
        path.rewind(); path.moveTo(X(len * 0.08f, 0f), Y(len * 0.08f, 0f))
        to(len * 0.3f, -h * 0.1f, len * 0.6f, -bend * 0.4f, len * 0.84f, -bend * 0.72f)
        stroke(t.vein, max(0.7f, wide * 0.045f))
    }
    private fun stroke(c: Color, w: Float) = d.drawPath(path, ink(c), style = Stroke(w, cap = StrokeCap.Round))
    private fun line(x1: Float, y1: Float, x2: Float, y2: Float, c: Color, w: Float) = d.drawLine(ink(c), Offset(x1, y1), Offset(x2, y2), w, StrokeCap.Round)
    private fun quad(x1: Float, y1: Float, cx: Float, cy: Float, x2: Float, y2: Float, c: Color, w: Float) { path.rewind(); path.moveTo(x1, y1); path.quadraticTo(cx, cy, x2, y2); stroke(c, w) }
    private fun oval(x: Float, y: Float, rx: Float, ry: Float, c: Color) = d.drawOval(ink(c), Offset(x - rx, y - ry), androidx.compose.ui.geometry.Size(rx * 2, ry * 2))

    fun draw(kind: Plant, day: Float) = when (kind) { Plant.Cactus -> cactus(day); Plant.Lotus -> lotus(day); else -> stemmed(kind, day) }

    private val G = 178f

    private fun cactus(day: Float) {
        val tall = mix(26f, 84f, span(day, 0f, 14f))
        val wide = mix(24f, 46f, span(day, 0f, 12f))
        fun arm(side: Int, from: Float, grown: Float) {
            if (grown < 0.03f) return
            val x = 100 + side * (wide / 2 - 3)
            val reach = side * 17 * grown
            val up = 27 * grown
            val w = 14 * mix(0.5f, 1f, grown)
            line(x, from, x + reach, from, LEAF.base, w)
            line(x + reach, from, x + reach, from - up, LEAF.base, w)
            line(x + reach - 2.6f, from - 1, x + reach - 2.6f, from - up, LEAF.light, 4 * grown)
        }
        arm(-1, G - tall * 0.4f, span(day, 7f, 13f))
        arm(1, G - tall * 0.56f, span(day, 10f, 16f))
        val r = min(wide, tall) / 2
        val headTop = G - tall
        path.rewind(); path.moveTo(100 - r, G); path.lineTo(100 - r, headTop + r); path.arcTo(Rect(100 - r, headTop, 100 + r, headTop + 2 * r), 180f, 180f, false); path.lineTo(100 + r, G); path.close(); fill(LEAF.base)
        if (ghost == null) {
            path.rewind(); path.moveTo(100 - r, G); path.lineTo(100 - r, headTop + r); path.arcTo(Rect(100 - r, headTop, 100 + r, headTop + 2 * r), 180f, 90f, false); path.lineTo(100 - r * 0.18f, G); path.close(); fill(LEAF.light)
            for (q in floatArrayOf(-0.45f, 0f, 0.45f)) line(100 + r * q, G - 3, 100 + r * q, headTop + r * (1.05f - 0.25f * (1 - abs(q) * 2)), LEAF.vein, 1.2f)
        }
        val bloom = span(day, 11f, 20f)
        val pink = Tones(0xFFE2557C, 0xFFF58AA3, 0xFFB93A60)
        for (deg in intArrayOf(150, 30, 120, 60, 90)) blade(100f, headTop + 3, deg.toFloat(), 25 * bloom, 15 * bloom, pink, 0f, deg == 90)
        val side = span(day, 16f, 21f)
        for (deg in intArrayOf(135, 45, 90)) blade(100 - wide / 2 + 3 - 17, G - tall * 0.4f - 32, deg.toFloat(), 13 * side, 9 * side, pink, 0f, false)
        if (bloom > 0.5f) oval(100f, headTop + 1, 4 * bloom, 2.6f * bloom, Color(0xFFFFD66E))
    }

    private fun lotus(day: Float) {
        val pad = mix(20f, 52f, span(day, 0f, 8f))
        oval(100f, G - 4, pad, pad * 0.24f, DEEP.base)
        oval(100 - pad * 0.1f, G - 6, pad * 0.82f, pad * 0.17f, DEEP.light)
        val second = span(day, 4f, 11f)
        if (second > 0.03f) oval(100 + pad * 0.78f, G + 3, 22 * second, 6 * second, LEAF.base)
        if (day <= 3f) return
        val s = mix(0.12f, 1f, span(day, 3f, 16f))
        val open = span(day, 9f, 21f)
        val cy = G - 6 - mix(4f, 16f, span(day, 3f, 9f))
        val back = Tones(0xFFD9587F, 0xFFEC84A0, 0xFFB23F66)
        val front = Tones(0xFFEE86A4, 0xFFFBB6C4, 0xFFCF5D82)
        line(100f, G - 6, 100f, cy, LEAF.base, 5f)
        fun ring(k: Float, t: Tones, len: Float, w: Float) { for (side in intArrayOf(-1, 1)) blade(100f, cy + 3, 90 + side * 78 * k * mix(0.24f, 1f, open), len * s * (if (k == 1f) mix(0.8f, 1f, open) else 1f), w * s, t, side * 3 * k * s, k < 1f) }
        ring(1f, back, 58f, 22f); ring(0.62f, front, 50f, 21f); ring(0.24f, back, 46f, 20f)
        blade(100f, cy + 3, 90f, 48 * s, 22 * s, front)
        for (side in intArrayOf(-1, 1)) blade(100f, cy + 4, 90 + side * 34 * mix(0.4f, 1f, open), 33 * s, 18 * s, front, side * 2 * s)
    }

    private fun stemmed(kind: Plant, day: Float) {
        val tall = mix(20f, if (kind == Plant.Sunflower) 96f else 66f, span(day, 0f, 13f))
        val lean = if (kind == Plant.Bell) 5f else 0f
        val tx = 100 + lean
        val ty = G - tall
        val young = mix(0.42f, 1f, span(day, 0f, 9f))
        quad(100f, G, 100 - lean, G - tall * 0.5f, tx, ty + 3, LEAF.base, mix(4.5f, 7.5f, young))
        if (ghost == null) quad(98.6f, G - 2, 98.6f - lean, G - tall * 0.5f, tx - 1.4f, ty + 6, LEAF.light, mix(1.4f, 2.4f, young))
        // Its first two leaves open at its tip, and are the ones at its foot once it has grown past them.
        val low = span(day, 3f, 10f)
        val first = mix(0.7f, 1.05f, span(day, 0f, 4f))
        if (kind == Plant.Sunflower) {
            fun early(side: Int, y: Float, l: Float) = blade(mix(tx, 100f, low), mix(ty + 2, G - tall * y, low), if (side > 0) mix(34f, 24f, low) else mix(148f, 156f, low), mix(32 * first, l, low), mix(17 * first, 23f, low), if (side > 0) LEAF else DEEP, side * mix(-3f, -5f, low))
            early(-1, 0.3f, 44f); early(1, 0.46f, 42f)
            fun late(side: Int, y: Float, l: Float) { val g = span(day, 3 + y * 6, 9 + y * 8); blade(100f, G - tall * y, if (side > 0) 24f else 156f, l * g, 23 * g * (l / 44), if (side > 0) LEAF else DEEP, side * -5 * g) }
            late(-1, 0.62f, 28f); late(1, 0.74f, 24f)
        } else {
            for (side in intArrayOf(-1, 1)) blade(mix(tx, 100f, low), mix(ty + 2, G - 3, low), if (side > 0) mix(34f, 28f, low) else mix(148f, 152f, low), mix(32 * first, 58f, low), mix(17 * first, 25f, low), if (side > 0) LEAF else DEEP, side * mix(-3f, -9f, low))
            if (kind == Plant.Bell) { val g = span(day, 5f, 12f); blade(100f, G - 6, 118f, 50 * g, 16 * g, LEAF, 8 * g) }
        }
        if (day <= 4f) return
        val s = span(day, 4f, 15f)
        val open = span(day, 10f, 21f)
        when (kind) {
            Plant.Tulip -> {
                val back = Tones(0xFFCF4163, 0xFFE2607C, 0xFFA92F50)
                val front = Tones(0xFFE85F7F, 0xFFF98EA1, 0xFFC3436A)
                val small = span(day, 13f, 19f)
                if (small >= 0.03f) for (side in intArrayOf(-1, 1)) {
                    val x = tx + side * 23 * small
                    val y = ty + 12
                    quad(tx, ty + 26, tx + side * 17 * small, ty + 25, x, y, LEAF.base, 3.4f)
                    blade(x, y + 1, 90f - side * 16, 25 * small, 14 * small, back, 0f, false)
                    blade(x, y + 1, 90f + side * 6, 24 * small, 13 * small, front)
                }
                for (q in intArrayOf(-1, 1)) blade(tx, ty + 4, 90 + q * mix(8f, 25f, open), 50 * s, 26 * s, back, q * 4 * s)
                blade(tx, ty + 4, 90f, 55 * s, 25 * s, back, 0f, false)
                for (q in intArrayOf(-1, 1)) blade(tx, ty + 6, 90 + q * mix(4f, 13f, open), 46 * s, 25 * s, front, q * -4 * s)
                for (q in intArrayOf(-1, 1)) blade(tx, ty + 8, 90f + q * 40, 19 * s, 11 * s, LEAF, q * 3f, false)
            }
            Plant.Bell -> {
                val lilac = Tones(0xFF7F66CF, 0xFFA68FE6, 0xFF5E47AB)
                val pale = Tones(0xFFA893EA, 0xFFCABCF7, 0xFF7B64C8)
                for (q in intArrayOf(-1, 1)) blade(tx, ty + 6, 90 + q * mix(5f, 34f, open), 50 * s * mix(0.7f, 1f, open), 20 * s, lilac, q * 7 * s * open)
                blade(tx, ty + 6, 90f, 52 * s * mix(0.75f, 1f, open), 21 * s, pale)
                for (q in intArrayOf(-1, 1)) blade(tx + q * 2, ty + 12, 90 + q * mix(12f, 38f, open), 52 * s * mix(1f, 0.72f, open), 19 * s, if (q < 0) LEAF else DEEP, q * -8 * s)
            }
            else -> {
                val gold = Tones(0xFFE9A01F, 0xFFFCC648, 0xFFC47E12)
                val under = Tones(0xFFD3871A, 0xFFE9A834, 0xFFB26F10)
                val r = 17 * s
                val len = 25 * s * mix(0.35f, 1f, open)
                val y = ty - 4
                for (i in 0 until 14) blade(tx, y, i * 360 / 14f + 13, r + len * 0.94f, 13 * s, under, 0f, false)
                for (i in 0 until 14) blade(tx, y, i * 360 / 14f, r + len, 13.5f * s, gold, 0f, false)
                oval(tx, y, r, r, Color(0xFF5A3A20))
                oval(tx, y, r * 0.68f, r * 0.68f, Color(0xFF744C29))
                for (i in 0 until 22) {
                    val q = r * 0.92f * sqrt((i + 0.6f) / 22)
                    val w = i * 2.39996f
                    oval(tx + q * cos(w), y + q * sin(w), 1.15f * s, 1.15f * s, Color(0xFFE0A34A))
                }
            }
        }
    }
}
