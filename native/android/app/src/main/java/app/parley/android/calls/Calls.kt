package app.parley.android.calls

import android.content.Context
import android.media.AudioManager
import android.media.ToneGenerator
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import app.parley.android.ParleyApp
import app.parley.android.data.code
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.Job
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlinx.coroutines.withTimeoutOrNull
import org.json.JSONArray
import org.json.JSONObject
import org.webrtc.AudioTrack
import org.webrtc.Camera2Enumerator
import org.webrtc.CameraVideoCapturer
import org.webrtc.DataChannel
import org.webrtc.DefaultVideoDecoderFactory
import org.webrtc.DefaultVideoEncoderFactory
import org.webrtc.EglBase
import org.webrtc.IceCandidate
import org.webrtc.MediaConstraints
import org.webrtc.MediaStream
import org.webrtc.MediaStreamTrack
import org.webrtc.PeerConnection
import org.webrtc.PeerConnectionFactory
import org.webrtc.RtpReceiver
import org.webrtc.RtpTransceiver
import org.webrtc.SdpObserver
import org.webrtc.SessionDescription
import org.webrtc.SurfaceTextureHelper
import org.webrtc.VideoSource
import org.webrtc.VideoTrack
import org.webrtc.audio.JavaAudioDeviceModule
import kotlin.coroutines.resume

/**
 * One-to-one calls, as the website makes them (components/parley/call-controller.ts): the media goes straight between the two
 * devices over WebRTC (encrypted by WebRTC itself), and everything that sets it up (the offer, the answer, the addresses)
 * goes sealed through the engine, so the server relays what it can't read. The side that called offers, with an audio and
 * then a video transceiver, as the website does, so either side can turn its camera on later.
 */
object Calls {
    enum class Phase { Incoming, Outgoing, Connecting, Live, Ended }

    data class View(
        val callId: String,
        val otherId: String,
        val name: String,
        val hue: Int,
        val photo: String,
        val video: Boolean,
        val incoming: Boolean,
        val phase: Phase,
        val since: Long = 0L,
        val muted: Boolean = false,
        val speaker: Boolean = false,
        val cameraOn: Boolean = false,
        val remoteVideo: Boolean = false,
        val remoteMuted: Boolean = false,
        val note: String = "",
        /** Call filtering: the person called has this caller say why they're calling first ("screen"), and it has gone ("sent"). */
        val screening: String = "",
        /** Why the caller says they're calling: on the ring of a screened call, and for the caller once sent. */
        val reason: String = "",
    )

    // How long an answer waits for this side's first addresses before it goes.
    private val ANSWER_GATHER_MS = 300L

