package app.parley.android.ui.thread

import app.parley.android.ui.updates.glassDark
import app.parley.android.ui.components.fieldGlass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.Stage
import app.parley.android.ui.components.clearGlass
import android.net.Uri
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.sp
import app.parley.android.data.t
import app.parley.android.ui.components.Txt
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.theme.P
import androidx.annotation.OptIn
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.media3.common.MediaItem
import androidx.media3.common.Player
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.compose.PlayerSurface
import app.parley.android.ParleyApp
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File

/** A video full screen: opened (decrypted) on the phone, then played with Media3. Tap to pause, X to close. */
@OptIn(UnstableApi::class)
@Composable
fun VideoViewer(id: String, src: String, who: ViewerWho? = null, more: List<app.parley.android.ui.components.MenuItem> = emptyList(), onClose: () -> Unit) {
    val context = LocalContext.current
    var file by remember(src) { mutableStateOf<File?>(null) }
    var failed by remember { mutableStateOf(false) }
    LaunchedEffect(src) {
        file = withContext(Dispatchers.IO) {
            val f = File(context.cacheDir, "video/$id.mp4")
            if (!f.exists()) {
                f.parentFile?.mkdirs()
                // Opened part by part as it arrives, straight to the file: a long clip never sits in memory whole.
                val ok = try { ParleyApp.instance.repo.engine.saveMedia(src, f.absolutePath); true } catch (e: Exception) { false }
                if (!ok) {
                    failed = true
                    return@withContext null
                }
            }
            f
        }
    }
    val player = remember { ExoPlayer.Builder(context).build().apply { repeatMode = Player.REPEAT_MODE_OFF } }
    var playing by remember { mutableStateOf(true) }
    DisposableEffect(Unit) { onDispose { player.release() } }
    LaunchedEffect(file) {
        val f = file ?: return@LaunchedEffect
        player.setMediaItem(MediaItem.fromUri(Uri.fromFile(f)))
        player.prepare()
        player.playWhenReady = true
    }
    Box(Modifier.fillMaxSize().background(Color.Black).pointerInput(Unit) {
        detectTapGestures(onTap = {
            playing = !playing
            player.playWhenReady = playing
        })
    }, contentAlignment = Alignment.Center) {
        if (file != null) PlayerSurface(player = player, modifier = Modifier.fillMaxSize())
        else if (!failed) Spinner(Color.White)
        if (file != null && !playing) {
            Box(Modifier.size(64.dp).glassDark(CircleShape), contentAlignment = Alignment.Center) {
                Icon(LineIcon("play", "M8 5.5v13l10.5-6.5z"), Color.White, size = 30.dp, filled = true)
            }
        }
        app.parley.android.ui.components.BarMarks(false)
        // On its own black, in glass for the dark whatever the page is.
        androidx.compose.runtime.CompositionLocalProvider(app.parley.android.ui.theme.LocalPalette provides app.parley.android.ui.theme.Dark) {
            ViewerTop(who, more, Modifier.align(Alignment.TopCenter), onClose)
        }
    }
}

/** A video of an album, opened to a file of its own as it arrives and kept there. */
internal suspend fun clipFile(context: android.content.Context, src: String): File? = withContext(Dispatchers.IO) {
    val f = File(context.cacheDir, "video/" + src.substringAfterLast('/').filter { it.isLetterOrDigit() || it == '-' || it == '_' } + ".mp4")
    if (f.length() > 0) return@withContext f
    f.parentFile?.mkdirs()
    try { ParleyApp.instance.repo.engine.saveMedia(src, f.absolutePath); f } catch (e: Exception) { null }
}

/** It, playing in its place over its still: a tap pauses it and sets it going again, and at its end it gives way to the still. */
@OptIn(UnstableApi::class)
@Composable
internal fun AlbumClip(src: String, modifier: Modifier, onEnd: () -> Unit) {
    val context = LocalContext.current
    var file by remember(src) { mutableStateOf<File?>(null) }
    var going by remember(src) { mutableStateOf(true) }
    var drawn by remember(src) { mutableStateOf(false) }
    val end by androidx.compose.runtime.rememberUpdatedState(onEnd)
    LaunchedEffect(src) { file = clipFile(context, src); if (file == null) { app.parley.android.ui.components.Toasts.show(t("thread.native.videoFailed")); end() } }
    val player = remember(src) { ExoPlayer.Builder(context).build() }
    DisposableEffect(player) {
        val hear = object : Player.Listener {
            override fun onPlaybackStateChanged(state: Int) { if (state == Player.STATE_ENDED) end() }
            override fun onRenderedFirstFrame() { drawn = true }
        }
        player.addListener(hear)
        onDispose { player.removeListener(hear); player.release() }
    }
    LaunchedEffect(file) { file?.let { player.setMediaItem(MediaItem.fromUri(Uri.fromFile(it))); player.prepare(); player.playWhenReady = going } }
    Box(modifier.pointerInput(src) { detectTapGestures(onTap = { going = !going; player.playWhenReady = going }) }, contentAlignment = Alignment.Center) {
        if (file != null) PlayerSurface(player = player, modifier = Modifier.fillMaxSize())
        if (file == null || !drawn) Spinner(Color.White) else if (!going) PlayDisc(64.dp)
    }
}

