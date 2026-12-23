package app.parley.android.ui.components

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
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Date
import java.util.Locale

/**
 * A tab's page as the website's PageTitle draws it on a phone: the tab's name big at the start of its row, its buttons at the
 * end, and under them what stays put (the search); the list runs up under all of it (their room is the list's own padding), so
 * what scrolls up passes beneath them with nothing behind them but each one's own face, fading out by the title row's middle.
 * Scrolled past 24, the big name travels to the middle of its row as it shrinks onto a small pill (morphTitle, 440 ms on iOS's
 * curve), the buttons staying where they are; back under 8, it travels back.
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
    val morph by animateFloatAsState(if (small.value) 1f else 0f, androidx.compose.animation.core.tween(440, easing = Motion.Push), label = "morph")
    val statusTop = WindowInsets.statusBars.asPaddingValues().calculateTopPadding()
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
            modifier = Modifier.fillMaxSize().glassSource(behind).graphicsLayer { alpha = if (composedHeadH > 0) 1f else 0f }.edgeTop(statusTop),
            // A tab's list clears the floating tab bar and the phone's own navigation bar under it (3-button phones have a tall
            // one), with room to spare, so the last row (Sign out) scrolls fully into view.
            contentPadding = PaddingValues(top = padTop, bottom = if (bottom > 0.dp) bottom + WindowInsets.navigationBars.asPaddingValues().calculateBottomPadding() + 16.dp else bottom),
            content = content,
        )
        // Scrolled, a pane of frosted glass rises behind the title, the pills and the search: what passes under them is still
        // seen, softened, and they stay easy to read. It thins out below them rather than ending on a line.
        val scrolled by androidx.compose.runtime.remember(state) { androidx.compose.runtime.derivedStateOf { state.firstVisibleItemIndex > 0 || state.firstVisibleItemScrollOffset > 2 } }
        val glass by animateFloatAsState(if (scrolled) 1f else 0f, androidx.compose.animation.core.tween(260, easing = Motion.Ease), label = "glass")
        GlassBehind(headH, { glass })
        GlassOver(behind) { androidx.compose.foundation.layout.Column(Modifier.fillMaxWidth().onSizeChanged { headH = it.height }) {
            Box(Modifier.fillMaxWidth().foldAway(fold, statusTop + 8.dp).onSizeChanged { titleH = it.height; if (!folded && fold.value == 0f) titleFull = it.height }) {
                Box(Modifier.graphicsLayer { alpha = (1f - overK() * 1.7f).coerceIn(0f, 1f) }) { PageTitleRow(title, { morph }, actions) }
                over?.let { o -> Box(Modifier.matchParentSize().graphicsLayer { alpha = ((overK() - 0.3f) / 0.7f).coerceIn(0f, 1f) }) { o() } }
            }
            // The search goes away as the list is scrolled (the rows pass over it and it folds up under the title). Read while laid
            // out, so scrolling never composes the header again; the list keeps the room for it, so nothing jumps. A lifted
            // search stays put.
            if (under != null) Box(
                Modifier.fillMaxWidth().clipTop().layout { m, cons ->
                    val pl = m.measure(cons)
                    val p = if (folded) 0f else if (state.firstVisibleItemIndex > 0) 1f else (state.firstVisibleItemScrollOffset / pl.height.coerceAtLeast(1).toFloat()).coerceIn(0f, 1f)
                    val h = (pl.height * (1f - p)).toInt()
                    layout(pl.width, h) { pl.placeWithLayer(0, h - pl.height) { alpha = (1f - p * 1.4f).coerceIn(0f, 1f) } }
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

/**
 * Frosted glass behind a floating header [headPx] high, seen by [shown] (0 to 1): the page's own colour, see-through, thinning
 * out over 22 under the header so it never ends on an edge.
 */
