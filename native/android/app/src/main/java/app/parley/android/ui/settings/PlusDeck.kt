package app.parley.android.ui.settings

import android.graphics.Bitmap
import app.parley.android.ui.components.glass
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import app.parley.android.ui.components.softShadow
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.runtime.mutableStateOf
import androidx.compose.foundation.layout.Spacer
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.theme.P
import app.parley.android.ui.thread.Wallpapers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.min
import kotlin.math.sin

/*
 * plus-deck.tsx and plus-perks.tsx: the stack of what Plus gives at the top of its page, a card each, dealt one after
 * another; and each benefit's own small picture for its row. The pictures are the website's own files, fetched once.
 */

/** A picture from the website's own files (a sticker, a benefit's art, a ringtone's cover), fetched once and kept. */
@Composable
internal fun SiteArt(path: String, modifier: Modifier = Modifier, contentScale: ContentScale = ContentScale.Fit) {
    val repo = ParleyApp.instance.repo
    val kept = remember(path) { repo.cachedPicture(path) }
    val bmp by produceState(kept, path) {
        // Asked for again when a request is dropped, further and further apart, so no picture stays empty.
        var wait = 400L
        while (value == null && wait < 14_000) { value = repo.picture(path, maxSide = 512); if (value == null) { kotlinx.coroutines.delay(wait); wait *= 2 } }
    }
    // One already kept is simply there; one still on its way fades in as it arrives, rather than popping in.
    val fade = remember(path) { androidx.compose.animation.core.Animatable(if (kept != null) 1f else 0f) }
    LaunchedEffect(bmp != null) { if (bmp != null && fade.value < 1f) fade.animateTo(1f, androidx.compose.animation.core.tween(240, easing = app.parley.android.ui.theme.Motion.Ease)) }
    bmp?.let { Image(remember(it) { it.asImageBitmap() }, null, modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = fade.value }, contentScale = contentScale) } ?: Box(modifier)
}

/**
 * The painted grounds behind the deck's cards (res/drawable-nodpi/plus_ground_*, made for Parley with ChatGPT, as the
 * website's public/plus-art/ground): read once off the main thread and kept, so a card never waits on one.
 */
internal object Grounds {
    private val ids = mapOf(
        "ziggy" to app.parley.android.R.drawable.plus_ground_ziggy,
        "bao" to app.parley.android.R.drawable.plus_ground_bao,
        "kiko" to app.parley.android.R.drawable.plus_ground_kiko,
        "pearl" to app.parley.android.R.drawable.plus_ground_pearl,
        "ink" to app.parley.android.R.drawable.plus_ground_ink,
    )
    private val kept = java.util.concurrent.ConcurrentHashMap<String, androidx.compose.ui.graphics.ImageBitmap>()
    fun cached(id: String) = kept[id]
    suspend fun get(id: String): androidx.compose.ui.graphics.ImageBitmap? = kept[id] ?: kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
        val res = ids[id] ?: return@withContext null
        runCatching {
            android.graphics.BitmapFactory.decodeResource(ParleyApp.instance.resources, res, android.graphics.BitmapFactory.Options().apply { inScaled = false })?.asImageBitmap()?.also { it.prepareToDraw(); kept[id] = it }
        }.getOrNull()
    }
}

/** A painted ground filling its card: there at once when kept, else fading in over the card's gradient as it is read. */
@Composable
internal fun Ground(id: String, modifier: Modifier = Modifier) {
    val first = remember(id) { Grounds.cached(id) }
    val img by produceState(first, id) { if (value == null) value = Grounds.get(id) }
    val fade = remember(id) { androidx.compose.animation.core.Animatable(if (first != null) 1f else 0f) }
    LaunchedEffect(img != null) { if (img != null && fade.value < 1f) fade.animateTo(1f, tween(260)) }
    img?.let { Image(it, null, modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = fade.value }, contentScale = ContentScale.Crop) }
}

internal val DECK = listOf("stickers", "moving", "bubbles", "colours", "portrait", "ringtones")
private val SETS = listOf(
    Triple("ziggy", "Ziggy", "plus-"),
    Triple("bao", "Bao", "plus-bao-"),
    Triple("kiko", "Kiko", "plus-kiko-"),
)
private fun setOf(id: String) = SETS.reversed().firstOrNull { id.startsWith(it.third) } ?: SETS[0]

