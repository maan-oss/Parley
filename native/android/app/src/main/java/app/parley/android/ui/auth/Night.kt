package app.parley.android.ui.auth

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.core.withInfiniteAnimationFrameMillis
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameMillis
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Paint
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.ground
import app.parley.android.ui.components.press
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import kotlin.math.floor
import kotlin.math.max
import kotlin.math.pow
import kotlin.math.sin

// The look of the first run (the website's components/parley/night.tsx): the app's own page, light or
// dark as the theme is, with soft light moving in it, one question at a time near the top and one button at the foot.

private fun smooth(v: Float): Float { val t = v.coerceIn(0f, 1f); return t * t * (3f - 2f * t) }
private fun chance(n: Int): Float { val x = sin(n * 127.1 + 311.7) * 43758.5453; return (x - floor(x)).toFloat() }

/** Where a ring's light is along it: two bright stretches, one far stronger than the other. */
private val SHINE = listOf(0f to 0.1f, 0.08f to 0.3f, 0.15f to 1f, 0.22f to 0.3f, 0.32f to 0.1f, 0.55f to 0.1f, 0.64f to 0.5f, 0.73f to 0.1f, 1f to 0.1f)
private fun wheel(c: Color, k: Float) = Brush.sweepGradient(*SHINE.map { (at, a) -> at to c.copy(alpha = a * k) }.toTypedArray(), center = Offset.Zero)

/**
 * Rings of light spreading from the top of the page and going out towards its foot. By day a ring is pressed into the page, a warm
 * line with a white one under it; at night it is the ivory of the app's words.
 */
@Composable
internal fun LightRings(modifier: Modifier = Modifier, wait: Long = 0L) {
    val still = LocalReduceMotion.current
    var now by remember { mutableFloatStateOf(if (still) 6f else 0f) }
    LaunchedEffect(still) {
        if (still) { now = 6f; return@LaunchedEffect }
        val began = withInfiniteAnimationFrameMillis { it } + wait
        while (true) withInfiniteAnimationFrameMillis { now = max(0f, (it - began) / 1000f) }
    }
    val dark = P.colors.dark
    val line = remember(dark) { if (dark) wheel(Color(0xFFF2E2C4), 0.62f) else wheel(Color(0xFF9E7644), 0.6f) }
    val under = remember(dark) { if (dark) null else wheel(Color.White, 1f) }
    val core = if (dark) Color(0xFF786850) else Color.White
    val mid = if (dark) Color(0xFF4A4032) else Color(0xFFFFDCAE)
    val foot = remember { Brush.verticalGradient(0.5f to Color.Black, 0.92f to Color.Transparent) }
    Canvas(modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.Offscreen }) {
        val t = now
        val w = size.width
        val h = size.height
        val come = 1f - (1f - (t / 1.9f).coerceIn(0f, 1f)).pow(3)
        if (come <= 0f) return@Canvas
        val far = h * 0.78f
        val top = Offset(w / 2f, h * 0.085f)
        val across = ((w / h) * 1.5f).coerceIn(0.86f, 1.5f)
        withTransform({ translate(top.x, top.y); scale(across, 1f, Offset.Zero) }) {
            fun lit(c: Color, a: Float) = c.copy(alpha = a * come)
            drawCircle(
                Brush.radialGradient(0f to lit(core, if (dark) 0.3f else 0.95f), 0.24f to lit(mid, 0.62f), 0.55f to lit(mid, if (dark) 0.34f else 0.42f), 1f to lit(mid, 0f), center = Offset.Zero, radius = far * (0.45f + 0.55f * come)),
                far, Offset.Zero,
            )
            val gap = h * 0.026f
            val go = t * 0.55f
            val first = floor(go).toInt()
            for (i in 0 until 32) {
                val r = h * 0.05f + (i + (go - first)) * gap
                val id = i - first
                val k = r / far
                val seen = smooth((r - h * 0.05f) / (h * 0.09f)) * max(0f, 1f - k).pow(0.8f) * smooth(come * 2.1f - k * 1.1f)
                if (seen <= 0.01f) continue
                val c = chance(id)
                val turn = id * 2.4f + t * (0.16f + 0.22f * chance(id + 40)) * (if (id % 2 != 0) 1 else -1)
                // An oval, by squeezing the page; its light is one wheel of brightness, turned.
                withTransform({ scale(0.92f, 1f, Offset.Zero); rotate(Math.toDegrees(turn.toDouble()).toFloat() % 360f, Offset.Zero) }) {
                    val a = ((0.35f + 0.65f * c) * seen).coerceIn(0f, 1f)
                    val wide = (0.9f + 2.2f * c * c) * density
                    if (under != null) drawCircle(under, r + wide * 0.9f + 0.4f * density, Offset.Zero, alpha = a, style = Stroke(wide + 0.8f * density))
                    drawCircle(line, r, Offset.Zero, alpha = a, style = Stroke(wide))
                }
            }
        }
        // It goes out towards the foot, where the buttons are.
        drawRect(foot, blendMode = BlendMode.DstIn)
    }
}

