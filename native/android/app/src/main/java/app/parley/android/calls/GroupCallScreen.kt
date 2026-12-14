package app.parley.android.calls

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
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
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Txt
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.hueColors
import kotlinx.coroutines.delay

/** A group call: its ring, then a tile for each person (their picture when their camera is on), and the controls. */
@Composable
fun GroupCallScreen(v: GroupCalls.View) {
    val (a, _) = hueColors(v.chatHue)
    Box(
        Modifier.fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFF1B1916), Color(0xFF0F0E0C))))
            .background(Brush.radialGradient(listOf(a.copy(alpha = 0.22f), Color.Transparent), radius = 900f)),
    ) {
        if (v.phase == GroupCalls.Phase.Incoming) Incoming(v) else Live(v)
    }
}

@Composable
private fun Incoming(v: GroupCalls.View) {
    Column(Modifier.fillMaxSize().statusBarsPadding().navigationBarsPadding(), horizontalAlignment = Alignment.CenterHorizontally) {
        Spacer(Modifier.height(72.dp))
        Pulse(active = true) { Avatar(v.chatName, v.chatHue, "", 124.dp) }
        Spacer(Modifier.height(26.dp))
        Txt(v.chatName, P.type.largeTitle.copy(fontSize = P.type.title.fontSize * 1.25f), color = Ink, maxLines = 1, modifier = Modifier.padding(horizontal = 32.dp))
        Spacer(Modifier.height(6.dp))
        Txt((if (v.video) "Group video call" else "Group voice call") + if (v.from.isNotBlank()) " from ${v.from.substringBefore(' ')}" else "", P.type.callout, color = Dim)
        Spacer(Modifier.weight(1f))
        Row(Modifier.fillMaxWidth().padding(horizontal = 48.dp), horizontalArrangement = Arrangement.SpaceBetween) {
            Labelled("Decline") { RoundButton(Lucide.phoneOff, "Decline", EndRed, Ink, 76.dp) { GroupCalls.decline() } }
            Labelled("Join") { RoundButton(if (v.video) Lucide.video else Lucide.phone, "Join", TakeGreen, Ink, 76.dp) { GroupCalls.accept() } }
        }
        Spacer(Modifier.height(28.dp))
    }
}

@Composable
private fun Live(v: GroupCalls.View) {
    val videos by GroupCalls.videos.collectAsStateWithLifecycle()
    val local by GroupCalls.localVideo.collectAsStateWithLifecycle()
    var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(v.phase) { while (v.phase == GroupCalls.Phase.Live) { now = System.currentTimeMillis(); delay(500) } }
    val me = ParleyApp.instance.repo.me.value
    Column(Modifier.fillMaxSize().statusBarsPadding().navigationBarsPadding()) {
        Column(Modifier.fillMaxWidth().padding(top = 14.dp, bottom = 10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Txt(v.chatName, P.type.title, color = Ink, maxLines = 1, modifier = Modifier.padding(horizontal = 24.dp))
            val s = ((now - v.since).coerceAtLeast(0) / 1000).toInt()
            Txt(
                when {
                    v.note.isNotEmpty() -> v.note
                    v.phase == GroupCalls.Phase.Joining -> "Joining"
                    v.members.isEmpty() -> "Waiting for others to join"
                    else -> "%d:%02d".format(s / 60, s % 60) + ", ${v.members.size + 1} in the call"
                },
                P.type.callout,
                color = Dim,
            )
        }
        // Everyone's tile, this phone's last; two across once there are more than two.
        val tiles = v.members.map { Triple(it.userId, it, videos[it.userId].takeIf { _ -> it.video }) }
        val count = tiles.size + 1
        LazyVerticalGrid(
            columns = GridCells.Fixed(if (count <= 2) 1 else 2),
            modifier = Modifier.weight(1f).fillMaxWidth().padding(horizontal = 10.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            items(tiles, key = { it.first }) { (_, m, track) ->
                Tile(m.name.substringBefore(' '), m.name, m.hue, m.photo, track, m.muted, mirror = false, count)
            }
            item(key = "me") {
                Tile("You", me?.name ?: "You", me?.hue ?: 0, me?.photo ?: "", if (v.cameraOn) local else null, v.muted, mirror = true, count)
            }
        }
        Row(Modifier.fillMaxWidth().padding(horizontal = 18.dp, vertical = 18.dp).graphicsLayer { alpha = if (v.phase == GroupCalls.Phase.Ended) 0.5f else 1f }, horizontalArrangement = Arrangement.SpaceEvenly, verticalAlignment = Alignment.CenterVertically) {
            val ended = v.phase == GroupCalls.Phase.Ended
            RoundButton(Lucide.volume2, if (v.speaker) "Speaker on" else "Speaker off", if (v.speaker) Ink else Glass, if (v.speaker) Color(0xFF141414) else Ink, 58.dp, enabled = !ended) { GroupCalls.toggleSpeaker() }
            RoundButton(if (v.cameraOn) Lucide.video else Lucide.videoOff, if (v.cameraOn) "Camera on" else "Camera off", if (v.cameraOn) Ink else Glass, if (v.cameraOn) Color(0xFF141414) else Ink, 58.dp, enabled = !ended) {
                if (v.cameraOn) GroupCalls.toggleCamera() else CallPermissions.ask(true) { ok -> if (ok) GroupCalls.toggleCamera() }
            }
            if (v.cameraOn) RoundButton(Lucide.switchCamera, "Flip camera", Glass, Ink, 58.dp, enabled = !ended) { GroupCalls.switchCamera() }
            RoundButton(if (v.muted) Lucide.micOff else Lucide.mic, if (v.muted) "Unmute" else "Mute", if (v.muted) Ink else Glass, if (v.muted) Color(0xFF141414) else Ink, 58.dp, enabled = !ended) { GroupCalls.toggleMute() }
            RoundButton(Lucide.phoneOff, "Leave call", EndRed, Ink, 58.dp, enabled = !ended) { GroupCalls.leave() }
        }
    }
}

@Composable
private fun Tile(label: String, name: String, hue: Int, photo: String, track: org.webrtc.VideoTrack?, muted: Boolean, mirror: Boolean, count: Int) {
    Box(
        Modifier.fillMaxWidth().aspectRatio(if (count <= 2) 1.25f else 0.8f).clip(RoundedCornerShape(20.dp)).background(Color.White.copy(alpha = 0.06f)),
        contentAlignment = Alignment.Center,
    ) {
        if (track != null) VideoView(track, Modifier.fillMaxSize(), mirror = mirror, cover = true)
        else Avatar(name, hue, photo, if (count <= 2) 96.dp else 64.dp)
        Row(Modifier.align(Alignment.BottomStart).padding(10.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.45f)).padding(horizontal = 10.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
            if (muted) { Icon(Lucide.micOff, Ink, size = 13.dp, stroke = 2f); Spacer(Modifier.width(5.dp)) }
            Txt(label, P.type.footnote, color = Ink, maxLines = 1, align = TextAlign.Start)
        }
    }
}
