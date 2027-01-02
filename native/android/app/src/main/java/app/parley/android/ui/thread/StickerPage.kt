package app.parley.android.ui.thread

import app.parley.android.ui.components.glass
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.ime
import android.graphics.Bitmap
import androidx.compose.ui.graphics.asAndroidBitmap
import androidx.compose.ui.graphics.drawscope.drawIntoCanvas
import androidx.compose.ui.graphics.nativeCanvas
import androidx.compose.ui.preferredFrameRate
import android.graphics.BitmapFactory
import android.util.LruCache
import androidx.compose.animation.core.Animatable
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.State
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.FilterQuality
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.io.File
import kotlin.math.roundToInt

/** What the sticker tab hands the composer (sticker-panel.tsx StickerPick): one of Parley's, a picture of one's own, or Plus's. */
sealed class StickerPick {
    data class Pack(val id: String) : StickerPick()
    data class Picture(val id: String) : StickerPick()
    data class Plus(val id: String) : StickerPick()
    /** One of GIPHY's, kept on this phone as it is sent (StickerShelf.keep). */
    class Giphy(val gif: app.parley.android.data.Repo.Gif) : StickerPick()
}

/**
 * lib/sticker-store.ts on this phone: the stickers sent lately (Recent), the ones kept (Favourites) and one's own made here (Your
 * stickers), by reference: a built-in sticker by its id, a picture as "pic:<id>" with its file under files/stickers/own.
 * `version` moves on every change, so the tab draws again.
 */
object StickerShelf {
    var version by mutableIntStateOf(0)
        private set
    private val prefs get() = ParleyApp.instance.getSharedPreferences("stickerShelf", android.content.Context.MODE_PRIVATE)
    private fun list(key: String): List<String> = prefs.getString(key, "")!!.split('\n').filter { it.isNotEmpty() }
    private fun put(key: String, v: List<String>) { prefs.edit().putString(key, v.joinToString("\n")).apply(); version++ }

    fun recent(): List<String> = list("recent")
    fun favourites(): List<String> = list("favourites")
    fun own(): List<String> = list("own").filter { file(it).exists() }

    fun pictureRef(id: String) = "pic:$id"
    fun pictureIdOf(ref: String): String? = ref.removePrefix("pic:").takeIf { ref.startsWith("pic:") }
    fun file(id: String) = File(ParleyApp.instance.filesDir, "stickers/own/$id.webp")

    fun noteSent(ref: String) { put("recent", (listOf(ref) + recent().filter { it != ref }).take(24)); tidy() }
    fun setFavourite(ref: String, on: Boolean) {
        if (on) saveFirst(ref)
        put("favourites", if (on) listOf(ref) + favourites().filter { it != ref } else favourites().filter { it != ref })
    }

    /** What is kept, the latest first: the ones made here and the ones saved, together. */
    fun saved(): List<String> {
        val all = own().map(::pictureRef) + favourites()
        val have = all.toSet()
        val known = list("saved").filter { it in have }
        return (known + all.filter { it !in known }).distinct()
    }
    private fun saveFirst(ref: String) { prefs.edit().putString("saved", (listOf(ref) + list("saved").filter { it != ref }).take(400).joinToString("\n")).apply() }

    /** A sticker from elsewhere (GIPHY's, or one somebody sent) as a file of this phone's; answers what it is known by. */
    fun keep(name: String, bytes: ByteArray): String {
        val id = "g" + name.filter { it.isLetterOrDigit() }.take(40)
        val f = file(id)
        if (!f.exists()) { f.parentFile?.mkdirs(); f.writeBytes(bytes) }
        return id
    }
    suspend fun keepGiphy(g: app.parley.android.data.Repo.Gif): String? = withContext(Dispatchers.IO) { ParleyApp.instance.repo.gifBytes(g.src)?.let { keep(g.id, it) } }
    suspend fun saveGiphy(g: app.parley.android.data.Repo.Gif) {
        val id = keepGiphy(g)
        withContext(Dispatchers.Main) { if (id == null) Toasts.show(t("errors.network")) else { setFavourite(pictureRef(id), true); Toasts.show(t("thread.sticker.favourited")) } }
    }

