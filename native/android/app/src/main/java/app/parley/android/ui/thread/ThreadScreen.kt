package app.parley.android.ui.thread

import kotlinx.coroutines.flow.distinctUntilChanged
import kotlinx.coroutines.flow.map
import androidx.compose.runtime.mutableIntStateOf
import app.parley.android.ui.components.ground
import androidx.compose.ui.input.key.type
import androidx.compose.ui.input.key.isShiftPressed
import androidx.compose.ui.input.key.key
import androidx.compose.ui.input.key.onPreviewKeyEvent
import app.parley.android.ui.components.softShadow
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
import androidx.compose.animation.animateContentSize
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.animateScrollBy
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
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.combinedClickable
import androidx.compose.ui.zIndex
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
import androidx.compose.runtime.Stable
import app.parley.android.ui.components.liftsToasts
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
import androidx.compose.foundation.horizontalScroll
import androidx.compose.ui.layout.layout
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
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.ui.composed
import androidx.compose.animation.core.VisibilityThreshold
import androidx.compose.foundation.interaction.collectIsDraggedAsState
import androidx.compose.foundation.gestures.awaitFirstDown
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
import app.parley.android.ui.components.glassSource
import app.parley.android.ui.components.glassTop
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.frosted
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.morphKey
import app.parley.android.ui.nav.Route
import app.parley.android.ui.nav.railKey
import app.parley.android.ui.nav.wholeWindow
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import androidx.lifecycle.repeatOnLifecycle
import uniffi.parley_core.MessageRow
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.animation.togetherWith
import app.parley.android.data.t
import app.parley.android.ui.components.metal
import androidx.compose.foundation.text.appendInlineContent
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.semantics.selected
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.crisp
import kotlin.math.abs
import kotlin.math.roundToInt

private sealed interface Item {
    val key: String

    data class Msg(val m: MessageRow, val run: Run, val time: String) : Item { override val key = m.id }
    data class Day(val label: String, val at: Long) : Item { override val key = "day:$at" }
    /** A call with this person, or in this group, where it rang among the messages (CallRows.kt). */
    data class Call(val call: uniffi.parley_core.CallRow) : Item { override val key = "call:${call.id}" }
    data class Waiting(val count: Int, val first: String) : Item { override val key = "waiting:$first" }
    data object Lock : Item { override val key = "lock" }
    data class KeyChange(val at: Long) : Item { override val key = "keys:$at" }
    /** thread.tsx's "unread messages" line, above the oldest message that was unread when the chat opened. */
    data class Unread(val count: Int) : Item { override val key = "unread" }
}

val REACTIONS = listOf("👍", "❤️", "😂", "😮", "😢", "🙏")

/** How a message's row comes into the chat the first time it draws (messages.tsx `initial`). */
internal enum class Entrance { None, In, Out }

/**
 * Which rows enter, for one open chat: one that arrives while it's open rises in; one of yours still going out flies or
 * rises; everything the chat showed as it opened, or has drawn before (scrolled back into view), simply is there.
 */
@Stable
internal class Arrivals(val flights: Flights) {
    /** Set a couple of frames after the chat first draws: rows drawn before then were there as it opened. */
    var ready = false
    private val seen = HashSet<String>()

    fun entranceOf(m: MessageRow): Entrance {
        if (!seen.add(m.id)) return Entrance.None
        if (!ready) return Entrance.None
        if (m.mine) return if (m.ticks == "sending") Entrance.Out else Entrance.None
        return if (System.currentTimeMillis() - m.createdAt < 60_000) Entrance.In else Entrance.None
    }
}

/**
 * Brings the chat to its foot as the website's thread moves its bubbles (`layout="position"` on the spring): from close by,
 * the rest of the way on the spring; from further, straight there.
 */
