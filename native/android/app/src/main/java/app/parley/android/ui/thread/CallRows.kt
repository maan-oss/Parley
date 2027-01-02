package app.parley.android.ui.thread

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.calls.CallPermissions
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.menuSurface
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import org.json.JSONObject
import uniffi.parley_core.CallRow
import uniffi.parley_core.ChatRow
import java.util.Calendar

// Calls among a chat's messages, as WhatsApp has them (call-bubble.tsx, lib/call-rows.ts): each call with the person, or in the group,
// at the time it rang. They come from the call log and are never sent anywhere. One that was missed offers Remind me.

/** lib/call-rows.ts callsInChat: a group's calls by the group, a person's by the person. A call link's belong to no chat. */
internal fun callsOf(chat: ChatRow, all: List<CallRow>): List<CallRow> {
    if (chat.kind != "group" && chat.kind != "direct") return emptyList()
    return all.filter { c -> (if (chat.kind == "group") c.chatId == chat.id else c.chatId.isEmpty() && c.userId.isNotEmpty() && c.userId == chat.otherId) && !JSONObject(c.rawJson).has("link") }
}

/** call-bubble.tsx lengthOf: "16 sec", "47 min", "1 hr 5 min". */
internal fun callLength(seconds: Long): String {
    if (seconds < 60) return t("calls.bubble.sec", "count" to seconds.coerceAtLeast(1))
    val minutes = Math.round(seconds / 60.0)
    if (minutes < 60) return t("calls.bubble.min", "count" to minutes)
    val rest = minutes % 60
    return if (rest > 0) t("calls.bubble.hrMin", "hours" to minutes / 60, "minutes" to rest) else t("calls.bubble.hr", "count" to minutes / 60)
}

private fun dial(userId: String, video: Boolean) = CallPermissions.ask(video) { ok ->
    if (ok) app.parley.android.calls.Calls.start(userId, video) else Toasts.show(if (video) t("calls.end.permission") else t("calls.native.needMic"))
}

@Composable
internal fun CallLine(call: CallRow, group: Boolean) {
    if (group) return GroupCallLine(call)
    val c = P.colors
    val mine = call.direction == "out"
    val video = call.media == "video"
    val missed = !mine && call.result != "answered"
    val unanswered = mine && call.result != "answered"
    val ink = if (mine) c.bubbleOutText else c.foreground
    val dim = if (mine) c.bubbleOutText.copy(alpha = 0.72f) else c.mutedForeground
    val title = t(if (missed) (if (video) "calls.bubble.missedVideo" else "calls.bubble.missedVoice") else if (video) "calls.bubble.video" else "calls.bubble.voice")
    val sub = when {
        missed -> t("calls.bubble.tapToCallBack")
        unanswered -> t(if (call.result == "declined") "calls.end.declined" else "calls.end.noAnswer")
        else -> callLength(call.durationS)
    }
    Box(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = 12.dp, bottom = 3.dp), contentAlignment = if (mine) Alignment.CenterEnd else Alignment.CenterStart) {
        BubbleFace(mine, tail = true, Modifier.width(244.dp)) {
            Row(
                Modifier.fillMaxWidth().semantics(mergeDescendants = true) { contentDescription = "$title. $sub" }.press(scaleTo = 0.985f) { dial(call.userId, video) }.padding(horizontal = 11.dp, vertical = 9.dp),
                verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                CallMark(call, video, missed, if (missed) c.danger else ink, if (missed) c.danger.copy(alpha = 0.12f) else ink.copy(alpha = if (mine) 0.14f else 0.07f), if (mine) c.bubbleOut else c.bubbleIn)
                Column(Modifier.weight(1f)) {
                    Txt(title, P.type.bodyMedium.copy(fontSize = 15.sp, lineHeight = 19.sp), color = ink, weight = FontWeight.SemiBold, maxLines = 1)
                    CallSub(sub, call.at, dim)
                }
            }
            if (missed) RemindRow(call)
        }
    }
}

