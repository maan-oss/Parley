package app.parley.android.ui.thread

import androidx.compose.ui.draw.drawBehind
import app.parley.android.ui.updates.glassDark
import app.parley.android.ui.components.glassSource
import app.parley.android.ui.components.liquidGlass
import androidx.compose.ui.graphics.luminance
import androidx.compose.foundation.layout.height
import app.parley.android.ui.components.fieldGlass
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.clearGlass
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.rememberScrollState
import app.parley.android.ui.components.hinted
import app.parley.android.data.t
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.offset
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.boundsInWindow
import app.parley.android.ui.remembered
import androidx.compose.foundation.border
import app.parley.android.data.code
import androidx.compose.runtime.DisposableEffect
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.sp
import android.graphics.Bitmap
import android.net.Uri
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.dp
import androidx.compose.ui.composed
import app.parley.android.ParleyApp
import app.parley.android.data.Photos
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlin.math.abs

/**
 * Where each photo on screen is (a bubble in a chat, a tile on a chat's media page), so the viewer grows out of the one tapped
 * and goes back into it. A place is forgotten as soon as what drew it leaves the screen, so the viewer never flies in from where
 * a photo used to be.
 */
object ViewerFrom {
    val rects = HashMap<String, androidx.compose.ui.geometry.Rect>()
    val corners = HashMap<String, androidx.compose.ui.unit.Dp>()
    /** The one open in the viewer: its own place stands empty meanwhile, so there is only ever one of it. */
    var out by mutableStateOf<String?>(null)
}

/** How round a photo's corners are once it is open between the bars. */
internal val VIEW_CORNER = 20.dp

/**
 * A photo on its way between its place on the page and the viewer: one picture, its frame, its crop and its corners worked out as
 * it is drawn, so nothing is laid out again on the way. [k]: 0 at its place, 1 open.
 */
@Composable
internal fun FlyingPhoto(b: Bitmap, from: () -> androidx.compose.ui.geometry.Rect, to: () -> androidx.compose.ui.geometry.Rect, fromCorner: Float, toCorner: () -> Float, k: () -> Float) {
    val img = b.remembered()
    val path = remember { androidx.compose.ui.graphics.Path() }
    androidx.compose.foundation.Canvas(Modifier.fillMaxSize()) {
        val p = k()
        val a = from(); val z = to()
        val l = androidx.compose.ui.util.lerp(a.left, z.left, p); val t = androidx.compose.ui.util.lerp(a.top, z.top, p)
        val w = androidx.compose.ui.util.lerp(a.width, z.width, p).coerceAtLeast(1f); val h = androidx.compose.ui.util.lerp(a.height, z.height, p).coerceAtLeast(1f)
        val r = androidx.compose.ui.util.lerp(fromCorner, toCorner(), p.coerceIn(0f, 1f)).coerceAtLeast(0f)
        path.rewind()
        path.addRoundRect(androidx.compose.ui.geometry.RoundRect(l, t, l + w, t + h, androidx.compose.ui.geometry.CornerRadius(r)))
        val s = maxOf(w / img.width, h / img.height)
        val sw = (w / s).coerceAtMost(img.width.toFloat()); val sh = (h / s).coerceAtMost(img.height.toFloat())
        drawContext.canvas.save()
        drawContext.canvas.clipPath(path)
        drawContext.canvas.translate(l, t)
        drawImage(
            img, androidx.compose.ui.unit.IntOffset(((img.width - sw) / 2f).toInt(), ((img.height - sh) / 2f).toInt()), androidx.compose.ui.unit.IntSize(sw.toInt().coerceAtLeast(1), sh.toInt().coerceAtLeast(1)),
            androidx.compose.ui.unit.IntOffset.Zero, androidx.compose.ui.unit.IntSize(w.toInt() + 1, h.toInt() + 1), filterQuality = androidx.compose.ui.graphics.FilterQuality.Medium,
        )
        drawContext.canvas.restore()
    }
}

