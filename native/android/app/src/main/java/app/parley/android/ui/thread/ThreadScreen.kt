package app.parley.android.ui.thread

import androidx.compose.ui.draw.dropShadow
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Context
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.spring
import androidx.compose.animation.expandVertically
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.shrinkVertically
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.ui.focus.onFocusChanged
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.focus.FocusRequester
import androidx.compose.ui.focus.focusRequester
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.When
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.Route
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import androidx.lifecycle.repeatOnLifecycle
import uniffi.parley_core.MessageRow
import kotlin.math.abs
import kotlin.math.roundToInt

private sealed interface Item {
    val key: String

    data class Msg(val m: MessageRow, val run: Run, val time: String) : Item { override val key = m.id }
    data class Day(val label: String, val at: Long) : Item { override val key = "day:$at" }
    data class Waiting(val count: Int, val first: String) : Item { override val key = "waiting:$first" }
    data object Lock : Item { override val key = "lock" }
    data class KeyChange(val at: Long) : Item { override val key = "keys:$at" }
}

val REACTIONS = listOf("👍", "❤️", "😂", "😮", "😢", "🙏")

@Composable
fun ThreadScreen(nav: Navigator, chatId: String) {
    val repo = ParleyApp.instance.repo
    val chats by repo.chats.collectAsStateWithLifecycle()
    val chat = remember(chats, chatId) { chats.firstOrNull { it.id == chatId } ?: repo.chat(chatId) }
    // The newest `limit` messages kept on the phone; scrolling up (or jumping back to one) raises it.
    var limit by remember(chatId) { mutableLongStateOf(400L) }
    var messages by remember(chatId) { mutableStateOf(repo.engine.messages(chatId, null, 400)) }
    val lifecycle = androidx.lifecycle.compose.LocalLifecycleOwner.current.lifecycle
    LaunchedEffect(chatId, limit) {
        lifecycle.repeatOnLifecycle(androidx.lifecycle.Lifecycle.State.STARTED) { repo.messages(chatId, limit).collect { messages = it } }
    }
    val typingAll by repo.typing.collectAsStateWithLifecycle()
    val typing = typingAll[chatId].orEmpty()
    val preparingAll by repo.preparing.collectAsStateWithLifecycle()
    val preparingHere = preparingAll[chatId] ?: 0
    val context = androidx.compose.ui.platform.LocalContext.current
    val group = chat?.kind != "direct"
    // Who can be named with @ here (everyone else in the group), and whether this person may name everyone (admins).
    val groupInfo = remember(chatId, group, chats) { if (group) repo.engine.groupInfo(chatId) else null }
    val groupPeople = remember(groupInfo) { groupInfo?.members?.map { it.person }?.filter { !it.isMe }.orEmpty() }
    val iAmAdmin = groupInfo?.iAmAdmin == true
    var replyTo by remember { mutableStateOf<MessageRow?>(null) }
    var editing by remember { mutableStateOf<MessageRow?>(null) }
    var menuFor by remember { mutableStateOf<MessageRow?>(null) }
    var viewing by remember { mutableStateOf<String?>(null) }
    var picked by remember { mutableStateOf<android.net.Uri?>(null) }
    // Photos and videos: one is seen full size before it goes; several go as an album (the photos) and videos of their own.
    var pickedMany by remember { mutableStateOf<List<android.net.Uri>>(emptyList()) }
    val pick = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.PickMultipleVisualMedia(30)) { uris ->
        if (uris.size == 1) picked = uris[0] else if (uris.size > 1) pickedMany = uris
    }
    val pickDoc = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            repo.startDocument(context, chatId, uri, replyTo?.id)
            replyTo = null
        }
    }
    val list = rememberLazyListState()
    val scope = rememberCoroutineScope()
    // Location: the phone's permission first, then the choice of now or live.
    var locationNext by remember { mutableStateOf(false) }
    val askWhere = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.RequestMultiplePermissions()) { got ->
        if (got.values.any { it }) locationNext = true else app.parley.android.ui.components.Toasts.show("Parley needs your location to share it.")
    }
    LaunchedEffect(locationNext) {
        if (!locationNext) return@LaunchedEffect
        locationNext = false
        showLocationSheet(context, chatId)
    }
    // When the other person's safety number changed (their devices' keys), looked at again as the chat opens. Off with
    // Security notifications off, as on the website.
    val other = chat?.otherId?.takeIf { chat.kind == "direct" }
    val alerts = repo.settings.collectAsStateWithLifecycle().value.optBoolean("securityAlerts", true)
    var keyChanges by remember(chatId) { mutableStateOf(emptyList<Long>()) }
    LaunchedEffect(other, alerts) {
        if (other == null || !alerts) { keyChanges = emptyList(); return@LaunchedEffect }
        keyChanges = repo.engine.keyNotices(other)
        repo.engine.checkDevices(listOf(other))
        keyChanges = repo.engine.keyNotices(other)
    }
    val items = remember(messages, keyChanges) { buildItems(messages, keyChanges) }
    // The messages pinned here now, newest pin first (worked out from the sealed pin messages, as every device does).
    val pins by androidx.compose.runtime.produceState(emptyList<MessageRow>(), messages) {
        value = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { repo.engine.pinned(chatId) }
    }
    var pinShown by remember(chatId) { mutableStateOf(0) }

    // Everything here has been seen: the chat's unread count goes, and the other side's ticks turn read.
    LaunchedEffect(messages.size, chat?.unread) { if ((chat?.unread ?: 0) > 0) repo.read(chatId) }
    // A new message of mine, or one arriving while at the bottom, keeps the newest in view.
    // Scrolled up near the oldest message kept here: the server's older page comes in.
    // Older ones kept here come first; when they run out, the server's older page.
    var more by remember(chatId) { mutableStateOf(true) }
    val nearTop by remember { derivedStateOf { val info = list.layoutInfo; info.totalItemsCount > 0 && (info.visibleItemsInfo.lastOrNull()?.index ?: 0) >= info.totalItemsCount - 6 } }
    LaunchedEffect(nearTop, more, messages.size >= limit) {
        if (!nearTop) return@LaunchedEffect
        if (messages.size >= limit) limit += 300 else if (more) more = repo.engine.loadOlder(chatId)
    }

    // Jumping to a message (starred, found): more history is read in until it's there, then it's brought to the middle and
    // lit for a moment.
    var target by remember { mutableStateOf<String?>(null) }
    var flash by remember { mutableStateOf<String?>(null) }
    val jumpTo = { id: String ->
        val pos = repo.engine.position(chatId, id)
        if (pos == null) app.parley.android.ui.components.Toasts.show("That message isn't on this phone.")
        else {
            if (pos + 40 > limit) limit = pos + 120
            target = id
        }
    }
    val lead = (if (typing.isNotEmpty()) 1 else 0) + (if (preparingHere > 0) 1 else 0)
    LaunchedEffect(target, items) {
        val t = target ?: return@LaunchedEffect
        val at = items.indexOfFirst { it is Item.Msg && it.m.id == t }
        if (at < 0) return@LaunchedEffect
        target = null
        list.scrollToItem(at + lead, -(list.layoutInfo.viewportSize.height / 3))
        flash = t
        delay(1600)
        if (flash == t) flash = null
    }

    // Search in this chat: matches newest first; up goes to older ones.
    var searching by rememberSaveable(chatId) { mutableStateOf(false) }
    var query by rememberSaveable(chatId) { mutableStateOf("") }
    var found by remember { mutableStateOf(emptyList<MessageRow>()) }
    var foundAt by remember { mutableStateOf(0) }
    LaunchedEffect(searching, query) {
        if (!searching || query.isBlank()) { found = emptyList(); foundAt = 0; return@LaunchedEffect }
        delay(200)
        found = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) { repo.engine.searchChat(chatId, query) }
        foundAt = 0
        found.firstOrNull()?.let { jumpTo(it.id) }
    }
    androidx.activity.compose.BackHandler(searching) { searching = false; query = "" }

    // Asked for from elsewhere: a starred or found message, or this chat's search. Taken once this chat is the top screen
    // (a screen moving from below to the top is composed afresh, so anything set while below would be lost).
    val onTop = nav.stack.lastOrNull()?.key == Route.Thread(chatId).key
    LaunchedEffect(nav.threadAsk, onTop) {
        val ask = nav.threadAsk ?: return@LaunchedEffect
        if (ask.chatId != chatId || !onTop) return@LaunchedEffect
        nav.threadAsk = null
        if (ask.find) searching = true
        ask.focus?.let { jumpTo(it) }
    }
    val newest = messages.lastOrNull()?.id
    LaunchedEffect(newest) {
        if (newest != null && (list.firstVisibleItemIndex <= 2 || messages.lastOrNull()?.mine == true)) list.animateScrollToItem(0)
    }

    BoxWithConstraints(Modifier.fillMaxSize().background(P.colors.background)) {
        val bubbleMax = maxWidth * 0.8f
        Column(Modifier.fillMaxSize().imePadding()) {
            androidx.compose.runtime.CompositionLocalProvider(LocalFind provides if (searching) query else "") {
            LazyColumn(
                state = list,
                reverseLayout = true,
                modifier = Modifier.weight(1f).fillMaxWidth(),
                contentPadding = PaddingValues(top = WindowInsets.statusBars.asPaddingValues().calculateTopPadding() + if (pins.isNotEmpty()) 122.dp else 64.dp, bottom = 10.dp),
            ) {
                if (typing.isNotEmpty()) item(key = "typing", contentType = "typing") { TypingBubble() }
                if (preparingHere > 0) item(key = "preparing", contentType = "preparing") { PreparingRow(preparingHere) }
                items(items, key = { it.key }, contentType = { it::class }) { item ->
                    when (item) {
                        is Item.Msg -> if (item.m.kind == "system") SystemLine(item.m.body) else if (item.m.kind == "pin") PinLine(item.m) { jumpTo(it) } else MessageLine(item, group, bubbleMax, flash == item.m.id, onReply = { replyTo = item.m }, onHold = { menuFor = item.m }, onRetry = { repo.retry(item.m.id) }, onOpenMedia = { viewing = it })
                        is Item.Day -> DayLabel(item.label)
                        is Item.Waiting -> WaitingCard(item.count)
                        Item.Lock -> LockNotice(chat?.disappearing ?: "off")
                        is Item.KeyChange -> KeyChangeLine((chat?.name ?: "").substringBefore(' ')) { other?.let { nav.push(Route.Person(it)) } }
                    }
                }
            }
            }
            if (searching) SearchSteps(query.isBlank(), found.size, foundAt, onOlder = {
                if (foundAt < found.lastIndex) { foundAt += 1; jumpTo(found[foundAt].id) }
            }, onNewer = {
                if (foundAt > 0) { foundAt -= 1; jumpTo(found[foundAt].id) }
            }) else if (chat != null && chat.screen.isNotEmpty() && !chat.blocked) app.parley.android.ui.chats.RequestBar(chat, nav)
            else if (chat != null && (chat.blocked || chat.exited)) app.parley.android.ui.chats.ClosedBar(chat) else Composer(
                chatId = chatId,
                replyTo = replyTo,
                onCancelReply = { replyTo = null },
                editing = editing,
                onCancelEdit = { editing = null },
                onEdit = { id, text -> repo.engine.editMessage(id, text); editing = null },
                onAttach = {
                    app.parley.android.ui.components.Overlays.show {
                        app.parley.android.ui.components.ActionSheet(
                            null,
                            listOf(
                                app.parley.android.ui.components.SheetAction("Photos and videos", Lucide.image) { pick.launch(androidx.activity.result.PickVisualMediaRequest(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia.ImageAndVideo)) },
                                app.parley.android.ui.components.SheetAction("Document", Lucide.fileText) { pickDoc.launch(arrayOf("*/*")) },
                                app.parley.android.ui.components.SheetAction("GIF", Lucide.sparkles) { nav.push(Route.Gifs(chatId, replyTo?.id)); replyTo = null },
                                app.parley.android.ui.components.SheetAction("Location", Lucide.mapPin) {
                                    if (app.parley.android.data.Where.allowed(context)) locationNext = true
                                    else askWhere.launch(arrayOf(android.Manifest.permission.ACCESS_FINE_LOCATION, android.Manifest.permission.ACCESS_COARSE_LOCATION))
                                },
                                app.parley.android.ui.components.SheetAction("Poll", Lucide.chartColumn) { nav.push(Route.NewPoll(chatId)) },
                                app.parley.android.ui.components.SheetAction("Event", Lucide.calendarClock) { nav.push(Route.NewEvent(chatId)) },
                            ),
                        ) { app.parley.android.ui.components.Overlays.close() }
                    }
                },
                members = groupPeople,
                canEveryone = iAmAdmin,
                onSend = { text ->
                    val (ids, all) = if (group) mentionsIn(text, groupPeople, iAmAdmin) else emptyList<String>() to false
                    if (ids.isNotEmpty() || all) {
                        try { repo.engine.sendTextMentioning(chatId, text, replyTo?.id, ids, all) } catch (e: Exception) { app.parley.android.ui.components.Toasts.show("That message couldn't be sent.") }
                    } else repo.send(chatId, text, replyTo?.id)
                    replyTo = null
                    scope.launch { list.animateScrollToItem(0) }
                },
            )
        }
        if (searching) SearchHeader(query, { query = it }, onClose = { searching = false; query = "" })
        else ThreadHeader(nav, chat, typing, group)
        val liveCalls by app.parley.android.calls.GroupCalls.live.collectAsStateWithLifecycle()
        val callView by app.parley.android.calls.GroupCalls.view.collectAsStateWithLifecycle()
        val liveHere = liveCalls[chatId]
        AnimatedVisibility(pins.isNotEmpty() && !searching, Modifier.align(Alignment.TopCenter).statusBarsPadding().padding(top = 62.dp), enter = fadeIn() + expandVertically(), exit = fadeOut() + shrinkVertically()) {
            val k = if (pins.isEmpty()) 0 else pinShown % pins.size
            pins.getOrNull(k)?.let { p ->
                PinnedBar(p, k, pins.size, onTap = {
                    jumpTo(p.id)
                    pinShown = k + 1
                }, onHold = {
                    app.parley.android.ui.components.Overlays.show {
                        app.parley.android.ui.components.ActionSheet(null, listOf(
                            app.parley.android.ui.components.SheetAction("Go to message", Lucide.messageCircle) { jumpTo(p.id) },
                            app.parley.android.ui.components.SheetAction("Unpin", Lucide.pin) { try { repo.engine.pinMessage(chatId, p.id, false, "") } catch (e: Exception) {} },
                        )) { app.parley.android.ui.components.Overlays.close() }
                    }
                })
            }
        }
        AnimatedVisibility(liveHere != null && !searching && callView?.chatId != chatId, Modifier.align(Alignment.TopCenter).statusBarsPadding().padding(top = if (pins.isNotEmpty() && !searching) 120.dp else 62.dp), enter = fadeIn() + expandVertically(), exit = fadeOut() + shrinkVertically()) {
            val l = liveHere ?: return@AnimatedVisibility
            Row(
                Modifier.padding(horizontal = 16.dp).shadow(8.dp, CircleShape, ambientColor = Color.Black.copy(alpha = 0.12f), spotColor = Color.Black.copy(alpha = 0.12f)).clip(CircleShape).background(P.colors.online)
                    .press { app.parley.android.calls.CallPermissions.ask(l.video) { ok -> if (ok) app.parley.android.calls.GroupCalls.join(chatId) } }
                    .padding(horizontal = 18.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(if (l.video) Lucide.video else Lucide.phone, Color.White, size = 17.dp, stroke = 2f)
                Spacer(Modifier.width(8.dp))
                Txt((if (l.video) "Video call" else "Voice call") + ", ${l.count} in it. Tap to join", P.type.subhead, color = Color.White, weight = FontWeight.SemiBold)
            }
        }
        val atBottom by remember { derivedStateOf { list.firstVisibleItemIndex <= 1 } }
        AnimatedVisibility(!atBottom, Modifier.align(Alignment.BottomEnd).imePadding().navigationBarsPadding().padding(end = 14.dp, bottom = 84.dp), enter = scaleIn() + fadeIn(), exit = scaleOut() + fadeOut()) {
            CircleButton(Lucide.arrowDown, "Newest", size = 42.dp) { scope.launch { list.animateScrollToItem(0) } }
        }
        picked?.let { uri ->
            val done = { picked = null; replyTo = null; scope.launch { list.animateScrollToItem(0) }; Unit }
            val isVideo = remember(uri) { context.contentResolver.getType(uri)?.startsWith("video/") == true }
            if (isVideo) VideoSend(uri, chatId, replyTo?.id, done) else PhotoSend(uri, chatId, replyTo?.id, done)
        }
        if (pickedMany.isNotEmpty()) AlbumSend(pickedMany, chatId, replyTo?.id) {
            pickedMany = emptyList(); replyTo = null; scope.launch { list.animateScrollToItem(0) }
        }
        viewing?.let { src ->
            if (src.startsWith("album:")) {
                val parts = src.split(":", limit = 3)
                val album = remember(src) { repo.engine.messages(chatId, null, 400).firstOrNull { it.id == parts[1] }?.media.orEmpty() }
                if (album.isEmpty()) viewing = null else AlbumViewer(album, parts[2].toIntOrNull() ?: 0) { viewing = null }
            } else if (src.startsWith("once:")) {
                val parts = src.split(":", limit = 3)
                OnceViewer(parts[1], parts[2] == "video") { viewing = null }
            } else if (src.startsWith("video:")) {
                val parts = src.split(":", limit = 3)
                VideoViewer(parts[1], parts[2]) { viewing = null }
            } else PhotoViewer(src) { viewing = null }
        }
        menuFor?.let { m ->
            MessageMenu(m, onDismiss = { menuFor = null }, onReact = { e ->
                val mine = m.reactions.firstOrNull { it.mine }?.emoji
                repo.react(m.id, if (mine == e) "" else e)
                menuFor = null
            }, onReply = { replyTo = m; menuFor = null }, onEdit = { editing = m; replyTo = null; menuFor = null }, onDelete = { everyone -> repo.delete(m.id, everyone); menuFor = null }, onStar = { repo.star(m.id, !m.starred); menuFor = null }, onForward = { menuFor = null; nav.push(Route.Forward(m.id)) }, onInfo = { menuFor = null; nav.push(Route.MessageInfo(chatId, m.id)) }, pinned = pins.any { it.id == m.id }, onPin = {
                menuFor = null
                if (pins.any { it.id == m.id }) {
                    try { repo.engine.pinMessage(chatId, m.id, false, "") } catch (e: Exception) {}
                } else app.parley.android.ui.components.Overlays.show {
                    // How long it stays pinned, as WhatsApp asks; anyone in the chat can unpin it sooner.
                    val pin = { span: String -> try { repo.engine.pinMessage(chatId, m.id, true, span); pinShown = 0 } catch (e: Exception) { app.parley.android.ui.components.Toasts.show("That couldn't be pinned.") } }
                    app.parley.android.ui.components.ActionSheet(
                        "Choose how long your pin lasts",
                        listOf(
                            app.parley.android.ui.components.SheetAction("24 hours", Lucide.clock) { pin("day") },
                            app.parley.android.ui.components.SheetAction("7 days", Lucide.clock) { pin("week") },
                            app.parley.android.ui.components.SheetAction("30 days", Lucide.clock) { pin("month") },
                        ),
                        message = "Anyone in the chat can unpin it sooner.",
                    ) { app.parley.android.ui.components.Overlays.close() }
                }
            })
        }
    }
}

