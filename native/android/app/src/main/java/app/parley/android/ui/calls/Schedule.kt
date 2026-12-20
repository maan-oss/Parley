package app.parley.android.ui.calls

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.snapping.rememberSnapFlingBehavior
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.runtime.DisposableEffect
import androidx.compose.animation.core.tween
import androidx.compose.animation.core.spring
import androidx.compose.animation.togetherWith
import androidx.compose.animation.animateContentSize
import androidx.compose.ui.draw.clip
import app.parley.android.ui.components.boundsInto
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.PersonPicker
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.settings.Toggle
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import kotlinx.coroutines.launch
import org.json.JSONObject
import java.util.Calendar
import kotlin.math.abs

private const val MIN = 60_000L
private const val HOUR = 60 * MIN
private const val DAY = 24 * HOUR
private const val SLOT = 30 * MIN
private const val FIRST_LENGTH = 30 * MIN
private const val LONGEST = DAY

/** A booked call (lib/types.ts ScheduledCall), as the account's "scheduled" list keeps it. */
data class Booked(val id: String, val userId: String, val media: String, val at: Long, val until: Long?, val note: String, val raw: JSONObject)

fun bookedCalls(): List<Booked> {
    val arr = runCatching { org.json.JSONArray(ParleyApp.instance.repo.engine.single("scheduled")) }.getOrNull() ?: return emptyList()
    return (0 until arr.length()).mapNotNull { i ->
        val o = arr.optJSONObject(i) ?: return@mapNotNull null
        Booked(o.optString("id"), o.optString("userId"), o.optString("media", "voice"), o.optLong("at"), if (o.has("until")) o.optLong("until") else null, o.optString("note"), o)
    }.sortedBy { it.at }
}

private fun startOfDay(ts: Long): Long = Calendar.getInstance().apply { timeInMillis = ts; set(Calendar.HOUR_OF_DAY, 0); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0) }.timeInMillis

/** schedule.tsx scheduleDay: Today, Tomorrow, or the day. */
fun scheduleDay(at: Long, now: Long): String {
    val days = Math.round((startOfDay(at) - startOfDay(now)).toDouble() / DAY).toInt()
    return when (days) {
        0 -> t("calls.schedule.today")
        1 -> t("calls.schedule.tomorrow")
        else -> android.icu.text.DateFormat.getInstanceForSkeleton(if (days < 7) "EEEE" else "EEEMMMd", Fmt.javaLocale).format(java.util.Date(at))
    }
}

/** schedule.tsx countdown: Passed, Starting now, In 5 min, In 2h 10m, In 3 days. */
private fun countdown(at: Long, now: Long): String {
    val left = at - now
    if (left <= -2 * MIN) return t("calls.schedule.passed")
    if (left < MIN) return t("calls.schedule.startingNow")
    if (left < HOUR) return t("calls.schedule.inMinutes", "count" to Math.ceil(left.toDouble() / MIN).toInt())
    if (left < DAY) {
        val h = (left / HOUR).toInt()
        val m = ((left % HOUR) / MIN).toInt()
        return if (m == 0) t("calls.schedule.inHours", "hours" to h) else t("calls.schedule.inHoursMinutes", "hours" to h, "minutes" to m)
    }
    return t("calls.schedule.inDays", "count" to Math.round(left.toDouble() / DAY).toInt())
}

/** Where a new call starts: two hours on, at the next half hour, or the first free half hour after a booked one. */
private fun startFor(now: Long, taken: (Long) -> Boolean): Long {
    var at = ((now + 2 * HOUR) / SLOT + 1) * SLOT
    var tries = 0
    while (taken(at) && tries++ < 96) at += SLOT
    return at
}

