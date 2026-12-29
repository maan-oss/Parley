package app.parley.android.ui.components

import androidx.compose.foundation.layout.ime
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.foundation.gestures.animateScrollBy
import androidx.compose.ui.input.nestedscroll.nestedScroll

import app.parley.android.data.t
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.foundation.layout.size
import androidx.compose.ui.unit.sp
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.RowScope
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyListScope
import androidx.compose.foundation.lazy.LazyListState
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.setValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.layout.layout
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.draw.drawWithCache
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.layer.drawLayer
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import androidx.compose.ui.geometry.Rect
import app.parley.android.ui.nav.railKey
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.unit.toSize
import androidx.compose.ui.semantics.clearAndSetSemantics
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

/**
 * A tab's page as the website's PageTitle draws it on a phone: the tab's name big at the start of its row, its buttons at the
 * end, and under them what stays put (the search); the list runs up under all of it (their room is the list's own padding), so
 * what scrolls up passes beneath them with nothing behind them but each one's own face, fading out by the title row's middle.
 * Scrolled past 24, the big name glides to the middle of its row, growing small as it goes, and what goes by under it goes into
 * frosted glass ([glassTop]), so it never mixes with the name; back under 8, they change back.
 */
@Composable
fun TitledList(
    title: String,
    modifier: Modifier = Modifier,
    state: LazyListState = rememberLazyListState(),
    bottom: Dp = 0.dp,
    actions: @Composable RowScope.() -> Unit = {},
    under: (@Composable () -> Unit)? = null,
    folded: Boolean = false,
    /** The fold's own clock ([rememberFold]), handed in where rows of the list fold away with the title ([stepsAside]). */
    clock: androidx.compose.runtime.State<Float>? = null,
    /** What takes the title row's place as [overK] runs 0 to 1 (choosing chats: the count and its keys). */
    over: (@Composable () -> Unit)? = null,
    overK: () -> Float = { 0f },
    content: LazyListScope.() -> Unit,
) {
    state.StartsOver()
    val density = androidx.compose.ui.platform.LocalDensity.current
    var headH by androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(0) }
    var titleH by androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(0) }
    var underFull by androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(0) }
    val small = androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(false) }
    val px24 = with(density) { 24.dp.toPx() }
    val px8 = with(density) { 8.dp.toPx() }
    // Watched as the list scrolls, not read while the screen is composed: otherwise the whole list was composed again on every
    // frame of a scroll near its top.
    androidx.compose.runtime.LaunchedEffect(state, px24, px8) {
        androidx.compose.runtime.snapshotFlow { if (state.firstVisibleItemIndex > 0) Int.MAX_VALUE else state.firstVisibleItemScrollOffset }.collect { offset ->
            if (!small.value && offset > px24) small.value = true else if (small.value && offset < px8) small.value = false
        }
    }
    val morph by animateFloatAsState(if (small.value) 1f else 0f, TitleSpring, label = "morph")
    val statusTop = app.parley.android.ui.components.pageTop()
    val composedHeadH = headH
    // search-fold.tsx: a search lifted, the title goes up by as much as the field does and fades as it goes. One curve for all of
    // it, and the list's own room at the top follows the same curve, so on Cancel nothing lands after the rest or jumps.
    val fold = clock ?: rememberFold(folded)
    // The title's own height, unfolded: kept from when it was last seen whole, so the room above the list never shrinks with it.
    var titleFull by androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(0) }
    val restPx = with(density) { (statusTop + 8.dp).roundToPx() }
    // iOS's search under a large title: the first stretch of the list's own scroll takes it away, and coming back to the top
    // brings it back. Where it stands is only ever where the list is, so there is no state of its own to be wrong. Let go half
    // way, it settles shown or away, whichever is nearer.
    val searchRoom = { if (under != null && !folded) underFull else 0 }
    val atTopOf = { if (state.firstVisibleItemIndex > 0) Int.MAX_VALUE else state.firstVisibleItemScrollOffset }
    val roomNow = androidx.compose.runtime.rememberUpdatedState(searchRoom)
    val connection = androidx.compose.runtime.remember(state) {
        object : androidx.compose.ui.input.nestedscroll.NestedScrollConnection {
            override suspend fun onPostFling(consumed: androidx.compose.ui.unit.Velocity, available: androidx.compose.ui.unit.Velocity): androidx.compose.ui.unit.Velocity {
                val room = roomNow.value()
                val pos = atTopOf()
                if (room > 0 && pos in 1 until room) state.animateScrollBy((if (pos < room / 2) -pos else room - pos).toFloat(), androidx.compose.animation.core.tween(260, easing = Motion.Ease))
                return androidx.compose.ui.unit.Velocity.Zero
            }
        }
    }
    KeepPlace(state, folded)
    val low = pageFoot()
    val behind = rememberGlassSource(P.colors.background)
    Box(modifier.fillMaxSize().nestedScroll(connection)) {
        val padTop = with(density) {
            val open = if (under != null && underFull > 0) maxOf(titleFull, titleH) + underFull else headH
            val lifted = restPx + underFull
            (open + (lifted - open) * fold.value).toInt().coerceAtLeast(0).toDp()
        }
        LazyColumn(
            state = state,
            // Not drawn until the header has been measured: on a tab's first open the list was drawn for a frame from the top of the
            // screen, under the title, before its padding was known, and showed as a flash of something else.
            modifier = Modifier.fillMaxSize().glassSource(behind).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (composedHeadH > 0) 1f else 0f }.glassTop(P.colors, shown = { maxOf(morph, fold.value) }, foot = if (bottom > 0.dp) ({ (bottom + low - 22.dp).toPx() }) else null) { headH.toFloat() },
            // A tab's list clears the floating tab bar and the phone's own navigation bar under it (3-button phones have a tall
            // one), with room to spare, so the last row (Sign out) scrolls fully into view.
            contentPadding = PaddingValues(top = padTop, bottom = if (bottom > 0.dp) bottom + app.parley.android.ui.components.pageFoot() + 16.dp else bottom),
            content = content,
        )
        GlassOver(behind) {
            androidx.compose.foundation.layout.Column(Modifier.fillMaxWidth().onSizeChanged { headH = it.height }) {
            Box(Modifier.fillMaxWidth().foldAway(fold, statusTop + 8.dp).onSizeChanged { titleH = it.height; if (!folded && fold.value == 0f) titleFull = it.height }) {
                Box(Modifier.graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (1f - overK() * 1.7f).coerceIn(0f, 1f) }) { PageTitleRow(title, { morph }, actions) }
                over?.let { o -> Box(Modifier.matchParentSize().graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = ((overK() - 0.3f) / 0.7f).coerceIn(0f, 1f) }) { o() } }
            }
            // The search goes away as the list is scrolled (the rows pass over it and it folds up under the title). Read while laid
            // out, so scrolling never composes the header again; the list keeps the room for it, so nothing jumps. A lifted
            // search stays put.
            if (under != null) Box(
                Modifier.fillMaxWidth().clipTop().layout { m, cons ->
                    val pl = m.measure(cons)
                    val p = if (folded) 0f else if (state.firstVisibleItemIndex > 0) 1f else (state.firstVisibleItemScrollOffset / pl.height.coerceAtLeast(1).toFloat()).coerceIn(0f, 1f)
                    val h = (pl.height * (1f - p)).toInt()
                    // Faded out, it isn't there at all: it was still lying unseen over the name, and a tap on the name opened the search.
                    layout(pl.width, h) { if (p < 0.7f) pl.placeWithLayer(0, h - pl.height) { alpha = (1f - p * 1.4f).coerceIn(0f, 1f) } }
                },
            ) { Box(Modifier.onSizeChanged { underFull = it.height }) { under() } }
        } }
    }
}

