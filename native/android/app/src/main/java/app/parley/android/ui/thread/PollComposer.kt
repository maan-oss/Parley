package app.parley.android.ui.thread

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
fun PollComposer(nav: Navigator, chatId: String) {
    val repo = ParleyApp.instance.repo
    var question by remember { mutableStateOf("") }
    val options = remember { mutableStateListOf("", "") }
    var multi by remember { mutableStateOf(false) }
    val filled = options.map { it.trim() }.filter { it.isNotEmpty() }
    val ready = question.isNotBlank() && filled.size >= 2 && filled.size == filled.toSet().size
    SettingsPage(nav, "New poll") {
        SectionLabel("Question")
        Field(question, { if (it.length <= 255) question = it }, "Ask a question", Modifier.fillMaxWidth().padding(horizontal = 16.dp), ime = ImeAction.Next)
        SectionLabel("Options")
        options.forEachIndexed { k, text ->
            Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp), verticalAlignment = Alignment.CenterVertically) {
                Field(
                    text,
                    { v ->
                        options[k] = v.take(100)
                        if (k == options.lastIndex && v.isNotBlank() && options.size < 12) options.add("")
                    },
                    "Option ${k + 1}",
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
        Group { ToggleRow("Let people choose more than one", on = multi, last = true) { multi = it } }
        Txt("The poll and every vote are encrypted: only the people in this chat can see them.", P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp, vertical = 4.dp))
        PrimaryButton("Send poll", Modifier.fillMaxWidth().padding(16.dp), enabled = ready) {
            val ok = try { repo.engine.sendPoll(chatId, question, filled, multi); true } catch (e: Exception) { false }
            if (ok) nav.pop() else Toasts.show("The poll couldn't be sent.")
        }
    }
}
