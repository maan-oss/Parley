package app.parley.android

import app.parley.android.calls.CallTuning
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class CallTuningTest {
    // The shape of an offer the app's WebRTC makes: Opus with its usual parameters, RED, VP8 with none, H.264 with some.
    private val offer = listOf(
        "v=0", "o=- 4611 2 IN IP4 127.0.0.1", "s=-", "t=0 0",
        "m=audio 9 UDP/TLS/RTP/SAVPF 63 111 9", "a=rtpmap:63 red/48000/2", "a=fmtp:63 111/111",
        "a=rtpmap:111 opus/48000/2", "a=rtcp-fb:111 transport-cc", "a=fmtp:111 minptime=10;useinbandfec=1", "a=rtpmap:9 G722/8000",
        "m=video 9 UDP/TLS/RTP/SAVPF 96 102", "a=rtpmap:96 VP8/90000", "a=rtcp-fb:96 nack",
        "a=rtpmap:102 H264/90000", "a=fmtp:102 level-asymmetry-allowed=1;packetization-mode=1;profile-level-id=640c1f", "",
    ).joinToString("\r\n")

    @Test
    fun voiceAndPictureAsTheWebsite() {
        val out = CallTuning.tuned(offer)
        val lines = out.split("\r\n")
        assertTrue("CRLF kept", !out.replace("\r\n", "").contains("\n"))
        assertEquals("a=fmtp:111 minptime=10;useinbandfec=1;usedtx=0;stereo=0;sprop-stereo=0;maxaveragebitrate=48000;maxplaybackrate=48000", lines.first { it.startsWith("a=fmtp:111") })
        assertEquals("a=fmtp:63 111/111", lines.first { it.startsWith("a=fmtp:63") })
        assertEquals("a=fmtp:96 x-google-start-bitrate=1000;x-google-min-bitrate=150;x-google-max-bitrate=2500", lines[lines.indexOf("a=rtpmap:96 VP8/90000") + 1])
        assertTrue(lines.first { it.startsWith("a=fmtp:102") }.endsWith("profile-level-id=640c1f;x-google-start-bitrate=1000;x-google-min-bitrate=150;x-google-max-bitrate=2500"))
        assertEquals("G.722 untouched", 0, lines.count { it.startsWith("a=fmtp:9 ") })
        assertEquals("only one line added", offer.split("\r\n").size + 1, lines.size)
        assertEquals("tuning twice changes nothing", out, CallTuning.tuned(out))
    }

    @Test
    fun protectedCallsGoOnlyThroughTheRelay() {
        val all = org.webrtc.PeerConnection.IceTransportsType.ALL
        val relay = org.webrtc.PeerConnection.IceTransportsType.RELAY
        val servers = listOf(listOf("stun:relay.example:3478"), listOf("turn:relay.example:3478?transport=udp", "turns:relay.example:5349"))
        assertEquals("protected", relay, CallTuning.transport(servers, protect = true))
        assertEquals("not asked for", all, CallTuning.transport(servers, protect = false))
        assertEquals("no relay to be had", all, CallTuning.transport(listOf(listOf("stun:relay.example:3478")), protect = true))
    }
}