/** Where a photo of this shape stands in the viewer: between the bars by [shown], or in the whole window without them. */
internal fun fitted(b: Bitmap?, w: Float, h: Float, top: Float, foot: Float, shown: Float): androidx.compose.ui.geometry.Rect {
    val y = top * shown
    val tall = (h - y - foot * shown).coerceAtLeast(1f)
    if (b == null) return androidx.compose.ui.geometry.Rect(0f, y, w, y + tall)
    val k = minOf(w / b.width, tall / b.height)
    val fw = b.width * k; val fh = b.height * k
    return androidx.compose.ui.geometry.Rect((w - fw) / 2f, y + (tall - fh) / 2f, (w + fw) / 2f, y + (tall + fh) / 2f)
}

/** Marks this as where [src] is shown, with its corners' radius, for the viewer (ViewerFrom). */
fun Modifier.viewerSource(src: String, corner: androidx.compose.ui.unit.Dp): Modifier = this.then(
    Modifier.composed {
        val mine = remember { mutableStateOf<androidx.compose.ui.geometry.Rect?>(null) }
        androidx.compose.runtime.DisposableEffect(src) {
            onDispose { if (ViewerFrom.rects[src] == mine.value) { ViewerFrom.rects.remove(src); ViewerFrom.corners.remove(src) } }
        }
        Modifier.onGloballyPositioned {
            if (it.isAttached) {
                // All of it, not only what of it shows: a photo half under the header isn't squeezed into the half that is seen.
                val r = androidx.compose.ui.geometry.Rect(it.positionInWindow(), androidx.compose.ui.geometry.Size(it.size.width.toFloat(), it.size.height.toFloat()))
                mine.value = r
                ViewerFrom.rects[src] = r
                ViewerFrom.corners[src] = corner
            }
        }.graphicsLayer { alpha = if (src.isNotEmpty() && ViewerFrom.out == src) 0f else 1f }
    },
)

/** Who sent the photo being looked at, and when: shown along the viewer's top. */
class ViewerWho(val name: String, val hue: Int, val photo: String, val at: Long)

/** What kind of picture these bytes are, for the file a save or a share makes. */
private fun pictureType(b: ByteArray): Pair<String, String> = when {
    b.size > 3 && b[0] == 0x89.toByte() && b[1] == 'P'.code.toByte() -> "image/png" to "png"
    b.size > 11 && b[0] == 'R'.code.toByte() && b[8] == 'W'.code.toByte() && b[9] == 'E'.code.toByte() -> "image/webp" to "webp"
    b.size > 3 && b[0] == 'G'.code.toByte() && b[1] == 'I'.code.toByte() -> "image/gif" to "gif"
    else -> "image/jpeg" to "jpg"
}

/** Save photo (WhatsApp's Save): the photo as it was sent, into the phone's Pictures/Parley, where the gallery finds it. */
internal suspend fun savePhoto(context: android.content.Context, src: String): Boolean =
    kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { ParleyApp.instance.repo.engine.media(src) }.getOrNull() }?.let { savePicture(context, it) } ?: false

/** A picture's bytes into the phone's Pictures/Parley, dated `at` when that is known. */
internal suspend fun savePicture(context: android.content.Context, bytes: ByteArray, at: Long = 0): Boolean = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
    runCatching {
        val (mime, ext) = pictureType(bytes)
        val name = "Parley_" + java.text.SimpleDateFormat("yyyyMMdd_HHmmss", java.util.Locale.ROOT).format(java.util.Date()) + "." + ext
        val values = android.content.ContentValues().apply {
            put(android.provider.MediaStore.Images.Media.DISPLAY_NAME, name)
            put(android.provider.MediaStore.Images.Media.MIME_TYPE, mime)
            if (at > 0) put(android.provider.MediaStore.Images.Media.DATE_TAKEN, at)
            if (android.os.Build.VERSION.SDK_INT >= 29) {
                put(android.provider.MediaStore.Images.Media.RELATIVE_PATH, android.os.Environment.DIRECTORY_PICTURES + "/Parley")
                put(android.provider.MediaStore.Images.Media.IS_PENDING, 1)
            }
        }
        val resolver = context.contentResolver
        val uri = resolver.insert(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI, values) ?: return@runCatching false
        resolver.openOutputStream(uri)?.use { it.write(bytes) } ?: return@runCatching false
        if (android.os.Build.VERSION.SDK_INT >= 29) resolver.update(uri, android.content.ContentValues().apply { put(android.provider.MediaStore.Images.Media.IS_PENDING, 0) }, null, null)
        true
    }.getOrDefault(false)
}

