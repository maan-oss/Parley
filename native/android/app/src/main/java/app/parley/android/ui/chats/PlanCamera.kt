package app.parley.android.ui.chats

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
import android.net.Uri
import android.os.Handler
import android.os.HandlerThread
import android.view.Surface
import android.view.TextureView
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.Dark
import app.parley.android.ui.theme.LocalPalette
import app.parley.android.ui.theme.P
import kotlinx.coroutines.CompletableDeferred
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import kotlin.math.abs
import kotlin.math.max

/** The camera of a plan's album (plan-camera.tsx) and of its selfie (PlanMe.kt): a view of it, and photos taken from it. */
internal object ShotCamera {
    /** The screen tests' camera: a still picture in place of the lens. */
    @Volatile var pretend: Bitmap? = null
}

/** One camera held open: its picture on a view, and full photos taken from it (Camera2). */
internal class ShotLens(private val context: Context, front: Boolean) {
    var front by mutableStateOf(front)
        private set
    var live by mutableStateOf(false)
        private set
    var failed by mutableStateOf(false)
        private set
    var hasLamp by mutableStateOf(false)
        private set
    var lamp by mutableStateOf(false)
        private set
    private val thread = HandlerThread("parley-camera").apply { start() }
    private val hand = Handler(thread.looper)
    private var device: CameraDevice? = null
    private var session: CameraCaptureSession? = null
    private var ask: CaptureRequest.Builder? = null
    private var reader: ImageReader? = null
    private var surface: Surface? = null
    private var view: TextureView? = null
    private var turned = 90
    private var look: android.util.Size? = null
    private val waiting = java.util.concurrent.ConcurrentLinkedQueue<CompletableDeferred<ByteArray?>>()
    @Volatile private var closed = false

    fun start(v: TextureView) {
        view = v
        v.surfaceTextureListener = object : TextureView.SurfaceTextureListener {
            override fun onSurfaceTextureAvailable(s: SurfaceTexture, w: Int, h: Int) = open()
            override fun onSurfaceTextureSizeChanged(s: SurfaceTexture, w: Int, h: Int) { look?.let { fit(v, it) } }
            override fun onSurfaceTextureDestroyed(s: SurfaceTexture) = true
            override fun onSurfaceTextureUpdated(s: SurfaceTexture) { if (!live && device != null) live = true }
        }
        if (v.isAvailable) open()
    }

    fun turn() {
        if (ShotCamera.pretend != null) { front = !front; return }
        live = false; lamp = false
        front = !front
        hand.post { shut(); view?.post { open() } }
    }

    @SuppressLint("MissingPermission")
    private fun open() {
        val v = view ?: return
        val texture = v.surfaceTexture ?: return
        if (closed) return
        try {
            val cams = context.getSystemService(CameraManager::class.java)
            val want = if (front) CameraCharacteristics.LENS_FACING_FRONT else CameraCharacteristics.LENS_FACING_BACK
            val id = cams.cameraIdList.firstOrNull { cams.getCameraCharacteristics(it).get(CameraCharacteristics.LENS_FACING) == want } ?: cams.cameraIdList.firstOrNull() ?: run { failed = true; return }
            val about = cams.getCameraCharacteristics(id)
            front = about.get(CameraCharacteristics.LENS_FACING) == CameraCharacteristics.LENS_FACING_FRONT
            turned = about.get(CameraCharacteristics.SENSOR_ORIENTATION) ?: 90
            hasLamp = about.get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true
            val map = about.get(CameraCharacteristics.SCALER_STREAM_CONFIGURATION_MAP) ?: run { failed = true; return }
            fun android.util.Size.shape() = width.toFloat() / height
            // 4:3, as a phone's camera sees: photos near 12 megapixels (kept at 2560 across anyway), and the sharpest view up to 1080 lines.
            val jpegs = map.getOutputSizes(ImageFormat.JPEG).toList()
            val shot = jpegs.filter { abs(it.shape() - 4f / 3) < 0.03f && it.width <= 4200 }.maxByOrNull { it.width } ?: jpegs.filter { it.width <= 4200 }.maxByOrNull { it.width * it.height } ?: jpegs.first()
            val views = map.getOutputSizes(SurfaceTexture::class.java)
            val size = views.filter { it.height <= 1080 && abs(it.shape() - shot.shape()) < 0.03f }.maxByOrNull { it.width } ?: views.minBy { abs(it.width - 1440) + abs(it.height - 1080) }
            look = size
            texture.setDefaultBufferSize(size.width, size.height)
            v.post { fit(v, size) }
            reader = ImageReader.newInstance(shot.width, shot.height, ImageFormat.JPEG, 3).also { r ->
                r.setOnImageAvailableListener({ q ->
                    val image = runCatching { q.acquireNextImage() }.getOrNull() ?: return@setOnImageAvailableListener
                    val bytes = runCatching { image.planes[0].buffer.let { b -> ByteArray(b.remaining()).also { b.get(it) } } }.getOrNull()
                    image.close()
                    waiting.poll()?.complete(bytes)
                }, hand)
            }
            surface = Surface(texture)
            cams.openCamera(id, object : CameraDevice.StateCallback() {
                override fun onOpened(d: CameraDevice) { if (closed) return d.close(); device = d; begin(d) }
                override fun onDisconnected(d: CameraDevice) { d.close(); device = null }
                override fun onError(d: CameraDevice, e: Int) { d.close(); device = null; failed = true }
            }, hand)
        } catch (e: Exception) { failed = true }
    }

