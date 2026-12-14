package app.parley.android.ui.thread

import androidx.compose.ui.draw.dropShadow
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import android.graphics.Bitmap
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.appendInlineContent
import androidx.compose.runtime.Composable
import androidx.compose.ui.layout.onPlaced
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.blur
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.Layout
import androidx.compose.ui.text.TextLayoutResult
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.ui.chats.TickMark
import app.parley.android.ui.chats.previewText
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.components.When
import kotlinx.coroutines.launch
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.hueColors
import uniffi.parley_core.MessageRow
import androidx.compose.ui.draw.drawBehind
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.ui.graphics.takeOrElse
import app.parley.android.data.t
import app.parley.android.ui.theme.nameInk
import kotlin.math.max

/** Where a message sits in a run of messages from one sender: the first of a run has the square corner on the sender's side. */
data class Run(val first: Boolean, val last: Boolean)

/** Whether the message being drawn is starred: its stamp shows a small star (MetaRow). */
val LocalStarred = androidx.compose.runtime.compositionLocalOf { false }

/** Whether the message being drawn is pinned in its chat: its stamp shows a small pin. */
val LocalPinned = androidx.compose.runtime.compositionLocalOf { false }

/** The read ticks' blue where the stamp sits: --read-on-out on a sent bubble, the page's --read elsewhere. */
val LocalReadTone = androidx.compose.runtime.compositionLocalOf { Color.Unspecified }

/** Words being searched for in the chat: they're marked in the bubbles' text. */
val LocalFind = androidx.compose.runtime.compositionLocalOf { "" }

/** A message's words, as the website sets them (text-[0.9375rem] leading-[1.42]): line boxes of exactly 21.3, as CSS draws them. */
@Composable
fun messageText(): androidx.compose.ui.text.TextStyle = P.type.body.copy(
    lineHeightStyle = androidx.compose.ui.text.style.LineHeightStyle(
        androidx.compose.ui.text.style.LineHeightStyle.Alignment.Center,
        androidx.compose.ui.text.style.LineHeightStyle.Trim.None,
    ),
)

@Composable
fun Bubble(m: MessageRow, run: Run, group: Boolean, time: String, maxWidth: Dp, modifier: Modifier = Modifier, onOpenMedia: (String) -> Unit = {}, pinned: Boolean = false) {
    androidx.compose.runtime.CompositionLocalProvider(LocalStarred provides m.starred, LocalPinned provides (pinned && !m.deleted)) { BubbleBody(m, run, group, time, maxWidth, modifier, onOpenMedia) }
}

/** messages.tsx emojiCount: a text of one to three emoji and nothing else is drawn large, with no bubble. */
fun jumboCount(m: MessageRow): Int {
    if (m.kind != "text" || m.deleted || m.waiting || m.viewOnce) return 0
    val s = m.body.trim()
    if (s.isEmpty() || s.length > 48) return 0
    val it = android.icu.text.BreakIterator.getCharacterInstance()
    it.setText(s)
    var n = 0
    var start = it.first()
    var end = it.next()
    while (end != android.icu.text.BreakIterator.DONE) {
        val cluster = s.substring(start, end)
        if (cluster.isNotBlank()) {
            val cp = cluster.codePointAt(0)
            val emoji = cp >= 0x1F000 || (cp in 0x2190..0x2BFF && Character.getType(cp) == Character.OTHER_SYMBOL.toInt()) || cp == 0xA9 || cp == 0xAE || cluster.contains('⃣')
            if (!emoji) return 0
            n++
            if (n > 3) return 0
        }
        start = end
        end = it.next()
    }
    return n
}

/**
 * The bubble itself (messages.tsx Bubble, the "plain" style in app/globals.css): 22 round, the first of a run with a 6 corner on
 * the sender's side at the top. Received: white with a fine ring and a hairline shadow; sent: ink with a soft shadow.
 */
/** The Parley Plus bubble style the chat wears (globals.css [data-chat-bubble]): plain, or soft, glass, pill, sticker or pop. */
val LocalBubbleStyle = androidx.compose.runtime.staticCompositionLocalOf { "plain" }

/** The Plus bubble styles, in the order the drawer shows them (plus.tsx PLUS_BUBBLES). */
val PLUS_BUBBLES = listOf("plain", "soft", "glass", "pill", "sticker", "pop")

/** bubbleShape: a choice's style ("pill@#2563eb" is the pill), plain when it names none of them. */
fun bubbleShapeOf(choice: String): String = choice.substringBefore('@').takeIf { it in PLUS_BUBBLES } ?: "plain"

private fun mixIn(a: Color, b: Color, amountOfB: Float): Color = androidx.compose.ui.graphics.lerp(a, b, amountOfB)

/**
 * A style's finish on the chat's own sent colour (globals.css: each style is a finish, not a colour of its own): soft lays it
 * on pale with its words in a deep shade of it, sticker in a light tint with the words in ink, glass lets the wallpaper show
 * through it. Received bubbles take the style's own face.
 */
fun bubbleStyled(p: app.parley.android.ui.theme.Palette, style: String): app.parley.android.ui.theme.Palette {
    val out = p.bubbleOut
    return when (style) {
        "soft" -> if (!p.dark) p.copy(bubbleOut = mixIn(Color.White, out, 0.32f), bubbleOutText = mixIn(Color.Black, out, 0.40f), readOnOut = Color(0xFF1F5FD8))
        else p.copy(bubbleOut = mixIn(Color(0xFF1C1B19), out, 0.30f), bubbleOutText = mixIn(Color.White, out, 0.40f), readOnOut = Color(0xFF8FB9FF))
        "sticker" -> if (!p.dark) p.copy(bubbleOut = mixIn(Color.White, out, 0.40f), bubbleOutText = Color(0xFF1F1D1A), readOnOut = Color(0xFF1F5FD8))
        else p.copy(bubbleOut = mixIn(Color(0xFF22201D), out, 0.34f), bubbleOutText = Color(0xFFF2EDE3), readOnOut = Color(0xFF8FB9FF))
        "glass" -> p.copy(bubbleOut = out.copy(alpha = if (p.dark) 0.84f else 0.82f), bubbleIn = if (p.dark) Color(0x17FFF8EB) else Color(0x80FFFFFF))
        else -> p
    }
}

@Composable
fun BubbleFace(mine: Boolean, tail: Boolean, modifier: Modifier = Modifier, content: @Composable androidx.compose.foundation.layout.ColumnScope.() -> Unit) {
    val style = LocalBubbleStyle.current
    if (style != "plain") return StyledFace(style, mine, tail, modifier, content)
    val c = P.colors
    val big = 22.dp
    val corner = if (tail) 6.dp else big
    val shape = if (mine) RoundedCornerShape(topStart = big, topEnd = corner, bottomEnd = big, bottomStart = big)
    else RoundedCornerShape(topStart = corner, topEnd = big, bottomEnd = big, bottomStart = big)
    val drop = when {
        mine && c.dark -> Color.Black.copy(alpha = 0.3f)
        mine -> Color(0x381F1D1A)
        c.dark -> Color.Transparent
        else -> Color(0x0F1F1D1A)
    }
    val field = LocalFlightField.current
    val ring = if (mine || field) Color.Transparent else if (c.dark) Color(0x0DFFF8EB) else Color(0x121F1D1A)
    Column(
        modifier
            .then(if (drop.alpha > 0f && !field) Modifier.dropShadow(shape, androidx.compose.ui.graphics.shadow.Shadow(radius = 2.dp, color = drop, offset = androidx.compose.ui.unit.DpOffset(0.dp, 1.dp))) else Modifier)
            .clip(shape)
            .background(if (mine) c.bubbleOut else c.bubbleIn)
            .then(if (ring.alpha > 0f) Modifier.border(1.dp, ring, shape) else Modifier),
        content = content,
    )
}

