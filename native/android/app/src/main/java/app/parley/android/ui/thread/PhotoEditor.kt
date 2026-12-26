package app.parley.android.ui.thread

import app.parley.android.ui.components.metal
import app.parley.android.ui.components.Stage
import app.parley.android.ui.components.hinted
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas as ACanvas
import android.graphics.Paint
import android.graphics.Path as APath
import android.graphics.Typeface
import android.net.Uri
import android.os.Build
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandHorizontally
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.shrinkHorizontally
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.calculateCentroid
import androidx.compose.foundation.gestures.calculatePan
import androidx.compose.foundation.gestures.calculateRotation
import androidx.compose.foundation.gestures.calculateZoom
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.waitForUpOrCancellation
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.clickable
import androidx.compose.runtime.derivedStateOf
import androidx.compose.ui.unit.Density
import androidx.compose.animation.expandVertically
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.scale
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.input.pointer.AwaitPointerEventScope
import androidx.compose.ui.input.pointer.PointerInputChange
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalSoftwareKeyboardController
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextRange
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.TextFieldValue
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.res.ResourcesCompat
import app.parley.android.R
import app.parley.android.data.Photos
import app.parley.android.data.StripMetadata
import app.parley.android.data.t
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.components.glassSource
import androidx.compose.ui.geometry.isSpecified
import androidx.compose.foundation.layout.RowScope
import app.parley.android.ui.updates.StageButton
import app.parley.android.ui.updates.StoryTool
import app.parley.android.ui.updates.glassDark
import app.parley.android.ui.updates.ridesOnKeys
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.Inter
import app.parley.android.ui.theme.P
import app.parley.android.ui.updates.ColourPicker
import app.parley.android.ui.updates.inkOf
import app.parley.android.ui.updates.lightness
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.ByteArrayOutputStream
import kotlin.math.abs
import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sin

/*
 * photo-editor.tsx, on the phone: the editor that opens after picking one photo to send or share. Crop to any shape, zoom
 * in, turn it a quarter at a time, draw on it, write on it, put emoji on it, add a caption or make it view once, and send.
 * What goes is the edited picture, drawn at most 1280 pixels on its longer side (2560 with HD), WebP where the phone writes
 * it, with nothing from the camera kept.
 *
 * Drawings and text are kept in the photo's own pixels, as it was taken (before any turn), so they stay where they were put
 * through a crop, a turn or a zoom, and they are drawn into the picture at its full size when it is sent.
 */

/** The edited picture, ready to go, with what goes with it. */
class EditedPhoto(val photo: Photos.Prepared, val caption: String, val viewOnce: Boolean, val mentions: List<uniffi.parley_core.Person> = emptyList())

// ----- What the editor holds -----

// A part of the turned picture, in 0–1 units of it.
private data class Rc(val x: Float, val y: Float, val w: Float, val h: Float)

// While cropping: the part kept (crop) and the part of the picture on screen (view). The view has the picture's own shape,
// a 1/zoom share of each side, so zooming in shows less of the picture larger while the crop frame keeps its place.
private data class Frame(val crop: Rc, val view: Rc)

private data class Pt(val x: Float, val y: Float)

// One stroke: its points in the photo's pixels and its width in the same pixels. `tool` is its kind of ink.
private class InkStroke(val id: Int, val color: String, val width: Float, val points: MutableList<Pt>, val tool: String)

// A piece of text (or an emoji sticker) on the photo: (x, y) its middle and `size` its letters' size, in the photo's pixels;
// `angle` turns it (radians), and `wrap` is the widest a line gets, in units of its size.
private data class Mark(
    val id: Int, val text: String, val color: String, val style: String, val font: String,
    val x: Float, val y: Float, val size: Float, val angle: Float, val wrap: Float, val sticker: Boolean = false,
)

private data class Marks(val strokes: List<InkStroke>, val texts: List<Mark>)

// The editor as it was before one edit, for Undo. `kind` says what the edit was, so Undo while drawing takes back strokes only.
private class Snap(val rotation: Int, val frame: Frame, val marks: Marks, val kind: String, val place: Place)

// Where the photo sits on a story's card: how much larger than it first fits, and how far its middle is off the card's, in card widths.
private data class Place(val zoom: Float = 1f, val dx: Float = 0f, val dy: Float = 0f)
private val MIDDLE = Place()
private const val CARD_SHAPE = 9f / 16f

private val FULL = Rc(0f, 0f, 1f, 1f)
private val START = Frame(FULL, FULL)
private val NO_MARKS = Marks(emptyList(), emptyList())
private const val MIN_CROP_DP = 44f
private const val MAX_ZOOM = 5f
private const val ZOOM_STEP = 0.25f
private const val MAX_HISTORY = 200
private const val MAX_TEXT = 300
private const val PEN_MIN = 3f
private const val PEN_MAX = 36f
internal const val TEXT_MIN = 16f
internal const val TEXT_MAX = 96f
internal const val TEXT_START = 34f
internal const val LINE_EM = 1.25f
internal const val WRAP_EM = 11f
internal const val OUTLINE_EM = 0.16f
internal const val BOX_X = 0.42f
internal const val BOX_Y = 0.2f
internal const val BOX_R = 0.36f
internal const val PLAIN_X = 0.12f
internal const val PLAIN_Y = 0.06f
internal const val INK = "#161514"
private const val HIGHLIGHT_ALPHA = 0.45f
private val NIB_ANGLE = -Math.PI.toFloat() / 4.5f
private const val NIB_THICK = 0.16f
private val INK_WIDTH = mapOf("pen" to 1f, "marker" to 2.2f, "highlighter" to 3.2f, "ruler" to 1f)
private val DRAW_TOOLS = listOf("pen", "marker", "highlighter", "ruler", "eraser")
private val STAGE = Color(0xFF0D0D0C)
internal val SWATCHES = listOf("white" to "#ffffff", "black" to "#161514", "red" to "#f03e3e", "orange" to "#ff8a1c", "green" to "#2fb36d", "blue" to "#2f74f0", "purple" to "#9452f0")
private val TEXT_FONTS = listOf("sans", "serif", "rounded", "mono", "impact", "hand")
private val TEXT_STYLES = listOf("plain", "box", "outline")
private val RAINBOW = listOf(0xFFFF3B30, 0xFFFF9500, 0xFFFFCC00, 0xFF34C759, 0xFF5AC8FA, 0xFF007AFF, 0xFFAF52DE, 0xFFFF2D55, 0xFFFF3B30).map { Color(it) }
private val SLIDE = CubicBezierEasing(0.32f, 0.72f, 0f, 1f)

// A CSS conic gradient starts at the top; a sweep starts at the right: turned a quarter back to match.
private fun androidx.compose.ui.graphics.drawscope.DrawScope.conic() = rotate(-90f) { drawCircle(Brush.sweepGradient(RAINBOW)) }

private fun clampF(v: Float, lo: Float, hi: Float) = min(hi, max(lo, v))
private fun mid(a: Pt, b: Pt) = Pt((a.x + b.x) / 2, (a.y + b.y) / 2)
private fun deg(rad: Float) = rad * 180f / Math.PI.toFloat()
private fun rad(deg: Float) = deg * Math.PI.toFloat() / 180f

// ----- The picture's geometry (the same turns as the website's place()) -----

private fun rotatedSize(w: Int, h: Int, rotation: Int): Pair<Float, Float> = if (rotation % 180 != 0) h.toFloat() to w.toFloat() else w.toFloat() to h.toFloat()

// The crop turns with the picture: a quarter turn clockwise maps (x, y) to (1 - y, x).
private fun rotateRect(r: Rc) = Rc(1 - r.y - r.h, r.x, r.h, r.w)

private fun turned(W: Float, H: Float, rotation: Int, p: Pt): Pt = when (rotation) {
    90 -> Pt((H - p.y) / H, p.x / W)
    180 -> Pt((W - p.x) / W, (H - p.y) / H)
    270 -> Pt(p.y / H, (W - p.x) / W)
    else -> Pt(p.x / W, p.y / H)
}

private fun unturned(W: Float, H: Float, rotation: Int, u: Pt): Pt = when (rotation) {
    90 -> Pt(u.y * W, H - u.x * H)
    180 -> Pt(W - u.x * W, H - u.y * H)
    270 -> Pt(W - u.y * W, u.x * H)
    else -> Pt(u.x * W, u.y * H)
}

// Inside the picture, and at least the smallest size a frame can be.
private fun insidePicture(r: Rc, minW: Float, minH: Float): Rc {
    var x0 = max(0f, r.x); var y0 = max(0f, r.y)
    var x1 = min(1f, r.x + r.w); var y1 = min(1f, r.y + r.h)
    if (x1 - x0 < minW) { val cx = clampF((x0 + x1) / 2, minW / 2, 1 - minW / 2); x0 = cx - minW / 2; x1 = cx + minW / 2 }
    if (y1 - y0 < minH) { val cy = clampF((y0 + y1) / 2, minH / 2, 1 - minH / 2); y0 = cy - minH / 2; y1 = cy + minH / 2 }
    return Rc(x0, y0, x1 - x0, y1 - y0)
}

// The view kept inside the picture and around the crop, no smaller than the most zoom allows.
private fun viewAround(v: Rc, c: Rc): Rc {
    val side = clampF(v.w, maxOf(c.w, c.h, 1 / MAX_ZOOM), 1f)
    return Rc(clampF(v.x, max(0f, c.x + c.w - side), min(1 - side, c.x)), clampF(v.y, max(0f, c.y + c.h - side), min(1 - side, c.y)), side, side)
}

// Zooms to `zoom` about the point (px, py) of the picture, which stays where it is on screen; the crop frame keeps its place.
private fun zoomAbout(f: Frame, zoom: Float, px: Float, py: Float, minW: Float, minH: Float): Frame {
    val side = 1 / clampF(zoom, 1f, MAX_ZOOM)
    val k = side / f.view.w
    fun sc(r: Rc) = Rc(px + (r.x - px) * k, py + (r.y - py) * k, r.w * k, r.h * k)
    val crop = insidePicture(sc(f.crop), minW * side, minH * side)
    return Frame(crop, viewAround(sc(f.view), crop))
}

// Moves the picture under the frame by (dx, dy) of the picture, as far as the picture goes.
private fun panBy(f: Frame, dx: Float, dy: Float): Frame {
    val sx = clampF(dx, -f.view.x, 1 - f.view.x - f.view.w)
    val sy = clampF(dy, -f.view.y, 1 - f.view.y - f.view.h)
    return Frame(f.crop.copy(x = f.crop.x + sx, y = f.crop.y + sy), f.view.copy(x = f.view.x + sx, y = f.view.y + sy))
}

// The largest box of a given shape that fits in an area.
private fun fit(w: Float, h: Float, maxW: Float, maxH: Float): Pair<Float, Float> {
    val s = min(maxW / w, maxH / h)
    return max(1f, w * s) to max(1f, h * s)
}

// The part of the (turned) picture's own plane a story's card shows, in shares of the picture: past its edges too, where the card
// shows its ground. A photo near the card's shape fills it; any other is seen whole, as wide or as tall as the card.
private fun cardRegion(crop: Rc, rw: Float, rh: Float, p: Place): Rc {
    val cw = crop.w * rw; val ch = crop.h * rh
    val fills = cw / ch in 0.5f..0.68f
    val w = (if (fills) min(cw, ch * CARD_SHAPE) else max(cw, ch * CARD_SHAPE)) / p.zoom
    val h = w / CARD_SHAPE
    val cx = (crop.x + crop.w / 2) * rw - p.dx * w
    val cy = (crop.y + crop.h / 2) * rh - p.dy * w
    return Rc((cx - w / 2) / rw, (cy - h / 2) / rh, w / rw, h / rh)
}

// The photo moved on the card with what is drawn and written left where it is: each mark is put where it was seen.
private fun stay(marks: Marks, W: Float, H: Float, rotation: Int, from: Rc, to: Rc): Marks {
    val k = to.w / from.w
    fun at(p: Pt): Pt {
        val u = turned(W, H, rotation, p)
        return unturned(W, H, rotation, Pt(to.x + (u.x - from.x) / from.w * to.w, to.y + (u.y - from.y) / from.h * to.h))
    }
    return Marks(
        marks.strokes.map { s -> InkStroke(s.id, s.color, s.width * k, s.points.mapTo(ArrayList(s.points.size)) { at(it) }, s.tool) },
        marks.texts.map { m -> val c = at(Pt(m.x, m.y)); m.copy(x = c.x, y = c.y, size = m.size * k) },
    )
}

// The card's ground, taken from the photo: the colour along its top and along its foot, a little deeper.
private fun groundOf(bmp: Bitmap, rotation: Int): Pair<Int, Int> {
    val row = Bitmap.createScaledBitmap(bmp, 9, 9, true)
    fun mean(along: Int): Int {
        var r = 0; var g = 0; var b = 0
        for (i in 0 until 9) {
            val p = when (rotation) { 90 -> row.getPixel(along, i); 180 -> row.getPixel(i, 8 - along); 270 -> row.getPixel(8 - along, i); else -> row.getPixel(i, along) }
            r += android.graphics.Color.red(p); g += android.graphics.Color.green(p); b += android.graphics.Color.blue(p)
        }
        return android.graphics.Color.rgb((r / 9 * 0.72f).toInt(), (g / 9 * 0.72f).toInt(), (b / 9 * 0.72f).toInt())
    }
    return mean(0) to mean(8)
}

// ----- Painting, in the photo's own pixels -----