/** Where the warm light and the pale one stand at each question, their middles as shares of the screen. */
private val PLACES = listOf(floatArrayOf(-0.08f, 0.74f, 0.84f, 0.99f), floatArrayOf(-0.12f, 0.66f, 0.92f, 0.9f), floatArrayOf(0.12f, 1f, 1.06f, 0.68f), floatArrayOf(0.62f, 1.02f, -0.1f, 0.74f), floatArrayOf(1.06f, 0.72f, 0.16f, 1.02f))

/** The two lights behind a question. They travel to their next place as `at` changes. */
@Composable
internal fun NightGlow(at: Int, modifier: Modifier = Modifier) {
    val to = PLACES[Math.floorMod(at, PLACES.size)]
    val still = LocalReduceMotion.current
    val travel = tween<Float>(if (still) 0 else 1100, easing = CubicBezierEasing(0.45f, 0f, 0.15f, 1f))
    val p = to.mapIndexed { i, v -> animateFloatAsState(v, travel, label = "light$i") }
    val c0 = P.colors
    val lights = if (c0.dark) listOf(Color(0xFF705E42), Color(0xFF4E4940)) else listOf(Color(0xFFFFCD92), Color.White)
    Canvas(modifier.fillMaxSize().ground(c0)) {
        val r = size.minDimension * 0.62f
        for ((x, y, c) in listOf(Triple(p[0].value, p[1].value, lights[0]), Triple(p[2].value, p[3].value, lights[1]))) {
            val o = Offset(x * size.width, y * size.height)
            drawCircle(Brush.radialGradient(0f to c.copy(alpha = 0.66f), 0.38f to c.copy(alpha = 0.36f), 0.7f to c.copy(alpha = 0.1f), 1f to c.copy(alpha = 0f), center = o, radius = r), r, o)
        }
    }
}

/** Comes in on its beat: from `from` below, out of sight, on a spring. */
@Composable
internal fun Modifier.nightIn(wait: Int, from: Dp = 46.dp, small: Float = 1f, bounce: Float = 0.78f): Modifier {
    if (LocalReduceMotion.current) return this
    val up = remember { Animatable(0f) }
    val seen = remember { Animatable(0f) }
    LaunchedEffect(Unit) { kotlinx.coroutines.delay(wait.toLong()); up.animateTo(1f, spring(bounce, 170f)) }
    LaunchedEffect(Unit) { seen.animateTo(1f, tween(320, delayMillis = wait)) }
    return graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = seen.value; translationY = (1f - up.value) * from.toPx(); val k = small + (1f - small) * up.value; scaleX = k; scaleY = k }
}

/** A question whose letters come in from the start to the end, each from a little above. Drawn as slices of the one line, so letters that join stay joined. */
@Composable
internal fun WaveTitle(text: String, style: TextStyle, modifier: Modifier = Modifier, color: Color = P.colors.foreground, wait: Int = 60) {
    val still = LocalReduceMotion.current
    var laid by remember(text) { mutableStateOf<TextLayoutResult?>(null) }
    val total = 520 + text.length * 17
    var now by remember(text) { mutableFloatStateOf(if (still) total.toFloat() else 0f) }
    LaunchedEffect(text, still) {
        if (still) return@LaunchedEffect
        val began = withFrameMillis { it } + wait
        while (now < total) withFrameMillis { now = (it - began).toFloat().coerceIn(0f, total.toFloat()) }
    }
    val ease = remember { CubicBezierEasing(0.2f, 0.9f, 0.3f, 1f) }
    BasicText(
        text, modifier.drawWithContent {
            val l = laid
            if (now >= total || l == null) { if (now >= total) drawContent(); return@drawWithContent }
            val paint = Paint()
            var i = 0
            while (i < text.length) {
                val b = l.getBoundingBox(i)
                var end = i + 1
                // A letter and the marks on it, or two halves of one sign, go together.
                while (end < text.length && l.getBoundingBox(end).let { it.width <= 0f || it == b }) end++
                val k = ease.transform(((now - i * 17f) / 520f).coerceIn(0f, 1f))
                if (k > 0f && !text[i].isWhitespace()) {
                    val room = Rect(b.left - 0.5f, b.top - b.height, b.right + 0.5f, b.bottom + b.height)
                    paint.alpha = k
                    drawContext.canvas.saveLayer(room, paint)
                    drawContext.canvas.translate(0f, -(1f - k) * b.height * 0.36f)
                    drawContext.canvas.clipRect(b.left, b.top, b.right, b.bottom)
                    drawContent()
                    drawContext.canvas.restore()
                }
                i = end
            }
        },
        style = style.copy(color = color, textAlign = TextAlign.Center), onTextLayout = { laid = it },
    )
}

