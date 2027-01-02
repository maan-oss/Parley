package app.parley.android.home

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapShader
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Matrix
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RadialGradient
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.Shader
import android.text.TextPaint
import android.text.TextUtils
import androidx.compose.ui.graphics.asAndroidPath
import androidx.compose.ui.graphics.toArgb
import androidx.core.content.res.ResourcesCompat
import app.parley.android.R
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.Dark
import app.parley.android.ui.theme.Light
import kotlin.math.max
import kotlin.math.min

/**
 * The widgets' faces, drawn by hand as one picture each: a widget is another app's (the launcher's) to show, and drawn here it has
 * Parley's own letters, glass and corners on every phone. Sizes are in dp, times [d].
 */
internal class WidgetArt(private val context: Context, private val d: Float) {
    class Shot(val photo: Bitmap, val name: String, val face: Bitmap, val line: String = "")
    /** A line of what's next: its colour, or its plan's picture, its name and when it is. */
    class Next(val tint: Int, val title: String, val whenWords: String, val picture: Bitmap? = null, val short: String = whenWords)

    private val font = ResourcesCompat.getFont(context, R.font.inter)
    private val soft = Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG or Paint.DITHER_FLAG)

    private fun words(size: Float, weight: Int, colour: Int, tight: Float = -0.015f) = TextPaint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG).apply {
        typeface = font; fontVariationSettings = "'wght' $weight"; textSize = size * d; color = colour; letterSpacing = tight
    }

    /** One line, cut with an ellipsis where it doesn't fit. Its width. */
    private fun Canvas.say(text: String, x: Float, base: Float, room: Float, p: TextPaint): Float {
        val s = TextUtils.ellipsize(text, p, room, TextUtils.TruncateAt.END).toString()
        val rtl = android.text.BidiFormatter.getInstance().isRtl(s) && context.resources.configuration.layoutDirection == android.view.View.LAYOUT_DIRECTION_RTL
        val w = p.measureText(s)
        drawText(s, if (rtl) x + room - w else x, base, p)
        return w
    }

    private fun Canvas.cover(b: Bitmap, into: RectF, r: Float) {
        val k = max(into.width() / b.width, into.height() / b.height)
        val m = Matrix().apply { setScale(k, k); postTranslate(into.left + (into.width() - b.width * k) / 2, into.top + (into.height() - b.height * k) / 2) }
        soft.shader = BitmapShader(b, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP).apply { setLocalMatrix(m) }
        drawRoundRect(into, r, r, soft)
        soft.shader = null
    }

    private fun Canvas.disc(b: Bitmap, cx: Float, cy: Float, r: Float) = cover(b, RectF(cx - r, cy - r, cx + r, cy + r), r)

    private fun Canvas.icon(i: LineIcon, cx: Float, cy: Float, size: Float, colour: Int, stroke: Float = 2f, fill: Boolean = false) {
        val k = size * d / 24f
        save(); translate(cx - size * d / 2, cy - size * d / 2); scale(k, k)
        val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = colour; style = if (fill) Paint.Style.FILL_AND_STROKE else Paint.Style.STROKE; strokeWidth = stroke; strokeCap = Paint.Cap.ROUND; strokeJoin = Paint.Join.ROUND }
        i.paths.forEach { drawPath(it.asAndroidPath(), p) }
        restore()
    }

    /** A round key of clear glass over what is drawn already: softened behind it, a little brighter, lit along its top edge. */
    private fun Canvas.glassKey(under: Bitmap, cx: Float, cy: Float, r: Float, i: LineIcon) {
        val src = Rect(max(0, (cx - r * 1.4f).toInt()), max(0, (cy - r * 1.4f).toInt()), min(under.width, (cx + r * 1.4f).toInt()), min(under.height, (cy + r * 1.4f).toInt()))
        val behind = softened(Bitmap.createBitmap(under, src.left, src.top, src.width(), src.height()), 24, 2)
        save()
        clipPath(Path().apply { addCircle(cx, cy, r, Path.Direction.CW) })
        drawBitmap(behind, null, src, soft)
        drawColor(0x38FFFFFF)
        drawPaint(Paint().apply { shader = LinearGradient(0f, cy - r, 0f, cy + r, 0x40FFFFFF, 0x05FFFFFF, Shader.TileMode.CLAMP) })
        restore()
        drawCircle(cx, cy, r - 0.5f * d, Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE; strokeWidth = d; shader = LinearGradient(0f, cy - r, 0f, cy + r, 0x99FFFFFF.toInt(), 0x26FFFFFF, Shader.TileMode.CLAMP) })
        icon(i, cx, cy, r / d * 0.92f, -1, 2.1f)
    }

    private fun page(w: Int, h: Int) = Bitmap.createBitmap(max(1, w), max(1, h), Bitmap.Config.ARGB_8888)
    private fun corner(w: Int, h: Int) = min(28f * d, min(w, h) * 0.22f)

    /** The newest photo, filling the widget; on a wide one, the others' newest beside it. */
    fun photos(w: Int, h: Int, shots: List<Shot>): Bitmap {
        val out = page(w, h); val g = Canvas(out)
        val first = shots.first()
        val r = corner(w, h); val gap = 5f * d
        val wide = w > h * 1.55f
        val keyR = 20f * d
        if (wide && shots.size > 1) {
            // The rest in twos, in squares half as tall.
            val tile = (h - gap) / 2
            val cols = max(1, min((shots.size) / 2, ((w - h * 0.9f) / (tile + gap)).toInt()))
            val main = RectF(0f, 0f, w - cols * (tile + gap), h.toFloat())
            g.photo(first, main, r, big = true)
            for (k in 0 until cols * 2) {
                val x = main.right + gap + (k / 2) * (tile + gap); val y = (k % 2) * (tile + gap)
                val box = RectF(x, y, x + tile, y + tile)
                val s = shots.getOrNull(k + 1)
                if (s != null) g.photo(s, box, r * 0.72f, big = false)
                else g.cover(softened(first.photo), box, r * 0.72f)
            }
        } else if (wide) {
            // One photo on a wide widget: whole at the start, its own colours carried on beside it with whose it is.
            val all = RectF(0f, 0f, w.toFloat(), h.toFloat())
            g.cover(softened(first.photo), all, r)
            soft.color = 0x47000000; g.drawRoundRect(all, r, r, soft); soft.color = -1
            g.cover(first.photo, RectF(0f, 0f, h.toFloat(), h.toFloat()), r)
            val x = h + 18f * d; val room = w - x - 16f * d
            g.disc(first.face, x + 18f * d, 34f * d, 18f * d)
            g.say(first.name, x, 80f * d, room, words(20f, 700, -1))
            if (first.line.isNotEmpty()) g.say(first.line, x, 102f * d, room, words(14f, 450, 0xD9FFFFFF.toInt()))
        } else g.photo(first, RectF(0f, 0f, w.toFloat(), h.toFloat()), r, big = true, room = keyR * 2 + 16f * d)
        g.glassKey(out.copy(Bitmap.Config.ARGB_8888, false), if (wide && shots.size > 1) w - keyR - 10f * d else w - keyR - 10f * d, h - keyR - 10f * d, keyR, Lucide.camera)
        return out
    }

    private fun Canvas.photo(s: Shot, box: RectF, r: Float, big: Boolean, room: Float = 0f) {
        cover(s.photo, box, r)
        save(); clipPath(Path().apply { addRoundRect(box, r, r, Path.Direction.CW) })
        drawPaint(Paint().apply { shader = LinearGradient(0f, box.bottom - box.height() * 0.5f, 0f, box.bottom, 0, if (big) 0x8C000000.toInt() else 0x59000000, Shader.TileMode.CLAMP) })
        restore()
        val fr = (if (big) 15f else 11f) * d; val inX = (if (big) 12f else 8f) * d
        val cx = box.left + inX + fr; val cy = box.bottom - inX - fr
        drawCircle(cx, cy, fr + 1.6f * d, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = -1 })
        disc(s.face, cx, cy, fr)
        if (!big) return
        val x = cx + fr + 8f * d; val wide = box.right - x - room - 6f * d
        val name = words(15f, 680, -1).apply { setShadowLayer(6f * d, 0f, d, 0x59000000) }
        if (s.line.isEmpty()) say(s.name, x, cy + 5.4f * d, wide, name)
        else { say(s.name, x, cy - 1.5f * d, wide, name); say(s.line, x, cy + 13.5f * d, wide, words(12.5f, 480, 0xE6FFFFFF.toInt()).apply { setShadowLayer(6f * d, 0f, d, 0x59000000) }) }
    }

    /** Faces in a row, each over the edge of the last, in white rims. */
    fun faces(list: List<Bitmap>): Bitmap {
        val r = 15f * d; val rim = 2f * d; val step = r * 1.5f
        val out = page((2 * (r + rim) + step * (list.size - 1)).toInt(), (2 * (r + rim)).toInt()); val g = Canvas(out)
        list.forEachIndexed { i, f -> val x = r + rim + i * step; g.drawCircle(x, r + rim, r + rim, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = -1 }); g.disc(f, x, r + rim, r) }
        return out
    }

    private fun Canvas.paper(w: Int, h: Int, dark: Boolean) {
        val r = corner(w, h); val all = RectF(0f, 0f, w.toFloat(), h.toFloat())
        val p = Paint(Paint.ANTI_ALIAS_FLAG or Paint.DITHER_FLAG)
        p.shader = LinearGradient(0f, 0f, 0f, h.toFloat(), if (dark) 0xFF24211D.toInt() else 0xFFFFFDF9.toInt(), if (dark) 0xFF171512.toInt() else 0xFFF1ECE2.toInt(), Shader.TileMode.CLAMP)
        drawRoundRect(all, r, r, p)
    }

    /** Before the first photo: Parley's own picture for photos on its paper, the people chosen so far, and the key that starts it. */
    fun empty(w: Int, h: Int, dark: Boolean, faces: List<Bitmap>): Bitmap {
        val out = page(w, h); val g = Canvas(out)
        g.paper(w, h, dark)
        val art = android.graphics.BitmapFactory.decodeResource(context.resources, if (dark) R.drawable.empty_photos_night else R.drawable.empty_photos)
        val side = min(w, h) * 0.72f
        val k = side / max(art.width, art.height)
        val x = (w - art.width * k) / 2; val y = (h - art.height * k) / 2 - 6f * d
        g.drawBitmap(art, null, RectF(x, y, x + art.width * k, y + art.height * k), soft)
        faces.take(4).forEachIndexed { i, f ->
            val r = 13f * d; val cx = 12f * d + r + i * r * 1.45f; val cy = h - 12f * d - r
            g.drawCircle(cx, cy, r + 1.8f * d, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = if (dark) 0xFF1B1916.toInt() else 0xFFF4EFE6.toInt() })
            g.disc(f, cx, cy, r)
        }
        val r = 20f * d; val cx = w - r - 10f * d; val cy = h - r - 10f * d
        g.drawCircle(cx, cy, r, Paint(Paint.ANTI_ALIAS_FLAG).apply { color = (if (dark) Dark else Light).foreground.toArgb() })
        g.icon(if (faces.isEmpty()) Lucide.userPlus else Lucide.camera, cx, cy, 19f, (if (dark) Dark else Light).background.toArgb(), 2.1f)
        return out
    }

    /**
     * What's next: today's weekday and number, and the next things on, each with its chat's colour or its plan's picture. A small one
     * has the date over the first of them; a wide one has it down the side.
     */
    fun next(w: Int, h: Int, dark: Boolean, weekday: String, number: String, list: List<Next>, free: String): Bitmap {
        // (Its ground is the widget's own, under it: this is only what is written on it.)
        val out = page(w, h); val g = Canvas(out)
        val c = if (dark) Dark else Light
        val ink = c.foreground.toArgb(); val quiet = c.mutedForeground.toArgb(); val red = c.danger.toArgb()
        val pad = 16f * d
        val wide = w > h * 1.45f
        val day = words(13.5f, 650, red, 0f)
        val big = words(if (h < 130 * d) 34f else 42f, 620, ink, -0.045f)
        val dayBase = pad + 11f * d
        g.say(weekday, pad, dayBase, w - pad * 2, day)
        g.drawText(number, pad - 1.5f * d, dayBase + big.textSize * 0.93f, big)
        val x = if (wide) pad + max(big.measureText("28"), day.measureText(weekday)) + 22f * d else pad
        val top = if (wide) pad - 2f * d else dayBase + big.textSize * 0.93f + 13f * d
        val room = w - x - pad
        val rowH = 42f * d
        val rows = max(1, ((h - top - pad + 8f * d) / rowH).toInt())
        if (list.isEmpty()) {
            g.say(free, x, if (wide) h / 2f + 5f * d else h - pad - 2f * d, room, words(15f, 480, quiet))
            return out
        }
        var y = if (wide) top + max(0f, (h - top - pad - min(rows, list.size) * rowH + 6f * d) / 2) else if (h > 260 * d) top + 6f * d else h - pad - min(rows, list.size) * rowH + 6f * d
        for (n in list.take(rows)) {
            val tall = 34f * d
            val tx: Float
            // (A small one has no room for a plan's picture and its name both.)
            if (n.picture != null && w > 230 * d) { g.cover(n.picture, RectF(x, y, x + tall, y + tall), 10f * d); tx = x + tall + 10f * d }
            else { soft.color = n.tint; g.drawRoundRect(RectF(x, y + d, x + 4f * d, y + tall - d), 2f * d, 2f * d, soft); soft.color = -1; tx = x + 13f * d }
            g.say(n.title, tx, y + 14.5f * d, room - (tx - x), words(14.5f, 620, ink))
            g.say(if (w > 230 * d) n.whenWords else n.short, tx, y + 30.5f * d, room - (tx - x), words(12.5f, 460, quiet, 0f))
            y += rowH
        }
        return out
    }
}