/** The faces a text can be set in, as the website's TEXT_FONTS: the app's own files where it has them. */
internal object Faces {
    private val cache = HashMap<String, Typeface>()
    fun of(context: Context, font: String): Typeface = cache.getOrPut(font) {
        fun res(id: Int) = runCatching { ResourcesCompat.getFont(context, id) }.getOrNull()
        when (font) {
            "serif" -> res(R.font.status_serif) ?: Typeface.create(Typeface.SERIF, Typeface.BOLD)
            "rounded" -> Typeface.create("sans-serif", Typeface.BOLD)
            "mono" -> res(R.font.status_mono) ?: Typeface.create(Typeface.MONOSPACE, Typeface.BOLD)
            "impact" -> res(R.font.status_condensed) ?: Typeface.create("sans-serif-condensed", Typeface.BOLD)
            "hand" -> res(R.font.status_hand) ?: Typeface.create("cursive", Typeface.BOLD)
            else -> res(R.font.inter) ?: Typeface.DEFAULT_BOLD
        }
    }
}

private fun argb(hex: String): Int = (inkOf(hex) ?: Color.White).toArgb()
private fun isSwatch(c: String) = SWATCHES.any { it.second.equals(c, ignoreCase = true) }

// The ink that reads on a colour: dark on white and on light colours of your own, white on the rest.
internal fun contrastOf(c: String): String = if (c.equals("#ffffff", true) || (!isSwatch(c) && lightness(inkOf(c) ?: Color.Black) > 0.5f)) INK else "#ffffff"
internal fun inkFor(style: String, color: String) = if (style == "box") contrastOf(color) else color

private class Layout(val lines: List<String>, val lineH: Float, val w: Float, val h: Float, val outerW: Float, val outerH: Float)

private fun textPaint(context: Context, m: Mark): Paint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.SUBPIXEL_TEXT_FLAG).apply {
    val sans = m.font == "sans" || m.font.isEmpty()
    // Inter at 700 as the website draws text, with Parley's emoji behind it: an emoji grown across a photo stays sharp.
    if (sans && android.os.Build.VERSION.SDK_INT >= 33) typeface = app.parley.android.ui.theme.EmojiFace.typeface(context, 700)
    else {
        typeface = Faces.of(context, m.font)
        // Inter is one variable file: its weight is set on the axis.
        if (sans) fontVariationSettings = "'wght' 700"
    }
    textSize = m.size
    textAlign = Paint.Align.CENTER
}

// A text's lines, broken where the next word no longer fits (a word longer than a line is broken where it reaches the edge).
private fun wrapText(p: Paint, text: String, max: Float): List<String> {
    val out = ArrayList<String>()
    fun fits(s: String) = p.measureText(s) <= max
    for (para in text.split("\n")) {
        var line = ""
        for (word in para.split(" ")) {
            val next = if (line.isEmpty()) word else "$line $word"
            if (fits(next)) { line = next; continue }
            if (line.isNotEmpty()) out.add(line)
            var rest = word.codePoints().toArray().map { String(Character.toChars(it)) }
            while (rest.size > 1 && !fits(rest.joinToString(""))) {
                var n = rest.size - 1
                while (n > 1 && !fits(rest.subList(0, n).joinToString(""))) n -= 1
                out.add(rest.subList(0, n).joinToString(""))
                rest = rest.subList(n, rest.size)
            }
            line = rest.joinToString("")
        }
        out.add(line)
    }
    return out
}

/**
 * Picture stickers on a photo (the sticker panel's packs, Plus's sets and one's own): the mark's text is "art:<key>" and the
 * picture is kept here by that key, read once when it is added. Drawn as a square of the mark's size, like an emoji sticker.
 */
internal object EditorArt {
    val kept = java.util.concurrent.ConcurrentHashMap<String, android.graphics.Bitmap>()
    suspend fun load(pick: StickerPick): String? {
        val key = when (pick) { is StickerPick.Pack -> "p:" + pick.id; is StickerPick.Plus -> "x:" + pick.id; is StickerPick.Picture -> "o:" + pick.id }
        if (kept.containsKey(key)) return key
        val bmp = when (pick) {
            is StickerPick.Picture -> kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { android.graphics.BitmapFactory.decodeFile(StickerShelf.file(pick.id).path) }.getOrNull() }
            is StickerPick.Pack -> app.parley.android.ParleyApp.instance.repo.picture(StickerArt.stillPath(pick.id), 512)
            is StickerPick.Plus -> app.parley.android.ParleyApp.instance.repo.picture(StickerArt.stillPath(pick.id), 512)
        } ?: return null
        kept[key] = bmp
        return key
    }
}

private fun artOf(m: Mark): android.graphics.Bitmap? = if (m.text.startsWith("art:")) EditorArt.kept[m.text.removePrefix("art:")] else null

private fun layoutText(context: Context, m: Mark): Layout {
    if (m.text.startsWith("art:")) return Layout(emptyList(), m.size, m.size, m.size, m.size * 1.1f, m.size * 1.1f)
    val p = textPaint(context, m)
    val lineH = m.size * LINE_EM
    val lines = wrapText(p, m.text, m.wrap * m.size)
    val w = max(m.size * 0.5f, lines.maxOfOrNull { p.measureText(it) } ?: 0f)
    val h = lines.size * lineH
    val (px, py) = if (m.style == "box") BOX_X to BOX_Y else PLAIN_X to PLAIN_Y
    return Layout(lines, lineH, w, h, w + px * 2 * m.size, h + py * 2 * m.size)
}

// A text drawn with its middle at the canvas's origin, turned by its own angle.
private fun paintTextAt(c: ACanvas, context: Context, m: Mark) {
    if (m.text.startsWith("art:")) {
        val art = artOf(m) ?: return
        c.save()
        c.rotate(deg(m.angle))
        val k = m.size / max(art.width, art.height).toFloat()
        val w = art.width * k; val h = art.height * k
        c.drawBitmap(art, null, android.graphics.RectF(-w / 2, -h / 2, w / 2, h / 2), Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG))
        c.restore()
        return
    }
    val L = layoutText(context, m)
    c.save()
    c.rotate(deg(m.angle))
    if (m.style == "box") {
        val fill = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = argb(m.color) }
        c.drawRoundRect(-L.outerW / 2, -L.outerH / 2, L.outerW / 2, L.outerH / 2, BOX_R * m.size, BOX_R * m.size, fill)
    }
    val p = textPaint(context, m).apply { color = argb(inkFor(m.style, m.color)) }
    if (m.style == "plain" && !m.color.equals(INK, true) && !m.sticker) p.setShadowLayer(m.size * 0.18f, 0f, m.size * 0.03f, 0x59000000)
    val fm = p.fontMetrics
    val base = -(fm.ascent + fm.descent) / 2
    val at = { i: Int -> -L.h / 2 + (i + 0.5f) * L.lineH + base }
    if (m.style == "outline") {
        // The outline goes under the letters, so it frames them without eating into them.
        val o = Paint(p).apply { clearShadowLayer(); style = Paint.Style.STROKE; strokeWidth = m.size * OUTLINE_EM; strokeJoin = Paint.Join.ROUND; color = argb(contrastOf(m.color)) }
        L.lines.forEachIndexed { i, line -> c.drawText(line, 0f, at(i), o) }
    }
    L.lines.forEachIndexed { i, line -> c.drawText(line, 0f, at(i), p) }
    c.restore()
}

// A stroke, smoothed: straight to the middle of its first two points, a curve through each point to the middle of the next
// pair, then straight to its last. A marker is a felt tip held at a slant: broad one way and fine the other.
private fun paintStroke(c: ACanvas, s: InkStroke) {
    val p = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        color = argb(s.color)
        if (s.tool == "highlighter") alpha = (255 * HIGHLIGHT_ALPHA).roundToInt()
        strokeCap = Paint.Cap.ROUND
        strokeJoin = Paint.Join.ROUND
    }
    val pts = s.points
    if (pts.isEmpty()) return
    if (s.tool == "marker") {
        p.style = Paint.Style.FILL_AND_STROKE
        p.strokeWidth = max(1f, s.width * NIB_THICK)
        val nx = cos(NIB_ANGLE) * s.width / 2
        val ny = sin(NIB_ANGLE) * s.width / 2
        val path = APath()
        fun chisel(a: Pt, b: Pt) {
            path.reset()
            path.moveTo(a.x + nx, a.y + ny); path.lineTo(b.x + nx, b.y + ny); path.lineTo(b.x - nx, b.y - ny); path.lineTo(a.x - nx, a.y - ny); path.close()
            c.drawPath(path, p)
        }
        if (pts.size == 1) chisel(pts[0], pts[0])
        for (i in 1 until pts.size) chisel(pts[i - 1], pts[i])
        return
    }
    if (pts.size == 1) {
        p.style = Paint.Style.FILL
        c.drawCircle(pts[0].x, pts[0].y, s.width / 2, p)
        return
    }
    p.style = Paint.Style.STROKE
    p.strokeWidth = s.width
    val path = APath()
    path.moveTo(pts[0].x, pts[0].y)
    val m0 = mid(pts[0], pts[1])
    path.lineTo(m0.x, m0.y)
    for (i in 1 until pts.size - 1) {
        val m = mid(pts[i], pts[i + 1])
        path.quadTo(pts[i].x, pts[i].y, m.x, m.y)
    }
    path.lineTo(pts.last().x, pts.last().y)
    c.drawPath(path, p)
}

// Sets a canvas up to draw in the photo's own pixels, showing one region of the turned picture across w by h.
private fun place(c: ACanvas, w: Float, h: Float, bmp: Bitmap, rotation: Int, region: Rc) {
    val (rw, rh) = rotatedSize(bmp.width, bmp.height, rotation)
    c.scale(w / (region.w * rw), h / (region.h * rh))
    c.translate(-region.x * rw, -region.y * rh)
    when (rotation) {
        90 -> { c.translate(rw, 0f); c.rotate(90f) }
        180 -> { c.translate(rw, rh); c.rotate(180f) }
        270 -> { c.translate(0f, rh); c.rotate(-90f) }
    }
}

// Draws one region of the turned picture at w by h, with the drawings and text on it, in the order they were made.
private fun paintPicture(c: ACanvas, context: Context, bmp: Bitmap, rotation: Int, region: Rc, w: Float, h: Float, marks: Marks, live: InkStroke?, hide: Int?, crop: Rc? = null, ground: Pair<Int, Int>? = null) {
    if (ground != null) c.drawRect(0f, 0f, w, h, Paint().apply { isDither = true; shader = android.graphics.LinearGradient(0f, 0f, 0f, h, ground.first, ground.second, android.graphics.Shader.TileMode.CLAMP) })
    c.save()
    // On a card, only the part kept shows, however much of the card is past it.
    if (crop != null) {
        c.save()
        c.clipRect((crop.x - region.x) / region.w * w, (crop.y - region.y) / region.h * h, (crop.x + crop.w - region.x) / region.w * w, (crop.y + crop.h - region.y) / region.h * h)
    }
    if (crop != null) c.save()
    place(c, w, h, bmp, rotation, region)
    c.drawBitmap(bmp, 0f, 0f, Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG))
    if (crop != null) { c.restore(); c.restore(); place(c, w, h, bmp, rotation, region) }
    val layers = (marks.strokes.map { it.id to (it as Any) } + marks.texts.map { it.id to (it as Any) }).sortedBy { it.first }
    for ((_, x) in layers) {
        if (x is InkStroke) paintStroke(c, x)
        else if (x is Mark && x.id != hide) { c.save(); c.translate(x.x, x.y); paintTextAt(c, context, x); c.restore() }
    }
    live?.let { paintStroke(c, it) }
    c.restore()
}

private fun distanceTo(s: InkStroke, p: Pt): Float {
    fun seg(a: Pt, b: Pt): Float {
        val dx = b.x - a.x; val dy = b.y - a.y
        val l = dx * dx + dy * dy
        val t = if (l == 0f) 0f else clampF(((p.x - a.x) * dx + (p.y - a.y) * dy) / l, 0f, 1f)
        return hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy))
    }
    val pts = s.points
    if (pts.size == 1) return hypot(p.x - pts[0].x, p.y - pts[0].y)
    var best = Float.MAX_VALUE
    for (i in 1 until pts.size) best = min(best, seg(pts[i - 1], pts[i]))
    return best
}

// ----- The editor's state -----

internal class Typing(val id: Int?, initial: String, color: String, style: String, font: String, px: Float, val startPx: Float) {
    var value by mutableStateOf(TextFieldValue(initial, TextRange(initial.length)))
    var color by mutableStateOf(color)
    var style by mutableStateOf(style)
    var font by mutableStateOf(font)
    var px by mutableFloatStateOf(px)
}

