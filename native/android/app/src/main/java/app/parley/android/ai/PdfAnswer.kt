package app.parley.android.ai

import android.graphics.Bitmap
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.PdfPages
import app.parley.android.data.t
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.LocalNav
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import kotlin.math.abs
import kotlin.math.floor

/**
 * An answer from one's PDFs, in the Parley AI chat (pdf-answer.tsx): the page that says it. While the PDFs are looked through, their
 * real first pages go past like a deck being riffled; then the right page comes out of the pile, whole, and the view moves in on the
 * words, and a highlighter is drawn over the sentence and, stronger, over the answer in it. All of it is one drawing on one clock.
 */

private const val RIFFLE = 150f
private const val LEAST = 900L
/** The page out of the pile, a moment whole, in on the words; and when the pen starts and the words under it come. */
private const val OUT = 390f
private const val WHOLE = 570f
private const val IN = 1300f
private const val PEN = 1120f
private const val SAID = 1450f
private const val END = 4000f
private val Pop = CubicBezierEasing(0.2f, 0.9f, 0.3f, 1f)
private val Move = CubicBezierEasing(0.5f, 0f, 0.1f, 1f)
private val Hand = CubicBezierEasing(0.4f, 0.1f, 0.3f, 1f)
private val STROKE = Color(0xFFFFE76E)
private val ANSWER = Color(0xFFFFCB14)
private val RTL = Regex("[\\u0590-\\u08ff\\ufb1d-\\ufefc]")

private fun span(ms: Float, from: Float, time: Float) = ((ms - from) / time).coerceIn(0f, 1f)
private fun mix(a: Float, b: Float, k: Float) = a + (b - a) * k

/** Strokes of the pen over a page whose top left is at 0,0 and which is [w] by [h]: the sentence line by line, then the answer. */
fun DrawScope.penOver(line: List<PdfBox>, mark: List<PdfBox>, answered: Boolean, rtl: Boolean, w: Float, h: Float, ms: Float) {
    fun stroke(b: PdfBox, k: Float, color: Color) {
        if (k <= 0f) return
        val pad = b.h * 0.12f
        val x = (b.x - 40) / 10000f * w; val y = (b.y - pad) / 10000f * h
        val wide = (b.w + 80) / 10000f * w; val tall = (b.h + pad * 1.6f) / 10000f * h
        withTransform({ rotate(-0.25f, Offset(x + wide / 2, y + tall / 2)) }) {
            drawRoundRect(color, Offset(if (rtl) x + wide * (1 - k) else x, y), Size(wide * k, tall), CornerRadius(tall * 0.2f, tall * 0.28f), blendMode = BlendMode.Multiply)
        }
    }
    var at = 0f
    for (b in line) {
        val time = 140f + b.w / 10000f * 340f
        stroke(b, Hand.transform(span(ms, at, time)), STROKE.copy(alpha = 0.55f))
        at += time * 0.82f
    }
    if (answered) mark.forEachIndexed { i, b -> stroke(b, Hand.transform(span(ms, at + 80f + i * 200f, 260f)), ANSWER.copy(alpha = 0.82f)) }
}

/** Where the page stands once the view has moved in: wide enough for the words to be read, the answer in the middle. */
private class CloseUp(hit: PdfHit, val roomW: Float, val roomH: Float, dp: Float) {
    val w: Float
    val h: Float
    val x: Float
    val y: Float
    init {
        val boxes = hit.mark.ifEmpty { hit.line }
        val x0 = boxes.minOf { it.x }; val x1 = boxes.maxOf { it.x + it.w }; val y0 = boxes.minOf { it.y }; val y1 = boxes.maxOf { it.y + it.h }
        val letter = boxes.minOf { it.h } / 10000f
        val wide = minOf(maxOf(18 * dp / (letter * hit.tall), roomW), roomW * 0.88f * 10000 / (x1 - x0).coerceAtLeast(1), roomW * 2.5f)
        w = maxOf(wide, roomW * 0.92f)
        h = w * hit.tall
        val edge = 14 * dp
        fun hold(v: Float, size: Float, room: Float) = if (size + edge * 2 <= room) (room - size) / 2 else minOf(edge, maxOf(room - size - edge, v))
        x = hold(roomW / 2 - (x0 + x1) / 20000f * w, w, roomW)
        y = hold(roomH * 0.47f - (y0 + y1) / 20000f * h, h, roomH)
    }
}

private fun DrawScope.sheetShadow(x: Float, y: Float, w: Float, h: Float, a: Float) {
    for (i in 1..5) drawRoundRect(Color.Black.copy(alpha = 0.035f * a), Offset(x - i * 1.1f.dp.toPx() + 1.dp.toPx(), y + i * 1.6f.dp.toPx()), Size(w + (i * 2.2f - 2f).dp.toPx(), h), CornerRadius((5 + i).dp.toPx()))
}

