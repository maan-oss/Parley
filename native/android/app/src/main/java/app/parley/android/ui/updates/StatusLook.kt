package app.parley.android.ui.updates

import androidx.compose.foundation.layout.Box
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.LinearGradientShader
import androidx.compose.ui.graphics.RadialGradientShader
import androidx.compose.ui.graphics.Shader
import androidx.compose.ui.graphics.ShaderBrush
import androidx.compose.ui.graphics.Shadow
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.LineHeightStyle
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.em
import app.parley.android.R
import app.parley.android.ui.components.Txt
import app.parley.android.ui.theme.Inter
import kotlin.math.abs
import kotlin.math.cbrt
import kotlin.math.cos
import kotlin.math.floor
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.sin

// lib/look.ts, as the website has it: the colours a text update can wear, washed from a lighter top to a deeper foot, the
// faces its words can be set in, and the fitting that sizes the words to the card the same on every phone.

/** The colours offered for a text update, in the composer's order. */
internal val STATUS_COLOURS: Map<String, Long> = linkedMapOf(
    "teal" to 0xFF0B7A70, "green" to 0xFF147D46, "blue" to 0xFF1D68D6, "indigo" to 0xFF4450D4, "violet" to 0xFF7445D9,
    "magenta" to 0xFFB5288A, "rose" to 0xFFC2265F, "coral" to 0xFFC33D2C, "orange" to 0xFFB3520B, "amber" to 0xFFA06000,
    "slate" to 0xFF4A5A6E, "midnight" to 0xFF1E2B47, "cream" to 0xFFF4EEE2,
)
internal val STATUS_BGS = STATUS_COLOURS.keys.toList()
internal const val DEFAULT_STATUS_BACKGROUND = "teal"
/** The colour a new text update starts on: a quiet one, so opening it never lights up the room (lib/look.ts START_STATUS_BACKGROUND). */
internal const val START_STATUS_BACKGROUND = "midnight"
private val OWN = Regex("^#[0-9a-fA-F]{6}$")
internal fun isOwnColour(id: String?) = id != null && OWN.matches(id)

/** An update's colour as one colour: a ready one, one of the person's own (a hex), else the default. */
internal fun statusColour(bg: String?): Color = when {
    isOwnColour(bg) -> Color(0xFF000000 or bg!!.substring(1).toLong(16))
    bg != null && STATUS_COLOURS.containsKey(bg) -> Color(STATUS_COLOURS.getValue(bg))
    else -> Color(STATUS_COLOURS.getValue(DEFAULT_STATUS_BACKGROUND))
}

internal fun hexOf(c: Color): String = "#%02x%02x%02x".format((c.red * 255).toInt(), (c.green * 255).toInt(), (c.blue * 255).toInt())

/** How light a colour reads (0 black, 1 white). */
internal fun lightness(c: Color): Float {
    fun lin(v: Float) = if (v <= 0.04045f) v / 12.92f else ((v + 0.055f) / 1.055f).toDouble().pow(2.4).toFloat()
    return 0.2126f * lin(c.red) + 0.7152f * lin(c.green) + 0.0722f * lin(c.blue)
}

/** Light backgrounds take dark words; everything else white. */
internal fun isLightStatus(bg: String?): Boolean = if (isOwnColour(bg)) lightness(statusColour(bg)) > 0.45f else bg == "cream" || bg == "paper" || bg == "sand"