// The sets' grounds (lib/stickers.ts PLUS_SETS): a soft light at the foot and a corner, over a three-stop wash.
private fun setGround(set: String): Brush = when (set) {
    "bao" -> Brush.linearGradient(0f to Color(0xFFFFE9D6), 0.55f to Color(0xFFFFC9A3), 1f to Color(0xFFF3A273), start = androidx.compose.ui.geometry.Offset(0f, 0f), end = androidx.compose.ui.geometry.Offset(600f, 1100f))
    "kiko" -> Brush.linearGradient(0f to Color(0xFFE7F2FF), 0.55f to Color(0xFFC9E2F0), 1f to Color(0xFF9FC6C8), start = androidx.compose.ui.geometry.Offset(0f, 0f), end = androidx.compose.ui.geometry.Offset(600f, 1100f))
    else -> Brush.linearGradient(0f to Color(0xFFEFE4FF), 0.55f to Color(0xFFD9C6FF), 1f to Color(0xFFB9A2F5), start = androidx.compose.ui.geometry.Offset(0f, 0f), end = androidx.compose.ui.geometry.Offset(600f, 1100f))
}
private fun setGlow(set: String): Color = when (set) { "bao" -> Color(0xFFFFE0B8); "kiko" -> Color(0xFFDFF5E4); else -> Color(0xFFF6D3FF) }

/** useCycle: which of n is showing, moving on every `ms` while `on`. */
@Composable
private fun cycle(n: Int, ms: Long, on: Boolean): Int {
    var at by remember { mutableIntStateOf(0) }
    // Off the front (dealt away), it goes back to its first turn once out of sight, so it shows every turn from the start
    // the next time it comes round, all of them inside the time a card stays at the front (DWELL).
    LaunchedEffect(on, n) {
        if (!on) { delay(700); at = 0; return@LaunchedEffect }
        while (n > 1) { delay(ms); at = (at + 1) % n }
    }
    return at
}

/** How long a card stays at the front: long enough for every card's own turns to go all the way round once. */
private const val DWELL = 5600L

/**
 * The stack (plus-deck.tsx): the front card a benefit, the next ones standing behind it, each a little smaller and its top showing
 * over the one before. One number runs it all, how far along the stack it is: a finger moves it, and let go (or left alone) it goes on
 * to the next whole card on one spring. The card in front goes off to the side, turning a little; the rest come forward as it does.
 */
