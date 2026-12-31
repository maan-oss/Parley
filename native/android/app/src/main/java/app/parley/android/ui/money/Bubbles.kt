package app.parley.android.ui.money

import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt

/** Where each circle's centre is from the middle of its box, and how much they were all made smaller to fit it. */
internal class Packed(val at: List<Pair<Float, Float>>, val scale: Float)

/** Circles set close together around the middle, wider than they are tall, the biggest first (lib/packed.ts). */
internal fun packed(radii: List<Float>, w: Float, h: Float, gap: Float = 9f): Packed {
    val at = ArrayList<Pair<Float, Float>>()
    fun far(x: Float, y: Float) = x * x + y * y * 3.2f
    radii.forEachIndexed { k, r ->
        if (k == 0) { at += 0f to 0f; return@forEachIndexed }
        var best: Pair<Float, Float>? = null
        fun look(x: Float, y: Float) {
            if (at.withIndex().any { (i, p) -> hypot(p.first - x, p.second - y) < r + radii[i] + gap - 0.01f }) return
            val b = best
            if (b == null || far(x, y) < far(b.first, b.second) - 0.01f) best = x to y
        }
        at.toList().forEachIndexed { i, p ->
            val d = r + radii[i] + gap
            for (q in 0 until 24) { val a = q * PI.toFloat() / 12 + k; look(p.first + d * cos(a), p.second + d * sin(a)) }
            // Resting against two at once.
            for (j in 0 until i) {
                val o = at[j]; val e = r + radii[j] + gap
                val c = hypot(o.first - p.first, o.second - p.second)
                if (c > d + e || c < abs(d - e) || c == 0f) continue
                val a = (d * d - e * e + c * c) / (2 * c); val t = sqrt(max(0f, d * d - a * a))
                val ux = (o.first - p.first) / c; val uy = (o.second - p.second) / c
                look(p.first + a * ux - t * uy, p.second + a * uy + t * ux)
                look(p.first + a * ux + t * uy, p.second + a * uy - t * ux)
            }
        }
        at += best ?: (0f to 0f)
    }
    if (at.isEmpty()) return Packed(at, 1f)
    val left = at.indices.minOf { at[it].first - radii[it] }; val right = at.indices.maxOf { at[it].first + radii[it] }
    val top = at.indices.minOf { at[it].second - radii[it] }; val bottom = at.indices.maxOf { at[it].second + radii[it] }
    val scale = min(1f, min(w / (right - left), h / (bottom - top)))
    return Packed(at.map { (x, y) -> (x - (left + right) / 2) * scale to (y - (top + bottom) / 2) * scale }, scale)
}
