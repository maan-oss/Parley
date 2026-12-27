package app.parley.android.ui.thread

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
                val r = it.boundsInWindow()
                mine.value = r
                ViewerFrom.rects[src] = r
                ViewerFrom.corners[src] = corner
            }
        }
    },
)

/** Who sent the photo being looked at, and when: shown along the viewer's top. */
class ViewerWho(val name: String, val hue: Int, val photo: String, val at: Long)

/**
 * The viewer's top: back, the sender's picture, their name and when it was sent. Its ink follows what's under it, dark on a light
 * photo and white on a dark one or on the black around a photo.
 */
@Composable
fun ViewerHeader(who: ViewerWho?, ink: Color, modifier: Modifier = Modifier, title: String? = null, actions: @Composable () -> Unit = {}, onBack: () -> Unit) {
    val back = Modifier.viewerGlass(ink)
    Row(modifier.statusBarsPadding().padding(start = 10.dp, end = 12.dp, top = 8.dp, bottom = 8.dp).fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
        Box(
            Modifier.size(44.dp).then(back).semantics { contentDescription = app.parley.android.data.t("common.back"); role = androidx.compose.ui.semantics.Role.Button }.press(onClick = onBack),
            contentAlignment = Alignment.Center,
        ) { Icon(Lucide.arrowLeft, ink, size = 20.dp, stroke = 2f) }
        if (who != null) {
            Spacer(Modifier.width(8.dp))
            Box(Modifier.weight(1f)) { Row(Modifier.height(44.dp).viewerGlass(ink).padding(start = 5.dp, end = 18.dp), verticalAlignment = Alignment.CenterVertically) {
            app.parley.android.ui.components.Avatar(who.name, who.hue, who.photo, 34.dp)
            Spacer(Modifier.width(9.dp))
            androidx.compose.foundation.layout.Column(Modifier.weight(1f, fill = false)) {
                Txt(who.name, P.type.body.copy(fontSize = 15.5.sp), color = ink, weight = androidx.compose.ui.text.font.FontWeight.SemiBold, maxLines = 1)
                Txt((if (title != null) "$title · " else "") + "${app.parley.android.ui.components.When.day(who.at)}, ${app.parley.android.ui.components.When.clock(who.at)}", P.type.caption.copy(fontSize = 12.5.sp), color = ink.copy(alpha = 0.75f), maxLines = 1)
            } } }
        } else Spacer(Modifier.weight(1f))
        if (title != null && who == null) Box(Modifier.padding(start = 8.dp).height(44.dp).viewerGlass(ink).padding(horizontal = 14.dp), contentAlignment = Alignment.Center) { Txt(title, P.type.subhead, color = ink, maxLines = 1) }
        actions()
    }
}

/** The one glass of a viewer's keys and its sender's pill: smoked, or light over a light photo. */
private fun Modifier.viewerGlass(ink: Color): Modifier =
    if (ink.luminance() > 0.5f) this.glassDark(CircleShape) else this.liquidGlass(app.parley.android.ui.theme.Light, CircleShape, lifted = false)

