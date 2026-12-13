package app.parley.android.ui.thread

import android.net.Uri
import androidx.annotation.OptIn
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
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
fun VideoViewer(id: String, src: String, onClose: () -> Unit) {
    val context = LocalContext.current
    var file by remember(src) { mutableStateOf<File?>(null) }
    var failed by remember { mutableStateOf(false) }
    LaunchedEffect(src) {
        file = withContext(Dispatchers.IO) {
            val f = File(context.cacheDir, "video/$id.mp4")
            if (!f.exists()) {
                f.parentFile?.mkdirs()
                val bytes = try { ParleyApp.instance.repo.engine.media(src) } catch (e: Exception) { null }
                if (bytes == null) {
                    failed = true
                    return@withContext null
                }
                f.writeBytes(bytes)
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
            Box(Modifier.size(64.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.45f)), contentAlignment = Alignment.Center) {
                Icon(LineIcon("play", "M8 5.5v13l10.5-6.5z"), Color.White, size = 30.dp, filled = true)
            }
        }
        Box(Modifier.align(Alignment.TopStart).statusBarsPadding().padding(12.dp).size(42.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.16f)).press(onClick = onClose), contentAlignment = Alignment.Center) {
            Icon(Lucide.x, Color.White, size = 20.dp, stroke = 2f)
        }
    }
}
