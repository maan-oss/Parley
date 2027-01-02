package app.parley.android.ui.calendar

import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.scaleIn
import androidx.compose.animation.scaleOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.slideOutVertically
import androidx.compose.animation.togetherWith
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.gestures.Orientation
import androidx.compose.foundation.gestures.rememberScrollableState
import androidx.compose.foundation.gestures.scrollable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.pager.HorizontalPager
import androidx.compose.foundation.pager.rememberPagerState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.runtime.snapshotFlow
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.nestedscroll.NestedScrollConnection
import androidx.compose.ui.input.nestedscroll.NestedScrollSource
import androidx.compose.ui.input.nestedscroll.nestedScroll
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.role
import androidx.compose.ui.semantics.selected
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.Velocity
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import app.parley.android.ParleyApp
import app.parley.android.data.Fmt
import app.parley.android.data.addDays
import app.parley.android.data.dayOf
import app.parley.android.data.t
import app.parley.android.ui.calls.scheduleSheet
import app.parley.android.ui.chats.PlanLook
import app.parley.android.ui.chats.PlanOverlay
import app.parley.android.ui.chats.planCover
import app.parley.android.ui.components.Avatar
import app.parley.android.ui.components.CircleButton
import app.parley.android.ui.components.MenuItem
import app.parley.android.ui.components.MenuSpec
import app.parley.android.ui.components.Menus
import app.parley.android.ui.components.PillPage
import app.parley.android.ui.components.Txt
import app.parley.android.ui.components.boundsInto
import app.parley.android.ui.components.glass
import app.parley.android.ui.components.liquidGlass
import app.parley.android.ui.components.pageFoot
import app.parley.android.ui.components.press
import app.parley.android.ui.icons.Icon
import app.parley.android.ui.icons.Lucide
import app.parley.android.ui.nav.LocalNoBack
import app.parley.android.ui.nav.LocalRail
import app.parley.android.ui.nav.Navigator
import app.parley.android.ui.nav.PageKeys
import app.parley.android.ui.nav.railKey
import app.parley.android.ui.thread.EventDraft
import app.parley.android.ui.thread.eventSheet
import app.parley.android.ui.thread.followEvents
import app.parley.android.ui.theme.LocalReduceMotion
import app.parley.android.ui.theme.Motion
import app.parley.android.ui.theme.P
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.flow.drop
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.util.Calendar
import java.util.Date

/** The middle page of the pagers: the month (or week) this one was opened in. */
private const val MID = 1200
private const val AHEAD_DAYS = 200
private const val LANES = 3

private fun monthOf(at: Long): Long = Calendar.getInstance().apply { timeInMillis = dayOf(at); set(Calendar.DAY_OF_MONTH, 1) }.timeInMillis
private fun addMonths(month: Long, n: Int): Long = Calendar.getInstance().apply { timeInMillis = month; add(Calendar.MONTH, n) }.timeInMillis
private fun monthsBetween(a: Long, b: Long): Int { val x = Calendar.getInstance().apply { timeInMillis = a }; val y = Calendar.getInstance().apply { timeInMillis = b }; return (y.get(Calendar.YEAR) - x.get(Calendar.YEAR)) * 12 + y.get(Calendar.MONTH) - x.get(Calendar.MONTH) }
private fun daysBetween(a: Long, b: Long): Int = Math.round((dayOf(b) - dayOf(a)).toDouble() / 86_400_000).toInt()
/** The first day of the week a day is in, as this language's calendars begin it. */
private fun weekOf(day: Long): Long = Calendar.getInstance().apply { timeInMillis = dayOf(day); val first = Calendar.getInstance(Fmt.javaLocale).firstDayOfWeek; add(Calendar.DATE, -((get(Calendar.DAY_OF_WEEK) - first + 7) % 7)) }.timeInMillis
private fun rowsIn(month: Long): Int = (daysBetween(weekOf(month), addDays(addMonths(month, 1), -1)) / 7) + 1
private fun skeleton(s: String, at: Long): String = android.icu.text.DateFormat.getInstanceForSkeleton(s, Fmt.javaLocale).format(Date(at))

/**
 * The calendar: a month of everything the chats have a day for, and under it the day picked and what comes after it. The month draws up
 * to the one week as the days under it are read, and swipes along by the month or, drawn up, by the week.
 */
