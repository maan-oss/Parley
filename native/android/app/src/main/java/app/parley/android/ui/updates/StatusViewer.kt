package app.parley.android.ui.updates

import android.graphics.Bitmap
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.waitForUpOrCancellation
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.When
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.P
import uniffi.parley_core.StatusView

/** The colours a text update can wear (lib/look.ts), each washed from a lighter top to a deeper foot. */
private val COLOURS = mapOf(
    "teal" to 0xFF0B7A70, "green" to 0xFF147D46, "blue" to 0xFF1D68D6, "indigo" to 0xFF4450D4, "violet" to 0xFF7445D9,
    "magenta" to 0xFFB5288A, "rose" to 0xFFC2265F, "coral" to 0xFFC33D2C, "orange" to 0xFFB3520B, "amber" to 0xFFA06000,
    "slate" to 0xFF4A5A6E, "midnight" to 0xFF1E2B47, "cream" to 0xFFF4EEE2,
)

internal fun statusColour(bg: String): Color = Color(COLOURS[bg] ?: 0xFF1E2B47)

internal fun wash(bg: String): Brush {
    val base = statusColour(bg)
    val light = Color(base.red + (1 - base.red) * 0.04f, base.green + (1 - base.green) * 0.04f, base.blue + (1 - base.blue) * 0.04f)
    val deep = Color(base.red * 0.86f, base.green * 0.86f, base.blue * 0.86f)
    return Brush.verticalGradient(listOf(light, base, deep))
}

/** Someone's updates, one after another: tap the right to go on, the left to go back, hold to pause. */
@Composable
fun StatusViewer(nav: Navigator, userId: String) {
    val repo = ParleyApp.instance.repo
    var items by remember { mutableStateOf<List<StatusView>?>(null) }
    var index by remember { mutableIntStateOf(0) }
    var paused by remember { mutableStateOf(false) }
    val progress = remember { Animatable(0f) }
    val person = remember(userId) { repo.person(userId) }
    LaunchedEffect(userId) {
        val list = repo.engine.statusesOf(userId)
        items = list
        index = list.indexOfFirst { !it.viewed && !it.mine }.takeIf { it >= 0 } ?: 0
    }
    val list = items
    val current = list?.getOrNull(index)
    var progressFor by remember { mutableStateOf<String?>(null) }
    // One run of the bar per update. Pausing restarts this, which stops the bar where it is; letting go carries it on from there.
    LaunchedEffect(current?.id, paused) {
        val c = current ?: return@LaunchedEffect
        if (progressFor != c.id) {
            progress.snapTo(0f)
            progressFor = c.id
            if (!c.mine && !c.viewed) repo.engine.viewStatus(c.id)
        }
        if (paused) return@LaunchedEffect
        val total = if (c.kind == "video" && c.durationMs > 0) c.durationMs.toInt().coerceAtMost(60_000) else 5000
        progress.animateTo(1f, tween(((1f - progress.value) * total).toInt().coerceAtLeast(1), easing = LinearEasing))
        if (index < (list?.lastIndex ?: 0)) index++ else nav.pop()
    }
    Box(Modifier.fillMaxSize().background(Color.Black)) {
        when {
            list == null -> Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Spinner(Color.White) }
            current == null -> LaunchedEffect(Unit) { nav.pop() }
            else -> StatusBody(current, paused)
        }
        // Taps: the left third goes back, the rest on; held, the update waits.
        BoxWithConstraints(Modifier.fillMaxSize()) {
            val w = constraints.maxWidth
            Box(
                Modifier.fillMaxSize().pointerInput(index, list?.size) {
                    awaitEachGesture {
                        val down = awaitFirstDown()
                        val started = System.currentTimeMillis()
                        paused = true
                        val up = waitForUpOrCancellation()
                        paused = false
                        if (up != null && System.currentTimeMillis() - started < 260) {
                            if (down.position.x < w / 3f) {
                                if (index > 0) index--
                            } else if (index < (list?.lastIndex ?: 0)) index++ else nav.pop()
                        }
                    }
                },
            )
        }
        Column(Modifier.fillMaxWidth().statusBarsPadding().padding(horizontal = 10.dp, vertical = 8.dp)) {
            Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                list?.forEachIndexed { k, _ ->
                    val fill = when {
                        k < index -> 1f
                        k == index -> progress.value
                        else -> 0f
                    }
                    Box(Modifier.weight(1f).height(3.dp).clip(RoundedCornerShape(2.dp)).background(Color.White.copy(alpha = 0.35f))) {
                        Box(Modifier.fillMaxWidth(fill).height(3.dp).background(Color.White))
                    }
                }
            }
            Spacer(Modifier.height(10.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Avatar(person?.name ?: "", person?.hue ?: 0, person?.photo ?: "", 38.dp)
                Spacer(Modifier.width(10.dp))
                Column(Modifier.weight(1f)) {
                    Txt(if (current?.mine == true) "My update" else person?.name ?: "", P.type.headline, color = Color.White, maxLines = 1)
                    Txt(current?.let { When.short(it.at) } ?: "", P.type.footnote, color = Color.White.copy(alpha = 0.75f))
                }
                Box(Modifier.size(40.dp).press { nav.pop() }, contentAlignment = Alignment.Center) { Icon(Lucide.x, Color.White, size = 22.dp, stroke = 2f) }
            }
        }
    }
}

