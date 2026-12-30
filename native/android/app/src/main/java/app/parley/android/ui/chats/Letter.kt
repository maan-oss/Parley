package app.parley.android.ui.chats

import androidx.compose.animation.core.Easing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animate
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.GenericShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathOperation
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.scale
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.drawText
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.rememberTextMeasurer
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ui.components.RollText
import app.parley.android.ui.components.Txt
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

// An envelope as its sender made it, and the card in it (components/parley/letter.tsx, letter.css): photographs of paper, wax and stamps, dyed
// once (LetterArt.paint) and moved as pictures. How it lies is a LetterPose, moved by a clock or by a finger.

internal val DESK_INK = Color(0xFF231D17)
internal val CARD_INK = Color(0xFF2B2621)
internal val SOFT_INK = Color(0xFF6B6156)
internal val CREAM = Color(0xFFFDF8EE)

internal class LetterPose(turn: Float = 0f, flap: Float = 0f, card: Float = 0f, crack: Float = 0f, wax: Float = 1f, mark: Float = 0f) {
    /** 0 its front, 1 its back. */
    var turn by mutableFloatStateOf(turn)
    /** 0 shut, 1 open. */
    var flap by mutableFloatStateOf(flap)
    /** 0 in it, 1 drawn up. */
    var card by mutableFloatStateOf(card)
    /** The wax broken across: half of it goes with the flap. */
    var crack by mutableFloatStateOf(crack)
    /** 0 not there yet, 1 pressed. */
    var wax by mutableFloatStateOf(wax)
    /** The postmark. */
    var mark by mutableFloatStateOf(mark)
    /** 0 on the desk, 1 held over it. */
    var lift by mutableFloatStateOf(0f)
    /** The whole of it knocked down as something lands on it: 0 to 1 and back. */
    var jolt by mutableFloatStateOf(0f)

    /** Opened by how far it has been pulled: the wax breaks across, the flap lifts with its half of it, then the card comes up (letter-fx.ts pulled). */
    fun pulled(x: Float) {
        fun part(a: Float, b: Float) = InOut.transform(((x - a) / (b - a)).coerceIn(0f, 1f))
        crack = part(0.06f, 0.2f); flap = part(0.12f, 0.62f); card = part(0.5f, 1f)
    }
    suspend fun knock() { animate(0f, 1f, animationSpec = tween(90)) { v, _ -> jolt = v }; animate(1f, 0f, animationSpec = tween(170)) { v, _ -> jolt = v } }
    suspend fun mend(from: Float) = animate(from, 0f, animationSpec = tween(340, easing = InOut)) { v, _ -> pulled(v) }
}
internal val InOut = Easing { x -> if (x < 0.5f) 4 * x * x * x else 1 - (-2 * x + 2).let { it * it * it } / 2 }
internal val EaseOut = Easing { x -> 1 - (1 - x).let { it * it * it } }
internal val EaseIn = Easing { x -> x * x * x }
internal suspend fun glide(from: Float, to: Float, ms: Int, by: Easing = InOut, set: (Float) -> Unit) { if (ms <= 0) set(to) else animate(from, to, animationSpec = tween(ms, easing = by)) { v, _ -> set(v) } }

/** What the postmark says: the plan's day. */
internal class Postmark(val day: String, val month: String)
internal fun initialOf(name: String): String = name.trim().firstOrNull { it.isLetter() }?.uppercase().orEmpty()

/** The hands a name or a card is written in, evened out: a script's small letters are small. */
internal fun letterStyle(font: Int, size: Float, line: Float = 1.2f): TextStyle {
    val k = when (font) { 13 -> 0.86f; 6 -> 0.68f; 3 -> 0.56f; 0 -> 0.62f; else -> 1f }
    val base = P_BODY.copy(fontSize = (size * k).sp, lineHeight = (size * k * line).sp, letterSpacing = 0.sp)
    return when (font) {
        13 -> base.copy(fontFamily = inviteFont(13), fontWeight = FontWeight.Normal)
        6 -> base.copy(fontFamily = inviteFont(6), fontWeight = FontWeight.Bold, fontStyle = androidx.compose.ui.text.font.FontStyle.Italic)
        3 -> base.copy(fontFamily = androidx.compose.ui.text.font.FontFamily.Monospace, fontWeight = FontWeight.Medium, letterSpacing = (-0.03f * size * k).sp)
        0 -> base.copy(fontFamily = P_FAMILY, fontWeight = FontWeight.SemiBold, letterSpacing = (-0.02f * size * k).sp)
        else -> base.copy(fontFamily = inviteFont(12), fontWeight = FontWeight.Normal)
    }
}
private val P_BODY = TextStyle()
private val P_FAMILY get() = app.parley.android.ui.theme.Inter

