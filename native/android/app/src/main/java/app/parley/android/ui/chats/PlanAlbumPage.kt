package app.parley.android.ui.chats

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.waitForUpOrCancellation
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ColorFilter
import androidx.compose.ui.graphics.ColorMatrix
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.util.VelocityTracker
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.onClick
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.PillKey
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.floor
import kotlin.math.ceil
import kotlin.math.cos
import kotlin.math.exp
import kotlin.math.hypot
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sign
import kotlin.math.sin
import kotlin.math.sqrt

// A plan's photos as an album, in a drawer of its own (plan-album.tsx), in three steps. Gathering: the photos lie loose between
// the people who took them, and held they fly into a square of nine while the count climbs; let go of too soon they drift apart.
// By person: a card each with three of their photos fanned at its foot. One person's: their photos big, one at a time, its
// neighbours pressed to slivers at the edges, and the time it was taken on a tag standing in a ruler that rises towards it.

internal class AlbumPhoto(val id: String, val who: String, val at: Long)
/** `full`: the name a face's letters come from (yours, where the words say "You"). */
internal class AlbumFace(val name: String, val hue: Int, val photo: String, val full: String = name)
internal class AlbumOf(val id: String, val key: String, val title: String, val photos: List<AlbumPhoto>, val face: (String) -> AlbumFace)

internal object PlanAlbumDrawer {
    private var open by mutableStateOf<AlbumOf?>(null)
    val up: Boolean get() = open != null
    fun show(a: AlbumOf) { open = a }
    fun close() { open = null }

    @Composable
    fun Host() {
        val a = open ?: return
        key(a) { Drawer(a) { open = null } }
    }
}

private const val GRID = 3
private const val CELLS = GRID * GRID

/** A steady number for a photo, so its place in the scatter stays put. */
private fun seeded(id: String, n: Int): Float {
    var h = -2128831035 xor n
    for (ch in id) h = (h xor ch.code) * 16777619
    return ((h.toLong() and 0xffffffffL) % 10000L) / 10000f
}

/** Draws a photo filling the box, cut to it; `colour` from 0 (pale, no colour) to 1, read as it is drawn. */
internal fun Modifier.filled(img: ImageBitmap?, ground: Color, colour: () -> Float = { 1f }): Modifier = drawBehind {
    drawRect(ground)
    if (img == null) return@drawBehind
    val k = max(size.width / img.width, size.height / img.height)
    val w = (size.width / k).roundToInt().coerceIn(1, img.width)
    val h = (size.height / k).roundToInt().coerceIn(1, img.height)
    val v = colour()
    val filter = if (v >= 0.995f) null else ColorFilter.colorMatrix(ColorMatrix().apply { setToSaturation(v) })
    drawImage(img, IntOffset((img.width - w) / 2, (img.height - h) / 2), IntSize(w, h), dstSize = IntSize(size.width.roundToInt(), size.height.roundToInt()), colorFilter = filter, filterQuality = FilterQuality.Medium)
    if (v < 0.995f) drawRect(Color.White, alpha = (1f - v) * 0.45f)
}

private fun dayCount(n: Int): String =
    runCatching { android.icu.text.MeasureFormat.getInstance(Fmt.javaLocale, android.icu.text.MeasureFormat.FormatWidth.WIDE).format(android.icu.util.Measure(n, android.icu.util.MeasureUnit.DAY)) }.getOrDefault(n.toString())
private fun daysOver(l: List<AlbumPhoto>): Int = if (l.isEmpty()) 0 else max(1, ((l.maxOf { it.at } - l.minOf { it.at }) / 86_400_000.0).roundToInt() + 1)

private class Closing(val who: String)

/** The album of one's own among those by person, and what its page can do that the others' can't. */
private const val ME = "\u0000me"
private class MeActs(val notMe: (String) -> Unit, val again: () -> Unit, val forget: () -> Unit)