/** A Plus style's bubble: its own roundness, and its shadow, outline or raised edge (globals.css, Parley Plus bubble styles). */
@Composable
private fun StyledFace(style: String, mine: Boolean, tail: Boolean, modifier: Modifier, content: @Composable androidx.compose.foundation.layout.ColumnScope.() -> Unit) {
    val c = P.colors
    val dark = c.dark
    val (radius, cornerR) = when (style) { "soft" -> 22.dp to 10.dp; "glass" -> 20.dp to 6.dp; "pill" -> 24.dp to 24.dp; "sticker" -> 16.dp to 4.dp; else -> 22.dp to 6.dp }
    val corner = if (tail) cornerR else radius
    val shape = if (mine) RoundedCornerShape(topStart = radius, topEnd = corner, bottomEnd = radius, bottomStart = radius)
    else RoundedCornerShape(topStart = corner, topEnd = radius, bottomEnd = radius, bottomStart = radius)
    val out = c.bubbleOut
    fun shadow(blur: androidx.compose.ui.unit.Dp, y: androidx.compose.ui.unit.Dp, color: Color, x: androidx.compose.ui.unit.Dp = 0.dp) =
        Modifier.dropShadow(shape, androidx.compose.ui.graphics.shadow.Shadow(radius = blur, color = color, offset = androidx.compose.ui.unit.DpOffset(x, y)))
    val ink = if (dark) Color(0xCCF2EDE3) else c.foreground
    val (lift, ring) = when (style) {
        "soft" -> (if (mine) shadow(14.dp, 3.dp, out.copy(alpha = if (dark) 0.18f else 0.26f)) else shadow(12.dp, 2.dp, if (dark) Color.Black.copy(alpha = 0.32f) else Color(0x1A3C3850))) to null
        "glass" -> (if (mine) shadow(18.dp, 6.dp, if (dark) Color.Black.copy(alpha = 0.28f) else out.copy(alpha = 0.3f)) else shadow(18.dp, 6.dp, if (dark) Color.Black.copy(alpha = 0.22f) else Color(0x141F1D1A))) to
            (if (mine) Color.White.copy(alpha = if (dark) 0.1f else 0.16f) else if (dark) Color(0x1FFFF8EB) else Color.White.copy(alpha = 0.75f))
        "pill" -> (if (mine) shadow(12.dp, 4.dp, if (dark) Color.Black.copy(alpha = 0.32f) else out.copy(alpha = 0.34f)) else shadow(if (dark) 8.dp else 6.dp, 2.dp, if (dark) Color.Black.copy(alpha = 0.3f) else Color(0x0F1F1D1A))) to
            (if (mine) null else if (dark) Color(0x0FFFF8EB) else Color(0x0F1F1D1A))
        "sticker" -> shadow(0.dp, 2.dp, ink, 2.dp) to ink
        "pop" -> shadow(0.dp, 3.dp, if (mine) mixIn(Color.Black, out.copy(alpha = 1f), if (dark) 0.55f else 0.62f) else if (dark) Color(0xFF0B0A09) else Color(0xFFE2DDD3)) to null
        else -> Modifier to null
    }
    Column(
        modifier.then(lift).clip(shape).background(if (mine) c.bubbleOut else c.bubbleIn)
            .then(if (ring != null) Modifier.border(if (style == "sticker") 1.5.dp else 1.dp, ring, shape) else Modifier),
        content = content,
    )
}

@Composable
private fun BubbleBody(m: MessageRow, run: Run, group: Boolean, time: String, maxWidth: Dp, modifier: Modifier, onOpenMedia: (String) -> Unit) {
    if (m.kind == "sticker" && !m.deleted && !m.waiting) return StickerBubble(m, time, modifier)
    val c = P.colors
    val mine = m.mine
    val tail = run.first
    val fg = if (mine) c.bubbleOutText else c.foreground
    // The stamp on a sent bubble is its words at 70%; on a received one, the muted grey.
    val meta = if (mine) c.bubbleOutText.copy(alpha = 0.7f) else c.mutedForeground
    val jumbo = remember(m.body, m.kind, m.deleted) { jumboCount(m) }
    val showName = group && !mine && run.first && jumbo == 0
    val header: (@Composable () -> Unit)? = if (showName || m.forwarded) {
        { BubbleHeader(m, showName, mine) }
    } else null
    androidx.compose.runtime.CompositionLocalProvider(LocalReadTone provides if (mine) c.readOnOut else c.read) {
        if (jumbo > 0) return@CompositionLocalProvider JumboBody(m, jumbo, time, header, modifier)
        val hasMedia = m.media.isNotEmpty() && !m.deleted && !m.waiting && m.kind in setOf("image", "video", "sticker", "album")
        val isGif = hasMedia && (m.kind == "video" || m.kind == "image") && remember(m.metaJson) { m.metaJson.contains("\"gif\":true") }
        val isVoice = m.kind == "voice" && m.media.isNotEmpty() && !m.deleted && !m.waiting
        val isDoc = m.kind == "document" && m.media.isNotEmpty() && !m.deleted && !m.waiting
        val isPoll = m.kind == "poll" && !m.deleted && !m.waiting
        val isLocation = m.kind == "location" && !m.deleted && !m.waiting
        val isContact = m.kind == "contact" && !m.deleted && !m.waiting
        val isEvent = m.kind == "event" && !m.deleted && !m.waiting
        val isProduct = m.kind == "product" && !m.deleted && !m.waiting
        val plainText = m.deleted || m.waiting || (!hasMedia && !isVoice && !isDoc && !isPoll && !isLocation && !isContact && !isEvent && !isProduct && !m.viewOnce)
        BubbleFace(mine, tail, modifier.widthIn(max = maxWidth).padding(0.dp)) {
            if (plainText) {
                // Words: px 12, pt 6, pb 6, the name or "Forwarded" over them, the time floated at the end of the last line.
                Column(Modifier.padding(start = 12.dp, end = 12.dp, top = 6.dp, bottom = 6.dp)) {
                    if (!m.deleted) header?.invoke()
                    when {
                        m.deleted -> BodyWithMeta(
                            if (mine) t("thread.preview.deletedYou") else t("thread.preview.deleted"),
                            if (mine) fg.copy(alpha = 0.65f) else c.mutedForeground, meta, time, null, false, Modifier, italic = true, lead = Lucide.circleSlash,
                        )
                        m.waiting -> BodyWithMeta(t("thread.waiting"), c.mutedForeground, meta, time, if (mine) m.ticks else null, false, Modifier, italic = true)
                        else -> {
                            val body0 = if (m.kind == "text") m.body else previewText(m.kind, m.body)
                            // A plan's link is drawn as the plan itself (plan-card.tsx); the link alone needs no words under it.
                            val plan = if (m.kind == "text" && body0.contains("/plan/")) remember(body0) { planIn(body0) } else null
                            if (plan != null) PlanCardBlock(plan.first, plan.second, plan.third, mine, fg)
                            val body = if (plan != null && body0.trim() == plan.third) "" else body0
                            val card = if (plan == null && m.kind == "text" && m.metaJson.contains("\"preview\"")) {
                                val show = app.parley.android.ParleyApp.instance.repo.settings.collectAsStateWithLifecycle().value.optBoolean("linkPreviews", true)
                                remember(m.metaJson, show) { if (show) linkCardOf(m.metaJson) else null }
                            } else null
                            if (card != null) LinkCard(card, fg, meta, Modifier.padding(bottom = 6.dp))
                            // A customer's words about a catalogue item carry the item, shown over them as a reply's quote is.
                            val asked = if (m.kind == "text" && m.metaJson.contains("\"product\"")) remember(m.metaJson) { readProductCard(m.metaJson) } else null
                            if (asked != null) AskedQuote(asked, fg)
                            // A reply to a status update (or an answer to its question) carries a small picture of the update.
                            val quote = if (m.kind == "text" && m.metaJson.contains("\"status")) remember(m.metaJson) { org.json.JSONObject(m.metaJson).let { it.optJSONObject("status") to it.optJSONObject("statusMention") } } else null
                            quote?.first?.let { StatusQuoteCard(it, mine, fg) }
                            quote?.second?.let { StatusMentionCard(it, mine, fg) }
                            val mentions = if (group && m.kind == "text") remember(m.metaJson) { mentionLabels(m.metaJson) } else emptyList()
                            BodyWithMeta(body, fg, meta, time, if (mine) m.ticks else null, m.edited, Modifier, mentions, mine)
                        }
                    }
                }
                return@BubbleFace
            }
            if (header != null) Box(Modifier.padding(start = 8.dp, end = 8.dp, top = 4.dp, bottom = 2.dp)) { header() }
            Column(Modifier.padding(if (hasMedia) 3.dp else 0.dp)) {
                if (isGif) GifBlock(m, maxWidth) else if (hasMedia && m.kind == "album" && m.media.size > 1) AlbumBlock(m, maxWidth, onOpenMedia) else if (hasMedia) MediaBlock(m, maxWidth, onOpenMedia)
                when {
                    m.viewOnce -> ViewOnceBlock(m, fg, meta, time, if (mine) m.ticks else null, onOpenMedia)
                    isVoice -> VoiceBlock(m, fg, meta, time, if (mine) m.ticks else null)
                    isDoc -> DocumentBlock(m, fg, meta, time, if (mine) m.ticks else null)
                    isPoll -> PollBlock(m, fg, meta, time, if (mine) m.ticks else null)
                    isLocation -> LocationBlock(m, fg, meta, time, if (mine) m.ticks else null)
                    isContact -> ContactBlock(m, fg, meta, time, if (mine) m.ticks else null)
                    isEvent -> EventBlock(m, fg, meta, time, if (mine) m.ticks else null)
                    isProduct -> ProductBlock(m, fg, meta, time, if (mine) m.ticks else null) { card -> BusinessAsk.asks[m.chatId] = card }
                    m.body.isNotEmpty() -> BodyWithMeta(m.body, fg, meta, time, if (mine) m.ticks else null, m.edited, Modifier.padding(start = 5.dp, end = 5.dp, top = 3.dp, bottom = 1.dp), mine = mine)
                    else -> Box(Modifier.align(Alignment.End).padding(end = 5.dp, bottom = 3.dp, top = 5.dp)) { MetaRow(time, meta, if (mine) m.ticks else null, m.edited) }
                }
            }
        }
    }
}

