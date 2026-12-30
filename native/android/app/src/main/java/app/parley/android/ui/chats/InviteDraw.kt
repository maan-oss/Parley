package app.parley.android.ui.chats

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Path
import android.graphics.PorterDuff
import android.graphics.PorterDuffXfermode
import android.graphics.RadialGradient
import android.graphics.RectF
import android.graphics.Shader
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.ceil
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.roundToInt
import kotlin.math.sin

/**
 * The animated backgrounds a plan can wear, drawn from the time alone: lib/invite-scenes.ts in Kotlin, the same numbers in the same
 * order, so an invite looks the same opened here and in a browser. A change there belongs here too.
 */
internal object InviteDraw {
    val SCENES = listOf("palace", "haldi", "diwali", "garba", "eid", "party", "birthday")
    fun sceneOf(cover: Int): String? = SCENES.getOrNull(cover - PLAN_SCENE_FIRST)
    val ART = mapOf(
        "palace" to listOf("flower-o", "flower-y", "tassel", "rose"), "haldi" to listOf("flower-o", "flower-y", "tassel", "marigold"), "diwali" to listOf("diya"),
        "garba" to listOf("mandala"), "eid" to listOf("lantern1", "lantern2"), "party" to emptyList(), "birthday" to listOf("balloon1", "balloon2", "balloon3"),
    )
    /** How long each takes to open, in seconds. */
    val OPENS = mapOf("palace" to 1.5, "haldi" to 1.5, "diwali" to 1.3, "garba" to 1.2, "eid" to 1.2, "party" to 1.3, "birthday" to 1.1)

    private const val TAU = PI * 2
    private fun clamp(x: Double, a: Double = 0.0, b: Double = 1.0) = min(b, max(a, x))
    private fun mix(a: Double, b: Double, k: Double) = a + (b - a) * k
    fun smooth(x: Double): Double { val k = clamp(x); return k * k * (3 - 2 * k) }
    fun outCubic(x: Double) = 1 - (1 - clamp(x)).pow(3)
    private fun inOut(x: Double): Double { val k = clamp(x); return if (k < 0.5) 4 * k * k * k else 1 - (-2 * k + 2).pow(3) / 2 }
    private fun spring(t: Double, speed: Double, soft: Double) = if (t <= 0) 0.0 else 1 - exp(-soft * t) * cos(speed * t)
    private fun chance(i: Int, k: Int): Double { val x = sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453; return x - floor(x) }
    private const val PAINT = 9.0 / 16
    private fun point(w: Double, h: Double, x: Double, y: Double): Pair<Double, Double> { val wide = max(w, h * PAINT); val tall = wide / PAINT; return (w - wide) / 2 + x * wide to (h - tall) / 2 + y * tall }
    private fun flicker(t: Double, i: Int) = 0.84 + 0.1 * sin(t * 9.1 + i * 2.4) * sin(t * 5.3 + i) + 0.06 * sin(t * 17 + i * 5)

    private val lights = HashMap<Int, Bitmap>()
    private fun lightOf(rgb: Int): Bitmap = synchronized(lights) {
        lights.getOrPut(rgb) {
            Bitmap.createBitmap(128, 128, Bitmap.Config.ARGB_8888).also { b ->
                val at = floatArrayOf(0f, 0.12f, 0.3f, 0.58f, 1f)
                val a = floatArrayOf(1f, 0.72f, 0.32f, 0.09f, 0f)
                Canvas(b).drawRect(0f, 0f, 128f, 128f, Paint().apply { shader = RadialGradient(64f, 64f, 64f, IntArray(5) { ((a[it] * 255).toInt() shl 24) or rgb }, at, Shader.TileMode.CLAMP) })
            }
        }
    }

    /** One frame: `t` seconds of it running, `o` seconds since it was opened (below 0 while sealed), on a canvas `w` by `h` where 1 is a dp. */
    fun draw(g: Canvas, scene: String, art: Map<String, Bitmap>, w: Double, h: Double, t: Double, o: Double) {
        Frame(g, art, w, h, clamp(min(w, h * 0.62) / 393, 0.2, 1.35), t, o).apply {
            when (scene) { "palace" -> palace(); "haldi" -> haldi(); "diwali" -> diwali(); "garba" -> garba(); "eid" -> eid(); "party" -> party(); "birthday" -> birthday() }
        }
    }

