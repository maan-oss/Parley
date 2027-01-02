package app.parley.android.ui.thread

import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.addDays
import app.parley.android.data.dayOf
import app.parley.android.data.t
import app.parley.android.ui.auth.FloatField
import app.parley.android.ui.calls.WhenRow
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Folds
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.PrimaryButton
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.boundsInto
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.settings.ToggleRow
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONObject
import uniffi.parley_core.ChatRow
import uniffi.parley_core.MessageRow

private const val HOUR = 3_600_000L

/** What a new event starts from, or the event being changed. No chat yet: the form asks who it is with (the calendar's +). */
class EventDraft(val chatId: String?, val title: String = "", val at: Long = 0L, val allDay: Boolean = false, val edit: MessageRow? = null)

fun eventSheet(chatId: String, draftTitle: String = "", draftAt: Long = 0L) = eventSheet(EventDraft(chatId, draftTitle, draftAt))

/**
 * An event being made or changed (event-sheet.tsx): its name; the whole day or its times, how it repeats and its reminder, as one card
 * of rows whose pills open small pickers over the form; then where, and what it's about. A drawer only as tall as what is in it.
 */
fun eventSheet(draft: EventDraft) = Sheets.show(t(if (draft.edit != null) "chats.calendar.edit" else "thread.event.new")) { close ->
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val scope = rememberCoroutineScope()
    val opened = remember { System.currentTimeMillis() }
    val last = opened + 2L * 365 * 86_400_000 - 86_400_000
    val was = remember { draft.edit?.let { runCatching { JSONObject(it.metaJson) }.getOrNull() } }
    // (Its own, until someone is picked: the form is never waiting for an answer it didn't ask for aloud.)
    var chatId by remember { mutableStateOf(draft.chatId ?: ME) }
    var title by remember { mutableStateOf((was?.optString("title") ?: draft.title).take(120)) }
    var place by remember { mutableStateOf(was?.optString("place").orEmpty()) }
    var details by remember { mutableStateOf(was?.optString("details").orEmpty()) }
    var allDay by remember { mutableStateOf(was?.optBoolean("allDay") ?: draft.allDay) }
    var repeat by remember { mutableStateOf(was?.optString("repeat").orEmpty()) }
    // The next whole hour at least half an hour away, unless a day or a message named the time.
    var starts by remember { mutableLongStateOf(was?.let { app.parley.android.data.EventTimes.of(it).startsAt } ?: if (draft.at > opened || draft.allDay && draft.at > 0) draft.at else Math.ceil((opened + HOUR / 2).toDouble() / HOUR).toLong() * HOUR) }
    // How long it is stays as it is when the start is moved. A whole day's end is shown as its last day.
    var ends by remember { mutableLongStateOf(was?.let { w -> app.parley.android.data.EventTimes.of(w).let { it.endOf(it.startsAt) } } ?: (starts + HOUR)) }
    var withEnd by remember { mutableStateOf(was?.has("eventEnds") == true) }
    var remind by remember { mutableStateOf<Int?>(if (was != null) (if (was.has("remind")) was.optInt("remind") else null) else if (draft.allDay) -540 else 60) }
    var busy by remember { mutableStateOf(false) }
    Column(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 6.dp, bottom = 20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        if (draft.chatId == null) WithWho(chatId) { chatId = it }
        FloatField(title, { if (it.length <= 120) title = it }, t("thread.event.title"), capitalize = true)
        // One even card: glass has an edge, which over a drawer reads as a line down each side.
        Column(Modifier.fillMaxWidth().clip(RoundedCornerShape(22.dp)).background(if (c.dark) c.foreground.copy(alpha = 0.06f) else Color.White.copy(alpha = 0.72f))) {
            ToggleRow(t("chats.calendar.allDay"), on = allDay) { on ->
                allDay = on
                remind = if (remind == null) null else if (on) -540 else 60
                if (on) { starts = dayOf(starts); ends = addDays(starts, if (withEnd) maxOf(1, Math.round((dayOf(ends) - starts).toDouble() / 86_400_000).toInt() + 1) else 1) }
                else { val hour = java.util.Calendar.getInstance().apply { timeInMillis = opened + HOUR }.get(java.util.Calendar.HOUR_OF_DAY); starts = dayOf(starts) + (if (hour in 7..22) hour else 9) * HOUR; ends = starts + HOUR; withEnd = false }
            }
            WhenRow(t("calls.schedule.starts"), starts, minOf(starts, dayOf(opened)), last, dayOnly = allDay) { at ->
                ends += at - starts
                starts = at
            }
            Folds(withEnd) {
                WhenRow(t("calls.schedule.ends"), if (allDay) addDays(ends, -1) else ends, starts, last + 14 * 86_400_000L, dayOnly = allDay) { at ->
                    if (allDay) ends = addDays(dayOf(at), 1) else if (at > starts) ends = at else Toasts.show(t("thread.event.endsBefore"))
                }
            }
            ToggleRow(t("thread.event.ends"), on = withEnd) { on -> withEnd = on; if (!on) ends = if (allDay) addDays(starts, 1) else starts + HOUR }
            PickRow(t("thread.event.repeat.label"), listOf("", "daily", "weekly", "monthly", "yearly"), repeat, ::repeatLabel) { repeat = it }
            PickRow(t("thread.event.remind.title"), listOf<Int?>(null) + remindersFor(allDay), remind, { if (it == null) t("thread.event.remind.none") else beforeLabel(it) }) { remind = it }
        }
        FloatField(place, { if (it.length <= 200) place = it }, t("thread.event.place"), capitalize = true)
        FloatField(details, { if (it.length <= 1000) details = it }, t("thread.event.details"), lines = 2, ime = ImeAction.Default, capitalize = true)
        PrimaryButton(if (draft.edit != null) t("common.save") else t("thread.event.send"), Modifier.fillMaxWidth().padding(top = 4.dp).testTag("event-send"), enabled = title.isNotBlank(), busy = busy) {
            if (busy) return@PrimaryButton
            if (repeat.isEmpty() && (if (allDay) ends else starts) < System.currentTimeMillis() && draft.edit == null) return@PrimaryButton Toasts.show(t("thread.event.past"))
            val meta = JSONObject().put("title", title.trim()).put("startsAt", starts).put("place", place.trim()).put("details", details.trim()).put("tz", java.util.TimeZone.getDefault().id)
            if (withEnd) meta.put("eventEnds", ends)
            if (allDay) meta.put("allDay", true)
            if (repeat.isNotEmpty()) meta.put("repeat", repeat)
            remind?.let { meta.put("remind", it) }
            // What this form doesn't ask about stays as it was made (on the website, say).
            was?.let { w -> for (k in listOf("guests", "callUrl")) if (w.has(k)) meta.put(k, w.get(k)) }
            busy = true
            scope.launch {
                val ok = runCatching {
                    if (draft.edit != null) repo.engine.changeEvent(draft.edit.id, meta.toString())
                    else repo.engine.sendEventWith(if (chatId == ME) repo.openDirect(repo.me.value!!.id)!! else chatId, meta.toString())
                }.isSuccess
                busy = false
                if (ok) { if (draft.edit != null) Toasts.show(t("chats.calendar.changed")); close() } else Toasts.show(t("errors.network"))
            }
        }
    }
}

