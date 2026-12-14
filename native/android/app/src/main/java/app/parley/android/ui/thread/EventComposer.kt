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

/** A new event: its name, when it starts (and ends), where, and anything more. Everyone in the chat can answer it. */
@Composable
fun EventComposer(nav: Navigator, chatId: String) {
    val repo = ParleyApp.instance.repo
    val context = LocalContext.current
    var title by remember { mutableStateOf("") }
    var place by remember { mutableStateOf("") }
    var details by remember { mutableStateOf("") }
    // Starts at the next whole hour; ends an hour later until changed.
    var starts by remember { mutableLongStateOf(Calendar.getInstance().apply { add(Calendar.HOUR_OF_DAY, 1); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0) }.timeInMillis) }
    var ends by remember { mutableLongStateOf(0L) }
    val day = SimpleDateFormat("EEE d MMM yyyy", Locale.getDefault())
    val clock = SimpleDateFormat("h:mm a", Locale.getDefault())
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
    SettingsPage(nav, "New event") {
        SectionLabel("Event")
        Field(title, { if (it.length <= 120) title = it }, "Event name", Modifier.fillMaxWidth().padding(horizontal = 16.dp), ime = ImeAction.Next)
        SectionLabel("When")
        Group {
            SettingRow(Lucide.calendarClock, "Starts", day.format(Date(starts)) + ", " + clock.format(Date(starts)).lowercase()) { pick(starts) { starts = it; if (ends != 0L && ends <= it) ends = 0L } }
            SettingRow(Lucide.clock, "Ends", if (ends > 0) day.format(Date(ends)) + ", " + clock.format(Date(ends)).lowercase() else "Add an end time", last = true) { pick(if (ends > 0) ends else starts + 3_600_000) { if (it > starts) ends = it else Toasts.show("The end has to be after the start.") } }
        }
        SectionLabel("Where and what")
        Field(place, { if (it.length <= 200) place = it }, "Place (optional)", Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp), ime = ImeAction.Next)
        Field(details, { if (it.length <= 1000) details = it }, "Details (optional)", Modifier.fillMaxWidth().padding(horizontal = 16.dp, vertical = 4.dp), ime = ImeAction.Done)
        Txt("The event and every answer are encrypted: only the people in this chat can see them.", P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 22.dp, vertical = 8.dp))
        PrimaryButton("Send event", Modifier.fillMaxWidth().padding(16.dp), enabled = title.isNotBlank()) {
            val ok = try { repo.engine.sendEvent(chatId, title, starts, ends, place, details); true } catch (e: Exception) { false }
            if (ok) nav.pop() else Toasts.show("The event couldn't be sent.")
        }
    }
}
