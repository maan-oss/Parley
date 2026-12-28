package app.parley.android.ui.components

import androidx.compose.foundation.layout.height
import androidx.compose.animation.animateContentSize
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.layout
import androidx.compose.ui.zIndex
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlin.math.roundToInt

// Whether someone is there, as a dot on their picture (globals.css .presence-dot): green online, amber for Focus, orange for Do Not
// Disturb. And choosing your own, on your own picture in Settings (mode-picker.tsx).

/** The statuses there are: Online, Focus and Do Not Disturb. */
private val MODES = listOf("", "focus", "dnd")

private fun modeColour(mode: String) = when (mode) { "focus" -> Color(0xFFEAB308); "dnd" -> Color(0xFFF0700F); else -> Color(0xFF1FC75A) }

private val BELL by lazy { PathParser().parsePathString("M12 2.6a6.4 6.4 0 0 0-6.4 6.4c0 4.6-1.5 6.3-2.6 7.6-.6.7-.1 1.8.8 1.8h16.4c.9 0 1.4-1.1.8-1.8-1.1-1.3-2.6-3-2.6-7.6A6.4 6.4 0 0 0 12 2.6ZM9.6 20.2a2.5 2.5 0 0 0 4.8 0Z").toPath() }
private val SAY by lazy { PathParser().parsePathString("M12 3.4c-5.2 0-9.3 3.4-9.3 7.7 0 2.5 1.4 4.7 3.6 6.1l-.7 2.9c-.1.5.4.9.8.7l3.6-1.8c.6.1 1.3.2 2 .2 5.2 0 9.3-3.5 9.3-7.9S17.2 3.4 12 3.4Z").toPath() }

/** ui.tsx ModeGlyph: rings for Focus, a crossed bell for Do Not Disturb, a speech bubble for Online. */
@Composable
internal fun ModeGlyph(mode: String, size: Dp) {
    Canvas(Modifier.size(size)) {
        val k = this.size.width / 24f
        drawContext.transform.scale(k, k, Offset.Zero)
        when (mode) {
            "focus" -> {
                drawCircle(Color.White, 9.2f, Offset(12f, 12f), style = Stroke(2.4f))
                drawCircle(Color.White, 4.9f, Offset(12f, 12f), style = Stroke(2.4f))
                drawCircle(Color.White, 1.4f, Offset(12f, 12f))
            }
            "dnd" -> {
                drawPath(BELL, Color.White)
                drawLine(modeColour("dnd"), Offset(3.4f, 3.2f), Offset(20.6f, 20.8f), 5f, StrokeCap.Round)
                drawLine(Color.White, Offset(3.4f, 3.2f), Offset(20.6f, 20.8f), 2.4f, StrokeCap.Round)
            }
            else -> drawPath(SAY, Color.White)
        }
    }
}

/** The dot at a picture's top corner, ringed in the page's colour; a status with a picture big enough carries its glyph. */
@Composable
internal fun BoxScope.PresenceDot(mode: String, of: Dp) {
    val dot = maxOf(11f, (of.value * 0.29f).roundToInt().toFloat()).dp
    val pop = remember(mode) { Animatable(if (true) 0.2f else 1f) }
    val still = LocalReduceMotion.current
    LaunchedEffect(mode) { if (still) pop.snapTo(1f) else pop.animateTo(1f, Motion.springOf(0.3f, 0.3f)) }
    Box(
        Modifier.align(Alignment.TopEnd).offset(x = 3.dp, y = (-3).dp)
            .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; scaleX = pop.value; scaleY = pop.value; alpha = ((pop.value - 0.2f) / 0.5f).coerceIn(0f, 1f) }
            .background(P.colors.background, CircleShape).padding(2.dp)
            .size(dot).background(modeColour(mode), CircleShape),
        contentAlignment = Alignment.Center,
    ) { if (mode.isNotEmpty() && of >= 36.dp) ModeGlyph(mode, maxOf(9f, (of.value * 0.18f).roundToInt().toFloat()).dp) }
}

/** Whether the status picker is open, and where its tray is on the screen: a touch anywhere else on the page folds it. */
internal object ModeTray {
    var open by mutableStateOf(false)
    var at = androidx.compose.ui.geometry.Rect.Zero
}

/**
 * Your status, on your own photo: the dot at its corner opens into a small tray of the three there are, growing out of the dot;
 * picking one, the tray folds back into it. A finger held on the dot can slide along them and let go on the one it wants. The name
 * of the one under the finger stands over the tray, its letters turning into the next one's. `grown` hears how far open it is.
 */