/** What became of it, and when, on one line. */
@Composable
private fun CallSub(sub: String, at: Long, color: androidx.compose.ui.graphics.Color) = Row(verticalAlignment = Alignment.Bottom) {
    Txt(sub, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = color, maxLines = 1, modifier = Modifier.weight(1f))
    Txt(Fmt.clock(at), P.type.caption.copy(fontSize = 11.sp, lineHeight = 15.sp, fontFeatureSettings = "tnum"), color = color, maxLines = 1, modifier = Modifier.padding(start = 10.dp))
}

/** The kind of call in a round, and which way it went at its corner. */
@Composable
private fun CallMark(call: CallRow, video: Boolean, missed: Boolean, ink: androidx.compose.ui.graphics.Color, wash: androidx.compose.ui.graphics.Color, ground: androidx.compose.ui.graphics.Color) {
    Box(Modifier.size(38.dp)) {
        Box(Modifier.size(38.dp).clip(CircleShape).background(wash), contentAlignment = Alignment.Center) {
            Icon(if (missed) (if (video) Lucide.videoOff else Lucide.phoneMissed) else if (video) Glyphs.video else Glyphs.phone, ink, size = 19.dp, stroke = 2f)
        }
        if (!missed) Box(Modifier.align(Alignment.BottomEnd).offset(2.dp, 1.dp).size(14.dp).clip(CircleShape).background(ground), contentAlignment = Alignment.Center) {
            Icon(if (call.direction == "out") Lucide.arrowUpRight else Lucide.arrowDownLeft, if (call.result != "answered") P.colors.danger else if (androidx.core.graphics.ColorUtils.calculateLuminance(android.graphics.Color.rgb(ground.red, ground.green, ground.blue)) > 0.35) androidx.compose.ui.graphics.Color(0xFF15803D) else androidx.compose.ui.graphics.Color(0xFF6BE39A), size = 11.dp, stroke = 2.8f)
        }
    }
}

/** Remind me, at the foot of a missed call; once set, when. */
@Composable
private fun RemindRow(call: CallRow) {
    val c = P.colors
    val set by callbackOf(call.id)
    val label = set?.let { t("calls.callback.bubble", "when" to reminderWhen(it.optLong("at"), System.currentTimeMillis())) } ?: t("calls.callback.remind")
    Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.08f)))
    Row(
        Modifier.fillMaxWidth().height(42.dp).press(scaleTo = 0.98f) { remindCallSheet(call) },
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp, Alignment.CenterHorizontally),
    ) {
        Icon(Lucide.alarmClock, c.freshInk, size = 16.dp, stroke = 2.2f)
        Txt(label, P.type.subhead.copy(fontSize = 14.5.sp), color = if (set == null) c.freshInk else c.foreground, weight = FontWeight.SemiBold, maxLines = 1)
    }
}

