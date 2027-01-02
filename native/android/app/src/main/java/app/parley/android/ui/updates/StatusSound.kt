package app.parley.android.ui.updates

import app.parley.android.ui.remembered
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import androidx.compose.animation.core.animateFloat
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import app.parley.android.ui.components.softShadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.ui.components.Txt
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.abs
import kotlin.math.sin

private val RECORD_INK = Color(0xFF1D1B18)

/** status-place.tsx songHue: a colour of its own for a song, from its name (the sleeve and the bars are in it). */
fun songHue(title: String): Float {
    var h = 0
    title.codePoints().forEach { h = (h * 31 + it) % 360 }
    return h.toFloat()
}

/** status-viewer.tsx songArtOf: a song's cover, carried in the update as a small picture of its own. */
fun songArtOf(art: String?): Bitmap? {
    if (art == null || art.length >= 60_000) return null
    val m = Regex("^data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$").find(art) ?: return null
    return runCatching { android.util.Base64.decode(m.groupValues[2], android.util.Base64.DEFAULT).let { BitmapFactory.decodeByteArray(it, 0, it.size) } }.getOrNull()
}

/** status-place.tsx SongCover: the song's cover, or a sleeve in two colours from its name with a record peeping out. */
@Composable
fun SongCover(title: String?, art: Bitmap?, size: Dp, radius: Dp) {
    val hue = title?.let { songHue(it) } ?: 30f
    Box(Modifier.size(size).clip(RoundedCornerShape(radius)).border(1.dp, Color.Black.copy(alpha = 0.06f), RoundedCornerShape(radius))) {
        if (art != null) Image(art.remembered(), null, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize())
        else Canvas(Modifier.fillMaxSize()) { goldRecord() }
    }
}

/** The cover of a song that has none: a gold record on deep gold, with its grooves and the light across it. */
internal fun androidx.compose.ui.graphics.drawscope.DrawScope.goldRecord() {
    val w = size.width
    drawRect(Brush.linearGradient(listOf(Color(0xFF6B4712), Color(0xFF2B1A05)), start = Offset(0f, 0f), end = Offset(w, size.height)))
    val at = Offset(w * 0.5f, size.height * 0.5f)
    val r = w * 0.41f
    // Light as it lies on a record: two bright fans opposite each other, fading to deep gold between.
    val deep = Color(0xFFB07A22); val gold = Color(0xFFE2B24C); val light = Color(0xFFFFF0B8)
    drawCircle(Brush.sweepGradient(listOf(deep, gold, light, gold, deep, gold, light, gold, deep), at), r, at)
    for (k in 0 until 7) drawCircle(Color(0xFF5E3D0C).copy(alpha = 0.34f), r * (0.46f + 0.078f * k), at, style = androidx.compose.ui.graphics.drawscope.Stroke(maxOf(0.6f, w * 0.006f)))
    drawCircle(Brush.linearGradient(listOf(Color(0xFF8A5B16), Color(0xFF4A2E08)), start = at - Offset(r, r), end = at + Offset(r, r)), r * 0.36f, at)
    drawCircle(Color(0xFFFFE9A8).copy(alpha = 0.7f), r * 0.36f, at, style = androidx.compose.ui.graphics.drawscope.Stroke(maxOf(0.6f, w * 0.008f)))
    drawCircle(Color(0xFF1E1203), r * 0.07f, at)
}

/**
 * status-place.tsx MusicRecord: the cover and the song's name on a white card, over five bars in the song's colour. The bars
 * move with the song's own time while it plays (`at`, its position in seconds, read as each frame is drawn), and settle low and
 * still when it stops.
 */
