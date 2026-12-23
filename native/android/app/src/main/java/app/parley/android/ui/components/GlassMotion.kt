package app.parley.android.ui.components

import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sign
import kotlin.math.sin
import kotlin.math.sqrt
import kotlin.math.tanh

// How liquid glass moves. The numbers and the order they are applied in are those of @moerat/liquid-glass (MIT, unzoid):
// motion/press.ts, lift.ts, deform.ts, thumb.ts and core/spring.ts. Distances are dp, times seconds.

/** A spring by its response (seconds) and damping, solved exactly for each step, so a dropped frame changes nothing. */
class GlassSpring(value: Float = 0f) {
    var value = value
        private set
    var velocity = 0f
        private set
    var target = value
        private set
    private var response = 0.4f
    private var damping = 1f
    var active = false
        private set

    fun to(target: Float, response: Float, damping: Float, velocity: Float = this.velocity) {
        this.target = target; this.response = response; this.damping = damping; this.velocity = velocity; active = true
    }

    fun set(v: Float) { value = v; target = v; velocity = 0f; active = false }

    fun shift(by: Float) { value += by; target += by }

    fun step(dt: Float): Boolean {
        if (!active || dt <= 0f) return active
        val x0 = (value - target).toDouble()
        val v0 = velocity.toDouble()
        val om = 2 * PI / response
        val z = damping.toDouble()
        val x: Double
        val v: Double
        if (z < 1) {
            val zw = z * om
            val wd = om * sqrt(1 - z * z)
            val e = exp(-zw * dt)
            val b = (v0 + zw * x0) / wd
            val c = cos(wd * dt)
            val s = sin(wd * dt)
            x = e * (x0 * c + b * s)
            v = e * ((b * wd - zw * x0) * c - (x0 * wd + zw * b) * s)
        } else {
            val b = v0 + om * x0
            val e = exp(-om * dt)
            val d = x0 + b * dt
            x = d * e
            v = (b - om * d) * e
        }
        if (abs(x) < 1e-4 && abs(v) < 1e-3) set(target) else { value = target + x.toFloat(); velocity = v.toFloat() }
        return active
    }
}

/** core/rubber-band.ts */
fun rubberBand(distance: Float, limit: Float, resistance: Float = 0.55f): Float =
    if (limit <= 0f || distance == 0f) 0f else sign(distance) * (1f - 1f / ((abs(distance) * resistance) / limit + 1f)) * limit

internal fun smooth(x: Float): Float { val t = x.coerceIn(0f, 1f); return t * t * (3f - 2f * t) }

/** What a pressed piece of glass does: grows by about 16 across, leans and stretches after the finger, and lights up. */
class PressMotion {
    private var w = 0f
    private var h = 0f
    private var ox = 0f
    private var oy = 0f
    private val growth = GlassSpring(1f)
    private val x = GlassSpring()
    private val y = GlassSpring()
    private val strain = GlassSpring()
    private val lit = GlassSpring()
    var held = false
        private set
    private var sampled = false

    private var scaleTo = 1f
    private var threshold = 2000f
    private var trackR = 0.262f
    private var freeR = 0.4f
    private var freeD = 0.375f

    fun size(w: Float, h: Float) {
        if (this.w == w && this.h == h) return
        this.w = w; this.h = h
        val long = max(w, h)
        val compact = long < 120f
        val t = if (compact) 0f else ((min(w, h) - 44f) / 116f).coerceIn(0f, 1f)
        val s = if (compact) 0f else ((long - 44f) / 116f).coerceIn(0f, 1f)
        scaleTo = if (long > 0f) 1f + (16f - 12f * t) / long else 1f
        threshold = if (compact) 2000f else 6000f + 18000f * t
        trackR = 0.262f + 0.052f * s
        freeR = 0.4f - 0.04f * s
        freeD = 0.375f + 0.225f * s
    }

    private fun pull(p: Float, from: Float, length: Float): Float {
        val travel = p - from
        val inside = p.coerceIn(0f, length) - from.coerceIn(0f, length)
        return sign(travel) * min(32f / max(1f, length), (abs(travel) - 0.75f * abs(inside)) / threshold)
    }

    private fun aim(on: Boolean, px: Float = ox, py: Float = oy) {
        val r = if (on) trackR else freeR
        val d = if (on) 0.625f else freeD
        val dx = pull(px, ox, w)
        val dy = pull(py, oy, h)
        growth.to(if (on) scaleTo else 1f, r, d)
        x.to(dx * w, r, d)
        y.to(dy * h, r, d)
        strain.to(abs(dx) - abs(dy), r, d)
        lit.to(if (on) 1f else 0f, if (on) 0.1f else 0.5f, 1f)
    }

    fun press(px: Float, py: Float) { ox = px; oy = py; held = true; sampled = false; aim(true) }

    fun move(px: Float, py: Float) { if (held) aim(true, px, py) }

    /** Let go before a frame was drawn (a quick tap), it still rises first. */
    fun release() { if (!held) return; held = false; if (sampled) aim(false) }

    /** How long a tap keeps it raised at least, so a touch too short to see still answers. */
    fun step(dt: Float): Boolean {
        growth.step(dt); x.step(dt); y.step(dt); strain.step(dt); lit.step(dt)
        if (!sampled && dt > 0f) { sampled = true; if (!held && lit.target > 0f) aim(false) }
        return growth.active || x.active || y.active || strain.active || lit.active
    }

