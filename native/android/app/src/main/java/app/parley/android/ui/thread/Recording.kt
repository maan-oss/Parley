package app.parley.android.ui.thread

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.compositeOver
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.VoicePlayer
import app.parley.android.data.VoiceTake
import app.parley.android.data.t
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.sin

// Saying something rather than typing it: the key at the end of the message box records a voice message or a round video message while
// it is held. Let go it is sent; slid away it is dropped; slid up it locks, and then it can be paused, heard, cut and gone on with.
// How it behaves was learnt from Telegram on the iPhone; every line of it, and every shape, is Parley's own.

/** Held: a finger is on the key. Locked: it goes on by itself. Review: paused, to be heard, cut, gone on with or sent. */
enum class RecPhase { Idle, Held, Locked, Review }

/** What records: a voice (VoiceTake) or a round video (NoteTake). */
interface Take {
    val elapsedMs: StateFlow<Long>
    val level: StateFlow<Float>
    fun start(): Boolean
    fun pause()
    fun trim(from: Float, to: Float)
    fun cancel()
}

@Stable
class RecordState(val chatId: String) {
    var phase by mutableStateOf(RecPhase.Idle)
    /** The camera rather than the microphone; as it was left. */
    var note by mutableStateOf(false)
    /** How near to dropping it (slid away) and to locking it (slid up), 0 to 1. */
    val drop = Animatable(0f)
    val lock = Animatable(0f)
    /** To be opened once and then gone. */
    var once by mutableStateOf(false)
    /** Where it is cut, 0 to 1 of it. */
    var from by mutableFloatStateOf(0f)
    var to by mutableFloatStateOf(1f)
    /** "Hold to record", said for a moment after a tap. */
    var hint by mutableStateOf(0)
    val on get() = phase != RecPhase.Idle
    val live get() = phase == RecPhase.Held || phase == RecPhase.Locked

    suspend fun rest() { drop.snapTo(0f); lock.snapTo(0f) }

    companion object {
        private val all = mutableStateMapOf<String, RecordState>()
        private val prefs get() = ParleyApp.instance.getSharedPreferences("parley", android.content.Context.MODE_PRIVATE)
        fun of(chatId: String) = all.getOrPut(chatId) { RecordState(chatId).apply { note = prefs.getBoolean("record-video", false) } }
        fun keepMode(note: Boolean) = prefs.edit().putBoolean("record-video", note).apply()
    }
}

/** How far a finger goes to drop it, and to lock it. */
private val DROP = 116.dp
private val LOCK = 92.dp
/** Held for less than this it was a tap: the key turns to the camera, or back. */
private const val HOLD_MS = 170L

/**
 * The key while there is nothing to send: a tap turns it between the microphone and the camera, holding it records. `begin` starts
 * (false: it couldn't, or has to ask first), `send`, `drop` and `lock` end the holding.
 */
