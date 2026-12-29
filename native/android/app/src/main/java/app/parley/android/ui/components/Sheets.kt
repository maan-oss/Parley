package app.parley.android.ui.components

import androidx.compose.ui.layout.layout
import androidx.compose.ui.zIndex
import androidx.compose.foundation.layout.imePadding
import androidx.compose.animation.togetherWith

import androidx.activity.compose.BackHandler
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.CubicBezierEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.gestures.detectVerticalDragGestures
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.imeAnimationTarget
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.animation.animateContentSize
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.foundation.clickable
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInWindow
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.foundation.layout.offset
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.input.pointer.util.VelocityTracker
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalWindowInfo
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import app.parley.android.data.t
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.launch

/**
 * The website's Sheet (ui.tsx) on a phone: a drawer from the foot of the screen over a dimmed one, iOS 26's shape: a card set in
 * from the screen's edges with round corners all the way round, that grows to the edges once it is as tall as it can be. A
 * titled one shows its name big and plain at the start of its content beside a round close, and once that name has gone up
 * under the top, a small pill with the name comes in in the middle; it follows a finger down and goes past 100 (or a flick).
 * One drawer at a time: a sheet opened from inside another takes its place.
 */
/** `held`: closes only from its own button (not Back, a drag or a tap outside), as the recovery code's sheet does. */
/** `footer`: a bar that stays at the sheet's foot over what scrolls (globals.css sheet-bar), its main button in it. */
class SheetSpec(title: String?, val description: String? = null, val held: Boolean = false, val footer: (@Composable (close: () -> Unit) -> Unit)? = null, val content: @Composable ColumnScope.(close: () -> Unit) -> Unit) {
    /** Its name, which can change while it's open (New plan becomes Your plan is ready); the name crossfades. */
    var title by mutableStateOf(title)
    /**
     * A search in it lifted to the top (search-fold.tsx): the drawer's name and its close fold away above it, on the keys'
     * curve, and come back when it is put down.
     */
    var folded by mutableStateOf(false)
    /** Set out as an iPhone's form: the close at the start, the name small in the middle, [done] at the end, all staying as it scrolls. */
    var centred = false
    /** The tick at the end of a [centred] bar: what it does, or null while it can't be pressed. */
    var done by mutableStateOf<(() -> Unit)?>(null)
    /** A few quiet words beside the close (how many are picked), or "". */
    var note by mutableStateOf("")
    /** What's in it is changing size on a spring of its own: the drawer goes exactly with it, with none on top. */
    var selfSized by mutableStateOf(false)
    /** How much height folding the name away gives back (px), so a drawer of a set height can take it and keep its top still. */
    var foldGives by mutableStateOf(0)
}

/** The drawer a piece of content is drawn in, so it can fold the drawer's name away for a lifted search. */
val LocalSheet = androidx.compose.runtime.compositionLocalOf<SheetSpec?> { null }

/** How far a drawer that floats is set in from the screen's sides and foot. */
internal val DRAWER_IN = 8.dp

/** A drawer's outline: `floated` 1, a card clear of the edges and round all the way; 0, met with them, round only at its top. */
internal class DrawerShape(private val floated: Float) : androidx.compose.ui.graphics.Shape {
    override fun createOutline(size: androidx.compose.ui.geometry.Size, layoutDirection: androidx.compose.ui.unit.LayoutDirection, density: androidx.compose.ui.unit.Density): androidx.compose.ui.graphics.Outline {
        val d = density.density
        val by = DRAWER_IN.value * d * floated
        val top = androidx.compose.ui.geometry.CornerRadius(34f * d)
        val foot = androidx.compose.ui.geometry.CornerRadius(34f * d * floated)
        if (size.width <= 2 * by || size.height <= by + 1f) return androidx.compose.ui.graphics.Outline.Rectangle(androidx.compose.ui.geometry.Rect(0f, 0f, size.width, size.height))
        return androidx.compose.ui.graphics.Outline.Generic(continuousPath(androidx.compose.ui.geometry.RoundRect(by, 0f, size.width - by, size.height - by, top, top, foot, foot)))
    }
}

/** A drawer's own ground. */
internal fun sheetGround(c: app.parley.android.ui.theme.Palette) = if (c.pure) Color(0xFF161616) else if (c.dark) Color(0xFF191714) else Color(0xFFF0EDE7)