@Composable
fun CalendarScreen(nav: Navigator, only: String?, openOn: Long = 0L) {
    val repo = ParleyApp.instance.repo
    val c = P.colors
    val scope = rememberCoroutineScope()
    val still = LocalReduceMotion.current
    val versions by repo.versionsFlow.collectAsStateWithLifecycle()
    val chatRows by repo.chats.collectAsStateWithLifecycle()
    var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(Unit) { while (true) { app.parley.android.data.rest(60_000); now = System.currentTimeMillis() } }
    val today = dayOf(now)
    var source by remember { mutableStateOf<Dates.Source?>(null) }
    var readAgain by remember { mutableIntStateOf(0) }
    val calls = remember(versions, chatRows) { app.parley.android.ui.calls.bookedCalls().map { it.id to it.at } }
    LaunchedEffect(versions, chatRows.size, readAgain, calls) {
        val got = withContext(Dispatchers.IO) { Dates.here(only) }
        source = got
        followEvents(got.events)
    }
    LaunchedEffect(source?.plans?.map { it.id }) { source?.let { if (it.plans.isNotEmpty() && Dates.readPlans(it)) readAgain++ } }
    var chat by rememberSaveable { mutableStateOf<String?>(null) }
    var day by rememberSaveable { mutableLongStateOf(if (openOn > 0) dayOf(openOn) else today) }

    val base = remember { monthOf(today) }
    val baseWeek = remember { weekOf(today) }
    val months = rememberPagerState(MID + monthsBetween(base, monthOf(day))) { MID * 2 }
    val weeks = rememberPagerState(MID + daysBetween(baseWeek, weekOf(day)) / 7) { MID * 2 }
    val fold = remember { Animatable(0f) }
    val month = addMonths(base, months.currentPage - MID)

    // A month swiped to shows its first day (or today); a week swiped to, the same weekday. A day picked brings its own month and week.
    val live = rememberUpdatedState(day)
    LaunchedEffect(months) {
        snapshotFlow { months.settledPage }.drop(1).collect { p ->
            val m = addMonths(base, p - MID)
            if (fold.value < 0.5f && monthOf(live.value) != m) { day = if (monthOf(today) == m) today else m; weeks.scrollToPage(MID + daysBetween(baseWeek, weekOf(day)) / 7) }
        }
    }
    LaunchedEffect(weeks) {
        snapshotFlow { weeks.settledPage }.drop(1).collect { p ->
            val w = addDays(baseWeek, (p - MID) * 7)
            if (fold.value > 0.5f && weekOf(live.value) != w) { day = addDays(w, daysBetween(weekOf(live.value), live.value)); months.scrollToPage(MID + monthsBetween(base, monthOf(day))) }
        }
    }
    val pick: (Long) -> Unit = { d ->
        day = d
        scope.launch { val to = MID + monthsBetween(base, monthOf(d)); if (to != months.currentPage) { if (still || fold.value > 0.5f || kotlin.math.abs(to - months.currentPage) > 3) months.scrollToPage(to) else months.animateScrollToPage(to) } }
        scope.launch { val to = MID + daysBetween(baseWeek, weekOf(d)) / 7; if (to != weeks.currentPage) { if (still || fold.value < 0.5f || kotlin.math.abs(to - weeks.currentPage) > 3) weeks.scrollToPage(to) else weeks.animateScrollToPage(to) } }
    }
    val open: (Entry, Rect?) -> Unit = { e, at ->
        when {
            e.plan != null -> PlanOverlay.show(e.plan.id, e.plan.key, at)
            e.call != null -> scheduleSheet(e.call)
            e.event != null -> eventPage(e.event, e.start, nav)
        }
    }

    BoxWithConstraints(Modifier.fillMaxSize()) {
        val roomy = maxWidth >= 460.dp && maxHeight >= 700.dp
        val cell = if (roomy) 96.dp else if (maxHeight < 640.dp) 48.dp else 60.dp
        val cellPx = with(LocalDensity.current) { cell.toPx() }
        // How tall the month is now: a month of four weeks grows into one of six as it is swiped to.
        val rows = { val at = months.currentPage + months.currentPageOffsetFraction; val a = kotlin.math.floor(at).toInt(); val k = at - a; rowsIn(addMonths(base, a - MID)) * (1 - k) + rowsIn(addMonths(base, a + 1 - MID)) * k }
        val folds = remember(cellPx) {
            object : NestedScrollConnection {
                private fun reach() = (rows() - 1f) * cellPx
                private fun by(dy: Float): Float { val was = fold.value; val next = (was - dy / reach()).coerceIn(0f, 1f); scope.launch { fold.snapTo(next) }; return (was - next) * reach() }
                override fun onPreScroll(available: Offset, source: NestedScrollSource): Offset = if (available.y < 0 && fold.value < 1f) Offset(0f, by(available.y)) else Offset.Zero
                override fun onPostScroll(consumed: Offset, available: Offset, source: NestedScrollSource): Offset = if (available.y > 0 && fold.value > 0f && source == NestedScrollSource.UserInput) Offset(0f, by(available.y)) else Offset.Zero
                override suspend fun onPreFling(available: Velocity): Velocity {
                    val at = fold.value
                    if (at <= 0f || at >= 1f) return Velocity.Zero
                    val up = if (kotlin.math.abs(available.y) > 500f) available.y < 0 else at > 0.5f
                    fold.animateTo(if (up) 1f else 0f, Motion.springOf(0.34f, 0f), -available.y / reach())
                    return available
                }
            }
        }
        PillPage(header = {
            Row(Modifier.fillMaxWidth().statusBarsPadding().padding(start = 12.dp, end = 12.dp, top = 8.dp, bottom = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                val back = !LocalNoBack.current
                if (back) CircleButton(Lucide.chevronLeft, t("common.back"), Modifier.railKey(0)) { nav.pop() }
                Spacer(Modifier.width(if (back && !LocalRail.current) 12.dp else 8.dp))
                MonthName(if (fold.value > 0.5f) monthOf(day) else month, Modifier.weight(1f))
                PageKeys(if (back) 1 else 0) {
                    AnimatedVisibility(day != today || monthOf(today) != month, enter = fadeIn() + scaleIn(Motion.springOf(0.28f, 0.2f), 0.6f), exit = fadeOut(tween(120)) + scaleOut(tween(160), 0.6f)) { TodayKey(today) { pick(today) } }
                    val chats = source?.chatIds.orEmpty().mapNotNull { id -> repo.chat(id) }.sortedByDescending { it.lastAt }
                    var at by remember { mutableStateOf(Rect.Zero) }
                    if (only == null && chats.size > 1) CircleButton(Lucide.listFilter, t("chats.calendar.allChats"), Modifier.boundsInto { at = it }, dark = chat != null) {
                        Menus.show(MenuSpec(listOf(MenuItem("all", t("chats.calendar.allChats"), checked = chat == null) { chat = null }) + chats.take(14).map { r -> MenuItem(r.id, r.name, checked = chat == r.id) { chat = r.id } }, anchor = at))
                    }
                    CircleButton(Lucide.plus, t("thread.event.new")) {
                        val start = if (day == today) 0L else day + 9 * 3_600_000L
                        eventSheet(EventDraft(only ?: chat, at = start))
                    }
                }
            }
        }) { top, _ ->
            val shown = source
            val list = rememberLazyListState()
            Column(Modifier.fillMaxSize().padding(top = top).nestedScroll(folds)) {
                WeekNames(Modifier.padding(horizontal = 8.dp))
                Box(
                    Modifier.fillMaxWidth().clipToBounds().layout { m, cons ->
                        val h = (cellPx * (1f + (rows() - 1f) * (1f - fold.value))).toInt()
                        val p = m.measure(cons.copy(minHeight = 0, maxHeight = (cellPx * 6).toInt()))
                        layout(p.width, h) { p.place(0, 0) }
                    }.scrollable(rememberScrollableState { 0f }, Orientation.Vertical).testTag("calendar-month"),
                ) {
                    // Drawn up, the weeks swipe by themselves; they take over as the month arrives at the one week.
                    val drawnUp = fold.value >= 0.999f
                    HorizontalPager(months, Modifier.graphicsLayer { alpha = if (drawnUp) 0f else 1f }, beyondViewportPageCount = 1, userScrollEnabled = !drawnUp, verticalAlignment = Alignment.Top) { p ->
                        val m = addMonths(base, p - MID)
                        val first = weekOf(m)
                        val here = remember(shown, m, chat) { shown?.between(first, addDays(first, 42), chat).orEmpty() }
                        val row = (daysBetween(first, day) / 7).coerceIn(0, rowsIn(m) - 1)
                        Column(Modifier.fillMaxWidth().padding(horizontal = 8.dp).graphicsLayer { translationY = -row * cellPx * fold.value }) {
                            for (r in 0 until rowsIn(m)) Box(Modifier.graphicsLayer { alpha = if (r == row) 1f else 1f - fold.value }) { Week(addDays(first, r * 7), m, day, today, here, cell, roomy, now, pick) }
                        }
                    }
                    if (drawnUp) HorizontalPager(weeks, beyondViewportPageCount = 1, verticalAlignment = Alignment.Top) { p ->
                        val w = addDays(baseWeek, (p - MID) * 7)
                        val here = remember(shown, w, chat) { shown?.between(w, addDays(w, 7), chat).orEmpty() }
                        Box(Modifier.padding(horizontal = 8.dp)) { Week(w, null, day, today, here, cell, roomy, now, pick) }
                    }
                }
                // The grip under the month: which way it goes, and a tap that takes it there.
                val turn by animateFloatAsState(if (fold.value > 0.5f) 1f else 0f, label = "grip")
                Box(Modifier.fillMaxWidth().height(20.dp).press(scaleTo = 1f) { scope.launch { fold.animateTo(if (fold.value > 0.5f) 0f else 1f, Motion.springOf(0.4f, 0f)) } }, contentAlignment = Alignment.Center) {
                    Box(Modifier.width(36.dp).height(4.dp).graphicsLayer { scaleX = 1f - 0.25f * turn }.clip(CircleShape).background(c.foreground.copy(alpha = 0.16f)))
                }
                val days = remember(shown, day, chat, today) { shown?.let { ahead(it, day, chat) } }
                AnimatedContent(day, Modifier.weight(1f).fillMaxWidth(), transitionSpec = {
                    val on = targetState > initialState
                    if (still) fadeIn(tween(120)) togetherWith fadeOut(tween(90))
                    else (fadeIn(tween(220, 40)) + slideInVertically(Motion.springOf(0.36f, 0f)) { (if (on) it else -it) / 14 }) togetherWith (fadeOut(tween(110)) + slideOutVertically(tween(160)) { (if (on) -it else it) / 20 })
                }, label = "day") { d ->
                    val state = if (d == day) list else rememberLazyListState()
                    LaunchedEffect(d) { state.scrollToItem(0) }
                    val here = if (d == day) days else remember(shown, d, chat) { shown?.let { ahead(it, d, chat) } }
                    LazyColumn(Modifier.fillMaxSize().testTag("calendar-days"), state, contentPadding = PaddingValues(start = 14.dp, end = 16.dp, top = 4.dp, bottom = pageFoot() + 36.dp)) {
                        items(here.orEmpty(), key = { it.first }) { (on, entries) -> DayRow(on, today, now, entries, Modifier.animateItem(), open) { eventSheet(EventDraft(only ?: chat, at = if (on == today) 0L else on + 9 * 3_600_000L)) } }
                    }
                }
            }
        }
    }
}

/** The day picked, whether or not anything is on, and each day after it that has something. */
private fun ahead(source: Dates.Source, day: Long, chat: String?): List<Pair<Long, List<Entry>>> {
    val by = LinkedHashMap<Long, MutableList<Entry>>()
    by[day] = ArrayList()
    val again = HashSet<String>()
    for (e in source.between(day, addDays(day, AHEAD_DAYS), chat)) {
        // On its first day here, and on the day picked if it is still going then. One that repeats is listed the next time only:
        // the month above shows the rest.
        if (e.repeats && !again.add(e.event!!.id)) continue
        by.getOrPut(maxOf(e.firstDay, day)) { ArrayList() } += e
    }
    return by.entries.sortedBy { it.key }.take(60).map { it.key to it.value }
}

/** "January 2027": the month large, its year quieter beside it, the words rolling over as the month changes. */
@Composable
private fun MonthName(month: Long, modifier: Modifier) {
    val c = P.colors
    val style = P.type.title.copy(fontSize = 28.sp, lineHeight = 40.sp, letterSpacing = (-0.56).sp)
    AnimatedContent(month, modifier, transitionSpec = {
        val on = targetState > initialState
        (fadeIn(tween(200)) + slideInVertically(Motion.springOf(0.34f, 0f)) { if (on) it / 2 else -it / 2 }) togetherWith (fadeOut(tween(120)) + slideOutVertically(tween(200)) { if (on) -it / 2 else it / 2 })
    }, label = "month") { m ->
        val year = Calendar.getInstance().apply { timeInMillis = m }.get(Calendar.YEAR)
        val name = skeleton("LLLL", m).replaceFirstChar { it.titlecase(Fmt.javaLocale) }
        if (year == Calendar.getInstance().get(Calendar.YEAR)) Txt(name, style, maxLines = 1)
        else Column(Modifier.height(40.dp), verticalArrangement = Arrangement.Center) {
            Txt(name, style.copy(fontSize = 24.sp, lineHeight = 26.sp), maxLines = 1)
            Txt(Fmt.plain(year), P.type.caption.copy(fontSize = 12.5.sp, lineHeight = 14.sp), color = c.mutedForeground, maxLines = 1)
        }
    }
}

/** Back to today: a glass key with today's own number on it. */
@Composable
private fun TodayKey(today: Long, onClick: () -> Unit) {
    val c = P.colors
    Box(Modifier.size(44.dp).liquidGlass(c, CircleShape).semantics { contentDescription = t("calls.schedule.today"); role = Role.Button }.press(scaleTo = 0.92f, haptic = true, onClick = onClick), contentAlignment = Alignment.Center) {
        Box(Modifier.size(22.dp).border(1.8.dp, c.foreground, RoundedCornerShape(6.5.dp)), contentAlignment = Alignment.Center) {
            Txt(Fmt.plain(Calendar.getInstance().apply { timeInMillis = today }.get(Calendar.DAY_OF_MONTH)), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 13.sp, letterSpacing = (-0.3).sp, fontFeatureSettings = "tnum"), weight = FontWeight.Bold)
        }
    }
}