/** A group's sender name in their colour, and "Forwarded" (or "Forwarded many times") over a message's body. */
@Composable
private fun BubbleHeader(m: MessageRow, showName: Boolean, mine: Boolean) {
    val c = P.colors
    if (showName) Txt(m.senderName, P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 18.75.sp), color = nameInk(m.senderHue, c.dark), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.padding(bottom = 2.dp))
    if (m.forwarded) {
        val many = remember(m.metaJson) { try { org.json.JSONObject(m.metaJson).optInt("forwards") >= 5 } catch (e: Exception) { false } }
        val tone = (if (mine) c.bubbleOutText else c.foreground).copy(alpha = if (many) 0.75f else 0.7f)
        Row(Modifier.padding(bottom = 2.dp), verticalAlignment = Alignment.CenterVertically) {
            Icon(Lucide.forward, tone, size = if (many) 13.dp else 12.dp, stroke = 2f)
            Spacer(Modifier.width(4.dp))
            Txt(if (many) t("thread.forwardedMany") else t("thread.forwarded"), P.type.caption.copy(fontSize = 12.sp, lineHeight = 18.sp, fontStyle = FontStyle.Italic, fontWeight = if (many) FontWeight.Medium else FontWeight.Normal), color = tone)
        }
    }
}

/** One to three emoji: large and bare, the time on a small light pill at their bottom-end corner (BareStamp). */
@Composable
private fun JumboBody(m: MessageRow, n: Int, time: String, header: (@Composable () -> Unit)?, modifier: Modifier) {
    val c = P.colors
    val size = when (n) { 1 -> 52f; 2 -> 44f; else -> 36f }
    Column(modifier, horizontalAlignment = if (m.mine) Alignment.End else Alignment.Start) {
        if (header != null) Box(Modifier.padding(bottom = 4.dp).widthIn(max = 260.dp)) { header() }
        Column(horizontalAlignment = Alignment.End) {
            BasicText(m.body.trim(), style = P.type.body.copy(fontSize = size.sp, lineHeight = (size * 1.12f).sp, letterSpacing = (size * 0.02f).sp, color = c.foreground))
            Box(Modifier.offset(y = (-10).dp).padding(end = 2.dp)) { SoftStamp(time, if (m.mine) m.ticks else null, m.edited) }
        }
    }
}

/** The light pill a stamp stands on over the chat itself (a sticker, large emoji). */
@Composable
fun SoftStamp(time: String, ticks: String?, edited: Boolean) {
    val c = P.colors
    val shape = CircleShape
    Box(
        Modifier
            .dropShadow(shape, androidx.compose.ui.graphics.shadow.Shadow(radius = 3.dp, color = Color(0x1A1F1D1A), offset = androidx.compose.ui.unit.DpOffset(0.dp, 1.dp)))
            .clip(shape)
            .background(c.bubbleIn.copy(alpha = 0.88f))
            .border(1.dp, Color(0x0F1F1D1A), shape)
            .height(22.dp)
            .padding(horizontal = 8.dp),
        contentAlignment = Alignment.Center,
    ) {
        androidx.compose.runtime.CompositionLocalProvider(LocalReadTone provides c.read) { MetaRow(time, c.mutedForeground, ticks, edited) }
    }
}

/** messages.tsx Stamp: pinned, starred, "Edited", the time and the ticks, 11 px on a 14 px line, 4 apart. */
@Composable
fun MetaRow(time: String, tint: Color, ticks: String?, edited: Boolean) {
    val read = LocalReadTone.current.takeOrElse { P.colors.read }
    Row(Modifier.height(14.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
        val style = P.type.caption.copy(fontWeight = FontWeight.Normal, fontSize = 11.sp, lineHeight = 11.sp)
        if (LocalPinned.current) Icon(Lucide.pin, tint.copy(alpha = tint.alpha * 0.8f), Modifier.graphicsLayer { rotationZ = 45f }, size = 10.dp, stroke = 2.2f, filled = true)
        if (LocalStarred.current) Icon(Lucide.star, tint.copy(alpha = tint.alpha * 0.8f), size = 10.dp, stroke = 2f, filled = true)
        if (edited) Txt(t("thread.edited"), style, color = tint)
        Txt(time, style.copy(fontFeatureSettings = "tnum"), color = tint)
        if (ticks != null && ticks != "failed") TickMark(ticks, tint, 14.dp, read)
    }
}

/**
 * The words with the stamp floated at the end of the last line, as CSS floats it (float-end, ms 10, mt 6, h 14, nudged 3
 * down): on the last line when it fits there, otherwise on a line of its own under the words, and then the bubble takes its
 * full width, as a block with a float that doesn't fit does.
 */
@Composable
internal fun BodyWithMeta(body: String, fg: Color, metaTint: Color, time: String, ticks: String?, edited: Boolean, modifier: Modifier, mentions: List<Mention> = emptyList(), mine: Boolean = false, italic: Boolean = false, lead: app.parley.android.ui.icons.LineIcon? = null) {
    val info = remember { arrayOf<TextLayoutResult?>(null) }
    val probeOf = LocalFlightProbe.current
    val style = messageText().let { if (italic) it.copy(fontStyle = FontStyle.Italic) else it }
    val density = androidx.compose.ui.platform.LocalDensity.current
    Layout(
        modifier = modifier,
        content = {
            val find = LocalFind.current
            val nav = app.parley.android.ui.nav.LocalNav.current
            val dark = P.colors.dark
            // A mention in someone else's message wears the named person's colour, as a sender's name does; in one's own, bold alone.
            val shown = remember(body, find, mentions, dark, lead) {
                val words = linked(body, find, mentions, tone = { m -> if (mine || m.id == EVERYONE) null else nameInk(m.hue, dark) }) { id ->
                    nav?.push(app.parley.android.ui.nav.Route.Person(id))
                }
                if (lead == null) words else androidx.compose.ui.text.buildAnnotatedString {
                    appendInlineContent("lead", "○")
                    append(words)
                }
            }
            val inline = if (lead == null) emptyMap() else mapOf(
                "lead" to androidx.compose.foundation.text.InlineTextContent(
                    androidx.compose.ui.text.Placeholder(20.sp, 14.sp, androidx.compose.ui.text.PlaceholderVerticalAlign.TextCenter),
                ) { Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.CenterStart) { Icon(lead, fg, size = 14.dp, stroke = 2f) } },
            )
            val probe = LocalFlightProbe.current
            BasicText(shown, style = style.copy(color = fg), onTextLayout = { info[0] = it }, inlineContent = inline, modifier = if (probe != null) Modifier.onPlaced { probe.words = it } else Modifier)
            // The copy of the words in the box's colours, flying out of it, has no time or ticks (.flight-field).
            if (LocalFlightField.current) Box(Modifier.graphicsLayer { alpha = 0f }) { MetaRow(time, metaTint, ticks, edited) } else MetaRow(time, metaTint, ticks, edited)
        },
    ) { measurables, constraints ->
        val text = measurables[0].measure(constraints.copy(minWidth = 0))
        val meta = measurables[1].measure(androidx.compose.ui.unit.Constraints())
        probeOf?.stamp = meta.width
        val gap = 10.dp.roundToPx()
        val drop = 9.dp.roundToPx()
        val layout = info[0]
        val line = with(density) { style.lineHeight.toPx() }.toInt()
        val lastRight = layout?.let { it.getLineRight(it.lineCount - 1).toInt() } ?: text.width
        val fitsInline = lastRight + gap + meta.width <= constraints.maxWidth
        val width: Int
        val height: Int
        val metaY: Int
        if (fitsInline) {
            width = max(text.width, lastRight + gap + meta.width)
            height = text.height
            metaY = text.height - line + drop
        } else {
            width = if (constraints.hasBoundedWidth) constraints.maxWidth else max(text.width, meta.width)
            height = text.height + 20.dp.roundToPx()
            metaY = text.height + drop
        }
        layout(width, height) {
            text.place(0, 0)
            meta.place(width - meta.width, metaY)
        }
    }
}

/**
 * The message a reply answers, as iMessage draws it (messages.tsx ReplyQuote): a smaller bubble of its own above the reply, in
 * the colours of whoever sent it, set in 22 from the outer edge. A thin line leaves its outer side, turns down on a soft curve
 * and runs into the top of the reply. Up to two lines of it, and a thumbnail for a photo or video.
 */
