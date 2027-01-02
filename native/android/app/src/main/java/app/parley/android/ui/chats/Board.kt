package app.parley.android.ui.chats

import app.parley.android.ui.components.glassSource
import app.parley.android.ui.components.glassTop
import app.parley.android.ui.components.fieldGlass
import app.parley.android.ui.components.clearGlass
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.offset
import androidx.compose.ui.layout.layout
import androidx.compose.ui.unit.Dp
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import app.parley.android.ui.components.softShadow
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Outline
import androidx.compose.ui.graphics.Shape
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.stateDescription
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Density
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.auth.FloatField
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.PickMark
import app.parley.android.ui.components.SheetSpec
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.settings.Toggle
import app.parley.android.ui.theme.P
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject

// A group's board (board-view.tsx): the notes, lists, links and dates a group keeps at its top, where they don't scroll away
// with the chat. Its cover carries the group's name and line; under it what's pinned, then everything else as a wall of cards
// in two columns, the newest first. Everyone in the group adds to it and ticks its lists; whoever added a thing changes or takes
// it off (an admin any). Its admins can open it to anyone with its link, which is how people outside see what the group is
// about and ask to join. Everything on it is sealed with the board's own key, which the members hold under the group's.

private val KINDS = listOf("note", "list", "link", "date")
private val KIND_ICONS = mapOf("note" to Lucide.stickyNote, "list" to Lucide.listChecks, "link" to Lucide.link2, "date" to Lucide.calendarDays)
private const val LINE_CHARS = 80
private const val LIST_MAX = 20

/** The paper a thing is drawn on (globals.css --board-tone-N): the page's card, then soft tones of the same warm paper. */
@Composable
private fun toneOf(tone: Int): Color {
    val c = P.colors
    val light = listOf(c.card, Color(0xFFF3E4B4), Color(0xFFDCE6CC), Color(0xFFD5E2EC), Color(0xFFF1D8D0), Color(0xFFE3DBEE))
    val dark = listOf(Color(0xFF201E1A), Color(0xFF3A3220), Color(0xFF263127), Color(0xFF212C36), Color(0xFF382725), Color(0xFF2D2838))
    return (if (c.dark) dark else light).getOrElse(tone) { c.card }
}

/** A card on the board: glass over the board's own colours, tinted with its note's. */
@Composable
private fun Modifier.paper(tone: Int, radius: Int = 20): Modifier {
    val shape = RoundedCornerShape(radius.dp)
    val c = P.colors
    if (app.parley.android.ui.components.LocalGlassSource.current == null) return this.softShadow(shape, Shadow(radius = 16.dp, color = Color.Black.copy(alpha = 0.07f), offset = DpOffset(0.dp, 7.dp)))
        .clip(shape).background(toneOf(tone)).border(1.dp, c.foreground.copy(alpha = 0.07f), shape)
    return this.liquidGlass(c, shape, tint = toneOf(tone).copy(alpha = if (tone == 0) 0.2f else 0.88f)).clip(shape)
}

/**
 * animateContentSize, but with room around it: the size animation clips to its bounds, which cut the cards' shadows into
 * hard squares at their corners. The animated box is laid out [room] bigger on every side and drawn back in place.
 */
private fun Modifier.resizeWithRoom(spec: androidx.compose.animation.core.FiniteAnimationSpec<androidx.compose.ui.unit.IntSize>, room: Dp = 24.dp): Modifier =
    this.layout { m, cons ->
        val p = room.roundToPx()
        val grow = { v: Int -> if (v == androidx.compose.ui.unit.Constraints.Infinity) v else v + 2 * p }
        val pl = m.measure(androidx.compose.ui.unit.Constraints(cons.minWidth + 2 * p, grow(cons.maxWidth), cons.minHeight + 2 * p, grow(cons.maxHeight)))
        layout((pl.width - 2 * p).coerceAtLeast(0), (pl.height - 2 * p).coerceAtLeast(0)) { pl.place(-p, -p) }
    }.animateContentSize(spec).padding(room)

/** The board's ground: a pinboard's paper, a fine grid of dots the cards sit on. */
@Composable
private fun Modifier.dotted(): Modifier {
    val c = P.colors
    val density = androidx.compose.ui.platform.LocalDensity.current
    val brush = remember(c.dark, density.density) {
        val step = with(density) { 18.dp.roundToPx() }
        val bmp = androidx.compose.ui.graphics.ImageBitmap(step, step)
        val canvas = androidx.compose.ui.graphics.Canvas(bmp)
        val paint = androidx.compose.ui.graphics.Paint().apply { color = c.foreground.copy(alpha = if (c.dark) 0.09f else 0.075f); isAntiAlias = true }
        canvas.drawCircle(androidx.compose.ui.geometry.Offset(step / 2f, step / 2f), with(density) { 1.1.dp.toPx() }, paint)
        androidx.compose.ui.graphics.ShaderBrush(androidx.compose.ui.graphics.ImageShader(bmp, androidx.compose.ui.graphics.TileMode.Repeated, androidx.compose.ui.graphics.TileMode.Repeated))
    }
    return this.background(brush)
}

/** A strip of tape holding a pinned card up, a little askew, half over its top edge. */
@Composable
private fun Tape(modifier: Modifier = Modifier) {
    val c = P.colors
    Box(
        modifier.size(52.dp, 18.dp).graphicsLayer { rotationZ = -3.5f }
            .softShadow(RoundedCornerShape(3.dp), Shadow(radius = 3.dp, color = Color.Black.copy(alpha = 0.08f), offset = DpOffset(0.dp, 1.dp)))
            .clip(RoundedCornerShape(3.dp)).background(if (c.dark) Color.White.copy(alpha = 0.2f) else Color(0xFFFFFDF6).copy(alpha = 0.72f))
            .border(0.5.dp, c.foreground.copy(alpha = 0.06f), RoundedCornerShape(3.dp)),
    )
}

/** One thing on the board, as opened. */
internal class BoardEntry(val id: String, val by: String, val at: Long, val pinned: Long?, val item: JSONObject, val done: List<Int>, val seen: List<String> = emptyList()) {
    val kind: String get() = item.optString("kind")
    val tone: Int get() = item.optInt("tone", 0).coerceIn(0, 5)
    val title: String? get() = item.optString("title").ifEmpty { null }
    val text: String? get() = item.optString("text").ifEmpty { null }
    val lines: List<String> get() = item.optJSONArray("lines")?.let { a -> (0 until a.length()).map { a.optString(it) }.filter { it.isNotBlank() } } ?: emptyList()
}

/** A board as the engine opened it (board_open). */
internal class BoardOpen(val json: JSONObject) {
    val id: String get() = json.optString("id")
    val key: String get() = json.optString("key")
    val open: Boolean get() = json.optBoolean("open")
    val link: String get() = json.optString("link")
    val meta: JSONObject? get() = json.optJSONObject("meta")
    /** The thing a new member is pointed to first, or "". */
    val start: String get() = json.optString("start")
    val cover: Int? get() = meta?.takeIf { it.has("cover") }?.optInt("cover")
    val entries: List<BoardEntry> by lazy {
        val a = json.optJSONArray("items") ?: JSONArray()
        (0 until a.length()).map { a.getJSONObject(it) }.mapNotNull { o ->
            val item = o.optJSONObject("item") ?: return@mapNotNull null
            if (item.optString("kind") !in KINDS) return@mapNotNull null
            val done = o.optJSONObject("state")?.optJSONArray("done")?.let { d -> (0 until d.length()).map { d.optInt(it) } } ?: emptyList()
            BoardEntry(o.optString("id"), o.optString("by"), o.optLong("at"), if (o.isNull("pinned") || !o.has("pinned")) null else o.optLong("pinned"), item, done, o.optJSONArray("seen")?.let { d -> (0 until d.length()).map { d.optString(it) } }.orEmpty())
        }
    }
}

/** What the board shows: loading, none yet, locked (no group key here), or the board. */
internal sealed class BoardLive {
    data object Loading : BoardLive()
    data object None : BoardLive()
    data object Locked : BoardLive()
    data object Error : BoardLive()
    class Ready(val board: BoardOpen) : BoardLive()
}

/** board-live.ts: one copy per group, shared by the card on the group's info and the board itself. */
internal object BoardStore {
    val live = mutableStateMapOf<String, BoardLive>()
    private val pending = mutableMapOf<String, Int>()

    private fun parse(raw: String): BoardLive? = when {
        raw == "locked" -> BoardLive.Locked
        raw.isEmpty() -> null
        else -> runCatching { JSONObject(raw) }.getOrNull()?.let { if (it.optBoolean("none")) BoardLive.None else if (it.has("code")) null else BoardLive.Ready(BoardOpen(it)) }
    }

    suspend fun refresh(chatId: String) {
        if ((pending[chatId] ?: 0) > 0) return
        val raw = withContext(Dispatchers.IO) { runCatching { ParleyApp.instance.repo.engine.boardOpen(chatId) }.getOrDefault("") }
        if ((pending[chatId] ?: 0) > 0) return
        val got = parse(raw)
        if (got != null) live[chatId] = got else if (live[chatId] == null || live[chatId] == BoardLive.Loading) live[chatId] = BoardLive.Error
    }

    /** The board made if the group has none yet; the board to add to, or null. */
    suspend fun ensure(chatId: String): BoardOpen? {
        (live[chatId] as? BoardLive.Ready)?.let { return it.board }
        val raw = withContext(Dispatchers.IO) { runCatching { ParleyApp.instance.repo.engine.boardMake(chatId) }.getOrDefault("") }
        val got = parse(raw) as? BoardLive.Ready ?: return null
        live[chatId] = got
        return got.board
    }

