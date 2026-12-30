package app.parley.android.ui.chats

import android.graphics.Bitmap
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.BlendMode
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.metal
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

// "Photos of me" in a plan's album (plan-me.tsx). The selfie: the camera in a circle, one press. The look: every photo of the album goes
// by under a line of light, the selfie in the middle with a ring that fills as they are read, and each photo one is in flies into it. What
// it wasn't sure of is asked, a face at a time. All of it on this phone (FaceMatch.kt).

private val SWEEP = CubicBezierEasing(0.45f, 0f, 0.55f, 1f)

@Composable
internal fun MeFlow(a: AlbumOf, onClose: () -> Unit, onDone: (FaceMatch.Mine) -> Unit) {
    val context = LocalContext.current
    val c = P.colors
    var me by remember { mutableStateOf<Pair<FloatArray, ImageBitmap>?>(null) }
    LaunchedEffect(Unit) { FaceMatch.open(context) }
    BackHandler { onClose() }
    Box(Modifier.fillMaxSize().background(if (c.dark) c.card else c.background).pointerInput(Unit) { detectTapGestures { } }) {
        AnimatedContent(me, transitionSpec = { fadeIn(tween(320)) togetherWith fadeOut(tween(260)) }, label = "me") { m ->
            if (m == null) Selfie { code, face -> FaceMatch.keepMe(context, code); me = code to face }
            else Look(a, m.first, m.second, onAgain = { me = null }, onDone = onDone)
        }
        CircleButton(Lucide.x, t("common.close"), Modifier.padding(14.dp), onClick = onClose)
    }
}

/** A line of light going up and down over what is being read. */
@Composable
private fun Modifier.sheen(on: Boolean): Modifier {
    if (!on || LocalReduceMotion.current) return this
    val k by rememberInfiniteTransition(label = "sheen").animateFloat(0f, 1f, infiniteRepeatable(tween(1500, easing = SWEEP), RepeatMode.Reverse), label = "sheen")
    return drawWithContent {
        drawContent()
        val y = size.height * (0.02f + 0.96f * k)
        val tail = size.height * 0.24f
        drawRect(Brush.verticalGradient(0f to Color.Transparent, 0.94f to Color.White.copy(alpha = 0.42f), 1f to Color.White, startY = y - tail, endY = y), Offset(0f, y - tail), Size(size.width, tail))
    }
}

// ---------- The selfie ----------

