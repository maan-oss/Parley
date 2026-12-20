package app.parley.android.ui.chats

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

// new-chat.tsx NewChat, as the website has it: "New chat" big at the start with a round close, the search, the ways to start
// something in one card, then your contacts (yourself first, then everyone under their letters), and while searching, anyone
// else on Parley who matches.

private val CARD_SHAPE = RoundedCornerShape(22.dp)

/** The card the rows sit in: rounded 22 on the card colour, with its two soft shadows. */
private fun Modifier.rowsCard(c: app.parley.android.ui.theme.Palette): Modifier = this.padding(horizontal = 16.dp).fillMaxWidth()
    .softShadow(CARD_SHAPE, Shadow(radius = 0.dp, color = Color(0x0F1F1D1A), offset = DpOffset(0.dp, 1.dp)))
    .softShadow(CARD_SHAPE, Shadow(radius = 24.dp, spread = (-16).dp, color = Color(0x591F1D1A), offset = DpOffset(0.dp, 8.dp)))
    .clip(CARD_SHAPE).background(c.card)

/** One row of a card: 58 high, the mark or picture at 42, the name at 15.5 and a line under it. Rules start where the name does. */
@Composable
private fun CardRows(count: Int, row: @Composable (Int) -> Unit) {
    val c = P.colors
    Column(Modifier.rowsCard(c)) {
        for (i in 0 until count) {
            if (i > 0) Box(Modifier.padding(start = 72.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
            row(i)
        }
    }
}

@Composable
private fun ActionRow(icon: LineIcon, title: String, subtitle: String? = null, onClick: () -> Unit) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().heightIn(min = 58.dp).semantics { role = Role.Button }.press(scaleTo = 1f, onClick = onClick).padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        Box(Modifier.size(42.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.065f)), contentAlignment = Alignment.Center) { Icon(icon, c.foreground, size = 19.dp, stroke = 1.9f) }
        Column(Modifier.weight(1f)) {
            Txt(title, P.type.body.copy(fontSize = 15.5.sp, lineHeight = 21.sp), weight = FontWeight.Medium, maxLines = 1)
            subtitle?.let { Txt(it, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 1) }
        }
    }
}

@Composable
internal fun PersonLine(name: String, hue: Int, photo: String, online: Boolean, sub: String, trailing: (@Composable () -> Unit)? = null, mark: String? = null, onClick: () -> Unit) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().heightIn(min = 58.dp).semantics { role = Role.Button }.press(scaleTo = 1f, onClick = onClick).padding(horizontal = 16.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(14.dp)) {
        Avatar(name, hue, photo, 42.dp, online = online)
        Column(Modifier.weight(1f)) {
            Txt(name, P.type.body.copy(fontSize = 15.5.sp, lineHeight = 21.sp), weight = FontWeight.Medium, maxLines = 1, mark = mark)
            Txt(sub, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 1, mark = mark?.takeIf { sub.startsWith("@") })
        }
        trailing?.invoke()
    }
}

