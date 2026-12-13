package app.parley.android.ui.chats

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.BackHeader
import app.parley.android.ui.components.Field
import app.parley.android.ui.components.PrimaryButton
import app.parley.android.ui.components.SearchField
import app.parley.android.ui.components.SectionLabel
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch

/** Someone picked for a group: who they are, as the row showed them. */
private data class Pick(val id: String, val name: String, val hue: Int, val photo: String)

/**
 * A new group in two steps: the people (from your chats, or found by name), then its name. The name is sealed on this phone
 * with the group's own key; only the members' devices can read it.
 */
@Composable
fun NewGroupScreen(nav: Navigator) {
    var naming by remember { mutableStateOf(false) }
    val picked = remember { mutableStateListOf<Pick>() }
    if (!naming) PickPeople(nav, picked) { naming = true } else NameGroup(nav, picked) { naming = false }
}

@Composable
private fun PickPeople(nav: Navigator, picked: MutableList<Pick>, onNext: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    var query by remember { mutableStateOf("") }
    var found by remember { mutableStateOf<List<Pick>>(emptyList()) }
    LaunchedEffect(query) {
        val q = query.trim()
        if (q.length < 2) {
            found = emptyList()
            return@LaunchedEffect
        }
        delay(220)
        found = repo.findPeople(q).filter { !it.isMe }.map { Pick(it.id, it.name, it.hue, it.photo) }
    }
    val known = remember(chats) { chats.filter { it.kind == "direct" && it.otherId != null }.map { Pick(it.otherId!!, it.name, it.hue, it.photo) } }
    fun toggle(p: Pick) {
        val at = picked.indexOfFirst { it.id == p.id }
        if (at >= 0) picked.removeAt(at) else picked.add(p)
    }
    Column(Modifier.fillMaxSize().background(P.colors.background).imePadding()) {
        BackHeader("New group", onBack = { nav.pop() }) {
            Txt(
                "Next",
                P.type.headline,
                color = if (picked.isEmpty()) P.colors.mutedForeground else P.colors.foreground,
                modifier = Modifier.press(enabled = picked.isNotEmpty(), onClick = onNext).padding(horizontal = 8.dp, vertical = 8.dp),
            )
        }
        AnimatedVisibility(picked.isNotEmpty(), enter = expandVertically() + fadeIn(), exit = shrinkVertically() + fadeOut()) {
            LazyRow(contentPadding = PaddingValues(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(14.dp), modifier = Modifier.padding(bottom = 10.dp)) {
                items(picked, key = { it.id }) { p ->
                    Column(Modifier.width(60.dp).press { toggle(p) }, horizontalAlignment = Alignment.CenterHorizontally) {
                        Box {
                            Avatar(p.name, p.hue, p.photo, 52.dp)
                            Box(
                                Modifier.align(Alignment.TopEnd).size(20.dp).clip(CircleShape).background(P.colors.foreground).border(2.dp, P.colors.background, CircleShape),
                                contentAlignment = Alignment.Center,
                            ) { Icon(Lucide.x, P.colors.background, size = 11.dp, stroke = 2.6f) }
                        }
                        Spacer(Modifier.height(4.dp))
                        Txt(p.name.substringBefore(' '), P.type.caption, maxLines = 1)
                    }
                }
            }
        }
        SearchField(query, { query = it }, "Name or username", Modifier.padding(horizontal = 16.dp))
        LazyColumn(Modifier.fillMaxSize()) {
            val list = if (query.trim().length >= 2) found else known
            item(key = "label") { SectionLabel(if (query.trim().length >= 2) "People on Parley" else "Your chats") }
            if (list.isEmpty()) {
                item(key = "none") {
                    Txt(
                        if (query.trim().length >= 2) "No one by that name or username." else "Start a chat with someone first, or find them by name.",
                        P.type.subhead,
                        color = P.colors.mutedForeground,
                        align = TextAlign.Center,
                        modifier = Modifier.fillMaxWidth().padding(24.dp),
                    )
                }
            }
            items(list, key = { "p:" + it.id }) { p ->
                val on = picked.any { it.id == p.id }
                Row(Modifier.fillMaxWidth().press(scaleTo = 0.99f) { toggle(p) }.padding(horizontal = 16.dp, vertical = 9.dp), verticalAlignment = Alignment.CenterVertically) {
                    Avatar(p.name, p.hue, p.photo, 46.dp)
                    Spacer(Modifier.width(12.dp))
                    Txt(p.name, P.type.headline, maxLines = 1, modifier = Modifier.weight(1f))
                    Tick(on)
                }
            }
        }
    }
}

/** A round tick that fills when someone is picked. */
@Composable
private fun Tick(on: Boolean) {
    val c = P.colors
    val scale by animateFloatAsState(if (on) 1f else 0f, label = "tick")
    Box(Modifier.size(24.dp).clip(CircleShape).border(1.6.dp, if (on) c.foreground else c.border, CircleShape), contentAlignment = Alignment.Center) {
        Box(Modifier.size(24.dp).graphicsLayer { scaleX = scale; scaleY = scale; alpha = scale }.clip(CircleShape).background(c.foreground), contentAlignment = Alignment.Center) {
            Icon(Lucide.check, c.background, size = 14.dp, stroke = 2.6f)
        }
    }
}

@Composable
private fun NameGroup(nav: Navigator, picked: List<Pick>, onBack: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var name by remember { mutableStateOf("") }
    var about by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var problem by remember { mutableStateOf<String?>(null) }
    Column(Modifier.fillMaxSize().background(P.colors.background).imePadding()) {
        BackHeader("Name the group", onBack = onBack)
        Column(Modifier.weight(1f).padding(horizontal = 16.dp)) {
            Field(name, { if (it.length <= 100) name = it }, "Group name", Modifier.fillMaxWidth(), ime = ImeAction.Next)
            Spacer(Modifier.height(10.dp))
            Field(about, { if (it.length <= 500) about = it }, "Description (optional)", Modifier.fillMaxWidth(), ime = ImeAction.Done)
            Spacer(Modifier.height(10.dp))
            Txt("Only the people in the group can read its name and description.", P.type.footnote, color = P.colors.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
            Spacer(Modifier.height(22.dp))
            SectionLabel("${picked.size + 1} members")
            Row(horizontalArrangement = Arrangement.spacedBy((-10).dp), modifier = Modifier.padding(horizontal = 4.dp)) {
                picked.take(8).forEach { p -> Box(Modifier.border(2.dp, P.colors.background, CircleShape)) { Avatar(p.name, p.hue, p.photo, 40.dp) } }
            }
            problem?.let {
                Spacer(Modifier.height(14.dp))
                Txt(it, P.type.subhead, color = P.colors.destructive)
            }
        }
        PrimaryButton("Create group", Modifier.fillMaxWidth().navigationBarsPadding().padding(16.dp), enabled = name.isNotBlank() && !busy, busy = busy) {
            busy = true
            problem = null
            scope.launch {
                val id = repo.newGroup(name.trim(), about.trim(), picked.map { it.id })
                busy = false
                if (id != null) nav.swap(Route.Thread(id)) else problem = "The group couldn't be made. Check your connection and try again."
            }
        }
    }
}
