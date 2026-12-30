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

// An envelope as its sender made it, and the card in it (components/parley/letter.tsx, letter.css): paper and print, a stamp, an address,
// wax. How it lies is a LetterPose, moved by a clock or by a finger.

internal val DESK_INK = Color(0xFF2C211B)
private val WARM = Color(0xFF28160A)
internal val CREAM = Color(0xFFFFFAF0)

internal class LetterPose(turn: Float = 0f, flap: Float = 0f, card: Float = 0f, crack: Float = 0f, wax: Float = 1f, mark: Float = 0f) {
    /** 0 its front, 1 its back. */
    var turn by mutableFloatStateOf(turn)
    /** 0 shut, 1 open. */
    var flap by mutableFloatStateOf(flap)
    /** 0 in it, 1 drawn up; 2 over it, on its way in. */
    var card by mutableFloatStateOf(card)
    /** The wax breaking. */
    var crack by mutableFloatStateOf(crack)
    /** 0 not there yet, 1 pressed. */
    var wax by mutableFloatStateOf(wax)
    /** The postmark. */
    var mark by mutableFloatStateOf(mark)
    /** The whole of it knocked down as something lands on it: 0 to 1 and back. */
    var jolt by mutableFloatStateOf(0f)

    /** Opened by how far it has been pulled: the wax goes first, then the flap, then the card (letter-fx.ts pulled). */
    fun pulled(x: Float) {
        fun part(a: Float, b: Float) = InOut.transform(((x - a) / (b - a)).coerceIn(0f, 1f))
        crack = part(0.12f, 0.42f); flap = part(0.2f, 0.58f); card = part(0.5f, 1f)
    }
    suspend fun knock() { animate(0f, 1f, animationSpec = tween(90)) { v, _ -> jolt = v }; animate(1f, 0f, animationSpec = tween(170)) { v, _ -> jolt = v } }
    suspend fun mend(from: Float) = animate(from, 0f, animationSpec = tween(240)) { v, _ -> pulled(v) }
}
internal val InOut = Easing { x -> if (x < 0.5f) 4 * x * x * x else 1 - (-2 * x + 2).let { it * it * it } / 2 }
internal val EaseOut = Easing { x -> 1 - (1 - x).let { it * it * it } }
internal val EaseIn = Easing { x -> x * x * x }
internal suspend fun glide(from: Float, to: Float, ms: Int, by: Easing = InOut, set: (Float) -> Unit) { if (ms <= 0) set(to) else animate(from, to, animationSpec = tween(ms, easing = by)) { v, _ -> set(v) } }

/** What the postmark says: the plan's day. */
internal class Postmark(val day: String, val month: String)

internal fun initialOf(name: String): String = name.trim().firstOrNull { it.isLetter() }?.uppercase().orEmpty()
private fun insideGround(l: LetterLook) = if (l.lining == "plain") LetterArt.colour(l.inside) else if (LetterArt.light(l.inside) > 0.74f) Color(0xFF4F4136) else Color(0xFFFFF6E6)

