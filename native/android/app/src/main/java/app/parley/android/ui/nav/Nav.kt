package app.parley.android.ui.nav

import app.parley.android.ui.components.ground
import androidx.activity.compose.PredictiveBackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.Easing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.wrapContentWidth
import androidx.compose.ui.graphics.drawscope.clipPath
import androidx.compose.ui.graphics.drawscope.clipRect
import app.parley.android.ui.components.glassSource
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.ui.unit.sp
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.consumeWindowInsets
import androidx.compose.foundation.layout.statusBars
import androidx.compose.runtime.Composable
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.saveable.rememberSaveableStateHolder
import androidx.compose.runtime.setValue
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.util.VelocityTracker
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.launch
import kotlin.coroutines.cancellation.CancellationException
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

/** A screen the app can show. `key` keeps each one's saved state (scroll position, typed text) apart. */
sealed interface Route {
    val key: String

    data object Main : Route { override val key = "main" }
    data class Thread(val chatId: String) : Route { override val key = "thread:$chatId" }
    // The Parley AI chat (ai/AiChatScreen.kt), as /chats/parley-ai on the website.
    data object ParleyAi : Route { override val key = "parley-ai" }
    data object NewChat : Route { override val key = "newchat" }
    data class Person(val userId: String) : Route { override val key = "person:$userId" }
    data object Profile : Route { override val key = "profile" }
    data object Account : Route { override val key = "account" }
    data class Forward(val messageId: String) : Route { override val key = "forward:$messageId" }
    data class NewPoll(val chatId: String) : Route { override val key = "new-poll:$chatId" }
    data class NewChannelPoll(val channelId: String) : Route { override val key = "new-channel-poll:$channelId" }
    data class GroupInfo(val chatId: String) : Route { override val key = "group-info:$chatId" }
    data class EditGroup(val chatId: String) : Route { override val key = "edit-group:$chatId" }
    data class AddMembers(val chatId: String) : Route { override val key = "add-members:$chatId" }
    data object Username : Route { override val key = "username" }
    data object Privacy : Route { override val key = "privacy" }
    data class Visibility(val setting: String, val title: String) : Route { override val key = "visibility:$setting" }
    data object Notifications : Route { override val key = "notifications" }
    data object ChatSettings : Route { override val key = "chat-settings" }
    data object AiSettings : Route { override val key = "ai-settings" }
    data object ChatBackup : Route { override val key = "chat-backup" }
    data object Imports : Route { override val key = "imports" }
    data class ImportedChat(val id: String) : Route { override val key = "imported:$id" }
    data object Devices : Route { override val key = "devices" }
    data object DeleteAccount : Route { override val key = "delete-account" }
    data class Info(val title: String, val body: String) : Route { override val key = "info:$title" }
    data class Status(val userId: String) : Route { override val key = "status:$userId" }
    data object StatusArchive : Route { override val key = "status-archive" }
    data class ArchivedUpdate(val id: String) : Route { override val key = "archived-update:$id" }
    data object NewTextStatus : Route { override val key = "new-text-status" }
    data object NewGroup : Route { override val key = "new-group" }
    data object NewBroadcast : Route { override val key = "new-broadcast" }
    data class BroadcastInfo(val listId: String) : Route { override val key = "broadcast-info:$listId" }
    data class Starred(val chatId: String?) : Route { override val key = "starred:${chatId ?: "all"}" }
    data class MessageInfo(val chatId: String, val messageId: String) : Route { override val key = "info:$messageId" }
    data object LockedChats : Route { override val key = "locked-chats" }
    data class Channel(val id: String) : Route { override val key = "channel:$id" }
    data object ChannelsDirectory : Route { override val key = "channels" }
    data object NewContact : Route { override val key = "new-contact" }
    data class ChannelComments(val postId: String) : Route { override val key = "channel-comments:$postId" }
    data class LockChat(val chatId: String, val lock: Boolean) : Route { override val key = "lock-chat:$chatId" }
    data class Report(val chatId: String) : Route { override val key = "report:$chatId" }
    data class SharedMedia(val chatId: String) : Route { override val key = "shared:$chatId" }
    data object Blocked : Route { override val key = "blocked" }
    data object AppLock : Route { override val key = "app-lock" }
    /** Who owes who (ui/money): everyone, one person, or what is left of a group's bills. */
    data class Money(val with: String? = null, val chatId: String? = null) : Route { override val key = "money:${with ?: chatId ?: "all"}" }
    /** Everything with a day to it (ui/calendar), of one chat or of all; `day`: the day it opens on, or 0 for today. */
    data class Calendar(val chatId: String? = null, val day: Long = 0L) : Route { override val key = "calendar:${chatId ?: "all"}" }
    /** Photos for each other's home screen (home/HomePhotosScreen.kt), the camera they are taken with, and one looked at. */
    data object HomePhotos : Route { override val key = "home-photos" }
    data class HomeCamera(val to: String? = null) : Route { override val key = "home-camera" }
    data class HomeViewer(val messageId: String) : Route { override val key = "home-viewer:$messageId" }
    data object Requests : Route { override val key = "requests" }
    data object Communities : Route { override val key = "communities" }
    data object Archived : Route { override val key = "archived" }
    data object Safety : Route { override val key = "safety" }
    data object Help : Route { override val key = "help" }
    data object Appearance : Route { override val key = "appearance" }
    data object MeetSettings : Route { override val key = "meet-settings" }
    data object YourData : Route { override val key = "your-data" }
    /** Manage storage; `view`: "" (all), "large", "biggest", "dupes", "status", "other", or "chat:<id>". */
    data class ManageStorage(val view: String = "") : Route { override val key = "manage-storage:$view" }
    data object Family : Route { override val key = "family" }
    data object Business : Route { override val key = "business" }
    data object Plus : Route { override val key = "plus" }
    data class SafetyNumber(val userId: String) : Route { override val key = "safety-number:$userId" }
    /** A chat's disappearing-messages timer; null for the one new chats start with. */
    data class Timer(val chatId: String?) : Route { override val key = "timer:${chatId ?: "default"}" }
    data class NewPhotoStatus(val uri: String) : Route { override val key = "new-photo-status:$uri" }
    data class NewVideoStatus(val uri: String) : Route { override val key = "new-video-status:$uri" }
    data class NewCollage(val uris: List<String>) : Route { override val key = "new-collage:${uris.hashCode()}" }
}