/** The pages in the pile, the top one flicked away to the side again and again: [t] in sheets gone past. */
private fun DrawScope.deck(faces: List<ImageBitmap>, t: Float, alpha: Float) {
    if (faces.isEmpty() || alpha <= 0f) return
    val w = 128.dp.toPx()
    val top = floor(t).toInt()
    for (i in top + 4 downTo top - 2) {
        val p = t - i
        val b = faces[Math.floorMod(i, faces.size)]
        val h = w * b.height / b.width
        // Under the top one it waits, a little lower and smaller; past it, it is on its way off.
        val fly = if (p > 0f && i >= 0) (p / 2.2f).coerceAtMost(1f).let { it * it * (1.6f - 0.6f * it) } else 0f
        val deep = (-p).coerceIn(0f, 4f)
        val a = alpha * if (p > 0f) (1f - (p - 0.9f) / 1.1f).coerceIn(0f, 1f) else (4f - deep).coerceIn(0f, 1f)
        if (a <= 0f || i < 0) continue
        val turn = Math.floorMod(i * 37, 9) - 4f
        val scale = 1f - deep * 0.025f
        val cx = size.width / 2 + (Math.floorMod(i * 23, 7) - 3).dp.toPx() - 178.dp.toPx() * fly
        val cy = size.height / 2 - (deep * 5).dp.toPx() - 26.dp.toPx() * fly
        withTransform({ translate(cx - w / 2, cy - h / 2); rotate(turn - 20f * fly, Offset(w / 2, h)); scale(scale, scale, Offset(w / 2, h)) }) {
            sheetShadow(0f, 0f, w, h, a)
            drawRoundRect(Color.White.copy(alpha = a), size = Size(w, h), cornerRadius = CornerRadius(5.dp.toPx()))
            drawImage(b, dstOffset = IntOffset.Zero, dstSize = IntSize(w.toInt(), h.toInt()), alpha = a)
        }
    }
}

/** Where the page is cut, whether it is white there: words fade into white, a coloured band is only cut. */
private class Whites(b: Bitmap, p: CloseUp) {
    val left: Boolean; val right: Boolean; val top: Boolean; val bottom: Boolean
    init {
        fun white(at: (Float) -> Pair<Float, Float>) = (0 until 60).count { i ->
            val (x, y) = at((i + 0.5f) / 60)
            val c = b.getPixel((x / p.w * b.width).toInt().coerceIn(0, b.width - 1), (y / p.h * b.height).toInt().coerceIn(0, b.height - 1))
            minOf(android.graphics.Color.red(c), android.graphics.Color.green(c), android.graphics.Color.blue(c)) > 238
        } >= 48
        val x0 = maxOf(0f, -p.x); val x1 = minOf(p.w, p.roomW - p.x) - 1; val y0 = maxOf(0f, -p.y); val y1 = minOf(p.h, p.roomH - p.y) - 1
        left = white { x0 to mix(y0, y1, it) }; right = white { x1 to mix(y0, y1, it) }; top = white { mix(x0, x1, it) to y0 }; bottom = white { mix(x0, x1, it) to y1 }
    }
}

/** One place found: its page, drawn at the width it ends at; [clock] in milliseconds since it came out of the pile. */
private fun DrawScope.page(hit: PdfHit, pic: ImageBitmap, p: CloseUp, white: Whites, ms: Float) {
    val sheet = 128.dp.toPx() / p.w
    val whole = minOf((p.roomH - 26.dp.toPx()) / p.h, (p.roomW - 26.dp.toPx()) / p.w)
    val a = Pop.transform(span(ms, 0f, OUT))
    val b = Move.transform(span(ms, WHOLE, IN - WHOLE))
    val k0 = mix(sheet, whole, a)
    val k = mix(k0, 1f, b)
    val x = mix((p.roomW - p.w * k0) / 2, p.x, b)
    val y = mix((p.roomH - p.h * k0) / 2, p.y, b)
    sheetShadow(x, y, p.w * k, p.h * k, 1f)
    withTransform({ translate(x, y); scale(k, k, Offset.Zero) }) {
        drawRect(Color.White, size = Size(p.w, p.h))
        drawImage(pic, dstOffset = IntOffset.Zero, dstSize = IntSize(p.w.toInt(), p.h.toInt()))
        penOver(hit.line, hit.mark, hit.answer.isNotEmpty(), RTL.containsMatchIn(hit.text), p.w, p.h, ms - PEN)
    }
    // Where the words run on past the frame, they fade rather than being cut.
    val f = span(ms, 1000f, 400f)
    if (f <= 0f) return
    val side = 40.dp.toPx(); val foot = 32.dp.toPx()
    val l = maxOf(0f, p.x); val r = minOf(p.roomW, p.x + p.w)
    fun fade(from: Offset, to: Offset, at: Offset, s: Size) = drawRect(Brush.linearGradient(listOf(Color.White.copy(alpha = f), Color.White.copy(alpha = 0.7f * f), Color.White.copy(alpha = 0f)), from, to), at, s)
    if (p.x < 0 && white.left) fade(Offset(0f, 0f), Offset(side, 0f), Offset(0f, 0f), Size(side, p.roomH))
    if (p.x + p.w > p.roomW && white.right) fade(Offset(p.roomW, 0f), Offset(p.roomW - side, 0f), Offset(p.roomW - side, 0f), Size(side, p.roomH))
    if (p.y < 0 && white.top) fade(Offset(0f, 0f), Offset(0f, foot), Offset(l, 0f), Size(r - l, foot))
    if (p.y + p.h > p.roomH && white.bottom) fade(Offset(0f, p.roomH), Offset(0f, p.roomH - foot), Offset(l, p.roomH - foot), Size(r - l, foot))
}

