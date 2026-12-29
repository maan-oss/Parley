package app.parley.android.ui.thread

import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.layout.ime
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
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
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.rememberLazyGridState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.waitForUpOrCancellation
import androidx.compose.ui.layout.layout
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.onClick
import androidx.compose.runtime.Composable
import app.parley.android.ui.components.glassSource
import app.parley.android.ui.components.liquidGlass
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.layout.onPlaced
import androidx.compose.ui.layout.positionInParent
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

/** lib/emoji.ts: an emoji, the words it is found by, and whether it takes a skin tone. */
class EmojiEntry(val char: String, val words: String, val tone: Boolean)

object EmojiSet {
    val categories = listOf("smileys", "gestures", "hearts", "nature", "food", "travel", "activities", "objects")
    /**
     * The emoji, by category. Only those this phone's emoji font can draw: an emoji newer than the phone's font showed as an
     * empty box or a bar (a 2025 emoji on a 2023 phone), so it isn't offered.
     */
    val all: Map<String, List<EmojiEntry>> by lazy {
        val paint = android.graphics.Paint()
        EMOJI_RAW.associate { (k, list) ->
            k to list.mapNotNull { line ->
                val tone = line.startsWith("~")
                val body = if (tone) line.substring(1) else line
                val sp = body.indexOf(' ')
                val char = body.substring(0, sp)
                if (!drawable(paint, char)) null else EmojiEntry(char, body.substring(sp + 1), tone)
            }
        }
    }

    /** Whether the phone's font draws this emoji as one picture (hasGlyph says no for a box or a sequence it splits up). */
    private fun drawable(paint: android.graphics.Paint, e: String): Boolean = try { paint.hasGlyph(e) } catch (t: Throwable) { true }

    /** Warms the list off the main thread, so the panel's first opening doesn't wait on the font checks. */
    fun warm() { Thread { all.size }.apply { isDaemon = true; priority = Thread.MIN_PRIORITY }.start() }

    /** The five skin tone modifiers (Fitzpatrick 1-2 to 6); 0 is the default yellow. */
    private val tones = listOf("", "🏻", "🏼", "🏽", "🏾", "🏿")

    /** The modifier goes straight after the first character, replacing its variation selector (✌️ → ✌🏽). */
    fun withTone(e: EmojiEntry, tone: Int): String {
        if (!e.tone || tone == 0) return e.char
        val first = String(Character.toChars(e.char.codePointAt(0)))
        val rest = e.char.substring(first.length).removePrefix("️")
        return first + tones[tone] + rest
    }

    /** Emoji whose words start with what was typed, best matches first (at most 64). */
    fun search(query: String): List<EmojiEntry> {
        val q = query.trim().lowercase()
        if (q.isEmpty()) return emptyList()
        val seen = HashSet<String>()
        val out = ArrayList<Pair<EmojiEntry, Int>>()
        for (c in categories) for (e in all[c].orEmpty()) {
            if (e.char in seen) continue
            val words = e.words.split(' ')
            val score = when {
                words[0].startsWith(q) -> 0
                words.any { it.startsWith(q) } -> 1
                e.words.contains(q) -> 2
                else -> -1
            }
            if (score < 0) continue
            seen += e.char
            out += e to score
        }
        return out.sortedBy { it.second }.map { it.first }.take(64)
    }

    private val prefs get() = ParleyApp.instance.getSharedPreferences("emoji", android.content.Context.MODE_PRIVATE)
    fun recent(): List<String> = prefs.getString("recent", "")!!.split('\n').filter { it.isNotEmpty() }
    fun remember(e: String) = prefs.edit().putString("recent", (listOf(e) + recent().filter { it != e }).take(24).joinToString("\n")).apply()
    var tone: Int
        get() = prefs.getInt("tone", 0).coerceIn(0, 5)
        set(v) = prefs.edit().putInt("tone", v).apply()
    var tab: String
        get() = prefs.getString("tab", "emoji")!!
        set(v) = prefs.edit().putString("tab", v).apply()
}