/** A round key in the viewer's top bar (back, share, save), on a light wash that reads over the photo. */
@Composable
internal fun ViewerKey(icon: app.parley.android.ui.icons.LineIcon, label: String, ink: Color, onClick: () -> Unit) {
    val back = Modifier.viewerGlass(ink)
    Box(
        Modifier.padding(start = 8.dp).size(44.dp).then(back).semantics { contentDescription = label; role = androidx.compose.ui.semantics.Role.Button }.press(onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Icon(icon, ink, size = 19.dp, stroke = 2f) }
}

/** What kind of picture these bytes are, for the file a save or a share makes. */
private fun pictureType(b: ByteArray): Pair<String, String> = when {
    b.size > 3 && b[0] == 0x89.toByte() && b[1] == 'P'.code.toByte() -> "image/png" to "png"
    b.size > 11 && b[0] == 'R'.code.toByte() && b[8] == 'W'.code.toByte() && b[9] == 'E'.code.toByte() -> "image/webp" to "webp"
    b.size > 3 && b[0] == 'G'.code.toByte() && b[1] == 'I'.code.toByte() -> "image/gif" to "gif"
    else -> "image/jpeg" to "jpg"
}

/** Save photo (WhatsApp's Save): the photo as it was sent, into the phone's Pictures/Parley, where the gallery finds it. */
internal suspend fun savePhoto(context: android.content.Context, src: String): Boolean = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
    runCatching {
        val bytes = ParleyApp.instance.repo.engine.media(src)
        val (mime, ext) = pictureType(bytes)
        val name = "Parley_" + java.text.SimpleDateFormat("yyyyMMdd_HHmmss", java.util.Locale.ROOT).format(java.util.Date()) + "." + ext
        val values = android.content.ContentValues().apply {
            put(android.provider.MediaStore.Images.Media.DISPLAY_NAME, name)
            put(android.provider.MediaStore.Images.Media.MIME_TYPE, mime)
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

/** How light the top of a picture is (0 dark, 1 light), read from a small copy of its top band. */
internal fun topLightness(b: Bitmap, band: Float): Float = runCatching {
    val h = (b.height * band.coerceIn(0.02f, 1f)).toInt().coerceAtLeast(1)
    val small = Bitmap.createScaledBitmap(Bitmap.createBitmap(b, 0, 0, b.width, h), 24, 6, true)
    var sum = 0f
    for (y in 0 until small.height) for (x in 0 until small.width) {
        val px = small.getPixel(x, y)
        sum += (0.2126f * android.graphics.Color.red(px) + 0.7152f * android.graphics.Color.green(px) + 0.0722f * android.graphics.Color.blue(px)) / 255f
    }
    sum / (small.width * small.height)
}.getOrDefault(0f)

/**
 * A photo full screen. It grows out of where it was in the chat, its corners squaring off, and goes back into it when put away.
 * Pinch or double-tap to zoom, drag down to put it away, a tap to hide or show the top.
 */
@Composable
fun PhotoViewer(src: String, who: ViewerWho? = null, onClose: () -> Unit) {
    val repo = ParleyApp.instance.repo
    var bmp by remember(src) { mutableStateOf<Bitmap?>(repo.cachedPicture(src)) }
    LaunchedEffect(src) { if (bmp == null) bmp = repo.picture(src, maxSide = 4096) }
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
    LaunchedEffect(Unit) { if (still) grow.snapTo(1f) else grow.animateTo(1f, spring(dampingRatio = 0.86f, stiffness = 380f)) }
    val close: () -> Unit = {
        if (!leaving) {
            leaving = true
            scope.launch {
                scale = 1f
                offset = Offset.Zero
                if (still) onClose() else {
                    kotlinx.coroutines.coroutineScope {
                        launch { drop.animateTo(0f, spring(dampingRatio = 1f, stiffness = 500f)) }
                        launch { grow.animateTo(0f, spring(dampingRatio = 1f, stiffness = 420f)) }
                    }
                    onClose()
                }
            }
        }
    }
    androidx.activity.compose.BackHandler(onBack = close)
    val fade = (1f - abs(drop.value) / 900f).coerceIn(0f, 1f) * grow.value.coerceIn(0f, 1f)
    val density = androidx.compose.ui.platform.LocalDensity.current
    androidx.compose.foundation.layout.BoxWithConstraints(Modifier.fillMaxSize().background(Color.Black.copy(alpha = fade))) {
        val w = constraints.maxWidth.toFloat()
        val h = constraints.maxHeight.toFloat()
        var here by remember { mutableStateOf(Offset.Zero) }
        val b = bmp
        // Where the photo stands when open: fitted to the screen.
        val fit = remember(b, w, h) {
            if (b == null) androidx.compose.ui.geometry.Rect(0f, 0f, w, h) else {
                val k = minOf(w / b.width, h / b.height)
                val fw = b.width * k
                val fh = b.height * k
                androidx.compose.ui.geometry.Rect((w - fw) / 2f, (h - fh) / 2f, (w + fw) / 2f, (h + fh) / 2f)
            }
        }
        // Out of the photo tapped; where that isn't on screen (a photo opened from a search, say), out of the middle.
        val seen = from?.translate(-here.x, -here.y)?.takeIf { it.width > 4f && it.height > 4f && it.overlaps(androidx.compose.ui.geometry.Rect(0f, 0f, w, h)) }
        val start = seen ?: androidx.compose.ui.geometry.Rect(fit.center.x - fit.width * 0.42f, fit.center.y - fit.height * 0.42f, fit.center.x + fit.width * 0.42f, fit.center.y + fit.height * 0.42f)
        // The header's ink: dark on a light photo under it, white on a dark one or on the black around the photo.
        val bars = androidx.compose.foundation.layout.WindowInsets.statusBars
        val headerBottom = with(density) { (bars.getTop(this) + 56.dp.roundToPx()).toFloat() }
        val ink = remember(b, fit, headerBottom) {
            if (b == null || fit.top > headerBottom) Color.White
            else if (topLightness(b, ((headerBottom - fit.top) / fit.height).coerceIn(0.02f, 1f)) > 0.62f) Color(0xFF111111) else Color.White
        }
        Box(Modifier.fillMaxSize().onGloballyPositioned { here = it.positionInWindow() })
        // The photo, seen through the glass of the keys over it.
        val behind = app.parley.android.ui.components.rememberGlassSource(Color.Black)
        Box(Modifier.fillMaxSize().glassSource(behind)) { if (b != null) {
            val k = grow.value
            val r = androidx.compose.ui.geometry.Rect(
                androidx.compose.ui.util.lerp(start.left, fit.left, k), androidx.compose.ui.util.lerp(start.top, fit.top, k),
                androidx.compose.ui.util.lerp(start.right, fit.right, k), androidx.compose.ui.util.lerp(start.bottom, fit.bottom, k),
            )
            val corner = with(density) { androidx.compose.ui.util.lerp((if (seen != null) fromCorner else 24.dp).toPx(), 0f, k.coerceIn(0f, 1f)) }
            Image(
                b.asImageBitmap(),
                null,
                contentScale = ContentScale.Crop,
                modifier = Modifier
                    .offset { androidx.compose.ui.unit.IntOffset(r.left.toInt(), r.top.toInt()) }
                    .size(with(density) { r.width.coerceAtLeast(1f).toDp() }, with(density) { r.height.coerceAtLeast(1f).toDp() })
                    .graphicsLayer {
                        scaleX = scale
                        scaleY = scale
                        translationX = offset.x
                        translationY = offset.y + drop.value
                        shape = RoundedCornerShape(corner)
                        clip = true
                    }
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
        } else Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Spinner(Color.White) } }
        val chromeShown by androidx.compose.animation.core.animateFloatAsState(if (chrome && !leaving) 1f else 0f, androidx.compose.animation.core.tween(180), label = "chrome")
        val inkNow by androidx.compose.animation.animateColorAsState(ink, androidx.compose.animation.core.tween(220), label = "ink")
        val context = LocalContext.current
        app.parley.android.ui.components.GlassOver(behind) { ViewerHeader(who, inkNow, Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = fade * chromeShown }, actions = {
            // Share it on, or keep it in the phone's gallery.
            if (b != null) {
                ViewerKey(Lucide.share2, app.parley.android.data.t("common.share"), inkNow) { scope.launch { sharePhoto(context, src) } }
                ViewerKey(Lucide.download, app.parley.android.data.t("media.viewer.save"), inkNow) {
                    scope.launch { app.parley.android.ui.components.Toasts.show(app.parley.android.data.t(if (savePhoto(context, src)) "media.viewer.savedPhoto" else "media.viewer.saveFailed")) }
                }
            }
        }, onBack = close) }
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
    val video = kind == "video"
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
            Txt(t(if (kind == "text") "media.viewOnce.textTitle" else if (video) "media.viewOnce.videoTitle" else "media.viewOnce.photoTitle"), P.type.headline, color = Color.White)
        }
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