@Composable
fun ReplyQuote(r: uniffi.parley_core.ReplyRef, rowMine: Boolean, hue: Int, thumb: Bitmap?, onJump: () -> Unit) {
    val c = P.colors
    val own = r.mine
    val name = if (own) t("common.you") else r.senderName.ifEmpty { t("common.unknown") }
    val line = r.text.ifEmpty { previewText(r.kind, "") }
    val shape = RoundedCornerShape(16.dp)
    val face = if (own) c.bubbleOut else c.bubbleIn
    val ink = if (own) c.bubbleOutText else c.foreground
    val lineColor = c.foreground.copy(alpha = 0.25f)
    val kindIcon = when (r.kind) { "video" -> Lucide.video; "image", "album" -> Lucide.camera; "voice" -> Lucide.mic; else -> null }
    Box(
        Modifier
            .padding(start = if (rowMine) 0.dp else 22.dp, end = if (rowMine) 22.dp else 0.dp, bottom = 5.dp)
            .drawBehind {
                // Out of the quote's outer side at its middle, a curve of 11, then down 4 past the bottom into the reply.
                val w = 1.5.dp.toPx()
                val top = size.height / 2f - 2.5.dp.toPx() + w / 2
                val bottom = size.height + 5.dp.toPx() + 4.dp.toPx()
                val outer = if (rowMine) size.width + 22.dp.toPx() - 10.dp.toPx() - w / 2 else -22.dp.toPx() + 10.dp.toPx() + w / 2
                val inner = if (rowMine) outer - 12.dp.toPx() + w / 2 else outer + 12.dp.toPx() - w / 2
                val rr = 11.dp.toPx()
                val path = androidx.compose.ui.graphics.Path().apply {
                    moveTo(inner, top)
                    if (rowMine) {
                        lineTo(outer - rr, top)
                        quadraticTo(outer, top, outer, top + rr)
                    } else {
                        lineTo(outer + rr, top)
                        quadraticTo(outer, top, outer, top + rr)
                    }
                    lineTo(outer, bottom)
                }
                drawPath(path, lineColor, style = androidx.compose.ui.graphics.drawscope.Stroke(width = w))
            },
    ) {
        Row(
            Modifier
                .widthIn(max = 260.dp)
                .graphicsLayer { alpha = 0.86f }
                .dropShadow(shape, androidx.compose.ui.graphics.shadow.Shadow(radius = 1.dp, color = if (c.dark) Color.Black.copy(alpha = 0.25f) else Color(0x121F1D1A), offset = androidx.compose.ui.unit.DpOffset(0.dp, 1.dp)))
                .clip(shape)
                .background(face)
                .then(if (!own) Modifier.border(1.dp, c.foreground.copy(alpha = 0.05f), shape) else Modifier)
                .press(scaleTo = 0.98f, onClick = onJump)
                .padding(start = 12.dp, end = if (thumb != null) 7.dp else 12.dp, top = 7.dp, bottom = 7.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Column(Modifier.weight(1f, fill = false)) {
                Txt(name, P.type.caption.copy(fontSize = 12.sp, lineHeight = 16.sp), color = if (own) ink.copy(alpha = 0.75f) else nameInk(hue, c.dark), weight = FontWeight.SemiBold, maxLines = 1)
                Row(verticalAlignment = Alignment.Top) {
                    val tone = if (own) ink.copy(alpha = 0.85f) else c.foreground.copy(alpha = 0.8f)
                    if (kindIcon != null) {
                        Icon(kindIcon, tone, Modifier.padding(top = 3.dp), size = 12.dp, stroke = 2f)
                        Spacer(Modifier.width(4.dp))
                    }
                    Txt(line, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = tone, maxLines = 2)
                }
            }
            if (thumb != null) {
                Spacer(Modifier.width(10.dp))
                Image(thumb.asImageBitmap(), null, Modifier.size(36.dp).clip(RoundedCornerShape(10.dp)), contentScale = ContentScale.Crop)
            }
        }
    }
}

/** A voice message: play, its bars filling as it plays, and how long it is. */
@Composable
private fun VoiceBlock(m: MessageRow, fg: Color, metaTint: Color, time: String, ticks: String?) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val now by app.parley.android.data.VoicePlayer.now.collectAsState()
    val mine = now?.id == m.id
    val media = m.media.first()
    val wave = remember(m.metaJson) {
        runCatching { org.json.JSONObject(m.metaJson).optJSONArray("wave")?.let { a -> (0 until a.length()).map { a.optDouble(it, 0.3).toFloat() } } }.getOrNull() ?: List(30) { 0.3f }
    }
    val progress = if (mine) now!!.progress else 0f
    val total = media.durationMs
    Row(Modifier.padding(start = 8.dp, end = 12.dp, top = 8.dp, bottom = 6.dp).width(250.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(
            Modifier.size(40.dp).clip(CircleShape).background(fg.copy(alpha = 0.12f)).pointerInput(m.id) { detectTapGestures(onTap = { app.parley.android.data.VoicePlayer.toggle(context, m.id, media.src, media.mime) }) },
            contentAlignment = Alignment.Center,
        ) {
            when {
                mine && now!!.loading -> app.parley.android.ui.components.Spinner(fg, 18.dp)
                mine && now!!.playing -> Icon(app.parley.android.ui.icons.LineIcon("pause", "M8 5h3v14H8z", "M13 5h3v14h-3z"), fg, size = 20.dp, filled = true, stroke = 1f)
                else -> Icon(app.parley.android.ui.icons.LineIcon("play", "M8 5.5v13l10.5-6.5z"), fg, size = 20.dp, filled = true, stroke = 1.2f)
            }
        }
        Spacer(Modifier.width(10.dp))
        Column(Modifier.weight(1f)) {
            // While it plays or is paused, a tap or drag along the wave moves to that point.
            androidx.compose.foundation.Canvas(
                Modifier.fillMaxWidth().height(28.dp).then(
                    if (mine) Modifier.pointerInput(m.id) {
                        detectTapGestures(onTap = { app.parley.android.data.VoicePlayer.seek(m.id, it.x / size.width) })
                    }.pointerInput(m.id + ":drag") {
                        detectHorizontalDragGestures { change, _ -> change.consume(); app.parley.android.data.VoicePlayer.seek(m.id, change.position.x / size.width) }
                    } else Modifier,
                ),
            ) {
                val n = wave.size
                val gap = 2.5.dp.toPx()
                val w = ((size.width - gap * (n - 1)) / n).coerceAtLeast(1.5f)
                for ((k, v) in wave.withIndex()) {
                    val h = (v.coerceIn(0.12f, 1f)) * size.height
                    val on = (k + 0.5f) / n <= progress
                    drawRoundRect(
                        if (on) fg else fg.copy(alpha = 0.32f),
                        topLeft = androidx.compose.ui.geometry.Offset(k * (w + gap), (size.height - h) / 2),
                        size = androidx.compose.ui.geometry.Size(w, h),
                        cornerRadius = androidx.compose.ui.geometry.CornerRadius(w / 2),
                    )
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                val shownMs = if (mine && (now!!.playing || now!!.progress > 0f)) now!!.positionMs.toLong() else total
                Txt("%d:%02d".format(shownMs / 60000, (shownMs / 1000) % 60), P.type.caption.copy(fontWeight = FontWeight.Normal, fontSize = 11.sp), color = metaTint)
                // The speed, while this one is playing: 1, 1.5 or 2 times, tapped to change.
                if (mine && !now!!.loading) {
                    val speed by app.parley.android.data.VoicePlayer.speed.collectAsState()
                    Spacer(Modifier.width(8.dp))
                    Box(
                        Modifier.clip(CircleShape).background(fg.copy(alpha = 0.14f)).semantics { contentDescription = "Playback speed" }.pointerInput(Unit) { detectTapGestures(onTap = { app.parley.android.data.VoicePlayer.cycleSpeed() }) }.padding(horizontal = 7.dp, vertical = 1.dp),
                    ) { Txt(if (speed == 1.5f) "1.5×" else "${speed.toInt()}×", P.type.caption.copy(fontSize = 11.sp), color = fg, weight = FontWeight.SemiBold) }
                }
                Spacer(Modifier.weight(1f))
                MetaRow(time, metaTint, ticks, false)
            }
        }
    }
}

/** A photo or a video's still: drawn from a tiny preview at once, then the real picture fades in when opened. */
@Composable
private fun MediaBlock(m: MessageRow, maxWidth: Dp, onOpen: (String) -> Unit) {
    val media = m.media.first()
    val repo = ParleyApp.instance.repo
    var bmp by remember(media.src) { mutableStateOf<Bitmap?>(repo.cachedPicture(media.src)) }
    val thumb = remember(media.thumb) { if (media.thumb.isNotEmpty()) app.parley.android.data.Photos.fromDataUrl(media.thumb) else null }
    // A video shows its still (meta.poster, a picture of its own); a photo is itself the picture.
    val poster = remember(m.metaJson) { runCatching { org.json.JSONObject(m.metaJson).optString("poster", "") }.getOrDefault("") }
    LaunchedEffect(media.src) {
        if (bmp == null && (m.kind == "image" || m.kind == "sticker" || m.kind == "album")) bmp = repo.picture(media.src)
        if (bmp == null && m.kind == "video" && poster.isNotEmpty()) bmp = repo.picture(poster)
    }
    val shown by androidx.compose.animation.core.animateFloatAsState(if (bmp != null) 1f else 0f, androidx.compose.animation.core.tween(220), label = "photoIn")
    val ratio = if (media.width > 0 && media.height > 0) (media.width.toFloat() / media.height).coerceIn(0.56f, 1.8f) else 1f
    Box(
        Modifier
            .width(maxWidth - 6.dp)
            .aspectRatio(ratio)
            .clip(RoundedCornerShape(15.dp))
            .background(P.colors.muted)
            .then(if (bmp != null || m.kind == "video") Modifier.pointerInput(media.src) { detectTapGestures(onTap = { onOpen(if (m.kind == "video") "video:${m.id}:${media.src}" else media.src) }) } else Modifier),
        contentAlignment = Alignment.Center,
    ) {
        if (thumb != null && shown < 1f) {
            Image(thumb.asImageBitmap(), null, contentScale = ContentScale.Crop, modifier = Modifier.matchParentSize().blur(14.dp))
        } else if (bmp == null) {
            Icon(if (m.kind == "video") Lucide.video else Lucide.image, P.colors.mutedForeground, size = 28.dp, stroke = 1.6f)
        }
        val b = bmp
        if (b != null) {
            Image(b.asImageBitmap(), null, contentScale = ContentScale.Crop, modifier = Modifier.matchParentSize().graphicsLayer { alpha = shown })
        }
        val sending = m.mine && m.ticks == "sending"
        if (sending) UploadRing(m.id)
        if (m.kind == "video") {
            if (!sending) Box(Modifier.size(52.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.45f)), contentAlignment = Alignment.Center) {
                Icon(app.parley.android.ui.icons.LineIcon("play", "M8 5.5v13l10.5-6.5z"), Color.White, size = 24.dp, filled = true)
            }
            if (media.durationMs > 0) {
                val total = (media.durationMs / 1000).toInt()
                Row(
                    Modifier.align(Alignment.BottomStart).padding(8.dp).clip(RoundedCornerShape(10.dp)).background(Color.Black.copy(alpha = 0.5f)).padding(horizontal = 7.dp, vertical = 3.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Icon(Lucide.video, Color.White, size = 13.dp, stroke = 2f)
                    Spacer(Modifier.width(4.dp))
                    Txt("%d:%02d".format(total / 60, total % 60), P.type.caption, color = Color.White)
                }
            }
        }
    }
}

/** A document: its kind, name and size; tap to open it in the app the phone has for it. Opened part by part to a file. */
@Composable
private fun DocumentBlock(m: MessageRow, fg: Color, meta: Color, time: String, ticks: String?) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val repo = app.parley.android.ParleyApp.instance.repo
    val scope = androidx.compose.runtime.rememberCoroutineScope()
    val info = remember(m.metaJson) { try { org.json.JSONObject(m.metaJson) } catch (e: Exception) { org.json.JSONObject() } }
    val name = info.optString("name").ifBlank { "Document" }
    val size = info.optLong("size", m.media.first().size)
    val ext = name.substringAfterLast('.', "").take(5).uppercase()
    var opening by remember { mutableStateOf(false) }
    Column(Modifier.padding(start = 6.dp, end = 6.dp, top = 6.dp, bottom = 5.dp)) {
        Row(
            Modifier.clip(RoundedCornerShape(13.dp)).background(fg.copy(alpha = 0.07f)).press(enabled = !opening) {
                opening = true
                scope.launch {
                    val file = app.parley.android.data.Documents.fileFor(context, m.id, name)
                    val ok = file.exists() || try {
                        repo.engine.saveMedia(m.media.first().src, file.absolutePath)
                        true
                    } catch (e: Exception) {
                        false
                    }
                    opening = false
                    if (!ok) app.parley.android.ui.components.Toasts.show("This document couldn't be opened. Check your connection.")
                    else if (!app.parley.android.data.Documents.open(context, file, m.media.first().mime)) app.parley.android.ui.components.Toasts.show("There's no app on this phone that opens this kind of file.")
                }
            }.padding(10.dp).widthIn(min = 200.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(Modifier.size(40.dp).clip(RoundedCornerShape(9.dp)).background(fg.copy(alpha = 0.10f)), contentAlignment = Alignment.Center) {
                val ups by repo.uploads.collectAsStateWithLifecycle()
                val up = if (m.mine && m.ticks == "sending") ups[m.id] ?: 0f else null
                when {
                    up != null -> androidx.compose.foundation.Canvas(Modifier.size(24.dp)) {
                        val w = 2.5.dp.toPx()
                        drawArc(fg.copy(alpha = 0.2f), 0f, 360f, false, style = androidx.compose.ui.graphics.drawscope.Stroke(w))
                        drawArc(fg, -90f, 360f * up.coerceAtLeast(0.04f), false, style = androidx.compose.ui.graphics.drawscope.Stroke(w, cap = androidx.compose.ui.graphics.StrokeCap.Round))
                    }
                    opening -> app.parley.android.ui.components.Spinner(fg, 18.dp)
                    else -> Icon(Lucide.fileText, fg, size = 20.dp, stroke = 1.8f)
                }
            }
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f, fill = false)) {
                Txt(name, P.type.callout, color = fg, maxLines = 2, weight = FontWeight.Medium)
                Spacer(Modifier.height(2.dp))
                Txt(listOfNotNull(app.parley.android.data.Documents.sizeText(size).takeIf { size > 0 }, ext.ifEmpty { null }).joinToString(" · "), P.type.caption.copy(fontWeight = FontWeight.Normal), color = meta)
            }
        }
        Box(Modifier.align(Alignment.End).padding(top = 4.dp, end = 4.dp)) { MetaRow(time, meta, ticks, m.edited) }
    }
}

