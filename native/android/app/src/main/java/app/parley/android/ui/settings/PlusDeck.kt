package app.parley.android.ui.settings

import android.graphics.Bitmap
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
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
import androidx.compose.ui.draw.dropShadow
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
    val bmp by produceState(kept, path) { if (value == null) value = repo.picture(path, maxSide = 512) }
    // One already kept is simply there; one still on its way fades in as it arrives, rather than popping in.
    val fade = remember(path) { androidx.compose.animation.core.Animatable(if (kept != null) 1f else 0f) }
    LaunchedEffect(bmp != null) { if (bmp != null && fade.value < 1f) fade.animateTo(1f, androidx.compose.animation.core.tween(240, easing = app.parley.android.ui.theme.Motion.Ease)) }
    bmp?.let { Image(remember(it) { it.asImageBitmap() }, null, modifier.graphicsLayer { alpha = fade.value }, contentScale = contentScale) } ?: Box(modifier)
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
    img?.let { Image(it, null, modifier.fillMaxSize().graphicsLayer { alpha = fade.value }, contentScale = ContentScale.Crop) }
}

internal val DECK = listOf("stickers", "looks", "bubbles", "colours", "ringtones", "wallpapers")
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
    LaunchedEffect(on, n) { while (on && n > 1) { delay(ms); at = (at + 1) % n } }
    return at
}

/** The stack: the front card a benefit, two more showing a little at its foot; it deals itself while it is left alone. */
@Composable
internal fun PlusDeck(keys: List<String>, onOpen: (String) -> Unit) {
    val n = keys.size
    // Endless: the cards go round and round, so a deal always moves one card on (from the last to the first too) and never
    // runs back past every card in between. It starts on a page that is the first card.
    val laps = 2000
    val pager = rememberPagerState(initialPage = if (n > 0) (laps / 2) * n else 0) { if (n > 1) n * laps else n }
    var touched by remember { mutableLongStateOf(0L) }
    // It deals itself: one loop for as long as the deck is on screen. Keyed on the page, the wait restarted when the page
    // number changed half way through a deal and cancelled the deal there, leaving two cards half shown. A finger on the
    // deck stops a deal where it is (the pager settles it) and the next waits a little longer.
    LaunchedEffect(n) {
        if (n < 2) return@LaunchedEffect
        while (true) {
            delay(4200)
            if (pager.isScrollInProgress || System.currentTimeMillis() - touched < 6000) continue
            val to = pager.settledPage + 1
            // plus-deck.tsx deal: one card on, an ease in and out.
            try {
                pager.animateScrollToPage(to, animationSpec = tween(520, easing = androidx.compose.animation.core.CubicBezierEasing(0.65f, 0f, 0.35f, 1f)))
            } catch (e: kotlinx.coroutines.CancellationException) {
                if (!kotlinx.coroutines.currentCoroutineContext().let { it[kotlinx.coroutines.Job]?.isActive ?: false }) throw e
            }
        }
    }
    val c = P.colors
    // The grounds read ahead, so the first card and each one dealt after it show theirs at once.
    LaunchedEffect(c.dark) { listOf("ziggy", if (c.dark) "ink" else "pearl", "bao", "kiko").forEach { Grounds.get(it) } }
    val width = min(LocalConfiguration.current.screenWidthDp * 0.78f, 300f).dp
    Column(horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.width(width).padding(bottom = 12.dp)) {
            // The two cards under the front one, showing a little at its foot: one stack, not loose cards.
            val under = Shadow(radius = 28.dp, spread = (-22).dp, color = Color(0x800F0C1E), offset = DpOffset(0.dp, 14.dp))
            Box(Modifier.matchParentSize().padding(start = width * 0.09f, end = width * 0.09f, top = 24.dp).offset(y = 12.dp).dropShadow(RoundedCornerShape(30.dp), under).clip(RoundedCornerShape(30.dp)).background(androidx.compose.ui.graphics.lerp(c.surface, c.foreground, 0.07f)))
            Box(Modifier.matchParentSize().padding(start = width * 0.045f, end = width * 0.045f, top = 12.dp).offset(y = 6.dp).dropShadow(RoundedCornerShape(32.dp), under).clip(RoundedCornerShape(32.dp)).background(androidx.compose.ui.graphics.lerp(c.surface, c.foreground, 0.04f)))
            HorizontalPager(
                pager,
                Modifier.fillMaxWidth().aspectRatio(5f / 6f)
                    .dropShadow(RoundedCornerShape(34.dp), Shadow(radius = 50.dp, spread = (-26).dp, color = Color(0x990F0C1E), offset = DpOffset(0.dp, 26.dp)))
                    .clip(RoundedCornerShape(34.dp))
                    .pointerInput(Unit) { awaitPointerEventScope { while (true) { awaitPointerEvent(); touched = System.currentTimeMillis() } } }
                    .semantics { contentDescription = t("settings.plus.title") },
                key = { it },
                beyondViewportPageCount = 1,
            ) { i ->
                val k = keys[i % n]
                Box(Modifier.fillMaxSize().press(scaleTo = 0.99f) { onOpen(k) }) { DeckCard(k, on = pager.currentPage == i && !pager.isScrollInProgress) }
            }
        }
        // Where it is in the stack.
        Row(Modifier.padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(0.dp)) {
            keys.forEachIndexed { i, _ ->
                val on = n > 0 && i == pager.currentPage % n
                val w by animateDpAsState(if (on) 16.dp else 5.dp, tween(300), label = "dot")
                Box(Modifier.height(20.dp).padding(horizontal = 3.dp), contentAlignment = Alignment.Center) {
                    Box(Modifier.width(w).height(5.dp).clip(CircleShape).background(c.foreground.copy(alpha = if (on) 0.75f else 0.2f)))
                }
            }
        }
    }
}