/**
 * A search opened ([folded]) starts its results at the top; Cancel puts the list back exactly where it was. Asked for in the very
 * frame the rows change: a lazy list otherwise holds on to the first row it was showing, so the rows that come back over it (the
 * filters, Archived…) came back out of sight above, and the list was left scrolled down.
 */
@Composable
fun KeepPlace(state: LazyListState, folded: Boolean) {
    val before = androidx.compose.runtime.remember { intArrayOf(0, 0) }
    val was = androidx.compose.runtime.remember { booleanArrayOf(folded) }
    androidx.compose.runtime.SideEffect {
        if (was[0] == folded) return@SideEffect
        was[0] = folded
        if (folded) {
            before[0] = state.firstVisibleItemIndex
            before[1] = state.firstVisibleItemScrollOffset
            state.requestScrollToItem(0)
        } else state.requestScrollToItem(before[0], before[1])
    }
}

/** search-fold.tsx LIFT: the curve a search lifts and comes back down on, the field drawing in for Cancel with it. */
val LiftCurve = androidx.compose.animation.core.CubicBezierEasing(0.32f, 0.72f, 0f, 1f)

/**
 * search-fold.tsx FoldTitle: a title row going up by as much as the room it gives back (down to [rest] high) and fading as it
 * goes, as [fold] runs 0 to 1. Read while laid out, so the fold never composes the row again.
 */
