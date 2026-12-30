package app.parley.android.ui.thread

import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.draw.drawBehind
import app.parley.android.ui.updates.glassDark
import app.parley.android.ui.components.glassSource
import app.parley.android.ui.components.fieldGlass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.clearGlass
import app.parley.android.ui.components.Stage
import app.parley.android.ui.components.hinted
import app.parley.android.data.t
import app.parley.android.ui.remembered
import android.graphics.Bitmap
import android.net.Uri
import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.blur
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.layout
import androidx.compose.foundation.gestures.transformable
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Photos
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
import uniffi.parley_core.MediaRef
import uniffi.parley_core.MessageRow
import kotlin.math.abs

/** A photo whole, for the viewer: tried again twice where the network drops it. Null where it can't be had. */
internal suspend fun wholePicture(src: String): Bitmap? {
    for (wait in longArrayOf(0L, 900L, 2500L)) {
        kotlinx.coroutines.delay(wait)
        ParleyApp.instance.repo.picture(src, maxSide = 4096)?.let { return it }
    }
    return null
}

/** One photo of an album in its bubble: its tiny preview at once, then the picture. */
@Composable
private fun AlbumTile(m: MessageRow, r: MediaRef, modifier: Modifier, more: Int, onOpen: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val thumb = remember(r.thumb) { if (r.thumb.isNotEmpty()) Photos.fromDataUrl(r.thumb) else null }
    val gate = rememberGate(m, r.src, "photos")
    val bmp by produceState<Bitmap?>(repo.cachedPicture(r.src), r.src, gate.waits) { if (value == null && !gate.waits) value = repo.picture(r.src, 900) }
    // Read as it is when tapped: the gesture below is set up once, before it is known whether the photo waits.
    val tap by androidx.compose.runtime.rememberUpdatedState({ if (gate.waits && !gate.asking && bmp == null) m.media.forEach { gate.load(it.src) } else onOpen() })
    Box(modifier.viewerSource(r.src, 6.dp).clip(RoundedCornerShape(4.dp)).background(P.colors.muted).pointerInput(r.src) { detectTapGestures(onTap = { tap() }) }, contentAlignment = Alignment.Center) {
        val b = bmp
        if (b != null) Image(b.remembered(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
        else if (thumb != null) Image(thumb.remembered(), null, Modifier.fillMaxSize().blur(12.dp), contentScale = ContentScale.Crop)
        else Icon(Lucide.image, P.colors.mutedForeground, size = 22.dp)
        if (gate.waits && !gate.asking && bmp == null && more == 0) LoadDisc(34.dp)
        else if (r.clip.isNotEmpty() && more == 0) PlayDisc(40.dp)
        if (r.clip.isNotEmpty() && more == 0) ClipLength(r.durationMs, Modifier.align(Alignment.BottomStart).padding(6.dp))
        if (more > 0) Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.45f)), contentAlignment = Alignment.Center) {
            Txt("+$more", P.type.title.copy(fontSize = 26.sp), color = Color.White, weight = FontWeight.SemiBold)
        }
    }
}

/** The play mark over a video's still. */
@Composable
internal fun PlayDisc(size: Dp) = Box(Modifier.size(size).clip(CircleShape).background(Color.Black.copy(alpha = 0.42f)), contentAlignment = Alignment.Center) {
    Icon(app.parley.android.ui.icons.LineIcon("play", "M8 5.5v13l10.5-6.5z"), Color.White, size = size * 0.48f, filled = true)
}

/** How long a video among photos is, at the corner of its still. */
@Composable
internal fun ClipLength(ms: Long, modifier: Modifier) = Row(
    modifier.clip(RoundedCornerShape(8.dp)).background(Color.Black.copy(alpha = 0.5f)).padding(horizontal = 6.dp, vertical = 2.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp),
) {
    Icon(Lucide.video, Color.White, size = 12.dp, stroke = 2f)
    if (ms > 0) (ms / 1000).toInt().coerceAtLeast(1).let { Txt("%d:%02d".format(it / 60, it % 60), P.type.caption.copy(fontFeatureSettings = "tnum"), color = Color.White) }
}

/**
 * An album in its bubble, as WhatsApp lays one out: two side by side, three as one wide over two, four or more as a square of
 * four with how many more on the last. Tapping a photo opens the album there.
 */