internal suspend fun settleToFoot(list: androidx.compose.foundation.lazy.LazyListState) {
    val gap = gapOf(list)
    if (gap == null || gap > list.layoutInfo.viewportSize.height * 1.5f) list.animateScrollToItem(0)
    else if (gap > 0.5f) list.animateScrollBy(-gap, Motion.webSpring)
}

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
    // Whatever is sent from here can be taken back for a few seconds (Moments.kt UndoSend); not what was there when the chat opened.
    val newestRow = messages.lastOrNull()
    val firstSeen = remember(chatId) { arrayOfNulls<String>(1) }
    LaunchedEffect(newestRow?.id) {
        val m = newestRow ?: return@LaunchedEffect
        if (firstSeen[0] == null) { firstSeen[0] = m.id; return@LaunchedEffect }
        if (m.mine && m.kind != "system" && m.kind != "pin" && !m.deleted && repo.chat(chatId) != null && (m.ticks == "sending" || Math.abs(System.currentTimeMillis() - m.createdAt) < 3000)) UndoSend.sent(chatId, m.id, if (m.kind == "text" && !m.viewOnce && !app.parley.android.data.Ledger.isMoney(m)) m.body else null)
    }
    val typingAll by repo.typing.collectAsStateWithLifecycle()
    val typing = typingAll[chatId].orEmpty()
    val preparingAll by repo.preparing.collectAsStateWithLifecycle()
    val preparingHere = preparingAll[chatId] ?: 0
    val context = androidx.compose.ui.platform.LocalContext.current
    // A broadcast list's own thread (broadcast.tsx): what was sent to the list, each person's copy in their own chat.
    val listMode = app.parley.android.ui.chats.Broadcasts.isList(chatId)
    val group = !listMode && chat?.kind != "direct"
    // Who can be named with @ here (everyone else in the group), and whether this person may name everyone (admins).
    val groupInfo = app.parley.android.ui.rememberRead(chatId, group, chats) { if (group) repo.engine.groupInfo(chatId) else null }
    val groupPeople = remember(groupInfo) { groupInfo?.members?.map { it.person }?.filter { !it.isMe }.orEmpty() }
    val iAmAdmin = groupInfo?.iAmAdmin == true
    var replyTo by remember { mutableStateOf<MessageRow?>(null) }
    var editing by remember { mutableStateOf<MessageRow?>(null) }
    var viewing by remember { mutableStateOf<String?>(null) }
    var picked by remember { mutableStateOf<android.net.Uri?>(null) }
    // Photos and videos: one is seen full size before it goes; several go as an album (the photos) and videos of their own.
    var pickedMany by remember { mutableStateOf<List<android.net.Uri>>(emptyList()) }
    // Where the composer's top is in the window: a held message settles back in under it (Lift.floor).
    val composerTop = remember { androidx.compose.runtime.mutableFloatStateOf(Float.NaN) }
    val pick = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.PickMultipleVisualMedia(30)) { uris ->
        if (uris.size == 1) picked = uris[0] else if (uris.size > 1) pickedMany = uris
    }
    val scan = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.StartIntentSenderForResult()) { r ->
        if (r.resultCode != android.app.Activity.RESULT_OK) return@rememberLauncherForActivityResult
        val pdf = com.google.mlkit.vision.documentscanner.GmsDocumentScanningResult.fromActivityResultIntent(r.data)?.pdf?.uri ?: return@rememberLauncherForActivityResult
        val name = (t("media.scan.fileName", "date" to app.parley.android.data.Fmt.date(System.currentTimeMillis())) + ".pdf").replace(Regex("[\\\\/:*?\"<>|]"), "-")
        repo.startDocument(context, chatId, pdf, replyTo?.id, name)
        replyTo = null
    }
    val pickDoc = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            repo.startDocument(context, chatId, uri, replyTo?.id)
            replyTo = null
        }
    }
    // An audio file from the phone, sent to play in the chat (composer.tsx onAudioFile).
    val pickAudio = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            repo.startAudio(context, chatId, uri, replyTo?.id)
            replyTo = null
        }
    }
    // A photo taken now: seen full size in the editor before it goes, as a picked one is.
    val took = remember { arrayOfNulls<android.net.Uri>(1) }
    val camera = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.TakePicture()) { ok -> took[0]?.let { if (ok) picked = it } }
    val shoot = {
        val file = java.io.File(java.io.File(context.cacheDir, "camera").apply { mkdirs() }, "take-${System.currentTimeMillis()}.jpg")
        val uri = androidx.core.content.FileProvider.getUriForFile(context, context.packageName + ".files", file)
        took[0] = uri
        try { camera.launch(uri) } catch (e: Exception) { app.parley.android.ui.components.Toasts.show(t("errors.network")) }
    }
    val askCamera = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.RequestPermission()) { ok ->
        if (ok) shoot() else app.parley.android.ui.components.Toasts.show(t("media.permission.cameraBlocked"))
    }
    // The + menu (composer.tsx): open or not, and the + it grows out of.
    var attachOpen by remember(chatId) { mutableStateOf(false) }
    val plusAt = remember { arrayOfNulls<androidx.compose.ui.layout.LayoutCoordinates>(1) }
    androidx.activity.compose.BackHandler(attachOpen) { attachOpen = false }
    val list = rememberLazyListState()
    val scope = rememberCoroutineScope()
    // Location: the phone's permission first, then the choice of now or live.
    var locationNext by remember { mutableStateOf(false) }
    // The ask it answers (LocationAsk.kt): what is shared goes as a reply to it.
    var answering by remember { mutableStateOf<String?>(null) }
    // Share ETA (EtaShare.kt) waiting for the phone's location to be allowed, and the sheet opened to say where.
    var etaNext by remember { mutableStateOf<(() -> Unit)?>(null) }
    var onWay by remember { mutableStateOf(false) }
    val askWhere = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.RequestMultiplePermissions()) { got ->
        val eta = etaNext
        etaNext = null
        if (got.values.any { it }) { if (eta != null) eta() else locationNext = true } else app.parley.android.ui.components.Toasts.show(t("thread.native.needLocation"))
    }
    LaunchedEffect(locationNext) {
        if (!locationNext) return@LaunchedEffect
        locationNext = false
        locationSheet(context, chatId, answering, onWay)
        answering = null
        onWay = false
    }
    // When the other person's safety number changed (their devices' keys), looked at again as the chat opens. Off with
    // Security notifications off, as on the website.
    val other = chat?.otherId?.takeIf { chat.kind == "direct" }
    // A chat with a business: its public card (the greeting, the away note); and whether this account is one (quick replies).
    val meNow by repo.me.collectAsStateWithLifecycle()
    val partnerBusiness = remember(other, meNow, chat?.lastAt) { other?.takeIf { it != meNow?.id }?.let { businessOf(it) } }
    val iAmBusiness = remember(meNow) { !listMode && runCatching { org.json.JSONObject(repo.engine.single("me")).optJSONObject("business") != null }.getOrDefault(false) }
    val blist by androidx.compose.runtime.produceState<org.json.JSONObject?>(null, meNow, chats) { if (listMode) value = app.parley.android.ui.chats.Broadcasts.of(chatId) }
    // Search in this chat: matches newest first; up goes to older ones.
    var searching by rememberSaveable(chatId) { mutableStateOf(false) }
    var query by rememberSaveable(chatId) { mutableStateOf("") }
    var found by remember { mutableStateOf(emptyList<MessageRow>()) }
    // thread.tsx search: the chat shows only what matches the words and the kind picked (media, links, docs, audio).
    var searchKind by rememberSaveable(chatId) { mutableStateOf("all") }
    LaunchedEffect(searching, query) {
        if (!searching || query.isBlank()) { found = emptyList(); return@LaunchedEffect }
        delay(160)
        found = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) { repo.engine.searchChat(chatId, query) }
    }
    val alerts = repo.settings.collectAsStateWithLifecycle().value.optBoolean("securityAlerts", true)
    var keyChanges by remember(chatId) { mutableStateOf(emptyList<Long>()) }
    LaunchedEffect(other, alerts) {
        if (other == null || !alerts) { keyChanges = emptyList(); return@LaunchedEffect }
        keyChanges = repo.engine.keyNotices(other)
        repo.engine.checkDevices(listOf(other))
        keyChanges = repo.engine.keyNotices(other)
    }
    // A message sent to a list shows how far the slowest copy has got (lib/groups.ts broadcastTicks).
    val listed = remember(messages) { if (listMode) messages.map { if (it.mine) it.copy(ticks = app.parley.android.ui.chats.Broadcasts.ticksOf(it)) else it } else messages }
    // Closed, the search takes what it found away with it as it starts back, not once it is gone: the whole chat is there under it at
    // once, where it was before.
    var findLeaving by remember(chatId) { mutableStateOf(false) }
    val filtering = searching && !findLeaving && (query.isNotBlank() || searchKind != "all")
    val shownMessages = remember(listed, filtering, found, searchKind, query) {
        if (!filtering) listed
        else {
            val ids = if (query.isNotBlank()) found.map { it.id }.toHashSet() else null
            listed.filter { (ids == null || it.id in ids) && searchKindMatches(it, searchKind) }
        }
    }
    // thread.tsx unreadAnchor: how many were unread as the chat opened (read the moment it shows, so kept from then), and
    // the oldest of them, others' messages only. Fixed for as long as the chat is open, as new ones arrive under it.
    val unreadAtOpen = remember(chatId, chat != null) { chat?.unread ?: 0 }
    val unreadAnchor = remember(chatId, unreadAtOpen, messages.isNotEmpty()) {
        if (unreadAtOpen <= 0) null
        else messages.filter { !it.mine && it.kind != "system" && it.kind != "pin" }.let { o -> o.getOrNull((o.size - unreadAtOpen).coerceAtLeast(0))?.id }
    }
    // Read again when anything in the account changes; a chat with none reads as the same empty list, so nothing is laid out again.
    val tick = app.parley.android.ui.changedTick()
    val callsHere = app.parley.android.ui.rememberRead(tick, chat?.id) { chat?.takeIf { !listMode }?.let { callsOf(it, repo.engine.calls()) } ?: emptyList() }
    val items = remember(shownMessages, keyChanges, unreadAnchor, filtering, callsHere) { buildItems(shownMessages, keyChanges, if (filtering) null else unreadAnchor, unreadAtOpen, if (filtering) emptyList() else callsHere, all = messages.size < limit) }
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
        if (messages.size >= limit) limit += 300
        // Asked again while the top is still in sight: with no connection just then, the older ones come once there is one.
        else while (more) { more = repo.engine.loadOlder(chatId); app.parley.android.data.rest(2_500) }
    }

    // Jumping to a message (starred, found): more history is read in until it's there, then it's brought to the middle and
    // lit for a moment.
    var target by remember { mutableStateOf<String?>(null) }
    var flash by remember { mutableStateOf<String?>(null) }
    val jumpTo = { id: String ->
        val pos = repo.engine.position(chatId, id)
        if (pos == null) app.parley.android.ui.components.Toasts.show(t("thread.native.notHere"))
        else {
            if (pos + 40 > limit) limit = pos + 120
            target = id
        }
    }
    // Someone has just asked how far away you are: Share ETA under their message.
    val etaAsk = remember(messages, typing.isNotEmpty()) { if (typing.isEmpty() && chat != null && !chat.exited && !listMode) askedJustNow(messages, System.currentTimeMillis()) else null }
    val lead = (if (typing.isNotEmpty()) 1 else 0) + (if (etaAsk != null) 1 else 0) + (if (preparingHere > 0) 1 else 0)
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

    // Opening with unread messages: the line and the first of them come into view (thread.tsx's jump to the first unread),
    // the newest still below. Once, as the chat opens.
    var unreadShown by remember(chatId) { mutableStateOf(false) }
    LaunchedEffect(items, unreadAnchor) {
        if (unreadShown || unreadAnchor == null) return@LaunchedEffect
        val at = items.indexOfFirst { it is Item.Unread }
        if (at < 0) return@LaunchedEffect
        unreadShown = true
        val h = list.layoutInfo.viewportSize.height
        list.scrollToItem(at + lead, -(h * 62 / 100))
    }

    // thread.tsx pick: messages selected (Select in a message's menu), a tap toggling each; the bar at the foot acts on them.
    var choosing by remember(chatId) { mutableStateOf<List<String>?>(null) }
    androidx.activity.compose.BackHandler(choosing != null) { choosing = null }
    // One clock for all of choosing (SelectBar.kt): the circles, the header giving way and the bar over the message box, in and out.
    val sel = animateFloatAsState(if (choosing != null) 1f else 0f, Motion.springOf(0.32f), label = "choosing")
    val selK = remember(sel) { { sel.value.coerceIn(0f, 1f) } }
    val selShown by remember(sel) { derivedStateOf { sel.value > 0.002f } }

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
    val seek = remember(chatId) { androidx.compose.runtime.mutableFloatStateOf(0f) }
    val swapIn = remember(chatId) { Animatable(1f) }
    val beforeFind = remember(chatId) { intArrayOf(-1, 0) }
    var wasFiltering by remember(chatId) { mutableStateOf(filtering) }
    if (filtering != wasFiltering) {
        wasFiltering = filtering
        if (filtering) { beforeFind[0] = list.firstVisibleItemIndex; beforeFind[1] = list.firstVisibleItemScrollOffset }
        else if (beforeFind[0] >= 0) { list.requestScrollToItem(beforeFind[0], beforeFind[1]); beforeFind[0] = -1 }
    }
    LaunchedEffect(filtering) {
        if (!searching || SendFlight.still) return@LaunchedEffect
        swapIn.snapTo(0f); swapIn.animateTo(1f, androidx.compose.animation.core.tween(240, easing = Motion.Ease))
    }
    val newest = messages.lastOrNull()?.id
    val flights = remember(chatId) { Flights() }
    val arrivals = remember(chatId) { Arrivals(flights) }
    LaunchedEffect(arrivals) { repeat(3) { androidx.compose.runtime.withFrameNanos { } }; arrivals.ready = true }
    SendFlight.still = app.parley.android.ui.theme.LocalReduceMotion.current
    LaunchedEffect(newest) {
        if (newest == null) return@LaunchedEffect
        val last = messages.lastOrNull()
        // A message of yours in the air carries the chat itself; from far back, the chat first goes to its foot so its row draws.
        if (last?.mine == true && last.ticks == "sending" && SendFlight.busy(chatId)) {
            if (gapOf(list) == null) list.scrollToItem(0)
            return@LaunchedEffect
        }
        if (list.firstVisibleItemIndex <= 2 || last?.mine == true) settleToFoot(list)
    }
    // The typing bubble (and a send being prepared) comes in at the foot: a chat sitting there moves up to show it.
    LaunchedEffect(typing.isNotEmpty(), preparingHere > 0) {
        if (list.firstVisibleItemIndex <= 1 && !flights.any) settleToFoot(list)
    }

    // Who is typing, kept while their bubble draws back in after they stop.
    var typer by remember(chatId) { mutableStateOf<Typer?>(null) }
    LaunchedEffect(typing) {
        val (id, kind) = typing.entries.firstOrNull()?.toPair() ?: return@LaunchedEffect
        val p = repo.person(id)
        typer = Typer(id, kind, p?.name, p?.hue ?: 0, p?.photo ?: "")
    }
    val typingLine = app.parley.android.ui.chats.activityLine(typing.mapNotNull { (id, kind) -> repo.person(id)?.name?.substringBefore(' ')?.let { it to kind } }, !group, list = false)?.second.orEmpty()
    // A photo on its way up is told to the other side as it goes (protocol.ts "sendingPhoto").
    LaunchedEffect(preparingHere > 0) {
        if (preparingHere <= 0) return@LaunchedEffect
        try { while (true) { repo.engine.typing(chatId, "sendingPhoto"); delay(2500) } } finally { repo.typing(chatId, false) }
    }

    // The quoted messages' colour and picture, from the messages here (a reply carries only the name and words).
    val byId = remember(messages) { messages.associateBy { it.id } }
    // Who has answered each "where are you", and how to answer one.
    val asks = remember(messages, chat?.kind, chat?.name) {
        LocationAsks(messages.filter { it.kind == "location" && it.reply != null }.groupBy { it.reply!!.messageId }, if (chat?.kind == "direct") chat?.name else null) { id ->
            answering = id
            if (app.parley.android.data.Where.allowed(context)) locationNext = true
            else askWhere.launch(arrayOf(android.Manifest.permission.ACCESS_FINE_LOCATION, android.Manifest.permission.ACCESS_COARSE_LOCATION))
        }
    }
    val bills = remember(messages) { paymentsIn(messages) }
    val book = app.parley.android.ui.money.rememberBook(messages)
    // Days, from the newest item to the oldest: which day each row of the list belongs to (for the label that floats at the top).
    val dayOf = remember(items) {
        val out = arrayOfNulls<Item.Day>(items.size)
        var cur: Item.Day? = null
        for (i in items.indices.reversed()) {
            val it = items[i]
            if (it is Item.Day) cur = it
            out[i] = cur
        }
        out
    }
    val dayTops = remember(chatId) { androidx.compose.runtime.mutableStateMapOf<Long, Float>() }
    // Messages that came in below while scrolled up: counted on the way-down key.
    var below by remember(chatId) { mutableStateOf(0) }
    val away by remember { derivedStateOf { list.firstVisibleItemIndex > 1 || list.firstVisibleItemScrollOffset > 400 } }
    LaunchedEffect(away) { if (!away) below = 0 }
    // A call just logged comes in at the foot too: seen, unless the person has scrolled away.
    val lastCall = callsHere.maxByOrNull { it.at }?.id
    val callsSeen = remember(chatId) { arrayOf(lastCall) }
    LaunchedEffect(lastCall) {
        if (lastCall == null || lastCall == callsSeen[0]) return@LaunchedEffect
        callsSeen[0] = lastCall
        if (list.firstVisibleItemIndex <= 2) { delay(60); settleToFoot(list) }
    }
    LaunchedEffect(newest) { if (away && messages.lastOrNull()?.mine == false) below += 1 }

    // The chat's theme (thread.tsx): its background over the paper, and its sent bubbles in their colour (bubbleColourStyle) or
    // in the theme's tint ("Match theme", bubbleAccentStyle).
    val themeSettings by repo.settings.collectAsStateWithLifecycle()
    val wallId = Wallpapers.chatWallpaper(chat?.rawJson, themeSettings)
    val bubbleChoice = Wallpapers.chatBubble(chat?.rawJson, themeSettings)
    val photoHue by androidx.compose.runtime.produceState<Int?>(null, wallId, bubbleChoice) { value = if (bubbleChoice == "auto") Wallpapers.photoHue(wallId) else null }
    val basePalette = P.colors
    // The Plus bubble style (soft, glass, pill, sticker, pop): its finish on the sent colour, and its shape on every bubble.
    val bubbleStyle = bubbleShapeOf(bubbleChoice)
    val themed = remember(basePalette, bubbleChoice, wallId, photoHue) { bubbleStyled(Wallpapers.bubblePalette(basePalette, bubbleChoice, wallId, photoHue), bubbleStyle) }
    val selfThread = chat?.kind == "direct" && chat.memberIds.all { it == repo.me.value?.id }
    androidx.compose.runtime.CompositionLocalProvider(app.parley.android.ui.theme.LocalPalette provides easedBubbles(themed, bubbleStyle), LocalBubbleStyle provides bubbleStyle, LocalNoTicks provides selfThread) {
    BoxWithConstraints(Modifier.fillMaxSize().ground(P.colors).chatPaper()) {
        val wallBehind = app.parley.android.ui.components.rememberGlassSource(P.colors.background)
        val listBehind = app.parley.android.ui.components.rememberGlassSource()
        val behind = app.parley.android.ui.components.rememberGlassSources(wallBehind, listBehind)
        val wallTone = Wallpapers.topTone(wallId)
        Box(Modifier.fillMaxSize().glassSource(wallBehind)) { Wallpapers.Layer(wallId) }
        // Beside the tabs' strip the wallpaper goes on under it; everything else stops short of it.
        val strip = if (app.parley.android.ui.nav.LocalStrip.current) app.parley.android.ui.nav.RailWidth else 0.dp
        app.parley.android.ui.components.GlassOver(behind) { Box(Modifier.fillMaxSize().padding(end = strip)) {
        // thread.tsx: a bubble is at most 86% of the chat's width inside its 12 a side.
        // On a tablet a bubble keeps to a comfortable reading width (as WhatsApp's do) rather than 84% of a wide pane.
        val bubbleMax = minOf((this@BoxWithConstraints.maxWidth - strip - 24.dp) * 0.86f, 460.dp)
        val density = androidx.compose.ui.platform.LocalDensity.current
        val latest = androidx.compose.runtime.rememberUpdatedState(byId)
        val chatKeys = androidx.compose.ui.platform.LocalSoftwareKeyboardController.current
        val chatFocus = androidx.compose.ui.platform.LocalFocusManager.current
        // Held, whatever kind of message it is: choosing, with that one ticked. The keys go, so the bar has their place.
        val holdMessage = { m: MessageRow ->
            chatFocus.clearFocus()
            chatKeys?.hide()
            choosing = listOf(m.id)
        }
        val settingsNow by repo.settings.collectAsStateWithLifecycle()
        val quickChoice = settingsNow.optString("quickSwipe").ifEmpty { "forward" }
        // Settings > Chats > Quick action: what pulling a message the other way does (thread.tsx quickOn).
        val quickOn = { m: MessageRow ->
            when (repo.settings.value.optString("quickSwipe").ifEmpty { "forward" }) {
                "forward" -> nav.push(Route.Forward(m.id))
                "star" -> repo.star(m.id, !m.starred)
                "react" -> repo.react(m.id, "\u2764\uFE0F")
                "copy" -> copyWords(m.body)
            }
        }
        val itemsOf = { m: MessageRow ->
            val pinnedNow = pins.any { it.id == m.id }
            if (listMode) listItems(m, blist) else messageItems(m, chat, pinnedNow, group,
                reply = { replyTo = m },
                edit = { editing = m; replyTo = null },
                forward = { nav.push(Route.Forward(m.id)) },
                info = { nav.push(Route.MessageInfo(chatId, m.id)) },
                privately = { scope.launch { try { nav.toThread(repo.engine.openDirect(m.senderId)) } catch (e: Exception) {} } },
                pin = { if (pinnedNow) { repo.scope.launch { repo.tried { repo.engine.pinMessage(chatId, m.id, false, "") } } } else askPin(chatId, m.id) { pinShown = 0 } },
                react = { reactSheet { e -> repo.react(m.id, e) } },
                select = { holdMessage(m) },
                admin = iAmAdmin,
            )
        }
        // Tapped: it comes to the middle of the screen over the chat out of focus, its quick reactions over it and its menu under it.
        val tapMessage = { m: MessageRow, home: () -> androidx.compose.ui.geometry.Rect?, face: @Composable () -> Unit ->
            chatFocus.clearFocus()
            chatKeys?.hide()
            val quiet = listMode || chat?.exited == true || m.ticks == "sending" || m.ticks == "failed"
            app.parley.android.ui.components.Menus.show(
                app.parley.android.ui.components.MenuSpec(
                    itemsOf(m),
                    anchor = home(),
                    lift = app.parley.android.ui.components.Lift(m.id, home, face),
                    top = if (quiet) null else ({
                        val live = latest.value[m.id] ?: m
                        val mineNow = live.reactions.firstOrNull { it.mine }?.emoji
                        ReactionBar(mineNow, onMore = { app.parley.android.ui.components.Menus.close(); reactSheet { e -> repo.react(m.id, e) } }) { e ->
                            repo.react(m.id, if (mineNow == e) "" else e)
                            scope.launch { delay(160); app.parley.android.ui.components.Menus.close() }
                        }
                    }),
                ),
            )
        }
        // The choice as it was while it goes away, so its count and keys leave as they were.
        val lastPicks = remember { arrayOf(emptyList<String>()) }
        choosing?.let { lastPicks[0] = it }
        val picksNow = choosing ?: lastPicks[0]
        // How tall the foot is (the box, and the dock or the keys under it), read only where it is laid out or drawn: the dock
        // and the keys moving lay the list out again, frame by frame, without composing the chat again.
        val dockH = remember { androidx.compose.runtime.mutableIntStateOf(0) }
        // What stands under the box just now (the dock, or the system bar the keys haven't covered yet), read live: the foot's own
        // measured height is a frame behind, and the messages hopped by the bar's height as the keys came up over it.
        val dockFloor = remember { DockFloor() }
        // The scam warning's card, which the messages start under.
        val riskPx = remember { androidx.compose.runtime.mutableIntStateOf(0) }
        val status = app.parley.android.ui.components.pageTop()
        // The header floats over the messages; they start under it (--head-h), and under the pinned bar when there is one.
        // The Plus "Portrait" chat style (portrait-head.tsx): the header as a portrait over the wallpaper, taller than the bar.
        // Coming back out of a search it is already the header that fades in: it was the ordinary one until the search had gone.
        val portrait = themeSettings.optString("chatStyle") == "portrait" && !listMode && (!searching || findLeaving)
        val headH = status + if (searching) 114.dp else if (portrait) 154.dp else 63.dp
        // The list's own room at the top goes with the search as it opens and shuts, frame by frame.
        // Whether a message has just come or gone, for the rest to close round it.
        val closing = remember { androidx.compose.runtime.mutableStateOf(false) }
        val keysNow = remember(items) { items.map { it.key } }
        val keysWere = remember { arrayOf(keysNow) }
        // (Not for one flying in from the box: its flight carries the chat itself, and slid as well, everything in it dipped and came back up.)
        if (keysWere[0] != keysNow) { closing.value = keysNow.size < keysWere[0].size || !SendFlight.busy(chatId); keysWere[0] = keysNow }
        LaunchedEffect(keysNow) { delay(480); closing.value = false }
        val portraitOn = themeSettings.optString("chatStyle") == "portrait" && !listMode
        val bands = if (pins.isNotEmpty() && !searching) 58.dp else 0.dp
        val keysInsets = androidx.compose.foundation.layout.WindowInsets.Companion.ime
        val keysPx: () -> Int = remember(keysInsets, density) { { keysInsets.getBottom(density) } }
        Box(Modifier.fillMaxSize().imePadding()) {
            val myId = repo.me.value?.id
            val canEvent = chat?.kind == "group" || (chat?.kind == "direct" && chat.otherId != myId)
            val chipOpen: (MessageRow, Chip) -> Unit = { m, chip ->
                val ch = chat
                if (ch != null) when (chip) {
                    is Chip.When -> remindSheet(m, ch, suggested = chip.at, onEvent = if (canEvent) ({ eventSheet(chatId, m.body.replace(Regex("\\s+"), " ").trim().take(80), chip.at) }) else null)
                    is Chip.Money -> moneySheet(chip, if (m.mine) myId.orEmpty() else m.senderId, if (m.mine) "" else m.senderName)
                }
            }
            androidx.compose.runtime.CompositionLocalProvider(LocalLocationAsks provides asks, LocalBills provides bills, app.parley.android.ui.money.LocalBook provides book, LocalFind provides if (searching && !findLeaving) query else "", LocalChipOpen provides chipOpen, LocalTrustLinks provides (chat?.screen.isNullOrEmpty())) {
                // What the glass looks through to is never drawn as that glass.
                app.parley.android.ui.components.GlassOver(null) { androidx.compose.runtime.CompositionLocalProvider(LocalWall provides wallBehind) { Box(Modifier.fillMaxSize().glassSource(listBehind)) {
                LazyColumn(
                    state = list,
                    reverseLayout = true,
                    // A short chat starts at the top, under the header, as the website's does; a long one is held to its foot.
                    verticalArrangement = Arrangement.Top,
                    modifier = Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = swapIn.value }.underKeys(keysPx).then(if (portrait) Modifier.portraitFade(headH) else Modifier.glassTop(P.colors, wash = 0.2f) { (status + 58.dp).toPx() }),
                    contentPadding = remember(status, portraitOn, pins.isNotEmpty(), density) { FootPadding({ val k = seek.floatValue; val rest = if (portraitOn) 154f else 63f; status + (rest + (112f - rest) * k + (if (pins.isNotEmpty()) 58f * (1f - k) else 0f)).dp + with(density) { riskPx.intValue.toDp() } }, dockH, density, 12.dp) { keysPx() + dockFloor.below() } },
                ) {
                    typer?.let { ty -> item(key = "typing", contentType = "typing") { TypingBubble(chatId, typing.isNotEmpty(), ty, typingLine, group) { if (typing.isEmpty()) typer = null } } }
                    if (etaAsk != null) item(key = "eta", contentType = "eta") {
                        EtaShareRow(etaAsk, messages, group, allow = { go ->
                            if (app.parley.android.data.Where.allowed(context)) go()
                            else { etaNext = go; askWhere.launch(arrayOf(android.Manifest.permission.ACCESS_FINE_LOCATION, android.Manifest.permission.ACCESS_COARSE_LOCATION)) }
                        }) {
                            answering = null; onWay = true
                            locationNext = true
                        }
                    }
                    if (preparingHere > 0) item(key = "preparing", contentType = "preparing") { PreparingRow(preparingHere) }
                    items(items, key = { it.key }, contentType = { it::class }) { item ->
                        // A message going (deleted for me) fades as the ones round it close the gap, rather than the chat
                        // jumping; what comes in keeps its own entrance (no fade here).
                        // A card that grows where it stands (a song played, a bill paid) isn't slid as it does: in a list built from its
                        // foot its own growth reads as a move, and it went over the message above it.
                        val grows = item is Item.Msg && (item.m.metaJson.contains("\"song\"") || item.m.metaJson.contains("\"bill\""))
                        Slot(still = searching || grows, closing = closing) {
                        when (item) {
                            is Item.Msg -> if (item.m.kind == "system" && boardLine(item.m) && chat?.let { hasBoard(it) } == true) BoardLine(item.m) { app.parley.android.ui.chats.BoardOverlay.show(item.m.chatId) } else if (item.m.kind == "system") SystemLine(item.m.body) else if (item.m.kind == "pin") PinLine(item.m) { jumpTo(it) } else {
                                val r = item.m.reply
                                val quoted = r?.let { byId[it.messageId] }
                                MessageLine(
                                    item, group, bubbleMax, flash == item.m.id, pins.any { it.id == item.m.id },
                                    quoteHue = when { r == null -> 0; r.mine -> 0; quoted != null -> quoted.senderHue; else -> chat?.hue ?: 0 },
                                    quoteThumb = quoted,
                                    onReply = { replyTo = item.m }, onHold = { holdMessage(item.m) }, onTap = { home, face -> tapMessage(item.m, home, face) }, onRetry = { repo.retry(item.m.id) }, onOpenMedia = { viewing = it },
                                    quick = quickFor(quickChoice, item.m, chat, listMode), onQuick = { quickOn(item.m) },
                                    onJump = { r?.let { jumpTo(it.messageId) } },
                                    onPerson = { nav.push(Route.Person(item.m.senderId)) },
                                    pickShown = selShown, pickK = selK,
                                    picking = choosing != null, isPicked = choosing?.contains(item.m.id) == true,
                                    onPick = { choosing = choosing?.let { p -> (if (item.m.id in p) p - item.m.id else p + item.m.id).ifEmpty { null } } },
                                    arrivals = arrivals,
                                )
                            }
                            is Item.Day -> DayLabel(item.label, Modifier.onGloballyPositioned { dayTops[item.at] = it.positionInRoot().y }) { dayTops.remove(item.at) }
                            is Item.Call -> CallLine(item.call, group)
                            is Item.Waiting -> WaitingCard(item.count) { messages.filter { it.waiting && !it.mine }.takeLast(20).map { it.id } }
                            is Item.Unread -> UnreadLine(item.count, if (item.count >= SUMMARY_FROM) ({ showSummary(item.count, messages, unreadAnchor, meNow?.name ?: "", chat?.kind != "direct", jumpTo) }) else null)
                            Item.Lock -> if (listMode) Column(Modifier.fillMaxWidth().padding(horizontal = 12.dp)) {
                                app.parley.android.ui.chats.BroadcastNote(blist)
                                if (messages.isEmpty()) app.parley.android.ui.components.EmptyState(app.parley.android.ui.components.Art.Broadcast, t("groups.broadcast.emptyTitle"), t("groups.broadcast.emptyText"), compact = true)
                            } else Column(Modifier.fillMaxWidth(), horizontalAlignment = Alignment.CenterHorizontally) {
                                // Searching the chat, only messages show: the card about the chat steps aside.
                                app.parley.android.ui.components.Folds(!searching || findLeaving) {
                                    IntroCard(chat) { other?.let { nav.push(Route.Person(it)) } ?: chat?.let { if (it.kind == "group") nav.push(Route.GroupInfo(it.id)) } }
                                }
                                // The history with this person brought in from another app (imported-earlier.tsx).
                                other?.let { o -> app.parley.android.ui.settings.ImportedEarlier(o) { id -> nav.push(Route.ImportedChat(id)) } }
                                // A group moved here from another app (the group-move kit): its chat from before.
                                if (chat?.kind == "group") app.parley.android.ui.settings.ImportedEarlier(chat.id) { id -> nav.push(Route.ImportedChat(id)) }
                                // A business's greeting, at the top of a new chat with it until the business has written in it.
                                val pb = partnerBusiness
                                if (pb != null && chat?.blocked != true && !searching && messages.none { it.senderId == other && it.kind != "system" && it.kind != "call" }) {
                                    val p = other?.let { repo.person(it) }
                                    Box(Modifier.padding(horizontal = 16.dp, vertical = 8.dp)) { GreetingCard(p?.name ?: chat?.name ?: "", p?.hue ?: 0, p?.photo ?: "", pb) }
                                }
                            }
                            is Item.KeyChange -> KeyChangeLine((chat?.name ?: "").substringBefore(' ')) { other?.let { nav.push(Route.SafetyNumber(it)) } }
                        }
                        }
                    }
                } } } }
            }
            // The day's label floats at the top while the chat is scrolled, then fades once it stops (thread.tsx settleDays).
            val stuckAt = headH + bands + 8.dp
            val stuckPx = with(density) { stuckAt.toPx() }
            // Only while the person scrolls (a fling's glide counts): not as the chat opens at its newest message, nor as it
            // glides down under a message just sent. Moved by anything else, a label stuck at the top goes at once.
            var moving by remember { mutableStateOf(false) }
            val dragged by list.interactionSource.collectIsDraggedAsState()
            var byHand by remember { mutableStateOf(false) }
            LaunchedEffect(dragged) { if (dragged) byHand = true }
            LaunchedEffect(list.isScrollInProgress, byHand) {
                if (list.isScrollInProgress) { if (byHand) moving = true else moving = false }
                else { if (moving) delay(1200); moving = false; byHand = false }
            }
            val topDay by remember(dayOf) {
                derivedStateOf {
                    val top = list.layoutInfo.visibleItemsInfo.maxOfOrNull { it.index } ?: return@derivedStateOf null
                    dayOf.getOrNull(top - lead)
                }
            }
            val day = topDay
            val stuck = moving && day != null && (dayTops[day.at]?.let { it <= stuckPx } ?: true)
            val stuckAlpha by animateFloatAsState(if (stuck) 1f else 0f, androidx.compose.animation.core.tween(300), label = "stuckDay")
            var shownDay by remember { mutableStateOf("") }
            if (stuck && day != null) shownDay = day.label
            if (stuckAlpha > 0f) Box(Modifier.fillMaxWidth().padding(top = stuckAt).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = stuckAlpha }, contentAlignment = Alignment.TopCenter) { DayPill(shownDay) }

            // Back to the newest message, with how many new ones are waiting below (thread.tsx).
            AnimatedVisibility(
                away && !searching,
                Modifier.align(Alignment.BottomEnd).padding(end = 14.dp).offset { androidx.compose.ui.unit.IntOffset(0, -(dockH.intValue + dockFloor.below() + 10.dp.roundToPx())) },
                enter = fadeIn(Motion.webSpring) + scaleIn(Motion.webSpring, initialScale = 0.6f) + androidx.compose.animation.slideInVertically(Motion.springOf(0.28f)) { (12 * density.density).toInt() },
                exit = fadeOut(Motion.webSpring) + scaleOut(Motion.webSpring, targetScale = 0.6f) + androidx.compose.animation.slideOutVertically(Motion.springOf(0.28f)) { (12 * density.density).toInt() },
            ) {
                Box {
                    val shape = CircleShape
                    Box(
                        Modifier.size(44.dp)
                            .liquidGlass(P.colors, shape)
                            .semantics { contentDescription = t("thread.scrollDown"); role = androidx.compose.ui.semantics.Role.Button }
                            .press(scaleTo = 0.96f) { scope.launch { list.animateScrollToItem(0) } },
                        contentAlignment = Alignment.Center,
                    ) { Icon(Lucide.chevronDown, P.colors.foreground, size = 22.dp, stroke = 1.9f) }
                    if (below > 0) Box(
                        Modifier.align(Alignment.TopEnd).offset(x = 4.dp, y = (-6).dp).height(20.dp).widthIn(min = 20.dp)
                            .border(2.dp, P.colors.background, CircleShape).padding(2.dp).clip(CircleShape).background(P.colors.badge).padding(horizontal = 4.dp),
                        contentAlignment = Alignment.Center,
                    ) { Txt(app.parley.android.data.Fmt.number(below), P.type.caption.copy(fontSize = 11.sp, lineHeight = 13.sp), color = P.colors.badgeText, weight = FontWeight.Bold) }
                }
            }

            // Photos and videos sent straight from the dock's gallery: one on its own as what it is, several together as one album. (A
            // broadcast list takes photos only.)
            val sendPicked: (List<android.net.Uri>, String) -> Unit = { uris, caption ->
                val reply = replyTo?.id
                replyTo = null
                val isVideo = { u: android.net.Uri -> context.contentResolver.getType(u)?.startsWith("video/") == true }
                val go = if (listMode) uris.filterNot(isVideo) else uris
                if (go.size < uris.size) app.parley.android.ui.components.Toasts.show(t("groups.broadcast.kinds"))
                when {
                    go.size > 1 -> repo.startAlbum(context, chatId, go, caption, reply)
                    go.isEmpty() -> {}
                    isVideo(go[0]) -> repo.startVideo(context, chatId, go[0], caption, reply)
                    else -> repo.scope.launch { if (!repo.sendPhoto(context, chatId, go[0], caption, reply)) app.parley.android.ui.components.Toasts.show(t("errors.media.uploadFailed")) }
                }
                if (!SendFlight.armed(chatId)) scope.launch { settleToFoot(list) }
            }
            androidx.compose.runtime.DisposableEffect(chatId) {
                StagedMedia.send[chatId] = { uris, caption -> sendPicked(uris, caption) }
                onDispose { StagedMedia.send.remove(chatId) }
            }
            // What the + offers (composer.tsx allItems): a broadcast list sends photos and videos only.
            val meId = meNow?.id
            val payable = chat?.kind == "group" || (chat?.kind == "direct" && chat.otherId != meId)
            val attachItems = buildList {
                // Picked in the dock and sent with its Send: they go as they are, with no editor in between.
                // Picked in the dock's gallery, they wait in the box for words to go with them (StagedMedia), as WhatsApp does.
                add(AttachItem("gallery", t("media.attach.gallery"), Lucide.images, onPicked = { uris -> StagedMedia.add(chatId, uris); ComposerWords.focus[chatId]?.invoke() }) { pick.launch(androidx.activity.result.PickVisualMediaRequest(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia.ImageAndVideo)) })
                add(AttachItem("camera", t("media.attach.camera"), Lucide.camera) {
                    if (androidx.core.content.ContextCompat.checkSelfPermission(context, android.Manifest.permission.CAMERA) == android.content.pm.PackageManager.PERMISSION_GRANTED) shoot()
                    else askCamera.launch(android.Manifest.permission.CAMERA)
                })
                // (With yourself there is nobody to share where you are with, or to ask.)
                val alone = chat?.kind == "direct" && chat.otherId == meId
                if (!alone) add(AttachItem("location", t("thread.preview.location"), Lucide.mapPin) {
                    answering = null
                    if (app.parley.android.data.Where.allowed(context)) locationNext = true
                    else askWhere.launch(arrayOf(android.Manifest.permission.ACCESS_FINE_LOCATION, android.Manifest.permission.ACCESS_COARSE_LOCATION))
                })
                if (!alone) add(AttachItem("askLocation", t("thread.askLocation.menu"), Lucide.locateFixed) {
                    try { repo.engine.sendKind(chatId, "text", t("thread.askLocation.body"), "{\"locAsk\":1}", null) } catch (e: Exception) { app.parley.android.ui.components.Toasts.show(t("errors.network")) }
                })
                add(AttachItem("contact", t("thread.preview.contact"), Lucide.contact) {
                    val reply = replyTo?.id
                    app.parley.android.ui.components.PersonPicker.show(t("thread.contactSheet.title")) { p ->
                        try { repo.engine.sendKind(chatId, "contact", "", org.json.JSONObject().put("contactId", p.id).toString(), reply) } catch (e: Exception) { app.parley.android.ui.components.Toasts.show(t("errors.network")) }
                    }
                    replyTo = null
                })
                add(AttachItem("document", t("thread.preview.document"), Lucide.fileText) { pickDoc.launch(arrayOf("*/*")) })
                // doc-scanner.tsx: the pages photographed, squared up and sent as one PDF, "Scan <date>".
                add(AttachItem("scan", t("media.attach.scan"), Lucide.scanLine) {
                    val activity = generateSequence(context) { (it as? android.content.ContextWrapper)?.baseContext }.filterIsInstance<android.app.Activity>().firstOrNull()
                    val options = com.google.mlkit.vision.documentscanner.GmsDocumentScannerOptions.Builder()
                        .setGalleryImportAllowed(true).setPageLimit(24)
                        .setResultFormats(com.google.mlkit.vision.documentscanner.GmsDocumentScannerOptions.RESULT_FORMAT_PDF)
                        .setScannerMode(com.google.mlkit.vision.documentscanner.GmsDocumentScannerOptions.SCANNER_MODE_FULL).build()
                    if (activity == null) app.parley.android.ui.components.Toasts.show(t("errors.network"))
                    else com.google.mlkit.vision.documentscanner.GmsDocumentScanning.getClient(options).getStartScanIntent(activity)
                        .addOnSuccessListener { sender -> scan.launch(androidx.activity.result.IntentSenderRequest.Builder(sender).build()) }
                        .addOnFailureListener { app.parley.android.ui.components.Toasts.show(t("errors.network")) }
                })
                add(AttachItem("audio", t("media.attach.audio"), Lucide.headphones) { pickAudio.launch(arrayOf("audio/*")) })
                add(AttachItem("poll", t("thread.preview.poll"), Lucide.chartColumn) { pollSheet(chatId) })
                if (payable) add(AttachItem("bill", t("thread.bill.menu"), Lucide.receipt) { billSheet(chatId, chat?.memberIds.orEmpty()) })
                if (payable) add(AttachItem("event", t("media.attach.event"), Lucide.calendarDays) { eventSheet(chatId) })
                if (iAmBusiness) add(AttachItem("catalogue", t("thread.business.attach"), Lucide.shoppingBag) { sendItemSheet(nav, chatId, replyTo?.id); replyTo = null })
                add(AttachItem("schedule", t("thread.schedule.menu"), Lucide.clock3) {
                    scheduleFromMenu(chatId, chat?.kind == "direct" && chat.otherId != meId, replyTo?.id) { replyTo = null }
                })
            }
            // A verified contact's new safety number holds the message box until it is checked (Safety > Hold messages).
            val heldBy = heldNumber(other.takeIf { !listMode && chat?.kind == "direct" && it != meId }, settingsNow.optBoolean("verifiedHold"), keyChanges.size)
            // The camera of a round video message, over the chat and under the box it is held from.
            val noteUp = RecordState.of(chatId).let { it.on && it.note }
            if (!listMode) Box(Modifier.fillMaxSize().zIndex(if (noteUp) 1f else 0f)) { NoteStage(RecordState.of(chatId), remember(chatId) { app.parley.android.data.NoteTake.of(ParleyApp.instance, chatId) }) { (dockH.intValue + dockFloor.below()).toFloat() } }
            // The composer floats over the foot of the chat; the messages scroll on under it and fade out as they reach it.
            Box(Modifier.align(Alignment.BottomCenter).zIndex(if (noteUp) 2f else 0f).fillMaxWidth().onSizeChanged { dockH.intValue = it.height - dockFloor.below() }.onGloballyPositioned { if (it.isAttached) composerTop.floatValue = it.boundsInWindow().top }.liftsToasts()
                // Searching, there is nothing to write: the box goes down out of sight, and is back as the search goes.
                .layout { m, cons -> val p = m.measure(cons); layout(p.width, p.height) { if (!searching || seek.floatValue < 0.96f) p.place(0, 0) } }
                .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; val k = selK(); val s = if (searching) (seek.floatValue * 1.15f).coerceIn(0f, 1f) else 0f; alpha = ((1f - k * 1.7f).coerceIn(0f, 1f)) * (1f - s); translationY = k * 28.dp.toPx() + s * size.height }) {
                if (chat != null && chat.screen.isNotEmpty() && !chat.blocked) app.parley.android.ui.chats.RequestBar(chat, nav)
                else if (chat != null && (chat.blocked || chat.exited)) app.parley.android.ui.chats.ClosedBar(chat) else if (heldBy != null && other != null) KeyHoldPanel(chat?.name.orEmpty().substringBefore(' '), other, heldBy) { nav.push(Route.SafetyNumber(other)) } else Column {
                if (!listMode) ScheduledBar(chatId)
                androidx.compose.runtime.CompositionLocalProvider(LocalDockFloor provides dockFloor) { Composer(
                    chatId = chatId,
                    replyTo = replyTo,
                    replyHue = replyTo?.let { if (it.mine) repo.me.value?.hue ?: 0 else it.senderHue } ?: 0,
                    onCancelReply = { replyTo = null },
                    editing = editing,
                    onCancelEdit = { editing = null },
                    onEdit = { id, text -> if (text != editing?.body?.trim()) repo.engine.editMessage(id, text); editing = null },
                    onAttach = if (listMode) ({ pick.launch(androidx.activity.result.PickVisualMediaRequest(androidx.activity.result.contract.ActivityResultContracts.PickVisualMedia.ImageOnly)) }) else ({ attachOpen = !attachOpen }),
                    attachOpen = attachOpen,
                    plusAt = plusAt,
                    attachItems = if (listMode) emptyList() else attachItems,
                    onCloseAttach = { attachOpen = false },
                    members = groupPeople,
                    canEveryone = iAmAdmin,
                    partnerBusiness = partnerBusiness,
                    partnerName = other?.let { repo.person(it)?.name } ?: "",
                    iAmBusiness = iAmBusiness,
                    guard = { text, go -> !listMode && sendGuard(chat, messages, text, go) },
                    onSend = { said ->
                        val quiet = said.startsWith(SILENT)
                        val text = said.removePrefix(SILENT)
                        val moment = Moments.take(chatId)
                        app.parley.android.data.Sounds.sent(runCatching { org.json.JSONObject(chat?.rawJson ?: "{}").optString("tone") }.getOrNull())
                        val (ids, all) = if (group) mentionsIn(text, groupPeople, iAmAdmin) else emptyList<String>() to false
                        val ask = BusinessAsk.asks[chatId]
                        if (ask != null) {
                            // The item asked about goes with these words (meta.product), sealed with them.
                            BusinessAsk.asks.remove(chatId)
                            try { repo.engine.sendKind(chatId, "text", text, org.json.JSONObject().put("product", ask).toString(), replyTo?.id) } catch (e: Exception) { app.parley.android.ui.components.Toasts.show(t("thread.native.someNotSent")) }
                        } else if (repo.send(chatId, text, replyTo?.id, ids, all, quiet, moment) == null) app.parley.android.ui.components.Toasts.show(t("thread.native.someNotSent"))
                        replyTo = null
                        if (!SendFlight.armed(chatId)) scope.launch { settleToFoot(list) }
                    },
                ) }
                }
            }
        }
        // Choosing, the bar over the message box: what can be done to the messages chosen.
        if (choosing != null || selShown) {
            val msgs = picksNow.mapNotNull { byId[it] }.sortedBy { it.createdAt }
            val closed = chat?.exited == true || chat?.blocked == true
            val settled = msgs.isNotEmpty() && msgs.none { it.ticks == "sending" || it.ticks == "failed" }
            val starrable = msgs.filter { !it.viewOnce }
            val unstar = starrable.isNotEmpty() && starrable.all { it.starred }
            val texts = msgs.filter { it.kind == "text" }
            Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().pointerInput(Unit) { detectTapGestures { } }) {
                app.parley.android.ui.chats.SelectFoot(
                    buildList {
                        if (!listMode) add(app.parley.android.ui.chats.SelectKey(t("thread.msg.reply"), Lucide.reply, msgs.size == 1 && !closed && settled) { replyTo = msgs.firstOrNull(); choosing = null })
                        if (!listMode) add(app.parley.android.ui.chats.SelectKey(t("thread.msg.forward"), Lucide.forward, settled && chat?.rawJson?.contains("\"advancedPrivacy\":true") != true && msgs.none { it.viewOnce || it.waiting }) { nav.push(Route.Forward(msgs.joinToString(",") { it.id })); choosing = null })
                        add(app.parley.android.ui.chats.SelectKey(t("common.copy"), Lucide.copy, texts.isNotEmpty()) { copyWords(texts.joinToString("\n") { it.body }); choosing = null })
                        if (!listMode) add(app.parley.android.ui.chats.SelectKey(if (unstar) t("thread.msg.unstar") else t("thread.msg.star"), if (unstar) Lucide.starOff else Lucide.star, settled && starrable.isNotEmpty()) { starrable.filter { it.starred == unstar }.forEach { repo.star(it.id, !unstar) }; choosing = null })
                        add(app.parley.android.ui.chats.SelectKey(t("common.delete"), Lucide.trash2, msgs.isNotEmpty(), danger = true) { askDeleteMany(msgs, iAmAdmin) { choosing = null } })
                    },
                    selK,
                )
            }
        }
        Box(Modifier.fillMaxWidth()) {
            Box(Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (1f - selK() * 1.7f).coerceIn(0f, 1f) }) {
                // The header steps aside as the search comes out of its ⋯ key, and is back as it goes in again.
                Box(Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (1f - seek.floatValue * 2.4f).coerceIn(0f, 1f) }) {
                    // Its ⋯ key is the search's own while that is up: two of them, one over the other, came and went at once.
                    androidx.compose.runtime.CompositionLocalProvider(LocalMoreAway provides searching) {
                        if (listMode) app.parley.android.ui.chats.BroadcastHeader(nav, blist)
                        else if (portraitOn) app.parley.android.ui.theme.Snug { PortraitHeader(nav, chat, typing, group) }
                        else app.parley.android.ui.theme.Snug { ThreadHeader(nav, chat, typing, group, wallTone) }
                    }
                }
                if (searching) SearchHeader(query, { query = it }, searchKind, { searchKind = it }, if (filtering) shownMessages.size else null, onStep = { seek.floatValue = it }, onLeave = { findLeaving = true }, onClose = { searching = false; findLeaving = false; query = ""; searchKind = "all" })
            }
            // Choosing: the header gives way to how many, and the rest of what one message offers.
            if (choosing != null || selShown) Box(Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = ((selK() - 0.3f) / 0.7f).coerceIn(0f, 1f) }) {
                app.parley.android.ui.chats.SelectTop(picksNow.size, { choosing = null }) {
                    val one = picksNow.singleOrNull()?.let { byId[it] }
                    var box by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
                    app.parley.android.ui.components.CircleButton(Lucide.ellipsis, t("common.more"), Modifier.onGloballyPositioned { box = it.boundsInWindow() }) {
                        // Everything its menu has that the bar at the foot hasn't; choosing ends as one is picked.
                        val able = shownMessages.filter { it.kind != "system" && it.kind != "call" }.map { it.id }
                        val every = able.isNotEmpty() && able.all { it in picksNow }
                        val all = buildList {
                            if (!every) add(app.parley.android.ui.components.MenuItem("all", t("settings.manage.selectAll"), Lucide.listChecks) { choosing = able })
                            if (picksNow.isNotEmpty()) add(app.parley.android.ui.components.MenuItem("none", t("settings.manage.selectNone"), Lucide.x) { choosing = emptyList() })
                        }
                        val rest = if (one == null) emptyList() else itemsOf(one).flatMap { if (it.children.isEmpty()) listOf(it) else it.children }.filter { it.key !in setOf("reply", "copy", "forward", "star", "select", "delete", "del") }
                        app.parley.android.ui.components.Menus.show(app.parley.android.ui.components.MenuSpec(all + rest.mapIndexed { n, i -> app.parley.android.ui.components.MenuItem(i.key, i.label, i.icon, hint = i.hint, divider = n == 0) { choosing = null; i.onSelect() } }, anchor = box))
                    }
                }
            }
        }
        val liveCalls by app.parley.android.calls.GroupCalls.live.collectAsStateWithLifecycle()
        val callView by app.parley.android.calls.GroupCalls.view.collectAsStateWithLifecycle()
        val liveHere = liveCalls[chatId]
        app.parley.android.ui.components.Folds(pins.isNotEmpty() && !searching, Modifier.align(Alignment.TopCenter).statusBarsPadding().padding(top = if (portrait) 146.dp else 62.dp)) {
            val k = if (pins.isEmpty()) 0 else pinShown % pins.size
            pins.getOrNull(k)?.let { p ->
                PinnedBar(p, k, pins.size, onTap = {
                    jumpTo(p.id)
                    pinShown = k + 1
                }, onHold = {
                    app.parley.android.ui.components.Overlays.show {
                        app.parley.android.ui.components.ActionSheet(null, listOf(
                            app.parley.android.ui.components.SheetAction(t("chats.reminder.open"), Lucide.messageCircle) { jumpTo(p.id) },
                            app.parley.android.ui.components.SheetAction(t("thread.msg.unpin"), Lucide.pinOff) { try { repo.engine.pinMessage(chatId, p.id, false, "") } catch (e: Exception) {} },
                        )) { app.parley.android.ui.components.Overlays.close() }
                    }
                })
            }
        }
        // A chat that did what scams do, or uses the name of someone you know (Safety > Warn me about scam chats).
        val risk by androidx.compose.runtime.produceState<ChatRisk?>(null, chat, messages, keyChanges, settingsNow.optBoolean("scamShield", true)) { value = chat?.takeIf { !listMode && !it.blocked }?.let { ch -> kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.Default) { riskOf(ch, messages, keyChanges) } } }
        risk?.let { r -> if (chat != null && !searching && choosing == null) ScamWarning(nav, chat, r, { riskPx.intValue = it }, Modifier.align(Alignment.TopCenter).statusBarsPadding().padding(top = (if (portrait) 84.dp else 0.dp) + if (pins.isNotEmpty()) 122.dp else 66.dp)) }
        // Someone new to a group is pointed to where its board says to start.
        val isNew = remember(messages, chat?.kind) { chat?.kind == "group" && hasBoard(chat) && app.parley.android.ui.chats.newHere(messages) }
        if (isNew && !searching && !chat!!.exited && chat.screen.isEmpty()) app.parley.android.ui.chats.StartHere(chatId, Modifier.align(Alignment.TopCenter).statusBarsPadding().padding(top = (if (portrait) 84.dp else 0.dp) + if (pins.isNotEmpty()) 122.dp else 66.dp))
        app.parley.android.ui.components.Folds(liveHere != null && !searching && callView?.chatId != chatId, Modifier.align(Alignment.TopCenter).statusBarsPadding().padding(top = (if (portrait) 84.dp else 0.dp) + if (pins.isNotEmpty() && !searching) 120.dp else 62.dp)) {
            val l = liveHere ?: return@Folds
            Row(
                Modifier.padding(horizontal = 16.dp).shadow(8.dp, CircleShape, ambientColor = Color.Black.copy(alpha = 0.12f), spotColor = Color.Black.copy(alpha = 0.12f)).clip(CircleShape).background(P.colors.online)
                    .press { app.parley.android.calls.CallPermissions.ask(l.video) { ok -> if (ok) app.parley.android.calls.GroupCalls.join(chatId) } }
                    .padding(horizontal = 18.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Icon(if (l.video) Lucide.video else Lucide.phone, Color.White, size = 17.dp, stroke = 2f)
                Spacer(Modifier.width(8.dp))
                Txt((if (l.video) t("thread.call.video") else t("thread.call.voice")) + ", ${l.count} in it. Tap to join", P.type.subhead, color = Color.White, weight = FontWeight.SemiBold)
            }
        }
        // Messages you've just sent, flying from where they left into the chat, over everything in it.
        val bubbleText = messageText()
        FlightLayer(flights, list, bubbleMax, with(density) { bubbleText.fontSize.toPx() }, with(density) { bubbleText.lineHeight.toPx() })
        picked?.let { uri -> Box(Modifier.wholeWindow()) {
            val done = { picked = null; replyTo = null; if (!SendFlight.armed(chatId)) scope.launch { settleToFoot(list) }; Unit }
            val isVideo = remember(uri) { context.contentResolver.getType(uri)?.startsWith("video/") == true }
            if (isVideo && listMode) { LaunchedEffect(uri) { app.parley.android.ui.components.Toasts.show(t("groups.broadcast.kinds")); picked = null } }
            else if (isVideo) VideoSend(uri, chatId, replyTo?.id, done) else PhotoSend(uri, chatId, replyTo?.id, done)
        } }
        if (pickedMany.isNotEmpty()) Box(Modifier.wholeWindow()) { AlbumSend(pickedMany, chatId, replyTo?.id) {
            pickedMany = emptyList(); replyTo = null; if (!SendFlight.armed(chatId)) scope.launch { settleToFoot(list) }
        } }
        // Who sent it and when, along a viewer's top, and what can be done with it from there.
        val whoOf = { msg: MessageRow ->
            if (msg.mine) meNow?.let { me -> ViewerWho(t("common.you"), me.hue, me.photo, msg.createdAt) }
            else ViewerWho(msg.senderName, msg.senderHue, repo.person(msg.senderId)?.photo.orEmpty(), msg.createdAt)
        }
        val actsOf = { m: MessageRow? ->
            val open = chat?.rawJson?.contains("\"advancedPrivacy\":true") != true
            if (m == null || m.ticks == "sending" || m.ticks == "failed") ViewerActs(keep = open)
            else ViewerActs(
                reply = if (chat?.exited == true || chat?.blocked == true || listMode) null else ({ viewing = null; replyTo = m }),
                starred = m.starred,
                star = if (listMode) null else ({ repo.star(m.id, !m.starred) }),
                forward = if (!open || listMode) null else ({ viewing = null; nav.push(Route.Forward(m.id)) }),
                keep = open,
                more = itemsOf(m).flatMap { if (it.children.isEmpty()) listOf(it) else it.children }.filter { it.key !in setOf("reply", "forward", "star", "copy", "select", "edit") }
                    .map { i -> app.parley.android.ui.components.MenuItem(i.key, i.label, i.icon, i.danger, i.hint, i.detail, i.divider) { viewing = null; i.onSelect() } },
            )
        }
        viewing?.let { src -> Box(Modifier.wholeWindow()) {
            if (src.startsWith("album:")) {
                val parts = src.split(":", limit = 3)
                // From the messages on screen; only one further back is read from the store, off the main thread.
                val here = remember(src) { messages.firstOrNull { it.id == parts[1] }?.media }
                val album by androidx.compose.runtime.produceState(here, src) {
                    if (value == null) value = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { repo.engine.messages(chatId, null, 2000).firstOrNull { it.id == parts[1] }?.media.orEmpty() }.getOrDefault(emptyList()) }
                }
                val sent = messages.firstOrNull { it.id == parts[1] }
                val who = sent?.let(whoOf)
                album?.let { a -> if (a.isEmpty()) viewing = null else AlbumViewer(a, parts[2].toIntOrNull() ?: 0, { who }, { actsOf(sent) }) { viewing = null } }
            } else if (src.startsWith("once:")) {
                val parts = src.split(":", limit = 3)
                OnceViewer(parts[1], parts[2]) { viewing = null }
            } else if (src.startsWith("video:")) {
                val parts = src.split(":", limit = 3)
                val sent = messages.firstOrNull { it.id == parts[1] }
                VideoViewer(parts[1], parts[2], sent?.let(whoOf), actsOf(sent).more) { viewing = null }
            } else {
                val m = messages.firstOrNull { msg -> msg.media.any { it.src == src } }
                PhotoViewer(src, m?.let(whoOf), actsOf(m)) { viewing = null }
            }
        } }
        } }
    }
    }
}

