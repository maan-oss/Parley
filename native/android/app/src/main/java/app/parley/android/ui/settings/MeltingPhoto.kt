package app.parley.android.ui.settings

import androidx.compose.foundation.gestures.animateScrollBy
import androidx.compose.ui.layout.onSizeChanged
import android.graphics.Bitmap
import android.graphics.RenderEffect
import android.graphics.RuntimeShader
import android.graphics.Shader
import android.os.Build
import androidx.annotation.RequiresApi
import androidx.compose.animation.core.animate
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathOperation
import androidx.compose.ui.graphics.asComposeRenderEffect
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.nestedscroll.NestedScrollConnection
import androidx.compose.ui.input.nestedscroll.NestedScrollSource
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalView
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.Velocity
import androidx.compose.ui.unit.dp
import app.parley.android.ParleyApp
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.theme.Motion
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow

// The photo at the top of a profile page. Scrolled up, it is drawn into the phone's camera as a drop is: it blurs, darkens from the
// camera's side, a neck of ink joins the two, and it is gone. Pulled down, it opens into a picture as wide as the screen.

/** The camera's hole, in window px. */
internal class CameraHole(val x: Float, val y: Float, val halfW: Float, val halfH: Float, val real: Boolean) { val round get() = min(halfW, halfH) }

internal object Camera {
    /** The screen tests' own hole (Robolectric's phone has none). */
    @Volatile var pretend: CameraHole? = null

    /** The hole in the middle of the top edge: its true outline from Android 12, its box from 9; without one, the edge's middle. */
    fun of(view: android.view.View, width: Float, density: Float): CameraHole {
        pretend?.let { return it }
        val none = CameraHole(width / 2f, -2f * density, 9f * density, 9f * density, false)
        if (Build.VERSION.SDK_INT < 28) return none
        val cut = view.rootWindowInsets?.displayCutout ?: return none
        val box = android.graphics.RectF()
        if (Build.VERSION.SDK_INT >= 31) cut.cutoutPath?.computeBounds(box, true)
        if (box.isEmpty && Build.VERSION.SDK_INT >= 29) box.set(cut.boundingRectTop)
        if (box.isEmpty) cut.boundingRects.firstOrNull()?.let { box.set(it) }
        if (box.isEmpty || abs(box.centerX() - width / 2f) > 40f * density) return none
        // A box that runs from the screen's edge down to a round hole is the hole's own width at its foot.
        val hw = box.width() / 2f
        val hh = if (box.height() > box.width() && box.top <= 1f) hw else box.height() / 2f
        return CameraHole(box.centerX(), box.bottom - hh, hw, hh, true)
    }
}

/** How far the photo is opened out by a pull (0 to 1), and the finger's hold on it. */
@Stable
internal class HeroPull(private val scope: CoroutineScope, private val atTop: () -> Boolean, private val feel: () -> Unit) : NestedScrollConnection {
    var open by mutableFloatStateOf(0f); private set
    /** The room the open picture takes, in px; none when there is no photo to open. */
    var room = 0f
    private var from = 0f
    private var held = false
    private var done = false
    // Only a pull that began at the page's top opens the photo: a page flicked back to its top just arrives there.
    private var fresh = true
    private var may = false
    private var run: Job? = null

    private fun drag(dy: Float) {
        if (!held) { held = true; from = if (open > 0.5f) 1f else 0f; run?.cancel() }
        open = (open + dy * 0.62f / max(120f, room)).coerceIn(0f, 1.05f)
        // Far enough: it opens the rest of the way by itself.
        if (from < 0.5f && open >= 0.42f) { feel(); done = true; settle(1f) }
    }

    fun settle(to: Float, speed: Float = 0f) {
        held = false
        run?.cancel()
        run = scope.launch { animate(open, to, speed, Motion.springOf(if (to > 0f) 0.42f else 0.36f, if (to > 0f) 0.12f else 0f)) { v, _ -> open = v } }
    }

