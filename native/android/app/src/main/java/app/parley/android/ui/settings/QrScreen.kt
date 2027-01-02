package app.parley.android.ui.settings

import androidx.compose.animation.core.animateFloat
import android.graphics.Bitmap
import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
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
import androidx.compose.ui.graphics.Matrix
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathFillType
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.lerp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.BuildConfig
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.GlassOver
import app.parley.android.ui.components.KeyPart
import app.parley.android.ui.components.LogoMark
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.Overlays
import app.parley.android.ui.components.PillKey
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glassSource
import app.parley.android.ui.components.press
import app.parley.android.ui.components.rememberGlassSource
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.Dark
import app.parley.android.ui.theme.LocalPalette
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import com.google.zxing.EncodeHintType
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel
import com.google.zxing.qrcode.encoder.Encoder
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import kotlin.math.abs
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.pow
import kotlin.math.roundToInt

// Settings, QR code (components/parley/qr-code.tsx): your own code on a screen of its own, and the camera to read someone else's.
// The key it is opened from grows into the screen; the code sits on a white card in a deep shade of the screen's colour and is a
// short-lived one, replaced as its time runs out, the old one breaking into dust. The colours grow out of their own key. Scan QR
// swells into the scanner (QrScanner.kt) and it goes back into its pill.

internal fun ramp(v: Float, a: Float, b: Float) = ((v - a) / (b - a)).coerceIn(0f, 1f)
internal fun smooth(p: Float) = p * p * (3 - 2 * p)
internal fun mix(a: Float, b: Float, p: Float) = a + (b - a) * p
/** The first half faster, still climbing at 1, so a spring's overshoot carries the motion on. */
internal fun lead(x: Float) = x + 0.8f * x * (1 - x)

object QrCodeSheet {
    /** The key the screen grew out of is away while the screen is up. */
    var lifted by mutableStateOf(false); private set

    /** Whether the screen is up. */
    private var up = false
    private val background = kotlinx.coroutines.CoroutineScope(kotlinx.coroutines.SupervisorJob() + Dispatchers.Main.immediate + app.parley.android.data.steady)

    /** Settings, while it is on screen: keeps a code no one has seen waiting, so each opening shows a new one at once. */
    internal suspend fun warm() {
        val id = ParleyApp.instance.repo.me.value?.id ?: return
        val have = ready[id]
        if (up || have != null && have.ends - System.currentTimeMillis() > 45_000) return
        fetchCode(id, have != null)
    }

    /** `first`: "mine" or "scan". `from`: the key it grows out of, in the window; none, it fades up. */
    fun open(nav: Navigator, first: String = "mine", from: Rect? = null) {
        lifted = from != null
        up = true
        Overlays.show {
            // However it goes, the code just shown ends and the next opening's is fetched.
            androidx.compose.runtime.DisposableEffect(Unit) {
                onDispose { up = false; lifted = false; ParleyApp.instance.repo.me.value?.id?.let { id -> if (shown) { shown = false; background.launch { fetchCode(id, true) } } } }
            }
            QrOverlay(nav, first, from) { lifted = false; Overlays.close() }
        }
    }

    /** zxing: the text of the QR code in a picture, or null. */
    internal fun decodeQr(bmp: Bitmap): String? = decode(bmp)?.text

    internal fun decode(bmp: Bitmap): com.google.zxing.Result? {
        val w = bmp.width; val h = bmp.height
        val px = IntArray(w * h)
        bmp.getPixels(px, 0, w, 0, 0, w, h)
        val src = com.google.zxing.RGBLuminanceSource(w, h, px)
        return decode(src, hard = true) ?: decode(src.invert(), hard = true)
    }

    internal fun decode(src: com.google.zxing.LuminanceSource, hard: Boolean = false): com.google.zxing.Result? {
        val hints = if (hard) mapOf(com.google.zxing.DecodeHintType.TRY_HARDER to true) else emptyMap()
        fun read(b: com.google.zxing.Binarizer) = runCatching { com.google.zxing.qrcode.QRCodeReader().decode(com.google.zxing.BinaryBitmap(b), hints) }.getOrNull()
        // By small areas first (shadows, glare), then the picture as a whole (big, flat codes).
        return read(com.google.zxing.common.HybridBinarizer(src)) ?: read(com.google.zxing.common.GlobalHistogramBinarizer(src))
    }
}

// ----- The code's shape (lib/qr-shape.ts) -----

/**
 * A code drawn soft, in module units: runs of dark modules join into one shape with round ends, the inside of a bend is soft too, and the
 * middle is a disc for the mark. The three finder marks are drawn with it (drawQr).
 */
internal class QrShape(val size: Int, val path: Path, val hole: Int, val cells: List<Pair<Int, Int>>)

/** With nothing in its middle: a code another app reads (a UPI payment). */
internal fun qrShapeWhole(value: String): QrShape? = qrShape(value, whole = true)

