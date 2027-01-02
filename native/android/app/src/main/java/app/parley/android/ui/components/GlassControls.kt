package app.parley.android.ui.components

import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.ClipOp
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.layer.drawLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.rememberGraphicsLayer
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.ProgressBarRangeInfo
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.disabled
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.progressBarRangeInfo
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.setProgress
import androidx.compose.ui.semantics.toggleableState
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.round

// The controls whose selection lifts into a lens: the switch, the slider, a row of choices and the tab bar, and the dots of a
// page control. Sizes, springs and thresholds from @moerat/liquid-glass (MIT): motion/switch.ts, slider.ts, lens.ts,
// constants.ts, react/page-control.tsx. Everything is in dp and stepped by the frame's own time.

/** Runs a control's springs while any of them moves, and redraws what reads [tick]. */
internal class Clock(private val scope: CoroutineScope, private val step: (Float) -> Boolean) {
    var tick by mutableIntStateOf(0)
        private set
    // (A frame that took long, as the first of a menu does while its card is laid out, moves things on by two frames at most: more
    // and a quick movement was over before any of it had been seen.)
    private var run: Job? = null
    fun wake() {
        if (run?.isActive == true) return
        run = scope.launch {
            var last = -1L
            var moving = true
            while (moving) withFrameNanos { now ->
                val dt = if (last < 0) 1f / 120f else ((now - last) / 1e9f).coerceIn(0f, 0.034f)
                last = now
                moving = step(dt)
                tick++
            }
        }
    }
}

// ----- Switch -----

private class SwitchMotion(on: Boolean) {
    val travel = 63f - 37f - 4f
    var current = on
    private val position = GlassSpring(if (on) 1f else 0f)
    private val well = GlassSpring(if (on) 1f else 0f)
    val lift = LensLift(true)
    val flex = LensFlex()
    private var start = false
    private var anchor = 0f
    private var from = 0f
    var landing = on
        private set
    var moved = false
        private set
    var held = false
        private set
    var still = false

    private fun goTo(v: Float) { if (still) position.set(v) else if (position.target != v) position.to(v, 0.3f, 1f) }
    private fun preview(on: Boolean) { val t = if (on) 1f else 0f; if (still) well.set(t) else if (well.target != t) well.to(t, if (on) 0.68f else 0.4f, 1f, 0f) }

    fun set(on: Boolean, animate: Boolean) {
        if (current == on && !held) return
        current = on
        if (held) return
        // Flipped by the row it is in: it lifts, crosses and sets down, as under a finger.
        if (animate && !still) { lift.press(); lift.release() }
        goTo(if (on) 1f else 0f); preview(on)
        if (!animate) { position.set(if (on) 1f else 0f); well.set(if (on) 1f else 0f) }
    }

    fun press(x: Float) { held = true; moved = false; start = current; landing = current; anchor = x; from = x; if (!still) lift.press() }

    fun drag(x: Float, sign: Float) {
        if (!held) return
        val delta = (x - from) * sign
        if (abs(delta) > 6f) moved = true
        if ((x - anchor) * sign * (if (landing) -1f else 1f) > 25f) { landing = !landing; anchor = x; preview(landing) }
        val raw = (if (start) travel else 0f) + delta
        val edge = raw.coerceIn(0f, travel)
        goTo((edge + if (still) 0f else rubberBand(raw - edge, 12f)) / travel)
    }

    fun release(commit: Boolean): Boolean {
        val to = if (!commit) current else if (moved) landing else !current
        held = false
        current = to
        lift.release()
        goTo(if (to) 1f else 0f); preview(to)
        return to
    }

    fun step(dt: Float): Boolean {
        val a = position.step(dt)
        val b = well.step(dt)
        lift.step(dt)
        if (!lift.raised && !lift.moving) flex.reset() else flex.step(dt, offset, 37f * (if (lift.raised) 58f / 37f else 1f), 24f * (if (lift.raised) 115f / 72f else 1f))
        return a || b || lift.moving || flex.moving
    }