/** schedule.tsx UpcomingCalls: the booked calls, each a glass card with its day, countdown, time, and a key to start it now. */
@Composable
fun UpcomingCalls(now: Long, onEdit: (Booked) -> Unit, onStart: (Booked) -> Unit) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val upcoming = bookedCalls().filter { it.at > now - 5 * MIN && repo.person(it.userId) != null }
    if (upcoming.isEmpty()) return
    val several = upcoming.size > 1
    Column(Modifier.fillMaxWidth().padding(top = 28.dp)) {
        Row(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 12.dp)) {
            Txt(t("calls.schedule.upcoming"), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 18.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
            Txt(t("calls.schedule.count", "count" to upcoming.size), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 18.sp, fontWeight = FontWeight.Normal), color = c.mutedForeground)
        }
        LazyRow(contentPadding = PaddingValues(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 12.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            items(upcoming.size, key = { upcoming[it].id }) { i ->
                val s = upcoming[i]
                val u = repo.person(s.userId)!!
                val left = s.at - now
                val soon = left < 10 * MIN && left > -2 * MIN
                val passed = left <= -2 * MIN
                val shape = RoundedCornerShape(26.dp)
                val (a, b) = Color.hsl(((u.hue % 360) + 360f) % 360f, 0.72f, 0.52f, 0.2f) to Color.hsl((((u.hue + 40) % 360) + 360f) % 360f, 0.65f, 0.5f, 0.07f)
                Column(
                    Modifier.then(if (several) Modifier.width(304.dp) else Modifier.fillParentMaxWidth()).glass(c, shape)
                        .background(Brush.radialGradient(listOf(a, b, Color.Transparent), center = androidx.compose.ui.geometry.Offset(Float.POSITIVE_INFINITY, 0f), radius = 520f)),
                ) {
                    Column(Modifier.fillMaxWidth().press(scaleTo = 0.99f) { onEdit(s) }.padding(start = 18.dp, end = 18.dp, top = 16.dp, bottom = 14.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Txt(scheduleDay(s.at, now), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 18.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f))
                            Row(
                                Modifier.clip(CircleShape).then(if (soon) Modifier.metal(c, CircleShape) else Modifier.background(c.foreground.copy(alpha = if (passed) 0.05f else 0.06f))).padding(horizontal = 10.dp, vertical = 4.dp),
                                verticalAlignment = Alignment.CenterVertically,
                            ) {
                                if (soon) { Box(Modifier.size(6.dp).clip(CircleShape).background(c.metalText)); Spacer(Modifier.width(6.dp)) }
                                Txt(countdown(s.at, now), P.type.caption.copy(fontSize = 12.sp, lineHeight = 16.sp), color = if (soon) c.metalText else if (passed) c.mutedForeground else c.foreground.copy(alpha = 0.85f), weight = FontWeight.Medium)
                            }
                        }
                        Row(Modifier.padding(top = 10.dp), verticalAlignment = Alignment.Bottom) {
                            Txt(Fmt.clock(s.at), P.type.largeTitle.copy(fontSize = 34.sp, lineHeight = 35.7.sp, letterSpacing = (-1.19).sp), color = if (passed) c.mutedForeground else c.foreground, weight = FontWeight.SemiBold)
                            if (s.until != null && s.until > s.at) Txt("– " + Fmt.clock(s.until), P.type.body.copy(fontSize = 15.sp), color = c.mutedForeground, weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.padding(start = 8.dp, bottom = 4.dp))
                        }
                    }
                    Box(Modifier.padding(horizontal = 18.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                    Row(Modifier.fillMaxWidth().padding(start = 18.dp, end = 14.dp, top = 12.dp, bottom = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                        Avatar(u.name, u.hue, u.photo, 40.dp)
                        Spacer(Modifier.width(12.dp))
                        Column(Modifier.weight(1f)) {
                            Txt(u.name, P.type.body.copy(fontSize = 14.5.sp, lineHeight = 18.sp), weight = FontWeight.SemiBold, maxLines = 1)
                            Txt(s.note.ifEmpty { if (s.media == "video") t("calls.videoCall") else t("calls.voiceCall") }, P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp, fontWeight = FontWeight.Normal), color = c.mutedForeground, maxLines = 1, modifier = Modifier.padding(top = 2.dp))
                        }
                        Box(
                            Modifier.size(44.dp).clip(CircleShape).then(if (soon) Modifier.metal(c, CircleShape) else Modifier.background(c.foreground.copy(alpha = 0.065f)))
                                .semantics { contentDescription = t("calls.schedule.startNow", "name" to u.name); role = androidx.compose.ui.semantics.Role.Button }
                                .press(scaleTo = 0.92f) { onStart(s) },
                            contentAlignment = Alignment.Center,
                        ) { Icon(if (s.media == "video") Glyphs.video else Glyphs.phone, if (soon) c.metalText else c.foreground, size = 18.dp, stroke = 2f) }
                    }
                }
            }
        }
    }
}

