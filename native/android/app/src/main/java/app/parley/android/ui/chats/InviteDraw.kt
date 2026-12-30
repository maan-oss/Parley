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
internal data class InviteStyle(
    /** The painting it is over, when that is one of the scenes' own (its windows are lit, its moon has its glow). */
    val scene: String?,
    val fx: String,
    val open: String,
    /** The colour of what moves and of the envelope; each thing's own when null. */
    val shade: String? = null,
    /** How much of it: 0 a little, 1, 2 a lot. */
    val much: Int = 1,
)
/** A tap on the picture: a handful thrown from there, `at` on the scene's clock. */
internal class Toss(val x: Double, val y: Double, val at: Double)

internal object InviteDraw {
    private val BALLOONS = listOf("balloon1", "balloon2", "balloon3")
    val SCENES = listOf("palace", "haldi", "diwali", "garba", "eid", "party", "birthday")
    fun sceneOf(cover: Int): String? = SCENES.getOrNull(cover - PLAN_SCENE_FIRST)
    /** What moves in front of a background, and how an invite is closed until it is tapped: a scene's own of each, or any its maker picks. */
    val EFFECTS = listOf("wedding", "petals", "garlands", "lamps", "sky", "mandala", "lanterns", "fireworks", "balloons", "confetti", "hearts", "snow", "stars", "none")
    val OPENINGS = listOf("envelope", "doors", "curtain", "lamp", "spin", "balloons", "dusk", "none")
    private val OWN = mapOf("palace" to ("wedding" to "doors"), "haldi" to ("garlands" to "curtain"), "diwali" to ("lamps" to "lamp"), "garba" to ("mandala" to "spin"), "eid" to ("lanterns" to "dusk"), "party" to ("fireworks" to "dusk"), "birthday" to ("balloons" to "balloons"))

    /** Whole designs to start from, each a background with everything that suits it (invite-scenes.ts READY). */
    class Ready(val cover: Int, val fx: String, val open: String, val shade: String?, val font: Int, val ink: Int, val tune: String)
    val READY = listOf(
        Ready(52, "wedding", "envelope", "#8c2440", 4, 1, "palace"),
        Ready(24, "petals", "envelope", "#eab3c2", 6, 3, "palace"),
        Ready(47, "stars", "envelope", "#23232a", 5, 1, "eid"),
        Ready(53, "garlands", "curtain", null, 8, 0, "haldi"),
        Ready(20, "sky", "lamp", null, 11, 3, "diwali"),
        Ready(44, "confetti", "balloons", null, 2, 0, "party"),
        Ready(25, "fireworks", "dusk", null, 10, 1, "party"),
        Ready(17, "hearts", "doors", null, 6, 2, "palace"),
        Ready(30, "snow", "envelope", "#2f5d48", 11, 1, "birthday"),
        Ready(58, "balloons", "balloons", "#2f6fe0", 9, 0, "birthday"),
    )

    /** What a plan says of its look, and the look that makes; null for a plain one: a picture that nothing moves over, and no seal. */
    fun style(cover: Int, own: Boolean, fx: String?, open: String?, shade: String?, much: Int): InviteStyle? {
        val scene = if (own) null else sceneOf(cover)
        val mine = scene?.let { OWN[it] }
        val f = fx?.takeIf { it in EFFECTS } ?: mine?.first ?: "none"
        val o = open?.takeIf { it in OPENINGS } ?: mine?.second ?: "none"
        return if (f == "none" && o == "none") null else InviteStyle(scene, f, o, shade, much)
    }
    /** What it plays: a tune's name, "own" and which song, or null for nothing. */
    fun tune(cover: Int, own: Boolean, tune: String?, song: String?): String? = when {
        tune == "own" -> song?.let { "own:$it" }
        tune == "none" -> null
        tune != null && tune in SCENES -> tune
        else -> if (own) null else sceneOf(cover)
    }

    private val FX_ART = mapOf("wedding" to listOf("flower-o", "flower-y", "tassel", "rose"), "petals" to listOf("rose"), "garlands" to listOf("flower-o", "flower-y", "tassel", "marigold"), "lamps" to listOf("diya"), "mandala" to listOf("mandala"), "lanterns" to listOf("lantern1", "lantern2"), "balloons" to BALLOONS)
    private val OPEN_ART = mapOf("curtain" to listOf("flower-o", "flower-y", "tassel"), "lamp" to listOf("diya"), "spin" to listOf("mandala"), "balloons" to BALLOONS)
    fun art(s: InviteStyle): List<String> = (FX_ART[s.fx].orEmpty() + OPEN_ART[s.open].orEmpty()).distinct()
    /** The ones that take the chosen colour, and how light each is of it beside the others. */
    val TINTED = mapOf("flower-o" to 0.0, "flower-y" to 0.34, "tassel" to 0.1, "rose" to 0.0, "marigold" to 0.12, "balloon1" to 0.0, "balloon2" to 0.72, "balloon3" to -0.3)
    /** How long each takes to open, in seconds. */
    val OPENS = mapOf("envelope" to 2.7, "doors" to 1.5, "curtain" to 1.5, "lamp" to 1.3, "spin" to 1.2, "dusk" to 1.2, "balloons" to 1.1, "none" to 0.0)