@Stable
private class Editor {
    /** The photo as it was taken, the filter over it with how much of it, and the photo through it (PhotoTone). */
    var raw by mutableStateOf<Bitmap?>(null)
    var tone by mutableStateOf<Pair<String, Float>?>(null)
    var toned by mutableStateOf<Bitmap?>(null)
    var tones by mutableStateOf<List<Pair<String?, Bitmap>>?>(null)
    val bmp: Bitmap? get() = (if (tone != null) toned else null) ?: raw
    var rotation by mutableIntStateOf(0)
    var frame by mutableStateOf(START)
    var marks by mutableStateOf(NO_MARKS)
    var spot by mutableStateOf(MIDDLE)
    val past = mutableStateListOf<Snap>()
    var cropping by mutableStateOf(false)
    var drawing by mutableStateOf(false)
    var stroking by mutableStateOf(false)
    var live: InkStroke? = null
    var liveTick by mutableIntStateOf(0)
    var brush by mutableStateOf("pen")
    var penColor by mutableStateOf(INK)
    var penSize by mutableFloatStateOf(8f)
    var colourOpen by mutableStateOf(false)
    var typing by mutableStateOf<Typing?>(null)
    var chosen by mutableStateOf<Int?>(null)
    var dragging by mutableStateOf<Int?>(null)
    var knob by mutableStateOf(false)
    var overBin by mutableStateOf(false)
    var look = Triple("#ffffff", "plain", "sans")
    var hd by mutableStateOf(false)
    var hint by mutableStateOf<Pair<Boolean, Long>?>(null)
    var viewOnce by mutableStateOf(false)
    var original by mutableStateOf(false)
    var caption by mutableStateOf("")
    var sending by mutableStateOf(false)
    var before: Pair<Int, Frame>? = null
    var nextId = 0
    /** A turn to be seen: the picture's width on screen before it, and the angle the turned picture starts at. */
    var turnFrom by mutableStateOf<Pair<Float, Float>?>(null)
    var turnStart = -90f
    /** Bumped by a change the picture should glide through (into and out of cropping, Undo, Reset) rather than jump to. */
    var morph by mutableIntStateOf(0)
    /** The picture's size on screen now, for a turn's start. */
    var shownW = 0f

    /** Turned to [to], seen to turn: from where it is now, the short way round. */
    fun turnTo(to: Int) {
        if (to == rotation) return
        var d = ((to - rotation) % 360 + 360) % 360
        if (d > 180) d -= 360
        turnFrom = shownW to 0f
        turnStart = -d.toFloat()
        rotation = to
    }

    fun snapshot(kind: String) = Snap(rotation, frame, marks, kind, spot)
    fun keep(s: Snap) {
        past.add(s)
        while (past.size > MAX_HISTORY) past.removeAt(0)
    }
    fun undo() {
        val last = past.removeLastOrNull() ?: return
        turnTo(last.rotation); frame = last.frame; marks = last.marks; spot = last.place
        morph++
    }
    val lastKind get() = past.lastOrNull()?.kind
    val edited get() = tone != null || rotation != 0 || spot != MIDDLE || frame.crop != FULL || marks.strokes.isNotEmpty() || marks.texts.isNotEmpty()
    fun setText(m: Mark) { marks = marks.copy(texts = marks.texts.map { if (it.id == m.id) m else it }) }
    fun removeText(id: Int) { marks = marks.copy(texts = marks.texts.filter { it.id != id }) }
}

// Where the picture is on the stage, and how its pixels map to the screen, as of the last layout.
private class Geo(
    val left: Float, val top: Float, val w: Float, val h: Float, val region: Rc, val scale: Float,
    val pw: Float, val ph: Float, val rotation: Int, val stageInRoot: Offset, val rootH: Float, val binY: Float,
) {
    fun toPhoto(o: Offset): Pt = unturned(pw, ph, rotation, Pt(region.x + (o.x - left) / w * region.w, region.y + (o.y - top) / h * region.h))
    fun onStage(p: Pt): Offset { val u = turned(pw, ph, rotation, p); return Offset(left + (u.x - region.x) / region.w * w, top + (u.y - region.y) / region.h * h) }
    fun pictureAt(f: Frame, o: Offset) = Pt(f.view.x + (o.x - left) / w * f.view.w, f.view.y + (o.y - top) / h * f.view.h)
}

/**
 * The photo editor. `allowViewOnce` offers view once (a chat); `footer` sits under the caption (who an update goes to).
 * `onSend` gets the finished picture; the editor stays open with a spinner on Send until it returns.
 */
