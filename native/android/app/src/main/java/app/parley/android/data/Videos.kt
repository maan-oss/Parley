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
        MediaMetadataRetriever().use { r ->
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

    /** The clip ready to send, in this app's cache: made smaller when it needs to be, else copied as it is. */
    /** For a video update: at most a minute, kept under 16 MB (about 1.6 Mbit/s). */
    const val STATUS_BITRATE = 1_600_000

    suspend fun prepare(context: Context, uri: Uri, bitrate: Int = BITRATE): Prepared? {
        val info = withContext(Dispatchers.IO) { info(context, uri) } ?: return null
        val dir = File(context.cacheDir, "outgoing").apply { mkdirs() }
        val out = File(dir, "clip-${System.nanoTime()}.mp4")
        val short = minOf(info.width, info.height)
        val needs = short > SHORT_SIDE || info.bitrate > bitrate * 3 / 2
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
