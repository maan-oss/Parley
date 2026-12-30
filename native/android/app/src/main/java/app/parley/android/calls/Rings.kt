package app.parley.android.calls

import android.content.Context
import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioManager
import android.media.AudioTrack
import android.media.MediaCodec
import android.media.MediaExtractor
import android.media.MediaFormat
import android.net.Uri
import app.parley.android.ParleyApp
import app.parley.android.R
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import org.json.JSONArray
import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sqrt

/**
 * The call ringtones (components/parley/ringtone-sounds.ts): Parley's own and Plus's ten, each rendered offline (scripts/ringtones.c) to a
 * phrase exactly one `period` long (res/raw/ring_<name>.wav, the website's public/ringtones/<name>.m4a), so it loops without a seam; and the person's own
 * sounds (lib/custom-sounds.ts, kept by the engine as WAVs). A picker plays one through once (tone-preview.ts previewRingtone,
 * a new one stopping the one before); an incoming call loops the chosen one until it is answered.
 */
object Rings {
    val NAMES = listOf("classic", "marimba", "harbour", "orbit", "pebbles", "lantern", "parade", "kite", "carnival", "murmur", "clockwork", "glass", "ripple", "pulse", "horizon", "telephone", "digital")

    /** Everyone's, in the order the list has them; the others are Plus's. */
    val OPEN = listOf("classic", "glass", "ripple", "pulse", "horizon", "telephone", "digital")

    // ringtone-sounds.ts RINGTONE_SPECS: each phrase's length, in seconds.
    private val PERIOD = mapOf(
        "classic" to 4.285714, "marimba" to 3.809524, "harbour" to 5.000000, "orbit" to 3.870968, "pebbles" to 4.444444, "lantern" to 6.923077, "parade" to 4.000000, "kite" to 5.000000, "carnival" to 4.137931, "murmur" to 5.000000, "clockwork" to 4.000000, "glass" to 3.75, "ripple" to 4.8, "pulse" to 4.0, "horizon" to 5.454545, "telephone" to 4.0, "digital" to 3.6,
    )
    private val RAW = mapOf(
        "classic" to R.raw.ring_classic, "marimba" to R.raw.ring_marimba, "harbour" to R.raw.ring_harbour, "orbit" to R.raw.ring_orbit,
        "pebbles" to R.raw.ring_pebbles, "lantern" to R.raw.ring_lantern, "parade" to R.raw.ring_parade, "kite" to R.raw.ring_kite,
        "carnival" to R.raw.ring_carnival, "murmur" to R.raw.ring_murmur, "clockwork" to R.raw.ring_clockwork,
        "glass" to R.raw.ring_glass, "ripple" to R.raw.ring_ripple, "pulse" to R.raw.ring_pulse, "horizon" to R.raw.ring_horizon, "telephone" to R.raw.ring_telephone, "digital" to R.raw.ring_digital,
    )

    /** A ringtone's sound file, by its resource number (the release build shortens resource names, so never by name). */
    fun rawId(name: String): Int = RAW[name] ?: R.raw.ring_classic

    fun isSound(id: String) = id.startsWith("sound:")
    fun isChoice(id: String?) = id != null && (id in NAMES || isSound(id))

    /** One channel of 16-bit samples. */
    class Pcm(val rate: Int, val data: ShortArray) {
        val seconds get() = data.size.toDouble() / rate
        // The loudness in five bands, ~30 times a second, for the cover that listens back (previewLevels).
        val bands: Array<FloatArray> by lazy { bandsOf(this) }
    }

    private val cache = HashMap<String, Pcm>()

