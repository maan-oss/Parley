package app.parley.android.ui.chats

import app.parley.android.ui.components.press

import androidx.activity.compose.BackHandler
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.togetherWith
import androidx.compose.animation.core.Animatable
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.tween
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.waitForUpOrCancellation
import androidx.compose.ui.focus.focusRequester
import androidx.compose.foundation.gestures.draggable
import androidx.compose.foundation.gestures.rememberDraggableState
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.zIndex
import app.parley.android.ui.components.softShadow
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.compositeOver
import androidx.compose.animation.core.animateFloat
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.TitledList
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.metal
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import uniffi.parley_core.ChatRow
import kotlin.math.abs
import kotlin.math.roundToInt

// The website's chat list (components/parley/chat-list.tsx) on a phone, part by part: the title with More and New chat, the
// search, the shortcut tiles, the filters (and the person's lists), the pinned people, the rows (each swipes for its actions
// and lifts with its last messages when held), and the views a step in from Chats: Archived, Locked chats, Message requests.

/** What the list is showing (the website's listView), and whether Locked chats has been opened with the PIN this time. */
object ChatsView {
    var view by mutableStateOf("chats")
    var lockedOpen by mutableStateOf(false)
}

private val FILTERS = listOf("all" to "chats.filter.all", "unread" to "chats.filter.unread", "unanswered" to "chats.filter.unanswered", "favorites" to "chats.filter.favorites", "groups" to "chats.filter.groups", "personal" to "chats.filter.personal")
private const val MAX_SHORTCUTS = 6
private const val SWIPE_W = 76

/** A list the person made (lib/folders.ts ChatFolder), and whether a chat is in it: picked for it, or taken in by its rules. */
private class Folder(val id: String, val name: String, val chatIds: Set<String>, val rules: JSONObject?) {
    fun has(c: ChatRow, now: Long): Boolean {
        val r = rules
        val taken = c.id in chatIds || (r?.optBoolean("groups") == true && c.kind != "direct") || (r?.optBoolean("direct") == true && c.kind == "direct") || (r?.optBoolean("unread") == true && c.unread > 0)
        if (!taken) return false
        if (r?.optBoolean("excludeRead") == true && c.unread == 0) return false
        if (r?.optBoolean("excludeMuted") == true && (c.mutedUntil == -1L || c.mutedUntil > now)) return false
        return true
    }
}

private fun foldersOf(json: String): List<Folder> = try {
    val a = JSONArray(json)
    (0 until a.length()).map { i ->
        val o = a.getJSONObject(i)
        val ids = o.optJSONArray("chatIds")
        Folder(o.optString("id"), o.optString("name"), (0 until (ids?.length() ?: 0)).map { ids!!.optString(it) }.toSet(), o.optJSONObject("rules"))
    }
} catch (e: Exception) { emptyList() }

private fun stringsOf(json: String): List<String> = try { JSONArray(json).let { a -> (0 until a.length()).map { a.optString(it) } } } catch (e: Exception) { emptyList() }

private fun muted(c: ChatRow, now: Long) = c.screen == "group" || c.mutedUntil == -1L || c.mutedUntil > now

private class Tile(val key: String, val icon: LineIcon, val stroke: Float, val label: String, val short: String?, val badge: Pair<Int, Boolean>? = null, val dot: Boolean = false, val onClick: () -> Unit)