    /** A change shown at once (`local` over the board's JSON), then sent; the board is read again after. */
    suspend fun change(chatId: String, local: ((JSONObject) -> Unit)?, send: suspend (BoardOpen) -> String): JSONObject {
        val board = (live[chatId] as? BoardLive.Ready)?.board ?: return JSONObject().put("code", "network")
        val before = board.json.toString()
        if (local != null) {
            val copy = JSONObject(before)
            local(copy)
            live[chatId] = BoardLive.Ready(BoardOpen(copy))
        }
        pending[chatId] = (pending[chatId] ?: 0) + 1
        val res = withContext(Dispatchers.IO) { runCatching { JSONObject(send(board)) }.getOrDefault(JSONObject().put("code", "network")) }
        pending[chatId] = (pending[chatId] ?: 1) - 1
        if (!res.optBoolean("ok") && local != null) live[chatId] = BoardLive.Ready(BoardOpen(JSONObject(before)))
        refresh(chatId)
        return res
    }

    // What this person has seen of a board, said once each.
    private val told = mutableSetOf<String>()

    suspend fun seen(chatId: String, ids: List<String>) {
        val fresh = ids.filter { it !in told }
        if (fresh.isEmpty()) return
        told.addAll(fresh)
        val res = withContext(Dispatchers.IO) { runCatching { JSONObject(ParleyApp.instance.repo.engine.boardSeen(chatId, fresh)) }.getOrNull() }
        if (res?.optBoolean("ok") == true) refresh(chatId) else told.removeAll(fresh.toSet())
    }

    fun clear() {
        told.clear()
        live.clear()
        pending.clear()
    }
}

private fun itemsOf(json: JSONObject): JSONArray = json.optJSONArray("items") ?: JSONArray().also { json.put("items", it) }

private fun mapItem(json: JSONObject, id: String, f: (JSONObject) -> Unit) {
    val a = itemsOf(json)
    for (i in 0 until a.length()) if (a.getJSONObject(i).optString("id") == id) f(a.getJSONObject(i))
}

/** Pinned first (the latest pin on top), then the newest. */
private fun order(entries: List<BoardEntry>): Pair<List<BoardEntry>, List<BoardEntry>> =
    entries.filter { it.pinned != null }.sortedByDescending { it.pinned } to entries.filter { it.pinned == null }.sortedByDescending { it.at }

/** About how tall a card comes out, to share the cards between the two columns. */
private fun heightOf(e: BoardEntry): Int {
    val words = { s: String? -> if (s == null) 0 else ((s.length + 19) / 20) * 20 }
    return when (e.kind) {
        "list" -> 64 + e.lines.size * 34 + (if (e.title != null) 22 else 0)
        "link" -> 120 + words(e.text)
        "date" -> 130 + (if (e.item.optString("place").isNotEmpty()) 22 else 0) + words(e.text)
        else -> 54 + (if (e.title != null) 24 else 0) + words(e.text)
    }
}

private fun hostOf(url: String): String = runCatching { android.net.Uri.parse(url).host?.removePrefix("www.") }.getOrNull() ?: url

/** "2 hours ago", "in 3 days", "tomorrow", in the reader's language. */
private fun relative(at: Long, now: Long, days: Boolean = false): String {
    val f = android.icu.text.RelativeDateTimeFormatter.getInstance(Fmt.javaLocale)
    if (days) {
        val day = { t: Long -> java.util.Calendar.getInstance().apply { timeInMillis = t; set(java.util.Calendar.HOUR_OF_DAY, 12); set(java.util.Calendar.MINUTE, 0) }.timeInMillis / 86_400_000L }
        val d = (day(at) - day(now)).toInt()
        return when (d) {
            0 -> f.format(android.icu.text.RelativeDateTimeFormatter.Direction.THIS, android.icu.text.RelativeDateTimeFormatter.AbsoluteUnit.DAY)
            1 -> f.format(android.icu.text.RelativeDateTimeFormatter.Direction.NEXT, android.icu.text.RelativeDateTimeFormatter.AbsoluteUnit.DAY)
            -1 -> f.format(android.icu.text.RelativeDateTimeFormatter.Direction.LAST, android.icu.text.RelativeDateTimeFormatter.AbsoluteUnit.DAY)
            else -> f.format(kotlin.math.abs(d).toDouble(), if (d > 0) android.icu.text.RelativeDateTimeFormatter.Direction.NEXT else android.icu.text.RelativeDateTimeFormatter.Direction.LAST, android.icu.text.RelativeDateTimeFormatter.RelativeUnit.DAYS)
        }
    }
    val s = (at - now) / 1000.0
    val a = kotlin.math.abs(s)
    val dir = if (s >= 0) android.icu.text.RelativeDateTimeFormatter.Direction.NEXT else android.icu.text.RelativeDateTimeFormatter.Direction.LAST
    return when {
        a < 60 -> f.format(android.icu.text.RelativeDateTimeFormatter.Direction.PLAIN, android.icu.text.RelativeDateTimeFormatter.AbsoluteUnit.NOW)
        a < 3600 -> f.format(Math.round(a / 60).toDouble(), dir, android.icu.text.RelativeDateTimeFormatter.RelativeUnit.MINUTES)
        a < 86_400 -> f.format(Math.round(a / 3600).toDouble(), dir, android.icu.text.RelativeDateTimeFormatter.RelativeUnit.HOURS)
        a < 7 * 86_400 -> f.format(Math.round(a / 86_400).toDouble(), dir, android.icu.text.RelativeDateTimeFormatter.RelativeUnit.DAYS)
        else -> android.icu.text.DateFormat.getInstanceForSkeleton("dMMM", Fmt.javaLocale).format(java.util.Date(at))
    }
}

private fun firstName(name: String) = name.trim().substringBefore(' ').ifEmpty { name }

/** The board's settings and who may do what (lib/groups.ts mayInGroup). */
private class Rights(val admin: Boolean, val dress: Boolean, val invite: Boolean, val exited: Boolean)

private fun rightsIn(chatId: String): Rights {
    val repo = ParleyApp.instance.repo
    val chat = repo.chat(chatId) ?: return Rights(false, false, false, true)
    val raw = runCatching { JSONObject(chat.rawJson) }.getOrDefault(JSONObject())
    val me = repo.me.value?.id.orEmpty()
    val admins = raw.optJSONArray("admins")?.let { a -> (0 until a.length()).map { a.optString(it) } } ?: emptyList()
    val admin = !chat.exited && me in admins
    val perms = raw.optJSONObject("permissions")
    val may = { action: String, default: String -> !chat.exited && (admin || (perms?.optString(action, default) ?: default) == "all") }
    return Rights(admin, may("editInfo", "admins"), may("addMembers", "all"), chat.exited)
}

// ----- Over everything -----

/** The board over the screen it was opened from (board-view.tsx BoardOverlay), growing out of its card as a plan does. */
object BoardOverlay {
    private class Opened(val chatId: String, val from: Rect?)

    private var open by mutableStateOf<Opened?>(null)
    private var leaving by mutableStateOf(false)

    fun close() {
        open = null
        leaving = false
        BoardStore.clear()
    }

    fun show(chatId: String, from: Rect? = null) {
        leaving = false
        open = Opened(chatId, from)
    }

    @Composable
    fun Host() {
        val o = open ?: return
        val c = P.colors
        val density = LocalDensity.current
        val grow = remember(o) { Animatable(0f) }
        val fade = remember(o) { Animatable(0f) }
        val scroll = rememberScrollState()
        LaunchedEffect(o, leaving) {
            // grow-overlay.tsx (side): pushed in from the end edge over a shade, and back out the same way.
            if (!leaving) {
                fade.snapTo(1f)
                grow.animateTo(1f, tween(420, easing = androidx.compose.animation.core.CubicBezierEasing(0.32f, 0.72f, 0f, 1f)))
            } else {
                grow.animateTo(0f, tween(320, easing = androidx.compose.animation.core.CubicBezierEasing(0.32f, 0.72f, 0f, 1f)))
                open = null
                leaving = false
            }
        }
        androidx.activity.compose.BackHandler { leaving = true }
        val rtl = androidx.compose.ui.platform.LocalLayoutDirection.current == LayoutDirection.Rtl
        BoxWithConstraints(Modifier.fillMaxSize()) {
            val w = with(density) { maxWidth.toPx() }
            // The page under it dims a little as the board comes over it.
            Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = grow.value.coerceIn(0f, 1f) }.background(Color.Black.copy(alpha = 0.25f)))
            Box(
                Modifier.fillMaxSize()
                    .graphicsLayer {
                        val p = grow.value
                        translationX = (1f - p) * w * (if (rtl) -1f else 1f)
                        shadowElevation = if (p < 1f) 24.dp.toPx() else 0f
                    }
                    .background(c.background)
                    .pointerInput(Unit) { detectTapGestures { } },
            ) {
                GroupBoard(o.chatId, scroll) { leaving = true }
            }
        }
    }
}

// ----- The card on the group's info -----

