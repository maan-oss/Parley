package app.parley.android.ui.components

import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.ClipOp
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.layer.drawLayer
import androidx.compose.ui.graphics.rememberGraphicsLayer
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.setProgress
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.dp
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import kotlin.math.abs
import kotlin.math.hypot
import kotlin.math.max

private class PadMotion {
    val lift = LensLift(true)
    val flex = LensFlex()
    val x = GlassSpring()
    val y = GlassSpring()
    var held = false
    var ready = false
    var still = false
    var wide = 1f
    var solid = false
    var knob = 28f

    fun aim(px: Float, py: Float) {
        if (!ready || still) { x.set(px); y.set(py); ready = true }
        else {
            // Under the finger it keeps close; moved from outside it glides to its place.
            val r = if (held) (if (solid) 0.05f else 0.14f) else 0.36f
            if (x.target != px) x.to(px, r, 1f)
            if (y.target != py) y.to(py, r, 1f)
        }
    }

    fun step(dt: Float): Boolean {
        val a = x.step(dt)
        val b = y.step(dt)
        lift.step(dt)
        if (!lift.raised && !lift.moving) flex.reset() else flex.step(dt, x.value * wide, knob * 1.55f, knob * 1.55f)
        return a || b || lift.moving || flex.moving
    }
}

private val PAD_SHADOW = Shadow(radius = 6.dp, spread = (-1).dp, color = Color.Black.copy(alpha = 0.42f), offset = DpOffset(0.dp, 2.dp))

/**
 * A colour's square, a hue bar, a bar of anything drawn by [track]: its knob, ringed in white and filled with [colour], lifts into
 * the same clear lens as a slider's under a finger and bends what is under it. [x] and [y] run 0 to 1 from the top left; without a
 * [y] it only slides along. The knob's middle keeps half a knob in from every edge, so it always shows whole.
 */
