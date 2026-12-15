package app.parley.android.ui.thread

import androidx.compose.animation.animateColorAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.chats.previewText
import app.parley.android.ui.components.PickMark
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONObject
import uniffi.parley_core.MessageRow
import java.util.Calendar

// An event in a chat, as messages.tsx EventCard draws it, with lib/events.ts for its times and Add to calendar, and
// reminders.tsx for its Remind me.

private const val MIN = 60_000L
private const val HOUR = 60 * MIN
private val EVENT_REMINDERS = listOf(0, 15, 60, 1440)

private fun beforeLabel(before: Int): String = when (before) {
    0 -> t("thread.event.remind.atTime")
    15 -> t("thread.event.remind.min15")
    60 -> t("thread.event.remind.hour1")
    else -> t("thread.event.remind.day1")
}

/** The times lib/events.ts works with: the first start, the end (0 for none) and how it repeats ("weekly", "monthly" or ""). */
private class EventTimes(val startsAt: Long, val endsAt: Long, val repeat: String) {
    /** The length of one time: to its end, or an hour when it has none. */
    val length: Long get() = if (endsAt > startsAt) endsAt - startsAt else HOUR

    private fun occurrence(n: Int): Long {
        if (repeat.isEmpty() || n == 0) return startsAt
        val d = Calendar.getInstance().apply { timeInMillis = startsAt }
        if (repeat == "weekly") {
            d.add(Calendar.DATE, 7 * n)
            return d.timeInMillis
        }
        val day = d.get(Calendar.DAY_OF_MONTH)
        d.set(Calendar.DAY_OF_MONTH, 1)
        d.add(Calendar.MONTH, n)
        d.set(Calendar.DAY_OF_MONTH, minOf(day, d.getActualMaximum(Calendar.DAY_OF_MONTH)))
        return d.timeInMillis
    }

    /** When it next starts: its start, or for one that repeats, the first time that hasn't ended yet. */
    fun next(now: Long): Long {
        if (repeat.isEmpty()) return startsAt
        val step = if (repeat == "weekly") 7 * 86_400_000L else 28 * 86_400_000L
        var n = if (now > startsAt) maxOf(0, ((now - startsAt) / step).toInt() - 1) else 0
        while (occurrence(n) + length <= now && n < 5000) n++
        return occurrence(n)
    }

    /** Over: it has ended and doesn't repeat. */
    fun past(now: Long): Boolean = repeat.isEmpty() && startsAt + length < now
}

private fun sameDay(a: Long, b: Long): Boolean {
    val x = Calendar.getInstance().apply { timeInMillis = a }
    val y = Calendar.getInstance().apply { timeInMillis = b }
    return x.get(Calendar.YEAR) == y.get(Calendar.YEAR) && x.get(Calendar.DAY_OF_YEAR) == y.get(Calendar.DAY_OF_YEAR)
}

/** reminders.tsx useEventReminder: sets (or moves) this person's reminder on the event, `before` minutes before it next starts. */
private suspend fun remindEvent(m: MessageRow, title: String, times: EventTimes, before: Int, currentId: String?, auto: Boolean = false): String? {
    val repo = ParleyApp.instance.repo
    val startsAt = times.next(System.currentTimeMillis())
    val at = startsAt - before * MIN
    if (at < System.currentTimeMillis() + 30_000) return "past"
    val previews = repo.settings.value.optJSONObject("notifications")?.optBoolean("previews", true) ?: true
    val time = Fmt.clock(startsAt)
    val body = when {
        before == 0 -> t("thread.event.remind.startsNow", "time" to time)
        before >= 1440 -> t("thread.event.remind.startsTomorrow", "time" to time)
        else -> t("thread.event.remind.startsAt", "time" to time)
    }
    val content = JSONObject().put("v", 1).put("kind", "event").put("chatId", m.chatId).put("messageId", m.id).put("before", before).put("auto", auto)
        .put("title", if (previews && title.isNotBlank()) title else t("thread.event.remind.alertTitle")).put("body", body)
        .put("url", "/chats/${m.chatId}#m-${m.id}")
    return repo.setReminder(currentId?.takeIf { it.isNotEmpty() } ?: java.util.UUID.randomUUID().toString(), at, content)
}