internal fun Modifier.recordKey(s: RecordState, canNote: Boolean, begin: (Boolean) -> Boolean, send: () -> Unit, drop: () -> Unit): Modifier = composed {
    val feel = LocalHapticFeedback.current
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    val scope = androidx.compose.runtime.rememberCoroutineScope()
    val go by androidx.compose.runtime.rememberUpdatedState(begin)
    val out by androidx.compose.runtime.rememberUpdatedState(send)
    val bin by androidx.compose.runtime.rememberUpdatedState(drop)
    val turns by androidx.compose.runtime.rememberUpdatedState(canNote)
    var down by remember { mutableStateOf(false) }
    val z by animateFloatAsState(if (down) 0.9f else 1f, Motion.press, label = "recordKey")
    // Without a finger to hold it (a screen reader, a keyboard), it starts locked.
    fun hands() { if (go(true)) { s.phase = RecPhase.Locked } }
    this.semantics { onClick { hands(); true } }.graphicsLayer { scaleX = z; scaleY = z }.pointerInput(s) {
        awaitEachGesture {
            val first = awaitFirstDown()
            first.consume()
            down = true
            // A tap, or held?
            val up = withTimeoutOrNull(HOLD_MS) {
                while (true) {
                    val e = awaitPointerEvent().changes.firstOrNull { it.id == first.id } ?: return@withTimeoutOrNull true
                    if (!e.pressed) { e.consume(); return@withTimeoutOrNull true }
                }
                @Suppress("UNREACHABLE_CODE") true
            }
            if (up == true) {
                down = false
                if (turns) { s.note = !s.note; RecordState.keepMode(s.note) }
                feel.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                s.hint++
                return@awaitEachGesture
            }
            if (!go(false)) { down = false; return@awaitEachGesture }
            s.phase = RecPhase.Held
            feel.performHapticFeedback(HapticFeedbackType.LongPress)
            val far = DROP.toPx(); val high = LOCK.toPx()
            var lost = false
            while (s.phase == RecPhase.Held) {
                val e = try { awaitPointerEvent() } catch (x: kotlinx.coroutines.CancellationException) { if (s.phase == RecPhase.Held) s.phase = RecPhase.Locked; throw x }
                val c = e.changes.firstOrNull { it.id == first.id } ?: run { lost = true; null } ?: break
                c.consume()
                if (!c.pressed) break
                val dx = (c.position.x - first.position.x).let { if (rtl) it else -it }
                val dy = first.position.y - c.position.y
                // One way at a time: the way it has gone the farther.
                val a = if (dx > dy) (dx / far).coerceIn(0f, 1f) else 0f
                val b = if (dy >= dx) (dy / high).coerceIn(0f, 1f) else 0f
                scope.launch { s.drop.snapTo(a) }; scope.launch { s.lock.snapTo(b) }
                if (a >= 1f) { feel.performHapticFeedback(HapticFeedbackType.LongPress); bin(); break }
                if (b >= 1f) { feel.performHapticFeedback(HapticFeedbackType.LongPress); s.phase = RecPhase.Locked }
            }
            down = false
            // A finger the phone took away (a call coming in, the shade pulled down) drops nothing: it goes on, locked.
            if (s.phase == RecPhase.Held) { if (lost) s.phase = RecPhase.Locked else out() }
            scope.launch { s.drop.animateTo(0f, Motion.springOf(0.3f)) }
            scope.launch { s.lock.animateTo(0f, Motion.springOf(0.3f)) }
        }
    }
}

/**
 * What comes out around the key as it records, over everything: a disc of the key's metal under the finger, two soft rings about it
 * that swell with the voice, and over it the lock, its shackle coming down as the finger goes up. Locked, the lock turns into Pause.
 */