@Composable
fun GlassBehind(headPx: Int, shown: () -> Float) {
    if (headPx <= 0) return
    val c = P.colors
    val density = androidx.compose.ui.platform.LocalDensity.current
    val tail = with(density) { 22.dp.toPx() }
    val total = headPx + tail
    val top = c.background.copy(alpha = if (c.dark) 0.86f else 0.8f)
    val mid = c.background.copy(alpha = if (c.dark) 0.74f else 0.66f)
    Box(
        Modifier.fillMaxWidth().height(with(density) { total.toDp() })
            .graphicsLayer { alpha = shown() }
            .background(androidx.compose.ui.graphics.Brush.verticalGradient(0f to top, (headPx / total) to mid, 1f to Color.Transparent)),
    )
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
    layout(p.width, h) { if (f < 0.999f) p.placeWithLayer(0, h - p.height) { alpha = (1f - f * 1.15f).coerceIn(0f, 1f) } }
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

/** What scrolls up under the floating title is gone by the title row's middle (globals.css, data-over-page: 30 to 63). */
fun Modifier.edgeTop(statusTop: Dp): Modifier = this
    .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.Offscreen }
    .drawWithContent {
        drawContent()
        val a = (statusTop + 30.dp).toPx()
        val b = (statusTop + 63.dp).toPx()
        drawRect(
            androidx.compose.ui.graphics.Brush.verticalGradient(0f to Color.Transparent, (a / size.height) to Color.Transparent, (b / size.height) to Color.Black, 1f to Color.Black),
            blendMode = androidx.compose.ui.graphics.BlendMode.DstIn,
        )
    }

/** PageTitle's row: px 16, the status bar plus 14 over it and 12 under; the name 34 bold at -0.022em; the buttons 40 high, 8 apart. */
@Composable
fun PageTitleRow(title: String, morphOf: () -> Float, actions: @Composable RowScope.() -> Unit) {
    val c = P.colors
    var bigBox by androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
    var pillBox by androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(androidx.compose.ui.geometry.Rect.Zero) }
    Box(Modifier.fillMaxWidth()) {
        Row(
            Modifier.fillMaxWidth().statusBarsPadding().height(66.dp).padding(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            // The pill's words are 15.5 to the big name's 34.
            val s = 15.5f / 34f
            Box(Modifier.weight(1f)) {
                Txt(
                    title,
                    P.type.largeTitle.copy(lineHeight = 34.sp, letterSpacing = (-0.748).sp),
                    maxLines = 1,
                    // Inter's metrics set the big name 2 lower here than a browser sets it; lifted back to the website's line.
                    modifier = Modifier
                        .offset(y = (-2).dp)
                        .androidx_bounds { bigBox = it }
                        .graphicsLayer {
                            transformOrigin = androidx.compose.ui.graphics.TransformOrigin(0f, 0.5f)
                            val dx = pillBox.left + 16.dp.toPx() - bigBox.left
                            val dy = pillBox.center.y - bigBox.center.y
                            val morph = morphOf()
                            translationX = dx * morph
                            translationY = dy * morph
                            val k = 1f + (s - 1f) * morph
                            scaleX = k
                            scaleY = k
                            alpha = leaveAlpha(morph)
                        },
                )
            }
            Row(Modifier.height(KEY), horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically, content = actions)
        }
        // The small name on its pill, in the middle of the row at the status bar plus 16 (SHEET_TITLE_PILL).
        Box(
            Modifier
                .align(Alignment.TopCenter)
                .statusBarsPadding()
                .padding(top = 16.dp)
                .androidx_bounds { pillBox = it }
                .graphicsLayer {
                    val k = morphOf()
                    alpha = comeAlpha(k)
                    if (k < 1f && bigBox != androidx.compose.ui.geometry.Rect.Zero && size.width > 0f) {
                        // It comes from where the big name is, grown to its size, as the big one goes onto it.
                        val s = 15.5f / 34f
                        transformOrigin = androidx.compose.ui.graphics.TransformOrigin(16.dp.toPx() / size.width, 0.5f)
                        translationX = (bigBox.left - (pillBox.left + 16.dp.toPx())) * (1f - k)
                        translationY = (bigBox.center.y - pillBox.center.y) * (1f - k)
                        val g = 1f + (1f / s - 1f) * (1f - k)
                        scaleX = g
                        scaleY = g
                    }
                }
                .liquidGlass(c, CircleShape)
                .padding(horizontal = 16.dp, vertical = 6.dp),
        ) { Txt(title, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 24.sp, letterSpacing = (-0.155).sp), weight = androidx.compose.ui.text.font.FontWeight.SemiBold, maxLines = 1) }
    }
}