    /** One somebody sent, saved: one of Parley's by its id, a picture by its file. */
    fun saveSent(m: uniffi.parley_core.MessageRow) {
        val repo = ParleyApp.instance.repo
        val pack = runCatching { org.json.JSONObject(m.metaJson).optString("sticker") }.getOrDefault("")
        if (pack.isNotBlank()) { setFavourite(pack, true); Toasts.show(t("thread.sticker.favourited")); return }
        val src = m.media.firstOrNull()?.src ?: return
        repo.scope.launch {
            val id = withContext(Dispatchers.IO) { runCatching { keep(m.id, repo.engine.media(src)) }.getOrNull() }
            withContext(Dispatchers.Main) { if (id == null) Toasts.show(t("errors.network")) else { setFavourite(pictureRef(id), true); Toasts.show(t("thread.sticker.favourited")) } }
        }
    }
    /** Of those, the ones neither saved nor among the recent go. */
    private fun tidy() {
        val used = (recent() + favourites()).mapNotNull(::pictureIdOf).toSet()
        file("x").parentFile?.listFiles()?.forEach { f -> if (f.name.startsWith("g") && f.nameWithoutExtension !in used && System.currentTimeMillis() - f.lastModified() > 3_600_000) f.delete() }
    }

    /** Keeps a picture made here as one of Your stickers; answers its id. */
    fun addOwn(bytes: ByteArray): String {
        val id = java.util.UUID.randomUUID().toString().replace("-", "").take(16)
        val f = file(id)
        f.parentFile?.mkdirs()
        f.writeBytes(bytes)
        saveFirst(pictureRef(id))
        put("own", listOf(id) + list("own"))
        return id
    }

    fun removeOwn(id: String) {
        file(id).delete()
        val ref = pictureRef(id)
        prefs.edit().putString("own", list("own").filter { it != id }.joinToString("\n"))
            .putString("recent", recent().filter { it != ref }.joinToString("\n"))
            .putString("favourites", favourites().filter { it != ref }.joinToString("\n")).apply()
        version++
    }
}

/**
 * The stickers' pictures (sticker-art.tsx): the still of each, and the one sharp picture it is drawn live from (StickerRig.kt), read
 * at the size it is shown at so a panel of them stays light. Kept a while, by size.
 */
object StickerArt {
    private val live = object : LruCache<String, ImageBitmap>(48 * 1024 * 1024) {
        override fun sizeOf(key: String, value: ImageBitmap) = value.width * value.height * 4
    }
    private val own = object : LruCache<String, ImageBitmap>(12 * 1024 * 1024) {
        override fun sizeOf(key: String, value: ImageBitmap) = value.width * value.height * 4
    }

    fun stillPath(id: String) = "/stickers/still/$id.webp?r=18"
    fun cachedLive(id: String, px: Int): ImageBitmap? = live.get("$id@$px")
    private val rigs = HashMap<String, StickerRig>()
    private var specs: org.json.JSONObject? = null
    fun cachedRig(id: String): StickerRig? = rigs[id]

    /** How it moves. All the stickers' are one small file, read once. */
    suspend fun rig(id: String): StickerRig? = rigs[id] ?: withContext(Dispatchers.IO) {
        val all = specs ?: try { org.json.JSONObject(String(ParleyApp.instance.repo.engine.media("/stickers/live/rigs.json?r=18"))).also { specs = it } } catch (e: Exception) { return@withContext null }
        all.optJSONObject(id)?.let { StickerRig(it) }
    }?.also { rigs[id] = it }

    /** The picture, about `px` square (never larger than it was drawn). */
    suspend fun picture(id: String, px: Int): ImageBitmap? = live.get("$id@$px") ?: withContext(Dispatchers.IO) {
        val bytes = try { ParleyApp.instance.repo.engine.media("/stickers/live/$id.webp?r=18") } catch (e: Exception) { return@withContext null }
        decodeScaled(bytes, px)?.also { live.put("$id@$px", it) }
    }

    fun cachedOwn(id: String): ImageBitmap? = own.get(id)
    suspend fun ownPicture(id: String): ImageBitmap? = own.get(id) ?: withContext(Dispatchers.IO) {
        val f = StickerShelf.file(id)
        if (!f.exists()) return@withContext null
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeFile(f.absolutePath, bounds)
        var sample = 1
        while (bounds.outWidth / (sample * 2) >= 256) sample *= 2
        BitmapFactory.decodeFile(f.absolutePath, BitmapFactory.Options().apply { inSampleSize = sample })?.asImageBitmap()?.also { own.put(id, it) }
    }

