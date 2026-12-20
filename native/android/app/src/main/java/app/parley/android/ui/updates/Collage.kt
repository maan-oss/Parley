package app.parley.android.ui.updates

import android.graphics.Bitmap
import android.net.Uri
import android.os.Build
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.calculateZoom
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import app.parley.android.ui.components.softShadow
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.shadow.Shadow as DropShadow
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Photos
import app.parley.android.data.t
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/*
 * status-collage.tsx and lib/collage.ts: two to six photos laid out on one tall card and shared as one photo update. A
 * layout for how many there are; each photo moved and zoomed in its cell; held and dragged onto another cell to swap; a
 * caption, and a question or poll sticker. The card is drawn at 1080 by 1920 when it goes.
 */

internal const val COLLAGE_W = 1080f
internal const val COLLAGE_H = 1920f
private const val COLLAGE_GAP = 12f
private const val COLLAGE_RADIUS = 22f
private val COLLAGE_BACKGROUND = Color(0xFF0D0D0C)
private const val CROP_MAX_ZOOM = 4f
private const val COLLAGE_MIN = 2
private const val COLLAGE_MAX = 6
private const val HOLD_MS = 320L
private const val CAPTION_MAX = 700

private data class Cell(val x: Float, val y: Float, val w: Float, val h: Float)
private class Layout(val id: String, val cells: List<Cell>)
private data class CellCrop(val zoom: Float, val ox: Float, val oy: Float)
private val CROP_START = CellCrop(1f, 0f, 0f)

private const val third = 1f / 3f
private fun rows(n: Int) = List(n) { i -> Cell(0f, i.toFloat() / n, 1f, 1f / n) }
private fun grid(cols: Int, rowCount: Int) = List(cols * rowCount) { i -> Cell((i % cols).toFloat() / cols, (i / cols).toFloat() / rowCount, 1f / cols, 1f / rowCount) }

private val LAYOUTS: Map<Int, List<Layout>> = mapOf(
    2 to listOf(Layout("2-cols", grid(2, 1)), Layout("2-rows", rows(2))),
    3 to listOf(
        Layout("3-top", listOf(Cell(0f, 0f, 1f, 0.5f), Cell(0f, 0.5f, 0.5f, 0.5f), Cell(0.5f, 0.5f, 0.5f, 0.5f))),
        Layout("3-rows", rows(3)),
        Layout("3-side", listOf(Cell(0f, 0f, 0.5f, 1f), Cell(0.5f, 0f, 0.5f, 0.5f), Cell(0.5f, 0.5f, 0.5f, 0.5f))),
    ),
    4 to listOf(
        Layout("4-grid", grid(2, 2)),
        Layout("4-top", listOf(Cell(0f, 0f, 1f, 0.55f)) + (0..2).map { Cell(it * third, 0.55f, third, 0.45f) }),
        Layout("4-rows", rows(4)),
    ),
    5 to listOf(
        Layout("5-split", grid(2, 1).map { it.copy(h = 0.5f) } + (0..2).map { Cell(it * third, 0.5f, third, 0.5f) }),
        Layout("5-top", listOf(Cell(0f, 0f, 1f, 0.4f)) + grid(2, 2).map { it.copy(y = 0.4f + it.y * 0.6f, h = it.h * 0.6f) }),
    ),
    6 to listOf(Layout("6-grid", grid(2, 3)), Layout("6-tall", grid(3, 2))),
)

private fun layoutsFor(n: Int): List<Layout> = if (n < 2) emptyList() else LAYOUTS[min(6, n)] ?: emptyList()
private fun layoutById(n: Int, id: String): Layout? = layoutsFor(n).let { list -> list.firstOrNull { it.id == id } ?: list.firstOrNull() }

private class Box4(val x: Float, val y: Float, val w: Float, val h: Float)