@Composable
private fun WeekNames(modifier: Modifier) {
    val c = P.colors
    val first = remember { weekOf(System.currentTimeMillis()) }
    Row(modifier.fillMaxWidth()) {
        for (i in 0 until 7) Txt(skeleton("ccccc", addDays(first, i)), P.type.caption.copy(fontSize = 11.5.sp, lineHeight = 15.sp), color = c.mutedForeground, weight = FontWeight.SemiBold, align = TextAlign.Center, modifier = Modifier.weight(1f).padding(top = 2.dp, bottom = 5.dp))
    }
}

/** A thing's place in a week: the days it covers there, and which line under the numbers it runs along. */
private class Bar(val e: Entry, val from: Int, val to: Int, val lane: Int)

private fun barsOf(week: Long, entries: List<Entry>, lanes: Int): List<Bar> {
    val end = addDays(week, 6)
    val taken = Array(lanes) { BooleanArray(7) }
    val out = ArrayList<Bar>()
    for (e in entries.filter { it.firstDay <= end && it.lastDay >= week }.sortedWith(compareBy<Entry> { it.firstDay }.thenByDescending { it.lastDay - it.firstDay }.thenBy { it.start })) {
        val a = maxOf(0, daysBetween(week, e.firstDay)); val b = minOf(6, daysBetween(week, e.lastDay))
        val lane = (0 until lanes).firstOrNull { l -> (a..b).none { taken[l][it] } } ?: continue
        for (i in a..b) taken[lane][i] = true
        out += Bar(e, a, b, lane)
    }
    return out
}