/** A file of mine going up: a ring that fills as its parts land (a turning one until the first part is counted). */
@Composable
internal fun UploadRing(messageId: String) {
    val ups by app.parley.android.ParleyApp.instance.repo.uploads.collectAsStateWithLifecycle()
    val f = ups[messageId]
    val shown by androidx.compose.animation.core.animateFloatAsState(f ?: 0f, label = "upload")
    Box(Modifier.size(52.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.45f)), contentAlignment = Alignment.Center) {
        if (f == null || f <= 0f) app.parley.android.ui.components.Spinner(Color.White, 26.dp)
        else androidx.compose.foundation.Canvas(Modifier.size(30.dp)) {
            val w = 3.dp.toPx()
            drawArc(Color.White.copy(alpha = 0.25f), 0f, 360f, false, style = androidx.compose.ui.graphics.drawscope.Stroke(w))
            drawArc(Color.White, -90f, 360f * shown, false, style = androidx.compose.ui.graphics.drawscope.Stroke(w, cap = androidx.compose.ui.graphics.StrokeCap.Round))
        }
    }
}

/** A poll: its question, each option with a bar for its share of the votes, and a tap to vote. */
@Composable
private fun PollBlock(m: MessageRow, fg: Color, meta: Color, time: String, ticks: String?) {
    val repo = app.parley.android.ParleyApp.instance.repo
    val version by repo.version(m.chatId).collectAsStateWithLifecycle(0L)
    val poll = app.parley.android.ui.rememberRead(m.id, version) { repo.engine.poll(m.id) } ?: return
    val total = poll.options.sumOf { it.count.toInt() }.coerceAtLeast(1)
    Column(Modifier.widthIn(min = 240.dp).padding(start = 12.dp, end = 12.dp, top = 9.dp, bottom = 6.dp)) {
        Txt(poll.question, P.type.headline, color = fg)
        Txt(if (poll.ended) "Poll ended" else if (poll.multi) "Choose one or more" else "Choose one", P.type.footnote, color = meta, modifier = Modifier.padding(top = 2.dp, bottom = 6.dp))
        poll.options.forEachIndexed { k, o ->
            val share by androidx.compose.animation.core.animateFloatAsState(o.count.toFloat() / total, label = "share")
            Row(
                Modifier.fillMaxWidth().clip(RoundedCornerShape(10.dp)).press(enabled = !poll.ended, scaleTo = 0.98f, haptic = true) {
                    val mine = poll.options.mapIndexedNotNull { i, x -> if (x.mine) i else null }
                    val next = when {
                        o.mine -> mine - k
                        poll.multi -> mine + k
                        else -> listOf(k)
                    }
                    repo.vote(m.id, next)
                }.padding(vertical = 7.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(Modifier.size(22.dp).clip(if (poll.multi) RoundedCornerShape(6.dp) else CircleShape).background(if (o.mine) fg else Color.Transparent).border(1.6.dp, if (o.mine) fg else meta, if (poll.multi) RoundedCornerShape(6.dp) else CircleShape), contentAlignment = Alignment.Center) {
                    if (o.mine) Icon(Lucide.check, if (fg == Color.White) Color.Black else Color.White, size = 13.dp, stroke = 2.8f)
                }
                Spacer(Modifier.width(10.dp))
                Column(Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Txt(o.text, P.type.callout, color = fg, modifier = Modifier.weight(1f))
                        if (poll.quizAnswer == k && poll.options.any { it.mine }) Icon(Lucide.circleCheck, fg, size = 15.dp)
                        Spacer(Modifier.width(6.dp))
                        Txt(o.count.toString(), P.type.footnote, color = meta)
                    }
                    Spacer(Modifier.height(5.dp))
                    Box(Modifier.fillMaxWidth().height(5.dp).clip(CircleShape).background(fg.copy(alpha = 0.12f))) {
                        Box(Modifier.fillMaxWidth(share).height(5.dp).clip(CircleShape).background(fg.copy(alpha = if (o.mine) 0.9f else 0.45f)))
                    }
                }
            }
        }
        Row(Modifier.fillMaxWidth().padding(top = 4.dp), verticalAlignment = Alignment.CenterVertically) {
            Txt(if (poll.voters == 1u) "1 vote" else "${poll.voters} votes", P.type.footnote, color = meta, modifier = Modifier.weight(1f))
            MetaRow(time, meta, ticks, m.edited)
        }
    }
}

