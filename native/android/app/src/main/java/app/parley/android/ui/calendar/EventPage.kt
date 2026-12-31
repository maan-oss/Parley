package app.parley.android.ui.calendar

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.lerp
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.EventTimes
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.openInMaps
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.thread.EventDraft
import app.parley.android.ui.thread.answerEvent
import app.parley.android.ui.thread.beforeLabel
import app.parley.android.ui.thread.calendarSheet
import app.parley.android.ui.thread.eventReminderSheet
import app.parley.android.ui.thread.eventSheet
import app.parley.android.ui.thread.openLink
import app.parley.android.ui.thread.repeatLabel
import app.parley.android.ui.theme.P
import app.parley.android.ui.theme.oklch
import kotlinx.coroutines.launch
import org.json.JSONObject
import uniffi.parley_core.MessageRow
import java.util.Calendar

/** An event opened from the calendar: what it is on its chat's own colour, the answer to it, and what can be done with it. */
internal fun eventPage(first: MessageRow, at: Long, nav: Navigator) = Sheets.show(null) { close ->
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val version by repo.version(first.chatId).collectAsState(0L)
    var m by remember { mutableStateOf(first) }
    var ev by remember { mutableStateOf(repo.engine.event(first.id)) }
    LaunchedEffect(version) { repo.engine.datesIn(first.chatId).firstOrNull { it.id == first.id }?.let { m = it } ?: close(); ev = repo.engine.event(first.id) }
    val e = ev ?: return@show
    val info = remember(m.metaJson) { runCatching { JSONObject(m.metaJson) }.getOrDefault(JSONObject()) }
    val times = remember(m.metaJson) { EventTimes.of(info) }
    // The time it was opened on, for one that repeats; moved since, its next.
    val start = remember(times, at) { if (times.between(at, at + 1).any { it.first == at }) at else times.next(System.currentTimeMillis()) }
    val chat = repo.chat(m.chatId)
    val hue = chat?.hue ?: m.senderHue
    val reminders by repo.reminders.collectAsState()
    val reminder = reminders.lastOrNull { it.optJSONObject("content")?.optString("messageId") == m.id }
    val before = reminder?.optJSONObject("content")?.optInt("before")
    Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 22.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Poster(e.title, start, times, hue) { close() }
        val over = times.past(System.currentTimeMillis())
        if (!over && m.ticks != "sending") {
            var mine by remember(e.mine) { mutableStateOf(e.mine) }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                for ((choice, words) in listOf("yes" to "thread.event.going", "maybe" to "thread.event.maybe", "no" to "thread.event.cantGo")) Answer(t(words), mine == choice, Modifier.weight(1f)) {
                    val next = if (mine == choice) null else choice
                    mine = next.orEmpty()
                    scope.launch { answerEvent(m, e.title, info, times, next); ev = repo.engine.event(m.id) }
                }
            }
        }
        Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp), shadow = false)) {
            if (chat != null) Line({ Avatar(chat.name, chat.hue, chat.photo, 28.dp) }, chat.name, first = true) { close(); nav.toThread(m.chatId, focus = m.id) }
            if (e.place.isNotBlank()) Line(Lucide.mapPin, e.place) { android.net.Uri.encode(e.place).let { q -> openInMaps(context, "geo:0,0?q=$q", "https://www.google.com/maps/search/?api=1&query=$q") } }
            info.optString("callUrl").takeIf { it.startsWith("https://") }?.let { url -> Line(app.parley.android.ui.icons.Glyphs.video, t("thread.event.joinCall")) { openLink(context, url) } }
            if (!over) Line(Lucide.alarmClock, if (before != null) beforeLabel(before) else t("thread.event.remind.none")) { eventReminderSheet(m, e.title, times) }
            if (times.repeat.isNotEmpty()) Line(Lucide.repeat2, repeatLabel(times.repeat), null)
            if (e.going.isNotEmpty()) People(e.going)
        }
        if (e.details.isNotBlank()) Txt(e.details, P.type.body.copy(fontSize = 15.sp, lineHeight = 21.sp), modifier = Modifier.padding(horizontal = 6.dp))
        Row(Modifier.fillMaxWidth().padding(top = 2.dp), horizontalArrangement = Arrangement.spacedBy(12.dp, Alignment.CenterHorizontally)) {
            if (m.mine && m.ticks != "sending") CircleButton(Lucide.pencil, t("chats.calendar.edit"), Modifier.testTag("event-edit"), size = 50.dp) { eventSheet(EventDraft(m.chatId, edit = m)) }
            CircleButton(Lucide.calendarPlus, t("thread.event.calendar.action"), size = 50.dp) { calendarSheet(m.id, e.title, times, e.place, e.details, info.optString("callUrl"), before) }
            CircleButton(Lucide.trash2, t("common.delete"), size = 50.dp) {
                // Its maker takes it off everyone's calendar while it can still be taken back; anyone else, off their own.
                val all = m.mine && System.currentTimeMillis() - m.createdAt < UNSEND_MS
                Confirm.show(e.title, "", t(if (all) "thread.msg.deleteForEveryone" else "thread.msg.deleteForMe"), danger = true) { reminder?.let { repo.unremind(it.optString("id")) }; repo.delete(m.id, all); close() }
            }
        }
    }
}