    /** The large painting behind it: how dark it is held, and how near it has come. */
    fun back(scene: String, t: Double, o: Double): Pair<Float, Float> {
        val sealed = when (scene) { "diwali" -> 0.72; "garba" -> 0.1; "eid" -> 0.5; "party" -> 0.42; else -> 0.0 }
        return (sealed * (1 - smooth((o - 0.1) / 1.8))).toFloat() to (1.14 - 0.07 * outCubic(o / 2.6) + 0.012 * sin(t * 0.16)).toFloat()
    }

    private val picture = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
    private val glow = Paint(Paint.FILTER_BITMAP_FLAG).apply { xfermode = PorterDuffXfermode(PorterDuff.Mode.ADD) }
    private val ink = Paint(Paint.ANTI_ALIAS_FLAG)
    private val line = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE; strokeCap = Paint.Cap.ROUND }
    private val at = Matrix()
    private val box = RectF()
    private val shape = Path()
    private val FIRE = intArrayOf(0xFFD166, 0xFF6F91, 0x7EC8FF, 0xFFF4E0, 0xBE8CFF, 0x78F0BE)
    private val WARM = 0xFFA446

    private class Frame(val g: Canvas, val art: Map<String, Bitmap>, val w: Double, val h: Double, val u: Double, val t: Double, val o: Double) {
        fun put(name: String, x: Double, y: Double, wide: Double, tall: Double, turn: Double = 0.0, flip: Double = 1.0, alpha: Double = 1.0) {
            val b = art[name] ?: return
            if (alpha <= 0.003) return
            picture.alpha = (min(1.0, alpha) * 255).toInt()
            at.setScale((wide / b.width).toFloat(), (tall / b.height).toFloat())
            at.postTranslate((-wide / 2).toFloat(), (-tall / 2).toFloat())
            if (flip != 1.0) at.postScale(1f, flip.toFloat())
            if (turn != 0.0) at.postRotate(Math.toDegrees(turn).toFloat())
            at.postTranslate(x.toFloat(), y.toFloat())
            g.drawBitmap(b, at, picture)
        }
        fun light(x: Double, y: Double, r: Double, rgb: Int, alpha: Double) {
            if (alpha <= 0.003 || r <= 0) return
            glow.alpha = (min(1.0, alpha) * 255).toInt()
            box.set((x - r).toFloat(), (y - r).toFloat(), (x + r).toFloat(), (y + r).toFloat())
            g.drawBitmap(lightOf(rgb), null, box, glow)
        }
        fun strand(x: Double, y: Double, long: Double, size: Double, i: Int, sway: Double) {
            val step = size * 0.6
            val n = floor((long - size * 1.7) / step).toInt()
            if (n < 1) return
            fun side(d: Double) = x + sway * (d / 260) * (sin(t * 1.15 + i * 0.55 - d * 0.0035) + 0.3 * sin(t * 2.1 + i * 0.9 - d * 0.007)) * 6.5
            for (k in n downTo 0) {
                val d = k * step
                val lean = (side(d + step) - side(d)) / step
                if (k == n) put("tassel", side(d + size), y + d + size * 1.35, size * 0.86, size * 1.45, -lean)
                put(if ((k + i) % 2 != 0) "flower-y" else "flower-o", side(d), y + d, size, size, -lean + (chance(i, k) - 0.5) * 0.3)
            }
        }
        fun petals(name: String, many: Int, wide: Double) {
            val n = (many * clamp(w / 420, 1.0, 2.2)).roundToInt()
            for (i in 0 until n) {
                val near = mix(0.55, 1.25, chance(i, 1))
                val speed = mix(34.0, 62.0, chance(i, 2)) * near * u
                val span = h + 80 * u
                val y = ((t * speed + chance(i, 3) * span) % span) - 40 * u
                val x = chance(i, 4) * (w + 60 * u) - 30 * u + sin(t * mix(0.5, 1.1, chance(i, 5)) + i) * 22 * u * near
                val s = mix(13.0, 21.0, chance(i, 6)) * near * u
                put(name, x, y, s * wide, s, t * mix(-0.9, 0.9, chance(i, 7)) + i, cos(t * mix(1.1, 2.3, chance(i, 8)) + i * 2), smooth(o / 1.6 - chance(i, 9) * 0.6) * mix(0.75, 1.0, near - 0.3))
            }
            if (o < 0 || o > 4.2) return
            for (i in 0 until 54) {
                val k = o - 0.25 - chance(i, 11) * 0.22
                if (k <= 0) continue
                val a = -PI / 2 + (chance(i, 12) - 0.5) * 2.7
                val f = mix(260.0, 760.0, chance(i, 13)) * u
                val run = (1 - exp(-2.4 * k)) / 2.4
                val s = mix(13.0, 25.0, chance(i, 14)) * u
                put(name, w / 2 + cos(a) * f * run + sin(k * 3 + i) * 10 * u, h * 0.46 + sin(a) * f * run + 74 * u * k * k * 0.9, s * wide, s, k * mix(-4.0, 4.0, chance(i, 15)) + i, cos(k * mix(3.0, 6.0, chance(i, 16)) + i), clamp((3.9 - k) / 1.2))
            }
        }

        fun palace() {
            val lamps = arrayOf(doubleArrayOf(0.64, 0.475, 26.0), doubleArrayOf(0.73, 0.47, 20.0), doubleArrayOf(0.9, 0.51, 40.0), doubleArrayOf(0.13, 0.5, 26.0), doubleArrayOf(0.5, 0.505, 60.0))
            lamps.forEachIndexed { i, (x, y, r) -> val (px, py) = point(w, h, x, y); light(px, py, r * u, 0xFFAA54, 0.34 * flicker(t, i) * smooth(o / 2)) }
            petals("rose", 20, 1.02)
            val size = 21 * u
            val n = max(7, (w / (52 * u)).roundToInt())
            for (i in 0..n) {
                val side = abs(i.toDouble() / n - 0.5) * 2
                val long = mix(66.0, 232.0, side.pow(2.2)) * u + (i % 2) * 26 * u
                strand(i.toDouble() / n * w, -size * 0.6 - (1 - spring(o - 0.35 - side * 0.12, 6.0, 3.4)) * long, long, size, i, 1.0)
            }
        }

        fun haldi() {
            petals("marigold", 22, 0.9)
            val size = 25 * u
            val n = max(12, (w / (23 * u)).roundToInt())
            for (i in 0..n) {
                val side = abs(i.toDouble() / n - 0.5) * 2
                val rest = (if (i % 2 != 0) 0.55 else 1.0) * mix(84.0, 250.0, side * side) * u
                val k = inOut((o - side * 0.32) / 1.15)
                strand(i.toDouble() / n * w, -size * 0.7, mix(h * 1.12, rest, k), size, i, mix(0.75, 1.1, k) + sin(k * PI) * 2.4)
            }
        }

        fun diwali() {
            arrayOf(doubleArrayOf(0.12, 0.42, 60.0), doubleArrayOf(0.33, 0.46, 46.0), doubleArrayOf(0.52, 0.475, 36.0), doubleArrayOf(0.7, 0.49, 28.0)).forEachIndexed { i, (x, y, r) ->
                val (px, py) = point(w, h, x, y); light(px, py, r * u, 0xFF9E42, 0.26 * flicker(t * 0.6, i) * smooth((o - 0.3 - i * 0.22) / 1.2))
            }
            val n = (15 * clamp(w / 420, 1.0, 2.0)).roundToInt()
            for (i in 0 until n) {
                val far = (i + 0.5) / n
                val depth = far.pow(1.5)
                val drift = ((chance(i, 1) + t * mix(0.002, 0.007, depth) + 2) % 1.16) - 0.08
                val py = point(w, h, 0.0, mix(0.535, 0.985, depth)).second
                val s = mix(11.0, 50.0, depth) * u
                val lit = smooth((o - 0.5 - (1 - far) * 1.5 - chance(i, 2) * 0.3) / 0.5)
                lamp(drift * w, py + sin(t * 1.1 + i * 2) * s * 0.05, s, i, lit, lit)
            }
            val k = inOut((o - 0.15) / 1.4)
            if (k < 1) lamp(w / 2 + sin(k * 3) * 18 * u, mix(h * 0.355, point(w, h, 0.0, 0.8).second, k), mix(116.0, 40.0, k) * u, 40, 1.0, 1 - smooth((k - 0.8) / 0.2), false)
            for (i in 0 until 11) {
                val near = mix(0.35, 1.0, ((i * 7) % 11) / 10.0)
                val life = mix(26.0, 38.0, chance(i, 31))
                val p = ((max(0.0, o - 1.2 - (1 - near) * 1.4) + chance(i, 32) * life * 0.85) % life) / life
                paper((0.06 + 0.88 * chance(i, 33)) * w + sin(t * 0.35 + i * 2) * 16 * u * near, h * mix(0.6, -0.08, p), 25 * near * u, sin(t * 0.7 + i) * 0.07, smooth((o - 1.2 - (1 - near) * 1.4) / 1.2) * smooth(p / 0.08) * mix(0.62, 1.0, near), flicker(t * 0.7, i))
            }
            for (i in 0 until 26) {
                val life = mix(5.0, 9.0, chance(i, 21))
                val p = ((t + chance(i, 22) * life) % life) / life
                light(chance(i, 23) * w + sin(t * 0.8 + i) * 14 * u, h * mix(0.86, 0.12, p), mix(2.2, 5.0, chance(i, 24)) * u, 0xFFBE68, sin(p * PI) * 0.85 * smooth((o - 1) / 1.5) * flicker(t, i))
            }
        }
        fun paper(x: Double, y: Double, s: Double, turn: Double, shown: Double, f: Double) {
            if (shown <= 0.003) return
            light(x, y + s * 0.2, s * 2.3, 0xFF9642, 0.34 * shown * f)
            g.save()
            g.translate(x.toFloat(), y.toFloat()); g.rotate(Math.toDegrees(turn).toFloat()); g.scale(s.toFloat(), s.toFloat())
            shape.rewind()
            shape.moveTo(-0.36f, 0.62f); shape.quadTo(-0.62f, -0.1f, -0.46f, -0.5f); shape.quadTo(-0.36f, -0.74f, 0f, -0.74f); shape.quadTo(0.36f, -0.74f, 0.46f, -0.5f); shape.quadTo(0.62f, -0.1f, 0.36f, 0.62f); shape.close()
            ink.shader = PAPER; ink.alpha = (min(1.0, shown) * 255).toInt()
            g.drawPath(shape, ink)
            ink.shader = null
            g.restore()
            light(x, y + s * 0.44, s * 0.62 * f, 0xFFECB4, 0.7 * shown)
        }
        fun lamp(x: Double, y: Double, s: Double, i: Int, lit: Double, shown: Double, water: Boolean = true) {
            if (shown <= 0) return
            val f = flicker(t, i)
            if (water) for (k in 0 until 4) light(x + sin(t * 1.7 + k * 1.9 + i) * s * 0.1, y + s * (0.5 + k * 0.34), s * (0.42 - k * 0.07), 0xFF963C, 0.42 * lit * f * (1 - k * 0.22))
            put("diya", x, y, s, s * 0.954, 0.0, 1.0, shown)
            light(x + s * 0.01, y - s * 0.24, s * 1.5 * f, WARM, 0.55 * lit * shown)
            light(x + s * 0.01, y - s * 0.22, s * 0.42 * f, 0xFFE2A0, 0.6 * lit * shown)
        }

        fun garba() {
            val beat = 60.0 / 132
            val k = spring(o, 4.6, 3.6)
            val step = if (o > 0) max(0.0, 1 - ((o / beat) % 3) * 1.4) else 0.0
            val s = mix(min(w * 1.22, h * 0.72), minOf(w * 0.86, h * 0.44, 460 * u), k) * (1 + step * 0.022)
            val x = w / 2
            val y = mix(h * 0.47, min(h * 0.235, 230 * u), k)
            val turn = t * 0.1 + (if (o > 0) 5.2 * (1 - exp(-1.7 * o)) + o * 0.12 else 0.0)
            light(x, y, s * 0.86, 0xFF603C, 0.3 + step * 0.12)
            put("mandala", x, y, s, s, turn)
            for (i in 0 until 16) {
                val ring = doubleArrayOf(0.137, 0.262, 0.378)[i % 3]
                val a = turn + ((chance(i, 1) * 28).roundToInt() / 28.0) * TAU
                val p = (t * mix(0.4, 0.8, chance(i, 2)) + chance(i, 3)) % 1
                glint(x + cos(a) * ring * s, y + sin(a) * ring * s, 11 * u, if (p < 0.3) sin(p / 0.3 * PI) else 0.0)
            }
            val colours = intArrayOf(0xFF4D8D, 0xFFB02E, 0x4096FF, 0xFFFFFF)
            for (i in 0 until 60) {
                val c = o - chance(i, 11) * 0.2
                if (c > 0 && c < 3.4) {
                    val a = chance(i, 12) * TAU
                    val run = (1 - exp(-2.2 * c)) / 2.2
                    val f = mix(220.0, 700.0, chance(i, 13)) * u
                    bit(w / 2 + cos(a) * f * run, h * 0.45 + sin(a) * f * run + 60 * u * c * c, mix(4.0, 8.0, chance(i, 14)) * u, c * mix(-7.0, 7.0, chance(i, 15)) + i, cos(c * 7 + i), colours[i % 4], clamp(3.2 - c))
                }
            }
            for (i in 0 until 18) {
                val life = mix(7.0, 12.0, chance(i, 31))
                val p = ((t + chance(i, 32) * life) % life) / life
                bit(chance(i, 33) * w + sin(t * 0.7 + i) * 18 * u, h * mix(-0.04, 1.04, p), mix(3.0, 6.0, chance(i, 34)) * u, t * mix(-1.4, 1.4, chance(i, 35)), cos(t * 2 + i), colours[i % 4], 0.75 * smooth((o - 0.8) / 1.5))
            }
        }
        fun bit(x: Double, y: Double, s: Double, turn: Double, flip: Double, rgb: Int, alpha: Double) {
            if (alpha <= 0.003) return
            g.save()
            g.translate(x.toFloat(), y.toFloat()); g.rotate(Math.toDegrees(turn).toFloat()); g.scale(1f, flip.toFloat())
            ink.color = ((min(1.0, alpha) * 255).toInt() shl 24) or rgb
            g.drawRect((-s * 0.62).toFloat(), (-s / 2).toFloat(), (s * 0.62).toFloat(), (s / 2).toFloat(), ink)
            g.restore()
        }
        fun glint(x: Double, y: Double, r: Double, a: Double) {
            if (a <= 0.01) return
            light(x, y, r * 0.9, 0xFFF0D6, a * 0.8)
            shape.rewind()
            for (k in 0 until 8) {
                val q = k / 8.0 * TAU
                val d = if (k % 2 != 0) r * 0.1 else r * a
                val px = (x + cos(q) * d).toFloat(); val py = (y + sin(q) * d).toFloat()
                if (k == 0) shape.moveTo(px, py) else shape.lineTo(px, py)
            }
            shape.close()
            ink.color = ((min(1.0, a) * 255).toInt() shl 24) or 0xFFFFFF
            g.drawPath(shape, ink)
        }

        fun eid() {
            val (mx, my) = point(w, h, 0.785, 0.12)
            light(mx, my, 120 * u, 0xF4E2A0, 0.3 + 0.05 * sin(t * 0.8))
            for (i in 0 until 26) glint(chance(i, 2) * w, chance(i, 3) * h * 0.4, mix(2.5, 6.5, chance(i, 4).pow(3)) * u, (0.5 + 0.5 * sin(t * mix(0.7, 2.0, chance(i, 1)) + i * 3)) * 0.85)
            val hung = arrayOf(doubleArrayOf(0.15, 178.0, 62.0, 0.0), doubleArrayOf(0.38, 88.0, 44.0, 1.0), doubleArrayOf(0.86, 236.0, 70.0, 1.0), doubleArrayOf(0.64, 40.0, 38.0, 0.0))
            val n = if (w > 640) 2 else 1
            for (c in 0 until n) hung.forEachIndexed { i, (fx, long, wide, kind) ->
                val x = (if (n == 1) fx else (fx + c) / 2) * w
                val drop = spring(o - 0.1 - i * 0.16, 4.2, 2.6)
                val top = -20 * u - (1 - drop) * (long + 190) * u
                val swing = sin(t * (1.25 - long / 900) + i * 1.8 + c) * 0.045 + (if (o > 0) sin(o * 4) * 0.12 * exp(-o * 0.8) else 0.0)
                val s = wide * u
                val tall = s * (if (kind > 0) 514.0 / 234 else 516.0 / 206)
                val len = long * u
                val lit = smooth((o - 0.9 - i * 0.2) / 0.7) * flicker(t * 0.7, i + c * 4)
                g.save()
                g.translate(x.toFloat(), top.toFloat()); g.rotate(Math.toDegrees(swing).toFloat())
                line.color = 0xFFB98C3C.toInt(); line.strokeWidth = (1.3 * u).toFloat(); line.xfermode = null
                g.drawLine(0f, 0f, 0f, len.toFloat(), line)
                light(0.0, len + tall * 0.62, s * 1.9, 0xFFBA5C, 0.42 * lit)
                put(if (kind > 0) "lantern2" else "lantern1", 0.0, len + tall / 2, s, tall)
                light(0.0, len + tall * 0.62, s * 0.62, 0xFFD68C, 0.55 * lit)
                g.restore()
            }
            for (i in 0 until 22) {
                val life = mix(8.0, 13.0, chance(i, 21))
                val p = ((t + chance(i, 22) * life) % life) / life
                light(chance(i, 23) * w + sin(t * 0.5 + i) * 20 * u, h * mix(0.95, 0.3, p), mix(2.0, 4.5, chance(i, 24)) * u, 0xF6E096, sin(p * PI) * 0.7 * smooth((o - 0.8) / 2))
            }
        }

        fun burst(x: Double, y: Double, r: Double, k: Double, i: Int) {
            if (k < 0 || k > 2.2) return
            val colour = FIRE[i % FIRE.size]
            val other = FIRE[(i * 5 + 2) % FIRE.size]
            light(x, y, r * 1.3, colour, 0.5 * exp(-k * 5))
            line.xfermode = glow.xfermode
            line.strokeWidth = (mix(2.1, 0.9, clamp(k / 1.8)) * u).toFloat()
            for (j in 0 until 58) {
                val ring = if (j % 3 == 0) 0.55 else 1.0
                val a = j / 58.0 * TAU + i
                val f = r * ring * mix(0.86, 1.08, chance(i * 61 + j, 1))
                val q = max(0.0, k - 0.09 - k * 0.05)
                val d1 = f * (1 - exp(-3.1 * k)); val d0 = f * (1 - exp(-3.1 * q))
                val x1 = x + cos(a) * d1; val y1 = y + sin(a) * d1 + 34 * u * k * k
                val fade = clamp(1.25 - k / 1.7) * (if (k > 0.9) 0.55 + 0.45 * sin(k * 40 + j * 9) else 1.0)
                if (fade <= 0.01) continue
                val rgb = if (ring < 1) other else colour
                line.color = ((fade * 0.9 * 255).toInt() shl 24) or rgb
                g.drawLine((x + cos(a) * d0).toFloat(), (y + sin(a) * d0 + 34 * u * q * q).toFloat(), x1.toFloat(), y1.toFloat(), line)
                if (j % 2 == 0) light(x1, y1, 4.4 * u, rgb, fade * 0.8)
            }
            line.xfermode = null
        }
        fun party() {
            for (i in 0 until 34) {
                val (x, y) = point(w, h, chance(i, 1), mix(0.5, 0.645, chance(i, 2)))
                light(x, y, mix(4.0, 9.0, chance(i, 4)) * u, if (i % 4 != 0) 0xFFBE6E else 0xFF78AA, 0.42 * (if (sin(t * mix(0.2, 0.6, chance(i, 3)) + i * 4) > -0.2) 1.0 else 0.15))
            }
            if (o < 0) return
            val shots = arrayListOf(doubleArrayOf(0.0, 0.5, 0.3, 190.0), doubleArrayOf(0.75, 0.2, 0.2, 120.0), doubleArrayOf(1.05, 0.8, 0.17, 130.0), doubleArrayOf(1.7, 0.46, 0.13, 110.0), doubleArrayOf(2.3, 0.74, 0.3, 120.0))
            val turn = floor((o - 2.9) / 1.15).toInt()
            for (i in max(0, turn - 3)..turn) shots.add(doubleArrayOf(2.9 + i * 1.15 + chance(i, 41) * 0.6, mix(0.12, 0.88, chance(i, 42)), mix(0.08, 0.27, chance(i, 43)), mix(70.0, 128.0, chance(i, 44))))
            shots.forEachIndexed { n, (at, fx, fy, r) ->
                val k = o - at
                val i = if (n < 5) n else (at * 7).roundToInt()
                if (k > 0 && k < 0.55) {
                    val p = outCubic(k / 0.55)
                    for (j in 0 until 7) { val q = max(0.0, p - j * 0.03); light(fx * w + sin(q * 9 + i) * 4 * u, mix(h * 0.72, fy * h, q), (6 - j * 0.6) * u, 0xFFD696, 0.9 - j * 0.12) }
                }
                burst(fx * w, fy * h, r * u, k - 0.55, i)
            }
        }

        fun birthday() {
            val names = listOf("balloon1", "balloon2", "balloon3")
            val n = (9 * clamp(w / 420, 1.0, 2.0)).roundToInt()
            for (i in 0 until n) {
                val near = mix(0.6, 1.2, i.toDouble() / n)
                val s = 62 * near * u
                val span = h + s * 4
                val y = h + s * 1.6 - ((max(0.0, o - 0.5) * mix(26.0, 44.0, chance(i, 1)) * near * u + chance(i, 2) * span * 0.9) % span)
                put(names[i % 3], chance(i * 3, 3) * w + sin(t * mix(0.5, 0.9, chance(i, 4)) + i * 2) * 14 * u, y, s, s * 1.53, sin(t * 0.9 + i) * 0.07, 1.0, smooth((o - 0.7) / 1.2) * 0.96)
            }
            if (o < 2.4) {
                val cols = max(4, (w / (86 * u)).roundToInt())
                val rows = ceil(h / (104 * u)).toInt() + 1
                for (i in 0 until cols * rows) {
                    val r = i / cols
                    val x0 = ((i % cols + 0.5 + (r % 2) * 0.5 - 0.25) / cols) * w + (chance(i, 6) - 0.5) * 22 * u
                    val y0 = r.toDouble() / (rows - 1) * h * 1.06 - 0.02 * h + (chance(i, 7) - 0.5) * 22 * u
                    val k = max(0.0, o - r.toDouble() / rows * 0.34 - chance(i, 8) * 0.14)
                    val up = 260 * u * k + 1500 * u * k * k
                    val s = mix(118.0, 142.0, chance(i, 9)) * u
                    if (y0 - up > -s * 1.2) put(names[(i * 2 + r) % 3], x0 + (x0 / w - 0.5) * 240 * u * k + sin(t * 1.1 + i) * 4 * u, y0 - up + sin(t * 0.9 + i * 1.3) * 5 * u, s, s * 1.53, sin(t * 0.8 + i) * 0.05 + (chance(i, 10) - 0.5) * 0.3)
                }
            }
            val colours = intArrayOf(0xE92D5C, 0xFFF7E0, 0x205CE0, 0xFFC43D)
            for (i in 0 until 90) {
                val k = o - 0.45 - chance(i, 21) * 0.9
                if (k <= 0 || k > 5) continue
                bit(chance(i, 23) * w + sin(k * 2.4 + i) * 20 * u, -20 * u + (70 + 190 * chance(i, 22)) * u * k + 26 * u * k * k, mix(5.0, 9.0, chance(i, 24)) * u, k * mix(-4.0, 4.0, chance(i, 25)) + i, cos(k * mix(4.0, 8.0, chance(i, 26)) + i), colours[i % 4], clamp(4.8 - k))
            }
        }
    }
    private val PAPER = android.graphics.LinearGradient(0f, -0.72f, 0f, 0.66f, intArrayOf(0xFFC4551D.toInt(), 0xFFF39A3D.toInt(), 0xFFFFE3A1.toInt()), floatArrayOf(0f, 0.55f, 1f), Shader.TileMode.CLAMP)
}