@Composable
internal fun BoxScope.RecordBloom(s: RecordState, level: StateFlow<Float>?, canOnce: Boolean, onSend: () -> Unit, onPause: () -> Unit, onMore: () -> Unit) {
    val c = P.colors
    val still = LocalReduceMotion.current
    val live = s.live
    val on by animateFloatAsState(if (live) 1f else 0f, if (still) tween(0) else if (live) Motion.springOf(0.34f, 0.3f) else Motion.springOf(0.22f), label = "bloom")
    val shown by remember { androidx.compose.runtime.derivedStateOf { on > 0.01f } }
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    if (shown || live) {
        var swell by remember { mutableFloatStateOf(0f) }
        var time by remember { mutableFloatStateOf(0f) }
        LaunchedEffect(live, level) {
            var last = 0L
            while (true) withFrameNanos { now ->
                val dt = if (last == 0L) 0f else ((now - last) / 1e9f).coerceAtMost(0.05f)
                last = now
                val want = if (live) level?.value ?: 0f else 0f
                // Up at once with the voice, down slowly after it.
                swell += (want - swell) * (1f - Math.exp((-dt * if (want > swell) 18f else 6f).toDouble()).toFloat())
                if (!still) time += dt * (1f + swell * 2.2f)
            }
        }
        val path = remember { Path() }
        Canvas(Modifier.align(Alignment.BottomEnd).size(48.dp).wrapContentSize(unbounded = true).size(260.dp)) {
            val z = on.coerceAtLeast(0f) * (1f - 0.5f * s.drop.value)
            val at = Offset(center.x + (if (rtl) 1 else -1) * s.drop.value * 34.dp.toPx(), center.y - s.lock.value * 18.dp.toPx())
            val r = 41.dp.toPx() * z
            blob(path, at, r * (1.1f + 0.62f * swell), 0.024f + 0.026f * swell, time * 1.1f, 0.7f)
            drawPath(path, c.metalMid.copy(alpha = 0.16f))
            blob(path, at, r * (1.05f + 0.36f * swell), 0.02f + 0.022f * swell, -time * 1.5f, 2.1f)
            drawPath(path, c.metalMid.copy(alpha = 0.3f))
        }
        Box(
            Modifier.align(Alignment.BottomEnd).size(48.dp).wrapContentSize(unbounded = true).size(82.dp)
                .graphicsLayer {
                    val z = on.coerceAtLeast(0f) * (1f - 0.5f * s.drop.value) * (1f + 0.07f * swell)
                    scaleX = z; scaleY = z; alpha = (on * 2f).coerceIn(0f, 1f)
                    translationX = (if (rtl) 1 else -1) * s.drop.value * 34.dp.toPx(); translationY = -s.lock.value * 18.dp.toPx()
                }
                .metal(c, CircleShape)
                .then(if (s.phase == RecPhase.Locked) Modifier.semantics { contentDescription = t("thread.composer.send"); role = Role.Button }.press(scaleTo = 0.94f, haptic = true, onClick = onSend) else Modifier),
            contentAlignment = Alignment.Center,
        ) {
            AnimatedContent(s.phase == RecPhase.Locked, transitionSpec = { (fadeIn(tween(160)) + scaleIn(Motion.springOf(0.3f, 0.25f), 0.4f)) togetherWith (fadeOut(tween(100)) + scaleOut(tween(140), 0.4f)) }, label = "bloomFace") { send ->
                Icon(if (send) Glyphs.send else if (s.note) Lucide.video else Lucide.mic, c.metalText, size = if (send) 30.dp else 32.dp, stroke = if (send) 2f else 1.8f)
            }
        }
    }
    // The lock, then Pause, then going on; and over it whether it opens only once.
    val side by animateFloatAsState(if (s.on) 1f else 0f, if (still) tween(0) else Motion.springOf(0.4f, 0.3f), label = "side")
    val sideShown by remember { androidx.compose.runtime.derivedStateOf { side > 0.01f } }
    if (sideShown || s.on) {
        val up by animateDpAsState(if (s.phase == RecPhase.Review || !s.on) 58.dp else 84.dp, Motion.springOf(0.34f, 0.12f), label = "sideUp")
        Column(
            Modifier.align(Alignment.BottomEnd).width(48.dp).wrapContentHeight(Alignment.Bottom, unbounded = true).offset(y = -up)
                .graphicsLayer { compositingStrategy = CompositingStrategy.ModulateAlpha; alpha = (side * 1.4f - 0.3f).coerceIn(0f, 1f) * (1f - 0.9f * s.drop.value); translationY = (1f - side) * 46.dp.toPx() - s.lock.value * 20.dp.toPx(); val z = 0.6f + 0.4f * side; scaleX = z; scaleY = z },
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            val locked = s.phase == RecPhase.Locked || s.phase == RecPhase.Review
            if (canOnce) {
                val k by animateFloatAsState(if (locked) 1f else 0f, Motion.springOf(0.34f, 0.25f), label = "once")
                if (locked || k > 0.01f) Box(
                    Modifier.padding(bottom = 8.dp).size(42.dp).graphicsLayer { compositingStrategy = CompositingStrategy.ModulateAlpha; alpha = k.coerceIn(0f, 1f); val z = 0.5f + 0.5f * k; scaleX = z; scaleY = z }
                        .then(if (s.once) Modifier.metal(c, CircleShape) else Modifier.glass(c, CircleShape, floating = true))
                        .semantics { contentDescription = t("media.viewOnce.title"); role = Role.Switch; stateDescription = if (s.once) t("calls.effects.on") else t("calls.effects.off") }
                        .press(scaleTo = 0.9f, haptic = true) { s.once = !s.once },
                    contentAlignment = Alignment.Center,
                ) { Icon(Glyphs.viewOnce, if (s.once) c.metalText else c.foreground, size = 22.dp, stroke = 1.8f) }
            }
            val tall by animateDpAsState(if (locked) 42.dp else 74.dp, Motion.springOf(0.34f, 0.2f), label = "lockTall")
            Box(
                Modifier.width(42.dp).height(tall).glass(c, RoundedCornerShape(21.dp), floating = true)
                    .then(if (locked) Modifier.semantics { contentDescription = if (s.phase == RecPhase.Review) t("thread.voice.keepRecording") else t("thread.voice.pauseRecording"); role = Role.Button }.press(scaleTo = 0.9f, haptic = true) { if (s.phase == RecPhase.Review) onMore() else onPause() } else Modifier),
                contentAlignment = Alignment.TopCenter,
            ) {
                if (!locked) Padlock(s, c.foreground, still)
                else Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    AnimatedContent(s.phase == RecPhase.Review, transitionSpec = { (fadeIn(tween(160)) + scaleIn(Motion.springOf(0.3f, 0.25f), 0.4f)) togetherWith (fadeOut(tween(100)) + scaleOut(tween(140), 0.4f)) }, label = "pauseFace") { paused ->
                        Icon(if (paused) (if (s.note) Lucide.video else Lucide.mic) else PauseMark, c.foreground, size = if (paused) 20.dp else 17.dp, filled = !paused, stroke = if (paused) 1.9f else 1f)
                    }
                }
            }
        }
    }
    Hint(s)
}

