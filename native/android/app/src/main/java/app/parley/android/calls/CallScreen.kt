package app.parley.android.calls

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.key
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.hueColors
import kotlinx.coroutines.delay
import org.webrtc.RendererCommon
import org.webrtc.SurfaceViewRenderer
import org.webrtc.VideoTrack

internal val Ink = Color(0xFFF5F2EC)
internal val Dim = Color(0xFFF5F2EC).copy(alpha = 0.64f)
internal val Glass = Color.White.copy(alpha = 0.14f)
internal val EndRed = Color(0xFFE5483D)
internal val TakeGreen = Color(0xFF22A45A)

/** The call, over everything while it lasts: who, how it's going, and the controls. Video calls show the other person large. */
@Composable
fun CallOverlay() {
    val group by GroupCalls.view.collectAsStateWithLifecycle()
    AnimatedVisibility(group != null, enter = fadeIn() + slideInVertically { it / 12 }, exit = fadeOut() + slideOutVertically { it / 12 }) {
        val g = group ?: return@AnimatedVisibility
        GroupCallScreen(g)
    }
    val view by Calls.view.collectAsStateWithLifecycle()
    AnimatedVisibility(view != null, enter = fadeIn() + slideInVertically { it / 12 }, exit = fadeOut() + slideOutVertically { it / 12 }) {
        val v = view ?: return@AnimatedVisibility
        CallScreen(v)
    }
}

@Composable
private fun CallScreen(v: Calls.View) {
    val remote by Calls.remoteVideo.collectAsStateWithLifecycle()
    val local by Calls.localVideo.collectAsStateWithLifecycle()
    val (a, b) = hueColors(v.hue)
    val showRemote = remote != null && v.remoteVideo && v.phase == Calls.Phase.Live
    Box(
        Modifier.fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFF1B1916), Color(0xFF0F0E0C))))
            .background(Brush.radialGradient(listOf(a.copy(alpha = 0.22f), Color.Transparent), radius = 900f)),
    ) {
        if (showRemote) VideoView(remote!!, Modifier.fillMaxSize(), mirror = false, cover = true)
        Column(Modifier.fillMaxSize().statusBarsPadding().navigationBarsPadding(), horizontalAlignment = Alignment.CenterHorizontally) {
            Spacer(Modifier.height(if (showRemote) 16.dp else 72.dp))
            if (!showRemote) {
                Pulse(active = v.phase == Calls.Phase.Incoming || v.phase == Calls.Phase.Outgoing) { Avatar(v.name, v.hue, v.photo, 124.dp) }
                Spacer(Modifier.height(26.dp))
            }
            Txt(v.name, P.type.largeTitle.copy(fontSize = P.type.title.fontSize * 1.25f), color = Ink, maxLines = 1, modifier = Modifier.padding(horizontal = 32.dp))
            Spacer(Modifier.height(6.dp))
            Status(v)
            Spacer(Modifier.weight(1f))
            if (v.phase == Calls.Phase.Incoming) IncomingControls(v) else LiveControls(v)
            Spacer(Modifier.height(28.dp))
        }
        if (local != null && v.cameraOn && v.phase != Calls.Phase.Ended) {
            Box(Modifier.align(Alignment.TopEnd).statusBarsPadding().padding(14.dp).size(width = 104.dp, height = 150.dp).clip(RoundedCornerShape(18.dp)).background(Color.Black)) {
                VideoView(local!!, Modifier.fillMaxSize(), mirror = true, cover = true)
                Box(Modifier.align(Alignment.BottomEnd).padding(6.dp).size(30.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.4f)).press { Calls.switchCamera() }, contentAlignment = Alignment.Center) {
                    Icon(Lucide.switchCamera, Ink, size = 16.dp, stroke = 2f)
                }
            }
        }
    }
}

