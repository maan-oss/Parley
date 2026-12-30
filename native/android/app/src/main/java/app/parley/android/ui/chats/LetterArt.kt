package app.parley.android.ui.chats

import androidx.compose.ui.geometry.CornerRadius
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
internal data class LetterLook(val paper: String, val print: String, val pattern: String, val lining: String, val inside: String, val stamp: String, val seal: String, val wax: String, val burst: String, val font: Int, val air: Boolean = false) {
    fun json(): JSONObject = JSONObject().put("paper", paper).put("print", print).put("pattern", pattern).put("lining", lining).put("inside", inside).put("stamp", stamp).put("seal", seal).put("wax", wax).put("burst", burst).put("font", font).apply { if (air) put("air", true) }
}

/** What an envelope is made of, as the website has it: assets/letters, written by scripts/letter-art.mjs. */
internal object LetterArt {
    private class Shape(val path: Path, val k: Float, val w: Float)
    private class Tile(val w: Float, val h: Float, val shapes: List<Shape>)
    private val all: JSONObject by lazy { JSONObject(ParleyApp.instance.assets.open("letters/art.json").bufferedReader().use { it.readText() }) }
    private fun JSONArray.words() = (0 until length()).map { getString(it) }
    private fun JSONArray.objects() = (0 until length()).map { getJSONObject(it) }
    private fun path(d: String) = PathParser().parsePathString(d).toPath()

    val papers by lazy { all.getJSONArray("papers").words() }
    val stamps by lazy { all.getJSONArray("stamps").words() }
    val waxes by lazy { all.getJSONArray("waxes").words() }
    val letterings by lazy { all.getJSONArray("letterings").let { a -> (0 until a.length()).map { a.getInt(it) } } }
    val bursts by lazy { all.getJSONArray("bursts").objects().associate { o -> o.getString("id") to o.getJSONArray("tones").words().map(::colour) } }
    val inks by lazy { all.getJSONArray("inks").words().map(::colour) }
    val seals: Map<String, Path> by lazy { all.getJSONArray("seals").objects().associate { it.getString("id") to path(it.getString("d").ifEmpty { "M0 0" }) } }
    private val tiles: Map<String, Tile> by lazy {
        all.getJSONArray("patterns").objects().associate { o ->
            o.getString("id") to Tile(o.optDouble("w", 0.0).toFloat(), o.optDouble("h", 0.0).toFloat(), o.optJSONArray("shapes")?.objects().orEmpty().map { Shape(path(it.getString("d")), it.optDouble("k", 1.0).toFloat(), it.optDouble("w", 0.0).toFloat()) })
        }
    }
    val patterns by lazy { all.getJSONArray("patterns").objects().map { it.getString("id") } }
    val ready: List<Pair<String, LetterLook>> by lazy { all.getJSONArray("ready").objects().map { it.getString("id") to read(it) } }

    private val HEX = Regex("^#[0-9a-fA-F]{6}$")
    private fun read(v: JSONObject) = LetterLook(v.getString("paper"), v.getString("print"), v.getString("pattern"), v.getString("lining"), v.getString("inside"), v.getString("stamp"), v.getString("seal"), v.getString("wax"), v.getString("burst"), v.getInt("font"), v.optBoolean("air"))
    /** From what someone else sent: anything it doesn't know is something plain (lib/plan-gifts.ts lookFrom). */
    fun of(v: JSONObject?): LetterLook {
        val d = ready[0].second
        if (v == null) return d
        fun hex(k: String, or: String) = v.optString(k).takeIf { HEX.matches(it) }?.lowercase() ?: or
        fun one(k: String, from: Collection<String>, or: String) = v.optString(k).takeIf { it in from } ?: or
        return LetterLook(hex("paper", d.paper), hex("print", d.print), one("pattern", patterns, "plain"), one("lining", patterns, "plain"), hex("inside", d.inside), one("stamp", stamps, d.stamp), one("seal", seals.keys, "initial"), hex("wax", d.wax), one("burst", bursts.keys, d.burst), v.optInt("font").takeIf { it in letterings } ?: 0, v.optBoolean("air"))
    }

    fun colour(hex: String): Color = Color(hex.drop(1).toLong(16) or 0xFF000000)
    fun light(hex: String): Float = colour(hex).let { 0.299f * it.red + 0.587f * it.green + 0.114f * it.blue }

    /** What tints the desk an envelope lies on: its paper, or its print when the paper is so dark that it would only make the desk grey. */
    fun desk(l: LetterLook): String = if (light(l.paper) < 0.3f && light(l.print) > 0.3f) l.print else l.paper

