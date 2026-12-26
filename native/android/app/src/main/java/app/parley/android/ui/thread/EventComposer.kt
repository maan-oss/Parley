package app.parley.android.ui.thread

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.auth.FloatField
import app.parley.android.ui.components.Folds
import app.parley.android.ui.components.PrimaryButton
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.glass
import app.parley.android.ui.settings.ToggleRow
import app.parley.android.ui.theme.P
import app.parley.android.ui.updates.DateTimeCard

/**
 * A new event, as the website's event sheet (event-sheet.tsx) makes it, in its words: a name, the day and time it starts (the
 * same date and time card as Schedule message), an end if it has one, where, and what it's about. A drawer only as tall as what is
 * in it. Begun from a time in a message (a chip, Chips.kt), the name and the time come filled in.
 */
fun eventSheet(chatId: String, draftTitle: String = "", draftAt: Long = 0L) = Sheets.show(t("thread.event.new")) { close ->
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val opened = remember { System.currentTimeMillis() }
    val last = opened + 2L * 365 * 86_400_000 - 86_400_000
    var title by remember { mutableStateOf(draftTitle.take(120)) }
    var place by remember { mutableStateOf("") }
    var details by remember { mutableStateOf("") }
    // The next whole hour at least half an hour away, unless a message named the time.
    var starts by remember { mutableLongStateOf(if (draftAt > opened) draftAt else Math.ceil((opened + 1_800_000).toDouble() / 3_600_000).toLong() * 3_600_000) }
    var ends by remember { mutableLongStateOf(0L) }
    // How long it is stays as it is when the start is moved.
    var shownEnd by remember { mutableLongStateOf(starts + 3_600_000) }
    Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 6.dp, bottom = 20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        FloatField(title, { if (it.length <= 120) title = it }, t("thread.event.title"), capitalize = true)
        DateTimeCard(starts, opened, last) { at ->
            val by = at - starts
            starts = at
            shownEnd += by
            if (ends != 0L) ends = shownEnd
        }
        Column(Modifier.fillMaxWidth()) {
            Column(Modifier.fillMaxWidth().glass(c, androidx.compose.foundation.shape.RoundedCornerShape(22.dp))) {
                ToggleRow(t("thread.event.ends"), on = ends != 0L, last = true) { on -> ends = if (on) shownEnd else 0L }
            }
            Folds(ends != 0L) {
                Column(Modifier.padding(top = 12.dp)) {
                    DateTimeCard(shownEnd, starts, last + 86_400_000, id = "end") { at -> if (at > starts) { shownEnd = at; ends = at } else Toasts.show(t("thread.event.endsBefore")) }
                }
            }
        }
        FloatField(place, { if (it.length <= 200) place = it }, t("thread.event.place"), capitalize = true)
        FloatField(details, { if (it.length <= 1000) details = it }, t("thread.event.details"), lines = 2, ime = ImeAction.Default, capitalize = true)
        PrimaryButton(t("thread.event.send"), Modifier.fillMaxWidth().padding(top = 4.dp), enabled = title.isNotBlank()) {
            if (starts < System.currentTimeMillis()) return@PrimaryButton Toasts.show(t("thread.event.past"))
            val ok = try { repo.engine.sendEvent(chatId, title.trim(), starts, ends, place.trim(), details.trim()); true } catch (e: Exception) { false }
            if (ok) close() else Toasts.show(t("errors.network"))
        }
    }
}
