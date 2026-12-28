package app.parley.android.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.util.VelocityTracker
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.CustomAccessibilityAction
import androidx.compose.ui.semantics.customActions
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import app.parley.android.data.t
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.CoroutineStart
import kotlinx.coroutines.launch
import kotlin.math.abs

/**
 * A row pulled to its start to be deleted. A red pill opens behind it with a bin that comes up as it is pulled; past halfway the bin
 * springs larger, with a tap that is felt, and letting go there (or a flick) takes the row off the side and closes the room it had.
 * Let go before that, it goes back.
 */
@Composable
fun SwipeAway(enabled: Boolean, modifier: Modifier = Modifier, onGone: () -> Unit, content: @Composable () -> Unit) {
    val c = P.colors
    val scope = rememberCoroutineScope()
    val feel = LocalHapticFeedback.current
    val gone by rememberUpdatedState(onGone)
    val way = if (LocalLayoutDirection.current == LayoutDirection.Rtl) -1f else 1f
    val x = remember { Animatable(0f) }
    val room = remember { Animatable(1f) }
    val pop = remember { Animatable(0f) }
    var armed by remember { mutableStateOf(false) }
    fun arm(on: Boolean) {
        if (armed == on) return
        armed = on
        if (on) feel.performHapticFeedback(HapticFeedbackType.LongPress)
        scope.launch { pop.animateTo(if (on) 1f else 0f, spring(dampingRatio = 0.5f, stiffness = 620f)) }
    }
    val leave: () -> Unit = {
        scope.launch {
            launch { room.animateTo(0f, tween(260, delayMillis = 70, easing = CubicBezierEasing(0.32f, 0.72f, 0f, 1f))) }.also { job -> x.animateTo(1.05f, tween(200, easing = CubicBezierEasing(0.4f, 0f, 0.8f, 0.6f))); job.join() }
            gone()
            // Not taken off after all (no connection): it comes back.
            kotlinx.coroutines.delay(4000)
            arm(false); x.snapTo(0f); room.animateTo(1f, tween(260))
        }
    }
    Box(
        modifier.fillMaxWidth()
            .semantics { if (enabled) customActions = listOf(CustomAccessibilityAction(t("common.delete")) { leave(); true }) }
            .layout { m, k -> val p = m.measure(k); layout(p.width, (p.height * room.value).toInt()) { p.place(0, 0) } }
            .graphicsLayer { alpha = (room.value * 1.6f).coerceAtMost(1f); clip = room.value < 1f }
            .pointerInput(enabled, way) {
                if (!enabled) return@pointerInput
                awaitEachGesture {
                    val down = awaitFirstDown(requireUnconsumed = false, pass = PointerEventPass.Initial)
                    val speed = VelocityTracker()
                    speed.addPosition(down.uptimeMillis, down.position)
                    var mine = false
                    var from = x.value
                    while (true) {
                        val e = awaitPointerEvent(PointerEventPass.Initial)
                        val ch = e.changes.firstOrNull { it.id == down.id } ?: break
                        if (!ch.pressed) { if (mine) ch.consume(); break }
                        speed.addPosition(ch.uptimeMillis, ch.position)
                        val dx = (ch.position.x - down.position.x) * way
                        val dy = ch.position.y - down.position.y
                        if (!mine) {
                            if (abs(dy) > viewConfiguration.touchSlop && abs(dy) > abs(dx)) break
                            if (dx > -viewConfiguration.touchSlop) continue
                            mine = true
                            from = x.value + viewConfiguration.touchSlop / size.width
                        }
                        ch.consume()
                        val to = (from - dx / size.width).coerceIn(0f, 1f)
                        scope.launch(start = CoroutineStart.UNDISPATCHED) { x.snapTo(to) }
                        arm(to > 0.42f)
                    }
                    if (!mine) return@awaitEachGesture
                    val v = -speed.calculateVelocity().x * way
                    if ((armed && v > -300 * density) || (v > 1400 * density && x.value > 0.12f)) { arm(true); leave() }
                    else { arm(false); scope.launch { x.animateTo(0f, spring(dampingRatio = 0.82f, stiffness = 420f)) } }
                }
            },
    ) {
        // The red opens with the row, a little in from it, and fills out once letting go would delete.
        Box(
            Modifier.matchParentSize().drawBehind {
                val w = size.width * x.value - 8.dp.toPx() + 8.dp.toPx() * pop.value
                if (w <= 1f) return@drawBehind
                val inset = 5.dp.toPx() * (1f - pop.value.coerceIn(0f, 1f))
                val h = size.height - inset * 2
                val left = if (way > 0) size.width - w - 6.dp.toPx() else 6.dp.toPx()
                drawRoundRect(c.danger, Offset(left, inset), Size(w, h), CornerRadius(minOf(22.dp.toPx(), h / 2f, w / 2f)))
            },
            contentAlignment = Alignment.CenterEnd,
        ) {
            Icon(
                Lucide.trash2, Color.White,
                Modifier.graphicsLayer {
                    // In the middle of the red as it opens, then it stays by the edge the row left.
                    val open = x.value * 393.dp.toPx() / 72.dp.toPx()
                    alpha = ((open - 0.5f) * 2f).coerceIn(0f, 1f)
                    val s = 0.6f + 0.4f * open.coerceIn(0f, 1f) + 0.28f * pop.value
                    scaleX = s; scaleY = s
                    translationX = -way * 24.dp.toPx()
                },
                size = 22.dp, stroke = 2f,
            )
        }
        Box(Modifier.graphicsLayer { translationX = -way * x.value * size.width }) { content() }
    }
}