private fun buildItems(messages: List<MessageRow>, keyChanges: List<Long> = emptyList()): List<Item> {
    val out = ArrayList<Item>(messages.size + 8)
    var lastDay = -1L
    var k = 0
    // Only the changes from the oldest message shown on, each where it happened among the messages.
    val oldest = messages.firstOrNull()?.createdAt ?: Long.MAX_VALUE
    val changes = keyChanges.filter { it >= oldest }.sorted()
    for ((i, m) in messages.withIndex()) {
        while (k < changes.size && changes[k] <= m.createdAt) out.add(Item.KeyChange(changes[k++]))
        val day = When.dayKey(m.createdAt)
        if (day != lastDay) {
            out.add(Item.Day(When.day(m.createdAt), day))
            lastDay = day
        }
        // A run of messages this phone can't open yet shows as one card, not a bubble each.
        if (m.waiting && !m.mine) {
            val lastItem = out.lastOrNull()
            if (lastItem is Item.Waiting) {
                out[out.lastIndex] = lastItem.copy(count = lastItem.count + 1)
                continue
            }
            if (messages.getOrNull(i + 1)?.waiting == true) {
                out.add(Item.Waiting(1, m.id))
                continue
            }
        }
        val prev = messages.getOrNull(i - 1)
        val next = messages.getOrNull(i + 1)
        val first = prev == null || prev.senderId != m.senderId || When.dayKey(prev.createdAt) != day || m.createdAt - prev.createdAt > 5 * 60_000
        val last = next == null || next.senderId != m.senderId || When.dayKey(next.createdAt) != day || next.createdAt - m.createdAt > 5 * 60_000
        out.add(Item.Msg(m, Run(first, last), When.clock(m.createdAt)))
    }
    while (k < changes.size) out.add(Item.KeyChange(changes[k++]))
    out.add(0, Item.Lock)
    out.reverse()
    return out
}