@Composable
fun ChatsScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val all by repo.chats.collectAsStateWithLifecycle()
    val typing by repo.typing.collectAsStateWithLifecycle()
    val me by repo.me.collectAsStateWithLifecycle()
    val settings by repo.settings.collectAsStateWithLifecycle()
    val meId = me?.id.orEmpty()
    val scope = rememberCoroutineScope()
    var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(Unit) { while (true) { delay(30_000); now = System.currentTimeMillis() } }
    var query by remember { mutableStateOf("") }
    var filter by rememberSaveable { mutableStateOf(settings.optString("listFilter", "all").ifEmpty { "all" }) }
    var selection by remember { mutableStateOf<Set<String>?>(null) }
    var swiped by remember { mutableStateOf<String?>(null) }
    val folders by produceState(emptyList<Folder>(), all) { value = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { foldersOf(repo.engine.ownList("folders")) } }
    // A business's labels (lib/labels.ts): a filter each, and their dots on the rows they are on.
    var labelsTick by remember { mutableStateOf(0) }
    val labels by produceState(emptyList<JSONObject>(), all, me, labelsTick) {
        value = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { org.json.JSONArray(repo.engine.ownList("labels")) }.getOrNull()?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } } ?: emptyList() }
    }
    // Broadcast lists (broadcast-list.tsx): their own section under the chats, names sealed for this person's devices.
    val broadcastLists by produceState(emptyList<JSONObject>(), all, me) { value = Broadcasts.all() }
    val labelsOf = { chatId: String -> labels.filter { l -> l.optJSONArray("chatIds")?.let { ids -> (0 until ids.length()).any { ids.optString(it) == chatId } } == true } }
    val business = remember(me) { runCatching { JSONObject(repo.engine.single("me")).optJSONObject("business") != null }.getOrDefault(false) }
    val shortcutIds = remember(all) { stringsOf(repo.engine.single("shortcuts")) }
    val calls = remember(all) { lastCalls(repo.engine.calls()) }
    val rings = app.parley.android.ui.rememberRead(all, app.parley.android.ui.updates.StatusSeen.tick) { repo.engine.statusPeople().filter { !it.mine }.associateBy { it.userId } }

    val lockedChats = all.filter { it.locked }
    val view = if (ChatsView.view == "locked" && !ChatsView.lockedOpen) "chats" else ChatsView.view
    val searching = query.trim().isNotEmpty()
    // search-fold.tsx: the search lifted to the top (focused, or with words in it), the title folded away above it.
    var lifted by remember { mutableStateOf(false) }
    val q = query.trim().lowercase()
    BackHandler(view != "chats") { ChatsView.view = "chats" }
    BackHandler(searching || lifted) { query = ""; lifted = false }
    val requests = remember(all) { all.filter { it.screen == "request" }.sortedByDescending { it.lastAt } }
    val importsTick by repo.importsTick.collectAsStateWithLifecycle()
    LaunchedEffect(importsTick) { app.parley.android.ui.settings.Imported.refresh() }
    LaunchedEffect(requests.size) { if (ChatsView.view == "requests" && requests.isEmpty()) ChatsView.view = "chats" }
    val archived = all.filter { it.archived && !it.locked && it.screen != "request" }
    val folder = folders.firstOrNull { filter == "folder:${it.id}" }
    val label = labels.firstOrNull { filter == "label:${it.optString("id")}" }
    val liveFilter = if (folder != null || label != null || FILTERS.any { it.first == filter }) filter else "all"
    val activeFilter = if (view == "chats") liveFilter else "all"
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    // The list just swapped for another (a filter, a view, a search): its rows are there at once, not slid into place.
    var swapping by remember { mutableStateOf(true) }
    LaunchedEffect(activeFilter, view, searching) {
        swapping = true
        repeat(2) { androidx.compose.runtime.withFrameNanos { } }
        swapping = false
    }
    LaunchedEffect(Unit) { delay(1600); ChatsDrop.played = true }
    // Leaving the view, the filter or a search ends select mode.
    val selectKey = "$view|$liveFilter|$searching"
    var selectKeySeen by remember { mutableStateOf(selectKey) }
    if (selectKeySeen != selectKey) { selectKeySeen = selectKey; selection = null }
    val selecting = selection != null
    BackHandler(selecting) { selection = null }
    // Choosing chats, the tab bar steps down out of the way so more of them show; it comes back when choosing ends.
    LaunchedEffect(selecting) { app.parley.android.ui.TabBarAway.choosing = selecting }
    androidx.compose.runtime.DisposableEffect(Unit) { onDispose { app.parley.android.ui.TabBarAway.choosing = false } }

    fun matches(chat: ChatRow, f: String): Boolean = when (f) {
        "all" -> true
        "unread" -> chat.unread > 0
        "unanswered" -> chat.awaitsReply
        "favorites" -> chat.favorite
        "groups" -> chat.kind != "direct"
        "personal" -> chat.kind == "direct"
        else -> if (f.startsWith("label:")) labelsOf(chat.id).any { "label:${it.optString("id")}" == f } else folders.firstOrNull { "folder:${it.id}" == f }?.has(chat, now) ?: false
    }
    val scoped = all
        .filter { if (view == "requests") it.screen == "request" else it.screen != "request" }
        .filter { view == "requests" || (if (view == "locked") it.locked else !it.locked && (if (view == "archived") it.archived else searching || !it.archived)) }
        .filter { matches(it, activeFilter) }
    val lastAtOf = { chat: ChatRow -> maxOf(chat.lastAt, lastCallIn(chat.id, chat.kind, chat.otherId, calls)?.at ?: 0) }
    val chats = scoped
        .filter { chat -> !searching || chat.name.lowercase().contains(q) || (chat.otherId?.let { repo.person(it) }?.handle?.lowercase()?.contains(q) == true) }
        .let { list -> if (activeFilter == "favorites" && !searching) list else list.sortedWith(compareByDescending<ChatRow> { it.pinned }.thenByDescending { lastAtOf(it) }) }
    val hasChats = all.any { !it.locked && it.screen != "request" }
    val shelfOpen = view == "chats" && !searching
    var found by remember { mutableStateOf(emptyList<uniffi.parley_core.MessageRow>()) }
    LaunchedEffect(q) {
        if (q.isEmpty()) { found = emptyList(); return@LaunchedEffect }
        delay(120)
        found = withContext(Dispatchers.Default) { repo.engine.search(q) }.filter { m -> scoped.any { it.id == m.chatId && it.screen.isEmpty() } }.take(50)
    }
    // "Search or start a new chat" finds people on Parley too, as WhatsApp's and Telegram's search do: by name, username or a
    // whole phone number, less the ones already in a chat above.
    var people by remember { mutableStateOf(emptyList<uniffi.parley_core.Person>()) }
    // New sign-ins to this account (recentSignIns), less the ones already looked at; asked again each time Chats is shown.
    val seenSignIns by SignInNotices.seenIds.collectAsStateWithLifecycle()
    var signInList by remember { mutableStateOf(emptyList<JSONObject>()) }
    LaunchedEffect(Unit) {
        while (true) {
            signInList = repo.actionList("recentSignIns", "[]")?.let { a -> (0 until a.length()).map { a.getJSONObject(it) } }.orEmpty()
            delay(120_000)
        }
    }
    val signIns = signInList.filter { it.optString("id") !in seenSignIns }
    LaunchedEffect(q, view) {
        if (q.trim().length < 2 || view != "chats") { people = emptyList(); return@LaunchedEffect }
        delay(260)
        people = runCatching { withContext(Dispatchers.IO) { repo.findPeople(q.trim()) } }.getOrDefault(emptyList()).filter { !it.isMe }.take(12)
    }
    var opening by remember { mutableStateOf<String?>(null) }

    val tiles = buildList {
        // chat-list.tsx: Archived, Locked chats and Requests as rows under the filters, then the places to go. Channels are under Updates.
        if (archived.isNotEmpty()) add(Tile("archived", Lucide.archive, 1.8f, t("chats.archived"), null, archived.count { it.unread > 0 }.let { u -> if (u > 0) u to true else archived.size to false }) { ChatsView.view = "archived" })
        if (lockedChats.isNotEmpty() && settings.optBoolean("lockedChatsInList", true) && view == "chats" && !searching) add(Tile("locked", Lucide.lock, 1.8f, t("chats.locked"), null, dot = lockedChats.any { it.unread > 0 }) { if (ChatsView.lockedOpen) ChatsView.view = "locked" else nav.push(Route.LockedChats) })
        if (requests.isNotEmpty() && view == "chats" && !searching) add(Tile("requests", Glyphs.requests, 1.6f, t("chats.requests.title"), t("meet.people.requests"), requests.size to true) { ChatsView.view = "requests" })
        // Chats brought in from other apps, once there are some (imports.tsx).
        val imported = app.parley.android.ui.settings.Imported.list?.size ?: 0
        if (imported > 0) add(Tile("imported", Lucide.fileUp, 1.8f, t("chats.imported"), null, imported to false) { nav.push(Route.Imports) })
        add(Tile("communities", Glyphs.communities, 1.6f, t("groups.community.title"), null) { nav.push(Route.Communities) })
    }
    val tabs = remember(all, folders, labels, now) {
        val listed = all.filter { !it.archived && !it.locked && it.screen.isEmpty() }
        FILTERS.map { (value, key) -> Triple(value, t(key), if (value == "all") 0 else listed.count { it.unread > 0 && matches(it, value) }) } +
            folders.map { f -> Triple("folder:${f.id}", f.name, listed.count { it.unread > 0 && f.has(it, now) }) } +
            labels.map { l -> Triple("label:${l.optString("id")}", l.optString("name"), listed.count { it.unread > 0 && matches(it, "label:${l.optString("id")}") }) }
    }
    val tabColors = remember(labels) { labels.associate { "label:${it.optString("id")}" to app.parley.android.ui.settings.labelColor(it.optInt("color")) } }
    val shortcutChats = shortcutIds.mapNotNull { id -> all.firstOrNull { it.id == id } }.filter { !it.exited && !it.archived && !it.locked }

    fun toggleShortcut(chat: ChatRow) {
        val on = chat.id in shortcutIds
        if (!on && shortcutIds.size >= MAX_SHORTCUTS) return Toasts.show(t("errors.chats.shortcutsFull", "max" to MAX_SHORTCUTS))
        scope.launch {
            try {
                repo.engine.act(JSONObject().put("type", "shortcut").put("chatId", chat.id).put("value", !on).toString())
                Toasts.show(if (on) t("chats.shortcut.removed") else t("chats.shortcut.added"))
            } catch (e: Exception) { Toasts.show(t("errors.network")) }
        }
    }
    fun patch(chat: ChatRow, patch: JSONObject) = scope.launch { try { repo.engine.act(JSONObject().put("type", "chat").put("chatId", chat.id).put("patch", patch).toString()) } catch (e: Exception) { Toasts.show(t("errors.network")) } }
    val actions = RowActions(
        pin = { chat ->
            // pin-limit.tsx: three pinned chats (twenty with Plus); at the limit the pin isn't made and a drawer says so.
            val member = runCatching { repo.engine.single("plusOn") == "true" && JSONObject(repo.engine.single("plus")).optBoolean("plus") }.getOrDefault(false)
            val limit = if (member) 20 else 3
            val pinned = repo.chats.value.count { it.pinned && !it.exited && it.id != chat.id }
            if (!chat.pinned && pinned >= limit) pinLimitSheet(chat, limit, folders, scope)
            else patch(chat, JSONObject().put("pinned", !chat.pinned))
        },
        mute = { chat -> if (muted(chat, System.currentTimeMillis())) { patch(chat, JSONObject().put("mutedUntil", 0)); Toasts.show(t("info.mute.unmuted")) } else askMute(chat) },
        read = { chat -> if (chat.unread > 0) repo.read(chat.id) else patch(chat, JSONObject().put("unread", 1)) },
        archive = { chat -> patch(chat, JSONObject().put("archived", !chat.archived)) },
        remove = { chat -> askDelete(chat, nav) },
    )
    fun chatItems(chat: ChatRow): List<MenuItem> = buildList {
        val isMuted = muted(chat, System.currentTimeMillis())
        add(MenuItem("pin", if (chat.pinned) t("chats.row.unpin") else t("chats.row.pin"), if (chat.pinned) Lucide.pinOff else Lucide.pin, strip = true) { actions.pin(chat) })
        add(MenuItem("mute", if (isMuted) t("chats.select.unmute") else t("chats.select.mute"), if (isMuted) Lucide.bell else Lucide.bellOff, strip = true) { actions.mute(chat) })
        add(MenuItem("read", if (chat.unread > 0) t("chats.swipe.read") else t("chats.swipe.unread"), if (chat.unread > 0) Lucide.eye else Lucide.eyeOff, strip = true) { actions.read(chat) })
        val selfChat = chat.kind == "direct" && chat.otherId == meId
        if (chat.screen.isEmpty() && !chat.exited && !selfChat) add(MenuItem("favorite", if (chat.favorite) t("chats.favorites.remove") else t("chats.favorites.add"), if (chat.favorite) Lucide.heartOff else Lucide.heart) {
            scope.launch { try { repo.engine.setFavorite(chat.id, !chat.favorite) } catch (e: Exception) { Toasts.show(t("errors.network")) } }
        })
        if (!chat.locked && !chat.exited) add(MenuItem("folder", t("chats.folders.addTo"), Lucide.folderInput) { addToFolder(chat, folders, scope) })
        add(MenuItem("shortcut", if (chat.id in shortcutIds) t("chats.shortcut.remove") else t("chats.shortcut.add"), Lucide.zap) { toggleShortcut(chat) })
        if (business && !chat.locked && !chat.exited) add(MenuItem("labels", t("chats.labels.menu"), Lucide.tags) { labelChatSheet(chat.id) { labelsTick++ } })
        if (!chat.locked) add(MenuItem("archive", if (chat.archived) t("chats.row.unarchive") else t("chats.row.archive"), if (chat.archived) Lucide.archiveRestore else Lucide.archive, divider = true) { actions.archive(chat) })
        add(MenuItem("delete", t("chats.row.delete"), Lucide.trash2, danger = true) { actions.remove(chat) })
    }
    val unreadChats = all.count { it.unread > 0 && !it.locked }
    fun headerItems(): List<MenuItem> {
        data class E(val item: MenuItem, val section: Int)
        val entries = buildList {
            add(E(MenuItem("newFolder", t("chats.folders.new"), Lucide.folderPlus) { editFolder(null, folders, scope) }, 1))
            add(E(MenuItem("read", t("chats.menu.markAllRead"), Lucide.checkCheck, hint = if (unreadChats > 0) Fmt.number(unreadChats) else null) {
                all.filter { it.unread > 0 && !it.locked }.forEach { repo.read(it.id) }
                Toasts.show(if (unreadChats > 0) t("chats.menu.allReadDone") else t("chats.menu.allReadAlready"))
            }, 1))
            if (view == "chats" && hasChats && !searching) add(E(MenuItem("select", t("chats.select.start"), Lucide.checkSquare) { swiped = null; selection = emptySet() }, 1))
            folder?.let { f -> add(E(MenuItem("editFolder", t("chats.folders.edit"), Lucide.folderPen) { editFolder(f, folders, scope) }, 2)) }
            if (lockedChats.isNotEmpty() && !settings.optBoolean("lockedChatsInList", true)) add(E(MenuItem("locked", if (view == "locked") t("chats.backToChats") else t("chats.locked"), Lucide.lock) {
                if (view == "locked") ChatsView.view = "chats" else if (ChatsView.lockedOpen) ChatsView.view = "locked" else nav.push(Route.LockedChats)
            }, 2))
            add(E(MenuItem("starred", t("chats.starred"), Lucide.star) { nav.push(Route.Starred(null)) }, 2))
        }
        return entries.mapIndexed { i, e -> MenuItem(e.item.key, e.item.label, e.item.icon, hint = e.item.hint, divider = i > 0 && entries[i - 1].section != e.section, onSelect = e.item.onSelect) }
    }
    var moreBox by remember { mutableStateOf(Rect.Zero) }
    val more: @Composable () -> Unit = {
        CircleButton(Lucide.ellipsis, t("common.more"), Modifier.onGloballyPositioned { moreBox = it.boundsInWindow() }) {
            Menus.show(MenuSpec(headerItems(), anchor = moreBox))
        }
    }

    // chat-select.tsx SelectHeaderActions: the picked chats' actions across the top, beside the count, as WhatsApp's.
    // What the choosing header shows: the choice as it was while it goes away, so its count and keys leave as they were instead of
    // turning to 0 and reshuffling on the way out.
    var lastSelection by remember { mutableStateOf<Set<String>>(emptySet()) }
    selection?.let { if (it != lastSelection) lastSelection = it }
    val selectActions: @Composable () -> Unit = {
        val picked = all.filter { it.id in lastSelection }
        val visible = chats
        SelectActions(
            picked, meId,
            allPicked = visible.isNotEmpty() && visible.all { it.id in lastSelection },
            onExit = { selection = null },
            onPin = { list ->
                val unpin = list.all { it.pinned }
                list.filter { it.pinned == unpin }.forEach { actions.pin(it) }
                selection = null
            },
            onDelete = { list -> askDeleteMany(list) { selection = null } },
            onSelectAll = { selection = visible.map { it.id }.toSet() },
            onFolder = { chat -> selection = null; addToFolder(chat, folders, scope) },
            onShortcut = { chat -> selection = null; toggleShortcut(chat) },
            shortcutOn = { it.id in shortcutIds },
            nav = nav,
        )
    }

    val aiInList by app.parley.android.ai.AiChatStore.inList.collectAsStateWithLifecycle()
    val listState = rememberLazyListState()
    LaunchedEffect(listState.isScrollInProgress) { if (listState.isScrollInProgress) swiped = null }
    Box(Modifier.fillMaxSize()) {
        val header: @Composable () -> Unit = {
            SearchBar(
                query,
                { query = it; swiped = null },
                when (view) { "locked" -> t("chats.search.locked"); "archived" -> t("chats.search.archived"); "requests" -> t("chats.requests.search"); else -> t("chats.search.placeholder") },
                Modifier.padding(start = 16.dp, end = 16.dp, bottom = 10.dp),
                lifted = lifted || searching, onLift = { lifted = true }, onDrop = { lifted = false },
            )
        }
        val body: androidx.compose.foundation.lazy.LazyListScope.() -> Unit = {
            // Searching is for finding: the filters, the shelf and the shortcuts fold away with the title, and come back with it on
            // the same curve, so nothing jumps into place after the title has landed.
            if (view == "chats" && !lifted && !searching) item(key = "filters", contentType = "filters") {
                Box(Modifier.animateItem(fadeInSpec = tween(320, easing = app.parley.android.ui.components.LiftCurve), placementSpec = tween(380, easing = app.parley.android.ui.components.LiftCurve), fadeOutSpec = tween(200, easing = app.parley.android.ui.components.LiftCurve))) {
                FilterRow(tabs, liveFilter, colors = tabColors, onPick = { value ->
                    val own = if (value == liveFilter) folders.firstOrNull { "folder:${it.id}" == value } else null
                    if (own != null) editFolder(own, folders, scope) else { filter = value; swiped = null }
                }, onNewFolder = { editFolder(null, folders, scope) })
                }
            } else if (view != "chats") item(key = "gap", contentType = "gap") { Spacer(Modifier.height(12.dp)) }
            // A device that signed in to this account after this phone did: said once, at the top, until it's looked at or closed.
            if (view == "chats" && !searching) signIns.firstOrNull()?.let { s ->
                item(key = "signin:" + s.optString("id"), contentType = "signin") {
                    NewSignInCard(s, Modifier.animateItem(), onReview = { SignInNotices.seen(s.optString("id")); nav.push(Route.Devices) }) { SignInNotices.seen(s.optString("id")) }
                }
            }
            // Choosing chats, the rows above them (Archived, Requests, Communities…) stay where they are, faded and out of reach: they
            // can't be chosen. (Taking them out moved the list, and the title with it: leaving the choosing, "Chats" came back
            // down from its small pill and slid across to its place.)
            if (shelfOpen && !lifted && activeFilter == "all" && tiles.isNotEmpty()) item(key = "rows", contentType = "rows") {
                val dim by androidx.compose.animation.core.animateFloatAsState(if (selecting) 0.35f else 1f, tween(220), label = "rowsDim")
                Box(Modifier.animateItem(fadeInSpec = tween(300, easing = app.parley.android.ui.components.LiftCurve), placementSpec = null, fadeOutSpec = tween(260, easing = app.parley.android.ui.components.LiftCurve)).graphicsLayer { alpha = dim }) {
                    ListRows(tiles)
                    if (selecting) Box(Modifier.matchParentSize().pointerInput(Unit) { detectTapGestures { } })
                }
            }
            if (shortcutChats.isNotEmpty() && view == "chats" && !searching && !lifted) item(key = "people", contentType = "people") {
                LazyRow(Modifier.animateItem(fadeInSpec = tween(320, easing = app.parley.android.ui.components.LiftCurve), placementSpec = tween(380, easing = app.parley.android.ui.components.LiftCurve), fadeOutSpec = tween(200, easing = app.parley.android.ui.components.LiftCurve)), contentPadding = PaddingValues(start = 16.dp, end = 32.dp, top = 4.dp, bottom = 12.dp), horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                    items(shortcutChats, key = { it.id }) { chat ->
                        Column(
                            Modifier.width(64.dp).semantics { contentDescription = t("chats.shortcut.open", "name" to chat.name) }
                                .clickable(interactionSource = null, indication = null) { nav.push(Route.Thread(chat.id)) },
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Avatar(chat.name, chat.hue, chat.photo, 54.dp, online = chat.online && !chat.blocked, mode = if (chat.blocked) "" else chat.mode)
                            Txt(chat.name.substringBefore(' '), P.type.caption.copy(fontSize = 12.sp), maxLines = 1, align = TextAlign.Center)
                        }
                    }
                }
            }
            if (searching && chats.isNotEmpty() && view != "requests") item(key = "h-chats", contentType = "heading") { ResultsHeading(t("chats.title")) }
            // Parley AI above the chats, as Meta AI sits in WhatsApp's list (assistant-row.tsx); found by its name in a search.
            if (app.parley.android.data.Release.AI_CHAT && view == "chats" && activeFilter == "all" && aiInList && (!searching || "parley ai".contains(q.trim().lowercase()) && q.isNotBlank())) item(key = "parley-ai", contentType = "ai") { app.parley.android.ai.AiRow(nav) }
            // Picture mode (chat-list.tsx ChatFaces): the chats as big faces, three across, names under them.
            val pictures = view == "chats" && !searching && selection == null && settings.optBoolean("pictureList", false)
            if (pictures) items(chats.chunked(3), key = { row -> "faces:" + row.first().id }, contentType = { "faces" }) { row ->
                ChatFacesRow(
                    row, meId, me?.name.orEmpty(),
                    onOpen = { chat -> repo.read(chat.id); nav.push(Route.Thread(chat.id)) },
                    onHold = { chat, box -> Menus.show(MenuSpec(chatItems(chat), title = chat.name, anchor = box, preview = { ChatPeek(chat, meId) }, onPreview = { nav.push(Route.Thread(chat.id)) })) },
                )
            }
            if (!pictures) itemsIndexed(chats, key = { _, it -> it.id }, contentType = { _, _ -> "chat" }) { index, chat ->
                // chat-list.tsx: the first time the list shows, its rows drop in one after another (rows-drop: from 14 above,
                // 520 ms on the app's curve, 22 ms apart, the first screenful); after that a chat that moves slides to its
                // place on the spring (FlipList). A filter chosen is simply the other list, there at once.
                val drop = remember { if (!ChatsDrop.played && index < 13 && !still) Animatable(0f) else null }
                if (drop != null) LaunchedEffect(Unit) {
                    delay(22L * index)
                    drop.animateTo(1f, tween(520, easing = Motion.Ease))
                }
                val other = chat.otherId?.takeIf { it != meId }
                val ring = other?.let { rings[it] }
                val typers = typing[chat.id].orEmpty().mapNotNull { (id, kind) -> repo.person(id)?.name?.substringBefore(' ')?.let { it to kind } }
                ChatRowView(
                    chat, meId, me?.name.orEmpty(), now, typers,
                    call = lastCallIn(chat.id, chat.kind, chat.otherId, calls),
                    ring = ring?.let { if (it.unseen > 0) "new" else "seen" },
                    pieces = ring?.let { r -> (0 until r.count).map { it < r.count - r.unseen } } ?: emptyList(),
                    query = q,
                    open = swiped == chat.id,
                    onSwipe = { on -> swiped = if (on) chat.id else if (swiped == chat.id) null else swiped },
                    select = selection?.let { it.contains(chat.id) },
                    actions = actions,
                    onHold = { box -> Menus.show(MenuSpec(chatItems(chat), title = chat.name, anchor = box, preview = { ChatPeek(chat, meId) }, onPreview = { nav.push(Route.Thread(chat.id)) })) },
                    onOpen = {
                        val sel = selection
                        if (sel != null) selection = if (chat.id in sel) sel - chat.id else sel + chat.id
                        else { repo.read(chat.id); nav.push(Route.Thread(chat.id)) }
                    },
                    labels = labelsOf(chat.id),
                    modifier = Modifier
                        .animateItem(fadeInSpec = null, fadeOutSpec = null, placementSpec = if (swapping) null else Motion.springOf(0.28f))
                        .then(if (drop != null) Modifier.graphicsLayer { val k = drop.value; alpha = k; translationY = (1f - k) * -14.dp.toPx() } else Modifier),
                )
            }
            if (view == "chats" && activeFilter == "all" && broadcastLists.isNotEmpty()) item(key = "broadcasts", contentType = "broadcasts") {
                BroadcastSection(broadcastLists, if (searching) query else "", nav)
            }
            if (view == "chats" && activeFilter == "favorites" && !searching && chats.isNotEmpty()) item(key = "fav-edit", contentType = "button") {
                Box(Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 4.dp), contentAlignment = Alignment.Center) {
                    SmallButton(t("chats.favorites.edit"), Lucide.heart, metal = false) { EditFavorites.open() }
                }
            }
            if (found.isNotEmpty()) {
                item(key = "h-messages", contentType = "heading") { ResultsHeading(t("chats.search.messages"), top = 16.dp) }
                items(found, key = { "m:" + it.id }, contentType = { "found" }) { m -> app.parley.android.ui.thread.FoundMessageRow(m, q) { nav.toThread(m.chatId, focus = m.id) } }
            }
            if (!hasChats && view == "chats" && !searching && activeFilter == "all" && lockedChats.isEmpty() && requests.isNotEmpty()) {
                item(key = "h-waiting", contentType = "heading") { ResultsHeading(t("chats.requests.title")) }
                items(requests, key = { "w:" + it.id }, contentType = { "chat" }) { chat -> RequestRow(chat, meId, now) { repo.read(chat.id); nav.push(Route.Thread(chat.id)) } }
            }
            if (!hasChats && view == "chats" && !searching && activeFilter == "all" && (lockedChats.isNotEmpty() || requests.isEmpty())) item(key = "empty", contentType = "empty") {
                app.parley.android.ui.components.EmptyState(app.parley.android.ui.components.Art.Chats, if (lockedChats.isNotEmpty()) t("chats.nav.newChat") else t("chats.empty.title"), t("chats.empty.text"), tight = true) {
                    Spacer(Modifier.height(22.dp))
                    Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        SmallButton(t("chats.empty.action"), null, metal = true, big = true) { nav.push(Route.NewChat) }
                        if (lockedChats.isEmpty()) SmallButton(t("settings.invite.someone"), Lucide.userPlus, metal = false, ghost = true, big = true) { InviteSheet.open() }
                    }
                }
            }
            // Anyone with a one-to-one chat already, shown or not (a locked or archived chat stays out of sight here too), is left out.
            val newPeople = people.filter { p -> all.none { it.kind == "direct" && it.otherId == p.id } }
            if (searching && newPeople.isNotEmpty()) {
                item(key = "h-people", contentType = "heading") { ResultsHeading(t("chats.new.onParley"), top = 16.dp) }
                items(newPeople, key = { "p:" + it.id }, contentType = { "person" }) { u ->
                    PersonLine(u.name, u.hue, u.photo, u.online, "@" + u.handle, if (opening == u.id) ({ Txt(t("chats.new.opening"), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground) }) else ({ Box(Modifier.padding(end = 4.dp)) { Icon(Lucide.messageCirclePlus, c.mutedForeground, size = 19.dp, stroke = 1.9f) } }), mark = query) {
                        if (opening == null) {
                            opening = u.id
                            scope.launch {
                                val id = repo.chats.value.firstOrNull { it.kind == "direct" && it.otherId == u.id }?.id ?: repo.openDirect(u.id)
                                opening = null
                                if (id != null) nav.push(Route.Thread(id)) else app.parley.android.ui.components.Toasts.show(t("errors.network"))
                            }
                        }
                    }
                }
            }
            if (searching && chats.isEmpty() && found.isEmpty() && newPeople.isEmpty()) item(key = "nomatch", contentType = "empty") {
                app.parley.android.ui.components.EmptyState(app.parley.android.ui.components.Art.Search, t("chats.empty.noMatch", "query" to query), t("chats.empty.noMatchText"), compact = true)
            }
            if (!searching && chats.isEmpty() && hasChats && view == "chats" && activeFilter == "favorites") item(key = "fav-empty", contentType = "empty") {
                app.parley.android.ui.components.EmptyState(app.parley.android.ui.components.Art.Favourites, t("chats.favorites.none"), t("chats.favorites.noneText"), compact = true) {
                    Spacer(Modifier.height(18.dp))
                    SmallButton(t("chats.favorites.emptyAction"), Lucide.heart, metal = true) { EditFavorites.open() }
                }
            } else if (!searching && chats.isEmpty() && (if (view == "chats") activeFilter != "all" else hasChats || view == "requests")) item(key = "view-empty", contentType = "empty") {
                val art = when (view) { "archived" -> app.parley.android.ui.components.Art.Archived; "requests" -> app.parley.android.ui.components.Art.Requests; "locked" -> app.parley.android.ui.components.Art.Locked; else -> app.parley.android.ui.components.Art.Filter }
                val title = when (view) { "archived" -> t("chats.empty.archived"); "locked" -> t("chats.empty.locked"); "requests" -> t("chats.requests.empty"); else -> t("chats.empty.filter") }
                val text = when (view) { "archived" -> t("chats.empty.archivedText"); "requests" -> t("chats.requests.emptyText"); else -> null }
                app.parley.android.ui.components.EmptyState(art, title, text, compact = true) {
                    if (view == "chats" && activeFilter != "all") {
                        Spacer(Modifier.height(18.dp))
                        SmallButton(t("chats.empty.showAll"), null, metal = false) { filter = "all" }
                    }
                }
            }
        }
        if (view == "chats") {
            TitledList(
                title = t("chats.title"),
                state = listState,
                bottom = 112.dp,
                actions = {
                    more()
                    CircleButton(Lucide.plus, t("chats.newChat"), size = 40.dp, iconSize = 22.dp) { nav.push(Route.NewChat) }
                },
                under = header,
                folded = lifted || searching,
                content = body,
            )
        } else {
            Column(Modifier.fillMaxSize()) {
                SubHeader(
                    if (selecting) Fmt.number(selection?.size ?: 0) else when (view) { "archived" -> t("chats.archived"); "requests" -> t("chats.requests.title"); else -> t("chats.locked") },
                    leadLabel = if (selecting) t("chats.select.cancel") else t("chats.backToChats"),
                    onLead = { if (selecting) selection = null else ChatsView.view = "chats" },
                ) {
                    if (selecting) selectActions()
                    if (!selecting && view == "locked") CircleButton(Lucide.lock, t("chats.lockAgain")) {
                        ChatsView.lockedOpen = false
                        ChatsView.view = "chats"
                        Toasts.show(t("chats.lockedHidden"))
                    }
                    if (!selecting) more()
                }
                header()
                androidx.compose.foundation.lazy.LazyColumn(state = listState, modifier = Modifier.weight(1f), contentPadding = PaddingValues(bottom = 112.dp + androidx.compose.foundation.layout.WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding()), content = body)
            }
        }
        // Choosing chats from the main list: the list stays exactly where it is (no page swap, no flicker) and the choosing
        // header comes down over its top on a spring, the tab bar steps down out of the way and the actions rise in its place.
        if (view == "chats") {
            AnimatedVisibility(
                selecting, Modifier.align(Alignment.TopCenter),
                enter = fadeIn(tween(160)) + slideInVertically(Motion.springOf(0.3f)) { -it / 3 },
                exit = fadeOut(tween(140)) + slideOutVertically(tween(220)) { -it / 3 },
            ) {
                Box(Modifier.fillMaxWidth().background(c.background).pointerInput(Unit) { detectTapGestures { } }) {
                    SubHeader(
                        Fmt.number(lastSelection.size),
                        leadLabel = t("chats.select.cancel"),
                        onLead = { selection = null },
                    ) { selectActions() }
                }
            }
        }
        // alerts-notice.tsx: just above the tab bar while message alerts are off, with Allow and a way to hide it.
        if (view == "chats" && !selecting) Box(Modifier.align(Alignment.BottomCenter).navigationBarsPadding().padding(bottom = 96.dp, start = 16.dp, end = 16.dp)) { AlertsNotice() }
    }
}