    override fun onPreScroll(available: Offset, source: NestedScrollSource): Offset {
        if (source != NestedScrollSource.UserInput) return if (open > 0.01f) available else Offset.Zero
        if (fresh) { fresh = false; may = atTop() }
        if (done) return available
        if (available.y < 0f && open > 0f) { drag(available.y); return Offset(0f, available.y) }
        return Offset.Zero
    }

    override fun onPostScroll(consumed: Offset, available: Offset, source: NestedScrollSource): Offset {
        if (source != NestedScrollSource.UserInput || available.y <= 0f || room <= 0f || !may) return Offset.Zero
        if (!done) drag(available.y)
        return Offset(0f, available.y)
    }

    override suspend fun onPreFling(available: Velocity): Velocity {
        fresh = true
        if (done) { done = false; return available }
        if (!held) return Velocity.Zero
        val to = if (from > 0.5f && open > 0.82f && available.y > -300f) 1f else 0f
        if (to != from) feel()
        settle(to)
        return available
    }
}


/** Where the drop is for a scroll: its middle, size, how blurred and how dark. */
private class Drop(val x: Float, val y: Float, val r: Float, val p: Float, val reach: Float)

private fun dropAt(hole: CameraHole, restY: Float, restR: Float, scroll: Float, dp: Float): Drop {
    // It follows the page until the camera has hold of it, then is taken in a little quicker than the page moves.
    val far = (restY - hole.y) * 0.94f
    val p = ramp(scroll, 0f, far)
    val pull = smooth(ramp(p, 0.7f, 1f))
    val y = mix(restY - scroll, hole.y, pull)
    // It grows small from the first touch, evenly with the finger, and is a bead by the time the camera takes it.
    val r = mix(restR, hole.round * 0.62f, p.pow(1.12f))
    return Drop(mix(restX(hole), hole.x, pull), y, r, p, 30f * dp)
}

private fun restX(hole: CameraHole) = hole.x

/** A squarer picture's corners for a melt so far: it rounds itself into a drop before the camera has it. */
private fun cornerAt(corner: Float, d: Drop) = d.r * mix(corner * 2f, 1f, smooth(ramp(d.p, 0f, 0.45f)))

/** The two joined as liquid (a smooth union of the photo and the camera), the photo's own colours stretched into the neck. */
private const val MELT = """
uniform shader img;
uniform float2 photo;
uniform float photoR;
uniform float corner;
uniform float2 cam;
uniform float2 camHalf;
uniform float join;
uniform float ink;
uniform float shadeTo;
float hole(float2 p, float2 half0) {
    float r = min(half0.x, half0.y);
    float2 q = abs(p - cam) - half0 + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, float2(0.0))) - r;
}
float face(float2 p) {
    float2 q = abs(p - photo) - photoR + corner;
    return min(max(q.x, q.y), 0.0) + length(max(q, float2(0.0))) - corner;
}
half4 main(float2 p) {
    float a = face(p);
    // Joined to a point inside the camera, never to its rim: the neck comes out from behind the hole, and the hole stays its own size.
    float b = hole(p, camHalf * 0.42);
    float rim = hole(p, camHalf);
    float h = clamp(0.5 + 0.5 * (b - a) / join, 0.0, 1.0);
    float d = mix(b, a, h) - join * h * (1.0 - h);
    float cover = 1.0 - smoothstep(-0.8, 0.8, d);
    if (cover <= 0.0) return half4(0.0);
    float2 v = p - photo;
    float l = max(a + photoR, 0.001);
    half4 c = img.eval(photo + v * min(1.0, photoR * 0.94 / l));
    half3 rgb = c.rgb / max(c.a, 0.02);
    // Dark from the camera's side down, until all of it is ink.
    float near = 1.0 - smoothstep(0.0, shadeTo, rim);
    float dark = clamp(near * min(1.0, ink * 2.2) + smoothstep(0.45, 0.95, ink), 0.0, 1.0);
    // The camera itself is always black.
    dark = max(dark, 1.0 - smoothstep(-0.5, 1.0, rim));
    if (a > 0.0) dark = max(dark, smoothstep(0.0, join * 0.22, a) * min(1.0, ink * 6.0));
    return half4(rgb * half(1.0 - dark), 1.0) * half(cover);
}
"""

