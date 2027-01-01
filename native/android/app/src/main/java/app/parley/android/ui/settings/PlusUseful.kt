package app.parley.android.ui.settings

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.P
import app.parley.android.ui.thread.EmojiPanel
import app.parley.android.ui.thread.REACTIONS
import org.json.JSONArray
import org.json.JSONObject
import java.util.Calendar

// Parley Plus's useful three (plus-useful.tsx): focus times (one folder is all that can alert, in the hours picked: the server
// keeps the alerts to it), the six reactions over a held message, and each chat's folders named on its row.

internal val FOCUS_ICON = LineIcon("focus", "M3 7V5a2 2 0 0 1 2-2h2", "M17 3h2a2 2 0 0 1 2 2v2", "M21 17v2a2 2 0 0 1-2 2h-2", "M7 21H5a2 2 0 0 1-2-2v-2", "M9,12a3,3 0 1,0 6,0a3,3 0 1,0 -6,0")

/** A focus time that is running (lib/focus.ts focusRunning): its folder, and when it ends. */
class FocusNow(val folderId: String, val name: String, val until: Long)

object Focus {
    private const val DAY = 24 * 60
    internal fun list(s: JSONObject): List<JSONObject> = s.optJSONArray("focusTimes")?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } }.orEmpty()
    internal fun days(f: JSONObject): List<Int> = f.optJSONArray("days")?.let { a -> (0 until a.length()).map { a.optInt(it) } }.orEmpty()

    /** How many minutes of a focus time are left at a day (0 is Sunday) and minute, or 0 when it isn't running. */
    internal fun left(f: JSONObject, day: Int, minute: Int): Int {
        if (f.optBoolean("off")) return 0
        val from = f.optInt("from"); val to = f.optInt("to"); val on = days(f)
        if (from < to) return if (day in on && minute in from until to) to - minute else 0
        if (day in on && minute >= from) return DAY - minute + to
        return if ((day + 6) % 7 in on && minute < to) to - minute else 0
    }

    /** The one running now that lasts longest, for an account with Plus. */
    fun running(s: JSONObject, folders: List<Pair<String, String>>, now: Long): FocusNow? {
        val all = list(s)
        if (all.isEmpty() || folders.isEmpty() || s.optLong("focusPaused") > now) return null
        val zone = s.optString("focusZone").takeIf { it.isNotEmpty() }?.let { java.util.TimeZone.getTimeZone(it) } ?: java.util.TimeZone.getDefault()
        val k = Calendar.getInstance(zone).apply { timeInMillis = now }
        val day = k.get(Calendar.DAY_OF_WEEK) - 1; val minute = k.get(Calendar.HOUR_OF_DAY) * 60 + k.get(Calendar.MINUTE)
        return all.mapNotNull { f -> val n = left(f, day, minute); val g = folders.firstOrNull { it.first == f.optString("folderId") }; if (n > 0 && g != null) FocusNow(g.first, g.second, (now / 60_000 + n) * 60_000) else null }.maxByOrNull { it.until }
    }

    fun end(now: FocusNow) = ParleyApp.instance.repo.changeSettings(JSONObject().put("focusPaused", now.until))
}

/** The six over a held message: the person's own with Plus, else the app's. */
internal fun quickReactions(): List<String> {
    val a = ParleyApp.instance.repo.settings.value.optJSONArray("reactionPicks") ?: return REACTIONS
    val own = (0 until a.length()).map { a.optString(it) }
    return if (own.size == 6 && own.none { it.isEmpty() } && hasPlus()) own else REACTIONS
}

private fun clock(m: Int) = Fmt.clock(Calendar.getInstance().apply { set(Calendar.HOUR_OF_DAY, m / 60); set(Calendar.MINUTE, m % 60) }.timeInMillis)

private fun weekDays(): List<Int> { val first = Calendar.getInstance(Fmt.javaLocale).firstDayOfWeek - 1; return (0..6).map { (first + it) % 7 } }
private fun dayName(d: Int, style: java.time.format.TextStyle) = java.time.DayOfWeek.of(if (d == 0) 7 else d).getDisplayName(style, Fmt.javaLocale).removeSuffix(".")

/** "Mon – Fri", "Sat, Sun": runs of three days or more joined. */
private fun dayText(on: List<Int>): String {
    val week = weekDays(); val runs = ArrayList<MutableList<Int>>()
    for (i in week.indices) if (week[i] in on) { if (i > 0 && week[i - 1] in on && runs.isNotEmpty()) runs.last().add(week[i]) else runs.add(mutableListOf(week[i])) }
    val s = java.time.format.TextStyle.SHORT
    return runs.joinToString(", ") { r -> if (r.size > 2) "${dayName(r.first(), s)} – ${dayName(r.last(), s)}" else r.joinToString(", ") { dayName(it, s) } }
}

