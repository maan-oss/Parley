package app.parley.android.ui.chats

import app.parley.android.ui.components.foldAway
import app.parley.android.ui.components.ground
import app.parley.android.ui.components.moves
import app.parley.android.ui.components.hinted
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import app.parley.android.ui.components.glassTop
import app.parley.android.ui.components.reachUnder
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.zIndex
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.EmptyState
import app.parley.android.ui.components.PickMark
import app.parley.android.ui.components.SearchField
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import app.parley.android.ui.components.LetterIndex
import org.json.JSONArray
import uniffi.parley_core.Person

/**
 * new-chat.tsx NewGroup: who, then the name. The people are your contacts (and anyone found by name or username); the name and
 * description are sealed on this phone with the group's own key, which only the members' devices get.
 */
@Composable
fun NewGroupScreen(nav: Navigator) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val me by repo.me.collectAsStateWithLifecycle()
    val scope = rememberCoroutineScope()
    var step by remember { mutableStateOf(1) }
    var picked by remember { mutableStateOf(emptyList<Person>()) }
    var q by remember { mutableStateOf("") }
    var name by remember { mutableStateOf("") }
    var about by remember { mutableStateOf("") }
    var busy by remember { mutableStateOf(false) }
    var problem by remember { mutableStateOf<String?>(null) }
    var found by remember { mutableStateOf<List<Person>>(emptyList()) }
    var searching by remember { mutableStateOf(false) }
    LaunchedEffect(q) {
        val needle = q.trim()
        if (needle.length < 2 && needle.filter { it.isDigit() }.length < 4) { found = emptyList(); searching = false; return@LaunchedEffect }
        searching = true
        delay(220)
        found = runCatching { repo.findPeople(needle) }.getOrDefault(emptyList()).filter { !it.isMe }
        searching = false
    }
    // contactIdsOf: everyone in a one-to-one chat, less the blocked and the ones taken off.
    val contacts = remember(chats, q, me) {
        val removed = runCatching { JSONArray(repo.engine.single("removedContacts")) }.getOrNull()?.let { a -> (0 until a.length()).map { a.optString(it) }.toSet() } ?: emptySet()
        val blocked = runCatching { JSONArray(repo.engine.single("blocked")) }.getOrNull()?.let { a -> (0 until a.length()).map { a.optString(it) }.toSet() } ?: emptySet()
        chats.filter { it.kind == "direct" && it.otherId != null && it.otherId !in removed && it.otherId !in blocked && it.otherId != me?.id }
            .mapNotNull { ch -> repo.person(ch.otherId!!) }
            .distinctBy { it.id }
            .filter { matches(q, it.name, it.handle) }
            .sortedBy { it.name.lowercase() }
    }
    val pickedIds = picked.map { it.id }.toSet()
    val unpickedContacts = contacts.filter { it.id !in pickedIds }
    val others = found.filter { f -> contacts.none { it.id == f.id } && f.id !in pickedIds }
    val toggle = { u: Person -> picked = if (u.id in pickedIds) picked.filter { it.id != u.id } else picked + u }
    androidx.activity.compose.BackHandler(step == 2) { step = 1 }

    val focus = androidx.compose.ui.platform.LocalFocusManager.current
    AnimatedContent(
        step,
        transitionSpec = {
            val forward = targetState > initialState
            (slideInHorizontally(tween(420, easing = Motion.Ease)) { if (forward) it else -it * 28 / 100 } + fadeIn(tween(420)))
                .togetherWith(slideOutHorizontally(tween(420, easing = Motion.Ease)) { if (forward) -it * 28 / 100 else it } + fadeOut(tween(420)))
        },
        label = "step",
    ) { s ->
        Column(Modifier.fillMaxSize().ground(c).imePadding()) {
            if (s == 1) {
                val listState = androidx.compose.foundation.lazy.rememberLazyListState()
                val tucked = app.parley.android.ui.components.rememberTitleMorph(listState)
                // The header floats: the list goes up under the name's pill and the search with nothing behind them.
                var headH by remember { mutableStateOf(0) }
                var lifted by remember { mutableStateOf(false) }
                val fold = androidx.compose.animation.core.animateFloatAsState(if (lifted) 1f else 0f, tween(380, easing = app.parley.android.ui.components.LiftCurve), label = "fold")
                Column(Modifier.zIndex(1f).onSizeChanged { headH = it.height }) {
                    Box(Modifier.fillMaxWidth().foldAway(fold, 8.dp)) { PickHeader(t("chats.menu.newGroup"), null, morph = { if (lifted) 0f else tucked.value }) { nav.pop() } }
                    SearchField(q, { q = it }, t("chats.group.search"), Modifier.padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 12.dp), onLift = { lifted = it })
                }
                val headDp = with(androidx.compose.ui.platform.LocalDensity.current) { headH.toDp() }
                // The A to Z down the edge, as New chat has it, while the list is longer than its room.
                val groupScope = androidx.compose.runtime.rememberCoroutineScope()
                val filed = remember(unpickedContacts) { unpickedContacts.map { app.parley.android.ui.components.letterOf(it.name) }.toSet() }
                val letters = remember(filed) { app.parley.android.ui.components.indexLetters(filed) }
                val lettered = q.isBlank() && unpickedContacts.size >= 2 && (listState.canScrollForward || listState.canScrollBackward || listState.firstVisibleItemIndex > 0)
                Box(Modifier.weight(1f).fillMaxWidth().reachUnder { headH }) {
                LazyColumn(Modifier.fillMaxSize().glassTop(c, shown = { tucked.value }) { headH.toFloat() }, state = listState, contentPadding = PaddingValues(top = headDp, bottom = 16.dp, end = if (unpickedContacts.size >= 2 && app.parley.android.data.Release.LETTER_INDEX) app.parley.android.ui.components.railRoom() else 0.dp)) {
                    if (picked.isNotEmpty()) item(key = "h-picked") { ListLabel(t("chats.group.selected"), top = 0.dp) }
                    items(picked, key = { "p:" + it.id }) { u -> androidx.compose.foundation.layout.Column(moves()) { PickPerson(u, true) { toggle(u) } } }
                    if (unpickedContacts.isNotEmpty()) item(key = "h-contacts") { ListLabel(t("chats.new.contacts"), top = 12.dp) }
                    items(unpickedContacts, key = { "c:" + it.id }) { u -> androidx.compose.foundation.layout.Column(moves()) { PickPerson(u, false) { toggle(u) } } }
                    val asking = q.trim().length >= 2 || q.filter { it.isDigit() }.length >= 4
                    if (asking && (searching || others.isNotEmpty())) {
                        item(key = "h-others") { ListLabel(if (searching) t("common.searching") else t("chats.new.onParley"), top = 12.dp) }
                        items(others, key = { "o:" + it.id }) { u -> androidx.compose.foundation.layout.Column(moves()) { PickPerson(u, false) { toggle(u) } } }
                    }
                    if (contacts.isEmpty() && q.trim().length < 2 && picked.isEmpty()) item(key = "empty") {
                        EmptyState(app.parley.android.ui.components.Art.Contacts, t("chats.empty.action"), t("chats.empty.text"), compact = true)
                    }
                }
                // As New chat's: it fades in and out on the search's curve rather than popping.
                androidx.compose.animation.AnimatedVisibility(lettered && app.parley.android.data.Release.LETTER_INDEX, Modifier.matchParentSize(), enter = androidx.compose.animation.fadeIn(androidx.compose.animation.core.tween(380, easing = app.parley.android.ui.components.LiftCurve)), exit = androidx.compose.animation.fadeOut(androidx.compose.animation.core.tween(380, easing = app.parley.android.ui.components.LiftCurve))) {
                    Box(Modifier.fillMaxSize()) {
                        LetterIndex(letters, filed) { letter ->
                            app.parley.android.ui.components.landingLetter(letter, letters, filed)?.let { target ->
                                val first = unpickedContacts.indexOfFirst { app.parley.android.ui.components.letterOf(it.name) == target }
                                if (first >= 0) {
                                    val at = (if (picked.isNotEmpty()) 1 + picked.size else 0) + 1 + first
                                    groupScope.launch { listState.scrollToItem(at) }
                                }
                            }
                        }
                    }
                }
                }
                PickFoot(if (picked.isNotEmpty()) t("chats.selected", "count" to picked.size) else t("chats.group.choose"), picked.isNotEmpty()) { step = 2 }
            } else {
                PickHeader(t("chats.menu.newGroup"), null) { step = 1 }
                Column(Modifier.padding(horizontal = 16.dp), verticalArrangement = Arrangement.spacedBy(20.dp)) {
                    NameRow({
                        Box(Modifier.size(72.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.users, c.metalText, size = 28.dp, stroke = 1.8f) }
                    }, name, { name = it }, t("chats.group.name"), 60)
                    app.parley.android.ui.components.NamedField(about, { if (it.length <= 300) about = it }, t("chats.group.description"), lines = 3, capitalize = true)
                    val you = me
                    ChosenPills(
                        t("chats.group.members", "count" to picked.size + 1),
                        listOfNotNull(you?.let { Pill(t("common.you"), it.name, it.hue, it.photo) }) + picked.map { Pill(it.name.substringBefore(' '), it.name, it.hue, it.photo) },
                    )
                    problem?.let { Txt(it, P.type.body.copy(fontSize = 13.5.sp, lineHeight = 21.sp), color = c.danger, modifier = Modifier.padding(horizontal = 4.dp)) }
                    Button(if (busy) t("chats.group.creating") else t("chats.group.create"), Modifier.fillMaxWidth(), enabled = name.isNotBlank() && !busy) {
                        // lib/reserved-names.ts: the server can't read a sealed name, so a name kept for Parley is turned away here.
                        if (app.parley.android.data.ReservedNames.reserved(name)) { problem = t("errors.auth.nameReserved"); return@Button }
                        busy = true
                        problem = null
                        // The keys go down while it is made, so the chat slides in over a page at rest.
                        focus.clearFocus()
                        scope.launch {
                            val id = repo.newGroup(name.trim(), about.trim(), picked.map { it.id })
                            busy = false
                            if (id != null) {
                                nav.swap(Route.Thread(id))
                            } else problem = t("errors.network")
                        }
                    }
                }
            }
        }
    }
}

/** A small heading over a part of the list (12.5 semibold, muted, 16 in). */
@Composable
private fun ListLabel(text: String, top: androidx.compose.ui.unit.Dp) {
    Txt(text, P.type.footnote.copy(fontSize = 12.5.sp), color = P.colors.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 16.dp, end = 16.dp, top = top, bottom = 8.dp))
}

/** new-chat.tsx Pick: the person's picture, name and about (or username), and the round mark that fills when picked. */
@Composable
private fun PickPerson(u: Person, on: Boolean, onToggle: () -> Unit) {
    val c = P.colors
    Row(
        Modifier.fillMaxWidth().press(scaleTo = 0.99f, onClick = onToggle).padding(horizontal = 16.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Avatar(u.name, u.hue, u.photo, 46.dp)
        Column(Modifier.weight(1f)) {
            Txt(u.name, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 20.sp), maxLines = 1)
            Txt(u.about.ifBlank { "@" + u.handle }, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = c.mutedForeground, maxLines = 1)
        }
        PickMark(on, 24.dp)
    }
}
