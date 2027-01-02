package app.parley.android.ui.components

import android.os.Build
import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.wrapContentSize
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.clickable
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.layout.boundsInWindow
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.TransformOrigin
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalWindowInfo
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.text.font.FontWeight
import kotlin.math.max
import androidx.compose.foundation.layout.size
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.LineIcon
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.first
import kotlinx.coroutines.launch

/**
 * One line of a menu (ui.tsx MenuItem). `strip`: one of the quick actions in the row of small tiles across the top. `divider`:
 * a group starts here. `children`: a row with more under it (More: export, clear, report, delete): the card grows
 * to show them under it.
 */
class MenuItem(
    val key: String,
    val label: String,
    val icon: LineIcon? = null,
    val danger: Boolean = false,
    val hint: String? = null,
    val detail: String? = null,
    val divider: Boolean = false,
    val strip: Boolean = false,
    val children: List<MenuItem> = emptyList(),
    /** An app on the phone whose own icon stands in place of `icon` (a maps app, the calendar). */
    val app: String? = null,
    /** One of a few to pick from: whether it is the one picked now (a tick at its end). */
    val checked: Boolean? = null,
    /** What it opens grows out of the very key the menu hangs from (a search): the card fades where it is, and leaves the key to it. */
    val takes: Boolean = false,
    val onSelect: () -> Unit,
)

/**
 * The app's one menu: a card of glass out of the key, the row or the place a finger was at (`anchor`, its box in the window). There
 * is no other kind: no drawer, no pop of its own. The card's sizes, its glass and how it moves are @moerat/liquid-glass's (MIT);
 * the breath of shade over the page and the tick as something is chosen are LiquidDroid's (NiladriHazra/LiquidDroid, Apache 2.0).
 */
class MenuSpec(
    val items: List<MenuItem>,
    val title: String? = null,
    val anchor: Rect? = null,
    val note: String? = null,
    /** Over the card, on its own (a message's quick reactions). */
    val top: (@Composable () -> Unit)? = null,
    /** The card hangs from the anchor's start and grows to the right, rather than from its end. */
    val fromStart: Boolean = false,
    /** A thing held up in the middle of the screen, over the page out of focus, with `top` over it and the card under it (a message). */
    val lift: Lift? = null,
)

/** [home]: where the thing is now, in the window; [face]: it, drawn again; [id]: which one it is, for it to be out of its own place meanwhile. */
class Lift(val id: String, val home: () -> Rect?, val face: @Composable () -> Unit)

/** Inside a menu: its own pieces of glass are none of the page's keys. */
internal val LocalInMenu = androidx.compose.runtime.staticCompositionLocalOf { false }

object Menus {
    /** The menu showing, or the one going away (`leaving`), drawn by Host over everything. */
    var spec by mutableStateOf<MenuSpec?>(null)
        private set
    var leaving by mutableStateOf(false)
        private set
    /** The key pressed last. A menu asked for by it grows out of it and goes back to it; the key itself goes into it (MenuMorph.key). */
    private var last: Rect? = null
    internal fun from(at: Rect) { last = at }
    /** Every piece of glass on screen but a menu's own. The key a menu opens from is found among them, and so is the one that stands there as it closes (another page's, when a choice led to one). */
    internal val pieces: MutableSet<GlassPieceNode> = java.util.Collections.newSetFromMap(java.util.WeakHashMap())
    internal fun keysAt(anchor: Rect, d: Float): List<GlassPieceNode> = if (!MenuMorph.isKey(anchor, d)) emptyList() else pieces.filter { p ->
        p.isAttached && p.box().let { b -> kotlin.math.abs(b.width - anchor.width) < 16f * d && kotlin.math.abs(b.height - anchor.height) < 16f * d && (b.center - anchor.center).getDistance() < 12f * d }
    }

    /** Where a finger last came down and when: a menu asked for by anything else (a photo, a row, a chip) comes out of there. */
    private var touch = Offset.Zero
    private var touchAt = 0L
    val touches: Modifier = Modifier.pointerInput(Unit) {
        awaitPointerEventScope {
            while (true) {
                val e = awaitPointerEvent(androidx.compose.ui.input.pointer.PointerEventPass.Initial)
                val ch = e.changes.firstOrNull() ?: continue
                if (ch.pressed && !ch.previousPressed) {
                    touch = ch.position; touchAt = android.os.SystemClock.uptimeMillis(); finger = true
                    slide?.press(ch.position, true)
                } else if (ch.pressed) { touch = ch.position; slide?.move(ch.position, viewConfiguration.touchSlop) }
                else if (ch.previousPressed) { finger = false; slide?.release(ch.position) }
            }
        }
    }

