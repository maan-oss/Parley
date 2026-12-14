package app.parley.android.ui.updates

import android.content.Context
import android.media.MediaCodec
import android.media.MediaExtractor
import android.media.MediaFormat
import android.media.MediaMetadataRetriever
import android.media.MediaMuxer
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.sin
import kotlin.math.sqrt

/** status-music.tsx MUSIC_SECONDS: how long the music plays on an update, as WhatsApp's does. */
const val MUSIC_SECONDS = 15.0
private const val PICK_MAX_BYTES = 60L * 1024 * 1024
private const val WHOLE_MAX_BYTES = 12L * 1024 * 1024
const val VOICE_NOTE_SECONDS = 15.0

/** status-music.tsx MusicPick: the song (a copy in this app's cache), its name, the stretch picked, its cover, and whether its record shows. */
data class MusicPick(val file: File, val mime: String, val title: String, val start: Double, val duration: Double, val art: String?, val shown: Boolean = true)

/** status-voice-note.tsx VoiceNotePick: a note of up to fifteen seconds, its wave and length. */
data class VoicePick(val file: File, val seconds: Double, val wave: List<Float>)

private fun titleOf(name: String) = name.replace(Regex("\\.[a-zA-Z0-9]{2,5}$"), "").replace('_', ' ').trim().take(80).ifEmpty { "Music" }
private fun mmss(s: Double) = "${(s / 60).toInt()}:${(s % 60).toInt().toString().padStart(2, '0')}"

/**
 * The sound as it goes with an update (status-music.tsx uploadMusic): the picked stretch cut out as a file of its own where the
 * song is AAC (copied as it is, not encoded again), else the whole song when it is small enough, played from where it was
 * picked. The meta the update carries for it, with "$sound" naming the file for the engine to seal and send. Null when neither
 * can be done (a big song in a format that can't be cut here).
 */
suspend fun soundMeta(context: Context, pick: MusicPick, at: JSONObject?): JSONObject? = withContext(Dispatchers.IO) {
    val cut = runCatching { cutAac(context, pick.file, pick.start, MUSIC_SECONDS) }.getOrNull()
    val (file, mime, start) = when {
        cut != null -> Triple(cut, "audio/mp4", 0.0)
        pick.file.length() <= WHOLE_MAX_BYTES -> Triple(pick.file, pick.mime.ifEmpty { "audio/mpeg" }, pick.start)
        else -> return@withContext null
    }
    val music = JSONObject().put("title", pick.title).put("start", Math.round(start * 100) / 100.0).put("dur", Math.round(min(MUSIC_SECONDS, max(1.0, pick.duration - pick.start)) * 100) / 100.0)
    pick.art?.let { music.put("art", it) }
    if (pick.shown && at != null) music.put("at", at)
    JSONObject().put("\$sound", file.absolutePath).put("\$soundMime", mime).put("music", music)
}

/** A voice note's meta (status-composer.tsx): its own file, no name, its wave, and where its capsule sits. */
fun voiceMeta(pick: VoicePick, at: JSONObject?): JSONObject {
    val music = JSONObject().put("title", "").put("start", 0).put("dur", Math.round(max(1.0, min(VOICE_NOTE_SECONDS, pick.seconds)) * 100) / 100.0).put("voice", true)
        .put("wave", JSONArray(pick.wave.map { Math.round(it * 100) / 100.0 }))
    if (at != null) music.put("at", at)
    return JSONObject().put("\$sound", pick.file.absolutePath).put("\$soundMime", "audio/mp4").put("music", music)
}