@Composable
private fun MessageLine(item: Item.Msg, group: Boolean, bubbleMax: Dp, flashing: Boolean, onReply: () -> Unit, onHold: () -> Unit, onRetry: () -> Unit, onOpenMedia: (String) -> Unit) {
    val m = item.m
    val glow by animateFloatAsState(if (flashing) 1f else 0f, androidx.compose.animation.core.tween(if (flashing) 180 else 900), label = "flash")
    val glowColor = P.colors.read
    val feel = LocalHapticFeedback.current
    val drag = remember { Animatable(0f) }
    val scope = rememberCoroutineScope()
    var armed by remember { mutableStateOf(false) }
    val threshold = 64f * androidx.compose.ui.platform.LocalDensity.current.density
    Box(
        Modifier
            .fillMaxWidth()
            .then(if (glow > 0f) Modifier.background(glowColor.copy(alpha = 0.16f * glow)) else Modifier)
            .padding(top = if (item.run.first) 12.dp else 3.dp, bottom = if (m.reactions.isNotEmpty()) 14.dp else 0.dp)
            .pointerInput(m.id) {
                detectHorizontalDragGestures(
                    onDragEnd = {
                        if (armed) onReply()
                        armed = false
                        scope.launch { drag.animateTo(0f, spring(dampingRatio = 0.7f, stiffness = 500f)) }
                    },
                    onDragCancel = { scope.launch { drag.animateTo(0f) } },
                ) { change, dx ->
                    val next = (drag.value + dx).coerceIn(0f, threshold * 1.4f)
                    if (next > 0f) change.consume()
                    scope.launch { drag.snapTo(next) }
                    if (!armed && next >= threshold) {
                        armed = true
                        feel.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                    } else if (armed && next < threshold) armed = false
                }
            },
    ) {
        // The reply arrow that appears as the message is pulled right.
        val pulled = (drag.value / threshold).coerceIn(0f, 1f)
        if (pulled > 0.02f) {
            Box(Modifier.align(Alignment.CenterStart).padding(start = 14.dp).graphicsLayer { alpha = pulled; scaleX = 0.6f + 0.4f * pulled; scaleY = 0.6f + 0.4f * pulled }.size(32.dp).clip(CircleShape).background(P.colors.muted), contentAlignment = Alignment.Center) {
                Icon(Lucide.reply, P.colors.foreground, size = 17.dp)
            }
        }
        Column(
            Modifier
                .fillMaxWidth()
                .offset { androidx.compose.ui.unit.IntOffset(drag.value.roundToInt(), 0) }
                .padding(horizontal = 12.dp),
            horizontalAlignment = if (m.mine) Alignment.End else Alignment.Start,
        ) {
            Box {
                Bubble(
                    m,
                    item.run,
                    group,
                    item.time,
                    bubbleMax,
                    onOpenMedia = onOpenMedia,
                    modifier = Modifier.pointerInput(m.id) {
                        detectTapGestures(
                            onLongPress = {
                                feel.performHapticFeedback(HapticFeedbackType.LongPress)
                                onHold()
                            },
                            onTap = { if (m.ticks == "failed") onRetry() },
                        )
                    },
                )
                if (m.reactions.isNotEmpty()) {
                    Reactions(m, Modifier.align(if (m.mine) Alignment.BottomEnd else Alignment.BottomStart).offset(y = 16.dp).padding(horizontal = 8.dp))
                }
            }
            if (m.ticks == "failed") {
                Txt("Not sent. Tap to try again.", P.type.caption, color = P.colors.destructive, modifier = Modifier.padding(top = 3.dp, end = 4.dp))
            }
        }
    }
}