/** The card on a group's info that opens its board: what's on it at a glance, or what it's for while it's empty. */
@Composable
fun BoardTile(chatId: String) {
    val c = P.colors
    val live = BoardStore.live[chatId] ?: BoardLive.Loading
    var at by remember { mutableStateOf<Rect?>(null) }
    LaunchedEffect(chatId) {
        while (true) {
            BoardStore.refresh(chatId)
            app.parley.android.data.rest(15_000)
        }
    }
    val board = (live as? BoardLive.Ready)?.board
    val (pinned, rest) = order(board?.entries ?: emptyList())
    val top = (pinned + rest).take(3)
    val count = board?.entries?.size ?: 0
    Column(
        Modifier.fillMaxWidth().onGloballyPositioned { at = it.boundsInRoot() }.glass(c, RoundedCornerShape(22.dp))
            .semantics { role = Role.Button }
            .press(scaleTo = 0.985f) { BoardOverlay.show(chatId, at) }.padding(14.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Box(Modifier.size(36.dp).clip(RoundedCornerShape(12.dp)).background(c.foreground), contentAlignment = Alignment.Center) { Icon(Lucide.stickyNote, c.background, size = 18.dp, stroke = 2f) }
            Column(Modifier.weight(1f)) {
                Txt(t("groups.board.title"), P.type.headline.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold)
                Txt(
                    when {
                        live == BoardLive.Loading -> " "
                        count > 0 -> t("groups.board.count", "count" to count)
                        else -> t("groups.board.tileEmpty")
                    },
                    P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1,
                )
            }
            if (board?.open == true) Icon(Lucide.globe, c.mutedForeground, size = 16.dp, stroke = 2f)
            if (live != BoardLive.Loading && count == 0) PaperStack()
        }
        if (top.isNotEmpty()) Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            top.forEach { e ->
                Column(Modifier.weight(1f).height(58.dp).paper(e.tone, 14).padding(horizontal = 10.dp, vertical = 8.dp), verticalArrangement = Arrangement.SpaceBetween) {
                    Icon(KIND_ICONS[e.kind] ?: Lucide.stickyNote, c.foreground.copy(alpha = 0.6f), size = 13.dp, stroke = 2.2f)
                    Txt(e.title ?: e.text ?: (if (e.kind == "link") hostOf(e.item.optString("url")) else e.lines.firstOrNull().orEmpty()), P.type.footnote.copy(fontSize = 12.sp, lineHeight = 14.5.sp), weight = FontWeight.SemiBold, maxLines = 2)
                }
            }
            repeat(3 - top.size) { Spacer(Modifier.weight(1f)) }
        }
    }
}

/** A board with nothing on it yet, drawn small: three notes pinned at angles, in their paper colours. */
@Composable
private fun PaperStack() {
    Box(Modifier.padding(end = 4.dp).size(width = 52.dp, height = 38.dp)) {
        listOf(Triple(0, 5, -9f) to 2, Triple(13, 1, 4f) to 3, Triple(25, 6, 11f) to 1).forEach { (at, tone) ->
            Box(Modifier.offset(x = at.first.dp, y = at.second.dp).size(width = 26.dp, height = 30.dp).graphicsLayer { rotationZ = at.third }.paper(tone, 7)) {
                if (tone == 1) Box(Modifier.align(Alignment.TopCenter).padding(top = 3.dp).size(5.dp).clip(CircleShape).background(Color(0xFFE5484D)))
            }
        }
    }
}

// ----- The board -----

