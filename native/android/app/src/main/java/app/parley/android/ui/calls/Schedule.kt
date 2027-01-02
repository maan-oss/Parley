package app.parley.android.ui.calls

import androidx.compose.ui.draw.clipToBounds
import app.parley.android.ui.components.moves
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
import androidx.compose.ui.layout.positionInWindow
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
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.drawText
import androidx.compose.ui.semantics.onClick
import androidx.compose.foundation.gestures.detectTapGestures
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

/** What was just booked, moved or cancelled here, shown at once: kept over the account's own list until that has caught up. Null: taken away. */
private val justNow = androidx.compose.runtime.mutableStateMapOf<String, JSONObject?>()

/** Books, moves or cancels a call: the list shows it at once, and goes back to what it was if the server refuses. */
internal suspend fun changeBooking(type: String, id: String, call: JSONObject? = null): Boolean {
    justNow[id] = call
    val engine = ParleyApp.instance.repo.engine
    val op = JSONObject().put("type", type).apply { if (call != null) put("call", call) else put("id", id) }
    if (runCatching { engine.act(op.toString()) }.isFailure) { justNow.remove(id); return false }
    // The account's own list has it by now or in a moment; this copy is let go once it does.
    repeat(20) {
        val kept = accountBookings()[id]
        if (if (call == null) kept == null else kept?.optLong("at") == call.optLong("at")) { justNow.remove(id); return true }
        kotlinx.coroutines.delay(500)
    }
    justNow.remove(id)
    return true
}

private fun accountBookings(): Map<String, JSONObject> {
    val arr = runCatching { org.json.JSONArray(ParleyApp.instance.repo.engine.single("scheduled")) }.getOrNull() ?: return emptyMap()
    return (0 until arr.length()).mapNotNull { arr.optJSONObject(it) }.associateBy { it.optString("id") }
}

