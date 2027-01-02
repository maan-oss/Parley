package app.parley.android.data

import android.content.Context
import android.media.AudioAttributes
import android.media.MediaRecorder
import android.os.Build
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import app.parley.android.ParleyApp
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import kotlin.math.min

/** One voice message playing at a time: which, how far along (0..1), and whether it is loading. */
data class Playing(val id: String, val progress: Float, val playing: Boolean, val loading: Boolean, val positionMs: Int)

/**
 * The phone's sound while a voice message plays or is recorded: music and videos elsewhere pause for it and go on after, and it
 * stops itself when something else (a call, another app) takes the sound.
 */
internal class SoundTurn(private val gain: Int, private val lost: () -> Unit) {
    private var held: android.media.AudioFocusRequest? = null
    private val am get() = ParleyApp.instance.getSystemService(android.media.AudioManager::class.java)

    fun take() {
        if (held != null) return
        val attrs = AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build()
        val ask = android.media.AudioFocusRequest.Builder(gain).setAudioAttributes(attrs).setWillPauseWhenDucked(true)
            .setOnAudioFocusChangeListener({ c -> if (c < 0) lost() }, android.os.Handler(android.os.Looper.getMainLooper())).build()
        held = ask
        runCatching { am.requestAudioFocus(ask) }
    }

    fun give() {
        held?.let { h -> runCatching { am.abandonAudioFocusRequest(h) } }
        held = null
    }
}

/**
 * What is said in the chats, played one at a time: voice messages, and round video messages (their picture is drawn by whoever has
 * them on screen, NoteBubble.kt; elsewhere only their sound goes on). As one ends the next in the chat begins. Held to the ear it
 * plays through the earpiece; taken away, it pauses.
 */
@androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
object VoicePlayer {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main + app.parley.android.data.steady)
    private val _now = MutableStateFlow<Playing?>(null)
    val now: StateFlow<Playing?> = _now.asStateFlow()
    /** The same for one message: as it moves, frame by frame, while it is the one; while it is another, only that something plays. */
    @androidx.compose.runtime.Composable
    fun nowFor(id: String): androidx.compose.runtime.State<Playing?> {
        val seen = androidx.compose.runtime.remember(id) { now.map { if (it == null || it.id == id) it else OTHER }.distinctUntilChanged() }
        return seen.collectAsState(now.value.let { if (it == null || it.id == id) it else OTHER })
    }
    private val OTHER = Playing("", 0f, true, false, 0)
    /** The message playing, for the player at the top (MiniPlayer.kt); null for a recording being listened to before it goes. */
    var message by androidx.compose.runtime.mutableStateOf<uniffi.parley_core.MessageRow?>(null)
        private set
    var player: androidx.media3.exoplayer.ExoPlayer? by androidx.compose.runtime.mutableStateOf(null)
        private set
    private var ticker: Job? = null
    private var loading: Job? = null
    private val sound = SoundTurn(android.media.AudioManager.AUDIOFOCUS_GAIN_TRANSIENT) { pause() }
    private val prefs get() = ParleyApp.instance.getSharedPreferences("parley", Context.MODE_PRIVATE)
    /** How long it is, for one whose file doesn't say (a browser's recording). */
    private var lengthMs = 0L
    private var until = Long.MAX_VALUE

    private fun total(p: androidx.media3.exoplayer.ExoPlayer) = (if (p.duration > 0) p.duration else lengthMs).coerceAtLeast(1)

    /** Paused where it is, by something else that needs the sound. */
    fun pause() {
        val p = player ?: return stop()
        p.pause()
        sound.give()
        Ear.stop()
        _now.value = _now.value?.copy(playing = false)
    }

    private fun resume() {
        val p = player ?: return
        val cur = _now.value ?: return
        sound.take()
        p.play()
        if (message?.let { spoken(it) } == true) Ear.start()
        _now.value = cur.copy(playing = true)
        tick()
    }

    /** How fast voice messages play: 1, 1.5 or 2 times, kept for the next one too (as WhatsApp does). */
    private val _speed = MutableStateFlow(1f)
    val speed: StateFlow<Float> = _speed.asStateFlow()

    fun cycleSpeed() = setSpeed(when (_speed.value) { 1f -> 1.5f; 1.5f -> 2f; else -> 1f })
    fun setSpeed(v: Float) { _speed.value = v; player?.setPlaybackSpeed(v) }

    /** The quiet parts are passed over; kept for every one after. */
    private val _skips = MutableStateFlow<Boolean?>(null)
    val skipsSilence: Boolean @androidx.compose.runtime.Composable get() { val v by _skips.collectAsStateNow(); return v ?: skips() }
    private fun skips(): Boolean = _skips.value ?: prefs.getBoolean("skip-silence", false).also { _skips.value = it }
    val skipping get() = skips()
    fun setSkips(on: Boolean) {
        _skips.value = on
        prefs.edit().putBoolean("skip-silence", on).apply()
        player?.skipSilenceEnabled = on
    }

    /** Moves the message being played (or paused) to a point along it, 0 to 1. */
    fun seek(id: String, fraction: Float) {
        val p = player ?: return
        val cur = _now.value ?: return
        if (cur.id != id) return
        val to = (total(p) * fraction.coerceIn(0f, 1f)).toLong()
        p.seekTo(to)
        _now.value = cur.copy(progress = fraction.coerceIn(0f, 1f), positionMs = to.toInt())
    }

    fun toggle(m: uniffi.parley_core.MessageRow) {
        val cur = _now.value
        if (cur?.id == m.id && player != null) return if (cur.playing) pause() else resume()
        // Tapped again while it is still being fetched: not played after all. (It used to be fetched twice, and played twice at once.)
        if (cur?.id == m.id) return stop()
        play(m, 0)
    }

    /** From one moment of it on (an answer to that moment, pressed). */
    fun playFrom(m: uniffi.parley_core.MessageRow, ms: Long) {
        val p = player
        if (_now.value?.id == m.id && p != null) { p.seekTo(ms); if (_now.value?.playing != true) resume() } else play(m, ms)
    }

    private fun play(m: uniffi.parley_core.MessageRow, from: Long) {
        stop()
        val media = m.media.firstOrNull() ?: return
        message = m
        _now.value = Playing(m.id, 0f, false, true, 0)
        loading = scope.launch {
            val file = fileOf(m.id, m.kind == "video", media.src, media.mime)
            if (_now.value?.id != m.id) return@launch
            if (file == null) return@launch stop()
            begin(m.id, file, media.durationMs, from)
        }
    }

    /** A recording not sent yet, or one opened once: heard from `from` to `to` (ms). */
    fun listen(id: String, file: File, lengthMs: Long, from: Long = 0, to: Long = Long.MAX_VALUE) {
        if (_now.value?.id == id && player != null) {
            until = to
            val at = player!!.currentPosition
            return if (_now.value?.playing == true) pause() else { if (at < from || at >= to - 40) player!!.seekTo(from); resume() }
        }
        stop()
        _now.value = Playing(id, 0f, false, true, 0)
        begin(id, file, lengthMs, from, to)
    }

    /** The ends of what is being listened to, moved. */
    fun bounds(id: String, from: Long, to: Long) {
        if (_now.value?.id != id) return
        until = to
        player?.let { if (it.currentPosition < from) it.seekTo(from) }
    }

    private suspend fun fileOf(id: String, video: Boolean, src: String, mime: String): File? {
        val here = ParleyApp.instance
        if (video) return app.parley.android.ui.thread.clipFile(here, src)
        return withContext(Dispatchers.IO) {
            val f = File(here.cacheDir, "voice/$id" + when {
                mime.contains("mp4") || mime.contains("aac") -> ".m4a"
                mime.contains("ogg") -> ".ogg"
                else -> ".webm"
            })
            if (!f.exists()) {
                f.parentFile?.mkdirs()
                val bytes = try { here.repo.comingBack(src, { app.parley.android.ui.components.Toasts.show(t("media.fromChat")) }) { here.repo.engine.media(src) } } catch (e: kotlinx.coroutines.CancellationException) { throw e } catch (e: Exception) { return@withContext null }
                app.parley.android.data.Usage.mediaIn(here, bytes.size.toLong())
                // Whole or not at all: cut off half way, the half would be what plays from then on.
                val part = File(f.path + ".part")
                part.writeBytes(bytes)
                if (!part.renameTo(f)) return@withContext null
            }
            f
        }
    }

    private fun begin(id: String, file: File, length: Long, from: Long, to: Long = Long.MAX_VALUE) {
        val p = androidx.media3.exoplayer.ExoPlayer.Builder(ParleyApp.instance).build()
        try {
            lengthMs = length
            until = to
            p.setAudioAttributes(LOUD, false)
            // It goes on with the screen off.
            p.setWakeMode(androidx.media3.common.C.WAKE_MODE_LOCAL)
            p.setHandleAudioBecomingNoisy(true)
            p.setPlaybackSpeed(_speed.value)
            p.skipSilenceEnabled = skips()
            p.addListener(object : androidx.media3.common.Player.Listener {
                override fun onPlaybackStateChanged(state: Int) { if (state == androidx.media3.common.Player.STATE_ENDED && player === p) ended() }
                override fun onPlayerError(error: androidx.media3.common.PlaybackException) { if (player === p) stop() }
                override fun onIsPlayingChanged(isPlaying: Boolean) {
                    // Headphones pulled out: it has paused by itself.
                    if (player === p && !p.playWhenReady && _now.value?.playing == true) pause()
                }
            })
            p.setMediaItem(androidx.media3.common.MediaItem.fromUri(android.net.Uri.fromFile(file)), from)
            p.prepare()
            sound.take()
            p.play()
            player = p
            if (message?.let { spoken(it) } == true) Ear.start()
            _now.value = Playing(id, from.toFloat() / length.coerceAtLeast(1), true, false, from.toInt())
            tick()
        } catch (e: Exception) {
            p.release()
            stop()
        }
    }

    private fun ended() {
        val m = message?.takeIf { spoken(it) } ?: return stop()
        stop()
        // The next one said in the chat, as if they had been one.
        scope.launch {
            val next = withContext(Dispatchers.Default) { runCatching { nextAfter(ParleyApp.instance.repo.engine.messages(m.chatId, null, 400), m.id) }.getOrNull() }
            if (next != null && _now.value == null) play(next, 0)
        }
    }

    /** The next voice or round video message after one, for as long as they follow each other: anything else said between ends the run. */
    internal fun nextAfter(all: List<uniffi.parley_core.MessageRow>, id: String): uniffi.parley_core.MessageRow? {
        val at = all.indexOfFirst { it.id == id }
        if (at < 0) return null
        return all.drop(at + 1).firstOrNull { !it.deleted && it.kind != "system" && it.kind != "pin" }?.takeIf { spoken(it) }
    }

    /** Whether it is something said: a voice message or a round video message, not a song, and not one that opens once. */
    fun spoken(m: uniffi.parley_core.MessageRow): Boolean = !m.viewOnce && !m.waiting && !m.deleted && m.media.isNotEmpty() &&
        (m.kind == "voice" && app.parley.android.ui.thread.songIn(m.metaJson) == null || m.kind == "video" && isNote(m.metaJson))

    fun isNote(metaJson: String) = metaJson.contains("\"videoNote\":true")

    private fun tick() {
        ticker?.cancel()
        ticker = scope.launch {
            while (isActive) {
                val p = player ?: break
                val cur = _now.value ?: break
                if (p.currentPosition >= until) { p.pause(); p.seekTo(0); pause(); break }
                _now.value = cur.copy(progress = (p.currentPosition.toFloat() / total(p)).coerceIn(0f, 1f), positionMs = p.currentPosition.toInt(), playing = p.playWhenReady)
                if (!p.playWhenReady) break
                app.parley.android.ui.theme.FastScreen.frame()
            }
        }
    }

    fun stop() {
        loading?.cancel()
        loading = null
        ticker?.cancel()
        sound.give()
        Ear.stop()
        val p = player
        player = null
        message = null
        _now.value = null
        p?.release()
    }

    private val LOUD = androidx.media3.common.AudioAttributes.Builder().setUsage(androidx.media3.common.C.USAGE_MEDIA).setContentType(androidx.media3.common.C.AUDIO_CONTENT_TYPE_SPEECH).build()
    private val QUIET = androidx.media3.common.AudioAttributes.Builder().setUsage(androidx.media3.common.C.USAGE_VOICE_COMMUNICATION).setContentType(androidx.media3.common.C.AUDIO_CONTENT_TYPE_SPEECH).build()

    /** The phone held to the ear: the earpiece, with the screen off. Not with headphones on, where the sound is private already. */
    private object Ear : android.hardware.SensorEventListener {
        private val here get() = ParleyApp.instance
        private val am get() = here.getSystemService(android.media.AudioManager::class.java)
        private val sensors get() = here.getSystemService(android.hardware.SensorManager::class.java)
        private var lock: android.os.PowerManager.WakeLock? = null
        private var on = false
        private var near = false

        private fun alone() = runCatching {
            am.getDevices(android.media.AudioManager.GET_DEVICES_OUTPUTS).none { it.type in setOf(android.media.AudioDeviceInfo.TYPE_WIRED_HEADPHONES, android.media.AudioDeviceInfo.TYPE_WIRED_HEADSET, android.media.AudioDeviceInfo.TYPE_BLUETOOTH_A2DP, android.media.AudioDeviceInfo.TYPE_USB_HEADSET, android.media.AudioDeviceInfo.TYPE_BLE_HEADSET) }
        }.getOrDefault(false)

        fun start() {
            if (on || !alone() || app.parley.android.calls.Calls.view.value != null || app.parley.android.calls.GroupCalls.view.value != null) return
            val s = runCatching { sensors.getDefaultSensor(android.hardware.Sensor.TYPE_PROXIMITY) }.getOrNull() ?: return
            on = runCatching { sensors.registerListener(this, s, android.hardware.SensorManager.SENSOR_DELAY_NORMAL) }.getOrDefault(false)
            if (on && lock == null) lock = runCatching {
                here.getSystemService(android.os.PowerManager::class.java).newWakeLock(android.os.PowerManager.PROXIMITY_SCREEN_OFF_WAKE_LOCK, "parley:ear").apply { setReferenceCounted(false); acquire(30 * 60_000L) }
            }.getOrNull()
        }

        fun stop() {
            if (!on) return
            on = false
            runCatching { sensors.unregisterListener(this) }
            lock?.let { runCatching { it.release(android.os.PowerManager.RELEASE_FLAG_WAIT_FOR_NO_PROXIMITY) } }
            lock = null
            if (near) route(false)
            near = false
        }

        private fun route(ear: Boolean) {
            runCatching {
                if (ear) {
                    player?.setAudioAttributes(QUIET, false)
                    am.mode = android.media.AudioManager.MODE_IN_COMMUNICATION
                    if (Build.VERSION.SDK_INT >= 31) am.availableCommunicationDevices.firstOrNull { it.type == android.media.AudioDeviceInfo.TYPE_BUILTIN_EARPIECE }?.let { am.setCommunicationDevice(it) }
                    else @Suppress("DEPRECATION") { am.isSpeakerphoneOn = false }
                } else {
                    if (Build.VERSION.SDK_INT >= 31) am.clearCommunicationDevice()
                    am.mode = android.media.AudioManager.MODE_NORMAL
                    player?.setAudioAttributes(LOUD, false)
                }
            }
        }

        override fun onSensorChanged(e: android.hardware.SensorEvent) {
            val now = e.values[0] < minOf(5f, e.sensor.maximumRange)
            if (now == near || !on) return
            near = now
            // A second or so again: what was said as it was being raised.
            if (now) { route(true); player?.let { it.seekTo((it.currentPosition - 1200).coerceAtLeast(0)) } } else { route(false); pause() }
        }
        override fun onAccuracyChanged(s: android.hardware.Sensor?, a: Int) {}
    }
}