internal val CATEGORY_ICONS = mapOf(
    "recent" to Lucide.clock3, "smileys" to Lucide.smile, "gestures" to Lucide.hand, "hearts" to Lucide.heart, "nature" to Lucide.leaf,
    "food" to Lucide.pizza, "travel" to Lucide.plane, "activities" to Lucide.trophy, "objects" to Lucide.lightbulb,
)

/**
 * emoji-panel.tsx EmojiPanel: Emoji, GIFs and Stickers as pages side by side that slide like pages (quick, with no give), the old
 * one out as the new one comes in, a metal pill under the tab showing. The tabs stay where they are; only what is under them
 * moves. Each page is built the first time it is opened and kept, so going back to it is at once (the stickers are built a
 * moment after the panel opens). The panel keeps its tab between openings. `height`: its own height, else what holds it.
 */
@Composable
fun EmojiPanel(
    onPick: (String) -> Unit,
    modifier: Modifier = Modifier,
    onSticker: ((StickerPick) -> Unit)? = null,
    onCreateSticker: (() -> Unit)? = null,
    onGif: ((GifSend) -> Unit)? = null,
    onMakeGif: (() -> Unit)? = null,
    onBrowse: (() -> Unit)? = null,
    /** Takes out what stands before the caret, where the panel writes into a box: the key at the panel's foot. */
    onDelete: (() -> Unit)? = null,
    height: androidx.compose.ui.unit.Dp? = null,
    live: Boolean = true,
) {
    val c = P.colors
    val tabs = buildList { add("emoji"); if (onGif != null) add("gif"); if (onSticker != null) add("stickers") }
    var tab by remember { mutableStateOf(EmojiSet.tab.takeIf { it in tabs } ?: "emoji") }
    val index = tabs.indexOf(tab).coerceAtLeast(0)
    val slide = remember { Animatable(index.toFloat()) }
    // The tabs opened so far (each stays built once opened), and the ones to draw: the one showing, and while sliding the one leaving.
    var opened by remember { mutableStateOf(setOf(tab)) }
    var leaving by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(index) {
        slide.animateTo(index.toFloat(), Motion.springOf(0.36f))
        leaving = null
    }
    // Built ahead, out of sight (the composer's dock), it fetches nothing: the GIFs and the stickers wait for its first real opening.
    var seen by remember { mutableStateOf(live) }
    if (live && !seen) seen = true
    // Stickers are built a moment after the panel opens, so the first slide over to them doesn't wait on building them.
    if (onSticker != null) LaunchedEffect(seen) { if (seen) { kotlinx.coroutines.delay(700); opened = opened + "stickers" } }
    // Emoji, GIFs and stickers are on a piece of glass floating over the panel's foot, as on the website and in Telegram; what is
    // in the panel runs on under it.
    val source = app.parley.android.ui.components.rememberGlassSource(c.surface)
    Box(modifier) {
        BoxWithConstraints(Modifier.fillMaxWidth().then(if (height != null) Modifier.height(height) else Modifier.fillMaxSize()).glassSource(source).clipToBounds()) {
            val w = maxWidth
            for ((i, k) in tabs.withIndex()) {
                if (k !in opened) continue
                val showing = k == tab || k == leaving
                // The GIF page is drawn only while it shows (its tiles play); the others stay built, out of sight.
                if (k == "gif" && (!showing || !live)) continue
                if (k == "stickers" && !seen) continue
                Box(
                    Modifier.width(w).fillMaxSize().graphicsLayer {
                        translationX = (i - slide.value) * w.toPx()
                        alpha = if (showing) 1f else 0f
                    },
                ) {
                    when (k) {
                        "emoji" -> EmojiGrid(onPick, onBrowse)
                        "gif" -> if (onGif != null) GifPage(onGif, { onMakeGif?.invoke() })
                        "stickers" -> if (onSticker != null) StickerPage(onSticker, onCreateSticker, onBrowse, playing = k == tab && live)
                    }
                }
            }
        }
        // In the dock what is in it ends above the system bar: it goes out softly there, never cut in a line.
        if (height == null) Box(
            Modifier.align(Alignment.BottomCenter).fillMaxWidth().height(40.dp).background(
                androidx.compose.ui.graphics.Brush.verticalGradient(0f to c.surface.copy(alpha = 0f), 0.35f to c.surface.copy(alpha = 0.3f), 0.7f to c.surface.copy(alpha = 0.8f), 1f to c.surface),
            ),
        )
        // The tabs and the delete key stand side by side at the foot, never one over the other; the key only while there is something to
        // delete. With the phone's keys up for a search here they stay down, out of the way.
        val typing = DockSearch.focused
        val away by androidx.compose.animation.core.animateFloatAsState(if (typing) 1f else 0f, androidx.compose.animation.core.tween(160), label = "foot")
        val erasing = onDelete != null && tab == "emoji"
        val room by androidx.compose.animation.core.animateDpAsState(if (erasing) 52.dp else 0.dp, Motion.springOf(0.3f), label = "eraser")
        if (away < 1f) app.parley.android.ui.components.GlassOver(source) {
            BoxWithConstraints(
                Modifier.align(Alignment.BottomCenter).fillMaxWidth().padding(start = 12.dp, end = 12.dp, bottom = 10.dp)
                    .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = 1f - away; translationY = away * 40.dp.toPx() },
                contentAlignment = Alignment.Center,
            ) {
                val wide = minOf((92 * tabs.size).dp, maxWidth - room)
                Box(Modifier.width(wide + room).height(44.dp)) {
                    // The app's own bar of tabs: tapped, or its lens held and slid from one to another.
                    if (tabs.size > 1) app.parley.android.ui.components.Segmented(
                        tabs.map { k -> k to when (k) { "emoji" -> t("thread.emoji.tab"); "gif" -> t("thread.emoji.gifs"); else -> t("thread.emoji.stickers") } },
                        tab, Modifier.align(Alignment.CenterStart).width(wide), tall = 44.dp,
                    ) { k ->
                        if (k != tab) {
                            leaving = tab
                            tab = k
                            EmojiSet.tab = k
                            opened = opened + k
                        }
                    }
                    val last = remember { arrayOf<() -> Unit>({}) }
                    if (onDelete != null) last[0] = onDelete
                    DeleteKey(erasing, Modifier.align(Alignment.CenterEnd)) { last[0]() }
                }
            }
        }
    }
}