/** A week: its numbers, a plan's picture in the day it is on, and under them a line for each thing, running on through the days it lasts. */
@Composable
private fun Week(week: Long, month: Long?, picked: Long, today: Long, entries: List<Entry>, cell: Dp, roomy: Boolean, now: Long, onPick: (Long) -> Unit) {
    val c = P.colors
    val rtl = LocalLayoutDirection.current == LayoutDirection.Rtl
    val bars = remember(week, entries, roomy) { barsOf(week, entries, LANES) }
    val laneH = if (roomy) 17.dp else 4.5.dp
    val laneGap = if (roomy) 2.dp else 2.5.dp
    val under = if (cell < 56.dp) 34.dp else 42.dp
    Box(Modifier.fillMaxWidth().height(cell)) {
        if (!roomy) Box(Modifier.fillMaxSize().drawBehind {
            val cw = size.width / 7
            for (b in bars) {
                val tint = Dates.tint(b.e.hue, c.dark).copy(alpha = if (b.e.end < now) 0.38f else 1f)
                val long = b.e.lastDay > b.e.firstDay
                val inset = 7.dp.toPx()
                // One that goes on into the next week (or came from the last) runs to the edge.
                var x0 = if (long) b.from * cw + (if (b.e.firstDay >= week) inset else -inset) else (b.from + 0.5f) * cw - 7.dp.toPx()
                var x1 = if (long) (b.to + 1) * cw - (if (b.e.lastDay <= addDays(week, 6)) inset else -inset) else (b.from + 0.5f) * cw + 7.dp.toPx()
                if (rtl) { val s = size.width - x1; x1 = size.width - x0; x0 = s }
                val h = laneH.toPx()
                drawRoundRect(tint, Offset(x0, under.toPx() + b.lane * (h + laneGap.toPx())), Size(x1 - x0, h), CornerRadius(h / 2))
            }
        })
        Row(Modifier.fillMaxSize()) {
            for (i in 0 until 7) {
                val d = addDays(week, i)
                val out = month != null && monthOf(d) != month
                val plan = entries.firstOrNull { it.plan != null && it.firstDay == d }?.plan
                val n = entries.count { it.firstDay <= d && it.lastDay >= d }
                Day(d, out, d == picked, d == today, plan, n, Modifier.weight(1f)) { onPick(d) }
            }
        }
        if (roomy) BoxWithConstraints(Modifier.fillMaxSize()) {
            val cw = maxWidth / 7
            for (b in bars) {
                val tint = Dates.tint(b.e.hue, c.dark)
                Box(Modifier.offset(x = cw * b.from + 3.dp, y = under + (laneH + laneGap) * b.lane).width(cw * (b.to - b.from + 1) - 6.dp).height(laneH).clip(RoundedCornerShape(5.dp)).background(tint.copy(alpha = if (b.e.end < now) 0.12f else 0.24f)).padding(horizontal = 6.dp), contentAlignment = Alignment.CenterStart) {
                    Txt(b.e.title, P.type.caption.copy(fontSize = 11.sp, lineHeight = 13.sp), color = c.foreground.copy(alpha = if (b.e.end < now) 0.6f else 1f), maxLines = 1)
                }
            }
        }
    }
}

