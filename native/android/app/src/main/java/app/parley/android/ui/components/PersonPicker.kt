package app.parley.android.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.ui.draw.clip
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import uniffi.parley_core.Person

/** The people this account knows (pickers.tsx useDirectory): everyone in a direct chat, then everyone in its groups, by name. */
fun knownPeople(): List<Person> {
    val repo = ParleyApp.instance.repo
    val me = repo.me.value?.id
    val ids = LinkedHashSet<String>()
    for (c in repo.chats.value) {
        c.otherId?.let { ids += it }
        if (c.kind == "group") ids += c.memberIds
    }
    val blocked = runCatching { repo.engine.blocked().toSet() }.getOrDefault(emptySet())
    return ids.filter { it != me && it !in blocked }.mapNotNull { repo.person(it) }.sortedBy { it.name.lowercase() }
}

/**
 * pickers.tsx ContactSheet: a search by name or username over the people this account knows, and anyone on Parley found by
 * their username; each a row with their picture, name and handle. `multi`: a list to tick (Favourites), saved with Done.
 */
object PersonPicker {
    private suspend fun foldersWithPeople(known: Set<String>): List<Pair<String, List<String>>> = runCatching {
        val repo = ParleyApp.instance.repo
        val a = org.json.JSONArray(repo.engine.ownList("folders"))
        (0 until a.length()).map { i ->
            val o = a.getJSONObject(i)
            val chats = o.optJSONArray("chatIds")?.let { c -> (0 until c.length()).map { c.optString(it) } }.orEmpty().toSet()
            o.optString("name") to repo.chats.value.filter { it.id in chats }.mapNotNull { it.otherId }.filter { it in known }.distinct()
        }.filter { it.second.isNotEmpty() }
    }.getOrDefault(emptyList())

    /** `over`: opened from a drawer's form, over it; closed or picked, the form comes back. */
    fun show(title: String, emptyText: String = t("calls.pick.noMatch"), over: Boolean = false, onPick: (Person) -> Unit) {
        val spec = SheetSpec(title) { close ->
            PickerBody(emptyText, null) { p -> close(); onPick(p) }
        }
        if (over) return Sheets.push(spec)
        Sheets.show(title) { close ->
            PickerBody(emptyText, null) { p -> close(); onPick(p) }
        }
    }

    /** Several people; with [folders], a chat folder's people are taken or left all at once; [summary] says the count by Done. */
    fun showMany(title: String, chosen: List<String>, note: String? = null, folders: Boolean = false, over: Boolean = false, summary: ((Int) -> String)? = null, onDone: (List<String>) -> Unit) {
        val spec = SheetSpec(title) { close ->
            var picked by remember { mutableStateOf(chosen) }
            PickerBody(t("calls.pick.noMatch"), picked, note, folders, { picked = it }) { p -> picked = if (p.id in picked) picked - p.id else picked + p.id }
            if (summary != null) Row(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 20.dp), verticalAlignment = Alignment.CenterVertically) {
                Txt(summary(picked.size), P.type.footnote.copy(fontSize = 13.sp), color = P.colors.mutedForeground, modifier = Modifier.weight(1f))
                Button(t("common.done")) { onDone(picked); close() }
            } else Box(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 20.dp)) {
                Button(t("common.done"), Modifier.fillMaxWidth()) { onDone(picked); close() }
            }
        }
        if (over) Sheets.push(spec) else Sheets.show(spec)
    }

    @Composable
    private fun PickerBody(emptyText: String, picked: List<String>?, note: String? = null, folders: Boolean = false, onPicked: (List<String>) -> Unit = {}, onPick: (Person) -> Unit) {
        val c = P.colors
        val repo = ParleyApp.instance.repo
        var q by remember { mutableStateOf("") }
        val known = remember { knownPeople() }
        var found by remember { mutableStateOf(emptyList<Person>()) }
        LaunchedEffect(q) {
            val needle = q.trim().removePrefix("@")
            if (needle.length < 2) { found = emptyList(); return@LaunchedEffect }
            delay(250)
            found = runCatching { repo.engine.findPeople(needle) }.getOrDefault(emptyList()).filter { f -> !f.isMe && known.none { it.id == f.id } }
        }
        val needle = q.trim().removePrefix("@").lowercase()
        val shown = (if (needle.isEmpty()) known else known.filter { it.name.lowercase().contains(needle) || it.handle.lowercase().startsWith(needle) }) + found
        Column(Modifier.fillMaxWidth()) {
            SearchField(q, { q = it }, t("common.search"), Modifier.padding(start = 20.dp, end = 20.dp, bottom = 8.dp))
            if (note != null) Txt(note, P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 18.5.sp), color = c.mutedForeground, modifier = Modifier.padding(start = 28.dp, end = 28.dp, top = 4.dp, bottom = 8.dp))
            // A chat folder with people in it, to take or leave all of them at once (status-privacy.tsx).
            val groups by androidx.compose.runtime.produceState(emptyList<Pair<String, List<String>>>()) { if (folders) value = foldersWithPeople(known.map { it.id }.toSet()) }
            if (groups.isNotEmpty() && needle.isEmpty() && picked != null) Row(
                Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(start = 20.dp, end = 20.dp, bottom = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                for ((name, ids) in groups) {
                    val all = ids.all { it in picked }
                    Row(
                        Modifier.height(36.dp).then(if (all) Modifier.metal(c, CircleShape, lifted = false) else Modifier.clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)))
                            .semantics { selected = all }.press(scaleTo = 0.95f) { onPicked(if (all) picked - ids.toSet() else (picked + ids).distinct()) }.padding(horizontal = 14.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        val ink = if (all) c.metalText else c.foreground
                        Txt(name, P.type.subhead.copy(fontSize = 14.sp), color = ink, weight = FontWeight.Medium)
                        Txt(app.parley.android.data.Fmt.number(ids.size), P.type.subhead.copy(fontSize = 14.sp), color = ink.copy(alpha = 0.6f))
                    }
                }
            }
            if (shown.isEmpty()) {
                Txt(emptyText, P.type.subhead.copy(fontSize = 14.sp, lineHeight = 21.sp), color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 32.dp, vertical = 40.dp))
            } else { val list = androidx.compose.foundation.lazy.rememberLazyListState(); LazyColumn(Modifier.fillMaxWidth().heightIn(max = 520.dp).glassEnds(list), state = list, contentPadding = androidx.compose.foundation.layout.PaddingValues(bottom = if (picked == null) 18.dp else 4.dp)) {
                items(shown, key = { it.id }) { p -> androidx.compose.foundation.layout.Column(moves()) {
                    Row(Modifier.fillMaxWidth().press(scaleTo = 0.99f) { onPick(p) }.padding(horizontal = 20.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                        Avatar(p.name, p.hue, p.photo, 44.dp)
                        Spacer(Modifier.width(14.dp))
                        Column(Modifier.weight(1f)) {
                            Txt(p.name, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp), weight = FontWeight.SemiBold, maxLines = 1)
                            Txt("@" + p.handle, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 1)
                        }
                        if (picked != null) PickMark(p.id in picked)
                    }
                } }
            } }
        }
    }
}
