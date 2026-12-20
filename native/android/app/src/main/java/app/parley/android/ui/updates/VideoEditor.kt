package app.parley.android.ui.updates

import android.graphics.Bitmap
import android.media.MediaMetadataRetriever
import android.net.Uri
import android.os.Build
import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.detectTapGestures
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
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import kotlin.math.abs
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.foundation.systemGestureExclusion
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Videos
import app.parley.android.data.using
import app.parley.android.data.t
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.theme.P
import app.parley.android.ui.thread.TEXT_START
import app.parley.android.ui.thread.TextWriter
import app.parley.android.ui.thread.Typing
import app.parley.android.ui.thread.WRAP_EM
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

/*
 * status-video-editor.tsx: a video for an update, edited before it goes. The clip plays large; its filmstrip picks the
 * stretch to keep (a minute at most); the sound can be left out; HD where the stretch fits; the crop tool turns it a quarter
 * at a time, mirrors it and cuts it to a shape with a frame dragged by its corners. Words, emoji and name tags go on it
 * where they are put. Nothing is made until Share.
 */

private const val MAX_SECONDS = 60.0
private const val MAX_BYTES = 16.0 * 1024 * 1024
private const val FRAMES = 10
private const val CROP_TOP = 62f
private const val CROP_FOOT = 158f
private const val MIN_CROP = 0.14f
private const val DECOR_MAX = 24
private val ASPECTS = listOf("original", "free", "square", "9:16", "4:5", "16:9")

private data class VRect(val left: Float, val top: Float, val width: Float, val height: Float)

private fun ratioOf(a: String, rw: Float, rh: Float): Float? = when (a) {
    "free" -> null
    "original" -> rw / rh
    "square" -> 1f
    "9:16" -> 9f / 16f
    "4:5" -> 4f / 5f
    else -> 16f / 9f
}

private fun largest(r: Float, rw: Float, rh: Float, around: VRect): VRect {
    val w = min(rw, rh * r)
    val h = w / r
    val cx = around.left + around.width / 2
    val cy = around.top + around.height / 2
    return VRect((cx - w / 2).coerceIn(0f, max(0f, rw - w)), (cy - h / 2).coerceIn(0f, max(0f, rh - h)), w, h)
}

private fun same(a: VRect, b: VRect) = Math.abs(a.left - b.left) < 1 && Math.abs(a.top - b.top) < 1 && Math.abs(a.width - b.width) < 1 && Math.abs(a.height - b.height) < 1
private fun r2(v: Double) = Math.round(v * 100) / 100.0