@RequiresApi(33)
private class Melt {
    private val shader = RuntimeShader(MELT)
    fun effect(drop: Drop, hole: CameraHole, blur: Float, join: Float, ink: Float, shadeTo: Float, grown: Float, corner: Float): RenderEffect {
        shader.setFloatUniform("corner", corner)
        shader.setFloatUniform("photo", drop.x, drop.y)
        shader.setFloatUniform("photoR", drop.r)
        shader.setFloatUniform("cam", hole.x, hole.y)
        shader.setFloatUniform("camHalf", hole.halfW * grown, hole.halfH * grown)
        shader.setFloatUniform("join", max(join, 0.5f))
        shader.setFloatUniform("ink", ink)
        shader.setFloatUniform("shadeTo", shadeTo)
        val melt = RenderEffect.createRuntimeShaderEffect(shader, "img")
        return if (blur < 0.5f) melt else RenderEffect.createChainEffect(melt, RenderEffect.createBlurEffect(blur, blur, Shader.TileMode.DECAL))
    }
}

/**
 * The photo itself, over the page's ground and under its rows. `restTop` is where its top edge is on a page at rest; `scrolled` the
 * page's scroll in px; `pull` its opening out. Any profile page may have it: `corner` is the picture's corners as a part of its size
 * (0.5 a round one, a person's or a group's; 0.41 a channel's), and `face` draws it where it isn't a plain Avatar.
 */