/** Save, for a video of an album: into the phone's Movies/Parley. */
internal suspend fun saveClip(context: android.content.Context, src: String): Boolean {
    val file = clipFile(context, src) ?: return false
    return kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
        runCatching {
            val values = android.content.ContentValues().apply {
                put(android.provider.MediaStore.Video.Media.DISPLAY_NAME, "Parley_" + java.text.SimpleDateFormat("yyyyMMdd_HHmmss", java.util.Locale.ROOT).format(java.util.Date()) + ".mp4")
                put(android.provider.MediaStore.Video.Media.MIME_TYPE, "video/mp4")
                if (android.os.Build.VERSION.SDK_INT >= 29) {
                    put(android.provider.MediaStore.Video.Media.RELATIVE_PATH, android.os.Environment.DIRECTORY_MOVIES + "/Parley")
                    put(android.provider.MediaStore.Video.Media.IS_PENDING, 1)
                }
            }
            val resolver = context.contentResolver
            val uri = resolver.insert(android.provider.MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values) ?: return@runCatching false
            resolver.openOutputStream(uri)?.use { out -> file.inputStream().use { it.copyTo(out) } } ?: return@runCatching false
            if (android.os.Build.VERSION.SDK_INT >= 29) resolver.update(uri, android.content.ContentValues().apply { put(android.provider.MediaStore.Video.Media.IS_PENDING, 0) }, null, null)
            true
        }.getOrDefault(false)
    }
}