/** morphTitle's leave and come keyframes: the big name gone between 12% and 50%, the small one in between 30% and 68%. */
fun leaveAlpha(p: Float) = when { p <= 0.12f -> 1f; p >= 0.5f -> 0f; else -> 1f - (p - 0.12f) / 0.38f }
fun comeAlpha(p: Float) = when { p <= 0.3f -> 0f; p >= 0.68f -> 1f; else -> (p - 0.3f) / 0.38f }

private fun Modifier.androidx_bounds(f: (androidx.compose.ui.geometry.Rect) -> Unit) = this.onGloballyPositioned { f(it.boundsInRoot()) }

/**
 * morphTitle (ui.tsx): a big name and the small one on its pill, each travelling into the other's place as [morph] runs 0 to 1.
 * The big one moves and shrinks onto the pill's words and fades out early; the pill comes from the big one's place, grown to
 * its size, and fades in late; so for most of the way one name is seen moving, never two side by side.
 */
class TitleMorph {
    internal var big by androidx.compose.runtime.mutableStateOf(androidx.compose.ui.geometry.Rect.Zero)
    internal var pill by androidx.compose.runtime.mutableStateOf(androidx.compose.ui.geometry.Rect.Zero)
}

/** The big name: [scale] is the pill's words over the big name's (15.5 over 26, say). */
fun Modifier.morphBig(m: TitleMorph, scale: Float, morph: () -> Float): Modifier = this
    .onGloballyPositioned { m.big = it.boundsInRoot() }
    .graphicsLayer {
        val k = morph()
        if (k <= 0f || m.pill == androidx.compose.ui.geometry.Rect.Zero) { alpha = 1f; return@graphicsLayer }
        transformOrigin = androidx.compose.ui.graphics.TransformOrigin(0f, 0.5f)
        translationX = (m.pill.left + 16.dp.toPx() - m.big.left) * k
        translationY = (m.pill.center.y - m.big.center.y) * k
        val s = 1f + (scale - 1f) * k
        scaleX = s
        scaleY = s
        alpha = leaveAlpha(k)
    }

/** The pill (its words 16 in from its start). */
fun Modifier.morphPill(m: TitleMorph, scale: Float, morph: () -> Float): Modifier = this
    .onGloballyPositioned { m.pill = it.boundsInRoot() }
    .graphicsLayer {
        val k = morph()
        alpha = comeAlpha(k)
        if (k >= 1f || m.big == androidx.compose.ui.geometry.Rect.Zero || size.width <= 0f) return@graphicsLayer
        transformOrigin = androidx.compose.ui.graphics.TransformOrigin(16.dp.toPx() / size.width, 0.5f)
        translationX = (m.big.left - (m.pill.left + 16.dp.toPx())) * (1f - k)
        translationY = (m.big.center.y - m.pill.center.y) * (1f - k)
        val s = 1f + (1f / scale - 1f) * (1f - k)
        scaleX = s
        scaleY = s
    }

/** The small pill a scrolled page or drawer shows its name on (SHEET_TITLE_PILL). */
@Composable
fun MorphPill(title: String, m: TitleMorph, scale: Float, morph: () -> Float, modifier: Modifier = Modifier) {
    val c = P.colors
    Box(
        modifier.morphPill(m, scale, morph).liquidGlass(c, CircleShape).padding(horizontal = 16.dp, vertical = 6.dp),
    ) { Txt(title, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 24.sp, letterSpacing = (-0.155).sp), weight = androidx.compose.ui.text.font.FontWeight.SemiBold, maxLines = 1) }
}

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
    return animateFloatAsState(if (small.value) 1f else 0f, androidx.compose.animation.core.tween(440, easing = Motion.Push), label = "titleMorph")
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
    return animateFloatAsState(if (small.value && on) 1f else 0f, androidx.compose.animation.core.tween(440, easing = Motion.Push), label = "titleMorph")
}