/** schedule.tsx ScheduleSheet and ScheduleForm: with whom, when it starts (and ends), voice or video; Save, or Delete call. */
fun scheduleSheet(initial: Booked?, presetUserId: String? = null) {
    val repo = ParleyApp.instance.repo
    Sheets.show(if (initial != null) t("calls.schedule.editTitle") else t("calls.schedule.title")) { close ->
        val c = P.colors
        val opened = remember { System.currentTimeMillis() }
        val booked = remember { bookedCalls() }
        val busy = { at: Long -> booked.any { it.id != initial?.id && abs(it.at - at) < SLOT } }
        var userId by remember { mutableStateOf(initial?.userId ?: presetUserId ?: app.parley.android.ui.components.knownPeople().firstOrNull()?.id ?: "") }
        var media by remember { mutableStateOf(initial?.media ?: "voice") }
        var at by remember { mutableLongStateOf(initial?.at ?: startFor(opened, busy)) }
        var withEnd by remember { mutableStateOf(initial?.until?.let { it > initial.at } == true) }
        var length by remember { mutableLongStateOf(initial?.until?.let { if (it > initial.at) it - initial.at else null } ?: FIRST_LENGTH) }
        val person = repo.person(userId)
        val first = person?.name?.substringBefore(' ') ?: ""
        val problem = when {
            at <= System.currentTimeMillis() - 5 * MIN -> t("calls.schedule.past")
            busy(at) -> t("calls.schedule.overlap")
            withEnd && (length <= 0 || length > LONGEST) -> t("calls.schedule.endBefore")
            else -> null
        }
        val valid = person != null && problem == null
        val card = RoundedCornerShape(22.dp)
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(24.dp)) {
            Column(Modifier.fillMaxWidth().glass(c, card)) {
                Row(
                    Modifier.fillMaxWidth().heightIn(min = 52.dp).press(scaleTo = 0.99f) { PersonPicker.show(t("calls.pick.title"), over = true) { userId = it.id } }.padding(horizontal = 16.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Txt(t("calls.schedule.with"), P.type.body.copy(fontSize = 15.5.sp), color = c.mutedForeground)
                    Spacer(Modifier.weight(1f))
                    if (person != null) {
                        Avatar(person.name, person.hue, person.photo, 30.dp)
                        Spacer(Modifier.width(10.dp))
                        Txt(person.name, P.type.body.copy(fontSize = 15.5.sp), weight = FontWeight.SemiBold, maxLines = 1)
                    }
                    Spacer(Modifier.width(8.dp))
                    Icon(Lucide.chevronRight, c.mutedForeground.copy(alpha = 0.7f), size = 17.dp, stroke = 2f)
                }
            }
            Column(Modifier.fillMaxWidth().glass(c, card).semantics { contentDescription = t("calls.schedule.time") }) {
                WhenRow(t("calls.schedule.starts"), at, System.currentTimeMillis(), System.currentTimeMillis() + 366 * DAY) { at = it }
                AnimatedVisibility(withEnd, enter = expandVertically() + fadeIn(), exit = shrinkVertically() + fadeOut()) {
                    Column {
                        Sep()
                        WhenRow(t("calls.schedule.ends"), at + length, at, at + LONGEST) { end -> length = end - at }
                    }
                }
                Sep()
                Row(Modifier.fillMaxWidth().heightIn(min = 52.dp).press(scaleTo = 0.99f) { withEnd = !withEnd }.padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Txt(t("calls.schedule.includeEnd"), P.type.body.copy(fontSize = 15.5.sp), modifier = Modifier.weight(1f))
                    Toggle(withEnd)
                }
            }
            if (problem != null && person != null) Txt(problem, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.9.sp), color = c.danger, modifier = Modifier.padding(horizontal = 16.dp).offset(y = (-16).dp))
            Column(Modifier.fillMaxWidth().glass(c, card)) {
                // Voice or video, from a small menu over the form, as WhatsApp's Call type is (schedule.tsx).
                var typeAt by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
                val liveMedia = androidx.compose.runtime.rememberUpdatedState(media)
                Row(
                    Modifier.fillMaxWidth().heightIn(min = 52.dp).boundsInto { typeAt = it }.press(scaleTo = 0.99f) {
                        app.parley.android.ui.components.Popovers.show(typeAt, t("calls.callType"), 250, 136) {
                            for (m in listOf("voice", "video")) {
                                val on = liveMedia.value == m
                                Row(
                                    Modifier.fillMaxWidth().height(54.dp).clip(RoundedCornerShape(17.dp)).press(scaleTo = 0.98f) { media = m; app.parley.android.ui.components.Popovers.close() }.padding(horizontal = 14.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                ) {
                                    Icon(if (m == "video") Glyphs.video else Glyphs.phone, c.mutedForeground, size = 21.dp, stroke = 1.9f)
                                    Spacer(Modifier.width(14.dp))
                                    Txt(if (m == "video") t("calls.video") else t("calls.voice"), P.type.body.copy(fontSize = 17.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                                    androidx.compose.animation.AnimatedVisibility(on, enter = fadeIn(tween(160)) + androidx.compose.animation.scaleIn(tween(200), 0.6f), exit = fadeOut(tween(120)) + androidx.compose.animation.scaleOut(tween(160), 0.6f)) {
                                        Icon(Lucide.check, c.foreground, size = 17.dp, stroke = 2.4f)
                                    }
                                }
                            }
                        }
                    }.padding(horizontal = 16.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Txt(t("calls.callType"), P.type.body.copy(fontSize = 15.5.sp), modifier = Modifier.weight(1f))
                    Icon(if (media == "video") Glyphs.video else Glyphs.phone, c.mutedForeground, size = 19.dp, stroke = 1.9f)
                    Spacer(Modifier.width(8.dp))
                    Txt(if (media == "video") t("calls.video") else t("calls.voice"), P.type.body.copy(fontSize = 16.5.sp), color = c.mutedForeground, weight = FontWeight.Medium)
                    Spacer(Modifier.width(6.dp))
                    Icon(Lucide.chevronsUpDown, c.mutedForeground, size = 16.dp, stroke = 2f)
                }
            }
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(if (initial != null) t("calls.schedule.save") else t("calls.schedule.submit"), Modifier.fillMaxWidth(), icon = if (media == "video") Glyphs.video else Glyphs.phone, enabled = valid) {
                    if (!valid || person == null) return@Button
                    val summary = t("calls.schedule.when", "day" to scheduleDay(at, System.currentTimeMillis()), "time" to Fmt.clock(at))
                    val call = JSONObject().put("userId", userId).put("media", media).put("at", at).put("note", "")
                    if (withEnd) call.put("until", at + length)
                    repo.scope.launch {
                        try {
                            if (initial != null) {
                                val merged = JSONObject(initial.raw.toString())
                                for (k in call.keys()) merged.put(k, call.get(k))
                                if (!withEnd) merged.remove("until")
                                repo.engine.act(JSONObject().put("type", "reschedule").put("call", merged).toString())
                                Toasts.show(t("calls.schedule.updated", "when" to summary, "name" to first))
                            } else {
                                call.put("id", java.util.UUID.randomUUID().toString().replace("-", "").take(16))
                                repo.engine.act(JSONObject().put("type", "schedule").put("call", call).toString())
                                Toasts.show(t("calls.schedule.scheduled", "when" to summary, "name" to first))
                            }
                        } catch (e: Exception) { Toasts.show(t("errors.network")) }
                    }
                    close()
                }
                if (initial != null) Button(t("calls.schedule.delete"), Modifier.fillMaxWidth(), ButtonKind.Danger, icon = Lucide.trash2) {
                    Confirm.show(t("calls.schedule.deleteTitle"), t("calls.schedule.deleteBody", "name" to (repo.person(initial.userId)?.name?.substringBefore(' ') ?: t("common.someone"))), t("calls.schedule.delete"), danger = true) {
                        repo.scope.launch { runCatching { repo.engine.act(JSONObject().put("type", "unschedule").put("id", initial.id).toString()) } }
                        Toasts.show(t("calls.schedule.cancelled"))
                        close()
                    }
                }
            }
        }
    }
}

@Composable
private fun Sep() = Box(Modifier.padding(start = 16.dp).fillMaxWidth().height(1.dp).background(P.colors.foreground.copy(alpha = 0.07f)))

/** Which date or time picker is open, app-wide: opening one folds whichever was open, as the website's popovers do. */
object OpenPicker { var key by mutableStateOf<String?>(null) }

internal val pickerEnter = expandVertically(spring(dampingRatio = 1f, stiffness = 420f), expandFrom = Alignment.Top) + fadeIn(tween(200, delayMillis = 60))
internal val pickerExit = shrinkVertically(spring(dampingRatio = 1f, stiffness = 520f), shrinkTowards = Alignment.Top) + fadeOut(tween(120))

/**
 * schedule.tsx WhenRow: its name, then the day and the time as two pills. A pill opens its picker under the row, inside the
 * card, lit in metal while open; tapping the other pill swaps them in one move, tapping a lit pill folds it.
 */
@Composable
fun WhenRow(label: String, value: Long, min: Long, max: Long, onChange: (Long) -> Unit) {
    val otherYear = Calendar.getInstance().apply { timeInMillis = value }.get(Calendar.YEAR) != Calendar.getInstance().get(Calendar.YEAR)
    val day = android.icu.text.DateFormat.getInstanceForSkeleton(if (otherYear) "EEEdMMMy" else "EEEdMMM", Fmt.javaLocale).format(java.util.Date(value))
    val dateKey = "$label/date"
    val timeKey = "$label/time"
    DisposableEffect(label) { onDispose { if (OpenPicker.key == dateKey || OpenPicker.key == timeKey) OpenPicker.key = null } }
    // A pill opens its picker in a card over the form (date-picker.tsx Popover): the month for the day, the wheels for the time.
    val live = androidx.compose.runtime.rememberUpdatedState(value)
    val change = androidx.compose.runtime.rememberUpdatedState(onChange)
    var dayAt by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
    var timeAt by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
    Row(Modifier.fillMaxWidth().heightIn(min = 52.dp).padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        Txt(label, P.type.body.copy(fontSize = 15.5.sp), maxLines = 1, modifier = Modifier.weight(1f))
        Box(Modifier.boundsInto { dayAt = it }) {
            Pill(day, on = OpenPicker.key == dateKey) {
                OpenPicker.key = dateKey
                app.parley.android.ui.components.Popovers.show(dayAt, label, 340, 372, onClose = { if (OpenPicker.key == dateKey) OpenPicker.key = null }) {
                    MonthCalendar(live.value, min, max) { d -> change.value(withDay(live.value, d)); app.parley.android.ui.components.Popovers.close() }
                }
            }
        }
        Spacer(Modifier.width(8.dp))
        Box(Modifier.boundsInto { timeAt = it }) {
            Pill(Fmt.clock(value), on = OpenPicker.key == timeKey) {
                OpenPicker.key = timeKey
                app.parley.android.ui.components.Popovers.show(timeAt, label, 292, 256, onClose = { if (OpenPicker.key == timeKey) OpenPicker.key = null }) {
                    Txt(label, P.type.footnote.copy(fontSize = 13.sp), color = P.colors.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 8.dp, top = 2.dp, bottom = 8.dp))
                    TimeWheels(live.value) { change.value(it) }
                }
            }
        }
    }
}

/**
 * time-field.tsx's card: the wheels for a time of day (minutes after midnight), folding open under the field that owns [key]
 * rather than in a second drawer, and moving the time live. One open at a time, app-wide.
 */
@Composable
fun MinutesCard(key: String, minutes: Int, label: String? = null, onChange: (Int) -> Unit) {
    // The wheels in a card over the form, under the field that owns [key] (date-picker.tsx Popover, which time-field.tsx
    // opens on a phone too), moving the time live.
    DisposableEffect(key) { onDispose { if (OpenPicker.key == key) OpenPicker.key = null } }
    val live = androidx.compose.runtime.rememberUpdatedState(minutes)
    val change = androidx.compose.runtime.rememberUpdatedState(onChange)
    var at by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
    Box(Modifier.fillMaxWidth().height(0.dp).boundsInto { at = it })
    val open = OpenPicker.key == key
    LaunchedEffect(open) {
        if (!open) return@LaunchedEffect
        // The field sits just above where this stands: the card opens under it, at its end.
        val under = androidx.compose.ui.geometry.Rect(at.left, at.top - 44f, at.right, at.top)
        app.parley.android.ui.components.Popovers.show(under, label ?: "", 292, if (label != null) 280 else 256, onClose = { if (OpenPicker.key == key) OpenPicker.key = null }) {
            val c = P.colors
            if (label != null) Txt(label, P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 8.dp, top = 2.dp, bottom = 8.dp))
            val m = live.value
            val stamp = Calendar.getInstance().apply { set(Calendar.HOUR_OF_DAY, ((m % 1440) + 1440) % 1440 / 60); set(Calendar.MINUTE, ((m % 60) + 60) % 60); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0) }.timeInMillis
            TimeWheels(stamp) { next -> val k = Calendar.getInstance().apply { timeInMillis = next }; change.value(k.get(Calendar.HOUR_OF_DAY) * 60 + k.get(Calendar.MINUTE)) }
        }
    }
}

