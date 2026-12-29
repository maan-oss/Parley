package app.parley.android.ui.components

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import app.parley.android.ui.theme.P
import kotlin.math.roundToInt

/**
 * date-picker.tsx Popover: a card under its button (above it, where there is no room below), at its end edge, growing out of
 * the button. It floats over everything, the drawer it was opened from included. Only one is ever open: opening one closes
 * any other. A press outside closes it; a press on another picker's button goes on to that one.
 */
object Popovers {
    class Spec(val anchor: Rect, val title: String, val width: Int, val height: Int, val onClose: () -> Unit, val content: @Composable ColumnScope.() -> Unit) {
        var leaving by mutableStateOf(false)
    }

    private var seq = 0
    private val shown = androidx.compose.runtime.mutableStateListOf<Pair<Int, Spec>>()

    fun show(anchor: Rect, title: String, width: Int, height: Int, onClose: () -> Unit = {}, content: @Composable ColumnScope.() -> Unit) {
        close()
        shown.add(++seq to Spec(anchor, title, width, height, onClose, content))
    }

    /** Closes the open card (it goes on its way out, and lets presses through as it goes). */
    fun close() {
        shown.forEach { (_, s) -> if (!s.leaving) { s.leaving = true; s.onClose() } }
    }

    val open: Boolean get() = shown.any { !it.second.leaving }

    // Where the open card is, in the window.
    private var cardAt = Rect.Zero
    private var blocking = false
    private var rootAt: androidx.compose.ui.layout.LayoutCoordinates? = null

    /**
     * On the app's root, watching every press before anything under it sees it: a press outside the open card closes it and is
     * used up there (nothing under it is pressed), except a press on another picker's pill (the time, with the calendar open),
     * which goes on to that pill, so one tap moves from one picker to the other.
     */
    val guard: Modifier = Modifier
        .onGloballyPositioned { rootAt = it }
        .pointerInput(Unit) {
            awaitPointerEventScope {
                while (true) {
                    val e = awaitPointerEvent(androidx.compose.ui.input.pointer.PointerEventPass.Initial)
                    if (e.type == androidx.compose.ui.input.pointer.PointerEventType.Press && e.changes.count { it.pressed } == 1) {
                        blocking = false
                        if (open) {
                            val p = e.changes.first().position
                            val at = rootAt?.takeIf { it.isAttached }?.localToWindow(p) ?: p
                            if (!cardAt.contains(at)) {
                                // A press on the pill that opened this card only folds it (it would open it again as it lifts).
                                val own = shown.lastOrNull { !it.second.leaving }?.second?.anchor?.contains(at) == true
                                close()
                                blocking = own || PickerPills.at.values.none { it.contains(at) }
                            }
                        }
                    }
                    if (blocking) e.changes.forEach { it.consume() }
                    if (e.changes.none { it.pressed }) blocking = false
                }
            }
        }

    val up: Boolean get() = shown.isNotEmpty()

    @Composable
    fun Host() {
        if (shown.isEmpty()) return
        BackHandler(enabled = open) { close() }
        shown.toList().forEach { (id, s) -> key(id) { Card(id, s) } }
    }