/**
 * A stack of screens that moves as the website's push does (screen-push.tsx): a pushed screen slides in over the one below,
 * which steps back 28% and dims under it, on iOS's curve (340 ms in, 290 ms out); going back reverses it. A move cut short by
 * the next one (back tapped mid-slide) hands over from where it got to. The back button, the predictive back gesture and a
 * pull from the left edge all go back, and a pull follows the finger, then goes or settles by how far and how fast it moved.
 * The top two screens are composed in one place, keyed by route, so the screen below keeps its whole state when it comes
 * back to the top: nothing is rebuilt at the end of a move.
 */
data class ThreadAsk(val chatId: String, val focus: String?, val find: Boolean)

private enum class Move { In, Out, Swap }

@Stable
class Navigator(private val scope: CoroutineScope) {
    companion object {
        /** The app's one, for the picture tests to open pages with. */
        @androidx.annotation.VisibleForTesting internal var here: java.lang.ref.WeakReference<Navigator>? = null
    }
    init { here = java.lang.ref.WeakReference(this) }

    val stack = mutableStateListOf<Route>(Route.Main)
    /** 1: the top screen fully in. 0: fully off (the one below shows). */
    val shown = Animatable(1f)
    private var move by mutableStateOf<Move?>(null)
    private var job: Job? = null
    /** Laid out for a big screen (NavHost): the chats on the left, what they open on the right. */
    var wide by mutableStateOf(false)
    /** What the window is, and so where the tabs stand (Rail.kt). */
    var form by mutableStateOf(Form.Phone)
    /** The last touch was on the list, not on what it opened: what it opens next takes that one's place. */
    internal var fromList = false
    /** The move now running changes one page for another beside the list: it comes up in place rather than sliding in. */
    internal var soft by mutableStateOf(false)
        private set
    /** What each tab had open beside it, for coming back to. */
    private val left4 = HashMap<app.parley.android.ui.Tab, List<Route>>()
    internal val put: List<Route> get() = left4.values.flatten()

    /** Another tab, picked at the side: what is open stays with its own tab. The tab already open goes back to its start. */
    fun toTab(from: app.parley.android.ui.Tab, to: app.parley.android.ui.Tab) {
        if (pulling) return
        settle()
        if (from == to) { if (stack.size == 2) pop() else if (stack.size > 2) { while (stack.size > 2) stack.removeAt(1); pop() }; return }
        left4[from] = stack.drop(1).filter { !it.isSheet && !it.isWhole }
        left = null
        while (stack.size > 1) stack.removeAt(stack.lastIndex)
        left4.remove(to)?.let { stack.addAll(it) }
    }
    /** A finger (or the system's back gesture) has the top screen. */
    var pulling by mutableStateOf(false)
        private set
    val busy: Boolean get() = move != null || pulling
    /** The page on its way in has the same ⋯ at its top as the one it leaves: a menu goes into that key. */
    val keepsKey: Boolean get() = busy && stack.lastOrNull().let { it is Route.Person || it is Route.GroupInfo } && stack.getOrNull(stack.size - 2) is Route.Thread

    val canPop get() = stack.size > 1

    /** A page open inside the top screen (a channel's own page over its posts): a pull from the edge closes that first. */
    var layer: (() -> Unit)? = null

    /**
     * The page that has finished leaving. Its place in the stack and [shown] can't change in the same drawn frame: the numbers are
     * read as a frame is drawn, the stack when the screen is next composed, so for one frame the page that had just slid off stood
     * back in its place, whole. While this names the page still composed on top, it counts as off ([shownFor]).
     */
    private var left by mutableStateOf<String?>(null)
    fun shownFor(top: Route): Float = if (left == top.key) 0f else shown.value

    /** The screen the running move takes off the stack when it ends (the one going back, or the one a swap covers). */
    private var gone: String? = null

    private fun drop() {
        val k = gone ?: return
        gone = null
        val at = stack.indexOfLast { it.key == k }
        if (at >= 0) stack.removeAt(at)
    }

