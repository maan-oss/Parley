package app.parley.android.ui.nav

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.requiredSize
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.layout.LayoutCoordinates
import androidx.compose.ui.layout.layout
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.unit.Constraints
import androidx.compose.ui.unit.dp
import com.kyant.backdrop.Backdrop
import app.parley.android.ui.components.LocalGlassSource
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.theme.P
import kotlin.math.roundToInt

/**
 * The keys at the top of a chat and of its info are one set of glass (key-morph.ts): while the info slides in over the chat, or a
 * finger pulls it off, they don't slide with their pages. Back and the ⋯ stay where they are and the call key grows into Edit,
 * and back. A key says its name with [morphKey]; one with no partner on the other screen goes with its page.
 */
class ScreenRoot(val key: String) {
    var at: LayoutCoordinates? by mutableStateOf(null)
}

val LocalScreenRoot = compositionLocalOf<ScreenRoot?> { null }

object KeyMorph {
    class Key(val root: ScreenRoot, val symbol: Any, val glass: Backdrop?, val face: @Composable () -> Unit) {
        var at: LayoutCoordinates? = null

        /** Where it rests on its own screen, however far that screen has been moved. */
        fun rest(): Rect? {
            val r = root.at?.takeIf { it.isAttached } ?: return null
            val k = at?.takeIf { it.isAttached } ?: return null
            return r.localBoundingBoxOf(k, clipBounds = false).takeIf { it.width > 0f }
        }
    }

    private val keys = mutableStateMapOf<String, Key>()

    internal var nav by mutableStateOf<Navigator?>(null)

    /** The keys over the screens have been laid out and drawn once. */
    internal var set by mutableStateOf(false)

    /** The two screens moving, the one on top first; null while nothing moves between a chat and its info. Read from the move itself, so a key leaves its page in the very frame it is drawn over it, and is back in the frame it isn't. */
    val pair: Pair<String, String>? get() {
        // Not before they stand over the screens, laid out: gone from their pages a frame early, back and the ⋯ blinked.
        val n = nav?.takeIf { it.busy && set } ?: return null
        val top = n.stack.lastOrNull() ?: return null
        val below = n.stack.getOrNull(n.stack.size - 2) as? Route.Thread ?: return null
        return if (top is Route.Person || top is Route.GroupInfo) top.key to below.key else null
    }

    fun put(name: String, key: Key) { keys["${key.root.key}|$name"] = key }
    fun drop(name: String, key: Key) { if (keys["${key.root.key}|$name"] === key) keys.remove("${key.root.key}|$name") }
    fun of(screen: String, name: String): Key? = keys["$screen|$name"]

    /** Whether a key is being drawn over the screens instead of in its own. */
    fun lifted(screen: String, name: String): Boolean {
        val p = pair ?: return false
        return (screen == p.first || screen == p.second) && of(p.first, name) != null && of(p.second, name) != null
    }
}

/** A key that holds its place between a chat and its info. `symbol`: the same on both screens, it is one still symbol; `face`: it without its glass. */
fun Modifier.morphKey(name: String, symbol: Any, face: @Composable () -> Unit): Modifier = composed {
    val root = LocalScreenRoot.current ?: return@composed this
    val glass = LocalGlassSource.current
    val key = remember(root, name, symbol, glass) { KeyMorph.Key(root, symbol, glass, face) }
    DisposableEffect(key) {
        KeyMorph.put(name, key)
        onDispose { KeyMorph.drop(name, key) }
    }
    this.onGloballyPositioned { key.at = it }.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (KeyMorph.lifted(root.key, name)) 0f else 1f }
}

/** Drawn over the two screens while they move. */
@Composable
internal fun KeyMorphLayer(nav: Navigator, top: Route, below: Route?) {
    val on = nav.busy && below is Route.Thread && (top is Route.Person || top is Route.GroupInfo)
    DisposableEffect(nav) { KeyMorph.nav = nav; onDispose { if (KeyMorph.nav === nav) KeyMorph.nav = null } }
    if (!on) return
    androidx.compose.runtime.LaunchedEffect(Unit) { androidx.compose.runtime.withFrameNanos { }; androidx.compose.runtime.withFrameNanos { }; KeyMorph.set = true }
    DisposableEffect(Unit) { onDispose { KeyMorph.set = false } }
    for (name in listOf("back", "call", "more")) {
        val info = KeyMorph.of(top.key, name) ?: continue
        val chat = KeyMorph.of(below!!.key, name) ?: continue
        key(name) { Piece(nav, top, info, chat, name == "more") }
    }
}

@Composable
private fun Piece(nav: Navigator, top: Route, info: KeyMorph.Key, chat: KeyMorph.Key, menu: Boolean) {
    val c = P.colors
    val shape = RoundedCornerShape(22.dp)
    val density = LocalDensity.current
    val same = info.symbol == chat.symbol
    Box(
        Modifier.clearAndSetSemantics { }.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (KeyMorph.pair != null) 1f else 0f }.layout { m, _ ->
            val k = nav.shownFor(top)
            val a = chat.rest()
            val b = info.rest()
            if (a == null || b == null) return@layout layout(0, 0) { }
            val at = androidx.compose.ui.geometry.lerp(a, b, k)
            val p = m.measure(Constraints.fixed(at.width.roundToInt(), at.height.roundToInt()))
            layout(p.width, p.height) { p.place(at.left.roundToInt(), at.top.roundToInt()) }
        },
        contentAlignment = Alignment.Center,
    ) {
        // Each screen's glass bends what is behind it there; the one gives way to the other.
        // (One over the other whole was twice as white as either, and jumped as the move ended.)
        CompositionLocalProvider(LocalGlassSource provides chat.glass) { Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = 1f - over(nav.shownFor(top) - 0.18f) }.liquidGlass(c, shape)) }
        CompositionLocalProvider(LocalGlassSource provides info.glass) { Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = over(nav.shownFor(top) + 0.1f) }.liquidGlass(c, shape)) }
        for ((of, isInfo) in listOf(chat to false, info to true)) {
            if (same && !isInfo) continue
            val r = of.rest() ?: continue
            Box(
                Modifier.requiredSize(with(density) { r.width.toDp() }, with(density) { r.height.toDp() }).graphicsLayer {
                    // Its menu is still on its way into it: its symbol is in the drop, not here.
                    if (menu) app.parley.android.ui.components.Menus.carried?.let { drop -> translationX = drop.dx; translationY = drop.dy; scaleX = drop.scale; scaleY = drop.scale; alpha = drop.alpha; return@graphicsLayer }
                    if (same) return@graphicsLayer
                    val k = nav.shownFor(top)
                    val seen = (((if (isInfo) k else 1f - k) - 0.34f) / 0.36f).coerceIn(0f, 1f)
                    alpha = seen
                    scaleX = 0.8f + 0.2f * seen
                    scaleY = scaleX
                },
                contentAlignment = Alignment.Center,
            ) { of.face() }
        }
    }
}

private fun over(k: Float) = ((k - 0.34f) / 0.3f).coerceIn(0f, 1f)
