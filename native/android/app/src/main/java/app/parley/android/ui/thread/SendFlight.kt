package app.parley.android.ui.thread

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.foundation.gestures.scrollBy
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.Stable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.runtime.staticCompositionLocalOf
import androidx.compose.runtime.withFrameNanos
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.RoundRect
import androidx.compose.foundation.Canvas
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.onPlaced
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import app.parley.android.ui.theme.LocalPalette
import app.parley.android.ui.theme.P
import kotlin.math.abs
import kotlin.math.max
import kotlin.math.min

/**
 * A message you send leaves the place you sent it from and flies into the chat (lib/send-flight.ts): the words lift out of
 * the message box and turn into the bubble on the way; a photo shrinks from its preview into its bubble; a sticker grows out
 * of the tile you tapped; a voice note leaves the recording bar. The chat is carried up under it on the same spring, so the
 * bubble and the messages above it arrive together.
 *
 * The composer arms a flight just before it sends ([armNext]). When the new message's row first draws it takes the flight
 * ([take]): the real bubble stays hidden while a copy of it flies from the origin to where the real one will rest, and the
 * real one shows the moment the copy lands.
 */
object SendFlight {
    sealed interface Origin

    /** The words in the box: where their first line starts (x) and its middle (y), in window px, and the box's text size. */
    data class Words(val x: Float, val y: Float, val fontPx: Float, val text: String, val box: Rect? = null) : Origin

    /** Anything else: the rectangle it leaves from (window px), and whether it already looks like what lands (a photo does). */
    data class Place(val rect: Rect, val solid: Boolean) : Origin

    private class Armed(val origin: Origin, val at: Long)

    // A flight not taken this soon after it was armed is dropped (the send didn't make a bubble here).
    private const val TTL = 2500L
    private val byChat = HashMap<String, ArrayDeque<Armed>>()

    /** The message that came down last, for its bubble to settle in the way of its style (BubbleStyles.kt landing). */
    internal var landed by mutableStateOf<String?>(null)

    /** Motion is off (Reduce motion): nothing flies, the bubble simply rises. */
    var still = false

    /** The words just sent, still drawn in the box until their copy takes off with them, so they never blink out. */
    val leaving = mutableStateMapOf<String, Words>()

    /** Chats whose box keeps its placeholder hidden while words fly out of it (it comes back once they are clear). */
    val quiet = mutableStateMapOf<String, Boolean>()

    /** Messages in the air: the chat is moved by their flight alone while any is. */
    val flying = mutableStateMapOf<String, Boolean>()

    /** The preview of what's about to be sent, where one is shown (the photo in the editor): it leaves from there. */
    val source = arrayOfNulls<LayoutCoordinates>(1)

    /** Arms the preview being shown, if it's on screen (it already looks like what lands). */
    fun armSource(chatId: String) {
        val at = source[0]?.takeIf { it.isAttached }?.boundsInWindow()
        source[0] = null
        armNext(chatId, at?.takeIf { it.width > 4f && it.height > 4f }?.let { Place(it, true) })
    }

    /** The tile last pressed in a panel (a sticker), with when: a send soon after leaves from it. */
    private var lastTile: Pair<Rect, Long>? = null

    /** The next message of yours that appears in this chat leaves from here. Several in a row each take one, in order. */
    fun armNext(chatId: String, origin: Origin?) {
        if (origin == null || still) return
        val list = byChat.getOrPut(chatId) { ArrayDeque() }
        val now = System.currentTimeMillis()
        list.removeAll { now - it.at >= TTL }
        list.addLast(Armed(origin, now))
        if (origin is Words) {
            leaving[chatId] = origin
            quiet[chatId] = true
        }
    }

    /** Arms the tile just pressed, if one was in the last moment and a half; else [fallback] (the message box). */
    fun armTile(chatId: String, fallback: Rect?) {
        val tile = lastTile?.takeIf { System.currentTimeMillis() - it.second < 1500 }?.first
        lastTile = null
        armNext(chatId, (tile ?: fallback)?.let { Place(it, false) })
    }

    /** Whether a flight waits in this chat (asked as a send is made, so nothing else scrolls the chat for it). */
    fun armed(chatId: String): Boolean {
        val now = System.currentTimeMillis()
        return byChat[chatId]?.any { now - it.at < TTL } == true
    }