    /** Ends a move at once, as if it had finished: the next move starts from a settled stack. */
    private fun settle() {
        if (move == null) return
        job?.cancel()
        job = null
        drop()
        if (soft && move == Move.In) while (stack.size > 2) stack.removeAt(1)
        move = null
        scope.launch { shown.snapTo(1f) }
    }

    private fun play(m: Move, block: suspend () -> Unit) {
        move = m
        val j = scope.launch { block() }
        job = j
        j.invokeOnCompletion { cause -> if (cause == null && job === j) { job = null; move = null } }
    }

    fun push(route: Route) {
        if (pulling || stack.lastOrNull()?.key == route.key) return
        settle()
        left = null
        val takes = wide && fromList && stack.size > 1 && !route.isSheet && !route.isWhole
        if (takes && stack.getOrNull(1)?.key == route.key) { while (stack.size > 2) stack.removeAt(1); pop(); return }
        soft = wide && !route.isSheet && !route.isWhole && (takes || stack.size == 1)
        val old = if (takes) stack.drop(1).map { it.key } else emptyList()
        stack.add(route)
        play(Move.In) {
            shown.snapTo(0f)
            // The new screen is composed and laid out (off screen) before the clock starts, so its first frame costs no motion.
            withFrameNanos { }
            shown.animateTo(1f, tween(Motion.PushMs, easing = Motion.Push))
            if (old.isNotEmpty()) { while (stack.size > 2) stack.removeAt(1) }
        }
    }

    fun pop() {
        if (!canPop || pulling || move == Move.Out) return
        // A push or swap still moving turns round from where it is.
        job?.cancel()
        job = null
        gone = stack.last().key
        soft = wide && stack.size == 2 && !stack.last().isSheet && !stack.last().isWhole
        play(Move.Out) {
            val from = shown.value
            shown.animateTo(0f, tween((Motion.PopMs * max(0.4f, from)).toInt(), easing = Motion.Push))
            left = gone
            drop()
            shown.snapTo(1f)
        }
    }

    /** Replaces the top screen with another, which slides in over the one below (New chat → the chat). */
    fun swap(route: Route) {
        if (pulling || stack.size < 2) return push(route)
        settle()
        // The screen it slides over leaves the stack once it's covered, unseen: back goes to the one before.
        gone = stack.last().key
        left = null
        stack.add(route)
        play(Move.Swap) {
            shown.snapTo(0f)
            withFrameNanos { }
            shown.animateTo(1f, tween(Motion.PushMs, easing = Motion.Push))
            drop()
            // Leaving the drawer for a screen of its own (the chat a new group opens): the drawer's other pages go with it.
            if (!route.isSheet) while (stack.size >= 2 && stack[stack.size - 2].isSheet) stack.removeAt(stack.size - 2)
        }
    }

    // A pull: from the edge (the finger sets the place) or the system's back gesture (its progress does).
    internal fun beginPull(): Boolean {
        if (!canPop) return false
        settle()
        if (!canPop) return false
        pulling = true
        return true
    }

    internal suspend fun pullTo(off: Float) = shown.snapTo(1f - off.coerceIn(0f, 1f))

    /** Lets go of a pull: [go] takes the screen off, else it settles back, over [ms] on the release curve. */
    internal fun release(go: Boolean, ms: Int, easing: Easing = Motion.Release) {
        pulling = false
        if (go) gone = stack.last().key
        play(if (go) Move.Out else Move.In) {
            shown.animateTo(if (go) 0f else 1f, tween(ms, easing = easing))
            if (go) {
                left = gone
                drop()
                shown.snapTo(1f)
            }
        }
    }

    /** What a chat should do when it shows: jump to a message, or open its search. Taken (set to null) by that chat. */
    var threadAsk by mutableStateOf<ThreadAsk?>(null)

    /**
     * Opens a chat at a message (starred, found) or with its search open. A chat already on the stack is gone back to, with the
     * screens above it closed, so back from it leads where it did before; otherwise it is pushed.
     */
    fun toThread(chatId: String, focus: String? = null, find: Boolean = false) {
        if (pulling) return
        settle()
        threadAsk = ThreadAsk(chatId, focus, find)
        val at = stack.indexOfLast { it is Route.Thread && it.chatId == chatId }
        // On a big screen the chat beside the list is changed for the one picked, not piled on top of it.
        if (at < 0 && wide && stack.size > 1) {
            while (stack.size > 1) stack.removeAt(stack.lastIndex)
            return push(Route.Thread(chatId))
        }
        if (at < 0) return push(Route.Thread(chatId))
        if (at == stack.lastIndex) return
        while (stack.size - 2 > at) stack.removeAt(stack.lastIndex - 1)
        pop()
    }

    /** Replaces the whole stack (signing in or out). */
    fun reset(route: Route) {
        job?.cancel()
        job = null
        move = null
        gone = null
        left = null
        pulling = false
        stack.clear()
        stack.add(route)
        scope.launch { shown.snapTo(1f) }
    }
}

@Composable
fun rememberNavigator(): Navigator {
    val scope = rememberCoroutineScope()
    return remember { Navigator(scope) }
}