fun Modifier.foldAway(fold: androidx.compose.runtime.State<Float>, rest: Dp = 0.dp): Modifier = this.layout { m, cons ->
    val p = m.measure(cons)
    val f = fold.value
    val r = rest.roundToPx()
    val h = (p.height + (r - p.height) * f).toInt().coerceAtLeast(0)
    // Folded all the way, it isn't placed at all: drawn away but still there, it took presses meant for what had risen into
    // its place (Cancel, over Connect's interest themes).
    layout(p.width, h) { if (f < 0.999f) p.placeWithLayer(0, h - p.height) { alpha = (1f - f * 1.15f).coerceIn(0f, 1f); compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha } }
}

/** Whether the tab a page is in is the one showing. */
val LocalTabShown = androidx.compose.runtime.compositionLocalOf { true }

/** A tab's list goes back to its top once another tab is opened and it is out of sight, so it is always opened from its start. */
@Composable
fun LazyListState.StartsOver() {
    val shown = LocalTabShown.current
    androidx.compose.runtime.LaunchedEffect(shown) { if (!shown) { kotlinx.coroutines.delay(400); scrollToItem(0) } }
}

/** As wide as what holds it and its padding of [by] at each side: a row that scrolls sideways, or anything whose shadow would be cut there. */
fun Modifier.bleed(by: Dp): Modifier = this.layout { m, cons ->
    val x = by.roundToPx()
    val p = m.measure(if (cons.hasBoundedWidth) cons.copy(minWidth = cons.maxWidth + 2 * x, maxWidth = cons.maxWidth + 2 * x) else cons)
    layout(cons.maxWidth.coerceAtMost(p.width), p.height) { p.place(-x, 0) }
}

/** A search lifting (1) and coming back down (0), on the lift's own curve. */
@Composable
fun rememberFold(folded: Boolean): androidx.compose.runtime.State<Float> =
    androidx.compose.animation.core.animateFloatAsState(if (folded) 1f else 0f, androidx.compose.animation.core.tween(380, easing = LiftCurve), label = "fold")

/**
 * A block of the list that steps aside (Chats' filters and Communities for a search, Calls' switch and favourites, Communities and the
 * like while chats are chosen), as far gone as it says (0 to 1). It stays in the
 * list and its room closes and opens on the very clock the field moves on, covered from its foot up as it fades, so what is under
 * it rises and comes back in one move with the rest. (Taken out and put back whole, it dropped everything under it by its height
 * in a single frame.)
 */
fun Modifier.stepsAside(fold: androidx.compose.runtime.State<Float>): Modifier = stepsAside { fold.value }
fun Modifier.stepsAside(gone: () -> Float): Modifier = this
    // One layer the whole time, fading what it draws piece by piece: a layer made as the fade began was drawn empty for its first frame.
    .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = (1f - gone() * 1.15f).coerceIn(0f, 1f) }
    // Cut while drawn, for the same reason.
    .drawWithContent { if (gone() > 0f) clipRect { this@drawWithContent.drawContent() } else drawContent() }
    .layout { m, cons ->
        val p = m.measure(cons)
        val f = gone().coerceIn(0f, 1f)
        // Never quite nothing: a lazy list lets go of blocks with no height at its very top.
        layout(p.width, (p.height * (1f - f)).toInt().coerceAtLeast(1)) { if (f < 0.999f) p.place(0, 0) }
    }