@Composable
fun TitlePill(title: String, shown: Float, modifier: Modifier = Modifier) {
    val c = P.colors
    Box(
        modifier
            .statusBarsPadding()
            .padding(top = 6.dp)
            .graphicsLayer {
                alpha = shown
                val s = 0.85f + 0.15f * shown
                scaleX = s
                scaleY = s
                translationY = (1f - shown) * -12f
            }
            .shadow(8.dp, CircleShape, ambientColor = Color.Black.copy(alpha = 0.12f), spotColor = Color.Black.copy(alpha = 0.12f))
            .clip(CircleShape)
            .background(c.card)
            .border(0.5.dp, c.border, CircleShape)
            .padding(horizontal = 16.dp, vertical = 8.dp),
    ) { Txt(title, P.type.headline.copy(fontSize = P.type.subhead.fontSize), maxLines = 1) }
}

/**
 * A pushed screen's top: the back arrow with the big name beside it in the same row, and its own buttons. Given [morph] (the
 * page scrolled), the big name goes over onto a small pill in the middle of the row, as a tab's does (morphTitle).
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
            CircleButton(Lucide.chevronLeft, t("common.back"), onClick = onBack)
            Spacer(Modifier.width(12.dp))
            Box(Modifier.weight(1f)) {
                Txt(title, P.type.title.copy(fontSize = 28.sp, lineHeight = 40.sp, letterSpacing = (-0.56).sp), maxLines = 1, modifier = if (morph != null) Modifier.morphBig(tm, 15.5f / 28f, morph) else Modifier)
            }
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically, content = actions)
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
    Txt(text, P.type.footnote.copy(fontSize = 12.5.sp, lineHeight = 18.75.sp), color = P.colors.mutedForeground, modifier = modifier.padding(start = 32.dp, end = 32.dp, bottom = 8.dp), weight = androidx.compose.ui.text.font.FontWeight.SemiBold)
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
 * over the page with nothing behind them, and what scrolls goes up under them, fading out just before it reaches them, as
 * the tabs' pages do. [body] gets the header's height to start below it, and the fade to put on its scrolling part.
 */
@Composable
fun PillPage(modifier: Modifier = Modifier, header: @Composable () -> Unit, body: @Composable (top: Dp, fade: Modifier) -> Unit) {
    val density = androidx.compose.ui.platform.LocalDensity.current
    var headH by androidx.compose.runtime.remember { androidx.compose.runtime.mutableIntStateOf(0) }
    val fade = Modifier.fadeUnder { headH }
    val behind = rememberGlassSource(P.colors.background)
    Box(modifier.fillMaxSize().background(P.colors.background)) {
        val composedHeadH = headH
        Box(Modifier.fillMaxSize().glassSource(behind).graphicsLayer { alpha = if (composedHeadH > 0) 1f else 0f }) { body(with(density) { composedHeadH.toDp() }, fade) }
        GlassOver(behind) { AdaptiveGlass { here -> Box(Modifier.fillMaxWidth().onSizeChanged { headH = it.height }.then(here)) { header() } } }
    }
}

/** What scrolls fades out under a floating header [headPx] high: gone 14 above its foot, whole 10 below it. */
fun Modifier.fadeUnder(headPx: () -> Int): Modifier = this
    .graphicsLayer { compositingStrategy = androidx.compose.ui.graphics.CompositingStrategy.Offscreen }
    .drawWithContent {
        drawContent()
        val h = headPx()
        if (h > 0 && size.height > 0f) {
            val a = (h - 14.dp.toPx()).coerceAtLeast(0f) / size.height
            val b = ((h + 10.dp.toPx()) / size.height).coerceAtMost(1f)
            drawRect(
                androidx.compose.ui.graphics.Brush.verticalGradient(0f to Color.Transparent, a to Color.Transparent, b to Color.Black, 1f to Color.Black),
                blendMode = androidx.compose.ui.graphics.BlendMode.DstIn,
            )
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