@androidx.compose.runtime.Composable
private fun <T> StateFlow<T>.collectAsStateNow() = this.collectAsState()

/** Records a voice message: AAC in MP4 (what every browser and phone plays), with the loudness of each moment for its bars. */
class VoiceRecorder(private val context: Context) {
    private var recorder: MediaRecorder? = null
    private var file: File? = null
    private val levels = ArrayList<Float>()
    // Music stops while it records, so it isn't heard in it; and so does a voice message being played.
    private val sound = SoundTurn(android.media.AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_EXCLUSIVE) {}
    private var started = 0L
    private var sampler: Job? = null
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main + app.parley.android.data.steady)
    val level = MutableStateFlow(0f)
    val elapsedMs = MutableStateFlow(0L)

    fun start(): Boolean {
        VoicePlayer.stop()
        sound.take()
        val f = File(context.cacheDir, "voice-out/${System.currentTimeMillis()}.m4a").apply { parentFile?.mkdirs() }
        val r = if (Build.VERSION.SDK_INT >= 31) MediaRecorder(context) else @Suppress("DEPRECATION") MediaRecorder()
        return try {
            r.setAudioSource(MediaRecorder.AudioSource.VOICE_RECOGNITION)
            r.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4)
            r.setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
            r.setAudioChannels(1)
            r.setAudioSamplingRate(44_100)
            r.setAudioEncodingBitRate(64_000)
            r.setOutputFile(f.absolutePath)
            r.prepare()
            r.start()
            recorder = r
            file = f
            started = System.currentTimeMillis()
            levels.clear()
            sampler = scope.launch {
                while (isActive) {
                    val amp = (recorder?.maxAmplitude ?: 0) / 32767f
                    val v = min(1f, kotlin.math.sqrt(amp) * 1.4f)
                    levels.add(v)
                    level.value = v
                    elapsedMs.value = System.currentTimeMillis() - started
                    delay(60)
                }
            }
            true
        } catch (e: Exception) {
            r.release()
            sound.give()
            false
        }
    }

    class Done(val bytes: ByteArray, val durationS: Double, val wave: List<Double>)

    fun finish(): Done? {
        sampler?.cancel()
        sound.give()
        val r = recorder ?: return null
        val ms = System.currentTimeMillis() - started
        try { r.stop() } catch (e: Exception) { r.release(); recorder = null; return null }
        r.release()
        recorder = null
        val f = file ?: return null
        if (ms < 700) {
            f.delete()
            return null
        }
        val bytes = f.readBytes()
        f.delete()
        return Done(bytes, ms / 1000.0, waveOf(levels))
    }

    fun cancel() {
        sampler?.cancel()
        sound.give()
        recorder?.run {
            try { stop() } catch (_: Exception) {}
            release()
        }
        recorder = null
        file?.delete()
    }
}