/**
 * video-send.tsx: a clip picked to send, playing on a loop (quiet until the speaker is turned on), with its length and about
 * how big it will go at the top, HD, a caption, view once, and, for six seconds or less, Send as GIF.
 */
@OptIn(UnstableApi::class)
@Composable
fun VideoSend(uri: Uri, chatId: String, replyTo: String?, onDone: () -> Unit) {
    val context = LocalContext.current
    val repo = ParleyApp.instance.repo
    var info by remember(uri) { mutableStateOf<app.parley.android.data.Videos.Info?>(null) }
    var failed by remember { mutableStateOf(false) }
    var caption by remember { mutableStateOf("") }
    var once by remember { mutableStateOf(false) }
    var sound by remember { mutableStateOf(false) }
    var hd by remember { mutableStateOf(repo.settings.value.optString("mediaQuality", "standard") == "hd") }
    var gifOn by remember { mutableStateOf(false) }
    var hint by remember { mutableStateOf<Pair<Boolean, Long>?>(null) }
    var fileBytes by remember { mutableStateOf(0L) }
    LaunchedEffect(uri) {
        info = withContext(Dispatchers.IO) { app.parley.android.data.Videos.info(context, uri) }
        fileBytes = withContext(Dispatchers.IO) { runCatching { context.contentResolver.openAssetFileDescriptor(uri, "r")?.use { it.length } }.getOrNull() ?: 0L }
        if (info == null) failed = true
    }
    LaunchedEffect(hint) { if (hint != null) { kotlinx.coroutines.delay(2200); hint = null } }
    val player = remember { ExoPlayer.Builder(context).build().apply { setMediaItem(MediaItem.fromUri(uri)); repeatMode = Player.REPEAT_MODE_ALL; volume = 0f; prepare(); playWhenReady = true } }
    DisposableEffect(player) { onDispose { player.release() } }
    val v = info
    val canGif = v != null && v.durationS > 0 && v.durationS <= 6.05
    val gif = canGif && gifOn
    LaunchedEffect(sound, gif) { player.volume = if (sound && !gif) 1f else 0f }
    val glass = Modifier.glassDark(CircleShape)
    val metal = Modifier.metal(Stage, CircleShape)
    Column(Modifier.fillMaxSize().background(Color(0xFF0D0D0C)).imePadding()) {
        Box(Modifier.weight(1f).fillMaxWidth()) {
            when {
                v != null -> Box(Modifier.fillMaxSize().statusBarsPadding().padding(start = 8.dp, end = 8.dp, top = 56.dp, bottom = 8.dp), contentAlignment = Alignment.Center) {
                    PlayerSurface(player = player, modifier = Modifier.aspectRatio(v.width.coerceAtLeast(1).toFloat() / v.height.coerceAtLeast(1)))
                }
                failed -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Txt(t("errors.media.videoUnreadable"), P.type.callout, color = Color.White) }
                else -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Spinner(Color.White) }
            }
            Box(Modifier.fillMaxWidth().height(112.dp).background(Brush.verticalGradient(listOf(Color.Black.copy(alpha = 0.55f), Color.Transparent))))
            Row(Modifier.fillMaxWidth().statusBarsPadding().padding(start = 12.dp, end = 12.dp, top = 10.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Box(Modifier.size(44.dp).then(glass).semantics { contentDescription = t("media.videoSend.close"); role = Role.Button }.press(scaleTo = 0.92f, onClick = onDone), contentAlignment = Alignment.Center) {
                    Icon(Lucide.x, Color.White, size = 20.dp, stroke = 1.8f)
                }
                Spacer(Modifier.weight(1f))
                if (canGif) Box(
                    Modifier.height(36.dp).then(if (gif) metal else glass).semantics { contentDescription = t("media.videoSend.gif"); role = Role.Switch }
                        .press(scaleTo = 0.96f) { gifOn = !gifOn }.padding(horizontal = 12.dp),
                    contentAlignment = Alignment.Center,
                ) { Txt(t("thread.preview.gif"), P.type.caption.copy(fontSize = 12.sp, lineHeight = 14.sp, letterSpacing = 0.72.sp), color = if (gif) Color(0xFF1F1D1A) else Color.White.copy(alpha = 0.85f), weight = FontWeight.Bold) }
                if (v != null && !gif) {
                    val (tw, th) = app.parley.android.data.Videos.targetSize(v.width, v.height, hd)
                    val compress = hd || minOf(v.width, v.height) > 720 || v.bitrate > 2_500_000 * 3 / 2
                    val goes = if (compress) (app.parley.android.data.Videos.bytesPerSecond(tw, th, hd) * v.durationS).toLong() else fileBytes
                    Row(Modifier.height(36.dp).then(glass).padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Icon(Lucide.video, Color.White, size = 14.dp, stroke = 2f)
                        val small = P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 16.sp, fontFeatureSettings = "tnum")
                        Txt(app.parley.android.data.Fmt.callDuration(maxOf(1L, Math.round(v.durationS))), small, color = Color.White, weight = FontWeight.SemiBold)
                        Txt("·", small, color = Color.White.copy(alpha = 0.45f))
                        val size = app.parley.android.data.Fmt.bytes(goes)
                        Txt(if (compress) t("media.videoSend.about", "size" to size) else size, small, color = Color.White.copy(alpha = 0.8f), weight = FontWeight.Medium)
                    }
                }
                if (!gif) Box(
                    Modifier.size(44.dp).then(if (hd) metal else glass).semantics { contentDescription = t("media.hd.label"); role = Role.Switch }
                        .press(scaleTo = 0.92f) { hd = !hd; hint = hd to System.currentTimeMillis() },
                    contentAlignment = Alignment.Center,
                ) { Icon(Glyphs.hd, if (hd) Color(0xFF0D0D0C) else Color.White, size = 22.dp, stroke = 1.7f) }
                if (!gif) Box(
                    Modifier.size(44.dp).then(glass).semantics { contentDescription = t(if (sound) "media.viewer.mute" else "media.viewer.unmute"); role = Role.Switch }.press(scaleTo = 0.92f) { sound = !sound },
                    contentAlignment = Alignment.Center,
                ) { Icon(if (sound) Lucide.volume2 else Lucide.volumeX, Color.White, size = 19.dp, stroke = 1.8f) }
            }
            hint?.let { (on, _) ->
                Row(
                    Modifier.align(Alignment.TopCenter).statusBarsPadding().padding(top = 64.dp).glassDark(CircleShape).padding(start = 12.dp, end = 16.dp, top = 8.dp, bottom = 8.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Icon(Glyphs.hd, if (on) Color.White else Color.White.copy(alpha = 0.55f), size = 18.dp, stroke = 1.8f)
                    Txt(t(if (on) "media.hd.hintOnTitle" else "media.hd.hintOffTitle"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = Color.White, weight = FontWeight.SemiBold)
                }
            }
        }
        Row(Modifier.fillMaxWidth().navigationBarsPadding().padding(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Row(Modifier.weight(1f).height(48.dp).glassDark(CircleShape).padding(start = 18.dp, end = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.weight(1f)) {
                    val style = P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp)
                    if (once || caption.isEmpty()) Txt(t(if (once) "media.editor.noCaption" else "media.editor.caption"), style, color = Color.White.copy(alpha = 0.5f), maxLines = 1)
                    if (!once) BasicTextField(
                        caption, { caption = it }, textStyle = style.copy(color = Color.White), cursorBrush = SolidColor(Color.White), singleLine = true,
                        keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
                        modifier = Modifier.fillMaxWidth().semantics { contentDescription = t("media.editor.captionLabel") },
                    )
                }
                if (!gif) Box(
                    Modifier.size(36.dp).then(if (once) metal else Modifier.clip(CircleShape)).semantics { contentDescription = t("media.viewOnce.title"); role = Role.Switch }.press(scaleTo = 0.92f, haptic = true) { once = !once },
                    contentAlignment = Alignment.Center,
                ) { Icon(Glyphs.viewOnce, if (once) Color(0xFF1F1D1A) else Color.White.copy(alpha = 0.75f), size = 20.dp, stroke = if (once) 2.1f else 1.8f) }
            }
            Box(
                Modifier.size(48.dp).then(metal).semantics { contentDescription = t(if (gif) "thread.gif.sendMade" else "media.videoSend.label"); role = Role.Button }
                    .press(enabled = info != null, scaleTo = 0.92f, haptic = true) {
                        repo.startVideo(context, chatId, uri, if (once && !gif) "" else caption.trim(), replyTo, once && !gif, hd = hd && !gif, gif = gif)
                        onDone()
                    },
                contentAlignment = Alignment.Center,
            ) { Icon(Glyphs.send, Color(0xFF1F1D1A), size = 20.dp, stroke = 2f) }
        }
    }
}