private fun DrawScope.paper(ground: Color, tile: Brush?, size: Size = this.size) { drawRect(ground, size = size); if (tile != null) drawRect(tile, size = size) }
private fun DrawScope.grain(img: ImageBitmap?) {
    if (img == null) return
    val k = max(size.width * 1.1f / img.width, size.height / img.height)
    val w = (size.width / k).roundToInt().coerceIn(1, img.width); val h = (size.height / k).roundToInt().coerceIn(1, img.height)
    drawImage(img, IntOffset((img.width - w) / 2, (img.height - h) / 2), IntSize(w, h), IntOffset.Zero, IntSize(size.width.roundToInt(), size.height.roundToInt()), alpha = 0.5f, blendMode = BlendMode.Multiply)
}
/** The stripes round an airmail envelope. */
private fun DrawScope.airmail(print: Color, other: Color) {
    val w = size.width; val m = w * 0.028f; val step = w * 0.0535f
    val edge = Path.combine(PathOperation.Difference, Path().apply { addRect(Rect(Offset.Zero, size)) }, Path().apply { addRect(Rect(m, m, w - m, size.height - m)) })
    clipPath(edge) { var x = -size.height; var i = 0; while (x < w + size.height) { drawLine(if (i % 2 == 0) print else other, Offset(x, size.height), Offset(x + size.height, 0f), w * 0.019f); x += step; i++ } }
}
/** A stamp's paper, its edge of holes; `s` across. */
internal fun stampEdge(s: Float, n: Int = 9): Path {
    val holes = Path(); val step = s / n; val r = step * 0.31f
    for (i in 0..n) for (o in listOf(Offset(i * step, 0f), Offset(i * step, s), Offset(0f, i * step), Offset(s, i * step))) holes.addOval(Rect(o, r))
    return Path.combine(PathOperation.Difference, Path().apply { addRect(Rect(0f, 0f, s, s)) }, holes)
}
internal fun DrawScope.stamp(img: ImageBitmap?, edge: Path, s: Float) {
    translate(0f, s * 0.012f) { drawPath(edge, WARM.copy(alpha = 0.22f)) }
    drawPath(edge, Color(0xFFFFFDF6))
    val m = s * 0.085f
    if (img != null) drawImage(img, IntOffset.Zero, IntSize(img.width, img.height), IntOffset(m.roundToInt(), m.roundToInt()), IntSize((s - 2 * m).roundToInt(), (s - 2 * m).roundToInt()))
}

private val POCKET = GenericShape { s, _ -> moveTo(0f, 0f); lineTo(s.width / 2, s.height * 0.56f); lineTo(s.width, 0f); lineTo(s.width, s.height); lineTo(0f, s.height); close() }
private fun flapPath(s: Size) = Path().apply { moveTo(0f, 0f); lineTo(s.width, 0f); lineTo(s.width * 0.54f, s.height * 0.95f); quadraticTo(s.width * 0.5f, s.height * 1.02f, s.width * 0.46f, s.height * 0.95f); close() }
/** Where the wax breaks: its left piece, and the rest. */
private fun broken(s: Float, left: Boolean) = Path().apply {
    val line = listOf(0.54f to -0.1f, 0.46f to 0.2f, 0.57f to 0.44f, 0.44f to 0.7f, 0.51f to 1.1f)
    moveTo(if (left) -0.1f * s else 1.1f * s, -0.1f * s); line.forEach { lineTo(it.first * s, it.second * s) }; lineTo(if (left) -0.1f * s else 1.1f * s, 1.1f * s); close()
}