    val offset get() = position.value * travel
    val filled get() = well.value.coerceIn(0f, 1f)
}

/**
 * The switch: 63 by 28, its knob 37 by 24. Under a finger the knob lifts into a drop of clear glass through which the track is
 * seen bent, follows the finger, and lands where it is let go; a tap carries it across. `onChange` null: it only shows `on`, and
 * plays the same crossing when that changes (a row that flips it).
 */
@Composable
fun GlassSwitch(on: Boolean, onChange: ((Boolean) -> Unit)? = null, modifier: Modifier = Modifier, enabled: Boolean = true, label: String? = null, ground: Color = Color.Unspecified) {
    val c = P.colors
    val scope = rememberCoroutineScope()
    val m = remember { SwitchMotion(on) }
    m.still = LocalReduceMotion.current
    val clock = remember { Clock(scope) { m.step(it) } }
    val act by rememberUpdatedState(onChange)
    val now by rememberUpdatedState(on)
    LaunchedEffect(on) { m.set(on, true); clock.wake() }
    // What it asked for was a page of its own (a PIN to choose): come back from without an answer, it is as it was.
    val front = app.parley.android.ui.nav.LocalOnTop.current
    LaunchedEffect(front) { if (front && !m.held) { m.set(now, true); clock.wake() } }
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    val painter = remember { if (lensAble) LensPainter() else null }
    val face = if (ground == Color.Unspecified) c.glassFace() else ground
    val offTrack = if (c.contrasted) lerp(face, c.foreground, 0.5f) else if (c.dark) (if (c.pure) Color(0xFF4C4C4C) else Color(0xFF524E48)).copy(alpha = 0.9f).let { lerp(it, c.foreground, 0.08f) } else lerp(face, c.foreground, 0.14f)
    val onTrack = c.metalMid
    val knobOn = if (c.dark) c.metalText else Color.White
    var hit = modifier.size(63.dp, 28.dp)
    if (onChange != null) hit = hit
        .semantics {
            role = Role.Switch
            toggleableState = androidx.compose.ui.state.ToggleableState(on)
            if (label != null) contentDescription = label
            if (!enabled) disabled()
            onClick { if (enabled) act?.invoke(!now); enabled }
        }
        .pointerInput(enabled, rtl) {
            if (!enabled) return@pointerInput
            awaitEachGesture {
                val down = awaitFirstDown()
                m.press(down.position.x / density); clock.wake()
                var ok = false
                while (true) {
                    val e = awaitPointerEvent()
                    val ch = e.changes.firstOrNull { it.id == down.id } ?: break
                    if (!ch.pressed) { ok = !ch.isConsumed; if (ok) ch.consume(); break }
                    // A list taking the finger to scroll takes it from the switch, unless the knob is already being pulled.
                    if (ch.isConsumed && !m.moved) break
                    m.drag(ch.position.x / density, if (rtl) -1f else 1f); clock.wake()
                    if (m.moved) ch.consume()
                }
                val to = m.release(ok); clock.wake()
                if (ok && to != now) act?.invoke(to)
                // A choice that isn't taken (a question asked first) leaves it where it was. One that is taken may be a moment in coming
                // back: put back and brought over again as it did, the knob swelled twice.
                scope.launch {
                    kotlinx.coroutines.withTimeoutOrNull(4000) { androidx.compose.runtime.snapshotFlow { now }.first { it == to } }
                    if (!m.held) { m.set(now, true); clock.wake() }
                }
            }
        }
    Box(hit.graphicsLayer { alpha = if (enabled) 1f else 0.5f; clip = false }.drawBehind {
        clock.tick
        val d = density
        val track = Rect(Offset.Zero, Size(63f * d, 28f * d))
        val colour = lerp(offTrack, onTrack, m.filled)
        drawRoundRect(colour, track.topLeft, track.size, CornerRadius(track.height / 2f))
        val at = (if (rtl) 63f - 37f - 2f - m.offset else 2f + m.offset)
        val lift = m.lift.progress
        val rest = Rect(Offset(at * d, 2f * d), Size(37f * d, 24f * d))
        val knobFace = lerp(Color.White, knobOn, m.filled)
        if (lift > 0.001f) {
            val e = m.lift.expansion
            val w = 37f * (1f + 21f / 37f * e) * m.flex.sx
            val h = 24f * (1f + 43f / 72f * e) * m.flex.sy
            val cx = rest.center.x + (if (rtl) -1f else 1f) * m.flex.offset * d
            val lens = Rect(cx - w * d / 2f, rest.center.y - h * d / 2f, cx + w * d / 2f, rest.center.y + h * d / 2f)
            if (painter != null && lensAble) with(painter) { knob(lens, c.dark, lift, e, track, track, colour, colour, face, true) } else plainLens(lens, lift, c.dark)
            if (lift < 0.999f) drawRoundRect(knobFace, lens.topLeft, lens.size, CornerRadius(lens.height / 2f), alpha = 1f - lift)
        } else {
            translateDraw(rest) { drawSoftShadow(CircleShape, KNOB_SHADOW) }
            drawRoundRect(knobFace, rest.topLeft, rest.size, CornerRadius(rest.height / 2f))
        }
    })
}

