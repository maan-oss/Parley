package app.parley.android.ui.components

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.boundsInWindow
import kotlin.math.abs
import kotlin.math.min
import kotlin.math.sign

/**
 * A finger on a menu, as on an iPhone: one pill of light under the row it is on, which glides from row to row as the finger slides,
 * with a tick at each, and the row it is let go over is chosen. The finger that held a thing until its menu came can go straight
 * on into it without lifting. The pill's springs and its leading edge are @moerat/liquid-glass's (MIT): motion/highlight.ts.
 */
internal class MenuSlide(private val feel: () -> Unit) {
    class Row(val go: () -> Unit) { var at: LayoutCoordinates? = null }

    val rows = LinkedHashMap<Any, Row>()
    var column: LayoutCoordinates? = null
    /** The card scrolls: a finger along it is a scroll. */
    var scrolls = false
    var wake: () -> Unit = {}

    private val top = GlassSpring()
    private val tall = GlassSpring()
    private val alpha = GlassSpring()
    private var on: Any? = null
    private var first: Any? = null
    private var from = Offset.Zero
    private var own = false
    private var left = false
    private var down = false
    /** The row lit now, for its words to answer. */
    var lit by mutableStateOf<Any?>(null)
        private set

    private fun under(p: Offset): Any? {
        val card = column?.takeIf { it.isAttached }?.boundsInWindow() ?: return null
        if (p.x < card.left - 24f || p.x > card.right + 24f) return null
        return rows.entries.firstOrNull { (_, r) -> r.at?.takeIf { it.isAttached }?.boundsInWindow()?.let { p.y >= it.top && p.y < it.bottom } == true }?.key
    }

    private fun aim(key: Any?) {
        if (key == on) return
        val c = column?.takeIf { it.isAttached }
        val r = key?.let { rows[it]?.at }?.takeIf { it.isAttached }
        on = key; lit = key
        if (c == null || r == null) { alpha.to(0f, 0.28f, 1f); wake(); return }
        val y = c.localPositionOf(r, Offset.Zero).y
        if (alpha.value < 0.01f) { top.set(y); tall.set(r.size.height.toFloat()) } else { top.to(y, 0.2f, 0.92f); tall.to(r.size.height.toFloat(), 0.2f, 0.92f) }
        alpha.to(1f, 0.14f, 1f)
        wake()
    }

    /** [mine]: it came down on the menu; else it was already down, holding what the menu is for. */
    fun press(p: Offset, mine: Boolean) { down = true; own = mine; from = p; left = false; first = if (mine) under(p) else null; if (mine) aim(first) }

    fun move(p: Offset, slop: Float) {
        if (!down) return
        if (scrolls) { if ((p - from).getDistance() > slop) { aim(null); down = false }; return }
        if (!own && !left && (p - from).getDistance() < slop * 1.5f) return
        val now = under(p)
        if (now != first || !own) left = true
        if (now != null && now != on && left) feel()
        aim(now)
    }

    /** Let go: the row it is on is chosen, unless that is a plain tap, which the row takes itself. */
    fun release(p: Offset) {
        if (!down) return
        down = false
        val now = if (left) under(p) else null
        aim(null)
        now?.let { rows[it]?.go?.invoke() }
    }

    fun cancel() { down = false; aim(null) }

    fun step(dt: Float): Boolean { val a = top.step(dt); val b = tall.step(dt); val c = alpha.step(dt); return a || b || c }

    /** Where the pill is, its leading edge a little ahead, and how much of it is there. */
    fun pill(width: Float): Pair<Rect, Float>? {
        val a = alpha.value.coerceIn(0f, 1f)
        if (a < 0.004f) return null
        val gap = top.target - top.value
        val lead = if (top.velocity * gap <= 0f) 0f else sign(gap) * minOf(abs(gap), abs(top.velocity) * 0.018f, tall.value * 0.35f)
        val y = top.value + min(lead, 0f)
        return Rect(0f, y, width, y + tall.value + abs(lead)) to a
    }
}

/** The menu's finger, for its rows. */
internal val LocalMenuSlide = androidx.compose.runtime.staticCompositionLocalOf<MenuSlide?> { null }
