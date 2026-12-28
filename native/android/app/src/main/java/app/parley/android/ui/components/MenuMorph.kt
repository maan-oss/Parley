package app.parley.android.ui.components

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow

/**
 * How every menu and pop-over comes and goes, as the website's (lib/menu-melt.ts): motion/menu.ts of @moerat/liquid-glass (MIT,
 * unzoid), its moments and its shapes, its springs a fifth quicker. A drop of glass leaves the middle of the key, is thrown a little past its
 * place, and swells into the card, the words coming into focus on it; closing, it is drawn back into the key. In px.
 */
internal class MenuMorph {
    /** How far it has come out. */
    val open = GlassSpring()
    private val kick = GlassSpring()
    private val swell = GlassSpring(1f)
    private val round = GlassSpring(1f)
    private val label = GlassSpring()
    private val veil = GlassSpring()
    private val trigger = GlassSpring(1f)
    private val tug = GlassSpring()
    private var opening = true
    private var since = 0f

    fun go(on: Boolean, still: Boolean) {
        opening = on
        since = 0f
        val end = if (on) 1f else 0f
        if (still) { open.set(end); kick.set(0f); swell.set(1f); round.set(1f - end); label.set(end); veil.set(end); trigger.set(1f - end); tug.set(0f); return }
        main(trigger, 1f - end)
        if (on) tug.to(0f, 0.36f, 0.82f) else tug.to(1f, 0.36f, 0.82f)
        main(open, end)
        veil.to(end, 0.17f, 1f)
        kick.to(1f, 0.14f, 1f)
        main(round, 1f)
        swell.to(2f, 0.18f, 1f)
        if (on) label.to(1f, 0.18f, 1f) else label.to(0f, 0.114f, 1f)
    }

    private fun main(s: GlassSpring, to: Float) = if (opening) s.to(to, 0.3f, 0.75f) else s.to(to, 0.36f, 0.82f)

    fun step(dt: Float): Boolean {
        val was = since
        since += dt
        var m = open.step(dt)
        m = label.step(dt) || m
        m = veil.step(dt) || m
        m = trigger.step(dt) || m
        m = later(tug, was, dt, 0.105f) { tug.to(0f, 0.36f, 0.82f) } || m
        m = later(kick, was, dt, 0.07f) { main(kick, 0f) } || m
        m = later(swell, was, dt, if (opening) 0.084f else 0.07f) { swell.to(1f, 0.27f, 0.8f) } || m
        return later(round, was, dt, 0.07f) { main(round, if (opening) 0f else 1f) } || m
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
        val seed = b.height * 0.5f / max(1f, max(p.width, p.height))
        val k = mix(seed, 1f, h)
        val w = p.width * k
        val tall = if (still) mix(p.width * seed, p.height, h) else mix(p.width, p.height, h) * k
        val down = p.center.y >= b.center.y
        val throws = if (still) 0f else (if (down) 1f else -1f) * max(0.5f, ((p.height / d - 60f) / 140f).coerceIn(0f, 1f))
        // The throw is spent on the way: it never carries the card off its place once it is there.
        val x = b.center.x + (p.center.x - b.center.x) * h - w / 2f
        val y = b.center.y + (p.center.y - b.center.y) * h + 80f * d * throws * kick.value * k * (1f - smooth((h - 0.35f) / 0.6f)) - tall / 2f
        val there = h.coerceIn(0f, 1f).pow(1.2f)
        return Frame(
            Rect(x, y, x + max(1f, w), y + max(1f, tall)),
            max(0f, min(min(w, tall) / 2f, mix(radius, p.width, round.value.coerceIn(0f, 1f)) * k)),
            Rect.Zero, 0f, 0f, smooth(h / 0.1f), 0f,
            label.value.coerceIn(0f, 1f) * (if (still) smooth((h - 0.5f) / 0.45f) else there),
            if (still) 1f else 1f + 0.3f * (swell.value - 1f),
            if (still) 0f else 2.5f * (swell.value - 1f).coerceIn(0f, 1f) * d,
            if (still) Offset.Zero else Offset(x + w / 2f - p.center.x, y + tall / 2f - p.center.y),
            smooth((h - 0.05f) / 0.5f),
        )
    }

    /** Where the key itself is while its menu is up: pulled along by the drop, shrinking into it until it is gone, and out of it again. */
    class Key(val dx: Float, val dy: Float, val scale: Float, val alpha: Float)

    fun key(p: Rect, b: Rect, d: Float): Key {
        val h = max(0f, open.value)
        val seed = b.height * 0.5f / max(1f, max(p.width, p.height))
        val k = mix(seed, 1f, h)
        val w = p.width * k
        val tall = mix(p.width, p.height, h) * k
        val down = p.center.y >= b.center.y
        val throws = (if (down) 1f else -1f) * max(0.5f, ((p.height / d - 60f) / 140f).coerceIn(0f, 1f))
        val dx = p.center.x - b.center.x
        val dy = p.center.y - b.center.y
        val x = b.center.x + dx * h - w / 2f
        val y = b.center.y + dy * h + 80f * d * throws * kick.value * k * (1f - smooth((h - 0.35f) / 0.6f)) - tall / 2f
        val flight = smooth((h - 0.06f) / 0.2f)
        val left = mix(1f, max(0f, trigger.value), flight)
        val radius = max(0f, min(w, tall) / 2f)
        var tx = dx * 0.25f * h
        var ty = dy * 0.25f * h - 40f * d * throws * tug.value * left
        // It keeps touching the rounded end of the drop.
        if (left > 0f) {
            val vx = x + w / 2f - b.center.x - tx
            val vy = y + radius + (tall - 2 * radius) * (if (down) 0f else 1f) - b.center.y - ty
            val reach = 0.86f * (radius + min(b.width, b.height) * left / 2f)
            val join = (1f - reach / max(1f, kotlin.math.hypot(vx, vy))).coerceIn(0f, 1f) * (kotlin.math.abs(open.velocity) / 3f).coerceIn(0f, 1f)
            tx += vx * join
            ty += vy * join
        }
        return Key(tx * flight, ty * flight, left, left.coerceIn(0f, 1f))
    }

    private fun mix(a: Float, b: Float, t: Float) = a + (b - a) * t
    private fun smooth(v: Float): Float { val t = v.coerceIn(0f, 1f); return t * t * (3f - 2f * t) }
}