    fun rest() { growth.set(1f); x.set(0f); y.set(0f); strain.set(0f); lit.set(0f); held = false }

    val light get() = lit.value.coerceIn(0f, 1f)
    val sx get() = max(0.01f, growth.value + strain.value)
    val sy get() = max(0.01f, growth.value - strain.value)
    val dx get() = x.value * sx
    val dy get() = y.value * sy
}

/** motion/lift.ts: a selection or a knob lifting into a lens. Its size may overshoot; how much it is glass doesn't. */
class LensLift(private val small: Boolean) {
    private val size = GlassSpring()
    private val material = GlassSpring()
    private var clock = 0f
    private var raisedAt = 0f
    private var lowerAt = -1f

    private fun aim(s: GlassSpring, target: Float, r: Float, d: Float, impulse: Float) {
        val om = (2 * PI / r).toFloat()
        s.to(target, r, d, s.velocity + (target - s.target) * om * om * impulse)
    }

    val raised get() = size.target == 1f
    val expansion get() = size.value
    val progress get() = material.value.coerceIn(0f, 1f)
    val moving get() = lowerAt >= 0f || size.active || material.active

    fun press() {
        lowerAt = -1f
        raisedAt = clock
        if (size.target == 1f) return
        if (small) { aim(size, 1f, 0.27f, 0.625f, 0.032f); aim(material, 1f, 0.27f, 0.625f, 0.032f) }
        else { aim(size, 1f, 0.25f, 1f, 0f); aim(material, 1f, 0.25f, 1f, 0f) }
    }

    /** Raised for 220 ms at least. */
    fun release() { if (size.target == 1f) lowerAt = max(clock, raisedAt + 0.22f) }

    fun reset(up: Boolean) { lowerAt = -1f; size.set(if (up) 1f else 0f); material.set(if (up) 1f else 0f) }

    fun step(dt: Float) {
        var left = dt
        if (lowerAt >= 0f && clock + dt >= lowerAt) {
            val first = max(0f, lowerAt - clock)
            size.step(first); material.step(first)
            clock += first
            left -= first
            lowerAt = -1f
            if (small) aim(size, 0f, 0.5f, 0.7f, 0.016f) else aim(size, 0f, 0.25f, 1f, 0f)
            aim(material, 0f, 0.4f, 1f, 0f)
        }
        size.step(left); material.step(left)
        clock += left
    }
}

/** motion/deform.ts: a lens stretching along the way it goes, and thinning across, by how fast it speeds up. */
class LensFlex {
    private val width = GlassSpring(1f)
    private val height = GlassSpring(1f)
    private val drift = GlassSpring()
    private var position = Float.NaN
    private var velocity = 0f
    private var acceleration = 0f
    private var sampled = false
    private var elapsed = 0f

    val sx get() = width.value
    val sy get() = height.value
    val offset get() = drift.value * width.value
    val moving get() = width.active || height.active || drift.active

    fun reset() {
        position = Float.NaN; sampled = false; velocity = 0f; acceleration = 0f; elapsed = 0f
        width.set(1f); height.set(1f); drift.set(0f)
    }

    private fun soft(x: Float, low: Float, high: Float): Float {
        val edge = x.coerceIn(low, high)
        val tail = (high - low) / 3f
        return if (tail > 0f) edge + tail * tanh((0.55f * (x - edge)) / tail) else edge
    }

    fun step(dt: Float, x: Float, w: Float, h: Float) {
        if (w <= 0f || h <= 0f) return reset()
        elapsed += dt
        val drawn = x + drift.value * width.value
        if (position.isNaN() || elapsed > 0.05f) {
            sampled = false; position = drawn; velocity = 0f; acceleration = 0f; elapsed = 0f
        } else if (elapsed >= 0.4f / 120f) {
            val next = position + 0.3f * (drawn - position)
            val k = if (sampled) 0.3f else 1f
            val speed = velocity + k * ((next - position) / elapsed - velocity)
            acceleration += k * ((abs(speed) - abs(velocity)) / elapsed - acceleration)
            velocity = speed
            position = next
            sampled = true
            elapsed = 0f
        }
        width.step(dt); height.step(dt); drift.step(dt)
        val t = ((min(w, h) - 37f) / 33f).coerceIn(0f, 1f)
        val movement = 10f + 90f * t
        val low = 0.9f - 0.15f * t
        val high = 1.1f + 0.05f * t
        val a = if (abs(acceleration) < 0.001f) 0f else acceleration / (2000f + 500f * t)
        val maxX = min(high, 1f + movement / w)
        val minY = max(low, 1f - movement / h)
        val tx = soft(1f + a * (maxX - 1f), max(low, 1f - movement / w), maxX)
        val ty = soft(1f + a * (minY - 1f), minY, min(high, 1f + movement / h))
        val td = ((1f - tx) * w / 2f) * (if (velocity < -0.001f) -1f else 1f)
        val r = 0.444f + 0.056f * t
        val d = 0.56f + 0.34f * t
        if (width.target != tx || width.active) width.to(tx, r, d)
        if (height.target != ty || height.active) height.to(ty, r, d)
        if (drift.target != td || drift.active) drift.to(td, r, d)
    }
}