/** color-mix(in oklab, a (1-t), b t): the way the website mixes a colour with white or black. */
internal fun oklabMix(a: Color, b: Color, t: Float): Color {
    fun toLin(v: Float) = if (v <= 0.04045f) v / 12.92f else ((v + 0.055f) / 1.055f).toDouble().pow(2.4).toFloat()
    fun toSrgb(v: Float) = if (v <= 0.0031308f) 12.92f * v else (1.055 * v.toDouble().pow(1 / 2.4) - 0.055).toFloat()
    fun lab(c: Color): FloatArray {
        val r = toLin(c.red); val g = toLin(c.green); val bb = toLin(c.blue)
        val l = cbrt(0.4122214708f * r + 0.5363325363f * g + 0.0514459929f * bb)
        val m = cbrt(0.2119034982f * r + 0.6806995451f * g + 0.1073969566f * bb)
        val s = cbrt(0.0883024619f * r + 0.2817188376f * g + 0.6299787005f * bb)
        return floatArrayOf(0.2104542553f * l + 0.7936177850f * m - 0.0040720468f * s, 1.9779984951f * l - 2.4285922050f * m + 0.4505937099f * s, 0.0259040371f * l + 0.7827717662f * m - 0.8086757660f * s)
    }
    val x = lab(a); val y = lab(b)
    val L = x[0] + (y[0] - x[0]) * t; val A = x[1] + (y[1] - x[1]) * t; val B = x[2] + (y[2] - x[2]) * t
    val l = (L + 0.3963377774f * A + 0.2158037573f * B).let { it * it * it }
    val m = (L - 0.1055613458f * A - 0.0638541728f * B).let { it * it * it }
    val s = (L - 0.0894841775f * A - 1.2914855480f * B).let { it * it * it }
    fun c(v: Float) = toSrgb(v).coerceIn(0f, 1f)
    return Color(
        c(4.0767416621f * l - 3.3077115913f * m + 0.2309699292f * s),
        c(-1.2684380046f * l + 2.6097574011f * m - 0.3413193965f * s),
        c(-0.0041960863f * l - 0.7034186147f * m + 1.7076926715f * s),
        a.alpha + (b.alpha - a.alpha) * t,
    )
}

private fun deepenOf(bg: String?) = if (bg == "cream" || (isOwnColour(bg) && lightness(statusColour(bg)) > 0.45f)) 0.06f else 0.14f

/** The colours at the top and the foot of an update's wash (the composer's bars fade into them). */
internal fun statusEdges(bg: String?): Pair<Color, Color> {
    val c = statusColour(bg)
    return oklabMix(c, Color.White, 0.04f) to oklabMix(c, Color.Black, deepenOf(bg))
}

/** A CSS linear-gradient at `deg` (0 up, 90 right), its line as long as the box needs, stops at fractions. */
internal fun cssLinear(deg: Float, vararg stops: Pair<Float, Color>): Brush = object : ShaderBrush() {
    override fun createShader(size: Size): Shader {
        val a = Math.toRadians(deg.toDouble())
        val dx = sin(a).toFloat(); val dy = -cos(a).toFloat()
        val half = (abs(size.width * dx) + abs(size.height * dy)) / 2
        val c = Offset(size.width / 2, size.height / 2)
        return LinearGradientShader(Offset(c.x - dx * half, c.y - dy * half), Offset(c.x + dx * half, c.y + dy * half), stops.map { it.second }, stops.map { it.first })
    }
}

/** radial-gradient(120% 90% at x y, ...): an ellipse 1.2 of the width across and 0.9 of the height down. */
private fun cssRadial(atX: Float, atY: Float, vararg stops: Pair<Float, Color>): Brush = object : ShaderBrush() {
    override fun createShader(size: Size): Shader {
        val rx = size.width * 1.2f; val ry = size.height * 0.9f
        val m = android.graphics.Matrix().apply { setScale(1f, ry / rx, size.width * atX, size.height * atY) }
        return RadialGradientShader(Offset(size.width * atX, size.height * atY), rx, stops.map { it.second }, stops.map { it.first }).also { it.setLocalMatrix(m) }
    }
}

/** statusBackground: the colour's wash (165deg, lighter top, the colour at 45%, deeper foot), or an old background as it was. */
internal fun wash(bg: String?): Brush {
    if (bg != null && !STATUS_COLOURS.containsKey(bg) && !isOwnColour(bg)) LEGACY[bg]?.let { return it }
    val c = statusColour(bg)
    val (top, foot) = statusEdges(bg)
    return cssLinear(165f, 0f to top, 0.45f to c, 1f to foot)
}

