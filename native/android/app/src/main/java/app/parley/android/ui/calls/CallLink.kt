package app.parley.android.ui.calls

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.Segmented
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.settings.Toggle
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

/** call-link-store.ts linkUrl: the page a call link opens. */
fun callLinkUrl(token: String) = "https://parleymessenger.com/call-link/$token"

/** The links made on this phone (call-link-store.ts rememberLink): the server keeps only a fingerprint, so the link lives here. */
object KnownLinks {
    private val prefs get() = ParleyApp.instance.getSharedPreferences("call-links", android.content.Context.MODE_PRIVATE)
    fun remember(linkId: String, url: String) = prefs.edit().putString(linkId, url).apply()
    fun read(linkId: String): String? = prefs.getString(linkId, null)
}

/**
 * call-link.tsx CallLinkSheet: a new link (video or voice, how long it works, whether people wait to be let in), then the link
 * made, with Copy link and Send. `linkId`: an existing link from the log, shown as made.
 */
fun callLinkSheet(linkId: String? = null, media: String = "video", expiresAt: Long = 0L) {
    val repo = ParleyApp.instance.repo
    Sheets.show(if (linkId == null) t("calls.link.new") else if (media == "video") t("calls.link.videoTitle") else t("calls.link.voiceTitle")) { close ->
        val c = P.colors
        var made by remember { mutableStateOf(linkId?.let { Triple(it, media, expiresAt) }) }
        val scope = rememberCoroutineScope()
        var kind by remember { mutableStateOf("video") }
        var lasts by remember { mutableStateOf("day") }
        var approval by remember { mutableStateOf(false) }
        var creating by remember { mutableStateOf(false) }
        // Made, the form gives way to the link in the same drawer, which goes to its new height after it rather than jumping.
        androidx.compose.animation.Crossfade(made, animationSpec = androidx.compose.animation.core.tween(180), label = "link") { shown ->
        if (shown != null) { LinkMade(shown.first, shown.second, shown.third); return@Crossfade }
        val card = RoundedCornerShape(22.dp)
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Segmented(listOf("video" to t("calls.video"), "voice" to t("calls.voice")), kind) { kind = it }
            Column(Modifier.fillMaxWidth().glass(c, card).padding(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 14.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Lucide.clock3, c.mutedForeground, size = 17.dp, stroke = 1.8f)
                    Spacer(Modifier.width(8.dp))
                    Txt(t("calls.link.lasts"), P.type.body.copy(fontSize = 15.sp))
                }
                Row(Modifier.padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    for ((k, label) in listOf("day" to t("calls.link.lastsDay"), "week" to t("calls.link.lastsWeek"))) {
                        val on = lasts == k
                        Box(
                            Modifier.height(36.dp).clip(CircleShape).then(if (on) Modifier.metal(c, CircleShape) else Modifier.background(c.foreground.copy(alpha = 0.065f))).press(scaleTo = 0.96f) { lasts = k }.padding(horizontal = 14.dp),
                            contentAlignment = Alignment.Center,
                        ) { Txt(label, P.type.subhead.copy(fontSize = 14.sp), color = if (on) c.metalText else c.foreground, weight = FontWeight.Medium) }
                    }
                }
            }
            Row(Modifier.fillMaxWidth().glass(c, card).press(scaleTo = 0.99f) { approval = !approval }.padding(horizontal = 16.dp, vertical = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                Icon(Lucide.shieldCheck, c.mutedForeground, size = 17.dp, stroke = 1.8f)
                Spacer(Modifier.width(8.dp))
                Txt(t("calls.approval.title"), P.type.body.copy(fontSize = 15.sp), maxLines = 1, modifier = Modifier.weight(1f))
                Toggle(approval)
            }
            Spacer(Modifier.height(4.dp))
            Button(if (creating) t("calls.link.creating") else t("calls.link.create"), Modifier.fillMaxWidth(), icon = Lucide.link2, enabled = !creating) {
                creating = true
                scope.launch {
                    val plan = JSONObject()
                    if (lasts == "week") plan.put("expiresAt", System.currentTimeMillis() + 7 * 86_400_000L)
                    val res = repo.action("newCallLink", JSONArray().put(kind).put(approval).put(JSONObject.NULL).put(plan).toString())
                    creating = false
                    val token = res?.optString("token").orEmpty()
                    val id = res?.optString("linkId").orEmpty()
                    if (token.isEmpty() || id.isEmpty()) return@launch Toasts.show(t("errors.network"))
                    KnownLinks.remember(id, callLinkUrl(token))
                    made = Triple(id, kind, res!!.optLong("expiresAt"))
                }
            }
        }
        }
    }
}

/** The link once made: whose it is and until when it works, the link itself, Copy link and Send. */
@Composable
private fun LinkMade(linkId: String, media: String, expiresAt: Long) {
    val c = P.colors
    val context = androidx.compose.ui.platform.LocalContext.current
    val url = KnownLinks.read(linkId)
    Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(48.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.link2, c.metalText, size = 21.dp, stroke = 1.9f) }
            Spacer(Modifier.width(14.dp))
            Column {
                Txt(t("calls.link.yours"), P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold)
                if (expiresAt > 0) Txt(t("calls.link.detailWorksOn", "date" to Fmt.date(expiresAt)), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground)
            }
        }
        if (url == null) {
            Txt(t("calls.link.madeElsewhere"), P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 19.sp), color = c.mutedForeground)
            return@Column
        }
        Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(18.dp)).padding(horizontal = 16.dp, vertical = 12.dp)) {
            Txt(t("calls.link.field"), P.type.caption.copy(fontSize = 12.sp), color = c.mutedForeground, weight = FontWeight.SemiBold)
            Txt(url, P.type.subhead.copy(fontSize = 14.sp, lineHeight = 20.sp), maxLines = 2, modifier = Modifier.padding(top = 2.dp))
        }
        url.let { callLinkToken(it) }?.let { token -> Button(t("calls.link.joinCall"), Modifier.fillMaxWidth(), icon = if (media == "video") app.parley.android.ui.icons.Glyphs.video else app.parley.android.ui.icons.Glyphs.phone) { callLobby(token) } }
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Button(t("calls.link.copy"), Modifier.weight(1f), app.parley.android.ui.components.ButtonKind.Glass, icon = Lucide.copy) {
                (context.getSystemService(android.content.Context.CLIPBOARD_SERVICE) as android.content.ClipboardManager).setPrimaryClip(android.content.ClipData.newPlainText("link", url))
                Toasts.show(t("calls.link.copied"))
            }
            Button(t("calls.link.sendInChat"), Modifier.weight(1f), app.parley.android.ui.components.ButtonKind.Glass, icon = Lucide.send) {
                val text = if (media == "video") t("calls.link.messageVideo", "url" to url) else t("calls.link.messageVoice", "url" to url)
                context.startActivity(android.content.Intent.createChooser(android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra(android.content.Intent.EXTRA_TEXT, text), t("calls.link.sendTo")).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK))
            }
        }
    }
}
