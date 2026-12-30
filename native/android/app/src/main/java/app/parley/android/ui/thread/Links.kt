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
import app.parley.android.data.LinkCheck
import app.parley.android.data.t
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
    val wide = card.image.isNotEmpty() && card.w >= 300 && card.w >= card.h
    val picture by produceState<Bitmap?>(null, card.image) { if (card.image.isNotEmpty()) value = ParleyApp.instance.repo.picture(card.image, 900) }
    val host = card.site.ifEmpty { card.url.substringAfter("://").substringBefore('/').removePrefix("www.") }
    Column(
        modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(app.parley.android.ui.theme.shade(fg, 0.07f)).press(scaleTo = 0.98f) { LinkGuard.open(card.url, true) },
    ) {
        if (wide) {
            val ratio = (card.w.toFloat() / card.h.coerceAtLeast(1)).coerceIn(1.2f, 2f)
            Box(Modifier.fillMaxWidth().aspectRatio(ratio).background(app.parley.android.ui.theme.shade(fg, 0.06f))) {
                picture?.let { Image(it.remembered(), null, Modifier.fillMaxWidth().aspectRatio(ratio), contentScale = ContentScale.Crop) }
            }
        }
        Row(Modifier.padding(10.dp), verticalAlignment = Alignment.CenterVertically) {
            if (!wide && card.image.isNotEmpty()) {
                Box(Modifier.size(58.dp).clip(RoundedCornerShape(8.dp)).background(app.parley.android.ui.theme.shade(fg, 0.06f))) {
                    picture?.let { Image(it.remembered(), null, Modifier.size(58.dp), contentScale = ContentScale.Crop) }
                }
                Spacer(Modifier.width(10.dp))
            }
            Column(Modifier.weight(1f)) {
                if (card.title.isNotEmpty()) Txt(card.title, P.type.subhead, color = fg, weight = FontWeight.SemiBold, maxLines = 2)
                if (card.description.isNotEmpty()) Txt(card.description, P.type.footnote, color = muted, maxLines = 2)
                // A home page is often titled with the site's own name: it is said once, and the address stands in its place.
                Txt(if (host.equals(card.title.trim(), ignoreCase = true)) card.url.substringAfter("://").substringBefore('/').removePrefix("www.") else host, P.type.caption.copy(fontWeight = FontWeight.Normal), color = muted, maxLines = 1)
            }
        }
    }
}


/** Whether links in these messages open at once (an accepted chat) or say where they go first (a request). */
val LocalTrustLinks = androidx.compose.runtime.staticCompositionLocalOf { true }

/**
 * Opening a link from a message. Its address is read first, on the phone (data/LinkCheck.kt, the website's own rules): one that borrows
 * a bank's or an app's name, hides its letters or its site, or hands over an app file says so, with the reasons, before it opens
 * (link-browser.tsx). A shortened link, or one from someone whose request hasn't been accepted, shows where it goes. Anything
 * else opens at once.
 */
object LinkGuard {
    /** The site a link goes to, without "www.". */
    fun hostOf(url: String): String = runCatching { android.net.Uri.parse(if (url.contains("://")) url else "https://$url").host.orEmpty() }.getOrDefault("").removePrefix("www.").lowercase()

    private fun words(s: LinkCheck.Signal): String = when (s.code) {
        "lookalike" -> t("thread.linkCheck.lookalike", "brand" to s.brand, "host" to s.host)
        "userinfo" -> t("thread.linkCheck.userinfo", "host" to s.host)
        else -> t("thread.linkCheck." + s.code)
    }

    fun open(url: String, trusted: Boolean) {
        val full = if (url.contains("://")) url else "https://$url"
        // A Parley call link opens here, not in a browser.
        app.parley.android.ui.calls.callLinkToken(full)?.let { return app.parley.android.ui.calls.callLobby(it) }
        val signs = LinkCheck.signals(full)
        val level = LinkCheck.verdict(signs)
        val short = signs.any { it.code == "short" }
        if (trusted && level == "safe" && !short) return launch(full)
        app.parley.android.ui.components.Sheets.show(null) { close -> Question(full, signs, level, short, close) }
    }

    @Composable
    internal fun Question(full: String, signs: List<LinkCheck.Signal>, level: String, short: Boolean, close: () -> Unit) {
        val c = P.colors
        val danger = level == "danger"
        val warns = level != "safe"
        val amber = if (c.dark) Color(0xFFFCD34D) else Color(0xFFB45309)
        val tone = if (danger) c.danger else if (warns) amber else c.foreground
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Box(Modifier.size(62.dp).clip(androidx.compose.foundation.shape.CircleShape).background(tone.copy(alpha = if (warns) 0.14f else 0.07f)), contentAlignment = Alignment.Center) {
                app.parley.android.ui.icons.Icon(if (warns) app.parley.android.ui.icons.Lucide.shieldAlert else app.parley.android.ui.icons.Lucide.link2, tone, size = 29.dp, stroke = 1.8f)
            }
            val centre = androidx.compose.ui.text.style.TextAlign.Center
            Txt(t(if (danger) "thread.linkCheck.danger" else if (warns) "thread.linkCheck.caution" else "thread.link.title"), P.type.title.copy(fontSize = 20.sp, lineHeight = 26.sp), align = centre, modifier = Modifier.padding(top = 14.dp))
            Txt(hostOf(full).ifEmpty { full }, P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), color = c.mutedForeground, align = centre, maxLines = 2, modifier = Modifier.padding(top = 3.dp))
            Column(Modifier.fillMaxWidth().padding(top = 18.dp, bottom = 22.dp), verticalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(10.dp)) {
                val why = signs.filter { it.weight >= 2 }.map(::words).ifEmpty { listOf(t(if (short) "thread.linkCheck.short" else "thread.link.stranger")) }
                for (line in why) Row(horizontalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(10.dp)) {
                    if (warns) Box(Modifier.padding(top = 7.dp).size(6.dp).clip(androidx.compose.foundation.shape.CircleShape).background(tone))
                    Txt(line, P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), align = if (warns) null else centre, modifier = Modifier.weight(1f))
                }
            }
            // Going back is the button; opening it anyway is there, but quiet.
            if (warns) {
                app.parley.android.ui.components.PrimaryButton(t("thread.linkCheck.goBack"), Modifier.fillMaxWidth()) { close() }
                Box(Modifier.padding(top = 6.dp).fillMaxWidth().height(48.dp).press { close(); launch(full) }, contentAlignment = Alignment.Center) { Txt(t("thread.linkCheck.open"), P.type.body.copy(fontSize = 15.sp), color = if (danger) c.danger else c.mutedForeground, weight = FontWeight.Medium) }
            } else {
                app.parley.android.ui.components.PrimaryButton(t("thread.link.open"), Modifier.fillMaxWidth()) { close(); launch(full) }
                Spacer(Modifier.height(8.dp))
                app.parley.android.ui.components.SecondaryButton(t("common.cancel"), Modifier.fillMaxWidth()) { close() }
            }
        }
    }

    private fun launch(url: String) {
        runCatching { app.parley.android.ParleyApp.instance.startActivity(android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url)).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
    }
}
