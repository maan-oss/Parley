package app.parley.android.ui.components

import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.State
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.Palette
import kotlin.math.roundToInt

/** The coloured frame a page can stand in as a rounded sheet: Parley Plus's page, and the whole app while a call is folded away. */
class FrameLook(c: Palette) {
    private val base = if (c.dark) lerp(c.metalMid, Color.Black, 0.62f) else c.metalMid
    val light = 0.2126f * base.red + 0.7152f * base.green + 0.0722f * base.blue > 0.6f
    val ink = if (light) Color(0xFF1F1D1A) else Color.White
    val fill = Brush.verticalGradient(listOf(lerp(base, Color.White, 0.08f), base))
}

val FRAME_BAR = 60.dp
val FRAME_EDGE = 8.dp
val FRAME_ROUND = 34.dp

/** What stands behind the status bar now, whether it is light: the last to come decides, and the page's own once all have gone. */
private val behindMarks = ArrayList<BooleanArray>()

/** The phone's own marks read on the frame, not on the page. */
@Composable
fun FrameMarks(look: FrameLook) = BarMarks(look.light)

@Composable
fun BarMarks(light: Boolean) {
    val dark = P.colors.dark
    val view = LocalView.current
    DisposableEffect(light, dark) {
        val bars = (view.context as? android.app.Activity)?.window?.let { androidx.core.view.WindowCompat.getInsetsController(it, view) }
        val mine = booleanArrayOf(light)
        behindMarks.add(mine)
        bars?.isAppearanceLightStatusBars = light
        onDispose { behindMarks.remove(mine); bars?.isAppearanceLightStatusBars = behindMarks.lastOrNull()?.get(0) ?: !dark }
    }
}

/** How far the app is in its frame, 0 to 1: a page in it starts under the frame's bar, clear of the phone's own bars. */
private val LocalFramed = compositionLocalOf<State<Float>> { mutableStateOf(0f) }
/** Whether what is over the app is only a bar on its own ground, with no frame round it (MiniPlayer). */
private val LocalPlainFrame = compositionLocalOf { false }

/** The room a page leaves for the phone's status bar. */
@Composable
fun pageTop(): Dp = WindowInsets.statusBars.asPaddingValues().calculateTopPadding() * (1f - LocalFramed.current.value)

/** The room a page leaves for the phone's own keys at the foot. */
@Composable
fun pageFoot(): Dp = WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding() * (if (LocalPlainFrame.current) 1f else 1f - LocalFramed.current.value)

/** What the frame takes from a page's height besides. */
@Composable
fun framedRoom(): Dp = (if (LocalPlainFrame.current) MiniPlayer.TALL else FRAME_BAR + FRAME_EDGE) * LocalFramed.current.value

/** The app, drawn in from the window's edges to a rounded sheet in a frame while [on], with [bar] across the frame's top. [plain]: only moved down, under a bar on its own ground. */
@Composable
fun Framed(on: Boolean, bar: @Composable () -> Unit, plain: Boolean = false, content: @Composable () -> Unit) {
    val c = P.colors
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    val k = animateFloatAsState(if (on) 1f else 0f, if (still) tween(0) else tween(340, easing = Motion.Push), label = "frame")
    val shown by remember { androidx.compose.runtime.derivedStateOf { k.value > 0f } }
    val look = remember(c) { FrameLook(c) }
    if (on && !plain) FrameMarks(look)
    Box(Modifier.fillMaxSize().drawBehind { if (k.value > 0f && !plain) drawRect(look.fill, alpha = (k.value * 2.5f).coerceAtMost(1f)) }) {
        Sheet(k, shown, plain, content)
        if (shown) Box(Modifier.layout { m, cons ->
            val p = m.measure(cons)
            layout(p.width, p.height) { p.placeWithLayer(0, (-(1f - k.value) * p.height * 0.6f).roundToInt()) { alpha = ((k.value - 0.3f) / 0.7f).coerceIn(0f, 1f) } }
        }) { bar() }
    }
}

@Composable
private fun Sheet(k: State<Float>, shown: Boolean, plain: Boolean, content: @Composable () -> Unit) {
    val density = LocalDensity.current
    val top = WindowInsets.statusBars.getTop(density)
    val foot = if (plain) 0 else WindowInsets.navigationBars.getBottom(density)
    val edge = if (plain) 0 else with(density) { FRAME_EDGE.roundToPx() }
    val bar = with(density) { (if (plain) MiniPlayer.TALL else FRAME_BAR).roundToPx() }
    val v = if (shown) k.value else 0f
    val used = WindowInsets(0, (top * v).roundToInt(), 0, ((foot + edge) * v).roundToInt())
    Box(
        Modifier.fillMaxSize()
            .layout { m, cons ->
                val side = (edge * v).roundToInt()
                val over = ((top + bar) * v).roundToInt()
                val under = ((foot + edge) * v).roundToInt()
                val p = m.measure(cons.copy(minWidth = 0, minHeight = 0, maxWidth = (cons.maxWidth - 2 * side).coerceAtLeast(0), maxHeight = (cons.maxHeight - over - under).coerceAtLeast(0)))
                layout(cons.maxWidth, cons.maxHeight) { p.place(side, over) }
            }
            .then(if (v > 0f && !plain) Modifier.clip(RoundedCornerShape(FRAME_ROUND * v)).ground(P.colors) else Modifier)
            .consumeWindowInsets(used),
    ) { CompositionLocalProvider(LocalFramed provides k, LocalPlainFrame provides plain) { content() } }
}