    @Suppress("DEPRECATION")
    private fun begin(d: CameraDevice) {
        try {
            val eye = surface ?: return; val r = reader?.surface ?: return
            val b = d.createCaptureRequest(CameraDevice.TEMPLATE_PREVIEW).also { ask = it }
            b.addTarget(eye)
            b.set(CaptureRequest.CONTROL_AF_MODE, CaptureRequest.CONTROL_AF_MODE_CONTINUOUS_PICTURE)
            d.createCaptureSession(listOf(eye, r), object : CameraCaptureSession.StateCallback() {
                override fun onConfigured(s: CameraCaptureSession) {
                    if (closed) return
                    session = s
                    try { s.setRepeatingRequest(b.build(), null, hand) } catch (e: Exception) { failed = true }
                }
                override fun onConfigureFailed(s: CameraCaptureSession) { failed = true }
            }, hand)
        } catch (e: Exception) { failed = true }
    }

    fun light() {
        lamp = !lamp
        val on = lamp
        hand.post { ask?.let { b -> b.set(CaptureRequest.FLASH_MODE, if (on) CaptureRequest.FLASH_MODE_TORCH else CaptureRequest.FLASH_MODE_OFF); runCatching { session?.setRepeatingRequest(b.build(), null, hand) } } }
    }

    /** What is on the view this moment, small: a photo's place in the row before the photo itself is written. */
    fun glance(): ImageBitmap? = (ShotCamera.pretend ?: runCatching { view?.getBitmap(240, 320) }.getOrNull())?.asImageBitmap()

    /** A photo: a JPEG that says which way up it is. Null when the camera couldn't. */
    suspend fun shoot(): ByteArray? {
        ShotCamera.pretend?.let { p -> return java.io.ByteArrayOutputStream().also { p.compress(Bitmap.CompressFormat.JPEG, 92, it) }.toByteArray() }
        val answer = CompletableDeferred<ByteArray?>()
        hand.post {
            try {
                val d = device!!; val s = session!!; val r = reader!!
                val b = d.createCaptureRequest(CameraDevice.TEMPLATE_STILL_CAPTURE)
                b.addTarget(r.surface)
                b.set(CaptureRequest.CONTROL_AF_MODE, CaptureRequest.CONTROL_AF_MODE_CONTINUOUS_PICTURE)
                b.set(CaptureRequest.JPEG_QUALITY, 92.toByte())
                b.set(CaptureRequest.JPEG_ORIENTATION, (turned + (if (front) screenTurn() else -screenTurn()) + 360) % 360)
                if (lamp) b.set(CaptureRequest.FLASH_MODE, CaptureRequest.FLASH_MODE_TORCH)
                waiting += answer
                s.capture(b.build(), object : CameraCaptureSession.CaptureCallback() {
                    override fun onCaptureFailed(c: CameraCaptureSession, q: CaptureRequest, f: android.hardware.camera2.CaptureFailure) { waiting.remove(answer); answer.complete(null) }
                }, hand)
            } catch (e: Exception) { waiting.remove(answer); answer.complete(null) }
        }
        return kotlinx.coroutines.withTimeoutOrNull(6000) { answer.await() }.also { if (it == null) waiting.remove(answer) }
    }

