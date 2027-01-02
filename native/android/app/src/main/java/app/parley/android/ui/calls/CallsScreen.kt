package app.parley.android.ui.calls

import app.parley.android.ui.components.arrive
import app.parley.android.ui.components.moves
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.ui.semantics.selected
import androidx.compose.foundation.combinedClickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.t
import app.parley.android.ui.TabBarClearance
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.Confirm
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.PersonPicker
import app.parley.android.ui.components.Segmented
import app.parley.android.ui.components.Sheets
import app.parley.android.ui.components.TitledList
import app.parley.android.ui.components.stepsAside
import app.parley.android.ui.components.Toasts
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.boundsInto
import app.parley.android.ui.components.metal
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.press
import app.parley.android.ui.components.glassSource
import app.parley.android.ui.icons.Glyphs
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONArray
import org.json.JSONObject
import uniffi.parley_core.CallRow

/** One entry of the log: calls in a row with the same person (or group), the same way and outcome, on the same day. */
private class Entry(val call: CallRow, val ids: MutableList<String>, val link: JSONObject?, val voiceChat: Boolean)

private fun metaOf(c: CallRow): JSONObject = runCatching { JSONObject(c.rawJson) }.getOrDefault(JSONObject())

/** Calls as the website draws it (calls.tsx): search, All and Missed, the shortcuts, a new call link, booked calls, then Recent. */
@Composable
fun CallsScreen(nav: Navigator) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val chats by repo.chats.collectAsStateWithLifecycle()
    val calls = app.parley.android.ui.rememberRead(app.parley.android.ui.changedTick()) { repo.engine.calls() }
    var tab by rememberSaveable { mutableStateOf("all") }
    var needle by rememberSaveable { mutableStateOf("") }
    var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(Unit) { while (true) { app.parley.android.data.rest(30_000); now = System.currentTimeMillis() } }
    val looking = needle.isNotBlank()
    val favorites = remember(app.parley.android.ui.changedTick(), chats) {
        val arr = runCatching { JSONArray(repo.engine.single("favorites")) }.getOrNull()
        (0 until (arr?.length() ?: 0)).mapNotNull { arr!!.optString(it).takeIf { s -> s.isNotEmpty() } }.mapNotNull { repo.person(it) }
    }
    // Missed: calls that came in and weren't answered; a voice chat shows only for those who joined it, and is never missed.
    val rows = remember(calls, tab) {
        val out = ArrayList<Entry>()
        val day = { at: Long -> java.text.SimpleDateFormat("yyyyMMdd", java.util.Locale.ROOT).format(java.util.Date(at)) }
        for (call in calls) {
            val meta = metaOf(call)
            val link = meta.optJSONObject("link")
            val voiceChat = meta.optBoolean("voiceChat")
            val keep = if (voiceChat) tab == "all" && call.result == "answered" else tab == "all" || (link == null && call.direction == "in" && call.result == "missed")
            if (!keep) continue
            val key = { x: CallRow, l: JSONObject? -> "${l?.let { "link:" + it.optString("id") } ?: x.chatId.ifEmpty { x.userId }}|${x.direction}|${if (x.result == "answered") "a" else "m"}|${x.media}" }
            val last = out.lastOrNull()
            if (last != null && link == null && key(last.call, last.link) == key(call, null) && day(last.call.at) == day(call.at)) last.ids += call.id
            else out += Entry(call, mutableListOf(call.id), link, voiceChat)
        }
        out
    }
    val nameOf = { e: Entry -> if (e.link != null) t("calls.link.title") else e.call.name }
    val shown = if (looking) rows.filter { nameOf(it).contains(needle.trim(), true) || (repo.person(it.call.userId)?.handle?.startsWith(needle.trim().removePrefix("@"), true) == true) } else rows
    val callable = if (looking) {
        val inLog = shown.map { it.call.userId }.toSet()
        app.parley.android.ui.components.knownPeople().filter { it.id !in inLog && (it.name.contains(needle.trim(), true) || it.handle.startsWith(needle.trim().removePrefix("@"), true)) }.take(12)
    } else emptyList()

    // Choosing calls, as chats are chosen (SelectBar.kt): one clock for the circles, the title giving way and the bar at the foot.
    var picked by remember { mutableStateOf<Set<String>?>(null) }
    val choosing = picked != null
    androidx.activity.compose.BackHandler(choosing) { picked = null }
    val pick = androidx.compose.animation.core.animateFloatAsState(if (choosing) 1f else 0f, app.parley.android.ui.theme.Motion.springOf(0.32f), label = "pick")
    val pickK = remember(pick) { { pick.value.coerceIn(0f, 1f) } }
    val pickShown by remember(pick) { androidx.compose.runtime.derivedStateOf { pick.value > 0.002f } }
    LaunchedEffect(choosing) { app.parley.android.ui.TabBarAway.choosing = choosing }
    androidx.compose.runtime.DisposableEffect(Unit) { onDispose { app.parley.android.ui.TabBarAway.choosing = false } }
    LaunchedEffect(tab) { picked = null }
    // As it was while it goes away, so its count leaves as it was.
    val last = remember { arrayOf(emptySet<String>()) }
    picked?.let { last[0] = it }
    val toggle = { id: String -> picked = (picked ?: emptySet()).let { if (id in it) it - id else it + id } }
    val pickedNow = last[0]
    val remove = {
        val ids = shown.filter { it.call.id in pickedNow }.flatMap { it.ids }
        picked = null
        for (id in ids) act(JSONObject().put("type", "removeCall").put("id", id))
    }

    var moreAt by remember { mutableStateOf(Rect.Zero) }
    val startCall = { PersonPicker.show(t("calls.pick.title")) { p -> dial(p.id, false) } }
    // The chats search exactly: lifted to the top while focused or holding words, the title and its buttons folded away.
    var lifted by remember { mutableStateOf(false) }
    val fold = app.parley.android.ui.components.rememberFold(lifted || looking)
    androidx.activity.compose.BackHandler(looking || lifted) { needle = ""; lifted = false }
    val header: @Composable () -> Unit = {
        app.parley.android.ui.chats.SearchBar(
            needle, { needle = it }, t("common.search"),
            Modifier.padding(start = 16.dp, end = 16.dp, bottom = 10.dp),
            lifted = lifted || looking, label = t("common.search"), onLift = { lifted = true }, onDrop = { lifted = false },
        )
    }
    val behind = app.parley.android.ui.components.rememberGlassSource(c.background)
    Box(Modifier.fillMaxSize()) {
    Box(Modifier.fillMaxSize().glassSource(behind)) { TitledList(
        t("calls.title"),
        bottom = TabBarClearance,
        under = header,
        folded = lifted || looking,
        clock = fold,
        over = if (choosing || pickShown) ({
            app.parley.android.ui.chats.SelectTop(pickedNow.size, { picked = null }) {
                var box by remember { mutableStateOf(Rect.Zero) }
                CircleButton(Lucide.ellipsis, t("common.more"), Modifier.boundsInto { box = it }) {
                    val every = shown.map { it.call.id }.toSet()
                    Menus.show(MenuSpec(buildList {
                        if (!pickedNow.containsAll(every)) add(MenuItem("all", t("settings.manage.selectAll"), Lucide.listChecks) { picked = every })
                        if (pickedNow.isNotEmpty()) add(MenuItem("none", t("settings.manage.selectNone"), Lucide.x) { picked = emptySet() })
                    }, anchor = box))
                }
            }
        }) else null,
        overK = pickK,
        actions = {
            CircleButton(Lucide.ellipsis, t("calls.header.options"), Modifier.boundsInto { moreAt = it }) {
                val items = buildList {
                    add(MenuItem("link", t("calls.link.new"), Lucide.link2) { callLinkSheet(null) })
                    add(MenuItem("schedule", t("calls.header.schedule"), Lucide.calendarClock) { scheduleSheet(null) })
                    add(MenuItem("fav", t("calls.menu.manageFavorites"), Lucide.star, divider = true) { manageFavorites(favorites.map { it.id }) })
                    if (shown.isNotEmpty()) {
                        add(MenuItem("select", t("thread.msg.select"), Lucide.checkSquare, divider = true) { picked = emptySet() })
                        add(MenuItem("all", t("settings.manage.selectAll"), Lucide.listChecks) { picked = shown.map { it.call.id }.toSet() })
                    }
                    if (calls.isNotEmpty()) add(MenuItem("clear", t("calls.menu.clearLog"), Lucide.trash2, danger = true, divider = true) {
                        Confirm.show(t("calls.clear.title"), t("calls.clear.body"), t("calls.menu.clearLog"), danger = true) {
                            act(JSONObject().put("type", "clearCalls"))
                            Toasts.show(t("calls.logCleared"))
                        }
                    })
                }
                Menus.show(MenuSpec(items, anchor = moreAt))
            }
            CircleButton(Lucide.plus, t("calls.header.newCall")) { startCall() }
        },
    ) {
        // While searching only what's found shows: the switch, the favourites, the link and booked calls fold away with the title.
        val searching = lifted || looking
        item(key = "filter") {
            // The search bar's own room under it (pb-3), then the switch.
            Segmented(listOf("all" to t("calls.filter.all"), "missed" to t("calls.filter.missed")), tab, Modifier.stepsAside(fold).padding(start = 16.dp, end = 16.dp, top = 2.dp)) { tab = it }
        }
        run {
            // The favourites, when there are any: tap to call, hold for the rest. Calling someone new, booking a call and choosing
            // favourites live in the + and the ⋯ at the top, so they aren't repeated here.
            if (favorites.isNotEmpty()) item(key = "shortcuts") {
                LazyRow(
                    Modifier.stepsAside(fold).fillMaxWidth().padding(top = 8.dp).semantics { contentDescription = t("calls.shortcuts.label") },
                    contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 4.dp),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                ) {
                    for (u in favorites) item(key = "fav:" + u.id) {
                        var at by remember { mutableStateOf(Rect.Zero) }
                        Column(
                            Modifier.width(76.dp).boundsInto { at = it }.androidx_hold(
                                onTap = { dial(u.id, false) },
                                onHold = {
                                    Menus.show(MenuSpec(listOf(
                                        MenuItem("voice", t("calls.voiceCall"), Glyphs.phone) { dial(u.id, false) },
                                        MenuItem("video", t("calls.videoCall"), Glyphs.video) { dial(u.id, true) },
                                        MenuItem("unfav", t("calls.menu.removeFavorite"), Lucide.starOff, danger = true, divider = true) { act(JSONObject().put("type", "favorite").put("userId", u.id).put("value", false)) },
                                    ), title = u.name, anchor = at))
                                },
                            ),
                            horizontalAlignment = Alignment.CenterHorizontally,
                        ) {
                            Avatar(u.name, u.hue, u.photo, 60.dp)
                            Spacer(Modifier.height(6.dp))
                            Txt(u.name.substringBefore(' '), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 18.75.sp), weight = FontWeight.Medium, maxLines = 1, align = TextAlign.Center)
                        }
                    }
                }
            }
            item(key = "upcoming") {
                Box(Modifier.fillMaxWidth().stepsAside(fold)) { UpcomingCalls(now, onEdit = { scheduleSheet(it) }, onStart = { s ->
                    repo.scope.launch { changeBooking("unschedule", s.id) }
                    Toasts.show(t("calls.schedule.calling", "name" to (repo.person(s.userId)?.name?.substringBefore(' ') ?: "")))
                    dial(s.userId, s.media == "video")
                }) }
            }
        }
        // No heading over nothing: with no calls the empty picture says it.
        if (shown.isNotEmpty()) item(key = "recent") { Heading(t("calls.recent")) }
        for (e in shown) item(key = e.call.id) { Column(moves()) { LogRow(e, nav, rows, needle, if (choosing || pickShown) CallPick(e.call.id in pickedNow, choosing, pickK) { toggle(e.call.id) } else null) { toggle(e.call.id) } } }
        if (callable.isNotEmpty()) {
            item(key = "people") { Heading(t("thread.contactSheet.contacts")) }
            for (u in callable) item(key = "p:" + u.id) {
                Row(moves().fillMaxWidth().padding(horizontal = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                    Row(Modifier.weight(1f).padding(horizontal = 8.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                        Avatar(u.name, u.hue, u.photo, 48.dp)
                        Spacer(Modifier.width(14.dp))
                        Column(Modifier.weight(1f)) {
                            Txt(u.name, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.sp), weight = FontWeight.SemiBold, maxLines = 1, mark = needle)
                            Txt("@" + u.handle, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 1, mark = needle)
                        }
                    }
                    CallKey(Glyphs.phone, t("calls.log.callVoice", "name" to u.name)) { dial(u.id, false) }
                    CallKey(Glyphs.video, t("calls.log.callVideo", "name" to u.name)) { dial(u.id, true) }
                }
            }
        }
        if (looking && shown.isEmpty() && callable.isEmpty()) item(key = "nomatch") {
            Txt(t("calls.pick.noMatch"), P.type.subhead.copy(fontSize = 14.sp, lineHeight = 21.sp), color = c.mutedForeground, align = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(start = 32.dp, end = 32.dp, top = 40.dp))
        }
        if (!searching && rows.isEmpty()) item(key = "empty") {
            app.parley.android.ui.components.EmptyState(app.parley.android.ui.components.Art.Calls, if (tab == "missed") t("calls.empty.missed") else t("calls.empty.all"), if (tab == "missed") null else t("calls.empty.text"))
        }
    } }
        if (choosing || pickShown) app.parley.android.ui.components.GlassOver(behind) {
            app.parley.android.ui.chats.SelectFoot(listOf(app.parley.android.ui.chats.SelectKey(t("common.delete"), Lucide.trash2, on = pickedNow.isNotEmpty(), danger = true) { remove() }), pickK, Modifier.align(Alignment.BottomCenter))
        }
    }
}