object Sheets {
    /** `parked`: stepped down out of view under a drawer opened over it (push), kept alive, and back up when that one goes. */
    /**
     * `morphFrom`: the height (px) of the drawer it takes the place of, so it opens by reshaping that one rather than rising as
     * a second drawer over it. `morphOut`: it is being taken over that way: no shade or ground of its own, its content fading
     * on top of the one replacing it. `tall`: its height as last laid out.
     */
    private class Entry(val spec: SheetSpec, val id: Int) {
        var leaving by mutableStateOf(false); var parked by mutableStateOf(false)
        var morphFrom by mutableStateOf(-1); var morphOut by mutableStateOf(false); var tall = 0
        /** Up over a page drawer (New chat and its pages), which it took the shape of: that drawer is hidden under it. */
        var coverRoute by mutableStateOf(false)
    }
    private val stack = mutableStateListOf<Entry>()
    private var seq = 0

    /** The page drawer's height (px) while one is the top screen (New chat, New group…), else 0. Set by the navigator. */
    var routeH by mutableStateOf(0)
    /** A drawer here has taken the page drawer's place: the navigator hides that one (and its dim) until it goes. */
    val coversRoute: Boolean get() = stack.any { it.coverRoute }

    fun show(spec: SheetSpec) {
        val next = Entry(spec, ++seq)
        // One drawer at a time: a drawer opened while one is up reshapes that one into itself (its height and content
        // morphing), never a second drawer stacked over the first.
        val up = stack.lastOrNull { !it.leaving && !it.parked }
        if (up != null && up.tall > 0) { next.morphFrom = up.tall; up.morphOut = true; next.coverRoute = up.coverRoute }
        // Opened from a page drawer (Scan QR code from New chat): it takes that drawer's shape too.
        else if (up == null && routeH > 0) { next.morphFrom = routeH; next.coverRoute = true }
        stack.lastOrNull()?.leaving = true
        stack.forEach { if (it.parked) it.leaving = true }
        stack.add(next)
    }

    /**
     * Opens a drawer over the current one (a picker opened from a form): the form steps down out of view, kept as it is, and
     * comes back up when the one over it closes, picked or not. With none open, it is `show`.
     */
    fun push(spec: SheetSpec) {
        val under = stack.lastOrNull { !it.leaving }
        if (under == null) return show(spec)
        val next = Entry(spec, ++seq)
        // The form reshapes into the picker (and back when it closes), kept alive under it the while.
        if (under.tall > 0) { next.morphFrom = under.tall; under.morphOut = true }
        next.coverRoute = under.coverRoute
        under.parked = true
        stack.add(next)
    }

    fun push(title: String?, content: @Composable ColumnScope.(close: () -> Unit) -> Unit) = push(SheetSpec(title, null, content = content))

    fun show(title: String?, description: String? = null, content: @Composable ColumnScope.(close: () -> Unit) -> Unit) = show(SheetSpec(title, description, content = content))

    fun show(title: String?, footer: @Composable (close: () -> Unit) -> Unit, content: @Composable ColumnScope.(close: () -> Unit) -> Unit) = show(SheetSpec(title, null, footer = footer, content = content))

    /** Closes the top drawer. */
    fun close() {
        stack.lastOrNull { !it.leaving }?.leaving = true
    }

    val open: Boolean get() = stack.any { !it.leaving }

    /** Where the top drawer's top edge rests, in px from the window's top (NaN with none up): a held message sits just above it. */
    var restTop by mutableStateOf(Float.NaN)
        internal set

    /** Drops every drawer at once, with no way out drawn (a fresh start: signing out, a new window). */
    fun clear() = stack.clear()

    /** Whether any is up, or on its way down. */
    val showing: Boolean get() = stack.isNotEmpty()

    @Composable
    fun Host() {
        val top = stack.lastOrNull() ?: return
        BackHandler(enabled = !top.leaving) { if (!top.spec.held) close() }
        stack.toList().forEach { entry -> androidx.compose.runtime.key(entry.id) { Panel(entry) } }
    }