    /** A ringtone's sound, read once and kept; a sound of one's own not on this phone yet is null (the caller rings Parley's own). */
    fun pcm(id: String): Pcm? {
        synchronized(cache) { cache[id]?.let { return it } }
        val read = runCatching {
            if (isSound(id)) {
                val path = soundPath(id) ?: return null
                readWav(File(path).readBytes())
            } else {
                val res = RAW[id] ?: return null
                // Kept as plain one-channel WAV: read straight, nothing to decode.
                val wav = ParleyApp.instance.resources.openRawResource(res).use { it.readBytes() }
                val read = readWav(wav) ?: return null
                // Exactly one phrase, so the loop has no seam. (The file is that long; a sample over, from rounding, was a click each time round.)
                val n = (PERIOD.getValue(id) * read.rate).roundToInt().let { if (kotlin.math.abs(it - read.data.size) <= 2) read.data.size else it }
                Pcm(read.rate, ShortArray(n) { i -> if (i < read.data.size) read.data[i] else 0 })
            }
        }.getOrNull() ?: return null
        synchronized(cache) { cache[id] = read }
        return read
    }

    fun forget(id: String) = synchronized(cache) { cache.remove(id) }

    private fun soundPath(id: String): String? = runCatching {
        val bare = id.removePrefix("sound:")
        val list = JSONArray(ParleyApp.instance.repo.engine.soundsList())
        (0 until list.length()).map { list.getJSONObject(it) }.firstOrNull { it.optString("id") == bare }?.optString("path")?.takeIf { it.isNotEmpty() }
    }.getOrNull()

    fun readWav(bytes: ByteArray): Pcm? {
        if (bytes.size < 44) return null
        val b = ByteBuffer.wrap(bytes).order(ByteOrder.LITTLE_ENDIAN)
        if (String(bytes, 0, 4) != "RIFF" || String(bytes, 8, 4) != "WAVE") return null
        var at = 12
        var rate = 22050
        var channels = 1
        var bits = 16
        while (at + 8 <= bytes.size) {
            val tag = String(bytes, at, 4)
            val size = b.getInt(at + 4)
            if (tag == "fmt ") {
                channels = b.getShort(at + 10).toInt()
                rate = b.getInt(at + 12)
                bits = b.getShort(at + 22).toInt()
            } else if (tag == "data") {
                if (bits != 16) return null
                val frames = min(size, bytes.size - at - 8) / (2 * channels)
                val out = ShortArray(frames)
                for (i in 0 until frames) {
                    var s = 0
                    for (c in 0 until channels) s += b.getShort(at + 8 + (i * channels + c) * 2)
                    out[i] = (s / channels).toShort()
                }
                return Pcm(rate, out)
            }
            at += 8 + size + (size and 1)
        }
        return null
    }

    // ----- Playing -----

    private val _playing = MutableStateFlow<String?>(null)
    /** The ringtone a picker is playing through, or null. */
    val playing: StateFlow<String?> = _playing.asStateFlow()
    private var preview: AudioTrack? = null
    private var previewPcm: Pcm? = null
    private var seq = 0
    /** How long the ringtone a picker plays lasts, once read (0 before): what the cover's pill goes by should the end not be heard. */
    @Volatile var previewSeconds = 0.0
        private set
    private var ringTrack: AudioTrack? = null

    private fun track(p: Pcm, usage: Int, loop: Boolean, gain: Float = 1f): AudioTrack? = runCatching {
        val attrs = AudioAttributes.Builder().setUsage(usage).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()
        val format = AudioFormat.Builder().setEncoding(AudioFormat.ENCODING_PCM_16BIT).setSampleRate(p.rate).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build()
        val t = AudioTrack(attrs, format, max(p.data.size * 2, 4096), AudioTrack.MODE_STATIC, AudioManager.AUDIO_SESSION_ID_GENERATE)
        t.write(p.data, 0, p.data.size)
        if (loop) t.setLoopPoints(0, p.data.size, -1)
        t.setVolume(gain)
        t
    }.getOrNull()