private val LEGACY: Map<String, Brush> = mapOf(
    "dusk" to cssRadial(0.2f, 0f, 0f to Color(0xFF5B5650), 0.6f to Color(0xFF1F1D1A), 1f to Color(0xFF12110F)),
    "ember" to cssRadial(0.8f, 0f, 0f to Color(0xFFE1A36B), 0.45f to Color(0xFF9B4F2A), 1f to Color(0xFF2A1710)),
    "moss" to cssRadial(0.1f, 0.1f, 0f to Color(0xFFA9C49A), 0.5f to Color(0xFF4B6B45), 1f to Color(0xFF1A2A18)),
    "ocean" to cssRadial(0.9f, 0f, 0f to Color(0xFF8FD0E6), 0.5f to Color(0xFF2F6F8F), 1f to Color(0xFF0F2A3A)),
    "plum" to cssRadial(0.3f, 0f, 0f to Color(0xFFC9A4D6), 0.5f to Color(0xFF6B3F7A), 1f to Color(0xFF241531)),
    "paper" to Brush.verticalGradient(listOf(Color(0xFFFBF8F2), Color(0xFFEBE5D6))),
    "graphite" to Brush.verticalGradient(listOf(Color(0xFF4A4A4A), Color(0xFF1C1C1C))),
    "sand" to cssRadial(0.5f, 0f, 0f to Color(0xFFF2E3C6), 0.6f to Color(0xFFD8B98B), 1f to Color(0xFF8A6A40)),
)

// ----- Faces -----

/** A face a text update can be set in: the family, the weight it's drawn in, and how big it looks beside the others. */
internal class StatusFace(val id: String, val family: FontFamily, val weight: FontWeight, val scale: Float)

internal val STATUS_FACES: List<StatusFace> = listOf(
    StatusFace("sans", Inter, FontWeight.Bold, 1f),
    StatusFace("serif", FontFamily(Font(R.font.status_serif, FontWeight.SemiBold)), FontWeight.SemiBold, 1.04f),
    StatusFace("hand", FontFamily(Font(R.font.status_hand, FontWeight.Bold)), FontWeight.Bold, 1.32f),
    StatusFace("condensed", FontFamily(Font(R.font.status_condensed, FontWeight.SemiBold)), FontWeight.SemiBold, 1.12f),
    StatusFace("mono", FontFamily(Font(R.font.status_mono, FontWeight.Bold)), FontWeight.Bold, 0.86f),
)
internal fun faceOf(id: String?): StatusFace = STATUS_FACES.firstOrNull { it.id == id } ?: STATUS_FACES[0]

private val INDIC = Regex("[ऀ-ൿ]")
private val TALL = Regex("[؀-ۿऀ-෿฀-໿ༀ-࿿]")

/** The faces worth offering for these words: the typewriter face has no Indian letters. */
internal fun facesFor(text: String): List<StatusFace> = if (INDIC.containsMatchIn(text)) STATUS_FACES.filter { it.id != "mono" } else STATUS_FACES

/** statusTextStyle: the stepped size (by length) and the line height that goes with it. */
internal class WordsLook(val face: StatusFace, val px: Float, val lineHeight: Float, val scale: Float)

internal fun statusLook(text: String, font: String?): WordsLook {
    val f = faceOf(font)
    val n = text.codePointCount(0, text.length)
    val lines = text.split("\n").size
    val weight = maxOf(n, lines * 18)
    val px = when { weight <= 24 -> 40f; weight <= 60 -> 33f; weight <= 120 -> 27f; weight <= 240 -> 22f; weight <= 420 -> 18.5f; else -> 16f }
    val indic = INDIC.containsMatchIn(text)
    val tall = TALL.containsMatchIn(text)
    val scale = if (indic) min(f.scale, 1.04f) else f.scale
    val lh = if (tall) (if (px >= 27) 1.36f else 1.45f) else if (px >= 27) 1.14f else 1.28f
    return WordsLook(f, Math.round(px * scale * 10) / 10f, lh, scale)
}

internal const val STATUS_TEXT_INSET = 56f

/** textBox: the card's text area on a card `cardW` wide (the composer and viewer use 360), at most `room` tall. */
internal fun textBox(cardW: Float, room: Float = Float.POSITIVE_INFINITY): Pair<Float, Float> {
    val w = maxOf(120f, cardW - STATUS_TEXT_INSET * 2)
    return w to maxOf(120f, min(Math.round(w * 1.55f).toFloat(), room))
}