private fun buildItems(messages: List<MessageRow>, keyChanges: List<Long> = emptyList(), unreadAnchor: String? = null, unreadCount: Int = 0, calls: List<uniffi.parley_core.CallRow> = emptyList(), all: Boolean = false): List<Item> {
    val out = ArrayList<Item>(messages.size + 8)
    var lastDay = -1L
    var k = 0
    // Only the changes from the oldest message shown on, each where it happened among the messages.
    val oldest = messages.firstOrNull()?.createdAt ?: Long.MAX_VALUE
    val changes = keyChanges.filter { it >= oldest }.sorted()
    fun dayAt(at: Long): Long {
        val day = When.dayKey(at)
        if (day != lastDay) {
            out.add(Item.Day(When.day(at), day))
            lastDay = day
        }
        return day
    }
    // The calls from the oldest message shown on; every one of them once the chat is here from its start.
    val rang = (if (all) calls else calls.filter { it.at >= oldest }).sortedBy { it.at }
    var r = 0
    for ((i, m) in messages.withIndex()) {
        while (k < changes.size && changes[k] <= m.createdAt) out.add(Item.KeyChange(changes[k++]))
        val before = r
        while (r < rang.size && rang[r].at <= m.createdAt) { dayAt(rang[r].at); out.add(Item.Call(rang[r++])) }
        val day = dayAt(m.createdAt)
        if (unreadAnchor != null && m.id == unreadAnchor) out.add(Item.Unread(unreadCount))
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
        val first = prev == null || r > before || m.id == unreadAnchor || prev.senderId != m.senderId || When.dayKey(prev.createdAt) != day || m.createdAt - prev.createdAt > 5 * 60_000
        val last = next == null || (r < rang.size && rang[r].at <= next.createdAt) || next.id == unreadAnchor || next.senderId != m.senderId || When.dayKey(next.createdAt) != day || next.createdAt - m.createdAt > 5 * 60_000
        out.add(Item.Msg(m, Run(first, last), When.clock(m.createdAt)))
    }
    while (k < changes.size) out.add(Item.KeyChange(changes[k++]))
    while (r < rang.size) { dayAt(rang[r].at); out.add(Item.Call(rang[r++])) }
    out.add(0, Item.Lock)
    out.reverse()
    return out
}

/** The list's padding: under the header at the top, and the foot's height (read as the list is laid out) at the bottom. */
@Stable
private class FootPadding(private val top: () -> Dp, private val foot: androidx.compose.runtime.IntState, private val density: androidx.compose.ui.unit.Density, private val extra: Dp, private val keys: () -> Int = { 0 }) : PaddingValues {
    override fun calculateLeftPadding(layoutDirection: androidx.compose.ui.unit.LayoutDirection) = 0.dp
    override fun calculateTopPadding() = top()
    override fun calculateRightPadding(layoutDirection: androidx.compose.ui.unit.LayoutDirection) = 0.dp
    override fun calculateBottomPadding() = with(density) { (foot.intValue + keys()).toDp() } + extra
}

/**
 * One line of the chat. The others slide to close round one that comes or goes, only then ([closing]): the box, the keys and the menu
 * under the chat change its room too, and slid for those, everything in a short chat jumped each time the + menu opened.
 */
@Composable
private fun androidx.compose.foundation.lazy.LazyItemScope.Slot(still: Boolean, closing: androidx.compose.runtime.State<Boolean>, content: @Composable () -> Unit) = Box(Modifier.animateItem(
    fadeInSpec = null,
    placementSpec = if (still || !closing.value) null else androidx.compose.animation.core.spring(dampingRatio = 1f, stiffness = 520f, visibilityThreshold = androidx.compose.ui.unit.IntOffset.VisibilityThreshold),
    fadeOutSpec = androidx.compose.animation.core.tween(180),
)) { content() }

/**
 * The list keeps its full height while the keyboard comes and goes: it reaches down behind the keys, and the keys' height is
 * added to its foot padding instead. A short chat therefore never moves at all, and a long one rides up and down with the keys
 * frame by frame, with nothing laid out twice in different places on the way.
 */
private fun Modifier.underKeys(keys: () -> Int): Modifier = this.layout { m, c ->
    val k = keys()
    val h = if (c.hasBoundedHeight) c.maxHeight + k else c.maxHeight
    val p = m.measure(c.copy(minHeight = h, maxHeight = h))
    layout(c.maxWidth, c.maxHeight) { p.place(0, 0) }
}

/**
 * One message's row (messages.tsx MessageRowView): 12 above the first of a run and 3 within one, 30 below when it has
 * reactions. The bubble is pulled towards the middle to reply (past 56, at most 72); its reply arrow shows at its side.
 */
