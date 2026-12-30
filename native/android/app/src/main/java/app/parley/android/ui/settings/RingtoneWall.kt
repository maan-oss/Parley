package app.parley.android.ui.settings

import app.parley.android.ui.components.clearGlass
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioTrack
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.AnimationVector2D
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.VectorConverter
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.absoluteOffset
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.layoutId
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.calls.Decode
import app.parley.android.calls.Rings
import app.parley.android.data.t
import app.parley.android.ui.auth.FloatField
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.SheetSpec
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sqrt

/** The person's own sounds (lib/custom-sounds.ts), as the engine keeps them on this phone and in the account's vault. */
object OwnSounds {
    const val MAX_SECONDS = 20.0
    const val MIN_SECONDS = 3.0
    const val MAX_SOUNDS = 12
    const val RATE = 22050

    class Sound(val id: String, val name: String, val duration: Double, val peaks: List<Float>)

    private val _list = MutableStateFlow<List<Sound>>(emptyList())
    val list = _list.asStateFlow()

    suspend fun refresh() = withContext(Dispatchers.IO) {
        _list.value = runCatching {
            val a = JSONArray(ParleyApp.instance.repo.engine.soundsList())
            (0 until a.length()).map { a.getJSONObject(it) }.map { o ->
                val p = o.optJSONArray("peaks") ?: JSONArray()
                Sound(o.optString("id"), o.optString("name"), o.optDouble("duration", 0.0), (0 until p.length()).map { p.optDouble(it, 0.0).toFloat() })
            }
        }.getOrDefault(_list.value)
    }

    /** In step with the account's other devices: what they made comes down, what this phone made goes up. */
    suspend fun sync() {
        withContext(Dispatchers.IO) { runCatching { ParleyApp.instance.repo.engine.soundsSync() } }
        refresh()
    }

    // A sound's picture (the video's frame or the song's cover), kept on this phone beside its sound.
    private val covers = java.util.concurrent.ConcurrentHashMap<String, androidx.compose.ui.graphics.ImageBitmap>()
    fun coverFile(id: String) = File(File(ParleyApp.instance.filesDir, "sound-covers").apply { mkdirs() }, "${id.removePrefix("sound:").filter { it.isLetterOrDigit() || it == '-' }}.jpg")
    fun coverCached(id: String) = covers[id.removePrefix("sound:")]
    suspend fun cover(id: String): androidx.compose.ui.graphics.ImageBitmap? = withContext(Dispatchers.IO) {
        val key = id.removePrefix("sound:")
        covers[key] ?: coverFile(key).takeIf { it.exists() }?.let { f -> android.graphics.BitmapFactory.decodeFile(f.path)?.asImageBitmap()?.also { covers[key] = it } }
    }
    fun keepCover(id: String, bmp: android.graphics.Bitmap) {
        val key = id.removePrefix("sound:")
        runCatching { coverFile(key).outputStream().use { bmp.compress(android.graphics.Bitmap.CompressFormat.JPEG, 86, it) } }
        covers[key] = bmp.asImageBitmap()
        coverVersion.intValue++
    }
    /** Bumped whenever a ringtone's picture is set or taken away, so every cover showing it draws it again. */
    val coverVersion = androidx.compose.runtime.mutableIntStateOf(0)
    fun hasCover(id: String) = coverFile(id.removePrefix("sound:")).exists()
    fun dropCover(id: String) {
        val key = id.removePrefix("sound:")
        runCatching { coverFile(key).delete() }
        covers.remove(key)
        coverVersion.intValue++
    }
    /** A photo chosen for a ringtone: its middle square, 640 across, kept as its picture. */
    suspend fun setCover(context: android.content.Context, id: String, uri: Uri): Boolean = withContext(Dispatchers.IO) {
        val src = runCatching {
            if (android.os.Build.VERSION.SDK_INT >= 28) android.graphics.ImageDecoder.decodeBitmap(android.graphics.ImageDecoder.createSource(context.contentResolver, uri)) { d, info, _ ->
                d.allocator = android.graphics.ImageDecoder.ALLOCATOR_SOFTWARE
                val m = minOf(info.size.width, info.size.height)
                if (m > 1280) d.setTargetSampleSize(m / 1280)
            } else context.contentResolver.openInputStream(uri)!!.use { android.graphics.BitmapFactory.decodeStream(it) }
        }.getOrNull() ?: return@withContext false
        val side = minOf(src.width, src.height)
        val sq = android.graphics.Bitmap.createBitmap(src, (src.width - side) / 2, (src.height - side) / 2, side, side)
        val out = android.graphics.Bitmap.createScaledBitmap(sq, 640, 640, true)
        withContext(Dispatchers.Main) { keepCover(id, out) }
        true
    }

    /** The picture a file gives a ringtone made from it: a song's own cover, else a video's frame at `at` seconds. */
    fun pictureOf(context: android.content.Context, uri: Uri, at: Double): android.graphics.Bitmap? = runCatching {
        val r = android.media.MediaMetadataRetriever()
        try {
            r.setDataSource(context, uri)
            val art = r.embeddedPicture?.let { android.graphics.BitmapFactory.decodeByteArray(it, 0, it.size) }
            val pic = art ?: r.getFrameAtTime((at * 1_000_000).toLong(), android.media.MediaMetadataRetriever.OPTION_CLOSEST_SYNC)
            pic?.let { b ->
                val side = 480f / maxOf(b.width, b.height)
                if (side < 1f) android.graphics.Bitmap.createScaledBitmap(b, (b.width * side).toInt().coerceAtLeast(1), (b.height * side).toInt().coerceAtLeast(1), true) else b
            }
        } finally { r.release() }
    }.getOrNull()

    fun name(ref: String): String = _list.value.firstOrNull { "sound:${it.id}" == ref }?.name?.takeIf { it.isNotBlank() } ?: t("settings.ringtone.yourSound")