    private fun decodeScaled(bytes: ByteArray, px: Int): ImageBitmap? {
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeByteArray(bytes, 0, bytes.size, bounds)
        val fh = bounds.outHeight.coerceAtLeast(1)
        val k = (px.toFloat() / fh).coerceAtMost(1f)
        if (android.os.Build.VERSION.SDK_INT >= 28) {
            try {
                return android.graphics.ImageDecoder.decodeBitmap(android.graphics.ImageDecoder.createSource(java.nio.ByteBuffer.wrap(bytes))) { d, info, _ ->
                    d.setTargetSize((info.size.width * k).roundToInt().coerceAtLeast(1), (info.size.height * k).roundToInt().coerceAtLeast(1))
                    d.allocator = android.graphics.ImageDecoder.ALLOCATOR_SOFTWARE
                }.asImageBitmap()
            } catch (e: Exception) {
                // Read whole and scaled below.
            }
        }
        val whole = BitmapFactory.decodeByteArray(bytes, 0, bytes.size) ?: return null
        if (k >= 0.999f) return whole.asImageBitmap()
        val small = Bitmap.createScaledBitmap(whole, (whole.width * k).roundToInt().coerceAtLeast(1), (whole.height * k).roundToInt().coerceAtLeast(1), true)
        if (small !== whole) whole.recycle()
        return small.asImageBitmap()
    }
}

/**
 * One of Parley's stickers (sticker-art.tsx PackStickerImage): its still at once, then drawn live on every frame the screen shows, from
 * the same pose. `tick`, the time now, is read only as it is drawn, so a frame is a draw and nothing more. `tick` null: the still.
 */
@Composable
internal fun StickerArtwork(id: String, tick: State<Long>?, modifier: Modifier, large: Boolean = false, side: androidx.compose.ui.unit.Dp = if (large) 210.dp else 84.dp) {
    val repo = ParleyApp.instance.repo
    val density = LocalDensity.current
    val px = with(density) { side.roundToPx() }
    val still by produceState(repo.cachedPicture(StickerArt.stillPath(id))?.asImageBitmap(), id) { if (value == null) value = repo.picture(StickerArt.stillPath(id), maxSide = 512)?.asImageBitmap() }
    val art by produceState(if (tick != null) StickerArt.cachedLive(id, px) else null, id, tick != null) { if (tick != null && value == null) { delay(60); value = StickerArt.picture(id, px) } }
    val rig by produceState(StickerArt.cachedRig(id), id, tick != null) { if (tick != null && value == null) value = StickerArt.rig(id) }
    val began = remember(id, tick != null) { longArrayOf(0L) }
    Canvas(modifier.then(if (tick != null) Modifier.preferredFrameRate(androidx.compose.ui.FrameRateCategory.High) else Modifier)) {
        val a = art
        val g = rig
        if (a != null && g != null && tick != null) {
            val now = tick.value
            if (began[0] == 0L) began[0] = now
            val p = ((now - began[0]) % StickerRig.LOOP_NANOS).coerceAtLeast(0L) / StickerRig.LOOP_NANOS.toFloat()
            drawIntoCanvas { g.draw(it.nativeCanvas, a.asAndroidBitmap(), p, size.minDimension) }
        } else still?.let { drawImage(it, dstSize = IntSize(size.width.roundToInt(), size.height.roundToInt()), filterQuality = FilterQuality.Medium) }
    }
}

/** A picture sticker of one's own (sticker-art.tsx OwnSticker). */
@Composable
internal fun OwnStickerArtwork(id: String, modifier: Modifier) {
    // One from GIPHY or a chat may move.
    if (id.startsWith("g")) return AnimatedFile(id, modifier, whole = true) { withContext(Dispatchers.IO) { runCatching { StickerShelf.file(it).readBytes() }.getOrNull() } }
    val bmp by produceState(StickerArt.cachedOwn(id), id) { if (value == null) value = StickerArt.ownPicture(id) }
    Canvas(modifier) { bmp?.let { drawImage(it, dstSize = IntSize(size.width.roundToInt(), size.height.roundToInt()), filterQuality = FilterQuality.Medium) } }
}

/** One clock for every sticker playing in a place: the time of each frame the screen shows, sixty a second or a hundred and twenty. Null under reduced motion. */
@Composable
internal fun stickerClock(playing: Boolean = true): State<Long>? {
    val still = app.parley.android.ui.theme.LocalReduceMotion.current || app.parley.android.ui.theme.PowerSave.loops || !playing
    val tick = remember { androidx.compose.runtime.mutableLongStateOf(1L) }
    LaunchedEffect(still) { if (!still) while (true) androidx.compose.animation.core.withInfiniteAnimationFrameNanos { tick.longValue = it } }
    return if (still) null else tick
}

// The section bar's kinds: Recent, Favourites, Your stickers, then each pack and Plus's sets by id.
private const val RECENT = "recent"
private const val YOURS = "yours"
private const val TRENDING = "trending"

