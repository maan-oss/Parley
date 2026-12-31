package app.parley.android.ui.thread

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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.data.code
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import app.parley.android.ui.updates.WHEN_ONLINE
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject

// Schedule message (schedule.tsx ScheduleMessageSheet and composer.tsx scheduleLater), and the messages booked to go later in a
// chat, over its message box (scheduled-bar.tsx).

private const val MIN = 60_000L
private const val YEAR = 365L * 86_400_000L

/** What the + menu needs from a chat's message box: the words in it, and a way to empty it once they're booked. */
object ComposerWords {
    val text = mutableStateMapOf<String, () -> String>()
    val clear = mutableStateMapOf<String, () -> Unit>()
    /** Puts the cursor in a chat's box (the keyboard comes up): photos staged from the gallery wait there for their caption. */
    val focus = mutableStateMapOf<String, () -> Unit>()
    /** Puts words back in it (a message taken back). */
    val put = mutableStateMapOf<String, (String) -> Unit>()

    /** Bumped when a chat's booked messages change, so its bar loads them again. */
    val booked = mutableStateMapOf<String, Int>()
}

private fun failText(res: JSONObject?): String {
    val code = res?.optString("code").orEmpty()
    return t(if (code.contains('.')) "errors.$code" else "errors.sync.offline")
}

/** The + menu's Schedule: the words in the box, or a word that they have to be typed first. */
internal fun scheduleFromMenu(chatId: String, direct: Boolean, replyTo: String?, onBooked: () -> Unit) {
    val words = ComposerWords.text[chatId]?.invoke()?.trim().orEmpty()
    if (words.isEmpty()) return Toasts.show(t("thread.schedule.typeFirst"))
    scheduleSheet(chatId, words, direct, replyTo, onBooked)
}

/** schedule.tsx ScheduleMessageSheet: the words as they'll go, the quick times, the day and time, and Schedule for…. */
private fun scheduleSheet(chatId: String, words: String, direct: Boolean, replyTo: String?, onBooked: () -> Unit) {
    Sheets.show(t("thread.schedule.title")) { close ->
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val scope = rememberCoroutineScope()
        val opened = remember { System.currentTimeMillis() }
        var now by remember { mutableLongStateOf(opened) }
        LaunchedEffect(Unit) { while (true) { app.parley.android.data.rest(15_000); now = System.currentTimeMillis() } }
        // Opens on an hour from now, on the next five minutes.
        var at by remember { mutableLongStateOf(Math.ceil((opened + 60 * MIN) / (5.0 * MIN)).toLong() * 5 * MIN) }
        var busy by remember { mutableStateOf(false) }
        val waiting = at == WHEN_ONLINE
        // The day and time stay as they were while they fold away for "When online", and are there again when it is taken back.
        var timed by remember { mutableLongStateOf(at) }
        if (!waiting && timed != at) timed = at
        val bad = !waiting && (at < now + MIN || at > now + YEAR)
        app.parley.android.ui.components.FoldColumn(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 16.dp), gap = 12.dp) {
            // The words, as they will go: in the chat's own sent bubble, the first lines of a long message.
            Box(Modifier.fillMaxWidth().padding(end = 10.dp), contentAlignment = Alignment.CenterEnd) {
                Box(Modifier.widthIn(max = 280.dp).clip(RoundedCornerShape(topStart = 20.dp, topEnd = 6.dp, bottomEnd = 20.dp, bottomStart = 20.dp)).background(c.bubbleOut).padding(horizontal = 12.dp, vertical = 7.dp)) {
                    Txt(words, P.type.body.copy(fontSize = 14.5.sp, lineHeight = 19.sp), color = c.bubbleOutText, maxLines = 2)
                }
            }
            app.parley.android.ui.updates.QuickTimes(at, now, if (direct) waiting else null, compact = true) { at = it }
            app.parley.android.ui.components.Folds(!waiting) {
                app.parley.android.ui.updates.DateTimeCard(timed, now, now + YEAR) { at = it }
            }
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                if (bad) Txt(t("errors.schedule.badTime"), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp, fontWeight = FontWeight.Normal), color = c.destructive, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.fillMaxWidth())
                val label = if (waiting) t("thread.schedule.actionOnline") else t("thread.schedule.actionAt", "when" to app.parley.android.ui.updates.scheduleWhen(at))
                Button(label, Modifier.fillMaxWidth(), icon = if (waiting) Lucide.wifi else Lucide.calendarClock, enabled = !bad, busy = busy) {
                    if (busy || bad) return@Button
                    busy = true
                    scope.launch {
                        val res: JSONObject = try { JSONObject(kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.engine.scheduleText(chatId, words, replyTo, at) }) } catch (e: uniffi.parley_core.EngineException) {
                            JSONObject().put("code", e.code())
                        } catch (e: Exception) { JSONObject().put("code", "sync.offline") }
                        busy = false
                        if (res.optBoolean("ok")) {
                            Toasts.show(if (waiting) t("thread.schedule.actionOnline") else t("thread.schedule.booked", "when" to "${Fmt.date(at)}, ${Fmt.clock(at)}"))
                            ComposerWords.clear[chatId]?.invoke()
                            ComposerWords.booked[chatId] = (ComposerWords.booked[chatId] ?: 0) + 1
                            onBooked()
                            close()
                        } else Toasts.show(failText(res))
                    }
                }
            }
        }
    }
}