/**
 * How what scrolls goes up under a page's top, everywhere: into frosted glass. It goes out of focus little by little, with no line
 * where that starts, and thins under a breath of the page's own colour so the name and the keys over it are read. [head]: the px from
 * the top where the page's first thing rests; the glass has melted away just under it. [shown]: 0 to 1, how much of it is there.
 */
fun Modifier.glassTop(
    c: app.parley.android.ui.theme.Palette, wash: Float = if (c.contrasted) 0.9f else if (c.dark) 0.58f else 0.56f, shown: androidx.compose.ui.unit.Density.() -> Float = { 1f },
    /** What the page is on, where that isn't the page's own colour (a drawer, a panel). */
    ground: Color = c.background,
    /** The same at the foot: how tall it is there, and how much of it. */
    foot: (androidx.compose.ui.unit.Density.() -> Float)? = null, footShown: androidx.compose.ui.unit.Density.() -> Float = { 1f },
    head: androidx.compose.ui.unit.Density.() -> Float,
): Modifier = this
    .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.Offscreen }
    .drawWithCache {
        val all = obtainGraphicsLayer()
        val soft = obtainGraphicsLayer()
        val softFoot = if (foot == null) null else obtainGraphicsLayer()
        val blurs = android.os.Build.VERSION.SDK_INT >= 31
        onDrawWithContent {
            val k = shown().coerceIn(0f, 1f)
            val fk = if (foot == null) 0f else footShown().coerceIn(0f, 1f)
            val deep = if (k <= 0.004f) 0f else kotlin.math.min(head() + 8.dp.toPx(), size.height)
            val low = if (fk <= 0.004f || foot == null) 0f else kotlin.math.min(foot() + 8.dp.toPx(), size.height - deep)
            if (size.width < 1f || (deep <= 1f && low <= 1f)) { drawContent(); return@onDrawWithContent }
            all.record { this@onDrawWithContent.drawContent() }
            clipRect(left = -size.width, top = if (deep > 1f) deep else -200.dp.toPx(), right = size.width * 2f, bottom = if (low > 1f) size.height - low else size.height + 200.dp.toPx()) { drawLayer(all) }
            /** One strip of it, [tall] high: [up] at the foot, where all of it is turned over. */
            fun strip(tall: Float, k: Float, up: Boolean, layer: androidx.compose.ui.graphics.layer.GraphicsLayer) {
                val y = if (up) size.height - tall else 0f
                val from = (maxOf(tall * 0.42f, tall - 44.dp.toPx()) / tall).coerceIn(0f, 0.95f)
                // A curve that leaves and arrives level, so neither end of it is seen.
                fun melt(top: Float, end: Float, colour: Color = Color.Black): androidx.compose.ui.graphics.Brush {
                    val stops = (0..8).map { i -> val t = i / 8f; val e = t * t * (3f - 2f * t); (from + (1f - from) * t) to colour.copy(alpha = (top + (end - top) * e).coerceIn(0f, 1f)) }
                    return androidx.compose.ui.graphics.Brush.verticalGradient(0f to stops[0].second, *stops.toTypedArray(), startY = if (up) size.height else 0f, endY = if (up) y else tall)
                }
                val at = Offset(0f, y)
                val box = androidx.compose.ui.geometry.Size(size.width, tall)
                fun held(mask: androidx.compose.ui.graphics.Brush, what: androidx.compose.ui.graphics.drawscope.DrawScope.() -> Unit) {
                    val canvas = drawContext.canvas
                    canvas.saveLayer(Rect(at, box), androidx.compose.ui.graphics.Paint())
                    clipRect(0f, y, box.width, y + tall) { what() }
                    drawRect(mask, at, box, blendMode = androidx.compose.ui.graphics.BlendMode.DstIn)
                    canvas.restore()
                }
                // Sharp, it is gone from the glass; where it can't be blurred, only a trace of it is left there.
                held(melt(1f - k, 1f)) { drawLayer(all) }
                if (blurs) {
                    val r = 17.dp.toPx()
                    layer.renderEffect = androidx.compose.ui.graphics.BlurEffect(r, r, androidx.compose.ui.graphics.TileMode.Clamp)
                    layer.record(size = androidx.compose.ui.unit.IntSize(box.width.toInt(), box.height.toInt())) { clipRect(0f, 0f, box.width, box.height) { drawContext.transform.translate(0f, -y); drawLayer(all); drawContext.transform.translate(0f, y) } }
                    held(melt(k, 0f)) { drawContext.transform.translate(0f, y); drawLayer(layer); drawContext.transform.translate(0f, -y) }
                } else held(melt(0.16f * k, 0f)) { drawLayer(all) }
                drawRect(melt(wash * k, 0f, ground), at, box)
            }
            if (deep > 1f) strip(deep, k, false, soft)
            if (low > 1f && softFoot != null) strip(low, fk, true, softFoot)
        }
    }