/** A picture out of focus: made small, evened out there with a few passes of a box, and drawn back up. */
internal fun softened(b: Bitmap, side: Int = 48, reach: Int = 5): Bitmap {
    val w = side; val h = max(1, side * b.height / b.width)
    val small = Bitmap.createScaledBitmap(Bitmap.createScaledBitmap(b, w * 3, h * 3, true), w, h, true).copy(Bitmap.Config.ARGB_8888, true)
    val from = IntArray(w * h); val to = IntArray(w * h)
    small.getPixels(from, 0, w, 0, 0, w, h)
    fun pass(src: IntArray, out: IntArray, across: Boolean) {
        val n = if (across) w else h; val lines = if (across) h else w
        for (l in 0 until lines) for (i in 0 until n) {
            var r = 0; var g = 0; var bl = 0
            for (k in -reach..reach) { val j = (i + k).coerceIn(0, n - 1); val p = src[if (across) l * w + j else j * w + l]; r += (p shr 16) and 255; g += (p shr 8) and 255; bl += p and 255 }
            val c = reach * 2 + 1
            out[if (across) l * w + i else i * w + l] = (255 shl 24) or ((r / c) shl 16) or ((g / c) shl 8) or (bl / c)
        }
    }
    repeat(3) { pass(from, to, true); pass(to, from, false) }
    small.setPixels(from, 0, w, 0, 0, w, h)
    return Bitmap.createScaledBitmap(small, w * 4, h * 4, true)
}