// The pushed screen's one soft shadow on its leading edge (screen-push.tsx PUSHED: -16px 0 36px -14px rgb(0 0 0/0.28)),
// worked out along the edge: the shadow box ends 2 px past the edge and is blurred over 36 px.
private val EdgeShade = arrayOf(0f to 0.005f, 0.25f to 0.017f, 0.5f to 0.044f, 0.75f to 0.092f, 1f to 0.152f)

@Composable
fun NavHost(nav: Navigator, content: @Composable (Route) -> Unit) {
    val holder = rememberSaveableStateHolder()
    val scope = rememberCoroutineScope()
    val c = P.colors
    PredictiveBackHandler(enabled = nav.canPop) { progress ->
        if (!nav.beginPull()) {
            progress.collect { }
            nav.pop()
            return@PredictiveBackHandler
        }
        try {
            progress.collect { e -> nav.pullTo(e.progress) }
            // Committed: the rest of the way off at the going-back pace.
            nav.release(true, (Motion.PopMs * max(0.4f, nav.shown.value)).toInt(), Motion.Push)
        } catch (e: CancellationException) {
            nav.release(false, (Motion.PopMs * max(0.4f, 1f - nav.shown.value)).toInt())
            throw e
        }
    }
    BoxWithConstraints(Modifier.fillMaxSize().ground(c)) {
        val form = Form.of(maxWidth, maxHeight)
        androidx.compose.runtime.SideEffect { nav.wide = form.two; nav.form = form; WindowForm.now = form }
        if (form == Form.Phone) {
            Stack(nav, holder, scope, 0.dp, form, false, content)
            return@BoxWithConstraints
        }
        // The keys go down the strip where it is tall enough for them and the tabs both; on its side, a phone keeps them along the top.
        val keys = form != Form.Tablet && maxHeight >= 480.dp
        val side = if (form == Form.Tablet) SideWidth else 0.dp
        // Opened out, the fold is down the middle: the list has the smaller part, as on a tablet.
        val pane = if (form.two) (maxWidth * if (maxWidth < 760.dp) 0.42f else 0.36f).coerceIn(264.dp, 420.dp) else 0.dp
        val behind = app.parley.android.ui.components.rememberGlassSource(c.background)
        Box(Modifier.fillMaxSize().glassSource(behind)) {
            if (form.two) {
                Sized(pane) {
                    Box(Modifier.padding(start = side).width(pane).fillMaxHeight().fromHere(nav, true)) {
                        androidx.compose.runtime.CompositionLocalProvider(LocalOnTop provides true, LocalWide provides true) {
                            holder.SaveableStateProvider("main-pane") { content(Route.Main) }
                        }
                    }
                }
                Box(Modifier.padding(start = side + pane).width(1.dp).fillMaxHeight().background(c.glassLine))
            }
            val left = if (form.two) side + pane + 1.dp else 0.dp
            androidx.compose.runtime.CompositionLocalProvider(LocalWide provides form.two) {
                Stack(nav, holder, scope, left, form, keys) { r -> if (r == Route.Main && form.two) PaneRest() else content(r) }
            }
        }
        app.parley.android.ui.components.GlassOver(behind) { SideRail(nav, form) }
    }
}

/** What stands in a part of the window is told how wide that part is, not the window. */
@Composable
private fun Sized(width: androidx.compose.ui.unit.Dp, content: @Composable () -> Unit) {
    val now = androidx.compose.ui.platform.LocalConfiguration.current
    val its = remember(now, width) { android.content.res.Configuration(now).apply { screenWidthDp = width.value.toInt() } }
    androidx.compose.runtime.CompositionLocalProvider(androidx.compose.ui.platform.LocalConfiguration provides its, content = content)
}

/** Which side of a big screen was touched last. */
private fun Modifier.fromHere(nav: Navigator, list: Boolean): Modifier = pointerInput(nav, list) {
    awaitEachGesture { awaitFirstDown(requireUnconsumed = false, pass = PointerEventPass.Initial); nav.fromList = list }
}

/** The tabs at the side, stepping out of the way of the keys, of a drawer and of what has the whole window. */
@Composable
private fun androidx.compose.foundation.layout.BoxScope.SideRail(nav: Navigator, form: Form) {
    val density = LocalDensity.current
    val ime = WindowInsets.ime
    val typing by remember(density) { androidx.compose.runtime.derivedStateOf { ime.getBottom(density) > 0 } }
    val top = nav.stack.last()
    val away = top.isSheet || top.isWhole || RailAway.count > 0 || (app.parley.android.ui.TabBarAway.searching && !form.two) || (typing && form != Form.Tablet)
    val gone by androidx.compose.animation.core.animateFloatAsState(if (away) 1f else 0f, Motion.springOf(0.36f, 0.06f), label = "rail")
    val tablet = form == Form.Tablet
    if (gone < 0.999f) Box(
        Modifier.align(if (tablet) androidx.compose.ui.Alignment.CenterStart else androidx.compose.ui.Alignment.BottomEnd)
            .then(if (tablet) Modifier.width(SideWidth) else Modifier.navigationBarsPadding().padding(bottom = 12.dp).width(RailWidth).padding(end = 4.dp))
            .graphicsLayer { translationX = (if (tablet) -1f else 1f) * gone * (size.width + 12.dp.toPx()) },
        contentAlignment = androidx.compose.ui.Alignment.Center,
    ) { app.parley.android.ui.SideTabBar(nav, tablet) }
}