/** The picked seconds of an AAC song, copied out into an MP4 of their own. Null when the song isn't AAC or can't be read. */
private fun cutAac(context: Context, src: File, start: Double, seconds: Double): File? {
    val ex = MediaExtractor()
    try {
        ex.setDataSource(src.absolutePath)
        val track = (0 until ex.trackCount).firstOrNull { ex.getTrackFormat(it).getString(MediaFormat.KEY_MIME) == "audio/mp4a-latm" } ?: return null
        val format = ex.getTrackFormat(track)
        ex.selectTrack(track)
        val out = File(context.cacheDir, "audio/cut-${System.currentTimeMillis()}.m4a").apply { parentFile?.mkdirs() }
        val mux = MediaMuxer(out.absolutePath, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4)
        val t = mux.addTrack(format)
        mux.start()
        val from = (start * 1_000_000).toLong()
        val to = from + (seconds * 1_000_000).toLong()
        ex.seekTo(from, MediaExtractor.SEEK_TO_PREVIOUS_SYNC)
        val buf = java.nio.ByteBuffer.allocate(max(64 * 1024, format.getIntegerOrNull(MediaFormat.KEY_MAX_INPUT_SIZE) ?: 0))
        val info = MediaCodec.BufferInfo()
        var first = -1L
        var wrote = 0
        while (true) {
            val n = ex.readSampleData(buf, 0)
            if (n < 0) break
            val time = ex.sampleTime
            if (time > to) break
            if (first < 0) first = time
            info.set(0, n, time - first, MediaCodec.BUFFER_FLAG_KEY_FRAME)
            mux.writeSampleData(t, buf, info)
            wrote++
            ex.advance()
        }
        mux.stop()
        mux.release()
        return if (wrote > 0) out else { out.delete(); null }
    } catch (e: Exception) {
        return null
    } finally {
        ex.release()
    }
}

private fun MediaFormat.getIntegerOrNull(key: String): Int? = if (containsKey(key)) getInteger(key) else null

/**
 * lib/media/music.ts songShape: the loudness along a song as `bars` values from 0 to 1, decoded on the phone (a root mean
 * square over each bar, every sixteenth sample read: close enough to draw, and quick for a whole song).
 */
private fun songPeaks(file: File, bars: Int = 96): List<Float>? {
    val ex = MediaExtractor()
    var codec: MediaCodec? = null
    try {
        ex.setDataSource(file.absolutePath)
        val track = (0 until ex.trackCount).firstOrNull { ex.getTrackFormat(it).getString(MediaFormat.KEY_MIME)?.startsWith("audio/") == true } ?: return null
        val format = ex.getTrackFormat(track)
        val durUs = if (format.containsKey(MediaFormat.KEY_DURATION)) format.getLong(MediaFormat.KEY_DURATION) else return null
        ex.selectTrack(track)
        val c = MediaCodec.createDecoderByType(format.getString(MediaFormat.KEY_MIME)!!)
        codec = c
        c.configure(format, null, null, 0)
        c.start()
        val sums = DoubleArray(bars)
        val counts = IntArray(bars)
        val info = MediaCodec.BufferInfo()
        var inDone = false
        var outDone = false
        var k = 0
        while (!outDone) {
            if (!inDone) {
                val i = c.dequeueInputBuffer(5_000)
                if (i >= 0) {
                    val b = c.getInputBuffer(i)!!
                    val n = ex.readSampleData(b, 0)
                    if (n < 0) { c.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM); inDone = true }
                    else { c.queueInputBuffer(i, 0, n, ex.sampleTime, 0); ex.advance() }
                }
            }
            val o = c.dequeueOutputBuffer(info, 5_000)
            if (o >= 0) {
                val b = c.getOutputBuffer(o)!!.order(java.nio.ByteOrder.LITTLE_ENDIAN).asShortBuffer()
                val bar = ((info.presentationTimeUs.toDouble() / durUs) * bars).toInt().coerceIn(0, bars - 1)
                var j = 0
                while (j < b.remaining()) {
                    if (k++ % 16 == 0) { val v = b.get(j) / 32768.0; sums[bar] += v * v; counts[bar]++ }
                    j++
                }
                c.releaseOutputBuffer(o, false)
                if (info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) outDone = true
            }
        }
        val peaks = (0 until bars).map { if (counts[it] > 0) sqrt(sums[it] / counts[it]) else 0.0 }
        val top = peaks.maxOrNull() ?: 0.0
        return peaks.map { if (top > 0) max(0.06, it / top).toFloat() else 0.06f }
    } catch (e: Exception) {
        return null
    } finally {
        runCatching { codec?.stop() }
        runCatching { codec?.release() }
        ex.release()
    }
}

