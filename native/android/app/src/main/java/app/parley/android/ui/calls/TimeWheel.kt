package app.parley.android.ui.calls

import android.graphics.Paint
import androidx.compose.animation.core.withInfiniteAnimationFrameNanos
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.awaitVerticalTouchSlopOrCancellation
import androidx.compose.foundation.gestures.verticalDrag
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.util.VelocityTracker
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.setProgress
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import app.parley.android.ParleyApp
import app.parley.android.R
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import java.util.Calendar
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.asin
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.roundToInt
import kotlin.math.sin

/*
 * The time wheels (time-wheel.tsx, the same numbers): heavy rounded figures standing round a drum turned by the finger. The row
 * in the middle faces you at full height; the ones above and below are turned away, squashed as well as fainter, and two rows
 * off only a sliver of one shows before the drum's edge. Thrown, it runs on and settles exactly on a row, with a tick for each
 * row it passes.
 */
private const val TURN = 39.0
private const val RAD = PI / 180
private val ROW = 46.dp
private val RADIUS = 46.dp / sin(TURN * RAD).toFloat()
private val WHEEL_H = 176.dp
private const val COAST = 0.35f

/** The figures' face: Fredoka Bold with its digits on one width (components/parley/figures/OFL.txt), drawn a little heavier. */
@Composable
private fun rememberFigures(size: Dp, plain: Boolean = false): Paint {
    val context = LocalContext.current
    val px = with(androidx.compose.ui.platform.LocalDensity.current) { size.toPx() }
    val page = app.parley.android.ui.theme.P.type.largeTitle.fontFamily
    val own = androidx.compose.ui.platform.LocalFontFamilyResolver.current.resolve(page, androidx.compose.ui.text.font.FontWeight.Bold).value as? android.graphics.Typeface
    return remember(px, plain, own) {
        Paint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG).apply {
            textSize = px
            textAlign = Paint.Align.CENTER
            // `plain`: the page's own bold letters, rather than the clock's rounded figures.
            if (plain) { typeface = own; letterSpacing = -0.02f; return@apply }
            typeface = androidx.core.content.res.ResourcesCompat.getFont(context, R.font.parley_figures)
            style = Paint.Style.FILL_AND_STROKE
            strokeWidth = px * 0.045f
            strokeJoin = Paint.Join.ROUND
        }
    }
}

/** schedule.tsx TimeWheels: hour and minute (and AM or PM on a 12-hour clock). */
@Composable
fun TimeWheels(value: Long, onChange: (Long) -> Unit) {
    val h12 = !android.text.format.DateFormat.is24HourFormat(ParleyApp.instance) && Fmt.clock(0L).let { it.contains("am", true) || it.contains("pm", true) || Fmt.javaLocale.country in setOf("AU", "US", "IN", "CA", "NZ", "PH") }
    val cal = Calendar.getInstance().apply { timeInMillis = value }
    val hours = cal.get(Calendar.HOUR_OF_DAY)
    val minutes = cal.get(Calendar.MINUTE)
    val set = { h: Int, m: Int -> onChange(Calendar.getInstance().apply { timeInMillis = value; set(Calendar.HOUR_OF_DAY, h); set(Calendar.MINUTE, m); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0) }.timeInMillis) }
    val pm = hours >= 12
    val symbols = java.text.DateFormatSymbols.getInstance(Fmt.javaLocale).amPmStrings
    val ink = P.colors.foreground
    Box(Modifier.fillMaxWidth().padding(bottom = 12.dp), contentAlignment = Alignment.Center) {
        // Hours before minutes in every language, as a clock is written.
        androidx.compose.runtime.CompositionLocalProvider(androidx.compose.ui.platform.LocalLayoutDirection provides androidx.compose.ui.unit.LayoutDirection.Ltr) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (h12) Wheel(t("thread.schedule.hour"), listOf(12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11), if (hours % 12 == 0) 12 else hours % 12, { "%02d".format(it) }, loop = true) { h -> set((h % 12) + if (pm) 12 else 0, minutes) }
                else Wheel(t("thread.schedule.hour"), (0..23).toList(), hours, { "%02d".format(it) }, loop = true) { h -> set(h, minutes) }
                val paint = rememberFigures(56.dp)
                Canvas(Modifier.width(16.dp).height(WHEEL_H)) {
                    paint.color = ink.toArgb()
                    // Its dots stand about the middle of the figures, as on a clock's face.
                    drawIntoCanvas { it.nativeCanvas.drawText(":", size.width / 2, size.height / 2 + paint.textSize * 0.31f, paint) }
                }
                Wheel(t("thread.schedule.minute"), (0..59).toList(), minutes, { "%02d".format(it) }, loop = true) { m -> set(hours, m) }
                if (h12) Wheel(t("thread.schedule.period"), listOf(0, 1), if (pm) 1 else 0, { if (it == 1) symbols[1] else symbols[0] }, wide = true) { p -> set((hours % 12) + if (p == 1) 12 else 0, minutes) }
            }
        }
    }
}