/** Share, for a video of an album. */
internal suspend fun shareClip(context: android.content.Context, src: String) {
    val from = clipFile(context, src) ?: return app.parley.android.ui.components.Toasts.show(app.parley.android.data.t("media.viewer.saveFailed"))
    val file = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
        val dir = java.io.File(context.cacheDir, "docs/share").apply { mkdirs(); listFiles()?.forEach { it.delete() } }
        from.copyTo(java.io.File(dir, "Parley video.mp4"), overwrite = true)
    }
    val uri = androidx.core.content.FileProvider.getUriForFile(context, context.packageName + ".files", file)
    val send = android.content.Intent(android.content.Intent.ACTION_SEND).setType("video/mp4").putExtra(android.content.Intent.EXTRA_STREAM, uri).addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
    runCatching { context.startActivity(android.content.Intent.createChooser(send, null).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
}

/** Share: the photo as it was sent, to another app, through the phone's share sheet. */
internal suspend fun sharePhoto(context: android.content.Context, src: String) {
    val file = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
        runCatching {
            val bytes = ParleyApp.instance.repo.engine.media(src)
            val dir = java.io.File(context.cacheDir, "docs/share").apply { mkdirs(); listFiles()?.forEach { it.delete() } }
            java.io.File(dir, "Parley photo." + pictureType(bytes).second).apply { writeBytes(bytes) }
        }.getOrNull()
    } ?: return app.parley.android.ui.components.Toasts.show(app.parley.android.data.t("media.viewer.saveFailed"))
    val uri = androidx.core.content.FileProvider.getUriForFile(context, context.packageName + ".files", file)
    val send = android.content.Intent(android.content.Intent.ACTION_SEND).setType(pictureType(file.readBytes()).first).putExtra(android.content.Intent.EXTRA_STREAM, uri).addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
    runCatching { context.startActivity(android.content.Intent.createChooser(send, null).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
}

/** Block screenshots (Privacy) as last set: a view once photo leaves the window secure when it closes if this is on. */
object ScreenSecurity { @Volatile var on = false }

/** Something over the whole screen: no touch on it, wherever it lands, reaches what is behind; and whatever was being typed there is let go. */
@Composable
internal fun Modifier.takesTouches(): Modifier {
    val focus = androidx.compose.ui.platform.LocalFocusManager.current
    LaunchedEffect(Unit) { focus.clearFocus() }
    return pointerInput(Unit) { awaitPointerEventScope { while (true) awaitPointerEvent() } }
}

/**
 * A photo full screen. It grows out of where it was in the chat, its corners staying round, and goes back into it when put away.
 * Pinch or double-tap to zoom, drag down to put it away, a tap to hide or show the top.
 */
@Composable
fun PhotoViewer(src: String, who: ViewerWho? = null, acts: ViewerActs = ViewerActs(), onClose: () -> Unit) {
    val repo = ParleyApp.instance.repo
    var bmp by remember(src) { mutableStateOf<Bitmap?>(repo.cachedPicture(src)) }
    // The copy kept from the page is small (an avatar's, a tile's): it opens at once with that, and the whole picture takes its place.
    var lost by remember(src) { mutableStateOf(false) }
    LaunchedEffect(src) {
        app.parley.android.data.DeviceMedia.opened(ParleyApp.instance, src)
        val whole = wholePicture(src)
        if (whole != null) bmp = whole else if (bmp == null) { lost = true; app.parley.android.ui.components.Toasts.show(t("errors.network")) }
    }
    var scale by remember { mutableFloatStateOf(1f) }
    var offset by remember { mutableStateOf(Offset.Zero) }
    val drop = remember { Animatable(0f) }
    val grow = remember { Animatable(0f) }
    var chrome by remember { mutableStateOf(true) }
    var leaving by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    val from = remember(src) { ViewerFrom.rects[src] }
    val fromCorner = remember(src) { ViewerFrom.corners[src] ?: 15.dp }
    // On its way in or out, the picture is one drawing (FlyingPhoto); the one to pinch and drag stands in its place once it is there.
    var flying by remember { mutableStateOf(!still) }
    DisposableEffect(src) { onDispose { if (ViewerFrom.out == src) ViewerFrom.out = null } }
    LaunchedEffect(Unit) {
        if (still) grow.snapTo(1f) else {
            // Read from its file first where it isn't kept, so it is the photo that grows and never a blank that fills in.
            kotlinx.coroutines.withTimeoutOrNull(700) { while (bmp == null) kotlinx.coroutines.delay(16) }
            androidx.compose.runtime.withFrameNanos { }
            ViewerFrom.out = src
            grow.animateTo(1f, spring(dampingRatio = 0.9f, stiffness = 330f))
            flying = false
        }
    }
    val close: () -> Unit = {
        if (!leaving) {
            leaving = true
            scope.launch {
                if (still) onClose() else {
                    // From where it was let go: dragged or zoomed, it goes home from there.
                    flying = true
                    ViewerFrom.out = src
                    kotlinx.coroutines.coroutineScope {
                        launch { grow.animateTo(0f, spring(dampingRatio = 1f, stiffness = 420f)) }
                    }
                    onClose()
                }
            }
        }
    }
    androidx.activity.compose.BackHandler(onBack = close)
    val fade = { (1f - abs(drop.value) / 900f).coerceIn(0f, 1f) * grow.value.coerceIn(0f, 1f) }
    val density = androidx.compose.ui.platform.LocalDensity.current
    val c = P.colors
    val chromeShown by androidx.compose.animation.core.animateFloatAsState(if (chrome) 1f else 0f, androidx.compose.animation.core.tween(240), label = "chrome")
    val barsShown by androidx.compose.animation.core.animateFloatAsState(if (chrome && !leaving) 1f else 0f, androidx.compose.animation.core.tween(180), label = "bars")
    // The page's own ground behind it with the bars up; the photo alone is on black.
    val ground = androidx.compose.ui.graphics.lerp(Color.Black, if (c.dark) Color.Black else c.background, chromeShown)
    app.parley.android.ui.components.BarMarks(!c.dark && chrome)
    val (roomTop, roomFoot) = viewerRoom(false)
    androidx.compose.foundation.layout.BoxWithConstraints(Modifier.fillMaxSize().takesTouches().drawBehind { drawRect(ground.copy(alpha = fade())) }) {
        val w = constraints.maxWidth.toFloat()
        val h = constraints.maxHeight.toFloat()
        var here by remember { mutableStateOf(Offset.Zero) }
        val b = bmp
        // Where the photo stands when open: between the bars, or in the whole window once they are put away.
        val fit = remember(b, w, h, chromeShown, roomTop, roomFoot) { fitted(b, w, h, roomTop, roomFoot, chromeShown) }
        // Out of the photo tapped; where that isn't on screen (a photo opened from a search, say), out of the middle.
        val seen = from?.translate(-here.x, -here.y)?.takeIf { it.width > 4f && it.height > 4f && it.overlaps(androidx.compose.ui.geometry.Rect(0f, 0f, w, h)) }
        val start = seen ?: androidx.compose.ui.geometry.Rect(fit.center.x - fit.width * 0.42f, fit.center.y - fit.height * 0.42f, fit.center.x + fit.width * 0.42f, fit.center.y + fit.height * 0.42f)
        Box(Modifier.fillMaxSize().onGloballyPositioned { here = it.positionInWindow() })
        // The photo, seen through the glass of the keys over it.
        val behind = app.parley.android.ui.components.rememberGlassSource(ground)
        Box(Modifier.fillMaxSize().glassSource(behind)) { if (b != null) {
            val restCorner = with(density) { VIEW_CORNER.toPx() } * chromeShown
            if (flying) FlyingPhoto(
                b, { start }, {
                    val m = fit.center + offset + Offset(0f, drop.value)
                    androidx.compose.ui.geometry.Rect(m.x - fit.width * scale / 2f, m.y - fit.height * scale / 2f, m.x + fit.width * scale / 2f, m.y + fit.height * scale / 2f)
                }, with(density) { (if (seen != null) fromCorner else 24.dp).toPx() }, { restCorner }, { grow.value },
            )
            Image(
                b.remembered(),
                null,
                contentScale = ContentScale.Crop,
                modifier = Modifier
                    .offset { androidx.compose.ui.unit.IntOffset(fit.left.toInt(), fit.top.toInt()) }
                    .size(with(density) { fit.width.coerceAtLeast(1f).toDp() }, with(density) { fit.height.coerceAtLeast(1f).toDp() })
                    .graphicsLayer {
                        alpha = if (flying) 0f else 1f
                        scaleX = scale
                        scaleY = scale
                        translationX = offset.x
                        translationY = offset.y + drop.value
                        shape = RoundedCornerShape(restCorner)
                        clip = true
                    },
            )
            // Tapped, pinched and pulled anywhere on the screen, not only on the picture itself: a wide one is a thin strip to aim at.
            Box(
                Modifier.fillMaxSize()
                    .pointerInput(src) {
                        detectTapGestures(
                            onTap = { chrome = !chrome },
                            onDoubleTap = {
                                if (scale > 1f) {
                                    scale = 1f
                                    offset = Offset.Zero
                                } else scale = 2.5f
                            },
                        )
                    }
                    .pointerInput(src) {
                        detectTransformGestures { _, pan, zoom, _ ->
                            scale = (scale * zoom).coerceIn(1f, 6f)
                            offset = if (scale > 1f) offset + pan else Offset.Zero
                        }
                    }
                    .pointerInput(src) {
                        detectVerticalDragGestures(
                            onDragEnd = {
                                scope.launch {
                                    if (abs(drop.value) > 180f) close() else drop.animateTo(0f, spring(dampingRatio = 0.75f, stiffness = 500f))
                                }
                            },
                        ) { change, dy ->
                            if (scale <= 1f) {
                                change.consume()
                                scope.launch { drop.snapTo(drop.value + dy) }
                            }
                        }
                    },
            )
        } else Box(Modifier.fillMaxSize().pointerInput(Unit) { detectTapGestures(onTap = { chrome = !chrome }) }, contentAlignment = Alignment.Center) {
            val ink = if (c.dark || !chrome) Color.White else c.foreground
            if (lost) Icon(Lucide.image, ink.copy(alpha = 0.55f), size = 34.dp) else Spinner(ink)
        } }
        val bars = Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = fade() * barsShown }
        if (barsShown > 0f) app.parley.android.ui.components.GlassOver(behind) {
            ViewerTop(who, acts.more, bars, close)
            Box(Modifier.align(Alignment.BottomCenter)) { ViewerFoot(acts, src.takeIf { b != null }, bars) }
        }
    }
}

/** A photo picked to send: opened in the photo editor (crop, turn, draw, write, view once), then sent. */
@Composable
fun PhotoSend(uri: Uri, chatId: String, replyTo: String?, onDone: () -> Unit) {
    val repo = ParleyApp.instance.repo
    PhotoEditor(
        uri,
        allowViewOnce = true,
        sendLabel = app.parley.android.data.t("media.editor.send"),
        maxCaption = 1000,
        allowOriginal = true,
        keepOriginal = repo.settings.value.optBoolean("fullQualityPhotos", false),
        initialHd = repo.settings.value.optString("mediaQuality", "standard") == "hd",
        onCancel = onDone,
    ) { e ->
        SendFlight.armSource(chatId)
        repo.sendEditedPhoto(chatId, e.photo, e.caption, replyTo, e.viewOnce)
        onDone()
    }
}

/**
 * The caption box of a photo or video about to go, with the view once switch at its end (a "1" in a circle, as WhatsApp has it).
 * With view once on there is no caption: nothing of the file shows before it is opened.
 */
@Composable
fun OnceCaption(caption: String, onCaption: (String) -> Unit, once: Boolean, onToggle: () -> Unit, modifier: Modifier = Modifier) {
    Row(modifier.heightIn(min = 48.dp).glassDark(RoundedCornerShape(24.dp)).padding(start = 18.dp, end = 8.dp, top = 7.dp, bottom = 7.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.weight(1f).padding(vertical = 6.dp)) {
            if (once) Txt(t("media.editor.noCaption"), P.type.body, color = Color.White.copy(alpha = 0.6f), maxLines = 1)
            else {
                val hint = app.parley.android.ui.components.rememberHint()
                if (caption.isEmpty()) hint.Show { Txt(t("thread.tray.caption"), P.type.body, color = Color.White.copy(alpha = 0.6f)) }
                BasicTextField(
                    caption,
                    onCaption,
                    textStyle = P.type.body.copy(color = Color.White),
                    cursorBrush = SolidColor(Color.White),
                    maxLines = 4,
                    keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
                    modifier = Modifier.hinted(hint).fillMaxWidth(),
                )
            }
        }
        Spacer(Modifier.width(8.dp))
        Box(
            Modifier
                .size(36.dp)
                .then(if (once) Modifier.brightMetal(CircleShape) else Modifier.clip(CircleShape))
                .semantics { contentDescription = if (once) t("media.editor.viewOnceOn") else t("media.viewOnce.title"); role = androidx.compose.ui.semantics.Role.Switch }
                .press(haptic = true, onClick = onToggle),
            contentAlignment = Alignment.Center,
        ) { Icon(app.parley.android.ui.icons.Glyphs.viewOnce, if (once) Color(0xFF1F1D1A) else Color.White.copy(alpha = 0.75f), size = 20.dp, stroke = if (once) 2.1f else 1.8f) }
    }
}

/** The "1" that marks view once. */
@Composable
fun OnceMark(color: Color, size: androidx.compose.ui.unit.TextUnit) {
    Txt("1", P.type.headline.copy(fontSize = size, lineHeight = size), color = color, weight = androidx.compose.ui.text.font.FontWeight.Bold)
}

/**
 * A view once photo or video, opened its one time: fetched and opened in memory (a video goes through a file that is deleted on
 * close), with screenshots and screen recording blocked while it shows.
 */
@Composable
fun OnceViewer(messageId: String, kind: String, onClose: () -> Unit) {
    val video = kind == "video" || kind == "note" || kind == "voice"
    var words by remember { mutableStateOf<String?>(null) }
    val context = LocalContext.current
    val repo = ParleyApp.instance.repo
    var bmp by remember { mutableStateOf<Bitmap?>(null) }
    var file by remember { mutableStateOf<java.io.File?>(null) }
    DisposableEffect(Unit) {
        val window = (context as? android.app.Activity)?.window
        window?.addFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE)
        onDispose {
            if (!ScreenSecurity.on) window?.clearFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE)
            file?.delete()
        }
    }
    LaunchedEffect(messageId) {
        val bytes = try { repo.engine.openViewOnce(messageId) } catch (e: uniffi.parley_core.EngineException) {
            app.parley.android.ui.components.Toasts.show(if (e.code() == "media.viewOnceOpened") t("errors.media.viewOnceOpened") else t("thread.native.docFailed"))
            onClose()
            return@LaunchedEffect
        }
        if (kind == "text") {
            words = String(bytes)
        } else if (video) {
            file = withContext(Dispatchers.IO) {
                java.io.File(context.cacheDir, "once").apply { mkdirs() }.let { dir -> java.io.File(dir, "$messageId.mp4").apply { writeBytes(bytes) } }
            }
        } else {
            bmp = withContext(Dispatchers.Default) {
                val o = android.graphics.BitmapFactory.Options().apply { inJustDecodeBounds = true }
                android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size, o)
                var sample = 1
                while (maxOf(o.outWidth, o.outHeight) / sample > 4096) sample *= 2
                android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size, android.graphics.BitmapFactory.Options().apply { inSampleSize = sample })
            }
        }
    }
    Box(Modifier.fillMaxSize().background(Color.Black).pointerInput(Unit) { detectTapGestures { } }) {
        val f = file
        when {
            bmp != null -> Image(bmp!!.remembered(), null, contentScale = ContentScale.Fit, modifier = Modifier.fillMaxSize())
            f != null && (kind == "voice" || kind == "note") -> OnceSaid(messageId, f, kind == "note", onClose)
            f != null -> OncePlayer(f)
            // View once words (messages.tsx ViewOnceWords): large, in the middle; they can't be selected or copied.
            words != null -> Box(Modifier.fillMaxSize().padding(horizontal = 32.dp, vertical = 96.dp).verticalScroll(rememberScrollState()), contentAlignment = Alignment.Center) {
                Txt(words!!, P.type.headline.copy(fontSize = 24.sp, lineHeight = 32.sp), color = Color.White, weight = androidx.compose.ui.text.font.FontWeight.SemiBold, align = androidx.compose.ui.text.style.TextAlign.Center)
            }
            else -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Spinner(Color.White) }
        }
        Row(Modifier.statusBarsPadding().padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(44.dp).glassDark(CircleShape).press(onClick = onClose).semantics { contentDescription = t("common.close") }, contentAlignment = Alignment.Center) {
                Icon(Lucide.x, Color.White, size = 20.dp, stroke = 2f)
            }
            Spacer(Modifier.width(12.dp))
            Txt(t(if (kind == "text" || kind == "voice") "media.viewOnce.textTitle" else if (video) "media.viewOnce.videoTitle" else "media.viewOnce.photoTitle"), P.type.headline, color = Color.White)
        }
    }
}

