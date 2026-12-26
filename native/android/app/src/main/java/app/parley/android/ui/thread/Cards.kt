package app.parley.android.ui.thread

import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.input.pointer.pointerInput
import android.graphics.Bitmap
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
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
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.PathEffect
import androidx.compose.ui.graphics.PathOperation
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.layout
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.lerp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.VoicePlayer
import app.parley.android.data.t
import app.parley.android.ui.chats.Person
import app.parley.android.ui.chats.splitCosts
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.RollText
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.settings.formatPrice
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.hueColors
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.withContext
import org.json.JSONObject
import uniffi.parley_core.MessageRow

// Messages that are more than words (message-cards.tsx): a song with its cover, a plan as a ticket with its bill, and how long
// someone on the way still needs. Each moves only when something about it does.

private val PLAY = LineIcon("play", "M8 5.5v13l10.5-6.5z")
private val PAUSE = LineIcon("pause", "M8 5h3v14H8z", "M13 5h3v14h-3z")

// ----- A song -----

private val SONG_HOSTS = Regex("^(?:open\\.spotify\\.com|(?:geo\\.)?music\\.apple\\.com|(?:m\\.|on\\.)?soundcloud\\.com|(?:www\\.)?deezer\\.com|(?:listen\\.)?tidal\\.com|music\\.youtube\\.com|music\\.amazon\\.[a-z.]+|[a-z0-9-]+\\.bandcamp\\.com|(?:www\\.)?jiosaavn\\.com|(?:www\\.)?gaana\\.com)$", RegexOption.IGNORE_CASE)

/** Whether a link goes to a song or an album on one of the music services. */
internal fun isSong(url: String): Boolean = SONG_HOSTS.matches(url.substringAfter("://").substringBefore('/').substringBefore(':'))

/** "Petit Biscuit · Song · 2015" and "Listen to … on Apple Music": only whose it is. */
internal fun songBy(card: LinkCardInfo): String {
    val d = card.description.trim()
    val first = d.split(" · ", " • ").map { it.trim() }.firstOrNull { it.isNotEmpty() && !it.equals("song", true) && !it.startsWith("Listen", true) && it != card.title && it.length < 60 }
    return first ?: card.site.ifEmpty { card.url.substringAfter("://").substringBefore('/').removePrefix("www.") }
}

/** A cover's two colours, from its two halves, brought down dark enough for white words. */
private fun deepOf(cover: Bitmap?): Pair<Color, Color> {
    if (cover == null) return Color(0xFF3A342C) to Color(0xFF1E1B17)
    val s = runCatching { Bitmap.createScaledBitmap(cover, 6, 6, true) }.getOrNull() ?: return Color(0xFF3A342C) to Color(0xFF1E1B17)
    fun half(from: Int): Color {
        var r = 0f; var g = 0f; var b = 0f; var w = 0f
        for (x in from until from + 3) for (y in 0 until 6) {
            val p = s.getPixel(x, y)
            val hsv = FloatArray(3).also { android.graphics.Color.colorToHSV(p, it) }
            val k = 0.08f + hsv[1] * hsv[2]
            r += android.graphics.Color.red(p) * k; g += android.graphics.Color.green(p) * k; b += android.graphics.Color.blue(p) * k; w += k
        }
        val hsv = FloatArray(3).also { android.graphics.Color.RGBToHSV((r / w).toInt(), (g / w).toInt(), (b / w).toInt(), it) }
        return Color.hsv(hsv[0], (hsv[1] * 1.25f).coerceAtMost(0.85f), if (from == 0) 0.40f else 0.26f)
    }
    return half(0) to half(3)
}

/** A cover brought down to a few dots and up again: its colours, run together. */
private fun meltOf(cover: Bitmap?): ImageBitmap? = cover?.let { c -> runCatching { Bitmap.createScaledBitmap(Bitmap.createScaledBitmap(Bitmap.createScaledBitmap(c, 7, 7, true), 28, 28, true), 112, 112, true).asImageBitmap() }.getOrNull() }

