package app.parley.android.ui.theme

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathOperation
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.graphics.luminance
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

// The message styles (app/globals.css [data-message-style]), each one plainly itself:
//   bubbles   Parley's own: a clean round bubble with one tight corner towards its sender.
//   tail      a bubble that points at whoever said it.
//   gradient  the colour turning into its neighbour from top to foot.
//   glass     a clear pane: the wallpaper shows through, light along its edge.
//   outline   paper with a line round it.
//   plain     theirs with no bubble at all, yours on a pale wash.
// Message corners round every one of them. Going from one to another, every part moves at once on one clock, read only as it is drawn.

/** What a bubble is made of in one style. The amounts run from 0 to 1. */
internal data class Finish(
    val radius: Dp, val corner: Dp, val fill: Color, val ring: Color = Color.Transparent, val ringW: Dp = 0.dp,
    val drop: Color = Color.Transparent, val dx: Dp = 0.dp, val dy: Dp = 0.dp,
    val cushion: Float = 0f, val pane: Float = 0f, val gloss: Float = 0f, val dots: Float = 0f, val peel: Float = 0f, val point: Float = 0f,
    /** How far the tail reaches (0 to 1), and what the colour turns into by the foot. */
    val tail: Float = 0f, val fillTo: Color = fill,
)

private fun mixIn(a: Color, b: Color, amountOfB: Float) = lerp(a, b, amountOfB)

internal fun finishOf(style: String, mine: Boolean, tail: Boolean, c: Palette, look: MessageLook = MessageLook()): Finish {
    val line = if (mine && c.bubbleLine != Color.Unspecified) c.bubbleLine else c.foreground.copy(alpha = if (c.dark) 0.3f else 0.22f)
    val r = look.corners.dp
    val own = finishOf(style, mine, tail, c)
    // The corner by its sender stays tight, and never tighter than the rest are round.
    val f = own.copy(radius = r, corner = if (own.corner < own.radius) minOf(6.dp, r) else r)
    return when (look.style) {
        "tail" -> f.copy(corner = if (tail) 1.5.dp else r, tail = if (tail) 1f else 0f, ring = Color.Transparent)
        "gradient" -> f.copy(fillTo = if (mine) neighbour(f.fill) else lerp(f.fill, c.background, if (c.dark) 0.45f else 0.8f))
        "glass" -> f.copy(ring = Color.White.copy(alpha = if (c.dark) 0.3f else if (mine) 0.42f else 0.95f), ringW = 1.dp, pane = 1f)
        "outline" -> Finish(f.radius, f.corner, f.fill, ring = line, ringW = 1.25.dp)
        "plain" -> Finish(f.radius, f.corner, f.fill)
        else -> f
    }
}

/** The colour a sent bubble turns into: a step round the wheel and a little deeper; an ink with no colour to turn opens to graphite. */
private fun neighbour(c: Color): Color {
    val hsv = FloatArray(3)
    android.graphics.Color.colorToHSV(android.graphics.Color.rgb((c.red * 255).toInt(), (c.green * 255).toInt(), (c.blue * 255).toInt()), hsv)
    if (hsv[1] < 0.2f || hsv[2] < 0.22f) return if (hsv[2] < 0.5f) lerp(c, Color(0xFF6E675C), 0.5f) else lerp(c, Color(0xFFC9BFAE), 0.55f)
    hsv[0] = (hsv[0] + 38f) % 360f; hsv[2] = (hsv[2] * 0.9f).coerceIn(0f, 1f); hsv[1] = (hsv[1] * 1.04f).coerceIn(0f, 1f)
    return Color(android.graphics.Color.HSVToColor(hsv)).copy(alpha = c.alpha)
}