/** Something said, to be heard this once: a round that breathes with it (or its picture), its ring going round. At its end it is gone. */
@Composable
private fun OnceSaid(id: String, f: java.io.File, note: Boolean, onEnd: () -> Unit) {
    val now by app.parley.android.data.VoicePlayer.now.collectAsState()
    val key = "once:$id"
    var begun by remember { mutableStateOf(false) }
    LaunchedEffect(f) { app.parley.android.data.VoicePlayer.listen(key, f, 0); begun = true }
    DisposableEffect(f) { onDispose { if (app.parley.android.data.VoicePlayer.now.value?.id == key) app.parley.android.data.VoicePlayer.stop() } }
    val here = now?.takeIf { it.id == key }
    LaunchedEffect(here == null, begun) { if (begun && here == null) { kotlinx.coroutines.delay(350); onEnd() } }
    val beat = androidx.compose.animation.core.rememberInfiniteTransition(label = "said").animateFloat(0f, 1f, androidx.compose.animation.core.infiniteRepeatable(androidx.compose.animation.core.tween(900), androidx.compose.animation.core.RepeatMode.Reverse), label = "beat")
    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
        Box(Modifier.size(if (note) 320.dp else 196.dp), contentAlignment = Alignment.Center) {
            androidx.compose.foundation.Canvas(Modifier.fillMaxSize()) {
                val w = 4.dp.toPx()
                if (!note && here?.playing == true) drawCircle(Color.White.copy(alpha = 0.07f), size.width / 2 + (8.dp.toPx() + 14.dp.toPx() * beat.value))
                val box = androidx.compose.ui.geometry.Size(size.width - w, size.height - w); val at = androidx.compose.ui.geometry.Offset(w / 2, w / 2)
                drawArc(Color.White.copy(alpha = 0.18f), 0f, 360f, false, at, box, style = androidx.compose.ui.graphics.drawscope.Stroke(w))
                drawArc(Color.White, -90f, 360f * (here?.progress ?: 0f), false, at, box, style = androidx.compose.ui.graphics.drawscope.Stroke(w, cap = androidx.compose.ui.graphics.StrokeCap.Round))
            }
            Box(Modifier.fillMaxSize().padding(if (note) 9.dp else 16.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.08f)).press(scaleTo = 0.97f) { app.parley.android.data.VoicePlayer.listen(key, f, 0) }.semantics { contentDescription = t(if (here?.playing == true) "thread.voice.pause" else "thread.voice.play") }, contentAlignment = Alignment.Center) {
                if (note) app.parley.android.data.VoicePlayer.player?.let { RoundSurface(it) }
                if (!note || here?.playing == false) Icon(if (here?.playing == true) PauseMark else PlayMark, Color.White, size = 44.dp, filled = true, stroke = 1f)
            }
        }
        val ms = here?.positionMs ?: 0
        Txt("%d:%02d".format(ms / 60000, (ms / 1000) % 60), P.type.headline.copy(fontFeatureSettings = "tnum"), color = Color.White, modifier = Modifier.padding(top = if (note) 380.dp else 260.dp))
    }
}

@Composable
private fun OncePlayer(f: java.io.File) {
    val context = LocalContext.current
    val player = remember { androidx.media3.exoplayer.ExoPlayer.Builder(context).build() }
    DisposableEffect(Unit) { onDispose { player.release() } }
    LaunchedEffect(f) {
        player.setMediaItem(androidx.media3.common.MediaItem.fromUri(Uri.fromFile(f)))
        player.prepare()
        player.playWhenReady = true
    }
    androidx.media3.ui.compose.PlayerSurface(player = player, modifier = Modifier.fillMaxSize())
}
