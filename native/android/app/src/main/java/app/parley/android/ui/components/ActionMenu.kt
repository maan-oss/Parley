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
 * a group starts here. `children`: a row that opens in place to show these (More: export, clear, report, delete).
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
    val onSelect: () -> Unit,
)

/**
 * A menu as the website's ActionMenu shows it on a phone, as an iPhone does: from a button (`anchor`, the button's box in the
 * window) a pull-down card under it; from a held thing (`preview`) the thing lifted over the frosted screen with the card
 * beneath it; with neither, a sheet from the foot of the screen.
 */
class MenuSpec(
    val items: List<MenuItem>,
    val title: String? = null,
    val anchor: Rect? = null,
    val preview: (@Composable () -> Unit)? = null,
    val onPreview: (() -> Unit)? = null,
    val note: String? = null,
    val lift: Lift? = null,
)

/**
 * A held message (thread.tsx FocusLayer): drawn again (`copy`) where it sits, lifted a little (1.03) and moved up only as far
 * as the card under it needs, with the reactions row (`reactions`) over it, both lined up with its outer edge (the right for
 * one's own). `rect`: the message in the window; `below`: the room its reaction chip takes under its foot. `key`: the message,
 * hidden in the chat while its copy is up.
 */
class Lift(
    val key: String,
    val rect: Rect,
    /** Where the message itself is now: the copy follows it (the keyboard going, a reply bar coming) and settles onto it. */
    val live: (() -> Rect?)? = null,
    val atRight: Boolean,
    val below: Float,
    val reactions: (@Composable () -> Unit)?,
    val copy: @Composable () -> Unit,
    /** Where the chat's own view ends (the composer's top, in the window): settling back, the copy goes under it there, as the
     * message itself does, rather than over the composer and then cut off at the last moment. */
    val floor: (() -> Float)? = null,
)

object Menus {
    /** The menu showing, or the one going away (`leaving`), drawn by Host over everything. */
    var spec by mutableStateOf<MenuSpec?>(null)
        private set
    var leaving by mutableStateOf(false)
        private set
    private var seq = 0
    var shownSeq by mutableStateOf(0)
        private set

    fun show(spec: MenuSpec) {
        // With nothing to open from (no button, nothing held), it's one of the app's drawers, drawn as every other is.
        if (spec.anchor == null && spec.preview == null && spec.lift == null) {
            menuDrawer(spec.title, spec.items, spec.note)
            return
        }
        this.spec = spec
        leaving = false
        held = false
        vanishing = false
        shownSeq = ++seq
    }

    fun close() {
        if (spec != null) leaving = true
    }

    /**
     * The held message was deleted: its lifted copy fades and shrinks away where it stands instead of settling back onto a
     * place that is no longer there (or that now says it was deleted), so no ghost of it flies back over the chat.
     */
    var vanishing by mutableStateOf(false)
        private set

    fun vanish() {
        if (spec?.lift == null) return
        vanishing = true
        leaving = true
    }

    /**
     * thread.tsx `held`: a drawer chosen from a held message (More reactions) comes up under the same lifted message. The
     * reactions and the card go, the message glides to sit just above the drawer, and it settles back as the drawer closes.
     */
    var held by mutableStateOf(false)
        private set

    fun hold() {
        if (spec?.lift != null && !leaving) held = true
    }

    // thread.tsx messageItems: from a held message, what opens a drawer about it keeps it lifted over that drawer (hold); what
    // opens a page or a drawer about something else lets it go at once (toSheet, dropLift), so it never sinks back over the
    // drawer coming up; the rest settle it back as the menu goes.
    private val HOLDS = setOf("react", "delete", "remind", "pin")
    private val DROPS = setOf("forward", "minfo", "searchWeb")

    internal fun leave(key: String) {
        when {
            spec?.lift != null && key in HOLDS -> hold()
            spec?.lift != null && key in DROPS -> clear()
            else -> close()
        }
    }

