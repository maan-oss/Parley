package app.parley.android.ui.thread

import app.parley.android.ui.updates.glassDark
import app.parley.android.ui.components.fieldGlass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.Stage
import app.parley.android.ui.components.hinted
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas as ACanvas
import android.graphics.Paint
import android.graphics.RectF
import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.calculateCentroid
import androidx.compose.foundation.gestures.calculatePan
import androidx.compose.foundation.gestures.calculateZoom
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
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
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.positionChanged
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.t
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlin.math.max
import kotlin.math.min

/*
 * sticker-maker.tsx, on the phone: a sticker made from a photo, as WhatsApp's maker does. The frame shows it exactly as it
 * goes: drag the photo to place it, pinch or slide to zoom. A white outline with a soft shadow goes round the rounded
 * square (it can be taken off), and a line of words can go on it, in a face and a colour, outlined as a sticker's words
 * are, dragged where they should sit. Make sticker keeps it under Your stickers (512 square WebP) and hands it on.
 */

private const val SIDE = 512
private const val MARGIN = 22f
private const val OUTLINE = 14f
private const val CORNER = 0.22f
private const val MIN_ZOOM = 0.4f
private const val MAX_ZOOM = 5f
private val FACES = listOf("sans", "serif", "rounded", "mono", "hand")
private val INKS = listOf("#ffffff", "#161514", "#f03e3e", "#ff8a1c", "#ffd43b", "#2fb36d", "#2f74f0", "#9452f0")

private class Words(val value: String, val font: String, val color: String, val size: Float, val x: Float, val y: Float) {
    fun copy(value: String = this.value, font: String = this.font, color: String = this.color, size: Float = this.size, x: Float = this.x, y: Float = this.y) = Words(value, font, color, size, x, y)
}

/** Where the photo sits: its zoom (1 fills the frame) and how far its middle is from the frame's, in sticker pixels. */
private data class View(val zoom: Float, val dx: Float, val dy: Float)

object StickerMaker {
    private var asked by mutableStateOf<Pair<Uri, (String) -> Unit>?>(null)

    /** Opens the maker on a photo; [onMade] gets the new sticker's id (one of Your stickers). */
    fun open(uri: Uri, onMade: (String) -> Unit) { asked = uri to onMade }

    @Composable
    fun Host() {
        StickerPeek.Host()
        val a = asked
        AnimatedVisibility(a != null, enter = fadeIn(tween(180)) + slideInVertically(spring(dampingRatio = 1f, stiffness = 420f)) { it / 10 }, exit = fadeOut(tween(160)) + slideOutVertically { it / 12 }) {
            val keep = remember { mutableStateOf(a) }
            if (a != null) keep.value = a
            keep.value?.let { (uri, made) -> Maker(uri, { asked = null }) { id -> asked = null; made(id) } }
        }
    }
}

private fun inkOfHex(hex: String): Int = runCatching { android.graphics.Color.parseColor(hex) }.getOrDefault(android.graphics.Color.WHITE)

private fun facePaint(context: Context, font: String, size: Float): Paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
    val sans = font == "sans"
    typeface = if (sans && android.os.Build.VERSION.SDK_INT >= 33) app.parley.android.ui.theme.EmojiFace.typeface(context, 800) else Faces.of(context, font)
    if (sans && android.os.Build.VERSION.SDK_INT < 33) fontVariationSettings = "'wght' 800"
    textSize = size
    textAlign = Paint.Align.CENTER
}

/** The words' size once fitted inside the sticker, and the box they take. */
private fun wordsBox(context: Context, w: Words): Triple<Float, Float, Float> {
    val room = SIDE - (MARGIN + OUTLINE) * 2
    var size = w.size
    var p = facePaint(context, w.font, size)
    var width = p.measureText(w.value)
    if (width > room) { size = max(16f, (size * room / width)); p = facePaint(context, w.font, size); width = p.measureText(w.value) }
    return Triple(size, width + size * 0.4f, size * 1.3f)
}

