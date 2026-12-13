package app.parley.android.ui.thread

import android.net.Uri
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
fun VideoViewer(id: String, src: String, onClose: () -> Unit) {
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
            Box(Modifier.size(64.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.45f)), contentAlignment = Alignment.Center) {
                Icon(LineIcon("play", "M8 5.5v13l10.5-6.5z"), Color.White, size = 30.dp, filled = true)
            }
        }
        Box(Modifier.align(Alignment.TopStart).statusBarsPadding().padding(12.dp).size(42.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.16f)).press(onClick = onClose), contentAlignment = Alignment.Center) {
            Icon(Lucide.x, Color.White, size = 20.dp, stroke = 2f)
        }
    }
}

/** A video picked to send: its still frame, its length, a caption, and Send. It is made ready and sent in the background. */
@Composable
fun VideoSend(uri: Uri, chatId: String, replyTo: String?, onDone: () -> Unit) {
    val context = LocalContext.current
    val repo = ParleyApp.instance.repo
    var info by remember(uri) { mutableStateOf<app.parley.android.data.Videos.Info?>(null) }
    var failed by remember { mutableStateOf(false) }
    var caption by remember { mutableStateOf("") }
    LaunchedEffect(uri) {
        info = withContext(Dispatchers.IO) { app.parley.android.data.Videos.info(context, uri) }
        if (info == null) failed = true
    }
    Box(Modifier.fillMaxSize().background(Color.Black)) {
        val still = info?.poster
        when {
            still != null -> androidx.compose.foundation.Image(still.asImageBitmap(), null, contentScale = androidx.compose.ui.layout.ContentScale.Fit, modifier = Modifier.fillMaxSize())
            failed -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { app.parley.android.ui.components.Txt("This video couldn't be opened.", app.parley.android.ui.theme.P.type.callout, color = Color.White) }
            info == null -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Spinner(Color.White) }
        }
        info?.let { v ->
            Box(Modifier.align(Alignment.Center).size(64.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.45f)), contentAlignment = Alignment.Center) {
                Icon(LineIcon("play", "M8 5.5v13l10.5-6.5z"), Color.White, size = 30.dp, filled = true)
            }
            val s = v.durationS.toInt()
            app.parley.android.ui.components.Txt(
                "%d:%02d".format(s / 60, s % 60),
                app.parley.android.ui.theme.P.type.footnote,
                color = Color.White,
                modifier = Modifier.align(Alignment.TopEnd).statusBarsPadding().padding(top = 22.dp, end = 18.dp),
            )
        }
        Box(Modifier.statusBarsPadding().padding(12.dp).size(42.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.16f)).press(onClick = onDone), contentAlignment = Alignment.Center) {
            Icon(Lucide.x, Color.White, size = 20.dp, stroke = 2f)
        }
        androidx.compose.foundation.layout.Row(
            Modifier.align(Alignment.BottomCenter).fillMaxWidth().imePadding().navigationBarsPadding().padding(12.dp),
            verticalAlignment = Alignment.Bottom,
        ) {
            Box(Modifier.weight(1f).heightIn(min = 48.dp).clip(androidx.compose.foundation.shape.RoundedCornerShape(24.dp)).background(Color(0xFF2A2A2C)).padding(horizontal = 18.dp, vertical = 13.dp)) {
                if (caption.isEmpty()) app.parley.android.ui.components.Txt("Add a caption", app.parley.android.ui.theme.P.type.body, color = Color.White.copy(alpha = 0.6f))
                androidx.compose.foundation.text.BasicTextField(
                    caption,
                    { caption = it },
                    textStyle = app.parley.android.ui.theme.P.type.body.copy(color = Color.White),
                    cursorBrush = androidx.compose.ui.graphics.SolidColor(Color.White),
                    maxLines = 4,
                    keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(capitalization = androidx.compose.ui.text.input.KeyboardCapitalization.Sentences),
                    modifier = Modifier.fillMaxWidth(),
                )
            }
            androidx.compose.foundation.layout.Spacer(Modifier.width(10.dp))
            Box(
                Modifier.size(48.dp).clip(CircleShape).background(Color.White).press(enabled = info != null, haptic = true) {
                    repo.startVideo(context, chatId, uri, caption.trim(), replyTo)
                    onDone()
                },
                contentAlignment = Alignment.Center,
            ) { Icon(Lucide.arrowUp, Color.Black, size = 22.dp, stroke = 2.2f) }
        }
    }
}
