package app.parley.android.ui.thread

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.core.withInfiniteAnimationFrameNanos
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.text.drawText
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.Palette
import kotlinx.coroutines.launch
import kotlin.math.max
import kotlin.math.min
import kotlin.random.Random

// What someone in the chat is doing (messages.tsx TypingBubble, voice-dots.tsx): a small bubble that swells out of its corner and
// draws back into it, the chat making room for it and closing that room. Its dots, its microphone and its bars are a deeper to a
// lighter shade of the chat's own bubble colour. When their message comes, the message grows out of it (TypingSpot).

/** globals.css .act: the deeper and the lighter shade. */
internal fun actColors(c: Palette): Pair<Color, Color> {
    val a = lerp(c.foreground, c.bubbleOut, 0.64f)
    return a to lerp(c.bubbleIn, a, 0.62f)
}

/** Who is doing what, as the bubble shows it. */
internal class Typer(val id: String, val kind: String, val name: String?, val hue: Int, val photo: String)

/** Where the bubble stands now, for the message that comes to grow out of it. */
internal object TypingSpot {
    class Spot(val chatId: String, val who: String, val kind: String, val rect: Rect, val at: Long)

    private var spot: Spot? = null

    /** The chat whose bubble has just become a message: its room closes at once, as the message stands there now. */
    var taken by mutableStateOf<String?>(null)

    fun note(s: Spot) { spot = s }

    fun refresh() { spot = spot?.let { Spot(it.chatId, it.who, it.kind, it.rect, System.currentTimeMillis()) } }

    /** Where `who` was seen typing here, if that was in the last moment. */
    fun take(chatId: String, who: String): Spot? {
        val s = spot?.takeIf { it.chatId == chatId && it.who == who && System.currentTimeMillis() - it.at < 1200 } ?: return null
        spot = null
        taken = chatId
        return s
    }
}

private fun widthOf(kind: String): Dp = when (kind) { "recording", "recordingVideo" -> 141.dp; "sendingPhoto", "sendingFile" -> 98.dp; else -> 66.dp }

private val OUT = CubicBezierEasing(0.4f, 0f, 0.6f, 1f)
internal val TYPING_SHAPE = RoundedCornerShape(topStart = 0.dp, topEnd = 21.dp, bottomEnd = 21.dp, bottomStart = 21.dp)

/**
 * The row at the foot of the chat. `on` false draws it back in, and `onGone` is called once its room has closed.
 */