/** Draws the sticker (SIDE square) into [c]: the shadowed outline, the rounded photo inside it, the words on top. */
private fun render(c: ACanvas, context: Context, photo: Bitmap, v: View, outline: Boolean, words: Words?) {
    c.drawColor(android.graphics.Color.TRANSPARENT, android.graphics.PorterDuff.Mode.CLEAR)
    val radius = (SIDE - MARGIN * 2) * CORNER
    val o = if (outline) OUTLINE else 0f
    val shadow = android.graphics.Color.argb((0.24f * 255).toInt(), 20, 16, 10)
    if (outline) {
        val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = android.graphics.Color.WHITE; setShadowLayer(10f, 0f, 3f, shadow) }
        c.drawRoundRect(RectF(MARGIN, MARGIN, SIDE - MARGIN, SIDE - MARGIN), radius, radius, p)
    }
    val inner = RectF(MARGIN + o, MARGIN + o, SIDE - MARGIN - o, SIDE - MARGIN - o)
    if (!outline) {
        // No outline: the photo's own square casts the shadow.
        val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = android.graphics.Color.WHITE; setShadowLayer(10f, 0f, 3f, shadow) }
        c.drawRoundRect(inner, radius - o * 0.7f, radius - o * 0.7f, p)
    }
    c.save()
    val clip = android.graphics.Path().apply { addRoundRect(inner, radius - o * 0.7f, radius - o * 0.7f, android.graphics.Path.Direction.CW) }
    c.clipPath(clip)
    // The photo, covering the frame at zoom 1, moved by the view.
    val frame = SIDE - MARGIN * 2
    val k = frame / min(photo.width, photo.height).toFloat() * v.zoom
    val w = photo.width * k; val h = photo.height * k
    val cx = SIDE / 2f + v.dx; val cy = SIDE / 2f + v.dy
    c.drawBitmap(photo, null, RectF(cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2), Paint(Paint.ANTI_ALIAS_FLAG or Paint.FILTER_BITMAP_FLAG))
    c.restore()
    if (words != null && words.value.isNotBlank()) {
        val (size, _, _) = wordsBox(context, words)
        val fill = facePaint(context, words.font, size).apply { color = inkOfHex(words.color) }
        val fm = fill.fontMetrics
        val base = words.y - (fm.ascent + fm.descent) / 2
        val stroke = Paint(fill).apply {
            style = Paint.Style.STROKE; strokeJoin = Paint.Join.ROUND; strokeMiter = 2f; strokeWidth = max(6f, size * 0.3f)
            color = if (words.color.equals("#ffffff", true)) android.graphics.Color.parseColor("#161514") else android.graphics.Color.WHITE
            setShadowLayer(8f, 0f, 3f, shadow)
        }
        c.drawText(words.value, words.x, base, stroke)
        c.drawText(words.value, words.x, base, fill)
    }
}

private suspend fun decode(context: Context, uri: Uri): Bitmap? = withContext(Dispatchers.IO) {
    runCatching {
        if (android.os.Build.VERSION.SDK_INT >= 28) android.graphics.ImageDecoder.decodeBitmap(android.graphics.ImageDecoder.createSource(context.contentResolver, uri)) { d, info, _ ->
            val k = (1280f / max(info.size.width, info.size.height)).coerceAtMost(1f)
            d.setTargetSize((info.size.width * k).toInt().coerceAtLeast(1), (info.size.height * k).toInt().coerceAtLeast(1))
            d.allocator = android.graphics.ImageDecoder.ALLOCATOR_SOFTWARE
        } else null
    }.getOrNull() ?: runCatching {
        // Read plainly when the decoder can't (an older phone, an odd file), scaled down on the way in.
        val bounds = android.graphics.BitmapFactory.Options().apply { inJustDecodeBounds = true }
        context.contentResolver.openInputStream(uri)?.use { android.graphics.BitmapFactory.decodeStream(it, null, bounds) }
        var sample = 1
        while (max(bounds.outWidth, bounds.outHeight) / (sample * 2) >= 1280) sample *= 2
        context.contentResolver.openInputStream(uri)?.use { android.graphics.BitmapFactory.decodeStream(it, null, android.graphics.BitmapFactory.Options().apply { inSampleSize = sample }) }
    }.getOrNull()
}

