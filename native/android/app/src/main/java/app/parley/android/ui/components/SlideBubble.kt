package app.parley.android.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.SideEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import app.parley.android.ui.theme.Motion
import kotlin.math.roundToInt

/** The one bubble in sight, whose slider it belongs to, and where that slider's knob is in the window. */
class SlideStageState {
    internal var owner by mutableStateOf<Any?>(null)
    internal var on by mutableStateOf(false)
    internal var knob by mutableStateOf(Rect.Zero)
    internal var content by mutableStateOf<(@Composable () -> Unit)?>(null)
}

private val LocalSlideStage = staticCompositionLocalOf<SlideStageState?> { null }

/** Over the whole app, so no panel's rounded edge ever cuts a slider's bubble off (ParleyTheme puts it there, once). */
@Composable
fun SlideStage(content: @Composable () -> Unit) {
    if (LocalSlideStage.current != null) return content()
    val stage = remember { SlideStageState() }
    CompositionLocalProvider(LocalSlideStage provides stage) {
        Box(propagateMinConstraints = true) {
            content()
            Bubble(stage)
        }
    }
}

@Composable
private fun Bubble(stage: SlideStageState) {
    val up by animateFloatAsState(if (stage.on) 1f else 0f, if (stage.on) Motion.springOf(0.3f, 0.3f) else tween(200), label = "slideBubble")
    val content = stage.content ?: return
    if (up <= 0.01f) return
    Box(
        Modifier.layout { m, c ->
            val p = m.measure(c.copy(minWidth = 0, minHeight = 0))
            // As big as the room it's in, and only drawn at the knob: it changes nothing about the page under it.
            layout(c.minWidth, c.minHeight) {
                val at = coordinates?.positionInWindow() ?: Offset.Zero
                val edge = 8.dp.roundToPx()
                val x = (stage.knob.center.x - at.x - p.width / 2f).roundToInt().coerceIn(edge, maxOf(edge, c.maxWidth - p.width - edge))
                p.place(x, (stage.knob.top - at.y - 8.dp.toPx()).roundToInt() - p.height)
            }
        }
            .graphicsLayer { alpha = up.coerceIn(0f, 1f); val k = 0.5f + 0.5f * up; scaleX = k; scaleY = k; translationY = (1f - up) * 14.dp.toPx(); transformOrigin = TransformOrigin(0.5f, 1f) }
            .clearGlass(CircleShape).background(Color.Black.copy(alpha = 0.45f)).heightIn(min = 36.dp).widthIn(min = 36.dp).padding(4.dp),
        contentAlignment = Alignment.Center,
    ) { content() }
}

/**
 * What a slider is set to, in a small dark glass bubble over its knob while a finger is on it (slide-preview.tsx): the thing itself
 * where it can be, so it grows and shrinks under the finger. Let go, it shrinks back into the knob. Put where the knob is, its size.
 */
@Composable
fun SlideBubble(on: Boolean, modifier: Modifier, knob: Dp, content: @Composable () -> Unit) {
    val stage = LocalSlideStage.current ?: return
    val me = remember { Any() }
    SideEffect {
        if (on) { stage.owner = me; stage.on = true }
        else if (stage.owner === me && stage.on) stage.on = false
        if (stage.owner === me) stage.content = content
    }
    DisposableEffect(stage) { onDispose { if (stage.owner === me) { stage.owner = null; stage.on = false } } }
    Box(modifier.size(knob).onGloballyPositioned { if (on || stage.owner === me) stage.knob = it.boundsInWindow() })
}
