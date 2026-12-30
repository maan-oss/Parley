package app.parley.android.calls

import app.parley.android.ui.thread.takesTouches
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Size
import kotlin.math.PI
import kotlin.math.cos
import app.parley.android.ui.icons.Glyphs
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.layout.offset
import androidx.compose.animation.togetherWith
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
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.nameInk

/** A group call, as the website draws it (group-call-screen.tsx): its ring, then a tile for each person, and the island. */
@Composable
fun GroupCallScreen(v: GroupCalls.View) {
    Box(Modifier.fillMaxSize().takesTouches().background(Stage)) {
        // Answering, the ring fades into the call rather than cutting to it.
        androidx.compose.animation.AnimatedContent(
            v.phase == GroupCalls.Phase.Incoming,
            transitionSpec = { androidx.compose.animation.fadeIn(androidx.compose.animation.core.tween(260, delayMillis = 60)) togetherWith androidx.compose.animation.fadeOut(androidx.compose.animation.core.tween(180)) },
            label = "groupRing",
        ) { ringing -> Box(Modifier.fillMaxSize()) { if (ringing) Incoming(v) else Live(v) } }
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
        }
        Box(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
            CallHalo(v.chatName, v.chatHue, "", 156.dp, Beat.Incoming)
        }
        CallFoot(Foot.Ring) {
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
}

@Composable
private fun Live(v: GroupCalls.View) {
    val videos by GroupCalls.videos.collectAsStateWithLifecycle()
    val local by GroupCalls.localVideo.collectAsStateWithLifecycle()
    val speaking by GroupCalls.speaking.collectAsStateWithLifecycle()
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
                // A call link's room has no chat of its own.
                if (!ended && v.host.isEmpty() && ParleyApp.instance.repo.chat(v.chatId) != null) TopChip(Lucide.messageSquareText, t("calls.more.message")) {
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
        // Someone asks to be let in: their name, Deny and Approve, one at a time.
        androidx.compose.animation.AnimatedContent(v.asking.firstOrNull().takeIf { !ended }, Modifier.fillMaxWidth(), label = "asking") { who -> if (who != null) Asking(who, v.asking.size - 1) }
        // Everyone's tile, this phone's last (callTiles).
        val tiles = v.members.map { m -> Tile(m.userId, m.name.substringBefore(' '), m.name, m.hue, m.photo, videos[m.userId].takeIf { m.video }, m.muted, mirror = false, talking = m.userId in speaking && !m.muted) } +
            Tile("me", t("common.you"), me?.name ?: t("common.you"), me?.hue ?: 0, me?.photo ?: "", if (v.cameraOn) local else null, v.muted, mirror = true, talking = "me" in speaking && !v.muted)
        Grid(tiles, Modifier.weight(1f).fillMaxWidth().padding(start = 8.dp, end = 8.dp, top = 12.dp, bottom = 4.dp))
        CallFoot(Foot.Live) {
            Island {
                IslandKey(speakerIcon(v.speaker), if (v.speaker) t("calls.control.speakerOff") else t("calls.control.speakerOn"), on = v.speaker, enabled = !ended) { GroupCalls.toggleSpeaker() }
                IslandKey(Glyphs.video, if (v.cameraOn) t("calls.control.cameraOff") else t("calls.control.cameraOn"), on = v.cameraOn, enabled = !ended) {
                    if (v.cameraOn) GroupCalls.toggleCamera() else CallPermissions.ask(true) { ok -> if (ok) GroupCalls.toggleCamera() }
                }
                IslandKey(Lucide.micOff, if (v.muted) t("calls.control.unmute") else t("calls.control.mute"), on = v.muted, enabled = !ended) { GroupCalls.toggleMute() }
                EndKey(t("calls.control.leave"), enabled = !ended) { GroupCalls.leave() }
            }
        }
    }
}

@Composable
private fun Asking(userId: String, more: Int) {
    val p = androidx.compose.runtime.remember(userId) { ParleyApp.instance.repo.person(userId) }
    val name = p?.name?.ifEmpty { null } ?: t("common.someone")
    val shape = androidx.compose.foundation.shape.RoundedCornerShape(22.dp)
    androidx.compose.foundation.layout.Row(
        Modifier.padding(start = 12.dp, end = 12.dp, top = 12.dp).fillMaxWidth().clip(shape).background(CallCard).padding(start = 12.dp, end = 10.dp, top = 10.dp, bottom = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        app.parley.android.ui.components.Avatar(name, p?.hue ?: 210, p?.photo ?: "", 40.dp)
        Column(Modifier.weight(1f).padding(horizontal = 10.dp)) {
            Txt(name, P.type.body.copy(fontSize = 15.5.sp, lineHeight = 20.sp), color = Color.White, weight = androidx.compose.ui.text.font.FontWeight.SemiBold, maxLines = 1)
            Txt(if (more > 0) t("calls.request.more", "count" to more) else t("calls.request.line"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = Dim, maxLines = 1)
        }
        for ((allow, key) in listOf(false to "calls.request.deny", true to "calls.request.approve")) Box(
            Modifier.padding(start = 6.dp).clip(androidx.compose.foundation.shape.CircleShape).background(if (allow) Ink else Color.White.copy(alpha = 0.1f)).press(scaleTo = 0.95f) { GroupCalls.answerAsking(userId, allow) }.padding(horizontal = 14.dp, vertical = 9.dp),
        ) { Txt(t(key), P.type.subhead.copy(fontSize = 14.sp), color = if (allow) Stage else Color.White, weight = androidx.compose.ui.text.font.FontWeight.SemiBold, maxLines = 1) }
    }
}

private data class Tile(val key: String, val label: String, val name: String, val hue: Int, val photo: String, val track: org.webrtc.VideoTrack?, val muted: Boolean, val mirror: Boolean, val talking: Boolean = false)

/**
 * gridPlan on a phone: one column for one or two people, then two, with the first person across the top when the count is
 * odd. The rows share the height between them; past eight people the grid keeps about that size and scrolls, with the
 * top of the next row showing so it's plain there are more.
 */
@Composable
private fun Grid(tiles: List<Tile>, modifier: Modifier) {
    val n = tiles.size
    val cols = if (n <= 2) 1 else 2
    val avatar = when { n == 1 -> 112.dp; n == 2 -> 88.dp; n <= 4 -> 72.dp; else -> 56.dp }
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

/** How high each dot of a voice line rises while the person talks (group-call-screen.tsx WAVE): uneven, so it moves like a voice. */
private val WAVE = floatArrayOf(1.8f, 2.6f, 3.8f, 2.4f, 4.6f, 3.2f, 2f, 4f, 2.8f, 1.8f, 3.4f, 2.2f, 1.6f, 2.8f, 3.6f, 2.2f, 4.2f, 2.6f, 1.8f, 3f, 2.4f, 1.6f)

/**
 * A tile's voice line (VoiceLine): a dotted line across the foot of the tile, drawn edge to edge. While the person talks the
 * dots light up and rise into bars, each to its own height and in its own time, as the website's call-wave does; when they
 * stop, the bars settle back into dots.
 */
@Composable
private fun VoiceDots(talking: Boolean, modifier: Modifier) {
    val lift by animateFloatAsState(if (talking) 1f else 0f, tween(if (talking) 160 else 260), label = "voice")
    // The wave only runs while someone is talking or settling, so a quiet call draws nothing frame by frame.
    val phase = if (talking || lift > 0f) {
        val wave = rememberInfiniteTransition(label = "wave")
        wave.animateFloat(0f, (2 * PI).toFloat(), infiniteRepeatable(tween(800, easing = LinearEasing)), label = "phase").value
    } else 0f
    Canvas(modifier.height(28.dp)) {
        val d = 3.dp.toPx()
        val step = d * 2.2f
        val n = ((size.width + step - d) / step).toInt().coerceAtLeast(1)
        val start = (size.width - (n - 1) * step) / 2f
        val cy = size.height / 2f
        val ink = androidx.compose.ui.graphics.lerp(Dim.copy(alpha = 0.55f), Ink, lift)
        for (k in 0 until n) {
            // call-wave: each dot swings between its own size and WAVE times it, 0.13 s apart, over 0.8 s.
            val swing = 0.5f - 0.5f * cos(phase - k * 0.13f / 0.8f * 2f * PI.toFloat())
            val h = d * (1f + lift * (WAVE[k % WAVE.size] - 1f) * swing)
            drawRoundRect(ink, topLeft = Offset(start + k * step - d / 2f, cy - h / 2f), size = Size(d, h), cornerRadius = CornerRadius(d / 2f))
        }
    }
}

/**
 * One person in the call (GroupTile). With their camera on, their picture fills the tile with their name over its top.
 * Without it, a slate card in their colour: their name at the top, their picture in the middle (with a crossed-out
 * microphone on its corner while they're muted), and their voice as a dotted line across the foot.
 */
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
            // A soft light in the person's colour behind their picture.
            Canvas(Modifier.fillMaxSize()) {
                val c = Offset(size.width / 2f, size.height * 0.48f)
                val r = maxOf(size.width, size.height) * 0.62f
                drawCircle(Brush.radialGradient(0f to hsl(tile.hue, .45f, .40f, .26f), .55f to hsl(tile.hue, .40f, .30f, .08f), .85f to Color.Transparent, center = c, radius = r), radius = r, center = c)
            }
            Txt(
                tile.label,
                P.type.title.copy(fontSize = 17.sp, lineHeight = 21.sp, fontWeight = FontWeight.SemiBold),
                color = nameInk(tile.hue, dark = true),
                maxLines = 1,
                modifier = Modifier.align(Alignment.TopStart).padding(start = 14.dp, end = 14.dp, top = 12.dp),
            )
            Box(Modifier.align(Alignment.Center)) {
                Avatar(tile.name, tile.hue, tile.photo, avatar)
                if (tile.muted) {
                    val badge = (avatar * 0.34f).coerceIn(24.dp, 32.dp)
                    Box(
                        Modifier.align(Alignment.BottomEnd).offset(x = 2.dp, y = 2.dp).size(badge).clip(CircleShape).background(CallCard).padding(2.dp).clip(CircleShape).background(Key),
                        contentAlignment = Alignment.Center,
                    ) { Icon(Lucide.micOff, Ink, size = badge * 0.52f, stroke = 2.2f) }
                }
            }
            VoiceDots(tile.talking, Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(start = 14.dp, end = 14.dp, bottom = 10.dp))
        }
    }
}