    /** A finger is down now, and the menu that follows it. */
    private var finger = false
    private var slide: MenuSlide? = null

    private var seq = 0
    var shownSeq by mutableStateOf(0)
        private set

    fun show(spec: MenuSpec) {
        // With no place given it comes out of the key just pressed, or of where the finger was. Asked for by no touch at all (a
        // screen reader, a keyboard), out of the last key; with none, in the middle of the window (Host).
        if (spec.anchor == null) {
            val recent = android.os.SystemClock.uptimeMillis() - touchAt < 1500
            val at = if (!recent) last else last?.takeIf { it.inflate(40f).contains(touch) } ?: Rect(touch.x - 24f, touch.y - 24f, touch.x + 24f, touch.y + 24f)
            if (at != null) return show(MenuSpec(spec.items, spec.title, at, spec.note, spec.top, spec.fromStart, spec.lift))
        }
        last = null
        this.spec = short(spec)
        leaving = false
        taken = false
        chose = false
        shownSeq = ++seq
    }

    fun close() {
        if (spec != null) leaving = true
    }

    /** The card fades where it is rather than going back to its key. */
    private var taken by mutableStateOf(false)
    private var chose = false
    private fun pick(item: MenuItem) {
        taken = item.takes
        chose = true
        close()
        item.onSelect()
    }

    /** Where a menu going into another page's key has its symbol now, for the keys drawn over the two pages to go with it (KeyMorph). */
    internal var carried by mutableStateOf<MenuMorph.Key?>(null, androidx.compose.runtime.neverEqualPolicy())
        private set

    /** What is held up just now, for its own place to be empty. */
    var lifted by mutableStateOf<String?>(null)
        internal set

    /** A menu too long for a card keeps its first rows there, and the rest behind More, which opens in place. */
    private fun short(spec: MenuSpec): MenuSpec {
        val rows = spec.items.filter { !it.strip }
        if (rows.size <= 7 || rows.any { it.children.isNotEmpty() }) return spec
        val more = MenuItem("more", app.parley.android.data.t("common.more"), app.parley.android.ui.icons.Lucide.ellipsis, divider = true, children = rows.drop(5)) {}
        return MenuSpec(spec.items.filter { it.strip } + rows.take(5) + more, spec.title, spec.anchor, spec.note, spec.top, spec.fromStart, spec.lift)
    }

    /** A key of metal goes into the menu it opens, and comes out again as that closes. (One of glass is part of the same drop: see `into`.) */
    internal var solid by mutableStateOf<Pair<Rect, Float>?>(null, androidx.compose.runtime.neverEqualPolicy())
        private set
    fun Modifier.goesIn(at: () -> Rect): Modifier = this.graphicsLayer {
        val (from, k) = solid ?: return@graphicsLayer
        val me = at()
        if ((me.center - from.center).getDistance() > 10f * density || me.width > from.width + 16f * density) return@graphicsLayer
        alpha = (1f - k * 3.2f).coerceIn(0f, 1f)
        compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha
        scaleX = 1f + 0.25f * k.coerceIn(0f, 1f); scaleY = scaleX
    }

    /** Takes the menu away at once (a fresh start). */
    fun clear() {
        spec = null
        leaving = false
    }

    internal fun gone(at: Int) {
        if (at == shownSeq && leaving) {
            spec = null
            leaving = false
        }
    }

    /** One is up: the app behind it is what its glass looks through to (AppRoot). */
    val up: Boolean get() = spec != null

    private const val CARD_W = 256
    /** Its corners; a pop-over's are the same. */
    internal const val CARD_R = 32

    @Composable
    fun Host() {
        val spec = spec ?: return
        val at = shownSeq
        BackHandler(!leaving) { close() }
        val source = LocalGlassSource.current
        androidx.compose.runtime.CompositionLocalProvider(LocalInMenu provides true) { androidx.compose.runtime.key(at) { if (spec.lift != null) Held(spec, spec.lift, at, source) else Melt(spec, at, source.takeIf { lensAble }) } }
    }

