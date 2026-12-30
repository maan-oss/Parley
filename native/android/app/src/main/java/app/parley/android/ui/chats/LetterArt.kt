package app.parley.android.ui.chats

import android.graphics.Bitmap
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Canvas
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.ImageShader
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.ShaderBrush
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.TileMode
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.CanvasDrawScope
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.vector.PathParser
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.LayoutDirection
import app.parley.android.ParleyApp
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin

/** How an envelope was made (lib/letter-art.ts LetterLook): the colours as they are written, "#rrggbb". */
internal data class LetterLook(val paper: String, val liner: String, val stamp: String, val seal: String, val wax: String, val font: Int, val ink: String) {
    fun json(): JSONObject = JSONObject().put("paper", paper).put("liner", liner).put("stamp", stamp).put("seal", seal).put("wax", wax).put("font", font).put("ink", LetterArt.ink(this))
}

/** What an envelope is made of, as the website has it: assets/letters, written by scripts/letter-art.mjs. */
internal object LetterArt {
    private val all: JSONObject by lazy { JSONObject(ParleyApp.instance.assets.open("letters/art.json").bufferedReader().use { it.readText() }) }
    private fun JSONArray.words() = (0 until length()).map { getString(it) }
    private fun JSONArray.objects() = (0 until length()).map { getJSONObject(it) }

    val papers by lazy { all.getJSONArray("papers").words() }
    val liners by lazy { all.getJSONArray("liners").words() }
    val stamps by lazy { all.getJSONArray("stamps").words() }
    val waxes by lazy { all.getJSONArray("waxes").words() }
    val letterings by lazy { all.getJSONArray("letterings").let { a -> (0 until a.length()).map { a.getInt(it) } } }
    val inks: Map<String, Color> by lazy { all.getJSONObject("inks").let { o -> o.keys().asSequence().associateWith { colour(o.getString(it)) } } }
    val pencils by lazy { all.getJSONArray("pencils").words().map(::colour) }
    val seals: Map<String, Path> by lazy { all.getJSONArray("seals").objects().associate { it.getString("id") to PathParser().parsePathString(it.getString("d").ifEmpty { "M0 0" }).toPath() } }
    val sets: List<LetterLook> by lazy { all.getJSONArray("sets").objects().map(::read) }
    /** What drifts out as it opens, by its stamp. */
    fun dust(l: LetterLook): String = all.getJSONObject("dust").optString(l.stamp, "gold")

    private val HEX = Regex("^#[0-9a-fA-F]{6}$")
    private fun read(v: JSONObject) = LetterLook(v.getString("paper"), v.getString("liner"), v.getString("stamp"), v.getString("seal"), v.getString("wax"), v.getInt("font"), v.getString("ink"))
    /** From what someone else sent: anything it doesn't know is something plain (lib/plan-gifts.ts lookFrom). */
    fun of(v: JSONObject?): LetterLook {
        val d = sets[0]
        if (v == null) return d
        fun hex(k: String, or: String) = v.optString(k).takeIf { HEX.matches(it) }?.lowercase() ?: or
        fun one(k: String, from: Collection<String>, or: String) = v.optString(k).takeIf { it in from } ?: or
        return LetterLook(hex("paper", d.paper), one("liner", liners, d.liner), one("stamp", stamps, d.stamp), one("seal", seals.keys, "initial"), hex("wax", d.wax), v.optInt("font", -1).takeIf { it in letterings } ?: d.font, one("ink", inks.keys, "ink"))
    }

    fun colour(hex: String): Color = Color(hex.drop(1).toLong(16) or 0xFF000000)
    fun light(hex: String): Float = colour(hex).let { 0.299f * it.red + 0.587f * it.green + 0.114f * it.blue }
    /** What can be read on a paper: foil and ivory on a dark one, inks on a pale one. */
    fun inksFor(paper: String): List<String> = if (light(paper) < 0.5f) listOf("gold", "silver", "ivory") else listOf("ink", "burgundy", "navy", "gold")
    fun ink(l: LetterLook): String = inksFor(l.paper).let { if (l.ink in it) l.ink else it[0] }

