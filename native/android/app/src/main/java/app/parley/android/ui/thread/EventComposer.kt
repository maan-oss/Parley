package app.parley.android.ui.thread

import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.unit.dp
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Field
import app.parley.android.ui.components.PrimaryButton
import app.parley.android.ui.components.SectionLabel
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.settings.Group
import app.parley.android.ui.settings.SettingRow
import app.parley.android.ui.settings.SettingsPage
import app.parley.android.ui.theme.P
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

/**
 * A new event, as the website's event sheet (event-sheet.tsx) makes it, in its words: a name, the day and time it starts (the
 * same date and time card as Schedule message), an end if it has one, where, and what it's about. Begun from a time in a message
 * (a chip, Chips.kt), the name and the time come filled in.
 */
@Composable
fun EventComposer(nav: Navigator, chatId: String, draftTitle: String = "", draftAt: Long = 0L) {
    val repo = ParleyApp.instance.repo
    val context = LocalContext.current
    val opened = remember { System.currentTimeMillis() }
    var title by remember { mutableStateOf(draftTitle.take(120)) }
    var place by remember { mutableStateOf("") }
    var details by remember { mutableStateOf("") }
    // The next whole hour at least half an hour away, unless a message named the time.
    var starts by remember { mutableLongStateOf(if (draftAt > opened) draftAt else Math.ceil((opened + 1_800_000).toDouble() / 3_600_000).toLong() * 3_600_000) }
    var ends by remember { mutableLongStateOf(0L) }
    val day = SimpleDateFormat("EEE d MMM", Locale.getDefault())
    fun pick(at: Long, done: (Long) -> Unit) {
        val cal = Calendar.getInstance().apply { timeInMillis = at }
        android.app.DatePickerDialog(context, { _, y, m, d ->
            cal.set(y, m, d)
            android.app.TimePickerDialog(context, { _, h, min ->
                cal.set(Calendar.HOUR_OF_DAY, h)
                cal.set(Calendar.MINUTE, min)
                done(cal.timeInMillis)
            }, cal.get(Calendar.HOUR_OF_DAY), cal.get(Calendar.MINUTE), android.text.format.DateFormat.is24HourFormat(context)).show()
        }, cal.get(Calendar.YEAR), cal.get(Calendar.MONTH), cal.get(Calendar.DAY_OF_MONTH)).show()
    }
    SettingsPage(nav, t("thread.event.new")) {
        Field(title, { if (it.length <= 120) title = it }, t("thread.event.title"), Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp), ime = ImeAction.Next)
        androidx.compose.foundation.layout.Box(Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 8.dp)) {
            app.parley.android.ui.updates.DateTimeCard(starts, opened, opened + 2L * 365 * 86_400_000 - 86_400_000) { starts = it; if (ends != 0L && ends <= it) ends = 0L }
        }
        Group {
            SettingRow(Lucide.clock, t("thread.event.ends"), if (ends > 0) day.format(Date(ends)) + ", " + app.parley.android.data.Fmt.clock(ends) else "", last = true) {
                pick(if (ends > 0) ends else starts + 3_600_000) { if (it > starts) ends = it else Toasts.show(t("thread.event.endsBefore")) }
            }
        }
        Field(place, { if (it.length <= 200) place = it }, t("thread.event.place"), Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp), ime = ImeAction.Next)
        Field(details, { if (it.length <= 1000) details = it }, t("thread.event.details"), Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp), ime = ImeAction.Done)
        PrimaryButton(t("thread.event.send"), Modifier.fillMaxWidth().padding(16.dp), enabled = title.isNotBlank()) {
            if (starts < System.currentTimeMillis()) return@PrimaryButton Toasts.show(t("thread.event.past"))
            val ok = try { repo.engine.sendEvent(chatId, title.trim(), starts, ends, place.trim(), details.trim()); true } catch (e: Exception) { false }
            if (ok) nav.pop() else Toasts.show(t("errors.network"))
        }
    }
}