/**
 * messages.tsx EventCard: its name, day and time (and end), how it repeats, the time where its maker is when that differs, its
 * place and what it's about; then Going, Maybe and Can't go with their counts, who is going, and Join call, Remind me and Add to
 * calendar (or a line saying it has passed).
 */
@OptIn(ExperimentalLayoutApi::class)
@Composable
internal fun EventCard(m: MessageRow, fg: Color, meta: Color, time: String, ticks: String?) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val version by repo.version(m.chatId).collectAsState(0L)
    var e by remember(m.id) { mutableStateOf(repo.engine.event(m.id)) }
    LaunchedEffect(version, m.metaJson) { e = repo.engine.event(m.id) }
    val ev = e ?: return BodyWithMeta(previewText("event", ""), fg, meta, time, ticks, false, Modifier.padding(horizontal = 12.dp, vertical = 6.dp))
    val info = remember(m.metaJson) { runCatching { JSONObject(m.metaJson) }.getOrDefault(JSONObject()) }
    val times = EventTimes(ev.startsAt, ev.endsAt, info.optString("repeat"))
    var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(Unit) { while (true) { kotlinx.coroutines.delay(60_000); now = System.currentTimeMillis() } }
    val startsAt = times.next(now)
    val endsAt = startsAt + times.length
    val past = times.past(now)
    val reminders by repo.reminders.collectAsState()
    val reminder = reminders.lastOrNull { it.optJSONObject("content")?.optString("messageId") == m.id }
    val me = repo.me.value?.id
    val sending = m.waiting
    val line = P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp, fontWeight = FontWeight.Normal)

    Column(Modifier.padding(start = 12.dp, end = 12.dp, top = 9.dp, bottom = 6.dp).width(268.dp)) {
        Txt(ev.title, P.type.headline.copy(fontSize = 15.sp, lineHeight = 20.sp), color = fg, weight = FontWeight.SemiBold)
        Row(Modifier.padding(top = 6.dp).alpha(0.8f), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Icon(Lucide.calendarDays, fg, size = 13.dp, stroke = 2f)
            val end = when {
                ev.endsAt <= 0 -> ""
                sameDay(startsAt, endsAt) -> " – " + Fmt.clock(endsAt)
                else -> " – " + Fmt.date(endsAt) + " " + Fmt.clock(endsAt)
            }
            Txt(Fmt.date(startsAt) + "  " + Fmt.clock(startsAt) + end, line, color = fg)
        }
        if (times.repeat.isNotEmpty()) EventLine(Lucide.repeat2, t(if (times.repeat == "weekly") "thread.event.repeat.weekly" else "thread.event.repeat.monthly"), fg)
        // The time where its maker is, when that shows a different time from here.
        val zone = info.optString("tz")
        val here = java.util.TimeZone.getDefault()
        if (zone.isNotEmpty() && zone != here.id) {
            val theirs = runCatching { java.time.ZoneId.of(zone) }.getOrNull()
            val at = java.time.Instant.ofEpochMilli(startsAt)
            if (theirs != null && theirs.rules.getOffset(at) != here.toZoneId().rules.getOffset(at)) {
                val text = java.time.format.DateTimeFormatter.ofPattern(if (android.text.format.DateFormat.is24HourFormat(ParleyApp.instance)) "EEE H:mm" else "EEE h:mm a", java.util.Locale.forLanguageTag(app.parley.android.data.Words.language)).format(at.atZone(theirs))
                val city = zone.substringAfterLast('/').replace('_', ' ')
                val maker = if (m.mine) null else m.senderName.split(" ").firstOrNull()?.takeIf { it.isNotBlank() }
                EventLine(Lucide.globe, if (maker != null) t("thread.event.theirTime", "time" to text, "place" to city, "name" to maker) else t("thread.event.yourZoneTime", "time" to text, "place" to city), fg, alpha = 0.7f, size = 12.5f)
            }
        }
        if (ev.place.isNotBlank()) EventLine(Lucide.mapPin, ev.place, fg)
        if (ev.details.isNotBlank()) Txt(ev.details, P.type.body.copy(fontSize = 13.5.sp, lineHeight = 18.sp), color = fg.copy(alpha = 0.9f), modifier = Modifier.padding(top = 8.dp))

        // Going, Maybe, Can't go: tapping the answer already given takes it back.
        Row(Modifier.padding(top = 12.dp).fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            listOf(Triple("yes", "thread.event.going", ev.going.size), Triple("maybe", "thread.event.maybe", ev.maybe.size), Triple("no", "thread.event.cantGo", ev.notGoing.size)).forEach { (choice, label, count) ->
                val on = ev.mine == choice
                val wash by animateColorAsState(fg.copy(alpha = if (on) 0.2f else 0.07f), label = "rsvp")
                Column(
                    Modifier.weight(1f).clip(RoundedCornerShape(16.dp)).background(wash)
                        .then(if (on) Modifier.border(1.dp, fg.copy(alpha = 0.4f), RoundedCornerShape(16.dp)) else Modifier)
                        .press(enabled = !sending, scaleTo = 0.96f, haptic = true) {
                            val next = if (on) null else choice
                            scope.launch {
                                try { repo.engine.rsvp(m.id, next) } catch (x: Exception) { Toasts.show(t("errors.network")) }
                                e = repo.engine.event(m.id)
                                // Answering Going sets the reminder the event asks for (unless there is one); leaving Going takes back one Parley set.
                                val wants = if (info.has("remind")) info.optInt("remind", -1) else -1
                                if (next == "yes" && reminder == null && wants >= 0) {
                                    if (remindEvent(m, ev.title, times, wants, null, auto = true) == null) Toasts.show(t("thread.event.remind.done", "when" to beforeLabel(wants)))
                                } else if (next != "yes" && reminder?.optJSONObject("content")?.optBoolean("auto") == true) {
                                    repo.unremind(reminder.optString("id"))
                                }
                            }
                        }
                        .padding(horizontal = 4.dp, vertical = 8.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(2.dp),
                ) {
                    Txt(t(label), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 16.sp), color = fg, weight = FontWeight.SemiBold, maxLines = 1)
                    Txt(Fmt.number(count), P.type.caption.copy(fontSize = 12.sp, lineHeight = 15.sp, fontWeight = FontWeight.Normal, fontFeatureSettings = "tnum"), color = fg.copy(alpha = 0.75f))
                }
            }
        }
        if (ev.going.isNotEmpty()) {
            val names = ev.going.map { id -> if (id == me) t("common.you") else repo.person(id)?.name ?: t("common.unknown") }
            Txt(t("thread.event.goingNames", "names" to names.joinToString(", ")), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp, fontWeight = FontWeight.Normal), color = fg.copy(alpha = 0.8f), modifier = Modifier.padding(top = 8.dp))
        }
        if (past) {
            Txt(t("thread.event.past.card"), P.type.caption.copy(fontSize = 12.5.sp, fontStyle = FontStyle.Italic, fontWeight = FontWeight.Normal), color = fg.copy(alpha = 0.7f), modifier = Modifier.padding(top = 10.dp))
        } else if (!sending) {
            FlowRow(Modifier.padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                val call = info.optString("callUrl")
                if (call.startsWith("https://") || call.startsWith("http://")) {
                    val context = androidx.compose.ui.platform.LocalContext.current
                    EventChip(Lucide.video, t("thread.event.joinCall"), fg, false) { openLink(context, call) }
                }
                val before = reminder?.optJSONObject("content")?.optInt("before")
                EventChip(Lucide.alarmClock, if (reminder != null) t("thread.event.remind.on", "when" to beforeLabel(before ?: 0)) else t("thread.event.remind.off"), fg, reminder != null) {
                    eventReminderSheet(m, ev.title, times)
                }
                EventChip(Lucide.calendarPlus, t("thread.event.calendar.action"), fg, false) {
                    calendarSheet(m.id, ev.title, ev.startsAt, ev.startsAt + times.length, times.repeat, ev.place, ev.details, call, before)
                }
            }
        }
        Box(Modifier.align(Alignment.End).padding(top = 10.dp)) { MetaRow(time, meta, ticks, m.edited) }
    }
}