@Composable
private fun Drawer(a: AlbumOf, onGone: () -> Unit) {
    val c = P.colors
    val scope = rememberCoroutineScope()
    val top = app.parley.android.ui.components.pageTop()
    val up = remember { Animatable(0f) }
    // The photos are held together only the first time this album is ever opened here; after that it opens on them, new ones or not.
    val prefs = androidx.compose.ui.platform.LocalContext.current.getSharedPreferences("albums-opened", android.content.Context.MODE_PRIVATE)
    val before = remember { prefs.getBoolean(a.id, false).also { if (!it) prefs.edit().putBoolean(a.id, true).apply() } }
    val cards = remember { Animatable(if (before) 1f else 0f) }
    var cardsOn by remember { mutableStateOf(before) }
    var person by remember { mutableStateOf<String?>(null) }
    // Photos of me: what was found of me here (kept on this phone), the selfie and the look, and the ones it asks about (PlanMe.kt).
    val context = androidx.compose.ui.platform.LocalContext.current
    var mine by remember { mutableStateOf(FaceMatch.album(context, a.id)) }
    var finding by remember { mutableStateOf(false) }
    var asking by remember { mutableStateOf(false) }
    var fresh by remember { mutableIntStateOf(0) }
    var catching by remember { mutableStateOf(false) }
    val change: (FaceMatch.Mine) -> Unit = { mine = it; FaceMatch.keep(context, a.id, it) }
    // Photos added since are looked through quietly, with the face kept from last time.
    LaunchedEffect(cardsOn, finding) {
        val was = mine; val me = if (cardsOn && !finding && was != null) FaceMatch.me(context) else null
        if (me == null || was == null || a.photos.all { it.id in was.seen }) return@LaunchedEffect
        catching = true
        try { if (FaceMatch.open(context)) FaceMatch.look(a.id, a.key, a.photos.map { it.id }, me, was) { _, _ -> }?.let(change) } finally { catching = false }
    }
    androidx.compose.runtime.DisposableEffect(Unit) { onDispose { kotlinx.coroutines.CoroutineScope(kotlinx.coroutines.Dispatchers.IO).launch { FaceMatch.close() } } }
    val myPhotos = remember(a, mine) { val own = mine?.mine?.toSet().orEmpty(); a.photos.filter { it.id in own } }
    val maybe = remember(a, mine) { mine?.maybe.orEmpty().filter { m -> a.photos.any { it.id == m.id } } }
    var closing by remember { mutableStateOf<Closing?>(null) }
    val fans = remember { HashMap<String, Rect>() }
    LaunchedEffect(Unit) { up.animateTo(1f, spring(0.92f, 210f)) }
    val leave: () -> Unit = { scope.launch { up.animateTo(0f, spring(1f, 380f)); onGone() } }
    val leaveCards: () -> Unit = if (before) leave else ({ scope.launch { cards.animateTo(0f, spring(1f, 340f)); cardsOn = false } })
    val leavePerson: () -> Unit = { person?.let { if (closing == null) closing = Closing(it) } }
    BackHandler { if (person != null) leavePerson() else if (cardsOn) leaveCards() else leave() }
    val shape = RoundedCornerShape(topStart = 34.dp, topEnd = 34.dp)
    Box(Modifier.fillMaxSize()) {
        Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = up.value.coerceIn(0f, 1f) }.background(Color.Black.copy(alpha = 0.4f)).pointerInput(Unit) { detectTapGestures { leave() } })
        Box(Modifier.fillMaxSize().padding(top = top + 10.dp).graphicsLayer { translationY = (1f - up.value) * size.height }) {
            Box(
                Modifier.fillMaxSize().graphicsLayer { val k = cards.value; scaleX = 1f - 0.05f * k; scaleY = scaleX; translationY = 6.dp.toPx() * k }
                    .clip(shape).background(c.background).pointerInput(Unit) { detectTapGestures { } },
            ) {
                if (!before) Gather(a, leave) { cardsOn = true; scope.launch { cards.animateTo(1f, spring(0.9f, 230f)) } }
                Box(Modifier.fillMaxSize().drawBehind { drawRect(Color.Black, alpha = 0.22f * cards.value.coerceIn(0f, 1f)) })
            }
            if (cardsOn) Box(
                Modifier.fillMaxSize().padding(top = 10.dp).graphicsLayer { translationY = (1f - cards.value) * size.height }
                    .clip(shape).background(if (c.dark) c.card else c.background).pointerInput(Unit) { detectTapGestures { } },
            ) {
                val away = remember { Animatable(0f) }
                LaunchedEffect(person, closing) { away.animateTo(if (person != null && closing == null) 1f else 0f, tween(300)) }
                Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = 1f - away.value; scaleX = 1f + 0.02f * away.value; scaleY = scaleX }) { People(a, fans, myPhotos, maybe.size, catching, fresh, onFind = { finding = true }, onAsk = { asking = true }, onBack = leaveCards) { if (person == null) person = it } }
                person?.let { w -> key(w) {
                    OnePerson(a, w, if (w == ME) myPhotos else a.photos.filter { it.who == w }, closing != null, fans[w], leavePerson, if (w != ME) null else MeActs(
                        notMe = { id -> mine?.let { m -> change(m.with(mine = m.mine - id, own = m.own - id, no = m.no - id + id)) } },
                        again = { person = null; finding = true },
                        forget = { FaceMatch.forget(context); person = null; mine = null },
                    )) { person = null; closing = null }
                } }
                androidx.compose.animation.AnimatedVisibility(finding, enter = fadeIn(tween(260)) + androidx.compose.animation.scaleIn(spring(1f, 300f), 1.04f), exit = fadeOut(tween(300))) {
                    MeFlow(a, onClose = { finding = false }) { m -> mine = m; finding = false; fresh++; if (m.mine.isEmpty() && m.maybe.isNotEmpty()) asking = true }
                }
                if (asking) MeAsk(a, maybe, { id, yes -> mine?.let { m -> change(m.with(maybe = m.maybe.filter { it.id != id }, mine = if (yes) m.mine - id + id else m.mine, no = if (yes) m.no else m.no + id)) } }) { asking = false }
            }
        }
    }
}

// ---------- 1. Gathering ----------

private class Loose(val x: Float, val y: Float, val size: Float)

/** Where it all lies before it is gathered, in dp (plan-album.tsx scatter): faces at the edges, the photos pushed apart between them. */
private fun scatter(tiles: List<AlbumPhoto>, seats: Int, w: Float, h: Float): Pair<List<Offset>, List<Loose>> {
    fun size(id: String) = (w * 0.19f).coerceIn(54f, 88f) * (0.86f + seeded(id, 3) * 0.34f)
    val faces = List(seats) { i ->
        if (i == 0) return@List Offset(w * 0.5f, 34f)
        val left = i % 2 == 1
        val rows = seats / 2
        val row = (i - 1) / 2
        val k = if (rows <= 1) 0.5f else row / (rows - 1f)
        Offset(if (left) 42f else w - 42f, h * (0.3f + 0.52f * k) + (if (left) -h * 0.05f else h * 0.05f))
    }
    class P2(var x: Float, var y: Float, val r: Float)
    val p = tiles.mapIndexed { i, t ->
        val a = i * 2.399963f + seeded(t.id, 1) * 0.6f
        val d = sqrt((i + 0.6f) / max(1, tiles.size))
        P2(w / 2 + cos(a) * w * 0.34f * d, h * 0.52f + sin(a) * h * 0.36f * d, size(t.id) * 0.62f)
    }
    repeat(240) {
        for (i in p.indices) {
            val a = p[i]
            for (j in i + 1 until p.size) {
                val b = p[j]
                val dx = (b.x - a.x).let { if (it == 0f) 0.1f else it }
                val dy = (b.y - a.y).let { if (it == 0f) 0.1f else it }
                val d = hypot(dx, dy)
                val over = (a.r + b.r + 6 - d) / 2
                if (over > 0) { a.x -= dx / d * over; a.y -= dy / d * over; b.x += dx / d * over; b.y += dy / d * over }
            }
            for (f in faces) {
                val dx = (a.x - f.x).let { if (it == 0f) 0.1f else it }
                val dy = (a.y - f.y - 8).let { if (it == 0f) 0.1f else it }
                val d = hypot(dx, dy)
                val over = a.r + 42 - d
                if (over > 0) { a.x += dx / d * over; a.y += dy / d * over }
            }
            val m = a.r * 0.86f + 4
            a.x = a.x.coerceIn(m, max(m, w - m)); a.y = a.y.coerceIn(m, max(m, h - m))
        }
    }
    // A tilted square can still catch a face's name in a crowded corner: it steps away, a little smaller each time.
    return faces to p.mapIndexed { i, s ->
        var x = s.x; var y = s.y; var sz = size(tiles[i].id)
        repeat(24) {
            val half = sz * 0.58f
            val f = faces.firstOrNull { abs(x - it.x) < half + 36 && y + half > it.y - 26 && y - half < it.y + 48 } ?: return@repeat
            x = (x + if (x < f.x) -3 else 3).coerceIn(half + 4, max(half + 4, w - half - 4))
            y = (y + if (y < f.y) -3 else 3).coerceIn(half + 4, max(half + 4, h - half - 4))
            sz *= 0.96f
        }
        Loose(x, y, sz)
    }
}