@Composable
private fun Reactions(m: MessageRow, modifier: Modifier) {
    val c = P.colors
    Row(
        modifier
            .shadow(3.dp, CircleShape, ambientColor = Color.Black.copy(alpha = 0.1f), spotColor = Color.Black.copy(alpha = 0.1f))
            .clip(CircleShape)
            .background(c.card)
            .border(0.5.dp, c.border, CircleShape)
            .padding(horizontal = 7.dp, vertical = 2.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(2.dp),
    ) {
        for (r in m.reactions.take(4)) BasicText(r.emoji, style = P.type.callout.copy(fontSize = 14.sp))
        val total = m.reactions.sumOf { it.userIds.size }
        if (total > 1) Txt(total.toString(), P.type.caption, color = c.mutedForeground, modifier = Modifier.padding(start = 2.dp))
    }
}

/** A video of mine being made ready: on the right, where it will show once it is on its way. */
@Composable
private fun PreparingRow(count: Int) {
    val c = P.colors
    Box(Modifier.fillMaxWidth().padding(end = 10.dp, top = 6.dp, bottom = 2.dp), contentAlignment = Alignment.CenterEnd) {
        Row(Modifier.clip(RoundedCornerShape(18.dp)).background(c.bubbleOut).padding(horizontal = 14.dp, vertical = 11.dp), verticalAlignment = Alignment.CenterVertically) {
            app.parley.android.ui.components.Spinner(c.bubbleOutText, 16.dp)
            Spacer(Modifier.width(10.dp))
            Txt(if (count == 1) "Preparing video" else "Preparing $count videos", P.type.subhead, color = c.bubbleOutText)
        }
    }
}

/** Three dots that rise and fall while someone writes, in an incoming bubble. */
@Composable
private fun TypingBubble() {
    val c = P.colors
    val t = androidx.compose.animation.core.rememberInfiniteTransition(label = "typing")
    val phase by t.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = androidx.compose.animation.core.infiniteRepeatable(androidx.compose.animation.core.tween(1100, easing = androidx.compose.animation.core.LinearEasing)),
        label = "phase",
    )
    Box(Modifier.fillMaxWidth().padding(start = 10.dp, top = 6.dp, bottom = 2.dp)) {
        Row(
            Modifier.clip(RoundedCornerShape(18.dp)).background(c.bubbleIn).padding(horizontal = 14.dp, vertical = 13.dp),
            horizontalArrangement = Arrangement.spacedBy(5.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            for (k in 0 until 3) {
                val local = ((phase - k * 0.16f) % 1f + 1f) % 1f
                val lift = if (local < 0.4f) kotlin.math.sin(local / 0.4f * Math.PI).toFloat() else 0f
                Box(Modifier.size(7.dp).graphicsLayer { translationY = -lift * 5f; alpha = 0.45f + 0.55f * lift }.clip(CircleShape).background(c.mutedForeground))
            }
        }
    }
}

/** Where the other person's safety number changed (a new phone or browser of theirs): tapping opens their page to check it. */
@Composable
private fun KeyChangeLine(first: String, onOpen: () -> Unit) {
    val c = P.colors
    Box(Modifier.fillMaxWidth().padding(horizontal = 40.dp, vertical = 6.dp), contentAlignment = Alignment.Center) {
        Row(
            Modifier.clip(RoundedCornerShape(12.dp)).background(c.card).border(0.5.dp, c.border, RoundedCornerShape(12.dp)).press(scaleTo = 0.97f, onClick = onOpen).padding(horizontal = 12.dp, vertical = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(Lucide.shieldCheck, c.mutedForeground, size = 13.dp, stroke = 2f)
            Spacer(Modifier.width(6.dp))
            Txt("$first's safety number changed. Tap to check it.", P.type.footnote, color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center)
        }
    }
}

/** What happened in the chat (made, someone added or left): centred, quiet, not a message from anyone. */
@Composable
private fun SystemLine(text: String) {
    val c = P.colors
    Box(Modifier.fillMaxWidth().padding(horizontal = 40.dp, vertical = 6.dp), contentAlignment = Alignment.Center) {
        Box(Modifier.clip(RoundedCornerShape(12.dp)).background(c.card).border(0.5.dp, c.border, RoundedCornerShape(12.dp)).padding(horizontal = 12.dp, vertical = 6.dp)) {
            Txt(text, P.type.footnote, color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center)
        }
    }
}

@Composable
private fun DayLabel(label: String) {
    val c = P.colors
    Box(Modifier.fillMaxWidth().padding(vertical = 10.dp), contentAlignment = Alignment.Center) {
        Box(Modifier.clip(CircleShape).background(c.card).padding(horizontal = 12.dp, vertical = 4.dp)) {
            Txt(label, P.type.caption, color = c.mutedForeground)
        }
    }
}

@Composable
private fun LockNotice(timer: String) {
    val c = P.colors
    // One card, as the website has it: the encryption line, and the chat's timer under it.
    Box(Modifier.fillMaxWidth().padding(horizontal = 30.dp, vertical = 16.dp), contentAlignment = Alignment.Center) {
        Column(Modifier.clip(RoundedCornerShape(16.dp)).background(c.card).padding(horizontal = 14.dp, vertical = 9.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Lucide.lock, c.mutedForeground, size = 11.dp, stroke = 2f)
                Spacer(Modifier.width(5.dp))
                Txt("Messages and calls are end-to-end encrypted.", P.type.caption.copy(fontWeight = FontWeight.Normal, lineHeight = 17.sp), color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center)
            }
            if (timer != "off") Txt("Disappearing after ${app.parley.android.ui.settings.timerLabel(timer).lowercase()}", P.type.caption.copy(fontWeight = FontWeight.Normal, lineHeight = 17.sp), color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center)
        }
    }
}

/** Messages from before this phone joined the account, or ones whose key hasn't reached it: one card, with a way to ask again. */
@Composable
private fun WaitingCard(count: Int) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var asked by remember { mutableStateOf(false) }
    Box(Modifier.fillMaxWidth().padding(horizontal = 24.dp, vertical = 10.dp), contentAlignment = Alignment.Center) {
        Column(Modifier.clip(RoundedCornerShape(18.dp)).background(c.card).border(0.5.dp, c.border, RoundedCornerShape(18.dp)).padding(16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Txt(
                "$count earlier messages are on your other devices. Open Parley on one of them and tap Share to read them here.",
                P.type.subhead,
                color = c.mutedForeground,
                align = androidx.compose.ui.text.style.TextAlign.Center,
            )
            Spacer(Modifier.height(10.dp))
            Box(Modifier.clip(CircleShape).background(c.muted).press(enabled = !asked) { asked = true; scope.launch { repo.engine.askForEarlier() } }.padding(horizontal = 16.dp, vertical = 8.dp)) {
                Txt(if (asked) "Asked" else "Ask again", P.type.subhead, weight = FontWeight.SemiBold)
            }
        }
    }
}

/** The top of a chat: back, who it is with (on its own pill), and the call buttons; no band behind them. */
/** The header while searching the chat: close, and the field (the keyboard opens when it's tapped). */
@Composable
private fun SearchHeader(query: String, onQuery: (String) -> Unit, onClose: () -> Unit) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().statusBarsPadding().padding(start = 8.dp, end = 10.dp, top = 6.dp), verticalAlignment = Alignment.CenterVertically) {
        CircleButton(Lucide.x, "Close search", size = 42.dp, iconSize = 20.dp, onClick = onClose)
        Spacer(Modifier.width(8.dp))
        Row(
            Modifier
                .weight(1f)
                .height(48.dp)
                .shadow(8.dp, CircleShape, ambientColor = Color.Black.copy(alpha = 0.10f), spotColor = Color.Black.copy(alpha = 0.10f))
                .clip(CircleShape)
                .background(c.card)
                .padding(horizontal = 16.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Icon(Lucide.search, c.mutedForeground, size = 18.dp)
            Spacer(Modifier.width(10.dp))
            Box(Modifier.weight(1f), contentAlignment = Alignment.CenterStart) {
                if (query.isEmpty()) Txt("Search this chat", P.type.body, color = c.mutedForeground, maxLines = 1)
                BasicTextField(
                    value = query,
                    onValueChange = onQuery,
                    singleLine = true,
                    textStyle = P.type.body.copy(color = c.foreground),
                    cursorBrush = SolidColor(c.foreground),
                    keyboardOptions = KeyboardOptions(imeAction = androidx.compose.ui.text.input.ImeAction.Search),
                    modifier = Modifier.fillMaxWidth().semantics { contentDescription = "Search this chat" },
                )
            }
            if (query.isNotEmpty()) {
                Box(Modifier.size(32.dp).press { onQuery("") }.semantics { contentDescription = "Clear" }, contentAlignment = Alignment.Center) { Icon(Lucide.x, c.mutedForeground, size = 16.dp) }
            }
        }
    }
}