private fun finishOf(style: String, mine: Boolean, tail: Boolean, c: Palette): Finish {
    val dark = c.dark
    val fill = if (mine) c.bubbleOut else c.bubbleIn
    val t = if (tail) 1f else 0f
    fun f(r: Dp, k: Dp) = Finish(r, if (tail) k else r, fill)
    return when (style) {
        "soft" -> f(26.dp, 14.dp).copy(cushion = 1f)
        "glass" -> f(20.dp, 6.dp).copy(ring = if (mine) Color.White.copy(alpha = if (dark) 0.34f else 0.5f) else Color.White.copy(alpha = if (dark) 0.24f else 0.95f), ringW = 1.2.dp, pane = 1f)
        "pill" -> f(26.dp, 26.dp).copy(gloss = 1f, dots = t, ring = if (mine) Color.Transparent else if (dark) Color(0x0FFFF8EB) else Color(0x0F1F1D1A), ringW = 1.dp)
        "sticker" -> f(17.dp, 17.dp).copy(ring = if (dark) Color(0xFFF7F2E8) else Color.White, ringW = 3.dp, drop = Color.Black.copy(alpha = if (dark) 0.5f else 0.2f), dy = 1.5.dp, peel = t)
        "pop" -> {
            // The line is whatever stands out against the bubble: ink on a colour, paper round a black one.
            val ink = if (dark) Color(0xFFF2EDE3) else Color(0xFF1F1D1A)
            val line = if (fill.luminance() < 0.12f) Color(0xFFF7F2E8) else Color(0xFF1F1D1A)
            f(13.dp, 13.dp).copy(ring = if (mine) line else ink, ringW = 2.dp, drop = ink, dx = if (mine) (-3).dp else 3.dp, dy = 3.5.dp, point = t)
        }
        else -> f(22.dp, 6.dp).copy(ring = if (mine) Color.Transparent else if (dark) Color(0x0DFFF8EB) else Color(0x121F1D1A), ringW = 1.dp)
    }
}

private fun lerp(a: Finish, b: Finish, k: Float): Finish = if (k >= 1f) b else if (k <= 0f) a else Finish(
    androidx.compose.ui.unit.lerp(a.radius, b.radius, k), androidx.compose.ui.unit.lerp(a.corner, b.corner, k), lerp(a.fill, b.fill, k), lerp(a.ring, b.ring, k), androidx.compose.ui.unit.lerp(a.ringW, b.ringW, k),
    lerp(a.drop, b.drop, k), androidx.compose.ui.unit.lerp(a.dx, b.dx, k), androidx.compose.ui.unit.lerp(a.dy, b.dy, k),
    mix(a.cushion, b.cushion, k), mix(a.pane, b.pane, k), mix(a.gloss, b.gloss, k), mix(a.dots, b.dots, k), mix(a.peel, b.peel, k), mix(a.point, b.point, k),
    mix(a.tail, b.tail, k), lerp(a.fillTo, b.fillTo, k),
)

/** The bubble's outline: its body, and the comic's pointed tail where it has one (outside the body, on its sender's side). */
private fun DrawScope.outline(f: Finish, mine: Boolean): Path {
    val r = min(f.radius.toPx()); val k = min(f.corner.toPx())
    val body = Path().apply {
        addRoundRect(RoundRect(Rect(Offset.Zero, size), CornerRadius(if (mine) r else k), CornerRadius(if (mine) k else r), CornerRadius(r), CornerRadius(r)))
    }
    if (f.point > 0.01f) {
        val out = 9.dp.toPx() * f.point
        val x = if (mine) size.width else 0f
        val s = if (mine) 1f else -1f
        val y = 9.dp.toPx()
        body.op(body, Path().apply { moveTo(x - s * 6.dp.toPx(), y); lineTo(x + s * out, y - 3.dp.toPx()); lineTo(x - s * 1.dp.toPx(), y + 12.dp.toPx()); close() }, PathOperation.Union)
    }
    if (f.tail > 0.01f) {
        // One curve out from the top edge to a soft point beside its sender, and back in under it.
        val x = if (mine) size.width else 0f
        val s = if (mine) 1f else -1f
        val out = 7.dp.toPx() * f.tail; val deep = kotlin.math.min(13.dp.toPx(), size.height * 0.5f) * f.tail; val nib = 1.6.dp.toPx() * f.tail
        body.op(body, Path().apply {
            moveTo(x - s * 6.dp.toPx(), 0f); lineTo(x + s * (out - nib), 0f)
            quadraticTo(x + s * (out + nib * 0.6f), 0f, x + s * (out - nib * 0.5f), nib * 1.5f)
            quadraticTo(x + s * out * 0.18f, deep * 0.62f, x, deep + 2.dp.toPx()); lineTo(x - s * 6.dp.toPx(), deep + 2.dp.toPx()); close()
        }, PathOperation.Union)
    }
    if (f.peel > 0.01f) {
        val q = 13.dp.toPx() * f.peel
        body.op(body, Path().apply { if (mine) { moveTo(size.width - q, -4f); lineTo(size.width + 4f, q); lineTo(size.width + 4f, -4f) } else { moveTo(q, -4f); lineTo(-4f, q); lineTo(-4f, -4f) }; close() }, PathOperation.Difference)
    }
    return body
}

private fun DrawScope.min(v: Float) = kotlin.math.min(v, size.minDimension / 2f)