@Composable
private fun Selfie(onFace: (FloatArray, ImageBitmap) -> Unit) {
    val context = LocalContext.current
    val c = P.colors
    val scope = rememberCoroutineScope()
    val feel = LocalHapticFeedback.current
    val still = LocalReduceMotion.current
    val (lens, refused) = rememberLens(front = true)
    // The picture just taken, held in the circle while it is read.
    var held by remember { mutableStateOf<ImageBitmap?>(null) }
    var note by remember { mutableStateOf<String?>(null) }
    val shake = remember { Animatable(0f) }
    val come = remember { Animatable(if (still) 1f else 0f) }
    LaunchedEffect(Unit) { come.animateTo(1f, spring(0.78f, 180f)) }
    val busy = held != null

    /** The circle's own square of it, as a mirror shows it when it is from the camera. */
    fun square(b: Bitmap, mirror: Boolean): ImageBitmap {
        val side = min(b.width, b.height)
        val out = Bitmap.createBitmap(420, 420, Bitmap.Config.ARGB_8888)
        val m = android.graphics.Matrix().apply { postTranslate(-(b.width - side) / 2f, -(b.height - side) / 2f); postScale(420f / side, 420f / side); if (mirror) postScale(-1f, 1f, 210f, 210f) }
        android.graphics.Canvas(out).drawBitmap(b, m, android.graphics.Paint(android.graphics.Paint.FILTER_BITMAP_FLAG))
        return out.asImageBitmap()
    }
    suspend fun read(b: Bitmap?, mirror: Boolean) {
        note = null
        if (b == null) { held = null; note = t("chats.plan.photoFailed"); return }
        val shown = withContext(Dispatchers.Default) { square(b, mirror) }
        held = shown
        if (!FaceMatch.open(context)) { held = null; note = t("chats.plan.failed"); return }
        val face = withContext(Dispatchers.Default) { FaceMatch.read(b) }?.firstOrNull()
        if (face == null || face.w * b.width < 60) {
            feel.performHapticFeedback(HapticFeedbackType.Reject)
            held = null; note = t("chats.plan.meNoFace")
            for (x in listOf(-12f, 11f, -8f, 6f, -3f, 0f)) shake.animateTo(x, tween(64))
            return
        }
        feel.performHapticFeedback(HapticFeedbackType.Confirm)
        onFace(face.code.toFloatArray(), shown)
    }
    fun upright(bytes: ByteArray): Bitmap? = runCatching {
        android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size, android.graphics.BitmapFactory.Options().apply { inJustDecodeBounds = true; android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size, this); inSampleSize = max(1, max(outWidth, outHeight) / 1400); inJustDecodeBounds = false })?.let { b ->
            val turn = when (android.media.ExifInterface(java.io.ByteArrayInputStream(bytes)).getAttributeInt(android.media.ExifInterface.TAG_ORIENTATION, 1)) { 6 -> 90f; 3 -> 180f; 8 -> 270f; else -> 0f }
            if (turn == 0f) b else Bitmap.createBitmap(b, 0, 0, b.width, b.height, android.graphics.Matrix().apply { postRotate(turn) }, true)
        }
    }.getOrNull()
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) scope.launch { read(withContext(Dispatchers.IO) { app.parley.android.data.Photos.decode(context, uri, 1400) }, false) }
    }
    val ready = lens != null && !refused && (lens.live || ShotCamera.pretend != null)
    Column(Modifier.fillMaxSize().padding(start = 24.dp, end = 24.dp, top = 72.dp, bottom = app.parley.android.ui.components.pageFoot() + 22.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Txt(t("chats.plan.meSelfie"), P.type.largeTitle.copy(fontSize = 26.sp, lineHeight = 30.sp, letterSpacing = (-0.6).sp, lineBreak = androidx.compose.ui.text.style.LineBreak.Heading), weight = FontWeight.Bold, align = TextAlign.Center, modifier = Modifier.widthIn(max = 300.dp))
        Txt(t("chats.plan.mePrivate"), P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp, lineBreak = androidx.compose.ui.text.style.LineBreak.Heading), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.widthIn(max = 300.dp).padding(top = 8.dp))
        BoxWithConstraints(Modifier.weight(1f).fillMaxWidth().padding(vertical = 20.dp), contentAlignment = Alignment.Center) {
            val d = minOf(maxWidth, maxHeight - 20.dp, 300.dp)
            val spin = if (busy && !still) rememberInfiniteTransition(label = "ring").animateFloat(0f, 360f, infiniteRepeatable(tween(900, easing = LinearEasing)), label = "ring") else null
            Box(
                Modifier.size(d).graphicsLayer { val s = 0.7f + 0.3f * come.value; scaleX = s; scaleY = s; alpha = come.value.coerceIn(0f, 1f); translationX = shake.value.dp.toPx() }
                    .drawBehind {
                        val w = 3.dp.toPx(); val r = size.minDimension / 2 + 8.dp.toPx()
                        if (!busy) drawCircle(c.foreground.copy(alpha = 0.12f), r, style = Stroke(w))
                        else drawArc(Brush.sweepGradient(listOf(Color.Transparent, c.foreground)), spin?.value ?: 0f, 350f, false, Offset(size.width / 2 - r, size.height / 2 - r), Size(r * 2, r * 2), style = Stroke(w, cap = StrokeCap.Round))
                    }
                    .clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)).sheen(busy),
                contentAlignment = Alignment.Center,
            ) {
                if (!ready && !busy) Icon(Lucide.scanFace, c.foreground.copy(alpha = 0.35f), size = 100.dp, stroke = 1.6f)
                LensView(lens, Modifier.fillMaxSize())
                held?.let { Image(it, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }
            }
        }
        Txt(note.orEmpty(), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), weight = FontWeight.Medium, align = TextAlign.Center, modifier = Modifier.height(38.dp))
        Box(Modifier.widthIn(max = 320.dp).fillMaxWidth()) {
            CircleButton(Lucide.imagePlus, t("chats.plan.photos"), Modifier.align(Alignment.CenterStart), enabled = !busy) { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }
            Shutter(t("chats.plan.meSelfie"), ready && !busy, Modifier.align(Alignment.Center), c.foreground, size = 76.dp, busy = busy) {
                val l = lens ?: return@Shutter
                feel.performHapticFeedback(HapticFeedbackType.LongPress)
                scope.launch { val b = l.shoot(); read(if (b == null) null else withContext(Dispatchers.Default) { upright(b) }, true) }
            }
        }
    }
}