private val KNOB_SHADOW = Shadow(radius = 3.dp, color = Color.Black.copy(alpha = 0.14f), offset = DpOffset(0.dp, 1.dp))
private val SLIDER_SHADOW = Shadow(radius = 8.dp, color = Color.Black.copy(alpha = 0.18f), offset = DpOffset(0.dp, 1.dp))

private inline fun androidx.compose.ui.graphics.drawscope.DrawScope.translateDraw(r: Rect, crossinline block: androidx.compose.ui.graphics.drawscope.DrawScope.() -> Unit) {
    drawContext.canvas.save()
    drawContext.canvas.translate(r.left, r.top)
    val was = drawContext.size
    drawContext.size = r.size
    block()
    drawContext.size = was
    drawContext.canvas.restore()
}

// ----- Slider -----

/** Where a slider's knob is along its track at this moment, from 0 to 1: for tests, which can't see it move. */
internal val SliderAt = androidx.compose.ui.semantics.SemanticsPropertyKey<() -> Float>("SliderAt")

private class SliderMotion {
    val lift = LensLift(true)
    val flex = LensFlex()
    val travel = GlassSpring()
    var rail = 1f
    var target = 0f
    var excess = 0f
    var held = false
    var ready = false
    var still = false
    /** It has caught up with the finger that called it. */
    var near = false
    var letGo = 0L
    private var quick = false

    val at get() = travel.value.coerceIn(0f, rail)
    val pull get() = rubberBand(travel.value - at, 12f)

    fun step(dt: Float): Boolean {
        val to = target + if (held && !still) excess else 0f
        // Under a finger it is with the finger; touched somewhere else along it, or let go between two steps, it glides there.
        if (!ready || still) travel.set(to) else if (to != travel.target || held != quick) { quick = held; travel.to(to, if (held && near) 0.07f else 0.3f, 1f) }
        ready = true
        val a = travel.step(dt)
        lift.step(dt)
        val k = if (lift.raised) 1.55f else 1f
        if (!lift.raised && !lift.moving) flex.reset() else flex.step(dt, at + pull * 1.135f, 37f * k, 24f * k)
        return a || lift.moving || flex.moving || travel.target != to
    }
}

/**
 * The slider: a track 6 high, a knob 37 by 24 that lifts into a lens under a finger and follows it on a soft spring; pulled past
 * an end the track gives a little. `steps` over 0: it comes to rest on one of that many equal parts, shown as dots under the
 * track; held, it is with the finger all the way between them too, and ticks as it passes each. It can be pressed anywhere along it.
 */
