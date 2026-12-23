package app.parley.android.ui.components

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
            .graphicsLayer { scaleX = pop.value; scaleY = pop.value; alpha = ((pop.value - 0.2f) / 0.5f).coerceIn(0f, 1f) }
            .background(P.colors.background, CircleShape).padding(2.dp)
            .size(dot).background(modeColour(mode), CircleShape),
        contentAlignment = Alignment.Center,
    ) { if (mode.isNotEmpty() && of >= 36.dp) ModeGlyph(mode, maxOf(9f, (of.value * 0.18f).roundToInt().toFloat()).dp) }
}

/**
 * Your status, on your own photo: the dot at its corner opens into the three there are, side by side; picking one, they fold back
 * into it. A finger held on the dot can slide along them and let go on the one it wants.
 */
@Composable
internal fun BoxScope.ModePicker(size: Dp) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val settings by repo.settings.collectAsState()
    val now = settings.optString("mode").takeIf { it in MODES } ?: ""
    val current by rememberUpdatedState(now)
    var open by remember { mutableStateOf(false) }
    var over by remember { mutableIntStateOf(0) }
    val feel = LocalHapticFeedback.current
    val density = LocalDensity.current
    val key = 34.dp
    val step = 40.dp
    val dot = (size.value * 0.24f).roundToInt().dp
    val names = listOf(t("settings.mode.online"), t("settings.mode.focus"), t("settings.mode.dnd"))
    fun pick(i: Int) {
        open = false
        val m = MODES[i]
        if (m == current) return
        feel.performHapticFeedback(HapticFeedbackType.TextHandleMove)
        repo.changeSettings(org.json.JSONObject().put("mode", m))
        if (m.isNotEmpty()) Toasts.show(t(if (m == "focus") "settings.mode.focusHint" else "settings.mode.dndHint"))
    }
    // Left open, it folds by itself.
    LaunchedEffect(open, over) { if (open) { kotlinx.coroutines.delay(6000); open = false } }
    val stepPx = with(density) { step.toPx() }
    // The photo's edge at half past one.
    val edge = size * 0.854f
    val top = size * 0.146f
    Box(
        Modifier.align(Alignment.TopStart).offset(x = edge - 24.dp, y = top - 24.dp).size(48.dp)
            .pointerInput(Unit) {
                awaitEachGesture {
                    val down = awaitFirstDown()
                    down.consume()
                    val was = open
                    var moved = false
                    fun at(x: Float) = ((x - 24.dp.toPx()) / stepPx).roundToInt().coerceIn(0, 2)
                    while (true) {
                        val ev = awaitPointerEvent()
                        val ch = ev.changes.firstOrNull { it.id == down.id } ?: break
                        if (!ch.pressed) {
                            ch.consume()
                            if (moved) pick(over) else if (!was) { feel.performHapticFeedback(HapticFeedbackType.TextHandleMove); over = MODES.indexOf(current); open = true } else pick(MODES.indexOf(current))
                            break
                        }
                        if (!moved && kotlin.math.abs(ch.position.x - down.position.x) > 8.dp.toPx()) { moved = true; open = true }
                        if (moved) { ch.consume(); val i = at(ch.position.x); if (i != over) { feel.performHapticFeedback(HapticFeedbackType.TextHandleMove); over = i } }
                    }
                }
            },
    ) {
        MODES.forEachIndexed { i, m ->
            val on = m == now
            val out by animateFloatAsState(if (open) 1f else 0f, if (open) Motion.springOf(0.34f + i * 0.03f, 0.2f) else Motion.springOf(0.28f), label = "mode")
            val lift by animateFloatAsState(if (open && over == i) 1.1f else 1f, Motion.springOf(0.24f, 0.3f), label = "over")
            if (on || out > 0.01f) Box(
                Modifier.align(Alignment.Center).offset { androidx.compose.ui.unit.IntOffset((i * stepPx * out).roundToInt(), 0) }
                    .wrapContentSize(unbounded = true).size(key)
                    .graphicsLayer {
                        val s = (dot / key) + (1f - dot / key) * out
                        scaleX = s * lift; scaleY = s * lift
                        alpha = if (on) 1f else out.coerceIn(0f, 1f)
                    }
                    .then(if (open) Modifier.pointerInput(m) { awaitEachGesture { awaitFirstDown().consume(); while (true) { val e = awaitPointerEvent(); e.changes.forEach { it.consume() }; if (e.changes.none { it.pressed }) break }; pick(i) } } else Modifier)
                    .semantics { contentDescription = names[i]; role = Role.RadioButton; selected = on; onClick { if (open) pick(i) else { over = i; open = true }; true } }
                    .background(c.background, CircleShape).padding(3.dp).background(modeColour(m), CircleShape),
                contentAlignment = Alignment.Center,
            ) { Box(Modifier.graphicsLayer { alpha = if (m.isNotEmpty()) 1f else out }) { ModeGlyph(m, 18.dp) } }
        }
        // The name of the one under the finger, over them.
        val said by animateFloatAsState(if (open) 1f else 0f, if (open) Motion.springOf(0.3f, 0.2f) else tween(160), label = "modeName")
        if (said > 0.01f) Box(
            Modifier.align(Alignment.Center).offset(x = step, y = (-40).dp).wrapContentSize(unbounded = true)
                .graphicsLayer { alpha = said.coerceIn(0f, 1f); val s = 0.8f + 0.2f * said; scaleX = s; scaleY = s; transformOrigin = TransformOrigin(0.5f, 1f) }
                .crisp(c, CircleShape).padding(horizontal = 12.dp, vertical = 4.dp),
        ) { Txt(names[over], P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), weight = FontWeight.SemiBold, maxLines = 1) }
    }
}
