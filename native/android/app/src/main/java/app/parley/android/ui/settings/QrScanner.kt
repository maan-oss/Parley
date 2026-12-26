package app.parley.android.ui.settings

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Bitmap
import android.graphics.ImageFormat
import android.graphics.SurfaceTexture
import android.hardware.camera2.CameraCaptureSession
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraDevice
import android.hardware.camera2.CameraManager
import android.hardware.camera2.CaptureRequest
import android.media.ImageReader
import android.os.Handler
import android.os.HandlerThread
import android.util.Size as Px
import android.view.Surface
import android.view.TextureView
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.animation.core.VectorConverter
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.ClipOp
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathMeasure
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import app.parley.android.BuildConfig
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.chats.openOnWeb
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.PillKey
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.Dark
import app.parley.android.ui.theme.Light
import app.parley.android.ui.theme.LocalPalette
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import com.google.zxing.PlanarYUVLuminanceSource
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.abs
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min

// The scanner (components/parley/qr-code.tsx ScanCode): the camera over the whole screen, darkened round a square frame whose corners
// draw in as it opens. When a code is seen the frame springs onto it and the rest goes darker; then their card comes up from the
// bottom, or what was wrong. A code can be read from a photo, and the flashlight turned on where the camera has one.

/** What a code said, and its three marks in the camera's picture as fractions of that picture (upright), where they are known. */
internal class Seen(val text: String, val marks: List<Offset>, val picture: Size)

internal object QrCamera {
    /** The screen tests' camera: a still picture looked at in place of the lens. */
    @Volatile var pretend: Bitmap? = null
}

/** A Parley address in what a code holds: its path, or null when it's for somewhere else. */
private fun parleyPath(text: String): String? {
    val u = runCatching { android.net.Uri.parse(text.trim()) }.getOrNull() ?: return null
    val host = u.host ?: return null
    val server = android.net.Uri.parse(BuildConfig.SERVER).host
    if (host != server && host != "parleymessenger.com" && host != "www.parleymessenger.com") return null
    val path = u.path?.takeIf { it.startsWith("/") } ?: return null
    // What an invite or a family code carries after its path goes with it.
    return path + (u.encodedQuery?.let { "?$it" } ?: "") + (u.encodedFragment?.let { "#$it" } ?: "")
}

private enum class Phase { Starting, Live, Seen, Result, Off }