@Composable
fun GlassSlider(
    value: Float,
    onChange: (Float) -> Unit,
    modifier: Modifier = Modifier,
    range: ClosedFloatingPointRange<Float> = 0f..1f,
    steps: Int = 0,
    enabled: Boolean = true,
    label: String? = null,
    fill: Color = Color.Unspecified,
    track: Color = Color.Unspecified,
    ground: Color = Color.Unspecified,
    onDone: (() -> Unit)? = null,
) {
    val c = P.colors
    val scope = rememberCoroutineScope()
    val m = remember { SliderMotion() }
    m.still = LocalReduceMotion.current
    val clock = remember { Clock(scope) { m.step(it) } }
    val span = range.endInclusive - range.start
    val part = if (span > 0f) ((value - range.start) / span).coerceIn(0f, 1f) else 0f
    val send by rememberUpdatedState(onChange)
    val done by rememberUpdatedState(onDone)
    val was by rememberUpdatedState(part)
    val feel = androidx.compose.ui.platform.LocalHapticFeedback.current
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    val painter = remember { if (lensAble) LensPainter() else null }
    val face = if (ground == Color.Unspecified) c.glassFace() else ground
    val filled = if (fill == Color.Unspecified) c.metalMid else fill
    val rest = if (track == Color.Unspecified) c.foreground.copy(alpha = if (c.dark) 0.16f else 0.11f) else track
    // Its width as it is laid out, in the size things are drawn at now: at another text size the same slider is fewer steps wide.
    var px by remember { mutableStateOf(0) }
    val width = px / androidx.compose.ui.platform.LocalDensity.current.density
    LaunchedEffect(part, width) {
        // Just let go, what it was let go on may be a frame or two in coming back: it doesn't set off for where it was before.
        if (!m.held && System.nanoTime() - m.letGo < 200_000_000L) repeat(3) { androidx.compose.runtime.withFrameNanos { } }
        if (width > 0f) { m.rail = max(1f, width - 37f); if (!m.held) m.target = part * m.rail; clock.wake() }
    }
    fun snap(f: Float) = if (steps > 0) round(f * steps) / steps else f
    Box(
        modifier.fillMaxWidth().height(44.dp).onSizeChanged { px = it.width }
            .semantics {
                if (label != null) contentDescription = label
                progressBarRangeInfo = ProgressBarRangeInfo(value, range, if (steps > 0) steps - 1 else 0)
                this[SliderAt] = { if (m.rail > 0f) m.at / m.rail else 0f }
                setProgress { v -> if (enabled) { send(range.start + snap(((v - range.start) / span).coerceIn(0f, 1f)) * span); done?.invoke() }; enabled }
            }
            .pointerInput(enabled, rtl, range, steps) {
                if (!enabled) return@pointerInput
                awaitEachGesture {
                    val down = awaitFirstDown()
                    val rail = max(1f, size.width / density - 37f)
                    fun x(p: Offset) = (if (rtl) size.width - p.x else p.x) / density
                    val x0 = x(down.position)
                    val knobAt = m.at + 18.5f
                    // On the knob, it is taken where it is held; on the track, the knob comes to the finger.
                    val onKnob = abs(x0 - knobAt) <= 34f
                    val grab = if (onKnob) x0 - knobAt else 0f
                    var taken = false
                    var given = was
                    fun move(px: Float) {
                        val raw = px - grab - 18.5f
                        val f = snap((raw / rail).coerceIn(0f, 1f))
                        m.target = raw.coerceIn(0f, rail)
                        m.excess = raw - raw.coerceIn(0f, rail)
                        if (!m.near && abs(m.at - m.target) < 6f) m.near = true
                        clock.wake()
                        if (f != given) { given = f; if (steps > 0) feel.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.TextHandleMove); send(range.start + f * span) }
                    }
                    // Taken by its knob, it is the slider's from the first touch: a finger that strays up or down doesn't lose it to the page.
                    m.near = onKnob
                    if (onKnob) { m.held = true; m.lift.press(); clock.wake(); down.consume() }
                    // (A touch ended for it, by a call or the page being drawn anew, is let go too: what it was on is kept.)
                    try {
                    while (true) {
                        val e = awaitPointerEvent()
                        val ch = e.changes.firstOrNull { it.id == down.id } ?: break
                        if (!ch.pressed) { if (!taken && !ch.isConsumed && !onKnob) { m.held = true; m.lift.press(); move(x(ch.position)) }; ch.consume(); break }
                        if (ch.isConsumed && !taken) break
                        val dx = abs(ch.position.x - down.position.x)
                        val dy = abs(ch.position.y - down.position.y)
                        if (!taken) {
                            if (onKnob) { ch.consume(); if (dx < 1f) continue }
                            else {
                                if (max(dx, dy) < viewConfiguration.touchSlop * 0.5f) continue
                                if (dy > dx) break
                            }
                            taken = true
                            if (!m.held) { m.held = true; m.lift.press() }
                        }
                        ch.consume()
                        move(x(ch.position))
                    }
                    } finally {
                    m.held = false
                    m.letGo = System.nanoTime()
                    m.excess = 0f
                    // It comes to rest on what was kept (the nearest step), not wherever between two the finger left it.
                    m.target = (if (steps > 0) given else was) * rail
                    m.lift.release()
                    clock.wake()
                    done?.invoke()
                    }
                }
            }
            .graphicsLayer { alpha = if (enabled) 1f else 0.5f; clip = false }
            .drawBehind {
                clock.tick
                val d = density
                val w = size.width / d
                val rail = max(1f, w - 37f)
                if (!m.ready) { m.rail = rail; m.target = part * rail; m.step(0f) }
                val pull = m.pull
                // Past an end the track is drawn out and thins.
                val out = abs(pull) * 0.73f
                val thin = 1f - (1f - 4f / 6f) * (abs(pull) / 12f)
                val left = pull * 0.77f - out / 2f
                val th = 6f * thin
                val tr = Rect(left * d, size.height / 2f - th * d / 2f, (left + w + out) * d, size.height / 2f + th * d / 2f)
                val p = (m.at / rail).coerceIn(0f, 1f)
                // The filled part runs from nothing to all of the track as the knob crosses it, always ending under the knob. (It used to stay at
                // the knob's middle and jump the rest of the way in the last fiftieth, seen through the lens.)
                val to = left + (w + out) * p
                fun x(v: Float) = if (rtl) size.width - v * d else v * d
                val whole = if (rtl) Rect(size.width - tr.right, tr.top, size.width - tr.left, tr.bottom) else tr
                val r = CornerRadius(whole.height / 2f)
                drawRoundRect(rest, whole.topLeft, whole.size, r)
                val cut = x(to)
                val part0 = if (rtl) Rect(cut, whole.top, whole.right, whole.bottom) else Rect(whole.left, whole.top, max(whole.left, cut), whole.bottom)
                if (part0.width > 0.5f) drawRoundRect(filled, part0.topLeft, part0.size, CornerRadius(minOf(part0.width, part0.height) / 2f))
                if (steps in 1..20) for (k in 0..steps) drawCircle(c.foreground.copy(alpha = 0.35f), 1.dp.toPx(), Offset(x(18.5f + rail * k / steps), size.height / 2f + 10f * d))
                val mid = x(18.5f + m.at + pull * 1.135f)
                val lift = m.lift.progress
                val cy = size.height / 2f
                if (lift > 0.001f) {
                    val e = m.lift.expansion
                    val lw = 37f * (1f + 0.55f * e) * m.flex.sx * d
                    val lh = 24f * (1f + 0.55f * e) * m.flex.sy * d
                    val cx = mid + (if (rtl) -1f else 1f) * m.flex.offset * d
                    val lens = Rect(cx - lw / 2f, cy - lh / 2f, cx + lw / 2f, cy + lh / 2f)
                    if (painter != null && lensAble) with(painter) { knob(lens, c.dark, lift, e, whole, part0, filled, rest, face, false) } else plainLens(lens, lift, c.dark)
                    if (lift < 0.999f) drawRoundRect(Color.White, lens.topLeft, lens.size, CornerRadius(lens.height / 2f), alpha = 1f - lift)
                } else {
                    val k = Rect(mid - 18.5f * d, cy - 12f * d, mid + 18.5f * d, cy + 12f * d)
                    translateDraw(k) { drawSoftShadow(CircleShape, SLIDER_SHADOW) }
                    drawRoundRect(Color.White, k.topLeft, k.size, CornerRadius(12f * d))
                }
            },
    )
}