@Composable
private fun Day(day: Long, out: Boolean, picked: Boolean, today: Boolean, plan: PlanDate?, count: Int, modifier: Modifier, onPick: () -> Unit) {
    val c = P.colors
    val on by animateFloatAsState(if (picked) 1f else 0f, spring(0.68f, 520f), label = "picked")
    val photo = if (plan?.plan != null) PlanLook.photo(plan.id, plan.key, plan.plan) else null
    val face = if (today) c.danger else c.foreground
    val ink by animateColorAsState(when { plan?.plan != null -> Color.White; picked -> if (today) Color.White else c.background; today -> c.danger; else -> c.foreground }, tween(140), label = "ink")
    val label = skeleton("EEEEdMMMM", day)
    Column(
        modifier.fillMaxHeight().graphicsLayer { alpha = if (out) 0.32f else 1f }.semantics(mergeDescendants = true) { contentDescription = if (count > 0) "$label, ${Fmt.number(count)}" else label; selected = picked; role = Role.Button }.press(scaleTo = 0.94f, haptic = true, onClick = onPick),
        horizontalAlignment = Alignment.CenterHorizontally,
    ) {
        Box(Modifier.padding(top = 1.dp).size(38.dp), contentAlignment = Alignment.Center) {
            // The day picked fills in from its middle; one with a plan wears the plan's picture, and a ring when it is the one picked.
            if (plan?.plan != null) {
                Box(Modifier.size(33.dp).clip(CircleShape).planCover(plan.cover, photo, small = photo == null).background(Color.Black.copy(alpha = 0.26f)))
                Box(Modifier.size(38.dp).graphicsLayer { scaleX = 0.8f + 0.2f * on; scaleY = 0.8f + 0.2f * on; alpha = on.coerceIn(0f, 1f) }.border(2.dp, face, CircleShape))
            } else Box(Modifier.size(36.dp).graphicsLayer { scaleX = 0.5f + 0.5f * on; scaleY = 0.5f + 0.5f * on; alpha = on.coerceIn(0f, 1f) }.clip(CircleShape).background(face))
            Txt(Fmt.plain(Calendar.getInstance().apply { timeInMillis = day }.get(Calendar.DAY_OF_MONTH)), P.type.body.copy(fontSize = 17.sp, lineHeight = 21.sp, letterSpacing = (-0.3).sp, fontFeatureSettings = "tnum"), color = ink, weight = if (picked || today || plan?.plan != null) FontWeight.SemiBold else FontWeight.Normal)
        }
    }
}