/** This person's own chat, which may not have been opened yet. */
private const val ME = "me"

/** Whose calendar it goes on: this person's own, or a chat's, from a row of faces. */
@Composable
private fun WithWho(chosen: String, onPick: (String) -> Unit) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val me = repo.me.value
    val chats = remember {
        repo.chats.value.filter { !it.archived && !it.exited && !it.blocked && !it.locked && it.screen.isEmpty() && it.kind != "announcement" && it.memberIds.any { m -> m != me?.id } }
            .sortedWith(compareByDescending<ChatRow> { it.pinned }.thenByDescending { it.lastAt }).take(24)
    }
    LazyRow(Modifier.fillMaxWidth().padding(top = 2.dp), contentPadding = PaddingValues(horizontal = 4.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
        if (me != null) item(key = ME) { WhoFace(me.name, me.hue, me.photo, chosen == ME, label = t("common.you")) { onPick(ME) } }
        items(chats, key = { it.id }) { chat -> WhoFace(chat.name, chat.hue, chat.photo, chosen == chat.id) { onPick(chat.id) } }
    }
}

@Composable
internal fun WhoFace(full: String, hue: Int, photo: String, on: Boolean, size: androidx.compose.ui.unit.Dp = 56.dp, label: String? = null, onPick: () -> Unit) {
    val c = P.colors
    val name = label ?: full.substringBefore(' ')
    val ring by animateDpAsState(if (on) 2.5.dp else 0.dp, label = "ring")
    val k by animateFloatAsState(if (on) 0.86f else 1f, androidx.compose.animation.core.spring(0.6f, 420f), label = "face")
    Column(Modifier.width(size + 8.dp).semantics(mergeDescendants = true) { selected = on }.press(scaleTo = 0.94f, haptic = true, onClick = onPick), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.size(size + 6.dp).then(if (ring > 0.dp) Modifier.border(ring, c.foreground, CircleShape) else Modifier), contentAlignment = Alignment.Center) {
            Box(Modifier.graphicsLayer { scaleX = k; scaleY = k }) { Avatar(full, hue, photo, size) }
        }
        Txt(name, P.type.caption.copy(fontSize = 12.sp, lineHeight = 16.sp), color = if (on) c.foreground else c.mutedForeground, weight = if (on) FontWeight.SemiBold else FontWeight.Medium, maxLines = 1, align = TextAlign.Center, modifier = Modifier.padding(top = 5.dp))
    }
}

/** One of a few, picked from a small menu that opens over the row. */
@Composable
private fun <V> PickRow(label: String, choices: List<V>, chosen: V, words: (V) -> String, onPick: (V) -> Unit) {
    val c = P.colors
    var at by remember { mutableStateOf(Rect.Zero) }
    Box(Modifier.padding(start = 16.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
    Row(
        Modifier.fillMaxWidth().heightIn(min = 52.dp).boundsInto { at = it }.press(scaleTo = 0.99f) {
            Menus.show(MenuSpec(choices.map { v -> MenuItem("$v", words(v), checked = v == chosen) { onPick(v) } }, anchor = at))
        }.padding(horizontal = 16.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Txt(label, P.type.bodyMedium.copy(fontSize = 15.5.sp), maxLines = 1, modifier = Modifier.weight(1f))
        Txt(words(chosen), P.type.body.copy(fontSize = 15.sp), color = c.mutedForeground, weight = FontWeight.Medium, maxLines = 1)
        Icon(Lucide.chevronsUpDown, c.mutedForeground, Modifier.padding(start = 6.dp), size = 16.dp, stroke = 2f)
    }
}