fun bookedCalls(): List<Booked> {
    val all = LinkedHashMap(accountBookings())
    justNow.forEach { (id, o) -> if (o == null) all.remove(id) else all[id] = o }
    return all.values.map { o ->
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
            items(upcoming.size, key = { upcoming[it].id }) { i -> androidx.compose.foundation.layout.Column(moves()) {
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
            } }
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
                app.parley.android.ui.components.Folds(withEnd) {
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
                        app.parley.android.ui.components.Menus.show(app.parley.android.ui.components.MenuSpec(listOf(
                            app.parley.android.ui.components.MenuItem("voice", t("calls.voice"), Glyphs.phone, checked = liveMedia.value == "voice") { media = "voice" },
                            app.parley.android.ui.components.MenuItem("video", t("calls.video"), Glyphs.video, checked = liveMedia.value == "video") { media = "video" },
                        ), anchor = typeAt))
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
                        val ok = if (initial != null) {
                            val merged = JSONObject(initial.raw.toString())
                            for (k in call.keys()) merged.put(k, call.get(k))
                            if (!withEnd) merged.remove("until")
                            Toasts.show(t("calls.schedule.updated", "when" to summary, "name" to first))
                            changeBooking("reschedule", initial.id, merged)
                        } else {
                            val id = java.util.UUID.randomUUID().toString().replace("-", "").take(16)
                            Toasts.show(t("calls.schedule.scheduled", "when" to summary, "name" to first))
                            changeBooking("schedule", id, call.put("id", id))
                        }
                        if (!ok) Toasts.show(t("errors.network"))
                    }
                    close()
                }
                if (initial != null) Button(t("calls.schedule.delete"), Modifier.fillMaxWidth(), ButtonKind.Danger, icon = Lucide.trash2) {
                    Confirm.show(t("calls.schedule.deleteTitle"), t("calls.schedule.deleteBody", "name" to (repo.person(initial.userId)?.name?.substringBefore(' ') ?: t("common.someone"))), t("calls.schedule.delete"), danger = true) {
                        repo.scope.launch { if (!changeBooking("unschedule", initial.id)) Toasts.show(t("errors.network")) }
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
fun WhenRow(label: String, value: Long, min: Long, max: Long, dayOnly: Boolean = false, onChange: (Long) -> Unit) {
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
                app.parley.android.ui.components.Popovers.show(dayAt, label, 296, 268, onClose = { if (OpenPicker.key == dateKey) OpenPicker.key = null }) {
                    MonthCalendar(live.value, min, max) { d -> change.value(withDay(live.value, d)); app.parley.android.ui.components.Popovers.close() }
                }
            }
        }
        // A whole day has no time: its pill folds away, and is there again when it does.
        androidx.compose.animation.AnimatedVisibility(!dayOnly, enter = fadeIn(tween(180)) + androidx.compose.animation.expandHorizontally(spring(1f, 520f)), exit = fadeOut(tween(110)) + androidx.compose.animation.shrinkHorizontally(spring(1f, 520f))) { Box(Modifier.padding(start = 8.dp).boundsInto { timeAt = it }) {
            Pill(Fmt.clock(value), on = OpenPicker.key == timeKey) {
                OpenPicker.key = timeKey
                app.parley.android.ui.components.Popovers.show(timeAt, label, 276, 190, onClose = { if (OpenPicker.key == timeKey) OpenPicker.key = null }) {
                    TimeWheels(live.value) { change.value(it) }
                }
            }
        } }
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
    // It takes no room of its own. (Its bounds are asked for by hand: an empty box's come back as the screen's top left corner.)
    Box(Modifier.fillMaxWidth().height(0.dp).onGloballyPositioned { if (it.isAttached) { val p = it.positionInWindow(); at = androidx.compose.ui.geometry.Rect(p.x, p.y, p.x + it.size.width, p.y) } })
    val open = OpenPicker.key == key
    LaunchedEffect(open) {
        if (!open) return@LaunchedEffect
        // The field sits just above where this stands: the card opens under it, at its end.
        val under = PickerFields.at[key]?.takeIf { it.width > 0f } ?: androidx.compose.ui.geometry.Rect(at.left, at.top - 44f, at.right, at.top)
        app.parley.android.ui.components.Popovers.show(under, label ?: "", 292, if (label != null) 280 else 256, onClose = { if (OpenPicker.key == key) OpenPicker.key = null }) {
            val c = P.colors
            if (label != null) Txt(label, P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 8.dp, top = 2.dp, bottom = 8.dp))
            val m = live.value
            val stamp = Calendar.getInstance().apply { set(Calendar.HOUR_OF_DAY, ((m % 1440) + 1440) % 1440 / 60); set(Calendar.MINUTE, ((m % 60) + 60) % 60); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0) }.timeInMillis
            TimeWheels(stamp) { next -> val k = Calendar.getInstance().apply { timeInMillis = next }; change.value(k.get(Calendar.HOUR_OF_DAY) * 60 + k.get(Calendar.MINUTE)) }
        }
    }
}

/** Where the field that opens a picker is, by the picker's key: its card grows out of it. */
object PickerFields { val at = HashMap<String, androidx.compose.ui.geometry.Rect>() }
fun Modifier.pickerField(key: String): Modifier = this.onGloballyPositioned { PickerFields.at[key] = it.boundsInWindow() }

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
        pillAt.height(36.dp).then(if (on) Modifier.metal(c, CircleShape) else Modifier.glass(c, CircleShape))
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

/** A month worked out once: each day it has, in the weeks it falls in. */
private class MonthOf(month: Long, firstDay: Int) {
    val lead: Int
    val days: List<Long>
    val weeks: Int
    init {
        val cal = Calendar.getInstance().apply { timeInMillis = month }
        lead = (cal.get(Calendar.DAY_OF_WEEK) - firstDay + 7) % 7
        days = List(cal.getActualMaximum(Calendar.DAY_OF_MONTH)) { i -> Calendar.getInstance().apply { timeInMillis = month; set(Calendar.DAY_OF_MONTH, i + 1) }.timeInMillis }
        weeks = (lead + days.size + 6) / 7
    }
}