/** A place: its name and where it is; a tap opens it in the phone's maps app. Live sharing shows where it was sent from. */
@Composable
private fun LocationBlock(m: MessageRow, fg: Color, meta: Color, time: String, ticks: String?) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val info = remember(m.metaJson) { try { org.json.JSONObject(m.metaJson) } catch (e: Exception) { org.json.JSONObject() } }
    val lat = info.optDouble("lat", Double.NaN)
    val lng = info.optDouble("lng", Double.NaN)
    val liveInfo = info.optJSONObject("live")
    val live = liveInfo != null
    val until = liveInfo?.optLong("until") ?: 0L
    val ended = liveInfo?.has("ended") == true
    var now by remember { mutableStateOf(System.currentTimeMillis()) }
    LaunchedEffect(until) { while (live && !ended && now < until) { kotlinx.coroutines.delay(30_000); now = System.currentTimeMillis() } }
    val active = live && !ended && now < until
    Column(Modifier.widthIn(min = 230.dp).padding(6.dp)) {
        Row(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(13.dp)).background(fg.copy(alpha = 0.07f)).press(enabled = !lat.isNaN()) {
                val label = android.net.Uri.encode(info.optString("place").ifBlank { "Shared location" })
                val uri = android.net.Uri.parse("geo:$lat,$lng?q=$lat,$lng($label)")
                try { context.startActivity(android.content.Intent(android.content.Intent.ACTION_VIEW, uri).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) } catch (e: Exception) {
                    app.parley.android.ui.components.Toasts.show("There's no maps app on this phone.")
                }
            }.padding(12.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(Modifier.size(40.dp).clip(CircleShape).background(fg.copy(alpha = 0.10f)), contentAlignment = Alignment.Center) { Icon(Lucide.mapPin, fg, size = 20.dp, stroke = 1.9f) }
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Txt(if (live) "Live location" else info.optString("place").ifBlank { "Location" }, P.type.callout, color = fg, maxLines = 2, weight = FontWeight.Medium)
                if (live) Txt(if (active) "Live until ${When.clock(until)}" else "Live location ended", P.type.caption.copy(fontWeight = FontWeight.Normal), color = meta)
                if (!lat.isNaN()) Txt("%.4f, %.4f".format(lat, lng), P.type.caption.copy(fontWeight = FontWeight.Normal), color = meta)
            }
        }
        if (m.mine && active) {
            Box(
                Modifier.fillMaxWidth().padding(top = 6.dp).clip(RoundedCornerShape(12.dp)).background(fg.copy(alpha = 0.07f)).press {
                    app.parley.android.data.LiveLocationService.stop(context, m.id)
                }.padding(vertical = 10.dp),
                contentAlignment = Alignment.Center,
            ) { Txt("Stop sharing", P.type.callout, color = P.colors.destructive, weight = FontWeight.Medium) }
        }
        Box(Modifier.align(Alignment.End).padding(top = 4.dp, end = 4.dp)) { MetaRow(time, meta, ticks, m.edited) }
    }
}

/** A person shared into the chat: their name and photo; a tap opens their profile. */
@Composable
private fun ContactBlock(m: MessageRow, fg: Color, meta: Color, time: String, ticks: String?) {
    val repo = app.parley.android.ParleyApp.instance.repo
    val id = remember(m.metaJson) { try { org.json.JSONObject(m.metaJson).optString("contactId") } catch (e: Exception) { "" } }
    val person = remember(id) { repo.person(id) }
    val open = app.parley.android.ui.nav.LocalNav.current
    Column(Modifier.widthIn(min = 220.dp).padding(6.dp)) {
        Row(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(13.dp)).background(fg.copy(alpha = 0.07f)).press(enabled = id.isNotEmpty()) { open?.push(app.parley.android.ui.nav.Route.Person(id)) }.padding(10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            app.parley.android.ui.components.Avatar(person?.name ?: "", person?.hue ?: 0, person?.photo ?: "", 40.dp)
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Txt(person?.name ?: "A Parley contact", P.type.callout, color = fg, maxLines = 1, weight = FontWeight.Medium)
                if (person != null) Txt("@" + person.handle, P.type.caption.copy(fontWeight = FontWeight.Normal), color = meta, maxLines = 1)
            }
        }
        Box(Modifier.align(Alignment.End).padding(top = 4.dp, end = 4.dp)) { MetaRow(time, meta, ticks, m.edited) }
    }
}

/** A sticker stands on the chat itself, with no bubble: Parley's own (a looping animated WebP from the server) or a picture of
 * the sender's own (an encrypted file), with the time on a small pill beside it. */
@Composable
private fun StickerBubble(m: MessageRow, time: String, modifier: Modifier) {
    val c = P.colors
    val repo = app.parley.android.ParleyApp.instance.repo
    val info = remember(m.metaJson) { try { org.json.JSONObject(m.metaJson) } catch (e: Exception) { org.json.JSONObject() } }
    val src = info.optString("sticker").takeIf { it.isNotBlank() }?.let { "/stickers/$it.webp?r=16" } ?: m.media.firstOrNull()?.src ?: info.optString("src")
    val sprite = info.optString("sticker").isNotBlank()
    var drawable by remember(src) { mutableStateOf<android.graphics.drawable.Drawable?>(null) }
    var sheet by remember(src) { mutableStateOf<androidx.compose.ui.graphics.ImageBitmap?>(null) }
    LaunchedEffect(src) {
        if (src.isNullOrBlank()) return@LaunchedEffect
        kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
            try {
                val bytes = repo.engine.media(src)
                app.parley.android.data.Usage.mediaIn(app.parley.android.ParleyApp.instance, bytes.size.toLong())
                if (sprite) sheet = android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size)?.asImageBitmap()
                else drawable = if (android.os.Build.VERSION.SDK_INT >= 28) android.graphics.ImageDecoder.decodeDrawable(android.graphics.ImageDecoder.createSource(java.nio.ByteBuffer.wrap(bytes)))
                else android.graphics.drawable.BitmapDrawable(null, android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size))
            } catch (e: Exception) {}
        }
    }
    Column(modifier, horizontalAlignment = if (m.mine) Alignment.End else Alignment.Start) {
        Box(Modifier.size(150.dp), contentAlignment = Alignment.Center) {
            val d = drawable
            val img = sheet
            when {
                img != null -> StickerSprite(img, Modifier.size(150.dp))
                d != null -> androidx.compose.ui.viewinterop.AndroidView(
                    factory = { ctx -> android.widget.ImageView(ctx).apply { scaleType = android.widget.ImageView.ScaleType.FIT_CENTER } },
                    update = { v ->
                        v.setImageDrawable(d)
                        if (android.os.Build.VERSION.SDK_INT >= 28 && d is android.graphics.drawable.AnimatedImageDrawable) d.start()
                    },
                    modifier = Modifier.size(150.dp),
                )
                else -> app.parley.android.ui.components.Spinner(c.mutedForeground, 20.dp)
            }
        }
        Box(Modifier.offset(y = (-10).dp).padding(end = 2.dp)) { SoftStamp(time, if (m.mine) m.ticks else null, false) }
    }
}

/** One of Parley's stickers: its frames side by side in one picture (square each), stepped through at 83 ms a frame, as the
 * website plays them (components/parley/sticker-sprite.tsx). */
