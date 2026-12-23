package app.parley.android.ui.components

import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.CornerBasedShape
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.LayoutDirection
import kotlin.math.PI
import kotlin.math.atan
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt

// Apple's continuous corner, on cards, drawers and menus. The curve is that of render/shaders/corners.glsl of @moerat/liquid-glass
// (MIT, unzoid), the same one the glass's own shader bends round (GlassOptics.kt): an arc round the corner's middle that eases
// into each edge. Where a side is too short for the whole of it, that side gives it up, so a capsule keeps its round ends.

private const val SMOOTH = 0.8125f

/** A rounded shape with continuous corners. A circle or a capsule comes out as it was, and is clipped the quick way. */
internal data class ContinuousShape(val base: CornerBasedShape) : Shape {
    fun rounded(size: Size, dir: LayoutDirection, d: Density): RoundRect = when (val o = base.createOutline(size, dir, d)) {
        is Outline.Rounded -> o.roundRect
        is Outline.Rectangle -> RoundRect(o.rect)
        is Outline.Generic -> RoundRect(o.path.getBounds())
    }

    override fun createOutline(size: Size, layoutDirection: LayoutDirection, density: Density): Outline {
        val o = base.createOutline(size, layoutDirection, density)
        if (o !is Outline.Rounded) return o
        val q = o.roundRect
        val most = maxOf(q.topLeftCornerRadius.x, q.topRightCornerRadius.x, q.bottomRightCornerRadius.x, q.bottomLeftCornerRadius.x)
        if (most < 1f || most * 2f >= size.minDimension - 0.5f) return o
        return Outline.Generic(Kept.get(q))
    }

    /** The last outlines, by their box: a card asks for its own on every frame it is drawn. */
    private object Kept {
        private val paths = object : LinkedHashMap<RoundRect, Path>(64, 0.75f, true) {
            override fun removeEldestEntry(eldest: MutableMap.MutableEntry<RoundRect, Path>?) = size > 96
        }
        fun get(r: RoundRect): Path = synchronized(paths) { paths.getOrPut(r) { continuousPath(r) } }
    }
}

internal fun Shape.continuous(): Shape = if (this is CornerBasedShape && this != CircleShape) ContinuousShape(this) else this

/** How far from the arc's middle the edge is, over the corner's radius, at `psi` from the edge it eases into. */
private fun eased(s: Float, psi: Float): Float {
    val pa = (PI / 2 - PI / 4 * s).toFloat()
    if (s < 0.001f || psi <= pa) return 1f
    val span = (PI / 2).toFloat() + atan(s) - pa
    val root = sqrt(1f + s * s)
    val m1 = s * root * span
    val s2 = s * s
    val k1 = s2 * (-0.76417f + s * (0.00658f + s * (1.63745f - 0.77474f * s)))
    val k2 = s2 * (0.29963f + s * (-0.15395f + s * (0.60184f + 0.57503f * s)))
    val u = ((psi - pa) / span).coerceIn(0f, 1f)
    val v = 1f - u
    val bump = u * u * v * v
    return 1f + u * u * ((3f - 2f * u) * (root - 1f) + (u - 1f) * m1) + k1 * bump + k2 * bump * u
}

/** A round rectangle's outline with continuous corners, clockwise from the left end of its top left corner. */
internal fun continuousPath(q: RoundRect): Path {
    val path = Path()
    val hw = q.width / 2f
    val hh = q.height / 2f
    var first = true
    // sx, sy: which corner. It is walked from its side edge to its top (or bottom) one, or back.
    fun corner(r0: Float, sx: Float, sy: Float, fromSide: Boolean) {
        val r = min(r0, min(hw, hh))
        val x = if (sx > 0) q.right else q.left
        val y = if (sy > 0) q.bottom else q.top
        fun to(px: Float, py: Float) { if (first) { path.moveTo(px, py); first = false } else path.lineTo(px, py) }
        if (r < 0.5f) { to(x, y); return }
        val along = (hw / r - 1f).coerceIn(0f, SMOOTH)
        val down = (hh / r - 1f).coerceIn(0f, SMOOTH)
        val a = -atan(down)
        val b = (PI / 2).toFloat() + atan(along)
        val n = ((r / 3f).toInt() + 12).coerceIn(12, 44)
        for (i in 0..n) {
            val t = i / n.toFloat()
            val phi = if (fromSide) a + (b - a) * t else b + (a - b) * t
            val top = phi > PI / 4
            val rho = r * eased(if (top) along else down, if (top) phi else (PI / 2).toFloat() - phi)
            to(x - sx * (r - rho * cos(phi)), y - sy * (r - rho * sin(phi)))
        }
    }
    corner(q.topLeftCornerRadius.x, -1f, -1f, true)
    corner(q.topRightCornerRadius.x, 1f, -1f, false)
    corner(q.bottomRightCornerRadius.x, 1f, 1f, true)
    corner(q.bottomLeftCornerRadius.x, -1f, 1f, false)
    path.close()
    return path
}
