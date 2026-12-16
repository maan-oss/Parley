package app.parley.android.ui.components

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import app.parley.android.ui.theme.P
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.launch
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

    @Composable
    fun Host() {
        if (shown.isEmpty()) return
        BackHandler(enabled = open) { close() }
        shown.toList().forEach { (id, s) -> key(id) { Card(id, s) } }
    }

    @Composable
    private fun Card(id: Int, s: Spec) {
        val c = P.colors
        val density = LocalDensity.current
        val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
        val alpha = remember { Animatable(0f) }
        val grow = remember { Animatable(0f) }
        LaunchedEffect(s.leaving) {
            coroutineScope {
                if (!s.leaving) {
                    launch { alpha.animateTo(1f, tween(160, easing = CubicBezierEasing(0f, 0f, 0.58f, 1f))) }
                    // A spring of 0.3 s with a small bounce (visualDuration 0.3, bounce 0.12).
                    grow.animateTo(1f, spring(dampingRatio = 0.78f, stiffness = 440f))
                } else {
                    launch { alpha.animateTo(0f, tween(160, easing = CubicBezierEasing(0.32f, 0.72f, 0f, 1f))) }
                    grow.animateTo(0.4f, tween(160, easing = CubicBezierEasing(0.32f, 0.72f, 0f, 1f)))
                }
            }
            if (s.leaving) shown.removeAll { it.first == id }
        }
        BoxWithConstraints(Modifier.fillMaxSize()) {
            val vw = with(density) { maxWidth.toPx() }
            val vh = with(density) { maxHeight.toPx() }
            val cw = with(density) { s.width.dp.toPx() }.coerceAtMost(vw - with(density) { 24.dp.toPx() })
            val ch = with(density) { s.height.dp.toPx() }
            val gap = with(density) { 8.dp.toPx() }
            val edge = with(density) { 12.dp.toPx() }
            val r = s.anchor
            val up = r.bottom + gap + ch > vh - edge && r.top - gap - ch > edge
            val left = (if (rtl) r.left else r.right - cw).coerceIn(edge, (vw - cw - edge).coerceAtLeast(edge))
            val top = if (up) r.top - gap - ch else minOf(vh - ch - edge, r.bottom + gap)
            val ox = ((r.left + r.width / 2 - left).coerceIn(16f, cw - 16f)) / cw
            // A press outside closes it; while it goes it lets presses through.
            if (!s.leaving) Box(
                Modifier.fillMaxSize().pointerInput(Unit) {
                    awaitEachGesture {
                        awaitFirstDown(requireUnconsumed = false)
                        close()
                    }
                },
            )
            val shape = RoundedCornerShape(26.dp)
            Column(
                Modifier
                    .offset { IntOffset(left.roundToInt(), top.roundToInt()) }
                    .width(with(density) { cw.toDp() })
                    .graphicsLayer {
                        val g = grow.value
                        // From 0.9 and 10 px towards the button, to its place.
                        val k = 0.9f + 0.1f * g
                        scaleX = k; scaleY = k
                        translationY = (if (up) 10.dp.toPx() else (-10).dp.toPx()) * (1f - g)
                        this.alpha = alpha.value
                        transformOrigin = TransformOrigin(ox, if (up) 1f else 0f)
                    }
                    .softShadow(shape, Shadow(radius = 70.dp, spread = (-24).dp, color = Color.Black.copy(alpha = 0.5f), offset = DpOffset(0.dp, 30.dp)))
                    .background(c.card, shape)
                    .border(1.dp, c.glassLine, shape)
                    .pointerInput(Unit) { awaitEachGesture { awaitFirstDown(requireUnconsumed = false) } }
                    .padding(12.dp),
            ) { s.content(this) }
        }
    }
}
