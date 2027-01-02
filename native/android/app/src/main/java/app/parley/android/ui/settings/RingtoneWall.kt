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

/**
 * ringtone-picker.tsx RingtoneSheet: the ringtones by their names, in plain lists. A tap picks one and plays it, five bars moving with it
 * at its end; a tap on the one playing stops it. Parley's own first; then Plus's, each with a lock while the account hasn't Plus (a tap
 * then only plays it); then "Your ringtones": any video or song made into a ring (SoundMaker), kept on every device of the account.
 * `reopen` shows the list again after the maker closes.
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
    LaunchedEffect(Unit) {
        OwnSounds.refresh()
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
        Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp), shadow = false).clip(RoundedCornerShape(22.dp))) {
            RING_COVERS.keys.filter { it != "classic" }.forEachIndexed { i, id ->
                if (i > 0) RowLine()
                RingRow(t("settings.ringtone.$id"), picked == id, playing == id, locked = !plus) { tap(id, locked = !plus) }
            }
        }
        Row(Modifier.fillMaxWidth().heightIn(min = 32.dp).padding(horizontal = 4.dp), verticalAlignment = Alignment.CenterVertically) {
            Txt(t("settings.ringtone.yours"), P.type.headline.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
            if (sounds.isNotEmpty()) Box(Modifier.clip(CircleShape).press(scaleTo = 0.95f) { editing = !editing }.padding(horizontal = 8.dp, vertical = 4.dp)) {
                Txt(if (editing) t("common.done") else t("settings.ringtone.edit"), P.type.body.copy(fontSize = 14.sp), color = if (c.dark) c.metalTop else c.metalMid, weight = FontWeight.SemiBold)
            }
        }
        Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp), shadow = false).clip(RoundedCornerShape(22.dp))) {
            sounds.forEach { s -> key(s.id) {
                val ref = "sound:${s.id}"
                val label = s.name.ifBlank { t("settings.ringtone.yourSound") }
                app.parley.android.ui.components.Folds(s.id !in leaving) { Column {
                    RingRow(label, picked == ref, playing == ref, onRemove = if (editing) ({ remove(s) }) else null) { if (!editing) tap(ref) }
                    RowLine()
                } }
                if (s.id in leaving) LaunchedEffect(Unit) {
                    kotlinx.coroutines.delay(320)
                    Rings.forget(ref)
                    withContext(Dispatchers.IO) { runCatching { ParleyApp.instance.repo.engine.soundsRemove(ref) } }
                    OwnSounds.refresh()
                    leaving = leaving - s.id
                    Toasts.show(t("settings.ringtone.deleted"))
                }
            } }
            Row(
                Modifier.fillMaxWidth().heightIn(min = 54.dp).semantics { role = Role.Button; contentDescription = t("settings.ringtone.make") }.press(scaleTo = 0.99f) { make() }.padding(horizontal = 16.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
            ) {
                Box(Modifier.size(22.dp), contentAlignment = Alignment.Center) { Icon(Lucide.plus, c.foreground, size = 20.dp, stroke = 2f) }
                Txt(t("settings.ringtone.make"), P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                if (!plus) Icon(Lucide.lock, c.mutedForeground, size = 15.dp, stroke = 2f)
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
            FloatField(name, { name = it.take(32) }, t("settings.ringtone.name"), Modifier.fillMaxWidth())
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
private fun RingRow(name: String, on: Boolean, playing: Boolean, locked: Boolean = false, onRemove: (() -> Unit)? = null, tap: () -> Unit) = Row(
    Modifier.fillMaxWidth().heightIn(min = 54.dp).semantics { role = Role.RadioButton; contentDescription = name }.press(scaleTo = 0.99f) { tap() }.padding(horizontal = 16.dp, vertical = 10.dp),
    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
) {
    app.parley.android.ui.components.RadioMark(on)
    Txt(name, P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
    Listening(playing, bare = P.colors.foreground)
    if (locked) Icon(Lucide.lock, P.colors.mutedForeground, size = 15.dp, stroke = 2f)
    if (onRemove != null) Box(Modifier.size(28.dp).clip(CircleShape).background(P.colors.danger).semantics { contentDescription = t("settings.ringtone.delete", "name" to name) }.press(scaleTo = 0.9f, onClick = onRemove), contentAlignment = Alignment.Center) { Icon(Lucide.minus, Color.White, size = 15.dp, stroke = 3f) }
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
            // Only the rows on screen are built: a phone has a hundred of these, and building them all held the drawer up as it opened.
            // As tall as it will be from the start, so it opens once rather than growing as they are read.
            val rows = listOf(rings.same to t("settings.ringtone.phoneOwn")) + list.orEmpty()
            androidx.compose.foundation.lazy.LazyColumn(Modifier.fillMaxWidth().height((androidx.compose.ui.platform.LocalConfiguration.current.screenHeightDp * 0.56f).dp).glass(c, RoundedCornerShape(22.dp), shadow = false).clip(RoundedCornerShape(22.dp))) {
                items(rows.size, key = { rows[it].first }) { i ->
                    val (id, name) = rows[i]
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
