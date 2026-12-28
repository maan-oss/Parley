package app.parley.android.ui.thread

import app.parley.android.ui.components.fieldGlass
import app.parley.android.ui.components.glass
import androidx.compose.animation.core.Animatable
import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.combinedClickable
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Repo
import app.parley.android.data.t
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.File
import kotlin.math.roundToInt

/** A GIF the tab can send: one of GIPHY's through Parley's proxy (`gif`), or one made here and kept on this phone (`own`). */
sealed class GifSend {
    class Giphy(val gif: Repo.Gif) : GifSend()
    class Own(val own: GifShelf.Own) : GifSend()
}

/**
 * lib/gif-store.ts on this phone: GIPHY's GIFs sent lately (Recent) and kept (Favourites), by what is needed to send them again,
 * and the GIFs made here (Made by you), each its clip and still under files/gifs/own.
 */
object GifShelf {
    class Own(val id: String, val w: Int, val h: Int, val seconds: Double) {
        val clip: File get() = File(ParleyApp.instance.filesDir, "gifs/own/$id.mp4")
        val still: File get() = File(ParleyApp.instance.filesDir, "gifs/own/$id.webp")
    }

    var version by mutableIntStateOf(0)
        private set
    private val prefs get() = ParleyApp.instance.getSharedPreferences("gifShelf", android.content.Context.MODE_PRIVATE)
    private fun array(key: String) = try { JSONArray(prefs.getString(key, "[]")) } catch (e: Exception) { JSONArray() }
    private fun gifs(key: String): List<Repo.Gif> = (0 until array(key).length()).mapNotNull { k -> array(key).optJSONObject(k)?.let { gifOf(it) } }
    private fun putGifs(key: String, list: List<Repo.Gif>) { prefs.edit().putString(key, JSONArray(list.map { jsonOf(it) }).toString()).apply(); version++ }

    fun recent(): List<Repo.Gif> = gifs("recent")
    fun favourites(): List<Repo.Gif> = gifs("favourites")
    fun isFavourite(id: String) = favourites().any { it.id == id }
    fun noteSent(g: Repo.Gif) = putGifs("recent", (listOf(g) + recent().filter { it.id != g.id }).take(24))
    fun setFavourite(g: Repo.Gif, on: Boolean) = putGifs("favourites", if (on) listOf(g) + favourites().filter { it.id != g.id } else favourites().filter { it.id != g.id })

    fun own(): List<Own> {
        val a = array("own")
        return (0 until a.length()).mapNotNull { k -> a.optJSONObject(k)?.let { Own(it.optString("id"), it.optInt("w"), it.optInt("h"), it.optDouble("s", 0.0)) } }.filter { it.clip.exists() }
    }

    /** Keeps a GIF made here (its clip copied, its still written) under Made by you. */
    fun addOwn(clip: File, still: ByteArray?, w: Int, h: Int, seconds: Double) {
        val id = java.util.UUID.randomUUID().toString().replace("-", "").take(16)
        val o = Own(id, w, h, seconds)
        o.clip.parentFile?.mkdirs()
        try { clip.copyTo(o.clip, overwrite = true) } catch (e: Exception) { return }
        if (still != null) runCatching { o.still.writeBytes(still) }
        saveFirst(id)
        val a = JSONArray().put(JSONObject().put("id", id).put("w", w).put("h", h).put("s", seconds))
        val was = array("own")
        for (k in 0 until minOf(was.length(), 47)) a.put(was.get(k))
        prefs.edit().putString("own", a.toString()).apply()
        version++
    }

    /** What is kept, the latest first: those made here (Own) and those saved (Repo.Gif), together. */
    fun saved(): List<Any> {
        val all = own().associateBy<Any, String> { (it as Own).id } + favourites().associateBy<Any, String> { (it as Repo.Gif).id }
        val known = prefs.getString("saved", "")!!.split('\n').filter { it in all }
        return (known + all.keys.filter { it !in known }).distinct().map { all.getValue(it) }
    }
    private fun saveFirst(id: String) { prefs.edit().putString("saved", (listOf(id) + prefs.getString("saved", "")!!.split('\n').filter { it != id && it.isNotEmpty() }).take(400).joinToString("\n")).apply() }