@Composable
internal fun BoxScope.ModePicker(size: Dp, grown: (Float) -> Unit = {}) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val settings by repo.settings.collectAsState()
    val now = settings.optString("mode").takeIf { it in MODES } ?: ""
    // The one just picked, shown at once (what's saved follows a moment later).
    var picked by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(now) { picked = null }
    val shown = picked ?: now
    val current by rememberUpdatedState(shown)
    val open = ModeTray.open
    var over by remember { mutableIntStateOf(0) }
    val feel = LocalHapticFeedback.current
    val density = LocalDensity.current
    val still = LocalReduceMotion.current
    val key = 34.dp
    val step = 39.dp
    val pad = 4.dp
    val dot = (size.value * 0.23f).roundToInt().dp
    val names = listOf(t("settings.mode.online"), t("settings.mode.focus"), t("settings.mode.dnd"))
    fun pick(i: Int) {
        ModeTray.open = false
        over = i
        val m = MODES[i]
        if (m == current) return
        picked = m
        feel.performHapticFeedback(HapticFeedbackType.TextHandleMove)
        repo.changeSettings(org.json.JSONObject().put("mode", m))
        if (m.isNotEmpty()) Toasts.show(t(if (m == "focus") "settings.mode.focusHint" else "settings.mode.dndHint"))
    }
    androidx.compose.runtime.DisposableEffect(Unit) { onDispose { ModeTray.open = false } }
    val stepPx = with(density) { step.toPx() }
    val out = remember { Animatable(0f) }
    LaunchedEffect(open) { if (still) out.snapTo(if (open) 1f else 0f) else out.animateTo(if (open) 1f else 0f, if (open) Motion.springOf(0.36f, 0.18f) else Motion.springOf(0.3f)) }
    LaunchedEffect(Unit) { androidx.compose.runtime.snapshotFlow { out.value }.collect { grown(it) } }
    // The photo's edge at half past one; open, the tray hangs a little lower on its shoulder, clear of the page's keys.
    val edge = size * 0.854f
    val top = size * 0.146f
    fun ink(m: String) = modeColour(m)
    Box(
        Modifier.align(Alignment.TopStart).offset(x = edge - 24.dp, y = top - 24.dp).size(48.dp)
            .graphicsLayer { translationY = 13.dp.toPx() * out.value }
            .pointerInput(Unit) {
                awaitEachGesture {
                    val down = awaitFirstDown()
                    down.consume()
                    val was = ModeTray.open
                    var moved = false
                    fun at(x: Float) = ((x - 24.dp.toPx()) / stepPx).roundToInt().coerceIn(0, 2)
                    while (true) {
                        val ev = awaitPointerEvent()
                        val ch = ev.changes.firstOrNull { it.id == down.id } ?: break
                        if (!ch.pressed) {
                            ch.consume()
                            if (moved) pick(over) else if (!was) { feel.performHapticFeedback(HapticFeedbackType.TextHandleMove); over = MODES.indexOf(current); ModeTray.open = true } else pick(0)
                            break
                        }
                        if (!moved && kotlin.math.abs(ch.position.x - down.position.x) > 8.dp.toPx()) { moved = true; ModeTray.open = true }
                        if (moved) { ch.consume(); val i = at(ch.position.x); if (i != over) { feel.performHapticFeedback(HapticFeedbackType.TextHandleMove); over = i } }
                    }
                }
            },
    ) {
        // The tray, grown out of the dot: a white pill the keys sit in. Folded, it is the ring round the dot.
        val trayFace = if (c.pure) Color(0xFF242424) else if (c.dark) Color(0xFF2B2925) else Color.White
        Box(
            Modifier.align(Alignment.Center).wrapContentSize(Alignment.CenterStart, unbounded = true)
                .layout { m, _ ->
                    val o = out.value.coerceAtLeast(0f)
                    val h = androidx.compose.ui.util.lerp(dot.toPx() + 5.dp.toPx(), (key + pad * 2).toPx(), o)
                    val w = h + stepPx * 2 * o
                    val p = m.measure(androidx.compose.ui.unit.Constraints.fixed(w.roundToInt(), h.roundToInt()))
                    // Its left end stays round the dot's middle.
                    layout(0, 0) { p.place((-h / 2).roundToInt(), (-h / 2).roundToInt()) }
                }
                .onGloballyPositioned { ModeTray.at = it.boundsInWindow() }
                .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; shape = CircleShape; shadowElevation = 7.dp.toPx() * out.value.coerceIn(0f, 1f); ambientShadowColor = Color.Black.copy(alpha = 0.5f); spotShadowColor = Color.Black.copy(alpha = 0.5f) }
                .drawBehind { drawRoundRect(androidx.compose.ui.graphics.lerp(c.background, trayFace, out.value.coerceIn(0f, 1f)), cornerRadius = androidx.compose.ui.geometry.CornerRadius(this.size.height / 2)) },
        )
        MODES.forEachIndexed { i, m ->
            val on = m == shown
            val lift by animateFloatAsState(if (open && over == i) 1.1f else 1f, Motion.springOf(0.24f, 0.3f), label = "over")
            Box(
                Modifier.align(Alignment.Center).zIndex(if (on) 2f else 1f).offset { androidx.compose.ui.unit.IntOffset((i * stepPx * out.value).roundToInt(), 0) }
                    .wrapContentSize(unbounded = true).size(key)
                    .graphicsLayer {
                        val o = out.value
                        val s = (dot / key) + (1f - dot / key) * o
                        scaleX = s * lift; scaleY = s * lift
                        alpha = if (on) 1f else ((o - 0.08f) / 0.4f).coerceIn(0f, 1f)
                    }
                    .then(if (open) Modifier.pointerInput(m) {
                        awaitEachGesture {
                            awaitFirstDown().consume()
                            over = i
                            // The finger may slide to another before it lets go.
                            while (true) {
                                val e = awaitPointerEvent()
                                val ch = e.changes.first()
                                e.changes.forEach { it.consume() }
                                if (!ch.pressed) break
                                val j = (i + ((ch.position.x - 17.dp.toPx()) / stepPx).roundToInt()).coerceIn(0, 2)
                                if (j != over) { feel.performHapticFeedback(HapticFeedbackType.TextHandleMove); over = j }
                            }
                            pick(over)
                        }
                    } else Modifier)
                    .then(if (open || on) Modifier.semantics { contentDescription = names[i]; role = Role.RadioButton; selected = on; onClick { if (ModeTray.open) pick(i) else { over = i; ModeTray.open = true }; true } } else Modifier)
                    .background(ink(m), CircleShape),
                contentAlignment = Alignment.Center,
            ) { Box(Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (m.isNotEmpty()) 1f else ((out.value - 0.3f) / 0.5f).coerceIn(0f, 1f) }) { ModeGlyph(m, 18.dp) } }
        }
        // The name of the one under the finger, over its own key, in a pill of its own that slides and widens with the words.
        val said by animateFloatAsState(if (open) 1f else 0f, if (open) Motion.springOf(0.3f, 0.2f) else tween(120), label = "modeName")
        val under by animateFloatAsState(over.toFloat(), Motion.springOf(0.3f, 0.12f), label = "modeAt")
        if (said > 0.01f) Box(
            Modifier.align(Alignment.Center).zIndex(3f).offset { androidx.compose.ui.unit.IntOffset((stepPx * under).roundToInt(), -((key / 2 + pad + 5.dp + 13.dp).roundToPx())) }.wrapContentSize(unbounded = true)
                .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = said.coerceIn(0f, 1f); val s = 0.8f + 0.2f * said; scaleX = s; scaleY = s; transformOrigin = TransformOrigin(0.5f, 1f); shape = CircleShape; shadowElevation = 5.dp.toPx(); ambientShadowColor = Color.Black.copy(alpha = 0.4f); spotShadowColor = Color.Black.copy(alpha = 0.4f) }
                .background(trayFace, CircleShape).height(26.dp).padding(horizontal = 11.dp),
            contentAlignment = Alignment.Center,
        ) { TurningWords(names[over]) }
    }
}