    /** One at random that still reads: the print never too near its paper (gift-stage.tsx shuffled). */
    fun shuffled(): LetterLook {
        val paper = papers.random()
        return LetterLook(paper, papers.filter { abs(light(it) - light(paper)) > 0.24f }.random(), patterns.drop(1).random(), patterns.drop(1).random(), papers.filter { it != paper && light(it) < 0.85f }.random(), stamps.random(), seals.keys.random(), waxes.random(), bursts.keys.random(), letterings.random())
    }

    private val kept = java.util.concurrent.ConcurrentHashMap<String, ImageBitmap>()
    fun picture(name: String): ImageBitmap? = kept[name] ?: runCatching { ParleyApp.instance.assets.open("letters/$name.webp").use { android.graphics.BitmapFactory.decodeStream(it) } }.getOrNull()?.asImageBitmap()?.also { kept[name] = it }

    private val brushes = object : LinkedHashMap<String, Brush>(32, 0.75f, true) { override fun removeEldestEntry(eldest: MutableMap.MutableEntry<String, Brush>) = size > 90 }
    /** A pattern as paint, in one colour, each of its units `k` pixels; null for plain paper. */
    fun tile(id: String, hex: String, k: Float): Brush? {
        val t = tiles[id]?.takeIf { it.shapes.isNotEmpty() } ?: return null
        val w = (t.w * k).roundToInt().coerceAtLeast(2); val h = (t.h * k).roundToInt().coerceAtLeast(2)
        return synchronized(brushes) {
            brushes.getOrPut("$id$hex$w") {
                val img = ImageBitmap(w, h)
                CanvasDrawScope().draw(Density(1f), LayoutDirection.Ltr, Canvas(img), Size(w.toFloat(), h.toFloat())) {
                    scale(w / t.w, h / t.h, Offset.Zero) { t.shapes.forEach { s -> drawPath(s.path, colour(hex).copy(alpha = s.k), style = if (s.w > 0) Stroke(s.w, cap = StrokeCap.Round) else androidx.compose.ui.graphics.drawscope.Fill) } }
                }
                ShaderBrush(ImageShader(img, TileMode.Repeated, TileMode.Repeated))
            }
        }
    }
}

// ----- What is drawn on a card (lib/letter-drawing.ts) -----

internal const val CARD_W = 1000f
internal const val CARD_H = 640f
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
internal fun DrawScope.drawing(lines: List<CardLine>) = scale(size.width / CARD_W, size.height / CARD_H, Offset.Zero) { lines.forEach { l -> drawPath(l.path, LetterArt.inks[l.c], style = Stroke(l.w.toFloat(), cap = StrokeCap.Round, join = androidx.compose.ui.graphics.StrokeJoin.Round)) } }

// ----- What flies out as one opens (components/parley/letter-fx.ts drawBurst: the same sums) -----

internal const val BURST_SECONDS = 4.2f
private fun chance(i: Int, k: Int): Float { val x = sin(i * 127.1 + k * 311.7 + 9.2) * 43758.5453; return (x - kotlin.math.floor(x)).toFloat() }
private val HEART by lazy { Path().apply { moveTo(0f, 0.95f); cubicTo(-1.5f, -0.05f, -1.05f, -1.1f, -0.42f, -0.86f); cubicTo(-0.16f, -0.76f, 0f, -0.5f, 0f, -0.42f); cubicTo(0f, -0.5f, 0.16f, -0.76f, 0.42f, -0.86f); cubicTo(1.05f, -1.1f, 1.5f, -0.05f, 0f, 0.95f); close() } }
private val PETAL by lazy { Path().apply { moveTo(0f, -1f); cubicTo(1f, -0.7f, 0.8f, 0.7f, 0f, 1f); cubicTo(-0.8f, 0.7f, -1f, -0.7f, 0f, -1f); close() } }
private val STAR by lazy { Path().apply { for (k in 0 until 10) { val r = if (k % 2 == 1) 0.46f else 1.05f; val q = k * Math.PI / 5 - Math.PI / 2; val x = (cos(q) * r).toFloat(); val y = (sin(q) * r).toFloat(); if (k == 0) moveTo(x, y) else lineTo(x, y) }; close() } }
private val BALLOON by lazy { Path().apply { moveTo(0f, 1.28f); cubicTo(-1.5f, 0.3f, -1.05f, -1.2f, 0f, -1.2f); cubicTo(1.05f, -1.2f, 1.5f, 0.3f, 0f, 1.28f); close(); moveTo(0f, 1.2f); lineTo(-0.16f, 1.46f); lineTo(0.16f, 1.46f); close() } }
private val STRING by lazy { Path().apply { moveTo(0f, 1.3f); quadraticTo(0.4f, 2.2f, 0f, 3.1f) } }