    @Suppress("DEPRECATION")
    private fun screenTurn(): Int = when (context.getSystemService(android.view.WindowManager::class.java).defaultDisplay.rotation) { Surface.ROTATION_90 -> 90; Surface.ROTATION_180 -> 180; Surface.ROTATION_270 -> 270; else -> 0 }

    /** The picture covering the view, upright, its shape kept (QrScanner.kt's Lens does the same). */
    private fun fit(v: TextureView, size: android.util.Size) {
        val vw = v.width.toFloat(); val vh = v.height.toFloat()
        if (vw <= 0f || vh <= 0f) return
        val screen = screenTurn()
        val m = android.graphics.Matrix()
        val pw = if (turned % 180 == 90) size.height.toFloat() else size.width.toFloat()
        val ph = if (turned % 180 == 90) size.width.toFloat() else size.height.toFloat()
        val k = if (screen % 180 == 90) max(vw / ph, vh / pw) else max(vw / pw, vh / ph)
        m.setScale(pw * k / vw, ph * k / vh, vw / 2, vh / 2)
        if (screen != 0) m.postRotate(-screen.toFloat(), vw / 2, vh / 2)
        v.setTransform(m)
    }

    private fun shut() {
        runCatching { session?.close() }; runCatching { device?.close() }; runCatching { reader?.close() }; runCatching { surface?.release() }
        session = null; device = null; reader = null; surface = null
        while (true) (waiting.poll() ?: break).complete(null)
    }
    fun close() { closed = true; hand.post { shut(); thread.quitSafely() } }
}

/** A lens for as long as this is on screen, asking for the camera first; null while it isn't allowed (`refused` once it is said no to). */
@Composable
internal fun rememberLens(front: Boolean): Pair<ShotLens?, Boolean> {
    val context = LocalContext.current
    var allowed by remember { mutableStateOf(ShotCamera.pretend != null || ContextCompat.checkSelfPermission(context, android.Manifest.permission.CAMERA) == android.content.pm.PackageManager.PERMISSION_GRANTED) }
    var refused by remember { mutableStateOf(false) }
    val ask = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { ok -> allowed = ok; refused = !ok }
    LaunchedEffect(Unit) { if (!allowed) ask.launch(android.Manifest.permission.CAMERA) }
    // Allowed since, in the phone's own settings: it opens on the way back.
    val here by app.parley.android.data.Front.on.collectAsStateWithLifecycle()
    LaunchedEffect(here) { if (here && refused && ContextCompat.checkSelfPermission(context, android.Manifest.permission.CAMERA) == android.content.pm.PackageManager.PERMISSION_GRANTED) { allowed = true; refused = false } }
    val lens = remember(allowed) { if (allowed) ShotLens(context, front) else null }
    DisposableEffect(lens) { onDispose { lens?.close() } }
    return lens to (refused || lens?.failed == true)
}

/** What the lens sees, filling the box. */
@Composable
internal fun LensView(lens: ShotLens?, modifier: Modifier) {
    val fake = ShotCamera.pretend
    if (fake != null) Image(fake.asImageBitmap(), null, modifier.graphicsLayer { scaleX = if (lens?.front == true) -1f else 1f }, contentScale = ContentScale.Crop)
    else if (lens != null) {
        val shown by animateFloatAsState(if (lens.live) 1f else 0f, tween(320), label = "camera")
        AndroidView({ TextureView(it).also { v -> lens.start(v) } }, modifier.graphicsLayer { alpha = shown })
    }
}

private class Take(val taken: Long, val picture: ImageBitmap?) { var file by mutableStateOf<File?>(null); val pop = Animatable(0f) }