/** How a call stands while calls are chosen: whether it is one of them, whether choosing is still on (it may be going away), how far in, and a tap. */
private class CallPick(val on: Boolean, val live: Boolean, val k: () -> Float, val tap: () -> Unit)

private fun act(op: JSONObject) {
    val repo = ParleyApp.instance.repo
    repo.scope.launch { repo.tried { repo.engine.act(op.toString()) } }
}

/** Dialling: the call screen takes it from there (as the website's /call page). */
private fun dial(userId: String, video: Boolean) {
    app.parley.android.calls.CallPermissions.ask(video) { ok ->
        if (ok) app.parley.android.calls.Calls.start(userId, video)
        else Toasts.show(if (video) t("calls.end.permission") else t("calls.native.needMic"))
    }
}

/** FavoritesPicker: the people to keep in the Calls row, ticked, saved with Done. */
private fun manageFavorites(current: List<String>) {
    PersonPicker.showMany(t("calls.menu.manageFavorites"), current) { picked ->
        act(JSONObject().put("type", "favorites").put("ids", JSONArray(picked)))
    }
}

/** Long press and tap on one thing (a favourite: tap calls, hold opens its menu). */
private fun Modifier.androidx_hold(onTap: () -> Unit, onHold: () -> Unit): Modifier = this.then(
    Modifier.androidx_pointer(onTap, onHold),
)