/** A day of the list: its weekday and number down the side, what is on beside them. */
@Composable
private fun DayRow(day: Long, today: Long, now: Long, entries: List<Entry>, modifier: Modifier, onOpen: (Entry, Rect?) -> Unit, onAdd: () -> Unit) {
    val c = P.colors
    val isToday = day == today
    Row(modifier.fillMaxWidth().padding(bottom = 14.dp)) {
        Column(Modifier.width(52.dp).padding(top = 6.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Txt(skeleton("EEE", day), P.type.caption.copy(fontSize = 12.sp, lineHeight = 15.sp), color = if (isToday) c.danger else c.mutedForeground, weight = FontWeight.SemiBold, maxLines = 1)
            Txt(Fmt.plain(Calendar.getInstance().apply { timeInMillis = day }.get(Calendar.DAY_OF_MONTH)), P.type.title.copy(fontSize = 24.sp, lineHeight = 28.sp, letterSpacing = (-0.6).sp, fontFeatureSettings = "tnum"), color = if (isToday) c.danger else c.foreground, weight = FontWeight.SemiBold)
            if (monthOf(day) != monthOf(today)) Txt(skeleton("LLL", day), P.type.caption.copy(fontSize = 11.sp, lineHeight = 14.sp), color = c.mutedForeground, maxLines = 1)
        }
        Column(Modifier.weight(1f).padding(start = 10.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            if (entries.isEmpty()) Row(
                Modifier.fillMaxWidth().height(58.dp).clip(RoundedCornerShape(20.dp)).border(1.2.dp, c.foreground.copy(alpha = 0.1f), RoundedCornerShape(20.dp)).press(scaleTo = 0.985f, onClick = onAdd).padding(horizontal = 16.dp),
                verticalAlignment = Alignment.CenterVertically,
            ) {
                Txt(t("chats.calendar.free"), P.type.body.copy(fontSize = 15.sp), color = c.mutedForeground, modifier = Modifier.weight(1f))
                Icon(Lucide.plus, c.mutedForeground, size = 18.dp, stroke = 2f)
            }
            for (e in entries) if (e.plan != null) PlanTile(e, onOpen) else EntryTile(e, now, onOpen)
        }
    }
}

/** "7:00 pm – 9:00 pm", "All day", or the days it runs between. */
internal fun hoursOf(e: Entry): String {
    val last = e.lastDay
    if (e.allDay) return if (last > e.firstDay) "${skeleton("dMMM", e.firstDay)} – ${skeleton("dMMM", last)}" else t("chats.calendar.allDay")
    val own = e.event?.metaJson?.contains("\"eventEnds\"") == true || e.call?.until != null
    return if (!own) Fmt.clock(e.start) else if (last > e.firstDay) "${Fmt.clock(e.start)} – ${skeleton("dMMM", last)} ${Fmt.clock(e.end)}" else "${Fmt.clock(e.start)} – ${Fmt.clock(e.end)}"
}

@Composable
private fun EntryTile(e: Entry, now: Long, onOpen: (Entry, Rect?) -> Unit) {
    val c = P.colors
    val repo = ParleyApp.instance.repo
    val tint = Dates.tint(e.hue, c.dark)
    val shape = RoundedCornerShape(20.dp)
    val over = e.end < now
    val going = remember(e.event) { e.event?.let { repo.engine.event(it.id)?.going }.orEmpty() }
    Row(
        Modifier.fillMaxWidth().heightIn(min = 58.dp).press(scaleTo = 0.985f) { onOpen(e, null) }
            // One even colour, its own: glass over a tint went cloudy at the sides.
            .clip(shape).background(c.card).background(tint.copy(alpha = if (c.dark) 0.22f else 0.15f)).graphicsLayer { alpha = if (over) 0.55f else 1f }.padding(start = 12.dp, end = 12.dp, top = 10.dp, bottom = 10.dp).testTag("calendar-entry"),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Box(Modifier.width(4.dp).height(36.dp).clip(CircleShape).background(tint))
        Column(Modifier.weight(1f).padding(start = 12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                if (e.call != null) Icon(if (e.call.media == "video") app.parley.android.ui.icons.Glyphs.video else app.parley.android.ui.icons.Glyphs.phone, c.foreground, Modifier.padding(end = 7.dp), size = 15.dp, stroke = 2f)
                Txt(e.title, P.type.headline.copy(fontSize = 16.sp, lineHeight = 20.sp), weight = FontWeight.SemiBold, maxLines = 2)
            }
            Row(Modifier.padding(top = 2.dp), verticalAlignment = Alignment.CenterVertically) {
                Txt(hoursOf(e), P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp, fontFeatureSettings = "tnum"), color = c.mutedForeground, maxLines = 1)
                if (e.repeats) Icon(Lucide.repeat2, c.mutedForeground, Modifier.padding(start = 6.dp), size = 13.dp, stroke = 2f)
                if (e.place.isNotBlank()) {
                    Icon(Lucide.mapPin, c.mutedForeground, Modifier.padding(start = 9.dp, end = 3.dp), size = 12.dp, stroke = 2f)
                    Txt(e.place, P.type.footnote.copy(fontSize = 13.sp, lineHeight = 17.sp), color = c.mutedForeground, maxLines = 1)
                }
            }
        }
        // Who is going, or whose chat it is in.
        Row(Modifier.padding(start = 10.dp), horizontalArrangement = Arrangement.spacedBy((-9).dp)) {
            val faces = going.mapNotNull { if (it == repo.me.value?.id) repo.me.value else repo.person(it) }.take(3)
            if (faces.isNotEmpty()) faces.forEach { p -> Avatar(p.name, p.hue, p.photo, 28.dp, Modifier.border(2.dp, c.card, CircleShape)) }
            else repo.chat(e.chatId)?.let { Avatar(it.name, it.hue, it.photo, 28.dp) } ?: e.call?.let { b -> repo.person(b.userId)?.let { Avatar(it.name, it.hue, it.photo, 28.dp) } }
        }
    }
}

/** A plan on its day: its picture, its name on it, when it is and how many are going. */
@Composable
private fun PlanTile(e: Entry, onOpen: (Entry, Rect?) -> Unit) {
    val p = e.plan ?: return
    var at by remember { mutableStateOf<Rect?>(null) }
    val photo = p.plan?.let { PlanLook.photo(p.id, p.key, it) }
    val shade = androidx.compose.ui.graphics.Shadow(Color.Black.copy(alpha = 0.35f), Offset(0f, 1f), 20f)
    Column(
        Modifier.fillMaxWidth().height(132.dp).boundsInto { at = it }.clip(RoundedCornerShape(22.dp)).planCover(p.cover, photo)
            .background(Brush.verticalGradient(0.25f to Color.Transparent, 1f to Color.Black.copy(alpha = 0.5f))).press(scaleTo = 0.985f) { onOpen(e, at) }.padding(horizontal = 14.dp, vertical = 12.dp).testTag("calendar-plan"),
        verticalArrangement = Arrangement.Bottom,
    ) {
        Txt(e.title, P.type.title.copy(fontSize = 19.sp, lineHeight = 22.sp, letterSpacing = (-0.34).sp, shadow = shade), color = Color.White, weight = FontWeight.Bold, maxLines = 2)
        Row(Modifier.padding(top = 3.dp), verticalAlignment = Alignment.CenterVertically) {
            Txt(Fmt.clock(e.start), P.type.footnote.copy(fontSize = 13.sp, shadow = shade), color = Color.White.copy(alpha = 0.92f), weight = FontWeight.Medium, modifier = Modifier.weight(1f))
            if (p.going > 0) Txt(t("chats.plan.going", "count" to p.going), P.type.footnote.copy(fontSize = 13.sp, shadow = shade), color = Color.White.copy(alpha = 0.92f), weight = FontWeight.Medium)
        }
    }
}