/** A group's call: a card in the middle, as wide as a one-to-one call's bubble; a tap calls the group again. A voice chat that has ended says how many joined. */
@Composable
private fun GroupCallLine(call: CallRow) {
    val c = P.colors
    val chat = remember(call.rawJson) { JSONObject(call.rawJson).optJSONObject("voiceChat") }
    val video = call.media == "video"
    val missed = chat == null && call.direction == "in" && call.result != "answered"
    val title = when {
        chat != null -> t("group-call.voiceChat.ended")
        missed -> t(if (video) "calls.bubble.groupMissedVideo" else "calls.bubble.groupMissedVoice")
        else -> t(if (video) "calls.bubble.groupVideo" else "calls.bubble.groupVoice")
    }
    val sub = when {
        chat != null -> callLength(call.durationS) + ", " + t("group-call.voiceChat.joined", "count" to chat.optInt("joined"))
        call.durationS > 0 -> callLength(call.durationS)
        else -> t("calls.bubble.tapToCallBack")
    }
    Box(Modifier.fillMaxWidth().padding(top = 12.dp, bottom = 6.dp), contentAlignment = Alignment.Center) {
        val shape = RoundedCornerShape(19.dp)
        Row(
            Modifier.width(264.dp).noticeFace(c, shape).clip(shape).semantics(mergeDescendants = true) { contentDescription = "$title. $sub" }
                .then(if (chat == null) Modifier.press(scaleTo = 0.985f) { CallPermissions.ask(video) { ok -> if (ok) app.parley.android.calls.GroupCalls.start(call.chatId, video) } } else Modifier)
                .padding(horizontal = 11.dp, vertical = 9.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Box(Modifier.size(38.dp).clip(CircleShape).background(if (missed) c.danger.copy(alpha = 0.12f) else c.foreground.copy(alpha = 0.07f)), contentAlignment = Alignment.Center) {
                Icon(if (chat != null) Lucide.audioLines else if (missed) (if (video) Lucide.videoOff else Lucide.phoneMissed) else if (video) Glyphs.video else Glyphs.phone, if (missed) c.danger else c.foreground, size = 19.dp, stroke = 2f)
            }
            Column(Modifier.weight(1f)) {
                Txt(title, P.type.bodyMedium.copy(fontSize = 14.5.sp, lineHeight = 19.sp), weight = FontWeight.SemiBold, maxLines = 1)
                CallSub(sub, call.at, c.mutedForeground)
            }
        }
    }
}

// ----- Reminders to call back (call-reminders.tsx): one for each call, kept with the account, so every device has it -----

private const val MIN = 60_000L
private const val DAY = 86_400_000L

/** The reminder on a call while it is still to come. */
@Composable
internal fun callbackOf(callId: String): androidx.compose.runtime.State<JSONObject?> {
    val all by ParleyApp.instance.repo.callbacks.collectAsState()
    return remember(callId) { androidx.compose.runtime.derivedStateOf { all.firstOrNull { it.optString("callId") == callId && it.optLong("at") > System.currentTimeMillis() } } }
}

/** call-reminders.tsx quickTimes: soon, later, this evening while it is still ahead, tomorrow morning. */
private fun callbackTimes(now: Long): List<Triple<String, Long, app.parley.android.ui.icons.LineIcon>> {
    fun at(days: Int, hour: Int) = Calendar.getInstance().apply { timeInMillis = now; add(Calendar.DATE, days); set(Calendar.HOUR_OF_DAY, hour); set(Calendar.MINUTE, 0); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0) }.timeInMillis
    return buildList {
        add(Triple("in30", now + 30 * MIN, Lucide.clock3))
        add(Triple("in2h", now + 120 * MIN, Lucide.clock3))
        if (at(0, 20) > now + 150 * MIN) add(Triple("evening", at(0, 20), Lucide.moon))
        add(Triple("tomorrow", at(1, 9), Lucide.sunrise))
    }
}

/** RemindSheet: sets, moves or takes off the reminder to call someone back. */
internal fun remindCallSheet(call: CallRow) {
    val repo = ParleyApp.instance.repo
    Sheets.show(t("calls.callback.title", "name" to call.name.substringBefore(' ').ifEmpty { t("common.unknown") })) { close ->
        val c = P.colors
        val current by callbackOf(call.id)
        val opened = remember { System.currentTimeMillis() }
        var picking by remember { mutableStateOf(false) }
        var at by remember { mutableStateOf((opened + 60 * MIN) / (5 * MIN) * (5 * MIN)) }
        val set = { whenAt: Long ->
            val now = System.currentTimeMillis()
            if (whenAt < now + MIN || whenAt > now + 30 * DAY) Toasts.show(t("calls.callback.badTime"))
            else {
                close()
                repo.remindCall(call, whenAt, current?.optString("id")) { Toasts.show(t("calls.callback.setFor", "when" to reminderWhen(whenAt, now))) }
            }
        }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp)) {
            current?.let {
                Row(
                    Modifier.fillMaxWidth().padding(bottom = 12.dp).clip(RoundedCornerShape(16.dp)).background(c.freshInk.copy(alpha = 0.1f)).padding(horizontal = 16.dp, vertical = 12.dp),
                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    Icon(Lucide.alarmClock, c.freshInk, size = 17.dp, stroke = 2f)
                    Txt(t("calls.callback.setFor", "when" to reminderWhen(it.optLong("at"), opened)), P.type.body.copy(fontSize = 14.5.sp), color = c.freshInk)
                }
            }
            Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp), shadow = false).clip(RoundedCornerShape(20.dp))) {
                for ((key, whenAt, icon) in callbackTimes(opened)) {
                    // "Tomorrow morning" says the day already.
                    TimeRow(icon, t("calls.callback.$key"), if (key == "tomorrow") Fmt.clock(whenAt) else reminderWhen(whenAt, opened)) { set(whenAt) }
                    Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                }
                TimeRow(Lucide.calendarClock, t("calls.callback.custom"), null) { picking = !picking }
            }
            app.parley.android.ui.components.Folds(picking) {
                Column(Modifier.padding(top = 12.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    app.parley.android.ui.updates.DateTimeCard(at, opened, opened + 30 * DAY) { at = it }
                    Button(t("calls.callback.setAction"), Modifier.fillMaxWidth().height(48.dp), icon = Lucide.alarmClock) { set(at) }
                }
            }
            if (current != null) Button(t("calls.callback.remove"), Modifier.padding(top = 12.dp).fillMaxWidth().height(48.dp), ButtonKind.Danger, icon = Lucide.trash2) {
                val id = current?.optString("id").orEmpty()
                close()
                repo.unremindCall(id) { Toasts.show(t("calls.callback.removed")) }
            }
        }
    }
}