/** An envelope `w` wide and two thirds of that tall. Small ones leave out what couldn't be read. */
@Composable
internal fun Letter(look: LetterLook, w: Dp, modifier: Modifier = Modifier, to: String = "", from: String = "", mark: Postmark? = null, pose: LetterPose = remember { LetterPose() }, card: @Composable BoxScope.() -> Unit = {}) {
    val h = w * 0.6667f
    val small = w < 130.dp
    val paper = LetterArt.colour(look.paper)
    val grain = remember(small) { if (small) null else InviteArt.open("paper")?.let { it.asImageBitmap() } }
    val round = RoundedCornerShape(w * 0.018f)
    val ink = if (LetterArt.light(look.paper) < 0.5f) CREAM else DESK_INK
    val back = pose.turn > 0.5f
    val measure = rememberTextMeasurer()
    Box(modifier.size(w, h).graphicsLayer { cameraDistance = 14f; translationY = pose.jolt * 5.dp.toPx(); val k = 1f - 0.012f * pose.jolt; scaleX = k; scaleY = k; val a = pose.turn; rotationY = if (a <= 0.5f) a * 180f else (a - 1f) * 180f }) {
        if (!back) {
            Box(Modifier.fillMaxSize().shadow(w * 0.035f, round, spotColor = WARM, ambientColor = WARM).clip(round).drawWithCache {
                val tile = LetterArt.tile(look.pattern, look.print, size.width / 330f)
                val s = size.width * 0.2f; val edge = stampEdge(s); val img = LetterArt.picture("st-" + look.stamp)
                onDrawBehind {
                    paper(paper, tile)
                    if (look.air) airmail(LetterArt.colour(look.print), if (look.print == "#2b4ec2") Color(0xFFC8293A) else Color(0xFF2B4EC2))
                    grain(grain)
                    withTransform({ translate(size.width * 0.945f - s, size.height * 0.075f); rotate(2.5f, Offset(s / 2, s / 2)) }) { stamp(img, edge, s) }
                }
            })
            if (mark != null && !small) Canvas(Modifier.fillMaxSize()) {
                if (pose.mark <= 0f) return@Canvas
                val u = size.width * 0.3f / 150f
                withTransform({ translate(size.width * 0.53f, size.height * 0.1125f); scale(u, u, Offset.Zero); rotate(-7f, Offset(112f, 40f)); val k = 1.7f - 0.7f * pose.mark; scale(k, k, Offset(112f, 40f)) }) {
                    val c = ink.copy(alpha = pose.mark.coerceIn(0f, 1f) * 0.64f); val line = Stroke(1.8f)
                    drawCircle(c, 32f, Offset(112f, 40f), style = line); drawCircle(c, 21.5f, Offset(112f, 40f), style = line)
                    for (y in listOf(20f, 33f, 46f, 59f)) drawPath(Path().apply { moveTo(2f, y); var x = 2f; for (i in 0 until 4) { quadraticTo(x + 4.5f, y - 3.5f, x + 9f, y); quadraticTo(x + 13.5f, y + 3.5f, x + 18f, y); x += 18f } }, c, style = line)
                    fun say(t: String, fs: Float, y: Float) { val r = measure.measure(t, TextStyle(color = c, fontSize = (fs / density / fontScale).sp, fontWeight = FontWeight.ExtraBold), maxLines = 1, softWrap = false); drawText(r, topLeft = Offset(112f - r.size.width / 2f, y - r.size.height / 2f)) }
                    say(mark.day, 13f, 35.5f); say(mark.month, 8f, 47f)
                }
            }
            if (to.isNotEmpty() && !small) {
                val plate = look.pattern != "plain"
                val fs = w.value * 0.066f
                Column(
                    Modifier.offset(w * 0.085f, h * 0.48f).widthIn(max = w * 0.66f).then(if (plate) Modifier.graphicsLayer { rotationZ = -1.6f }.shadow(1.dp, RoundedCornerShape(w * 0.012f)).background(CREAM, RoundedCornerShape(w * 0.012f)).padding(horizontal = (fs * 0.72f).dp, vertical = (fs * 0.42f).dp) else Modifier),
                ) {
                    Txt(to, planTitleStyle(look.font, P.type.body.copy(fontSize = fs.sp, lineHeight = (fs * 1.16f).sp, letterSpacing = 0.sp)), color = if (plate) DESK_INK else ink, maxLines = 2)
                    if (from.isNotEmpty()) Txt(from, P.type.footnote.copy(fontSize = (fs * 0.54f).sp, lineHeight = (fs * 0.78f).sp), color = (if (plate) DESK_INK else ink).copy(alpha = 0.74f), weight = FontWeight.Medium, maxLines = 1)
                }
            }
        } else {
            val open = pose.flap > 0.51f
            Box(Modifier.fillMaxSize().padding(0.75.dp).shadow(w * 0.035f, round, spotColor = WARM, ambientColor = WARM).clip(round).drawWithCache { val tile = LetterArt.tile(look.lining, look.inside, size.width / 330f * 0.8f); onDrawBehind { paper(insideGround(look), tile); drawRect(Brush.verticalGradient(0f to WARM.copy(alpha = 0.24f), 0.4f to Color.Transparent)) } })
            val flap = @Composable {
                Box(Modifier.fillMaxWidth().height(h * 0.64f).graphicsLayer { transformOrigin = TransformOrigin(0.5f, 0f); scaleY = 1f - 1.96f * pose.flap }.drawWithCache {
                    val p = flapPath(size)
                    val out = LetterArt.tile(look.pattern, look.print, size.width / 330f); val inn = LetterArt.tile(look.lining, look.inside, size.width / 330f * 0.8f)
                    onDrawBehind {
                        if (!open) for (i in 1..3) translate(0f, i * 0.9.dp.toPx()) { drawPath(p, WARM.copy(alpha = 0.11f)) }
                        clipPath(p) { if (open) paper(insideGround(look), inn) else { paper(paper, out); grain(grain); drawRect(Color.White.copy(alpha = 0.05f)) } }
                    }
                })
            }
            if (open) flap()
            Box(Modifier.align(Alignment.TopCenter).offset(y = h * 0.05f).size(w * 0.9f, h * 0.9f).graphicsLayer { translationY = -pose.card * size.height * 0.62f }, content = card)
            Box(Modifier.fillMaxSize().clip(round).clip(POCKET).drawWithCache {
                val tile = LetterArt.tile(look.pattern, look.print, size.width / 330f)
                val a = Path().apply { moveTo(0f, 0f); lineTo(size.width * 0.52f, size.height * 0.58f); lineTo(0f, size.height); close() }
                val b = Path().apply { moveTo(size.width, 0f); lineTo(size.width * 0.48f, size.height * 0.58f); lineTo(size.width, size.height); close() }
                val c = Path().apply { moveTo(0f, size.height); lineTo(size.width / 2, size.height * 0.47f); lineTo(size.width, size.height); close() }
                onDrawBehind { paper(paper, tile); grain(grain); drawPath(a, WARM.copy(alpha = 0.07f)); drawPath(b, WARM.copy(alpha = 0.13f)); drawPath(c, Brush.verticalGradient(0.47f to Color.White.copy(alpha = 0.28f), 1f to Color.White.copy(alpha = 0.04f))) }
            })
            if (!open) flap()
            if (pose.wax > 0f && pose.crack < 1f) Wax(look, w * 0.25f, if (small) "" else initialOf(from), small, pose, Modifier.align(Alignment.TopCenter).offset(y = h * 0.6f - w * 0.125f))
        }
    }
}