@Composable
private fun DeckCard(perk: String, on: Boolean) {
    when (perk) {
        "stickers" -> StickersCard(on)
        "looks" -> ArtCard("looks")
        "bubbles" -> BubbleCard(on)
        "colours" -> ColoursCard(on)
        "ringtones" -> RingtonesCard()
        "wallpapers" -> WallpapersCard(on)
        else -> ArtCard(perk)
    }
}

private val STICKER_TURNS = listOf("plus-hi", "plus-bao-laughing", "plus-kiko-inLove", "plus-partyFace", "plus-bao-starStruck", "plus-kiko-cool")

@Composable
private fun StickersCard(on: Boolean) {
    val at = cycle(STICKER_TURNS.size, 1250, on)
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
            SiteArt("/stickers/still/$s.webp?r=16", Modifier.fillMaxSize())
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
    // plus-deck.tsx BubbleCard: a chat turning through the bubble styles on a Plus wallpaper, each style's shape and finish
    // easing into the next (BubbleFace), and a dot for each style at the foot, the one showing drawn out long.
    val at = cycle(app.parley.android.ui.thread.PLUS_BUBBLES.size, 1400, on)
    val style = app.parley.android.ui.thread.PLUS_BUBBLES[at]
    BoxWithConstraints(Modifier.fillMaxSize()) {
        Wallpapers.Layer("plus-dawn", Modifier.fillMaxSize())
        Box(Modifier.fillMaxWidth().padding(start = maxWidth * 0.07f, end = maxWidth * 0.07f, top = maxHeight * 0.26f)) {
            PlusDrawers.StyledChat(style, "#6a5cf0", big = true, Modifier)
        }
        Row(Modifier.align(Alignment.BottomCenter).padding(bottom = maxHeight * 0.09f), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            app.parley.android.ui.thread.PLUS_BUBBLES.indices.forEach { i ->
                val k by animateFloatAsState(if (i == at) 1f else 0f, tween(500, easing = androidx.compose.animation.core.FastOutSlowInEasing), label = "b")
                Box(Modifier.width(8.dp + 16.dp * k).height(8.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.45f + 0.5f * k)))
            }
        }
    }
}

private val COLOUR_TURNS = listOf("ocean" to 0xFF2563EB, "lavender" to 0xFF8A6EE0, "emerald" to 0xFF0F8A5F, "lemon" to 0xFFF2CD1D, "coral" to 0xFFEF6A50, "crimson" to 0xFFD22F3C, "rose" to 0xFFA43D78, "tide" to 0xFF2A7A84)