    private val _view = MutableStateFlow<View?>(null)
    // Which call this is: a new number when one starts, rings or ends. Work that waited (the server, the relay's addresses, WebRTC)
    // looks again before it goes on, as the call may be over by then, its connection closed and freed.
    @Volatile
    private var turn = 0
    val view: StateFlow<View?> = _view
    // Everything about the call runs one step at a time, in the order it came: signals, taps and WebRTC's callbacks never race.
    @OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default.limitedParallelism(1) + app.parley.android.data.steady)
    private val engine get() = ParleyApp.instance.repo.engine
    private val context: Context get() = ParleyApp.instance

    val egl: EglBase by lazy { EglBase.create() }
    private var factory: PeerConnectionFactory? = null
    private var pc: PeerConnection? = null
    private var audioTrack: AudioTrack? = null
    private var videoTrack: VideoTrack? = null
    private var videoSource: VideoSource? = null
    private var capturer: CameraVideoCapturer? = null
    private var textures: SurfaceTextureHelper? = null
    private val remoteVideoTrack = MutableStateFlow<VideoTrack?>(null)
    val remoteVideo: StateFlow<VideoTrack?> = remoteVideoTrack
    private val localVideoTrack = MutableStateFlow<VideoTrack?>(null)
    val localVideo: StateFlow<VideoTrack?> = localVideoTrack

    private var heldOffer: String? = null
    private val pendingIce = ArrayList<IceCandidate>()
    private var remoteSet = false
    private var offerer = false
    private var ringJob: Job? = null
    private var tones: ToneGenerator? = null

    /** A call taken from Android's call screen while Parley was closed: answered as soon as its ring reaches this app. */
    private var acceptOnRing: String? = null

    fun acceptWhenRung(callId: String) {
        val v = _view.value
        if (v != null && v.callId == callId && v.phase == Phase.Incoming) CallPermissions.ask(v.video) { ok -> if (ok) accept() else decline() }
        else acceptOnRing = callId
    }

    // ----- What the screens call -----

    /** Calls someone. The caller of this has the microphone (and for video, the camera) permission already. */
    fun start(otherId: String, video: Boolean) {
        if (_view.value?.phase.let { it != null && it != Phase.Ended } || GroupCalls.view.value.let { it != null && it.phase != GroupCalls.Phase.Ended }) return
        val mine = ++turn
        val p = ParleyApp.instance.repo.person(otherId)
        _view.value = View("", otherId, p?.name ?: "", p?.hue ?: 0, p?.photo ?: "", video, incoming = false, phase = Phase.Outgoing, cameraOn = video, speaker = video)
        scope.launch {
            val start = try { engine.placeCall(otherId, if (video) "video" else "voice") } catch (e: Exception) { null }
            // Hung up before the server had placed it: it must not go on ringing over there.
            if (turn != mine) {
                if (start != null && start.callId.isNotEmpty()) engine.hangUp(start.callId)
                return@launch
            }
            // They ask strangers why they're calling: nothing rings until this person has said (sayWhy).
            if (start != null && start.callId.isNotEmpty() && start.status == "screen") {
                update { it.copy(callId = start.callId, screening = "screen", note = app.parley.android.data.t("calls.screening.status")) }
                return@launch
            }
            ringOut(start?.callId.orEmpty(), start?.status.orEmpty(), mine)
        }
        // WebRTC and the relay's addresses get ready while the call is being placed (after it has gone out, on this one line
        // of work), so the offer follows the ring at once.
        warmUp()
    }

    /** A call just placed: it rings over there and the connection is offered, or it ends with why it doesn't ring. */
    private suspend fun ringOut(callId: String, status: String, mine: Int) {
        if (callId.isEmpty() || (status != "ringing" && status != "waiting")) {
            end(
                when (status) {
                    "busy" -> app.parley.android.data.t("calls.end.busy")
                    "unavailable" -> app.parley.android.data.t("calls.end.unavailable")
                    else -> app.parley.android.data.t("calls.native.cantCall")
                },
            )
            return
        }
        update { it.copy(callId = callId, note = if (status == "waiting") app.parley.android.data.t("calls.status.calling") else app.parley.android.data.t("calls.status.ringing")) }
        CallService.start(context)
        audio(true)
        ringback(true)
        offerer = true
        val peer = makePeer(callId, offering = true, mine) ?: return fail(mine, "calls.native.cantStart")
        val offer = peer.create(true, iceRestart = false) ?: return fail(mine, "calls.native.cantStart")
        if (turn != mine) return
        peer.setLocal(offer)
        if (turn != mine) return
        signal(callId, JSONObject().put("kind", "offer").put("sdp", offer.description))
        if (_view.value?.cameraOn == true) signal(callId, JSONObject().put("kind", "video").put("on", true).put("screen", false))
    }

    /** The caller of a screened call says why they're calling; then it rings, with the words on the ring. What went wrong, in words, or null. */
    suspend fun sayWhy(words: String): String? {
        val v = _view.value?.takeIf { it.phase == Phase.Outgoing && it.screening == "screen" } ?: return null
        val mine = turn
        val status = try { engine.screenReason(v.callId, words) } catch (e: uniffi.parley_core.EngineException) {
            val code = e.code()
            return app.parley.android.data.t(if (code.contains('.')) "errors.$code" else "errors.network")
        } catch (e: Exception) { return app.parley.android.data.t("errors.network") }
        scope.launch {
            if (turn != mine) return@launch
            update { it.copy(screening = "sent", reason = words) }
            ringOut(v.callId, status, mine)
        }
        return null
    }

    /** Takes a call that rings here. */
    fun accept() {
        val v = _view.value ?: return
        if (v.phase != Phase.Incoming) return
        val mine = turn
        stopRinging()
        update { it.copy(phase = Phase.Connecting, note = app.parley.android.data.t("calls.status.connecting")) }
        CallService.start(context)
        audio(true)
        scope.launch {
            val offer = withTimeoutOrNull(8_000) {
                while (heldOffer == null && turn == mine) delay(50)
                heldOffer
            } ?: return@launch fail(mine, "calls.native.cantConnect")
            if (turn != mine) return@launch
            offerer = false
            val peer = makePeer(v.callId, offering = false, mine) ?: return@launch fail(mine, "calls.native.cantStart")
            if (!peer.setRemote(SessionDescription(SessionDescription.Type.OFFER, offer))) return@launch fail(mine, "calls.native.cantConnect")
            if (turn != mine) return@launch
            afterRemote(peer)
            attachToTransceivers(peer)
            val answer = peer.create(false, iceRestart = false) ?: return@launch fail(mine, "calls.native.cantConnect")
            if (turn != mine) return@launch
            peer.setLocal(answer)
            // A moment for this side's first addresses to go inside the answer; the rest follow one at a time as they are found.
            // (Gathering never reports itself complete here, since it goes on for the whole call: waiting for that held every
            // answer back 1.2 seconds.)
            withTimeoutOrNull(ANSWER_GATHER_MS) { while (turn == mine && peer.localDescription?.description?.contains("a=candidate") != true) delay(20) }
            if (turn != mine) return@launch
            val sdp = peer.localDescription?.description ?: answer.description
            val payload = JSONObject().put("kind", "answer").put("sdp", sdp).put("of", originOf(offer))
            try {
                engine.answerCall(v.callId, true, payload.toString())
            } catch (e: Exception) {
                return@launch fail(mine, "calls.native.cantConnect")
            }
            if (turn != mine) return@launch
            if (v.video) signal(v.callId, JSONObject().put("kind", "video").put("on", true).put("screen", false))
        }
    }

    fun decline() {
        val v = _view.value ?: return
        stopRinging()
        scope.launch {
            end(app.parley.android.data.t("calls.end.declined"), quiet = true)
            try { engine.answerCall(v.callId, false, null) } catch (e: Exception) {}
        }
    }

    fun hangUp() {
        val v = _view.value ?: return
        if (v.callId.isNotEmpty()) engine.hangUp(v.callId)
        scope.launch { end(app.parley.android.data.t("calls.status.ended")) }
    }

    fun toggleMute() {
        val v = _view.value ?: return
        val muted = !v.muted
        update { it.copy(muted = muted) }
        scope.launch {
            audioTrack?.setEnabled(!muted)
            if (v.callId.isNotEmpty()) signal(v.callId, JSONObject().put("kind", "mic").put("muted", muted))
        }
    }

    fun toggleSpeaker() {
        val on = !(_view.value?.speaker ?: false)
        CallAudio.speaker(on)
        update { it.copy(speaker = on) }
    }

    fun toggleCamera() {
        val v = _view.value ?: return
        val on = !v.cameraOn
        // A voice call that turns into a video call leaves the ear for the loudspeaker, as on WhatsApp (not when a headset
        // has it).
        if (on && !v.speaker && CallAudio.out.value == CallAudio.Out.Earpiece) toggleSpeaker()
        scope.launch {
            if (on) startCamera() else stopCamera()
            update { it.copy(cameraOn = on) }
            // The call's notification says to Android that the camera is in use too, or it is cut off once Parley is out of sight.
            if (on && v.callId.isNotEmpty()) CallService.start(context)
            if (v.callId.isNotEmpty()) signal(v.callId, JSONObject().put("kind", "video").put("on", on).put("screen", false))
        }
    }

    fun switchCamera() {
        scope.launch { capturer?.switchCamera(null) }
    }

    /** Shows a call's screen without a call behind it (the screen tests draw it this way). */
    @androidx.annotation.VisibleForTesting
    fun preview(v: View?) {
        _view.value = v
    }

    /** Clears an ended call off the screen. */
    fun dismiss() {
        if (_view.value?.phase == Phase.Ended) _view.value = null
    }

    // ----- What the engine says -----

    fun onEvent(json: String) {
        scope.launch { handle(json) }
    }

    private suspend fun handle(json: String) {
        val e = try { JSONObject(json) } catch (x: Exception) { return }
        val callId = e.optString("callId")
        val v = _view.value
        when (e.optString("kind")) {
            "ring" -> {
                // Already in a call, a group's too: it isn't rung over (the caller hears it ring, then it shows here as missed).
                if (v != null && v.phase != Phase.Ended || GroupCalls.view.value.let { it != null && it.phase != GroupCalls.Phase.Ended && it.phase != GroupCalls.Phase.Incoming }) return
                val from = e.optJSONObject("from") ?: return
                turn++
                heldOffer = null
                pendingIce.clear()
                remoteSet = false
                _view.value = View(
                    callId, from.optString("id"), from.optString("name"), from.optInt("hue"), from.optString("photo"),
                    video = e.optString("media") == "video", incoming = true, phase = Phase.Incoming, cameraOn = e.optString("media") == "video",
                    speaker = e.optString("media") == "video", reason = e.optString("reason"), note = app.parley.android.data.t(if (e.optString("media") == "video") "calls.videoCall" else "calls.voiceCall"),
                )
                warmUp()
                if (acceptOnRing == callId) {
                    acceptOnRing = null
                    kotlinx.coroutines.withContext(Dispatchers.Main) { CallPermissions.ask(e.optString("media") == "video") { ok -> if (ok) accept() else decline() } }
                } else ring(true)
            }
            "accepted" -> if (v != null && v.callId == callId) {
                ringback(false)
                // Heard after the answer itself has connected it: it stays live.
                if (v.phase == Phase.Outgoing) update { it.copy(phase = Phase.Connecting, note = app.parley.android.data.t("calls.status.connecting")) }
            }
            "declined" -> if (v != null && v.callId == callId) end(app.parley.android.data.t("calls.end.declined"))
            "ended" -> if (v != null && v.callId == callId) {
                end(
                    when (e.optString("reason")) {
                        "missed", "timeout" -> if (v.incoming) app.parley.android.data.t("calls.native.missed") else app.parley.android.data.t("calls.end.noAnswer")
                        "busy" -> app.parley.android.data.t("calls.end.busy")
                        "unavailable" -> app.parley.android.data.t("calls.end.unavailable")
                        else -> app.parley.android.data.t("calls.status.ended")
                    },
                )
            }
            // Answered or taken over on another device of this person's: it stops ringing here, or this side leaves without a word.
            "live" -> if (v != null && v.callId == callId && v.phase != Phase.Ended && e.optString("on") == "elsewhere") {
                if (v.phase == Phase.Incoming) { end("", quiet = true); _view.value = null } else end(app.parley.android.data.t("calls.native.moved"), quiet = true)
            }
            // The other person went on with it on another of their devices, which offers a connection of its own.
            "handoff" -> if (v != null && v.callId == callId && (v.phase == Phase.Live || v.phase == Phase.Connecting)) scope.launch { takeHandoff(callId, turn) }
            // The other person added someone: the call goes on in a room for all of them, and this phone goes there too.
            "upgrade" -> if (v != null && v.callId == callId && v.phase != Phase.Ended) {
                val room = e.optString("linkId")
                val (muted, loud) = v.muted to v.speaker
                end("", quiet = true)
                _view.value = null
                GroupCalls.follow(room, v.cameraOn, muted, loud)
            }
            "signal" -> if (v != null && v.callId == callId) onSignal(callId, e.optJSONObject("payload") ?: return)
        }
    }

    private suspend fun takeHandoff(callId: String, mine: Int) {
        val old = pc
        pc = null
        offerer = false
        remoteSet = false
        heldOffer = null
        pendingIce.clear()
        remoteVideoTrack.value = null
        old?.close()
        old?.dispose()
        update { it.copy(note = app.parley.android.data.t("calls.status.reconnecting"), remoteVideo = false) }
        val offer = withTimeoutOrNull(30_000) {
            while (heldOffer == null && turn == mine) delay(50)
            heldOffer
        } ?: return fail(mine, "calls.native.cantConnect")
        if (turn != mine) return
        val peer = makePeer(callId, offering = false, mine) ?: return fail(mine, "calls.native.cantConnect")
        if (!peer.setRemote(SessionDescription(SessionDescription.Type.OFFER, offer))) return fail(mine, "calls.native.cantConnect")
        if (turn != mine) return
        afterRemote(peer)
        attachToTransceivers(peer)
        val answer = peer.create(false, iceRestart = false) ?: return fail(mine, "calls.native.cantConnect")
        if (turn != mine) return
        peer.setLocal(answer)
        signal(callId, JSONObject().put("kind", "answer").put("sdp", answer.description).put("of", originOf(offer)))
        val v = _view.value ?: return
        signal(callId, JSONObject().put("kind", "mic").put("muted", v.muted))
        signal(callId, JSONObject().put("kind", "video").put("on", v.cameraOn).put("screen", false))
    }

    private suspend fun onSignal(callId: String, p: JSONObject) {
        val peer = pc
        when (p.optString("kind")) {
            "offer" -> {
                val sdp = p.optString("sdp")
                if (peer == null) {
                    heldOffer = sdp
                    return
                }
                // A fresh route from the caller (an ICE restart), or the same offer again: answered once.
                if (peer.remoteDescription?.type == SessionDescription.Type.OFFER && originOf(peer.remoteDescription.description) == originOf(sdp)) return
                if (!peer.setRemote(SessionDescription(SessionDescription.Type.OFFER, sdp))) return
                if (pc !== peer) return
                afterRemote(peer)
                val answer = peer.create(false, iceRestart = false) ?: return
                if (pc !== peer) return
                peer.setLocal(answer)
                signal(callId, JSONObject().put("kind", "answer").put("sdp", answer.description).put("of", originOf(sdp)))
            }
            "answer" -> {
                if (peer == null || peer.signalingState() != PeerConnection.SignalingState.HAVE_LOCAL_OFFER) return
                val of = p.optString("of")
                if (of.isNotEmpty() && of != originOf(peer.localDescription?.description)) return
                if (peer.setRemote(SessionDescription(SessionDescription.Type.ANSWER, p.optString("sdp"))) && pc === peer) afterRemote(peer)
            }
            "ice" -> {
                val c = p.optJSONObject("candidate") ?: return
                val cand = IceCandidate(c.optString("sdpMid"), c.optInt("sdpMLineIndex"), c.optString("candidate"))
                if (peer != null && remoteSet) peer.addIceCandidate(cand) else pendingIce.add(cand)
            }
            "video" -> update { it.copy(remoteVideo = p.optBoolean("on")) }
            "mic" -> update { it.copy(remoteMuted = p.optBoolean("muted")) }
            "restart" -> if (offerer && peer != null) {
                val offer = peer.create(true, iceRestart = true) ?: return
                if (pc !== peer) return
                peer.setLocal(offer)
                signal(callId, JSONObject().put("kind", "offer").put("sdp", offer.description))
            }
        }
    }

    // ----- WebRTC -----

    internal fun factory(): PeerConnectionFactory {
        factory?.let { return it }
        // RED: each voice packet also carries the one before it, so one lost on a mobile network isn't heard (CallTuning).
        PeerConnectionFactory.initialize(PeerConnectionFactory.InitializationOptions.builder(context).setFieldTrials("WebRTC-Audio-Red-For-Opus/Enabled/").createInitializationOptions())
        val adm = JavaAudioDeviceModule.builder(context).setUseHardwareAcousticEchoCanceler(true).setUseHardwareNoiseSuppressor(true).createAudioDeviceModule()
        val f = PeerConnectionFactory.builder()
            .setAudioDeviceModule(adm)
            .setVideoEncoderFactory(DefaultVideoEncoderFactory(egl.eglBaseContext, true, true))
            .setVideoDecoderFactory(DefaultVideoDecoderFactory(egl.eglBaseContext))
            .createPeerConnectionFactory()
        factory = f
        return f
    }

    // The relay's addresses and credentials, kept for four hours (they last twelve), as the website keeps them (ICE_FRESH_MS).
    private var iceKept: List<PeerConnection.IceServer>? = null
    private var iceAt = 0L

    internal suspend fun freshIce(): List<PeerConnection.IceServer> {
        iceKept?.let { if (System.currentTimeMillis() - iceAt < 4 * 60 * 60_000L) return it }
        val ice = iceServers()
        // Only the real ones: what stands in for them when they couldn't be had would leave the next hours' calls without a relay.
        if (CallTuning.hasRelay(ice.map { it.urls })) {
            iceKept = ice
            iceAt = System.currentTimeMillis()
        }
        return ice
    }

    /** Starts WebRTC and fetches the relay's addresses ahead of need: while it rings, or while a call is being placed. */
    private fun warmUp() {
        scope.launch {
            try {
                factory()
                freshIce()
            } catch (e: Exception) {}
        }
    }

    private suspend fun makePeer(callId: String, offering: Boolean, mine: Int): PeerConnection? {
        val ice = freshIce()
        if (turn != mine) return null
        val config = PeerConnection.RTCConfiguration(ice).apply {
            sdpSemantics = PeerConnection.SdpSemantics.UNIFIED_PLAN
            iceTransportsType = CallTuning.transport(ice)
            continualGatheringPolicy = PeerConnection.ContinualGatheringPolicy.GATHER_CONTINUALLY
            bundlePolicy = PeerConnection.BundlePolicy.MAXBUNDLE
        }
        val f = factory()
        remoteSet = false
        val peer = f.createPeerConnection(config, object : PeerConnection.Observer {
            override fun onIceCandidate(c: IceCandidate) {
                scope.launch {
                    signal(callId, JSONObject().put("kind", "ice").put("candidate", JSONObject().put("candidate", c.sdp).put("sdpMid", c.sdpMid).put("sdpMLineIndex", c.sdpMLineIndex)))
                }
            }
            override fun onConnectionChange(state: PeerConnection.PeerConnectionState) {
                scope.launch { if (turn == mine) connection(callId, state) }
            }
            override fun onTrack(transceiver: RtpTransceiver) {
                val track = transceiver.receiver.track()
                if (track is VideoTrack) remoteVideoTrack.value = track
            }
            override fun onSignalingChange(s: PeerConnection.SignalingState) {}
            override fun onIceConnectionChange(s: PeerConnection.IceConnectionState) {}
            override fun onIceConnectionReceivingChange(b: Boolean) {}
            override fun onIceGatheringChange(s: PeerConnection.IceGatheringState) {}
            override fun onIceCandidatesRemoved(c: Array<out IceCandidate>) {}
            override fun onAddStream(s: MediaStream) {}
            override fun onRemoveStream(s: MediaStream) {}
            override fun onDataChannel(d: DataChannel) {}
            override fun onRenegotiationNeeded() {}
            override fun onAddTrack(r: RtpReceiver, s: Array<out MediaStream>) {}
        }) ?: return null
        pc = peer
        val source = f.createAudioSource(MediaConstraints())
        audioTrack = f.createAudioTrack("parley-mic", source).also { it.setEnabled(!(_view.value?.muted ?: false)) }
        if (_view.value?.cameraOn == true) startCamera()
        if (offering) {
            // Audio, then video, both ways, as the website offers: the camera can come on later without a new offer.
            peer.addTransceiver(MediaStreamTrack.MediaType.MEDIA_TYPE_AUDIO, RtpTransceiver.RtpTransceiverInit(RtpTransceiver.RtpTransceiverDirection.SEND_RECV)).sender.setTrack(audioTrack, false)
            peer.addTransceiver(MediaStreamTrack.MediaType.MEDIA_TYPE_VIDEO, RtpTransceiver.RtpTransceiverInit(RtpTransceiver.RtpTransceiverDirection.SEND_RECV)).sender.setTrack(videoTrack, false)
        }
        return peer
    }

    private suspend fun connection(callId: String, state: PeerConnection.PeerConnectionState) {
        when (state) {
            PeerConnection.PeerConnectionState.CONNECTED -> update { it.copy(phase = Phase.Live, since = if (it.since > 0) it.since else System.currentTimeMillis(), note = "") }
            PeerConnection.PeerConnectionState.DISCONNECTED -> update { if (it.phase == Phase.Live) it.copy(note = app.parley.android.data.t("calls.status.reconnecting")) else it }
            PeerConnection.PeerConnectionState.FAILED -> {
                update { it.copy(note = app.parley.android.data.t("calls.status.reconnecting")) }
                if (!offerer) return signal(callId, JSONObject().put("kind", "restart"))
                val p = pc ?: return
                val offer = p.create(true, iceRestart = true) ?: return
                if (pc !== p) return
                p.setLocal(offer)
                signal(callId, JSONObject().put("kind", "offer").put("sdp", offer.description))
            }
            else -> {}
        }
    }

    /** The answering side sends on the transceivers the offer brought, rather than adding its own (see the website's sendOn). */
    private fun attachToTransceivers(peer: PeerConnection) {
        for (t in peer.transceivers) {
            when (t.mediaType) {
                MediaStreamTrack.MediaType.MEDIA_TYPE_AUDIO -> { t.direction = RtpTransceiver.RtpTransceiverDirection.SEND_RECV; t.sender.setTrack(audioTrack, false) }
                MediaStreamTrack.MediaType.MEDIA_TYPE_VIDEO -> { t.direction = RtpTransceiver.RtpTransceiverDirection.SEND_RECV; t.sender.setTrack(videoTrack, false) }
                else -> {}
            }
        }
    }

    private fun startCamera() {
        if (videoTrack != null) {
            videoTrack?.setEnabled(true)
            capturer?.startCapture(1280, 720, 30)
            return
        }
        val f = factory()
        val enumerator = Camera2Enumerator(context)
        val name = enumerator.deviceNames.firstOrNull { enumerator.isFrontFacing(it) } ?: enumerator.deviceNames.firstOrNull() ?: return
        val cap = enumerator.createCapturer(name, null) ?: return
        val helper = SurfaceTextureHelper.create("parley-camera", egl.eglBaseContext)
        val source = f.createVideoSource(false)
        cap.initialize(helper, context, source.capturerObserver)
        cap.startCapture(1280, 720, 30)
        capturer = cap
        textures = helper
        videoSource = source
        val track = f.createVideoTrack("parley-camera", source)
        videoTrack = track
        localVideoTrack.value = track
        pc?.transceivers?.firstOrNull { it.mediaType == MediaStreamTrack.MediaType.MEDIA_TYPE_VIDEO }?.sender?.setTrack(track, false)
    }

    private fun stopCamera() {
        try { capturer?.stopCapture() } catch (e: Exception) {}
        videoTrack?.setEnabled(false)
    }

    internal suspend fun iceServers(): List<PeerConnection.IceServer> {
        val json = try { engine.iceServers() } catch (e: Exception) { "[]" }
        val out = ArrayList<PeerConnection.IceServer>()
        try {
            val arr = JSONArray(json)
            for (k in 0 until arr.length()) {
                val s = arr.getJSONObject(k)
                val urls = s.opt("urls")
                val list = when (urls) {
                    is JSONArray -> (0 until urls.length()).map { urls.getString(it) }
                    is String -> listOf(urls)
                    else -> emptyList()
                }
                if (list.isEmpty()) continue
                val b = PeerConnection.IceServer.builder(list)
                if (s.has("username")) b.setUsername(s.optString("username"))
                if (s.has("credential")) b.setPassword(s.optString("credential"))
                out.add(b.createIceServer())
            }
        } catch (e: Exception) {}
        if (out.isEmpty()) out.add(PeerConnection.IceServer.builder("stun:stun.l.google.com:19302").createIceServer())
        return out
    }

    private suspend fun afterRemote(peer: PeerConnection) {
        remoteSet = true
        val queued = ArrayList(pendingIce)
        pendingIce.clear()
        for (c in queued) peer.addIceCandidate(c)
    }

    private suspend fun signal(callId: String, payload: JSONObject) {
        try { engine.sendSignal(callId, payload.toString()) } catch (e: Exception) {}
    }

    /** An offer's o= line, which names it (the website matches an answer to its offer by it). */
    private fun originOf(sdp: String?): String = sdp?.lineSequence()?.firstOrNull { it.startsWith("o=") }?.trim() ?: ""

    private fun update(change: (View) -> View) {
        while (true) {
            val was = _view.value ?: return
            if (_view.compareAndSet(was, change(was))) return
        }
    }

    /** This side couldn't go on with the call: the other side is told, or it would ring (or wait) for nobody. */
    private fun fail(mine: Int, note: String) {
        if (turn != mine) return
        _view.value?.callId?.takeIf { it.isNotEmpty() }?.let { engine.hangUp(it) }
        end(app.parley.android.data.t(note))
    }

    private fun end(note: String, quiet: Boolean = false) {
        turn++
        stopRinging()
        ringback(false)
        try { capturer?.stopCapture() } catch (e: Exception) {}
        capturer?.dispose()
        capturer = null
        textures?.dispose()
        textures = null
        videoSource?.dispose()
        videoSource = null
        localVideoTrack.value = null
        remoteVideoTrack.value = null
        videoTrack = null
        audioTrack = null
        pc?.close()
        pc?.dispose()
        pc = null
        heldOffer = null
        pendingIce.clear()
        remoteSet = false
        audio(false)
        CallService.stop(context)
        val was = _view.value ?: return
        _view.value = was.copy(phase = Phase.Ended, note = note)
        scope.launch {
            delay(if (quiet) 300 else 1_400)
            if (_view.value?.phase == Phase.Ended) _view.value = null
        }
    }

    // ----- Sound -----

    // A voice call at the ear, a video call on the loudspeaker; a headset whenever one is connected (CallAudio).
    private fun audio(on: Boolean) {
        if (on) CallAudio.start(_view.value?.speaker ?: false) else CallAudio.stop()
    }

    private fun ring(on: Boolean) {
        if (!on) return stopRinging()
        try {
            Rings.startRing(Rings.chosen(_view.value?.otherId))
        } catch (e: Exception) {}
        val vib = if (Build.VERSION.SDK_INT >= 31) (context.getSystemService(VibratorManager::class.java))?.defaultVibrator else @Suppress("DEPRECATION") (context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator)
        vib?.vibrate(VibrationEffect.createWaveform(longArrayOf(0, 700, 900), 0))
        ringJob = scope.launch { delay(45_000); stopRinging() }
    }

    private fun stopRinging() {
        Rings.stopRing()
        ringJob?.cancel()
        val vib = if (Build.VERSION.SDK_INT >= 31) (context.getSystemService(VibratorManager::class.java))?.defaultVibrator else @Suppress("DEPRECATION") (context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator)
        vib?.cancel()
    }

    /** The tone the caller hears while it rings on the other side. */
    private fun ringback(on: Boolean) {
        if (on) {
            try {
                tones = ToneGenerator(AudioManager.STREAM_VOICE_CALL, 70)
                scope.launch {
                    while (tones != null && _view.value?.phase == Phase.Outgoing) {
                        tones?.startTone(ToneGenerator.TONE_SUP_RINGTONE, 1_200)
                        delay(4_000)
                    }
                }
            } catch (e: Exception) {}
        } else {
            tones?.release()
            tones = null
        }
    }

    // ----- WebRTC's callbacks as suspending calls -----

    /** An offer or answer with the call's codecs in order and their settings tuned (CallTuning), as the website makes them. */
    internal suspend fun PeerConnection.create(offer: Boolean, iceRestart: Boolean): SessionDescription? {
        CallTuning.preferCodecs(factory(), this)
        CallTuning.voiceFirst(this)
        val d = createRaw(offer, iceRestart) ?: return null
        return SessionDescription(d.type, CallTuning.tuned(d.description))
    }

    private suspend fun PeerConnection.createRaw(offer: Boolean, iceRestart: Boolean): SessionDescription? = suspendCancellableCoroutine { cont ->
        val constraints = MediaConstraints().apply { if (iceRestart) mandatory.add(MediaConstraints.KeyValuePair("IceRestart", "true")) }
        val obs = object : SdpObserver {
            override fun onCreateSuccess(d: SessionDescription) { if (cont.isActive) cont.resume(d) }
            override fun onCreateFailure(e: String?) { if (cont.isActive) cont.resume(null) }
            override fun onSetSuccess() {}
            override fun onSetFailure(e: String?) {}
        }
        if (offer) createOffer(obs, constraints) else createAnswer(obs, constraints)
    }

    internal suspend fun PeerConnection.setLocal(d: SessionDescription): Boolean = suspendCancellableCoroutine { cont ->
        setLocalDescription(object : SdpObserver {
            override fun onSetSuccess() { if (cont.isActive) cont.resume(true) }
            override fun onSetFailure(e: String?) { if (cont.isActive) cont.resume(false) }
            override fun onCreateSuccess(d: SessionDescription) {}
            override fun onCreateFailure(e: String?) {}
        }, d)
    }

    internal suspend fun PeerConnection.setRemote(d: SessionDescription): Boolean = suspendCancellableCoroutine { cont ->
        setRemoteDescription(object : SdpObserver {
            override fun onSetSuccess() { if (cont.isActive) cont.resume(true) }
            override fun onSetFailure(e: String?) { if (cont.isActive) cont.resume(false) }
            override fun onCreateSuccess(d: SessionDescription) {}
            override fun onCreateFailure(e: String?) {}
        }, d)
    }
}