@Composable
private fun GroupBoard(chatId: String, scroll: androidx.compose.foundation.ScrollState, onBack: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val chats by repo.chats.collectAsStateWithLifecycle()
    val chat = chats.firstOrNull { it.id == chatId } ?: repo.chat(chatId)
    val info = remember(app.parley.android.ui.changedTick(), chats, chatId) { runCatching { repo.engine.groupInfo(chatId) }.getOrNull() }
    val me = repo.me.value?.id.orEmpty()
    val rights = remember(app.parley.android.ui.changedTick(), chats, chatId) { rightsIn(chatId) }
    val live = BoardStore.live[chatId] ?: BoardLive.Loading
    var copied by remember { mutableStateOf(false) }
    val now = remember { System.currentTimeMillis() }
    LaunchedEffect(chatId) {
        while (true) {
            BoardStore.refresh(chatId)
            app.parley.android.data.rest(8_000)
        }
    }
    val board = (live as? BoardLive.Ready)?.board
    val name = info?.name?.ifEmpty { null } ?: chat?.name.orEmpty()
    val about = info?.description.orEmpty()
    val members = info?.members ?: emptyList()
    val cover = board?.cover ?: defaultCover(chatId)
    val top = app.parley.android.ui.components.pageTop()
    val bottom = app.parley.android.ui.components.pageFoot()

    // An open board shows people outside the group's name and line as they were: someone who may change them keeps that copy up
    // to date as they change (board-view.tsx).
    LaunchedEffect(board?.open, board?.meta?.toString(), name, about) {
        val b = board ?: return@LaunchedEffect
        if (!b.open || !rights.dress || name.isEmpty()) return@LaunchedEffect
        val m = b.meta
        val hue = chat?.hue ?: 0
        if (m != null && m.optString("name") == name && m.optString("about") == about && m.optInt("hue", -1) == hue) return@LaunchedEffect
        BoardStore.change(chatId, null) { bb -> repo.engine.boardFace(chatId, bb.key, metaOf(name, about, m?.optInt("cover", cover) ?: cover, m?.optString("join").orEmpty(), hue).toString(), -1, false) }
    }

    // What is pinned and its Start here are seen once the board has been up a moment.
    val unseen = board?.entries?.filter { (it.pinned != null || it.id == board.start) && it.by != me && me !in it.seen }?.map { it.id }.orEmpty()
    LaunchedEffect(unseen) { if (unseen.isNotEmpty()) { delay(900); BoardStore.seen(chatId, unseen) } }

    fun failed(code: String) = Toasts.show(if (code == "full") t("groups.board.full") else t("groups.board.failed"))

    fun share() {
        val b = board ?: return
        if (!b.open) return settingsSheet(chatId, name, about)
        val send = android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra(android.content.Intent.EXTRA_TEXT, b.link)
        runCatching { context.startActivity(android.content.Intent.createChooser(send, t("groups.board.shareTitle", "name" to name)).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
    }

    fun tick(e: BoardEntry, line: Int) {
        val done = if (line in e.done) e.done - line else (e.done + line).sorted()
        val state = JSONObject().put("done", JSONArray(done))
        scope.launch {
            val res = BoardStore.change(chatId, { j -> mapItem(j, e.id) { it.put("state", state) } }) { b -> repo.engine.boardChange(chatId, b.key, e.id, "", state.toString(), -1) }
            if (!res.optBoolean("ok")) failed(res.optString("code"))
        }
    }

    fun menu(e: BoardEntry, anchor: Rect?) {
        val mine = e.by == me
        val items = mutableListOf<MenuItem>()
        if (e.kind == "date") {
            val start = e.item.optLong("when")
            val end = e.item.optLong("end").takeIf { it > start } ?: (start + 3_600_000L)
            val title = e.title.orEmpty()
            val place = e.item.optString("place")
            items += MenuItem("google", t("thread.event.calendar.google"), Lucide.calendarDays, app = app.parley.android.ui.components.GOOGLE_CALENDAR) { app.parley.android.ui.thread.openGoogleCalendar(context, title, start, end, "", place, e.text.orEmpty()) }
            items += MenuItem("ics", t("thread.event.calendar.file"), Lucide.download) { app.parley.android.ui.thread.saveCalendarFile(context, "board-${e.id}", title, start, end, "", place, "", e.text.orEmpty(), null) }
        }
        if ((mine || rights.admin) && !rights.exited) items += MenuItem("edit", t("groups.board.edit"), Lucide.pencil, divider = items.isNotEmpty()) { composeSheet(chatId, e.kind, e) }
        if (rights.dress) items += MenuItem("pin", if (e.pinned != null) t("groups.board.unpin") else t("groups.board.pin"), if (e.pinned != null) Lucide.pinOff else Lucide.pin) {
            scope.launch {
                val res = BoardStore.change(chatId, { j -> mapItem(j, e.id) { it.put("pinned", if (e.pinned != null) JSONObject.NULL else System.currentTimeMillis()) } }) { repo.engine.boardChange(chatId, "", e.id, "", "", if (e.pinned != null) 0 else 1) }
                if (!res.optBoolean("ok")) Toasts.show(if (res.optString("code") == "full") t("groups.board.pinFull") else t("groups.board.failed"))
            }
        }
        // The one a new member starts with.
        val isStart = BoardStore.live[chatId].let { (it as? BoardLive.Ready)?.board?.start } == e.id
        if (rights.dress) items += MenuItem("start", t(if (isStart) "groups.board.startOff" else "groups.board.startHere"), Lucide.compass) {
            scope.launch {
                val to = if (isStart) "" else e.id
                val res = BoardStore.change(chatId, { j -> j.put("start", to) }) { repo.engine.boardStart(chatId, to) }
                if (!res.optBoolean("ok")) failed(res.optString("code"))
            }
        }
        items += MenuItem("copy", t("common.copy"), Lucide.copy) {
            val text = when (e.kind) {
                "list" -> (listOfNotNull(e.title) + e.lines.map { "- $it" }).joinToString("\n")
                "link" -> listOfNotNull(e.title, e.item.optString("url"), e.text).joinToString("\n")
                else -> listOfNotNull(e.title, e.text, e.item.optString("place").ifEmpty { null }).joinToString("\n")
            }
            val clip = context.getSystemService(android.content.ClipboardManager::class.java)
            clip?.setPrimaryClip(android.content.ClipData.newPlainText("board", text))
            Toasts.show(t("common.copied"))
        }
        if (mine || rights.admin) items += MenuItem("remove", t("groups.board.remove"), Lucide.trash2, danger = true, divider = true) {
            Confirm.show(t("groups.board.removeTitle"), t("groups.board.removeBody"), t("groups.board.remove"), danger = true) {
                scope.launch {
                    val res = BoardStore.change(chatId, { j ->
                        val a = itemsOf(j)
                        val keep = JSONArray()
                        for (i in 0 until a.length()) if (a.getJSONObject(i).optString("id") != e.id) keep.put(a.getJSONObject(i))
                        j.put("items", keep)
                    }) { repo.engine.boardRemove(chatId, e.id) }
                    if (!res.optBoolean("ok")) failed(res.optString("code"))
                }
            }
        }
        Menus.show(MenuSpec(items, anchor = anchor))
    }

    // Back, Share and the settings stay at the top as the board goes up under them: scrolled away with its cover, there was no way out.
    val behind = app.parley.android.ui.components.rememberGlassSource(P.colors.background)
    // What the cards are glass over: the cover's colours, soft and quiet, staying where they are as the board goes up over them.
    val ground = app.parley.android.ui.components.rememberGlassSource(P.colors.background)
    val tint = PlanTint.of(cover, null)
    Box(Modifier.fillMaxSize()) {
        Box(Modifier.fillMaxSize().glassSource(ground).background(c.background).drawBehind {
            val k = if (c.dark) 0.3f else 0.26f
            drawRect(androidx.compose.ui.graphics.Brush.radialGradient(listOf(tint.copy(alpha = k), Color.Transparent), androidx.compose.ui.geometry.Offset(size.width * 0.1f, size.height * 0.45f), size.width * 0.95f))
            drawRect(androidx.compose.ui.graphics.Brush.radialGradient(listOf(PlanTint.accent(tint).copy(alpha = k * 0.9f), Color.Transparent), androidx.compose.ui.geometry.Offset(size.width, size.height * 0.85f), size.width * 0.9f))
        })
        app.parley.android.ui.components.GlassOver(ground) { Column(Modifier.fillMaxSize().glassSource(behind).glassTop(P.colors, shown = { scroll.value / 60.dp.toPx() - 1f }) { (top + 62.dp).toPx() }.verticalScroll(scroll)) {
            // The cover: the group's face and its line, Back, Share and the board's settings on it.
            Box {
                Column(
                    Modifier.fillMaxWidth().heightIn(min = 236.dp + top).clip(RoundedCornerShape(bottomStart = 28.dp, bottomEnd = 28.dp)).planCover(cover).padding(start = 20.dp, end = 20.dp, top = top + 66.dp, bottom = 20.dp),
                    verticalArrangement = Arrangement.Bottom,
                ) {
                    val shown = remember { Animatable(0f) }
                    LaunchedEffect(Unit) { shown.animateTo(1f, spring(dampingRatio = 0.87f, stiffness = 380f)) }
                    Row(Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = shown.value; translationY = (1f - shown.value) * 10.dp.toPx() }, verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                        Box(Modifier.size(64.dp).clip(CircleShape).background(Color.White.copy(alpha = 0.85f)), contentAlignment = Alignment.Center) { Avatar(name, chat?.hue ?: 200, chat?.photo.orEmpty(), 58.dp) }
                        Column(Modifier.weight(1f)) {
                            val shade = androidx.compose.ui.graphics.Shadow(Color.Black.copy(alpha = 0.28f), androidx.compose.ui.geometry.Offset(0f, 1f), 24f)
                            Txt(name, P.type.largeTitle.copy(fontSize = 27.sp, lineHeight = 29.7.sp, letterSpacing = (-0.68).sp, shadow = shade), color = Color.White, weight = FontWeight.Bold, maxLines = 2)
                            if (about.isNotEmpty()) Txt(about, P.type.body.copy(fontSize = 14.5.sp, lineHeight = 19.sp, shadow = shade), color = Color.White.copy(alpha = 0.9f), maxLines = 2, modifier = Modifier.padding(top = 4.dp))
                        }
                    }
                }
            }
            // Who's here: a few faces and how many.
            Row(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                if (members.isNotEmpty()) Row {
                    members.take(4).forEachIndexed { i, m ->
                        Avatar(m.person.name, m.person.hue, m.person.photo, 26.dp, Modifier.offset(x = (-6 * i).dp))
                    }
                }
                Txt(t("groups.join.members", "count" to (members.size.takeIf { it > 0 } ?: chat?.memberIds?.size ?: 0)), P.type.subhead.copy(fontSize = 13.5.sp), color = c.mutedForeground, weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f).offset(x = (-8 * (minOf(4, members.size) - 1).coerceAtLeast(0)).dp))
                val count = board?.entries?.size ?: 0
                androidx.compose.animation.AnimatedVisibility(count > 0, enter = fadeIn(), exit = fadeOut()) {
                    Row(Modifier.height(26.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.06f)).padding(horizontal = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                        Icon(Lucide.stickyNote, c.mutedForeground, size = 13.dp, stroke = 2.1f)
                        Txt(t(if (count == 1) "groups.board.count_one" else "groups.board.count_other", "count" to count), P.type.caption.copy(fontSize = 12.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, maxLines = 1)
                    }
                }
            }
            if (board?.open == true) Row(
                Modifier.padding(start = 16.dp, end = 16.dp, top = 10.dp).fillMaxWidth().height(36.dp).glass(c, CircleShape).press(scaleTo = 0.985f) { share() }.padding(start = 12.dp, end = 16.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Icon(Lucide.globe, c.mutedForeground, size = 15.dp, stroke = 2f)
                Txt(t("groups.board.linkSwitch"), P.type.footnote.copy(fontSize = 13.sp), maxLines = 1, modifier = Modifier.weight(1f))
                Txt(t("common.share"), P.type.footnote.copy(fontSize = 13.sp), weight = FontWeight.SemiBold)
            }

            Column(Modifier.fillMaxWidth().padding(top = 12.dp).then(if (board?.entries?.isNotEmpty() == true) Modifier.dotted() else Modifier).padding(start = 16.dp, end = 16.dp, top = 14.dp, bottom = 96.dp + bottom)) {
                when (live) {
                    BoardLive.Loading -> Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            Box(Modifier.fillMaxWidth().height(112.dp).glass(c, RoundedCornerShape(20.dp), shadow = false))
                            Box(Modifier.fillMaxWidth().height(160.dp).glass(c, RoundedCornerShape(20.dp), shadow = false))
                        }
                        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                            Box(Modifier.fillMaxWidth().height(144.dp).glass(c, RoundedCornerShape(20.dp), shadow = false))
                            Box(Modifier.fillMaxWidth().height(96.dp).glass(c, RoundedCornerShape(20.dp), shadow = false))
                        }
                    }
                    BoardLive.Locked, BoardLive.Error -> Txt(
                        if (live == BoardLive.Locked) t("groups.board.lockedText") else t("groups.board.failed"),
                        P.type.body.copy(fontSize = 14.5.sp, lineHeight = 21.sp), color = c.mutedForeground, align = TextAlign.Center,
                        modifier = Modifier.fillMaxWidth().padding(horizontal = 24.dp, vertical = 56.dp),
                    )
                    else -> {
                        val entries = board?.entries ?: emptyList()
                        if (entries.isEmpty()) BoardEmpty { kind -> if (!rights.exited) composeSheet(chatId, kind, null) }
                        else {
                            val first = entries.firstOrNull { it.id == board?.start }
                            val (pinned, rest) = order(if (first == null) entries else entries.filter { it.id != first.id })
                            val author = { e: BoardEntry -> if (e.by.isEmpty()) null else repo.person(e.by) }
                            val seenBy = { e: BoardEntry -> e.seen.mapNotNull { id -> if (id == me) repo.me.value else repo.person(id) } }
                            if (first != null) {
                                ShelfHead(Lucide.compass, t("groups.board.startHere"), 0)
                                Box(Modifier.fillMaxWidth().padding(bottom = 28.dp)) { androidx.compose.runtime.key(first.id) { BoardCard(first, true, 0, author(first), now, !rights.exited, ::menu, ::tick, seenBy(first)) } }
                            }
                            // The rest by section, as the website has them: what's coming up, lists, notes, links, then what has been.
                            val whenOf = { e: BoardEntry -> e.item.optLong("when") }
                            val over = { e: BoardEntry -> (e.item.optLong("end").takeIf { it > 0 } ?: (whenOf(e) + 3_600_000L)) < now }
                            val dates = rest.filter { it.kind == "date" }
                            val coming = dates.filter { !over(it) }.sortedBy(whenOf)
                            val past = dates.filter(over).sortedByDescending(whenOf)
                            val card: @Composable (BoardEntry, Boolean, Int) -> Unit = { e, wide, i -> androidx.compose.runtime.key(e.id) { BoardCard(e, wide, i, author(e), now, !rights.exited, ::menu, ::tick, if (e.pinned != null) seenBy(e) else emptyList()) } }
                            val wideShelf: @Composable (List<BoardEntry>) -> Unit = { list ->
                                Column(Modifier.fillMaxWidth().padding(bottom = 28.dp).resizeWithRoom(spring(dampingRatio = 0.86f, stiffness = 420f)), verticalArrangement = Arrangement.spacedBy(12.dp)) { list.forEachIndexed { i, e -> card(e, true, i) } }
                            }
                            val pairShelf: @Composable (List<BoardEntry>) -> Unit = pair@{ list ->
                                // One alone takes the whole width: half of it left an empty half beside it.
                                if (list.size == 1) { wideShelf(list); return@pair }
                                val cols = remember(list) {
                                    val out = listOf(mutableListOf<BoardEntry>(), mutableListOf<BoardEntry>())
                                    val h = intArrayOf(0, 0)
                                    for (e in list) { val k = if (h[0] <= h[1]) 0 else 1; out[k] += e; h[k] += heightOf(e) + 12 }
                                    out
                                }
                                Row(Modifier.fillMaxWidth().padding(bottom = 28.dp), horizontalArrangement = Arrangement.spacedBy(12.dp), verticalAlignment = Alignment.Top) {
                                    cols.forEachIndexed { k, col -> Column(Modifier.weight(1f).resizeWithRoom(spring(dampingRatio = 0.86f, stiffness = 420f)), verticalArrangement = Arrangement.spacedBy(12.dp)) { col.forEachIndexed { i, e -> card(e, false, i * 2 + k) } } }
                                }
                            }
                            if (pinned.isNotEmpty()) {
                                ShelfHead(Lucide.megaphone, t("groups.board.notices"), pinned.size)
                                if (pinned.size == 1) Box(Modifier.padding(bottom = 28.dp)) { card(pinned[0], true, 0) }
                                // More than one: side by side, pulled along, the next one's edge in sight.
                                else androidx.compose.foundation.layout.BoxWithConstraints(Modifier.fillMaxWidth().padding(bottom = 24.dp)) {
                                    val each = minOf(maxWidth * 0.86f, 420.dp)
                                    val row = androidx.compose.foundation.lazy.rememberLazyListState()
                                    androidx.compose.foundation.lazy.LazyRow(Modifier.fillMaxWidth(), state = row, flingBehavior = androidx.compose.foundation.gestures.snapping.rememberSnapFlingBehavior(row), contentPadding = androidx.compose.foundation.layout.PaddingValues(top = 10.dp, bottom = 4.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                                        items(pinned.size, key = { pinned[it].id }) { i -> Box(Modifier.width(each)) { card(pinned[i], true, i) } }
                                    }
                                }
                            }
                            if (coming.isNotEmpty()) { ShelfHead(Lucide.calendarDays, t("groups.board.comingUp"), 0); wideShelf(coming) }
                            rest.filter { it.kind == "list" }.let { if (it.isNotEmpty()) { ShelfHead(Lucide.listChecks, t("groups.board.lists"), it.size); wideShelf(it) } }
                            rest.filter { it.kind == "note" }.let { if (it.isNotEmpty()) { ShelfHead(Lucide.stickyNote, t("groups.board.notes"), it.size); pairShelf(it) } }
                            rest.filter { it.kind == "link" }.let { if (it.isNotEmpty()) { ShelfHead(Lucide.link2, t("groups.board.links"), it.size); pairShelf(it) } }
                            if (past.isNotEmpty()) {
                                var open by remember { mutableStateOf(false) }
                                val turn by androidx.compose.animation.core.animateFloatAsState(if (open) 180f else 0f, label = "gone")
                                Row(Modifier.height(44.dp).press(scaleTo = 0.98f) { open = !open }.padding(horizontal = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Icon(Lucide.chevronDown, c.mutedForeground, Modifier.graphicsLayer { rotationZ = turn }, size = 16.dp, stroke = 2.2f)
                                    Txt(t("groups.board.earlier", "count" to past.size), P.type.subhead.copy(fontSize = 14.sp), color = c.mutedForeground, weight = FontWeight.SemiBold)
                                }
                                app.parley.android.ui.components.Folds(open) { Box(Modifier.padding(top = 8.dp)) { wideShelf(past) } }
                            }
                        }
                    }
                }
            }
        } }
        app.parley.android.ui.components.GlassOver(behind) {
            Row(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = top + 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                app.parley.android.ui.components.CircleButton(Lucide.chevronLeft, t("common.back"), onClick = onBack)
                Spacer(Modifier.weight(1f))
                if (board != null && (board.open || rights.admin)) app.parley.android.ui.components.PillKey(onClick = { share() }, padding = 14.dp) {
                    Icon(if (copied) Lucide.check else Lucide.share2, c.foreground, size = 16.dp, stroke = 2f)
                    Txt(t("common.share"), P.type.subhead.copy(fontSize = 14.sp), weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 6.dp))
                }
                if (rights.admin || rights.dress) app.parley.android.ui.components.CircleButton(Lucide.slidersHorizontal, t("groups.board.settings")) { settingsSheet(chatId, name, about) }
            }
        }
        // Add to board, over the foot of the page.
        if (board != null && board.entries.isNotEmpty() && !rights.exited) Box(Modifier.align(Alignment.BottomCenter).padding(bottom = bottom + 18.dp)) {
            Row(
                Modifier.height(48.dp).metal(c, CircleShape).semantics { role = Role.Button }.press(scaleTo = 0.96f) { composeSheet(chatId, "note", null) }.padding(start = 16.dp, end = 20.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Icon(Lucide.plus, c.metalText, size = 19.dp, stroke = 2.3f)
                Txt(t("groups.board.add"), P.type.headline.copy(fontSize = 15.sp), color = c.metalText, weight = FontWeight.SemiBold)
            }
        }
    }
}

/** The cover a board wears until someone picks one: one of the six, the same for a group every time (lib/boards.ts). */
private fun defaultCover(chatId: String): Int {
    var h = 0L
    for (ch in chatId) h = (h * 31 + ch.code) and 0xffffffffL
    return (h % 6).toInt()
}

private fun metaOf(name: String, about: String, cover: Int, join: String, hue: Int? = null): JSONObject =
    JSONObject().put("v", 1).put("name", name).put("cover", cover).apply {
        if (hue != null) put("hue", hue)
        if (about.isNotEmpty()) put("about", about)
        if (join.isNotEmpty()) put("join", join)
    }

/** An empty board: the four kinds of thing it holds, each a way to add the first. */
@Composable
private fun BoardEmpty(onAdd: (String) -> Unit) {
    val c = P.colors
    Column(Modifier.fillMaxWidth().padding(top = 16.dp, bottom = 24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Txt(t("groups.board.emptyTitle"), P.type.headline.copy(fontSize = 19.sp, letterSpacing = (-0.28).sp), weight = FontWeight.SemiBold, align = TextAlign.Center)
        Txt(t("groups.board.tileEmpty"), P.type.body.copy(fontSize = 14.5.sp, lineHeight = 19.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.widthIn(max = 330.dp).padding(top = 4.dp))
        Spacer(Modifier.height(20.dp))
        val tiles = listOf("note" to 1, "list" to 2, "link" to 3, "date" to 4)
        Column(Modifier.widthIn(max = 420.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            tiles.chunked(2).forEachIndexed { row, pair ->
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    pair.forEachIndexed { k, (kind, tone) ->
                        val i = row * 2 + k
                        val shown = remember { Animatable(0f) }
                        LaunchedEffect(Unit) { delay(50L * i); shown.animateTo(1f, spring(dampingRatio = 0.79f, stiffness = 380f)) }
                        Column(
                            Modifier.weight(1f).height(104.dp)
                                .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = shown.value; translationY = (1f - shown.value) * 12.dp.toPx(); rotationZ = if (i % 2 == 1) 1f else -1f }
                                .paper(tone).semantics { role = Role.Button }.press(scaleTo = 0.96f) { onAdd(kind) }.padding(14.dp),
                            verticalArrangement = Arrangement.SpaceBetween,
                        ) {
                            Icon(KIND_ICONS[kind] ?: Lucide.stickyNote, c.foreground.copy(alpha = 0.7f), size = 20.dp, stroke = 1.9f)
                            Txt(t("groups.board.start.$kind"), P.type.headline.copy(fontSize = 15.sp), weight = FontWeight.SemiBold)
                        }
                    }
                }
            }
        }
    }
}

/** One thing on the board, drawn for what it is (board-view.tsx BoardCard). */
@Composable
private fun BoardCard(e: BoardEntry, wide: Boolean, index: Int, author: uniffi.parley_core.Person?, now: Long, canTick: Boolean, onMenu: (BoardEntry, Rect?) -> Unit, onTick: (BoardEntry, Int) -> Unit, seenBy: List<uniffi.parley_core.Person> = emptyList()) {
    val c = P.colors
    val context = LocalContext.current
    var at by remember { mutableStateOf<Rect?>(null) }
    val shown = remember { Animatable(0f) }
    LaunchedEffect(Unit) { delay(35L * minOf(index, 8)); shown.animateTo(1f, spring(dampingRatio = 0.83f, stiffness = 420f)) }
    val past = e.kind == "date" && (e.item.optLong("end").takeIf { it > 0 } ?: (e.item.optLong("when") + 3_600_000L)) < now
    val head = P.type.headline
    val title = { size: Float -> head.copy(fontSize = size.sp, lineHeight = (size * 1.3f).sp, letterSpacing = (-0.15).sp) }
    val tap: (() -> Unit)? = when (e.kind) {
        "note", "date" -> ({ onMenu(e, at) })
        "link" -> ({ app.parley.android.ui.thread.LinkGuard.open(e.item.optString("url"), true) })
        else -> null
    }
    Box(
        Modifier.fillMaxWidth().graphicsLayer {
            val p = shown.value
            compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha
            alpha = p * (if (past) 0.62f else 1f)
            val s = 0.94f + 0.06f * p
            scaleX = s; scaleY = s
            translationY = (1f - p) * 14.dp.toPx()
        },
    ) {
    Box(
        Modifier.fillMaxWidth().onGloballyPositioned { at = it.boundsInRoot() }
            .paper(e.tone)
            .then(if (tap != null) Modifier.press(scaleTo = 0.985f, onClick = tap) else Modifier)
            .padding(if (wide) 16.dp else 14.dp),
    ) {
        Column(Modifier.fillMaxWidth()) {
            when (e.kind) {
                "note" -> {
                    val big = e.title == null && (e.text?.length ?: 0) <= (if (wide) 90 else 40)
                    e.title?.let { Txt(it, title(if (wide) 17f else 15.5f), weight = FontWeight.SemiBold, modifier = Modifier.padding(end = 18.dp)) }
                    e.text?.let {
                        Txt(
                            it,
                            if (big) P.type.headline.copy(fontSize = 19.sp, lineHeight = 23.8.sp, letterSpacing = (-0.28).sp) else P.type.body.copy(fontSize = 14.5.sp, lineHeight = 21.sp),
                            weight = if (big) FontWeight.SemiBold else FontWeight.Normal,
                            modifier = Modifier.padding(top = if (e.title != null) 4.dp else 0.dp, end = if (big) 16.dp else 0.dp),
                        )
                    }
                }
                "list" -> {
                    val lines = e.lines
                    Txt(e.title ?: t("groups.board.kind.list"), title(15.5f), weight = FontWeight.SemiBold, maxLines = 2, modifier = Modifier)
                    val fill by androidx.compose.animation.core.animateFloatAsState(if (lines.isEmpty()) 0f else e.done.size.toFloat() / lines.size, tween(500), label = "done")
                    Row(Modifier.padding(top = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                        Box(Modifier.weight(1f).height(3.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.08f))) {
                            Box(Modifier.fillMaxWidth(fill).height(3.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.7f)))
                        }
                        Txt(t("groups.board.done", "done" to e.done.size, "count" to lines.size), P.type.caption.copy(fontSize = 11.5.sp), color = c.mutedForeground, weight = FontWeight.SemiBold)
                    }
                    Column(Modifier.padding(top = 6.dp)) {
                        lines.forEachIndexed { i, l ->
                            val on = i in e.done
                            Row(
                                Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp))
                                    .semantics { role = Role.Checkbox; stateDescription = if (on) t("common.native.checked") else t("common.native.notChecked") }
                                    .press(enabled = canTick, scaleTo = 0.98f) { onTick(e, i) }.padding(vertical = 6.dp),
                                horizontalArrangement = Arrangement.spacedBy(10.dp),
                            ) {
                                Box(Modifier.padding(top = 1.dp)) { PickMark(on, 19.dp) }
                                Txt(
                                    l, P.type.body.copy(fontSize = 14.sp, lineHeight = 19.sp, textDecoration = if (on) TextDecoration.LineThrough else TextDecoration.None),
                                    color = if (on) c.foreground.copy(alpha = 0.5f) else c.foreground, modifier = Modifier.weight(1f),
                                )
                            }
                        }
                    }
                }
                "link" -> {
                    val url = e.item.optString("url")
                    val host = hostOf(url)
                    Row(verticalAlignment = Alignment.Top) {
                        Box(Modifier.size(36.dp).clip(RoundedCornerShape(11.dp)).background(c.foreground), contentAlignment = Alignment.Center) {
                            Txt(host.take(1).uppercase(), P.type.headline.copy(fontSize = 15.sp), color = c.background, weight = FontWeight.Bold)
                        }
                        Spacer(Modifier.weight(1f))
                        Box(Modifier.padding(top = 2.dp)) { Icon(Lucide.arrowUpRight, c.foreground.copy(alpha = 0.55f), size = 16.dp, stroke = 2f) }
                    }
                    Txt(e.title ?: host, title(if (wide) 16.5f else 15f), weight = FontWeight.SemiBold, maxLines = 3, modifier = Modifier.padding(top = 10.dp))
                    Txt(host, P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.padding(top = 2.dp))
                    e.text?.let { Txt(it, P.type.body.copy(fontSize = 13.5.sp, lineHeight = 18.5.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 4.dp)) }
                }
                else -> {
                    val start = e.item.optLong("when")
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        // A leaf off a calendar: its month on red, the day under it.
                        Column(
                            Modifier.width(46.dp).softShadow(RoundedCornerShape(12.dp), Shadow(radius = 8.dp, color = Color.Black.copy(alpha = 0.12f), offset = DpOffset(0.dp, 4.dp)))
                                .clip(RoundedCornerShape(12.dp)).background(c.card).border(1.dp, c.foreground.copy(alpha = 0.09f), RoundedCornerShape(12.dp)),
                            horizontalAlignment = Alignment.CenterHorizontally,
                        ) {
                            Box(Modifier.fillMaxWidth().background(Color(0xFFE5484D)).padding(vertical = 2.dp), contentAlignment = Alignment.Center) {
                                Txt(android.icu.text.DateFormat.getInstanceForSkeleton("MMM", Fmt.javaLocale).format(java.util.Date(start)), P.type.caption.copy(fontSize = 10.5.sp, lineHeight = 14.sp), color = Color.White, weight = FontWeight.SemiBold)
                            }
                            Txt(android.icu.text.DateFormat.getInstanceForSkeleton("d", Fmt.javaLocale).format(java.util.Date(start)), P.type.headline.copy(fontSize = 20.sp, lineHeight = 30.sp, letterSpacing = (-0.4).sp), weight = FontWeight.Bold)
                        }
                        Column(Modifier.weight(1f)) {
                            Txt(relative(start, now, days = true).replaceFirstChar { it.uppercase() }, P.type.footnote.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, maxLines = 1)
                            Txt("${android.icu.text.DateFormat.getInstanceForSkeleton("EEE", Fmt.javaLocale).format(java.util.Date(start))} ${Fmt.clock(start)}", P.type.subhead.copy(fontSize = 13.5.sp), weight = FontWeight.Medium, maxLines = 1)
                        }
                    }
                    Txt(e.title.orEmpty(), title(if (wide) 17f else 15.5f), weight = FontWeight.SemiBold, modifier = Modifier.padding(top = 10.dp))
                    e.item.optString("place").ifEmpty { null }?.let { place ->
                        Row(Modifier.padding(top = 4.dp), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            Box(Modifier.padding(top = 2.dp)) { Icon(Lucide.mapPin, c.mutedForeground, size = 13.dp, stroke = 2f) }
                            Txt(place, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = c.mutedForeground)
                        }
                    }
                    e.text?.let { Txt(it, P.type.body.copy(fontSize = 13.5.sp, lineHeight = 18.5.sp), modifier = Modifier.padding(top = 6.dp)) }
                }
            }
            // Who has seen a notice: a few faces and how many, opening the list of them.
            if (seenBy.isNotEmpty()) Row(
                Modifier.padding(top = 10.dp).height(32.dp).semantics { role = Role.Button }.press(scaleTo = 0.98f) { seenSheet(seenBy) },
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Row(horizontalArrangement = Arrangement.spacedBy((-6).dp)) { seenBy.take(4).forEach { Avatar(it.name, it.hue, it.photo, 20.dp) } }
                Txt(t("status.story.seenBy") + " " + Fmt.number(seenBy.size), P.type.footnote.copy(fontSize = 12.5.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, weight = FontWeight.Medium, maxLines = 1)
            }
            // Who added it and when, and what can be done with it.
            Row(Modifier.padding(top = 12.dp).heightIn(min = 24.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                if (author != null) Avatar(author.name, author.hue, author.photo, 18.dp)
                Txt(if (author == null) "" else if (wide) "${firstName(author.name)}, ${relative(e.at, now)}" else firstName(author.name), P.type.caption.copy(fontSize = 12.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.weight(1f))
                Box(
                    Modifier.size(28.dp).clip(CircleShape).semantics { contentDescription = t("common.more") }.press(scaleTo = 0.9f) { onMenu(e, at) },
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.ellipsis, c.foreground.copy(alpha = 0.6f), size = 17.dp, stroke = 2f) }
            }
        }
    }
        if (e.pinned != null) Tape(Modifier.align(Alignment.TopCenter).offset(y = (-9).dp).semantics { contentDescription = t("groups.board.pinned") })
    }
}