// ---------- The look ----------

private const val COLS = 4
private enum class End { Looking, Found, None, Failed }
private class Flown(val img: ImageBitmap, val from: Offset) { val k = Animatable(0f) }

@Composable
private fun Look(a: AlbumOf, me: FloatArray, face: ImageBitmap, onAgain: () -> Unit, onDone: (FaceMatch.Mine) -> Unit) {
    val context = LocalContext.current
    val c = P.colors
    val ground = if (c.dark) c.card else c.background
    val scope = rememberCoroutineScope()
    val feel = LocalHapticFeedback.current
    val still = LocalReduceMotion.current
    // Scattered, so the looking runs over everyone's photos and not one person's after another's.
    val order = remember(a) { a.photos.sortedBy { it.id } }
    val place = remember(order) { order.withIndex().associate { it.value.id to it.index } }
    val state = remember { mutableStateMapOf<String, Boolean>() }
    var done by remember { mutableIntStateOf(0) }
    var hits by remember { mutableIntStateOf(0) }
    var end by remember { mutableStateOf(End.Looking) }
    var run by remember { mutableIntStateOf(0) }
    val flights = remember { mutableStateListOf<Flown>() }
    val beat = remember { Animatable(if (still) 1f else 1.4f) }
    LaunchedEffect(Unit) { beat.animateTo(1f, spring(0.7f, 160f)) }
    val row = min(done / COLS, (order.size - 1) / COLS)
    val climb by animateFloatAsState(row.toFloat(), tween(700, easing = CubicBezierEasing(0.3f, 0.7f, 0.2f, 1f)), label = "climb")
    LaunchedEffect(run) {
        val began = android.os.SystemClock.uptimeMillis()
        val told = java.util.concurrent.ConcurrentLinkedQueue<Pair<String, Boolean>>()
        // Told one after another, never in a burst: a small album would be over before it was seen.
        val gap = (2600L / max(1, order.size)).coerceIn(12, 150)
        var over = false
        val teller = launch {
            while (true) {
                val next = told.poll()
                if (next == null) { if (over) break; delay(24); continue }
                state[next.first] = next.second
                done++
                if (next.second) { hits++; feel.performHapticFeedback(HapticFeedbackType.TextHandleMove) }
                delay(gap)
            }
        }
        val album = if (!FaceMatch.open(context)) null else FaceMatch.look(a.id, a.key, order.map { it.id }, me, null) { id, hit -> told += id to hit }
        over = true
        teller.join()
        if (album == null) { end = End.Failed; return@LaunchedEffect }
        FaceMatch.keep(context, a.id, album)
        delay((2000 - (android.os.SystemClock.uptimeMillis() - began)).coerceAtLeast(700))
        hits = album.mine.size
        if (album.mine.isEmpty() && album.maybe.isEmpty()) { end = End.None; feel.performHapticFeedback(HapticFeedbackType.Reject); return@LaunchedEffect }
        end = End.Found
        feel.performHapticFeedback(HapticFeedbackType.Confirm)
        delay(if (still) 400 else 1050)
        onDone(album)
    }
    val over = end != End.Looking
    val calm by animateFloatAsState(if (over) 1f else 0f, tween(600), label = "calm")
    BoxWithConstraints(Modifier.fillMaxSize().testTag("me-look")) {
        val dens = androidx.compose.ui.platform.LocalDensity.current
        val w = with(dens) { maxWidth.toPx() }; val h = with(dens) { maxHeight.toPx() }
        val gapPx = with(dens) { 6.dp.toPx() }; val edge = with(dens) { 8.dp.toPx() }
        val cell = (w - 2 * edge - (COLS - 1) * gapPx) / COLS
        val heart = Offset(w / 2, h * 0.43f)
        fun spot(i: Int) = Offset(edge + (i % COLS) * (cell + gapPx), h * 0.5f - cell * 0.5f + (i / COLS - climb) * (cell + gapPx))
        // The wall: it climbs as it is read, each photo lit as it is, the ones with me in keeping their colour.
        val beam = if (!over && !still) rememberInfiniteTransition(label = "beam").animateFloat(0f, 1f, infiniteRepeatable(tween(1900, easing = SWEEP)), label = "beam") else null
        Box(Modifier.fillMaxSize().graphicsLayer { alpha = 1f - 0.75f * calm }.drawWithContent {
            drawContent()
            if (beam != null) {
                val tail = size.height * 0.3f; val y = (size.height + tail) * beam.value
                drawRect(Brush.verticalGradient(0f to Color.Transparent, 0.95f to Color.White.copy(alpha = if (c.dark) 0.16f else 0.5f), 0.985f to Color.White.copy(alpha = if (c.dark) 0.5f else 0.95f), 1f to Color.Transparent, startY = y - tail, endY = y), Offset(0f, y - tail), Size(size.width, tail), blendMode = if (c.dark) BlendMode.Plus else BlendMode.Softlight)
            }
        }) {
            val first = max(0, row - 4) * COLS
            for (i in first until min(order.size, (row + 7) * COLS)) {
                val p = order[i]
                key(p.id) {
                    val img = PlanPhotos.rememberSmall(a.id, a.key, p.id)
                    val said = state[p.id]
                    val colour by animateFloatAsState(if (said == true) 1f else if (said == false) 0f else 0.35f, tween(500), label = "colour")
                    val faint by animateFloatAsState(if (said == true) 1f else if (said == false) 0.22f else 0.6f, tween(500), label = "faint")
                    val lit = remember { Animatable(0f) }
                    LaunchedEffect(said) {
                        if (said == null || still) return@LaunchedEffect
                        if (said && img != null) { val f = Flown(img, spot(i)); flights += f; launch { f.k.animateTo(1f, tween(820, easing = CubicBezierEasing(0.4f, 0.1f, 0.2f, 1f))); flights -= f; beat.animateTo(1.07f, tween(110)); beat.animateTo(1f, spring(0.6f, 320f)) } }
                        lit.snapTo(0.75f); lit.animateTo(0f, tween(520))
                    }
                    Box(
                        Modifier.offset { spot(place[p.id]!!).let { IntOffset(it.x.roundToInt(), it.y.roundToInt()) } }.size(with(dens) { cell.toDp() })
                            .graphicsLayer { alpha = faint; val s = if (said == false) 0.96f else 1f; scaleX = s; scaleY = s; shape = RoundedCornerShape(14.dp); clip = true }
                            .filled(img, c.foreground.copy(alpha = 0.06f)) { colour }
                            .drawWithContent {
                                drawContent()
                                if (lit.value > 0f) drawRect(Color.White, alpha = lit.value)
                                if (said == true) drawRoundRect(Color.White, cornerRadius = androidx.compose.ui.geometry.CornerRadius(14.dp.toPx()), style = Stroke(5.dp.toPx()))
                            },
                    )
                }
            }
        }
        // The ground again round the middle, the top and the foot, so what is written is read.
        Box(Modifier.fillMaxSize().drawBehind {
            val r = size.width * 0.74f
            drawRect(Brush.radialGradient(0.36f to ground, 0.58f to ground.copy(alpha = 0.78f), 1f to ground.copy(alpha = 0f), center = Offset(size.width / 2, size.height * 0.48f), radius = r))
            drawRect(Brush.verticalGradient(0f to ground, 0.22f to ground.copy(alpha = 0f), 0.72f to ground.copy(alpha = 0f), 0.94f to ground))
        })
        for (f in flights.toList()) Box(Modifier.fillMaxSize().drawBehind {
            // A photo one is in, up out of the wall and into the selfie.
            val k = f.k.value
            val up = min(1f, k / 0.34f); val go = ((k - 0.34f) / 0.66f).coerceIn(0f, 1f)
            val mid = f.from + Offset(cell / 2, cell / 2)
            val at = mid + Offset(0f, -18.dp.toPx()) * up + (heart - mid) * (go * go * (3 - 2 * go))
            val s = cell * (1f + 0.24f * up) * (1f - 0.68f * go)
            val side = min(f.img.width, f.img.height)
            val round = androidx.compose.ui.graphics.Path().apply { addRoundRect(androidx.compose.ui.geometry.RoundRect(androidx.compose.ui.geometry.Rect(at.x - s / 2, at.y - s / 2, at.x + s / 2, at.y + s / 2), androidx.compose.ui.geometry.CornerRadius(14.dp.toPx()))) }
            drawContext.canvas.save(); drawContext.canvas.clipPath(round)
            drawImage(f.img, IntOffset((f.img.width - side) / 2, (f.img.height - side) / 2), IntSize(side, side), IntOffset((at.x - s / 2).roundToInt(), (at.y - s / 2).roundToInt()), IntSize(s.roundToInt().coerceAtLeast(1), s.roundToInt().coerceAtLeast(1)), alpha = if (k > 0.94f) (1f - k) / 0.06f else 1f)
            drawContext.canvas.restore()
        })
        // The selfie, and round it how far the looking has come.
        val share by animateFloatAsState(if (end == End.Found) 1f else done.toFloat() / max(1, order.size), tween(500), label = "share")
        val big by animateFloatAsState(if (end == End.Found) 1.08f else 1f, spring(0.6f, 200f), label = "big")
        Box(Modifier.offset { IntOffset((heart.x - 98.dp.toPx()).roundToInt(), (heart.y - 98.dp.toPx()).roundToInt()) }.size(196.dp).graphicsLayer { val s = beat.value * big; scaleX = s; scaleY = s }.drawBehind {
            val s = 6.dp.toPx(); val r = 86.dp.toPx(); val tl = Offset(size.width / 2 - r, size.height / 2 - r)
            drawCircle(c.foreground.copy(alpha = 0.13f), r, style = Stroke(s))
            drawArc(c.foreground, -90f, 360f * share.coerceIn(0.001f, 1f), false, tl, Size(r * 2, r * 2), style = Stroke(s, cap = StrokeCap.Round))
        }, contentAlignment = Alignment.Center) {
            Image(face, null, Modifier.size(160.dp).clip(CircleShape).sheen(!over), contentScale = ContentScale.Crop)
            androidx.compose.animation.AnimatedVisibility(hits > 0 || end == End.Found, Modifier.align(Alignment.BottomEnd).padding(end = 4.dp, bottom = 8.dp), enter = scaleIn(spring(0.55f, 420f)) + fadeIn()) {
                Box(Modifier.height(44.dp).widthIn(min = 44.dp).metal(c, CircleShape).padding(horizontal = 12.dp), contentAlignment = Alignment.Center) {
                    if (hits > 0) RollingText(Fmt.number(hits), P.type.body.copy(fontSize = 17.sp), c.metalText) else Icon(Lucide.check, c.metalText, size = 20.dp, stroke = 2.8f)
                }
            }
        }
        Column(Modifier.fillMaxWidth().offset { IntOffset(0, (heart.y + 122.dp.toPx()).roundToInt()) }.padding(horizontal = 32.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            AnimatedContent(end, transitionSpec = { (fadeIn(tween(220)) + slideInVertically(tween(260)) { it / 4 }) togetherWith fadeOut(tween(160)) }, label = "said") { e ->
                Txt(t(when (e) { End.Looking -> "chats.plan.meLooking"; End.Found -> "chats.plan.me"; End.None -> "chats.plan.meNone"; End.Failed -> "chats.plan.failed" }), P.type.title.copy(fontSize = 22.sp, lineHeight = 27.sp, letterSpacing = (-0.4).sp), weight = FontWeight.Bold, align = TextAlign.Center, modifier = Modifier.fillMaxWidth())
            }
            if (!over) Txt(Fmt.number(done) + " / " + Fmt.number(order.size), P.type.body.copy(fontSize = 15.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, weight = FontWeight.Medium, modifier = Modifier.padding(top = 4.dp))
        }
        AnimatedVisibility(end == End.None || end == End.Failed, Modifier.align(Alignment.BottomCenter), enter = fadeIn() + slideInVertically { it / 2 }) {
            Button(t(if (end == End.Failed) "settings.bump.again" else "media.scan.retake"), Modifier.fillMaxWidth().padding(start = 24.dp, end = 24.dp, bottom = app.parley.android.ui.components.pageFoot() + 22.dp)) {
                if (end == End.None) onAgain() else { state.clear(); done = 0; hits = 0; end = End.Looking; run++ }
            }
        }
    }
}

// ---------- Is this you? ----------

/** The faces it wasn't sure of, likeliest first: each big, in a circle. The answer teaches the album. */
@Composable
internal fun MeAsk(a: AlbumOf, list: List<FaceMatch.Asked>, onAnswer: (String, Boolean) -> Unit, onClose: () -> Unit) {
    val c = P.colors
    val scope = rememberCoroutineScope()
    val feel = LocalHapticFeedback.current
    val asked = remember { list }
    var i by remember { mutableIntStateOf(0) }
    var way by remember { mutableIntStateOf(1) }
    val up = remember { Animatable(0f) }
    LaunchedEffect(Unit) { up.animateTo(1f, spring(0.88f, 260f)) }
    val leave: () -> Unit = { scope.launch { up.animateTo(0f, spring(1f, 380f)); onClose() } }
    BackHandler { leave() }
    fun say(yes: Boolean) {
        val now = asked.getOrNull(i) ?: return
        feel.performHapticFeedback(if (yes) HapticFeedbackType.Confirm else HapticFeedbackType.TextHandleMove)
        way = if (yes) 1 else -1
        onAnswer(now.id, yes)
        i++
        if (i >= asked.size) scope.launch { delay(260); leave() }
    }
    Column(
        Modifier.fillMaxSize().graphicsLayer { translationY = (1f - up.value) * size.height }.background(if (c.dark) c.card else c.background).pointerInput(Unit) { detectTapGestures { } }.padding(bottom = app.parley.android.ui.components.pageFoot() + 22.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Row(Modifier.fillMaxWidth().padding(14.dp)) { CircleButton(Lucide.x, t("common.close"), onClick = leave) }
        Txt(t("chats.plan.meAsk"), P.type.largeTitle.copy(fontSize = 26.sp, lineHeight = 31.sp, letterSpacing = (-0.6).sp), weight = FontWeight.Bold, align = TextAlign.Center)
        Txt(Fmt.number(min(i + 1, asked.size)) + " / " + Fmt.number(asked.size), P.type.body.copy(fontSize = 15.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, weight = FontWeight.Medium, modifier = Modifier.padding(top = 4.dp))
        Box(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
            AnimatedContent(i, transitionSpec = { (fadeIn(tween(220)) + scaleIn(spring(0.74f, 260f), 0.7f)) togetherWith (fadeOut(tween(260)) + androidx.compose.animation.slideOutHorizontally(tween(300)) { it * way }) }, contentAlignment = Alignment.Center, label = "face") { n ->
                val q = asked.getOrNull(n)
                val whole = PlanPhotos.remember(a.id, a.key, q?.id)
                Box(Modifier.size(250.dp).clip(CircleShape).background(c.foreground.copy(alpha = if (q == null) 0f else 0.07f)).drawBehind {
                    if (whole == null || q == null) return@drawBehind
                    // The face with some room round it.
                    val k = size.width / max(q.w * whole.width * 1.9f, q.h * whole.height * 1.6f)
                    val at = Offset(size.width / 2 - (q.x + q.w / 2) * whole.width * k, size.height / 2 - (q.y + q.h / 2) * whole.height * k)
                    drawImage(whole, dstOffset = IntOffset(at.x.roundToInt(), at.y.roundToInt()), dstSize = IntSize((whole.width * k).roundToInt(), (whole.height * k).roundToInt()), filterQuality = androidx.compose.ui.graphics.FilterQuality.Medium)
                })
            }
        }
        Row(Modifier.widthIn(max = 380.dp).fillMaxWidth().padding(horizontal = 24.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Button(t("chats.plan.meNo"), Modifier.weight(1f), kind = ButtonKind.Glass) { say(false) }
            Button(t("chats.plan.meYes"), Modifier.weight(1f)) { say(true) }
        }
    }
}