private val WEEK_H = 37.dp

/**
 * schedule.tsx MonthCalendar: a month at a time, the weekdays across the top, today ringed, the chosen day in metal. Only as tall as the
 * month is. Its days are drawn as one picture with one touch over it: forty-two boxes each with words in them, built as the card was
 * coming out of its pill, were what made it stutter.
 */
@Composable
fun MonthCalendar(value: Long, min: Long, max: Long, onPick: (Long) -> Unit) {
    val c = P.colors
    var month by remember { mutableLongStateOf(Calendar.getInstance().apply { timeInMillis = startOfDay(value); set(Calendar.DAY_OF_MONTH, 1) }.timeInMillis) }
    val firstDay = remember { Calendar.getInstance(Fmt.javaLocale).firstDayOfWeek }
    val earliest = remember(min) { startOfDay(min) }
    val last = remember(max) { startOfDay(max) }
    val chosen = remember(value) { startOfDay(value) }
    val minMonth = remember(earliest) { Calendar.getInstance().apply { timeInMillis = earliest; set(Calendar.DAY_OF_MONTH, 1) }.timeInMillis }
    val maxMonth = remember(last) { Calendar.getInstance().apply { timeInMillis = last; set(Calendar.DAY_OF_MONTH, 1) }.timeInMillis }
    var way by remember { androidx.compose.runtime.mutableIntStateOf(0) }
    val shift = { n: Int -> way = n; month = Calendar.getInstance().apply { timeInMillis = month; add(Calendar.MONTH, n) }.timeInMillis }
    val names = remember { val f = android.icu.text.DateFormat.getInstanceForSkeleton("EEEEE", Fmt.javaLocale); List(7) { i -> f.format(Calendar.getInstance().apply { set(2026, 0, 4); add(Calendar.DAY_OF_MONTH, (firstDay - 1 + i) % 7) }.time) } }
    val title = remember { android.icu.text.DateFormat.getInstanceForSkeleton("MMMMy", Fmt.javaLocale) }
    Column(Modifier.fillMaxWidth().padding(start = 2.dp, end = 2.dp)) {
        Row(Modifier.fillMaxWidth().padding(start = 9.dp, end = 2.dp), verticalAlignment = Alignment.CenterVertically) {
            Txt(title.format(java.util.Date(month)), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
            NavKey(Lucide.chevronLeft, t("thread.schedule.prevMonth"), month > minMonth) { shift(-1) }
            NavKey(Lucide.chevronRight, t("thread.schedule.nextMonth"), month < maxMonth) { shift(1) }
        }
        Row(Modifier.fillMaxWidth()) {
            for (n in names) Txt(n, P.type.caption.copy(fontSize = 11.sp, lineHeight = 14.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.weight(1f).padding(top = 3.dp, bottom = 3.dp))
        }
        // The next month slides in from its side as this one slides out, the card going to its height with it.
        androidx.compose.animation.AnimatedContent(
            month, Modifier.fillMaxWidth().clipToBounds(),
            transitionSpec = {
                val move = tween<androidx.compose.ui.unit.IntOffset>(260, easing = app.parley.android.ui.theme.Motion.Push)
                (androidx.compose.animation.slideInHorizontally(move) { it * way } togetherWith androidx.compose.animation.slideOutHorizontally(move) { -it * way }) using androidx.compose.animation.SizeTransform(clip = false) { _, _ -> tween(260, easing = app.parley.android.ui.theme.Motion.Push) }
            },
            label = "month",
        ) { shown ->
            val m = remember(shown) { MonthOf(shown, firstDay) }
            Days(m, chosen, earliest, last, onPick)
        }
    }
}

@Composable
private fun Days(m: MonthOf, chosen: Long, earliest: Long, last: Long, onPick: (Long) -> Unit) {
    val c = P.colors
    val measurer = androidx.compose.ui.text.rememberTextMeasurer(64)
    val style = P.type.body.copy(fontSize = 15.sp, lineHeight = 18.sp, fontFeatureSettings = "tnum")
    val words = remember(m, style) { List(m.days.size) { i -> Fmt.number(i + 1) } }
    val plain = remember(m, style) { words.map { measurer.measure(it, style) } }
    val bold = remember(m, style) { words.map { measurer.measure(it, style.copy(fontWeight = FontWeight.SemiBold)) } }
    val feel = androidx.compose.ui.platform.LocalHapticFeedback.current
    val rtl = androidx.compose.ui.platform.LocalLayoutDirection.current == androidx.compose.ui.unit.LayoutDirection.Rtl
    val pick by androidx.compose.runtime.rememberUpdatedState(onPick)
    val say = remember { android.icu.text.DateFormat.getInstanceForSkeleton("EEEEdMMMM", Fmt.javaLocale) }
    androidx.compose.foundation.layout.BoxWithConstraints(
        Modifier.fillMaxWidth().height(WEEK_H * m.weeks)
            .drawBehind {
                val w = size.width / 7f; val h = WEEK_H.toPx(); val r = 17.dp.toPx()
                for ((i, d) in m.days.withIndex()) {
                    val at = m.lead + i; val col = at % 7
                    val x = w * ((if (rtl) 6 - col else col) + 0.5f); val y = h * (at / 7 + 0.5f)
                    val on = d == chosen; val today = d == earliest; val off = d < earliest || d > last
                    if (on) drawCircle(Brush.verticalGradient(listOf(c.metalTop, c.metalMid, c.metalBottom), y - r, y + r), r, androidx.compose.ui.geometry.Offset(x, y))
                    else if (today) drawCircle(c.foreground.copy(alpha = 0.25f), r, androidx.compose.ui.geometry.Offset(x, y), style = androidx.compose.ui.graphics.drawscope.Stroke(1.dp.toPx()))
                    val t = if (on || today) bold[i] else plain[i]
                    drawText(t, if (on) c.metalText else if (off) c.mutedForeground.copy(alpha = 0.4f) else c.foreground, androidx.compose.ui.geometry.Offset(x - t.size.width / 2f, y - t.size.height / 2f))
                }
            }
            .pointerInput(m, earliest, last, rtl) {
                detectTapGestures { p ->
                    val col = (p.x / (size.width / 7f)).toInt().coerceIn(0, 6).let { if (rtl) 6 - it else it }
                    val d = m.days.getOrNull((p.y / WEEK_H.toPx()).toInt() * 7 + col - m.lead) ?: return@detectTapGestures
                    if (d in earliest..last) { feel.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.TextHandleMove); pick(d) }
                }
            },
    ) {
        // The places of the days, for a screen reader.
        val w = maxWidth / 7
        for ((i, d) in m.days.withIndex()) if (d in earliest..last) {
            val at = m.lead + i
            Spacer(Modifier.offset(w * (at % 7), WEEK_H * (at / 7)).size(w, WEEK_H).semantics { contentDescription = say.format(java.util.Date(d)); role = androidx.compose.ui.semantics.Role.Button; this.onClick { pick(d); true } })
        }
    }
}

@Composable
private fun NavKey(icon: app.parley.android.ui.icons.LineIcon, label: String, enabled: Boolean, onClick: () -> Unit) {
    Box(Modifier.size(32.dp).clip(CircleShape).semantics { contentDescription = label }.press(scaleTo = 0.92f, enabled = enabled, onClick = onClick), contentAlignment = Alignment.Center) {
        Icon(icon, if (enabled) P.colors.foreground else P.colors.mutedForeground.copy(alpha = 0.4f), size = 17.dp, stroke = 1.8f)
    }
}