/** What a name is written with: foil is a run of light over metal, an ink one colour. */
internal fun inkPaint(ink: String): Brush = when (ink) {
    "gold" -> Brush.linearGradient(0f to Color(0xFF94703A), 0.18f to Color(0xFFECD498), 0.34f to Color(0xFFBD9149), 0.5f to Color(0xFFF7E8BD), 0.64f to Color(0xFFAE833F), 0.82f to Color(0xFFE5C886), 1f to Color(0xFF96713A))
    "silver" -> Brush.linearGradient(0f to Color(0xFF8D9298), 0.18f to Color(0xFFECEEF0), 0.34f to Color(0xFFA9AEB4), 0.5f to Color(0xFFFAFBFB), 0.64f to Color(0xFF9AA0A7), 0.82f to Color(0xFFDFE2E5), 1f to Color(0xFF90959B))
    else -> androidx.compose.ui.graphics.SolidColor(LetterArt.inks[ink] ?: CARD_INK)
}

/** One part of it, dyed: at once when it is small or has been before, else as soon as it is done, what was there staying till then. */
@Composable
internal fun rememberPaper(part: String, hex: String, w: Dp, liner: String = "", on: Boolean = true): ImageBitmap? {
    val px = with(LocalDensity.current) { w.roundToPx() }
    var last by remember { mutableStateOf<ImageBitmap?>(null) }
    if (!on) return null
    val now = remember(part, hex, px, liner) { if (px < 260) LetterArt.paint(part, hex, px, liner) else LetterArt.had(part, hex, px, liner) }
    LaunchedEffect(part, hex, px, liner) { last = now ?: kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) { LetterArt.paint(part, hex, px, liner) } }
    return now ?: last
}
internal fun DrawScope.whole(img: ImageBitmap?, size: Size = this.size, alpha: Float = 1f) { if (img != null) drawImage(img, IntOffset.Zero, IntSize(img.width, img.height), IntOffset.Zero, IntSize(size.width.roundToInt(), size.height.roundToInt()), alpha = alpha, filterQuality = androidx.compose.ui.graphics.FilterQuality.Medium) }