/** The words' style at a size (in dp, so a phone's text size setting doesn't change how an update looks). */
@Composable
internal fun wordsStyle(look: WordsLook, sizeDp: Float, ink: Color, shadow: Boolean): TextStyle {
    val d = LocalDensity.current
    val size = with(d) { sizeDp.dp.toSp() }
    return TextStyle(
        fontFamily = look.face.family, fontWeight = look.face.weight, fontSize = size, lineHeight = (look.lineHeight).em,
        letterSpacing = (-0.015).em, textAlign = TextAlign.Center, color = ink,
        lineHeightStyle = LineHeightStyle(LineHeightStyle.Alignment.Center, LineHeightStyle.Trim.None),
        shadow = if (shadow) Shadow(Color.Black.copy(alpha = 0.28f), Offset(0f, with(d) { 2.dp.toPx() }), with(d) { 16.dp.toPx() }) else null,
    )
}

/**
 * fitStatusText: the size (on a card 360 wide) that fits these words into the box, as large as 44 and no smaller than 16
 * (each times the face's scale), whole words kept whole: a size at which a word would break across lines doesn't fit.
 * `oneLine`: as big as fits without breaking at all (the composer's hint).
 */
@Composable
internal fun rememberFit(text: String, font: String?, boxW: Float, boxH: Float, oneLine: Boolean = false): Float {
    val measurer = rememberTextMeasurer(cacheSize = 32)
    val d = LocalDensity.current
    val look = statusLook(text, font)
    return remember(text, font, boxW, boxH, oneLine, d.density, d.fontScale) {
        if (text.isEmpty() || boxW <= 0 || boxH <= 0) return@remember look.px
        val wPx = with(d) { boxW.dp.roundToPx() }
        val hPx = with(d) { boxH.dp.toPx() }
        val measured = if (text.endsWith("\n")) "$text " else text
        fun fits(px: Float): Boolean {
            val style = TextStyle(fontFamily = look.face.family, fontWeight = look.face.weight, fontSize = with(d) { px.dp.toSp() }, lineHeight = look.lineHeight.em, letterSpacing = (-0.015).em, textAlign = TextAlign.Center)
            if (oneLine) {
                val r = measurer.measure(measured, style, softWrap = false, constraints = Constraints())
                return r.size.width <= wPx + 1 && r.size.height <= hPx
            }
            val r = measurer.measure(measured, style, constraints = Constraints(maxWidth = wPx))
            return r.size.height <= hPx && !breaksWord(r, measured)
        }
        var lo = 16f * look.scale
        var hi = 44f * look.scale
        var best = lo
        if (fits(hi)) best = hi else repeat(7) {
            val mid = (lo + hi) / 2
            if (fits(mid)) { best = mid; lo = mid } else hi = mid
        }
        floor(best * 2) / 2
    }
}

/** Whether a line ends inside a word (the words didn't fit whole at this size). */
private fun breaksWord(r: TextLayoutResult, text: String): Boolean {
    for (line in 0 until r.lineCount - 1) {
        val end = r.getLineEnd(line)
        if (end <= 0 || end >= text.length) continue
        if (!text[end - 1].isWhitespace() && !text[end].isWhitespace() && text[end - 1] != '-') return true
    }
    return false
}

/**
 * StatusWords: a text update's words in their face, fitted to the text area of a card `cardW` x `cardH` (dp) and drawn grown to
 * it, white (or dark on a light colour) unless the poster gave them a colour of their own (meta.ink).
 */
@Composable
internal fun StatusWords(text: String, bg: String, font: String?, ink: String?, cardW: Dp, cardH: Dp, modifier: Modifier = Modifier) {
    val grow = cardW.value / 360f
    val (bw, bh) = textBox(360f, (cardH.value - 224f) * 360f / maxOf(1f, cardW.value))
    val fitted = rememberFit(text, font, bw, bh)
    val light = isLightStatus(bg)
    val colour = inkOf(ink) ?: if (light) Color(0xFF1D1B18) else Color.White
    val look = statusLook(text, font)
    Box(modifier) {
        Txt(text, wordsStyle(look, fitted * grow, colour, shadow = !light), color = colour)
    }
}

/** meta.ink: "#rrggbb" or "#rrggbbaa", else null. */
internal fun inkOf(hex: String?): Color? {
    if (hex == null || !Regex("^#[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$").matches(hex)) return null
    val rgb = hex.substring(1, 7).toLong(16)
    val a = if (hex.length == 9) hex.substring(7, 9).toInt(16) / 255f else 1f
    return Color(0xFF000000 or rgb).copy(alpha = a)
}