    fun removeOwn(id: String) {
        Own(id, 0, 0, 0.0).let { it.clip.delete(); it.still.delete() }
        val was = array("own")
        val a = JSONArray()
        for (k in 0 until was.length()) was.optJSONObject(k)?.takeIf { it.optString("id") != id }?.let { a.put(it) }
        prefs.edit().putString("own", a.toString()).apply()
        version++
    }

    fun gifOf(g: JSONObject): Repo.Gif? {
        val send = g.optJSONObject("send")
        val src = send?.optString("src") ?: g.optString("src")
        if (src.isNullOrEmpty()) return null
        return Repo.Gif(g.optString("id"), g.optString("title"), g.optInt("w"), g.optInt("h"), g.optString("preview"), g.optString("still"), src, send?.optString("type") ?: g.optString("type"))
    }
    private fun jsonOf(g: Repo.Gif) = JSONObject().put("id", g.id).put("title", g.title).put("w", g.w).put("h", g.h).put("preview", g.preview).put("still", g.still).put("src", g.src).put("type", g.type)
}

/** What /api/gifs answered: no GIF search on this server, couldn't be reached, a page of GIFs, or GIPHY's categories. */
internal sealed class GifAnswer {
    object Off : GifAnswer()
    object Error : GifAnswer()
    class Page(val gifs: List<Repo.Gif>, val next: Int?) : GifAnswer()
    class Categories(val list: List<Pair<String, Repo.Gif?>>) : GifAnswer()
}

internal suspend fun askGifs(body: JSONObject): GifAnswer = withContext(Dispatchers.IO) {
    val text = try { ParleyApp.instance.repo.engine.gifs(body.toString()) } catch (e: Exception) { return@withContext GifAnswer.Error }
    if (text.isBlank()) return@withContext GifAnswer.Off
    val o = try { JSONObject(text) } catch (e: Exception) { return@withContext GifAnswer.Error }
    if (o.has("configured") && !o.optBoolean("configured")) return@withContext GifAnswer.Off
    o.optJSONArray("categories")?.let { cats ->
        return@withContext GifAnswer.Categories((0 until cats.length()).mapNotNull { k -> cats.optJSONObject(k)?.let { it.optString("name") to it.optJSONObject("gif")?.let { g -> GifShelf.gifOf(g) } } })
    }
    val arr = o.optJSONArray("gifs") ?: JSONArray()
    GifAnswer.Page((0 until arr.length()).mapNotNull { k -> arr.optJSONObject(k)?.let { GifShelf.gifOf(it) } }, if (o.isNull("next")) null else o.optInt("next"))
}

/** Whether this server has GIF search, as last found (the tab opens on Your GIFs alone where it hasn't). */
private object GifSearch {
    var on by mutableStateOf<Boolean?>(null)
    var view by mutableStateOf("trending")
    // Lists fetched this visit, so going back to one finds it where it was.
    val lists = mutableStateMapOf<String, GifAnswer>()
}

/**
 * gif-panel.tsx GifPanel: with GIF search on this server, a search and three lists to switch between (Your GIFs, Trending,
 * Categories), GIPHY's name at the foot; without it, Your GIFs alone: the ones sent lately, the favourites, and Made by you with
 * Make a GIF. A tap sends; a long press offers Add to favourites, and Delete for one made here.
 */