// ----- A bar whose selection is a lens: the tab bar and a row of choices -----

/** motion/lens.ts. `quiet`: a row of choices, whose bar keeps still and whose lens lifts only when it is itself taken. */
internal class LensMotion(private val quiet: Boolean, selected: Int) {
    var selected = selected
    var count = 1
    var w = 0f
    var h = 0f
    var pad = 0f
    val lift = LensLift(false)
    val flex = LensFlex()
    val platter = PressMotion()
    val x = GlassSpring()
    private var placed = false
    var still = false
    private var origin = 0f
    private var from = 0
    var over = selected
        private set
    var touching = false
        private set
    var dragged = false
        private set
    private var arriving = false

    val cell get() = max(0f, w - 2 * pad) / count
    private fun middle(i: Int) = pad + cell * (i + 0.5f)
    fun hit(px: Float) = if (cell <= 0f) 0 else ((px - pad) / cell).toInt().coerceIn(0, count - 1)

    fun layout(w: Float, h: Float, pad: Float, count: Int) {
        if (this.w == w && this.h == h && this.pad == pad && this.count == count) return
        this.w = w; this.h = h; this.pad = pad; this.count = count
        platter.size(w, h)
        if (!touching) x.set(middle(selected.coerceIn(0, count - 1)))
        placed = true
    }