@Composable
fun StickerSprite(sheet: androidx.compose.ui.graphics.ImageBitmap, modifier: Modifier) {
    val frames = (sheet.width / sheet.height.coerceAtLeast(1)).coerceIn(1, 32)
    var frame by remember(sheet) { androidx.compose.runtime.mutableIntStateOf(0) }
    LaunchedEffect(sheet) {
        if (frames <= 1) return@LaunchedEffect
        while (true) {
            kotlinx.coroutines.delay(83)
            frame = (frame + 1) % frames
        }
    }
    androidx.compose.foundation.Canvas(modifier) {
        val side = sheet.height
        drawImage(
            sheet,
            srcOffset = androidx.compose.ui.unit.IntOffset(frame * side, 0),
            srcSize = androidx.compose.ui.unit.IntSize(side, side),
            dstSize = androidx.compose.ui.unit.IntSize(size.width.toInt(), size.height.toInt()),
            filterQuality = androidx.compose.ui.graphics.FilterQuality.High,
        )
    }
}

/** The text with every place the searched-for words appear marked, as a highlighter would. */

/**
 * A view once photo or video: never drawn in the chat. The one it was sent to taps it to open it, once; after that, and on the
 * sender's side once it has been opened, it says Opened.
 */
@Composable
private fun ViewOnceBlock(m: MessageRow, fg: Color, meta: Color, time: String, ticks: String?, onOpenMedia: (String) -> Unit) {
    val video = m.kind == "video"
    val what = if (video) "Video" else "Photo"
    val canOpen = !m.mine && !m.onceOpened
    Row(
        Modifier
            .then(if (canOpen) Modifier.press(scaleTo = 0.97f) { onOpenMedia("once:${m.id}:${if (video) "video" else "image"}") } else Modifier)
            .padding(start = 10.dp, end = 10.dp, top = 8.dp, bottom = 7.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        val ring = if (m.onceOpened) meta else fg
        Box(
            Modifier.size(26.dp).clip(CircleShape).then(if (m.onceOpened) Modifier.border(1.4.dp, ring.copy(alpha = 0.7f), CircleShape) else Modifier.background(ring)),
            contentAlignment = Alignment.Center,
        ) { OnceMark(if (m.onceOpened) ring else if (m.mine) P.colors.bubbleOut else P.colors.bubbleIn, 12.sp) }
        Spacer(Modifier.width(8.dp))
        Txt(
            if (m.onceOpened) "Opened" else what,
            P.type.callout,
            color = if (m.onceOpened) meta else fg,
            weight = if (m.onceOpened) null else FontWeight.SemiBold,
        )
        Spacer(Modifier.width(12.dp))
        MetaRow(time, meta, ticks, false)
    }
}

/** An event: its name, when and where, how many are going, and Going / Maybe / Can't go (sealed answers, taken back by tapping again). */
@Composable
private fun EventBlock(m: MessageRow, fg: Color, meta: Color, time: String, ticks: String?) {
    val repo = ParleyApp.instance.repo
    val scope = androidx.compose.runtime.rememberCoroutineScope()
    val version by repo.version(m.chatId).collectAsState(0L)
    var e by remember(m.id) { mutableStateOf(repo.engine.event(m.id)) }
    LaunchedEffect(version, m.metaJson) { e = repo.engine.event(m.id) }
    val ev = e ?: return BodyWithMeta(previewText("event", ""), fg, meta, time, ticks, false, Modifier.padding(horizontal = 12.dp, vertical = 6.dp))
    val day = java.text.SimpleDateFormat("EEE d MMM", java.util.Locale.getDefault())
    Column(Modifier.widthIn(min = 250.dp).padding(6.dp)) {
        Row(Modifier.fillMaxWidth().clip(RoundedCornerShape(13.dp)).background(fg.copy(alpha = 0.07f)).padding(12.dp), verticalAlignment = Alignment.Top) {
            Column(Modifier.size(44.dp).clip(RoundedCornerShape(11.dp)).background(fg.copy(alpha = 0.10f)), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                Txt(java.text.SimpleDateFormat("MMM", java.util.Locale.getDefault()).format(java.util.Date(ev.startsAt)).uppercase(), P.type.caption, color = meta)
                Txt(java.text.SimpleDateFormat("d", java.util.Locale.getDefault()).format(java.util.Date(ev.startsAt)), P.type.headline, color = fg)
            }
            Spacer(Modifier.width(12.dp))
            Column(Modifier.weight(1f)) {
                Txt(ev.title, P.type.callout, color = fg, weight = FontWeight.SemiBold, maxLines = 3)
                val whenText = day.format(java.util.Date(ev.startsAt)) + ", " + When.clock(ev.startsAt) + if (ev.endsAt > 0) " to " + When.clock(ev.endsAt) else ""
                Txt(whenText, P.type.caption.copy(fontWeight = FontWeight.Normal), color = meta)
                if (ev.place.isNotBlank()) Txt(ev.place, P.type.caption.copy(fontWeight = FontWeight.Normal), color = meta, maxLines = 2)
                if (ev.details.isNotBlank()) Txt(ev.details, P.type.caption.copy(fontWeight = FontWeight.Normal), color = fg.copy(alpha = 0.85f), maxLines = 4, modifier = Modifier.padding(top = 4.dp))
                val counts = listOfNotNull(
                    if (ev.going.isNotEmpty()) "${ev.going.size} going" else null,
                    if (ev.maybe.isNotEmpty()) "${ev.maybe.size} maybe" else null,
                ).joinToString(", ")
                if (counts.isNotEmpty()) Txt(counts, P.type.caption, color = fg, modifier = Modifier.padding(top = 4.dp))
            }
        }
        Row(Modifier.fillMaxWidth().padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf("yes" to "Going", "maybe" to "Maybe", "no" to "Can't go").forEach { (value, label) ->
                val on = ev.mine == value
                Box(
                    Modifier.weight(1f).clip(RoundedCornerShape(12.dp)).background(if (on) fg else fg.copy(alpha = 0.07f)).press {
                        scope.launch {
                            try { repo.engine.rsvp(m.id, if (on) null else value) } catch (x: Exception) { app.parley.android.ui.components.Toasts.show("Your answer couldn't be sent.") }
                            e = repo.engine.event(m.id)
                        }
                    }.padding(vertical = 9.dp),
                    contentAlignment = Alignment.Center,
                ) { Txt(label, P.type.footnote, color = if (on) (if (m.mine) P.colors.bubbleOut else P.colors.bubbleIn) else fg, weight = FontWeight.Medium) }
            }
        }
        Box(Modifier.align(Alignment.End).padding(top = 4.dp, end = 4.dp)) { MetaRow(time, meta, ticks, m.edited) }
    }
}


/** messages.tsx StatusQuoteThumb: the update's words on its colour, its picture, or a voice update's microphone. */
@Composable
internal fun StatusQuoteThumb(quote: org.json.JSONObject, modifier: Modifier) {
    val kind = quote.optString("kind")
    val coloured = kind == "text" || kind == "voice"
    val light = coloured && app.parley.android.ui.updates.isLightStatus(quote.optString("bg"))
    val ink = if (light) Color(0xFF1D1B18) else Color.White
    Box(modifier.clip(RoundedCornerShape(0.dp)).then(if (coloured) Modifier.background(app.parley.android.ui.updates.wash(quote.optString("bg"))) else Modifier.background(Color(0xFF12110F))), contentAlignment = Alignment.Center) {
        val thumb = quote.optString("thumb")
        when {
            kind == "text" -> Txt(quote.optString("text"), P.type.caption.copy(fontSize = 7.5.sp, lineHeight = 8.6.sp), color = ink, weight = FontWeight.Bold, maxLines = 4, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.padding(horizontal = 4.dp))
            thumb.startsWith("data:image") -> {
                val bmp = remember(thumb) { runCatching { val b = android.util.Base64.decode(thumb.substringAfter(","), android.util.Base64.DEFAULT); android.graphics.BitmapFactory.decodeByteArray(b, 0, b.size) }.getOrNull() }
                bmp?.let { androidx.compose.foundation.Image(it.asImageBitmap(), null, contentScale = androidx.compose.ui.layout.ContentScale.Crop, modifier = Modifier.matchParentSize()) }
                if (kind == "video") Icon(Lucide.play, Color.White, size = 14.dp, stroke = 2f, filled = true)
            }
            else -> Icon(when (kind) { "video" -> Lucide.video; "photo" -> Lucide.camera; else -> Lucide.mic }, ink, size = 16.dp, stroke = 2f)
        }
    }
}

/** messages.tsx StatusQuoteCard: whose update, its words or caption, and its little picture, over the reply. */
@Composable
internal fun StatusQuoteCard(quote: org.json.JSONObject, mine: Boolean, fg: Color) {
    val repo = app.parley.android.ParleyApp.instance.repo
    val me = repo.me.value
    val ownerId = quote.optString("ownerId")
    val owner = if (ownerId == me?.id) t("common.you") else repo.person(ownerId)?.name ?: t("thread.someone")
    val question = quote.optString("question")
    val kind = quote.optString("kind")
    val line = question.ifEmpty { quote.optString("text") }.ifEmpty { when (kind) { "video" -> t("thread.preview.video"); "photo" -> t("thread.preview.photo"); "voice" -> t("status.tile.voice"); else -> "" } }
    val hue = repo.person(ownerId)?.hue ?: me?.hue ?: 0
    Row(
        Modifier.padding(bottom = 6.dp).widthIn(min = 200.dp).fillMaxWidth().heightIn(min = 54.dp).clip(RoundedCornerShape(10.dp)).background(fg.copy(alpha = if (mine) 0.12f else 0.06f))
            .height(androidx.compose.foundation.layout.IntrinsicSize.Min),
    ) {
        Box(Modifier.width(3.dp).fillMaxHeight().clip(CircleShape).background(androidx.compose.ui.graphics.Brush.verticalGradient(app.parley.android.ui.theme.hueColors(hue).toList())))
        Column(Modifier.weight(1f).padding(horizontal = 10.dp, vertical = 6.dp), verticalArrangement = Arrangement.Center) {
            Txt(if (question.isNotEmpty()) t("thread.statusAnswer", "name" to owner) else t("thread.statusQuote", "name" to owner), P.type.caption.copy(fontSize = 12.5.sp), color = fg, weight = FontWeight.SemiBold, maxLines = 1)
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                val icon = if (question.isNotEmpty()) Lucide.messageCircleQuestion else when (kind) { "video" -> Lucide.video; "photo" -> Lucide.camera; "voice" -> Lucide.mic; else -> null }
                icon?.let { Icon(it, fg.copy(alpha = 0.8f), size = 12.dp, stroke = 2f) }
                Txt(line, P.type.caption.copy(fontSize = 12.5.sp), color = fg.copy(alpha = 0.8f), maxLines = 1)
            }
        }
        StatusQuoteThumb(quote, Modifier.width(46.dp).fillMaxHeight())
    }
}

