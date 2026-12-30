package app.parley.android.ui.chats

import android.graphics.Bitmap
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableDoubleStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.drawscope.withTransform
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Txt
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext

/** The small paintings the scenes have in front of their large ones (assets/invites), read once and kept while any is on screen. */
internal object InviteArt {
    private val kept = java.util.concurrent.ConcurrentHashMap<String, Bitmap>()
    fun open(name: String): Bitmap? = kept[name] ?: runCatching { ParleyApp.instance.assets.open("invites/$name.webp").use { android.graphics.BitmapFactory.decodeStream(it) } }.getOrNull()?.also { kept[name] = it }
    fun of(scene: String): Map<String, Bitmap> = InviteDraw.ART.getValue(scene).mapNotNull { n -> open(n)?.let { n to it } }.toMap()
}

/** An invite as one is looked at: sealed until it is opened, and when that was. (invite-scene.tsx) */
internal class Invite(val scene: String, opened: Boolean) {
    /** Seconds on the scene's own clock; it stops while the page isn't on screen. */
    var clock by mutableDoubleStateOf(40.0)
    var openedAt by mutableStateOf<Double?>(if (opened) -100.0 else null)
        private set
    /** Its words are there: from a moment before it is all the way open. */
    var shown by mutableStateOf(opened)
    val fresh = !opened
    fun open() { openedAt = clock }
    val since: Double get() = openedAt?.let { clock - it } ?: -1.0

    companion object {
        private val prefs get() = ParleyApp.instance.getSharedPreferences("invites-opened", android.content.Context.MODE_PRIVATE)
        fun wasOpened(id: String) = prefs.contains(id)
        fun keepOpened(id: String) {
            val old = prefs.all.entries.sortedBy { (it.value as? Long) ?: 0L }.dropLast(199).map { it.key }
            prefs.edit().apply { old.forEach { remove(it) }; putLong(id, System.currentTimeMillis()) }.apply()
        }
    }
}

/** The scene, alive over its painting: `away` is how far the page has gone up over it. */
@Composable
internal fun InviteLayer(invite: Invite, modifier: Modifier = Modifier, away: () -> Float = { 0f }) {
    val still = LocalReduceMotion.current
    val art by produceState<Map<String, Bitmap>?>(null, invite.scene) { value = withContext(Dispatchers.IO) { InviteArt.of(invite.scene) } }
    LaunchedEffect(invite, still) {
        if (still) return@LaunchedEffect
        var last = 0L
        var slow = 0f
        var halved = false
        while (true) {
            withFrameNanos { now ->
                if (last != 0L) {
                    val dt = (now - last) / 1e9
                    invite.clock += dt.coerceIn(0.0, 0.1)
                    // A phone that can't keep up draws it every other frame from then on, evenly, and has the rest of its time for the page.
                    slow = if (dt > 0.024 && dt < 0.2) slow + 1f else (slow - 0.5f).coerceAtLeast(0f)
                    if (slow > 24f) halved = true
                }
                last = now
            }
            if (halved) withFrameNanos { }
        }
    }
    androidx.compose.foundation.Canvas(modifier.fillMaxSize().clipToBounds().graphicsLayer { alpha = 1f - away() * 0.75f }) {
        val pictures = art ?: return@Canvas
        val o = invite.since
        val dark = InviteDraw.back(invite.scene, invite.clock, o).first
        if (dark > 0f) drawRect(Color.Black.copy(alpha = dark))
        drawIntoCanvas { c ->
            val g = c.nativeCanvas
            g.save()
            g.scale(density, density)
            InviteDraw.draw(g, invite.scene, pictures, (size.width / density).toDouble(), (size.height / density).toDouble(), invite.clock, o)
            g.restore()
        }
    }
}

/** How near the painting has come: it draws back a little as it is opened, and then stays. */
internal fun Modifier.inviteBack(invite: Invite?): Modifier = if (invite == null) this else graphicsLayer { val k = (1.14 - 0.07 * InviteDraw.outCubic(invite.since / 2.6)).toFloat(); scaleX = k; scaleY = k }

/**
 * What it is hidden behind until it is tapped: the palace has its doors here (the canvas draws the others' curtain, balloons and dark),
 * and who it is from in the middle. The whole screen is the button.
 */
