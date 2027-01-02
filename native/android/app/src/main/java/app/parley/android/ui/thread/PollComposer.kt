package app.parley.android.ui.thread

import androidx.compose.ui.unit.sp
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
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P

/** A new poll: a question, two to twelve options (a new empty one appears as the last is filled), one choice or several. */
internal fun pollSheet(chatId: String, channelId: String? = null, onPosted: () -> Unit = {}) = app.parley.android.ui.components.Sheets.show(t("thread.poll.new")) { close ->
    val repo = ParleyApp.instance.repo
    val c = P.colors
    var question by remember { mutableStateOf("") }
    val options = remember { mutableStateListOf("", "") }
    var multi by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(false) }
    // Asked to go with something missing: what is missing says so.
    var asked by remember { mutableStateOf(false) }
    val filled = options.map { it.trim() }.filter { it.isNotEmpty() }
    val twice = filled.size != filled.toSet().size
    val noQuestion = question.isBlank()
    val few = filled.size < 2
    val say: @Composable (Boolean) -> Unit = { on -> app.parley.android.ui.components.Folds(asked && on) { Txt(t("chats.plan.missing"), P.type.footnote.copy(fontSize = 13.5.sp), color = c.danger, weight = androidx.compose.ui.text.font.FontWeight.Medium, modifier = Modifier.padding(start = 16.dp, top = 6.dp)) } }
    androidx.compose.foundation.layout.Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 2.dp, bottom = 20.dp)) {
        Field(question, { if (it.length <= 255) question = it }, t("thread.poll.question"), Modifier.fillMaxWidth(), grows = true)
        say(noQuestion)
        Spacer(Modifier.height(14.dp))
        options.forEachIndexed { k, text ->
            Row(Modifier.fillMaxWidth().padding(bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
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
                if (options.size > 2 && text.isNotEmpty()) Icon(Lucide.x, c.mutedForeground, size = 18.dp, modifier = Modifier.padding(start = 4.dp).size(36.dp).press { options.removeAt(k) }.padding(9.dp))
            }
        }
        say(few && !noQuestion)
        app.parley.android.ui.settings.ToggleRow(t("thread.native.pollMulti"), on = multi, last = true) { multi = it }
        Spacer(Modifier.height(8.dp))
        app.parley.android.ui.components.Button(t("thread.poll.send"), Modifier.fillMaxWidth().height(50.dp), busy = busy) {
            if (noQuestion || few) { asked = true; return@Button }
            val said = filled.distinct()
            if (twice && said.size < 2) { asked = true; return@Button }
            // In a channel it is a post, which its followers vote in (channel-actions.ts postToChannel).
            if (channelId != null) return@Button run { busy = true; repo.scope.launch(kotlinx.coroutines.Dispatchers.Main) {
                val poll = org.json.JSONObject().put("question", question.trim()).put("options", org.json.JSONArray(said)).put("multi", multi).put("duration", org.json.JSONObject.NULL)
                val res = repo.action("postToChannel", org.json.JSONArray().put(channelId).put("").put(org.json.JSONObject.NULL).put(poll).toString())
                busy = false
                if (res?.optBoolean("ok") == true) { close(); onPosted() } else Toasts.show(app.parley.android.ui.settings.failText(res))
            }; Unit }
            val ok = try { repo.engine.sendPoll(chatId, question.trim(), said, multi); true } catch (e: Exception) { false }
            if (ok) close() else Toasts.show(t("thread.native.pollFailed"))
        }
    }
}