/** How far along a few questions are: a bar for each, filled as it is reached. */
@Composable
internal fun RowScope.StepBars(at: Int, count: Int) {
    val c = P.colors
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    Row(Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        for (i in 0 until count) {
            val full by animateFloatAsState(if (i <= at) 1f else 0f, tween(620, easing = CubicBezierEasing(0.32f, 0.72f, 0f, 1f)), label = "bar")
            Box(
                Modifier.weight(1f).height(4.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.2f)).drawBehind {
                    val w = size.width * full
                    drawRoundRect(c.foreground, Offset(if (rtl) size.width - w else 0f, 0f), Size(w, size.height), CornerRadius(size.height / 2f))
                },
            )
        }
    }
}

/** An answer: very large, in the middle, with no box round it, its name faint until it is typed. It gets smaller as it gets long, so it is always seen whole. */
@Composable
internal fun HugeField(
    value: String, onChange: (String) -> Unit, label: String, modifier: Modifier = Modifier, prefix: String? = null, password: Boolean = false,
    ime: ImeAction = ImeAction.Next, onDone: () -> Unit = {}, capitalize: Boolean = false, enabled: Boolean = true,
) {
    val c = P.colors
    var shown by remember { mutableStateOf(false) }
    val n = (if (value.isEmpty()) label.length else value.length) + (if (prefix != null) 1 else 0)
    val size by animateFloatAsState(((if (password) 440f else 560f) / max(1, n)).coerceIn(19f, 38f), tween(200), label = "size")
    val style = P.type.largeTitle.copy(fontSize = size.sp, lineHeight = 46.sp, letterSpacing = (-0.02 * size).sp, fontWeight = FontWeight.Bold, color = c.foreground, textAlign = if (prefix != null) TextAlign.Start else TextAlign.Center)
    Box(modifier.fillMaxWidth().heightIn(min = 56.dp), contentAlignment = Alignment.Center) {
        BasicTextField(
            value, onChange, Modifier.then(if (prefix == null) Modifier.fillMaxWidth() else Modifier.width(androidx.compose.foundation.layout.IntrinsicSize.Max)).padding(horizontal = if (password) 44.dp else 0.dp).semantics { contentDescription = label },
            enabled = enabled, singleLine = true, textStyle = style, cursorBrush = SolidColor(c.foreground),
            visualTransformation = if (password && !shown) PasswordVisualTransformation() else VisualTransformation.None,
            keyboardOptions = KeyboardOptions(capitalization = if (capitalize) KeyboardCapitalization.Words else KeyboardCapitalization.None, autoCorrectEnabled = capitalize, keyboardType = if (password) KeyboardType.Password else KeyboardType.Text, imeAction = ime),
            keyboardActions = KeyboardActions(onDone = { onDone() }, onGo = { onDone() }),
            decorationBox = { field ->
                Row(verticalAlignment = Alignment.CenterVertically) {
                    if (prefix != null) Txt(prefix, style, color = c.foreground.copy(alpha = if (value.isEmpty()) 0.2f else 0.55f), maxLines = 1)
                    Box(if (prefix == null) Modifier.weight(1f) else Modifier.widthIn(min = 24.dp), contentAlignment = if (prefix == null) Alignment.Center else Alignment.CenterStart) {
                        if (value.isEmpty()) Txt(label, style, color = c.foreground.copy(alpha = 0.2f), maxLines = 1)
                        field()
                    }
                }
            },
        )
        if (password) Box(
            Modifier.align(Alignment.CenterEnd).height(44.dp).widthIn(min = 40.dp).semantics { contentDescription = app.parley.android.data.t(if (shown) "auth.field.hidePassword" else "auth.field.showPassword") }.press { shown = !shown },
            contentAlignment = Alignment.Center,
        ) { app.parley.android.ui.icons.Icon(if (shown) app.parley.android.ui.icons.Lucide.eye else app.parley.android.ui.icons.Lucide.eyeOff, c.mutedForeground, size = 21.dp) }
    }
}

/** The first run's screens stand on this: the app's page, with the two lights, which stand where `light` says. */
@Composable
internal fun NightStage(light: Int, content: @Composable () -> Unit) {
    Box(Modifier.fillMaxSize()) { NightGlow(light); content() }
}