private fun cellRect(c: Cell, boxW: Float, boxH: Float, gap: Float): Box4 {
    fun edge(v: Float) = v < 1e-6f || v > 1 - 1e-6f
    val x0 = c.x * boxW + if (edge(c.x)) gap else gap / 2
    val y0 = c.y * boxH + if (edge(c.y)) gap else gap / 2
    val x1 = (c.x + c.w) * boxW - if (edge(c.x + c.w)) gap else gap / 2
    val y1 = (c.y + c.h) * boxH - if (edge(c.y + c.h)) gap else gap / 2
    return Box4(x0, y0, max(1f, x1 - x0), max(1f, y1 - y0))
}

private fun unit(v: Float) = if (v.isFinite()) v.coerceIn(-1f, 1f) else 0f

// Where a photo sits in its cell: covering it, zoomed, and moved by the crop's offset (-1 to 1 of the slack each way).
private fun placeInCell(iw: Float, ih: Float, cw: Float, ch: Float, crop: CellCrop): Box4 {
    val s = max(cw / iw, ch / ih) * max(1f, crop.zoom)
    val w = iw * s
    val h = ih * s
    return Box4(-(w - cw) * ((unit(crop.ox) + 1) / 2), -(h - ch) * ((unit(crop.oy) + 1) / 2), w, h)
}

private fun panCrop(crop: CellCrop, dx: Float, dy: Float, iw: Float, ih: Float, cw: Float, ch: Float): CellCrop {
    val p = placeInCell(iw, ih, cw, ch, crop)
    val sx = p.w - cw
    val sy = p.h - ch
    return CellCrop(crop.zoom, if (sx > 0.5f) unit(crop.ox - 2 * dx / sx) else 0f, if (sy > 0.5f) unit(crop.oy - 2 * dy / sy) else 0f)
}

private fun zoomCrop(crop: CellCrop, zoom: Float) = crop.copy(zoom = zoom.coerceIn(1f, CROP_MAX_ZOOM))

private class Photo(val key: String, val bmp: Bitmap)

// The card drawn at its full size, as it goes.
private fun drawCollage(layout: Layout, photos: List<Photo>, crops: List<CellCrop>): Bitmap {
    val out = Bitmap.createBitmap(COLLAGE_W.toInt(), COLLAGE_H.toInt(), Bitmap.Config.ARGB_8888)
    val c = android.graphics.Canvas(out)
    c.drawColor(android.graphics.Color.rgb(0x0d, 0x0d, 0x0c))
    val paint = android.graphics.Paint(android.graphics.Paint.FILTER_BITMAP_FLAG or android.graphics.Paint.ANTI_ALIAS_FLAG)
    layout.cells.forEachIndexed { i, cell ->
        val p = photos.getOrNull(i) ?: return@forEachIndexed
        val r = cellRect(cell, COLLAGE_W, COLLAGE_H, COLLAGE_GAP)
        val at = placeInCell(p.bmp.width.toFloat(), p.bmp.height.toFloat(), r.w, r.h, crops.getOrNull(i) ?: CROP_START)
        c.save()
        c.clipPath(android.graphics.Path().apply { addRoundRect(r.x, r.y, r.x + r.w, r.y + r.h, COLLAGE_RADIUS, COLLAGE_RADIUS, android.graphics.Path.Direction.CW) })
        c.drawBitmap(p.bmp, null, android.graphics.RectF(r.x + at.x, r.y + at.y, r.x + at.x + at.w, r.y + at.y + at.h), paint)
        c.restore()
    }
    return out
}