/** Opens [key]'s picker, or folds it when it is the open one. */
fun togglePicker(key: String) { OpenPicker.key = if (OpenPicker.key == key) null else key }

@Composable
internal fun Pill(text: String, on: Boolean = false, onClick: () -> Unit) {
    // Known to the popovers, so a press on this pill while another picker is open goes on to it.
    val me = remember { Any() }
    DisposableEffect(me) { onDispose { app.parley.android.ui.components.PickerPills.at.remove(me) } }
    val pillAt = Modifier.onGloballyPositioned { app.parley.android.ui.components.PickerPills.at[me] = it.boundsInWindow() }
    val c = P.colors
    // schedule.tsx pillClass: lit in metal while its picker is open; the words change with a quick cross-fade.
    Box(
        pillAt.height(36.dp).then(if (on) Modifier.metal(c, RoundedCornerShape(11.dp)) else Modifier.clip(RoundedCornerShape(11.dp)).background(c.foreground.copy(alpha = 0.065f)))
            .press(scaleTo = 0.96f, onClick = onClick).padding(horizontal = 12.dp).animateContentSize(androidx.compose.animation.core.spring(dampingRatio = 1f, stiffness = 520f)),
        contentAlignment = Alignment.Center,
    ) {
        androidx.compose.animation.AnimatedContent(text, transitionSpec = { androidx.compose.animation.fadeIn(androidx.compose.animation.core.tween(160)) togetherWith androidx.compose.animation.fadeOut(androidx.compose.animation.core.tween(100)) }, label = "pill") { w ->
            Txt(w, P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp, fontFeatureSettings = "tnum"), color = if (on) c.metalText else c.foreground, weight = FontWeight.Medium, maxLines = 1)
        }
    }
}