@Composable
private fun MessageLine(
    item: Item.Msg,
    group: Boolean,
    bubbleMax: Dp,
    flashing: Boolean,
    pinned: Boolean,
    quoteHue: Int,
    quoteThumb: MessageRow?,
    onReply: () -> Unit,
    onHold: () -> Unit,
    onTap: (() -> androidx.compose.ui.geometry.Rect?, @Composable () -> Unit) -> Unit,
    onRetry: () -> Unit,
    onOpenMedia: (String) -> Unit,
    onJump: () -> Unit,
    onPerson: () -> Unit,
    picking: Boolean = false,
    isPicked: Boolean = false,
    onPick: () -> Unit = {},
    pickShown: Boolean = false,
    pickK: () -> Float = { 0f },
    arrivals: Arrivals? = null,
    quick: String = "off",
    onQuick: () -> Unit = {},
) {
    val m = item.m
    val quickNow = androidx.compose.runtime.rememberUpdatedState(if (quick == "off") null else onQuick)
    // Towards the start of the line in either direction of reading (messages.tsx sign).
    val sign = if (androidx.compose.ui.platform.LocalLayoutDirection.current == androidx.compose.ui.unit.LayoutDirection.Rtl) -1f else 1f
    // The gestures below are set up once per message: they read what to do (and the message's state, starred or pinned) as it
    // is now, so a menu opened after an unstar says Star.
    val holdNow = androidx.compose.runtime.rememberUpdatedState(onHold)
    val replyNow = androidx.compose.runtime.rememberUpdatedState(onReply)
    val tapNow = androidx.compose.runtime.rememberUpdatedState(onTap)
    // It as it is drawn while it is held up: with everything the chat gives it (its colours, its bills), kept current.
    val around = androidx.compose.runtime.rememberUpdatedState(androidx.compose.runtime.currentCompositionLocalContext)
    val faceNow = androidx.compose.runtime.rememberUpdatedState<@Composable () -> Unit> { MessageColumn(m, item.run, group, bubbleMax, pinned, quoteHue, quoteThumb, {}, {}, {}, {}, Modifier, item.time) }
    // Where the bubble is, read when it's held or flown to (kept out of state: it changes on every frame of a scroll).
    val at = remember { arrayOfNulls<androidx.compose.ui.layout.LayoutCoordinates>(1) }
    val c = P.colors
    val mine = m.mine
    val feel = LocalHapticFeedback.current
    val density = androidx.compose.ui.platform.LocalDensity.current
    val drag = remember { Animatable(0f) }
    val scope = rememberCoroutineScope()
    var armed by remember { mutableStateOf(false) }
    val pop = remember { Animatable(1f) }
    val line = 56f * density.density
    val most = 72f * density.density
    val inert = picking
    val inertNow = androidx.compose.runtime.rememberUpdatedState(inert)
    // A wash across the whole row for a moment when it's jumped to: in, held, out over 1.5 s.
    val wash = remember { Animatable(0f) }
    var pressing by remember(m.id) { mutableStateOf(false) }
    LaunchedEffect(flashing) {
        if (!flashing) return@LaunchedEffect
        wash.snapTo(0f)
        wash.animateTo(1f, androidx.compose.animation.core.tween(180))
        delay(750)
        wash.animateTo(0f, androidx.compose.animation.core.tween(570))
    }
    // messages.tsx: a message you've just sent flies in from where you sent it (SendFlight); one still going out that has no
    // flight rises and fades in briefly ({opacity 0, y 12, scale 0.96} over 0.22 s), in its one colour from the start. One that arrives while the chat is open rises in from its tail's corner
    // ({opacity 0, y 10, scale 0.86} on the spring), where the typing bubble sat. A row the chat has drawn before never
    // enters again (scrolled back into view).
    val still = app.parley.android.ui.theme.LocalReduceMotion.current
    val entrance = remember(m.id) { arrivals?.entranceOf(m) ?: Entrance.None }
    val flight = remember(m.id) {
        if (entrance == Entrance.Out && arrivals != null && !still) SendFlight.take(m.chatId)?.let { o ->
            Flight(m.id, m.chatId, o, at, bare = jumboCount(m) > 0)
        } else null
    }
    // It grows out of the bubble its sender was typing in, unless it has no plain bubble of its own to grow into.
    val grow = remember(m.id) {
        if (entrance == Entrance.In && !still && m.reply == null && m.kind in setOf("text", "voice", "image", "video", "album", "document", "poll", "event", "location", "contact") && jumboCount(m) == 0) TypingSpot.take(m.chatId, m.senderId)?.let { Grow(it) } else null
    }
    LaunchedEffect(grow) { grow?.p?.animateTo(1f, Motion.springOf(0.34f, 0.12f)) }
    val growing by remember(grow) { derivedStateOf { grow != null && grow.p.value < 0.9995f && (grow.p.isRunning || grow.p.value == 0f) } }
    val rise = remember(m.id) { Animatable(if (entrance == Entrance.None || flight != null || grow != null || still) 1f else 0f) }
    LaunchedEffect(m.id) {
        if (rise.value < 1f) rise.animateTo(1f, if (entrance == Entrance.Out) androidx.compose.animation.core.tween(220, easing = Motion.Ease) else Motion.webSpring)
    }
    if (flight != null && arrivals != null) {
        // The copy is this message as the chat draws it, kept current (its ticks move on while it flies).
        val pinnedNow = pinned
        flight.look = { MessageColumn(m, item.run, group, bubbleMax, pinnedNow, quoteHue, quoteThumb, {}, {}, {}, {}, Modifier, item.time) }
        LaunchedEffect(flight) { arrivals.flights.start(flight) }
    }
    val jumbo = remember(m.body, m.kind) { jumboCount(m) > 0 }
    Box(
        Modifier
            .fillMaxWidth()
            .padding(top = if (item.run.first) 12.dp else 3.dp, bottom = if (m.reactions.isNotEmpty()) 30.dp else 0.dp),
    ) {
        // Selected: the same wash across the whole row, edge to edge, while it stays picked; and while a finger rests on it, as
        // the hold builds.
        val pickWash by animateFloatAsState(if ((picking && isPicked) || pressing) 1f else 0f, androidx.compose.animation.core.tween(if (pressing) 220 else 180), label = "pickWash")
        if (wash.value > 0f || pickWash > 0f) Box(
            // As the website's wash: from halfway into the gap over the row to halfway into the gap under it (its reactions
            // included), so two picked rows meet without a seam and the wash sits squarely on the message.
            Modifier.matchParentSize().layout { mm, cc ->
                val up = (if (item.run.first) 6.dp else 2.dp).roundToPx()
                val down = (if (m.reactions.isNotEmpty()) 30.dp else 0.dp).roundToPx() + (if (item.run.last) 6.dp else 1.dp).roundToPx()
                val h = cc.maxHeight + up + down
                val p = mm.measure(androidx.compose.ui.unit.Constraints.fixed(cc.maxWidth, h))
                layout(cc.maxWidth, cc.maxHeight) { p.place(0, -up) }
            }
                .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = maxOf(wash.value, pickWash) }.background(c.foreground.copy(alpha = 0.07f)),
        )
        Row(
            Modifier.fillMaxWidth().padding(horizontal = 12.dp),
            horizontalArrangement = if (mine) Arrangement.End else Arrangement.Start,
            verticalAlignment = Alignment.Bottom,
        ) {
            // The circle at the start of every row while choosing: someone else's message moves over for it; one's own, at the
            // other side, has room already (below).
            if (!mine && pickShown) Box(Modifier.align(Alignment.CenterVertically)) { app.parley.android.ui.chats.PickSlot(pickK) { app.parley.android.ui.components.PickMark(isPicked) } }
            // The gutter for the sender's photo in a group; the photo sits with the bubble.
            if (!mine && group) Spacer(Modifier.width(36.dp))
            Box(
                Modifier
                    .widthIn(max = bubbleMax)
                    .onGloballyPositioned { at[0] = it }
                    // Growing, it goes from where the typing bubble's top was to its own place, wherever the chat has that by now.
                    .then(if (growing && grow != null) Modifier.layout { m, cc ->
                        val p = m.measure(cc)
                        layout(p.width, p.height) {
                            val from = coordinates?.takeIf { it.isAttached }?.positionInWindow()?.y
                            p.place(0, if (from == null) 0 else ((grow.spot.rect.top - from) * (1f - grow.p.value)).toInt())
                        }
                    } else Modifier)
                    .graphicsLayer {
                        translationX = -drag.value * sign
                        val r = rise.value
                        alpha = if ((flight != null && !flight.done) || app.parley.android.ui.components.Menus.lifted == m.id) 0f else r.coerceIn(0f, 1f)
                        val out = entrance == Entrance.Out
                        translationY = (1f - r) * (if (out) 12f else 10f) * density.density
                        if (growing && grow != null) {
                            shape = grow.shape(if (group) 36.dp else 0.dp)
                            clip = true
                        }
                        val sc = if (out) 0.96f + 0.04f * r else 0.86f + 0.14f * r
                        scaleX = sc
                        scaleY = sc
                        transformOrigin = androidx.compose.ui.graphics.TransformOrigin(if (mine) 1f else 0f, 1f)
                    }
                    // Held anywhere on it, a photo, a video, a contact or a document as much as words: the hold is seen before
                    // what is inside it (a photo opening on a tap), and once it fires, the press is the hold's alone, so the
                    // photo doesn't open as the finger lifts.
                    .holdOver(m.id, onPress = { pressing = it }) {
                        if (!inertNow.value) {
                            feel.performHapticFeedback(HapticFeedbackType.LongPress)
                            holdNow.value()
                        }
                    }
                    // Tapped twice, its menu; once does only what is under the finger (a photo opens, a link opens, a voice message plays).
                    .pointerInput(m.id) { detectTapGestures(onDoubleTap = { if (!inertNow.value) tapNow.value({ at[0]?.takeIf { it.isAttached }?.let { l -> l.positionInWindow().let { p -> androidx.compose.ui.geometry.Rect(p, androidx.compose.ui.geometry.Size(l.size.width.toFloat(), l.size.height.toFloat())) } } }) { androidx.compose.runtime.CompositionLocalProvider(around.value) { faceNow.value() } } }) }
                    .then(if (inert) Modifier else Modifier.pointerInput(m.id) {
                        // Seen before what's inside (a photo, a video, a card), so the pull works over any message.
                        swipeOver(
                            sign = sign,
                            other = { x -> quickNow.value != null && (at[0]?.takeIf { it.isAttached }?.positionInWindow()?.x ?: 0f) + x > 20.dp.toPx() },
                            onDragEnd = {
                                if (drag.value > line) replyNow.value() else if (drag.value < -line) quickNow.value?.invoke()
                                armed = false
                                scope.launch { drag.animateTo(0f, Motion.webSpring) }
                            },
                            onDragCancel = { armed = false; scope.launch { drag.animateTo(0f, Motion.webSpring) } },
                        ) { change, dx ->
                            // Pulled to the left, whoever sent it: up to 72 it follows the finger; past that it gives a little
                            // (framer's dragElastic 0.12). The pull is kept as a positive amount and drawn leftwards.
                            // Pulled the other way it is the quick action's, as far and as firm, when there is one.
                            val far = kotlin.math.abs(drag.value) > most && drag.value * -dx > 0f
                            val raw = (drag.value + if (far) -dx * 0.12f else -dx).let { if (quickNow.value == null) it.coerceAtLeast(0f) else it }
                            if (raw != 0f) change.consume()
                            scope.launch(start = kotlinx.coroutines.CoroutineStart.UNDISPATCHED) { drag.snapTo(raw) }
                            if (!armed && kotlin.math.abs(raw) > line) {
                                armed = true
                                feel.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                scope.launch { pop.snapTo(1f); pop.animateTo(1.28f, androidx.compose.animation.core.tween(96)); pop.animateTo(1f, androidx.compose.animation.core.tween(144)) }
                            } else if (armed && kotlin.math.abs(raw) < 46f * density.density) armed = false
                        }
                    }),
            ) {
                MessageColumn(m, item.run, group, bubbleMax, pinned, quoteHue, quoteThumb, onOpenMedia, onJump, onPerson, onRetry, if (growing && grow != null) Modifier.comesIntoFocus(grow) else Modifier, item.time)
                if (growing && grow != null) GrowVeil(grow, Modifier.matchParentSize())
                // The reply arrow: 36 out from the bubble's side, filling and popping once letting go would reply.
                val pulled = (drag.value / line).coerceIn(0f, 1f)
                if (pulled > 0.01f) Box(
                    Modifier.align(Alignment.CenterEnd).offset(x = 36.dp)
                        .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = pulled; val sc = 0.6f + 0.4f * pulled; scaleX = sc; scaleY = sc }
                        .size(28.dp).clip(CircleShape).background(if (armed) c.foreground else c.foreground.copy(alpha = 0.08f)),
                    contentAlignment = Alignment.Center,
                ) { Icon(Lucide.reply, if (armed) c.background else c.mutedForeground, Modifier.graphicsLayer { scaleX = pop.value; scaleY = pop.value }, size = 15.dp, stroke = 2f) }
                // The quick action's own mark, on the other side.
                val other = (-drag.value / line).coerceIn(0f, 1f)
                if (other > 0.01f && quick != "off") Box(
                    Modifier.align(Alignment.CenterStart).offset(x = (-36).dp)
                        .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = other; val sc = 0.6f + 0.4f * other; scaleX = sc; scaleY = sc }
                        .size(28.dp).clip(CircleShape).background(if (armed) c.foreground else c.foreground.copy(alpha = 0.08f)),
                    contentAlignment = Alignment.Center,
                ) { Icon(when (quick) { "react" -> Lucide.heart; "star" -> Lucide.star; "copy" -> Lucide.copy; else -> Lucide.forward }, if (armed) c.background else c.mutedForeground, Modifier.graphicsLayer { scaleX = pop.value * if (quick == "forward") sign else 1f; scaleY = pop.value }, size = 15.dp, stroke = 2f) }
            }
        }
        // While choosing, a tap anywhere on the row picks it or lets it go (over the bubble, which takes no taps of its own then).
        if (mine && pickShown) Box(Modifier.align(Alignment.CenterStart).padding(start = 12.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; val k = pickK(); translationX = (k - 1f) * 34.dp.toPx(); alpha = k; val s = 0.6f + 0.4f * k; scaleX = s; scaleY = s }) { app.parley.android.ui.components.PickMark(isPicked) }
        if (picking) Box(Modifier.matchParentSize().pointerInput(m.id) { detectTapGestures(onLongPress = { onPick() }) { onPick() } }.semantics { contentDescription = m.body.take(40); selected = isPicked })
    }
}

/**
 * A sideways pull over a whole message, seen before anything inside it (as [holdOver]): once the finger has gone past the
 * slop more across than up or down, the rest of the press is the pull's (the list doesn't scroll, the photo doesn't open).
 * A mostly vertical move lets go, so the chat scrolls as ever.
 */
private suspend fun androidx.compose.ui.input.pointer.PointerInputScope.swipeOver(
    sign: Float,
    other: (Float) -> Boolean,
    onDragEnd: () -> Unit,
    onDragCancel: () -> Unit,
    onDrag: (androidx.compose.ui.input.pointer.PointerInputChange, Float) -> Unit,
) {
    val pass = androidx.compose.ui.input.pointer.PointerEventPass.Initial
    awaitEachGesture {
        val down = awaitFirstDown(requireUnconsumed = false, pass = pass)
        val slop = viewConfiguration.touchSlop
        var started = false
        while (!started) {
            val ev = awaitPointerEvent(pass)
            val ch = ev.changes.firstOrNull { it.id == down.id } ?: return@awaitEachGesture
            if (!ch.pressed || ch.isConsumed) return@awaitEachGesture
            val d = ch.position - down.position
            if (kotlin.math.abs(d.y) > slop && kotlin.math.abs(d.y) >= kotlin.math.abs(d.x)) return@awaitEachGesture
            // One way is the reply's, the other the quick action's; with none, or from the screen's very edge, that way is
            // left to the screen (going back).
            if (d.x * sign > slop && !other(down.position.x)) {
                // A sideways drag that does nothing is still not a tap: the menu doesn't open as it ends.
                ch.consume()
                while (true) { val on = awaitPointerEvent(pass).changes.firstOrNull { it.id == down.id } ?: break; on.consume(); if (!on.pressed) break }
                return@awaitEachGesture
            }
            if (kotlin.math.abs(d.x) > slop) {
                started = true
                ch.consume()
                onDrag(ch, (d.x - kotlin.math.sign(d.x) * slop) * sign)
            }
        }
        var ended = false
        while (true) {
            val ev = awaitPointerEvent(pass)
            val ch = ev.changes.firstOrNull { it.id == down.id }
            if (ch == null) break
            if (!ch.pressed) { ch.consume(); ended = true; break }
            val dx = ch.position.x - ch.previousPosition.x
            ch.consume()
            if (dx != 0f) onDrag(ch, dx * sign)
        }
        if (ended) onDragEnd() else onDragCancel()
    }
}

/**
 * A long press over the whole of a message, seen before anything inside it: a photo, a video, a contact card or a file takes
 * its own taps, but a hold is the message's. A short tap is left to what is under the finger; moving
 * past the slop is a swipe or a scroll and lets go. Once the hold fires, the rest of the press is consumed, so nothing under
 * it opens and the list doesn't scroll under the menu.
 */
private fun Modifier.holdOver(key: Any, onPress: (Boolean) -> Unit = {}, onLong: () -> Unit): Modifier = composed {
    val longNow = androidx.compose.runtime.rememberUpdatedState(onLong)
    val pressNow = androidx.compose.runtime.rememberUpdatedState(onPress)
    pointerInput(key) { kotlinx.coroutines.coroutineScope {
        val outer = this
        awaitEachGesture {
            val down = awaitFirstDown(requireUnconsumed = false, pass = androidx.compose.ui.input.pointer.PointerEventPass.Initial)
            val slop = viewConfiguration.touchSlop
            // A finger resting on it a moment (not one passing over it in a scroll) washes the row grey as the hold builds.
            val pressing = outer.launch { delay(110); pressNow.value(true) }
            // 0: lifted in time, 1: moved off or taken by something else, null: held long enough.
            val outcome = withTimeoutOrNull(viewConfiguration.longPressTimeoutMillis) {
                var r = 1
                while (true) {
                    val ev = awaitPointerEvent(androidx.compose.ui.input.pointer.PointerEventPass.Initial)
                    val ch = ev.changes.firstOrNull { it.id == down.id }
                    if (ch == null) { r = 1; break }
                    if (!ch.pressed) { r = 0; break }
                    if (ev.changes.size > 1 || (ch.position - down.position).getDistance() > slop) { r = 1; break }
                }
                r
            }
            pressing.cancel()
            if (outcome != null) pressNow.value(false)
            if (outcome == null) {
                    longNow.value()
                    // The rest of the press is the hold's.
                    while (true) {
                        val ev = awaitPointerEvent(androidx.compose.ui.input.pointer.PointerEventPass.Initial)
                        ev.changes.forEach { it.consume() }
                        if (ev.changes.none { it.pressed }) break
                    }
            }
            pressNow.value(false)
        }
    } }
}

/** A message as the chat draws it: the quote it answers, its bubble (with a group sender's photo), Not sent, and its reactions. */
@Composable
private fun MessageColumn(
    m: MessageRow,
    run: Run,
    group: Boolean,
    bubbleMax: Dp,
    pinned: Boolean,
    quoteHue: Int,
    quoteThumb: MessageRow?,
    onOpenMedia: (String) -> Unit,
    onJump: () -> Unit,
    onPerson: () -> Unit,
    onRetry: () -> Unit,
    bubbleModifier: Modifier,
    time: String,
) {
    val mine = m.mine
    Box {
        Column(horizontalAlignment = if (mine) Alignment.End else Alignment.Start) {
            QuoteAndBubble(
                mine,
                quote = m.reply?.let { r ->
                    {
                        val thumb = quoteThumb?.let { q -> if (q.viewOnce) null else q.media.firstOrNull()?.takeIf { q.kind in setOf("image", "album") } }
                        val bmp by androidx.compose.runtime.produceState<android.graphics.Bitmap?>(thumb?.let { ParleyApp.instance.repo.cachedPicture(it.src) }, thumb?.src) {
                            if (value == null && thumb != null) value = ParleyApp.instance.repo.picture(thumb.src)
                        }
                        val moment = remember(m.metaJson) { Moments.of(m.metaJson) }
                        ReplyQuote(r, mine, quoteHue, bmp, moment) { onJump(); if (moment != null) Moments.play(m.chatId, r.messageId, moment) }
                    }
                },
            ) {
                Box {
                    Bubble(m, run, group, time, bubbleMax, onOpenMedia = onOpenMedia, pinned = pinned, modifier = bubbleModifier)
                    // In a group, the sender's photo beside the first bubble of their run, level with its top.
                    if (!mine && group && run.first) Box(Modifier.offset(x = (-36).dp).size(28.dp).clip(CircleShape).press(scaleTo = 0.92f, onClick = onPerson)) {
                        val who = remember(m.senderId) { ParleyApp.instance.repo.person(m.senderId) }
                        Avatar(m.senderName, m.senderHue, who?.photo ?: "", 28.dp)
                    }
                }
            }
            if (m.ticks == "failed") FailedLine(mine, onRetry)
            else if (!mine && !group && app.parley.android.home.HomePhotos.marked(m)) LetOnHome(m)
        }
        if (m.reactions.isNotEmpty()) ReactionChip(m, Modifier.align(Alignment.BottomStart).offset(x = 10.dp, y = 30.dp))
    }
}

/** The quote above a reply and the reply's bubble, one column as wide as the wider of the two, both against the sender's side. */
@Composable
private fun QuoteAndBubble(mine: Boolean, quote: (@Composable () -> Unit)?, bubble: @Composable () -> Unit) {
    if (quote == null) return bubble()
    androidx.compose.ui.layout.Layout(content = { quote(); bubble() }) { ms, cs ->
        val loose = cs.copy(minWidth = 0)
        val b = ms[1].measure(loose)
        val q = ms[0].measure(loose)
        val w = kotlin.math.max(b.width, q.width)
        layout(w, q.height + b.height) {
            q.place(if (mine) w - q.width else 0, 0)
            b.place(if (mine) w - b.width else 0, q.height)
        }
    }
}

/** Under a photo sent for the home screen by someone whose photos don't show there yet: the way to let them. */
@Composable
private fun LetOnHome(m: MessageRow) {
    val people by app.parley.android.home.HomePhotos.people.collectAsStateWithLifecycle()
    val on = remember(people) { m.senderId in app.parley.android.home.HomePhotos.load() }
    val c = P.colors
    app.parley.android.ui.components.Folds(!on) {
        Row(
            Modifier.padding(top = 6.dp, bottom = if (m.reactions.isNotEmpty()) 28.dp else 2.dp).height(38.dp).glass(c, CircleShape, shadow = false).press(scaleTo = 0.96f, haptic = true) { app.parley.android.home.HomePhotos.add(m.senderId) }.padding(start = 13.dp, end = 16.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp),
        ) {
            Icon(Lucide.smartphone, c.foreground, size = 16.dp, stroke = 2f)
            Txt(t("chats.home.let"), P.type.footnote.copy(fontSize = 13.5.sp), weight = FontWeight.SemiBold, maxLines = 1)
        }
    }
}

/** messages.tsx FailedLine: "Not sent" in red under the bubble, with Retry. */
@Composable
private fun FailedLine(mine: Boolean, onRetry: () -> Unit) {
    val c = P.colors
    Row(Modifier.padding(top = 4.dp).height(18.dp).padding(horizontal = 4.dp), verticalAlignment = Alignment.CenterVertically) {
        val style = P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 16.sp)
        Txt(t("thread.send.notSent"), style, color = c.danger, weight = FontWeight.Medium)
        Spacer(Modifier.width(6.dp))
        Txt("·", style, color = c.mutedForeground)
        Spacer(Modifier.width(6.dp))
        Txt(t("thread.send.retry"), style, color = c.foreground.copy(alpha = 0.75f), weight = FontWeight.SemiBold, modifier = Modifier.press(onClick = onRetry))
    }
}

/** messages.tsx ReactionChip: up to three emoji, most used first, and the total when more than one reacted; it hangs 4 under the bubble. */
@Composable
private fun ReactionChip(m: MessageRow, modifier: Modifier) {
    val c = P.colors
    val total = m.reactions.sumOf { it.userIds.size }
    val top = m.reactions.sortedByDescending { it.userIds.size }.take(3)
    val mineToo = m.reactions.any { it.mine }
    val shape = CircleShape
    val appear = remember { Animatable(0.5f) }
    LaunchedEffect(Unit) { appear.animateTo(1f, Motion.webSpring) }
    Row(
        modifier
            .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = ((appear.value - 0.5f) * 2f).coerceIn(0f, 1f); scaleX = appear.value; scaleY = appear.value; transformOrigin = androidx.compose.ui.graphics.TransformOrigin(0.5f, 0f) }
            .softShadow(shape, androidx.compose.ui.graphics.shadow.Shadow(radius = 12.dp, spread = (-6).dp, color = Color.Black.copy(alpha = 0.35f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 4.dp)))
            .height(26.dp)
            .clip(shape)
            .background(c.background)
            .border(1.dp, c.foreground.copy(alpha = if (mineToo) 0.15f else 0.1f), shape)
            .semantics { contentDescription = t("thread.react.summary", "count" to total) }
            .padding(horizontal = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(1.dp),
    ) {
        for (r in top) BasicText(r.emoji, style = P.type.body.copy(fontSize = 14.sp, lineHeight = 16.sp))
        if (total > 1) Txt(app.parley.android.data.Fmt.number(total), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 14.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, modifier = Modifier.padding(start = 4.dp))
    }
}

