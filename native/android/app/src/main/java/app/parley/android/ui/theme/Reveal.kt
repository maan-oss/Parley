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
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeoutOrNull
import kotlin.math.hypot
import kotlin.math.max

/**
 * lib/theme-reveal.ts: the app going from light to dark or back (Appearance) shown opening out in a circle from where it was tapped,
 * over a picture of the app as it was (560 ms). Taps go through to the app while it runs: the next change opens its own circle inside
 * the one still opening, each going on to its end, so nothing jumps or freezes however fast the choice is changed. Straight on, with no motion, under reduced motion, where no picture can be taken, and where the colours
 * stay as they are (Light to Automatic by day).
 */
object ThemeReveal {
    internal class Ask(val at: Offset?, private val change: () -> Unit) {
        private var applied = false
        /** One asked for just before this and not yet taken up: its change goes with this one. */
        internal var before: Ask? = null
        /** Makes the change, once. */
        fun apply() { before?.apply(); before = null; if (!applied) { applied = true; change() } }
    }
    internal val asks = kotlinx.coroutines.channels.Channel<Ask>(kotlinx.coroutines.channels.Channel.UNLIMITED)
    // The one not yet taken up: a newer one carries its change along, so no change is ever lost.
    @Volatile internal var pending: Ask? = null
    internal var hosted = false
    internal var lastPress: Pair<Offset, Long>? = null

    /**
     * Runs `change` (which changes the app's colours) inside the reveal; `at` is where it opens from, else the last tap. `turns`:
     * whether the colours will be others at all; when they won't, there is nothing to show and the change is simply made.
     */
    fun run(at: Offset? = null, turns: Boolean = true, change: () -> Unit) {
        val before = pending
        if (!hosted || (!turns && before == null)) { change(); return }
        val a = Ask(at, change).also { it.before = before }
        pending = a
        asks.trySend(a)
    }

    internal fun take(a: Ask): Boolean = if (pending === a) { pending = null; true } else false
}

private val EASE = CubicBezierEasing(0.32f, 0.72f, 0f, 1f)

/** One circle opening: the app as it was before it, drawn outside it. */
private class Opening(val pic: ImageBitmap, val center: Offset) { val radius = Animatable(0f) }

/** Around the whole app, inside its theme: takes the picture, then draws it over the new colours outside the growing circle. */
@Composable
fun RevealHost(content: @Composable () -> Unit) {
    val palette = rememberUpdatedState(LocalPalette.current)
    val still = LocalReduceMotion.current
    val layer = rememberGraphicsLayer()
    var capturing by remember { mutableStateOf(false) }
    // The circles opening now, the newest first: each older picture lies over the newer ones.
    val openings = remember { androidx.compose.runtime.mutableStateListOf<Opening>() }
    // The app's size, as last drawn (read only by the reveal, never while composing).
    val drawn = remember { floatArrayOf(0f, 0f) }
    // Where the app sits in its window, for the copy of the window taken below.
    val atInWindow = remember { floatArrayOf(0f, 0f) }
    val view = androidx.compose.ui.platform.LocalView.current
    LaunchedEffect(Unit) { ThemeReveal.hosted = true }
    androidx.compose.runtime.DisposableEffect(Unit) { onDispose { ThemeReveal.hosted = false } }
    /** The app drawn once into a picture, without any circle still opening over it. */
    suspend fun drawOnce(): ImageBitmap? {
        capturing = true
        androidx.compose.runtime.withFrameNanos { }
        androidx.compose.runtime.withFrameNanos { }
        // Never left waiting on the picture: past half a second the change simply happens.
        val p = try { withTimeoutOrNull(500) { layer.toImageBitmap() } } catch (e: Throwable) { null }
        capturing = false
        return p
    }
    suspend fun reveal(a: ThemeReveal.Ask, still: Boolean): Opening? {
        val press = ThemeReveal.lastPress?.takeIf { System.currentTimeMillis() - it.second < 1200 }?.first
        if (still || drawn[0] <= 0f) { a.apply(); return null }
        // The app as it is now: a copy of what is already on the screen, made by the GPU off the main thread (PixelCopy), so the tap
        // never waits on the whole app being drawn a second time. A circle still opening is in the picture just as far as it had
        // come, so the new one simply opens over it: tapped however fast, no step costs more than the first.
        val pic = copyWindow(view, drawn, atInWindow) ?: drawOnce()
        if (pic == null) { a.apply(); return null }
        val o = Opening(pic, a.at ?: press ?: Offset(drawn[0] / 2f, drawn[1] / 2f))
        val before = palette.value
        openings.clear()
        openings.add(o)
        a.apply()
        // The new colours drawn under the picture before the circle opens. If they never come, there is nothing to open on.
        val turned = palette.value != before || withTimeoutOrNull(160) { snapshotFlow { palette.value }.first { it != before } } != null
        if (!turned) { openings.remove(o); return null }
        return o
    }
    val stillNow = rememberUpdatedState(still)
    LaunchedEffect(Unit) {
        for (a in ThemeReveal.asks) {
            if (!ThemeReveal.take(a)) continue
            val o = try { reveal(a, stillNow.value) } finally { capturing = false; a.apply() } ?: continue
            launch {
                try {
                    // The heavy frame the new colours are drawn in goes by before the circle's clock starts.
                    androidx.compose.runtime.withFrameNanos { }
                    androidx.compose.runtime.withFrameNanos { }
                    val end = max(hypot(max(o.center.x, drawn[0] - o.center.x), max(o.center.y, drawn[1] - o.center.y)), 1f)
                    // Never left up: should the frame clock stop, the picture still goes.
                    withTimeoutOrNull(2400) { o.radius.animateTo(end, tween(560, easing = EASE)) }
                } finally { openings.remove(o) }
            }
        }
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
                // The app as it was, outside each circle.
                fun androidx.compose.ui.graphics.drawscope.DrawScope.over() {
                    for (o in openings) clipPath(Path().apply { addOval(androidx.compose.ui.geometry.Rect(o.center, o.radius.value)) }, ClipOp.Difference) { drawImage(o.pic) }
                }
                drawn[0] = this.size.width
                drawn[1] = this.size.height
                if (capturing) {
                    layer.record { this@drawWithContent.drawContent() }
                    drawLayer(layer)
                } else drawContent()
                over()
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
