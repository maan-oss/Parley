package app.parley.android.ui.thread

import app.parley.android.ui.components.glass
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONObject
import uniffi.parley_core.ChatRow
import uniffi.parley_core.MessageRow
import java.util.Calendar

// reminders.tsx: "Remind me about this message". The server keeps when it is due and an opaque id; what it is about and the
// words its alert shows are sealed under the account's vault key, which only this person's own devices hold.

private const val MIN = 60_000L
private const val DAY = 86_400_000L

private fun sameDay(a: Long, b: Long): Boolean {
    val x = Calendar.getInstance().apply { timeInMillis = a }
    val y = Calendar.getInstance().apply { timeInMillis = b }
    return x.get(Calendar.YEAR) == y.get(Calendar.YEAR) && x.get(Calendar.DAY_OF_YEAR) == y.get(Calendar.DAY_OF_YEAR)
}

/** reminders.tsx reminderWhen: "9:00 PM", "Tomorrow, 9:00 AM", "14 Nov 2026, 9:00 AM". */
internal fun reminderWhen(at: Long, now: Long): String {
    val time = Fmt.clock(at)
    if (sameDay(at, now)) return time
    if (sameDay(at, now + DAY)) return t("chats.reminder.tomorrowAt", "time" to time)
    return t("chats.reminder.dayAt", "day" to Fmt.date(at), "time" to time)
}

/** The menu's words for a message with a reminder: "Reminder · Tomorrow, 9:00 AM". */
internal fun reminderMenuLabel(messageId: String): String {
    val r = ParleyApp.instance.repo.reminderOf(messageId) ?: return t("chats.reminder.menu")
    return t("chats.reminder.menuSet", "when" to reminderWhen(r.optLong("at"), System.currentTimeMillis()))
}

/** reminders.tsx messageAlert: who sent it and, with previews on, its words. In a group, the group's name too. */
private fun messageAlert(m: MessageRow, chat: ChatRow): Pair<String, String> {
    val repo = ParleyApp.instance.repo
    val name = if (m.mine) t("common.you") else m.senderName.split(" ").firstOrNull()?.takeIf { it.isNotBlank() } ?: t("common.unknown")
    val group = chat.kind != "direct"
    val previews = repo.settings.value.optJSONObject("notifications")?.optBoolean("previews", true) ?: true
    val text = app.parley.android.ui.chats.previewText(m.kind, m.body, m.metaJson)
    val body = when {
        previews && group -> t("chats.reminder.bodyIn", "name" to name, "chat" to chat.name, "text" to text)
        previews -> t("chats.reminder.body", "name" to name, "text" to text)
        m.mine && group -> t("chats.reminder.yoursIn", "chat" to chat.name)
        m.mine -> t("chats.reminder.yours")
        group -> t("chats.reminder.fromIn", "name" to name, "chat" to chat.name)
        else -> t("chats.reminder.from", "name" to name)
    }
    return t("chats.reminder.alertTitle") to body
}

/** reminders.tsx quickTimes: in an hour, tonight at eight (while it's still more than an hour away), tomorrow at nine. */
private fun quickTimes(now: Long): List<Triple<String, Long, LineIcon>> {
    val evening = Calendar.getInstance().apply { timeInMillis = now; set(Calendar.HOUR_OF_DAY, 20); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0) }.timeInMillis
    val morning = Calendar.getInstance().apply { timeInMillis = now; add(Calendar.DATE, 1); set(Calendar.HOUR_OF_DAY, 9); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0) }.timeInMillis
    return buildList {
        add(Triple("inHour", Math.ceil((now + 60 * MIN).toDouble() / MIN).toLong() * MIN, Lucide.clock3))
        if (evening > now + 75 * MIN) add(Triple("tonight", evening, Lucide.moon))
        add(Triple("tomorrow", morning, Lucide.sunrise))
    }
}

