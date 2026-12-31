package app.parley.android.ui.pdf

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.AnimationState
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateDecay
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.splineBasedDecay
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.calculateCentroid
import androidx.compose.foundation.gestures.calculatePan
import androidx.compose.foundation.gestures.calculateZoom
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.positionChanged
import androidx.compose.ui.input.pointer.util.VelocityTracker
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.scrollBy
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ai.PdfAsk
import app.parley.android.ai.PdfHit
import app.parley.android.ai.penOver
import app.parley.android.data.Documents
import app.parley.android.data.PdfPages
import app.parley.android.data.t
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.StateRing
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.ground
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.collectLatest
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import kotlin.math.abs

private val Travel = CubicBezierEasing(0.4f, 0f, 0.1f, 1f)
private const val MOST = 4f

/** Where the pages are looked at from: how near, and which part. A glide or a throw is let go of the moment a finger lands. */
private class View(val sizes: List<Pair<Int, Int>>, private val scope: CoroutineScope, private val dp: Float) {
    var W by mutableFloatStateOf(1f)
    var H by mutableFloatStateOf(1f)
    var top = 0f
    var foot = 0f
    var z by mutableFloatStateOf(1f)
    var x by mutableFloatStateOf(0f)
    var y by mutableFloatStateOf(0f)
    private var going: Job? = null

    private val side = 12 * dp
    private val gap = 12 * dp
    val wide get() = (W - side * 2).coerceAtMost(860 * dp)
    fun tall(i: Int) = wide * sizes[i].second / sizes[i].first
    private var tops by mutableStateOf(FloatArray(sizes.size))
    private var whole = 0f
    fun lay() { var at = side; tops = FloatArray(sizes.size) { i -> at.also { at += tall(i) + gap } }; whole = at - gap + side; hold() }
    fun left() = x + (W - wide) / 2 * z
    fun topOf(i: Int) = y + tops[i] * z
    fun seen(i: Int) = topOf(i) < H && topOf(i) + tall(i) * z > 0
    /** The page in the middle of the screen. */
    val now: Int get() { val m = top + (H - top) / 2; return sizes.indices.firstOrNull { topOf(it) + tall(it) * z + gap / 2 * z > m } ?: sizes.lastIndex }

    private fun inX(v: Float, z: Float) = if (z <= 1f) (W - W * z) / 2 else v.coerceIn(W - W * z, 0f)
    private fun inY(v: Float, z: Float) = if (whole * z <= H - top - foot) top else v.coerceIn(H - foot - whole * z, top)
    fun hold() { x = inX(x, z); y = inY(y, z) }
    fun stop() { going?.cancel() }
    fun by(pan: Offset, zoom: Float, at: Offset) {
        val n = (z * zoom).coerceIn(1f, MOST)
        val k = n / z
        x = inX(at.x - (at.x - x) * k + pan.x, n); y = inY(at.y - (at.y - y) * k + pan.y, n); z = n
    }
    fun fling(vx: Float, vy: Float) {
        stop()
        val decay = splineBasedDecay<Float>(androidx.compose.ui.unit.Density(dp))
        going = scope.launch {
            if (z > 1f && abs(vx) > 60 * dp) launch { AnimationState(x, vx).animateDecay(decay) { val v = inX(value, z); x = v; if (v != value) cancelAnimation() } }
            AnimationState(y, vy).animateDecay(decay) { val v = inY(value, z); y = v; if (v != value) cancelAnimation() }
        }
    }
    fun glide(n: Float, tx: Float, ty: Float, ms: Int, still: Boolean) {
        stop()
        val ex = inX(tx, n); val ey = inY(ty, n)
        if (still) { z = n; x = ex; y = ey; return }
        going = scope.launch {
            val z0 = z; val x0 = x; val y0 = y
            Animatable(0f).animateTo(1f, tween(ms, easing = Travel)) {
                // One point of the page is held as it grows, so it travels in a line rather than in a curve.
                val k = value; val nz = z0 + (n - z0) * k
                val f = if (abs(n - z0) < 0.001f) k else (nz - z0) / (n - z0) * n / nz
                z = nz; x = x0 + (ex - x0) * f.coerceIn(0f, 1f); y = y0 + (ey - y0) * f.coerceIn(0f, 1f)
            }
            z = n; x = ex; y = ey
        }
    }
    fun near(at: Offset, still: Boolean) { val n = if (z > 1.05f) 1f else 2.5f; val k = n / z; glide(n, at.x - (at.x - x) * k, at.y - (at.y - y) * k, 300, still) }
    /** A place on a page: near enough to read, a little above the middle. One far off is jumped most of the way to. */
    fun show(h: PdfHit, still: Boolean) {
        val i = (h.page - 1).coerceIn(sizes.indices)
        val b = h.mark.ifEmpty { h.line }
        if (b.isEmpty()) return
        val letter = b.minOf { it.h } / 10000f * tall(i)
        val long = (b.maxOf { it.x + it.w } - b.minOf { it.x }) / 10000f * wide
        val n = minOf(maxOf(14.5f * dp / letter, 1f), W * 0.9f / long.coerceAtLeast(1f), 2f).coerceAtLeast(1f)
        val mx = (b.minOf { it.x } + b.maxOf { it.x + it.w }) / 20000f * wide + (W - wide) / 2
        val my = (b.minOf { it.y } + b.maxOf { it.y + it.h }) / 20000f * tall(i) + tops[i]
        val ty = top + (H - top) * 0.36f - my * n
        val far = ty - y
        if (abs(far) > H * 1.5f) y = inY(ty - (if (far > 0) 1 else -1) * H * 1.2f, z)
        glide(n, W / 2 - mx * n, ty, 620, still)
    }
}

