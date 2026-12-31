package app.parley.android.data

import android.content.Context
import android.media.MediaRecorder
import android.os.Build
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import java.io.ByteArrayOutputStream
import java.io.DataOutputStream
import java.io.File
import kotlin.math.max
import kotlin.math.min

/** AAC as it is written while recording: each frame whole in itself (ADTS), so a file cut off anywhere still plays up to there. */
object Aac {
    const val SAMPLES = 1024
    private val RATES = intArrayOf(96000, 88200, 64000, 48000, 44100, 32000, 24000, 22050, 16000, 12000, 11025, 8000, 7350)

    /** The frames of a recording, without their headers, and how it was recorded. */
    class Track(val frames: List<ByteArray>, val profile: Int, val rateIndex: Int, val channels: Int) {
        val rate get() = RATES[rateIndex]
        val seconds get() = frames.size * SAMPLES / rate.toDouble()
    }

    fun read(bytes: ByteArray): Track? {
        val frames = ArrayList<ByteArray>()
        var profile = 2; var rate = 4; var channels = 1
        var at = 0
        while (at + 7 <= bytes.size) {
            fun u(i: Int) = bytes[at + i].toInt() and 0xff
            // Not at the start of a frame: the next one is looked for.
            if (u(0) != 0xff || (u(1) and 0xf6) != 0xf0) { at++; continue }
            val head = if (u(1) and 1 == 1) 7 else 9
            val size = ((u(3) and 3) shl 11) or (u(4) shl 3) or (u(5) shr 5)
            val index = (u(2) shr 2) and 15
            if (size <= head || index >= RATES.size) { at++; continue }
            // The last frame, cut off half way.
            if (at + size > bytes.size) break
            if (frames.isEmpty()) { profile = (u(2) shr 6) + 1; rate = index; channels = ((u(2) and 1) shl 2) or (u(3) shr 6) }
            frames.add(bytes.copyOfRange(at + head, at + size))
            at += size
        }
        return if (frames.isEmpty()) null else Track(frames, profile, rate, channels)
    }

    /** The frames from one second to another. */
    fun cut(t: Track, from: Double, to: Double): Track {
        val per = SAMPLES / t.rate.toDouble()
        val a = (from / per).toInt().coerceIn(0, t.frames.size - 1)
        val b = Math.ceil(to / per).toInt().coerceIn(a + 1, t.frames.size)
        return Track(t.frames.subList(a, b), t.profile, t.rateIndex, t.channels)
    }

    /** The same frames as ADTS again. */
    fun adts(t: Track): ByteArray {
        val out = ByteArrayOutputStream()
        for (f in t.frames) {
            val n = f.size + 7
            out.write(0xff); out.write(0xf1)
            out.write(((t.profile - 1) shl 6) or (t.rateIndex shl 2) or (t.channels shr 2))
            out.write(((t.channels and 3) shl 6) or (n shr 11))
            out.write((n shr 3) and 0xff)
            out.write(((n and 7) shl 5) or 0x1f)
            out.write(0xfc)
            out.write(f)
        }
        return out.toByteArray()
    }