private fun DrawScope.face(f: Finish, mine: Boolean, dark: Boolean) {
    val path = outline(f, mine)
    if (f.drop.alpha > 0.004f) translate(f.dx.toPx(), f.dy.toPx()) { drawPath(path, f.drop); if (f.ringW > 0.dp) drawPath(path, f.drop, style = Stroke(f.ringW.toPx() * 1f, join = StrokeJoin.Round)) }
    if (f.dots > 0.01f) {
        val s = if (mine) 1f else -1f
        val x = if (mine) size.width else 0f
        for ((dx, dy, r) in listOf(Triple(1.5f, 5.5f, 4.2f), Triple(7.5f, 0.5f, 2.3f))) {
            val at = Offset(x + s * dx.dp.toPx(), size.height - dy.dp.toPx())
            drawCircle(f.fill, r.dp.toPx() * f.dots, at)
        }
    }
    if (f.fillTo == f.fill) drawPath(path, f.fill) else drawPath(path, Brush.linearGradient(listOf(f.fill, f.fillTo), Offset(0f, 0f), Offset(size.width * 0.35f, size.height)))
    // The edge: inside the shape for a fine ring, astride it for paper and ink.
    if (f.ring.alpha > 0.004f && f.ringW > 0.05.dp) {
        val w = f.ringW.toPx()
        if (f.pane > 0.01f) clipPath(path) { drawPath(path, Brush.linearGradient(listOf(f.ring, f.ring.copy(alpha = f.ring.alpha * mix(1f, 0.22f, f.pane)), f.ring.copy(alpha = f.ring.alpha * mix(1f, 0.6f, f.pane))), Offset.Zero, Offset(size.width, size.height)), style = Stroke(w * 2)) }
        else if (f.peel > 0.01f || f.point > 0.01f || w > 1.6.dp.toPx()) drawPath(path, f.ring, style = Stroke(w, join = StrokeJoin.Round))
        else clipPath(path) { drawPath(path, f.ring, style = Stroke(w * 2)) }
    }
    if (f.cushion > 0.01f || f.gloss > 0.01f || f.pane > 0.01f) clipPath(path) {
        val h = size.height
        if (f.cushion > 0.01f) {
            drawRect(Brush.verticalGradient(0f to Color.White.copy(alpha = (if (dark) 0.10f else 0.55f) * f.cushion), 1f to Color.Transparent, endY = kotlin.math.min(h * 0.6f, 26.dp.toPx())))
            drawRect(Brush.verticalGradient(0f to Color.Transparent, 1f to Color.Black.copy(alpha = (if (dark) 0.22f else 0.09f) * f.cushion), startY = h - 12.dp.toPx(), endY = h))
        }
        if (f.gloss > 0.01f) {
            // A balloon's light: a bright band along its top, well inside its edge.
            val pad = 4.dp.toPx()
            val band = kotlin.math.min(h * 0.42f, 15.dp.toPx())
            drawRoundRect(Brush.verticalGradient(listOf(Color.White.copy(alpha = (if (mine) 0.34f else if (dark) 0.12f else 0.9f) * f.gloss), Color.White.copy(alpha = 0.02f)), startY = 2.dp.toPx(), endY = 2.dp.toPx() + band), Offset(pad * 2, 2.dp.toPx()), Size(size.width - pad * 4, band), CornerRadius(band / 2))
            drawRect(Brush.verticalGradient(0f to Color.Transparent, 1f to Color.Black.copy(alpha = (if (mine) 0.2f else 0.05f) * f.gloss), startY = h * 0.45f, endY = h))
        }
        if (f.pane > 0.01f) drawRect(Brush.verticalGradient(0f to Color.White.copy(alpha = (if (dark) 0.07f else if (mine) 0.12f else 0.3f) * f.pane), 1f to Color.Transparent, endY = kotlin.math.min(h, 34.dp.toPx())))
    }
    if (f.peel > 0.01f) {
        // The corner turned back: the paper's own back, and the shade it throws on the bubble.
        val q = 13.dp.toPx() * f.peel
        val x = if (mine) size.width else 0f
        val s = if (mine) -1f else 1f
        val fold = Path().apply { moveTo(x + s * q, 0f); lineTo(x, q); quadraticTo(x + s * q * 0.95f, q * 1.02f, x + s * q, 0f); close() }
        translate(s * 1.5.dp.toPx(), 1.5.dp.toPx()) { drawPath(fold, Color.Black.copy(alpha = 0.2f * f.peel)) }
        drawPath(fold, Brush.linearGradient(listOf(Color(0xFFFFFFFF), Color(0xFFD9D3C6)), Offset(x + s * q * 0.4f, q * 0.4f), Offset(x + s * q, q)))
    }
}