@Composable
internal fun InviteSeal(invite: Invite, name: String, face: @Composable () -> Unit, onOpen: () -> Unit) {
    val part = remember { Animatable(0f) }
    val words = remember { Animatable(0f) }
    val came = remember { Animatable(0f) }
    var gone by remember { mutableStateOf(false) }
    val view = androidx.compose.ui.platform.LocalView.current
    LaunchedEffect(Unit) { delay(150); came.animateTo(1f, spring(dampingRatio = 0.8f, stiffness = 210f)) }
    val opening = invite.openedAt != null
    LaunchedEffect(opening) {
        if (!opening) return@LaunchedEffect
        launch { words.animateTo(1f, tween(420, easing = CubicBezierEasing(0.3f, 0f, 0.7f, 1f))) }
        launch { delay(120); part.animateTo(1f, tween(1700, easing = CubicBezierEasing(0.45f, 0.02f, 0.18f, 1f))); gone = true }
        delay((InviteDraw.OPENS.getValue(invite.scene) * 620).toLong())
        invite.shown = true
    }
    if (gone) return
    val go = {
        if (invite.openedAt == null) {
            view.performHapticFeedback(if (android.os.Build.VERSION.SDK_INT >= 30) android.view.HapticFeedbackConstants.CONFIRM else android.view.HapticFeedbackConstants.LONG_PRESS)
            onOpen()
        }
    }
    val said = t("chats.plan.invited", "name" to name)
    val tap = t("chats.plan.tapOpen")
    Box(
        Modifier.fillMaxSize()
            .then(if (opening) Modifier else Modifier.semantics(mergeDescendants = true) { contentDescription = "$said. $tap"; role = Role.Button; onClick { go(); true } }.pointerInput(Unit) { detectTapGestures { go() } }),
    ) {
        if (invite.scene == "palace") Doors { part.value }
        Column(
            Modifier.align(Alignment.Center).padding(horizontal = 24.dp).graphicsLayer {
                val k = words.value
                alpha = came.value.coerceIn(0f, 1f) * (1f - k)
                val s = (0.94f + 0.06f * came.value) * (1f + 0.16f * k)
                scaleX = s; scaleY = s
                clip = false
            }.drawBehind {
                // A soft dark behind the words, so they read over flowers and balloons as over the night.
                val r = 300.dp.toPx()
                withTransform({ scale(1f, 0.78f, center) }) { drawCircle(Brush.radialGradient(0f to Color.Black.copy(alpha = 0.72f), 0.46f to Color.Black.copy(alpha = 0.5f), 1f to Color.Transparent, center = center, radius = r), r, center) }
            },
            horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            Box(Modifier.padding(top = if (invite.scene == "diwali") 136.dp else 0.dp), contentAlignment = Alignment.Center) {
                if (!LocalReduceMotion.current) Rings()
                face()
            }
            Txt(said, P.type.largeTitle.copy(fontSize = 27.sp, lineHeight = 31.sp, letterSpacing = (-0.7).sp, shadow = androidx.compose.ui.graphics.Shadow(Color.Black.copy(alpha = 0.5f), Offset(0f, 2f), 18f)), color = Color.White, weight = FontWeight.Bold, align = TextAlign.Center)
            Box(Modifier.height(50.dp).tile(CircleShape).padding(horizontal = 28.dp), contentAlignment = Alignment.Center) { Txt(tap, P.type.body.copy(fontSize = 16.5.sp), color = Color.White, weight = FontWeight.SemiBold) }
        }
    }
}

@Composable
private fun Rings() {
    val go = rememberInfiniteTransition(label = "seal")
    for (from in listOf(0f, 0.5f)) {
        val k by go.animateFloat(0f, 1f, infiniteRepeatable(tween(2600, easing = LinearEasing), RepeatMode.Restart), label = "ring")
        Box(Modifier.size(94.dp).graphicsLayer { val p = (k + from) % 1f; val e = 1f - (1f - p) * (1f - p); scaleX = 1f + 0.62f * e; scaleY = scaleX; alpha = 0.8f * (1f - e) }.border(1.5.dp, Color.White.copy(alpha = 0.55f), CircleShape))
    }
}

@Composable
private fun Doors(part: () -> Float) {
    val doors by produceState<Pair<Bitmap?, Bitmap?>?>(null) { value = withContext(Dispatchers.IO) { InviteArt.open("door-l") to InviteArt.open("door-r") } }
    Row(Modifier.fillMaxSize()) {
        for (left in listOf(true, false)) Box(
            Modifier.weight(1f).fillMaxHeight().graphicsLayer {
                rotationY = (if (left) -104f else 104f) * part()
                transformOrigin = TransformOrigin(if (left) 0f else 1f, 0.5f)
                cameraDistance = 22f * density
                alpha = if (part() > 0.88f) 0f else 1f
            }.background(Color(0xFF3A1026)),
        ) {
            (if (left) doors?.first else doors?.second)?.let { Image(remember(it) { it.asImageBitmap() }, null, Modifier.fillMaxSize(), contentScale = if (it.height * 0.5f > it.width) ContentScale.FillBounds else ContentScale.Crop) }
            // The light that falls in along the gap, the shade a door takes as it turns away, and the gap itself.
            Box(Modifier.fillMaxSize().drawBehind {
                val p = part()
                val lit = if (p <= 0f) 0f else (p * 5f).coerceAtMost(1f) * (1f - 0.5f * p)
                val from = if (left) size.width else 0f; val to = if (left) 0f else size.width
                if (lit > 0f) drawRect(Brush.horizontalGradient(0f to Color(0xFFFFC478).copy(alpha = 0.75f * lit), 0.12f to Color(0xFFFFA050).copy(alpha = 0.16f * lit), 0.34f to Color.Transparent, startX = from, endX = to))
                drawRect(Color.Black.copy(alpha = 0.55f * p))
                val gap = 28.dp.toPx()
                drawRect(Brush.horizontalGradient(0f to Color.Black.copy(alpha = 0.5f), 1f to Color.Transparent, startX = from, endX = if (left) from - gap else gap))
            })
        }
    }
}