/** A list with nothing standing over it (inside a card or a drawer): what goes out at its top and its foot goes into the same glass, only where there is more that way. */
@Composable
fun Modifier.glassEnds(list: androidx.compose.foundation.gestures.ScrollableState, ground: Color = sheetGround(P.colors), tall: Dp = 26.dp): Modifier {
    val up = androidx.compose.animation.core.animateFloatAsState(if (list.canScrollBackward) 1f else 0f, androidx.compose.animation.core.tween(200), label = "up")
    val down = androidx.compose.animation.core.animateFloatAsState(if (list.canScrollForward) 1f else 0f, androidx.compose.animation.core.tween(200), label = "down")
    return glassTop(P.colors, wash = 0.5f, shown = { up.value }, ground = ground, foot = { tall.toPx() }, footShown = { down.value }) { tall.toPx() }
}

/**
 * A panel with a bar of its own along its top (the emoji, the GIFs, the stickers): the bar stands over what scrolls, which goes up
 * under it into glass, and out at the foot the same way under whatever floats there. [under]: how much further down the glass goes, for a
 * section's name that stands just under the bar. [body] is given the room to keep clear of the bar.
 */
@Composable
fun GlassHead(ground: Color, foot: Dp, modifier: Modifier = Modifier, key: Any? = null, under: Dp = 0.dp, head: @Composable () -> Unit, body: @Composable (top: Dp) -> Unit) {
    val density = androidx.compose.ui.platform.LocalDensity.current
    var headH by androidx.compose.runtime.remember { androidx.compose.runtime.mutableIntStateOf(0) }
    val gone = androidx.compose.runtime.remember(key) { ScrolledBy() }
    val shown = { (gone.px / with(density) { 24.dp.toPx() }).coerceIn(0f, 1f) }
    Box(modifier) {
        Box(Modifier.fillMaxSize().nestedScroll(gone).glassTop(P.colors, shown = { shown() }, ground = ground, foot = { foot.toPx() }) { headH + under.toPx() }) { if (headH > 0) body(with(density) { headH.toDp() }) }
        Box(Modifier.fillMaxWidth().onSizeChanged { headH = it.height }) { head() }
    }
}

/** How far something inside has been scrolled from its top, in px, whatever it is that scrolls: kept by what each scroll used. */
@Composable
fun rememberScrolled(): ScrolledBy = androidx.compose.runtime.remember { ScrolledBy() }

class ScrolledBy : androidx.compose.ui.input.nestedscroll.NestedScrollConnection {
    var px by androidx.compose.runtime.mutableFloatStateOf(0f)
        private set

    override fun onPostScroll(consumed: Offset, available: Offset, source: androidx.compose.ui.input.nestedscroll.NestedScrollSource): Offset {
        px = if (available.y > 0.5f) 0f else (px - consumed.y).coerceAtLeast(0f)
        return Offset.Zero
    }
}