/** reminders.tsx RemindMessageSheet: in an hour, tonight, tomorrow, or a day and time picked. Setting it again moves it. */
internal fun remindSheet(m: MessageRow, chat: ChatRow, suggested: Long? = null, onEvent: (() -> Unit)? = null) {
    Sheets.show(t("chats.reminder.title")) { close ->
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val scope = rememberCoroutineScope()
        val list by repo.reminders.collectAsState()
        val current = list.lastOrNull { it.optJSONObject("content")?.optString("messageId") == m.id }
        val openedAt = remember { System.currentTimeMillis() }
        var picking by remember { mutableStateOf(false) }
        var at by remember { mutableStateOf(if (suggested != null && suggested > openedAt + MIN) suggested else Math.ceil((openedAt + 3 * 60 * MIN).toDouble() / (5 * MIN)).toLong() * 5 * MIN) }
        var busy by remember { mutableStateOf(false) }

        val set = { whenAt: Long ->
            val now = System.currentTimeMillis()
            if (whenAt < now + MIN || whenAt > now + 366 * DAY) Toasts.show(t("chats.reminder.badTime"))
            else if (!busy) {
                busy = true
                val (title, body) = messageAlert(m, chat)
                val content = JSONObject().put("v", 1).put("kind", "message").put("chatId", chat.id).put("messageId", m.id)
                    .put("title", title).put("body", body).put("url", "/chats/${chat.id}#m-${m.id}")
                scope.launch {
                    val id = current?.optString("id")?.takeIf { it.isNotEmpty() } ?: java.util.UUID.randomUUID().toString()
                    when (val failed = repo.setReminder(id, whenAt, content)) {
                        null -> { Toasts.show(t("chats.reminder.setFor", "when" to reminderWhen(whenAt, now))); close() }
                        "chats.reminderLocked" -> Toasts.show(t("errors.chats.reminderLocked"))
                        else -> Toasts.show(t(if (failed.contains('.')) "errors.$failed" else "errors.network"))
                    }
                    busy = false
                }
            }
        }

        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp)) {
            // What the reminder is for: the message, as a quote.
            val sender = if (m.mine) t("common.you") else m.senderName.ifBlank { t("common.unknown") }
            Row(
                Modifier.fillMaxWidth().padding(bottom = 12.dp).glass(c, RoundedCornerShape(18.dp), shadow = false).clip(RoundedCornerShape(18.dp)).padding(horizontal = 14.dp, vertical = 10.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Box(Modifier.padding(top = 2.dp).width(3.dp).height(36.dp).clip(RoundedCornerShape(2.dp)).background(c.foreground.copy(alpha = 0.25f)))
                Column(Modifier.weight(1f)) {
                    Txt(sender, P.type.caption.copy(fontSize = 13.sp, lineHeight = 17.sp), weight = FontWeight.SemiBold, maxLines = 1)
                    Txt(app.parley.android.ui.chats.previewText(m.kind, m.body, m.metaJson), P.type.body.copy(fontSize = 14.sp, lineHeight = 19.sp), color = c.mutedForeground, maxLines = 2)
                }
            }
            if (current != null) {
                Row(
                    Modifier.fillMaxWidth().padding(bottom = 12.dp).clip(RoundedCornerShape(16.dp)).background(c.freshInk.copy(alpha = 0.1f)).padding(horizontal = 16.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Icon(Lucide.alarmClock, c.freshInk, size = 17.dp, stroke = 2f)
                    Txt(t("chats.reminder.setFor", "when" to reminderWhen(current.optLong("at"), openedAt)), P.type.body.copy(fontSize = 14.5.sp), color = c.freshInk)
                }
            }
            Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp), shadow = false).clip(RoundedCornerShape(20.dp))) {
                // A time the message names (a chip in its words): that time, and an hour before it, in place of the quick times.
                val said = suggested?.takeIf { it > openedAt + MIN }
                if (said != null) {
                    TimeRow(Lucide.alarmClock, t("chats.reminder.atSaid"), reminderWhen(said, openedAt)) { set(said) }
                    if (said - 60 * MIN > openedAt + 5 * MIN) {
                        Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                        TimeRow(Lucide.alarmClock, t("chats.reminder.hourBefore"), reminderWhen(said - 60 * MIN, openedAt)) { set(said - 60 * MIN) }
                    }
                } else {
                    val rows = quickTimes(openedAt)
                    rows.forEachIndexed { i, (key, whenAt, icon) ->
                        if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                        val trailing = if (key == "inHour") Fmt.clock(whenAt) else reminderWhen(whenAt, openedAt)
                        TimeRow(icon, t("chats.reminder.$key"), trailing) { set(whenAt) }
                    }
                }
                if (onEvent != null) {
                    Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                    TimeRow(Lucide.calendarDays, t("chats.reminder.makeEvent"), null) { close(); onEvent() }
                }
                Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                TimeRow(Lucide.calendarClock, t("chats.reminder.custom"), null) { picking = !picking }
            }
            app.parley.android.ui.components.Folds(picking) {
                Column(Modifier.padding(top = 12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    app.parley.android.ui.updates.DateTimeCard(at, openedAt, openedAt + 365 * DAY) { at = it }
                    Button(t("chats.reminder.setAt", "when" to reminderWhen(at, openedAt)), Modifier.fillMaxWidth().height(48.dp), icon = Lucide.alarmClock, busy = busy) { set(at) }
                }
            }
            if (current != null) {
                Button(t("chats.reminder.remove"), Modifier.padding(top = 12.dp).fillMaxWidth().height(48.dp), ButtonKind.Danger, icon = Lucide.trash2) {
                    repo.unremind(current.optString("id"))
                    Toasts.show(t("chats.reminder.removed"))
                    close()
                }
            }
        }
    }
}

@Composable
internal fun TimeRow(icon: LineIcon, label: String, trailing: String?, onClick: () -> Unit) {
    val c = P.colors
    Row(
        Modifier.fillMaxWidth().heightIn(min = 56.dp).semantics { contentDescription = listOfNotNull(label, trailing).joinToString(", ") }
            .press(scaleTo = 0.99f, onClick = onClick).padding(horizontal = 16.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Icon(icon, c.mutedForeground, size = 19.dp, stroke = 1.9f)
        Txt(label, P.type.body.copy(fontSize = 15.5.sp), modifier = Modifier.weight(1f), maxLines = 1)
        if (trailing != null) Txt(trailing, P.type.body.copy(fontSize = 13.5.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, maxLines = 1)
    }
}