@Composable
internal fun QrScanner(nav: Navigator, from: Rect?, back: Boolean, onStep: (Float) -> Unit = {}, onBack: () -> Unit, onMine: () -> Unit, onClose: () -> Unit) {
    val context = LocalContext.current
    val density = LocalDensity.current
    val still = LocalReduceMotion.current
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val clock = remember { Animatable(if (from == null) 1f else 0f) }
    LaunchedEffect(Unit) { if (still) clock.snapTo(1f) else clock.animateTo(1f, Motion.springOf(0.46f, 0.14f)) }
    LaunchedEffect(Unit) { androidx.compose.runtime.snapshotFlow { clock.value }.collect { onStep(it) } }
    var going by remember { mutableStateOf(false) }
    fun away(then: () -> Unit) { going = true; scope.launch { if (from != null && !still) clock.animateTo(0f, Motion.springOf(0.36f, 0.04f)) else if (!still) clock.animateTo(0f, tween(220)); then() } }

    var phase by remember { mutableStateOf(Phase.Starting) }
    var hit by remember { mutableStateOf<Pair<String, JSONObject>?>(null) }
    var problem by remember { mutableStateOf<String?>(null) }
    var opening by remember { mutableStateOf(false) }
    var allowed by remember { mutableStateOf(QrCamera.pretend != null || ContextCompat.checkSelfPermission(context, android.Manifest.permission.CAMERA) == android.content.pm.PackageManager.PERMISSION_GRANTED) }
    var torch by remember { mutableStateOf<Boolean?>(null) }
    val ask = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { ok -> allowed = ok; if (!ok) { phase = Phase.Off; problem = t("media.permission.cameraBlocked") } }
    LaunchedEffect(Unit) { if (!allowed) ask.launch(android.Manifest.permission.CAMERA) }

    // The frame: where it is, how much of its sides its corners still show (1 all, 0 just the corners), how dark it is round it.
    val rect = remember { Animatable(Rect.Zero, Rect.VectorConverter) }
    val sides = remember { Animatable(1f) }
    val dark = remember { Animatable(0.5f) }

    fun act(text: String) {
        val path = parleyPath(text)
        if (path == null) { problem = t("errors.qr.notParley"); phase = Phase.Result; return }
        val token = Regex("^/add/([A-Za-z0-9_-]{8,64})$").find(path.substringBefore('?').substringBefore('#'))?.groupValues?.get(1)
        if (token == null) { onClose(); openOnWeb(nav, path); return }
        scope.launch {
            val res = repo.action("contactCard", JSONArray().put(token).toString())
            val card = res?.optJSONObject("card")
            if (card == null) problem = failText(res) else hit = token to card
            phase = Phase.Result
        }
    }

    BackHandler { if (back) away(onBack) else onClose() }
    BoxWithConstraints(
        Modifier.fillMaxSize().pointerInput(Unit) { detectTapGestures { } }.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (from == null) ramp(clock.value, 0f, 1f) else 1f }.drawWithContent {
            if (from == null || clock.value == 1f) { drawRect(Color.Black); return@drawWithContent drawContent() }
            clipPath(Path().apply { addRoundRect(grownBox(from, size, clock.value, 0f)) }) { drawRect(Color.Black.copy(alpha = smooth(ramp(clock.value, 0f, 0.2f)))); this@drawWithContent.drawContent() }
        },
    ) {
        val w = with(density) { maxWidth.toPx() }
        val h = with(density) { maxHeight.toPx() }
        val d = density.density
        val side = (min(w, h * 0.62f) - 132 * d).coerceIn(190 * d, 300 * d)
        val rest = Rect(Offset((w - side) / 2, (h - side) / 2 - min(40 * d, h * 0.05f)), Size(side, side))
        LaunchedEffect(w, h) {
            if (rect.value == Rect.Zero && !still) {
                rect.snapTo(Rect(rest.center - Offset(side * 0.2f, side * 0.2f), Size(side * 0.4f, side * 0.4f)))
                delay(100)
                launch { sides.animateTo(0f, Motion.springOf(0.85f, 0.1f)) }
                rect.animateTo(rest, Motion.springOf(0.8f, 0f))
            } else { rect.snapTo(rest); sides.snapTo(0f) }
        }
        fun found(seen: Seen) {
            if (phase != Phase.Live && phase != Phase.Starting && phase != Phase.Off) return
            phase = Phase.Seen
            problem = null
            scope.launch {
                launch { dark.animateTo(0.8f, Motion.springOf(0.3f)) }
                if (seen.marks.size >= 3) {
                    // The camera's picture fills the screen as a cover does; the marks' square, and the quiet edge round it.
                    val k = max(w / seen.picture.width, h / seen.picture.height)
                    val ox = (w - seen.picture.width * k) / 2; val oy = (h - seen.picture.height * k) / 2
                    val p = seen.marks.take(3).map { Offset(it.x * seen.picture.width * k + ox, it.y * seen.picture.height * k + oy) }
                    // The two marks farthest apart are across the code: its middle is between them.
                    val (a, b) = listOf(p[0] to p[1], p[1] to p[2], p[0] to p[2]).maxBy { (x, y) -> hypot(x.x - y.x, x.y - y.y) }
                    val mid = (a + b) / 2f
                    val leg = hypot(a.x - b.x, a.y - b.y) / 1.4142f
                    val s = max(110 * d, leg * 1.5f)
                    rect.animateTo(Rect(mid - Offset(s / 2, s / 2), Size(s, s)), Motion.springOf(0.4f, 0.18f))
                } else delay(60)
                act(seen.text)
            }
        }
        fun again() {
            hit = null; problem = null
            phase = if (allowed) Phase.Live else Phase.Off
            scope.launch { launch { dark.animateTo(0.5f, Motion.springOf(0.4f)) }; rect.animateTo(rest, Motion.springOf(0.4f, 0.1f)) }
        }
        val photo = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
            if (uri == null) return@rememberLauncherForActivityResult
            scope.launch {
                val bmp = withContext(Dispatchers.IO) { app.parley.android.data.Photos.decode(context, uri, 1600) }
                val text = bmp?.let { withContext(Dispatchers.Default) { QrCodeSheet.decodeQr(it) } }
                if (text != null) found(Seen(text, emptyList(), Size(1f, 1f)))
                else { problem = t(if (bmp == null) "errors.qr.photoUnreadable" else "errors.qr.noCode"); phase = Phase.Result }
            }
        }

        // The camera's picture, coming up inside the pill as it grows.
        val live by animateFloatAsState(if (phase == Phase.Starting || phase == Phase.Off) 0f else 1f, tween(320), label = "camera")
        Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = live * smooth(ramp(clock.value, 0.25f, 0.8f)) }) {
            val seenNow = rememberUpdatedState<(Seen) -> Unit> { found(it) }
            val fake = QrCamera.pretend
            if (fake != null) {
                Image(fake.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                LaunchedEffect(Unit) {
                    phase = Phase.Live
                    delay(900)
                    withContext(Dispatchers.Default) { QrCodeSheet.decode(fake) }?.let { r -> seenNow.value(Seen(r.text, r.resultPoints.map { Offset(it.x / fake.width, it.y / fake.height) }, Size(fake.width.toFloat(), fake.height.toFloat()))) }
                }
            } else if (allowed) {
                val lens = remember { Lens(context) }
                DisposableEffect(Unit) {
                    lens.onSeen = { s -> scope.launch { if (phase == Phase.Live) seenNow.value(s) } }
                    lens.onLive = { lamp -> scope.launch { if (phase == Phase.Starting) phase = Phase.Live; torch = if (lamp) false else null } }
                    lens.onFail = { scope.launch { if (phase == Phase.Starting) { phase = Phase.Off; problem = t("errors.qr.cameraUnavailable") } } }
                    onDispose { lens.close() }
                }
                LaunchedEffect(phase) { lens.reading = phase == Phase.Live }
                LaunchedEffect(torch) { torch?.let { lens.lamp(it) } }
                AndroidView({ TextureView(it).also { v -> lens.start(v) } }, Modifier.fillMaxSize())
            }
        }
        Canvas(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = smooth(ramp(clock.value, 0.3f, 0.85f)) }) {
            val r = rect.value
            if (r.width <= 0f) return@Canvas
            val c = min(14 * d, r.width / 2)
            val hole = Path().apply { addRoundRect(RoundRect(r, CornerRadius(c))) }
            clipPath(hole, ClipOp.Difference) { drawRect(Color.Black.copy(alpha = dark.value.coerceIn(0f, 1f))) }
            // Each corner: from the middle of one side round to the middle of the next, only the stretch by the corner shown.
            val measure = PathMeasure()
            for (i in 0 until 4) {
                val q = corner(r, c, i)
                measure.setPath(q, false)
                val total = measure.length
                val half = min(26 * d, r.width / 2 - c) + 0.785f * c
                val a = (total / 2 - half) * (1 - sides.value)
                val seg = Path().also { measure.getSegment(max(0f, a), min(total, total - a), it, true) }
                drawPath(seg, Color.White, style = Stroke(4 * d, cap = StrokeCap.Round, join = StrokeJoin.Round))
            }
        }

        val inside = Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (going) smooth(ramp(clock.value, 0.72f, 1f)) else smooth(ramp(clock.value, 0.35f, 0.9f)) }
        CompositionLocalProvider(LocalPalette provides Dark) {
            Row(inside.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = WindowInsets.statusBars.asPaddingValues().calculateTopPadding() + 8.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                CircleButton(if (back) Lucide.chevronLeft else Lucide.x, t(if (back) "common.back" else "common.close")) { if (back) away(onBack) else onClose() }
                if (!back) PillKey(onClick = { onMine(); away(onBack) }) {
                    Icon(Lucide.qrCode, P.colors.foreground, size = 18.dp, stroke = 2f)
                    Txt(t("settings.qr.mine"), P.type.bodyMedium.copy(fontSize = 16.sp, lineHeight = 20.sp), weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 8.dp))
                }
            }
            val controls by animateFloatAsState(if (phase == Phase.Live || phase == Phase.Starting || phase == Phase.Off) 1f else 0f, tween(200), label = "controls")
            Column(
                inside.fillMaxWidth().align(Alignment.BottomCenter).padding(horizontal = 32.dp).offset(y = -with(density) { (h - rest.top).toDp() } - 30.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = controls },
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Txt(t("settings.qr.scanTitle"), P.type.title.copy(fontSize = 22.sp, lineHeight = 27.sp, letterSpacing = (-0.3).sp), weight = FontWeight.SemiBold, color = Color.White, align = TextAlign.Center)
                Txt(if (phase == Phase.Off && problem != null) problem!! else t("settings.qr.pointCamera"), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), color = Color.White.copy(alpha = 0.82f), align = TextAlign.Center, modifier = Modifier.padding(top = 8.dp).widthIn(max = 300.dp))
            }
            // A photo to read, and the flashlight where there is one.
            Row(inside.align(Alignment.BottomCenter).padding(bottom = WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding() + 44.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = controls }, horizontalArrangement = Arrangement.spacedBy(28.dp)) {
                CircleButton(Lucide.image, t("settings.qr.fromPhoto")) { photo.launch(androidx.activity.result.PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }
                torch?.let { on -> CircleButton(if (on) FLASH_OFF else FLASH, t(if (on) "settings.qr.torchOff" else "settings.qr.torchOn"), dark = on) { torch = !on } }
            }
        }

        // What was read: their card, or what was wrong, rising from the bottom.
        AnimatedVisibility(phase == Phase.Result, Modifier.align(Alignment.BottomCenter), enter = slideInVertically(Motion.springOf(0.42f, 0.12f)) { it }, exit = slideOutVertically(Motion.springOf(0.3f)) { it }) {
            val palette = if (androidx.compose.foundation.isSystemInDarkTheme()) Dark else Light
            CompositionLocalProvider(LocalPalette provides palette) {
                val c = P.colors
                // Held through the slide away, so the card doesn't empty as it goes.
                val shown = remember { arrayOfNulls<Any>(2) }
                hit?.let { shown[0] = it; shown[1] = null } ?: problem?.let { shown[1] = it; shown[0] = null }
                @Suppress("UNCHECKED_CAST") val card = shown[0] as Pair<String, JSONObject>?
                Column(
                    Modifier.padding(start = 12.dp, end = 12.dp, bottom = WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding() + 10.dp).widthIn(max = 420.dp).fillMaxWidth()
                        .background(c.card, RoundedCornerShape(32.dp)).padding(start = 22.dp, end = 22.dp, top = 26.dp, bottom = 14.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    if (card != null) {
                        val who = card.second.optJSONObject("user") ?: JSONObject()
                        val state = card.second.optString("state")
                        val why = when (state) {
                            "self" -> t("chats.contactLink.self")
                            "youBlocked" -> t("errors.contacts.youBlocked")
                            "unreachable" -> t("errors.contacts.unreachable")
                            "refused" -> t("errors.contacts.messagesRefused", "name" to who.optString("name").substringBefore(' '))
                            else -> null
                        }
                        Avatar(who.optString("name"), who.optInt("hue"), who.optString("photo"), 84.dp)
                        Txt(who.optString("name"), P.type.title.copy(fontSize = 22.sp, lineHeight = 27.sp), weight = FontWeight.Bold, align = TextAlign.Center, modifier = Modifier.padding(top = 14.dp))
                        Txt("@" + who.optString("handle"), P.type.subhead, color = c.mutedForeground, modifier = Modifier.padding(top = 3.dp))
                        who.optString("about").takeIf { it.isNotBlank() }?.let { Txt(it, P.type.body.copy(fontSize = 14.5.sp, lineHeight = 21.sp), color = c.foreground.copy(alpha = 0.85f), align = TextAlign.Center, modifier = Modifier.padding(top = 10.dp)) }
                        why?.let { Txt(it, P.type.subhead.copy(lineHeight = 21.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(top = 12.dp)) }
                        problem?.let { Txt(it, P.type.subhead.copy(lineHeight = 21.sp), color = c.danger, align = TextAlign.Center, modifier = Modifier.padding(top = 12.dp)) }
                        if (state == "open") Button(t(if (opening) "chats.contactLink.opening" else "chats.contactLink.message"), Modifier.fillMaxWidth().padding(top = 20.dp), icon = Lucide.messageCircle, enabled = !opening) {
                            opening = true
                            scope.launch {
                                val res = repo.action("openContactLink", JSONArray().put(card.first).toString())
                                val chatId = res?.optString("chatId").orEmpty()
                                if (chatId.isEmpty()) { opening = false; problem = failText(res); return@launch }
                                repo.refresh()
                                onClose()
                                nav.toThread(chatId)
                            }
                        }
                    } else Txt(shown[1] as String? ?: "", P.type.body.copy(fontSize = 16.sp, lineHeight = 23.sp), weight = FontWeight.Medium, align = TextAlign.Center, modifier = Modifier.padding(horizontal = 6.dp))
                    Button(t("settings.qr.scanAgain"), Modifier.fillMaxWidth().padding(top = if (card != null) 6.dp else 18.dp), kind = if (card != null) ButtonKind.Ghost else ButtonKind.Glass, enabled = !opening) { again() }
                }
            }
        }
        // The pill's own words, going as it swells.
        if (from != null) Row(
            Modifier.offset { androidx.compose.ui.unit.IntOffset(from.left.toInt(), from.top.toInt()) }.padding(start = 16.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = 1f - smooth(ramp(clock.value, 0f, 0.28f)); translationX = -from.left * lead(clock.value) * 0.4f; translationY = -from.top * lead(clock.value) },
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(Modifier.padding(vertical = 12.dp)) { Icon(Lucide.scanQrCode, Color.White, size = 19.dp, stroke = 2f) }
            Txt(t("settings.qr.scanShort"), P.type.bodyMedium.copy(fontSize = 16.sp, lineHeight = 20.sp), color = Color.White, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 8.dp))
        }
    }
}

