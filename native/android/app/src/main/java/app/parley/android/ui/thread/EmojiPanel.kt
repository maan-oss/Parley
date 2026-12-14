package app.parley.android.ui.thread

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
import androidx.compose.runtime.Composable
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

private val CATEGORY_ICONS = mapOf(
    "recent" to Lucide.clock3, "smileys" to Lucide.smile, "gestures" to Lucide.hand, "hearts" to Lucide.heart, "nature" to Lucide.leaf,
    "food" to Lucide.pizza, "travel" to Lucide.plane, "activities" to Lucide.trophy, "objects" to Lucide.lightbulb,
)

/**
 * emoji-panel.tsx EmojiPanel: Emoji, GIFs and Stickers as pages that slide, a metal pill under the one showing. Solid
 * (menu-surface), no blur. `height`: the panel's own height (the website's 320 with stickers, 296 without).
 */
@Composable
fun EmojiPanel(onPick: (String) -> Unit, modifier: Modifier = Modifier, onSticker: ((String) -> Unit)? = null, onGifs: (() -> Unit)? = null, height: androidx.compose.ui.unit.Dp? = null) {
    val c = P.colors
    val tabs = buildList { add("emoji"); if (onGifs != null) add("gif"); if (onSticker != null) add("stickers") }
    var tab by remember { mutableStateOf(EmojiSet.tab.takeIf { it in tabs && it != "gif" } ?: "emoji") }
    val index = tabs.indexOf(tab).coerceAtLeast(0)
    val slide = remember { Animatable(index.toFloat()) }
    LaunchedEffect(index) { slide.animateTo(index.toFloat(), Motion.springOf(0.36f)) }
    Column(modifier) {
        if (tabs.size > 1) {
            // The tabs, with the metal pill sliding to the one showing.
            BoxWithConstraints(Modifier.fillMaxWidth().padding(6.dp)) {
                val w = (maxWidth - 4.dp * (tabs.size - 1)) / tabs.size
                Box(Modifier.offset { IntOffset(((w + 4.dp).toPx() * slide.value).roundToInt(), 0) }.width(w).height(32.dp).metal(c, CircleShape))
                Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    for (k in tabs) {
                        val on = k == tab
                        Box(
                            Modifier.width(w).height(32.dp).clip(CircleShape)
                                .semantics { role = androidx.compose.ui.semantics.Role.Tab; selected = on }
                                .press(scaleTo = 0.97f) {
                                    // GIFs open on their own page here, where searching them has the room it needs.
                                    if (k == "gif") onGifs?.invoke() else { tab = k; EmojiSet.tab = k }
                                },
                            contentAlignment = Alignment.Center,
                        ) {
                            Txt(
                                when (k) { "emoji" -> t("thread.emoji.tab"); "gif" -> t("thread.emoji.gifs"); else -> t("thread.emoji.stickers") },
                                P.type.caption.copy(fontSize = 13.sp, lineHeight = 16.sp), color = if (on) c.metalText else c.mutedForeground, weight = FontWeight.Medium,
                            )
                        }
                    }
                }
            }
            Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
        }
        BoxWithConstraints(Modifier.fillMaxWidth().then(if (height != null) Modifier.height(height) else Modifier.weight(1f)).clipToBounds()) {
            val w = maxWidth
            for ((i, k) in tabs.withIndex()) {
                Box(Modifier.width(w).fillMaxSize().graphicsLayer { translationX = (i - slide.value) * w.toPx() }) {
                    when (k) {
                        "emoji" -> EmojiGrid(onPick)
                        "stickers" -> if (onSticker != null) StickerPage(onSticker)
                        else -> {}
                    }
                }
            }
        }
    }
}