/** GIPHY's stickers through Parley's server (lib/server/giphy.ts giphyStickers): the trending ones and the panel's topics, as fetched this visit. */
internal object StickerTrends {
    /** Whether this server has them, once asked. */
    var on by mutableStateOf<Boolean?>(null)
    // lib/gifs.ts STICKER_TOPICS: each wears an emoji section's name and icon.
    private val ASKS = mapOf(TRENDING to "", "smileys" to "happy", "hearts" to "love", "gestures" to "hello", "nature" to "cute animals", "food" to "food", "activities" to "party")
    val topics = ASKS.keys.toList()
    val lists = androidx.compose.runtime.mutableStateMapOf<String, GifAnswer>()
    fun wordsOf(topic: String) = ASKS[topic].orEmpty()

    suspend fun load(words: String, offset: Int = 0) {
        val had = lists[words] as? GifAnswer.Page
        if (offset == 0 && had != null) return
        val a = askGifs(org.json.JSONObject().put("list", "stickers").put("q", words).put("lang", app.parley.android.data.Words.language).apply { if (offset > 0) put("offset", offset) })
        if (a === GifAnswer.Off) { on = false; return }
        if (a !is GifAnswer.Error) on = true
        if (a is GifAnswer.Page && offset > 0) lists[words] = GifAnswer.Page((had?.gifs.orEmpty() + a.gifs).distinctBy { it.id }, a.next)
        else if (offset == 0) lists[words] = a
    }
}

/** One of GIPHY's tabs: four across, more coming as its end nears; a tap sends one, a hold shows it large with Save. */
@Composable
private fun TrendPage(topic: String, top: androidx.compose.ui.unit.Dp, onPick: (StickerPick) -> Unit, onBrowse: (() -> Unit)?, modifier: Modifier) {
    val c = P.colors
    val words = StickerTrends.wordsOf(topic)
    var retry by remember { mutableIntStateOf(0) }
    LaunchedEffect(words, retry) { StickerTrends.load(words) }
    val now = StickerTrends.lists[words]
    val grid = androidx.compose.runtime.key(topic) { androidx.compose.foundation.lazy.grid.rememberLazyGridState() }
    val near by remember(grid) { derivedStateOf { grid.layoutInfo.visibleItemsInfo.lastOrNull()?.let { it.index >= grid.layoutInfo.totalItemsCount - 9 } == true } }
    LaunchedEffect(near, now) { val p = now as? GifAnswer.Page; val n = p?.next; if (near && n != null && p.gifs.size < 240) StickerTrends.load(words, n) }
    val seen = remember(topic) { Animatable(0f) }
    LaunchedEffect(topic, now != null) { if (now != null) seen.animateTo(1f, androidx.compose.animation.core.tween(160)) }
    Column(modifier) {
        Box(Modifier.weight(1f).fillMaxWidth().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = seen.value }) {
            if (now is GifAnswer.Page) androidx.compose.foundation.lazy.grid.LazyVerticalGrid(
                androidx.compose.foundation.lazy.grid.GridCells.Fixed(4), Modifier.fillMaxSize().browses(onBrowse), state = grid,
                contentPadding = PaddingValues(start = 6.dp, end = 6.dp, top = top, bottom = 64.dp),
                horizontalArrangement = Arrangement.spacedBy(4.dp), verticalArrangement = Arrangement.spacedBy(4.dp),
            ) {
                // GIPHY's terms ask for its name wherever its stickers are shown.
                item(key = "by", span = { androidx.compose.foundation.lazy.grid.GridItemSpan(maxLineSpan) }) {
                    Txt(t("thread.gif.powered"), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 14.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 6.dp, top = 4.dp, bottom = 2.dp))
                }
                items(now.gifs.size, key = { now.gifs[it].id }) { i -> TrendCell(now.gifs[i], onPick) }
            }
            else if (now is GifAnswer.Error) Column(Modifier.fillMaxSize().padding(horizontal = 24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                Box(Modifier.height(36.dp).glass(c, CircleShape).press(scaleTo = 0.96f) { StickerTrends.lists.remove(words); retry++ }.padding(horizontal = 16.dp), contentAlignment = Alignment.Center) {
                    Txt(t("thread.gif.tryAgain"), P.type.footnote.copy(fontSize = 13.5.sp), weight = FontWeight.SemiBold)
                }
            }
        }
    }
}