/**
 * The delete key at the end of the panel's foot, level with the pill: a press takes one out; held it keeps on, faster after a
 * moment, as a keyboard's does.
 */
@Composable
private fun DeleteKey(shown: Boolean, modifier: Modifier, onDelete: () -> Unit) {
    val c = P.colors
    val feel = androidx.compose.ui.platform.LocalHapticFeedback.current
    val run by androidx.compose.runtime.rememberUpdatedState(onDelete)
    var down by remember { mutableStateOf(false) }
    val a by androidx.compose.animation.core.animateFloatAsState(if (shown) 1f else 0f, androidx.compose.animation.core.tween(150), label = "delete")
    val k by androidx.compose.animation.core.animateFloatAsState(if (down) 0.92f else 1f, androidx.compose.animation.core.spring(stiffness = 700f), label = "deletePress")
    LaunchedEffect(down) {
        if (!down) return@LaunchedEffect
        var n = 0
        while (true) {
            feel.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.TextHandleMove)
            run(); n++
            kotlinx.coroutines.delay(if (n == 1) 420L else if (n < 12) 95L else 55L)
        }
    }
    if (a > 0f) Box(
        modifier.size(44.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = a; val s = (0.75f + 0.25f * a) * k; scaleX = s; scaleY = s }.liquidGlass(c, CircleShape)
            .semantics { contentDescription = t("common.delete"); role = androidx.compose.ui.semantics.Role.Button; this.onClick { run(); true } }
            .pointerInput(shown) { if (shown) awaitEachGesture { awaitFirstDown().consume(); down = true; try { waitForUpOrCancellation() } finally { down = false } } },
        contentAlignment = Alignment.Center,
    ) { Icon(Lucide.delete, c.foreground, Modifier.graphicsLayer { translationX = -1.dp.toPx() }, size = 21.dp, stroke = 2f) }
}