/** What can be done to a chat: the row menu and the swipe actions both use these, so the two always agree. */
class RowActions(val pin: (ChatRow) -> Unit, val mute: (ChatRow) -> Unit, val read: (ChatRow) -> Unit, val archive: (ChatRow) -> Unit, val remove: (ChatRow) -> Unit)

/** ResultsHeading (search-results.tsx): a section's name over search results. */
@Composable
fun ResultsHeading(text: String, top: androidx.compose.ui.unit.Dp = 0.dp) {
    Txt(text, P.type.footnote.copy(fontSize = 13.sp), color = P.colors.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 16.dp, end = 16.dp, top = top + 4.dp, bottom = 6.dp))
}

/** SUB_HEADER: a step in from a tab (Archived, a selection): a back chevron or an X, the name at 17 semibold, its own keys. */
@Composable
fun SubHeader(title: String, lead: LineIcon? = null, leadLabel: String, onLead: () -> Unit, actions: @Composable androidx.compose.foundation.layout.RowScope.() -> Unit = {}) {
    Row(
        Modifier.fillMaxWidth().statusBarsPadding().heightIn(min = 62.dp).padding(start = 6.dp, end = 12.dp, top = 10.dp, bottom = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(4.dp),
    ) {
        Box(Modifier.size(40.dp).semantics { contentDescription = leadLabel }.clickable(interactionSource = null, indication = null, onClick = onLead), contentAlignment = Alignment.Center) {
            if (lead != null) Icon(lead, P.colors.foreground, size = 20.dp, stroke = 2f) else Icon(Lucide.chevronLeft, P.colors.foreground, size = 27.dp, stroke = 2.1f)
        }
        Txt(title, P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.1.sp, letterSpacing = (-0.204).sp), maxLines = 1, modifier = Modifier.weight(1f))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically, content = actions)
    }
}

