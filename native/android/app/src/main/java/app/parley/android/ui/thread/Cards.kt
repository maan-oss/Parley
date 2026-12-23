package app.parley.android.ui.thread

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

// Messages that are more than words (message-cards.tsx): a song with its record, a plan as a ticket with its bill, and how long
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

/**
 * A song: its cover, its name and whose it is. Played, the card grows, the cover with it, and the record slides out from behind
 * the cover and turns; paused, it runs down and stops; closed, it slides back in.
 */
@Composable
internal fun SongCard(cover: Bitmap?, title: String, by: String, open: Boolean, turning: Boolean, progress: Float?, label: String, modifier: Modifier = Modifier, loading: Boolean = false, onKey: () -> Unit) {
    val still = LocalReduceMotion.current
    val k by animateFloatAsState(if (open) 1f else 0f, if (still) tween(1) else Motion.springOf(0.52f, 0.14f), label = "open")
    val deep = remember(cover) { deepOf(cover) }
    val art = remember(cover) { cover?.asImageBitmap() }
    var angle by remember { mutableFloatStateOf(0f) }
    LaunchedEffect(turning, still) {
        if (still) return@LaunchedEffect
        // A record doesn't start or stop at once.
        var speed = if (turning) 0f else 200f
        if (!turning && angle == 0f) return@LaunchedEffect
        var last = androidx.compose.runtime.withFrameNanos { it }
        while (turning || speed > 0.5f) androidx.compose.runtime.withFrameNanos { now ->
            val dt = ((now - last) / 1e9f).coerceAtMost(0.05f)
            last = now
            speed += ((if (turning) 200f else 0f) - speed) * (1f - kotlin.math.exp(-dt * if (turning) 3.2f else 4.2f))
            angle = (angle + speed * dt) % 360f
        }
    }
    Box(
        modifier.width(258.dp).layout { m, c ->
            val h = lerp(82.dp, 160.dp, k.coerceAtLeast(0f)).roundToPx()
            val p = m.measure(c.copy(minHeight = h, maxHeight = h))
            layout(p.width, h) { p.place(0, 0) }
        }.clip(RoundedCornerShape(15.dp)).background(Brush.linearGradient(listOf(deep.first, deep.second))),
    ) {
        fun side(p: Float): Dp = lerp(62.dp, 96.dp, p)
        // The record, behind the cover, out by most of its own width.
        Canvas(Modifier.fillMaxSize()) {
            if (k <= 0.004f) return@Canvas
            val s = side(k).toPx()
            val r = s * 0.48f
            val at = Offset(10.dp.toPx() + s / 2 + s * 0.68f * k, 10.dp.toPx() + s / 2)
            drawCircle(Color.Black.copy(alpha = 0.28f), r * 1.03f, at + Offset(0f, 2.dp.toPx()))
            drawCircle(Color(0xFF131211), r, at)
            for (i in 1..7) drawCircle(Color.White, r * (0.44f + i * 0.072f), at, alpha = if (i % 3 == 0) 0.10f else 0.045f, style = Stroke(0.7.dp.toPx()))
            // The light on it stays where the lamp is while the record turns under it.
            drawCircle(Brush.sweepGradient(0f to Color.White.copy(alpha = 0f), 0.09f to Color.White.copy(alpha = 0.17f), 0.18f to Color.White.copy(alpha = 0f), 0.5f to Color.White.copy(alpha = 0f), 0.59f to Color.White.copy(alpha = 0.13f), 0.68f to Color.White.copy(alpha = 0f), center = at), r * 0.97f, at)
            val label0 = r * 0.36f
            val hole = Path().apply { addOval(Rect(at, label0)) }
            drawContext.canvas.save()
            drawContext.canvas.clipPath(hole)
            drawContext.transform.rotate(angle, at)
            if (art != null) drawImage(art, dstOffset = IntOffset((at.x - label0).toInt(), (at.y - label0).toInt()), dstSize = androidx.compose.ui.unit.IntSize((label0 * 2).toInt() + 1, (label0 * 2).toInt() + 1))
            else {
                drawCircle(lerp(deep.first, Color.White, 0.55f), label0, at)
                drawLine(deep.second, at - Offset(label0, 0f), at + Offset(label0, 0f), 1.2.dp.toPx())
            }
            drawContext.canvas.restore()
            drawCircle(Color(0xFF131211), r * 0.045f, at)
        }
        Sleeve(art, deep, Modifier.layout { m, _ ->
            val s = side(k.coerceIn(0f, 1.1f)).roundToPx()
            val p = m.measure(androidx.compose.ui.unit.Constraints.fixed(s, s))
            layout(p.width, p.height) { p.place(10.dp.roundToPx(), 10.dp.roundToPx()) }
        })
        // The words go from beside the cover to under it.
        Column(Modifier.offset { IntOffset(lerp(84.dp, 13.dp, k).roundToPx(), lerp(21.dp, 114.dp, k).roundToPx()) }.width(122.dp + 40.dp * k.coerceIn(0f, 1f))) {
            Txt(title, P.type.subhead.copy(fontSize = 14.5.sp, lineHeight = 19.sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1)
            Txt(by, P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = Color.White.copy(alpha = 0.72f), maxLines = 1)
        }
        Box(
            Modifier.align(Alignment.TopEnd).offset { IntOffset(-10.dp.roundToPx(), lerp(23.dp, 114.dp, k).roundToPx()) }.size(36.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.18f))
                .semantics { contentDescription = label }.press(scaleTo = 0.9f, haptic = true, onClick = onKey)
                .drawBehind { if (progress != null && k > 0.5f) drawArc(Color.White, -90f, 360f * progress, false, Offset(1.dp.toPx(), 1.dp.toPx()), Size(size.width - 2.dp.toPx(), size.height - 2.dp.toPx()), alpha = (k - 0.5f) * 2f, style = Stroke(2.dp.toPx(), cap = androidx.compose.ui.graphics.StrokeCap.Round)) },
            contentAlignment = Alignment.Center,
        ) {
            if (loading) app.parley.android.ui.components.Spinner(Color.White, 16.dp)
            else androidx.compose.animation.Crossfade(turning, animationSpec = tween(140), label = "key") { on -> Icon(if (on) PAUSE else PLAY, Color.White, size = 17.dp, filled = true, stroke = 1f) }
        }
    }
}