    /**
     * The card is one piece of glass with the tip that points at its button. It comes out of that button as every menu does
     * (MenuMorph), with a menu's corners; what is in it keeps its place and comes up once the glass is nearly there.
     */
    @Composable
    private fun Card(id: Int, s: Spec) {
        val c = P.colors
        val density = LocalDensity.current
        val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
        val still = app.parley.android.ui.theme.LocalReduceMotion.current
        val source = LocalGlassSource.current
        val scope = androidx.compose.runtime.rememberCoroutineScope()
        val m = remember { MenuMorph() }
        val clock = remember { Clock(scope) { m.step(it) } }
        var set by remember { mutableStateOf(false) }
        LaunchedEffect(s.leaving, set) {
            if (!s.leaving) { if (set) { m.go(true, still); clock.wake() } }
            else {
                m.go(false, still)
                clock.wake()
                var left = 90
                while (left-- > 0 && !m.fadedOut && !still) androidx.compose.runtime.withFrameNanos { }
                shown.removeAll { it.first == id }
            }
        }
        BoxWithConstraints(Modifier.fillMaxSize()) {
            val d = density.density
            val vw = with(density) { maxWidth.toPx() }
            val vh = with(density) { maxHeight.toPx() }
            val cw = (s.width * d).coerceAtMost(vw - 24f * d)
            // Placed by the height it really has (a month of five weeks is shorter than one of six), so a card above its button
            // sits right on it rather than its planned height above it.
            var measured by remember { androidx.compose.runtime.mutableIntStateOf(0) }
            // What is in it changes height (a month of five weeks after one of six): the card and its glass go there together, on one
            // spring, with what is in it cut to the card as it goes.
            val tall = remember { androidx.compose.animation.core.Animatable(0f) }
            LaunchedEffect(measured) { if (measured > 0) { if (tall.value == 0f || still) tall.snapTo(measured.toFloat()) else tall.animateTo(measured.toFloat(), app.parley.android.ui.theme.Motion.springOf(0.34f, 0f)) } }
            val ch = if (tall.value > 0f) tall.value else if (measured > 0) measured.toFloat() else s.height * d
            val gap = 12f * d
            val edge = 12f * d
            val r = s.anchor
            val up = r.bottom + gap + ch > vh - edge && r.top - gap - ch > edge
            val left = (if (rtl) r.left else r.right - cw).coerceIn(edge, (vw - cw - edge).coerceAtLeast(edge))
            val top = if (up) r.top - gap - ch else minOf(vh - ch - edge, r.bottom + gap)
            val radius = Menus.CARD_R * d
            // Where it has had to lie over its own button, there is nothing for a tip to point at.
            val tips = if (up) top + ch <= r.top + 1f else top >= r.bottom - 1f
            val tipX = (r.center.x).coerceIn(left + 38f * d, left + cw - 38f * d)
            val panel = Rect(left, top, left + cw, top + ch)
            val tip = if (!tips) Rect.Zero else if (up) Rect(tipX - 5f * d, top + ch - d, tipX + 5f * d, top + ch + 11f * d) else Rect(tipX - 5f * d, top - 11f * d, tipX + 5f * d, top + d)
            val room = Rect(minOf(left, r.left), minOf(top, r.top), maxOf(left + cw, r.right), maxOf(top + ch, r.bottom)).inflate(100f * d)
            val seed = MenuMorph.seed(r, panel, d)
            fun from(q: Rect, k: Float) = Rect(seed.center.x + (q.left - seed.center.x) * k, seed.center.y + (q.top - seed.center.y) * k, seed.center.x + (q.right - seed.center.x) * k, seed.center.y + (q.bottom - seed.center.y) * k)
            val now = {
                clock.tick
                if (measured == 0) MenuMorph.NOTHING
                else {
                    val f = m.frame(panel, seed, radius, d, still = true)
                    val k = m.open.value.coerceAtLeast(0f)
                    MenuMorph.Frame(f.panel, f.corner, if (tips) from(tip, k) else Rect.Zero, if (tips) k else 0f, 18f * d * k, f.alpha, 0f, f.words, 1f, 0f, Offset.Zero, f.thick)
                }
            }
            if (measured > 0) androidx.compose.foundation.layout.Box(
                Modifier.offset { IntOffset(room.left.toInt(), room.top.toInt()) }.wrapContentSize(androidx.compose.ui.Alignment.TopStart, unbounded = true).size(with(density) { room.width.toDp() }, with(density) { room.height.toDp() })
                    .meltingOrSolid(c, source.takeIf { lensAble }, 0.7f, now) { Offset(room.left.toInt().toFloat(), room.top.toInt().toFloat()) },
            )
            val path = remember { androidx.compose.ui.graphics.Path() }
            androidx.compose.foundation.layout.Box(
                Modifier.offset { IntOffset(left.roundToInt(), top.roundToInt()) }.width(with(density) { cw.toDp() })
                    .onGloballyPositioned { if (!s.leaving) cardAt = it.boundsInWindow() }
                    // Inside the glass as it stands at that moment, never past it.
                    .drawWithContent {
                        val f = now()
                        if (f.words <= 0.004f) return@drawWithContent
                        path.reset()
                        path.addRoundRect(androidx.compose.ui.geometry.RoundRect(f.panel.translate(-left, -top), androidx.compose.ui.geometry.CornerRadius(f.corner)))
                        clipPath(path) { this@drawWithContent.drawContent() }
                    }
                    .graphicsLayer { alpha = now().words }
                    .then(if (measured > 0) Modifier.height(with(density) { ch.toDp() }) else Modifier),
            ) {
                Column(
                    Modifier.wrapContentHeight(androidx.compose.ui.Alignment.Top, unbounded = true).onSizeChanged { measured = it.height; set = true }
                        .pointerInput(Unit) { awaitEachGesture { awaitFirstDown(requireUnconsumed = false) } }
                        .padding(12.dp),
                ) { s.content(this) }
            }
        }
    }
}


/** The picker pills on screen (schedule.tsx's day and time), by where they are in the window. */
object PickerPills {
    val at = androidx.compose.runtime.snapshots.SnapshotStateMap<Any, Rect>()
}