    private val kept = java.util.concurrent.ConcurrentHashMap<String, ImageBitmap>()
    fun picture(name: String): ImageBitmap? = kept[name] ?: decode(name)?.asImageBitmap()?.also { kept[name] = it }
    private fun decode(name: String): Bitmap? = runCatching { ParleyApp.instance.assets.open("letters/$name.webp").use { android.graphics.BitmapFactory.decodeStream(it) } }.getOrNull()

    // ----- Dyeing (letter-paint.ts) -----

    /** The flap's outline, as parts of its envelope's width and height, point down. */
    private val FLAP = listOf(0f to 0f, 1f to 0f, 0.979f to 0.104f, 0.972f to 0.117f, 0.531f to 0.74f, 0.519f to 0.757f, 0.508f to 0.763f, 0.4995f to 0.765f, 0.49f to 0.763f, 0.48f to 0.757f, 0.468f to 0.74f, 0.027f to 0.117f, 0.02f to 0.104f)
    private val dyed = object : android.util.LruCache<String, ImageBitmap>(56 * 1024) { override fun sizeOf(key: String, value: ImageBitmap) = value.width * value.height * 4 / 1024 }
    private fun name(part: String, hex: String, px: Int, liner: String) = "$part|$hex|${px.coerceIn(24, 1050)}|$liner"
    /** A part that is ready, without waiting. */
    fun had(part: String, hex: String, px: Int, liner: String = ""): ImageBitmap? = dyed.get(name(part, hex, px, liner))
    /** A part dyed its colour, `px` across, and kept: each is a map of light round mid grey, so every fibre stays, dark or pale. Not for the main thread at full size. */
    fun paint(part: String, hex: String, px: Int, liner: String = ""): ImageBitmap? {
        had(part, hex, px, liner)?.let { return it }
        val w = px.coerceIn(24, 1050); val h = if (part == "wax") w else (w * 0.69f).roundToInt()
        val out = if (part == "inside") Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888) else {
            val src = decode(part) ?: return null
            Bitmap.createScaledBitmap(src, w, h, true).copy(Bitmap.Config.ARGB_8888, true).also { b ->
                val n = hex.drop(1).toInt(16)
                // On pale paper the same shade shows more, so it is let in less.
                val pale = part != "wax" && light(hex) > 0.6f
                fun through(c: Int) = IntArray(256) { at -> val k = if (pale) 133 + ((at - 128) * 0.62f).roundToInt() else at; (if (k < 128) c * k / 128 else 255 - (255 - c) * (255 - k) / 127).coerceIn(0, 255) }
                val r = through(n shr 16); val g = through((n shr 8) and 255); val u = through(n and 255)
                val d = IntArray(w * h); b.getPixels(d, 0, w, 0, 0, w, h)
                for (i in d.indices) { val p = d[i]; val k = p and 255; d[i] = (p and -0x1000000) or (r[k] shl 16) or (g[k] shl 8) or u[k] }
                b.setPixels(d, 0, w, 0, 0, w, h)
            }
        }
        if (part == "inside" || part == "back") {
            val c = android.graphics.Canvas(out); val fine = android.graphics.Paint(android.graphics.Paint.FILTER_BITMAP_FLAG or android.graphics.Paint.ANTI_ALIAS_FLAG)
            if (part == "back") c.clipPath(android.graphics.Path().apply { FLAP.forEachIndexed { i, (x, y) -> val a = (0.4995f + (x - 0.4995f) * 0.956f) * w; val b = h - (if (y < 0.001f) 0f else y - 0.027f) * h; if (i == 0) moveTo(a, b) else lineTo(a, b) }; close() })
            decode("in-$liner")?.let { c.drawBitmap(it, null, android.graphics.RectF(0f, (h - w).toFloat(), w.toFloat(), h.toFloat()), fine) }
            if (part == "inside") c.drawRect(0f, 0f, w.toFloat(), h.toFloat(), android.graphics.Paint().apply { shader = android.graphics.LinearGradient(0f, 0f, 0f, h * 0.7f, 0x9E180E06.toInt(), 0x42180E06, android.graphics.Shader.TileMode.CLAMP) })
        }
        return out.asImageBitmap().also { dyed.put(name(part, hex, px, liner), it) }
    }
}