@Composable
fun AlbumBlock(m: MessageRow, maxWidth: Dp, onOpen: (String) -> Unit) {
    val items = m.media
    val gap = 3.dp
    val width = maxWidth - 6.dp
    val open = { k: Int -> onOpen("album:${m.id}:$k") }
    Box(Modifier.width(width).clip(LocalMediaShape.current)) {
        when (items.size) {
            2 -> Row(horizontalArrangement = Arrangement.spacedBy(gap)) {
                AlbumTile(m, items[0], Modifier.weight(1f).aspectRatio(0.8f), 0) { open(0) }
                AlbumTile(m, items[1], Modifier.weight(1f).aspectRatio(0.8f), 0) { open(1) }
            }
            3 -> Column(verticalArrangement = Arrangement.spacedBy(gap)) {
                AlbumTile(m, items[0], Modifier.fillMaxWidth().aspectRatio(1.6f), 0) { open(0) }
                Row(horizontalArrangement = Arrangement.spacedBy(gap)) {
                    AlbumTile(m, items[1], Modifier.weight(1f).aspectRatio(1f), 0) { open(1) }
                    AlbumTile(m, items[2], Modifier.weight(1f).aspectRatio(1f), 0) { open(2) }
                }
            }
            else -> Column(verticalArrangement = Arrangement.spacedBy(gap)) {
                for (row in 0 until 2) Row(horizontalArrangement = Arrangement.spacedBy(gap)) {
                    for (col in 0 until 2) {
                        val k = row * 2 + col
                        AlbumTile(m, items[k], Modifier.weight(1f).aspectRatio(1f), if (k == 3) items.size - 4 else 0) { open(k) }
                    }
                }
            }
        }
        if (m.mine && m.ticks == "sending") Box(Modifier.align(Alignment.Center)) { UploadRing(m.id) }
    }
}

/** The part of a page's picture that is the photo itself, its corners round. */
private class PhotoShape(val at: androidx.compose.ui.geometry.Rect, val r: Float) : androidx.compose.ui.graphics.Shape {
    override fun createOutline(size: androidx.compose.ui.geometry.Size, layoutDirection: androidx.compose.ui.unit.LayoutDirection, density: androidx.compose.ui.unit.Density) =
        androidx.compose.ui.graphics.Outline.Rounded(androidx.compose.ui.geometry.RoundRect(at, androidx.compose.ui.geometry.CornerRadius(r)))
}

/**
 * Photos full screen, laid out as Apple's Photos is: the photo between the bars, which of how many in plain words, and the strip of
 * them under it. Swipe between them, pinch or double-tap to zoom, tap for the photo alone on black, drag down to put it away.
 */
