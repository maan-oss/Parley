package app.parley.android.ui.components

import androidx.compose.foundation.layout.Box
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

    fun showMany(title: String, chosen: List<String>, onDone: (List<String>) -> Unit) {
        Sheets.show(title) { close ->
            var picked by remember { mutableStateOf(chosen) }
            PickerBody(t("calls.pick.noMatch"), picked) { p -> picked = if (p.id in picked) picked - p.id else picked + p.id }
            Box(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 8.dp, bottom = 20.dp)) {
                Button(t("common.done"), Modifier.fillMaxWidth()) { onDone(picked); close() }
            }
        }
    }

    @Composable
    private fun PickerBody(emptyText: String, picked: List<String>?, onPick: (Person) -> Unit) {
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
            if (shown.isEmpty()) {
                Txt(emptyText, P.type.subhead.copy(fontSize = 14.sp, lineHeight = 21.sp), color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(horizontal = 32.dp, vertical = 40.dp))
            } else LazyColumn(Modifier.fillMaxWidth().heightIn(max = 520.dp)) {
                items(shown, key = { it.id }) { p ->
                    Row(Modifier.fillMaxWidth().press(scaleTo = 0.99f) { onPick(p) }.padding(horizontal = 20.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                        Avatar(p.name, p.hue, p.photo, 44.dp)
                        Spacer(Modifier.width(14.dp))
                        Column(Modifier.weight(1f)) {
                            Txt(p.name, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp), weight = FontWeight.SemiBold, maxLines = 1)
                            Txt("@" + p.handle, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 1)
                        }
                        if (picked != null) PickMark(p.id in picked)
                    }
                }
            }
        }
    }
}