@Composable
private fun EventLine(icon: LineIcon, text: String, fg: Color, alpha: Float = 0.8f, size: Float = 13f) {
    Row(Modifier.padding(top = 4.dp).alpha(alpha), verticalAlignment = Alignment.Top, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        Icon(icon, fg, Modifier.padding(top = 2.5.dp), size = 13.dp, stroke = 2f)
        Txt(text, P.type.footnote.copy(fontSize = size.sp, lineHeight = 18.sp, fontWeight = FontWeight.Normal), color = fg)
    }
}

@Composable
private fun EventChip(icon: LineIcon, label: String, fg: Color, on: Boolean, onClick: () -> Unit) {
    Row(
        Modifier.height(32.dp).clip(CircleShape).background(fg.copy(alpha = if (on) 0.2f else 0.07f))
            .then(if (on) Modifier.border(1.dp, fg.copy(alpha = 0.3f), CircleShape) else Modifier)
            .press(scaleTo = 0.96f, onClick = onClick).padding(horizontal = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        Icon(icon, fg, size = 14.dp, stroke = 2f)
        Txt(label, P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 16.sp), color = fg, weight = FontWeight.SemiBold, maxLines = 1)
    }
}

internal fun openLink(context: android.content.Context, url: String) {
    try {
        context.startActivity(android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(url)).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK))
    } catch (e: Exception) {
        Toasts.show(t("errors.network"))
    }
}

