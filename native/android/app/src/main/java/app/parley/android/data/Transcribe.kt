package app.parley.android.data

import android.Manifest
import android.content.Intent
import android.content.pm.PackageManager
import android.media.AudioFormat
import android.media.MediaCodec
import android.media.MediaExtractor
import android.media.MediaFormat
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.ParcelFileDescriptor
import android.speech.ModelDownloadListener
import android.speech.RecognitionListener
import android.speech.RecognitionSupport
import android.speech.RecognitionSupportCallback
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import androidx.annotation.RequiresApi
import androidx.compose.runtime.mutableStateMapOf
import app.parley.android.ParleyApp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext
import kotlinx.coroutines.withTimeoutOrNull
import java.io.File
import java.nio.ByteOrder
import kotlin.coroutines.resume

/**
 * Writing down a voice message that came without words, on this phone (voice-transcribe.tsx, and the web app's ParleySpeechPlugin,
 * whose rules these are): Android's on-device recognizer listens to the note's own sound, which Android allows from 13, so it
 * never leaves the phone. The words are kept here and never sent.
 */
object Transcribe {
    sealed interface Heard { data object Working : Heard; data object Preparing : Heard; class Done(val text: String) : Heard; class Failed(val why: String) : Heard }

    val heard = mutableStateMapOf<String, Heard>()
    /** The messages whose words are open under them. */
    val open = mutableStateMapOf<String, Boolean>()
    private const val RATE = 16_000
    private const val MAX_SECONDS = 15 * 60
    private val one = Mutex()
    private val main = Handler(Looper.getMainLooper())
    private val prefs by lazy { ParleyApp.instance.getSharedPreferences("transcripts", android.content.Context.MODE_PRIVATE) }

    /** The words written down here before, if any. */
    fun words(id: String): String? = (heard[id] as? Heard.Done)?.text ?: prefs.getString(id, null)

    fun start(id: String, src: String) {
        open[id] = true
        if (words(id) != null || heard[id] is Heard.Working || heard[id] is Heard.Preparing) return
        heard[id] = Heard.Working
        ParleyApp.instance.repo.scope.launch {
            val out = one.withLock { runCatching { write(id, src) }.getOrElse { Heard.Failed("failed") } }
            withContext(Dispatchers.Main) {
                heard[id] = out
                if (out is Heard.Done) prefs.edit().putString(id, out.text).apply()
            }
        }
    }

    private suspend fun write(id: String, src: String): Heard {
        val app = ParleyApp.instance
        if (Build.VERSION.SDK_INT < 33 || !SpeechRecognizer.isOnDeviceRecognitionAvailable(app)) return Heard.Failed("phone")
        if (app.checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) return Heard.Failed("microphone")
        val want = Fmt.javaLocale.toLanguageTag().let { if ('-' in it) it else java.util.Locale.getAvailableLocales().firstOrNull { l -> l.language == it && l.country.isNotEmpty() }?.toLanguageTag() ?: it }
        val (status, lang) = support(want)
        when (status) {
            "unsupported" -> return Heard.Failed("phone")
            "unavailable" -> return Heard.Failed("language")
            "downloadable" -> {
                withContext(Dispatchers.Main) { heard[id] = Heard.Preparing }
                when (install(lang)) { "scheduled" -> return Heard.Failed("later"); "failed" -> return Heard.Failed("language") }
                withContext(Dispatchers.Main) { heard[id] = Heard.Working }
            }
        }
        val note = File.createTempFile("note", ".audio", app.cacheDir)
        val pcm = File.createTempFile("note", ".pcm", app.cacheDir)
        try {
            withContext(Dispatchers.IO) { app.repo.engine.saveMedia(src, note.absolutePath) }
            if (!withContext(Dispatchers.Default) { samples(note, pcm) }) return Heard.Failed("tooLong")
            return listen(pcm, lang)
        } finally {
            note.delete()
            pcm.delete()
        }
    }