private fun mix(a: Float, b: Float, k: Float) = a + (b - a) * k
private val TURN = CubicBezierEasing(0.22f, 1f, 0.36f, 1f)

/** The bubble's face in a style, drawn behind what it holds, and what it holds cut to the body's corners. */
@Composable
internal fun Modifier.bubbleFace(style: String, mine: Boolean, tail: Boolean, c: Palette): Modifier {
    val look = messageLook()
    val to = finishOf(style, mine, tail, c, look)
    @Suppress("NAME_SHADOWING") val style = "$style/${look.style}"
    val state = remember { FaceState(to, style) }
    // The change is noted as the new style is composed, so the first frame already draws the old one going over.
    if (state.style != style) { state.from = state.now(); state.style = style; state.to = to; state.over = Animatable(0f) } else if (state.to != to) state.to = to
    val over = state.over
    LaunchedEffect(over) { if (over.value < 1f) over.animateTo(1f, tween(520, easing = TURN)) }
    return this
        .drawBehind {
            // Read from the right, a bubble leans the other way: its tail is still on its sender's side.
            if (layoutDirection == androidx.compose.ui.unit.LayoutDirection.Rtl) drawContext.canvas.run { save(); translate(size.width, 0f); scale(-1f, 1f); face(state.now(), mine, c.dark); restore() }
            else face(state.now(), mine, c.dark)
        }
        .graphicsLayer {
            val f = state.now()
            val r = f.radius; val k = f.corner
            clip = true
            shape = if (mine) RoundedCornerShape(topStart = r, topEnd = k, bottomEnd = r, bottomStart = r) else RoundedCornerShape(topStart = k, topEnd = r, bottomEnd = r, bottomStart = r)
        }
}

private class FaceState(first: Finish, var style: String) {
    var from = first
    /** Read as the bubble is drawn, so a change of corners or colour alone draws it again (kept plain, the corners slider moved nothing). */
    var to by mutableStateOf(first)
    var over: Animatable<Float, androidx.compose.animation.core.AnimationVector1D> by mutableStateOf(Animatable(1f))
    fun now() = lerp(from, to, over.value)
}

/**
 * How a message you've just sent comes down, each style in a way of its own (lib/send-flight.ts land): the cushion gives and springs
 * back, light runs across the glass, the balloon bobs, the sticker is slapped on a little crooked, the comic one punches in. Plain
 * simply arrives.
 */
@Composable
internal fun Modifier.landing(style: String, now: Boolean, done: () -> Unit): Modifier {
    if (style == "plain") return this
    val still = LocalReduceMotion.current
    val at = remember { Animatable(1f) }
    LaunchedEffect(now) {
        if (!now) return@LaunchedEffect
        if (!still) { at.snapTo(0f); at.animateTo(1f, tween(if (style == "glass") 620 else 460, easing = androidx.compose.animation.core.LinearEasing)) }
        done()
    }
    return this.graphicsLayer {
        val t = at.value
        if (t >= 1f) return@graphicsLayer
        // A swing that dies away: 1, back past 0, and to rest.
        val swing = kotlin.math.exp(-4.6f * t) * kotlin.math.cos(t * 3f * Math.PI.toFloat()) * (1f - t)
        transformOrigin = androidx.compose.ui.graphics.TransformOrigin(1f, 1f)
        when (style) {
            "soft" -> { scaleX = 1f + 0.07f * swing; scaleY = 1f - 0.13f * swing }
            "pill" -> translationY = -9.dp.toPx() * kotlin.math.sin(t * 3f * Math.PI.toFloat()) * kotlin.math.exp(-3f * t)
            "sticker" -> { val k = 1f + 0.12f * swing; scaleX = k; scaleY = k; rotationZ = -4f * swing }
            "pop" -> { val k = 1f + 0.16f * swing; scaleX = k; scaleY = k }
        }
    }.then(if (style != "glass") Modifier else Modifier.drawWithContent {
        drawContent()
        val t = at.value
        if (t < 1f) {
            val r = min(20.dp.toPx())
            val x = size.width * (-0.4f + 1.8f * t)
            clipPath(Path().apply { addRoundRect(RoundRect(Rect(Offset.Zero, size), CornerRadius(r))) }) {
                drawRect(Brush.linearGradient(0f to Color.Transparent, 0.5f to Color.White.copy(alpha = 0.5f * (1f - t)), 1f to Color.Transparent, start = Offset(x - 46.dp.toPx(), 0f), end = Offset(x + 46.dp.toPx(), 26.dp.toPx())))
            }
        }
    })
}