/** reminders.tsx EventReminderSheet: at the time, 15 minutes, an hour or a day before, or none. */
private fun eventReminderSheet(m: MessageRow, title: String, times: EventTimes) {
    Sheets.show(t("thread.event.remind.title")) { close ->
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val scope = rememberCoroutineScope()
        val list by repo.reminders.collectAsState()
        val current = list.lastOrNull { it.optJSONObject("content")?.optString("messageId") == m.id }
        val now = remember { System.currentTimeMillis() }
        val startsAt = times.next(now)
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp)) {
            Row(
                Modifier.fillMaxWidth().padding(bottom = 12.dp).clip(RoundedCornerShape(18.dp)).background(c.foreground.copy(alpha = 0.045f)).padding(horizontal = 14.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Box(Modifier.size(36.dp).metal(c, RoundedCornerShape(11.dp)), contentAlignment = Alignment.Center) { Icon(Lucide.calendarDays, c.metalText, size = 17.dp, stroke = 2f) }
                Column(Modifier.weight(1f)) {
                    Txt(title, P.type.body.copy(fontSize = 14.5.sp, lineHeight = 19.sp), weight = FontWeight.SemiBold, maxLines = 1)
                    Txt(Fmt.date(startsAt) + " · " + Fmt.clock(startsAt), P.type.body.copy(fontSize = 13.sp, lineHeight = 17.sp), color = c.mutedForeground, maxLines = 1)
                }
            }
            Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).border(1.dp, c.foreground.copy(alpha = 0.07f), RoundedCornerShape(20.dp)).background(c.foreground.copy(alpha = 0.035f))) {
                EVENT_REMINDERS.forEach { before ->
                    val on = current?.optJSONObject("content")?.optInt("before", -1) == before
                    val gone = startsAt - before * MIN < now + 30_000
                    ReminderRow(Lucide.alarmClock, beforeLabel(before), on, !gone) {
                        scope.launch {
                            when (val failed = remindEvent(m, title, times, before, current?.optString("id"))) {
                                null -> { Toasts.show(t("thread.event.remind.done", "when" to beforeLabel(before))); close() }
                                "past" -> Toasts.show(t("chats.reminder.badTime"))
                                "chats.reminderLocked" -> Toasts.show(t("errors.chats.reminderLocked"))
                                else -> Toasts.show(t(if (failed.contains('.')) "errors.$failed" else "errors.network"))
                            }
                        }
                    }
                    Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                }
                ReminderRow(Lucide.bellOff, t("thread.event.remind.none"), current == null, true) {
                    current?.let { repo.unremind(it.optString("id")) }
                    Toasts.show(t("chats.reminder.removed"))
                    close()
                }
            }
        }
    }
}