@Composable
fun MusicRecord(title: String, art: Bitmap?, playing: Boolean, at: () -> Double) {
    val hue = songHue(title)
    Row(
        Modifier.width(236.dp)
            .softShadow(RoundedCornerShape(22.dp), Shadow(radius = 34.dp, spread = (-18).dp, color = Color.Black.copy(alpha = 0.6f), offset = DpOffset(0.dp, 18.dp)))
            .clip(RoundedCornerShape(22.dp)).background(Color.White).padding(start = 7.dp, top = 7.dp, bottom = 7.dp, end = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        SongCover(title, art, 52.dp, 15.dp)
        Column(Modifier.weight(1f)) {
            Txt(title, P.type.headline.copy(fontSize = 15.sp, lineHeight = 18.sp, letterSpacing = (-0.15).sp), color = RECORD_INK, weight = FontWeight.Bold, maxLines = 1)
            MusicBars(Color.hsl(hue, 0.6f, 0.45f), playing, at, Modifier.padding(top = 6.dp))
        }
    }
}

private const val REST = 0.28f

@Composable
private fun MusicBars(color: Color, playing: Boolean, at: () -> Double, modifier: Modifier) {
    // A frame clock while it plays, so the bars are drawn again each frame without the card being composed again.
    var tick by remember { mutableFloatStateOf(0f) }
    LaunchedEffect(playing) { while (playing) withFrameNanos { tick = (it % 1_000_000_000L).toFloat() } }
    val shown = remember { FloatArray(5) { REST + (it % 2) * 0.12f } }
    Canvas(modifier.width((5 * 3 + 4 * 3).dp).height(12.dp)) {
        @Suppress("UNUSED_EXPRESSION") tick
        val t = at()
        for (i in 0 until 5) {
            val target = if (playing) REST + (1 - REST) * (abs(sin(t * (3.4 + i * 0.9) + i * 1.7)) * abs(sin(t * 1.9 + i))).toFloat() else REST + (i % 2) * 0.12f
            // Up at once with a beat, down more slowly, as a meter falls; settling, an easy glide.
            shown[i] = if (playing && target > shown[i]) target else shown[i] + (target - shown[i]) * (if (playing) 0.18f else 0.12f)
            val w = 3.dp.toPx()
            val h = size.height * shown[i]
            drawRoundRect(color, Offset(i * (w + 3.dp.toPx()), size.height - h), Size(w, h), CornerRadius(w / 2))
        }
    }
}

/** status-voice-note.tsx VoiceNoteArt: a round microphone in ink, the note's wave filling as it plays, and how long it is. */
@Composable
fun VoiceNoteArt(wave: List<Float>, seconds: Double, progress: () -> Float, playing: Boolean) {
    val bars = wave.ifEmpty { List(22) { 0.3f + 0.5f * abs(sin(it * 0.9f)) } }.take(22)
    val pulse = androidx.compose.animation.core.rememberInfiniteTransition(label = "voicePulse")
    val k by pulse.animateFloat(1f, if (playing) 1.07f else 1f, androidx.compose.animation.core.infiniteRepeatable(androidx.compose.animation.core.tween<Float>(700), androidx.compose.animation.core.RepeatMode.Reverse), label = "k")
    Row(
        Modifier.width(228.dp)
            .softShadow(CircleShape, Shadow(radius = 34.dp, spread = (-18).dp, color = Color.Black.copy(alpha = 0.6f), offset = DpOffset(0.dp, 18.dp)))
            .clip(CircleShape).background(Color.White).padding(start = 7.dp, top = 7.dp, bottom = 7.dp, end = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Box(Modifier.size(40.dp).graphicsLayer { scaleX = k; scaleY = k }.clip(CircleShape).background(Brush.verticalGradient(listOf(Color(0xFF3A3632), RECORD_INK))), contentAlignment = Alignment.Center) {
            Icon(Lucide.mic, Color.White, size = 18.dp, stroke = 2.1f)
        }
        Canvas(Modifier.weight(1f).height(28.dp)) {
            val w = 3.dp.toPx()
            val gap = 2.5.dp.toPx()
            val p = progress()
            bars.forEachIndexed { i, v ->
                val h = size.height * v.coerceIn(0.14f, 1f)
                val on = (i + 0.5f) / bars.size <= p
                drawRoundRect(if (on) RECORD_INK else RECORD_INK.copy(alpha = 0.25f), Offset(i * (w + gap), (size.height - h) / 2), Size(w, h), CornerRadius(w / 2))
            }
        }
        Txt(app.parley.android.data.Fmt.callDuration(maxOf(1L, Math.round(seconds))), P.type.footnote.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), color = RECORD_INK, weight = FontWeight.SemiBold)
    }
}

/**
 * status-voice.tsx VoiceStory: a voice update on its colour: the microphone, the wave filling as it plays, and the time left.
 * `at`: where it has got to (seconds), `seconds`: how long it is.
 */
@Composable
fun VoiceStoryBody(wave: List<Float>, seconds: Double, light: Boolean, moving: Boolean = true, at: () -> Double) {
    val ink = if (light) RECORD_INK else Color.White
    var left by remember { mutableStateOf(Math.round(seconds)) }
    LaunchedEffect(seconds, moving) { do { withFrameNanos { }; left = maxOf(0L, Math.round(seconds - at())) } while (moving) }
    val bars = wave.ifEmpty { List(36) { 0.3f } }
    Column(Modifier.fillMaxSize().padding(horizontal = 32.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(24.dp, Alignment.CenterVertically)) {
        Box(Modifier.size(64.dp).clip(CircleShape).background(if (light) RECORD_INK.copy(alpha = 0.08f) else Color.White.copy(alpha = 0.15f)), contentAlignment = Alignment.Center) {
            Icon(Lucide.mic, ink, size = 28.dp, stroke = 1.8f)
        }
        Canvas(Modifier.fillMaxWidth().widthIn(max = 340.dp).height(120.dp)) {
            val w = 4.dp.toPx()
            val gap = 3.dp.toPx()
            val total = bars.size * w + (bars.size - 1) * gap
            val x0 = (size.width - total) / 2
            val p = if (seconds > 0) (at() / seconds).toFloat() else 0f
            bars.forEachIndexed { i, v ->
                val h = size.height * v.coerceIn(0.1f, 1f)
                val on = (i + 0.5f) / bars.size <= p
                drawRoundRect(if (on) ink else ink.copy(alpha = if (light) 0.3f else 0.35f), Offset(x0 + i * (w + gap), (size.height - h) / 2), Size(w, h), CornerRadius(w / 2))
            }
        }
        Txt(app.parley.android.data.Fmt.callDuration(if (left > 0) left else Math.round(seconds)), P.type.body.copy(fontSize = 15.sp, fontFeatureSettings = "tnum"), color = ink.copy(alpha = 0.9f), weight = FontWeight.SemiBold)
    }
}

/** A wave kept in an update's meta: numbers from 0 to 1. */
fun waveOf(a: JSONArray?): List<Float> = a?.let { arr -> (0 until arr.length()).mapNotNull { arr.opt(it) as? Number }.map { it.toFloat() } } ?: emptyList()

/**
 * The sound an update carries (its music, or a voice update itself): fetched and opened sealed, played from `startS` while the
 * update isn't held, quiet while `muted`. `position()` is where it has got to, in seconds from the start of the file.
 */
class StatusSoundPlayer(val player: androidx.media3.exoplayer.ExoPlayer) {
    var ready by mutableStateOf(false)
    var ended by mutableStateOf(false)
    fun position(): Double = player.currentPosition / 1000.0
}

@androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
@Composable
fun rememberStatusSound(key: String, src: String?, startS: Double, playing: Boolean, muted: Boolean): StatusSoundPlayer? {
    if (src.isNullOrEmpty()) return null
    val context = LocalContext.current
    val repo = ParleyApp.instance.repo
    val sound = remember(key, src) { StatusSoundPlayer(androidx.media3.exoplayer.ExoPlayer.Builder(context).build()) }
    DisposableEffect(sound) {
        val l = object : androidx.media3.common.Player.Listener {
            override fun onPlaybackStateChanged(state: Int) {
                if (state == androidx.media3.common.Player.STATE_READY) sound.ready = true
                if (state == androidx.media3.common.Player.STATE_ENDED) sound.ended = true
            }
        }
        sound.player.addListener(l)
        onDispose { sound.player.removeListener(l); sound.player.release() }
    }
    var file by remember(sound) { mutableStateOf<java.io.File?>(null) }
    LaunchedEffect(sound) {
        file = withContext(Dispatchers.IO) {
            val f = java.io.File(context.cacheDir, "audio/status-${src.substringAfterLast('/')}")
            if (!f.exists()) {
                f.parentFile?.mkdirs()
                val bytes = try { repo.engine.media(src) } catch (e: Exception) { null } ?: return@withContext null
                app.parley.android.data.Usage.mediaIn(ParleyApp.instance, bytes.size.toLong())
                f.writeBytes(bytes)
            }
            f
        }
    }
    // The player is only touched from the screen's own thread (here, once the file is ready).
    LaunchedEffect(file) {
        val f = file ?: return@LaunchedEffect
        sound.player.setMediaItem(androidx.media3.common.MediaItem.fromUri(android.net.Uri.fromFile(f)))
        sound.player.prepare()
        if (startS > 0) sound.player.seekTo((startS * 1000).toLong())
    }
    LaunchedEffect(sound, playing) { sound.player.playWhenReady = playing }
    LaunchedEffect(sound, muted) { sound.player.volume = if (muted) 0f else 1f }
    return sound
}

/** The music an update carries, as its meta has it (status-music.tsx): where its file is, its name, the stretch picked, and where it sits. */
class StatusMusic(val src: String, val title: String, val start: Double, val dur: Double, val at: JSONObject?, val voice: Boolean, val wave: List<Float>, val art: String?) {
    companion object {
        fun of(m: JSONObject?): StatusMusic? {
            if (m == null) return null
            val src = m.optString("src").takeIf { it.isNotEmpty() } ?: return null
            return StatusMusic(src, m.optString("title"), m.optDouble("start", 0.0).coerceAtLeast(0.0), m.optDouble("dur", 15.0), m.optJSONObject("at"), m.optBoolean("voice"), waveOf(m.optJSONArray("wave")), m.optString("art").takeIf { it.isNotEmpty() })
        }
    }
}