@Composable
private fun Wax(look: LetterLook, s: Dp, initial: String, plain: Boolean, pose: LetterPose, modifier: Modifier) {
    val wax = LetterArt.colour(look.wax)
    val press = lerp(wax, Color.Black, 0.52f)
    val img = remember { LetterArt.picture("wax") }
    val measure = rememberTextMeasurer()
    Canvas(modifier.size(s).graphicsLayer { val k = 2.3f - 1.3f * pose.wax; scaleX = k; scaleY = k; rotationZ = (1 - pose.wax) * -20f; alpha = min(1f, pose.wax * 2.5f) }) {
        val side = size.width; val c = pose.crack
        fun whole() {
            if (img != null) {
                val to = IntSize(side.roundToInt(), side.roundToInt())
                for (i in 1..3) drawImage(img, IntOffset.Zero, IntSize(img.width, img.height), IntOffset(0, (i * side * 0.013f).roundToInt()), to, alpha = 0.13f, colorFilter = ColorFilter.tint(Color(0xFF280E08)))
                drawImage(img, IntOffset.Zero, IntSize(img.width, img.height), IntOffset.Zero, to, colorFilter = ColorFilter.tint(wax, BlendMode.Modulate))
            }
            if (plain) return
            if (look.seal == "initial") {
                val r = measure.measure(initial, TextStyle(fontFamily = inviteFont(5), fontWeight = FontWeight.Bold, fontSize = (side * 0.37f / density / fontScale).sp))
                val at = Offset((side - r.size.width) / 2f, (side - r.size.height) / 2f)
                drawText(r, Color.White.copy(alpha = 0.5f), at + Offset(0f, side * 0.012f)); drawText(r, press, at)
            } else LetterArt.seals[look.seal]?.let { p -> withTransform({ translate(side * 0.3f, side * 0.3f); scale(side * 0.4f / 24f, side * 0.4f / 24f, Offset.Zero) }) { translate(0f, 0.9f) { drawPath(p, Color.White.copy(alpha = 0.5f)) }; drawPath(p, press) } }
        }
        if (c <= 0f) whole()
        else for (left in listOf(true, false)) {
            val dir = if (left) -1f else 1f
            val o = (2.4f - 2.4f * c).coerceIn(0f, 1f)
            val go: DrawScope.() -> Unit = { clipPath(broken(side, left)) { whole() } }
            drawContext.canvas.saveLayer(Rect(-side * 2, -side, side * 3, side * 6), androidx.compose.ui.graphics.Paint().apply { alpha = o })
            withTransform({ translate(dir * c * side * 0.49f, c * c * side * 3.4f); rotate(dir * c * 78f, Offset(side / 2, side / 2)) }, go)
            drawContext.canvas.restore()
        }
    }
}