    /** Takes the menu away at once (a fresh start). */
    fun clear() {
        spec = null
        leaving = false
        held = false
        vanishing = false
    }

    internal fun gone(at: Int) {
        if (at == shownSeq && leaving) {
            spec = null
            leaving = false
            held = false
            vanishing = false
        }
    }

    /** One is up: the app behind it is what its glass looks through to (AppRoot). */
    val up: Boolean get() = spec != null

    /** The screen under a held thing's card is frosted (held-veil): the root blurs while this is true. */
    val frosted: Boolean get() = (spec?.preview != null || spec?.lift != null) && !leaving

    /** The message lifted over the chat now (or settling back): the chat hides its own while the copy is up. */
    val liftedKey: String? get() = spec?.lift?.key

    private const val CARD_W = 254

    @Composable
    fun Host() {
        val spec = spec ?: return
        val at = shownSeq
        // Over a drawer it was held for, Back is the drawer's.
        BackHandler(enabled = !held) { close() }
        when {
            spec.lift != null -> Lifted(spec, at)
            spec.preview != null -> Context(spec, at)
            spec.anchor != null -> Pull(spec, at)
            else -> Sheet(spec, at)
        }
    }

    /** The shade: only a press that starts on it closes the menu (the finger that held something lifts over it). */
    @Composable
    private fun Shade(color: Color, alpha: () -> Float) {
        Box(
            Modifier
                .fillMaxSize()
                .graphicsLayer { this.alpha = alpha() }
                .background(color)
                // Held over a drawer, taps go through to the drawer under it.
                .then(if (held) Modifier else Modifier.pointerInput(Unit) { detectTapGestures { close() } }),
        )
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
                val w = CARD_W.dp.toPx()
                val x = (anchor.right - w).coerceIn(8.dp.toPx(), window.width - w - 8.dp.toPx())
                val floor = window.height - 12.dp.toPx() - navBar()
                val below = anchor.bottom + 6.dp.toPx()
                val up = tall > 0 && below + tall > floor
                val y = if (up) (anchor.top - 6.dp.toPx() - tall).coerceAtLeast(12.dp.toPx()) else below
                val originX = ((anchor.center.x - x) / w).coerceIn(0.06f, 0.94f)
                Column(
                    Modifier
                        .offset { IntOffset(x.toInt(), y.toInt()) }
                        .width(CARD_W.dp)
                        .onSizeChanged { tall = it.height }
                        .graphicsLayer {
                            scaleX = pop.value
                            scaleY = pop.value
                            alpha = fade.value
                            compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha
                            transformOrigin = TransformOrigin(originX, if (up) 1f else 0f)
                        }
                        .menuGlass(P.colors, RoundedCornerShape(20.dp))
                        .heightIn(max = with(density) { (floor - y).coerceAtLeast(120f).toDp() }),
                ) { CardBody(spec) }
            }
        }
    }

    @Composable
    private fun navBar(): Float = with(LocalDensity.current) {
        androidx.compose.foundation.layout.WindowInsets.Companion.navigationBars.getBottom(this).toFloat()
    }

    /** A held thing lifted over the frosted screen, its card hanging from its leading edge, the two as one column. */
    @Composable
    private fun Context(spec: MenuSpec, at: Int) {
        val c = P.colors
        val rise = remember { Animatable(0f) }
        val fade = remember { Animatable(0f) }
        val shade = remember { Animatable(0f) }
        LaunchedEffect(Unit) {
            launch { shade.animateTo(1f, tween(200, easing = Motion.Ease)) }
            launch { fade.animateTo(1f, tween(150)) }
            rise.animateTo(1f, Motion.springOf(0.34f, 0.14f))
        }
        LaunchedEffect(leaving) {
            if (!leaving) return@LaunchedEffect
            coroutineScope {
                launch { shade.animateTo(0f, tween(200)) }
                launch { fade.animateTo(0f, tween(240, easing = CubicBezierEasing(0.4f, 0f, 0.2f, 1f))) }
                rise.animateTo(0.25f, tween(240, easing = CubicBezierEasing(0.4f, 0f, 0.2f, 1f)))
            }
            gone(at)
        }
        Box(Modifier.fillMaxSize()) {
            // held-veil: the screen frosted and light (the root blurs under it on Android 12 and later; before that the wash is
            // a little stronger, as there is no blur).
            Shade(if (c.dark) Color.Black.copy(alpha = 0.4f) else c.background.copy(alpha = if (Build.VERSION.SDK_INT >= 31) 0.46f else 0.82f)) { shade.value }
            Column(
                Modifier
                    .fillMaxSize()
                    .statusBarsPadding()
                    .navigationBarsPadding()
                    .padding(horizontal = 16.dp, vertical = 16.dp),
                verticalArrangement = Arrangement.Center,
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                Column(
                    Modifier
                        .wrapContentSize()
                        .graphicsLayer {
                            val leaving = this@Menus.leaving
                            val t = rise.value
                            val s = if (leaving) 0.94f + 0.06f * ((t - 0.25f) / 0.75f).coerceIn(0f, 1f) else 0.92f + 0.08f * t
                            scaleX = s
                            scaleY = s
                            translationY = if (leaving) 0f else (1f - t) * 22.dp.toPx()
                            alpha = fade.value
                            compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha
                        },
                    horizontalAlignment = Alignment.Start,
                ) {
                    Box(
                        Modifier
                            .weight(1f, fill = false)
                            .padding(bottom = 10.dp)
                            .clickable(interactionSource = null, indication = null) {
                                close()
                                spec.onPreview?.invoke()
                            },
                    ) { spec.preview!!.invoke() }
                    Column(Modifier.width(CARD_W.dp).menuGlass(c, RoundedCornerShape(20.dp))) { CardBody(spec) }
                }
            }
        }
    }

    /** thread.tsx FocusLayer and focusLayout, on a phone: the message lifted in place, the reactions over it, the card under it. */
    @Composable
    private fun Lifted(spec: MenuSpec, at: Int) {
        val c = P.colors
        val lift = spec.lift!!
        val density = LocalDensity.current
        val window = LocalWindowInfo.current.containerSize
        var cardH by remember { mutableStateOf(0) }
        val shade = remember { Animatable(0f) }
        val up = remember { Animatable(0f) }
        val pop = remember { Animatable(0.55f) }
        val fade = remember { Animatable(0f) }
        val ease = CubicBezierEasing(0.32f, 0.72f, 0f, 1f)
        val still = app.parley.android.ui.theme.LocalReduceMotion.current
        LaunchedEffect(Unit) {
            // Reduce motion: the menu is simply there, and simply gone.
            if (still) { shade.snapTo(1f); fade.snapTo(1f); pop.snapTo(1f); up.snapTo(1f); return@LaunchedEffect }
            launch { shade.animateTo(1f, tween(220, easing = Motion.Ease)) }
            launch { fade.animateTo(1f, tween(120)) }
            launch { pop.animateTo(1f, Motion.springOf(0.36f, 0.14f)) }
            up.animateTo(1f, Motion.springOf(0.34f, 0.18f))
        }
        val away = remember { Animatable(0f) }
        LaunchedEffect(leaving) {
            if (!leaving) return@LaunchedEffect
            if (still) { gone(at); return@LaunchedEffect }
            if (vanishing) {
                // Deleted: it goes where it stands.
                coroutineScope {
                    launch { shade.animateTo(0f, tween(240, easing = ease)) }
                    launch { fade.animateTo(0f, tween(140, easing = ease)) }
                    away.animateTo(1f, tween(220, easing = ease))
                }
                gone(at)
                return@LaunchedEffect
            }
            coroutineScope {
                launch { shade.animateTo(0f, tween(260, easing = CubicBezierEasing(0.4f, 0f, 0.2f, 1f))) }
                launch { fade.animateTo(0f, tween(150, easing = ease)) }
                launch { pop.animateTo(0.6f, tween(240, easing = ease)) }
                up.animateTo(0f, Motion.springOf(0.3f, 0f))
            }
            gone(at)
        }
        // Held for a drawer: the reactions and the card go and the frost's tint with them (the drawer dims the screen), and
        // once that drawer has come and gone again, the message settles back down.
        val toSheet = remember { Animatable(0f) }
        LaunchedEffect(held) {
            if (!held) return@LaunchedEffect
            coroutineScope {
                launch { fade.animateTo(0f, tween(140, easing = ease)) }
                launch { pop.animateTo(0.6f, tween(200, easing = ease)) }
                launch { shade.animateTo(0f, tween(220, easing = ease)) }
                launch { toSheet.animateTo(1f, Motion.springOf(0.42f, 0f)) }
                // No drawer came after all (Unpin, say): it settles back at once rather than waiting for one.
                val came = kotlinx.coroutines.withTimeoutOrNull(700) { androidx.compose.runtime.snapshotFlow { Sheets.open }.first { it } }
                if (came != null) androidx.compose.runtime.snapshotFlow { Sheets.open }.first { !it }
                close()
            }
        }
        val status = androidx.compose.foundation.layout.WindowInsets.statusBars.getTop(density).toFloat()
        val nav = navBar()
        Box(Modifier.fillMaxSize()) {
            Shade(if (c.dark) Color.Black.copy(alpha = 0.4f) else c.background.copy(alpha = if (Build.VERSION.SDK_INT >= 31) 0.46f else 0.82f)) { shade.value }
            with(density) {
                val r = lift.live?.invoke()?.takeIf { it.height > 0f } ?: lift.rect
                val vh = window.height - nav
                // The card's height with the gap over it and the margin under it; a guess until it has been measured.
                val menuH = if (cardH > 0) cardH + 20.dp.toPx() else (12 + 8 + 70 + 44 * 5).dp.toPx()
                val top = status + 72.dp.toPx()
                val ceiling = top + 52.dp.toPx() + 8.dp.toPx()
                val limit = vh - menuH - 12.dp.toPx() - lift.below
                var shift = 0f
                if (r.bottom > limit) shift = limit - r.bottom
                if (r.top + shift < ceiling) shift = ceiling - r.top
                val room = maxOf(64.dp.toPx(), vh - menuH - 12.dp.toPx() - lift.below - (r.top + shift))
                val tall = r.height > room
                // How much of the message shows (all of it, unless it is taller than the room it has).
                var shownH = if (tall) room else r.height
                // Over a drawer it was held for: sitting right on the drawer's top, its foot (and its reactions) 10 over it,
                // never above the header. A message too tall for that room shows its start, cut off where the drawer begins,
                // so nothing of it ever lies over the drawer.
                val sheetTop = Sheets.restTop
                if (toSheet.value > 0f && !sheetTop.isNaN()) {
                    val gap = 12.dp.toPx()
                    val ceilingY = top + 8.dp.toPx()
                    val heldTop = maxOf(sheetTop - gap - lift.below - r.height, ceilingY)
                    val heldH = minOf(r.height, sheetTop - gap - lift.below - heldTop).coerceAtLeast(24.dp.toPx())
                    val k = toSheet.value.coerceIn(0f, 1f)
                    shift += (heldTop - r.top - shift) * k
                    shownH += (heldH - shownH) * k
                }
                // A message taller than its room is shown whole, made smaller to fit (scaled from its top), never cut off: it
                // shrinks as it lifts and grows back as it settles, so the whole of it is always seen.
                val fit = (shownH / r.height).coerceIn(0.3f, 1f)
                val barW = 304.dp.toPx()
                val barH = 52.dp.toPx()
                val left = (if (lift.atRight) r.right - barW else r.left).coerceIn(12.dp.toPx(), maxOf(12.dp.toPx(), window.width - barW - 12.dp.toPx()))
                var barTop = r.top + shift - barH - 8.dp.toPx()
                if (barTop < top - 12.dp.toPx()) barTop = top - 12.dp.toPx()
                val cardW = CARD_W.dp.toPx()
                val cardX = (if (lift.atRight) r.right - cardW else r.left).coerceIn(8.dp.toPx(), window.width - cardW - 8.dp.toPx())
                val cardY = r.top + shift + minOf(r.height, room) + lift.below + 10.dp.toPx()
                // The copy: lifted on a spring with a little give, set back down exactly on its place as it closes.
                val floorY = lift.floor?.invoke()
                Box(
                    Modifier
                        .offset { IntOffset(r.left.toInt(), (r.top + shift * up.value).toInt()) }
                        .width(r.width.toDp())
                        // Settling back: what of it is below the composer's top is hidden, so it slides in under the composer.
                        .then(if (leaving && floorY != null && !floorY.isNaN()) Modifier.drawWithContent {
                            val y = floorY - (r.top + shift * up.value)
                            clipRect(left = -size.width, top = -size.height * 2, right = size.width * 2, bottom = y) { this@drawWithContent.drawContent() }
                        } else Modifier)
                        .graphicsLayer {
                            val k = up.value.coerceIn(0f, 1f)
                            val sc = (1f + 0.03f * up.value) * (1f + (fit - 1f) * k) * (1f - 0.12f * away.value)
                            scaleX = sc
                            scaleY = sc
                            alpha = 1f - away.value
                            transformOrigin = TransformOrigin(if (lift.atRight) 1f else 0f, if (fit < 1f) 0f else 0.5f)
                        },
                ) { lift.copy() }
                // The reactions row rides up with the message from over where it starts, and sinks back into it.
                lift.reactions?.takeIf { !held || fade.value > 0.02f }?.let { bar ->
                    Box(
                        Modifier
                            .offset { IntOffset(left.toInt(), (barTop - shift * (1f - up.value)).toInt()) }
                            .graphicsLayer {
                                alpha = fade.value
                                compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha
                                val sc = 0.7f + 0.3f * up.value.coerceIn(0f, 1.1f)
                                scaleX = sc
                                scaleY = sc
                                transformOrigin = TransformOrigin(if (lift.atRight) 0.9f else 0.1f, 1f)
                            },
                    ) { bar() }
                }
                if (!held || fade.value > 0.02f) Column(
                    Modifier
                        .offset { IntOffset(cardX.toInt(), cardY.toInt()) }
                        .width(CARD_W.dp)
                        .onSizeChanged { cardH = it.height }
                        .graphicsLayer {
                            scaleX = pop.value
                            scaleY = pop.value
                            alpha = fade.value
                            compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha
                            transformOrigin = TransformOrigin(if (lift.atRight) 1f else 0f, 0f)
                        }
                        .menuGlass(c, RoundedCornerShape(20.dp))
                        .heightIn(max = (vh - cardY - 12.dp.toPx()).coerceAtLeast(120f).toDp()),
                ) { CardBody(spec) }
            }
        }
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

    /** A card's insides: the note, the quick actions as small tiles, then the rows, label first and symbol at the far end. */
    @Composable
    private fun CardBody(spec: MenuSpec) {
        val c = P.colors
        var expanded by remember { mutableStateOf<String?>(null) }
        Column(Modifier.verticalScroll(rememberScrollState())) {
            spec.note?.let {
                Txt(it, P.type.footnote.copy(lineHeight = 17.sp), color = c.mutedForeground, modifier = Modifier.fillMaxWidth().padding(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 10.dp))
                Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.09f)))
            }
            val strip = spec.items.filter { it.strip }
            val list = spec.items.filter { !it.strip }
            if (strip.isNotEmpty()) {
                Row(Modifier.fillMaxWidth().padding(5.dp), horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                    strip.forEach { item -> StripTile(item, Modifier.weight(1f)) }
                }
            }
            list.forEachIndexed { i, item ->
                val first = i == 0 && strip.isEmpty()
                if (item.divider) Box(Modifier.fillMaxWidth().height(0.5.dp).background(c.foreground.copy(alpha = 0.14f)))
                else if (!first && !(i == 0 && strip.isNotEmpty())) Box(Modifier.padding(start = 16.dp).fillMaxWidth().height(0.5.dp).background(c.foreground.copy(alpha = 0.14f)))
                if (item.children.isNotEmpty()) {
                    val open = expanded == item.key
                    CardRow(item, chevron = if (open) 1 else 0, tint = if (open) c.foreground.copy(alpha = 0.05f) else Color.Transparent) { expanded = if (open) null else item.key }
                    androidx.compose.animation.AnimatedVisibility(open, enter = androidx.compose.animation.expandVertically(Motion.springOf(0.28f)) + androidx.compose.animation.fadeIn(), exit = androidx.compose.animation.shrinkVertically(Motion.springOf(0.28f)) + androidx.compose.animation.fadeOut()) {
                        Column(Modifier.background(c.foreground.copy(alpha = 0.05f))) {
                            item.children.forEachIndexed { j, child ->
                                Box(Modifier.padding(start = if (j == 0) 0.dp else 16.dp).fillMaxWidth().height(0.5.dp).background(c.foreground.copy(alpha = 0.14f)))
                                CardRow(child) { leave(child.key); child.onSelect() }
                            }
                        }
                    }
                } else CardRow(item) { leave(item.key); item.onSelect() }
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
                .clickable(interactionSource = source, indication = null) { leave(item.key); item.onSelect() }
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

    private fun Modifier.clip15() = this.clip(RoundedCornerShape(15.dp))

    /** `chevron`: -1 none, 0 shut, 1 open (a row that opens in place). */
    @Composable
    private fun CardRow(item: MenuItem, chevron: Int = -1, tint: Color = Color.Transparent, onClick: () -> Unit) {
        val c = P.colors
        val source = remember { MutableInteractionSource() }
        val pressed by source.collectIsPressedAsState()
        val color = if (item.danger) c.danger else c.foreground
        Row(
            Modifier
                .fillMaxWidth()
                .heightIn(min = 44.dp)
                .background(if (pressed) c.foreground.copy(alpha = 0.1f) else tint)
                .clickable(interactionSource = source, indication = null, onClick = onClick)
                .semantics { role = Role.Button }
                .padding(horizontal = 16.dp, vertical = 8.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(16.dp),
        ) {
            val style = P.type.body.copy(fontSize = 16.5.sp, lineHeight = 20.6.sp, letterSpacing = (-0.198).sp)
            if (item.detail != null) {
                Column(Modifier.weight(1f)) {
                    Txt(item.label, style, color = color, maxLines = 1)
                    Txt(item.detail, P.type.body.copy(fontSize = 13.5.sp, lineHeight = 16.sp), color = c.mutedForeground, maxLines = 1)
                }
            } else Txt(item.label, style, color = color, modifier = Modifier.weight(1f))
            item.hint?.let { Txt(it, P.type.body.copy(fontSize = 15.sp), color = c.mutedForeground) }
            if (chevron >= 0) {
                val turn by androidx.compose.animation.core.animateFloatAsState(if (chevron == 1) 180f else 0f, tween(200), label = "chev")
                Icon(app.parley.android.ui.icons.Lucide.chevronDown, color.copy(alpha = 0.7f), size = 19.dp, stroke = 2f, modifier = Modifier.graphicsLayer { rotationZ = turn })
            } else item.icon?.let { Icon(it, color, size = 20.dp, stroke = 1.8f) }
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
                            .clickable(interactionSource = source, indication = null) { leave(item.key); item.onSelect() }.padding(vertical = 12.dp),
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
                    .clickable(interactionSource = source, indication = null) { leave(item.key); item.onSelect() }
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