/** The search field (search-fold.tsx SearchBar): 44 high, round, the field's face, a search mark at 17 and the words at 15. */
@Composable
fun SearchBar(value: String, onValue: (String) -> Unit, placeholder: String, modifier: Modifier = Modifier, lifted: Boolean = false, onLift: () -> Unit = {}, onDrop: () -> Unit = {}) {
    val c = P.colors
    val focus = androidx.compose.ui.platform.LocalFocusManager.current
    val scope = rememberCoroutineScope()
    val onLiftNow = androidx.compose.runtime.rememberUpdatedState(onLift)
    // search-fold.tsx SearchBar: Cancel slides in at the field's end as the field draws in to make room for it.
    val cancelW = remember { mutableStateOf(0) }
    // Put down from outside (Back, a tab changed), the field lets go of the keys too: a field left focused never told it was
    // pressed again, so a second press didn't lift the search.
    val fieldFocus = remember { androidx.compose.ui.focus.FocusRequester() }
    var focused by remember { mutableStateOf(false) }
    val density = androidx.compose.ui.platform.LocalDensity.current
    val ime = androidx.compose.foundation.layout.WindowInsets.ime
    val keysUp = remember(density) { androidx.compose.runtime.derivedStateOf { ime.getBottom(density) > 0 } }
    androidx.compose.runtime.LaunchedEffect(lifted) { if (!lifted && focused) focus.clearFocus() }
    // Focused with the keys up, the search is lifted, whatever got it there.
    androidx.compose.runtime.LaunchedEffect(Unit) {
        androidx.compose.runtime.snapshotFlow { focused && keysUp.value }.collect { if (it) onLiftNow.value() }
    }
    val room by androidx.compose.animation.core.animateDpAsState(if (lifted) with(androidx.compose.ui.platform.LocalDensity.current) { cancelW.value.toDp() } + 10.dp else 0.dp, tween(380, easing = androidx.compose.animation.core.CubicBezierEasing(0.32f, 0.72f, 0f, 1f)), label = "room")
    Box(modifier.fillMaxWidth()) {
    androidx.compose.animation.AnimatedVisibility(
        lifted, Modifier.align(Alignment.CenterEnd),
        enter = fadeIn(tween(300, delayMillis = 110)) + androidx.compose.animation.slideInHorizontally(tween(380)) { it / 3 },
        exit = fadeOut(tween(140)) + androidx.compose.animation.slideOutHorizontally(tween(380)) { it / 3 },
    ) {
        Box(Modifier.height(44.dp).onSizeChanged { cancelW.value = it.width }.semantics { contentDescription = t("common.cancel") }
            .clickable(interactionSource = null, indication = null) { onValue(""); focus.clearFocus(); onDrop() }.padding(horizontal = 2.dp), contentAlignment = Alignment.Center) {
            Txt(t("common.cancel"), P.type.body.copy(fontSize = 16.sp), weight = FontWeight.Medium, maxLines = 1)
        }
    }
    Row(
        Modifier.padding(end = room).fillMaxWidth().height(app.parley.android.ui.components.SEARCH_H).clip(CircleShape).background(c.field).border(1.dp, c.glassLine, CircleShape)
            // Any press on the field lifts the search, focused or not.
            .pointerInput(Unit) {
                awaitEachGesture {
                    awaitFirstDown(requireUnconsumed = false, pass = androidx.compose.ui.input.pointer.PointerEventPass.Initial)
                    val up = waitForUpOrCancellation(androidx.compose.ui.input.pointer.PointerEventPass.Initial)
                    if (up != null) { onLiftNow.value(); runCatching { fieldFocus.requestFocus() } }
                }
            }
            .padding(horizontal = 16.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Icon(Lucide.search, c.mutedForeground, size = 16.dp, stroke = 2f)
        Box(Modifier.weight(1f)) {
            if (value.isEmpty()) Txt(placeholder, app.parley.android.ui.components.SEARCH_TYPE, color = c.mutedForeground, maxLines = 1)
            androidx.compose.foundation.text.BasicTextField(
                value, onValue,
                singleLine = true,
                textStyle = app.parley.android.ui.components.SEARCH_TYPE.copy(color = c.foreground),
                cursorBrush = androidx.compose.ui.graphics.SolidColor(c.foreground),
                keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(imeAction = androidx.compose.ui.text.input.ImeAction.Search),
                modifier = Modifier.fillMaxWidth().focusRequester(fieldFocus).semantics { contentDescription = t("chats.search.label") }.onFocusChanged { f ->
                    // Focused, the search lifts; an empty field left puts it down again, one with words in it stays up.
                    val was = focused
                    focused = f.isFocused
                    // Only a real letting go puts it down: the keys gone with the focus. Something of the phone's own coming up over
                    // the app for a moment (voice typing, a writing helper) takes the focus but leaves the keys, and the search stays up.
                    if (f.isFocused) onLift() else if (was && value.isEmpty()) scope.launch { delay(220); if (!focused && !keysUp.value) onDrop() }
                },
            )
        }
        AnimatedVisibility(value.isNotEmpty(), enter = fadeIn(tween(160)) + androidx.compose.animation.scaleIn(tween(160), 0.6f), exit = fadeOut(tween(160)) + androidx.compose.animation.scaleOut(tween(160), 0.6f)) {
            Box(Modifier.size(24.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.1f)).clickable(interactionSource = null, indication = null) { onValue("") }.semantics { contentDescription = t("chats.search.clear") }, contentAlignment = Alignment.Center) {
                Icon(Lucide.x, c.mutedForeground, size = 13.dp, stroke = 2f)
            }
        }
    }
    }
}