/** In place of the message box while searching: where the match is, and older / newer. */
@Composable
private fun SearchSteps(empty: Boolean, count: Int, at: Int, onOlder: () -> Unit, onNewer: () -> Unit) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().navigationBarsPadding().padding(horizontal = 12.dp, vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(
            Modifier.weight(1f).height(48.dp).shadow(8.dp, CircleShape, ambientColor = Color.Black.copy(alpha = 0.10f), spotColor = Color.Black.copy(alpha = 0.10f)).clip(CircleShape).background(c.card).padding(horizontal = 18.dp),
            contentAlignment = Alignment.CenterStart,
        ) {
            Txt(
                when {
                    empty -> "Type to find words in this chat"
                    count == 0 -> "No messages found"
                    else -> "${at + 1} of $count"
                },
                P.type.callout,
                color = if (count == 0) c.mutedForeground else c.foreground,
                maxLines = 1,
            )
        }
        Spacer(Modifier.width(8.dp))
        Row(
            Modifier.height(48.dp).shadow(8.dp, CircleShape, ambientColor = Color.Black.copy(alpha = 0.10f), spotColor = Color.Black.copy(alpha = 0.10f)).clip(CircleShape).background(c.card).padding(horizontal = 6.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            val canOlder = at < count - 1
            val canNewer = at > 0 && count > 0
            Box(Modifier.size(40.dp).semantics { contentDescription = "Older match"; role = androidx.compose.ui.semantics.Role.Button }.press(enabled = canOlder, onClick = onOlder), contentAlignment = Alignment.Center) {
                Icon(Lucide.chevronUp, if (canOlder) c.foreground else c.mutedForeground.copy(alpha = 0.5f), size = 22.dp)
            }
            Box(Modifier.size(40.dp).semantics { contentDescription = "Newer match"; role = androidx.compose.ui.semantics.Role.Button }.press(enabled = canNewer, onClick = onNewer), contentAlignment = Alignment.Center) {
                Icon(Lucide.chevronDown, if (canNewer) c.foreground else c.mutedForeground.copy(alpha = 0.5f), size = 22.dp)
            }
        }
    }
}

@Composable
private fun ThreadHeader(nav: Navigator, chat: uniffi.parley_core.ChatRow?, typing: Map<String, String>, group: Boolean) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val other = chat?.otherId?.let { repo.person(it) }
    val status = when {
        typing.isNotEmpty() -> if (group) "${repo.person(typing.keys.first())?.name?.substringBefore(' ') ?: "Someone"} is typing…" else "typing…"
        chat == null -> ""
        group -> "${chat.memberIds.size} members"
        chat.online -> "online"
        else -> When.lastSeen(other?.lastSeen)
    }
    // The website's chat header: a bar of the card colour with a soft shadow under it; back, the chat's picture and name, the
    // two call keys together on one round face, and more.
    Box(
        Modifier.fillMaxWidth()
            .dropShadow(androidx.compose.ui.graphics.RectangleShape, androidx.compose.ui.graphics.shadow.Shadow(radius = 2.dp, color = Color.Black.copy(alpha = 0.05f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 1.dp)))
            .dropShadow(androidx.compose.ui.graphics.RectangleShape, androidx.compose.ui.graphics.shadow.Shadow(radius = 50.dp, spread = (-28).dp, color = c.glassShadow, offset = androidx.compose.ui.unit.DpOffset(0.dp, 24.dp)))
            .background(c.card)
            .statusBarsPadding(),
    ) {
    Row(Modifier.fillMaxWidth().height(62.dp).padding(start = 2.dp, end = 2.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(40.dp).semantics { contentDescription = "Back"; role = androidx.compose.ui.semantics.Role.Button }.press { nav.pop() }, contentAlignment = Alignment.Center) {
            Icon(Lucide.chevronLeft, c.foreground, size = 24.dp, stroke = 2f)
        }
        Row(
            Modifier
                .weight(1f)
                .height(52.dp)
                .press(scaleTo = 0.98f) { if (chat?.kind == "group") nav.push(Route.GroupInfo(chat.id)) else chat?.otherId?.let { nav.push(Route.Person(it)) } },
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Avatar(chat?.name ?: "", chat?.hue ?: 0, chat?.photo ?: "", 38.dp)
            Spacer(Modifier.width(10.dp))
            Column(Modifier.weight(1f)) {
                Txt(chat?.name ?: "", P.type.headline.copy(fontSize = 15.5.sp, lineHeight = 19.4.sp, letterSpacing = (-0.155).sp), maxLines = 1)
                if (status.isNotEmpty()) Row(verticalAlignment = Alignment.CenterVertically) {
                    val live = typing.isNotEmpty() || chat?.online == true
                    if (live && typing.isEmpty()) {
                        Box(Modifier.size(6.dp).clip(CircleShape).background(c.online))
                        Spacer(Modifier.width(5.dp))
                    }
                    Txt(status, P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = if (live) c.online else c.mutedForeground, maxLines = 1)
                }
            }
        }
        Spacer(Modifier.width(8.dp))
        Row(
            Modifier.height(40.dp).clip(CircleShape).background(c.chrome),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            val call = { video: Boolean ->
                val other = chat?.otherId
                if (chat?.kind != "direct" || other == null) {
                    val id = chat?.id
                    if (id != null) app.parley.android.calls.CallPermissions.ask(video) { ok ->
                        if (!ok) return@ask app.parley.android.ui.components.Toasts.show(if (video) "Parley needs the microphone and camera for a video call." else "Parley needs the microphone for a call.")
                        if (app.parley.android.calls.GroupCalls.live.value.containsKey(id)) app.parley.android.calls.GroupCalls.join(id) else app.parley.android.calls.GroupCalls.start(id, video)
                    }
                }
                else app.parley.android.calls.CallPermissions.ask(video) { ok ->
                    if (ok) app.parley.android.calls.Calls.start(other, video)
                    else app.parley.android.ui.components.Toasts.show(if (video) "Parley needs the microphone and camera for a video call." else "Parley needs the microphone for a call.")
                }
            }
            Box(Modifier.size(40.dp).semantics { contentDescription = "Video call"; role = androidx.compose.ui.semantics.Role.Button }.press { call(true) }, contentAlignment = Alignment.Center) { Icon(Lucide.video, c.foreground, size = 21.dp, stroke = 1.8f) }
            Box(Modifier.size(40.dp).semantics { contentDescription = "Voice call"; role = androidx.compose.ui.semantics.Role.Button }.press { call(false) }, contentAlignment = Alignment.Center) { Icon(Lucide.phone, c.foreground, size = 19.dp, stroke = 1.8f) }
        }
        Spacer(Modifier.width(8.dp))
        CircleButton(Lucide.ellipsis, "More") { chat?.let { threadMore(nav, it) } }
        Spacer(Modifier.width(2.dp))
    }
    }
}