/** The video update editor (status-composer.tsx VideoComposer). */
@OptIn(androidx.media3.common.util.UnstableApi::class)
@Composable
fun VideoStatusEditor(nav: Navigator, uri: Uri) {
    val context = LocalContext.current
    val density = LocalDensity.current.density
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val choice = remember { ShareChoice() }
    var info by remember { mutableStateOf<Videos.Info?>(null) }
    var failed by remember { mutableStateOf(false) }
    val frames = remember { mutableStateListOf<Bitmap?>() }
    LaunchedEffect(uri) {
        val i = withContext(Dispatchers.IO) { Videos.info(context, uri) }
        if (i == null || i.width <= 0) { failed = true; return@LaunchedEffect }
        info = i
        // The filmstrip: frames read along the whole clip, small.
        withContext(Dispatchers.IO) {
            runCatching {
                MediaMetadataRetriever().using { r ->
                    r.setDataSource(context, uri)
                    repeat(FRAMES) { k ->
                        val us = ((k + 0.5) / FRAMES * i.durationS * 1_000_000).toLong()
                        val f = if (Build.VERSION.SDK_INT >= 27) r.getScaledFrameAtTime(us, MediaMetadataRetriever.OPTION_CLOSEST_SYNC, 160, 160) else r.getFrameAtTime(us)
                        withContext(Dispatchers.Main) { frames.add(f) }
                    }
                }
            }
        }
    }
    val v = info
    if (v == null) {
        Box(Modifier.fillMaxSize().background(Color(0xFF0B0B0A)), contentAlignment = Alignment.Center) {
            if (failed) Txt(t("status.compose.unreadable"), P.type.callout, color = Color.White) else Spinner(Color.White)
            Box(Modifier.align(Alignment.TopStart).statusBarsPadding().padding(12.dp)) { StageButton(t("status.compose.close"), false, onClick = { nav.pop() }) { Icon(Lucide.x, it, size = 20.dp, stroke = 2f) } }
        }
        return
    }
    val W = v.width.toFloat()
    val H = v.height.toFloat()
    var turns by remember { mutableIntStateOf(0) }
    var flip by remember { mutableStateOf(false) }
    var crop by remember { mutableStateOf<VRect?>(null) }
    var aspect by remember { mutableStateOf("free") }
    var cropping by remember { mutableStateOf<Triple<Int, Boolean, Pair<VRect?, String>>?>(null) }
    var draft by remember { mutableStateOf<VRect?>(null) }
    var gridOn by remember { mutableStateOf(false) }
    var start by remember { mutableStateOf(0.0) }
    var end by remember { mutableStateOf(r2(min(v.durationS, MAX_SECONDS))) }
    var mute by remember { mutableStateOf(false) }
    var hd by remember { mutableStateOf(false) }
    var note by remember { mutableStateOf<Pair<String, Long>?>(null) }
    var caption by remember { mutableStateOf("") }
    var sending by remember { mutableStateOf(false) }
    var paused by remember { mutableStateOf(false) }
    var trimming by remember { mutableStateOf(false) }
    val decor = remember { mutableStateListOf<Decor>() }
    var decorKey by remember { mutableIntStateOf(0) }
    var picked by remember { mutableStateOf<String?>(null) }
    var writing by remember { mutableStateOf<Typing?>(null) }
    var writingKey by remember { mutableStateOf<String?>(null) }
    var look by remember { mutableStateOf(Triple("#ffffff", "plain", "sans")) }
    LaunchedEffect(note) { if (note != null) { delay(2400); note = null } }

    val rotate = (((turns % 4) + 4) % 4) * 90
    val sideways = rotate % 180 != 0
    val RW = if (sideways) H else W
    val RH = if (sideways) W else H
    val full = VRect(0f, 0f, RW, RH)
    val kept = crop ?: full
    val frame = draft ?: kept
    val len = end - start
    val hdSeconds = max(1, (MAX_BYTES / max(1.0, Videos.bytesPerSecond(kept.width.roundToInt(), kept.height.roundToInt(), true))).toInt())
    fun hdFits(seconds: Double) = seconds <= hdSeconds + 0.05
    val hdOn = hd && hdFits(len)

    // The clip playing, over and over within the stretch, quiet when muted.
    val player = remember { androidx.media3.exoplayer.ExoPlayer.Builder(context).build().apply { setMediaItem(androidx.media3.common.MediaItem.fromUri(uri)); prepare(); playWhenReady = true } }
    DisposableEffect(player) { onDispose { player.release() } }
    LaunchedEffect(mute) { player.volume = if (mute) 0f else 1f }
    LaunchedEffect(paused, writing, cropping) { player.playWhenReady = !paused && writing == null }
    LaunchedEffect(Unit) {
        while (isActive) {
            val at = player.currentPosition / 1000.0
            if (!trimming && (at >= end - 0.03 || at < start - 0.3)) player.seekTo((start * 1000).toLong())
            delay(60)
        }
    }

    fun changeStretch(s: Double, e: Double, moved: String) {
        if (hd && hdFits(len) && !hdFits(e - s)) note = t("media.editor.hdTooLong", "seconds" to hdSeconds) to System.currentTimeMillis()
        start = s; end = e
        player.seekTo(((if (moved == "end") max(s, e - 0.05) else s) * 1000).toLong())
    }
    fun toggleHd() {
        if (!hdOn && !hdFits(len)) { note = t("media.editor.hdTooLong", "seconds" to hdSeconds) to System.currentTimeMillis(); return }
        hd = !hdOn
        note = (if (hdOn) t("media.hd.hintOffTitle") else t("media.hd.hintOnTitle")) to System.currentTimeMillis()
    }
    fun openCrop() { picked = null; cropping = Triple(turns, flip, crop to aspect); draft = kept }
    fun cancelCrop() { cropping?.let { (tu, fl, ca) -> turns = tu; flip = fl; crop = ca.first; aspect = ca.second }; cropping = null; draft = null }
    fun doneCrop() {
        val d = draft ?: full
        crop = if (same(d, full)) null else VRect(d.left.roundToInt().toFloat(), d.top.roundToInt().toFloat(), d.width.roundToInt().toFloat(), d.height.roundToInt().toFloat())
        cropping = null; draft = null
    }
    fun nextSpot(): Pair<Float, Float> = 0.5f to ((decor.size % 5) - 2) * 0.06f
    fun addDecor(d: Decor) { if (decor.size >= DECOR_MAX) return; decor.add(d) }
    fun openText(key: String?) {
        picked = null
        val d = key?.let { k -> decor.firstOrNull { it.key == k } }
        writingKey = key
        val px = d?.let { (it.size * it.s).coerceIn(16f, 96f) } ?: TEXT_START
        writing = Typing(null, d?.text ?: "", d?.color ?: look.first, d?.look ?: look.second, d?.font ?: look.third, px, px)
    }

    BoxWithConstraints(Modifier.fillMaxSize().background(Color(0xFF0B0B0A)).semantics { contentDescription = t("status.newUpdate") }) {
        val stageW = constraints.maxWidth / density
        val stageH = constraints.maxHeight / density
        val view = if (cropping != null) full else kept
        // The crop tool's room: under its bar and above its shapes, each measured from the phone's own bars, so the
        // picture never runs under Cancel and Done or the shapes under the phone's buttons.
        val dens = LocalDensity.current
        val barTop = WindowInsets.statusBars.getTop(dens) / density
        val barFoot = WindowInsets.navigationBars.getBottom(dens) / density
        val cropTop = barTop + CROP_TOP
        val cropFoot = barFoot + CROP_FOOT
        val area = if (cropping != null) VRect(16f, cropTop, max(40f, stageW - 32), max(40f, stageH - cropTop - cropFoot)) else VRect(0f, 0f, stageW, stageH)
        // Writing on it: everything round the picture steps away, the words have it to themselves.
        val chrome by animateFloatAsState(if (writing != null) 0f else 1f, tween(200), label = "chrome")
        val k = min(area.width / view.width, area.height / view.height)
        val box = VRect(area.left + (area.width - view.width * k) / 2, area.top + (area.height - view.height * k) / 2, view.width * k, view.height * k)
        val glide = spring<Float>(dampingRatio = 1f, stiffness = 260f)
        val bl by animateFloatAsState(box.left, glide, label = "bl"); val bt by animateFloatAsState(box.top, glide, label = "bt")
        val bw by animateFloatAsState(box.width, glide, label = "bw"); val bh by animateFloatAsState(box.height, glide, label = "bh")
        val kk by animateFloatAsState(k, glide, label = "k")
        val vl by animateFloatAsState(view.left, glide, label = "vl"); val vt by animateFloatAsState(view.top, glide, label = "vt")
        val spin by animateFloatAsState(if (flip) -turns * 90f else turns * 90f, glide, label = "turn")

        // The clip: all of the turned picture with the crop tool open, the part kept otherwise.
        Box(
            Modifier.offset(bl.dp, bt.dp).size(bw.dp, bh.dp).then(if (cropping == null) Modifier.clip(RoundedCornerShape(0.dp)) else Modifier)
                .pointerInput(cropping != null) { detectTapGestures { if (cropping == null) { if (picked != null) picked = null else paused = !paused } } },
        ) {
            Box(Modifier.offset((-vl * kk).dp, (-vt * kk).dp).size((RW * kk).dp, (RH * kk).dp)) {
                androidx.media3.ui.compose.PlayerSurface(
                    player = player,
                    surfaceType = androidx.media3.ui.compose.SURFACE_TYPE_TEXTURE_VIEW,
                    modifier = Modifier.align(Alignment.Center).requiredSize((W * kk).dp, (H * kk).dp).graphicsLayer { rotationZ = spin; scaleX = if (flip) -1f else 1f },
                )
            }
        }
        if (cropping != null) CropFrame(frame, box, k, gridOn, RW, RH, aspect, density, { gridOn = it }) { draft = it }

        // Paused: the play button in the middle of it.
        AnimatedVisibility(paused && cropping == null && picked == null, Modifier.offset((box.left + box.width / 2 - 32).dp, (box.top + box.height / 2 - 32).dp), enter = fadeIn() + scaleIn(initialScale = 0.8f), exit = fadeOut() + scaleOut(targetScale = 0.9f)) {
            Box(Modifier.size(64.dp).glassDark(CircleShape).semantics { contentDescription = t("status.story.play"); role = Role.Button }.press(scaleTo = 0.94f) { paused = false }, contentAlignment = Alignment.Center) {
                Icon(Lucide.play, Color.White, Modifier.offset(x = 2.dp), size = 28.dp, stroke = 1.8f, filled = true)
            }
        }

        // What is put on it, on the part kept, where it is put.
        Box(Modifier.offset(box.left.dp, box.top.dp).size(box.width.dp, box.height.dp).alpha(if (cropping != null) 0f else 1f)) {
            if (cropping == null) decor.toList().forEach { item ->
                if (item.key != writingKey || writing == null) Placed(item, box.width, box.height, picked == item.key, onPick = {
                    if (item.kind == "text" && picked == item.key) openText(item.key)
                    else picked = if (picked == item.key) null else item.key
                }, onRemove = { decor.remove(item); picked = null })
            }
        }

        // The top: close and the tools, the filmstrip under them; the crop tool's own bar while it is open.
        Column(Modifier.fillMaxWidth().graphicsLayer { alpha = chrome }.background(Brush.verticalGradient(if (cropping != null) listOf(Color.Transparent, Color.Transparent) else listOf(Color.Black.copy(alpha = 0.6f), Color.Black.copy(alpha = 0.25f), Color.Transparent)))) {
            AnimatedContent(cropping != null, transitionSpec = { (fadeIn(tween(200)) + slideInVertically { -it / 8 }) togetherWith fadeOut(tween(120)) }, label = "top") { inCrop ->
                if (inCrop) Row(Modifier.fillMaxWidth().statusBarsPadding().padding(start = 12.dp, end = 12.dp, top = 4.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.weight(1f), contentAlignment = Alignment.CenterStart) {
                        Box(Modifier.height(40.dp).glassDark(CircleShape).press(scaleTo = 0.96f) { cancelCrop() }.padding(horizontal = 16.dp), contentAlignment = Alignment.Center) {
                            Txt(t("common.cancel"), P.type.body.copy(fontSize = 14.5.sp, lineHeight = 19.sp), color = Color.White, weight = FontWeight.SemiBold)
                        }
                    }
                    Txt(t("media.editor.crop"), P.type.headline.copy(fontSize = 15.sp, lineHeight = 20.sp), color = Color.White, weight = FontWeight.SemiBold)
                    Box(Modifier.weight(1f), contentAlignment = Alignment.CenterEnd) { MetalKey(t("common.done")) { doneCrop() } }
                } else Column(Modifier.fillMaxWidth().statusBarsPadding().padding(start = 12.dp, end = 12.dp, top = 12.dp, bottom = 8.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        StageButton(t("status.compose.close"), false, onClick = { nav.pop() }) { Icon(Lucide.x, it, size = 20.dp, stroke = 2f) }
                        Spacer(Modifier.weight(1f))
                        Box(Modifier.size(40.dp).then(if (hdOn) Modifier.clip(CircleShape).background(Color.White) else Modifier.glassDark(CircleShape)).semantics { contentDescription = t("media.hd.label"); role = Role.Switch }.press(scaleTo = 0.92f) { toggleHd() }, contentAlignment = Alignment.Center) {
                            Icon(Glyphs.hd, if (hdOn) Color(0xFF0D0D0C) else Color.White, size = 22.dp, stroke = 1.7f)
                        }
                        StageButton(if (mute) t("status.story.unmute") else t("status.story.mute"), false, pressed = mute, onClick = { mute = !mute }) { Icon(if (mute) Lucide.volumeX else Lucide.volume2, it, size = 19.dp, stroke = 2f) }
                        StageButton(t("media.editor.cropZoom"), false, onClick = { openCrop() }) { Icon(Lucide.crop, it, size = 19.dp, stroke = 2f) }
                        StageButton(t("thread.emoji.stickers"), false, enabled = decor.size < DECOR_MAX, onClick = {
                            picked = null
                            stickerTray("dusk", mentionOff = decor.count { it.kind == "mention" } >= 10, stickers = false) { pick ->
                                decorKey++
                                val (x, dy) = nextSpot()
                                if (pick.startsWith("@")) {
                                    val p = repo.person(pick.substring(1)) ?: return@stickerTray
                                    addDecor(Decor("d$decorKey", "mention", id = p.id, name = p.name).also { it.x = x; it.dy = dy })
                                } else addDecor(Decor("d$decorKey", "emoji", e = pick).also { it.x = x; it.dy = dy })
                            }
                        }) { Icon(Lucide.sticker, it, size = 19.dp, stroke = 1.8f) }
                        StageButton(t("media.editor.addText"), false, enabled = decor.size < DECOR_MAX, onClick = { openText(null) }) { Icon(Lucide.type, it, size = 19.dp, stroke = 2f) }
                    }
                    ClipTrimmer(v.durationS, MAX_SECONDS, start, end, frames, rotate, flip, { player.currentPosition / 1000.0 }, onHold = { held ->
                        // While an end is pulled the picture jumps to the nearest key frame, quick enough to keep up with the
                        // finger; let go, it lands on the exact moment.
                        trimming = held
                        player.setSeekParameters(if (held) androidx.media3.exoplayer.SeekParameters.CLOSEST_SYNC else androidx.media3.exoplayer.SeekParameters.EXACT)
                        if (!held) player.seekTo((start * 1000).toLong())
                    }) { s, e, moved -> changeStretch(s, e, moved) }
                    if (v.durationS > MAX_SECONDS + 0.5) Txt(t("media.editor.trimLong", "max" to MAX_SECONDS.toInt()), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = Color.White.copy(alpha = 0.7f), align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 4.dp))
                }
            }
            // A note for a moment under the bar: HD on or off, or how long a clip HD fits.
            Box(Modifier.fillMaxWidth().padding(top = 4.dp), contentAlignment = Alignment.Center) { HdNote(note?.first) }
        }

        // The foot: the caption, Share and who sees it; the crop tool's shapes and turns while it is open.
        Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().graphicsLayer { alpha = chrome }.background(Brush.verticalGradient(if (cropping != null) listOf(Color.Transparent, Color.Transparent) else listOf(Color.Transparent, Color.Black.copy(alpha = 0.4f), Color.Black.copy(alpha = 0.75f)))).imePadding().navigationBarsPadding()) {
            AnimatedContent(cropping != null, transitionSpec = { (fadeIn(tween(200)) + slideInVertically { it / 6 }) togetherWith fadeOut(tween(120)) }, label = "foot") { inCrop ->
                if (inCrop) Column(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, bottom = 6.dp, top = 14.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(14.dp)) {
                    Shapes(aspect, RW, RH) { a ->
                        aspect = a
                        ratioOf(a, RW, RH)?.let { r -> draft = largest(r, RW, RH, frame) }
                    }
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        RoundTool(Lucide.rotateCw, t("media.editor.rotate"), false) {
                            val was = frame
                            turns += if (flip) -1 else 1
                            draft = VRect(RH - (was.top + was.height), was.left, was.height, was.width)
                            aspect = when (aspect) { "9:16" -> "16:9"; "16:9" -> "9:16"; "4:5" -> "free"; else -> aspect }
                        }
                        RoundTool(Lucide.flipHorizontal, t("media.editor.flip"), flip) { flip = !flip; draft = frame.copy(left = RW - (frame.left + frame.width)) }
                        val changed = rotate != 0 || flip || !same(frame, full)
                        Box(Modifier.padding(start = 8.dp).height(40.dp).alpha(if (changed) 1f else 0.35f).clip(CircleShape).press(enabled = changed, scaleTo = 0.96f) {
                            val r = ((turns % 4) + 4) % 4
                            turns = if (r <= 2) turns - r else turns + (4 - r)
                            flip = false; aspect = "free"; draft = VRect(0f, 0f, W, H)
                        }.padding(horizontal = 16.dp), contentAlignment = Alignment.Center) {
                            Txt(t("media.editor.reset"), P.type.body.copy(fontSize = 14.sp, lineHeight = 18.sp), color = Color.White.copy(alpha = 0.85f), weight = FontWeight.SemiBold)
                        }
                    }
                } else Column(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, bottom = 14.dp, top = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        Box(Modifier.weight(1f).height(48.dp).glassDark(CircleShape).padding(horizontal = 20.dp), contentAlignment = Alignment.CenterStart) {
                            if (caption.isEmpty()) Txt(t("status.compose.captionPlaceholder"), P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), color = Color.White.copy(alpha = 0.55f), maxLines = 1)
                            BasicTextField(
                                caption, { if (it.length <= 700) caption = it },
                                textStyle = P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp, color = Color.White), cursorBrush = SolidColor(Color.White), singleLine = true,
                                keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences, imeAction = ImeAction.Done),
                                modifier = Modifier.fillMaxWidth().semantics { contentDescription = t("status.compose.caption") },
                            )
                        }
                        if (sending) Box(Modifier.size(52.dp), contentAlignment = Alignment.Center) { Spinner(Color.White, 22.dp) }
                        else ShareButton(t("status.compose.shareVideo"), true, false, later = choice.at != null) {
                            sending = true
                            player.playWhenReady = false
                            val edit = Videos.Edit(start, end, rotate, flip, crop?.let { android.graphics.RectF(it.left, it.top, it.left + it.width, it.top + it.height) }, mute)
                            val words = caption.trim()
                            val placed = decor.toList()
                            val later = choice.at
                            scope.launch {
                                val made = Videos.prepareEdited(context, uri, edit, hdOn)
                                if (made == null) { sending = false; Toasts.show(t("errors.status.videoEditFailed")); return@launch }
                                val extra = JSONObject()
                                if (placed.isNotEmpty()) extra.put("decor", JSONArray(placed.map { it.json() }))
                                val tags = placed.filter { it.kind == "mention" }
                                if (tags.isNotEmpty()) extra.put("mentions", JSONArray(tags.take(10).map { JSONObject().put("id", it.id).put("name", it.name) }))
                                val problem = repo.postEditedVideoStatus(made, words, choice.into(extra))
                                if (problem == null) {
                                    nav.pop()
                                    if (later != null) Toasts.show(t("status.schedule.booked", "when" to scheduleWhen(later)))
                                } else { sending = false; Toasts.show(problem) }
                            }
                        }
                    }
                    AudienceChips(choice, false)
                }
            }
        }

        writing?.let { w ->
            TextWriter(w, stageW) {
                val ty = writing ?: return@TextWriter
                writing = null
                look = Triple(ty.color, ty.style, ty.font)
                val text = ty.value.text.trimEnd().trimStart('\n')
                val existing = writingKey?.let { k -> decor.firstOrNull { it.key == k } }
                writingKey = null
                if (text.isEmpty()) { existing?.let { decor.remove(it) }; return@TextWriter }
                val padX = if (ty.style == "box") 0.42f else 0.12f
                val writeMax = max(ty.px * 2, min(WRAP_EM * ty.px, stageW - 48 - padX * 2 * ty.px))
                val grow = (box.width.takeIf { it > 0 } ?: 360f) / 360f
                if (existing != null) {
                    existing.text = text; existing.color = ty.color; existing.look = ty.style; existing.font = ty.font
                    existing.wrap = (writeMax / ty.px)
                    if (ty.px != ty.startPx) existing.size = ty.px / (existing.s * grow)
                    return@TextWriter
                }
                decorKey++
                addDecor(Decor("d$decorKey", "text").also {
                    it.text = text; it.color = ty.color; it.look = ty.style; it.font = ty.font
                    it.size = ty.px / grow; it.wrap = writeMax / ty.px; it.x = 0.5f; it.dy = 0f
                })
            }
        }
    }
    BackHandler {
        when {
            cropping != null -> cancelCrop()
            picked != null -> picked = null
            else -> nav.pop()
        }
    }
}