/** When a photo taken here was taken, from its file's name. */
internal fun takenHere(uri: Uri): Long? = if (uri.scheme == "file") Regex("take-(\\d+)").find(uri.lastPathSegment.orEmpty())?.groupValues?.get(1)?.toLongOrNull() else null

/**
 * The camera in Add photos: it stays open, so one photo or many are taken one after another, each dropping into the row with when it
 * was taken (the album's ruler stands on that), and all of them go to the drawer together. In a window of its own: the phone's photo
 * grid in the drawer under it is drawn over everything in the app's.
 */
@Composable
internal fun PlanCamera(room: Int, onClose: () -> Unit, onDone: (List<Uri>) -> Unit) {
    androidx.compose.ui.window.Dialog(onClose, androidx.compose.ui.window.DialogProperties(usePlatformDefaultWidth = false, decorFitsSystemWindows = false)) {
        // Its own window: it asks for the screen's fastest too.
        val own = (androidx.compose.ui.platform.LocalView.current.parent as? androidx.compose.ui.window.DialogWindowProvider)?.window
        LaunchedEffect(own) { own?.let { app.parley.android.ui.theme.FastScreen.ask(it, !app.parley.android.ui.theme.PowerSave.on) } }
        CompositionLocalProvider(LocalPalette provides Dark) { CameraPage(room, onClose, onDone) }
    }
}