/** Whether the screen is drawn in the big-screen layout (beside the list, or as the list). */
val LocalWide = androidx.compose.runtime.compositionLocalOf { false }

/**
 * The space beside the list when nothing is open (pane-rest.tsx on a tablet): the hand-inked desk, Parley and what it is for,
 * and that it is end-to-end encrypted at the foot.
 */
@Composable
private fun PaneRest() {
    val c = P.colors
    val tab = app.parley.android.ui.Tabs.current
    val low = androidx.compose.ui.platform.LocalConfiguration.current.screenHeightDp < 480
    val art = when (tab) {
        app.parley.android.ui.Tab.Updates -> app.parley.android.ui.components.Art.Updates
        app.parley.android.ui.Tab.Settings -> app.parley.android.ui.components.Art.Settings
        else -> null
    }
    if (art != null) return Box(Modifier.fillMaxSize(), contentAlignment = androidx.compose.ui.Alignment.Center) { app.parley.android.ui.components.EmptyArt(art, 184.dp) }
    androidx.compose.foundation.layout.Column(
        Modifier.fillMaxSize().padding(horizontal = 40.dp),
        horizontalAlignment = androidx.compose.ui.Alignment.CenterHorizontally,
    ) {
        androidx.compose.foundation.layout.Spacer(Modifier.weight(1f))
        androidx.compose.foundation.Image(
            androidx.compose.ui.res.painterResource(if (c.dark) app.parley.android.R.drawable.empty_desk_night else app.parley.android.R.drawable.empty_desk),
            null,
            Modifier.fillMaxWidth(0.78f).widthIn(max = if (low) 210.dp else 440.dp).aspectRatio(1080f / 742f),
        )
        app.parley.android.ui.components.Txt("Parley", P.type.title.copy(fontSize = 28.sp, lineHeight = 34.sp, fontWeight = androidx.compose.ui.text.font.FontWeight.SemiBold, letterSpacing = (-0.5).sp), modifier = Modifier.padding(top = 32.dp))
        app.parley.android.ui.components.Txt(app.parley.android.data.t("auth.welcome.tagline"), P.type.body.copy(fontSize = 16.sp, lineHeight = 24.sp), color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.padding(top = 10.dp).widthIn(max = 360.dp))
        androidx.compose.foundation.layout.Spacer(Modifier.weight(1f))
        androidx.compose.foundation.layout.Row(Modifier.padding(top = 16.dp, bottom = 28.dp), verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
            app.parley.android.ui.icons.Icon(app.parley.android.ui.icons.Lucide.lock, c.mutedForeground, size = 13.dp, stroke = 2f)
            app.parley.android.ui.components.Txt(app.parley.android.data.t("thread.intro.short"), P.type.caption.copy(fontSize = 13.sp), color = c.mutedForeground, modifier = Modifier.padding(start = 6.dp))
        }
    }
}