/** Scrolled down by hand through a panel, what holds it gives it more room (the dock grows). */
@Composable
internal fun Modifier.browses(onBrowse: (() -> Unit)?): Modifier {
    val told by androidx.compose.runtime.rememberUpdatedState(onBrowse)
    val density = androidx.compose.ui.platform.LocalDensity.current.density
    val link = remember {
        object : androidx.compose.ui.input.nestedscroll.NestedScrollConnection {
            var gone = 0f
            override fun onPostScroll(consumed: androidx.compose.ui.geometry.Offset, available: androidx.compose.ui.geometry.Offset, source: androidx.compose.ui.input.nestedscroll.NestedScrollSource): androidx.compose.ui.geometry.Offset {
                gone = if (consumed.y < 0) gone - consumed.y else 0f
                if (gone > 28 * density) told?.invoke()
                return androidx.compose.ui.geometry.Offset.Zero
            }
        }
    }
    return this.nestedScroll(link)
}

/** The section the list is in, its name standing under the bar, on the bar's own glass, while the section goes by under it. */

@Composable
internal fun SectionHeading(name: String?, start: androidx.compose.ui.unit.Dp = 12.dp) {
    val c = P.colors
    val a by androidx.compose.animation.core.animateFloatAsState(if (name != null) 1f else 0f, androidx.compose.animation.core.tween(120), label = "heading")
    var last by remember { mutableStateOf("") }
    if (name != null) last = name
    if (a > 0f) Box(Modifier.fillMaxWidth().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = a }.layout { m, cons -> val p = m.measure(cons); layout(p.width, 0) { p.place(0, 2.dp.roundToPx()) } }.padding(start = start)) {
        Txt(last, P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 14.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, maxLines = 1)
    }
}

/**
 * emoji-panel.tsx EmojiGrid: search and skin tone, the categories' bar, then every section, eight to a row. Scrolled down by
 * hand, the search tucks away (and the dock grows, onBrowse); up, it comes back.
 */