    /** A colour as rrggbb, nearer white (k above 0) or black (below). */
    fun rgbOf(hex: String, k: Double = 0.0): Int {
        val n = hex.drop(1).toIntOrNull(16) ?: 0
        fun c(x: Int) = (if (k >= 0) x + (255 - x) * k else x * (1 + k)).roundToInt().coerceIn(0, 255)
        return (c(n shr 16 and 255) shl 16) or (c(n shr 8 and 255) shl 8) or c(n and 255)
    }
    fun light(hex: String): Double { val n = rgbOf(hex); return 0.3 * (n shr 16 and 255) + 0.59 * (n shr 8 and 255) + 0.11 * (n and 255) }
    /** A small painting's own light and dark kept, and its colour changed. */
    fun recolour(b: Bitmap, to: Int): Bitmap {
        val px = IntArray(b.width * b.height)
        b.getPixels(px, 0, b.width, 0, 0, b.width, b.height)
        fun lum(p: Int) = 0.3 * (p shr 16 and 255) + 0.59 * (p shr 8 and 255) + 0.11 * (p and 255)
        var sum = 0.0; var n = 0
        for (p in px) if (p ushr 24 > 128) { sum += lum(p); n++ }
        val mean = if (n > 0) sum / n else 128.0
        for (i in px.indices) {
            val k = lum(px[i]) / mean
            fun c(x: Int) = (if (k < 1) x * (0.18 + 0.82 * k) else x + (255 - x) * min(1.0, (k - 1) * 0.55)).toInt().coerceIn(0, 255)
            px[i] = (px[i] and (0xFF shl 24)) or (c(to shr 16 and 255) shl 16) or (c(to shr 8 and 255) shl 8) or c(to and 255)
        }
        return Bitmap.createBitmap(px, b.width, b.height, Bitmap.Config.ARGB_8888)
    }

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

    /**
     * One frame: `t` seconds of it running, `o` seconds since it was opened (below 0 while sealed), on a canvas `w` by `h` where 1 is a dp.
     * `lean`: how far the phone leans, from -1 to 1 each way; what is near moves with it.
     */
    fun draw(g: Canvas, s: InviteStyle, art: Map<String, Bitmap>, w: Double, h: Double, t: Double, o: Double, tosses: List<Toss> = emptyList(), leanX: Float = 0f, leanY: Float = 0f) {
        val u = clamp(min(w, h * 0.62) / 393, 0.2, 1.35)
        Frame(g, art, w, h, u, t, o, doubleArrayOf(0.5, 1.0, 1.8).getOrElse(s.much) { 1.0 }, s.shade).apply {
            when (s.scene) { "palace" -> palace(); "diwali" -> diwali(); "eid" -> moon(); "party" -> windows() }
            g.save()
            g.translate((leanX * 9 * u).toFloat(), (leanY * 6 * u).toFloat())
            when (s.fx) {
                "wedding" -> { petals("rose", 20, 1.02); garlands(232.0, 52) }
                "petals" -> petals("rose", 30, 1.02)
                // Behind a curtain of them, it is the curtain that stays, gathered up.
                "garlands" -> { petals("marigold", 22, 0.9); if (s.open != "curtain") garlands(250.0, 34) }
                "lamps" -> { lamps(); skyLanterns(11) }
                "sky" -> skyLanterns(18)
                "mandala" -> mandala(s.open == "spin")
                "lanterns" -> lanterns()
                "fireworks" -> fireworks()
                "balloons" -> { balloons(); paperFall(inks(PAPERS), m) }
                "confetti" -> { paperFall(inks(PAPERS), m * 1.3); drifting(inks(PAPERS), (34 * m * clamp(w / 420, 1.0, 2.0)).roundToInt()) }
                "hearts" -> hearts()
                "snow" -> snow()
                "stars" -> stars()
            }
            tossed(s.fx, tosses)
            g.restore()
            when (s.open) {
                "curtain" -> curtain(s.fx == "garlands" || s.fx == "wedding")
                "lamp" -> heldLamp()
                "balloons" -> bunch()
                "envelope" -> envelope()
                // The wheel alone, whirled away to nothing.
                "spin" -> if (s.fx != "mandala" && o < 1) { val k = inOut(max(0.0, o)); val d = min(w * 1.22, h * 0.72) * (1 + k * 1.1); put("mandala", w / 2, h * 0.47, d, d, t * 0.1 + k * 4, 1.0, 1 - smooth((k - 0.35) / 0.65)) }
            }
        }
    }

    /** The large picture behind it: how dark it is held, and how near it has come. */
    fun back(s: InviteStyle, t: Double, o: Double): Pair<Float, Float> {
        val sealed = when (s.open) { "lamp" -> 0.72; "spin" -> 0.1; "dusk" -> 0.5; else -> 0.0 }
        return (sealed * (1 - smooth((o - 0.1) / 1.8))).toFloat() to (1.14 - 0.07 * outCubic(o / 2.6) + 0.012 * sin(t * 0.16)).toFloat()
    }

    // ----- The envelope -----

