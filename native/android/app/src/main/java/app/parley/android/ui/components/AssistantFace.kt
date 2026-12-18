package app.parley.android.ui.components

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.conflate
import androidx.compose.animation.core.tween
import androidx.compose.animation.core.withInfiniteAnimationFrameNanos
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableDoubleStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.res.imageResource
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import kotlin.math.max
import kotlin.math.min

/**
 * Parley AI, the messenger bird, as the website shows it (assistant-face.tsx): the same paintings, cut into the same layers and
 * moved by the same motion (AssistantMotion.kt). It breathes, blinks, tilts its head, its scarf flutters and its crest bobs; it
 * taps its chin while thinking, with thought dots rising; it hops and waves its letter when pleased. A change of mood dissolves
 * from one painting to the next. Still for anyone who asks for less motion. On a round paper plate beside a name (its head and
 * scarf), the whole bird when it stands on its own.
 */
private val INK = Color(0xFF1F1D1A)
// A change of mood: the old pose sinks a touch and fades as the new one rises into its place, each painting composited whole (so
// no layer shows through another halfway), and a mood is held a moment before the next, so quick changes never flicker.
private const val FADE_MS = 460
private const val HOLD_MS = 650L

// One clock for every face on screen (the frame clock's), so two of them move together.
private fun now() = System.nanoTime() / 1e9

@Composable
fun AssistantFace(size: Dp, mood: FaceMood = FaceMood.Idle, plate: Boolean = true, modifier: Modifier = Modifier) {
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    var t by remember { mutableDoubleStateOf(if (still) 0.0 else now()) }
    LaunchedEffect(still) {
        if (still) {
            t = 0.0
            return@LaunchedEffect
        }
        // An endless animation: paused where the system asks for none (and in tests, so the screen can settle).
        while (true) withInfiniteAnimationFrameNanos { t = it / 1e9 }
    }
    // The mood shown and, for a moment after a change, the one fading out under it. Changes queue behind the one under way and
    // only the latest is kept, so the bird never jumps mid-change.
    var shown by remember { mutableStateOf(mood) }
    var was by remember { mutableStateOf<FaceMood?>(null) }
    val fade = remember { Animatable(1f) }
    val target by androidx.compose.runtime.rememberUpdatedState(mood)
    LaunchedEffect(still) {
        var lastAt = 0L
        androidx.compose.runtime.snapshotFlow { target }.conflate().collect {
            if (target == shown) return@collect
            val wait = HOLD_MS - (System.currentTimeMillis() - lastAt)
            if (!still && wait > 0) delay(wait)
            val next = target
            if (next == shown) return@collect
            was = shown
            shown = next
            fade.snapTo(0f)
            fade.animateTo(1f, tween(if (still) 0 else FADE_MS, easing = FastOutSlowInEasing))
            was = null
            lastAt = System.currentTimeMillis()
        }
    }
    val pictures = FaceMood.entries.associateWith { m -> RIGS.getValue(m).layers.mapValues { ImageBitmap.imageResource(it.value) } }
    val box = if (plate) {
        Modifier.size(size).clip(CircleShape)
            .background(Brush.radialGradient(listOf(Color(0xFFFFFDF8), Color(0xFFEFE9DC))))
            .border(1.dp, INK.copy(alpha = 0.08f), CircleShape)
    } else Modifier.size(size)
    Box(modifier.then(box)) {
        Canvas(Modifier.size(size)) {
            val f = fade.value
            was?.let { m -> settled(1f - 0.05f * f, 1f - f) { drawStage(m, pictures.getValue(m), plate, motion(m, t), 1f) } }
            settled(0.95f + 0.05f * f, f) { drawStage(shown, pictures.getValue(shown), plate, motion(shown, t), 1f) }
        }
    }
}

// One pose drawn whole at [alpha], scaled about the bird's feet.
private fun DrawScope.settled(scale: Float, alpha: Float, block: DrawScope.() -> Unit) {
    if (alpha <= 0f) return
    withTransform({ scale(scale, scale, Offset(size.width / 2, size.height)) }) {
        if (alpha >= 0.999f) {
            block()
            return@withTransform
        }
        val paint = androidx.compose.ui.graphics.Paint().apply { this.alpha = alpha }
        drawContext.canvas.saveLayer(androidx.compose.ui.geometry.Rect(Offset.Zero, size), paint)
        block()
        drawContext.canvas.restore()
    }
}