private val GLASS_KEY = Color.White.copy(alpha = 0.22f)
internal val SONG_WIDTH = 262.dp

/**
 * A song: the cover, edge to edge, melting into its own colours at the foot, where its name, whose it is and a glass key stand. Playing,
 * the cover comes a little closer and a line to follow and move along it opens under the name.
 */
@Composable
internal fun SongCard(
    cover: Bitmap?, title: String, by: String, playing: Boolean, progress: Float?, durationMs: Long, label: String, modifier: Modifier = Modifier, loading: Boolean = false, start: String = "",
    onSeek: ((Float) -> Unit)? = null, stamp: @Composable () -> Unit = {}, onKey: () -> Unit,
) {
    val still = LocalReduceMotion.current
    val k by animateFloatAsState(if (progress != null) 1f else 0f, if (still) tween(1) else tween(520, easing = Motion.Push), label = "open")
    val near by animateFloatAsState(if (playing && !still) 1.055f else 1f, tween(900, easing = Motion.Push), label = "near")
    val deep = remember(cover) { deepOf(cover) }
    val art = remember(cover) { cover?.asImageBitmap() }
    val melt = remember(cover) { meltOf(cover) }
    var held by remember { mutableStateOf<Float?>(null) }
    val at = held ?: progress ?: 0f
    val rise = 24.dp
    Box(
        modifier.width(SONG_WIDTH).layout { m, c ->
            val h = (302.dp + rise * k).roundToPx()
            val p = m.measure(c.copy(minHeight = h, maxHeight = h))
            layout(p.width, h) { p.place(0, 0) }
        }.clipToBounds().background(Brush.linearGradient(listOf(deep.first, deep.second))),
    ) {
        if (melt != null) Image(melt, null, Modifier.fillMaxSize(), contentScale = ContentScale.FillBounds, filterQuality = androidx.compose.ui.graphics.FilterQuality.High)
        val square = Modifier.fillMaxWidth().aspectRatio(1f)
        if (art != null) Image(
            art, null,
            square.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.Offscreen }
                .drawWithContent { drawContent(); drawRect(Brush.verticalGradient(0.26f to Color.Black, 0.38f to Color.Black.copy(alpha = 0.90f), 0.48f to Color.Black.copy(alpha = 0.68f), 0.58f to Color.Black.copy(alpha = 0.38f), 0.68f to Color.Black.copy(alpha = 0.13f), 0.78f to Color.Transparent), blendMode = androidx.compose.ui.graphics.BlendMode.DstIn) }
                .graphicsLayer { scaleX = near; scaleY = near; transformOrigin = androidx.compose.ui.graphics.TransformOrigin(0.5f, 0.4f) },
            contentScale = ContentScale.Crop,
        ) else Box(square, contentAlignment = Alignment.Center) { Icon(Lucide.music2, Color.White.copy(alpha = 0.3f), size = 76.dp, stroke = 1.5f) }
        Box(Modifier.fillMaxSize().background(Brush.verticalGradient(0.40f to Color.Transparent, 0.58f to Color.Black.copy(alpha = 0.16f), 0.76f to Color.Black.copy(alpha = 0.40f), 1f to Color.Black.copy(alpha = 0.62f))))
        androidx.compose.runtime.CompositionLocalProvider(androidx.compose.ui.platform.LocalLayoutDirection provides LayoutDirection.Ltr) {
            Column(Modifier.align(Alignment.BottomStart).offset { IntOffset(0, -(33.dp + rise * k).roundToPx()) }.fillMaxWidth().padding(start = 14.dp, end = 72.dp)) {
                Txt(title, P.type.body.copy(fontSize = 16.5.sp, lineHeight = 21.sp, letterSpacing = (-0.16).sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1)
                if (by.isNotEmpty()) Txt(by, P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 18.sp), color = Color.White.copy(alpha = 0.75f), maxLines = 1)
            }
            Box(
                Modifier.align(Alignment.BottomEnd).offset { IntOffset(-12.dp.roundToPx(), -(31.dp + rise * k).roundToPx()) }.size(46.dp).clip(CircleShape).background(GLASS_KEY)
                    .border(0.5.dp, Brush.verticalGradient(listOf(Color.White.copy(alpha = 0.42f), Color.White.copy(alpha = 0.12f))), CircleShape)
                    .semantics { contentDescription = label }.press(scaleTo = 0.9f, haptic = true, onClick = onKey),
                contentAlignment = Alignment.Center,
            ) {
                if (loading) app.parley.android.ui.components.Spinner(Color.White, 18.dp)
                else androidx.compose.animation.Crossfade(playing, animationSpec = tween(140), label = "key") { on -> Icon(if (on) PAUSE else PLAY, Color.White, size = 21.dp, filled = true, stroke = 1f) }
            }
            if (onSeek != null && k > 0.01f) {
                val thick by animateFloatAsState(if (held != null) 9f else 5f, Motion.springOf(0.24f), label = "thick")
                Canvas(
                    Modifier.align(Alignment.BottomCenter).offset { IntOffset(0, -24.dp.roundToPx()) }.fillMaxWidth().padding(horizontal = 14.dp).height(26.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (k * 2f - 1f).coerceIn(0f, 1f) }
                        .pointerInput(Unit) {
                            awaitEachGesture {
                                val d = awaitFirstDown(); d.consume()
                                held = (d.position.x / size.width).coerceIn(0f, 1f)
                                while (true) {
                                    val e = awaitPointerEvent().changes.firstOrNull { it.id == d.id } ?: break
                                    held = (e.position.x / size.width).coerceIn(0f, 1f); e.consume()
                                    if (!e.pressed) break
                                }
                                held?.let(onSeek); held = null
                            }
                        },
                ) {
                    val h = thick.dp.toPx(); val y = (size.height - h) / 2; val round = androidx.compose.ui.geometry.CornerRadius(h / 2)
                    drawRoundRect(Color.White.copy(alpha = 0.28f), Offset(0f, y), Size(size.width, h), round)
                    clipPath(Path().apply { addRoundRect(androidx.compose.ui.geometry.RoundRect(Rect(Offset(0f, y), Size(size.width, h)), round)) }) { drawRoundRect(Color.White.copy(alpha = 0.92f), Offset(0f, y), Size(size.width * at, h), round) }
                }
            }
            Row(Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(start = 14.dp, end = 12.dp, bottom = 9.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween) {
                fun clock(ms: Long) = "%d:%02d".format(ms / 60000, (ms / 1000) % 60)
                val words = if (durationMs > 0) (if (progress != null) clock((at * durationMs).toLong()) + " / " else "") + clock(durationMs) else start
                Txt(words, P.type.caption.copy(fontSize = 11.sp, lineHeight = 14.sp, fontFeatureSettings = "tnum", fontWeight = FontWeight.Normal), color = Color.White.copy(alpha = 0.7f), maxLines = 1)
                stamp()
            }
        }
    }
}