@Composable
internal fun MeltingPhoto(name: String, hue: Int, photo: String, size: Dp, restTop: Dp, scrolled: () -> Float, pull: HeroPull, grown: () -> Float = { 0f }, corner: Float = 0.5f, face: (@Composable () -> Unit)? = null, scroller: androidx.compose.foundation.gestures.ScrollableState? = null, pictureFoot: () -> Float) {
    val view = LocalView.current
    val density = LocalDensity.current.density
    val melt = remember { if (Build.VERSION.SDK_INT >= 33) runCatching { Melt() }.getOrNull() else null }
    // The photo at the size of the screen, for the picture it opens into; asked for once the page is at rest.
    var big by remember(photo) { mutableStateOf<Bitmap?>(null) }
    // With no photo it is the letters on their colour that open, as large.
    LaunchedEffect(photo, name, hue) { big = if (photo.isEmpty()) (if (face == null) lettersPicture(name, hue) else null) else ParleyApp.instance.repo.picture(photo, maxSide = 1280) }
    val restY = (restTop + size / 2).value * density
    val restR = size.value * density / 2f
    // As wide as the page, which beside a list is less than the screen.
    val page = remember { androidx.compose.runtime.mutableIntStateOf(0) }
    fun across() = (if (page.intValue > 0) page.intValue else view.width).toFloat().coerceAtLeast(1f)
    var hole by remember { mutableStateOf<CameraHole?>(null) }
    fun camera(width: Float) = hole?.takeIf { !it.real || abs(it.x - width / 2f) < 40f * density } ?: Camera.of(view, width, density).also { hole = it }
    LaunchedEffect(view) { hole = null }
    // Let go of half way in, it goes the rest of the way, or back out: never left hanging under the camera.
    if (scroller != null) LaunchedEffect(scroller, restY) {
        androidx.compose.runtime.snapshotFlow { scroller.isScrollInProgress }.collect { going ->
            val s = scrolled()
            if (going || s <= 0.5f || pull.open > 0.004f) return@collect
            val far = (restY - camera(across()).y) * 0.94f
            if (s >= far) return@collect
            val by = if (s > far * 0.45f) far + 1f - s else -s
            scroller.animateScrollBy(by, Motion.springOf(0.36f, 0f))
        }
    }

    Box(
        Modifier.fillMaxWidth().height(restTop + size + 24.dp).onSizeChanged { page.intValue = it.width }.graphicsLayer {
            val s = scrolled()
            alpha = if (pull.open > 0.004f) 0f else 1f
            if (s <= 0.5f || melt == null || Build.VERSION.SDK_INT < 33) { renderEffect = null; return@graphicsLayer }
            val cam = camera(this.size.width)
            val d = dropAt(cam, restY, restR, s, density)
            if (d.p >= 1f) { alpha = 0f; renderEffect = null; return@graphicsLayer }
            // Joined only once it is near: the black reaches out to it, and it goes in through that.
            val held = smooth(ramp(d.p, 0.42f, 0.78f))
            compositingStrategy = CompositingStrategy.Offscreen
            renderEffect = melt.effect(
                d, cam, blur = smooth(ramp(d.p, 0.4f, 0.88f)) * 11f * density,
                join = held * 30f * density * (1f - 0.7f * smooth(ramp(d.p, 0.86f, 1f))),
                ink = ramp(d.p, 0.46f, 0.94f), shadeTo = 38f * density,
                // The camera never changes size: the photo goes in behind it. With no hole, the drop grows out of the edge.
                grown = if (cam.real) 1f else smooth(ramp(d.p, 0.2f, 0.6f)) * (1f - smooth(ramp(d.p, 0.9f, 1f))) + 0.01f,
                corner = cornerAt(corner, d),
            ).asComposeRenderEffect()
        }.then(if (melt == null) Modifier.simpleMelt(restY, restR, corner, density, scrolled) { camera(it) } else Modifier),
    ) {
        Box(
            Modifier.size(size).graphicsLayer {
                val s = scrolled()
                val d = if (s <= 0f) null else dropAt(camera(across()), restY, restR, s, density)
                val x = across() / 2f
                translationX = (d?.x ?: x) - restR
                translationY = (d?.y ?: (restY - s)) - restR
                val k = (if (d == null) 1f else d.r / restR) * (1f + 0.07f * grown())
                scaleX = k; scaleY = k
            },
        ) { if (face != null) face() else Avatar(name, hue, photo, size, shape = RoundedCornerShape(size * corner)) }
    }

    val shown = big
    if (shown != null) {
        val image = remember(shown) { shown.asImageBitmap() }
        Canvas(Modifier.fillMaxWidth().height(620.dp).graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen; alpha = if (pull.open > 0.004f) 1f else 0f }) {
            val o = pull.open
            if (o <= 0.004f) return@Canvas
            val w = mix(restR * 2, this.size.width, o)
            val top = mix(restY - restR, 0f, min(o, 1f))
            val h = mix(restR * 2, pictureFoot(), o)
            val round = mix(restR * 2 * corner, 0f, smooth(ramp(o, 0.2f, 1f)))
            val at = Rect(Offset((this.size.width - w) / 2f, top), Size(w, h))
            val shape = Path().apply { addRoundRect(RoundRect(at, CornerRadius(round))) }
            // The picture cropped to its frame, a little above its middle, where faces are.
            val k = max(w / image.width, h / image.height)
            val sw = w / k; val sh = h / k
            clipPath(shape) {
                drawImage(image, IntOffset(((image.width - sw) / 2f).toInt(), ((image.height - sh) * 0.42f).toInt()), IntSize(sw.toInt(), sh.toInt()), IntOffset(at.left.toInt(), at.top.toInt()), IntSize(w.toInt() + 1, h.toInt() + 1))
            }
            val fade = smooth(ramp(o, 0.3f, 1f))
            if (fade > 0f) drawRect(Brush.verticalGradient(0f to Color.Black, mix(1f, 0.66f, fade) to Color.Black, 1f to Color.Black.copy(alpha = 1f - fade), startY = at.top, endY = at.bottom), topLeft = Offset(0f, 0f), size = Size(this.size.width, at.bottom + 2f), blendMode = BlendMode.DstIn)
        }
    }
}