    /** custom-sounds.ts peaksOf: the loudness in `n` steps, 0 to 1. */
    fun peaksOf(data: FloatArray, n: Int): List<Float> {
        val step = max(1, data.size / n)
        val out = FloatArray(n)
        var top = 0f
        for (i in 0 until n) {
            val from = i * step
            val to = min(data.size, from + step)
            var sum = 0.0
            var j = from
            while (j < to) { sum += data[j] * data[j]; j += 4 }
            val rms = sqrt(sum / max(1.0, (to - from) / 4.0)).toFloat()
            out[i] = rms
            top = max(top, rms)
        }
        return out.map { if (top > 0f) (it / top * 100).roundToInt() / 100f else 0f }
    }

    /** custom-sounds.ts cut: the part from `from` for `length` seconds, faded at each end, its loudest point brought to a common level. */
    fun cut(data: FloatArray, from: Double, length: Double, fade: Boolean): FloatArray {
        val a = (from * RATE).toInt().coerceIn(0, data.size)
        val n = (length * RATE).roundToInt().coerceIn(1, data.size - a)
        val out = data.copyOfRange(a, a + n)
        if (fade) {
            val f = (min(0.6, length / 6) * RATE).toInt().coerceAtLeast(1)
            for (i in 0 until min(f, n)) { out[i] *= i.toFloat() / f; out[n - 1 - i] *= i.toFloat() / f }
        }
        var top = 0f
        for (x in out) top = max(top, abs(x))
        if (top > 0.001f) { val k = 0.89f / top; for (i in out.indices) out[i] *= k }
        return out
    }

    fun shorts(data: FloatArray): ShortArray = ShortArray(data.size) { (data[it].coerceIn(-1f, 1f) * if (data[it] < 0) 32768f else 32767f).toInt().toShort() }

    /** custom-sounds.ts wavOf: one channel of 16-bit samples. */
    fun wav(data: FloatArray): ByteArray {
        val b = ByteBuffer.allocate(44 + data.size * 2).order(ByteOrder.LITTLE_ENDIAN)
        b.put("RIFF".toByteArray()).putInt(36 + data.size * 2).put("WAVE".toByteArray()).put("fmt ".toByteArray())
        b.putInt(16).putShort(1).putShort(1).putInt(RATE).putInt(RATE * 2).putShort(2).putShort(16)
        b.put("data".toByteArray()).putInt(data.size * 2)
        for (s in shorts(data)) b.putShort(s)
        return b.array()
    }
}

// ringtone-picker.tsx SOUND_HUES: a sound of one's own gets a colour of its own, from its id.
private val SOUND_HUES = listOf(262 to 78, 200 to 82, 338 to 76, 24 to 88, 160 to 62, 292 to 64)

/** ringtone-picker.tsx SoundCover: a sound of one's own drawn as its loudness, a skyline of bars on a colour of its own. */
@Composable
private fun SoundCover(id: String, peaks: List<Float>, modifier: Modifier = Modifier) {
    var h = 0L
    for (ch in id) h = (h * 31 + ch.code) and 0xffffffffL
    val (hue, sat) = SOUND_HUES[(h % SOUND_HUES.size).toInt()]
    val light = Color.hsl(hue.toFloat(), sat / 100f, 0.72f)
    val deep = Color.hsl(((hue + 28) % 360).toFloat(), sat / 100f, 0.46f)
    // Its own picture where it has one: the video's frame at the part chosen, or the song's own cover.
    val version = OwnSounds.coverVersion.intValue
    val picture by androidx.compose.runtime.produceState(OwnSounds.coverCached(id), id, version) { value = OwnSounds.coverCached(id) ?: OwnSounds.cover(id) }
    val bars = peaks.ifEmpty { List(24) { 0.4f } }
    val count = 12
    val shown = List(count) { k -> bars.getOrElse((k * bars.size) / count) { 0.4f }.coerceIn(0f, 1f) }
    Box(modifier.fillMaxSize()) {
        Canvas(Modifier.fillMaxSize()) {
            drawRect(Brush.radialGradient(listOf(light, deep), center = Offset(size.width * 0.3f, size.height * 0.15f), radius = size.width * 1.1f))
        }
        picture?.let { androidx.compose.foundation.Image(it, null, Modifier.fillMaxSize(), contentScale = androidx.compose.ui.layout.ContentScale.Crop) }
        Canvas(Modifier.fillMaxSize()) {
            // The sound's own shape: twelve bars, centred in the tile and well inside its edges (over a picture, along its foot
            // on a soft shade so they read on any frame).
            val onPicture = picture != null
            val band = if (onPicture) size.height * 0.22f else size.height * 0.5f
            val mid = if (onPicture) size.height - band * 0.5f - size.height * 0.09f else size.height / 2f
            if (onPicture) drawRect(Brush.verticalGradient(listOf(Color.Transparent, Color.Black.copy(alpha = 0.42f)), startY = size.height * 0.55f, endY = size.height), Offset(0f, size.height * 0.55f), Size(size.width, size.height * 0.45f))
            val span = size.width * 0.62f
            val gap = span * 0.045f
            val w = (span - gap * (count - 1)) / count
            val x0 = (size.width - span) / 2f
            shown.forEachIndexed { i, p ->
                val bh = (band * (0.22f + p * 0.78f)).coerceAtLeast(w)
                val x = x0 + i * (w + gap)
                drawRoundRect(Color.White.copy(alpha = 0.92f), Offset(x, mid - bh / 2), Size(w, bh), CornerRadius(w / 2))
            }
        }
    }
}

/** One of Parley's rings: its own picture where one has been put on it, else its drawn cover. */
@Composable
private fun BuiltInCover(id: String) {
    val version = OwnSounds.coverVersion.intValue
    val picture by androidx.compose.runtime.produceState(OwnSounds.coverCached(id), id, version) { value = OwnSounds.coverCached(id) ?: OwnSounds.cover(id) }
    Box(Modifier.fillMaxSize()) {
        val (light, deep) = RING_COVERS.getValue(id)
        if (picture == null) CoverTile(id, light, deep, Modifier.fillMaxSize())
        androidx.compose.animation.AnimatedVisibility(picture != null, Modifier.fillMaxSize(), enter = androidx.compose.animation.fadeIn(tween(260)), exit = androidx.compose.animation.fadeOut(tween(200))) {
            picture?.let { androidx.compose.foundation.Image(it, null, Modifier.fillMaxSize(), contentScale = androidx.compose.ui.layout.ContentScale.Crop) }
        }
    }
}

