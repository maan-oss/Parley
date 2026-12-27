package app.parley.android.ui.chats

import app.parley.android.ui.components.ground
import app.parley.android.ui.components.moves
import app.parley.android.ui.components.morphBig
import android.graphics.Bitmap
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.draw.drawWithContent
import app.parley.android.ui.components.foldAway
import androidx.compose.ui.draw.clip
import app.parley.android.ui.components.softShadow
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.shadow.Shadow
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.DpOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.Button
import app.parley.android.ui.components.ButtonKind
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.QrPlate
import app.parley.android.ui.components.SearchField
import app.parley.android.ui.components.Segmented
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.Spinner
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.LetterIndex
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.boundsInto
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import uniffi.parley_core.Person

// new-chat.tsx NewChat, as the website has it: the search, three ways to start something, then your people (yourself first, then
// everyone under their letters) on the same margins as Chats, and while searching, anyone else on Parley who matches.

/** Rows one under another, edge to edge as in Chats: the picture on the 16 column, a hairline from where the names start. */
@Composable
private fun Rows(count: Int, row: @Composable (Int) -> Unit) {
    val c = P.colors
    Column(Modifier.fillMaxWidth()) {
        for (i in 0 until count) {
            if (i > 0) Box(Modifier.padding(start = 74.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
            row(i)
        }
    }
}

/** A way to start something: its symbol where a person's picture would be, as Archived has in Chats. */
@Composable
private fun ActionRow(icon: LineIcon, title: String, onClick: () -> Unit) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().heightIn(min = 56.dp).semantics { role = Role.Button }.press(scaleTo = 1f, onClick = onClick).padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        Box(Modifier.width(44.dp), contentAlignment = Alignment.Center) { Icon(icon, c.foreground, size = 23.dp, stroke = 1.8f) }
        Txt(title, P.type.body.copy(fontSize = 16.sp, lineHeight = 21.sp, letterSpacing = (-0.16).sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f))
    }
}

@Composable
internal fun PersonLine(name: String, hue: Int, photo: String, online: Boolean, sub: String, trailing: (@Composable () -> Unit)? = null, mark: String? = null, onClick: () -> Unit) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().heightIn(min = 58.dp).semantics { role = Role.Button }.press(scaleTo = 1f, onClick = onClick).padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        Avatar(name, hue, photo, 44.dp, online = online)
        Column(Modifier.weight(1f)) {
            Txt(name, P.type.body.copy(fontSize = 15.5.sp, lineHeight = 21.sp), weight = FontWeight.Medium, maxLines = 1, mark = mark)
            Txt(sub, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 1, mark = mark?.takeIf { sub.startsWith("@") })
        }
        trailing?.invoke()
    }
}

@Composable
private fun Heading(text: String, top: Int = 24) = Txt(text, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 19.5.sp), color = P.colors.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 16.dp, end = 16.dp, top = top.dp, bottom = 6.dp))

/** What a sorted list files a name under: its first letter, or # for one that starts with anything else. */
private fun letterOf(name: String): String {
    val ch = name.trim().take(1).uppercase()
    return if (ch.isNotEmpty() && ch.lowercase() != ch) ch else "#"
}

/** matchesQuery: a word of the name, or the handle, starting with what was typed. */
internal fun matches(q: String, name: String, handle: String): Boolean {
    val w = q.trim().lowercase().removePrefix("@")
    if (w.isEmpty()) return true
    return name.lowercase().split(Regex("\\s+")).any { it.startsWith(w) } || name.lowercase().startsWith(w) || handle.lowercase().startsWith(w)
}

