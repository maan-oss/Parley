package app.parley.android.ui.components

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import kotlin.math.max
import kotlin.math.min

/**
 * A menu coming out of its key and going back into it, as the website's (lib/menu-melt.ts), on the springs of motion/menu.ts in
 * @moerat/liquid-glass (MIT). The glass starts as the key itself, its very shape and place, and flows out of it: across first,
 * then down past its size and back, the words coming into focus inside it. The key stays where it is. In px.
 */
internal class MenuMorph {
    /** How far each way it has flowed: down (or up), and across. */
    val open = GlassSpring()
    private val wide = GlassSpring()
    private val label = GlassSpring()
    private var opening = true

    fun go(on: Boolean, still: Boolean) {
        opening = on
        val end = if (on) 1f else 0f
        if (still) { open.set(end); wide.set(end); label.set(end); return }
        if (on) { wide.to(1f, 0.34f, 0.8f); open.to(1f, 0.43f, 0.72f); label.to(1f, 0.3f, 1f) }
        else { open.to(0f, 0.3f, 0.92f); wide.to(0f, 0.36f, 0.92f); label.to(0f, 0.15f, 1f) }
    }

    fun step(dt: Float): Boolean {
        var m = open.step(dt)
        m = wide.step(dt) || m
        return label.step(dt) || m
    }

    val fadedOut get() = !opening && open.value < 0.02f && wide.value < 0.03f

    class Frame(val panel: Rect, val corner: Float, val key: Rect, val keyScale: Float, val merge: Float, val alpha: Float, val iconAlpha: Float, val words: Float, val wordsScale: Float, val blur: Float, val shift: Offset, /** How thick its face is: a key's at first, a panel of words' once it is one. */ val thick: Float = 1f)

    companion object {
        val NOTHING = Frame(Rect.Zero, 0f, Rect.Zero, 0f, 0f, 0f, 0f, 0f, 1f, 0f, Offset.Zero)

        /** What the glass starts as: the key, or, for a wide row or a picture, a round piece of it by the card's near end. */
        fun seed(anchor: Rect, panel: Rect, d: Float): Rect {
            if (anchor.width <= 120f * d && anchor.height <= 80f * d) return anchor
            val half = 22f * d
            val x = if (anchor.center.x > panel.center.x) min(anchor.right, panel.right) - half else max(anchor.left, panel.left) + half
            val y = if (panel.center.y > anchor.center.y) anchor.bottom - half else anchor.top + half
            return Rect(x - half, y - half, x + half, y + half)
        }
    }

    /** From the key at `b` to its place `p`. The words turn about [corner]. */
    fun frame(p: Rect, b: Rect, radius: Float, d: Float, rtl: Boolean): Frame {
        val h = open.value
        val across = wide.value
        val left = mix(b.left, p.left, across)
        val right = max(left + 1f, mix(b.right, p.right, across))
        val top = mix(b.top, p.top, h)
        val foot = max(top + 1f, mix(b.bottom, p.bottom, h))
        val grown = h.coerceIn(0f, 1f)
        val far = corner(p, b, rtl)
        return Frame(
            Rect(left, top, right, foot), min(min(right - left, foot - top) / 2f, mix(min(b.width, b.height) / 2f, radius, smooth(grown / 0.6f))), Rect.Zero, 0f, 0f, smooth(max(h, across) / 0.12f), 0f,
            label.value.coerceIn(0f, 1f) * smooth((h - 0.12f) / 0.5f), mix(0.84f, 1f, h), 7f * (1f - smooth(grown / 0.85f)) * d,
            Offset(if (far.x > 0f) right - p.right else left - p.left, if (far.y > 0f) foot - p.bottom else top - p.top), smooth((h - 0.05f) / 0.5f),
        )
    }

    /** The card's corner on the side its symbols are (so none is cut by the glass on its way out) and at the key's end, 0 or 1 each way. */
    fun corner(p: Rect, b: Rect, rtl: Boolean) = Offset(if (rtl) 1f else 0f, if (b.center.y > p.center.y) 1f else 0f)

    private fun mix(a: Float, b: Float, t: Float) = a + (b - a) * t
    private fun smooth(v: Float): Float { val t = v.coerceIn(0f, 1f); return t * t * (3f - 2f * t) }
}