/** lib/media/music.ts songTags: its cover from its own tags (a small square JPEG, as a data address), its name and length. */
private fun songTags(file: File): Triple<String?, String?, Double> {
    val r = MediaMetadataRetriever()
    return try {
        r.setDataSource(file.absolutePath)
        val seconds = (r.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)?.toLongOrNull() ?: 0L) / 1000.0
        val title = r.extractMetadata(MediaMetadataRetriever.METADATA_KEY_TITLE)?.trim()?.takeIf { it.isNotEmpty() }?.take(80)
        val art = r.embeddedPicture?.let { bytes ->
            runCatching {
                val bmp = android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size) ?: return@runCatching null
                val s = min(bmp.width, bmp.height)
                val square = android.graphics.Bitmap.createBitmap(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s)
                val small = android.graphics.Bitmap.createScaledBitmap(square, 120, 120, true)
                val out = java.io.ByteArrayOutputStream()
                small.compress(android.graphics.Bitmap.CompressFormat.JPEG, 78, out)
                "data:image/jpeg;base64," + android.util.Base64.encodeToString(out.toByteArray(), android.util.Base64.NO_WRAP)
            }.getOrNull()
        }
        Triple(art, title, seconds)
    } catch (e: Exception) {
        Triple(null, null, 0.0)
    } finally {
        runCatching { r.release() }
    }
}

/** status-place.tsx MusicSign: a note in white on a pink-to-violet disc. */
@Composable
fun MusicSign(size: Dp = 34.dp) {
    Canvas(Modifier.size(size)) {
        val u = this.size.width / 24f
        drawCircle(Brush.linearGradient(listOf(Color(0xFFFF4F8B), Color(0xFFA44CF2)), Offset(0f, 0f), Offset(this.size.width, this.size.height)), 9.8f * u, Offset(12f * u, 12f * u))
        // The note, drawn at half size from (6.1, 6.2): its stems and beam, and its two heads.
        val k = 0.5f * u
        fun p(x: Float, y: Float) = Offset(6.1f * u + x * k, 6.2f * u + y * k)
        val stroke = Path().apply { moveTo(p(9f, 18f).x, p(9f, 18f).y); lineTo(p(9f, 5f).x, p(9f, 5f).y); lineTo(p(21f, 3f).x, p(21f, 3f).y); lineTo(p(21f, 16f).x, p(21f, 16f).y) }
        drawPath(stroke, Color.White, style = Stroke(3.6f * k, cap = StrokeCap.Round, join = androidx.compose.ui.graphics.StrokeJoin.Round))
        drawCircle(Color.White, 3.4f * k, p(6f, 18f))
        drawCircle(Color.White, 3.4f * k, p(18f, 16f))
    }
}

/** status-place.tsx VoiceSign: a microphone in white on a green-to-teal rounded square. */
@Composable
fun VoiceSign(size: Dp = 34.dp) {
    Canvas(Modifier.size(size)) {
        val u = this.size.width / 24f
        drawRoundRect(Brush.linearGradient(listOf(Color(0xFF34C759), Color(0xFF00A8A8)), Offset(0f, 0f), Offset(this.size.width, this.size.height)), Offset(2.5f * u, 2.5f * u), Size(19f * u, 19f * u), CornerRadius(9.5f * u))
        val k = 0.5f * u
        fun p(x: Float, y: Float) = Offset(6f * u + x * k, 6.3f * u + y * k)
        drawRoundRect(Color.White, p(8.6f, 2f), Size(6.8f * k, 12.6f * k), CornerRadius(3.4f * k))
        val arc = Path().apply {
            moveTo(p(18.6f, 10.4f).x, p(18.6f, 10.4f).y)
            lineTo(p(18.6f, 11.8f).x, p(18.6f, 11.8f).y)
            arcTo(androidx.compose.ui.geometry.Rect(p(5.4f, 5.2f), p(18.6f, 18.4f)), 0f, 180f, false)
            lineTo(p(5.4f, 10.4f).x, p(5.4f, 10.4f).y)
            moveTo(p(12f, 18.6f).x, p(12f, 18.6f).y)
            lineTo(p(12f, 21.6f).x, p(12f, 21.6f).y)
        }
        drawPath(arc, Color.White, style = Stroke(2.8f * k, cap = StrokeCap.Round))
    }
}