internal fun qrShape(value: String, whole: Boolean = false): QrShape? {
    val m = try { Encoder.encode(value, ErrorCorrectionLevel.Q, mapOf(EncodeHintType.CHARACTER_SET to "UTF-8")).matrix } catch (e: Exception) { return null }
    val n = m.width
    var hole = 0
    if (n < 45 && !whole) { hole = min(17, (n * 0.22f).roundToInt()); if (hole % 2 == 0) hole++ }
    val h0 = (n - hole) / 2
    val h1 = h0 + hole
    fun finder(x: Int, y: Int) = (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7)
    fun inHole(x: Int, y: Int) = hole > 0 && x in h0 until h1 && y in h0 until h1
    fun on(x: Int, y: Int) = m.get(x, y).toInt() == 1
    fun dark(x: Int, y: Int) = x in 0 until n && y in 0 until n && on(x, y) && !finder(x, y) && !inHole(x, y)
    val cells = ArrayList<Pair<Int, Int>>()
    val p = Path().apply { fillType = PathFillType.NonZero }
    val f = 0.32f
    // A light corner held in by three dark modules: a small curved fill.
    fun bend(cx: Float, cy: Float, dx: Float, dy: Float) = p.addPath(Path().apply {
        moveTo(cx, cy); lineTo(cx + dx * f, cy); quadraticTo(cx + dx * 0.05f, cy + dy * 0.05f, cx, cy + dy * f); close()
    })
    for (y in 0 until n) for (x in 0 until n) {
        if (on(x, y) && !inHole(x, y)) cells += x to y
        if (finder(x, y) || inHole(x, y)) continue
        if (dark(x, y)) {
            val u = dark(x, y - 1); val d = dark(x, y + 1); val l = dark(x - 1, y); val r = dark(x + 1, y)
            fun c(round: Boolean) = if (round) CornerRadius(0.5f) else CornerRadius.Zero
            // A hair over its own square where it meets a neighbour, so no light line shows between the two.
            val e = 0.012f
            p.addRoundRect(RoundRect(x - if (l) e else 0f, y - if (u) e else 0f, x + 1f + if (r) e else 0f, y + 1f + if (d) e else 0f, c(!u && !l), c(!u && !r), c(!d && !r), c(!d && !l)))
        } else {
            val fx = x.toFloat(); val fy = y.toFloat()
            if (dark(x - 1, y) && dark(x, y - 1) && dark(x - 1, y - 1)) bend(fx, fy, 1f, 1f)
            if (dark(x + 1, y) && dark(x, y - 1) && dark(x + 1, y - 1)) bend(fx + 1, fy, -1f, 1f)
            if (dark(x + 1, y) && dark(x, y + 1) && dark(x + 1, y + 1)) bend(fx + 1, fy + 1, -1f, -1f)
            if (dark(x - 1, y) && dark(x, y + 1) && dark(x - 1, y + 1)) bend(fx, fy + 1, 1f, -1f)
        }
    }
    if (hole > 0) p.addOval(Rect(Offset(n / 2f, n / 2f), (hole - 1.4f) / 2f))
    return QrShape(n, p, hole, cells)
}

internal fun DrawScope.drawQr(shape: QrShape, ink: Color, side: Float, at: Offset = Offset.Zero) {
    val k = side / shape.size
    drawContext.canvas.save()
    drawContext.canvas.translate(at.x, at.y)
    drawContext.canvas.scale(k, k)
    drawPath(shape.path, ink)
    // The finder marks: a rounded ring and a rounded dot in it.
    for ((ox, oy) in listOf(0 to 0, shape.size - 7 to 0, 0 to shape.size - 7)) {
        drawRoundRect(ink, Offset(ox + 0.5f, oy + 0.5f), Size(6f, 6f), CornerRadius(2.1f), style = androidx.compose.ui.graphics.drawscope.Stroke(1f))
        drawRoundRect(ink, Offset(ox + 2f, oy + 2f), Size(3f, 3f), CornerRadius(1.15f))
    }
    drawContext.canvas.restore()
}

// ----- The colours -----

/** The backdrop's colours: rows of plain ones by family, each a soft gradient. */
private val COLOURS = listOf(
    0x1c1c1e, 0x3a3d41, 0x3c4650, 0x46506b, 0x7d8590, 0x9aa0aa, 0xd66f91, 0xc9373f, 0xe5484d, 0xc8502f, 0xe8643c, 0xb8774a,
    0xe08a5c, 0xd0823f, 0xcf8a2e, 0xd69a12, 0xa77b2c, 0x9b8a45, 0xc9a035, 0xb09a35, 0x8faa45, 0x5aa55a, 0x63a45e, 0x4cbf6c,
    0x47b07a, 0x4fb08f, 0x3bb59a, 0x1aa3a0, 0x2ca5e0, 0x4f72c9, 0x2f8de0, 0x7f7ee3, 0x8b78e8, 0xa37ad8, 0x8e5ab8, 0xa64fd8,
    0x4f3f37, 0x8a5240, 0xa07e70, 0x998b70, 0xb36a7b, 0x7a5a8a, 0x2e5a3e, 0x2a4d7a, 0x5b3f8c, 0x7a2f4a, 0x1f6f6f, 0x6b6b2a,
)
private const val DEFAULT_COLOUR = 0x4f72c9

/** Everything the screen draws from one colour (qr-code.tsx lookFor). */
internal class QrLook(val base: Color, val light: Color, val deep: Color, val ink: Color, val swatch: Pair<Color, Color>)

internal fun qrLook(rgb: Int, night: Boolean): QrLook {
    val hsl = FloatArray(3)
    androidx.core.graphics.ColorUtils.colorToHSL(rgb or (0xFF shl 24), hsl)
    val h = hsl[0]; val s = hsl[1] * 100; val l = hsl[2] * 100
    fun c(s1: Float, l1: Float) = Color.hsl(h, (s1 / 100).coerceIn(0f, 1f), (l1 / 100).coerceIn(0f, 1f))
    // The code: the colour made deeper and richer until it reads as clearly as ink on white.
    var il = min(48f, l * 0.78f)
    val inkS = if (s < 12) s else min(95f, s * 1.2f + 8)
    while (androidx.core.graphics.ColorUtils.calculateLuminance(c(inkS, il).toArgb()) > 0.2 && il > 12) il -= 2
    return QrLook(
        base = if (night) c(s * 0.7f, max(10f, l * 0.42f)) else c(s * 0.85f, min(68f, l + 4)),
        light = if (night) c(s * 0.6f, max(14f, l * 0.55f)) else c(s * 0.75f, min(78f, l + 14)),
        deep = if (night) c(s * 0.7f, max(6f, l * 0.28f)) else c(s * 0.9f, max(20f, l - 10)),
        ink = c(inkS, il),
        swatch = c(s, min(80f, l + 9)) to c(s, max(8f, l - 9)),
    )
}