    @RequiresApi(33)
    private suspend fun support(want: String): Pair<String, String> = withContext(Dispatchers.Main) {
        val r = runCatching { SpeechRecognizer.createOnDeviceSpeechRecognizer(ParleyApp.instance) }.getOrNull() ?: return@withContext "unsupported" to want
        val got = withTimeoutOrNull(8_000) {
            suspendCancellableCoroutine<Pair<String, String>> { k ->
                r.checkRecognitionSupport(intent(want), ParleyApp.instance.mainExecutor, object : RecognitionSupportCallback {
                    override fun onSupportResult(s: RecognitionSupport) {
                        val here = match(s.installedOnDeviceLanguages, want)
                        val offered = match(s.supportedOnDeviceLanguages, want) ?: match(s.pendingOnDeviceLanguages, want)
                        if (k.isActive) k.resume(if (here != null) "available" to here else if (offered != null) "downloadable" to offered else "unavailable" to want)
                    }
                    override fun onError(error: Int) { if (k.isActive) k.resume("unsupported" to want) }
                })
            }
        }
        main.post { r.destroy() }
        got ?: ("unsupported" to want)
    }

    @RequiresApi(33)
    private suspend fun install(lang: String): String = withContext(Dispatchers.Main) {
        val r = runCatching { SpeechRecognizer.createOnDeviceSpeechRecognizer(ParleyApp.instance) }.getOrNull() ?: return@withContext "failed"
        if (Build.VERSION.SDK_INT < 34) { r.triggerModelDownload(intent(lang)); main.postDelayed({ r.destroy() }, 60_000); return@withContext "scheduled" }
        val out = withTimeoutOrNull(5 * 60_000L) {
            suspendCancellableCoroutine<String> { k ->
                r.triggerModelDownload(intent(lang), ParleyApp.instance.mainExecutor, object : ModelDownloadListener {
                    override fun onProgress(completedPercent: Int) {}
                    override fun onSuccess() { if (k.isActive) k.resume("installed") }
                    override fun onScheduled() { if (k.isActive) k.resume("scheduled") }
                    override fun onError(error: Int) { if (k.isActive) k.resume("failed") }
                })
            }
        }
        r.destroy()
        out ?: "scheduled"
    }