@Composable
private fun TrendCell(g: app.parley.android.data.Repo.Gif, onPick: (StickerPick) -> Unit) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val tiles = LocalPeekTiles.current
    val spot = remember { Any() }
    androidx.compose.runtime.DisposableEffect(Unit) { onDispose { tiles.all.remove(spot) } }
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    val art: @Composable (Modifier) -> Unit = { m -> AnimatedFile(if (still) g.still else g.preview, m, whole = true) { repo.gifBytes(it) } }
    Box(
        Modifier.fillMaxWidth().aspectRatio(1f)
            .onGloballyPositioned { at -> tiles.all[spot] = PeekTiles.Tile(at) { from -> StickerPeek.Shown(g.id, from, art, listOf(StickerPeek.Item(t("thread.sticker.addFavourite"), Lucide.heart) { repo.scope.launch { StickerShelf.saveGiphy(g) } })) } }
            .flightTile().clip(RoundedCornerShape(18.dp)).background(if (StickerPeek.shown?.ref == g.id) c.foreground.copy(alpha = 0.07f) else Color.Transparent)
            .semantics { contentDescription = if (g.title.isNotBlank()) t("thread.sticker.sendNamed", "name" to g.title) else t("thread.sticker.sendPicture") }
            .press(scaleTo = 0.92f) { onPick(StickerPick.Giphy(g)) }.padding(7.dp),
    ) { art(Modifier.fillMaxSize()) }
}

/** A sticker as the tab lists it: one of Parley's (id), or a picture of one's own (pic). */
private class Cell(val ref: String, val pack: String?, val pic: String?)

private fun cellOf(ref: String): Cell? {
    val pid = StickerShelf.pictureIdOf(ref)
    if (pid != null) return if (StickerShelf.file(pid).exists()) Cell(ref, null, pid) else null
    return if (Stickers.of(ref) != null) Cell(ref, ref, null) else null
}

/**
 * sticker-panel.tsx StickerPanel: a search over the stickers' names, a bar of the sections to jump between, then one list:
 * Recent (one row), Favourites, Your stickers (with Create, which makes one from a photo), Parley's four packs, and Plus's sets on
 * their own ground for an account with Plus. Held, one is seen large, with
 * Add to favourites, and Delete for one's own, under it (StickerPeek.kt). Every sticker plays
 * while it can be seen. Scrolled down by hand, the search tucks away and the dock grows (onBrowse).
 */