internal fun withDay(value: Long, day: Long): Long {
    val v = Calendar.getInstance().apply { timeInMillis = value }
    return Calendar.getInstance().apply { timeInMillis = day; set(Calendar.HOUR_OF_DAY, v.get(Calendar.HOUR_OF_DAY)); set(Calendar.MINUTE, v.get(Calendar.MINUTE)) }.timeInMillis
}

/** schedule.tsx MonthCalendar: a month at a time, the weekdays across the top, today ringed, the chosen day in metal. */
@Composable
fun MonthCalendar(value: Long, min: Long, max: Long, onPick: (Long) -> Unit) {
    val c = P.colors
    var month by remember { mutableLongStateOf(Calendar.getInstance().apply { timeInMillis = startOfDay(value); set(Calendar.DAY_OF_MONTH, 1) }.timeInMillis) }
    val cal = Calendar.getInstance().apply { timeInMillis = month }
    val firstDay = Calendar.getInstance(Fmt.javaLocale).firstDayOfWeek
    val lead = (cal.get(Calendar.DAY_OF_WEEK) - firstDay + 7) % 7
    val daysIn = cal.getActualMaximum(Calendar.DAY_OF_MONTH)
    val earliest = startOfDay(min)
    val last = startOfDay(max)
    val chosen = startOfDay(value)
    val minMonth = Calendar.getInstance().apply { timeInMillis = earliest; set(Calendar.DAY_OF_MONTH, 1) }.timeInMillis
    val maxMonth = Calendar.getInstance().apply { timeInMillis = last; set(Calendar.DAY_OF_MONTH, 1) }.timeInMillis
    val shift = { n: Int -> month = Calendar.getInstance().apply { timeInMillis = month; add(Calendar.MONTH, n) }.timeInMillis }
    val narrow = android.icu.text.DateFormat.getInstanceForSkeleton("EEEEE", Fmt.javaLocale)
    Column(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = 4.dp, bottom = 12.dp)) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 4.dp).padding(bottom = 4.dp), verticalAlignment = Alignment.CenterVertically) {
            Txt(android.icu.text.DateFormat.getInstanceForSkeleton("MMMMy", Fmt.javaLocale).format(java.util.Date(month)), P.type.body.copy(fontSize = 14.5.sp), weight = FontWeight.SemiBold, modifier = Modifier.weight(1f).padding(start = 4.dp))
            NavKey(Lucide.chevronLeft, t("thread.schedule.prevMonth"), month > minMonth) { shift(-1) }
            NavKey(Lucide.chevronRight, t("thread.schedule.nextMonth"), month < maxMonth) { shift(1) }
        }
        Row(Modifier.fillMaxWidth()) {
            for (i in 0 until 7) {
                val d = Calendar.getInstance().apply { set(2026, 0, 4); add(Calendar.DAY_OF_MONTH, (firstDay - 1 + i) % 7) }
                Txt(narrow.format(d.time), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 15.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.weight(1f).padding(vertical = 6.dp))
            }
        }
        val cells = List(lead) { null } + List(daysIn) { i -> Calendar.getInstance().apply { timeInMillis = month; set(Calendar.DAY_OF_MONTH, i + 1) }.timeInMillis }
        for (row in cells.chunked(7)) {
            Row(Modifier.fillMaxWidth().padding(vertical = 2.dp)) {
                for (k in 0 until 7) {
                    val d = row.getOrNull(k)
                    Box(Modifier.weight(1f), contentAlignment = Alignment.Center) {
                        if (d != null) {
                            val off = d < earliest || d > last
                            val on = d == chosen
                            val today = d == earliest
                            Box(
                                Modifier.size(40.dp).clip(CircleShape)
                                    .then(if (on) Modifier.metal(c, CircleShape) else Modifier)
                                    .then(if (today && !on) Modifier.border(1.dp, c.foreground.copy(alpha = 0.25f), CircleShape) else Modifier)
                                    .press(scaleTo = 0.92f, enabled = !off) { onPick(d) },
                                contentAlignment = Alignment.Center,
                            ) {
                                Txt(Fmt.number(Calendar.getInstance().apply { timeInMillis = d }.get(Calendar.DAY_OF_MONTH)), P.type.body.copy(fontSize = 14.5.sp, fontFeatureSettings = "tnum"), color = if (on) c.metalText else if (off) c.mutedForeground.copy(alpha = 0.4f) else c.foreground, weight = if (on || today) FontWeight.SemiBold else FontWeight.Normal)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun NavKey(icon: app.parley.android.ui.icons.LineIcon, label: String, enabled: Boolean, onClick: () -> Unit) {
    Box(Modifier.size(32.dp).clip(CircleShape).semantics { contentDescription = label }.press(scaleTo = 0.92f, enabled = enabled, onClick = onClick), contentAlignment = Alignment.Center) {
        Icon(icon, if (enabled) P.colors.foreground else P.colors.mutedForeground.copy(alpha = 0.4f), size = 17.dp, stroke = 1.8f)
    }
}

/** schedule.tsx TimeWheels: hour and minute (and AM or PM on a 12-hour clock) as wheels that settle on a value, the chosen row lit. */
@Composable
fun TimeWheels(value: Long, onChange: (Long) -> Unit) {
    val c = P.colors
    val h12 = !android.text.format.DateFormat.is24HourFormat(ParleyApp.instance) && Fmt.clock(0L).let { it.contains("am", true) || it.contains("pm", true) || Fmt.javaLocale.country in setOf("AU", "US", "IN", "CA", "NZ", "PH") }
    val cal = Calendar.getInstance().apply { timeInMillis = value }
    val hours = cal.get(Calendar.HOUR_OF_DAY)
    val minutes = cal.get(Calendar.MINUTE)
    val set = { h: Int, m: Int -> onChange(Calendar.getInstance().apply { timeInMillis = value; set(Calendar.HOUR_OF_DAY, h); set(Calendar.MINUTE, m); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0) }.timeInMillis) }
    val pm = hours >= 12
    val symbols = java.text.DateFormatSymbols.getInstance(Fmt.javaLocale).amPmStrings
    Box(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, bottom = 16.dp), contentAlignment = Alignment.Center) {
        Box(Modifier.fillMaxWidth().height(40.dp).clip(RoundedCornerShape(14.dp)).background(c.foreground.copy(alpha = 0.06f)))
        Row(horizontalArrangement = Arrangement.spacedBy(4.dp), verticalAlignment = Alignment.CenterVertically) {
            if (h12) Wheel(t("thread.schedule.hour"), listOf(12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11), if (hours % 12 == 0) 12 else hours % 12, { Fmt.number(it) }) { h -> set((h % 12) + if (pm) 12 else 0, minutes) }
            else Wheel(t("thread.schedule.hour"), (0..23).toList(), hours, { "%02d".format(it) }) { h -> set(h, minutes) }
            Txt(":", P.type.title.copy(fontSize = 20.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.width(12.dp), align = androidx.compose.ui.text.style.TextAlign.Center)
            Wheel(t("thread.schedule.minute"), (0..59).toList(), minutes, { "%02d".format(it) }) { m -> set(hours, m) }
            if (h12) Wheel(t("thread.schedule.period"), listOf(0, 1), if (pm) 1 else 0, { if (it == 1) symbols[1] else symbols[0] }, wide = true) { p -> set((hours % 12) + if (p == 1) 12 else 0, minutes) }
        }
    }
}

@Composable
internal fun Wheel(label: String, values: List<Int>, value: Int, show: (Int) -> String, wide: Boolean = false, onChange: (Int) -> Unit) {
    val c = P.colors
    val index = values.indexOf(value).coerceAtLeast(0)
    val state = rememberLazyListState(index)
    val fling = rememberSnapFlingBehavior(state)
    val centred by remember { derivedStateOf { state.firstVisibleItemIndex + if (state.firstVisibleItemScrollOffset > 20) 1 else 0 } }
    LaunchedEffect(state.isScrollInProgress) {
        if (!state.isScrollInProgress) {
            val at = centred.coerceIn(0, values.lastIndex)
            if (values[at] != value) onChange(values[at])
        }
    }
    LazyColumn(
        Modifier.width(if (wide) 64.dp else 52.dp).height(200.dp).semantics { contentDescription = label },
        state = state,
        flingBehavior = fling,
        contentPadding = PaddingValues(vertical = 80.dp),
    ) {
        items(values.size) { i ->
            val on = i == centred
            Box(Modifier.fillMaxWidth().height(40.dp).press(scaleTo = 0.96f) { onChange(values[i]) }, contentAlignment = Alignment.Center) {
                Txt(show(values[i]), P.type.title.copy(fontSize = 20.sp, lineHeight = 24.sp, fontFeatureSettings = "tnum"), color = if (on) c.foreground else c.mutedForeground.copy(alpha = 0.55f), weight = if (on) FontWeight.SemiBold else FontWeight.Normal)
            }
        }
    }
}