/** Drawn once for the whole app (the website has the same, play-marks.tsx): solid, round at every corner, the bars well apart. */
internal val PauseMark = Lucide.pause
internal val PlayMark = Lucide.play

/** A ring that is never quite round: three slow waves around it, each at its own pace. */
private fun DrawScope.blob(p: Path, at: Offset, r: Float, how: Float, time: Float, seed: Float) {
    p.rewind()
    val n = 60
    fun point(i: Int): Offset {
        val a = i * 2f * PI.toFloat() / n
        val k = 1f + how * (sin(3f * a + time * 1.3f + seed) + 0.7f * sin(4f * a - time * 0.9f + seed * 2f) + 0.5f * cos(2f * a + time * 0.6f))
        return Offset(at.x + cos(a) * r * k, at.y + sin(a) * r * k)
    }
    var last = point(n - 1); var here = point(0)
    p.moveTo((last.x + here.x) / 2, (last.y + here.y) / 2)
    for (i in 0 until n) {
        val next = point((i + 1) % n)
        p.quadraticTo(here.x, here.y, (here.x + next.x) / 2, (here.y + next.y) / 2)
        last = here; here = next
    }
    p.close()
}

/** An open padlock over an arrow. As the finger comes up its shackle goes down into it and the arrow fades. */
@Composable
private fun Padlock(s: RecordState, ink: Color, still: Boolean) {
    val beat = rememberInfiniteTransition(label = "lock").animateFloat(0f, 1f, infiniteRepeatable(tween(900), RepeatMode.Reverse), label = "beat")
    Canvas(Modifier.width(42.dp).height(74.dp)) {
        val k = s.lock.value.coerceIn(0f, 1f)
        val b = if (still) 0f else beat.value * (1f - k)
        val w = 1.9.dp.toPx()
        val cx = size.width / 2
        val top = 14.dp.toPx() + 8.dp.toPx() + k * 8.dp.toPx() - b * 1.5.dp.toPx()
        drawRoundRect(ink, Offset(cx - 7.dp.toPx(), top), Size(14.dp.toPx(), 11.dp.toPx()), CornerRadius(3.dp.toPx()), style = Stroke(w))
        // The shackle, open and turned a little, then straight down into the body.
        val lift = (1f - k) * 3.4.dp.toPx() + b * 1.dp.toPx()
        drawContext.canvas.save()
        drawContext.transform.rotate((1f - k) * -16f, Offset(cx + 4.dp.toPx(), top))
        val p = Path().apply {
            moveTo(cx - 4.2.dp.toPx(), top - lift)
            lineTo(cx - 4.2.dp.toPx(), top - lift - 3.dp.toPx())
            cubicTo(cx - 4.2.dp.toPx(), top - lift - 8.8.dp.toPx(), cx + 4.2.dp.toPx(), top - lift - 8.8.dp.toPx(), cx + 4.2.dp.toPx(), top - lift - 3.dp.toPx())
            lineTo(cx + 4.2.dp.toPx(), top)
        }
        drawPath(p, ink, style = Stroke(w, cap = StrokeCap.Round, join = StrokeJoin.Round))
        drawContext.canvas.restore()
        val y = 54.dp.toPx() - b * 4.dp.toPx() + k * 4.dp.toPx()
        val a = Path().apply { moveTo(cx - 5.dp.toPx(), y + 5.dp.toPx()); lineTo(cx, y); lineTo(cx + 5.dp.toPx(), y + 5.dp.toPx()) }
        drawPath(a, ink.copy(alpha = (1f - 1.6f * k).coerceIn(0f, 1f) * 0.6f), style = Stroke(w, cap = StrokeCap.Round, join = StrokeJoin.Round))
    }
}

