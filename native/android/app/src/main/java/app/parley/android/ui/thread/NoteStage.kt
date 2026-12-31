package app.parley.android.ui.thread

import android.graphics.Bitmap
import androidx.annotation.OptIn
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectTransformGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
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
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.media3.common.util.UnstableApi
import androidx.media3.ui.compose.PlayerSurface
import androidx.media3.ui.compose.SURFACE_TYPE_TEXTURE_VIEW
import app.parley.android.data.NoteTake
import app.parley.android.data.t
import app.parley.android.ui.components.LocalGlassSource
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.outOfFocus
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P

/** Two rounds, one in the other's side: both cameras in one picture. */
private val BothCameras = LineIcon("both-cameras", "M3,10.5a7.5,7.5 0 1,0 15,0a7.5,7.5 0 1,0 -15,0", "M12.8,16.8a4.2,4.2 0 1,0 8.4,0a4.2,4.2 0 1,0 -8.4,0")

/**
 * The camera of a round video message, over the chat put out of focus: a big round picture that comes up out of the key, the ring
 * around it filling over its minute. The camera's own keys stand under it. Paused, the same round plays back what there is.
 */
@OptIn(UnstableApi::class)
@Composable
internal fun NoteStage(s: RecordState, take: NoteTake, foot: () -> Float) {
    val c = P.colors
    val still = LocalReduceMotion.current
    val up = s.on && s.note
    val k by animateFloatAsState(if (up) 1f else 0f, if (still) tween(0) else if (up) Motion.springOf(0.42f, 0.18f) else Motion.springOf(0.26f), label = "noteStage")
    val shown by remember { androidx.compose.runtime.derivedStateOf { k > 0.005f } }
    if (!shown && !up) return
    val context = LocalContext.current
    // The front camera's light is the screen itself: all of it white, as bright as it goes.
    val glow = take.light && take.front && s.live
    DisposableEffect(glow) {
        val w = (context as? android.app.Activity)?.window
        val was = w?.attributes?.screenBrightness ?: -1f
        if (glow) w?.attributes = w.attributes.apply { screenBrightness = 1f }
        onDispose { if (glow) w?.attributes = w.attributes.apply { screenBrightness = was } }
    }
    val white by animateFloatAsState(if (glow) 1f else 0f, tween(260), label = "glow")
    BoxWithConstraints(Modifier.fillMaxSize()) {
        Box(
            Modifier.fillMaxSize().graphicsLayer { compositingStrategy = CompositingStrategy.ModulateAlpha; alpha = k.coerceIn(0f, 1f) }
                .outOfFocus(LocalGlassSource.current, c).background(c.background.copy(alpha = if (c.dark) 0.35f else 0.3f)).background(Color(0xFFFFF6EA).copy(alpha = 0.96f * white))
                .semantics { contentDescription = t("thread.videoNote.camera") }
                .pointerInput(Unit) { detectTapGestures { } },
        )
        val d = androidx.compose.ui.platform.LocalDensity.current
        val room = maxHeight - with(d) { foot().toDp() }
        val side: Dp = minOf(maxWidth - 40.dp, room - 210.dp, 420.dp).coerceAtLeast(180.dp)
        val full = constraints.maxHeight.toFloat()
        Box(
            Modifier.align(Alignment.TopCenter).offset { IntOffset(0, ((full - foot() - side.toPx()) / 2f + 14.dp.toPx()).toInt()) }.size(side)
                .graphicsLayer {
                    // Out of the key at the box's end, and back into it.
                    val z = 0.12f + 0.88f * k; scaleX = z; scaleY = z; alpha = (k * 1.8f).coerceIn(0f, 1f)
                    transformOrigin = TransformOrigin(0.94f, 1.45f)
                },
            contentAlignment = Alignment.Center,
        ) {
            Box(
                Modifier.fillMaxSize().padding(9.dp).clip(CircleShape).background(Color(0xFF14130F))
                    .pointerInput(take) { detectTapGestures(onDoubleTap = { if (s.live) take.flip() }, onTap = { if (s.phase == RecPhase.Review) take.look() }) }
                    .pointerInput(take) { detectTransformGestures { _, _, z, _ -> if (s.live && z != 1f) take.zoomBy(z) } },
                contentAlignment = Alignment.Center,
            ) { if (s.phase == RecPhase.Review) Played(take) else Seen(take) }
            Ring(s, take)
        }
        Row(
            Modifier.align(Alignment.BottomStart).offset { IntOffset(0, -foot().toInt()) }.padding(start = 16.dp, bottom = 12.dp)
                .graphicsLayer { compositingStrategy = CompositingStrategy.ModulateAlpha; alpha = (k * 1.6f - 0.6f).coerceIn(0f, 1f); translationY = (1f - k) * 30.dp.toPx() },
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            if (s.live) {
                LensKey(Lucide.switchCamera, t("thread.videoNote.flip"), false) { take.flip() }
                LensKey(Lucide.zap, t("thread.videoNote.light"), take.light) { take.toggleLight() }
                if (take.canBoth) LensKey(BothCameras, t("thread.videoNote.both"), take.both) { take.toggleBoth() }
            }
        }
    }
}