@Composable
fun GifPage(onPick: (GifSend) -> Unit, onMake: () -> Unit) {
    val c = P.colors
    LaunchedEffect(Unit) {
        if (GifSearch.on != null) return@LaunchedEffect
        when (val a = askGifs(JSONObject().put("list", "trending"))) {
            GifAnswer.Off -> GifSearch.on = false
            else -> { GifSearch.on = true; if (a !is GifAnswer.Error) GifSearch.lists["trending"] = a }
        }
    }
    val giphy = GifSearch.on == true
    var q by remember { mutableStateOf("") }
    val words = q.trim()
    val shown = if (giphy) GifSearch.view else "yours"
    val key = if (words.isNotEmpty()) "search:${words.lowercase()}" else if (shown == "yours") "" else shown
    var retry by remember { mutableIntStateOf(0) }
    LaunchedEffect(key, retry, giphy) {
        if (key.isEmpty() || !giphy || GifSearch.lists[key].let { it != null && it !is GifAnswer.Error }) return@LaunchedEffect
        if (words.isNotEmpty()) delay(320)
        val body = when {
            words.isNotEmpty() -> JSONObject().put("list", "search").put("q", words).put("lang", app.parley.android.data.Words.language)
            shown == "categories" -> JSONObject().put("list", "categories")
            else -> JSONObject().put("list", "trending")
        }
        GifSearch.lists[key] = askGifs(body)
    }
    val list = rememberLazyListState()
    val grid = androidx.compose.foundation.lazy.staggeredgrid.rememberLazyStaggeredGridState()
    val current = if (key.isEmpty()) null else GifSearch.lists[key]
    // More of a list as its end comes near.
    val nearEnd by remember { derivedStateOf { grid.layoutInfo.visibleItemsInfo.lastOrNull()?.let { it.index >= grid.layoutInfo.totalItemsCount - 6 } == true } }
    var loadingMore by remember { mutableStateOf(false) }
    // Another list, or another search: from its top.
    LaunchedEffect(key) { runCatching { grid.scrollToItem(0) } }
    LaunchedEffect(nearEnd, key, current) {
        val page = current as? GifAnswer.Page ?: return@LaunchedEffect
        val next = page.next ?: return@LaunchedEffect
        if (!nearEnd || loadingMore || page.gifs.size >= 250) return@LaunchedEffect
        loadingMore = true
        val body = if (words.isNotEmpty()) JSONObject().put("list", "search").put("q", words).put("offset", next) else JSONObject().put("list", "trending").put("offset", next)
        val more = askGifs(body)
        loadingMore = false
        if (more is GifAnswer.Page) GifSearch.lists[key] = GifAnswer.Page((page.gifs + more.gifs).distinctBy { it.id }, more.next)
    }
    Column(Modifier.fillMaxSize()) {
        if (giphy) {
            Column(Modifier.padding(start = 8.dp, end = 8.dp, top = 8.dp, bottom = 6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                PanelSearch(q, { q = it }, t("thread.gif.search"), Modifier)
                ViewChips(if (words.isNotEmpty()) null else shown) { v -> GifSearch.view = v; q = "" }
            }
            Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
        }
        Box(Modifier.weight(1f).fillMaxWidth()) {
            val onGiphy = giphy && (words.isNotEmpty() || shown != "yours")
            when {
                !onGiphy -> YourGifs(onPick, onMake)
                current is GifAnswer.Error || current is GifAnswer.Off -> Column(Modifier.fillMaxSize().padding(horizontal = 24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                    Txt(t("thread.gif.unreachable"), P.type.footnote.copy(fontSize = 13.5.sp), color = c.mutedForeground, align = TextAlign.Center)
                    Spacer(Modifier.height(12.dp))
                    Row(
                        Modifier.height(36.dp).glass(c, CircleShape).press(scaleTo = 0.96f) { GifSearch.lists.remove(key); retry++ }.padding(horizontal = 16.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        Icon(Lucide.rotateCw, c.foreground, size = 15.dp, stroke = 1.9f)
                        Txt(t("thread.gif.tryAgain"), P.type.subhead.copy(fontSize = 13.5.sp), weight = FontWeight.Medium)
                    }
                }
                // While the results come, the area is simply empty: nothing pulses on open.
                current == null -> Box(Modifier.fillMaxSize())
                current is GifAnswer.Categories -> LazyColumn(Modifier.fillMaxSize(), state = list, contentPadding = PaddingValues(start = 6.dp, end = 6.dp, top = 6.dp, bottom = 64.dp)) {
                    current.list.chunked(2).forEachIndexed { r, row ->
                        item(key = "c$r") {
                            Row(Modifier.fillMaxWidth().padding(bottom = 6.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                row.forEach { (name, gif) -> CategoryTile(name, gif, Modifier.weight(1f)) { q = name } }
                                if (row.size < 2) Spacer(Modifier.weight(1f))
                            }
                        }
                    }
                }
                current is GifAnswer.Page && current.gifs.isEmpty() -> Box(Modifier.fillMaxSize().padding(horizontal = 16.dp), contentAlignment = Alignment.Center) {
                    Txt(t("thread.gif.none"), P.type.footnote.copy(fontSize = 13.5.sp), color = c.mutedForeground, align = TextAlign.Center)
                }
                current is GifAnswer.Page -> {
                    // Each GIF goes to the shorter column, so a new page never moves the ones above (Masonry); only the tiles
                    // on screen are built, and only they play.
                    androidx.compose.foundation.lazy.staggeredgrid.LazyVerticalStaggeredGrid(
                        columns = androidx.compose.foundation.lazy.staggeredgrid.StaggeredGridCells.Fixed(2),
                        state = grid,
                        modifier = Modifier.fillMaxSize(),
                        contentPadding = PaddingValues(start = 6.dp, end = 6.dp, top = 6.dp, bottom = 64.dp),
                        verticalItemSpacing = 6.dp,
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        items(current.gifs.size, key = { current.gifs[it].id }) { i ->
                            val g = current.gifs[i]
                            GiphyTile(g, Modifier.fillMaxWidth().aspectRatio(1f / shapeOf(g.w, g.h)), onPick)
                        }
                    }
                }
            }
        }
        if (giphy && (words.isNotEmpty() || shown != "yours")) {
            // GIPHY's terms ask for its name wherever its GIFs are searched and shown.
            Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
            Box(Modifier.fillMaxWidth().height(28.dp), contentAlignment = Alignment.Center) {
                Txt(t("thread.gif.powered").uppercase(), P.type.caption.copy(fontSize = 10.5.sp, lineHeight = 12.sp, letterSpacing = 0.6.sp), color = c.mutedForeground, weight = FontWeight.SemiBold)
            }
        }
    }
}

/** A tile's height for its width, kept between a wide strip and a tall card so the columns stay even. */
private fun shapeOf(w: Int, h: Int): Float = (if (w > 0 && h > 0) h.toFloat() / w else 0.75f).coerceIn(0.5f, 1.5f)

/** Your GIFs, Trending and Categories, a metal pill under the one shown (gif-panel.tsx ViewChip). */
@Composable
private fun ViewChips(shown: String?, onView: (String) -> Unit) {
    val c = P.colors
    val views = listOf(Triple("yours", Lucide.heart, "thread.gif.yours"), Triple("trending", Lucide.flame, "thread.gif.trending"), Triple("categories", Lucide.layoutGrid, "thread.gif.categories"))
    BoxWithConstraints(Modifier.fillMaxWidth()) {
        val gap = 4.dp
        val w = (maxWidth - gap * 2) / 3
        val at = views.indexOfFirst { it.first == shown }
        val slide = remember { Animatable(at.coerceAtLeast(0).toFloat()) }
        val show = remember { Animatable(if (at >= 0) 1f else 0f) }
        LaunchedEffect(at) {
            if (at >= 0) { launch { show.animateTo(1f, androidx.compose.animation.core.tween(120)) }; slide.animateTo(at.toFloat(), androidx.compose.animation.core.tween(160, easing = Motion.Ease)) }
            else show.animateTo(0f, androidx.compose.animation.core.tween(120))
        }
        Box(Modifier.offset { IntOffset(((w + gap).toPx() * slide.value).roundToInt(), 0) }.width(w).height(32.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = show.value }.metal(c, CircleShape, lifted = false))
        Row(horizontalArrangement = Arrangement.spacedBy(gap)) {
            for ((id, icon, label) in views) {
                val on = id == shown
                Row(
                    Modifier.width(w).height(32.dp).clip(CircleShape).press(scaleTo = 0.96f) { onView(id) }.padding(horizontal = 8.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.Center,
                ) {
                    Icon(icon, if (on) c.metalText else c.mutedForeground, size = 14.dp, stroke = 2f)
                    Spacer(Modifier.width(6.dp))
                    Txt(t(label), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 15.sp), color = if (on) c.metalText else c.mutedForeground, weight = FontWeight.Medium, maxLines = 1)
                }
            }
        }
    }
}

/** The handlers every tile shares: a tap sends, a long press opens its menu (gif-panel.tsx tileHandlers). */
@OptIn(ExperimentalFoundationApi::class)
@Composable
private fun Modifier.gifTile(label: String, onSend: () -> Unit, onHold: (Rect?) -> Unit): Modifier {
    val c = P.colors
    val source = remember { MutableInteractionSource() }
    val pressed by source.collectIsPressedAsState()
    val k = remember { Animatable(1f) }
    LaunchedEffect(pressed) { k.animateTo(if (pressed) 0.96f else 1f, Motion.press) }
    val feel = LocalHapticFeedback.current
    val at = remember { arrayOfNulls<LayoutCoordinates>(1) }
    return this
        .onGloballyPositioned { at[0] = it }
        .flightTile()
        .graphicsLayer { scaleX = k.value; scaleY = k.value }
        .clip(RoundedCornerShape(12.dp))
        .background(c.foreground.copy(alpha = 0.06f))
        .semantics { contentDescription = label }
        .combinedClickable(interactionSource = source, indication = null, onLongClick = {
            feel.performHapticFeedback(HapticFeedbackType.LongPress)
            onHold(at[0]?.takeIf { it.isAttached }?.boundsInWindow())
        }, onClick = onSend)
}

@Composable
private fun GiphyTile(g: Repo.Gif, modifier: Modifier, onPick: (GifSend) -> Unit) {
    val repo = ParleyApp.instance.repo
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    Box(modifier.gifTile(if (g.title.isNotBlank()) t("thread.gif.sendNamed", "title" to g.title) else t("thread.gif.send"), { onPick(GifSend.Giphy(g)) }) { rect -> giphyMenu(g, rect) }) {
        AnimatedFile(if (still) g.still else g.preview, Modifier.matchParentSize()) { repo.gifBytes(it) }
    }
}

private fun giphyMenu(g: Repo.Gif, at: Rect?) {
    val favourite = GifShelf.isFavourite(g.id)
    Menus.show(MenuSpec(listOf(MenuItem("fav", if (favourite) t("thread.sticker.removeFavourite") else t("thread.sticker.addFavourite"), if (favourite) Lucide.heartOff else Lucide.heart) {
        GifShelf.setFavourite(g, !favourite)
        Toasts.show(if (favourite) t("thread.gif.unfavourited") else t("thread.gif.favourited"))
    }), anchor = at))
}

@Composable
private fun CategoryTile(name: String, gif: Repo.Gif?, modifier: Modifier, onOpen: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    Box(modifier.aspectRatio(16f / 10f).clip(RoundedCornerShape(12.dp)).background(P.colors.foreground.copy(alpha = 0.06f)).semantics { contentDescription = t("thread.gif.categoryLabel", "name" to name) }.press(scaleTo = 0.96f, onClick = onOpen)) {
        if (gif != null) AnimatedFile(if (still) gif.still else gif.preview, Modifier.matchParentSize()) { repo.gifBytes(it) }
        Box(Modifier.matchParentSize().background(Brush.verticalGradient(0f to Color.Transparent, 0.5f to Color.Black.copy(alpha = 0.2f), 1f to Color.Black.copy(alpha = 0.7f))))
        Txt(name.replaceFirstChar { it.titlecase() }, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 16.sp), color = Color.White, weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.align(Alignment.BottomStart).padding(horizontal = 8.dp, vertical = 6.dp))
    }
}

/** Your GIFs (gif-panel.tsx YourGifs): Recent (one row of three), Favourites, and Made by you, which starts with Make a GIF. */
@Composable
private fun YourGifs(onPick: (GifSend) -> Unit, onMake: () -> Unit) {
    val c = P.colors
    val version = GifShelf.version
    val recent = remember(version) { GifShelf.recent() }
    val saved = remember(version) { GifShelf.saved() }
    val heading = P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 14.sp)
    @Composable
    fun title(key: String) = Txt(t(key), heading, color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 6.dp, end = 6.dp, top = 10.dp, bottom = 6.dp))
    LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(start = 6.dp, end = 6.dp, bottom = 10.dp)) {
        if (recent.isNotEmpty()) item(key = "recent") {
            Column {
                title("thread.gif.recent")
                Threes(recent.take(3)) { g -> GiphyTile(g, Modifier.fillMaxSize(), onPick) }
            }
        }
        item(key = "made") {
            Column {
                title("thread.gif.yours")
                Threes(listOf<Any?>(null) + saved) { o ->
                    if (o == null) Column(
                        Modifier.fillMaxSize().clip(RoundedCornerShape(12.dp)).background(c.foreground.copy(alpha = 0.05f))
                            .semantics { contentDescription = t("thread.gif.makeLabel") }.press(scaleTo = 0.92f, onClick = onMake),
                        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center,
                    ) {
                        Icon(Lucide.clapperboard, c.foreground.copy(alpha = 0.75f), size = 24.dp, stroke = 1.6f)
                        Spacer(Modifier.height(6.dp))
                        Txt(t("thread.gif.make"), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 13.sp), color = c.foreground.copy(alpha = 0.75f), weight = FontWeight.Medium, align = TextAlign.Center, maxLines = 2, modifier = Modifier.padding(horizontal = 4.dp))
                    } else if (o is GifShelf.Own) OwnGifTile(o, onPick) else GiphyTile(o as Repo.Gif, Modifier.fillMaxSize(), onPick)
                }
            }
        }
    }
}