private fun Modifier.androidx_pointer(onTap: () -> Unit, onHold: () -> Unit): Modifier =
    this.pointerInput(onTap, onHold) { detectTapGestures(onTap = { onTap() }, onLongPress = { onHold() }) }

@Composable
private fun Heading(text: String) {
    Txt(text, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 19.5.sp), color = P.colors.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.arrive().padding(start = 16.dp, end = 16.dp, top = 24.dp, bottom = 8.dp))
}

/** calls.tsx Shortcut: a soft filled circle of 60 with its icon at 23, and its name under it. */
@Composable
private fun Shortcut(icon: LineIcon, label: String, onClick: () -> Unit) {
    val c = P.colors
    Column(Modifier.width(76.dp).press(scaleTo = 0.96f, onClick = onClick), horizontalAlignment = Alignment.CenterHorizontally) {
        Box(Modifier.size(60.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.065f)), contentAlignment = Alignment.Center) { Icon(icon, c.foreground, size = 23.dp, stroke = 1.9f) }
        Spacer(Modifier.height(6.dp))
        Txt(label, P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 18.75.sp), weight = FontWeight.Medium, maxLines = 1, align = TextAlign.Center)
    }
}

@Composable
private fun CallKey(icon: LineIcon, label: String, onClick: () -> Unit) {
    Box(Modifier.size(40.dp).clip(CircleShape).semantics { contentDescription = label; role = androidx.compose.ui.semantics.Role.Button }.press(scaleTo = 0.92f, onClick = onClick), contentAlignment = Alignment.Center) {
        Icon(icon, P.colors.foreground, size = 20.dp, stroke = 1.8f)
    }
}