@Composable
fun PdfAnswer(hits: List<PdfHit>, faces: List<Bitmap>, live: Boolean, onHold: () -> Unit, onSettled: () -> Unit) {
    val c = P.colors
    val still = LocalReduceMotion.current
    val ctx = LocalContext.current
    val nav = LocalNav.current
    val dp = LocalDensity.current.density
    // Whether this answer is being found now rather than one from before: only then does the view travel.
    val fresh = remember { live && !still }
    var at by remember { mutableIntStateOf(0) }
    var stepped by remember { mutableIntStateOf(0) }
    // The pile stays until the page has come out of it, after the looking itself is done.
    var pile by remember { mutableStateOf<List<ImageBitmap>>(emptyList()) }
    if (faces.size > pile.size) pile = faces.map { it.asImageBitmap() }
    val went = remember { mutableFloatStateOf(0f) }
    var pics by remember { mutableStateOf<Map<Int, ImageBitmap>>(emptyMap()) }
    var waited by remember { mutableStateOf(!fresh) }
    val clock = remember { Animatable(if (fresh) 0f else END) }
    val out = hits.isNotEmpty() && pics.containsKey(0) && waited

    LaunchedEffect(Unit) { if (fresh) { kotlinx.coroutines.delay(LEAST); waited = true } }
    LaunchedEffect(out, pile.isEmpty()) {
        if (!fresh || pile.isEmpty()) return@LaunchedEffect
        var last = withFrameNanos { it }
        val stop = clock.value
        while (!out || clock.value - stop < 500f) withFrameNanos { now -> went.floatValue += (now - last) / 1_000_000f / RIFFLE; last = now }
    }
    LaunchedEffect(out) {
        if (!out) return@LaunchedEffect
        onSettled()
        if (fresh && stepped == 0) clock.animateTo(END, tween(END.toInt(), easing = LinearEasing))
    }

    Column(Modifier.widthIn(max = 440.dp).fillMaxWidth()) {
        BoxWithConstraints(
            Modifier.fillMaxWidth().height(300.dp).clip(RoundedCornerShape(24.dp)).background(c.foreground.copy(alpha = 0.055f)).testTag(if (out) "pdf-found" else "pdf-looking")
                .semantics { contentDescription = hits.getOrNull(at)?.let { "${it.name}, ${t("thread.pdf.pages.page", "n" to it.page.toString())}. ${it.text}" } ?: t("thread.ai.pdfLooking") }
                .pointerInput(hits.size) {
                    var far = 0f
                    detectHorizontalDragGestures(onDragStart = { far = 0f }, onDragEnd = {
                        val by = if (far < 0) 1 else -1
                        if (abs(far) > 36.dp.toPx() && at + by in hits.indices) { stepped = by; at += by }
                    }) { change, d -> far += d; change.consume() }
                }
                .press(enabled = out, scaleTo = 0.99f) { hits.getOrNull(at)?.let { h -> nav?.push(Route.Pdf(h.messageId, h.src, "${h.name}.pdf", h)) } },
        ) {
            val W = constraints.maxWidth.toFloat(); val H = constraints.maxHeight.toFloat()
            // The page wanted, and the next, drawn on this phone at the width they are shown.
            LaunchedEffect(hits, at, W) {
                for (i in listOf(at, at + 1)) {
                    val h = hits.getOrNull(i) ?: continue
                    if (pics.containsKey(i)) continue
                    val f = PdfAsk.file(ctx, h.messageId, h.src, "${h.name}.pdf") ?: continue
                    val doc = PdfPages.open(f) ?: continue
                    doc.draw(h.page - 1, CloseUp(h, W, H, dp).w.toInt())?.let { pics = pics + (i to it.asImageBitmap()) }
                    doc.close()
                }
            }
            if (fresh && pile.isNotEmpty()) Canvas(Modifier.fillMaxSize()) { val a = 1f - span(clock.value, 120f, 220f); if (stepped == 0) deck(pile, went.floatValue, a) }
            if (out) AnimatedContent(
                at,
                transitionSpec = { slideInHorizontally(tween(420, easing = CubicBezierEasing(0.3f, 0f, 0.1f, 1f))) { it * stepped } togetherWith slideOutHorizontally(tween(420, easing = CubicBezierEasing(0.3f, 0f, 0.1f, 1f))) { -it * stepped } },
                label = "place",
            ) { i ->
                val h = hits.getOrNull(i); val pic = pics[i]
                val place = remember(h, W) { h?.let { CloseUp(it, W, H, dp) } }
                val white = remember(pic, place) { if (pic != null && place != null) Whites(pic.asAndroidBitmap(), place) else null }
                // The first came with the pile's clock; the rest slide in and are then marked.
                val own = remember { if (i == 0 && stepped == 0) clock else Animatable(if (still) END else PEN - 250f) }
                LaunchedEffect(pic != null) { if (own !== clock && pic != null && own.value < END) own.animateTo(END, tween((END - PEN).toInt(), easing = LinearEasing)) }
                if (h != null && pic != null && place != null && white != null) Canvas(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.Offscreen; clip = true }) { page(h, pic, place, white, own.value) }
            }
        }
        if (out) hits.getOrNull(at)?.let { h ->
            Row(
                Modifier.fillMaxWidth().padding(start = 6.dp, end = 4.dp, top = 12.dp).graphicsLayer { val k = if (stepped != 0) 1f else span(clock.value, SAID, 260f); alpha = k; translationY = (1 - k) * 8.dp.toPx() },
                verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Column(Modifier.weight(1f).pointerInput(h) { detectTapGestures(onLongPress = { onHold() }) }, verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    val short = h.answer.isNotEmpty() && h.answer.length <= 26
                    Txt(
                        if (h.answer.isNotEmpty()) h.said else if (h.sure) h.text else t("thread.ai.pdfClosest"),
                        if (h.answer.isEmpty()) P.type.body.copy(fontSize = 16.5.sp, lineHeight = 22.5.sp) else P.type.title.copy(fontSize = if (short) 28.sp else 21.sp, lineHeight = if (short) 32.sp else 26.sp, letterSpacing = (-0.6).sp),
                        weight = if (h.answer.isEmpty()) FontWeight.Medium else FontWeight.SemiBold, maxLines = 4, modifier = Modifier.testTag("pdf-answer"),
                    )
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Row(Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Txt(h.name, P.type.caption.copy(fontSize = 13.5.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                        Box(Modifier.size(3.dp).clip(CircleShape).background(c.mutedForeground.copy(alpha = 0.6f)))
                        Txt(t("thread.pdf.pages.page", "n" to h.page.toString()), P.type.caption.copy(fontSize = 13.5.sp), color = c.mutedForeground, maxLines = 1)
                        }
                        if (hits.size > 1) {
                            CircleButton(Lucide.chevronLeft, t("thread.pdf.find.previous"), size = 36.dp, iconSize = 18.dp, enabled = at > 0) { stepped = -1; at-- }
                            CircleButton(Lucide.chevronRight, t("thread.pdf.find.next"), size = 36.dp, iconSize = 18.dp, enabled = at < hits.lastIndex) { stepped = 1; at++ }
                        }
                    }
                }
            }
        }
    }
}