@Composable
private fun <T> Threes(items: List<T>, cell: @Composable (T) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        items.chunked(3).forEach { row ->
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                row.forEach { Box(Modifier.weight(1f).aspectRatio(1f)) { cell(it) } }
                repeat(3 - row.size) { Spacer(Modifier.weight(1f)) }
            }
        }
    }
}

/** A GIF made here: its still (the clip plays once it is in the chat). */
@Composable
private fun OwnGifTile(o: GifShelf.Own, onPick: (GifSend) -> Unit) {
    val bmp by produceState<androidx.compose.ui.graphics.ImageBitmap?>(null, o.id) {
        value = withContext(Dispatchers.IO) { runCatching { android.graphics.BitmapFactory.decodeFile(o.still.absolutePath)?.asImageBitmap() }.getOrNull() }
    }
    Box(Modifier.fillMaxSize().gifTile(t("thread.gif.send"), { onPick(GifSend.Own(o)) }) { rect ->
        Menus.show(MenuSpec(listOf(MenuItem("delete", t("thread.gif.delete"), Lucide.trash2, danger = true) {
            GifShelf.removeOwn(o.id)
            Toasts.show(t("thread.gif.deleted"))
        }), anchor = rect))
    }) {
        bmp?.let { androidx.compose.foundation.Image(it, null, Modifier.matchParentSize(), contentScale = ContentScale.Crop) }
    }
}

