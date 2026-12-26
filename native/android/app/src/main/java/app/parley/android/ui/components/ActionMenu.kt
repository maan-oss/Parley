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
import androidx.compose.ui.semantics.semantics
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
 * a group starts here. `children`: a row with more under it (More: export, clear, report, delete): the card opens out into a drawer with
 * all of it.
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
    val onSelect: () -> Unit,
)

/**
 * A menu as the website's ActionMenu shows it on a phone, as an iPhone does: from a button or from where a finger tapped
 * (`anchor`, its box in the window) a pull-down card beside it; with no anchor, a sheet from the foot of the screen. Nothing is
 * ever lifted or previewed: holding a chat or a message chooses it.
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
)

object Menus {
    /** The menu showing, or the one going away (`leaving`), drawn by Host over everything. */
    var spec by mutableStateOf<MenuSpec?>(null)
        private set
    var leaving by mutableStateOf(false)
        private set
    /** The key pressed last. A menu asked for by it grows out of it and goes back to it; the key itself stays where it is. */
    private var last: Rect? = null
    internal fun from(at: Rect) { last = at }

    /** Where a finger last came down and when: a menu asked for by anything else (a photo, a row, a chip) comes out of there. */
    private var touch = Offset.Zero
    private var touchAt = 0L
    val touches: Modifier = Modifier.pointerInput(Unit) {
        awaitPointerEventScope {
            while (true) {
                val e = awaitPointerEvent(androidx.compose.ui.input.pointer.PointerEventPass.Initial)
                e.changes.firstOrNull { it.pressed && !it.previousPressed }?.let { touch = it.position; touchAt = android.os.SystemClock.uptimeMillis() }
            }
        }
    }

    private var seq = 0
    var shownSeq by mutableStateOf(0)
        private set

    fun show(spec: MenuSpec) {
        // With no place given it comes out of the key just pressed, or of where the finger was: a menu is a card that pops up, not a
        // drawer. Only with neither (asked for by no touch at all) is it one of the app's drawers.
        if (spec.anchor == null) {
            val recent = android.os.SystemClock.uptimeMillis() - touchAt < 1500
            val at = if (!recent) null else last?.takeIf { it.inflate(40f).contains(touch) } ?: Rect(touch.x - 24f, touch.y - 24f, touch.x + 24f, touch.y + 24f)
            if (at == null) menuDrawer(spec.title, spec.items, spec.note)
            else show(MenuSpec(spec.items, spec.title, at, spec.note, spec.top, spec.fromStart))
            return
        }
        last = null
        this.spec = short(spec)
        leaving = false
        shownSeq = ++seq
    }

    fun close() {
        if (spec != null) leaving = true
    }

    /** A menu too long for a card keeps its first rows there, and the rest behind More, which opens it out into a drawer. */
    private fun short(spec: MenuSpec): MenuSpec {
        val rows = spec.items.filter { !it.strip }
        if (rows.size <= 7 || rows.any { it.children.isNotEmpty() }) return spec
        val more = MenuItem("more", app.parley.android.data.t("common.more"), app.parley.android.ui.icons.Lucide.ellipsis, divider = true, children = rows.drop(5)) {}
        return MenuSpec(spec.items.filter { it.strip } + rows.take(5) + more, spec.title, spec.anchor, spec.note, spec.top, spec.fromStart)
    }

    /** All of a menu, as its drawer has it: what was behind More stands in a part of its own. */
    private fun whole(spec: MenuSpec): List<MenuItem> = spec.items.flatMap { i ->
        if (i.children.isEmpty()) listOf(i)
        else i.children.mapIndexed { n, k -> if (n > 0 || k.divider) k else MenuItem(k.key, k.label, k.icon, k.danger, k.hint, k.detail, true, false, k.children, k.app, k.onSelect) }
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
    /** The card with the quick reactions over it is as wide as they are. */
    private const val TOP_W = 304

    @Composable
    fun Host() {
        val spec = spec ?: return
        val at = shownSeq
        BackHandler { close() }
        val source = LocalGlassSource.current
        if (spec.anchor == null) Sheet(spec, at) else androidx.compose.runtime.key(at) { if (lensAble && source != null && spec.top == null) Melt(spec, at, source) else Pull(spec, at) }
    }

    /** The shade: only a press that starts on it closes the menu (the finger that held something lifts over it). */
    @Composable
    private fun Shade(color: Color, alpha: () -> Float) {
        Box(
            Modifier
                .fillMaxSize()
                .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; this.alpha = alpha() }
                .background(color)
                .pointerInput(Unit) { detectTapGestures { close() } },
        )
    }

    /** A key's menu, as an iPhone's: glass that starts as the key, flows out of it into the panel under it, and flows back (MenuMorph). */
    @Composable
    private fun Melt(spec: MenuSpec, at: Int, source: com.kyant.backdrop.Backdrop) {
        val c = P.colors
        val density = LocalDensity.current
        val window = LocalWindowInfo.current.containerSize
        val anchor = spec.anchor!!
        val still = app.parley.android.ui.theme.LocalReduceMotion.current
        val scope = androidx.compose.runtime.rememberCoroutineScope()
        val m = remember { MenuMorph() }
        val rtl = androidx.compose.ui.platform.LocalLayoutDirection.current == androidx.compose.ui.unit.LayoutDirection.Rtl
        val clock = remember { Clock(scope) { m.step(it) } }
        var tall by remember { mutableStateOf(0) }
        // Opened out into the drawer: the same glass goes from the card's place to the foot of the screen, and back.
        var grown by remember { mutableStateOf(false) }
        var drawerTall by remember { mutableStateOf(0) }
        val grow = remember { Animatable(0f) }
        LaunchedEffect(grown && drawerTall > 0) { if (grown && drawerTall > 0) { if (still) grow.snapTo(1f) else grow.animateTo(1f, Motion.springOf(0.44f, 0.12f)) } }
        LaunchedEffect(leaving) { if (leaving && grow.value > 0f) { if (still) grow.snapTo(0f) else grow.animateTo(0f, Motion.springOf(0.3f, 0f)) } }
        LaunchedEffect(tall > 0) { if (tall > 0 && !leaving) { m.go(true, still); clock.wake() } }
        LaunchedEffect(leaving) {
            if (!leaving) return@LaunchedEffect
            m.go(false, still); clock.wake()
            var left = 90
            while (left-- > 0 && !m.fadedOut && !still) androidx.compose.runtime.withFrameNanos { }
            gone(at)
        }
        with(density) {
            val d = this.density
            val w = CARD_W.dp.toPx()
            val gap = 8.dp.toPx()
            val x = (if (spec.fromStart) anchor.left else anchor.right - w).coerceIn(gap, max(gap, window.width - w - gap))
            val floor = window.height - 12.dp.toPx() - navBar()
            val from = anchor.bottom + 8.dp.toPx()
            val up = tall > 0 && from + tall > floor && anchor.top - 8.dp.toPx() - tall > 12.dp.toPx()
            val y = if (up) anchor.top - 8.dp.toPx() - tall else from.coerceAtMost(max(12.dp.toPx(), floor - tall))
            val card = Rect(x, y, x + w, y + max(1, tall))
            val side = 10.dp.toPx()
            val dw = minOf(window.width - side * 2, 460.dp.toPx())
            val ceiling = androidx.compose.foundation.layout.WindowInsets.statusBars.getTop(density) + 24.dp.toPx()
            val drawer = Rect((window.width - dw) / 2f, max(ceiling, floor - drawerTall), (window.width + dw) / 2f, floor)
            fun panelNow(): Rect { val g = grow.value; return if (g == 0f) card else androidx.compose.ui.geometry.lerp(card, drawer, g) }
            val panel = card
            val seed = MenuMorph.seed(anchor, panel, d)
            val now = { clock.tick; if (this@Menus.spec !== spec) MenuMorph.NOTHING else m.frame(panelNow(), seed, 32.dp.toPx(), d, rtl) }
            val near = m.corner(panel, seed, rtl)
            val room = Rect(minOf(panel.left, anchor.left), minOf(panel.top, anchor.top), maxOf(panel.right, anchor.right), maxOf(panel.bottom, anchor.bottom)).let { if (grown) Rect(minOf(it.left, drawer.left), minOf(it.top, drawer.top), maxOf(it.right, drawer.right), maxOf(it.bottom, drawer.bottom)) else it }.inflate(52.dp.toPx())
            Box(Modifier.fillMaxSize()) {
                Shade(Color.Transparent) { 1f }
                if (grown) Box(Modifier.fillMaxSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = grow.value.coerceIn(0f, 1f) }.background(Color.Black.copy(alpha = if (c.dark) 0.4f else 0.22f)))
                if (tall > 0) Box(
                    Modifier.offset { IntOffset(room.left.toInt(), room.top.toInt()) }
                        // Wider than the screen beside a wide row: kept whole, or the glass stopped short of the card's far edge.
                        .wrapContentSize(androidx.compose.ui.Alignment.TopStart, unbounded = true).size(room.width.toDp(), room.height.toDp())
                        .meltingGlass(c, source, now) { androidx.compose.ui.geometry.Offset(room.left.toInt().toFloat(), room.top.toInt().toFloat()) },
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
                            alpha = f.words * (1f - grow.value * 2.6f).coerceIn(0f, 1f)
                            transformOrigin = TransformOrigin(near.x, near.y)
                            scaleX = f.wordsScale; scaleY = f.wordsScale
                            translationX = f.shift.x; translationY = f.shift.y
                            renderEffect = if (f.blur > 0.5f) androidx.compose.ui.graphics.BlurEffect(f.blur, f.blur, androidx.compose.ui.graphics.TileMode.Decal) else null
                        }
                        .heightIn(max = (if (up) floor else floor - y).coerceAtLeast(160f).toDp())
                        .onSizeChanged { if (!grown) tall = it.height },
                ) { CardBody(spec) { grown = true } }
                if (grown) Box(
                    Modifier.offset { IntOffset(drawer.left.toInt(), drawer.top.toInt()) }.width(dw.toDp())
                        .drawWithContent {
                            val f = now()
                            path.reset()
                            path.addRoundRect(androidx.compose.ui.geometry.RoundRect(f.panel.translate(-drawer.left, -drawer.top), androidx.compose.ui.geometry.CornerRadius(f.corner)))
                            drawContext.canvas.save()
                            drawContext.canvas.clipPath(path)
                            drawContent()
                            drawContext.canvas.restore()
                        }
                        .graphicsLayer {
                            val f = now()
                            alpha = ((grow.value - 0.28f) / 0.5f).coerceIn(0f, 1f) * f.words
                            // Its rows ride on the glass, as wide as it is at every moment.
                            transformOrigin = TransformOrigin(0f, 0f)
                            val k = (f.panel.width / drawer.width).coerceIn(0.3f, 1.2f)
                            scaleX = k; scaleY = k
                            translationX = f.panel.left - drawer.left; translationY = f.panel.top - drawer.top
                        }
                        .heightIn(max = (floor - ceiling).toDp())
                        .pointerInput(Unit) { detectTapGestures { } }
                        .onSizeChanged { drawerTall = it.height },
                ) {
                    Column(Modifier.verticalScroll(rememberScrollState())) {
                        Box(Modifier.fillMaxWidth().padding(top = 9.dp, bottom = 11.dp), contentAlignment = Alignment.Center) { Box(Modifier.size(38.dp, 5.dp).clip(RoundedCornerShape(3.dp)).background(c.foreground.copy(alpha = 0.18f))) }
                        DrawerMenu(remember(spec) { whole(spec) }) { this@Menus.close() }
                    }
                }
            }
        }
    }

    /** A button's menu: a card hung under the button, its far edge on the button's, opening above it when there's no room. */
    @Composable
    private fun Pull(spec: MenuSpec, at: Int) {
        val density = LocalDensity.current
        val window = LocalWindowInfo.current.containerSize
        val anchor = spec.anchor!!
        var tall by remember { mutableStateOf(0) }
        val pop = remember { Animatable(0.55f) }
        val fade = remember { Animatable(0f) }
        val shade = remember { Animatable(0f) }
        LaunchedEffect(Unit) {
            launch { shade.animateTo(1f, tween(200, easing = Motion.Ease)) }
            launch { fade.animateTo(1f, tween(120)) }
            pop.animateTo(1f, Motion.springOf(0.36f, 0.14f))
        }
        LaunchedEffect(leaving) {
            if (!leaving) return@LaunchedEffect
            coroutineScope {
                launch { shade.animateTo(0f, tween(200)) }
                launch { fade.animateTo(0f, tween(150, easing = CubicBezierEasing(0.32f, 0.72f, 0f, 1f))) }
                pop.animateTo(0.6f, tween(240, easing = CubicBezierEasing(0.32f, 0.72f, 0f, 1f)))
            }
            gone(at)
        }
        Box(Modifier.fillMaxSize()) {
            Shade(Color.Transparent) { shade.value }
            with(density) {
                val w = (if (spec.top != null) TOP_W else CARD_W).dp.toPx()
                val x = (if (spec.fromStart) anchor.left else anchor.right - w).coerceIn(8.dp.toPx(), window.width - w - 8.dp.toPx())
                val floor = window.height - 12.dp.toPx() - navBar()
                val below = anchor.bottom + 6.dp.toPx()
                val ceiling = androidx.compose.foundation.layout.WindowInsets.statusBars.getTop(density) + 8.dp.toPx()
                val roomBelow = floor - below
                val roomAbove = anchor.top - 6.dp.toPx() - ceiling
                // Which side it hangs on is settled once, from its whole height (measured with the screen to itself on its first,
                // unseen frame): under what it came from, over it, or, with room on neither side, up from the foot across it.
                // (Measured in the room under it, it was cut to that room and so always seemed to fit.)
                var side by remember { mutableStateOf<Int?>(null) }
                if (side == null && tall > 0) side = if (tall <= roomBelow) 0 else if (tall <= roomAbove) 1 else 2
                val up = side == 1 || side == 2
                val most = when (side) { null, 2 -> floor - ceiling; 1 -> roomAbove; else -> roomBelow }
                val y = when (side) { 1 -> anchor.top - 6.dp.toPx() - tall; 2 -> floor - tall; else -> below }
                val originX = ((anchor.center.x - x) / w).coerceIn(0.06f, 0.94f)
                Column(
                    Modifier
                        .offset { IntOffset(x.toInt(), y.toInt()) }
                        .width(w.toDp())
                        .onSizeChanged { tall = it.height }
                        .graphicsLayer {
                            scaleX = pop.value
                            scaleY = pop.value
                            alpha = fade.value
                            compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha
                            transformOrigin = TransformOrigin(originX, if (up) 1f else 0f)
                        }
                        .heightIn(max = most.coerceAtLeast(120f).toDp()),
                    horizontalAlignment = if (spec.fromStart) Alignment.Start else Alignment.End,
                ) {
                    spec.top?.let { it(); Spacer(Modifier.height(8.dp)) }
                    Column(Modifier.width(CARD_W.dp).menuGlass(P.colors, RoundedCornerShape(32.dp))) { CardBody(spec) { close(); menuDrawer(spec.title, whole(spec), spec.note) } }
                }
            }
        }
    }

    @Composable
    private fun navBar(): Float = with(LocalDensity.current) {
        androidx.compose.foundation.layout.WindowInsets.Companion.navigationBars.getBottom(this).toFloat()
    }

    /** With no point to open at: a sheet from the foot of the screen over a dimmed one. */
    @Composable
    private fun Sheet(spec: MenuSpec, at: Int) {
        val c = P.colors
        val rise = remember { Animatable(1f) }
        val shade = remember { Animatable(0f) }
        var tall by remember { mutableStateOf(0) }
        LaunchedEffect(Unit) {
            launch { shade.animateTo(1f, tween(200, easing = Motion.Ease)) }
            rise.animateTo(0f, Motion.springOf(0.34f, 0f))
        }
        LaunchedEffect(leaving) {
            if (!leaving) return@LaunchedEffect
            coroutineScope {
                launch { shade.animateTo(0f, tween(200)) }
                rise.animateTo(1f, tween(280, easing = CubicBezierEasing(0.32f, 0.72f, 0f, 1f)))
            }
            gone(at)
        }
        Box(Modifier.fillMaxSize(), contentAlignment = Alignment.BottomCenter) {
            Shade(Color.Black.copy(alpha = if (c.dark) 0.55f else 0.35f)) { shade.value }
            Column(
                Modifier
                    .fillMaxWidth()
                    .onSizeChanged { tall = it.height }
                    .graphicsLayer { translationY = rise.value * (if (tall > 0) tall.toFloat() else 2000f) }
                    .menuSurface(c, RoundedCornerShape(topStart = 26.dp, topEnd = 26.dp))
                    .navigationBarsPadding()
                    .padding(bottom = 8.dp),
            ) {
                Spacer(Modifier.height(10.dp))
                spec.title?.let { Txt(it, P.type.footnote, color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(start = 20.dp, end = 20.dp, top = 6.dp, bottom = 8.dp)) }
                SheetBody(spec)
            }
        }
    }

    /** A card's insides. [onMore]: a row with more under it opens the whole menu out into a drawer. The note, the quick actions as small tiles, then the rows, label first and symbol at the far end. */
    @Composable
    private fun CardBody(spec: MenuSpec, onMore: () -> Unit) {
        val c = P.colors
        Column(Modifier.verticalScroll(rememberScrollState()).padding(6.dp)) {
            spec.note?.let {
                Txt(it, P.type.footnote.copy(lineHeight = 17.sp), color = c.mutedForeground, modifier = Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 10.dp))
                Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.09f)))
            }
            val strip = spec.items.filter { it.strip }
            val list = spec.items.filter { !it.strip }
            if (strip.isNotEmpty()) {
                Row(Modifier.fillMaxWidth().padding(bottom = 4.dp), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    strip.forEach { item -> StripTile(item, Modifier.weight(1f)) }
                }
            }
            list.forEachIndexed { i, item ->
                val first = i == 0 && strip.isEmpty()
                if (item.divider && !first) Box(Modifier.padding(horizontal = 18.dp, vertical = 6.dp).fillMaxWidth().height(0.75.dp).background(c.foreground.copy(alpha = 0.12f)))
                if (item.children.isNotEmpty()) {
                    CardRow(item, chevron = 0) { onMore() }
                } else CardRow(item) { close(); item.onSelect() }
            }
        }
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
                .clickable(interactionSource = source, indication = null) { close(); item.onSelect() }
                .semantics { role = Role.Button }
                .padding(vertical = 8.dp),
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
        val lit by androidx.compose.animation.core.animateFloatAsState(if (pressed) 1f else 0f, tween(if (pressed) 60 else 180), label = "lit")
        Row(
            Modifier
                .fillMaxWidth()
                .heightIn(min = 44.dp)
                .clip(RoundedCornerShape(22.dp))
                .background(tint)
                .drawBehind { if (lit > 0f) drawRect(c.foreground.copy(alpha = 0.1f * lit)) }
                .clickable(interactionSource = source, indication = null, onClick = onClick)
                .semantics { role = Role.Button }
                .padding(horizontal = 14.dp, vertical = 5.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(14.dp),
        ) {
            val own = rememberAppIcon(item.app)
            if (own != null) androidx.compose.foundation.Image(own, null, Modifier.size(26.dp)) else item.icon?.let { Icon(it, color, size = 21.dp, stroke = 1.9f) }
            val style = P.type.body.copy(fontSize = 17.sp, lineHeight = 22.sp, letterSpacing = (-0.42).sp)
            if (item.detail != null) {
                Column(Modifier.weight(1f)) {
                    Txt(item.label, style, color = color, maxLines = 1)
                    Txt(item.detail, P.type.body.copy(fontSize = 13.sp, lineHeight = 18.sp), color = c.foreground.copy(alpha = 0.7f), maxLines = 1)
                }
            } else Txt(item.label, style, color = color, modifier = Modifier.weight(1f))
            item.hint?.let { Txt(it, P.type.body.copy(fontSize = 14.sp), color = c.foreground.copy(alpha = 0.7f)) }
            if (chevron >= 0) {
                val turn by androidx.compose.animation.core.animateFloatAsState(if (chevron == 1) 180f else 0f, tween(200), label = "chev")
                Icon(app.parley.android.ui.icons.Lucide.chevronDown, color.copy(alpha = 0.7f), size = 18.dp, stroke = 2.2f, modifier = Modifier.graphicsLayer { rotationZ = turn })
            }
        }
    }

    /** A sheet's rows: the symbol first, then the words, as a phone's action sheet has them. */
    @Composable
    private fun SheetBody(spec: MenuSpec) {
        val c = P.colors
        spec.note?.let { Txt(it, P.type.subhead, color = c.mutedForeground, align = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(start = 24.dp, end = 24.dp, top = 4.dp, bottom = 12.dp)) }
        val strip = spec.items.filter { it.strip }
        if (strip.isNotEmpty()) {
            Row(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, bottom = 4.dp), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                strip.forEach { item ->
                    val source = remember { MutableInteractionSource() }
                    val pressed by source.collectIsPressedAsState()
                    Column(
                        Modifier.weight(1f).clip(RoundedCornerShape(16.dp)).background(if (pressed) c.foreground.copy(alpha = 0.1f) else Color.Transparent)
                            .clickable(interactionSource = source, indication = null) { close(); item.onSelect() }.padding(vertical = 12.dp),
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(4.dp),
                    ) {
                        item.icon?.let { Icon(it, if (item.danger) c.danger else c.foreground, size = 17.dp, stroke = 1.8f) }
                        Txt(item.label, P.type.footnote.copy(fontWeight = FontWeight.Medium), color = if (item.danger) c.danger else c.foreground, maxLines = 1)
                    }
                }
            }
        }
        spec.items.filter { !it.strip }.forEachIndexed { i, item ->
            if (item.divider || (i == 0 && strip.isNotEmpty())) Box(Modifier.padding(vertical = 6.dp).fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.1f)))
            val source = remember { MutableInteractionSource() }
            val pressed by source.collectIsPressedAsState()
            Row(
                Modifier.fillMaxWidth().background(if (pressed) c.foreground.copy(alpha = 0.1f) else Color.Transparent)
                    .clickable(interactionSource = source, indication = null) { close(); item.onSelect() }
                    .padding(horizontal = 20.dp, vertical = 14.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(12.dp),
            ) {
                val color = if (item.danger) c.danger else c.foreground
                item.icon?.let { Icon(it, color.copy(alpha = 0.8f), size = 19.dp, stroke = 1.8f) }
                Txt(item.label, P.type.bodyMedium.copy(fontWeight = FontWeight.Normal), color = color, modifier = Modifier.weight(1f), maxLines = 2)
                item.hint?.let { Txt(it, P.type.footnote, color = c.mutedForeground) }
            }
        }
    }
}

/** The box of whatever this is put on, in the window, kept in `into` (where a menu opened from it hangs). */
fun Modifier.boundsInto(into: (Rect) -> Unit): Modifier = this.onGloballyPositioned { into(it.boundsInWindow()) }