@Composable
fun StickerPage(onPick: (StickerPick) -> Unit, onCreate: (() -> Unit)?, onBrowse: (() -> Unit)? = null, playing: Boolean = true) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val version = StickerShelf.version
    val recent = remember(version) { StickerShelf.recent().mapNotNull { cellOf(it) }.distinctBy { it.ref } }
    // Where one's own can't go (an update, which others' phones draw), only Parley's are offered.
    val saved = remember(version) { StickerShelf.saved().mapNotNull { cellOf(it) }.filter { onCreate != null || it.pack != null } }
    // GIPHY's: what is trending, and a tab for each of the panel's topics, where this server has them and a picture can go.
    LaunchedEffect(playing) { if (playing && onCreate != null && StickerTrends.on == null) StickerTrends.load("") }
    val giphy = onCreate != null && StickerTrends.on == true
    var topic by remember { mutableStateOf<String?>(null) }
    val member = remember { runCatching { repo.engine.single("plusOn") == "true" && org.json.JSONObject(repo.engine.single("plus")).optBoolean("plus") }.getOrDefault(false) }
    val sections = buildList {
        if (recent.isNotEmpty()) add(RECENT)
        // Yours: Create first, then every one kept, the latest first.
        if (onCreate != null || saved.isNotEmpty()) add(YOURS)
        Stickers.free.forEach { add(it.id) }
        if (member) Stickers.plusSets.forEach { add(it.id) }
    }
    var q by remember { mutableStateOf("") }
    val needle = q.trim().lowercase()
    val results = remember(needle) {
        if (needle.isEmpty()) null
        else Stickers.free.flatMap { it.stickers }.filter { s -> "${t("media.sticker.name.${s.name}")} ${s.name} ${s.tags}".lowercase().contains(needle) }
    }
    val list = rememberLazyListState()
    val scope = rememberCoroutineScope()
    val tick = stickerClock(playing)
    // The section the list is on, unless a tap on the bar is still taking it to the one picked.
    var jumping by remember { mutableStateOf<String?>(null) }
    val scrolled by remember(sections) { derivedStateOf { sections.getOrElse(((list.under()?.index ?: 0) - 1).coerceAtLeast(0)) { sections.last() } } }
    LaunchedEffect(list) { list.interactionSource.interactions.collect { if (it is androidx.compose.foundation.interaction.DragInteraction.Start) jumping = null } }
    val active = topic ?: jumping ?: scrolled
    // The bar: the recent ones and yours, then what is trending and its topics, then the packs.
    val tabs = if (!giphy) sections else sections.filter { it == RECENT || it == YOURS } + StickerTrends.topics + sections.filter { it != RECENT && it != YOURS }
    val imeUp = app.parley.android.ui.components.keysAreUp()
    val panelFocus = androidx.compose.ui.platform.LocalFocusManager.current
    androidx.compose.runtime.LaunchedEffect(imeUp) { if (!imeUp && DockSearch.focused) { kotlinx.coroutines.delay(120); panelFocus.clearFocus() } }
    val foot = 64.dp
    val searchRow: @Composable () -> Unit = { PanelSearch(q, { q = it }, t("thread.sticker.search"), Modifier.padding(start = 2.dp, end = 2.dp, top = 8.dp, bottom = 2.dp)) }
    val tiles = remember { PeekTiles() }
    androidx.compose.runtime.CompositionLocalProvider(LocalPeekTiles provides tiles) {
    app.parley.android.ui.components.PanelHead(c.surface, Modifier.fillMaxSize().peeks(tiles), key = topic to (results == null), head = { Column {
        if (results == null) {
            SectionBar(tabs, active, Modifier.padding(top = 6.dp, bottom = 6.dp), ::sectionName, { s, on -> StickerTab(s, on) }) { s ->
                if (s in StickerTrends.topics) { topic = s; return@SectionBar }
                topic = null
                val at = sections.indexOf(s)
                if (at < 0) return@SectionBar
                jumping = s
                scope.launch {
                    // It stays the one picked until the list is moved by hand: the last sets are too short to reach the top, so the bar
                    // went straight back to the one before them, as if it had refused.
                    list.scrollToItem(at + 1)
                }
            }
        }
    } }) {
        val top = 0.dp
        val heading = P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 14.sp)
        if (results != null) {
            LazyColumn(Modifier.fillMaxSize().browses(onBrowse), contentPadding = PaddingValues(start = 6.dp, end = 6.dp, top = top, bottom = foot)) {
                item(key = "search") { searchRow() }
                item {
                    if (results.isEmpty()) Box(Modifier.fillMaxWidth().height(120.dp).padding(horizontal = 24.dp), contentAlignment = Alignment.Center) {
                        Txt(t("thread.sticker.noResults", "query" to q.trim()), P.type.subhead.copy(fontSize = 14.sp), weight = FontWeight.Medium)
                    } else Box(Modifier.padding(top = 6.dp)) { Grid(results.map { Cell(it.id, it.id, null) }) { cell -> StickerCell(cell, tick, onPick) } }
                }
            }
            return@PanelHead
        }
        topic?.let { k -> TrendPage(k, top, onPick, onBrowse, Modifier.fillMaxSize()); return@PanelHead }
        LazyColumn(Modifier.fillMaxSize().browses(onBrowse), state = list, contentPadding = PaddingValues(start = 6.dp, end = 6.dp, top = top, bottom = foot)) {
            // The search is the first thing in the list, and goes up with it.
            item(key = "search") { searchRow() }
            for (s in sections) item(key = s) {
                Column {
                    val plusSet = Stickers.plusSets.firstOrNull { it.id == s }
                    Row(Modifier.fillMaxWidth().padding(start = 6.dp, end = 6.dp, top = 10.dp, bottom = 6.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        if (plusSet != null) Icon(Lucide.gem, c.mutedForeground, size = 15.dp, stroke = 2f)
                        Txt(sectionName(s), heading, color = c.mutedForeground, weight = FontWeight.SemiBold, maxLines = 1)
                    }
                    when {
                        s == RECENT -> Grid(recent.take(4)) { StickerCell(it, tick, onPick) }
                        s == YOURS -> Grid((if (onCreate != null) listOf<Cell?>(null) else emptyList()) + saved) { cell ->
                            if (cell == null) CreateTile(onCreate ?: {}) else StickerCell(cell, tick, onPick)
                        }
                        plusSet != null -> Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(plusGround(plusSet.id)).padding(4.dp)) {
                            Grid(plusSet.stickers.map { Cell(it.id, it.id, null) }) { cell -> StickerCell(cell, tick, { _ -> onPick(StickerPick.Plus(cell.ref)) }, plus = true) }
                        }
                        else -> Grid(Stickers.free.first { it.id == s }.stickers.map { Cell(it.id, it.id, null) }) { StickerCell(it, tick, onPick) }
                    }
                }
            }
        }
    }
    }
}

