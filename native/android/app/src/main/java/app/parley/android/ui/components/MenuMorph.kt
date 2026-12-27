package app.parley.android.ui.components

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import kotlin.math.max
import kotlin.math.min

/**
 * How every menu and pop-over comes and goes, as an iPhone's do: the key itself is the glass, and opens out into the card where it
 * stood, its symbol going as the words come into focus; closing, the card draws in to the key. Quick, with the least give at the
 * end. The website's is the same (lib/menu-melt.ts). In px.
 */
internal class MenuMorph {
    /** How far it has come out: across, and down, which comes a moment behind. */
    val open = GlassSpring()
    private val tall = GlassSpring()
    private val label = GlassSpring()
    private var opening = true

    fun go(on: Boolean, still: Boolean) {
        opening = on
        val end = if (on) 1f else 0f
        if (still) { open.set(end); tall.set(end); label.set(end); return }
        if (on) { open.to(1f, 0.25f, 0.82f); tall.to(1f, 0.285f, 0.8f); label.to(1f, 0.2f, 1f) }
        else { open.to(0f, 0.22f, 1f); tall.to(0f, 0.2f, 1f); label.to(0f, 0.1f, 1f) }
    }

    fun step(dt: Float): Boolean {
        var m = open.step(dt)
        m = tall.step(dt) || m
        return label.step(dt) || m
    }

    val fadedOut get() = !opening && open.value < 0.02f

    class Frame(val panel: Rect, val corner: Float, val key: Rect, val keyScale: Float, val merge: Float, val alpha: Float, val iconAlpha: Float, val words: Float, val wordsScale: Float, val blur: Float, val shift: Offset, /** How thick its face is: a key's at first, a panel of words' once it is one. */ val thick: Float = 1f)

    companion object {
        val NOTHING = Frame(Rect.Zero, 0f, Rect.Zero, 0f, 0f, 0f, 0f, 0f, 1f, 0f, Offset.Zero)

        /** What the glass comes out of: the key, or, for a wide row, a message or a picture, a round piece of it by the card's near end. */
        fun seed(anchor: Rect, panel: Rect, d: Float): Rect {
            if (isKey(anchor, d)) return anchor
            val half = 22f * d
            val x = if (anchor.center.x > panel.center.x) min(anchor.right, panel.right) - half else max(anchor.left, panel.left) + half
            val y = if (panel.center.y > anchor.center.y) anchor.bottom - half else anchor.top + half
            return Rect(x - half, y - half, x + half, y + half)
        }

        fun isKey(anchor: Rect, d: Float) = anchor.width <= 120f * d && anchor.height <= 80f * d
    }

    /** From the key at [b] to its place [p]. [still]: what is in it keeps its place and only comes up (a pop-over's wheels and days). */
    fun frame(p: Rect, b: Rect, radius: Float, d: Float, still: Boolean = false): Frame {
        val h = max(0f, open.value)
        val v = max(0f, tall.value)
        val l = mix(b.left, p.left, h); val r = max(l + 1f, mix(b.right, p.right, h))
        val t = mix(b.top, p.top, v); val f = max(t + 1f, mix(b.bottom, p.bottom, v))
        val near = h.coerceIn(0f, 1f)
        return Frame(
            Rect(l, t, r, f),
            min(min(r - l, f - t) / 2f, mix(min(b.width, b.height) / 2f, radius, smooth(near))),
            Rect.Zero, 0f, 0f, smooth(h / 0.1f), 0f,
            label.value.coerceIn(0f, 1f) * smooth((h - 0.2f) / 0.55f),
            if (still) 1f else 0.82f + 0.18f * h,
            if (still) 0f else 7f * (1f - near) * d,
            if (still) Offset.Zero else Offset((l + r) / 2f - p.center.x, (t + f) / 2f - p.center.y),
            smooth((h - 0.05f) / 0.5f),
        )
    }

    /** What is left of the key itself while its menu is up: it is the glass that opens, so its own goes at once and is back as the card has drawn in to it. */
    class Key(val alpha: Float)

    fun key(): Key = Key(1f - smooth((max(0f, open.value) - 0.02f) / 0.2f))

    private fun mix(a: Float, b: Float, t: Float) = a + (b - a) * t
    private fun smooth(v: Float): Float { val t = v.coerceIn(0f, 1f); return t * t * (3f - 2f * t) }
}
