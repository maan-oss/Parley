package app.parley.android.ui.chats

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.ui.draw.clip
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.BackHeader
import app.parley.android.ui.components.SearchField
import app.parley.android.ui.components.SectionLabel
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Txt
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import uniffi.parley_core.Person

/** Find someone by name or username and open the chat with them. */
@Composable
fun NewChatScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    var query by rememberSaveable { mutableStateOf("") }
    var found by remember { mutableStateOf<List<Person>>(emptyList()) }
    var searching by remember { mutableStateOf(false) }
    var opening by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()
    LaunchedEffect(query) {
        val q = query.trim()
        if (q.length < 2) {
            found = emptyList()
            return@LaunchedEffect
        }
        delay(220)
        searching = true
        found = repo.findPeople(q)
        searching = false
    }
    val known = remember(chats) { chats.filter { it.kind == "direct" && it.otherId != null } }
    fun open(userId: String) {
        if (opening != null) return
        val existing = known.firstOrNull { it.otherId == userId }
        if (existing != null) {
            nav.swap(Route.Thread(existing.id))
            return
        }
        opening = userId
        scope.launch {
            val id = repo.openDirect(userId)
            opening = null
            if (id != null) nav.swap(Route.Thread(id))
        }
    }
    Column(Modifier.fillMaxSize().background(P.colors.background).imePadding()) {
        BackHeader("New chat", onBack = { nav.pop() })
        SearchField(query, { query = it }, "Name or username", Modifier.padding(horizontal = 16.dp))
        LazyColumn(Modifier.fillMaxSize()) {
            if (query.trim().length >= 2) {
                item(key = "found") { SectionLabel(if (searching && found.isEmpty()) "Searching…" else "People on Parley") }
                if (!searching && found.isEmpty()) {
                    item(key = "none") {
                        Txt("No one by that name or username.", P.type.subhead, color = P.colors.mutedForeground, modifier = Modifier.fillMaxWidth().padding(24.dp), align = TextAlign.Center)
                    }
                }
                items(found, key = { "p:" + it.id }) { p -> PersonRow(p.name, "@" + p.handle, p.hue, p.photo, busy = opening == p.id) { open(p.id) } }
            } else {
                item(key = "group") {
                    Row(Modifier.fillMaxWidth().clickable { nav.swap(Route.NewGroup) }.padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.size(46.dp).clip(CircleShape).background(P.colors.muted), contentAlignment = Alignment.Center) { Icon(Lucide.users, P.colors.foreground, size = 22.dp, stroke = 1.9f) }
                        Spacer(Modifier.width(12.dp))
                        Txt("New group", P.type.headline)
                    }
                }
                if (known.isNotEmpty()) item(key = "recent") { SectionLabel("Your chats") }
                items(known, key = { "c:" + it.id }) { c -> PersonRow(c.name, if (c.online) "online" else "", c.hue, c.photo, busy = false) { nav.swap(Route.Thread(c.id)) } }
            }
        }
    }
}

@Composable
fun PersonRow(name: String, sub: String, hue: Int, photo: String, busy: Boolean, onClick: () -> Unit) {
    Row(Modifier.fillMaxWidth().clickable(onClick = onClick).padding(horizontal = 16.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
        Avatar(name, hue, photo, 46.dp)
        Spacer(Modifier.width(12.dp))
        Column(Modifier.weight(1f)) {
            Txt(name, P.type.headline, maxLines = 1)
            if (sub.isNotEmpty()) {
                Spacer(Modifier.height(2.dp))
                Txt(sub, P.type.subhead, color = P.colors.mutedForeground, maxLines = 1)
            }
        }
        if (busy) Box(Modifier.padding(start = 8.dp)) { Spinner(P.colors.mutedForeground, 18.dp) }
    }
}