/** The stack of screens, each pushed over the one below (the whole window on a phone; the pane beside the list on a tablet). */
@Composable
private fun Stack(nav: Navigator, holder: androidx.compose.runtime.saveable.SaveableStateHolder, scope: CoroutineScope, left: androidx.compose.ui.unit.Dp, form: Form, keys: Boolean, content: @Composable (Route) -> Unit) {
    val c = P.colors
    // A page gone back from is forgotten: opened again it starts at its top. One that another page was opened from is still in the
    // stack, and is come back to where it was. (A chat has its own way of remembering where it was read to.)
    val kept = remember { HashMap<String, Route>() }
    val now = nav.stack.toList()
    androidx.compose.runtime.LaunchedEffect(now) {
        val keys = (now + nav.put).map { it.key }.toSet()
        for ((key, r) in kept.toList()) if (key !in keys) { kept.remove(key); if (r !is Route.Thread) holder.removeState(key) }
        for (r in now) kept[r.key] = r
    }
    BoxWithConstraints(if (form.two) Modifier.fillMaxSize() else Modifier.fillMaxSize().ground(c)) {
        val leftPx = with(LocalDensity.current) { left.toPx() }
        val full = constraints.maxWidth.toFloat()
        val height = constraints.maxHeight.toFloat()
        val density = LocalDensity.current
        val statusTop = with(density) { app.parley.android.ui.components.pageTop().toPx() }
        val topEdge = statusTop + 64 * density.density
        val stack = nav.stack
        val top = stack.last()
        val below = stack.getOrNull(stack.size - 2)
        val width = full - if (top.isWhole || top.isSheet) 0f else leftPx
        // New chat, New group and New broadcast list come up as one tall drawer over the chats (chats-frame.tsx, the new chat
        // Sheet): its top sits under the status bar, rounded 28; pages inside it come in from the end as on an iPhone.
        val sheetTop = top.isSheet
        val sheetBelow = below?.isSheet == true
        // The screen the drawer stands on stays in view under it, dimmed, while any drawer page is up or moving.
        val base: Route? = when {
            sheetTop && !sheetBelow -> below
            sheetBelow -> stack.subList(0, stack.size - 2).lastOrNull { !it.isSheet }
            else -> null
        }
        val drawn = (listOfNotNull(base) + stack.takeLast(2)).distinctBy { it.key }
        // On a big screen it is a card in the middle of the window, clear of its edges.
        val cardH = if (form.two) minOf(height - statusTop - 24 * density.density, 780 * density.density) else 0f
        val sheetY = if (form.two) (height + statusTop - cardH) / 2f else (statusTop + 8 * density.density)
        val sheetFoot = if (form.two) with(density) { (height - sheetY - cardH).coerceAtLeast(0f).toDp() } else 0.dp
        val sheetShape = remember { app.parley.android.ui.components.ContinuousShape(androidx.compose.foundation.shape.RoundedCornerShape(topStart = 34.dp, topEnd = 34.dp)) }.let { if (form.two) app.parley.android.ui.components.ContinuousShape(androidx.compose.foundation.shape.RoundedCornerShape(34.dp)) else it }
        val sheetBg = if (c.pure) Color(0xFF161616) else if (c.dark) Color(0xFF191714) else c.background
        // A small drawer opened from this one takes its shape (Sheets): it needs the height, and this one hides under it.
        val routeHNow = if (sheetTop) (if (form.two) cardH else height - sheetY).toInt() else 0
        androidx.compose.runtime.DisposableEffect(Unit) { onDispose { WindowForm.now = Form.Phone } }
        androidx.compose.runtime.SideEffect { app.parley.android.ui.components.Sheets.routeH = routeHNow }
        val covered = app.parley.android.ui.components.Sheets.coversRoute
        val coverSeen by androidx.compose.animation.core.animateFloatAsState(if (covered) 0f else 1f, if (covered) androidx.compose.animation.core.snap() else androidx.compose.animation.core.tween(220, 40), label = "coverSeen")
        // How far the drawer is up: it rises and falls with the move when it opens over (or closes to) the screen below.
        val rising = sheetTop && !sheetBelow
        for (r in drawn) {
            key(r.key) {
                // Beside the list a page keeps to its own part of the window; what is drawn past it as it moves is cut there.
                val part = if (!form.two || r.isSheet || r.isWhole) Modifier else Modifier.padding(start = left).fromHere(nav, false)
                    .drawWithContent { if (nav.shownFor(top) < 1f && !sheetTop) clipRect { this@drawWithContent.drawContent() } else drawContent() }
                val card = if (form.two) Modifier.padding(bottom = sheetFoot).wrapContentWidth().widthIn(max = 560.dp) else Modifier
                val isTop = r === top
                val isBase = r === base
                val inSheet = r.isSheet
                val mod: Modifier = when {
                    isBase -> part
                        .fillMaxSize()
                        .then(if (isTop) Modifier else Modifier.clearAndSetSemantics { })
                        .drawWithContent {
                            drawContent()
                            // The dim under the drawer: full while a drawer is up, following the drawer as it rises or falls.
                            val k = if (rising) nav.shownFor(top) else 1f
                            // Under a small drawer that took the page drawer's place, that drawer's own shade is the dim.
                            if (!covered) { val x = if (form.two) leftPx else 0f; drawRect(Color.Black.copy(alpha = (if (c.dark) 0.55f else 0.35f) * k), Offset(-x, 0f), Size(size.width + x, size.height)) }
                        }
                    inSheet && isTop && rising -> Modifier
                        .fillMaxSize()
                        .padding(top = with(density) { sheetY.toDp() }).then(card)
                        // The drawer's top is below the status bar: what's inside keeps no room for it.
                        .consumeWindowInsets(WindowInsets.statusBars)
                        .graphicsLayer { translationY = (height - sheetY) * (1f - nav.shownFor(top)) }
                        .clip(sheetShape)
                        .background(sheetBg)
                        .sheetPull(nav, height - sheetY, scope)
                    inSheet -> Modifier
                        .fillMaxSize()
                        .padding(top = with(density) { sheetY.toDp() }).then(card)
                        .consumeWindowInsets(WindowInsets.statusBars)
                        .clip(sheetShape)
                        .then(if (isTop) Modifier.edgePull(nav, width, 64 * density.density, scope) else Modifier.clearAndSetSemantics { })
                    isTop && nav.soft && nav.wide -> part.fillMaxSize().graphicsLayer {
                        // Changed for the one beside it: it comes up in its place, a touch small and out of focus at first.
                        val k = nav.shownFor(top)
                        alpha = (k * 1.5f).coerceIn(0f, 1f); val z = 0.972f + 0.028f * k; scaleX = z; scaleY = z
                    }.then(if (stack.size > 1) Modifier.edgePull(nav, width, topEdge, scope) else Modifier)
                    isTop -> part
                        .fillMaxSize()
                        .graphicsLayer { translationX = width * (1f - nav.shownFor(top)) }
                        .drawWithCache {
                            val w = 40.dp.toPx()
                            val shade = Brush.horizontalGradient(*EdgeShade.map { (at, a) -> at to Color.Black.copy(alpha = a) }.toTypedArray(), startX = -w, endX = 0f)
                            onDrawBehind { if (nav.busy && stack.size > 1) drawRect(shade, topLeft = Offset(-w, 0f), size = Size(w, size.height)) }
                        }
                        // Moving, the page is one picture, drawn once and slid (everything on it was drawn again for each frame), and a
                        // sheet of its own with the screen's round corners, which it settles out of as it lands.
                        .graphicsLayer {
                            if (!nav.busy || stack.size < 2) return@graphicsLayer
                            compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.Offscreen
                            val off = 1f - nav.shownFor(top)
                            if (off > 0f) { clip = true; shape = androidx.compose.foundation.shape.RoundedCornerShape(42.dp * (off * 7f).coerceIn(0f, 1f)) }
                        }
                        .then(if (stack.size > 1) Modifier.edgePull(nav, width, topEdge, scope) else Modifier)
                    else -> part
                        .fillMaxSize()
                        // Out of sight under the top screen: nothing in it is read out or found by a screen reader.
                        .clearAndSetSemantics { }
                        .graphicsLayer { translationX = if (nav.soft && nav.wide) 0f else -0.28f * width * nav.shownFor(top) }
                        .drawWithContent {
                            // Hidden under the top screen except while one is moving; the shade between them dims it.
                            if (nav.shownFor(top) < 1f) {
                                drawContent()
                                drawRect(Color.Black.copy(alpha = 0.10f * nav.shownFor(top)))
                            }
                        }
                        .graphicsLayer { if (nav.busy) compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.Offscreen }
                }
                // Inside the drawer a page moves within it: the one coming in from the end, the one under it back a little.
                val inner: Modifier = when {
                    inSheet && !(isTop && rising) && isTop -> Modifier.fillMaxSize().graphicsLayer { translationX = width * (1f - nav.shownFor(top)) }.background(sheetBg)
                    inSheet && !(isTop && rising) && !isBase -> Modifier.fillMaxSize().graphicsLayer { translationX = -0.28f * width * nav.shownFor(top) }
                        .drawWithContent { if (nav.shownFor(top) < 1f || !top.isSheet) { drawContent(); drawRect(Color.Black.copy(alpha = 0.10f * nav.shownFor(top))) } }.background(sheetBg)
                    else -> Modifier.fillMaxSize()
                }
                Box(if (inSheet && covered) mod.graphicsLayer { alpha = 0f } else mod) {
                    Box(if (inSheet) inner.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = coverSeen } else inner) {
                        val idx = stack.indexOfFirst { it.key == r.key }
                        val sheetRoot = inSheet && (idx <= 0 || !stack[idx - 1].isSheet)
                        val root = remember { ScreenRoot(r.key) }
                        val born = remember { if (r is Route.Thread || r is Route.ParleyAi || r is Route.Channel || r == Route.Main) null else app.parley.android.ui.components.PageBorn() }
                        Box(Modifier.fillMaxSize().onGloballyPositioned { root.at = it })
                        androidx.compose.runtime.CompositionLocalProvider(LocalOnTop provides isTop, LocalInSheet provides inSheet, LocalSheetRoot provides sheetRoot, LocalScreenRoot provides root, app.parley.android.ui.components.LocalPageBorn provides born) {
                            // The strip down the right is the page's own: its keys are there, and its words stop short of it. A chat's wallpaper goes on under it.
                            val strip = form != Form.Phone && form != Form.Tablet && !inSheet && !r.isWhole && !(r == Route.Main && form.two)
                            androidx.compose.runtime.CompositionLocalProvider(LocalRail provides (strip && keys), LocalStrip provides strip, LocalNoBack provides (form.two && idx == 1), LocalWide provides (form.two && !r.isWhole && !inSheet)) {
                                val its: @Composable () -> Unit = { holder.SaveableStateProvider(r.key) { content(r) } }
                                if (inSheet || r.isWhole) its() else if (form == Form.Phone) its()
                                else Sized(with(density) { width.toDp() } - if (strip) RailWidth else 0.dp) { Box(if (strip && r !is Route.Thread && r !is Route.GroupInfo && r !is Route.Person) Modifier.fillMaxSize().ground(c).padding(end = RailWidth) else Modifier.fillMaxSize()) { androidx.compose.runtime.CompositionLocalProvider(app.parley.android.ui.components.LocalGrounded provides (strip && r !is Route.Thread && r !is Route.GroupInfo && r !is Route.Person), content = its) } }
                            }
                        }
                    }
                }
            }
        }
        KeyMorphLayer(nav, top, below)
    }
}