/** status-music.tsx MusicChip: the music on the update being made: its cover or a note, its name to change it, and a cross. */
@Composable
fun MusicChip(pick: MusicPick, light: Boolean, onEdit: () -> Unit, onRemove: () -> Unit) {
    val ink = if (light) INK_DARK else Color.White
    val face = if (light) Modifier.clip(CircleShape).background(INK_DARK.copy(alpha = 0.08f)) else Modifier.glassDark(CircleShape)
    Row(face.height(36.dp), verticalAlignment = Alignment.CenterVertically) {
        Row(
            Modifier.press(scaleTo = 0.97f, onClick = onEdit).semantics { contentDescription = t("status.music.change", "title" to pick.title); role = Role.Button }.padding(start = 12.dp, end = 4.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            val art = remember(pick.art) { songArtOf(pick.art) }
            if (art != null) androidx.compose.foundation.Image(art.asImageBitmap(), null, contentScale = androidx.compose.ui.layout.ContentScale.Crop, modifier = Modifier.size(20.dp).clip(RoundedCornerShape(5.dp)))
            else Icon(Lucide.music, ink, size = 14.dp, stroke = 2f)
            Txt(pick.title, P.type.footnote.copy(fontSize = 13.sp), color = ink, weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.width(androidx.compose.ui.unit.Dp.Unspecified).padding(end = 2.dp))
        }
        Box(Modifier.size(32.dp).semantics { contentDescription = t("status.music.remove"); role = Role.Button }.press(scaleTo = 0.9f, onClick = onRemove), contentAlignment = Alignment.Center) {
            Icon(Lucide.x, ink.copy(alpha = 0.75f), size = 14.dp, stroke = 2f)
        }
    }
}


/** status-music.tsx MusicSheet: choosing the song, and the fifteen seconds of it that play, heard before it is added. */
fun musicSheet(initial: MusicPick?, placeable: Boolean, onDone: (MusicPick) -> Unit) {
    Sheets.show(t("status.music.title")) { close -> MusicSheetBody(initial, placeable, close, onDone) }
}

@androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
@Composable
private fun MusicSheetBody(initial: MusicPick?, placeable: Boolean, close: () -> Unit, onDone: (MusicPick) -> Unit) {
    val c = P.colors
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val feel = LocalHapticFeedback.current
    var pick by remember { mutableStateOf(initial) }
    var peaks by remember { mutableStateOf<List<Float>?>(null) }
    var problem by remember { mutableStateOf<String?>(null) }
    var loading by remember { mutableStateOf(false) }
    var playing by remember { mutableStateOf(false) }
    val player = remember { androidx.media3.exoplayer.ExoPlayer.Builder(context).build() }
    DisposableEffect(player) { onDispose { player.release() } }
    var at by remember { mutableFloatStateOf(0f) }

    // The song's loudness, worked out once per song.
    LaunchedEffect(pick?.file) {
        val f = pick?.file ?: return@LaunchedEffect
        peaks = null
        peaks = withContext(Dispatchers.Default) { songPeaks(f) } ?: List(96) { 0.35f + 0.3f * abs(sin(it * 0.7f)) }
    }
    // The preview plays the window and goes round it again until stopped.
    LaunchedEffect(pick?.file) {
        val f = pick?.file ?: return@LaunchedEffect
        player.setMediaItem(androidx.media3.common.MediaItem.fromUri(Uri.fromFile(f)))
        player.prepare()
    }
    LaunchedEffect(playing, pick?.start) {
        val p = pick ?: return@LaunchedEffect
        if (!playing) { player.pause(); return@LaunchedEffect }
        player.seekTo((p.start * 1000).toLong())
        player.play()
        while (true) {
            withFrameNanos { }
            val now = player.currentPosition / 1000.0
            at = now.toFloat()
            if (now >= p.start + MUSIC_SECONDS || player.playbackState == androidx.media3.common.Player.STATE_ENDED) player.seekTo((p.start * 1000).toLong())
        }
    }

    val choose = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri == null) return@rememberLauncherForActivityResult
        problem = null
        loading = true
        scope.launch {
            val copied = app.parley.android.data.Documents.copy(context, uri)
            if (copied == null) { loading = false; problem = t("status.music.unreadable"); return@launch }
            if (copied.size > PICK_MAX_BYTES) { loading = false; copied.file.delete(); problem = t("status.music.tooBig"); return@launch }
            val (art, tagged, seconds) = withContext(Dispatchers.IO) { songTags(copied.file) }
            loading = false
            if (seconds <= 0) { problem = t("status.music.unreadable"); return@launch }
            // A song's best-known part is rarely its first seconds: the window starts a third of the way in, as a guess to move from.
            pick = MusicPick(copied.file, copied.mime, tagged ?: titleOf(copied.name), max(0.0, min(seconds - MUSIC_SECONDS, seconds / 3)), seconds, art, pick?.shown ?: true)
            playing = true
        }
    }

    Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        AnimatedContent(
            pick?.file,
            transitionSpec = { (fadeIn(tween(180)) + slideInVertically(Motion.springOf(0.3f)) { it / 6 }) togetherWith (fadeOut(tween(120)) + slideOutVertically(Motion.springOf(0.3f)) { -it / 6 }) },
            label = "musicCard",
        ) { file ->
            val p = pick
            if (file == null || p == null) {
                // Choosing a song turns the card into the song itself.
                Row(
                    Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp)).press(scaleTo = 0.99f) { choose.launch(arrayOf("audio/*")) }.padding(16.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(16.dp),
                ) {
                    if (loading) Box(Modifier.size(48.dp), contentAlignment = Alignment.Center) { Spinner(c.foreground, 20.dp) } else SongCover(null, null, 48.dp, 12.dp)
                    Txt(t("status.music.choose"), P.type.headline.copy(fontSize = 16.sp), weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
                    Icon(Lucide.chevronRight, c.mutedForeground, size = 18.dp, stroke = 2f)
                }
            } else Column(verticalArrangement = Arrangement.spacedBy(16.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    val art = remember(p.art) { songArtOf(p.art) }
                    SongCover(p.title, art, 48.dp, 12.dp)
                    Column(Modifier.weight(1f)) {
                        Txt(p.title, P.type.bodyMedium.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold, maxLines = 1)
                        Txt("${mmss(p.start)} – ${mmss(min(p.duration, p.start + MUSIC_SECONDS))}", P.type.footnote.copy(fontSize = 13.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground)
                    }
                    Box(
                        Modifier.size(44.dp).semantics { contentDescription = if (playing) t("status.music.stop") else t("status.music.listen"); role = Role.Button }
                            .press(scaleTo = 0.96f) { playing = !playing }.metal(c, CircleShape),
                        contentAlignment = Alignment.Center,
                    ) {
                        if (playing) Icon(Lucide.pause, c.metalText, size = 18.dp, stroke = 2.2f, filled = true)
                        else Icon(Lucide.play, c.metalText, Modifier.padding(start = 2.dp), size = 18.dp, stroke = 2.2f, filled = true)
                    }
                }
                // The song's shape, and a window over it to drag onto the part that plays.
                val span = min(1.0, MUSIC_SECONDS / p.duration).toFloat()
                val left = (p.start / p.duration).toFloat()
                val grown = remember(p.file) { Animatable(0f) }
                val shape = peaks
                LaunchedEffect(shape) { if (shape != null) grown.animateTo(1f, tween(700, easing = androidx.compose.animation.core.CubicBezierEasing(0.22f, 1f, 0.36f, 1f))) }
                val played = if (playing) ((at - p.start) / MUSIC_SECONDS).toFloat().coerceIn(0f, 1f) else 0f
                val playedOn by animateFloatAsState(if (playing) 1f else 0f, tween(160), label = "playhead")
                Box(
                    Modifier.fillMaxWidth().height(68.dp).clip(RoundedCornerShape(16.dp)).background(c.foreground.copy(alpha = 0.05f))
                        .semantics { contentDescription = t("status.music.part") }
                        .pointerInput(p.file) {
                            detectHorizontalDragGestures(onDragStart = { feel.performHapticFeedback(HapticFeedbackType.TextHandleMove) }) { ch, dx ->
                                ch.consume()
                                val now = pick ?: return@detectHorizontalDragGestures
                                val start = (now.start + dx / size.width * now.duration).coerceIn(0.0, max(0.0, now.duration - min(MUSIC_SECONDS, now.duration)))
                                pick = now.copy(start = start)
                            }
                        },
                ) {
                    Canvas(Modifier.fillMaxSize().padding(horizontal = 8.dp)) {
                        val bars = shape ?: List(96) { 0.12f }
                        val gap = 2.dp.toPx()
                        val w = (size.width - gap * (bars.size - 1)) / bars.size
                        bars.forEachIndexed { i, v ->
                            val pos = i.toFloat() / bars.size
                            val inside = pos >= left && pos < left + span
                            // The song's shape grows up out of the line as soon as it is worked out, left to right.
                            val g = ((grown.value * 1.4f - pos * 0.4f)).coerceIn(0f, 1f)
                            val h = (10f + (if (shape != null) v * g else 0.12f) * 44f).dp.toPx()
                            drawRoundRect(if (inside) c.foreground else c.foreground.copy(alpha = 0.2f), Offset(i * (w + gap), (size.height - h) / 2), Size(w, h), CornerRadius(w / 2))
                        }
                    }
                    Canvas(Modifier.fillMaxSize().padding(horizontal = 4.dp, vertical = 4.dp)) {
                        val x = left * size.width
                        val wide = span * size.width
                        drawRoundRect(c.foreground, Offset(x + 2.dp.toPx(), 0f), Size(wide - 4.dp.toPx(), size.height), CornerRadius(12.dp.toPx()), style = Stroke(2.dp.toPx()))
                        if (playedOn > 0f) drawLine(c.foreground.copy(alpha = playedOn), Offset(x + 2.dp.toPx() + played * (wide - 4.dp.toPx()), 2.dp.toPx()), Offset(x + 2.dp.toPx() + played * (wide - 4.dp.toPx()), size.height - 2.dp.toPx()), 2.dp.toPx(), StrokeCap.Round)
                    }
                }
                // Its record on the update, or the song with only its name in the top bar.
                if (placeable) Row(
                    Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(c.foreground.copy(alpha = 0.05f)).press(scaleTo = 0.99f) { pick = p.copy(shown = !p.shown) }.padding(horizontal = 16.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Txt(t("status.music.show"), P.type.bodyMedium.copy(fontSize = 15.sp), modifier = Modifier.weight(1f))
                    app.parley.android.ui.settings.Toggle(p.shown)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    Button(t("status.music.another"), kind = ButtonKind.Glass) { choose.launch(arrayOf("audio/*")) }
                    Button(t("status.music.add"), Modifier.weight(1f)) {
                        playing = false
                        close()
                        onDone(p)
                    }
                }
            }
        }
        problem?.let { Txt(it, P.type.footnote.copy(fontSize = 13.sp), color = c.danger, modifier = Modifier.padding(horizontal = 4.dp)) }
    }
}