    /** The frames as an .m4a, what every browser and phone plays: what it holds first, then the sound. */
    fun m4a(t: Track): ByteArray {
        fun box(name: String, vararg parts: ByteArray): ByteArray {
            val o = ByteArrayOutputStream()
            DataOutputStream(o).run { writeInt(8 + parts.sumOf { it.size }); writeBytes(name); parts.forEach { write(it) } }
            return o.toByteArray()
        }
        fun data(w: DataOutputStream.() -> Unit): ByteArray = ByteArrayOutputStream().also { DataOutputStream(it).w() }.toByteArray()
        fun DataOutputStream.zeros(n: Int) = repeat(n) { writeByte(0) }
        fun DataOutputStream.matrix() { intArrayOf(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000).forEach { writeInt(it) } }
        val samples = t.frames.size * SAMPLES
        val total = t.frames.sumOf { it.size }
        val config = (t.profile shl 11) or (t.rateIndex shl 7) or (t.channels shl 3)
        val bits = (total * 8.0 / t.seconds).toInt()
        val esds = data {
            writeInt(0)
            writeByte(3); writeByte(25); writeShort(1); writeByte(0)
            writeByte(4); writeByte(17); writeByte(0x40); writeByte(0x15); zeros(3); writeInt(bits); writeInt(bits)
            writeByte(5); writeByte(2); writeShort(config)
            writeByte(6); writeByte(1); writeByte(2)
        }
        val ftyp = box("ftyp", data { writeBytes("M4A "); writeInt(0); writeBytes("M4A mp42isom") })
        fun moov(at: Int): ByteArray {
            val stbl = box("stbl",
                box("stsd", data { writeInt(0); writeInt(1) }, box("mp4a", data { zeros(6); writeShort(1); zeros(8); writeShort(t.channels); writeShort(16); zeros(4); writeInt(t.rate shl 16) }, box("esds", esds))),
                box("stts", data { writeInt(0); writeInt(1); writeInt(t.frames.size); writeInt(SAMPLES) }),
                box("stsc", data { writeInt(0); writeInt(1); writeInt(1); writeInt(t.frames.size); writeInt(1) }),
                box("stsz", data { writeInt(0); writeInt(0); writeInt(t.frames.size); t.frames.forEach { writeInt(it.size) } }),
                box("stco", data { writeInt(0); writeInt(1); writeInt(at) }),
            )
            val minf = box("minf", box("smhd", data { zeros(8) }), box("dinf", box("dref", data { writeInt(0); writeInt(1) }, box("url ", data { writeInt(1) }))), stbl)
            val mdia = box("mdia", box("mdhd", data { writeInt(0); zeros(8); writeInt(t.rate); writeInt(samples); writeShort(0x55c4); writeShort(0) }), box("hdlr", data { zeros(8); writeBytes("soun"); zeros(12); writeByte(0) }), minf)
            val trak = box("trak", box("tkhd", data { writeInt(7); zeros(8); writeInt(1); zeros(4); writeInt(samples); zeros(8); zeros(4); writeShort(0x100); zeros(2); matrix(); zeros(8) }), mdia)
            return box("moov", box("mvhd", data { writeInt(0); zeros(8); writeInt(t.rate); writeInt(samples); writeInt(0x10000); writeShort(0x100); zeros(10); matrix(); zeros(24); writeInt(2) }), trak)
        }
        val size = moov(0).size
        val out = ByteArrayOutputStream(total + size + 64)
        out.write(ftyp)
        out.write(moov(ftyp.size + size + 8))
        DataOutputStream(out).run { writeInt(total + 8); writeBytes("mdat") }
        t.frames.forEach { out.write(it) }
        return out.toByteArray()
    }
}

