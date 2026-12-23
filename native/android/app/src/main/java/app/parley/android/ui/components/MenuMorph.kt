package app.parley.android.ui.components

import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import kotlin.math.abs
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow

/**
 * A menu coming out of its key and going back into it: motion/menu.ts of @moerat/liquid-glass (MIT), its springs, deadlines and
 * geometry. The panel leaves the key's middle as a drop, thrown a little past where it lands; the key is drawn after it and
 * melts into it; closing, the panel is absorbed and the key comes back with a kick. In px.
 */
internal class MenuMorph {
    val open = GlassSpring()
    private val kick = GlassSpring()
    private val groupKick = GlassSpring()
    private val scale = GlassSpring(1f)
    private val round = GlassSpring(1f)
    private val label = GlassSpring()
    private val trigger = GlassSpring(1f)
    private val union = GlassSpring()
    private val veil = GlassSpring()
    private var clock = 0f
    private var opening = true

    private fun main(s: GlassSpring, to: Float, on: Boolean) = if (on) s.to(to, 0.35f, 0.75f) else s.to(to, 0.49f, 0.8f)

    fun go(on: Boolean, still: Boolean) {
        clock = 0f; opening = on
        val end = if (on) 1f else 0f
        if (still) {
            open.set(end); trigger.set(1f - end); veil.set(end); kick.set(0f); groupKick.set(0f); round.set(1f - end); scale.set(1f); union.set(0f); label.set(end)
            return
        }
        main(open, end, on); main(trigger, 1f - end, on)
        veil.to(end, 0.17f, 1f)
        kick.to(1f, 0.14f, 1f)
        if (on) groupKick.to(0f, 0.49f, 0.8f) else groupKick.to(1f, 0.49f, 0.8f)
        main(round, 1f, on)
        scale.to(2f, 0.21f, 1f)
        union.to(20f, 0.07f, 1f)
        if (on) label.to(1f, 0.21f, 1f) else label.to(0f, 0.114f, 1f)
    }

    /** A channel that turns to its next aim at its own moment, even in the middle of a long frame. */
    private inline fun later(s: GlassSpring, from: Float, to: Float, dt: Float, at: Float, aim: () -> Unit): Boolean =
        if (from < at && to >= at) { s.step(at - from); aim(); s.step(to - at) } else s.step(dt)

    fun step(dt: Float): Boolean {
        val a = clock
        val b = a + dt
        clock = b
        var m = open.step(dt)
        m = label.step(dt) || m
        m = trigger.step(dt) || m
        m = veil.step(dt) || m
        m = later(kick, a, b, dt, 0.07f) { main(kick, 0f, opening) } || m
        m = later(groupKick, a, b, dt, 0.105f) { groupKick.to(0f, 0.49f, 0.8f) } || m
        m = later(scale, a, b, dt, if (opening) 0.084f else 0.07f) { scale.to(1f, 0.315f, 0.8f) } || m
        m = later(union, a, b, dt, if (opening) 0.21f else 0.07f) { union.to(0f, 0.42f, 1f) } || m
        m = later(round, a, b, dt, 0.07f) { main(round, if (opening) 0f else 1f, opening) } || m
        return m
    }

    val gone get() = !opening && open.value < 0.004f && abs(open.velocity) < 0.05f && trigger.value > 0.99f
    val fadedOut get() = !opening && veil.value < 0.004f && label.value < 0.004f

    class Frame(val panel: Rect, val corner: Float, val key: Rect, val keyScale: Float, val merge: Float, val alpha: Float, val iconAlpha: Float, val words: Float, val wordsScale: Float, val blur: Float, val shift: Offset, /** How thick its face is: a key's at first, a panel of words' once it is one. */ val thick: Float = 1f)

    companion object { val NOTHING = Frame(Rect.Zero, 0f, Rect.Zero, 0f, 0f, 0f, 0f, 0f, 1f, 0f, Offset.Zero) }

    /** `edge`: 0 the panel hangs under the key, 1 it stands over it. `seed` false: from a point, with no key to melt out of. */
    fun frame(p: Rect, b: Rect, seed: Boolean, edge: Float, radius: Float, d: Float): Frame {
        fun lerp(a: Float, c: Float, t: Float) = a + (c - a) * t
        val dx = p.center.x - b.center.x
        val dy = p.center.y - b.center.y
        val h = max(0f, open.value)
        val s0 = if (seed) b.height * 0.5f / max(1f, max(p.width, p.height)) else 0f
        val ps = lerp(s0, 1f, h)
        val w = p.width * ps
        val hh = lerp(p.width, p.height, h.coerceAtMost(1.2f)) * ps
        val throwBy = if (!seed) 0f else (1f - 2f * edge) * max(0.5f, ((p.height / d - 60f) / 140f).coerceIn(0f, 1f))
        val x = b.center.x + dx * h - w / 2f
        val y = b.center.y + dy * h + 80f * d * throwBy * kick.value * ps - hh / 2f
        val flight = if (seed) smooth((h - 0.06f) / 0.2f) else 1f
        val left = if (seed) lerp(1f, max(0f, trigger.value), flight) else 0f
        val bw = b.width * left
        val bh = b.height * left
        val r = max(0f, min(w, hh) / 2f)
        var tx = dx * 0.25f * h
        var ty = dy * 0.25f * h - 40f * d * throwBy * groupKick.value * left
        if (seed && left > 0f) {
            val vx = x + w / 2f - b.center.x - tx
            val vy = y + r + (hh - 2f * r) * edge - b.center.y - ty
            val reach = 0.86f * (r + min(bw, bh) / 2f)
            val join = (1f - reach / max(1f, hypot(vx, vy))).coerceIn(0f, 1f) * (abs(open.velocity) / 3f).coerceIn(0f, 1f)
            tx += vx * join
            ty += vy * join
        }
        tx *= flight; ty *= flight
        val there = h.coerceIn(0f, 1f).pow(1.2f)
        return Frame(
            Rect(x, y, x + w, y + hh),
            min(r, lerp(radius, p.width, round.value.coerceIn(0f, 1f)) * ps),
            Rect(b.center.x + tx - bw / 2f, b.center.y + ty - bh / 2f, b.center.x + tx + bw / 2f, b.center.y + ty + bh / 2f),
            left, if (seed) max(0f, union.value) * d * flight else 0f,
            if (seed) 1f else there * veil.value.coerceIn(0f, 1f),
            if (seed) left.coerceIn(0f, 1f) else 0f,
            label.value.coerceIn(0f, 1f) * there,
            1f + 0.3f * (scale.value - 1f), 2.5f * (scale.value - 1f).coerceIn(0f, 1f) * d,
            Offset(x + w / 2f - p.center.x, y + hh / 2f - p.center.y),
            if (seed) smooth((h - 0.1f) / 0.5f) else 1f,
        )
    }
}