/** call-reminder-cards.tsx: a reminder whose time has come while Parley is open. Call or Dismiss takes it away; so does a day. */
@Composable
internal fun DueCallbacks(modifier: Modifier = Modifier) {
    val repo = ParleyApp.instance.repo
    val all by repo.callbacks.collectAsState()
    var now by remember { mutableStateOf(System.currentTimeMillis()) }
    // Woken when the next one is due, not by a clock that runs all day.
    androidx.compose.runtime.LaunchedEffect(all) {
        while (true) {
            now = System.currentTimeMillis()
            val next = all.map { it.optLong("at") }.filter { it > now }.minOrNull() ?: break
            kotlinx.coroutines.delay((next - now).coerceIn(500, 60_000))
        }
    }
    val due = all.lastOrNull { it.optLong("at") <= now && it.optLong("at") > now - DAY }
    var shown by remember { mutableStateOf<JSONObject?>(null) }
    if (due != null) shown = due
    androidx.compose.animation.AnimatedVisibility(
        due != null, modifier,
        enter = androidx.compose.animation.fadeIn() + androidx.compose.animation.slideInVertically(app.parley.android.ui.theme.Motion.springOf(0.42f, 0.14f)) { -it },
        exit = androidx.compose.animation.fadeOut() + androidx.compose.animation.slideOutVertically { -it / 2 },
    ) {
        val r = shown ?: return@AnimatedVisibility
        val c = P.colors
        val person = remember(r) { repo.person(r.optString("userId")) }
        val name = person?.name?.ifEmpty { null } ?: t("common.unknown")
        val video = r.optString("media") == "video"
        val done = { repo.unremindCall(r.optString("id")) {} }
        val shape = RoundedCornerShape(26.dp)
        Column(Modifier.statusBarsPadding().padding(horizontal = 12.dp, vertical = 8.dp).fillMaxWidth().menuSurface(c, shape).clip(shape).padding(14.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Avatar(name, person?.hue ?: 200, person?.photo ?: "", 46.dp)
                Column(Modifier.weight(1f).padding(start = 12.dp)) {
                    Txt(t("calls.callback.dueTitle", "name" to name), P.type.headline.copy(fontSize = 16.sp, lineHeight = 21.sp), weight = FontWeight.SemiBold, maxLines = 1)
                    val call = remember(r) { repo.engine.calls().firstOrNull { it.id == r.optString("callId") } }
                    Txt(
                        call?.let { t(if (video) "calls.callback.dueVideo" else "calls.callback.dueVoice", "time" to "${app.parley.android.ui.components.When.day(it.at)}, ${Fmt.clock(it.at)}") } ?: t(if (video) "calls.videoCall" else "calls.voiceCall"),
                        P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 1,
                    )
                }
                val close = t("calls.callback.dismiss")
                Box(Modifier.size(40.dp).clip(CircleShape).semantics { contentDescription = close }.press { done() }, contentAlignment = Alignment.Center) { Icon(Lucide.x, c.mutedForeground, size = 18.dp) }
            }
            Spacer(Modifier.height(12.dp))
            Button(t("calls.callback.call", "name" to name.substringBefore(' ')), Modifier.fillMaxWidth(), icon = if (video) Glyphs.video else Glyphs.phone) { done(); dial(r.optString("userId"), video) }
        }
    }
}
