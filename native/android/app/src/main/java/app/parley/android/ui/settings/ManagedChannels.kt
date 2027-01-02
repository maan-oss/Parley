package app.parley.android.ui.settings

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.offset
import androidx.compose.runtime.Composable
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

// Settings > Chats > Your channels (channel-manage.tsx): every channel this person owns or helps run, each with a drawer to manage
// it from here: who can find it, its statistics, a poll, comments, and, for its owner, clearing its posts and deleting it.

internal suspend fun managedChannels(): List<JSONObject> = ParleyApp.instance.repo.action("managedChannels", "[]")?.optJSONArray("channels")?.let { a -> (0 until a.length()).map { a.getJSONObject(it) } }.orEmpty()

internal fun channelsSheet(nav: Navigator, list: MutableState<List<JSONObject>>) = Sheets.show(t("settings.chats.yourChannels")) { _ ->
    val c = P.colors
    Column(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, bottom = 24.dp)) {
        list.value.forEach { ch ->
            Row(Modifier.fillMaxWidth().press(scaleTo = 0.985f) { channelSheet(nav, list, ch.optString("id")) }.padding(horizontal = 8.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Avatar(ch.optString("name"), ch.optInt("hue"), "", 44.dp)
                Column(Modifier.weight(1f)) {
                    Txt(ch.optString("name"), P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.sp), weight = FontWeight.SemiBold, maxLines = 1)
                    Txt(t(if (ch.optString("role") == "owner") "settings.chats.channelOwner" else "settings.chats.channelAdmin") + " \u00b7 " + t("settings.chats.channelFollowers", "count" to Fmt.number(ch.optInt("followers"))), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 1)
                }
                Icon(Lucide.chevronRight, c.mutedForeground, size = 18.dp)
            }
        }
    }
}

private fun channelSheet(nav: Navigator, list: MutableState<List<JSONObject>>, id: String) {
    val name = list.value.firstOrNull { it.optString("id") == id }?.optString("name") ?: return
    val repo = ParleyApp.instance.repo
    Sheets.push(name) { close ->
        val ch = list.value.firstOrNull { it.optString("id") == id } ?: return@push
        val owner = ch.optString("role") == "owner"
        val open = ch.optString("visibility") == "discoverable"
        val scope = rememberCoroutineScope()
        fun run(action: String, args: JSONArray, done: String) = repo.scope.launch {
            val res = repo.action(action, args.toString())
            if (res?.optBoolean("ok") != true) return@launch Toasts.show(failText(res))
            Toasts.show(done)
            list.value = managedChannels()
        }
        fun go(to: Route) { Sheets.clear(); nav.push(to) }
        Column(Modifier.fillMaxWidth().padding(bottom = 16.dp)) {
            Group {
                SettingRow(Lucide.eye, t("settings.chats.channelType"), t(if (open) "channels.create.discoverable" else "channels.create.linkOnly"), chevron = false) { if (owner) run("setChannelVisibility", JSONArray().put(id).put(if (open) "link" else "discoverable"), t("settings.chats.channelSaved")) }
                SettingRow(Lucide.chartColumn, t("settings.chats.channelStats"), chevron = false) { go(Route.Channel(id)); app.parley.android.ui.updates.insights(id) }
                SettingRow(Lucide.listChecks, t("settings.chats.channelPoll"), chevron = false) { app.parley.android.ui.thread.pollSheet("", id) }
                SettingRow(Lucide.messageSquare, t("settings.chats.channelPermissions"), t(if (ch.optBoolean("comments")) "settings.chats.channelCommentsOn" else "settings.chats.channelCommentsOff"), chevron = false, last = true) { if (owner) run("setChannelComments", JSONArray().put(id).put(!ch.optBoolean("comments")), t("settings.chats.channelSaved")) }
            }
            if (owner) Group {
                SettingRow(Lucide.eraser, t("settings.chats.channelClear"), danger = true, chevron = false) {
                    Confirm.show(t("settings.chats.channelClearTitle"), t("settings.chats.channelClearText"), t("settings.chats.channelClear"), danger = true) { close(); run("clearChannelPosts", JSONArray().put(id), t("settings.chats.channelCleared")) }
                }
                SettingRow(Lucide.trash2, t("settings.chats.channelDelete"), danger = true, chevron = false, last = true) {
                    Confirm.show(t("settings.chats.channelDeleteTitle", "name" to name), t("settings.chats.channelDeleteText"), t("settings.chats.channelDelete"), danger = true) { close(); run("deleteChannelAction", JSONArray().put(id), t("settings.chats.channelDeleted")) }
                }
            }
        }
    }
}
