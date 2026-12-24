package app.parley.android.ui.components

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import kotlin.math.max
import kotlin.math.min

/**
 * A menu coming out of its key and going back into it, on the springs of motion/menu.ts in @moerat/liquid-glass (MIT). The key
 * itself stays where it is. In px.
 */
/** How big the card is as it leaves the key. */
private const val FROM = 0.16f

internal class MenuMorph {
    val open = GlassSpring()
    private val label = GlassSpring()
    private val veil = GlassSpring()
    private var opening = true

    fun go(on: Boolean, still: Boolean) {
        opening = on
        val end = if (on) 1f else 0f
        if (still) { open.set(end); veil.set(end); label.set(end); return }
        if (on) open.to(1f, 0.36f, 0.76f) else open.to(0f, 0.3f, 1f)
        veil.to(end, 0.17f, 1f)
        if (on) label.to(1f, 0.2f, 1f) else label.to(0f, 0.16f, 1f)
    }

    fun step(dt: Float): Boolean {
        var m = open.step(dt)
        m = label.step(dt) || m
        return veil.step(dt) || m
    }

    val fadedOut get() = !opening && open.value < 0.02f && label.value < 0.02f

    class Frame(val panel: Rect, val corner: Float, val key: Rect, val keyScale: Float, val merge: Float, val alpha: Float, val iconAlpha: Float, val words: Float, val wordsScale: Float, val blur: Float, val shift: Offset, /** How thick its face is: a key's at first, a panel of words' once it is one. */ val thick: Float = 1f)

    companion object { val NOTHING = Frame(Rect.Zero, 0f, Rect.Zero, 0f, 0f, 0f, 0f, 0f, 1f, 0f, Offset.Zero) }

    /**
     * The whole card, words and all, swells out of the key at `b` to its place `p`, as an iPhone's menu does: one shape at one
     * scale from first to last, a little past its size and back, clear before it is half grown.
     */
    fun frame(p: Rect, b: Rect, radius: Float, d: Float): Frame {
        val h = max(0f, open.value)
        val s = FROM + (1f - FROM) * h
        val w = p.width * s
        val hh = p.height * s
        val x = b.center.x + (p.center.x - b.center.x) * h - w / 2f
        val y = b.center.y + (p.center.y - b.center.y) * h - hh / 2f
        val seen = smooth(h / 0.34f) * veil.value.coerceIn(0f, 1f)
        return Frame(
            Rect(x, y, x + w, y + hh), min(min(w, hh) / 2f, radius * max(s, 0.5f)), Rect.Zero, 0f, 0f, seen, 0f,
            label.value.coerceIn(0f, 1f) * seen, s, 3f * (1f - h).coerceIn(0f, 1f) * d,
            Offset(x + w / 2f - p.center.x, y + hh / 2f - p.center.y), smooth((h - 0.1f) / 0.5f),
        )
    }

    private fun smooth(v: Float): Float { val t = v.coerceIn(0f, 1f); return t * t * (3f - 2f * t) }
}