/** The cover; with none, a plain sleeve with a record's rings pressed into it. */
@Composable
private fun Sleeve(art: ImageBitmap?, deep: Pair<Color, Color>, modifier: Modifier) {
    val shape = RoundedCornerShape(9.dp)
    Box(modifier.graphicsLayer { shadowElevation = 5.dp.toPx(); this.shape = shape; clip = true }.background(lerp(deep.first, Color.White, 0.2f))) {
        if (art != null) Image(art, null, Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
        else Canvas(Modifier.fillMaxSize()) { for (i in 1..5) drawCircle(Color.White, size.width * (0.08f + i * 0.075f), alpha = 0.22f, style = Stroke(1.dp.toPx())) }
    }
}

/** A link to a song. It plays where it lives, so the key opens it there; its record comes out to meet that. */
@Composable
internal fun SongLink(card: LinkCardInfo, modifier: Modifier = Modifier) {
    val cover by produceState<Bitmap?>(null, card.image) { if (card.image.isNotEmpty()) value = ParleyApp.instance.repo.picture(card.image, 480) }
    var out by remember { mutableStateOf(false) }
    LaunchedEffect(out) { if (out) { delay(620); LinkGuard.open(card.url, true); delay(6_000); out = false } }
    SongCard(cover, card.title, songBy(card), open = out, turning = out, progress = null, label = t("thread.voice.play"), modifier = modifier) { out = !out }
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
internal fun SongFile(m: MessageRow, song: Song, modifier: Modifier = Modifier) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val now by VoicePlayer.now.collectAsState()
    val mine = now?.takeIf { it.id == m.id }
    val media = m.media.first()
    val cover = remember(song.art) { runCatching { android.util.Base64.decode(song.art.substringAfter(","), android.util.Base64.DEFAULT).let { android.graphics.BitmapFactory.decodeByteArray(it, 0, it.size) } }.getOrNull() }
    val playing = mine?.playing == true
    val length = "%d:%02d".format(media.durationMs / 60000, (media.durationMs / 1000) % 60)
    SongCard(
        cover, song.title, listOf(song.by, length).filter { it.isNotEmpty() }.joinToString(" · "),
        open = mine != null && (playing || mine.progress > 0f), turning = playing, progress = mine?.progress, loading = mine?.loading == true,
        label = t(if (playing) "thread.voice.pause" else "thread.voice.play"), modifier = modifier,
    ) { VoicePlayer.toggle(context, m.id, media.src, media.mime) }
}

// ----- A ticket -----

/** A card with a bite out of each side at `at` from its top, where it would be torn. */
internal class TicketShape(private val radius: Dp, private val at: Dp, private val bite: Dp = 7.dp) : Shape {
    override fun createOutline(size: Size, layoutDirection: LayoutDirection, density: Density): Outline = with(density) {
        val r = CornerRadius(radius.toPx())
        val whole = Path().apply { addRoundRect(RoundRect(0f, 0f, size.width, size.height, r)) }
        val y = at.toPx()
        if (y >= size.height - bite.toPx()) return@with Outline.Generic(whole)
        val bites = Path().apply { addOval(Rect(Offset(0f, y), bite.toPx())); addOval(Rect(Offset(size.width, y), bite.toPx())) }
        Outline.Generic(Path.combine(PathOperation.Difference, whole, bites))
    }
}

/** The dashes between the bites. */
internal fun Modifier.tearLine(color: Color, at: Dp, bite: Dp = 7.dp): Modifier = drawBehind {
    val y = at.toPx()
    drawLine(color, Offset(bite.toPx() + 6.dp.toPx(), y), Offset(size.width - bite.toPx() - 6.dp.toPx(), y), 1.4.dp.toPx(), cap = androidx.compose.ui.graphics.StrokeCap.Round, pathEffect = PathEffect.dashPathEffect(floatArrayOf(4.dp.toPx(), 5.dp.toPx())))
}

// ----- A plan's bill -----

/**
 * What a plan has cost so far, under its cover: the whole, turning over to what each person's share is, then the ones who have
 * paid their share back, one after another. Nothing while nobody has paid for anything.
 */
@Composable
internal fun PlanBill(id: String, key: String, fg: Color) {
    val repo = ParleyApp.instance.repo
    val page by produceState<JSONObject?>(null, id) {
        while (true) {
            val got = withContext(Dispatchers.IO) { runCatching { repo.engine.planPage(id, key) }.getOrDefault("") }
            if (got.startsWith("{")) value = runCatching { JSONObject(got) }.getOrNull()
            delay(30_000)
        }
    }
    val plan = page?.optJSONObject("plan") ?: return
    val people = remember(page) { page?.optJSONArray("people")?.let { a -> (0 until a.length()).mapNotNull { i -> a.optJSONObject(i)?.let { o -> Person(o.optString("who"), o.optJSONObject("answer") ?: JSONObject(), o.optBoolean("waiting")) } }.filter { !it.waiting } } ?: emptyList() }
    val split = remember(people) { splitCosts(people) }
    if (split.total <= 0L) return
    val currency = plan.optString("currency").ifEmpty { "USD" }
    val back = remember(people) { people.flatMap { p -> p.answer.optJSONArray("settled")?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) }.map { p to it.optLong("cents") } } ?: emptyList() }.takeLast(4) }
    Bill(split.total, split.each, split.heads, currency, people.filter { it.choice == "yes" }.map { it.name }, back.map { (p, n) -> Paid(p.name, p.who, n) }, fg)
}