@Composable
internal fun PlusDeck(keys: List<String>, onOpen: (String) -> Unit) {
    val n = keys.size
    if (n == 0) return
    val c = P.colors
    val at = remember { androidx.compose.animation.core.Animatable(1000f * n) }
    val scope = androidx.compose.runtime.rememberCoroutineScope()
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    val rtl = androidx.compose.ui.platform.LocalLayoutDirection.current == androidx.compose.ui.unit.LayoutDirection.Rtl
    val shown = app.parley.android.ui.components.LocalTabShown.current
    var touched by remember { mutableLongStateOf(0L) }
    var held by remember { mutableStateOf(false) }
    val glide = spring<Float>(dampingRatio = 0.9f, stiffness = 170f, visibilityThreshold = 0.0005f)
    LaunchedEffect(n, still) {
        while (n > 1 && !still) {
            delay(DWELL)
            if (held || at.isRunning || System.currentTimeMillis() - touched < 6000) continue
            scope.launch { at.animateTo(kotlin.math.round(at.value) + 1f, glide) }
        }
    }
    // The grounds read ahead, so the first card and each one dealt after it show theirs at once.
    LaunchedEffect(c.dark) { listOf("ziggy", if (c.dark) "ink" else "pearl", "bao", "kiko").forEach { Grounds.get(it) } }
    val width = min(LocalConfiguration.current.screenWidthDp * 0.74f, 300f).dp
    val base by remember { androidx.compose.runtime.derivedStateOf { kotlin.math.floor(at.value + 0.001f).toInt() } }
    val front by remember { androidx.compose.runtime.derivedStateOf { kotlin.math.round(at.value).toInt() } }
    val moving by remember { androidx.compose.runtime.derivedStateOf { abs(at.value - kotlin.math.round(at.value)) > 0.02f } }
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Box(
            Modifier.fillMaxWidth().padding(top = 34.dp).height(width * 1.2f)
                .semantics { contentDescription = t("settings.plus.title") }
                .pointerInput(n, rtl) {
                    val speed = androidx.compose.ui.input.pointer.util.VelocityTracker()
                    val px = width.toPx()
                    val sign = if (rtl) -1f else 1f
                    fun land() {
                        held = false; touched = System.currentTimeMillis()
                        val v = -sign * speed.calculateVelocity().x / px
                        val near = kotlin.math.round(at.value)
                        val to = if (abs(v) > 0.9f) (if (v > 0) kotlin.math.floor(at.value) + 1f else kotlin.math.ceil(at.value) - 1f) else near
                        scope.launch { at.animateTo(to, spring(dampingRatio = 0.9f, stiffness = 260f, visibilityThreshold = 0.0005f), initialVelocity = v) }
                    }
                    detectHorizontalDragGestures(
                        onDragStart = { held = true; speed.resetTracking() },
                        onDragEnd = { land() }, onDragCancel = { land() },
                    ) { ch, dx -> ch.consume(); speed.addPosition(ch.uptimeMillis, ch.position); scope.launch { at.snapTo(at.value - sign * dx / px) } }
                },
            contentAlignment = Alignment.TopCenter,
        ) {
            for (i in base + 3 downTo base - 1) androidx.compose.runtime.key(i) {
                val k = keys[((i % n) + n) % n]
                val shape = RoundedCornerShape(34.dp)
                Box(
                    Modifier.width(width).fillMaxHeight()
                        .graphicsLayer {
                            val d = i - at.value
                            transformOrigin = androidx.compose.ui.graphics.TransformOrigin(0.5f, 0f)
                            if (d < 0f) {
                                val o = (-d).coerceAtMost(1f)
                                translationX = (if (rtl) 1f else -1f) * o * size.width * 1.22f
                                translationY = o * 10.dp.toPx()
                                rotationZ = (if (rtl) 1f else -1f) * o * 8f
                                alpha = if (o >= 0.999f) 0f else 1f
                            } else {
                                val s = 1f - 0.075f * d
                                scaleX = s; scaleY = s
                                translationY = -13.dp.toPx() * d
                                alpha = (3f - d).coerceIn(0f, 1f)
                            }
                        }
                        .softShadow(shape, Shadow(radius = 40.dp, spread = (-20).dp, color = Color(0x660F0C1E), offset = DpOffset(0.dp, 20.dp)))
                        .clip(shape)
                        .press(scaleTo = 1f) { if (i == front) onOpen(k) }
                        .drawWithContent {
                            drawContent()
                            val d = (i - at.value).coerceIn(0f, 3f)
                            if (d > 0.01f) drawRect((if (c.dark) Color.Black else c.background).copy(alpha = (0.2f * d).coerceAtMost(0.5f)))
                        },
                ) { DeckCard(k, on = i == front && !moving && !still && shown) }
            }
        }
        // Where it is in the stack.
        Row(Modifier.padding(top = 14.dp)) {
            keys.forEachIndexed { i, _ ->
                val on = i == ((front % n) + n) % n
                val w by animateDpAsState(if (on) 16.dp else 5.dp, tween(300), label = "dot")
                Box(Modifier.height(20.dp).padding(horizontal = 3.dp), contentAlignment = Alignment.Center) {
                    Box(Modifier.width(w).height(5.dp).clip(CircleShape).background(c.foreground.copy(alpha = if (on) 0.75f else 0.2f)))
                }
            }
        }
    }
}

/** A profile photo that moves: the picture alive in its ring, over a still one of the same (plus-deck.tsx MovingCard). */
@Composable
internal fun MovingFace(on: Boolean, modifier: Modifier = Modifier) {
    val go = androidx.compose.animation.core.rememberInfiniteTransition(label = "moving")
    val clock = go.animateFloat(0f, (Math.PI * 2).toFloat(), androidx.compose.animation.core.infiniteRepeatable(tween(3400, easing = androidx.compose.animation.core.LinearEasing)), label = "clock")
    val live = animateFloatAsState(if (on) 1f else 0f, tween(500), label = "live")
    Box(modifier.clip(CircleShape), contentAlignment = Alignment.Center) {
        // The ground drifts slowly behind, and who is in it sways, breathes and turns a little.
        Box(Modifier.fillMaxSize().graphicsLayer { val a = clock.value; val k = live.value; scaleX = 1.3f; scaleY = 1.3f; translationX = sin(a) * size.width * 0.06f * k; translationY = cos(a) * size.height * 0.04f * k }) { Ground("kiko") }
        SiteArt("/stickers/still/plus-kiko-cool.webp?r=17", Modifier.fillMaxSize(0.86f).graphicsLayer {
            val a = clock.value; val k = live.value
            transformOrigin = androidx.compose.ui.graphics.TransformOrigin(0.5f, 0.95f)
            rotationZ = sin(a) * 7f * k; translationY = (size.height * 0.09f) - abs(sin(a * 2)) * size.height * 0.05f * k
            val s = 1f + 0.03f * sin(a * 2) * k; scaleX = s; scaleY = s
        })
    }
}