/** An envelope `w` wide. Small ones leave out what couldn't be read; one that `opens` has its inside too. */
@Composable
internal fun Letter(look: LetterLook, w: Dp, modifier: Modifier = Modifier, to: String = "", from: String = "", mark: Postmark? = null, pose: LetterPose = remember { LetterPose() }, opens: Boolean = false, card: @Composable BoxScope.() -> Unit = {}) {
    val h = w * 0.69f
    val small = w < 130.dp
    val back = pose.turn > 0.5f
    val ground = LetterArt.colour(look.paper)
    val shadow = remember { LetterArt.picture("shadow") }
    val both = opens || back; val face = opens || !back
    val front = rememberPaper("front", look.paper, w, on = face)
    val pocket = rememberPaper("pocket", look.paper, w, on = both); val flap = rememberPaper("flap", look.paper, w, on = both)
    val inside = rememberPaper("inside", look.paper, w, look.liner, on = opens); val lining = rememberPaper("back", look.paper, w, look.liner, on = opens)
    Box(modifier.size(w, h).graphicsLayer { translationY = pose.jolt * 3.dp.toPx() }) {
        Canvas(Modifier.fillMaxSize()) {
            if (shadow == null) return@Canvas
            // Thinner as it turns edge on; softer and further off as it is lifted.
            val wide = abs(kotlin.math.cos(pose.turn * Math.PI)).toFloat().coerceAtLeast(0.05f); val k = 1f + pose.lift * 0.05f
            withTransform({ scale(wide * k, k, center); translate(-size.width * 0.1765f, -size.height * 0.17f + pose.lift * size.width * 0.05f) }) { whole(shadow, Size(size.width * 1.353f, size.height * 1.617f), 1f - pose.lift * 0.45f) }
        }
        Box(Modifier.fillMaxSize().graphicsLayer { cameraDistance = 15f; val a = pose.turn; rotationY = if (a <= 0.5f) a * 180f else (a - 1f) * 180f }) {
            if (!back) {
                val stamp = remember(look.stamp) { LetterArt.picture("st-" + look.stamp) }
                Canvas(Modifier.fillMaxSize()) {
                    drawRect(ground); whole(front)
                    val s = size.width * 0.205f
                    withTransform({ translate(size.width * 0.956f - s, size.height * 0.06f); rotate(1.2f, Offset(s / 2, s / 2)) }) { whole(stamp, Size(s, s)) }
                }
                if (mark != null && !small) Mark(mark, pose, LetterArt.light(look.paper) < 0.5f)
                if (to.isNotEmpty() && !small) Box(Modifier.offset(w * 0.09f, h * 0.42f).size(w * 0.83f, h * 0.44f), contentAlignment = Alignment.CenterStart) {
                    val fit = min(1f, 15f / to.length)
                    androidx.compose.foundation.text.BasicText(to, style = letterStyle(look.font, w.value * 0.132f * fit).copy(brush = inkPaint(LetterArt.ink(look))), maxLines = 2, overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis, modifier = Modifier.padding(horizontal = w * 0.015f, vertical = w * 0.012f))
                }
            } else {
                val open = pose.flap > 0.5f
                if (opens) {
                    Canvas(Modifier.fillMaxSize()) { whole(inside) }
                    if (open) Canvas(Modifier.fillMaxSize().offset(y = -h).graphicsLayer { transformOrigin = TransformOrigin(0.5f, 1f); cameraDistance = 12f; rotationX = (1f - pose.flap) * -180f }) { whole(lining) }
                    // The card stands taller than its envelope: what of it is below the pocket isn't there to be seen.
                    if (pose.flap > 0.02f) Box(Modifier.offset(y = w * -1.2f).requiredSizeTop(w, w * 1.89f - 1.5.dp).clipToBounds()) {
                        Box(Modifier.align(Alignment.TopCenter).offset(y = w * 1.225f).size(w * 0.865f, w * 1.211f).graphicsLayer { translationY = -pose.card * w.toPx() * 1.06f }, content = card)
                    }
                }
                val shade = remember { LetterArt.picture("shade") }
                Canvas(Modifier.fillMaxSize()) { whole(pocket); val o = 1f - pose.flap * 2.4f; if (o > 0f) whole(shade, alpha = o) }
                if (!open) Box(Modifier.fillMaxSize().graphicsLayer { transformOrigin = TransformOrigin(0.5f, 0f); cameraDistance = 12f; rotationX = pose.flap * 180f }) {
                    Canvas(Modifier.fillMaxSize()) { whole(flap) }
                    if (pose.crack > 0f) Wax(look, w, if (small) "" else initialOf(from), small, pose, up = true)
                }
                Wax(look, w, if (small) "" else initialOf(from), small, pose, up = false)
            }
        }
    }
}
/** Its own size, laid from its top left corner whatever its place would allow. */
private fun Modifier.requiredSizeTop(w: Dp, h: Dp): Modifier = this.wrapContentSize(Alignment.TopStart, unbounded = true).size(w, h)