internal class Paid(val name: String, val who: String, val cents: Long)

@Composable
internal fun Bill(total: Long, each: Long, heads: Int, currency: String, going: List<String>, back: List<Paid>, fg: Color) {
    val still = LocalReduceMotion.current
    // The whole first, then each one's share.
    var step by remember { mutableStateOf(if (still) 9 else 0) }
    LaunchedEffect(Unit) { if (!still) { delay(900); step = 1; delay(700); for (i in back.indices) { step = 2 + i; delay(420) }; step = 9 } }
    val share = heads > 1 && each > 0
    Column(Modifier.fillMaxWidth().padding(horizontal = 14.dp).padding(top = 12.dp, bottom = 4.dp)) {
        Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            RollText(formatPrice(if (share && step >= 1) each else total, currency), P.type.title.copy(fontSize = 25.sp, lineHeight = 31.sp, letterSpacing = 0.sp), Modifier.weight(1f, fill = false), color = fg, weight = FontWeight.Bold)
            androidx.compose.foundation.layout.Spacer(Modifier.weight(0.01f).padding(start = 8.dp))
            Icon(Lucide.receipt, fg.copy(alpha = 0.6f), size = 17.dp, stroke = 1.8f)
        }
        if (share) Txt(t("chats.plan.costsEach", "total" to formatPrice(total, currency), "each" to formatPrice(each, currency)), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = fg.copy(alpha = 0.7f), maxLines = 1)
        back.forEachIndexed { i, p ->
            val k by animateFloatAsState(if (step >= 2 + i) 1f else 0f, Motion.springOf(0.42f, 0.16f), label = "paid")
            Row(
                Modifier.fillMaxWidth().layout { m, c -> val r = m.measure(c); layout(r.width, (r.height * k.coerceIn(0f, 1.05f)).toInt()) { r.place(0, 0) } }
                    .graphicsLayer { alpha = k.coerceIn(0f, 1f); translationY = 10.dp.toPx() * (1f - k) }.padding(top = 7.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(9.dp),
            ) {
                Avatar(p.name, app.parley.android.ui.chats.planHue(p.who), runCatching { ParleyApp.instance.repo.person(p.who)?.photo }.getOrNull().orEmpty(), 26.dp)
                Txt(p.name, P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 18.sp), color = fg, weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                Txt(formatPrice(p.cents, currency), P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 18.sp, fontFeatureSettings = "tnum"), color = fg, weight = FontWeight.SemiBold)
                Icon(Lucide.check, fg.copy(alpha = 0.75f), Modifier.graphicsLayer { scaleX = k; scaleY = k }, size = 14.dp, stroke = 2.6f)
            }
        }
    }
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

/** The minutes left, on a small dark chip over the map, turning over as they fall. */
@Composable
internal fun EtaChip(id: String, tick: Long, modifier: Modifier = Modifier) {
    val left = remember(id, tick) { OnTheWay.minutes(id) } ?: return
    val words = android.icu.text.MeasureFormat.getInstance(app.parley.android.data.Fmt.javaLocale, android.icu.text.MeasureFormat.FormatWidth.SHORT).format(android.icu.util.Measure(left, android.icu.util.MeasureUnit.MINUTE))
    Row(modifier.padding(8.dp).height(24.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.62f)).padding(horizontal = 9.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)) {
        Icon(if (OnTheWay.riding(id)) Lucide.carFront else Lucide.footprints, Color.White, size = 13.dp, stroke = 2f)
        RollText(words, P.type.caption.copy(fontSize = 12.sp, lineHeight = 16.sp), color = Color.White, weight = FontWeight.SemiBold)
    }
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