/** A video of mine being made ready: on the right, where it will show once it is on its way. */
@Composable
private fun PreparingRow(count: Int) {
    val c = P.colors
    Box(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = 12.dp), contentAlignment = Alignment.CenterEnd) {
        BubbleFace(true, true) {
            Row(Modifier.padding(horizontal = 14.dp, vertical = 11.dp), verticalAlignment = Alignment.CenterVertically) {
                app.parley.android.ui.components.Spinner(c.bubbleOutText, 16.dp)
                Spacer(Modifier.width(10.dp))
                Txt(t("thread.native.preparingVideos", "count" to count), P.type.subhead, color = c.bubbleOutText)
            }
        }
    }
}

/**
 * Where the other person signed in on a new device (their safety number changed), as WhatsApp on the iPhone says it: a quiet
 * card in the middle, what happened on one line and Verify contact under it, which opens the safety number to check.
 */
@Composable
private fun KeyChangeLine(first: String, onOpen: () -> Unit) {
    val c = P.colors
    Box(Modifier.fillMaxWidth().padding(vertical = 8.dp), contentAlignment = Alignment.Center) {
        Column(
            Modifier.fillMaxWidth(0.86f).wrapContentWidth().noticeFace(c, RoundedCornerShape(14.dp)).press(scaleTo = 0.98f, onClick = onOpen).padding(horizontal = 14.dp, vertical = 7.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Lucide.shieldCheck, c.foreground.copy(alpha = 0.7f), size = 13.dp, stroke = 2f)
                Spacer(Modifier.width(5.dp))
                Txt(t("thread.keyNew", "name" to first), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.foreground.copy(alpha = 0.78f), align = androidx.compose.ui.text.style.TextAlign.Center)
            }
            Txt(t("thread.keyVerify"), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.foreground, weight = FontWeight.SemiBold, modifier = Modifier.padding(top = 1.dp))
        }
    }
}

/** The face every notice in a chat wears (who joined, a new device, a pinned message): the same glass as the day labels and the bars. */
internal fun Modifier.noticeFace(c: app.parley.android.ui.theme.Palette, shape: androidx.compose.ui.graphics.Shape): Modifier = this.wallGlass(c, shape)

/**
 * The bars' glass for a pill that stands among the messages, over the wallpaper, with no blur of its own. There can be many of them and they scroll, and a live blur each is what made phones flicker.
 */
internal fun Modifier.wallGlass(c: app.parley.android.ui.theme.Palette, shape: androidx.compose.ui.graphics.Shape): Modifier =
    this.composed { liquidGlass(c, shape, solid = (if (c.dark) c.surface else Color.White).copy(alpha = if (c.dark) 0.74f else 0.76f), lifted = false, still = LocalWall.current) }

/** The header's ⋯ key is out of the way: the search has it. */
private val LocalMoreAway = androidx.compose.runtime.compositionLocalOf { false }

/** The chat's wallpaper, for the glass that lies on it among the messages. */
private val LocalWall = androidx.compose.runtime.staticCompositionLocalOf<com.kyant.backdrop.Backdrop?> { null }

/** What happened in the chat (made, someone added or left): centred, quiet, not a message from anyone. */
/** A group with a board: an encrypted group (the board's key is kept under the group's) that this person is still in. */
private fun hasBoard(chat: uniffi.parley_core.ChatRow): Boolean = chat.kind == "group" && !chat.exited && chat.rawJson.contains("\"nameCipher\"")

/** Someone added to the group's board (lib/server/boards.ts). */
private fun boardLine(m: MessageRow): Boolean = app.parley.android.ui.chats.metaOf(m.metaJson).optJSONObject("notice")?.optString("key")?.contains("boardAdded") == true

/** The line that says so: it opens the board. */
@Composable
private fun BoardLine(m: MessageRow, onOpen: () -> Unit) {
    val c = P.colors
    Box(Modifier.fillMaxWidth().padding(vertical = 8.dp), contentAlignment = Alignment.Center) {
        Row(
            Modifier.fillMaxWidth(0.86f).wrapContentWidth().noticeFace(c, RoundedCornerShape(16.dp)).press(scaleTo = 0.97f, onClick = onOpen).padding(horizontal = 12.dp, vertical = 5.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            Icon(Lucide.stickyNote, c.foreground.copy(alpha = 0.7f), size = 12.dp, stroke = 2.2f)
            Txt(app.parley.android.ui.chats.systemText(m.body, app.parley.android.ui.chats.metaOf(m.metaJson)), P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.foreground.copy(alpha = 0.78f), maxLines = 1)
        }
    }
}

@Composable
private fun SystemLine(text: String) {
    val c = P.colors
    Box(Modifier.fillMaxWidth().padding(vertical = 8.dp), contentAlignment = Alignment.Center) {
        Box(Modifier.fillMaxWidth(0.86f).wrapContentWidth().noticeFace(c, RoundedCornerShape(16.dp)).padding(horizontal = 12.dp, vertical = 6.dp)) {
            Txt(text, P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 17.sp), color = c.foreground.copy(alpha = 0.78f), align = androidx.compose.ui.text.style.TextAlign.Center)
        }
    }
}

/** A day's label among the messages (my-3), and the same pill where it floats at the top. */
@Composable
private fun DayLabel(label: String, modifier: Modifier, onGone: () -> Unit) {
    androidx.compose.runtime.DisposableEffect(Unit) { onDispose(onGone) }
    Box(Modifier.fillMaxWidth().padding(vertical = 12.dp), contentAlignment = Alignment.Center) { DayPill(label, modifier) }
}

@Composable
private fun DayPill(label: String, modifier: Modifier = Modifier) {
    val c = P.colors
    Box(
        modifier
            .wallGlass(c, CircleShape).padding(horizontal = 12.dp, vertical = 4.dp),
    ) { Txt(label, P.type.caption.copy(fontSize = 12.sp, lineHeight = 18.sp), color = c.foreground.copy(alpha = 0.72f), weight = FontWeight.Medium) }
}

/**
 * What this chat is, in one small pill at the top of it (thread.tsx): a lock and "Encrypted", and how long messages last when they
 * disappear. It only says so: it isn't a key.
 */
@Composable
private fun IntroCard(chat: uniffi.parley_core.ChatRow?, onOpen: () -> Unit) {
    val c = P.colors
    val self = chat?.kind == "direct" && chat.otherId == null
    val words = when {
        self -> t("thread.intro.self")
        chat?.kind == "announcement" -> t("thread.intro.channel")
        else -> t("thread.intro.short")
    }
    val timer = chat?.disappearing ?: "off"
    val shape = if (self || chat?.kind == "announcement") RoundedCornerShape(16.dp) else CircleShape
    val style = P.type.caption.copy(fontSize = 12.sp, lineHeight = 17.sp, fontWeight = FontWeight.Normal, textAlign = androidx.compose.ui.text.style.TextAlign.Center)
    Box(Modifier.fillMaxWidth().padding(start = 8.dp, end = 8.dp, top = 16.dp, bottom = 12.dp), contentAlignment = Alignment.Center) {
        Row(
            Modifier
                .widthIn(max = 380.dp)
                .wallGlass(c, shape)
                .padding(horizontal = 14.dp, vertical = 5.dp),
            verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
        ) {
            val icon = if (chat?.kind == "announcement") Lucide.megaphone else Lucide.lock
            val tint = c.foreground.copy(alpha = 0.6f)
            BasicText(
                androidx.compose.ui.text.buildAnnotatedString { appendInlineContent("lock", "○"); append(words) },
                style = style.copy(color = c.foreground.copy(alpha = 0.75f)),
                inlineContent = mapOf("lock" to androidx.compose.foundation.text.InlineTextContent(androidx.compose.ui.text.Placeholder(15.sp, 11.sp, androidx.compose.ui.text.PlaceholderVerticalAlign.Center)) {
                    Box(Modifier.fillMaxSize(), contentAlignment = Alignment.CenterStart) { Icon(icon, tint, Modifier.offset(y = 0.5.dp), size = 11.dp, stroke = 2.3f) }
                }),
            )
            if (timer != "off") Row(Modifier.semantics(mergeDescendants = true) { contentDescription = t("thread.intro.disappearing", "length" to disappearingLength(timer)) }, verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                Icon(Lucide.timer, tint, size = 12.dp, stroke = 2.2f)
                BasicText(disappearingLength(timer), style = style.copy(color = c.foreground.copy(alpha = 0.75f)))
            }
        }
    }
}

/** pickers.tsx disappearingLength: "24 hours", "7 days", "90 days", in the reader's language. */
/** pickers.tsx disappearingLength: 24 hours, 7 days, 90 days, in the language's own words. */
internal fun disappearingLengthOf(value: String): String = disappearingLength(value)

// Made once per language and length: ICU builds a whole formatter each time it is asked, and the card asked on every redraw (a
// colour change in an open chat spent most of its time here).
private val disappearingNames = java.util.concurrent.ConcurrentHashMap<String, String>()

private fun disappearingLength(value: String): String = disappearingNames.getOrPut("${app.parley.android.data.Fmt.javaLocale}|$value") {
    val (n, unit) = when (value) { "24h" -> 24 to android.icu.util.MeasureUnit.HOUR; "7d" -> 7 to android.icu.util.MeasureUnit.DAY; else -> 90 to android.icu.util.MeasureUnit.DAY }
    android.icu.text.MeasureFormat.getInstance(app.parley.android.data.Fmt.javaLocale, android.icu.text.MeasureFormat.FormatWidth.WIDE).format(android.icu.util.Measure(n, unit))
}

/** Messages from before this phone joined the account, or ones whose key hasn't reached it: one card, with a way to ask again. */
@Composable
private fun WaitingCard(count: Int, which: () -> List<String>) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val scope = rememberCoroutineScope()
    var asked by remember { mutableStateOf(false) }
    Box(Modifier.fillMaxWidth().padding(horizontal = 24.dp, vertical = 10.dp), contentAlignment = Alignment.Center) {
        Column(Modifier.glass(c, RoundedCornerShape(18.dp)).padding(16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Txt(
                t("history.open"),
                P.type.subhead,
                color = c.mutedForeground,
                align = androidx.compose.ui.text.style.TextAlign.Center,
            )
            Spacer(Modifier.height(10.dp))
            Box(Modifier.glass(c, CircleShape).press(enabled = !asked) { asked = true; scope.launch { repo.engine.askForEarlier(); askForAgain(which()) } }.padding(horizontal = 16.dp, vertical = 8.dp)) {
                Txt(if (asked) t("thread.native.asked") else t("thread.askAgain"), P.type.subhead, weight = FontWeight.SemiBold)
            }
        }
    }
}

/** The top of a chat: back, who it is with (on its own pill), and the call buttons; no band behind them. */
/**
 * thread.tsx's search, on a phone: no band across the chat, a floating field of glass over the wallpaper with how many match
 * in it, a round key beside it to close, and the kinds of message to look for as pills under it, each coming in after the
 * field. The chat itself shows only what matches.
 */
@Composable
private fun SearchHeader(query: String, onQuery: (String) -> Unit, kind: String, onKind: (String) -> Unit, count: Int?, onStep: (Float) -> Unit, onLeave: () -> Unit, onClose: () -> Unit) {
    val c = P.colors
    var come by remember { androidx.compose.runtime.mutableFloatStateOf(0f) }
    // Its key stands exactly where the header's own ⋯ does.
    Column(Modifier.fillMaxWidth().statusBarsPadding().padding(top = 8.dp)) {
        app.parley.android.ui.components.MorphSearch(query, onQuery, t("thread.search.placeholder"), t("thread.search.close"), Modifier.padding(horizontal = 10.dp), onStep = { come = it; onStep(it) }, onLeave = onLeave, onClose = onClose) {
            androidx.compose.animation.AnimatedVisibility(
                count != null,
                enter = fadeIn(androidx.compose.animation.core.tween(160)) + androidx.compose.animation.scaleIn(Motion.webSpring, initialScale = 0.8f),
                exit = fadeOut(androidx.compose.animation.core.tween(120)) + androidx.compose.animation.scaleOut(androidx.compose.animation.core.tween(120), targetScale = 0.8f),
            ) {
                Box(Modifier.padding(start = 6.dp, end = 4.dp).clip(CircleShape).background(c.foreground.copy(alpha = 0.07f)).padding(horizontal = 8.dp, vertical = 2.dp)) {
                    val last = remember { intArrayOf(0) }
                    if (count != null) last[0] = count
                    Txt(t("thread.search.found", "count" to last[0]), P.type.caption.copy(fontSize = 12.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, weight = FontWeight.Medium)
                }
            }
        }
        // What kind of message to look for: each a key of its own, lit where it is tapped; the lit one tapped again lets go.
        app.parley.android.ui.components.TapChips(
            listOf("media" to (Lucide.image to "info.media.tabMedia"), "links" to (Lucide.link2 to "info.media.tabLinks"), "docs" to (Lucide.fileText to "info.media.tabDocs"), "audio" to (Lucide.mic to "info.media.tabAudio")).map { (k, look) -> app.parley.android.ui.components.ChipChoice(k, t(look.second), icon = look.first) },
            kind.takeIf { it != "all" }, Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = ((come - 0.3f) / 0.7f).coerceIn(0f, 1f); translationY = (1f - come) * -8.dp.toPx() }.semantics { contentDescription = t("thread.search.filters") }, padding = PaddingValues(start = 12.dp, end = 12.dp, top = 8.dp, bottom = 18.dp),
        ) { k -> onKind(if (kind == k) "all" else k) }
    }
}

/** thread.tsx kindMatches: the kinds of message a search can be narrowed to. */
private fun searchKindMatches(m: MessageRow, kind: String): Boolean = when (kind) {
    "media" -> m.kind == "image" || m.kind == "album" || m.kind == "video"
    "links" -> m.kind == "text" && Regex("https?://|www\\.", RegexOption.IGNORE_CASE).containsMatchIn(m.body)
    "docs" -> m.kind == "document"
    "audio" -> m.kind == "voice"
    else -> true
}

/** A call from the chat's header: one to one, or the group's (joining one already going). */
private fun headerCall(chat: uniffi.parley_core.ChatRow?): (Boolean) -> Unit = { video: Boolean ->
    val other = chat?.otherId
    if (chat?.kind != "direct" || other == null) {
        val id = chat?.id
        if (id != null) app.parley.android.calls.CallPermissions.ask(video) { ok ->
            if (!ok) return@ask app.parley.android.ui.components.Toasts.show(if (video) t("calls.end.permission") else t("calls.native.needMic"))
            if (app.parley.android.calls.GroupCalls.live.value.containsKey(id)) app.parley.android.calls.GroupCalls.join(id) else app.parley.android.calls.GroupCalls.start(id, video)
        }
    }
    else app.parley.android.calls.CallPermissions.ask(video) { ok ->
        if (ok) app.parley.android.calls.Calls.start(other, video)
        else app.parley.android.ui.components.Toasts.show(if (video) t("calls.end.permission") else t("calls.native.needMic"))
    }
}

/** thread.tsx PORTRAIT_FADE: under the portrait header the messages fade out as they go up, so it stands on the wallpaper alone. */
private fun Modifier.portraitFade(head: androidx.compose.ui.unit.Dp): Modifier = this
    .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.Offscreen }
    .drawWithContent {
        drawContent()
        // See-through: the messages go on behind the picture, the name and the keys, and fade out only near the very top, over
        // the status bar and the keys' row (the header's own height less the picture and the name, 154 - 100).
        val end = (head.toPx() - 100.dp.toPx()).coerceAtLeast(24.dp.toPx())
        val start = (end - 50.dp.toPx()).coerceAtLeast(0f)
        drawRect(
            androidx.compose.ui.graphics.Brush.verticalGradient(0f to Color.Transparent, (start / size.height) to Color.Transparent, (end / size.height) to Color.Black, 1f to Color.Black),
            blendMode = androidx.compose.ui.graphics.BlendMode.DstIn,
        )
    }

/**
 * The Plus chat style "Portrait" (portrait-head.tsx): the picture large in the middle, under it one glass tile with the name and
 * how they are; a round glass back key at one side, and at the other the call key (its picker is classic's own, CallPicker) and the … key. A tap on the picture or the name opens the chat's info.
 */
@Composable
private fun PortraitHeader(nav: Navigator, chat: uniffi.parley_core.ChatRow?, typing: Map<String, String>, group: Boolean) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val other = chat?.otherId?.let { repo.person(it) }
    val typers = typing.mapNotNull { (id, kind) -> repo.person(id)?.name?.substringBefore(' ')?.let { it to kind } }
    val activity = app.parley.android.ui.chats.activityLine(typers, !group, list = false)
    val selfChat = chat?.kind == "direct" && (chat.otherId == null || chat.otherId == repo.me.value?.id) && chat.memberIds.all { it == repo.me.value?.id }
    val online = activity == null && chat?.kind == "direct" && chat.online && !chat.blocked && !selfChat
    val line = when {
        activity != null -> activity.second
        chat == null -> ""
        selfChat -> t("chats.messageYourselfHint")
        // Online shows as the green dot on the picture alone: the tile under it is just the name.
        chat.kind == "direct" -> if (chat.blocked) t("thread.blocked") else if (online) "" else app.parley.android.data.Fmt.lastSeenText(false, other?.lastSeen)
        chat.kind == "announcement" -> t("thread.channelSubtitle", "count" to chat.memberIds.size)
        else -> {
            val me = repo.me.value?.id
            val others = chat.memberIds.filter { it != me }.mapNotNull { repo.person(it)?.name?.substringBefore(' ') }
            if (others.isEmpty()) t(if (chat.exited) "thread.noLongerIn" else "thread.justYou") else app.parley.android.ui.chats.nameList(if (chat.exited) others else others + t("common.you"))
        }
    }
    val openInfo = { if (chat?.kind == "group") nav.push(Route.GroupInfo(chat.id)) else chat?.otherId?.let { nav.push(Route.Person(it)) } ?: Unit }
    val call = headerCall(chat)
            val going by app.parley.android.calls.GroupCalls.live.collectAsStateWithLifecycle()
    val glassKey = Modifier.size(44.dp).liquidGlass(c, CircleShape)
    val inIt = if (chat == null || chat.kind == "direct" || chat.kind == "announcement") null else chat.memberIds.filter { it != repo.me.value?.id }.mapNotNull { repo.person(it)?.name?.substringBefore(' ') }.let { if (it.isEmpty()) null else if (chat.exited) it else it + t("common.you") }
    // The tile's own width at most (300), less its two sides.
    val wide = with(androidx.compose.ui.platform.LocalDensity.current) { 270.dp.roundToPx() }
    Box(Modifier.fillMaxWidth().statusBarsPadding().padding(start = 10.dp, end = 10.dp, top = 8.dp)) {
        if (!app.parley.android.ui.nav.LocalNoBack.current) Box(Modifier.align(Alignment.TopStart).railKey(0).morphKey("back", "chevron") { Icon(Lucide.chevronLeft, c.foreground, Modifier.offset(x = (-1).dp), size = 26.dp, stroke = 2.1f) }.then(glassKey).semantics { contentDescription = t("chats.backToChats"); role = androidx.compose.ui.semantics.Role.Button }.press(scaleTo = 0.92f) { nav.pop() }, contentAlignment = Alignment.Center) {
            Icon(Lucide.chevronLeft, c.foreground, Modifier.offset(x = (-1).dp), size = 26.dp, stroke = 2.1f)
        }
        Column(Modifier.align(Alignment.TopCenter).widthIn(max = 300.dp).press(scaleTo = 0.97f) { openInfo() }, horizontalAlignment = Alignment.CenterHorizontally) {
            Box {
                Avatar(chat?.name ?: "", chat?.hue ?: 0, chat?.photo ?: "", 68.dp, Modifier.softShadow(CircleShape, androidx.compose.ui.graphics.shadow.Shadow(radius = 30.dp, spread = (-14).dp, color = Color.Black.copy(alpha = 0.5f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 12.dp))))
                if (online) {
                    val pop = remember { Animatable(0f) }
                    LaunchedEffect(Unit) { pop.animateTo(1f, Motion.springOf(0.3f)) }
                    Box(Modifier.align(Alignment.BottomEnd).padding(end = 3.dp, bottom = 3.dp).size(15.dp).graphicsLayer { scaleX = pop.value; scaleY = pop.value }.clip(CircleShape).background(c.background).padding(3.dp).clip(CircleShape).background(c.live))
                }
            }
            Column(
                Modifier.padding(top = 8.dp)
                    .softShadow(RoundedCornerShape(18.dp), androidx.compose.ui.graphics.shadow.Shadow(radius = 24.dp, spread = (-16).dp, color = Color.Black.copy(alpha = 0.55f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 10.dp)))
                    // Frosted clear glass: what goes by under it is only a blur, so the name is always read.
                    .liquidGlass(c, RoundedCornerShape(16.dp))
                    .then(Modifier.animateContentSize())
                    .padding(start = 13.dp, end = 13.dp, top = 5.dp, bottom = 5.dp),
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Txt(chat?.name ?: "", P.type.headline.copy(fontSize = 16.5.sp, lineHeight = 20.sp, letterSpacing = (-0.2).sp), maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                    if (chat?.kind == "announcement") Icon(Lucide.megaphone, c.mutedForeground, size = 14.dp, stroke = 1.8f)
                }
                if (line.isNotEmpty()) androidx.compose.animation.AnimatedContent(
                    Triple(activity?.first, online, line),
                    transitionSpec = { (fadeIn(Motion.webSpring) + androidx.compose.animation.slideInVertically(Motion.springOf(0.28f)) { it / 2 }) togetherWith (fadeOut(androidx.compose.animation.core.tween(120)) + androidx.compose.animation.slideOutVertically(Motion.springOf(0.28f)) { -it / 2 }) },
                    label = "portraitLine",
                ) { (kind, on, words) ->
                    val quiet = P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 16.sp)
                    Row( verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        when {
                            kind != null -> {
                                if (kind == "typing") app.parley.android.ui.chats.TypingDots(c.live) else app.parley.android.ui.chats.ActivityMark(kind)
                                Txt(words, quiet.copy(fontWeight = FontWeight.Medium), color = c.liveInk, maxLines = 1)
                            }
                            on -> {
                                Box(Modifier.size(7.dp).clip(CircleShape).background(c.live))
                                Txt(app.parley.android.data.Fmt.lastSeenText(true, other?.lastSeen), quiet.copy(fontWeight = FontWeight.Medium), color = c.liveInk, maxLines = 1)
                            }
                            else -> Txt(if (inIt != null) namesIn(inIt, wide, quiet) else words, quiet, color = c.mutedForeground, maxLines = 1)
                        }
                    }
                }
            }
        }
        app.parley.android.ui.nav.PageKeys(if (app.parley.android.ui.nav.LocalNoBack.current) 0 else 1, Modifier.align(Alignment.TopEnd), gap = 8.dp) {
            if (chat != null && !selfChat && !chat.blocked && chat.kind != "announcement") CallPicker(chat, chat.kind == "group" && going.containsKey(chat.id), call)
            if (chat != null && selfChat) Box(glassKey.semantics { contentDescription = t("info.media.title") }.press(scaleTo = 0.92f) { nav.push(Route.SharedMedia(chat.id)) }, contentAlignment = Alignment.Center) {
                Icon(Lucide.folder, c.foreground, size = 19.dp, stroke = 1.8f)
            }
            var moreAt by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
            val moreAway = LocalMoreAway.current
            Box(Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (moreAway) 0f else 1f }.morphKey("more", "ellipsis") { Icon(Lucide.ellipsis, c.foreground, size = 23.dp, stroke = 2f) }.then(glassKey).onGloballyPositioned { moreAt = it.boundsInWindow() }.semantics { contentDescription = t("thread.moreOptions"); role = androidx.compose.ui.semantics.Role.Button }.press(scaleTo = 0.92f) { chat?.let { threadMore(nav, it, moreAt) } }, contentAlignment = Alignment.Center) {
                Icon(Lucide.ellipsis, c.foreground, size = 20.dp, stroke = 1.9f)
            }
        }
    }
}