@Composable
fun PhotoEditor(
    uri: Uri,
    allowViewOnce: Boolean,
    sendLabel: String,
    maxCaption: Int,
    initialCaption: String = "",
    allowOriginal: Boolean = false,
    keepOriginal: Boolean = false,
    initialHd: Boolean = false,
    /** A story's: its card, 9 by 16, what goes with the tools at its top (and how many), what stands over its caption, and the row under it that Send ends. */
    story: Boolean = false,
    extraTools: Int = 0,
    extra: (@Composable () -> Unit)? = null,
    foot: (@Composable (Float, @Composable () -> Unit) -> Unit)? = null,
    over: (@Composable () -> Unit)? = null,
    mentionPeople: List<uniffi.parley_core.Person> = emptyList(),
    onCancel: () -> Unit,
    onSend: suspend (EditedPhoto) -> Unit,
) {
    val context = LocalContext.current
    val density = LocalDensity.current.density
    val scope = rememberCoroutineScope()
    val st = remember { Editor().also { it.caption = initialCaption; it.original = allowOriginal && keepOriginal; it.hd = initialHd } }
    // Create, in the stickers: a photo through the maker, then on this photo like any sticker.
    val addOwnRef = remember { arrayOfNulls<(String) -> Unit>(1) }
    val makeOwn = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia()) { picked ->
        if (picked != null) StickerMaker.open(picked) { id -> addOwnRef[0]?.invoke(id) }
    }
    var failed by remember { mutableStateOf(false) }
    LaunchedEffect(uri) {
        val b = withContext(Dispatchers.Default) { Photos.decode(context, uri, Photos.HD) }
        if (b == null) failed = true else st.raw = b
    }
    LaunchedEffect(st.raw, st.tone) {
        val raw = st.raw ?: return@LaunchedEffect
        val (key, much) = st.tone ?: run { st.toned = null; return@LaunchedEffect }
        // A moment's wait, so sliding the amount makes the picture as it slows rather than for every step.
        delay(16)
        st.toned = withContext(Dispatchers.Default) { PhotoTone.over(raw, key, much) }
    }
    LaunchedEffect(st.hint) { if (st.hint != null) { delay(2200); st.hint = null } }

    fun startCrop() { st.chosen = null; st.before = st.rotation to st.frame; st.cropping = true; st.morph++ }
    fun finishCrop() {
        st.before?.let { (r, f) -> if (r != st.rotation || f != st.frame) { st.keep(Snap(r, f, st.marks, "transform", st.spot)); st.spot = MIDDLE } }
        st.before = null; st.cropping = false; st.morph++
    }
    fun cancelCrop() { st.before?.let { (r, f) -> st.turnTo(r); st.frame = f }; st.before = null; st.cropping = false; st.morph++ }
    fun openText(id: Int?, scale: Float) {
        st.chosen = null
        val m = id?.let { i -> st.marks.texts.firstOrNull { it.id == i } }
        val px = if (m != null) clampF(m.size * scale / density, TEXT_MIN, TEXT_MAX).roundToInt().toFloat() else TEXT_START
        st.typing = Typing(m?.id, m?.text ?: "", m?.color ?: st.look.first, m?.style ?: st.look.second, m?.font ?: st.look.third, px, px)
    }
    val geoRef = remember { mutableStateOf<Geo?>(null) }
    fun finishText(stageWdp: Float) {
        val ty = st.typing ?: return
        val g = geoRef.value
        st.typing = null
        st.look = Triple(ty.color, ty.style, ty.font)
        val text = ty.value.text.replace(' ', ' ').replace(Regex("^(?:[ \\t]*\\n)+"), "").trimEnd().let { s -> s.codePoints().toArray().take(MAX_TEXT).joinToString("") { String(Character.toChars(it)) } }
        val existing = ty.id?.let { i -> st.marks.texts.firstOrNull { it.id == i } }
        val padX = if (ty.style == "box") BOX_X else PLAIN_X
        val typingMax = max(ty.px * 2, min(WRAP_EM * ty.px, stageWdp - 48 - padX * 2 * ty.px))
        val wrap = typingMax / ty.px
        val bmp = st.bmp ?: return
        if (g == null) return
        if (text.isEmpty()) {
            if (existing != null) { st.keep(st.snapshot("text")); st.removeText(existing.id) }
            return
        }
        if (existing != null) {
            val size = if (ty.px == ty.startPx) existing.size else ty.px * density / g.scale
            val next = existing.copy(text = text, color = ty.color, style = ty.style, font = ty.font, size = size, wrap = wrap)
            if (next != existing) { st.keep(st.snapshot("text")); st.setText(next) }
            return
        }
        st.keep(st.snapshot("text"))
        // New text goes in the middle of what's on screen, upright on screen whichever way the photo is turned.
        val f = st.frame.crop
        val c = unturned(bmp.width.toFloat(), bmp.height.toFloat(), st.rotation, Pt(f.x + f.w / 2, f.y + f.h / 2))
        val mark = Mark(++st.nextId, text, ty.color, ty.style, ty.font, c.x, c.y, ty.px * density / g.scale, rad(-st.rotation.toFloat()), wrap)
        st.marks = st.marks.copy(texts = st.marks.texts + mark)
    }
    fun addSticker(emoji: String, big: Boolean = false) {
        val bmp = st.bmp ?: return
        val g = geoRef.value ?: return
        st.keep(st.snapshot("text"))
        val f = st.frame.crop
        val c = unturned(bmp.width.toFloat(), bmp.height.toFloat(), st.rotation, Pt(f.x + f.w / 2, f.y + f.h / 2))
        val hi = max(220f * density, max(g.w, g.h)) / g.scale
        val size = clampF(min(g.w, g.h) * (if (big) 0.42f else 0.3f) / g.scale, 10f * density / g.scale, hi)
        val mark = Mark(++st.nextId, emoji, INK, "plain", "sans", c.x, c.y, size, rad(-st.rotation.toFloat()), 4f, sticker = true)
        st.marks = st.marks.copy(texts = st.marks.texts + mark)
        st.chosen = mark.id
    }
    addOwnRef[0] = { id -> scope.launch { EditorArt.load(StickerPick.Picture(id))?.let { key -> addSticker("art:$key", big = true) } } }
    fun rotate() {
        if (!st.cropping) st.keep(st.snapshot("transform"))
        st.turnTo((st.rotation + 90) % 360)
        st.frame = Frame(rotateRect(st.frame.crop), rotateRect(st.frame.view))
    }
    fun send() {
        val raw = st.raw ?: return
        val tone = st.tone
        var bmp = raw
        if (st.sending) return
        st.sending = true
        val spot = st.spot; val rotation = st.rotation; val crop = st.frame.crop; val marks = st.marks; val hd = st.hd
        val caption = if (st.viewOnce) "" else st.caption.trim()
        val once = st.viewOnce
        // The people the caption names with an @ (status-mentions.tsx): they are told, and see a mark on the update.
        val named = if (mentionPeople.isEmpty()) emptyList() else mentionsIn(caption, mentionPeople, false).first.mapNotNull { id -> mentionPeople.firstOrNull { it.id == id } }.take(10)
        val original = st.original
        scope.launch {
            if (original) {
                // The file itself, as it was taken, without where or what took it (send original).
                val problem = withContext(Dispatchers.IO) {
                    val mime = context.contentResolver.getType(uri) ?: ""
                    if (mime !in listOf("image/jpeg", "image/png", "image/webp", "image/gif")) return@withContext t("errors.media.originalType")
                    val raw = runCatching { context.contentResolver.openInputStream(uri)?.use { it.readBytes() } }.getOrNull() ?: return@withContext t("errors.media.photoUnreadable")
                    if (raw.size > 100L * 1024 * 1024) return@withContext t("errors.media.originalTooBig", "size" to "100 MB")
                    val clean = if (mime == "image/gif") raw else StripMetadata.bytes(raw) ?: raw
                    val bounds = android.graphics.BitmapFactory.Options().apply { inJustDecodeBounds = true }
                    android.graphics.BitmapFactory.decodeByteArray(raw, 0, raw.size, bounds)
                    val longSide = max(bounds.outWidth, bounds.outHeight).coerceAtLeast(1)
                    val k = longSide.toFloat() / max(bmp.width, bmp.height)
                    val p = Photos.Prepared(clean, mime, (bmp.width * k).roundToInt(), (bmp.height * k).roundToInt(), if (once) "" else Photos.thumbOf(bmp), bmp)
                    withContext(Dispatchers.Main) { onSend(EditedPhoto(p, caption, once, named)) }
                    null
                }
                if (problem != null) app.parley.android.ui.components.Toasts.show(problem)
                st.sending = false
                return@launch
            }
            val photo = withContext(Dispatchers.Default) {
                runCatching {
                    // Through the filter as it is set now, even if Send came before the picture on screen had caught up.
                    if (tone != null) bmp = PhotoTone.over(raw, tone.first, tone.second)
                    val (rw, rh) = rotatedSize(bmp.width, bmp.height, rotation)
                    if (story) {
                        val w = if (hd) 1440 else 1080; val h = w * 16 / 9
                        val out = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
                        paintPicture(ACanvas(out), context, bmp, rotation, cardRegion(crop, rw, rh, spot), w.toFloat(), h.toFloat(), marks, null, null, crop, groundOf(bmp, rotation))
                        return@runCatching packed(out, once)
                    }
                    val cw = crop.w * rw; val ch = crop.h * rh
                    val k = min(1f, (if (hd) Photos.HD else Photos.STANDARD) / max(cw, ch))
                    val outW = max(1, (cw * k).roundToInt()); val outH = max(1, (ch * k).roundToInt())
                    val out = Bitmap.createBitmap(outW, outH, Bitmap.Config.ARGB_8888)
                    paintPicture(ACanvas(out), context, bmp, rotation, crop, outW.toFloat(), outH.toFloat(), marks, null, null)
                    packed(out, once)
                }.getOrNull()
            }
            if (photo == null) {
                st.sending = false
                app.parley.android.ui.components.Toasts.show(t("errors.media.photoUnreadable"))
                return@launch
            }
            onSend(EditedPhoto(photo, caption, once, named))
            st.sending = false
        }
    }

    var stageWdp by remember { mutableFloatStateOf(360f) }
    BackHandler {
        when {
            st.cropping -> cancelCrop()
            st.typing != null -> finishText(stageWdp)
            st.drawing -> { st.drawing = false; st.colourOpen = false }
            st.chosen != null -> st.chosen = null
            else -> onCancel()
        }
    }

    val bmp = st.bmp
    val settled = bmp != null
    val quiet = st.stroking || st.dragging != null || st.typing != null
    val barsAlpha by animateFloatAsState(if (quiet || !settled) 0f else 1f, tween(300, easing = SLIDE), label = "bars")
    val picked = st.chosen != null && !st.cropping && !st.drawing && st.typing == null
    val footAlpha by animateFloatAsState(if (quiet || !settled || picked) 0f else 1f, tween(240, easing = SLIDE), label = "foot")
    var rootH by remember { mutableFloatStateOf(0f) }
    val navBottom = WindowInsets.navigationBars.getBottom(LocalDensity.current).toFloat()
    val imeNow = WindowInsets.ime
    val navNow = WindowInsets.navigationBars

    val (above, below) = app.parley.android.ui.updates.storyInsets()
    BoxWithConstraints(Modifier.fillMaxSize().background(STAGE).onGloballyPositioned { rootH = it.size.height.toFloat() }.semantics { contentDescription = t("media.editor.label") }) {
        // Laid out as every story is (updates/StoryFrame.kt): the card, or for a photo to a chat the whole room between the bars,
        // the tools in one row under it. Neither the keyboard nor a drawer ever changes the picture's size: they come up over it.
        val card = app.parley.android.ui.updates.StoryMeasure.card(maxWidth.value, maxHeight.value, above, below)
        val screenH = maxHeight.value
        val barRest = if (story) card.rest.coerceAtMost(below + 24f) else below + 8f
        val span = if (story) card.span(maxWidth.value) else maxWidth.value
        val stageBox = if (story) Rc(card.left, card.top, card.width, card.height) else Rc(0f, above + 60f, maxWidth.value, (screenH - above - 60f - below - 60f).coerceAtLeast(80f))
        val glass = app.parley.android.ui.components.rememberGlassSource(STAGE)
        val focusHolder = androidx.compose.ui.platform.LocalFocusManager.current
            // ----- The stage -----
            var stageInRoot by remember { mutableStateOf(Offset.Zero) }
            BoxWithConstraints(
                Modifier.offset(stageBox.x.dp, stageBox.y.dp).size(stageBox.w.dp, stageBox.h.dp).glassSource(glass)
                    .then(if (story) Modifier.clip(RoundedCornerShape(app.parley.android.ui.updates.StoryMeasure.RADIUS)) else Modifier)
                    .onGloballyPositioned { stageInRoot = it.positionInRoot() },
            ) {
                val stageW = constraints.maxWidth.toFloat()
                val stageH = constraints.maxHeight.toFloat()
                stageWdp = stageW / density
                if (bmp == null) {
                    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                        if (failed) Txt(t("errors.media.photoUnreadable"), P.type.callout, color = Color.White) else Spinner(Color.White)
                    }
                    return@BoxWithConstraints
                }
                val (rw, rh) = rotatedSize(bmp.width, bmp.height, st.rotation)
                val region = if (st.cropping) st.frame.view else if (story) cardRegion(st.frame.crop, rw, rh, st.spot) else st.frame.crop
                val ground = remember(bmp, st.rotation, story) { if (story) groundOf(bmp, st.rotation) else null }
                // The picture takes the whole width, edge to edge; while cropping it sits in a little, so the handles can be reached.
                val pad = if (st.cropping) 28f * density else 0f
                val (bw, bh) = fit(region.w * rw, region.h * rh, stageW - pad * 2, stageH - pad * 2)
                val left = (stageW - bw) / 2
                val top = (stageH - bh) / 2
                val scale = bw / (region.w * rw)
                val binY = rootH - max(22f * density, navBottom + 14f * density) - 28f * density
                val geo = Geo(left, top, bw, bh, region, scale, bmp.width.toFloat(), bmp.height.toFloat(), st.rotation, stageInRoot, rootH, binY)
                geoRef.value = geo
                val g by rememberUpdatedState(geo)
                val minW = MIN_CROP_DP * density / max(1f, bw)
                val minH = MIN_CROP_DP * density / max(1f, bh)

                // A turn is seen to turn: the turned picture starts a quarter back, at the old size, and settles into place.
                val turn = remember { Animatable(0f) }
                val turnScale = remember { Animatable(1f) }
                // Where a turn just asked for starts, worked out here so the very first frame already shows it there: the turned
                // picture never shows upright for a frame before it spins (the flicker).
                val pendingTurn = st.turnFrom
                val startK = pendingTurn?.let { from ->
                    val quarter = abs(st.turnStart) % 180f == 90f
                    if (from.first > 0f) (from.first * turnScale.value) / max(1f, if (quarter) bh else bw) else 1f
                } ?: 1f
                val startAngle = st.turnStart
                LaunchedEffect(st.rotation) {
                    if (st.turnFrom == null) return@LaunchedEffect
                    // From where it stands now, a turn tapped again before the last one landed carrying on from mid-turn.
                    turn.snapTo(turn.value + startAngle); turnScale.snapTo(startK)
                    st.turnFrom = null
                    val ease = spring<Float>(dampingRatio = 1f, stiffness = 260f)
                    launch { turn.animateTo(0f, ease) }
                    turnScale.animateTo(1f, ease)
                }
                // Into and out of cropping, Undo and Reset: the picture glides from its old place and framing to the new on
                // one spring, its box and the part of it shown moving together. A finger cropping moves it at once.
                val goal = floatArrayOf(left, top, bw, bh, region.x, region.y, region.w, region.h)
                val glide = remember { List(8) { Animatable(Float.NaN) } }
                var seen by remember { mutableIntStateOf(st.morph) }
                var seenTurn by remember { mutableIntStateOf(st.rotation) }
                LaunchedEffect(goal.toList(), st.morph) {
                    // A change that also turns the picture is seen as the turn (above), not as a glide on top of it.
                    val smooth = st.morph != seen && st.rotation == seenTurn && !glide[0].value.isNaN()
                    seen = st.morph
                    seenTurn = st.rotation
                    if (!smooth) { glide.forEachIndexed { i, a -> a.snapTo(goal[i]) }; return@LaunchedEffect }
                    val ease = spring<Float>(dampingRatio = 1f, stiffness = 340f)
                    glide.forEachIndexed { i, a -> launch { a.animateTo(goal[i], ease) } }
                }
                fun now(i: Int) = glide[i].value.takeUnless { it.isNaN() } ?: goal[i]
                val sL = now(0); val sT = now(1); val sW = now(2); val sH = now(3)
                val shownRegion = Rc(now(4), now(5), now(6), now(7))
                st.shownW = sW

                Box(
                    Modifier.fillMaxSize().pointerInput(st.cropping, st.drawing) {
                        awaitEachGesture {
                            val down = awaitFirstDown(requireUnconsumed = true)
                            when {
                                st.typing != null -> {}
                                st.drawing -> drawGesture(st, down, { g }, density)
                                st.cropping -> cropGesture(st, down, { g }, minW, minH, density)
                                else -> textGesture(st, down, { g }, density, viewConfiguration.touchSlop, context, story, { focusHolder.clearFocus() }) { id -> openText(id, g.scale) }
                            }
                        }
                    },
                ) {
                    // The picture, drawn with its marks in the photo's pixels.
                    Box(
                        Modifier.offset { IntOffset(sL.roundToInt(), sT.roundToInt()) }.size((sW / density).dp, (sH / density).dp)
                            // The photo leaves from here into the chat once sent (SendFlight): it already looks like what lands.
                            .onGloballyPositioned { SendFlight.source[0] = it }
                            .graphicsLayer {
                                val waiting = st.turnFrom != null
                                rotationZ = if (waiting) turn.value + startAngle else turn.value
                                val k = if (waiting) startK else turnScale.value
                                scaleX = k; scaleY = k
                            }
                            .then(if (st.cropping || story) Modifier else Modifier.clip(RoundedCornerShape(4.dp))),
                    ) {
                        Canvas(Modifier.fillMaxSize()) {
                            st.liveTick
                            drawIntoCanvas { c -> paintPicture(c.nativeCanvas, context, bmp, st.rotation, shownRegion, size.width, size.height, st.marks, st.live, st.typing?.id ?: st.dragging, if (story && !st.cropping) st.frame.crop else null, if (st.cropping) null else ground) }
                        }
                    }
                    // The crop's frame comes in once the picture has nearly settled into its place for cropping.
                    // It rides on the picture as it glides (the shown box and region), so its lines stay on the picture's edges going in
                    // and out instead of jumping to the new size and fading there.
                    androidx.compose.animation.AnimatedVisibility(st.cropping, enter = fadeIn(tween(200, delayMillis = 60)), exit = fadeOut(tween(160))) { CropOverlay(st.frame, shownRegion, sL, sT, sW, sH, density) }
                    // The text being moved, drawn over the stage rather than on the picture, so it isn't cut off at the edge;
                    // over the bin it dims and shrinks a little, as it will go if let go there.
                    st.dragging?.let { id ->
                        val m = st.marks.texts.firstOrNull { it.id == id }
                        if (m != null) {
                            val over = st.overBin && !st.knob
                            val k by animateFloatAsState(if (over) 0.86f else 1f, spring(stiffness = 600f), label = "binned")
                            Canvas(Modifier.fillMaxSize().alpha(if (over) 0.45f else 1f)) {
                                val c = g.onStage(Pt(m.x, m.y))
                                drawIntoCanvas { cv ->
                                    val n = cv.nativeCanvas
                                    n.save(); n.translate(c.x, c.y); n.rotate(st.rotation.toFloat()); n.scale(g.scale * k, g.scale * k)
                                    paintTextAt(n, context, m)
                                    n.restore()
                                }
                            }
                        }
                    }
                    // The picked one's ring, with a corner each to take it off, write in it again (a text) and turn and size it.
                    val chosen = st.chosen?.let { id -> st.marks.texts.firstOrNull { it.id == id } }
                    if (chosen != null && !st.cropping && !st.drawing && st.typing == null && (st.dragging != chosen.id || st.knob)) {
                        PickedRing(st, chosen, g, density, context) { openText(chosen.id, g.scale) }
                    }
                }
            }

        // ----- Along the top: what each mode offers -----
        app.parley.android.ui.components.GlassOver(glass) {
        val mode = if (st.cropping) "crop" else if (st.drawing) "draw" else "main"
        Box(Modifier.align(Alignment.TopCenter).width(span.dp).padding(top = (if (story) card.top else above).dp).padding(vertical = 8.dp).heightIn(min = 44.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = barsAlpha }, contentAlignment = Alignment.CenterStart) {
            AnimatedContent(
                mode,
                transitionSpec = { (fadeIn(tween(200)) + slideInVertically(spring(stiffness = 500f)) { -it / 6 }) togetherWith (fadeOut(tween(120)) + slideOutVertically { it / 8 }) },
                label = "top",
            ) { m ->
                when (m) {
                    "crop" -> Row(Modifier.fillMaxWidth().padding(horizontal = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.weight(1f), contentAlignment = Alignment.CenterStart) { TextKey(t("common.cancel")) { cancelCrop() } }
                        Box(Modifier.weight(1f), contentAlignment = Alignment.CenterEnd) {
                            val f = st.frame
                            val changed = st.rotation != 0 || f.crop != FULL || f.view.w != 1f
                            val shown by animateFloatAsState(if (changed) 1f else 0f, tween(150), label = "reset")
                            if (shown > 0f) Box(Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = shown }) { TextKey(t("media.editor.reset")) { if (changed) { st.turnTo(0); st.frame = START; st.morph++ } } }
                        }
                    }
                    "draw" -> Row(Modifier.fillMaxWidth().padding(horizontal = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                        StageButton(t("media.editor.undoStep"), false, enabled = st.lastKind == "draw", onClick = { if (st.lastKind == "draw") st.undo() }) { Icon(Lucide.undo2, it, size = 20.dp, stroke = 2f) }
                        Spacer(Modifier.weight(1f))
                        DoneKey { st.drawing = false; st.colourOpen = false }
                    }
                    // Close at the left, and under it Undo once there is something to take back; at the right the tools.
                    else -> Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        app.parley.android.ui.updates.StoryHead(
                            span, 6 + extraTools,
                            close = { StageButton(t("media.editor.close"), false, onClick = { onCancel() }) { Icon(Lucide.x, it, size = 20.dp, stroke = 2f) } },
                            tools = {
                                StoryTool(Lucide.crop, t("media.editor.cropZoom"), enabled = settled) { startCrop() }
                                StoryTool(Lucide.type, t("media.editor.addText"), enabled = settled) { openText(null, geoRef.value?.scale ?: 1f) }
                                StoryTool(Lucide.sticker, t("thread.emoji.stickers"), enabled = settled) {
                                    st.chosen = null
                                    // Emoji and the sticker packs (with Plus's sets and one's own), each put on the photo to move,
                                    // size and turn like a text.
                                    Sheets.show(t("thread.emoji.stickers")) { close ->
                                        val scope = rememberCoroutineScope()
                                        EmojiPanel(onPick = { e -> close(); addSticker(e) }, onSticker = { pick ->
                                            close()
                                            scope.launch { EditorArt.load(pick)?.let { key -> addSticker("art:$key", big = true) } }
                                        }, onCreateSticker = { close(); makeOwn.launch(androidx.activity.result.PickVisualMediaRequest(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia.ImageOnly)) }, height = 380.dp)
                                    }
                                }
                                StoryTool(Lucide.wandSparkles, t("calls.effects.filters"), enabled = settled, on = st.tones != null) {
                                    val raw = st.raw
                                    if (st.tones != null) st.tones = null
                                    else if (raw != null) scope.launch { st.tones = withContext(Dispatchers.Default) { PhotoTone.swatches(raw) } }
                                }
                                StoryTool(Lucide.pencil, t("media.editor.draw"), enabled = settled) { st.chosen = null; st.colourOpen = false; st.drawing = true }
                                extra?.invoke()
                                StoryTool(t("media.hd.label"), enabled = settled, on = st.hd && !st.original, onClick = {
                                    val next = !(st.hd && !st.original)
                                    st.hd = next
                                    st.original = false
                                    st.hint = next to System.currentTimeMillis()
                                }) { Icon(Glyphs.hd, it, size = 22.dp, stroke = 1.8f) }
                            },
                        )
                        AnimatedVisibility(st.past.isNotEmpty(), Modifier.padding(start = 8.dp), enter = fadeIn() + scaleIn(initialScale = 0.7f), exit = fadeOut() + scaleOut(targetScale = 0.7f)) {
                            StageButton(t("media.editor.undoStep"), false, onClick = { st.undo() }) { Icon(Lucide.undo2, it, size = 20.dp, stroke = 2f) }
                        }
                    }
                }
            }
        }

        // ----- The caption, under the picture; it rides up on the keys alone -----
        val capRest = if (story) card.capRest else below + 8f
        val sendKey: @Composable () -> Unit = { SendKey(sendLabel, settled && !st.sending, st.sending) { send() } }
        val capAlpha by animateFloatAsState(if (mode == "main") 1f else 0f, tween(180), label = "caption")
        if (capAlpha > 0f) Column(
            Modifier.align(Alignment.BottomCenter).padding(bottom = capRest.dp).width(min(span, 616f).dp).padding(horizontal = 8.dp)
                .ridesOnKeys(capRest - 8f).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = footAlpha * capAlpha },
            verticalArrangement = Arrangement.spacedBy(8.dp),
        ) {
                // An @ being typed in the caption: the people it can name, to pick one (status-mentions.tsx useMentionPicker).
                val asking = if (mentionPeople.isNotEmpty() && !st.viewOnce) mentionQuery(st.caption) else null
                if (asking != null) MentionList(asking, mentionPeople, false) { name -> st.caption = st.caption.dropLast(asking.length + 1) + "@" + name + " " }
                if (st.original && st.edited) Txt(t("media.editor.originalNoEdits"), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = Color.White.copy(alpha = 0.65f), align = TextAlign.Center, modifier = Modifier.fillMaxWidth())
                FilterRow(st)
                over?.invoke()
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(
                    Modifier.weight(1f).height(44.dp).glassDark(CircleShape).padding(start = 16.dp, end = 6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Box(Modifier.weight(1f)) {
                        val once = st.viewOnce
                        if (once || st.caption.isEmpty()) Txt(if (once) t("media.editor.noCaption") else t("media.editor.caption"), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), color = Color.White.copy(alpha = 0.5f), maxLines = 1)
                        if (!once) BasicTextField(
                            st.caption,
                            { if (it.length <= maxCaption) st.caption = it },
                            textStyle = P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp, color = Color.White),
                            cursorBrush = SolidColor(Color.White),
                            singleLine = true,
                            keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences, imeAction = ImeAction.Done),
                            keyboardActions = KeyboardActions(onDone = { focusHolder.clearFocus() }),
                            modifier = Modifier.fillMaxWidth().semantics { contentDescription = t("media.editor.captionLabel") },
                        )
                    }
                    if (allowOriginal) Box(
                        Modifier.size(36.dp).clip(CircleShape).then(if (st.original) Modifier.brightMetal(CircleShape) else Modifier)
                            .semantics { contentDescription = t("media.sendOriginal"); role = Role.Switch }
                            .press(scaleTo = 0.92f, haptic = true) { st.original = !st.original },
                        contentAlignment = Alignment.Center,
                    ) { Icon(Lucide.fileImage, if (st.original) Color(0xFF1F1D1A) else Color.White.copy(alpha = 0.75f), size = 20.dp, stroke = if (st.original) 2.1f else 1.8f) }
                    if (allowViewOnce) ViewOnceKey(st.viewOnce) { st.viewOnce = !st.viewOnce }
                }
                if (foot == null) sendKey()
                }
        }
        if (foot != null && capAlpha > 0f) Box(Modifier.align(Alignment.BottomCenter).padding(bottom = card.rest.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = footAlpha * capAlpha }) { foot(span, sendKey) }

        // ----- At the foot: what cropping and drawing are done with -----
        AnimatedContent(
            modifier = Modifier.align(Alignment.BottomCenter).wrapContentHeight(Alignment.Bottom, unbounded = true).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = footAlpha }
                // Stepped aside for the bin, a press on it only puts the picked one down.
                .then(if (picked) Modifier.pointerInput(Unit) {
                    awaitEachGesture {
                        val d = awaitPointerEvent(androidx.compose.ui.input.pointer.PointerEventPass.Initial)
                        d.changes.forEach { it.consume() }
                        st.chosen = null
                    }
                } else Modifier),
            targetState = mode,
            transitionSpec = { (fadeIn(tween(200)) + slideInVertically(spring(stiffness = 420f)) { it / 4 }) togetherWith (fadeOut(tween(120)) + slideOutVertically { it / 6 }) },
            contentAlignment = Alignment.BottomCenter,
            label = "foot",
        ) { m ->
            when (m) {
                "crop" -> {
                    val zoom = 1 / st.frame.view.w
                    fun zoomTo(z: Float) {
                        val g = geoRef.value ?: return
                        val f = st.frame
                        st.frame = zoomAbout(f, z, f.crop.x + f.crop.w / 2, f.crop.y + f.crop.h / 2, MIN_CROP_DP * density / max(1f, g.w), MIN_CROP_DP * density / max(1f, g.h))
                    }
                    Row(Modifier.padding(start = 16.dp, end = 16.dp, bottom = barRest.dp).fillMaxWidth().widthIn(max = 640.dp).height(48.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        StageButton(t("media.editor.rotate"), false, enabled = settled, onClick = { rotate() }) { Icon(Lucide.rotateCw, it, size = 20.dp, stroke = 2f) }
                        RangeSlider(t("media.photo.zoom"), (zoom - 1) / (MAX_ZOOM - 1), Modifier.weight(1f)) { zoomTo(1 + it * (MAX_ZOOM - 1)) }
                        DoneKey { finishCrop() }
                    }
                }
                "draw" -> Box(Modifier.padding(start = 12.dp, end = 12.dp, bottom = (below + 8f).dp)) { DrawDock(st) }
                else -> {}
            }
        }
        }

        // HD on or off, said for a moment under the bar.
        AnimatedVisibility(st.hint != null, Modifier.align(Alignment.TopCenter).padding(top = ((if (story) card.top else above) + 62f).dp), enter = fadeIn(tween(150)), exit = fadeOut(tween(150))) {
            val on = st.hint?.first == true
            Row(Modifier.glassDarkPill().padding(start = 12.dp, end = 16.dp, top = 8.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(Glyphs.hd, if (on) Color.White else Color.White.copy(alpha = 0.55f), size = 18.dp, stroke = 1.8f)
                Txt(if (on) t("media.hd.hintOnTitle") else t("media.hd.hintOffTitle"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = Color.White, weight = FontWeight.SemiBold)
            }
        }

        // The bin a text is dragged onto to throw it away.
        // A picked one shows it too (tap to throw it away), and the foot steps aside for it.
        val pickedForBin = st.chosen != null && !st.cropping && !st.drawing && st.typing == null
        AnimatedVisibility(
            (st.dragging != null && !st.knob) || pickedForBin,
            Modifier.align(Alignment.BottomCenter).padding(bottom = max(22f, navBottom / density + 14f).dp),
            enter = fadeIn(tween(150)) + slideInVertically { it / 4 }, exit = fadeOut(tween(150)) + slideOutVertically { it / 4 },
        ) {
            val k by animateFloatAsState(if (st.overBin) 1.18f else 1f, spring(stiffness = 600f), label = "bin")
            Box(
                Modifier.size(56.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; scaleX = k; scaleY = k }.clip(CircleShape).background(if (st.overBin) P.colors.danger else Color.Black.copy(alpha = 0.45f))
                    .border(1.dp, if (st.overBin) Color.Transparent else Color.White.copy(alpha = 0.25f), CircleShape),
                contentAlignment = Alignment.Center,
            ) { Icon(Lucide.trash2, Color.White, size = 22.dp, stroke = 1.9f) }
            if (st.dragging == null) Box(
                Modifier.size(56.dp).clip(CircleShape).semantics { contentDescription = t("common.delete"); role = Role.Button }
                    .ownTap { st.chosen?.let { id -> st.keep(st.snapshot("text")); st.removeText(id) }; st.chosen = null },
            )
        }

        // Writing: the photo dims, the words are written large in the middle, and their looks sit above the keyboard.
        st.typing?.let { ty -> TextWriter(ty, stageWdp, if (story) card.top else above) { finishText(stageWdp) } }
    }
}