/**
 * ringtone-picker.tsx Listening: over the cover playing, a small dark pill at its foot with the pause sign and five bars moving
 * with the sound's own loudness (rising at once with a beat, falling back slowly). It grows in as it starts and away as it stops.
 */
@Composable
private fun Listening(on: Boolean, modifier: Modifier = Modifier, bare: Color? = null) {
    val k by animateFloatAsState(if (on) 1f else 0f, tween(300, easing = CubicBezierEasing(0.34f, 1.3f, 0.64f, 1f)), label = "listen")
    if (k <= 0.001f && !on) return
    val shown = remember { FloatArray(5) { 0.2f } }
    var frame by remember { mutableLongStateOf(0L) }
    LaunchedEffect(on) {
        val bands = FloatArray(5)
        var first = 0L
        while (on && isActive) {
            androidx.compose.runtime.withFrameNanos { now ->
                if (first == 0L) first = now
                // Played through (should the track's own end not have been heard): the pill goes.
                val length = Rings.previewSeconds
                val gone = (now - first) / 1e9
                if ((length > 0 && gone > length + 0.8) || (length <= 0 && gone > 3)) Rings.stopPreview()
                val live = Rings.levels(bands)
                for (i in 0 until 5) {
                    // One of the phone's own is played by the phone, which doesn't say how loud it is: the bars keep a time of their own.
                    val want = if (live) 0.2f + bands[i] * 0.8f else if (bare != null) 0.45f + 0.35f * kotlin.math.sin(now / 1.6e8 + i * 1.3).toFloat() else 0.2f
                    shown[i] += (want - shown[i]) * (if (want > shown[i]) 0.55f else 0.12f)
                }
                frame = now
            }
        }
    }
    Row(
        modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; scaleX = 0.75f + 0.25f * k; scaleY = 0.75f + 0.25f * k; alpha = k.coerceIn(0f, 1f) }
            .height(28.dp).then(if (bare == null) Modifier.clearGlass(CircleShape).padding(start = 10.dp, end = 12.dp) else Modifier),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        if (bare == null) Canvas(Modifier.size(10.dp)) {
            val w = size.width * 0.3f
            drawRoundRect(Color.White, Offset(size.width * 0.08f, 0f), Size(w, size.height), CornerRadius(1.dp.toPx()))
            drawRoundRect(Color.White, Offset(size.width * 0.62f, 0f), Size(w, size.height), CornerRadius(1.dp.toPx()))
        }
        Canvas(Modifier.width(23.dp).height(14.dp)) {
            frame // drawn again each frame, laid out once
            val bw = 3.dp.toPx()
            val gap = (size.width - 5 * bw) / 4
            for (i in 0 until 5) {
                val bh = size.height * shown[i]
                drawRoundRect((bare ?: Color.White), Offset(i * (bw + gap), (size.height - bh) / 2), Size(bw, bh), CornerRadius(bw / 2))
            }
        }
    }
}

/** A cover on the wall: its picture, ringed when chosen, the pill while it plays, a lock while it's Plus's, and its name under it. */
@Composable
private fun RingCover(
    label: String,
    on: Boolean,
    playing: Boolean,
    locked: Boolean,
    modifier: Modifier = Modifier,
    editing: Boolean = false,
    onRemove: (() -> Unit)? = null,
    onPicture: (() -> Unit)? = null,
    onTap: () -> Unit,
    art: @Composable () -> Unit,
) {
    val c = P.colors
    // The ring eases in and out without passing zero (a spring that overshot gave the cover a negative padding: a crash).
    val ring = animateFloatAsState(if (on) 1f else 0f, tween(220, easing = FastOutSlowInEasing), label = "ring").value.coerceIn(0f, 1f)
    val ink = c.foreground
    Column(modifier, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
        Box {
            Box(
                Modifier.fillMaxWidth().aspectRatio(1f)
                    .drawWithContent {
                        drawContent()
                        if (ring > 0f) {
                            val w = 2.dp.toPx()
                            drawRoundRect(ink.copy(alpha = ring), topLeft = Offset(w / 2, w / 2), size = Size(size.width - w, size.height - w), cornerRadius = CornerRadius(24.dp.toPx() - w / 2), style = Stroke(w))
                        }
                    }
                    .semantics { role = Role.RadioButton; stateDescription = if (on) t("chats.group.selected") else "" }
                    .then(
                        if (onPicture == null) Modifier.press(scaleTo = 0.96f, onClick = onTap)
                        // Held, it offers a picture of one's own for it.
                        else Modifier.combinedClickable(interactionSource = null, indication = app.parley.android.ui.components.PressLook.of(0.96f), onLongClick = onPicture, onClick = { if (editing) onPicture() else onTap() }),
                    ),
            ) {
                // The ring is drawn and the cover shrinks inside it as pictures only: nothing is laid out again while it moves.
                Box(Modifier.fillMaxSize().graphicsLayer { val k = 1f - 2f * 5.dp.toPx() * ring / size.width.coerceAtLeast(1f); scaleX = k; scaleY = k }.clip(RoundedCornerShape(22.dp))) {
                    art()
                    Listening(playing, Modifier.align(Alignment.BottomCenter).padding(bottom = 8.dp))
                    if (locked) Box(Modifier.align(Alignment.TopEnd).padding(8.dp).size(24.dp).clip(CircleShape).background(c.card), contentAlignment = Alignment.Center) {
                        Icon(Lucide.lock, c.mutedForeground, size = 11.dp, stroke = 2.4f)
                    }
                }
            }
            if (onPicture != null) {
                // Editing, each cover carries a small picture key at its foot: a tap there (or anywhere on it) puts a photo on it.
                val k by animateFloatAsState(if (editing) 1f else 0f, spring(dampingRatio = 0.62f, stiffness = 520f), label = "picture")
                if (k > 0.01f) Box(
                    Modifier.align(Alignment.BottomEnd).offset(6.dp, 6.dp).size(30.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; scaleX = 0.4f + 0.6f * k; scaleY = 0.4f + 0.6f * k; alpha = k.coerceIn(0f, 1f) }
                        .metal(c, CircleShape)
                        .semantics { contentDescription = t("setup.name.changePhoto") }
                        .press(scaleTo = 0.9f, enabled = editing, onClick = onPicture),
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.imagePlus, c.metalText, size = 15.dp, stroke = 2.2f) }
            }
            if (onRemove != null) {
                val k by animateFloatAsState(if (editing) 1f else 0f, spring(dampingRatio = 0.62f, stiffness = 520f), label = "remove")
                if (k > 0.01f) Box(
                    Modifier.align(Alignment.TopStart).offset((-6).dp, (-6).dp).size(28.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; scaleX = 0.4f + 0.6f * k; scaleY = 0.4f + 0.6f * k; alpha = k.coerceIn(0f, 1f) }
                        .clip(CircleShape).background(c.danger)
                        .semantics { contentDescription = t("settings.ringtone.delete", "name" to label) }
                        .press(scaleTo = 0.9f, enabled = editing, onClick = onRemove),
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.minus, Color.White, size = 15.dp, stroke = 3f) }
            }
        }
        Txt(label, P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 15.sp), color = if (on) c.foreground else c.mutedForeground, weight = if (on) FontWeight.SemiBold else FontWeight.Normal, maxLines = 1)
    }
}