/** The header's more: the chat's page, search, its media, its timer, and clearing it. */
private fun threadMore(nav: Navigator, chat: uniffi.parley_core.ChatRow) {
    val direct = chat.kind == "direct"
    app.parley.android.ui.components.Overlays.show {
        app.parley.android.ui.components.ActionSheet(
            null,
            listOfNotNull(
                app.parley.android.ui.components.SheetAction(if (direct) "Contact info" else "Group info", if (direct) Lucide.user else Lucide.users) { if (direct) chat.otherId?.let { nav.push(Route.Person(it)) } else nav.push(Route.GroupInfo(chat.id)) },
                app.parley.android.ui.components.SheetAction("Search", Lucide.search) { nav.toThread(chat.id, find = true) },
                app.parley.android.ui.components.SheetAction("Media, links and docs", Lucide.image) { nav.push(Route.SharedMedia(chat.id)) },
                app.parley.android.ui.components.SheetAction("Disappearing messages", Lucide.clock) { nav.push(Route.Timer(chat.id)) },
                app.parley.android.ui.components.SheetAction("Clear chat", Lucide.eraser, danger = true) { app.parley.android.ui.chats.askClear(chat.id) },
            ),
        ) { app.parley.android.ui.components.Overlays.close() }
    }
}

/** The message box. The keyboard never opens by itself; it closes once a message is sent. */
@Composable
private fun Composer(chatId: String, replyTo: MessageRow?, onCancelReply: () -> Unit, editing: MessageRow?, onCancelEdit: () -> Unit, onEdit: (String, String) -> Unit, onAttach: () -> Unit, members: List<uniffi.parley_core.Person> = emptyList(), canEveryone: Boolean = false, onSend: (String) -> Unit) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    // The words and where the cursor is (a name picked for an @ goes in with the cursor after it).
    var field by rememberSaveable(chatId, stateSaver = androidx.compose.ui.text.input.TextFieldValue.Saver) { mutableStateOf(androidx.compose.ui.text.input.TextFieldValue("")) }
    val text by remember { androidx.compose.runtime.derivedStateOf { field.text } }
    fun setText(v: String) { field = androidx.compose.ui.text.input.TextFieldValue(v, androidx.compose.ui.text.TextRange(v.length)) }
    val focus = LocalFocusManager.current
    LaunchedEffect(editing?.id) { if (editing != null) setText(editing.body) }
    val context = LocalContext.current
    val recorder = remember { app.parley.android.data.VoiceRecorder(context) }
    var recording by remember { mutableStateOf(false) }
    val feel = LocalHapticFeedback.current
    fun startRecording() {
        if (recorder.start()) {
            recording = true
            feel.performHapticFeedback(HapticFeedbackType.LongPress)
            repo.engine.typing(chatId, "recording")
        }
    }
    val askMic = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.RequestPermission()) { ok -> if (ok) startRecording() }
    androidx.compose.runtime.DisposableEffect(Unit) { onDispose { recorder.cancel() } }
    var lastTyping by remember { mutableLongStateOf(0L) }
    // The sticker panel opens in the keyboard's place (and the keyboard in its place), as WhatsApp's does.
    var panel by remember { mutableStateOf(false) }
    val keyboard = androidx.compose.ui.platform.LocalSoftwareKeyboardController.current
    LaunchedEffect(text) {
        val now = System.currentTimeMillis()
        if (text.isNotBlank() && now - lastTyping > 2500) {
            lastTyping = now
            repo.typing(chatId, true)
        }
        if (text.isBlank() && lastTyping != 0L) {
            lastTyping = 0L
            repo.typing(chatId, false)
        }
        // A link's card is asked for while the rest is typed, so sending doesn't wait for it.
        if (text.contains("http", ignoreCase = true)) {
            kotlinx.coroutines.delay(500)
            repo.engine.warmLink(text)
        }
    }
    Column(Modifier.fillMaxWidth().navigationBarsPadding().padding(start = 10.dp, end = 10.dp, bottom = 8.dp, top = 4.dp)) {
        AnimatedVisibility(editing != null, enter = expandVertically() + fadeIn(), exit = shrinkVertically() + fadeOut()) {
            editing?.let { e ->
                Row(Modifier.fillMaxWidth().padding(bottom = 6.dp).clip(RoundedCornerShape(16.dp)).background(c.card).border(0.5.dp, c.border, RoundedCornerShape(16.dp)).padding(6.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.weight(1f)) { ReplyQuote("Edit message", e.body, false) }
                    Box(Modifier.size(36.dp).press { onCancelEdit(); setText("") }, contentAlignment = Alignment.Center) { Icon(Lucide.x, c.mutedForeground, size = 18.dp) }
                }
            }
        }
        // In a group, an @ being typed lists who can be named; picking one writes their full name.
        val asking = if (members.isEmpty() && !canEveryone) null else mentionQuery(text)
        if (asking != null && editing == null) MentionList(asking, members, canEveryone) { name ->
            setText(text.dropLast(asking.length + 1) + "@" + name + " ")
        }
        AnimatedVisibility(replyTo != null, enter = expandVertically() + fadeIn(), exit = shrinkVertically() + fadeOut()) {
            replyTo?.let { r ->
                Row(Modifier.fillMaxWidth().padding(bottom = 6.dp).clip(RoundedCornerShape(16.dp)).background(c.card).border(0.5.dp, c.border, RoundedCornerShape(16.dp)).padding(6.dp), verticalAlignment = Alignment.CenterVertically) {
                    Box(Modifier.weight(1f)) { ReplyQuote(if (r.mine) "You" else r.senderName, r.body.ifEmpty { app.parley.android.ui.chats.previewText(r.kind, "") }, false) }
                    Box(Modifier.size(36.dp).press(onClick = onCancelReply), contentAlignment = Alignment.Center) { Icon(Lucide.x, c.mutedForeground, size = 18.dp) }
                }
            }
        }
        if (recording) {
            RecordingBar(
                recorder,
                onCancel = {
                    recorder.cancel()
                    recording = false
                    repo.typing(chatId, false)
                },
                onSend = {
                    val done = recorder.finish()
                    recording = false
                    repo.typing(chatId, false)
                    if (done != null) repo.sendVoice(chatId, done, replyTo?.id)
                    onCancelReply()
                },
            )
            return@Column
        }
        Row(verticalAlignment = Alignment.Bottom) {
            Box(Modifier.size(46.dp).shadow(6.dp, CircleShape, ambientColor = Color.Black.copy(alpha = 0.10f), spotColor = Color.Black.copy(alpha = 0.10f)).clip(CircleShape).background(c.card).semantics { contentDescription = "Attach"; role = androidx.compose.ui.semantics.Role.Button }.press(onClick = onAttach), contentAlignment = Alignment.Center) {
                Icon(Lucide.plus, c.foreground, size = 22.dp, stroke = 2f)
            }
            Spacer(Modifier.width(8.dp))
            Row(
                Modifier
                    .weight(1f)
                    .heightIn(min = 46.dp)
                    .shadow(6.dp, RoundedCornerShape(23.dp), ambientColor = Color.Black.copy(alpha = 0.10f), spotColor = Color.Black.copy(alpha = 0.10f))
                    .clip(RoundedCornerShape(23.dp))
                    .background(c.card)
                    .padding(start = 12.dp, end = 5.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Box(
                    Modifier.size(32.dp).semantics { contentDescription = if (panel) "Keyboard" else "Stickers"; role = androidx.compose.ui.semantics.Role.Button }.press {
                        if (panel) { panel = false; keyboard?.show() } else { focus.clearFocus(); keyboard?.hide(); panel = true }
                    },
                    contentAlignment = Alignment.Center,
                ) { Icon(if (panel) Lucide.keyboard else Lucide.faceSlightlySmiling, if (panel) c.foreground else c.mutedForeground, size = 21.dp) }
                Spacer(Modifier.width(6.dp))
                Box(Modifier.weight(1f).padding(vertical = 11.dp)) {
                    if (text.isEmpty()) Txt("Message", P.type.body, color = c.mutedForeground)
                    BasicTextField(
                        value = field,
                        onValueChange = { field = it },
                        textStyle = P.type.body.copy(color = c.foreground),
                        cursorBrush = SolidColor(c.foreground),
                        maxLines = 6,
                        keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences),
                        modifier = Modifier.fillMaxWidth().onFocusChanged { if (it.isFocused) panel = false },
                    )
                }
                val canSend = text.isNotBlank()
                val sendScale by animateFloatAsState(if (canSend) 1f else 0.9f, Motion.press, label = "send")
                Box(
                    Modifier
                        .padding(vertical = 3.dp)
                        .size(40.dp)
                        .graphicsLayer { scaleX = sendScale; scaleY = sendScale }
                        .clip(CircleShape)
                        .background(c.primary)
                        .semantics { contentDescription = if (editing != null) "Save" else if (canSend) "Send" else "Record a voice message"; role = androidx.compose.ui.semantics.Role.Button }
                        .press(haptic = canSend) {
                            if (canSend) {
                                val e = editing
                                if (e != null) onEdit(e.id, text.trim()) else onSend(text.trim())
                                setText("")
                                focus.clearFocus()
                            } else if (editing == null) {
                                if (androidx.core.content.ContextCompat.checkSelfPermission(context, android.Manifest.permission.RECORD_AUDIO) == android.content.pm.PackageManager.PERMISSION_GRANTED) startRecording()
                                else askMic.launch(android.Manifest.permission.RECORD_AUDIO)
                            }
                        },
                    contentAlignment = Alignment.Center,
                ) {
                    Icon(if (editing != null) Lucide.check else if (canSend) Lucide.arrowUp else Lucide.mic, c.onPrimary, size = 20.dp, stroke = 2.2f)
                }
            }
        }
        AnimatedVisibility(panel, enter = expandVertically() + fadeIn(), exit = shrinkVertically() + fadeOut()) {
            StickerPanel { id ->
                try { repo.engine.sendKind(chatId, "sticker", "", org.json.JSONObject().put("sticker", id).toString(), replyTo?.id) } catch (e: Exception) {
                    app.parley.android.ui.components.Toasts.show("That sticker couldn't be sent.")
                }
                onCancelReply()
            }
        }
    }
}