    private fun go(to: Float, response: Float) { if (still || !placed) x.set(to) else if (x.target != to || x.active) x.to(to, response, 0.85f) }

    fun choose(i: Int) {
        if (touching || i == selected) return
        selected = i
        go(middle(i), 0.4f)
    }

    fun press(px: Float, py: Float) {
        touching = true; dragged = false; arriving = false
        origin = px; from = hit(px); over = from
        if (!quiet && !still) platter.press(px, py)
        if (quiet && from != selected) return
        go(middle(from), 0.4f)
        if (!still) lift.press()
    }

    fun move(px: Float, py: Float) {
        if (!touching) return
        over = hit(px)
        if (quiet && from != selected) return
        if (!quiet && !still) platter.move(px, py)
        dragged = true
        val raw = middle(from) + px - origin
        val lo = middle(0)
        val hi = middle(count - 1)
        val edge = raw.coerceIn(lo, hi)
        go(if (quiet) edge + rubberBand(raw - edge, 12f) else edge, 0.2f)
    }

    fun release(commit: Boolean): Int {
        if (!touching) return selected
        touching = false
        if (!quiet) platter.release()
        if (commit) {
            if (quiet && over != selected && !lift.raised && !still) lift.press()
            selected = over
        }
        go(middle(selected), 0.4f)
        arriving = !quiet && lift.raised && abs(x.value - x.target) >= 8f
        if (!arriving) lift.release()
        return selected
    }

    fun step(dt: Float): Boolean {
        val a = x.step(dt)
        if (arriving && abs(x.value - x.target) < 8f) { arriving = false; lift.release() }
        lift.step(dt)
        val b = if (quiet) false else platter.step(dt)
        val up = if (lift.raised) 1f else 0f
        if (lift.raised || lift.moving) flex.step(dt, x.value, cell + outset * up, h - 2 * pad + 16f * up) else flex.reset()
        return a || b || lift.moving || flex.moving || arriving
    }

    private val outset = if (quiet) 24f else 16f
    val lensW get() = (cell + outset * lift.expansion) * flex.sx
    val lensH get() = (h - 2 * pad + 16f * lift.expansion) * flex.sy
    val lensX get() = x.value + flex.offset
    val magnify get() = 1f + (if (quiet) 0.19f else 0.16f) * lift.expansion
}