/** messages.tsx StatusMentionCard: someone named this person in their update; its little picture, who and what, and View. */
@Composable
internal fun StatusMentionCard(quote: org.json.JSONObject, mine: Boolean, fg: Color) {
    val repo = app.parley.android.ParleyApp.instance.repo
    val ownerId = quote.optString("ownerId")
    val owner = repo.person(ownerId)?.name?.substringBefore(' ') ?: t("thread.someone")
    val kind = quote.optString("kind")
    val line = quote.optString("text").ifEmpty { when (kind) { "video" -> t("thread.preview.video"); "photo" -> t("thread.preview.photo"); "voice" -> t("status.tile.voice"); else -> "" } }
    Column(Modifier.padding(bottom = 4.dp).widthIn(min = 220.dp).clip(RoundedCornerShape(14.dp)).background(fg.copy(alpha = if (mine) 0.09f else 0.05f))) {
        Row(Modifier.padding(8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            StatusQuoteThumb(quote, Modifier.width(44.dp).height(64.dp).clip(RoundedCornerShape(10.dp)))
            Column(Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    Icon(Lucide.atSign, fg.copy(alpha = 0.75f), size = 12.dp, stroke = 2.4f)
                    Txt(t("thread.statusMention.label"), P.type.caption.copy(fontSize = 12.sp), color = fg.copy(alpha = 0.75f), weight = FontWeight.SemiBold)
                }
                Txt(if (mine) t("thread.statusMention.mine") else t("thread.statusMention.theirs", "name" to owner), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 19.sp), color = fg, weight = FontWeight.SemiBold, modifier = Modifier.padding(top = 2.dp))
                if (line.isNotEmpty()) Txt(line, P.type.caption.copy(fontSize = 12.5.sp), color = fg.copy(alpha = 0.75f), maxLines = 1, modifier = Modifier.padding(top = 2.dp))
            }
        }
    }
}


private val PLAN_LINK = Regex("https?://([^\\s/]+)/plan/([A-Za-z0-9_-]{22})#k=([A-Za-z0-9_-]{43})")

/** messages.tsx planIn: a plan's link on Parley's own site in a message's words: its id, key, and the link as written. */
internal fun planIn(body: String): Triple<String, String, String>? {
    val m = PLAN_LINK.find(body) ?: return null
    val host = m.groupValues[1]
    val ours = runCatching { android.net.Uri.parse(app.parley.android.BuildConfig.SERVER).host }.getOrNull()
    if (host != ours && host != "parleymessenger.com") return null
    return Triple(m.groupValues[2], m.groupValues[3], m.value)
}

/** plan-card.tsx PlanCard: the plan's cover, name and time, how many are going, and Open plan (its page, in the browser). */
@Composable
internal fun PlanCardBlock(id: String, key: String, link: String, mine: Boolean, fg: Color) {
    val repo = app.parley.android.ParleyApp.instance.repo
    val context = androidx.compose.ui.platform.LocalContext.current
    val live by androidx.compose.runtime.produceState<String?>(null, id) {
        while (true) {
            val got = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.engine.openPlan(id, key) }
            if (got.isNotEmpty()) value = got
            kotlinx.coroutines.delay(30_000)
        }
    }
    val ready = live?.takeIf { it.startsWith("{") }?.let { runCatching { org.json.JSONObject(it) }.getOrNull() }
    val lost = live == "gone" || live == "badKey"
    val plan = ready?.optJSONObject("plan")
    val off = ready?.optBoolean("cancelled") == true
    Column(
        Modifier.padding(bottom = 6.dp).width(310.dp).clip(RoundedCornerShape(14.dp)).background(fg.copy(alpha = if (mine) 0.09f else 0.05f))
            .press(enabled = !lost, scaleTo = 0.985f) { runCatching { context.startActivity(android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(link))) } },
    ) {
        if (plan != null) {
            val times = plan.optJSONArray("times")
            val fixed = if (plan.isNull("fixed")) -1 else plan.optInt("fixed", -1)
            val at = times?.optJSONObject(if (fixed >= 0) fixed else if (times.length() == 1) 0 else -1)?.optLong("start")
            Column(
                Modifier.fillMaxWidth().height(156.dp).planCoverOf(plan.optInt("cover")).graphicsLayer { if (off) alpha = 0.82f }.padding(start = 14.dp, end = 14.dp, bottom = 12.dp),
                verticalArrangement = Arrangement.Bottom,
            ) {
                val shade = androidx.compose.ui.graphics.Shadow(Color.Black.copy(alpha = 0.28f), androidx.compose.ui.geometry.Offset(0f, 1f), 24f)
                Txt(if (at != null) app.parley.android.ui.chats.dayWords(at) + " · " + app.parley.android.data.Fmt.clock(at) else t("chats.plan.finding"), P.type.footnote.copy(fontSize = 12.5.sp, shadow = shade), color = Color.White.copy(alpha = 0.9f), weight = FontWeight.SemiBold, maxLines = 1)
                Txt(plan.optString("title"), P.type.title.copy(fontSize = 20.sp, lineHeight = 22.4.sp, letterSpacing = (-0.36).sp, shadow = shade, textDecoration = if (off) androidx.compose.ui.text.style.TextDecoration.LineThrough else null), color = Color.White.copy(alpha = if (off) 0.8f else 1f), weight = FontWeight.Bold, maxLines = 2)
            }
        } else Box(Modifier.fillMaxWidth().height(156.dp).background(fg.copy(alpha = 0.06f)), contentAlignment = Alignment.Center) {
            if (lost) Icon(Lucide.calendarOff, fg.copy(alpha = 0.5f), size = 26.dp, stroke = 1.6f)
        }
        Row(Modifier.fillMaxWidth().height(32.dp).padding(start = 12.dp, end = 12.dp, bottom = 7.dp), verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            val news = plan?.optJSONArray("news")?.let { a -> a.optJSONObject(a.length() - 1) }?.takeIf { System.currentTimeMillis() - it.optLong("at") < 3 * 86_400_000L }?.optString("text")
            Txt(
                when { lost -> t("chats.plan.goneTitle"); plan == null -> " "; off -> t("chats.plan.off"); news != null -> news; else -> t("chats.plan.going", "count" to (ready?.optInt("going") ?: 0)) },
                P.type.caption.copy(fontSize = 12.sp, lineHeight = 13.sp), color = fg.copy(alpha = if (news != null && !off) 0.9f else 0.7f), weight = if (news != null && !off) FontWeight.Medium else null, maxLines = 1, modifier = Modifier.weight(1f),
            )
            if (!lost) Row(verticalAlignment = Alignment.CenterVertically) {
                Txt(t("chats.plan.open"), P.type.caption.copy(fontSize = 12.sp, lineHeight = 13.sp), color = fg.copy(alpha = 0.85f), weight = FontWeight.SemiBold)
                Icon(Lucide.chevronRight, fg.copy(alpha = 0.85f), size = 13.dp, stroke = 2.4f)
            }
        }
    }
}

private fun Modifier.planCoverOf(cover: Int): Modifier = with(app.parley.android.ui.chats.PlanLook) { this@planCoverOf.cover(cover) }