@Composable
fun AlbumViewer(items: List<MediaRef>, start: Int, whoAt: (Int) -> ViewerWho?, actsAt: (Int) -> ViewerActs = { ViewerActs() }, onClose: () -> Unit) {
    val pager = rememberPagerState(initialPage = start.coerceIn(0, (items.size - 1).coerceAtLeast(0))) { items.size }
    LaunchedEffect(pager.settledPage) { items.getOrNull(pager.settledPage)?.let { app.parley.android.data.DeviceMedia.opened(ParleyApp.instance, it.src) } }
    val drop = remember { Animatable(0f) }
    val scope = rememberCoroutineScope()
    var zoomed by remember { mutableStateOf(false) }
    var chrome by remember { mutableStateOf(true) }
    val repo = ParleyApp.instance.repo
    // It grows out of the one tapped, and whichever is showing goes back into its own place (FlyingPhoto), as one photo alone does.
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    val grow = remember { Animatable(if (still) 1f else 0f) }
    var flying by remember { mutableStateOf<Pair<String, Bitmap>?>(null) }
    var leaving by remember { mutableStateOf(false) }
    val density = androidx.compose.ui.platform.LocalDensity.current
    LaunchedEffect(Unit) {
        val src = items.getOrNull(pager.currentPage)?.src ?: return@LaunchedEffect grow.snapTo(1f)
        if (!still) {
            val b = repo.cachedPicture(src) ?: kotlinx.coroutines.withTimeoutOrNull(700) { repo.picture(src, 1600) }
            if (b != null) { flying = src to b; androidx.compose.runtime.withFrameNanos { }; ViewerFrom.out = src }
            grow.animateTo(1f, spring(dampingRatio = 0.9f, stiffness = 330f))
            flying = null
            ViewerFrom.out = null
        }
    }
    androidx.compose.runtime.DisposableEffect(Unit) { onDispose { ViewerFrom.out = null } }
    val shut: () -> Unit = {
        if (!leaving) {
            leaving = true
            val src = items.getOrNull(pager.currentPage)?.src.orEmpty()
            val b = repo.cachedPicture(src)
            if (still) onClose() else scope.launch {
                if (b != null) { flying = src to b; ViewerFrom.out = src }
                grow.animateTo(0f, spring(dampingRatio = 1f, stiffness = 420f))
                onClose()
            }
        }
    }
    BackHandler(onBack = shut)
    // The page whose video plays: the one opened, at once; another once its mark is tapped. Swiped away from, it stops.
    var playing by remember { mutableStateOf<Int?>(null) }
    LaunchedEffect(flying == null) { if (flying == null && grow.value > 0.5f && !leaving && items.getOrNull(pager.currentPage)?.clip?.isNotEmpty() == true) playing = pager.currentPage }
    LaunchedEffect(pager.settledPage) { if (playing != null && playing != pager.settledPage) playing = null }
    if (leaving && playing != null) playing = null
    val c = P.colors
    val fade = { (1f - abs(drop.value) / 900f).coerceIn(0f, 1f) * grow.value.coerceIn(0f, 1f) }
    val shown by androidx.compose.animation.core.animateFloatAsState(if (chrome) 1f else 0f, androidx.compose.animation.core.tween(240), label = "chrome")
    val ground = androidx.compose.ui.graphics.lerp(Color.Black, if (c.dark) Color.Black else c.background, shown)
    app.parley.android.ui.components.BarMarks(!c.dark && chrome)
    val strip = items.size > 1
    val (top, foot) = viewerRoom(strip)
    var here by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
    val round = with(density) { VIEW_CORNER.toPx() }
    Box(Modifier.fillMaxSize().onGloballyPositioned { here = androidx.compose.ui.geometry.Rect(it.positionInWindow(), androidx.compose.ui.geometry.Size(it.size.width.toFloat(), it.size.height.toFloat())) }.drawBehind { drawRect(ground.copy(alpha = fade())) }) {
        // The photo, seen through the glass of the keys over it.
        val behind = app.parley.android.ui.components.rememberGlassSource(ground)
        HorizontalPager(
            pager,
            Modifier.fillMaxSize().glassSource(behind).pointerInput(Unit) {
                detectVerticalDragGestures(onDragEnd = {
                    scope.launch {
                        if (abs(drop.value) > 180f) shut() else drop.animateTo(0f, spring(dampingRatio = 0.75f, stiffness = 500f))
                    }
                }) { change, dy -> if (!zoomed) { change.consume(); scope.launch { drop.snapTo(drop.value + dy) } } }
            }.graphicsLayer { translationY = drop.value; compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (flying != null) 0f else if (leaving) grow.value.coerceIn(0f, 1f) else 1f },
            userScrollEnabled = !zoomed,
            beyondViewportPageCount = 1,
            pageSpacing = 20.dp,
        ) { page ->
            val r = items[page]
            // Not here yet: its small blurred preview stands in its place, as in the chat. One that can't come says so and stops turning.
            var lost by remember(r.src) { mutableStateOf(false) }
            val bmp by produceState<Bitmap?>(repo.cachedPicture(r.src), r.src) { value = wholePicture(r.src) ?: value; lost = value == null }
            val soft = remember(r.thumb) { if (r.thumb.isNotEmpty()) Photos.fromDataUrl(r.thumb) else null }
            LaunchedEffect(lost, pager.settledPage) { if (lost && pager.settledPage == page) app.parley.android.ui.components.Toasts.show(t("errors.network")) }
            var scale by remember { mutableFloatStateOf(1f) }
            var pan by remember { mutableStateOf(androidx.compose.ui.geometry.Offset.Zero) }
            LaunchedEffect(pager.currentPage) { if (pager.currentPage != page) { scale = 1f; pan = androidx.compose.ui.geometry.Offset.Zero } }
            if (pager.currentPage == page) zoomed = scale > 1.01f
            val pinch = androidx.compose.foundation.gestures.rememberTransformableState { z, by, _ ->
                scale = (scale * z).coerceIn(1f, 6f)
                pan = if (scale > 1.01f) pan + by else androidx.compose.ui.geometry.Offset.Zero
            }
            Box(
                Modifier.fillMaxSize()
                    .pointerInput(r.src) { detectTapGestures(onTap = { chrome = !chrome }, onDoubleTap = { if (scale > 1.01f) { scale = 1f; pan = androidx.compose.ui.geometry.Offset.Zero } else scale = 2.5f }) }
                    .transformable(pinch, canPan = { scale > 1.01f }, lockRotationOnZoomPan = true),
                contentAlignment = Alignment.Center,
            ) {
                val b = bmp
                if (b == null) {
                    if (soft != null) Image(
                        soft.remembered(), null, contentScale = ContentScale.Crop,
                        modifier = Modifier.padding(top = with(density) { (top * shown).toDp() }, bottom = with(density) { (foot * shown).toDp() })
                            .aspectRatio(soft.width.toFloat() / soft.height.coerceAtLeast(1)).clip(RoundedCornerShape(VIEW_CORNER * shown)).blur(18.dp),
                    )
                    if (!lost) Spinner(if (soft != null || c.dark || !chrome) Color.White else c.foreground)
                    else if (soft == null) Icon(Lucide.image, if (c.dark || !chrome) Color.White.copy(alpha = 0.6f) else c.mutedForeground, size = 34.dp)
                } else Image(
                    b.remembered(), null, contentScale = ContentScale.Fit,
                    modifier = Modifier.fillMaxSize().layout { m, cons ->
                        // Between the bars while they show, the whole window once they are put away.
                        val a = (top * shown).toInt()
                        val z = (foot * shown).toInt()
                        val p = m.measure(androidx.compose.ui.unit.Constraints.fixed(cons.maxWidth, (cons.maxHeight - a - z).coerceAtLeast(1)))
                        layout(cons.maxWidth, cons.maxHeight) { p.place(0, a) }
                    }.graphicsLayer {
                        scaleX = scale; scaleY = scale; translationX = pan.x; translationY = pan.y
                        // Its own corners round, as the photo it grew from had, square only alone on black.
                        val f = fitted(b, size.width, size.height, 0f, 0f, 0f)
                        shape = PhotoShape(f, round * shown); clip = true
                    },
                )
                if (r.clip.isNotEmpty() && b != null) {
                    if (playing == page) Box(Modifier.fillMaxSize().padding(top = with(density) { (top * shown).toDp() }, bottom = with(density) { (foot * shown).toDp() }), contentAlignment = Alignment.Center) {
                        AlbumClip(r.clip, Modifier.aspectRatio(b.width.toFloat() / b.height.coerceAtLeast(1)).clip(RoundedCornerShape(VIEW_CORNER * shown))) { playing = null }
                    } else Box(Modifier.semantics { contentDescription = t("media.playVideo") }.press(scaleTo = 0.9f) { playing = page }) { PlayDisc(64.dp) }
                }
            }
        }
        flying?.let { (src, b) ->
            val at = ViewerFrom.rects[src]?.translate(-here.left, -here.top)?.takeIf { it.width > 4f && it.overlaps(androidx.compose.ui.geometry.Rect(0f, 0f, here.width, here.height)) }
            val corner = with(density) { (if (at != null) ViewerFrom.corners[src] ?: 15.dp else 24.dp).toPx() }
            val rest = { fitted(b, here.width, here.height, top, foot, shown).translate(0f, drop.value) }
            FlyingPhoto(b, { at ?: rest().let { f -> androidx.compose.ui.geometry.Rect(f.center.x - f.width * 0.42f, f.center.y - f.height * 0.42f, f.center.x + f.width * 0.42f, f.center.y + f.height * 0.42f) } }, rest, corner, { round * shown }, { grow.value })
        }
        val at = pager.currentPage
        val bars = Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = fade() * shown }
        if (shown > 0f) app.parley.android.ui.components.GlassOver(behind) {
            val acts = actsAt(at)
            ViewerTop(whoAt(at), acts.more, bars, shut)
            Box(Modifier.align(Alignment.BottomCenter)) {
                ViewerFoot(acts, items.getOrNull(at)?.src, bars, clip = items.getOrNull(at)?.clip.orEmpty(), count = if (strip) t("media.viewer.position", "index" to at + 1, "count" to items.size) else null, strip = if (strip) ({ FilmStrip(items, pager) }) else null)
            }
        }
    }
}