/**
 * The bar itself: `row` is drawn plain, and again in its chosen look (`true`) wherever the selection covers it. The selection is
 * a soft ink pill at rest; taken, it lifts into a lens over the bar, magnifies what it passes and reaches past the bar's edges.
 */
@Composable
internal fun LensBar(
    count: Int,
    selected: Int,
    quiet: Boolean,
    modifier: Modifier,
    pad: Dp,
    face: Modifier,
    onSelect: (Int) -> Unit,
    row: @Composable (chosen: Boolean) -> Unit,
) {
    val c = P.colors
    val scope = rememberCoroutineScope()
    val m = remember { LensMotion(quiet, selected) }
    m.still = LocalReduceMotion.current
    val clock = remember { Clock(scope) { m.step(it) } }
    val pick by rememberUpdatedState(onSelect)
    val now by rememberUpdatedState(selected)
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    LaunchedEffect(selected) { m.choose(selected); clock.wake() }
    val ground = rememberGraphicsLayer()
    val words = rememberGraphicsLayer()
    val groundLens = rememberGraphicsLayer()
    val wordsLens = rememberGraphicsLayer()
    val painters = remember { if (lensAble) LensPainter() to LensPainter() else null }
    val path = remember { Path() }
    // Where the selection is, in px, as it is drawn.
    fun box(d: Float, width: Float, height: Float): Rect {
        val cx = (if (rtl) width - m.lensX * d else m.lensX * d)
        return Rect(cx - m.lensW * d / 2f, height / 2f - m.lensH * d / 2f, cx + m.lensW * d / 2f, height / 2f + m.lensH * d / 2f)
    }
    Box(
        modifier
            .pointerInput(count, rtl) {
                awaitEachGesture {
                    val down = awaitFirstDown(requireUnconsumed = false)
                    fun x(p: Offset) = (if (rtl) size.width - p.x else p.x) / density
                    m.layout(size.width / density, size.height / density, pad.value, count)
                    m.press(x(down.position), down.position.y / density); clock.wake()
                    var ok = false
                    var mine = false
                    while (true) {
                        val e = awaitPointerEvent()
                        val ch = e.changes.firstOrNull { it.id == down.id } ?: break
                        if (!ch.pressed) { ok = !ch.isConsumed || mine; if (ok) ch.consume(); break }
                        if (ch.isConsumed && !mine) break
                        val dx = abs(ch.position.x - down.position.x)
                        val dy = abs(ch.position.y - down.position.y)
                        if (!mine) {
                            if (max(dx, dy) < viewConfiguration.touchSlop * 0.6f) continue
                            if (dy > dx && quiet) break
                            mine = true
                        }
                        ch.consume()
                        m.move(x(ch.position), ch.position.y / density); clock.wake()
                    }
                    val to = m.release(ok); clock.wake()
                    if (ok && to != now) pick(to)
                    else if (ok && !mine) pick(to)
                }
            }
            .graphicsLayer {
                clock.tick
                val p = m.platter
                scaleX = p.sx; scaleY = p.sy
                translationX = (if (rtl) -1f else 1f) * p.dx * density; translationY = p.dy * density
                clip = false
            },
    ) {
        // The glass with the pill in it.
        Box(
            Modifier.matchParentSize().drawWithContent {
                m.layout(size.width / density, size.height / density, pad.value, count)
                clock.tick
                val lift = m.lift.progress
                if (lift > 0.002f && painters != null) {
                    ground.record { this@drawWithContent.drawContent() }
                    drawLayer(ground)
                } else drawContent()
                if (lift < 0.998f) {
                    val b = box(density, size.width, size.height)
                    drawRoundRect(if (c.dark) Color.White.copy(alpha = 0.17f) else c.foreground.copy(alpha = 0.135f), b.topLeft, b.size, CornerRadius(b.height / 2f), alpha = 1f - lift)
                }
            }.then(face),
        )
        Box(
            Modifier.matchParentSize().drawWithContent {
                clock.tick
                val b = box(density, size.width, size.height)
                val lift = m.lift.progress
                path.reset(); path.addRoundRect(RoundRect(b, CornerRadius(b.height / 2f)))
                if (lift <= 0.002f || painters == null) {
                    drawContent()
                    if (lift > 0.002f) plainLens(b, lift, c.dark)
                    return@drawWithContent
                }
                words.record { this@drawWithContent.drawContent() }
                clipPath(path, ClipOp.Difference) { drawLayer(words) }
                if (lift < 0.25f) clipPath(path) { drawLayer(words) }
                if (lensAble) {
                    with(painters.first) { bent(ground, groundLens, b, c.dark, lift, m.lift.expansion, 1f, false) }
                    with(painters.second) { bent(words, wordsLens, b, c.dark, lift, m.lift.expansion, m.magnify, true, if (quiet) 7f else 11f) }
                    with(painters.first) { shell(b, c.dark, lift) }
                }
            },
        ) {
            Box(Modifier.matchParentSize().drawWithContent {
                clock.tick
                val b = box(density, size.width, size.height)
                path.reset(); path.addRoundRect(RoundRect(b, CornerRadius(b.height / 2f)))
                clipPath(path, ClipOp.Difference) { this@drawWithContent.drawContent() }
            }) { row(false) }
            val inside = remember { Path() }
            Box(Modifier.matchParentSize().drawWithContent {
                clock.tick
                val b = box(density, size.width, size.height)
                inside.reset(); inside.addRoundRect(RoundRect(b, CornerRadius(b.height / 2f)))
                clipPath(inside) { this@drawWithContent.drawContent() }
            }) { row(true) }
        }
    }
}