/** Three across; a cell that moves (one made, one deleted) glides to its new place rather than jumping. */
@Composable
private fun CoverGrid(keys: List<String>, cell: @Composable (String) -> Unit) {
    val scope = rememberCoroutineScope()
    val places = remember { HashMap<String, Animatable<IntOffset, AnimationVector2D>>() }
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    Layout(content = { keys.forEach { k -> key(k) { Box(Modifier.layoutId(k)) { cell(k) } } } }) { measurables, cons ->
        val gx = 12.dp.roundToPx()
        val gy = 16.dp.roundToPx()
        val w = (cons.maxWidth - 2 * gx) / 3
        val ps = measurables.map { it.measure(Constraints.fixedWidth(w)) }
        val h = ps.maxOfOrNull { it.height } ?: 0
        val rows = (ps.size + 2) / 3
        places.keys.retainAll(measurables.map { it.layoutId as String }.toSet())
        layout(cons.maxWidth, max(0, rows * h + (rows - 1) * gy)) {
            ps.forEachIndexed { i, p ->
                val k = measurables[i].layoutId as String
                val col = if (rtl) 2 - i % 3 else i % 3
                val target = IntOffset(col * (w + gx), (i / 3) * (h + gy))
                val a = places.getOrPut(k) { Animatable(target, IntOffset.VectorConverter) }
                if (a.targetValue != target) scope.launch { a.animateTo(target, spring(dampingRatio = 0.78f, stiffness = 420f)) }
                p.place(a.value)
            }
        }
    }
}

/** One of your own as it comes and goes: it grows in when made and shrinks away when deleted. */
@Composable
private fun Arriving(fresh: Boolean, leaving: Boolean, onGone: () -> Unit, content: @Composable () -> Unit) {
    val k = remember { Animatable(if (fresh) 0f else 1f) }
    LaunchedEffect(leaving) {
        if (leaving) {
            k.animateTo(0f, tween(200, easing = CubicBezierEasing(0.4f, 0f, 1f, 1f)))
            onGone()
        } else k.animateTo(1f, spring(dampingRatio = 0.8f, stiffness = 420f))
    }
    Box(Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; val s = 0.6f + 0.4f * k.value; scaleX = s; scaleY = s; alpha = k.value.coerceIn(0f, 1f) }) { content() }
}

/**
 * ringtone-picker.tsx RingtoneSheet: the ringtones as a wall of covers, each a picture of something you can hear. A tap picks it
 * and plays it, the cover listening back while it plays; a tap on the one playing stops it. Parley's own first; then Plus's,
 * each with a lock while the account hasn't Plus (a tap then only plays it); then "Your ringtones": any video or song made into
 * a ring (SoundMaker), kept on every device of the account. `reopen` shows the wall again after the maker closes.
 */