// Lucide's flashlight marks (ISC), the two this screen alone uses.
private val FLASH = LineIcon("flashlight", "M18 6c0 2-2 2-2 4v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10c0-2-2-2-2-4V2h12z", "M6 6h12", "M12 12v.01")
private val FLASH_OFF = LineIcon("flashlight-off", "M16 16v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V10c0-2-2-2-2-4", "M7 2h11v4c0 2-2 2-2 4v1", "M11 6h7", "m2 2 20 20")

/** The frame's corner `i` (top left, top right, bottom right, bottom left), from the middle of one side to the middle of the next. */
private fun corner(r: Rect, c: Float, i: Int): Path = Path().apply {
    val m = r.center
    fun arc(x: Float, y: Float, from: Float) = arcTo(Rect(x, y, x + 2 * c, y + 2 * c), from, 90f, false)
    when (i) {
        0 -> { moveTo(r.left, m.y); lineTo(r.left, r.top + c); arc(r.left, r.top, 180f); lineTo(m.x, r.top) }
        1 -> { moveTo(m.x, r.top); lineTo(r.right - c, r.top); arc(r.right - 2 * c, r.top, 270f); lineTo(r.right, m.y) }
        2 -> { moveTo(r.right, m.y); lineTo(r.right, r.bottom - c); arc(r.right - 2 * c, r.bottom - 2 * c, 0f); lineTo(m.x, r.bottom) }
        else -> { moveTo(m.x, r.bottom); lineTo(r.left + c, r.bottom); arc(r.left, r.bottom - 2 * c, 90f); lineTo(r.left, m.y) }
    }
}