    @Composable
    private fun Panel(entry: Entry) {
        val c = P.colors
        val density = LocalDensity.current
        val window = LocalWindowInfo.current.containerSize
        // Taking another drawer's place, it is up and shaded from its first frame (no frame without a shade between them).
        val morphing = remember { entry.morphFrom >= 0 }
        val rise = remember { Animatable(if (morphing) 0f else 1f) }
        val shade = remember { Animatable(if (morphing) 1f else 0f) }
        val pull = remember { Animatable(0f) }
        // The morph: `grow` runs 0 to 1 as the drawer's height goes from `fromH` to its own; `seen` is its content's opacity.
        val grow = remember { Animatable(if (morphing) 0f else 1f) }
        val seen = remember { Animatable(if (morphing) 0f else 1f) }
        var fromH by remember { mutableStateOf(entry.morphFrom) }
        suspend fun morphIn() {
            fromH = entry.morphFrom
            entry.morphFrom = -1
            seen.snapTo(0f); grow.snapTo(0f)
            shade.snapTo(1f); rise.snapTo(0f)
            coroutineScope {
                launch { seen.animateTo(1f, tween(200, easing = Motion.Ease)) }
                grow.animateTo(1f, Motion.springOf(0.34f, 0f))
            }
            fromH = -1
        }
        var tall by remember { mutableStateOf(0) }
        var footH by remember { mutableStateOf(0) }
        val scope = rememberCoroutineScope()
        LaunchedEffect(Unit) {
            // Taking another drawer's place: it is that drawer, reshaped.
            if (entry.morphFrom >= 0) { morphIn(); return@LaunchedEffect }
            // What's in the sheet is composed and laid out (below the screen) before the clock starts, so its first frame
            // costs the rise nothing.
            androidx.compose.runtime.withFrameNanos { }
            // Closed again before it was ever seen: rising now would take over from its going, and leave it up for good.
            if (entry.leaving) return@LaunchedEffect
            launch { shade.animateTo(1f, tween(220, easing = Motion.Ease)) }
            rise.animateTo(0f, Motion.springOf(0.36f, 0f))
        }
        LaunchedEffect(entry.leaving) {
            if (!entry.leaving) return@LaunchedEffect
            // A card opened over it (a date, a time) goes as it starts to go.
            Popovers.close()
            val i = stack.indexOf(entry)
            // Closing over a drawer it was opened from: it reshapes back into that one (not pulled far down by a finger, which
            // takes it away the ordinary way).
            val under = stack.getOrNull(i - 1)?.takeIf { it.parked && !it.leaving }
            if (under != null && !entry.morphOut && entry.tall > 0 && pull.value < 40f) {
                under.morphFrom = entry.tall
                entry.morphOut = true
                under.parked = false
            }
            // The last drawer over a page drawer it took the shape of: it reshapes back into that one, which then shows again.
            val toRoute = !entry.morphOut && entry.coverRoute && routeH > 0 && pull.value < 40f && stack.none { it !== entry && !it.leaving }
            if (entry.morphOut) {
                shade.snapTo(0f)
                seen.animateTo(0f, tween(150, easing = Motion.Ease))
            } else if (toRoute) {
                fromH = routeH
                coroutineScope {
                    launch { seen.animateTo(0f, tween(140, easing = Motion.Ease)) }
                    grow.animateTo(0f, tween(300, easing = CubicBezierEasing(0.32f, 0.72f, 0f, 1f)))
                }
            } else coroutineScope {
                launch { shade.animateTo(0f, tween(220)) }
                rise.animateTo(1f, tween(280, easing = CubicBezierEasing(0.32f, 0.72f, 0f, 1f)))
            }
            stack.remove(entry)
            // The drawer under it, if it stepped down for this one, comes back up.
            if (i > 0) stack.getOrNull(i - 1)?.takeIf { it.parked && !it.leaving }?.parked = false
        }
        val wasParked = remember { booleanArrayOf(false) }
        LaunchedEffect(entry.parked) {
            if (entry.leaving || (!entry.parked && !wasParked[0])) return@LaunchedEffect
            wasParked[0] = entry.parked
            // Reshaped into the drawer opened from it: its content fades on top of that one, then it waits out of sight.
            if (entry.parked && entry.morphOut) {
                shade.snapTo(0f)
                seen.animateTo(0f, tween(150, easing = Motion.Ease))
                rise.snapTo(1f)
                entry.morphOut = false
                seen.snapTo(1f)
                return@LaunchedEffect
            }
            // Back from it the same way.
            if (!entry.parked && entry.morphFrom >= 0) { morphIn(); return@LaunchedEffect }
            coroutineScope {
                if (entry.parked) {
                    launch { shade.animateTo(0f, tween(200)) }
                    rise.animateTo(1f, tween(260, easing = CubicBezierEasing(0.32f, 0.72f, 0f, 1f)))
                } else {
                    launch { shade.animateTo(1f, tween(220, easing = Motion.Ease)) }
                    rise.animateTo(0f, Motion.springOf(0.36f, 0f))
                }
            }
        }
        val over = entry.spec.title != null
        val statusTop = with(density) { WindowInsets.statusBars.getTop(this).toDp() }
        // With the keys up the drawer stands on them, its top never higher than the drawer's own limit: the room it has is the
        // screen less the keys, frame by frame as they move, so a field in it is never covered and the drawer never jumps to a
        // height the keys haven't reached yet. While they move, what's in it doesn't spring to its new height: it follows them.
        val imeNow = WindowInsets.ime
        val navNow = WindowInsets.navigationBars
        val keysAt = WindowInsets.imeAnimationTarget.getBottom(density)
        // Only their starting and stopping recompose the drawer, not each frame between (the insets themselves are followed in layout).
        val keysMoving by remember(imeNow, density, keysAt) { derivedStateOf { imeNow.getBottom(density) != keysAt } }
        val keysUp by remember(imeNow, density, keysAt) { derivedStateOf { keysAt > 0 || imeNow.getBottom(density) > 0 } }
        val low by remember { derivedStateOf { rise.value > 0.5f } }
        val reshaping by remember { derivedStateOf { grow.value < 1f } }
        val topRoom = maxOf(if (over) 76.dp else 10.dp, statusTop + if (over) 56.dp else 0.dp)
        // On a big screen a drawer is a card in the middle of the window (as on an iPad), all its corners round.
        val glassUnder = LocalGlassSource.current
        val card = app.parley.android.ui.nav.WindowForm.now.two && window.height >= 560 * density.density
        val drop = { if (tall > 0) tall + (if (card) (window.height - tall) / 2f else 0f) else 3000f }
        val sheetFold = androidx.compose.animation.core.animateFloatAsState(if (entry.spec.folded) 1f else 0f, tween(380, easing = LiftCurve), label = "sheetFold")
        val folding by remember { derivedStateOf { sheetFold.value > 0f } }
        Box(Modifier.fillMaxSize().zIndex(if (entry.morphOut) 1f else 0f), contentAlignment = Alignment.BottomCenter) {
            // Pulled down, the screen behind brightens as the sheet goes.
            Box(
                Modifier.fillMaxSize()
                    .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = shade.value * (if (tall > 0) 1f - (pull.value / tall).coerceIn(0f, 1f) * 0.85f else 1f) }
                    .background(Color.Black.copy(alpha = if (c.dark) 0.55f else 0.35f))
                    .pointerInput(Unit) { detectTapGestures { if (!entry.leaving && !entry.spec.held && !entry.parked && !entry.morphOut) entry.leaving = true } },
            )
            androidx.compose.foundation.layout.BoxWithConstraints(Modifier.fillMaxSize().imePadding(), contentAlignment = if (card) Alignment.Center else Alignment.BottomCenter) {
            val maxH = if (card) minOf(maxHeight - topRoom - 16.dp, 780.dp) else maxHeight - topRoom
            // As tall as it can be, it meets the screen's sides and foot; anything shorter floats clear of them.
            val most = with(density) { maxH.toPx() }
            var whole by remember { mutableStateOf(false) }
            if (tall > 0) { if (tall >= most - 1f && !card) whole = true else if (tall < most * 0.94f) whole = false }
            val floated by androidx.compose.animation.core.animateFloatAsState(if (whole) 0f else 1f, if (low) androidx.compose.animation.core.snap() else Motion.springOf(0.34f, 0f), label = "floated")
            val scroll = rememberScrollState()
            val bigGone by remember { derivedStateOf { scroll.value > 30 } }
            // Scrolled, the drawer's name goes over onto its small pill (morphTitle: 440 ms on iOS's curve), and back at the top.
            val pillOn by androidx.compose.animation.core.animateFloatAsState(if (over && bigGone) 1f else 0f, tween(440, easing = Motion.Push), label = "pill")
            val tm = remember { TitleMorph() }
            Box(
                Modifier
                    // On a tablet a drawer keeps a phone's width, centred, rather than spanning the whole screen.
                    .widthIn(max = 560.dp)
                    .fillMaxWidth()
                    .heightIn(max = maxH)
                    .onSizeChanged { tall = it.height; entry.tall = it.height; if (stack.lastOrNull() === entry) restTop = window.height - it.height.toFloat() }
                    // Where its top rests, read from where it is laid out (before it is slid by the layer below), so a message held
                    // over it sits right on it whatever the window or the keys are doing.
                    .onGloballyPositioned { if (stack.lastOrNull() === entry && it.isAttached) restTop = it.positionInWindow().y }
                    .graphicsLayer {
                        translationY = rise.value * (drop() + 12.dp.toPx()) + pull.value
                        shape = DrawerShape(floated)
                        clip = true
                    }
                    // Being reshaped into another drawer, it has no ground of its own: only its content, fading over that one.
                    .then(if (entry.morphOut) Modifier else if (glassUnder != null && !c.contrasted) Modifier.frosted(glassUnder, sheetGround(c).copy(alpha = if (c.dark) 0.95f else 0.965f)) else Modifier.background(sheetGround(c)))
                    // Inside its ground, so the ground is always as tall as the drawer is at that moment: outside it, a drawer
                    // growing smaller stood taller than its own ground and the page showed at its foot.
                    // What's in it growing or shrinking (a tab changed, a part opened), the drawer follows on a spring
                    // rather than jumping to its new height; while the keys move it follows them instead.
                    // Folding for a lifted search, it follows the fold itself (already eased): a spring on top of it overshot,
                    // and the drawer's top went up and came back.
                    .then(if (FoldsNow.any || keysMoving || keysUp || entry.spec.folded || entry.spec.selfSized || folding || reshaping || fromH >= 0) Modifier else Modifier.animateContentSize(Motion.springOf<androidx.compose.ui.unit.IntSize>(0.38f, 0f)))
                    // Reshaping: as tall as the drawer it came from at first, then its own height, on the spring.
                    .layout { m, cons ->
                        val p = m.measure(cons)
                        val k = grow.value
                        val h = if (fromH < 0 || k >= 1f) p.height else (fromH + (p.height - fromH) * k).toInt().coerceIn(0, cons.maxHeight)
                        layout(p.width, h) { p.place(0, 0) }
                    }
                    // A list inside it pulled down past its top pulls the drawer down with it; let go far enough (or flicked) it
                    // closes, otherwise it springs back. A short pull never closes it.
                    .nestedScroll(remember(entry) {
                        object : androidx.compose.ui.input.nestedscroll.NestedScrollConnection {
                            override fun onPreScroll(available: androidx.compose.ui.geometry.Offset, source: androidx.compose.ui.input.nestedscroll.NestedScrollSource): androidx.compose.ui.geometry.Offset {
                                if (available.y < 0f && pull.value > 0f) {
                                    val use = maxOf(available.y, -pull.value)
                                    scope.launch(start = kotlinx.coroutines.CoroutineStart.UNDISPATCHED) { pull.snapTo(pull.value + use) }
                                    return androidx.compose.ui.geometry.Offset(0f, use)
                                }
                                return androidx.compose.ui.geometry.Offset.Zero
                            }
                            override fun onPostScroll(consumed: androidx.compose.ui.geometry.Offset, available: androidx.compose.ui.geometry.Offset, source: androidx.compose.ui.input.nestedscroll.NestedScrollSource): androidx.compose.ui.geometry.Offset {
                                if (available.y > 0f && source == androidx.compose.ui.input.nestedscroll.NestedScrollSource.UserInput && !entry.spec.held && !entry.leaving) {
                                    scope.launch(start = kotlinx.coroutines.CoroutineStart.UNDISPATCHED) { pull.snapTo(pull.value + available.y) }
                                    return androidx.compose.ui.geometry.Offset(0f, available.y)
                                }
                                return androidx.compose.ui.geometry.Offset.Zero
                            }
                            override suspend fun onPreFling(available: androidx.compose.ui.unit.Velocity): androidx.compose.ui.unit.Velocity {
                                if (pull.value <= 0f) return androidx.compose.ui.unit.Velocity.Zero
                                val dp = with(density) { pull.value.toDp().value }
                                if (!entry.spec.held && (dp > 100 || (available.y > 600 * density.density && dp > 36))) entry.leaving = true
                                else pull.animateTo(0f, Motion.springOf(0.3f, 0f))
                                return available
                            }
                        }
                    })
                    // Only the top of the sheet starts a drag, so its own lists still scroll with a finger.
                    .pointerInput(Unit) {
                        val tracker = VelocityTracker()
                        detectVerticalDragGestures(
                            onDragStart = { tracker.resetTracking() },
                            onVerticalDrag = { change, dy ->
                                if (scroll.value > 0 && pull.value <= 0f) return@detectVerticalDragGestures
                                tracker.addPosition(change.uptimeMillis, change.position)
                                change.consume()
                                scope.launch { pull.snapTo((pull.value + if (pull.value + dy < 0) dy * 0.06f else dy).coerceAtLeast(-12f)) }
                            },
                            onDragEnd = {
                                val v = tracker.calculateVelocity().y
                                val dp = with(density) { pull.value.toDp().value }
                                if (!entry.spec.held && (dp > 100 || (v > 600 * density.density && dp > 36))) entry.leaving = true
                                else scope.launch { pull.animateTo(0f, Motion.springOf(0.3f, 0f)) }
                            },
                        )
                    },
            ) {
                val under = rememberGlassSource(sheetGround(c))
                val fold = androidx.compose.animation.core.animateFloatAsState(if (entry.spec.folded) 1f else 0f, tween(380, easing = LiftCurve), label = "fold")
                // Scrolled, what goes up under the name and the close goes into frosted glass (the pages' glassTop).
                // And out at the foot the same way, while there is more under it.
                val more by androidx.compose.animation.core.animateFloatAsState(if (scroll.canScrollForward && scroll.maxValue > 24) 1f else 0f, tween(200), label = "more")
                val scrollFoot = WindowInsets.navigationBars.getBottom(density).toFloat()
                val topFade = Modifier.glassTop(c, wash = if (c.contrasted) 0.9f else 0.6f, shown = { pillOn * (1f - fold.value) }, ground = sheetGround(c), foot = { 44.dp.toPx() + scrollFoot }, footShown = { more }) { 62.dp.toPx() }
                val side = DRAWER_IN * floated
                Column(Modifier.fillMaxWidth().padding(horizontal = side).glassSource(under).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = seen.value }.then(if (over) topFade else Modifier).verticalScroll(scroll).navigationBarsPadding().padding(bottom = side)) {
                    if (entry.spec.centred) Spacer(Modifier.height(66.dp))
                    else if (over) Column(Modifier.fillMaxWidth().onSizeChanged { if (fold.value == 0f) entry.spec.foldGives = (it.height - with(density) { 10.dp.roundToPx() }).coerceAtLeast(0) }.foldAway(fold, 10.dp)) {
                        androidx.compose.animation.AnimatedContent(entry.spec.title.orEmpty(), transitionSpec = { (androidx.compose.animation.fadeIn(androidx.compose.animation.core.tween(220, 60)) + androidx.compose.animation.slideInVertically { it / 4 }) togetherWith androidx.compose.animation.fadeOut(androidx.compose.animation.core.tween(120)) }, label = "title") { name ->
                            Txt(
                                name,
                                P.type.title.copy(fontSize = 26.sp, lineHeight = 32.sp, letterSpacing = (-0.52).sp),
                                // Its line in the middle of the close beside it, and 10 clear under that close: 66 in all, so nothing
                                // that comes first in a drawer (a search, a card) stands against the X.
                                // Only its room is kept here: the name itself is drawn over what scrolls, or it went into the glass with it.
                                modifier = Modifier.padding(start = 20.dp, end = 72.dp, top = 18.dp, bottom = if (entry.spec.description == null) 16.dp else 8.dp).graphicsLayer { alpha = 0f }.clearAndSetSemantics { },
                            )
                        }
                        entry.spec.description?.let { Txt(it, P.type.subhead.copy(lineHeight = 19.25.sp), color = c.mutedForeground, modifier = Modifier.padding(start = 20.dp, end = 32.dp, bottom = 16.dp)) }
                    } else Spacer(Modifier.height(16.dp))
                    androidx.compose.runtime.CompositionLocalProvider(LocalSheet provides entry.spec, LocalGlassSource provides null) {
                        // (Glass in a drawer lies on the drawer's own even ground: there is nothing behind it to look through to but a stain of the page.)
                        entry.spec.content(this) { if (!entry.leaving) entry.leaving = true }
                    }
                    if (entry.spec.footer != null && !keysUp) Spacer(Modifier.height(with(density) { footH.toDp() }))
                }
                // The bar at the foot (Save, Create) stays at the foot: while the keys are up it waits under them, as a phone's own
                // forms do, rather than riding up on them over the fields being typed in. The keys put away, it's back.
                val footShown by androidx.compose.animation.core.animateFloatAsState(if (keysUp) 0f else 1f, tween(if (keysUp) 90 else 220), label = "footShown")
                entry.spec.footer?.let { foot ->
                    if (footShown > 0.01f) Box(Modifier.align(Alignment.BottomCenter).fillMaxWidth().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = seen.value * footShown; translationY = (1f - footShown) * 24.dp.toPx() }.onSizeChanged { footH = it.height }.navigationBarsPadding().padding(start = 20.dp + side, end = 20.dp + side, top = 14.dp, bottom = 16.dp + side)) {
                        foot { if (!entry.leaving) entry.leaving = true }
                    }
                }
                if (over) GlassOver(under) {
                    val gone by androidx.compose.animation.core.animateFloatAsState(if (entry.spec.folded) 1f else 0f, tween(300, easing = LiftCurve), label = "closeGone")
                    if (!entry.spec.centred) Box(
                        Modifier.fillMaxWidth().padding(horizontal = side).offset { androidx.compose.ui.unit.IntOffset(0, -scroll.value) }
                            .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (1f - fold.value * 1.15f).coerceIn(0f, 1f) * seen.value; translationY = -40.dp.toPx() * fold.value },
                    ) {
                        androidx.compose.animation.AnimatedContent(entry.spec.title.orEmpty(), transitionSpec = { (androidx.compose.animation.fadeIn(tween(220, 60)) + androidx.compose.animation.slideInVertically { it / 4 }) togetherWith androidx.compose.animation.fadeOut(tween(120)) }, label = "name") { name ->
                            Txt(
                                name, P.type.title.copy(fontSize = 26.sp, lineHeight = 32.sp, letterSpacing = (-0.52).sp),
                                modifier = Modifier.padding(start = 20.dp, end = 72.dp, top = 18.dp).morphBig(tm, 15.5f / 26f) { pillOn },
                            )
                        }
                    }
                    if (gone < 0.99f) Box(Modifier.fillMaxWidth().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (1f - gone) * seen.value; translationY = -24.dp.toPx() * gone }.padding(start = 12.dp + side, end = 12.dp + side, top = 12.dp, bottom = 10.dp)) {
                        if (entry.spec.centred) FormBar(entry.spec.title.orEmpty(), { entry.leaving = true }, entry.spec.done)
                        else MorphPill(entry.spec.title.orEmpty(), tm, 15.5f / 26f, { pillOn }, Modifier.align(Alignment.Center).padding(horizontal = 56.dp))
                        if (!entry.spec.held && !entry.spec.centred) CloseX(Modifier.align(Alignment.TopEnd)) { entry.leaving = true }
                        androidx.compose.animation.AnimatedVisibility(entry.spec.note.isNotEmpty(), Modifier.align(Alignment.TopEnd).padding(end = 54.dp).height(44.dp), enter = androidx.compose.animation.fadeIn(tween(200)), exit = androidx.compose.animation.fadeOut(tween(140))) {
                            // What it last said stays while it goes.
                            val said = androidx.compose.runtime.remember { arrayOf("") }
                            if (entry.spec.note.isNotEmpty()) said[0] = entry.spec.note
                            Box(Modifier.height(44.dp), contentAlignment = Alignment.Center) { Txt(said[0], P.type.subhead.copy(fontSize = 13.5.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, weight = androidx.compose.ui.text.font.FontWeight.Medium) }
                        }
                    }
                }
            }
            }
        }
    }
}