    private val takenAt = HashMap<String, Long>()

    /** Takes the flight waiting for the next message of yours in this chat, if there is one. */
    fun take(chatId: String): Origin? {
        val list = byChat[chatId] ?: return null
        val now = System.currentTimeMillis()
        while (list.isNotEmpty()) {
            val a = list.removeFirst()
            if (now - a.at < TTL) {
                takenAt[chatId] = now
                return a.origin
            }
        }
        return null
    }

    /** Whether a send here is in the air or about to be: nothing else moves the chat while it is. */
    fun busy(chatId: String): Boolean =
        armed(chatId) || flying.isNotEmpty() || (takenAt[chatId]?.let { System.currentTimeMillis() - it < 400 } == true)

    /** Lets go of words that never made a bubble (the send failed), so the box isn't left holding them. */
    fun drop(chatId: String) {
        leaving.remove(chatId)
        quiet.remove(chatId)
        byChat.remove(chatId)
    }

    internal fun pressedTile(r: Rect) {
        lastTile = r to System.currentTimeMillis()
    }
}

/** A tile a send can leave from (a sticker in the panel): its place is noted the moment it's pressed. */
fun Modifier.flightTile(): Modifier {
    val at = arrayOfNulls<LayoutCoordinates>(1)
    return onGloballyPositioned { at[0] = it }.pointerInput(Unit) {
        awaitPointerEventScope {
            while (true) {
                val e = awaitPointerEvent(PointerEventPass.Initial)
                if (e.changes.any { it.pressed && !it.previousPressed }) at[0]?.takeIf { it.isAttached }?.let { SendFlight.pressedTile(it.boundsInWindow()) }
            }
        }
    }
}

/** Where the bubble's words sit inside a flying copy, and how wide its time is (the copy is cut short of it at first). */
class FlightProbe {
    var words: LayoutCoordinates? = null
    var stamp = 0
}

/** Set inside a flying copy: the bubble reports where its words are. */
val LocalFlightProbe = staticCompositionLocalOf<FlightProbe?> { null }

/** Set for the copy of the words in the box's own colours (.flight-field): no bubble, no shadow, no time, no icons. */
val LocalFlightField = staticCompositionLocalOf { false }

/** One message in the air. */
@Stable
class Flight(
    val id: String,
    val chatId: String,
    val origin: SendFlight.Origin,
    /** The real bubble, wherever it is now. */
    val target: Array<LayoutCoordinates?>,
) {
    /** The copy: the bubble as the chat draws it. */
    var look: @Composable () -> Unit by mutableStateOf({})
    var done by mutableStateOf(false)
        internal set
    internal val py = mutableFloatStateOf(0f)
    internal val px = mutableFloatStateOf(0f)
    internal val ps = mutableFloatStateOf(0f)
    /** The bubble's foot, which lets go of the box after its top has. */
    internal val pf = mutableFloatStateOf(0f)
}

/** The flights over one chat, drawn by [FlightLayer] above everything else in it. */
@Stable
class Flights {
    internal val list = mutableStateListOf<Flight>()

    fun start(f: Flight) {
        if (list.none { it.id == f.id }) {
            SendFlight.flying[f.id] = true
            list.add(f)
        }
    }

    internal fun finish(f: Flight) {
        f.done = true
        list.remove(f)
        SendFlight.flying.remove(f.id)
        SendFlight.landed = f.id
    }

    val any: Boolean get() = list.isNotEmpty()
}

// One spring, integrated in small steps so it is steady at any frame rate (send-flight.ts spring()).
private class Sp(val stiffness: Float, val damping: Float) {
    var x = 0f
    var v = 0f
    fun step(dt: Float): Float {
        var t = 0f
        while (t < dt) {
            val h = min(1f / 240f, dt - t)
            v += (-stiffness * (x - 1f) - damping * v) * h
            x += v * h
            t += 1f / 240f
        }
        return x
    }
    val done get() = abs(1f - x) < 0.0015f && abs(v) < 0.01f
}

private fun clamp01(n: Float) = n.coerceIn(0f, 1f)
private fun easeOut(n: Float) = 1f - (1f - n) * (1f - n) * (1f - n)