/** PageTitle's row: px 16, the status bar plus 14 over it and 12 under; the name 34 bold at -0.022em; the buttons 40 high, 8 apart. */
@Composable
fun PageTitleRow(title: String, morphOf: () -> Float, actions: @Composable RowScope.() -> Unit) {
    val tm = androidx.compose.runtime.remember { TitleMorph() }
    Box(Modifier.fillMaxWidth()) {
        Row(
            Modifier.fillMaxWidth().statusBarsPadding().height(66.dp).padding(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Box(Modifier.weight(1f)) {
                Txt(
                    title,
                    P.type.largeTitle.copy(lineHeight = 34.sp, letterSpacing = (-0.748).sp),
                    maxLines = 1,
                    // Inter's metrics set the big name 2 lower here than a browser sets it; lifted back to the website's line.
                    modifier = Modifier.offset(y = (-2).dp).morphBig(tm, 0.5f, morphOf),
                )
            }
            app.parley.android.ui.nav.PageKeys(0, Modifier.height(KEY), content = actions)
        }
        SmallTitle(title, tm, Modifier.align(Alignment.TopCenter).statusBarsPadding().padding(top = 12.dp).height(KEY).padding(horizontal = 112.dp))
    }
}

/**
 * Where a scrolled page's name comes to rest, at the middle of its top, and how large it is there. Never drawn: the big name itself
 * goes there ([morphBig]), so there is one name the whole way, there and back.
 */
@Composable
private fun SmallTitle(title: String, m: TitleMorph, modifier: Modifier) {
    Box(modifier.clearAndSetSemantics { }, contentAlignment = Alignment.Center) {
        Txt(
            title, P.type.bodyMedium.copy(fontSize = 17.sp, lineHeight = 22.sp, letterSpacing = (-0.3).sp), weight = androidx.compose.ui.text.font.FontWeight.Bold, maxLines = 1,
            modifier = Modifier.onGloballyPositioned { m.small = Rect(it.positionInRoot(), it.size.toSize()) }.graphicsLayer { alpha = 0f },
        )
    }
}

/** A page's name in its two places: large at the start of its row, and small at the middle of the top once the page is scrolled. */
class TitleMorph {
    var big by androidx.compose.runtime.mutableStateOf(Rect.Zero)
    var small by androidx.compose.runtime.mutableStateOf(Rect.Zero)
}

/**
 * The name, going from the one place to the other as [morph] runs 0 to 1: it shrinks as it glides, one piece of text that never
 * fades. [scale]: how small it is there, until its place has been measured.
 */
fun Modifier.morphBig(m: TitleMorph, scale: Float, morph: () -> Float): Modifier = this
    .onGloballyPositioned { m.big = Rect(it.positionInRoot(), it.size.toSize()) }
    .graphicsLayer {
        val k = morph()
        val to = m.small
        val from = m.big
        if (k == 0f || to.isEmpty || from.isEmpty) return@graphicsLayer
        val s = if (to.width > 0f) to.width / from.width else scale
        val z = 1f + (s - 1f) * k
        scaleX = z; scaleY = z
        translationX = (to.center.x - from.center.x) * k
        translationY = (to.center.y - from.center.y) * k
    }

/** Marks the name's place at the middle of a scrolled page's or drawer's top. */
@Suppress("UNUSED_PARAMETER")
@Composable
fun MorphPill(title: String, m: TitleMorph, scale: Float, morph: () -> Float, modifier: Modifier = Modifier) = SmallTitle(title, m, modifier.height(36.dp))

/** How the name moves: it eases off and settles without a bounce, and turned back half way it keeps the speed it had. */
val TitleSpring = Motion.springOf<Float>(0.42f, 0f)

/** How far a scrolled list's name has gone over onto its pill: over 24 down it goes, back under 8 it returns (440 ms, iOS's curve). */
@Composable
fun rememberTitleMorph(listState: LazyListState): androidx.compose.runtime.State<Float> {
    val density = androidx.compose.ui.platform.LocalDensity.current
    val small = androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(false) }
    val px24 = with(density) { 24.dp.toPx() }
    val px8 = with(density) { 8.dp.toPx() }
    androidx.compose.runtime.LaunchedEffect(listState, px24, px8) {
        androidx.compose.runtime.snapshotFlow { if (listState.firstVisibleItemIndex > 0) Int.MAX_VALUE else listState.firstVisibleItemScrollOffset }.collect { o ->
            if (!small.value && o > px24) small.value = true else if (small.value && o < px8) small.value = false
        }
    }
    return animateFloatAsState(if (small.value) 1f else 0f, TitleSpring, label = "titleMorph")
}