/** Parley's stickers, pack by pack: a row of pack tabs, and the pack's stickers (their first frames) to tap and send. */
@Composable
private fun StickerPanel(onPick: (String) -> Unit) {
    val c = P.colors
    var pack by rememberSaveable { mutableStateOf(0) }
    val packs = Stickers.packs
    Column(Modifier.fillMaxWidth().height(300.dp).padding(top = 8.dp)) {
        androidx.compose.foundation.lazy.LazyRow(horizontalArrangement = androidx.compose.foundation.layout.Arrangement.spacedBy(6.dp)) {
            items(packs.size) { k ->
                val p = packs[k]
                Box(
                    Modifier.clip(RoundedCornerShape(14.dp)).background(if (k == pack) c.foreground else c.card).press { pack = k }.padding(horizontal = 14.dp, vertical = 7.dp),
                    contentAlignment = Alignment.Center,
                ) { Txt(p.title, P.type.subhead, color = if (k == pack) c.background else c.foreground) }
            }
        }
        Spacer(Modifier.height(8.dp))
        androidx.compose.foundation.lazy.grid.LazyVerticalGrid(androidx.compose.foundation.lazy.grid.GridCells.Fixed(4), Modifier.fillMaxSize()) {
            val ids = packs[pack].ids
            items(ids.size) { k -> StillSticker(ids[k]) { onPick(ids[k]) } }
        }
    }
}

@Composable
private fun StillSticker(id: String, onClick: () -> Unit) {
    val repo = ParleyApp.instance.repo
    var bmp by remember(id) { mutableStateOf<androidx.compose.ui.graphics.ImageBitmap?>(null) }
    LaunchedEffect(id) {
        bmp = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) {
            try {
                val bytes = repo.engine.media("/stickers/still/$id.webp?r=16")
                android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size)?.asImageBitmap()
            } catch (e: Exception) { null }
        }
    }
    Box(Modifier.aspectRatio(1f).padding(6.dp).press(scaleTo = 0.9f, haptic = true, onClick = onClick), contentAlignment = Alignment.Center) {
        bmp?.let { androidx.compose.foundation.Image(it, null, Modifier.fillMaxSize()) }
    }
}