/** Its music: a tune that goes round with no seam (assets/invites, scripts/invite-music.py), only while the page is in front. */
@Composable
internal fun rememberInviteMusic(scene: String?): InviteMusic {
    val music = remember(scene) { InviteMusic(scene) }
    DisposableEffect(music) { onDispose { music.stop() } }
    LaunchedEffect(music) { app.parley.android.data.Front.on.collect { music.front(it) } }
    return music
}

@androidx.annotation.OptIn(androidx.media3.common.util.UnstableApi::class)
internal class InviteMusic(private val scene: String?) {
    var on by mutableStateOf(false)
        private set
    private var player: androidx.media3.exoplayer.ExoPlayer? = null

    fun play() {
        if (scene == null || player != null) return
        runCatching {
            player = androidx.media3.exoplayer.ExoPlayer.Builder(ParleyApp.instance).build().apply {
                setAudioAttributes(androidx.media3.common.AudioAttributes.Builder().setUsage(androidx.media3.common.C.USAGE_MEDIA).setContentType(androidx.media3.common.C.AUDIO_CONTENT_TYPE_MUSIC).build(), true)
                setMediaItem(androidx.media3.common.MediaItem.fromUri("asset:///invites/$scene.m4a"))
                repeatMode = androidx.media3.common.Player.REPEAT_MODE_ONE
                volume = 0.85f
                prepare()
                play()
            }
            on = true
        }
    }
    fun stop() { on = false; player?.release(); player = null }
    fun front(yes: Boolean) { player?.playWhenReady = yes }
}

/** The music key's mark: four bars going while it plays, lying flat when it doesn't. */
@Composable
internal fun MusicBars(on: Boolean) {
    val still = LocalReduceMotion.current
    var clock by remember { mutableDoubleStateOf(0.0) }
    LaunchedEffect(on, still) { if (on && !still) { val from = withFrameNanos { it }; while (true) withFrameNanos { clock = (it - from) / 1e9 } } }
    val up = remember { Animatable(0f) }
    LaunchedEffect(on) { up.animateTo(if (on) 1f else 0f, tween(300)) }
    androidx.compose.foundation.Canvas(Modifier.width(20.dp).height(17.dp)) {
        val w = 3.dp.toPx(); val gap = (size.width - 4 * w) / 3
        for (i in 0 until 4) {
            val go = 0.63f + 0.37f * kotlin.math.sin(clock * (6.2 + i * 0.7) + i * 1.9).toFloat()
            val tall = size.height * (0.24f + (go - 0.24f) * up.value)
            drawRoundRect(Color.White.copy(alpha = 0.7f + 0.3f * up.value), Offset(i * (w + gap), (size.height - tall) / 2), androidx.compose.ui.geometry.Size(w, tall), androidx.compose.ui.geometry.CornerRadius(w / 2))
        }
    }
}

/** A name coming in word by word: each word whole, so no script's letters are pulled apart. */
@OptIn(androidx.compose.foundation.layout.ExperimentalLayoutApi::class)
@Composable
internal fun InviteWords(text: String, style: androidx.compose.ui.text.TextStyle, modifier: Modifier = Modifier) {
    val still = LocalReduceMotion.current
    val gap = androidx.compose.ui.platform.LocalDensity.current.let { d -> androidx.compose.ui.text.rememberTextMeasurer().let { m -> remember(style) { with(d) { m.measure(" ", style).size.width.toDp() } } } }
    androidx.compose.foundation.layout.FlowRow(modifier.semantics(mergeDescendants = true) { contentDescription = text }, horizontalArrangement = Arrangement.spacedBy(gap, Alignment.CenterHorizontally)) {
        text.trim().split(Regex("\\s+")).forEachIndexed { i, word ->
            val k = remember { Animatable(if (still) 1f else 0f) }
            LaunchedEffect(Unit) { delay(55L * i); k.animateTo(1f, spring(dampingRatio = 0.76f, stiffness = 150f)) }
            Txt(word, style, color = Color.White, weight = style.fontWeight, align = TextAlign.Center, modifier = Modifier.graphicsLayer { alpha = k.value.coerceIn(0f, 1f); translationY = (1f - k.value) * 26.dp.toPx() })
        }
    }
}