/**
 * A PDF from a chat, read in Parley: its pages in a column, pinched and thrown about, drawn sharp by Android on this phone; and a
 * question asked of it, the pages moving to the answer and a highlighter drawn over it (document-viewer.tsx).
 */
@Composable
fun PdfScreen(nav: Navigator, r: Route.Pdf) {
    val c = P.colors
    val ctx = LocalContext.current
    var file by remember { mutableStateOf<File?>(null) }
    var doc by remember { mutableStateOf<PdfPages?>(null) }
    LaunchedEffect(r.messageId) {
        val f = PdfAsk.file(ctx, r.messageId, r.src, r.name)
        if (f == null) { Toasts.show(t("thread.native.docFailed")); nav.pop(); return@LaunchedEffect }
        val d = PdfPages.open(f)?.takeIf { it.sizes.isNotEmpty() }
        // One Android can't draw (locked with a password, say) goes to an app that may.
        if (d == null) { nav.pop(); if (!Documents.open(ctx, f, "application/pdf")) Toasts.show(t("thread.native.noApp")); return@LaunchedEffect }
        file = f; doc = d
    }
    DisposableEffect(Unit) { onDispose { doc?.let { d -> CoroutineScope(Dispatchers.IO).launch { d.close() } } } }
    val scope = rememberCoroutineScope()
    val dp = LocalDensity.current.density
    val d = doc
    val view = remember(d) { d?.let { View(it.sizes, scope, dp) } }
    val page by remember(view) { derivedStateOf { view?.now ?: 0 } }
    var spot by remember { mutableStateOf(r.at) }
    val still = LocalReduceMotion.current

    Box(Modifier.fillMaxSize().ground(c)) {
        if (d == null || view == null) Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { StateRing(null, c.mutedForeground, 26.dp) }
        else Pages(d, view, spot, still)
        Column(Modifier.fillMaxWidth().windowInsetsPadding(WindowInsets.statusBars)) {
            Row(Modifier.fillMaxWidth().padding(horizontal = 8.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                CircleButton(Lucide.arrowLeft, t("common.back")) { nav.pop() }
                Box(Modifier.weight(1f).padding(horizontal = 8.dp), contentAlignment = Alignment.Center) {
                    Column(Modifier.liquidGlass(c, RoundedCornerShape(22.dp)).heightIn(min = 44.dp).padding(horizontal = 16.dp, vertical = 5.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                        Txt(r.name.removeSuffix(".pdf"), P.type.callout.copy(fontSize = 14.5.sp), weight = FontWeight.SemiBold, maxLines = 1)
                        if (d != null) Txt(t("thread.pdf.pageOf", "n" to (page + 1).toString(), "count" to d.sizes.size.toString()), P.type.caption.copy(fontSize = 12.sp), color = c.mutedForeground, maxLines = 1)
                    }
                }
                CircleButton(Lucide.externalLink, t("thread.doc.openElsewhere"), enabled = file != null) { file?.let { if (!Documents.open(ctx, it, "application/pdf")) Toasts.show(t("thread.native.noApp")) } }
            }
        }
        if (view != null) file?.let { f -> AskBar(f, Modifier.align(Alignment.BottomCenter)) { spot = it } }
    }
}

@Composable
private fun Pages(doc: PdfPages, v: View, spot: PdfHit?, still: Boolean) {
    val pics = remember(doc) { androidx.compose.runtime.mutableStateMapOf<Int, ImageBitmap>() }
    val density = LocalDensity.current
    val bars = WindowInsets.statusBars.getTop(density) + with(density) { 64.dp.toPx() }
    val foot = WindowInsets.navigationBars.getBottom(density) + with(density) { 76.dp.toPx() }
    val pen = remember { Animatable(0f) }
    val rtl = remember(spot) { spot != null && Regex("[\\u0590-\\u08ff\\ufb1d-\\ufefc]").containsMatchIn(spot.text) }
    BoxWithConstraints(Modifier.fillMaxSize().clipToBounds()) {
        val W = constraints.maxWidth.toFloat(); val H = constraints.maxHeight.toFloat()
        val laid = remember(v, W, H) { v.W = W; v.H = H; v.top = bars; v.foot = foot; v.lay(); true }
        LaunchedEffect(spot, laid) {
            if (spot == null) return@LaunchedEffect
            pen.snapTo(if (still) 9000f else 0f)
            v.show(spot, still)
            kotlinx.coroutines.delay(if (still) 0 else 480)
            pen.animateTo(9000f, tween(9000, easing = LinearEasing))
        }
        // Each page in sight, and the one either side, drawn at the size it is looked at; the rest are let go of.
        LaunchedEffect(v, W) {
            snapshotFlow { Triple(doc.sizes.indices.filter(v::seen), if (v.z < 1.3f) 1f else if (v.z < 2.1f) 2f else 3f, Unit) }.collectLatest { (seen, near) ->
                val first = seen.firstOrNull() ?: return@collectLatest
                val want = seen + listOf(seen.last() + 1, first - 1).filter { it in doc.sizes.indices }
                pics.keys.filter { it !in want }.forEach { pics.remove(it) }
                for (i in want) {
                    val wide = (v.wide * if (i in seen) near else 1f).toInt()
                    val have = pics[i]
                    if (have != null && have.width >= wide * 0.7f && have.width <= wide * 1.5f) continue
                    if (have != null) kotlinx.coroutines.delay(120)
                    doc.draw(i, wide)?.let { pics[i] = it.asImageBitmap() }
                }
            }
        }
        val names = t("thread.pdf.pages.page", "n" to (v.now + 1).toString())
        Canvas(
            Modifier.fillMaxSize().testTag("pdf-pages").semantics { contentDescription = names; scrollBy { dx, dy -> v.by(Offset(-dx, -dy), 1f, Offset.Zero); true } }
                .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.Offscreen }
                .pointerInput(v) {
                    var last = 0L; var where = Offset.Zero
                    awaitEachGesture {
                        val down = awaitFirstDown()
                        v.stop()
                        val speed = VelocityTracker()
                        speed.addPosition(down.uptimeMillis, down.position)
                        var moved = false; var many = false; var far = Offset.Zero; var up = down.uptimeMillis
                        while (true) {
                            val e = awaitPointerEvent()
                            up = e.changes[0].uptimeMillis
                            val on = e.changes.filter { it.pressed }
                            if (on.isEmpty()) break
                            if (on.size > 1) many = true
                            val pan = e.calculatePan(); val zoom = e.calculateZoom()
                            far += pan
                            if (!moved && (far.getDistance() > viewConfiguration.touchSlop || many)) moved = true
                            if (moved) { v.by(pan, zoom, e.calculateCentroid(useCurrent = false).takeIf { it != Offset.Unspecified } ?: on[0].position); e.changes.forEach { if (it.positionChanged()) it.consume() } }
                            if (on.size == 1) speed.addPosition(on[0].uptimeMillis, on[0].position) else speed.resetTracking()
                        }
                        if (moved) { last = 0; val s = speed.calculateVelocity(); v.fling(s.x, s.y) }
                        else if (up - down.uptimeMillis < 300) {
                            if (up - last < 350 && (where - down.position).getDistance() < 30.dp.toPx()) { last = 0; v.near(down.position, still) } else { last = up; where = down.position }
                        }
                    }
                },
        ) {
            val round = CornerRadius(6.dp.toPx())
            for (i in doc.sizes.indices) {
                if (!v.seen(i)) continue
                val w = v.wide; val h = v.tall(i)
                withTransform({ translate(v.left(), v.topOf(i)); scale(v.z, v.z, Offset.Zero) }) {
                    for (k in 1..3) drawRoundRect(Color.Black.copy(alpha = 0.03f), Offset(-k * density.density, k * 1.6f * density.density), Size(w + 2 * k * density.density, h), round)
                    drawRoundRect(Color.White, size = Size(w, h), cornerRadius = round)
                    pics[i]?.let { drawImage(it, dstOffset = IntOffset.Zero, dstSize = IntSize(w.toInt(), h.toInt()), filterQuality = androidx.compose.ui.graphics.FilterQuality.Medium) }
                    if (spot != null && spot.page == i + 1) penOver(spot.line, spot.mark, spot.answer.isNotEmpty(), rtl, w, h, pen.value)
                }
            }
        }
    }
}

/** Ask this PDF: a pill at the foot that opens into a field; the answer stands over it in large letters as the pages move to it. */
@Composable
private fun AskBar(file: File, modifier: Modifier, onSpot: (PdfHit?) -> Unit) {
    val c = P.colors
    val scope = rememberCoroutineScope()
    val focus = LocalFocusManager.current
    val field = remember { FocusRequester() }
    var open by remember { mutableStateOf(false) }
    var q by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var said by remember { mutableStateOf<List<PdfHit>?>(null) }
    var k by remember { mutableIntStateOf(0) }
    var words by remember { mutableStateOf<uniffi.parley_core.PdfWords?>(null) }
    val picture = words?.why == "picture"
    LaunchedEffect(open) {
        if (!open) return@LaunchedEffect
        runCatching { field.requestFocus() }
        if (words == null) words = withContext(Dispatchers.IO) { uniffi.parley_core.pdfRead(file.absolutePath) }
    }
    fun close() { open = false; said = null; q = ""; focus.clearFocus(); onSpot(null) }
    BackHandler(open) { close() }
    fun ask() {
        val asked = q.trim()
        if (asked.isEmpty() || busy || picture) return
        busy = true
        focus.clearFocus()
        scope.launch {
            val w = words ?: withContext(Dispatchers.IO) { uniffi.parley_core.pdfRead(file.absolutePath) }.also { words = it }
            val hits = withContext(Dispatchers.IO) { org.json.JSONArray(uniffi.parley_core.pdfFind(asked, listOf(uniffi.parley_core.PdfAsked("", w.words)))) }
            said = (0 until hits.length()).map { i -> hits.getJSONObject(i).let { PdfHit.of(it).copy(page = it.getInt("page") + 1) } }
            k = 0; busy = false
            onSpot(said?.firstOrNull())
        }
    }
    Column(modifier.fillMaxWidth().windowInsetsPadding(WindowInsets.navigationBars).imePadding().padding(horizontal = 14.dp, vertical = 12.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
        val now = said?.getOrNull(k)
        val line = if (picture) t("thread.pdf.askPicture") else if (said != null && now == null) t("thread.pdf.askNone") else null
        AnimatedVisibility(open && (now != null || line != null), enter = fadeIn(tween(200)) + scaleIn(spring(0.85f, 420f), 0.95f), exit = fadeOut(tween(120))) {
            Row(Modifier.widthIn(max = 460.dp).fillMaxWidth().liquidGlass(c, RoundedCornerShape(24.dp)).padding(start = 18.dp, end = 10.dp, top = 12.dp, bottom = 12.dp).testTag("pdf-said"), verticalAlignment = Alignment.CenterVertically) {
                AnimatedContent(now to line, Modifier.weight(1f), transitionSpec = { fadeIn(tween(200)) togetherWith fadeOut(tween(100)) }, label = "said") { (h, l) ->
                    if (h == null) Txt(l ?: "", P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.Medium)
                    else Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Txt(
                            if (h.answer.isNotEmpty()) h.said else if (h.sure) h.text else t("thread.ai.pdfClosest"),
                            if (h.answer.isNotEmpty()) P.type.title.copy(fontSize = 23.sp, lineHeight = 28.sp, letterSpacing = (-0.4).sp) else P.type.body.copy(fontSize = 15.5.sp, lineHeight = 21.sp),
                            weight = if (h.answer.isNotEmpty()) FontWeight.SemiBold else FontWeight.Medium, maxLines = 3,
                        )
                        Txt(t("thread.pdf.pages.page", "n" to h.page.toString()), P.type.caption.copy(fontSize = 12.5.sp), color = c.mutedForeground)
                    }
                }
                if ((said?.size ?: 0) > 1) for (by in listOf(-1, 1)) {
                    Spacer(Modifier.size(6.dp))
                    CircleButton(if (by < 0) Lucide.chevronUp else Lucide.chevronDown, t(if (by < 0) "thread.pdf.find.previous" else "thread.pdf.find.next"), size = 36.dp, iconSize = 18.dp, enabled = k + by in said!!.indices) { k += by; onSpot(said!![k]) }
                }
            }
        }
        Box(Modifier.liquidGlass(c, RoundedCornerShape(26.dp)).animateContentSize(spring(dampingRatio = 0.86f, stiffness = 420f))) {
            if (!open) Row(Modifier.height(46.dp).press { open = true }.padding(horizontal = 18.dp).testTag("pdf-ask"), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(Lucide.sparkles, c.foreground, size = 17.dp, stroke = 2f)
                Txt(t("thread.pdf.ask"), P.type.callout.copy(fontSize = 15.sp), weight = FontWeight.SemiBold)
            } else Row(Modifier.widthIn(max = 460.dp).fillMaxWidth().height(52.dp).padding(horizontal = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(40.dp).semantics { contentDescription = t("common.close"); role = Role.Button }.press { close() }, contentAlignment = Alignment.Center) { Icon(Lucide.x, c.mutedForeground, size = 18.dp, stroke = 2f) }
                Box(Modifier.weight(1f).padding(horizontal = 6.dp), contentAlignment = Alignment.CenterStart) {
                    if (q.isEmpty()) Txt(t("thread.pdf.ask"), P.type.body, color = c.mutedForeground, maxLines = 1)
                    BasicTextField(
                        q, { q = it }, singleLine = true, textStyle = P.type.body.copy(color = c.foreground), cursorBrush = SolidColor(c.foreground),
                        keyboardOptions = KeyboardOptions(imeAction = ImeAction.Search), keyboardActions = KeyboardActions(onSearch = { ask() }),
                        modifier = Modifier.fillMaxWidth().focusRequester(field).semantics { contentDescription = t("thread.pdf.ask") },
                    )
                }
                val ok = q.isNotBlank() && !busy
                Box(Modifier.size(40.dp).semantics { contentDescription = t("thread.composer.send"); role = Role.Button }.press(enabled = ok) { ask() }.then(if (ok) Modifier.metal(c, CircleShape) else Modifier.clip(CircleShape)), contentAlignment = Alignment.Center) {
                    if (busy) StateRing(null, c.mutedForeground, 18.dp) else Icon(Lucide.send, if (ok) c.metalText else c.mutedForeground, size = 17.dp, stroke = 2f)
                }
            }
        }
    }
}