@Composable
private fun EmojiGrid(onPick: (String) -> Unit, onBrowse: (() -> Unit)?) {
    val c = P.colors
    var q by remember { mutableStateOf("") }
    var recent by remember { mutableStateOf(EmojiSet.recent()) }
    var tone by remember { mutableStateOf(EmojiSet.tone) }
    var toneOpen by remember { mutableStateOf(false) }
    val sections = remember(recent.isNotEmpty()) { (if (recent.isNotEmpty()) listOf("recent") else emptyList()) + EmojiSet.categories }
    val results = remember(q) { if (q.isBlank()) null else EmojiSet.search(q) }
    val grid = rememberLazyGridState()
    val scope = rememberCoroutineScope()
    // Where each section's title sits in the grid, for the bar's jumps and its highlight.
    val starts = remember(sections, recent) {
        var at = 0
        sections.associateWith { s -> val here = at; at += 1 + (if (s == "recent") recent.size else EmojiSet.all[s]!!.size); here }
    }
    // The highlight stays on the one picked until the jump has landed.
    var jumping by remember { mutableStateOf<String?>(null) }
    val scrolled by remember(starts) { derivedStateOf { starts.entries.lastOrNull { it.value <= (grid.under()?.index ?: 0) - 1 }?.key ?: sections.first() } }
    val active = jumping ?: scrolled
    val pick = { e: String ->
        onPick(e)
        EmojiSet.remember(e)
        recent = EmojiSet.recent()
    }
    // The search only holds still while it is being typed in (the keys up): once they go down, a scroll tucks it away and
    // brings it back as before, words in it or not, and the field lets go so the dock settles back to its own height.
    val imeUp = app.parley.android.ui.components.keysAreUp()
    val panelFocus = androidx.compose.ui.platform.LocalFocusManager.current
    androidx.compose.runtime.LaunchedEffect(imeUp) { if (!imeUp && DockSearch.focused) { kotlinx.coroutines.delay(120); panelFocus.clearFocus() } }
    val foot = 64.dp
    val searchRow: @Composable () -> Unit = {
      Column {
        Row(Modifier.fillMaxWidth().padding(start = 2.dp, end = 2.dp, top = 8.dp, bottom = 4.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            val squeeze = LocalSearchSqueeze.current
            PanelSearch(q, { q = it }, t("thread.emoji.search"), Modifier.weight(1f).padding(end = 46.dp * squeeze()))
            if (squeeze() < 0.99f) Box(
                Modifier.size(36.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; val k = 1f - squeeze(); alpha = k; scaleX = 0.5f + 0.5f * k; scaleY = 0.5f + 0.5f * k }.clip(CircleShape).background(if (toneOpen) c.foreground.copy(alpha = 0.1f) else Color.Transparent)
                    .semantics { contentDescription = t("thread.emoji.skinTone") }.press { toneOpen = !toneOpen },
                contentAlignment = Alignment.Center,
            ) { BasicText(EmojiSet.withTone(EmojiEntry("👋", "", true), tone), style = P.type.body.copy(fontSize = 19.sp, lineHeight = 22.sp)) }
        }
        app.parley.android.ui.components.Folds(toneOpen) {
            Row(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = 8.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                for (n in 0..5) {
                    val on = tone == n
                    Box(
                        Modifier.size(40.dp).clip(CircleShape).background(if (on) c.foreground.copy(alpha = 0.1f) else Color.Transparent)
                            .then(if (on) Modifier.border(1.dp, c.foreground.copy(alpha = 0.2f), CircleShape) else Modifier)
                            .semantics { contentDescription = t("thread.emoji.tone$n"); role = androidx.compose.ui.semantics.Role.RadioButton; selected = on }
                            .press(scaleTo = 0.92f) { tone = n; EmojiSet.tone = n; toneOpen = false },
                        contentAlignment = Alignment.Center,
                    ) { BasicText(EmojiSet.withTone(EmojiEntry("👋", "", true), n), style = P.type.body.copy(fontSize = 22.sp, lineHeight = 26.sp)) }
                }
            }
        }
      }
    }
    // The section going by under the bar, its name kept there once its own has gone up past it.
    val stuck = remember(starts) { derivedStateOf {
        val first = grid.under()
        val at = (first?.index ?: 0) - 1
        if (at < 0) null else starts.entries.lastOrNull { it.value <= at }?.let { s -> if (s.value == at && (first?.offset?.y ?: 0) > -4) null else s.key }
    } }
    // Straight there: a smooth scroll through a long grid of emoji reads as lag, and the lens still glides.
    val jump: (String) -> Unit = { s -> jumping = s; scope.launch { grid.scrollToItem((starts[s] ?: 0) + 1); kotlinx.coroutines.delay(80); jumping = null } }
    val bar: @Composable () -> Unit = {
      Column {
        if (results == null) {
            // The categories: the app's own bar of tabs, tapped, or its lens held and slid along them.
            app.parley.android.ui.components.LensBar(
                sections.size, sections.indexOf(active).coerceAtLeast(0), true, Modifier.fillMaxWidth().padding(start = 8.dp, end = 8.dp, top = 8.dp, bottom = 4.dp).height(38.dp), 3.dp,
                Modifier.liquidGlass(c, CircleShape), { n -> sections.getOrNull(n)?.let(jump) },
            ) { on ->
                Row(Modifier.fillMaxSize().padding(horizontal = 3.dp), verticalAlignment = Alignment.CenterVertically) {
                    for (s in sections) Box(
                        Modifier.weight(1f).fillMaxHeight()
                            .then(if (on) Modifier.clearAndSetSemantics { } else Modifier.semantics { contentDescription = t("thread.emoji.$s"); role = androidx.compose.ui.semantics.Role.Tab; selected = s == active; onClick { jump(s); true } }),
                        contentAlignment = Alignment.Center,
                    ) { Icon(CATEGORY_ICONS[s]!!, if (on) c.foreground else c.mutedForeground, size = 18.dp, stroke = 1.9f) }
                }
            }
        } else Spacer(Modifier.height(2.dp))
        SectionHeading(if (results == null) stuck.value?.let { t("thread.emoji.$it") } else null)
      }
    }
        // The same cell function from one redraw to the next, so a colour change (which redraws this panel even while it is
        // shut) doesn't draw every emoji again: none of them wears the app's colours.
        val picking = androidx.compose.runtime.rememberUpdatedState(pick)
        val cell: @Composable (String) -> Unit = remember { { e ->
            Box(
                Modifier.aspectRatio(1f).clip(RoundedCornerShape(12.dp))
                    .semantics { contentDescription = t("thread.emoji.insert", "emoji" to e) }
                    .press(scaleTo = 0.82f) { picking.value(e) },
                contentAlignment = Alignment.Center,
            ) { BasicText(e, style = EMOJI_STYLE) }
        } }
        app.parley.android.ui.components.GlassHead(c.surface, foot, Modifier.fillMaxSize(), key = results == null, under = 14.dp, head = bar) { top ->
        LazyVerticalGrid(
            GridCells.Fixed(8), Modifier.fillMaxSize().browses(onBrowse), state = grid,
            contentPadding = androidx.compose.foundation.layout.PaddingValues(start = 6.dp, end = 6.dp, top = top, bottom = foot),
            horizontalArrangement = Arrangement.spacedBy(2.dp), verticalArrangement = Arrangement.spacedBy(2.dp),
        ) {
            // The search is the first thing in the list, and goes up with it.
            item(key = "search", span = { GridItemSpan(maxLineSpan) }, contentType = 2) { searchRow() }
            if (results != null && results.isEmpty()) item(key = "none", span = { GridItemSpan(maxLineSpan) }) {
                Box(Modifier.fillMaxWidth().height(120.dp).padding(horizontal = 24.dp), contentAlignment = Alignment.Center) {
                    Txt(t("thread.emoji.noResults", "query" to q.trim()), P.type.subhead.copy(fontSize = 14.sp), weight = FontWeight.Medium)
                }
            }
            if (results != null) {
                items(results.size, key = { "q" + results[it].char }, contentType = { 1 }) { cell(EmojiSet.withTone(results[it], tone)) }
            } else for (s in sections) {
                item(key = "h-$s", span = { GridItemSpan(maxLineSpan) }, contentType = 0) {
                    Txt(t("thread.emoji.$s"), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 14.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 6.dp, end = 6.dp, top = 8.dp, bottom = 4.dp))
                }
                if (s == "recent") items(recent.size, key = { "r$it-${recent[it]}" }, contentType = { 1 }) { cell(recent[it]) }
                else {
                    val list = EmojiSet.all[s]!!
                    items(list.size, key = { "$s-${list[it].char}" }, contentType = { 1 }) { cell(EmojiSet.withTone(list[it], tone)) }
                }
            }
        }
        }
}

private val EMOJI_STYLE = androidx.compose.ui.text.TextStyle(fontFamily = app.parley.android.ui.theme.Inter, fontSize = 24.sp, lineHeight = 28.sp)

/**
 * More reactions: while its search is in use, the search rises into the title's place beside the drawer's close key (1 is
 * all the way); the skin-tone hand beside the field goes as it does.
 */
internal val LocalSearchSqueeze = androidx.compose.runtime.staticCompositionLocalOf<() -> Float> { { 0f } }

/** The first thing in a list that is clear of the bar over it (its own padding), however much of it is. */
internal fun androidx.compose.foundation.lazy.grid.LazyGridState.under() = layoutInfo.visibleItemsInfo.firstOrNull { it.offset.y + it.size.height > 0 }
internal fun androidx.compose.foundation.lazy.LazyListState.under() = layoutInfo.visibleItemsInfo.firstOrNull { it.offset + it.size > 0 }