/** How far the chat sits above its foot now, in px (how far it has to be carried for the newest message to rest there). */
internal fun gapOf(list: LazyListState): Float? {
    val first = list.layoutInfo.visibleItemsInfo.firstOrNull() ?: return null
    return if (first.index == 0) max(0f, -first.offset.toFloat()) else null
}

/**
 * Draws the flights over the chat. [bubbleMax] is the widest a bubble may be, so the copy is laid out as the bubble is.
 * [bubbleFontPx] and [bubbleLinePx]: the bubble's words' size and line height, which the box's words turn into.
 */
@Composable
fun FlightLayer(flights: Flights, list: LazyListState, bubbleMax: Dp, bubbleFontPx: Float, bubbleLinePx: Float) {
    val host = remember { arrayOfNulls<LayoutCoordinates>(1) }
    Box(Modifier.fillMaxSize().onPlaced { host[0] = it }) {
        for (f in flights.list) key(f.id) { Ghost(f, flights, list, host, bubbleMax, bubbleFontPx, bubbleLinePx) }
    }
}

@Composable
private fun Ghost(f: Flight, flights: Flights, list: LazyListState, host: Array<LayoutCoordinates?>, bubbleMax: Dp, fontPx: Float, linePx: Float) {
    val probe = remember { FlightProbe() }
    val me = remember { arrayOfNulls<LayoutCoordinates>(1) }
    val density = LocalDensity.current
    val words = f.origin as? SendFlight.Words
    val solid = (f.origin as? SendFlight.Place)?.solid == true
    // The chat's own move to its foot, worked out on the flight's first frame (the box has shrunk by then, so measuring
    // after it keeps the chat where it is on screen: it only ever moves up).
    LaunchedEffect(f) {
        val sy = Sp(224f, 24.5f)
        val sx = Sp(158f, 22.6f)
        val ss = Sp(247f, 31.4f)
        val sf = Sp(150f, 21.5f)
        var fromFoot = -1f
        val t0 = withFrameNanos { it }
        var last = t0
        SendFlight.leaving.remove(f.chatId)
        while (true) {
            val now = withFrameNanos { it }
            val dt = min(0.034f, (now - last) / 1e9f)
            last = now
            val py = sy.step(dt)
            f.px.floatValue = sx.step(dt)
            f.ps.floatValue = ss.step(dt)
            f.py.floatValue = py
            f.pf.floatValue = sf.step(dt)
            // The box's placeholder comes back once the words are clear of it.
            if (words != null && py > 0.5f) SendFlight.quiet.remove(f.chatId)
            val viewport = list.layoutInfo.viewportSize.height.toFloat()
            if (fromFoot < 0f) {
                // From up to a screen and a half back the chat is carried all the way, so nothing jumps; from further back,
                // most of the way is skipped at once and the flight carries the last half screen.
                val gap = gapOf(list)
                if (gap == null || gap > viewport * 1.5f) {
                    list.scrollToItem(0)
                    list.scrollBy(viewport / 2f)
                    fromFoot = viewport / 2f
                } else fromFoot = gap
            } else {
                // Carries the chat toward its foot: the way left shrinks as the flight goes. If the chat came nearer its foot
                // by itself, the way left is taken from there, so it never sinks back before it rises.
                val left = 1f - clamp01(py)
                val gap = gapOf(list) ?: fromFoot
                val from = if (left > 0f && gap < fromFoot * left) gap / left else fromFoot
                fromFoot = from
                val want = from * left
                if (gap - want > 0.5f) list.scrollBy(-(gap - want))
            }
            val target = f.target[0]
            if (target == null || !target.isAttached) break
            if ((sy.done && sx.done && ss.done && sf.done) || (now - t0) / 1e6f > 1400f) break
        }
        SendFlight.quiet.remove(f.chatId)
        flights.finish(f)
    }
    val field = words != null
    // The message box itself lets go as the bubble: its shape, in the bubble's colour, draws in from the box to where the message
    // stands, the top first and the foot after it, so for a moment it is stretched between the two like something poured.
    val box = words?.box
    val plain = LocalBubbleStyle.current == "plain"
    val face = P.colors.bubbleOut
    if (box != null && plain) Canvas(Modifier.fillMaxSize()) {
        val h = host[0]
        val t = f.target[0]
        val px = f.px.floatValue
        val py = f.py.floatValue
        val pf = f.pf.floatValue
        val gap = gapOf(list) ?: 0f
        if (h == null || t == null || !t.isAttached || !h.isAttached) return@Canvas
        val d = h.localBoundingBoxOf(t, clipBounds = false)
        val o = Rect(h.windowToLocal(box.topLeft), box.size)
        val left = o.left + (d.left - o.left) * px
        val right = o.right + (d.right - o.right) * px
        val top = o.top + (d.top - gap - o.top) * py
        val foot = max(top + 24.dp.toPx(), o.bottom + (d.bottom - gap - o.bottom) * pf)
        val r = min(24.dp.toPx(), (foot - top) / 2f) + (18.dp.toPx() - 24.dp.toPx()) * clamp01(px)
        val round = CornerRadius(max(0f, r))
        val tail = CornerRadius(max(0f, r) * (1f - clamp01((px - 0.7f) / 0.3f)))
        val path = Path()
        path.addRoundRect(RoundRect(left, top, max(left + 1f, right), foot, topLeftCornerRadius = round, topRightCornerRadius = tail, bottomRightCornerRadius = round, bottomLeftCornerRadius = round))
        drawPath(path, face)
    }
    Box(
        Modifier
            .wrapContentSize(Alignment.TopStart, unbounded = true)
            .widthIn(max = bubbleMax)
            .graphicsLayer {
                // Read first, so this runs again on each frame of the flight even if the copy isn't placed yet on this one.
                val px = f.px.floatValue
                val py = f.py.floatValue
                val ps = f.ps.floatValue
                val gap = gapOf(list) ?: 0f
                val h = host[0]
                val t = f.target[0]
                val self = me[0]
                if (h == null || t == null || self == null || !t.isAttached || !h.isAttached) {
                    alpha = 0f
                    return@graphicsLayer
                }
                val d = h.localBoundingBoxOf(t, clipBounds = false)
                // Where the bubble's top will be once the chat has finished moving to its foot: the copy heads there, not
                // after the bubble as the chat carries it up.
                val landing = d.top - gap
                val w = self.size.width.toFloat().coerceAtLeast(1f)
                val hgt = self.size.height.toFloat().coerceAtLeast(1f)
                val x0: Float
                val y0: Float
                val scale0: Float
                if (words != null) {
                    // Placed so the copy's first line sits where the box's first line was, at the box's size.
                    val o = h.windowToLocal(Offset(words.x, words.y))
                    scale0 = words.fontPx / fontPx
                    val at = probe.words?.takeIf { it.isAttached }?.let { self.localPositionOf(it, Offset.Zero) } ?: Offset(12.dp.toPx(), 6.dp.toPx())
                    x0 = o.x - at.x * scale0
                    y0 = o.y - (at.y + linePx / 2f) * scale0
                } else {
                    val r = (f.origin as SendFlight.Place).rect
                    val tl = h.windowToLocal(r.topLeft)
                    scale0 = (r.width / w).coerceIn(0.3f, 2.2f)
                    // From the middle of where it leaves, at that size.
                    x0 = tl.x + r.width / 2f - w * scale0 / 2f
                    y0 = tl.y + r.height / 2f - hgt * scale0 / 2f
                }
                transformOrigin = TransformOrigin(0f, 0f)
                translationX = x0 + (d.left - x0) * px
                translationY = y0 + (landing - y0) * py
                val s = scale0 + (1f - scale0) * ps
                scaleX = s
                scaleY = s
                alpha = 1f
            }
            .drawWithContent {
                // The bubble's time sits past the words; while the words are still in the box, the copy is cut off before it,
                // so nothing lands on the box's buttons. The cut opens as the bubble rises.
                if (field && probe.stamp > 0) {
                    val cut = (probe.stamp + 12.dp.toPx()) * (1f - clamp01(f.py.floatValue / 0.45f))
                    if (cut > 0.5f) clipRect(right = size.width - cut) { this@drawWithContent.drawContent() } else drawContent()
                } else drawContent()
            }
            // Inside the copy's own layer, so where its words sit is read without the move it is making.
            .onPlaced { me[0] = it },
    ) {
        // The bubble in its own one colour from the first frame, the words in it (send-flight.ts pour).
        CompositionLocalProvider(LocalFlightProbe provides probe) { f.look() }
    }
}