@Composable
internal fun RingtoneWall(current: String, plus: Boolean, onLocked: () -> Unit, reopen: () -> Unit = {}, defaultLabel: String? = null, onPick: (String) -> Unit) {
    val c = P.colors
    val scope = rememberCoroutineScope()
    var picked by remember { mutableStateOf(current) }
    val playing by Rings.playing.collectAsStateWithLifecycle()
    val sounds by OwnSounds.list.collectAsStateWithLifecycle()
    var editing by remember { mutableStateOf(false) }
    var leaving by remember { mutableStateOf(setOf<String>()) }
    val firstSeen = remember { mutableStateOf<Set<String>?>(null) }
    LaunchedEffect(Unit) {
        OwnSounds.refresh()
        firstSeen.value = OwnSounds.list.value.map { it.id }.toSet()
        OwnSounds.sync()
    }
    DisposableEffect(Unit) { onDispose { Rings.stopPreview() } }

    fun tap(id: String, locked: Boolean = false) {
        if (playing == id) return Rings.stopPreview()
        if (!locked) {
            picked = id
            onPick(id)
        }
        Rings.preview(id)
    }

    val pick = rememberLauncherForActivityResult(ActivityResultContracts.OpenDocument()) { uri: Uri? ->
        if (uri == null) return@rememberLauncherForActivityResult
        Rings.stopPreview()
        SoundMaker.open(uri, onSaved = { id -> picked = id; onPick(id) }, back = reopen)
    }
    // A picture of one's own on any ring (Parley's, Plus's, or one made): from the photos, its middle square.
    val context = androidx.compose.ui.platform.LocalContext.current
    var pictureFor by remember { mutableStateOf<String?>(null) }
    val photo = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri: Uri? ->
        val id = pictureFor
        pictureFor = null
        if (uri == null || id == null) return@rememberLauncherForActivityResult
        scope.launch { if (!OwnSounds.setCover(context, id, uri)) Toasts.show(t("errors.media.photoUnreadableTry")) }
    }
    fun choosePicture(id: String) {
        pictureFor = id
        runCatching { photo.launch(androidx.activity.result.PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }
    }
    val holdAt = remember { HashMap<String, androidx.compose.ui.geometry.Rect>() }
    fun pictureMenu(id: String) {
        if (editing) return choosePicture(id)
        val items = buildList {
            add(app.parley.android.ui.components.MenuItem("photo", t("setup.name.changePhoto"), Lucide.imagePlus) { choosePicture(id) })
            if (OwnSounds.hasCover(id)) add(app.parley.android.ui.components.MenuItem("drop", t("settings.business.items.removePhoto"), Lucide.trash2, danger = true) { OwnSounds.dropCover(id) })
        }
        app.parley.android.ui.components.Menus.show(app.parley.android.ui.components.MenuSpec(items, anchor = holdAt[id] ?: androidx.compose.ui.geometry.Rect.Zero))
    }
    fun make() {
        if (!plus) return onLocked()
        editing = false
        if (sounds.size >= OwnSounds.MAX_SOUNDS) return Toasts.show(t("settings.ringtone.full", "count" to OwnSounds.MAX_SOUNDS))
        runCatching { pick.launch(arrayOf("audio/*", "video/*")) }
    }
    fun remove(s: OwnSounds.Sound) {
        val ref = "sound:${s.id}"
        if (playing == ref) Rings.stopPreview()
        if (picked == ref) {
            picked = "classic"
            onPick("classic")
        }
        leaving = leaving + s.id
    }

    Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(18.dp)) {
        // A chat's or a folder's first choice: follow what is above it, with the name it comes to.
        if (defaultLabel != null) Row(
            Modifier.fillMaxWidth().heightIn(min = 56.dp).glass(c, RoundedCornerShape(20.dp)).press(scaleTo = 0.99f) {
                picked = "default"
                onPick("default")
                Rings.preview(Rings.chosen())
            }.padding(horizontal = 16.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            Icon(Lucide.phoneIncoming, c.foreground, size = 19.dp, stroke = 1.8f)
            Txt(defaultLabel, P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
            app.parley.android.ui.components.RadioMark(picked == "default")
        }
        // Everyone's, in a plain list, as the phone's own sound settings have them: a tap picks one and plays it.
        val phones by app.parley.android.calls.PhoneRings.chosen.collectAsStateWithLifecycle()
        Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp), shadow = false).clip(RoundedCornerShape(22.dp))) {
            Rings.OPEN.forEachIndexed { i, id ->
                if (i > 0) RowLine()
                RingRow(t("settings.ringtone.$id"), picked == id, playing == id) { tap(id) }
            }
            // The phone's own, for the app's ring (a chat's or a folder's goes with the account to devices that don't have them).
            if (defaultLabel == null) {
                RowLine()
                val on = app.parley.android.calls.PhoneRings.isPhone(picked)
                Row(
                    Modifier.fillMaxWidth().heightIn(min = 54.dp).press(scaleTo = 0.99f) { Rings.stopPreview(); phoneRingSheet(back = reopen) { id -> onPick(id) } }.padding(horizontal = 16.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
                ) {
                    app.parley.android.ui.components.RadioMark(on)
                    Column(Modifier.weight(1f)) {
                        Txt(t("settings.ringtone.phone"), P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.Medium, maxLines = 1)
                        if (on) Txt(remember(phones) { app.parley.android.calls.PhoneRings.name(picked) }, P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                    }
                    Icon(Lucide.chevronRight, c.mutedForeground, size = 17.dp, stroke = 2f)
                }
            }
        }
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Icon(Lucide.gem, c.foreground, size = 21.dp, stroke = 1.9f)
            Txt(t("settings.plus.title"), P.type.headline.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold)
        }
        CoverGrid(RING_COVERS.keys.filter { it != "classic" }) { id ->
            RingCover(t("settings.ringtone.$id"), picked == id, playing == id, !plus, Modifier.boundsAt { holdAt[id] = it }, editing = editing, onPicture = { pictureMenu(id) }, onTap = { tap(id, locked = !plus) }) {
                BuiltInCover(id)
            }
        }
        Row(Modifier.fillMaxWidth().heightIn(min = 32.dp).padding(horizontal = 4.dp), verticalAlignment = Alignment.CenterVertically) {
            Txt(t("settings.ringtone.yours"), P.type.headline.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
            Box(Modifier.clip(CircleShape).press(scaleTo = 0.95f) { editing = !editing }.padding(horizontal = 8.dp, vertical = 4.dp)) {
                Txt(if (editing) t("common.done") else t("settings.ringtone.edit"), P.type.body.copy(fontSize = 14.sp), color = if (c.dark) c.metalTop else c.metalMid, weight = FontWeight.SemiBold)
            }
        }
        CoverGrid(listOf("+make") + sounds.map { it.id }) { key ->
            if (key == "+make") {
                Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Box(Modifier.fillMaxWidth().aspectRatio(1f).clip(RoundedCornerShape(22.dp)).press(scaleTo = 0.96f) { make() }.semantics { role = Role.Button; contentDescription = t("settings.ringtone.make") }) {
                        CoverTile("yours", 0xFFFFE6F0, 0xFFF3A2C4, Modifier.fillMaxSize())
                        Box(Modifier.align(Alignment.BottomStart).padding(8.dp).size(28.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) {
                            Icon(Lucide.plus, c.metalText, size = 15.dp, stroke = 2.6f)
                        }
                        if (!plus) Box(Modifier.align(Alignment.TopEnd).padding(8.dp).size(24.dp).clip(CircleShape).background(c.card), contentAlignment = Alignment.Center) {
                            Icon(Lucide.lock, c.mutedForeground, size = 11.dp, stroke = 2.4f)
                        }
                    }
                    Txt(t("settings.ringtone.make"), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 15.sp), color = c.mutedForeground, maxLines = 2, align = androidx.compose.ui.text.style.TextAlign.Center)
                }
            } else {
                val s = sounds.firstOrNull { it.id == key } ?: return@CoverGrid
                val ref = "sound:${s.id}"
                val seen = firstSeen.value
                Arriving(fresh = seen != null && s.id !in seen, leaving = s.id in leaving, onGone = {
                    Rings.forget(ref)
                    scope.launch {
                        withContext(Dispatchers.IO) { runCatching { ParleyApp.instance.repo.engine.soundsRemove(ref); OwnSounds.coverFile(ref).delete() } }
                        OwnSounds.refresh()
                        leaving = leaving - s.id
                        Toasts.show(t("settings.ringtone.deleted"))
                    }
                }) {
                    val label = s.name.ifBlank { t("settings.ringtone.yourSound") }
                    RingCover(label, picked == ref, playing == ref, false, Modifier.boundsAt { holdAt[ref] = it }, editing = editing, onRemove = { remove(s) }, onPicture = { pictureMenu(ref) }, onTap = { if (!editing) tap(ref) }) { SoundCover(s.id, s.peaks) }
                }
            }
        }
    }
}