/** A group's people as many as fit in [room], each name whole, and how many more there are ("Marcus, Jack +3"); never a name cut short. */
@Composable
private fun namesIn(names: List<String>, room: Int, style: androidx.compose.ui.text.TextStyle): String {
    val measure = androidx.compose.ui.text.rememberTextMeasurer(8)
    val density = androidx.compose.ui.platform.LocalDensity.current
    return remember(names, room, style, density) {
        val all = app.parley.android.ui.chats.nameList(names)
        fun fits(s: String) = measure.measure(s, style, maxLines = 1).size.width <= room
        if (room <= 0 || fits(all)) all
        else (names.size - 1 downTo 1).asSequence().map { n -> app.parley.android.ui.chats.nameList(names.take(n)) + " +" + app.parley.android.data.Fmt.number(names.size - n) }.firstOrNull(::fits) ?: all
    }
}

@Composable
private fun ThreadHeader(nav: Navigator, chat: uniffi.parley_core.ChatRow?, typing: Map<String, String>, group: Boolean, tone: Boolean?) {
    val c = P.colors
    val ink = c.foreground
    val soft = c.mutedForeground
    val liveInk = c.liveInk
    val live0 = c.live
    val repo = ParleyApp.instance.repo
    val other = chat?.otherId?.let { repo.person(it) }
    val call = headerCall(chat)
    // thread.tsx: what they're doing ("typing…"), else online or last seen, a channel's followers, or a group's first names.
    val typers = typing.mapNotNull { (id, kind) -> repo.person(id)?.name?.substringBefore(' ')?.let { it to kind } }
    val activity = app.parley.android.ui.chats.activityLine(typers, !group, list = false)
    val live = activity != null
    // Message yourself: no calls, no presence; its files are a tap away instead (a folder key).
    val selfChat = chat?.kind == "direct" && (chat.otherId == null || chat.otherId == repo.me.value?.id) && chat.memberIds.all { it == repo.me.value?.id }
    // A business's category leads its line, with its online or last seen after it.
    val partnerBusiness = remember(other?.id) { other?.id?.takeIf { it != repo.me.value?.id }?.let { businessOf(it) } }
    val here = chat?.kind == "direct" && chat.online && !chat.blocked && chat.otherId != repo.me.value?.id
    val status = when {
        activity != null -> activity.second
        chat == null -> ""
        selfChat -> t("chats.messageYourselfHint")
        chat.kind == "direct" && !chat.blocked && partnerBusiness != null -> {
            val seen = app.parley.android.data.Fmt.lastSeenText(chat.online, other?.lastSeen)
            val category = app.parley.android.ui.settings.categoryName(partnerBusiness.optString("category"))
            if (seen.isNotEmpty()) t("thread.business.headerLine", "category" to category, "seen" to seen) else category
        }
        chat.kind == "direct" -> if (chat.blocked) t("thread.blocked") else app.parley.android.data.Fmt.lastSeenText(chat.online, other?.lastSeen).ifEmpty { t("thread.tapForInfo") }
        chat.kind == "announcement" -> t("thread.channelSubtitle", "count" to chat.memberIds.size)
        else -> {
            val me = repo.me.value?.id
            val others = chat.memberIds.filter { it != me }.mapNotNull { repo.person(it)?.name?.substringBefore(' ') }
            if (others.isEmpty()) t(if (chat.exited) "thread.noLongerIn" else "thread.justYou")
            else app.parley.android.ui.chats.nameList(if (chat.exited) others else others + t("common.you"))
        }
    }
    // Who a group's line names, where that is what it says.
    val inIt = if (chat == null || chat.kind == "direct" || chat.kind == "announcement") null else chat.memberIds.filter { it != repo.me.value?.id }.mapNotNull { repo.person(it)?.name?.substringBefore(' ') }.let { if (it.isEmpty()) null else if (chat.exited) it else it + t("common.you") }
    // No bar: glass keys and a pill of glass with the picture and name, the messages passing under them.
    Box(Modifier.fillMaxWidth().statusBarsPadding()) {
    Row(Modifier.fillMaxWidth().padding(start = 10.dp, end = 10.dp, top = 8.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        // ui.tsx BackChevron: a chevron a size up from the icons beside it (29) and a little heavier (2.1).
        if (!app.parley.android.ui.nav.LocalNoBack.current) Box(Modifier.railKey(0).size(44.dp).morphKey("back", "chevron") { Icon(Lucide.chevronLeft, c.foreground, Modifier.offset(x = (-1).dp), size = 26.dp, stroke = 2.1f) }.liquidGlass(c, CircleShape).semantics { contentDescription = t("chats.backToChats"); role = androidx.compose.ui.semantics.Role.Button }.press { nav.pop() }, contentAlignment = Alignment.Center) {
            Icon(Lucide.chevronLeft, c.foreground, Modifier.offset(x = (-1).dp), size = 26.dp, stroke = 2.1f)
        }
        Row(
            Modifier
                .weight(1f)
                .height(44.dp)
                // Its own pill of glass, as the keys beside it: the messages pass under it and the words are always read.
                .liquidGlass(c, CircleShape)
                .press(scaleTo = 0.98f) { if (chat?.kind == "group") nav.push(Route.GroupInfo(chat.id)) else chat?.otherId?.let { nav.push(Route.Person(it)) } }
                .padding(start = 4.dp, end = 14.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Avatar(chat?.name ?: "", chat?.hue ?: 0, chat?.photo ?: "", 36.dp, online = here, mode = if (chat?.blocked == true || selfChat) "" else chat?.mode.orEmpty())
            Spacer(Modifier.width(10.dp))
            var room by remember { mutableIntStateOf(0) }
            Column(Modifier.weight(1f).onSizeChanged { room = it.width }) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    Txt(chat?.name ?: "", P.type.headline.copy(fontSize = 16.5.sp, lineHeight = 20.sp, letterSpacing = (-0.2).sp), color = ink, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                    if (chat?.kind == "announcement") Icon(Lucide.megaphone, soft, size = 14.dp, stroke = 1.8f)
                    else if (partnerBusiness != null) BusinessMark()
                }
                // "online" with its dot in the colour of someone being there; "typing…" the same colour; otherwise muted.
                // thread.tsx: "typing…" (a recording's mark before it) with the rising dots after; online in the colour of
                // someone being there, a business's category quiet before it; else the line in grey. Each slides in over the last.
                // Someone online with nothing else to say is just their name: the dot on their picture says it.
                val online = !live && here
                val dotOnly = online && partnerBusiness == null
                val key = when { live -> "a:" + activity!!.first; online -> "online"; else -> "status" }
                app.parley.android.ui.components.Folds(status.isNotEmpty() && !dotOnly) { androidx.compose.animation.AnimatedContent(
                    key to status, Modifier,
                    transitionSpec = {
                        if (initialState.first == targetState.first) androidx.compose.animation.EnterTransition.None togetherWith androidx.compose.animation.ExitTransition.None
                        else (fadeIn(Motion.webSpring) + androidx.compose.animation.slideInVertically(Motion.springOf(0.28f)) { it / 2 }) togetherWith (fadeOut(androidx.compose.animation.core.tween(120)) + androidx.compose.animation.slideOutVertically(Motion.springOf(0.28f)) { -it / 2 })
                    },
                    label = "headLine",
                ) { (k, words) ->
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        val quiet = P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 16.sp)
                        val strong = quiet.copy(fontWeight = FontWeight.Medium)
                        when {
                            k.startsWith("a:") -> {
                                val kind = k.removePrefix("a:")
                                if (kind != "typing") app.parley.android.ui.chats.ActivityMark(kind)
                                Txt(words, strong, color = liveInk, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                                if (kind == "typing") app.parley.android.ui.chats.TypingDots(live0)
                            }
                            k == "online" -> {
                                val seen = app.parley.android.data.Fmt.lastSeenText(true, other?.lastSeen)
                                if (partnerBusiness != null) Txt(app.parley.android.ui.settings.categoryName(partnerBusiness.optString("category")) + " ·", quiet, color = soft, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                                Box(Modifier.size(6.dp).clip(CircleShape).background(live0))
                                Txt(seen, strong, color = liveInk, maxLines = 1)
                            }
                            // "last seen today at 5:24 pm" is a little longer than its room on most phones: it is set smaller rather than cut at the time.
                            else -> if (inIt != null) Txt(namesIn(inIt, room, quiet), quiet, color = soft, maxLines = 1, modifier = Modifier.weight(1f, fill = false))
                            else androidx.compose.foundation.text.BasicText(
                                words, Modifier.weight(1f, fill = false), style = quiet.copy(color = soft), maxLines = 1, overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis,
                                autoSize = androidx.compose.foundation.text.TextAutoSize.StepBased(minFontSize = 10.sp, maxFontSize = 12.5.sp, stepSize = 0.25.sp),
                            )
                        }
                    }
                } }
            }
        }
        app.parley.android.ui.nav.PageKeys(if (app.parley.android.ui.nav.LocalNoBack.current) 0 else 1, gap = 8.dp) {
        if (selfChat && chat != null) {
            Box(Modifier.size(44.dp).liquidGlass(c, CircleShape).semantics { contentDescription = t("info.media.title"); role = androidx.compose.ui.semantics.Role.Button }.press { nav.push(Route.SharedMedia(chat.id)) }, contentAlignment = Alignment.Center) {
                Icon(Lucide.folder, c.foreground, size = 20.dp, stroke = 1.8f)
            }
        } else if (chat != null && !chat.blocked && !chat.exited && chat.kind != "announcement") {
            val going by app.parley.android.calls.GroupCalls.live.collectAsStateWithLifecycle()
            CallPicker(chat, chat.kind == "group" && going.containsKey(chat.id), call)
        }
        var moreAt by remember { mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
        val moreAway = LocalMoreAway.current
        CircleButton(Lucide.ellipsis, t("thread.moreOptions"), Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (moreAway) 0f else 1f }.morphKey("more", "ellipsis") { Icon(Lucide.ellipsis, c.foreground, size = 23.dp, stroke = 2f) }.onGloballyPositioned { moreAt = it.boundsInWindow() }, size = 44.dp) { chat?.let { threadMore(nav, it, moreAt) } }
        }
    }
    }
}

/**
 * thread.tsx: the chat's … menu, kept short: Search, Mute and Favourite as small tiles across the top; the chat's info;
 * disappearing messages and the theme; and the rest (export, clear, block, report, exit, delete) folded into More.
 */
private fun threadMore(nav: Navigator, chat: uniffi.parley_core.ChatRow, anchor: androidx.compose.ui.geometry.Rect) {
    val repo = ParleyApp.instance.repo
    val direct = chat.kind == "direct"
    val group = !direct
    val now = System.currentTimeMillis()
    val muted = chat.mutedUntil == -1L || chat.mutedUntil > now
    val me = repo.me.value?.id
    val selfChat = direct && chat.otherId == me
    val partner = chat.otherId?.let { repo.person(it) }
    val privacy = chat.rawJson.contains("\"advancedPrivacy\":true")
    fun patch(p: org.json.JSONObject, done: String? = null) = repo.scope.launch { if (repo.tried { repo.engine.act(org.json.JSONObject().put("type", "chat").put("chatId", chat.id).put("patch", p).toString()) } && done != null) app.parley.android.ui.components.Toasts.show(done) }
    val rest = buildList {
        if (!privacy) add(app.parley.android.ui.components.MenuItem("export", t("info.export"), Lucide.download) { app.parley.android.ui.chats.ExportChat.open(chat) })
        add(app.parley.android.ui.components.MenuItem("clear", t("info.clear.action"), Lucide.eraser, danger = true) { app.parley.android.ui.chats.Decisions.clear(chat, nav, hasMessages = true, privacy = privacy) })
        if (direct && partner != null && !selfChat) {
            val first = partner.name.split(" ").first()
            add(app.parley.android.ui.components.MenuItem("block", if (chat.blocked) t("info.block.unblockName", "name" to first) else t("info.block.blockName", "name" to first), if (chat.blocked) Lucide.userCheck else Lucide.userX, danger = !chat.blocked) {
                app.parley.android.ui.chats.Decisions.block(partner.id, partner.name, !chat.blocked)
            })
        }
        add(app.parley.android.ui.components.MenuItem("report", if (group) t("info.report.group") else t("info.report.contact"), Lucide.flag, danger = true) { app.parley.android.ui.chats.ReportSheet.open(chat, null, nav) })
        if (group && !chat.exited) add(app.parley.android.ui.components.MenuItem("exit", t("info.exit.action"), Lucide.logOut, danger = true) { app.parley.android.ui.chats.Decisions.exit(chat, nav, emptyList(), null) })
        add(app.parley.android.ui.components.MenuItem("delete", t("chats.row.delete"), Lucide.trash2, danger = true) { app.parley.android.ui.chats.Decisions.remove(chat, nav) })
    }
    val dis = if (chat.disappearing.isEmpty() || chat.disappearing == "off") null else disappearingLengthOf(chat.disappearing)
    val items = buildList {
        add(app.parley.android.ui.components.MenuItem("search", t("common.search"), Lucide.search, strip = true, takes = true) { nav.toThread(chat.id, find = true) })
        add(app.parley.android.ui.components.MenuItem("mute", if (muted) t("chats.select.unmute") else t("chats.select.mute"), if (muted) Lucide.bell else Lucide.bellOff, strip = true) {
            if (muted) { patch(org.json.JSONObject().put("mutedUntil", 0), t("info.mute.unmuted")) } else app.parley.android.ui.chats.askMute(chat)
        })
        if (chat.screen.isEmpty() && !chat.exited && !selfChat) add(app.parley.android.ui.components.MenuItem("favorite", if (chat.favorite) t("chats.select.unfavourite") else t("chats.select.favourite"), if (chat.favorite) Lucide.heartOff else Lucide.heart, strip = true) {
            repo.scope.launch { repo.tried { repo.engine.setFavorite(chat.id, !chat.favorite) } }
        })
        add(app.parley.android.ui.components.MenuItem("info", if (group) t("info.groupInfo") else t("info.contactInfo"), Lucide.info) { if (direct) chat.otherId?.let { nav.push(Route.Person(it)) } else nav.push(Route.GroupInfo(chat.id)) })
        if (hasBoard(chat)) add(app.parley.android.ui.components.MenuItem("board", t("groups.board.title"), Lucide.stickyNote) { app.parley.android.ui.chats.BoardOverlay.show(chat.id) })
        // thread.tsx: a one-to-one chat's Shared page, what the two of you have sent each other in one place.
        if (direct && !selfChat) add(app.parley.android.ui.components.MenuItem("front", t("chats.front.open"), Lucide.layoutGrid) { nav.push(Route.SharedMedia(chat.id)) })
        add(app.parley.android.ui.components.MenuItem("dis", t("thread.disappearing.title"), Lucide.timer, detail = dis ?: t("thread.disappearing.off"), divider = true) { app.parley.android.ui.chats.DisappearingSheet.open(chat) })
        add(app.parley.android.ui.components.MenuItem("wall", t("thread.wallpaper.title"), Lucide.wallpaper) { Wallpapers.open(chat.id, chat.rawJson) })
        add(app.parley.android.ui.components.MenuItem("more", t("common.more"), Lucide.ellipsis, divider = true, children = rest) {})
    }
    app.parley.android.ui.components.Menus.show(app.parley.android.ui.components.MenuSpec(items, anchor = anchor))
}

/** The message box. The keyboard never opens by itself; it closes once a message is sent. */
@Composable
private fun Composer(chatId: String, replyTo: MessageRow?, replyHue: Int, onCancelReply: () -> Unit, editing: MessageRow?, onCancelEdit: () -> Unit, onEdit: (String, String) -> Unit, guard: (String, () -> Unit) -> Boolean = { _, _ -> false }, onAttach: () -> Unit, attachOpen: Boolean = false, plusAt: Array<androidx.compose.ui.layout.LayoutCoordinates?> = arrayOfNulls(1), attachItems: List<AttachItem> = emptyList(), onCloseAttach: () -> Unit = {}, members: List<uniffi.parley_core.Person> = emptyList(), canEveryone: Boolean = false, partnerBusiness: org.json.JSONObject? = null, partnerName: String = "", iAmBusiness: Boolean = false, onSend: (String) -> Unit) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val typeHereRef = remember { arrayOfNulls<androidx.compose.ui.focus.FocusRequester>(1) }
    // The words and where the cursor is (a name picked for an @ goes in with the cursor after it).
    var field by rememberSaveable(chatId, stateSaver = androidx.compose.ui.text.input.TextFieldValue.Saver) { mutableStateOf(androidx.compose.ui.text.input.TextFieldValue(repo.chat(chatId)?.draft.orEmpty(), androidx.compose.ui.text.TextRange(repo.chat(chatId)?.draft.orEmpty().length))) }
    val text by remember { androidx.compose.runtime.derivedStateOf { field.text } }
    fun setText(v: String) { field = androidx.compose.ui.text.input.TextFieldValue(v, androidx.compose.ui.text.TextRange(v.length)) }
    // The + menu's Schedule reads the words here, and empties the box once they're booked.
    androidx.compose.runtime.DisposableEffect(chatId) {
        ComposerWords.text[chatId] = { field.text }
        ComposerWords.clear[chatId] = { setText("") }
        ComposerWords.put[chatId] = { setText(it) }
        ComposerWords.focus[chatId] = { runCatching { typeHereRef[0]?.requestFocus() } }
        onDispose { ComposerWords.text.remove(chatId); ComposerWords.clear.remove(chatId); ComposerWords.focus.remove(chatId); ComposerWords.put.remove(chatId) }
    }
    // What was typed and not sent stays the chat's draft (composer.tsx): kept a second after the last key, and at once on the way out,
    // so leaving the chat, or the app, loses nothing; and it is there on this person's other devices. Words typed before Edit was
    // tapped wait in `aside` and come back after it.
    var aside by rememberSaveable(chatId) { mutableStateOf<String?>(null) }
    val drafts by remember(chatId) { repo.chats.map { all -> all.firstOrNull { it.id == chatId }?.draft }.distinctUntilChanged() }.collectAsStateWithLifecycle(repo.chat(chatId)?.draft)
    val kept = remember(chatId) { arrayOf(drafts.orEmpty()) }
    val keptAt = remember(chatId) { longArrayOf(0L) }
    val keepDraft = {
        val words = aside ?: field.text
        if (drafts != null && words != kept[0]) { kept[0] = words; keptAt[0] = android.os.SystemClock.uptimeMillis(); repo.engine.setDraft(chatId, words) }
    }
    // One written on another device comes in, and one sent from there goes, while nothing else has been typed here.
    LaunchedEffect(drafts) {
        val now = drafts ?: return@LaunchedEffect
        // An echo of what was kept here a moment ago, with newer words kept since, is not one from elsewhere.
        if (android.os.SystemClock.uptimeMillis() - keptAt[0] < 4_000) return@LaunchedEffect
        // Any message from here clears it on the server, a sticker or a GIF too: what was being typed stays, unless these very words were
        // what was sent (from another device).
        if (now.isEmpty() && field.text.isNotBlank()) {
            delay(900)
            val mine = kotlinx.coroutines.withContext(kotlinx.coroutines.Dispatchers.IO) { runCatching { repo.engine.messages(chatId, null, 6).lastOrNull { it.mine }?.body?.trim() }.getOrNull() }
            if (mine != field.text.trim()) { kept[0] = ""; keepDraft(); return@LaunchedEffect }
        }
        if (now != kept[0]) { if (aside == null && field.text == kept[0]) setText(now); kept[0] = now }
    }
    LaunchedEffect(text, aside) { delay(1000); keepDraft() }
    androidx.compose.runtime.DisposableEffect(chatId) { onDispose { keepDraft() } }
    androidx.lifecycle.compose.LifecycleEventEffect(androidx.lifecycle.Lifecycle.Event.ON_STOP) { keepDraft() }
    /** The box after a send (its draft goes with it), or after an edit (what was there before comes back). */
    fun emptied(edited: Boolean) {
        setText(if (edited) aside.orEmpty() else "")
        aside = null
        keepDraft()
    }
    val focus = LocalFocusManager.current
    // Photos waiting in the box for their words (StagedMedia): small tiles over the words, sent with them.
    val staged = StagedMedia.of(chatId)
    LaunchedEffect(editing?.id) { if (editing != null) { if (aside == null) aside = field.text; setText(editing.body) } }
    val context = LocalContext.current
    val density = androidx.compose.ui.platform.LocalDensity.current
    val measurer = SendPreview.measurer()
    // Where a send leaves from (SendFlight): the words' field, the pill around it, the recording bar.
    val fieldAt = remember { arrayOfNulls<androidx.compose.ui.layout.LayoutCoordinates>(1) }
    val pillAt = remember { arrayOfNulls<androidx.compose.ui.layout.LayoutCoordinates>(1) }
    // Saying something instead (Recording.kt): a voice or a round video, in pieces kept as they are made. One left unsent, by leaving
    // the chat, a call or a closed app, waits here paused.
    val rs = remember(chatId) { RecordState.of(chatId) }
    val canNote = repo.chat(chatId) != null
    val voiceTake = remember(chatId) { app.parley.android.data.VoiceTake(context.applicationContext, chatId) }
    val noteTake = remember(chatId) { app.parley.android.data.NoteTake.of(context, chatId) }
    val take: Take = if (rs.note) noteTake else voiceTake
    val recording = rs.on
    val feel = LocalHapticFeedback.current
    val owner = androidx.lifecycle.compose.LocalLifecycleOwner.current
    noteTake.attach(owner)
    fun pauseTake() {
        if (!rs.live) return
        take.pause()
        repo.typing(chatId, false)
        rs.from = 0f; rs.to = 1f
        rs.phase = RecPhase.Review
    }
    fun begin(locked: Boolean): Boolean {
        rs.once = false; rs.from = 0f; rs.to = 1f
        if (!take.start()) return false
        app.parley.android.data.Sounds.ui("record")
        repo.engine.typing(chatId, if (rs.note) "recordingVideo" else "recording")
        focus.clearFocus()
        if (locked) rs.phase = RecPhase.Locked
        return true
    }
    // Asked for once; a finger can't be kept on the key through the question, so it is held again after it.
    val askMic = androidx.activity.compose.rememberLauncherForActivityResult(androidx.activity.result.contract.ActivityResultContracts.RequestMultiplePermissions()) { got -> if (got.values.all { it }) rs.hint++ }
    fun allowed(): Boolean {
        val need = listOfNotNull(android.Manifest.permission.RECORD_AUDIO, if (rs.note) android.Manifest.permission.CAMERA else null).filter { androidx.core.content.ContextCompat.checkSelfPermission(context, it) != android.content.pm.PackageManager.PERMISSION_GRANTED }
        if (need.isNotEmpty()) askMic.launch(need.toTypedArray())
        return need.isEmpty()
    }
    androidx.compose.runtime.DisposableEffect(chatId) {
        voiceTake.onInterrupted = { pauseTake() }
        noteTake.onInterrupted = { pauseTake() }
        noteTake.onFull = { rs.from = 0f; rs.to = 1f; if (rs.live) rs.phase = RecPhase.Review }
        noteTake.onFail = { rs.phase = RecPhase.Idle; app.parley.android.ui.components.Toasts.show(t("media.scan.noCamera")) }
        if (rs.phase == RecPhase.Idle) { if (voiceTake.restore()) { rs.note = false; rs.phase = RecPhase.Review } else if (canNote && noteTake.restore()) { rs.note = true; rs.phase = RecPhase.Review } }
        onDispose {
            if (rs.live) { take.pause(); repo.typing(chatId, false) }
            noteTake.stopPlaying()
            rs.phase = RecPhase.Idle
        }
    }
    androidx.lifecycle.compose.LifecycleEventEffect(androidx.lifecycle.Lifecycle.Event.ON_STOP) { if (rs.live) pauseTake() }
    var lastTyping by remember { mutableLongStateOf(0L) }
    // The sticker panel opens in the keyboard's place (and the keyboard in its place), as WhatsApp's does.
    var panel by remember { mutableStateOf(false) }
    var bigPanel by remember { mutableStateOf(false) }
    LaunchedEffect(panel) { if (!panel) bigPanel = false }
    val keyboard = androidx.compose.ui.platform.LocalSoftwareKeyboardController.current
    val typeHere = remember { androidx.compose.ui.focus.FocusRequester() }
    typeHereRef[0] = typeHere
    // Whether the dock's going is a swap with the keys (they come up over it as it holds its place), not a fall on its own.
    val toKeys = remember { booleanArrayOf(false) }
    // Replying (a swipe, or Reply in a held message's menu) puts the cursor in the box with the keys up, ready to type.
    LaunchedEffect(replyTo?.id) {
        Moments.choose(chatId, replyTo)
        if (replyTo == null) return@LaunchedEffect
        delay(90)
        if (panel || attachOpen) toKeys[0] = true
        runCatching { typeHere.requestFocus() }
        keyboard?.show()
    }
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
    // composer.tsx: px 12, pt 8, pb 10 over the system bar; the + and the pill each a solid surface with a soft shadow under it.
    val nav = app.parley.android.ui.nav.LocalNav.current
    // An emoji picked goes in where the cursor is.
    val insert = { e: String ->
        val sel = field.selection
        val words = field.text.replaceRange(sel.min, sel.max, e)
        field = androidx.compose.ui.text.input.TextFieldValue(words, androidx.compose.ui.text.TextRange(sel.min + e.length))
    }
    // The emoji panel's delete key: what is selected, or the one character (a whole emoji, however it is made up) before the caret.
    val erase = {
        val sel = field.selection
        val from = if (!sel.collapsed) sel.min else android.icu.text.BreakIterator.getCharacterInstance().run { setText(field.text); if (sel.min > 0) preceding(sel.min) else 0 }
        if (from != sel.max) field = androidx.compose.ui.text.input.TextFieldValue(field.text.removeRange(from, sel.max), androidx.compose.ui.text.TextRange(from))
    }
    Column(Modifier.fillMaxWidth()) {
    Column(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = 8.dp, bottom = 10.dp)) {
        // A business's away note, and the item a customer is asking about, over the box (business-view.tsx).
        if (partnerBusiness != null) AwayBar(chatId, partnerName, partnerBusiness)
        if (editing == null) AskBar(chatId)
        // In a group, an @ being typed lists who can be named; picking one writes their full name.
        val asking = if (members.isEmpty() && !canEveryone) null else mentionQuery(text)
        if (asking != null && editing == null) MentionList(asking, members, canEveryone) { name ->
            setText(text.dropLast(asking.length + 1) + "@" + name + " ")
        }
        // A business's quick replies: "/" at the start of the box lists them, and picking one puts its words in the box.
        val quick = if (iAmBusiness && editing == null && asking == null) remember(text) { quickMatches(text) } else emptyList()
        var quickClosed by remember { mutableStateOf<String?>(null) }
        if (quick.isNotEmpty() && quickClosed != text) QuickList(quick, onPick = { r -> setText(r.optString("text")); quickClosed = r.optString("text") }, onManage = { nav?.push(Route.Business) })
        // Recording, nothing changes place: the + turns into the bin, the words give way to the voice inside the same pill, and the
        // microphone's key turns into the send key, all on one clock, in and out.
        val rec = animateFloatAsState(if (recording) 1f else 0f, Motion.springOf(0.36f), label = "recording")
        val dropVoice = {
            take.cancel()
            rs.phase = RecPhase.Idle
            repo.typing(chatId, false)
        }
        val sendVoice = {
            val once = rs.once; val from = rs.from; val to = rs.to; val reply = replyTo?.id; val moment = Moments.take(chatId)
            repo.typing(chatId, false)
            // It leaves the pill it was recorded in.
            SendFlight.armNext(chatId, pillAt[0]?.takeIf { it.isAttached }?.let { SendFlight.Place(it.boundsInWindow(), false) })
            if (rs.note) repo.sendNote(chatId, noteTake, from, to, reply, moment, once)
            else {
                voiceTake.pause()
                voiceTake.trim(from, to)
                val done = voiceTake.finish()
                if (done != null) {
                    val id = repo.sendVoice(chatId, done, reply, moment, once)
                    if (id == null) app.parley.android.ui.components.Toasts.show(t("errors.media.uploadFailed"))
                } else rs.hint++
            }
            rs.phase = RecPhase.Idle
            onCancelReply()
        }
        val goOn = {
            take.trim(rs.from, rs.to)
            rs.from = 0f; rs.to = 1f
            if (allowed() && take.start()) { rs.phase = RecPhase.Locked; repo.engine.typing(chatId, if (rs.note) "recordingVideo" else "recording") }
        }
        androidx.activity.compose.BackHandler(recording) { if (rs.live) pauseTake() else dropVoice() }
        Box {
        Row(verticalAlignment = Alignment.Bottom) {
            // The + turns into a × as its menu opens, on a spring with a little life (composer.tsx TURN).
            val turn by animateFloatAsState(if (attachOpen) 45f else 0f, Motion.springOf(0.3f, 0.32f), label = "plusTurn")
            // While it records the box has the whole width; paused, this is where it is thrown away.
            val away by animateFloatAsState(if (rs.live) 1f else 0f, Motion.springOf(0.34f), label = "plusAway")
            val bin by animateFloatAsState(if (rs.phase == RecPhase.Review) 1f else 0f, Motion.springOf(0.3f), label = "bin")
            Box(Modifier.layout { m, cs -> val p = m.measure(cs); layout((p.width * (1f - away)).toInt().coerceAtLeast(0), p.height) { p.place(((p.width * (1f - away)) - p.width).toInt(), 0) } }.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (1f - 1.6f * away).coerceIn(0f, 1f); val z = 1f - 0.4f * away; scaleX = z; scaleY = z }.padding(end = 8.dp)) {
            Box(
                Modifier.size(48.dp).onGloballyPositioned { plusAt[0] = it }.liquidGlass(c, CircleShape)
                    .semantics { contentDescription = if (recording) t("thread.voice.cancel") else if (attachOpen) t("thread.composer.closeAttach") else t("thread.composer.attach"); role = androidx.compose.ui.semantics.Role.Button }
                    .press(scaleTo = 0.92f) { if (recording) { dropVoice(); return@press }; if (!attachOpen) { focus.clearFocus(); keyboard?.hide(); panel = false }; onAttach() },
                contentAlignment = Alignment.Center,
            ) {
                Icon(Lucide.plus, c.foreground, Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; val k = bin; rotationZ = turn + 90f * k; alpha = (1f - 1.4f * k).coerceIn(0f, 1f); val s = 1f - 0.5f * k; scaleX = s; scaleY = s }, size = 24.dp, stroke = 1.9f)
                if (bin > 0.01f) Icon(Lucide.trash2, c.destructive, Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; val k = bin; rotationZ = -40f * (1f - k); alpha = (1.4f * k - 0.4f).coerceIn(0f, 1f); val s = 0.5f + 0.5f * k; scaleX = s; scaleY = s }, size = 21.dp, stroke = 1.9f)
            }
            }
            val pill = RoundedCornerShape(24.dp)
            Box(Modifier.weight(1f).onGloballyPositioned { pillAt[0] = it }) {
            // While it records there is no message box here: what is said of the recording stands free, each part in its own glass.
            if (away < 0.99f) Box(Modifier.matchParentSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (1f - away * 1.3f).coerceIn(0f, 1f) }.liquidGlass(c, pill))
            Column(Modifier.fillMaxWidth().heightIn(min = 48.dp).padding(4.dp)) {
                // Replying or editing: a slim quote inside the box, over the words.
                val quoted = editing ?: replyTo
                app.parley.android.ui.components.Folds(quoted != null) {
                    var last by remember { mutableStateOf(quoted) }
                    if (quoted != null) last = quoted
                    last?.let { q -> ComposerQuote(q, editing != null, replyHue, onCancel = { if (editing != null) { onCancelEdit(); emptied(true) } else onCancelReply() }) }
                }
                app.parley.android.ui.components.Folds(staged.isNotEmpty()) {
                    var last by remember { mutableStateOf(staged) }
                    if (staged.isNotEmpty()) last = staged
                    androidx.compose.foundation.lazy.LazyRow(
                        Modifier.fillMaxWidth().padding(start = 6.dp, end = 6.dp, top = 4.dp, bottom = 2.dp),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        items(last, key = { it.toString() }) { uri -> StagedThumb(uri, Modifier.animateItem()) { StagedMedia.remove(chatId, uri) } }
                    }
                }
                val words = P.type.body.copy(
                    fontSize = 15.5.sp, lineHeight = 22.sp,
                    lineHeightStyle = androidx.compose.ui.text.style.LineHeightStyle(androidx.compose.ui.text.style.LineHeightStyle.Alignment.Center, androidx.compose.ui.text.style.LineHeightStyle.Trim.None),
                )
                // Sending the words (the send key, or Enter when Enter sends is on in Chats).
                val sendWords: () -> Unit = sendWords@{
                    if (staged.isNotEmpty() && editing == null) {
                        StagedMedia.send[chatId]?.invoke(staged, text.trim())
                        StagedMedia.byChat.remove(chatId)
                        emptied(false)
                        return@sendWords
                    }
                    if (text.isBlank()) return@sendWords
                    val e = editing
                    // A card number, a code, a password or an ID number is asked about first; the words stay in the box.
                    val words0 = text.trim()
                    if (e == null && guard(words0) { onSend(words0); emptied(false) }) return@sendWords
                    if (e != null) onEdit(e.id, text.trim()) else {
                        // The words leave from where their first line sits in the box.
                        val f = fieldAt[0]?.takeIf { it.isAttached }
                        if (f != null) {
                            val p = f.localToWindow(androidx.compose.ui.geometry.Offset.Zero)
                            SendFlight.armNext(chatId, SendFlight.Words(p.x, p.y + with(density) { words.lineHeight.toPx() } / 2f, with(density) { words.fontSize.toPx() }, text.trim(), pillAt[0]?.takeIf { it.isAttached }?.boundsInWindow()))
                        }
                        onSend(text.trim())
                    }
                    emptied(e != null)
                    // The keys stay up for the next one. Going down with every send, they moved the chat under the words still flying into it.
                    if (e != null) focus.clearFocus()
                }
                Row(verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                    Box(Modifier.weight(1f)) {
                    Row(
                        Modifier.fillMaxWidth().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; val k = rec.value; alpha = (1f - 1.4f * k).coerceIn(0f, 1f); translationX = -14.dp.toPx() * k },
                        verticalAlignment = Alignment.Bottom, horizontalArrangement = Arrangement.spacedBy(2.dp),
                    ) {
                    // Emoji and stickers at the start of the pill; while the panel is up, the same key brings the keyboard back.
                    Box(
                        Modifier.size(40.dp).clip(CircleShape).background(if (panel) c.foreground.copy(alpha = 0.07f) else Color.Transparent)
                            .semantics { contentDescription = if (panel) t("thread.composer.keyboard") else t("thread.composer.emoji"); role = androidx.compose.ui.semantics.Role.Button }
                            .press(scaleTo = 0.92f) {
                                if (panel) {
                                    // Back to the keys: they come up over the panel, which holds its place under them until they are up.
                                    toKeys[0] = true
                                    panel = false
                                    runCatching { typeHere.requestFocus() }
                                    keyboard?.show()
                                } else { if (attachOpen) onCloseAttach(); focus.clearFocus(); keyboard?.hide(); panel = true }
                            },
                        contentAlignment = Alignment.Center,
                    ) {
                        val k by animateFloatAsState(if (panel) 1f else 0f, androidx.compose.animation.core.tween(200), label = "face")
                        Icon(Lucide.smile, c.mutedForeground, Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = 1f - k; val s = 1f - 0.5f * k; scaleX = s; scaleY = s }, size = 22.dp, stroke = 1.8f)
                        Icon(Lucide.keyboard, c.foreground, Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = k; val s = 0.5f + 0.5f * k; scaleX = s; scaleY = s }, size = 22.dp, stroke = 1.8f)
                    }
                    val enterSends = repo.settings.collectAsStateWithLifecycle().value.optBoolean("enterToSend")
                    Box(Modifier.weight(1f).heightIn(min = 40.dp, max = 168.dp).padding(horizontal = 4.dp, vertical = 9.dp)) {
                        // Words just sent stay where they were until their copy lifts them out (SendFlight), so they never blink
                        // out; the placeholder keeps away until they're clear, then fades back in.
                        val leaving = SendFlight.leaving[chatId]
                        LaunchedEffect(leaving) { if (leaving != null) { delay(1500); SendFlight.drop(chatId) } }
                        val quiet = SendFlight.quiet[chatId] == true || leaving != null
                        val hint by animateFloatAsState(if (quiet) 0f else 1f, if (quiet) androidx.compose.animation.core.snap() else androidx.compose.animation.core.tween(220, easing = androidx.compose.animation.core.LinearOutSlowInEasing), label = "hint")
                        if (text.isEmpty() && leaving != null) BasicText(leaving.text, style = words.copy(color = c.foreground))
                        else if (text.isEmpty()) Txt(if (editing != null) t("thread.composer.editPlaceholder") else t("thread.composer.placeholder"), words, color = c.mutedForeground, maxLines = 1, modifier = Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = hint })
                        BasicTextField(
                            value = field,
                            onValueChange = { field = it },
                            textStyle = words.copy(color = c.foreground),
                            cursorBrush = SolidColor(c.foreground),
                            keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences, imeAction = if (enterSends) androidx.compose.ui.text.input.ImeAction.Send else androidx.compose.ui.text.input.ImeAction.Default),
                            keyboardActions = androidx.compose.foundation.text.KeyboardActions(onSend = { sendWords() }),
                            modifier = Modifier.fillMaxWidth()
                                // A keyboard plugged in: Enter sends (Shift+Enter a new line) when Enter sends is on.
                                .onPreviewKeyEvent { ev ->
                                    if (enterSends && ev.key == androidx.compose.ui.input.key.Key.Enter && !ev.isShiftPressed) {
                                        if (ev.type == androidx.compose.ui.input.key.KeyEventType.KeyDown) sendWords()
                                        true
                                    } else false
                                }
                                .onGloballyPositioned { fieldAt[0] = it }.semantics { contentDescription = t("thread.composer.placeholder") }.focusRequester(typeHere).onFocusChanged { if (it.isFocused) { if (panel || attachOpen) toKeys[0] = true; panel = false; if (attachOpen) onCloseAttach() } },
                        )
                    }
                    }
                    if (recording || rec.value > 0.01f) {
                        // Being recorded, or paused to be heard and cut.
                        var review by remember { mutableStateOf(false) }
                        if (recording) review = rs.phase == RecPhase.Review
                        androidx.compose.animation.AnimatedContent(review, Modifier.align(Alignment.BottomStart).fillMaxWidth(), transitionSpec = { (androidx.compose.animation.fadeIn(androidx.compose.animation.core.tween(200, 60)) + androidx.compose.animation.scaleIn(Motion.springOf(0.34f), 0.96f)) togetherWith androidx.compose.animation.fadeOut(androidx.compose.animation.core.tween(120)) }, label = "take") { paused ->
                            if (!paused) RecordStrip(rs, take, { rec.value }, dropVoice)
                            else Box(Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (1.45f * rec.value - 0.45f).coerceIn(0f, 1f) }) { if (rs.note) NoteReview(rs, noteTake) else VoiceReview(rs, voiceTake) }
                        }
                    }
                    }
                    val canSend = text.isNotBlank() || (staged.isNotEmpty() && editing == null)
                    // One key: its metal stays, and only the mark on it turns from the microphone to the arrow (or the tick), and back.
                    // With the emoji, GIFs and stickers open it is an arrow, which opens them out to nearly the whole screen and back; with words to
                    // send the arrow stands beside it.
                    val opens = panel && !recording
                    val face = if (recording) 3 else if (editing != null && canSend) 2 else if (canSend) 1 else if (opens) 5 else 0
                    val turned by animateFloatAsState(if (bigPanel) 180f else 0f, Motion.springOf(0.34f), label = "arrow")
                    val widen = { feel.performHapticFeedback(HapticFeedbackType.TextHandleMove); bigPanel = !bigPanel }
                    androidx.compose.animation.AnimatedVisibility(opens && canSend, enter = androidx.compose.animation.fadeIn(androidx.compose.animation.core.tween(140)) + androidx.compose.animation.expandHorizontally(Motion.springOf(0.3f)), exit = androidx.compose.animation.fadeOut(androidx.compose.animation.core.tween(90)) + androidx.compose.animation.shrinkHorizontally(Motion.springOf(0.3f))) {
                        Box(Modifier.size(40.dp).clip(CircleShape).semantics { contentDescription = t(if (bigPanel) "thread.text.less" else "thread.text.more"); role = androidx.compose.ui.semantics.Role.Button }.press(scaleTo = 0.9f) { widen() }, contentAlignment = Alignment.Center) { Icon(Lucide.chevronUp, c.mutedForeground, Modifier.graphicsLayer { rotationZ = turned }, size = 22.dp, stroke = 2f) }
                    }
                        val held = face == 0 || rs.phase == RecPhase.Held
                        val direct = repo.chat(chatId)?.let { it.kind == "direct" && it.otherId != repo.me.value?.id } == true
                        Box(
                            Modifier.size(40.dp).metal(c, CircleShape)
                                .semantics { contentDescription = when (face) { 5 -> t(if (bigPanel) "thread.text.less" else "thread.text.more"); 2 -> t("thread.composer.saveEdit"); 1, 3 -> t("thread.composer.send"); else -> t(if (rs.note) "thread.videoNote.record" else "thread.voice.record") }; role = androidx.compose.ui.semantics.Role.Button }
                                .then(
                                    if (held && editing == null) Modifier.recordKey(rs, canNote, begin = { locked -> allowed() && begin(locked) }, send = sendVoice, drop = dropVoice)
                                    else Modifier.combinedClickable(
                                        interactionSource = null, indication = app.parley.android.ui.components.PressLook.of(0.92f), role = androidx.compose.ui.semantics.Role.Button,
                                        onLongClickLabel = t("thread.send.how"),
                                        onLongClick = if (face == 1 && staged.isEmpty() && canNote) ({
                                            feel.performHapticFeedback(HapticFeedbackType.LongPress)
                                            val said = text.trim()
                                            sendMenu(chatId, said, { fieldAt[0]?.takeIf { it.isAttached }?.let { SendPreview.home(it.boundsInWindow(), measurer, said, density) } }, direct, replyTo?.id, onSilent = {
                                                if (!guard(said) { onSend(SILENT + said); emptied(false) }) { onSend(SILENT + said); emptied(false) }
                                            }, onBooked = onCancelReply) { SendPreview.Face(said) }
                                        }) else null,
                                    ) {
                                        feel.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                                        if (face == 5) bigPanel = !bigPanel else if (face == 3) { if (recording) sendVoice() } else if (face != 0) sendWords()
                                    },
                                ),
                            contentAlignment = Alignment.Center,
                        ) {
                            for ((f, icon) in listOf(5 to Lucide.chevronUp, 0 to Lucide.mic, 4 to Lucide.video, 1 to app.parley.android.ui.icons.Glyphs.send, 2 to Lucide.check)) {
                                val here = f == (if (face == 3) 1 else if (face == 0 && rs.note) 4 else face)
                                val on by animateFloatAsState(if (here) 1f else 0f, Motion.springOf(0.32f), label = "keyFace")
                                if (here || on > 0.01f) Icon(icon, c.metalText, Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (1.6f * on - 0.6f).coerceIn(0f, 1f); val s = 0.4f + 0.6f * on; scaleX = s; scaleY = s; rotationZ = (if (f == 0 || f == 4) 50f else -50f) * (1f - on) + (if (f == 5) turned else 0f) }, size = if (f == 5) 22.dp else if (f == 0 || f == 4) 20.dp else 18.dp, stroke = if (f == 0 || f == 4) 1.9f else 2f)
                            }
                        }
                }
            }
        }
        }
        // Over the box without taking any room of their own.
        Box(Modifier.matchParentSize()) {
        RecordBloom(rs, take.level, canOnce = canNote, onSend = sendVoice, onPause = { pauseTake() }, onMore = goOn)
        UndoPill(chatId, Modifier.align(Alignment.TopStart).offset(y = (-46).dp))
        }
        }
    }
        ComposerDock(
            chatId = chatId,
            kind = if (attachOpen) "attach" else if (panel) "emoji" else null,
            toKeys = toKeys,
            attachItems = attachItems,
            onRunAttach = { item -> onCloseAttach(); item.run() },
            onClose = { panel = false; if (attachOpen) onCloseAttach() },
            onEmoji = insert,
            onDelete = if (field.text.isEmpty()) null else erase,
            pillAt = pillAt,
            replyTo = replyTo?.id,
            onSent = { panel = false; onCancelReply() },
            big = bigPanel,
        )
    }
}