// ----- The camera -----

/** The phone's back camera on a view, and its frames read for codes, on a thread of its own (Camera2; no picture leaves it). */
private class Lens(private val context: Context) {
    @Volatile var reading = false
    var onSeen: (Seen) -> Unit = {}
    var onLive: (lamp: Boolean) -> Unit = {}
    var onFail: () -> Unit = {}
    private val thread = HandlerThread("parley-qr").apply { start() }
    private val hand = Handler(thread.looper)
    private var device: CameraDevice? = null
    private var session: CameraCaptureSession? = null
    private var ask: CaptureRequest.Builder? = null
    private var reader: ImageReader? = null
    private var surface: Surface? = null
    private var turned = 90
    private var hasLamp = false
    private var luma = ByteArray(0)
    @Volatile private var closed = false

    fun start(view: TextureView) {
        view.surfaceTextureListener = object : TextureView.SurfaceTextureListener {
            override fun onSurfaceTextureAvailable(s: SurfaceTexture, w: Int, h: Int) = open(view, s)
            override fun onSurfaceTextureSizeChanged(s: SurfaceTexture, w: Int, h: Int) { shot?.let { fit(view, it) } }
            override fun onSurfaceTextureDestroyed(s: SurfaceTexture) = true
            override fun onSurfaceTextureUpdated(s: SurfaceTexture) {}
        }
    }

