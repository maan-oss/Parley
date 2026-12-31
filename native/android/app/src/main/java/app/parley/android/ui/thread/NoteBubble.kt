package app.parley.android.ui.thread

import android.net.Uri
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.media3.common.MediaItem
import androidx.media3.exoplayer.ExoPlayer
import app.parley.android.ParleyApp
import app.parley.android.data.NoteTake
import app.parley.android.data.VoicePlayer
import app.parley.android.data.t
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.clearGlass
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import uniffi.parley_core.MessageRow
import kotlin.math.PI
import kotlin.math.atan2
import kotlin.math.hypot

/** How many round videos move on screen at once without being asked to: each one is a video being decoded. */
private object Loops { var now by mutableStateOf(0); const val MOST = 2 }

/**
 * A round video message in the chat, on no bubble. In view it moves without a sound; pressed, it grows and plays from its start with
 * sound, a ring around it going round with it. A finger on the ring takes it to any moment.
 */
@Composable
internal fun NoteBubble(m: MessageRow, time: String, maxWidth: Dp, header: (@Composable () -> Unit)?, modifier: Modifier) {
    val context = LocalContext.current
    val repo = ParleyApp.instance.repo
    val media = m.media.first()
    val now by VoicePlayer.now.collectAsState()
    val mine = now?.id == m.id
    val still = LocalReduceMotion.current
    val rest = minOf(maxWidth, 208.dp)
    val side by animateDpAsState(if (mine) minOf(maxWidth, 272.dp) else rest, if (still) tween(0) else Motion.springOf(0.42f, 0.2f), label = "note")
    val poster = remember(m.metaJson) { runCatching { org.json.JSONObject(m.metaJson).optString("poster", "") }.getOrDefault("") }
    var bmp by remember(media.src) { mutableStateOf(if (poster.isEmpty()) null else repo.cachedPicture(poster)) }
    val thumb = remember(media.thumb) { if (media.thumb.isNotEmpty()) app.parley.android.data.Photos.fromDataUrl(media.thumb) else null }
    val gate = rememberGate(m, media.src, "videos", ahead = true)
    LaunchedEffect(poster) { if (bmp == null && poster.isNotEmpty()) bmp = repo.picture(poster) }
    val sending = m.mine && m.ticks == "sending"
    // Moving by itself: one of the few allowed to at once, already on the phone, and with nothing else playing.
    var loop by remember(m.id) { mutableStateOf<ExoPlayer?>(null) }
    var drawn by remember(m.id) { mutableStateOf(false) }
    val may = !still && !sending && !gate.waits && now == null && !app.parley.android.ui.theme.PowerSave.loops && NoteTake.pretend == null
    val room = loop != null || Loops.now < Loops.MOST
    LaunchedEffect(may, room) {
        if (!may) { loop?.release(); if (loop != null) Loops.now--; loop = null; drawn = false; return@LaunchedEffect }
        if (loop != null || !room) return@LaunchedEffect
        Loops.now++
        var made: ExoPlayer? = null
        try {
            kotlinx.coroutines.delay(260)
            val f = clipFile(context, media.src) ?: return@LaunchedEffect
            made = ExoPlayer.Builder(context).build().apply { volume = 0f; repeatMode = androidx.media3.common.Player.REPEAT_MODE_ALL; setMediaItem(MediaItem.fromUri(Uri.fromFile(f))); prepare(); play() }
            loop = made
        } finally { if (made == null) Loops.now-- }
    }
    DisposableEffect(m.id) { onDispose { loop?.let { it.release(); Loops.now-- }; loop = null } }
    val p = P.colors
    Column(modifier, horizontalAlignment = if (m.mine) Alignment.End else Alignment.Start) {
        if (header != null) Box(Modifier.padding(bottom = 4.dp, start = 4.dp)) { header() }
        Column(horizontalAlignment = Alignment.End) {
            Box(
                Modifier.size(side)
                    .semantics { contentDescription = t(if (mine && now?.playing == true) "thread.videoNote.pause" else "thread.videoNote.play"); onClick { VoicePlayer.toggle(m); true } }
                    .pointerInput(m.id, mine) {
                        awaitEachGesture {
                            val d = awaitFirstDown(requireUnconsumed = false)
                            val c = Offset(size.width / 2f, size.height / 2f)
                            fun turn(o: Offset): Float { val a = atan2(o.x - c.x, c.y - o.y) / (2 * PI.toFloat()); return if (a < 0) a + 1f else a }
                            val far = hypot(d.position.x - c.x, d.position.y - c.y)
                            // On the ring while it plays: the moment goes round with the finger.
                            if (mine && far > size.width / 2f - 30.dp.toPx()) {
                                d.consume()
                                var last = turn(d.position)
                                VoicePlayer.seek(m.id, last)
                                while (true) {
                                    val e = awaitPointerEvent().changes.firstOrNull { it.id == d.id } ?: break
                                    e.consume()
                                    if (!e.pressed) break
                                    // Not over the top: past the end it stays at the end.
                                    val to = turn(e.position)
                                    last = if (last > 0.8f && to < 0.3f) 0.995f else if (last < 0.2f && to > 0.7f) 0f else to
                                    VoicePlayer.seek(m.id, last)
                                }
                                return@awaitEachGesture
                            }
                            val up = withTimeoutOrNull(viewConfiguration.longPressTimeoutMillis) {
                                while (true) {
                                    val e = awaitPointerEvent().changes.firstOrNull { it.id == d.id } ?: return@withTimeoutOrNull false
                                    if (e.isConsumed || (e.position - d.position).getDistance() > viewConfiguration.touchSlop) return@withTimeoutOrNull false
                                    if (!e.pressed) { e.consume(); return@withTimeoutOrNull true }
                                }
                                @Suppress("UNREACHABLE_CODE") false
                            }
                            if (up == true && !sending) VoicePlayer.toggle(m)
                        }
                    },
                contentAlignment = Alignment.Center,
            ) {
                val inset by animateDpAsState(if (mine) 7.dp else 0.dp, Motion.springOf(0.36f), label = "inset")
                Box(Modifier.fillMaxSize().padding(inset).clip(CircleShape).background(p.muted), contentAlignment = Alignment.Center) {
                    val b = bmp ?: thumb
                    if (b != null) Image(b.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                    if (mine) VoicePlayer.player?.let { RoundSurface(it) }
                    else loop?.let { l -> Box(Modifier.fillMaxSize().graphicsLayer { alpha = if (drawn) 1f else 0f }) { RoundSurface(l) { drawn = true } } }
                    if (sending) UploadRing(m.id)
                    else if (mine && now?.loading == true) Spinner(Color.White, 26.dp)
                    else if (mine && now?.playing == false) Box(Modifier.size(54.dp).clearGlass(CircleShape), contentAlignment = Alignment.Center) { Icon(PlayMark, Color.White, size = 24.dp, filled = true) }
                    else if (gate.waits && !mine) TapToLoad(gate, "", media.size)
                }
                val ring by animateFloatAsState(if (mine) 1f else 0f, tween(220), label = "ring")
                if (ring > 0f) Canvas(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = CompositingStrategy.ModulateAlpha; alpha = ring }) {
                    val w = 3.5.dp.toPx()
                    val box = Size(size.width - w, size.height - w); val at = Offset(w / 2, w / 2)
                    drawArc(p.foreground.copy(alpha = 0.16f), 0f, 360f, false, at, box, style = Stroke(w))
                    val k = (if (mine) now?.progress ?: 0f else 0f)
                    drawArc(p.foreground, -90f, 360f * k, false, at, box, style = Stroke(w, cap = StrokeCap.Round))
                    val a = (k * 2 * PI - PI / 2).toFloat(); val r = box.width / 2
                    drawCircle(p.foreground, 6.dp.toPx(), Offset(center.x + r * kotlin.math.cos(a), center.y + r * kotlin.math.sin(a)))
                }
                // How long it is, and that it makes no sound yet; how much is left, while it plays.
                Row(
                    Modifier.align(Alignment.BottomStart).padding(start = 6.dp, bottom = 6.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.46f)).padding(horizontal = 8.dp, vertical = 3.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    val ms = if (mine) (media.durationMs - now!!.positionMs).coerceAtLeast(0) else media.durationMs
                    Txt("%d:%02d".format(ms / 60000, (ms / 1000) % 60), P.type.caption.copy(fontSize = 11.5.sp, fontFeatureSettings = "tnum"), color = Color.White, weight = FontWeight.Medium)
                    if (!mine) { Spacer(Modifier.width(4.dp)); Icon(Lucide.volumeX, Color.White, size = 12.dp, stroke = 2f) }
                }
                if (mine && now?.loading != true) {
                    val speed by VoicePlayer.speed.collectAsState()
                    Box(Modifier.align(Alignment.BottomEnd).padding(end = 6.dp, bottom = 6.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.46f)).pointerInput(Unit) { detectTapGestures(onLongPress = { speedMenu() }, onTap = { VoicePlayer.cycleSpeed() }) }.padding(horizontal = 9.dp, vertical = 3.dp)) {
                        Txt(speedText(speed), P.type.caption.copy(fontSize = 11.5.sp), color = Color.White, weight = FontWeight.SemiBold)
                    }
                }
            }
            Box(Modifier.rises().padding(end = 2.dp, top = 2.dp)) { SoftStamp(time, if (m.mine) m.ticks else null, false) }
        }
    }
}

internal fun speedText(v: Float) = if (v == 1.5f) "1.5×" else "${v.toInt()}×"

/** The speeds, and whether silences are passed over: a speed key held. */
internal fun speedMenu() {
    val at = VoicePlayer.speed.value
    app.parley.android.ui.components.Menus.show(app.parley.android.ui.components.MenuSpec(
        listOf(1f, 1.5f, 2f).map { v -> app.parley.android.ui.components.MenuItem("speed$v", speedText(v), checked = at == v) { VoicePlayer.setSpeed(v) } } +
            app.parley.android.ui.components.MenuItem("skip", t("thread.voice.skipSilence"), divider = true, checked = VoicePlayer.skipping) { VoicePlayer.setSkips(!VoicePlayer.skipping) },
    ))
}
