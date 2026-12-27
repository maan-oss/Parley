package app.parley.android.ui.thread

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

/** One photo of an album in its bubble: its tiny preview at once, then the picture. */
@Composable
private fun AlbumTile(m: MessageRow, r: MediaRef, modifier: Modifier, more: Int, onOpen: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val thumb = remember(r.thumb) { if (r.thumb.isNotEmpty()) Photos.fromDataUrl(r.thumb) else null }
    val gate = rememberGate(m, r.src, "photos")
    val bmp by produceState<Bitmap?>(repo.cachedPicture(r.src), r.src, gate.waits) { if (value == null && !gate.waits) value = repo.picture(r.src, 900) }
    // Read as it is when tapped: the gesture below is set up once, before it is known whether the photo waits.
    val tap by androidx.compose.runtime.rememberUpdatedState({ if (gate.waits && !gate.asking && bmp == null) m.media.forEach { gate.load(it.src) } else onOpen() })
    Box(modifier.clip(RoundedCornerShape(4.dp)).background(P.colors.muted).pointerInput(r.src) { detectTapGestures(onTap = { tap() }) }, contentAlignment = Alignment.Center) {
        val b = bmp
        if (b != null) Image(b.remembered(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
        else if (thumb != null) Image(thumb.remembered(), null, Modifier.fillMaxSize().blur(12.dp), contentScale = ContentScale.Crop)
        else Icon(Lucide.image, P.colors.mutedForeground, size = 22.dp)
        if (gate.waits && !gate.asking && bmp == null && more == 0) LoadDisc(34.dp)
        if (more > 0) Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = 0.45f)), contentAlignment = Alignment.Center) {
            Txt("+$more", P.type.title.copy(fontSize = 26.sp), color = Color.White, weight = FontWeight.SemiBold)
        }
    }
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

/** An album full screen: swipe between its photos, double-tap to zoom, drag down to put it away. */
@Composable
fun AlbumViewer(items: List<MediaRef>, start: Int, who: ViewerWho? = null, onClose: () -> Unit) {
    val pager = rememberPagerState(initialPage = start.coerceIn(0, (items.size - 1).coerceAtLeast(0))) { items.size }
    val drop = remember { Animatable(0f) }
    val scope = rememberCoroutineScope()
    var zoomed by remember { mutableStateOf(false) }
    BackHandler(onBack = onClose)
    val fade = (1f - abs(drop.value) / 900f).coerceIn(0f, 1f)
    Box(Modifier.fillMaxSize().background(Color.Black.copy(alpha = fade))) {
        // The photo, seen through the glass of the keys over it.
        val behind = app.parley.android.ui.components.rememberGlassSource(Color.Black)
        HorizontalPager(
            pager,
            Modifier.fillMaxSize().glassSource(behind).pointerInput(Unit) {
                detectVerticalDragGestures(onDragEnd = {
                    scope.launch {
                        if (abs(drop.value) > 180f) { drop.animateTo(drop.value * 4f); onClose() } else drop.animateTo(0f, spring(dampingRatio = 0.75f, stiffness = 500f))
                    }
                }) { change, dy -> if (!zoomed) { change.consume(); scope.launch { drop.snapTo(drop.value + dy) } } }
            }.graphicsLayer { translationY = drop.value },
            userScrollEnabled = !zoomed,
            beyondViewportPageCount = 1,
        ) { page ->
            val r = items[page]
            val repo = ParleyApp.instance.repo
            val bmp by produceState<Bitmap?>(repo.cachedPicture(r.src), r.src) { value = repo.picture(r.src, 4096) ?: value }
            var scale by remember { mutableFloatStateOf(1f) }
            LaunchedEffect(pager.currentPage) { if (pager.currentPage != page) scale = 1f }
            if (pager.currentPage == page) zoomed = scale > 1f
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                val b = bmp
                if (b == null) Spinner(Color.White)
                else Image(
                    b.asImageBitmap(), null, contentScale = ContentScale.Fit,
                    modifier = Modifier.fillMaxSize().pointerInput(r.src) { detectTapGestures(onDoubleTap = { scale = if (scale > 1f) 1f else 2.5f }) }.graphicsLayer { scaleX = scale; scaleY = scale },
                )
            }
        }
        val context = androidx.compose.ui.platform.LocalContext.current
        app.parley.android.ui.components.GlassOver(behind) { ViewerHeader(who, Color.White, Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = fade }, title = app.parley.android.data.t("media.viewer.position", "index" to app.parley.android.data.Fmt.number((pager.currentPage + 1).toLong()), "count" to app.parley.android.data.Fmt.number(items.size.toLong())), actions = {
            // The photo showing: shared on, or kept in the phone's gallery, as with a single photo.
            val src = items.getOrNull(pager.currentPage)?.src
            if (src != null) {
                ViewerKey(app.parley.android.ui.icons.Lucide.share2, app.parley.android.data.t("common.share"), Color.White) { scope.launch { sharePhoto(context, src) } }
                ViewerKey(app.parley.android.ui.icons.Lucide.download, app.parley.android.data.t("media.viewer.save"), Color.White) {
                    scope.launch { app.parley.android.ui.components.Toasts.show(app.parley.android.data.t(if (savePhoto(context, src)) "media.viewer.savedPhoto" else "media.viewer.saveFailed")) }
                }
            }
        }, onBack = onClose) }
    }
}

/**
 * Several photos and videos picked together, before they go: the one chosen large, the rest in a strip under it (tap one to see
 * it, the x on it to leave it out), and a caption. The photos go as one album; each video goes as a video of its own.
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
                        val photos = picked.filter { kinds[it] != true }
                        val videos = picked.filter { kinds[it] == true }
                        scope.launch {
                            var ok = true
                            if (photos.isNotEmpty()) ok = repo.sendAlbum(context, chatId, photos, caption.trim(), replyTo)
                            // Each video goes on its own, the caption with the first when there are no photos to carry it.
                            videos.forEachIndexed { k, v -> ok = repo.sendVideo(context, chatId, v, if (photos.isEmpty() && k == 0) caption.trim() else "", if (photos.isEmpty() && k == 0) replyTo else null) && ok }
                            if (!ok) Toasts.show(t("thread.native.someNotSent"))
                            onDone()
                        }
                    },
                    contentAlignment = Alignment.Center,
                ) { app.parley.android.ui.components.BusySwap(sending, { Spinner(Stage.metalText, 20.dp) }) { Icon(Lucide.arrowUp, Stage.metalText, size = 22.dp, stroke = 2.2f) } }
            }
        }
        }
    }
}