/** One of the three answers: filled in with metal when it is the one given; pressed again, taken back. */
@Composable
private fun Answer(words: String, on: Boolean, modifier: Modifier, onClick: () -> Unit) {
    val c = P.colors
    Box(
        modifier.height(46.dp).then(if (on) Modifier.metal(c, CircleShape) else Modifier.glass(c, CircleShape, shadow = false)).semantics { selected = on }.press(scaleTo = 0.95f, haptic = true, onClick = onClick).padding(horizontal = 8.dp),
        contentAlignment = Alignment.Center,
    ) { Txt(words, P.type.body.copy(fontSize = 15.sp), color = if (on) c.metalText else c.foreground, weight = FontWeight.SemiBold, maxLines = 1) }
}

/** lib/message-policy.ts UNSEND_WINDOW_MS. */
private const val UNSEND_MS = 60L * 60 * 60_000

/** The event's face: its day as a page of a calendar would have it, large and quiet behind its name, on its chat's colour. */
@Composable
private fun Poster(title: String, start: Long, times: EventTimes, hue: Int, onClose: () -> Unit) {
    val deep = oklch(0.42, 0.13, hue + 25.0); val mid = oklch(0.58, 0.17, hue + 25.0); val pale = oklch(0.74, 0.14, hue + 62.0)
    val loc = Fmt.javaLocale
    fun say(s: String) = android.icu.text.DateFormat.getInstanceForSkeleton(s, loc).format(java.util.Date(start))
    val number = Fmt.plain(Calendar.getInstance().apply { timeInMillis = start }.get(Calendar.DAY_OF_MONTH))
    Box(
        Modifier.fillMaxWidth().heightIn(min = 196.dp).clip(RoundedCornerShape(26.dp)).drawBehind {
            drawRect(Brush.linearGradient(listOf(mid, deep), Offset(0f, 0f), Offset(size.width, size.height)))
            drawRect(Brush.radialGradient(listOf(pale.copy(alpha = 0.85f), Color.Transparent), Offset(size.width * 0.92f, -size.height * 0.1f), size.width * 0.72f))
            drawRect(Brush.radialGradient(listOf(lerp(mid, pale, 0.4f).copy(alpha = 0.55f), Color.Transparent), Offset(size.width * 0.1f, size.height * 1.1f), size.width * 0.6f))
        },
    ) {
        Txt(number, P.type.title.copy(fontSize = 150.sp, lineHeight = 150.sp, letterSpacing = (-9).sp, fontFeatureSettings = "tnum"), color = Color.White.copy(alpha = 0.17f), weight = FontWeight.Bold, modifier = Modifier.align(Alignment.CenterEnd).padding(end = 18.dp))
        Box(Modifier.align(Alignment.TopEnd).padding(12.dp).size(36.dp).clip(CircleShape).background(Color.Black.copy(alpha = 0.2f)).press(scaleTo = 0.9f, onClick = onClose), contentAlignment = Alignment.Center) { Icon(Lucide.x, Color.White, size = 17.dp, stroke = 2.4f) }
        Column(Modifier.align(Alignment.BottomStart).padding(start = 20.dp, end = 60.dp, top = 56.dp, bottom = 18.dp)) {
            Txt(title, P.type.title.copy(fontSize = 27.sp, lineHeight = 31.sp, letterSpacing = (-0.6).sp), color = Color.White, weight = FontWeight.Bold, maxLines = 4)
            Txt(say("EEEEdMMMM"), P.type.body.copy(fontSize = 15.5.sp, lineHeight = 20.sp), color = Color.White.copy(alpha = 0.92f), weight = FontWeight.Medium, modifier = Modifier.padding(top = 8.dp))
            val end = times.endOf(start)
            Txt(hoursOf(Entry("", "", "", "", start, end, times.allDay, "", 0)).let { if (!times.allDay && times.length != 3_600_000L) Fmt.clock(start) + " – " + (if (app.parley.android.data.dayOf(end - 1) > app.parley.android.data.dayOf(start)) Fmt.date(end) + " " else "") + Fmt.clock(end) else it },
                P.type.body.copy(fontSize = 15.5.sp, lineHeight = 20.sp, fontFeatureSettings = "tnum"), color = Color.White.copy(alpha = 0.8f))
        }
    }
}

