package app.parley.android.calls

import app.parley.android.ui.thread.takesTouches
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import kotlinx.coroutines.launch
import org.webrtc.RendererCommon
import org.webrtc.SurfaceViewRenderer
import org.webrtc.VideoTrack

/** The call, over everything while it lasts, unless it's folded into the bar at the top of the app (CallBarHost). */
@Composable
fun CallOverlay() {
    val group by GroupCalls.view.collectAsStateWithLifecycle()
    val view by Calls.view.collectAsStateWithLifecycle()
    // A new call, or the end of one, opens the full screen again; a ring is never folded away.
    LaunchedEffect(view?.callId, group?.callId) { if (view == null && group == null) CallUi.minimised = false }
    LaunchedEffect(view?.phase == Calls.Phase.Incoming || group?.phase == GroupCalls.Phase.Incoming) {
        if (view?.phase == Calls.Phase.Incoming || group?.phase == GroupCalls.Phase.Incoming) CallUi.minimised = false
    }
    val folded = CallUi.minimised
    AnimatedVisibility(group != null && !folded, enter = fadeIn() + slideInVertically { it / 12 }, exit = fadeOut() + slideOutVertically { it / 12 }) {
        val g = group ?: return@AnimatedVisibility
        GroupCallScreen(g)
    }
    AnimatedVisibility(view != null && !folded, enter = fadeIn() + slideInVertically { it / 12 }, exit = fadeOut() + slideOutVertically { it / 12 }) {
        val v = view ?: return@AnimatedVisibility
        CallScreen(v)
    }
}

/** The call's bar at the top of the app while the call is folded away: true while it shows, so the app makes room for it. */
@Composable
fun callBarShown(): Boolean {
    val group by GroupCalls.view.collectAsStateWithLifecycle()
    val view by Calls.view.collectAsStateWithLifecycle()
    return CallUi.minimised && (view != null || group != null)
}

@Composable
fun CallBarHost() {
    val group by GroupCalls.view.collectAsStateWithLifecycle()
    val view by Calls.view.collectAsStateWithLifecycle()
    // A call that has just ended keeps its words while the frame goes.
    var lastView by remember { mutableStateOf<Calls.View?>(null) }
    var lastGroup by remember { mutableStateOf<GroupCalls.View?>(null) }
    if (view != null || group != null) { lastView = view; lastGroup = group }
    val v = view ?: lastView.takeIf { group == null }
    val g = group ?: lastGroup
    val ended = view == null && group == null
        if (v != null) {
            val now = rememberNow(!ended && v.phase == Calls.Phase.Live)
            val status = when {
                v.phase == Calls.Phase.Live && v.note.isEmpty() -> clock(now - v.since)
                v.note.isNotEmpty() -> v.note
                else -> t("calls.mini.label")
            }
            CallBar(v.name, status, v.muted, onOpen = { CallUi.minimised = false },
                onMute = if (v.phase == Calls.Phase.Ended) null else ({ Calls.toggleMute() }), onEnd = { Calls.hangUp() },
                endLabel = t("calls.control.end"), muteLabel = if (v.muted) t("calls.control.unmute") else t("calls.control.mute"))
        } else if (g != null) {
            val now = rememberNow(!ended && g.phase == GroupCalls.Phase.Live)
            val status = when {
                g.note.isNotEmpty() -> g.note
                g.phase == GroupCalls.Phase.Live && g.members.isNotEmpty() -> clock(now - g.since) + ", " + t("group-call.banner.count", "count" to g.members.size + 1)
                g.phase == GroupCalls.Phase.Live -> t("calls.room.waiting")
                else -> t("calls.status.joining")
            }
            CallBar(g.chatName, status, g.muted, onOpen = { CallUi.minimised = false },
                onMute = if (g.phase == GroupCalls.Phase.Ended) null else ({ GroupCalls.toggleMute() }), onEnd = { GroupCalls.leave() },
                endLabel = t("calls.control.leave"), muteLabel = if (g.muted) t("calls.control.unmute") else t("calls.control.mute"))
        }
}