// ----- Page control -----

/** The dots of a row of pages, on their pill of glass: 7.5 across, 15.5 apart; a tap to either side turns a page, a slide along runs through them. */
@Composable
fun PageDots(count: Int, at: Int, modifier: Modifier = Modifier, bare: Boolean = false, onPick: ((Int) -> Unit)? = null) {
    if (count <= 1) return
    val c = P.colors
    val go by rememberUpdatedState(onPick)
    val page by rememberUpdatedState(at)
    val most = 10
    val shown = min(count, most)
    val first = (at - shown / 2).coerceIn(0, count - shown)
    androidx.compose.foundation.layout.Row(
        modifier.height(36.dp).then(if (bare) Modifier else Modifier.liquidGlass(c, CircleShape))
            .pointerInput(count) {
                awaitEachGesture {
                    if (go == null) return@awaitEachGesture
                    val down = awaitFirstDown()
                    val start = page
                    var moved = false
                    while (true) {
                        val e = awaitPointerEvent()
                        val ch = e.changes.firstOrNull { it.id == down.id } ?: break
                        if (!ch.pressed) {
                            if (!moved && !ch.isConsumed) { val dir = if (down.position.x > size.width / 2f) 1 else -1; go?.invoke((start + dir).coerceIn(0, count - 1)) }
                            break
                        }
                        val dx = (ch.position.x - down.position.x) / density
                        if (!moved && abs(dx) > 16f) moved = true
                        if (moved) { ch.consume(); val to = (start + round(dx / 15.5f).toInt()).coerceIn(0, count - 1); if (to != page) go?.invoke(to) }
                    }
                }
            }
            .padding(horizontal = 14.dp),
        verticalAlignment = androidx.compose.ui.Alignment.CenterVertically,
    ) {
        for (i in first until first + shown) {
            val on = i == at
            val edge = (i == first && first > 0) || (i == first + shown - 1 && first + shown < count)
            val k by androidx.compose.animation.core.animateFloatAsState(if (on) 1f else 0f, androidx.compose.animation.core.tween(if (on) 150 else 180), label = "dot")
            Box(Modifier.size(15.5.dp, 16.dp).drawBehind {
                val s = (if (edge) 0.62f else 1f) + (1.12f - (if (edge) 0.62f else 1f)) * k
                drawCircle(c.foreground.copy(alpha = 0.32f + 0.68f * k), 3.75.dp.toPx() * s)
            })
        }
    }
}