/** The colour as a glow, lighter a little above the middle and deeper at the edges (an ellipse). */
private fun DrawScope.glow(o: QrLook, w: Float = size.width, h: Float = size.height) {
    drawRect(o.deep, size = Size(w, h))
    val r = max(w * 1.2f, h * 0.75f)
    drawContext.canvas.save()
    drawContext.canvas.translate(w / 2f, h * 0.4f)
    drawContext.canvas.scale(w * 1.2f / r, h * 0.75f / r)
    drawRect(Brush.radialGradient(0f to o.light, 0.45f to o.base, 1f to o.deep, center = Offset.Zero, radius = r), Offset(-w * 2, -h * 2), Size(w * 4, h * 4))
    drawContext.canvas.restore()
}

/** One colour flooding in over the last, in a circle from where it was asked for. */
private class Flood(val look: QrLook, val at: Offset) { val open = Animatable(0f) }

/** The rounded box between `from` and the whole of `size`, for a clock `t` (0 the key, 1 the screen, past both on the overshoot). */
internal fun grownBox(from: Rect, size: Size, t: Float, screenRound: Float): RoundRect {
    val fill = max(t, 0f)
    val edge = lead(fill)
    val l = mix(from.left, 0f, edge); val r = mix(from.right, size.width, edge)
    val top = mix(from.top, 0f, edge); val b = mix(from.bottom, size.height, fill)
    val cap = max(0f, min(r - l, b - top) / 2f)
    return RoundRect(l, top, r, b, CornerRadius(min(cap, mix(max(from.height / 2f, screenRound * ramp(fill, 0f, 0.3f)), 0f, ramp(fill, 0.35f, 1f)))))
}

// ----- The screen -----

@Composable
private fun QrOverlay(nav: Navigator, first: String, from: Rect?, gone: () -> Unit) {
    val scope = rememberCoroutineScope()
    val still = LocalReduceMotion.current
    val clock = remember { Animatable(0f) }
    var closing by remember { mutableStateOf(false) }
    val face = P.colors.glass.copy(alpha = 1f)
    val ink = P.colors.foreground
    LaunchedEffect(Unit) { if (still) clock.snapTo(1f) else clock.animateTo(1f, if (from != null) Motion.springOf(0.44f, 0.2f) else Motion.springOf(0.36f)) }
    fun close() {
        if (closing) return
        closing = true
        scope.launch { if (still) clock.snapTo(0f) else clock.animateTo(0f, if (from != null) Motion.springOf(0.36f, 0.06f) else Motion.springOf(0.28f)); gone() }
    }
    val prefs = LocalContext.current.getSharedPreferences("parley", android.content.Context.MODE_PRIVATE)
    var colour by remember { mutableStateOf(prefs.getInt("qrColour", DEFAULT_COLOUR).takeIf { it in COLOURS } ?: DEFAULT_COLOUR) }
    val appDark = P.colors.dark
    var night by remember { mutableStateOf(appDark) }
    // The colours on the screen: the settled one, and any still flooding in over it, in the order they were asked for.
    var ground by remember { mutableStateOf(qrLook(colour, night)) }
    val floods = remember { mutableStateListOf<Flood>() }
    fun turn(at: Offset) {
        val look = qrLook(colour, night)
        prefs.edit().putInt("qrColour", colour).apply()
        if (still) { ground = look; return }
        val f = Flood(look, at)
        floods += f
        scope.launch {
            f.open.animateTo(1f, tween(620, easing = Motion.Push))
            // Everything under it is covered now.
            val i = floods.indexOf(f)
            if (i >= 0) { ground = f.look; repeat(i + 1) { floods.removeAt(0) } }
        }
    }
    var scan by remember { mutableStateOf(if (first == "scan") Rect.Zero else null) }
    var mine by remember { mutableStateOf(first != "scan") }
    // How far the scanner has grown out of Scan: the pill's own words are away meanwhile, so they never stand there twice.
    val scanK = remember { androidx.compose.runtime.mutableFloatStateOf(0f) }
    BackHandler { close() }
    Box(
        Modifier.fillMaxSize().pointerInput(Unit) { detectTapGestures { } }.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (from == null) ramp(clock.value, 0f, 0.8f) else 1f }.drawWithContent {
            if (from == null || clock.value >= 1f && !closing) return@drawWithContent drawContent()
            val box = grownBox(from, size, clock.value, 44.dp.toPx())
            clipPath(Path().apply { addRoundRect(box) }) {
                drawRect(face)
                this@drawWithContent.drawContent()
            }
        },
    ) {
        val behind = rememberGlassSource(ground.base)
        Canvas(Modifier.fillMaxSize().glassSource(behind).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; val t = clock.value; alpha = if (from == null) 1f else if (closing) 1f - smooth(ramp(1f - t, 0.35f, 0.9f)) else smooth(ramp(t, 0.04f, 0.42f)) }) {
            glow(ground)
            for (f in floods) {
                val far = hypot(max(f.at.x, size.width - f.at.x), max(f.at.y, size.height - f.at.y))
                clipPath(Path().apply { addOval(Rect(f.at, far * f.open.value)) }) { glow(f.look) }
            }
        }
        // Every key here is the app's own glass, dressed for the day or the night with the colour behind it.
        CompositionLocalProvider(LocalPalette provides if (night) Dark else app.parley.android.ui.theme.Light) {
            GlassOver(behind) {
                val shown = { val t = clock.value; if (closing) 1f - smooth(ramp(1f - t, 0f, 0.3f)) else smooth(ramp(t, 0.4f, 0.9f)) }
                if (mine) Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = shown(); val s = mix(0.94f, 1f, shown()); scaleX = s; scaleY = s }) {
                    MyCode(
                        qrLook(colour, night), colour, night, still,
                        onColour = { hex, at -> if (hex != colour) { colour = hex; turn(at) } }, onNight = { at ->
                            // The whole app goes with it, once the colours here have covered the screen.
                            night = !night; turn(at)
                            val to = if (night) "dark" else "light"
                            scope.launch { if (!still) delay(420); ParleyApp.instance.repo.changeSettings(org.json.JSONObject().put("theme", to)) }
                        },
                        onScan = { scan = it }, scanK = { scanK.floatValue }, onClose = ::close,
                    )
                }
            }
            scan?.let { pill ->
                QrScanner(
                    nav, pill.takeIf { it.width > 1f }, back = first != "scan",
                    onStep = { scanK.floatValue = it }, onBack = { scan = null; scanK.floatValue = 0f }, onMine = { mine = true }, onClose = ::close,
                )
            }
        }
        if (from != null) Box(
            Modifier.offset { androidx.compose.ui.unit.IntOffset(from.left.roundToInt(), from.top.roundToInt()) }.size(with(LocalDensity.current) { from.width.toDp() }, with(LocalDensity.current) { from.height.toDp() })
                .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = 1f - smooth(ramp(clock.value, 0f, 0.28f)); val e = lead(max(clock.value, 0f)); translationX = -from.left * e; translationY = -from.top * e },
            contentAlignment = Alignment.Center,
        ) { Icon(Lucide.qrCode, ink, size = 20.dp, stroke = 2f) }
    }
}

