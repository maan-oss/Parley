package app.parley.android.ui.calls

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.calls.CallPermissions
import app.parley.android.calls.GroupCalls
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

// call-link-lobby.tsx: what a call link opens. Whose call it is, who is in it now, when it starts if it is set for a time, and Join.

private fun firstOf(name: String) = name.substringBefore(' ')

/** A Parley call link's token, or null for any other address. */
fun callLinkToken(url: String): String? {
    val u = runCatching { android.net.Uri.parse(url) }.getOrNull() ?: return null
    val home = runCatching { android.net.Uri.parse(System.getProperty("parley.server") ?: app.parley.android.BuildConfig.SERVER).host }.getOrNull()
    val host = u.host?.removePrefix("www.") ?: return null
    if (u.scheme != "https" && u.scheme != "http" || host != "parleymessenger.com" && host != home) return null
    return u.pathSegments.takeIf { it.size == 2 && it[0] == "call-link" }?.get(1)?.takeIf { it.isNotBlank() }
}

fun callLobby(token: String) {
    val repo = ParleyApp.instance.repo
    Sheets.show(null) { close ->
        val scope = rememberCoroutineScope()
        var view by remember { mutableStateOf<JSONObject?>(null) }
        var unread by remember { mutableStateOf(false) }
        var joining by remember { mutableStateOf(false) }
        // Who is in the call is kept fresh while it is looked at.
        LaunchedEffect(Unit) {
            while (true) {
                val now = repo.action("peekCallLink", JSONArray().put(token).toString())
                if (now?.has("state") == true) { view = now; unread = false } else if (view == null) unread = true
                if (now != null && now.optString("state") != "open" && now.has("state")) break
                delay(if (unread) 2_500 else 5_000)
            }
        }
        Column(Modifier.fillMaxWidth().padding(start = 24.dp, end = 24.dp, top = 8.dp, bottom = 24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            val v = view
            when {
                v == null -> Box(Modifier.fillMaxWidth().height(220.dp), contentAlignment = Alignment.Center) {
                    if (unread) Txt(t("errors.network"), P.type.body.copy(fontSize = 15.sp), color = P.colors.mutedForeground, align = TextAlign.Center) else Spinner(P.colors.mutedForeground, 26.dp)
                }
                v.optString("state") != "open" -> Over(v, close)
                else -> Open(v, joining) {
                    if (joining) return@Open
                    val video = v.optString("media") == "video"
                    CallPermissions.ask(video) { ok ->
                        if (!ok) return@ask Toasts.show(t(if (video) "calls.end.permission" else "calls.native.needMic"))
                        joining = true
                        scope.launch {
                            val res = repo.action("openCallLink", JSONArray().put(token).toString())
                            joining = false
                            val id = res?.optString("linkId").orEmpty()
                            if (id.isEmpty()) return@launch Toasts.show(app.parley.android.ui.settings.failText(res))
                            KnownLinks.remember(id, callLinkUrl(token))
                            close()
                            val by = v.optJSONObject("creator")
                            GroupCalls.enterLink(id, titleOf(v), by?.optString("name").orEmpty(), by?.optInt("hue") ?: 210, video)
                        }
                    }
                }
            }
        }
    }
}

private fun titleOf(v: JSONObject) = if (v.optBoolean("mine")) t("calls.lobby.yours") else t("calls.lobby.theirs", "name" to v.optJSONObject("creator")?.optString("name").orEmpty())

@Composable
private fun Open(v: JSONObject, joining: Boolean, join: () -> Unit) {
    val c = P.colors
    val by = v.optJSONObject("creator") ?: JSONObject()
    val video = v.optString("media") == "video"
    val mine = v.optBoolean("mine")
    val first = firstOf(by.optString("name"))
    val now = System.currentTimeMillis()
    val starts = v.optLong("startsAt")
    val locked = v.optBoolean("locked") && !mine
    val asks = v.optBoolean("approval") && !mine
    Box {
        Avatar(by.optString("name"), by.optInt("hue"), by.optString("photo").takeIf { it != "null" }.orEmpty(), 92.dp)
        Box(Modifier.align(Alignment.BottomEnd).offset(5.dp, 3.dp).size(34.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) {
            Icon(if (video) Glyphs.video else Glyphs.phone, c.metalText, size = 17.dp, stroke = 2f)
        }
    }
    Txt(t(if (video) "calls.link.videoTitle" else "calls.link.voiceTitle"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, weight = FontWeight.Medium, modifier = Modifier.padding(top = 18.dp))
    Txt(titleOf(v), P.type.title.copy(fontSize = 23.sp, lineHeight = 28.sp), weight = FontWeight.Bold, align = TextAlign.Center, modifier = Modifier.padding(top = 2.dp))
    val people = v.optJSONArray("inCall") ?: JSONArray()
    val names = (0 until people.length()).map { firstOf(people.getJSONObject(it).optString("name")) }
    Row(Modifier.padding(top = 12.dp), verticalAlignment = Alignment.CenterVertically) {
        for (i in 0 until minOf(4, people.length())) {
            val p = people.getJSONObject(i)
            Avatar(p.optString("name"), p.optInt("hue"), p.optString("photo").takeIf { it != "null" }.orEmpty(), 26.dp, Modifier.offset(x = (-7 * i).dp))
        }
        if (people.length() > 0) Spacer(Modifier.size((10 - 7 * (minOf(4, people.length()) - 1)).coerceAtLeast(0).dp, 1.dp))
        Txt(
            when {
                v.optBoolean("full") -> t("calls.lobby.full", "count" to v.optInt("max"))
                names.isEmpty() -> t("calls.lobby.nobody")
                names.size == 1 -> t("calls.lobby.one", "name" to names[0])
                names.size == 2 -> t("calls.lobby.two", "first" to names[0], "second" to names[1])
                else -> t("calls.lobby.more", "first" to names[0], "second" to names[1], "count" to names.size - 2)
            },
            P.type.body.copy(fontSize = 14.5.sp, lineHeight = 20.sp), align = TextAlign.Center,
        )
    }
    // Set for a time: shown until a little after it starts.
    if (starts > now - 30 * 60_000L) Row(
        Modifier.padding(top = 18.dp).fillMaxWidth().glass(c, RoundedCornerShape(20.dp), shadow = false).padding(horizontal = 14.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        Icon(Lucide.calendarClock, c.mutedForeground, size = 20.dp, stroke = 1.9f)
        Txt(t("calls.lobby.startsTitle"), P.type.body.copy(fontSize = 15.sp), modifier = Modifier.weight(1f))
        Txt(app.parley.android.ui.thread.reminderWhen(starts, now), P.type.body.copy(fontSize = 15.sp, fontFeatureSettings = "tnum"), weight = FontWeight.SemiBold)
    }
    if (locked) Said(Lucide.lock, t("calls.lobby.locked", "name" to first))
    else if (asks) Said(null, t("calls.lobby.needsApproval", "name" to first))
    Button(
        t(if (joining) "calls.lobby.joining" else if (asks) "calls.lobby.askToJoin" else if (starts > now) "calls.lobby.joinNow" else "calls.link.joinCall"),
        Modifier.padding(top = 22.dp).fillMaxWidth(), icon = if (video) Glyphs.video else Glyphs.phone, enabled = !locked && !v.optBoolean("full"), busy = joining,
    ) { join() }
}

@Composable
private fun Said(icon: LineIcon?, words: String) = Row(Modifier.padding(top = 14.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
    if (icon != null) Icon(icon, P.colors.mutedForeground, size = 15.dp, stroke = 2.2f, modifier = Modifier.padding(top = 3.dp))
    Txt(words, P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 19.sp), color = P.colors.mutedForeground, align = TextAlign.Center)
}

/** A link that no longer works, and why. */
@Composable
private fun Over(v: JSONObject, close: () -> Unit) {
    val who = v.optString("creatorName").takeIf { it.isNotBlank() && it != "null" }?.let { firstOf(it) }
    val (title, text) = when (v.optString("state")) {
        "expired" -> t("calls.lobby.expiredTitle") to (who?.let { t("calls.lobby.expiredAny", "name" to it) } ?: t("calls.lobby.expiredAnyAnon"))
        "ended" -> t("calls.lobby.revokedTitle") to (who?.let { t("calls.lobby.revokedText", "name" to it) } ?: t("calls.lobby.revokedTextAnon"))
        else -> t("calls.lobby.invalidTitle") to t("calls.lobby.invalidText")
    }
    Icon(Lucide.link2Off, P.colors.mutedForeground, size = 40.dp, stroke = 1.6f, modifier = Modifier.padding(top = 12.dp))
    Txt(title, P.type.headline.copy(fontSize = 19.sp, lineHeight = 25.sp), weight = FontWeight.SemiBold, align = TextAlign.Center, modifier = Modifier.padding(top = 16.dp))
    Txt(text, P.type.body.copy(fontSize = 14.5.sp, lineHeight = 20.sp), color = P.colors.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(top = 6.dp))
    Button(t("common.done"), Modifier.padding(top = 22.dp).fillMaxWidth(), ButtonKind.Glass) { close() }
}