@Composable
private fun ColoursCard(on: Boolean) {
    val at = cycle(COLOUR_TURNS.size, 1000, on)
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
                .dropShadow(CircleShape, Shadow(radius = 22.dp, spread = (-12).dp, color = Color.Black.copy(alpha = 0.6f), offset = DpOffset(0.dp, 10.dp)))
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
private fun RingtonesCard() {
    val dark = P.colors.dark
    BoxWithConstraints(Modifier.fillMaxSize().background(Brush.linearGradient(if (dark) listOf(Color(0xFF3A2A25), Color(0xFF2A1D1A), Color(0xFF1B1311)) else listOf(Color(0xFFFFF3E0), Color(0xFFFFD9C2), Color(0xFFF4B3A1)), end = androidx.compose.ui.geometry.Offset(400f, 1200f)))) {
        val side = maxWidth * 0.44f
        listOf(0, 2, 1).forEach { i ->
            val k = i - 1
            val (id, cols) = COVERS[i]
            Box(
                Modifier.offset(x = maxWidth / 2 - side / 2 + side * 0.62f * k, y = maxHeight * 0.46f - side / 2 + side * 0.10f * abs(k))
                    .size(side).graphicsLayer { rotationZ = k * 9f; val s = if (k == 0) 1.12f else 0.86f; scaleX = s; scaleY = s }
                    .dropShadow(RoundedCornerShape(side * 0.26f), Shadow(radius = 30.dp, spread = (-16).dp, color = Color.Black.copy(alpha = 0.55f), offset = DpOffset(0.dp, 18.dp)))
                    .clip(RoundedCornerShape(side * 0.26f)),
            ) { CoverTile(id, cols.first, cols.second, Modifier.fillMaxSize()) }
        }
        Row(Modifier.align(Alignment.BottomCenter).padding(bottom = maxHeight * 0.11f), horizontalArrangement = Arrangement.spacedBy(5.dp), verticalAlignment = Alignment.Bottom) {
            listOf(0.5f, 0.9f, 0.65f, 1f, 0.75f, 0.45f, 0.8f).forEach { h ->
                Box(Modifier.width(6.dp).height((h * 26).dp).clip(CircleShape).background((if (dark) Color(0xFFFFB59E) else Color(0xFFB0503A)).copy(alpha = 0.7f)))
            }
        }
    }
}

private val WALL_TURNS = listOf("plus-moss", "plus-dawn", "plus-lagoon", "plus-nocturne")

@Composable
private fun WallpapersCard(on: Boolean) {
    val at = cycle(WALL_TURNS.size, 2600, on)
    BoxWithConstraints(Modifier.fillMaxSize()) {
        Crossfade(WALL_TURNS[at], Modifier.fillMaxSize(), animationSpec = tween(700), label = "wall") { w -> Wallpapers.Layer(w, Modifier.fillMaxSize()) }
        Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(start = maxWidth * 0.07f, end = maxWidth * 0.07f, bottom = maxHeight * 0.11f)) { BubbleChat(big = false, glass = true) }
    }
}

/** plus-perks.tsx PerkMini: a benefit's own picture on a solid tile with a hairline edge, as an app's icon sits in a list. */
@Composable
internal fun PerkMini(perk: String, big: Boolean = false) {
    val c = P.colors
    val tile = if (big) 68.dp else 44.dp
    val shape = RoundedCornerShape(if (big) 20.dp else 14.dp)
    Box(Modifier.size(tile).clip(shape).background(c.card).border(1.dp, c.foreground.copy(alpha = 0.08f), shape), contentAlignment = Alignment.Center) {
        when (perk) {
            "stickers" -> SiteArt("/stickers/still/plus-hi.webp?r=16", Modifier.size(if (big) 58.dp else 38.dp))
            "ringtones" -> CoverTile("lantern", 0xFF26606B, 0xFF0B2A31, Modifier.size(if (big) 50.dp else 34.dp).clip(RoundedCornerShape(if (big) 13.dp else 9.dp)))
            else -> SiteArt("/plus-art/still/$perk.webp", Modifier.size(if (big) 62.dp else 40.dp))
        }
    }
}