// ----- My code -----

/** A code, and when (on this phone's clock) it ends. */
private class Code(val token: String, val ends: Long)
/** A code of each account that no one has seen yet, waiting for the next opening. One already shown is never shown again. */
private val ready = HashMap<String, Code>()
/** Whether a code has been on the screen since it opened. */
private var shown = false
private val oneAtATime = kotlinx.coroutines.sync.Mutex()

/** The next code, or why there is none. Asked for while one is on its way, that one is the answer. */
private suspend fun fetchCode(id: String, fresh: Boolean): Pair<Code?, String?> {
    val waiting = oneAtATime.isLocked
    oneAtATime.lock()
    try {
        if (waiting) ready[id]?.takeIf { it.ends - System.currentTimeMillis() > 30_000 }?.let { return it to null }
        val repo = ParleyApp.instance.repo
        val seen = ParleyApp.instance.getSharedPreferences("parley", android.content.Context.MODE_PRIVATE).getString("qrSeen", "")
        var res = repo.action("myContactCode", "[$fresh]")
        // The server gives the same code out again while it runs: one that has been shown is asked for anew.
        if (!fresh && res?.optString("token").orEmpty().let { it.isNotEmpty() && it == seen }) res = repo.action("myContactCode", "[true]")
        val token = res?.optString("token").orEmpty()
        if (token.isEmpty()) return null to failText(res)
        val got = Code(token, System.currentTimeMillis() + (res!!.optLong("expiresAt") - res.optLong("now")))
        ready[id] = got
        return got to null
    } finally { oneAtATime.unlock() }
}

/** The screen tests' way to bring the code on the screen to its end. */
@Volatile internal var ageCodeForTest = false

/** The card while no code is ready: a soft light passing over where it will be. */
@Composable
private fun Shimmer(still: Boolean) {
    val run = androidx.compose.animation.core.rememberInfiniteTransition(label = "qrWait")
    val t by run.animateFloat(0f, 1f, androidx.compose.animation.core.infiniteRepeatable(tween(1300, easing = androidx.compose.animation.core.LinearEasing)), label = "qrWaitT")
    Canvas(Modifier.fillMaxSize().clip(RoundedCornerShape(18.dp))) {
        drawRect(Color.Black.copy(alpha = 0.05f))
        if (!still) { val x = size.width * (2.4f * t - 0.7f); drawRect(Brush.linearGradient(listOf(Color.Transparent, Color.White.copy(alpha = 0.75f), Color.Transparent), Offset(x - size.width * 0.35f, 0f), Offset(x + size.width * 0.35f, size.height * 0.3f))) }
    }
}

