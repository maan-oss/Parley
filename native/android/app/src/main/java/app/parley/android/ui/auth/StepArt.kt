package app.parley.android.ui.auth

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.tween
import androidx.compose.animation.core.withInfiniteAnimationFrameMillis
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameMillis
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.unit.dp
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin

/** How many times a part goes on with its small movement once the picture is in; then it rests, and nothing is drawn again. */
private const val TIMES = 6
private const val LEAD = 100
private val SPRING = CubicBezierEasing(0.34f, 1.42f, 0.5f, 1f)
private val DAY = mapOf('I' to Color(0xFF1A1814), 'T' to Color(0xFFA49B8F), 'S' to Color(0xFFD9CFBF), 'P' to Color(0xFFFBF6EC))
private val NIGHT_INKS = mapOf('I' to Color(0xFFF2EDE3), 'T' to Color(0xFF8D8579), 'S' to Color(0xFF575149), 'P' to Color(0xFF201E1A))

/**
 * The picture over a question, drawn as its own parts so it can move, as on the website (step-scene.tsx): each comes in on its beat
 * (the cake, its candle, the flame), and one of them goes on a few times after. With motion reduced it is simply there.
 */
@Composable
internal fun Scene(name: String, modifier: Modifier, dark: Boolean = P.colors.dark, wide: Float = 720f, tall: Float = 720f, gap: Color? = null, loop: Boolean = false) {
    // `loop`: for as long as it is on screen (chats coming over), rather than a few times.
    val times = if (loop) 10_000 else TIMES
    val parts = remember(name) { SCENES.getValue(name).map { p -> p to p.shapes.map { it to PathParser().parsePathString(it.d).toPath() } } }
    val still = LocalReduceMotion.current
    val inBy = remember(name) { LEAD + parts.maxOf { (p, _) -> p.at + p.ms } }
    val restBy = remember(name, times) { LEAD + parts.maxOf { (p, _) -> p.at + p.ms + if (p.idle == null) 0 else p.after + p.every * times } }
    var now by remember(name) { mutableLongStateOf(if (still) restBy.toLong() else 0L) }
    LaunchedEffect(name, still) {
        if (still) { now = restBy.toLong(); return@LaunchedEffect }
        val began = withFrameMillis { it }
        while (now < inBy) withFrameMillis { now = (it - began).coerceAtMost(inBy.toLong()) }
        while (now < restBy) withInfiniteAnimationFrameMillis { now = (it - began).coerceAtMost(restBy.toLong()) }
    }
    // The gap round a part that stands over another is the colour of what the picture is on.
    val inks = (if (dark) NIGHT_INKS else DAY).let { it + ('G' to (gap ?: it.getValue('P'))) }
    Canvas(modifier) {
        val k = size.width / wide
        withTransform({ scale(k, k, Offset.Zero); translate(0f, (size.height / k - tall) / 2f) }) {
            for ((p, shapes) in parts) {
                val t = (now - LEAD - p.at).toFloat()
                val come = if (t >= p.ms) 1f else SPRING.transform((t / p.ms).coerceIn(0f, 1f))
                val off = 1f - come
                // What it goes on doing: there and back, or to one side and then the other.
                val g = t - p.ms - p.after
                val w = if (p.idle == null || g <= 0f || g >= p.every * times) 0f else (g / p.every).let { if (p.sway) sin(2 * PI * it).toFloat() else ((1 - cos(2 * PI * it)) / 2).toFloat() }
                val i = p.idle
                val alpha = ((1f + p.from.a * off) * (1f + (i?.a ?: 0f) * w)).coerceIn(0f, 1f)
                val pivot = Offset(p.ox, p.oy)
                withTransform({
                    if (p.turn != 0f) rotate(p.turn, pivot)
                    translate(p.from.x * off + (i?.x ?: 0f) * w, p.from.y * off + (i?.y ?: 0f) * w)
                    rotate(p.from.r * off + (i?.r ?: 0f) * w, pivot)
                    scale(((1f + p.from.sx * off) * (1f + (i?.sx ?: 0f) * w)).coerceAtLeast(0f), ((1f + p.from.sy * off) * (1f + (i?.sy ?: 0f) * w)).coerceAtLeast(0f), pivot)
                }) {
                    for ((s, path) in shapes) {
                        val ink = inks.getValue(s.ink)
                        if (s.line > 0f) drawPath(path, ink, alpha, Stroke(s.line, cap = StrokeCap.Round, join = StrokeJoin.Round)) else drawPath(path, ink, alpha)
                    }
                }
            }
        }
    }
}

/** A question's picture. While the keyboard is up it steps aside, so the question and its field have the room. */
@Composable
internal fun StepArt(picture: String, away: Boolean = false) {
    AnimatedVisibility(!away, enter = fadeIn(tween(240)) + expandVertically(tween(320)), exit = fadeOut(tween(140)) + shrinkVertically(tween(300))) {
        Scene(picture, Modifier.padding(top = 12.dp, bottom = 14.dp).size(156.dp))
    }
    if (away) Spacer(Modifier.height(18.dp))
}

/** A question's words, field and buttons follow its picture in, each a beat after the last. */
@Composable
internal fun Modifier.beat(order: Int): Modifier {
    if (LocalReduceMotion.current) return this
    val rise = remember { androidx.compose.animation.core.Animatable(0f) }
    LaunchedEffect(Unit) { rise.animateTo(1f, tween(460, delayMillis = order * 70, easing = CubicBezierEasing(0.22f, 1f, 0.36f, 1f))) }
    return this.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = rise.value; translationY = (1f - rise.value) * 14.dp.toPx() }
}
