package app.parley.android.calls

import org.webrtc.MediaStreamTrack
import org.webrtc.PeerConnection
import org.webrtc.PeerConnectionFactory
import org.webrtc.Priority
import org.webrtc.RtpCapabilities

/**
 * A call's sound and picture set up as the website sets them up (call-media.ts tuned, ordered, and the senders' priority in
 * call-controller.ts). Each side's offer or answer tells the other how to send to it, so a call with the app sounds as good
 * as one between two browsers only when the app asks for the same:
 * - The voice: Opus at up to 48 kbps, full band (the whole range of a voice, not a phone line's narrow slice), with each
 *   packet carrying a little of the one before (forward error correction) and, where both ends can, a second copy of the
 *   last one alongside (RED), so a packet lost on a mobile network isn't heard as a gap. No silence suppression, which clips
 *   the starts of words.
 * - The voice goes first: when the network is short, the picture gives way before the sound does.
 * - The picture: H.264 High first (every phone encodes it in hardware), then VP9; starting at 1 Mbps rather than WebRTC's
 *   usual 300 kbps, so it is sharp from the first second, up to 2.5 Mbps.
 */
internal object CallTuning {
    private const val VOICE_BPS = 48_000
    private const val START_KBPS = 1000
    private const val MIN_KBPS = 150
    private const val MAX_KBPS = 2500

    private val voice = linkedMapOf("useinbandfec" to "1", "usedtx" to "0", "stereo" to "0", "sprop-stereo" to "0", "maxaveragebitrate" to "$VOICE_BPS", "maxplaybackrate" to "48000")
    private val picture = linkedMapOf("x-google-start-bitrate" to "$START_KBPS", "x-google-min-bitrate" to "$MIN_KBPS", "x-google-max-bitrate" to "$MAX_KBPS")

    /**
     * How a call may connect: with "Protect IP address in calls" on, only through the relay, so the other side sees its address and
     * not this phone's (call-controller.ts, hasRelay). With no relay to be had, any way there is, as on the website.
     */
    fun transport(servers: List<List<String>>, protect: Boolean): PeerConnection.IceTransportsType =
        if (protect && hasRelay(servers)) PeerConnection.IceTransportsType.RELAY else PeerConnection.IceTransportsType.ALL

    fun hasRelay(servers: List<List<String>>): Boolean = servers.any { urls -> urls.any { it.startsWith("turn:") || it.startsWith("turns:") } }

    fun transport(ice: List<PeerConnection.IceServer>): PeerConnection.IceTransportsType =
        transport(ice.map { it.urls }, app.parley.android.ParleyApp.instance.repo.settings.value.optBoolean("protectCallIp"))

    /** An offer or answer with those settings on its Opus and picture codecs (tuned). */
    fun tuned(sdp: String): String {
        val nl = if (sdp.contains("\r\n")) "\r\n" else "\n"
        val lines = sdp.split(nl)
        val rtpmap = Regex("^a=rtpmap:(\\d+) ([^/]+)/(\\d+)", RegexOption.IGNORE_CASE)
        val opus = HashSet<String>()
        val video = HashSet<String>()
        for (l in lines) rtpmap.find(l)?.let { m ->
            val name = m.groupValues[2].uppercase()
            if (name == "OPUS" && m.groupValues[3] == "48000") opus += m.groupValues[1]
            if (name in setOf("H264", "VP9", "VP8", "AV1") && m.groupValues[3] == "90000") video += m.groupValues[1]
        }
        fun set(params: String, want: Map<String, String>): String {
            val map = LinkedHashMap<String, String?>()
            for (p in params.split(";").map { it.trim() }.filter { it.isNotEmpty() }) {
                val i = p.indexOf('=')
                if (i < 0) map[p] = null else map[p.substring(0, i)] = p.substring(i + 1)
            }
            for ((k, v) in want) map[k] = v
            return map.entries.joinToString(";") { (k, v) -> if (v == null) k else "$k=$v" }
        }
        val fmtp = Regex("^a=fmtp:(\\d+) (.*)$", RegexOption.IGNORE_CASE)
        val had = HashSet<String>()
        val out = ArrayList<String>(lines.size + 8)
        for (l in lines) {
            val m = fmtp.find(l)
            if (m != null) {
                val pt = m.groupValues[1]
                had += pt
                out += when (pt) {
                    in opus -> "a=fmtp:$pt ${set(m.groupValues[2], voice)}"
                    in video -> "a=fmtp:$pt ${set(m.groupValues[2], picture)}"
                    else -> l
                }
            } else out += l
        }
        // A codec with no parameters of its own (VP8, often) gets a line for them, after its name.
        val done = ArrayList<String>(out.size + 8)
        for (l in out) {
            done += l
            val pt = rtpmap.find(l)?.groupValues?.get(1) ?: continue
            if (pt in had) continue
            if (pt in video) done += "a=fmtp:$pt ${set("", picture)}"
            if (pt in opus) done += "a=fmtp:$pt ${set("", voice)}"
        }
        return done.joinToString(nl)
    }

