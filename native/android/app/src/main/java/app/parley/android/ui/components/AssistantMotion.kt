package app.parley.android.ui.components

import app.parley.android.R
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.pow
import kotlin.math.sin

/**
 * How Parley AI's bird moves: a line-for-line copy of the website's lib/assistant-motion.ts, so both move it the same. Each
 * painted pose is cut into layers (scripts/assistant-rig.py): the body, the scarf's tail, the head with its eyes, the crest on
 * top, and in some poses the wing that taps or waves and the sparkle of a letter. [motion] says where each is at a moment.
 */
enum class FaceMood { Idle, Thinking, Happy }

class Eye(val cx: Float, val cy: Float, val rx: Float, val ry: Float, val lid: Long)

class Rig(
    val w: Float,
    val h: Float,
    val layers: Map<String, Int>,
    val pivots: Map<String, Pair<Float, Float>>,
    val eyes: List<Eye>,
    val plate: FloatArray,
)

// Sizes in the painting's own pixels (each pose is a picture of w × h); written by scripts/assistant-rig.py.
val RIGS: Map<FaceMood, Rig> = mapOf(
    FaceMood.Idle to Rig(
        444f, 480f,
        linkedMapOf("base" to R.drawable.assistant_idle_base, "tail" to R.drawable.assistant_idle_tail, "head" to R.drawable.assistant_idle_head, "crest" to R.drawable.assistant_idle_crest),
        mapOf("head" to (262f to 244f), "crest" to (240f to 50f), "tail" to (136f to 212f)),
        listOf(Eye(216f, 142.5f, 12.5f, 15f, 0xFFFDDCB5), Eye(336.5f, 133f, 11.5f, 13.5f, 0xFFFCD8AD)),
        floatArrayOf(118f, -8f, 410f, 284f),
    ),
    FaceMood.Thinking to Rig(
        432f, 480f,
        linkedMapOf("base" to R.drawable.assistant_thinking_base, "tail" to R.drawable.assistant_thinking_tail, "head" to R.drawable.assistant_thinking_head, "crest" to R.drawable.assistant_thinking_crest, "arm" to R.drawable.assistant_thinking_arm),
        mapOf("head" to (255f to 248f), "crest" to (225f to 50f), "tail" to (138f to 228f), "arm" to (396f to 302f)),
        listOf(Eye(229f, 143f, 19f, 21f, 0xFFFDDAB2), Eye(332f, 107f, 15f, 17f, 0xFFFBD7AD)),
        floatArrayOf(110f, 0f, 412f, 302f),
    ),
    FaceMood.Happy to Rig(
        480f, 470f,
        linkedMapOf("base" to R.drawable.assistant_happy_base, "tail" to R.drawable.assistant_happy_tail, "head" to R.drawable.assistant_happy_head, "crest" to R.drawable.assistant_happy_crest, "arm" to R.drawable.assistant_happy_arm, "sparkle" to R.drawable.assistant_happy_sparkle),
        mapOf("head" to (240f to 248f), "crest" to (210f to 50f), "tail" to (130f to 222f), "arm" to (384f to 276f), "sparkle" to (398f to 104f)),
        emptyList(),
        floatArrayOf(100f, -4f, 404f, 300f),
    ),
)

// Where the thinking pose's three thought dots sit, smallest first, in its own pixels: x, y, radius.
val DOTS = listOf(floatArrayOf(372f, 76f, 9f), floatArrayOf(398f, 44f, 13f), floatArrayOf(432f, 6f, 18f))
const val DOT_FILL = 0xFFFBF3E4
const val DOT_LINE = 0xFF8C6A4F
const val LASH = 0xFF3A2A22

// rot in degrees (clockwise), tx/ty in the painting's pixels, sx/sy as scales; about the layer's pivot (the body's is its feet).
class Move(var rot: Float = 0f, var tx: Float = 0f, var ty: Float = 0f, var sx: Float = 1f, var sy: Float = 1f, var o: Float = 1f)
class Dot(val s: Float, val o: Float, val dy: Float)
class Pose(
    val body: Move = Move(), val head: Move = Move(), val crest: Move = Move(), val tail: Move = Move(), val arm: Move = Move(), val sparkle: Move = Move(),
    var lids: FloatArray = floatArrayOf(0f, 0f), var dots: List<Dot> = emptyList(),
)

private fun smooth(x: Double) = if (x <= 0) 0.0 else if (x >= 1) 1.0 else x * x * (3 - 2 * x)
private fun wave(t: Double, period: Double, phase: Double = 0.0) = sin(2 * PI * t / period + phase)
private fun bump(u: Double, at: Double, d: Double) = if (u < at || u > at + d) 0.0 else sin(PI * (u - at) / d)
private fun hold(u: Double, a: Double, b: Double, e: Double = 0.45) = smooth((u - a) / e) * (1 - smooth((u - b) / e))
private fun blink(u: Double, at: Double) = when {
    u < at -> 0.0
    u < at + 0.06 -> (u - at) / 0.06
    u < at + 0.16 -> 1 - (u - at - 0.06) / 0.1
    else -> 0.0
}
private fun blinks(u: Double, ats: DoubleArray) = max(0.0, ats.maxOf { blink(u, it) })
private fun Double.f() = toFloat()

