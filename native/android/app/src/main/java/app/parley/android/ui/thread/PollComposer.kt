package app.parley.android.ui.thread

import kotlinx.coroutines.launch
import app.parley.android.data.t
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import app.parley.android.ParleyApp
import app.parley.android.ui.components.Field
import app.parley.android.ui.components.PrimaryButton
import app.parley.android.ui.components.SectionLabel
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.settings.Group
import app.parley.android.ui.settings.SettingsPage
import app.parley.android.ui.settings.ToggleRow
import app.parley.android.ui.theme.P

/** A new poll: a question, two to twelve options (a new empty one appears as the last is filled), one choice or several. */
@Composable
fun PollComposer(nav: Navigator, chatId: String, channelId: String? = null) {
    val scope = androidx.compose.runtime.rememberCoroutineScope()
    val repo = ParleyApp.instance.repo
    var question by remember { mutableStateOf("") }
    val options = remember { mutableStateListOf("", "") }
    var multi by remember { mutableStateOf(false) }
    val filled = options.map { it.trim() }.filter { it.isNotEmpty() }
    val ready = question.isNotBlank() && filled.size >= 2 && filled.size == filled.toSet().size
    SettingsPage(nav, t("thread.poll.new")) {
        SectionLabel(t("status.sticker.question"))
        Field(question, { if (it.length <= 255) question = it }, t("thread.poll.question"), Modifier.fillMaxWidth().padding(horizontal = 16.dp), ime = ImeAction.Next)
        SectionLabel(t("thread.native.pollOptions"))
        options.forEachIndexed { k, text ->
            Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                Field(
                    text,
                    { v ->
                        options[k] = v.take(100)
                        if (k == options.lastIndex && v.isNotBlank() && options.size < 12) options.add("")
                    },
                    t("thread.poll.option", "n" to k + 1),
                    Modifier.weight(1f),
                    ime = ImeAction.Next,
                )
                if (options.size > 2 && text.isNotEmpty()) {
                    Spacer(Modifier.width(6.dp))
                    Icon(Lucide.x, P.colors.mutedForeground, size = 18.dp, modifier = Modifier.size(36.dp).press { options.removeAt(k) }.padding(9.dp))
                }
            }
        }
        Spacer(Modifier.height(8.dp))
        Group { ToggleRow(t("thread.native.pollMulti"), on = multi, last = true) { multi = it } }
        // A channel is public: only a chat's poll is sealed.
        if (channelId == null) Txt(t("thread.native.pollPrivate"), P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp, vertical = 4.dp))
        PrimaryButton(t("thread.poll.send"), Modifier.fillMaxWidth().padding(16.dp), enabled = ready) {
            // In a channel it is a post, which its followers vote in (channel-actions.ts postToChannel).
            if (channelId != null) return@PrimaryButton run { scope.launch {
                val poll = org.json.JSONObject().put("question", question).put("options", org.json.JSONArray(filled)).put("multi", multi).put("duration", org.json.JSONObject.NULL)
                val res = repo.action("postToChannel", org.json.JSONArray().put(channelId).put("").put(org.json.JSONObject.NULL).put(poll).toString())
                if (res?.optBoolean("ok") == true) nav.swap(app.parley.android.ui.nav.Route.Channel(channelId)) else Toasts.show(app.parley.android.ui.settings.failText(res))
            }; Unit }
            val ok = try { repo.engine.sendPoll(chatId, question, filled, multi); true } catch (e: Exception) { false }
            if (ok) nav.pop() else Toasts.show(t("thread.native.pollFailed"))
        }
    }
}