/** The collage composer, from two to six photos picked together. */
@Composable
fun CollageComposer(nav: Navigator, uris: List<Uri>) {
    val context = LocalContext.current
    val density = LocalDensity.current.density
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val haptic = LocalHapticFeedback.current
    val photos = remember { mutableStateListOf<Photo>() }
    val crops = remember { mutableStateListOf<CellCrop>() }
    var layoutId by remember { mutableStateOf("") }
    var selected by remember { mutableStateOf<Int?>(null) }
    var lifted by remember { mutableStateOf<Triple<Int, Int?, Offset>?>(null) }
    var caption by remember { mutableStateOf("") }
    var stuck by remember { mutableStateOf<Decor?>(null) }
    var stickerPicked by remember { mutableStateOf(false) }
    var named by remember { mutableStateOf<Pair<String, Long>?>(null) }
    var sending by remember { mutableStateOf(false) }
    var keyN by remember { mutableIntStateOf(0) }
    val choice = remember { ShareChoice() }
    LaunchedEffect(named) { if (named != null) { delay(1100); named = null } }

    fun add(list: List<Uri>) {
        val room = COLLAGE_MAX - photos.size
        if (list.size > room) Toasts.show(t("status.collage.tooMany", "max" to COLLAGE_MAX))
        val take = list.take(room)
        scope.launch {
            val read = withContext(Dispatchers.Default) { take.map { u -> async { Photos.decode(context, u, 1440) } }.awaitAll() }
            if (read.any { it == null }) Toasts.show(t("status.compose.unreadable"))
            read.filterNotNull().forEach { b -> keyN++; photos.add(Photo("p$keyN", b)); crops.add(CROP_START) }
        }
    }
    LaunchedEffect(Unit) { add(uris) }
    val pickMany = rememberLauncherForActivityResult(ActivityResultContracts.PickMultipleVisualMedia(COLLAGE_MAX)) { list -> if (list.isNotEmpty()) add(list) }
    val pickOne = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { u -> if (u != null) add(listOf(u)) }
    fun addMore() {
        val room = COLLAGE_MAX - photos.size
        val req = PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
        if (room >= 2) pickMany.launch(req) else if (room == 1) pickOne.launch(req)
    }

    val n = photos.size
    val layouts = layoutsFor(n)
    val layout = if (n >= COLLAGE_MIN) layoutById(n, layoutId) else null
    fun swap(a: Int, b: Int) {
        if (a == b || a !in photos.indices || b !in photos.indices) return
        val pa = photos[a]; photos[a] = photos[b]; photos[b] = pa
        val ca = crops[a]; crops[a] = crops[b]; crops[b] = ca
        selected = b
    }
    fun remove(i: Int) {
        if (n <= COLLAGE_MIN || i !in photos.indices) return
        photos.removeAt(i); crops.removeAt(i); selected = null
    }
    fun send() {
        val l = layout ?: return
        if (sending) return
        sending = true
        val shot = photos.toList(); val cuts = crops.toList()
        val words = caption.trim()
        val draft = stuck
        scope.launch {
            val p = withContext(Dispatchers.Default) {
                runCatching {
                    val bmp = drawCollage(l, shot, cuts)
                    val bytes = ByteArrayOutputStream()
                    val webp = Build.VERSION.SDK_INT >= 30
                    @Suppress("DEPRECATION")
                    bmp.compress(if (webp) Bitmap.CompressFormat.WEBP_LOSSY else Bitmap.CompressFormat.JPEG, 86, bytes)
                    Photos.Prepared(bytes.toByteArray(), if (webp) "image/webp" else "image/jpeg", bmp.width, bmp.height, Photos.thumbOf(bmp), bmp)
                }.getOrNull()
            }
            if (p == null) { sending = false; Toasts.show(t("status.compose.unreadable")); return@launch }
            val extra = JSONObject().put("collage", JSONObject().put("n", shot.size).put("layout", l.id))
            draft?.sticker?.let { d ->
                val placed = JSONObject(d.sticker.toString()).put("x", Math.round(draft.x * 1000) / 1000.0).put("dy", Math.round(draft.dy * 1000) / 1000.0)
                placed.remove("y")
                if (Math.abs(draft.s - 1) > 0.005f) placed.put("s", Math.round(draft.s * 1000) / 1000.0) else placed.remove("s")
                if (Math.abs(draft.r) >= 0.5f) placed.put("r", Math.round(draft.r)) else placed.remove("r")
                extra.put("sticker", placed)
                d.pollKey?.let { extra.put("pollKey", it) }
            }
            val later = choice.at
            if (repo.postPhotoStatus(p, words, choice.into(extra))) {
                nav.pop()
                if (later != null) Toasts.show(t("status.schedule.booked", "when" to scheduleWhen(later)))
            } else {
                sending = false
                Toasts.show(t("errors.status.cantShare"))
            }
        }
    }
    fun openSticker() {
        val now = stuck
        stickerSheet(now?.sticker, null, onDone = { d ->
            if (now != null) { now.sticker = d } else {
                keyN++
                stuck = Decor("s$keyN", d.sticker.optString("kind"), sticker = d).also { it.x = 0.5f; it.dy = -0.22f }
            }
            stickerPicked = true
        }, onRemove = { stuck = null })
    }
    BackHandler { if (selected != null) selected = null else nav.pop() }

    Box(Modifier.fillMaxSize().background(COLLAGE_BACKGROUND).semantics { contentDescription = t("status.collage.title") }) {
        // The card, the shape the collage is made at, as large as the screen allows.
        BoxWithConstraints(Modifier.fillMaxSize().pointerInput(Unit) { detectTapGestures { selected = null; stickerPicked = false } }, contentAlignment = Alignment.Center) {
            val areaW = constraints.maxWidth.toFloat()
            val areaH = constraints.maxHeight.toFloat()
            val cardW = min(areaW, areaH * COLLAGE_W / COLLAGE_H)
            val cardH = cardW * COLLAGE_H / COLLAGE_W
            val cardLeft = (areaW - cardW) / 2
            val cardTop = (areaH - cardH) / 2
            val gap = COLLAGE_GAP / COLLAGE_W * cardW
            val radius = COLLAGE_RADIUS / COLLAGE_W * cardW
            fun cellAt(o: Offset): Int? = layout?.cells?.indexOfFirst { c -> cellRect(c, cardW, cardH, gap).let { b -> o.x >= b.x && o.x <= b.x + b.w && o.y >= b.y && o.y <= b.y + b.h } }?.takeIf { it >= 0 }
            Box(Modifier.size((cardW / density).dp, (cardH / density).dp)) {
                layout?.cells?.forEachIndexed { i, cell ->
                    val b = cellRect(cell, cardW, cardH, gap)
                    val sp = spring<Float>(dampingRatio = 0.9f, stiffness = 380f)
                    val x by animateFloatAsState(b.x, sp, label = "cx"); val y by animateFloatAsState(b.y, sp, label = "cy")
                    val w by animateFloatAsState(b.w, sp, label = "cw"); val h by animateFloatAsState(b.h, sp, label = "ch")
                    val photo = photos.getOrNull(i)
                    val crop = crops.getOrNull(i) ?: CROP_START
                    val on = selected == i
                    val target = lifted?.let { it.second == i && it.first != i } == true
                    Box(
                        Modifier.offset { IntOffset(x.roundToInt(), y.roundToInt()) }.size((w / density).dp, (h / density).dp)
                            .alpha(if (lifted?.first == i) 0.4f else 1f)
                            .clip(RoundedCornerShape((radius / density).dp))
                            .semantics { contentDescription = t("status.collage.photo", "n" to i + 1, "count" to n); role = Role.Button }
                            .pointerInput(i, photo?.key) {
                                awaitEachGesture {
                                    val down = awaitFirstDown()
                                    down.consume()
                                    stickerPicked = false
                                    selected = i
                                    val start = Offset(b.x, b.y)
                                    // Held still, the photo lifts to be dragged onto another cell.
                                    val early = withTimeoutOrNull(HOLD_MS) {
                                        while (true) {
                                            val ev = awaitPointerEvent()
                                            if (ev.changes.count { it.pressed } >= 2) return@withTimeoutOrNull "pinch"
                                            val c = ev.changes.firstOrNull { it.id == down.id } ?: return@withTimeoutOrNull "up"
                                            if (!c.pressed) return@withTimeoutOrNull "up"
                                            if ((c.position - down.position).getDistance() > 4f * density) return@withTimeoutOrNull "move"
                                        }
                                        @Suppress("UNREACHABLE_CODE") ""
                                    }
                                    if (early == "up") return@awaitEachGesture
                                    if (early == null && n >= 2) {
                                        haptic.performHapticFeedback(HapticFeedbackType.LongPress)
                                        lifted = Triple(i, i, start + down.position)
                                        while (true) {
                                            val ev = awaitPointerEvent()
                                            val c = ev.changes.firstOrNull { it.id == down.id } ?: break
                                            val at = start + c.position
                                            if (!c.pressed) { cellAt(at)?.let { swap(i, it) }; break }
                                            lifted = Triple(i, cellAt(at), at)
                                            c.consume()
                                        }
                                        lifted = null
                                        return@awaitEachGesture
                                    }
                                    var last = down.position
                                    while (true) {
                                        val ev = awaitPointerEvent()
                                        val pressed = ev.changes.filter { it.pressed }
                                        if (pressed.isEmpty()) break
                                        val p = photos.getOrNull(i) ?: break
                                        if (pressed.size >= 2) {
                                            val z = ev.calculateZoom()
                                            crops[i] = zoomCrop(crops[i], crops[i].zoom * z)
                                        } else {
                                            val c = pressed.first()
                                            val d = c.position - last
                                            last = c.position
                                            crops[i] = panCrop(crops[i], d.x, d.y, p.bmp.width.toFloat(), p.bmp.height.toFloat(), b.w, b.h)
                                        }
                                        ev.changes.forEach { it.consume() }
                                    }
                                }
                            },
                    ) {
                        if (photo != null) {
                            val img = remember(photo.key) { photo.bmp.asImageBitmap() }
                            Canvas(Modifier.fillMaxSize()) {
                                val at = placeInCell(photo.bmp.width.toFloat(), photo.bmp.height.toFloat(), size.width, size.height, crop)
                                drawImage(img, dstOffset = IntOffset(at.x.roundToInt(), at.y.roundToInt()), dstSize = androidx.compose.ui.unit.IntSize(at.w.roundToInt(), at.h.roundToInt()), filterQuality = androidx.compose.ui.graphics.FilterQuality.High)
                            }
                        }
                        if (on || target) Box(Modifier.fillMaxSize().border(3.dp, Color.White.copy(alpha = if (on) 1f else 0.75f), RoundedCornerShape((radius / density).dp)))
                    }
                }
                // The sticker, where it was put on the card.
                stuck?.let { item ->
                    Placed(item, cardW / density, cardH / density, stickerPicked, onPick = {
                        if (stickerPicked) { stickerPicked = false; openSticker() } else { stickerPicked = true; selected = null }
                    }, onRemove = { stuck = null; stickerPicked = false })
                }
                // Fewer than two photos: what a collage needs, and the way to add them.
                if (layout == null && photos.size < COLLAGE_MIN) {
                    Column(Modifier.fillMaxSize().padding(horizontal = 40.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterVertically)) {
                        Box(Modifier.size(64.dp).clip(RoundedCornerShape(22.dp)).background(Color.White.copy(alpha = 0.1f)), contentAlignment = Alignment.Center) { Icon(Lucide.layoutGrid, Color.White, size = 28.dp, stroke = 1.6f) }
                        Txt(t("status.collage.needTwo", "min" to COLLAGE_MIN, "max" to COLLAGE_MAX), P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), color = Color.White.copy(alpha = 0.8f), align = TextAlign.Center)
                        Row(
                            Modifier.height(44.dp).clip(CircleShape).background(Brush.verticalGradient(0f to Color.White, 0.55f to Color(0xFFECECEC), 1f to Color(0xFFBDBDBD))).press(scaleTo = 0.96f) { addMore() }.padding(horizontal = 20.dp),
                            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Icon(Lucide.imagePlus, INK_DARK, size = 17.dp, stroke = 2f)
                            Txt(t("status.collage.add"), P.type.body.copy(fontSize = 14.5.sp, lineHeight = 19.sp), color = INK_DARK, weight = FontWeight.SemiBold)
                        }
                    }
                }
            }
            // The photo being dragged onto another cell follows the finger.
            lifted?.let { (from, _, at) ->
                photos.getOrNull(from)?.let { p ->
                    val img = remember(p.key) { p.bmp.asImageBitmap() }
                    Box(
                        Modifier.align(Alignment.TopStart).offset { IntOffset((cardLeft + at.x - 48 * density).roundToInt(), (cardTop + at.y - 48 * density).roundToInt()) }.size(96.dp)
                            .softShadow(RoundedCornerShape(18.dp), DropShadow(radius = 40.dp, spread = (-12).dp, color = Color.Black.copy(alpha = 0.7f), offset = DpOffset(0.dp, 18.dp)))
                            .clip(RoundedCornerShape(18.dp)).border(2.dp, Color.White, RoundedCornerShape(18.dp)),
                    ) {
                        Canvas(Modifier.fillMaxSize()) {
                            val at2 = placeInCell(p.bmp.width.toFloat(), p.bmp.height.toFloat(), size.width, size.height, CROP_START)
                            drawImage(img, dstOffset = IntOffset(at2.x.roundToInt(), at2.y.roundToInt()), dstSize = androidx.compose.ui.unit.IntSize(at2.w.roundToInt(), at2.h.roundToInt()))
                        }
                    }
                }
            }
        }
        // The shades the controls sit on.
        Box(Modifier.fillMaxWidth().height(112.dp).background(Brush.verticalGradient(listOf(Color.Black.copy(alpha = 0.55f), Color.Transparent))))
        Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().height(256.dp).background(Brush.verticalGradient(listOf(Color.Transparent, Color.Black.copy(alpha = 0.8f)))))

        // The layout's name, for a moment, when another is picked.
        AnimatedVisibility(named != null, Modifier.align(Alignment.TopCenter).statusBarsPadding().padding(top = 72.dp), enter = fadeIn(tween(150)) + scaleIn(initialScale = 0.94f), exit = fadeOut(tween(150))) {
            Box(Modifier.glassDark(CircleShape).padding(horizontal = 12.dp, vertical = 4.dp)) {
                Txt(named?.let { t("status.collage.layout.${it.first}") } ?: "", P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = Color.White, weight = FontWeight.SemiBold)
            }
        }

        Column(Modifier.fillMaxSize().imePadding()) {
            Row(Modifier.fillMaxWidth().statusBarsPadding().padding(start = 12.dp, end = 12.dp, top = 12.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                StageButton(t("status.compose.close"), false, onClick = { nav.pop() }) { Icon(Lucide.x, it, size = 20.dp, stroke = 2f) }
                Spacer(Modifier.weight(1f))
                val sel = selected?.takeIf { it < n }
                AnimatedVisibility(sel != null, enter = fadeIn() + slideInVertically { -it / 6 }, exit = fadeOut() + slideOutVertically { -it / 6 }) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        val s = sel ?: 0
                        val z = crops.getOrNull(s)?.zoom ?: 1f
                        StageButton(t("media.photo.zoomOut"), false, enabled = z > 1.001f, onClick = { crops[s] = zoomCrop(crops[s], crops[s].zoom / 1.25f) }) { Icon(Lucide.zoomOut, it, size = 18.dp, stroke = 2f) }
                        StageButton(t("media.photo.zoomIn"), false, enabled = z < CROP_MAX_ZOOM - 0.01f, onClick = { crops[s] = zoomCrop(crops[s], crops[s].zoom * 1.25f) }) { Icon(Lucide.zoomIn, it, size = 18.dp, stroke = 2f) }
                        StageButton(t("status.collage.swap"), false, onClick = { swap(s, (s + 1) % n) }) { Icon(Lucide.arrowLeftRight, it, size = 18.dp, stroke = 2f) }
                        StageButton(t("status.collage.remove"), false, enabled = n > COLLAGE_MIN, onClick = { remove(s) }) { Icon(Lucide.trash2, it, size = 18.dp, stroke = 2f) }
                    }
                }
                StageButton(if (stuck != null) t("status.sticker.editTitle") else t("status.sticker.add"), false, pressed = stuck != null, onClick = { openSticker() }) { Icon(Lucide.sticker, it, size = 19.dp, stroke = 1.8f) }
            }
            Spacer(Modifier.weight(1f))
            Column(Modifier.fillMaxWidth().navigationBarsPadding().padding(start = 12.dp, end = 12.dp, bottom = 14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                // The layouts for this many photos, each drawn small in one dark capsule; the one in use on a white tile.
                Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                    Row(
                        Modifier.clip(RoundedCornerShape(22.dp)).background(Color.Black.copy(alpha = 0.45f)).padding(6.dp).semantics { contentDescription = t("status.collage.layouts") },
                        horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.CenterVertically,
                    ) {
                        val at = layouts.indexOfFirst { it.id == layout?.id }.coerceAtLeast(0)
                        val slide = animateFloatAsState(at.toFloat(), spring(dampingRatio = 0.85f, stiffness = 420f), label = "tile")
                        Box {
                            if (layouts.isNotEmpty()) Box(
                                Modifier.offset { IntOffset((46 * slide.value).dp.roundToPx(), 0) }.size(42.dp, 58.dp)
                                    .softShadow(RoundedCornerShape(15.dp), DropShadow(radius = 14.dp, spread = (-6).dp, color = Color.Black.copy(alpha = 0.6f), offset = DpOffset(0.dp, 6.dp)))
                                    .clip(RoundedCornerShape(15.dp)).background(Color.White),
                            )
                            Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                                layouts.forEach { l ->
                                    val on = layout?.id == l.id
                                    Box(
                                        Modifier.size(42.dp, 58.dp).clip(RoundedCornerShape(15.dp))
                                            .semantics { contentDescription = t("status.collage.layout.${l.id}"); role = Role.RadioButton }
                                            .press(scaleTo = 0.94f) { if (!on) { layoutId = l.id; named = l.id to System.currentTimeMillis() } },
                                        contentAlignment = Alignment.Center,
                                    ) {
                                        val ink = if (on) Color(0xFF1D1B18) else Color.White.copy(alpha = 0.55f)
                                        Canvas(Modifier.size(24.dp, 40.dp)) {
                                            l.cells.forEach { c ->
                                                val r = cellRect(c, size.width, size.height, 2 * density)
                                                drawRoundRect(ink, Offset(r.x, r.y), Size(r.w, r.h), androidx.compose.ui.geometry.CornerRadius(2.5f * density))
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        if (n < COLLAGE_MAX) Box(
                            Modifier.padding(start = 2.dp).size(42.dp, 58.dp).clip(RoundedCornerShape(15.dp)).semantics { contentDescription = t("status.collage.add"); role = Role.Button }.press(scaleTo = 0.94f) { addMore() },
                            contentAlignment = Alignment.Center,
                        ) { Icon(Lucide.imagePlus, Color.White.copy(alpha = 0.85f), size = 19.dp, stroke = 1.8f) }
                    }
                }
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box(Modifier.weight(1f).height(48.dp).glassDark(CircleShape).padding(horizontal = 20.dp), contentAlignment = Alignment.CenterStart) {
                        if (caption.isEmpty()) Txt(t("status.compose.captionPlaceholder"), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), color = Color.White.copy(alpha = 0.55f), maxLines = 1)
                        BasicTextField(
                            caption, { if (it.length <= CAPTION_MAX) caption = it },
                            textStyle = P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp, color = Color.White),
                            cursorBrush = SolidColor(Color.White), singleLine = true,
                            keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences, imeAction = ImeAction.Send),
                            keyboardActions = KeyboardActions(onSend = { send() }),
                            modifier = Modifier.fillMaxWidth().semantics { contentDescription = t("status.compose.caption") },
                        )
                    }
                    if (sending) Box(Modifier.size(52.dp), contentAlignment = Alignment.Center) { app.parley.android.ui.components.Spinner(Color.White, 22.dp) }
                    else ShareButton(t("status.collage.share"), layout != null, false, later = choice.at != null) { send() }
                }
                AudienceChips(choice, false)
            }
        }
    }
}