/** The empty chat's invitation: a hand of one's own newest PDFs. */
@Composable
fun PdfFan(faces: List<Bitmap>) {
    val still = LocalReduceMotion.current
    val open = remember { Animatable(if (still) 1f else 0f) }
    LaunchedEffect(Unit) { open.animateTo(1f, androidx.compose.animation.core.spring(dampingRatio = 0.72f, stiffness = 140f)) }
    val hand = remember(faces) { faces.take(3).map { it.asImageBitmap() } }
    Canvas(Modifier.size(190.dp, 122.dp)) {
        val w = 76.dp.toPx()
        val mid = (hand.size - 1) / 2f
        hand.forEachIndexed { i, b ->
            val h = w * b.height / b.width
            val left = size.width / 2 - w / 2; val down = 8.dp.toPx() + (1 - open.value) * 16.dp.toPx()
            withTransform({ translate(left, down); rotate((i - mid) * 17f * open.value, Offset(w / 2, h * 1.3f)) }) {
                val a = open.value.coerceIn(0f, 1f)
                sheetShadow(0f, 0f, w, h, a)
                drawRoundRect(Color.White.copy(alpha = a), size = Size(w, h), cornerRadius = CornerRadius(4.dp.toPx()))
                drawImage(b, dstOffset = IntOffset.Zero, dstSize = IntSize(w.toInt(), h.toInt()), alpha = a)
            }
        }
    }
}
