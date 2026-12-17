package app.parley.android.ui.thread

import app.parley.android.ui.remembered
import android.graphics.Bitmap
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.produceState
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.LinkAnnotation
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.TextLinkStyles
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.unit.dp
import app.parley.android.ParleyApp
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.theme.P
import org.json.JSONObject

/** A web link's card, as the sender's server fetched it and sealed it into the message (lib/types.ts LinkPreview). */
class LinkCardInfo(val url: String, val title: String, val description: String, val site: String, val image: String, val w: Int, val h: Int)

fun linkCardOf(metaJson: String): LinkCardInfo? = try {
    val p = JSONObject(metaJson).optJSONObject("preview")
    val url = p?.optString("url").orEmpty()
    if (p == null || !(url.startsWith("https://", true) || url.startsWith("http://", true))) null
    else LinkCardInfo(url, p.optString("title"), p.optString("description"), p.optString("site"), p.optString("image"), p.optInt("w"), p.optInt("h"))
} catch (e: Exception) { null }

/** Where the web links are in some words (http and https, as the website finds them: lib/message-meta.ts). */
private val LINK = Regex("https?://[^\\s<>\"]+", RegexOption.IGNORE_CASE)

fun linkRanges(body: String): List<IntRange> {
    val out = mutableListOf<IntRange>()
    if (!body.contains("http", ignoreCase = true)) return out
    for (m in LINK.findAll(body)) {
        var url = m.value
        while (url.isNotEmpty()) {
            val last = url.last()
            url = when {
                last in ".,;:!?'" -> url.dropLast(1)
                last == ')' && url.count { it == '(' } < url.count { it == ')' } -> url.dropLast(1)
                last == ']' && '[' !in url -> url.dropLast(1)
                else -> break
            }
        }
        if (url.substringAfter("://").isNotEmpty()) out += m.range.first until m.range.first + url.length
    }
    return out
}

/**
 * Words with their links made tappable (underlined, opened in the browser), the people they mention in bold (tapping one opens
 * them), and, when searching, the found words marked.
 */
fun linked(body: String, find: String, mentions: List<Mention> = emptyList(), tone: (Mention) -> Color? = { null }, chips: List<Chip> = emptyList(), onChip: (Chip) -> Unit = {}, onMention: (String) -> Unit = {}): AnnotatedString {
    val needle = find.trim()
    val links = linkRanges(body)
    if (needle.isEmpty() && links.isEmpty() && mentions.isEmpty() && chips.isEmpty()) return AnnotatedString(body)
    return buildAnnotatedString {
        append(body)
        // A date, time or amount (Chips.kt): tappable, its dotted line drawn under it by BodyWithMeta.
        for ((i, chip) in chips.withIndex()) {
            if (links.any { it.first < chip.end && chip.start <= it.last }) continue
            addLink(LinkAnnotation.Clickable("chip:$i", TextLinkStyles(SpanStyle())) { onChip(chip) }, chip.start, chip.end)
        }
        for (r in links) addLink(LinkAnnotation.Url(body.substring(r), TextLinkStyles(SpanStyle(textDecoration = TextDecoration.Underline))), r.first, r.last + 1)
        // Each mention where it is written, longest label first, so "@Ben Pinto" isn't read as "@Ben Pin".
        val taken = mutableListOf<IntRange>()
        val lower = body.lowercase()
        for (m in mentions) {
            var at = lower.indexOf(m.label.lowercase())
            while (at >= 0) {
                val range = at until at + m.label.length
                val after = lower.getOrElse(range.last + 1) { ' ' }
                if (!(after.isLetterOrDigit() || after == '_') && taken.none { it.first <= range.last && range.first <= it.last } && links.none { it.first <= range.last && range.first <= it.last }) {
                    taken += range
                    val style = SpanStyle(fontWeight = FontWeight.SemiBold, color = tone(m) ?: Color.Unspecified)
                    if (m.id == EVERYONE) addStyle(style, range.first, range.last + 1)
                    else addLink(LinkAnnotation.Clickable("mention:" + m.id, TextLinkStyles(style)) { onMention(m.id) }, range.first, range.last + 1)
                }
                at = lower.indexOf(m.label.lowercase(), at + 1)
            }
        }
        if (needle.isNotEmpty()) {
            var at = body.indexOf(needle, ignoreCase = true)
            while (at >= 0) {
                addStyle(SpanStyle(background = Color(0x80FFD54F)), at, at + needle.length)
                at = body.indexOf(needle, at + needle.length, ignoreCase = true)
            }
        }
    }
}

/**
 * The card at the top of a message with a link, as WhatsApp draws it: a wide picture over the site and title, or a small one
 * beside them when the page's picture is small or tall. Tapping it opens the link.
 */
@Composable
fun LinkCard(card: LinkCardInfo, fg: Color, muted: Color, modifier: Modifier = Modifier) {
    val uri = LocalUriHandler.current
    val wide = card.image.isNotEmpty() && card.w >= 300 && card.w >= card.h
    val picture by produceState<Bitmap?>(null, card.image) { if (card.image.isNotEmpty()) value = ParleyApp.instance.repo.picture(card.image, 900) }
    val host = card.site.ifEmpty { card.url.substringAfter("://").substringBefore('/').removePrefix("www.") }
    Column(
        modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(fg.copy(alpha = 0.07f)).press(scaleTo = 0.98f) { try { uri.openUri(card.url) } catch (e: Exception) {} },
    ) {
        if (wide) {
            val ratio = (card.w.toFloat() / card.h.coerceAtLeast(1)).coerceIn(1.2f, 2f)
            Box(Modifier.fillMaxWidth().aspectRatio(ratio).background(fg.copy(alpha = 0.06f))) {
                picture?.let { Image(it.remembered(), null, Modifier.fillMaxWidth().aspectRatio(ratio), contentScale = ContentScale.Crop) }
            }
        }
        Row(Modifier.padding(10.dp), verticalAlignment = Alignment.CenterVertically) {
            if (!wide && card.image.isNotEmpty()) {
                Box(Modifier.size(58.dp).clip(RoundedCornerShape(8.dp)).background(fg.copy(alpha = 0.06f))) {
                    picture?.let { Image(it.remembered(), null, Modifier.size(58.dp), contentScale = ContentScale.Crop) }
                }
                Spacer(Modifier.width(10.dp))
            }
            Column(Modifier.weight(1f)) {
                if (card.title.isNotEmpty()) Txt(card.title, P.type.subhead, color = fg, weight = FontWeight.SemiBold, maxLines = 2)
                if (card.description.isNotEmpty()) Txt(card.description, P.type.footnote, color = muted, maxLines = 2)
                Txt(host, P.type.caption.copy(fontWeight = FontWeight.Normal), color = muted, maxLines = 1)
            }
        }
    }
}