/** The letters of a name on its colour, as a picture to open out. */
private suspend fun lettersPicture(name: String, hue: Int): Bitmap = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) {
    val n = 720
    val b = Bitmap.createBitmap(n, n, Bitmap.Config.ARGB_8888)
    val canvas = android.graphics.Canvas(b)
    val (from, to) = app.parley.android.ui.theme.hueColors(hue)
    canvas.drawPaint(android.graphics.Paint().apply { shader = android.graphics.LinearGradient(0f, 0f, n.toFloat(), n.toFloat(), from.toArgb(), to.toArgb(), android.graphics.Shader.TileMode.CLAMP) })
    canvas.drawPaint(android.graphics.Paint().apply { shader = android.graphics.LinearGradient(0f, 0f, 0f, n / 2f, 0x40FFFFFF, 0x00FFFFFF, android.graphics.Shader.TileMode.CLAMP) })
    val ink = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply { color = android.graphics.Color.WHITE; textSize = n * 0.3f; textAlign = android.graphics.Paint.Align.CENTER; typeface = android.graphics.Typeface.create("sans-serif-medium", android.graphics.Typeface.NORMAL) }
    canvas.drawText(app.parley.android.ui.components.initials(name), n / 2f, n * 0.48f - (ink.ascent() + ink.descent()) / 2f, ink)
    b
}

/** Before Android 13: the same drop drawn with outlines: the photo's circle, the camera and a bridge between them, darkening. */
private fun Modifier.simpleMelt(restY: Float, restR: Float, corner: Float, density: Float, scrolled: () -> Float, camera: (Float) -> CameraHole): Modifier = drawWithContent {
    val s = scrolled()
    if (s <= 0.5f) return@drawWithContent drawContent()
    val cam = camera(size.width)
    val d = dropAt(cam, restY, restR, s, density)
    if (d.p >= 1f) return@drawWithContent
    val circle = Path().apply { addRoundRect(RoundRect(Rect(Offset(d.x, d.y), d.r), CornerRadius(cornerAt(corner, d)))) }
    val held = smooth(ramp(d.p, 0.3f, 0.7f))
    val hr = cam.round * (if (cam.real) 1f else held)
    val gap = d.y - cam.y
    if (held > 0f && gap > 1f) {
        val a = d.r * 0.86f * held; val b = hr * 0.6f
        val top = cam.y; val foot = d.y - d.r * 0.4f
        if (foot > top) circle.op(circle, Path().apply {
            moveTo(cam.x - b, top)
            cubicTo(cam.x - b, mix(top, foot, 0.55f), d.x - a * 0.5f, mix(top, foot, 0.5f), d.x - a, foot)
            lineTo(d.x + a, foot)
            cubicTo(d.x + a * 0.5f, mix(top, foot, 0.5f), cam.x + b, mix(top, foot, 0.55f), cam.x + b, top)
            close()
        }, PathOperation.Union)
    }
    val ink = ramp(d.p, 0.3f, 0.94f)
    clipPath(circle) {
        this@drawWithContent.drawContent()
        val all = smooth(ramp(ink, 0.45f, 0.95f))
        drawRect(Brush.verticalGradient(listOf(Color.Black.copy(alpha = max(all, min(1f, ink * 2.2f))), Color.Black.copy(alpha = all)), startY = cam.y + hr, endY = cam.y + hr + 46f * density))
    }
    if (hr > 0f) drawOval(Color.Black, Offset(cam.x - hr, cam.y - hr), Size(hr * 2, hr * 2))
}