/** One row of the log: the picture, the name (red for a missed call that came in), which way, the outcome, how long and when; a key to call back. */
@Composable
private fun LogRow(e: Entry, nav: Navigator, rows: List<Entry>, mark: String? = null, pick: CallPick? = null, onSelect: () -> Unit) {
    if (pick != null) {
        // While choosing, the whole row is one thing to tap; the circle comes in at its start.
        Box {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.padding(start = 16.dp)) { app.parley.android.ui.chats.PickSlot(pick.k) { app.parley.android.ui.components.PickMark(pick.on) } }
                Box(Modifier.weight(1f)) { LogRow(e, nav, rows, mark, null, onSelect) }
            }
            if (pick.live) Box(Modifier.matchParentSize().semantics { contentDescription = e.call.name; selected = pick.on; role = androidx.compose.ui.semantics.Role.Checkbox }.press(scaleTo = 0.99f) { pick.tap() })
        }
        return
    }
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val call = e.call
    var at by remember { mutableStateOf(Rect.Zero) }
    val feel = androidx.compose.ui.platform.LocalHapticFeedback.current
    if (e.link != null) {
        val link = e.link
        val expires = link.optLong("expiresAt")
        val open = !link.optBoolean("revoked") && expires > System.currentTimeMillis()
        Row(
            Modifier.fillMaxWidth().boundsInto { at = it }.press(scaleTo = 0.99f) { callLinkSheet(link.optString("id"), call.media, expires) }.padding(horizontal = 20.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(Modifier.size(48.dp).metal(c, CircleShape), contentAlignment = Alignment.Center) { Icon(Lucide.link2, c.metalText, size = 20.dp, stroke = 1.9f) }
            Spacer(Modifier.width(14.dp))
            Column(Modifier.weight(1f)) {
                Txt(t("calls.link.title"), P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.sp), weight = FontWeight.SemiBold, maxLines = 1)
                val detail = when {
                    link.optBoolean("revoked") -> t("calls.link.detailRevoked")
                    !open -> t("calls.link.detailExpired")
                    else -> t("calls.link.detailWorks", "time" to Fmt.clock(expires))
                }
                Txt(t("calls.link.entryMine", "kind" to (if (call.media == "video") t("calls.video") else t("calls.voice")), "detail" to detail), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.mutedForeground, maxLines = 1)
            }
        }
        return
    }
    val group = call.chatId.isNotEmpty()
    val missedIn = call.direction == "in" && call.result != "answered"
    val arrow = if (call.direction == "in") (if (missedIn) Lucide.phoneMissed else Lucide.arrowDownLeft) else Lucide.arrowUpRight
    val outcome = when (call.result) { "declined" -> t("calls.log.declined"); "missed" -> if (call.direction == "in") t("calls.log.missed") else t("calls.end.noAnswer"); else -> null }
    val facts = buildList {
        if (e.voiceChat) add(t("group-call.voiceChat.title"))
        add(if (call.direction == "in") t("calls.log.incoming") else t("calls.log.outgoing"))
        outcome?.let { add(it) }
        if (call.durationS > 0) add(Fmt.callDuration(call.durationS))
    }
    val callBack = {
        if (group) app.parley.android.calls.CallPermissions.ask(call.media == "video") { ok -> if (ok) { if (app.parley.android.calls.GroupCalls.live.value.containsKey(call.chatId)) app.parley.android.calls.GroupCalls.join(call.chatId) else app.parley.android.calls.GroupCalls.start(call.chatId, call.media == "video") } }
        else dial(call.userId, call.media == "video")
    }
    val removeRow = { for (id in e.ids) act(JSONObject().put("type", "removeCall").put("id", id)) }
    // Pulled to the start it is deleted (SwipeAway).
    app.parley.android.ui.components.SwipeAway(enabled = true, onGone = removeRow) { Row(Modifier.fillMaxWidth().padding(horizontal = 12.dp).boundsInto { at = it }, verticalAlignment = Alignment.CenterVertically) {
        Row(
            // A tap opens the call's info (who, Message, Voice, Video, each call it stands for), as WhatsApp does; holding the row
            // opens its few actions on the row itself, where the finger is, instead of a long list popping up from its edge.
            Modifier.weight(1f).clip(RoundedCornerShape(16.dp)).combinedClickable(
                interactionSource = null,
                indication = app.parley.android.ui.components.PressLook.of(0.99f),
                onClick = { callInfo(e, nav) },
                onLongClick = {
                feel.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.LongPress)
                val favs = runCatching { JSONArray(repo.engine.single("favorites")) }.getOrNull()
                val isFav = favs != null && (0 until favs.length()).any { favs.optString(it) == call.userId }
                val items = if (group) listOf(
                    MenuItem("voice", t("calls.voiceCall"), Glyphs.phone) { app.parley.android.calls.GroupCalls.start(call.chatId, false) },
                    MenuItem("video", t("calls.videoCall"), Glyphs.video) { app.parley.android.calls.GroupCalls.start(call.chatId, true) },
                    MenuItem("del", t("calls.menu.deleteFromLog"), Lucide.trash2, danger = true, divider = true) { removeRow() },
                ) else listOf(
                    MenuItem("back", t("calls.callName", "name" to call.name.substringBefore(' ').ifEmpty { t("common.unknown") }), Glyphs.phone) { dial(call.userId, false) },
                    MenuItem("video", t("calls.videoCall"), Glyphs.video) { dial(call.userId, true) },
                    *(if (missedIn) arrayOf(MenuItem("remind", app.parley.android.data.t("calls.callback.remindLong"), Lucide.alarmClock) { app.parley.android.ui.thread.remindCallSheet(call) }) else emptyArray()),
                    MenuItem("fav", if (isFav) t("calls.menu.removeFavorite") else t("calls.menu.addFavorite"), Lucide.star, divider = true) { act(JSONObject().put("type", "favorite").put("userId", call.userId).put("value", !isFav)) },
                    MenuItem("del", t("calls.menu.deleteFromLog"), Lucide.trash2, danger = true) { removeRow() },
                )
                Menus.show(MenuSpec(items.dropLast(1) + MenuItem("select", t("thread.msg.select"), Lucide.checkSquare, divider = true) { onSelect() } + items.last(), title = call.name, anchor = at))
            }).padding(horizontal = 8.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Avatar(call.name, call.hue, call.photo, 48.dp)
            Spacer(Modifier.width(14.dp))
            Column(Modifier.weight(1f)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Txt(call.name, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.sp), color = if (missedIn) c.danger else c.foreground, weight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f, fill = false), mark = mark)
                    if (e.ids.size > 1) Txt(" " + t("calls.log.repeat", "count" to Fmt.number(e.ids.size)), P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 21.sp), color = if (missedIn) c.danger else c.foreground)
                }
                // One line, so every row is the same height: the facts give way first, the time always shows.
                Row(Modifier.padding(top = 2.dp), verticalAlignment = Alignment.CenterVertically) {
                    Icon(arrow, callInk(call.result == "answered"), size = 15.dp, stroke = 2.3f)
                    Spacer(Modifier.width(6.dp))
                    val style = P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp)
                    Txt(facts.joinToString(" · "), style, color = c.mutedForeground, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                    Txt(" · " + Fmt.listTime(call.at), style, color = c.mutedForeground, maxLines = 1)
                }
            }
        }
        CallKey(if (call.media == "video") Glyphs.video else Glyphs.phone, if (call.media == "video") t("calls.log.callVideo", "name" to call.name) else t("calls.log.callVoice", "name" to call.name)) { callBack() }
    } }
}