/** emoji-panel.tsx EmojiGrid: search and skin tone, the categories' bar, then every section, eight to a row. */
@Composable
private fun EmojiGrid(onPick: (String) -> Unit) {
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
    val active by remember(starts) { derivedStateOf { starts.entries.lastOrNull { it.value <= grid.firstVisibleItemIndex }?.key ?: sections.first() } }
    val pick = { e: String ->
        onPick(e)
        EmojiSet.remember(e)
        recent = EmojiSet.recent()
    }
    Column(Modifier.fillMaxSize()) {
        Row(Modifier.fillMaxWidth().padding(start = 8.dp, end = 8.dp, top = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Row(
                Modifier.weight(1f).height(36.dp).clip(CircleShape).background(c.field).border(1.dp, c.glassLine, CircleShape).padding(horizontal = 12.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(Lucide.search, c.mutedForeground, size = 15.dp, stroke = 2f)
                Spacer(Modifier.width(8.dp))
                Box(Modifier.weight(1f), contentAlignment = Alignment.CenterStart) {
                    val style = P.type.subhead.copy(fontSize = 14.sp, lineHeight = 20.sp)
                    if (q.isEmpty()) Txt(t("thread.emoji.search"), style, color = c.mutedForeground, maxLines = 1)
                    BasicTextField(q, { q = it }, singleLine = true, textStyle = style.copy(color = c.foreground), cursorBrush = SolidColor(c.foreground), modifier = Modifier.fillMaxWidth().semantics { contentDescription = t("thread.emoji.search") })
                }
                if (q.isNotEmpty()) Box(Modifier.size(24.dp).clip(CircleShape).press { q = "" }.semantics { contentDescription = t("chats.search.clear") }, contentAlignment = Alignment.Center) { Icon(Lucide.x, c.mutedForeground, size = 14.dp) }
            }
            Box(
                Modifier.size(36.dp).clip(CircleShape).background(if (toneOpen) c.foreground.copy(alpha = 0.1f) else Color.Transparent)
                    .semantics { contentDescription = t("thread.emoji.skinTone") }.press { toneOpen = !toneOpen },
                contentAlignment = Alignment.Center,
            ) { BasicText(EmojiSet.withTone(EmojiEntry("👋", "", true), tone), style = P.type.body.copy(fontSize = 19.sp, lineHeight = 22.sp)) }
        }
        AnimatedVisibility(toneOpen, enter = expandVertically(Motion.springOf(0.28f)) + fadeIn(), exit = shrinkVertically(Motion.springOf(0.28f)) + fadeOut()) {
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
        if (results == null) {
            // The categories: a pill slides under the one being looked at, and a tap jumps straight to it.
            BoxWithConstraints(Modifier.fillMaxWidth().padding(start = 6.dp, end = 6.dp, top = 6.dp, bottom = 4.dp)) {
                val w = (maxWidth - 2.dp * (sections.size - 1)) / sections.size
                val at = sections.indexOf(active).coerceAtLeast(0)
                val slide = remember { Animatable(at.toFloat()) }
                LaunchedEffect(at) { slide.animateTo(at.toFloat(), Motion.webSpring) }
                Box(Modifier.offset { IntOffset(((w + 2.dp).toPx() * slide.value).roundToInt(), 0) }.width(w).height(32.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.08f)))
                Row(horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                    for (s in sections) {
                        val on = s == active
                        Box(
                            Modifier.width(w).height(32.dp).clip(CircleShape)
                                .semantics { contentDescription = t("thread.emoji.$s") }
                                .press(scaleTo = 0.94f) { scope.launch { grid.scrollToItem(starts[s] ?: 0) } },
                            contentAlignment = Alignment.Center,
                        ) { Icon(CATEGORY_ICONS[s]!!, if (on) c.foreground else c.mutedForeground, size = 17.dp, stroke = 1.9f) }
                    }
                }
            }
            Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
        }
        val cell: @Composable (String) -> Unit = { e ->
            Box(
                Modifier.aspectRatio(1f).clip(RoundedCornerShape(12.dp))
                    .semantics { contentDescription = t("thread.emoji.insert", "emoji" to e) }
                    .press(scaleTo = 0.82f) { pick(e) },
                contentAlignment = Alignment.Center,
            ) { BasicText(e, style = P.type.body.copy(fontSize = 24.sp, lineHeight = 28.sp)) }
        }
        if (results != null && results.isEmpty()) {
            Box(Modifier.fillMaxSize().padding(horizontal = 24.dp), contentAlignment = Alignment.Center) {
                Txt(t("thread.emoji.noResults", "query" to q.trim()), P.type.subhead.copy(fontSize = 14.sp), weight = FontWeight.Medium)
            }
            return@Column
        }
        LazyVerticalGrid(GridCells.Fixed(8), Modifier.fillMaxSize().padding(horizontal = 6.dp), state = grid, horizontalArrangement = Arrangement.spacedBy(2.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
            if (results != null) {
                items(results.size, key = { "q" + results[it].char }) { cell(EmojiSet.withTone(results[it], tone)) }
            } else for (s in sections) {
                item(key = "h-$s", span = { GridItemSpan(maxLineSpan) }) {
                    Txt(t("thread.emoji.$s"), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 14.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 6.dp, end = 6.dp, top = 8.dp, bottom = 4.dp))
                }
                if (s == "recent") items(recent.size, key = { "r$it-${recent[it]}" }) { cell(recent[it]) }
                else {
                    val list = EmojiSet.all[s]!!
                    items(list.size, key = { "$s-${list[it].char}" }) { cell(EmojiSet.withTone(list[it], tone)) }
                }
            }
        }
    }
}