@Composable
fun rememberTitleMorph(scroll: androidx.compose.foundation.ScrollState, on: Boolean = true): androidx.compose.runtime.State<Float> {
    val density = androidx.compose.ui.platform.LocalDensity.current
    val small = androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(false) }
    val px24 = with(density) { 24.dp.toPx() }
    val px8 = with(density) { 8.dp.toPx() }
    androidx.compose.runtime.LaunchedEffect(scroll, px24, px8) {
        androidx.compose.runtime.snapshotFlow { scroll.value }.collect { o ->
            if (!small.value && o > px24) small.value = true else if (small.value && o < px8) small.value = false
        }
    }
    return animateFloatAsState(if (small.value && on) 1f else 0f, TitleSpring, label = "titleMorph")
}

/**
 * A pushed screen's top: the back arrow with the big name beside it in the same row, and its own buttons. Given [morph] (the
 * page scrolled), the big name glides to the middle of the row, as a tab's does (morphTitle).
 */
@Composable
fun BackHeader(title: String, onBack: () -> Unit, modifier: Modifier = Modifier, morph: (() -> Float)? = null, actions: @Composable RowScope.() -> Unit = {}) {
    val tm = androidx.compose.runtime.remember { TitleMorph() }
    // In a drawer (ui.tsx Sheet): the name big and plain at the start, the drawer's own keys, then the close on its round glass.
    if (app.parley.android.ui.nav.LocalInSheet.current && app.parley.android.ui.nav.LocalSheetRoot.current) {
        Box(modifier.fillMaxWidth()) {
            Row(Modifier.fillMaxWidth().padding(start = 20.dp, end = 12.dp, top = 14.dp, bottom = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.weight(1f)) {
                    Txt(title, P.type.title.copy(fontSize = 26.sp, lineHeight = 32.sp, letterSpacing = (-0.52).sp), maxLines = 1, modifier = if (morph != null) Modifier.morphBig(tm, 15.5f / 26f, morph) else Modifier)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically, content = actions)
                Spacer(Modifier.width(10.dp))
                CircleButton(Lucide.x, app.parley.android.data.t("common.close"), onClick = onBack)
            }
            if (morph != null) MorphPill(title, tm, 15.5f / 26f, morph, Modifier.align(Alignment.TopCenter).padding(top = 18.dp).padding(horizontal = 64.dp))
        }
        return
    }
    // The website's page header: a plain back arrow, the page's name large beside it (28 bold), its own keys at the end.
    Box(modifier.fillMaxWidth().statusBarsPadding()) {
        Row(Modifier.fillMaxWidth().padding(start = 12.dp, end = 12.dp, top = 8.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
            val back = !app.parley.android.ui.nav.LocalNoBack.current
            val rail = app.parley.android.ui.nav.LocalRail.current
            if (back) CircleButton(Lucide.chevronLeft, t("common.back"), Modifier.railKey(0), onClick = onBack)
            Spacer(Modifier.width(if (back && !rail) 12.dp else 8.dp))
            Box(Modifier.weight(1f)) {
                Txt(title, P.type.title.copy(fontSize = 28.sp, lineHeight = 40.sp, letterSpacing = (-0.56).sp), maxLines = 1, modifier = if (morph != null) Modifier.morphBig(tm, 15.5f / 28f, morph) else Modifier)
            }
            app.parley.android.ui.nav.PageKeys(if (back) 1 else 0, content = actions)
        }
        if (morph != null) MorphPill(title, tm, 15.5f / 28f, morph, Modifier.align(Alignment.TopCenter).padding(top = 12.dp).padding(horizontal = 64.dp))
    }
}

/**
 * ui.tsx SectionLabel as a Group's title on a settings page: 16 in from the card's edge (32 from the screen's), 8 above the
 * card, nothing above it (the group before it keeps its own 24 under it), 12.5 at 600 in the muted colour.
 */
@Composable
fun GroupTitle(text: String, modifier: Modifier = Modifier) {
    Txt(text, P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 18.75.sp), color = P.colors.mutedForeground, modifier = modifier.arrive().padding(start = 32.dp, end = 32.dp, bottom = 8.dp), weight = androidx.compose.ui.text.font.FontWeight.SemiBold)
}