@Composable
private fun MovingCard(on: Boolean) {
    val c = P.colors
    val go = androidx.compose.animation.core.rememberInfiniteTransition(label = "ring")
    val turn = go.animateFloat(0f, 1f, androidx.compose.animation.core.infiniteRepeatable(tween(3400, easing = androidx.compose.animation.core.LinearEasing)), label = "turn")
    BoxWithConstraints(Modifier.fillMaxSize().background(setGround("kiko")), contentAlignment = Alignment.Center) {
        Ground("bao")
        val d = maxWidth * 0.66f
        // How far through the clip it is, drawn round it.
        Canvas(Modifier.size(d + 20.dp).offset(y = -maxHeight * 0.03f)) {
            val w = 4.dp.toPx()
            drawArc(Color.White.copy(alpha = 0.4f), 0f, 360f, false, style = androidx.compose.ui.graphics.drawscope.Stroke(w), topLeft = androidx.compose.ui.geometry.Offset(w / 2, w / 2), size = androidx.compose.ui.geometry.Size(size.width - w, size.height - w))
            if (on) drawArc(Color.White, -90f, 360f * turn.value, false, style = androidx.compose.ui.graphics.drawscope.Stroke(w, cap = androidx.compose.ui.graphics.StrokeCap.Round), topLeft = androidx.compose.ui.geometry.Offset(w / 2, w / 2), size = androidx.compose.ui.geometry.Size(size.width - w, size.height - w))
        }
        MovingFace(on, Modifier.offset(y = -maxHeight * 0.03f).size(d))
    }
}

