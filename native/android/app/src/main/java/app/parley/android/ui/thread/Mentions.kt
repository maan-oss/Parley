package app.parley.android.ui.thread

import app.parley.android.data.t
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.unit.dp
import app.parley.android.ParleyApp
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Divider
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import org.json.JSONObject
import uniffi.parley_core.Person

// Mentions in groups, as the website makes them (lib/message-meta.ts): "@Full Name" of someone in the group, or "@everyone"
// (also "@all") from an admin. They travel sealed in the message's meta, so only the group sees who was named.

/** A mention in a message's words: the label shown ("@Ben Pinto") and who it names ("everyone" for all). */
class Mention(val label: String, val id: String, val hue: Int)

const val EVERYONE = "everyone"

/** The word being typed after an @ at the end of the words, if any ("" just after the @). */
fun mentionQuery(text: String): String? = Regex("(^|\\s)@([^\\s@]{0,32})$").find(text)?.groupValues?.get(2)

/** The people the words name, and whether they name everyone (only when allowed). Longest names first. */
fun mentionsIn(text: String, members: List<Person>, allowEveryone: Boolean): Pair<List<String>, Boolean> {
    val lower = text.lowercase()
    val ids = mutableListOf<String>()
    for (p in members.sortedByDescending { it.name.length }) {
        if (p.name.isBlank()) continue
        val label = "@" + p.name.lowercase()
        var at = lower.indexOf(label)
        while (at >= 0) {
            val before = if (at == 0) ' ' else lower[at - 1]
            val after = lower.getOrElse(at + label.length) { ' ' }
            if ((before.isWhitespace() || before in "(\"'“") && !(after.isLetterOrDigit() || after == '_')) { ids += p.id; break }
            at = lower.indexOf(label, at + 1)
        }
    }
    val all = allowEveryone && Regex("(^|\\s)@(everyone|all)(?![\\p{L}\\p{N}_])", RegexOption.IGNORE_CASE).containsMatchIn(text)
    return ids.distinct() to all
}

/** The mentions a received message carries, as labels to mark in its words (longest first). */
fun mentionLabels(metaJson: String): List<Mention> {
    if (!metaJson.contains("mention")) return emptyList()
    val meta = try { JSONObject(metaJson) } catch (e: Exception) { return emptyList() }
    val out = mutableListOf<Mention>()
    meta.optJSONArray("mentions")?.let { ids ->
        for (k in 0 until ids.length()) {
            val p = ParleyApp.instance.repo.person(ids.optString(k)) ?: continue
            if (p.name.isNotBlank()) out += Mention("@" + p.name, p.id, p.hue)
        }
    }
    if (meta.optBoolean("mentionAll")) { out += Mention("@everyone", EVERYONE, 0); out += Mention("@all", EVERYONE, 0) }
    return out.sortedByDescending { it.label.length }
}

/** Who can be named while an @ is being typed in a group: the members whose name or username fits, and everyone for admins. */
@Composable
fun MentionList(query: String, members: List<Person>, canEveryone: Boolean, onPick: (String) -> Unit) {
    val c = P.colors
    val fits = members.filter { it.name.contains(query, ignoreCase = true) || it.handle.startsWith(query, ignoreCase = true) }.take(5)
    val everyone = canEveryone && ("everyone".startsWith(query, ignoreCase = true) || "all".startsWith(query, ignoreCase = true))
    if (fits.isEmpty() && !everyone) return
    Column(Modifier.fillMaxWidth().padding(bottom = 6.dp).clip(RoundedCornerShape(18.dp)).background(c.card).border(0.5.dp, c.border, RoundedCornerShape(18.dp))) {
        if (everyone) {
            Row(Modifier.fillMaxWidth().press(scaleTo = 0.99f) { onPick("everyone") }.padding(horizontal = 12.dp, vertical = 9.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(34.dp).clip(CircleShape).background(c.muted), contentAlignment = Alignment.Center) { Icon(Lucide.users, c.foreground, size = 18.dp) }
                Spacer(Modifier.width(10.dp))
                Column(Modifier.weight(1f)) {
                    Txt("@everyone", P.type.bodyMedium)
                    Txt(t("thread.mention.everyone"), P.type.footnote, color = c.mutedForeground)
                }
            }
            if (fits.isNotEmpty()) Divider(start = 56.dp)
        }
        fits.forEachIndexed { k, p ->
            Row(Modifier.fillMaxWidth().press(scaleTo = 0.99f) { onPick(p.name) }.padding(horizontal = 12.dp, vertical = 9.dp), verticalAlignment = Alignment.CenterVertically) {
                Avatar(p.name, p.hue, p.photo, 34.dp)
                Spacer(Modifier.width(10.dp))
                Column(Modifier.weight(1f)) {
                    Txt(p.name, P.type.bodyMedium, maxLines = 1)
                    if (p.handle.isNotEmpty()) Txt("@" + p.handle, P.type.footnote, color = c.mutedForeground, maxLines = 1)
                }
            }
            if (k < fits.lastIndex) Divider(start = 56.dp)
        }
    }
}