/** A drawer's close: the app's one key. */
@Composable
fun CloseX(modifier: Modifier = Modifier, label: String = t("common.close"), onClick: () -> Unit) = CircleButton(Lucide.x, label, modifier, onClick = onClick)

/** A sheet's card of choices with one tick that travels to the one picked (chat-sheets.tsx MuteSheet's list, RadioMark). */
@Composable
fun RadioCard(rows: List<Triple<String, String, String?>>, picked: String?, modifier: Modifier = Modifier.padding(start = 20.dp, end = 20.dp, bottom = 24.dp).fillMaxWidth(), onPick: (String) -> Unit) {
    val c = P.colors
    Column(modifier.glass(c, RoundedCornerShape(22.dp))) {
        rows.forEachIndexed { i, (key, label, hint) ->
            if (i > 0) Box(Modifier.fillMaxWidth().height(1.dp).background(c.foreground.copy(alpha = 0.07f)))
            val source = remember { MutableInteractionSource() }
            val pressed by source.collectIsPressedAsState()
            androidx.compose.foundation.layout.Row(
                Modifier.fillMaxWidth().heightIn(min = 60.dp).background(if (pressed) c.foreground.copy(alpha = 0.065f) else Color.Transparent)
                    .clickable(interactionSource = source, indication = null) { onPick(key) }.padding(horizontal = 16.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Column(Modifier.weight(1f)) {
                    Txt(label, P.type.bodyMedium)
                    hint?.let { Txt(it, P.type.footnote.copy(fontSize = 13.sp), color = c.mutedForeground, maxLines = if (it.length <= 44) 1 else 3) }
                }
                RadioMark(picked == key)
            }
        }
    }
}

/**
 * ui.tsx PickMark (and RadioMark): an empty ring of 1.5 at 30%, filled with a metal disc and a tick drawn in for the one picked.
 * A new pick fills in where it is (the disc springs up from 0.4 with a little overshoot, the tick draws after it, the ring goes).
 */
@Composable
fun PickMark(on: Boolean, size: androidx.compose.ui.unit.Dp = 22.dp) {
    val c = P.colors
    val disc = remember { Animatable(if (on) 1f else 0f) }
    val tick = remember { Animatable(if (on) 1f else 0f) }
    val ring = remember { Animatable(if (on) 0f else 1f) }
    LaunchedEffect(on) {
        coroutineScope {
            if (on) {
                launch { disc.animateTo(1f, tween(360, easing = CubicBezierEasing(0.3f, 1.4f, 0.5f, 1f))) }
                launch { kotlinx.coroutines.delay(110); tick.animateTo(1f, tween(260, easing = CubicBezierEasing(0.65f, 0f, 0.35f, 1f))) }
                launch { kotlinx.coroutines.delay(170); ring.animateTo(0f, tween(120)) }
            } else {
                launch { ring.snapTo(1f) }
                launch { tick.animateTo(0f, tween(110, easing = CubicBezierEasing(0.4f, 0f, 1f, 1f))) }
                disc.animateTo(0f, tween(200, easing = CubicBezierEasing(0.4f, 0f, 1f, 1f)))
            }
        }
    }
    Box(Modifier.size(size), contentAlignment = Alignment.Center) {
        if (ring.value > 0f) Box(Modifier.size(size).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = ring.value }.clip(CircleShape).border(1.5.dp, c.foreground.copy(alpha = 0.3f), CircleShape))
        if (disc.value > 0f) {
            val s = 0.4f + 0.6f * disc.value
            Box(Modifier.size(size).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; scaleX = s; scaleY = s; alpha = disc.value.coerceIn(0f, 1f) }.metal(c, CircleShape, lifted = false), contentAlignment = Alignment.Center) {
                val stroke = if (size >= 22.dp) 2.7f else 2.9f
                androidx.compose.foundation.Canvas(Modifier.size(size * 0.66f)) {
                    val k = this.size.width / 24f
                    val path = androidx.compose.ui.graphics.Path().apply { moveTo(5.5f * k, 12.6f * k); lineTo(9.8f * k, 16.8f * k); lineTo(18.5f * k, 7.6f * k) }
                    val measure = androidx.compose.ui.graphics.PathMeasure().apply { setPath(path, false) }
                    val part = androidx.compose.ui.graphics.Path()
                    measure.getSegment(0f, measure.length * tick.value, part, true)
                    drawPath(part, c.metalText, style = androidx.compose.ui.graphics.drawscope.Stroke(width = stroke * k, cap = androidx.compose.ui.graphics.StrokeCap.Round, join = androidx.compose.ui.graphics.StrokeJoin.Round))
                }
            }
        }
    }
}

@Composable
fun RadioMark(on: Boolean) = PickMark(on)

/** The bar of a form, as an iPhone's: the close, the form's name in the middle, and a tick that keeps it (dim until it can). */
@Composable
fun FormBar(title: String, onClose: () -> Unit, done: (() -> Unit)?) {
    Box(Modifier.fillMaxWidth().height(44.dp)) {
        CircleButton(Lucide.x, app.parley.android.data.t("common.close"), Modifier.align(Alignment.CenterStart), onClick = onClose)
        Txt(title, P.type.headline.copy(fontSize = 17.sp, lineHeight = 22.sp, letterSpacing = (-0.3).sp), weight = androidx.compose.ui.text.font.FontWeight.SemiBold, maxLines = 1, modifier = Modifier.align(Alignment.Center).padding(horizontal = 56.dp))
        CircleButton(Lucide.check, app.parley.android.data.t("common.save"), Modifier.align(Alignment.CenterEnd), dark = done != null, enabled = done != null) { done?.invoke() }
    }
}