@Composable
fun GlassPad(
    x: Float,
    y: Float?,
    colour: Color,
    onChange: (Float, Float) -> Unit,
    modifier: Modifier = Modifier,
    knob: Dp = 28.dp,
    label: String? = null,
    enabled: Boolean = true,
    under: (DrawScope.() -> Unit)? = null,
    onHold: (Boolean) -> Unit = {},
    onDone: () -> Unit = {},
    /** The knob keeps its colour under a finger and only grows, right where the finger is: for a square, where the colour it is on is the thing to see. */
    solid: Boolean = false,
    track: DrawScope.() -> Unit,
) {
    val dark = P.colors.dark
    val scope = rememberCoroutineScope()
    val m = remember { PadMotion() }
    m.still = LocalReduceMotion.current
    m.solid = solid
    val clock = remember { Clock(scope) { m.step(it) } }
    val send by rememberUpdatedState(onChange)
    val hold by rememberUpdatedState(onHold)
    val done by rememberUpdatedState(onDone)
    val drawTrack by rememberUpdatedState(track)
    val fx = x.coerceIn(0f, 1f)
    val fy = (y ?: 0.5f).coerceIn(0f, 1f)
    val flat = y == null
    if (!m.ready) m.aim(fx, fy)
    LaunchedEffect(fx, fy) { m.aim(fx, fy); clock.wake() }
    val painter = remember { if (lensAble) LensPainter() else null }
    val ground = rememberGraphicsLayer()
    val seen = rememberGraphicsLayer()
    val hole = remember { Path() }
    Box(
        modifier
            .semantics {
                if (label != null) contentDescription = label
                if (flat) {
                    progressBarRangeInfo = ProgressBarRangeInfo(fx, 0f..1f, 0)
                    setProgress { v -> if (enabled) { send(v.coerceIn(0f, 1f), 0.5f); done() }; enabled }
                }
            }
            .pointerInput(enabled, flat) {
                if (!enabled) return@pointerInput
                awaitEachGesture {
                    val down = awaitFirstDown()
                    val r = knob.toPx() / 2f
                    fun put(p: Offset) = send(((p.x - r) / max(1f, size.width - 2 * r)).coerceIn(0f, 1f), if (flat) 0.5f else ((p.y - r) / max(1f, size.height - 2 * r)).coerceIn(0f, 1f))
                    fun lift() { if (!m.held) { m.held = true; m.lift.press(); clock.wake(); hold(true) } }
                    val at = Offset(r + (size.width - 2 * r) * m.x.value, if (flat) size.height / 2f else r + (size.height - 2 * r) * m.y.value)
                    val onKnob = hypot(at.x - down.position.x, at.y - down.position.y) <= r + 8.dp.toPx()
                    // A square, or the knob itself, is taken at once; a bar waits to see that it isn't the page being scrolled.
                    if (onKnob || !flat) { lift(); down.consume(); if (!onKnob) put(down.position) }
                    val grab = if (onKnob) down.position - at else Offset.Zero
                    var moved = false
                    while (true) {
                        val e = awaitPointerEvent()
                        val ch = e.changes.firstOrNull { it.id == down.id } ?: break
                        if (!ch.pressed) { if (!m.held && !ch.isConsumed) { lift(); put(ch.position); moved = true }; ch.consume(); break }
                        if (ch.isConsumed && !m.held) break
                        if (!m.held) {
                            val dx = abs(ch.position.x - down.position.x)
                            val dy = abs(ch.position.y - down.position.y)
                            if (max(dx, dy) < viewConfiguration.touchSlop * 0.5f) continue
                            if (dy > dx) break
                            lift()
                        }
                        ch.consume()
                        if (ch.position != ch.previousPosition || !onKnob) { put(ch.position - grab); moved = true }
                    }
                    if (m.held) {
                        m.held = false
                        m.lift.release(); clock.wake()
                        hold(false)
                        if (moved || !onKnob) done()
                    }
                }
            }
            .graphicsLayer { clip = false }
            .drawBehind {
                clock.tick
                val r = knob.toPx() / 2f
                m.knob = knob.value
                m.wide = (size.width - 2 * r) / density
                val lift = m.lift.progress
                val mid = Offset(r + (size.width - 2 * r) * m.x.value, if (flat) size.height / 2f else r + (size.height - 2 * r) * m.y.value)
                if (solid) {
                    drawTrack()
                    knobAt(mid, r * (1f + 0.5f * m.lift.expansion), colour, 1f, under)
                    return@drawBehind
                }
                if (lift <= 0.001f) {
                    drawTrack()
                    knobAt(mid, r, colour, 1f, under)
                    return@drawBehind
                }
                val e = m.lift.expansion
                val w = 2 * r * (1f + 0.55f * e) * m.flex.sx
                val h = 2 * r * (1f + 0.55f * e) * m.flex.sy
                val cx = mid.x + m.flex.offset * density
                val lens = Rect(cx - w / 2f, mid.y - h / 2f, cx + w / 2f, mid.y + h / 2f)
                if (painter == null || !lensAble) { drawTrack(); plainLens(lens, lift, dark) }
                else {
                    // On a density of its own: recorded on this scope's, asking for the density inside asked itself for ever.
                    ground.record(androidx.compose.ui.unit.Density(density, fontScale), layoutDirection, androidx.compose.ui.unit.IntSize(size.width.toInt(), size.height.toInt())) { drawTrack() }
                    // Once the lens is clear, the bar under it is seen only through it.
                    if (lift > 0.25f) {
                        hole.reset(); hole.addRoundRect(RoundRect(lens, CornerRadius(minOf(w, h) / 2f)))
                        clipPath(hole, ClipOp.Difference) { drawLayer(ground) }
                    } else drawLayer(ground)
                    with(painter) {
                        bent(ground, seen, lens, dark, lift, e, 1.18f, true)
                        shell(lens, dark, lift, 0.08f)
                    }
                    // Over a field of colour there is little to bend that shows: the lens's edge carries it, brighter.
                    val t = 1.25.dp.toPx()
                    drawRoundRect(
                        androidx.compose.ui.graphics.Brush.verticalGradient(0f to Color.White.copy(alpha = 0.85f), 0.5f to Color.White.copy(alpha = 0.5f), 1f to Color.White.copy(alpha = 0.75f), startY = lens.top, endY = lens.bottom),
                        Offset(lens.left + t / 2f, lens.top + t / 2f), Size(w - t, h - t), CornerRadius(minOf(w, h) / 2f), alpha = lift, style = androidx.compose.ui.graphics.drawscope.Stroke(t),
                    )
                }
                if (lift < 0.999f) knobAt(lens.center, minOf(w, h) / 2f, colour, 1f - lift, under)
            },
    )
}

/** The knob at rest: a white ring round the colour, on a tight shadow. */
private fun DrawScope.knobAt(mid: Offset, r: Float, colour: Color, alpha: Float, under: (DrawScope.() -> Unit)?) {
    if (alpha > 0.5f) translate(mid.x - r, mid.y - r) {
        val was = drawContext.size
        drawContext.size = Size(2 * r, 2 * r)
        drawSoftShadow(CircleShape, if (alpha >= 1f) PAD_SHADOW else Shadow(radius = 6.dp, spread = (-1).dp, color = Color.Black.copy(alpha = 0.42f * (alpha - 0.5f) * 2f), offset = DpOffset(0.dp, 2.dp)))
        drawContext.size = was
    }
    drawCircle(Color.White, r, mid, alpha = alpha)
    val inner = r - 3.dp.toPx()
    if (under != null) {
        val p = Path().apply { addOval(Rect(mid, inner)) }
        clipPath(p) { translate(mid.x - inner, mid.y - inner) { under() } }
    }
    drawCircle(colour, inner, mid, alpha = alpha * colour.alpha)
}