private fun sectionName(s: String): String = when (s) {
    RECENT -> t("thread.sticker.recent")
    YOURS -> t("thread.sticker.yours")
    TRENDING -> t("thread.gif.trending")
    in StickerTrends.topics -> t("thread.emoji.$s")
    else -> Stickers.packs.firstOrNull { it.id == s }?.title ?: ""
}

/** lib/stickers.ts PLUS_SETS bg: a set's own ground, a soft light at its foot over a three-stop wash. */
internal fun plusGround(set: String): Brush = when (set) {
    "bao" -> Brush.linearGradient(0f to Color(0xFFFFE9D6), 0.55f to Color(0xFFFFC9A3), 1f to Color(0xFFF3A273), start = androidx.compose.ui.geometry.Offset(0f, 0f), end = androidx.compose.ui.geometry.Offset(600f, 1300f))
    "kiko" -> Brush.linearGradient(0f to Color(0xFFE7F2FF), 0.55f to Color(0xFFC9E2F0), 1f to Color(0xFF9FC6C8), start = androidx.compose.ui.geometry.Offset(0f, 0f), end = androidx.compose.ui.geometry.Offset(600f, 1300f))
    else -> Brush.linearGradient(0f to Color(0xFFEFE4FF), 0.55f to Color(0xFFD9C6FF), 1f to Color(0xFFB9A2F5), start = androidx.compose.ui.geometry.Offset(0f, 0f), end = androidx.compose.ui.geometry.Offset(600f, 1300f))
}

/** Four across, gap 4 (grid-cols-4 gap-1), the last row kept to the same widths. */
@Composable
private fun <T> Grid(items: List<T>, cell: @Composable (T) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
        items.chunked(4).forEach { row ->
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                row.forEach { Box(Modifier.weight(1f).aspectRatio(1f)) { cell(it) } }
                repeat(4 - row.size) { Spacer(Modifier.weight(1f)) }
            }
        }
    }
}

/** The panel's tiles, for the hold that looks at one closely (StickerPeek.kt). */
private val LocalPeekTiles = androidx.compose.runtime.staticCompositionLocalOf { PeekTiles() }

/** A sticker to tap and send, or hold to see it large (sticker-panel.tsx cellButton). */
@Composable
private fun StickerCell(cell: Cell, tick: State<Long>?, onPick: (StickerPick) -> Unit, plus: Boolean = false) {
    val c = P.colors
    val tiles = LocalPeekTiles.current
    val spot = remember { Any() }
    androidx.compose.runtime.DisposableEffect(Unit) { onDispose { tiles.all.remove(spot) } }
    val held = StickerPeek.shown?.ref == cell.ref
    val name = Stickers.of(cell.ref)?.let { t("media.sticker.name.${it.name}") }
    val art: @Composable (Modifier) -> Unit = { m -> if (cell.pic != null) OwnStickerArtwork(cell.pic, m) else StickerArtwork(cell.ref, tick, m) }
    Box(
        Modifier.fillMaxSize()
            .onGloballyPositioned { at -> tiles.all[spot] = PeekTiles.Tile(at) { from -> StickerPeek.Shown(cell.ref, from, { m -> if (cell.pic != null) OwnStickerArtwork(cell.pic, m) else StickerArtwork(cell.ref, tick, m, large = true) }, if (plus) emptyList() else stickerItems(cell)) } }
            .flightTile()
            .clip(RoundedCornerShape(18.dp))
            .background(if (held) c.foreground.copy(alpha = 0.07f) else Color.Transparent)
            .semantics { contentDescription = if (name != null) t("thread.sticker.sendNamed", "name" to name) else t("thread.sticker.sendPicture") }
            .press(scaleTo = 0.92f) { if (cell.pic != null) onPick(StickerPick.Picture(cell.pic)) else onPick(StickerPick.Pack(cell.ref)) }
            .padding(if (plus) 5.dp else 7.dp),
    ) { art(Modifier.fillMaxSize()) }
}

/** What can be done with one held: Add to favourites (or take it out), and Delete for one's own. */
private fun stickerItems(cell: Cell): List<StickerPeek.Item> {
    val favourite = cell.ref in StickerShelf.favourites()
    return buildList {
        add(StickerPeek.Item(if (favourite) t("thread.sticker.removeFavourite") else t("thread.sticker.addFavourite"), if (favourite) Lucide.heartOff else Lucide.heart) {
            StickerShelf.setFavourite(cell.ref, !favourite)
            Toasts.show(if (favourite) t("thread.sticker.unfavourited") else t("thread.sticker.favourited"))
        })
        if (cell.pic != null && !cell.pic.startsWith("g")) add(StickerPeek.Item(t("thread.sticker.delete"), Lucide.trash2, danger = true) {
            StickerShelf.removeOwn(cell.pic)
            Toasts.show(t("thread.sticker.deleted"))
        })
    }
}