/** The card in it: what is given, the words, who it is from, and what was drawn on it. `w`: how wide it is. */
@Composable
internal fun Note(look: LetterLook, w: Dp, amount: String = "", words: String = "", from: String = "", aim: String = "", lines: List<CardLine> = emptyList(), modifier: Modifier = Modifier, over: @Composable BoxScope.() -> Unit = {}) {
    val k = w.value
    val round = RoundedCornerShape(w * 0.012f)
    Box(modifier.size(w, w * 0.64f).shadow(1.5.dp, round).clip(round).drawWithCache {
        val m = size.width * 0.026f
        val tile = LetterArt.tile(if (look.lining == "plain") "stripes" else look.lining, look.inside, size.width / 330f * 0.5f)
        onDrawBehind { drawRect(CREAM); if (tile != null) drawRect(tile); drawRect(CREAM, Offset(m, m), Size(size.width - 2 * m, size.height - 2 * m)); if (lines.isNotEmpty()) drawing(lines) }
    }, contentAlignment = Alignment.Center) {
        Column(Modifier.padding(w * 0.06f), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(w * 0.014f)) {
            @Composable fun set(fs: Float, lh: Float) = planTitleStyle(look.font, P.type.body.copy(fontSize = fs.sp, lineHeight = (fs * lh).sp, letterSpacing = 0.sp))
            if (amount.isNotEmpty()) { val fs = k * (if (amount.length > 8) 0.115f else 0.145f); RollText(amount, set(fs, 1.12f), color = DESK_INK, weight = if (look.font in listOf(0, 1, 3)) FontWeight.ExtraBold else null) }
            if (aim.isNotEmpty() && amount.isNotEmpty()) Txt(aim, P.type.body.copy(fontSize = (k * 0.04f).sp, lineHeight = (k * 0.054f).sp), color = DESK_INK, weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.clip(CircleShape).background(DESK_INK.copy(alpha = 0.08f)).padding(horizontal = w * 0.03f, vertical = w * 0.007f))
            if (words.isNotEmpty()) Txt(words, set(k * (if (words.length > 110) 0.042f else if (amount.isNotEmpty()) 0.054f else 0.07f), 1.28f).let { if (look.font in listOf(0, 1, 3)) it.copy(fontWeight = FontWeight.Medium) else it }.copy(lineBreak = androidx.compose.ui.text.style.LineBreak.Heading), color = DESK_INK, align = TextAlign.Center, maxLines = if (amount.isNotEmpty()) 4 else 6, modifier = Modifier.widthIn(max = w * (if (amount.isNotEmpty()) 0.7f else 0.78f)))
            if (from.isNotEmpty()) Txt(from, P.type.body.copy(fontSize = (k * 0.041f).sp, lineHeight = (k * 0.056f).sp), color = DESK_INK.copy(alpha = 0.7f), weight = FontWeight.SemiBold, maxLines = 1)
        }
        over()
    }
}

/** What flies out, once, over the whole of what it is in. */
@Composable
internal fun Burst(kind: String, x: Float = 0.5f, y: Float = 0.42f, modifier: Modifier = Modifier.fillMaxSize()) {
    if (LocalReduceMotion.current) return
    var t by remember { mutableFloatStateOf(0f) }
    LaunchedEffect(Unit) { animate(0f, BURST_SECONDS, animationSpec = tween((BURST_SECONDS * 1000).toInt(), easing = LinearEasing)) { v, _ -> t = v } }
    Canvas(modifier) { burst(kind, Offset(x * size.width, y * size.height), t) }
}