@Composable
private fun MyCode(look: QrLook, colour: Int, night: Boolean, still: Boolean, onColour: (Int, Offset) -> Unit, onNight: (Offset) -> Unit, onScan: (Rect) -> Unit, scanK: () -> Float, onClose: () -> Unit) {
    val context = LocalContext.current
    val density = LocalDensity.current
    val repo = ParleyApp.instance.repo
    val me by repo.me.collectAsStateWithLifecycle()
    val id = me?.id.orEmpty()
    val name = me?.name.orEmpty()
    val scope = rememberCoroutineScope()
    var code by remember { mutableStateOf(ready[id]?.takeIf { it.ends - System.currentTimeMillis() > 30_000 }) }
    var gone by remember { mutableStateOf<QrShape?>(null) }
    var problem by remember { mutableStateOf<String?>(null) }
    var fetching by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    val shape = remember(code?.token) { code?.let { qrShape("${BuildConfig.SERVER}/add/${it.token}") } }
    // A new code: the one before it breaks into dust as the new one comes in.
    suspend fun next(fresh: Boolean) {
        if (fetching) return
        fetching = true
        val (got, why) = fetchCode(id, fresh)
        fetching = false
        if (got == null) { if (code == null || code!!.ends < System.currentTimeMillis()) { code = null; problem = why }; return }
        problem = null
        val was = code?.let { qrShape("${BuildConfig.SERVER}/add/${it.token}") }
        if (!still) gone = was
        code = got
    }
    LaunchedEffect(code?.token) {
        val c = code ?: return@LaunchedEffect
        shown = true
        if (ready[id]?.token == c.token) ready.remove(id)
        context.getSharedPreferences("parley", android.content.Context.MODE_PRIVATE).edit().putString("qrSeen", c.token).apply()
    }
    LaunchedEffect(Unit) {
        if (code == null) next(true)
        // Left open past its two minutes, the screen renews its code by itself, a second before the time runs out.
        while (true) {
            if (ageCodeForTest) { ageCodeForTest = false; code = code?.let { Code(it.token, 0) } }
            val c = code
            if (c != null && c.ends - System.currentTimeMillis() <= 1000) next(c.ends == 0L)
            app.parley.android.data.rest(250)
        }
    }
    // The lasting link, for a picture, Copy link and Share link: a code that ends in two minutes is no use in a photo.
    suspend fun lasting(fresh: Boolean = false): String? {
        val res = repo.action("myContactLink", "[$fresh]")
        val token = res?.optString("token").orEmpty()
        if (token.isEmpty()) { Toasts.show(failText(res)); return null }
        return "${BuildConfig.SERVER}/add/$token"
    }
    fun work(run: suspend () -> Unit) { if (!busy) { busy = true; scope.launch { try { run() } finally { busy = false } } } }
    // Under the code, here and in the picture: the name, or the number for someone who would rather give that (a tap goes between them).
    val prefs = remember { context.getSharedPreferences("parley", android.content.Context.MODE_PRIVATE) }
    val number = remember { repo.myPhone() }
    var byNumber by remember { mutableStateOf(prefs.getBoolean("qrNumber", false)) }
    val caption = if (byNumber && number.isNotBlank()) number else name
    suspend fun picture(): ByteArray? { val l = lasting() ?: return null; return withContext(Dispatchers.Default) { qrShape(l)?.let { drawPicture(it, look, caption) } } }

    var colours by remember { mutableStateOf(false) }
    val panel = remember { Animatable(0f) }
    LaunchedEffect(colours) { if (still) panel.snapTo(if (colours) 1f else 0f) else panel.animateTo(if (colours) 1f else 0f, if (colours) Motion.springOf(0.42f, 0.14f) else Motion.springOf(0.34f)) }
    BackHandler(colours) { colours = false }
    var shareAt by remember { mutableStateOf(Rect.Zero) }
    var pillAt by remember { mutableStateOf(Rect.Zero) }
    var capsuleAt by remember { mutableStateOf(Rect.Zero) }
    var sunAt by remember { mutableStateOf(Rect.Zero) }

    val safeTop = app.parley.android.ui.components.pageTop()
    val safeFoot = max(16f, app.parley.android.ui.components.pageFoot().value + 8f).dp
    BoxWithConstraints(Modifier.fillMaxSize().pointerInput(colours) { if (colours) detectTapGestures { colours = false } }) {
        val bar = safeTop + 60.dp
        val footTop = maxHeight - safeFoot - 44.dp
        // The card, square, in the middle of the room between the keys, and with the colours open it rides up
        // and shrinks into the room over the panel.
        val room = footTop - 18.dp - bar - 46.dp
        val side = minOf(minOf(maxWidth - 56.dp, 340.dp), room - 16.dp).coerceAtLeast(150.dp)
        val y = bar + ((room - side) / 2).coerceAtLeast(6.dp)
        val panelH = (maxHeight * 0.46f).coerceIn(250.dp, 420.dp)
        val panelTop = maxHeight - safeFoot - panelH
        val openRoom = panelTop - 12.dp - bar
        val openSide = minOf(side, (openRoom - 12.dp).coerceAtLeast(120.dp))
        val openY = bar + ((openRoom - openSide) / 2).coerceAtLeast(2.dp)
        val cardMid = with(density) { Offset(maxWidth.toPx() / 2f, (openY + openSide / 2).toPx()) }

        Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = safeTop + 8.dp), horizontalArrangement = Arrangement.SpaceBetween) {
            CircleButton(Lucide.x, t("common.close")) { onClose() }
            PillKey(Modifier.onGloballyPositioned { pillAt = it.boundsInRoot() }.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = 1f - smooth(ramp(scanK(), 0.02f, 0.2f)) }, onClick = { onScan(pillAt) }) {
                Icon(Lucide.scanQrCode, P.colors.foreground, size = 19.dp, stroke = 2f)
                Txt(t("settings.qr.scanShort"), P.type.bodyMedium.copy(fontSize = 16.sp, lineHeight = 20.sp), weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 8.dp))
            }
        }

        Box(
            Modifier.align(Alignment.TopCenter).offset(y = y).size(side).graphicsLayer {
                val o = panel.value
                transformOrigin = TransformOrigin(0.5f, 0f)
                val s = mix(1f, openSide / side, o); scaleX = s; scaleY = s
                translationY = (openY - y).toPx() * o
            },
            contentAlignment = Alignment.Center,
        ) {
            Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; this.shape = RoundedCornerShape(side * 0.11f); shadowElevation = 22.dp.toPx(); ambientShadowColor = Color.Black.copy(alpha = 0.35f); spotShadowColor = Color.Black.copy(alpha = 0.35f) }.background(Color.White, RoundedCornerShape(side * 0.11f)))
            val img = side * 0.82f
            val s = shape
            val ink by androidx.compose.animation.animateColorAsState(look.ink, tween(380), label = "qrInk")
            Box(Modifier.size(img), contentAlignment = Alignment.Center) {
                if (s != null) {
                    val turns = gone != null
                    val seen = remember(s) { Animatable(if (turns) 0f else 1f) }
                    val mark = remember(s) { Animatable(if (still) 1f else 0f) }
                    LaunchedEffect(s) { launch { delay(if (turns) 260 else 0); seen.animateTo(1f, tween(460)) }; launch { delay(if (turns) 420 else 150); mark.animateTo(1f, Motion.springOf(0.5f, 0.4f)) } }
                    Canvas(Modifier.fillMaxSize().semantics { contentDescription = t("settings.qr.codeLabel", "name" to name) }.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = seen.value; val k = mix(0.96f, 1f, seen.value); scaleX = k; scaleY = k }) { drawQr(s, ink, size.width) }
                    LogoMark(Color.White, img * ((s.hole - 1.4f) / s.size) * 0.5f, Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = mark.value.coerceIn(0f, 1f) * seen.value; val k = mix(0.3f, 1f, mark.value); scaleX = k; scaleY = k; rotationZ = (1f - mark.value) * -35f })
                } else problem?.let { Txt(it, P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 21.sp), color = Color(0xFFC4352B), align = TextAlign.Center, modifier = Modifier.padding(8.dp)) }
                    ?: Shimmer(still)
                gone?.let { g -> Dust(g, ink) { gone = null } }
            }
        }
        val sayInk = if (androidx.core.graphics.ColorUtils.calculateLuminance(look.base.toArgb()) > 0.5) Color(0xFF1F1D1A) else Color.White
        Box(
            Modifier.align(Alignment.TopCenter).offset(y = y + side + 14.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = 1f - smooth(ramp(panel.value, 0f, 0.3f)) }.clip(CircleShape)
                .press(enabled = number.isNotBlank() && !colours) { byNumber = !byNumber; prefs.edit().putBoolean("qrNumber", byNumber).apply() }.padding(horizontal = 16.dp, vertical = 6.dp),
        ) {
            androidx.compose.animation.Crossfade(caption, animationSpec = tween(220), label = "caption") { Txt(it, P.type.title.copy(fontSize = 21.sp, lineHeight = 26.sp, letterSpacing = (-0.3).sp), color = sayInk, weight = FontWeight.SemiBold, maxLines = 1, align = TextAlign.Center) }
        }
        // The foot: Share, the colours with day and night, and Save picture.
        Row(
            Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = safeFoot).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = 1f - smooth(ramp(panel.value, 0f, 0.35f)); translationY = panel.value * 8.dp.toPx() },
            horizontalArrangement = Arrangement.SpaceBetween,
        ) {
            CircleButton(Lucide.share2, t("common.share"), Modifier.onGloballyPositioned { shareAt = it.boundsInRoot() }) {
                if (colours) return@CircleButton
                Menus.show(MenuSpec(listOf(
                    MenuItem("picture", t("settings.qr.shareImage"), Lucide.image) { work { picture()?.let { sharePicture(context, it, t("settings.qr.shareText", "name" to name)) } } },
                    MenuItem("share", t("settings.qr.shareLink"), Lucide.share2) {
                        work { lasting()?.let { l -> context.startActivity(android.content.Intent.createChooser(android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra(android.content.Intent.EXTRA_TEXT, t("settings.qr.shareText", "name" to name) + "\n" + l), null).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) } }
                    },
                    MenuItem("copy", t("settings.qr.copyLink"), Lucide.copy) {
                        work { lasting()?.let { l -> context.getSystemService(android.content.ClipboardManager::class.java)?.setPrimaryClip(android.content.ClipData.newPlainText("Parley", l)); Toasts.show(t("settings.qr.copied")) } }
                    },
                    MenuItem("reset", t("settings.qr.reset"), Lucide.rotateCw, danger = true, divider = true) {
                        Confirm.show(t("settings.qr.resetTitle"), t("settings.qr.resetBody"), t("settings.qr.resetAction"), danger = true) { work { if (lasting(true) != null) { next(true); Toasts.show(t("settings.qr.resetDone")) } } }
                    },
                ), anchor = shareAt))
            }
            PillKey(Modifier.onGloballyPositioned { capsuleAt = it.boundsInRoot() }, padding = 4.dp) {
                KeyPart(Lucide.palette, t("settings.qr.colours")) { if (!colours) colours = true }
                Box(
                    Modifier.size(44.dp).onGloballyPositioned { sunAt = it.boundsInRoot() }.semantics { contentDescription = t(if (night) "settings.qr.light" else "settings.qr.dark"); role = Role.Button }.press(scaleTo = 0.9f) { if (!colours) onNight(sunAt.center) },
                    contentAlignment = Alignment.Center,
                ) { DayNight(night, still) }
            }
            val saved = app.parley.android.ui.components.rememberDone()
            // (Pressed again while it says so, it isn't saved a second time.)
            app.parley.android.ui.components.TickKey(Lucide.download, t("settings.qr.saveImage"), saved.on) {
                if (!colours && !saved.on) work { val p = picture(); if (p != null) { val ok = savePicture(context, p); if (ok) saved.now(); Toasts.show(t(if (ok) "settings.qr.imageSaved" else "media.viewer.saveFailed")) } }
            }
        }

        // The colours, grown out of the middle key: one box of the same glass that swells into a panel and shrinks back into it.
        val growing by remember { androidx.compose.runtime.derivedStateOf { panel.value > 0.003f } }
        if (colours || growing) {
            val pw = minOf(maxWidth - 20.dp, 430.dp)
            Box(
                Modifier.align(Alignment.TopCenter).offset(y = panelTop).size(pw, panelH).pointerInput(Unit) { detectTapGestures { } }.drawWithContent {
                    val o = max(panel.value, 0f)
                    val e = lead(min(o, 1.2f)).coerceAtMost(1.02f)
                    val x0 = (this@BoxWithConstraints.maxWidth.toPx() - size.width) / 2f
                    val from = capsuleAt.translate(-x0, -panelTop.toPx())
                    val box = RoundRect(mix(from.left, 0f, e), mix(from.top, 0f, e), mix(from.right, size.width, e), mix(from.bottom, size.height, min(o, 1f)), CornerRadius(mix(from.height / 2f, 38.dp.toPx(), min(1f, o))))
                    val a = smooth(ramp(o, 0f, 0.12f))
                    val path = Path().apply { addRoundRect(box) }
                    drawPath(path, Color.White.copy(alpha = 0.17f * a))
                    clipPath(path) { this@drawWithContent.drawContent() }
                    drawPath(path, Brush.verticalGradient(listOf(Color.White.copy(alpha = 0.5f * a), Color.White.copy(alpha = 0.14f * a)), box.top, box.bottom), style = androidx.compose.ui.graphics.drawscope.Stroke(1.dp.toPx()))
                },
            ) {
                val scroll = rememberScrollState()
                Column(
                    Modifier.fillMaxSize().graphicsLayer {
                        val k = smooth(ramp(panel.value, 0.25f, 0.85f)); alpha = k
                        val s = mix(0.9f, 1f, k); scaleX = s; scaleY = s; transformOrigin = TransformOrigin(0.5f, 1f)
                        compositingStrategy = CompositingStrategy.Offscreen
                    }.drawWithContent {
                        drawContent()
                        val f = 22.dp.toPx()
                        drawRect(Brush.verticalGradient(0f to Color.Transparent, f / size.height to Color.Black, 1f - f / size.height to Color.Black, 1f to Color.Transparent), blendMode = BlendMode.DstIn)
                    }.verticalScroll(scroll).padding(horizontal = 18.dp, vertical = 20.dp),
                    verticalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    COLOURS.chunked(6).forEach { row ->
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                            row.forEach { hex -> Swatch(hex, hex == colour, Modifier.weight(1f)) { onColour(hex, cardMid) } }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun Swatch(hex: Int, on: Boolean, modifier: Modifier, pick: () -> Unit) {
    val (a, b) = remember(hex) { qrLook(hex, false).swatch }
    val ring by animateFloatAsState(if (on) 1f else 0f, Motion.springOf(0.3f, 0.3f), label = "swatch")
    Box(modifier.aspectRatio(1f).semantics { contentDescription = "#%06x".format(hex); role = Role.RadioButton; selected = on }.press(scaleTo = 0.9f, onClick = pick).drawBehind {
        drawCircle(Brush.linearGradient(listOf(a, b)))
        drawCircle(Color.Black.copy(alpha = 0.08f), size.minDimension / 2f - 0.5.dp.toPx(), style = androidx.compose.ui.graphics.drawscope.Stroke(1.dp.toPx()))
        if (ring > 0.01f) drawCircle(Color.White.copy(alpha = ring.coerceIn(0f, 1f)), (size.minDimension / 2f - 5.dp.toPx()) * mix(0.6f, 1f, ring), style = androidx.compose.ui.graphics.drawscope.Stroke(2.5.dp.toPx()))
    })
}

/** The code breaking into dust: its modules let go as specks that drift up and aside and fade, a wave running over it from a corner. */
@Composable
private fun Dust(shape: QrShape, ink: Color, done: () -> Unit) {
    val clock = remember(shape) { Animatable(0f) }
    LaunchedEffect(shape) { clock.animateTo(1500f, tween(1500, easing = androidx.compose.animation.core.LinearEasing)); done() }
    // Eight numbers to a speck: where it starts (in modules), how far it goes (dp), its size, when it leaves and how long it lives.
    val specks = remember(shape) {
        val r = java.util.Random(7)
        fun rnd(a: Float, b: Float) = a + r.nextFloat() * (b - a)
        FloatArray(shape.cells.size * 2 * 7).also { p ->
            var i = 0
            for ((cx, cy) in shape.cells) {
                val wave = (cx + (shape.size - cy)) / (shape.size * 2f)
                repeat(2) {
                    p[i++] = cx + rnd(0.15f, 0.85f); p[i++] = cy + rnd(0.15f, 0.85f); p[i++] = rnd(40f, 150f); p[i++] = rnd(-170f, -60f)
                    p[i++] = rnd(0.4f, 0.75f); p[i++] = wave * 380 + rnd(0f, 120f); p[i++] = rnd(620f, 950f)
                }
            }
        }
    }
    Canvas(Modifier.fillMaxSize()) {
        val u = size.width / shape.size
        val ms = clock.value
        var i = 0
        while (i < specks.size) {
            val k = (ms - specks[i + 5]) / specks[i + 6]
            if (k < 1f) {
                val q = max(k, 0f)
                val e = 1f - (1f - q) * (1f - q)
                val s = specks[i + 4] * u * (1f - q * 0.5f)
                drawRect(ink, Offset(specks[i] * u + specks[i + 2].dp.toPx() * e - s / 2, specks[i + 1] * u + specks[i + 3].dp.toPx() * e - s / 2), Size(s, s), alpha = 1f - q)
            }
            i += 7
        }
    }
}

/** A moon by day (to go dark), a sun by night: the bite slides off as the disc shrinks to the sun's core and its rays turn out. */
@Composable
private fun DayNight(night: Boolean, still: Boolean) {
    val v by animateFloatAsState(if (night) 1f else 0f, if (still) androidx.compose.animation.core.snap() else Motion.springOf(0.45f, 0.25f), label = "sun")
    val ink = P.colors.foreground
    Canvas(Modifier.size(24.dp).graphicsLayer { compositingStrategy = CompositingStrategy.Offscreen }) {
        val u = size.width / 24f
        drawCircle(ink, mix(7.8f, 4.5f, v) * u, Offset(12 * u, 12 * u))
        drawCircle(Color.Black, 6.4f * u, Offset(mix(16.8f, 27f, v) * u, mix(7.2f, -3f, v) * u), blendMode = BlendMode.DstOut)
        val a = v.coerceIn(0f, 1f)
        if (a > 0.01f) rotate((1f - v) * -90f, Offset(12 * u, 12 * u)) {
            repeat(8) { i ->
                rotate(i * 45f, Offset(12 * u, 12 * u)) { val k = mix(0.4f, 1f, v); drawLine(ink.copy(alpha = a), Offset(12 * u, (12 - 7.4f * k) * u), Offset(12 * u, (12 - 9.6f * k) * u), 1.9f * u, StrokeCap.Round) }
            }
        }
    }
}

// ----- The picture -----

/** Save and Share: the card on its colour as the screen shows it, 1080 by 1920, holding the lasting link. */
internal fun drawPicture(shape: QrShape, look: QrLook, caption: String = ""): ByteArray {
    val w = 1080; val h = 1920
    val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
    val image = bmp.asImageBitmap()
    val scope = androidx.compose.ui.graphics.drawscope.CanvasDrawScope()
    scope.draw(androidx.compose.ui.unit.Density(1f), androidx.compose.ui.unit.LayoutDirection.Ltr, androidx.compose.ui.graphics.Canvas(image), Size(w.toFloat(), h.toFloat())) {
        glow(look)
        val side = 800f
        val at = Offset((w - side) / 2, (h - side) / 2)
        val paint = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply { color = android.graphics.Color.WHITE; setShadowLayer(80f, 0f, 36f, 0x40000000) }
        drawContext.canvas.nativeCanvas.drawRoundRect(at.x, at.y, at.x + side, at.y + side, 92f, 92f, paint)
        val img = side * 0.82f
        val q = at + Offset((side - img) / 2, (side - img) / 2)
        drawQr(shape, look.ink, img, q)
        val lw = ((shape.hole - 1.4f) / shape.size) * img * 0.5f
        val mark = app.parley.android.ui.components.logoPath(lw)
        drawContext.canvas.save()
        drawContext.canvas.translate(w / 2f - lw / 2, h / 2f - mark.second / 2)
        drawPath(mark.first, Color.White)
        drawContext.canvas.restore()
        // Whose it is, under the card, as large as fits it.
        if (caption.isNotBlank()) {
            val words = android.graphics.Paint(android.graphics.Paint.ANTI_ALIAS_FLAG).apply {
                color = if (androidx.core.graphics.ColorUtils.calculateLuminance(look.base.toArgb()) > 0.5) 0xFF1F1D1A.toInt() else android.graphics.Color.WHITE
                textAlign = android.graphics.Paint.Align.CENTER; textSize = 68f; letterSpacing = -0.015f
                typeface = androidx.core.content.res.ResourcesCompat.getFont(ParleyApp.instance, app.parley.android.R.font.inter)?.let { if (android.os.Build.VERSION.SDK_INT >= 28) android.graphics.Typeface.create(it, 600, false) else it } ?: android.graphics.Typeface.DEFAULT_BOLD
            }
            val wide = words.measureText(caption)
            if (wide > side) words.textSize *= maxOf(0.6f, side / wide)
            val said = android.text.TextUtils.ellipsize(caption, android.text.TextPaint(words), side, android.text.TextUtils.TruncateAt.END).toString()
            drawContext.canvas.nativeCanvas.drawText(said, w / 2f, at.y + side + 118f, words)
        }
    }
    return java.io.ByteArrayOutputStream().also { bmp.compress(Bitmap.CompressFormat.PNG, 100, it) }.toByteArray()
}

private suspend fun savePicture(context: android.content.Context, bytes: ByteArray): Boolean = withContext(Dispatchers.IO) {
    runCatching {
        val media = android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI
        val values = android.content.ContentValues().apply {
            put(android.provider.MediaStore.Images.Media.DISPLAY_NAME, "Parley_QR_${System.currentTimeMillis()}.png")
            put(android.provider.MediaStore.Images.Media.MIME_TYPE, "image/png")
            if (android.os.Build.VERSION.SDK_INT >= 29) { put(android.provider.MediaStore.Images.Media.RELATIVE_PATH, android.os.Environment.DIRECTORY_PICTURES + "/Parley"); put(android.provider.MediaStore.Images.Media.IS_PENDING, 1) }
        }
        val uri = context.contentResolver.insert(media, values) ?: return@runCatching false
        context.contentResolver.openOutputStream(uri)?.use { it.write(bytes) } ?: return@runCatching false
        if (android.os.Build.VERSION.SDK_INT >= 29) context.contentResolver.update(uri, android.content.ContentValues().apply { put(android.provider.MediaStore.Images.Media.IS_PENDING, 0) }, null, null)
        true
    }.getOrDefault(false)
}

private suspend fun sharePicture(context: android.content.Context, bytes: ByteArray, words: String) {
    val file = withContext(Dispatchers.IO) { val dir = java.io.File(context.cacheDir, "docs/share").apply { mkdirs(); listFiles()?.forEach { it.delete() } }; java.io.File(dir, "Parley QR.png").apply { writeBytes(bytes) } }
    val uri = androidx.core.content.FileProvider.getUriForFile(context, context.packageName + ".files", file)
    val send = android.content.Intent(android.content.Intent.ACTION_SEND).setType("image/png").putExtra(android.content.Intent.EXTRA_STREAM, uri).putExtra(android.content.Intent.EXTRA_TEXT, words).addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
    runCatching { context.startActivity(android.content.Intent.createChooser(send, null).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
}