// ----- Making a ringtone from a video or a song -----

private fun fmt(s: Double): String = "%d:%02d".format((s / 60).toInt(), (s % 60).toInt())

/**
 * ringtone-picker.tsx SoundMaker: the sound of the file chosen, bar by bar, with a window over the part to keep (dragged along,
 * or by its ends to make it shorter or longer, 3 to 20 seconds), a button to hear the part, a fade in and out, its name, and Save.
 * The first guess is the loudest stretch. Kept as one channel at 22.05 kHz, as the website keeps it.
 */
object SoundMaker {
    /** For the screen tests, which can't decode a file: the sound the maker shows instead of reading one. */
    internal var testSound: Decode.Sound? = null

    fun open(uri: Uri, onSaved: (String) -> Unit, back: () -> Unit) {
        Sheets.show(SheetSpec(t("settings.ringtone.makerTitle")) { close -> Maker(uri, close, onSaved, back) })
    }

    private class Preview(val track: AudioTrack)

    @Composable
    private fun Maker(uri: Uri, close: () -> Unit, onSaved: (String) -> Unit, back: () -> Unit) {
        val c = P.colors
        val scope = rememberCoroutineScope()
        val context = androidx.compose.ui.platform.LocalContext.current
        var sound by remember { mutableStateOf<Decode.Sound?>(null) }
        var peaks by remember { mutableStateOf<List<Float>>(emptyList()) }
        var from by remember { mutableStateOf(0.0) }
        var length by remember { mutableStateOf(OwnSounds.MAX_SECONDS) }
        var fade by remember { mutableStateOf(true) }
        var name by remember { mutableStateOf(fileName(context, uri)) }
        var busy by remember { mutableStateOf(false) }
        var preview by remember { mutableStateOf<Preview?>(null) }
        var picture by remember { mutableStateOf<android.graphics.Bitmap?>(null) }
        var head by remember { mutableFloatStateOf(0f) }
        val saved = remember { mutableStateOf(false) }

        fun stop() {
            preview?.let { p -> runCatching { p.track.pause(); p.track.flush(); p.track.release() } }
            preview = null
        }
        DisposableEffect(Unit) {
            onDispose {
                stop()
                // The wall comes back under it, as the website's maker sits over its picker.
                back()
            }
        }
        LaunchedEffect(uri) {
            val read = testSound ?: withContext(Dispatchers.IO) { runCatching { Decode.read(context, uri, OwnSounds.RATE, 600.0) }.getOrNull() }
            if (read == null || read.seconds < 0.5) {
                Toasts.show(t("settings.ringtone.unreadable"))
                close()
                return@LaunchedEffect
            }
            // A first guess at the part worth hearing: the loudest stretch of the length chosen.
            val p = OwnSounds.peaksOf(read.data, 120)
            val span = min(OwnSounds.MAX_SECONDS, read.seconds)
            val per = read.seconds / p.size
            val w = max(1, (span / per).roundToInt())
            var best = 0f
            var bestAt = 0
            var i = 0
            while (i + w <= p.size) {
                var s = 0f
                for (j in i until i + w) s += p[j]
                if (s > best) { best = s; bestAt = i }
                i++
            }
            peaks = p
            length = span
            from = min(bestAt * per, max(0.0, read.seconds - span))
            sound = read
            if (testSound == null) picture = withContext(Dispatchers.IO) { OwnSounds.pictureOf(context, uri, from + length / 2) }
        }
        // The playhead crosses the part once, as long as it plays.
        LaunchedEffect(preview) {
            val p = preview ?: return@LaunchedEffect run { head = 0f }
            while (isActive && preview === p) {
                androidx.compose.runtime.withFrameNanos { }
                val at = runCatching { p.track.playbackHeadPosition }.getOrDefault(0)
                head = (at.toFloat() / OwnSounds.RATE / length.toFloat()).coerceIn(0f, 1f)
                if (head >= 0.999f) stop()
            }
        }

        fun listen() {
            val s = sound ?: return
            if (preview != null) return stop()
            val part = OwnSounds.shorts(OwnSounds.cut(s.data, from, length, fade))
            val t = runCatching {
                AudioTrack(
                    AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build(),
                    AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT).setSampleRate(OwnSounds.RATE).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build(),
                    max(part.size * 2, 4096), AudioTrack.MODE_STATIC, AudioManager.AUDIO_SESSION_ID_GENERATE,
                ).also { it.write(part, 0, part.size) }
            }.getOrNull() ?: return
            Rings.stopPreview()
            preview = Preview(t)
            t.play()
        }

        fun save() {
            val s = sound ?: return
            if (busy) return
            busy = true
            stop()
            scope.launch {
                val id = withContext(Dispatchers.IO) {
                    runCatching {
                        val data = OwnSounds.cut(s.data, from, length, fade)
                        val f = File(context.cacheDir, "ringtone-${System.nanoTime()}.wav")
                        f.writeBytes(OwnSounds.wav(data))
                        val peaksJson = JSONArray(OwnSounds.peaksOf(data, 48).map { it.toDouble() }).toString()
                        val out = ParleyApp.instance.repo.engine.soundsAdd(f.path, name.trim().ifBlank { t("settings.ringtone.yourSound") }, length, peaksJson)
                        f.delete()
                        out
                    }
                }
                busy = false
                id.onSuccess { ref ->
                    val pic = if (testSound == null) withContext(Dispatchers.IO) { OwnSounds.pictureOf(context, uri, from + length / 2) } ?: picture else picture
                    pic?.let { b -> withContext(Dispatchers.IO) { OwnSounds.keepCover(ref, b) } }
                    OwnSounds.refresh()
                    saved.value = true
                    onSaved(ref)
                    Toasts.show(t("settings.ringtone.saved"))
                    close()
                }.onFailure { e ->
                    val code = (e as? uniffi.parley_core.EngineException.Failed)?.code
                    Toasts.show(if (code == "settings.ringtone.full") t("settings.ringtone.full", "count" to OwnSounds.MAX_SOUNDS) else t("settings.ringtone.unreadable"))
                }
            }
        }