/** Screens drawn as the tall drawer (chats-frame.tsx): New chat and the pages it opens. */
val Route.isSheet: Boolean get() = this is Route.NewChat || this is Route.NewGroup || this is Route.NewContact || this is Route.NewBroadcast ||
    // Drawers on the website (pickers.tsx, message-info.tsx, chat-media.tsx, chat-sheets.tsx, safety-number.tsx,
    // channel-comments.tsx, channel-create.tsx, event-sheet.tsx), drawn as the same tall drawer here.
    this is Route.Forward || this is Route.NewPoll || this is Route.MessageInfo || this is Route.Timer ||
    this is Route.SharedMedia || this is Route.AddMembers || this is Route.Report || this is Route.LockChat || this is Route.SafetyNumber ||
    this is Route.ChannelComments || this is Route.EditGroup

/** Screens that take the whole window whatever is beside them: updates being looked at or made. */
val Route.isWhole: Boolean get() = this is Route.Status || this is Route.NewTextStatus || this is Route.NewPhotoStatus || this is Route.NewVideoStatus || this is Route.NewCollage || this is Route.ArchivedUpdate || this is Route.HomeCamera || this is Route.HomeViewer

/** Whether the tabs' strip is down this page's right side. */
val LocalStrip = androidx.compose.runtime.compositionLocalOf { false }