@Composable
internal fun TypingBubble(chatId: String, on: Boolean, typer: Typer, line: String, group: Boolean, onGone: () -> Unit) {
    val c = P.colors
    val still = LocalReduceMotion.current
    val room = remember { Animatable(if (still) 1f else 0f) }
    val swell = remember { Animatable(0f) }
    val seen = remember { Animatable(0f) }
    // Again for each thing they turn to: a message that grew out of it took its place, and they may go straight on to recording.
    LaunchedEffect(on, typer.kind) {
        if (on) {
            TypingSpot.taken = null
            launch { room.animateTo(1f, Motion.springOf(0.3f)) }
            launch { seen.animateTo(1f, tween(140)) }
            if (still) swell.snapTo(1f) else swell.animateTo(1f, Motion.springOf(0.36f, 0.34f))
        } else {
            if (TypingSpot.taken != chatId) {
                launch { seen.animateTo(0f, tween(200, delayMillis = 40)) }
                if (!still) launch { swell.animateTo(0f, tween(240, easing = OUT)) }
                room.animateTo(0f, tween(if (still) 1 else 240, easing = OUT))
            }
            onGone()
        }
    }
    val shut = TypingSpot.taken == chatId
    LaunchedEffect(shut) { if (shut) onGone() }
    val width by animateDpAsState(widthOf(typer.kind), if (still) tween(1) else Motion.springOf(0.34f, 0.22f), label = "typingWidth")
    // A voice or video message being recorded says so under it, with a light passing along the words.
    val says = typer.kind == "recording" || typer.kind == "recordingVideo"
    val under by androidx.compose.animation.core.animateFloatAsState(if (says) 1f else 0f, if (still) tween(1) else Motion.springOf(0.34f), label = "under")
    Box(
        Modifier.fillMaxWidth()
            .layout { m, cc ->
                val full = 54.dp.roundToPx() + (21.dp.toPx() * under).toInt()
                val p = m.measure(cc.copy(minHeight = full, maxHeight = full))
                val h = if (shut) 0 else (full * room.value).toInt().coerceIn(0, full + 8)
                layout(p.width, h) { p.place(0, 0) }
            }
            .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (shut) 0f else 1f }
            .clearAndSetSemantics { contentDescription = line; liveRegion = LiveRegionMode.Polite },
    ) {
        Row(Modifier.padding(start = 12.dp, end = 12.dp, top = 12.dp), verticalAlignment = Alignment.Top) {
            if (group) {
                Box(Modifier.padding(top = 14.dp).width(28.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = seen.value; val s = 0.3f + 0.7f * swell.value; scaleX = s; scaleY = s }) {
                    if (typer.name != null) Avatar(typer.name, typer.hue, typer.photo, 28.dp)
                }
                Spacer(Modifier.width(8.dp))
            }
            Box(
                Modifier
                    .onGloballyPositioned { if (on && it.isAttached) TypingSpot.note(TypingSpot.Spot(chatId, typer.id, typer.kind, it.boundsInWindow().takeIf { r -> r.width > 8f } ?: return@onGloballyPositioned, System.currentTimeMillis())) }
                    .graphicsLayer {
                        alpha = seen.value
                        val s = 0.18f + 0.82f * swell.value
                        scaleX = s
                        scaleY = s
                        transformOrigin = TransformOrigin(0f, 0f)
                    }
                    .width(width).height(42.dp)
                    .background(c.bubbleIn, TYPING_SHAPE)
                    .clip(TYPING_SHAPE),
            ) { TypingInside(typer.kind) }
        }
        if (under > 0.01f) LitWords(line, Modifier.padding(start = if (group) 50.dp else 14.dp, end = 14.dp, top = 58.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = under.coerceIn(0f, 1f) * seen.value })
    }
    // Still going: the place is fresh for as long as the bubble is up.
    if (on) LaunchedEffect(typer.id) { while (true) { kotlinx.coroutines.delay(500); TypingSpot.refresh() } }
}

/** Words with a light in the chat's own colour passing along them (globals.css .act-line). */
@Composable
internal fun LitWords(line: String, modifier: Modifier = Modifier, at: Long? = null) {
    val c = P.colors
    val (a, b) = actColors(c)
    val still = LocalReduceMotion.current
    val clock = remember { mutableLongStateOf(0L) }
    LaunchedEffect(still) {
        if (still) return@LaunchedEffect
        val t0 = withInfiniteAnimationFrameNanos { it }
        while (true) clock.longValue = withInfiniteAnimationFrameNanos { (it - t0) / 1_000_000 }
    }
    val style = P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp)
    val words = androidx.compose.ui.text.rememberTextMeasurer().measure(line, style, overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis, maxLines = 1)
    val d = androidx.compose.ui.platform.LocalDensity.current
    Canvas(modifier.size(with(d) { words.size.width.toDp() }, with(d) { words.size.height.toDp() })) {
        val w = size.width
        val band = max(w * 0.3f, 40.dp.toPx())
        // From before the first letter to past the last, then again.
        val mid = if (still) -band else -band + (w + 2 * band) * (((at ?: clock.longValue) % 2400L) / 2400f)
        drawText(words, brush = Brush.horizontalGradient(0f to c.mutedForeground, 0.4f to a, 0.6f to b, 1f to c.mutedForeground, startX = mid - band / 2, endX = mid + band / 2))
    }
}