        val total = sound?.seconds ?: 1.0
        val ready = sound != null
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp)).padding(start = 12.dp, end = 12.dp, top = 12.dp, bottom = 12.dp)) {
                // Read, each bar grows from the waiting wave to the sound's own height, a little after the one before it.
                val grow = remember { Animatable(0f) }
                LaunchedEffect(ready) { if (ready) grow.animateTo(1f, tween(720)) }
                val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
                // The trim, as a phone's video trim: the sound across the middle, inset so the window's grips at each end always fit;
                // the window is the two grips with a frame between them along its top and foot, so nothing of it lies over a grip.
                BoxWithConstraints(Modifier.fillMaxWidth().height(104.dp)) {
                    val density = androidx.compose.ui.platform.LocalDensity.current
                    val grip = 16.dp
                    val gripPx = with(density) { grip.toPx() }
                    val widthPx = (constraints.maxWidth - 2 * gripPx).coerceAtLeast(1f)
                    val perPx = total / widthPx
                    Canvas(Modifier.fillMaxSize().padding(horizontal = grip, vertical = 14.dp)) {
                        val n = 120
                        val gap = 2.dp.toPx()
                        val bw = (size.width - gap * (n - 1)) / n
                        val shown = grow.value
                        for (i in 0 until n) {
                            val wait = 0.25f + 0.2f * kotlin.math.sin(i / 4f)
                            val real = peaks.getOrElse(i) { 0f }
                            val local = ((shown * 720f - i.toFloat() / n * 220f) / 500f).coerceIn(0f, 1f)
                            val e = 1f - (1f - local) * (1f - local) * (1f - local)
                            val p = (if (ready) wait + (real - wait) * e else wait).coerceIn(0f, 1f)
                            val at = (i + 0.5) / n * total
                            val inside = ready && at >= from && at <= from + length
                            val col = if (!ready) c.foreground.copy(alpha = 0.08f) else if (inside) c.foreground.copy(alpha = 0.8f) else c.foreground.copy(alpha = 0.16f)
                            // Every bar stays inside the band, centred on its middle line.
                            val bh = (size.height * (0.1f + p * 0.9f)).coerceAtLeast(bw)
                            val x = if (rtl) size.width - (i + 1) * bw - i * gap else i * (bw + gap)
                            drawRoundRect(col, Offset(x, (size.height - bh) / 2), Size(bw, bh), CornerRadius(bw / 2))
                        }
                    }
                    if (ready) {
                        val left = (from / total * widthPx).toFloat()
                        val w = (length / total * widthPx).toFloat()
                        val start = if (rtl) widthPx - left - w else left
                        // The window: dragged along the sound, or by a grip to make the part shorter or longer.
                        Box(
                            Modifier.absoluteOffset { IntOffset(start.roundToInt(), 0) }
                                .width(with(density) { w.toDp() } + grip * 2).fillMaxHeight()
                                .drawWithContent {
                                    val g = gripPx
                                    val edge = 3.dp.toPx()
                                    drawRect(c.metalMid.copy(alpha = 0.08f), Offset(g, 0f), Size(size.width - 2 * g, size.height))
                                    drawRect(c.metalMid, Offset(g - 1f, 0f), Size(size.width - 2 * g + 2f, edge))
                                    drawRect(c.metalMid, Offset(g - 1f, size.height - edge), Size(size.width - 2 * g + 2f, edge))
                                    if (preview != null) {
                                        val x = g + head * (size.width - 2 * g)
                                        drawRoundRect(c.metalMid, Offset((if (rtl) size.width - x else x) - 1.dp.toPx(), edge + 4.dp.toPx()), Size(2.dp.toPx(), size.height - 2 * edge - 8.dp.toPx()), CornerRadius(1.dp.toPx()))
                                    }
                                    drawContent()
                                }
                                .pointerInput(total, widthPx) {
                                    var a0 = 0.0
                                    detectDragGestures(onDragStart = { stop(); a0 = from }) { change, drag ->
                                        change.consume()
                                        val dx = drag.x * perPx * (if (rtl) -1 else 1)
                                        a0 += dx
                                        from = a0.coerceIn(0.0, max(0.0, total - length))
                                    }
                                },
                        ) {
                            listOf(true, false).forEach { isStart ->
                                Box(
                                    Modifier.align(if (isStart) Alignment.CenterStart else Alignment.CenterEnd)
                                        .width(grip).fillMaxHeight()
                                        .metal(c, if (isStart) RoundedCornerShape(topStart = 12.dp, bottomStart = 12.dp) else RoundedCornerShape(topEnd = 12.dp, bottomEnd = 12.dp))
                                        .semantics { contentDescription = if (isStart) fmt(from) else fmt(from + length) }
                                        .pointerInput(total, widthPx, isStart) {
                                            var a0 = 0.0
                                            var l0 = 0.0
                                            var moved = 0.0
                                            detectDragGestures(onDragStart = { stop(); a0 = from; l0 = length; moved = 0.0 }) { change, drag ->
                                                change.consume()
                                                moved += drag.x * perPx * (if (rtl) -1 else 1)
                                                val dx = moved
                                                val top = min(OwnSounds.MAX_SECONDS, total)
                                                val least = min(OwnSounds.MIN_SECONDS, total)
                                                if (!isStart) length = dx.plus(l0).coerceIn(least, min(top, total - a0))
                                                else {
                                                    val na = (a0 + dx).coerceIn(max(0.0, a0 + l0 - top), a0 + l0 - least)
                                                    from = na
                                                    length = a0 + l0 - na
                                                }
                                            }
                                        },
                                    contentAlignment = Alignment.Center,
                                ) { Box(Modifier.width(2.dp).height(20.dp).clip(CircleShape).background(c.metalText.copy(alpha = 0.7f))) }
                            }
                        }
                    }
                }
                Row(Modifier.fillMaxWidth().padding(top = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    Box(
                        Modifier.size(44.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (ready) 1f else 0.4f }.metal(c, CircleShape)
                            .semantics { role = Role.Button; contentDescription = if (preview != null) t("settings.ringtone.stop") else t("settings.notify.play", "tone" to name.ifBlank { t("settings.ringtone.yourSound") }) }
                            .press(scaleTo = 0.94f, enabled = ready) { listen() },
                        contentAlignment = Alignment.Center,
                    ) {
                        if (preview != null) Canvas(Modifier.size(15.dp)) {
                            val w = size.width * 0.3f
                            drawRoundRect(c.metalText, Offset(size.width * 0.1f, 0f), Size(w, size.height), CornerRadius(1.5.dp.toPx()))
                            drawRoundRect(c.metalText, Offset(size.width * 0.6f, 0f), Size(w, size.height), CornerRadius(1.5.dp.toPx()))
                        } else Icon(Lucide.play, c.metalText, size = 17.dp, stroke = 1.8f, modifier = Modifier.padding(start = 2.dp))
                    }
                    Txt(if (ready) t("settings.ringtone.pick", "seconds" to OwnSounds.MAX_SECONDS.toInt()) else t("settings.ringtone.reading"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = c.mutedForeground, modifier = Modifier.weight(1f))
                    if (ready) Txt("${fmt(from)} – ${fmt(from + length)}", P.type.footnote.copy(fontSize = 13.sp), weight = FontWeight.SemiBold)
                }
            }
            Row(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp)).press(scaleTo = 0.99f) { fade = !fade; stop() }.padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                Txt(t("settings.ringtone.fade"), P.type.body.copy(fontSize = 15.sp), modifier = Modifier.weight(1f))
                Toggle(fade)
            }
            // The ringtone as it will show on the wall: its picture and its name.
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Box(Modifier.size(60.dp).clip(RoundedCornerShape(16.dp))) {
                    val pic = picture
                    if (pic != null) androidx.compose.foundation.Image(remember(pic) { pic.asImageBitmap() }, null, Modifier.fillMaxSize(), contentScale = androidx.compose.ui.layout.ContentScale.Crop)
                    else SoundCover("maker", peaks)
                }
                FloatField(name, { name = it.take(32) }, t("settings.ringtone.name"), Modifier.weight(1f))
            }
            Button(t("settings.ringtone.save"), Modifier.fillMaxWidth(), enabled = ready && !busy, busy = busy) { save() }
            Spacer(Modifier.height(0.dp))
        }
    }

    private fun fileName(context: android.content.Context, uri: Uri): String = runCatching {
        context.contentResolver.query(uri, arrayOf(android.provider.OpenableColumns.DISPLAY_NAME), null, null, null)?.use { cur ->
            if (cur.moveToFirst()) cur.getString(0) else null
        }
    }.getOrNull().orEmpty().replace(Regex("\\.[^.]+$"), "").replace(Regex("[_-]+"), " ").take(32)
}