/** "Ringing", "Connecting", the call's running time, or how it ended. */
@Composable
private fun Status(v: Calls.View) {
    var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(v.phase) {
        while (v.phase == Calls.Phase.Live) {
            now = System.currentTimeMillis()
            delay(500)
        }
    }
    val text = when {
        v.phase == Calls.Phase.Live && v.note.isEmpty() -> {
            val s = ((now - v.since).coerceAtLeast(0) / 1000).toInt()
            if (s >= 3600) "%d:%02d:%02d".format(s / 3600, s / 60 % 60, s % 60) else "%d:%02d".format(s / 60, s % 60)
        }
        v.note.isNotEmpty() -> v.note
        v.phase == Calls.Phase.Outgoing -> app.parley.android.data.t("calls.status.calling")
        else -> ""
    }
    Row(verticalAlignment = Alignment.CenterVertically) {
        if (v.remoteMuted && v.phase == Calls.Phase.Live) {
            Icon(Lucide.micOff, Dim, size = 15.dp, stroke = 2f)
            Spacer(Modifier.width(6.dp))
        }
        Txt(text, P.type.callout, color = Dim, align = TextAlign.Center)
    }
}

@Composable
private fun IncomingControls(v: Calls.View) {
    Row(Modifier.fillMaxWidth().padding(horizontal = 48.dp), horizontalArrangement = Arrangement.SpaceBetween) {
        Labelled("Decline") { RoundButton(Lucide.phoneOff, "Decline", EndRed, Ink, 76.dp) { Calls.decline() } }
        Labelled("Accept") { RoundButton(if (v.video) Lucide.video else Lucide.phone, "Accept", TakeGreen, Ink, 76.dp) { CallPermissions.ask(v.video) { ok -> if (ok) Calls.accept() else Calls.decline() } } }
    }
}

@Composable
private fun LiveControls(v: Calls.View) {
    val ended = v.phase == Calls.Phase.Ended
    Row(Modifier.fillMaxWidth().padding(horizontal = 26.dp).graphicsLayer { alpha = if (ended) 0.5f else 1f }, horizontalArrangement = Arrangement.SpaceEvenly, verticalAlignment = Alignment.CenterVertically) {
        RoundButton(Lucide.volume2, if (v.speaker) "Speaker on" else "Speaker off", if (v.speaker) Ink else Glass, if (v.speaker) Color(0xFF141414) else Ink, 62.dp, enabled = !ended) { Calls.toggleSpeaker() }
        RoundButton(if (v.cameraOn) Lucide.video else Lucide.videoOff, if (v.cameraOn) "Camera on" else "Camera off", if (v.cameraOn) Ink else Glass, if (v.cameraOn) Color(0xFF141414) else Ink, 62.dp, enabled = !ended) {
            if (v.cameraOn) Calls.toggleCamera() else CallPermissions.ask(true) { ok -> if (ok) Calls.toggleCamera() }
        }
        RoundButton(if (v.muted) Lucide.micOff else Lucide.mic, if (v.muted) "Unmute" else "Mute", if (v.muted) Ink else Glass, if (v.muted) Color(0xFF141414) else Ink, 62.dp, enabled = !ended) { Calls.toggleMute() }
        RoundButton(Lucide.phoneOff, "End call", EndRed, Ink, 62.dp, enabled = !ended) { Calls.hangUp() }
    }
}

@Composable
internal fun Labelled(label: String, content: @Composable () -> Unit) {
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        content()
        Spacer(Modifier.height(10.dp))
        Txt(label, P.type.subhead, color = Dim)
    }
}

@Composable
internal fun RoundButton(icon: LineIcon, label: String, fill: Color, ink: Color, size: Dp, enabled: Boolean = true, onClick: () -> Unit) {
    Box(
        Modifier.size(size).semantics {
            contentDescription = label
            role = Role.Button
        }.clip(CircleShape).background(fill).press(enabled = enabled, haptic = true, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Icon(icon, ink, size = size * 0.4f, stroke = 2f) }
}

/** A soft ring that breathes out from the avatar while it rings. */
@Composable
internal fun Pulse(active: Boolean, content: @Composable () -> Unit) {
    val t = rememberInfiniteTransition(label = "pulse")
    val p by t.animateFloat(0f, 1f, infiniteRepeatable(tween(1800), RepeatMode.Restart), label = "p")
    Box(contentAlignment = Alignment.Center) {
        if (active) {
            Box(Modifier.size(124.dp).graphicsLayer { scaleX = 1f + p * 0.55f; scaleY = 1f + p * 0.55f; alpha = (1f - p) * 0.35f }.clip(CircleShape).background(Ink))
        }
        content()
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
