package app.parley.android.data

import android.content.Context
import android.media.AudioAttributes
import android.media.MediaPlayer
import android.media.MediaRecorder
import android.os.Build
import app.parley.android.ParleyApp
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import kotlin.math.max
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

object VoicePlayer {
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main + app.parley.android.data.steady)
    private val _now = MutableStateFlow<Playing?>(null)
    val now: StateFlow<Playing?> = _now.asStateFlow()
    private var player: MediaPlayer? = null
    private var ticker: Job? = null
    private var loading: Job? = null
    private val sound = SoundTurn(android.media.AudioManager.AUDIOFOCUS_GAIN_TRANSIENT) { pause() }

    /** Paused where it is, by something else that needs the sound. */
    private fun pause() {
        val p = player ?: return stop()
        runCatching { if (p.isPlaying) p.pause() }
        sound.give()
        _now.value = _now.value?.copy(playing = false)
    }

    /** How fast voice messages play: 1, 1.5 or 2 times, kept for the next one too (as WhatsApp does). */
    private val _speed = MutableStateFlow(1f)
    val speed: StateFlow<Float> = _speed.asStateFlow()

    fun cycleSpeed() {
        _speed.value = when (_speed.value) { 1f -> 1.5f; 1.5f -> 2f; else -> 1f }
        player?.let { applySpeed(it) }
    }

    private fun applySpeed(p: MediaPlayer) {
        try {
            val playing = p.isPlaying
            p.playbackParams = p.playbackParams.setSpeed(_speed.value)
            // Setting the speed starts a paused player; it stays paused.
            if (!playing) p.pause()
        } catch (_: Exception) {}
    }

    /** Moves the message being played (or paused) to a point along it, 0 to 1. */
    fun seek(id: String, fraction: Float) {
        val p = player ?: return
        val cur = _now.value ?: return
        if (cur.id != id) return
        val to = (p.duration * fraction.coerceIn(0f, 1f)).toInt()
        p.seekTo(to)
        _now.value = cur.copy(progress = fraction.coerceIn(0f, 1f), positionMs = to)
    }

    fun toggle(context: Context, id: String, src: String, mime: String) {
        val cur = _now.value
        if (cur?.id == id && player != null) {
            val p = player!!
            if (p.isPlaying) {
                pause()
            } else {
                sound.take()
                p.start()
                _now.value = cur.copy(playing = true)
                tick()
            }
            return
        }
        // Tapped again while it is still being fetched: not played after all. (It used to be fetched twice, and played twice at once.)
        val again = cur?.id == id
        stop()
        if (again) return
        _now.value = Playing(id, 0f, false, true, 0)
        loading = scope.launch {
            val file = withContext(Dispatchers.IO) {
                val f = File(context.cacheDir, "voice/$id" + when {
                    mime.contains("mp4") || mime.contains("aac") -> ".m4a"
                    mime.contains("ogg") -> ".ogg"
                    else -> ".webm"
                })
                if (!f.exists()) {
                    f.parentFile?.mkdirs()
                    val bytes = try { ParleyApp.instance.repo.comingBack(src, { app.parley.android.ui.components.Toasts.show(t("media.fromChat")) }) { ParleyApp.instance.repo.engine.media(src) } } catch (e: kotlinx.coroutines.CancellationException) { throw e } catch (e: Exception) { return@withContext null }
                    app.parley.android.data.Usage.mediaIn(app.parley.android.ParleyApp.instance, bytes.size.toLong())
                    // Whole or not at all: cut off half way, the half would be what plays from then on.
                    val part = File(f.path + ".part")
                    part.writeBytes(bytes)
                    if (!part.renameTo(f)) return@withContext null
                }
                f
            }
            if (file == null || _now.value?.id != id) {
                if (_now.value?.id == id) _now.value = null
                return@launch
            }
            val p = MediaPlayer()
            try {
                p.setAudioAttributes(AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_SPEECH).build())
                // It goes on with the screen off.
                p.setWakeMode(context.applicationContext, android.os.PowerManager.PARTIAL_WAKE_LOCK)
                p.setDataSource(file.absolutePath)
                p.setOnCompletionListener { stop() }
                p.prepare()
                sound.take()
                p.start()
                if (_speed.value != 1f) applySpeed(p)
                player = p
                _now.value = Playing(id, 0f, true, false, 0)
                tick()
            } catch (e: Exception) {
                p.release()
                sound.give()
                _now.value = null
            }
        }
    }

    private fun tick() {
        ticker?.cancel()
        ticker = scope.launch {
            while (isActive) {
                val p = player ?: break
                val cur = _now.value ?: break
                val d = p.duration.coerceAtLeast(1)
                _now.value = cur.copy(progress = p.currentPosition.toFloat() / d, positionMs = p.currentPosition, playing = p.isPlaying)
                if (!p.isPlaying) break
                delay(50)
            }
        }
    }

    fun stop() {
        loading?.cancel()
        loading = null
        ticker?.cancel()
        sound.give()
        player?.run {
            try { stop() } catch (_: Exception) {}
            release()
        }
        player = null
        _now.value = null
    }
}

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

    /** The levels squeezed into 30 bars, scaled to the loud parts (components/parley/voice-recorder.tsx toWave). */
    private fun waveOf(levels: List<Float>, bars: Int = 30): List<Double> {
        if (levels.isEmpty()) return List(bars) { 0.3 }
        val out = (0 until bars).map { i ->
            val from = i * levels.size / bars
            val to = max(from + 1, (i + 1) * levels.size / bars)
            levels.subList(from, min(to, levels.size)).maxOrNull() ?: 0f
        }
        val sorted = out.sorted()
        val peak = max(sorted[(sorted.size * 0.85).toInt().coerceAtMost(sorted.lastIndex)], 0.08f)
        return out.map { Math.round(max(0.16f, min(1f, it / peak)) * 100) / 100.0 }
    }
}
