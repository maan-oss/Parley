package app.parley.android.data

import android.media.AudioAttributes
import android.media.AudioFormat
import android.media.AudioTrack
import app.parley.android.ParleyApp
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.asin
import kotlin.math.pow
import kotlin.math.sin

/**
 * Parley's short sounds, made here from a few notes as the website makes them (components/parley/tones.ts): the message tones,
 * and the interface's own (a message going, a recording starting, something done, deleted or wrong). No sound files.
 */
object Sounds {
    private class Note(val at: Double, val from: Double, val peak: Double, val length: Double, val to: Double = from, val glide: Double = length, val triangle: Boolean = false)
    private const val RATE = 44_100

    private fun tone(name: String): List<Note> = when (name) {
        "glass" -> listOf(Note(0.0, 1568.0, 0.22, 0.32), Note(0.075, 2093.0, 0.18, 0.42))
        "pop" -> listOf(Note(0.0, 420.0, 0.32, 0.13, to = 880.0, glide = 0.06, triangle = true))
        "chime" -> listOf(1047.0, 1319.0, 1568.0).mapIndexed { i, f -> Note(i * 0.09, f, 0.14, 0.45) }
        "drop" -> listOf(Note(0.0, 1250.0, 0.3, 0.24, to = 380.0, glide = 0.16))
        else -> emptyList()
    }
    private fun app(name: String): List<Note> = when (name) {
        "send" -> listOf(Note(0.0, 560.0, 0.16, 0.12, to = 1120.0, glide = 0.07, triangle = true))
        "success" -> listOf(Note(0.0, 1319.0, 0.13, 0.16), Note(0.09, 1760.0, 0.12, 0.22))
        "error" -> listOf(Note(0.0, 230.0, 0.16, 0.22, to = 190.0, glide = 0.2, triangle = true), Note(0.14, 230.0, 0.12, 0.2, to = 190.0, glide = 0.2, triangle = true))
        "record" -> listOf(Note(0.0, 880.0, 0.12, 0.08), Note(0.09, 1320.0, 0.13, 0.12))
        "delete" -> listOf(Note(0.0, 520.0, 0.13, 0.16, to = 300.0, glide = 0.12))
        else -> emptyList()
    }

    private fun render(notes: List<Note>, gain: Double): ShortArray {
        val out = DoubleArray(((notes.maxOf { it.at + it.length } + 0.03) * RATE).toInt())
        for (n in notes) {
            var phase = 0.0
            val start = (n.at * RATE).toInt()
            for (i in 0 until (n.length * RATE).toInt()) {
                val t = i.toDouble() / RATE
                phase += 2 * PI * (if (t >= n.glide) n.to else n.from * (n.to / n.from).pow(t / n.glide)) / RATE
                // Up in 8 ms, then away, both on the ear's own curve.
                val a = if (t < 0.008) 0.0001 * (n.peak / 0.0001).pow(t / 0.008) else n.peak * (0.0001 / n.peak).pow((t - 0.008) / (n.length - 0.008))
                val w = sin(phase)
                if (start + i < out.size) out[start + i] += a * if (n.triangle) 2 / PI * asin(w) else w
            }
        }
        return ShortArray(out.size) { (out[it] * gain * 32767).coerceIn(-32767.0, 32767.0).toInt().toShort() }
    }

    private fun play(notes: List<Note>, gain: Double, usage: Int) {
        if (notes.isEmpty()) return
        ParleyApp.instance.repo.scope.launchIo {
            runCatching {
                val pcm = render(notes, gain)
                val track = AudioTrack.Builder()
                    .setAudioAttributes(AudioAttributes.Builder().setUsage(usage).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build())
                    .setAudioFormat(AudioFormat.Builder().setSampleRate(RATE).setEncoding(AudioFormat.ENCODING_PCM_16BIT).setChannelMask(AudioFormat.CHANNEL_OUT_MONO).build())
                    .setTransferMode(AudioTrack.MODE_STATIC).setBufferSizeInBytes(pcm.size * 2).build()
                track.write(pcm, 0, pcm.size)
                track.play()
                kotlinx.coroutines.delay(pcm.size * 1000L / RATE + 120)
                track.release()
            }
        }
    }

    /** A message tone, as Settings plays it. */
    fun tone(name: String, preview: Boolean) = play(tone(name), 0.9, if (preview) AudioAttributes.USAGE_MEDIA else AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)

    private val last = HashMap<String, Long>()
    /** An interface sound: only while Sounds and Sounds in the app are both on (Settings > Notifications). */
    fun ui(name: String) {
        val n = ParleyApp.instance.repo.settings.value.optJSONObject("notifications")
        if (n?.optBoolean("sounds", true) == false || n?.optBoolean("appSounds", true) == false) return
        val now = System.currentTimeMillis()
        if (now - (last[name] ?: 0L) < 250) return
        last[name] = now
        play(app(name), 0.7, AudioAttributes.USAGE_ASSISTANCE_SONIFICATION)
    }

    /** A message going: its own small sound, and the chat's tone when Sound for outgoing messages is on. */
    fun sent(chatTone: String?) {
        ui("send")
        val s = ParleyApp.instance.repo.settings.value
        if (s.optJSONObject("notifications")?.optBoolean("outgoingSound") == true) tone(chatTone?.takeIf { it.isNotEmpty() && it != "default" } ?: s.optString("tone", "glass"), preview = false)
    }

    private fun kotlinx.coroutines.CoroutineScope.launchIo(run: suspend () -> Unit) { launch(kotlinx.coroutines.Dispatchers.IO) { run() } }
}
