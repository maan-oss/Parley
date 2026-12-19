package app.parley.android.calls

import androidx.activity.compose.BackHandler
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Txt
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.nameInk

/** A group call, as the website draws it (group-call-screen.tsx): its ring, then a tile for each person, and the island. */
@Composable
fun GroupCallScreen(v: GroupCalls.View) {
    Box(Modifier.fillMaxSize().background(Stage)) {
        if (v.phase == GroupCalls.Phase.Incoming) Incoming(v) else Live(v)
    }
}

@Composable
private fun Incoming(v: GroupCalls.View) {
    CallLight(v.chatHue, Modifier.fillMaxSize())
    Column(Modifier.fillMaxSize()) {
        CallHeader(title = v.chatName, large = true) {
            val from = v.from.substringBefore(' ')
            StatusLine(
                if (from.isNotBlank()) t(if (v.video) "calls.native.groupVideoFrom" else "calls.native.groupVoiceFrom", "name" to from)
                else t(if (v.video) "calls.bubble.groupVideo" else "calls.bubble.groupVoice"),
                large = true,
            )
            Spacer(Modifier.height(6.dp))
            StatusLine(t("calls.screen.encrypted"), large = false, icon = Lucide.lock)
        }
        Box(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
            CallHalo(v.chatName, v.chatHue, "", 156.dp, Beat.Incoming)
        }
        AnswerKeys(
            video = v.video,
            declineLabel = t("calls.incoming.ignore"),
            acceptLabel = t("calls.incoming.join"),
            onDecline = { GroupCalls.decline() },
            onAccept = { GroupCalls.accept() },
            onMessage = null,
        )
    }
}

@Composable
private fun Live(v: GroupCalls.View) {
    val videos by GroupCalls.videos.collectAsStateWithLifecycle()
    val local by GroupCalls.localVideo.collectAsStateWithLifecycle()
    val ended = v.phase == GroupCalls.Phase.Ended
    val now = rememberNow(v.phase == GroupCalls.Phase.Live)
    val me = ParleyApp.instance.repo.me.value
    BackHandler(enabled = !ended) { CallUi.minimised = true }
    Column(Modifier.fillMaxSize()) {
        CallHeader(
            title = v.chatName,
            large = false,
            start = { if (!ended) TopChip(Lucide.minimize2, t("calls.control.minimise")) { CallUi.minimised = true } },
            end = {
                if (!ended) TopChip(Lucide.messageSquareText, t("calls.more.message")) {
                    CallUi.minimised = true
                    ParleyApp.instance.repo.openRequest.value = v.chatId
                }
                if (!ended && v.cameraOn) TopChip(Lucide.switchCamera, t("calls.control.flip")) { GroupCalls.switchCamera() }
            },
        ) {
            StatusLine(
                when {
                    v.note.isNotEmpty() -> v.note
                    ended -> t("calls.status.ended")
                    v.phase == GroupCalls.Phase.Joining -> t("calls.status.joining")
                    v.members.isEmpty() -> t("calls.room.waiting")
                    else -> clock(now - v.since) + ", " + t("group-call.banner.count", "count" to v.members.size + 1)
                },
                large = false,
            )
        }
        // Everyone's tile, this phone's last (callTiles).
        val tiles = v.members.map { m -> Tile(m.userId, m.name.substringBefore(' '), m.name, m.hue, m.photo, videos[m.userId].takeIf { m.video }, m.muted, mirror = false) } +
            Tile("me", t("common.you"), me?.name ?: t("common.you"), me?.hue ?: 0, me?.photo ?: "", if (v.cameraOn) local else null, v.muted, mirror = true)
        Grid(tiles, Modifier.weight(1f).fillMaxWidth().padding(start = 8.dp, end = 8.dp, top = 12.dp, bottom = 4.dp))
        Island {
            IslandKey(Lucide.volume2, if (v.speaker) t("calls.control.speakerOff") else t("calls.control.speakerOn"), on = v.speaker, enabled = !ended) { GroupCalls.toggleSpeaker() }
            IslandKey(if (v.cameraOn) Lucide.video else Lucide.videoOff, if (v.cameraOn) t("calls.control.cameraOff") else t("calls.control.cameraOn"), on = v.cameraOn, enabled = !ended) {
                if (v.cameraOn) GroupCalls.toggleCamera() else CallPermissions.ask(true) { ok -> if (ok) GroupCalls.toggleCamera() }
            }
            IslandKey(if (v.muted) Lucide.micOff else Lucide.mic, if (v.muted) t("calls.control.unmute") else t("calls.control.mute"), on = v.muted, enabled = !ended) { GroupCalls.toggleMute() }
            EndKey(t("calls.control.leave"), enabled = !ended) { GroupCalls.leave() }
        }
    }
}