@Composable
fun NewChatScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val chats by repo.chats.collectAsStateWithLifecycle()
    val me by repo.me.collectAsStateWithLifecycle()
    var query by rememberSaveable { mutableStateOf("") }
    var found by remember { mutableStateOf<List<Person>>(emptyList()) }
    var searched by remember { mutableStateOf("") }
    var opening by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()
    val typing = query.trim().isNotEmpty()
    val asking = query.trim().length >= 2
    LaunchedEffect(query) {
        if (!asking) { found = emptyList(); return@LaunchedEffect }
        delay(220)
        found = repo.findPeople(query.trim())
        searched = query.trim()
    }
    // contactIdsOf: everyone in a one-to-one chat, less the blocked and the ones taken off.
    val contacts = remember(chats, query) {
        val removed = runCatching { JSONArray(repo.engine.single("removedContacts")) }.getOrNull()?.let { a -> (0 until a.length()).map { a.optString(it) }.toSet() } ?: emptySet()
        val blocked = runCatching { JSONArray(repo.engine.single("blocked")) }.getOrNull()?.let { a -> (0 until a.length()).map { a.optString(it) }.toSet() } ?: emptySet()
        chats.filter { it.kind == "direct" && it.otherId != null && it.otherId !in removed && it.otherId !in blocked && it.otherId != me?.id }
            .mapNotNull { ch -> repo.person(ch.otherId!!) }
            .distinctBy { it.id }
            .filter { matches(query, it.name, it.handle) }
            .sortedBy { it.name.lowercase() }
    }
    val sections = remember(contacts) {
        // A handful of people is one short list; letters come in once there are enough to look through.
        if (contacts.size < 12) return@remember if (contacts.isEmpty()) emptyList() else listOf("" to contacts)
        val groups = contacts.groupBy { letterOf(it.name) }
        groups.keys.filter { it != "#" }.sorted().map { it to groups.getValue(it) } + (groups["#"]?.let { listOf("#" to it) } ?: emptyList())
    }
    val cards by app.parley.android.data.ContactCards.cards.collectAsStateWithLifecycle()
    val outside = remember(cards, query) {
        val number = query.filter(Char::isDigit)
        cards.entries.filter { (id, c) -> app.parley.android.data.ContactCards.outside(id) && c.nickname.isNotEmpty() && (matches(query, c.nickname, "") || (number.length >= 3 && number in c.phone.filter(Char::isDigit))) }
            .map { it.key to it.value }.sortedBy { it.second.nickname.lowercase() }
    }
    val others = found.filter { f -> contacts.none { it.id == f.id } && f.id != me?.id }
    val meShown = !typing || (me != null && matches(query, me!!.name, me!!.handle))

    fun open(userId: String) {
        if (opening != null) return
        chats.firstOrNull { it.kind == "direct" && it.otherId == userId }?.let { return nav.swap(Route.Thread(it.id)) }
        opening = userId
        scope.launch {
            val id = repo.openDirect(userId)
            opening = null
            if (id != null) nav.swap(Route.Thread(id)) else Toasts.show(t("errors.network"))
        }
    }
    val opener: (String) -> (@Composable () -> Unit)? = { id -> if (opening == id) ({ Txt(t("chats.new.opening"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground) }) else null }

    Column(Modifier.fillMaxSize().ground(c).statusBarsPadding().imePadding()) {
        // "New chat" big and plain at the start; the close on its own round glass at the end.
        // new-chat.tsx FoldTitle: lifting the search, the title and the close go up together and fade, the field takes their
        // place and draws in for Cancel, all on one curve.
        var lifted by remember { mutableStateOf(false) }
        androidx.activity.compose.BackHandler(lifted) { query = ""; lifted = false }
        val fold = androidx.compose.animation.core.animateFloatAsState(if (lifted) 1f else 0f, androidx.compose.animation.core.tween(380, easing = app.parley.android.ui.components.LiftCurve), label = "fold")
        // Scrolled down, the big name goes over onto a small pill in the middle of the row (morphTitle), and back at the top.
        val listState = androidx.compose.foundation.lazy.rememberLazyListState()
        val tucked = app.parley.android.ui.components.rememberTitleMorph(listState)
        app.parley.android.ui.components.KeepPlace(listState, lifted || query.isNotEmpty())
        val tm = remember { app.parley.android.ui.components.TitleMorph() }
        // The A to Z down the edge (new-chat.tsx LetterIndex), while the list is longer than its room.
        val filed = remember(sections) { sections.map { it.first }.toSet() }
        val letters = remember(filed) { app.parley.android.ui.components.indexLetters(filed) }
        val lettered = query.isBlank() && !lifted && contacts.size >= 2 && (listState.canScrollForward || listState.canScrollBackward || listState.firstVisibleItemIndex > 0)
        val jump = { letter: String ->
            app.parley.android.ui.components.landingLetter(letter, letters, filed)?.let { target ->
                // Where its section sits in the list: the items before it, in the order they're listed below.
                var at = 0
                if (!typing) at++
                if (meShown || contacts.isNotEmpty()) at++
                if (meShown && me != null) at++
                at += sections.indexOfFirst { it.first == target }.coerceAtLeast(0)
                scope.launch { listState.scrollToItem(at) }
            }
            Unit
        }
        // The list runs under the header (the name's pill, the close and the search float over it, with nothing behind
        // them), fading out as it reaches the search, as the tabs' pages do.
        var headH by remember { mutableStateOf(0) }
        val density = androidx.compose.ui.platform.LocalDensity.current
        Box(Modifier.fillMaxSize()) {
        LazyColumn(
            Modifier.fillMaxSize()
                .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.Offscreen }
                .drawWithContent {
                    drawContent()
                    if (headH > 0 && size.height > 0f) {
                        val a = (headH - 14.dp.toPx()).coerceAtLeast(0f) / size.height
                        val b = (headH + 10.dp.toPx()) / size.height
                        drawRect(androidx.compose.ui.graphics.Brush.verticalGradient(0f to Color.Transparent, a to Color.Transparent, b to Color.Black, 1f to Color.Black), blendMode = androidx.compose.ui.graphics.BlendMode.DstIn)
                    }
                },
            state = listState, contentPadding = androidx.compose.foundation.layout.PaddingValues(top = with(density) { headH.toDp() } + 4.dp, bottom = 28.dp)) {
            if (!typing) item(key = "start") {
                // Three ways to start something, and no more: the rest have places of their own (a broadcast list under New group's
                // list of kinds, scanning in Settings' QR code, inviting in Settings).
                val rows = listOf<Triple<LineIcon, String, () -> Unit>>(
                    Triple(Lucide.users, t("chats.menu.newGroup")) { nav.push(Route.NewGroup) },
                    Triple(Lucide.userRoundPlus, t("chats.newContact.title")) { NewContact.open(nav) },
                    Triple(app.parley.android.ui.icons.Glyphs.plan, t("chats.menu.newPlan")) { PlanSheet.open(nav) },
                )
                Rows(rows.size) { i -> ActionRow(rows[i].first, rows[i].second, onClick = rows[i].third) }
            }
            if (meShown || contacts.isNotEmpty()) item(key = "contacts") { Heading(t("chats.new.contacts")) }
            if (meShown && me != null) item(key = "me") {
                Box(moves()) {
                    Rows(1) { PersonLine(me!!.name, me!!.hue, me!!.photo, false, t("chats.messageYourselfHint"), opener(me!!.id)) { open(me!!.id) } }
                }
            }
            sections.forEach { (letter, people) ->
                item(key = "l:$letter") {
                    Column(moves().padding(bottom = 4.dp)) {
                        if (letter.isNotEmpty()) Txt(letter, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 19.5.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 16.dp, end = 16.dp, top = 8.dp, bottom = 4.dp))
                        Rows(people.size) { i -> val u = people[i]; PersonLine(u.name, u.hue, u.photo, u.online, u.about.ifBlank { "@" + u.handle }, opener(u.id), mark = query) { open(u.id) } }
                    }
                }
            }
            // Kept by name and number, and not on Parley: an invite each, and a press opens what is kept about them.
            if (outside.isNotEmpty()) item(key = "outside") {
                Column(moves()) {
                    Heading(t("chats.newContact.notHere"))
                    Rows(outside.size) { i ->
                        val (id, card) = outside[i]
                        PersonLine(card.nickname, app.parley.android.ui.settings.hueForName(card.nickname), card.photo, false, card.phone, { SmallButton(t("settings.invite.short"), null, metal = false) { inviteOutside(card.nickname, card.phone) } }, mark = query) { ContactEdit.open(id) }
                    }
                }
            }
            // Nobody by that name: what can still be done about it, sending them your link.
            if (asking && searched == query.trim() && others.isEmpty() && contacts.isEmpty() && !meShown && outside.isEmpty()) item(key = "none") {
                app.parley.android.ui.components.EmptyState(app.parley.android.ui.components.Art.Search, t("chats.empty.noMatch", "query" to query.trim()), null, compact = true) {
                    Spacer(Modifier.height(18.dp))
                    SmallButton(t("settings.invite.someone"), Lucide.userPlus, metal = false) { InviteSheet.open() }
                }
            }
            if (asking && others.isNotEmpty()) item(key = "others") {
                Column(moves()) {
                    Heading(t("chats.new.onParley"))
                    Rows(others.size) { i ->
                        val u = others[i]
                        PersonLine(u.name, u.hue, u.photo, u.online, u.about.ifBlank { "@" + u.handle }, opener(u.id) ?: { Box(Modifier.padding(end = 4.dp)) { Icon(Lucide.userPlus, c.mutedForeground, size = 18.dp, stroke = 1.9f) } }, mark = query) { open(u.id) }
                    }
                }
            }
        }
        androidx.compose.animation.AnimatedVisibility(lettered && app.parley.android.data.Release.LETTER_INDEX, Modifier.matchParentSize(), enter = androidx.compose.animation.fadeIn(androidx.compose.animation.core.tween(380, easing = app.parley.android.ui.components.LiftCurve)), exit = androidx.compose.animation.fadeOut(androidx.compose.animation.core.tween(380, easing = app.parley.android.ui.components.LiftCurve))) {
            Box(Modifier.fillMaxSize()) { LetterIndex(letters, filed, jump) }
        }
        Column(Modifier.fillMaxWidth().onSizeChanged { headH = it.height }) {
            Box(Modifier.fillMaxWidth().foldAway(fold, 8.dp)) {
                // The name large at the start, the close at the end, as every drawer's (Header.kt, BackHeader).
                Box(Modifier.fillMaxWidth().height(52.dp).padding(start = 12.dp, end = 12.dp)) {
                    Txt(t("chats.newChat"), P.type.title.copy(fontSize = 26.sp, lineHeight = 32.sp, letterSpacing = (-0.52).sp), maxLines = 1, modifier = Modifier.align(Alignment.CenterStart).padding(start = 8.dp, end = 52.dp).morphBig(tm, 15.5f / 26f) { if (lifted) 0f else tucked.value })
                    CircleButton(Lucide.x, t("common.close"), Modifier.align(Alignment.CenterEnd)) { nav.pop() }
                }
                app.parley.android.ui.components.MorphPill(t("chats.newChat"), tm, 15.5f / 26f, { if (lifted) 0f else tucked.value }, Modifier.align(Alignment.TopCenter).padding(top = 8.dp).padding(horizontal = 64.dp))
            }
            app.parley.android.ui.chats.SearchBar(query, { query = it }, t("chats.new.search"), Modifier.padding(start = 16.dp, end = 16.dp, top = 4.dp, bottom = 12.dp), lifted = lifted || query.isNotEmpty(), onLift = { lifted = true }, onDrop = { lifted = false })
        }
        }
    }
}

/** What the app can't make on the phone yet (a broadcast list, a plan) opens on the website, signed in as it is here. */
internal fun openOnWeb(nav: Navigator, path: String) {
    val context = ParleyApp.instance
    runCatching {
        context.startActivity(android.content.Intent(android.content.Intent.ACTION_VIEW, android.net.Uri.parse(app.parley.android.BuildConfig.SERVER + path)).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK))
    }
}