@Composable
private fun CameraPage(room: Int, onClose: () -> Unit, onDone: (List<Uri>) -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val feel = LocalHapticFeedback.current
    val (lens, refused) = rememberLens(front = false)
    val takes = remember { mutableStateListOf<Take>() }
    val row = rememberLazyListState()
    val blink = remember { Animatable(0f) }
    var turns by remember { mutableIntStateOf(0) }
    val turn by animateFloatAsState(turns * 180f, spring(0.7f, 300f), label = "turn")
    val drop: () -> Unit = { takes.forEach { it.file?.delete() }; onClose() }
    BackHandler(onBack = drop)
    val ready = lens != null && !refused && (lens.live || ShotCamera.pretend != null)
    val shoot: () -> Unit = {
        val l = lens
        if (ready && l != null && takes.size < room) {
            feel.performHapticFeedback(HapticFeedbackType.LongPress)
            val take = Take(System.currentTimeMillis().let { now -> maxOf(now, (takes.lastOrNull()?.taken ?: 0) + 1) }, l.glance())
            takes += take
            scope.launch { blink.snapTo(0.8f); blink.animateTo(0f, tween(420)) }
            scope.launch { take.pop.animateTo(1f, spring(0.68f, 260f)) }
            scope.launch { row.animateScrollToItem(takes.size - 1) }
            scope.launch {
                val bytes = l.shoot()
                val file = if (bytes == null) null else withContext(Dispatchers.IO) { runCatching { File(context.cacheDir, "takes").apply { mkdirs() }.let { File(it, "take-${take.taken}.jpg") }.apply { writeBytes(bytes) } }.getOrNull() }
                if (file == null) takes.remove(take) else if (take in takes) take.file = file else file.delete()
            }
        }
    }
    Column(Modifier.fillMaxSize().background(Color.Black).padding(top = app.parley.android.ui.components.pageTop() + 10.dp, bottom = app.parley.android.ui.components.pageFoot() + 18.dp).testTag("plan-camera"), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.weight(1f).widthIn(max = 620.dp).fillMaxWidth().clip(RoundedCornerShape(34.dp)).background(Color.White.copy(alpha = 0.06f))) {
            LensView(lens, Modifier.fillMaxSize())
            if (refused) Txt(t("media.permission.cameraBlocked"), P.type.body.copy(fontSize = 16.sp), color = Color.White.copy(alpha = 0.8f), align = TextAlign.Center, modifier = Modifier.align(Alignment.Center).padding(horizontal = 40.dp))
            Box(Modifier.fillMaxSize().drawBehind { if (blink.value > 0f) drawRect(Color.White, alpha = blink.value) })
            Row(Modifier.fillMaxWidth().padding(14.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                CircleButton(Lucide.x, t("common.close"), onClick = drop)
                if (lens?.hasLamp == true) CircleButton(Lucide.zap, t(if (lens.lamp) "settings.qr.torchOff" else "settings.qr.torchOn"), dark = lens.lamp) { lens.light() }
            }
            // What has been taken, the last at the end.
            if (takes.isNotEmpty()) LazyRow(
                Modifier.align(Alignment.BottomCenter).fillMaxWidth().background(Brush.verticalGradient(listOf(Color.Transparent, Color.Black.copy(alpha = 0.4f)))).padding(top = 40.dp),
                row, contentPadding = PaddingValues(start = 14.dp, end = 14.dp, bottom = 14.dp), horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                items(takes, key = { it.taken }) { x ->
                    Box(
                        Modifier.animateItem().size(58.dp, 76.dp).graphicsLayer { val k = x.pop.value; val s = 2.1f - 1.1f * k; scaleX = s; scaleY = s; translationY = (1f - k) * 66.dp.toPx(); alpha = k.coerceIn(0f, 1f) }
                            .clip(RoundedCornerShape(14.dp)).background(Color.White.copy(alpha = 0.14f)).border(1.5.dp, Color.White.copy(alpha = 0.85f), RoundedCornerShape(14.dp))
                            .semantics { contentDescription = Fmt.clock(x.taken) + ", " + t("calls.remove.remove") }.press(scaleTo = 0.92f) { takes.remove(x); x.file?.delete() },
                    ) {
                        x.picture?.let { Image(it, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }
                        Box(Modifier.align(Alignment.TopEnd).padding(4.dp).size(20.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.6f)), contentAlignment = Alignment.Center) { Icon(Lucide.x, Color.White, size = 11.dp, stroke = 3f) }
                    }
                }
            }
        }
        Box(Modifier.widthIn(max = 460.dp).fillMaxWidth().padding(start = 28.dp, end = 28.dp, top = 20.dp)) {
            Box(Modifier.align(Alignment.CenterStart).graphicsLayer { rotationZ = turn }) { CircleButton(Lucide.switchCamera, t("calls.control.flip"), enabled = ready) { feel.performHapticFeedback(HapticFeedbackType.LongPress); turns++; lens?.turn() } }
            Shutter(t("media.attach.camera"), ready && takes.size < room, Modifier.align(Alignment.Center), Color.White, onShoot = shoot)
            val done = takes.isNotEmpty() && takes.all { it.file != null }
            androidx.compose.animation.AnimatedVisibility(takes.isNotEmpty(), Modifier.align(Alignment.CenterEnd), enter = fadeIn() + scaleIn(spring(0.62f, 380f), 0.6f), exit = fadeOut() + scaleOut(targetScale = 0.6f)) {
                Row(
                    Modifier.height(48.dp).clip(CircleShape).background(Color.White).press(enabled = done, scaleTo = 0.94f) { onDone(takes.mapNotNull { it.file?.let(Uri::fromFile) }) }
                        .padding(horizontal = 16.dp).semantics { contentDescription = t("common.done") }.testTag("plan-camera-done"),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Icon(Lucide.check, Color.Black, size = 19.dp, stroke = 2.6f)
                    RollingText(Fmt.number(takes.size), P.type.body.copy(fontSize = 17.sp), Color.Black, FontWeight.SemiBold)
                }
            }
        }
    }
}

/** The round key that takes the photo: its middle gives as it is pressed. */
@Composable
internal fun Shutter(label: String, enabled: Boolean, modifier: Modifier, ink: Color, size: androidx.compose.ui.unit.Dp = 78.dp, busy: Boolean = false, onShoot: () -> Unit) {
    val on by animateFloatAsState(if (enabled || busy) 1f else 0.35f, label = "shutter")
    Box(modifier.size(size).graphicsLayer { alpha = on }.border(4.dp, ink, CircleShape).semantics { contentDescription = label }.press(enabled = enabled, scaleTo = 0.93f, onClick = onShoot), contentAlignment = Alignment.Center) {
        Box(Modifier.size(size - 16.dp).clip(CircleShape).background(ink))
    }
}