@Composable
private fun Maker(uri: Uri, onClose: () -> Unit, onMade: (String) -> Unit) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val focus = LocalFocusManager.current
    var photo by remember { mutableStateOf<Bitmap?>(null) }
    var failed by remember { mutableStateOf(false) }
    androidx.compose.runtime.LaunchedEffect(uri) { val b = decode(context, uri); if (b == null) failed = true else photo = b }
    var view by remember { mutableStateOf(View(1f, 0f, 0f)) }
    var outline by remember { mutableStateOf(true) }
    var words by remember { mutableStateOf<Words?>(null) }
    var writing by remember { mutableStateOf(false) }
    var making by remember { mutableStateOf(false) }
    val out = remember { Bitmap.createBitmap(SIDE, SIDE, Bitmap.Config.ARGB_8888) }
    val p = photo

    fun make() {
        val ph = photo ?: return
        if (making) return
        making = true
        val v = view; val o = outline; val w = words
        scope.launch {
            val bytes = withContext(Dispatchers.Default) {
                runCatching {
                    val bmp = Bitmap.createBitmap(SIDE, SIDE, Bitmap.Config.ARGB_8888)
                    render(ACanvas(bmp), context, ph, v, o, w)
                    val buf = java.io.ByteArrayOutputStream()
                    @Suppress("DEPRECATION")
                    bmp.compress(if (android.os.Build.VERSION.SDK_INT >= 30) Bitmap.CompressFormat.WEBP_LOSSY else Bitmap.CompressFormat.WEBP, 90, buf)
                    buf.toByteArray()
                }.getOrNull()
            }
            making = false
            if (bytes == null) { Toasts.show(t("errors.media.photoUnreadableTry")); return@launch }
            onMade(StickerShelf.addOwn(bytes))
        }
    }

    BackHandler { if (writing) { writing = false; focus.clearFocus() } else onClose() }
    Box(Modifier.fillMaxSize().background(Color(0xFF0E0E0D)).pointerInput(Unit) { detectTapGestures { focus.clearFocus(); writing = false } }) {
        Column(Modifier.fillMaxSize().statusBarsPadding().navigationBarsPadding().imePadding()) {
            // The bar: close, the title.
            Row(Modifier.fillMaxWidth().height(56.dp).padding(horizontal = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(44.dp).glassDark(CircleShape).semantics { contentDescription = t("common.close"); role = Role.Button }.press(scaleTo = 0.92f, onClick = onClose), contentAlignment = Alignment.Center) {
                    Icon(Lucide.x, Color.White, size = 22.dp, stroke = 2f)
                }
                Txt(t("thread.stickerMaker.title"), P.type.headline.copy(fontSize = 16.sp, lineHeight = 20.sp), color = Color.White, weight = FontWeight.SemiBold, modifier = Modifier.weight(1f).padding(start = 12.dp))
            }
            // The frame: the sticker as it goes, over a check so its see-through corners show.
            BoxWithConstraints(Modifier.weight(1f).fillMaxWidth().padding(horizontal = 24.dp), contentAlignment = Alignment.Center) {
                val side = min(maxWidth.value, maxHeight.value).coerceAtMost(380f).dp
                Box(
                    Modifier.size(side).clip(RoundedCornerShape(28.dp)).background(Color.White.copy(alpha = 0.05f))
                        .semantics { contentDescription = t("thread.stickerMaker.preview") }
                        .pointerInput(photo) {
                            val ph = photo ?: return@pointerInput
                            awaitEachGesture {
                                val down = awaitFirstDown()
                                val per = SIDE / size.width.toFloat()
                                // A press on the words moves them; anywhere else moves and zooms the photo.
                                val w0 = words
                                val onWords = w0 != null && w0.value.isNotBlank() && run {
                                    val (_, bw, bh) = wordsBox(context, w0)
                                    val x = down.position.x * per; val y = down.position.y * per
                                    kotlin.math.abs(x - w0.x) < bw / 2 + 16 && kotlin.math.abs(y - w0.y) < bh / 2 + 16
                                }
                                down.consume()
                                while (true) {
                                    val ev = awaitPointerEvent()
                                    if (ev.changes.none { it.pressed }) break
                                    val pan = ev.calculatePan() * per
                                    val zoom = ev.calculateZoom()
                                    if (onWords) {
                                        val w = words ?: break
                                        words = w.copy(x = (w.x + pan.x).coerceIn(MARGIN, SIDE - MARGIN), y = (w.y + pan.y).coerceIn(MARGIN, SIDE - MARGIN))
                                    } else {
                                        val v = view
                                        val z = (v.zoom * zoom).coerceIn(MIN_ZOOM, MAX_ZOOM)
                                        view = clampView(v.copy(zoom = z, dx = v.dx + pan.x, dy = v.dy + pan.y), ph)
                                    }
                                    ev.changes.forEach { if (it.positionChanged()) it.consume() }
                                }
                            }
                        },
                    contentAlignment = Alignment.Center,
                ) {
                    if (p == null) { if (failed) Txt(t("errors.media.photoUnreadableTry"), P.type.callout, color = Color.White) else Spinner(Color.White) }
                    else {
                        // Drawn as it will be made, at its own size, once for each change of it; the frame growing or shrinking only shows it again.
                        val drawn = remember(p, view, outline, words) { render(ACanvas(out), context, p, view, outline, words); Any() }
                        Canvas(Modifier.fillMaxSize()) {
                            drawn.hashCode()
                            drawIntoCanvas { cv -> cv.nativeCanvas.drawBitmap(out, null, android.graphics.Rect(0, 0, size.width.toInt(), size.height.toInt()), Paint(Paint.FILTER_BITMAP_FLAG or Paint.ANTI_ALIAS_FLAG)) }
                        }
                    }
                }
            }
            // The tools: the zoom, the outline, the words.
            app.parley.android.ui.components.FoldColumn(Modifier.fillMaxWidth().widthIn(max = 520.dp).align(Alignment.CenterHorizontally).padding(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 12.dp), gap = 12.dp) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Chip(Lucide.zoomOut, t("thread.stickerMaker.zoomOut")) { photo?.let { view = clampView(view.copy(zoom = (view.zoom - 0.2f).coerceAtLeast(MIN_ZOOM)), it) } }
                    Slide(t("thread.stickerMaker.zoom"), (view.zoom - MIN_ZOOM) / (MAX_ZOOM - MIN_ZOOM), Modifier.weight(1f)) { f -> photo?.let { view = clampView(view.copy(zoom = MIN_ZOOM + f * (MAX_ZOOM - MIN_ZOOM)), it) } }
                    Chip(Lucide.zoomIn, t("thread.stickerMaker.zoomIn")) { photo?.let { view = clampView(view.copy(zoom = (view.zoom + 0.2f).coerceAtMost(MAX_ZOOM)), it) } }
                }
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Pill(t("thread.stickerMaker.outline"), outline, Modifier.weight(1f)) { outline = !outline }
                    Pill(t("media.editor.addText"), writing || (words?.value?.isNotBlank() == true), Modifier.weight(1f)) {
                        if (words == null) words = Words("", "sans", "#ffffff", 64f, SIDE / 2f, SIDE * 0.8f)
                        writing = !writing
                        if (!writing) focus.clearFocus()
                    }
                }
                app.parley.android.ui.components.Folds(writing) {
                    val w = words ?: Words("", "sans", "#ffffff", 64f, SIDE / 2f, SIDE * 0.8f)
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(Modifier.fillMaxWidth().height(46.dp).fieldGlass(app.parley.android.ui.components.Stage).padding(start = 18.dp, end = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                            Box(Modifier.weight(1f)) {
                                val hint = app.parley.android.ui.components.rememberHint()
                                if (w.value.isEmpty()) hint.Show { Txt(t("thread.stickerMaker.textPlaceholder"), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), color = Color.White.copy(alpha = 0.5f), maxLines = 1) }
                                BasicTextField(
                                    w.value, { v -> words = w.copy(value = v.take(40)) },
                                    textStyle = P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp, color = Color.White), cursorBrush = SolidColor(Color.White), singleLine = true,
                                    keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences, imeAction = ImeAction.Done),
                                    keyboardActions = KeyboardActions(onDone = { focus.clearFocus() }),
                                    modifier = Modifier.hinted(hint).fillMaxWidth().semantics { contentDescription = t("thread.stickerMaker.text") },
                                )
                            }
                            if (w.value.isNotEmpty()) Box(Modifier.size(34.dp).clip(CircleShape).semantics { contentDescription = t("thread.stickerMaker.removeText"); role = Role.Button }.press(scaleTo = 0.9f) { words = w.copy(value = "") }, contentAlignment = Alignment.Center) {
                                Icon(Lucide.x, Color.White.copy(alpha = 0.8f), size = 16.dp, stroke = 2.2f)
                            }
                        }
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            FACES.forEach { f ->
                                val on = w.font == f
                                Box(
                                    Modifier.weight(1f).height(40.dp).clip(CircleShape).then(if (on) Modifier.brightMetal(CircleShape) else Modifier.background(Color.White.copy(alpha = 0.07f)))
                                        .semantics { contentDescription = t("media.editor.font.$f"); role = Role.RadioButton }.press(scaleTo = 0.95f) { words = w.copy(font = f) },
                                    contentAlignment = Alignment.Center,
                                ) {
                                    val fam = remember(f) { if (f == "sans") app.parley.android.ui.theme.Inter else androidx.compose.ui.text.font.FontFamily(Faces.of(context, f)) }
                                    Txt("Aa", androidx.compose.ui.text.TextStyle(fontFamily = fam, fontSize = 16.sp, lineHeight = 20.sp, fontWeight = if (f == "sans") FontWeight.Bold else null), color = if (on) Color(0xFF1F1D1A) else Color.White.copy(alpha = 0.85f), maxLines = 1)
                                }
                            }
                        }
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                            INKS.forEach { hex ->
                                val on = hex.equals(w.color, true)
                                Box(Modifier.size(34.dp).semantics { contentDescription = t("media.editor.colour"); role = Role.RadioButton }.press(scaleTo = 0.9f) { words = w.copy(color = hex) }, contentAlignment = Alignment.Center) {
                                    Box(Modifier.size(if (on) 22.dp else 26.dp).clip(CircleShape).background(Color(inkOfHex(hex))).border(1.dp, Color.White.copy(alpha = 0.2f), CircleShape))
                                    if (on) Box(Modifier.fillMaxSize().border(2.5.dp, Color.White, CircleShape))
                                }
                            }
                        }
                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Txt(t("thread.stickerMaker.textSize"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 16.sp), color = Color.White.copy(alpha = 0.7f), weight = FontWeight.Medium)
                            Slide(t("thread.stickerMaker.textSize"), (w.size - 28f) / (120f - 28f), Modifier.weight(1f)) { f -> words = (words ?: w).copy(size = 28f + f * (120f - 28f)) }
                        }
                    }
                }
                Box(
                    Modifier.fillMaxWidth().height(50.dp).clip(CircleShape).brightMetal(CircleShape)
                        .semantics { contentDescription = t("thread.stickerMaker.send"); role = Role.Button }
                        .press(enabled = photo != null && !making, scaleTo = 0.97f, haptic = true) { focus.clearFocus(); make() },
                    contentAlignment = Alignment.Center,
                ) {
                    if (making) Spinner(Color(0xFF1F1D1A), 20.dp)
                    else Txt(t("thread.stickerMaker.send"), P.type.headline.copy(fontSize = 15.5.sp, lineHeight = 20.sp), color = Color(0xFF1F1D1A), weight = FontWeight.SemiBold)
                }
            }
        }
    }
}