private fun DrawScope.about(m: Move, pivot: Pair<Float, Float>?, block: DrawScope.() -> Unit) {
    val (px, py) = pivot ?: (0f to 0f)
    withTransform({
        translate(px + m.tx, py + m.ty)
        rotate(m.rot, Offset.Zero)
        scale(m.sx, m.sy, Offset.Zero)
        translate(-px, -py)
    }, block)
}

private fun DrawScope.picture(image: ImageBitmap?, alpha: Float) {
    if (image == null || alpha <= 0f) return
    drawImage(image, IntOffset.Zero, IntSize(image.width, image.height), IntOffset.Zero, IntSize(image.width, image.height), alpha = alpha, filterQuality = FilterQuality.High)
}

private fun DrawScope.drawStage(mood: FaceMood, layers: Map<String, ImageBitmap>, plate: Boolean, p: Pose, alpha: Float) {
    if (alpha <= 0f) return
    val rig = RIGS.getValue(mood)
    val side = size.width
    // The painting's pixels, scaled into the face's square: its head and scarf on a plate, otherwise the whole bird centred.
    val k = if (plate) side / (rig.plate[2] - rig.plate[0]) else side / max(rig.w, rig.h)
    val ox = if (plate) -rig.plate[0] * k else (side - rig.w * k) / 2
    val oy = if (plate) -rig.plate[1] * k else (side - rig.h * k) / 2
    withTransform({
        translate(ox, oy)
        scale(k, k, Offset.Zero)
    }) {
        about(p.body, rig.w / 2 to rig.h) {
            picture(layers["base"], alpha)
            if ("tail" in layers) about(p.tail, rig.pivots["tail"]) { picture(layers["tail"], alpha) }
            about(p.head, rig.pivots["head"]) {
                picture(layers["head"], alpha)
                rig.eyes.forEachIndexed { i, e -> lid(e, p.lids.getOrElse(i) { 0f }, alpha) }
                about(p.crest, rig.pivots["crest"]) { picture(layers["crest"], alpha) }
                // The wing at its chin or holding up the letter goes where the head goes, as a hand on a chin does.
                if ("arm" in layers) about(p.arm, rig.pivots["arm"]) {
                    picture(layers["arm"], alpha)
                    if ("sparkle" in layers) about(p.sparkle, rig.pivots["sparkle"]) { picture(layers["sparkle"], alpha * p.sparkle.o) }
                }
            }
            p.dots.forEachIndexed { i, d ->
                val (cx, cy, r) = DOTS[i].let { Triple(it[0], it[1], it[2]) }
                val a = alpha * d.o
                if (a <= 0f) return@forEachIndexed
                val c = Offset(cx, cy + d.dy)
                drawCircle(Color(DOT_FILL), r * d.s, c, alpha = a)
                drawCircle(Color(DOT_LINE), r * d.s, c, alpha = a, style = Stroke(2.6f * d.s))
            }
        }
    }
}

// An eyelid closing over the eye from the top, the colour of the face round it, and the line of the shut eye as it closes.
private fun DrawScope.lid(e: Eye, shut: Float, alpha: Float) {
    if (shut <= 0f) return
    val top = e.cy - e.ry * 1.15f
    val eye = Path().apply { addOval(androidx.compose.ui.geometry.Rect(e.cx - e.rx * 1.2f, e.cy - e.ry * 1.15f, e.cx + e.rx * 1.2f, e.cy + e.ry * 1.15f)) }
    clipPath(eye) {
        drawRect(Color(e.lid), Offset(e.cx - e.rx * 1.3f, top), Size(e.rx * 2.6f, shut * e.ry * 2.3f), alpha = alpha)
    }
    val lash = min(1f, max(0f, (shut - 0.55f) / 0.3f))
    if (lash > 0f) {
        val y = top + shut * e.ry * 2.3f
        val line = Path().apply {
            moveTo(e.cx - e.rx * 1.05f, y)
            quadraticTo(e.cx, y + e.ry * 0.45f, e.cx + e.rx * 1.05f, y)
        }
        drawPath(line, Color(LASH), alpha = alpha * lash, style = Stroke(max(3f, e.rx * 0.26f), cap = StrokeCap.Round))
    }
}