    /**
     * The codecs each direction uses, in order (ordered): the voice's redundant copy (RED) first, then Opus; the picture in
     * H.264 High, H.264's other profiles, VP9, AV1, VP8. Everything else (retransmission, error correction) is kept after.
     * Set before an offer is made or answered.
     */
    fun preferCodecs(f: PeerConnectionFactory, pc: PeerConnection) {
        for (t in runCatching { pc.transceivers }.getOrDefault(emptyList())) {
            if (t.isStopped) continue
            val kind = t.mediaType
            val caps = runCatching { f.getRtpReceiverCapabilities(kind).codecs }.getOrNull()?.takeIf { it.isNotEmpty() } ?: continue
            fun rank(c: RtpCapabilities.CodecCapability): Double {
                val mime = c.mimeType.lowercase()
                if (kind == MediaStreamTrack.MediaType.MEDIA_TYPE_AUDIO) return if (mime == "audio/red") 0.0 else if (mime == "audio/opus") 1.0 else 9.0
                if (mime == "video/h264") {
                    val profile = c.parameters["profile-level-id"]?.take(2)?.lowercase()
                    val packetized = c.parameters["packetization-mode"] == "1"
                    return (if (profile == "64") 0.0 else if (profile == "4d") 1.0 else 2.0) + (if (packetized) 0.0 else 0.5)
                }
                return when (mime) { "video/vp9" -> 3.0; "video/av1" -> 4.0; "video/vp8" -> 5.0; else -> 9.0 }
            }
            val list = caps.withIndex().sortedWith(compareBy({ rank(it.value) }, { it.index })).map { it.value }
            runCatching { t.setCodecPreferences(list) }
        }
    }

    /** The voice before the picture when the network is short (networkPriority, as the website's senders). */
    fun voiceFirst(pc: PeerConnection) {
        for (s in runCatching { pc.senders }.getOrDefault(emptyList())) {
            val kind = s.track()?.kind() ?: continue
            runCatching {
                val p = s.parameters
                if (p.encodings.isEmpty()) return@runCatching
                val want = if (kind == MediaStreamTrack.AUDIO_TRACK_KIND) Priority.HIGH else Priority.MEDIUM
                // Use less data for calls (Your data): the website's smaller rates (call-controller.ts capBitrate).
                val less = app.parley.android.ParleyApp.instance.repo.settings.value.optBoolean("lessDataCalls")
                val most = if (!less) null else if (kind == MediaStreamTrack.AUDIO_TRACK_KIND) 32_000 else 300_000
                if (p.encodings.all { it.networkPriority == want && it.maxBitrateBps == most }) return@runCatching
                for (e in p.encodings) { e.networkPriority = want; e.maxBitrateBps = most }
                s.setParameters(p)
            }
        }
    }
}