/** The portrait header: three chats' own, stacked, each coming to the front in its turn. */
@Composable
private fun PortraitCard(on: Boolean) {
    val at = cycle(3, 1800, on)
    val c = P.colors
    BoxWithConstraints(Modifier.fillMaxSize()) {
        Ground(if (c.dark) "ink" else "pearl")
        val w = maxWidth; val h = maxHeight
        val walls = listOf("plus-lagoon", "plus-dawn", "plus-moss")
        val faces = listOf("plus-hi", "plus-bao-laughing", "plus-kiko-inLove")
        val order = (0 until 3).sortedByDescending { ((it - at) % 3 + 3) % 3 }
        for (i in order) androidx.compose.runtime.key(i) {
            val back by animateFloatAsState((((i - at) % 3 + 3) % 3).toFloat(), spring(dampingRatio = 0.86f, stiffness = 190f), label = "stack")
            Box(
                Modifier.align(Alignment.Center).width(w * 0.66f).height(h * 0.72f)
                    .graphicsLayer {
                        val s = 1f - 0.09f * back
                        scaleX = s; scaleY = s
                        rotationZ = back * (if (i % 2 == 0) 6f else -6f)
                        translationX = back * size.width * 0.08f * (if (i % 2 == 0) 1f else -1f)
                        translationY = -back * size.height * 0.045f
                    }
                    .softShadow(RoundedCornerShape(28.dp), Shadow(radius = 26.dp, spread = (-12).dp, color = Color.Black.copy(alpha = 0.4f), offset = DpOffset(0.dp, 14.dp)))
                    .clip(RoundedCornerShape(28.dp)),
            ) {
                Wallpapers.Layer(walls[i], Modifier.fillMaxSize(), maxSide = 720)
                Column(Modifier.fillMaxWidth().padding(top = h * 0.06f), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Box(Modifier.size(w * 0.3f).clip(CircleShape).background(setGround(SETS[i].first)), contentAlignment = Alignment.Center) {
                        Ground(SETS[i].first)
                        SiteArt("/stickers/still/${faces[i]}.webp?r=17", Modifier.fillMaxSize(0.84f))
                    }
                    Box(Modifier.clip(RoundedCornerShape(14.dp)).background(Color.White.copy(alpha = 0.86f)).padding(horizontal = 14.dp, vertical = 5.dp)) {
                        Txt(SETS[i].second, P.type.subhead.copy(fontSize = 13.5.sp), color = Color(0xFF1F1D1A), weight = FontWeight.SemiBold)
                    }
                }
                Column(Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(12.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Box(Modifier.fillMaxWidth(0.62f).height(20.dp).clip(RoundedCornerShape(10.dp)).background(Color.White.copy(alpha = 0.85f)))
                    Box(Modifier.align(Alignment.End).fillMaxWidth(0.5f).height(20.dp).clip(RoundedCornerShape(10.dp)).background(Color(0xFF1F1D1A)))
                }
            }
        }
    }
}

@Composable
private fun DeckCard(perk: String, on: Boolean) {
    when (perk) {
        "stickers" -> StickersCard(on)
        "bubbles" -> BubbleCard(on)
        "colours" -> ColoursCard(on)
        "ringtones" -> RingtonesCard(on)
        "wallpapers" -> WallpapersCard(on)
        "moving" -> MovingCard(on)
        "portrait" -> PortraitCard(on)
        else -> ArtCard(perk)
    }
}

private val STICKER_TURNS = listOf("plus-hi", "plus-bao-laughing", "plus-kiko-inLove", "plus-partyFace", "plus-bao-starStruck", "plus-kiko-cool")

@Composable
private fun StickersCard(on: Boolean) {
    val at = cycle(STICKER_TURNS.size, 880, on)
    val id = STICKER_TURNS[at]
    val set = setOf(id)
    BoxWithConstraints(Modifier.fillMaxSize()) {
        Crossfade(set.first, Modifier.fillMaxSize(), animationSpec = tween(700), label = "ground") { s ->
            Box(Modifier.fillMaxSize().background(setGround(s)).background(Brush.radialGradient(listOf(setGlow(s), Color.Transparent), center = androidx.compose.ui.geometry.Offset(constraints.maxWidth / 2f, constraints.maxHeight.toFloat()), radius = constraints.maxWidth * 0.9f))) {
                Ground(s)
            }
        }
        Row(Modifier.fillMaxWidth().padding(top = maxHeight * 0.09f), horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally)) {
            SETS.forEach { (sid, title, _) ->
                val lit = sid == set.first
                Box(Modifier.clip(CircleShape).background(Color.White.copy(alpha = if (lit) 0.85f else 0.3f)).padding(horizontal = 10.dp, vertical = 4.dp)) {
                    Txt(title, P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 14.sp), color = Color(0xFF2B2140).copy(alpha = if (lit) 1f else 0.6f), weight = FontWeight.SemiBold)
                }
            }
        }
        Crossfade(id, Modifier.fillMaxSize().padding(start = maxWidth * 0.12f, end = maxWidth * 0.12f, top = maxHeight * 0.22f, bottom = maxHeight * 0.06f), animationSpec = tween(260), label = "sticker") { s ->
            SiteArt("/stickers/still/$s.webp?r=17", Modifier.fillMaxSize())
        }
    }
}

@Composable
private fun ArtCard(perk: String) {
    val c = P.colors
    BoxWithConstraints(Modifier.fillMaxSize().background(Brush.linearGradient(listOf(androidx.compose.ui.graphics.lerp(c.background, c.metalTop, 0.3f), androidx.compose.ui.graphics.lerp(c.background, c.metalBottom, 0.45f)), end = androidx.compose.ui.geometry.Offset(500f, 1100f))), contentAlignment = Alignment.Center) {
        Ground(if (c.dark) "ink" else "pearl")
        Box(Modifier.fillMaxSize().background(Brush.radialGradient(listOf(c.metalMid.copy(alpha = 0.26f), Color.Transparent))))
        SiteArt("/plus-art/still/$perk.webp", Modifier.size(maxWidth * 0.74f).offset(y = -maxHeight * 0.04f))
    }
}