/** Keeps the photo over the frame: at a zoom of 1 or more no edge of it can come inside the frame. */
private fun clampView(v: View, photo: Bitmap): View {
    val frame = SIDE - MARGIN * 2
    val k = frame / min(photo.width, photo.height).toFloat() * v.zoom
    val w = photo.width * k; val h = photo.height * k
    val mx = max(0f, (w - frame) / 2); val my = max(0f, (h - frame) / 2)
    // Zoomed out under 1, the photo may sit anywhere inside the frame.
    val fx = if (w < frame) (frame - w) / 2 else mx
    val fy = if (h < frame) (frame - h) / 2 else my
    return v.copy(dx = v.dx.coerceIn(-fx, fx), dy = v.dy.coerceIn(-fy, fy))
}

@Composable
private fun Chip(icon: app.parley.android.ui.icons.LineIcon, label: String, onClick: () -> Unit) {
    Box(Modifier.size(44.dp).glassDark(CircleShape).semantics { contentDescription = label; role = Role.Button }.press(scaleTo = 0.92f, onClick = onClick), contentAlignment = Alignment.Center) {
        Icon(icon, Color.White.copy(alpha = 0.85f), size = 19.dp, stroke = 2f)
    }
}

@Composable
private fun Pill(label: String, on: Boolean, modifier: Modifier, onClick: () -> Unit) {
    Box(
        modifier.height(42.dp).then(if (on) Modifier.metal(Stage, CircleShape) else Modifier.glassDark(CircleShape))
            .semantics { contentDescription = label; role = Role.Switch }.press(scaleTo = 0.96f, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Txt(label, P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 17.sp), color = if (on) Color(0xFF1F1D1A) else Color.White.copy(alpha = 0.85f), weight = FontWeight.SemiBold, maxLines = 1) }
}