/** plus-perks.tsx PerkArt, still: the picture at the top of a benefit's sheet, on a soft light of the app's colour. */
@Composable
internal fun PerkArt(perk: String) {
    val c = P.colors
    Box(Modifier.fillMaxWidth().height(232.dp), contentAlignment = Alignment.Center) {
        Box(Modifier.fillMaxSize().background(Brush.radialGradient(listOf(c.metalMid.copy(alpha = 0.24f), Color.Transparent))))
        when (perk) {
            "stickers" -> Box(contentAlignment = Alignment.Center) {
                listOf("plus-bao-hi" to -1, "plus-kiko-hi" to 1, "plus-hi" to 0).forEach { (id, k) ->
                    SiteArt("/stickers/still/$id.webp?r=16", Modifier.offset(x = (k * 70).dp, y = (abs(k) * 10).dp).size(if (k == 0) 150.dp else 110.dp).graphicsLayer { rotationZ = k * 8f })
                }
            }
            "ringtones" -> Box(contentAlignment = Alignment.Center) {
                listOf(0, 2, 1).forEach { i ->
                    val k = i - 1
                    val (id, cols) = COVERS[i]
                    CoverTile(id, cols.first, cols.second, Modifier.offset(x = (k * 40).dp, y = (abs(k) * 6).dp).size(70.dp).graphicsLayer { rotationZ = k * 10f; val s = if (k == 0) 1.05f else 0.88f; scaleX = s; scaleY = s }.clip(RoundedCornerShape(18.dp)))
                }
            }
            else -> SiteArt("/plus-art/still/$perk.webp", Modifier.size(210.dp))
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

/**
 * ringtone-picker.tsx RingtoneSheet: the ringtones as a wall of covers, each a picture of something you can hear, its name under
 * it. Parley's own first; then Plus's, each with a lock while the account hasn't Plus (a tap on one then shows what Plus is). The
 * chosen one is ringed; a pick shows at once.
 */
@Composable
internal fun RingtoneWall(current: String, plus: Boolean, onLocked: () -> Unit, onPick: (String) -> Unit) {
    val c = P.colors
    var picked by remember { mutableStateOf(current) }
    @Composable
    fun Cover(id: String, locked: Boolean, modifier: Modifier) {
        val on = picked == id
        // The ring eases in and out without passing zero: a spring that overshoots gave the cover a negative padding as it was let
        // go, and Compose throws on that (the crash on picking a second ringtone).
        val ring = androidx.compose.animation.core.animateFloatAsState(if (on) 1f else 0f, androidx.compose.animation.core.tween(220, easing = androidx.compose.animation.core.FastOutSlowInEasing), label = "ring").value.coerceIn(0f, 1f)
        Column(modifier, horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
            // The ring is drawn and the cover shrinks inside it as pictures only: nothing is laid out again while it moves (the
            // padding that used to animate re-measured each cover, and its picture, at every frame).
            val ink = c.foreground
            Box(
                Modifier.fillMaxWidth().aspectRatio(1f)
                    .drawWithContent {
                        drawContent()
                        if (ring > 0f) {
                            val w = 2.dp.toPx()
                            drawRoundRect(ink.copy(alpha = ring), topLeft = androidx.compose.ui.geometry.Offset(w / 2, w / 2), size = androidx.compose.ui.geometry.Size(size.width - w, size.height - w), cornerRadius = androidx.compose.ui.geometry.CornerRadius(24.dp.toPx() - w / 2), style = androidx.compose.ui.graphics.drawscope.Stroke(w))
                        }
                    }
                    .semantics { role = androidx.compose.ui.semantics.Role.RadioButton; stateDescription = if (on) "Selected" else "" }
                    .press(scaleTo = 0.96f) { if (locked) onLocked() else { picked = id; onPick(id) } },
            ) {
            Box(Modifier.fillMaxSize().graphicsLayer { val k = 1f - 2f * 5.dp.toPx() * ring / size.width.coerceAtLeast(1f); scaleX = k; scaleY = k }.clip(RoundedCornerShape(22.dp))) {
                val (light, deep) = RING_COVERS[id] ?: (0xFF34467EL to 0xFF141C3DL)
                CoverTile(id, light, deep, Modifier.fillMaxSize())
                if (locked) Box(Modifier.align(Alignment.TopEnd).padding(8.dp).size(24.dp).clip(CircleShape).background(c.card), contentAlignment = Alignment.Center) {
                    Icon(Lucide.lock, c.mutedForeground, size = 11.dp, stroke = 2.4f)
                }
            }
            }
            Txt(t("settings.ringtone.$id"), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 15.sp), color = if (on) c.foreground else c.mutedForeground, weight = if (on) FontWeight.SemiBold else FontWeight.Normal, maxLines = 1)
        }
    }
    Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(18.dp)) {
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Cover("classic", false, Modifier.weight(1f))
            Spacer(Modifier.weight(1f))
            Spacer(Modifier.weight(1f))
        }
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Box(Modifier.size(30.dp).clip(RoundedCornerShape(10.dp)).background(c.foreground), contentAlignment = Alignment.Center) { Icon(Lucide.gem, c.background, size = 19.dp, stroke = 1.9f) }
            Txt(t("settings.plus.title"), P.type.headline.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold)
        }
        RING_COVERS.keys.filter { it != "classic" }.chunked(3).forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                row.forEach { Cover(it, !plus, Modifier.weight(1f)) }
                repeat(3 - row.size) { Spacer(Modifier.weight(1f)) }
            }
        }
    }
}