private data class Tile(val key: String, val label: String, val name: String, val hue: Int, val photo: String, val track: org.webrtc.VideoTrack?, val muted: Boolean, val mirror: Boolean)

/**
 * gridPlan on a phone: one column for one or two people, then two, with the first person across the top when the count is
 * odd. The rows share the height between them; past eight people the grid keeps about that size and scrolls, with the
 * top of the next row showing so it's plain there are more.
 */
@Composable
private fun Grid(tiles: List<Tile>, modifier: Modifier) {
    val n = tiles.size
    val cols = if (n <= 2) 1 else 2
    val avatar = when { n == 1 -> 96.dp; n == 2 -> 72.dp; n <= 4 -> 60.dp; else -> 48.dp }
    val rows = mutableListOf<List<Tile>>()
    var i = 0
    if (cols == 2 && n % 2 == 1) { rows += listOf(tiles[0]); i = 1 }
    while (i < n) { rows += tiles.subList(i, minOf(i + cols, n)); i += cols }
    val gap = 8.dp
    BoxWithConstraints(modifier) {
        val scroll = n > 8
        val rowH: Dp? = if (scroll) (maxHeight - gap * 4) / 4.4f else null
        Column(
            Modifier.fillMaxSize().then(if (scroll) Modifier.verticalScroll(rememberScrollState()) else Modifier),
            verticalArrangement = Arrangement.spacedBy(gap),
        ) {
            for (row in rows) {
                Row(
                    Modifier.fillMaxWidth().then(if (rowH != null) Modifier.height(rowH) else Modifier.weight(1f)),
                    horizontalArrangement = Arrangement.spacedBy(gap),
                ) {
                    for (tile in row) TileView(tile, avatar, Modifier.weight(1f).fillMaxHeight())
                }
            }
        }
    }
}

/** A tile's voice line (VoiceLine): a dotted line beside the picture, with a crossed-out microphone before it while muted. */
@Composable
private fun VoiceDots(muted: Boolean, modifier: Modifier) {
    Row(modifier, verticalAlignment = Alignment.CenterVertically) {
        if (muted) { Icon(Lucide.micOff, Dim, size = 16.dp, stroke = 2f); Spacer(Modifier.width(8.dp)) }
        Canvas(Modifier.weight(1f).height(28.dp)) {
            val d = 3.dp.toPx()
            val step = d * 2f
            var x = d / 2f
            while (x < size.width) { drawCircle(Dim.copy(alpha = 0.6f), radius = d / 2f, center = Offset(x, size.height / 2f)); x += step }
        }
    }
}

/** One person in the call (GroupTile): their picture filling the tile, or a slate card in their colour with their picture at its foot. */
@Composable
private fun TileView(tile: Tile, avatar: Dp, modifier: Modifier) {
    Box(modifier.clip(RoundedCornerShape(20.dp)).background(CallCard)) {
        if (tile.track != null) {
            VideoView(tile.track, Modifier.fillMaxSize(), mirror = tile.mirror, cover = true)
            Row(
                Modifier.fillMaxWidth().background(Brush.verticalGradient(listOf(Color.Black.copy(alpha = 0.5f), Color.Transparent))).padding(start = 12.dp, end = 12.dp, top = 10.dp, bottom = 28.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Txt(tile.label, P.type.subhead.copy(fontSize = 14.sp, fontWeight = FontWeight.SemiBold), color = Color.White, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                if (tile.muted) { Spacer(Modifier.width(6.dp)); Icon(Lucide.micOff, Color.White, size = 14.dp, stroke = 2f) }
            }
        } else {
            // A soft light in the person's colour from the foot of the tile, behind their picture.
            Canvas(Modifier.fillMaxSize()) {
                val c = Offset(size.width * 0.1f, size.height * 0.92f)
                val r = maxOf(size.width, size.height) * 0.6f
                drawCircle(Brush.radialGradient(0f to hsl(tile.hue, .45f, .40f, .24f), .55f to hsl(tile.hue, .40f, .30f, .08f), .8f to Color.Transparent, center = c, radius = r), radius = r, center = c)
            }
            Txt(
                tile.label,
                P.type.title.copy(fontSize = 20.sp, lineHeight = 24.sp, fontWeight = FontWeight.SemiBold),
                color = nameInk(tile.hue, dark = true),
                maxLines = 1,
                modifier = Modifier.align(Alignment.TopStart).padding(start = 14.dp, end = 14.dp, top = 12.dp),
            )
            Row(Modifier.align(Alignment.BottomStart).fillMaxWidth().padding(start = 12.dp, end = 14.dp, bottom = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                Avatar(tile.name, tile.hue, tile.photo, avatar)
                Spacer(Modifier.width(12.dp))
                VoiceDots(tile.muted, Modifier.weight(1f))
            }
        }
    }
}