fun motion(mood: FaceMood, t: Double): Pose {
    val p = Pose()
    val h = RIGS.getValue(mood).h.toDouble()
    when (mood) {
        FaceMood.Idle -> {
            val u = t % 12
            val b = wave(t, 3.2)
            val pre = bump(u, 9.9, 0.26); val air = bump(u, 10.16, 0.5); val land = bump(u, 10.66, 0.24)
            p.body.ty = (-0.075 * h * air).f()
            p.body.sy = (1 + 0.016 * b - 0.07 * pre + 0.04 * air - 0.06 * land).f()
            p.body.sx = (1 - 0.01 * b + 0.06 * pre - 0.03 * air + 0.05 * land).f()
            p.body.rot = (0.8 * wave(t, 5.3)).f()
            p.head.rot = (-5 * hold(u, 1.2, 3.6) + 4 * hold(u, 6.2, 8.2) + 0.8 * wave(t, 3.2, -0.6)).f()
            p.head.ty = (h * (-0.006 * wave(t, 3.2, -0.5) + 0.014 * land - 0.01 * pre)).f()
            p.crest.rot = (2.4 * wave(t, 1.6) - 14 * bump(u, 10.2, 0.45) + 8 * bump(u, 10.65, 0.35) + 6 * (bump(u, 1.2, 0.6) - bump(u, 3.6, 0.6)) - 5 * (bump(u, 6.2, 0.6) - bump(u, 8.2, 0.6))).f()
            p.tail.rot = (6 * wave(t, 1.25) + 3 * wave(t, 0.47, 1.3) + 14 * air).f()
            p.tail.sx = (1 + 0.04 * wave(t, 0.9)).f()
            val shut = blinks(u, doubleArrayOf(2.4, 5.5, 5.74, 8.9, 11.6)).f()
            p.lids = floatArrayOf(shut, shut)
        }
        FaceMood.Thinking -> {
            val u = t % 8
            val b = wave(t, 3.6)
            p.body.rot = (1.6 * wave(t, 4.0)).f()
            p.body.sy = (1 + 0.012 * b).f()
            p.body.sx = (1 - 0.008 * b).f()
            p.head.rot = (-1.5 + 2 * wave(t, 4.0, 0.6)).f()
            p.head.ty = (-0.005 * h * b).f()
            p.crest.rot = (5 * wave(t, 2.2) + 3 * wave(t, 0.9, 1.0)).f()
            p.tail.rot = (3.5 * wave(t, 1.6) + 1.5 * wave(t, 0.6, 0.7)).f()
            val tapping = hold(u, 0.8, 3.0, 0.2) + hold(u, 4.6, 6.4, 0.2)
            p.arm.rot = (4 * tapping * max(0.0, wave(t, 0.38)).pow(1.5)).f()
            val shut = blinks(u, doubleArrayOf(1.9, 4.3, 6.9)).f()
            p.lids = floatArrayOf(shut, shut)
            p.dots = DOTS.indices.map { i ->
                val q = (((t / 1.5 - i * 0.18) % 1) + 1) % 1
                Dot((0.6 + 0.4 * smooth(q / 0.35)).f(), (smooth(q / 0.25) * (1 - smooth((q - 0.7) / 0.3))).f(), (-0.012 * h * q).f())
            }
        }
        FaceMood.Happy -> {
            val u = t % 2.4
            val pre = bump(u, 0.0, 0.18); val air = bump(u, 0.18, 0.46); val land = bump(u, 0.64, 0.2)
            p.body.ty = (-0.09 * h * air).f()
            p.body.sy = (1 - 0.07 * pre + 0.05 * air - 0.07 * land).f()
            p.body.sx = (1 + 0.06 * pre - 0.03 * air + 0.06 * land).f()
            p.head.rot = (4 * wave(t, 1.2)).f()
            p.head.ty = (h * (0.012 * land - 0.01 * pre)).f()
            p.crest.rot = (-16 * air + 10 * land + 3 * wave(t, 0.6)).f()
            p.tail.rot = (8 * wave(t, 0.7) + 16 * air).f()
            p.arm.rot = (4.5 * wave(t, 0.6) - 3 * air).f()
            val pulse = abs(wave(t, 0.6))
            val s = (0.85 + 0.3 * smooth(pulse)).f()
            p.sparkle.sx = s
            p.sparkle.sy = s
            p.sparkle.o = (0.7 + 0.3 * pulse).f()
        }
    }
    return p
}