@Composable
private fun RowLine() = Box(Modifier.fillMaxWidth().height(1.dp).background(P.colors.foreground.copy(alpha = 0.07f)))

@Composable
private fun RingRow(name: String, on: Boolean, playing: Boolean, tap: () -> Unit) = Row(
    Modifier.fillMaxWidth().heightIn(min = 54.dp).semantics { role = Role.RadioButton; contentDescription = name }.press(scaleTo = 0.99f) { tap() }.padding(horizontal = 16.dp, vertical = 10.dp),
    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
) {
    app.parley.android.ui.components.RadioMark(on)
    Txt(name, P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
    Listening(playing, bare = P.colors.foreground)
}

/** The phone's own ringtones: whatever it rings with itself first, then each by its name. */
internal fun phoneRingSheet(back: () -> Unit, onPick: (String) -> Unit) {
    val rings = app.parley.android.calls.PhoneRings
    Sheets.show(t("settings.ringtone.phone")) { _ ->
        val c = P.colors
        val context = androidx.compose.ui.platform.LocalContext.current
        val playing by Rings.playing.collectAsStateWithLifecycle()
        val picked by rings.chosen.collectAsStateWithLifecycle()
        var list by remember { mutableStateOf<List<Pair<String, String>>?>(null) }
        LaunchedEffect(Unit) { list = withContext(Dispatchers.IO) { rings.all(context) } }
        DisposableEffect(Unit) { onDispose { Rings.stopPreview() } }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp), shadow = false).clip(RoundedCornerShape(22.dp))) {
                (listOf(rings.same to t("settings.ringtone.phoneOwn")) + list.orEmpty()).forEachIndexed { i, (id, name) ->
                    if (i > 0) RowLine()
                    RingRow(name, picked == id, playing == id) { if (playing == id) Rings.stopPreview() else { onPick(id); Rings.preview(id) } }
                }
            }
            Button(t("common.back"), Modifier.fillMaxWidth(), app.parley.android.ui.components.ButtonKind.Glass) { back() }
        }
    }
}

/** Keeps a choice from the wall: one of the phone's own stays on this phone, any other goes with the account. */
internal fun keepRingtone(id: String, save: (String) -> Unit) {
    if (app.parley.android.calls.PhoneRings.isPhone(id)) app.parley.android.calls.PhoneRings.choose(id)
    else { app.parley.android.calls.PhoneRings.choose(null); save(id) }
}

/** A ringtone's name: Parley's and Plus's by their own, one's own by the name it was given. */
fun ringtoneName(id: String): String =
    if (app.parley.android.calls.PhoneRings.isPhone(id)) app.parley.android.calls.PhoneRings.name(id)
    else if (Rings.isSound(id)) OwnSounds.list.value.firstOrNull { "sound:${it.id}" == id }?.name ?: t("settings.ringtone.title")
    else t("settings.ringtone.${if (id in Rings.NAMES) id else "classic"}")

private fun Modifier.boundsAt(into: (androidx.compose.ui.geometry.Rect) -> Unit): Modifier =
    this.then(Modifier.onGloballyPositioned { into(it.boundsInWindow()) })
