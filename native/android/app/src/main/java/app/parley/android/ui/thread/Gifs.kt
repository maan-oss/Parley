package app.parley.android.ui.thread

import android.graphics.ImageDecoder
import android.graphics.drawable.AnimatedImageDrawable
import android.graphics.drawable.Drawable
import android.os.Build
import android.widget.ImageView
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.staggeredgrid.LazyVerticalStaggeredGrid
import androidx.compose.foundation.lazy.staggeredgrid.StaggeredGridCells
import androidx.compose.foundation.lazy.staggeredgrid.items
import androidx.compose.foundation.lazy.staggeredgrid.rememberLazyStaggeredGridState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import app.parley.android.ParleyApp
import app.parley.android.data.Repo
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.SearchField
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.nio.ByteBuffer

/**
 * GIFs to send: trending first, or what's searched for (the field opens the keyboard only when tapped). Every tile and file comes
 * through Parley's own proxy, never from GIPHY. Tap one to send it.
 */
@Composable
fun GifPickerScreen(nav: Navigator, chatId: String, replyTo: String?) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var query by remember { mutableStateOf("") }
    val gifs = remember { mutableStateListOf<Repo.Gif>() }
    var next by remember { mutableStateOf<Int?>(0) }
    var loading by remember { mutableStateOf(false) }
    var off by remember { mutableStateOf(false) }
    var sending by remember { mutableStateOf<String?>(null) }
    val grid = rememberLazyStaggeredGridState()
    LaunchedEffect(query) {
        delay(if (query.isBlank()) 0 else 300)
        loading = true
        val page = repo.gifPage(query, 0)
        loading = false
        gifs.clear()
        if (page == null) {
            off = true
            next = null
        } else {
            off = false
            gifs.addAll(page.first)
            next = page.second
        }
        grid.scrollToItem(0)
    }
    val nearEnd by remember { derivedStateOf { (grid.layoutInfo.visibleItemsInfo.lastOrNull()?.index ?: 0) >= gifs.size - 6 } }
    LaunchedEffect(nearEnd, next, loading) {
        val at = next ?: return@LaunchedEffect
        if (!nearEnd || loading || at == 0) return@LaunchedEffect
        loading = true
        val page = repo.gifPage(query, at)
        loading = false
        if (page != null) {
            gifs.addAll(page.first.filter { g -> gifs.none { it.id == g.id } })
            next = page.second
        } else next = null
    }
    Column(Modifier.fillMaxSize().background(P.colors.background)) {
        Row(Modifier.fillMaxWidth().statusBarsPadding().padding(start = 8.dp, end = 12.dp, top = 6.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            CircleButton(Lucide.chevronLeft, "Back", iconSize = 22.dp) { nav.pop() }
            Spacer(Modifier.width(8.dp))
            SearchField(query, { query = it }, "Search GIFs", Modifier.weight(1f))
        }
        when {
            off -> Txt("GIFs can't be reached right now.", P.type.callout, color = P.colors.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(40.dp))
            gifs.isEmpty() && loading -> Box(Modifier.fillMaxWidth().padding(40.dp), contentAlignment = Alignment.Center) { Spinner(P.colors.foreground) }
            gifs.isEmpty() -> Txt("No GIFs found. Try other words.", P.type.callout, color = P.colors.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(40.dp))
            else -> LazyVerticalStaggeredGrid(
                columns = StaggeredGridCells.Fixed(2),
                state = grid,
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(start = 10.dp, end = 10.dp, bottom = 24.dp),
                verticalItemSpacing = 6.dp,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                items(gifs, key = { it.id }) { g ->
                    Box(
                        Modifier
                            .fillMaxWidth()
                            .aspectRatio(if (g.w > 0 && g.h > 0) (g.w.toFloat() / g.h).coerceIn(0.5f, 2.2f) else 1.3f)
                            .clip(RoundedCornerShape(12.dp))
                            .background(P.colors.muted)
                            .press(enabled = sending == null, scaleTo = 0.96f) {
                                sending = g.id
                                scope.launch {
                                    val ok = repo.sendGif(chatId, g, replyTo)
                                    sending = null
                                    if (ok) nav.pop() else Toasts.show("That GIF couldn't be sent. Try again.")
                                }
                            },
                        contentAlignment = Alignment.Center,
                    ) {
                        AnimatedFile(g.preview, Modifier.matchParentSize()) { repo.gifBytes(it) }
                        if (sending == g.id) Box(Modifier.matchParentSize().background(Color.Black.copy(alpha = 0.35f)), contentAlignment = Alignment.Center) { Spinner(Color.White) }
                    }
                }
                item(key = "foot") { Spacer(Modifier.navigationBarsPadding().height(1.dp)) }
            }
        }
    }
}