@Composable
private fun ReminderRow(icon: LineIcon, label: String, on: Boolean, enabled: Boolean, onClick: () -> Unit) {
    val c = P.colors
    Row(
        Modifier.fillMaxWidth().heightIn(min = 56.dp).alpha(if (enabled) 1f else 0.4f).press(enabled = enabled, scaleTo = 0.99f, onClick = onClick).padding(horizontal = 16.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Icon(icon, c.mutedForeground, size = 19.dp, stroke = 1.9f)
        Txt(label, P.type.body.copy(fontSize = 15.5.sp), modifier = Modifier.weight(1f), maxLines = 1)
        PickMark(on)
    }
}

/** A time as Google Calendar and iCalendar write it, in UTC: 20261023T183000Z. */
private fun utc(ms: Long): String = java.text.SimpleDateFormat("yyyyMMdd'T'HHmmss'Z'", java.util.Locale.US).apply { timeZone = java.util.TimeZone.getTimeZone("UTC") }.format(java.util.Date(ms))

/** lib/events.ts icsFor: the event as a calendar file most calendar apps open. */
private fun icsFor(id: String, title: String, startsAt: Long, endsAt: Long, repeat: String, place: String, callUrl: String, note: String, before: Int?): String {
    fun text(v: String) = v.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace(Regex("\r?\n"), "\\n")
    fun fold(line: String): String {
        if (line.toByteArray().size <= 75) return line
        val out = ArrayList<String>()
        val current = StringBuilder()
        var bytes = 0
        var i = 0
        while (i < line.length) {
            val cp = line.codePointAt(i)
            val ch = String(Character.toChars(cp))
            val size = ch.toByteArray().size
            if (bytes + size > (if (out.isEmpty()) 75 else 74)) { out.add(current.toString()); current.clear(); bytes = 0 }
            current.append(ch); bytes += size
            i += Character.charCount(cp)
        }
        out.add(current.toString())
        return out.joinToString("\r\n ")
    }
    val rule = when (repeat) { "weekly" -> "RRULE:FREQ=WEEKLY"; "monthly" -> "RRULE:FREQ=MONTHLY"; else -> null }
    val lines = buildList {
        addAll(listOf("BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Parley//Events//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "BEGIN:VEVENT"))
        add("UID:${id.replace(Regex("[^A-Za-z0-9_-]"), "")}@parley")
        add("DTSTAMP:${utc(System.currentTimeMillis())}")
        add("DTSTART:${utc(startsAt)}")
        add("DTEND:${utc(endsAt)}")
        rule?.let { add(it) }
        add("SUMMARY:${text(title)}")
        if (place.isNotBlank()) add("LOCATION:${text(place)}")
        if (callUrl.isNotBlank()) add("URL:$callUrl")
        add("DESCRIPTION:${text(note)}")
        if (before != null) addAll(listOf("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:${text(title)}", "TRIGGER:${if (before == 0) "PT0M" else "-PT${before}M"}", "END:VALARM"))
        addAll(listOf("END:VEVENT", "END:VCALENDAR"))
    }
    return lines.joinToString("\r\n") { fold(it) } + "\r\n"
}

/** messages.tsx CalendarSheet: Google Calendar's page with the event filled in, or a calendar file for any other calendar app. */
private fun calendarSheet(id: String, title: String, startsAt: Long, endsAt: Long, repeat: String, place: String, details: String, callUrl: String, before: Int?) {
    Sheets.show(t("thread.event.calendar.title")) { close ->
        val c = P.colors
        val context = androidx.compose.ui.platform.LocalContext.current
        val name = title.ifBlank { t("thread.preview.event") }
        val note = listOf(details, callUrl, t("thread.event.calendar.from")).filter { it.isNotBlank() }.joinToString("\n\n")
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(20.dp)).border(1.dp, c.foreground.copy(alpha = 0.07f), RoundedCornerShape(20.dp)).background(c.foreground.copy(alpha = 0.035f))) {
                CalendarRow(Lucide.calendarDays, t("thread.event.calendar.google"), true) {
                    openGoogleCalendar(context, name, startsAt, endsAt, repeat, place, note)
                    close()
                }
                Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                CalendarRow(Lucide.download, t("thread.event.calendar.file"), false) {
                    saveCalendarFile(context, id, name, startsAt, endsAt, repeat, place, callUrl, note, before)
                    close()
                }
            }
            Txt(t("thread.event.calendar.note"), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp, fontWeight = FontWeight.Normal), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
        }
    }
}