    private var shot: Px? = null

    @SuppressLint("MissingPermission")
    private fun open(view: TextureView, texture: SurfaceTexture) {
        try {
            val cams = context.getSystemService(CameraManager::class.java)
            val id = cams.cameraIdList.firstOrNull { cams.getCameraCharacteristics(it).get(CameraCharacteristics.LENS_FACING) == CameraCharacteristics.LENS_FACING_BACK } ?: cams.cameraIdList.firstOrNull() ?: return onFail()
            val about = cams.getCameraCharacteristics(id)
            turned = about.get(CameraCharacteristics.SENSOR_ORIENTATION) ?: 90
            hasLamp = about.get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true
            val map = about.get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP) ?: return onFail()
            fun Px.shape() = width.toFloat() / height
            // 16:9 near 1280 by 720 to read; the sharpest of the same shape, up to 1080 lines, to look at.
            val read = map.getOutputSizes(ImageFormat.YUV_420_888).minBy { abs(it.width - 1280) + abs(it.height - 720) }
            val look = map.getOutputSizes(SurfaceTexture::class.java).filter { it.height <= 1080 && abs(it.shape() - read.shape()) < 0.02f }.maxByOrNull { it.width * it.height } ?: read
            shot = look
            texture.setDefaultBufferSize(look.width, look.height)
            view.post { fit(view, look) }
            val r = ImageReader.newInstance(read.width, read.height, ImageFormat.YUV_420_888, 2).also { reader = it }
            r.setOnImageAvailableListener({ frames(it) }, hand)
            surface = Surface(texture)
            cams.openCamera(id, object : CameraDevice.StateCallback() {
                override fun onOpened(d: CameraDevice) { if (closed) return d.close(); device = d; begin(d) }
                override fun onDisconnected(d: CameraDevice) { d.close(); device = null }
                override fun onError(d: CameraDevice, e: Int) { d.close(); device = null; onFail() }
            }, hand)
        } catch (e: Exception) { onFail() }
    }

    @Suppress("DEPRECATION")
    private fun begin(d: CameraDevice) {
        try {
            val eye = surface ?: return; val read = reader?.surface ?: return
            val b = d.createCaptureRequest(CameraDevice.TEMPLATE_PREVIEW).also { ask = it }
            b.addTarget(eye); b.addTarget(read)
            b.set(CaptureRequest.CONTROL_AF_MODE, CaptureRequest.CONTROL_AF_MODE_CONTINUOUS_PICTURE)
            d.createCaptureSession(listOf(eye, read), object : CameraCaptureSession.StateCallback() {
                override fun onConfigured(s: CameraCaptureSession) {
                    if (closed) return
                    session = s
                    try { s.setRepeatingRequest(b.build(), null, hand); onLive(hasLamp) } catch (e: Exception) { onFail() }
                }
                override fun onConfigureFailed(s: CameraCaptureSession) = onFail()
            }, hand)
        } catch (e: Exception) { onFail() }
    }

    fun lamp(on: Boolean) {
        hand.post {
            val b = ask ?: return@post
            b.set(CaptureRequest.FLASH_MODE, if (on) CaptureRequest.FLASH_MODE_TORCH else CaptureRequest.FLASH_MODE_OFF)
            runCatching { session?.setRepeatingRequest(b.build(), null, hand) }
        }
    }

    /** One frame read for a code: its lightness alone, taken off the camera's rows. */
    private fun frames(r: ImageReader) {
        val image = runCatching { r.acquireLatestImage() }.getOrNull() ?: return
        try {
            if (!reading || closed) return
            val w = image.width; val h = image.height
            val plane = image.planes[0]
            val row = plane.rowStride
            if (luma.size < row * h) luma = ByteArray(row * h)
            plane.buffer.get(luma, 0, min(plane.buffer.remaining(), row * h))
            val got = QrCodeSheet.decode(PlanarYUVLuminanceSource(luma, row, h, 0, 0, w, h, false)) ?: return
            if (!reading) return
            reading = false
            // The marks, turned as the picture on the screen is.
            val turn = ((turned - screenTurn()) + 360) % 360
            val marks = got.resultPoints.take(3).map { p ->
                val x = p.x / w; val y = p.y / h
                when (turn) { 90 -> Offset(1 - y, x); 180 -> Offset(1 - x, 1 - y); 270 -> Offset(y, 1 - x); else -> Offset(x, y) }
            }
            val upright = if (turn % 180 == 90) Size(h.toFloat(), w.toFloat()) else Size(w.toFloat(), h.toFloat())
            onSeen(Seen(got.text, marks, upright))
        } catch (e: Exception) {
        } finally { image.close() }
    }

    @Suppress("DEPRECATION")
    private fun screenTurn(): Int = when (context.getSystemService(android.view.WindowManager::class.java).defaultDisplay.rotation) { Surface.ROTATION_90 -> 90; Surface.ROTATION_180 -> 180; Surface.ROTATION_270 -> 270; else -> 0 }

    /** The picture covering the view, upright, its shape kept (a TextureView stretches it to fill otherwise). */
    private fun fit(view: TextureView, size: Px) {
        val vw = view.width.toFloat(); val vh = view.height.toFloat()
        if (vw <= 0f || vh <= 0f) return
        val screen = screenTurn()
        val m = android.graphics.Matrix()
        // The camera's own picture stands upright in a phone held upright: its width and height change places.
        val pw = if (turned % 180 == 90) size.height.toFloat() else size.width.toFloat()
        val ph = if (turned % 180 == 90) size.width.toFloat() else size.height.toFloat()
        val sideways = screen % 180 == 90
        val k = if (sideways) max(vw / ph, vh / pw) else max(vw / pw, vh / ph)
        m.setScale(pw * k / vw, ph * k / vh, vw / 2, vh / 2)
        if (screen != 0) m.postRotate(-screen.toFloat(), vw / 2, vh / 2)
        view.setTransform(m)
    }

    fun close() {
        closed = true
        reading = false
        hand.post {
            runCatching { session?.close() }; runCatching { device?.close() }; runCatching { reader?.close() }; runCatching { surface?.release() }
            thread.quitSafely()
        }
    }
}
