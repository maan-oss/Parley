package app.parley.android.data

import android.content.Context
import android.graphics.Bitmap
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Build
import androidx.annotation.OptIn
import androidx.media3.common.MediaItem
import androidx.media3.common.MimeTypes
import androidx.media3.common.util.UnstableApi
import androidx.media3.effect.Presentation
import androidx.media3.transformer.Composition
import androidx.media3.transformer.DefaultEncoderFactory
import androidx.media3.transformer.EditedMediaItem
import androidx.media3.transformer.Effects
import androidx.media3.transformer.ExportException
import androidx.media3.transformer.ExportResult
import androidx.media3.transformer.Transformer
import androidx.media3.transformer.VideoEncoderSettings
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withContext
import java.io.ByteArrayOutputStream
import java.io.File
import kotlin.coroutines.resume

/**
 * A video from the phone made ready to send: its still frame and details, and the clip itself made smaller when it is larger
 * than a chat needs (720p H.264 at about 2.5 Mbit/s, as WhatsApp sends by default), on the phone's own hardware encoder.
 */
object Videos {
    class Info(val width: Int, val height: Int, val durationS: Double, val bitrate: Int, val poster: Bitmap?)
    class Prepared(val file: File, val width: Int, val height: Int, val durationS: Double, val poster: ByteArray?, val thumb: String)

    private const val SHORT_SIDE = 720
    private const val BITRATE = 2_500_000

