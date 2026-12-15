package app.parley.android.ui.theme

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.ClipOp
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.layer.drawLayer
import androidx.compose.ui.graphics.rememberGraphicsLayer
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.math.hypot
import kotlin.math.max

/**
 * lib/theme-reveal.ts: a change to the whole app's colours (Appearance's Light, Dark and Automatic, a Plus look, an app colour)
 * shown opening out in a circle from where it was tapped, over a picture of the app as it was, on the keys' curve (560 ms).
 * Taps go through to the app while it runs, so another choice can be made at once: the next change finishes this one where it
 * is and opens from its own point. Straight on, with no motion, under reduced motion or where no picture can be taken.
 */
object ThemeReveal {
    internal class Ask(val at: Offset?, val change: () -> Unit)
    internal var ask by mutableStateOf<Ask?>(null)
    internal var hosted = false
    internal var lastPress: Pair<Offset, Long>? = null

    /** Runs `change` (which changes the app's colours) inside the reveal; `at` is where it opens from, else the last tap. */
    fun run(at: Offset? = null, change: () -> Unit) {
        if (!hosted) { change(); return }
        ask?.change?.invoke()
        ask = Ask(at, change)
    }
}

private val EASE = CubicBezierEasing(0.32f, 0.72f, 0f, 1f)

/** Around the whole app, inside its theme: takes the picture, then draws it over the new colours outside the growing circle. */
@Composable
fun RevealHost(content: @Composable () -> Unit) {
    val palette = rememberUpdatedState(LocalPalette.current)
    val still = LocalReduceMotion.current
    val layer = rememberGraphicsLayer()
    var capturing by remember { mutableStateOf(false) }
    var old by remember { mutableStateOf<ImageBitmap?>(null) }
    var center by remember { mutableStateOf(Offset.Zero) }
    val radius = remember { Animatable(0f) }
    // The app's size, as last drawn (read only by the reveal, never while composing).
    val drawn = remember { floatArrayOf(0f, 0f) }
    LaunchedEffect(Unit) { ThemeReveal.hosted = true }
    androidx.compose.runtime.DisposableEffect(Unit) { onDispose { ThemeReveal.hosted = false } }
    val ask = ThemeReveal.ask
    LaunchedEffect(ask) {
        val a = ask ?: return@LaunchedEffect
        if (still || drawn[0] <= 0f) { ThemeReveal.ask = null; a.change(); return@LaunchedEffect }
        // The app as it is now, drawn once into the picture.
        capturing = true
        androidx.compose.runtime.withFrameNanos { }
        androidx.compose.runtime.withFrameNanos { }
        val pic = try { layer.toImageBitmap() } catch (e: Throwable) { null }
        capturing = false
        ThemeReveal.ask = null
        if (pic == null) { a.change(); return@LaunchedEffect }
        val press = ThemeReveal.lastPress?.takeIf { System.currentTimeMillis() - it.second < 1200 }?.first
        center = a.at ?: press ?: Offset(drawn[0] / 2f, drawn[1] / 2f)
        radius.snapTo(0f)
        old = pic
        val before = palette.value
        a.change()
        // The new colours drawn under the picture before the circle opens (or a moment, if nothing changed).
        withTimeoutOrNull(700) { snapshotFlow { palette.value }.first { it != before } }
        androidx.compose.runtime.withFrameNanos { }
        val end = max(hypot(max(center.x, drawn[0] - center.x), max(center.y, drawn[1] - center.y)), 1f)
        try { radius.animateTo(end, tween(560, easing = EASE)) } finally { old = null }
    }
    Box(
        Modifier.fillMaxSize()
            .pointerInput(Unit) {
                awaitPointerEventScope {
                    while (true) {
                        val e = awaitPointerEvent(PointerEventPass.Initial)
                        e.changes.firstOrNull { it.pressed && !it.previousPressed }?.let { ThemeReveal.lastPress = it.position to System.currentTimeMillis() }
                    }
                }
            }
            .drawWithContent {
                drawn[0] = this.size.width
                drawn[1] = this.size.height
                if (capturing) {
                    layer.record { this@drawWithContent.drawContent() }
                    drawLayer(layer)
                } else drawContent()
                val o = old ?: return@drawWithContent
                val path = Path().apply { addOval(androidx.compose.ui.geometry.Rect(center, radius.value)) }
                clipPath(path, ClipOp.Difference) { drawImage(o) }
            },
    ) { content() }
}