    /** Plays a ringtone through once for a picker. A second tap on the one playing stops it. Runs the reading off the main thread. */
    fun preview(id: String) {
        val mine = ++seq
        stopPreview()
        _playing.value = id
        Thread {
            val p = if (PhoneRings.isPhone(id)) null else pcm(id) ?: pcm("classic")
            if (p == null) return@Thread run { if (!fallback(id, mine, loop = false)) { if (mine == seq) _playing.value = null } }
            if (mine != seq) return@Thread
            // A phrase is cut to go round and round, so heard once it is eased in and out over a few milliseconds (no click).
            val ease = min(p.rate / 200, p.data.size / 2)
            val once = Pcm(p.rate, ShortArray(p.data.size) { i -> val k = min(i, p.data.size - 1 - i); if (k >= ease) p.data[i] else (p.data[i] * k / ease).toShort() })
            val t = track(once, AudioAttributes.USAGE_MEDIA, false) ?: return@Thread run { if (mine == seq) _playing.value = null }
            synchronized(this) {
                if (mine != seq) return@Thread t.release()
                preview = t
                previewPcm = p
                previewSeconds = p.seconds
            }
            t.setNotificationMarkerPosition(max(1, p.data.size - 1))
            t.setPlaybackPositionUpdateListener(object : AudioTrack.OnPlaybackPositionUpdateListener {
                override fun onMarkerReached(track: AudioTrack?) { if (mine == seq) stopPreview() }
                override fun onPeriodicNotification(track: AudioTrack?) {}
            }, android.os.Handler(android.os.Looper.getMainLooper()))
            t.play()
        }.start()
    }

    fun stopPreview() {
        val t = synchronized(this) { preview.also { preview = null; previewPcm = null; previewSeconds = 0.0 } }
        runCatching { t?.pause(); t?.flush(); t?.release() }
        val m = synchronized(this) { player.also { player = null } }
        runCatching { m?.stop(); m?.release() }
        _playing.value = null
    }

