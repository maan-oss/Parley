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
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.layout.onGloballyPositioned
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
    internal class Ask(val at: Offset?, private val change: () -> Unit) {
        private var applied = false
        /** Makes the change, once. */
        fun apply() { if (!applied) { applied = true; change() } }
    }
    // Asks wait in a queue the host reads one at a time. (It was a state the host's effect was keyed on and cleared itself:
    // clearing it cancelled the reveal half way, and the picture of the app as it was could stay drawn over the app.)
    internal val asks = kotlinx.coroutines.channels.Channel<Ask>(kotlinx.coroutines.channels.Channel.UNLIMITED)
    // The one not yet taken up: a newer one makes its change at once, so no change is ever lost.
    @Volatile internal var pending: Ask? = null
    internal var hosted = false
    internal var lastPress: Pair<Offset, Long>? = null

    /** Runs `change` (which changes the app's colours) inside the reveal; `at` is where it opens from, else the last tap. */
    fun run(at: Offset? = null, change: () -> Unit) {
        if (!hosted) { change(); return }
        pending?.let { pending = null; it.apply() }
        val a = Ask(at, change)
        pending = a
        asks.trySend(a)
    }

    /** Takes `a` up if it is still waiting (it was not overtaken by a newer one, which made its change already). */
    internal fun take(a: Ask): Boolean = if (pending === a) { pending = null; true } else false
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
    // Where the app sits in its window, for the copy of the window taken below.
    val atInWindow = remember { floatArrayOf(0f, 0f) }
    val view = androidx.compose.ui.platform.LocalView.current
    LaunchedEffect(Unit) { ThemeReveal.hosted = true }
    androidx.compose.runtime.DisposableEffect(Unit) { onDispose { ThemeReveal.hosted = false } }
    suspend fun reveal(a: ThemeReveal.Ask, still: Boolean) {
        if (still || drawn[0] <= 0f) { a.apply(); return }
        // The app as it is now: a copy of what is already on the screen, made by the GPU off the main thread (PixelCopy), so
        // the tap never waits on the whole app being drawn a second time. Where that can't be had, the app drawn once into a
        // picture, as before.
        val pic = copyWindow(view, drawn, atInWindow) ?: run {
            capturing = true
            androidx.compose.runtime.withFrameNanos { }
            androidx.compose.runtime.withFrameNanos { }
            // Never left waiting on the picture: past half a second the change simply happens.
            val p = try { withTimeoutOrNull(500) { layer.toImageBitmap() } } catch (e: Throwable) { null }
            capturing = false
            p
        }
        if (pic == null) { a.apply(); return }
        val press = ThemeReveal.lastPress?.takeIf { System.currentTimeMillis() - it.second < 1200 }?.first
        center = a.at ?: press ?: Offset(drawn[0] / 2f, drawn[1] / 2f)
        radius.snapTo(0f)
        old = pic
        val before = palette.value
        a.apply()
        // The new colours drawn under the picture before the circle opens (or a moment, if nothing changed).
        withTimeoutOrNull(700) { snapshotFlow { palette.value }.first { it != before } }
        androidx.compose.runtime.withFrameNanos { }
        val end = max(hypot(max(center.x, drawn[0] - center.x), max(center.y, drawn[1] - center.y)), 1f)
        try { radius.animateTo(end, tween(560, easing = EASE)) } finally { old = null }
    }
    val stillNow = rememberUpdatedState(still)
    LaunchedEffect(Unit) {
        for (a in ThemeReveal.asks) {
            if (!ThemeReveal.take(a)) continue
            try { reveal(a, stillNow.value) } finally { old = null; capturing = false; a.apply() }
        }
    }
    // The picture of the app as it was never stays over it: should the reveal ever be stopped short (the frame clock paused, a
    // change cut off), it goes after a moment, and the app is the app again.
    val stuck = old
    LaunchedEffect(stuck) {
        if (stuck == null) return@LaunchedEffect
        kotlinx.coroutines.delay(2400)
        if (old === stuck) old = null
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
            .onGloballyPositioned { val p = it.positionInWindow(); atInWindow[0] = p.x; atInWindow[1] = p.y }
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

/** The window's pixels under the app, copied by the GPU; null where the copy can't be made. */
private suspend fun copyWindow(view: android.view.View, drawn: FloatArray, at: FloatArray): ImageBitmap? {
    var ctx = view.context
    while (ctx is android.content.ContextWrapper && ctx !is android.app.Activity) ctx = ctx.baseContext
    val window = (ctx as? android.app.Activity)?.window ?: return null
    val w = drawn[0].toInt()
    val h = drawn[1].toInt()
    if (w <= 0 || h <= 0) return null
    val left = at[0].toInt()
    val top = at[1].toInt()
    val bmp = try { android.graphics.Bitmap.createBitmap(w, h, android.graphics.Bitmap.Config.ARGB_8888) } catch (e: Throwable) { return null }
    val ok = kotlinx.coroutines.withTimeoutOrNull(400) {
        kotlinx.coroutines.suspendCancellableCoroutine<Boolean> { cont ->
            try {
                android.view.PixelCopy.request(window, android.graphics.Rect(left, top, left + w, top + h), bmp, { r -> if (cont.isActive) cont.resumeWith(Result.success(r == android.view.PixelCopy.SUCCESS)) }, android.os.Handler(android.os.Looper.getMainLooper()))
            } catch (e: Throwable) {
                if (cont.isActive) cont.resumeWith(Result.success(false))
            }
        }
    } ?: false
    return if (ok) bmp.asImageBitmap() else null
}