/** chat-list.tsx data-list-rows: Archived, Locked chats, Requests as rows, as WhatsApp's Archived row: the icon where a picture would be, the name, how many. */
@Composable
private fun ListRows(tiles: List<Tile>) {
    val c = P.colors
    Column(Modifier.fillMaxWidth().padding(bottom = 4.dp)) {
        tiles.forEachIndexed { i, tile ->
            // A hairline between rows (Archived, Locked chats, Requests, Communities), as between chats: from the label's edge.
            if (i > 0) Box(Modifier.padding(start = 80.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
            Row(
                Modifier.fillMaxWidth()
                    .semantics { contentDescription = if (tile.key == "requests" && tile.badge != null) t("chats.requests.row", "count" to tile.badge.first) else tile.label; role = Role.Button }
                    .clickable(onClick = tile.onClick)
                    .padding(horizontal = 16.dp, vertical = 9.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                Box(Modifier.width(52.dp), contentAlignment = Alignment.Center) { Icon(tile.icon, c.foreground.copy(alpha = 0.7f), size = 22.dp, stroke = tile.stroke) }
                Txt(tile.label, P.type.body.copy(fontSize = 16.sp, lineHeight = 20.sp, letterSpacing = (-0.16).sp), weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f))
                when {
                    tile.badge != null -> CountChip(tile.badge.first, tile.badge.second)
                    tile.dot -> Box(Modifier.size(10.dp).clip(CircleShape).background(c.fresh))
                }
            }
        }
        Box(Modifier.padding(start = 80.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
    }
}

/** A count on a row: the badge's ink when it needs you, a quiet grey otherwise. */
@Composable
private fun CountChip(n: Int, loud: Boolean) {
    val c = P.colors
    Box(Modifier.height(21.dp).widthIn(min = 21.dp).clip(CircleShape).background(if (loud) c.badge else c.foreground.copy(alpha = 0.07f)).padding(horizontal = 6.dp), contentAlignment = Alignment.Center) {
        Txt(Fmt.number(n), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 14.sp), color = if (loud) c.badgeText else c.mutedForeground, weight = FontWeight.Bold)
    }
}

/** The filters, then the person's lists, each with how many of its chats are unread; a metal pill slides to the one picked. */
@Composable
private fun FilterRow(tabs: List<Triple<String, String, Int>>, picked: String, colors: Map<String, Color> = emptyMap(), onPick: (String) -> Unit, onNewFolder: () -> Unit) {
    val c = P.colors
    val density = LocalDensity.current
    val state = rememberLazyListState()
    // The pill is drawn under the picked chip from the row's own layout of this frame, so it stays on the chip however fast the
    // row is flung. Picking another chip glides it across: the gap between where it was and where the new chip is closes on the
    // spring, while the chip's place itself is always read live.
    val pickedAt = tabs.indexOfFirst { it.first == picked }
    val dx = remember { Animatable(0f) }
    val dw = remember { Animatable(0f) }
    var was by remember { mutableStateOf(picked) }
    LaunchedEffect(picked) {
        if (was == picked) return@LaunchedEffect
        val items = state.layoutInfo.visibleItemsInfo
        val from = items.firstOrNull { it.key == was }
        val to = items.firstOrNull { it.index == pickedAt }
        was = picked
        if (from == null || to == null) { dx.snapTo(0f); dw.snapTo(0f); return@LaunchedEffect }
        dx.snapTo(from.offset.toFloat() - to.offset + dx.value)
        dw.snapTo(from.size.toFloat() - to.size + dw.value)
        launch { dx.animateTo(0f, Motion.springOf(0.28f)) }
        dw.animateTo(0f, Motion.springOf(0.28f))
    }
    LaunchedEffect(picked) {
        if (pickedAt >= 0 && state.layoutInfo.visibleItemsInfo.none { it.index == pickedAt && it.offset >= 0 && it.offset + it.size <= state.layoutInfo.viewportEndOffset - with(density) { 16.dp.roundToPx() } }) state.animateScrollToItem(pickedAt)
    }
    // pt-3 pb-7 -mb-2: room above and under the chips for their shadows, inside the row's own clip, and the list under it 8 closer.
    Box(Modifier.fillMaxWidth().layout { m, cons -> val p = m.measure(cons); layout(p.width, p.height - 8.dp.roundToPx()) { p.place(0, 0) } }) {
        LazyRow(state = state, contentPadding = PaddingValues(start = 16.dp, end = 32.dp, top = 12.dp, bottom = 28.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
            items(tabs, key = { it.first }) { (value, label, unread) ->
                val on = value == picked
                Row(
                    Modifier.height(32.dp)
                        .then(if (on) Modifier else Modifier.glass(c, CircleShape))
                        .clip(CircleShape)
                        .clickable(interactionSource = null, indication = null) { onPick(value) }
                        .padding(horizontal = 14.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    colors[value]?.let { dot -> Box(Modifier.padding(end = 6.dp).size(8.dp).clip(CircleShape).background(dot)) }
                    Txt(label, P.type.footnote.copy(fontSize = 13.sp), color = if (on) c.metalText else c.mutedForeground, weight = FontWeight.Medium, maxLines = 1)
                    if (unread > 0) {
                        Spacer(Modifier.width(6.dp))
                        Box(Modifier.widthIn(min = 17.6.dp).clip(CircleShape).background(if (on) c.metalText.copy(alpha = 0.15f) else c.badge).padding(horizontal = 4.dp), contentAlignment = Alignment.Center) {
                            Txt(Fmt.number(unread), P.type.caption.copy(fontSize = 11.sp, lineHeight = 16.8.sp), color = if (on) c.metalText else c.badgeText, weight = FontWeight.SemiBold)
                        }
                    }
                }
            }
            item(key = "_new") {
                Box(
                    Modifier.size(30.dp).glass(c, CircleShape).clickable(interactionSource = null, indication = null, onClick = onNewFolder).semantics { contentDescription = t("chats.folders.new") },
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.plus, c.mutedForeground, size = 16.dp, stroke = 2.2f) }
            }
        }
        // Measured and placed after the row (so it reads this frame's layout), drawn under it.
        Box(
            Modifier.zIndex(-1f).padding(top = 12.dp)
                .layout { m, _ ->
                    val i = state.layoutInfo.visibleItemsInfo.firstOrNull { it.index == pickedAt }
                    val width = if (i == null) 0 else (i.size + dw.value).roundToInt().coerceAtLeast(1)
                    val p = m.measure(androidx.compose.ui.unit.Constraints.fixed(width.coerceAtLeast(1), 32.dp.roundToPx()))
                    layout(p.width, p.height) {
                        if (i != null) p.place((i.offset + dx.value + state.layoutInfo.beforeContentPadding).roundToInt(), 0)
                    }
                }
                .metal(c, CircleShape),
        )
    }
}

private fun androidx.compose.ui.layout.LayoutCoordinates.positionInParent(): Offset = parentLayoutCoordinates?.localPositionOf(this, Offset.Zero) ?: Offset.Zero

/** ui.tsx Button: metal, glass or ghost, small (sm) or not (md). */
@Composable
fun SmallButton(label: String, icon: LineIcon?, metal: Boolean, ghost: Boolean = false, big: Boolean = false, onClick: () -> Unit) =
    app.parley.android.ui.components.Button(label, kind = if (metal) app.parley.android.ui.components.ButtonKind.Metal else if (ghost) app.parley.android.ui.components.ButtonKind.Ghost else app.parley.android.ui.components.ButtonKind.Glass, small = !big, icon = icon, onClick = onClick)

/**
 * One chat in the list (chat-list.tsx ChatRowView): the picture on the 16 column with the person's update ring, the name, its
 * time, the last line under it, a pin, an @ and the count. A finger swipes it aside for its actions (two at its start, three at
 * its end); held, it sinks a touch and lifts with its last messages over the frosted list.
 */
@Composable
private fun ChatRowView(
    chat: ChatRow,
    meId: String,
    meName: String,
    now: Long,
    typers: List<Pair<String, String>>,
    call: uniffi.parley_core.CallRow?,
    ring: String?,
    pieces: List<Boolean>,
    query: String,
    open: Boolean,
    onSwipe: (Boolean) -> Unit,
    select: Boolean?,
    actions: RowActions,
    onHold: (Rect) -> Unit,
    onOpen: () -> Unit,
    swipes: Boolean = true,
    labels: List<JSONObject> = emptyList(),
    modifier: Modifier = Modifier,
) {
    val c = P.colors
    // On a big screen the chat open beside the list is marked in it, as WhatsApp's is.
    val nav = app.parley.android.ui.nav.LocalNav.current
    val shownBeside = app.parley.android.ui.nav.LocalWide.current && nav != null &&
        (nav.stack.lastOrNull { it is app.parley.android.ui.nav.Route.Thread } as? app.parley.android.ui.nav.Route.Thread)?.chatId == chat.id
    // The hold reads the chat as it is now (pinned, muted, read), not as it was when the row first took a finger: the gesture
    // below is set up once, and a pin from a swipe changed the chat under it.
    val holdNow = androidx.compose.runtime.rememberUpdatedState(onHold)
    val density = LocalDensity.current
    val feel = LocalHapticFeedback.current
    val scope = rememberCoroutineScope()
    val startW = with(density) { (SWIPE_W * 2).dp.toPx() }
    val endW = with(density) { (SWIPE_W * 3).dp.toPx() }
    val x = remember { Animatable(0f) }
    val swipeFrom = remember { floatArrayOf(0f) }
    LaunchedEffect(open) { if (!open && x.value != 0f) x.animateTo(0f, Motion.webSpring) }
    val sink = remember { Animatable(1f) }
    // Where the row is, read when it's held (kept out of state: it changes on every frame of a scroll).
    val at = remember { arrayOfNulls<androidx.compose.ui.layout.LayoutCoordinates>(1) }
    val source = remember { MutableInteractionSource() }
    val pressed by source.collectIsPressedAsState()
    val isMuted = muted(chat, now)
    val selfChat = chat.kind == "direct" && chat.otherId == meId
    val safety = chat.screen == "group"
    val close = { scope.launch { x.animateTo(0f, Motion.webSpring) }; onSwipe(false) }
    val run = { f: (ChatRow) -> Unit -> { close(); f(chat) } }
    Box(modifier.fillMaxWidth().onGloballyPositioned { at[0] = it }) {
        if (select == null && swipes) {
            if (x.value > 0f) Row(Modifier.matchParentSize()) {
                SwipeButton(c.readFill, c.readText, if (chat.unread > 0) Lucide.eye else Lucide.eyeOff, if (chat.unread > 0) t("chats.swipe.read") else t("chats.swipe.unread"), run(actions.read))
                SwipeButton(c.swipePin, Color.White, if (chat.pinned) Lucide.pinOff else Lucide.pin, if (chat.pinned) t("chats.swipe.unpin") else t("chats.swipe.pin"), run(actions.pin))
            }
            if (x.value < 0f) Row(Modifier.matchParentSize(), horizontalArrangement = Arrangement.End) {
                SwipeButton(c.swipeMute, Color.White, if (isMuted) Lucide.bell else Lucide.bellOff, if (isMuted) t("chats.swipe.unmute") else t("chats.swipe.mute"), run(actions.mute))
                SwipeButton(c.danger, Color.White, Lucide.trash2, t("common.delete"), run(actions.remove))
                if (chat.locked) SwipeButton(null, c.metalText, Lucide.lock, t("chats.locked"), { close() })
                else SwipeButton(null, c.metalText, if (chat.archived) Lucide.archiveRestore else Lucide.archive, if (chat.archived) t("chats.swipe.restore") else t("chats.swipe.archive"), run(actions.archive))
            }
        }
        Row(
            Modifier
                .fillMaxWidth()
                .graphicsLayer { translationX = x.value; scaleX = sink.value; scaleY = sink.value }
                .background(if (pressed) c.foreground.copy(alpha = 0.1f).compositeOverBg(c.background) else if (x.value != 0f) c.background else if (shownBeside) c.foreground.copy(alpha = 0.06f) else Color.Transparent)
                .then(
                    if (select == null && swipes) Modifier.draggable(
                        // Each move lands at once and in order (a move queued behind the settle used to stop it half way).
                        rememberDraggableState { d -> scope.launch(start = kotlinx.coroutines.CoroutineStart.UNDISPATCHED) { x.snapTo((x.value + d).let { v -> if (v > startW) startW + (v - startW) * 0.08f else if (v < -endW) -endW + (v + endW) * 0.08f else v }) } },
                        Orientation.Horizontal,
                        onDragStarted = { if (!open) onSwipe(true); swipeFrom[0] = x.value },
                        onDragStopped = { v ->
                            // A short pull is enough: past 20 it opens all the way (or, open, shuts all the way); a flick goes the
                            // way it was flicked. It never rests part of the way out.
                            val at = x.value
                            val from = swipeFrom[0]
                            val nudge = 20f * density.density
                            val fling = 500f * density.density
                            val to = when {
                                v < -fling -> if (from > 0f) 0f else -endW
                                v > fling -> if (from < 0f) 0f else startW
                                from == 0f -> if (at <= -nudge) -endW else if (at >= nudge) startW else 0f
                                from < 0f -> if (at > from + nudge) (if (at >= nudge) startW else 0f) else -endW
                                else -> if (at < from - nudge) (if (at <= -nudge) -endW else 0f) else startW
                            }
                            x.animateTo(to, Motion.webSpring)
                            onSwipe(to != 0f)
                        },
                    ) else Modifier,
                )
                .pointerInput(select) {
                    // A held touch sinks the row a touch, and at 460 ms opens its menu with the lifted chat.
                    awaitEachGesture {
                        val down = awaitFirstDown(requireUnconsumed = false)
                        if (select != null) return@awaitEachGesture
                        val sinking = scope.launch { sink.animateTo(0.985f, tween(420, easing = androidx.compose.animation.core.FastOutSlowInEasing)) }
                        val lifted = withTimeoutOrNullUp(460, down.position, down.uptimeMillis)
                        sinking.cancel()
                        scope.launch { sink.animateTo(1f, tween(180)) }
                        if (!lifted && x.value == 0f) {
                            feel.performHapticFeedback(HapticFeedbackType.LongPress)
                            at[0]?.takeIf { it.isAttached }?.let { holdNow.value(it.boundsInWindow()) }
                            consumeUntilUp()
                        }
                    }
                }
                .clickable(interactionSource = source, indication = null) {
                    if (x.value != 0f) { close(); return@clickable }
                    onOpen()
                }
                .semantics { contentDescription = chat.name }
                .padding(horizontal = 16.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            AnimatedVisibility(select != null, enter = androidx.compose.animation.expandHorizontally(Motion.springOf(0.28f)) + fadeIn() + androidx.compose.animation.scaleIn(initialScale = 0.4f), exit = androidx.compose.animation.shrinkHorizontally(Motion.springOf(0.28f)) + fadeOut() + androidx.compose.animation.scaleOut(targetScale = 0.4f)) {
                app.parley.android.ui.components.PickMark(select == true)
            }
            StatusHalo(if (selfChat) null else ring, pieces) { Avatar(if (selfChat) meName else chat.name, chat.hue, chat.photo, 52.dp, online = chat.online && !selfChat && !chat.blocked, mode = if (selfChat || chat.blocked) "" else chat.mode) }
            Column(Modifier.weight(1f).offset(y = (-4).dp)) {
                // chat-list.tsx: the name and the time share a baseline (items-baseline).
                Row {
                    Row(Modifier.weight(1f).alignByBaseline(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        androidx.compose.foundation.text.BasicText(highlighted(chat.name, query), style = P.type.headline.copy(fontSize = 15.5.sp, lineHeight = 21.3.sp, letterSpacing = (-0.155).sp, color = c.foreground), maxLines = 1, overflow = TextOverflow.Ellipsis, modifier = Modifier.weight(1f, fill = false))
                        if (selfChat) Box(Modifier.clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)).padding(horizontal = 6.dp, vertical = 1.dp)) {
                            Txt(t("common.you"), P.type.caption.copy(fontSize = 10.5.sp, lineHeight = 16.sp), color = c.mutedForeground, weight = FontWeight.SemiBold)
                        }
                        // labels.tsx LabelDots: up to four dots, each ringed in the page's colour.
                        if (labels.isNotEmpty()) Row(Modifier.semantics { contentDescription = t("chats.labels.on", "names" to labels.joinToString(", ") { it.optString("name") }) }, horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                            labels.take(4).forEach { l -> Box(Modifier.size(11.dp).clip(CircleShape).background(c.background).padding(1.5.dp).clip(CircleShape).background(app.parley.android.ui.settings.labelColor(l.optInt("color")))) }
                        }
                        if (safety) Icon(Lucide.shieldQuestion, c.mutedForeground, size = 14.dp, stroke = 1.9f)
                        else if (isMuted) Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                            Icon(Lucide.bellOff, c.mutedForeground, size = 13.dp, stroke = 2f)
                            muteLeftShort(chat.mutedUntil, now)?.let { Txt(it, P.type.caption.copy(fontSize = 11.sp), color = c.mutedForeground, weight = FontWeight.Medium) }
                        }
                    }
                    val lastAt = maxOf(chat.lastAt, call?.at ?: 0)
                    if (lastAt > 0) {
                        Spacer(Modifier.width(8.dp))
                        val fresh = chat.unread > 0 && !isMuted
                        Txt(Fmt.listTime(lastAt), P.type.caption.copy(fontSize = 12.sp, lineHeight = 16.5.sp), color = if (fresh) c.freshInk else c.mutedForeground, weight = if (fresh) FontWeight.SemiBold else FontWeight.Normal, modifier = Modifier.alignByBaseline())
                    }
                }
                Spacer(Modifier.height(2.dp))
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    // chat-list.tsx: "typing" and the last message slide over each other (up 6, fading), the old one leaving upward.
                    val lineKey = if (safety) "safety" else activityLine(typers, chat.kind == "direct", list = true)?.first ?: "preview"
                    androidx.compose.animation.AnimatedContent(
                        lineKey, Modifier.weight(1f),
                        transitionSpec = {
                            (fadeIn(androidx.compose.animation.core.tween(100)) + androidx.compose.animation.slideInVertically(androidx.compose.animation.core.tween(100)) { (6 * density.density).toInt() }) togetherWith
                                (fadeOut(androidx.compose.animation.core.tween(100)) + androidx.compose.animation.slideOutVertically(androidx.compose.animation.core.tween(100)) { -(6 * density.density).toInt() })
                        },
                        contentAlignment = Alignment.CenterStart, label = "rowLine",
                    ) { _ -> RowLine(chat, meId, meName, now, typers, call, safety, selfChat) }
                    if (chat.pinned) Icon(Lucide.pin, c.mutedForeground, size = 14.dp, stroke = 1.8f, filled = true, modifier = Modifier.graphicsLayer { rotationZ = 45f })
                    if (chat.mentioned && !safety) Box(Modifier.size(21.dp).clip(CircleShape).background(if (isMuted) c.mutedForeground else c.badge), contentAlignment = Alignment.Center) {
                        Txt("@", P.type.caption.copy(fontSize = 12.sp), color = if (isMuted) c.background else c.badgeText, weight = FontWeight.Bold)
                    }
                    PopBadge(chat.unread, isMuted)
                }
            }
        }
    }
}

private fun Color.compositeOverBg(bg: Color) = this.compositeOver(bg)

// True when the finger lifts, moves past the touch slop (the list is being scrolled, or the row swiped) or the touch is taken by
// something else before [ms]; false when it is still held there. The row sees a move before the list does, so the move itself
// is what tells a scroll from a hold.
private suspend fun androidx.compose.ui.input.pointer.AwaitPointerEventScope.withTimeoutOrNullUp(ms: Long, from: Offset = Offset.Unspecified, downAt: Long = -1L): Boolean =
    withTimeoutOrNull(ms) {
        val slop = viewConfiguration.touchSlop
        while (true) {
            val e = awaitPointerEvent(androidx.compose.ui.input.pointer.PointerEventPass.Final)
            // The press itself, met again on its last pass (the row's tap has taken it by then): not a sign of anything.
            if (downAt >= 0 && e.changes.all { it.uptimeMillis <= downAt }) continue
            if (e.changes.all { !it.pressed }) return@withTimeoutOrNull true
            if (e.changes.any { it.isConsumed }) return@withTimeoutOrNull true
            if (from != Offset.Unspecified && e.changes.any { (it.position - from).getDistance() > slop }) return@withTimeoutOrNull true
        }
        @Suppress("UNREACHABLE_CODE") true
    } ?: false

private suspend fun androidx.compose.ui.input.pointer.AwaitPointerEventScope.consumeUntilUp() {
    while (true) {
        val e = awaitPointerEvent()
        e.changes.forEach { it.consume() }
        if (e.changes.all { !it.pressed }) break
    }
}

/** The second line: a safety card's "added by", who is typing, or the last message with its ticks, sender and icon. */
@Composable
private fun RowLine(chat: ChatRow, meId: String, meName: String, now: Long, typers: List<Pair<String, String>>, call: uniffi.parley_core.CallRow?, safety: Boolean, selfChat: Boolean) {
    val c = P.colors
    val style = P.type.subhead.copy(fontSize = 14.sp, lineHeight = 19.25.sp)
    if (safety) {
        val by = metaOf(chat.rawJson).optJSONObject("screen")?.optString("by").orEmpty()
        val first = (ParleyApp.instance.repo.person(by)?.name ?: t("common.unknown")).substringBefore(' ')
        return Txt(t("chats.requests.addedBy", "name" to first), style, color = c.mutedForeground, maxLines = 1)
    }
    val activity = activityLine(typers, chat.kind == "direct", list = true)
    if (activity != null) {
        return Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            ActivityMark(activity.first)
            Txt(activity.second, style, color = c.freshInk, weight = FontWeight.Medium, maxLines = 1)
        }
    }
    val p = chat.preview
    val callLast = call != null && (p == null || call.at > p.at)
    if (p == null && !callLast) {
        return Txt(if (selfChat) t("chats.messageYourselfHint") else t("chats.palette.noMessages"), style, color = c.mutedForeground.copy(alpha = 0.75f), maxLines = 1)
    }
    val line: PreviewLine
    val fromMe: Boolean
    val ticks: String
    val sender: String?
    if (callLast) {
        line = callPreview(metaOf(call!!.rawJson))
        fromMe = call.direction == "out"
        ticks = ""
        sender = null
    } else {
        val meta = metaOf(p!!.metaJson)
        line = if (p.waiting) PreviewLine(text = t("thread.waiting")) else previewOf(p.kind, p.text, meta, p.deleted, p.mine, p.senderName.substringBefore(' '), meId, meName, { id -> ParleyApp.instance.repo.person(id)?.name.orEmpty() }, now)
        fromMe = p.mine
        ticks = if (p.kind == "system" || (chat.kind == "direct" && chat.memberIds.all { it == meId })) "" else p.ticks
        sender = if (!p.mine && chat.kind != "direct" && p.kind != "system") p.senderName.substringBefore(' ').ifEmpty { null } else null
    }
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
        if (ticks == "failed") Icon(Lucide.circleAlert, c.danger, size = 14.dp, stroke = 2f)
        else if (fromMe && ticks.isNotEmpty()) Ticks(ticks, c.mutedForeground)
        val text = buildAnnotatedString {
            sender?.let { withStyle(SpanStyle(color = c.foreground.copy(alpha = 0.7f))) { append("$it: ") } }
            if (line.you != null) {
                val parts = line.text.split(line.you)
                parts.forEachIndexed { i, part ->
                    if (i > 0) withStyle(SpanStyle(fontWeight = FontWeight.SemiBold, color = c.foreground)) { append(t("chats.mentionYou")) }
                    append(part)
                }
            } else append(line.text)
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            line.icon?.let { Icon(it, if (line.missed) c.danger else c.mutedForeground, size = 14.dp, stroke = 2f, modifier = Modifier.padding(end = 4.dp)) }
            androidx.compose.foundation.text.BasicText(text, style = style.copy(color = c.mutedForeground), maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
    }
}

/** ui.tsx Ticks: a clock while sending, a tick sent, two delivered, two in the read blue; lucide's, at 14. */
@Composable
fun Ticks(ticks: String, tint: Color, size: androidx.compose.ui.unit.Dp = 14.dp, read: Color = P.colors.read) {
    when (ticks) {
        "sending" -> Icon(Lucide.clock, tint, size = size, stroke = 2f)
        "sent" -> Icon(Lucide.check, tint, size = size, stroke = 2f)
        "delivered" -> Icon(Lucide.checkCheck, tint, size = size, stroke = 2f)
        "read" -> Icon(Lucide.checkCheck, read, size = size, stroke = 2f)
        else -> {}
    }
}

/** activity.tsx TypingDots: three dots of 5 that rise in turn, 160 ms apart. */
/**
 * activity.tsx TypingDots: three dots that rise in turn (globals.css typing-dot): each lifts 3.5 and brightens from 35% to
 * full over a 1.05 s beat, 160 ms after the one before, on cubic-bezier(0.45, 0, 0.55, 1). `color` is the dots' own ink
 * (the green of someone being there, or the foreground at 55%).
 */
@Composable
fun TypingDots(color: Color) {
    val beat = androidx.compose.animation.core.rememberInfiniteTransition(label = "dots")
    val time by beat.animateFloat(0f, 1050f, androidx.compose.animation.core.infiniteRepeatable(androidx.compose.animation.core.tween(1050, easing = androidx.compose.animation.core.LinearEasing)), label = "beat")
    val ease = androidx.compose.animation.core.CubicBezierEasing(0.45f, 0f, 0.55f, 1f)
    val reduce = app.parley.android.ui.theme.LocalReduceMotion.current
    Row(Modifier.clearAndSetSemantics {}, horizontalArrangement = Arrangement.spacedBy(3.dp), verticalAlignment = Alignment.CenterVertically) {
        repeat(3) { d ->
            Box(
                Modifier.size(5.dp).graphicsLayer {
                    if (reduce) { alpha = 0.7f; return@graphicsLayer }
                    // Where this dot is in its beat (0..1), its 160 ms delay taken off; 0..0.45 rising, 0.45..1 falling.
                    val p = (((time - d * 160f) % 1050f) + 1050f) % 1050f / 1050f
                    val k = if (p < 0.45f) ease.transform(p / 0.45f) else 1f - ease.transform((p - 0.45f) / 0.55f)
                    translationY = -3.5f * k * density
                    alpha = 0.35f + 0.65f * k
                }.clip(CircleShape).background(color),
            )
        }
    }
}

/** activity.tsx ActivityMark: the rising dots for typing; a small microphone (or camera, for a video message) that breathes. */
@Composable
fun ActivityMark(kind: String) {
    val c = P.colors
    if (kind == "typing") return TypingDots(c.live)
    val breathe = androidx.compose.animation.core.rememberInfiniteTransition(label = "rec")
    val k by breathe.animateFloat(0f, 1f, androidx.compose.animation.core.infiniteRepeatable(androidx.compose.animation.core.tween(600, easing = androidx.compose.animation.core.FastOutSlowInEasing), androidx.compose.animation.core.RepeatMode.Reverse), label = "k")
    val reduce = app.parley.android.ui.theme.LocalReduceMotion.current
    Box(Modifier.graphicsLayer { if (!reduce) { alpha = 0.45f + 0.55f * k; val sc = 0.92f + 0.13f * k; scaleX = sc; scaleY = sc } }, contentAlignment = Alignment.Center) {
        if (kind == "recordingVideo") Icon(app.parley.android.ui.icons.Glyphs.video, c.fresh, size = 14.dp, stroke = 2.3f) else Icon(Lucide.mic, c.fresh, size = 13.dp, stroke = 2.4f)
    }
}

/** The count: the badge's ink, or grey when the chat is muted (and then it stays out of the Chats badge). It pops in and out. */
@Composable
private fun PopBadge(n: Int, mutedTone: Boolean) {
    val c = P.colors
    AnimatedVisibility(n > 0, enter = androidx.compose.animation.scaleIn(Motion.popSpring) + fadeIn(), exit = androidx.compose.animation.scaleOut() + fadeOut()) {
        Box(Modifier.height(21.dp).widthIn(min = 21.dp).clip(CircleShape).background(if (mutedTone) c.mutedForeground else c.badge).padding(horizontal = 6.dp), contentAlignment = Alignment.Center) {
            Txt(Fmt.number(n), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 14.sp), color = if (mutedTone) c.background else c.badgeText, weight = FontWeight.Bold)
        }
    }
}

/** A swipe action, 76 wide: its icon at 19 over its name at 11.5. Archive is metal. */
@Composable
private fun SwipeButton(fill: Color?, ink: Color, icon: LineIcon, label: String, onClick: () -> Unit) {
    val c = P.colors
    Column(
        Modifier.width(SWIPE_W.dp).fillMaxHeight()
            .then(if (fill == null) Modifier.metal(c, androidx.compose.ui.graphics.RectangleShape, lifted = false) else Modifier.background(fill))
            .clickable(interactionSource = null, indication = null, onClick = onClick),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(4.dp, Alignment.CenterVertically),
    ) {
        Icon(icon, ink, size = 19.dp, stroke = 1.9f)
        Txt(label, P.type.caption.copy(fontSize = 11.5.sp), color = ink, weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.padding(horizontal = 4.dp))
    }
}

/** status-strip.tsx StatusHalo: a 2 band 4 outside the picture, the update's ink when there's something new, grey once seen. */
@Composable
fun StatusHalo(ring: String?, pieces: List<Boolean>, content: @Composable () -> Unit) {
    val c = P.colors
    Box(contentAlignment = Alignment.Center) {
        content()
        if (ring != null) Canvas(Modifier.matchParentSize().graphicsLayer { scaleX = 1f; scaleY = 1f }) {
            val w = 2.dp.toPx()
            val r = size.minDimension / 2 + 4.dp.toPx() - w / 2
            val grey = c.foreground.copy(alpha = 0.22f)
            val live = Brush.linearGradient(listOf(c.fresh, c.freshInk))
            val tl = Offset(center.x - r, center.y - r)
            if (pieces.size > 1) {
                val around = 2 * Math.PI * r
                val each = 360f / pieces.size
                val gapDeg = ((3.4.dp.toPx() + w) / around * 360f).toFloat()
                pieces.forEachIndexed { i, seen ->
                    val start = -90f + i * each + gapDeg / 2
                    val sweep = (each - gapDeg).coerceAtLeast(0.5f)
                    if (seen) drawArc(grey, start, sweep, false, tl, Size(r * 2, r * 2), style = Stroke(w, cap = androidx.compose.ui.graphics.StrokeCap.Round))
                    else drawArc(live, start, sweep, false, tl, Size(r * 2, r * 2), style = Stroke(w, cap = androidx.compose.ui.graphics.StrokeCap.Round))
                }
            } else if (ring == "seen") drawCircle(grey, r, style = Stroke(w))
            else drawCircle(live, r, style = Stroke(w))
        }
    }
}

/** A name with the searched words picked out (search-results.tsx Highlight), in the app's own colour. */
@Composable
private fun highlighted(text: String, query: String) = app.parley.android.ui.components.searchMarked(text, query, P.colors.metalMid)

/** A message request's row (RequestRow): the picture, the name and time, a scam or copied-name tag, the line and a grey count. */
@Composable
private fun RequestRow(chat: ChatRow, meId: String, now: Long, onOpen: () -> Unit) {
    val c = P.colors
    val source = remember { MutableInteractionSource() }
    val pressed by source.collectIsPressedAsState()
    Row(
        Modifier.fillMaxWidth().background(if (pressed) c.foreground.copy(alpha = 0.1f) else Color.Transparent)
            .clickable(interactionSource = source, indication = null, onClick = onOpen).padding(horizontal = 16.dp, vertical = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(14.dp),
    ) {
        Avatar(chat.name, chat.hue, chat.photo, 52.dp)
        Column(Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Txt(chat.name, P.type.headline.copy(fontSize = 15.5.sp, letterSpacing = (-0.155).sp), maxLines = 1, modifier = Modifier.weight(1f))
                if (chat.lastAt > 0) Txt(Fmt.listTime(chat.lastAt), P.type.caption.copy(fontSize = 12.sp), color = c.mutedForeground, weight = FontWeight.Normal)
            }
            Spacer(Modifier.height(2.dp))
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                if (metaOf(chat.rawJson).optJSONObject("screen")?.optJSONObject("sender")?.optBoolean("flagged") == true) Row(
                    Modifier.clip(CircleShape).background(c.danger.copy(alpha = 0.1f)).padding(horizontal = 6.dp, vertical = 1.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                ) {
                    Icon(Lucide.shieldAlert, c.danger, size = 11.dp, stroke = 2.2f)
                    Txt(t("chats.requests.scam"), P.type.caption.copy(fontSize = 11.sp, lineHeight = 16.sp), color = c.danger, weight = FontWeight.SemiBold)
                }
                val p = chat.preview
                val line = p?.let { if (it.waiting) PreviewLine(text = t("thread.waiting")) else previewOf(it.kind, it.text, metaOf(it.metaJson), it.deleted, it.mine, it.senderName, meId, "", { "" }, now) }
                Row(Modifier.weight(1f), verticalAlignment = Alignment.CenterVertically) {
                    line?.icon?.let { Icon(it, c.mutedForeground, size = 14.dp, stroke = 2f, modifier = Modifier.padding(end = 4.dp)) }
                    Txt(line?.text.orEmpty(), P.type.subhead, color = c.mutedForeground, maxLines = 1)
                }
                if (chat.unread > 0) Box(Modifier.height(21.dp).widthIn(min = 21.dp).clip(CircleShape).background(c.mutedForeground).padding(horizontal = 6.dp), contentAlignment = Alignment.Center) {
                    Txt(Fmt.number(chat.unread), P.type.caption.copy(fontSize = 11.5.sp), color = c.background, weight = FontWeight.Bold)
                }
            }
        }
    }
}

/**
 * chat-peek.tsx ChatPeek: what a held chat shows over the blurred list, above its menu: who it is and its last four messages as
 * small bubbles. Looking here opens nothing, so nothing is marked read. A locked chat shows no messages.
 */
@Composable
private fun ChatPeek(chat: ChatRow, meId: String) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val messages by produceState(emptyList<uniffi.parley_core.MessageRow>(), chat.id) {
        value = if (chat.locked) emptyList() else withContext(Dispatchers.Default) { repo.engine.messages(chat.id, null, 40) }.filter { it.kind != "system" && it.kind != "pin" && !it.deleted }.takeLast(4)
    }
    val conf = androidx.compose.ui.platform.LocalConfiguration.current
    // A card of its own, lifted clear of the frosted list behind it: a deep soft shadow under it and a hairline round it, so
    // the preview never melts into the screen it floats over.
    val peekShape = RoundedCornerShape(22.dp)
    Column(
        Modifier.width(minOf(340, (conf.screenWidthDp * 0.88f).toInt()).dp)
            .softShadow(peekShape, androidx.compose.ui.graphics.shadow.Shadow(radius = 44.dp, spread = (-14).dp, color = Color(0x730F0C1E), offset = androidx.compose.ui.unit.DpOffset(0.dp, 22.dp)))
            .clip(peekShape).background(c.background).border(1.dp, c.foreground.copy(alpha = if (c.dark) 0.14f else 0.09f), peekShape),
    ) {
        Row(Modifier.padding(start = 16.dp, end = 16.dp, top = 16.dp, bottom = 12.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            Avatar(chat.name, chat.hue, chat.photo, 44.dp)
            Column(Modifier.weight(1f)) {
                Txt(chat.name, P.type.headline.copy(fontSize = 16.sp, lineHeight = 20.sp, letterSpacing = (-0.16).sp), maxLines = 1)
                if (chat.lastAt > 0) Txt(Fmt.listTime(chat.lastAt), P.type.caption.copy(fontSize = 12.5.sp), color = c.mutedForeground, weight = FontWeight.Normal, modifier = Modifier.padding(top = 2.dp))
            }
        }
        if (messages.isNotEmpty()) {
            Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.08f)))
            Column(Modifier.padding(start = 12.dp, end = 12.dp, top = 12.dp, bottom = 14.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                messages.forEach { m ->
                    val mine = m.senderId == meId
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = if (mine) Arrangement.End else Arrangement.Start) {
                        val shape = if (mine) RoundedCornerShape(16.dp, 16.dp, 6.dp, 16.dp) else RoundedCornerShape(16.dp, 16.dp, 16.dp, 6.dp)
                        Column(
                            Modifier.widthIn(max = 260.dp).clip(shape).background(if (mine) c.bubbleOut else c.bubbleIn)
                                .then(if (mine) Modifier else Modifier.border(1.dp, Color(0x0D1F1D1A), shape))
                                .padding(horizontal = 12.dp, vertical = 6.dp),
                        ) {
                            if (chat.kind != "direct" && !mine) Txt(m.senderName.substringBefore(' '), P.type.caption.copy(fontSize = 11.5.sp), color = (if (mine) c.bubbleOutText else c.foreground).copy(alpha = 0.7f), weight = FontWeight.SemiBold)
                            val meta = metaOf(m.metaJson)
                            val text = when {
                                m.waiting -> t("thread.waiting")
                                m.kind == "text" -> plainMarks(m.body)
                                else -> previewOf(m.kind, m.body, meta, m.deleted, mine, m.senderName, meId, "", { "" }, System.currentTimeMillis()).text
                            }
                            Txt(text, P.type.subhead.copy(fontSize = 14.sp, lineHeight = 19.25.sp), color = if (mine) c.bubbleOutText else c.foreground, maxLines = 3)
                        }
                    }
                }
            }
        }
    }
}