// ----- What is drawn on a card (lib/letter-drawing.ts) -----

internal const val CARD_W = 1000f
internal const val CARD_H = 1400f
internal class CardLine(val c: Int, val w: Int, val p: List<Offset>) { val path: Path by lazy { soft(p) } }

private fun soft(p: List<Offset>) = Path().apply {
    moveTo(p[0].x, p[0].y)
    if (p.size == 1) lineTo(p[0].x + 0.1f, p[0].y)
    else { for (i in 1 until p.size - 1) quadraticTo(p[i].x, p[i].y, (p[i].x + p[i + 1].x) / 2, (p[i].y + p[i + 1].y) / 2); lineTo(p.last().x, p.last().y) }
}

internal fun drawingText(lines: List<CardLine>): String = lines.joinToString(";") { l ->
    var x = 0; var y = 0
    fun step(n: Int) = if (n < 0) "z" + (-n).toString(36) else n.toString(36)
    "${l.c}:${l.w}:" + l.p.joinToString(",") { o -> val a = o.x.roundToInt(); val b = o.y.roundToInt(); "${step(a - x)},${step(b - y)}".also { x = a; y = b } }
}
internal fun drawingLines(text: String): List<CardLine> = if (text.isEmpty()) emptyList() else text.split(";").mapNotNull { s ->
    val part = s.split(":"); if (part.size != 3) return@mapNotNull null
    val n = part[2].split(",").map { v -> (if (v.startsWith("z") && v.length > 1) v.drop(1).toIntOrNull(36)?.let { -it } else v.toIntOrNull(36)) ?: return@mapNotNull null }
    var x = 0; var y = 0
    val p = (0 until n.size / 2).map { i -> x += n[2 * i]; y += n[2 * i + 1]; Offset(x.toFloat(), y.toFloat()) }
    if (p.isEmpty()) null else CardLine((part[0].toIntOrNull() ?: 0).coerceIn(0, 7), (part[1].toIntOrNull() ?: 12).coerceIn(4, 60), p)
}
/** Fewer points where the line hardly bends, so a drawing stays small. */
internal fun thin(p: List<Offset>, near: Float = 3.2f): List<Offset> {
    if (p.size < 3) return p
    val a = p.first(); val b = p.last(); val len = hypot(b.x - a.x, b.y - a.y).takeIf { it > 0f } ?: 1f
    var far = 0f; var at = 0
    for (i in 1 until p.size - 1) { val d = abs((b.x - a.x) * (a.y - p[i].y) - (a.x - p[i].x) * (b.y - a.y)) / len; if (d > far) { far = d; at = i } }
    return if (far > near) thin(p.subList(0, at + 1), near).dropLast(1) + thin(p.subList(at, p.size), near) else listOf(a, b)
}
internal fun DrawScope.drawing(lines: List<CardLine>) = scale(size.width / CARD_W, size.height / CARD_H, Offset.Zero) { lines.forEach { l -> drawPath(l.path, LetterArt.pencils[l.c], style = Stroke(l.w.toFloat(), cap = StrokeCap.Round, join = androidx.compose.ui.graphics.StrokeJoin.Round)) } }

// ----- What drifts out as one opens (components/parley/letter-fx.ts drawDust: the same sums) -----

