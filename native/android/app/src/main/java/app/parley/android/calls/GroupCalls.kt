package app.parley.android.calls

import app.parley.android.data.t
import android.content.Context
import android.media.AudioManager
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import app.parley.android.ParleyApp
import app.parley.android.calls.Calls.create
import app.parley.android.calls.Calls.setLocal
import app.parley.android.calls.Calls.setRemote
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
import org.json.JSONObject
import org.webrtc.AudioTrack
import org.webrtc.Camera2Enumerator
import org.webrtc.CameraVideoCapturer
import org.webrtc.DataChannel
import org.webrtc.IceCandidate
import org.webrtc.MediaConstraints
import org.webrtc.MediaStream
import org.webrtc.MediaStreamTrack
import org.webrtc.PeerConnection
import org.webrtc.RtpReceiver
import org.webrtc.RtpTransceiver
import org.webrtc.SessionDescription
import org.webrtc.SurfaceTextureHelper
import org.webrtc.VideoSource
import org.webrtc.VideoTrack
import kotlin.coroutines.resume

/**
 * Group calls, the way a browser that doesn't encrypt frames joins them (components/parley/group-call-mesh.ts): the server runs
 * the call as direct connections between everyone in it, so each pair has its own WebRTC connection, encrypted by WebRTC
 * itself, set up by one sealed offer and one sealed answer (the addresses gathered in full first). The later of two people to
 * join makes the offer. Website and phones in the same call all connect this way.
 */
object GroupCalls {
    enum class Phase { Incoming, Joining, Live, Ended }

    data class Member(val userId: String, val name: String, val hue: Int, val photo: String, val video: Boolean = false, val muted: Boolean = false, val connected: Boolean = false)

    data class View(
        val callId: String,
        val chatId: String,
        val chatName: String,
        val chatHue: Int,
        val video: Boolean,
        val phase: Phase,
        val from: String = "",
        val since: Long = 0L,
        val muted: Boolean = false,
        val speaker: Boolean = true,
        val cameraOn: Boolean = false,
        val members: List<Member> = emptyList(),
        val note: String = "",
        /** A call link's room: whose link it is (chatId is the link's). "" for a group's call. */
        val host: String = "",
        /** Waiting for the link's maker to let this phone in. */
        val waiting: Boolean = false,
        /** For the link's maker: who is waiting to be let in, oldest first. */
        val asking: List<String> = emptyList(),
    )

    /** A group's call that is going on, for the chat's Join bar. */
    data class Live(val callId: String, val video: Boolean, val count: Int)

    private val _view = MutableStateFlow<View?>(null)
    // Which call this is, as in Calls: work that waited looks again, as the call may be over by then.
    @Volatile
    private var turn = 0
    val view: StateFlow<View?> = _view
    private val _live = MutableStateFlow<Map<String, Live>>(emptyMap())
    val live: StateFlow<Map<String, Live>> = _live
    private val _videos = MutableStateFlow<Map<String, VideoTrack>>(emptyMap())
    val videos: StateFlow<Map<String, VideoTrack>> = _videos
    private val _localVideo = MutableStateFlow<VideoTrack?>(null)
    val localVideo: StateFlow<VideoTrack?> = _localVideo
    /** Who is talking right now, by user id ("me" for this phone), for each tile's voice line (group-call-screen.tsx useSpeaking). */
    private val _speaking = MutableStateFlow<Set<String>>(emptySet())
    val speaking: StateFlow<Set<String>> = _speaking