// Two bubbles on the Plus dawn wallpaper, as a chat shows them.
@Composable
private fun BubbleChat(big: Boolean, glass: Boolean = false) {
    val c = P.colors
    val style = P.type.body.copy(fontSize = if (big) 15.sp else 14.sp, lineHeight = if (big) 19.8.sp else 18.2.sp)
    val small = P.type.caption.copy(fontSize = 10.5.sp, lineHeight = 16.sp)
    val plain = { s: String -> s.replace(Regex("\\p{So}\uFE0F?"), "").trim() }
    Column(Modifier.fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        val inBg = if (glass) Color.White.copy(alpha = 0.72f) else c.card
        // Each bubble as wide as its words (with the time on their last line when it fits), up to 88% of the row.
        Box(Modifier.fillMaxWidth(0.88f)) {
            PreviewWords(
                plain(t("settings.appearance.previewIn")), "9:41", style, small, c.foreground, c.mutedForeground,
                Modifier.clip(RoundedCornerShape(18.dp, 18.dp, 18.dp, 6.dp)).background(inBg).padding(horizontal = if (big) 14.dp else 12.dp, vertical = 7.dp),
            )
        }
        Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.CenterEnd) {
            Box(Modifier.fillMaxWidth(0.88f), contentAlignment = Alignment.CenterEnd) {
                PreviewWords(
                    plain(t("settings.appearance.previewOut")), "9:42", style, small, Color.White, Color.White.copy(alpha = 0.65f),
                    Modifier.clip(RoundedCornerShape(18.dp, 18.dp, 6.dp, 18.dp)).background(Color(0xFF6A5CF0)).padding(horizontal = if (big) 14.dp else 12.dp, vertical = 7.dp),
                )
            }
        }
    }
}

@Composable
private fun BubbleCard(on: Boolean) {
    // plus-deck.tsx BubbleCard: a chat turning through the message styles on a Plus wallpaper, each easing into the next, and a
    // dot for each at the foot, the one showing drawn out long.
    val styles = app.parley.android.ui.theme.MESSAGE_STYLES
    val at = cycle(styles.size, 880, on)
    androidx.compose.runtime.CompositionLocalProvider(app.parley.android.ui.theme.LocalMessageLook provides app.parley.android.ui.theme.MessageLook(style = styles[at])) {
    BoxWithConstraints(Modifier.fillMaxSize()) {
        Wallpapers.Layer("plus-dawn", Modifier.fillMaxSize(), maxSide = 720)
        Box(Modifier.fillMaxWidth().padding(start = maxWidth * 0.07f, end = maxWidth * 0.07f, top = maxHeight * 0.26f)) {
            PlusDrawers.StyledChat("plain", "#6a5cf0", big = true, Modifier)
        }
        Row(Modifier.align(Alignment.BottomCenter).padding(bottom = maxHeight * 0.09f), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            styles.indices.forEach { i ->
                val k by animateFloatAsState(if (i == at) 1f else 0f, tween(500, easing = androidx.compose.animation.core.FastOutSlowInEasing), label = "b")
                Box(Modifier.width(8.dp + 16.dp * k).height(8.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.45f + 0.5f * k)))
            }
        }
    }
    }
}

private val COLOUR_TURNS = listOf("ocean" to 0xFF2563EB, "lavender" to 0xFF8A6EE0, "emerald" to 0xFF0F8A5F, "lemon" to 0xFFF2CD1D, "coral" to 0xFFEF6A50, "crimson" to 0xFFD22F3C, "rose" to 0xFFA43D78, "tide" to 0xFF2A7A84)

@Composable
private fun ColoursCard(on: Boolean) {
    val at = cycle(COLOUR_TURNS.size, 660, on)
    val c = P.colors
    val colour by androidx.compose.animation.animateColorAsState(Color(COLOUR_TURNS[at].second), tween(700), label = "colour")
    BoxWithConstraints(Modifier.fillMaxSize().background(c.surface)) {
        Ground(if (c.dark) "ink" else "pearl")
        val w = maxWidth; val h = maxHeight
        Box(Modifier.fillMaxSize().background(Brush.radialGradient(listOf(colour.copy(alpha = 0.42f), Color.Transparent), center = androidx.compose.ui.geometry.Offset(constraints.maxWidth / 2f, constraints.maxHeight * 0.45f), radius = constraints.maxWidth * 0.75f)))
        COLOUR_TURNS.forEachIndexed { i, (_, hex) ->
            val a = i.toDouble() / COLOUR_TURNS.size * Math.PI * 2 - Math.PI / 2
            val lift = i == at
            val k by animateFloatAsState(if (lift) 1.28f else 1f, spring(dampingRatio = 0.55f, stiffness = 500f), label = "dot")
            val d = w * 0.14f
            Box(
                Modifier.offset(x = w * (0.5f + cos(a).toFloat() * 0.30f) - d / 2, y = h * (0.45f + sin(a).toFloat() * 0.25f) - d / 2).size(d).scale(k)
                    .then(if (lift) Modifier.border(2.5.dp, Color(hex), CircleShape).padding(3.5.dp) else Modifier)
                    .clip(CircleShape).background(Color(hex)),
            )
        }
        // The app's button in the middle, in the colour of the moment.
        Box(
            Modifier.offset(x = w * 0.3f, y = h * 0.45f - h * 0.075f).width(w * 0.4f).height(h * 0.15f)
                .softShadow(CircleShape, Shadow(radius = 22.dp, spread = (-12).dp, color = Color.Black.copy(alpha = 0.6f), offset = DpOffset(0.dp, 10.dp)))
                .clip(CircleShape).background(Brush.verticalGradient(listOf(androidx.compose.ui.graphics.lerp(colour, Color.White, 0.25f), colour))),
            contentAlignment = Alignment.Center,
        ) { Box(Modifier.fillMaxWidth(0.55f).fillMaxHeight(0.18f).clip(CircleShape).background(Color.White.copy(alpha = 0.8f))) }
    }
}