/** Section label above a group of rows. */
@Composable
fun SectionLabel(text: String, modifier: Modifier = Modifier) {
    Txt(text, P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 18.75.sp), color = P.colors.mutedForeground, modifier = modifier.padding(start = 20.dp, end = 20.dp, top = 18.dp, bottom = 6.dp), weight = androidx.compose.ui.text.font.FontWeight.SemiBold)
}

/** The website's times and days (lib/i18n/format.ts), through Fmt, under the names the screens already use. */
object When {
    fun clock(ms: Long): String = app.parley.android.data.Fmt.clock(ms)

    /** For the chat list: a time today, "Yesterday", a weekday this week, else the date. */
    fun short(ms: Long): String = app.parley.android.data.Fmt.listTime(ms)

    /** For the day labels in a chat. */
    fun day(ms: Long): String = app.parley.android.data.Fmt.dayLabel(ms)

    fun dayKey(ms: Long): Long {
        val at = Calendar.getInstance().apply { timeInMillis = ms }
        return at.get(Calendar.YEAR) * 1000L + at.get(Calendar.DAY_OF_YEAR)
    }

    fun lastSeen(ms: Long?): String = app.parley.android.data.Fmt.lastSeenText(false, ms)
}

/**
 * A page whose header floats: its name (and, scrolled, the name's pill), its keys and anything under them (a search) stand
 * over the page, and what scrolls goes up under them into frosted glass, as the tabs' pages do. [body] gets the header's height to start below it, and the fade to put on its scrolling part.
 */
@Composable
fun PillPage(modifier: Modifier = Modifier, header: @Composable () -> Unit, body: @Composable (top: Dp, fade: Modifier) -> Unit) {
    val density = androidx.compose.ui.platform.LocalDensity.current
    var headH by androidx.compose.runtime.remember { androidx.compose.runtime.mutableIntStateOf(0) }
    val gone = rememberScrolled()
    val low = pageFoot()
    // With the keys up the page ends at them, and only its last few dp melt away: what is being typed is just over that.
    val keys = androidx.compose.foundation.layout.WindowInsets.ime
    val bars = androidx.compose.foundation.layout.WindowInsets.navigationBars
    val fade = Modifier.glassTop(P.colors, shown = { gone.px / with(density) { 24.dp.toPx() } }, foot = { if (keys.getBottom(this) > bars.getBottom(this)) 14.dp.toPx() else (low + 10.dp).toPx() }) { headH.toFloat() }
    val behind = rememberGlassSource(P.colors.background)
    Box(modifier.fillMaxSize().ground(P.colors)) {
        val composedHeadH = headH
        Box(Modifier.fillMaxSize().nestedScroll(gone).glassSource(behind).graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.ModulateAlpha; alpha = if (composedHeadH > 0) 1f else 0f }) { body(with(density) { composedHeadH.toDp() }, fade) }
        GlassOver(behind) { AdaptiveGlass { here -> Box(Modifier.fillMaxWidth().onSizeChanged { headH = it.height }.then(here)) { header() } } }
    }
}

/**
 * For a list laid out in a column under its header: the list reaches up behind the header by [headPx] (give the header a
 * higher zIndex), so it can scroll up under it; pad the list's top by as much.
 */
fun Modifier.reachUnder(headPx: () -> Int): Modifier = this.layout { m, c ->
    val h = headPx()
    val p = m.measure(if (c.hasBoundedHeight) c.copy(minHeight = c.minHeight + h, maxHeight = c.maxHeight + h) else c)
    layout(p.width, (p.height - h).coerceAtLeast(0)) { p.place(0, -h) }
}

/** Cut just over the top only, where a search goes up under the title: its shadow falls whole on the list below and past the sides. */
private fun Modifier.clipTop(): Modifier = this.drawWithContent {
    val room = 60.dp.toPx()
    clipRect(left = -room, top = -8.dp.toPx(), right = size.width + room, bottom = size.height + room) { this@drawWithContent.drawContent() }
}
