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
import androidx.compose.ui.unit.sp
import androidx.compose.foundation.layout.height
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
fun linked(body: String, find: String, mentions: List<Mention> = emptyList(), tone: (Mention) -> Color? = { null }, chips: List<Chip> = emptyList(), onChip: (Chip) -> Unit = {}, trusted: Boolean = true, onMention: (String) -> Unit = {}): AnnotatedString {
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
        // A link opens through LinkGuard: straight away, unless it looks unusual or came from someone not yet accepted, when it
        // first says where it really goes.
        for (r in links) addLink(LinkAnnotation.Clickable("url:" + r.first, TextLinkStyles(SpanStyle(textDecoration = TextDecoration.Underline))) { LinkGuard.open(body.substring(r), trusted) }, r.first, r.last + 1)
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
        modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(fg.copy(alpha = 0.07f)).press(scaleTo = 0.98f) { LinkGuard.open(card.url, true) },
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


/**
 * Opening a link from a message, as a careful messenger does (WhatsApp's "unusual characters" check): a link that looks like
 * one place but may go to another (a name made of mixed alphabets or written in xn-- form, a bare number address, a link
 * shortener, a sign-in page on a lookalike) or one from someone whose request hasn't been accepted, first shows where it goes,
 * the site's name large, with Open link and Cancel. Anything else opens at once.
 */
/** Whether links in these messages open at once (an accepted chat) or say where they go first (a request). */
val LocalTrustLinks = androidx.compose.runtime.staticCompositionLocalOf { true }

object LinkGuard {
    private val SHORTENERS = setOf("bit.ly", "tinyurl.com", "t.co", "goo.gl", "is.gd", "ow.ly", "buff.ly", "rb.gy", "cutt.ly", "shorturl.at", "tiny.cc", "s.id", "rebrand.ly")

    /** The site a link goes to, without "www.". */
    fun hostOf(url: String): String = runCatching { android.net.Uri.parse(if (url.contains("://")) url else "https://$url").host.orEmpty() }.getOrDefault("").removePrefix("www.").lowercase()

    /** Why a link needs a second look, or null when it reads as what it is. */
    fun unusual(url: String): Boolean {
        val host = hostOf(url)
        if (host.isEmpty()) return true
        if (host.split('.').any { it.startsWith("xn--") }) return true
        if (Regex("^\\d{1,3}(\\.\\d{1,3}){3}$").matches(host) || host.startsWith("[")) return true
        if (host in SHORTENERS) return true
        // Letters from more than one alphabet in one name (a Cyrillic "а" among Latin letters, say).
        val scripts = host.filter { it.isLetter() }.map { Character.UnicodeScript.of(it.code) }.toSet()
        if (scripts.size > 1) return true
        if (url.contains('@') && url.substringBefore('@').contains("://")) return true
        return false
    }

    fun open(url: String, trusted: Boolean) {
        val full = if (url.contains("://")) url else "https://$url"
        if (trusted && !unusual(full)) return launch(full)
        val host = hostOf(full)
        app.parley.android.ui.components.Sheets.show(app.parley.android.data.t("thread.link.title")) { close ->
            val c = app.parley.android.ui.theme.P.colors
            androidx.compose.foundation.layout.Column(androidx.compose.ui.Modifier.padding(start = 20.dp, end = 20.dp, bottom = 20.dp)) {
                app.parley.android.ui.components.Txt(app.parley.android.data.t("thread.link.goesTo"), app.parley.android.ui.theme.P.type.footnote, color = c.mutedForeground)
                app.parley.android.ui.components.Txt(host.ifEmpty { full }, app.parley.android.ui.theme.P.type.title.copy(fontSize = 22.sp, lineHeight = 27.sp), weight = androidx.compose.ui.text.font.FontWeight.SemiBold, modifier = androidx.compose.ui.Modifier.padding(top = 2.dp))
                app.parley.android.ui.components.Txt(full, app.parley.android.ui.theme.P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 4, modifier = androidx.compose.ui.Modifier.padding(top = 6.dp))
                app.parley.android.ui.components.Txt(
                    app.parley.android.data.t(if (unusual(full)) "thread.link.unusual" else "thread.link.stranger"),
                    app.parley.android.ui.theme.P.type.subhead.copy(fontSize = 14.5.sp, lineHeight = 20.sp), modifier = androidx.compose.ui.Modifier.padding(top = 14.dp),
                )
                androidx.compose.foundation.layout.Spacer(androidx.compose.ui.Modifier.height(18.dp))
                app.parley.android.ui.components.PrimaryButton(app.parley.android.data.t("thread.link.open"), androidx.compose.ui.Modifier.fillMaxWidth()) { close(); launch(full) }
                androidx.compose.foundation.layout.Spacer(androidx.compose.ui.Modifier.height(8.dp))
                app.parley.android.ui.components.SecondaryButton(app.parley.android.data.t("common.cancel"), androidx.compose.ui.Modifier.fillMaxWidth()) { close() }
            }
        }
    }

    private fun launch(url: String) {
        runCatching { app.parley.android.ParleyApp.instance.startActivity(android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url)).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
    }
}