/**
 * Several photos and videos picked together, before they go: the one chosen large, the rest in a strip under it (tap one to see
 * it, the x on it to leave it out), and a caption. They go as one album.
 */
@Composable
fun AlbumSend(uris: List<Uri>, chatId: String, replyTo: String?, onDone: () -> Unit) {
    val context = LocalContext.current
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var picked by remember(uris) { mutableStateOf(uris) }
    var shown by remember { mutableStateOf(0) }
    var caption by remember { mutableStateOf("") }
    var sending by remember { mutableStateOf(false) }
    val kinds = remember(uris) { uris.associateWith { context.contentResolver.getType(it)?.startsWith("video/") == true } }
    BackHandler(onBack = onDone)
    LaunchedEffect(picked.size) { if (picked.isEmpty()) onDone() else if (shown > picked.lastIndex) shown = picked.lastIndex }
    val current = picked.getOrNull(shown)
    val behind = app.parley.android.ui.components.rememberGlassSource(Color.Black)
    Box(Modifier.fillMaxSize().background(Color.Black)) {
        Box(Modifier.fillMaxSize().glassSource(behind)) { if (current != null) {
            val big by produceState<Bitmap?>(null, current) {
                value = withContext(Dispatchers.Default) {
                    if (kinds[current] == true) app.parley.android.data.Videos.info(context, current)?.poster else Photos.decode(context, current, 1600)
                }
            }
            big?.let { Image(it.remembered(), null, contentScale = ContentScale.Fit, modifier = Modifier.fillMaxSize().padding(bottom = 150.dp).statusBarsPadding()) }
                ?: Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Spinner(Color.White) }
        } }
        app.parley.android.ui.components.GlassOver(behind) {
        Box(Modifier.statusBarsPadding().padding(12.dp).size(44.dp).glassDark(CircleShape).press(onClick = onDone), contentAlignment = Alignment.Center) {
            Icon(Lucide.x, Color.White, size = 20.dp, stroke = 2f)
        }
        Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().imePadding().navigationBarsPadding().padding(bottom = 12.dp)) {
            LazyRow(contentPadding = androidx.compose.foundation.layout.PaddingValues(horizontal = 12.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                itemsIndexed(picked, key = { _, u -> u.toString() }) { k, u ->
                    val small by produceState<Bitmap?>(null, u) {
                        value = withContext(Dispatchers.Default) { if (kinds[u] == true) app.parley.android.data.Videos.info(context, u)?.poster else Photos.decode(context, u, 200) }
                    }
                    Box(
                        Modifier.size(56.dp).clip(RoundedCornerShape(10.dp)).background(Color.White.copy(alpha = 0.12f))
                            .then(if (k == shown) Modifier.border(2.dp, Color.White, RoundedCornerShape(10.dp)) else Modifier)
                            .press(scaleTo = 0.94f) { shown = k },
                    ) {
                        small?.let { Image(it.remembered(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop) }
                        if (kinds[u] == true) Icon(Lucide.video, Color.White, size = 14.dp, stroke = 2f, modifier = Modifier.align(Alignment.BottomStart).padding(4.dp))
                        Box(
                            Modifier.align(Alignment.TopEnd).padding(3.dp).size(20.dp).clearGlass(CircleShape)
                                .semantics { contentDescription = t("chats.folders.leaveOut") }.press { picked = picked.filterIndexed { i, _ -> i != k } },
                            contentAlignment = Alignment.Center,
                        ) { Icon(Lucide.x, Color.White, size = 11.dp, stroke = 2.4f) }
                    }
                }
            }
            Spacer(Modifier.size(10.dp))
            Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp), verticalAlignment = Alignment.Bottom) {
                Row(Modifier.weight(1f).heightIn(min = 48.dp).glassDark(RoundedCornerShape(24.dp)).padding(horizontal = 18.dp, vertical = 13.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.weight(1f)) {
                        val hint = app.parley.android.ui.components.rememberHint()
                        if (caption.isEmpty()) hint.Show { Txt(t("thread.tray.caption"), P.type.body, color = Color.White.copy(alpha = 0.6f)) }
                        BasicTextField(caption, { caption = it }, textStyle = P.type.body.copy(color = Color.White), cursorBrush = SolidColor(Color.White), maxLines = 4, keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences), modifier = Modifier.hinted(hint).fillMaxWidth())
                    }
                }
                Spacer(Modifier.width(10.dp))
                Box(
                    Modifier.size(48.dp).metal(Stage, CircleShape).semantics { contentDescription = t("thread.composer.send") }.press(enabled = !sending && picked.isNotEmpty(), haptic = true) {
                        sending = true
                        val go = picked
                        if (go.size > 1) { repo.startAlbum(context, chatId, go, caption.trim(), replyTo); onDone(); return@press }
                        // It goes on if this is closed meanwhile (a video is made smaller first, which takes a while).
                        val words = caption.trim()
                        if (kinds[go[0]] == true) repo.startVideo(context, chatId, go[0], words, replyTo)
                        else repo.scope.launch { if (!repo.sendPhoto(context, chatId, go[0], words, replyTo)) Toasts.show(t("thread.native.someNotSent")) }
                        onDone()
                    },
                    contentAlignment = Alignment.Center,
                ) { app.parley.android.ui.components.BusySwap(sending, { Spinner(Stage.metalText, 20.dp) }) { Icon(Lucide.arrowUp, Stage.metalText, size = 22.dp, stroke = 2.2f) } }
            }
        }
        }
    }
}