/** The levels squeezed into 30 bars, scaled to the loud parts (components/parley/voice-recorder.tsx toWave). */
internal fun waveOf(levels: List<Float>, bars: Int = 30): List<Double> {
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

/** What was being recorded in a chat, on this phone until it is sent or thrown away: a call, a flat battery or a closed app loses none of it. */
object Takes {
    fun dir(context: Context, kind: String, chatId: String): File = File(Accounts.dir(context), "drafts/$kind/" + chatId.filter { it.isLetterOrDigit() || it == '-' || it == '_' })
}

/**
 * A voice message being recorded, in pieces: each time it is paused a piece ends, and going on starts the next. The pieces are kept
 * as they are recorded, and it can be heard, cut at either end and gone on with before it is sent.
 */
class VoiceTake(private val context: Context, chatId: String) : app.parley.android.ui.thread.Take {
    private val dir = Takes.dir(context, "voice", chatId)
    private val levelFile = File(dir, "levels")
    private var recorder: MediaRecorder? = null
    private val sound = SoundTurn(android.media.AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_EXCLUSIVE) { interrupted() }
    private var sampler: Job? = null
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main + steady)
    private var since = 0L
    private var before = 0L
    /** Loudness every STEP ms, over all the pieces. */
    val levels = ArrayList<Float>()
    override val level = MutableStateFlow(0f)
    override val elapsedMs = MutableStateFlow(0L)
    /** Something else took the microphone (a call): what there is so far stands, paused. */
    var onInterrupted: () -> Unit = {}

    private fun pieces() = dir.listFiles { f -> f.name.endsWith(".aac") && f.length() > 0 }?.sortedBy { it.name }.orEmpty()

    /** Whether one from before is waiting here. Its length and levels are read back. */
    fun restore(): Boolean {
        val t = track() ?: return false.also { if (dir.exists()) dir.deleteRecursively() }
        if (t.seconds < 0.7) { cancel(); return false }
        before = (t.seconds * 1000).toLong()
        elapsedMs.value = before
        levels.clear()
        runCatching { levelFile.readBytes().forEach { levels.add((it.toInt() and 0xff) / 255f) } }
        fit()
        return true
    }

    /** As many levels as there is sound: a piece cut off by a closed app can have more of one than the other. */
    private fun fit() {
        val n = (before / STEP).toInt()
        while (levels.size > n) levels.removeAt(levels.lastIndex)
        while (levels.size < n) levels.add(0.12f)
    }

    override fun start(): Boolean {
        VoicePlayer.stop()
        sound.take()
        dir.mkdirs()
        val f = File(dir, "%04d.aac".format((pieces().lastOrNull()?.name?.take(4)?.toIntOrNull() ?: -1) + 1))
        if (pretend != null) { pretendInto = f; since = System.currentTimeMillis(); sampler = scope.launch { var n = 0; java.io.FileOutputStream(levelFile, true).use { out -> while (isActive) { val v = pretendLevel(n++); levels.add(v); out.write((v * 255).toInt()); level.value = v; elapsedMs.value = before + System.currentTimeMillis() - since; delay(STEP) } } }; return true }
        val r = if (Build.VERSION.SDK_INT >= 31) MediaRecorder(context) else @Suppress("DEPRECATION") MediaRecorder()
        return try {
            r.setAudioSource(MediaRecorder.AudioSource.VOICE_RECOGNITION)
            r.setOutputFormat(MediaRecorder.OutputFormat.AAC_ADTS)
            r.setAudioEncoder(MediaRecorder.AudioEncoder.AAC)
            r.setAudioChannels(1)
            r.setAudioSamplingRate(44_100)
            r.setAudioEncodingBitRate(64_000)
            r.setOutputFile(f.absolutePath)
            r.prepare()
            r.start()
            recorder = r
            since = System.currentTimeMillis()
            sampler = scope.launch {
                val out = java.io.FileOutputStream(levelFile, true)
                try {
                    while (isActive) {
                        val amp = (recorder?.maxAmplitude ?: 0) / 32767f
                        val v = min(1f, kotlin.math.sqrt(amp) * 1.4f)
                        levels.add(v)
                        out.write((v * 255).toInt())
                        level.value = v
                        elapsedMs.value = before + System.currentTimeMillis() - since
                        delay(STEP)
                    }
                } finally { out.close() }
            }
            true
        } catch (e: Exception) {
            runCatching { r.release() }
            sound.give()
            false
        }
    }

    private var pretendInto: File? = null
    private fun pretendLevel(n: Int) = (0.5f + 0.32f * kotlin.math.sin(n / 2.1f) + 0.18f * kotlin.math.sin(n / 0.9f)).coerceIn(0.05f, 1f)
    val going get() = recorder != null || pretendInto != null

    private fun interrupted() { if (going) { pause(); onInterrupted() } }

    override fun pause() {
        sampler?.cancel()
        sound.give()
        level.value = 0f
        pretendInto?.let { f -> f.writeBytes(Aac.adts(Aac.read(pretend!!.readBytes())!!.let { t -> Aac.cut(t, 0.0, ((System.currentTimeMillis() - since) / 1000.0).coerceIn(0.05, t.seconds)) })); pretendInto = null } ?: run {
            val r = recorder ?: return
            recorder = null
            runCatching { r.stop() }
            r.release()
        }
        before = ((track()?.seconds ?: 0.0) * 1000).toLong()
        elapsedMs.value = before
        fit()
    }

    /** Everything recorded, one after the other. */
    private fun track(): Aac.Track? {
        val all = pieces().mapNotNull { f -> runCatching { Aac.read(f.readBytes()) }.getOrNull() }
        val a = all.firstOrNull() ?: return null
        return Aac.Track(all.flatMap { it.frames }, a.profile, a.rateIndex, a.channels)
    }

    /** What is outside the two ends goes, for good: gone on with, or sent. */
    override fun trim(from: Float, to: Float) {
        if (from <= 0.001f && to >= 0.999f) return
        val t = track() ?: return
        val c = Aac.cut(t, from * t.seconds, to * t.seconds)
        val whole = File(dir, "cut").apply { writeBytes(Aac.adts(c)) }
        pieces().forEach { it.delete() }
        whole.renameTo(File(dir, "0000.aac"))
        val n = levels.size
        val kept = levels.subList((from * n).toInt().coerceIn(0, n), (to * n).toInt().coerceIn(0, n)).toList()
        levels.clear(); levels.addAll(kept)
        before = (c.seconds * 1000).toLong()
        elapsedMs.value = before
        fit()
        levelFile.writeBytes(ByteArray(levels.size) { (levels[it] * 255).toInt().toByte() })
    }

    /** It as one file, to be listened to. */
    fun listen(): File? = track()?.let { t -> File(context.cacheDir, "voice/take-${System.nanoTime()}.m4a").apply { parentFile?.mkdirs(); writeBytes(Aac.m4a(t)) } }

    /** It, ready to go; null when it is too short to be anything. */
    fun finish(): VoiceRecorder.Done? {
        pause()
        val t = track()
        val done = if (t == null || t.seconds < 0.7) null else VoiceRecorder.Done(Aac.m4a(t), t.seconds, waveOf(levels))
        clear()
        return done
    }

    override fun cancel() {
        sampler?.cancel()
        sound.give()
        recorder?.run { runCatching { stop() }; release() }
        recorder = null
        pretendInto = null
        clear()
    }

    private fun clear() {
        dir.deleteRecursively()
        levels.clear()
        before = 0L
        level.value = 0f
        elapsedMs.value = 0L
    }

    companion object {
        const val STEP = 60L
        /** What the microphone hears in a test, where there is none: a recording to take from. */
        var pretend: File? = null
    }
}