internal const val DUST_SECONDS = 4.6f
private val DUST = mapOf("petals" to listOf(0xFFE9BDB9, 0xFFF3D8D2, 0xFFD99A9A, 0xFFFAEAE4), "snow" to listOf(0xFFFFFFFF, 0xFFF3F6F8, 0xFFE4EBF0), "gold" to listOf(0xFFD9A441, 0xFFF0D48A, 0xFFFFF0C4, 0xFFA9803C)).mapValues { e -> e.value.map { Color(it) } }
private fun chance(i: Int, k: Int): Float { val x = sin(i * 127.1 + k * 311.7 + 9.2) * 43758.5453; return (x - kotlin.math.floor(x)).toFloat() }
private val PETAL by lazy { Path().apply { moveTo(0f, -1f); cubicTo(1f, -0.7f, 0.8f, 0.7f, 0f, 1f); cubicTo(-0.8f, 0.7f, -1f, -0.7f, 0f, -1f); close() } }

/** One moment of it, `t` seconds in, let go from `from`. */
internal fun DrawScope.dust(kind: String, from: Offset, t: Float) {
    if (t <= 0f || t >= DUST_SECONDS) return
    val tones = DUST[kind] ?: return
    val gold = kind == "gold"; val u = density; val w = size.width / u; val h = size.height / u
    for (i in 0 until if (gold) 110 else if (kind == "snow") 60 else 34) {
        val a = chance(i, 1); val b = chance(i, 2); val c = chance(i, 3); val e = chance(i, 4)
        val s = t - a * 0.35f
        if (s <= 0f) continue
        val air = (1 - exp(-2.6f * s)) / 2.6f
        val dir = -Math.PI.toFloat() / 2 + (b - 0.5f) * 2.3f
        val v = 260 + c * 620
        val x = from.x / u + (a - 0.5f) * w * 0.4f + cos(dir) * v * air + sin(s * (1 + 1.4f * e) + i) * (if (gold) 7 else 20) * min(1f, s)
        val y = from.y / u + sin(dir) * v * air + (if (gold) 46 else 58) * (0.6f + 0.7f * e) * s * s * 0.6f
        val fade = ((DUST_SECONDS - t) / 1.4f).coerceIn(0f, 1f) * min(1f, s / 0.15f)
        val o = fade * (if (gold) 0.45f + 0.45f * sin(i + s * 9) else 0.92f)
        if (y > h + 30 || y < -60 || o <= 0.02f) continue
        val at = Offset(x * u, y * u); val tone = tones[i % tones.size]
        if (kind == "petals") {
            val r = (6 + 5 * e) * u
            withTransform({ translate(at.x, at.y); rotate(Math.toDegrees((i + s * (0.7f + 1.6f * c) * (if (i % 2 == 1) 1 else -1)).toDouble()).toFloat(), Offset.Zero); scale(r, r * (0.35f + 0.65f * abs(cos(s * 1.9f + i))), Offset.Zero) }) { drawPath(PETAL, tone, o) }
        } else drawCircle(tone, (if (gold) 0.7f + 1.5f * e * e else 1.5f + 2.6f * e) * u, at, o)
    }
}

// ----- Sounds -----

/** Paper, wax and post, each a moment long: with the phone's own touch sounds, so it is quiet when they are. */
internal object LetterSounds {
    private var pool: android.media.SoundPool? = null
    private val ids = HashMap<String, Int>()
    fun ready() {
        if (pool != null) return
        runCatching {
            val p = android.media.SoundPool.Builder().setMaxStreams(4).setAudioAttributes(android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_ASSISTANCE_SONIFICATION).setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION).build()).build()
            pool = p
            for (s in listOf("turn", "slide", "crack", "thump", "pop")) ParleyApp.instance.assets.openFd("letters/s/$s.m4a").use { ids[s] = p.load(it, 1) }
        }
    }
    fun play(s: String, loud: Float = 0.5f) { runCatching { ids[s]?.let { pool?.play(it, loud, loud, 1, 0, 1f) } } }
    fun gone() { runCatching { pool?.release() }; pool = null; ids.clear() }
}