/** What the bubble holds: the dots, the microphone and its bars, or a file's mark and the dots. */
@Composable
internal fun TypingInside(kind: String, settled: Boolean = false) {
    // Carried over by a message that grows out of it, it is there whole from the first frame.
    if (settled) { TypingHeld(kind, true); return }
    AnimatedContent(
        kind,
        Modifier.fillMaxHeight(),
        transitionSpec = { (fadeIn(tween(240)) + scaleIn(tween(240), initialScale = 0.86f)) togetherWith fadeOut(tween(140)) },
        contentAlignment = Alignment.CenterStart,
        label = "typingKind",
    ) { k -> TypingHeld(k, false) }
}

@Composable
private fun TypingHeld(k: String, settled: Boolean) {
    val c = P.colors
    val (a, b) = actColors(c)
    Row(Modifier.height(42.dp).padding(start = if (k == "typing") 16.5.dp else 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        when (k) {
            "recording", "recordingVideo" -> {
                VoiceMark(k == "recordingVideo", a, b)
                VoiceDots(lerp(c.bubbleIn, a, 0.78f))
            }
            "sendingPhoto", "sendingFile" -> {
                Box(Modifier.size(26.dp).background(Brush.linearGradient(listOf(a, b)), CircleShape), contentAlignment = Alignment.Center) {
                    Icon(if (k == "sendingPhoto") Lucide.image else Lucide.fileText, if (c.dark && a.luminanceOf() > 0.5f) c.background else Color.White, size = 14.dp, stroke = 2.4f)
                }
                ActDots(a, b, settled)
            }
            else -> ActDots(a, b, settled)
        }
    }
}

private fun Color.luminanceOf() = 0.2126f * red + 0.7152f * green + 0.0722f * blue

/** Three dots of 7 that rise in turn, each popping in after the one before it (globals.css act-dot). */
@Composable
private fun ActDots(a: Color, b: Color, settled: Boolean) {
    val still = LocalReduceMotion.current
    // The phone's own frame clock, so dots carried into a message go on from where they were.
    val clock = remember { mutableLongStateOf(System.nanoTime() / 1_000_000) }
    LaunchedEffect(still) {
        if (still) return@LaunchedEffect
        while (true) clock.longValue = withInfiniteAnimationFrameNanos { it / 1_000_000 }
    }
    val ease = remember { CubicBezierEasing(0.45f, 0f, 0.55f, 1f) }
    val born = remember { List(3) { Animatable(if (still || settled) 1f else 0f) } }
    LaunchedEffect(Unit) {
        if (!still && !settled) born.forEachIndexed { d, b -> launch { kotlinx.coroutines.delay(90L + d * 50L); b.animateTo(1f, Motion.springOf(0.3f, 0.4f)) } }
    }
    Canvas(Modifier.width(31.dp).height(18.dp)) {
        val now = clock.longValue
        val r = 3.5.dp.toPx()
        for (d in 0 until 3) {
            // 0..0.28 up, 0.28..0.6 down, then a rest, 1.2 s round and 150 ms apart.
            val p = ((now - d * 150L) % 1200L + 1200L) % 1200L / 1200f
            val k = if (still) 0f else if (p < 0.28f) ease.transform(p / 0.28f) else if (p < 0.6f) 1f - ease.transform((p - 0.28f) / 0.32f) else 0f
            val grown = born[d].value
            val at = Offset(r + d * 12.dp.toPx(), size.height / 2f - 4.dp.toPx() * k)
            val radius = max(0f, r * (0.86f + 0.2f * k) * (0.2f + 0.8f * grown))
            drawCircle(Brush.linearGradient(listOf(a, b), at - Offset(r, r), at + Offset(r, r)), radius, at, alpha = ((0.5f + 0.5f * k) * grown.coerceIn(0f, 1f)))
        }
    }
}

private const val BARS = 14
private const val LOW = 0.11f
private val SAYS = arrayOf(
    floatArrayOf(0.3f, 0.72f, 0.98f, 0.6f, 0.24f),
    floatArrayOf(0.12f, 0.34f, 1f, 0.3f, 0.12f),
    floatArrayOf(0.14f, 0.62f, 0.7f, 0.62f, 0.14f),
    floatArrayOf(0.1f, 0.22f, 0.5f, 0.86f, 0.36f),
    floatArrayOf(0.36f, 0.8f, 0.46f, 0.2f, 0.1f),
    floatArrayOf(0.1f, 0.2f, 0.42f, 0.2f, 0.1f),
)
private val REST = intArrayOf(4, 9)
private val STILL = FloatArray(BARS) { i -> max(LOW, max(SAYS[0].getOrElse(i - 1) { 0f }, SAYS[1].getOrElse(i - 7) { 0f })) }

/** Someone speaking, drawn small: dots in two groups, each rising into a syllable and falling back, with a breath between words. */
@Composable
private fun VoiceDots(color: Color) {
    val still = LocalReduceMotion.current
    val at = remember { FloatArray(BARS) { if (still) STILL[it] else LOW } }
    val frame = remember { mutableLongStateOf(0L) }
    LaunchedEffect(still) {
        if (still) return@LaunchedEffect
        val speed = FloatArray(BARS)
        val want = FloatArray(BARS) { LOW }
        val t0 = withInfiniteAnimationFrameNanos { it }
        val next = longArrayOf(0, 240)
        val last = intArrayOf(-1, -1)
        var breath = 1500L
        var before = 0L
        while (true) {
            val now = withInfiniteAnimationFrameNanos { (it - t0) / 1_000_000 }
            val dt = min(0.034f, (now - before) / 1000f)
            before = now
            for (g in 0..1) {
                if (now < next[g]) continue
                val from = if (g == 1) BARS / 2 else 0
                val quiet = now > breath
                var say = -1
                if (!quiet && Random.nextFloat() > 0.16f) do say = Random.nextInt(SAYS.size) while (say == last[g])
                last[g] = say
                val mid = REST[g] + Random.nextInt(-1, 2)
                val loud = 0.78f + Random.nextFloat() * 0.22f
                for (i in from until from + BARS / 2) want[i] = if (i == 0 || i == BARS - 1 || say < 0) LOW else max(LOW, SAYS[say].getOrElse(i - mid + 2) { 0f } * loud)
                next[g] = now + if (quiet) 380 else 170 + Random.nextLong(190)
                if (quiet && g == 1) breath = now + 1300 + Random.nextLong(1500)
            }
            for (i in 0 until BARS) {
                // Quick up, slower down, as loudness is.
                val k = if (want[i] > at[i]) 330f else 190f
                speed[i] += ((want[i] - at[i]) * k - speed[i] * 26f) * dt
                at[i] = max(LOW * 0.9f, at[i] + speed[i] * dt)
            }
            frame.longValue = now
        }
    }
    Canvas(Modifier.width((BARS * 2.5f + (BARS - 1) * 3.5f).dp).height(24.dp)) {
        frame.longValue
        val w = 2.5.dp.toPx()
        val step = 6.dp.toPx()
        for (i in 0 until BARS) {
            val h = max(w, min(1f, at[i]) * size.height)
            drawRoundRect(color, Offset(i * step, (size.height - h) / 2f), Size(w, h), CornerRadius(w / 2f))
        }
    }
}

/** The microphone (or camera) beside the bars, its line running from the deeper shade to the lighter. */
@Composable
private fun VoiceMark(video: Boolean, a: Color, b: Color) {
    val paths = remember(video) {
        (if (video) listOf("M5.4 6h6.7a3.4 3.4 0 0 1 3.4 3.4v5.2a3.4 3.4 0 0 1-3.4 3.4H5.4A3.4 3.4 0 0 1 2 14.6V9.4A3.4 3.4 0 0 1 5.4 6z", "M15.5 13.2l5 3.2a.7.7 0 0 0 1.1-.6V8.2a.7.7 0 0 0-1.1-.6l-5 3.2")
        else listOf("M12 2.4a3.4 3.4 0 0 1 3.4 3.4v5.6a3.4 3.4 0 0 1-6.8 0V5.8A3.4 3.4 0 0 1 12 2.4z", "M5 11.4a7 7 0 0 0 14 0", "M12 18.6v3"))
            .map { androidx.compose.ui.graphics.vector.PathParser().parsePathString(it).toPath() }
    }
    Canvas(Modifier.size(21.dp)) {
        val k = size.width / 24f
        drawContext.transform.scale(k, k, Offset.Zero)
        val ink = Brush.linearGradient(listOf(a, b), Offset(6f, 2f), Offset(17f, 22f))
        for (p in paths) drawPath(p, ink, style = Stroke(2f, cap = StrokeCap.Round, join = androidx.compose.ui.graphics.StrokeJoin.Round))
    }
}

/**
 * A message growing out of the bubble its sender was typing in (send-flight.ts grow): the message's own box, cut to the bubble's
 * size and place at first and opening out to its own, the dots giving way to what was written.
 */
@androidx.compose.runtime.Stable
internal class Grow(val spot: TypingSpot.Spot) {
    val p = Animatable(0f)

    /** What is in the message comes into focus as the bubble opens round it: 1 out of focus, 0 sharp. */
    fun soft(): Float = 1f - ((p.value - 0.25f) / 0.6f).coerceIn(0f, 1f)

    /** The cut, in the message's own box; `gutter`: room at its side for the sender's photo, which stands outside the bubble. */
    fun shape(gutter: Dp): androidx.compose.ui.graphics.Shape = object : androidx.compose.ui.graphics.Shape {
        override fun createOutline(size: Size, layoutDirection: androidx.compose.ui.unit.LayoutDirection, density: androidx.compose.ui.unit.Density): androidx.compose.ui.graphics.Outline = with(density) {
            val k = p.value
            val w = spot.rect.width + (size.width - spot.rect.width) * k
            val h = spot.rect.height + (size.height - spot.rect.height) * k
            val r = CornerRadius(21.dp.toPx() + (18.dp.toPx() - 21.dp.toPx()) * k.coerceIn(0f, 1f))
            val path = androidx.compose.ui.graphics.Path()
            path.addRoundRect(androidx.compose.ui.geometry.RoundRect(0f, 0f, max(1f, w), max(1f, h), topLeftCornerRadius = CornerRadius.Zero, topRightCornerRadius = r, bottomRightCornerRadius = r, bottomLeftCornerRadius = r))
            if (gutter > 0.dp) path.addRect(Rect(-gutter.toPx(), min(0f, h - gutter.toPx()), 0f, max(h, size.height)))
            androidx.compose.ui.graphics.Outline.Generic(path)
        }
    }
}

/** The message's own contents while its bubble opens: out of focus at first (send-flight.ts grow), under the bubble's crisp edge. */
internal fun Modifier.comesIntoFocus(g: Grow): Modifier = graphicsLayer {
    val r = g.soft() * 7.dp.toPx()
    if (r > 0.4f && android.os.Build.VERSION.SDK_INT >= 31) renderEffect = androidx.compose.ui.graphics.BlurEffect(r, r, androidx.compose.ui.graphics.TileMode.Clamp)
}

/** Over the message while it grows: the bubble's plain face, clearing as there is room for the words, and what the bubble held. */
@Composable
internal fun GrowVeil(g: Grow, modifier: Modifier) {
    val c = P.colors
    Box(modifier) {
        Canvas(Modifier.matchParentSize()) { drawRect(c.bubbleIn, alpha = 1f - ((g.p.value - 0.3f) / 0.5f).coerceIn(0f, 1f)) }
        Box(Modifier.width(widthOf(g.spot.kind)).height(42.dp).drawWithContent {
            // Faded by the bubble's own colour over it, all in the one drawing, so it is there from the first frame.
            val k = (g.p.value / 0.3f).coerceIn(0f, 1f)
            if (k < 1f) { drawContent(); drawRect(c.bubbleIn, alpha = k) }
        }) { TypingInside(g.spot.kind, settled = true) }
    }
}