/** The first page beside the list: there is nothing to go back to that isn't already in view, so it has no back key. */
val LocalNoBack = androidx.compose.runtime.compositionLocalOf { false }

/** In the drawer, whether this page is its first (a close at its top) or one pushed inside it (a back arrow). */
val LocalSheetRoot = androidx.compose.runtime.compositionLocalOf { true }

/** Whether the screen is drawn in the tall drawer: its top is the drawer's (no status bar to keep clear of). */
val LocalInSheet = androidx.compose.runtime.compositionLocalOf { false }

/** The drawer follows a finger down from its top, and goes past a third (or a flick); else it settles back. */
private fun Modifier.sheetPull(nav: Navigator, height: Float, scope: CoroutineScope): Modifier = pointerInput(nav, height) {
    val grab = 64.dp.toPx()
    val slop = viewConfiguration.touchSlop
    awaitEachGesture {
        val down = awaitFirstDown(requireUnconsumed = false, pass = PointerEventPass.Initial)
        if (down.position.y > grab || !nav.canPop) return@awaitEachGesture
        val tracker = VelocityTracker()
        tracker.addPosition(down.uptimeMillis, down.position)
        var on = false
        var p = 0f
        while (true) {
            val event = awaitPointerEvent(PointerEventPass.Initial)
            val ch = event.changes.firstOrNull { it.id == down.id } ?: break
            if (!ch.pressed) break
            val dx = ch.position.x - down.position.x
            val dy = ch.position.y - down.position.y
            if (!on) {
                if (abs(dx) > slop && abs(dx) > abs(dy)) return@awaitEachGesture
                if (dy < slop) continue
                nav.layer?.let { ch.consume(); it(); return@awaitEachGesture }
                if (!nav.beginPull()) return@awaitEachGesture
                on = true
            }
            ch.consume()
            tracker.addPosition(ch.uptimeMillis, ch.position)
            p = (dy / height).coerceIn(0f, 1f)
            scope.launch { nav.pullTo(p) }
        }
        if (!on) return@awaitEachGesture
        val v = tracker.calculateVelocity().y / density
        val go = p > 0.33f || (v > 600f && p > 0.06f)
        val left = if (go) 1f - p else p
        val ms = ((left * height / density) / max(abs(v), 1300f) * 1000f).coerceIn(160f, 360f)
        nav.release(go, ms.toInt())
    }
}

/**
 * The strip along the left edge, below the header, where a finger pulls the top screen back off (screen-push.tsx PullEdge).
 * It watches before the screen does, so a bubble's swipe to reply or a list's scroll never takes a pull that began there.
 */
private fun Modifier.edgePull(nav: Navigator, width: Float, topEdge: Float, scope: CoroutineScope): Modifier = pointerInput(nav, width, topEdge) {
    val edge = 20.dp.toPx()
    // The website's 10 px, but never later than a bubble's own swipe would claim the finger.
    val slop = min(10.dp.toPx(), viewConfiguration.touchSlop)
    awaitEachGesture {
        val down = awaitFirstDown(requireUnconsumed = false, pass = PointerEventPass.Initial)
        if (down.position.x > edge || down.position.y < topEdge || !nav.canPop) return@awaitEachGesture
        val tracker = VelocityTracker()
        tracker.addPosition(down.uptimeMillis, down.position)
        var on = false
        var p = 0f
        while (true) {
            val event = awaitPointerEvent(PointerEventPass.Initial)
            val ch = event.changes.firstOrNull { it.id == down.id } ?: break
            if (!ch.pressed) break
            val dx = ch.position.x - down.position.x
            val dy = ch.position.y - down.position.y
            if (!on) {
                if (abs(dy) > slop && abs(dy) > abs(dx)) return@awaitEachGesture
                if (dx < slop) continue
                if (!nav.beginPull()) return@awaitEachGesture
                on = true
            }
            ch.consume()
            tracker.addPosition(ch.uptimeMillis, ch.position)
            p = (dx / width).coerceIn(0f, 1f)
            scope.launch { nav.pullTo(p) }
        }
        if (!on) return@awaitEachGesture
        // In the website's own terms: CSS px per second along the pull.
        val v = tracker.calculateVelocity().x / density
        val go = if (p > 0.42f) v > -250f else v > 450f
        val left = if (go) 1f - p else p
        val ms = ((left * width / density) / max(abs(v), 1100f) * 1000f).coerceIn(150f, 340f)
        nav.release(go, ms.toInt())
    }
}

/** Whether the screen this is drawn in is the top one (not the one kept composed under it while a screen is pushed). */
val LocalOnTop = androidx.compose.runtime.compositionLocalOf { true }

/** The navigator, for things drawn deep inside a screen (a contact card in a bubble) that open another screen. */
val LocalNav = androidx.compose.runtime.staticCompositionLocalOf<Navigator?> { null }