@Composable
private fun Mark(mark: Postmark, pose: LetterPose, dark: Boolean) {
    val measure = rememberTextMeasurer()
    Canvas(Modifier.fillMaxSize()) {
        if (pose.mark <= 0f) return@Canvas
        val u = size.width * 0.31f / 150f
        // Struck across paper and stamp alike: dark where it is on the stamp, and what can be seen where it is on the paper.
        val stamp = Path().apply { addRect(androidx.compose.ui.geometry.Rect(size.width * 0.766f, size.height * 0.082f, size.width * 0.946f, size.height * 0.338f)) }
        fun struck(ink: Color) = withTransform({ translate(size.width * 0.535f, size.height * 0.065f); scale(u, u, Offset.Zero); rotate(-8f, Offset(112f, 36f)); val k = 1.5f - 0.5f * pose.mark; scale(k, k, Offset(112f, 36f)) }) {
            val c = ink.copy(alpha = pose.mark.coerceIn(0f, 1f) * 0.68f); val line = Stroke(1.15f)
            drawCircle(c, 31f, Offset(113f, 36f), style = line); drawCircle(c, 21f, Offset(113f, 36f), style = line)
            for (y in listOf(14f, 25f, 36f, 47f, 58f)) drawPath(Path().apply { moveTo(0f, y); for (i in 0 until 4) { quadraticTo(i * 20f + 5f, y - 3f, i * 20f + 10f, y); quadraticTo(i * 20f + 15f, y + 3f, i * 20f + 20f, y) } }, c, style = line)
            fun say(t: String, fs: Float, y: Float) { val r = measure.measure(t, TextStyle(color = c, fontFamily = inviteFont(13), fontSize = (fs / density / fontScale).sp), maxLines = 1, softWrap = false); drawText(r, topLeft = Offset(113f - r.size.width / 2f, y - r.size.height / 2f)) }
            say(mark.day, 17f, 32f); say(mark.month, 9.5f, 45f)
        }
        if (!dark) struck(CARD_INK) else { clipPath(stamp, androidx.compose.ui.graphics.ClipOp.Difference) { struck(Color(0xFFD9CDB4)) }; clipPath(stamp) { struck(CARD_INK) } }
    }
}

private val BREAK = listOf(1.05f to 0.46f, 0.88f to 0.52f, 0.73f to 0.45f, 0.58f to 0.54f, 0.44f to 0.47f, 0.29f to 0.55f, 0.15f to 0.48f, -0.05f to 0.53f)
/** The wax: whole till it breaks, then one half goes with the flap and one stays. */
@Composable
private fun BoxScope.Wax(look: LetterLook, w: Dp, initial: String, plain: Boolean, pose: LetterPose, up: Boolean) {
    val s = w * 0.27f
    val img = rememberPaper("wax", look.wax, s)
    val face = lerp(LetterArt.colour(look.wax), Color.Black, 0.24f)
    val measure = rememberTextMeasurer()
    val first = remember(initial, w) { measure.measure(initial.ifEmpty { "\u2665\uFE0E" }, TextStyle(fontFamily = inviteFont(12), fontSize = (w.value * 0.122f).sp)) }
    Canvas(Modifier.offset(w * 0.365f, w * 0.69f * 0.57f).size(s).graphicsLayer { val k = 1.7f - 0.7f * pose.wax; scaleX = k; scaleY = k; rotationZ = (1 - pose.wax) * -14f + if (up) 0f else pose.crack * 2.5f; translationY = if (up) 0f else pose.crack * size.height * 0.05f; alpha = min(1f, pose.wax * 2.5f) }) {
        if (img == null) return@Canvas
        val side = size.width
        val half = Path().apply { val y = if (up) -0.3f else 1.4f; moveTo(-0.3f * side, y * side); lineTo(1.3f * side, y * side); lineTo(1.3f * side, 0.46f * side); BREAK.forEach { lineTo(it.first * side, it.second * side) }; lineTo(-0.3f * side, 0.53f * side); close() }
        fun seal() {
            for (i in 1..4) translate(i * side * 0.008f, i * side * 0.019f) { drawImage(img, IntOffset.Zero, IntSize(img.width, img.height), IntOffset.Zero, IntSize(side.roundToInt(), side.roundToInt()), alpha = 0.13f, colorFilter = ColorFilter.tint(Color(0xFF140A04))) }
            whole(img)
            if (plain) return
            val e = side * 0.008f
            fun three(draw: (Color) -> Unit) { translate(e, e * 1.2f) { draw(Color.White.copy(alpha = 0.5f)) }; translate(-e * 0.9f, -e) { draw(Color.Black.copy(alpha = 0.5f)) }; draw(face) }
            if (look.seal == "initial") { val at = Offset((side - first.size.width) / 2f - side * 0.02f, (side - first.size.height) / 2f); three { drawText(first, it, at) } }
            else LetterArt.seals[look.seal]?.let { p -> three { c -> withTransform({ translate(side * 0.32f, side * 0.32f); scale(side * 0.36f / 24f, side * 0.36f / 24f, Offset.Zero) }) { drawPath(p, c) } } }
        }
        if (pose.crack > 0f) clipPath(half) { seal() } else seal()
    }
}