/** A link to a song. It plays where it lives, so the key opens it there. */
@Composable
internal fun SongLink(card: LinkCardInfo, modifier: Modifier = Modifier, stamp: @Composable () -> Unit = {}) {
    val cover by produceState<Bitmap?>(null, card.image) { if (card.image.isNotEmpty()) value = ParleyApp.instance.repo.picture(card.image, 800) }
    SongCard(cover, card.title, songBy(card), playing = false, progress = null, durationMs = 0, label = t("thread.voice.play"), modifier = modifier, start = card.site, stamp = stamp) { LinkGuard.open(card.url, true) }
}

/** The song a voice message really is, when it was sent as a file: its name, whose it is and its small cover. */
internal class Song(val title: String, val by: String, val art: String)
internal fun songIn(metaJson: String): Song? {
    if (!metaJson.contains("\"song\"")) return null
    val s = runCatching { JSONObject(metaJson).optJSONObject("song") }.getOrNull() ?: return null
    val title = s.optString("title").trim().take(120)
    return if (title.isEmpty()) null else Song(title, s.optString("artist").trim().take(120), s.optString("art").takeIf { it.startsWith("data:image/") && it.length < 60_000 }.orEmpty())
}

/** A song sent as a file: it plays here. */
@Composable
internal fun SongFile(m: MessageRow, song: Song, modifier: Modifier = Modifier, stamp: @Composable () -> Unit) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val now by VoicePlayer.now.collectAsState()
    val mine = now?.takeIf { it.id == m.id }
    val media = m.media.first()
    val cover = remember(song.art) { runCatching { android.util.Base64.decode(song.art.substringAfter(","), android.util.Base64.DEFAULT).let { android.graphics.BitmapFactory.decodeByteArray(it, 0, it.size) } }.getOrNull() }
    val playing = mine?.playing == true
    SongCard(
        cover, song.title, song.by, playing, progress = mine?.takeIf { playing || it.progress > 0f }?.progress, durationMs = media.durationMs.toLong(), loading = mine?.loading == true,
        label = t(if (playing) "thread.voice.pause" else "thread.voice.play"), modifier = modifier, onSeek = { VoicePlayer.seek(m.id, it) }, stamp = stamp,
    ) { VoicePlayer.toggle(context, m.id, media.src, media.mime) }
}