@Composable
private fun StatusBody(s: StatusView, paused: Boolean) {
    val repo = ParleyApp.instance.repo
    when {
        s.waiting -> Box(Modifier.fillMaxSize().background(wash("midnight")), contentAlignment = Alignment.Center) {
            Txt("This update was shared before this phone joined your account, so it can't be opened here.", P.type.callout, color = Color.White, align = TextAlign.Center, modifier = Modifier.padding(40.dp))
        }
        s.kind == "text" -> Box(Modifier.fillMaxSize().background(wash(s.bg)), contentAlignment = Alignment.Center) {
            Txt(s.text, P.type.largeTitle.copy(fontSize = 30.sp, lineHeight = 38.sp), color = if (s.bg == "cream") Color(0xFF1F1D1A) else Color.White, align = TextAlign.Center, modifier = Modifier.padding(32.dp))
        }
        s.kind == "video" -> StatusVideo(s, paused)
        else -> {
            val src = if (s.kind == "photo") s.src else s.poster
            var bmp by remember(src) { mutableStateOf<Bitmap?>(if (src.isNotEmpty()) repo.cachedPicture(src) else null) }
            LaunchedEffect(src) { if (bmp == null && src.isNotEmpty()) bmp = repo.picture(src, maxSide = 2560) }
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                bmp?.let { Image(it.asImageBitmap(), null, contentScale = ContentScale.Fit, modifier = Modifier.fillMaxSize()) } ?: Spinner(Color.White)
                if (s.caption.isNotEmpty()) {
                    Box(Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(24.dp).clip(RoundedCornerShape(16.dp)).background(Color.Black.copy(alpha = 0.45f)).padding(horizontal = 14.dp, vertical = 10.dp)) {
                        Txt(s.caption, P.type.callout, color = Color.White, align = TextAlign.Center)
                    }
                }
            }
        }
    }
}

/** A clip: its still frame until the clip itself is opened on the phone, then played, held while the update is held. */
@androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
@Composable
private fun StatusVideo(s: StatusView, paused: Boolean) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val repo = ParleyApp.instance.repo
    var file by remember(s.id) { mutableStateOf<java.io.File?>(null) }
    var still by remember(s.poster) { mutableStateOf<Bitmap?>(if (s.poster.isNotEmpty()) repo.cachedPicture(s.poster) else null) }
    LaunchedEffect(s.poster) { if (still == null && s.poster.isNotEmpty()) still = repo.picture(s.poster, maxSide = 2560) }
    LaunchedEffect(s.id) {
        file = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
            val f = java.io.File(context.cacheDir, "video/status-${s.id}.mp4")
            if (!f.exists()) {
                f.parentFile?.mkdirs()
                val bytes = try { repo.engine.media(s.src) } catch (e: Exception) { null } ?: return@withContext null
                f.writeBytes(bytes)
            }
            f
        }
    }
    val player = remember(s.id) { androidx.media3.exoplayer.ExoPlayer.Builder(context).build() }
    androidx.compose.runtime.DisposableEffect(player) { onDispose { player.release() } }
    var started by remember(s.id) { mutableStateOf(false) }
    LaunchedEffect(file) {
        val f = file ?: return@LaunchedEffect
        player.setMediaItem(androidx.media3.common.MediaItem.fromUri(android.net.Uri.fromFile(f)))
        player.prepare()
        player.playWhenReady = !paused
        started = true
    }
    LaunchedEffect(paused) { player.playWhenReady = !paused }
    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
        if (started) androidx.media3.ui.compose.PlayerSurface(player = player, modifier = Modifier.fillMaxSize())
        else still?.let { Image(it.asImageBitmap(), null, contentScale = ContentScale.Fit, modifier = Modifier.fillMaxSize()) } ?: Spinner(Color.White)
        if (s.caption.isNotEmpty()) {
            Box(Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(24.dp).clip(RoundedCornerShape(16.dp)).background(Color.Black.copy(alpha = 0.45f)).padding(horizontal = 14.dp, vertical = 10.dp)) {
                Txt(s.caption, P.type.callout, color = Color.White, align = TextAlign.Center)
            }
        }
    }
}
