package app.parley.android.data

import android.annotation.SuppressLint
import android.content.Context
import android.graphics.Bitmap
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Build
import androidx.annotation.OptIn
import androidx.camera.core.Camera
import androidx.camera.core.CameraSelector
import androidx.camera.core.CompositionSettings
import androidx.camera.core.ConcurrentCamera
import androidx.camera.core.MirrorMode
import androidx.camera.core.Preview
import androidx.camera.core.UseCaseGroup
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.lifecycle.awaitInstance
import androidx.camera.video.FallbackStrategy
import androidx.camera.video.FileOutputOptions
import androidx.camera.video.Quality
import androidx.camera.video.QualitySelector
import androidx.camera.video.Recorder
import androidx.camera.video.Recording
import androidx.camera.video.VideoCapture
import androidx.camera.video.VideoRecordEvent
import androidx.camera.view.PreviewView
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.core.content.ContextCompat
import androidx.lifecycle.LifecycleOwner
import androidx.media3.common.MediaItem
import androidx.media3.common.MimeTypes
import androidx.media3.common.util.UnstableApi
import androidx.media3.effect.Presentation
import androidx.media3.transformer.Composition
import androidx.media3.transformer.DefaultEncoderFactory
import androidx.media3.transformer.EditedMediaItem
import androidx.media3.transformer.EditedMediaItemSequence
import androidx.media3.transformer.Effects
import androidx.media3.transformer.ExportException
import androidx.media3.transformer.ExportResult
import androidx.media3.transformer.Transformer
import androidx.media3.transformer.VideoEncoderSettings
import app.parley.android.ui.thread.Take
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import java.io.ByteArrayOutputStream
import java.io.File
import kotlin.coroutines.resume

/**
 * A round video message being recorded, in pieces as a voice is (VoiceTake): each pause ends one, and going on starts the next. The
 * camera can be turned round, or both used in one picture, while it goes on.
 */