@Composable
private fun Heading(text: String, top: Int = 24) = Txt(text, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 19.5.sp), color = P.colors.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 32.dp, end = 32.dp, top = top.dp, bottom = 8.dp))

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
    var opening by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()
    // From your phone's contacts: with access to the contacts, all of them checked at once and whoever is on Parley listed;
    // without it (declined), one contact picked from the phone's own picker. Nothing is kept.
    var imported by remember { mutableStateOf<List<org.json.JSONObject>?>(null) }
    var importing by remember { mutableStateOf(false) }
    val context = androidx.compose.ui.platform.LocalContext.current
    // Who among these numbers is on Parley. The numbers are checked and dropped by the server (findByNumbers); none is kept.
    fun match(numbers: List<String>) {
        if (numbers.isEmpty()) return Toasts.show(t("chats.new.noNumbers"))
        importing = true
        scope.launch {
            val region = java.util.Locale.getDefault().country.ifEmpty { null }
            val res = repo.action("findByNumbers", org.json.JSONArray().put(org.json.JSONArray(numbers)).put(region ?: org.json.JSONObject.NULL).toString())
            importing = false
            val people = res?.optJSONArray("people")
            if (people == null) Toasts.show(t(res?.optString("code")?.takeIf { it.contains('.') }?.let { "errors.$it" } ?: "errors.network"))
            else imported = List(people.length()) { people.getJSONObject(it) }.filter { it.optString("id") != me?.id }
        }
    }
    // One contact picked by hand (access to the contacts declined): just that one's numbers.
    val picker = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.StartActivityForResult()) { res ->
        val uri = res.data?.data ?: return@rememberLauncherForActivityResult
        match(runCatching {
            context.contentResolver.query(uri, arrayOf(android.provider.ContactsContract.CommonDataKinds.Phone.NUMBER), null, null, null)?.use { cur ->
                buildList { while (cur.moveToNext()) cur.getString(0)?.takeIf { it.isNotBlank() }?.let { add(it) } }
            }.orEmpty()
        }.getOrDefault(emptyList()))
    }
    // Every contact at once, as WhatsApp finds them: the phone's numbers (up to the 500 one check takes), matched in one go.
    fun matchAll() {
        val numbers = runCatching {
            context.contentResolver.query(android.provider.ContactsContract.CommonDataKinds.Phone.CONTENT_URI, arrayOf(android.provider.ContactsContract.CommonDataKinds.Phone.NUMBER), null, null, null)?.use { cur ->
                val seen = LinkedHashSet<String>()
                while (cur.moveToNext() && seen.size < 500) cur.getString(0)?.trim()?.takeIf { it.isNotBlank() }?.let { seen.add(it) }
                seen.toList()
            }.orEmpty()
        }.getOrDefault(emptyList())
        match(numbers)
    }
    val askContacts = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.RequestPermission()) { ok ->
        if (ok) matchAll() else runCatching { picker.launch(android.content.Intent(android.content.Intent.ACTION_PICK, android.provider.ContactsContract.CommonDataKinds.Phone.CONTENT_URI)) }
    }
    val typing = query.trim().isNotEmpty()
    val asking = query.trim().length >= 2
    LaunchedEffect(query) {
        if (!asking) { found = emptyList(); return@LaunchedEffect }
        delay(220)
        found = repo.findPeople(query.trim())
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
        val groups = contacts.groupBy { letterOf(it.name) }
        groups.keys.filter { it != "#" }.sorted().map { it to groups.getValue(it) } + (groups["#"]?.let { listOf("#" to it) } ?: emptyList())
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

    Column(Modifier.fillMaxSize().background(c.background).statusBarsPadding().imePadding()) {
        // "New chat" big and plain at the start; the close on its own round glass at the end.
        // new-chat.tsx FoldTitle: lifting the search, the title and the close go up together and fade, the field takes their
        // place and draws in for Cancel, all on one curve.
        var lifted by remember { mutableStateOf(false) }
        androidx.activity.compose.BackHandler(lifted) { query = ""; lifted = false }
        val fold = androidx.compose.animation.core.animateFloatAsState(if (lifted) 1f else 0f, androidx.compose.animation.core.tween(380, easing = app.parley.android.ui.components.LiftCurve), label = "fold")
        // Scrolled down, the big name goes over onto a small pill in the middle of the row (morphTitle), and back at the top.
        val listState = androidx.compose.foundation.lazy.rememberLazyListState()
        val tucked = app.parley.android.ui.components.rememberTitleMorph(listState)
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
                if (imported != null) at++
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
            state = listState, contentPadding = androidx.compose.foundation.layout.PaddingValues(top = with(density) { headH.toDp() } + 4.dp, bottom = 28.dp, end = if (contacts.size >= 2) app.parley.android.ui.components.railRoom() else 0.dp)) {
            if (!typing) item(key = "start") {
                val rows = listOf<Triple<LineIcon, String, () -> Unit>>(
                    Triple(Lucide.users, t("chats.menu.newGroup")) { nav.push(Route.NewGroup) },
                    Triple(Lucide.userRoundPlus, t("chats.newContact.title")) { NewContact.open(nav) },
                    Triple(Lucide.megaphone, t("chats.menu.newBroadcast")) { nav.push(Route.NewBroadcast) },
                    Triple(app.parley.android.ui.icons.Glyphs.plan, t("chats.menu.newPlan")) { PlanSheet.open(nav) },
                    Triple(Lucide.scanQrCode, t("chats.new.scanQr")) { QrCodeSheet.open(nav, "scan") },
                    Triple(Lucide.contactRound, t("chats.new.fromContacts")) {
                        if (!importing) {
                            if (androidx.core.content.ContextCompat.checkSelfPermission(context, android.Manifest.permission.READ_CONTACTS) == android.content.pm.PackageManager.PERMISSION_GRANTED) matchAll()
                            else askContacts.launch(android.Manifest.permission.READ_CONTACTS)
                        }
                    },
                    Triple(Lucide.userPlus, t("settings.invite.someone")) { InviteSheet.open() },
                )
                CardRows(rows.size) { i -> ActionRow(rows[i].first, rows[i].second, if (i == 5 && importing) t("chats.new.importing") else null, onClick = rows[i].third) }
            }
            imported?.let { found ->
                item(key = "imported") {
                    Column(Modifier.animateItem()) {
                        Heading(t("chats.new.fromContacts"))
                        if (found.isEmpty()) Txt(t("chats.new.importNone"), P.type.body.copy(fontSize = 14.sp), color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(start = 32.dp, end = 32.dp, bottom = 16.dp))
                        else Box(Modifier.padding(bottom = 12.dp)) {
                            CardRows(found.size) { i ->
                                val u = found[i]
                                val id = u.optString("id")
                                PersonLine(u.optString("name"), u.optInt("hue"), u.optString("photo"), false, "@" + u.optString("handle"), opener(id)) { open(id) }
                            }
                        }
                    }
                }
            }
            if (meShown || contacts.isNotEmpty()) item(key = "contacts") { Heading(t("chats.new.contacts")) }
            if (meShown && me != null) item(key = "me") {
                Box(Modifier.padding(bottom = 12.dp)) {
                    CardRows(1) { PersonLine(me!!.name, me!!.hue, me!!.photo, false, t("chats.messageYourselfHint"), opener(me!!.id)) { open(me!!.id) } }
                }
            }
            sections.forEach { (letter, people) ->
                item(key = "l:$letter") {
                    Column(Modifier.padding(bottom = 12.dp)) {
                        Txt(letter, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 19.5.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 32.dp, end = 32.dp, top = 6.dp, bottom = 6.dp))
                        CardRows(people.size) { i -> val u = people[i]; PersonLine(u.name, u.hue, u.photo, u.online, u.about.ifBlank { "@" + u.handle }, opener(u.id), mark = query) { open(u.id) } }
                    }
                }
            }
            if (asking && others.isNotEmpty()) item(key = "others") {
                Column {
                    Heading(t("chats.new.onParley"))
                    CardRows(others.size) { i ->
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
                // The name in the middle of its row, the close at the end (as the drawer's own title sits).
                Box(Modifier.fillMaxWidth().height(52.dp).padding(start = 12.dp, end = 12.dp)) {
                    Txt(t("chats.newChat"), P.type.largeTitle.copy(fontSize = 24.sp, lineHeight = 30.sp, letterSpacing = (-0.48).sp), weight = FontWeight.Bold, maxLines = 1, modifier = Modifier.align(Alignment.Center).padding(horizontal = 52.dp).morphBig(tm, 15.5f / 24f) { if (lifted) 0f else tucked.value })
                    CircleButton(Lucide.x, t("common.close"), Modifier.align(Alignment.CenterEnd)) { nav.pop() }
                }
                app.parley.android.ui.components.MorphPill(t("chats.newChat"), tm, 15.5f / 24f, { if (lifted) 0f else tucked.value }, Modifier.align(Alignment.TopCenter).padding(top = 8.dp).padding(horizontal = 64.dp))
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

// ----- qr-code.tsx -----

/** QrCodeSheet: your own code (to be added by) and a way to scan someone's, in one sheet. */
object QrCodeSheet {
    fun open(nav: Navigator, first: String = "mine") = Sheets.show(t("settings.qr.title")) { close -> Body(nav, first, close) }

    @Composable
    private fun Body(nav: Navigator, first: String, close: () -> Unit) {
        var tab by remember { mutableStateOf(first) }
        Column(Modifier.padding(start = 20.dp, end = 20.dp, top = 2.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Segmented(listOf("mine" to t("settings.qr.mine"), "scan" to t("settings.qr.scan")), tab) { tab = it }
            if (tab == "mine") MyCode() else ScanCode(nav, close)
        }
    }

    @Composable
    private fun MyCode() {
        val c = P.colors
        val repo = ParleyApp.instance.repo
        val me by repo.me.collectAsStateWithLifecycle()
        val context = LocalContext.current
        var token by remember { mutableStateOf<String?>(null) }
        var problem by remember { mutableStateOf<JSONObject?>(null) }
        var busy by remember { mutableStateOf(false) }
        val scope = rememberCoroutineScope()
        LaunchedEffect(Unit) {
            val res = repo.action("myContactLink", "[false]")
            if (res == null || !res.optBoolean("ok", res.has("token"))) problem = res ?: JSONObject().put("code", "network") else token = res.optString("token")
        }
        val url = token?.let { "${app.parley.android.BuildConfig.SERVER}/add/$it" }
        var moreAt by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
        fun copy() = url?.let {
            (context.getSystemService(android.content.Context.CLIPBOARD_SERVICE) as android.content.ClipboardManager).setPrimaryClip(android.content.ClipData.newPlainText(t("settings.plus.iconDefault"), it))
            Toasts.show(t("settings.qr.copied"))
        }
        fun reset() {
            busy = true
            scope.launch {
                val res = repo.action("myContactLink", "[true]")
                busy = false
                if (res == null || res.optString("token").isEmpty()) return@launch Toasts.show(app.parley.android.ui.settings.failText(res))
                token = res.optString("token")
                Toasts.show(t("settings.qr.resetDone"))
            }
        }
        Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(28.dp)).padding(start = 20.dp, end = 20.dp, top = 16.dp, bottom = 20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                Avatar(me?.name ?: "", me?.hue ?: 0, me?.photo ?: "", 48.dp)
                Column(Modifier.weight(1f)) {
                    Txt(me?.name ?: "", P.type.headline.copy(fontSize = 16.5.sp, lineHeight = 20.sp), weight = FontWeight.SemiBold, maxLines = 1)
                    Txt(t("settings.qr.contact"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.padding(top = 2.dp))
                }
                CircleButton(Lucide.ellipsis, t("common.more"), Modifier.boundsInto { moreAt = it }) {
                    if (url == null || busy) return@CircleButton
                    Menus.show(MenuSpec(listOf(
                        MenuItem("copy", t("settings.qr.copyLink"), Lucide.copy) { copy() },
                        MenuItem("share", t("common.share"), Lucide.share2) {
                            context.startActivity(android.content.Intent.createChooser(android.content.Intent(android.content.Intent.ACTION_SEND).setType("text/plain").putExtra(android.content.Intent.EXTRA_TEXT, t("settings.qr.shareText", "name" to (me?.name ?: "")) + "\n" + url), null).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK))
                        },
                        MenuItem("reset", t("settings.qr.reset"), Lucide.rotateCw, danger = true, divider = true) {
                            Confirm.show(t("settings.qr.resetTitle"), t("settings.qr.resetBody"), t("settings.qr.resetAction"), danger = true) { reset() }
                        },
                    ), anchor = moreAt))
                }
            }
            Box(
                Modifier.padding(top = 16.dp).widthIn(max = 264.dp).fillMaxWidth().aspectRatio(1f)
                    .softShadow(RoundedCornerShape(24.dp), Shadow(radius = 44.dp, spread = (-24).dp, color = Color.Black.copy(alpha = 0.5f), offset = DpOffset(0.dp, 22.dp)))
                    .clip(RoundedCornerShape(24.dp)).background(Color.White).border(1.dp, c.foreground.copy(alpha = 0.1f), RoundedCornerShape(24.dp)).padding(8.dp),
                contentAlignment = Alignment.Center,
            ) {
                when {
                    url != null -> QrPlate(url, Modifier.semantics { contentDescription = t("settings.qr.codeLabel", "name" to (me?.name ?: "")) }) { Avatar(me?.name ?: "", me?.hue ?: 0, me?.photo ?: "", app.parley.android.ui.components.LocalQrHole.current) }
                    problem != null -> Txt(app.parley.android.ui.settings.failText(problem), P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 21.sp), color = c.danger, align = TextAlign.Center, modifier = Modifier.padding(16.dp))
                    else -> Spinner(c.mutedForeground)
                }
            }
        }
    }

    /** ScanCode: a code from the camera or a photo; a person's code shows who it is, with Message; any other Parley link opens. */
    @Composable
    private fun ScanCode(nav: Navigator, close: () -> Unit) {
        val c = P.colors
        val repo = ParleyApp.instance.repo
        val context = LocalContext.current
        val scope = rememberCoroutineScope()
        var hit by remember { mutableStateOf<Pair<String, JSONObject>?>(null) }
        var problem by remember { mutableStateOf<String?>(null) }
        var reading by remember { mutableStateOf(false) }
        var opening by remember { mutableStateOf(false) }
        fun found(text: String) {
            val path = parleyPath(text)
            if (path == null) { problem = t("errors.qr.notParley"); return }
            val token = Regex("^/add/([A-Za-z0-9_-]{20,64})$").find(path)?.groupValues?.get(1)
            if (token == null) { close(); openOnWeb(nav, path); return }
            problem = null; reading = true
            scope.launch {
                val res = repo.action("contactCard", JSONArray().put(token).toString())
                reading = false
                val card = res?.optJSONObject("card")
                if (card == null) problem = app.parley.android.ui.settings.failText(res) else hit = token to card
            }
        }
        fun decode(bmp: Bitmap?) {
            if (bmp == null) return
            reading = true
            scope.launch {
                val text = withContext(Dispatchers.Default) { decodeQr(bmp) }
                reading = false
                if (text == null) problem = t("errors.qr.noCode") else found(text)
            }
        }
        val camera = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.TakePicturePreview()) { decode(it) }
        val photo = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia()) { uri ->
            if (uri == null) return@rememberLauncherForActivityResult
            reading = true
            scope.launch {
                val bmp = withContext(Dispatchers.IO) { runCatching { context.contentResolver.openInputStream(uri)?.use { android.graphics.BitmapFactory.decodeStream(it) } }.getOrNull() }
                reading = false
                if (bmp == null) problem = t("errors.qr.photoUnreadable") else decode(bmp)
            }
        }
        Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
            val h = hit
            if (h != null) {
                val who = h.second.optJSONObject("user") ?: JSONObject()
                val first = who.optString("name").split(" ").firstOrNull().orEmpty()
                val why = when (h.second.optString("state")) {
                    "self" -> t("chats.contactLink.self")
                    "youBlocked" -> t("errors.contacts.youBlocked")
                    "unreachable" -> t("errors.contacts.unreachable")
                    "refused" -> t("errors.contacts.messagesRefused", "name" to first)
                    else -> null
                }
                Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(26.dp)).padding(start = 24.dp, end = 24.dp, top = 28.dp, bottom = 20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    Avatar(who.optString("name"), who.optInt("hue"), who.optString("photo"), 84.dp)
                    Txt(who.optString("name"), P.type.largeTitle.copy(fontSize = 21.sp, lineHeight = 26.sp, letterSpacing = (-0.42).sp), weight = FontWeight.Bold, align = TextAlign.Center, modifier = Modifier.padding(top = 16.dp))
                    Txt("@" + who.optString("handle"), P.type.footnote.copy(fontSize = 13.5.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 4.dp))
                    who.optString("about").takeIf { it.isNotBlank() }?.let { Txt(it, P.type.body.copy(fontSize = 14.5.sp, lineHeight = 23.5.sp), color = c.foreground.copy(alpha = 0.85f), align = TextAlign.Center, modifier = Modifier.padding(top = 12.dp)) }
                    why?.let { Txt(it, P.type.body.copy(fontSize = 14.sp, lineHeight = 22.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(top = 14.dp)) }
                    if (h.second.optString("state") == "open") Button(if (opening) t("chats.contactLink.opening") else t("chats.contactLink.message"), Modifier.fillMaxWidth().padding(top = 24.dp), icon = Lucide.messageCircle, enabled = !opening) {
                        opening = true
                        scope.launch {
                            val res = repo.action("openContactLink", JSONArray().put(h.first).toString())
                            val chatId = res?.optString("chatId").orEmpty()
                            if (chatId.isEmpty()) { opening = false; problem = app.parley.android.ui.settings.failText(res); return@launch }
                            repo.refresh()
                            close()
                            nav.toThread(chatId)
                        }
                    }
                    Button(t("settings.qr.scanAgain"), Modifier.fillMaxWidth().padding(top = 6.dp), kind = ButtonKind.Ghost, enabled = !opening) { hit = null; problem = null }
                }
            } else Column(
                Modifier.fillMaxWidth().aspectRatio(1f).clip(RoundedCornerShape(26.dp)).background(c.foreground.copy(alpha = 0.05f)).border(1.dp, c.foreground.copy(alpha = 0.06f), RoundedCornerShape(26.dp)),
                horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(16.dp, Alignment.CenterVertically),
            ) {
                Box(Modifier.size(64.dp).glass(c, RoundedCornerShape(22.dp)), contentAlignment = Alignment.Center) { Icon(Lucide.scanQrCode, c.foreground.copy(alpha = 0.8f), size = 28.dp, stroke = 1.5f) }
                Txt(t("settings.qr.pointCamera"), P.type.footnote.copy(fontSize = 13.5.sp, lineHeight = 19.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.padding(horizontal = 24.dp))
                Button(t("settings.qr.scan"), kind = ButtonKind.Glass, small = true) { camera.launch(null) }
            }
            problem?.let {
                Txt(it, P.type.body.copy(fontSize = 14.sp, lineHeight = 22.sp), color = c.danger, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(16.dp)).background(c.danger.copy(alpha = 0.1f)).padding(horizontal = 16.dp, vertical = 12.dp))
            }
            Button(if (reading) t("settings.qr.reading") else t("settings.qr.fromPhoto"), Modifier.fillMaxWidth(), kind = ButtonKind.Glass, icon = Lucide.image, enabled = !reading) {
                photo.launch(androidx.activity.result.PickVisualMediaRequest(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia.ImageOnly))
            }
        }
    }

    /** A Parley address in what a code holds: its path, or null when it's for somewhere else. */
    private fun parleyPath(text: String): String? {
        val t2 = text.trim()
        val server = android.net.Uri.parse(app.parley.android.BuildConfig.SERVER).host
        val u = runCatching { android.net.Uri.parse(t2) }.getOrNull() ?: return null
        val host = u.host ?: return null
        if (host != server && host != "parleymessenger.com" && host != "www.parleymessenger.com") return null
        return u.path?.takeIf { it.startsWith("/") }
    }

    /** zxing: the text of the QR code in a picture, or null. */
    internal fun decodeQr(bmp: Bitmap): String? {
        val w = bmp.width; val h = bmp.height
        val px = IntArray(w * h)
        bmp.getPixels(px, 0, w, 0, 0, w, h)
        val src = com.google.zxing.RGBLuminanceSource(w, h, px)
        val hints = mapOf(com.google.zxing.DecodeHintType.TRY_HARDER to true, com.google.zxing.DecodeHintType.POSSIBLE_FORMATS to listOf(com.google.zxing.BarcodeFormat.QR_CODE))
        return runCatching { com.google.zxing.qrcode.QRCodeReader().decode(com.google.zxing.BinaryBitmap(com.google.zxing.common.HybridBinarizer(src)), hints).text }.getOrNull()
            ?: runCatching { com.google.zxing.qrcode.QRCodeReader().decode(com.google.zxing.BinaryBitmap(com.google.zxing.common.HybridBinarizer(src.invert())), hints).text }.getOrNull()
    }
}