/** Recording a voice message: how long so far, the voice as it is heard, and send or throw away. */
@Composable
private fun RecordingBar(recorder: app.parley.android.data.VoiceRecorder, onCancel: () -> Unit, onSend: () -> Unit) {
    val c = P.colors
    val elapsed by recorder.elapsedMs.collectAsStateWithLifecycle()
    val level by recorder.level.collectAsStateWithLifecycle()
    val bars = remember { androidx.compose.runtime.mutableStateListOf<Float>() }
    LaunchedEffect(elapsed) {
        bars.add(level.coerceIn(0.08f, 1f))
        if (bars.size > 40) bars.removeAt(0)
    }
    val pulse = androidx.compose.animation.core.rememberInfiniteTransition(label = "rec")
    val dot by pulse.animateFloat(0.35f, 1f, androidx.compose.animation.core.infiniteRepeatable(androidx.compose.animation.core.tween(600), androidx.compose.animation.core.RepeatMode.Reverse), label = "dot")
    Row(verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(46.dp).shadow(6.dp, CircleShape).clip(CircleShape).background(c.card).press(haptic = true, onClick = onCancel), contentAlignment = Alignment.Center) {
            Icon(Lucide.trash, c.destructive, size = 21.dp)
        }
        Spacer(Modifier.width(8.dp))
        Row(
            Modifier.weight(1f).height(46.dp).shadow(6.dp, RoundedCornerShape(23.dp)).clip(RoundedCornerShape(23.dp)).background(c.card).padding(start = 14.dp, end = 5.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(Modifier.size(9.dp).graphicsLayer { alpha = dot }.clip(CircleShape).background(c.destructive))
            Spacer(Modifier.width(8.dp))
            Txt("%d:%02d".format(elapsed / 60000, (elapsed / 1000) % 60), P.type.callout, color = c.foreground)
            Spacer(Modifier.width(10.dp))
            androidx.compose.foundation.Canvas(Modifier.weight(1f).height(26.dp)) {
                val n = 40
                val gap = 2.dp.toPx()
                val w = (size.width - gap * (n - 1)) / n
                val start = n - bars.size
                for ((k, v) in bars.withIndex()) {
                    val h = v * size.height
                    drawRoundRect(c.foreground.copy(alpha = 0.7f), topLeft = androidx.compose.ui.geometry.Offset((start + k) * (w + gap), (size.height - h) / 2), size = androidx.compose.ui.geometry.Size(w, h), cornerRadius = androidx.compose.ui.geometry.CornerRadius(w / 2))
                }
            }
            Spacer(Modifier.width(8.dp))
            Box(Modifier.size(40.dp).clip(CircleShape).background(c.primary).press(haptic = true, onClick = onSend), contentAlignment = Alignment.Center) {
                Icon(Lucide.arrowUp, c.onPrimary, size = 20.dp, stroke = 2.2f)
            }
        }
    }
}

/** Held on a message: a bar of reactions and what can be done with it, over a dimmed chat. */
@Composable
private fun MessageMenu(m: MessageRow, onDismiss: () -> Unit, onReact: (String) -> Unit, onReply: () -> Unit, onEdit: () -> Unit, onDelete: (Boolean) -> Unit, onStar: () -> Unit, onForward: () -> Unit, onInfo: () -> Unit, pinned: Boolean = false, onPin: () -> Unit = {}) {
    val c = P.colors
    val context = LocalContext.current
    val appear = remember { Animatable(0f) }
    LaunchedEffect(Unit) { appear.animateTo(1f, spring(dampingRatio = 0.78f, stiffness = 520f)) }
    Box(
        Modifier
            .fillMaxSize()
            .graphicsLayer { alpha = appear.value.coerceIn(0f, 1f) }
            .background(c.scrim)
            .pointerInput(Unit) { detectTapGestures { onDismiss() } },
        contentAlignment = Alignment.Center,
    ) {
        Column(
            Modifier.padding(horizontal = 24.dp).graphicsLayer { val s = 0.9f + 0.1f * appear.value; scaleX = s; scaleY = s },
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Row(
                Modifier.shadow(16.dp, CircleShape).clip(CircleShape).background(c.card).padding(horizontal = 8.dp, vertical = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(2.dp),
            ) {
                val mine = m.reactions.firstOrNull { it.mine }?.emoji
                for (e in REACTIONS) {
                    Box(
                        Modifier.size(46.dp).clip(CircleShape).background(if (mine == e) c.muted else Color.Transparent).press(scaleTo = 0.8f, haptic = true) { onReact(e) },
                        contentAlignment = Alignment.Center,
                    ) { BasicText(e, style = P.type.title.copy(fontSize = 26.sp)) }
                }
            }
            Spacer(Modifier.height(12.dp))
            Box(Modifier.widthIn(max = 320.dp)) { Bubble(m, Run(true, true), false, When.clock(m.createdAt), 300.dp) }
            Spacer(Modifier.height(12.dp))
            Column(Modifier.width(250.dp).shadow(16.dp, RoundedCornerShape(18.dp)).clip(RoundedCornerShape(18.dp)).background(c.card)) {
                MenuRow("Reply", Lucide.reply, onClick = onReply)
                if (m.body.isNotEmpty() && !m.waiting) MenuRow("Copy", Lucide.copy) {
                    (context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager).setPrimaryClip(ClipData.newPlainText("message", m.body))
                    onDismiss()
                }
                if (!m.deleted && !m.waiting && !m.viewOnce && m.kind !in setOf("system", "call", "poll", "event")) MenuRow("Forward", Lucide.forward, onClick = onForward)
                if (m.mine && m.kind == "text" && !m.deleted && System.currentTimeMillis() - m.createdAt < 15 * 60_000) MenuRow("Edit", Lucide.pencil, onClick = onEdit)
                MenuRow(if (m.starred) "Unstar" else "Star", Lucide.star, onClick = onStar)
                if (!m.deleted && !m.waiting && m.kind !in setOf("system", "pin")) MenuRow(if (pinned) "Unpin" else "Pin", Lucide.pin, onClick = onPin)
                if (m.mine && !m.deleted && m.kind != "system") MenuRow("Info", Lucide.info, onClick = onInfo)
                MenuRow("Delete for me", Lucide.trash, danger = true) { onDelete(false) }
                if (m.mine && !m.deleted) MenuRow("Delete for everyone", Lucide.trash, danger = true) { onDelete(true) }
            }
        }
    }
}

@Composable
private fun MenuRow(label: String, icon: LineIcon, danger: Boolean = false, onClick: () -> Unit) {
    val c = P.colors
    Row(Modifier.fillMaxWidth().press(scaleTo = 0.98f, onClick = onClick).padding(horizontal = 16.dp, vertical = 13.dp), verticalAlignment = Alignment.CenterVertically) {
        Txt(label, P.type.callout, color = if (danger) c.destructive else c.foreground, modifier = Modifier.weight(1f))
        Icon(icon, if (danger) c.destructive else c.foreground, size = 19.dp)
    }
}

/** Where to share from: this spot once, or live for a while (15 minutes, an hour, 8 hours, as the website offers). */
private fun showLocationSheet(context: android.content.Context, chatId: String) {
    val repo = ParleyApp.instance.repo
    val sheets = app.parley.android.ui.components.Overlays
    val toast = app.parley.android.ui.components.Toasts
    val shareLive = { minutes: Int ->
        repo.scope.launch {
            toast.show("Finding where you are…")
            val at = app.parley.android.data.Where.now(context)
            if (at == null) toast.show("Your location isn't available. Check that location is on.")
            else try {
                val id = repo.engine.shareLiveLocation(chatId, at.latitude, at.longitude, minutes.toUInt())
                app.parley.android.data.LiveLocationService.start(context, id, System.currentTimeMillis() + minutes * 60_000L)
            } catch (e: Exception) {
                toast.show("Live location couldn't be shared.")
            }
        }
    }
    sheets.show {
        app.parley.android.ui.components.ActionSheet(
            "Share location",
            listOf(
                app.parley.android.ui.components.SheetAction("Send where I am now", Lucide.mapPin) {
                    repo.scope.launch {
                        toast.show("Finding where you are…")
                        val at = app.parley.android.data.Where.now(context)
                        if (at == null) toast.show("Your location isn't available. Check that location is on.")
                        else try {
                            repo.engine.sendKind(chatId, "location", "", org.json.JSONObject().put("lat", at.latitude).put("lng", at.longitude).toString(), null)
                        } catch (e: Exception) {
                            toast.show("Your location couldn't be sent.")
                        }
                    }
                },
                app.parley.android.ui.components.SheetAction("Live for 15 minutes", Lucide.radio) { shareLive(15) },
                app.parley.android.ui.components.SheetAction("Live for 1 hour", Lucide.radio) { shareLive(60) },
                app.parley.android.ui.components.SheetAction("Live for 8 hours", Lucide.radio) { shareLive(480) },
            ),
        ) { sheets.close() }
    }
}