/** A section's head (board-view.tsx Shelf): its mark in a small round, its name, and how many when there is more than one. */
@Composable
private fun ShelfHead(icon: app.parley.android.ui.icons.LineIcon, title: String, count: Int) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().padding(start = 2.dp, end = 4.dp, bottom = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        Box(Modifier.size(28.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)), contentAlignment = Alignment.Center) { Icon(icon, c.foreground, size = 15.dp, stroke = 2.1f) }
        Txt(title, P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp, letterSpacing = (-0.2).sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f))
        if (count > 1) Txt(Fmt.number(count), P.type.footnote.copy(fontSize = 13.5.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, weight = FontWeight.Medium)
    }
}

/** Everyone who has seen a notice. */
private fun seenSheet(people: List<uniffi.parley_core.Person>) = app.parley.android.ui.components.Sheets.show(t("status.story.seenBy")) { _ ->
    Column(Modifier.fillMaxWidth().padding(start = 4.dp, end = 4.dp, bottom = 20.dp)) {
        people.forEach { p ->
            Row(Modifier.fillMaxWidth().heightIn(min = 56.dp).padding(horizontal = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Avatar(p.name, p.hue, p.photo, 40.dp)
                Txt(if (p.isMe) t("common.you") else p.name, P.type.body.copy(fontSize = 16.sp), weight = FontWeight.Medium, maxLines = 1)
            }
        }
    }
}

private const val NEW_FOR = 14 * 86_400_000L
private val NEW_LINES = setOf("notices.addedYouTo", "notices.joinedByLinkYou", "notices.created", "notices.createdSecret")

/** lib/new-here.ts: whether this person came into the group in the last two weeks, by the line that says so in the chat. */
internal fun newHere(messages: List<uniffi.parley_core.MessageRow>): Boolean {
    val since = System.currentTimeMillis() - NEW_FOR
    return messages.asReversed().asSequence().takeWhile { it.createdAt > since }.any { it.kind == "system" && metaOf(it.metaJson).optJSONObject("notice")?.optString("key") in NEW_LINES }
}

/**
 * For someone new to a group (start-here.tsx): the one thing on its board its admins say to start with, over the chat until they
 * open it or put it away.
 */
@Composable
internal fun StartHere(chatId: String, modifier: Modifier = Modifier) {
    val c = P.colors
    val prefs = remember { ParleyApp.instance.getSharedPreferences("parley", android.content.Context.MODE_PRIVATE) }
    var gone by remember(chatId) { mutableStateOf(prefs.getString("start-here:$chatId", null)) }
    LaunchedEffect(chatId) { while (true) { BoardStore.refresh(chatId); app.parley.android.data.rest(20_000) } }
    val board = (BoardStore.live[chatId] as? BoardLive.Ready)?.board
    val me = ParleyApp.instance.repo.me.value?.id.orEmpty()
    val first = board?.entries?.firstOrNull { it.id == board.start }?.takeIf { it.by != me && it.id != gone && me !in it.seen }
    val kept = remember { arrayOf<BoardEntry?>(null) }
    if (first != null) kept[0] = first
    fun done(e: BoardEntry) { gone = e.id; prefs.edit().putString("start-here:$chatId", e.id).apply() }
    androidx.compose.animation.AnimatedVisibility(first != null, modifier, enter = fadeIn() + androidx.compose.animation.slideInVertically { -it / 3 }, exit = fadeOut() + androidx.compose.animation.slideOutVertically { -it / 3 }) {
        val e = kept[0] ?: return@AnimatedVisibility
        Row(Modifier.padding(horizontal = 12.dp).fillMaxWidth().heightIn(min = 54.dp).liquidGlass(c, RoundedCornerShape(20.dp), face = if (c.dark) 0.6f else 0.7f), verticalAlignment = Alignment.CenterVertically) {
            Row(Modifier.weight(1f).press(scaleTo = 0.985f) { done(e); BoardOverlay.show(chatId) }.padding(start = 14.dp, top = 8.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Icon(Lucide.compass, c.foreground, size = 21.dp, stroke = 1.8f)
                Column(Modifier.weight(1f)) {
                    Txt(t("groups.board.startHere"), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 18.sp), weight = FontWeight.SemiBold, maxLines = 1)
                    Txt(e.title ?: e.text ?: e.lines.firstOrNull() ?: e.item.optString("url"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = c.mutedForeground, maxLines = 1)
                }
            }
            Box(Modifier.size(44.dp).semantics { contentDescription = t("common.close"); role = Role.Button }.press(scaleTo = 0.88f) { done(e) }, contentAlignment = Alignment.Center) { Icon(Lucide.x, c.mutedForeground, size = 18.dp, stroke = 2f) }
        }
    }
}

// ----- Adding and changing -----

/** The drawer that adds a thing, or changes one (board-compose.tsx BoardCompose). */
internal fun composeSheet(chatId: String, firstKind: String, entry: BoardEntry?) {
    val was = entry?.item
    Sheets.show(SheetSpec(if (entry != null) t("groups.board.edit") else t("groups.board.add")) { close ->
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val scope = rememberCoroutineScope()
        var kind by remember { mutableStateOf(entry?.kind ?: firstKind) }
        var title by remember { mutableStateOf(was?.optString("title").orEmpty()) }
        var text by remember { mutableStateOf(was?.optString("text").orEmpty()) }
        var url by remember { mutableStateOf(was?.optString("url").orEmpty()) }
        var place by remember { mutableStateOf(was?.optString("place").orEmpty()) }
        var lines by remember { mutableStateOf((entry?.lines ?: emptyList()) + "") }
        val opened = remember { System.currentTimeMillis() }
        var whenAt by remember { mutableStateOf(was?.optLong("when")?.takeIf { it > 0 } ?: nextHour(opened)) }
        var tone by remember { mutableStateOf(was?.optInt("tone") ?: if (firstKind == "note") 1 else 0) }
        var busy by remember { mutableStateOf(false) }
        val cleanUrl = cleanUrlOf(url)
        val draft: JSONObject? = when (kind) {
            "note" -> if (title.isBlank() && text.isBlank()) null else JSONObject().put("title", title.trim().take(80)).put("text", text.trim().take(1000))
            "list" -> lines.map { it.trim().take(LINE_CHARS) }.filter { it.isNotEmpty() }.take(LIST_MAX).takeIf { it.isNotEmpty() }?.let { JSONObject().put("title", title.trim().take(80)).put("lines", JSONArray(it)) }
            "link" -> cleanUrl?.let { JSONObject().put("url", it).put("title", title.trim().take(80)).put("text", text.trim().take(1000)) }
            else -> if (title.isBlank()) null else JSONObject().put("title", title.trim().take(80)).put("when", whenAt).put("place", place.trim().take(120)).apply {
                if (was?.optLong("when") == whenAt && was.has("end")) put("end", was.optLong("end"))
            }
        }?.apply {
            put("v", 1).put("kind", kind).put("tone", tone)
            listOf("title", "text", "place").forEach { k -> if (optString(k).isEmpty()) remove(k) }
        }
        val badUrl = kind == "link" && url.isNotBlank() && cleanUrl == null
        Column(Modifier.padding(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            if (entry == null) Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                KINDS.forEach { k ->
                    val on = k == kind
                    Column(
                        Modifier.weight(1f).height(64.dp).then(if (on) Modifier.metal(c, RoundedCornerShape(18.dp)) else Modifier.glass(c, RoundedCornerShape(18.dp)))
                            .semantics { role = Role.RadioButton; stateDescription = if (on) t("chats.group.selected") else "" }.press(scaleTo = 0.95f) { kind = k },
                        horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(4.dp, Alignment.CenterVertically),
                    ) {
                        Icon(KIND_ICONS[k] ?: Lucide.stickyNote, if (on) c.metalText else c.mutedForeground, size = 19.dp, stroke = if (on) 2.2f else 1.9f)
                        Txt(t("groups.board.kind.$k"), P.type.footnote.copy(fontSize = 12.5.sp), color = if (on) c.metalText else c.mutedForeground, weight = FontWeight.SemiBold, maxLines = 1)
                    }
                }
            }
            Column(Modifier.animateContentSize(spring(dampingRatio = 0.9f, stiffness = 420f)), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                when (kind) {
                    "note" -> {
                        FloatField(title, { title = it.take(80) }, t("groups.board.field.title"), capitalize = true)
                        FloatField(text, { text = it.take(1000) }, t("groups.board.field.text"), height = 112.dp, lines = 4, capitalize = true)
                    }
                    "list" -> {
                        FloatField(title, { title = it.take(80) }, t("groups.board.field.listTitle"), capitalize = true)
                        Column(Modifier.fillMaxWidth().fieldGlass(c, many = true).padding(horizontal = 10.dp, vertical = 6.dp)) {
                            lines.forEachIndexed { i, l ->
                                Row(Modifier.fillMaxWidth().height(44.dp).padding(start = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                    Box(Modifier.size(17.dp).border(1.5.dp, c.foreground.copy(alpha = 0.3f), CircleShape))
                                    Box(Modifier.weight(1f)) {
                                        if (l.isEmpty() && i == lines.lastIndex) Txt(t("groups.board.field.line"), P.type.body.copy(fontSize = 15.5.sp), color = c.mutedForeground)
                                        androidx.compose.foundation.text.BasicTextField(
                                            value = l,
                                            onValueChange = { v ->
                                                val next = lines.toMutableList().also { it[i] = v.take(LINE_CHARS) }
                                                if (i == next.lastIndex && v.isNotBlank() && next.size < LIST_MAX) next += ""
                                                lines = next
                                            },
                                            singleLine = true,
                                            textStyle = P.type.body.copy(fontSize = 15.5.sp, color = c.foreground),
                                            cursorBrush = androidx.compose.ui.graphics.SolidColor(c.foreground),
                                            keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(capitalization = androidx.compose.ui.text.input.KeyboardCapitalization.Sentences, imeAction = androidx.compose.ui.text.input.ImeAction.Next),
                                            modifier = Modifier.fillMaxWidth(),
                                        )
                                    }
                                    if (l.isNotEmpty()) Box(
                                        Modifier.size(32.dp).clip(CircleShape).semantics { contentDescription = t("groups.board.remove") }.press(scaleTo = 0.9f) { lines = if (lines.size > 1) lines.filterIndexed { j, _ -> j != i } else listOf("") },
                                        contentAlignment = Alignment.Center,
                                    ) { Icon(Lucide.x, c.mutedForeground, size = 15.dp, stroke = 2.2f) }
                                }
                            }
                        }
                    }
                    "link" -> {
                        FloatField(url, { url = it.take(600) }, t("groups.board.field.url"), keyboard = androidx.compose.ui.text.input.KeyboardType.Uri)
                        if (badUrl) Txt(t("groups.board.badUrl"), P.type.subhead.copy(fontSize = 13.sp), color = c.danger, modifier = Modifier.padding(horizontal = 8.dp))
                        FloatField(title, { title = it.take(80) }, t("groups.board.field.linkTitle"), capitalize = true)
                        FloatField(text, { text = it.take(1000) }, t("groups.board.field.about"), grows = true, capitalize = true)
                    }
                    else -> {
                        FloatField(title, { title = it.take(80) }, t("groups.board.field.whatsOn"), capitalize = true)
                        app.parley.android.ui.updates.DateTimeCard(whenAt, minOf(whenAt, opened - 86_400_000L), opened + 2L * 365 * 86_400_000L) { whenAt = it }
                        FloatField(place, { place = it.take(120) }, t("groups.board.field.place"), capitalize = true)
                    }
                }
            }
            // Its colour: the six papers.
            Row(Modifier.fillMaxWidth().padding(vertical = 2.dp), horizontalArrangement = Arrangement.spacedBy(12.dp, Alignment.CenterHorizontally)) {
                for (i in 0 until 6) {
                    val on = tone == i
                    val ring by androidx.compose.animation.core.animateFloatAsState(if (on) 1f else 0f, spring(dampingRatio = 0.7f, stiffness = 500f), label = "tone")
                    Box(
                        Modifier.size(32.dp).graphicsLayer { scaleX = 1f + 0.1f * ring; scaleY = 1f + 0.1f * ring }
                            .then(if (on) Modifier.border(2.dp, c.foreground, CircleShape).padding(3.dp) else Modifier)
                            .clip(CircleShape).background(toneOf(i)).border(1.dp, c.foreground.copy(alpha = 0.16f), CircleShape)
                            .semantics { role = Role.RadioButton; contentDescription = "${t("groups.board.tone")} ${Fmt.number(i + 1)}" }
                            .press(scaleTo = 0.9f) { tone = i },
                    )
                }
            }
            Button(if (entry != null) t("common.save") else t("groups.board.add"), Modifier.fillMaxWidth().height(48.dp), enabled = draft != null, busy = busy) {
                val item = draft ?: return@Button
                busy = true
                scope.launch {
                    val res = if (entry != null) {
                        BoardStore.change(chatId, { j -> mapItem(j, entry.id) { it.put("item", item) } }) { b -> repo.engine.boardChange(chatId, b.key, entry.id, item.toString(), "", -1) }
                    } else {
                        val b = BoardStore.ensure(chatId)
                        if (b == null) JSONObject().put("code", "failed")
                        else {
                            val me = repo.me.value?.id.orEmpty()
                            val temp = JSONObject().put("id", "new-${System.currentTimeMillis()}").put("by", me).put("at", System.currentTimeMillis()).put("pinned", JSONObject.NULL).put("item", item).put("state", JSONObject().put("done", JSONArray()))
                            BoardStore.change(chatId, { j -> itemsOf(j).put(temp) }) { bb -> repo.engine.boardAdd(chatId, bb.key, item.toString()) }
                        }
                    }
                    busy = false
                    if (res.optBoolean("ok")) close() else Toasts.show(if (res.optString("code") == "full") t("groups.board.full") else t("groups.board.failed"))
                }
            }
        }
    })
}

private fun nextHour(now: Long): Long {
    val d = java.util.Calendar.getInstance().apply { timeInMillis = now + 3_600_000L; set(java.util.Calendar.MINUTE, 0); set(java.util.Calendar.SECOND, 0); set(java.util.Calendar.MILLISECOND, 0) }
    val h = d.get(java.util.Calendar.HOUR_OF_DAY)
    if (h >= 22 || h < 7) {
        if (h >= 22) d.add(java.util.Calendar.DAY_OF_YEAR, 1)
        d.set(java.util.Calendar.HOUR_OF_DAY, 18)
    }
    return d.timeInMillis
}

/** lib/boards.ts cleanUrl: http or https only, with "https://" put in front of a bare address. */
private fun cleanUrlOf(value: String): String? {
    val raw = value.trim().replace(Regex("\\s+"), " ")
    if (raw.isEmpty() || raw.contains(' ')) return null
    val withScheme = if (Regex("^[a-zA-Z][a-zA-Z0-9+.-]*:").containsMatchIn(raw)) raw else "https://$raw"
    val uri = runCatching { java.net.URI(withScheme) }.getOrNull() ?: return null
    if (uri.scheme?.lowercase() !in listOf("http", "https")) return null
    val host = uri.host ?: return null
    if (!host.contains('.')) return null
    return uri.toString()
}

// ----- The board's settings -----

/** The board's settings (board-compose.tsx BoardSettings): its cover, and for its admins the link that shows it to anyone. */
internal fun settingsSheet(chatId: String, name: String, about: String) {
    Sheets.show(t("groups.board.settings")) { _ ->
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val context = LocalContext.current
        val scope = rememberCoroutineScope()
        val rights = remember { rightsIn(chatId) }
        val board = (BoardStore.live[chatId] as? BoardLive.Ready)?.board
        val cover = board?.cover ?: defaultCover(chatId)
        var busy by remember { mutableStateOf(false) }
        val hue = remember { repo.chat(chatId)?.hue }
        fun meta(cover: Int = board?.cover ?: defaultCover(chatId), join: String? = board?.meta?.optString("join")) = metaOf(name, about, cover, join.orEmpty(), hue).toString()
        fun run(metaJson: String, open: Int, reset: Boolean, then: (() -> Unit)? = null) {
            busy = true
            scope.launch {
                if (BoardStore.ensure(chatId) == null) { busy = false; Toasts.show(t("groups.board.failed")); return@launch }
                val res = BoardStore.change(chatId, { j ->
                    if (metaJson.isNotEmpty()) j.put("meta", JSONObject(metaJson))
                    if (open >= 0) j.put("open", open == 1)
                }) { b -> repo.engine.boardFace(chatId, b.key, metaJson, open, reset) }
                busy = false
                if (res.optBoolean("ok")) then?.invoke() else Toasts.show(t("groups.board.failed"))
            }
        }
        Column(Modifier.padding(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            if (rights.dress) Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Box(Modifier.fillMaxWidth().height(112.dp).clip(RoundedCornerShape(22.dp)).planCover(cover).padding(14.dp), contentAlignment = Alignment.BottomStart) {
                    Txt(name, P.type.largeTitle.copy(fontSize = 21.sp, lineHeight = 23.sp, letterSpacing = (-0.42).sp), color = Color.White, weight = FontWeight.Bold, maxLines = 2)
                }
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp, Alignment.CenterHorizontally)) {
                    for (i in 0 until 6) {
                        val on = cover == i
                        Box(
                            Modifier.size(36.dp).then(if (on) Modifier.border(2.dp, c.foreground, CircleShape).padding(3.dp) else Modifier).clip(CircleShape).planCover(i, small = true)
                                .semantics { role = Role.RadioButton; contentDescription = "${t("groups.board.cover")} ${Fmt.number(i + 1)}" }
                                .press(scaleTo = 0.92f) { if (!on) run(meta(cover = i), -1, false) },
                        )
                    }
                }
            }
            if (rights.admin) Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) {
                Row(
                    Modifier.fillMaxWidth().semantics { role = Role.Switch }.press(scaleTo = 0.99f, enabled = !busy) { if (board?.open == true) run("", 0, false) else run(meta(), 1, false) }.padding(horizontal = 16.dp, vertical = 14.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                ) {
                    Box(Modifier.size(36.dp).clip(RoundedCornerShape(12.dp)).background(c.foreground.copy(alpha = 0.06f)), contentAlignment = Alignment.Center) { Icon(Lucide.globe, c.foreground, size = 18.dp, stroke = 1.9f) }
                    Column(Modifier.weight(1f)) {
                        Txt(t("groups.board.linkTitle"), P.type.headline.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold)
                        Txt(t("groups.board.linkSwitch"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = c.mutedForeground)
                    }
                    Toggle(board?.open == true)
                }
                app.parley.android.ui.components.Folds(board?.open == true) {
                    val link = board?.link.orEmpty()
                    Column(Modifier.padding(start = 12.dp, end = 12.dp, bottom = 14.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Row(Modifier.fillMaxWidth().height(44.dp).fieldGlass(c, lit = false).padding(start = 16.dp, end = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            Icon(Lucide.link2, c.mutedForeground, size = 15.dp)
                            Txt(link.substringAfter("//").substringBefore('/'), P.type.subhead.copy(fontSize = 15.sp), maxLines = 1, modifier = Modifier.weight(1f))
                            app.parley.android.ui.components.CopyKey { app.parley.android.ui.components.copyWords(context, link) }
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Button(t("common.share"), Modifier.weight(1f), kind = ButtonKind.Glass, icon = Lucide.share2) {
                                val send = android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra(android.content.Intent.EXTRA_TEXT, link)
                                runCatching { context.startActivity(android.content.Intent.createChooser(send, t("groups.board.shareTitle", "name" to name)).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
                            }
                            Button(t("groups.board.newLink"), Modifier.weight(1f), kind = ButtonKind.Glass, icon = Lucide.rotateCw) {
                                Confirm.show(t("groups.board.newLink"), t("groups.board.newLinkBody"), t("groups.board.newLink")) { run("", -1, true) { Toasts.show(t("groups.board.newLinkDone")) } }
                            }
                        }
                        if (rights.invite) Row(
                            Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp), shadow = false).semantics { role = Role.Switch }
                                .press(scaleTo = 0.99f, enabled = !busy) {
                                    val joined = board?.meta?.optString("join").orEmpty().isNotEmpty()
                                    if (joined) run(meta(join = ""), -1, false)
                                    else scope.launch {
                                        val url = runCatching { repo.engine.inviteLink(chatId, false) }.getOrNull()
                                        if (url == null) Toasts.show(t("groups.board.failed")) else run(meta(join = url), -1, false)
                                    }
                                }.padding(start = 12.dp, end = 10.dp, top = 10.dp, bottom = 10.dp),
                            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                        ) {
                            Icon(Lucide.userPlus, c.mutedForeground, size = 17.dp, stroke = 1.9f)
                            Txt(t("groups.board.joinSwitch"), P.type.subhead.copy(fontSize = 14.sp), modifier = Modifier.weight(1f))
                            Toggle(board?.meta?.optString("join").orEmpty().isNotEmpty())
                        }
                        Txt(t("groups.board.linkNote"), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
                    }
                }
            }
        }
    }
}