/** The picked chats' actions in the header (chat-select.tsx SelectHeaderActions): Pin, Delete, Mute, Archive, and More. */
@Composable
private fun SelectActions(
    picked: List<ChatRow>, meId: String, allPicked: Boolean, onExit: () -> Unit, onPin: (List<ChatRow>) -> Unit, onDelete: (List<ChatRow>) -> Unit,
    onSelectAll: () -> Unit, onFolder: (ChatRow) -> Unit, onShortcut: (ChatRow) -> Unit, shortcutOn: (ChatRow) -> Boolean, nav: Navigator,
) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    val none = picked.isEmpty()
    val unread = picked.filter { it.unread > 0 }
    val toArchive = picked.filter { !it.locked && !it.archived }
    val pinnable = picked.filter { !it.locked && !it.exited }
    val allPinned = pinnable.isNotEmpty() && pinnable.all { it.pinned }
    val favouritable = picked.filter { it.screen.isEmpty() && !it.exited && !(it.kind == "direct" && it.otherId == meId) }
    val allFavourite = favouritable.isNotEmpty() && favouritable.all { it.favorite }
    val now = System.currentTimeMillis()
    val toMute = picked.filter { !muted(it, now) }
    val allMuted = picked.isNotEmpty() && toMute.isEmpty()
    val toLock = picked.filter { !it.locked && !it.exited }
    val one = picked.singleOrNull()
    val partner = one?.takeIf { it.kind == "direct" }?.otherId?.takeIf { it != meId }
    fun act(op: JSONObject) = scope.launch { try { repo.engine.act(op.toString()) } catch (e: Exception) { } }
    val archive = {
        toArchive.forEach { act(JSONObject().put("type", "chat").put("chatId", it.id).put("patch", JSONObject().put("archived", true))) }
        if (toArchive.isNotEmpty()) Toasts.show(t("chats.select.archived", "count" to toArchive.size))
        onExit()
    }
    val mute = {
        if (!allMuted) {
            toMute.forEach { act(JSONObject().put("type", "chat").put("chatId", it.id).put("patch", JSONObject().put("mutedUntil", "always"))) }
            Toasts.show(t("chats.select.muted", "count" to toMute.size))
        } else {
            picked.forEach { act(JSONObject().put("type", "chat").put("chatId", it.id).put("patch", JSONObject().put("mutedUntil", 0))) }
            Toasts.show(t("chats.select.unmuted", "count" to picked.size))
        }
        onExit()
    }
    // Locking needs the PIN set once (Lock chat's own screen sets it); after that the picked chats lock straight away.
    val lock: () -> Unit = {
        scope.launch {
            val hasPin = repo.action("chatLockStatus", "[]")?.optBoolean("hasPin") == true
            if (!hasPin) { onExit(); nav.push(Route.LockChat(toLock.first().id, true)); return@launch }
            var done = 0
            for (chat in toLock) if (repo.action("lockChat", JSONArray().put(chat.id).toString())?.optBoolean("ok") == true) done++
            if (done > 0) { runCatching { repo.refresh() }; Toasts.show(t("info.lock.done")) }
            onExit()
        }
    }
    var moreBox by remember { mutableStateOf(Rect.Zero) }
    val menu = {
        val items = buildList {
            if (one != null) add(MenuItem("shortcut", if (shortcutOn(one)) t("chats.shortcut.remove") else t("chats.shortcut.add"), Lucide.squarePlus) { onShortcut(one) })
            if (partner != null) add(MenuItem("contact", t("info.contactInfo"), Lucide.userRound) { onExit(); nav.push(Route.Person(partner)) })
            if (unread.isNotEmpty()) add(MenuItem("read", t("chats.row.markRead"), Lucide.eye) { unread.forEach { repo.read(it.id) }; onExit() })
            else add(MenuItem("unread", t("chats.row.markUnread"), Lucide.eyeOff) { picked.forEach { act(JSONObject().put("type", "chat").put("chatId", it.id).put("patch", JSONObject().put("unread", 1))) }; onExit() })
            if (!allPicked) add(MenuItem("all", t("settings.manage.selectAll"), Lucide.listChecks) { onSelectAll() })
            if (toLock.isNotEmpty()) add(MenuItem("lock", t("info.lock.lockAction"), Lucide.lock) { lock() })
            if (favouritable.isNotEmpty()) add(MenuItem("favourite", if (allFavourite) t("chats.favorites.remove") else t("chats.favorites.add"), if (allFavourite) Lucide.heartOff else Lucide.heart) {
                val on = !allFavourite
                val change = favouritable.filter { it.favorite != on }
                scope.launch { change.forEach { try { repo.engine.setFavorite(it.id, on) } catch (e: Exception) { } } }
                if (change.isNotEmpty()) Toasts.show(t(if (on) "chats.select.favourited" else "chats.select.unfavourited", "count" to change.size))
                onExit()
            })
            if (one != null && !one.locked && !one.exited) add(MenuItem("folder", t("chats.folders.addTo"), Lucide.folderInput) { onFolder(one) })
            if (partner != null && one != null) add(MenuItem("block", t("info.block.action"), Lucide.ban, danger = true, divider = true) {
                app.parley.android.ui.components.Confirm.show(t("info.block.title", "name" to one.name), t("info.block.body"), t("info.block.action"), danger = true) {
                    repo.scope.launch { runCatching { repo.engine.block(partner, true) } }
                    onExit()
                }
            })
        }
        Menus.show(MenuSpec(items, anchor = moreBox))
    }
    val keys = listOf(
        Triple(if (allPinned) t("chats.swipe.unpin") else t("chats.swipe.pin"), if (allPinned) Lucide.pinOff else Lucide.pin, (none || pinnable.isEmpty()) to { onPin(pinnable) }),
        Triple(t("chats.select.delete"), Lucide.trash2, none to { onDelete(picked) }),
        Triple(if (allMuted) t("chats.select.unmute") else t("chats.select.mute"), if (allMuted) Lucide.bell else Lucide.bellOff, none to mute),
        Triple(t("chats.select.archive"), Lucide.archive, (none || toArchive.isEmpty()) to archive),
        Triple(t("common.more"), Lucide.ellipsisVertical, none to menu),
    )
    keys.forEachIndexed { i, (label, icon, state) ->
        val (disabled, run) = state
        Box(
            Modifier.size(38.dp).graphicsLayer { alpha = if (disabled) 0.4f else 1f }
                .then(if (i == keys.lastIndex) Modifier.onGloballyPositioned { moreBox = it.boundsInWindow() } else Modifier)
                .semantics { contentDescription = label; role = Role.Button }
                .clickable(enabled = !disabled, interactionSource = null, indication = null) { run() },
            contentAlignment = Alignment.Center,
        ) { Icon(icon, c.foreground, size = 21.dp, stroke = 1.8f) }
    }
}