/** The soft shadow under the composer's + and pill: 0 8 22 −14 black at 35%. */
private fun Modifier.dockLift(shape: androidx.compose.ui.graphics.Shape): Modifier =
    softShadow(shape, androidx.compose.ui.graphics.shadow.Shadow(radius = 22.dp, spread = (-14).dp, color = Color.Black.copy(alpha = 0.35f), offset = androidx.compose.ui.unit.DpOffset(0.dp, 8.dp)))

/** The message being replied to or edited, inside the composer's pill: whose (in their colour), a line of it, and a cancel key. */
@Composable
private fun ComposerQuote(q: MessageRow, editing: Boolean, hue: Int, onCancel: () -> Unit) {
    val c = P.colors
    Row(
        Modifier.padding(bottom = 4.dp).fillMaxWidth().clip(RoundedCornerShape(19.dp)).background(c.foreground.copy(alpha = 0.05f))
            .height(androidx.compose.foundation.layout.IntrinsicSize.Min).padding(start = 8.dp, end = 4.dp, top = 6.dp, bottom = 6.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        val (a, b) = app.parley.android.ui.theme.hueColors(hue)
        Box(Modifier.width(3.dp).fillMaxHeight().clip(CircleShape).background(if (editing) androidx.compose.ui.graphics.SolidColor(c.foreground) else androidx.compose.ui.graphics.Brush.verticalGradient(listOf(a, b))))
        Spacer(Modifier.width(10.dp))
        Column(Modifier.weight(1f).padding(vertical = 2.dp)) {
            val head = P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 15.6.sp)
            if (editing) Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Lucide.pencil, c.foreground, size = 12.dp, stroke = 2f)
                Spacer(Modifier.width(6.dp))
                Txt(t("thread.composer.editing"), head, weight = FontWeight.SemiBold, maxLines = 1)
            } else Txt(if (q.mine) t("common.you") else q.senderName.ifEmpty { t("common.unknown") }, head, color = app.parley.android.ui.theme.nameInk(hue, c.dark), weight = FontWeight.SemiBold, maxLines = 1)
            val moment = Moments.at[q.chatId]
            Row(verticalAlignment = Alignment.CenterVertically) {
            Txt(
                if (editing || q.kind == "text") q.body.replace('\n', ' ') else q.body.ifEmpty { if (q.kind == "voice") t("thread.preview.voice") else if (app.parley.android.data.VoicePlayer.isNote(q.metaJson)) t("thread.preview.videoNote") else app.parley.android.ui.chats.previewText(q.kind, "") },
                P.type.footnote.copy(fontSize = 13.sp, lineHeight = 16.25.sp), color = c.mutedForeground, maxLines = 1, modifier = Modifier.padding(top = 2.dp),
            )
            // To this moment of it; pressed, to all of it.
            if (!editing && moment != null) { Spacer(Modifier.width(7.dp)); MomentMark(moment, c.foreground, Modifier.padding(top = 2.dp).semantics { contentDescription = Moments.text(moment) }.press(scaleTo = 0.94f) { Moments.at.remove(q.chatId) }) }
            }
        }
        Spacer(Modifier.width(10.dp))
        Box(Modifier.size(28.dp).clip(CircleShape).semantics { contentDescription = t("common.cancel"); role = androidx.compose.ui.semantics.Role.Button }.press(scaleTo = 0.92f, onClick = onCancel), contentAlignment = Alignment.Center) {
            Icon(Lucide.x, c.mutedForeground, size = 15.dp, stroke = 2f)
        }
    }
}