/** Your stickers' first tile: a soft square with the picture-and-plus mark and Create under it. */
@Composable
private fun CreateTile(onCreate: () -> Unit) {
    val c = P.colors
    Column(
        Modifier.fillMaxSize().padding(3.dp).glass(c, RoundedCornerShape(20.dp), shadow = false)
            .semantics { contentDescription = t("thread.sticker.createLabel") }
            .press(scaleTo = 0.92f, onClick = onCreate),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
    ) {
        Icon(Lucide.imagePlus, c.foreground.copy(alpha = 0.75f), size = 26.dp, stroke = 1.6f)
        Spacer(Modifier.height(6.dp))
        Txt(t("thread.sticker.create"), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 13.sp), color = c.foreground.copy(alpha = 0.75f), weight = FontWeight.Medium, maxLines = 1)
    }
}

/**
 * The bar of sections (sticker-panel.tsx): an icon for Recent, Favourites and Your stickers, each pack's own sticker, Plus's
 * sets marked with Plus's gem; a soft pill slides under the one the list is on.
 */
@Composable
internal fun SectionBar(sections: List<String>, active: String, modifier: Modifier, name: (String) -> String, face: @Composable (String, Boolean) -> Unit, onJump: (String) -> Unit) {
    val c = P.colors
    BoxWithConstraints(modifier.fillMaxWidth()) {
        val gap = 2.dp
        // Across the panel where they fit, else as wide as a finger needs, the bar going along to the one chosen.
        val w = maxOf((maxWidth - 12.dp - gap * (sections.size - 1)) / sections.size, 42.dp)
        val along = androidx.compose.foundation.rememberScrollState()
        val d = LocalDensity.current
        val seen = maxWidth
        val at = sections.indexOf(active).coerceAtLeast(0)
        val slide = remember { Animatable(at.toFloat()) }
        LaunchedEffect(at) {
            launch { along.animateScrollTo(with(d) { ((w + gap) * at + w / 2 - seen / 2).toPx() }.toInt().coerceAtLeast(0), Motion.springOf(0.4f, 0f)) }
            slide.animateTo(at.toFloat(), Motion.webSpring)
        }
        Box(Modifier.horizontalScroll(along).padding(horizontal = 6.dp)) {
        // The chosen one stands in a true circle, in the middle of its place.
        Box(Modifier.offset { IntOffset(((w + gap).toPx() * slide.value + (w - 34.dp).toPx() / 2f).roundToInt(), 0) }.requiredSize(34.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.08f)))
        Row(horizontalArrangement = Arrangement.spacedBy(gap)) {
            for (s in sections) {
                val on = s == active
                Box(
                    Modifier.width(w).height(34.dp).clip(CircleShape).semantics { contentDescription = name(s); role = androidx.compose.ui.semantics.Role.Tab; selected = on }.press(scaleTo = 0.94f, role = androidx.compose.ui.semantics.Role.Tab) { onJump(s) },
                    contentAlignment = Alignment.Center,
                ) {
                    face(s, on)
                }
            }
        }
        }
    }
}

@Composable
private fun StickerTab(s: String, on: Boolean) {
    val c = P.colors
    when (s) {
        RECENT -> Icon(Lucide.clock3, if (on) c.foreground else c.mutedForeground, size = 17.dp, stroke = 1.9f)
        TRENDING -> Icon(Lucide.flame, if (on) c.foreground else c.mutedForeground, size = 17.dp, stroke = 1.9f)
        in StickerTrends.topics -> Icon(CATEGORY_ICONS[s]!!, if (on) c.foreground else c.mutedForeground, size = 17.dp, stroke = 1.9f)
        YOURS -> Icon(Lucide.sticker, if (on) c.foreground else c.mutedForeground, size = 17.dp, stroke = 1.9f)
        else -> {
            val pack = Stickers.packs.firstOrNull { it.id == s }
            Box(Modifier.size(22.dp)) {
                if (pack != null) app.parley.android.ui.settings.SiteArt(StickerArt.stillPath(pack.icon), Modifier.size(22.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (on) 1f else 0.75f })
                if (pack?.plus == true) Box(
                    Modifier.align(Alignment.BottomEnd).offset(x = 5.dp, y = 3.dp).size(15.dp).clip(CircleShape).background(c.surface),
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.gem, c.foreground, size = 10.dp, stroke = 2.3f) }
            }
        }
    }
}