    // Where the sound can't be read sample by sample: the phone's own player plays the file instead.
    private var player: android.media.MediaPlayer? = null
    private fun fallback(id: String, mine: Int, loop: Boolean): Boolean {
        val ctx = ParleyApp.instance
        val usage = if (loop) AudioAttributes.USAGE_NOTIFICATION_RINGTONE else AudioAttributes.USAGE_MEDIA
        val m = runCatching {
            android.media.MediaPlayer().apply {
                setAudioAttributes(AudioAttributes.Builder().setUsage(usage).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
                if (PhoneRings.isPhone(id)) setDataSource(ctx, PhoneRings.uriOf(id))
                else if (isSound(id)) setDataSource(soundPath(id) ?: return false)
                else { val fd = ctx.resources.openRawResourceFd(RAW[id] ?: R.raw.ring_classic); setDataSource(fd.fileDescriptor, fd.startOffset, fd.length); fd.close() }
                isLooping = loop
                prepare()
            }
        }.getOrNull() ?: return false
        synchronized(this) {
            if (loop) { if (ringWanted != id) { m.release(); return true }; ringPlayer = m }
            else { if (mine != seq) { m.release(); return true }; player = m; previewSeconds = m.duration / 1000.0 }
        }
        if (!loop) m.setOnCompletionListener { android.os.Handler(android.os.Looper.getMainLooper()).post { if (mine == seq) stopPreview() } }
        m.start()
        return true
    }
    private var ringPlayer: android.media.MediaPlayer? = null

    /** How loud the ringtone a picker plays is right now, in `into.size` bands (0 to 1); false when none plays. */
    fun levels(into: FloatArray): Boolean {
        val (t, p) = synchronized(this) { preview to previewPcm }
        if (t == null || p == null) return false
        val at = runCatching { t.playbackHeadPosition }.getOrDefault(0)
        val frame = (at.toDouble() / p.rate * FPS).toInt()
        val bands = p.bands
        if (bands.isEmpty()) return false
        val row = bands[frame.coerceIn(0, bands.size - 1)]
        for (i in into.indices) into[i] = row.getOrElse(i) { 0f }
        return true
    }

    /** An incoming call's ring: the chosen ringtone over and over, at the phone's ring volume, silent when the phone is. */
    fun startRing(id: String) {
        stopRing()
        val am = ParleyApp.instance.getSystemService(Context.AUDIO_SERVICE) as AudioManager
        if (am.ringerMode != AudioManager.RINGER_MODE_NORMAL) return
        Thread {
            // One of the phone's own is played by the phone; gone from it since, it rings with Parley's.
            if (PhoneRings.isPhone(id) && fallback(id, 0, loop = true)) return@Thread
            val p = pcm(id) ?: pcm("classic") ?: return@Thread run { fallback(id, 0, loop = true) }
            val t = track(p, AudioAttributes.USAGE_NOTIFICATION_RINGTONE, true) ?: return@Thread run { fallback(id, 0, loop = true) }
            synchronized(this) {
                if (ringWanted != id) return@Thread t.release()
                ringTrack = t
            }
            t.play()
        }.also { ringWanted = id }.start()
    }

    @Volatile private var ringWanted: String? = null

    fun stopRing() {
        ringWanted = null
        val t = synchronized(this) { ringTrack.also { ringTrack = null } }
        runCatching { t?.stop(); t?.release() }
        val m = synchronized(this) { ringPlayer.also { ringPlayer = null } }
        runCatching { m?.stop(); m?.release() }
    }

    /** The ringtone an incoming call rings with (chat-sound.ts ringtoneFor): the caller's chat's folder's (Parley Plus), else the app's. */
    fun chosen(userId: String? = null): String {
        val listed = userId?.let { u ->
            runCatching { ParleyApp.instance.repo.chats.value.firstOrNull { it.kind == "direct" && it.otherId == u }?.id }.getOrNull()
                ?.let { app.parley.android.ui.chats.FolderLooks.setting(it, "ringtone") }
        }
        if (listed != null && isChoice(listed)) return listed
        PhoneRings.chosen.value?.let { return it }
        val app = runCatching { ParleyApp.instance.repo.settings.value.optString("ringtone", "classic") }.getOrDefault("classic")
        return if (isChoice(app)) app else "classic"
    }

    // ----- Listening -----

    private const val FPS = 30.0
    private val CENTRES = doubleArrayOf(140.0, 420.0, 1000.0, 2300.0, 5000.0)

    // Each band's loudness in each ~33ms window (a Goertzel filter at the band's centre, over 1024 samples), brought to 0..1.
    private fun bandsOf(p: Pcm): Array<FloatArray> {
        val hop = max(1, (p.rate / FPS).toInt())
        val win = 1024
        val frames = max(1, p.data.size / hop)
        val out = Array(frames) { FloatArray(CENTRES.size) }
        val top = FloatArray(CENTRES.size)
        val coef = DoubleArray(CENTRES.size) { 2 * cos(2 * PI * min(CENTRES[it], p.rate / 2.2) / p.rate) }
        for (f in 0 until frames) {
            val from = f * hop
            for (b in CENTRES.indices) {
                var s1 = 0.0
                var s2 = 0.0
                var i = 0
                while (i < win && from + i < p.data.size) {
                    val x = p.data[from + i] / 32768.0
                    val s0 = x + coef[b] * s1 - s2
                    s2 = s1
                    s1 = s0
                    i += 2
                }
                val power = s1 * s1 + s2 * s2 - coef[b] * s1 * s2
                val v = sqrt(max(0.0, power)).toFloat()
                out[f][b] = v
                if (v > top[b]) top[b] = v
            }
        }
        for (row in out) for (b in row.indices) row[b] = if (top[b] > 0f) min(1f, row[b] / (top[b] * 0.8f)) else 0f
        return out
    }
}

/** Reads the sound out of a song or a video (MediaExtractor and the phone's decoders), as one channel at `rate` (0 keeps the
 * file's own), up to `maxSeconds`. */
object Decode {
    class Sound(val rate: Int, val data: FloatArray) {
        val seconds get() = data.size.toDouble() / rate
    }