    /** The shade: only a press that starts on it closes the menu (the finger that held something lifts over it). */
    @Composable
    private fun Shade(color: Color, alpha: () -> Float) {
        Box(
            Modifier
                .fillMaxSize()
                .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; this.alpha = alpha() }
                .background(color)
                // On its way out it is only something to look at: a tap goes to what is under it, or everything needed tapping twice.
                .then(if (leaving) Modifier else Modifier.pointerInput(Unit) { detectTapGestures { close() } }),
        )
    }

    /** The card: a drop of glass out of the key that swells into it, and is drawn back (MenuMorph). `source` null: a phone that can't bend what is behind, or is saving power; the same shapes, in solid glass. */
    @Composable
    private fun Melt(spec: MenuSpec, at: Int, source: com.kyant.backdrop.Backdrop?) {
        val c = P.colors
        val density = LocalDensity.current
        val window = LocalWindowInfo.current.containerSize
        val anchor = spec.anchor ?: Rect(Offset(window.width / 2f, window.height / 3f), 1f)
        val still = app.parley.android.ui.theme.LocalReduceMotion.current
        val scope = androidx.compose.runtime.rememberCoroutineScope()
        val m = remember { MenuMorph() }
        val clock = remember { Clock(scope) { m.step(it) } }
        var tall by remember { mutableStateOf(0) }
        // Its height as it opened, which says where it hangs; More open, it grows from there.
        var shut by remember { mutableStateOf(0) }
        // The quick reactions over it, a piece of glass of their own.
        var over by remember { mutableStateOf(androidx.compose.ui.unit.IntSize.Zero) }
        val ready = tall > 0 && (spec.top == null || over.height > 0)
        // The card is laid out before anything moves, so what that takes is not taken out of the movement.
        LaunchedEffect(ready) { if (ready && !leaving) { if (!still) androidx.compose.runtime.withFrameNanos { }; m.go(true, still); clock.wake() } }
        val fade = remember { androidx.compose.animation.core.Animatable(1f) }
        LaunchedEffect(leaving) {
            if (!leaving) return@LaunchedEffect
            // Its choice opened something else (a page with no such key, a drawer, a page over everything): it goes where it is, at once.
            // Drawn back into a key that was itself leaving, it shrank into nothing.
            val nav = app.parley.android.ui.nav.KeyMorph.nav
            val left = chose && nav?.keepsKey != true && (nav?.busy == true || Sheets.open || app.parley.android.ui.chats.PlanOverlay.up)
            if ((taken || left) && !still) { taken = true; fade.animateTo(0f, tween(110)); gone(at); return@LaunchedEffect }
            // Or a page that has that key too: it draws in to it as the page slides over (KeyMorph).
            m.away = nav?.busy == true
            m.go(false, still); clock.wake()
            var most = 90
            while (most-- > 0 && !m.fadedOut && !still) androidx.compose.runtime.withFrameNanos { }
            gone(at)
        }
        with(density) {
            val d = this.density
            val w = CARD_W.dp.toPx()
            val gap = 8.dp.toPx()
            val x = (if (spec.fromStart) anchor.left else anchor.right - w).coerceIn(gap, max(gap, window.width - w - gap))
            val floor = window.height - 12.dp.toPx() - navBar()
            val ceiling = androidx.compose.foundation.layout.WindowInsets.statusBars.getTop(density) + gap
            val bar = if (spec.top == null) 0f else over.height + gap
            // Out of a key, the card lies over where the key was, as an iPhone's does; out of anything else it stands clear of it.
            val over0 = spec.top == null && MenuMorph.isKey(anchor, d)
            val from = if (over0) anchor.top else anchor.bottom + gap + bar
            // Which side of the key it is on is settled as it opens; grown past the room there, it moves over the key.
            val foot = if (over0) anchor.bottom else anchor.top - gap
            val up = shut > 0 && from + shut > floor && foot - shut - bar > ceiling
            val y = if (up) max(ceiling + bar, foot - tall) else from.coerceAtMost(max(ceiling + bar, floor - tall))
            val panel = Rect(x, y, x + w, y + max(1, tall))
            val seed = MenuMorph.seed(anchor, panel, d)
            val now = { clock.tick; if (this@Menus.spec !== spec || !ready) MenuMorph.NOTHING else m.frame(panel, seed, CARD_R.dp.toPx(), d).let { f -> if (fade.value >= 1f) f else f.faded(fade.value) } }
            // The key is pulled along and goes into its card, and comes out of it again as that closes.
            // Gone to another page meanwhile, the key standing there now is the one it draws in to.
            val held = remember { HashMap<GlassPieceNode, Rect>() }
            LaunchedEffect(panel, ready) {
                if (!ready || still) return@LaunchedEffect
                androidx.compose.runtime.snapshotFlow { clock.tick }.collect {
                    if (taken) { held.keys.forEach { it.into = null }; solid = null; return@collect }
                    solid = if (MenuMorph.isKey(anchor, d)) anchor to m.open.value.coerceAtLeast(0f) else null
                    if (held.isEmpty() || leaving) for (p in keysAt(anchor, d)) if (p !in held) held[p] = p.box()
                    held.forEach { (p, box) -> p.into = m.key(panel, box, d) }
                    carried = if (leaving && m.away) m.key(panel, seed, d) else null
                }
            }
            androidx.compose.runtime.DisposableEffect(Unit) { onDispose { carried = null; solid = null; held.keys.forEach { it.into = null } } }
            val room = Rect(minOf(panel.left, anchor.left), minOf(panel.top, anchor.top), maxOf(panel.right, anchor.right), maxOf(panel.bottom, anchor.bottom)).inflate(100.dp.toPx())
            Box(Modifier.fillMaxSize()) {
                Shade(Color.Black.copy(alpha = 0.055f)) { clock.tick; m.open.value.coerceIn(0f, 1f) * fade.value }
                if (tall > 0) Box(
                    Modifier.offset { IntOffset(room.left.toInt(), room.top.toInt()) }
                        // Wider than the screen beside a wide row: kept whole, or the glass stopped short of the card's far edge.
                        .wrapContentSize(androidx.compose.ui.Alignment.TopStart, unbounded = true).size(room.width.toDp(), room.height.toDp())
                        .meltingOrSolid(c, source, 0.26f, now) { Offset(room.left.toInt().toFloat(), room.top.toInt().toFloat()) },
                )
                val path = remember { androidx.compose.ui.graphics.Path() }
                Box(
                    Modifier.offset { IntOffset(x.toInt(), y.toInt()) }.width(CARD_W.dp)
                        .drawWithContent {
                            val f = now()
                            if (tall <= 0 || f.words <= 0.004f) return@drawWithContent
                            path.reset()
                            path.addRoundRect(androidx.compose.ui.geometry.RoundRect(f.panel.translate(-x, -y), androidx.compose.ui.geometry.CornerRadius(f.corner)))
                            drawContext.canvas.save()
                            drawContext.canvas.clipPath(path)
                            drawContent()
                            drawContext.canvas.restore()
                        }
                        .graphicsLayer {
                            val f = now()
                            alpha = f.words
                            // The words ride on the middle of the glass, through its give too.
                            transformOrigin = TransformOrigin.Center
                            scaleX = f.wordsScale; scaleY = f.wordsScale
                            translationX = f.shift.x; translationY = f.shift.y
                            renderEffect = if (f.blur > 0.5f && Build.VERSION.SDK_INT >= 31) androidx.compose.ui.graphics.BlurEffect(f.blur, f.blur, androidx.compose.ui.graphics.TileMode.Decal) else null
                        }
                        .heightIn(max = ((if (up) foot else floor) - ceiling - bar).coerceAtLeast(160.dp.toPx()).toDp())
                        .onSizeChanged { if (shut == 0) shut = it.height; tall = it.height },
                ) { CardBody(spec) }
                spec.top?.let { top ->
                    val bx = (if (spec.fromStart) x else x + w - over.width).coerceIn(gap, max(gap, window.width - over.width - gap))
                    val by = y - bar
                    Box(
                        Modifier.offset { IntOffset(bx.toInt(), by.toInt()) }.wrapContentSize(Alignment.TopStart, unbounded = true).onSizeChanged { over = it }
                            .graphicsLayer {
                                clock.tick
                                val h = m.open.value.coerceAtLeast(0f)
                                alpha = if (ready) (h * 1.6f).coerceIn(0f, 1f) else 0f
                                compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha
                                scaleX = 0.4f + 0.6f * h; scaleY = scaleX
                                transformOrigin = TransformOrigin(if (over.width > 0) ((seed.center.x - bx) / over.width).coerceIn(0f, 1f) else 0.5f, if (up) 1f else 0f)
                            },
                    ) { top() }
                }
            }
        }
    }

    /** Where a page a held message leads to has it (Message info), at rest: it glides there as the page comes over. */
    internal val landings = HashMap<String, () -> Rect?>()
    /** One deleted while it was held up, or from the drawer under it: it goes where it is, there is no place to go back to. */
    private var vanished by mutableStateOf<String?>(null)
    fun vanish(id: String) { if (lifted == id) vanished = id }

    private class Spot(val left: Float, val top: Float, val z: Float, val tall: Float) {
        fun to(b: Spot, k: Float) = Spot(left + (b.left - left) * k, top + (b.top - top) * k, z + (b.z - z) * k, tall + (b.tall - tall) * k)
    }

    /**
     * A thing held up: the page goes out of focus, the thing glides to the middle of the screen, and as it gets there its quick
     * reactions open over it and its card under it. Closing, those go first and it glides back to its place; or, where the choice
     * opened a drawer, to just over that until it closes, as small as it takes to fit; or, where it led to a page that shows it, to its
     * place there. Everything about where it is is worked out as it is laid out and drawn: More opening under it composes nothing.
     */
    @Composable
    private fun Held(spec: MenuSpec, lift: Lift, at: Int, source: com.kyant.backdrop.Backdrop?) {
        val c = P.colors
        val density = LocalDensity.current
        val window = LocalWindowInfo.current.containerSize
        val still = app.parley.android.ui.theme.LocalReduceMotion.current
        val h = remember { lift.home() ?: Rect(Offset(window.width / 2f - 1f, window.height / 2f), 1f) }
        val go = remember { androidx.compose.animation.core.Animatable(0f) }
        val come = remember { androidx.compose.animation.core.Animatable(0f) }
        // From the middle on to somewhere else: over a drawer, or into the next page.
        val on = remember { androidx.compose.animation.core.Animatable(0f) }
        val away = remember { androidx.compose.animation.core.Animatable(0f) }
        val drawer = remember { androidx.compose.animation.core.Animatable(0f) }
        var landing by remember { mutableStateOf<Rect?>(null) }
        var card by remember { mutableStateOf(androidx.compose.ui.unit.IntSize.Zero) }
        var over by remember { mutableStateOf(androidx.compose.ui.unit.IntSize.Zero) }
        // Only its first measuring is waited for: read here at every size, More opening composed all of this again each frame.
        val ready by remember { androidx.compose.runtime.derivedStateOf { card.height > 0 && (spec.top == null || over.height > 0) } }
        LaunchedEffect(ready) {
            if (!ready || leaving) return@LaunchedEffect
            if (still) { go.snapTo(1f); come.snapTo(1f); lifted = lift.id; return@LaunchedEffect }
            androidx.compose.runtime.withFrameNanos { }
            lifted = lift.id
            launch { go.animateTo(1f, Motion.springOf(0.36f, 0.16f)) }
            kotlinx.coroutines.delay(170)
            come.animateTo(1f, Motion.springOf(0.32f, 0.2f))
        }
        LaunchedEffect(leaving) {
            if (!leaving) return@LaunchedEffect
            if (still) { lifted = null; gone(at); return@LaunchedEffect }
            launch { come.animateTo(0f, tween(110)) }
            if (Sheets.open) {
                kotlinx.coroutines.withTimeoutOrNull(300) { androidx.compose.runtime.snapshotFlow { Sheets.restTop }.first { !it.isNaN() && it > 1f } }
                drawer.snapTo(Sheets.restTop.takeIf { !it.isNaN() } ?: (window.height * 0.6f))
                val follow = launch { androidx.compose.runtime.snapshotFlow { Sheets.restTop }.collect { y -> if (!y.isNaN() && Sheets.open && y != drawer.targetValue) launch { drawer.animateTo(y, Motion.springOf(0.34f)) } } }
                val going = launch { on.animateTo(1f, Motion.springOf(0.38f, 0.06f)) }
                androidx.compose.runtime.snapshotFlow { !Sheets.open || vanished == lift.id }.first { it }
                follow.cancel(); going.cancel()
                if (vanished != lift.id) { go.snapTo(0f); on.animateTo(0f, Motion.springOf(0.32f)) }
            } else if (vanished != lift.id && app.parley.android.ui.nav.KeyMorph.nav?.busy == true) {
                var tries = 0
                while (landing == null && tries++ < 5) { androidx.compose.runtime.withFrameNanos { }; landing = landings[lift.id]?.invoke() }
                if (landing != null) on.animateTo(1f, Motion.springOf(0.42f)) else away.animateTo(1f, tween(150, easing = Motion.Ease))
            } else if (vanished != lift.id) go.animateTo(0f, Motion.springOf(0.3f))
            if (vanished == lift.id) away.animateTo(1f, tween(170, easing = Motion.Ease))
            lifted = null
            gone(at)
        }
        androidx.compose.runtime.DisposableEffect(Unit) { onDispose { if (lifted == lift.id) lifted = null; vanished = null } }
        val ceiling = with(density) { androidx.compose.foundation.layout.WindowInsets.statusBars.getTop(density) + 10.dp.toPx() }
        val nav = navBar()
        with(density) {
            val gap = 10.dp.toPx()
            val side = 12.dp.toPx()
            val floor = window.height - gap - nav
            fun bar() = if (spec.top == null) 0f else over.height + gap
            // In the middle. A long one is made smaller to leave room for the rest, and past half its size it is cut at its foot.
            fun middle(): Spot {
                val room = (floor - ceiling - bar() - gap - card.height).coerceAtLeast(60.dp.toPx())
                val z = (room / max(1f, h.height)).coerceIn(0.5f, 1f)
                val tall = minOf(h.height * z, room)
                val all = bar() + tall + gap + card.height
                return Spot(window.width / 2f - h.width * z / 2f, ceiling + ((floor - ceiling - all) / 2f).coerceAtLeast(0f) + bar(), z, tall)
            }
            fun next(): Spot {
                landing?.let { r -> return Spot(r.left, r.top, r.width / max(1f, h.width), h.height * r.width / max(1f, h.width)) }
                val room = (drawer.value - ceiling - gap * 1.4f).coerceAtLeast(44.dp.toPx())
                val z = (room / max(1f, h.height)).coerceIn(0.42f, 1f)
                val tall = minOf(h.height * z, room)
                return Spot(window.width / 2f - h.width * z / 2f, drawer.value - gap * 1.4f - tall, z, tall)
            }
            fun now(): Spot {
                // Its place in the chat is asked for as it goes back: the keys or a new message may have moved it.
                val home = (if (leaving) lift.home() else null) ?: h
                val k = go.value
                val a = if (k <= 0f) Spot(home.left, home.top, 1f, h.height) else Spot(home.left, home.top, 1f, h.height).to(middle(), k)
                return if (on.value == 0f) a else a.to(next(), on.value)
            }
            // Once the card and the reactions have faded they are gone, not only unseen: left there over a drawer they took its taps.
            val open by remember { androidx.compose.runtime.derivedStateOf { !leaving || come.value > 0.01f } }
            Box(Modifier.fillMaxSize()) {
                Box(
                    Modifier.fillMaxSize()
                        .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (go.value * 1.5f).coerceIn(0f, 1f) * (1f - on.value.coerceIn(0f, 1f)) * (1f - away.value) }
                        .outOfFocus(source, c)
                        .then(if (leaving) Modifier else Modifier.pointerInput(Unit) { detectTapGestures { close() } }.semantics { contentDescription = app.parley.android.data.t("common.close") }),
                )
                // The thing itself, in its own size, moved and made smaller as one picture.
                Box(
                    Modifier.wrapContentSize(Alignment.TopStart, unbounded = true).width(h.width.toDp())
                        .graphicsLayer {
                            val s = now()
                            transformOrigin = TransformOrigin(0f, 0f)
                            val less = 1f - 0.12f * away.value
                            scaleX = s.z * less; scaleY = s.z * less
                            translationX = s.left + h.width * s.z * (1f - less) / 2f
                            translationY = s.top + s.tall * (1f - less) / 2f
                            alpha = if (lifted == lift.id) 1f - away.value else 0f
                        }
                        .drawWithContent {
                            val s = now()
                            if (h.height * s.z <= s.tall + 1f) drawContent()
                            else drawContext.canvas.let { cv -> cv.save(); cv.clipRect(-40f, -40f, size.width + 40f, s.tall / s.z); drawContent(); cv.restore() }
                        }
                        .androidx_clear(),
                ) { lift.face() }
                if (open) spec.top?.let { bubble ->
                    Box(
                        Modifier.offset { val s = middle(); IntOffset(((window.width - over.width) / 2f).coerceAtLeast(side).toInt(), (s.top - bar()).toInt()) }.wrapContentSize(Alignment.TopStart, unbounded = true).onSizeChanged { over = it }
                            .graphicsLayer {
                                compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha
                                val k = come.value.coerceAtLeast(0f)
                                alpha = if (ready) (k * 1.5f).coerceIn(0f, 1f) else 0f; scaleX = 0.5f + 0.5f * k; scaleY = scaleX
                                transformOrigin = TransformOrigin(0.5f, 1f)
                            },
                    ) { bubble() }
                }
                if (open) Box(
                    Modifier.offset { val s = middle(); IntOffset(((window.width - CARD_W.dp.toPx()) / 2f).toInt(), (s.top + s.tall + gap).toInt()) }.width(CARD_W.dp)
                        .graphicsLayer {
                            compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha
                            val k = come.value.coerceAtLeast(0f)
                            alpha = (k * 1.5f).coerceIn(0f, 1f); scaleX = 0.6f + 0.4f * k; scaleY = scaleX
                            transformOrigin = TransformOrigin(0.5f, 0f)
                        }
                        .heightIn(max = (floor - ceiling - (if (spec.top == null) 0f else 62.dp.toPx()) - gap - 60.dp.toPx()).coerceAtLeast(160.dp.toPx()).toDp())
                        .onSizeChanged { card = it }
                        .glass(c, RoundedCornerShape(CARD_R.dp), floating = true),
                ) { CardBody(spec) }
            }
        }
    }

    private fun Modifier.androidx_clear() = this.clearAndSetSemantics { }

    @Composable
    private fun navBar(): Float = with(LocalDensity.current) {
        androidx.compose.foundation.layout.WindowInsets.Companion.navigationBars.getBottom(this).toFloat()
    }

    /** A card's insides. A row with more under it opens in place, and the glass grows with it. The note, the quick actions as small tiles, then the rows, label first and symbol at the far end. */
    @Composable
    private fun CardBody(spec: MenuSpec) {
        val c = P.colors
        var open by remember(spec) { mutableStateOf<String?>(null) }
        val hand = androidx.compose.ui.platform.LocalHapticFeedback.current
        val scope = androidx.compose.runtime.rememberCoroutineScope()
        val touchy = remember(spec) { MenuSlide { hand.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.TextHandleMove) } }
        val clock = remember(touchy) { Clock(scope) { touchy.step(it) } }
        androidx.compose.runtime.DisposableEffect(touchy, leaving) {
            touchy.wake = { clock.wake() }
            if (!leaving) { slide = touchy; if (finger) touchy.press(touch, false) } else touchy.cancel()
            onDispose { if (slide === touchy) slide = null }
        }
        val scroll = rememberScrollState()
        val scrolls = scroll.maxValue in 1 until Int.MAX_VALUE
        touchy.scrolls = scrolls
        androidx.compose.runtime.CompositionLocalProvider(LocalMenuSlide provides touchy) { Column(
            Modifier.verticalScroll(scroll, enabled = scrolls).padding(6.dp).onGloballyPositioned { touchy.column = it }
                .drawBehind {
                    clock.tick
                    touchy.pill(size.width)?.let { (r, a) -> drawRoundRect(c.foreground.copy(alpha = (if (c.dark) 0.14f else 0.09f) * a), r.topLeft, r.size, androidx.compose.ui.geometry.CornerRadius(minOf(26.dp.toPx(), r.height / 2f))) }
                },
        ) {
            // What is being picked, over a few to pick from.
            if (spec.title != null && spec.items.any { it.checked != null }) Txt(spec.title, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.foreground.copy(alpha = 0.73f), weight = FontWeight.Medium, maxLines = 2, modifier = Modifier.fillMaxWidth().padding(start = 14.dp, end = 14.dp, top = 9.dp, bottom = 7.dp))
            spec.note?.let {
                Txt(it, P.type.footnote.copy(lineHeight = 17.sp), color = c.mutedForeground, modifier = Modifier.fillMaxWidth().padding(start = 14.dp, end = 14.dp, top = if (spec.items.any { i -> i.checked != null }) 0.dp else 12.dp, bottom = 10.dp))
                Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.09f)))
            }
            val strip = spec.items.filter { it.strip }
            val list = spec.items.filter { !it.strip }
            if (strip.isNotEmpty()) {
                Row(Modifier.fillMaxWidth().padding(bottom = 4.dp), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    strip.forEach { item -> StripTile(item, Modifier.weight(1f)) }
                }
            }
            // A long one (fifty currencies) comes up with what can be seen of it, and is filled in below once it is up.
            var most by remember(spec) { mutableStateOf(18) }
            LaunchedEffect(spec) { if (list.size > most) { kotlinx.coroutines.delay(380); most = Int.MAX_VALUE } }
            list.take(most).forEachIndexed { i, item ->
                val first = i == 0 && strip.isEmpty()
                if (item.divider && !first) Box(Modifier.padding(horizontal = 18.dp, vertical = 6.dp).fillMaxWidth().height(0.75.dp).background(c.foreground.copy(alpha = 0.12f)))
                if (item.children.isNotEmpty()) {
                    val on = open == item.key
                    CardRow(item, chevron = if (on) 1 else 0) { open = if (on) null else item.key }
                    Folds(on) {
                        Column {
                            item.children.forEachIndexed { n, child ->
                                if (child.divider && n > 0) Box(Modifier.padding(horizontal = 18.dp, vertical = 6.dp).fillMaxWidth().height(0.75.dp).background(c.foreground.copy(alpha = 0.12f)))
                                CardRow(child) { pick(child) }
                            }
                        }
                    }
                } else CardRow(item) { pick(item) }
            }
        } }
    }

    @Composable
    private fun StripTile(item: MenuItem, modifier: Modifier) {
        val c = P.colors
        val source = remember { MutableInteractionSource() }
        val pressed by source.collectIsPressedAsState()
        val scale by androidx.compose.animation.core.animateFloatAsState(if (pressed) 0.96f else 1f, tween(150), label = "tile")
        Column(
            modifier
                .heightIn(min = 58.dp)
                .graphicsLayer { scaleX = scale; scaleY = scale }
                .clip15()
                .background(c.foreground.copy(alpha = if (pressed) 0.1f else 0.045f))
                .clickable(interactionSource = source, indication = null) { pick(item) }
                .semantics { role = Role.Button }
                .padding(horizontal = 6.dp, vertical = 8.dp),
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(4.dp, Alignment.CenterVertically),
        ) {
            val tint = if (item.danger) c.danger else c.foreground
            item.icon?.let { Icon(it, tint, size = 19.dp, stroke = 1.8f) }
            Txt(item.label, P.type.caption.copy(fontSize = 12.sp, letterSpacing = (-0.12).sp), color = tint, maxLines = 1, align = androidx.compose.ui.text.style.TextAlign.Center)
        }
    }

    private fun Modifier.clip15() = this.clip(RoundedCornerShape(26.dp))

    /** `chevron`: -1 none, 0 shut, 1 open (a row that opens in place). */
    @Composable
    private fun CardRow(item: MenuItem, chevron: Int = -1, tint: Color = Color.Transparent, onClick: () -> Unit) {
        val c = P.colors
        val source = remember { MutableInteractionSource() }
        val pressed by source.collectIsPressedAsState()
        val color = if (item.danger) c.danger else c.foreground
        val feel = androidx.compose.ui.platform.LocalHapticFeedback.current
        val touchy = LocalMenuSlide.current
        val me = remember { Any() }
        val choose by androidx.compose.runtime.rememberUpdatedState { if (chevron < 0) feel.performHapticFeedback(androidx.compose.ui.hapticfeedback.HapticFeedbackType.TextHandleMove); onClick() }
        if (touchy != null) androidx.compose.runtime.DisposableEffect(touchy) { touchy.rows[me] = MenuSlide.Row { choose() }; onDispose { touchy.rows.remove(me) } }
        val lit by androidx.compose.animation.core.animateFloatAsState(if (pressed && touchy == null) 1f else 0f, tween(if (pressed) 60 else 180), label = "lit")
        Row(
            Modifier
                .fillMaxWidth()
                .heightIn(min = 44.dp)
                .onGloballyPositioned { touchy?.rows?.get(me)?.at = it }
                .clip(RoundedCornerShape(22.dp))
                .background(tint)
                .drawBehind { if (lit > 0f) drawRect(c.foreground.copy(alpha = 0.1f * lit)) }
                .clickable(interactionSource = source, indication = null) { choose() }
                .semantics { role = if (item.checked != null) Role.RadioButton else Role.Button; item.checked?.let { selected = it } }
                .padding(horizontal = 14.dp, vertical = 5.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            val own = rememberAppIcon(item.app)
            if (own != null) androidx.compose.foundation.Image(own, null, Modifier.size(26.dp)) else item.icon?.let { Icon(it, color, size = 21.dp, stroke = 1.9f) }
            val style = P.type.body.copy(fontSize = 17.sp, lineHeight = 22.sp, letterSpacing = (-0.42).sp)
            if (item.detail != null) {
                Column(Modifier.weight(1f)) {
                    Txt(item.label, style, color = color, maxLines = 2)
                    Txt(item.detail, P.type.body.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.foreground.copy(alpha = 0.8f), maxLines = 1)
                }
            } else Txt(item.label, style, color = color, modifier = Modifier.weight(1f))
            item.hint?.let { Txt(it, P.type.body.copy(fontSize = 14.sp), color = c.foreground.copy(alpha = 0.7f)) }
            if (item.checked == true) Icon(app.parley.android.ui.icons.Lucide.check, color, size = 18.dp, stroke = 2.6f)
            if (chevron >= 0) {
                val turn by androidx.compose.animation.core.animateFloatAsState(if (chevron == 1) 180f else 0f, Motion.springOf(0.38f, 0.1f), label = "chev")
                Icon(app.parley.android.ui.icons.Lucide.chevronDown, color.copy(alpha = 0.7f), size = 18.dp, stroke = 2.2f, modifier = Modifier.graphicsLayer { rotationZ = turn })
            }
        }
    }
}

/** The box of whatever this is put on, in the window, kept in `into` (where a menu opened from it hangs). */
fun Modifier.boundsInto(into: (Rect) -> Unit): Modifier = this.onGloballyPositioned { into(it.boundsInWindow()) }