@Composable
private fun LensKey(icon: LineIcon, label: String, on: Boolean, onClick: () -> Unit) {
    val c = P.colors
    Box(
        Modifier.size(44.dp).then(if (on) Modifier.metal(c, CircleShape) else Modifier.glass(c, CircleShape, floating = true)).semantics { contentDescription = label; role = Role.Button }.press(scaleTo = 0.9f, haptic = true, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Icon(icon, if (on) c.metalText else c.foreground, size = 21.dp, stroke = 1.8f) }
}

/** What the camera sees; it turns over like a coin as the camera is turned round. */
@Composable
private fun Seen(take: NoteTake) {
    val turn by animateFloatAsState(if (take.front) 0f else 180f, tween(420, easing = Motion.Push), label = "turn")
    val ready by animateFloatAsState(if (take.ready) 1f else 0f, tween(260), label = "ready")
    Box(Modifier.fillMaxSize().graphicsLayer { rotationY = if (turn > 90f) turn - 180f else turn; cameraDistance = 14f * density; compositingStrategy = CompositingStrategy.ModulateAlpha; alpha = ready }) {
        val fake = NoteTake.pretend
        if (fake != null) {
            Image(fake.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
            if (take.both) Image(fake.asImageBitmap(), null, Modifier.align(Alignment.BottomEnd).padding(end = 54.dp, bottom = 54.dp).size(96.dp).clip(androidx.compose.foundation.shape.RoundedCornerShape(20.dp)), contentScale = ContentScale.Crop)
        } else take.view?.let { v -> AndroidView({ (v.parent as? android.view.ViewGroup)?.removeView(v); v }, Modifier.fillMaxSize()) }
    }
}

/** What there is so far, playing over and over. */
@OptIn(UnstableApi::class)
@Composable
private fun Played(take: NoteTake) {
    LaunchedEffect(take.pieces) { if (take.pieces.isNotEmpty() && !take.playing) take.look() }
    DisposableEffect(take) { onDispose { take.stopPlaying() } }
    val fake = NoteTake.pretend
    if (fake != null) Image(fake.asImageBitmap(), null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
    else take.player?.let { p -> RoundSurface(p) }
}

/** A player's picture filling a round place, whatever shape the picture is. */
@OptIn(UnstableApi::class)
@Composable
internal fun RoundSurface(p: androidx.media3.common.Player, onDrawn: () -> Unit = {}) {
    var ratio by remember(p) { mutableStateOf(p.videoSize.let { if (it.width > 0 && it.height > 0) it.width * it.pixelWidthHeightRatio / it.height else 1f }) }
    DisposableEffect(p) {
        val l = object : androidx.media3.common.Player.Listener {
            override fun onVideoSizeChanged(v: androidx.media3.common.VideoSize) { if (v.width > 0 && v.height > 0) ratio = v.width * v.pixelWidthHeightRatio / v.height }
            override fun onRenderedFirstFrame() = onDrawn()
        }
        p.addListener(l)
        onDispose { p.removeListener(l) }
    }
    PlayerSurface(p, Modifier.fillMaxSize().graphicsLayer { if (ratio >= 1f) scaleX = ratio else scaleY = 1f / ratio }, surfaceType = SURFACE_TYPE_TEXTURE_VIEW)
}

/** The ring around it: its minute, filling. */
@Composable
private fun Ring(s: RecordState, take: NoteTake) {
    val c = P.colors
    val ms by take.elapsedMs.collectAsState()
    val level by take.level.collectAsState()
    val swell by animateFloatAsState(if (s.live) level else 0f, tween(90), label = "ring")
    Canvas(Modifier.fillMaxSize()) {
        val w = 4.dp.toPx() + 1.5.dp.toPx() * swell
        val box = Size(size.width - 6.dp.toPx(), size.height - 6.dp.toPx())
        val at = Offset(3.dp.toPx(), 3.dp.toPx())
        drawArc(c.foreground.copy(alpha = 0.14f), 0f, 360f, false, at, box, style = Stroke(4.dp.toPx()))
        val k = if (s.phase == RecPhase.Review) take.at else (ms / NoteTake.MAX_MS.toFloat()).coerceIn(0f, 1f)
        if (k > 0f) drawArc(Brush.linearGradient(listOf(c.metalMid, c.foreground)), -90f, 360f * k, false, at, box, style = Stroke(w, cap = StrokeCap.Round))
    }
}

/** A round video paused, in the message box: its frames, those outside the cut dimmed. */
@Composable
internal fun NoteReview(s: RecordState, take: NoteTake, modifier: Modifier = Modifier) {
    val c = P.colors
    val total by take.elapsedMs.collectAsState()
    var frames by remember { mutableStateOf<List<ImageBitmap>>(emptyList()) }
    LaunchedEffect(take.pieces) { frames = take.stills(9).map(Bitmap::asImageBitmap) }
    LaunchedEffect(s.from, s.to) { take.bounds(s.from, s.to) }
    TakeReview(s, total, take.playing, if (take.playing) take.at else maxOf(take.at, s.from), onPlay = { take.look() }, onSeek = { take.seek(it) }, onCut = { }, modifier) { from, to, _ ->
        val grip = 14.dp.toPx()
        val room = size.width - 2 * grip
        val r = androidx.compose.ui.graphics.Path().apply { addRoundRect(androidx.compose.ui.geometry.RoundRect(0f, 0f, size.width, size.height, CornerRadius(12.dp.toPx()))) }
        clipPath(r) {
            drawRect(c.foreground.copy(alpha = 0.08f))
            val w = size.width / maxOf(1, frames.size)
            for ((i, f) in frames.withIndex()) {
                // Cut to fill its place, never squeezed.
                val want = w / size.height; val has = f.width / f.height.toFloat()
                val sw = if (has > want) (f.height * want).toInt() else f.width; val sh = if (has > want) f.height else (f.width / want).toInt()
                drawImage(f, IntOffset((f.width - sw) / 2, (f.height - sh) / 2), IntSize(sw.coerceAtLeast(1), sh.coerceAtLeast(1)), IntOffset((i * w).toInt(), 0), IntSize(w.toInt() + 1, size.height.toInt()))
            }
            val shade = c.background.copy(alpha = 0.72f)
            drawRect(shade, Offset.Zero, Size(from * room, size.height))
            drawRect(shade, Offset(grip * 2 + to * room, 0f), Size(size.width, size.height))
        }
    }
}