@Composable
private fun CallScreen(v: Calls.View) {
    val remote by Calls.remoteVideo.collectAsStateWithLifecycle()
    val local by Calls.localVideo.collectAsStateWithLifecycle()
    val showRemote = remote != null && v.remoteVideo && v.phase == Calls.Phase.Live
    val ended = v.phase == Calls.Phase.Ended
    val incoming = v.phase == Calls.Phase.Incoming
    val going = !incoming && !ended
    // While a picture fills the screen a tap hides the words and keys, and another brings them back.
    var chrome by remember { mutableStateOf(true) }
    LaunchedEffect(showRemote) { if (!showRemote) chrome = true }
    val chromeA by animateFloatAsState(if (chrome || !showRemote) 1f else 0f, tween(300), label = "chrome")
    // How long the call lasted, kept from the moment it ended.
    var endedAt by remember(v.callId) { mutableLongStateOf(0L) }
    LaunchedEffect(ended) { if (ended && endedAt == 0L) endedAt = System.currentTimeMillis() }
    BackHandler(enabled = going) { CallUi.minimised = true }
    val now = rememberNow(v.phase == Calls.Phase.Live)
    // On the app's own scope, not this screen's: declining or folding the call takes this screen away at once, and the chat
    // must still open after it.
    val message: () -> Unit = {
        val repo = ParleyApp.instance.repo
        repo.scope.launch {
            val chat = repo.openDirect(v.otherId) ?: return@launch
            repo.openRequest.value = chat
        }
    }

    Box(Modifier.fillMaxSize().takesTouches().background(Stage).then(if (showRemote) Modifier.pointerInput(Unit) { detectTapGestures { chrome = !chrome } } else Modifier)) {
        val lightA by animateFloatAsState(if (showRemote) 0f else if (ended) 0.4f else 1f, tween(500), label = "light")
        CallLight(v.hue, Modifier.fillMaxSize().graphicsLayer { alpha = lightA })
        if (showRemote) VideoView(remote!!, Modifier.fillMaxSize(), mirror = false, cover = true)
        if (showRemote) Box(Modifier.fillMaxSize().graphicsLayer { alpha = chromeA }) { Scrims(true) }

        Column(Modifier.fillMaxSize()) {
            Box(Modifier.graphicsLayer { alpha = chromeA }) {
                CallHeader(
                    title = v.name,
                    large = !showRemote,
                    overVideo = showRemote,
                    start = { if (going) TopChip(Lucide.minimize2, t("calls.control.minimise")) { CallUi.minimised = true } },
                    end = {
                        if (going) TopChip(Lucide.messageSquareText, t("calls.more.message")) { CallUi.minimised = true; message() }
                        if (going && v.cameraOn) TopChip(Lucide.switchCamera, t("calls.control.flip")) { Calls.switchCamera() }
                    },
                ) {
                    when {
                        incoming -> {
                            StatusLine(t(if (v.video) "calls.incoming.video" else "calls.incoming.voice"), large = true)
                            if (v.reason.isNotEmpty()) StatusLine(t("calls.screening.ringNote"), large = false)
                        }
                        ended -> {
                            val lasted = if (v.since > 0 && endedAt > 0) "  ·  " + clock(endedAt - v.since) else ""
                            StatusLine((v.note.ifEmpty { t("calls.status.ended") }) + lasted, large = true)
                        }
                        v.phase == Calls.Phase.Connecting -> StatusLine(t("calls.status.connecting"), large = true)
                        v.phase == Calls.Phase.Live && v.note.isEmpty() -> StatusLine(clock(now - v.since), large = !showRemote, overVideo = showRemote, icon = if (v.remoteMuted && showRemote) Lucide.micOff else null)
                        v.note.isNotEmpty() -> StatusLine(v.note, large = !showRemote, overVideo = showRemote)
                        else -> StatusLine(t("calls.status.calling"), large = true)
                    }
                }
            }
            androidx.compose.foundation.layout.BoxWithConstraints(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
                if (!showRemote) {
                    val beat = when {
                        incoming -> Beat.Incoming
                        v.phase == Calls.Phase.Outgoing && v.note == t("calls.status.ringing") -> Beat.Ringing
                        v.phase == Calls.Phase.Outgoing -> Beat.Placing
                        else -> null
                    }
                    // A screened call: the picture steps up and gets smaller, for what is said under it.
                    val asked = v.phase == Calls.Phase.Outgoing && v.screening == "screen"
                    // The keys come up over the foot; on a short screen the picture gives its room to the words then.
                    val density = androidx.compose.ui.platform.LocalDensity.current
                    val keys = with(density) { androidx.compose.foundation.layout.WindowInsets.ime.getBottom(density).toDp() } - FOOT_H
                    val tight = asked && maxHeight - keys.coerceAtLeast(0.dp) < 370.dp
                    val said = v.reason.isNotEmpty() && (incoming || v.phase == Calls.Phase.Outgoing)
                    val face by androidx.compose.animation.core.animateDpAsState(if (asked) (if (tight) 0.dp else 88.dp) else if (said) 124.dp else 156.dp, app.parley.android.ui.theme.Motion.springOf(0.42f, 0.1f), label = "face")
                    Column(Modifier.fillMaxWidth().padding(bottom = if (asked) keys.coerceAtLeast(0.dp) else 0.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        CallHalo(v.name, v.hue, v.photo, face, if (asked) null else beat) {
                            if (v.phase == Calls.Phase.Live && v.remoteMuted) MutedPill(t("calls.tile.muted"))
                        }
                        if (asked) { Spacer(Modifier.height(if (tight) 0.dp else 20.dp)); ScreeningPanel(v.name) { Calls.sayWhy(it) } }
                        else if (said) { Spacer(Modifier.height(24.dp)); if (incoming) ScreenedWords(v.reason) else ScreeningSent(v.name, v.reason) }
                    }
                }
            }
            CallFoot(if (incoming) Foot.Ring else if (ended) Foot.Ended else Foot.Live, Modifier.graphicsLayer { alpha = chromeA }) { f ->
                when (f) {
                    Foot.Ring -> AnswerKeys(
                        video = v.video,
                        declineLabel = t("calls.decline"),
                        acceptLabel = t("calls.accept"),
                        onDecline = { Calls.decline() },
                        onAccept = { CallPermissions.ask(v.video) { ok -> if (ok) Calls.accept() else Calls.decline() } },
                        onMessage = { Calls.decline(); message() },
                        messageLabel = t("calls.incoming.message"),
                    )
                    Foot.Ended -> DoneKey(t("common.done")) { Calls.dismiss() }
                    Foot.Live -> Island {
                        // Not a call yet while it is being asked about: only the way out.
                        if (v.screening != "screen") {
                            IslandKey(speakerIcon(v.speaker), if (v.speaker) t("calls.control.speakerOff") else t("calls.control.speakerOn"), on = v.speaker) { Calls.toggleSpeaker() }
                            IslandKey(Glyphs.video, if (v.cameraOn) t("calls.control.cameraOff") else t("calls.control.cameraOn"), on = v.cameraOn) {
                                if (v.cameraOn) Calls.toggleCamera() else CallPermissions.ask(true) { ok -> if (ok) Calls.toggleCamera() }
                            }
                            IslandKey(Lucide.micOff, if (v.muted) t("calls.control.unmute") else t("calls.control.mute"), on = v.muted) { Calls.toggleMute() }
                        }
                        EndKey(t("calls.control.end")) { Calls.hangUp() }
                    }
                }
            }
        }
        // This phone's own picture, in the corner above the controls.
        if (local != null && v.cameraOn && !ended) {
            Box(Modifier.align(Alignment.BottomEnd).navigationBarsPadding().padding(end = 16.dp, bottom = 112.dp).size(width = 108.dp, height = 156.dp).clip(RoundedCornerShape(18.dp)).background(Color.Black)) {
                VideoView(local!!, Modifier.fillMaxSize(), mirror = true, cover = true)
            }
        }
    }
}

/** A WebRTC video track drawn by its own SurfaceView renderer, which shares the call's GL context. A new track, a new view. */
@Composable
internal fun VideoView(track: VideoTrack, modifier: Modifier, mirror: Boolean, cover: Boolean) {
    key(track) {
        AndroidView(
            factory = { ctx ->
                SurfaceViewRenderer(ctx).apply {
                    init(Calls.egl.eglBaseContext, null)
                    setMirror(mirror)
                    setScalingType(if (cover) RendererCommon.ScalingType.SCALE_ASPECT_FILL else RendererCommon.ScalingType.SCALE_ASPECT_FIT)
                    setEnableHardwareScaler(true)
                    track.addSink(this)
                }
            },
            modifier = modifier,
            onRelease = { r ->
                try { track.removeSink(r) } catch (e: Exception) {}
                r.release()
            },
        )
    }
}
