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

// The bubble styles (app/globals.css [data-chat-bubble]), each with a character of its own:
//   plain    Parley's own: a clean round bubble with one tight corner towards its sender.
//   soft     a cushion: very round, a pastel of the colour, lit from above and shaded under its foot.
//   glass    a clear pane: the wallpaper shows through, a bright rim, a streak of light across it.
//   pill     a balloon: a full capsule with a high gloss, two small bubbles trailing off to its sender.
//   sticker  cut out of paper: a thick white edge, its corner peeling up.
//   pop      out of a comic: an ink outline, a pointed tail and a hard shadow.
// Going from one to another, every part moves at once on one clock, read only as it is drawn.

/** What a bubble is made of in one style. The amounts run from 0 to 1. */
internal data class Finish(
    val radius: Dp, val corner: Dp, val fill: Color, val ring: Color = Color.Transparent, val ringW: Dp = 0.dp,
    val drop: Color = Color.Transparent, val dx: Dp = 0.dp, val dy: Dp = 0.dp,
    val cushion: Float = 0f, val pane: Float = 0f, val gloss: Float = 0f, val dots: Float = 0f, val peel: Float = 0f, val point: Float = 0f,
    val bar: Float = 0f, val barInk: Color = Color.Transparent,
)

private fun mixIn(a: Color, b: Color, amountOfB: Float) = lerp(a, b, amountOfB)

internal fun finishOf(style: String, mine: Boolean, tail: Boolean, c: Palette, look: MessageLook = MessageLook()): Finish {
    val f = finishOf(style, mine, tail, c)
    val line = if (mine && c.bubbleLine != Color.Unspecified) c.bubbleLine else c.foreground.copy(alpha = 0.24f)
    val flat = Finish(f.radius, f.corner, f.fill)
    return when (look.style) {
        // Messages in sit on the page with no bubble; your own keep theirs.
        "plain" -> if (mine) cornered(f, style, look) else cornered(flat, "plain", look)
        "outline" -> cornered(flat, "plain", look).copy(ring = line, ringW = 1.5.dp)
        "compact" -> minOf(look.corners.dp, 14.dp).let { r -> f.copy(radius = r, corner = r, dots = 0f, point = 0f, peel = 0f) }
        "edge" -> minOf(look.corners.dp, 14.dp).let { r -> flat.copy(radius = r, corner = r, bar = 1f, barInk = if (mine) line else c.foreground.copy(alpha = 0.42f)) }
        else -> cornered(f, style, look)
    }
}

/** Message corners: Parley's own bubble takes them; the Plus styles keep the shape that makes them what they are. */
private fun cornered(f: Finish, style: String, look: MessageLook): Finish {
    if (style != "plain" || look.corners == BUBBLE_CORNERS) return f
    val r = look.corners.dp
    return f.copy(radius = r, corner = if (f.corner < f.radius) minOf(6.dp, r) else r)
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
    mix(a.bar, b.bar, k), lerp(a.barInk, b.barInk, k),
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
    drawPath(path, f.fill)
    // The edge: inside the shape for a fine ring, astride it for paper and ink.
    if (f.ring.alpha > 0.004f && f.ringW > 0.05.dp) {
        val w = f.ringW.toPx()
        if (f.pane > 0.01f) clipPath(path) { drawPath(path, Brush.linearGradient(listOf(f.ring, f.ring.copy(alpha = f.ring.alpha * mix(1f, 0.22f, f.pane)), f.ring.copy(alpha = f.ring.alpha * mix(1f, 0.6f, f.pane))), Offset.Zero, Offset(size.width, size.height)), style = Stroke(w * 2)) }
        else if (f.peel > 0.01f || f.point > 0.01f || w > 1.6.dp.toPx()) drawPath(path, f.ring, style = Stroke(w, join = StrokeJoin.Round))
        else clipPath(path) { drawPath(path, f.ring, style = Stroke(w * 2)) }
    }
    // A bar of the side's colour, standing clear of the edge with ends of its own: cut by the round corners, it came to a hook.
    if (f.bar > 0.01f) { val w = 3.dp.toPx() * f.bar; val x = 4.dp.toPx(); val y = 7.dp.toPx(); drawRoundRect(f.barInk, Offset(if (mine) size.width - x - w else x, y), Size(w, size.height - 2 * y), CornerRadius(w / 2f)) }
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
        if (f.pane > 0.01f) {
            // A streak of light leaning across the pane.
            val w = size.width
            drawRect(Brush.linearGradient(0f to Color.Transparent, 0.36f to Color.Transparent, 0.43f to Color.White.copy(alpha = (if (dark) 0.09f else 0.26f) * f.pane), 0.55f to Color.White.copy(alpha = (if (dark) 0.04f else 0.1f) * f.pane), 0.56f to Color.Transparent, 1f to Color.Transparent, start = Offset(0f, h), end = Offset(kotlin.math.min(w, h * 3f), 0f)))
        }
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
    if (state.style != style) { state.from = state.now(); state.style = style; state.to = to; state.over = Animatable(0f) } else state.to = to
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
    var to = first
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