private fun wrap(i: Int, n: Int) = ((i % n) + n) % n

/** One wheel. `wide` is for words and years, set smaller; `loop` goes round with no ends. */
@Composable
internal fun Wheel(label: String, values: List<Int>, value: Int, show: (Int) -> String, wide: Boolean = false, loop: Boolean = false, width: Dp = if (wide) 58.dp else 84.dp, figure: Dp = if (wide) 27.dp else 60.dp, plain: Boolean = false, onChange: (Int) -> Unit) {
    val ink = P.colors.foreground
    val n = values.size
    val index = values.indexOf(value).coerceAtLeast(0)
    val scope = rememberCoroutineScope()
    val feel = LocalHapticFeedback.current
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    val paint = rememberFigures(figure, plain)
    val row = with(androidx.compose.ui.platform.LocalDensity.current) { ROW.toPx() }
    val radius = with(androidx.compose.ui.platform.LocalDensity.current) { RADIUS.toPx() }
    // The row in the middle, in rows with its fraction; never wrapped on a wheel that goes round.
    var pos by remember { mutableFloatStateOf(index.toFloat()) }
    val s = remember { object { var target = index; var seen = index; var job: Job? = null } }
    val list by rememberUpdatedState(values)
    val now by rememberUpdatedState(value)
    val tell by rememberUpdatedState(onChange)

    fun to(p: Float) {
        pos = p
        val near = p.roundToInt()
        if (near != s.seen) { s.seen = near; feel.performHapticFeedback(HapticFeedbackType.SegmentFrequentTick) }
    }
    fun say(i: Int) { val v = list[wrap(i, list.size)]; if (v != now) tell(v) }

    // Runs to `target` from where it is with the speed it has, without passing it: quick let go near a row, long when thrown.
    fun run(target: Int, speed: Float) {
        s.job?.cancel()
        s.target = target
        if (still) { to(target.toFloat()); return }
        s.job = scope.launch {
            val from = pos - target
            val w = if (abs(speed) > 1.5f) 2f / COAST else 15f
            val c = speed + w * from
            var t0 = 0L
            while (true) {
                val off = withInfiniteAnimationFrameNanos { at ->
                    if (t0 == 0L) t0 = at - 16_000_000L
                    val t = (at - t0) / 1e9f
                    if (t > 6f) 0f else (from + c * t) * exp(-w * t)
                }
                if (abs(off) < 0.003f) { to(target.toFloat()); break }
                to(target + off)
            }
        }
    }
    fun land(speed: Float) {
        var i = (pos + speed * COAST).roundToInt()
        if (!loop) i = i.coerceIn(0, n - 1)
        say(i)
        run(i, speed)
    }

    // A value chosen elsewhere: it turns to it the short way round.
    LaunchedEffect(index, n) {
        if (wrap(s.target, n) == index) return@LaunchedEffect
        var i = index
        if (loop) {
            var d = (index - pos) % n
            if (d > n / 2f) d -= n else if (d < -n / 2f) d += n
            i = (pos + d).roundToInt()
        }
        s.seen = i
        run(i, 0f)
    }

    Canvas(
        Modifier.width(width).height(WHEEL_H)
            .semantics {
                contentDescription = label
                stateDescription = show(value)
                progressBarRangeInfo = ProgressBarRangeInfo(index.toFloat(), 0f..(n - 1).toFloat(), 0)
                setProgress { v -> val i = v.roundToInt().coerceIn(0, n - 1); if (i == index) false else { onChange(values[i]); true } }
            }
            .pointerInput(n, loop) {
                val v = VelocityTracker()
                awaitEachGesture {
                    val down = awaitFirstDown()
                    val spinning = s.job?.isActive == true
                    s.job?.cancel()
                    v.resetTracking()
                    v.addPosition(down.uptimeMillis, down.position)
                    var base = pos
                    var dy = 0f
                    fun turn(d: Float) {
                        dy += d
                        val p = base - dy / row
                        to(if (loop) p else if (p < 0) p * 0.35f else if (p > n - 1) n - 1 + (p - (n - 1)) * 0.35f else p)
                    }
                    if (spinning) down.consume()
                    val first = awaitVerticalTouchSlopOrCancellation(down.id) { ch, over -> ch.consume(); turn(over) }
                    if (first == null) {
                        if (spinning) { land(0f); return@awaitEachGesture }
                        // A tap on a row brings it to the middle.
                        val up = currentEvent.changes.firstOrNull { it.id == down.id }
                        if (up != null && !up.pressed && !up.isConsumed) {
                            val off = ((down.position.y - size.height / 2f) / radius).coerceIn(-0.99f, 0.99f)
                            var i = s.target + (asin(off) / RAD / TURN).roundToInt()
                            if (!loop) i = i.coerceIn(0, n - 1)
                            say(i)
                            run(i, 0f)
                        }
                        return@awaitEachGesture
                    }
                    v.addPosition(first.uptimeMillis, first.position)
                    verticalDrag(first.id) { ch ->
                        turn(ch.position.y - ch.previousPosition.y)
                        v.addPosition(ch.uptimeMillis, ch.position)
                        ch.consume()
                    }
                    land(-v.calculateVelocity().y / row)
                }
            }
            .graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen },
    ) {
        val mid = size.height / 2
        paint.color = ink.toArgb()
        val near = pos.roundToInt()
        drawIntoCanvas { cv ->
            val c = cv.nativeCanvas
            for (i in near - 3..near + 3) {
                if (!loop && i !in 0 until n) continue
                val turn = (i - pos) * TURN
                if (abs(turn) >= 88) continue
                c.save()
                c.translate(size.width / 2, mid + radius * sin(turn * RAD).toFloat())
                c.scale(1f, cos(turn * RAD).toFloat())
                c.drawText(show(values[wrap(i, n)]), 0f, paint.textSize * 0.35f, paint)
                c.restore()
            }
        }
        // Full in the middle, fading to nothing at the drum's edge.
        fun at(d: Float) = (mid + d * radius) / size.height
        drawRect(
            Brush.verticalGradient(
                at(-1f) to Color.Transparent, at(-0.92f) to Color.Black.copy(alpha = 0.2f), at(-0.82f) to Color.Black.copy(alpha = 0.42f), at(-0.42f) to Color.Black.copy(alpha = 0.78f), at(-0.34f) to Color.Black,
                at(0.34f) to Color.Black, at(0.42f) to Color.Black.copy(alpha = 0.78f), at(0.82f) to Color.Black.copy(alpha = 0.42f), at(0.92f) to Color.Black.copy(alpha = 0.2f), at(1f) to Color.Transparent,
            ),
            blendMode = BlendMode.DstIn,
        )
    }
}