/** Words that turn into the next ones letter by letter: each comes out of a blur, a moment after the one before it. */
@Composable
private fun TurningWords(words: String) {
    val style = P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp)
    val ink = P.colors.foreground
    val still = LocalReduceMotion.current
    val at = remember(words) { Animatable(if (still) 1f else 0f) }
    LaunchedEffect(words) { at.animateTo(1f, tween(180 + words.length * 16, easing = androidx.compose.animation.core.LinearEasing)) }
    val soft = android.os.Build.VERSION.SDK_INT >= 31
    // Scripts whose letters join (Arabic, Hindi) are turned as whole words.
    val parts = remember(words) { if (words.all { it.code < 0x500 }) words.map { it.toString() } else listOf(words) }
    androidx.compose.foundation.layout.Row(Modifier.animateContentSize(Motion.springOf(0.28f, 0f)).semantics(mergeDescendants = true) {}) {
        parts.forEachIndexed { i, ch ->
            Txt(ch, style, color = ink, weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.graphicsLayer {
                val span = 0.45f
                val p = ((at.value - (1f - span) * i / parts.size) / span).coerceIn(0f, 1f)
                alpha = p
                translationY = (1f - p) * 3.dp.toPx()
                renderEffect = if (soft && p < 0.98f) androidx.compose.ui.graphics.BlurEffect((1f - p) * 4.dp.toPx() + 0.1f, (1f - p) * 4.dp.toPx() + 0.1f, androidx.compose.ui.graphics.TileMode.Decal) else null
            })
        }
    }
}