/** "Hold to record", over the key for a moment after a tap. */
@Composable
private fun BoxScope.Hint(s: RecordState) {
    val c = P.colors
    var up by remember { mutableStateOf(false) }
    LaunchedEffect(s.hint) { if (s.hint > 0) { up = true; delay(1700); up = false } }
    if (s.on) up = false
    val k by animateFloatAsState(if (up) 1f else 0f, Motion.springOf(0.28f, 0.15f), label = "hint")
    if (!up && k < 0.01f) return
    Box(
        Modifier.align(Alignment.BottomEnd).wrapContentHeight(Alignment.Bottom, unbounded = true).offset(y = (-58).dp)
            .graphicsLayer { compositingStrategy = CompositingStrategy.ModulateAlpha; alpha = k.coerceIn(0f, 1f); val z = 0.8f + 0.2f * k; scaleX = z; scaleY = z; transformOrigin = androidx.compose.ui.graphics.TransformOrigin(1f, 1f) }
            .glass(c, RoundedCornerShape(18.dp), floating = true).padding(horizontal = 14.dp, vertical = 9.dp),
    ) { Txt(t(if (s.note) "thread.videoNote.holdHint" else "thread.voice.holdHint"), P.type.footnote.copy(fontSize = 13.sp), weight = FontWeight.Medium, maxLines = 1) }
}