class NoteTake private constructor(private val context: Context, chatId: String) : Take {
    private val dir = Takes.dir(context, "note", chatId)
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main + steady)
    private val sound = SoundTurn(android.media.AudioManager.AUDIOFOCUS_GAIN_TRANSIENT_EXCLUSIVE) { if (going) { pause(); onInterrupted() } }
    override val level = MutableStateFlow(0f)
    override val elapsedMs = MutableStateFlow(0L)
    var onInterrupted: () -> Unit = {}
    /** A minute of it: it pauses there. */
    var onFull: () -> Unit = {}

    /** `skip`: how much of its start has been cut off; `ms`: how long it is from there. */
    class Piece(val file: File, val ms: Long, val skip: Long = 0)

    /** What has been recorded, in order; read again as each piece is done. */
    var pieces by mutableStateOf<List<Piece>>(emptyList())
        private set
    /** A piece is being closed: nothing to look at or send until it is. */
    var settling by mutableStateOf(false)
        private set

    private var since = 0L
    private val before get() = pieces.sumOf { it.ms }
    private var ticker: Job? = null
    private var recording: Recording? = null
    private var thrown = false
    val going get() = recording != null || pretending || turning

    // The camera.
    var front by mutableStateOf(true)
        private set
    var light by mutableStateOf(false)
        private set
    var both by mutableStateOf(false)
        private set
    /** Whether this phone can use the two at once. */
    var canBoth by mutableStateOf(false)
        private set
    var zoom by mutableFloatStateOf(1f)
        private set
    var ready by mutableStateOf(false)
        private set
    private var provider: ProcessCameraProvider? = null
    private var camera: Camera? = null
    private var owner: LifecycleOwner? = null
    private var opening: Job? = null
    val view: PreviewView? by lazy {
        if (pretend != null) null else PreviewView(context).apply { implementationMode = PreviewView.ImplementationMode.COMPATIBLE; scaleType = PreviewView.ScaleType.FILL_CENTER }
    }
    private var recorder: Recorder? = null
    private fun newRecorder() =
        Recorder.Builder().setQualitySelector(QualitySelector.from(Quality.SD, FallbackStrategy.higherQualityOrLowerThan(Quality.SD))).setTargetVideoEncodingBitRate(2_500_000).build()
    /** The camera is being changed while it records: one piece has ended and the next begins once the other camera is open. */
    private var turning = false

    private fun readBack() {
        pieces = dir.listFiles { f -> f.name.endsWith(".mp4") }?.sortedBy { it.name }.orEmpty().mapNotNull { f ->
            // One with no length beside it was cut off before it was closed, and can't be read.
            val said = runCatching { File(dir, f.name + ".ms").readText().split(' ').map { it.toLong() } }.getOrNull()
            if (said == null || f.length() == 0L) { f.delete(); null } else Piece(f, said[0], said.getOrElse(1) { 0L })
        }
        elapsedMs.value = before
    }

    fun restore(): Boolean {
        readBack()
        if (before < 700) { if (dir.exists()) dir.deleteRecursively(); pieces = emptyList(); elapsedMs.value = 0; return false }
        return true
    }

    /** Whoever has the camera's life: the screen it is on. */
    fun attach(to: LifecycleOwner) { owner = to }

    private fun bind() {
        val p = provider ?: return
        val who = owner ?: return
        p.unbindAll()
        // New ones each time: one that has served a camera keeps that camera's shape, and giving it to another ended the app on some phones.
        fun made(): Pair<Preview, VideoCapture<Recorder>> {
            val r = newRecorder().also { recorder = it }
            return Preview.Builder().build().also { it.surfaceProvider = view!!.surfaceProvider } to VideoCapture.Builder(r).setMirrorMode(MirrorMode.MIRROR_MODE_ON_FRONT_ONLY).build()
        }
        if (both) {
            val made = runCatching {
                val (pv, vc) = made()
                val group = UseCaseGroup.Builder().addUseCase(pv).addUseCase(vc).build()
                // The two this phone says can go together, which need not be the ones it uses by default.
                val two = pairOf(p)!!
                val a = (if (front) two.first else two.second).cameraSelector
                val b = (if (front) two.second else two.first).cameraSelector
                p.bindToLifecycle(listOf(
                    ConcurrentCamera.SingleCameraConfig(a, group, CompositionSettings.Builder().setAlpha(1f).setOffset(0f, 0f).setScale(1f, 1f).build(), who),
                    // The other one, small, inside the round of the picture at its lower side.
                    ConcurrentCamera.SingleCameraConfig(b, group, CompositionSettings.Builder().setAlpha(1f).setOffset(0.42f, -0.28f).setScale(0.32f, 0.32f).build(), who),
                )).cameras.firstOrNull()
            }.getOrNull()
            if (made != null) { camera = made; settle(); return }
            both = false; canBoth = false
            p.unbindAll()
            app.parley.android.ui.components.Toasts.show(t("thread.videoNote.oneCamera"))
        }
        val (pv, vc) = made()
        camera = p.bindToLifecycle(who, if (front) CameraSelector.DEFAULT_FRONT_CAMERA else CameraSelector.DEFAULT_BACK_CAMERA, pv, vc)
        settle()
    }

    /** This phone's front and back cameras that can be used at the same time. */
    private fun pairOf(p: ProcessCameraProvider): Pair<androidx.camera.core.CameraInfo, androidx.camera.core.CameraInfo>? = p.availableConcurrentCameraInfos.firstNotNullOfOrNull { set ->
        val f = set.firstOrNull { it.lensFacing == CameraSelector.LENS_FACING_FRONT }
        val b = set.firstOrNull { it.lensFacing == CameraSelector.LENS_FACING_BACK }
        if (f != null && b != null) f to b else null
    }

    /** The zoom and the light, as they were before the camera was turned. */
    private fun settle() {
        zoom = 1f
        if (!front) camera?.cameraControl?.enableTorch(light)
        ready = true
    }

    private suspend fun open(): Boolean {
        if (pretend != null) { ready = true; canBoth = true; return true }
        if (provider == null) provider = ProcessCameraProvider.awaitInstance(context)
        val p = provider ?: return false
        if (!p.hasCamera(CameraSelector.DEFAULT_FRONT_CAMERA)) front = false
        canBoth = runCatching { pairOf(p) != null }.getOrDefault(false)
        return try { bind(); true } catch (e: Exception) { false }
    }

    /**
     * Another camera, or both. What is recorded so far is closed as a piece and the next begins on the new one; they are joined as it is
     * sent. (One recording carried over from camera to camera broke on many phones.)
     */
    private fun turnTo(change: () -> Unit, back: () -> Unit) {
        if (turning || settling) return
        if (pretend != null) return change()
        val was = recording
        change()
        if (was == null) { if (runCatching { bind() }.isFailure) { back(); runCatching { bind() } }; return }
        turning = true
        ticker?.cancel()
        level.value = 0f
        settling = true
        was.stop()
        opening?.cancel()
        opening = scope.launch {
            try {
                while (settling) delay(10)
                if (thrown) return@launch
                if (runCatching { bind() }.isFailure) { back(); if (runCatching { bind() }.isFailure) { turning = false; sound.give(); return@launch onFail() } }
                record()
            } finally { turning = false }
        }
    }

    fun flip() {
        if (provider?.let { p -> runCatching { p.hasCamera(if (front) CameraSelector.DEFAULT_BACK_CAMERA else CameraSelector.DEFAULT_FRONT_CAMERA) }.getOrDefault(true) } == false) return
        turnTo({ front = !front }) { front = !front }
    }

    fun toggleBoth() = turnTo({ both = !both }) { both = false }

    fun toggleLight() { light = !light; if (!front) camera?.cameraControl?.enableTorch(light) }

    fun zoomBy(k: Float) {
        val range = camera?.cameraInfo?.zoomState?.value
        zoom = (zoom * k).coerceIn(range?.minZoomRatio ?: 1f, minOf(range?.maxZoomRatio ?: 8f, 8f))
        camera?.cameraControl?.setZoomRatio(zoom)
    }

    /** The camera opens, then it records: `onFail` when there is none to be had. */
    var onFail: () -> Unit = {}

    override fun start(): Boolean {
        VoicePlayer.stop()
        stopPlaying()
        thrown = false
        dir.mkdirs()
        opening?.cancel()
        opening = scope.launch {
            // The last piece is closed before the next is opened.
            while (settling || leaving) delay(20)
            if (!open()) return@launch onFail()
            sound.take()
            record()
        }
        return true
    }

    private var pretending = false
    /** Being taken away to be sent: another begins only once it has gone. */
    private var leaving = false

    @SuppressLint("MissingPermission")
    @OptIn(androidx.camera.video.ExperimentalAudioApi::class)
    private fun record() {
        val f = File(dir, "%04d.mp4".format((pieces.lastOrNull()?.file?.name?.take(4)?.toIntOrNull() ?: -1) + 1))
        since = System.currentTimeMillis()
        val r = recorder
        if (pretend != null) pretending = true
        else recording = try { r!!.prepareRecording(context, FileOutputOptions.Builder(f).build()).withAudioEnabled().start(ContextCompat.getMainExecutor(context)) { e ->
            when (e) {
                is VideoRecordEvent.Start -> since = System.currentTimeMillis()
                is VideoRecordEvent.Status -> level.value = (e.recordingStats.audioStats.audioAmplitude.toFloat() * 1.6f).coerceIn(0f, 1f)
                is VideoRecordEvent.Finalize -> closed(f, e.recordingStats.recordedDurationNanos / 1_000_000, f.length() > 0)
                else -> {}
            }
        } } catch (e: Exception) { android.util.Log.e("Parley", "round video", e); sound.give(); closeCamera(); return onFail() }
        ticker?.cancel()
        ticker = scope.launch {
            while (isActive) {
                val ms = before + System.currentTimeMillis() - since
                elapsedMs.value = ms.coerceAtMost(MAX_MS)
                if (pretending) level.value = 0.45f + 0.35f * kotlin.math.sin(ms / 130f)
                if (ms >= MAX_MS) { pause(); onFull(); break }
                app.parley.android.ui.theme.FastScreen.beat()
            }
        }
        pretendFile = f
    }

    private var pretendFile: File? = null

    private fun closed(f: File, ms: Long, ok: Boolean) {
        recording = null
        if (thrown) { f.delete(); settling = false; clear(); return }
        if (ok && ms > 120) File(dir, f.name + ".ms").writeText(ms.toString()) else f.delete()
        readBack()
        settling = false
    }

    override fun pause() {
        opening?.cancel()
        turning = false
        ticker?.cancel()
        sound.give()
        level.value = 0f
        if (pretending) {
            pretending = false
            val f = pretendFile ?: return
            pretendClip?.copyTo(f, true)
            closed(f, System.currentTimeMillis() - since, f.exists())
        } else recording?.let { settling = true; it.stop() }
        if (light && !front) camera?.cameraControl?.enableTorch(false)
        closeCamera()
    }

    /** The camera rests while nothing is recorded. */
    private fun closeCamera() {
        ready = false
        scope.launch { while (settling) delay(20); if (!going && opening?.isActive != true) { runCatching { provider?.unbindAll() }; camera = null } }
    }

    override fun cancel() {
        thrown = true
        turning = false
        opening?.cancel()
        ticker?.cancel()
        stopPlaying()
        sound.give()
        level.value = 0f
        pretending = false
        val r = recording
        if (r != null) { settling = true; r.stop() } else clear()
        closeCamera()
    }

    private fun clear() {
        dir.deleteRecursively()
        pieces = emptyList()
        elapsedMs.value = 0L
        light = false; both = false
    }

    /** What is outside the two ends goes, for good: gone on with. */
    override fun trim(from: Float, to: Float) {
        if (from <= 0.001f && to >= 0.999f) return
        stopPlaying()
        val kept = spans(pieces, from, to)
        for (p in pieces) if (kept.none { it.piece === p }) { p.file.delete(); File(dir, p.file.name + ".ms").delete() }
        for (k in kept) File(dir, k.piece.file.name + ".ms").writeText("${k.toMs - k.fromMs} ${k.piece.skip + k.fromMs}")
        readBack()
    }

    /** Where a moment of the whole is: the piece, and how far into it. */
    private class Span(val piece: Piece, val fromMs: Long, val toMs: Long)
    private fun spans(all: List<Piece>, from: Float, to: Float): List<Span> {
        val total = all.sumOf { it.ms }
        val a = (from * total).toLong(); val b = (to * total).toLong()
        var at = 0L
        return all.mapNotNull { p ->
            val s = maxOf(a, at) - at; val e = minOf(b, at + p.ms) - at
            at += p.ms
            if (e - s < 40) null else Span(p, s, e)
        }
    }

    /**
     * All of it as one square video, ready to go. The pieces leave this place first, so another can be recorded while this is made; a
     * phone that can't make it puts them back.
     */
    suspend fun finish(from: Float, to: Float): Videos.Prepared? {
        leaving = true
        pause()
        while (settling) delay(20)
        val total = before
        if ((to - from) * total < 700) { leaving = false; cancel(); return null }
        val out = File(context.cacheDir, "outgoing/note-${System.nanoTime()}").apply { mkdirs() }
        val moved = pieces.map { p -> Piece(File(out, p.file.name).also { p.file.copyTo(it, true) }, p.ms, p.skip) }
        val kept = dir.listFiles()?.map { it.name to it.readBytesOrNull() }.orEmpty()
        clear()
        leaving = false
        val made = render(context, spans(moved, from, to).map { Triple(it.piece.file, it.piece.skip + it.fromMs, it.piece.skip + it.toMs) }, (to - from) * total / 1000.0)
        out.deleteRecursively()
        if (made == null && pieces.isEmpty() && !going) { dir.mkdirs(); kept.forEach { (n, b) -> if (b != null) File(dir, n).writeBytes(b) }; restore() }
        return made
    }

    private fun File.readBytesOrNull() = runCatching { readBytes() }.getOrNull()

    // Looking back at it before it goes: the pieces one after another, over and over.
    var player by mutableStateOf<androidx.media3.exoplayer.ExoPlayer?>(null)
        private set
    var playing by mutableStateOf(false)
        private set
    var at by mutableFloatStateOf(0f)
        private set
    private var bounds = 0f to 1f
    private var looking: Job? = null

    fun bounds(from: Float, to: Float) { bounds = from to to; if (at < from || at > to) seek(from) }

    fun look() {
        if (pieces.isEmpty()) return
        val p = player ?: androidx.media3.exoplayer.ExoPlayer.Builder(context).build().also { x ->
            x.setMediaItems(pieces.map { MediaItem.Builder().setUri(Uri.fromFile(it.file)).setClippingConfiguration(MediaItem.ClippingConfiguration.Builder().setStartPositionMs(it.skip).setEndPositionMs(it.skip + it.ms).build()).build() })
            x.repeatMode = androidx.media3.common.Player.REPEAT_MODE_ALL
            x.prepare()
            player = x
        }
        if (playing) { p.pause(); playing = false; looking?.cancel(); return }
        p.play()
        playing = true
        looking?.cancel()
        looking = scope.launch {
            while (isActive && player === p) {
                at = ((pieces.take(p.currentMediaItemIndex).sumOf { it.ms } + p.currentPosition) / before.coerceAtLeast(1).toFloat()).coerceIn(0f, 1f)
                if (at >= bounds.second || at < bounds.first - 0.02f) seek(bounds.first)
                app.parley.android.ui.theme.FastScreen.beat()
            }
        }
    }

    fun seek(k: Float) {
        at = k
        val p = player ?: return
        var ms = (k * before).toLong()
        for ((i, x) in pieces.withIndex()) { if (ms < x.ms || i == pieces.lastIndex) { p.seekTo(i, ms.coerceIn(0, x.ms)); return }; ms -= x.ms }
    }

    fun stopPlaying() {
        looking?.cancel()
        playing = false
        at = 0f
        player?.release()
        player = null
    }

    /** `n` stills along it, for the strip it is cut on. */
    suspend fun stills(n: Int): List<Bitmap> = withContext(Dispatchers.IO) {
        val all = pieces
        val total = all.sumOf { it.ms }
        (0 until n).mapNotNull { i ->
            var ms = total * (2 * i + 1) / (2 * n)
            val p = all.firstOrNull { q -> if (ms < q.ms) true else { ms -= q.ms; false } } ?: return@mapNotNull null
            pretend ?: runCatching { MediaMetadataRetriever().using { r -> r.setDataSource(p.file.absolutePath); if (Build.VERSION.SDK_INT >= 27) r.getScaledFrameAtTime((p.skip + ms) * 1000, MediaMetadataRetriever.OPTION_CLOSEST_SYNC, 96, 96) else r.getFrameAtTime((p.skip + ms) * 1000) } }.getOrNull()
        }
    }

    companion object {
        const val MAX_MS = 60_000L
        const val SIDE = 480
        private const val BITRATE = 1_000_000
        private val all = HashMap<String, NoteTake>()
        fun of(context: Context, chatId: String) = all.getOrPut(Accounts.current(context) + chatId) { NoteTake(context.applicationContext, chatId) }

        /** What the camera sees and records in a test, where there is no camera. */
        var pretend: Bitmap? = null
        var pretendClip: File? = null

        /** Pieces of video joined into one square one. */
        @OptIn(UnstableApi::class)
        suspend fun render(context: Context, parts: List<Triple<File, Long, Long>>, seconds: Double): Videos.Prepared? {
            if (parts.isEmpty()) return null
            val out = File(File(context.cacheDir, "outgoing").apply { mkdirs() }, "note-${System.nanoTime()}.mp4")
            val made = if (pretend != null) { parts[0].first.copyTo(out, true); true } else withContext(Dispatchers.Main) {
                suspendCancellableCoroutine { cont ->
                    val square = Effects(listOf(), listOf(Presentation.createForWidthAndHeight(SIDE, SIDE, Presentation.LAYOUT_SCALE_TO_FIT_WITH_CROP)))
                    val items = parts.map { (f, a, b) ->
                        EditedMediaItem.Builder(MediaItem.Builder().setUri(Uri.fromFile(f)).setClippingConfiguration(MediaItem.ClippingConfiguration.Builder().setStartPositionMs(a).setEndPositionMs(b).build()).build()).setEffects(square).build()
                    }
                    val transformer = Transformer.Builder(context).setVideoMimeType(MimeTypes.VIDEO_H264).setAudioMimeType(MimeTypes.AUDIO_AAC)
                        .setEncoderFactory(DefaultEncoderFactory.Builder(context).setRequestedVideoEncoderSettings(VideoEncoderSettings.Builder().setBitrate(BITRATE).build()).build())
                        .addListener(object : Transformer.Listener {
                            override fun onCompleted(composition: Composition, exportResult: ExportResult) { if (cont.isActive) cont.resume(out.length() > 0) }
                            override fun onError(composition: Composition, exportResult: ExportResult, exportException: ExportException) { out.delete(); if (cont.isActive) cont.resume(false) }
                        }).build()
                    val sequence = EditedMediaItemSequence.withAudioAndVideoFrom(items)
                    transformer.start(Composition.Builder(sequence).build(), out.absolutePath)
                    cont.invokeOnCancellation { transformer.cancel() }
                }
            }
            if (!made) return null
            val still = pretend ?: withContext(Dispatchers.IO) { runCatching { MediaMetadataRetriever().using { r -> r.setDataSource(out.absolutePath); r.getFrameAtTime(0) } }.getOrNull() }
            val poster = still?.let { f -> withContext(Dispatchers.Default) { ByteArrayOutputStream().also { o -> @Suppress("DEPRECATION") f.compress(if (Build.VERSION.SDK_INT >= 30) Bitmap.CompressFormat.WEBP_LOSSY else Bitmap.CompressFormat.JPEG, 80, o) }.toByteArray() } }
            return Videos.Prepared(out, SIDE, SIDE, Math.round(seconds * 10) / 10.0, poster, still?.let { Photos.thumbOf(it) } ?: "")
        }
    }
}
