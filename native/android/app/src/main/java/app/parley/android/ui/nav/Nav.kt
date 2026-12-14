package app.parley.android.ui.nav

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
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.util.VelocityTracker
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
    data object NewChat : Route { override val key = "newchat" }
    data class Person(val userId: String) : Route { override val key = "person:$userId" }
    data object Profile : Route { override val key = "profile" }
    data object Account : Route { override val key = "account" }
    data class Forward(val messageId: String) : Route { override val key = "forward:$messageId" }
    data class NewPoll(val chatId: String) : Route { override val key = "new-poll:$chatId" }
    data class NewEvent(val chatId: String) : Route { override val key = "new-event:$chatId" }
    data class GroupInfo(val chatId: String) : Route { override val key = "group-info:$chatId" }
    data class EditGroup(val chatId: String) : Route { override val key = "edit-group:$chatId" }
    data class AddMembers(val chatId: String) : Route { override val key = "add-members:$chatId" }
    data object Username : Route { override val key = "username" }
    data object Privacy : Route { override val key = "privacy" }
    data class Visibility(val setting: String, val title: String) : Route { override val key = "visibility:$setting" }
    data object Notifications : Route { override val key = "notifications" }
    data object ChatSettings : Route { override val key = "chat-settings" }
    data object ChatBackup : Route { override val key = "chat-backup" }
    data object Imports : Route { override val key = "imports" }
    data class ImportedChat(val id: String) : Route { override val key = "imported:$id" }
    data object Devices : Route { override val key = "devices" }
    data object DeleteAccount : Route { override val key = "delete-account" }
    data class Info(val title: String, val body: String) : Route { override val key = "info:$title" }
    data class Status(val userId: String) : Route { override val key = "status:$userId" }
    data object NewTextStatus : Route { override val key = "new-text-status" }
    data object NewGroup : Route { override val key = "new-group" }
    data object NewBroadcast : Route { override val key = "new-broadcast" }
    data class BroadcastInfo(val listId: String) : Route { override val key = "broadcast-info:$listId" }
    data class Starred(val chatId: String?) : Route { override val key = "starred:${chatId ?: "all"}" }
    data class MessageInfo(val chatId: String, val messageId: String) : Route { override val key = "info:$messageId" }
    data object LockedChats : Route { override val key = "locked-chats" }
    data class Channel(val id: String) : Route { override val key = "channel:$id" }
    data object ChannelsDirectory : Route { override val key = "channels" }
    data object NewChannel : Route { override val key = "new-channel" }
    data class ChannelComments(val postId: String) : Route { override val key = "channel-comments:$postId" }
    data class Gifs(val chatId: String, val replyTo: String?) : Route { override val key = "gifs:$chatId" }
    data class LockChat(val chatId: String, val lock: Boolean) : Route { override val key = "lock-chat:$chatId" }
    data class Report(val chatId: String) : Route { override val key = "report:$chatId" }
    data class SharedMedia(val chatId: String) : Route { override val key = "shared:$chatId" }
    data object Blocked : Route { override val key = "blocked" }
    data object AppLock : Route { override val key = "app-lock" }
    data object Requests : Route { override val key = "requests" }
    data object Communities : Route { override val key = "communities" }
    data object Archived : Route { override val key = "archived" }
    data object Safety : Route { override val key = "safety" }
    data object Help : Route { override val key = "help" }
    data object Appearance : Route { override val key = "appearance" }
    data object YourData : Route { override val key = "your-data" }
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
    val stack = mutableStateListOf<Route>(Route.Main)
    /** 1: the top screen fully in. 0: fully off (the one below shows). */
    val shown = Animatable(1f)
    private var move by mutableStateOf<Move?>(null)
    private var job: Job? = null
    /** A finger (or the system's back gesture) has the top screen. */
    var pulling by mutableStateOf(false)
        private set
    val busy: Boolean get() = move != null || pulling

    val canPop get() = stack.size > 1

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
        stack.add(route)
        play(Move.In) {
            shown.snapTo(0f)
            // The new screen is composed and laid out (off screen) before the clock starts, so its first frame costs no motion.
            withFrameNanos { }
            shown.animateTo(1f, tween(Motion.PushMs, easing = Motion.Push))
        }
    }

    fun pop() {
        if (!canPop || pulling || move == Move.Out) return
        // A push or swap still moving turns round from where it is.
        job?.cancel()
        job = null
        gone = stack.last().key
        play(Move.Out) {
            val from = shown.value
            shown.animateTo(0f, tween((Motion.PopMs * max(0.4f, from)).toInt(), easing = Motion.Push))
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
        stack.add(route)
        play(Move.Swap) {
            shown.snapTo(0f)
            withFrameNanos { }
            shown.animateTo(1f, tween(Motion.PushMs, easing = Motion.Push))
            drop()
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
    BoxWithConstraints(Modifier.fillMaxSize().background(c.background)) {
        val width = constraints.maxWidth.toFloat()
        val topEdge = WindowInsets.statusBars.getTop(LocalDensity.current) + 64 * LocalDensity.current.density
        val stack = nav.stack
        val top = stack.last()
        // The top two screens, drawn from one place: a screen that moves from top to below (or back) keeps its composition.
        for (r in stack.takeLast(2)) {
            key(r.key) {
                val isTop = r === top
                Box(
                    if (isTop) {
                        Modifier
                            .fillMaxSize()
                            .graphicsLayer { translationX = width * (1f - nav.shown.value) }
                            .drawWithCache {
                                val w = 40.dp.toPx()
                                val shade = Brush.horizontalGradient(*EdgeShade.map { (at, a) -> at to Color.Black.copy(alpha = a) }.toTypedArray(), startX = -w, endX = 0f)
                                onDrawBehind {
                                    if (nav.shown.value < 1f && stack.size > 1) drawRect(shade, topLeft = Offset(-w, 0f), size = Size(w, size.height))
                                }
                            }
                            .then(if (stack.size > 1) Modifier.edgePull(nav, width, topEdge, scope) else Modifier)
                    } else {
                        Modifier
                            .fillMaxSize()
                            // Out of sight under the top screen: nothing in it is read out or found by a screen reader.
                            .clearAndSetSemantics { }
                            .graphicsLayer { translationX = -0.28f * width * nav.shown.value }
                            .drawWithContent {
                                // Hidden under the top screen except while one is moving; the shade between them dims it.
                                if (nav.shown.value < 1f) {
                                    drawContent()
                                    drawRect(Color.Black.copy(alpha = 0.10f * nav.shown.value))
                                }
                            }
                    },
                ) { androidx.compose.runtime.CompositionLocalProvider(LocalOnTop provides isTop) { holder.SaveableStateProvider(r.key) { content(r) } } }
            }
        }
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