/** The filters, a small picture of each, and how much of the one chosen (photo-editor.tsx data-editor-filters). */
@Composable
private fun FilterRow(st: Editor) {
    var last by remember { mutableStateOf(st.tones) }
    if (st.tones != null) last = st.tones
    AnimatedVisibility(st.tones != null, enter = fadeIn(tween(180)) + slideInVertically(spring(stiffness = 420f)) { it / 5 }, exit = fadeOut(tween(120)) + slideOutVertically { it / 5 }) {
        Column(verticalArrangement = Arrangement.spacedBy(12.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            st.tone?.let { (key, much) -> RangeSlider(t("calls.effects.filter.$key"), (much - 0.1f) / 0.9f, Modifier.widthIn(max = 300.dp).fillMaxWidth()) { st.tone = key to (0.1f + it * 0.9f) } }
            Row(Modifier.fillMaxWidth().horizontalScroll(androidx.compose.foundation.rememberScrollState()), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                last.orEmpty().forEach { (key, img) ->
                    val on = st.tone?.first == key
                    val name = if (key == null) t("calls.effects.off") else t("calls.effects.filter.$key")
                    Column(
                        Modifier.width(62.dp).semantics { contentDescription = name; selected = on }.press(scaleTo = 0.95f, haptic = true) { st.tone = key?.let { it to (st.tone?.takeIf { x -> x.first == key }?.second ?: 1f) } },
                        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        androidx.compose.foundation.Image(remember(img) { img.asImageBitmap() }, null, Modifier.size(62.dp).then(if (on) Modifier.border(2.dp, Color.White, RoundedCornerShape(16.dp)).padding(4.dp).clip(RoundedCornerShape(12.dp)) else Modifier.clip(RoundedCornerShape(16.dp))), contentScale = androidx.compose.ui.layout.ContentScale.Crop)
                        Txt(name, P.type.caption.copy(fontSize = 12.sp, lineHeight = 16.sp), color = Color.White.copy(alpha = if (on) 1f else 0.8f), weight = FontWeight.Medium, maxLines = 1)
                    }
                }
            }
        }
    }
}

// The finished picture, as a file to send.
private fun packed(out: Bitmap, once: Boolean): Photos.Prepared {
    val bytes = ByteArrayOutputStream()
    val webp = Build.VERSION.SDK_INT >= 30
    @Suppress("DEPRECATION")
    out.compress(if (webp) Bitmap.CompressFormat.WEBP_LOSSY else Bitmap.CompressFormat.JPEG, 88, bytes)
    return Photos.Prepared(bytes.toByteArray(), if (webp) "image/webp" else "image/jpeg", out.width, out.height, if (once) "" else Photos.thumbOf(out), out)
}

// ----- Gestures on the stage -----

private suspend fun AwaitPointerEventScope.drawGesture(st: Editor, down: PointerInputChange, geo: () -> Geo, density: Float) {
    val g = geo()
    down.consume()
    if (st.brush == "eraser") {
        val before = st.snapshot("draw")
        var changed = false
        fun eraseAt(o: Offset) {
            val gg = geo()
            val p = gg.toPhoto(o)
            val reach = max(10f * density, st.penSize * density * 1.6f) / gg.scale
            val dead = st.marks.strokes.filter { distanceTo(it, p) <= reach + it.width / 2 }.map { it.id }.toSet()
            if (dead.isEmpty()) return
            changed = true
            st.marks = st.marks.copy(strokes = st.marks.strokes.filter { it.id !in dead })
        }
        eraseAt(down.position)
        st.stroking = true
        while (true) {
            val ev = awaitPointerEvent()
            val ch = ev.changes.firstOrNull { it.id == down.id } ?: break
            if (!ch.pressed) break
            ch.historical.forEach { eraseAt(it.position) }
            eraseAt(ch.position)
            ch.consume()
        }
        st.stroking = false
        if (changed) st.keep(before)
        return
    }
    val tool = st.brush
    val s = InkStroke(++st.nextId, st.penColor, st.penSize * density * (INK_WIDTH[tool] ?: 1f) / g.scale, mutableListOf(g.toPhoto(down.position)), tool)
    st.live = s
    st.stroking = true
    st.liveTick++
    val gap = 1.2f / g.scale
    while (true) {
        val ev = awaitPointerEvent()
        val ch = ev.changes.firstOrNull { it.id == down.id } ?: break
        if (!ch.pressed) break
        if (tool == "ruler") {
            val p = g.toPhoto(ch.position)
            if (s.points.size > 1) s.points[1] = p else s.points.add(p)
        } else {
            (ch.historical.map { it.position } + ch.position).forEach { o ->
                val p = g.toPhoto(o)
                val last = s.points.last()
                if (hypot(p.x - last.x, p.y - last.y) >= gap) s.points.add(p)
            }
        }
        st.liveTick++
        ch.consume()
    }
    st.live = null
    st.stroking = false
    st.keep(st.snapshot("draw"))
    st.marks = st.marks.copy(strokes = st.marks.strokes + s)
}

private suspend fun AwaitPointerEventScope.cropGesture(st: Editor, down: PointerInputChange, geo: () -> Geo, minW: Float, minH: Float, density: Float) {
    val g = geo()
    val f0 = st.frame
    val v = f0.view
    val cx = g.left + (f0.crop.x - v.x) / v.w * g.w
    val cy = g.top + (f0.crop.y - v.y) / v.h * g.h
    val cw = f0.crop.w / v.w * g.w
    val ch0 = f0.crop.h / v.h * g.h
    val reach = 22f * density
    val pos = down.position
    // A handle moves the sides it names; inside the frame moves the frame; anywhere else moves the picture under it.
    val handles = listOf("nw" to Offset(cx, cy), "ne" to Offset(cx + cw, cy), "sw" to Offset(cx, cy + ch0), "se" to Offset(cx + cw, cy + ch0),
        "n" to Offset(cx + cw / 2, cy), "s" to Offset(cx + cw / 2, cy + ch0), "w" to Offset(cx, cy + ch0 / 2), "e" to Offset(cx + cw, cy + ch0 / 2))
    var kind = handles.firstOrNull { abs(it.second.x - pos.x) <= reach && abs(it.second.y - pos.y) <= reach }?.first
        ?: if (pos.x in cx..(cx + cw) && pos.y in cy..(cy + ch0)) "move" else "pan"
    var start = f0
    var from = pos
    var pinch: Triple<Frame, Float, Pair<Offset, Pt>>? = null
    down.consume()
    while (true) {
        val ev = awaitPointerEvent()
        val pressed = ev.changes.filter { it.pressed }
        if (pressed.isEmpty()) break
        if (pressed.size >= 2) {
            val a = pressed[0].position; val b = pressed[1].position
            val dist = max(1f, (a - b).getDistance())
            val m = (a + b) / 2f
            if (pinch == null) pinch = Triple(st.frame, dist, m to g.pictureAt(st.frame, m))
            val (sf, d0, mp) = pinch
            val zoomed = zoomAbout(sf, (1 / sf.view.w) * (dist / d0), mp.second.x, mp.second.y, minW, minH)
            st.frame = panBy(zoomed, -(m.x - mp.first.x) / g.w * zoomed.view.w, -(m.y - mp.first.y) / g.h * zoomed.view.h)
            ev.changes.forEach { it.consume() }
            continue
        }
        if (pinch != null) {
            // One finger left after a pinch carries on moving the picture from where it is now.
            pinch = null; kind = "pan"; start = st.frame; from = pressed[0].position
            continue
        }
        val c = pressed[0]
        val sv = start.view
        val dx = (c.position.x - from.x) / g.w * sv.w
        val dy = (c.position.y - from.y) / g.h * sv.h
        st.frame = when (kind) {
            "pan" -> panBy(start, -dx, -dy)
            "move" -> {
                val cr = start.crop.copy(x = clampF(start.crop.x + dx, 0f, 1 - start.crop.w), y = clampF(start.crop.y + dy, 0f, 1 - start.crop.h))
                Frame(cr, viewAround(sv, cr))
            }
            else -> {
                val c0 = start.crop
                val mw = minW * sv.w; val mh = minH * sv.h
                var x0 = c0.x; var y0 = c0.y; var x1 = c0.x + c0.w; var y1 = c0.y + c0.h
                if ('w' in kind) x0 = clampF(x0 + dx, sv.x, x1 - mw)
                if ('e' in kind) x1 = clampF(x1 + dx, x0 + mw, sv.x + sv.w)
                if ('n' in kind) y0 = clampF(y0 + dy, sv.y, y1 - mh)
                if ('s' in kind) y1 = clampF(y1 + dy, y0 + mh, sv.y + sv.h)
                Frame(Rc(x0, y0, x1 - x0, y1 - y0), sv)
            }
        }
        c.consume()
    }
}

// A finger on a text: drag it, pinch to size and turn it, tap to write in it again (a sticker is picked instead).
private suspend fun AwaitPointerEventScope.textGesture(st: Editor, down: PointerInputChange, geo: () -> Geo, density: Float, slop: Float, context: Context, story: Boolean, onBare: () -> Unit, onEdit: (Int) -> Unit) {
    val g = geo()
    val hit = st.marks.texts.sortedByDescending { it.id }.firstOrNull { m -> hits(g, m, down.position, density, context) }
    if (hit == null) {
        // A tap on the picture puts the picked one down, and the keys away. On a story's card one finger moves the photo and
        // two size it, what is drawn and written on the card staying where it is.
        var moved = false
        val before = st.snapshot("transform")
        while (true) {
            val ev = awaitPointerEvent()
            val on = ev.changes.filter { it.pressed }
            if (on.isEmpty()) break
            if (!moved && on.size < 2 && (on[0].position - down.position).getDistance() <= slop) continue
            val first = !moved
            moved = true
            if (!story) continue
            val now = geo()
            val pan = if (first && on.size < 2) Offset.Zero else ev.calculatePan()
            val p = st.spot
            val zoom = clampF(p.zoom * (if (on.size >= 2) ev.calculateZoom() else 1f), 0.4f, 5f)
            val z = zoom / p.zoom
            val c = ev.calculateCentroid(useCurrent = false).takeIf { it.isSpecified } ?: Offset(now.w / 2, now.h / 2)
            val ox = (c.x - now.w / 2) / now.w; val oy = (c.y - now.h / 2) / now.w
            // Its middle never leaves the card, so it can always be found again.
            val next = Place(zoom, clampF(ox + (p.dx - ox) * z + pan.x / now.w, -0.5f, 0.5f), clampF(oy + (p.dy - oy) * z + pan.y / now.w, -0.85f, 0.85f))
            if (next != p) {
                val (rw, rh) = if (now.rotation % 180 != 0) now.ph to now.pw else now.pw to now.ph
                st.marks = stay(st.marks, now.pw, now.ph, now.rotation, cardRegion(st.frame.crop, rw, rh, p), cardRegion(st.frame.crop, rw, rh, next))
                st.spot = next
            }
            on.forEach { it.consume() }
        }
        if (moved && story) st.keep(before)
        if (!moved) onBare()
        if (!moved) st.chosen = null
        return
    }
    down.consume()
    val before = st.snapshot("text")
    var cur: Mark = hit
    var moved = false
    val hi = max(220f * density, max(g.w, g.h)) / g.scale
    while (true) {
        val ev = awaitPointerEvent()
        val pressed = ev.changes.filter { it.pressed }
        if (pressed.isEmpty()) break
        if (pressed.size >= 2) {
            val zoom = ev.calculateZoom()
            val turn = ev.calculateRotation()
            val pan = ev.calculatePan()
            val centroid = ev.calculateCentroid()
            val a = g.toPhoto(centroid - pan); val b = g.toPhoto(centroid)
            cur = cur.copy(size = clampF(cur.size * zoom, 10f * density / g.scale, if (cur.sticker) hi else 220f * density / g.scale), angle = cur.angle + rad(turn), x = cur.x + (b.x - a.x), y = cur.y + (b.y - a.y))
            if (!moved) { moved = true; st.dragging = hit.id; st.knob = true }
            st.setText(cur)
            ev.changes.forEach { it.consume() }
            continue
        }
        val c = pressed[0]
        if (!moved && (c.position - down.position).getDistance() < slop) continue
        if (!moved) { moved = true; st.dragging = hit.id; st.knob = false }
        val a = g.toPhoto(c.previousPosition); val b = g.toPhoto(c.position)
        cur = cur.copy(x = cur.x + (b.x - a.x), y = cur.y + (b.y - a.y))
        st.setText(cur)
        val root = g.stageInRoot + c.position
        st.overBin = !st.knob && hypot(root.x - (st.binCenterX(g)), root.y - g.binY) < 44f * density
        c.consume()
    }
    if (!moved) {
        if (hit.sticker) st.chosen = if (st.chosen == hit.id) null else hit.id else onEdit(hit.id)
        return
    }
    if (st.overBin && !st.knob) st.removeText(hit.id)
    if (st.chosen == hit.id && st.overBin) st.chosen = null
    st.keep(before)
    st.dragging = null; st.overBin = false; st.knob = false
}

private fun Editor.binCenterX(g: Geo): Float = g.stageInRoot.x + (g.left * 2 + g.w) / 2

// Whether a spot on the stage is on a text: inside its box (turned with it), at least a fingertip across.
private fun hits(g: Geo, m: Mark, o: Offset, density: Float, ctx: Context): Boolean {
    val c = g.onStage(Pt(m.x, m.y))
    val a = -(m.angle + rad(g.rotation.toFloat()))
    val dx = o.x - c.x; val dy = o.y - c.y
    val lx = dx * cos(a) - dy * sin(a)
    val ly = dx * sin(a) + dy * cos(a)
    val L = layoutText(ctx, m)
    val hw = max(44f * density, L.outerW * g.scale + 20f * density) / 2
    val hh = max(44f * density, L.outerH * g.scale + 20f * density) / 2
    return abs(lx) <= hw && abs(ly) <= hh
}

// ----- The parts -----

@Composable
private fun CropOverlay(f: Frame, v: Rc, left: Float, top: Float, bw: Float, bh: Float, density: Float) {
    Canvas(Modifier.fillMaxSize()) {
        val x = left + (f.crop.x - v.x) / v.w * bw
        val y = top + (f.crop.y - v.y) / v.h * bh
        val w = f.crop.w / v.w * bw
        val h = f.crop.h / v.h * bh
        val dim = Color.Black.copy(alpha = 0.6f)
        // The picture outside the frame, dimmed.
        drawRect(dim, Offset(left, top), androidx.compose.ui.geometry.Size(bw, y - top))
        drawRect(dim, Offset(left, y + h), androidx.compose.ui.geometry.Size(bw, top + bh - y - h))
        drawRect(dim, Offset(left, y), androidx.compose.ui.geometry.Size(x - left, h))
        drawRect(dim, Offset(x + w, y), androidx.compose.ui.geometry.Size(left + bw - x - w, h))
        // The frame, and thirds to line things up.
        drawRect(Color.White.copy(alpha = 0.9f), Offset(x, y), androidx.compose.ui.geometry.Size(w, h), style = Stroke(1f * density))
        val third = Color.White.copy(alpha = 0.3f)
        for (i in 1..2) {
            drawLine(third, Offset(x + w * i / 3, y), Offset(x + w * i / 3, y + h), density)
            drawLine(third, Offset(x, y + h * i / 3), Offset(x + w, y + h * i / 3), density)
        }
        // The handles: a bar on each side, and a corner mark at each corner, outside the frame's line.
        val bar = 28f * density; val thick = 4f * density
        val cr = androidx.compose.ui.geometry.CornerRadius(thick / 2)
        drawRoundRect(Color.White, Offset(x + w / 2 - bar / 2, y - thick / 2), androidx.compose.ui.geometry.Size(bar, thick), cr)
        drawRoundRect(Color.White, Offset(x + w / 2 - bar / 2, y + h - thick / 2), androidx.compose.ui.geometry.Size(bar, thick), cr)
        drawRoundRect(Color.White, Offset(x - thick / 2, y + h / 2 - bar / 2), androidx.compose.ui.geometry.Size(thick, bar), cr)
        drawRoundRect(Color.White, Offset(x + w - thick / 2, y + h / 2 - bar / 2), androidx.compose.ui.geometry.Size(thick, bar), cr)
        val arm = 20f * density; val t3 = 3f * density
        fun corner(px: Float, py: Float, sx: Float, sy: Float) {
            val ox = px - sx * t3; val oy = py - sy * t3
            drawRect(Color.White, Offset(min(ox, ox + sx * arm), min(oy, oy + sy * t3)), androidx.compose.ui.geometry.Size(arm, t3))
            drawRect(Color.White, Offset(min(ox, ox + sx * t3), min(oy, oy + sy * arm)), androidx.compose.ui.geometry.Size(t3, arm))
        }
        corner(x, y, 1f, 1f); corner(x + w, y, -1f, 1f); corner(x, y + h, 1f, -1f); corner(x + w, y + h, -1f, -1f)
    }
}

@Composable
private fun PickedRing(st: Editor, m: Mark, g: Geo, density: Float, context: Context, onEdit: () -> Unit) {
    val L = remember(m, context) { layoutText(context, m) }
    val c = g.onStage(Pt(m.x, m.y))
    val w = max(44f * density, L.outerW * g.scale + 20f * density)
    val h = max(44f * density, L.outerH * g.scale + 20f * density)
    Box(
        Modifier.offset { IntOffset((c.x - w / 2).roundToInt(), (c.y - h / 2).roundToInt()) }.size((w / density).dp, (h / density).dp)
            .graphicsLayer { rotationZ = deg(m.angle) + st.rotation },
    ) {
        Box(Modifier.fillMaxSize().border(1.5.dp, Color.White.copy(alpha = 0.9f), RoundedCornerShape(14.dp)))
        val corner = Modifier.size(26.dp).clip(CircleShape).background(Color.White)
        Box(Modifier.align(Alignment.TopStart).offset((-13).dp, (-13).dp).then(corner).semantics { contentDescription = if (m.sticker) t("status.sticker.remove") else t("common.delete"); role = Role.Button }
            .ownTap { st.keep(st.snapshot("text")); st.removeText(m.id); st.chosen = null }, contentAlignment = Alignment.Center) {
            Icon(Lucide.x, Color(0xFF1D1B18), size = 13.dp, stroke = 2.6f)
        }
        if (!m.sticker) Box(Modifier.align(Alignment.TopEnd).offset(13.dp, (-13).dp).then(corner).semantics { contentDescription = t("channels.post.edit"); role = Role.Button }
            .ownTap(onEdit), contentAlignment = Alignment.Center) {
            Icon(Lucide.pencil, Color(0xFF1D1B18), size = 12.dp, stroke = 2.4f)
        }
        // The knob: drag it away from the middle to grow, round it to turn.
        var knobCoords by remember { mutableStateOf<LayoutCoordinates?>(null) }
        Box(
            Modifier.align(Alignment.BottomEnd).offset(13.dp, 13.dp).then(corner).onGloballyPositioned { knobCoords = it }
                .semantics { contentDescription = t("status.place.resize") }
                .pointerInput(m.id) {
                    awaitEachGesture {
                        val down = awaitFirstDown()
                        down.consume()
                        val kc = knobCoords ?: return@awaitEachGesture
                        val centre = g.stageInRoot + g.onStage(Pt(m.x, m.y))
                        val p0 = kc.localToRoot(down.position)
                        val d0 = max(10f, (p0 - centre).getDistance())
                        val a0 = atan2(p0.y - centre.y, p0.x - centre.x)
                        val start = st.marks.texts.firstOrNull { it.id == m.id } ?: return@awaitEachGesture
                        val before = st.snapshot("text")
                        st.dragging = m.id; st.knob = true
                        val hi = (if (start.sticker) max(220f * density, max(g.w, g.h)) else 220f * density) / g.scale
                        while (true) {
                            val ev = awaitPointerEvent()
                            val ch = ev.changes.firstOrNull { it.id == down.id } ?: break
                            if (!ch.pressed) break
                            val kc2 = knobCoords ?: break
                            val p = kc2.localToRoot(ch.position)
                            val d = max(10f, (p - centre).getDistance())
                            val a = atan2(p.y - centre.y, p.x - centre.x)
                            st.setText(start.copy(size = clampF(start.size * d / d0, 10f * density / g.scale, hi), angle = start.angle + (a - a0)))
                            ch.consume()
                        }
                        st.dragging = null; st.knob = false
                        st.keep(before)
                    }
                },
            contentAlignment = Alignment.Center,
        ) {
            Canvas(Modifier.size(13.dp)) {
                val s = size.width / 16f
                val ink = Color(0xFF1D1B18)
                val sw = Stroke(2f * s, cap = androidx.compose.ui.graphics.StrokeCap.Round, join = androidx.compose.ui.graphics.StrokeJoin.Round)
                drawLine(ink, Offset(4 * s, 4 * s), Offset(12 * s, 12 * s), 2f * s, androidx.compose.ui.graphics.StrokeCap.Round)
                val p1 = androidx.compose.ui.graphics.Path().apply { moveTo(12 * s, 7.5f * s); lineTo(12 * s, 12 * s); lineTo(7.5f * s, 12 * s) }
                val p2 = androidx.compose.ui.graphics.Path().apply { moveTo(4 * s, 8.5f * s); lineTo(4 * s, 4 * s); lineTo(8.5f * s, 4 * s) }
                drawPath(p1, ink, style = sw); drawPath(p2, ink, style = sw)
            }
        }
    }
}

/** A tap that is this key's alone: the stage under it never sees the finger. */
private fun Modifier.ownTap(onTap: () -> Unit): Modifier = this.pointerInput(Unit) {
    awaitEachGesture {
        val d = awaitFirstDown()
        d.consume()
        val up = waitForUpOrCancellation()
        if (up != null) { up.consume(); onTap() }
    }
}

/** A round key on the dark bars: 40 across, its mark at 20. On, it is white with the mark in ink (HD). */
@Composable
private fun ToolKey(icon: LineIcon, label: String, enabled: Boolean = true, on: Boolean = false, iconSize: Dp = 20.dp, stroke: Float = 1.8f, onClick: () -> Unit) {
    Box(
        Modifier.size(40.dp).alpha(if (enabled) 1f else 0.35f).clip(CircleShape).background(if (on) Color.White else Color.Transparent)
            .semantics { contentDescription = label; role = Role.Button }
            .press(enabled = enabled, scaleTo = 0.92f, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Icon(icon, if (on) STAGE else Color.White, size = iconSize, stroke = stroke) }
}

@Composable
private fun TextKey(label: String, onClick: () -> Unit) {
    Box(Modifier.height(44.dp).glassDark(CircleShape).press(scaleTo = 0.96f, onClick = onClick).padding(horizontal = 16.dp), contentAlignment = Alignment.Center) {
        Txt(label, P.type.body.copy(fontSize = 15.sp, lineHeight = 19.sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1)
    }
}

/** metal-bright: the white metal of a key on a dark stage. */
internal fun Modifier.brightMetal(shape: androidx.compose.ui.graphics.Shape): Modifier =
    this.metal(Stage, shape)

private fun Modifier.glassDarkPill(): Modifier = this.clip(CircleShape).background(Color(0xB3121211)).border(1.dp, Color.White.copy(alpha = 0.14f), CircleShape)

@Composable
private fun DoneKey(onClick: () -> Unit) {
    Box(Modifier.height(40.dp).brightMetal(CircleShape).press(scaleTo = 0.96f, onClick = onClick).padding(horizontal = 20.dp), contentAlignment = Alignment.Center) {
        Txt(t("common.done"), P.type.body.copy(fontSize = 14.5.sp, lineHeight = 19.sp), color = Color(0xFF1F1D1A), weight = FontWeight.SemiBold, maxLines = 1)
    }
}

// View once: the "1" in a ring; on, it is bright metal and its name opens out beside it.
@Composable
private fun ViewOnceKey(on: Boolean, onClick: () -> Unit) {
    Row(
        Modifier.height(36.dp).clip(CircleShape).then(if (on) Modifier.brightMetal(CircleShape) else Modifier)
            .semantics { contentDescription = t("media.viewOnce.title"); role = Role.Switch }
            .press(scaleTo = 0.94f, haptic = true, onClick = onClick).padding(horizontal = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(Glyphs.viewOnce, if (on) Color(0xFF1F1D1A) else Color.White.copy(alpha = 0.75f), size = 20.dp, stroke = if (on) 2.1f else 1.8f)
        AnimatedVisibility(on, enter = expandHorizontally(spring(stiffness = 500f)) + fadeIn(), exit = shrinkHorizontally(spring(stiffness = 500f)) + fadeOut()) {
            Txt(t("media.viewOnce.title"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 16.sp), color = Color(0xFF1F1D1A), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.padding(start = 6.dp, end = 4.dp))
        }
    }
}

/** The app's slider, in white over the dark editor. */
@Composable
private fun RangeSlider(label: String, value: Float, modifier: Modifier = Modifier, onChange: (Float) -> Unit) =
    app.parley.android.ui.components.GlassSlider(value.coerceIn(0f, 1f), onChange, modifier.height(32.dp), label = label, fill = Color.White, track = Color.White.copy(alpha = 0.2f), ground = Color(0xFF1B1A18))

/** SizeSlider: the slider between a small mark and a large one. */
@Composable
private fun SizeSlider(label: String, value: Float, lo: Float, hi: Float, start: @Composable () -> Unit, end: @Composable () -> Unit, onChange: (Float) -> Unit) {
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
        Box(Modifier.size(28.dp), contentAlignment = Alignment.Center) { start() }
        RangeSlider(label, (value - lo) / (hi - lo), Modifier.weight(1f)) { onChange((lo + it * (hi - lo)).roundToInt().toFloat()) }
        Box(Modifier.size(32.dp), contentAlignment = Alignment.Center) { end() }
    }
}

@Composable
private fun Squiggle(thick: Boolean, color: Color) {
    Canvas(Modifier.size(28.dp, 20.dp)) {
        val s = size.width / 28f
        val path = androidx.compose.ui.graphics.vector.PathParser().parsePathString("M3.5 13.5C7 6.5 9.5 6.5 11.5 12.5S16 17 19 9.5 22.5 6 24.5 6.5").toPath()
        path.transform(androidx.compose.ui.graphics.Matrix().apply { scale(s, s) })
        drawPath(path, color, style = Stroke((if (thick) 4.2f else 1.5f) * s, cap = androidx.compose.ui.graphics.StrokeCap.Round, join = androidx.compose.ui.graphics.StrokeJoin.Round))
    }
}

/** Send, at the end of the row of tools: 48 across, bright metal, a spinner while it goes. */
@Composable
private fun SendKey(label: String, enabled: Boolean, busy: Boolean, onClick: () -> Unit) {
    Box(
        Modifier.size(44.dp).brightMetal(CircleShape).semantics { contentDescription = label; role = Role.Button }.press(enabled = enabled, scaleTo = 0.92f, haptic = true, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { app.parley.android.ui.components.BusySwap(busy, { Spinner(Stage.metalText, 20.dp) }) { Icon(Glyphs.send, Stage.metalText, size = 20.dp, stroke = 2f) } }
}

/** The dark dock the drawing tools come in: the tools and the colour wheel in a light capsule, the stroke size under it. */
@Composable
private fun DrawDock(st: Editor) {
    Column(Modifier.fillMaxWidth().widthIn(max = 480.dp), horizontalAlignment = Alignment.CenterHorizontally) {
    // The colours, above the dock: the colour, how dark, how see-through.
    AnimatedVisibility(st.colourOpen && st.brush != "eraser", enter = fadeIn(tween(140)) + slideInVertically(spring(stiffness = 500f)) { it / 8 }, exit = fadeOut(tween(120)) + slideOutVertically { it / 10 }) {
        Box(
            Modifier.padding(bottom = 12.dp).widthIn(max = 340.dp).fillMaxWidth().clip(RoundedCornerShape(26.dp)).background(Color(0xEB1B1A18))
                .border(1.dp, Color.White.copy(alpha = 0.12f), RoundedCornerShape(26.dp)).padding(start = 14.dp, end = 14.dp, top = 12.dp, bottom = 16.dp),
        ) { ColourPicker(st.penColor, alpha = true, light = false) { st.penColor = it } }
    }
    Column(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(26.dp)).background(Color(0xCC161614))
            .border(1.dp, Color.White.copy(alpha = 0.09f), RoundedCornerShape(26.dp)).padding(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 14.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Box(Modifier.fillMaxWidth()) {
            Row(
                Modifier.fillMaxWidth().height(104.dp).clip(RoundedCornerShape(30.dp)).background(Color(0xF0F3F3F5)).padding(start = 12.dp, end = 12.dp, top = 20.dp),
                verticalAlignment = Alignment.Top,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Row(Modifier.weight(1f).fillMaxHeight(), horizontalArrangement = Arrangement.SpaceEvenly) {
                    DRAW_TOOLS.forEach { id ->
                        val on = st.brush == id
                        // The tool in hand rises out of the tray in one calm move (no bounce, no dimming on the press), drawn
                        // higher rather than laid out again, so nothing round it moves.
                        val lift = androidx.compose.animation.core.animateFloatAsState(if (on) -12f else 0f, spring(dampingRatio = 0.82f, stiffness = 520f), label = "lift")
                        Box(
                            Modifier.width(46.dp).fillMaxHeight().semantics { contentDescription = t("media.editor.tool.$id"); role = Role.RadioButton }
                                .clickable(interactionSource = null, indication = null) { st.brush = id; if (id == "eraser") st.colourOpen = false },
                            contentAlignment = Alignment.TopCenter,
                        ) {
                            Box(Modifier.wrapContentHeight(Alignment.Top, unbounded = true).graphicsLayer { translationY = lift.value * density }) {
                                val art = when (id) { "pen" -> R.drawable.draw_pen; "marker" -> R.drawable.draw_marker; "highlighter" -> R.drawable.draw_highlighter; "ruler" -> R.drawable.draw_ruler; else -> R.drawable.draw_eraser }
                                val tint = when (id) { "pen" -> R.drawable.draw_pen_tint; "marker" -> R.drawable.draw_marker_tint; "highlighter" -> R.drawable.draw_highlighter_tint; else -> null }
                                Image(painterResource(art), null, Modifier.height(104.dp))
                                if (tint != null) Image(painterResource(tint), null, Modifier.height(104.dp), colorFilter = ColorFilter.tint(inkOf(st.penColor) ?: Color.Black, BlendMode.SrcIn))
                            }
                        }
                    }
                }
                // The colour wheel: every colour round the one in hand. It opens the colours above the capsule.
                Box(
                    Modifier.align(Alignment.CenterVertically).size(38.dp).alpha(if (st.brush == "eraser") 0.4f else 1f)
                        .drawBehind { conic() }
                        .semantics { contentDescription = t("media.editor.colour"); role = Role.Button }
                        .press(enabled = st.brush != "eraser", scaleTo = 0.96f) { st.colourOpen = !st.colourOpen }
                        .padding(4.dp).clip(CircleShape).background(Color.White).padding(2.5.dp).clip(CircleShape).background(inkOf(st.penColor) ?: Color.Black),
                )
            }
        }
        SizeSlider(
            if (st.brush == "eraser") t("media.editor.eraserSize") else t("media.editor.penSize"), st.penSize, PEN_MIN, PEN_MAX,
            { Squiggle(false, Color.White.copy(alpha = 0.6f)) }, { Squiggle(true, Color.White.copy(alpha = 0.85f)) },
        ) { st.penSize = it }
    }
    }
}

// ----- Writing on the photo -----

@Composable
internal fun TextWriter(ty: Typing, stageWdp: Float, barTop: Float? = null, onDone: () -> Unit) {
    val context = LocalContext.current
    val density = LocalDensity.current
    val keysUp = WindowInsets.ime.getBottom(density) > 0
    var toolsOpen by remember { mutableStateOf(false) }
    var keysWere by remember { mutableStateOf(keysUp) }
    if (keysWere != keysUp) { keysWere = keysUp; if (!keysUp) toolsOpen = false }
    val folded = keysUp && !toolsOpen
    val focus = remember { FocusRequester() }
    val keyboard = LocalSoftwareKeyboardController.current
    // The keyboard waits to be asked for: a press on the words brings it up.
    val focusManager = androidx.compose.ui.platform.LocalFocusManager.current
    val families = remember { HashMap<String, FontFamily>() }
    fun family(f: String) = families.getOrPut(f) { if (f == "sans") Inter else FontFamily(Faces.of(context, f)) }
    val px = ty.px
    val boxed = ty.style == "box"
    val padX = if (boxed) BOX_X else PLAIN_X
    val padY = if (boxed) BOX_Y else PLAIN_Y
    val maxW = max(px * 2, min(WRAP_EM * px, stageWdp - 48 - padX * 2 * px))
    val ink = inkOf(inkFor(ty.style, ty.color)) ?: Color.White
    val fontSize = with(density) { px.dp.toSp() }
    val style = TextStyle(
        fontFamily = family(ty.font), fontWeight = if (ty.font == "sans") FontWeight.Bold else null, fontSize = fontSize, lineHeight = fontSize * LINE_EM, color = ink, textAlign = TextAlign.Center,
        shadow = if (ty.style == "plain" && !ty.color.equals(INK, true)) Shadow(Color(0x59000000), Offset(0f, px * 0.03f * density.density), px * 0.18f * density.density) else null,
    )
    Box(
        Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.6f)).pointerInput(Unit) { detectTapGestures { onDone() } },
    ) {
        Column(Modifier.fillMaxSize().imePadding()) {
            Row(Modifier.fillMaxWidth().then(if (barTop != null) Modifier.padding(top = barTop.dp) else Modifier.statusBarsPadding()).height(60.dp).padding(horizontal = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                Spacer(Modifier.weight(1f))
                DoneKey(onDone)
            }
            Box(Modifier.weight(1f).fillMaxWidth().padding(horizontal = 24.dp), contentAlignment = Alignment.Center) {
                Box(
                    Modifier.then(if (boxed) Modifier.clip(RoundedCornerShape((BOX_R * px).dp)).background(inkOf(ty.color) ?: Color.White) else Modifier)
                        .pointerInput(Unit) { detectTapGestures { focus.requestFocus(); keyboard?.show() } }
                        .padding(horizontal = (padX * px).dp, vertical = (padY * px).dp)
                        .widthIn(min = (0.6f * px).dp, max = maxW.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    val hint = app.parley.android.ui.components.rememberHint()
                    if (ty.value.text.isEmpty()) hint.Show { Txt(t("media.editor.textPlaceholder"), style.copy(shadow = null), color = ink.copy(alpha = 0.45f), maxLines = 3) }
                    if (ty.style == "outline" && ty.value.text.isNotEmpty()) {
                        androidx.compose.foundation.text.BasicText(ty.value.text, style = style.copy(color = inkOf(contrastOf(ty.color)) ?: Color.Black, shadow = null, drawStyle = Stroke(px * OUTLINE_EM * density.density, join = androidx.compose.ui.graphics.StrokeJoin.Round)))
                    }
                    BasicTextField(
                        ty.value,
                        { v -> ty.value = if (v.text.codePointCount(0, v.text.length) <= MAX_TEXT) v else ty.value },
                        textStyle = style,
                        cursorBrush = SolidColor(ink),
                        keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences, imeAction = ImeAction.Done),
                        keyboardActions = KeyboardActions(onDone = { onDone() }),
                        modifier = Modifier.hinted(hint).focusRequester(focus).semantics { contentDescription = t("media.editor.textField") },
                    )
                }
            }
            // The looks, at the foot: folded into one small key while the keyboard is up, so the words have the room.
            Box(
                Modifier.fillMaxWidth().background(Brush.verticalGradient(listOf(Color.Transparent, Color.Black.copy(alpha = 0.85f))))
                    .pointerInput(Unit) { detectTapGestures { } }
                    .padding(start = 16.dp, end = 16.dp, top = 32.dp).navigationBarsPadding().padding(bottom = 10.dp),
                contentAlignment = Alignment.BottomCenter,
            ) {
                val shape = RoundedCornerShape(if (folded) 24.dp else 26.dp)
                Box(Modifier.clip(shape).background(Color(0xCC161614)).border(1.dp, Color.White.copy(alpha = 0.09f), shape).animateContentSizeSpring()) {
                    if (folded) {
                        Row(
                            Modifier.height(48.dp).semantics { contentDescription = t("media.editor.look"); role = Role.Button }.press(scaleTo = 0.97f) { toolsOpen = true; keyboard?.hide(); focusManager.clearFocus() }.padding(start = 16.dp, end = 14.dp),
                            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp),
                        ) {
                            FontGlyph(family(ty.font), Color.White)
                            Box(Modifier.size(22.dp).clip(CircleShape).background(Color.White).padding(2.dp).clip(CircleShape).background(inkOf(ty.color) ?: Color.White))
                        }
                    } else {
                        Column(Modifier.widthIn(max = 480.dp).fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 14.dp), verticalArrangement = Arrangement.spacedBy(14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                            SizeSlider(t("media.editor.textSize"), ty.px, TEXT_MIN, TEXT_MAX,
                                { Txt("A", P.type.footnote.copy(fontSize = 12.sp, lineHeight = 12.sp), color = Color.White.copy(alpha = 0.6f), weight = FontWeight.Bold) },
                                { Txt("A", P.type.title.copy(fontSize = 21.sp, lineHeight = 21.sp), color = Color.White.copy(alpha = 0.85f), weight = FontWeight.Bold) },
                            ) { ty.px = it }
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                TEXT_STYLES.forEach { s ->
                                    val label = t(when (s) { "box" -> "media.editor.textBox"; "outline" -> "media.editor.textOutline"; else -> "media.editor.textPlain" })
                                    Choice(ty.style == s, label, Modifier.weight(1f), { ty.style = s }) { c -> StyleGlyph(s, c) }
                                }
                            }
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                TEXT_FONTS.forEach { f ->
                                    Choice(ty.font == f, t("media.editor.font.$f"), Modifier.weight(1f), { ty.font = f }) { c -> FontGlyph(family(f), c) }
                                }
                            }
                            Swatches(ty.color) { ty.color = it }
                        }
                    }
                }
            }
        }
    }
}

private fun Modifier.animateContentSizeSpring(): Modifier = this.then(Modifier.animateContentSize(spring(dampingRatio = 1f, stiffness = 420f)))

@Composable
private fun Choice(on: Boolean, label: String, modifier: Modifier, onClick: () -> Unit, content: @Composable (Color) -> Unit) {
    Box(
        modifier.height(44.dp).clip(RoundedCornerShape(14.dp)).then(if (on) Modifier.brightMetal(RoundedCornerShape(14.dp)) else Modifier.background(Color.White.copy(alpha = 0.06f)))
            .semantics { contentDescription = label; role = Role.Button }.press(scaleTo = 0.96f, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { content(if (on) Color(0xFF1F1D1A) else Color.White.copy(alpha = 0.8f)) }
}

@Composable
private fun FontGlyph(family: FontFamily, color: Color) {
    Txt("Aa", TextStyle(fontFamily = family, fontSize = 17.sp, lineHeight = 20.sp, fontWeight = if (family == Inter) FontWeight.Bold else null), color = color, maxLines = 1)
}

@Composable
private fun StyleGlyph(style: String, color: Color) {
    val ts = TextStyle(fontFamily = Inter, fontSize = 17.sp, lineHeight = 20.sp, fontWeight = FontWeight.Bold, textAlign = TextAlign.Center)
    when (style) {
        "box" -> Box(Modifier.size(24.dp, 18.dp).clip(RoundedCornerShape(6.dp)).background(color), contentAlignment = Alignment.Center) {
            Txt("A", ts.copy(fontSize = 15.sp, lineHeight = 16.sp), color = if (color.luminanceOf() > 0.5f) Color(0xFF1F1D1A) else Color.White)
        }
        "outline" -> androidx.compose.foundation.text.BasicText("A", style = ts.copy(color = color, drawStyle = Stroke(1.1f * LocalDensity.current.density, join = androidx.compose.ui.graphics.StrokeJoin.Round)))
        else -> Txt("A", ts, color = color)
    }
}

private fun Color.luminanceOf(): Float = 0.2126f * red + 0.7152f * green + 0.0722f * blue

/** The colours a text can be: seven swatches, and the mix key that opens any colour. */
@Composable
private fun Swatches(value: String, onChange: (String) -> Unit) {
    var open by remember { mutableStateOf(false) }
    val custom = !isSwatch(value)
    val keyboard = androidx.compose.ui.platform.LocalSoftwareKeyboardController.current
    val imeNow = androidx.compose.foundation.layout.WindowInsets.ime
    val density = LocalDensity.current
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        // The panel round it grows on its own spring (animateContentSizeSpring), so the sliders only fade in and out: the panel
        // and what is in it never run on two springs at once.
        AnimatedVisibility(open, enter = fadeIn(tween(220, delayMillis = 70)) + scaleIn(tween(260), initialScale = 0.97f), exit = fadeOut(tween(90))) {
            Box(Modifier.fillMaxWidth().padding(bottom = 12.dp)) { ColourPicker(value, alpha = true, light = false, onMix = onChange) }
        }
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            SWATCHES.forEach { (key, hex) ->
                val on = hex.equals(value, true)
                val k by animateFloatAsState(if (on) 0.8f else 1f, tween(200), label = "swatch")
                Box(
                    Modifier.size(36.dp).semantics { contentDescription = t("media.editor.color.$key"); role = Role.RadioButton }.press(scaleTo = 0.9f) { onChange(hex) },
                    contentAlignment = Alignment.Center,
                ) {
                    Box(Modifier.size(26.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; scaleX = k; scaleY = k }.clip(CircleShape).background(inkOf(hex) ?: Color.White).border(1.dp, if (key == "white") Color.Black.copy(alpha = 0.14f) else Color.White.copy(alpha = 0.16f), CircleShape))
                    if (on) Box(Modifier.fillMaxSize().border(2.5.dp, Color.White, CircleShape))
                }
            }
            Box(
                Modifier.size(36.dp).semantics { contentDescription = if (open) t("common.close") else t("thread.wallpaper.customColour"); role = Role.Button }.press(scaleTo = 0.92f) {
                    // Opened with the keys up, they go down as it opens, giving the words and the sliders the room together.
                    if (!open && imeNow.getBottom(density) > 0) keyboard?.hide()
                    open = !open
                },
                contentAlignment = Alignment.Center,
            ) {
                Box(Modifier.size(28.dp).drawBehind { conic() }.padding(3.dp).clip(CircleShape).background(Color(0xFF1B1A18)).padding(2.dp).clip(CircleShape).background(if (custom) inkOf(value) ?: Color.Transparent else Color(0xFF1B1A18)))
                if (custom) Box(Modifier.fillMaxSize().border(2.5.dp, Color.White, CircleShape))
                if (open) Box(Modifier.size(28.dp).clip(CircleShape).background(Color.White), contentAlignment = Alignment.Center) { Icon(Lucide.x, Color(0xFF1B1A18), size = 16.dp, stroke = 2.6f) }
            }
        }
    }
}

/** status-place.tsx TextArt: words put on an update, in their look and face, `size` on a 360-wide card. */
@Composable
internal fun TextArt(text: String, color: String, look: String, font: String, size: Float, wrap: Float) {
    val context = LocalContext.current
    val density = LocalDensity.current
    val boxed = look == "box"
    val padX = if (boxed) BOX_X else PLAIN_X
    val padY = if (boxed) BOX_Y else PLAIN_Y
    val sans = font.isEmpty() || font == "sans" || font !in TEXT_FONTS
    val family = remember(font) { if (sans) Inter else FontFamily(Faces.of(context, font)) }
    val fs = with(density) { size.dp.toSp() }
    val ink = inkOf(inkFor(look, color)) ?: Color.White
    val style = TextStyle(
        fontFamily = family, fontWeight = if (sans) FontWeight.Bold else null, fontSize = fs, lineHeight = fs * LINE_EM, textAlign = TextAlign.Center, color = ink,
        shadow = if (look == "plain" && !color.equals(INK, true)) Shadow(Color(0x59000000), Offset(0f, size * 0.03f * density.density), size * 0.18f * density.density) else null,
    )
    Box(
        Modifier.widthIn(max = ((wrap + padX * 2) * size).dp)
            .then(if (boxed) Modifier.clip(RoundedCornerShape((BOX_R * size).dp)).background(inkOf(color) ?: Color.White) else Modifier)
            .padding(horizontal = (padX * size).dp, vertical = (padY * size).dp),
    ) {
        if (look == "outline") androidx.compose.foundation.text.BasicText(text, style = style.copy(color = inkOf(contrastOf(color)) ?: Color.Black, shadow = null, drawStyle = Stroke(size * OUTLINE_EM * density.density, join = androidx.compose.ui.graphics.StrokeJoin.Round)))
        androidx.compose.foundation.text.BasicText(text, style = style)
    }
}