/** A name set as large as it goes: short words share a line, and the widest line runs a little past the drawer's sides. */
private fun bigWords(title: String, w: Float): Pair<List<String>, Float> {
    val words = title.trim().split(Regex("\\s+")).filter { it.isNotEmpty() }
    val longest = max(5, words.maxOfOrNull { it.length } ?: 0)
    val lines = ArrayList<String>()
    for (x in words) if (lines.isNotEmpty() && lines.last().length + 1 + x.length <= longest) lines[lines.size - 1] = lines.last() + " " + x else lines += x
    val shown = lines.take(4)
    return shown to min(200f, w * 1.08f / (max(4, shown.maxOfOrNull { it.length } ?: 4) * 0.55f))
}

private class Flight(val n: Int, val photo: AlbumPhoto, val cell: Int)

@Composable
private fun Gather(a: AlbumOf, onClose: () -> Unit, onDone: () -> Unit) {
    val c = P.colors
    val feel = LocalHapticFeedback.current
    val total = a.photos.size
    val counts = remember(a) { a.photos.groupBy { it.who }.map { it.key to it.value.size }.sortedByDescending { it.second } }
    val seats = remember(a) { if (counts.size > 8) counts.take(7).map { it.first } + "+" else counts.map { it.first } }
    // Some of each person's in turn lie loose; the rest come from their hands.
    val (tiles, rest) = remember(a) {
        val by = counts.map { (w, _) -> a.photos.filter { it.who == w } }
        val turn = ArrayList<AlbumPhoto>()
        var i = 0
        while (turn.size < total) { for (l in by) l.getOrNull(i)?.let { turn += it }; i++ }
        val loose = min(total, if (seats.size > 6) 6 else if (seats.size > 4) 7 else CELLS - 1)
        turn.take(loose) to turn.drop(loose)
    }
    val start = if (rest.isNotEmpty()) tiles.size else 0
    var count by remember { mutableIntStateOf(start) }
    var held by remember { mutableStateOf(false) }
    val all = count >= total
    val together = held || all
    val flights = remember { mutableStateListOf<Flight>() }
    val cells = remember { mutableStateMapOf<Int, AlbumPhoto>() }
    var giving by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(held) {
        if (held) {
            delay(520)
            var n = 0
            var by = 1f
            var pace = 190f
            while (count < total) {
                // Faster and faster: the wait shrinks to a flutter, then more come at a time, so hundreds are in within a few seconds.
                pace = max(34f, pace * 0.88f)
                if (n > 14) by *= 1.16f
                count = min(total, count + by.toInt())
                feel.performHapticFeedback(if (count == total) HapticFeedbackType.LongPress else HapticFeedbackType.TextHandleMove)
                rest.getOrNull(count - start - 1)?.let { p ->
                    n++
                    giving = p.who
                    flights += Flight(n, p, if (n <= CELLS - tiles.size) tiles.size + n - 1 else (n * 4) % CELLS)
                }
                delay(pace.toLong())
            }
            giving = null
        } else if (count < total) {
            giving = null
            cells.clear()
            while (count > start) { count = max(start, count - max(1, (count - start) / 8)); delay(26) }
        }
    }
    val hold = Modifier.pointerInput(Unit) {
        awaitEachGesture {
            awaitFirstDown()
            val done = count >= total
            if (!done) { held = true; feel.performHapticFeedback(HapticFeedbackType.LongPress) }
            waitForUpOrCancellation()
            held = false
        }
    }
    val density = LocalDensity.current
    Column(Modifier.fillMaxSize()) {
        Box(Modifier.fillMaxWidth().padding(start = 14.dp, end = 14.dp, top = 14.dp)) {
            CircleButton(Lucide.x, t("common.close"), onClick = onClose)
            Txt(t("chats.plan.albumTitle"), P.type.headline.copy(fontSize = 17.sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.align(Alignment.Center))
        }
        Box(Modifier.fillMaxWidth().weight(1f)) {
            // The plan's name, as large as the drawer is wide and a little more, a word to a line, faint behind everything.
            BoxWithConstraints(Modifier.fillMaxWidth()) {
                val (lines, sz) = remember(a.title, maxWidth) { bigWords(a.title, maxWidth.value) }
                val style = P.type.title.copy(fontSize = sz.sp, lineHeight = (sz * 0.84f).sp, letterSpacing = (-sz * 0.06f).sp)
                Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                    lines.forEach { l -> androidx.compose.foundation.text.BasicText(l, Modifier.wrapContentWidth(unbounded = true), style.copy(color = c.foreground.copy(alpha = 0.07f), fontWeight = FontWeight.Black), softWrap = false, maxLines = 1) }
                }
            }
            BoxWithConstraints(Modifier.fillMaxSize().then(hold)) {
                val w = maxWidth.value
                val h = maxHeight.value
                val (faces, spots) = remember(a, w, h) { scatter(tiles, seats.size, w, h) }
                val cell = ((min(w - 168, h - 172) - 16) / GRID).coerceIn(44f, 86f)
                val gridW = GRID * cell + (GRID - 1) * 8
                val mx = w / 2
                val my = h / 2 - 4
                fun cellAt(i: Int) = Offset(mx - gridW / 2 + (i % GRID) * (cell + 8) + cell / 2, my - gridW / 2 + (i / GRID) * (cell + 8) + cell / 2)
                fun place(i: Int): Offset {
                    val r = -PI.toFloat() / 2 - i.toFloat() / max(1, seats.size) * PI.toFloat() * 2
                    val cs = cos(r); val sn = sin(r)
                    val reach = gridW / 2 / max(abs(cs), abs(sn)) + 42
                    return Offset((mx + cs * reach).coerceIn(38f, w - 38f), (my + sn * reach + if (sn < -0.4f) -12f else 0f).coerceIn(28f, h - 40f))
                }
                val round = RoundedCornerShape((cell * 0.26f).dp)
                val ground = c.foreground.copy(alpha = 0.08f)
                tiles.forEachIndexed { i, p ->
                    key(p.id) {
                        val s = spots[i]
                        val g = cellAt(i % CELLS)
                        val rx = (seeded(p.id, 1) - 0.5f) * 34; val ry = (seeded(p.id, 2) - 0.5f) * 40; val rz = (seeded(p.id, 3) - 0.5f) * 24
                        val come = remember { Animatable(0f) }
                        val tint = remember { Animatable(0f) }
                        val to = remember { Animatable(0f) }
                        LaunchedEffect(Unit) {
                            delay((180 + s.y / h * 750).toLong())
                            launch { come.animateTo(1f, spring(0.62f, 120f)) }
                            delay(120); tint.animateTo(1f, tween(900))
                        }
                        LaunchedEffect(together) { if (together) delay(i * 35L); to.animateTo(if (together) 1f else 0f, if (together) spring(0.78f, 150f) else spring(0.72f, 95f)) }
                        val img = PlanPhotos.rememberSmall(a.id, a.key, p.id)
                        val over = PlanPhotos.rememberSmall(a.id, a.key, cells[i % CELLS]?.id)
                        Box(
                            Modifier.size(cell.dp).graphicsLayer {
                                val k = to.value
                                val e = come.value
                                val sc = (s.size / cell + (1f - s.size / cell) * k) * (0.18f + 0.82f * e)
                                translationX = (s.x + (g.x - s.x) * k - cell / 2) * density.density
                                translationY = (s.y + (g.y - s.y) * k - cell / 2) * density.density
                                scaleX = sc; scaleY = sc
                                rotationX = rx * (1f - k); rotationY = ry * (1f - k); rotationZ = rz * (1f - k)
                                cameraDistance = 12f * density.density
                                alpha = (e * 2.5f).coerceIn(0f, 1f)
                                shape = round; clip = true
                            }.filled(over?.takeIf { together } ?: img, ground) { tint.value },
                        )
                    }
                }
                // Cells with no loose photo of their own, filled as the first one lands.
                if (together) for (i in tiles.size until CELLS) cells[i]?.let { p ->
                    val at = cellAt(i)
                    Box(Modifier.offset((at.x - cell / 2).dp, (at.y - cell / 2).dp).size(cell.dp).clip(round).filled(PlanPhotos.rememberSmall(a.id, a.key, p.id), ground))
                }
                flights.toList().forEach { f ->
                    key(f.n, f.photo.id) {
                        val go = remember { Animatable(0f) }
                        LaunchedEffect(Unit) { go.animateTo(1f, tween(500, easing = androidx.compose.animation.core.CubicBezierEasing(0.3f, 0.7f, 0.2f, 1f))); if (held || count >= total) cells[f.cell] = f.photo; flights.remove(f) }
                        val from = place(seats.indexOf(f.photo.who).let { if (it < 0) seats.size - 1 else it })
                        val g = cellAt(f.cell)
                        val turn = (seeded(f.photo.id, 5) - 0.5f) * 70
                        val img = PlanPhotos.rememberSmall(a.id, a.key, f.photo.id)
                        Box(Modifier.size(cell.dp).graphicsLayer {
                            val k = go.value
                            translationX = (from.x + (g.x - from.x) * k - cell / 2) * density.density
                            translationY = (from.y + (g.y - from.y) * k - cell / 2) * density.density
                            val sc = if (k < 0.5f) 0.2f + 0.96f * (k / 0.5f) else 1.16f - 0.16f * ((k - 0.5f) / 0.5f)
                            scaleX = sc; scaleY = sc; rotationZ = turn * (1f - k); alpha = (k * 6).coerceIn(0f, 1f)
                            shape = round; clip = true
                        }.filled(img, ground))
                    }
                }
                seats.forEachIndexed { i, id ->
                    key(id) {
                        val come = remember { Animatable(0f) }
                        val to = remember { Animatable(0f) }
                        val lean = remember { Animatable(0f) }
                        LaunchedEffect(Unit) { delay(1050 + i * 80L); come.animateTo(1f, spring(0.6f, 260f)) }
                        LaunchedEffect(together) { to.animateTo(if (together) 1f else 0f, spring(0.78f, 120f)) }
                        LaunchedEffect(giving) { lean.animateTo(if (giving == id && !all) 1f else 0f, spring(0.5f, 500f)) }
                        val f = faces[i]; val g = place(i)
                        Column(
                            Modifier.width(76.dp).graphicsLayer {
                                val k = to.value
                                val x = f.x + (g.x - f.x) * k; val y = f.y + (g.y - f.y) * k
                                translationX = (x - 38) * density.density; translationY = (y - 24) * density.density
                                scaleX = 0.3f + 0.7f * come.value; scaleY = scaleX; alpha = (come.value * 2).coerceIn(0f, 1f)
                            },
                            horizontalAlignment = Alignment.CenterHorizontally,
                        ) {
                            Box(Modifier.graphicsLayer { val k = lean.value; scaleX = 1f - 0.12f * k; scaleY = scaleX; translationX = (mx - g.x) * 0.06f * k * density.density; translationY = (my - g.y) * 0.06f * k * density.density }) {
                                if (id == "+") Box(Modifier.size(48.dp).clip(CircleShape).background(c.foreground), contentAlignment = Alignment.Center) { Txt("+" + Fmt.number(counts.size - 7), P.type.subhead.copy(fontSize = 15.sp), color = c.background, weight = FontWeight.SemiBold) }
                                else a.face(id).let { Avatar(it.full, it.hue, it.photo, 48.dp) }
                            }
                            if (id != "+") Txt(a.face(id).name, P.type.caption.copy(fontSize = 10.5.sp, lineHeight = 12.sp), color = c.foreground.copy(alpha = 0.72f), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.padding(top = 2.dp))
                        }
                    }
                }
            }
        }
        val foot = app.parley.android.ui.components.pageFoot()
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = foot + 22.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
            val said = t(if (all) "chats.plan.albumSeeAll" else if (held) "chats.plan.albumGathering" else "chats.plan.albumHold", "count" to Fmt.number(total))
            Box(if (all && !held) Modifier else hold.semantics { onClick { count = total; true } }) {
                PillKey(onClick = if (all && !held) onDone else null, padding = 24.dp) {
                    AnimatedContent(said, transitionSpec = { (fadeIn(tween(180)) + slideInVertically { it / 2 }).togetherWith(fadeOut(tween(120)) + slideOutVertically { -it / 2 }) }, label = "hold") { s -> Txt(s, P.type.subhead.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold, maxLines = 1) }
                }
            }
            Box(Modifier.fillMaxWidth().height(78.dp), contentAlignment = Alignment.TopCenter) {
                AnimatedContent(all, transitionSpec = { (fadeIn(tween(300, 200)) + slideInVertically(tween(420, 200)) { it / 3 }).togetherWith(fadeOut(tween(220)) + slideOutVertically(tween(260)) { it / 3 }) }, label = "lines") { done ->
                    Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        if (done) {
                            Sentence("chats.plan.albumLine3", listOf("photos" to { Chip { Stack3(a, tiles); ChipWord(Fmt.number(total)) } }, "days" to { Chip { ChipWord(dayCount(daysOver(a.photos))) } }))
                            counts.firstOrNull()?.let { (w, n) -> Sentence("chats.plan.albumLine4", listOf("name" to { Chip { a.face(w).let { Avatar(it.full, it.hue, it.photo, 20.dp); ChipWord(it.name) } } }, "count" to { Chip { ChipWord(Fmt.number(n)) } })) }
                        } else {
                            Sentence("chats.plan.albumLine1", listOf(
                                "friends" to { Chip { Row(horizontalArrangement = Arrangement.spacedBy((-8).dp)) { counts.take(4).forEach { (w, _) -> a.face(w).let { Avatar(it.full, it.hue, it.photo, 20.dp) } } }; ChipWord(if (counts.size > 1) t("chats.plan.albumFriends", "count" to Fmt.number(counts.size)) else a.face(counts.firstOrNull()?.first.orEmpty()).name) } },
                                "photos" to { Chip { Stack3(a, tiles); ChipWord(Fmt.number(total)) } },
                            ))
                            // Only while they gather: before that, the line above already says how many there are.
                            if (count > start) Sentence("chats.plan.albumLine2", listOf("count" to { Chip { RollingText(Fmt.number(count), P.type.subhead.copy(fontSize = 15.5.sp), c.foreground, FontWeight.SemiBold) } }))
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ChipWord(s: String) = Txt(s, P.type.subhead.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold, maxLines = 1)

/** A piece of a sentence on the key's own glass ("[84] photos over [5 days]"): it tells, and takes no press. */
@Composable
private fun Chip(content: @Composable () -> Unit) {
    Row(Modifier.height(34.dp).liquidGlass(P.colors, CircleShape).padding(horizontal = 13.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) { content() }
}

/** A sentence with chips in it, each language keeping its own order of words. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun Sentence(name: String, parts: List<Pair<String, @Composable () -> Unit>>) {
    val said = t(name, *parts.mapIndexed { i, p -> p.first to "\u0001$i\u0001" }.toTypedArray())
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp, Alignment.CenterHorizontally), verticalArrangement = Arrangement.spacedBy(4.dp), itemVerticalAlignment = Alignment.CenterVertically) {
        said.split('\u0001').forEachIndexed { i, s ->
            if (i % 2 == 1) parts.getOrNull(s.toIntOrNull() ?: -1)?.second?.invoke()
            else if (s.isNotBlank()) Txt(s.trim(), P.type.subhead.copy(fontSize = 15.5.sp), color = P.colors.mutedForeground, maxLines = 1)
        }
    }
}

@Composable
private fun Stack3(a: AlbumOf, tiles: List<AlbumPhoto>) {
    val c = P.colors
    Box(Modifier.size(36.dp, 20.dp)) {
        tiles.take(3).forEachIndexed { i, p ->
            Box(Modifier.offset((i * 8).dp).size(20.dp).graphicsLayer { rotationZ = (i - 1) * 11f }.clip(RoundedCornerShape(6.dp)).filled(PlanPhotos.rememberSmall(a.id, a.key, p.id), c.muted))
        }
    }
}

// ---------- 2. By person ----------

@Composable
private fun People(a: AlbumOf, fans: HashMap<String, Rect>, mine: List<AlbumPhoto>, maybe: Int, catching: Boolean, fresh: Int, onFind: () -> Unit, onAsk: () -> Unit, onBack: () -> Unit, onOpen: (String) -> Unit) {
    val c = P.colors
    val scope = rememberCoroutineScope()
    val feel = LocalHapticFeedback.current
    val groups = remember(a) { a.photos.groupBy { it.who }.map { (w, l) -> w to l.sortedByDescending { it.at } }.sortedByDescending { it.second[0].at } }
    val context = androidx.compose.ui.platform.LocalContext.current
    var stars by remember { mutableStateOf(FaceMatch.stars(context, a.id)) }
    // Mine first, then those starred, then the rest, the newest first in each.
    val shown = remember(groups, mine, stars) { (if (mine.isEmpty()) emptyList() else listOf(ME to mine.sortedByDescending { it.at })) + groups.filter { it.first in stars } + groups.filter { it.first !in stars } }
    val list = androidx.compose.foundation.lazy.rememberLazyListState()
    LaunchedEffect(fresh, stars) { if (fresh > 0 || stars.isNotEmpty()) list.animateScrollToItem(0) }
    val foot = app.parley.android.ui.components.pageFoot()
    Column(Modifier.fillMaxSize()) {
        Row(Modifier.fillMaxWidth().padding(start = 14.dp, end = 14.dp, top = 14.dp), verticalAlignment = Alignment.CenterVertically) {
            CircleButton(Lucide.chevronLeft, t("common.back"), onClick = onBack)
            Spacer(Modifier.weight(1f))
            if (mine.isEmpty()) PillKey(onClick = if (maybe > 0) onAsk else onFind) {
                Icon(Lucide.scanFace, c.foreground, size = 20.dp, stroke = 2f)
                Txt(t(if (maybe > 0) "chats.plan.meAsk" else "chats.plan.me"), P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.padding(start = 8.dp))
            }
        }
        Heading(a.title, t("chats.plan.albumSub", "count" to Fmt.number(a.photos.size), "people" to Fmt.number(groups.size)))
        LazyColumn(Modifier.fillMaxWidth().weight(1f).padding(top = 16.dp), list, contentPadding = androidx.compose.foundation.layout.PaddingValues(start = 12.dp, end = 12.dp, bottom = foot + 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            itemsIndexed(shown, key = { _, g -> if (g.first == ME) "me$fresh" else g.first }) { gi, (w, list) ->
                val me = w == ME
                val lands = me && fresh > 0
                val rise = remember { Animatable(0f) }
                val dip = remember { Animatable(1f) }
                LaunchedEffect(Unit) { delay(80 + min(gi, 5) * 60L); rise.animateTo(1f, if (lands) spring(0.66f, 150f) else spring(0.86f, 170f)) }
                Box(Modifier.animateItem()) {
                Column(
                    Modifier.fillMaxWidth().height(252.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; translationY = (1f - rise.value) * (if (lands) -90 else 46).dp.toPx(); alpha = rise.value.coerceIn(0f, 1f); val s = dip.value * (if (lands) 0.86f + 0.14f * rise.value else 1f); scaleX = s; scaleY = s }
                        .clip(RoundedCornerShape(28.dp)).background(if (c.dark) Color.White.copy(alpha = 0.07f) else c.foreground.copy(alpha = 0.05f))
                        .irisSweep(lands).semantics { contentDescription = if (me) t("chats.plan.me") else a.face(w).name }
                        .press(scaleTo = 0.97f) { feel.performHapticFeedback(HapticFeedbackType.LongPress); scope.launch { dip.animateTo(1.02f, tween(110)); onOpen(w); dip.animateTo(1f, spring(0.8f, 300f)) } }
                        .padding(top = 14.dp),
                ) {
                    Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        val dim = c.mutedForeground
                        Icon(Lucide.clock, dim, size = 14.dp, stroke = 2.2f); Txt(Fmt.dayLabel(list[0].at), P.type.footnote.copy(fontSize = 13.5.sp), color = dim, weight = FontWeight.Medium, maxLines = 1)
                        Spacer(Modifier.width(6.dp))
                        Icon(Lucide.images, dim, size = 14.dp, stroke = 2.2f); Txt(Fmt.number(list.size), P.type.footnote.copy(fontSize = 13.5.sp), color = dim, weight = FontWeight.Medium)
                        if (me && catching) Icon(Lucide.loaderCircle, dim, size = 14.dp, stroke = 2.2f)
                    }
                    Txt(if (me) t("chats.plan.me") else a.face(w).name, P.type.title.copy(fontSize = 21.sp, lineHeight = 27.sp, letterSpacing = (-0.4).sp), weight = FontWeight.Bold, maxLines = 1, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 6.dp))
                    Spacer(Modifier.weight(1f))
                    // Their newest three, like cards in a hand: the newest upright in front, the others leaning away behind it.
                    Box(Modifier.fillMaxWidth().height(156.dp), contentAlignment = Alignment.TopCenter) {
                        val three = list.take(3)
                        val order = if (three.size == 3) listOf(three[1] to -1f, three[2] to 1f, three[0] to 0f) else if (three.size == 2) listOf(three[1] to 0.5f, three[0] to -0.5f) else listOf(three[0] to 0f)
                        order.forEach { (p, off) ->
                            val open = remember(p.id) { Animatable(0f) }
                            LaunchedEffect(Unit) { delay(200 + min(gi, 5) * 60L + if (off == 0f) 0L else 90L); open.animateTo(1f, spring(0.72f, 170f)) }
                            val front = p === three[0]
                            Box(
                                Modifier.then(if (front) Modifier.onGloballyPositioned { fans[w] = it.boundsInRoot() } else Modifier)
                                    .graphicsLayer { val k = open.value; translationY = 150.dp.toPx() + ((if (off == 0f) 6 else 24).dp.toPx() - 150.dp.toPx()) * k; translationX = off * 98.dp.toPx() * k; rotationZ = off * 9 * k }
                                    .layout { m, _ -> val q = m.measure(Constraints.fixed(112.dp.roundToPx(), 176.dp.roundToPx())); layout(q.width, 156.dp.roundToPx()) { q.place(0, 0) } }
                                    .clip(RoundedCornerShape(17.dp)).filled(PlanPhotos.rememberSmall(a.id, a.key, p.id), c.muted),
                            )
                        }
                    }
                }
                if (!me) {
                    val on = w in stars
                    val pop = remember { Animatable(1f) }
                    Box(Modifier.align(Alignment.TopEnd).padding(top = 4.dp, end = 6.dp).size(40.dp).graphicsLayer { scaleX = pop.value; scaleY = pop.value; rotationZ = (pop.value - 1f) * 60f }.semantics { contentDescription = t(if (on) "thread.msg.unstar" else "thread.msg.star") + ", " + a.face(w).name }
                        .press(scaleTo = 0.75f) { feel.performHapticFeedback(if (on) HapticFeedbackType.TextHandleMove else HapticFeedbackType.Confirm); stars = if (on) stars - w else stars + w; FaceMatch.keepStars(context, a.id, stars); scope.launch { pop.snapTo(0.4f); pop.animateTo(1f, spring(0.42f, 380f)) } }, contentAlignment = Alignment.Center) {
                        if (on) Star() else Icon(Lucide.star, c.foreground.copy(alpha = 0.4f), size = 20.dp, stroke = 2f)
                    }
                } else if (maybe > 0) Row(Modifier.align(Alignment.TopEnd).padding(top = 10.dp, end = 12.dp).height(32.dp).metal(c, CircleShape).press(scaleTo = 0.95f, onClick = onAsk).padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Txt(t("chats.plan.meAsk"), P.type.footnote.copy(fontSize = 13.sp), color = c.metalText, weight = FontWeight.SemiBold, maxLines = 1)
                    Txt(Fmt.number(maybe), P.type.footnote.copy(fontSize = 13.sp), color = c.metalText.copy(alpha = 0.6f), weight = FontWeight.SemiBold)
                }
                }
            }
        }
    }
}

/** A starred album's star, filled. */
@Composable
private fun Star() = Canvas(Modifier.size(20.dp)) {
    val p = Path()
    for (i in 0 until 10) {
        val r = if (i % 2 == 0) size.width * 0.5f else size.width * 0.235f
        val x = size.width / 2 + r * sin(i * PI / 5).toFloat(); val y = size.height * 0.53f - r * cos(i * PI / 5).toFloat()
        if (i == 0) p.moveTo(x, y) else p.lineTo(x, y)
    }
    p.close()
    drawPath(p, Color(0xFFF5A800))
    drawPath(p, Color(0xFFF5A800), style = androidx.compose.ui.graphics.drawscope.Stroke(size.width * 0.09f, join = androidx.compose.ui.graphics.StrokeJoin.Round))
}

@Composable
private fun Heading(title: String, under: String) {
    Column(Modifier.fillMaxWidth().padding(horizontal = 24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(2.dp)) {
        Txt(title, P.type.title.copy(fontSize = 21.sp, lineHeight = 27.sp, letterSpacing = (-0.4).sp), weight = FontWeight.Bold, maxLines = 1, align = TextAlign.Center)
        Txt(under, P.type.footnote.copy(fontSize = 14.sp), color = P.colors.mutedForeground, maxLines = 1)
    }
}

// ---------- 3. One person's, one at a time ----------

private const val PER = 5

@Composable
private fun OnePerson(a: AlbumOf, who: String, all: List<AlbumPhoto>, closing: Boolean, fan: Rect?, onBack: () -> Unit, mine: MeActs?, onGone: () -> Unit) {
    val c = P.colors
    val scope = rememberCoroutineScope()
    val feel = LocalHapticFeedback.current
    val rtl = if (LocalLayoutDirection.current == LayoutDirection.Rtl) -1f else 1f
    val photos = remember(all) { all.sortedBy { it.at } }
    val n = photos.size
    val context = androidx.compose.ui.platform.LocalContext.current
    var saving by remember { mutableStateOf(false) }
    val saveAll: () -> Unit = {
        saving = true
        scope.launch {
            var kept = 0
            for (p in photos) {
                val bytes = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { app.parley.android.ParleyApp.instance.repo.engine.planPhoto(a.id, a.key, p.id, false) }.getOrNull() }
                if (bytes != null && bytes.isNotEmpty() && app.parley.android.ui.thread.savePicture(context, bytes, p.at)) kept++
            }
            saving = false
            feel.performHapticFeedback(if (kept > 0) HapticFeedbackType.Confirm else HapticFeedbackType.Reject)
            app.parley.android.ui.components.Toasts.show(t(if (kept > 0) "settings.business.saved" else "chats.plan.failed"))
        }
    }
    val pos = remember { Animatable(0f) }
    var at by remember { mutableIntStateOf(0) }
    val show = remember { Animatable(0f) }
    val fly = remember { Animatable(0f) }
    var row by remember { mutableStateOf<Rect?>(null) }
    var big by remember { mutableStateOf<AlbumPhoto?>(null) }
    LaunchedEffect(closing) {
        if (!closing) show.animateTo(1f, spring(1f, 260f))
        else { launch { show.animateTo(0f, tween(200)) }; fly.animateTo(1f, tween(430, easing = FastOutSlowInEasing)); onGone() }
    }
    fun settle(to: Int, v: Float = 0f) {
        val next = to.coerceIn(0, n - 1)
        if (next != at) { feel.performHapticFeedback(HapticFeedbackType.TextHandleMove); at = next }
        scope.launch { pos.animateTo(next.toFloat(), spring(1f, 380f), initialVelocity = v) }
    }
    // Follows a finger, `per` pixels a photo; thrown, it goes on to the next one.
    fun Modifier.pulls(per: () -> Float) = pointerInput(n) {
        var from = 0f; var moved = 0f
        val speed = VelocityTracker()
        detectHorizontalDragGestures(
            onDragStart = { from = pos.value; moved = 0f; speed.resetTracking() },
            onDragEnd = {
                // A light flick, or a fifth of the way across, is enough for the next one.
                val v = -speed.calculateVelocity().x * rtl / per()
                val gone = pos.value - from
                settle(if (abs(v) > 0.45f && sign(v) == sign(gone)) (if (v > 0) ceil(pos.value) else floor(pos.value)).toInt() else if (abs(gone) < 1f && abs(gone) > 0.2f) (from + sign(gone)).roundToInt() else pos.value.roundToInt(), v)
            },
            onDragCancel = { settle(pos.value.roundToInt()) },
        ) { ch, dx ->
            ch.consume(); speed.addPosition(ch.uptimeMillis, ch.position); moved += dx
            val p = (from - moved * rtl / per()).coerceIn(-0.35f, n - 1 + 0.35f)
            scope.launch { pos.snapTo(p) }
            val now = p.roundToInt().coerceIn(0, n - 1)
            if (now != at) { at = now; feel.performHapticFeedback(HapticFeedbackType.TextHandleMove) }
        }
    }
    val foot = app.parley.android.ui.components.pageFoot()
    var stepPx by remember { mutableStateOf(900f) }
    val photoStep = with(LocalDensity.current) { (PER * 9).dp.toPx() }
    Box(Modifier.fillMaxSize()) {
        Column(Modifier.fillMaxSize()) {
            Row(Modifier.fillMaxWidth().padding(start = 14.dp, end = 14.dp, top = 14.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = show.value.coerceIn(0f, 1f) }, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                CircleButton(Lucide.chevronLeft, t("common.back"), onClick = onBack)
                Spacer(Modifier.weight(1f))
                CircleButton(Lucide.download, t("chats.plan.saveAll"), enabled = !saving, onClick = saveAll)
                if (mine != null) CircleButton(Lucide.ellipsis, t("common.more")) {
                    app.parley.android.ui.components.Menus.show(app.parley.android.ui.components.MenuSpec(listOf(
                        app.parley.android.ui.components.MenuItem("no", t("chats.plan.meNo"), Lucide.userX) {
                            val cur = photos.getOrNull(at)
                            if (cur != null) { if (n <= 1) onBack() else if (at == n - 1) { at = n - 2; scope.launch { pos.snapTo((n - 2).toFloat()) } }; mine.notMe(cur.id) }
                        },
                        app.parley.android.ui.components.MenuItem("again", t("chats.plan.meAgain"), Lucide.scanFace) { mine.again() },
                        app.parley.android.ui.components.MenuItem("forget", t("chats.plan.meForget"), Lucide.trash2, danger = true) { mine.forget() },
                    )))
                }
            }
            Box(Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = show.value.coerceIn(0f, 1f) }) { Heading(if (who == ME) t("chats.plan.me") else a.face(who).name, t("chats.plan.albumPersonSub", "count" to Fmt.number(n), "days" to dayCount(daysOver(photos)))) }
            BoxWithConstraints(
                Modifier.fillMaxWidth().weight(1f).padding(top = 16.dp).onGloballyPositioned { row = it.boundsInRoot() }
                    .pulls { stepPx }
                    .pointerInput(n) { detectTapGestures { o -> val mid = size.width / 2f; val side = size.width * 0.38f; if (abs(o.x - mid) < side) big = photos[at] else settle(at + (sign(o.x - mid) * rtl).toInt()) } },
            ) {
                val dens = LocalDensity.current.density
                val fw = min(min(maxWidth.value - 64, (maxHeight.value - 4) * 0.79f), 380f)
                val fh = min(maxHeight.value, fw / 0.79f)
                androidx.compose.runtime.SideEffect { stepPx = (fw + 12) * dens }
                photos.forEachIndexed { i, p ->
                    if (abs(i - at) <= 2) key(p.id) {
                        // The big copy for the one showing and its neighbours, the small one until it is there.
                        val small = PlanPhotos.rememberSmall(a.id, a.key, p.id)
                        val full = if (abs(i - at) <= 1) PlanPhotos.remember(a.id, a.key, p.id) else null
                        Box(
                            Modifier.semantics { contentDescription = Fmt.dateTime(p.at) }.layout { m, box ->
                                val off = i - pos.value
                                // Side by side, each its whole size: only the row moves, with the finger.
                                val x = off * (fw + 12) * rtl
                                val q = m.measure(Constraints.fixed((fw * dens).roundToInt(), (fh * dens).roundToInt()))
                                layout(box.maxWidth, box.maxHeight) {
                                    q.placeWithLayer((box.maxWidth - q.width) / 2 + (x * dens).roundToInt(), (box.maxHeight - q.height) / 2) {
                                        val e = show.value
                                        alpha = (if (closing && i != at) e else if (i == at) (e * 3).coerceIn(0f, 1f) else e.coerceIn(0f, 1f))
                                        if (!closing) translationX = -(1f - e) * (if (i == 0 && at == 0) size.width * 0.6f else -40 * dens)
                                        val f = fly.value; val r = row; val b = fan
                                        if (f > 0f && i == at && r != null && b != null) {
                                            translationX = (b.center.x - r.center.x) * f; translationY = (b.top + 88 * dens + 6 * dens - r.center.y) * f
                                            val sc = 1f + (112 * dens / size.width - 1f) * f
                                            scaleX = sc; scaleY = sc
                                        }
                                        shape = RoundedCornerShape(26.dp); clip = true
                                    }
                                }
                            }.filled(full ?: small, c.foreground.copy(alpha = 0.08f)),
                        )
                    }
                }
            }
            val cur = photos.getOrNull(at)
            Column(Modifier.fillMaxWidth().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = show.value.coerceIn(0f, 1f) }.padding(bottom = foot + 14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Txt(cur?.let { Fmt.dayLabel(it.at) }.orEmpty(), P.type.headline.copy(fontSize = 16.sp), weight = FontWeight.SemiBold, modifier = Modifier.padding(top = 16.dp, bottom = 16.dp))
                Box(
                    Modifier.fillMaxWidth().height(92.dp).semantics { contentDescription = t("chats.plan.albumWhen") }.pulls { photoStep }
                        .pointerInput(n) { detectTapGestures { o -> settle((pos.value + (o.x - size.width / 2f) * rtl / (PER * 9.dp.toPx())).roundToInt()) } },
                    contentAlignment = Alignment.TopCenter,
                ) {
                    val ink = c.foreground
                    Canvas(Modifier.fillMaxSize()) {
                        val mid = size.width / 2
                        val tick = 9.dp.toPx()
                        val base = 86.dp.toPx()
                        for (i in 0..max(0, (n - 1) * PER)) {
                            val x = (i / PER.toFloat() - pos.value) * PER * tick
                            val far = abs(x) / mid
                            if (far > 1f) continue
                            // A hill: tall by the middle, falling away to the ends.
                            val tall = (7 + 17 * exp(-(x / 44.dp.toPx()) * (x / 44.dp.toPx()))).dp.toPx()
                            drawRoundRect(ink, Offset(mid + x * rtl - 1.dp.toPx(), base - tall), Size(2.dp.toPx(), tall), CornerRadius(1.dp.toPx()), alpha = (if (i % PER == 0) 0.62f else 0.3f) * (1 - far * far))
                        }
                        // The tag's stem, growing out of its foot on two soft hollows.
                        val u = 1.dp.toPx(); val l = mid - 14 * u; val top = 35 * u
                        drawPath(Path().apply {
                            moveTo(l, top); lineTo(l + 28 * u, top)
                            cubicTo(l + 20.4f * u, top, l + 15.4f * u, top + 3.6f * u, l + 15.4f * u, top + 11 * u)
                            lineTo(l + 15.4f * u, top + 50 * u); lineTo(l + 12.6f * u, top + 50 * u); lineTo(l + 12.6f * u, top + 11 * u)
                            cubicTo(l + 12.6f * u, top + 3.6f * u, l + 7.6f * u, top, l, top); close()
                        }, ink)
                    }
                    val day = cur?.let { android.icu.text.DateFormat.getInstanceForSkeleton("MMMd", Fmt.javaLocale).format(java.util.Date(it.at)) }.orEmpty()
                    Row(Modifier.height(36.dp).clip(RoundedCornerShape(13.dp)).background(ink).padding(horizontal = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        val s = P.type.subhead.copy(fontSize = 14.5.sp)
                        RollingText(day, s, c.background, FontWeight.SemiBold)
                        Txt("·", s, color = c.background.copy(alpha = 0.4f))
                        RollingText(cur?.let { Fmt.clock(it.at) }.orEmpty(), s, c.background, FontWeight.SemiBold)
                    }
                }
            }
        }
        big?.let { p ->
            val grow = remember { Animatable(0f) }
            LaunchedEffect(Unit) { grow.animateTo(1f, spring(0.88f, 300f)) }
            val shut: () -> Unit = { scope.launch { grow.animateTo(0f, tween(180)); big = null } }
            BackHandler { shut() }
                        Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = grow.value.coerceIn(0f, 1f) }.background(Color.Black).pointerInput(Unit) { detectTapGestures { shut() } }, contentAlignment = Alignment.Center) {
                PhotoPager(a.id, a.key, remember(photos) { photos.map { it.id } }, photos.indexOf(p).coerceAtLeast(0), Modifier.fillMaxSize().graphicsLayer { val k = 0.9f + 0.1f * grow.value; scaleX = k; scaleY = k }) { i -> if (i != at) { at = i; scope.launch { pos.snapTo(i.toFloat()) } } }
            }
        }
    }
}
