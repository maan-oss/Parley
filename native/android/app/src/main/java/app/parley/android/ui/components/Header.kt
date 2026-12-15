package app.parley.android.ui.components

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
import androidx.compose.foundation.layout.statusBarsPadding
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
    content: LazyListScope.() -> Unit,
) {
    val density = androidx.compose.ui.platform.LocalDensity.current
    var headH by androidx.compose.runtime.remember { androidx.compose.runtime.mutableStateOf(0) }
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
    Box(modifier.fillMaxSize()) {
        LazyColumn(
            state = state,
            modifier = Modifier.fillMaxSize().edgeTop(statusTop),
            contentPadding = PaddingValues(top = with(density) { headH.toDp() }, bottom = bottom),
            content = content,
        )
        androidx.compose.foundation.layout.Column(Modifier.fillMaxWidth().onSizeChanged { headH = it.height }) {
            // search-fold.tsx: a search lifted, the title goes up by as much as the field does and fades as it goes, so the two stay
            // one above the other the whole way; the field takes its place under the status bar and the list rises with it. One
            // curve for all of it (the field drawing in for Cancel runs on the same), so nothing lands after the rest.
            val fold = androidx.compose.animation.core.animateFloatAsState(if (folded) 1f else 0f, androidx.compose.animation.core.tween(380, easing = LiftCurve), label = "fold")
            Box(Modifier.fillMaxWidth().foldAway(fold, statusTop + 8.dp)            ) { PageTitleRow(title, { morph }, actions) }
            under?.invoke()
        }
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
    layout(p.width, h) { p.placeWithLayer(0, h - p.height) { alpha = (1f - f * 1.15f).coerceIn(0f, 1f) } }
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
            Modifier.fillMaxWidth().statusBarsPadding().height(66.dp).padding(start = 16.dp, end = 16.dp, top = 14.dp, bottom = 12.dp),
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
            Row(Modifier.height(40.dp), horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically, content = actions)
        }
        // The small name on its pill, in the middle of the row at the status bar plus 16 (SHEET_TITLE_PILL).
        Box(
            Modifier
                .align(Alignment.TopCenter)
                .statusBarsPadding()
                .padding(top = 16.dp)
                .androidx_bounds { pillBox = it }
                .graphicsLayer { alpha = comeAlpha(morphOf()) }
                .glass(c, CircleShape)
                .padding(horizontal = 16.dp, vertical = 6.dp),
        ) { Txt(title, P.type.bodyMedium.copy(fontSize = 15.5.sp, lineHeight = 24.sp, letterSpacing = (-0.155).sp), weight = androidx.compose.ui.text.font.FontWeight.SemiBold, maxLines = 1) }
    }
}

/** morphTitle's leave and come keyframes: the big name gone between 12% and 50%, the small one in between 30% and 68%. */
fun leaveAlpha(p: Float) = when { p <= 0.12f -> 1f; p >= 0.5f -> 0f; else -> 1f - (p - 0.12f) / 0.38f }
fun comeAlpha(p: Float) = when { p <= 0.3f -> 0f; p >= 0.68f -> 1f; else -> (p - 0.3f) / 0.38f }

private fun Modifier.androidx_bounds(f: (androidx.compose.ui.geometry.Rect) -> Unit) = this.onGloballyPositioned { f(it.boundsInRoot()) }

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

/** A pushed screen's top: the back arrow with the big name beside it in the same row, and its own buttons. */
@Composable
fun BackHeader(title: String, onBack: () -> Unit, modifier: Modifier = Modifier, actions: @Composable RowScope.() -> Unit = {}) {
    // In a drawer (ui.tsx Sheet): the name big and plain at the start, the drawer's own keys, then the close on its round glass.
    if (app.parley.android.ui.nav.LocalInSheet.current && app.parley.android.ui.nav.LocalSheetRoot.current) {
        Row(modifier.fillMaxWidth().padding(start = 20.dp, end = 12.dp, top = 14.dp, bottom = 10.dp), verticalAlignment = Alignment.CenterVertically) {
            Txt(title, P.type.title.copy(fontSize = 26.sp, lineHeight = 32.sp, letterSpacing = (-0.52).sp), modifier = Modifier.weight(1f), maxLines = 1)
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically, content = actions)
            Spacer(Modifier.width(10.dp))
            CircleButton(Lucide.x, app.parley.android.data.t("common.close"), onClick = onBack)
        }
        return
    }
    // The website's page header: a plain back arrow, the page's name large beside it (28 bold), its own keys at the end.
    Row(modifier.fillMaxWidth().statusBarsPadding().padding(start = 6.dp, end = 6.dp, top = 10.dp, bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(
            Modifier.size(40.dp).semantics { contentDescription = "Back"; role = androidx.compose.ui.semantics.Role.Button }.press(onClick = onBack),
            contentAlignment = Alignment.Center,
        ) { app.parley.android.ui.icons.Icon(Lucide.chevronLeft, P.colors.foreground, size = 24.dp, stroke = 2f) }
        Spacer(Modifier.width(6.dp))
        Txt(title, P.type.title.copy(fontSize = 28.sp, lineHeight = 40.sp, letterSpacing = (-0.56).sp), modifier = Modifier.weight(1f), maxLines = 1)
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp), verticalAlignment = Alignment.CenterVertically, content = actions)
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