@Composable
private fun HdNote(text: String?) {
    AnimatedVisibility(text != null, enter = fadeIn() + slideInVertically { -it / 4 }, exit = fadeOut()) {
        var last by remember { mutableStateOf("") }
        if (text != null) last = text
        Row(Modifier.glassDark(CircleShape).padding(start = 12.dp, end = 16.dp, top = 8.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Icon(Glyphs.hd, Color.White, size = 18.dp, stroke = 1.8f)
            Txt(last, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = Color.White, weight = FontWeight.SemiBold)
        }
    }
}

@Composable
private fun MetalKey(label: String, onClick: () -> Unit) {
    Box(
        Modifier.height(40.dp).clip(CircleShape).background(Brush.verticalGradient(0f to Color.White, 0.55f to Color(0xFFECECEC), 1f to Color(0xFFBDBDBD))).press(scaleTo = 0.96f, onClick = onClick).padding(horizontal = 20.dp),
        contentAlignment = Alignment.Center,
    ) { Txt(label, P.type.body.copy(fontSize = 14.5.sp, lineHeight = 19.sp), color = Color(0xFF1F1D1A), weight = FontWeight.SemiBold) }
}

// A round tool on the crop tool's foot: 44 across, white when on.
@Composable
private fun RoundTool(icon: LineIcon, label: String, on: Boolean, onClick: () -> Unit) {
    Box(
        Modifier.size(44.dp).clip(CircleShape).background(if (on) Color.White else Color.White.copy(alpha = 0.08f)).semantics { contentDescription = label; role = Role.Button }.press(scaleTo = 0.92f, onClick = onClick),
        contentAlignment = Alignment.Center,
    ) { Icon(icon, if (on) Color(0xFF0D0D0C) else Color.White, size = 20.dp, stroke = 2f) }
}

// The shapes a crop can take: the clip's own, free, square, 9:16, 4:5 and 16:9, the one in use lit in metal.
@Composable
private fun Shapes(value: String, rw: Float, rh: Float, onChange: (String) -> Unit) {
    val at = ASPECTS.indexOf(value).coerceAtLeast(0)
    val slide = animateFloatAsState(at.toFloat(), spring(dampingRatio = 0.85f, stiffness = 420f), label = "shape")
    BoxWithConstraints(Modifier.widthIn(max = 420.dp).fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(Color.White.copy(alpha = 0.06f)).padding(6.dp)) {
        val cell = (maxWidth - 4.dp * 5) / 6
        Box(Modifier.offset { IntOffset(((cell + 4.dp) * slide.value).roundToPx(), 0) }.size(cell, 58.dp).clip(RoundedCornerShape(16.dp)).background(Brush.verticalGradient(0f to Color.White, 0.55f to Color(0xFFECECEC), 1f to Color(0xFFBDBDBD))))
        Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
            ASPECTS.forEach { a ->
                val on = a == value
                val ink = if (on) Color(0xFF0D0D0C) else Color.White.copy(alpha = 0.8f)
                val r = ratioOf(a, rw, rh)
                Column(
                    Modifier.width(cell).height(58.dp).clip(RoundedCornerShape(16.dp)).semantics { role = Role.RadioButton }.press(scaleTo = 0.96f) { onChange(a) },
                    horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterVertically),
                ) {
                    Box(Modifier.size(22.dp), contentAlignment = Alignment.Center) {
                        if (r != null) {
                            val (gw, gh) = if (r >= 1) 22f to max(8f, 22f / r) else max(8f, 22f * r) to 22f
                            Box(Modifier.size(gw.dp, gh.dp).clip(RoundedCornerShape(4.dp)).background(ink.copy(alpha = ink.alpha * 0.9f)))
                        } else Canvas(Modifier.size(20.dp)) {
                            val s = size.width / 20f
                            val st = Stroke(2.2f * s, cap = androidx.compose.ui.graphics.StrokeCap.Round)
                            fun l(vararg p: Float) { val path = androidx.compose.ui.graphics.Path(); path.moveTo(p[0] * s, p[1] * s); for (i in 2 until p.size step 2) path.lineTo(p[i] * s, p[i + 1] * s); drawPath(path, ink, style = st) }
                            l(2f, 7f, 2f, 2f, 7f, 2f); l(13f, 2f, 18f, 2f, 18f, 7f); l(18f, 13f, 18f, 18f, 13f, 18f); l(7f, 18f, 2f, 18f, 2f, 13f)
                        }
                    }
                    val name = when (a) { "original" -> t("thread.wallpaper.bubble.original"); "free" -> t("media.editor.aspect.free"); "square" -> t("media.editor.aspect.square"); else -> a }
                    Txt(name, P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 12.sp), color = ink, weight = FontWeight.SemiBold, maxLines = 1)
                }
            }
        }
    }
}