private val COVERS = listOf("marimba" to (0xFFE2F7EC to 0xFF94D6B8), "lantern" to (0xFF26606B to 0xFF0B2A31), "kite" to (0xFFDBF2FF to 0xFF74C2F2))

@Composable
internal fun CoverTile(id: String, light: Long, deep: Long, modifier: Modifier = Modifier) {
    BoxWithConstraints(modifier) {
        // ringtone-name.ts COVER_BG: radial-gradient(130% 110% at 28% 8%, light, deep).
        Box(Modifier.fillMaxSize().background(Brush.radialGradient(listOf(Color(light), Color(deep)), center = androidx.compose.ui.geometry.Offset(constraints.maxWidth * 0.28f, constraints.maxHeight * 0.08f), radius = constraints.maxWidth * 1.3f)))
        SiteArt("/ringtones/still/$id.webp", Modifier.fillMaxSize().padding(maxWidth * 0.11f))
    }
}

@Composable
private fun RingtonesCard(on: Boolean) {
    val dark = P.colors.dark
    // The covers turn round like a carousel, each coming to the front in its turn, and the sound's bars play under them.
    val at = cycle(COVERS.size, 1700, on)
    val beat = androidx.compose.animation.core.rememberInfiniteTransition(label = "beat")
    val t by beat.animateFloat(0f, (Math.PI * 2).toFloat(), androidx.compose.animation.core.infiniteRepeatable(tween(1300, easing = androidx.compose.animation.core.LinearEasing)), label = "t")
    val live by animateFloatAsState(if (on) 1f else 0f, tween(400), label = "live")
    BoxWithConstraints(Modifier.fillMaxSize().background(Brush.linearGradient(if (dark) listOf(Color(0xFF3A2A25), Color(0xFF2A1D1A), Color(0xFF1B1311)) else listOf(Color(0xFFFFF3E0), Color(0xFFFFD9C2), Color(0xFFF4B3A1)), end = androidx.compose.ui.geometry.Offset(400f, 1200f)))) {
        val side = maxWidth * 0.44f
        val w = maxWidth; val h = maxHeight
        // Each cover's place: -1 left, 0 front, 1 right. The front one is drawn last, so it comes over the other two.
        val slots = COVERS.indices.map { i -> ((i - at - 1 + COVERS.size * 2) % COVERS.size) - 1 }
        COVERS.indices.sortedBy { if (slots[it] == 0) 1 else 0 }.forEach { i ->
            val (id, cols) = COVERS[i]
            val k by animateFloatAsState(slots[i].toFloat(), spring(dampingRatio = 0.82f, stiffness = 260f), label = "slot")
            val front = 1f - abs(k).coerceAtMost(1f)
            Box(
                Modifier.offset(x = w / 2 - side / 2 + side * 0.62f * k, y = h * 0.46f - side / 2 + side * 0.10f * abs(k))
                    .size(side).graphicsLayer { rotationZ = k * 9f; val s = 0.86f + 0.26f * front; scaleX = s; scaleY = s }
                    .softShadow(RoundedCornerShape(side * 0.26f), Shadow(radius = 30.dp, spread = (-16).dp, color = Color.Black.copy(alpha = 0.55f), offset = DpOffset(0.dp, 18.dp)))
                    .clip(RoundedCornerShape(side * 0.26f)),
            ) { CoverTile(id, cols.first, cols.second, Modifier.fillMaxSize()) }
        }
        val ink = (if (dark) Color(0xFFFFB59E) else Color(0xFFB0503A)).copy(alpha = 0.7f)
        Row(Modifier.align(Alignment.BottomCenter).padding(bottom = h * 0.11f).height(26.dp), horizontalArrangement = Arrangement.spacedBy(5.dp), verticalAlignment = Alignment.CenterVertically) {
            listOf(0.5f, 0.9f, 0.65f, 1f, 0.75f, 0.45f, 0.8f).forEachIndexed { j, base ->
                Box(Modifier.width(6.dp).fillMaxHeight().graphicsLayer {
                    val wave = 0.55f + 0.45f * kotlin.math.sin(t + j * 0.9f)
                    scaleY = (base * (1f - live) + base * wave * live).coerceIn(0.2f, 1f)
                }.clip(CircleShape).background(ink))
            }
        }
    }
}