/** What is being recorded, in the message box in place of the words (`k` 0 to 1): how long so far, and the way to drop it: sliding while it is held, Cancel once it is locked. */
@Composable
internal fun RecordStrip(s: RecordState, take: Take, k: () -> Float, onCancel: () -> Unit, modifier: Modifier = Modifier) {
    val c = P.colors
    val elapsed by take.elapsedMs.collectAsState()
    val dot = rememberInfiniteTransition(label = "rec").animateFloat(0.25f, 1f, infiniteRepeatable(tween(550), RepeatMode.Reverse), label = "dot")
    val glide = rememberInfiniteTransition(label = "slide").animateFloat(0f, 1f, infiniteRepeatable(tween(1100, easing = Motion.Ease), RepeatMode.Reverse), label = "glide")
    // Cancel comes up from under as the way to slide goes.
    val locked by animateFloatAsState(if (s.phase == RecPhase.Locked) 1f else 0f, Motion.springOf(0.32f, 0.2f), label = "locked")
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    val still = LocalReduceMotion.current
    Box(
        modifier.fillMaxWidth().height(40.dp)
            // Nothing under it is pressed through it.
            .pointerInput(Unit) { awaitEachGesture { awaitFirstDown().consume() } }
            .graphicsLayer { compositingStrategy = CompositingStrategy.ModulateAlpha; val on = k(); alpha = (1.45f * on - 0.45f).coerceIn(0f, 1f); translationX = 18.dp.toPx() * (1f - on) },
    ) {
        Row(Modifier.align(Alignment.CenterStart).height(40.dp).glass(c, CircleShape, floating = true).padding(start = 14.dp, end = 15.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(9.dp).graphicsLayer { compositingStrategy = CompositingStrategy.ModulateAlpha; alpha = dot.value; val z = k().coerceIn(0f, 1f); scaleX = z; scaleY = z }.clip(CircleShape).background(c.destructive))
            Spacer(Modifier.width(9.dp))
            Txt("%d:%02d,%02d".format(elapsed / 60000, (elapsed / 1000) % 60, (elapsed / 10) % 100), P.type.callout.copy(fontSize = 16.sp, fontFeatureSettings = "tnum"), color = c.foreground, maxLines = 1)
        }
        if (locked < 0.99f) Row(
            Modifier.align(Alignment.Center).padding(start = 62.dp).graphicsLayer { compositingStrategy = CompositingStrategy.ModulateAlpha; val d = s.drop.value; alpha = (1f - 1.5f * locked).coerceIn(0f, 1f) * (1f - 1.5f * d).coerceIn(0f, 1f); translationX = (if (rtl) 1 else -1) * (d * 44.dp.toPx() + if (still) 0f else glide.value * 5.dp.toPx() * (1f - d)); translationY = -locked * 14.dp.toPx() },
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(if (rtl) Lucide.chevronRight else Lucide.chevronLeft, c.mutedForeground, size = 16.dp, stroke = 2f)
            Spacer(Modifier.width(3.dp))
            Txt(t("thread.voice.slideCancel"), P.type.callout.copy(fontSize = 14.5.sp), color = c.mutedForeground, maxLines = 1)
        }
        if (locked > 0.01f) Box(
            Modifier.align(Alignment.Center).graphicsLayer { compositingStrategy = CompositingStrategy.ModulateAlpha; alpha = locked.coerceIn(0f, 1f); translationY = (1f - locked) * 18.dp.toPx(); val z = 0.4f + 0.6f * locked; scaleX = z; scaleY = z }
                .semantics { contentDescription = t("thread.voice.cancel"); role = Role.Button }.press(scaleTo = 0.94f, haptic = true) { if (s.phase == RecPhase.Locked) onCancel() }.padding(horizontal = 18.dp, vertical = 9.dp),
        ) { Txt(t("common.cancel"), P.type.body.copy(fontSize = 17.sp), color = c.foreground, weight = FontWeight.Medium, maxLines = 1) }
    }
}

/**
 * What was recorded, paused, in the message box: it can be heard, its ends drawn in to cut it, and a finger along it goes to a moment.
 * One capsule holds all of it: `behind` draws the sound or the frames in it, and play, with how long it is, sits in its middle.
 */