    @OptIn(kotlinx.coroutines.ExperimentalCoroutinesApi::class)
    private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Default.limitedParallelism(1) + app.parley.android.data.steady)
    private val engine get() = ParleyApp.instance.repo.engine
    private val context: Context get() = ParleyApp.instance
    // This install's "tab" for the server: one id per app run, so a join from here is told apart from the website's.
    private val tab = "native" + java.util.UUID.randomUUID().toString().replace("-", "").take(16)

    private class Link(val pc: PeerConnection, var offerer: Boolean = false, var restarts: Int = 0)
    private val links = HashMap<String, Link>()
    private var audioTrack: AudioTrack? = null
    private var videoTrack: VideoTrack? = null
    private var videoSource: VideoSource? = null
    private var capturer: CameraVideoCapturer? = null
    private var textures: SurfaceTextureHelper? = null
    private var ringJob: Job? = null
    private var listenJob: Job? = null
    /** A group call taken from the ring while Parley was closed: joined as soon as its call shows as live. */
    private var joinOnLive: String? = null
    private var joinOnLiveAt = 0L

    // ----- What the screens call -----

    /** Starts a call in a group. The caller has the microphone (and camera) permission already. `ring`: only these people; empty, everyone. */
    fun start(chatId: String, video: Boolean, ring: List<String> = emptyList()) {
        if (_view.value.let { it != null && it.phase != Phase.Ended } || Calls.view.value.let { it != null && it.phase != Calls.Phase.Ended }) return
        val mine = ++turn
        val chat = ParleyApp.instance.repo.chat(chatId)
        _view.value = View("", chatId, chat?.name ?: t("chats.favorites.group"), chat?.hue ?: 0, video, Phase.Joining, cameraOn = video, speaker = video, since = System.currentTimeMillis())
        scope.launch {
            if (turn != mine) return@launch
            open(video)
            val res = try { JSONObject(engine.startGroupCall(chatId, if (video) "video" else "voice", ring, tab)) } catch (e: Exception) { null }
            // Left before the server had started it.
            if (turn != mine) return@launch gone(res?.optString("callId").orEmpty())
            if (res == null || !res.optBoolean("ok")) return@launch end(if (res?.has("code") == true) app.parley.android.ui.settings.failText(res) else app.parley.android.data.t("calls.native.cantStart"))
            val callId = res.optString("callId")
            update { it.copy(callId = callId, phase = Phase.Live) }
            listen()
            if (res.optString("status") == "joined") seatAndConnect(callId, res)
            CallService.start(context)
        }
    }

    /** Joins the group's call that is going on (from the chat's Join bar). */
    fun join(chatId: String) {
        val live = _live.value[chatId] ?: return
        if (_view.value.let { it != null && it.phase != Phase.Ended && it.phase != Phase.Incoming } || Calls.view.value.let { it != null && it.phase != Calls.Phase.Ended }) return
        stopRinging()
        turn++
        val chat = ParleyApp.instance.repo.chat(chatId)
        _view.value = View(live.callId, chatId, chat?.name ?: t("chats.favorites.group"), chat?.hue ?: 0, live.video, Phase.Joining, cameraOn = live.video, speaker = live.video)
        joinNow(live.callId, live.video)
    }

    /** On from a one-to-one call into the room it moved to (someone was added to it), as it was: the camera, the microphone, the speaker. */
    fun follow(linkId: String, camera: Boolean, muted: Boolean, speaker: Boolean) {
        if (linkId.isEmpty() || _view.value.let { it != null && it.phase != Phase.Ended }) return
        turn++
        _view.value = View("", linkId, t("calls.log.groupCall"), 0, camera, Phase.Joining, cameraOn = camera, muted = muted, speaker = speaker)
        joinNow("", camera) { ParleyApp.instance.repo.action("joinCallLink", org.json.JSONArray().put(linkId).put(true).put(tab).toString()) }
    }

    /**
     * Joins a call link's room (ui/calls/CallLobby.kt). One that needs the maker's yes puts this phone in its waiting room first: the
     * microphone stays ready, and the join is made again as soon as they let it in ("admission").
     */
    fun enterLink(linkId: String, title: String, host: String, hue: Int, video: Boolean) {
        if (linkId.isEmpty() || _view.value.let { it != null && it.phase != Phase.Ended } || Calls.view.value.let { it != null && it.phase != Calls.Phase.Ended }) return
        turn++
        _view.value = View("", linkId, title, hue, video, Phase.Joining, cameraOn = video, speaker = video, host = host.ifEmpty { title })
        joinLink(linkId, video)
    }

    private fun joinLink(linkId: String, video: Boolean) = joinNow("", video) { ParleyApp.instance.repo.action("joinCallLink", org.json.JSONArray().put(linkId).put(true).put(tab).toString()) }

    /** The link's maker lets someone in, or turns them away. */
    fun answerAsking(userId: String, allow: Boolean) {
        val linkId = _view.value?.chatId ?: return
        update { it.copy(asking = it.asking - userId) }
        scope.launch { ParleyApp.instance.repo.action("answerJoinRequest", org.json.JSONArray().put(linkId).put(userId).put(allow).toString()) }
    }

    /** Joins the group call this phone is ringing for. */
    fun accept() {
        val v = _view.value ?: return
        if (v.phase != Phase.Incoming) return
        stopRinging()
        CallPermissions.ask(v.video) { ok ->
            if (!ok) return@ask decline()
            update { it.copy(phase = Phase.Joining) }
            joinNow(v.callId, v.video)
        }
    }

    fun decline() {
        turn++
        stopRinging()
        _view.value = null
    }

    /** A group's ring tapped while Parley was closed: the call is joined once the app hears it is live. */
    fun joinWhenLive(chatId: String) {
        if (_live.value.containsKey(chatId)) CallPermissions.ask(_live.value[chatId]!!.video) { ok -> if (ok) join(chatId) } else {
            joinOnLive = chatId
            joinOnLiveAt = android.os.SystemClock.elapsedRealtime()
        }
    }

    fun leave() {
        val callId = _view.value?.callId.orEmpty()
        val asked = _view.value?.takeIf { it.waiting }?.chatId
        scope.launch {
            // Gone from the waiting room: the maker isn't left with someone who isn't there.
            if (asked != null) ParleyApp.instance.repo.action("cancelJoinRequest", org.json.JSONArray().put(asked).toString())
            if (callId.isNotEmpty()) try { engine.leaveGroupCall(callId) } catch (e: Exception) {}
            end(app.parley.android.data.t("calls.status.ended"), quiet = true)
        }
    }

    fun toggleMute() {
        val muted = !(_view.value?.muted ?: false)
        update { it.copy(muted = muted) }
        audioTrack?.setEnabled(!muted)
        sendState()
    }

    fun toggleCamera() {
        val on = !(_view.value?.cameraOn ?: false)
        // Video leaves the ear for the loudspeaker, as in a one-to-one call.
        if (on && _view.value?.speaker == false && CallAudio.out.value == CallAudio.Out.Earpiece) toggleSpeaker()
        update { it.copy(cameraOn = on) }
        scope.launch {
            if (on) startCamera() else stopCamera()
            if (on && _view.value?.phase == Phase.Live) CallService.start(context)
            sendState()
        }
    }

    fun switchCamera() {
        capturer?.switchCamera(null)
    }

    fun toggleSpeaker() {
        val on = !(_view.value?.speaker ?: true)
        update { it.copy(speaker = on) }
        CallAudio.speaker(on)
    }

    /** For screen tests: shows a call as it would be, without WebRTC. */
    fun preview(v: View?) {
        _view.value = v
    }

    // ----- Events from the engine -----

    fun onEvent(json: String) {
        scope.launch { handle(JSONObject(json)) }
    }

    private suspend fun handle(e: JSONObject) {
        val callId = e.optString("callId")
        val mine = _view.value?.callId
        when (e.optString("kind")) {
            "live" -> {
                val chatId = e.optString("chatId")
                val count = e.optInt("count")
                _live.value = if (e.isNull("callId") || count == 0) _live.value - chatId else _live.value + (chatId to Live(callId, e.optString("media") == "video", count))
                if (joinOnLive == chatId && _live.value.containsKey(chatId)) {
                    joinOnLive = null
                    // A ring tapped once its call was over must not join a later one by itself.
                    if (android.os.SystemClock.elapsedRealtime() - joinOnLiveAt > 60_000) return
                    val video = _live.value[chatId]!!.video
                    CallPermissions.ask(video) { ok -> if (ok) join(chatId) }
                }
            }
            "invite" -> {
                if (_view.value.let { it != null && it.phase != Phase.Ended } || Calls.view.value.let { it != null && it.phase != Calls.Phase.Ended }) return
                turn++
                val from = e.optJSONObject("from")
                _view.value = View(callId, e.optString("chatId"), e.optString("chatName").ifBlank { app.parley.android.data.t("calls.log.groupCall") }, e.optInt("chatHue"), e.optString("media") == "video", Phase.Incoming, speaker = e.optString("media") == "video", from = from?.optString("name").orEmpty())
                ring()
                ringJob = scope.launch {
                    delay(45_000)
                    if (_view.value?.phase == Phase.Incoming && _view.value?.callId == callId) decline()
                }
            }
            "joined" -> if (callId == mine) {
                val who = e.optString("userId")
                if (who == ParleyApp.instance.repo.engine.me()?.id) return
                seat(who, e.optBoolean("video"), e.optBoolean("muted"))
                // The one who joined later offers: they connect to this phone.
            }
            "left" -> if (callId == mine) drop(e.optString("userId"))
            "state" -> if (callId == mine) {
                val who = e.optString("userId")
                update { v -> v.copy(members = v.members.map { if (it.userId == who) it.copy(video = e.optBoolean("video"), muted = e.optBoolean("muted")) else it }) }
            }
            "mode" -> if (callId == mine) {
                // Already direct connections here; any the server names are made from this side.
                val to = e.optJSONArray("offerTo")
                for (k in 0 until (to?.length() ?: 0)) connect(to!!.getString(k))
            }
            "signal" -> if (callId == mine) onSignal(e.optString("from"), e.optJSONObject("payload") ?: return)
            "ended" -> if (callId == mine) {
                if (_view.value?.phase == Phase.Incoming) decline() else end(app.parley.android.data.t("calls.status.ended"))
            }
            "admission" -> if (_view.value.let { it != null && it.waiting && it.chatId == e.optString("linkId") }) when (e.optString("state")) {
                "admitted" -> { update { it.copy(waiting = false, note = "") }; joinLink(e.optString("linkId"), _view.value?.video == true) }
                "denied" -> end(app.parley.android.data.t("calls.waitRoom.denied", "name" to _view.value!!.host.substringBefore(' ')))
                else -> end(app.parley.android.data.t("calls.status.ended"))
            }
            "lobby" -> if (_view.value.let { it != null && it.host.isNotEmpty() && it.chatId == e.optString("linkId") }) {
                val who = e.optJSONArray("waiting")
                update { it.copy(asking = (0 until (who?.length() ?: 0)).map { k -> who!!.getString(k) }) }
            }
            "removed" -> if (callId == mine) end(app.parley.android.data.t("calls.native.removed"))
            "moved" -> if (callId == mine && e.optString("tab") != tab) end(app.parley.android.data.t("calls.native.moved"), quiet = true)
        }
    }

    // ----- Joining and the connections -----

    private fun joinNow(callId: String, video: Boolean, ask: suspend () -> JSONObject? = { JSONObject(engine.joinGroupCall(callId, tab)) }) {
        val mine = turn
        scope.launch {
            if (turn != mine) return@launch
            open(_view.value?.cameraOn ?: video)
            val res = try { ask() } catch (e: Exception) { null }
            if (turn != mine) return@launch gone(callId.ifEmpty { res?.optString("callId").orEmpty() })
            if (res?.optString("code") == "calls.waitApproval") return@launch update { it.copy(waiting = true, note = app.parley.android.data.t("calls.waitRoom.waiting", "name" to it.host.substringBefore(' '))) }
            if (res == null || !res.optBoolean("ok")) return@launch end(if (res?.has("code") == true) app.parley.android.ui.settings.failText(res) else app.parley.android.data.t("calls.native.cantJoin"))
            update { it.copy(phase = Phase.Live, since = System.currentTimeMillis()) }
            listen()
            CallService.start(context)
            seatAndConnect(res.optString("callId").ifBlank { callId }, res)
        }
    }

    /** Out of a call that was left while it was still being joined: the server is told once more, as this phone was let in after. */
    private suspend fun gone(callId: String) {
        val back = _view.value.let { it != null && it.callId == callId && (it.phase == Phase.Joining || it.phase == Phase.Live) }
        if (callId.isNotEmpty() && !back) try { engine.leaveGroupCall(callId) } catch (e: Exception) {}
    }

    /** The people already in the call: seated, and connected to (this phone joined later, so it offers to each). */
    private suspend fun seatAndConnect(callId: String, res: JSONObject) {
        update { it.copy(callId = callId) }
        val me = engine.me()?.id
        val people = res.optJSONArray("participants")
        for (k in 0 until (people?.length() ?: 0)) {
            val p = people!!.getJSONObject(k)
            val who = p.optString("userId")
            if (who == me) continue
            seat(who, p.optBoolean("video"), p.optBoolean("muted"))
            connect(who)
        }
        sendState()
    }

    private fun seat(userId: String, video: Boolean, muted: Boolean) {
        val p = ParleyApp.instance.repo.person(userId)
        update { v ->
            if (v.members.any { it.userId == userId }) v.copy(members = v.members.map { if (it.userId == userId) it.copy(video = video, muted = muted) else it })
            else v.copy(members = v.members + Member(userId, p?.name ?: t("common.someone"), p?.hue ?: 0, p?.photo ?: "", video, muted))
        }
    }

    private fun drop(userId: String) {
        links.remove(userId)?.pc?.let { it.close(); it.dispose() }
        _videos.value = _videos.value - userId
        update { v -> v.copy(members = v.members.filterNot { it.userId == userId }) }
    }

    private suspend fun connect(userId: String, restart: Boolean = false) {
        val callId = _view.value?.callId ?: return
        val link = linkTo(userId) ?: return
        link.offerer = true
        if (restart) link.restarts++
        if (link.pc.transceivers.isEmpty()) {
            link.pc.addTransceiver(MediaStreamTrack.MediaType.MEDIA_TYPE_AUDIO, RtpTransceiver.RtpTransceiverInit(RtpTransceiver.RtpTransceiverDirection.SEND_RECV)).sender.setTrack(audioTrack, false)
            link.pc.addTransceiver(MediaStreamTrack.MediaType.MEDIA_TYPE_VIDEO, RtpTransceiver.RtpTransceiverInit(RtpTransceiver.RtpTransceiverDirection.SEND_RECV)).sender.setTrack(videoTrack, false)
        }
        val offer = with(Calls) { link.pc.create(true, restart) } ?: return
        if (links[userId] !== link || !with(Calls) { link.pc.setLocal(offer) }) return
        gathered(link.pc)
        // They left (or this phone did) while it was made: that connection is closed and freed.
        if (links[userId] !== link) return
        val sdp = link.pc.localDescription?.description ?: return
        send(callId, userId, JSONObject().put("kind", "offer").put("sdp", sdp))
        // An offer can reach someone before they're ready for it, and the server doesn't send it again: sent again while unanswered.
        scope.launch {
            for (round in 1..3) {
                delay(6_000)
                if (links[userId] !== link || link.pc.signalingState() != PeerConnection.SignalingState.HAVE_LOCAL_OFFER) return@launch
                send(callId, userId, JSONObject().put("kind", "offer").put("sdp", sdp))
            }
        }
    }

    private suspend fun onSignal(from: String, p: JSONObject) {
        val callId = _view.value?.callId ?: return
        val sdp = p.optString("sdp")
        val link = linkTo(from) ?: return
        val pc = link.pc
        when (p.optString("kind")) {
            "offer" -> {
                // The same offer again: answered again, as it was.
                if (pc.remoteDescription?.description == sdp) {
                    pc.localDescription?.takeIf { it.type == SessionDescription.Type.ANSWER }?.let { send(callId, from, JSONObject().put("kind", "answer").put("sdp", it.description)) }
                    return
                }
                if (!with(Calls) { pc.setRemote(SessionDescription(SessionDescription.Type.OFFER, sdp)) } || links[from] !== link) return
                // This side's tracks go on the transceivers the offer made, so the answer sends them.
                for (t in pc.transceivers) {
                    t.direction = RtpTransceiver.RtpTransceiverDirection.SEND_RECV
                    when (t.mediaType) {
                        MediaStreamTrack.MediaType.MEDIA_TYPE_AUDIO -> t.sender.setTrack(audioTrack, false)
                        MediaStreamTrack.MediaType.MEDIA_TYPE_VIDEO -> t.sender.setTrack(videoTrack, false)
                        else -> {}
                    }
                }
                val answer = with(Calls) { pc.create(false, false) } ?: return
                if (links[from] !== link || !with(Calls) { pc.setLocal(answer) }) return
                gathered(pc)
                if (links[from] !== link) return
                pc.localDescription?.description?.let { send(callId, from, JSONObject().put("kind", "answer").put("sdp", it)) }
            }
            "answer" -> if (link.offerer && pc.signalingState() == PeerConnection.SignalingState.HAVE_LOCAL_OFFER) {
                with(Calls) { pc.setRemote(SessionDescription(SessionDescription.Type.ANSWER, sdp)) }
            }
        }
    }

    private val gatherWaits = HashMap<PeerConnection, () -> Unit>()

    private suspend fun linkTo(userId: String): Link? {
        links[userId]?.let { return it }
        val mine = turn
        val ice = Calls.freshIce()
        if (turn != mine) return null
        // Made while this one waited for the relay's addresses (their offer and ours at once).
        links[userId]?.let { return it }
        val config = PeerConnection.RTCConfiguration(ice).apply {
            sdpSemantics = PeerConnection.SdpSemantics.UNIFIED_PLAN
            iceTransportsType = CallTuning.transport(ice)
            bundlePolicy = PeerConnection.BundlePolicy.MAXBUNDLE
            continualGatheringPolicy = PeerConnection.ContinualGatheringPolicy.GATHER_ONCE
        }
        var made: Link? = null
        val pc = Calls.factory().createPeerConnection(config, object : PeerConnection.Observer {
            override fun onIceGatheringChange(s: PeerConnection.IceGatheringState) {
                if (s == PeerConnection.IceGatheringState.COMPLETE) scope.launch { made?.pc?.let { gatherWaits.remove(it)?.invoke() } }
            }
            override fun onConnectionChange(state: PeerConnection.PeerConnectionState) {
                scope.launch {
                    val link = made ?: return@launch
                    if (links[userId] !== link) return@launch
                    val on = state == PeerConnection.PeerConnectionState.CONNECTED
                    update { v -> v.copy(members = v.members.map { if (it.userId == userId) it.copy(connected = on) else it }) }
                    if (state == PeerConnection.PeerConnectionState.FAILED && link.offerer && link.restarts < 3) connect(userId, restart = true)
                }
            }
            override fun onTrack(transceiver: RtpTransceiver) {
                val track = transceiver.receiver.track()
                if (track is VideoTrack) scope.launch { _videos.value = _videos.value + (userId to track) }
            }
            override fun onIceCandidate(c: IceCandidate) {}
            override fun onSignalingChange(s: PeerConnection.SignalingState) {}
            override fun onIceConnectionChange(s: PeerConnection.IceConnectionState) {}
            override fun onIceConnectionReceivingChange(b: Boolean) {}
            override fun onIceCandidatesRemoved(c: Array<out IceCandidate>) {}
            override fun onAddStream(s: MediaStream) {}
            override fun onRemoveStream(s: MediaStream) {}
            override fun onDataChannel(d: DataChannel) {}
            override fun onRenegotiationNeeded() {}
            override fun onAddTrack(r: RtpReceiver, s: Array<out MediaStream>) {}
        }) ?: return null
        val link = Link(pc)
        made = link
        links[userId] = link
        return link
    }

    /** Waits until the connection's addresses are all gathered (or 4 seconds), so one message carries them. */
    private suspend fun gathered(pc: PeerConnection) {
        if (pc.iceGatheringState() == PeerConnection.IceGatheringState.COMPLETE) return
        withTimeoutOrNull(4_000) {
            suspendCancellableCoroutine<Unit> { cont ->
                gatherWaits[pc] = { if (cont.isActive) cont.resume(Unit) }
                cont.invokeOnCancellation { scope.launch { gatherWaits.remove(pc) } }
            }
        }
    }

    private suspend fun send(callId: String, to: String, payload: JSONObject) {
        for (tries in 1..4) {
            val ok = try { engine.groupSignal(callId, to, payload.toString()); true } catch (e: Exception) { false }
            if (ok) return
            delay(1_500)
        }
    }

    private fun sendState() {
        val v = _view.value ?: return
        if (v.callId.isEmpty()) return
        scope.launch { try { engine.groupState(v.callId, v.cameraOn, false, v.muted) } catch (e: Exception) {} }
    }

    // ----- Microphone and camera -----

    private fun open(video: Boolean) {
        val f = Calls.factory()
        if (audioTrack == null) {
            val source = f.createAudioSource(MediaConstraints())
            audioTrack = f.createAudioTrack("parley-group-mic", source).also { it.setEnabled(!(_view.value?.muted ?: false)) }
        }
        // A voice call at the ear, a video call on the loudspeaker; a headset whenever one is connected (CallAudio).
        CallAudio.start(_view.value?.speaker ?: video)
        if (video) startCamera()
    }

    private fun startCamera() {
        if (videoTrack != null) {
            videoTrack?.setEnabled(true)
            try { capturer?.startCapture(960, 540, 24) } catch (e: Exception) {}
            return
        }
        val f = Calls.factory()
        val enumerator = Camera2Enumerator(context)
        val name = enumerator.deviceNames.firstOrNull { enumerator.isFrontFacing(it) } ?: enumerator.deviceNames.firstOrNull() ?: return
        val cap = enumerator.createCapturer(name, null) ?: return
        val helper = SurfaceTextureHelper.create("parley-group-camera", Calls.egl.eglBaseContext)
        val source = f.createVideoSource(false)
        cap.initialize(helper, context, source.capturerObserver)
        // Smaller than a one-to-one call's: everyone's picture goes to everyone.
        cap.startCapture(960, 540, 24)
        capturer = cap
        textures = helper
        videoSource = source
        val track = f.createVideoTrack("parley-group-camera", source)
        videoTrack = track
        _localVideo.value = track
        for (link in links.values) link.pc.transceivers.firstOrNull { it.mediaType == MediaStreamTrack.MediaType.MEDIA_TYPE_VIDEO }?.sender?.setTrack(track, false)
    }

    private fun stopCamera() {
        try { capturer?.stopCapture() } catch (e: Exception) {}
        videoTrack?.setEnabled(false)
    }

    // ----- Who is talking -----

    /**
     * Reads each connection's voice levels five times a second while the call is live: the level of the voice coming in from
     * that person, and this phone's own microphone. Someone counts as talking from a level the website's meter also takes as
     * a voice (0.035) until half a second after it falls away, so the line doesn't flicker between words.
     */
    private fun listen() {
        if (listenJob?.isActive == true) return
        listenJob = scope.launch {
            val heard = HashMap<String, Long>()
            while (_view.value?.phase == Phase.Live) {
                val now = android.os.SystemClock.uptimeMillis()
                for ((userId, link) in links.toList()) {
                    // Still this person's link: one dropped while the last read was waiting is closed, and never asked.
                    if (links[userId] !== link) continue
                    val (them, me) = levels(link.pc) ?: continue
                    if (them > SPEAKING) heard[userId] = now
                    if (me > SPEAKING && _view.value?.muted == false) heard["me"] = now
                }
                val on = heard.filterValues { now - it < 500 }.keys
                if (on != _speaking.value) _speaking.value = on
                delay(200)
            }
            _speaking.value = emptySet()
        }
    }

    private const val SPEAKING = 0.035

    private suspend fun levels(pc: PeerConnection): Pair<Double, Double>? = withTimeoutOrNull(400) {
        suspendCancellableCoroutine { cont ->
            pc.getStats { report ->
                var them = 0.0
                var me = 0.0
                for (s in report.statsMap.values) {
                    if ((s.members["kind"] ?: s.members["mediaType"]) != "audio") continue
                    val level = (s.members["audioLevel"] as? Number)?.toDouble() ?: continue
                    when (s.type) {
                        "inbound-rtp" -> them = maxOf(them, level)
                        "media-source" -> me = maxOf(me, level)
                    }
                }
                if (cont.isActive) cont.resume(them to me)
            }
        }
    }

    // ----- Ending -----

    private fun update(change: (View) -> View) {
        while (true) {
            val was = _view.value ?: return
            if (_view.compareAndSet(was, change(was))) return
        }
    }

    private fun end(note: String, quiet: Boolean = false) {
        turn++
        stopRinging()
        listenJob?.cancel()
        listenJob = null
        _speaking.value = emptySet()
        for (l in links.values) { l.pc.close(); l.pc.dispose() }
        links.clear()
        _videos.value = emptyMap()
        try { capturer?.stopCapture() } catch (e: Exception) {}
        capturer?.dispose()
        capturer = null
        textures?.dispose()
        textures = null
        videoSource?.dispose()
        videoSource = null
        videoTrack = null
        _localVideo.value = null
        audioTrack = null
        CallAudio.stop()
        CallService.stop(context)
        val was = _view.value ?: return
        _view.value = was.copy(phase = Phase.Ended, note = note)
        scope.launch {
            delay(if (quiet) 300 else 1_400)
            if (_view.value?.phase == Phase.Ended) _view.value = null
        }
    }

    private fun ring() {
        Rings.startRing(Rings.chosen())
        val vib = if (Build.VERSION.SDK_INT >= 31) context.getSystemService(VibratorManager::class.java)?.defaultVibrator else @Suppress("DEPRECATION") (context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator)
        vib?.vibrate(VibrationEffect.createWaveform(longArrayOf(0, 700, 900), 0))
    }

    private fun stopRinging() {
        Rings.stopRing()
        ringJob?.cancel()
        val vib = if (Build.VERSION.SDK_INT >= 31) context.getSystemService(VibratorManager::class.java)?.defaultVibrator else @Suppress("DEPRECATION") (context.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator)
        vib?.cancel()
    }
}
