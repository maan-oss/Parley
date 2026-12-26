package app.parley.android.ui.thread

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.hapticfeedback.HapticFeedbackType
import androidx.compose.ui.input.pointer.PointerEventPass
import androidx.compose.ui.input.pointer.PointerEventTimeoutCancellationException
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalHapticFeedback
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.t
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.theme.P

/**
 * A sticker looked at closely (sticker-peek.tsx). Held, it comes up large over everything, playing; the finger slid to another
 * shows that one instead; let go, it goes. Held a moment longer it brings what can be done with it under it, and stays: let go on
 * one of those, or tap one after.
 */
internal object StickerPeek {
    class Item(val label: String, val icon: LineIcon, val danger: Boolean = false, val run: () -> Unit)
    class Shown(val ref: String, val from: Rect, val art: @Composable (Modifier) -> Unit, val items: List<Item>)

    var shown by mutableStateOf<Shown?>(null)
    var menu by mutableStateOf(false)
    /** The one of its items under the finger that is still held. */
    var over by mutableStateOf<Int?>(null)
    val places = HashMap<Int, Rect>()

    fun close() { shown = null; menu = false; over = null; places.clear() }

    @Composable
    fun Host() {
        var last by remember { mutableStateOf<Shown?>(null) }
        shown?.let { last = it }
        val a by animateFloatAsState(if (shown != null) 1f else 0f, tween(if (shown != null) 180 else 150), label = "peek")
        val s = last ?: return
        if (a <= 0f && shown == null) return
        val c = P.colors
        if (shown != null) BackHandler { close() }
        Box(
            Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = a }.background(c.background.copy(alpha = 0.86f))
                // Held, the finger belongs to the page under it; with its menu up, a tap beside it puts it away.
                .then(if (shown != null && menu) Modifier.pointerInput(Unit) { detectTapGestures { close() } } else Modifier),
        ) {
            BoxWithConstraints(Modifier.fillMaxSize()) {
                val d = LocalDensity.current.density
                val size = minOf(210f, maxWidth.value * 0.54f)
                val top = s.from.top / d
                val room = if (top > size + 190f) minOf(top - 24f, maxHeight.value * 0.62f) else maxHeight.value
                Column(Modifier.fillMaxWidth().height(room.dp), horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.Center) {
                    key(s.ref) {
                        val grow = remember { Animatable(0.55f) }
                        LaunchedEffect(Unit) { grow.animateTo(1f, spring(0.68f, 340f)) }
                        Box(Modifier.size(size.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; scaleX = grow.value; scaleY = grow.value; alpha = ((grow.value - 0.5f) * 4f).coerceIn(0f, 1f) }) { s.art(Modifier.fillMaxSize()) }
                    }
                    Spacer(Modifier.height(20.dp))
                    // Its room is kept, so the sticker doesn't move as this comes.
                    Box(Modifier.height(104.dp), contentAlignment = Alignment.TopCenter) {
                        val m by animateFloatAsState(if (menu) 1f else 0f, spring(0.74f, 420f), label = "peekMenu")
                        if (m > 0.01f) Column(
                            Modifier.width(230.dp).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = m.coerceIn(0f, 1f); scaleX = 0.86f + 0.14f * m; scaleY = scaleX; translationY = (1f - m) * -10.dp.toPx() }
                                .liquidGlass(c, RoundedCornerShape(22.dp)).padding(6.dp),
                        ) {
                            s.items.forEachIndexed { i, x ->
                                val ink = if (x.danger) c.danger else c.foreground
                                Row(
                                    Modifier.fillMaxWidth().height(46.dp).onGloballyPositioned { places[i] = it.boundsInWindow() }.clip(RoundedCornerShape(17.dp))
                                        .background(if (over == i) c.foreground.copy(alpha = 0.1f) else Color.Transparent)
                                        .semantics { contentDescription = x.label }.press(scaleTo = 0.98f) { x.run(); close() }.padding(horizontal = 14.dp),
                                    verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(12.dp),
                                ) {
                                    Icon(x.icon, ink, size = 18.dp, stroke = 2f)
                                    Txt(x.label, P.type.body.copy(fontSize = 15.sp, lineHeight = 20.sp), color = ink, weight = FontWeight.Medium, maxLines = 1)
                                }
                            }
                        }
                    }
                }
            }
        }
    }
}