@Composable
internal fun TakeReview(s: RecordState, totalMs: Long, playing: Boolean, at: Float, onPlay: () -> Unit, onSeek: (Float) -> Unit, onCut: () -> Unit, modifier: Modifier = Modifier, behind: DrawScope.(from: Float, to: Float, at: Float) -> Unit) {
    val c = P.colors
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    val least = (1000f / max(1000L, totalMs)).coerceAtMost(1f)
    androidx.compose.foundation.layout.BoxWithConstraints(modifier.fillMaxWidth().height(40.dp).padding(end = 5.dp, top = 2.dp, bottom = 2.dp)) {
        val wide = maxWidth
        Canvas(
            Modifier.fillMaxWidth().height(36.dp)
                .semantics { contentDescription = t("thread.voice.trim") }
                .pointerInput(rtl, least) {
                    awaitEachGesture {
                        val d = awaitFirstDown()
                        d.consume()
                        val grip = 14.dp.toPx()
                        val room = size.width - 2 * grip
                        fun along(x: Float) = ((x - grip) / room).coerceIn(0f, 1f).let { if (rtl) 1f - it else it }
                        val x0 = along(d.position.x)
                        val near = 22.dp.toPx() / room
                        // The nearer end when a finger is on it; else the moment under the finger.
                        val which = when { abs(x0 - s.from) < near && abs(x0 - s.from) <= abs(x0 - s.to) -> 0; abs(x0 - s.to) < near -> 1; else -> 2 }
                        val off = when (which) { 0 -> s.from - x0; 1 -> s.to - x0; else -> 0f }
                        fun move(x: Float) = when (which) {
                            0 -> s.from = (along(x) + off).coerceIn(0f, max(0f, s.to - least))
                            1 -> s.to = (along(x) + off).coerceIn(minOf(1f, s.from + least), 1f)
                            else -> onSeek(along(x).coerceIn(s.from, s.to))
                        }
                        move(d.position.x)
                        while (true) {
                            val e = awaitPointerEvent().changes.firstOrNull { it.id == d.id } ?: break
                            e.consume()
                            if (!e.pressed) break
                            move(e.position.x)
                        }
                        if (which != 2) onCut()
                    }
                }
                .graphicsLayer { if (rtl) scaleX = -1f },
        ) {
            val grip = 14.dp.toPx()
            val room = size.width - 2 * grip
            val round = CornerRadius(18.dp.toPx())
            behind(s.from, s.to, at)
            val a = s.from * room; val b = grip * 2 + s.to * room
            // The frame and its two grips, of the key's metal.
            val line = 2.dp.toPx()
            drawRoundRect(c.metalMid, Offset(a + line / 2, line / 2), Size(b - a - line, size.height - line), round, style = Stroke(line))
            for (x in floatArrayOf(a, b - grip)) {
                val p = Path().apply {
                    val r = 18.dp.toPx()
                    addRoundRect(if (x == a) androidx.compose.ui.geometry.RoundRect(x, 0f, x + grip, size.height, CornerRadius(r), CornerRadius.Zero, CornerRadius.Zero, CornerRadius(r)) else androidx.compose.ui.geometry.RoundRect(x, 0f, x + grip, size.height, CornerRadius.Zero, CornerRadius(r), CornerRadius(r), CornerRadius.Zero))
                }
                drawPath(p, c.metalMid)
                drawRoundRect(c.metalText.copy(alpha = 0.85f), Offset(x + grip / 2 - 1.dp.toPx(), size.height / 2 - 6.dp.toPx()), Size(2.dp.toPx(), 12.dp.toPx()), CornerRadius(1.dp.toPx()))
            }
            if (playing || at > s.from) drawRoundRect(c.metalText, Offset(grip + at.coerceIn(s.from, s.to) * room - 1.dp.toPx(), 4.dp.toPx()), Size(2.dp.toPx(), size.height - 8.dp.toPx()), CornerRadius(1.dp.toPx()))
        }
        val span = (wide - 28.dp) * (s.to - s.from)
        val ms = if (playing) ((at - s.from).coerceAtLeast(0f) * totalMs).toLong() else ((s.to - s.from) * totalMs).toLong()
        // Play, in the middle of what is kept; with no room for the time it is only the sign.
        if (span > 34.dp) {
            val full = span > 78.dp
            val w by animateDpAsState(if (full) 66.dp else 30.dp, Motion.springOf(0.28f), label = "playPill")
            Row(
                Modifier.align(Alignment.CenterStart).offset(x = 14.dp + (wide - 28.dp) * ((s.from + s.to) / 2f) - w / 2).width(w).height(24.dp).clip(CircleShape)
                    .background(c.metalText.copy(alpha = 0.2f).compositeOver(c.metalMid))
                    .semantics { contentDescription = t(if (playing) "thread.voice.pause" else "thread.voice.play"); role = Role.Button }.press(scaleTo = 0.92f, onClick = onPlay),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = androidx.compose.foundation.layout.Arrangement.Center,
            ) {
                AnimatedContent(playing, transitionSpec = { (fadeIn(tween(120)) + scaleIn(tween(160), 0.5f)) togetherWith (fadeOut(tween(90)) + scaleOut(tween(120), 0.5f)) }, label = "play") { p -> Icon(if (p) PauseMark else PlayMark, c.metalText, size = 12.dp, filled = true) }
                if (full) { Spacer(Modifier.width(5.dp)); Txt("%d:%02d".format(ms / 60000, (ms / 1000) % 60), P.type.footnote.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), color = c.metalText, weight = FontWeight.SemiBold, maxLines = 1) }
            }
        }
    }
}