/** Parley's stickers, pack by pack: a row of pack tabs, and the pack's stickers (their first frames) to tap and send. */
@Composable
internal fun StickerPage(onPick: (String) -> Unit) {
    val c = P.colors
    var pack by rememberSaveable { mutableStateOf(0) }
    val packs = Stickers.packs
    Column(Modifier.fillMaxSize().padding(top = 8.dp)) {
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
                val bytes = repo.engine.media("/stickers/still/$id.webp?r=18")
                android.graphics.BitmapFactory.decodeByteArray(bytes, 0, bytes.size)?.asImageBitmap()
            } catch (e: Exception) { null }
        }
    }
    Box(Modifier.aspectRatio(1f).padding(6.dp).flightTile().press(scaleTo = 0.9f, haptic = true, onClick = onClick), contentAlignment = Alignment.Center) {
        bmp?.let { androidx.compose.foundation.Image(it, null, Modifier.fillMaxSize()) }
    }
}

/**
 * thread.tsx messageItems, laid out short as on a phone: Reply, Copy, Forward and Star as small tiles across the top; what this
 * message alone offers (message privately, edit) under them; the rest folded into More; Delete last.
 */
/** A message in a broadcast list's thread (broadcast.tsx messageItems): copy its words, who it reached, or take it off this list. */
private fun listItems(m: MessageRow, list: org.json.JSONObject?): List<app.parley.android.ui.components.MenuItem> = buildList {
    val repo = ParleyApp.instance.repo
    if (m.ticks == "failed") add(app.parley.android.ui.components.MenuItem("retry", t("thread.send.retry"), Lucide.rotateCw) { repo.retry(m.id) })
    if (m.kind == "voice" && songIn(m.metaJson) == null) add(app.parley.android.ui.components.MenuItem("words", t(if (wordsOf(m) != null) "thread.voice.transcript" else "thread.voice.transcribe"), Lucide.captions) { toggleWords(m) })
    if (m.kind == "text") add(app.parley.android.ui.components.MenuItem("copy", t("common.copy"), Lucide.copy) { copyWords(m.body) })
    if (list != null && m.ticks != "failed") add(app.parley.android.ui.components.MenuItem("info", t("thread.msg.info"), Lucide.info) { app.parley.android.ui.chats.Broadcasts.info(m, list) })
    add(app.parley.android.ui.components.MenuItem("del", t("thread.msg.deleteForMe"), Lucide.trash2, danger = true, divider = isNotEmpty()) { repo.engine.deleteMessage(m.id, false) })
}

private fun messageItems(
    m: MessageRow,
    chat: uniffi.parley_core.ChatRow?,
    pinned: Boolean,
    group: Boolean,
    reply: () -> Unit,
    edit: () -> Unit,
    forward: () -> Unit,
    info: () -> Unit,
    privately: () -> Unit,
    pin: () -> Unit,
    react: () -> Unit,
    select: () -> Unit,
    admin: Boolean = false,
): List<app.parley.android.ui.components.MenuItem> {
    val repo = ParleyApp.instance.repo
    val exited = chat?.exited == true || chat?.blocked == true
    // Still going, or not sent: only what can be done with it here.
    if (m.ticks == "sending" || m.ticks == "failed") {
        val out = mutableListOf<app.parley.android.ui.components.MenuItem>()
        if (m.ticks == "failed") out += app.parley.android.ui.components.MenuItem("retry", t("thread.send.retry"), Lucide.rotateCw, false, null, null, false, false, emptyList()) { repo.retry(m.id) }
        if (m.kind == "voice" && songIn(m.metaJson) == null) out += app.parley.android.ui.components.MenuItem("words", t(if (wordsOf(m) != null) "thread.voice.transcript" else "thread.voice.transcribe"), Lucide.captions) { toggleWords(m) }
        if (m.kind == "text") out += app.parley.android.ui.components.MenuItem("copy", t("common.copy"), Lucide.copy, false, null, null, false, false, emptyList()) { copyWords(m.body) }
        out += app.parley.android.ui.components.MenuItem("delete", t("common.delete"), Lucide.trash2, true, null, null, out.isNotEmpty(), false, emptyList()) { repo.delete(m.id, false) }
        return out
    }
    val items = mutableListOf<app.parley.android.ui.components.MenuItem>()
    fun add(key: String, label: String, icon: app.parley.android.ui.icons.LineIcon, danger: Boolean = false, run: () -> Unit) {
        items += app.parley.android.ui.components.MenuItem(key, label, icon, danger, null, null, false, false, emptyList(), null, onSelect = run)
    }
    if (!exited) add("reply", t("thread.msg.reply"), Lucide.reply, run = reply)
    if (group && !m.mine && chat?.exited != true) add("private", t("thread.msg.privately"), Lucide.messageCircle, run = privately)
    // On a phone the row of quick reactions is already showing over the message, so this opens every emoji.
    if (chat?.exited != true) add("react", t("thread.react.open"), Lucide.smile, run = react)
    if (m.kind == "text") add("copy", t("common.copy"), Lucide.copy) { copyWords(m.body) }
    val forwardable = forwardable(m, chat)
    if (forwardable && !m.waiting) add("forward", t("thread.msg.forward"), Lucide.forward, run = forward)
    if (m.kind == "sticker" && !m.waiting) add("keep", t("thread.sticker.addFavourite"), Lucide.heart) { StickerShelf.saveSent(m) }
    if (!m.viewOnce) add("star", if (m.starred) t("thread.msg.unstar") else t("thread.msg.star"), Lucide.star) { repo.star(m.id, !m.starred) }
    // Remind me about this message, sealed for this person's devices (reminders.tsx). An event has its own on its card.
    if (m.kind != "event" && chat != null && !m.metaJson.contains("\"undecryptable\":true")) add("remind", reminderMenuLabel(m.id), Lucide.alarmClock) { remindSheet(m, chat) }
    if (!exited) add("pin", if (pinned) t("thread.msg.unpin") else t("thread.msg.pin"), Lucide.pin, run = pin)
    add("select", t("thread.msg.select"), Lucide.listChecks, run = select)
    val editable = (m.kind == "text" && !app.parley.android.data.Ledger.isMoney(m) && !isLocationAsk(m)) || (m.kind in setOf("image", "album", "video") && !m.viewOnce && m.body.isNotBlank())
    if (m.mine && editable && System.currentTimeMillis() - m.createdAt < 15 * 60_000 && !exited) add("edit", t("thread.msg.edit"), Lucide.pencil, run = edit)
    if (m.mine) add("minfo", t("thread.msg.info"), Lucide.info, run = info)
    add("delete", t("common.delete"), Lucide.trash2, danger = true) { askDelete(m, admin) }
    val strip = listOf("reply", "copy", "forward", "star")
    val foldKeys = setOf("remind", "pin", "minfo")
    val tiles = items.filter { it.key in strip }.map { app.parley.android.ui.components.MenuItem(it.key, it.label, it.icon, it.danger, null, null, false, true, emptyList(), null, onSelect = it.onSelect) }
    val folded = items.filter { it.key in foldKeys }
    val fold = folded.size > 1
    val main = items.filter { it.key !in strip && it.key != "delete" && (!fold || it.key !in foldKeys) }.sortedBy { if (it.key == "select") 0 else 1 }
    val del = items.filter { it.key == "delete" }.map { app.parley.android.ui.components.MenuItem(it.key, it.label, it.icon, true, null, null, true, false, emptyList(), null, onSelect = it.onSelect) }
    val more = if (fold) listOf(app.parley.android.ui.components.MenuItem("more", t("common.more"), Lucide.ellipsis, false, null, null, main.isNotEmpty(), false, folded) {}) else emptyList()
    return tiles + main + more + del
}

/** thread.tsx DeleteSheet for several: for everyone (all one's own, still in time) or for me. */
/** message-policy.ts: one's own for 60 hours after it went, or anyone's for an admin of the group (thread.tsx everyoneOk). */
private const val UNSEND_WINDOW_MS = 60L * 60 * 60_000
private fun everyoneOk(m: MessageRow, admin: Boolean) = !withMyself(m.chatId) && (if (m.mine) System.currentTimeMillis() - m.createdAt < UNSEND_WINDOW_MS else admin)

/** Message yourself: there is no one else to delete a message for. */
private fun withMyself(chatId: String) = ParleyApp.instance.repo.let { r -> r.chat(chatId)?.let { it.kind == "direct" && it.otherId == r.me.value?.id } == true }

private fun askDeleteMany(msgs: List<MessageRow>, admin: Boolean = false, done: () -> Unit) {
    val repo = ParleyApp.instance.repo
    val everyone = msgs.isNotEmpty() && msgs.all { everyoneOk(it, admin) }
    app.parley.android.ui.components.Sheets.show(if (msgs.size == 1) t("thread.deleteOne") else t("thread.deleteMany", "count" to msgs.size)) { close ->
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            val tall = Modifier.fillMaxWidth().height(48.dp)
            if (everyone) app.parley.android.ui.components.Button(t("thread.msg.deleteForEveryone"), tall, app.parley.android.ui.components.ButtonKind.Danger) { msgs.forEach { repo.delete(it.id, true) }; close(); done() }
            app.parley.android.ui.components.Button(t("thread.msg.deleteForMe"), tall, app.parley.android.ui.components.ButtonKind.Danger) { msgs.forEach { repo.delete(it.id, false) }; close(); done() }
        }
    }
}

private fun forwardable(m: MessageRow, chat: uniffi.parley_core.ChatRow?) = !m.waiting && !m.viewOnce && m.kind !in setOf("system", "call", "pin") && chat?.kind != "announcement" || (chat?.kind == "announcement" && !m.viewOnce)

/** thread.tsx quick: the chosen quick action, or off where it can't be done to this message. */
private fun quickFor(q: String, m: MessageRow, chat: uniffi.parley_core.ChatRow?, listMode: Boolean): String {
    return when {
        q == "off" || listMode || m.viewOnce || m.waiting || m.ticks == "sending" || m.ticks == "failed" -> "off"
        q == "forward" && (!forwardable(m, chat) || chat?.rawJson?.contains("\"advancedPrivacy\":true") == true) -> "off"
        q == "copy" && m.kind != "text" -> "off"
        q == "react" && chat?.exited == true -> "off"
        else -> q
    }
}

private fun copyWords(words: String) {
    val context = ParleyApp.instance
    (context.getSystemService(Context.CLIPBOARD_SERVICE) as ClipboardManager).setPrimaryClip(ClipData.newPlainText("message", words))
    app.parley.android.ui.components.Toasts.show(t("common.copied"))
}

/** thread.tsx DeleteSheet: Delete for everyone (one's own, while it still can be), Delete for me, Cancel. */
private fun askDelete(m: MessageRow, admin: Boolean = false) {
    val repo = ParleyApp.instance.repo
    app.parley.android.ui.components.Sheets.show(t("thread.deleteOne")) { close ->
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            val tall = Modifier.fillMaxWidth().height(48.dp)
            if (everyoneOk(m, admin)) app.parley.android.ui.components.Button(t("thread.msg.deleteForEveryone"), tall, app.parley.android.ui.components.ButtonKind.Danger) { repo.delete(m.id, true); close() }
            app.parley.android.ui.components.Button(t("thread.msg.deleteForMe"), tall, app.parley.android.ui.components.ButtonKind.Danger) { repo.delete(m.id, false); close() }
        }
    }
}

/** thread.tsx PinSheet: how long it stays at the top (24 hours, 7 days, 30 days, until unpinned), then Pin. */
private fun askPin(chatId: String, messageId: String, pinned: () -> Unit) {
    val repo = ParleyApp.instance.repo
    app.parley.android.ui.components.Sheets.show(t("thread.pinSheet.title")) { close ->
        var span by remember { mutableStateOf("week") }
        Column(Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 4.dp, bottom = 24.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            val c = P.colors
            Column(Modifier.fillMaxWidth().glass(c, RoundedCornerShape(20.dp))) {
                val choices = listOf("day", "week", "month", "always")
                choices.forEachIndexed { i, choice ->
                    Row(
                        Modifier.fillMaxWidth().height(52.dp).press(scaleTo = 0.99f) { span = choice }
                            .semantics { role = androidx.compose.ui.semantics.Role.RadioButton; selected = span == choice }
                            .padding(horizontal = 16.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Txt(t("thread.pinSheet.$choice"), P.type.body.copy(fontSize = 15.sp), modifier = Modifier.weight(1f))
                        app.parley.android.ui.components.PickMark(span == choice)
                    }
                    if (i < choices.lastIndex) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
                }
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                app.parley.android.ui.components.Button(t("common.cancel"), Modifier.weight(1f), app.parley.android.ui.components.ButtonKind.Glass) { close() }
                app.parley.android.ui.components.Button(t("thread.msg.pin"), Modifier.weight(1f), icon = Lucide.pin) {
                    try { repo.engine.pinMessage(chatId, messageId, true, span); pinned() } catch (e: Exception) { app.parley.android.ui.components.Toasts.show(t("errors.network")) }
                    close()
                }
            }
        }
    }
}

/** The quick reactions over a held message: six emoji, 40 each, 2 apart, on a crisp pill; one's own is lit. */
@Composable
internal fun ReactionBar(mine: String?, onMore: () -> Unit, onReact: (String) -> Unit) {
    val c = P.colors
    val six = remember { app.parley.android.ui.settings.quickReactions() }
    // A finger sliding along the reactions: the one under it grows and ticks as the finger reaches it, and lifting there picks
    // it (thread.tsx scrub). A slide that moved doesn't also pick the one it started on.
    var hovered by remember { mutableStateOf<String?>(null) }
    val feel = LocalHapticFeedback.current
    Row(
        Modifier.crisp(c, CircleShape).pointerInput(Unit) {
            val step = 42.dp.toPx()
            val pad = 6.dp.toPx()
            fun at(x: Float): String? = ((x - pad) / step).toInt().takeIf { x >= pad && it in six.indices }?.let { six[it] }
            awaitEachGesture {
                val down = awaitFirstDown(requireUnconsumed = false)
                var over = at(down.position.x)
                var moved = false
                while (true) {
                    val ev = awaitPointerEvent()
                    val ch = ev.changes.firstOrNull { it.id == down.id } ?: break
                    if (!ch.pressed) break
                    val now = at(ch.position.x)
                    if (now != over) {
                        over = now; moved = true; hovered = now
                        if (now != null) feel.performHapticFeedback(HapticFeedbackType.TextHandleMove)
                    }
                    if (moved) ch.consume()
                }
                hovered = null
                if (moved && over != null) onReact(over!!)
            }
        }.padding(6.dp),
        horizontalArrangement = Arrangement.spacedBy(2.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        six.forEachIndexed { i, e ->
            val inn = remember { Animatable(0f) }
            LaunchedEffect(Unit) { delay(20L + i * 25L); inn.animateTo(1f, Motion.webSpring) }
            val lift by animateFloatAsState(if (hovered == e) 1f else 0f, androidx.compose.animation.core.tween(150), label = "lift")
            Box(
                Modifier.size(40.dp)
                    .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = inn.value.coerceIn(0f, 1f); translationY = (1f - inn.value) * 8f * density - lift * 6.dp.toPx(); val s = (0.6f + 0.4f * inn.value) * (1f + 0.25f * lift); scaleX = s; scaleY = s }
                    .clip(CircleShape).background(if (mine == e) c.foreground.copy(alpha = 0.1f) else if (hovered == e) c.foreground.copy(alpha = 0.06f) else Color.Transparent)
                    .semantics { contentDescription = t("thread.react.with", "emoji" to e); role = androidx.compose.ui.semantics.Role.Button }
                    .press(scaleTo = 0.92f, haptic = true) { onReact(e) },
                contentAlignment = Alignment.Center,
            ) { BasicText(e, style = P.type.body.copy(fontSize = 24.sp, lineHeight = 28.sp)) }
        }
        // More reactions: every emoji, in a sheet.
        val inn = remember { Animatable(0f) }
        LaunchedEffect(Unit) { delay(170); inn.animateTo(1f, Motion.webSpring) }
        Box(
            Modifier.size(40.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = inn.value.coerceIn(0f, 1f); val s = 0.6f + 0.4f * inn.value; scaleX = s; scaleY = s }
                .clip(CircleShape).background(c.foreground.copy(alpha = 0.06f))
                .semantics { contentDescription = t("thread.react.more"); role = androidx.compose.ui.semantics.Role.Button }
                .press(scaleTo = 0.92f, onClick = onMore),
            contentAlignment = Alignment.Center,
        ) { Icon(Lucide.plus, c.mutedForeground, size = 20.dp, stroke = 1.9f) }
    }
}

/** Every emoji to react with (thread.tsx, More reactions): the emoji panel in a sheet; one tap reacts and closes it. */
internal fun reactSheet(onPick: (String) -> Unit) {
    // Its own title row: when the search is tapped, the title goes up out of sight, the field rises next to the close key and
    // the skin-tone hand leaves, all on one spring; they come back as the search is left.
    app.parley.android.ui.components.Sheets.show(null) { close ->
        val k by androidx.compose.animation.core.animateFloatAsState(if (DockSearch.focused) 1f else 0f, Motion.springOf(0.32f, 0f), label = "squeeze")
        Box(Modifier.fillMaxWidth().padding(top = 0.dp)) {
            Column(Modifier.fillMaxWidth()) {
                Box(
                    Modifier.fillMaxWidth().layout { mm, cc ->
                        val p = mm.measure(cc)
                        val h = (p.height * (1f - k)).toInt().coerceAtLeast(0)
                        layout(p.width, h) { p.placeWithLayer(0, h - p.height) { alpha = (1f - k * 1.6f).coerceIn(0f, 1f) } }
                    },
                ) {
                    Txt(t("thread.react.more"), P.type.title.copy(fontSize = 26.sp, lineHeight = 32.sp, letterSpacing = (-0.52).sp), modifier = Modifier.padding(start = 20.dp, end = 64.dp, top = 0.dp, bottom = 14.dp))
                }
                androidx.compose.runtime.CompositionLocalProvider(LocalSearchSqueeze provides { k }) {
                    EmojiPanel(onPick = { e -> onPick(e); close() }, height = 340.dp)
                }
            }
            app.parley.android.ui.components.CloseX(Modifier.align(Alignment.TopEnd).padding(end = 12.dp).offset(y = (-6 * (1 - k)).dp)) { close() }
        }
    }
}

/**
 * globals.css chat-paper: a chat's page is paper, not a flat fill: a fine grain under the messages, still while they scroll
 * over it (fractal noise at 0.8, in ink at 5.5%; in the dark, in ivory at 3.5%), tiled every 200.
 */
@Composable
internal fun Modifier.chatPaper(): Modifier {
    val dark = P.colors.dark
    val density = androidx.compose.ui.platform.LocalDensity.current.density
    val brush = remember(dark, density) {
        val n = 200
        val rnd = java.util.Random(7)
        val (ink, strength) = if (dark) intArrayOf(255, 247, 235) to 0.035f else intArrayOf(31, 26, 20) to 0.055f
        val px = IntArray(n * n) {
            val v = (rnd.nextFloat() + rnd.nextFloat() + rnd.nextFloat()) / 3f
            android.graphics.Color.argb((strength * v * 255f).roundToInt(), ink[0], ink[1], ink[2])
        }
        val bmp = android.graphics.Bitmap.createBitmap(px, n, n, android.graphics.Bitmap.Config.ARGB_8888)
        val side = (n * density).roundToInt()
        val scaled = android.graphics.Bitmap.createScaledBitmap(bmp, side, side, false)
        androidx.compose.ui.graphics.ShaderBrush(androidx.compose.ui.graphics.ImageShader(scaled.asImageBitmap(), androidx.compose.ui.graphics.TileMode.Repeated, androidx.compose.ui.graphics.TileMode.Repeated))
    }
    return this.background(brush)
}

/** thread.tsx's unread divider: hairlines either side of a small metal pill with the count. */
@Composable
private fun UnreadLine(count: Int, onSummarize: (() -> Unit)? = null) {
    val c = P.colors
    val words = t("thread.unreadDivider", "count" to count)
    Row(
        Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 12.dp).semantics { contentDescription = words },
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.weight(1f).height(1.dp).background(c.foreground.copy(alpha = 0.1f)))
        // Many unread: the line itself is the key to their summary, one tile with the bird (Summary.kt).
        if (onSummarize != null) Box(Modifier.padding(horizontal = 12.dp)) { SummarizeTile(count, onSummarize) }
        else Box(Modifier.padding(horizontal = 12.dp).clip(CircleShape).metal(c, CircleShape).padding(horizontal = 14.dp, vertical = 4.dp)) {
            Txt(words, P.type.caption.copy(fontSize = 12.sp), color = c.metalText, weight = FontWeight.SemiBold)
        }
        Box(Modifier.weight(1f).height(1.dp).background(c.foreground.copy(alpha = 0.1f)))
    }
}

/** Before words on their way out: they go with no sound at the other end. Never part of what is sent. */
private const val SILENT = "\u0000quiet\u0000"

/** The words of the message box as the message they will be, for the send key's menu to hold up. */
private object SendPreview {
    private val wide = 296.dp
    private val style @Composable get() = P.type.body.copy(fontSize = 15.5.sp, lineHeight = 22.sp)

    @Composable
    fun measurer(): (String, Int) -> androidx.compose.ui.unit.IntSize {
        val m = androidx.compose.ui.text.rememberTextMeasurer(2)
        val s = style
        return { words, most -> m.measure(words, s, maxLines = 6, overflow = androidx.compose.ui.text.style.TextOverflow.Ellipsis, constraints = androidx.compose.ui.unit.Constraints(maxWidth = most)).size }
    }

    /** Its box in the window, over where the words are being written. */
    fun home(field: androidx.compose.ui.geometry.Rect, measure: (String, Int) -> androidx.compose.ui.unit.IntSize, words: String, density: androidx.compose.ui.unit.Density): androidx.compose.ui.geometry.Rect = with(density) {
        val at = measure(words, (wide - 24.dp).roundToPx())
        androidx.compose.ui.geometry.Rect(androidx.compose.ui.geometry.Offset(field.left - 12.dp.toPx(), field.bottom - at.height - 7.dp.toPx()), androidx.compose.ui.geometry.Size(at.width + 24.dp.toPx() + 2f, at.height + 14.dp.toPx()))
    }

    @Composable
    fun Face(words: String) {
        val c = P.colors
        Box(Modifier.fillMaxWidth().clip(RoundedCornerShape(topStart = 20.dp, topEnd = 20.dp, bottomEnd = 6.dp, bottomStart = 20.dp)).background(c.bubbleOut).padding(horizontal = 12.dp, vertical = 7.dp)) {
            Txt(words, style, color = c.bubbleOutText, maxLines = 6)
        }
    }
}