/** A search field as the panel's tabs have it (search-field): a solid pill with the glass edge, its clear key once there are words. */
@Composable
internal fun PanelSearch(value: String, onChange: (String) -> Unit, placeholder: String, modifier: Modifier) {
    val c = P.colors
    Row(
        modifier.fillMaxWidth().height(app.parley.android.ui.components.SEARCH_H).fieldGlass(c).padding(start = 16.dp, end = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Icon(Lucide.search, c.mutedForeground, size = 16.dp, stroke = 2f)
        Spacer(Modifier.width(9.dp))
        Box(Modifier.weight(1f), contentAlignment = Alignment.CenterStart) {
            val style = app.parley.android.ui.components.SEARCH_TYPE
            if (value.isEmpty()) Txt(placeholder, style, color = c.mutedForeground, maxLines = 1)
            androidx.compose.foundation.text.BasicTextField(
                value, onChange, singleLine = true, textStyle = style.copy(color = c.foreground), cursorBrush = androidx.compose.ui.graphics.SolidColor(c.foreground),
                modifier = Modifier.fillMaxWidth().semantics { contentDescription = placeholder }.then(DockSearch.watch),
            )
        }
        if (value.isNotEmpty()) Box(Modifier.size(24.dp).clip(CircleShape).semantics { contentDescription = t("chats.search.clear") }.press { onChange("") }, contentAlignment = Alignment.Center) {
            Icon(Lucide.x, c.mutedForeground, size = 14.dp)
        }
    }
}

private fun Modifier.size(d: androidx.compose.ui.unit.Dp) = this.then(Modifier.width(d).height(d))