/** The tiles of a panel that can be held, by where they stand. */
internal class PeekTiles {
    class Tile(val at: LayoutCoordinates, val show: (Rect) -> StickerPeek.Shown)
    val all = HashMap<Any, Tile>()
    fun under(p: Offset): Tile? = all.values.firstOrNull { it.at.isAttached && it.at.boundsInWindow().contains(p) }
}

private const val HOLD_MS = 380L
private const val MENU_MS = 700L

/**
 * The hold itself, over a panel of tiles. Until it is held, everything is the list's and the tiles' own (a scroll, a tap); from
 * then the finger is this one's alone.
 */
@Composable
internal fun Modifier.peeks(tiles: PeekTiles): Modifier {
    val feel = LocalHapticFeedback.current
    val at = remember { arrayOfNulls<LayoutCoordinates>(1) }
    val tilesNow by rememberUpdatedState(tiles)
    return this.onGloballyPositioned { at[0] = it }.pointerInput(Unit) {
        fun window(p: Offset) = (at[0]?.takeIf { it.isAttached }?.positionInWindow() ?: Offset.Zero) + p
        awaitEachGesture {
            val down = awaitFirstDown(requireUnconsumed = false, pass = PointerEventPass.Initial)
            if (tilesNow.under(window(down.position)) == null) return@awaitEachGesture
            // Lifted, or moved as a scroll does, before it was held: not this one's.
            val gone = try {
                withTimeout(HOLD_MS) {
                    while (true) {
                        val ch = awaitPointerEvent(PointerEventPass.Initial).changes.firstOrNull { it.id == down.id }
                        if (ch == null || !ch.pressed || (ch.position - down.position).getDistance() > viewConfiguration.touchSlop) return@withTimeout true
                    }
                    @Suppress("UNREACHABLE_CODE") true
                }
            } catch (e: PointerEventTimeoutCancellationException) { false }
            if (gone) return@awaitEachGesture
            fun open(tile: PeekTiles.Tile, first: Boolean) {
                feel.performHapticFeedback(if (first) HapticFeedbackType.LongPress else HapticFeedbackType.TextHandleMove)
                StickerPeek.menu = false; StickerPeek.over = null
                StickerPeek.shown = tile.show(tile.at.boundsInWindow())
            }
            tilesNow.under(window(down.position))?.let { open(it, true) } ?: return@awaitEachGesture
            var menuAt = currentEvent.changes.first().uptimeMillis + HOLD_MS + MENU_MS
            var now = currentEvent.changes.first().uptimeMillis + HOLD_MS
            while (true) {
                val wait = menuAt - now
                val hasMenu = StickerPeek.shown?.items?.isNotEmpty() == true && !StickerPeek.menu
                val ev = try { if (hasMenu) withTimeout(maxOf(1L, wait)) { awaitPointerEvent(PointerEventPass.Initial) } else awaitPointerEvent(PointerEventPass.Initial) } catch (e: PointerEventTimeoutCancellationException) { null }
                if (ev == null) {
                    now = menuAt
                    StickerPeek.menu = true
                    feel.performHapticFeedback(HapticFeedbackType.LongPress)
                    continue
                }
                val ch = ev.changes.firstOrNull { it.id == down.id }
                ev.changes.forEach { it.consume() }
                now = ev.changes.first().uptimeMillis
                val p = ch?.let { window(it.position) }
                if (ch == null || !ch.pressed) {
                    if (!StickerPeek.menu) StickerPeek.close()
                    else p?.let { q -> StickerPeek.places.entries.firstOrNull { it.value.contains(q) } }?.let { StickerPeek.shown?.items?.getOrNull(it.key)?.run?.invoke(); StickerPeek.close() }
                    StickerPeek.over = null
                    break
                }
                if (p == null) continue
                if (StickerPeek.menu) {
                    val on = StickerPeek.places.entries.firstOrNull { it.value.contains(p) }?.key
                    if (on != StickerPeek.over) { StickerPeek.over = on; if (on != null) feel.performHapticFeedback(HapticFeedbackType.TextHandleMove) }
                } else tilesNow.under(p)?.let { tile -> if (tile.show(Rect.Zero).ref != StickerPeek.shown?.ref) { open(tile, false); menuAt = now + MENU_MS } }
            }
        }
    }
}