// The crop frame over the whole turned picture: dims what is cut off; its body moves, its corners size it.
@Composable
private fun CropFrame(frame: VRect, box: VRect, k: Float, grid: Boolean, rw: Float, rh: Float, aspect: String, density: Float, onGrid: (Boolean) -> Unit, onChange: (VRect) -> Unit) {
    val least = MIN_CROP * min(rw, rh)
    val ratio = ratioOf(aspect, rw, rh)
    fun resize(from: VRect, part: String, dx: Float, dy: Float): VRect {
        val west = part == "nw" || part == "sw"
        val north = part == "nw" || part == "ne"
        val ax = if (west) from.left + from.width else from.left
        val ay = if (north) from.top + from.height else from.top
        val roomX = if (west) ax else rw - ax
        val roomY = if (north) ay else rh - ay
        var w = ((if (west) -dx else dx) + from.width).coerceIn(least, max(least, roomX))
        var h = ((if (north) -dy else dy) + from.height).coerceIn(least, max(least, roomY))
        if (ratio != null) {
            if (w / h > ratio) h = w / ratio else w = h * ratio
            val most = min(roomX, roomY * ratio)
            val fewest = min(most, max(least, least * ratio))
            w = w.coerceIn(fewest, max(fewest, most))
            h = w / ratio
        }
        return VRect(if (west) ax - w else ax, if (north) ay - h else ay, w, h)
    }
    val left = box.left + frame.left * k
    val top = box.top + frame.top * k
    val w = frame.width * k
    val h = frame.height * k
    Box(Modifier.fillMaxSize().pointerInput(frame, k, aspect) {
        awaitEachGesture {
            val down = awaitFirstDown()
            val p = Offset(down.position.x / density, down.position.y / density)
            val reach = 22f
            val corners = listOf("nw" to Offset(left, top), "ne" to Offset(left + w, top), "sw" to Offset(left, top + h), "se" to Offset(left + w, top + h))
            val part = corners.firstOrNull { Math.abs(it.second.x - p.x) <= reach && Math.abs(it.second.y - p.y) <= reach }?.first
                ?: if (p.x in left..(left + w) && p.y in top..(top + h)) "move" else return@awaitEachGesture
            down.consume()
            onGrid(true)
            val from = frame
            while (true) {
                val ev = awaitPointerEvent()
                val c = ev.changes.firstOrNull { it.id == down.id } ?: break
                if (!c.pressed) break
                val dx = (c.position.x - down.position.x) / density / k
                val dy = (c.position.y - down.position.y) / density / k
                onChange(if (part == "move") from.copy(left = (from.left + dx).coerceIn(0f, rw - from.width), top = (from.top + dy).coerceIn(0f, rh - from.height)) else resize(from, part, dx, dy))
                c.consume()
            }
            onGrid(false)
        }
    }) {
        Canvas(Modifier.fillMaxSize()) {
            val d = density
            val x = left * d; val y = top * d; val ww = w * d; val hh = h * d
            val dim = Color.Black.copy(alpha = 0.58f)
            drawRect(dim, Offset.Zero, Size(size.width, y))
            drawRect(dim, Offset(0f, y + hh), Size(size.width, size.height - y - hh))
            drawRect(dim, Offset(0f, y), Size(x, hh))
            drawRect(dim, Offset(x + ww, y), Size(size.width - x - ww, hh))
            drawRect(Color.White.copy(alpha = 0.9f), Offset(x, y), Size(ww, hh), style = Stroke(1f * d))
            if (grid) for (i in 1..2) {
                drawLine(Color.White.copy(alpha = 0.45f), Offset(x + ww * i / 3, y), Offset(x + ww * i / 3, y + hh), d)
                drawLine(Color.White.copy(alpha = 0.45f), Offset(x, y + hh * i / 3), Offset(x + ww, y + hh * i / 3), d)
            }
            val arm = 22f * d; val t3 = 3f * d
            fun corner(px: Float, py: Float, sx: Float, sy: Float) {
                val ox = px - sx * t3; val oy = py - sy * t3
                drawRect(Color.White, Offset(min(ox, ox + sx * arm), min(oy, oy + sy * t3)), Size(arm, t3))
                drawRect(Color.White, Offset(min(ox, ox + sx * t3), min(oy, oy + sy * arm)), Size(t3, arm))
            }
            corner(x, y, 1f, 1f); corner(x + ww, y, -1f, 1f); corner(x, y + hh, 1f, -1f); corner(x + ww, y + hh, -1f, -1f)
        }
    }
}