/** The mute choices (chat-sheets.tsx MuteSheet): Off, 8 hours, 1 week, Always, one tick on where the chat is now. */
fun askMute(chat: ChatRow) {
    val repo = ParleyApp.instance.repo
    Sheets.show(t("info.mute.title")) { close ->
        val now = System.currentTimeMillis()
        val current = when { chat.mutedUntil == -1L -> "always"; chat.mutedUntil <= now -> "off"; chat.mutedUntil - now <= 8 * 3_600_000L + 60_000 -> "8h"; else -> "1w" }
        var picked by remember { mutableStateOf(current) }
        val scope = rememberCoroutineScope()
        app.parley.android.ui.components.RadioCard(
            listOf(
                Triple("off", t("info.mute.summaryOff"), null),
                Triple("8h", muteLength(8, android.icu.util.MeasureUnit.HOUR), null),
                Triple("1w", muteLength(1, android.icu.util.MeasureUnit.WEEK), null),
                Triple("always", t("info.mute.always"), null),
            ),
            picked,
        ) { key ->
            if (key == current) return@RadioCard close()
            picked = key
            scope.launch {
                val until: Any = when (key) { "off" -> 0; "8h" -> System.currentTimeMillis() + 8 * 3_600_000L; "1w" -> System.currentTimeMillis() + 7 * 86_400_000L; else -> "always" }
                try { repo.engine.act(JSONObject().put("type", "chat").put("chatId", chat.id).put("patch", JSONObject().put("mutedUntil", until)).toString()) } catch (e: Exception) { }
                Toasts.show(when (key) { "off" -> t("info.mute.unmuted"); "always" -> t("info.mute.muted"); else -> t("info.mute.mutedFor", "length" to t(if (key == "8h") "info.mute.choice.8h" else "info.mute.choice.1w")) })
                delay(260)
                close()
            }
        }
    }
}

/** Deleting the picked chats, asked first (chats.select.delete*). */
private fun askDeleteMany(chats: List<ChatRow>, done: () -> Unit) {
    val repo = ParleyApp.instance.repo
    app.parley.android.ui.components.Confirm.show(t("chats.select.deleteTitle"), t("chats.select.deleteBody"), t("chats.select.deleteAction"), danger = true) {
        repo.scope.launch {
            for (chat in chats) {
                try {
                    if (chat.kind != "direct" && !chat.exited) repo.engine.groupChange(chat.id, "exit", "", false)
                    repo.engine.chatOp(chat.id, "remove")
                } catch (e: Exception) { }
            }
            Toasts.show(t("chats.select.deleted", "count" to chats.size))
        }
        done()
    }
}

/** A new list, or one of the person's lists to rename, pick chats for, or delete (folders.tsx FolderSheet). */
private fun editFolder(folder: Folder?, all: List<Folder>, scope: kotlinx.coroutines.CoroutineScope) {
    FolderEditor.open(folder?.id, folder?.name.orEmpty(), folder?.chatIds.orEmpty(), folder?.rules)
}

/** pin-limit-sheet.tsx: the limit, and putting the chat in a folder instead (folders show as filters at the top of Chats). */
private fun pinLimitSheet(chat: ChatRow, limit: Int, all: List<Folder>, scope: kotlinx.coroutines.CoroutineScope) {
    Sheets.show(t("chats.pins.limitTitle", "count" to limit)) { close ->
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 2.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            Txt(t("chats.pins.limitBody"), P.type.body.copy(fontSize = 14.5.sp, lineHeight = 22.sp), color = P.colors.mutedForeground)
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                app.parley.android.ui.components.Button(t("chats.pins.addToFolder"), Modifier.fillMaxWidth()) { close(); addToFolder(chat, all, scope) }
                app.parley.android.ui.components.Button(t("common.done"), Modifier.fillMaxWidth(), app.parley.android.ui.components.ButtonKind.Ghost) { close() }
            }
        }
    }
}

/** Which of the person's lists a chat is in (folders.tsx AddToFolderSheet). */
private fun addToFolder(chat: ChatRow, all: List<Folder>, scope: kotlinx.coroutines.CoroutineScope) {
    FolderEditor.addTo(chat.id)
}

/** Archived is a view of Chats, as on the website: opened from elsewhere, it shows there. */
@Composable
fun ArchivedScreen(nav: Navigator) {
    LaunchedEffect(Unit) {
        ChatsView.view = "archived"
        nav.pop()
    }
}