/** The top of each: the phone, and what it does in a line. */
@Composable
internal fun PerkTop(perk: String, row: String, text: String) {
    val c = P.colors
    Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
        PlusDemo(perk, tall = 290.dp)
        Txt(t(row), P.type.title.copy(fontSize = 23.sp, lineHeight = 28.sp, letterSpacing = (-0.46).sp), weight = FontWeight.Bold, align = TextAlign.Center, modifier = Modifier.padding(top = 16.dp))
        Txt(t(text), P.type.body.copy(fontSize = 14.5.sp, lineHeight = 20.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(top = 6.dp).widthIn(max = 340.dp))
    }
}

internal object PlusUseful {
    private val repo get() = ParleyApp.instance.repo
    private fun save(times: List<JSONObject>) = repo.changeSettings(JSONObject().put("focusTimes", JSONArray(times)).put("focusZone", java.util.TimeZone.getDefault().id).put("focusPaused", 0))

    // ----- Focus times -----

    @Composable
    fun FocusBody() {
        val c = P.colors
        val settings by repo.settings.collectAsStateWithLifecycle()
        val folders by produceState(emptyList<Pair<String, String>>(), app.parley.android.ui.chats.FolderEditor.saved) {
            value = runCatching { JSONArray(repo.engine.ownList("folders")).let { a -> (0 until a.length()).map { a.getJSONObject(it).let { f -> f.optString("id") to f.optString("name") } } } }.getOrDefault(emptyList())
        }
        val times = Focus.list(settings)
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            PerkTop("focus", "settings.plus.row.focus", "settings.plus.perkText.focus")
            if (times.isNotEmpty()) Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) {
                times.forEachIndexed { i, f ->
                    val name = folders.firstOrNull { it.first == f.optString("folderId") }?.second
                    val on = !f.optBoolean("off")
                    Row(
                        Modifier.fillMaxWidth().heightIn(min = 62.dp).press(scaleTo = 0.99f) { editor(f, folders, times) }.padding(horizontal = 16.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Icon(Lucide.folders, c.foreground, size = 20.dp, stroke = 1.8f)
                        Column(Modifier.weight(1f)) {
                            Txt(name ?: t("chats.folders.edit"), P.type.bodyMedium.copy(fontSize = 15.5.sp), color = if (on && name != null) c.foreground else c.mutedForeground, maxLines = 1)
                            Txt(dayText(Focus.days(f)) + " · " + t("settings.family.quiet.span", "from" to clock(f.optInt("from")), "to" to clock(f.optInt("to"))), P.type.caption.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1)
                        }
                        Box(Modifier.semantics { contentDescription = name.orEmpty() }) {
                            Toggle(on) { v -> save(times.map { x -> if (x.optString("id") == f.optString("id")) JSONObject(x.toString()).also { if (v) it.remove("off") else it.put("off", true) } else x }) }
                        }
                    }
                    if (i < times.lastIndex) Box(Modifier.padding(start = 48.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                }
            }
            Button(t(if (folders.isEmpty()) "chats.folders.new" else "settings.focus.new"), Modifier.fillMaxWidth(), kind = if (times.isEmpty()) ButtonKind.Metal else ButtonKind.Glass, icon = Lucide.plus, enabled = times.size < 10) {
                if (folders.isEmpty()) app.parley.android.ui.chats.FolderEditor.open(null, "", emptySet(), null, over = true) else editor(null, folders, times)
            }
            Txt(t("settings.focus.note"), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth())
        }
    }

    private fun editor(time: JSONObject?, folders: List<Pair<String, String>>, times: List<JSONObject>) = Sheets.push(t(if (time == null) "settings.focus.new" else "settings.mode.focus")) { close ->
        val c = P.colors
        var folder by remember { mutableStateOf(time?.optString("folderId") ?: folders.firstOrNull()?.first.orEmpty()) }
        var on by remember { mutableStateOf(time?.let { Focus.days(it) } ?: listOf(1, 2, 3, 4, 5)) }
        var from by remember { mutableIntStateOf(time?.optInt("from") ?: (9 * 60)) }
        var to by remember { mutableIntStateOf(time?.optInt("to") ?: (17 * 60)) }
        Column(Modifier.fillMaxWidth().padding(top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Row(Modifier.horizontalScroll(rememberScrollState()).padding(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                folders.forEach { (id, name) -> Pick(name, folder == id, Modifier.height(40.dp), 16) { folder = id } }
            }
            Row(Modifier.fillMaxWidth().padding(horizontal = 20.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                weekDays().forEach { d ->
                    Pick(dayName(d, java.time.format.TextStyle.NARROW), d in on, Modifier.size(44.dp).semantics { contentDescription = dayName(d, java.time.format.TextStyle.FULL) }, 0) { on = if (d in on) on - d else on + d }
                }
            }
            Column(Modifier.padding(horizontal = 20.dp).fillMaxWidth().glass(c, RoundedCornerShape(22.dp))) {
                TimeRow(t("settings.appearance.darkFrom"), from, false) { from = it }
                TimeRow(t("settings.appearance.darkTo"), to, true) { to = it }
            }
            Row(Modifier.fillMaxWidth().padding(horizontal = 20.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                if (time != null) Button(t("common.delete"), kind = ButtonKind.Danger) { save(times.filter { it.optString("id") != time.optString("id") }); close() }
                Button(t("common.save"), Modifier.weight(1f), enabled = on.isNotEmpty() && from != to && folders.any { it.first == folder }) {
                    val f = JSONObject().put("id", time?.optString("id") ?: java.util.UUID.randomUUID().toString()).put("folderId", folder).put("days", JSONArray(on.sorted())).put("from", from).put("to", to)
                    if (time?.optBoolean("off") == true) f.put("off", true)
                    save(if (time == null) times + f else times.map { if (it.optString("id") == time.optString("id")) f else it }); close()
                }
            }
        }
    }

    @Composable
    private fun Pick(word: String, on: Boolean, modifier: Modifier, pad: Int, tap: () -> Unit) {
        val c = P.colors
        Box((if (on) modifier.metal(c, CircleShape) else modifier.glass(c, CircleShape)).press(scaleTo = 0.94f, onClick = tap).padding(horizontal = pad.dp), contentAlignment = Alignment.Center) {
            Txt(word, P.type.bodyMedium.copy(fontSize = 14.5.sp), color = if (on) c.metalText else if (pad == 0) c.mutedForeground else c.foreground, weight = FontWeight.SemiBold, maxLines = 1)
        }
    }

    // ----- The six reactions -----

    @Composable
    fun ReactionsBody() {
        val c = P.colors
        val settings by repo.settings.collectAsStateWithLifecycle()
        val six = remember(settings) { quickReactions() }
        var at by remember { mutableStateOf<Int?>(null) }
        fun keep(list: List<String>) = repo.changeSettings(JSONObject().put("reactionPicks", JSONArray(list)))
        Column(Modifier.fillMaxWidth().padding(bottom = 24.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp)) {
            AnimatedVisibility(at == null, enter = fadeIn(tween(200)) + expandVertically(), exit = fadeOut(tween(140)) + shrinkVertically()) {
                Box(Modifier.padding(horizontal = 20.dp)) { PerkTop("reactions", "settings.plus.row.reactions", "settings.plus.perkText.reactions") }
            }
            Row(Modifier.glass(c, CircleShape).padding(6.dp), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                six.forEachIndexed { i, e ->
                    val k by animateFloatAsState(if (at == i) 1f else 0f, tween(180), label = "pick")
                    Box(
                        Modifier.size(44.dp).graphicsLayer { scaleX = 1f + 0.1f * k; scaleY = scaleX }.clip(CircleShape).background(c.foreground.copy(alpha = 0.12f * k))
                            .semantics { contentDescription = e }.press(scaleTo = 0.9f, haptic = true) { at = if (at == i) null else i },
                        contentAlignment = Alignment.Center,
                    ) { androidx.compose.foundation.text.BasicText(e, style = P.type.body.copy(fontSize = 26.sp, lineHeight = 30.sp)) }
                }
            }
            val place = at
            if (place != null) EmojiPanel(onPick = { e ->
                // One already there changes places with it, so no reaction shows twice.
                val was = six.indexOf(e)
                keep(six.mapIndexed { i, x -> if (i == place) e else if (i == was) six[place] else x })
                at = if (place < 5) place + 1 else null
            }, height = 320.dp)
            else if (six != REACTIONS) Button(t("settings.focus.reset"), kind = ButtonKind.Glass, icon = Lucide.rotateCcw) { keep(REACTIONS) }
            else Txt(t("settings.focus.tapReaction"), P.type.footnote.copy(fontSize = 13.5.sp), color = c.mutedForeground)
        }
    }

    // ----- Folder tags -----

    @Composable
    fun TagsBody() {
        val settings by repo.settings.collectAsStateWithLifecycle()
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            PerkTop("tags", "settings.plus.row.tags", "settings.plus.perkText.tags")
            Box(Modifier.fillMaxWidth().glass(P.colors, RoundedCornerShape(22.dp))) { ToggleRow(t("settings.plus.row.tags"), on = settings.optBoolean("folderTags"), last = true) { v -> repo.changeSettings(JSONObject().put("folderTags", v)) } }
        }
    }
}