/** Which way a call went, in the colour of how it went: green when it was answered, either way; red when it wasn't. */
@Composable
internal fun callInk(answered: Boolean): androidx.compose.ui.graphics.Color = if (!answered) P.colors.danger else if (P.colors.dark) androidx.compose.ui.graphics.Color(0xFF45C878) else androidx.compose.ui.graphics.Color(0xFF15803D)

/** calls.tsx CallInfoSheet: who, Message, Voice and Video, then each call the entry stands for. */
private fun callInfo(e: Entry, nav: Navigator) {
    val repo = ParleyApp.instance.repo
    Sheets.show(t("calls.info.title")) { close ->
        val c = P.colors
        val call = e.call
        val all = remember(e) { repo.engine.calls().filter { it.id in e.ids } }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Avatar(call.name, call.hue, call.photo, 56.dp)
                Spacer(Modifier.width(14.dp))
                Txt(call.name, P.type.title.copy(fontSize = 19.sp, lineHeight = 24.sp), weight = FontWeight.Bold, maxLines = 1)
            }
            Row(Modifier.fillMaxWidth().padding(top = 16.dp, bottom = 8.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                InfoKey(Lucide.messageCircle, t("calls.incoming.message"), Modifier.weight(1f)) {
                    close()
                    val known = if (call.chatId.isNotEmpty()) call.chatId else repo.chats.value.firstOrNull { it.otherId == call.userId }?.id
                    if (known != null) nav.toThread(known)
                    else repo.scope.launch { runCatching { repo.engine.openDirect(call.userId) }.getOrNull()?.let { id -> kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Main) { nav.toThread(id) } } }
                }
                InfoKey(Glyphs.phone, t("calls.voice"), Modifier.weight(1f)) { close(); dial(call.userId, false) }
                InfoKey(Glyphs.video, t("calls.video"), Modifier.weight(1f)) { close(); dial(call.userId, true) }
            }
            for (x in all) {
                val missedIn = x.direction == "in" && x.result != "answered"
                Row(Modifier.fillMaxWidth().padding(vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                    Icon(if (x.direction == "in") (if (missedIn) Lucide.phoneMissed else Lucide.arrowDownLeft) else Lucide.arrowUpRight, callInk(x.result == "answered"), size = 17.dp, stroke = 2.3f)
                    Spacer(Modifier.width(12.dp))
                    Column(Modifier.weight(1f)) {
                        Txt(Fmt.dateTime(x.at), P.type.body.copy(fontSize = 15.sp), maxLines = 1)
                        Txt(
                            listOfNotNull(if (x.direction == "in") t("calls.log.incoming") else t("calls.log.outgoing"), when (x.result) { "declined" -> t("calls.log.declined"); "missed" -> if (x.direction == "in") t("calls.log.missed") else t("calls.end.noAnswer"); else -> null }).joinToString(" · "),
                            P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground,
                        )
                    }
                    if (x.durationS > 0) Txt(Fmt.callDuration(x.durationS), P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground)
                }
            }
        }
    }
}

@Composable
private fun InfoKey(icon: LineIcon, label: String, modifier: Modifier, onClick: () -> Unit) {
    val c = P.colors
    Column(modifier.height(64.dp).glass(c, RoundedCornerShape(18.dp)).press(scaleTo = 0.96f, onClick = onClick), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
        Icon(icon, c.foreground, size = 20.dp, stroke = 1.9f)
        Spacer(Modifier.height(4.dp))
        Txt(label, P.type.caption.copy(fontSize = 12.5.sp), weight = FontWeight.Medium)
    }
}