/** status-voice-note.tsx VoiceNoteSheet: the microphone to start and the square to stop, then a listen back, another go, or Done. */
fun voiceNoteSheet(initial: VoicePick?, onDone: (VoicePick) -> Unit) {
    Sheets.show(t("status.compose.mode.voice")) { close -> VoiceNoteBody(initial, close, onDone) }
}

@androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
@Composable
private fun VoiceNoteBody(initial: VoicePick?, close: () -> Unit, onDone: (VoicePick) -> Unit) {
    val c = P.colors
    val context = LocalContext.current
    val feel = LocalHapticFeedback.current
    val recorder = remember { app.parley.android.data.VoiceRecorder(context) }
    DisposableEffect(Unit) { onDispose { recorder.cancel() } }
    var take by remember { mutableStateOf(initial) }
    var recording by remember { mutableStateOf(false) }
    val elapsed by recorder.elapsedMs.collectAsState()
    val level by recorder.level.collectAsState()
    val live = remember { ArrayDeque<Float>() }
    LaunchedEffect(level, recording) { if (recording) { live.addLast(level); while (live.size > 22) live.removeFirst() } }
    val player = remember { androidx.media3.exoplayer.ExoPlayer.Builder(context).build() }
    DisposableEffect(player) { onDispose { player.release() } }
    var playing by remember { mutableStateOf(false) }
    var at by remember { mutableFloatStateOf(0f) }
    fun stop() {
        val done = recorder.finish()
        recording = false
        if (done != null) {
            val f = File(context.cacheDir, "audio/voice-update-${System.currentTimeMillis()}.m4a").apply { parentFile?.mkdirs(); writeBytes(done.bytes) }
            take = VoicePick(f, min(VOICE_NOTE_SECONDS, done.durationS), done.wave.map { it.toFloat() })
        }
    }
    val askMic = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { ok -> if (ok && recorder.start()) { recording = true; feel.performHapticFeedback(HapticFeedbackType.LongPress) } }
    // A note stops by itself at fifteen seconds.
    LaunchedEffect(recording, elapsed) { if (recording && elapsed >= VOICE_NOTE_SECONDS * 1000) stop() }
    LaunchedEffect(take?.file) { take?.file?.let { player.setMediaItem(androidx.media3.common.MediaItem.fromUri(Uri.fromFile(it))); player.prepare() } }
    LaunchedEffect(playing) {
        if (!playing) { player.pause(); return@LaunchedEffect }
        if (player.playbackState == androidx.media3.common.Player.STATE_ENDED) player.seekTo(0)
        player.play()
        while (playing) {
            withFrameNanos { }
            at = player.currentPosition / 1000f
            if (player.playbackState == androidx.media3.common.Player.STATE_ENDED) { playing = false; at = 0f }
        }
    }

    Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(20.dp)) {
        Box(Modifier.fillMaxWidth().height(48.dp), contentAlignment = Alignment.Center) {
            val tk = take
            if (tk != null) VoiceNoteArt(tk.wave, tk.seconds, { if (tk.seconds > 0) (at / tk.seconds).toFloat() else 0f }, playing)
            else Canvas(Modifier.width((22 * 5.5f).dp).height(40.dp)) {
                val w = 3.dp.toPx()
                val gap = 2.5.dp.toPx()
                val shown = List(max(0, 22 - live.size)) { 0.08f } + live.toList()
                shown.forEachIndexed { i, v ->
                    val h = size.height * v.coerceIn(0.12f, 1f)
                    drawRoundRect(if (recording) c.foreground else c.foreground.copy(alpha = 0.25f), Offset(i * (w + gap), (size.height - h) / 2), Size(w, h), CornerRadius(w / 2))
                }
            }
        }
        val secs = min(VOICE_NOTE_SECONDS, elapsed / 1000.0)
        Txt(
            take?.let { app.parley.android.data.Fmt.callDuration(max(1L, Math.round(it.seconds))) } ?: "${app.parley.android.data.Fmt.callDuration(secs.toLong()).ifEmpty { "0:00" }} / ${app.parley.android.data.Fmt.callDuration(VOICE_NOTE_SECONDS.toLong())}",
            P.type.subhead.copy(fontSize = 14.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, weight = FontWeight.SemiBold,
        )
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(24.dp)) {
            if (take != null) {
                Box(Modifier.size(48.dp).semantics { contentDescription = t("status.voice.again"); role = Role.Button }.press(scaleTo = 0.94f) { playing = false; at = 0f; take = null }.glass(c, CircleShape), contentAlignment = Alignment.Center) {
                    Icon(Lucide.rotateCcw, c.foreground, size = 19.dp, stroke = 1.9f)
                }
                Box(Modifier.size(72.dp).semantics { contentDescription = if (playing) t("status.voice.pause") else t("status.voice.play"); role = Role.Button }.press(scaleTo = 0.96f) { playing = !playing }.clip(CircleShape).background(Brush.verticalGradient(listOf(Color(0xFF3A3632), Color(0xFF1D1B18)))), contentAlignment = Alignment.Center) {
                    if (playing) Icon(Lucide.pause, Color.White, size = 26.dp, filled = true) else Icon(Lucide.play, Color.White, Modifier.padding(start = 3.dp), size = 26.dp, filled = true)
                }
                Spacer(Modifier.size(48.dp))
            } else {
                // The ring fills as the fifteen seconds go.
                val ring by animateFloatAsState(if (recording) (secs / VOICE_NOTE_SECONDS).toFloat() else 0f, tween(300), label = "ring")
                Box(
                    Modifier.size(92.dp).semantics { contentDescription = if (recording) t("status.voice.stop") else t("status.voice.start"); role = Role.Button }.press(scaleTo = 0.96f) {
                        if (recording) stop()
                        else if (androidx.core.content.ContextCompat.checkSelfPermission(context, android.Manifest.permission.RECORD_AUDIO) == android.content.pm.PackageManager.PERMISSION_GRANTED) {
                            if (recorder.start()) { recording = true; feel.performHapticFeedback(HapticFeedbackType.LongPress) }
                        } else askMic.launch(android.Manifest.permission.RECORD_AUDIO)
                    },
                    contentAlignment = Alignment.Center,
                ) {
                    Canvas(Modifier.fillMaxSize()) {
                        val sw = 4.dp.toPx() * size.width / 92.dp.toPx()
                        drawCircle(c.foreground.copy(alpha = 0.12f), size.width / 2 - sw / 2, style = Stroke(sw))
                        if (ring > 0f) rotate(-90f) { drawArc(c.foreground, 0f, 360f * ring, false, Offset(sw / 2, sw / 2), Size(size.width - sw, size.height - sw), style = Stroke(sw, cap = StrokeCap.Round)) }
                    }
                    AnimatedContent(recording, transitionSpec = { (fadeIn(tween(160)) + androidx.compose.animation.scaleIn(Motion.springOf(0.3f), 0.6f)) togetherWith (fadeOut(tween(120)) + androidx.compose.animation.scaleOut(tween(160), 0.6f)) }, label = "recKey") { on ->
                        Box(Modifier.size(70.dp).clip(CircleShape).background(if (on) Color(0xFFE5484D) else Color(0xFF1D1B18)), contentAlignment = Alignment.Center) {
                            if (on) Box(Modifier.size(22.dp).clip(RoundedCornerShape(5.dp)).background(Color.White))
                            else Icon(Lucide.mic, Color.White, size = 28.dp, stroke = 1.9f)
                        }
                    }
                }
            }
        }
        Txt(
            if (take != null) t("status.voice.ready") else if (recording) t("status.voice.recording") else t("status.voice.hint", "max" to VOICE_NOTE_SECONDS.toInt()),
            P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground,
        )
        Button(t("common.done"), Modifier.fillMaxWidth(), enabled = take != null && !recording) {
            val tk = take ?: return@Button
            playing = false
            close()
            onDone(tk)
        }
    }
}