    @RequiresApi(33)
    private suspend fun listen(pcm: File, lang: String): Heard = withContext(Dispatchers.Main) {
        val r = runCatching { SpeechRecognizer.createOnDeviceSpeechRecognizer(ParleyApp.instance) }.getOrNull() ?: return@withContext Heard.Failed("phone")
        val audio = ParcelFileDescriptor.open(pcm, ParcelFileDescriptor.MODE_READ_ONLY)
        val words = StringBuilder()
        fun add(b: Bundle?) { b?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()?.trim()?.takeIf { it.isNotEmpty() }?.let { if (words.isNotEmpty()) words.append(' '); words.append(it) } }
        val why = withTimeoutOrNull(pcm.length() / (2L * RATE) * 2_000 + 20_000) {
            suspendCancellableCoroutine<String?> { k ->
                fun end(code: String?) { if (k.isActive) k.resume(code) }
                r.setRecognitionListener(object : RecognitionListener {
                    override fun onSegmentResults(b: Bundle) = add(b)
                    override fun onEndOfSegmentedSession() = end(null)
                    override fun onResults(b: Bundle?) { add(b); end(null) }
                    override fun onError(error: Int) = when (error) {
                        SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> end(null)
                        SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED, SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE -> end("language")
                        SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> end("microphone")
                        else -> end("failed")
                    }
                    override fun onReadyForSpeech(p: Bundle?) {}
                    override fun onBeginningOfSpeech() {}
                    override fun onRmsChanged(v: Float) {}
                    override fun onBufferReceived(b: ByteArray?) {}
                    override fun onEndOfSpeech() {}
                    override fun onPartialResults(b: Bundle?) {}
                    override fun onEvent(t: Int, p: Bundle?) {}
                })
                r.startListening(intent(lang).apply {
                    putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE, audio)
                    putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_CHANNEL_COUNT, 1)
                    putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_ENCODING, AudioFormat.ENCODING_PCM_16BIT)
                    putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_SAMPLING_RATE, RATE)
                    putExtra(RecognizerIntent.EXTRA_SEGMENTED_SESSION, RecognizerIntent.EXTRA_AUDIO_SOURCE)
                })
            }
        }
        runCatching { r.destroy() }
        runCatching { audio.close() }
        val text = words.toString().trim().take(8_000)
        if (why != null) Heard.Failed(why) else if (text.isEmpty()) Heard.Failed("noWords") else Heard.Done(text)
    }

    private fun intent(lang: String) = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH)
        .putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
        .putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang)
        .putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true)
        .putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 1)

    /** The phone's tag for a language: the same, or failing that the same language in another region. */
    internal fun match(tags: List<String>?, want: String): String? {
        val w = want.lowercase().replace('_', '-')
        return tags?.firstOrNull { it.lowercase().replace('_', '-') == w } ?: tags?.firstOrNull { it.lowercase().replace('_', '-').substringBefore('-') == w.substringBefore('-') }
    }

    /** The note's sound as plain 16-bit samples, one channel, 16 kHz. False when it is longer than can be written down. */
    internal fun samples(note: File, into: File): Boolean {
        val ex = MediaExtractor()
        ex.setDataSource(note.absolutePath)
        val track = (0 until ex.trackCount).first { ex.getTrackFormat(it).getString(MediaFormat.KEY_MIME)?.startsWith("audio/") == true }
        val format = ex.getTrackFormat(track)
        ex.selectTrack(track)
        val codec = MediaCodec.createDecoderByType(format.getString(MediaFormat.KEY_MIME)!!)
        codec.configure(format, null, null, 0)
        codec.start()
        var rate = format.getInteger(MediaFormat.KEY_SAMPLE_RATE)
        var channels = format.getInteger(MediaFormat.KEY_CHANNEL_COUNT)
        val info = MediaCodec.BufferInfo()
        var fed = false
        var written = 0L
        // Where the next sample is taken from, in the decoded sound's own samples.
        var next = 0.0
        var passed = 0L
        try {
            into.outputStream().buffered().use { out ->
                while (true) {
                    if (!fed) {
                        val i = codec.dequeueInputBuffer(10_000)
                        if (i >= 0) {
                            val n = ex.readSampleData(codec.getInputBuffer(i)!!, 0)
                            if (n < 0) { codec.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM); fed = true }
                            else { codec.queueInputBuffer(i, 0, n, ex.sampleTime, 0); ex.advance() }
                        }
                    }
                    val o = codec.dequeueOutputBuffer(info, 10_000)
                    if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) { rate = codec.outputFormat.getInteger(MediaFormat.KEY_SAMPLE_RATE); channels = codec.outputFormat.getInteger(MediaFormat.KEY_CHANNEL_COUNT) }
                    if (o < 0) continue
                    val b = codec.getOutputBuffer(o)!!.order(ByteOrder.LITTLE_ENDIAN).asShortBuffer()
                    val frames = info.size / 2 / channels
                    while (next < passed + frames) {
                        val at = ((next - passed).toInt()) * channels
                        var sum = 0
                        for (c in 0 until channels) sum += b.get(at + c)
                        val v = sum / channels
                        out.write(v and 0xff); out.write((v shr 8) and 0xff)
                        written++
                        next += rate.toDouble() / RATE
                    }
                    passed += frames
                    codec.releaseOutputBuffer(o, false)
                    if (written > MAX_SECONDS.toLong() * RATE) return false
                    if (info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) break
                }
            }
            return true
        } finally {
            runCatching { codec.stop() }
            codec.release()
            ex.release()
        }
    }
}
