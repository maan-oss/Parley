package app.parley.android.ui.nav

import androidx.activity.compose.PredictiveBackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.horizontalDrag
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.width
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
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.util.VelocityTracker
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.dp
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.launch
import kotlin.coroutines.cancellation.CancellationException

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
 * A stack of screens with iOS-style motion: a pushed screen slides in from the right over the one below, which drifts left
 * and dims; popping reverses it. The back button, the predictive back gesture, and a swipe from the left edge all pop, and the
 * gesture follows the finger. The screen below stays composed, so going back shows it at once, scrolled where it was.
 */
data class ThreadAsk(val chatId: String, val focus: String?, val find: Boolean)

@Stable
class Navigator(private val scope: CoroutineScope) {
    val stack = mutableStateListOf<Route>(Route.Main)
    /** 1: the top screen fully in. 0: fully out (the one below shows). */
    val shown = Animatable(1f)
    var busy by mutableStateOf(false)
        private set

    val canPop get() = stack.size > 1

    fun push(route: Route) {
        if (busy) return
        if (stack.lastOrNull()?.key == route.key) return
        busy = true
        stack.add(route)
        scope.launch {
            shown.snapTo(0f)
            shown.animateTo(1f, Motion.push)
            busy = false
        }
    }

    fun pop() {
        if (!canPop || busy) return
        busy = true
        scope.launch { finishPop() }
    }

    internal suspend fun finishPop(velocity: Float = 0f) {
        shown.animateTo(0f, tween((Motion.PushMs * shown.value).toInt().coerceAtLeast(160), easing = Motion.Push), initialVelocity = velocity)
        stack.removeAt(stack.lastIndex)
        shown.snapTo(1f)
        busy = false
    }

    internal suspend fun settleBack() {
        shown.animateTo(1f, tween(260, easing = Motion.Push))
        busy = false
    }

    internal fun beginGesture() {
        busy = true
    }

    /** Replaces the top screen with another, which slides in over the one below (New chat → the chat). */
    fun swap(route: Route) {
        if (busy || stack.size < 2) return push(route)
        busy = true
        stack.add(route)
        scope.launch {
            shown.snapTo(0f)
            shown.animateTo(1f, Motion.push)
            // The screen it slid over leaves the stack, unseen: back goes to the one before.
            stack.removeAt(stack.lastIndex - 1)
            busy = false
        }
    }

    /** What a chat should do when it shows: jump to a message, or open its search. Taken (set to null) by that chat. */
    var threadAsk by mutableStateOf<ThreadAsk?>(null)

    /**
     * Opens a chat at a message (starred, found) or with its search open. A chat already on the stack is gone back to, with the
     * screens above it closed, so back from it leads where it did before; otherwise it is pushed.
     */
    fun toThread(chatId: String, focus: String? = null, find: Boolean = false) {
        if (busy) return
        threadAsk = ThreadAsk(chatId, focus, find)
        val at = stack.indexOfLast { it is Route.Thread && it.chatId == chatId }
        if (at < 0) return push(Route.Thread(chatId))
        if (at == stack.lastIndex) return
        while (stack.size - 2 > at) stack.removeAt(stack.lastIndex - 1)
        pop()
    }

    /** Replaces the whole stack (signing in or out). */
    fun reset(route: Route) {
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

@Composable
fun NavHost(nav: Navigator, content: @Composable (Route) -> Unit) {
    val holder = rememberSaveableStateHolder()
    val scope = rememberCoroutineScope()
    val c = P.colors
    PredictiveBackHandler(enabled = nav.canPop) { progress ->
        nav.beginGesture()
        try {
            progress.collect { e -> nav.shown.snapTo(1f - e.progress * 0.35f) }
            nav.finishPop()
        } catch (e: CancellationException) {
            nav.settleBack()
            throw e
        }
    }
    BoxWithConstraints(Modifier.fillMaxSize().background(c.background)) {
        val width = constraints.maxWidth.toFloat()
        val stack = nav.stack
        val top = stack.last()
        val below = stack.getOrNull(stack.size - 2)
        if (below != null) {
            key(below.key) {
                Box(
                    Modifier
                        .fillMaxSize()
                        .graphicsLayer { translationX = -0.28f * width * nav.shown.value }
                        .drawWithContent {
                            // Hidden under the top screen except while one is moving.
                            if (nav.shown.value < 1f) {
                                drawContent()
                                drawRect(Color.Black.copy(alpha = 0.10f * nav.shown.value))
                            }
                        },
                ) { holder.SaveableStateProvider(below.key) { content(below) } }
            }
        }
        key(top.key) {
            Box(
                Modifier
                    .fillMaxSize()
                    .graphicsLayer { translationX = width * (1f - nav.shown.value) }
                    .then(if (below != null) Modifier.edgeSwipe(nav, width, scope) else Modifier),
            ) {
                holder.SaveableStateProvider(top.key) { content(top) }
                if (below != null && nav.shown.value < 1f) {
                    // The soft shadow on the moving screen's left edge.
                    Box(Modifier.fillMaxHeight().width(14.dp).offset(x = (-14).dp).background(Brush.horizontalGradient(listOf(Color.Transparent, Color.Black.copy(alpha = 0.08f)))))
                }
            }
        }
    }
}

/** A swipe from the left edge takes the screen back, following the finger. */
private fun Modifier.edgeSwipe(nav: Navigator, width: Float, scope: CoroutineScope): Modifier = pointerInput(nav) {
    val edge = 28.dp.toPx()
    awaitEachGesture {
        val down = awaitFirstDown(requireUnconsumed = false)
        if (down.position.x > edge || nav.busy) return@awaitEachGesture
        val tracker = VelocityTracker()
        var dragged = 0f
        var started = false
        horizontalDrag(down.id) { change ->
            dragged += change.positionChange().x
            if (!started && dragged > 8f) {
                started = true
                nav.beginGesture()
            }
            if (started) {
                change.consume()
                tracker.addPosition(change.uptimeMillis, change.position)
                scope.launch { nav.shown.snapTo((1f - dragged / width).coerceIn(0f, 1f)) }
            }
        }
        if (started) {
            val v = tracker.calculateVelocity().x
            scope.launch {
                if (v > 900f || (dragged / width > 0.4f && v > -300f)) nav.finishPop(-v / width) else nav.settleBack()
            }
        }
    }
}

private fun androidx.compose.ui.input.pointer.PointerInputChange.positionChange() = position - previousPosition

/** The navigator, for things drawn deep inside a screen (a contact card in a bubble) that open another screen. */
val LocalNav = androidx.compose.runtime.staticCompositionLocalOf<Navigator?> { null }