// ----- The card in it -----

/** How large its words are, and in which hand: a line or two in the one chosen, more of them in a book face that reads at length (letter.tsx wordsStyle). `w`: the card's width. */
internal fun wordsStyle(words: String, font: Int, w: Dp): TextStyle {
    val n = words.length + words.count { it == '\n' } * 18
    val size = when { n <= 44 -> 10.4f; n <= 100 -> 7.7f; n <= 170 -> 6.6f; else -> 5.8f }
    val f = if (n <= 44 || font != 12) font else 13
    val k = when (f) { 12 -> 1.14f; 13 -> 1f / 0.86f; 6 -> 0.8f / 0.68f; 3 -> 0.72f / 0.56f; else -> 0.74f / 0.62f }
    return letterStyle(f, w.value / 100f * size * k, if (f == 12) 1.22f else 1.38f).copy(color = CARD_INK, textAlign = TextAlign.Center, lineBreak = androidx.compose.ui.text.style.LineBreak.Heading)
}
internal fun fromStyle(font: Int, w: Dp): TextStyle = letterStyle(font, w.value * 0.096f).copy(color = Color(0xFF6A1F2B), textAlign = TextAlign.Center)

/** The card: the words, who it is from, what is given, and what was drawn on it. `w`: how wide it is; seven fifths of that tall. */
@Composable
internal fun Note(look: LetterLook, w: Dp, amount: String = "", words: String = "", from: String = "", aim: String = "", lines: List<CardLine> = emptyList(), modifier: Modifier = Modifier, editWords: (@Composable () -> Unit)? = null, editFrom: (@Composable () -> Unit)? = null, over: @Composable BoxScope.() -> Unit = {}) {
    val card = remember { LetterArt.picture("card") }
    Box(modifier.size(w, w * 1.4f).shadow(5.dp, spotColor = Color(0x99281C10), ambientColor = Color(0x66281C10)).drawBehind { drawRect(CREAM); whole(card); if (lines.isNotEmpty()) drawing(lines) }, contentAlignment = Alignment.Center) {
        Column(Modifier.fillMaxSize().padding(w * 0.09f), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
            if (editWords != null) editWords() else if (words.isNotEmpty()) androidx.compose.foundation.text.BasicText(words, style = wordsStyle(words, look.font, w))
            if (editFrom != null || from.isNotEmpty()) Box(Modifier.padding(top = w * 0.05f)) { if (editFrom != null) editFrom() else androidx.compose.foundation.text.BasicText(from, style = fromStyle(look.font, w), maxLines = 2) }
            if (amount.isNotEmpty()) Column(Modifier.padding(top = w * 0.055f), horizontalAlignment = Alignment.CenterHorizontally) {
                Box(Modifier.padding(bottom = w * 0.04f).size(w * 0.11f, 1.dp).background(Color(0xFFB98D46)))
                RollText(amount, letterStyle(13, w.value * 0.098f * amountFit(amount, 17), 1.15f).copy(fontFeatureSettings = "lnum, pnum"), color = CARD_INK)
                if (aim.isNotEmpty()) androidx.compose.foundation.text.BasicText(aim, style = letterStyle(13, w.value * 0.063f, 1.35f).copy(color = SOFT_INK, textAlign = TextAlign.Center), maxLines = 1)
            }
        }
        over()
    }
}

/** What drifts out, once, over the whole of what it is in. */
@Composable
internal fun Dust(kind: String, x: Float = 0.5f, y: Float = 0.42f, modifier: Modifier = Modifier.fillMaxSize()) {
    if (LocalReduceMotion.current) return
    var t by remember { mutableFloatStateOf(0f) }
    LaunchedEffect(Unit) { animate(0f, DUST_SECONDS, animationSpec = tween((DUST_SECONDS * 1000).toInt(), easing = LinearEasing)) { v, _ -> t = v } }
    Canvas(modifier) { dust(kind, Offset(x * size.width, y * size.height), t) }
}