/** One moment of it, `t` seconds in, thrown from `from`, on what is drawn here. */
internal fun DrawScope.burst(kind: String, from: Offset, t: Float) {
    if (t <= 0f || t >= BURST_SECONDS) return
    val tones = LetterArt.bursts[kind] ?: return
    val n = when (kind) { "balloons" -> 16; "gold" -> 130; "bubbles" -> 46; else -> 84 }
    val up = kind == "balloons" || kind == "bubbles"
    val soft = kind == "snow" || kind == "petals"
    val u = density; val w = size.width / u; val h = size.height / u
    for (i in 0 until n) {
        val a = chance(i, 1); val b = chance(i, 2); val c = chance(i, 3); val e = chance(i, 4)
        val s = t - a * (if (up) 0.7f else 0.12f)
        if (s <= 0f) continue
        val air = (1 - exp(-3 * s)) / 3
        val dir = -Math.PI.toFloat() / 2 + (b - 0.5f) * (if (up) 1.7f else 2.5f)
        val v = (if (up) 260 else 640) + c * (if (up) 260 else 820)
        val x = from.x / u + cos(dir) * v * air + sin(s * (1.2f + 2 * e) + i) * (if (soft || up) 22 else 9) * min(1f, s)
        val y = from.y / u + sin(dir) * v * air + (if (up) -(120 + 130 * e) * s else (if (kind == "snow") 60 else if (kind == "petals") 95 else 190) * (0.7f + 0.6f * e) * s * s * (if (soft) 0.55f else 0.62f))
        val fade = ((BURST_SECONDS - t) / 0.9f).coerceIn(0f, 1f) * min(1f, s / 0.08f)
        if (y > h + 60 || y < -160 || fade <= 0f) continue
        val r = (when (kind) { "gold" -> 1.2f + 3 * e; "balloons" -> 17 + 9 * e; "bubbles" -> 6 + 15 * e; "snow" -> 2.4f + 4 * e; else -> 6 + 5 * e }) * (w / 420).coerceIn(0.8f, 1.25f)
        piece(kind, Offset(x * u, y * u), r * u, tones[i % tones.size], i, s, fade * (if (kind == "gold") 0.6f + 0.4f * sin(i + s * 15) else 1f), a, c)
    }
}

/** One piece, `s` seconds into its fall. */
internal fun DrawScope.piece(kind: String, at: Offset, r: Float, tone: Color, i: Int, s: Float, alpha: Float = 1f, a: Float = chance(i, 1), c: Float = chance(i, 3)) {
    val o = alpha.coerceIn(0f, 1f)
    val spin = Math.toDegrees((i + s * (2 + 5 * c) * (if (i % 2 == 1) 1 else -1)).toDouble()).toFloat()
    fun shape(turn: Float, sx: Float, sy: Float, draw: DrawScope.() -> Unit) = withTransform({ translate(at.x, at.y); rotate(turn, Offset.Zero); scale(sx, sy, Offset.Zero) }, draw)
    when (kind) {
        "confetti" -> shape(spin, 1f, cos(s * (5 + 6 * a) + i)) { if (i % 3 != 0) drawRect(tone, Offset(-r * 0.75f, -r * 0.42f), Size(r * 1.5f, r * 0.84f), o) else drawCircle(tone, r * 0.58f, Offset.Zero, o) }
        "petals" -> shape(spin * 0.5f, r, r * (0.45f + 0.55f * abs(cos(s * 2.4f + i)))) { drawPath(PETAL, tone, o) }
        "hearts" -> shape(Math.toDegrees(sin(s * 2.0 + i) * 0.5).toFloat(), r * 0.95f, r * 0.95f) { drawPath(HEART, tone, o) }
        "stars" -> shape(spin * 0.6f, r, r) { drawPath(STAR, tone, o) }
        "bubbles" -> { drawCircle(tone, r, at, o * 0.28f); drawCircle(tone, r, at, o * 0.9f, Stroke(1.5f * density)); drawArc(Color.White, -149f, 52f, false, at - Offset(r * 0.68f, r * 0.68f), Size(r * 1.36f, r * 1.36f), o * 0.9f, Stroke(2 * density)) }
        "balloons" -> shape(Math.toDegrees(sin(s * 1.6 + i) * 0.12).toFloat(), r, r) { drawPath(STRING, Color(0xFF6B5A4C), o * 0.55f, Stroke(1.2f * density / r)); drawPath(BALLOON, tone, o * 0.94f); rotate(28f, Offset(-0.42f, -0.55f)) { drawOval(Color.White, Offset(-0.55f, -0.85f), Size(0.26f, 0.6f), o * 0.5f) } }
        else -> drawCircle(tone, r, at, o)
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
