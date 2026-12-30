package app.parley.android.ui.chats

import android.media.MediaCodec
import android.media.MediaCodecInfo
import android.media.MediaExtractor
import android.media.MediaFormat
import android.media.MediaMuxer
import app.parley.android.ParleyApp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File
import java.nio.ByteOrder

/** A song of an invite's maker's own (invite-studio.tsx SongCutter): the stretch they chose, cut on the phone, as it goes up sealed with the plan. */
internal object InviteSong {
    /** What a plan takes for one picture, and so for a song (lib/plan-rules.ts PLAN_PHOTO_BYTES, less its sealing). */
    private const val MOST = 3_900_000L

    /** A song already on a plan, opened into a file of its own to play from; kept while the app is up. */
    suspend fun fetch(id: String, key: String, photoId: String): File? = withContext(Dispatchers.IO) {
        val f = File(ParleyApp.instance.cacheDir, "audio/invite-$photoId")
        if (f.length() > 0) return@withContext f
        val bytes = runCatching { ParleyApp.instance.repo.engine.planPhoto(id, key, photoId, false) }.getOrNull()?.takeIf { it.isNotEmpty() } ?: return@withContext null
        f.parentFile?.mkdirs(); f.writeBytes(bytes); f
    }

    /** The stretch as a small file: any song the phone can play made into AAC, an AAC one copied where it can't be, the whole of a small one at worst. */
    suspend fun cut(src: File, start: Double, seconds: Double): File? = withContext(Dispatchers.IO) {
        val out = File(ParleyApp.instance.cacheDir, "audio/invite-new-${System.currentTimeMillis()}.m4a").apply { parentFile?.mkdirs() }
        val made = runCatching { if (transcode(src, start, seconds, out)) out else null }.getOrNull()
            ?: runCatching { app.parley.android.ui.updates.cutAac(ParleyApp.instance, src, start, seconds) }.getOrNull()
            ?: src
        made.takeIf { it.length() in 32..MOST }
    }