// ----- Someone on the way -----

/**
 * How long someone sharing their way still needs, from how fast they have really come closer since this phone began watching.
 * There is no road map to ask, so it says nothing until they have moved enough to tell.
 */
internal object OnTheWay {
    private class Seen(val at: Long, val left: Double) { var lastAt = at; var last = left; val trail = mutableListOf<Pair<Double, Double>>() }
    private val seen = HashMap<String, Seen>()

    fun note(id: String, lat: Double, lng: Double, left: Double, at: Long) {
        val s = seen.getOrPut(id) { Seen(at, left) }
        if (at >= s.lastAt) { s.lastAt = at; s.last = left }
        if (s.trail.lastOrNull() != (lat to lng)) { s.trail += lat to lng; if (s.trail.size > 200) s.trail.removeAt(0) }
    }

    /** Where they have been while this phone watched. */
    fun trail(id: String): List<Pair<Double, Double>> = seen[id]?.trail?.toList() ?: emptyList()

    /** Minutes left, or null while there is no telling. */
    fun minutes(id: String): Int? {
        val s = seen[id] ?: return null
        val took = (s.lastAt - s.at) / 1000.0
        val gone = s.left - s.last
        if (took < 45 || gone < 60) return null
        return Math.ceil(s.last / (gone / took) / 60).toInt().takeIf { it in 1..600 }
    }

    /** Fast enough to be in something. */
    fun riding(id: String): Boolean = seen[id]?.let { (it.left - it.last) / ((it.lastAt - it.at) / 1000.0).coerceAtLeast(1.0) > 3.5 } == true
    internal fun forget() = seen.clear()
}

/** A place that moves: it goes from where it was to where it is now over a second or so, rather than being there at once. */
@Composable
internal fun glide(lat: Double, lng: Double): Pair<Double, Double> {
    val still = LocalReduceMotion.current
    val k = remember { Animatable(1f) }
    var from by remember { mutableStateOf(lat to lng) }
    var to by remember { mutableStateOf(lat to lng) }
    fun now(): Pair<Double, Double> = k.value.toDouble().let { p -> from.first + (to.first - from.first) * p to from.second + (to.second - from.second) * p }
    LaunchedEffect(lat, lng) {
        if (to == (lat to lng)) return@LaunchedEffect
        if (from.first.isNaN() || still) { from = lat to lng; to = from; return@LaunchedEffect }
        from = now(); to = lat to lng
        k.snapTo(0f)
        k.animateTo(1f, tween(1300, easing = Motion.Push))
    }
    return now()
}