    fun read(context: Context, uri: Uri, rate: Int, maxSeconds: Double): Sound? = read({ it.setDataSource(context, uri, null) }, rate, maxSeconds)

    fun read(source: (MediaExtractor) -> Unit, rate: Int, maxSeconds: Double): Sound? {
        val ex = MediaExtractor()
        try {
            source(ex)
            val track = (0 until ex.trackCount).firstOrNull { ex.getTrackFormat(it).getString(MediaFormat.KEY_MIME)?.startsWith("audio/") == true } ?: return null
            ex.selectTrack(track)
            val inFormat = ex.getTrackFormat(track)
            val codec = MediaCodec.createDecoderByType(inFormat.getString(MediaFormat.KEY_MIME)!!)
            codec.configure(inFormat, null, null, 0)
            codec.start()
            var srcRate = inFormat.getInteger(MediaFormat.KEY_SAMPLE_RATE)
            var channels = inFormat.getInteger(MediaFormat.KEY_CHANNEL_COUNT)
            var float = false
            val outRate = if (rate > 0) rate else srcRate
            var cap = (maxSeconds * outRate).toInt()
            var out = FloatArray(min(cap, outRate * 30).coerceAtLeast(1024))
            var n = 0
            // Linear resampling as it streams: `pos` is where the next output sample falls in the source, `prev` the last source sample.
            var pos = 0.0
            var srcIndex = 0L
            var prev = 0f
            var step = srcRate.toDouble() / outRate
            val info = MediaCodec.BufferInfo()
            var inDone = false
            var outDone = false
            while (!outDone && n < cap) {
                if (!inDone) {
                    val i = codec.dequeueInputBuffer(10_000)
                    if (i >= 0) {
                        val buf = codec.getInputBuffer(i)!!
                        val size = ex.readSampleData(buf, 0)
                        if (size < 0) {
                            codec.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM)
                            inDone = true
                        } else {
                            codec.queueInputBuffer(i, 0, size, ex.sampleTime, 0)
                            ex.advance()
                        }
                    }
                }
                val o = codec.dequeueOutputBuffer(info, 10_000)
                if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) {
                    val f = codec.outputFormat
                    srcRate = f.getInteger(MediaFormat.KEY_SAMPLE_RATE)
                    channels = f.getInteger(MediaFormat.KEY_CHANNEL_COUNT)
                    float = f.containsKey(MediaFormat.KEY_PCM_ENCODING) && f.getInteger(MediaFormat.KEY_PCM_ENCODING) == AudioFormat.ENCODING_PCM_FLOAT
                    step = srcRate.toDouble() / (if (rate > 0) rate else srcRate)
                } else if (o >= 0) {
                    val buf = codec.getOutputBuffer(o)!!.order(ByteOrder.nativeOrder())
                    buf.position(info.offset)
                    buf.limit(info.offset + info.size)
                    val frames = info.size / (channels * if (float) 4 else 2)
                    for (fIdx in 0 until frames) {
                        var s = 0f
                        for (c in 0 until channels) s += if (float) buf.float else buf.short / 32768f
                        s /= channels
                        // Every output sample that falls between the last source sample and this one.
                        while (pos <= srcIndex && n < cap) {
                            val k = (pos - (srcIndex - 1)).toFloat().coerceIn(0f, 1f)
                            if (n == out.size) out = out.copyOf(min(cap, out.size * 2))
                            out[n++] = prev + (s - prev) * k
                            pos += step
                        }
                        prev = s
                        srcIndex++
                    }
                    codec.releaseOutputBuffer(o, false)
                    if (info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) outDone = true
                }
            }
            runCatching { codec.stop() }
            codec.release()
            if (n == 0) return null
            return Sound(if (rate > 0) rate else srcRate, out.copyOf(n))
        } catch (e: Exception) {
            return null
        } finally {
            ex.release()
        }
    }
}