/** lib/events.ts googleCalendarUrl: Google Calendar's page for a new event, filled in. */
internal fun openGoogleCalendar(context: android.content.Context, name: String, startsAt: Long, endsAt: Long, repeat: String, place: String, note: String) {
    val q = android.net.Uri.Builder().scheme("https").authority("calendar.google.com").path("calendar/render")
        .appendQueryParameter("action", "TEMPLATE").appendQueryParameter("text", name)
        .appendQueryParameter("dates", "${utc(startsAt)}/${utc(endsAt)}").appendQueryParameter("details", note)
    if (place.isNotBlank()) q.appendQueryParameter("location", place)
    when (repeat) { "weekly" -> q.appendQueryParameter("recur", "RRULE:FREQ=WEEKLY"); "monthly" -> q.appendQueryParameter("recur", "RRULE:FREQ=MONTHLY") }
    openLink(context, q.build().toString())
}

/** The event as a calendar file, opened in the phone's calendar app (or offered to any app that takes one). */
internal fun saveCalendarFile(context: android.content.Context, id: String, name: String, startsAt: Long, endsAt: Long, repeat: String, place: String, callUrl: String, note: String, before: Int?) {
    try {
        val dir = java.io.File(context.cacheDir, "docs").apply { mkdirs() }
        val clean = name.replace(Regex("[\\\\/:*?\"<>|\\u0000-\\u001f]+"), " ").replace(Regex("\\s+"), " ").trim().take(60)
        val file = java.io.File(dir, "${clean.ifEmpty { "event" }}.ics")
        file.writeText(icsFor(id, name, startsAt, endsAt, repeat, place, callUrl, note, before))
        val uri = androidx.core.content.FileProvider.getUriForFile(context, context.packageName + ".files", file)
        val view = android.content.Intent(android.content.Intent.ACTION_VIEW).setDataAndType(uri, "text/calendar")
            .addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION or android.content.Intent.FLAG_ACTIVITY_NEW_TASK)
        val send = android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/calendar").putExtra(android.content.Intent.EXTRA_STREAM, uri)
            .addFlags(android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
        try { context.startActivity(view) } catch (e: android.content.ActivityNotFoundException) {
            context.startActivity(android.content.Intent.createChooser(send, name).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK))
        }
        Toasts.show(t("thread.event.calendar.saved"))
    } catch (e: Exception) {
        Toasts.show(t("errors.network"))
    }
}

@Composable
private fun CalendarRow(icon: LineIcon, label: String, external: Boolean, onClick: () -> Unit) {
    val c = P.colors
    Row(
        Modifier.fillMaxWidth().heightIn(min = 60.dp).press(scaleTo = 0.99f, onClick = onClick).padding(horizontal = 16.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Box(Modifier.size(36.dp).clip(RoundedCornerShape(11.dp)).background(c.foreground.copy(alpha = 0.07f)), contentAlignment = Alignment.Center) { Icon(icon, c.foreground, size = 18.dp, stroke = 1.8f) }
        Txt(label, P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.Medium, modifier = Modifier.weight(1f), maxLines = 1)
        if (external) Icon(Lucide.externalLink, c.mutedForeground, size = 16.dp, stroke = 2f)
    }
}