/** A chat's row outside the main list (Locked chats, Requests): the same row, without swipe actions. */
@Composable
internal fun ChatRowItem(chat: ChatRow, typing: Map<String, String>, onHold: () -> Unit, onOpen: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val me by repo.me.collectAsStateWithLifecycle()
    val typers = typing.mapNotNull { (id, kind) -> repo.person(id)?.name?.substringBefore(' ')?.let { it to kind } }
    ChatRowView(chat, me?.id.orEmpty(), me?.name.orEmpty(), System.currentTimeMillis(), typers, null, null, emptyList(), "", false, {}, null, RowActions({}, {}, {}, {}, {}), { onHold() }, onOpen, swipes = false)
}

/** A message's kind in a word or its words (lib/preview.ts messagePreview), for a quoted reply, a pinned card, Starred. */
fun previewText(kind: String, text: String, metaJson: String = "{}"): String =
    previewOf(kind, text, metaOf(metaJson), false, false, "", "", "", { "" }, System.currentTimeMillis()).text

/** The message's state, as Ticks draws it. */
@Composable
fun TickMark(ticks: String, tint: Color, size: androidx.compose.ui.unit.Dp = 14.dp, read: Color = P.colors.read) {
    if (ticks == "failed") Icon(Lucide.circleAlert, P.colors.danger, size = size, stroke = 2f) else Ticks(ticks, tint, size, read)
}


/** alerts-notice.tsx: a pill saying message alerts are off, Allow where the phone can still ask, and X to hide it for good. */
@Composable
private fun AlertsNotice() {
    val c = P.colors
    val context = androidx.compose.ui.platform.LocalContext.current
    val prefs = remember { context.getSharedPreferences("alerts-notice", android.content.Context.MODE_PRIVATE) }
    var hidden by remember { mutableStateOf(prefs.getBoolean("hidden", false)) }
    val lifecycle = androidx.lifecycle.compose.LocalLifecycleOwner.current.lifecycle
    val resumed by lifecycle.currentStateFlow.collectAsStateWithLifecycle()
    var tick by remember { mutableStateOf(0) }
    val on = remember(resumed, tick) { androidx.core.app.NotificationManagerCompat.from(context).areNotificationsEnabled() }
    // The line waits a moment after the list first shows, so it never lands under a finger already on its way.
    var engaged by remember { mutableStateOf(false) }
    androidx.compose.runtime.LaunchedEffect(Unit) { kotlinx.coroutines.delay(1400); engaged = true }
    val ask = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.RequestPermission()) { tick++ }
    // Asked once by the phone; after a no, only the phone's own settings can turn them on.
    val canAsk = android.os.Build.VERSION.SDK_INT >= 33 && !prefs.getBoolean("asked", false)
    AnimatedVisibility(engaged && !on && !hidden, enter = fadeIn() + slideInVertically { it / 2 }, exit = fadeOut()) {
        Row(
            Modifier.widthIn(max = 420.dp).clip(RoundedCornerShape(20.dp)).background(c.surface).semantics { this[androidx.compose.ui.semantics.SemanticsProperties.LiveRegion] = androidx.compose.ui.semantics.LiveRegionMode.Polite }
                .padding(start = 16.dp, end = 6.dp, top = 6.dp, bottom = 6.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Txt(t("settings.notify.pushOff"), P.type.footnote.copy(fontSize = 13.5.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
            if (canAsk) app.parley.android.ui.components.Button(t("settings.notify.allow"), kind = app.parley.android.ui.components.ButtonKind.Glass, small = true) {
                prefs.edit().putBoolean("asked", true).apply()
                ask.launch(android.Manifest.permission.POST_NOTIFICATIONS)
            } else app.parley.android.ui.components.Button(t("settings.notify.allow"), kind = app.parley.android.ui.components.ButtonKind.Glass, small = true) {
                runCatching { context.startActivity(android.content.Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, context.packageName).addFlags(android.content.Intent.FLAG_ACTIVITY_NEW_TASK)) }
            }
            Box(Modifier.size(32.dp).clip(CircleShape).semantics { contentDescription = t("chats.alerts.dismiss") }.clickable { prefs.edit().putBoolean("hidden", true).apply(); hidden = true }, contentAlignment = Alignment.Center) {
                Icon(Lucide.x, c.mutedForeground, size = 15.dp)
            }
        }
    }
}


/** label-sheets.tsx LabelChatSheet: the business's labels, each ticked on or off for this chat; Save puts them on. */
private fun labelChatSheet(chatId: String, changed: () -> Unit) {
    Sheets.show(t("chats.labels.sheetTitle")) { close ->
        val repo = ParleyApp.instance.repo
        val c = P.colors
        val scope = rememberCoroutineScope()
        val labels by produceState<List<JSONObject>?>(null) {
            value = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { org.json.JSONArray(repo.engine.ownList("labels")) }.getOrNull()?.let { a -> (0 until a.length()).mapNotNull { a.optJSONObject(it) } } ?: emptyList() }
        }
        val has = { l: JSONObject -> l.optJSONArray("chatIds")?.let { ids -> (0 until ids.length()).any { ids.optString(it) == chatId } } == true }
        var picked by remember(labels) { mutableStateOf(labels.orEmpty().filter(has).map { it.optString("id") }.toSet()) }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            val list = labels ?: return@Column
            if (list.isEmpty()) Txt(t("chats.labels.none"), P.type.body.copy(fontSize = 14.sp, lineHeight = 22.sp), color = c.mutedForeground, modifier = Modifier.padding(horizontal = 4.dp))
            else Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                list.forEach { l ->
                    val id = l.optString("id")
                    val on = id in picked
                    val full = !on && (l.optJSONArray("chatIds")?.length() ?: 0) >= 2000
                    Row(
                        Modifier.fillMaxWidth().heightIn(min = 44.dp).glass(c, RoundedCornerShape(18.dp)).graphicsLayer { alpha = if (full) 0.45f else 1f }
                            .semantics { this[androidx.compose.ui.semantics.SemanticsProperties.StateDescription] = if (on) "On" else t("info.mute.summaryOff") }.clickable(enabled = !full) { picked = if (on) picked - id else picked + id }.padding(horizontal = 16.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                    ) {
                        Box(Modifier.size(12.dp).clip(CircleShape).background(app.parley.android.ui.settings.labelColor(l.optInt("color"))))
                        Txt(l.optString("name"), P.type.body.copy(fontSize = 15.sp), weight = FontWeight.Medium, maxLines = 1, modifier = Modifier.weight(1f))
                        app.parley.android.ui.components.PickMark(on)
                    }
                }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                app.parley.android.ui.components.Button(t("chats.labels.new"), Modifier.weight(1f), app.parley.android.ui.components.ButtonKind.Glass, icon = Lucide.plus) {
                    close(); app.parley.android.ui.settings.labelsSheet(changed)
                }
                if (list.isNotEmpty()) app.parley.android.ui.components.Button(t("common.save"), Modifier.weight(1f)) {
                    val next = list.map { l ->
                        val id = l.optString("id")
                        val ids = (0 until (l.optJSONArray("chatIds")?.length() ?: 0)).map { l.optJSONArray("chatIds")!!.optString(it) }
                        val want = id in picked
                        if (has(l) == want) l else JSONObject(l.toString()).put("chatIds", org.json.JSONArray(if (want) ids + chatId else ids - chatId))
                    }
                    scope.launch {
                        runCatching { repo.engine.setOwnList("labels", org.json.JSONArray(next).toString()) }
                        Toasts.show(t("chats.labels.saved"))
                        changed()
                        close()
                    }
                }
            }
        }
    }
}

/** Whether the Chats list has dropped in once this session (it doesn't again, coming back to it). */
internal object ChatsDrop { var played = false }

/** lib/mute.ts muteChoiceLabel: "8 hours", "1 week", in the language's own words (Intl's long unit, here ICU's). */
private fun muteLength(n: Int, unit: android.icu.util.MeasureUnit): String {
    val locale = android.icu.util.ULocale.forLanguageTag(app.parley.android.data.languageInfo(app.parley.android.data.Words.language).locale)
    return android.icu.text.MeasureFormat.getInstance(locale, android.icu.text.MeasureFormat.FormatWidth.WIDE).format(android.icu.util.Measure(n, unit))
}


/** The sign-ins looked at or closed on this phone, kept across restarts, so each notice shows once. */
object SignInNotices {
    private const val KEY = "seen-sign-ins"
    private val prefs get() = app.parley.android.ParleyApp.instance.getSharedPreferences("parley", android.content.Context.MODE_PRIVATE)
    val seenIds = kotlinx.coroutines.flow.MutableStateFlow(prefs.getStringSet(KEY, emptySet()).orEmpty())
    fun seen(id: String) {
        val next = (seenIds.value + id).toList().takeLast(30).toSet()
        seenIds.value = next
        prefs.edit().putStringSet(KEY, next).apply()
    }
}

/** chat-list.tsx NewSignInCard: a new device on the account, when, and a way to check the devices; closed, it doesn't come back. */
@Composable
private fun NewSignInCard(s: JSONObject, modifier: Modifier, onReview: () -> Unit, onClose: () -> Unit) {
    val c = P.colors
    Row(
        modifier.padding(start = 16.dp, end = 16.dp, bottom = 12.dp).fillMaxWidth().clip(RoundedCornerShape(20.dp)).background(c.card)
            .border(1.dp, c.foreground.copy(alpha = 0.08f), RoundedCornerShape(20.dp)).padding(start = 14.dp, end = 6.dp, top = 12.dp, bottom = 12.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.size(38.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)), contentAlignment = Alignment.Center) {
            Icon(Lucide.shieldAlert, c.foreground, size = 19.dp, stroke = 1.9f)
        }
        Column(Modifier.weight(1f).padding(start = 12.dp)) {
            Txt(t("chats.signIn.title", "device" to s.optString("device")), P.type.subhead.copy(fontSize = 14.5.sp, lineHeight = 19.sp), weight = FontWeight.SemiBold, maxLines = 2)
            Txt(t("chats.signIn.body", "time" to app.parley.android.data.Fmt.listTime(s.optLong("at"))), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = c.mutedForeground, modifier = Modifier.padding(top = 2.dp))
            Txt(t("chats.signIn.review"), P.type.subhead.copy(fontSize = 14.sp), weight = FontWeight.SemiBold, modifier = Modifier.padding(top = 6.dp).clip(CircleShape).press(scaleTo = 0.96f, onClick = onReview).padding(vertical = 2.dp))
        }
        Box(Modifier.size(36.dp).clip(CircleShape).semantics { contentDescription = t("common.close") }.press(scaleTo = 0.9f, onClick = onClose), contentAlignment = Alignment.Center) {
            Icon(Lucide.x, c.mutedForeground, size = 18.dp, stroke = 2f)
        }
    }
}

/** chat-list.tsx ChatFaces: one row of picture mode, up to three chats as 92 faces with the first name under each, and the
 *  count of what is waiting on the face's corner. A tap opens the chat; a long press opens its menu. */
@Composable
private fun ChatFacesRow(row: List<ChatRow>, meId: String, meName: String, onOpen: (ChatRow) -> Unit, onHold: (ChatRow, Rect) -> Unit) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        for (chat in row) {
            val self = chat.kind == "direct" && chat.memberIds.all { it == meId }
            val name = if (self) t("common.you") else chat.name
            val first = if (chat.kind == "direct") name.substringBefore(' ') else name
            var box by remember { mutableStateOf<Rect?>(null) }
            val haptic = androidx.compose.ui.platform.LocalHapticFeedback.current
            Column(
                Modifier
                    .weight(1f)
                    .onGloballyPositioned { box = it.boundsInWindow() }
                    .clip(RoundedCornerShape(22.dp))
                    .pointerInput(chat.id) {
                        detectTapGestures(
                            onTap = { onOpen(chat) },
                            onLongPress = {
                                haptic.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.LongPress)
                                box?.let { b -> onHold(chat, b) }
                            },
                        )
                    }
                    .semantics { contentDescription = chat.name }
                    .padding(top = 6.dp, bottom = 8.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Box {
                    Avatar(if (self) meName else chat.name, chat.hue, chat.photo, 92.dp, online = chat.online && !self && !chat.blocked, mode = if (self || chat.blocked) "" else chat.mode)
                    if (chat.unread > 0) Box(
                        Modifier.align(Alignment.TopEnd).offset(x = 4.dp, y = (-4).dp)
                            .border(3.dp, c.background, CircleShape).padding(3.dp)
                            .heightIn(min = 30.dp).widthIn(min = 30.dp)
                            .clip(CircleShape).background(c.badge).padding(horizontal = 8.dp),
                        contentAlignment = Alignment.Center,
                    ) {
                        Txt(if (chat.unread > 99) "99+" else Fmt.number(chat.unread), P.type.body.copy(fontSize = 15.sp, lineHeight = 18.sp), color = c.badgeText, weight = FontWeight.Bold)
                    }
                }
                Txt(first, P.type.body.copy(fontSize = 16.sp, lineHeight = 20.sp, letterSpacing = (-0.16).sp), weight = if (chat.unread > 0) FontWeight.Bold else FontWeight.SemiBold, maxLines = 2, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.fillMaxWidth())
            }
        }
        repeat(3 - row.size) { Spacer(Modifier.weight(1f)) }
    }
}