    /** How far down the screen the wax is, as a part of its height, and how far down the flap's own picture goes. */
    const val WAX_AT = 0.487
    private const val FLAP = 0.503
    const val PAPER_COLOUR = "#f1e7d4"
    private fun tall(part: String, h: Double) = if (part == "env-body") h * 1.02 else h * (FLAP + 0.06)
    /** The envelope's three pictures at this size (dp, `sharp` dots to each), each still, so they are drawn once and then only moved. */
    fun fold(w: Double, h: Double, sharp: Float, shade: String?, grain: Bitmap?, liner: Bitmap?): Map<String, Bitmap> = listOf("env-body", "env-front", "env-lining").associateWith { part ->
        Bitmap.createBitmap((w * sharp).roundToInt().coerceAtLeast(1), (tall(part, h) * sharp).roundToInt().coerceAtLeast(1), Bitmap.Config.ARGB_8888).also { b ->
            val g = Canvas(b); g.scale(sharp, sharp)
            val u = clamp(min(w, h * 0.62) / 393, 0.2, 1.35)
            val base = shade ?: PAPER_COLOUR
            fun fold(k: Double) = rgbOf(base, k) or (0xFF shl 24)
            val W = w.toFloat(); val H = h.toFloat(); val mid = (h * WAX_AT).toFloat()
            val multiply = grain?.let { p -> Paint(Paint.FILTER_BITMAP_FLAG).apply { xfermode = PorterDuffXfermode(PorterDuff.Mode.MULTIPLY); shader = android.graphics.BitmapShader(p, Shader.TileMode.REPEAT, Shader.TileMode.REPEAT).apply { setLocalMatrix(Matrix().apply { setScale((420 * u / p.width).toFloat(), (420 * u / p.height).toFloat()) }) } } }
            fun face(path: Path, k: Double, x: Float, y: Float, cast: Double, x0: Float = 0f, y0: Float = 0f) {
                val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { shader = android.graphics.LinearGradient(x0, y0, x, y, fold(k), fold(k - 0.07), Shader.TileMode.CLAMP) }
                if (cast > 0) p.setShadowLayer((24 * u * 0.6).toFloat(), 0f, (2 * u).toFloat(), ((cast * 255).toInt() shl 24) or 0x1E1006)
                g.drawPath(path, p)
                g.save(); g.clipPath(path)
                g.drawPath(path, Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE; strokeWidth = (2 * u).toFloat(); color = 0x57FFFFFF })
                multiply?.let { g.drawPath(path, it) }
                g.restore()
            }
            if (part == "env-body") {
                face(Path().apply { addRect(0f, 0f, W, H * 1.02f, Path.Direction.CW) }, -0.2, 0f, H, 0.0)
                face(Path().apply { moveTo(-2f, -2f); lineTo(W * 0.53f, mid); lineTo(-2f, H * 1.03f); close() }, -0.03, W * 0.5f, 0f, 0.26)
                face(Path().apply { moveTo(W + 2, -2f); lineTo(W * 0.47f, mid); lineTo(W + 2, H * 1.03f); close() }, -0.03, W * 0.5f, 0f, 0.26, W, 0f)
                face(Path().apply { moveTo(-2f, H * 1.03f); lineTo(W * 0.455f, mid * 1.045f); quadTo(W * 0.5f, mid * 0.985f, W * 0.545f, mid * 1.045f); lineTo(W + 2, H * 1.03f); close() }, 0.01, 0f, mid, 0.3, 0f, H)
            } else {
                val tip = (h * FLAP).toFloat()
                face(Path().apply { moveTo(-2f, -2f); lineTo(W * 0.445f, tip * 0.935f); quadTo(W * 0.5f, tip * 1.04f, W * 0.555f, tip * 0.935f); lineTo(W + 2, -2f); close() }, if (part == "env-front") 0.05 else -0.02, 0f, tip, 0.38)
                if (part == "env-lining" && liner != null) {
                    // Its lining stops short of the edge, as glued paper does.
                    g.save()
                    g.clipPath(Path().apply { moveTo(W * 0.045f, -2f); lineTo(W * 0.455f, tip * 0.885f); quadTo(W * 0.5f, tip * 0.965f, W * 0.545f, tip * 0.885f); lineTo(W * 0.955f, -2f); close() })
                    g.drawColor((if (light(base) > 170) rgbOf("#8a2a42") else rgbOf(base, -0.38)) or (0xFF shl 24))
                    // (Flowers lighter than the paper they are on: the same as the website's soft light, near enough, on phones that haven't that.)
                    g.drawRect(0f, 0f, W, tip, Paint(Paint.FILTER_BITMAP_FLAG).apply { alpha = 120; xfermode = PorterDuffXfermode(PorterDuff.Mode.OVERLAY); shader = android.graphics.BitmapShader(liner, Shader.TileMode.REPEAT, Shader.TileMode.REPEAT).apply { setLocalMatrix(Matrix().apply { setScale((300 * u / liner.width).toFloat(), (300 * u / liner.height).toFloat()) }) } })
                    g.restore()
                }
            }
        }
    }

    private val picture = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG)
    private val glow = Paint(Paint.FILTER_BITMAP_FLAG).apply { xfermode = PorterDuffXfermode(PorterDuff.Mode.ADD) }
    private val ink = Paint(Paint.ANTI_ALIAS_FLAG)
    private val line = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE; strokeCap = Paint.Cap.ROUND }
    private val at = Matrix()
    private val box = RectF()
    private val from = android.graphics.Rect()
    private val TAIL = doubleArrayOf(0.95, 0.5, 0.2)
    private val THIN = doubleArrayOf(1.0, 0.75, 0.5)
    private val shape = Path()
    private val FIRE = intArrayOf(0xFFD166, 0xFF6F91, 0x7EC8FF, 0xFFF4E0, 0xBE8CFF, 0x78F0BE)
    private val WARM = 0xFFA446

    private val THREADS = intArrayOf(0xFF4D8D, 0xFFB02E, 0x4096FF, 0xFFFFFF)
    private val PAPERS = intArrayOf(0xE92D5C, 0xFFF7E0, 0x205CE0, 0xFFC43D)
    private val HEARTS = intArrayOf(0xFF5C82, 0xFF96B0, 0xE0285C, 0xFFE2E8)
    /** Each colour of heart painted once: lit from its upper left, deep at its foot, with a soft shine. */
    private val hearts = HashMap<Int, Bitmap>()
    private fun heartOf(rgb: Int): Bitmap = synchronized(hearts) {
        hearts.getOrPut(rgb) {
            Bitmap.createBitmap(144, 144, Bitmap.Config.ARGB_8888).also { b ->
                fun at(q: Double): Int {
                    fun c(v: Int): Int = (if (q > 0) v + (255 - v) * q else v * (1 + q)).roundToInt().coerceIn(0, 255)
                    return (0xFF shl 24) or (c(rgb shr 16 and 255) shl 16) or (c(rgb shr 8 and 255) shl 8) or c(rgb and 255) }
                val g = Canvas(b); g.translate(72f, 74f); g.scale(116f, 116f)
                g.drawPath(HEART, Paint(Paint.ANTI_ALIAS_FLAG).apply { shader = RadialGradient(-0.12f, -0.16f, 0.78f, intArrayOf(at(0.5), at(0.06), at(-0.42)), floatArrayOf(0f, 0.36f, 1f), Shader.TileMode.CLAMP) })
                g.clipPath(HEART)
                g.drawCircle(-0.3f, -0.3f, 0.2f, Paint(Paint.ANTI_ALIAS_FLAG).apply { shader = RadialGradient(-0.3f, -0.3f, 0.2f, 0xCCFFFFFF.toInt(), 0x00FFFFFF, Shader.TileMode.CLAMP) })
            }
        }
    }
    private val HEART = Path().apply { moveTo(0f, 0.46f); cubicTo(-0.16f, 0.3f, -0.56f, 0.06f, -0.56f, -0.2f); cubicTo(-0.56f, -0.52f, -0.16f, -0.58f, 0f, -0.26f); cubicTo(0.16f, -0.58f, 0.56f, -0.52f, 0.56f, -0.2f); cubicTo(0.56f, 0.06f, 0.16f, 0.3f, 0f, 0.46f); close() }

    private class Frame(val g: Canvas, val art: Map<String, Bitmap>, val w: Double, val h: Double, val u: Double, val t: Double, val o: Double, val m: Double, val shade: String?) {
        fun inks(own: IntArray) = shade?.let { intArrayOf(rgbOf(it), rgbOf(it, 0.45), rgbOf(it, -0.25), 0xFFFFFF) } ?: own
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
            val n = (many * clamp(w / 420, 1.0, 2.2) * m).roundToInt()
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
            for (i in 0 until (54 * clamp(m, 0.6, 1.6)).roundToInt()) {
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
        }
        fun garlands(deep: Double, every: Int) {
            val size = 21 * u
            val n = max(6, (w / (every * u) * clamp(m, 0.7, 1.35)).roundToInt())
            for (i in 0..n) {
                val side = abs(i.toDouble() / n - 0.5) * 2
                val long = mix(66.0, deep, side.pow(2.2)) * u + (i % 2) * 26 * u
                strand(i.toDouble() / n * w, -size * 0.6 - (1 - spring(o - 0.35 - side * 0.12, 6.0, 3.4)) * long, long, size, i, 1.0)
            }
        }

        fun curtain(stays: Boolean) {
            val size = 25 * u
            val n = max(12, (w / (23 * u)).roundToInt())
            for (i in 0..n) {
                val side = abs(i.toDouble() / n - 0.5) * 2
                val rest = if (stays) (if (i % 2 != 0) 0.55 else 1.0) * mix(84.0, 250.0, side * side) * u else 0.0
                val k = inOut((o - side * 0.32) / 1.15)
                if (stays || k < 1) strand(i.toDouble() / n * w, -size * 0.7 - (if (stays) 0.0 else k * size * 2), mix(h * 1.12, rest, k), size, i, mix(0.75, 1.1, k) + sin(k * PI) * 2.4)
            }
        }

        fun diwali() {
            arrayOf(doubleArrayOf(0.12, 0.42, 60.0), doubleArrayOf(0.33, 0.46, 46.0), doubleArrayOf(0.52, 0.475, 36.0), doubleArrayOf(0.7, 0.49, 28.0)).forEachIndexed { i, (x, y, r) ->
                val (px, py) = point(w, h, x, y); light(px, py, r * u, 0xFF9E42, 0.26 * flicker(t * 0.6, i) * smooth((o - 0.3 - i * 0.22) / 1.2))
            }
        }
        fun lamps() {
            val n = (15 * clamp(w / 420, 1.0, 2.0) * m).roundToInt()
            for (i in 0 until n) {
                val far = (i + 0.5) / n
                val depth = far.pow(1.5)
                val drift = ((chance(i, 1) + t * mix(0.002, 0.007, depth) + 2) % 1.16) - 0.08
                val py = point(w, h, 0.0, mix(0.535, 0.985, depth)).second
                val s = mix(11.0, 50.0, depth) * u
                val lit = smooth((o - 0.5 - (1 - far) * 1.5 - chance(i, 2) * 0.3) / 0.5)
                lamp(drift * w, py + sin(t * 1.1 + i * 2) * s * 0.05, s, i, lit, lit)
            }
        }
        fun heldLamp() {
            val k = inOut((o - 0.15) / 1.4)
            if (k < 1) lamp(w / 2 + sin(k * 3) * 18 * u, mix(h * 0.355, point(w, h, 0.0, 0.8).second, k), mix(116.0, 40.0, k) * u, 40, 1.0, 1 - smooth((k - 0.8) / 0.2), false)
        }
        fun skyLanterns(many: Int) {
            for (i in 0 until (many * m * clamp(w / 420, 1.0, 1.8)).roundToInt()) {
                val near = mix(0.35, 1.0, ((i * 7) % 11) / 10.0)
                val life = mix(26.0, 38.0, chance(i, 31))
                val p = ((max(0.0, o - 1.2 - (1 - near) * 1.4) + chance(i, 32) * life * 0.85) % life) / life
                paper((0.06 + 0.88 * chance(i, 33)) * w + sin(t * 0.35 + i * 2) * 16 * u * near, h * mix(0.6, -0.08, p), 25 * near * u, sin(t * 0.7 + i) * 0.07, smooth((o - 1.2 - (1 - near) * 1.4) / 1.2) * smooth(p / 0.08) * mix(0.62, 1.0, near), flicker(t * 0.7, i))
            }
            for (i in 0 until (26 * m).roundToInt()) {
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

        fun mandala(spins: Boolean) {
            val beat = 60.0 / 132
            val k = if (spins) spring(o, 4.6, 3.6) else 1.0
            val step = if (o > 0) max(0.0, 1 - ((o / beat) % 3) * 1.4) else 0.0
            val s = mix(min(w * 1.22, h * 0.72), minOf(w * 0.7, h * 0.31, 380 * u), k) * (1 + step * 0.022)
            val x = w / 2
            val y = mix(h * 0.47, min(h * 0.2, 180 * u), k)
            val turn = t * 0.1 + (if (o > 0) (if (spins) 5.2 * (1 - exp(-1.7 * o)) else 0.0) + o * 0.12 else 0.0)
            val there = if (spins) 1.0 else smooth((o - 0.4) / 1.1)
            light(x, y, s * 0.86, 0xFF603C, (0.3 + step * 0.12) * there)
            put("mandala", x, y, s * mix(0.86, 1.0, there), s * mix(0.86, 1.0, there), turn, 1.0, there)
            for (i in 0 until 16) {
                val ring = doubleArrayOf(0.137, 0.262, 0.378)[i % 3]
                val a = turn + ((chance(i, 1) * 28).roundToInt() / 28.0) * TAU
                val p = (t * mix(0.4, 0.8, chance(i, 2)) + chance(i, 3)) % 1
                glint(x + cos(a) * ring * s, y + sin(a) * ring * s, 11 * u, (if (p < 0.3) sin(p / 0.3 * PI) else 0.0) * there)
            }
            val colours = inks(THREADS)
            for (i in 0 until 60) {
                val c = o - chance(i, 11) * 0.2
                if (c > 0 && c < 3.4) {
                    val a = chance(i, 12) * TAU
                    val run = (1 - exp(-2.2 * c)) / 2.2
                    val f = mix(220.0, 700.0, chance(i, 13)) * u
                    bit(w / 2 + cos(a) * f * run, h * 0.45 + sin(a) * f * run + 60 * u * c * c, mix(4.0, 8.0, chance(i, 14)) * u, c * mix(-7.0, 7.0, chance(i, 15)) + i, cos(c * 7 + i), colours[i % 4], clamp(3.2 - c))
                }
            }
            drifting(colours, (18 * m).roundToInt())
        }
        fun drifting(colours: IntArray, n: Int) {
            for (i in 0 until n) {
                val life = mix(7.0, 12.0, chance(i, 31))
                val p = ((t + chance(i, 32) * life) % life) / life
                bit(chance(i, 33) * w + sin(t * 0.7 + i) * 18 * u, h * mix(-0.04, 1.04, p), mix(3.0, 6.0, chance(i, 34)) * u, t * mix(-1.4, 1.4, chance(i, 35)), cos(t * 2 + i), colours[i % colours.size], 0.75 * smooth((o - 0.8) / 1.5))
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

        fun moon() {
            val (mx, my) = point(w, h, 0.785, 0.12)
            light(mx, my, 120 * u, 0xF4E2A0, 0.3 + 0.05 * sin(t * 0.8))
        }
        fun twinkle(many: Double, low: Double) {
            for (i in 0 until (many * m).roundToInt()) glint(chance(i, 2) * w, chance(i, 3) * h * low, mix(2.5, 6.5, chance(i, 4).pow(3)) * u, (0.5 + 0.5 * sin(t * mix(0.7, 2.0, chance(i, 1)) + i * 3)) * 0.85)
        }
        fun lanterns() {
            twinkle(26.0, 0.4)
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
            motes()
        }
        fun motes() {
            for (i in 0 until (22 * m).roundToInt()) {
                val life = mix(8.0, 13.0, chance(i, 21))
                val p = ((t + chance(i, 22) * life) % life) / life
                light(chance(i, 23) * w + sin(t * 0.5 + i) * 20 * u, h * mix(0.95, 0.3, p), mix(2.0, 4.5, chance(i, 24)) * u, 0xF6E096, sin(p * PI) * 0.7 * smooth((o - 0.8) / 2))
            }
        }

        fun burst(x: Double, y: Double, r: Double, k: Double, i: Int, fire: IntArray) {
            if (k < 0 || k > 2.4) return
            val colour = fire[i % fire.size]
            val other = fire[(i * 5 + 2) % fire.size]
            light(x, y, r * 2.1, colour, 0.5 * exp(-k * 4.2))
            light(x, y, r * 0.5, 0xFFFAF0, 0.95 * exp(-k * 9))
            line.xfermode = glow.xfermode
            for (j in 0 until 88) {
                val ring = if (j % 4 == 0) 0.5 else 1.0
                val c = if (ring < 1) other else colour
                val a = j / 88.0 * TAU + i + (chance(i * 61 + j, 2) - 0.5) * 0.1
                val f = r * (if (ring < 1) mix(0.2, 0.62, chance(i * 61 + j, 1)) else mix(0.55, 1.12, kotlin.math.sqrt(chance(i * 61 + j, 1))))
                val fade = clamp(1.3 - k / 1.65) * (if (k > 1) 0.45 + 0.55 * max(0.0, sin(k * 46 + j * 9)) else 1.0)
                if (fade <= 0.01) continue
                val ca = cos(a); val sa = sin(a)
                fun px(q: Double) = x + ca * f * (1 - exp(-3.1 * q))
                fun py(q: Double) = y + sa * f * (1 - exp(-3.1 * q)) + 38 * u * q * q
                // Its tail in three lengths, each fainter and finer than the one before it.
                val long = 0.1 + k * 0.13
                var lx = px(k); var ly = py(k)
                val hx = lx; val hy = ly
                for (q in 1..3) {
                    val at = max(0.0, k - long * q / 3)
                    val nx = px(at); val ny = py(at)
                    line.color = ((fade * TAIL[q - 1] * 255).toInt().coerceIn(0, 255) shl 24) or c
                    line.strokeWidth = (mix(2.3, 1.0, clamp(k / 1.8)) * THIN[q - 1] * u).toFloat()
                    g.drawLine(lx.toFloat(), ly.toFloat(), nx.toFloat(), ny.toFloat(), line)
                    lx = nx; ly = ny
                }
                if (j % 2 == 0) light(hx, hy, mix(7.0, 4.5, clamp(k)) * u, c, fade * 0.85)
            }
            line.xfermode = null
        }
        fun windows() {
            for (i in 0 until 34) {
                val (x, y) = point(w, h, chance(i, 1), mix(0.5, 0.645, chance(i, 2)))
                light(x, y, mix(4.0, 9.0, chance(i, 4)) * u, if (i % 4 != 0) 0xFFBE6E else 0xFF78AA, 0.42 * (if (sin(t * mix(0.2, 0.6, chance(i, 3)) + i * 4) > -0.2) 1.0 else 0.15))
            }
        }
        fun fire() = shade?.let { intArrayOf(rgbOf(it, 0.25), 0xFFF4E0, rgbOf(it, 0.6)) } ?: FIRE
        fun fireworks() {
            if (o < 0) return
            val fire = fire()
            val wait = 0.7 / m
            val shots = arrayListOf(doubleArrayOf(0.0, 0.5, 0.3, 190.0), doubleArrayOf(0.75, 0.2, 0.2, 120.0), doubleArrayOf(1.05, 0.8, 0.17, 130.0), doubleArrayOf(1.7, 0.46, 0.13, 110.0), doubleArrayOf(2.3, 0.74, 0.3, 120.0))
            val turn = floor((o - 2.9) / wait).toInt()
            for (i in max(0, turn - 6)..turn) shots.add(doubleArrayOf(2.9 + i * wait + chance(i, 41) * 0.6, mix(0.12, 0.88, chance(i, 42)), mix(0.08, 0.27, chance(i, 43)), mix(84.0, 156.0, chance(i, 44))))
            shots.forEachIndexed { n, (at, fx, fy, r) ->
                val k = o - at
                val i = if (n < 5) n else (at * 7).roundToInt()
                if (k > 0 && k < 0.55) {
                    val p = outCubic(k / 0.55)
                    for (j in 0 until 7) { val q = max(0.0, p - j * 0.03); light(fx * w + sin(q * 9 + i) * 4 * u, mix(h * 0.72, fy * h, q), (6 - j * 0.6) * u, 0xFFD696, 0.9 - j * 0.12) }
                }
                burst(fx * w, fy * h, r * u, k - 0.55, i, fire)
            }
        }

        fun balloons() {
            val n = (9 * clamp(w / 420, 1.0, 2.0) * m).roundToInt()
            for (i in 0 until n) {
                val near = mix(0.6, 1.2, i.toDouble() / n)
                val s = 62 * near * u
                val span = h + s * 4
                val y = h + s * 1.6 - ((max(0.0, o - 0.5) * mix(26.0, 44.0, chance(i, 1)) * near * u + chance(i, 2) * span * 0.9) % span)
                put(BALLOONS[i % 3], chance(i * 3, 3) * w + sin(t * mix(0.5, 0.9, chance(i, 4)) + i * 2) * 14 * u, y, s, s * 1.53, sin(t * 0.9 + i) * 0.07, 1.0, smooth((o - 0.7) / 1.2) * 0.96)
            }
        }
        fun bunch() {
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
                    if (y0 - up > -s * 1.2) put(BALLOONS[(i * 2 + r) % 3], x0 + (x0 / w - 0.5) * 240 * u * k + sin(t * 1.1 + i) * 4 * u, y0 - up + sin(t * 0.9 + i * 1.3) * 5 * u, s, s * 1.53, sin(t * 0.8 + i) * 0.05 + (chance(i, 10) - 0.5) * 0.3)
                }
            }
        }
        fun paperFall(colours: IntArray, m: Double) {
            for (i in 0 until (90 * m).roundToInt()) {
                val k = o - 0.45 - chance(i, 21) * 0.9
                if (k <= 0 || k > 5) continue
                bit(chance(i, 23) * w + sin(k * 2.4 + i) * 20 * u, -20 * u + (70 + 190 * chance(i, 22)) * u * k + 26 * u * k * k, mix(5.0, 9.0, chance(i, 24)) * u, k * mix(-4.0, 4.0, chance(i, 25)) + i, cos(k * mix(4.0, 8.0, chance(i, 26)) + i), colours[i % colours.size], clamp(4.8 - k))
            }
        }
        fun heart(x: Double, y: Double, s: Double, turn: Double, rgb: Int, alpha: Double) {
            if (alpha <= 0.003) return
            val b = heartOf(rgb)
            val wide = s * 144 / 116
            picture.alpha = (min(1.0, alpha) * 255).toInt()
            at.setScale((wide / 144).toFloat(), (wide / 144).toFloat()); at.postTranslate((-wide / 2).toFloat(), (-wide / 2).toFloat()); at.postRotate(Math.toDegrees(turn).toFloat()); at.postTranslate(x.toFloat(), y.toFloat())
            g.drawBitmap(b, at, picture)
        }
        fun hearts() {
            val c = inks(HEARTS)
            for (i in 0 until (26 * m * clamp(w / 420, 1.0, 2.0)).roundToInt()) {
                val near = mix(0.45, 1.5, chance(i, 1).pow(1.6))
                val life = mix(8.0, 14.0, chance(i, 2)) / near
                val p = ((t + chance(i, 3) * life) % life) / life
                val beat = 1 + 0.09 * max(0.0, sin(t * 5 + i))
                heart(chance(i, 4) * w + sin(t * mix(0.6, 1.2, chance(i, 5)) + i) * 20 * u * near, h * mix(1.04, -0.06, p), 23 * near * u * beat, sin(t * 0.9 + i) * 0.22, c[i % c.size], max(0.0, sin(p * PI)).pow(0.6) * 0.9 * smooth((o - chance(i, 6)) / 1.2))
            }
        }
        fun snow() {
            for (i in 0 until (150 * m * clamp(w / 420, 1.0, 2.2)).roundToInt()) {
                val near = chance(i, 1).pow(1.6)
                val span = h + 40 * u
                val wide = w + 60 * u
                val y = ((t * mix(22.0, 74.0, near) * u + chance(i, 2) * span) % span) - 20 * u
                val x = ((chance(i, 3) * wide + sin(t * mix(0.4, 0.9, chance(i, 4)) + i) * mix(8.0, 26.0, near) * u + t * 5 * u * near) % wide + wide) % wide - 30 * u
                val a = mix(0.45, 0.95, near) * smooth(o / 1.5)
                // The nearest are soft, as out of focus; the rest are points.
                if (near > 0.72) light(x, y, mix(8.0, 15.0, near) * u, 0xFFFFFF, a * 0.55)
                else { ink.color = ((a * 255).toInt() shl 24) or 0xFFFFFF; g.drawCircle(x.toFloat(), y.toFloat(), (mix(1.0, 3.1, near) * u).toFloat(), ink) }
            }
        }
        fun stars() {
            twinkle(120 * clamp(w / 420, 1.0, 2.0), 0.8)
            // One going across every few seconds.
            val i = floor(t / 4.6).toInt()
            val k = (t % 4.6) / 0.95
            if (o > 0.6 && k < 1) {
                val x = mix(0.1, 0.7, chance(i, 51)) * w
                val y = mix(0.05, 0.3, chance(i, 52)) * h
                for (j in 0 until 16) { val q = outCubic(k) - j * 0.022; if (q > 0) light(x + 190 * u * q, y + 190 * u * 0.46 * q, (4.6 - j * 0.24) * u, 0xFFF6E2, sin(k * PI) * (1 - j / 16.0) * 0.95) }
            }
            motes()
        }

        fun tossed(fx: String, tosses: List<Toss>) {
            val piece = if ("rose" in art) "rose" else if ("marigold" in art) "marigold" else null
            val c = inks(if (fx == "hearts") HEARTS else if (fx == "mandala") THREADS else PAPERS)
            tosses.forEachIndexed { n, toss ->
                val k = t - toss.at
                if (k < 0 || k > 2.6) return@forEachIndexed
                val seed = floor(toss.at * 60).toInt() % 997
                if (fx == "fireworks") { burst(toss.x, toss.y, 78 * u, k, seed + n, fire()); return@forEachIndexed }
                for (i in 0 until 16) {
                    val j = seed + i * 7
                    val a = -PI / 2 + (chance(j, 61) - 0.5) * 4.4
                    val run = (1 - exp(-2.9 * k)) / 2.9 * mix(90.0, 300.0, chance(j, 62)) * u
                    val px = toss.x + cos(a) * run + sin(k * 3 + i) * 6 * u
                    val py = toss.y + sin(a) * run + 62 * u * k * k
                    val fade = clamp((2.4 - k) / 0.9)
                    val s = mix(10.0, 19.0, chance(j, 63)) * u * smooth(k / 0.12)
                    if (piece != null) put(piece, px, py, s * 1.02, s, k * mix(-4.0, 4.0, chance(j, 64)) + i, cos(k * mix(3.0, 6.0, chance(j, 65)) + i), fade)
                    else if (fx == "hearts") heart(px, py, s * 1.1, sin(k * 3 + i) * 0.5, c[i % c.size], fade)
                    else if (fx == "confetti" || fx == "balloons" || fx == "mandala") bit(px, py, s * 0.5, k * mix(-7.0, 7.0, chance(j, 64)) + i, cos(k * 7 + i), c[i % c.size], fade)
                    else glint(px, py, s * 0.55, fade * (0.6 + 0.4 * sin(k * 14 + i)))
                }
            }
        }

        fun envelope() {
            if (o > 2.45) return
            // The flap turns up on its fold while the envelope comes down the screen to make room for it; then all of it goes.
            val turn = inOut((o - 0.3) / 1.0) * PI
            val top = inOut((o - 0.36) / 1.05) * h * 0.36 + max(0.0, (o - 1.25) / 1.1).pow(2.4) * h * 1.2
            if (top > h * 1.15) return
            val flap = tall("env-front", h)
            picture.alpha = 255
            // In slices from the fold to the tip, each as near as it has come: the tip swings out towards whoever is looking.
            fun leaf(name: String, dim: Double) {
                val b = art[name] ?: return
                val n = 44; val far = h * 1.5
                fun near(d: Double) = far / (far - sin(turn) * d * flap)
                fun y(d: Double) = cos(turn) * d * flap * near(d)
                for (q in 0 until n) {
                    val y0 = y(q / n.toDouble()); val y1 = y((q + 1.0) / n)
                    val ww = w * near((q + 1.0) / n); val up = y1 < y0
                    from.set(0, q * b.height / n, b.width, (q + 1) * b.height / n)
                    // (Standing up, a slice is upside down too: its own top is nearer the fold.)
                    g.save()
                    g.translate(((w - ww) / 2).toFloat(), (top + y0 + if (up) 0.3 else -0.3).toFloat())
                    if (up) g.scale(1f, -1f)
                    box.set(0f, 0f, ww.toFloat(), (abs(y1 - y0) + 0.6).toFloat())
                    g.drawBitmap(b, from, box, picture)
                    g.restore()
                }
                // Its shade as it turns from the light, as one shape: down one side to the tip and up the other.
                if (dim <= 0.01) return
                shape.rewind()
                for (q in 0..40) {
                    val e = 1 - abs(q - 20) / 20.0
                    val d = e * (FLAP / (FLAP + 0.06))
                    val half = w * near(d) * 0.5 * (1 - e * 0.985)
                    val x = (w / 2 + if (q < 20) -half else half).toFloat(); val yy = (top + y(d)).toFloat()
                    if (q == 0) shape.moveTo(x, yy) else shape.lineTo(x, yy)
                }
                shape.close()
                ink.color = ((dim * 255).toInt() shl 24) or 0x180A04
                g.drawPath(shape, ink)
            }
            val out = smooth((o - 0.62) / 0.4) * (1 - smooth((o - 1.5) / 0.7))
            if (turn > PI / 2) leaf("env-lining", 0.34 * sin(turn))
            // What is inside lights the lining, and gets out as the mouth opens.
            if (out > 0) { light(w / 2, top, w * 1.15, 0xFFCC8C, 0.5 * out); light(w / 2, top - 10 * u, w * 0.62, 0xFFE2B4, 0.22 * out) }
            picture.alpha = 255
            art["env-body"]?.let { box.set(0f, top.toFloat(), w.toFloat(), (top + tall("env-body", h)).toFloat()); g.drawBitmap(it, null, box, picture) }
            if (out > 0) light(w / 2, top + 12 * u, w * 0.6, 0xFFD696, 0.3 * out)
            if (turn <= PI / 2) leaf("env-front", 0.4 * sin(turn))
            for (i in 0 until 34) {
                val k = o - 0.7 - chance(i, 71) * 0.65
                if (k <= 0 || k > 1.5) continue
                glint(w / 2 + (chance(i, 72) - 0.5) * w * 0.62 * (0.5 + k) + sin(k * 4 + i) * 8 * u, top - (120 + 330 * chance(i, 73)) * u * (1 - exp(-1.7 * k)), mix(3.0, 9.0, chance(i, 74)) * u, sin(clamp(k / 1.5) * PI) * (0.6 + 0.4 * sin(t * 9 + i * 2)))
            }
        }
    }
    private val PAPER = android.graphics.LinearGradient(0f, -0.72f, 0f, 0.66f, intArrayOf(0xFFC4551D.toInt(), 0xFFF39A3D.toInt(), 0xFFFFE3A1.toInt()), floatArrayOf(0f, 0.55f, 1f), Shader.TileMode.CLAMP)
}