    /** Size, length and a still frame, read without decoding the clip. Width and height as it is shown (rotation applied). */
    fun info(context: Context, uri: Uri): Info? = try {
        MediaMetadataRetriever().using { r ->
            r.setDataSource(context, uri)
            val w = r.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_WIDTH)?.toIntOrNull() ?: 0
            val h = r.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_HEIGHT)?.toIntOrNull() ?: 0
            val rot = r.extractMetadata(MediaMetadataRetriever.METADATA_KEY_VIDEO_ROTATION)?.toIntOrNull() ?: 0
            val ms = r.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)?.toLongOrNull() ?: 0L
            val bitrate = r.extractMetadata(MediaMetadataRetriever.METADATA_KEY_BITRATE)?.toIntOrNull() ?: 0
            val (dw, dh) = if (rot == 90 || rot == 270) h to w else w to h
            val frame = if (Build.VERSION.SDK_INT >= 27) r.getScaledFrameAtTime(0, MediaMetadataRetriever.OPTION_CLOSEST_SYNC, 1280, 1280) else r.getFrameAtTime(0, MediaMetadataRetriever.OPTION_CLOSEST_SYNC)
            Info(dw, dh, ms / 1000.0, bitrate, frame)
        }
    } catch (e: Exception) {
        null
    }

    /** H.264 in an MP4, which every phone and browser plays. A small clip in anything else (HEVC, which many phones record in) is made again too. */
    private fun playsAnywhere(context: Context, uri: Uri): Boolean {
        val x = android.media.MediaExtractor()
        return try {
            x.setDataSource(context, uri, null)
            val picture = (0 until x.trackCount).mapNotNull { x.getTrackFormat(it).getString(android.media.MediaFormat.KEY_MIME) }.firstOrNull { it.startsWith("video/") }
            val kind = context.contentResolver.getType(uri)
            picture == "video/avc" && (kind == null || kind == "video/mp4")
        } catch (e: Exception) { true } finally { x.release() }
    }

    /** The clip ready to send, in this app's cache: made smaller when it needs to be, else copied as it is. */
    /** For a video update: at most a minute, kept under 16 MB (about 1.6 Mbit/s). */
    const val STATUS_BITRATE = 1_600_000

    suspend fun prepare(context: Context, uri: Uri, bitrate: Int = BITRATE): Prepared? {
        val info = withContext(Dispatchers.IO) { info(context, uri) } ?: return null
        val dir = File(context.cacheDir, "outgoing").apply { mkdirs() }
        val out = File(dir, "clip-${System.nanoTime()}.mp4")
        val short = minOf(info.width, info.height)
        val needs = short > SHORT_SIDE || info.bitrate > bitrate * 3 / 2 || withContext(Dispatchers.IO) { !playsAnywhere(context, uri) }
        val made = needs && short > 0 && compress(context, uri, info, out, bitrate)
        if (!made) {
            val copied = withContext(Dispatchers.IO) {
                try {
                    context.contentResolver.openInputStream(uri)?.use { input -> out.outputStream().use { input.copyTo(it, 1 shl 16) } } != null
                } catch (e: Exception) {
                    false
                }
            }
            if (!copied) return null
        }
        val (w, h) = if (made) scaled(info) else info.width to info.height
        val poster = info.poster?.let { frame ->
            withContext(Dispatchers.Default) {
                val bytes = ByteArrayOutputStream()
                @Suppress("DEPRECATION")
                frame.compress(if (Build.VERSION.SDK_INT >= 30) Bitmap.CompressFormat.WEBP_LOSSY else Bitmap.CompressFormat.JPEG, 82, bytes)
                bytes.toByteArray()
            }
        }
        val thumb = info.poster?.let { Photos.thumbOf(it) } ?: ""
        return Prepared(out, w, h, info.durationS, poster, thumb)
    }

    /**
     * status-video-editor.tsx's edit (lib/media/video-plan.ts VideoEdit): the stretch kept (seconds), a turn clockwise and a
     * mirror as the editor shows them, a crop in the turned picture's own pixels, and the sound left out.
     */
    class Edit(val start: Double, val end: Double, val rotate: Int, val flip: Boolean, val crop: android.graphics.RectF?, val mute: Boolean)

    /** The target a clip is made at (video-plan.ts VIDEO_TARGETS): its longer side, and the bitrate for a full-size picture. */
    fun targetSize(w: Int, h: Int, hd: Boolean): Pair<Int, Int> {
        val side = if (hd) 1920 else 1280
        val k = minOf(1.0, side.toDouble() / maxOf(w, h).coerceAtLeast(1))
        val even = { v: Int -> maxOf(2, (Math.round(v * k / 2) * 2).toInt()) }
        return even(w) to even(h)
    }

    fun bitrateFor(w: Int, h: Int, hd: Boolean): Int {
        val side = if (hd) 1920 else 1280
        val bps = if (hd) 4_500_000 else 1_200_000
        val full = side.toDouble() * Math.round(side * 9.0 / 16)
        return (bps * (w.toDouble() * h / full).coerceIn(0.35, 1.0)).toInt()
    }

    /** About how many bytes a second of the edited clip takes (video-plan.ts editedBytes, for one second). */
    fun bytesPerSecond(w: Int, h: Int, hd: Boolean): Double {
        val (tw, th) = targetSize(w, h, hd)
        return (bitrateFor(tw, th, hd) + if (hd) 96_000 else 64_000) / 8.0 * 1.04
    }

    /** The clip as edited: cut to its stretch, turned, mirrored, cropped, quieted, and made at its target size. */
    @OptIn(UnstableApi::class)
    suspend fun prepareEdited(context: Context, uri: Uri, edit: Edit, hd: Boolean, gif: Boolean = false): Prepared? {
        val info = withContext(Dispatchers.IO) { info(context, uri) } ?: return null
        val sideways = edit.rotate % 180 != 0
        val rw = if (sideways) info.height else info.width
        val rh = if (sideways) info.width else info.height
        val crop = edit.crop
        val cw = (crop?.width()?.toInt() ?: rw).coerceAtLeast(2)
        val ch = (crop?.height()?.toInt() ?: rh).coerceAtLeast(2)
        // A GIF (lib/media/gif-clip.ts): 480 on its longer side, silent.
        val (w, h) = if (gif) { val k = minOf(1.0, 480.0 / maxOf(cw, ch)); val even = { v: Int -> maxOf(2, (Math.round(v * k / 2) * 2).toInt()) }; even(cw) to even(ch) } else targetSize(cw, ch, hd)
        val rate = if (gif) 900_000 else bitrateFor(w, h, hd)
        val dir = File(context.cacheDir, "outgoing").apply { mkdirs() }
        val out = File(dir, "clip-${System.nanoTime()}.mp4")
        val effects = ArrayList<androidx.media3.common.Effect>()
        if (edit.rotate != 0) effects.add(androidx.media3.effect.ScaleAndRotateTransformation.Builder().setRotationDegrees(-edit.rotate.toFloat()).build())
        if (edit.flip) effects.add(androidx.media3.effect.ScaleAndRotateTransformation.Builder().setScale(-1f, 1f).build())
        if (crop != null) {
            val l = -1f + 2f * crop.left / rw; val r = -1f + 2f * crop.right / rw
            val t = 1f - 2f * crop.top / rh; val b = 1f - 2f * crop.bottom / rh
            effects.add(androidx.media3.effect.Crop(l.coerceIn(-1f, 1f), r.coerceIn(-1f, 1f), b.coerceIn(-1f, 1f), t.coerceIn(-1f, 1f)))
        }
        effects.add(Presentation.createForWidthAndHeight(w, h, Presentation.LAYOUT_SCALE_TO_FIT))
        val made = withContext(Dispatchers.Main) {
            suspendCancellableCoroutine { cont ->
                val transformer = Transformer.Builder(context)
                    .setVideoMimeType(MimeTypes.VIDEO_H264)
                    .setAudioMimeType(MimeTypes.AUDIO_AAC)
                    .setEncoderFactory(DefaultEncoderFactory.Builder(context).setRequestedVideoEncoderSettings(VideoEncoderSettings.Builder().setBitrate(rate).build()).build())
                    .addListener(object : Transformer.Listener {
                        override fun onCompleted(composition: Composition, exportResult: ExportResult) {
                            if (cont.isActive) cont.resume(out.length() > 0)
                        }

                        override fun onError(composition: Composition, exportResult: ExportResult, exportException: ExportException) {
                            out.delete()
                            if (cont.isActive) cont.resume(false)
                        }
                    })
                    .build()
                val item = MediaItem.Builder().setUri(uri)
                    .setClippingConfiguration(MediaItem.ClippingConfiguration.Builder().setStartPositionMs((edit.start * 1000).toLong()).setEndPositionMs((edit.end * 1000).toLong()).build())
                    .build()
                val edited = EditedMediaItem.Builder(item).setRemoveAudio(edit.mute || gif).setEffects(Effects(listOf(), effects)).build()
                transformer.start(edited, out.absolutePath)
                cont.invokeOnCancellation { transformer.cancel() }
            }
        }
        if (!made) return null
        // The still frame: the first of the stretch, turned, mirrored and cropped as the clip is.
        val still = withContext(Dispatchers.IO) {
            runCatching {
                MediaMetadataRetriever().using { r ->
                    r.setDataSource(context, uri)
                    val us = (edit.start * 1_000_000).toLong()
                    if (Build.VERSION.SDK_INT >= 27) r.getScaledFrameAtTime(us, MediaMetadataRetriever.OPTION_CLOSEST_SYNC, info.width.coerceAtLeast(1), info.height.coerceAtLeast(1)) else r.getFrameAtTime(us)
                }
            }.getOrNull()
        }?.let { f ->
            val m = android.graphics.Matrix()
            m.postRotate(edit.rotate.toFloat())
            if (edit.flip) m.postScale(-1f, 1f)
            val turned = Bitmap.createBitmap(f, 0, 0, f.width, f.height, m, true)
            val k = turned.width.toFloat() / rw.coerceAtLeast(1)
            if (crop == null) turned else Bitmap.createBitmap(turned, (crop.left * k).toInt().coerceIn(0, turned.width - 1), (crop.top * k).toInt().coerceIn(0, turned.height - 1),
                (crop.width() * k).toInt().coerceIn(1, turned.width - (crop.left * k).toInt().coerceIn(0, turned.width - 1)), (crop.height() * k).toInt().coerceIn(1, turned.height - (crop.top * k).toInt().coerceIn(0, turned.height - 1)))
        }
        val poster = still?.let { frame ->
            withContext(Dispatchers.Default) {
                val bytes = ByteArrayOutputStream()
                @Suppress("DEPRECATION")
                frame.compress(if (Build.VERSION.SDK_INT >= 30) Bitmap.CompressFormat.WEBP_LOSSY else Bitmap.CompressFormat.JPEG, 82, bytes)
                bytes.toByteArray()
            }
        }
        return Prepared(out, w, h, Math.round((edit.end - edit.start) * 10) / 10.0, poster, still?.let { Photos.thumbOf(it) } ?: "")
    }

    private fun scaled(info: Info): Pair<Int, Int> {
        val short = minOf(info.width, info.height)
        if (short <= SHORT_SIDE) return info.width to info.height
        val f = SHORT_SIDE.toDouble() / short
        val even = { v: Double -> (Math.round(v / 2) * 2).toInt() }
        return even(info.width * f) to even(info.height * f)
    }

    @OptIn(UnstableApi::class)
    private suspend fun compress(context: Context, uri: Uri, info: Info, out: File, bitrate: Int): Boolean = withContext(Dispatchers.Main) {
        val (w, h) = scaled(info)
        suspendCancellableCoroutine { cont ->
            val transformer = Transformer.Builder(context)
                .setVideoMimeType(MimeTypes.VIDEO_H264)
                .setAudioMimeType(MimeTypes.AUDIO_AAC)
                .setEncoderFactory(DefaultEncoderFactory.Builder(context).setRequestedVideoEncoderSettings(VideoEncoderSettings.Builder().setBitrate(bitrate).build()).build())
                .addListener(object : Transformer.Listener {
                    override fun onCompleted(composition: Composition, exportResult: ExportResult) {
                        if (cont.isActive) cont.resume(out.length() > 0)
                    }

                    override fun onError(composition: Composition, exportResult: ExportResult, exportException: ExportException) {
                        out.delete()
                        if (cont.isActive) cont.resume(false)
                    }
                })
                .build()
            val edited = EditedMediaItem.Builder(MediaItem.fromUri(uri))
                .setEffects(Effects(listOf(), listOf(Presentation.createForWidthAndHeight(w, h, Presentation.LAYOUT_SCALE_TO_FIT))))
                .build()
            transformer.start(edited, out.absolutePath)
            cont.invokeOnCancellation { transformer.cancel() }
        }
    }
}

/**
 * A retriever used and then let go. MediaMetadataRetriever only became AutoCloseable on Android 10, so Kotlin's use {} on it
 * throws on Android 8 and 9; this releases it the old way on every version.
 */
inline fun <T> android.media.MediaMetadataRetriever.using(block: (android.media.MediaMetadataRetriever) -> T): T =
    try { block(this) } finally { runCatching { release() } }