/** A slider like the photo editor's: a thin white track filled up to the value, a metal thumb. */
@Composable
private fun Slide(label: String, value: Float, modifier: Modifier, onChange: (Float) -> Unit) {
    val now by androidx.compose.runtime.rememberUpdatedState(onChange)
    BoxWithConstraints(
        modifier.height(32.dp).semantics { contentDescription = label }.pointerInput(Unit) {
            awaitEachGesture {
                val down = awaitFirstDown()
                fun at(x: Float) = now(((x - 11.dp.toPx()) / (size.width - 22.dp.toPx())).coerceIn(0f, 1f))
                at(down.position.x); down.consume()
                while (true) {
                    val ev = awaitPointerEvent()
                    val ch = ev.changes.firstOrNull { it.id == down.id } ?: break
                    if (!ch.pressed) break
                    at(ch.position.x); ch.consume()
                }
            }
        },
        contentAlignment = Alignment.CenterStart,
    ) {
        val f = value.coerceIn(0f, 1f)
        Box(Modifier.fillMaxWidth().height(6.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.2f)))
        Box(Modifier.fillMaxWidth(f).height(6.dp).clip(CircleShape).background(Color.White))
        Box(Modifier.padding(start = (maxWidth - 22.dp) * f).size(22.dp).brightMetal(CircleShape))
    }
}