/**
 * An animated WebP or GIF, played as the phone's own decoder plays it (Android 9 and up); before that, its first frame. `load`
 * gives the file's bytes for `key`.
 */
@Composable
fun AnimatedFile(key: String, modifier: Modifier = Modifier, load: suspend (String) -> ByteArray?) {
    var drawable by remember(key) { mutableStateOf<Drawable?>(null) }
    LaunchedEffect(key) {
        val bytes = load(key) ?: return@LaunchedEffect
        drawable = withContext(Dispatchers.Default) { decodeAnimated(bytes) }
    }
    val d = drawable
    if (d is android.graphics.drawable.BitmapDrawable) {
        androidx.compose.foundation.Image(d.bitmap.asImageBitmap(), null, contentScale = androidx.compose.ui.layout.ContentScale.Crop, modifier = modifier)
    } else if (d != null) {
        AndroidView(
            factory = { ImageView(it).apply { scaleType = ImageView.ScaleType.CENTER_CROP } },
            update = { view ->
                if (view.drawable !== d) view.setImageDrawable(d)
                if (Build.VERSION.SDK_INT >= 28 && d is AnimatedImageDrawable && !d.isRunning) d.start()
            },
            modifier = modifier,
        )
        DisposableEffect(d) { onDispose { if (Build.VERSION.SDK_INT >= 28 && d is AnimatedImageDrawable) d.stop() } }
    }
}

private fun decodeAnimated(bytes: ByteArray): Drawable? {
    if (Build.VERSION.SDK_INT >= 28) {
        try {
            return ImageDecoder.decodeDrawable(ImageDecoder.createSource(ByteBuffer.wrap(bytes))).also { if (it is AnimatedImageDrawable) it.repeatCount = AnimatedImageDrawable.REPEAT_INFINITE }
        } catch (e: Exception) {
            // Falls back to the first frame below.
        }
    }
    return try {
        android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size)?.let { android.graphics.drawable.BitmapDrawable(null, it) }
    } catch (e: Exception) {
        null
    }
}

/** A GIF in a chat: a silent clip that loops (kind video), or an animated picture (kind image), with a small GIF mark. */
@Composable
fun GifBlock(m: uniffi.parley_core.MessageRow, maxWidth: androidx.compose.ui.unit.Dp) {
    val media = m.media.first()
    val repo = ParleyApp.instance.repo
    val context = androidx.compose.ui.platform.LocalContext.current
    val ratio = if (media.width > 0 && media.height > 0) (media.width.toFloat() / media.height).coerceIn(0.56f, 1.8f) else 1.3f
    Box(Modifier.width(maxWidth - 6.dp).aspectRatio(ratio).clip(RoundedCornerShape(15.dp)).background(P.colors.muted), contentAlignment = Alignment.Center) {
        if (m.kind == "video") {
            var file by remember(media.src) { mutableStateOf<java.io.File?>(null) }
            LaunchedEffect(media.src) {
                file = withContext(Dispatchers.IO) {
                    val f = java.io.File(context.cacheDir, "gif/${m.id}.mp4")
                    if (!f.exists()) {
                        f.parentFile?.mkdirs()
                        val ok = try { repo.engine.saveMedia(media.src, f.absolutePath); true } catch (e: Exception) { false }
                        if (!ok) { f.delete(); return@withContext null }
                    }
                    f
                }
            }
            file?.let { LoopingClip(it) }
        } else {
            AnimatedFile(media.src, Modifier.matchParentSize()) { src -> try { repo.engine.media(src) } catch (e: Exception) { null } }
        }
        if (m.mine && m.ticks == "sending") UploadRing(m.id)
        Txt(
            "GIF",
            P.type.caption,
            color = Color.White,
            modifier = Modifier.align(Alignment.BottomStart).padding(8.dp).clip(RoundedCornerShape(8.dp)).background(Color.Black.copy(alpha = 0.5f)).padding(horizontal = 6.dp, vertical = 2.dp),
        )
    }
}

/** A clip that plays silently, over and over, as soon as it's shown. */
@Composable
private fun LoopingClip(f: java.io.File) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val player = remember {
        androidx.media3.exoplayer.ExoPlayer.Builder(context).build().apply {
            volume = 0f
            repeatMode = androidx.media3.common.Player.REPEAT_MODE_ALL
        }
    }
    DisposableEffect(Unit) { onDispose { player.release() } }
    LaunchedEffect(f) {
        player.setMediaItem(androidx.media3.common.MediaItem.fromUri(android.net.Uri.fromFile(f)))
        player.prepare()
        player.playWhenReady = true
    }
    androidx.media3.ui.compose.PlayerSurface(player = player, modifier = Modifier.fillMaxSize())
}