/** A voice paused: its bars, those outside the cut fainter. */
@Composable
internal fun VoiceReview(s: RecordState, take: VoiceTake, modifier: Modifier = Modifier) {
    val c = P.colors
    val total by take.elapsedMs.collectAsState()
    val id = "take:" + s.chatId
    val now by VoicePlayer.nowFor(id)
    val bars = remember(total) { app.parley.android.data.waveOf(take.levels, 72).map { it.toFloat() } }
    val file = remember(total) { arrayOfNulls<java.io.File>(1) }
    androidx.compose.runtime.DisposableEffect(total) { onDispose { if (VoicePlayer.now.value?.id == id) VoicePlayer.stop(); file[0]?.delete() } }
    fun at(k: Float) = (k * total).toLong()
    fun play() { val f = file[0] ?: take.listen()?.also { file[0] = it } ?: return; VoicePlayer.listen(id, f, total, at(s.from), if (s.to > 0.999f) Long.MAX_VALUE else at(s.to)) }
    val mine = now?.id == id
    TakeReview(
        s, total, mine && now?.playing == true, if (mine) now!!.progress else s.from, ::play,
        onSeek = { k -> if (!mine) play(); VoicePlayer.seek(id, k) }, onCut = { VoicePlayer.bounds(id, at(s.from), if (s.to > 0.999f) Long.MAX_VALUE else at(s.to)) }, modifier,
    ) { from, to, at ->
        val grip = 14.dp.toPx()
        val room = size.width - 2 * grip
        val all = CornerRadius(18.dp.toPx())
        drawRoundRect(c.foreground.copy(alpha = 0.07f), cornerRadius = all)
        drawRoundRect(c.metalMid, Offset(from * room, 0f), Size((to - from) * room + 2 * grip, size.height), all)
        val step = 4.dp.toPx(); val w = 2.dp.toPx()
        val n = ((room - 4.dp.toPx()) / step).toInt()
        for (i in 0 until n) {
            val k = (i + 0.5f) / n
            val v = bars[(k * bars.size).toInt().coerceIn(0, bars.lastIndex)]
            val h = max(w, v * 18.dp.toPx())
            val ink = if (k !in from..to) c.foreground.copy(alpha = 0.3f) else c.metalText.copy(alpha = if (k <= at) 1f else 0.5f)
            drawRoundRect(ink, Offset(grip + 2.dp.toPx() + i * step, (size.height - h) / 2), Size(w, h), CornerRadius(w / 2))
        }
    }
}