    private fun transcode(src: File, start: Double, seconds: Double, out: File): Boolean {
        val ex = MediaExtractor()
        var dec: MediaCodec? = null
        var enc: MediaCodec? = null
        var mux: MediaMuxer? = null
        try {
            ex.setDataSource(src.absolutePath)
            val track = (0 until ex.trackCount).firstOrNull { ex.getTrackFormat(it).getString(MediaFormat.KEY_MIME)?.startsWith("audio/") == true } ?: return false
            val format = ex.getTrackFormat(track)
            ex.selectTrack(track)
            val from = (start * 1e6).toLong()
            val to = from + (seconds * 1e6).toLong()
            ex.seekTo(from, MediaExtractor.SEEK_TO_PREVIOUS_SYNC)
            val d = MediaCodec.createDecoderByType(format.getString(MediaFormat.KEY_MIME)!!).also { dec = it }
            d.configure(format, null, null, 0); d.start()
            var rate = format.getInteger(MediaFormat.KEY_SAMPLE_RATE)
            var channels = format.getInteger(MediaFormat.KEY_CHANNEL_COUNT)
            val m = MediaMuxer(out.absolutePath, MediaMuxer.OutputFormat.MUXER_OUTPUT_MPEG_4).also { mux = it }
            var line = -1
            val info = MediaCodec.BufferInfo()
            var fed = false; var read = false; var done = false
            var sent = 0L // frames given to the encoder
            // What has been decoded and not yet taken by the encoder.
            var spare: ShortArray? = null; var at = 0
            var tries = 0
            while (!done && tries < 200_000) {
                tries++
                if (!fed) {
                    val i = d.dequeueInputBuffer(2_000)
                    if (i >= 0) {
                        val n = ex.readSampleData(d.getInputBuffer(i)!!, 0)
                        if (n < 0 || ex.sampleTime > to) { d.queueInputBuffer(i, 0, 0, 0, MediaCodec.BUFFER_FLAG_END_OF_STREAM); fed = true }
                        else { d.queueInputBuffer(i, 0, n, ex.sampleTime, 0); ex.advance() }
                    }
                }
                if (spare == null && !read) {
                    val o = d.dequeueOutputBuffer(info, 2_000)
                    if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) { rate = d.outputFormat.getInteger(MediaFormat.KEY_SAMPLE_RATE); channels = d.outputFormat.getInteger(MediaFormat.KEY_CHANNEL_COUNT) }
                    else if (o >= 0) {
                        val b = d.getOutputBuffer(o)!!.order(ByteOrder.LITTLE_ENDIAN).asShortBuffer()
                        val frames = b.remaining() / channels
                        // Only what is inside the stretch.
                        val skip = ((from - info.presentationTimeUs) * rate / 1_000_000).coerceIn(0, frames.toLong()).toInt()
                        val keep = ((to - info.presentationTimeUs) * rate / 1_000_000).coerceIn(0, frames.toLong()).toInt()
                        if (keep > skip) { val a = ShortArray((keep - skip) * channels); b.position(skip * channels); b.get(a); spare = a; at = 0 }
                        d.releaseOutputBuffer(o, false)
                        if (info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) read = true
                    }
                }
                val e = enc ?: if (spare == null) { if (read) return false; continue } else MediaCodec.createEncoderByType("audio/mp4a-latm").also {
                    val f = MediaFormat.createAudioFormat("audio/mp4a-latm", rate, channels.coerceAtMost(2))
                    f.setInteger(MediaFormat.KEY_AAC_PROFILE, MediaCodecInfo.CodecProfileLevel.AACObjectLC)
                    f.setInteger(MediaFormat.KEY_BIT_RATE, 128_000)
                    it.configure(f, null, null, MediaCodec.CONFIGURE_FLAG_ENCODE); it.start(); enc = it
                }
                if (spare != null || read) {
                    val i = e.dequeueInputBuffer(2_000)
                    if (i >= 0) {
                        val a = spare
                        val time = sent * 1_000_000 / rate
                        if (a == null) { e.queueInputBuffer(i, 0, 0, time, MediaCodec.BUFFER_FLAG_END_OF_STREAM); read = false; spare = null; fed = true; drain(e, m, info, line) { line = it }.also { done = true } }
                        else {
                            val room = e.getInputBuffer(i)!!.order(ByteOrder.LITTLE_ENDIAN).asShortBuffer()
                            val wide = channels.coerceAtMost(2)
                            val n = minOf(room.remaining() / wide, (a.size - at) / channels)
                            for (k in 0 until n) for (c in 0 until wide) room.put(a[at + k * channels + c])
                            at += n * channels; sent += n
                            e.queueInputBuffer(i, 0, n * wide * 2, time, 0)
                            if (at >= a.size) spare = null
                        }
                    }
                    if (!done) line = take(e, m, info, line, 0)
                }
            }
            return done && line >= 0
        } finally {
            runCatching { dec?.stop() }; runCatching { dec?.release() }
            runCatching { enc?.stop() }; runCatching { enc?.release() }
            runCatching { mux?.stop() }; runCatching { mux?.release() }
            ex.release()
        }
    }
    /** Everything the encoder has ready, into the file; the track it is in. */
    private fun take(e: MediaCodec, m: MediaMuxer, info: MediaCodec.BufferInfo, line: Int, wait: Long): Int {
        var l = line
        while (true) {
            val o = e.dequeueOutputBuffer(info, wait)
            if (o == MediaCodec.INFO_OUTPUT_FORMAT_CHANGED) { l = m.addTrack(e.outputFormat); m.start() }
            else if (o >= 0) {
                if (info.size > 0 && info.flags and MediaCodec.BUFFER_FLAG_CODEC_CONFIG == 0 && l >= 0) m.writeSampleData(l, e.getOutputBuffer(o)!!, info)
                val end = info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0
                e.releaseOutputBuffer(o, false)
                if (end) { info.flags = MediaCodec.BUFFER_FLAG_END_OF_STREAM; return l }
            } else return l
        }
    }
    private fun drain(e: MediaCodec, m: MediaMuxer, info: MediaCodec.BufferInfo, line: Int, at: (Int) -> Unit) {
        var l = line
        repeat(400) { info.flags = 0; l = take(e, m, info, l, 10_000); at(l); if (info.flags and MediaCodec.BUFFER_FLAG_END_OF_STREAM != 0) return }
    }
}
