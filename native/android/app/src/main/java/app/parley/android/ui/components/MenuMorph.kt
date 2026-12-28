package app.parley.android.ui.components

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow

/**
 * How every menu and pop-over comes and goes, as the website's (lib/menu-melt.ts): the key itself is the drop of glass. It swells out
 * of its own shape, stays round and runs a little past its place as a liquid does, and settles into the card, its symbol carried
 * along in it and going as the words come into focus; closing, the card runs back together into the key. The moments are from
 * motion/menu.ts of @moerat/liquid-glass (MIT, unzoid). In px.
 */
internal class MenuMorph {
    /** How far it has come out. */
    val open = GlassSpring()
    private val kick = GlassSpring()
    private val swell = GlassSpring(1f)
    private val round = GlassSpring(1f)
    private val label = GlassSpring()
    private val veil = GlassSpring()
    private var opening = true

    /** Its choice led to another page: it draws in to the key there as that page comes, as plain milky glass, so nothing of the two pages is seen passing through it. */
    var away = false
    private var since = 0f

    fun go(on: Boolean, still: Boolean) {
        opening = on
        since = 0f
        val end = if (on) 1f else 0f
        if (still) { open.set(end); kick.set(0f); swell.set(1f); round.set(1f - end); label.set(end); veil.set(end); return }
        main(open, end)
        veil.to(end, 0.2f, 1f)
        kick.to(1f, 0.128f, 1f)
        main(round, 1f)
        swell.to(2f, 0.165f, 1f)
        if (on) label.to(1f, 0.16f, 1f) else label.to(0f, 0.095f, 1f)
    }

    private fun main(s: GlassSpring, to: Float) = if (opening) s.to(to, 0.275f, 0.75f) else s.to(to, 0.3f, if (away) 1f else 0.86f)

    fun step(dt: Float): Boolean {
        val was = since
        since += dt
        var m = open.step(dt)
        m = label.step(dt) || m
        m = veil.step(dt) || m
        m = later(kick, was, dt, 0.064f) { main(kick, 0f) } || m
        m = later(swell, was, dt, if (opening) 0.076f else 0.064f) { swell.to(1f, 0.245f, 0.8f) } || m
        return later(round, was, dt, 0.064f) { main(round, if (opening) 0f else 1f) } || m
    }

    /** A spring that turns for home at its own moment, even in the middle of a long frame. */
    private inline fun later(s: GlassSpring, was: Float, dt: Float, at: Float, turn: () -> Unit): Boolean {
        if (was < at && was + dt >= at) { s.step(at - was); turn(); return s.step(was + dt - at) || s.active }
        return s.step(dt)
    }

    val fadedOut get() = !opening && open.value < 0.02f

    class Frame(val panel: Rect, val corner: Float, val key: Rect, val keyScale: Float, val merge: Float, val alpha: Float, val iconAlpha: Float, val words: Float, val wordsScale: Float, val blur: Float, val shift: Offset, /** How thick its face is: a key's at first, a panel of words' once it is one. */ val thick: Float = 1f) {
        fun faded(k: Float) = Frame(panel, corner, key, keyScale, merge, alpha * k, iconAlpha, words * k, wordsScale, blur, shift, thick)
    }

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
        // From the key's own size and place. As it grows it keeps nearly as tall as it is wide, a drop, until it is most of the way.
        val w = mix(b.width, p.width, h)
        val tall = mix(b.height, if (still) p.height else mix(p.width, p.height, h.coerceAtMost(1.2f)), h)
        val c = middle(p, b, h, w, tall, d, still)
        val x = c.x - w / 2f
        val y = c.y - tall / 2f
        val there = h.coerceIn(0f, 1f).pow(1.2f)
        return Frame(
            Rect(x, y, x + max(1f, w), y + max(1f, tall)),
            max(0f, min(min(w, tall) / 2f, mix(radius, max(p.width, p.height), round.value.coerceIn(0f, 1f)))),
            Rect.Zero, 0f, 0f, smooth(h / 0.1f), 0f,
            label.value.coerceIn(0f, 1f) * (if (still) smooth((h - 0.5f) / 0.45f) else there),
            if (still) 1f else 1f + 0.3f * (swell.value - 1f),
            if (still) 0f else 2.5f * (swell.value - 1f).coerceIn(0f, 1f) * d,
            if (still) Offset.Zero else Offset(x + w / 2f - p.center.x, y + tall / 2f - p.center.y),
            if (away && !opening) 1f else smooth((h - 0.05f) / 0.5f),
        )
    }

    /** Where the middle of the glass is: on its way to the card's, thrown a little past it; the throw is spent on the way. */
    private fun middle(p: Rect, b: Rect, h: Float, w: Float, tall: Float, d: Float, still: Boolean): Offset {
        val throws = if (still) 0f else (if (p.center.y >= b.center.y) 1f else -1f) * max(0.5f, ((p.height / d - 60f) / 140f).coerceIn(0f, 1f))
        val run = 26f * d * throws * kick.value * h.coerceIn(0f, 1f) * (1f - smooth((h - 0.35f) / 0.6f))
        return Offset(mix(b.center.x, p.center.x, h), mix(b.center.y, p.center.y, h) + run)
    }

    /** The key's symbol while its menu is up: it goes along in the glass, a little larger with it, and is gone early; back as the glass is the key again. */
    class Key(val dx: Float, val dy: Float, val scale: Float, val alpha: Float)

    fun key(p: Rect, b: Rect, d: Float): Key {
        val h = max(0f, open.value)
        val c = middle(p, b, h, mix(b.width, p.width, h), mix(b.height, p.height, h), d, false)
        return Key(c.x - b.center.x, c.y - b.center.y, 1f + 0.5f * h.coerceIn(0f, 1f), 1f - smooth((h - 0.02f) / (if (away && !opening) 0.5f else 0.22f)))
    }

    private fun mix(a: Float, b: Float, t: Float) = a + (b - a) * t
    private fun smooth(v: Float): Float { val t = v.coerceIn(0f, 1f); return t * t * (3f - 2f * t) }
}