/** One booked message as the server lists it (lib/server/scheduled.ts Scheduled). */
private class Booked(val id: String, val messageId: String, val sendAt: Long, val failed: String, val series: String, val repeat: String)

/**
 * scheduled-bar.tsx ScheduledBar: the messages booked to go later in this chat, over the message box. Each shows its words (read
 * from this device, where they were sealed; another device shows a plain label), when it goes or why it couldn't, and Send now
 * or Cancel. It loads when the chat opens, after a booking, and, while something is booked, when the chat's messages change.
 */
@Composable
internal fun ScheduledBar(chatId: String) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val scope = rememberCoroutineScope()
    var rows by remember(chatId) { mutableStateOf<List<Booked>>(emptyList()) }
    var busy by remember { mutableStateOf<String?>(null) }
    var reload by remember { mutableIntStateOf(0) }
    val version by repo.version(chatId).collectAsState(0L)
    val booked = ComposerWords.booked[chatId] ?: 0
    val watched = if (rows.isNotEmpty()) version else 0L
    LaunchedEffect(chatId, booked, watched, reload) {
        val res = repo.action("listScheduled", JSONArray().put(chatId).toString()) ?: return@LaunchedEffect
        val list = res.optJSONArray("scheduled") ?: return@LaunchedEffect
        val seen = HashSet<String>()
        rows = List(list.length()) { list.getJSONObject(it) }
            .filter { it.optString("chatId") == chatId }
            .map { Booked(it.optString("id"), it.optString("messageId"), it.optLong("sendAt"), it.optString("failed").takeIf { f -> f != "null" }.orEmpty(), it.optString("series").takeIf { f -> f != "null" }.orEmpty(), it.optString("repeat").takeIf { f -> f != "null" }.orEmpty()) }
            // A repeating message's next time stands for it.
            .filter { it.series.isEmpty() || it.failed.isNotEmpty() || seen.add(it.series) }
    }
    fun run(name: String, id: String) {
        busy = id
        scope.launch {
            val res = repo.action(name, JSONArray().put(id).toString())
            busy = null
            if (res == null || !res.optBoolean("ok")) Toasts.show(failText(res))
            reload++
        }
    }
    app.parley.android.ui.components.Folds(rows.isNotEmpty()) {
        Column(
            Modifier.padding(start = 68.dp, end = 12.dp, bottom = 6.dp).fillMaxWidth().glass(c, RoundedCornerShape(16.dp), floating = true).padding(start = 12.dp, end = 4.dp, top = 7.dp, bottom = 5.dp),
            verticalArrangement = Arrangement.spacedBy(2.dp),
        ) {
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Icon(Lucide.clock3, c.mutedForeground, size = 12.dp, stroke = 2f)
                Txt(t("thread.schedule.barTitle") + if (rows.size > 1) " · ${rows.size}" else "", P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 15.sp), color = c.mutedForeground, weight = FontWeight.Medium)
            }
            // The next one to go; the rest wait behind it (the count is in the title).
            rows.sortedBy { it.sendAt }.take(1).forEach { r ->
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Column(Modifier.weight(1f)) {
                        val words = remember(r.messageId) { runCatching { repo.engine.sealedWords(r.messageId) }.getOrNull() }
                        Txt(words ?: t("thread.schedule.hidden"), P.type.body.copy(fontSize = 13.5.sp, lineHeight = 17.sp), maxLines = 1)
                        val line = when {
                            r.failed.isNotEmpty() -> t("errors.${r.failed}")
                            r.sendAt == WHEN_ONLINE -> t("thread.schedule.actionOnline")
                            // Today, the time alone: the bar is one short line.
                            else -> t("thread.schedule.sendsAt", "when" to if (Fmt.dayLabel(r.sendAt) == Fmt.dayLabel(System.currentTimeMillis())) Fmt.clock(r.sendAt) else "${Fmt.date(r.sendAt)}, ${Fmt.clock(r.sendAt)}")
                        }
                        Txt(line, P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 15.sp, fontWeight = FontWeight.Normal), color = if (r.failed.isNotEmpty()) c.destructive else c.mutedForeground, maxLines = if (r.failed.isNotEmpty()) 2 else 1)
                    }
                    val off = busy == r.id
                    BarKey(t("thread.schedule.sendNow"), true, off) { run("sendScheduledMessageNow", r.id) }
                    BarKey(t("thread.schedule.cancel"), false, off) { run("cancelScheduledMessage", r.id) }
                }
            }
        }
    }
}

@Composable
private fun BarKey(label: String, strong: Boolean, off: Boolean, onClick: () -> Unit) {
    val c = P.colors
    Box(
        Modifier.height(30.dp).clip(CircleShape).alpha(if (off) 0.5f else 1f).press(enabled = !off, scaleTo = 0.96f, onClick = onClick).padding(horizontal = 9.dp),
        contentAlignment = Alignment.Center,
    ) { Txt(label, P.type.footnote.copy(fontSize = 12.5.sp), color = if (strong) c.foreground else c.mutedForeground, weight = if (strong) FontWeight.Medium else FontWeight.Normal) }
}
