package app.parley.android.ui.thread

import app.parley.android.ui.remembered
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
 * An animated WebP or GIF, played as the phone's own decoder plays it (Android 9 and up); before that, its first frame. `load`
 * gives the file's bytes for `key`.
 */
@Composable
fun AnimatedFile(key: String, modifier: Modifier = Modifier, whole: Boolean = false, sharp: String = "", load: suspend (String) -> ByteArray?) {
    // Scrolled away and back it is the very one that was playing, there from the first frame (AnimatedShelf).
    val held = remember(key, sharp) { mutableStateOf(sharp.takeIf { it.isNotEmpty() }?.let { AnimatedShelf.take(it) }?.let { sharp to it } ?: AnimatedShelf.take(key)?.let { key to it }) }
    DisposableEffect(key, sharp) { onDispose { held.value?.let { (k, d) -> AnimatedShelf.keep(k, d) }; held.value = null } }
    LaunchedEffect(key, sharp) {
        suspend fun read(k: String): Pair<String, Drawable>? = load(k)?.let { b -> withContext(Dispatchers.Default) { decodeAnimated(b) } }?.let { k to it }
        if (held.value == null) held.value = read(key)
        // The small one plays while the full one is fetched, and hands over to it: a tile is never blank in between.
        if (sharp.isNotEmpty() && sharp != key && held.value?.first != sharp) {
            kotlinx.coroutines.delay(260)
            read(sharp)?.let { full -> val was = held.value; held.value = full; was?.let { AnimatedShelf.keep(it.first, it.second) } }
        }
    }
    val d = held.value?.second
    val rest = app.parley.android.ui.theme.PowerSave.loops
    if (d is android.graphics.drawable.BitmapDrawable) {
        androidx.compose.foundation.Image(d.bitmap.remembered(), null, contentScale = if (whole) androidx.compose.ui.layout.ContentScale.Fit else androidx.compose.ui.layout.ContentScale.Crop, modifier = modifier)
    } else if (d != null) {
        AndroidView(
            factory = { ImageView(it).apply { scaleType = if (whole) ImageView.ScaleType.FIT_CENTER else ImageView.ScaleType.CENTER_CROP } },
            update = { view ->
                if (view.drawable !== d) view.setImageDrawable(d)
                if (Build.VERSION.SDK_INT >= 28 && d is AnimatedImageDrawable) { if (rest) d.stop() else if (!d.isRunning) d.start() }
            },
            // Let go of whole, or the view it left behind would still be the one it tells to draw.
            onRelease = { it.setImageDrawable(null) },
            modifier = modifier,
        )
        DisposableEffect(d) { onDispose { if (Build.VERSION.SDK_INT >= 28 && d is AnimatedImageDrawable) d.stop() } }
    }
}

/** The animated pictures seen lately, still decoded: one going out of a list is put here, and taken back as its place comes in again. */
internal object AnimatedShelf {
    private const val MOST = 48L * 1024 * 1024
    private val kept = LinkedHashMap<String, Drawable>()
    private var size = 0L
    private fun weight(d: Drawable) = 8L * d.intrinsicWidth.coerceAtLeast(1) * d.intrinsicHeight.coerceAtLeast(1)
    /** Out of the shelf: one drawable plays in one place only. */
    @Synchronized fun take(key: String): Drawable? = kept.remove(key)?.also { size -= weight(it) }
    @Synchronized fun keep(key: String, d: Drawable) {
        take(key)
        kept[key] = d; size += weight(d)
        while (size > MOST && kept.isNotEmpty()) take(kept.keys.first())
    }
    @Synchronized fun clear() { kept.clear(); size = 0 }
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
    Box(Modifier.width(maxWidth - 6.dp).aspectRatio(ratio).clip(app.parley.android.ui.thread.LocalMediaShape.current).background(P.colors.muted), contentAlignment = Alignment.Center) {
        if (m.kind == "video") {
            var file by remember(media.src) { mutableStateOf<java.io.File?>(null) }
            val gate = rememberGate(m, media.src, "videos")
            LaunchedEffect(media.src, gate.waits) {
                if (gate.waits) return@LaunchedEffect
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
            if (gate.waits) TapToLoad(gate, media.thumb, media.size)
        } else {
            val gate = rememberGate(m, media.src, "photos")
            if (gate.waits) TapToLoad(gate, media.thumb, media.size) else AnimatedFile(media.src, Modifier.matchParentSize()) { src -> try { repo.engine.media(src) } catch (e: Exception) { null } }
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
    // Saving power it rests on its first picture.
    val rest = app.parley.android.ui.theme.PowerSave.loops
    LaunchedEffect(rest) { player.playWhenReady = !rest }
    LaunchedEffect(f) {
        player.setMediaItem(androidx.media3.common.MediaItem.fromUri(android.net.Uri.fromFile(f)))
        player.prepare()
        player.playWhenReady = !rest
    }
    androidx.media3.ui.compose.PlayerSurface(player = player, modifier = Modifier.fillMaxSize())
}