@Composable
private fun Line(icon: LineIcon, words: String, onClick: (() -> Unit)?) = Line({ Icon(icon, P.colors.foreground, size = 20.dp, stroke = 1.8f) }, words, onClick = onClick)

@Composable
private fun Line(lead: @Composable () -> Unit, words: String, first: Boolean = false, onClick: (() -> Unit)?) {
    val c = P.colors
    if (!first) Box(Modifier.padding(start = 58.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
    Row(Modifier.fillMaxWidth().heightIn(min = 52.dp).then(if (onClick != null) Modifier.press(scaleTo = 0.99f, onClick = onClick) else Modifier).padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(28.dp), contentAlignment = Alignment.Center) { lead() }
        Txt(words, P.type.bodyMedium.copy(fontSize = 15.5.sp), maxLines = 2, modifier = Modifier.weight(1f).padding(start = 14.dp))
        if (onClick != null) Icon(Lucide.chevronRight, c.mutedForeground.copy(alpha = 0.7f), size = 17.dp, stroke = 2f)
    }
}

/** Who is going: their faces over one another, and the first names. */
@Composable
private fun People(ids: List<String>) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val me = repo.me.value
    val people = ids.mapNotNull { if (it == me?.id) me else repo.person(it) }
    if (people.isEmpty()) return
    Box(Modifier.padding(start = 58.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
    Row(Modifier.fillMaxWidth().heightIn(min = 52.dp).padding(horizontal = 16.dp, vertical = 9.dp), verticalAlignment = Alignment.CenterVertically) {
        Row(horizontalArrangement = Arrangement.spacedBy((-10).dp)) { people.take(5).forEach { p -> Avatar(p.name, p.hue, p.photo, 30.dp, Modifier.border(2.dp, c.card, CircleShape)) } }
        Txt(people.joinToString(", ") { if (it.id == me?.id) t("common.you") else it.name.substringBefore(' ') }, P.type.body.copy(fontSize = 14.5.sp, lineHeight = 19.sp), color = c.mutedForeground, maxLines = 2, modifier = Modifier.weight(1f).padding(start = 12.dp))
    }
}