private val WALL_TURNS = listOf("plus-moss", "plus-dawn", "plus-lagoon", "plus-nocturne")

@Composable
private fun WallpapersCard(on: Boolean) {
    val at = cycle(WALL_TURNS.size, 1320, on)
    BoxWithConstraints(Modifier.fillMaxSize()) {
        Crossfade(WALL_TURNS[at], Modifier.fillMaxSize(), animationSpec = tween(700), label = "wall") { w -> Wallpapers.Layer(w, Modifier.fillMaxSize(), maxSide = 720) }
        Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(start = maxWidth * 0.07f, end = maxWidth * 0.07f, bottom = maxHeight * 0.11f)) { BubbleChat(big = false, glass = true) }
    }
}

/** Each benefit's mark: a plain line icon, as WhatsApp's settings rows have, in the page's own ink. */
internal fun perkIcon(perk: String): app.parley.android.ui.icons.LineIcon = when (perk) {
    "stickers" -> app.parley.android.ui.icons.Lucide.sticker
    "colours" -> app.parley.android.ui.icons.Lucide.palette
    "ringtones" -> app.parley.android.ui.icons.Lucide.bellRing
    "lists" -> app.parley.android.ui.icons.Lucide.folders
    "pins" -> app.parley.android.ui.icons.Lucide.pin
    "wallpapers" -> app.parley.android.ui.icons.Lucide.wallpaper
    "bubbles" -> app.parley.android.ui.icons.Lucide.messageCircle
    "portrait" -> app.parley.android.ui.icons.Lucide.panelTop
    "moving" -> app.parley.android.ui.icons.Lucide.circleUserRound
    else -> app.parley.android.ui.icons.Lucide.sparkles
}

/** A benefit in a list: its icon alone, no picture and no coloured tile. */
@Composable
internal fun PerkMini(perk: String, big: Boolean = false) {
    val c = P.colors
    Box(Modifier.size(if (big) 56.dp else 28.dp), contentAlignment = Alignment.Center) {
        app.parley.android.ui.icons.Icon(perkIcon(perk), c.foreground, size = if (big) 30.dp else 22.dp, stroke = 1.8f)
    }
}

/** The top of a benefit's sheet: its icon, large, on a plain glass circle. */
@Composable
internal fun PerkArt(perk: String) {
    val c = P.colors
    Box(Modifier.fillMaxWidth().height(160.dp), contentAlignment = Alignment.Center) {
        // A moving photo is shown moving.
        if (perk == "moving") MovingFace(true, Modifier.size(140.dp))
        else Box(Modifier.size(96.dp).glass(c, CircleShape), contentAlignment = Alignment.Center) {
            app.parley.android.ui.icons.Icon(perkIcon(perk), c.foreground, size = 42.dp, stroke = 1.6f)
        }
    }
}

/** ringtone-name.ts COVER_BG: each ringtone's colour, light to deep. */
internal val RING_COVERS = linkedMapOf(
    "classic" to (0xFF34467EL to 0xFF141C3DL),
    "marimba" to (0xFFE2F7ECL to 0xFF94D6B8L),
    "harbour" to (0xFFE3F4FFL to 0xFF86C6EFL),
    "orbit" to (0xFF5A4CC4L to 0xFF1A1452L),
    "pebbles" to (0xFFEEF1FFL to 0xFFB8C2EEL),
    "lantern" to (0xFF26606BL to 0xFF0B2A31L),
    "parade" to (0xFFFFF5CCL to 0xFFF3C64FL),
    "kite" to (0xFFDBF2FFL to 0xFF74C2F2L),
    "carnival" to (0xFFF1E9FFL to 0xFFBBA5F1L),
    "murmur" to (0xFFFFEADBL to 0xFFF2A98CL),
    "clockwork" to (0xFF2F6264L to 0xFF0E2526L),
)