/** clip-trimmer.tsx: the filmstrip, with the stretch kept framed in white, its ends dragged, its body slid. */
@Composable
private fun ClipTrimmer(duration: Double, maxS: Double, start: Double, end: Double, frames: List<Bitmap?>, turn: Int, flip: Boolean, playhead: () -> Double, onHold: (Boolean) -> Unit = {}, onChange: (Double, Double, String) -> Unit) {
    val span = max(0.5, min(maxS, duration))
    fun clampStretch(s0: Double, e0: Double, part: String): Pair<Double, Double> {
        var s = s0; var e = e0
        if (part == "move") {
            val l = e - s
            s = s.coerceIn(0.0, max(0.0, duration - l))
            return r2(s) to r2(s + l)
        }
        if (part == "start") s = min(maxOf(0.0, s, e - span), e - 0.5) else e = max(minOf(duration, e, s + span), s + 0.5)
        return r2(max(0.0, s)) to r2(min(duration, e))
    }
    var now by remember { mutableFloatStateOf(0f) }
    var holding by remember { mutableStateOf(false) }
    val holdNow by rememberUpdatedState(onHold)
    val changeNow by rememberUpdatedState(onChange)
    // Read about as often as the screen draws, so the line moves with the picture rather than in steps.
    LaunchedEffect(Unit) { while (true) { now = playhead().toFloat(); delay(16) } }
    val length = Math.round((end - start) * 10) / 10.0
    Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 2.dp), verticalAlignment = Alignment.CenterVertically) {
            val small = P.type.caption.copy(fontSize = 12.sp, lineHeight = 15.sp, fontFeatureSettings = "tnum")
            Txt(t("thread.trim.seconds", "seconds" to fmt1(start)), small, color = Color.White.copy(alpha = 0.6f), weight = FontWeight.Medium)
            Spacer(Modifier.weight(1f))
            Box(Modifier.clip(CircleShape).background(Color.White.copy(alpha = 0.12f)).padding(horizontal = 8.dp, vertical = 2.dp)) {
                Txt(t("thread.trim.length", "seconds" to fmt1(length)), small, color = Color.White, weight = FontWeight.SemiBold)
            }
            Spacer(Modifier.weight(1f))
            Txt(t("thread.trim.seconds", "seconds" to fmt1(duration)), small, color = Color.White.copy(alpha = 0.6f), weight = FontWeight.Medium)
        }
        val startNow by rememberUpdatedState(start)
        val endNow by rememberUpdatedState(end)
        BoxWithConstraints(
            Modifier.fillMaxWidth().height(56.dp)
                // The phone's back swipe stays off the strip, so pulling an end in from the screen's edge trims, not leaves.
                .systemGestureExclusion()
                .clip(RoundedCornerShape(14.dp)).background(Color.White.copy(alpha = 0.08f))
                // One gesture for the whole strip, kept across the changes it makes (it used to start over on every step of
                // a drag, so an end barely moved): the nearer end within reach is taken, else the stretch itself slides.
                .pointerInput(duration) {
                    val width = size.width.toFloat()
                    awaitEachGesture {
                        val down = awaitFirstDown()
                        val sx = width * (startNow / max(0.001, duration)).toFloat()
                        val ex = width * (endNow / max(0.001, duration)).toFloat()
                        val reach = 30.dp.toPx()
                        val x = down.position.x
                        val toStart = abs(x - sx)
                        val toEnd = abs(x - ex)
                        val part = when {
                            toStart <= reach && (toStart < toEnd || x < sx) -> "start"
                            toEnd <= reach -> "end"
                            x > sx && x < ex -> "move"
                            else -> return@awaitEachGesture
                        }
                        down.consume()
                        val s0 = startNow; val e0 = endNow
                        holding = true; holdNow(true)
                        try {
                            while (true) {
                                val ev = awaitPointerEvent()
                                val ch = ev.changes.firstOrNull { it.id == down.id } ?: break
                                if (!ch.pressed) break
                                val dt = (ch.position.x - down.position.x) * duration / max(1f, width)
                                val (ns, ne) = when (part) { "move" -> clampStretch(s0 + dt, e0 + dt, part); "start" -> clampStretch(s0 + dt, e0, part); else -> clampStretch(s0, e0 + dt, part) }
                                changeNow(ns, ne, part)
                                ch.consume()
                            }
                        } finally { holding = false; holdNow(false) }
                    }
                },
        ) {
            val wPx = constraints.maxWidth.toFloat()
            fun pct(sec: Double) = (sec / max(0.001, duration)).toFloat()
            Row(Modifier.fillMaxSize()) {
                repeat(FRAMES) { i ->
                    Box(Modifier.weight(1f).fillMaxHeight().background(Color.White.copy(alpha = 0.06f)).clip(RoundedCornerShape(0.dp))) {
                        frames.getOrNull(i)?.let { b ->
                            val img = remember(b) { b.asImageBitmap() }
                            // Each frame fades in as it is read, rather than popping in.
                            val inK = remember(b) { androidx.compose.animation.core.Animatable(0f) }
                            LaunchedEffect(b) { inK.animateTo(1f, androidx.compose.animation.core.tween(240)) }
                            Image(img, null, contentScale = ContentScale.Crop, modifier = Modifier.fillMaxSize().graphicsLayer {
                                alpha = inK.value
                                rotationZ = if (flip) -turn.toFloat() else turn.toFloat(); scaleX = (if (flip) -1f else 1f) * (if (turn % 180 != 0) 1.8f else 1f); scaleY = if (turn % 180 != 0) 1.8f else 1f
                            })
                        }
                    }
                }
            }
            // The frame: its body moves the stretch, its sides change its ends.
            val fx = wPx * pct(start); val fw = wPx * (pct(end) - pct(start))
            // Outside the kept stretch the filmstrip dims, right up to the frame's round corners: none of the clip shows
            // bright in the little gaps round them.
            Canvas(Modifier.fillMaxSize()) {
                val cut = androidx.compose.ui.graphics.Path().apply {
                    fillType = androidx.compose.ui.graphics.PathFillType.EvenOdd
                    addRect(androidx.compose.ui.geometry.Rect(0f, 0f, size.width, size.height))
                    addRoundRect(androidx.compose.ui.geometry.RoundRect(fx, 0f, fx + fw, size.height, androidx.compose.ui.geometry.CornerRadius(14.dp.toPx())))
                }
                drawPath(cut, Color.Black.copy(alpha = 0.6f))
            }
            // Where it is playing (out of the way while an end is held: the picture is finding the new place).
            val d = LocalDensity.current.density
            val headK by animateFloatAsState(if (holding) 0f else 1f, tween(160), label = "head")
            Box(Modifier.graphicsLayer { translationX = wPx * (now / max(0.001, duration).toFloat()).coerceIn(0f, 1f) - d; alpha = headK }.padding(vertical = 4.dp).width(2.dp).fillMaxHeight().clip(CircleShape).background(Color.White))
            Box(
                Modifier.offset(x = (fx / d).dp).width((fw / d).dp).fillMaxHeight().border(3.dp, Color.White, RoundedCornerShape(14.dp)),
            ) {
                listOf("start", "end").forEach { part ->
                    Box(
                        Modifier.align(if (part == "start") Alignment.CenterStart else Alignment.CenterEnd).width(14.dp).fillMaxHeight()
                            .clip(if (part == "start") RoundedCornerShape(topStart = 14.dp, bottomStart = 14.dp) else RoundedCornerShape(topEnd = 14.dp, bottomEnd = 14.dp)).background(Color.White)
                            .semantics { contentDescription = if (part == "start") t("thread.trim.start") else t("thread.trim.end") },
                        contentAlignment = Alignment.Center,
                    ) { Box(Modifier.size(3.dp, 20.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.35f))) }
                }
            }
        }
    }
}

private fun fmt1(v: Double): String = (Math.round(v * 10) / 10.0).let { if (it == Math.floor(it)) it.toInt().toString() else it.toString() }
