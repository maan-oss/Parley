package app.parley.android.ui.components

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.SizeTransform
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animate
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.lazy.LazyItemScope
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.Measurable
import androidx.compose.ui.layout.MeasureResult
import androidx.compose.ui.layout.MeasureScope
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.node.CompositionLocalConsumerModifierNode
import androidx.compose.ui.node.LayoutModifierNode
import androidx.compose.ui.node.ModifierNodeElement
import androidx.compose.ui.node.currentValueOf
import androidx.compose.ui.platform.InspectorInfo
import androidx.compose.ui.platform.LocalWindowInfo
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

// How everything that isn't moving by itself comes and goes, in one place: a page's cards and rows rise into it one after another as it
// opens, a row that is added or taken away makes and closes its own room, and a symbol, a value or a tick that changes turns into the
// next one rather than being swapped.

/** When the page something stands on came up. */
class PageBorn { val at: Long = android.os.SystemClock.uptimeMillis() }

/** Null where nothing is to arrive (a chat, whose messages have a motion of their own). */
val LocalPageBorn = staticCompositionLocalOf<PageBorn?> { null }

// Later than this the page has settled: what comes up then was scrolled to, or has a way in of its own.
private const val OPENING = 420L

/** A part of a page that is opening: it rises into its place, the ones lower down a moment after the ones above. */
fun Modifier.arrive(): Modifier = this.then(ArriveElement)

private data object ArriveElement : ModifierNodeElement<ArriveNode>() {
    override fun create() = ArriveNode()
    override fun update(node: ArriveNode) {}
    override fun InspectorInfo.inspectableProperties() { name = "arrive" }
}

private class ArriveNode : Modifier.Node(), LayoutModifierNode, CompositionLocalConsumerModifierNode {
    private var k by mutableFloatStateOf(1f)
    private var seen = false

    override fun MeasureScope.measure(measurable: Measurable, constraints: Constraints): MeasureResult {
        val p = measurable.measure(constraints)
        return layout(p.width, p.height) {
            val at = coordinates
            if (!seen && at != null) { seen = true; begin(at.positionInWindow().y) }
            if (k >= 1f) p.place(0, 0)
            else p.placeWithLayer(0, 0) { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (k * 1.7f).coerceIn(0f, 1f); translationY = (1f - k) * 22.dp.toPx() }
        }
    }

    private fun begin(y: Float) {
        val born = currentValueOf(LocalPageBorn) ?: return
        if (currentValueOf(LocalReduceMotion) || android.os.SystemClock.uptimeMillis() - born.at > OPENING) return
        val tall = currentValueOf(LocalWindowInfo).containerSize.height.coerceAtLeast(1)
        if (y > tall) return
        k = 0f
        coroutineScope.launch {
            delay((120 * (y / tall).coerceIn(0f, 1f)).toLong())
            animate(0f, 1f, animationSpec = tween(440, easing = Motion.Push)) { v, _ -> k = v }
            k = 1f
        }
    }
}

/** A row of a list: it rises in with its page, and moves to its place as others come and go. */
@Composable
fun LazyItemScope.moves(): Modifier = if (LocalReduceMotion.current) Modifier else Modifier.animateItem(fadeInSpec = tween(200), placementSpec = Motion.springOf(0.36f, 0.06f), fadeOutSpec = tween(150)).arrive()

/** A symbol that turns into another: the old one shrinks out of focus as the new one comes up. */
@Composable
fun SwapIcon(icon: LineIcon, tint: Color, modifier: Modifier = Modifier, size: Dp = 22.dp, stroke: Float = 1.9f, filled: Boolean = false) {
    val still = LocalReduceMotion.current
    AnimatedContent(
        icon, modifier, contentAlignment = Alignment.Center, label = "icon",
        transitionSpec = {
            if (still) fadeIn(tween(1)) togetherWith fadeOut(tween(1))
            else (fadeIn(tween(160, 50)) + scaleIn(Motion.springOf(0.32f, 0.28f), 0.4f)).togetherWith(fadeOut(tween(110)) + scaleOut(tween(150), 0.5f)).using(SizeTransform(clip = false))
        },
    ) { i -> Icon(i, tint, size = size, stroke = stroke, filled = filled) }
}

/** A mark (the tick on a chosen row) that pops in and out. */
@Composable
fun PopMark(on: Boolean, modifier: Modifier = Modifier, content: @Composable () -> Unit) {
    val still = LocalReduceMotion.current
    AnimatedVisibility(
        on, modifier,
        enter = if (still) fadeIn(tween(1)) else fadeIn(tween(120)) + scaleIn(Motion.springOf(0.32f, 0.32f), 0.4f),
        exit = if (still) fadeOut(tween(1)) else fadeOut(tween(110)) + scaleOut(tween(140), 0.5f),
    ) { content() }
}

/** Something the app has just changed to (a tab, a step): 0 as it comes in, 1 in its place. */
@Composable
fun rememberComing(on: Boolean): Animatable<Float, *> {
    val still = LocalReduceMotion.current
    val k = androidx.compose.runtime.remember { Animatable(1f) }
    val first = androidx.compose.runtime.remember { booleanArrayOf(true) }
    androidx.compose.runtime.LaunchedEffect(on) {
        if (first[0]) { first[0] = false; return@LaunchedEffect }
        if (!on || still) { k.snapTo(1f); return@LaunchedEffect }
        k.snapTo(0f); k.animateTo(1f, tween(320, easing = Motion.Push))
    }
    return k
}
